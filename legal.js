/* ==========================================================================
   APEX DIGITAL SA — DEDICATED LEGAL & GOVERNANCE PAGE INTERACTIONS
   ========================================================================== */
(function () {
  'use strict';

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    var navLogo = document.getElementById('nav-logo-img');
    var footerLogo = document.getElementById('footer-logo-img');
    var favicon = document.getElementById('favicon');
    var themeIcon = document.getElementById('theme-icon');

    if (theme === 'light') {
      if (navLogo) navLogo.src = '../assets/images/logo-light-no-text.webp';
      if (footerLogo) footerLogo.src = '../assets/images/logo-light-no-text.webp';
      if (favicon) favicon.href = '../assets/images/logo-icon-black.webp';
      if (themeIcon) {
        themeIcon.innerHTML = '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>';
      }
    } else {
      if (navLogo) navLogo.src = '../assets/images/logo-dark-no-text.webp';
      if (footerLogo) footerLogo.src = '../assets/images/logo-dark-no-text.webp';
      if (favicon) favicon.href = '../assets/images/logo-icon-gold.webp';
      if (themeIcon) {
        themeIcon.innerHTML = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
      }
    }
  }

  function initThemeState() {
    var savedTheme = 'dark';
    try {
      savedTheme = localStorage.getItem('apex_theme') || 'dark';
    } catch (_) {
      savedTheme = 'dark';
    }
    setTheme(savedTheme);
  }

  function toggleTheme() {
    var currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    var nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    try {
      localStorage.setItem('apex_theme', nextTheme);
    } catch (_) {
      // Ignore storage write errors in restricted browsing modes
    }
  }

  window.toggleTheme = toggleTheme;

  function initScrollUI() {
    var navbar = document.getElementById('navbar');
    var progressBar = document.getElementById('scroll-progress');
    var ticking = false;

    function update() {
      var scrollY = window.scrollY || window.pageYOffset;
      if (navbar) {
        navbar.classList.toggle('scrolled', scrollY > 40);
      }
      if (progressBar) {
        var maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        var ratio = maxScroll > 0 ? Math.min(100, Math.max(0, (scrollY / maxScroll) * 100)) : 0;
        progressBar.style.width = ratio.toFixed(2) + '%';
      }
      ticking = false;
    }

    update();
    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });
  }

  function initMobileMenu() {
    var toggleBtn = document.getElementById('mobile-menu-toggle');
    var navContainer = document.querySelector('.nav-container');
    if (!toggleBtn || !navContainer) return;

    function closeMenu() {
      navContainer.classList.remove('mobile-open');
      toggleBtn.classList.remove('active');
      toggleBtn.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('menu-open');
    }

    toggleBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var isOpen = navContainer.classList.toggle('mobile-open');
      toggleBtn.classList.toggle('active', isOpen);
      toggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      document.body.classList.toggle('menu-open', isOpen);
    });

    navContainer.querySelectorAll('.nav-link, .nav-actions .btn-champagne').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('click', function (e) {
      if (navContainer.classList.contains('mobile-open') && !navContainer.contains(e.target)) {
        closeMenu();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navContainer.classList.contains('mobile-open')) {
        closeMenu();
        toggleBtn.focus();
      }
    });
  }

  function initTocScrollSpy() {
    var sections = Array.prototype.slice.call(document.querySelectorAll('.legal-section[id]'));
    var tocLinks = Array.prototype.slice.call(document.querySelectorAll('.legal-toc-link'));
    var mobileToc = document.querySelector('.legal-toc-mobile');

    if (mobileToc) {
      mobileToc.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
          mobileToc.removeAttribute('open');
        });
      });
    }

    if (!sections.length || !tocLinks.length) return;

    function setActive(id) {
      tocLinks.forEach(function (link) {
        var match = link.getAttribute('href') === '#' + id;
        link.classList.toggle('is-active', match);
        if (match) {
          link.setAttribute('aria-current', 'true');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    }

    setActive(sections[0].id);

    if (!('IntersectionObserver' in window)) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          setActive(entry.target.id);
        }
      });
    }, {
      rootMargin: '-20% 0px -65% 0px',
      threshold: 0
    });

    sections.forEach(function (section) {
      observer.observe(section);
    });
  }

  function initReveals() {
    var items = Array.prototype.slice.call(document.querySelectorAll('.legal-reveal'));
    if (!items.length) return;

    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '0px 0px -40px 0px',
      threshold: 0.05
    });

    items.forEach(function (el) {
      observer.observe(el);
    });
  }

  function initActions() {
    document.querySelectorAll('[data-print-policy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        window.print();
      });
    });

    document.querySelectorAll('[data-copy-email]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var email = btn.getAttribute('data-copy-email') || 'apexdigtl@gmail.com';
        var labelEl = btn.querySelector('.copy-label');
        var original = labelEl ? labelEl.textContent : btn.textContent;

        function showCopied() {
          if (labelEl) {
            labelEl.textContent = 'Email Copied';
            setTimeout(function () { labelEl.textContent = original; }, 2200);
          }
        }

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(email).then(showCopied).catch(function () {});
        }
      });
    });
  }

  function initCursor() {
    var dot = document.getElementById('cursor-dot');
    var outline = document.getElementById('cursor-outline');
    if (!dot || !outline) return;
    if (window.matchMedia('(pointer: coarse)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    var mouseX = -100;
    var mouseY = -100;
    var outlineX = -100;
    var outlineY = -100;

    window.addEventListener('mousemove', function (e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.transform = 'translate3d(' + mouseX + 'px, ' + mouseY + 'px, 0)';
    }, { passive: true });

    function animateOutline() {
      outlineX += (mouseX - outlineX) * 0.16;
      outlineY += (mouseY - outlineY) * 0.16;
      outline.style.transform = 'translate3d(' + outlineX + 'px, ' + outlineY + 'px, 0)';
      window.requestAnimationFrame(animateOutline);
    }

    window.requestAnimationFrame(animateOutline);
  }

  document.addEventListener('DOMContentLoaded', function () {
    initThemeState();
    initScrollUI();
    initMobileMenu();
    initTocScrollSpy();
    initReveals();
    initActions();
    initCursor();
  });
})();
