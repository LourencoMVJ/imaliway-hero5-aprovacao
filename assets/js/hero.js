/* Hero iMali Way: entrada + paralaxe + menu. Tudo o que esconde elementos
   vive dentro de matchMedia (sem reduced-motion nada fica escondido). */
(function () {
  'use strict';

  /* menu móvel */
  var btn = document.getElementById('menuBtn'), menu = document.getElementById('mobileMenu');
  if (btn && menu) {
    var set = function (open) {
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
      menu.hidden = !open;
    };
    btn.addEventListener('click', function () { set(btn.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); btn.focus(); } });
    matchMedia('(min-width: 1101px)').addEventListener('change', function (e) { if (e.matches) set(false); });
  }

  /* órbita: 5 ladrilhos numa elipse; rodam sempre e param quando o rato chega */
  var orbs = Array.prototype.slice.call(document.querySelectorAll('.orb'));
  var deck = document.querySelector('.deck'), angle = -90;
  var place = function () {
    if (!deck || !window.gsap) return;
    var w = deck.offsetWidth, h = deck.offsetHeight;
    orbs.forEach(function (o, i) {
      var a = (angle + i * 360 / orbs.length) * Math.PI / 180;
      var s = Math.sin(a), d3 = deck.dataset.orbit === '3d';
      gsap.set(o, d3
        ? { xPercent: -50, yPercent: -50, x: Math.cos(a) * w * .37, y: s * h * .3, scale: .86 + .16 * (s + 1) / 2, zIndex: s > 0 ? 4 : 1 }
        : { xPercent: -50, yPercent: -50, x: Math.cos(a) * w * .36, y: s * h * .18 });
    });
  };
  place();
  addEventListener('resize', place);

  if (!window.gsap) return;
  var mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', function () {
    var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('.nav', { y: -24, autoAlpha: 0, duration: .7 })
      .from('.line-in', { yPercent: 110, duration: .9, stagger: .12 }, '-=.35')
      .from('.lead, .cta-row', { y: 22, autoAlpha: 0, duration: .7, stagger: .1 }, '-=.5')
      .from('.hand-wrap', { y: 80, autoAlpha: 0, duration: 1.1 }, 0.25)
      .from('.tile-w', { y: -90, scale: .85, rotation: function (i) { return [-26, 22, -18, 20, -30][i]; }, autoAlpha: 0, duration: .9, stagger: .14, ease: 'back.out(1.4)' }, 0.55)
      .from('.proof', { y: 26, autoAlpha: 0, duration: .8 }, 0.9);

    var state = { speed: 1 }, DEG_PER_SEC = 14;
    var tick = function (t, dt) { angle += DEG_PER_SEC * state.speed * dt / 1000; place(); };
    gsap.ticker.add(tick);
    var vis = document.querySelector('.hero-visual');
    if (vis && matchMedia('(hover: hover) and (pointer: fine)').matches) {
      vis.addEventListener('pointerenter', function () { gsap.to(state, { speed: 0, duration: .6, overwrite: true }); });
      vis.addEventListener('pointerleave', function () { gsap.to(state, { speed: 1, duration: 1, overwrite: true }); });
    }

    /* paralaxe do rato (só em ponteiro fino); wrappers, nunca os elementos com float/scaleX */
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      var hero = document.querySelector('.hero'), items = [];
      document.querySelectorAll('[data-depth]').forEach(function (el) {
        var d = parseFloat(el.dataset.depth) || 0;
        items.push({ d: d, x: gsap.quickTo(el, 'x', { duration: .9, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: .9, ease: 'power3' }) });
      });
      var move = function (e) {
        var nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
        items.forEach(function (it) { it.x(-nx * it.d); it.y(-ny * it.d * .7); });
      };
      hero.addEventListener('pointermove', move);
      return function () { hero.removeEventListener('pointermove', move); gsap.ticker.remove(tick); };
    }
    return function () { gsap.ticker.remove(tick); };
  });
})();
