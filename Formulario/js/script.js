/**
 * Paytek — app.js (página de Pedido de Acesso)
 * Módulos: scroll reveal · formulário de pedido de acesso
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
   FORMULÁRIO DE PEDIDO DE ACESSO
══════════════════════════════════════════════════════════════ */
(function initAccessForm() {
    const form   = document.getElementById('access-form');
    const submit = document.getElementById('form-submit');
    if (!form) return;

    /* Campo condicional: "Outros" no Ramo de actividade (radio — selecção única) */
    const ramoGroupEl   = document.getElementById('af-ramo-group');
    const outrosCheckbox = document.getElementById('af-ramo-outros');
    const outrosWrap     = document.getElementById('af-ramo-outros-wrap');
    const outrosInput    = document.getElementById('af-ramo-outros-text');

    if (ramoGroupEl && outrosCheckbox && outrosWrap && outrosInput) {
        const syncOutros = () => {
            outrosWrap.hidden = !outrosCheckbox.checked;
            if (!outrosCheckbox.checked) {
                outrosInput.value = '';
                outrosInput.style.borderColor = '';
            }
        };
        /* Delegado no grupo: qualquer rádio "ramo" pode desmarcar "Outros" */
        ramoGroupEl.addEventListener('change', syncOutros);
        form.addEventListener('reset', () => setTimeout(syncOutros, 0));
    }

    /* ── Envio real para o backend (Formulario/enviar.php) ── */
    const status = document.getElementById('form-status');
    const submitLabel = submit.querySelector('[data-i18n="submitBtn"]');
    let sending = false;

    const t = key => (window.I18N && window.I18N.t(key)) || '';
    const lang = () => (window.I18N && window.I18N.getLang()) || 'pt';

    const modal = document.getElementById('docs-modal');
    const docsStatus = document.getElementById('docs-status');
    const docsConfirm = document.getElementById('docs-confirm');
    const docsCancel = document.getElementById('docs-cancel');
    const docsConfirmLabel = docsConfirm ? docsConfirm.querySelector('span') : null;
    const DOC_FIELDS = ['docConstituicao', 'docCertidao', 'docNuit', 'docIdentificacao'];
    const MAX_DOC_BYTES = 3 * 1024 * 1024;

    function showStatus(key, isError, el = status) {
        if (!el) return;
        el.textContent = t(key);
        el.className = 'cform-status ' + (isError ? 'cform-status--error' : 'cform-status--ok');
        el.hidden = false;
    }

    function openModal() {
        if (docsStatus) docsStatus.hidden = true;
        if (typeof modal.showModal === 'function') modal.showModal();
        else modal.setAttribute('open', '');
    }

    function closeModal() {
        if (typeof modal.close === 'function') modal.close();
        else modal.removeAttribute('open');
    }

    /* Devolve a chave de erro do primeiro problema nos documentos, ou '' se tudo ok */
    function validateDocs() {
        let errKey = '';
        DOC_FIELDS.forEach(name => {
            const input = form.elements[name];
            input.style.borderColor = '';
            const file = input.files && input.files[0];
            let bad = '';
            if (!file) bad = 'errDocs';
            else if (!/\.(pdf|jpe?g|png)$/i.test(file.name)) bad = 'errDocType';
            else if (file.size > MAX_DOC_BYTES) bad = 'errDocSize';
            if (bad) {
                input.style.borderColor = '#ef4444';
                errKey = errKey || bad;
            }
        });
        return errKey;
    }

    function setBusy(busy, labelKey) {
        sending = busy;
        submit.disabled = busy;
        if (submitLabel) submitLabel.textContent = t(labelKey);
        if (docsConfirm) docsConfirm.disabled = busy;
        if (docsCancel) docsCancel.disabled = busy;
        if (docsConfirmLabel) docsConfirmLabel.textContent = t(busy ? labelKey : 'docsConfirm');
    }

    function captchaToken() {
        return window.hcaptcha && hcaptcha.getResponse ? hcaptcha.getResponse() : '';
    }

    /* O token do hCaptcha só serve uma vez: depois de cada tentativa pede-se de novo. */
    function resetCaptcha() {
        if (window.hcaptcha && hcaptcha.reset) hcaptcha.reset();
    }

    function collectPayload() {
        const data = new FormData(form);
        data.set('consent', document.getElementById('af-consent').checked ? 'true' : 'false');
        data.set('lang', lang());
        return data;
    }

    function markServerErrors(fields) {
        Object.keys(fields || {}).forEach(name => {
            const el = form.elements[name];
            if (el && el.style) el.style.borderColor = '#ef4444';
        });
    }

    async function sendRequest() {
        if (sending) return;
        setBusy(true, 'submitSending');
        if (status) status.hidden = true;
        if (docsStatus) docsStatus.hidden = true;

        try {
            const res = await fetch('enviar.php', {
                method: 'POST',
                body: collectPayload()
            });
            const body = await res.json().catch(() => ({}));
            resetCaptcha();

            if (res.ok && body.ok) {
                closeModal();
                setBusy(true, 'submitSent');
                submit.style.background = '#6DC135';
                showStatus('okMsg', false);
                setTimeout(() => {
                    submit.style.background = '';
                    form.reset();
                    setBusy(false, 'submitBtn');
                }, 3500);
                return;
            }

            const fields = body.fields || {};
            if (res.status === 422) markServerErrors(fields);
            const keys = Object.keys(fields);
            const onlyDocs = keys.length > 0 && keys.every(k => DOC_FIELDS.includes(k));
            const errKey = res.status === 422 ? (onlyDocs ? 'errDocs' : 'errValidation')
                : res.status === 413 ? 'errDocSize'
                : res.status === 403 ? 'errCaptcha'
                : res.status === 429 ? 'errRate' : 'errSend';
            /* Erros nos campos do formulário: fecha o modal para os mostrar; os restantes ficam no modal */
            if ((res.status === 422 && !onlyDocs) || res.status === 403) {
                closeModal();
                showStatus(errKey, true);
            } else {
                showStatus(errKey, true, docsStatus);
            }
        } catch (err) {
            resetCaptcha();
            showStatus('errNetwork', true, docsStatus);
        }
        setBusy(false, 'submitBtn');
    }

    form.addEventListener('submit', e => {
        e.preventDefault();

        /* Validação básica: campos de texto/select obrigatórios */
        const fields = form.querySelectorAll('input[required], select[required], textarea[required]');
        let valid = true;
        fields.forEach(f => {
            f.style.borderColor = '';
            if (!f.value.trim()) {
                f.style.borderColor = '#ef4444';
                valid = false;
            }
        });

        /* Validação do grupo "Ramo de actividade" — pelo menos uma opção */
        const ramoGroup = document.getElementById('af-ramo-group');
        if (ramoGroup) {
            const ramoChecked = ramoGroup.querySelectorAll('input[name="ramo"]:checked').length > 0;
            ramoGroup.style.borderColor = ramoChecked ? '' : '#ef4444';
            if (!ramoChecked) valid = false;
        }

        /* Validação do campo condicional "Outros" */
        if (outrosCheckbox && outrosCheckbox.checked && outrosInput) {
            outrosInput.style.borderColor = '';
            if (!outrosInput.value.trim()) {
                outrosInput.style.borderColor = '#ef4444';
                valid = false;
            }
        }

        /* Validação da checkbox de termos */
        const consent = document.getElementById('af-consent');
        const consentLabel = document.querySelector('.cform-consent label');
        if (consent) {
            consentLabel.style.color = '';
            if (!consent.checked) {
                consentLabel.style.color = '#ef4444';
                valid = false;
            }
        }

        if (!valid) return;

        if (!captchaToken()) {
            showStatus('errCaptcha', true);
            return;
        }

        /* Dados ok: pede os documentos num modal; o envio sai de lá */
        openModal();
    });

    if (docsConfirm) {
        docsConfirm.addEventListener('click', () => {
            const errKey = validateDocs();
            if (errKey) {
                showStatus(errKey, true, docsStatus);
                return;
            }
            sendRequest();
        });
    }
    if (docsCancel) docsCancel.addEventListener('click', closeModal);
})();