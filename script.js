/**
 * CSI Footer_3 — Links Config + CSI Customs Engine + Lucky Air Balloon Physics
 * ============================================================================
 * Paint recoloring uses assets/csi-paint-mask.webp so the white/black CSI logo,
 * shark mouth teeth, red jaw, carbon hood, STRIKE / HKS / MOTUL decals, rims,
 * headlights, and red calipers ALWAYS stay 100% crisp and untouched.
 */

const FOOTER_LINKS = {
  socials: {
    instagram: { url: 'https://www.instagram.com/csipict/', label: 'Instagram', external: true },
    linkedin:  { url: 'https://www.linkedin.com/company/pict-csi', label: 'LinkedIn', external: true },
    github:    { url: 'https://github.com/PCSB-OFFICIAL', label: 'GitHub', external: true },
    youtube:   { url: '#', label: 'YouTube',   external: true },
    discord:   { url: '#', label: 'Discord',   external: true },
  },
  explore: {
    home:    { url: '#', label: 'Home' },
    about:   { url: '#', label: 'About Us' },
    events:  { url: '#', label: 'Events' },
    gallery: { url: '#', label: 'Gallery' },
  },
  community: {
    team:     { url: '#', label: 'Our Team' },
    projects: { url: '#', label: 'Projects' },
    sponsors: { url: '#', label: 'Sponsors' },
    join:     { url: '#', label: 'Join CSI' },
  },
  resources: {
    blog:      { url: '#', label: 'Updates & Blog' },
    workshops: { url: '#', label: 'Workshops' },
    faqs:      { url: '#', label: 'FAQs' },
    contact:   { url: '#', label: 'Contact' },
  },
  legal: {
    privacy: { url: '#', label: 'Privacy Policy' },
    terms:   { url: '#', label: 'Terms of Use' },
    conduct: { url: '#', label: 'Code of Conduct' },
    cookies: { url: '#', label: 'Cookie Settings' },
  },
};

// Shared helper to trigger a playful suspension bounce from customizer actions
let triggerExternalBounce = () => {};

(function initFooterLinks() {
  const yearEl = document.getElementById('copyright-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  const toastEl = document.getElementById('link-toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    toastEl.setAttribute('aria-hidden', 'false');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
      toastEl.setAttribute('aria-hidden', 'true');
    }, 2400);
  }

  document.querySelectorAll('[data-link-group][data-link-key]').forEach((anchor) => {
    const group = anchor.getAttribute('data-link-group');
    const key = anchor.getAttribute('data-link-key');
    const entry = FOOTER_LINKS[group] && FOOTER_LINKS[group][key];
    if (!entry) return;

    const url = entry.url || '#';
    anchor.setAttribute('href', url);

    const isPending = url === '#';
    if (!isPending && entry.external) {
      anchor.setAttribute('target', '_blank');
      anchor.setAttribute('rel', 'noopener noreferrer');
    }

    if (group === 'socials') {
      anchor.setAttribute(
        'aria-label',
        isPending ? `${entry.label} (link pending)` : entry.label
      );
    } else if (entry.label) {
      anchor.textContent = entry.label;
    }

    if (isPending) {
      anchor.addEventListener('click', (event) => {
        event.preventDefault();
        showToast(`Link slot ready: ${group}.${key} — update in script.js`);
      });
    }
  });

  // Smooth scroll back to top button (works even without #top anchor)
  const topBtn = document.getElementById('back-to-top');
  if (topBtn) {
    topBtn.addEventListener('click', (event) => {
      event.preventDefault();
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  }
})();

/* ==========================================================================
   CSI Customs Live Car Customizer (HSV Paint Mask + Glow + Lights + Stance)
   ========================================================================== */
(function initCarCustomizer() {
  const STORAGE_KEY = 'csi_footer_3_build_v1';

  const footer = document.getElementById('site-footer');
  const dock = document.getElementById('customizer-dock');
  const paintCanvas = document.getElementById('car-paint-canvas');
  const reflCanvas = document.getElementById('car-reflection-canvas');
  const buildSummary = document.getElementById('build-summary');
  const customInput = document.getElementById('custom-paint-input');
  const glowSlider = document.getElementById('glow-intensity');
  const glowSliderVal = document.getElementById('glow-intensity-val');
  const toggleBtn = document.getElementById('toggle-dock-btn');
  const randomBtn = document.getElementById('randomize-car-btn');
  const resetBuildBtn = document.getElementById('reset-build-btn');

  if (!footer || !paintCanvas || !reflCanvas) return;

  const paintCtx = paintCanvas.getContext('2d');
  const reflCtx = reflCanvas.getContext('2d');

  const BEAM_COLORS = {
    off:   '0, 0, 0',
    ice:   '215, 240, 255',
    amber: '255, 198, 92',
    pink:  '255, 108, 178',
    cyan:  '64, 232, 255',
  };

  const DEFAULT_BUILD = {
    paint: '#fcaf17',
    paintName: 'Strike Gold',
    finish: 'gloss',
    glow: '#ff1a3c',
    glowName: 'Crimson',
    glowPower: 90,
    lights: 'ice',
    tint: 'stock',
    stance: 'stock',
  };

  const RANDOM_PAINTS = [
    { color: '#fcaf17', name: 'Strike Gold' },
    { color: '#ff4fa0', name: 'Vice Pink' },
    { color: '#22e1ff', name: 'Cyber Cyan' },
    { color: '#9e52ff', name: 'Leonida Violet' },
    { color: '#ff6b3d', name: 'Sunset Coral' },
    { color: '#2ae88b', name: 'Acid Mint' },
    { color: '#eb2a47', name: 'Crimson' },
    { color: '#262834', name: 'Stealth' },
  ];

  const RANDOM_GLOWS = [
    { color: '#ff1a3c', name: 'Crimson' },
    { color: '#ff4fa0', name: 'Vice Pink' },
    { color: '#24e2ff', name: 'Cyan' },
    { color: '#a44aff', name: 'Purple' },
    { color: '#ffb020', name: 'Amber' },
    { color: '#2aff88', name: 'Green' },
    { color: '#f2f7ff', name: 'Ice' },
  ];

  let build = loadBuild();

  // Cached pixel engine state
  let engineMode = 'loading'; // 'canvas' | 'css-fallback'
  let imgW = 1100;
  let imgH = 453;
  let origData = null;
  let workingImageData = null;
  let paintIndices = [];
  let paintWeights = [];

  function loadBuild() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_BUILD, ...JSON.parse(saved) };
      }
    } catch (_) {
      // Ignore storage errors
    }
    return { ...DEFAULT_BUILD };
  }

  function saveBuild() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(build));
    } catch (_) {
      // Ignore storage errors
    }
  }

  function hexToRgb(hex) {
    const clean = hex.replace('#', '');
    const num = parseInt(clean.length === 3
      ? clean.split('').map((c) => c + c).join('')
      : clean, 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }

  function rgbToHsv(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const d = max - min;
    let h = 0;
    const s = max === 0 ? 0 : d / max;
    const v = max;
    if (d !== 0) {
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0));
      else if (max === g) h = ((b - r) / d + 2);
      else h = ((r - g) / d + 4);
      h /= 6;
    }
    return [h, s, v];
  }

  function hsvToRgb(h, s, v) {
    let r = 0, g = 0, b = 0;
    const i = Math.floor(h * 6);
    const f = h * 6 - i;
    const p = v * (1 - s);
    const q = v * (1 - f * s);
    const t = v * (1 - (1 - f) * s);
    switch (i % 6) {
      case 0: r = v; g = t; b = p; break;
      case 1: r = q; g = v; b = p; break;
      case 2: r = p; g = v; b = t; break;
      case 3: r = p; g = q; b = v; break;
      case 4: r = t; g = p; b = v; break;
      case 5: r = v; g = p; b = q; break;
    }
    return [r * 255, g * 255, b * 255];
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  // Initialize pixel buffers once so every color change runs in ~2-4ms!
  Promise.all([
    loadImage('assets/csi-car.webp'),
    loadImage('assets/csi-paint-mask.webp'),
  ])
    .then(([carImg, maskImg]) => {
      imgW = carImg.naturalWidth || 1100;
      imgH = carImg.naturalHeight || 453;
      paintCanvas.width = imgW;
      paintCanvas.height = imgH;
      reflCanvas.width = imgW;
      reflCanvas.height = imgH;

      paintCtx.drawImage(carImg, 0, 0, imgW, imgH);
      reflCtx.drawImage(carImg, 0, 0, imgW, imgH);

      // Extract paint mask alpha weights into a compact sparse list
      const tmp = document.createElement('canvas');
      tmp.width = imgW;
      tmp.height = imgH;
      const tctx = tmp.getContext('2d');
      tctx.drawImage(maskImg, 0, 0, imgW, imgH);

      // Throws SecurityError if opened directly via file:// — caught gracefully below
      const carPixels = paintCtx.getImageData(0, 0, imgW, imgH);
      const maskPixels = tctx.getImageData(0, 0, imgW, imgH).data;

      origData = new Uint8ClampedArray(carPixels.data);
      workingImageData = carPixels;

      const idxList = [];
      const wtList = [];
      for (let i = 0; i < imgW * imgH; i++) {
        const a = maskPixels[i * 4 + 3];
        if (a > 2) {
          idxList.push(i * 4);
          wtList.push(a / 255);
        }
      }
      paintIndices = idxList;
      paintWeights = wtList;
      engineMode = 'canvas';
      paintCanvas.classList.add('is-ready');
      renderPaint();
    })
    .catch(() => {
      // Graceful pure-CSS fallback when canvas pixel reads are restricted (e.g. file://)
      engineMode = 'css-fallback';
      renderPaint();
    });

  function renderPaint() {
    const isStockGold = build.paint.toLowerCase() === DEFAULT_BUILD.paint.toLowerCase();
    footer.style.setProperty('--paint-color', build.paint);

    if (engineMode === 'css-fallback') {
      footer.style.setProperty('--paint-fallback-opacity', isStockGold ? '0' : '0.92');
      return;
    }
    if (engineMode !== 'canvas' || !origData || !workingImageData) return;

    const dst = workingImageData.data;
    if (isStockGold && build.finish === 'gloss') {
      dst.set(origData);
      paintCtx.putImageData(workingImageData, 0, 0);
      reflCtx.putImageData(workingImageData, 0, 0);
      return;
    }

    const [tr, tg, tb] = hexToRgb(build.paint);
    const [th, ts, tv] = rgbToHsv(tr, tg, tb);
    const isDarkPaint = tv < 0.32;
    const isLightNeutral = ts < 0.14 && tv > 0.65;

    const satMult = build.finish === 'matte' ? 0.82 : build.finish === 'pearl' ? 1.1 : 1.02;
    const valScale = isDarkPaint
      ? 0.32 + tv * 0.65
      : isLightNeutral
        ? 1.08
        : 0.96 + (tv - 0.8) * 0.25;

    // Reset full buffer cleanly once, then update only ~65k masked paint pixels
    dst.set(origData);
    for (let k = 0; k < paintIndices.length; k++) {
      const p = paintIndices[k];
      const wt = paintWeights[k];
      const r = origData[p];
      const g = origData[p + 1];
      const b = origData[p + 2];

      const [, os, ov] = rgbToHsv(r, g, b);
      const ns = Math.min(1, ts * (isDarkPaint ? 0.38 : (0.45 + 0.55 * os)) * satMult);
      const nv = Math.min(1, ov * valScale * (build.finish === 'pearl' ? 1.04 : 1.0));
      const [nr, ng, nb] = hsvToRgb(th, ns, nv);

      dst[p]     = r * (1 - wt) + nr * wt;
      dst[p + 1] = g * (1 - wt) + ng * wt;
      dst[p + 2] = b * (1 - wt) + nb * wt;
    }

    paintCtx.putImageData(workingImageData, 0, 0);
    reflCtx.putImageData(workingImageData, 0, 0);
  }

  function applyBuildUI() {
    footer.dataset.finish = build.finish;
    footer.dataset.tint = build.tint;
    footer.dataset.lights = build.lights;
    footer.dataset.stance = build.stance;

    // Underglow CSS vars
    if (build.glow === 'off' || build.glowPower <= 0) {
      footer.style.setProperty('--glow-opacity', '0');
    } else {
      const [gr, gg, gb] = hexToRgb(build.glow);
      footer.style.setProperty('--glow-rgb', `${gr}, ${gg}, ${gb}`);
      footer.style.setProperty('--glow-opacity', (build.glowPower / 100).toFixed(2));
    }

    // Headlight beam CSS vars
    footer.style.setProperty('--beam-rgb', BEAM_COLORS[build.lights] || BEAM_COLORS.ice);
    footer.style.setProperty('--beam-opacity', build.lights === 'off' ? '0' : '0.78');

    // Active swatches & buttons
    document.querySelectorAll('#paint-swatches .swatch').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.color.toLowerCase() === build.paint.toLowerCase());
    });
    if (customInput) customInput.value = build.paint;

    document.querySelectorAll('#glow-swatches .swatch').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.glow.toLowerCase() === build.glow.toLowerCase());
    });
    if (glowSlider) glowSlider.value = String(build.glowPower);
    if (glowSliderVal) glowSliderVal.textContent = `${build.glowPower}%`;

    document.querySelectorAll('#finish-group .seg-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.finish === build.finish);
    });
    document.querySelectorAll('#lights-group .seg-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.lights === build.lights);
    });
    document.querySelectorAll('#tint-group .seg-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.tint === build.tint);
    });
    document.querySelectorAll('#stance-group .seg-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.stance === build.stance);
    });

    if (buildSummary) {
      const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
      const glowText = build.glow === 'off' ? 'Glow Off' : `${build.glowName} Glow`;
      buildSummary.textContent = `${build.paintName} • ${cap(build.finish)} • ${glowText}`;
    }

    renderPaint();
    saveBuild();
  }

  // Tab switching
  document.querySelectorAll('.dock-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      if (dock) dock.classList.remove('is-collapsed');
      if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'true');
      document.querySelectorAll('.dock-tab').forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      document.querySelectorAll('.dock-panel').forEach((panel) => {
        panel.classList.toggle('is-active', panel.dataset.panel === target);
      });
    });
  });

  // Collapse / expand toggle
  if (toggleBtn && dock) {
    toggleBtn.addEventListener('click', () => {
      const collapsed = dock.classList.toggle('is-collapsed');
      toggleBtn.setAttribute('aria-expanded', String(!collapsed));
      toggleBtn.setAttribute('aria-label', collapsed ? 'Expand customizer panel' : 'Collapse customizer panel');
    });
  }

  // Paint swatches
  document.querySelectorAll('#paint-swatches .swatch').forEach((btn) => {
    btn.addEventListener('click', () => {
      build.paint = btn.dataset.color;
      build.paintName = btn.dataset.name || 'Custom';
      applyBuildUI();
      triggerExternalBounce();
    });
  });

  // Custom color picker (live streaming updates while dragging!)
  if (customInput) {
    customInput.addEventListener('input', (event) => {
      build.paint = event.target.value;
      build.paintName = `Custom ${build.paint.toUpperCase()}`;
      applyBuildUI();
    });
  }

  // Underglow swatches
  document.querySelectorAll('#glow-swatches .swatch').forEach((btn) => {
    btn.addEventListener('click', () => {
      build.glow = btn.dataset.glow;
      build.glowName = btn.dataset.name || 'Custom';
      if (build.glow !== 'off' && build.glowPower === 0) {
        build.glowPower = 90;
      }
      applyBuildUI();
    });
  });

  // Glow brightness slider
  if (glowSlider) {
    glowSlider.addEventListener('input', (event) => {
      build.glowPower = Number(event.target.value);
      applyBuildUI();
    });
  }

  // Segmented option buttons (Finish / Headlights / Window Tint / Stance)
  document.querySelectorAll('#finish-group .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      build.finish = btn.dataset.finish;
      applyBuildUI();
    });
  });
  document.querySelectorAll('#lights-group .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      build.lights = btn.dataset.lights;
      applyBuildUI();
    });
  });
  document.querySelectorAll('#tint-group .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      build.tint = btn.dataset.tint;
      applyBuildUI();
    });
  });
  document.querySelectorAll('#stance-group .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      build.stance = btn.dataset.stance;
      applyBuildUI();
      triggerExternalBounce();
    });
  });

  // Randomize build button
  if (randomBtn) {
    randomBtn.addEventListener('click', () => {
      const p = RANDOM_PAINTS[Math.floor(Math.random() * RANDOM_PAINTS.length)];
      const g = RANDOM_GLOWS[Math.floor(Math.random() * RANDOM_GLOWS.length)];
      const finishes = ['gloss', 'matte', 'pearl'];
      const lights = ['ice', 'amber', 'pink', 'cyan'];
      const tints = ['stock', 'dark', 'limo'];
      const stances = ['stock', 'low', 'slammed'];

      build = {
        paint: p.color,
        paintName: p.name,
        finish: finishes[Math.floor(Math.random() * finishes.length)],
        glow: g.color,
        glowName: g.name,
        glowPower: 90,
        lights: lights[Math.floor(Math.random() * lights.length)],
        tint: tints[Math.floor(Math.random() * tints.length)],
        stance: stances[Math.floor(Math.random() * stances.length)],
      };
      applyBuildUI();
      triggerExternalBounce();
    });
  }

  // Reset build to stock Strike Gold CSI spec
  if (resetBuildBtn) {
    resetBuildBtn.addEventListener('click', () => {
      build = { ...DEFAULT_BUILD };
      applyBuildUI();
      triggerExternalBounce();
    });
  }

  applyBuildUI();
})();

/* ==========================================================================
   Lucky Air Balloon Grab, Lift, Wobble, Gravity Drop & Suspension Bounce
   ========================================================================== */
(function initGarageCarPhysics() {
  const stage = document.getElementById('garage-stage');
  const car = document.getElementById('car-actor');
  const carLift = document.getElementById('car-lift');
  const carBody = document.getElementById('car-body');
  const ripple = document.getElementById('landing-ripple');
  const dragHint = document.getElementById('drag-hint');
  const resetBtn = document.getElementById('reset-car-btn');

  if (!stage || !car || !carLift || !carBody) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobileQuery = window.matchMedia('(max-width: 1080px)');

  function getDefaultSpot() {
    return mobileQuery.matches ? { x: 48, y: 80 } : { x: 28, y: 80 };
  }

  function getBounds() {
    return mobileQuery.matches
      ? { minX: 24, maxX: 76, minY: 56, maxY: 88 }
      : { minX: 12, maxX: 86, minY: 52, maxY: 90 };
  }

  function computeDepthScale(yPct) {
    if (mobileQuery.matches) {
      return clamp(0.76 + (yPct - 56) * 0.0085, 0.72, 1.08);
    }
    return clamp(0.68 + (yPct - 52) * 0.0112, 0.62, 1.16);
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  const state = {
    xPct: getDefaultSpot().x,
    yPct: getDefaultSpot().y,
    held: false,
    pointerId: null,
    offsetX: 0,
    offsetY: 0,
    dragVx: 0,
    lastClientX: 0,
    tiltDeg: 0,
    landingAt: 0,
    hasMoved: false,
  };

  function applyFloorPosition(xPct, yPct) {
    state.xPct = xPct;
    state.yPct = yPct;
    car.style.left = `${xPct.toFixed(2)}%`;
    car.style.top = `${yPct.toFixed(2)}%`;
    car.style.setProperty('--depth-scale', computeDepthScale(yPct).toFixed(3));
  }

  function triggerRipple(xPct, yPct) {
    if (!ripple || prefersReducedMotion) return;
    ripple.style.left = `${xPct.toFixed(2)}%`;
    ripple.style.top = `${yPct.toFixed(2)}%`;
    ripple.classList.remove('is-active');
    void ripple.offsetWidth;
    ripple.classList.add('is-active');
  }

  triggerExternalBounce = () => {
    state.landingAt = performance.now();
    triggerRipple(state.xPct, state.yPct);
  };

  function playPickupPluck() {
    if (prefersReducedMotion || typeof carBody.animate !== 'function') return;
    carBody.animate(
      [
        { transform: 'scale(1, 1)' },
        { transform: 'scale(0.91, 1.11)', offset: 0.45 },
        { transform: 'scale(1, 1)' },
      ],
      { duration: 300, easing: 'ease-out' }
    );
  }

  let dropAnim = null;

  function releaseCar() {
    if (!state.held) return;
    state.held = false;
    state.pointerId = null;
    state.dragVx = 0;

    car.removeAttribute('data-held');
    stage.classList.remove('is-holding');

    if (prefersReducedMotion) {
      carLift.style.translate = '0px 0px';
      return;
    }

    const computed = getComputedStyle(carLift).translate;
    const startTranslate = computed && computed !== 'none' ? computed : '0px -104px';

    if (dropAnim) dropAnim.cancel();
    dropAnim = carLift.animate(
      [
        { translate: startTranslate },
        { translate: '0px 0px' },
      ],
      { duration: 220, easing: 'ease-in' }
    );
    carLift.style.translate = '';

    state.landingAt = performance.now() + 220;
    const landX = state.xPct;
    const landY = state.yPct;
    setTimeout(() => {
      if (!state.held) {
        triggerRipple(landX, landY);
      }
    }, 215);
  }

  car.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    event.preventDefault();

    car.classList.remove('is-resetting');
    if (dropAnim) {
      dropAnim.cancel();
      dropAnim = null;
    }

    const stageRect = stage.getBoundingClientRect();
    const anchorX = stageRect.left + (state.xPct / 100) * stageRect.width;
    const anchorY = stageRect.top + (state.yPct / 100) * stageRect.height;

    state.held = true;
    state.pointerId = event.pointerId;
    state.offsetX = event.clientX - anchorX;
    state.offsetY = event.clientY - anchorY;
    state.lastClientX = event.clientX;
    state.dragVx = 0;
    state.landingAt = 0;

    if (!state.hasMoved) {
      state.hasMoved = true;
      if (dragHint) dragHint.classList.add('is-hidden');
    }

    car.setAttribute('data-held', 'true');
    stage.classList.add('is-holding');
    try {
      car.setPointerCapture(event.pointerId);
    } catch (_) {
      // Ignore synthetic pointer capture error
    }

    playPickupPluck();
  });

  car.addEventListener('pointermove', (event) => {
    if (!state.held || event.pointerId !== state.pointerId) return;

    const stageRect = stage.getBoundingClientRect();
    if (!stageRect.width || !stageRect.height) return;

    const bounds = getBounds();
    const rawX = ((event.clientX - state.offsetX - stageRect.left) / stageRect.width) * 100;
    const rawY = ((event.clientY - state.offsetY - stageRect.top) / stageRect.height) * 100;

    const nextX = clamp(rawX, bounds.minX, bounds.maxX);
    const nextY = clamp(rawY, bounds.minY, bounds.maxY);

    state.dragVx = clamp((event.clientX - state.lastClientX) * 0.45, -14, 14);
    state.lastClientX = event.clientX;

    applyFloorPosition(nextX, nextY);
  });

  car.addEventListener('pointerup', releaseCar);
  car.addEventListener('pointercancel', releaseCar);
  car.addEventListener('lostpointercapture', releaseCar);

  car.addEventListener('keydown', (event) => {
    const step = event.shiftKey ? 5 : 2.5;
    const bounds = getBounds();
    let handled = true;

    if (event.key === 'ArrowLeft') {
      applyFloorPosition(clamp(state.xPct - step, bounds.minX, bounds.maxX), state.yPct);
    } else if (event.key === 'ArrowRight') {
      applyFloorPosition(clamp(state.xPct + step, bounds.minX, bounds.maxX), state.yPct);
    } else if (event.key === 'ArrowUp') {
      applyFloorPosition(state.xPct, clamp(state.yPct - step, bounds.minY, bounds.maxY));
    } else if (event.key === 'ArrowDown') {
      applyFloorPosition(state.xPct, clamp(state.yPct + step, bounds.minY, bounds.maxY));
    } else {
      handled = false;
    }

    if (handled) {
      event.preventDefault();
      if (dragHint) dragHint.classList.add('is-hidden');
      state.landingAt = performance.now();
    }
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      const spot = getDefaultSpot();
      car.classList.add('is-resetting');
      applyFloorPosition(spot.x, spot.y);
      setTimeout(() => {
        car.classList.remove('is-resetting');
        triggerRipple(spot.x, spot.y);
        state.landingAt = performance.now();
      }, 520);
    });
  }

  mobileQuery.addEventListener('change', () => {
    const spot = getDefaultSpot();
    car.classList.add('is-resetting');
    applyFloorPosition(spot.x, spot.y);
    setTimeout(() => car.classList.remove('is-resetting'), 540);
  });

  const initialSpot = getDefaultSpot();
  applyFloorPosition(initialSpot.x, initialSpot.y);

  function tick(now) {
    if (!prefersReducedMotion) {
      const t = now / 1000;
      let ty = 0;
      let rot = 0;
      let sx = 1;
      let sy = 1;

      if (state.held) {
        rot = 2.8 * Math.sin(21 * t);
        ty = 2.4 * Math.sin(27 * t);
        state.tiltDeg += (state.dragVx - state.tiltDeg) * 0.16;
        state.dragVx *= 0.85;
        rot += state.tiltDeg * 0.55;
      } else {
        state.tiltDeg *= 0.8;
        ty = 1.15 * Math.sin(2.0 * t);

        const age = (now - state.landingAt) / 1000;
        if (state.landingAt > 0 && age >= 0 && age < 0.42) {
          const decay = Math.exp(-age * 5.2);
          const wave = Math.sin((age / 0.32) * Math.PI * 2);
          ty += wave * decay * 15;
          sx = 1 + wave * decay * 0.032;
          sy = 1 - wave * decay * 0.048;
          rot += wave * decay * 1.15;
        }
      }

      carBody.style.transform = `translate3d(0px, ${ty.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
    }

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
})();
