/* KIT – main.js: bez zależności. Menu mobilne, reveal przy przewijaniu,
   stan nagłówka, pasek mobilny, formularz mailto. */
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Menu mobilne ── */
  var burger = document.querySelector('[data-hamburger]');
  var menu = document.querySelector('[data-menu]');
  function setMenu(open) {
    if (!burger || !menu) return;
    burger.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
  }
  if (burger && menu) {
    burger.addEventListener('click', function () {
      setMenu(burger.getAttribute('aria-expanded') !== 'true');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });
    window.matchMedia('(min-width: 900px)').addEventListener('change', function (e) {
      if (e.matches) setMenu(false);
    });
  }

  /* ── Nagłówek po przewinięciu + pasek mobilny (pokazuje się po minięciu hero) ── */
  var header = document.querySelector('[data-naglowek]');
  var bar = document.querySelector('[data-pasek]');
  var hero = document.querySelector('.hero');
  var ticking = false;
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-scrolled', y > 8);
    if (bar && hero) {
      var heroBottom = hero.offsetTop + hero.offsetHeight;
      bar.classList.toggle('is-visible', y + window.innerHeight * 0.4 > heroBottom - 200 && y > 120);
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* ── Reveal przy przewijaniu ── */
  var reveals = document.querySelectorAll('[data-reveal]');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ── Formularz kontaktowy bez backendu: otwiera program pocztowy (mailto:) ── */
  var form = document.querySelector('[data-formularz]');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = form.querySelector('[data-status]');
      var fields = ['imie', 'kontakt', 'wiadomosc'].map(function (n) { return form.elements[n]; });
      var ok = true;
      fields.forEach(function (f) {
        var empty = !f.value.trim();
        f.classList.toggle('blad', empty);
        f.setAttribute('aria-invalid', String(empty));
        if (empty && ok) { f.focus(); ok = false; }
      });
      if (!ok) { if (status) status.textContent = 'Uzupełnij wszystkie pola.'; return; }

      var email = form.getAttribute('data-email') || '';
      var firma = form.getAttribute('data-firma') || '';
      var imie = form.elements.imie.value.trim();
      var kontakt = form.elements.kontakt.value.trim();
      var wiadomosc = form.elements.wiadomosc.value.trim();
      var subject = 'Wiadomość ze strony' + (firma ? ' – ' + firma : '');
      var body = wiadomosc + '\n\n--\n' + imie + '\nKontakt zwrotny: ' + kontakt;
      window.location.href = 'mailto:' + email +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);
      if (status) status.textContent = 'Otwieramy Twój program pocztowy. Jeśli się nie otworzył, napisz na ' + email + '.';
    });
  }
})();
