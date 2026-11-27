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
  {key: 'Shox', match: product => /^shox/i.test(product.name), lead: /shox tl.*preto/i,
    note: 'Nike Shox TL e R4, com colunas de amortecimento visíveis.'},
  {key: 'Air Max', match: product => /^air max/i.test(product.name), lead: /plus tn triple black/i,
    note: 'Nike Air Max Plus TN, Air Max 95 e Air Max 90.'},
  {key: 'Adidas Retrô', match: product => /^(gazelle|handball spezial|sl 72)/i.test(product.name), lead: /gazelle/i,
    note: 'Gazelle Indoor, Handball Spezial e SL 72.'},
  {key: 'On', match: product => product.brand === 'On', lead: /cloud 6/i,
    note: 'Tênis de corrida com entressolas marcantes, como Cloudmonster e Cloudsurfer.'},
  {key: 'Yeezy', match: product => /^yeezy/i.test(product.name), lead: /cream white/i,
    note: 'Yeezy Boost 350 V2 em Cream White, Zebra e Custom Off-White Branco/Laranja.'}
];
const featuredGroups = featuredLines.map(({match, lead}) => products.filter(match)
  .sort((a, b) => Number(lead.test(b.name)) - Number(lead.test(a.name))));
const lineProducts = Array.from(
  {length: Math.max(...featuredGroups.map(group => group.length))},
  (_, index) => featuredGroups.flatMap(group => group[index] ? [group[index]] : [])
).flat();
const featuredIds = ['264778141', '342276337', '263933426', 'adidas-adi2000-triple-white', 'on-pendente', 'adidas-yeezy-cream-white'];
const lineProductsById = new Map(lineProducts.map(product => [product.id, product]));
const featuredProducts = [
  ...featuredIds.map(id => lineProductsById.get(id)).filter(Boolean),
  ...lineProducts.filter(product => !featuredIds.includes(product.id))
];
const familyDetails = [
  [/air force/i, 'Clássico de basquete com perfil baixo e sola robusta.'],
  [/air max/i, 'Visual esportivo com amortecimento Air visível na entressola.'],
  [/court borough|dunk low/i, 'Perfil baixo inspirado em tênis de quadra.'],
  [/p-6000/i, 'Visual de corrida retrô com linhas sobrepostas no cabedal.'],
  [/shox/i, 'Silhueta esportiva com colunas de amortecimento à mostra.'],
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
const saved = document.querySelector('#saved');
const details = document.querySelector('#details');
const byId = new Map(products.map(product => [product.id, product]));
const favorites = new Set();
let brand = 'Todos';
let onlyFavorites = false;
let activeProduct = null;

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

function setPhoto(frame, product) {
  const image = frame.querySelector('img');
  const status = frame.querySelector('.photo-status');
  image.alt = product.photoAlt ?? (product.photo ? `${product.brand} ${product.name}` : '');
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

function makeCard(product) {
  const card = document.createElement('article');
  card.className = 'card';
  card.innerHTML = '<button type="button" class="product"><div class="product-photo"><img loading="lazy" decoding="async" alt=""><span class="photo-status" hidden></span></div><div class="product-copy"><p></p><h3></h3><p class="card-price"></p></div></button><button type="button" class="heart"></button>';
  const button = card.querySelector('.product');
  button.dataset.details = product.id;
  card.querySelector('p').textContent = product.brand;
  card.querySelector('h3').textContent = product.name;
  card.querySelector('.card-price').textContent = displayPrice(product.priceCents);
  setPhoto(card.querySelector('.product-photo'), product);
  const heart = card.querySelector('.heart');
  const favorite = favorites.has(product.id);
  heart.dataset.favorite = product.id;
  heart.setAttribute('aria-label', `Favoritar ${product.brand} ${product.name}`);
  heart.setAttribute('aria-pressed', favorite);
  heart.textContent = favorite ? '♥' : '♡';
  return card;
}

function render() {
  document.querySelector('#count').textContent = favorites.size;
  saved.setAttribute('aria-pressed', onlyFavorites);
  const brandNote = document.querySelector('#brand-note');
  const selectedLine = featuredLines.find(line => line.key === brand);
  brandNote.textContent = selectedLine?.note ?? '';
  brandNote.hidden = !brandNote.textContent;
  document.querySelector('#catalog-title').textContent = onlyFavorites ? 'Seus favoritos.' : 'Tênis em destaque.';
  for (const button of filters.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', button.dataset.brand === brand);
  }
  const terms = normalize(search.value.trim()).split(/\s+/);
  const selection = onlyFavorites ? products : featuredProducts;
  const visible = selection.filter(product => (!selectedLine || selectedLine.match(product))
    && (!onlyFavorites || favorites.has(product.id))
    && terms.every(term => normalize(`${product.brand} ${product.name}`).includes(term)));
  document.querySelector('#results').textContent = visible.length === 1 ? '1 item' : `${visible.length} itens`;
  grid.replaceChildren(...visible.map(makeCard));
  if (!visible.length) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = onlyFavorites ? 'Nenhum favorito neste filtro.' : 'Nenhum tênis encontrado.';
    grid.append(empty);
  }
}

filters.addEventListener('click', event => {
  const button = event.target.closest('button[data-brand]');
  if (!button) return;
  brand = button.dataset.brand;
  render();
});
search.addEventListener('input', render);
saved.addEventListener('click', () => {
  onlyFavorites = !onlyFavorites;
  brand = 'Todos';
  search.value = '';
  render();
  document.querySelector('#catalogo').scrollIntoView();
});
grid.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const id = button.dataset.favorite;
  if (id) {
    if (!favorites.delete(id)) favorites.add(id);
    try { localStorage.setItem('pisotra-favorites', JSON.stringify([...favorites])); } catch {}
    render();
    (grid.querySelector(`[data-favorite="${id}"]`) ?? saved).focus();
    return;
  }
  activeProduct = byId.get(button.dataset.details);
  if (!activeProduct) return;
  document.querySelector('#detail-name').textContent = activeProduct.name;
  document.querySelector('#detail-brand').textContent = activeProduct.brand;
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
  document.querySelector('#detail-text').textContent = activeProduct.photo
    ? [activeProduct.sizes, activeProduct.referenceNote?.replace(
      'Confirme a versão e a disponibilidade com a loja.', 'Confirme a versão com a loja.'
    )].filter(Boolean).join(' ')
    : 'Modelo e foto a confirmar.';
  document.querySelector('#ask-product').hidden = !activeProduct.photo;
  setPhoto(details.querySelector('.product-photo'), activeProduct);
  details.showModal();
  details.dispatchEvent(new Event('product-opened'));
});

function openWhatsApp(product) {
  const message = product
    ? `Olá! Gostaria de saber mais sobre o ${product.brand} ${product.name}.`
    : 'Olá! Gostaria de falar com a PISOTRA.';
  window.location.assign(`https://wa.me/5569999266223?text=${encodeURIComponent(message)}`);
}

document.querySelector('[data-channel="WhatsApp"]').addEventListener('click', () => openWhatsApp());
document.querySelector('#ask-product').addEventListener('click', () => openWhatsApp(activeProduct));

render();
