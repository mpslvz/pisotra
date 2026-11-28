import {createHash, createHmac, randomUUID, timingSafeEqual} from 'node:crypto';
import {isIP} from 'node:net';

export class CheckoutError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

const minute = 60_000;
const day = 24 * 60 * minute;
const states = new Set('AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' '));
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('base64url');
const text = (value, max) => typeof value === 'string' && value.trim().length <= max ? value.trim() : '';
const digits = (value, max) => text(value, max).replace(/[.\s()/+-]/g, '');
const validDocument = value => /^(?:\d{11}|\d{14})$/.test(value) && !/^(\d)\1+$/.test(value);
const configError = () => new CheckoutError(503, 'O pagamento está indisponível no momento.');

function quoteCart(lines, catalog) {
  const invalid = () => new CheckoutError(400, 'Confira os modelos, as numerações e as quantidades no carrinho.');
  if (!Array.isArray(lines) || lines.length === 0 || lines.length > catalog.size * 11) throw invalid();
  const items = new Map();
  let totalCents = 0;
  for (const line of lines) {
    const product = catalog.get(line?.id);
    if (!product || typeof line.size !== 'string' || !/^(?:3[4-9]|4[0-4])$/.test(line.size)
        || !Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 99) throw invalid();
    const key = product.id + ':' + line.size;
    const quantity = (items.get(key)?.quantity ?? 0) + line.quantity;
    if (quantity > 99) throw invalid();
    items.set(key, {id:product.id, name:product.name, brand:product.brand, photo:product.photo,
      size:line.size, quantity, unitCents:product.priceCents, subtotalCents:product.priceCents * quantity});
    totalCents += product.priceCents * line.quantity;
  }
  return {items:[...items.values()], totalCents};
}

function customerData(value) {
  const source = value ?? {};
  const address = source.address ?? {};
  const name = text(source.name, 140).split(/\s+/);
  const customer = {
    first_name:name.shift(), last_name:name.join(' '), email:text(source.email, 160),
    phone:digits(source.phone, 24), document_number:digits(source.document, 22), ip:text(source.ip, 45),
    address:{postcode:digits(address.postcode, 12), street:text(address.street, 150),
      number:text(address.number, 18), complement:text(address.complement, 100), district:text(address.district, 90),
      city:text(address.city, 90), state:text(address.state, 2).toUpperCase()}
  };
  if (/^55\d{10,11}$/.test(customer.phone)) customer.phone = customer.phone.slice(2);
  if (!customer.first_name || !customer.last_name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(customer.email)
      || !/^\d{10,11}$/.test(customer.phone) || !validDocument(customer.document_number)) {
    throw new CheckoutError(400, 'Confira o nome completo, o e-mail, o telefone e o documento.');
  }
  if (!isIP(customer.ip)) throw new CheckoutError(400, 'Recarregue a página para conectar à Appmax.');
  const a = customer.address;
  if (!/^\d{8}$/.test(a.postcode) || !a.street || !a.number || !a.district || !a.city || !states.has(a.state)) {
    throw new CheckoutError(400, 'Confira o CEP e os campos do endereço de entrega.');
  }
  return customer;
}

function paymentState(status) {
  switch (String(status ?? '').toLowerCase()) {
    case 'aprovado': case 'integrado': case 'pendente_integracao': return 'paid';
    case 'autorizado': return 'review';
    case 'cancelado': case 'recusado_por_risco': return 'declined';
    case 'estornado': case 'chargeback_perdido': return 'refunded';
    case 'pendente': return 'pending';
    default: return 'checking';
  }
}

function pixInstructions(payment) {
  if (typeof payment?.pix_emv !== 'string' || !payment.pix_emv || payment.pix_emv.length > 4096) return null;
  const encoded = payment.pix_qrcode;
  const png = typeof encoded === 'string' && encoded.length < 220000 && /^iVBOR[A-Za-z0-9+/=]+$/.test(encoded) ? encoded : '';
  let expiry = text(payment.pix_expiration_date, 45);
  if (/^\d{4}-\d\d-\d\d[ T]\d\d:\d\d:\d\d$/.test(expiry)) expiry = expiry.replace(' ', 'T') + '-03:00';
  return {code:payment.pix_emv, png, expiresAt:Number.isFinite(Date.parse(expiry)) ? new Date(expiry).toISOString() : null};
}

export function createCheckoutApi({catalog, environment, externalId, secret, request}) {
  const boot = randomUUID();
  const attempts = new Map();
  const cachedStatuses = new Map();
  const validConfig = Boolean(secret && ['production', 'sandbox'].includes(environment));
  const cardAvailable = validConfig && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(externalId ?? '');
  const signingKey = secret && createHmac('sha256', secret).update('pisotra-receipts-v1/' + environment).digest();
  let rateWindow = 0;
  let newOrders = 0;

  function sign(payload) {
    const value = Buffer.from(JSON.stringify(payload)).toString('base64url');
    return value + '.' + createHmac('sha256', signingKey).update(value).digest('base64url');
  }
  function unpack(value, type) {
    const invalid = () => new CheckoutError(410, 'Esta sessão expirou. Volte ao carrinho para continuar.');
    if (typeof value !== 'string' || value.length > 1200) throw invalid();
    const parts = value.split('.');
    if (parts.length !== 2) throw invalid();
    const expected = createHmac('sha256', signingKey).update(parts[0]).digest('base64url');
    if (parts[1].length !== expected.length || !/^[\w-]+$/.test(parts[1])
        || !timingSafeEqual(Buffer.from(expected), Buffer.from(parts[1]))) throw invalid();
    let data;
    try { data = JSON.parse(Buffer.from(parts[0], 'base64url').toString()); } catch { throw invalid(); }
    if (data.type !== type || data.expires <= Date.now()) throw invalid();
    return data;
  }
  function limitNewOrders() {
    const now = Date.now();
    if (now >= rateWindow) { newOrders = 0; rateWindow = now + minute; }
    if (++newOrders > 25) throw new CheckoutError(429, 'Muitos pedidos neste momento. Tente novamente em um minuto.');
  }

  async function prepare(body) {
    const intent = unpack(body.intent, 'cart');
    const quote = quoteCart(body.items, catalog);
    if (intent.boot !== boot || intent.hash !== digest(quote)) {
      throw new CheckoutError(409, 'A sessão ou os valores mudaram. Recarregue para conferir o pedido.');
    }
    const method = body.method;
    if (method !== 'pix' && (method !== 'card' || !cardAvailable)) throw configError();
    const customer = customerData(body.customer);
    const binding = digest([method, customer]);
    const previous = attempts.get(intent.key);
    if (previous) {
      if (previous.binding !== binding) throw new CheckoutError(409, 'Esse resumo já foi usado com outros dados. Recarregue a página.');
      return previous.order;
    }
    limitNewOrders();
    const record = {binding, method, expires:Date.now() + day, sent:false};
    attempts.set(intent.key, record);
    record.order = (async () => {
      const buyer = await request('/v1/customers', customer);
      const customerId = Number(buyer?.data?.customer?.id ?? buyer?.data?.id);
      if (!Number.isSafeInteger(customerId) || customerId < 1) throw configError();
      const products = quote.items.map(line => ({sku:line.id + '-' + line.size,
        name:line.brand + ' ' + line.name + ' nº ' + line.size, quantity:line.quantity, unit_value:line.unitCents, type:'physical'}));
      const order = await request('/v1/orders', {customer_id:customerId, shipping_value:0, discount_value:0, products});
      const orderId = Number(order?.data?.order?.id ?? order?.data?.id);
      if (!Number.isSafeInteger(orderId) || orderId < 1) throw configError();
      record.orderId = orderId;
      record.customerId = customerId;
      record.document = customer.document_number;
      const receipt = sign({type:'receipt', key:intent.key, orderId, method, expires:Date.now() + 7 * day});
      return {receipt, orderId, method};
    })();
    try { return await record.order; }
    catch (error) {
      // This step can only create unpaid orders. Payment requires a receipt returned to the buyer.
      attempts.delete(intent.key);
      throw error;
    }
  }

  async function lookup(receipt) {
    const previous = cachedStatuses.get(receipt.orderId);
    if (previous && previous.expires > Date.now()) return previous.value;
    const value = (async () => {
      const remote = (await request('/v1/orders/' + receipt.orderId))?.data;
      if (!remote?.order || Number(remote.order.id) !== receipt.orderId) throw configError();
      const result = {state:paymentState(remote.order.status)};
      const pix = pixInstructions(remote.payment);
      if (pix) result.pix = pix;
      return result;
    })();
    cachedStatuses.set(receipt.orderId, {value, expires:Date.now() + 10_000});
    try { return await value; } catch (error) { cachedStatuses.delete(receipt.orderId); throw error; }
  }

  async function charge(body) {
    const receipt = unpack(body.receipt, 'receipt');
    const record = attempts.get(receipt.key);
    // A deployment can interrupt a payment. A signed receipt can still read its provider order,
    // but only the process that prepared it is allowed to submit a charge, once.
    if (!record || record.orderId !== receipt.orderId) return {...await lookup(receipt), canSubmit:false};
    if (record.sent) return record.payment;
    let path, paymentData;
    if (receipt.method === 'pix') {
      path = '/v1/payments/pix';
      paymentData = {pix:{document_number:record.document}};
    } else {
      const token = text(body.token, 512);
      const holder = text(body.holder, 140);
      const document = body.holderDocument ? digits(body.holderDocument, 22) : record.document;
      if (!/^[A-Za-z0-9_.=-]{12,512}$/.test(token) || !holder || !validDocument(document)) {
        throw new CheckoutError(400, 'Confira os dados do titular do cartão.');
      }
      path = '/v1/payments/credit-card';
      paymentData = {credit_card:{token, holder_name:holder, holder_document_number:document, installments:1}};
    }
    const payload = {order_id:record.orderId, payment_data:paymentData};
    if (receipt.method === 'card') payload.customer_id = record.customerId;
    record.sent = true;
    delete record.document;
    record.payment = (async () => {
      try {
        const result = (await request(path, payload))?.data;
        const state = paymentState(result?.order?.status);
        const pix = receipt.method === 'pix' ? pixInstructions(result?.payment) : null;
        return {state:pix && state === 'checking' ? 'pending' : state, ...(pix ? {pix} : {}), canSubmit:false};
      } catch {
        // A timeout can follow a successful charge. Consult the existing order and never replay the charge.
        try { return {...await lookup(receipt), canSubmit:false}; }
        catch { return {state:'checking', canSubmit:false}; }
      } finally {
        cachedStatuses.delete(receipt.orderId);
      }
    })();
    return record.payment;
  }

  const timer = setInterval(() => {
    const now = Date.now();
    for (const [key, record] of attempts) if (record.expires < now) attempts.delete(key);
    for (const [key, entry] of cachedStatuses) if (entry.expires < now) cachedStatuses.delete(key);
  }, 5 * minute);
  timer.unref();

  return async function handle(action, body) {
    if (!body || Array.isArray(body) || typeof body !== 'object') throw new CheckoutError(400, 'Pedido inválido.');
    if (!validConfig) throw configError();
    if (action === 'resumo') {
      const quote = quoteCart(body.items, catalog);
      const intent = sign({type:'cart', key:randomUUID(), boot, hash:digest(quote), expires:Date.now() + 40 * minute});
      return {...quote, intent, environment, externalId:cardAvailable ? externalId : null};
    }
    if (action === 'pedido') return prepare(body);
    if (action === 'pagar') return charge(body);
    if (action === 'situacao') {
      const receipt = unpack(body.receipt, 'receipt');
      const record = attempts.get(receipt.key);
      const info = await lookup(receipt);
      if (record?.sent && receipt.method === 'pix' && !info.pix) {
        const original = await record.payment;
        if (original.pix) info.pix = original.pix;
      }
      return {...info, canSubmit:Boolean(record && !record.sent && info.state === 'pending')};
    }
    throw new CheckoutError(404, 'Página não encontrada.');
  };
}
