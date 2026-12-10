/**
 * Paytek — app.js (página de Contactos)
 * Módulos: scroll reveal · formulário de contacto
 */

/* ══════════════════════════════════════════════════════════════
   SCROLL REVEAL — Intersection Observer
══════════════════════════════════════════════════════════════ */
(function initReveal() {
    const elements = document.querySelectorAll('.reveal');
    if (!elements.length) return;

    /* Bidireccional: adiciona .visible ao entrar, remove ao sair */
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            entry.target.classList.toggle('visible', entry.isIntersecting);
        });
    }, { rootMargin: '-8% 0px -8% 0px', threshold: 0.05 });

    elements.forEach(el => observer.observe(el));
})();


/* ══════════════════════════════════════════════════════════════
   FORMULÁRIO DE CONTACTO
══════════════════════════════════════════════════════════════ */
(function initContactForm() {
    const form   = document.getElementById('contact-form');
    const submit = document.getElementById('form-submit');
    if (!form) return;

    const status = document.getElementById('form-status');
    const submitLabel = submit.querySelector('[data-i18n="submitBtn"]');
    let sending = false;

    const t = key => (window.I18N && window.I18N.t(key)) || '';
    const lang = () => (window.I18N && window.I18N.getLang()) || 'pt';

    function showStatus(key, isError) {
        status.textContent = t(key);
        status.className = 'cform-status ' + (isError ? 'cform-status--error' : 'cform-status--ok');
        status.hidden = false;
    }

    function captchaToken() {
        return window.hcaptcha && hcaptcha.getResponse ? hcaptcha.getResponse() : '';
    }

    /* O token do hCaptcha só serve uma vez: depois de cada tentativa pede-se de novo. */
    function resetCaptcha() {
        if (window.hcaptcha && hcaptcha.reset) hcaptcha.reset();
    }

    function setBusy(busy, labelKey) {
        sending = busy;
        submit.disabled = busy;
        if (submitLabel) submitLabel.textContent = t(labelKey);
    }

    async function sendMessage() {
        if (sending) return;
        setBusy(true, 'submitSending');
        status.hidden = true;

        const data = new FormData(form);
        data.set('lang', lang());

        try {
            const res = await fetch('enviar.php', { method: 'POST', body: data });
            const body = await res.json().catch(() => ({}));
            resetCaptcha();

            if (res.ok && body.ok) {
                showStatus('okMsg', false);
                form.reset();
                setBusy(false, 'submitBtn');
                return;
            }

            if (res.status === 422) {
                Object.keys(body.fields || {}).forEach(name => {
                    const el = form.elements[name];
                    if (el && el.style) el.style.borderColor = '#ef4444';
                });
            }
            showStatus(res.status === 422 ? 'errValidation' : res.status === 429 ? 'errRate' : res.status === 403 ? 'errCaptcha' : 'errSend', true);
        } catch (err) {
            resetCaptcha();
            showStatus('errNetwork', true);
        }
        setBusy(false, 'submitBtn');
    }

    form.addEventListener('submit', e => {
        e.preventDefault();

        /* Validação básica */
        const fields = form.querySelectorAll('[required]');
        let valid = true;
        fields.forEach(f => {
            f.style.borderColor = '';
            if (!f.value.trim()) {
                f.style.borderColor = '#ef4444';
                valid = false;
            }
        });
        if (!valid) return;

        if (!captchaToken()) {
            showStatus('errCaptcha', true);
            return;
        }

        sendMessage();
    });
})();
