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

/* ===================== CARROSSEL DE RESULTADOS (click-to-play) ===================== */
(function initCarousel() {
  var track    = document.getElementById('resultadosTrack');
  var prevBtn  = document.getElementById('resultadosPrev');
  var nextBtn  = document.getElementById('resultadosNext');
  var dotsWrap = document.getElementById('resultadosDots');

  if (!track) return;

  var cards      = Array.from(track.querySelectorAll('.resultado-card'));
  var total      = cards.length;
  var current    = 0;
  var activeVideo = null;

  function visibleCount() {
    if (window.innerWidth >= 1024) return 4;
    if (window.innerWidth >= 640)  return 3;
    return 2;
  }

  function cardStep() {
    if (!cards[0]) return 0;
    var style = window.getComputedStyle(track);
    var gap   = parseFloat(style.gap) || 12;
    return cards[0].offsetWidth + gap;
  }

  function maxIndex() {
    return Math.max(0, total - visibleCount());
  }

  function buildDots() {
    dotsWrap.innerHTML = '';
    var steps = maxIndex() + 1;
    for (var i = 0; i < steps; i++) {
      var d = document.createElement('button');
      d.className = 'carousel-dot' + (i === 0 ? ' active' : '');
      d.setAttribute('aria-label', 'Resultado ' + (i + 1));
      (function(idx) {
        d.addEventListener('click', function() { goTo(idx); });
      })(i);
      dotsWrap.appendChild(d);
    }
  }

  function updateDots() {
    var dots = dotsWrap.querySelectorAll('.carousel-dot');
    dots.forEach(function(d, i) { d.classList.toggle('active', i === current); });
  }

  function updateButtons() {
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current >= maxIndex();
  }

  function goTo(index) {
    current = Math.max(0, Math.min(index, maxIndex()));
    track.style.transform = 'translateX(-' + (cardStep() * current) + 'px)';
    updateDots();
    updateButtons();
  }

  prevBtn.addEventListener('click', function() { goTo(current - 1); });
  nextBtn.addEventListener('click', function() { goTo(current + 1); });

  // Touch / swipe
  var touchStartX = 0;
  track.addEventListener('touchstart', function(e) {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });
  track.addEventListener('touchend', function(e) {
    var dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 40) goTo(dx < 0 ? current + 1 : current - 1);
  }, { passive: true });

  // Click para play/pause
  cards.forEach(function(card) {
    card.addEventListener('click', function() {
      var video  = card.querySelector('video');
      var poster = card.querySelector('.resultado-card__poster');
      if (!video) return;

      // Pausar se já tocando
      if (card.classList.contains('playing')) {
        video.pause();
        card.classList.remove('playing');
        if (poster) poster.style.opacity = '1';
        activeVideo = null;
        return;
      }

      // Pausar card anterior
      if (activeVideo && activeVideo !== video) {
        var prevCard = activeVideo.closest('.resultado-card');
        activeVideo.pause();
        if (prevCard) {
          prevCard.classList.remove('playing');
          var prevPoster = prevCard.querySelector('.resultado-card__poster');
          if (prevPoster) prevPoster.style.opacity = '1';
        }
      }

      // Tocar este card
      if (poster) poster.style.opacity = '0';
      card.classList.add('playing');
      activeVideo = video;
      video.play().catch(function() {});
    });
  });

  // Pausar vídeos ao sair da viewport
  if ('IntersectionObserver' in window) {
    var videoObserver = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (!entry.isIntersecting) {
          var card  = entry.target;
          var video = card.querySelector('video');
          var poster = card.querySelector('.resultado-card__poster');
          if (video && !video.paused) {
            video.pause();
            card.classList.remove('playing');
            if (poster) poster.style.opacity = '1';
            if (activeVideo === video) activeVideo = null;
          }
        }
      });
    }, { threshold: 0.3 });
    cards.forEach(function(card) { videoObserver.observe(card); });
  }

  // Init
  buildDots();
  updateButtons();

  // Recalcular no resize
  var resizeTimer;
  window.addEventListener('resize', function() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function() {
      buildDots();
      goTo(Math.min(current, maxIndex()));
    }, 150);
  });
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
