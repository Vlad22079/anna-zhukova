// «Кино» – общий слой движения на GSAP + ScrollTrigger + SplitText + Lenis.
// Пресеты взяты из навыка ui-ux-pro-max (domain: gsap). Всё уважает prefers-reduced-motion.
(function () {
  if (!window.gsap || !window.ScrollTrigger) return;
  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(window.SplitText);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desk = matchMedia('(min-width: 861px) and (pointer: fine)').matches;
  // «спокойный» режим (вариант «Основа»): мягкие появления, без наклонов, параллакса и притяжения
  const calm = document.body.hasAttribute('data-calm');
  document.documentElement.classList.add('cinema');
  if (reduce) return;

  /* 1. Плавная прокрутка (только компьютер) */
  let lenis = null;
  // r48: выключена. Скрипт догонял колесо мыши с задержкой, и прокрутка казалась вязкой.
  // Обычная прокрутка браузера не зависит от нагрузки на страницу.
  const SMOOTH = false;
  if (SMOOTH && desk && window.Lenis) {
    lenis = window.__lenis = new window.Lenis({ lerp: 0.075, wheelMultiplier: 0.9, smoothWheel: true, syncTouch: false });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]'); if (!a) return;
      const id = a.getAttribute('href'); if (id.length < 2) return;
      const t = document.querySelector(id); if (!t) return;
      e.preventDefault(); lenis.scrollTo(t, { offset: t.id === 'about' ? -50 : -10, duration: 1.4 });
    });
  }

  /* 2. Заголовки: буквы поднимаются из-под маски строк */
  $$('[data-split]').forEach((el) => {
    el.removeAttribute('data-split');
    if (!window.SplitText) return;
    const big = !calm && el.textContent.trim().length <= 34;
    const split = new window.SplitText(el, { type: big ? 'lines,words,chars' : 'lines,words', mask: 'lines', linesClass: 'st-line' });
    const parts = big ? split.chars : split.words;
    const inHero = !!el.closest('.hero');
    gsap.from(parts, {
      yPercent: calm ? 60 : 115, rotate: big ? 6 : 0, opacity: 0,
      duration: calm ? 1.3 : big ? 1.1 : 0.9, ease: calm ? 'power3.out' : 'expo.out', stagger: big ? 0.028 : calm ? 0.04 : 0.018,
      delay: inHero ? 0.15 : 0,
      scrollTrigger: inHero ? undefined : { trigger: el, start: 'top 88%', once: true },
      // после появления снимаем маски строк: иначе свечение текста обрезается прямоугольником
      onComplete: () => { try { split.revert(); } catch (e) {} }
    });
  });

  /* 2b. Заголовок построчно (когда внутри строки есть значок) */
  $$('[data-lines]').forEach((el) => {
    [...el.children].forEach((line) => { const w = document.createElement('span'); w.className = 'st-line'; w.style.display = 'block'; w.style.overflow = 'clip'; line.replaceWith(w); w.appendChild(line); });
    gsap.from(el.querySelectorAll('.st-line > *'), { yPercent: 110, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.09, delay: 0.1,
      onComplete: () => el.querySelectorAll('.st-line').forEach((l) => { l.style.overflow = 'visible'; }) });
  });

  /* 3. Фото раскрываются из рамки, внутри – лёгкий наезд камеры */
  $$('[data-wipe]').forEach((fig) => {
    fig.removeAttribute('data-wipe'); fig.removeAttribute('data-zoom');
    const media = fig.querySelector('img,video');
    const r = getComputedStyle(fig).borderTopLeftRadius || '0px';
    gsap.fromTo(fig, { clipPath: `inset(14% 10% 14% 10% round ${r})` }, {
      clipPath: `inset(0% 0% 0% 0% round ${r})`, ease: 'power3.out', duration: 1.4,
      scrollTrigger: { trigger: fig, start: 'top 90%', once: true }
    });
    if (media) gsap.fromTo(media, { scale: 1.28 }, {
      scale: 1, ease: 'none',
      scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: 1.2 }
    });
  });
  $$('[data-zoom]').forEach((z) => z.removeAttribute('data-zoom'));

  /* 4. Лотос: раскрывается через растущий круг, пока к нему приближаешься */
  $$('[data-bloom]').forEach((el) => {
    el.removeAttribute('data-bloom');
    // мягкая маска вместо круга с резким краем: края всегда растворены в фоне.
    // Если в обёртке есть что-то кроме видео, анимируем само видео: маска и масштаб на обёртке
    // изолируют наложение «screen», и тёмный фон ролика проступает прямоугольником.
    const media = el.querySelector(':scope > video, :scope > img');
    const tgt = media && el.children.length > 1 ? media : el;
    tgt.classList.add('bloom-m');
    gsap.fromTo(tgt, { '--bm': 0.25, scale: 0.9 }, {
      '--bm': 1, scale: 1.04, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 95%', end: 'center 45%', scrub: 1.4 }
    });
  });

  /* 5. Первый экран уплывает вглубь при прокрутке */
  const heroIn = document.querySelector('[data-hero-out]');
  if (heroIn) gsap.to(heroIn, {
    scale: calm ? 0.97 : 0.92, yPercent: calm ? 2 : 5, opacity: calm ? 0.85 : 0.6, borderRadius: calm ? 28 : 44, ease: 'none',
    scrollTrigger: { trigger: heroIn, start: 'top top', end: 'bottom top', scrub: 1 }
  });

  /* 6. Многослойный параллакс (декор, не текст) */
  $$('[data-depth]').forEach((el) => {
    if (calm) return;
    gsap.to(el, { yPercent: -100 * (+el.dataset.depth || 0.1), ease: 'none',
      scrollTrigger: { trigger: el.closest('section') || el, start: 'top bottom', end: 'bottom top', scrub: 1.1 } });
  });

  /* 7. Бегущая строка наклоняется от скорости прокрутки */
  const mq = $$('.marquee__in');
  if (mq.length) {
    const skew = gsap.quickTo(mq, 'skewX', { duration: 0.4, ease: 'power3' });
    ScrollTrigger.create({ onUpdate: (s) => skew(gsap.utils.clamp(-12, 12, s.getVelocity() / -260)) });
  }

  /* 8. Списки – ступенькой */
  $$('[data-stagger]').forEach((list) => {
    [...list.children].forEach((c) => { c.classList.remove('rv', 'reveal'); c.classList.add('in', 'is-in'); c.style.transitionDelay = ''; });
    // запуск через IntersectionObserver: срабатывает и у самого низа страницы, куда ScrollTrigger может не дотянуться
    const kids = [...list.children];
    gsap.set(kids, { y: 26, opacity: 0 });
    const show = () => gsap.to(kids, { y: 0, opacity: 1, duration: 0.7, ease: 'power2.out', stagger: 0.07, overwrite: true });
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); show(); } }, { threshold: 0.01 });
    io.observe(list);
    setTimeout(() => { if (list.getBoundingClientRect().top < innerHeight) show(); }, 3000);
  });

  /* 9. Кнопки притягиваются к курсору */
  if (desk && !calm) $$('[data-magnet]').forEach((b) => {
    const x = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3' }), y = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3' });
    b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.28); y((e.clientY - r.top - r.height / 2) * 0.35); });
    b.addEventListener('pointerleave', () => { x(0); y(0); });
  });

  /* 10. Частицы света (canvas) в тёмных блоках – навык ui-styling / canvas */
  // r48: выключены. Холст был во весь блок (до 4000 px в высоту) и перерисовывался каждый кадр.
  const DUST = false;
  if (DUST) $$('[data-particles]').forEach((sec) => {
    const c = document.createElement('canvas'); c.className = 'particles'; c.setAttribute('aria-hidden', 'true');
    sec.prepend(c);
    const ctx = c.getContext('2d'), col = sec.dataset.particles || '230,210,171';
    let w, h, dots = [], on = false, raf;
    const size = () => { const dpr = desk ? Math.min(2, devicePixelRatio || 1) : 1; w = c.width = sec.clientWidth * dpr; h = c.height = sec.clientHeight * dpr; c.style.width = sec.clientWidth + 'px'; c.style.height = sec.clientHeight + 'px';
      dots = Array.from({ length: Math.min(90, Math.round(sec.clientWidth * sec.clientHeight / 26000)) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: (Math.random() * 1.6 + 0.4) * dpr, v: (Math.random() * 0.25 + 0.08) * dpr, a: Math.random() * 0.6 + 0.2, p: Math.random() * 6.28 })); };
    const draw = () => { ctx.clearRect(0, 0, w, h);
      dots.forEach((d) => { d.y -= d.v; d.p += 0.02; if (d.y < -5) { d.y = h + 5; d.x = Math.random() * w; }
        ctx.beginPath(); ctx.arc(d.x + Math.sin(d.p) * 6, d.y, d.r, 0, 6.283); ctx.fillStyle = `rgba(${col},${(d.a * (0.6 + 0.4 * Math.sin(d.p))).toFixed(3)})`; ctx.fill(); });
      if (on) raf = requestAnimationFrame(draw); };
    size(); addEventListener('resize', size);
    new IntersectionObserver(([e]) => { on = e.isIntersecting; cancelAnimationFrame(raf); if (on) draw(); }).observe(sec);
  });

  // страховка: если кадры не идут (превью, скрытая вкладка) – показать финальное состояние
  setTimeout(() => {
    if (document.timeline && document.timeline.currentTime > 400) return;
    document.getAnimations().forEach((a) => { try { a.finish(); } catch (e) {} });
    gsap.globalTimeline.getChildren(true, true, false).forEach((t) => { if (!t.scrollTrigger) t.progress(1); });
  }, 2500);

  // пересчёт после загрузки картинок и шрифтов
  addEventListener('load', () => ScrollTrigger.refresh());
  if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
  // высота страницы меняется (догружаются фото) – пересчитать точки срабатывания
  let rt; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { if (lenis) lenis.resize(); ScrollTrigger.refresh(true); }, 200); }).observe(document.body);
  // у самого низа страницы показать всё, до чего прокрутка уже не дотянется
  const tail = () => {
    if (scrollY < ScrollTrigger.maxScroll(window) - 80) return;
    ScrollTrigger.getAll().forEach((st) => { if (st.animation && st.animation.progress() === 0) st.animation.progress(1); });
  };
  addEventListener('scroll', tail, { passive: true });
})();
