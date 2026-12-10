/* Moeda 3D (Three.js r147, MIT): aro biselado, face com o logótipo em relevo, metal escuro com reflexos de estúdio.
   Coin3D.create(canvas, { logo, tint, live, still, tilt:[x,y,z] }) */
(function (global) {
  'use strict';
  var THREE = global.THREE;

  function loadImg(src) {
    return new Promise(function (res, rej) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = rej; i.src = src; });
  }

  /* logótipo (preto com alfa) -> máscara branca; devolve canvas */
  function mask(img, size, scale) {
    var c = document.createElement('canvas'); c.width = c.height = size; var g = c.getContext('2d');
    var w = size * scale, h = w * img.height / img.width;
    g.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
    g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, size, size);
    return c;
  }

  function faceTextures(img, tint, base) {
    var S = 1024, m = mask(img, S, .56);
    var bump = document.createElement('canvas'); bump.width = bump.height = S; var b = bump.getContext('2d');
    b.fillStyle = '#000'; b.fillRect(0, 0, S, S);
    b.filter = 'blur(3px)'; b.drawImage(m, 0, 0); b.filter = 'none';
    var map = document.createElement('canvas'); map.width = map.height = S; var c = map.getContext('2d');
    var gr = c.createRadialGradient(S * .38, S * .3, S * .05, S / 2, S / 2, S * .6);
    gr.addColorStop(0, '#343a48'); gr.addColorStop(1, base);
    c.fillStyle = gr; c.fillRect(0, 0, S, S);
    /* anel gravado fino */
    c.strokeStyle = 'rgba(255,255,255,.10)'; c.lineWidth = 6; c.beginPath(); c.arc(S / 2, S / 2, S * .44, 0, 7); c.stroke();
    var tinted = mask(img, S, .56), t = tinted.getContext('2d');
    t.globalCompositeOperation = 'source-in'; t.fillStyle = tint; t.fillRect(0, 0, S, S);
    c.globalAlpha = .85; c.drawImage(tinted, 0, 0); c.globalAlpha = 1;
    var T = function (cv) { var t = new THREE.CanvasTexture(cv); t.anisotropy = 8; return t; };
    var tm = T(map); tm.encoding = THREE.sRGBEncoding;
    return { map: tm, bump: T(bump) };
  }

  /* ambiente de estúdio procedural: caixa escura com painéis emissivos (um tingido com a cor da marca) */
  function envMap(renderer, tint) {
    var sc = new THREE.Scene();
    sc.add(new THREE.Mesh(new THREE.BoxGeometry(20, 20, 20), new THREE.MeshBasicMaterial({ color: 0x07090c, side: THREE.BackSide })));
    var panel = function (w, h, col, int, x, y, z) {
      var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(int), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); sc.add(m);
    };
    panel(9, 3, 0xffffff, 6, 0, 8, 2);          /* softbox topo */
    panel(12, 8, 0xcfd8e6, 2.6, 0, 1, 9);     /* softbox frontal (atrás da câmara): dá brilho suave à face */
    panel(2.4, 12, tint, 5, -8, 0, 2);          /* faixa lateral na cor da marca */
    panel(2.4, 12, 0xdfe8ff, 3.5, 8, 1, 3);     /* faixa fria */
    panel(10, 2, 0xffffff, 2.2, 0, -8, 4);      /* recorte inferior */
    var pm = new THREE.PMREMGenerator(renderer); var rt = pm.fromScene(sc, 0.02); pm.dispose();
    return rt.texture;
  }

  function coinMeshes(tex, R, T) {
    var rim = R * .1, inner = R - rim, h = T / 2, dip = .012;
    var pts = [[0, h - dip], [inner, h - dip], [inner, h], [R - .035, h], [R, h - .035], [R, -h + .035], [R - .035, -h], [inner, -h], [inner, -h + dip], [0, -h + dip]]
      .map(function (p) { return new THREE.Vector2(p[0], p[1]); });
    var rimMat = new THREE.MeshPhysicalMaterial({ color: 0x20242d, metalness: 1, roughness: .26, clearcoat: .6, clearcoatRoughness: .25 });
    var body = new THREE.Mesh(new THREE.LatheGeometry(pts, 96), rimMat);
    var faceMat = function () { return new THREE.MeshPhysicalMaterial({ map: tex.map, bumpMap: tex.bump, bumpScale: 2.6, metalness: .92, roughness: .3, clearcoat: .5, clearcoatRoughness: .3 }); };
    var disc = new THREE.CircleGeometry(inner - .004, 96); disc.rotateX(-Math.PI / 2);
    var top = new THREE.Mesh(disc, faceMat()); top.position.y = h - dip + .0015;
    var bot = new THREE.Mesh(disc.clone(), faceMat()); bot.rotation.x = Math.PI; bot.position.y = -h + dip - .0015;
    var g = new THREE.Group(); g.add(body, top, bot); g.rotation.x = Math.PI / 2; /* eixo para a câmara */
    var pivot = new THREE.Group(); pivot.add(g); return pivot;
  }

  async function create(canvas, o) {
    var img = await loadImg(o.logo);
    var W = o.size || canvas.clientWidth || 400, dpr = Math.min(global.devicePixelRatio || 1, o.still ? 2 : 2);
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, preserveDrawingBuffer: !!o.still });
    renderer.setPixelRatio(dpr); renderer.setSize(W, W, false);
    renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
    var scene = new THREE.Scene(); scene.environment = envMap(renderer, new THREE.Color(o.tint));
    var cam = new THREE.PerspectiveCamera(26, 1, .1, 50); cam.position.set(0, 0, 5.2);
    var coin = coinMeshes(faceTextures(img, o.tint, o.base || '#12151b'), 1, .22); scene.add(coin);
    var tilt = o.tilt || [-.32, .55, -.18], spin = 0, tx = 0, ty = 0;
    var draw = function () { coin.rotation.set(tilt[0] + ty, tilt[1] + spin + tx, tilt[2]); renderer.render(scene, cam); };
    draw();
    if (o.live) {
      var clock = new THREE.Clock(), paused = false, speed = .55, run = true;
      if (o.target) {
        o.target.addEventListener('pointermove', function (e) { var r = canvas.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - .5) * .5; ty = ((e.clientY - r.top) / r.height - .5) * .4; });
      }
      (function loop() { if (!run) return; var dt = Math.min(clock.getDelta(), .05); if (!paused) spin += dt * speed; draw(); requestAnimationFrame(loop); })();
      return { stop: function () { run = false; }, pause: function (v) { paused = v; }, draw: draw };
    }
    return { draw: draw };
  }

  global.Coin3D = { create: create };
})(window);
