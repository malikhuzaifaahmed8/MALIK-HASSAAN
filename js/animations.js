/* =========================================================
   Malik Hassaan — animations.js
   ========================================================= */

(function () {
  'use strict';

  /* ----------------------------------------------------------
     CUSTOM CURSOR
  ---------------------------------------------------------- */
  const dot  = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');

  if (dot && ring && window.matchMedia('(hover: hover)').matches) {
    let mx = 0, my = 0, rx = 0, ry = 0;
    document.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      dot.style.left = mx + 'px';
      dot.style.top  = my + 'px';
    });
    function animRing() {
      rx += (mx - rx) * 0.12;
      ry += (my - ry) * 0.12;
      ring.style.left = rx + 'px';
      ring.style.top  = ry + 'px';
      requestAnimationFrame(animRing);
    }
    animRing();

    document.querySelectorAll('a, button, .skill-card, .portfolio-item, .tech-item, .testimonial-card')
      .forEach(el => {
        el.addEventListener('mouseenter', () => ring.classList.add('hover'));
        el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
      });
  }

  /* ----------------------------------------------------------
     LIVE CLOCK — Pakistan Standard Time (UTC+5)
  ---------------------------------------------------------- */
  function updateClock() {
    const el = document.getElementById('live-clock');
    if (!el) return;
    const now = new Date();
    const pkt = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Karachi' }));
    const h = String(pkt.getHours()).padStart(2, '0');
    const m = String(pkt.getMinutes()).padStart(2, '0');
    const s = String(pkt.getSeconds()).padStart(2, '0');
    el.textContent = `${h}:${m}:${s} PKT`;
  }
  updateClock();
  setInterval(updateClock, 1000);

  /* ----------------------------------------------------------
     INTERSECTION OBSERVER — section reveals
  ---------------------------------------------------------- */
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

  /* ----------------------------------------------------------
     COUNTER ANIMATION
  ---------------------------------------------------------- */
  const counterObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseFloat(el.dataset.target);
      const suffix = el.dataset.suffix || '';
      const isFloat = target % 1 !== 0;
      const duration = 1600;
      const start = performance.now();

      function tick(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        const val = target * ease;
        el.textContent = (isFloat ? val.toFixed(1) : Math.floor(val)) + suffix;
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      counterObs.unobserve(el);
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.counter-num').forEach(el => counterObs.observe(el));

  /* ----------------------------------------------------------
     SCROLL-DRIVEN PARALLAX on hero video
  ---------------------------------------------------------- */
  const heroBg = document.querySelector('.hero-video-bg');
  if (heroBg) {
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      if (scrollY < window.innerHeight) {
        heroBg.style.transform = `translateY(${scrollY * 0.28}px) scale(1.05)`;
      }
    }, { passive: true });
  }

  /* ----------------------------------------------------------
     HEADER: hide on scroll down, show on scroll up
  ---------------------------------------------------------- */
  let lastScroll = 0;
  const header = document.querySelector('.site-header');
  window.addEventListener('scroll', () => {
    const current = window.scrollY;
    if (header) {
      header.classList.toggle('scrolled', current > 50);
      if (current > 120) {
        header.classList.toggle('hidden', current > lastScroll + 8);
      } else {
        header.classList.remove('hidden');
      }
    }
    // Go-top btn
    const goTop = document.querySelector('.go-top');
    if (goTop) goTop.classList.toggle('visible', current > 500);
    lastScroll = current;
  }, { passive: true });

  /* Go top */
  document.querySelector('.go-top')?.addEventListener('click', () =>
    window.scrollTo({ top: 0, behavior: 'smooth' })
  );

  /* ----------------------------------------------------------
     MOBILE NAV
  ---------------------------------------------------------- */
  const hamburger = document.querySelector('.hamburger');
  const mobileNav = document.querySelector('.mobile-nav');
  const overlay   = document.querySelector('.mobile-overlay');

  function closeMenu() {
    hamburger?.classList.remove('active');
    mobileNav?.classList.remove('open');
    overlay?.classList.remove('open');
    hamburger?.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('nav-open');
  }

  hamburger?.addEventListener('click', () => {
    const open = hamburger.classList.toggle('active');
    mobileNav?.classList.toggle('open', open);
    overlay?.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('nav-open', open);
  });
  overlay?.addEventListener('click', closeMenu);
  mobileNav?.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));

  /* ----------------------------------------------------------
     ACTIVE NAV LINK on scroll
  ---------------------------------------------------------- */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  const navObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        navLinks.forEach(l => l.classList.remove('active'));
        document.querySelector(`.nav-link[href="#${e.target.id}"]`)?.classList.add('active');
      }
    });
  }, { threshold: 0.35 });
  sections.forEach(s => navObs.observe(s));

  /* ----------------------------------------------------------
     COPY EMAIL
  ---------------------------------------------------------- */
  document.querySelectorAll('.copy-email-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      navigator.clipboard.writeText('hassaan@malik.dev').then(() => {
        const orig = btn.textContent;
        btn.textContent = 'Copied!';
        setTimeout(() => { btn.textContent = orig; }, 2000);
      });
    });
  });

  /* ----------------------------------------------------------
     TESTIMONIALS SLIDER
  ---------------------------------------------------------- */
  const track  = document.querySelector('.testimonials-track');
  const prevBtn = document.querySelector('.testimonials-prev');
  const nextBtn = document.querySelector('.testimonials-next');

  if (track && prevBtn && nextBtn) {
    let idx = 0;
    const cards = track.querySelectorAll('.testimonial-card');

    function getVisible() {
      const w = window.innerWidth;
      if (w >= 1100) return 3;
      if (w >= 700)  return 2;
      return 1;
    }

    function updateSlider() {
      const visible = getVisible();
      const card    = cards[0];
      if (!card) return;
      const cardW   = card.getBoundingClientRect().width;
      const gap     = 20;
      const max     = cards.length - visible;
      idx = Math.max(0, Math.min(idx, max));
      track.style.transform = `translateX(-${idx * (cardW + gap)}px)`;
      prevBtn.disabled = idx === 0;
      nextBtn.disabled = idx >= max;
    }

    prevBtn.addEventListener('click', () => { idx--; updateSlider(); });
    nextBtn.addEventListener('click', () => { idx++; updateSlider(); });
    window.addEventListener('resize', updateSlider);
    updateSlider();
  }

  /* ----------------------------------------------------------
     SKILL CARD — tilt effect
  ---------------------------------------------------------- */
  document.querySelectorAll('.skill-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width  - 0.5;
      const y = (e.clientY - rect.top)  / rect.height - 0.5;
      card.style.transform = `perspective(800px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateZ(4px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  /* ----------------------------------------------------------
     PORTFOLIO ITEM — subtle tilt
  ---------------------------------------------------------- */
  document.querySelectorAll('.portfolio-item').forEach(item => {
    item.addEventListener('mousemove', e => {
      const rect = item.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width  - 0.5;
      const y = (e.clientY - rect.top)  / rect.height - 0.5;
      item.style.transform = `perspective(900px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) scale(0.99)`;
    });
    item.addEventListener('mouseleave', () => { item.style.transform = ''; });
  });

  /* ----------------------------------------------------------
     STAGGER REVEAL for skill cards
  ---------------------------------------------------------- */
  const skillObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const cards = entry.target.querySelectorAll('.skill-card');
        cards.forEach((c, i) => {
          setTimeout(() => c.classList.add('revealed'), i * 80);
        });
        skillObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  const grid = document.querySelector('.skills-grid');
  if (grid) skillObs.observe(grid);

  /* ----------------------------------------------------------
     TECH ITEMS — stagger on section enter
  ---------------------------------------------------------- */
  const techObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const items = entry.target.querySelectorAll('.tech-item');
        items.forEach((it, i) => {
          it.style.opacity = '0';
          it.style.transform = 'translateY(20px)';
          setTimeout(() => {
            it.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            it.style.opacity = '1';
            it.style.transform = 'translateY(0)';
          }, i * 60);
        });
        techObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  document.querySelectorAll('.tech-category').forEach(cat => techObs.observe(cat));

})();
