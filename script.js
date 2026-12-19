(function () {
  const bar = document.querySelector('.bar');
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Меню-линейка: тень при прокрутке
  const onScroll = () => bar.classList.toggle('is-scrolled', window.scrollY > 30);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Мобильное меню
  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

  // Появление со ступенькой
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const sibs = [...e.target.parentElement.children].filter((n) => n.classList.contains('reveal'));
        const i = Math.max(0, sibs.indexOf(e.target));
        e.target.style.transitionDelay = Math.min(i, 6) * 80 + 'ms';
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add('is-in'));
  }

  // Счётчик секций 01 – 05
  const now = document.querySelector('.counter__now');
  const secs = document.querySelectorAll('[data-num]');
  if (now && 'IntersectionObserver' in window) {
    const so = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) now.textContent = e.target.dataset.num; });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach((s) => so.observe(s));
  }

  // Мягкий параллакс слов в герое
  const par = document.querySelectorAll('[data-parallax]');
  // r50: выключен – сдвиг считался на каждом кадре и отставал от прокрутки, слова подрагивали
  const PARALLAX = false;
  if (PARALLAX && !reduce && par.length && window.innerWidth > 860) {
    let ticking = false;
    const run = () => {
      const y = window.scrollY;
      par.forEach((el) => { const k = Number(el.dataset.parallax); const r = el.getBoundingClientRect(); const base = el.closest('.hero') ? y : (r.top + r.height / 2 - innerHeight / 2 + (parseFloat(el.style.translate.split(' ')[1]) || 0)); el.style.translate = `0 ${base * k}px`; });
      ticking = false;
    };
    window.addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(run); ticking = true; } }, { passive: true });
  }

  // Отзывы: стрелки и фильтр
  const slider = document.getElementById('slider');
  document.querySelectorAll('.arr').forEach((b) => b.addEventListener('click', () => {
    const card = slider.querySelector('.rv:not([hidden])');
    const step = card ? card.getBoundingClientRect().width + 22 : 340;
    slider.scrollBy({ left: step * Number(b.dataset.dir), behavior: 'smooth' });
  }));
  document.querySelectorAll('.chip').forEach((chip) => chip.addEventListener('click', () => {
    document.querySelectorAll('.chip').forEach((c) => {
      c.classList.toggle('is-on', c === chip);
      c.setAttribute('aria-selected', String(c === chip));
    });
    const f = chip.dataset.filter;
    slider.querySelectorAll('.rv').forEach((r) => { r.hidden = f !== 'all' && r.dataset.type !== f; });
    slider.scrollTo({ left: 0, behavior: 'smooth' });
  }));

  // Prodamus – ссылки подключим в конце
  document.querySelectorAll('.js-pay').forEach((b) => b.addEventListener('click', (e) => {
    if (b.getAttribute('href') === '#') e.preventDefault();
  }));
})();
