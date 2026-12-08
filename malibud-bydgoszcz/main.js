(() => {
  const nav = document.getElementById('nav');
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('menu');
  const setOpen = (open) => {
    nav.classList.toggle('nav--open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Zamknij menu' : 'Otwórz menu');
  };
  toggle.addEventListener('click', () => setOpen(!nav.classList.contains('nav--open')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  document.addEventListener('click', (e) => { if (!nav.contains(e.target)) setOpen(false); });
  window.addEventListener('resize', () => { if (window.innerWidth > 1000) setOpen(false); });

  // pasek „Zadzwoń” pojawia się dopiero po przewinięciu poza hero
  const callbar = document.getElementById('callbar');
  const hero = document.getElementById('top');
  if (callbar && hero && 'IntersectionObserver' in window) {
    new IntersectionObserver((en) => {
      callbar.classList.toggle('callbar--on', !en[0].isIntersecting);
    }).observe(hero);
  } else if (callbar) { callbar.classList.add('callbar--on'); }

  const els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('js-reveal');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach((el) => io.observe(el));
  }

  document.getElementById('rok').textContent = new Date().getFullYear();

  const form = document.getElementById('form');
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const d = new FormData(form);
    const note = document.getElementById('formNote');
    if (!d.get('imie').trim() || !d.get('tel').trim()) {
      note.textContent = 'Podaj imię i nazwisko oraz numer telefonu, żebyśmy mogli się skontaktować.';
      note.classList.add('form__note--err');
      return;
    }
    const body = `Imię i nazwisko: ${d.get('imie')}\nTelefon: ${d.get('tel')}\nMiejscowość obiektu: ${d.get('miejsce')}\nRodzaj prac: ${d.get('rodzaj')}\n\n${d.get('opis')}`;
    location.href = 'mailto:biuro@malibud.pl?subject=' + encodeURIComponent('Zapytanie o wycenę – ' + d.get('rodzaj')) + '&body=' + encodeURIComponent(body);
    note.classList.remove('form__note--err');
    note.innerHTML = 'Przygotowaliśmy wiadomość do <a href="mailto:biuro@malibud.pl">biuro@malibud.pl</a>. Jeśli program pocztowy się nie otworzył, napisz bezpośrednio na ten adres lub zadzwoń: <a href="tel:+48602239357">602 239 357</a>.';
  });
})();
