/* ================================
   ISOLA NERA — Interactions
================================ */
document.addEventListener('DOMContentLoaded', () => {

  /* ---- Loader ---- */
  const loader = document.getElementById('loader');
  const loaderFill = document.getElementById('loaderFill');
  requestAnimationFrame(() => { loaderFill.style.width = '100%'; });
  window.addEventListener('load', () => {
    setTimeout(() => loader.classList.add('done'), 900);
  });
  // fallback in case 'load' already fired or is slow
  setTimeout(() => loader.classList.add('done'), 2600);

  /* ---- Seismograph scroll-progress line ----
     NOTE: this must be initialized BEFORE the nav scroll handler below,
     because onScroll() calls updateSeismo() synchronously on load, and
     updateSeismo() reads the `seismoPath` const. Declaring seismoPath
     after that first call left it in the temporal dead zone and threw
     a ReferenceError, which silently killed the rest of this script
     (including the reveal-on-scroll IntersectionObserver), leaving the
     hero content, booking card, and other .reveal/.reveal-scale sections
     stuck at opacity:0. */
  const seismoPath = document.getElementById('seismoPath');
  // Precompute a jagged "seismic" path once
  (function buildJaggedPath(){
    let d = 'M0,3 ';
    const points = 40;
    for (let i = 1; i <= points; i++) {
      const x = (i / points) * 100;
      const jitter = Math.sin(i * 1.7) * 1.6 + (Math.random() - 0.5) * 1.2;
      const y = 3 + jitter;
      d += `L${x.toFixed(2)},${y.toFixed(2)} `;
    }
    seismoPath.setAttribute('d', d);
    const len = seismoPath.getTotalLength ? seismoPath.getTotalLength() : 200;
    seismoPath.style.strokeDasharray = len;
    seismoPath.style.strokeDashoffset = len;
    seismoPath.dataset.len = len;
  })();
  function updateSeismo(){
    const h = document.documentElement;
    const scrollable = h.scrollHeight - h.clientHeight;
    const pct = scrollable > 0 ? window.scrollY / scrollable : 0;
    const len = parseFloat(seismoPath.dataset.len || 200);
    seismoPath.style.strokeDashoffset = String(len * (1 - pct));
  }

  /* ---- Nav scroll state + mobile toggle ---- */
  const nav = document.getElementById('nav');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  const onScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
    updateSeismo();
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  navToggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---- Mouse spotlight (hero section only) ---- */
  const spotlight = document.getElementById('spotlight');
  const hero = document.getElementById('top');
  hero.addEventListener('mousemove', (e) => {
    spotlight.style.opacity = '1';
    spotlight.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%,-50%)`;
  });
  hero.addEventListener('mouseleave', () => { spotlight.style.opacity = '0'; });

  /* ---- Hero parallax on scroll ---- */
  const heroImg = document.getElementById('heroImg');
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y < window.innerHeight) {
      heroImg.style.transform = `scale(1.12) translateY(${y * 0.15}px)`;
    }
  }, { passive: true });

  /* ---- Scroll cue click ---- */
  document.getElementById('scrollCue').addEventListener('click', () => {
    document.getElementById('about').scrollIntoView({ behavior: 'smooth' });
  });

  /* ---- Reveal on scroll (IntersectionObserver) ---- */
  const revealEls = document.querySelectorAll('.reveal, .reveal-scale');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
  revealEls.forEach(el => io.observe(el));

  /* ---- Animated counters (about stats) ---- */
  const statNums = document.querySelectorAll('.stat-num');
  const counterIO = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const raw = el.textContent.trim();
      const match = raw.match(/^(\d+)(.*)$/);
      if (match) {
        const target = parseInt(match[1], 10);
        const suffix = match[2];
        let cur = 0;
        const step = Math.max(1, Math.round(target / 30));
        const tick = () => {
          cur += step;
          if (cur >= target) { el.textContent = target + suffix; return; }
          el.textContent = cur + suffix;
          requestAnimationFrame(tick);
        };
        tick();
      }
      counterIO.unobserve(el);
    });
  }, { threshold: 0.6 });
  statNums.forEach(el => counterIO.observe(el));

  /* ---- Gallery lightbox ---- */
  const masonry = document.getElementById('masonry');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');

  masonry.querySelectorAll('img').forEach(img => {
    img.addEventListener('click', () => {
      lightboxImg.src = img.src.replace('w=700', 'w=1600');
      lightboxImg.alt = img.alt;
      lightbox.classList.add('open');
    });
  });
  const closeLightbox = () => lightbox.classList.remove('open');
  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });

  /* ---- Testimonial slider ---- */
  const testiCards = document.querySelectorAll('.testi-card');
  const testiDotsWrap = document.getElementById('testiDots');
  let testiIndex = 0;
  testiCards.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.setAttribute('aria-label', `Show testimonial ${i + 1}`);
    if (i === 0) dot.classList.add('active');
    dot.addEventListener('click', () => showTesti(i));
    testiDotsWrap.appendChild(dot);
  });
  testiCards[0].classList.add('active');

  function showTesti(i) {
    testiCards.forEach(c => c.classList.remove('active'));
    testiDotsWrap.querySelectorAll('button').forEach(d => d.classList.remove('active'));
    testiCards[i].classList.add('active');
    testiDotsWrap.children[i].classList.add('active');
    testiIndex = i;
  }
  setInterval(() => {
    showTesti((testiIndex + 1) % testiCards.length);
  }, 6000);

  /* ---- Booking form (mock submission) ---- */
  const bookingForm = document.getElementById('bookingForm');
  const bformNote = document.getElementById('bformNote');
  bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const arrival = document.getElementById('arrival').value;
    const departure = document.getElementById('departure').value;
    if (!arrival || !departure) {
      bformNote.textContent = 'Please select both an arrival and departure date.';
      return;
    }
    if (new Date(departure) <= new Date(arrival)) {
      bformNote.textContent = 'Departure date must be after arrival date.';
      return;
    }
    bformNote.textContent = `Checking availability for ${arrival} → ${departure}. Our concierge will confirm by email shortly.`;
    bookingForm.reset();
  });

  /* ---- Floating hero booking card submit ---- */
  const bfSubmit = document.getElementById('bfSubmit');
  bfSubmit.addEventListener('click', () => {
    document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
    const arrival = document.getElementById('bfArrival').value;
    const departure = document.getElementById('bfDeparture').value;
    if (arrival) document.getElementById('arrival').value = arrival;
    if (departure) document.getElementById('departure').value = departure;
  });

  /* ---- Newsletter (mock submission) ---- */
  const newsletterForm = document.getElementById('newsletterForm');
  newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = newsletterForm.querySelector('button span');
    const original = btn.textContent;
    btn.textContent = 'Subscribed';
    newsletterForm.reset();
    setTimeout(() => { btn.textContent = original; }, 2400);
  });

  /* ---- Footer year ---- */
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---- Set sensible min dates on date inputs ---- */
  const today = new Date().toISOString().split('T')[0];
  ['arrival', 'departure', 'bfArrival', 'bfDeparture'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.setAttribute('min', today);
  });
});
