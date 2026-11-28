(() => {
  const dialog = document.getElementById('details');
  const photo = dialog.querySelector('.product-photo');
  const controls = document.getElementById('photo-controls');
  const zoom = document.getElementById('zoom-photo');
  const stage = document.getElementById('model-stage');
  const toggle = document.getElementById('model-toggle');
  const status = document.getElementById('model-status');
  let indexRequest;
  let currentView = 0;
  let loadTimer;

  function availableModels() {
    if (!indexRequest) {
      indexRequest = fetch('/api/modelos-3d').then(response => {
        if (!response.ok) throw new Error();
        return response.json();
      }).then(ids => new Set(ids)).catch(() => {
        indexRequest = undefined;
        return new Set();
      });
    }
    return indexRequest;
  }

  function showPhoto(message = '') {
    currentView++;
    clearTimeout(loadTimer);
    stage.replaceChildren();
    stage.hidden = true;
    photo.hidden = false;
    controls.hidden = zoom.hidden = !activeProduct?.photo;
    toggle.textContent = 'Ver em 3D';
    toggle.setAttribute('aria-expanded', 'false');
    status.textContent = message;
  }

  dialog.addEventListener('product-opened', async () => {
    showPhoto();
    toggle.hidden = true;
    const view = currentView;
    const ids = await availableModels();
    if (view === currentView) toggle.hidden = !ids.has(activeProduct.id);
  });
  dialog.addEventListener('close', () => {
    if (!dialog.open) showPhoto();
  });

  toggle.addEventListener('click', async () => {
    if (toggle.getAttribute('aria-expanded') === 'true') return showPhoto();
    const view = ++currentView;
    const product = activeProduct;
    toggle.setAttribute('aria-expanded', 'true');
    toggle.textContent = 'Voltar à foto';
    controls.hidden = zoom.hidden = true;
    controls.open = false;
    status.textContent = 'Carregando o modelo em 3D…';
    function fallback() {
      if (view === currentView) showPhoto('O 3D não abriu. Você pode tentar de novo ou ampliar a foto.');
    }
    loadTimer = setTimeout(fallback, 30000);
    try {
      await import('https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js');
      if (view !== currentView) return;
      const viewer = document.createElement('model-viewer');
      viewer.setAttribute('alt', 'Modelo 3D do ' + brandName(product) + ' ' + product.name);
      viewer.setAttribute('camera-controls', '');
      viewer.setAttribute('touch-action', 'pan-y');
      viewer.setAttribute('interaction-prompt', 'none');
      viewer.setAttribute('loading', 'eager');
      if (product.photo) viewer.setAttribute('poster', product.photo);
      viewer.addEventListener('error', fallback);
      viewer.addEventListener('load', () => {
        if (view !== currentView) return;
        clearTimeout(loadTimer);
        status.textContent = 'Arraste para girar. Use dois dedos ou a roda do mouse para aproximar.';
      });
      viewer.setAttribute('src', '/fotos/' + encodeURIComponent(product.id) + '.glb');
      stage.replaceChildren(viewer);
      stage.hidden = false;
      photo.hidden = true;
    } catch { fallback(); }
  });
})();
