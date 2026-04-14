/* =====================================================
   MARIA ANTONIETA ESTÉTICA — script.js
   Vanilla JS — sem dependências
   ===================================================== */

'use strict';

/* ===================== NAVBAR — scroll shadow ===================== */
(function initNavbarScroll() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ===================== HAMBURGER / MENU MOBILE ===================== */
(function initMobileMenu() {
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  if (!hamburger || !mobileMenu) return;

  const toggle = (open) => {
    hamburger.setAttribute('aria-expanded', String(open));
    mobileMenu.setAttribute('aria-hidden', String(!open));
    mobileMenu.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };

  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.getAttribute('aria-expanded') === 'true';
    toggle(!isOpen);
  });

  // Fechar ao clicar em link do menu mobile
  mobileMenu.querySelectorAll('.mobile-menu__link, .mobile-menu__cta').forEach(link => {
    link.addEventListener('click', () => toggle(false));
  });

  // Fechar ao clicar fora
  document.addEventListener('click', (e) => {
    if (hamburger.getAttribute('aria-expanded') === 'true'
        && !hamburger.contains(e.target)
        && !mobileMenu.contains(e.target)) {
      toggle(false);
    }
  });

  // Fechar ao pressionar Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && hamburger.getAttribute('aria-expanded') === 'true') {
      toggle(false);
      hamburger.focus();
    }
  });
})();

/* ===================== SMOOTH SCROLL COM OFFSET DA NAVBAR ===================== */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      const navbar = document.getElementById('navbar');
      const navbarHeight = navbar ? navbar.offsetHeight : 0;
      const targetTop = target.getBoundingClientRect().top + window.scrollY - navbarHeight - 12;

      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    });
  });
})();

/* ===================== ANIMAÇÕES FADE-UP (IntersectionObserver) ===================== */
(function initFadeUp() {
  const elements = document.querySelectorAll('.fade-up');
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Stagger leve para elementos que entram juntos
        const delay = entry.target.dataset.delay || 0;
        setTimeout(() => {
          entry.target.classList.add('is-visible');
        }, Number(delay));
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.10,
    rootMargin: '0px 0px -32px 0px'
  });

  // Adicionar stagger para elementos em grid
  document.querySelectorAll(
    '.beneficios__grid .fade-up, .servicos__grid .fade-up, ' +
    '.resultados__grid .fade-up, .testimonials__grid .fade-up'
  ).forEach((el, i) => {
    el.dataset.delay = i * 80;
  });

  elements.forEach(el => observer.observe(el));
})();

/* ===================== CARROSSEL DE RESULTADOS ===================== */
(function initCarousel() {
  const track   = document.getElementById('carousel-track');
  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');
  const dotsEl  = document.getElementById('carousel-dots');
  if (!track || !prevBtn || !nextBtn || !dotsEl) return;

  const slides = track.querySelectorAll('.carousel__slide');
  const dots   = dotsEl.querySelectorAll('.carousel__dot');
  const total  = slides.length;
  let current  = 0;
  let autoTimer = null;
  let perView   = 1;

  function getPerView() {
    if (window.innerWidth >= 1024) return 3;
    if (window.innerWidth >= 640)  return 2;
    return 1;
  }

  function updateSlideWidths() {
    perView = getPerView();
    const pct = 100 / perView;
    slides.forEach(s => { s.style.width = pct + '%'; });
  }

  function maxIndex() {
    return Math.max(0, total - perView);
  }

  function getVisibleIndices() {
    const visible = [];
    for (let i = current; i < current + perView && i < total; i++) visible.push(i);
    return visible;
  }

  function syncVideos() {
    const visible = getVisibleIndices();
    slides.forEach((slide, i) => {
      const vid = slide.querySelector('video');
      if (!vid) return;
      if (visible.includes(i)) {
        vid.play().catch(() => {});
      } else {
        vid.pause();
      }
    });
  }

  function goTo(index) {
    perView = getPerView();
    current = Math.max(0, Math.min(index, maxIndex()));
    const pct = (100 / perView) * current;
    track.style.transform = `translateX(-${pct}%)`;

    dots.forEach((d, i) => {
      const active = (i === current);
      d.classList.toggle('is-active', active);
      d.setAttribute('aria-selected', String(active));
    });

    syncVideos();
  }

  function next() { goTo(current + 1 > maxIndex() ? 0 : current + 1); }
  function prev() { goTo(current - 1 < 0 ? maxIndex() : current - 1); }

  function startAuto() {
    stopAuto();
    autoTimer = setInterval(next, 8000);
  }
  function stopAuto() {
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
  }

  nextBtn.addEventListener('click', () => { next(); startAuto(); });
  prevBtn.addEventListener('click', () => { prev(); startAuto(); });

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => { goTo(i); startAuto(); });
  });

  // Pausar no hover / toque
  const container = document.getElementById('resultados-carousel');
  if (container) {
    container.addEventListener('mouseenter', stopAuto);
    container.addEventListener('mouseleave', startAuto);
    container.addEventListener('touchstart', stopAuto, { passive: true });
    container.addEventListener('touchend',   startAuto, { passive: true });
  }

  // Swipe toque
  let touchX = 0;
  track.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = touchX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) { diff > 0 ? next() : prev(); startAuto(); }
  }, { passive: true });

  // Recalcular ao redimensionar
  window.addEventListener('resize', () => {
    updateSlideWidths();
    goTo(current);
  }, { passive: true });

  // Init
  updateSlideWidths();
  goTo(0);
  startAuto();
})();

/* ===================== FAQ — ACCORDION ===================== */
(function initFaq() {
  const questions = document.querySelectorAll('.faq-item__question');
  if (!questions.length) return;

  questions.forEach(btn => {
    btn.addEventListener('click', () => {
      const isOpen = btn.getAttribute('aria-expanded') === 'true';

      // Fechar todos
      questions.forEach(b => {
        b.setAttribute('aria-expanded', 'false');
        const answer = b.nextElementSibling;
        if (answer) answer.hidden = true;
      });

      // Abrir o clicado (se estava fechado)
      if (!isOpen) {
        btn.setAttribute('aria-expanded', 'true');
        const answer = btn.nextElementSibling;
        if (answer) answer.hidden = false;
      }
    });
  });
})();
