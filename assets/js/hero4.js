/* Hero 4: dirigido por configuração (assets/hero4/config.json; editor em hero3-editor.html?hero=4).
   Dentro do editor (iframe) recebe a configuração por postMessage e devolve as posições reais dos elementos. */
(function () {
  'use strict';

  var DEFAULT = {
    version: 1,
    bg: { src: 'assets/hero4/bg.webp', focusX: 50, focusY: 50 },
    hand: { visible: true, src: 'assets/hero4/hand-phone.webp', heightCqh: 104, maxHeightCqw: 150, rightCqw: -3, bottomCqh: -17, dxPx: 0, dyPx: 0, shadow: 1 },
    screen: { mode: 'logo', logoSrc: 'assets/designer/Logo MWay.png', logoWidth: 31, logoX: 41.07, logoY: 39.9, color: '#ffffff' },
    mobile: { hand: { heightCqh: 40, maxHeightCqw: 100, rightCqw: -10, bottomCqh: -12, dxPx: 0, dyPx: 0 } }
  };

  var CK = [["top", "Barra superior", null], ["shop", "Loja", null], ["amount", "Valor a pagar", null], ["heading", "Título dos métodos", null], ["m-mpesa", "M-Pesa", "assets/designer/method-tiles/mpesa.webp"], ["m-emola", "e-Mola", "assets/designer/method-tiles/emola.webp"], ["m-mkesh", "mKesh", "assets/designer/method-tiles/mkesh.webp"], ["m-visa", "Cartão Visa", "assets/designer/tile-icons/visa.png"], ["m-paypal", "PayPal", "assets/designer/tile-icons/paypal.png"], ["pay", "Botão pagar", null]];
  CK.forEach(function (k) { var o = { visible: true, dx: 0, dy: 0, scale: 1 }; if (k[2]) { o.label = k[1]; o.src = k[2]; } (DEFAULT.screen.ck = DEFAULT.screen.ck || {})[k[0]] = o; });
  var embedded = window.parent !== window;
  var q = function (s) { return document.querySelector(s); };
  var stage = q('.h4-stage'), cfg = null, lastPost = 0;

  var isObj = function (v) { return v && typeof v === 'object' && !Array.isArray(v); };
  var merge = function (a, b) {
    if (!isObj(a) || !isObj(b)) return b === undefined ? a : b;
    var o = {}; Object.keys(a).forEach(function (k) { o[k] = a[k]; });
    Object.keys(b).forEach(function (k) { o[k] = isObj(a[k]) && isObj(b[k]) ? merge(a[k], b[k]) : b[k]; });
    return o;
  };
  var effective = function (c) {
    if (matchMedia('(max-width: 900px)').matches && c.mobile && c.mobile.hand) { var o = merge(c, {}); o.hand = merge(c.hand, c.mobile.hand); return o; }
    return c;
  };
  var setSrc = function (el, src) { if (el && src && el.getAttribute('src') !== src) el.setAttribute('src', src); };
  var safeColor = function (v) { return /^#[0-9a-fA-F]{3,8}$|^[a-zA-Z]+$/.test(String(v)) ? v : '#ffffff'; };

  var applyVars = function (c) {
    var h = c.hand, sc = c.screen, s = stage.style;
    /* hero com data-scale-offsets: os ajustes finos em px escalam com a altura do ecrã (referência 860 px), para a mão ficar sempre no mesmo sítio do canto */
    var k = 1; if (stage.parentNode.hasAttribute('data-scale-offsets')) k = Math.min(1.6, Math.max(.5, stage.getBoundingClientRect().height / 860));
    s.setProperty('--h4-h', 'min(' + h.heightCqh + 'cqh, ' + h.maxHeightCqw + 'cqw)');
    s.setProperty('--h4-right', h.rightCqw + 'cqw'); s.setProperty('--h4-bottom', h.bottomCqh + 'cqh');
    s.setProperty('--h4-dx', (h.dxPx * k) + 'px'); s.setProperty('--h4-dy', (h.dyPx * k) + 'px'); s.setProperty('--h4-shadow', h.shadow);
    s.setProperty('--h4-logo-w', sc.logoWidth + '%'); s.setProperty('--h4-logo-x', sc.logoX + '%'); s.setProperty('--h4-logo-y', sc.logoY + '%');
    s.setProperty('--h4-screen', safeColor(sc.color));
    s.setProperty('--h4-bg-pos', c.bg.focusX + '% ' + c.bg.focusY + '%');
  };
  var applyLayers = function (c) {
    setSrc(q('.h4-bg'), c.bg.src); setSrc(q('.h4-hand-img'), c.hand.src); setSrc(q('.h4-logo'), c.screen.logoSrc);
    q('.h4-hand').style.display = c.hand.visible ? '' : 'none';
    var ck = c.screen.mode === 'checkout'; q('.h4-checkout').hidden = !ck; q('.h4-logo').style.display = ck ? 'none' : '';
    CK.forEach(function (k) {
      var el = q('[data-ck="' + k[0] + '"]'), o = (c.screen.ck || {})[k[0]]; if (!el || !o) return;
      el.style.display = o.visible === false ? 'none' : '';
      el.style.setProperty('--dx', o.dx + 'cqw'); el.style.setProperty('--dy', o.dy + 'cqw'); el.style.setProperty('--s', o.scale);
      if (k[2]) { var im = el.querySelector('img'), sp = el.querySelector('span'); if (im) setSrc(im, o.src); if (sp && o.label != null) sp.textContent = o.label; }
    });
  };
  var apply = function (c) { cfg = merge(DEFAULT, c); var e = effective(cfg); applyVars(e); applyLayers(e); };

  var rectOf = function (el) { var s = stage.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height }; };
  var ckRects = function () { var o = {}; if (q('.h4-checkout').hidden) return o; CK.forEach(function (k) { var el = q('[data-ck="' + k[0] + '"]'); if (el && el.style.display !== 'none') o[k[0]] = rectOf(el); }); return o; };
  var report = function () {
    var s = stage.getBoundingClientRect();
    parent.postMessage({ type: 'h3-state', stage: { w: s.width, h: s.height }, geo: {}, rects: { hand: rectOf(q('.h4-hand')), logo: rectOf(q('.h4-logo')), bg: rectOf(q('.h4-bg')), checkout: rectOf(q('.h4-checkout')), ck: ckRects() } }, '*');
  };
  var tick = function (now) { if (embedded && now - lastPost > 33) { lastPost = now; report(); } requestAnimationFrame(tick); };

  window.addEventListener('message', function (e) { var d = e.data; if (d && typeof d === 'object' && d.type === 'h3-config' && d.config) apply(d.config); });
  addEventListener('resize', function () { if (cfg) applyVars(effective(cfg)); });

  /* ---------- menu móvel ---------- */
  var btn = document.getElementById('menuBtn'), menu = document.getElementById('mobileMenu');
  if (btn && menu) {
    var set = function (open) { btn.setAttribute('aria-expanded', String(open)); btn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu'); menu.hidden = !open; };
    btn.addEventListener('click', function () { set(btn.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); btn.focus(); } });
    matchMedia('(min-width: 1101px)').addEventListener('change', function (e) { if (e.matches) set(false); });
  }

  var navEl = document.querySelector('.hero4 .nav');
  if (navEl) { var onScroll = function () { navEl.classList.toggle('is-scrolled', window.scrollY > 24); }; addEventListener('scroll', onScroll, { passive: true }); onScroll(); }

  /* ---------- arranque ---------- */
  apply(DEFAULT);
  if (embedded) parent.postMessage({ type: 'h3-ready' }, '*');
  else fetch(document.getElementById('hero').getAttribute('data-config') || 'assets/hero4/config.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) { if (j && j.version === 1) apply(j); }).catch(function () {});
  requestAnimationFrame(tick);

  if (window.gsap) {
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', function () {
      var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('.h4-bg', { scale: 1.05, duration: 1.6, ease: 'power2.out' }, 0)
        .from('.h4-hand', { y: 110, autoAlpha: 0, duration: 1.2 }, .2)
        .from('.nav', { y: -24, autoAlpha: 0, duration: .7 }, .1)
        .from('.line-in', { yPercent: 110, duration: .9, stagger: .12 }, .25)
        .from('.lead, .cta-row', { y: 22, autoAlpha: 0, duration: .7, stagger: .1 }, .75)
        .from('.h4-logo', { scale: .86, autoAlpha: 0, duration: .9 }, 1.0);
    });
  }
})();
