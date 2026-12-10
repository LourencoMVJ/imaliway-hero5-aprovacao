/**
 * IMaliWay — legal.js
 * Módulos: tema dark/light · menu mobile · scroll reveal ·
 *          TOC activo · cookie banner · ano do footer
 */

/* ══════════════════════════════════════════════════════════════
   TEMA — fixo em dark
   O <site-header> força data-theme="light" no <html> quando o seu
   script (defer) liga, depois deste script correr — por isso o tema
   é reafirmado no DOMContentLoaded, que ocorre depois dos scripts
   defer terem terminado.
══════════════════════════════════════════════════════════════ */
(function initTheme() {
    document.documentElement.setAttribute('data-theme', 'dark');
    document.addEventListener('DOMContentLoaded', () => {
        document.documentElement.setAttribute('data-theme', 'dark');
    });
})();


/* ══════════════════════════════════════════════════════════════
   MENU MOBILE
══════════════════════════════════════════════════════════════ */
(function initMobileMenu() {
    const hamburger = document.getElementById('hamburger');
    const navLinks   = document.getElementById('nav-links');
    if (!hamburger || !navLinks) return;

    hamburger.addEventListener('click', () => {
        const isOpen = navLinks.classList.toggle('open');
        hamburger.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', () => {
            navLinks.classList.remove('open');
            hamburger.setAttribute('aria-expanded', 'false');
        });
    });
})();


/* ══════════════════════════════════════════════════════════════
   SCROLL REVEAL — Intersection Observer (bidireccional)
══════════════════════════════════════════════════════════════ */
(function initReveal() {
    const elements = document.querySelectorAll('.reveal');
    if (!elements.length) return;

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            entry.target.classList.toggle('visible', entry.isIntersecting);
        });
    }, { rootMargin: '-6% 0px -6% 0px', threshold: 0.05 });

    elements.forEach(el => observer.observe(el));
})();


/* ══════════════════════════════════════════════════════════════
   TOC LATERAL — destaca a secção activa ao fazer scroll
══════════════════════════════════════════════════════════════ */
(function initTocHighlight() {
    const tocLinks = document.querySelectorAll('.legal-toc a');
    const headings = document.querySelectorAll('.legal-prose h2[id]');
    if (!tocLinks.length || !headings.length) return;

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const id = entry.target.getAttribute('id');
            tocLinks.forEach(a => {
                a.classList.toggle('active', a.getAttribute('href') === '#' + id);
            });
        });
    }, { rootMargin: '-20% 0px -70% 0px', threshold: 0 });

    headings.forEach(h => observer.observe(h));
})();


/* ══════════════════════════════════════════════════════════════
   COOKIE BANNER
══════════════════════════════════════════════════════════════ */
(function initCookieBanner() {
    const KEY = 'imaliway-cookies';
    const banner = document.getElementById('cookie-banner');
    if (!banner) return;

    const consent = localStorage.getItem(KEY);
    if (!consent) {
        setTimeout(() => banner.classList.add('visible'), 600);
    }

    const accept = document.getElementById('cookie-accept');
    const reject = document.getElementById('cookie-reject');

    if (accept) accept.addEventListener('click', () => {
        localStorage.setItem(KEY, 'accepted');
        banner.classList.remove('visible');
    });
    if (reject) reject.addEventListener('click', () => {
        localStorage.setItem(KEY, 'rejected');
        banner.classList.remove('visible');
    });
})();


/* ══════════════════════════════════════════════════════════════
   ANO DO FOOTER
══════════════════════════════════════════════════════════════ */
(function initYear() {
    const el = document.getElementById('year');
    if (el) el.textContent = new Date().getFullYear();
})();
