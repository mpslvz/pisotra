(() => {
  const dialog = document.getElementById('details');
  const photo = dialog.querySelector('.product-photo');
  const controls = document.getElementById('photo-controls');
  const zoom = document.getElementById('zoom-photo');
  const stage = document.getElementById('model-stage');
  const toggle = document.getElementById('model-toggle');
  const status = document.getElementById('model-status');
  const requestedModel = new URLSearchParams(location.search).get('ver-3d');
  let linkedProduct = requestedModel && featuredProducts.find(product => (product.model3d?.slug ?? product.id) === requestedModel);
  let indexRequest;
  let currentView = 0;
  let loadTimer;
  let webglAvailable;

  function supports3D() {
    if (webglAvailable === undefined) {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        webglAvailable = Boolean(gl);
        gl?.getExtension('WEBGL_lose_context')?.loseContext();
      } catch { webglAvailable = false; }
    }
    return webglAvailable;
  }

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

  async function showSpin(product, previousView) {
    if (previousView !== currentView) return;
    const spin = product.model3d?.spin;
    const unavailable = 'O giro não abriu. Você pode ampliar a foto ou tentar de novo.';
    if (!spin) return showPhoto(unavailable);
    const view = ++currentView;
    clearTimeout(loadTimer);
    stage.replaceChildren();
    stage.hidden = true;
    photo.hidden = false;
    status.textContent = 'Carregando o giro em 360°…';
    const frames = new Image();
    frames.src = spin.src;
    loadTimer = setTimeout(() => { if (view === currentView) showPhoto(unavailable); }, 20000);
    try { await frames.decode(); }
    catch { if (view === currentView) showPhoto(unavailable); return; }
    if (view !== currentView) return;
    clearTimeout(loadTimer);
    const canvas = document.createElement('canvas');
    canvas.width = frames.naturalWidth / spin.columns;
    canvas.height = frames.naturalHeight / Math.ceil(spin.frames / spin.columns);
    const ctx = canvas.getContext('2d');
    if (!ctx) return showPhoto(unavailable);
    let position = 0;
    canvas.tabIndex = 0;
    canvas.setAttribute('role', 'slider');
    canvas.setAttribute('aria-label', 'Girar ' + brandName(product) + ' ' + product.name);
    canvas.setAttribute('aria-valuemin', '0');
    canvas.setAttribute('aria-valuemax', String(Math.round(360 * (spin.frames - 1) / spin.frames)));
    function draw(frame) {
      position = ((frame % spin.frames) + spin.frames) % spin.frames;
      const angle = Math.round(position * 360 / spin.frames);
      canvas.setAttribute('aria-valuenow', String(angle));
      canvas.setAttribute('aria-valuetext', angle + ' graus');
      ctx.drawImage(frames, position % spin.columns * canvas.width, Math.floor(position / spin.columns) * canvas.height,
        canvas.width, canvas.height, 0, 0, canvas.width, canvas.height);
    }
    let drag;
    canvas.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      drag = {pointer:event.pointerId, x:event.clientX, frame:position};
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove', event => {
      if (drag?.pointer === event.pointerId) draw(drag.frame + Math.round((drag.x - event.clientX) / 13));
    });
    canvas.addEventListener('lostpointercapture', () => { drag = null; });
    canvas.addEventListener('keydown', event => {
      const targets = {ArrowLeft:position - 1, ArrowRight:position + 1, Home:0, End:spin.frames - 1};
      if (!(event.key in targets)) return;
      event.preventDefault();
      draw(targets[event.key]);
    });
    const layer = document.createElement('div');
    layer.className = 'spin-layer';
    layer.append(canvas);
    for (const [direction, label] of [[-1,'Girar à esquerda'],[1,'Girar à direita']]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = direction === -1 ? 'spin-prev' : 'spin-next';
      button.setAttribute('aria-label', label);
      button.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-chevron"/></svg>';
      button.addEventListener('click', () => draw(position + direction));
      layer.append(button);
    }
    draw(0);
    stage.replaceChildren(layer);
    stage.hidden = false;
    photo.hidden = true;
    status.textContent = 'Giro em 360° do modelo ilustrativo. Arraste ou use as setas para ver os outros lados.';
  }

  dialog.addEventListener('product-opened', async () => {
    showPhoto();
    toggle.hidden = true;
    const view = currentView;
    const ids = await availableModels();
    if (view !== currentView) return;
    toggle.hidden = !ids.has(activeProduct.id);
    if (linkedProduct?.id === activeProduct.id && dialog.open) {
      linkedProduct = null;
      if (!toggle.hidden) toggle.click();
    }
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
      void showSpin(product, view);
    }
    if (!supports3D()) return fallback();
    loadTimer = setTimeout(fallback, 30000);
    try {
      await import('https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js');
      if (view !== currentView) return;
      const viewer = document.createElement('model-viewer');
      viewer.setAttribute('alt', 'Modelo 3D do ' + brandName(product) + ' ' + product.name);
      viewer.setAttribute('camera-controls', '');
      viewer.setAttribute('camera-orbit', '23deg 73deg 84%');
      viewer.setAttribute('tone-mapping', 'neutral');
      viewer.setAttribute('exposure', '0.80');
      viewer.setAttribute('shadow-intensity', '0.80');
      viewer.setAttribute('shadow-softness', '0.87');
      viewer.setAttribute('touch-action', 'pan-y');
      viewer.setAttribute('interaction-prompt', 'none');
      viewer.setAttribute('loading', 'eager');
      if (product.photo) viewer.setAttribute('poster', product.photo);
      viewer.addEventListener('error', fallback);
      viewer.addEventListener('load', () => {
        if (view !== currentView) return;
        clearTimeout(loadTimer);
        status.textContent = [product.model3d?.caption, 'Arraste para girar. Use dois dedos ou a roda do mouse para aproximar.'].filter(Boolean).join(' ');
      });
      viewer.setAttribute('src', '/fotos/' + encodeURIComponent(product.model3d?.slug ?? product.id) + '.glb');
      stage.replaceChildren(viewer);
      stage.hidden = false;
      photo.hidden = true;
    } catch { fallback(); }
  });
  if (linkedProduct) openProduct(linkedProduct.id);
})();
