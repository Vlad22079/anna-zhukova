// Общие приёмы «ведения по сайту» для всех 4 вариантов.
// Включаются data-атрибутами, оформление – в CSS каждого варианта.
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const raf = (fn) => { let t = false; return () => { if (t) return; t = true; requestAnimationFrame(() => { fn(); t = false; }); }; };

  /* ---------- главы ---------- */
  const chapters = $$('[data-chapter]');
  chapters.forEach((s, i) => { if (!s.id) s.id = 'ch-' + (i + 1); });

  // 1. полоса прогресса
  const bar = $('[data-progress]');
  // 2. рейка глав
  const rail = $('[data-rail]');
  let railLinks = [];
  if (rail && chapters.length) {
    rail.innerHTML = chapters.map((s, i) =>
      `<a href="#${s.id}" class="rail__i"><span class="rail__n">${String(i + 1).padStart(2, '0')}</span><span class="rail__t">${s.dataset.chapter}</span></a>`).join('');
    railLinks = $$('a', rail);
  }
  // 3. «дальше» в конце каждой главы
  if (document.body.hasAttribute('data-next')) {
    chapters.forEach((s, i) => {
      const nx = chapters[i + 1]; if (!nx) return;
      const a = document.createElement('a');
      a.className = 'next'; a.href = '#' + nx.id;
      a.innerHTML = `<span class="next__l">Дальше</span><span class="next__t">${nx.dataset.chapter}</span><span class="next__a" aria-hidden="true">↓</span>`;
      s.appendChild(a);
    });
  }
  // 4. закреплённая кнопка (телефон)
  const sticky = $('[data-sticky-cta]');
  const hero = chapters[0];
  const endZone = $('[data-sticky-hide]');

  // r46: сначала все замеры, потом запись и только если что-то поменялось.
  // Раньше каждый кадр писалась переменная --scroll на <html> (нигде не используется) –
  // это пересчитывало стили всей страницы и давало рывки прокрутки.
  let prevCur = -1, prevBar = null, prevShow = null;
  const onScroll = () => {
    const vh = innerHeight;
    const h = document.documentElement.scrollHeight - vh;
    const p = h > 0 ? scrollY / h : 0;
    let cur = 0;
    for (let i = 0; i < chapters.length; i++) { if (chapters[i].getBoundingClientRect().top < vh * 0.45) cur = i; else break; }
    const hb = hero ? hero.getBoundingClientRect().bottom : 0;
    const atEnd = sticky && endZone ? endZone.getBoundingClientRect().top < vh : false;
    const sr = scrubs.map((el) => el.getBoundingClientRect());
    // запись
    if (bar) bar.style.transform = `scaleX(${p.toFixed(4)})`;
    if (cur !== prevCur) {
      prevCur = cur;
      railLinks.forEach((a, i) => a.classList.toggle('on', i === cur));
      if (rail) rail.style.setProperty('--cur', cur);
      document.body.dataset.cur = cur + 1;
    }
    if (hero) { const on = hb < 90; if (on !== prevBar) { prevBar = on; document.body.classList.toggle('bar-on', on); } }
    if (sticky && hero) { const show = hb < 0 && !atEnd; if (show !== prevShow) { prevShow = show; sticky.classList.toggle('show', show); } }
    scrub(sr, vh);
  };

  /* ---------- 5. текст, проявляющийся при чтении ---------- */
  const scrubs = $$('[data-scrub]');
  scrubs.forEach((el) => {
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((w) => {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
            const sp = document.createElement('span'); sp.className = 'w'; sp.textContent = w; frag.appendChild(sp);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
    el._w = $$('.w', el);
  });
  function scrub(rects, vh) {
    scrubs.forEach((el, k) => {
      const r = rects ? rects[k] : el.getBoundingClientRect();
      const H = vh || innerHeight;
      const start = H * 0.9, end = H * 0.55;
      const p = Math.min(1, Math.max(0, (start - r.top) / (start - end + r.height * 0.3)));
      const n = Math.round(p * el._w.length);
      if (n === el._n) return; // ничего не изменилось – не трогаем слова
      const lo = Math.min(n, el._n ?? 0), hi = Math.max(n, el._n ?? el._w.length);
      for (let i = lo; i < hi; i++) el._w[i].classList.toggle('lit', i < n);
      el._n = n;
    });
  }

  /* ---------- 6. горизонтальная лента с закреплением ---------- */
  $$('[data-hscroll]').forEach((sec) => {
    const track = $('[data-track]', sec);
    if (!track) return;
    const fit = () => {
      if (innerWidth < 861 || reduce) { sec.style.height = ''; track.style.transform = ''; sec.classList.remove('hs-on'); return; }
      sec.classList.add('hs-on');
      const extra = Math.max(0, track.scrollWidth - track.parentElement.clientWidth);
      sec.style.height = `calc(100vh + ${extra}px)`;
      sec._extra = extra;
    };
    const move = () => {
      if (!sec._extra) return;
      const r = sec.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / sec._extra));
      track.style.transform = `translateX(${-p * sec._extra}px)`;
    };
    fit(); addEventListener('resize', fit); addEventListener('scroll', raf(move), { passive: true });
  });

  /* ---------- 7. «карта дня» ---------- */
  // Настоящие карты колоды – только лицевые стороны (рисунки)
  const CARDS = [
    ['Лотос', '', 'lotos'], ['Пихта', '', 'pihta'], ['Кедр', '', 'kedr'], ['Герань', '', 'geran'], ['Жасмин', '', 'zhasmin'],
    ['Апельсин', '', 'apelsin'], ['Розмарин', '', 'rozmarin'], ['Лимон', '', 'limon'], ['Корица', '', 'korica'], ['Тимьян', '', 'timyan']];
  const BOT = 'https://t.me/put_lotosa_bot';
  $$('[data-draw]').forEach((box) => {
    box.innerHTML = `
      <div class="draw__deck" aria-live="polite" role="button" tabindex="0" aria-label="Вытянуть карту дня">
        ${[0, 1, 2, 3, 4].map((i) => `<div class="dcard" style="--i:${i}"><div class="dcard__in"><div class="dcard__back"><img src="img/cards/face-${['kedr', 'geran', 'pihta', 'zhasmin', 'apelsin'][i]}.webp" alt="" width="640" height="961"></div><div class="dcard__face"><img alt="" width="640" height="961"></div></div></div>`).join('')}
      </div>
      <div class="draw__ctl">
        <p class="draw__hint">Нажми на колоду, чтобы вытянуть карту дня.</p>
        <a class="draw__btn" href="${BOT}" target="_blank" rel="noopener">Попробовать карты</a>
      </div>`;
    const deck = $('.draw__deck', box), cards = $$('.dcard', box), hint = $('.draw__hint', box);
    let last = -1;
    const draw = () => {
      box.classList.remove('drawn'); box.classList.add('shuffle');
      cards.forEach((c) => c.classList.remove('chosen'));
      setTimeout(() => {
        box.classList.remove('shuffle');
        let k; do { k = Math.floor(Math.random() * CARDS.length); } while (k === last && CARDS.length > 1); last = k;
        const [name, text, file] = CARDS[k], c = cards[2], img = $('.dcard__face img', c);
        img.src = `img/cards/face-${file}.webp`; img.alt = `Карта «${name}»`;
        hint.textContent = 'Нажми ещё раз, чтобы вытянуть другую карту.';
        c.classList.add('chosen'); box.classList.add('drawn');
      }, reduce ? 0 : 700);
    };
    deck.addEventListener('click', draw);
    deck.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); draw(); } });
  });

  addEventListener('scroll', raf(onScroll), { passive: true });
  addEventListener('resize', raf(onScroll));
  onScroll();
})();
