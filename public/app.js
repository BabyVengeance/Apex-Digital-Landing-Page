/* ==========================================================================
   APEX DIGITAL SA — HIGH-LUXURY ARCHITECTURAL INTERACTIVE ENGINE
   Preloader, theme, navigation, cursor, hero reveal, forms and portfolio previews
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  initThemeState();
  initHeroKineticReveal();
  initCustomCursor();
  initScrollProgress();
  init3DTiltCards();
  initNavbarScroll();
  initMobileMenu();
  initScrollAnimations();
  initWorkPreviews();
  initEcosystemCanvas();
  initLeadForms();

  // Register service worker for offline edge caching (production HTTPS only)
  if ('serviceWorker' in navigator && window.location.protocol === 'https:') {
    window.addEventListener('load', () => {
      // Offline caching is an extra; the site works the same if registration fails.
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
  }
});

/* ==========================================================================
   1. CINEMATIC PRE-LOADER BOOT SEQUENCE & KINETIC HERO REVEAL
   ========================================================================== */
function initPreloader() {
  const loader = document.getElementById('cinematic-loader');
  if (!loader) return;
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const delay = prefersReduced ? 0 : 180;

  setTimeout(() => {
    loader.classList.add('loaded');
  }, delay);
}

function initHeroKineticReveal() {
  const heroTitle = document.getElementById('hero-title');
  if (!heroTitle) return;

  const inners = heroTitle.querySelectorAll('.hero-title-inner');
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const delay = prefersReduced ? 0 : 180;

  setTimeout(() => {
    if (typeof gsap !== 'undefined' && inners.length > 0 && !prefersReduced) {
      gsap.fromTo(inners,
        { y: "115%", opacity: 0 },
        { y: "0%", opacity: 1, stagger: 0.08, duration: 0.6, ease: "power4.out" }
      );
      gsap.fromTo("#hero-desc",
        { y: 15, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, ease: "power2.out", delay: 0.15 }
      );
    } else {
      heroTitle.classList.add('revealed');
      inners.forEach(el => { el.style.opacity = '1'; el.style.transform = 'none'; });
      const desc = document.getElementById('hero-desc');
      if (desc) desc.style.opacity = '1';
    }
  }, delay);
}

function initScrollAnimations() {
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);

    // Section Titles ScrollTrigger
    gsap.utils.toArray('.section-title').forEach(title => {
      gsap.fromTo(title,
        { y: 30, opacity: 0 },
        {
          scrollTrigger: {
            trigger: title,
            start: "top 85%",
          },
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: "power3.out"
        }
      );
    });

    // Agency Manifesto Pillars
    gsap.utils.toArray('.agency-pillar-card').forEach((card, idx) => {
      gsap.fromTo(card,
        { x: -20, opacity: 0 },
        {
          scrollTrigger: {
            trigger: card,
            start: "top 85%",
          },
          x: 0,
          opacity: 1,
          duration: 0.6,
          delay: idx * 0.1,
          ease: "power2.out"
        }
      );
    });

    // Selected Works Interactive Items
    gsap.utils.toArray('.work-list-item').forEach((item, idx) => {
      gsap.fromTo(item,
        { y: 20, opacity: 0 },
        {
          scrollTrigger: {
            trigger: item,
            start: "top 88%",
          },
          y: 0,
          opacity: 1,
          duration: 0.5,
          delay: idx * 0.08,
          ease: "power2.out"
        }
      );
    });
  }
}

/* ==========================================================================
   2. DYNAMIC LIGHT & DARK THEME ENGINE + FAVICON SYNC
   ========================================================================== */
function initThemeState() {
  const savedTheme = localStorage.getItem('apex_theme') || 'dark';
  setTheme(savedTheme);
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  setTheme(newTheme);
  localStorage.setItem('apex_theme', newTheme);
}

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const navLogo = document.getElementById('nav-logo-img');
  const footerLogo = document.getElementById('footer-logo-img');
  const favicon = document.getElementById('favicon');
  const themeIcon = document.getElementById('theme-icon');
  const centerBadgeLogo = document.querySelector('.center-badge-logo');

  if (theme === 'light') {
    if (navLogo) navLogo.src = '/assets/images/logo-light-no-text.webp';
    if (footerLogo) footerLogo.src = '/assets/images/logo-light-no-text.webp';
    if (favicon) favicon.href = '/assets/images/logo-icon-black.webp';
    if (centerBadgeLogo) centerBadgeLogo.src = '/assets/images/logo-light-no-text.webp';
    if (themeIcon) {
      themeIcon.innerHTML = `<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>`;
    }
  } else {
    if (navLogo) navLogo.src = '/assets/images/logo-dark-no-text.webp';
    if (footerLogo) footerLogo.src = '/assets/images/logo-dark-no-text.webp';
    if (favicon) favicon.href = '/assets/images/logo-icon-gold.webp';
    if (centerBadgeLogo) centerBadgeLogo.src = '/assets/images/logo-dark-no-text.webp';
    if (themeIcon) {
      themeIcon.innerHTML = `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>`;
    }
  }
}

function initNavbarScroll() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        if (window.scrollY > 40) {
          navbar.classList.add('scrolled');
        } else {
          navbar.classList.remove('scrolled');
        }
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

function initMobileMenu() {
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  const navContainer = document.querySelector('.nav-container');
  const navLinks = document.querySelectorAll('.nav-link, .nav-actions .btn-champagne, .nav-social-btn');

  if (!toggleBtn || !navContainer) return;

  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = navContainer.classList.toggle('mobile-open');
    toggleBtn.classList.toggle('active', isOpen);
    toggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    document.body.classList.toggle('menu-open', isOpen);
  });

  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navContainer.classList.remove('mobile-open');
      toggleBtn.classList.remove('active');
      toggleBtn.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('menu-open');
    });
  });

  document.addEventListener('click', (e) => {
    if (navContainer.classList.contains('mobile-open') && !navContainer.contains(e.target)) {
      navContainer.classList.remove('mobile-open');
      toggleBtn.classList.remove('active');
      toggleBtn.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('menu-open');
    }
  });
}

function initCustomCursor() {
  const dot = document.getElementById('cursor-dot');
  const outline = document.getElementById('cursor-outline');
  if (!dot || !outline) return;

  let mouseX = 0, mouseY = 0;
  let outlineX = 0, outlineY = 0;
  
  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    dot.style.left = `${mouseX}px`;
    dot.style.top = `${mouseY}px`;
  });
  
  function updateCursor() {
    const lerp = 0.15;
    let targetX = mouseX;
    let targetY = mouseY;
    
    // Proximity checking for magnetic buttons
    const activeHover = document.querySelector('.btn-champagne:hover, .btn-outline-luxury:hover, .theme-toggle-btn:hover, .faq-trigger:hover, .nav-link:hover');
    if (activeHover) {
      const rect = activeHover.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      
      // Pull outline center towards hover element center
      targetX = centerX + (mouseX - centerX) * 0.3;
      targetY = centerY + (mouseY - centerY) * 0.3;
      
      outline.style.width = `${rect.width + 12}px`;
      outline.style.height = `${rect.height + 12}px`;
      outline.style.borderRadius = getComputedStyle(activeHover).borderRadius || '4px';
      outline.style.borderColor = 'var(--champagne)';
    } else {
      outline.style.width = '32px';
      outline.style.height = '32px';
      outline.style.borderRadius = '50%';
      outline.style.borderColor = 'var(--border-champagne)';
    }
    
    outlineX += (targetX - outlineX) * lerp;
    outlineY += (targetY - outlineY) * lerp;
    
    outline.style.left = `${outlineX}px`;
    outline.style.top = `${outlineY}px`;
    
    requestAnimationFrame(updateCursor);
  }
  updateCursor();
}

/* ==========================================================================
   6. SCROLL PROGRESS INDICATOR
   ========================================================================== */
function initScrollProgress() {
  const progress = document.getElementById('scroll-progress');
  if (!progress) return;

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
        if (totalHeight > 0) {
          const currentProgress = (window.scrollY / totalHeight) * 100;
          progress.style.width = `${currentProgress}%`;
        }
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

/* ==========================================================================
   7. INTERACTIVE 3D TILT CARDS
   ========================================================================== */
function init3DTiltCards() {
  const cards = document.querySelectorAll('.capability-card, .impact-card');
  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -6;
      const rotateY = ((x - centerX) / centerX) * 6;

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)';
    });
  });
}

/* ==========================================================================
   10. MODAL CONTROLS & FORMSUBMIT MAIL SERVICE INTEGRATION
   ========================================================================== */
const FORMSUBMIT_ENDPOINT = 'https://formsubmit.co/ajax/3f8adf40568f4e569056df89472d0b74';

function setModalFormView(showConfirmation) {
  const formView = document.getElementById('modal-form-view');
  const confirmPanel = document.getElementById('modal-form-confirmation');
  const modalContent = document.querySelector('#modal .modal-content');
  if (formView) formView.hidden = Boolean(showConfirmation);
  if (confirmPanel) confirmPanel.hidden = !showConfirmation;
  if (modalContent) modalContent.scrollTop = 0;
}

function resetStatusBox(statusDiv) {
  if (!statusDiv) return;
  statusDiv.style.display = 'none';
  statusDiv.textContent = '';
}

function showStatusBox(statusDiv, tone, message) {
  if (!statusDiv) return;
  const styles = {
    info: {
      bg: 'rgba(212, 175, 55, 0.1)',
      color: '#dfc38a',
      border: '1px solid rgba(212, 175, 55, 0.3)',
    },
    error: {
      bg: 'rgba(220, 53, 69, 0.15)',
      color: '#e74c3c',
      border: '1px solid rgba(231, 76, 60, 0.4)',
    },
  };
  const palette = styles[tone] || styles.info;
  statusDiv.style.display = 'block';
  statusDiv.style.backgroundColor = palette.bg;
  statusDiv.style.color = palette.color;
  statusDiv.style.border = palette.border;
  statusDiv.textContent = message;
}

function openModal(opts) {
  const modal = document.getElementById('modal');
  if (!modal) return;
  const ctxInput = document.getElementById('modal-lf-context');
  const badge = document.getElementById('modal-lf-badge');
  const growth = document.getElementById('modal-growth');
  const statusDiv = document.getElementById('modal-form-status');
  setModalFormView(false);
  resetStatusBox(statusDiv);
  if (opts && opts.context) {
    if (ctxInput) ctxInput.value = opts.context;
    if (badge) {
      badge.textContent = opts.badge || opts.context;
      badge.hidden = false;
    }
    if (growth && opts.blocker) {
      const hasOption = [...growth.options].some((o) => o.value === opts.blocker);
      if (hasOption) growth.value = opts.blocker;
    }
  } else {
    if (ctxInput) ctxInput.value = '';
    if (badge) {
      badge.textContent = '';
      badge.hidden = true;
    }
  }
  modal.classList.add('active');
}

function closeModal() {
  const modal = document.getElementById('modal');
  if (modal) modal.classList.remove('active');
}

// Close modals when clicking backdrop or pressing Escape key
document.addEventListener('click', (e) => {
  const modal = document.getElementById('modal');
  if (modal && e.target === modal) {
    closeModal();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeModal();
  }
});

function showLeadConfirmation({ form, statusDiv, formContainer, confirmPanel, isModal, rawName }) {
  resetStatusBox(statusDiv);
  const firstName = (rawName || '').trim().split(/\s+/)[0] || '';
  const bodyEl = confirmPanel ? confirmPanel.querySelector('[data-confirmation-body]') : null;
  if (bodyEl) {
    bodyEl.textContent = firstName
      ? `Thank you, ${firstName}. We have your details and will get back to you as soon as we can with your free Growth Audit and website demo.`
      : 'Thank you for reaching out. We have your details and will get back to you as soon as we can with your free Growth Audit and website demo.';
  }

  form.reset();
  if (isModal) {
    const ctxDone = document.getElementById('modal-lf-context');
    const badgeDone = document.getElementById('modal-lf-badge');
    if (ctxDone) ctxDone.value = '';
    if (badgeDone) {
      badgeDone.textContent = '';
      badgeDone.hidden = true;
    }
    setModalFormView(true);
  } else {
    if (formContainer) formContainer.hidden = true;
    if (confirmPanel) {
      confirmPanel.hidden = false;
      confirmPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  if (confirmPanel) {
    const titleEl = confirmPanel.querySelector('.form-confirmation-title');
    if (titleEl) titleEl.focus({ preventScroll: true });
  }
}

async function submitLeadForm(e, { form, submitBtn, statusDiv, formContainer, confirmPanel, isModal }) {
  e.preventDefault();
  if (!form || form.dataset.submitting === 'true') return;

  const originalBtnText = submitBtn ? submitBtn.textContent : 'Send my request';
  const formData = new FormData(form);
  const rawName = String(formData.get('name') || '');

  // Honeypot guard (silent confirmation without network call if a bot mutates it)
  if (formData.get('_honey') || formData.get('_apex_honey')) {
    console.warn('Bot submission intercepted by honeypot.');
    showLeadConfirmation({ form, statusDiv, formContainer, confirmPanel, isModal, rawName });
    return;
  }

  // Affirmative POPIA consent verification
  const popiaConsent = form.querySelector('input[name="popia_consent"]');
  if (popiaConsent && !popiaConsent.checked) {
    showStatusBox(
      statusDiv,
      'error',
      'Please tick the privacy consent box before sending your request.'
    );
    if (statusDiv) statusDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    return;
  }

  form.dataset.submitting = 'true';
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';
  }
  showStatusBox(statusDiv, 'info', 'Sending your request to Apex Digital SA...');

  try {
    const payload = {};
    formData.forEach((value, key) => {
      if (key === '_honey' || key === '_apex_honey') return;
      payload[key] = typeof value === 'string' ? value.trim() : value;
    });
    payload.page_url = window.location.href;
    payload.form_source = isModal ? 'Site-wide audit modal' : 'Page contact/audit form';

    const response = await fetch(FORMSUBMIT_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json().catch(() => ({}));
    const isSuccess = response.ok && (result.success === 'true' || result.success === true);

    if (!isSuccess) {
      throw new Error(result.message || 'Submission failed');
    }

    showLeadConfirmation({ form, statusDiv, formContainer, confirmPanel, isModal, rawName });
  } catch (err) {
    console.error('FormSubmit Error:', err);
    showStatusBox(
      statusDiv,
      'error',
      'That did not go through. Please try again, or WhatsApp us on +27 69 522 4226 or email info@apexdigitalsa.com.'
    );
    if (statusDiv) statusDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } finally {
    delete form.dataset.submitting;
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = originalBtnText;
    }
  }
}

function getLeadFormConfig(kind) {
  if (kind === 'modal') {
    const form = document.getElementById('modal-form');
    return {
      form,
      submitBtn: document.getElementById('modal-submit-btn'),
      statusDiv: document.getElementById('modal-form-status'),
      formContainer: document.getElementById('modal-form-view'),
      confirmPanel: document.getElementById('modal-form-confirmation'),
      isModal: true,
    };
  }
  const form = document.getElementById('intake-form');
  return {
    form,
    submitBtn: document.getElementById('intake-submit-btn'),
    statusDiv: document.getElementById('intake-form-status'),
    formContainer: form,
    confirmPanel: document.getElementById('intake-form-confirmation'),
    isModal: false,
  };
}

function handleFormSubmit(e) {
  return submitLeadForm(e, getLeadFormConfig('intake'));
}

function handleModalSubmit(e) {
  return submitLeadForm(e, getLeadFormConfig('modal'));
}

function initLeadForms() {
  const intakeForm = document.getElementById('intake-form');
  if (intakeForm && !intakeForm.dataset.bound) {
    intakeForm.dataset.bound = 'true';
    intakeForm.addEventListener('submit', handleFormSubmit);
  }

  const modalForm = document.getElementById('modal-form');
  if (modalForm && !modalForm.dataset.bound) {
    modalForm.dataset.bound = 'true';
    modalForm.addEventListener('submit', handleModalSubmit);
  }

  const resetBtn = document.querySelector('[data-form-reset="intake"]');
  if (resetBtn && !resetBtn.dataset.bound) {
    resetBtn.dataset.bound = 'true';
    resetBtn.addEventListener('click', () => {
      const form = document.getElementById('intake-form');
      const confirmPanel = document.getElementById('intake-form-confirmation');
      const statusDiv = document.getElementById('intake-form-status');
      const nameInput = document.getElementById('intake-name');
      if (confirmPanel) confirmPanel.hidden = true;
      if (form) form.hidden = false;
      resetStatusBox(statusDiv);
      if (nameInput) nameInput.focus();
    });
  }

  const doneBtn = document.querySelector('[data-modal-done]');
  if (doneBtn && !doneBtn.dataset.bound) {
    doneBtn.dataset.bound = 'true';
    doneBtn.addEventListener('click', () => closeModal());
  }
}

/* ==========================================================================
   13. PORTFOLIO FLOATING MEDIA HOVER PREVIEWS (SPRING LERP PHYSICS)
   ========================================================================== */
function initWorkPreviews() {
  const preview = document.getElementById('portfolio-hover-preview');
  const img = document.getElementById('hover-preview-img');
  const items = document.querySelectorAll('.work-list-item, .flagship-btn[data-preview]');
  if (!preview || !img || items.length === 0) return;
  
  // Strictly allow previews only on desktop with fine mouse pointer
  const isDesktop = () => window.innerWidth > 1024 && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  
  let targetX = 0, targetY = 0;
  let currentX = 0, currentY = 0;
  let isHovered = false;
  let hasInitPos = false;
  
  window.addEventListener('mousemove', (e) => {
    if (!isDesktop()) return;
    targetX = e.clientX;
    targetY = e.clientY;
    if (!hasInitPos) {
      currentX = targetX;
      currentY = targetY;
      hasInitPos = true;
    }
  });
  
  function tick() {
    if (isHovered && isDesktop()) {
      const lerpFactor = 0.18;
      currentX += (targetX - currentX) * lerpFactor;
      currentY += (targetY - currentY) * lerpFactor;
      
      const previewWidth = 340;
      const previewHeight = 191;
      const offset = 24;
      
      let left = currentX + offset;
      let top = currentY + offset;
      
      // Smart viewport boundary detection: flip if overflowing screen
      if (left + previewWidth > window.innerWidth - 20) {
        left = currentX - previewWidth - offset;
      }
      if (top + previewHeight > window.innerHeight - 20) {
        top = currentY - previewHeight - offset;
      }
      
      // Prevent offscreen negative bounds
      if (left < 16) left = 16;
      if (top < 16) top = 16;
      
      preview.style.left = `${left}px`;
      preview.style.top = `${top}px`;
    } else if (!isDesktop() && preview.classList.contains('active')) {
      preview.classList.remove('active');
      isHovered = false;
    }
    requestAnimationFrame(tick);
  }
  tick();
  
  items.forEach(item => {
    const previewSrc = item.getAttribute('data-preview');
    if (!previewSrc) return;
    
    // Preload image for instantaneous zero-latency preview on desktop
    if (isDesktop()) {
      const preloadImg = new Image();
      preloadImg.src = previewSrc;
    }
    
    item.addEventListener('mouseenter', (e) => {
      if (!isDesktop()) return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!isHovered || !hasInitPos) {
        currentX = targetX;
        currentY = targetY;
        hasInitPos = true;
      }
      
      img.src = previewSrc;
      preview.classList.add('active');
      isHovered = true;
    });
    
    item.addEventListener('mousemove', (e) => {
      if (!isDesktop()) return;
      targetX = e.clientX;
      targetY = e.clientY;
    });
    
    item.addEventListener('mouseleave', () => {
      if (!isDesktop()) return;
      preview.classList.remove('active');
      isHovered = false;
    });
  });

  window.addEventListener('resize', () => {
    if (!isDesktop() && preview.classList.contains('active')) {
      preview.classList.remove('active');
      isHovered = false;
    }
  });
}

/* ==========================================================================
   15. HIGH-CONVERTING FAQ ACCORDION TRIGGER
   ========================================================================== */
window.toggleFaq = function(e) {
  const trigger = e.currentTarget;
  const item = trigger.closest('.faq-item');
  if (!item) return;
  
  const isActive = item.classList.contains('active');
  
  // Close all other items and reset aria-expanded
  document.querySelectorAll('.faq-item').forEach(i => {
    i.classList.remove('active');
    const btn = i.querySelector('.faq-trigger');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  });
  
  if (!isActive) {
    item.classList.add('active');
    trigger.setAttribute('aria-expanded', 'true');
  } else {
    trigger.setAttribute('aria-expanded', 'false');
  }
};

/* ==========================================================================
   16. INTERACTIVE ECOSYSTEM NODE NETWORK CANVAS ENGINE
   ========================================================================== */
function initEcosystemCanvas() {
  const container = document.getElementById('ecosystem-canvas-card');
  const canvas = document.getElementById('ecosystem-canvas');
  if (!container || !canvas) return;

  const ctx = canvas.getContext('2d');
  let width, height, centerX, centerY;
  let mouseX = 0, mouseY = 0;
  let isHovered = false;

  const tagTL = document.getElementById('node-tag-tl');
  const tagTR = document.getElementById('node-tag-tr');
  const tagBL = document.getElementById('node-tag-bl');
  const tagBR = document.getElementById('node-tag-br');

  function resize() {
    width = canvas.width = container.clientWidth;
    height = canvas.height = container.clientHeight;
    centerX = width / 2;
    centerY = height / 2;
  }
  resize();
  window.addEventListener('resize', resize);

  container.addEventListener('mousemove', (e) => {
    const rect = container.getBoundingClientRect();
    mouseX = e.clientX - rect.left - centerX;
    mouseY = e.clientY - rect.top - centerY;
    isHovered = true;
  });

  container.addEventListener('mouseleave', () => {
    isHovered = false;
  });

  // Calculate 4 Aspect Target Anchor Coordinates relative to canvas
  function getTagCenter(el, fallbackX, fallbackY) {
    if (!el) return { x: fallbackX, y: fallbackY };
    const rect = el.getBoundingClientRect();
    const cRect = container.getBoundingClientRect();
    return {
      x: rect.left + rect.width / 2 - cRect.left,
      y: rect.top + rect.height / 2 - cRect.top
    };
  }

  // Energy Photons Traveling along 4 Fixed Aspect Beams
  const photonCountPerBeam = 3;
  const beamPhotons = [0, 1, 2, 3].map(() => {
    const arr = [];
    for (let p = 0; p < photonCountPerBeam; p++) {
      arr.push({
        progress: (p / photonCountPerBeam) + Math.random() * 0.2,
        speed: 0.003 + Math.random() * 0.003,
        pulse: Math.random() * Math.PI * 2
      });
    }
    return arr;
  });

  // Orbiting Grid Web Particles
  const nodeCount = 28;
  const orbitNodes = [];
  for (let i = 0; i < nodeCount; i++) {
    const angle = (Math.PI * 2 / nodeCount) * i + (Math.random() * 0.4);
    const distance = 60 + Math.random() * (Math.min(width, height) * 0.36);
    orbitNodes.push({
      angle: angle,
      distance: distance,
      radius: 1.5 + Math.random() * 2,
      speed: (0.0015 + Math.random() * 0.003) * (i % 2 === 0 ? 1 : -1),
      pulse: Math.random() * Math.PI * 2
    });
  }

  function render() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';

    // Dynamic theme colors
    const bgFill = isLight ? '#FFFFFF' : '#000000';
    const ringStroke = isLight ? 'rgba(184, 146, 85, ' : 'rgba(223, 195, 138, ';
    const beamPrimary = isLight ? 'rgba(184, 146, 85, 0.65)' : 'rgba(223, 195, 138, 0.45)';
    const photonFill = isLight ? '#6D5422' : '#FFF2D4';
    const shadowColor = isLight ? '#b89655' : '#dfc38a';

    // Canvas background clearing
    ctx.fillStyle = bgFill;
    ctx.fillRect(0, 0, width, height);

    // Mouse parallax offsets
    const targetOffsetX = isHovered ? mouseX * 0.08 : 0;
    const targetOffsetY = isHovered ? mouseY * 0.08 : 0;

    const currentCenterX = centerX + targetOffsetX * 0.2;
    const currentCenterY = centerY + targetOffsetY * 0.2;

    // Get live positions of 4 Aspect Tags
    const aspectTargets = [
      getTagCenter(tagTL, width * 0.2, height * 0.2),
      getTagCenter(tagTR, width * 0.8, height * 0.2),
      getTagCenter(tagBL, width * 0.2, height * 0.8),
      getTagCenter(tagBR, width * 0.8, height * 0.8)
    ];

    const time = Date.now() * 0.002;

    // 1. Draw Central Concentric Pulse Aura Rings
    for (let r = 1; r <= 3; r++) {
      const ringRadius = 54 + r * 26 + Math.sin(time + r) * 4;
      ctx.beginPath();
      ctx.arc(currentCenterX, currentCenterY, ringRadius, 0, Math.PI * 2);
      ctx.strokeStyle = `${ringStroke}${0.1 / r})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // 2. Draw Permanent Golden Beams & Traveling Energy Photons to the 4 Fixed Aspects
    const photonCoords = [];

    aspectTargets.forEach((target, bIdx) => {
      // Permanent Primary Connection Vector
      ctx.beginPath();
      ctx.moveTo(currentCenterX, currentCenterY);
      ctx.lineTo(target.x, target.y);
      ctx.strokeStyle = beamPrimary;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Pulsing outer aura line
      ctx.beginPath();
      ctx.moveTo(currentCenterX, currentCenterY);
      ctx.lineTo(target.x, target.y);
      ctx.strokeStyle = isLight ? `rgba(184, 146, 85, ${0.2 + Math.sin(time * 2 + bIdx) * 0.1})` : `rgba(223, 195, 138, ${0.15 + Math.sin(time * 2 + bIdx) * 0.08})`;
      ctx.lineWidth = 3.5;
      ctx.stroke();

      // Animate Traveling Energy Photons Along Vector
      beamPhotons[bIdx].forEach(photon => {
        photon.progress += photon.speed;
        if (photon.progress > 1) photon.progress = 0;
        photon.pulse += 0.04;

        const px = currentCenterX + (target.x - currentCenterX) * photon.progress;
        const py = currentCenterY + (target.y - currentCenterY) * photon.progress;
        photonCoords.push({ x: px, y: py });

        // Draw Photon Energy Bead
        ctx.beginPath();
        ctx.arc(px, py, 3 + Math.sin(photon.pulse) * 1.2, 0, Math.PI * 2);
        ctx.fillStyle = photonFill;
        ctx.shadowBlur = 10;
        ctx.shadowColor = shadowColor;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // Target Anchor Node Pulse Dot at the fixed aspect tag end
      ctx.beginPath();
      ctx.arc(target.x, target.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = shadowColor;
      ctx.shadowBlur = 8;
      ctx.shadowColor = shadowColor;
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    // 3. Update & Draw Morphing Inter-Node Grid Webs
    orbitNodes.forEach((node, idx) => {
      node.angle += node.speed;
      node.pulse += 0.025;

      const currentDist = node.distance + Math.sin(node.pulse) * 4;
      const nx = currentCenterX + Math.cos(node.angle) * currentDist;
      const ny = currentCenterY + Math.sin(node.angle) * currentDist;

      // Connect morphing nodes to neighboring traveling photons
      photonCoords.forEach(p => {
        const pd = Math.hypot(nx - p.x, ny - p.y);
        if (pd < 75) {
          ctx.beginPath();
          ctx.moveTo(nx, ny);
          ctx.lineTo(p.x, p.y);
          ctx.strokeStyle = `rgba(223, 195, 138, ${0.25 * (1 - pd / 75)})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      });

      // Orbiting Node Dot
      ctx.beginPath();
      ctx.arc(nx, ny, node.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(244, 226, 187, ${0.4 + Math.sin(node.pulse) * 0.3})`;
      ctx.fill();
    });

    requestAnimationFrame(render);
  }
  render();
}

/* ==========================================================================
   MOBILE 1-TAP MARKET LEAK DIAGNOSTIC HANDLER
   ========================================================================== */
const mobileDiagnosticData = {
  b2b: {
    monthly: 'R 125,000 / mo',
    annual: 'R 1,500,000 / yr',
    lossTitle: 'Estimated Monthly Revenue Lost to Competitors',
    desc: 'When companies look for suppliers or services, they search online first. Without a professional website that shows up at the top, high-paying clients go straight to your competitors.',
    citation: 'Gartner research shows 74% of business buyers research online before reaching out, and 81% judge your credibility by your website.'
  },
  trade: {
    monthly: 'R 45,000 / mo',
    annual: 'R 540,000 / yr',
    lossTitle: 'Estimated Monthly Revenue Lost to Competitors',
    desc: 'When people need local services fast, they call the top 3 results on Google. If you don\'t have a fast mobile site, those phone calls and bookings go directly to competitors.',
    citation: 'Google data shows 76% of people searching on mobile contact a business the same day, with top Google spots getting 70% of calls.'
  },
  retail: {
    monthly: 'R 85,000 / mo',
    annual: 'R 1,020,000 / yr',
    lossTitle: 'Estimated Monthly Sales Lost to Competitors',
    desc: 'Over half of mobile shoppers leave if a website takes more than 3 seconds to load. A fast, easy-to-use online store with PayFast & Yoco turns visitors into paying customers.',
    citation: 'Google studies confirm 53% of mobile shoppers leave slow websites, while fast checkouts directly increase orders.'
  }
};

function selectMobileSector(sectorKey, btnEl) {
  const data = mobileDiagnosticData[sectorKey];
  if (!data) return;

  const allBtns = document.querySelectorAll('.diag-sector-btn');
  allBtns.forEach(b => b.classList.remove('active'));
  if (btnEl) {
    btnEl.classList.add('active');
  }

  const lossEl = document.getElementById('mobile-loss-val');
  const annualEl = document.getElementById('mobile-annual-val');
  const descEl = document.getElementById('mobile-loss-desc');
  const titleEl = document.getElementById('mobile-loss-title');
  const citEl = document.getElementById('mobile-citation-text');

  if (lossEl) lossEl.textContent = data.monthly;
  if (annualEl) annualEl.textContent = data.annual;
  if (descEl) descEl.textContent = data.desc;
  if (titleEl) titleEl.textContent = data.lossTitle;
  if (citEl && data.citation) citEl.textContent = data.citation;
}



