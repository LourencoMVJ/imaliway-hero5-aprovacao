/* Editor do Hero 3 e do Hero 4 (hero3-editor.html?hero=3|4): edita assets/heroN/config.json com pré-visualização ao vivo (iframe do próprio hero). */
(function () {
  'use strict';

  var HERO = { '4': 4, '5': 5 }[new URLSearchParams(location.search).get('hero')] || 3, IS4 = HERO >= 4, BASE = 'assets/hero' + HERO + '/';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var el = function (tag, attrs) {
    var e = document.createElement(tag); attrs = attrs || {};
    Object.keys(attrs).forEach(function (k) {
      if (k === 'text') e.textContent = attrs[k];
      else if (k === 'on') Object.keys(attrs.on).forEach(function (ev) { e.addEventListener(ev, attrs.on[ev]); });
      else if (k === 'class') e.className = attrs[k];
      else e.setAttribute(k, attrs[k]);
    });
    for (var i = 2; i < arguments.length; i++) { var c = arguments[i]; if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); }
    return e;
  };
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  var get = function (o, p) { return p.split('.').reduce(function (a, k) { return a == null ? a : a[k]; }, o); };
  var setp = function (o, p, v) { var ks = p.split('.'), a = o; for (var i = 0; i < ks.length - 1; i++) a = a[ks[i]]; a[ks[ks.length - 1]] = v; };
  var round = function (v, step) { var d = Math.max(0, Math.ceil(-Math.log10(step || 1))); return +(+v).toFixed(Math.min(d, 4)); };

  var ASSETS = [
    'assets/designer/coins-svg/emola-hero.webp', 'assets/designer/coins-svg/mkesh-hero.webp', 'assets/designer/coins-svg/mpesa-hero.webp', 'assets/hero3/card.webp',
    'assets/designer/coins-svg/emola-hero.svg', 'assets/designer/coins-svg/mkesh-hero.svg', 'assets/designer/coins-svg/mpesa-hero.svg',
    'assets/designer/coins-svg/emola-ref.svg', 'assets/designer/coins-svg/mkesh-ref.svg', 'assets/designer/coins-svg/mpesa-ref.svg',
    'assets/designer/coins-svg/emola-own.svg', 'assets/designer/coins-svg/mkesh-own.svg', 'assets/designer/coins-svg/mpesa-own.svg',
    'assets/hero3/card.svg', 'assets/hero3/phone.webp', 'assets/hero3/rocks.webp', 'assets/hero3/bg.webp',
    'assets/hero3/bg2.webp', 'assets/designer/Logo MWay.png', 'assets/designer/Logo MWay dark.png', 'assets/designer/Logo MWay cinza.svg',
    'assets/hero4/bg.webp', 'assets/hero4/bg2.webp', 'assets/hero4/bg3.webp', 'assets/hero4/bg4.webp', 'assets/hero4/hand-phone.webp', 'assets/designer/method-tiles/mpesa.webp', 'assets/designer/method-tiles/emola.webp', 'assets/designer/method-tiles/mkesh.webp',
    'assets/designer/tile-icons/mpesa.png', 'assets/designer/tile-icons/emola.png', 'assets/designer/tile-icons/mkesh.png', 'assets/designer/tile-icons/visa.png', 'assets/designer/tile-icons/paypal.png',
    'assets/designer/coins/mpesa.png', 'assets/designer/coins/emola.png', 'assets/designer/coins/mkesh.png'
  ];
  /* qual hero se edita */
  $('#preview').src = 'index-hero-' + HERO + '.html';
  $('#open').href = 'index-hero-' + HERO + '.html';
  $('#heroSel').value = String(HERO);
  $('#heroSel').addEventListener('change', function () { location.search = '?hero=' + this.value; });
  document.title = 'Editor do Hero ' + HERO + ' | iMali Way';
  if (IS4) { ['#coinsHead', '#coinList'].forEach(function (q2) { var e2 = $(q2); if (e2) e2.hidden = true; }); }
  var CK = [["top", "Barra superior", null], ["shop", "Loja", null], ["amount", "Valor a pagar", null], ["heading", "Título dos métodos", null], ["m-mpesa", "M-Pesa", "assets/designer/method-tiles/mpesa.webp"], ["m-emola", "e-Mola", "assets/designer/method-tiles/emola.webp"], ["m-mkesh", "mKesh", "assets/designer/method-tiles/mkesh.webp"], ["m-visa", "Cartão Visa", "assets/designer/tile-icons/visa.png"], ["m-paypal", "PayPal", "assets/designer/tile-icons/paypal.png"], ["pay", "Botão pagar", null]];
  var ckLabel = function (id) { for (var i = 0; i < CK.length; i++) if (CK[i][0] === id) return CK[i][1]; return id; };
  var ensureCk = function (c) {
    if (!IS4) return c; c.screen.mode = c.screen.mode || 'logo'; var ck = c.screen.ck = c.screen.ck || {};
    CK.forEach(function (k) { var o = ck[k[0]] = ck[k[0]] || {}; if (o.visible == null) o.visible = true; if (o.dx == null) o.dx = 0; if (o.dy == null) o.dy = 0; if (o.scale == null) o.scale = 1; if (k[2]) { if (o.label == null) o.label = k[1]; if (o.src == null) o.src = k[2]; } });
    return c;
  };
  var dl = $('#assets'); ASSETS.forEach(function (a) { dl.appendChild(el('option', { value: a })); });

  /* ---------- estado ---------- */
  var cfg = null, factory = null, saved = null;
  var sel = { kind: 'coin', id: null };
  var state = null;                       // última posição real reportada pelo hero
  var playing = true, scale = 1;
  var frame = $('#frame'), iframe = $('#preview'), overlay = $('#overlay'), pathsSvg = $('#paths');
  var history = [], hi = -1, histTimer = 0, applyTimer = 0, dirty = false;
  var DRAFT = 'h' + HERO + '-editor-draft-v1';

  var toast = function (msg, kind) {
    var t = $('#toast'); t.textContent = msg; t.className = 'toast' + (kind ? ' ' + kind : ''); t.hidden = false;
    clearTimeout(toast.t); toast.t = setTimeout(function () { t.hidden = true; }, kind === 'err' ? 6000 : 2800);
  };
  var coinIndex = function (id) { if (!cfg || !cfg.coins) return -1; for (var i = 0; i < cfg.coins.length; i++) if (cfg.coins[i].id === id) return i; return -1; };
  var markDirty = function (v) { dirty = v; $('#dirty').hidden = !v; };

  /* ---------- enviar ao hero ---------- */
  var send = function () {
    if (!cfg) return;
    try { localStorage.setItem(DRAFT, JSON.stringify(cfg)); } catch (e) {}
    if (iframe.contentWindow) iframe.contentWindow.postMessage({ type: 'h3-config', config: cfg }, '*');
  };
  var queueSend = function () { cancelAnimationFrame(applyTimer); applyTimer = requestAnimationFrame(send); };

  var pushHistory = function () {
    var s = JSON.stringify(cfg);
    if (hi >= 0 && history[hi] === s) return;
    history = history.slice(0, hi + 1); history.push(s); if (history.length > 200) history.shift(); hi = history.length - 1; syncUndo();
  };
  var syncUndo = function () { $('#undo').disabled = hi <= 0; $('#redo').disabled = hi >= history.length - 1; };
  var changed = function () { markDirty(true); queueSend(); clearTimeout(histTimer); histTimer = setTimeout(pushHistory, 350); };
  var restore = function (i) {
    if (i < 0 || i >= history.length) return; hi = i; cfg = JSON.parse(history[i]); fixSelection(); renderAll(); send(); markDirty(true); syncUndo();
  };
  var fixSelection = function () { if (IS4) { if (['bg', 'hand', 'screen', 'ck'].indexOf(sel.kind) < 0) sel = { kind: 'hand' }; return; } if (sel.kind === 'coin' && coinIndex(sel.id) < 0) sel = cfg.coins.length ? { kind: 'coin', id: cfg.coins[0].id } : { kind: 'phone' }; };

  /* ---------- campos ---------- */
  var R = function (path, label, min, max, step, unit, opts) { return Object.assign({ t: 'range', path: path, label: label, min: min, max: max, step: step, unit: unit || '' }, opts); };
  var C = function (path, label, opts) { return Object.assign({ t: 'check', path: path, label: label }, opts); };
  var S = function (path, label, options, opts) { return Object.assign({ t: 'select', path: path, label: label, options: options }, opts); };
  var A = function (path, label, opts) { return Object.assign({ t: 'asset', path: path, label: label }, opts); };
  var T = function (path, label, opts) { return Object.assign({ t: 'text', path: path, label: label }, opts); };
  var H = function (text, opts) { return Object.assign({ t: 'h', text: text }, opts); };
  var N = function (text, opts) { return Object.assign({ t: 'note', text: text }, opts); };

  var spec4 = function (kind, base) {
    if (kind === 'ck') {
      var b = function (p) { return base + '.' + p; }, isM = sel.id && sel.id.indexOf('m-') === 0;
      return [C(b('visible'), 'Mostrar este elemento')].concat(isM ? [T(b('label'), 'Nome'), A(b('src'), 'Logo do método')] : []).concat([
        H('Posição e tamanho (dentro do ecrã)'),
        R(b('dx'), 'Horizontal', -60, 60, 0.1, '% da largura do ecrã'), R(b('dy'), 'Vertical', -120, 120, 0.1, '% da largura do ecrã (+ desce)'),
        R(b('scale'), 'Tamanho', 0.3, 2.5, 0.01, '×')]);
    }
    if (kind === 'bg') return [H('Fundo'), S('bg.src', 'Escolher fundo', [['assets/hero4/bg.webp', 'Original: moldura lima com cartão'], ['assets/hero4/bg2.webp', 'Alternativo: cartão a sangrar'], ['assets/hero4/bg3.webp', 'Só cartão branco'], ['assets/hero4/bg4.webp', 'Cartão branco com brilhos verdes']], { rerender: true }), A('bg.src', 'Ou outra imagem (caminho)'), H('Enquadramento (a imagem cobre sempre o ecrã)'),
      R('bg.focusX', 'Foco horizontal', 0, 100, 1, '%'), R('bg.focusY', 'Foco vertical', 0, 100, 1, '%')];
    if (kind === 'hand') return [C('hand.visible', 'Mostrar mão e telemóvel'), A('hand.src', 'Imagem'),
      H('Tamanho'), R('hand.heightCqh', 'Altura', 30, 160, 1, '% da altura do ecrã'), R('hand.maxHeightCqw', 'Limite pela largura', 40, 300, 1, '% da largura do ecrã'),
      H('Posição (ancorada ao canto inferior direito)'),
      R('hand.rightCqw', 'Distância ao bordo direito', -40, 40, 0.5, '% do ecrã (negativo = sai do ecrã)'), R('hand.bottomCqh', 'Distância à base', -80, 40, 0.5, '% da altura (negativo = sai do ecrã)'),
      R('hand.dxPx', 'Ajuste fino horizontal', -400, 400, 1, 'px'), R('hand.dyPx', 'Ajuste fino vertical (sobe)', -400, 400, 1, 'px'),
      H('Sombra'), R('hand.shadow', 'Intensidade', 0, 2, 0.05, '×')];
    if (kind === 'screen') return [S('screen.mode', 'O que mostra o ecrã', [['logo', 'Só o logo'], ['checkout', 'Checkout (Pagar 2.500,00 MZN)']], { rerender: true }), A('screen.logoSrc', 'Logo no ecrã'), T('screen.color', 'Cor do ecrã (hex)'),
      H('Posição e tamanho do logo (em relação à imagem da mão)'),
      R('screen.logoWidth', 'Largura', 5, 90, 0.5, '% da largura da mão'), R('screen.logoX', 'Centro horizontal', 0, 100, 0.1, '%'), R('screen.logoY', 'Centro vertical', 0, 100, 0.1, '%'),
      N('O logo também se arrasta no ecrã. O ecrã branco segue a forma real do telemóvel (máscara fixa).')];
    return [];
  };
  var specFor = function (kind, base) {
    if (IS4) return spec4(kind, base);
    var b = function (p) { return base ? base + '.' + p : p; };
    var cfgAt = function () { return base ? get(cfg, base) : cfg; };
    if (kind === 'bg') return [
      H('Imagem'), A('bg.src', 'Imagem de fundo'),
      H('Enquadramento (a imagem cobre sempre o ecrã)'),
      R('bg.focusX', 'Foco horizontal', 0, 100, 1, '%'), R('bg.focusY', 'Foco vertical', 0, 100, 1, '%')];
    if (kind === 'rocks') return [
      C('rocks.visible', 'Mostrar rochas'), A('rocks.src', 'Imagem'),
      H('Tamanho'), R('rocks.widthCqw', 'Largura', 30, 170, 0.5, '% do ecrã'), R('rocks.widthPx', 'Ajuste fino da largura', -300, 300, 1, 'px'),
      R('rocks.maxHeightCqh', 'Altura máxima', 20, 100, 1, '% do ecrã'),
      H('Posição (encostadas à direita, cortadas pela base)'),
      R('rocks.shiftCqw', 'Para a direita', -30, 50, 0.5, '% do ecrã'), R('rocks.shiftPx', 'Ajuste fino', -300, 300, 1, 'px'),
      R('rocks.downCqw', 'Para baixo', -20, 40, 0.5, '% do ecrã'), R('rocks.downPx', 'Ajuste fino', -300, 300, 1, 'px'),
      H('Margem esquerda'), R('rocks.fadeLeft', 'Esbater', 0, 60, 1, '%')];
    if (kind === 'phone') return [
      A('phone.src', 'Imagem do telemóvel'), A('phone.logoSrc', 'Logo no ecrã'), R('phone.logoWidth', 'Largura do logo', 20, 95, 1, '% do ecrã do telemóvel'),
      H('Tamanho'), R('phone.heightCqh', 'Altura', 20, 90, 1, '% da altura do ecrã'), R('phone.maxWidthCqw', 'Limite pela largura', 20, 100, 1, '% da largura do ecrã'),
      H('Tipo de posição'),
      S('phone.anchor', 'Posição', [['rocks', 'Presa às rochas (assenta na laje)'], ['free', 'Livre (posição no ecrã)']], { rerender: true }),
      R('phone.xPctRocks', 'Centro na laje', 20, 95, 0.5, '% das rochas', { show: function () { return cfg.phone.anchor === 'rocks'; } }),
      R('phone.slabK', 'Altura da superfície da laje', 0.04, 0.2, 0.0005, '', { show: function () { return cfg.phone.anchor === 'rocks'; } }),
      R('phone.freeXPct', 'Centro horizontal', 0, 100, 0.1, '% do ecrã', { show: function () { return cfg.phone.anchor === 'free'; } }),
      R('phone.freeBottomCqw', 'Distância à base', -5, 40, 0.1, '% da largura', { show: function () { return cfg.phone.anchor === 'free'; } }),
      R('phone.dxPx', 'Ajuste fino horizontal', -300, 300, 1, 'px'), R('phone.dyPx', 'Ajuste fino vertical', -300, 300, 1, 'px'),
      H('Sombra'), R('phone.shadow', 'Intensidade', 0, 2, 0.05, '×')];
    if (kind === 'card') return [
      C('card.visible', 'Mostrar cartão'), A('card.src', 'Imagem do cartão'),
      H('Tamanho'), R('card.widthPh', 'Largura', 0.1, 1.2, 0.005, '× altura do telemóvel'),
      H('Posição (em relação ao telemóvel)'),
      R('card.dxPw', 'Horizontal', -3, 3, 0.01, '× largura do telemóvel'), R('card.dxPx', 'Ajuste fino horizontal', -300, 300, 1, 'px'),
      R('card.dyPh', 'Vertical (sobe)', -0.6, 1, 0.005, '× altura do telemóvel'), R('card.dyPx', 'Ajuste fino vertical', -200, 200, 1, 'px'),
      H('Como fica (3D)'), R('card.rotY', 'Rodar (virar)', -85, 85, 1, '°'), R('card.rotZ', 'Inclinar', -45, 45, 0.5, '°'), R('card.perspective', 'Perspectiva', 300, 2400, 10, 'px'),
      H('Sombra'), R('card.shadow', 'Intensidade', 0, 2, 0.05, '×')];
    if (kind === 'coin') {
      var isPhone = function () { var c = cfgAt(); return c.place.ref === 'phone'; };
      return [
        T(b('label'), 'Nome'), C(b('visible'), 'Visível'), A(b('src'), 'Imagem da moeda'),
        H('Imagem'),
        R(b('sizePh'), 'Tamanho', 0.05, 0.7, 0.005, '× altura do telemóvel'), R(b('rotate'), 'Rotação', -180, 180, 1, '°'), C(b('flip'), 'Espelhar'),
        R(b('opacity'), 'Opacidade', 0, 1, 0.01, ''), R(b('shadow'), 'Sombra', 0, 2, 0.05, '×'),
        H('Tipo de posição'),
        S(b('mode'), 'Modo', [['orbit', 'Órbita à volta do telemóvel'], ['float', 'Parada, a flutuar'], ['fixed', 'Parada']], { rerender: true }),
        S(b('z'), 'Camada', [['auto', 'Automática (atrás/à frente na órbita)'], ['front', 'Sempre à frente do telemóvel'], ['back', 'Sempre atrás do telemóvel']]),
        N('Órbita: a moeda percorre uma elipse; na metade de trás passa atrás do telemóvel e fica mais pequena.', { show: function () { return cfgAt().mode === 'orbit'; } }),
        R(b('orbit.rx'), 'Raio horizontal', 0.3, 3, 0.01, '× largura do telemóvel', { show: function () { return cfgAt().mode === 'orbit'; } }),
        R(b('orbit.ry'), 'Profundidade da elipse', 0, 0.6, 0.005, '× altura', { show: function () { return cfgAt().mode === 'orbit'; } }),
        R(b('orbit.h'), 'Altura do centro da órbita', -0.6, 1.4, 0.005, '× altura (0 = topo)', { show: function () { return cfgAt().mode === 'orbit'; } }),
        R(b('orbit.speed'), 'Velocidade', -90, 90, 1, '°/s (− inverte)', { show: function () { return cfgAt().mode === 'orbit'; } }),
        R(b('orbit.phase'), 'Ponto de partida', 0, 360, 1, '°', { show: function () { return cfgAt().mode === 'orbit'; } }),
        R(b('depthMin'), 'Tamanho lá atrás', 0.4, 1.4, 0.01, '×', { show: function () { return cfgAt().mode === 'orbit'; } }),
        R(b('depthMax'), 'Tamanho cá à frente', 0.5, 1.8, 0.01, '×', { show: function () { return cfgAt().mode === 'orbit'; } }),
        R(b('backBlur'), 'Desfocar quando está atrás', 0, 12, 0.5, 'px', { show: function () { return cfgAt().mode === 'orbit'; } }),
        R(b('backOpacity'), 'Opacidade quando está atrás', 0, 1, 0.01, '', { show: function () { return cfgAt().mode === 'orbit'; } }),
        S(b('place.ref'), 'Medir a posição a partir de', [['phone', 'Telemóvel'], ['stage', 'Ecrã (%)']], { rerender: true, show: function () { return cfgAt().mode !== 'orbit'; } }),
        R(b('place.x'), 'Horizontal', isPhone() ? -4 : 0, isPhone() ? 4 : 100, isPhone() ? 0.01 : 0.1, isPhone() ? '× largura do telemóvel (0 = centro)' : '% do ecrã', { show: function () { return cfgAt().mode !== 'orbit'; } }),
        R(b('place.y'), 'Vertical', isPhone() ? -1 : 0, isPhone() ? 2 : 100, isPhone() ? 0.005 : 0.1, isPhone() ? '× altura do telemóvel (0 = topo)' : '% do ecrã', { show: function () { return cfgAt().mode !== 'orbit'; } }),
        R(b('float.amp'), 'Amplitude da flutuação', 0, 0.2, 0.005, '× altura', { show: function () { return cfgAt().mode === 'float'; } }),
        R(b('float.period'), 'Período', 1, 20, 0.5, 's', { show: function () { return cfgAt().mode === 'float'; } })
      ];
    }
    return [];
  };

  /* ---------- painel ---------- */
  var renderPanel = function () {
    var p = $('#panel'); p.textContent = '';
    var kind = sel.kind, base = null, title = { bg: 'Fundo', rocks: 'Rochas', phone: 'Telemóvel', card: 'Cartão', hand: 'Mão e telemóvel', screen: 'Ecrã e logo' }[kind];
    if (kind === 'coin') { var i = coinIndex(sel.id); if (i < 0) return; base = 'coins.' + i; title = 'Moeda: ' + cfg.coins[i].label; }
    if (kind === 'ck') { base = 'screen.ck.' + sel.id; title = 'Checkout: ' + ckLabel(sel.id); }
    var head = el('div', { class: 'title' }, el('b', { text: title }));
    p.appendChild(head);
    if (kind === 'coin') {
      var i2 = coinIndex(sel.id);
      p.appendChild(el('div', { class: 'actions' },
        el('button', { class: 'btn', text: 'Duplicar', on: { click: function () { duplicateCoin(i2); } } }),
        el('button', { class: 'btn', text: '↑', title: 'Subir na lista', on: { click: function () { moveCoin(i2, -1); } } }),
        el('button', { class: 'btn', text: '↓', title: 'Descer na lista', on: { click: function () { moveCoin(i2, 1); } } }),
        el('button', { class: 'btn', text: 'Apagar', on: { click: function () { deleteCoin(i2); } } })));
    }
    var spec = specFor(kind, base);
    spec.forEach(function (f) {
      if (f.show && !f.show()) return;
      if (f.t === 'h') p.appendChild(el('h3', { text: f.text }));
      else if (f.t === 'note') p.appendChild(el('p', { class: 'note', text: f.text }));
      else p.appendChild(buildField(f));
    });
    if (kind === 'bg') p.appendChild(el('p', { class: 'note', text: 'O fundo não se arrasta: use o foco horizontal e vertical.' }));
  };

  var onValue = function (f, v) {
    setp(cfg, f.path, v); changed();
    if (f.rerender) renderAll();
    if (f.path.indexOf('.label') > 0 || f.path.slice(-4) === '.src') renderLists();
  };

  var buildField = function (f) {
    var v = get(cfg, f.path), wrap;
    if (f.t === 'range') {
      var num = el('input', { type: 'number', min: f.min, max: f.max, step: f.step, 'aria-label': f.label });
      var rng = el('input', { type: 'range', min: f.min, max: f.max, step: f.step, 'aria-label': f.label });
      rng.value = v; num.value = round(v, f.step);
      rng.addEventListener('input', function () { var x = parseFloat(rng.value); num.value = round(x, f.step); onValue(f, x); });
      num.addEventListener('input', function () { var x = parseFloat(num.value); if (!isFinite(x)) return; rng.value = x; onValue(f, x); });
      wrap = el('div', { class: 'field', 'data-path': f.path }, el('div', { class: 'lab' }, el('span', { text: f.label }), el('span', { class: 'unit', text: f.unit })), el('div', { class: 'row' }, rng, num));
    } else if (f.t === 'check') {
      var cb = el('input', { type: 'checkbox', id: 'f-' + f.path }); cb.checked = !!v;
      cb.addEventListener('change', function () { onValue(f, cb.checked); renderLists(); });
      wrap = el('div', { class: 'field check' }, cb, el('label', { for: 'f-' + f.path, text: f.label }));
    } else if (f.t === 'select') {
      var s = el('select', { 'aria-label': f.label });
      f.options.forEach(function (o) { var op = el('option', { value: o[0], text: o[1] }); if (o[0] === v) op.selected = true; s.appendChild(op); });
      s.addEventListener('change', function () { onValue(f, s.value); });
      wrap = el('div', { class: 'field' }, el('div', { class: 'lab' }, el('span', { text: f.label })), s);
    } else if (f.t === 'asset' || f.t === 'text') {
      var inp = el('input', { type: 'text', value: v == null ? '' : v, 'aria-label': f.label, spellcheck: 'false' });
      if (f.t === 'asset') inp.setAttribute('list', 'assets');
      inp.addEventListener('change', function () { onValue(f, inp.value.trim()); });
      if (f.t === 'text') inp.addEventListener('input', function () { onValue(Object.assign({}, f, { rerender: false }), inp.value); });
      wrap = el('div', { class: 'field' }, el('div', { class: 'lab' }, el('span', { text: f.label })), inp);
    }
    return wrap;
  };

  /* ---------- listas ---------- */
  var renderLists = function () {
    var L = $('#layers'); L.textContent = '';
    var rows = IS4 ? [['bg', 'Fundo', 'bg.src', null], ['hand', 'Mão e telemóvel', 'hand.src', 'hand.visible'], ['screen', 'Ecrã e logo', 'screen.logoSrc', null]]
      : [['bg', 'Fundo', 'bg.src', null], ['rocks', 'Rochas', 'rocks.src', 'rocks.visible'], ['phone', 'Telemóvel', 'phone.src', null], ['card', 'Cartão', 'card.src', 'card.visible']];
    rows.forEach(function (r) {
      var li = el('li', { class: 'item', role: 'option', 'aria-selected': String(sel.kind === r[0]), tabindex: '0', on: { click: function () { select({ kind: r[0] }); }, keydown: function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select({ kind: r[0] }); } } } },
        el('img', { src: get(cfg, r[2]), alt: '' }), el('span', { class: 'name', text: r[1] }));
      if (r[3]) li.appendChild(eye(r[3]));
      L.appendChild(li);
    });
    if (IS4) {
      var ckOn = cfg.screen.mode === 'checkout'; if (!ckOn && sel.kind === 'ck') sel = { kind: 'screen' };
      var CKL = $('#ckList'); CKL.textContent = ''; $('#ckHead').hidden = !ckOn; CKL.hidden = !ckOn;
      if (ckOn) CK.forEach(function (k) {
        var s2 = { kind: 'ck', id: k[0] }, ent = cfg.screen.ck[k[0]];
        CKL.appendChild(el('li', { class: 'item', role: 'option', 'aria-selected': String(sel.kind === 'ck' && sel.id === k[0]), tabindex: '0', on: { click: function () { select(s2); }, keydown: function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); select(s2); } } } },
          el('span', { class: 'name', text: ent.label || k[1] }), eye('screen.ck.' + k[0] + '.visible')));
      });
    }
    var CL = $('#coinList'); CL.textContent = '';
    (cfg.coins || []).forEach(function (c, i) {
      var tag = { orbit: 'órbita', float: 'flutua', fixed: 'fixa' }[c.mode];
      var li = el('li', { class: 'item', role: 'option', 'aria-selected': String(sel.kind === 'coin' && sel.id === c.id), tabindex: '0', on: { click: function () { select({ kind: 'coin', id: c.id }); }, keydown: function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select({ kind: 'coin', id: c.id }); } } } },
        el('img', { src: c.src, alt: '' }), el('span', { class: 'name', text: c.label }), el('span', { class: 'tag', text: tag }), eye('coins.' + i + '.visible'));
      CL.appendChild(li);
    });
  };
  var eye = function (path) {
    var on = !!get(cfg, path);
    return el('button', { class: 'eye', type: 'button', 'aria-pressed': String(on), 'aria-label': 'Mostrar / esconder', title: 'Mostrar / esconder', text: on ? '👁' : '◌',
      on: { click: function (e) { e.stopPropagation(); setp(cfg, path, !get(cfg, path)); changed(); renderLists(); renderPanel(); drawOverlay(); } } });
  };

  var select = function (s) { sel = s; renderLists(); renderPanel(); drawOverlay(); };
  var renderAll = function () { renderLists(); renderPanel(); drawOverlay(); };

  /* ---------- moedas: acrescentar, duplicar, apagar, mover ---------- */
  var uniqueId = function (base) { var n = 2, id = base; while (coinIndex(id) >= 0) id = base + n++; return id; };
  var addCoin = function () {
    var src = cfg.coins.length ? cfg.coins[cfg.coins.length - 1] : null;
    var c = src ? clone(src) : { visible: true, src: ASSETS[0], sizePh: 0.25, mode: 'orbit', z: 'auto', opacity: 1, rotate: 0, flip: false, shadow: 1, backBlur: 0, backOpacity: 1, depthMin: 0.82, depthMax: 1.1,
      orbit: { rx: 1.2, ry: 0.1, h: 0.4, speed: 15, phase: 0 }, place: { ref: 'phone', x: 1.3, y: 0.4 }, float: { amp: 0.02, period: 6 } };
    c.id = uniqueId('moeda'); c.label = 'Moeda ' + (cfg.coins.length + 1); c.orbit.phase = (c.orbit.phase + 120) % 360;
    cfg.coins.push(c); sel = { kind: 'coin', id: c.id }; changed(); renderAll();
  };
  var duplicateCoin = function (i) { var c = clone(cfg.coins[i]); c.id = uniqueId(c.id.replace(/\d+$/, '')); c.label += ' (cópia)'; c.orbit.phase = (c.orbit.phase + 90) % 360; cfg.coins.splice(i + 1, 0, c); sel = { kind: 'coin', id: c.id }; changed(); renderAll(); };
  var deleteCoin = function (i) { if (!confirm('Apagar a moeda "' + cfg.coins[i].label + '"?')) return; cfg.coins.splice(i, 1); fixSelection(); changed(); renderAll(); };
  var moveCoin = function (i, d) { var j = i + d; if (j < 0 || j >= cfg.coins.length) return; var t = cfg.coins[i]; cfg.coins[i] = cfg.coins[j]; cfg.coins[j] = t; changed(); renderAll(); };
  $('#addCoin').addEventListener('click', addCoin);

  /* ---------- sobreposição (selecção e arrasto no ecrã) ---------- */
  var hits = {};
  var hitFor = function (key, cls, label) {
    if (hits[key]) return hits[key];
    var d = el('div', { class: 'hit ' + cls, 'data-key': key }, el('span', { class: 'lbl', text: label }));
    d.addEventListener('pointerdown', function (e) { startDrag(e, d, key); });
    overlay.appendChild(d); hits[key] = d; return d;
  };
  var keyOf = function (s) { return s.kind === 'coin' ? 'coin:' + s.id : s.kind === 'ck' ? 'ck:' + s.id : s.kind; };
  var drawOverlay = function () {
    if (!state) return;
    var live = {};
    var place = function (key, cls, label, r, force) {
      if (!r || (r.w < 2 && !force)) return;
      var d = hitFor(key, cls, label); live[key] = 1;
      var pad = 3;
      d.style.left = (r.x * scale - pad) + 'px'; d.style.top = (r.y * scale - pad) + 'px';
      d.style.width = (r.w * scale + pad * 2) + 'px'; d.style.height = (r.h * scale + pad * 2) + 'px';
      d.classList.toggle('sel', keyOf(sel) === key);
      d.style.display = '';
    };
    var rects = state.rects;
    if (IS4) {
      if (cfg.hand.visible) {
        place('hand', 'phone', 'Mão e telemóvel', rects.hand);
        if (cfg.screen.mode === 'checkout') CK.forEach(function (k) { if (rects.ck && rects.ck[k[0]]) place('ck:' + k[0], 'coin', (cfg.screen.ck[k[0]].label || k[1]), rects.ck[k[0]]); });
        else place('screen', 'card', 'Logo', rects.logo);
      }
      Object.keys(hits).forEach(function (k) { if (!live[k]) hits[k].style.display = 'none'; });
      pathsSvg.textContent = ''; return;
    }
    if (cfg.rocks.visible) place('rocks', 'rocks', 'Rochas', rects.rocks);
    place('phone', 'phone', 'Telemóvel', rects.phone);
    if (cfg.card.visible) place('card', 'card', 'Cartão', rects.card);
    cfg.coins.forEach(function (c) { if (c.visible && rects.coins[c.id]) place('coin:' + c.id, 'coin', c.label, rects.coins[c.id]); });
    Object.keys(hits).forEach(function (k) { if (!live[k]) hits[k].style.display = 'none'; });
    // trajectória da moeda seleccionada
    pathsSvg.textContent = '';
    if (sel.kind === 'coin') {
      var i = coinIndex(sel.id); if (i >= 0 && cfg.coins[i].mode === 'orbit' && cfg.coins[i].visible) {
        var o = cfg.coins[i].orbit, g = state.geo, NS = 'http://www.w3.org/2000/svg';
        var e = document.createElementNS(NS, 'ellipse');
        e.setAttribute('cx', g.cx * scale); e.setAttribute('cy', (g.top + o.h * g.ph) * scale); e.setAttribute('rx', Math.abs(o.rx) * g.pw * scale); e.setAttribute('ry', Math.max(o.ry * g.ph * scale, 1));
        e.setAttribute('fill', 'none'); e.setAttribute('stroke', '#36c2ff'); e.setAttribute('stroke-width', '1.5'); e.setAttribute('stroke-dasharray', '6 5'); e.setAttribute('opacity', '.8');
        pathsSvg.appendChild(e);
      }
    }
  };

  var drag = null;
  var startDrag = function (e, d, key) {
    e.preventDefault();
    var s = key.indexOf('coin:') === 0 ? { kind: 'coin', id: key.slice(5) } : key.indexOf('ck:') === 0 ? { kind: 'ck', id: key.slice(3) } : { kind: key };
    if (keyOf(sel) !== key) select(s);
    drag = { key: key, x0: e.clientX, y0: e.clientY, snap: clone(cfg), st: state ? clone(state) : null, wasPlaying: playing };
    d.setPointerCapture(e.pointerId); d.classList.add('dragging');
    if (playing) setPlaying(false);
    d.addEventListener('pointermove', onDrag); d.addEventListener('pointerup', endDrag); d.addEventListener('pointercancel', endDrag);
  };
  var applyDelta = function (snap, st, dx, dy, shift) {
    var k = sel.kind;
    if (IS4) {
      if (k === 'hand') { cfg.hand.dxPx = Math.round(snap.hand.dxPx + dx); cfg.hand.dyPx = Math.round(snap.hand.dyPx - dy); }
      else if (k === 'ck' && st.rects.checkout && st.rects.checkout.w > 0) { var u = 100 / st.rects.checkout.w, o0 = snap.screen.ck[sel.id], o1 = cfg.screen.ck[sel.id]; o1.dx = round(o0.dx + dx * u, 0.1); o1.dy = round(o0.dy + dy * u, 0.1); }
      else if (k === 'screen' && st.rects.hand) { var hr = st.rects.hand; cfg.screen.logoX = round(snap.screen.logoX + dx / hr.w * 100, 0.1); cfg.screen.logoY = round(snap.screen.logoY + dy / hr.h * 100, 0.1); }
      return;
    }
    if (k === 'phone') {
      if (snap.phone.anchor === 'free') cfg.phone.freeXPct = round(snap.phone.freeXPct + dx / st.stage.w * 100, 0.1);
      else cfg.phone.dxPx = Math.round(snap.phone.dxPx + dx);
      cfg.phone.dyPx = Math.round(snap.phone.dyPx - dy);
    } else if (k === 'card') { cfg.card.dxPx = Math.round(snap.card.dxPx + dx); cfg.card.dyPx = Math.round(snap.card.dyPx - dy); }
    else if (k === 'rocks') { cfg.rocks.shiftPx = Math.round(snap.rocks.shiftPx + dx); cfg.rocks.downPx = Math.round(snap.rocks.downPx + dy); }
    else if (k === 'coin') {
      var i = coinIndex(sel.id), c = cfg.coins[i], s0 = snap.coins[i], g = st.geo;
      if (c.mode === 'orbit') {
        c.orbit.h = round(s0.orbit.h + dy / g.ph, 0.005);
        var ang = (st.rects.coins[sel.id] ? st.rects.coins[sel.id].a : s0.orbit.phase) * Math.PI / 180, cs = Math.cos(ang);
        if (Math.abs(cs) > 0.3) { var cx0 = st.rects.coins[sel.id].x + st.rects.coins[sel.id].w / 2; var rx = (cx0 + dx - g.cx) / (g.pw * cs); if (isFinite(rx)) c.orbit.rx = round(Math.min(3, Math.max(0.3, Math.abs(rx))), 0.01); }
      } else if (s0.place.ref === 'stage') { c.place.x = round(s0.place.x + dx / st.stage.w * 100, 0.1); c.place.y = round(s0.place.y + dy / st.stage.h * 100, 0.1); }
      else { c.place.x = round(s0.place.x + dx / g.pw, 0.01); c.place.y = round(s0.place.y + dy / g.ph, 0.005); }
    }
  };
  var onDrag = function (e) {
    if (!drag || !drag.st) return;
    applyDelta(drag.snap, drag.st, (e.clientX - drag.x0) / scale, (e.clientY - drag.y0) / scale);
    changed(); refreshValues();
  };
  var endDrag = function (e) {
    var d = e.currentTarget; d.classList.remove('dragging');
    d.removeEventListener('pointermove', onDrag); d.removeEventListener('pointerup', endDrag); d.removeEventListener('pointercancel', endDrag);
    if (drag && drag.wasPlaying) setPlaying(true);
    drag = null; pushHistory();
  };
  // actualiza só os valores dos campos (sem reconstruir o painel) enquanto se arrasta
  var refreshValues = function () {
    var spec = specFor(sel.kind, sel.kind === 'coin' ? 'coins.' + coinIndex(sel.id) : null);
    document.querySelectorAll('#panel .field[data-path]').forEach(function (f) {
      var p = f.getAttribute('data-path'), v = get(cfg, p); if (v == null) return;
      var r = f.querySelector('input[type=range]'), n = f.querySelector('input[type=number]');
      if (r && document.activeElement !== r) r.value = v; if (n && document.activeElement !== n) n.value = round(v, parseFloat(n.step));
    });
  };

  document.addEventListener('keydown', function (e) {
    if (e.target.matches('input[type=text], input[type=number], select, textarea')) return;
    var mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); restore(e.shiftKey ? hi + 1 : hi - 1); return; }
    if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); restore(hi + 1); return; }
    var step = e.shiftKey ? 10 : 1, dx = 0, dy = 0;
    if (e.key === 'ArrowLeft') dx = -step; else if (e.key === 'ArrowRight') dx = step; else if (e.key === 'ArrowUp') dy = -step; else if (e.key === 'ArrowDown') dy = step; else return;
    if (sel.kind === 'bg' || !state) return;
    e.preventDefault();
    var snap = clone(cfg); applyDelta(snap, clone(state), dx, dy); changed(); refreshValues();
  });

  /* ---------- pré-visualização: tamanho e escala ---------- */
  var dev = { w: 1440, h: 860 };
  var layoutFrame = function () {
    var fit = $('#fit').checked, vp = $('#center');
    var availW = vp.clientWidth - 36, availH = vp.clientHeight - 36;
    scale = fit ? Math.min(availW / dev.w, availH / dev.h, 1.5) : 1;
    var box = $('#stagebox');
    box.style.width = Math.round(dev.w * scale) + 'px'; box.style.height = Math.round(dev.h * scale) + 'px';
    frame.style.width = dev.w + 'px'; frame.style.height = dev.h + 'px'; frame.style.transform = 'scale(' + scale + ')';
    $('#scaleTxt').textContent = dev.w + '×' + dev.h + ' · ' + Math.round(scale * 100) + '%';
    drawOverlay();
  };
  $('#device').addEventListener('change', function () {
    var v = this.value; $('#customSize').hidden = v !== 'custom';
    if (v !== 'custom') { var p = v.split('x'); dev = { w: +p[0], h: +p[1] }; $('#cw').value = dev.w; $('#ch').value = dev.h; }
    layoutFrame();
  });
  var customSize = function () { var w = parseInt($('#cw').value, 10), h = parseInt($('#ch').value, 10); if (w >= 320 && h >= 320) { dev = { w: w, h: h }; layoutFrame(); } };
  $('#cw').addEventListener('input', customSize); $('#ch').addEventListener('input', customSize);
  $('#fit').addEventListener('change', layoutFrame);
  addEventListener('resize', layoutFrame);

  var setPlaying = function (v) {
    playing = v; var b = $('#play'); b.textContent = v ? '⏸ Pausar' : '▶ Retomar'; b.setAttribute('aria-pressed', String(v));
    if (iframe.contentWindow) iframe.contentWindow.postMessage({ type: 'h3-play', playing: v }, '*');
  };
  $('#play').addEventListener('click', function () { setPlaying(!playing); });

  /* ---------- mensagens do hero ---------- */
  addEventListener('message', function (e) {
    if (e.source !== iframe.contentWindow || !e.data) return;
    if (e.data.type === 'h3-ready') { send(); setPlaying(playing); }
    else if (e.data.type === 'h3-state') { state = e.data; drawOverlay(); }
  });

  /* ---------- exportar / importar / guardar ---------- */
  var json = function () { return JSON.stringify(cfg, null, 2); };
  $('#copy').addEventListener('click', function () { navigator.clipboard.writeText(json()).then(function () { toast('JSON copiado', 'ok'); }, function () { toast('Não foi possível copiar (permissão do browser)', 'err'); }); });
  $('#download').addEventListener('click', function () {
    var a = el('a', { href: URL.createObjectURL(new Blob([json()], { type: 'application/json' })), download: 'config.json' }); document.body.appendChild(a); a.click(); a.remove(); toast('config.json descarregado: copie-o para ' + BASE, 'ok');
  });
  $('#import').addEventListener('click', function () { $('#file').click(); });
  $('#file').addEventListener('change', function () {
    var f = this.files[0]; if (!f) return; var r = new FileReader();
    r.onload = function () { try { var j = JSON.parse(r.result); if (j.version !== 1 || (IS4 ? !j.hand : !Array.isArray(j.coins))) throw new Error('formato inesperado'); load(j); markDirty(true); toast('Configuração importada', 'ok'); } catch (err) { toast('Ficheiro inválido: ' + err.message, 'err'); } };
    r.readAsText(f); this.value = '';
  });
  $('#save').addEventListener('click', function () {
    fetch('/__save/hero' + HERO + '-config', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: json() })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (x) { if (x.ok && x.j.ok) { saved = clone(cfg); markDirty(false); toast('Guardado em ' + x.j.path + ' (' + x.j.bytes + ' bytes). A versão anterior ficou em config.prev.json', 'ok'); } else toast('Não guardou: ' + (x.j.error || 'erro'), 'err'); })
      .catch(function () { toast('Sem servidor de gravação: abra o editor por tools/dev-server.py ou use "Descarregar"', 'err'); });
  });
  var load = function (c) { cfg = ensureCk(clone(c)); history = []; hi = -1; fixSelection(); pushHistory(); renderAll(); send(); };
  $('#resetSaved').addEventListener('click', function () { if (saved && confirm('Voltar ao que está guardado no projecto?')) { load(saved); markDirty(false); toast('Reposto o guardado', 'ok'); } });
  $('#resetFactory').addEventListener('click', function () { if (factory && confirm('Voltar à configuração original? As alterações por guardar perdem-se.')) { load(factory); markDirty(true); toast('Reposta a configuração original', 'ok'); } });
  $('#undo').addEventListener('click', function () { restore(hi - 1); });
  $('#redo').addEventListener('click', function () { restore(hi + 1); });
  addEventListener('beforeunload', function (e) { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

  /* ---------- arranque ---------- */
  var getJson = function (u) { return fetch(u, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(u); return r.json(); }); };
  Promise.all([getJson(BASE + 'config.json'), getJson(BASE + 'config.default.json').catch(function () { return null; })]).then(function (res) {
    saved = clone(res[0]); factory = res[1] ? clone(res[1]) : clone(res[0]);
    var draft = null; try { draft = JSON.parse(localStorage.getItem(DRAFT) || 'null'); } catch (e) {}
    if (draft && draft.version === 1 && JSON.stringify(draft) !== JSON.stringify(saved)) { cfg = draft; markDirty(true); toast('Rascunho restaurado (ainda não guardado no projecto)'); }
    else cfg = clone(saved);
    ensureCk(cfg);
    sel = IS4 ? { kind: 'hand' } : cfg.coins.length ? { kind: 'coin', id: cfg.coins[0].id } : { kind: 'phone' };
    pushHistory(); renderAll(); layoutFrame(); send();
  }).catch(function () { toast('Não consegui ler ' + BASE + 'config.json: abra o editor por http://127.0.0.1:8765/hero3-editor.html', 'err'); });
})();
