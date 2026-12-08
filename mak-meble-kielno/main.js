(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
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

  // pasek „Zadzwoń” pojawia się po przewinięciu poza hero
  const callbar = document.getElementById('callbar');
  const hero = document.getElementById('top');
  if (callbar && hero && 'IntersectionObserver' in window) {
    new IntersectionObserver((en) => callbar.classList.toggle('callbar--on', !en[0].isIntersecting)).observe(hero);
  } else if (callbar) { callbar.classList.add('callbar--on'); }

  // odsłanianie sekcji i zdjęć przy przewijaniu
  const els = document.querySelectorAll('.rv, .imgrv');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach((el) => io.observe(el));
  } else {
    els.forEach((el) => el.classList.add('in'));
  }

  // slider w hero (płynne przenikanie + Ken Burns w CSS)
  const slider = document.getElementById('slider');
  if (slider) {
    const slides = [...slider.querySelectorAll('.slide')];
    const dots = [...slider.querySelectorAll('.slider__dots button')];
    const cap = document.getElementById('sliderCap');
    let cur = 0, timer = null;
    let leaveTimer = null;
    const show = (i) => {
      const next = (i + slides.length) % slides.length;
      if (next === cur) return;
      const outgoing = slides[cur];
      const incoming = slides[next];
      clearTimeout(leaveTimer);
      slides.forEach((s) => { if (s !== outgoing) { s.classList.remove('is-leaving', 'is-active'); } });
      // wychodzący slajd: animacja Ken Burns zostaje (pauza) przez całe przenikanie – bez skoku skali
      outgoing.classList.remove('is-active');
      outgoing.classList.add('is-leaving');
      const inImg = incoming.querySelector('img');
      if (inImg) { inImg.style.animation = 'none'; void inImg.offsetWidth; inImg.style.animation = ''; inImg.loading = 'eager'; }
      incoming.classList.remove('is-leaving');
      incoming.classList.add('is-active');
      leaveTimer = setTimeout(() => outgoing.classList.remove('is-leaving'), 1500);
      slides.forEach((s) => s.setAttribute('aria-hidden', String(s !== incoming)));
      cur = next;
      dots.forEach((d, k) => d.setAttribute('aria-selected', String(k === cur)));
      cap.textContent = slides[cur].dataset.label;
    };
    const stop = () => { clearInterval(timer); timer = null; slider.classList.add('slider--paused'); };
    const start = () => {
      if (reduce) return;
      stop(); slider.classList.remove('slider--paused');
      timer = setInterval(() => show(cur + 1), 6000);
    };
    dots.forEach((d, k) => d.addEventListener('click', () => { show(k); start(); }));
    slider.addEventListener('mouseenter', stop);
    slider.addEventListener('mouseleave', start);
    slider.addEventListener('focusin', stop);
    slider.addEventListener('focusout', start);
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
    // dociągnij zdjęcia slajdów po załadowaniu strony
    slides.forEach((s) => { const img = s.querySelector('img'); if (img) img.loading = 'eager'; });
    start();
  }

  // delikatny paralaks zdjęcia w „O firmie”
  const px = document.querySelector('[data-parallax]');
  if (px && !reduce) {
    const box = px.parentElement; let tick = false;
    const upd = () => {
      tick = false;
      const r = box.getBoundingClientRect(), vh = window.innerHeight;
      if (r.bottom < 0 || r.top > vh) return;
      const p = (r.top + r.height / 2 - vh / 2) / vh; // -0.5..0.5
      px.style.transform = `scale(1.12) translate3d(0,${(p * -36).toFixed(1)}px,0)`;
    };
    window.addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    window.addEventListener('resize', upd); upd();
  }

  // kliknięcie pozycji oferty ustawia temat w formularzu
  const temat = document.getElementById('temat');
  document.querySelectorAll('.list a[data-temat]').forEach((a) => a.addEventListener('click', () => {
    [...temat.options].forEach((o) => { if (o.text === a.dataset.temat) temat.value = o.text; });
  }));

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
    const body = `Imię i nazwisko: ${d.get('imie')}\nTelefon: ${d.get('tel')}\nTemat: ${d.get('temat')}\n\n${d.get('opis')}`;
    location.href = 'mailto:mak-meble@wp.pl?subject=' + encodeURIComponent('Zapytanie – ' + d.get('temat')) + '&body=' + encodeURIComponent(body);
    note.classList.remove('form__note--err');
    note.innerHTML = 'Przygotowaliśmy wiadomość do <a href="mailto:mak-meble@wp.pl">mak-meble@wp.pl</a>. Jeśli program pocztowy się nie otworzył, napisz bezpośrednio na ten adres lub zadzwoń: <a href="tel:+48600947820">600 947 820</a>.';
  });
})();
