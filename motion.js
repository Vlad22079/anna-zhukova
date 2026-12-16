// Общий слой движения и базовых правил (design-system/BASE-RULES.md).
// Всё, что здесь анимируется, видно и без скрипта: классы скрытия ставятся только после запуска.
(function () {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = () => innerWidth < 861;

  /* --- правило: текст на телефоне ≥ 16 px (кроме коротких меток капсом) --- */
  const fixSizes = () => {
    $$('main p, main li, main dd, main figcaption, main blockquote p, footer p').forEach((el) => {
      if (el.dataset.fs) { el.style.fontSize = mobile() ? el.dataset.fs : ''; return; }
      if (!mobile()) return;
      const cs = getComputedStyle(el);
      const fs = parseFloat(cs.fontSize);
      const label = cs.textTransform === 'uppercase' || parseFloat(cs.letterSpacing) > 0.8 || el.textContent.trim().length < 28;
      if (fs < 16 && !label) { el.dataset.fs = '16px'; el.style.fontSize = '16px'; }
    });
  };
  fixSizes(); addEventListener('resize', fixSizes);

  // страховка для CSS-анимаций первого экрана: если кадры не идут – сразу финальное состояние
  setTimeout(() => {
    if (document.timeline && document.timeline.currentTime > 400) return;
    document.getAnimations().forEach((a) => { try { if (a.effect && a.effect.getTiming().iterations !== Infinity) a.finish(); } catch (e) {} });
  }, 2500);

  if (reduce) { $$('video[data-autovideo]').forEach((v) => { v.removeAttribute('autoplay'); v.pause(); }); return; }

  /* --- разбивка заголовков на слова для подъёма из-под маски --- */
  $$('[data-split]').forEach((el) => {
    let k = 0;
    const walk = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((w) => {
          if (!w) return;
          if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
          const s = document.createElement('span'); s.className = 'wd';
          const i = document.createElement('i'); i.textContent = w; i.style.setProperty('--k', k++);
          s.appendChild(i); frag.appendChild(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !n.matches('svg,img,br')) walk(n);
    });
    walk(el); el.classList.add('split');
  });

  /* --- появление: заголовки и вытирание фото --- */
  const targets = $$('[data-split],[data-wipe]');
  document.documentElement.classList.add('motion-ready');
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
  targets.forEach((t) => io.observe(t));
  // страховка: ничего не остаётся скрытым
  setTimeout(() => targets.forEach((t) => { if (t.getBoundingClientRect().top < innerHeight * 1.2) t.classList.add('in'); }), 1600);

  /* --- видео: играет только на экране --- */
  const vids = $$('video[data-autovideo]');
  const vio = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } else v.pause();
  }), { rootMargin: '500px 0px' });
  vids.forEach((v) => { v.muted = true; vio.observe(v); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) vids.forEach((v) => v.pause()); });

  /* --- привязка к прокрутке: увеличение фото и «раскрытие» лотоса --- */
  const zooms = $$('[data-zoom]'), blooms = $$('[data-bloom]');
  let tick = false;
  const run = () => {
    tick = false;
    const vh = innerHeight;
    zooms.forEach((z) => {
      const r = z.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      z.style.setProperty('--z', (1.14 - p * 0.14).toFixed(4));
    });
    blooms.forEach((b) => {
      const r = b.getBoundingClientRect(); if (r.bottom < -200 || r.top > vh + 200) return;
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.9)));
      b.style.setProperty('--b', (0.82 + p * 0.2).toFixed(4));
      b.style.setProperty('--bo', Math.min(1, 0.35 + p * 0.9).toFixed(3));
    });
  };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(run); } }, { passive: true });
  run();
})();
