import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createCheckoutApi} from './checkout.mjs';

const source = readFileSync(new URL('./products.js', import.meta.url), 'utf8');
const catalog = new Map(JSON.parse(source.slice(source.indexOf('=') + 1).trim().replace(/;$/, ''))
  .map(product => [product.id, product]));
const rows = [
  {id:'342276337', size:'39', quantity:2},
  {id:'on-pendente', size:'40', quantity:1},
  {id:'342276337', size:'41', quantity:1}
];
const customer = {name:'Pessoa de Teste', email:'teste@example.invalid', phone:'11900000000', document:'19100000000',
  ip:'192.0.2.1', address:{postcode:'01001000', street:'Rua de Teste', number:'10', district:'Centro', city:'São Paulo', state:'SP'}};
const fakePix = {pix_emv:'pix-para-teste-local', pix_expiration_date:'2027-02-15 14:30:00'};
function setup(extra = {}) {
  const calls = [];
  let status = 'pendente';
  const config = {catalog, environment:'sandbox', externalId:'bbbbbbbb-0000-4000-8000-000000000001',
    secret:'unit-test-only', async request(path, body) {
      calls.push({path,body});
      if (path === '/v1/customers') return {data:{customer:{id:101}}};
      if (path === '/v1/orders') return {data:{order:{id:401,status:'pendente'}}};
      if (path === '/v1/orders/401') return {data:{order:{id:401,status}}};
      if (path === '/v1/payments/pix') return {data:{payment:fakePix}};
      if (path === '/v1/payments/credit-card') {
        status = 'autorizado';
        if (extra.timeoutAfterSubmission) throw new Error('simulated transport failure');
        return {data:{order:{id:401,status}}};
      }
      throw new Error('Unexpected provider path: ' + path);
    }};
  return {handle:createCheckoutApi(config), calls, config};
}
async function create(handle, method = 'pix') {
  const q = await handle('resumo', {items:rows});
  const payload = {intent:q.intent, items:rows, customer, method};
  const [first, second] = await Promise.all([handle('pedido', payload), handle('pedido', payload)]);
  assert.deepEqual(first, second);
  return {q, payload, order:first};
}

test('the summary and provider order retain each model, size and quantity at catalog prices', async () => {
  const {handle,calls} = setup();
  const {q,payload} = await create(handle);
  assert.equal(q.totalCents, 73000);
  assert.deepEqual(q.items.map(x=>[x.id,x.size,x.quantity,x.subtotalCents,x.photo]),[
    ['342276337','39',2,34000,'fotos/342276337.webp'], ['on-pendente','40',1,22000,'fotos/on-pendente.webp'],
    ['342276337','41',1,17000,'fotos/342276337.webp']
  ]);
  assert.equal(calls.length,2);
  const data = calls[1].body;
  assert.equal(data.shipping_value,0);
  assert.equal(data.products_value,undefined);
  assert.deepEqual(data.products.map(x=>[x.sku,x.quantity,x.unit_value]),[
    ['342276337-39',2,17000], ['on-pendente-40',1,22000], ['342276337-41',1,17000]
  ]);
  assert.ok(data.products.every(x=>x.type==='physical'));
  await assert.rejects(handle('pedido',{...payload,items:rows.slice(0,1)}),{status:409});
  const saturated = [{...rows[0],quantity:98},{...rows[0],quantity:2}];
  await assert.rejects(handle('resumo',{items:saturated}),{status:400});
  const maliciousPrice = await handle('resumo',{items:[{...rows[0],priceCents:1,subtotalCents:1}]});
  assert.equal(maliciousPrice.totalCents,34000);
});

test('Pix instructions are reused and the same receipt survives a server restart',async () => {
  const {handle,calls,config} = setup();
  const {order} = await create(handle);
  const data = {receipt:order.receipt};
  const [one,two] = await Promise.all([handle('pagar',data),handle('pagar',data)]);
  assert.deepEqual(one,two);
  assert.equal(one.pix.code,fakePix.pix_emv);
  assert.equal(one.pix.expiresAt,'2027-02-15T17:30:00.000Z');
  assert.equal((await handle('situacao',data)).pix.code,one.pix.code);
  assert.equal((await createCheckoutApi(config)('pagar',data)).canSubmit,false);
  assert.equal(calls.filter(x=>x.path==='/v1/payments/pix').length,1);
  await assert.rejects(handle('situacao',{receipt:order.receipt+'x'}),{status:410});
});

test('an ambiguous card response is reconciled without resubmitting a charge',async () => {
  const {handle,calls} = setup({timeoutAfterSubmission:true});
  const {order} = await create(handle,'card');
  const args = {receipt:order.receipt,token:'mock-token-for-unit-test',holder:'Pessoa de Teste'};
  const [first,second] = await Promise.all([handle('pagar',args),handle('pagar',args)]);
  assert.deepEqual(first,second);
  assert.equal(first.state,'review');
  assert.equal((await handle('pagar',args)).state,'review');
  const payments = calls.filter(x=>x.path==='/v1/payments/credit-card');
  assert.equal(payments.length,1);
  assert.deepEqual(payments[0].body.payment_data.credit_card,{token:args.token,holder_name:args.holder,
    holder_document_number:customer.document,installments:1});
});

test('large mixed carts stay itemized and a missing card identifier leaves Pix available',async () => {
  const {config}=setup();
  const handle=createCheckoutApi({...config,externalId:null});
  const items=[...catalog.keys()].slice(0,35).map(id=>({id,size:'38',quantity:1}));
  const q=await handle('resumo',{items});
  assert.equal(q.items.length,35);
  assert.equal(q.externalId,null);
  await assert.rejects(handle('pedido',{intent:q.intent,items,customer,method:'card'}),{status:503});
  assert.equal((await handle('pedido',{intent:q.intent,items,customer,method:'pix'})).orderId,401);
});
