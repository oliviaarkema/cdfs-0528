// ── Navigation scroll effect ──
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });

// ── Scroll reveal ──
const revealEls = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in-view');
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
revealEls.forEach(el => observer.observe(el));

// ── Mobile menu ──
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
const mobileClose = document.getElementById('mobileClose');

hamburger.addEventListener('click', () => {
  mobileMenu.classList.add('open');
  document.body.style.overflow = 'hidden';
});
mobileClose.addEventListener('click', () => {
  mobileMenu.classList.remove('open');
  document.body.style.overflow = '';
});
mobileMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  });
});

// ── Dropdown menu ──
const dropdownItems = document.querySelectorAll('.nav-dropdown');
dropdownItems.forEach(item => {
  const trigger = item.querySelector('.nav-dropdown-trigger');
  if (!trigger) return;

  trigger.addEventListener('click', (e) => {
    e.preventDefault();
    const isOpen = item.classList.contains('open');
    // close all dropdowns first
    dropdownItems.forEach(d => d.classList.remove('open'));
    if (!isOpen) item.classList.add('open');
  });
});

// close dropdown on outside click
document.addEventListener('click', (e) => {
  if (!e.target.closest('.nav-dropdown')) {
    dropdownItems.forEach(d => d.classList.remove('open'));
  }
});

// close dropdown when a link inside it is clicked
document.querySelectorAll('.nav-dropdown-menu a').forEach(link => {
  link.addEventListener('click', () => {
    dropdownItems.forEach(d => d.classList.remove('open'));
  });
});

// ── Smooth parallax on hero bg ──
const heroBg = document.querySelector('.hero-bg');
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  if (y < window.innerHeight && heroBg) {
    heroBg.style.transform = `scale(1.0) translateY(${y * 0.25}px)`;
  }
}, { passive: true });

// ── Counter animation ──
function animateCount(el, target, suffix = '') {
  let start = 0;
  const duration = 1800;
  const step = (timestamp) => {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * target) + suffix;
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

const statObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      const nums = e.target.querySelectorAll('.stat-number');
      nums.forEach(n => {
        const txt = n.textContent;
        if (txt.includes('+')) animateCount(n, parseInt(txt), '+');
        else if (txt.includes('th')) animateCount(n, parseInt(txt), 'th');
      });
      statObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.5 });
const statsEl = document.querySelector('.intro-stats');
if (statsEl) statObserver.observe(statsEl);

// ── Promo popup: shows once per browser, until its expiry date ──
(function () {
  const popup = document.getElementById('sleigh-popup');
  if (!popup) return;

  const key = popup.dataset.storageKey || 'cd-promo-popup';
  const expires = popup.dataset.expires ? new Date(popup.dataset.expires + 'T00:00:00') : null;
  if (expires && new Date() >= expires) return;

  let seen = false;
  try { seen = localStorage.getItem(key) === '1'; } catch (e) { /* storage blocked: show once per page load */ }
  if (seen) return;

  const closeBtn = popup.querySelector('.promo-popup-close');
  let lastFocus = null;

  function open() {
    lastFocus = document.activeElement;
    popup.hidden = false;
    requestAnimationFrame(() => popup.classList.add('open'));
    document.body.style.overflow = 'hidden';
    try { localStorage.setItem(key, '1'); } catch (e) {}
    closeBtn.focus();
    document.addEventListener('keydown', onKey);
  }

  function close() {
    popup.classList.remove('open');
    document.body.style.overflow = '';
    document.removeEventListener('keydown', onKey);
    setTimeout(() => { popup.hidden = true; }, 250);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function onKey(e) {
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'Tab') return;
    // keep keyboard focus inside the dialog
    const f = popup.querySelectorAll('a[href], button');
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  popup.querySelectorAll('[data-popup-close]').forEach(el => el.addEventListener('click', close));
  popup.querySelectorAll('.promo-popup-actions a').forEach(el => el.addEventListener('click', close));

  setTimeout(open, 1200);
})();

// ── Flavor marquee pause / play ──
(function () {
  const btn = document.querySelector('.flavor-marquee-toggle');
  const marquee = document.querySelector('.flavor-marquee');
  if (!btn || !marquee) return;
  const label = btn.querySelector('.flavor-marquee-toggle-text');
  btn.addEventListener('click', () => {
    const paused = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', String(paused));
    marquee.classList.toggle('is-paused', paused);
    label.textContent = paused ? 'Play flavors' : 'Pause flavors';
  });
})();
