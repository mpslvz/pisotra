import {createServer} from 'node:http';
import {createReadStream, readFileSync} from 'node:fs';
import {randomBytes} from 'node:crypto';

const root = new URL('./public/', import.meta.url);
const catalog = readFileSync(new URL('products.js', root), 'utf8');
const products = JSON.parse(catalog.slice(catalog.indexOf('=') + 1).trim().replace(/;$/, ''));
const byId = new Map(products.map(product => [product.id, product]));
const mime = {html:'text/html; charset=utf-8', css:'text/css; charset=utf-8', js:'text/javascript; charset=utf-8', webp:'image/webp'};
const environment = process.env.APPMAX_ENV;
const host = environment === 'production' ? 'appmax.com.br' : 'sandboxappmax.com.br';
const publicOrigin = 'https://pisotra-production.up.railway.app';
let accessToken;
let expiresAt = 0;

async function appmaxRequest(url, options) {
  const response = await fetch(url, {...options, redirect:'error', signal:AbortSignal.timeout(12000)});
  if (!response.ok) {
    const route = new URL(url).pathname;
    if (route === '/v1/payment-link' && response.status === 422) {
      const payload = await response.json().catch(() => ({}));
      console.warn('Appmax validation', JSON.stringify(payload).slice(0, 1200));
    } else {
      console.warn('Appmax request failed', route, response.status);
    }
    throw new Error('Appmax indisponível');
  }
  return response.json();
}

async function token() {
  if (accessToken && Date.now() < expiresAt) return accessToken;
  const data = await appmaxRequest('https://auth.' + host + '/oauth2/token', {
    method:'POST', headers:{'Content-Type':'application/x-www-form-urlencoded'},
    body:new URLSearchParams({grant_type:'client_credentials', client_id:process.env.APPMAX_CLIENT_ID, client_secret:process.env.APPMAX_CLIENT_SECRET})
  });
  if (typeof data.access_token !== 'string') throw new Error('Token ausente');
  accessToken = data.access_token;
  expiresAt = Date.now() + Math.max(0, (Number(data.expires_in) || 0) - 60) * 1000;
  return accessToken;
}

function json(res, status, value) {
  res.writeHead(status, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
  res.end(JSON.stringify(value));
}

function orderFrom(lines) {
  if (!Array.isArray(lines) || !lines.length || lines.length > 25) return null;
  let value = 0;
  const items = [];
  for (const line of lines) {
    const product = byId.get(line?.id);
    if (!product || typeof line.size !== 'string' || !/^(3[4-9]|4[0-4])$/.test(line.size)
        || !Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 99) return null;
    value += product.priceCents * line.quantity;
    items.push(line.quantity + '× ' + product.brand + ' ' + product.name + ' nº ' + line.size);
  }
  return {value, items};
}

let requests = 0;
setInterval(() => {requests = 0;}, 60000).unref();

async function checkout(req, res) {
  if (req.headers.origin !== publicOrigin) return json(res, 403, {message:'Origem inválida.'});
  if (!['sandbox','production'].includes(environment) || !process.env.APPMAX_CLIENT_ID || !process.env.APPMAX_CLIENT_SECRET) {
    return json(res, 503, {message:'Pagamento indisponível no momento.'});
  }
  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (Buffer.byteLength(body) > 16384) return json(res, 413, {message:'Carrinho acima do limite.'});
  }
  let order;
  try { order = orderFrom(JSON.parse(body)); } catch {}
  if (!order) return json(res, 400, {message:'Confira os itens e as numerações do carrinho.'});
  const description = order.items.join('; ');
  if (description.length > 240) return json(res, 400, {message:'Divida os itens em dois pedidos para finalizar.'});
  if (++requests > 20) return json(res, 429, {message:'Tente novamente em um minuto.'});
  try {
    const result = await appmaxRequest('https://api.' + host + '/v1/payment-link', {
      method:'POST',
      headers:{Authorization:'Bearer ' + await token(), 'Content-Type':'application/json', Accept:'application/json'},
      body:JSON.stringify({name:'PISOTRA ' + randomBytes(4).toString('hex').toUpperCase(), value:order.value, description,
        product_type:'physical', payments:[['creditcard','pix']], max_installments:1, allow_multiple_sales:false})
    });
    const url = new URL(result.data.checkout_url);
    if (url.protocol !== 'https:') throw new Error('URL de pagamento inválida');
    return json(res, 200, {url:url.href});
  } catch {
    return json(res, 502, {message:'Não foi possível abrir a Appmax. Seu carrinho foi mantido.'});
  }
}

createServer(async (req, res) => {
  try {
    const route = req.url.split('?')[0];
    if (req.method === 'POST' && route === '/api/checkout') return await checkout(req, res);
    if (!['GET','HEAD'].includes(req.method)) return json(res, 405, {message:'Método inválido.'});
    const file = route === '/' ? 'index.html' : route.slice(1);
    if (!/^(?:[a-z][a-z0-9-]*\.(?:html|css|js|webp)|fotos\/[a-z0-9-]+\.webp)$/.test(file)) {
      return json(res, 404, {message:'Página não encontrada.'});
    }
    const stream = createReadStream(new URL(file, root));
    stream.on('error', () => { if (!res.headersSent) json(res, 404, {message:'Arquivo não encontrado.'}); else res.destroy(); });
    stream.on('open', () => {
      res.writeHead(200, {'Content-Type':mime[file.split('.').pop()],'X-Content-Type-Options':'nosniff'});
      if (req.method === 'HEAD') {stream.destroy(); res.end();} else stream.pipe(res);
    });
  } catch {
    if (!res.headersSent) json(res, 500, {message:'Erro ao atender o pedido.'});
    else res.destroy();
  }
}).listen(80, '0.0.0.0');
