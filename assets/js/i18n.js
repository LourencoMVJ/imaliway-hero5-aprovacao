/* ═══════════════════════════════════════════════════
   IMALIWAY — motor de i18n (PT default / EN)
   Cada página define window.I18N_STRINGS = { pt:{...}, en:{...} }
   num <script> inline ANTES de incluir este ficheiro.

   Marcação suportada no HTML da página:
     data-i18n="chave"            → substitui textContent
     data-i18n-html="chave"       → substitui innerHTML (usar só quando necessário)
     data-i18n-attr="placeholder:chave1;title:chave2" → substitui atributos

   API pública: window.I18N.setLang('en' | 'pt'), .getLang(), .t(key)
   Dispara 'imaliway:langchange' no window sempre que a língua muda,
   para componentes com Shadow DOM (ex.: <site-header>) se sincronizarem.
═══════════════════════════════════════════════════ */
(function () {
  'use strict';
  var STORAGE_KEY = 'imaliway-lang';
  var SUPPORTED = ['pt', 'en'];

  function getStoredLang() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }

  function detectLang() {
    var stored = getStoredLang();
    return (stored && SUPPORTED.indexOf(stored) !== -1) ? stored : 'pt';
  }

  function dict(lang) {
    return (window.I18N_STRINGS && window.I18N_STRINGS[lang]) || {};
  }

  function applyTranslations(lang) {
    var d = dict(lang);

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (d[key] !== undefined) el.textContent = d[key];
    });

    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-html');
      if (d[key] !== undefined) el.innerHTML = d[key];
    });

    document.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var idx = pair.indexOf(':');
        if (idx === -1) return;
        var attr = pair.slice(0, idx).trim();
        var key = pair.slice(idx + 1).trim();
        if (d[key] !== undefined) el.setAttribute(attr, d[key]);
      });
    });
  }

  function setLang(lang) {
    if (SUPPORTED.indexOf(lang) === -1) return;
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('data-lang', lang);
    applyTranslations(lang);
    window.dispatchEvent(new CustomEvent('imaliway:langchange', { detail: { lang: lang } }));
  }

  window.I18N = {
    setLang: setLang,
    getLang: detectLang,
    t: function (key) { return dict(detectLang())[key]; },
    apply: applyTranslations
  };

  var boot = function () { setLang(detectLang()); };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
