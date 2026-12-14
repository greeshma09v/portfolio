document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── Theme toggle (initial theme is set inline in <head>) ──
  document.getElementById('theme-toggle').addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  });

  // ── Mobile menu ──
  const menuToggle = document.getElementById('menu-toggle');
  const navLinks = document.getElementById('nav-links');

  function setMenu(open) {
    navLinks.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  menuToggle.addEventListener('click', () => {
    setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
  });

  navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') setMenu(false);
  });

  // ── Header shadow on scroll ──
  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 10);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // ── Highlight the nav link for the section in view ──
  const links = new Map(
    [...navLinks.querySelectorAll('a')].map(a => [a.getAttribute('href').slice(1), a])
  );
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      links.forEach(a => a.classList.remove('active'));
      const link = links.get(entry.target.id);
      if (link) link.classList.add('active');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section[id]').forEach(s => sectionObserver.observe(s));

  // ── Typing effect (the first phrase is already in the HTML) ──
  const typed = document.getElementById('typed');
  const phrases = ['React & Next.js', 'TypeScript', 'Python & FastAPI', 'AI-powered tools'];

  if (!reduceMotion) {
    let phraseIndex = 0;
    let charIndex = phrases[0].length;
    let deleting = true;

    const tick = () => {
      const current = phrases[phraseIndex];
      charIndex += deleting ? -1 : 1;
      typed.textContent = current.slice(0, charIndex);

      let delay = deleting ? 45 : 90;
      if (!deleting && charIndex === current.length) {
        deleting = true;
        delay = 2200;
      } else if (deleting && charIndex === 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        delay = 350;
      }
      setTimeout(tick, delay);
    };
    setTimeout(tick, 2200);
  }

  // ── Scroll reveal ──
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  // ── Contact form: validates, then opens the visitor's email app with the message filled in ──
  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');
  const TO = 'b.greeshma.jish@gmail.com';

  form.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;

    ['name', 'email', 'message'].forEach(id => {
      const input = form.elements[id];
      const ok = input.checkValidity() && input.value.trim() !== '';
      input.closest('.field').classList.toggle('invalid', !ok);
      input.setAttribute('aria-invalid', String(!ok));
      if (!ok) valid = false;
    });

    if (!valid) {
      status.textContent = 'Please fill in your name, a valid email and a message.';
      return;
    }

    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const subject = `${form.elements.subject.value} | from ${name}`;
    const body = `${form.elements.message.value.trim()}\n\n${name}\n${email}`;

    window.location.href = `mailto:${TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    status.textContent = `Your email app should open with the message ready to send. If it doesn't, email me at ${TO}.`;
  });

  // ── Footer year ──
  document.getElementById('year').textContent = new Date().getFullYear();
});
