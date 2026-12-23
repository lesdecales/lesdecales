/**
 * Les Décalés - JavaScript principal
 * Interactions : menu mobile, onglets d'action, animations au scroll
 */

(function() {
  'use strict';

  // ========================================
  // Utilitaires
  // ========================================
  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];

  const hasClass = (el, className) => el.classList.contains(className);
  const addClass = (el, className) => el.classList.add(className);
  const removeClass = (el, className) => el.classList.remove(className);
  const toggleClass = (el, className) => el.classList.toggle(className);

  // Détection préférence mouvement réduit
  const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ========================================
  // Menu Mobile
  // ========================================
  function initMobileMenu() {
    const toggle = $('.nav-toggle');
    const nav = $('.nav');
    const menu = $('#nav-menu');
    const links = $$('.nav-link', menu);

    if (!toggle || !nav || !menu) return;

    // Ouvrir/Fermer le menu
    function openMenu() {
      addClass(nav, 'open');
      toggle.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      // Focus sur le premier lien
      setTimeout(() => links[0]?.focus(), 100);
    }

    function closeMenu() {
      removeClass(nav, 'open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }

    function toggleMenu() {
      hasClass(nav, 'open') ? closeMenu() : openMenu();
    }

    // Événements
    toggle.addEventListener('click', toggleMenu);

    // Fermer au clic sur un lien
    links.forEach(link => {
      link.addEventListener('click', closeMenu);
    });

    // Fermer à l'échap
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && hasClass(nav, 'open')) {
        closeMenu();
        toggle.focus();
      }
    });

    // Fermer si clic en dehors
    document.addEventListener('click', (e) => {
      if (hasClass(nav, 'open') &&
          !nav.contains(e.target) &&
          !toggle.contains(e.target)) {
        closeMenu();
      }
    });

    // Gérer le resize
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (window.innerWidth > 768 && hasClass(nav, 'open')) {
          closeMenu();
        }
      }, 250);
    });
  }

  // ========================================
  // Onglets d'action (tabs)
  // ========================================
  function initActionTabs() {
    const tabsContainer = $('.action-tabs');
    if (!tabsContainer) return;

    const tabs = $$('.tab-btn', tabsContainer);
    const panels = $$('.tab-panel');

    if (!tabs.length || !panels.length) return;

    function activateTab(tab) {
      const targetId = tab.getAttribute('aria-controls');
      const targetPanel = $('#' + targetId);

      // Désactiver tous
      tabs.forEach(t => {
        removeClass(t, 'active');
        t.setAttribute('aria-selected', 'false');
      });
      panels.forEach(p => removeClass(p, 'active'));

      // Activer le sélectionné
      addClass(tab, 'active');
      tab.setAttribute('aria-selected', 'true');
      if (targetPanel) addClass(targetPanel, 'active');
    }

    // Clic sur onglet
    tabs.forEach(tab => {
      tab.addEventListener('click', () => activateTab(tab));

      // Navigation clavier
      tab.addEventListener('keydown', (e) => {
        let index = tabs.indexOf(tab);
        let newIndex = index;

        switch (e.key) {
          case 'ArrowRight':
            e.preventDefault();
            newIndex = (index + 1) % tabs.length;
            break;
          case 'ArrowLeft':
            e.preventDefault();
            newIndex = (index - 1 + tabs.length) % tabs.length;
            break;
          case 'Home':
            e.preventDefault();
            newIndex = 0;
            break;
          case 'End':
            e.preventDefault();
            newIndex = tabs.length - 1;
            break;
          default:
            return;
        }
        tabs[newIndex].focus();
        activateTab(tabs[newIndex]);
      });
    });
  }

  // ========================================
  // Animations au scroll (IntersectionObserver)
  // ========================================
  function initScrollAnimations() {
    if (prefersReducedMotion()) return;

    const animatedElements = $$(
      '.action-card, .neuro-card, .step, .hero-content > *, .section-header, .testimonial, .highlight-box, .sport-quote'
    );

    if (!animatedElements.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          addClass(entry.target, 'animate-in');
          observer.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '0px 0px -50px 0px',
      threshold: 0.1
    });

    animatedElements.forEach(el => observer.observe(el));
  }

  // ========================================
  // Header scroll effect
  // ========================================
  function initHeaderScroll() {
    const header = $('.header');
    if (!header) return;

    let lastScroll = 0;
    const threshold = 100;

    function onScroll() {
      const currentScroll = window.scrollY;

      if (currentScroll > threshold) {
        addClass(header, 'scrolled');
      } else {
        removeClass(header, 'scrolled');
      }

      lastScroll = currentScroll;
    }

    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // ========================================
  // Smooth scroll pour les ancres
  // ========================================
  function initSmoothScroll() {
    // Gérer le décalage du header fixe
    const headerHeight = () => $('.header')?.offsetHeight || 0;

    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;

      const href = link.getAttribute('href');
      if (href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();

      const offset = headerHeight();
      const targetPosition = target.getBoundingClientRect().top + window.scrollY - offset;

      window.scrollTo({
        top: targetPosition,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth'
      });

      // Focus pour accessibilité
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
      target.removeAttribute('tabindex');

      // Mettre à jour l'URL sans recharger
      history.pushState(null, '', href);
    });
  }

  // ========================================
  // Animation des compteurs (hero stats)
  // ========================================
  function initCounterAnimation() {
    if (prefersReducedMotion()) return;

    const counters = $$('.stat-number');
    if (!counters.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(counter => observer.observe(counter));
  }

  function animateCounter(element) {
    const text = element.textContent.trim();
    const match = text.match(/^(\d+)(\+?)$/);
    if (!match) return;

    const target = parseInt(match[1], 10);
    const suffix = match[2];
    const duration = 1500;
    const startTime = performance.now();

    function updateCounter(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Easing ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(target * eased);
      element.textContent = current + suffix;

      if (progress < 1) {
        requestAnimationFrame(updateCounter);
      } else {
        element.textContent = target + suffix;
      }
    }

    requestAnimationFrame(updateCounter);
  }

  // ========================================
  // Lazy loading images (si ajoutées plus tard)
  // ========================================
  function initLazyLoading() {
    if (!('IntersectionObserver' in window)) return;

    const lazyImages = $$('img[data-src], img[loading="lazy"]');
    if (!lazyImages.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          if (img.dataset.src) {
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
          }
          img.removeAttribute('loading');
          observer.unobserve(img);
        }
      });
    }, { rootMargin: '100px' });

    lazyImages.forEach(img => observer.observe(img));
  }

  // ========================================
  // Gestion du focus visible global
  // ========================================
  function initFocusVisible() {
    // Ajoute une classe au body quand on navigue au clavier
    let isTabbing = false;

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        isTabbing = true;
        addClass(document.body, 'keyboard-nav');
      }
    });

    document.addEventListener('mousedown', () => {
      isTabbing = false;
      removeClass(document.body, 'keyboard-nav');
    });

    // Style pour :focus-visible polyfill
    const style = document.createElement('style');
    style.textContent = `
      .keyboard-nav *:focus:not(:focus-visible) {
        outline: none;
        box-shadow: none;
      }
      .keyboard-nav *:focus-visible {
        outline: none;
        box-shadow: var(--shadow-focus, 0 0 0 3px rgba(45, 106, 79, 0.3));
      }
    `;
    document.head.appendChild(style);
  }

  // ========================================
  // Détection des erreurs JS (dev only)
  // ========================================
  function initErrorTracking() {
    if (window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1' ||
        window.location.hostname === '') {
      window.addEventListener('error', (e) => {
        console.error('[Les Décalés] Erreur:', e.message, 'à', e.filename, ':', e.lineno);
      });

      window.addEventListener('unhandledrejection', (e) => {
        console.error('[Les Décalés] Promesse rejetée:', e.reason);
      });
    }
  }

  // ========================================
  // Initialisation
  // ========================================
  function init() {
    // Attendre que le DOM soit prêt
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
      return;
    }

    initMobileMenu();
    initActionTabs();
    initScrollAnimations();
    initHeaderScroll();
    initSmoothScroll();
    initCounterAnimation();
    initLazyLoading();
    initFocusVisible();
    initErrorTracking();

    // Signal que le JS est chargé
    addClass(document.documentElement, 'js-loaded');

    console.log('🌿 Les Décalés - Site chargé avec succès');
  }

  // Lancer
  init();

  // Exposer pour tests/debug si besoin
  window.LesDecales = {
    initMobileMenu,
    initActionTabs,
    initScrollAnimations
  };

})();

// === Menu déroulant Neuroatypies ===
document.addEventListener('DOMContentLoaded', function () {
    const dropdowns = document.querySelectorAll('.nav-dropdown');
    dropdowns.forEach(function (dropdown) {
        const toggle = dropdown.querySelector('.nav-dropdown-toggle');
        if (!toggle) return;

        toggle.addEventListener('click', function (e) {
            const isMobile = window.innerWidth <= 768;
            if (isMobile || !dropdown.classList.contains('open')) {
                e.preventDefault();
                const willOpen = !dropdown.classList.contains('open');
                dropdowns.forEach(function (d) {
                    d.classList.remove('open');
                    const t = d.querySelector('.nav-dropdown-toggle');
                    if (t) t.setAttribute('aria-expanded', 'false');
                });
                if (willOpen) {
                    dropdown.classList.add('open');
                    toggle.setAttribute('aria-expanded', 'true');
                }
            }
        });
    });

    document.addEventListener('click', function (e) {
        if (!e.target.closest('.nav-dropdown')) {
            dropdowns.forEach(function (d) {
                d.classList.remove('open');
                const t = d.querySelector('.nav-dropdown-toggle');
                if (t) t.setAttribute('aria-expanded', 'false');
            });
        }
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            dropdowns.forEach(function (d) {
                d.classList.remove('open');
                const t = d.querySelector('.nav-dropdown-toggle');
                if (t) t.setAttribute('aria-expanded', 'false');
            });
        }
    });
});
