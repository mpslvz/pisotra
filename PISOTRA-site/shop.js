const cartDialog = document.querySelector('#cart-dialog');
const cartItems = document.querySelector('#cart-items');
const checkoutButton = document.querySelector('#cart-checkout');
const cartStatus = document.querySelector('#cart-status');
const addForm = document.querySelector('#add-to-cart');
const addStatus = document.querySelector('#add-status');
const sizeOptions = document.querySelector('#size-options');
const viewCartButton = document.querySelector('#view-cart');
const photoControls = document.querySelector('#photo-controls');
const horizontal = document.querySelector('#photo-horizontal');
const vertical = document.querySelector('#photo-vertical');
const detailStage = document.querySelector('.detail-stage');
const zoomButton = document.querySelector('#zoom-photo');
const cartKey = 'pisotra-demo-cart';
const validSizes = new Set(Array.from({length: 11}, (_, index) => String(34 + index)));
let cart = [];
let checkoutRequest = null;

for (const size of validSizes) {
  const label = document.createElement('label');
  label.className = 'size-option';
  const radio = document.createElement('input');
  radio.type = 'radio';
  radio.name = 'size';
  radio.value = size;
  radio.required = true;
  const number = document.createElement('span');
  number.textContent = size;
  label.append(radio, number);
  sizeOptions.append(label);
}

try {
  const stored = JSON.parse(localStorage.getItem(cartKey));
  if (Array.isArray(stored)) {
    cart = stored.filter(line => byId.has(line?.id) && validSizes.has(line.size)
      && Number.isInteger(line.quantity) && line.quantity > 0 && line.quantity <= 99);
  }
} catch {}

function makeCartLine(line, index) {
  const product = byId.get(line.id);
  const item = document.createElement('li');
  item.className = 'cart-line';
  item.dataset.line = index;
  item.innerHTML = '<img alt="" width="80" height="64"><div><h3></h3><p></p><div class="cart-line-actions"><div class="quantity"><button type="button" data-action="less"><svg class="icon" aria-hidden="true"><use href="#i-minus"/></svg></button><span></span><button type="button" data-action="more"><svg class="icon" aria-hidden="true"><use href="#i-plus"/></svg></button></div><button type="button" class="text-button" data-action="remove">Remover</button><strong class="cart-price"></strong></div></div>';
  const name = brandName(product) + ' ' + product.name;
  const reference = name + ', número ' + line.size;
  const image = item.querySelector('img');
  if (product.photo) image.src = product.photo;
  else image.hidden = true;
  item.querySelector('h3').textContent = name;
  item.querySelector('p').textContent = 'Numeração BR ' + line.size;
  item.querySelector('.quantity span').textContent = line.quantity;
  item.querySelector('.cart-price').textContent = displayPrice(line.quantity * product.priceCents);
  const less = item.querySelector('[data-action="less"]');
  const more = item.querySelector('[data-action="more"]');
  less.disabled = line.quantity <= 1;
  more.disabled = line.quantity >= 99;
  less.setAttribute('aria-label', 'Diminuir quantidade de ' + reference);
  more.setAttribute('aria-label', 'Aumentar quantidade de ' + reference);
  item.querySelector('[data-action="remove"]').setAttribute('aria-label', 'Remover ' + reference);
  return item;
}

function renderCart() {
  const count = cart.reduce((sum, line) => sum + line.quantity, 0);
  const total = cart.reduce((sum, line) => sum + line.quantity * byId.get(line.id).priceCents, 0);
  document.querySelector('#cart-count').textContent = count;
  document.querySelector('#cart-open').setAttribute('aria-label', 'Carrinho, ' + count + (count === 1 ? ' item' : ' itens'));
  document.querySelector('#cart-total').textContent = displayPrice(total);
  document.querySelector('#cart-empty').hidden = count > 0;
  document.querySelector('#cart-summary').hidden = count === 0;
  cartItems.replaceChildren(...cart.map(makeCartLine));
}

function saveCart() {
  try { localStorage.setItem(cartKey, JSON.stringify(cart)); } catch {}
  cartStatus.textContent = '';
  renderCart();
}

cartItems.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (!button || button.disabled || checkoutRequest) return;
  const index = Number(button.closest('[data-line]').dataset.line);
  const action = button.dataset.action;
  if (action === 'remove') cart.splice(index, 1);
  else cart[index].quantity += action === 'more' ? 1 : -1;
  saveCart();
  const row = cartItems.children[Math.min(index, cart.length - 1)];
  const next = row?.querySelector('[data-action="' + action + '"]:not(:disabled)') ?? row?.querySelector('button:not(:disabled)');
  (next ?? document.querySelector('#cart-browse')).focus({preventScroll: true});
});

function openCart() {
  if (details.open) details.close();
  cartStatus.textContent = '';
  if (!cartDialog.open) cartDialog.showModal();
}

function setZoom(zoomed) {
  zoomButton.setAttribute('aria-pressed', String(zoomed));
  detailStage.classList.toggle('is-zoomed', zoomed);
  detailStage.style.removeProperty('--origin-x');
  detailStage.style.removeProperty('--origin-y');
}
zoomButton.addEventListener('click', () => setZoom(!detailStage.classList.contains('is-zoomed')));
detailStage.addEventListener('click', () => {
  if (detailStage.classList.contains('is-zoomed')) setZoom(false);
});
detailStage.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || !detailStage.classList.contains('is-zoomed')) return;
  const box = detailStage.getBoundingClientRect();
  detailStage.style.setProperty('--origin-x', (event.clientX - box.left) / box.width * 100 + '%');
  detailStage.style.setProperty('--origin-y', (event.clientY - box.top) / box.height * 100 + '%');
});
function tiltPhoto() {
  detailStage.style.setProperty('--tilt-x', vertical.value + 'deg');
  detailStage.style.setProperty('--tilt-y', horizontal.value + 'deg');
}
horizontal.addEventListener('input', tiltPhoto);
vertical.addEventListener('input', tiltPhoto);
details.addEventListener('product-opened', () => {
  addForm.reset();
  document.querySelector('#detail-price').textContent = displayPrice(activeProduct.priceCents);
  addStatus.textContent = '';
  viewCartButton.hidden = true;
  addForm.hidden = !activeProduct.photo;
  photoControls.hidden = !activeProduct.photo;
  zoomButton.hidden = !activeProduct.photo;
  photoControls.open = false;
  horizontal.value = '0';
  vertical.value = '0';
  tiltPhoto();
  setZoom(false);
});

addForm.addEventListener('submit', event => {
  event.preventDefault();
  const size = addForm.elements.namedItem('size').value;
  if (!activeProduct?.photo || !validSizes.has(size)) return;
  const line = cart.find(item => item.id === activeProduct.id && item.size === size);
  if (line?.quantity === 99) {
    addStatus.textContent = 'Você atingiu a quantidade máxima para este item.';
    return;
  }
  if (line) line.quantity++;
  else cart.push({id: activeProduct.id, size, quantity: 1});
  saveCart();
  addStatus.textContent = 'Nº ' + size + ' adicionado ao carrinho.';
  viewCartButton.hidden = false;
  if (event.submitter?.value === 'buy') openCart();
});

document.querySelector('#cart-open').addEventListener('click', openCart);
viewCartButton.addEventListener('click', openCart);
document.querySelector('#cart-browse').addEventListener('click', () => {
  cartDialog.close();
  resetCatalog();
  catalog.scrollIntoView();
  search.focus({preventScroll: true});
});
for (const dialog of [cartDialog, details]) {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
}

function clearCheckout() {
  checkoutRequest?.abort();
  checkoutRequest = null;
  checkoutButton.disabled = false;
  cartItems.inert = false;
}
cartDialog.addEventListener('close', clearCheckout);
window.addEventListener('pageshow', event => {
  if (event.persisted) {
    clearCheckout();
    cartStatus.textContent = '';
  }
});
checkoutButton.addEventListener('click', async () => {
  if (!cart.length || checkoutRequest) return;
  const request = new AbortController();
  checkoutRequest = request;
  checkoutButton.disabled = true;
  cartItems.inert = true;
  cartStatus.textContent = 'Abrindo o pagamento…';
  try {
    const response = await fetch('/api/checkout', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(cart),
      signal: request.signal
    });
    const result = await response.json();
    if (request.signal.aborted) return;
    if (!response.ok || !result.url) throw new Error(result.message);
    window.location.assign(result.url);
  } catch (error) {
    if (request.signal.aborted) return;
    cartStatus.textContent = error.message || 'Não foi possível abrir o pagamento. Tente novamente.';
    clearCheckout();
  }
});

renderCart();
