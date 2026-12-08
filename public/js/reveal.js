/* Scroll reveals, adapted from apex-library/components/motion for this site.
   Varied by element: rows stagger, photos clip, panels scale, inner-page text fades.
   GSAP in app.js already animates section titles, the Audit/Plug/Run cards and the work list, so those are left alone.
   Nothing hides unless this script runs, so no-JS and reduced-motion visitors see everything. */
(function () {
  'use strict';
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.webdriver) return;

  const GROUPS = [
    ['.hero-stats-strip .stat-item', 90],
    ['.leaks-intro > *', 90, 'left'],
    ['.leak-row', 80],
    ['.capabilities-grid > .capability-card', 80, 'scale'],
    ['.flagship-preview-viewport', 0, 'clip'],
    ['.tier-picker', 0, 'scale'],
    ['.leak-finder-form', 0],
    ['.faq-item', 50],
    ['.strategy-card', 0, 'scale'],
    ['.proof-more > *', 90],
    ['.page-hero .page-hero-copy > *', 90],
    ['.page-hero .page-hero-wf', 0, 'fade'],
    ['.prose > *', 0, 'fade'],
    ['.split-list > li', 80],
    ['.card-row > *', 80, 'scale'],
    ['.timeline-steps > li', 120, 'left'],
    ['.cta-band', 0, 'scale'],
    ['.footer-grid > div', 80],
  ];

  document.documentElement.classList.add('motion');

  const targets = new Set();
  GROUPS.forEach(([selector, step, dir]) => {
    document.querySelectorAll(selector).forEach((el) => {
      if (targets.has(el) || el.closest('.hero')) return;
      const siblings = [...el.parentElement.children].filter((c) => c.matches(selector));
      const index = Math.min(siblings.indexOf(el), 8);
      el.setAttribute('data-reveal', dir || '');
      el.style.setProperty('--reveal-delay', `${index * step}ms`);
      targets.add(el);
    });
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      io.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
  targets.forEach((el) => io.observe(el));

  // Anchor jumps and fast scrollbar drags can skip the observer: reveal anything already above the fold line.
  let ticking = false;
  const sweep = () => {
    ticking = false;
    const limit = innerHeight * 0.92;
    targets.forEach((el) => {
      if (!el.classList.contains('is-in') && el.getBoundingClientRect().top < limit) {
        el.classList.add('is-in');
        io.unobserve(el);
      }
    });
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(sweep); } }, { passive: true });
  addEventListener('load', sweep);
})();
