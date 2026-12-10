/* Secção "Integração em minutos": separadores de linguagem, copiar código e cartões seleccionáveis. */
(function () {
  'use strict';
  var root = document.getElementById('developers');
  if (!root) return;

  /* ---------- separadores (padrão WAI-ARIA tabs) ---------- */
  var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
  var panels = Array.prototype.slice.call(root.querySelectorAll('[role="tabpanel"]'));
  var select = function (tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
    });
    panels.forEach(function (p) { p.hidden = p.id !== tab.getAttribute('aria-controls'); });
    if (focus) tab.focus();
  };
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { select(t, false); });
    t.addEventListener('keydown', function (e) {
      var j = null;
      if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = tabs.length - 1;
      if (j !== null) { e.preventDefault(); select(tabs[j], true); }
    });
  });

  /* ---------- copiar o pedido do separador activo ---------- */
  var btn = root.querySelector('.term-copy');
  if (btn) {
    var label = btn.querySelector('span'), idle = label.textContent, timer = 0;
    var done = function (ok) {
      label.textContent = ok ? 'Copiado' : 'Seleccione e copie (Ctrl+C)';
      btn.classList.toggle('is-done', ok); clearTimeout(timer);
      timer = setTimeout(function () { label.textContent = idle; btn.classList.remove('is-done'); }, 2000);
    };
    btn.addEventListener('click', function () {
      var p = panels.filter(function (x) { return !x.hidden; })[0], code = p && p.querySelector('.term-req code');
      if (!code) return;
      var text = code.textContent;
      if (navigator.clipboard && window.isSecureContext !== false) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      else done(false);
    });
  }

  /* ---------- cartões seleccionáveis (um de cada vez; só visual) ---------- */
  var pillars = Array.prototype.slice.call(root.querySelectorAll('.dev-pillar'));
  pillars.forEach(function (p) {
    var pick = function () { pillars.forEach(function (o) { o.setAttribute('aria-pressed', String(o === p)); }); };
    p.addEventListener('click', pick);
    p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
  });
})();
