(() => {
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('nav--solid', window.scrollY > 40);
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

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
      note.textContent = 'Podaj imię i nazwisko oraz numer telefonu, żebyśmy mogli oddzwonić.';
      note.classList.add('form__note--err');
      return;
    }
    const body = `Imię i nazwisko: ${d.get('imie')}\nTelefon: ${d.get('tel')}\nMiejscowość obiektu: ${d.get('miejsce')}\nRodzaj prac: ${d.get('rodzaj')}\n\n${d.get('opis')}`;
    location.href = 'mailto:biuro@malibud.pl?subject=' + encodeURIComponent('Zapytanie o wycenę – ' + d.get('rodzaj')) + '&body=' + encodeURIComponent(body);
    note.classList.remove('form__note--err');
    note.textContent = 'Otwieramy Twój program pocztowy – wystarczy kliknąć „Wyślij”.';
  });
})();
