/* Hero 3: dirigido por configuração (assets/hero3/config.json; editor em hero3-editor.html).
   - camadas: fundo, rochas, telemóvel (com logo), cartão
   - moedas: modo "orbit" (elipse à volta do telemóvel, passa por trás/à frente), "float" (parada com flutuação) ou "fixed" (parada)
   - dentro do editor (iframe) recebe a configuração por postMessage e devolve as posições reais dos elementos. */
(function () {
  'use strict';

  var DEFAULT = {
    version: 1,
    bg: { src: 'assets/hero3/bg.webp', focusX: 30, focusY: 50 },
    rocks: { visible: true, src: 'assets/hero3/rocks.webp', widthCqw: 86, widthPx: -8, shiftCqw: 3, shiftPx: 5, downCqw: 4, downPx: -3, fadeLeft: 16, maxHeightCqh: 58 },
    phone: { src: 'assets/hero3/phone.webp', logoSrc: 'assets/designer/Logo MWay.png', logoWidth: 59, heightCqh: 50, maxWidthCqw: 68,
      anchor: 'rocks', xPctRocks: 68, slabK: 0.0983, freeXPct: 75, freeBottomCqw: 4.5, dxPx: -3, dyPx: -3, shadow: 1 },
    card: { visible: true, src: 'assets/hero3/card.webp', widthPh: 0.4, dxPw: 0.55, dxPx: 3, dyPh: -0.02, dyPx: 0, rotY: -24, rotZ: -1.5, perspective: 900, shadow: 1 },
    coins: [
      { id: 'emola', label: 'e-Mola', visible: true, src: 'assets/designer/coins-svg/emola-hero.webp', sizePh: 0.27, mode: 'orbit', z: 'auto', opacity: 1, rotate: 0, flip: false, shadow: 1,
        backBlur: 0, backOpacity: 1, depthMin: 0.82, depthMax: 1.1, orbit: { rx: 1.18, ry: 0.10, h: 0.30, speed: 15, phase: 205 }, place: { ref: 'phone', x: 1.4, y: 0.3 }, float: { amp: 0.02, period: 6 } },
      { id: 'mkesh', label: 'mKesh', visible: true, src: 'assets/designer/coins-svg/mkesh-hero.webp', sizePh: 0.21, mode: 'orbit', z: 'auto', opacity: 1, rotate: 0, flip: false, shadow: 1,
        backBlur: 0, backOpacity: 1, depthMin: 0.82, depthMax: 1.1, orbit: { rx: 1.12, ry: 0.075, h: 0.62, speed: -21, phase: 30 }, place: { ref: 'phone', x: 1.3, y: 0.62 }, float: { amp: 0.02, period: 7 } },
      { id: 'mpesa', label: 'M-Pesa', visible: true, src: 'assets/designer/coins-svg/mpesa-hero.webp', sizePh: 0.30, mode: 'orbit', z: 'auto', opacity: 1, rotate: 0, flip: false, shadow: 1,
        backBlur: 0, backOpacity: 1, depthMin: 0.82, depthMax: 1.1, orbit: { rx: 1.28, ry: 0.12, h: 0.14, speed: 12, phase: 110 }, place: { ref: 'phone', x: -1.3, y: 0.14 }, float: { amp: 0.02, period: 8 } }
    ],
    mobile: {
      rocks: { widthCqw: 130, widthPx: 0, shiftCqw: 12, shiftPx: 0, downCqw: 6, downPx: 0 },
      phone: { heightCqh: 34, maxWidthCqw: 60, dxPx: 0, dyPx: 0 }
    }
  };

  var embedded = window.parent !== window;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var q = function (s) { return document.querySelector(s); };
  var stage = q('.h3-stage'), wrap = q('.h3-coins'), phoneEl = q('.h3-phone');
  var cfg = null, runtime = [], geo = null, playing = !reduced, simT = 0;

  /* ---------- utilitários ---------- */
  var isObj = function (v) { return v && typeof v === 'object' && !Array.isArray(v); };
  var merge = function (a, b) {
    if (!isObj(a) || !isObj(b)) return b === undefined ? a : b;
    var o = {}; Object.keys(a).forEach(function (k) { o[k] = a[k]; });
    Object.keys(b).forEach(function (k) { o[k] = isObj(a[k]) && isObj(b[k]) ? merge(a[k], b[k]) : b[k]; });
    return o;
  };
  var num = function (v, d) { v = parseFloat(v); return isFinite(v) ? v : d; };
  var cq = function (a, unit, px) { return 'calc(' + a + unit + ' + ' + px + 'px)'; };

  /* ---------- aplicar configuração ---------- */
  var effective = function (c) {
    if (matchMedia('(max-width: 900px)').matches && c.mobile) {
      var o = merge(c, {}); o.rocks = merge(c.rocks, c.mobile.rocks || {}); o.phone = merge(c.phone, c.mobile.phone || {}); return o;
    }
    return c;
  };

  var applyVars = function (c) {
    var r = c.rocks, p = c.phone, k = c.card, s = stage.style;
    s.setProperty('--rw', cq(r.widthCqw, 'cqw', r.widthPx));
    s.setProperty('--rshift', cq(r.shiftCqw, 'cqw', r.shiftPx));
    s.setProperty('--rdown', cq(r.downCqw, 'cqw', r.downPx));
    s.setProperty('--ph', 'min(' + p.heightCqh + 'cqh, ' + p.maxWidthCqw + 'cqw)');
    s.setProperty('--pw', 'calc(var(--ph) * 480 / 967)');
    if (p.anchor === 'free') {
      s.setProperty('--pcx', cq(p.freeXPct, 'cqw', p.dxPx));
      s.setProperty('--pbottom', cq(p.freeBottomCqw, 'cqw', p.dyPx));
    } else {
      s.setProperty('--pcx', 'calc(100cqw - var(--rw) + var(--rshift) + ' + (p.xPctRocks / 100) + ' * var(--rw) + ' + p.dxPx + 'px)');
      s.setProperty('--pbottom', 'calc(' + p.slabK + ' * var(--rw) - var(--rdown) + ' + p.dyPx + 'px)');
    }
    s.setProperty('--rocks-h', 'min(calc(var(--rw) / 3), ' + r.maxHeightCqh + 'cqh)');
    s.setProperty('--rocks-fade', r.fadeLeft + '%');
    s.setProperty('--bg-pos', c.bg.focusX + '% ' + c.bg.focusY + '%');
    s.setProperty('--logo-w', p.logoWidth + 'cqw');
    s.setProperty('--sh-phone', p.shadow);
    s.setProperty('--c-w', k.widthPh); s.setProperty('--c-dxpw', k.dxPw); s.setProperty('--c-dxpx', k.dxPx + 'px');
    s.setProperty('--c-dyph', k.dyPh); s.setProperty('--c-dypx', k.dyPx + 'px');
    s.setProperty('--c-ry', k.rotY + 'deg'); s.setProperty('--c-rz', k.rotZ + 'deg'); s.setProperty('--c-persp', k.perspective + 'px');
    s.setProperty('--sh-card', k.shadow);
  };

  var setSrc = function (el, src) { if (el && src && el.getAttribute('src') !== src) el.setAttribute('src', src); };
  var applyLayers = function (c) {
    setSrc(q('.h3-bg'), c.bg.src);
    var rk = q('.h3-rocks'); setSrc(rk, c.rocks.src); rk.style.display = c.rocks.visible ? '' : 'none';
    setSrc(q('.h3-phone-img'), c.phone.src); setSrc(q('.h3-logo'), c.phone.logoSrc);
    var cd = q('.h3-card'); setSrc(q('.h3-card-img'), c.card.src); cd.style.display = c.card.visible ? '' : 'none';
  };

  /* ---------- moedas ---------- */
  var shadowOf = function (c) { return 'drop-shadow(0 ' + (10 * c.shadow).toFixed(1) + 'px ' + (12 * c.shadow).toFixed(1) + 'px rgba(14,18,22,' + (0.32 * c.shadow).toFixed(3) + '))'; };

  var applyCoins = function (c) {
    var byId = {}; runtime.forEach(function (r) { byId[r.id] = r; });
    var next = [];
    c.coins.forEach(function (cc, i) {
      var id = cc.id || ('coin' + i), r = byId[id];
      if (!r) {
        var el = document.createElement('img'); el.className = 'h3-coin'; el.alt = ''; el.setAttribute('data-id', id);
        wrap.appendChild(el); r = { id: id, el: el, a: num(cc.orbit.phase, 0), lastPhase: null, x: 0, y: 0, front: true };
      }
      delete byId[id];
      if (r.lastPhase !== cc.orbit.phase) { r.a = num(cc.orbit.phase, 0); r.lastPhase = cc.orbit.phase; }
      r.c = cc; setSrc(r.el, cc.src); r.el.style.display = cc.visible ? '' : 'none';
      next.push(r);
    });
    Object.keys(byId).forEach(function (k) { if (byId[k].el.parentNode) byId[k].el.parentNode.removeChild(byId[k].el); });
    runtime = next;
  };

  var measure = function () {
    if (!phoneEl || !stage) return;
    var s = stage.getBoundingClientRect(), p = phoneEl.getBoundingClientRect();
    geo = { cx: p.left - s.left + p.width / 2, top: p.top - s.top, pw: p.width, ph: p.height, sw: s.width, sh: s.height };
    runtime.forEach(function (r) { r.el.style.width = Math.round(geo.ph * r.c.sizePh) + 'px'; });
  };

  var place = function () {
    if (!geo) return;
    runtime.forEach(function (r) {
      var c = r.c, x, y, depth = 1, front = true;
      if (c.mode === 'orbit') {
        var a = r.a * Math.PI / 180, s = Math.sin(a);
        x = geo.cx + Math.cos(a) * c.orbit.rx * geo.pw; y = geo.top + c.orbit.h * geo.ph + s * c.orbit.ry * geo.ph;
        depth = c.depthMin + (c.depthMax - c.depthMin) * (s + 1) / 2; front = s > 0;
      } else {
        if (c.place.ref === 'stage') { x = c.place.x / 100 * geo.sw; y = c.place.y / 100 * geo.sh; }
        else { x = geo.cx + c.place.x * geo.pw; y = geo.top + c.place.y * geo.ph; }
        if (c.mode === 'float') y += Math.sin(simT / Math.max(c.float.period, 0.5) * 2 * Math.PI + r.a * 0.05) * c.float.amp * geo.ph;
      }
      if (c.z === 'front') front = true; else if (c.z === 'back') front = false;
      r.x = x; r.y = y; r.front = front;
      var el = r.el, behind = c.mode === 'orbit' && !front;
      el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) translate(-50%,-50%) rotate(' + c.rotate + 'deg) scale(' + ((c.flip ? -1 : 1) * depth).toFixed(3) + ',' + depth.toFixed(3) + ')';
      el.style.zIndex = front ? 6 : 2;
      el.style.opacity = behind ? c.opacity * c.backOpacity : c.opacity;
      el.style.filter = (behind && c.backBlur > 0 ? 'blur(' + c.backBlur + 'px) ' : '') + shadowOf(c);
    });
  };

  /* ---------- aplicar tudo ---------- */
  var apply = function (c) {
    var coins = Array.isArray(c.coins) ? c.coins : DEFAULT.coins;
    cfg = merge(DEFAULT, c);
    cfg.coins = coins.map(function (cc) {
      var base = merge(DEFAULT.coins[0], { orbit: {}, place: {}, float: {} });
      return merge(base, merge({ orbit: {}, place: {}, float: {} }, cc));
    });
    var e = effective(cfg);
    applyVars(e); applyLayers(e); applyCoins(e);
    if (wrap) wrap.classList.add('is-ready');
    requestAnimationFrame(function () { measure(); place(); });
  };

  /* ---------- relógio ---------- */
  var last = performance.now(), lastPost = 0;
  var rectOf = function (el) { var s = stage.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height }; };
  var report = function () {
    if (!geo) return;
    var coins = {};
    runtime.forEach(function (r) { var rc = rectOf(r.el); coins[r.id] = { x: rc.x, y: rc.y, w: rc.w, h: rc.h, front: !!r.front, a: r.a }; });
    parent.postMessage({ type: 'h3-state', stage: { w: geo.sw, h: geo.sh }, geo: { cx: geo.cx, top: geo.top, pw: geo.pw, ph: geo.ph },
      rects: { coins: coins, card: rectOf(q('.h3-card')), phone: rectOf(phoneEl), rocks: rectOf(q('.h3-rocks')), bg: rectOf(q('.h3-bg')) } }, '*');
  };
  var tick = function (now) {
    var dt = Math.min(now - last, 64) / 1000; last = now;
    if (playing) { simT += dt; runtime.forEach(function (r) { if (r.c.mode === 'orbit') r.a += r.c.orbit.speed * dt; }); }
    place();
    if (embedded && now - lastPost > 33) { lastPost = now; report(); }
    requestAnimationFrame(tick);
  };

  window.addEventListener('message', function (e) {
    var d = e.data; if (!d || typeof d !== 'object') return;
    if (d.type === 'h3-config' && d.config) apply(d.config);
    else if (d.type === 'h3-play') playing = !!d.playing;
  });
  addEventListener('resize', function () {
    if (!cfg) return; applyVars(effective(cfg)); requestAnimationFrame(function () { measure(); place(); });
  });

  /* ---------- navegação: fundo ao rolar ---------- */
  var navEl = q('.hero3 .nav');
  if (navEl) { var onScroll = function () { navEl.classList.toggle('is-scrolled', window.scrollY > 24); }; addEventListener('scroll', onScroll, { passive: true }); onScroll(); }

  /* ---------- menu móvel ---------- */
  var btn = document.getElementById('menuBtn'), menu = document.getElementById('mobileMenu');
  if (btn && menu) {
    var set = function (open) { btn.setAttribute('aria-expanded', String(open)); btn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu'); menu.hidden = !open; };
    btn.addEventListener('click', function () { set(btn.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); btn.focus(); } });
    matchMedia('(min-width: 1101px)').addEventListener('change', function (e) { if (e.matches) set(false); });
  }

  /* ---------- arranque ---------- */
  apply(DEFAULT);
  if (embedded) { parent.postMessage({ type: 'h3-ready' }, '*'); }
  else {
    fetch('assets/hero3/config.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j && j.version === 1) apply(j); }).catch(function () {});
  }
  requestAnimationFrame(tick);

  if (window.gsap) {
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', function () {
      var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('.h3-bg', { scale: 1.06, duration: 1.8, ease: 'power2.out' }, 0)
        .from('.h3-rocks', { y: 70, autoAlpha: 0, duration: 1.1 }, .1)
        .from('.h3-phone-in', { y: 90, autoAlpha: 0, duration: 1.1 }, .35)
        .from('.nav', { y: -24, autoAlpha: 0, duration: .7 }, .1)
        .from('.line-in', { yPercent: 110, duration: .9, stagger: .12 }, .25)
        .from('.lead, .cta-row', { y: 22, autoAlpha: 0, duration: .7, stagger: .1 }, .75)
        .from('.h3-logo', { scale: .86, autoAlpha: 0, duration: .9 }, 1.0)
        .from('.h3-card', { y: 30, autoAlpha: 0, duration: .9 }, .8)
        .from('.h3-coins', { autoAlpha: 0, duration: 1, ease: 'power1.out' }, 1.2);
    });
  }
})();
