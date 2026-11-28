'use strict';

const el = id => document.getElementById(id);
const money = new Intl.NumberFormat('pt-BR', {style:'currency', currency:'BRL'});
const format = cents => money.format(cents / 100);
const basketKey = 'pisotra-demo-cart';
const draftKey = 'pisotra-checkout-basket';
const receiptKey = 'pisotra-payment-receipt';
const buyer = el('buyer');
const card = el('card-form');
const statusMessage = el('entry-status');
const terminal = new Set(['paid', 'declined', 'refunded']);
let rows = [];
let quote = null;
let receipt = null;
let sdkReady = false;
let sdkFailed = false;
let visitorIp = '';
let busy = false;
let checking = false;
let cardAttempt = null;
let cardTimedOut = false;
let cardTimer;
let pollTimer;
let clockTimer;
let sdkTimer;
let pollCount = 0;
let resuming = false;

function readStored(key, storage) {
  try { return JSON.parse(window[storage].getItem(key)); } catch { return null; }
}
function cartKeyFor(items) {
  return JSON.stringify(items.map(item => [item?.id,item?.size,item?.quantity]).sort((a,b) => String(a).localeCompare(String(b))));
}
function saveReceipt() {
  let saved = false;
  try { sessionStorage.setItem(receiptKey, JSON.stringify(receipt)); saved = true; } catch {}
  try { history.replaceState({...history.state, pisotraReceipt:receipt}, ''); saved = true; } catch {}
  return saved;
}
function readBasket() {
  if (location.hash.startsWith('#itens=')) {
    try {
      const items = JSON.parse(decodeURIComponent(location.hash.slice(7)));
      history.replaceState({...history.state, pisotraItems:items}, '', location.pathname);
      return items;
    } catch {}
  }
  return history.state?.pisotraItems ?? readStored(draftKey, 'sessionStorage') ?? readStored(basketKey, 'localStorage') ?? [];
}

async function api(action, data) {
  const response = await fetch('/api/pagamento/' + action, {
    method:'POST', credentials:'same-origin', headers:{'Content-Type':'application/json'},
    body:JSON.stringify(data), signal:AbortSignal.timeout(55_000)
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(result.message || 'Não foi possível consultar o pedido. Tente novamente.');
    error.status = response.status;
    throw error;
  }
  return result;
}

function summary(details) {
  const list = details.items.map(line => {
    const row = document.createElement('li');
    row.className = 'order-line';
    const image = document.createElement('img');
    image.width = 88;
    image.height = 70;
    image.alt = line.brand + ' ' + line.name;
    if (typeof line.photo === 'string' && /^fotos\/[a-z0-9-]+\.webp$/.test(line.photo)) image.src = '/' + line.photo;
    const copy = document.createElement('div');
    const title = document.createElement('h3');
    title.textContent = (line.brand === 'On' ? 'On Running' : line.brand) + ' ' + line.name;
    const size = document.createElement('p');
    size.textContent = 'BR ' + line.size + ' · ' + line.quantity + ' × ' + format(line.unitCents);
    const amount = document.createElement('strong');
    amount.textContent = format(line.subtotalCents);
    copy.append(title, size, amount);
    row.append(image, copy);
    return row;
  });
  el('order-items').replaceChildren(...list);
  const count = details.items.reduce((n, item) => n + item.quantity, 0);
  el('pair-count').textContent = count + (count === 1 ? ' par' : ' pares');
  el('subtotal').textContent = el('total').textContent = format(details.totalCents);
  el('start-card').textContent = 'Pagar ' + format(details.totalCents) + ' no cartão';
  el('initial-status').hidden = true;
  el('pay-layout').hidden = false;
}

const method = () => document.querySelector('input[name="method"]:checked').value;
function updateEntry() {
  const useCard = method() === 'card';
  const native = !useCard || Boolean(quote?.externalId);
  el('pix-form').hidden = useCard || sdkFailed;
  card.hidden = !useCard || !native || sdkFailed;
  buyer.hidden = resuming || !native || sdkFailed;
  el('methods').hidden = resuming;
  el('methods').disabled = busy;
  buyer.inert = busy;
  el('start-pix').disabled = el('start-card').disabled = busy || !sdkReady || !visitorIp || sdkFailed;
  if (cardTimedOut) el('start-card').disabled = true;
  const fallback = !resuming && !receipt && (!native || sdkFailed);
  el('hosted-pay').hidden = !fallback;
  el('hosted-pay').disabled = busy;
  if (!native) el('connection').textContent = 'O cartão será processado na página da Appmax.';
  else if (sdkFailed) el('connection').textContent = 'Não foi possível conectar a este formulário da Appmax.';
  else if (!sdkReady || !visitorIp) el('connection').textContent = 'Conectando à Appmax…';
  else el('connection').textContent = 'Pagamento processado pela Appmax.';
}

function setupSdk() {
  if (sdkReady || document.querySelector('script[data-gateway]')) return;
  const script = document.createElement('script');
  script.dataset.gateway = 'appmax';
  script.src = quote.environment === 'sandbox'
    ? 'https://scripts.sandboxappmax.com.br/appmax.min.js' : 'https://scripts.appmax.com.br/appmax.min.js';
  function connectionError() { sdkFailed = true; updateEntry(); }
  sdkTimer = setTimeout(() => { if (!visitorIp) connectionError(); }, 17000);
  script.onerror = connectionError;
  script.onload = () => {
    try {
      // The positional callback is supported across the provider's cached and current SDK versions.
      window.AppmaxScripts.init(result => {
        if (typeof result?.ip === 'string' && result.ip) {
          visitorIp = result.ip;
          clearTimeout(sdkTimer);
          sdkFailed = false;
          updateEntry();
          return;
        }
        const token = typeof result === 'string' ? result : result?.token;
        if (!cardAttempt || !token) return;
        const attempt = cardAttempt;
        cardAttempt = null;
        clearTimeout(cardTimer);
        card.reset();
        el('holder-field').hidden = true;
        el('holder-document').required = false;
        void submitOrder(attempt, {token, holder:attempt.holder, holderDocument:attempt.holderDocument});
      }, () => {
        if (!cardAttempt) return;
        clearTimeout(cardTimer);
        cardAttempt = null;
        busy = false;
        statusMessage.textContent = 'A Appmax não validou o cartão. Confira os dados e tente novamente.';
        updateEntry();
      }, quote.externalId ?? undefined);
      sdkReady = true;
      updateEntry();
    } catch { connectionError(); }
  };
  document.head.append(script);
}

function collectCustomer() {
  const data = new FormData(buyer);
  return {name:data.get('fullName'), email:data.get('email'), phone:data.get('phone'),
    document:data.get('document'), ip:visitorIp,
    address:Object.fromEntries(['postcode','state','street','number','complement','district','city'].map(key => [key,data.get(key)]))};
}
function beginAttempt() {
  if (busy || !sdkReady || !visitorIp || sdkFailed || (method() === 'card' && cardTimedOut)
      || (!resuming && !buyer.reportValidity())) return null;
  if (resuming && (!receipt?.canSubmit || receipt.method !== method())) return null;
  const attempt = {method:method(), customer:resuming ? null : collectCustomer()};
  busy = true;
  statusMessage.textContent = 'Preparando o pagamento…';
  updateEntry();
  return attempt;
}
buyer.addEventListener('submit', event => event.preventDefault());
el('methods').addEventListener('change', () => { statusMessage.textContent = ''; updateEntry(); });
el('same-document').addEventListener('change', event => {
  el('holder-field').hidden = event.target.checked;
  el('holder-document').required = !event.target.checked;
});
el('start-pix').addEventListener('click', () => {
  const attempt = beginAttempt();
  if (attempt) void submitOrder(attempt, {});
});
card.addEventListener('submit', event => {
  // Prevent native navigation even if the gateway script fails to load. Only its token goes to our server.
  event.preventDefault();
  const attempt = beginAttempt();
  if (!attempt || method() !== 'card') { event.stopImmediatePropagation(); return; }
  attempt.holder = card.elements.namedItem('card-holder-name').value;
  attempt.holderDocument = el('same-document').checked ? '' : el('holder-document').value;
  cardAttempt = attempt;
  statusMessage.textContent = 'Validando o cartão na Appmax…';
  clearTimeout(cardTimer);
  cardTimer = setTimeout(() => {
    if (cardAttempt !== attempt) return;
    cardAttempt = null;
    cardTimedOut = true;
    busy = false;
    statusMessage.textContent = 'A validação do cartão expirou. Recarregue a página para tentar de novo.';
    updateEntry();
  }, 35_000);
}, true);

async function submitOrder(attempt, payment) {
  try {
    if (!resuming) {
      const order = await api('pedido', {intent:quote.intent, items:rows, method:attempt.method, customer:attempt.customer});
      receipt = {...order, items:quote.items, totalCents:quote.totalCents, state:'pending', canSubmit:true};
      if (!saveReceipt()) throw new Error('Abra o pagamento em uma aba com armazenamento disponível.');
    }
    resuming = false;
    receipt.canSubmit = false;
    saveReceipt();
    statusMessage.textContent = attempt.method === 'pix' ? 'Gerando o Pix deste pedido…' : 'Consultando a autorização do cartão…';
    const result = await api('pagar', {receipt:receipt.receipt, ...payment});
    recordResult(result);
    showReceipt(true);
  } catch (error) {
    if (receipt) {
      showReceipt(true);
      await refreshReceipt();
    } else {
      statusMessage.textContent = error.message || 'Não foi possível iniciar o pedido.';
    }
  } finally { busy = false; updateEntry(); }
}

function recordResult(result) {
  receipt.state = result.state ?? 'checking';
  receipt.canSubmit = Boolean(result.canSubmit);
  if (result.pix) receipt.pix = result.pix;
  saveReceipt();
  if (receipt.state === 'paid' && !receipt.basketCleared) {
    try {
      const purchased = cartKeyFor(receipt.items);
      const current = readStored(basketKey, 'localStorage');
      if (Array.isArray(current) && cartKeyFor(current) === purchased) localStorage.removeItem(basketKey);
      const draft = readStored(draftKey, 'sessionStorage');
      if (Array.isArray(draft) && cartKeyFor(draft) === purchased) sessionStorage.removeItem(draftKey);
      receipt.basketCleared = true;
      saveReceipt();
    } catch {}
  }
}

function updateClock() {
  const expires = receipt?.pix?.expiresAt;
  if (!expires) { el('pix-expiry').textContent = ''; return; }
  const seconds = Math.max(0, Math.ceil((Date.parse(expires) - Date.now()) / 1000));
  el('pix-expiry').textContent = seconds > 0
    ? 'Código válido por ' + Math.floor(seconds / 60) + ' min ' + String(seconds % 60).padStart(2,'0') + ' s.'
    : 'O prazo deste código terminou. Consulte a situação do pedido.';
  el('copy-pix').disabled = seconds === 0;
  if (!seconds) {
    el('pix-qr').hidden = true;
    el('pix-code').hidden = true;
    document.querySelector('label[for="pix-code"]').hidden = true;
    clearInterval(clockTimer);
  }
}

function showReceipt(focus = false) {
  el('entry').hidden = true;
  el('delivery-estimate').hidden = true;
  el('receipt-panel').hidden = false;
  el('order-reference').textContent = 'Pedido ' + receipt.orderId;
  const states = {
    paid:['Pagamento confirmado', 'A Appmax confirmou o pagamento deste pedido.'],
    review:['Cartão em análise', 'A Appmax está analisando a autorização do cartão.'],
    declined:['Pagamento não concluído', 'A Appmax encerrou a tentativa. Você pode voltar ao carrinho para fazer outro pedido.'],
    refunded:['Pagamento estornado', 'A Appmax informa que o valor deste pedido foi estornado.'],
    pending:['Aguardando pagamento', receipt.pix ? 'Escaneie o QR Code ou copie o código para pagar no aplicativo do seu banco.' : 'Consulte a situação deste pedido antes de iniciar outra tentativa.'],
    checking:['Consultando o pagamento', 'A confirmação deste pedido ainda está pendente.']
  };
  const [title, note] = states[receipt.state] ?? states.checking;
  el('receipt-title').textContent = title;
  el('receipt-note').textContent = receipt.canSubmit ? 'Seu pedido está pronto para continuar o pagamento.' : note;
  if (focus) el('receipt-title').focus({preventScroll:false});
  el('resume-pay').hidden = !receipt.canSubmit;
  el('refresh-status').hidden = terminal.has(receipt.state);
  el('continue-store').hidden = !terminal.has(receipt.state);
  el('continue-store').href = receipt.state === 'declined' ? '/#carrinho' : '/#catalogo';
  el('continue-store').textContent = receipt.state === 'declined' ? 'Voltar ao carrinho' : 'Voltar à vitrine';
  const paid = receipt.state === 'paid';
  el('receipt-delivery').hidden = !paid;
  const help = el('order-help');
  help.textContent = paid ? 'Consultar entrega pelo WhatsApp' : 'Falar com a PISOTRA';
  const message = paid
    ? 'Olá, PISOTRA! Gostaria de consultar a entrega do pedido ' + receipt.orderId + '. Já tem código de rastreio?'
    : 'Olá! Preciso de ajuda com o pedido PISOTRA ' + receipt.orderId + '.';
  help.href = 'https://wa.me/5569999266223?text=' + encodeURIComponent(message);
  clearInterval(clockTimer);
  const showPix = receipt.method === 'pix' && receipt.state === 'pending' && receipt.pix?.code;
  el('pix-instructions').hidden = !showPix;
  if (showPix) {
    el('pix-code').value = receipt.pix.code;
    el('pix-code').hidden = false;
    document.querySelector('label[for="pix-code"]').hidden = false;
    const qr = el('pix-qr');
    qr.hidden = !receipt.pix.png;
    if (receipt.pix.png && qr.dataset.order !== String(receipt.orderId)) {
      qr.src = 'data:image/png;base64,' + receipt.pix.png;
      qr.dataset.order = receipt.orderId;
    }
    el('copy-pix').disabled = false;
    updateClock();
    if (receipt.pix.expiresAt && Date.parse(receipt.pix.expiresAt) > Date.now()) clockTimer = setInterval(updateClock,1000);
  }
  scheduleStatus();
}

function scheduleStatus() {
  clearTimeout(pollTimer);
  if (!receipt || resuming || terminal.has(receipt.state) || document.hidden || pollCount >= 24) return;
  pollTimer = setTimeout(() => { pollCount++; void refreshReceipt(); }, 15000);
}
async function refreshReceipt() {
  if (!receipt || checking || resuming) return;
  checking = true;
  el('refresh-status').disabled = true;
  try {
    recordResult(await api('situacao', {receipt:receipt.receipt}));
    showReceipt();
  } catch (error) {
    el('receipt-note').textContent = error.status === 410
      ? 'O período de consulta online terminou. Fale com a PISOTRA informando o número do pedido.'
      : 'A consulta está indisponível. Você pode conferir este mesmo pedido novamente.';
    if (error.status === 410) pollCount = 24;
    scheduleStatus();
  } finally { checking = false; el('refresh-status').disabled = false; }
}
el('refresh-status').addEventListener('click', () => void refreshReceipt());
el('resume-pay').addEventListener('click', async () => {
  if (!receipt.canSubmit || busy) return;
  try {
    if (!quote) quote = await api('resumo', {items:rows});
    resuming = true;
    document.querySelector('input[name="method"][value="' + receipt.method + '"]').checked = true;
    el('receipt-panel').hidden = true;
    el('delivery-estimate').hidden = false;
    el('entry').hidden = false;
    statusMessage.textContent = '';
    clearTimeout(pollTimer);
    setupSdk();
    updateEntry();
  } catch (error) { el('receipt-note').textContent = error.message; }
});
el('copy-pix').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(el('pix-code').value);
    el('copy-status').textContent = 'Código Pix copiado.';
  } catch {
    el('pix-code').focus();
    el('pix-code').select();
    el('copy-status').textContent = 'Código selecionado. Toque em copiar.';
  }
});
el('hosted-pay').addEventListener('click', async () => {
  if (receipt || busy) return;
  busy = true;
  updateEntry();
  try {
    const response = await fetch('/api/checkout', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(rows)});
    const result = await response.json();
    if (!response.ok || !result.url) throw new Error(result.message);
    location.assign(result.url);
  } catch (error) {
    statusMessage.textContent = error.message || 'Não foi possível abrir a página da Appmax.';
    busy = false;
    updateEntry();
  }
});
document.addEventListener('visibilitychange', scheduleStatus);
window.addEventListener('pagehide', () => { clearTimeout(pollTimer); clearInterval(clockTimer); });
window.addEventListener('pageshow', event => {
  if (event.persisted && receipt && !resuming) { showReceipt(); void refreshReceipt(); }
  else if (event.persisted && busy && !receipt) { busy = false; cardAttempt = null; updateEntry(); }
});

async function start() {
  for (const uf of 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ')) {
    buyer.elements.namedItem('state').add(new Option(uf, uf));
  }
  rows = readBasket();
  const last = history.state?.pisotraReceipt ?? readStored(receiptKey, 'sessionStorage');
  const matching = Array.isArray(rows) && Array.isArray(last?.items) && cartKeyFor(rows) === cartKeyFor(last.items);
  if (last?.receipt && Array.isArray(last.items) && (history.state?.pisotraReceipt || (matching && !terminal.has(last.state)))) {
    receipt = {...last, state:'checking', canSubmit:false};
    rows = last.items.map(({id,size,quantity}) => ({id,size,quantity}));
    summary(last);
    showReceipt();
    void refreshReceipt();
    return;
  }
  if (!Array.isArray(rows) || !rows.length) {
    el('initial-status').textContent = 'Seu carrinho está vazio. Escolha um tênis na vitrine para continuar.';
    return;
  }
  try {
    quote = await api('resumo', {items:rows});
    summary(quote);
    updateEntry();
    setupSdk();
  } catch (error) { el('initial-status').textContent = error.message || 'Não foi possível carregar o pedido.'; }
}
void start();
