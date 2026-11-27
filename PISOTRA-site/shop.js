const cartDialog = document.querySelector('#cart-dialog');
const cartItems = document.querySelector('#cart-items');
const checkoutButton = document.querySelector('#cart-checkout');
const cartStatus = document.querySelector('#cart-status');
const addForm = document.querySelector('#add-to-cart');
const addStatus = document.querySelector('#add-status');
const sizeSelect = document.querySelector('#shoe-size');
const photoControls = document.querySelector('#photo-controls');
const horizontal = document.querySelector('#photo-horizontal');
const vertical = document.querySelector('#photo-vertical');
const detailImage = document.querySelector('#detail-image');
const cartKey = 'pisotra-demo-cart';
const validSizes = new Set([...sizeSelect.options].map(option => option.value).filter(Boolean));
let cart = [];

try {
  const stored = JSON.parse(localStorage.getItem(cartKey));
  if (Array.isArray(stored)) {
    cart = stored.filter(line => byId.has(line?.id) && validSizes.has(line.size)
      && Number.isInteger(line.quantity) && line.quantity > 0 && line.quantity <= 99);
  }
} catch {}

function renderCart() {
  const count = cart.reduce((sum, line) => sum + line.quantity, 0);
  const total = cart.reduce((sum, line) => sum + line.quantity * byId.get(line.id).priceCents, 0);
  document.querySelector('#cart-count').textContent = count;
  document.querySelector('#cart-total').textContent = count ? `Total: ${displayPrice(total)}` : 'Seu carrinho está vazio.';
  checkoutButton.hidden = count === 0;
  cartItems.replaceChildren(...cart.map((line, index) => {
    const product = byId.get(line.id);
    const item = document.createElement('li');
    const text = document.createElement('div');
    const title = document.createElement('strong');
    const subtitle = document.createElement('p');
    const remove = document.createElement('button');
    title.textContent = `${product.brand} ${product.name}`;
    subtitle.textContent = `Nº ${line.size} · ${line.quantity} un. · ${displayPrice(line.quantity * product.priceCents)}`;
    remove.type = 'button';
    remove.textContent = 'Remover';
    remove.setAttribute('aria-label', `Remover ${title.textContent}, número ${line.size}`);
    remove.addEventListener('click', () => {
      cart.splice(index, 1);
      saveCart();
      (cartItems.querySelector('button') ?? cartDialog.querySelector('.close')).focus();
    });
    text.append(title, subtitle);
    item.append(text, remove);
    return item;
  }));
}

function saveCart() {
  try { localStorage.setItem(cartKey, JSON.stringify(cart)); } catch {}
  renderCart();
}

function openCart() {
  cartStatus.textContent = '';
  cartDialog.showModal();
}

function tiltPhoto() {
  detailImage.style.transform = `perspective(620px) rotateX(${vertical.value}deg) rotateY(${horizontal.value}deg)`;
}

horizontal.addEventListener('input', tiltPhoto);
vertical.addEventListener('input', tiltPhoto);
details.addEventListener('product-opened', () => {
  addForm.reset();
  document.querySelector('#detail-price').textContent = displayPrice(activeProduct.priceCents);
  addStatus.textContent = '';
  addForm.hidden = !activeProduct.photo;
  photoControls.hidden = !activeProduct.photo;
  photoControls.open = false;
  horizontal.value = '0';
  vertical.value = '0';
  tiltPhoto();
});

addForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!activeProduct?.photo || !validSizes.has(sizeSelect.value)) return;
  const line = cart.find(item => item.id === activeProduct.id && item.size === sizeSelect.value);
  if (line?.quantity === 99) {
    addStatus.textContent = 'Você atingiu a quantidade máxima para este item.';
    return;
  }
  if (line) line.quantity++;
  else cart.push({id: activeProduct.id, size: sizeSelect.value, quantity: 1});
  saveCart();
  addStatus.textContent = 'Adicionado ao carrinho.';
  if (event.submitter?.value === 'buy') {
    details.close();
    openCart();
  }
});

document.querySelector('#cart-open').addEventListener('click', openCart);
checkoutButton.addEventListener('click', async () => {
  if (!cart.length || checkoutButton.disabled) return;
  checkoutButton.disabled = true;
  cartStatus.textContent = 'Abrindo o pagamento…';
  try {
    const response = await fetch('/api/checkout', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(cart)
    });
    const result = await response.json();
    if (!response.ok || !result.url) throw new Error(result.message);
    window.location.assign(result.url);
  } catch (error) {
    cartStatus.textContent = error.message || 'Não foi possível abrir o pagamento. Tente novamente.';
    checkoutButton.disabled = false;
  }
});

renderCart();
