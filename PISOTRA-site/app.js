const brl = new Intl.NumberFormat('pt-BR', {style: 'currency', currency: 'BRL'});
const displayPrice = cents => brl.format(cents / 100);

const featuredLines = [
  {key: 'Superstar', match: product => /^superstar/i.test(product.name), lead: /branco/i,
    note: 'O Adidas com biqueira em formato de concha, em branco ou preto.'},
  {key: 'Samba', match: product => /^samba og|^sambae/i.test(product.name), lead: /branco/i,
    note: 'Clássicos Adidas de perfil baixo, incluindo Samba OG Branco e Sambae Branco.'},
  {key: 'Dunk', match: product => /^dunk low/i.test(product.name), lead: /panda/i,
    note: 'O clássico de quadra da Nike em combinações como Panda e Cacao Wow.'},
  {key: 'ADI2000', match: product => /^adi2000/i.test(product.name), lead: /triple white/i,
    note: 'Visual de skate dos anos 2000, com perfil robusto e opções em branco, preto e outras cores.'},
  {key: 'Air Force', match: product => /^air force/i.test(product.name), lead: /white & white masculino/i,
    note: 'A silhueta clássica da Nike, do branco total às versões com detalhes contrastantes.'},
  {key: 'Campus', match: product => /^campus 00s/i.test(product.name), lead: /grey/i,
    note: 'Adidas Campus 00s em cinza ou preto.'},
  {key: 'Nike Retrô', match: product => /^(zoom vomero 5|p-6000)/i.test(product.name), lead: /photon dust/i,
    note: 'Nike Vomero 5 e P-6000 com visual de corrida retrô.'},
  {key: 'Adidas Retrô', match: product => /^(gazelle|handball spezial|sl 72)/i.test(product.name), lead: /gazelle/i,
    note: 'Gazelle Indoor, Handball Spezial e SL 72.'},
  {key: 'On', match: product => product.brand === 'On', lead: /cloud 6/i,
    note: 'Tênis de corrida com entressolas marcantes, como Cloudmonster e Cloudsurfer.'},
  {key: 'Yeezy', match: product => /^yeezy/i.test(product.name), lead: /cream white/i,
    note: 'Yeezy Boost 350 V2 em Cream White e Zebra.'}
];
const featuredGroups = featuredLines.map(({match, lead}) => products.filter(match)
  .sort((a, b) => Number(lead.test(b.name)) - Number(lead.test(a.name))));
const lineProducts = Array.from(
  {length: Math.max(...featuredGroups.map(group => group.length))},
  (_, index) => featuredGroups.flatMap(group => group[index] ? [group[index]] : [])
).flat();
const featuredIds = [
  '368889981',
  '264778141',
  '342276337',
  '363462385',
  '263933426',
  '264774251',
  '272066588',
  'adidas-adi2000-triple-white',
  '332359432',
  '273431676',
  'on-pendente',
  'adidas-yeezy-zebra',
  'adidas-yeezy-cream-white'
];
const lineProductsById = new Map(lineProducts.map(product => [product.id, product]));
const featuredProducts = [
  ...featuredIds.map(id => lineProductsById.get(id)).filter(Boolean),
  ...lineProducts.filter(product => !featuredIds.includes(product.id))
];
const familyDetails = [
  [/air force/i, 'Clássico de basquete com perfil baixo e sola robusta.'],
  [/court borough|dunk low/i, 'Perfil baixo inspirado em tênis de quadra.'],
  [/p-6000/i, 'Visual de corrida retrô com linhas sobrepostas no cabedal.'],
  [/total90/i, 'Perfil baixo inspirado nas chuteiras de futebol.'],
  [/adi2000|campus/i, 'Visual inspirado no skate com proporções mais largas.'],
  [/adistar|megaride/i, 'Visual de corrida retrô com entressola marcada.'],
  [/adizero/i, 'Modelo de corrida com perfil esportivo e entressola alta.'],
  [/handball spezial|samba/i, 'Perfil baixo inspirado em calçados esportivos de quadra.'],
  [/sl 72/i, 'Perfil baixo e visual de corrida vintage.'],
  [/superstar/i, 'Clássico com biqueira estruturada em formato de concha.']
];

const grid = document.querySelector('#products');
const filters = document.querySelector('#filters');
const search = document.querySelector('#search');
const sortProducts = document.querySelector('#sort-products');
const saved = document.querySelector('#saved');
const details = document.querySelector('#details');
const catalog = document.querySelector('#catalogo');
const modelRail = document.querySelector('#hero-models');
const menuToggle = document.querySelector('#menu-toggle');
const primaryNav = document.querySelector('#primary-nav');
const byId = new Map(products.map(product => [product.id, product]));
const favorites = new Set();
const pageSize = 12;
let visibleLimit = pageSize;
let brand = 'Todos';
let onlyFavorites = false;
let activeProduct = null;

function setMenu(open) {
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  menuToggle.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
}
menuToggle.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') !== 'true';
  setMenu(open);
  if (open) primaryNav.querySelector('a').focus({preventScroll: true});
});
document.addEventListener('click', event => {
  if (!menuToggle.contains(event.target) && menuToggle.getAttribute('aria-expanded') === 'true') setMenu(false);
});
document.addEventListener('focusin', event => {
  if (menuToggle.getAttribute('aria-expanded') === 'true' && !menuToggle.contains(event.target) && !primaryNav.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuToggle.focus();
  }
});
window.matchMedia('(max-width: 800px)').addEventListener('change', () => setMenu(false));

try {
  const stored = JSON.parse(localStorage.getItem('pisotra-favorites'));
  if (Array.isArray(stored)) {
    for (const key of stored) {
      const match = byId.get(key) ?? products.find(product => product.name === key
        || product.name.startsWith(key + ' '));
      if (match) favorites.add(match.id);
    }
  }
} catch {}

const normalize = value => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const brandName = product => product.brand === 'On' ? 'On Running' : product.brand;
const colorAliases = [
  [/white|branc[oa]/, 'branco branca white'], [/black|pret[oa]/, 'preto preta black'],
  [/grey|gray|cinza/, 'cinza grey gray'], [/azul|blue/, 'azul blue'],
  [/creme|cream/, 'creme cream'], [/pink|rosa/, 'rosa pink'],
  [/verde|green/, 'verde green'], [/brown|marrom/, 'marrom brown'],
  [/silver|prata/, 'prata silver'], [/panda|zebra/, 'preto branco black white']
];
const searchable = new Map(products.map(product => {
  const name = normalize(brandName(product) + ' ' + product.name);
  const aliases = colorAliases.filter(([pattern]) => pattern.test(name)).map(([, words]) => words);
  return [product.id, [name, ...aliases].join(' ')];
}));

function setPhoto(frame, product) {
  const image = frame.querySelector('img');
  const status = frame.querySelector('.photo-status');
  image.alt = product.photoAlt ?? (product.photo ? brandName(product) + ' ' + product.name : '');
  image.hidden = !product.photo;
  status.hidden = Boolean(product.photo);
  status.textContent = 'Foto a confirmar';
  image.onerror = () => {
    image.hidden = true;
    status.hidden = false;
    status.textContent = 'Foto indisponível no momento';
  };
  if (product.photo) image.src = product.photo;
  else image.removeAttribute('src');
}

function updateFavoriteButton(button, product) {
  const favorite = favorites.has(product.id);
  button.dataset.favorite = product.id;
  button.setAttribute('aria-pressed', String(favorite));
  button.setAttribute('aria-label', (favorite ? 'Remover dos favoritos: ' : 'Favoritar ') + brandName(product) + ' ' + product.name);
}

function updateSavedCount() {
  const counter = document.querySelector('#count');
  counter.textContent = favorites.size;
  counter.hidden = !favorites.size;
  saved.setAttribute('aria-label', 'Favoritos, ' + favorites.size + (favorites.size === 1 ? ' modelo' : ' modelos'));
  saved.setAttribute('aria-pressed', String(onlyFavorites));
}

function makeCard(product) {
  const card = document.createElement('article');
  card.className = 'card';
  card.innerHTML = '<div class="card-photo product-photo"><img loading="lazy" decoding="async" width="800" height="640" alt=""><span class="photo-status" hidden></span></div><div class="product-copy"><p class="card-brand"></p><h3><button type="button" class="product-open" aria-haspopup="dialog"></button></h3><div class="card-bottom"><span class="card-price"></span><span class="card-plus" aria-hidden="true"><svg class="icon"><use href="#i-plus"/></svg></span></div></div><button type="button" class="heart"><svg class="icon" aria-hidden="true"><use href="#i-heart"/></svg></button>';
  const button = card.querySelector('.product-open');
  button.dataset.details = product.id;
  button.textContent = product.name;
  button.setAttribute('aria-label', 'Ver ' + brandName(product) + ' ' + product.name + ', ' + displayPrice(product.priceCents));
  card.querySelector('.card-brand').textContent = brandName(product);
  card.querySelector('.card-price').textContent = displayPrice(product.priceCents);
  setPhoto(card.querySelector('.product-photo'), product);
  updateFavoriteButton(card.querySelector('.heart'), product);
  return card;
}

function renderCatalog() {
  updateSavedCount();
  document.querySelector('#catalog-title').firstChild.textContent = onlyFavorites ? 'Seus favoritos' : 'Vitrine de tênis';
  const selectedLine = featuredLines.find(line => line.key === brand);
  const brandNote = document.querySelector('#brand-note');
  brandNote.textContent = selectedLine?.note ?? '';
  brandNote.hidden = !brandNote.textContent;
  for (const button of filters.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.brand === brand));
  }
  const terms = normalize(search.value.trim()).split(/\s+/).filter(term => term && term !== 'e');
  const selection = onlyFavorites ? products : featuredProducts;
  const visible = selection.filter(product => (!selectedLine || selectedLine.match(product))
    && (!onlyFavorites || favorites.has(product.id))
    && terms.every(term => searchable.get(product.id).includes(term)));
  if (sortProducts.value === 'price-asc') visible.sort((a, b) => a.priceCents - b.priceCents);
  if (sortProducts.value === 'price-desc') visible.sort((a, b) => b.priceCents - a.priceCents);
  if (sortProducts.value === 'name') visible.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', {numeric: true}));
  document.querySelector('#results').textContent = visible.length + (visible.length === 1 ? ' modelo' : ' modelos');
  const showing = visible.slice(0, visibleLimit);
  grid.replaceChildren(...showing.map(makeCard));
  document.querySelector('#more-wrap').hidden = visible.length <= showing.length;
  document.querySelector('#page-count').textContent = showing.length + ' de ' + visible.length + ' modelos';
  document.querySelector('#catalog-empty').hidden = visible.length > 0;
  if (!visible.length) {
    const noFavorites = onlyFavorites && !favorites.size;
    document.querySelector('#empty-title').textContent = noFavorites ? 'Seus favoritos aparecem aqui.' : 'Nenhum tênis encontrado.';
    document.querySelector('#empty-hint').textContent = noFavorites
      ? 'Toque no coração de um tênis para guardar o modelo.' : 'Experimente outra busca ou linha de tênis.';
  }
}

function startCatalog() {
  visibleLimit = pageSize;
  renderCatalog();
}

function resetCatalog(favoritesOnly = false) {
  onlyFavorites = favoritesOnly;
  brand = 'Todos';
  search.value = '';
  sortProducts.value = 'featured';
  startCatalog();
}

filters.addEventListener('click', event => {
  const button = event.target.closest('[data-brand]');
  if (!button) return;
  brand = button.dataset.brand;
  startCatalog();
});
search.addEventListener('input', startCatalog);
sortProducts.addEventListener('change', startCatalog);
document.querySelector('#load-more').addEventListener('click', () => {
  const firstNew = grid.childElementCount;
  visibleLimit += pageSize;
  renderCatalog();
  grid.children[firstNew]?.querySelector('.product-open').focus();
});
document.querySelector('#reset-catalog').addEventListener('click', () => {
  resetCatalog();
  search.focus();
});
saved.addEventListener('click', () => {
  resetCatalog(!onlyFavorites);
  catalog.scrollIntoView();
});
document.querySelector('#search-open').addEventListener('click', () => {
  if (onlyFavorites || brand !== 'Todos') resetCatalog();
  catalog.scrollIntoView();
  search.focus({preventScroll: true});
  search.select();
});
for (const link of document.querySelectorAll('a[href="#catalogo"]')) {
  link.addEventListener('click', () => { if (onlyFavorites) resetCatalog(); });
}

function toggleFavorite(button) {
  const id = button.dataset.favorite;
  if (!byId.has(id)) return;
  if (!favorites.delete(id)) favorites.add(id);
  try { localStorage.setItem('pisotra-favorites', JSON.stringify([...favorites])); } catch {}
  const removedCard = onlyFavorites && grid.contains(button) && !favorites.has(id);
  const position = removedCard ? Array.from(grid.children).indexOf(button.closest('.card')) : -1;
  if (onlyFavorites) renderCatalog();
  else updateSavedCount();
  for (const heart of document.querySelectorAll('[data-favorite]')) {
    if (heart.dataset.favorite === id) updateFavoriteButton(heart, byId.get(id));
  }
  if (removedCard) {
    const next = grid.children[Math.min(position, grid.childElementCount - 1)]?.querySelector('.heart');
    (next ?? document.querySelector('#reset-catalog')).focus({preventScroll: true});
  }
}

function openProduct(id) {
  activeProduct = byId.get(id);
  if (!activeProduct) return;
  document.querySelector('#detail-name').textContent = activeProduct.name;
  document.querySelector('#detail-brand').textContent = brandName(activeProduct);
  const description = document.querySelector('#detail-description');
  description.textContent = activeProduct.description
    ?? familyDetails.find(([pattern]) => pattern.test(activeProduct.name))?.[1] ?? '';
  description.hidden = !description.textContent;
  const features = document.querySelector('#detail-features');
  features.replaceChildren();
  for (const [label, value] of Object.entries(activeProduct.features ?? {})) {
    const term = document.createElement('dt');
    const detail = document.createElement('dd');
    term.textContent = label;
    detail.textContent = value;
    features.append(term, detail);
  }
  features.hidden = features.childElementCount === 0;
  const reference = document.querySelector('#detail-text');
  reference.textContent = activeProduct.photo
    ? [activeProduct.sizes, activeProduct.referenceNote?.replace(
      'Confirme a versão e a disponibilidade com a loja.', 'Confirme a versão com a loja.'
    )].filter(Boolean).join(' ')
    : 'Modelo e foto a confirmar.';
  const info = document.querySelector('#model-info');
  info.hidden = features.hidden && !reference.textContent;
  info.open = false;
  document.querySelector('#ask-product').hidden = !activeProduct.photo;
  setPhoto(details.querySelector('.product-photo'), activeProduct);
  details.dispatchEvent(new Event('product-opened'));
  details.showModal();
  details.scrollTop = 0;
}

grid.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button?.hasAttribute('data-favorite')) toggleFavorite(button);
  else if (button?.hasAttribute('data-details')) openProduct(button.dataset.details);
});

const hero = document.querySelector('#destaques');
const heroImage = document.querySelector('#hero-image');
const studioPhoto = {src: heroImage.getAttribute('src'), srcset: heroImage.srcset, alt: heroImage.alt};
const showcase = [
  ['on-pendente', 'Cloud 6', studioPhoto],
  ['342276337', 'Dunk Panda'],
  ['264778141', 'Air Force 1'],
  ['263933426', 'Superstar'],
  ['adidas-adi2000-triple-white', 'ADI2000'],
  ['adidas-yeezy-cream-white', 'Yeezy 350']
].map(([id, label, cover]) => ({product: byId.get(id), label, cover})).filter(item => item.product?.photo);
const heroPhotoButton = document.querySelector('#hero-photo-open');
const heroHeart = document.querySelector('#hero-heart');
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
let currentModel = 0;

function selectModel(index, announce = true) {
  currentModel = (index + showcase.length) % showcase.length;
  const {product, cover} = showcase[currentModel];
  hero.classList.toggle('hero-studio', Boolean(cover));
  heroImage.src = cover?.src ?? product.photo;
  heroImage.srcset = cover?.srcset ?? '';
  heroImage.alt = cover?.alt ?? (product.photoAlt || brandName(product) + ' ' + product.name);
  document.querySelector('#hero-brand').textContent = brandName(product);
  document.querySelector('#hero-name').textContent = product.name;
  document.querySelector('#hero-price').textContent = displayPrice(product.priceCents);
  heroPhotoButton.setAttribute('aria-label', 'Ver detalhes de ' + brandName(product) + ' ' + product.name);
  updateFavoriteButton(heroHeart, product);
  Array.from(modelRail.children).forEach((tab, i) => tab.setAttribute('aria-pressed', String(i === currentModel)));
  if (!announce) return;
  document.querySelector('#hero-announcement').textContent = product.name + ', ' + displayPrice(product.priceCents);
  if (!motionPreference.matches && heroImage.animate) {
    heroImage.animate([{opacity: .45, transform: 'translateX(5px)'}, {opacity: 1, transform: 'none'}], {duration: 180});
  }
  const tabBounds = modelRail.children[currentModel].getBoundingClientRect();
  const railBounds = modelRail.getBoundingClientRect();
  const offset = Math.min(0, tabBounds.left - railBounds.left) + Math.max(0, tabBounds.right - railBounds.right);
  if (offset) modelRail.scrollBy({left: offset, behavior: motionPreference.matches ? 'instant' : 'smooth'});
}

showcase.forEach(({product, label}, index) => {
  const tab = document.createElement('button');
  tab.type = 'button';
  tab.className = 'model-tab';
  tab.setAttribute('aria-label', 'Destacar ' + brandName(product) + ' ' + product.name);
  const thumb = document.createElement('img');
  thumb.src = product.photo;
  thumb.alt = '';
  thumb.width = 50;
  thumb.height = 40;
  thumb.decoding = 'async';
  tab.append(thumb, document.createTextNode(label));
  tab.addEventListener('click', () => selectModel(index));
  modelRail.append(tab);
});
modelRail.addEventListener('keydown', event => {
  const keys = {ArrowRight: currentModel + 1, ArrowLeft: currentModel - 1, Home: 0, End: showcase.length - 1};
  if (!Object.hasOwn(keys, event.key)) return;
  event.preventDefault();
  selectModel(keys[event.key]);
  modelRail.children[currentModel].focus({preventScroll: true});
});

let touchStart = null;
let suppressClickUntil = 0;
heroPhotoButton.addEventListener('touchstart', event => {
  touchStart = event.touches.length === 1 ? event.touches[0] : null;
}, {passive: true});
heroPhotoButton.addEventListener('touchcancel', () => { touchStart = null; });
heroPhotoButton.addEventListener('touchend', event => {
  if (!touchStart) return;
  const dx = event.changedTouches[0].clientX - touchStart.clientX;
  const dy = event.changedTouches[0].clientY - touchStart.clientY;
  touchStart = null;
  if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
  suppressClickUntil = Date.now() + 350;
  selectModel(currentModel + (dx < 0 ? 1 : -1));
}, {passive: true});
heroPhotoButton.addEventListener('click', () => {
  if (Date.now() > suppressClickUntil) openProduct(showcase[currentModel].product.id);
});
heroHeart.addEventListener('click', () => toggleFavorite(heroHeart));
document.querySelector('#hero-detail').addEventListener('click', () => openProduct(showcase[currentModel].product.id));
selectModel(0, false);

function openWhatsApp(product) {
  const message = product
    ? 'Olá! Gostaria de saber mais sobre o ' + product.brand + ' ' + product.name + '.'
    : 'Olá! Gostaria de falar com a PISOTRA.';
  window.location.assign('https://wa.me/5569999266223?text=' + encodeURIComponent(message));
}
document.querySelector('[data-channel="WhatsApp"]').addEventListener('click', () => openWhatsApp());
document.querySelector('#ask-product').addEventListener('click', () => openWhatsApp(activeProduct));

renderCatalog();
