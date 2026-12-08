/* Zakład Łakomiak – menu, nagłówek, odsłanianie, pokaz zdjęć w hero, pasek mobilny, formularz mailto. */
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Menu mobilne */
  var burger = document.querySelector('[data-hamburger]');
  var menu = document.querySelector('[data-menu]');
  function setMenu(open) {
    if (!burger || !menu) return;
    burger.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.matchMedia('(min-width: 900px)').addEventListener('change', function (e) { if (e.matches) setMenu(false); });
  }

  /* Wysokość góry strony (pasek podglądu + nagłówek) – menu mobilne zaczyna się pod nią */
  var gora = document.querySelector('[data-naglowek]');
  function ustawGore() { if (gora) document.documentElement.style.setProperty('--gora', gora.offsetHeight + 'px'); }
  ustawGore();
  window.addEventListener('resize', ustawGore);
  window.addEventListener('orientationchange', ustawGore);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ustawGore);

  /* Nagłówek + pasek mobilny */
  var header = document.querySelector('[data-naglowek]');
  var bar = document.querySelector('[data-pasek]');
  var hero = document.querySelector('.hero');
  var ticking = false;
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-scrolled', y > 8);
    if (bar && hero) bar.classList.toggle('is-visible', y > hero.offsetTop + hero.offsetHeight * 0.55);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* Odsłanianie przy przewijaniu (fade + przesunięcie, lekkie opóźnienia w siatkach) */
  var galeria = document.querySelector('.galeria');
  if (galeria) {
    var items = galeria.querySelectorAll('[data-reveal]');
    var cols = getComputedStyle(galeria).gridTemplateColumns.split(' ').length || 1;
    items.forEach(function (el, i) { el.style.setProperty('--d', ((i % cols) * 90) + 'ms'); });
  }
  var reveals = document.querySelectorAll('[data-reveal]');
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* Pokaz zdjęć w hero: płynne przenikanie (opacity). Podpis i licznik są WEWNĄTRZ każdego slajdu,
     więc przenikają razem ze zdjęciem – podpis zawsze odpowiada widocznemu zdjęciu. */
  var slider = document.querySelector('[data-slider]');
  if (slider) {
    var slides = slider.querySelectorAll('.slide');
    var idx = 0, timer = null;
    function show(n) {
      slides[idx].classList.remove('is-active');
      idx = (n + slides.length) % slides.length;
      slides[idx].classList.add('is-active');
    }
    function start() { if (!reduce && !timer) timer = setInterval(function () { show(idx + 1); }, 5500); }
    function stop() { clearInterval(timer); timer = null; }
    if (slides.length > 1) {
      start();
      document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
    }
  }

  /* Formularz bez backendu: otwiera program pocztowy (mailto:) */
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
      var subject = 'Wiadomość ze strony' + (firma ? ' – ' + firma : '');
      var body = form.elements.wiadomosc.value.trim() + '\n\n--\n' + form.elements.imie.value.trim() + '\nKontakt zwrotny: ' + form.elements.kontakt.value.trim();
      window.location.href = 'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      if (status) status.textContent = 'Otwieramy Twój program pocztowy. Jeśli się nie otworzył, napisz na ' + email + '.';
    });
  }
})();
