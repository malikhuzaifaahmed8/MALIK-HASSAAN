/* =========================================================
   Nikola Radeski — main.js
   ========================================================= */

/* ----------------------------------------------------------
   1. LIVE CLOCK (GMT+2)
   ---------------------------------------------------------- */
function updateClock() {
  const el = document.getElementById('live-clock');
  if (!el) return;
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const gmt2 = new Date(utc + 2 * 3600000);
  const h = String(gmt2.getHours()).padStart(2, '0');
  const m = String(gmt2.getMinutes()).padStart(2, '0');
  el.textContent = `${h}:${m} GMT+2`;
}
setInterval(updateClock, 1000);
updateClock();

/* ----------------------------------------------------------
   2. SMOOTH SCROLL
   ---------------------------------------------------------- */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* ----------------------------------------------------------
   3. MOBILE NAV HAMBURGER
   ---------------------------------------------------------- */
const hamburger = document.querySelector('.hamburger');
const mobileNav = document.querySelector('.mobile-nav');
const mobileOverlay = document.querySelector('.mobile-overlay');

function closeMobileNav() {
  mobileNav && mobileNav.classList.remove('open');
  mobileOverlay && mobileOverlay.classList.remove('open');
  hamburger && hamburger.classList.remove('active');
  document.body.classList.remove('nav-open');
}

if (hamburger) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    mobileNav && mobileNav.classList.toggle('open');
    mobileOverlay && mobileOverlay.classList.toggle('open');
    document.body.classList.toggle('nav-open');
  });
}
mobileOverlay && mobileOverlay.addEventListener('click', closeMobileNav);
document.querySelectorAll('.mobile-nav a').forEach(a => a.addEventListener('click', closeMobileNav));

/* ----------------------------------------------------------
   4. STICKY HEADER BEHAVIOUR
   ---------------------------------------------------------- */
const header = document.querySelector('.site-header');
let lastY = 0;
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  if (y > 80) {
    header && header.classList.add('scrolled');
  } else {
    header && header.classList.remove('scrolled');
  }
  if (y > lastY && y > 200) {
    header && header.classList.add('hidden');
  } else {
    header && header.classList.remove('hidden');
  }
  lastY = y;
}, { passive: true });

/* ----------------------------------------------------------
   5. SCROLL-REVEAL ANIMATIONS
   ---------------------------------------------------------- */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* ----------------------------------------------------------
   6. COUNTER ANIMATION
   ---------------------------------------------------------- */
function animateCounter(el) {
  const target = parseFloat(el.dataset.target);
  const suffix = el.dataset.suffix || '';
  const prefix = el.dataset.prefix || '';
  const duration = 1600;
  const start = performance.now();
  const isFloat = String(target).includes('.');

  function step(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = target * eased;
    el.textContent = prefix + (isFloat ? value.toFixed(1) : Math.floor(value)) + suffix;
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = prefix + target + suffix;
  }
  requestAnimationFrame(step);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting && !entry.target.dataset.counted) {
      entry.target.dataset.counted = 'true';
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.counter-num').forEach(el => counterObserver.observe(el));

/* ----------------------------------------------------------
   7. TESTIMONIAL CAROUSEL
   ---------------------------------------------------------- */
(function () {
  const track = document.querySelector('.testimonials-track');
  const cards = document.querySelectorAll('.testimonial-card');
  const prevBtn = document.querySelector('.testimonials-prev');
  const nextBtn = document.querySelector('.testimonials-next');
  if (!track || !cards.length) return;

  let current = 0;
  const visible = () => window.innerWidth < 768 ? 1 : window.innerWidth < 1024 ? 2 : 3;

  function update() {
    const v = visible();
    const max = Math.max(0, cards.length - v);
    current = Math.min(current, max);
    const cardW = track.parentElement.offsetWidth / v;
    track.style.transform = `translateX(${-current * cardW}px)`;
    cards.forEach((c, i) => c.classList.toggle('active', i >= current && i < current + v));
    if (prevBtn) prevBtn.disabled = current === 0;
    if (nextBtn) nextBtn.disabled = current >= max;
  }

  prevBtn && prevBtn.addEventListener('click', () => { if (current > 0) { current--; update(); } });
  nextBtn && nextBtn.addEventListener('click', () => { const v = visible(); const max = cards.length - v; if (current < max) { current++; update(); } });

  window.addEventListener('resize', update);
  update();
})();

/* ----------------------------------------------------------
   8. COPY EMAIL BUTTON
   ---------------------------------------------------------- */
document.querySelectorAll('.copy-email-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    navigator.clipboard.writeText('contact@nikolaradeski.com').then(() => {
      const orig = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => btn.textContent = orig, 2000);
    });
  });
});

/* ----------------------------------------------------------
   9. SCROLL-TO-TOP
   ---------------------------------------------------------- */
const toTopBtn = document.querySelector('.go-top');
if (toTopBtn) {
  window.addEventListener('scroll', () => {
    toTopBtn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });
  toTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ----------------------------------------------------------
   10. MARQUEE CLONE (ensure infinite loop)
   ---------------------------------------------------------- */
document.querySelectorAll('.marquee-inner').forEach(inner => {
  const clone = inner.cloneNode(true);
  inner.parentElement.appendChild(clone);
});

/* ----------------------------------------------------------
   11. HERO PARALLAX (subtle)
   ---------------------------------------------------------- */
const heroVideo = document.querySelector('.hero-video-bg');
if (heroVideo) {
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    heroVideo.style.transform = `translateY(${y * 0.3}px)`;
  }, { passive: true });
}

/* ----------------------------------------------------------
   12. NAV ACTIVE LINK ON SCROLL
   ---------------------------------------------------------- */
(function () {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 120) current = sec.id;
    });
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });
  }, { passive: true });
})();
