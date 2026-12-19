// «Основа»: выбор объёма у состава «Тебе можно» меняет цену, фото и товар у кнопки оплаты.
(function () {
  document.querySelectorAll('[data-product-card]').forEach((card) => {
    const price = card.querySelector('[data-vol-price]'), btn = card.querySelector('[data-vol-btn]');
    const img = card.querySelector('[data-vol-img]');
    const vials = card.querySelectorAll('[data-vial]');
    const radios = [...card.querySelectorAll('input[name="vol"]')];
    const sync = () => {
      const r = radios.find((x) => x.checked); if (!r) return;
      price.textContent = r.dataset.price; btn.dataset.product = r.dataset.product;
      if (img && r.dataset.img && !img.src.endsWith(r.dataset.img)) img.src = r.dataset.img;
      vials.forEach((v) => v.classList.toggle('is-on', r.dataset.product.endsWith(v.dataset.vial + 'ml')));
    };
    // миниатюры флаконов тоже переключают объём
    vials.forEach((v) => v.addEventListener('click', () => {
      const r = radios.find((x) => x.dataset.product.endsWith(v.dataset.vial + 'ml'));
      if (r) { r.checked = true; sync(); }
    }));
    card.addEventListener('change', sync); sync();
  });
})();

// Canvas UI · Ripple: круги по воде над лотосом. Только компьютер, без «уменьшить движение».
(function () {
  const flower = document.querySelector('.lotus__flower');
  if (!flower || !window.CanvasUIRipple) return;
  if (!matchMedia('(min-width: 861px) and (pointer: fine)').matches) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const source = document.createElement('canvas');
  const output = document.createElement('canvas');
  output.className = 'ripple-out'; output.setAttribute('aria-hidden', 'true');
  flower.appendChild(output);
  const inst = window.CanvasUIRipple.createRipple({ source, content: flower, output }, {
    trigger: 'hover', amplitude: 0.35, speed: 0.5, wavelength: 90, rings: 2, decay: 1.4,
    refraction: 0, dispersion: 0.25, shine: 0.55, interval: 0
  });
  if (!inst) { output.remove(); return; }
  // один мягкий круг, когда лотос впервые показался
  new IntersectionObserver(([e], io) => {
    if (!e.isIntersecting) return; io.disconnect();
    const r = output.getBoundingClientRect();
    setTimeout(() => inst.splash(r.width / 2, r.height * 0.62, 0.6), 900);
  }, { threshold: 0.5 }).observe(flower);
})();

// React Bits · LightRays: живые лучи в тёмных блоках «Пути Лотоса» вместо нарисованного луча.
(function () {
  if (!window.LightRays) return; // r48: скрипт лучей больше не подключён, вместо него нарисованный луч
  // телефон: без живых лучей – WebGL во время прокрутки дёргает экран
  if (!matchMedia('(min-width: 861px) and (pointer: fine)').matches) return;
  const desk = matchMedia('(min-width: 861px) and (pointer: fine)').matches;
  const cfg = {
    '#lotus':    { raysColor: '#E6D2AB', raysSpeed: 0.45, lightSpread: 0.55, rayLength: 1.6, intensity: 0.85, glow: 0.5, haze: 0.3, fadeDistance: 0.9 }
  };
  Object.entries(cfg).forEach(([sel, o]) => {
    const sec = document.querySelector(sel); if (!sec) return;
    const host = document.createElement('div'); host.className = 'light-rays'; host.setAttribute('aria-hidden', 'true');
    sec.prepend(host);
    const inst = window.LightRays.mount(host, Object.assign({
      followMouse: desk, mouseInfluence: 0.08, cursorShadow: false, clickPulse: false,
      saturation: 0.9, maxDevicePixelRatio: desk ? 1.5 : 1
    }, o));
    if (inst) sec.classList.add('has-rays'); else host.remove();
  });
})();

// React Bits (сборка src/rb-entry.jsx → vendor-reactbits.js). Все настройки – тихие, в палитре Анны.
(function () {
  const RB = window.RB; if (!RB) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const desk = matchMedia('(min-width: 861px) and (pointer: fine)').matches;
  const $ = (s) => document.querySelector(s);
  // фон внутри блока: слой под содержимым
  const bg = (sec, name, props, cls = '') => {
    if (!sec) return null;
    const host = document.createElement('div'); host.className = 'rb-bg ' + cls; host.setAttribute('aria-hidden', 'true');
    sec.classList.add('rb-host'); sec.prepend(host);
    return RB.mount(name, host, props);
  };
  const PLUM = '#2A1645', VIOLET = '#7A45D6', LAV = '#DCCDF2', GOLD = '#E6D2AB';

  // Главный экран: свои лепестки и орбита (ниже), курсорные эффекты там не нужны

  // Мой подход – за курсором тянутся фото из мира Анны (ImageTrail)
  if (desk) bg($('#about'), 'ImageTrail', { items: ['img/v11/tebe-5ml-gen.webp', 'img/v11/tebe-2ml-gen.webp', 'img/v2/cards.webp', 'img/v11/pouch.webp', 'img/v2/approach.webp', 'img/v11/box-set.webp'], size: 150, radius: 18, threshold: 120, lifetime: 0.55, rotation: 4 }, 'rb-bg--trail');

  // телефон: живые WebGL-фоны выключены, чтобы прокрутка шла плавно; ниже остаются только лёгкие вещи
  // r48: на компьютере тоже выключены – вместе они грузили видеокарту
  const live = false;
  // Предзаказ – боковые лучи (SideRays) вместо прежних
  if (live) bg($('#preorder'), 'SideRays', { rayColor1: GOLD, rayColor2: '#C8B2F5', blend: 0.55, origin: 'top-right', speed: 0.8, intensity: 0.9, spread: 1.6, density: 4, glow: 0.7, dust: 0.25, followMouse: desk, mouseInfluence: 0.2, maxDevicePixelRatio: desk ? 1.5 : 1 });

  // Плашка «Свой персональный аромат» – медленные волны (GradientWaves)
  if (live) bg($('.own'), 'GradientWaves', { horizonColor: VIOLET, waveColor: '#C8B2F5', crestColor: GOLD, speed: 0.18, amplitude: 1.6, brightness: 0.75, opacity: 0.55, grain: 0.08, quality: 'low', mouseInteraction: desk, mouseStrength: 0.3, swellOnClick: false, dpr: 1 });

  // Игра «Путь Лотоса» – тёмный блок с нитями-волокнами (GhostFibers)
  if (live) bg($('#game'), 'GhostFibers', { glowColor: '#B79BE8', secondaryColor: GOLD, speed: 0.25, threads: 48, glow: 0.6, brightness: 0.8, vignette: 0.45, particles: 0.3, sparkle: 0.3, grain: 0.04, mouseInteraction: desk, pulseOnClick: false });

  // Отзывы – лёгкая стайка точек у курсора (SwarmCursor)
  if (desk) bg($('#reviews'), 'SwarmCursor', { count: 180, size: 2, color: '#B79BE8', accentColor: GOLD, spread: 70, speed: 0.6, swirl: 0.4, trail: 0.4, idle: 'roam', clickEffect: 'none', hideCursor: false, intro: false, lightMode: true, dpr: 1.5 });

  // Контакты – тонкие нити (WebThreads), светлая версия
  if (live) bg($('#start'), 'WebThreads', { colors: ['#B79BE8', GOLD], coreColor: '#FFFFFF', lightMode: true, threadCount: 5, speed: 0.12, brightness: 0.5, opacity: 0.5, glow: 0.015, grain: 0.03, mouseInteraction: desk, mouseStrength: 0.3, pulseOnClick: false, dpr: 1 });


  // Подвал – луч света проходит через крупную подпись (21st.dev · Beam Wordmark Footer)
  const foot = $('[data-beam-footer]');
  if (foot) RB.mount('BeamWordmarkFooter', foot, {
    brand: 'Анна Жукова', wordmark: 'Анна Жукова', company: 'Анна Жукова',
    socials: [], credits: [],
    columns: [
      { title: 'Разделы', links: [
        { label: 'Обо мне', href: '#about' }, { label: 'Индивидуальная работа', href: '#work' },
        { label: 'Путь Лотоса', href: '#lotus' }, { label: 'Отзывы', href: '#reviews' }, { label: 'Контакты', href: '#contacts' } ] },
      { title: 'Документы', links: [
        { label: 'Публичная оферта', href: 'https://docs.google.com/document/d/1gV1cqTJIpaQVePzlMiYbjq21DVAG11JJ/edit?usp=sharing' }, { label: 'Политика конфиденциальности', href: 'https://docs.google.com/document/d/1U9LVipeN7I10O1_8PVupAUYw9RH542EM/edit?usp=sharing' }, { label: 'Согласие на обработку персональных данных', href: 'https://docs.google.com/document/d/1v9lH-kX9lsJ_04wVbl9wr4CNBOH5hH1v/edit?usp=sharing' }, { label: 'Согласие на рассылку', href: 'https://docs.google.com/document/d/1HreQI72Qop2heZgHqATMCNRs_UAHRrkK/edit?usp=sharing' } ] }
    ],
    background: '#0E0818', ink: '#F3ECFA', muted: '#A99BBD', accent: '#E6D2AB',
    wordTop: '#7B58B8', wordFoot: '#140A22',
    fontSans: '"Manrope", system-ui, sans-serif', wordWeight: 300, cut: 0.3
  });
})();

// Погружение: при прокрутке камера медленно «уходит под воду» вслед за картами
(function () {
  const v = document.querySelector('.dive__main');
  if (!v || !window.gsap || !window.ScrollTrigger || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.fromTo(v, { scale: 0.92, opacity: 0.6 }, { scale: 1.06, opacity: 1, ease: 'none',
    scrollTrigger: { trigger: '.dive', start: 'top bottom', end: 'bottom top', scrub: 1.2 } });
})();

// ── Главный экран: Анна в центре, вокруг неё в 3D всегда идут стеклянные плашки (их можно крутить курсором или пальцем), стеклянные лепестки мягко плывут и уступают курсору ──
(() => {
  const ring = document.querySelector('[data-ring]');
  if (!ring) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const box = ring.querySelector('[data-petals]');
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(ring);

  /* лепестки: доля ширины, доля высоты, размер, поворот, размытие (глубина), перед Анной (1) или за ней (0) */
  const spec = [
    [.04, .14, 118, -28, 0, 0], [.84, .08, 86, 34, 1.4, 0], [.9, .46, 124, 62, 0, 1], [-.02, .56, 72, -70, 2.2, 0],
    [.14, .82, 96, -120, 0, 1], [.8, .8, 64, 150, 1.6, 0],
    [.06, .36, 44, 120, 0, 1], [.72, .62, 30, 20, 0, 1],
    [.88, .66, 36, -100, 0.8, 1], [.76, .7, 210, -38, 0, 1]
  ];
  const petals = spec.map(([fx, fy, w, r, bl, front], i) => {
    const el = document.createElement('span');
    el.className = 'gpetal' + (front ? ' gpetal--front' : '');
    el.style.cssText = `--b:${bl}px;--o:${bl ? .66 : .92};--pd:${.3 + i * .09}s`;
    el.innerHTML = '<img src="img/v2/petal.webp" alt="">';
    (front ? ring : box).appendChild(el);
    // у каждого свой медленный «вдох»: амплитуда и период плавания
    return { el, fx, fy, w, r, x: 0, y: 0, hx: 0, hy: 0, vx: 0, vy: 0, rot: 0,
      ph: i * 1.7, amp: 4 + (i % 4) * 2.5, per: 5200 + (i % 5) * 900 };
  });
  let mx = -1e4, my = -1e4, k = 1, blocks = [];
  const hits = (x, y, s) => blocks.some((b) => x < b.r && x + s > b.l && y < b.b && y + s > b.t);
  const layout = () => {
    const W = ring.offsetWidth, H = ring.offsetHeight; k = Math.min(1, W / 620);
    const R = ring.getBoundingClientRect(), pad = 14;
    blocks = [...document.querySelectorAll('.hero4__l > *, .hero4__r > *, .hero4__name')].map((el) => el.getBoundingClientRect())
      .filter((b) => b.width && b.height)
      .map((b) => ({ l: b.left - R.left - pad, r: b.right - R.left + pad, t: b.top - R.top - pad, b: b.bottom - R.top + pad }));
    // полоса, по которой ходят плашки направлений: лепестки её не перекрывают
    const gl = [...ring.querySelectorAll('.gl')].map((el) => el.getBoundingClientRect());
    if (gl.length) blocks.push({ l: -1e4, r: 1e4, t: Math.min(...gl.map((g) => g.top)) - R.top - 30, b: Math.max(...gl.map((g) => g.bottom)) - R.top + 30 });
    petals.forEach((p) => {
      const sz = p.w * k;
      p.el.style.setProperty('--s', sz + 'px');
      p.hx = p.fx * W; p.hy = p.fy * H;
      // дом лепестка не должен лежать на тексте: ищем ближайшее свободное место, иначе прячем
      if (hits(p.hx, p.hy, sz)) {
        let ok = false;
        for (let d = 20; d < W && !ok; d += 20) for (const [dx, dy] of [[d, 0], [-d, 0], [0, -d], [d * .7, -d * .7], [-d * .7, -d * .7]]) {
          const x = p.hx + dx, y = p.hy + dy;
          if (x > -sz * .3 && x < W - sz * .7 && y > -sz * .3 && !hits(x, y, sz)) { p.hx = x; p.hy = y; ok = true; break; }
        }
        p.el.style.display = ok ? '' : 'none';
      } else p.el.style.display = '';
      if (!p.init || hits(p.x, p.y, sz)) { p.x = p.hx; p.y = p.hy; p.vx = p.vy = 0; p.init = 1; }
    });
  };
  const stepPetals = (now) => {
    petals.forEach((p) => {
      const t = now / p.per + p.ph;
      const tx = p.hx + Math.sin(t) * p.amp, ty = p.hy + Math.cos(t * .8) * p.amp * .7;
      const c = p.w * k / 2, dx = p.x + c - mx, dy = p.y + c - my, d = Math.hypot(dx, dy), rad = 150;
      // мягко: слабое отталкивание, медленная пружина, сильное «вязкое» затухание
      if (d < rad && d > .1) { const f = (1 - d / rad) ** 2 * .55; p.vx += dx / d * f; p.vy += dy / d * f; }
      p.vx += (tx - p.x) * .006; p.vy += (ty - p.y) * .006;
      p.vx *= .93; p.vy *= .93;
      const nx = p.x + p.vx, ny = p.y + p.vy, sz = p.w * k;
      if (hits(nx, ny, sz)) { p.vx *= -.3; p.vy *= -.3; } else { p.x = nx; p.y = ny; }
      p.rot += ((p.vx * 2.2 + Math.sin(t * .6) * 6) - p.rot) * .04;
      p.el.style.transform = `translate3d(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px,0) rotate(${(p.r + p.rot).toFixed(2)}deg)`;
    });
  };
  const sec = ring.closest('section');
  if (!reduce) {
    sec.addEventListener('pointermove', (e) => { const r = ring.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    sec.addEventListener('pointerleave', () => { mx = my = -1e4; });
  }
  addEventListener('resize', layout); layout();
  addEventListener('load', layout); if (document.fonts) document.fonts.ready.then(layout);

  /* плашки: эллипс в перспективе – сзади меньше, бледнее и за Анной, спереди крупнее и перед ней */
  const items = [...ring.querySelectorAll('.gl')];
  const BASE = .00016;                       // ≈ 40 с на круг
  let ang = .35, vel = BASE, hover = false, drag = null, moved = 0;
  // круг вокруг Анны: по бокам плашки идут медленно (всегда видны – две слева, две справа),
  // а за ней и перед ней проскакивают быстро: зашла за неё справа – тут же вышла слева
  const anna = ring.querySelector('.ring__anna');
  // r50: ход почти ровный по всему кругу. Угол берём из таблицы длины дуги: раньше по бокам плашки шли
  // со скоростью 9 px/с, а спереди 122, и это выглядело как остановки
  const N = 720; let tab = null, tabKey = '';
  const arc = (rx, ry) => {
    const key = rx.toFixed(0) + ':' + ry.toFixed(0); if (key === tabKey) return; tabKey = key;
    const d = [0];
    for (let i = 1; i <= N; i++) { const a = (i - .5) / N * Math.PI * 2; d[i] = d[i - 1] + Math.hypot(rx * Math.cos(a), ry * 1.6 * Math.sin(a)); }
    tab = new Float32Array(N + 1);
    for (let i = 0, j = 0; i <= N; i++) { const s = i / N * d[N]; while (j < N - 1 && d[j + 1] < s) j++; tab[i] = (j + (s - d[j]) / (d[j + 1] - d[j])) / N * Math.PI * 2; }
  };
  const even = (p) => { const u = ((p / (Math.PI * 2)) % 1 + 1) % 1 * N, i = Math.min(N - 1, u | 0); return tab[i] + (tab[i + 1] - tab[i]) * (u - i); };
  const place = () => {
    const W = ring.offsetWidth, H = ring.offsetHeight, mob = W < 860;
    const gw = items[0].offsetWidth;
    // широкий круг у основания: от левого края до правого, за Анной и перед ней – ниже лица
    const rx = mob ? W / 2 - gw / 2 - 4 : W / 2 - gw / 2 - Math.max(24, W * .03);
    const ry = mob ? 64 : Math.min(84, H * .095);
    if (!mob) arc(rx, ry);
    items.forEach((o, i) => {
      // на телефоне круг узкий: небольшой сдвиг нужен, чтобы передние плашки не наезжали друг на друга
      const p = ang + i * Math.PI / 2, t = mob ? p + .14 * Math.sin(2 * p) : even(p), z = Math.cos(t);
      const x = Math.sin(t) * rx, y = z * ry, sc = .8 + (z + 1) * .12;
      o.style.transform = `perspective(1000px) translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotateY(${(Math.sin(t) * -10).toFixed(2)}deg) scale(${sc.toFixed(4)})`;
      o.style.zIndex = z > 0 ? 6 : 3;
      o.style.opacity = (.6 + (z + 1) * .2).toFixed(3);
    });
  };
  // перетаскивание: крутит круг, после отпускания он плавно возвращается к своему ходу
  ring.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    drag = { x: e.clientX, t: performance.now(), id: e.pointerId }; moved = 0;
  });
  addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const now = performance.now(), dx = e.clientX - drag.x, dt = Math.max(now - drag.t, 1);
    moved += Math.abs(dx);
    if (moved > 6) { ring.classList.add('is-drag'); if (!ring.hasPointerCapture(e.pointerId)) try { ring.setPointerCapture(e.pointerId); } catch (_) {} }
    const da = dx / (ring.offsetWidth * .5);
    ang += da; vel = vel * .5 + (da / dt) * .5;
    drag.x = e.clientX; drag.t = now;
  });
  const end = () => { if (!drag) return; drag = null; setTimeout(() => ring.classList.remove('is-drag'), 0); };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
  // после перетаскивания не переходить по плашке случайно
  ring.addEventListener('click', (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true);
  ring.addEventListener('dragstart', (e) => e.preventDefault());
  items.forEach((o) => {
    o.addEventListener('pointerenter', () => { hover = true; });
    o.addEventListener('pointerleave', () => { hover = false; });
    o.addEventListener('focus', () => { hover = true; });
    o.addEventListener('blur', () => { hover = false; });
  });

  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(now - last, 60); last = now;
    if (visible) {
      if (!reduce) {
        if (!drag) {
          const target = hover ? BASE * .5 : BASE;           // под курсором идут вдвое медленнее, но не встают
          vel += (target - vel) * Math.min(1, dt * .0025);   // инерция после броска гаснет плавно
          ang += vel * dt;
        }
        stepPetals(now);
      }
      place();
    }
    requestAnimationFrame(frame);
  };
  if (reduce) petals.forEach((p) => { p.el.style.transform = `translate(${p.hx}px,${p.hy}px) rotate(${p.r}deg)`; });
  requestAnimationFrame(frame);
})();

// ── Меню показывает, в каком разделе ты сейчас ──
(() => {
  const map = [['#about', ['#about', '.story']], ['#work', ['#consult']], ['#aroma', ['#aroma']], ['#lotus', ['#lotus', '.kit', '#preorder', '#lotus-more', '#daycard', '.faq']], ['#game', ['#game']], ['#reviews', ['#reviews']], ['#contacts', ['#start']]];
  const links = map.map(([h, sel]) => [document.querySelector(`.bar__nav a[href="${h}"]`), sel.map(s => document.querySelector(s)).filter(Boolean)]);
  const upd = () => {
    const y = innerHeight * 0.4; let cur = null;
    links.forEach(([a, els]) => els.forEach(el => { const r = el.getBoundingClientRect(); if (r.top < y && r.bottom > y) cur = a; }));
    links.forEach(([a]) => a && a.classList.toggle('is-here', a === cur));
  };
  addEventListener('scroll', upd, { passive: true }); upd();
  // после раскрытия плашки пересчитать триггеры прокрутки
  document.addEventListener('toggle', e => { if (e.target.matches && e.target.matches('details') && window.ScrollTrigger) setTimeout(() => ScrollTrigger.refresh(), 480); }, true);
})();

/* Инструменты консультации: полоса раскрывается под курсором */
(() => {
  document.querySelectorAll('[data-tstrip]').forEach((strip) => {
    const items = [...strip.children];
    const open = (el) => items.forEach((x) => x.classList.toggle('is-open', x === el));
    items.forEach((el) => {
      el.addEventListener('mouseenter', () => open(el));
      el.addEventListener('focus', () => open(el));
      el.addEventListener('click', () => open(el));
    });
  });
})();

/* О консультации: вкладки, «фокус» сводится к точке при смене */
(() => {
  document.querySelectorAll('[data-cinfo]').forEach((box) => {
    const tabs = [...box.querySelectorAll('[role=tab]')], panels = [...box.querySelectorAll('[role=tabpanel]')];
    const go = (i, focus) => {
      tabs.forEach((t, k) => { const on = k === i; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
      panels.forEach((p, k) => { p.hidden = k !== i; });
      box.style.setProperty('--step', i);
      box.classList.remove('pulse'); void box.offsetWidth; box.classList.add('pulse');
      if (focus) tabs[i].focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => go(i));
      t.addEventListener('keydown', (e) => {
        const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { e.preventDefault(); go((i + d + tabs.length) % tabs.length, true); }
      });
    });
  });
})();

/* Комплект: колода «раскрывается» веером за фотографиями при прокрутке */
(() => {
  const fly = document.querySelector('[data-kit-fly]');
  if (!fly) return;
  const cards = [...fly.children], n = cards.length;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let t = false;
  const paint = () => {
    t = false;
    const r = fly.parentElement.getBoundingClientRect();
    const p = reduce ? 1 : Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height * .5)));
    const W = fly.offsetWidth;
    cards.forEach((c, i) => {
      const k = i - (n - 1) / 2;
      const x = k * (W / (n + 1)) * p, y = Math.abs(k) * 14 * p - 20 * p, rot = k * 9 * p;
      c.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${rot.toFixed(1)}deg)`;
    });
  };
  addEventListener('scroll', () => { if (!t) { t = true; requestAnimationFrame(paint); } }, { passive: true });
  addEventListener('resize', paint); paint();
})();

/* «Точка ясности»: большая плотная сливовая точка из частиц – под курсором рассыпается, потом собирается */
(() => {
  const box = document.querySelector('[data-pdot]');
  if (!box) return;
  const cv = box.querySelector('canvas'), ctx = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, R = 0, dpr = 1, n = 0, run = false, raf = 0, mx = -1e4, my = -1e4, S = 3;
  let HX, HY, X, Y, VX, VY, J;
  const COL = '#3B1D62';
  const build = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    const bw = box.clientWidth, bh = box.clientHeight;
    R = Math.min(bh, bw) * .5 - 2;
    const P = Math.round(R * .75);                   // запас вокруг: разлетевшиеся частицы не обрезаются краем холста
    cv.style.inset = -P + 'px'; cv.style.width = bw + 2 * P + 'px'; cv.style.height = bh + 2 * P + 'px';
    W = bw + 2 * P; H = bh + 2 * P;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    box.style.setProperty('--r', R + 'px');
    S = R > 200 ? 3.4 : 2.8;                          // шаг сетки; частица чуть больше шага – точка сплошная
    const cells = [];
    const Ri = R - S * .7;
    for (let y = -R; y <= R; y += S) for (let x = -R; x <= R; x += S) if (x * x + y * y <= Ri * Ri) cells.push(x, y);
    // ровный край: два кольца частиц по окружности
    for (const rr of [R - S * .5, R - S * 1.1]) { const m = Math.round(2 * Math.PI * rr / (S * .55)); for (let j = 0; j < m; j++) { const a = j / m * 6.2832; cells.push(Math.cos(a) * rr, Math.sin(a) * rr); } }
    n = cells.length / 2;
    HX = new Float32Array(n); HY = new Float32Array(n); X = new Float32Array(n); Y = new Float32Array(n);
    VX = new Float32Array(n); VY = new Float32Array(n); J = new Float32Array(n);
    for (let i = 0; i < n; i++) { HX[i] = X[i] = W / 2 + cells[2 * i]; HY[i] = Y[i] = H / 2 + cells[2 * i + 1]; J[i] = .25 + Math.random() * 1.5; }
  };
  const ink = box.querySelector('.pdot__ink');
  const step = () => {
    ctx.clearRect(0, 0, W, H);
    const rad = Math.max(150, R * .85), rad2 = rad * rad, sz = S * 1.08, h = sz / 2;
    let moved = 0;
    ctx.fillStyle = COL; ctx.beginPath();
    for (let i = 0; i < n; i++) {
      let x = X[i], y = Y[i], vx = VX[i], vy = VY[i];
      const dx = x - mx, dy = y - my, d2 = dx * dx + dy * dy;
      if (d2 < rad2 && d2 > .01) { const d = Math.sqrt(d2), f = (1 - d / rad) ** 1.15 * 6.5 * J[i], sw = (J[i] - 1) * 1.1; vx += (dx * 1 - dy * sw) / d * f; vy += (dy * 1 + dx * sw) / d * f; }
      const ox = HX[i] - x, oy = HY[i] - y;
      if (vx || vy || ox || oy) {
        vx = (vx + ox * .0075) * .935; vy = (vy + oy * .0075) * .935;
        x += vx; y += vy;
        if (Math.abs(vx) + Math.abs(vy) < .01 && Math.abs(HX[i] - x) + Math.abs(HY[i] - y) < .05) { x = HX[i]; y = HY[i]; vx = vy = 0; }
        X[i] = x; Y[i] = y; VX[i] = vx; VY[i] = vy;
      }
      const off = Math.abs(HX[i] - x) + Math.abs(HY[i] - y);
      if (off > 6) moved++;
      // на месте – квадратик впритык (сплошная заливка), в полёте – уменьшается в круглую крупинку
      const k = off > 1 ? Math.max(.32, 1 - off / 90) : 1;
      ctx.rect(x - h * k, y - h * k, sz * k, sz * k);
    }
    ctx.fill();
    if (ink) ink.style.opacity = Math.max(0, 1 - moved / n * 5).toFixed(3);
    if (run) raf = requestAnimationFrame(step);
  };
  build(); step();
  if (reduce) { let rt; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { build(); step(); }, 60); }).observe(box); return; }
  const pos = (e) => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; };
  box.addEventListener('pointermove', pos);
  box.addEventListener('pointerdown', pos);
  box.addEventListener('pointerleave', () => { mx = my = -1e4; });
  box.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') mx = my = -1e4; });
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !run) { run = true; raf = requestAnimationFrame(step); }
    else if (!e.isIntersecting) { run = false; cancelAnimationFrame(raf); }
  }).observe(box);
  let rt; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { build(); step(); }, 60); }).observe(box);
})();

/* «С какими запросами приходят»: карусель 3D-силуэтов, у каждого своя мысль */
(() => {
  const box = document.querySelector('[data-minds]');
  if (!box) return;
  const stage = box.querySelector('[data-minds-drag]'), ring = box.querySelector('.minds__ring');
  const ps = [...box.querySelectorAll('[data-minds-p]')], n = ps.length;
  const text = box.querySelector('[data-minds-text]'), num = box.querySelector('[data-minds-num]');
  const dots = [...box.querySelectorAll('[data-minds-go]')];
  const msgs = dots.map((b) => b.querySelector('span').textContent.trim().replace(/\.$/, ''));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let pos = 0, target = 0, idx = -1, drag = null, raf = 0, lastUse = 0, visible = false;
  const wrap = (v) => ((v % n) + n) % n;
  const show = (i) => {
    i = wrap(i);
    if (i === idx) return;
    idx = i;
    box.classList.remove('is-in'); void box.offsetWidth;
    text.textContent = msgs[i]; num.textContent = String(i + 1).padStart(2, '0');
    box.classList.add('is-in');
    dots.forEach((b, k) => b.setAttribute('aria-current', k === i ? 'true' : 'false'));
  };
  const paint = () => {
    const sp = ring.clientWidth * (innerWidth < 700 ? .34 : .3);
    ps.forEach((p, i) => {
      let off = wrap(i - pos + n / 2) - n / 2;           // −3…3, ближайший путь по кругу
      const a = Math.abs(off);
      p.style.transform = `translateX(${(off * sp).toFixed(1)}px) translateZ(${(-a * 140).toFixed(0)}px) rotateY(${(off * -24).toFixed(1)}deg) scale(${(1 - Math.min(a, 2.5) * .15).toFixed(3)})`;
      p.style.opacity = Math.max(0, 1 - a * .34).toFixed(3);
      p.style.zIndex = String(20 - Math.round(a * 4));
    });
  };
  const loop = () => {
    if (!drag) pos += (target - pos) * (reduce ? 1 : .085);
    paint();
    show(Math.round(pos));
    if (drag || Math.abs(target - pos) > .001) raf = requestAnimationFrame(loop);
    else { pos = target; paint(); raf = 0; }
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
  const goTo = (k) => { target = k; lastUse = performance.now(); kick(); };
  box.querySelector('[data-minds-next]').addEventListener('click', () => goTo(Math.round(target) + 1));
  box.querySelector('[data-minds-prev]').addEventListener('click', () => goTo(Math.round(target) - 1));
  dots.forEach((b, k) => b.addEventListener('click', () => {
    const cur = Math.round(target), d = wrap(k - cur + n / 2) - n / 2;
    goTo(cur + d);
  }));
  stage.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    drag = { x: e.clientX, y: e.clientY, p: pos, live: false, id: e.pointerId }; kick();
  });
  addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.live) { if (Math.abs(dx) < 6) return; if (Math.abs(e.clientY - drag.y) > Math.abs(dx)) { drag = null; return; } drag.live = true; stage.classList.add('is-drag'); }
    pos = drag.p - dx / (ring.clientWidth * .3);
  });
  const end = () => {
    if (!drag) return;
    if (drag.live) target = Math.round(pos);
    drag = null; stage.classList.remove('is-drag'); lastUse = performance.now(); kick();
  };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
  box.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(Math.round(target) + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(Math.round(target) - 1); }
  });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(box);
  new ResizeObserver(paint).observe(ring);
  // высота карточки – по самой длинной фразе: иначе при смене фразы вся страница ниже сдвигалась
  let fitW = 0;
  const fitText = () => {
    const w = text.clientWidth; if (!w || w === fitW) return; fitW = w;
    const g = text.cloneNode(false); g.removeAttribute('data-minds-text'); g.style.cssText = `position:absolute;visibility:hidden;left:0;top:0;width:${w}px;min-height:0!important`;
    text.parentElement.appendChild(g);
    let h = 0; msgs.forEach((m) => { g.textContent = m; h = Math.max(h, g.offsetHeight); });
    g.remove(); text.style.setProperty('min-height', h + 'px', 'important');
  };
  fitText(); new ResizeObserver(fitText).observe(text.parentElement);
  document.fonts?.ready.then(() => { fitW = 0; fitText(); });
  paint(); show(0);
  if (!reduce) setInterval(() => {
    if (visible && !drag && !document.hidden && !box.matches(":hover,:focus-within") && performance.now() - lastUse > 9000 && box.offsetParent) { target = Math.round(target) + 1; kick(); }
  }, 7500);
})();

/* «Свой персональный аромат»: мягкий блик следует за курсором */
(() => {
  const own = document.querySelector('.own');
  if (!own || matchMedia('(hover: none)').matches) return;
  const g = document.createElement('span'); g.className = 'own__glare'; g.setAttribute('aria-hidden', 'true');
  own.prepend(g);
  own.addEventListener('pointermove', (e) => {
    const r = own.getBoundingClientRect();
    own.style.setProperty('--gx', (e.clientX - r.left).toFixed(0) + 'px');
    own.style.setProperty('--gy', (e.clientY - r.top).toFixed(0) + 'px');
  });
})();

/* Карты под водой: колода плывёт по всей ширине экрана */
(() => {
  const box = document.querySelector('[data-dive-cards]');
  if (!box || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const mob = innerWidth < 860, N = mob ? 6 : 10;
  let html = '';
  for (let i = 0; i < N; i++) {
    const depth = Math.random(), side = i % 2;
    const w = (mob ? 96 : 150) + depth * (mob ? 60 : 170);
    const x = side ? (mob ? 74 : 79) + Math.random() * (mob ? 14 : 10) : (mob ? -16 : -5) + Math.random() * (mob ? 14 : 10);
    const d = 36 - depth * 10 + Math.random() * 8;
    const ry = (Math.random() > .5 ? 1 : -1) * (20 + Math.random() * 30);
    html += '<i style="--x:' + x.toFixed(1) + '%;--w:' + w.toFixed(0) + 'px;--o:' + (.55 + depth * .35).toFixed(2) +
      ';--b:' + (1 + (1 - depth) * 4.5).toFixed(1) + 'px;--br:' + (.42 + depth * .3).toFixed(2) + ';--d:' + d.toFixed(1) + 's;--dl:' + (-Math.random() * d).toFixed(1) +
      's;--r0:' + (Math.random() * 24 - 12).toFixed(0) + 'deg;--r1:' + (Math.random() * 50 - 25).toFixed(0) +
      'deg;--ry:' + ry.toFixed(0) + 'deg;--dx:' + (Math.random() * 6 - 3).toFixed(1) + 'vw"></i>';
  }
  box.innerHTML = html;
})();

/* Комплект: цифры стоят на предметах фото; наведение на пункт или цифру увеличивает цифру */
(() => {
  const box = document.querySelector('[data-kit3]');
  if (!box) return;
  const fig = box.querySelector('.kit3__img');
  const P = { 1: [47, 76], 2: [16, 50], 3: [85, 53], 4: [62, 43], 5: [20, 61] };
  const its = [...box.querySelectorAll('.kit3__it')];
  const pins = {};
  Object.entries(P).forEach(([k, [x, y]]) => {
    const s = document.createElement('span');
    s.className = 'kit3__pin'; s.dataset.k = k; s.setAttribute('aria-hidden', 'true');
    s.style.cssText = `left:${x}%;top:${y}%`; s.textContent = k;
    fig.appendChild(s); pins[k] = s;
  });
  const on = (k) => {
    its.forEach((x) => x.classList.toggle('is-on', x.dataset.k === k));
    Object.values(pins).forEach((p) => p.classList.toggle('is-on', p.dataset.k === k));
    box.classList.toggle('is-focus', !!k);
  };
  its.forEach((el) => {
    el.addEventListener('mouseenter', () => on(el.dataset.k));
    el.addEventListener('focus', () => on(el.dataset.k));
    el.addEventListener('click', () => on(el.dataset.k));
  });
  Object.values(pins).forEach((p) => p.addEventListener('mouseenter', () => on(p.dataset.k)));
  box.addEventListener('mouseleave', () => on(null));
})();

/* История колоды: рисунок меняется вместе с абзацем на экране */
(() => {
  const tale = document.querySelector('[data-tale]');
  if (!tale) return;
  const steps = [...tale.querySelectorAll('.tale__step')];
  tale.dataset.at = '1'; steps[0].classList.add('is-on');
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting || tale.classList.contains("is-pin") || tale.classList.contains("is-mini")) return;
    steps.forEach((s) => s.classList.toggle('is-on', s === e.target));
    tale.dataset.at = e.target.dataset.step;
  }), { rootMargin: '-45% 0px -45% 0px' });
  steps.forEach((s) => io.observe(s));
})();

/* Для кого колода: веер раскрывается, на телефоне карта переворачивается по нажатию */
(() => {
  const fan = document.querySelector('[data-fan]');
  if (!fan) return;
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { fan.classList.add('is-open'); o.disconnect(); } }, { threshold: .4 }).observe(fan);
  fan.querySelectorAll('.fc').forEach((c) => {
    c.addEventListener('click', () => { const was = c.classList.contains('is-on'); fan.querySelectorAll('.fc').forEach((x) => x.classList.remove('is-on')); if (!was) c.classList.add('is-on'); });
    c.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.click(); } });
  });
})();

/* Как пользоваться: примеры вопросов сменяют друг друга */
(() => {
  const ul = document.querySelector('[data-qs]');
  if (!ul || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const li = [...ul.children]; let i = 0;
  setInterval(() => { li[i].classList.remove('on'); i = (i + 1) % li.length; li[i].classList.add('on'); }, 3200);
})();

/* Карта дня: карты поднимаются по всему экрану */
(() => {
  const sky = document.querySelector('[data-day-sky]');
  if (!sky || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const N = innerWidth < 860 ? 8 : 16; let h = '';
  for (let i = 0; i < N; i++) {
    const dp = Math.random(), d = 30 - dp * 14 + Math.random() * 6;
    h += '<i style="--x:' + ((i + Math.random() * .8) / N * 100).toFixed(1) + '%;--w:' + (36 + dp * 70).toFixed(0) + 'px;--o:' + (.2 + dp * .45).toFixed(2) +
      ';--b:' + ((1 - dp) * 2.5).toFixed(1) + 'px;--d:' + d.toFixed(1) + 's;--dl:' + (-Math.random() * d).toFixed(1) + 's;--dx:' + (Math.random() * 14 - 7).toFixed(1) +
      'vw;--r:' + (Math.random() * 240 - 120).toFixed(0) + 'deg"></i>';
  }
  sky.innerHTML = h;
})();

/* Игра: лотос идёт по тропе от камня к камню, камни загораются */
(() => {
  const box = document.querySelector('[data-gpath]');
  if (!box) return;
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LOT = '<path d="M0 -22c8 9 8 26 0 35-8-9-8-26 0-35z"/><path d="M0 13c-2-11-11-19-23-21 0 12 9 20 23 21z"/><path d="M0 13c2-11 11-19 23-21 0 12-9 20-23 21z"/><path d="M0 13c-9-5-23-8-34-4 8 7 21 8 34 4z"/><path d="M0 13c9-5 23-8 34-4-8 7-21 8-34 4z"/>';
  let svg, road, done, fl, stones = [], L = 0, stops = [], run = false, raf = 0, seg = 0, t0 = 0;
  const N = 8;
  const build = () => {
    const W = box.clientWidth, H = box.clientHeight, m = Math.max(30, W * .04);
    const pts = [];
    for (let i = 0; i <= 7; i++) pts.push([m + (W - 2 * m) * i / 7, H * (i % 2 ? .3 : .72)]);
    let d = 'M' + pts[0][0] + ' ' + pts[0][1];
    for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], cx = (x1 - x0) / 2; d += ' C' + (x0 + cx) + ' ' + y0 + ' ' + (x1 - cx) + ' ' + y1 + ' ' + x1 + ' ' + y1; }
    box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '"><path class="gp-road" d="' + d + '" stroke-dasharray="2 10"/><path class="gp-done" d="' + d + '"/><g class="gp-sts"></g><g class="gp-fl">' + LOT + '</g></svg>';
    svg = box.firstChild; road = svg.querySelector('.gp-road'); done = svg.querySelector('.gp-done'); fl = svg.querySelector('.gp-fl');
    L = road.getTotalLength(); stops = []; stones = [];
    const g = svg.querySelector('.gp-sts');
    for (let i = 0; i < N; i++) {
      const l = L * i / (N - 1), p = road.getPointAtLength(l); stops.push(l);
      const s = document.createElementNS(NS, 'g'); s.setAttribute('class', 'gp-st');
      s.innerHTML = '<circle class="ring" cx="' + p.x + '" cy="' + p.y + '" r="8"/><circle cx="' + p.x + '" cy="' + p.y + '" r="' + (i === 0 || i === N - 1 ? 9 : 7) + '"/>';
      g.appendChild(s); stones.push(s);
    }
    done.style.strokeDasharray = L; seg = 0; t0 = performance.now(); place(0);
    if (reduce) { stones.forEach((s) => s.classList.add('on')); place(L); }
  };
  const place = (l) => {
    const p = road.getPointAtLength(l), q = road.getPointAtLength(Math.min(L, l + 1));
    const tilt = Math.atan2(q.y - p.y, q.x - p.x) * 57.3 * .25;
    fl.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + (p.y - 16).toFixed(1) + ') rotate(' + tilt.toFixed(1) + ')');
    done.style.strokeDashoffset = L - l;
  };
  const ease = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const MOVE = 1700, REST = 1100;
  const tick = (now) => {
    const el = now - t0;
    if (seg >= N - 1) { if (el > 3200) { seg = 0; t0 = now; stones.forEach((s) => s.classList.remove('on')); stones[0].classList.add('on'); } }
    else if (el > REST) {
      const k = Math.min(1, (el - REST) / MOVE);
      place(stops[seg] + (stops[seg + 1] - stops[seg]) * ease(k));
      if (k >= 1) { seg++; t0 = now; stones[seg].classList.add('on'); }
    } else if (seg === 0) { place(0); stones[0].classList.add('on'); }
    if (run) raf = requestAnimationFrame(tick);
  };
  build();
  let rt; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(build, 120); }).observe(box);
  if (reduce) return;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !run) { run = true; t0 = performance.now(); raf = requestAnimationFrame(tick); }
    else if (!e.isIntersecting) { run = false; cancelAnimationFrame(raf); }
  }).observe(box);
})();

/* Кнопки оплаты: пока ссылок нет – ведут к контактам, чтобы клик не был «пустым» */
(() => {
  document.querySelectorAll('.js-pay').forEach((b) => {
    if (b.getAttribute('href') !== '#') return;
    b.addEventListener('click', (e) => {
      e.preventDefault();
      const t = document.querySelector('#contacts');
      if (!t) return;
      if (window.__lenis) window.__lenis.scrollTo(t, { offset: -110 }); else if (window.__smoothTo) window.__smoothTo(t); else t.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
})();

/* Закреплённая кнопка на телефоне: прячется там, где есть своя кнопка, в главах колоды ведёт к предзаказу */
(() => {
  const st = document.querySelector('[data-sticky-cta]');
  if (!st) return;
  const base = { t: st.textContent.trim(), h: st.getAttribute('href') };
  const zones = [
    ['#consult', 'hide'], ['#aroma', 'hide'], ['#preorder', 'hide'], ['#game', 'hide'], ['#daycard', 'hide'],
    ['#lotus', 'deck'], ['.kit', 'deck'], ['#lotus-more', 'deck'], ['.faq', 'deck']
  ].map(([s, m]) => [document.querySelector(s), m]).filter(([el]) => el);
  let mode = '';
  const upd = () => {
    const y = innerHeight * .55; let m = 'base';
    zones.forEach(([el, mm]) => { const r = el.getBoundingClientRect(); if (r.top < y && r.bottom > y) m = mm; });
    if (m === mode) return; mode = m;
    st.classList.toggle('is-ctx-hide', m === 'hide');
    if (m === 'deck') { st.textContent = 'Оформить предзаказ'; st.setAttribute('href', '#preorder'); }
    else { st.textContent = base.t; st.setAttribute('href', base.h); }
  };
  addEventListener('scroll', upd, { passive: true }); upd();
})();

/* «Свой персональный аромат»: выбор варианта управляет кнопкой заказа */
(() => {
  const own = document.querySelector('.own');
  if (!own || own.querySelector(".own__card")) return;  // у каждого варианта своя кнопка «Заказать»
  const opts = [...own.querySelectorAll('.own__opt')], btn = own.querySelector('.js-pay');
  if (!opts.length || !btn) return;
  const ids = ['resource-blend', 'resource-blend-deep'];
  const pick = (i) => {
    opts.forEach((o, k) => { o.classList.toggle('is-on', k === i); o.setAttribute('aria-checked', String(k === i)); o.tabIndex = k === i ? 0 : -1; });
    btn.dataset.product = ids[i] || ids[0];
  };
  opts.forEach((o, i) => {
    o.setAttribute('role', 'radio');
    o.addEventListener('click', () => pick(i));
    o.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i); }
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); pick((i + 1) % opts.length); opts[(i + 1) % opts.length].focus(); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); const j = (i - 1 + opts.length) % opts.length; pick(j); opts[j].focus(); }
    });
  });
  opts[0].parentElement.setAttribute('role', 'radiogroup');
  opts[0].parentElement.setAttribute('aria-label', 'Вариант состава');
  pick(0);
})();

/* Карта дня: после того как карта вытянута – путь к предзаказу */
(() => {
  const d = document.querySelector('#daycard [data-draw]');
  if (!d) return;
  const a = document.createElement('a');
  a.className = 'daycard__next'; a.href = '#preorder'; a.hidden = true;
  a.innerHTML = 'Оформить предзаказ <span class="btn__ico btn__ico--light" aria-hidden="true"></span>';
  d.after(a);
  d.addEventListener('click', (e) => { if (e.target.closest('.draw__deck')) setTimeout(() => { a.hidden = false; }, 900); });
})();

/* История колоды: кадр прилипает к экрану (CSS sticky), абзацы сменяют друг друга вместе с рисунком */
(() => {
  const tale = document.querySelector('[data-tale]');
  if (!tale) return;
  const grid = tale.querySelector('.tale__grid'), steps = [...tale.querySelectorAll('.tale__step')], n = steps.length;
  if (!grid || n < 2) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  tale.classList.add('is-pin');
  tale.style.setProperty('--tale-n', n - 1);
  let cur = -1, raf = 0;
  const set = (i) => {
    if (i === cur) return; cur = i;
    steps.forEach((s, k) => { s.classList.toggle('is-on', k === i); s.classList.toggle('is-past', k < i); });
    tale.dataset.at = String(i + 1);
  };
  const upd = () => {
    raf = 0;
    const run = tale.getBoundingClientRect().bottom - grid.offsetHeight - parseFloat(getComputedStyle(grid).top);  // сколько ещё прокрутки до отлипания
    const total = (n - 1) * innerHeight * (innerWidth <= 760 ? .38 : .7);  // на телефоне история короче почти вдвое
    const p = Math.min(1, Math.max(0, 1 - run / total));
    set(Math.min(n - 1, Math.floor(p * (n - .001))));
  };
  set(0); upd();
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
  addEventListener('resize', upd);
  if (window.ScrollTrigger) { ScrollTrigger.refresh(); addEventListener('load', () => ScrollTrigger.refresh()); }
})();

/* r8 · телефон: мягкая прокрутка к якорям на GSAP – плавный разгон и торможение, касание экрана её прерывает */
(() => {
  if (window.__lenis) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let tw = null;
  const stop = () => { if (tw) { tw.kill(); tw = null; } };
  window.__smoothTo = (el, off = 76) => {
    const top = Math.max(0, el.getBoundingClientRect().top + scrollY - off);
    stop();
    if (reduce || !window.gsap) { scrollTo({ top, behavior: 'instant' }); return; }
    const dist = Math.abs(top - scrollY);
    const o = { y: scrollY };
    tw = gsap.to(o, { y: top, duration: Math.min(1.8, .7 + dist / 4000), ease: 'power3.inOut',
      onUpdate: () => scrollTo({ top: o.y, behavior: 'instant' }), onComplete: () => { tw = null; } });
  };
  ['touchstart', 'wheel'].forEach((t) => addEventListener(t, stop, { passive: true }));
  document.documentElement.style.scrollBehavior = 'auto';
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented) return;
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const t = document.querySelector(id);
    if (!t) return;
    e.preventDefault();
    window.__smoothTo(t, id === '#top' ? 0 : innerWidth > 860 ? (t.id === 'about' ? 50 : 10) : 76);
    history.replaceState(null, '', id);
  });
})();

/* r8 · кнопка выбора консультации или продукта (кружок справа внизу) */
(() => {
  const box = document.querySelector('[data-pick]');
  if (!box) return;
  const btn = box.querySelector('.pick__btn');
  const set = (on) => { box.classList.toggle('is-open', on); btn.setAttribute('aria-expanded', String(on)); };
  btn.addEventListener('click', () => set(!box.classList.contains('is-open')));
  box.querySelectorAll('.pick__menu a').forEach((a) => a.addEventListener('click', () => set(false)));
  document.addEventListener('click', (e) => { if (!box.contains(e.target)) set(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && box.classList.contains('is-open')) { set(false); btn.focus(); } });
  // меню сайта и кнопка выбора не открыты одновременно
  const burger = document.getElementById('burger');
  if (burger) burger.addEventListener('click', () => set(false));
  btn.addEventListener('click', () => { const nav = document.getElementById('nav'); if (nav && nav.classList.contains('is-open') && burger) burger.click(); });
})();

/* r8 · «Для кого колода» на телефоне: центральная карта в фокусе, соседние уходят в полутень */
(() => {
  const fan = document.querySelector('.fan');
  if (!fan || innerWidth > 760) return;
  const cards = [...fan.querySelectorAll('.fc')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let raf = 0;
  const paint = () => {
    raf = 0;
    const mid = fan.scrollLeft + fan.clientWidth / 2;
    cards.forEach((c) => {
      const w = c.offsetWidth || 148;
      const d = Math.max(-2.5, Math.min(2.5, (c.offsetLeft + w / 2 - mid) / (w * .72)));
      const a = Math.abs(d);
      c.style.setProperty('transform', `translateY(${(a * 16).toFixed(1)}px) rotate(${(d * 8).toFixed(2)}deg) scale(${(1 - Math.min(a, 2) * .12).toFixed(3)})`, 'important');
      c.style.setProperty('filter', `brightness(${(1 - Math.min(a, 2) * .3).toFixed(3)}) saturate(${(1 - Math.min(a, 2) * .2).toFixed(3)})`);
      c.style.zIndex = String(30 - Math.round(a * 8));
      if (!reduce) c.style.transition = 'transform .25s ease-out, filter .25s ease-out';
    });
  };
  fan.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(paint); }, { passive: true });
  addEventListener('resize', paint);
  // открываем ленту с середины – видно, что карт несколько и их можно листать
  const start = () => { const c = cards[Math.floor(cards.length / 2) - 1] || cards[0]; fan.scrollLeft = c.offsetLeft + c.offsetWidth / 2 - fan.clientWidth / 2; paint(); };
  if (document.readyState === 'complete') start(); else addEventListener('load', start);
  paint();
})();

/* r8 · лотос в воде: видео показывается только когда реально играет, иначе остаётся картинка */
(() => {
  document.querySelectorAll('.lotus__flower > video[data-autovideo]').forEach((v) => {
    const box = v.parentElement;
    v.addEventListener('playing', () => box.classList.add('is-playing'));
    if (innerWidth <= 760) v.setAttribute('preload', 'metadata');
  });
})();

/* r8 · вкладки консультации на телефоне: после переключения панель целиком в поле зрения */
(() => {
  if (innerWidth > 760) return;
  const box = document.querySelector('[data-cinfo]');
  if (!box) return;
  box.querySelectorAll('.cinfo__tab').forEach((t) => t.addEventListener('click', () => {
    const p = box.querySelector('.cinfo__stage');
    if (!p || !window.__smoothTo) return;
    requestAnimationFrame(() => { const r = p.getBoundingClientRect(); if (r.top > innerHeight * .45 || r.top < 60) window.__smoothTo(p, 84); });
  }));
})();

/* r8 · кружок выбора уступает место, когда под ним оказываются стрелки, кнопки или цена */
(() => {
  const box = document.querySelector('[data-pick]');
  if (!box || innerWidth > 760) return;
  const sel = '.minds__nav,.cta-band,.draw__btn,.daycard__next,.arr,.btn,.own__opt,.vial,.socials,.faq summary,.round-btn';
  let raf = 0;
  const chk = () => {
    raf = 0;
    const zt = innerHeight - 100, zl = innerWidth - 100;
    let hit = false;
    for (const el of document.querySelectorAll(sel)) {
      const r = el.getBoundingClientRect();
      if (r.bottom > zt && r.top < innerHeight && r.right > zl && r.width) { hit = true; break; }
    }
    box.classList.toggle('is-away', hit);
  };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(chk); }, { passive: true });
  chk();
})();

/* r12 · телефон: кружки меню и выбора прячутся, пока листаешь вниз, и возвращаются при движении вверх */
(() => {
  if (innerWidth > 760) return;
  let lastY = scrollY, raf = 0;
  const nav = document.getElementById('nav');
  const pick = document.querySelector('[data-pick]');
  const tick = () => {
    raf = 0;
    const y = scrollY, d = y - lastY;
    if (Math.abs(d) < 6) return;
    const bg = document.getElementById('burger'); const open = (bg && bg.getAttribute('aria-expanded') === 'true') || (nav && nav.classList.contains('is-open')) || (pick && pick.classList.contains('is-open'));
    document.body.classList.toggle('scroll-down', d > 0 && y > innerHeight * .8 && !open);
    lastY = y;
  };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
})();

/* r12 · дым над картами: ролик стартует, когда блок на экране, и заканчивается на открытых картах */
(() => {
  const v = document.querySelector('video[data-smoke]');
  if (!v) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { v.removeAttribute('preload'); return; }
  v.muted = true; v.preload = innerWidth <= 760 ? 'metadata' : 'auto';
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { const p = v.play(); if (p && p.catch) p.catch(() => {}); }
    else { v.pause(); if (v.ended) v.currentTime = 0; }
  }, { threshold: .35 }).observe(v);
})();

/* r12 · карты под водой и в небе карты дня – настоящие карты колоды, лицевые стороны */
(() => {
  const F = ['lotos', 'pihta', 'kedr', 'geran', 'zhasmin', 'apelsin', 'rozmarin', 'limon', 'korica', 'timyan', 'vetiver', 'issop'];
  const pick = (i) => `img/cards/face-${F[i % F.length]}.webp`;
  document.querySelectorAll('[data-dive-cards] i, [data-day-sky] i').forEach((el, i) => { el.style.setProperty('background-image', `url(${pick(i)})`, 'important'); });
})();

/* r12 · «Девять масел. Девять посланий»: карта открывается крупно по нажатию */
(() => {
  const btns = document.querySelectorAll('.nine__c');
  if (!btns.length) return;
  let lb = null, back = null;
  const close = () => { if (!lb) return; lb.classList.remove('on'); const l = lb; lb = null; setTimeout(() => l.remove(), 300); document.removeEventListener('keydown', key); if (back) back.focus(); };
  const key = (e) => { if (e.key === 'Escape') close(); };
  btns.forEach((b) => b.addEventListener('click', () => {
    back = b;
    lb = document.createElement('div'); lb.className = 'nine-lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Карта «' + b.dataset.name + '»');
    lb.innerHTML = '<button type="button" class="nine-lb__x" aria-label="Закрыть">×</button><div class="nine-lb__in"><div class="nine-lb__card">' + b.innerHTML + '</div><b class="nine-lb__n"></b><span class="nine-lb__m"></span></div>';
    lb.querySelector('.nine-lb__n').textContent = b.dataset.name; lb.querySelector('.nine-lb__m').textContent = b.dataset.msg;
    lb.addEventListener('click', close);
    document.body.appendChild(lb); setTimeout(() => lb && lb.classList.add('on'), 20);
    lb.querySelector('.nine-lb__x').focus(); document.addEventListener('keydown', key);
  }));
})();

/* Ссылки Prodamus: вставить сюда, когда Анна пришлёт. Пока пусто – кнопка ведёт в Telegram */
(() => {
  const PAY = {
    'tebe-mozhno-2ml': '',   // «Тебе можно» 2 мл · 2 500 ₽
    'tebe-mozhno-5ml': '',   // «Тебе можно» 5 мл · 5 000 ₽
    'put-lotosa-prepay': ''  // предоплата колоды · 5 000 ₽
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('.js-pay');
    if (!b) return;
    const url = PAY[b.dataset.product];
    if (url) b.setAttribute('href', url);
  }, true);
})();

/* r13 · Игра «Путь Лотоса»: 3D-поле. При прокрутке поле поднимается со стола, лепестки загораются по очереди, вокруг всплывают карты, в конце мы погружаемся в Центр Лотоса */
(() => {
  const root = document.querySelector('[data-g3d]');
  if (!root) return;
  const NS = 'http://www.w3.org/2000/svg';
  const board = root.querySelector('[data-g3d-board]');
  const el = (t, a, p) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); (p || board).appendChild(n); return n; };
  el('circle', { class: 'ln ring', cx: 0, cy: 0, r: 250, pathLength: 1 });
  const petals = [];
  for (let i = 0; i < 8; i++) {
    const g = el('g', { class: 'pt', transform: `rotate(${i * 45})` });
    const wide = i % 2 ? 84 : 66, tip = i % 2 ? -200 : -228;
    el('path', { class: 'ln', pathLength: 1, d: `M0 -74C${wide} -112 ${wide * .7} ${tip + 40} 0 ${tip}C${-wide * .7} ${tip + 40} ${-wide} -112 0 -74Z` }, g);
    el('path', { class: 'ln vein', pathLength: 1, d: `M0 -84Q4 ${(tip - 84) / 2} 0 ${tip + 22}` }, g);
    [-13, 0, 13].forEach((dx) => el('circle', { class: 'ln dot', pathLength: 1, cx: dx, cy: tip + 44, r: 4.5 }, g));
    const tx = el('text', { x: 0, y: -132, transform: `rotate(${-i * 45} 0 -132)` }, g); tx.textContent = i + 1;
    petals.push(g);
  }
  el('circle', { class: 'ln', cx: 0, cy: 0, r: 70, pathLength: 1 });
  el('circle', { class: 'ln', cx: 0, cy: 0, r: 60, pathLength: 1 });
  const c1 = el('text', { class: 'sm', x: 0, y: -4 }); c1.textContent = 'Центр';
  const c2 = el('text', { class: 'sm', x: 0, y: 16 }); c2.textContent = 'Лотоса';
  const lines = [...board.querySelectorAll('.ln')];

  const F = ['lotos', 'kedr', 'geran', 'pihta', 'apelsin', 'zhasmin'];
  const pos = [[-1.3, -.42, 120, -14], [1.26, -.48, 160, 12], [-1.42, .4, 80, 10], [1.38, .44, 140, -9], [-.78, .86, 60, 6], [.76, .9, 100, -7]];
  const cards = root.querySelector('[data-g3d-cards]');
  cards.innerHTML = F.map((f, i) => `<i style="--x:${pos[i][0]};--y:${pos[i][1]};--z:${pos[i][2]}px;--r:${pos[i][3]}deg"><b style="background-image:url(img/cards/face-${f}.webp)"></b><b class="bk"></b></i>`).join('');
  /* r15 · флаконы с маслами: поднимаются на фразе про масла и карты */
  const props = root.querySelector('[data-g3d-props]');
  const V = [[-.4, .08, 40, 40, -1], [-.2, .17, 90, 26, 1], [0, .21, 130, 345, -1], [.2, .17, 90, 46, 1], [.4, .08, 40, 32, -1]];
  if (props) props.innerHTML = V.map((v, i) => `<span class="vl" style="--x:${v[0]};--y:${v[1]};--z:${v[2]}px;--h:${v[3]};--s:${v[4]};--i:${i}"><svg class="vl__air" viewBox="0 0 40 90"><path d="M20 88C12 70 28 60 20 44S12 18 22 4"/><path d="M22 86C30 68 14 58 22 40S30 20 18 2"/></svg><span class="vl__cap"></span><span class="vl__neck"></span><span class="vl__body"><span class="vl__liq"></span><span class="vl__lbl"></span></span></span>`).join('');
  const vials = props ? [...props.children] : [];
  const view = root.querySelector('.g3d__view');
  const size = () => props && props.style.setProperty('--W', Math.min(view.clientWidth, view.clientHeight * 1.15) + 'px');
  size(); addEventListener('resize', size);
  const cardEls = [...cards.children];
  const caps = [...root.querySelectorAll('.g3d__cap')];
  const scene = root.querySelector('[data-g3d-scene]');
  const title = root.querySelector('.g3d__title');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const seg = (p, a, b) => cl((p - a) / (b - a));
  const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const paint = (p) => {
    const draw = ease(seg(p, 0, .2));
    lines.forEach((l) => { l.style.strokeDashoffset = 1 - draw; });
    const lift = ease(seg(p, .02, .5));
    const dive = ease(seg(p, .84, 1));
    const rx = 64 * (1 - lift), rz = -30 + 30 * lift + p * 40;
    const s = .82 + lift * .18 + dive * 2.6;
    scene.style.transform = `translateZ(${dive * 380}px) rotateX(${rx}deg) rotateZ(${rz}deg) scale(${s})`;
    scene.style.opacity = 1 - seg(p, .9, 1);
    petals.forEach((g, i) => { const a = .18 + i * .075; g.classList.toggle('on', p > a && p < .97); });
    const fly = ease(seg(p, .12, .5)), out = ease(seg(p, .8, .92));
    const gIn = ease(seg(p, .47, .56)), gOut = ease(seg(p, .66, .76)), g = gIn * (1 - gOut);
    cardEls.forEach((c, i) => {
      const k = cl(fly * 1.3 - i * .06);
      c.style.opacity = k * (1 - out);
      c.style.setProperty('--k', k); c.style.setProperty('--o', out);
      c.style.setProperty('--f', ease(seg(p, .48 + i * .016, .6 + i * .016)).toFixed(3)); c.style.setProperty('--g', g.toFixed(3));
    });
    vials.forEach((v, i) => {
      const k = ease(seg(p, .47 + Math.abs(i - 2) * .018, .57 + Math.abs(i - 2) * .018)) * (1 - ease(seg(p, .7, .8)));
      v.style.setProperty('--k', k.toFixed(3)); v.classList.toggle('on', k > .02);
    });
    root.style.setProperty('--g', g.toFixed(3));
    const n = caps.length, a0 = .12, span = (.84 - a0) / n;
    caps.forEach((c, i) => {
      const t = (p - a0 - i * span) / span;
      const v = t < 0 || t > 1 ? 0 : Math.min(1, t * 5, (1 - t) * 5);
      c.style.opacity = v; c.style.transform = `translateY(${(1 - v) * 14}px)`;
    });
    title.style.opacity = 1 - seg(p, .8, .88);
    root.style.setProperty('--p', p.toFixed(3));
  };
  if (reduce) { root.classList.add('is-static'); paint(.6); caps.forEach((c) => { c.style.opacity = 1; c.style.transform = 'none'; c.style.filter = 'none'; }); return; }
  let raf = 0;
  const tick = () => { raf = 0; const r = root.getBoundingClientRect(); const p = cl(-r.top / (r.height - innerHeight)); paint(p); };
  const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
  addEventListener('scroll', on, { passive: true }); addEventListener('resize', on);
  if (window.lenis && lenis.on) lenis.on('scroll', on);
  tick();
})();
/* r14 · прорисовка растений при появлении */
(() => {
  const list = document.querySelector('.nine__art')?.closest('ul,ol');
  if (!list || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  list.setAttribute('data-draw', '');
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; e.target.classList.add('is-drawn'); io.unobserve(e.target); }), { threshold: .35 });
  [...list.children].forEach((li, i) => { li.style.setProperty('--d', (i % 3) * 160 + 'ms'); io.observe(li); });
})();

/* r20 · «погружение»: наши карты тонут по всему экрану – блики воды на картах, пузырьки от карт */
(() => {
  const box = document.querySelector('[data-oil-deck]');
  if (!box) return;
  const stage = box.closest('.dive__stage');
  const C = [['Лотос', 'Тебе можно'], ['Базилик', 'Держи свой курс'], ['Пихта', 'Ты уже знаешь дорогу'], ['Роза', 'Любовь не нужно заслуживать'],
    ['Мята', 'Береги свою энергию'], ['Жасмин', 'Тебе достаточно быть собой'], ['Нероли', 'Живи тем, что любишь'], ['Иланг-иланг', 'Позволь себе больше лёгкости'],
    ['Ваниль', 'Твоя мягкость – твоя сила'], ['Кипарис', 'Строй то, во что веришь'], ['Бархатцы', 'Тебе не нужно доказывать свою ценность'], ['Розовое дерево', 'Отпусти то, что не твоё'],
    ['Вербена', 'Доверяй тому, что чувствуешь'], ['Гвоздика', 'Ищи баланс, а не идеал']];
  const mob = innerWidth < 861, N = mob ? 6 : 10;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const R = (a, b) => a + Math.random() * (b - a);
  const order = C.map((c, i) => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map((x) => C[x[1]]);
  // полосы по всей ширине, соседние карты – в разных полосах и на разной высоте
  const lanes = Array.from({ length: N }, (_, i) => i).sort(() => Math.random() - .5);
  let html = '';
  for (let i = 0; i < N; i++) {
    const [n, m] = order[i % order.length];
    const far = !mob && i % 4 === 3;                       // каждая четвёртая – дальше, мельче и мягче
    const lane = (lanes[i] + .5) / N;
    const x = (mob ? 8 + lane * 84 : 5 + lane * 90).toFixed(1);
    const d = (far ? R(26, 32) : R(17, 24)).toFixed(1);
    html += `<div class="dk${far ? ' dk--far' : ''}" style="--x:${x}%;--d:${d}s;--dl:${(-i * d / N - R(0, 3)).toFixed(1)}s;--dx:${R(-40, 40).toFixed(0)}px;` +
      `--td:${R(5, 8).toFixed(1)}s;--ax:${R(10, 24).toFixed(0)}deg;--ay:${R(-20, 20).toFixed(0)}deg;--z0:${R(-28, 28).toFixed(0)}deg;--z1:${R(-28, 28).toFixed(0)}deg;--cp:${R(0, 100).toFixed(0)}%">` +
      `<div class="dk__f"><article class="oc"><div class="oc__in"><svg class="oc__lotus" viewBox="0 0 64 40"><use href="#oc-lotus"/></svg><span class="oc__kind" aria-hidden="true">ЭФИРНОЕ МАСЛО</span>` +
      `<h3 class="oc__name${n.length > 9 ? ' oc__name--long' : ''}">${n}</h3><div class="oc__rule"><i></i></div><p class="oc__msg">${m}</p>` +
      `<svg class="oc__petals" viewBox="0 0 300 200"><use href="#oc-petals"/></svg><b class="oc__water"></b></div></article></div></div>`;
  }
  box.innerHTML = html;
  if (reduce) return;

  // пузырьки: тянутся цепочкой от каждой карты вверх
  const cv = stage.querySelector('[data-uw-bub]');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const cards = [...box.querySelectorAll('.dk:not(.dk--far) .oc')];
  let W = 0, H = 0, dpr = 1, run = false, raf = 0, last = 0;
  const B = [];
  const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = stage.clientWidth; H = stage.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  const frame = (t) => {
    const dt = Math.min(.05, (t - (last || t)) / 1000); last = t;
    const sr = stage.getBoundingClientRect();
    cards.forEach((c) => {
      if (Math.random() > dt * 9) return;
      const r = c.getBoundingClientRect();
      if (r.bottom < sr.top || r.top > sr.bottom) return;
      B.push({ x: r.left - sr.left + r.width * R(.15, .85), y: r.top - sr.top + r.height * R(0, .4), r: R(1, mob ? 2.6 : 3.4), v: R(50, 110), ph: R(0, 6.28), a: 1 });
    });
    ctx.clearRect(0, 0, W, H);
    for (let i = B.length - 1; i >= 0; i--) {
      const b = B[i];
      b.y -= b.v * dt; b.ph += dt * 3; b.a -= dt * .32;
      const x = b.x + Math.sin(b.ph) * 2.4;
      if (b.a <= 0 || b.y < -10) { B.splice(i, 1); continue; }
      ctx.globalAlpha = b.a * .85;
      ctx.beginPath(); ctx.arc(x, b.y, b.r, 0, 6.2832);
      ctx.strokeStyle = 'rgba(240,232,255,.9)'; ctx.lineWidth = .8; ctx.stroke();
      ctx.fillStyle = 'rgba(220,205,245,.18)'; ctx.fill();
      ctx.beginPath(); ctx.arc(x - b.r * .35, b.y - b.r * .35, b.r * .3, 0, 6.2832); ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (B.length > 400) B.splice(0, B.length - 400);
    if (run) raf = requestAnimationFrame(frame);
  };
  size(); addEventListener('resize', size);
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !run) { run = true; last = 0; raf = requestAnimationFrame(frame); }
    else if (!e.isIntersecting && run) { run = false; cancelAnimationFrame(raf); }
  }).observe(stage);
})();

/* r23 · «Веер»: закрытая колода при прокрутке раскрывается веером, центральные карты переворачиваются */
(() => {
  const sec = document.querySelector('[data-vee]');
  if (!sec) return;
  const deck = sec.querySelector('[data-vee-deck]'), title = sec.querySelector('.vee__title');
  const mob = innerWidth < 861, N = mob ? 13 : 21;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // настоящие карты колоды: в веере – сторона с картинкой, три центральные переворачиваются на сторону с названием
  const PICS = ['apelsin', 'fenhel', 'geran', 'issop', 'kedr', 'korica', 'limon', 'pachuli', 'rozmarin', 'timyan', 'vetiver'];
  const MSG = { pihta: 'Ты уже знаешь дорогу', lotos: 'Тебе можно', zhasmin: 'Тебе достаточно быть собой' };
  const FLIP = [['pihta', 'Пихта'], ['lotos', 'Лотос'], ['zhasmin', 'Жасмин']];
  const mid = (N - 1) / 2, nf = 3;
  const faceAt = { [mid - 1]: 0, [mid]: 1, [mid + 1]: 2 };
  const order = [1, 0, 2];
  let html = '', q = 0;
  for (let i = 0; i < N; i++) {
    const f = faceAt[i];
    if (f !== undefined) {
      const [id, name] = FLIP[f];
      html += `<div class="vc vc--flip" data-i="${i}"><div class="vc__in"><img class="vc__back" src="img/cards/face-${id}.webp" alt="" loading="lazy" decoding="async">` +
        `<div class="vc__face"><article class="oc"><div class="oc__in"><svg class="oc__lotus" viewBox="0 0 64 40"><use href="#oc-lotus"/></svg><span class="oc__kind" aria-hidden="true">ЭФИРНОЕ МАСЛО</span>` +
        `<h3 class="oc__name">${name}</h3><div class="oc__rule"><i></i></div><p class="oc__msg">${MSG[id]}</p><svg class="oc__petals" viewBox="0 0 300 200"><use href="#oc-petals"/></svg></div></article></div></div></div>`;
    } else {
      html += `<div class="vc" data-i="${i}"><div class="vc__in"><img class="vc__back" src="img/cards/face-${PICS[q++ % PICS.length]}.webp" alt="" loading="lazy" decoding="async"></div></div>`;
    }
  }
  deck.innerHTML = html;
  const cards = [...deck.children], ins = cards.map((c) => c.firstElementChild);
  const SPREAD = mob ? 58 : 62;                                  // полуугол веера, градусы
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const cl = (v) => Math.max(0, Math.min(1, v));
  const paint = (p) => {
    const open = ease(cl((p - .06) / .42));                     // 0.12…0.54 – раскрытие
    const rise = 1;
    cards.forEach((c, i) => {
      const k = i - mid, a = k / mid * SPREAD * open;
      const stackY = (Math.abs(k) * 1.2) * (1 - open);
      const lift = (1 - Math.abs(k) / mid) * 18 * open;
      c.style.transform = `translate3d(-50%,${(60 * (1 - rise) + stackY - lift).toFixed(1)}px,0) rotate(${a.toFixed(2)}deg)`;
      c.style.zIndex = String(100 - Math.round(Math.abs(k) * 2) + (k > 0 ? 1 : 0));
      const f = faceAt[i];
      if (f !== undefined) {
        const s = .46 + order.indexOf(f) * .08;                  // по очереди: выходит из веера вперёд и переворачивается
        const fl = ease(cl((p - s) / .14));
        const jx = f - (nf - 1) / 2, cw = c.offsetWidth;
        const ang = a * (1 - fl) + jx * 3 * fl;
        const tx = jx * cw * (mob ? 1.06 : 1.16) * fl;
        const sc = 1 + (mob ? .06 : .1) * fl, ch = c.offsetHeight;
        // карта поднимается, но верхний край не заходит выше заголовка (+ отступ)
        const minTop = title.offsetTop + title.offsetHeight + (mob ? 18 : 26);
        const baseTop = deck.offsetTop + c.offsetTop - (sc - 1) * ch / 2;
        const up = Math.max(-cw * (mob ? .42 : .22), minTop - baseTop), _u = up;
        const ty = (60 * (1 - rise) + stackY - lift) * (1 - fl) + up * fl;
        c.style.transform = `translate3d(calc(-50% + ${tx.toFixed(1)}px),${ty.toFixed(1)}px,0) rotate(${ang.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
        ins[i].style.transform = `rotateY(${(180 * fl).toFixed(1)}deg) translateZ(0)`;
        c.style.zIndex = String(140 - order.indexOf(f));
      }
    });
    deck.style.opacity = String(.25 + .75 * rise);
    title.style.opacity = String(ease(cl((p - .62) / .16)));
    title.style.transform = `translateY(${(18 * (1 - ease(cl((p - .62) / .16)))).toFixed(1)}px)`;
  };
  if (reduce) { paint(1); return; }
  // прогресс догоняет прокрутку с мягкой инерцией – веер движется плавно даже при резком скролле
  let raf = 0, cur = -1, goal = 0;
  const tick = () => {
    raf = 0;
    const r = sec.getBoundingClientRect(), span = r.height - innerHeight;
    goal = cl(-r.top / Math.max(1, span));
    if (cur < 0 || r.bottom < -innerHeight || r.top > innerHeight * 2) cur = goal;
    else cur += (goal - cur) * 0.12;
    if (Math.abs(goal - cur) < 0.0005) cur = goal;
    if (r.bottom > 0 && r.top < innerHeight) paint(cur);
    if (cur !== goal) raf = requestAnimationFrame(tick);
  };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
  addEventListener('resize', tick); tick();
})();

/* r31 · Игра: поле поднимается из воды, лепестки мягко загораются по очереди,
   карты всплывают по бокам и покачиваются; ниже – стол с картами (перетаскивание + просмотр крупно) */
(() => {
  const NAMES = { poslanie: 'Послание Лотоса', tuman: 'Туман', ten1: 'Тень', ten2: 'Тень', resurs: 'Ресурс', svet: 'Свет',
    shans: 'Шанс не бывает единственным', veter: 'Ветер', lotos: 'Лотос', most: 'Мост', ruki: 'Всё в наших руках',
    korica: 'Корица', neroli: 'Нероли', apelsin: 'Апельсин', gvozdika: 'Гвоздика', luchshemu: 'Всё идёт к лучшему',
    zadanie: 'Задание', kluch: 'Ключ Лотоса' };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const seg = (p, a, b) => cl((p - a) / (b - a));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const soft = (t) => t * t * (3 - 2 * t);

  /* ── сцена с водой ── */
  const root = document.querySelector('[data-gw]');
  if (root) {
    const field = root.querySelector('[data-gw-field]'), cardsBox = root.querySelector('[data-gw-cards]');
    const line = root.querySelector('.gw__line'), caps = [...root.querySelectorAll('.gw__cap')];
    // центр → лепестки 1…8 → выход; координаты в % поля, радиус в долях ширины
    const ST = [[49.8, 49.8, .2], [49.8, 13.5, .145], [70.6, 26, .145], [80.5, 48, .145], [70.2, 68, .145],
      [50, 77.5, .145], [28.3, 65, .145], [16.4, 46, .145], [27.6, 24, .145], [87, 88.5, .12]];
    field.insertAdjacentHTML('beforeend', ST.map(([x, y, r]) =>
      `<i class="gw__lit" style="--x:${x}%;--y:${y}%;--r:${r * 100}cqw"></i>`).join(''));
    const lits = [...field.querySelectorAll('.gw__lit')];
    // карты по бокам: [сторона, x в долях боковой полосы, y в % высоты, наклон]
    const CS = [['poslanie', 0, .30, 22, -7], ['tuman', 1, .62, 16, 6], ['ten1', 0, .18, 52, 4], ['resurs', 1, .26, 44, -5],
      ['svet', 0, .66, 40, 8], ['shans', 1, .70, 12, -4], ['veter', 0, .12, 70, -3], ['lotos', 1, .16, 72, 7],
      ['most', 0, .56, 64, -8], ['ruki', 1, .58, 38, 3]];
    cardsBox.innerHTML = CS.map(([c, s, x, y, t], i) =>
      `<span class="gw__card" style="--s:${s};--cx:${x};--cy:${y}%;--t:${t}deg;--ph:${(i * 0.73) % 4}s"><img src="img/game/c-${c}.webp" alt="" loading="lazy" decoding="async"></span>`).join('');
    const cards = [...cardsBox.children];

    if (reduce) root.classList.add('is-static');
    else {
      let cur = 0, tgt = 0, raf = 0;
      const measure = () => { tgt = cl(-root.getBoundingClientRect().top, -innerHeight * 1.2, root.offsetHeight); };
      const paint = (v) => {
        const p = cl(v / Math.max(1, root.offsetHeight - innerHeight)), a = cl(1 + v / innerHeight);
        const rise = ease(seg(a, .12, 1));
        root.style.setProperty('--rise', rise.toFixed(4));
        line.style.opacity = (Math.sin(Math.PI * seg(a, .12, 1.1)) * .9).toFixed(3);
        let lit = 0;
        lits.forEach((l, i) => {
          const s = .03 + i * .075, t = soft(seg(p, s, s + .14));
          l.style.opacity = t.toFixed(3);
          l.style.setProperty('--glow', Math.sin(Math.PI * t).toFixed(3));
          lit += t;
        });
        const all = soft(seg(p, .84, .96));
        field.style.setProperty('--dim', (.62 * (1 - all)).toFixed(3));
        cards.forEach((c, i) => {
          const s = .02 + i * .075, t = seg(p, s, s + .18), k = ease(t);
          c.style.opacity = soft(seg(t, 0, .45)).toFixed(3);
          c.style.setProperty('--k', k.toFixed(4));
        });
        const cw = [[.04, .4], [.42, .76], [.8, 1.01]];
        caps.forEach((c, i) => {
          const [a, b] = cw[i];
          const o = i === 2 ? soft(seg(p, a, a + .06)) : Math.min(soft(seg(p, a, a + .06)), 1 - soft(seg(p, b - .05, b)));
          c.style.opacity = o.toFixed(3);
          c.style.transform = `translateY(${((1 - o) * 10).toFixed(1)}px)`;
        });
      };
      const tick = () => {
        cur += (tgt - cur) * .1;
        if (Math.abs(tgt - cur) < .4) cur = tgt;
        paint(cur);
        raf = cur === tgt ? 0 : requestAnimationFrame(tick);
      };
      const kick = () => { measure(); if (!raf) raf = requestAnimationFrame(tick); };
      addEventListener('scroll', kick, { passive: true });
      addEventListener('resize', kick);
      measure(); cur = tgt; paint(cur);
    }
  }

  /* ── стол с картами ── */
  const table = document.querySelector('[data-gt-table]'), box = document.querySelector('[data-gt-box]');
  if (!table || !box) return;
  const D = ['poslanie', 'tuman', 'ten1', 'resurs', 'svet', 'shans', 'veter', 'lotos', 'most', 'ruki', 'korica', 'neroli', 'apelsin', 'gvozdika', 'luchshemu', 'ten2', 'zadanie', 'kluch'];
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const order = D.map((c, i) => [c, rnd()]).sort((a, b) => a[1] - b[1]).map(([c]) => c);
  table.innerHTML = order.map((c, i) => `<button class="gt__card" type="button" aria-label="Открыть карту «${NAMES[c]}»" data-i="${i}"><img src="img/game/c-${c}.webp" alt="" loading="lazy" decoding="async" draggable="false"></button>`).join('');
  const els = [...table.children];
  // раскладка «навалом»: сетка с разбросом, в долях свободного места
  const layout = () => {
    const mob = innerWidth < 761, cols = mob ? 4 : 6, rows = Math.ceil(els.length / cols);
    seed = 11;
    els.forEach((el, i) => {
      if (el.dataset.moved) return;
      const c = i % cols, r = Math.floor(i / cols);
      const x = (c + .5 + (rnd() - .5) * .9) / cols, y = (r + .5 + (rnd() - .5) * .8) / rows;
      el.style.setProperty('--x', cl(x).toFixed(4));
      el.style.setProperty('--y', cl(y).toFixed(4));
      el.style.setProperty('--t', ((rnd() - .5) * 28).toFixed(1) + 'deg');
      el.style.setProperty('--d', (i * 45 + rnd() * 60).toFixed(0) + 'ms');
    });
  };
  layout(); addEventListener('resize', layout);
  if (reduce) table.classList.add('is-in');
  else new IntersectionObserver((en, io) => { if (en[0].isIntersecting) { table.classList.add('is-in'); io.disconnect(); } }, { threshold: .2 }).observe(table);

  let z = 10, drag = null;
  table.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('.gt__card'); if (!el || e.button > 0) return;
    const tr = table.getBoundingClientRect(), er = el.getBoundingClientRect();
    drag = { el, id: e.pointerId, sx: e.clientX, sy: e.clientY, moved: false,
      fx: (er.left + er.width / 2 - tr.left), fy: (er.top + er.height / 2 - tr.top), tw: tr.width, th: tr.height, w: er.width, h: er.height };
    el.style.zIndex = ++z;
    el.classList.add('is-hold');
  });
  table.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    if (!drag.moved) { drag.moved = true; drag.el.setPointerCapture(e.pointerId); drag.el.classList.add('is-drag'); }
    const { tw, th, w, h } = drag, ux = tw - w, uy = th - h;
    const cx = cl(drag.fx + dx, w / 2 - w * .3, tw - w / 2 + w * .3), cy = cl(drag.fy + dy, h / 2 - h * .2, th - h / 2 + h * .2);
    drag.el.style.setProperty('--x', ((cx - w / 2) / ux).toFixed(4));
    drag.el.style.setProperty('--y', ((cy - h / 2) / uy).toFixed(4));
    drag.el.style.setProperty('--tilt', cl(e.movementX * .6, -10, 10).toFixed(1) + 'deg');
  });
  const end = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const { el, moved } = drag; drag = null;
    el.classList.remove('is-hold', 'is-drag');
    el.style.setProperty('--tilt', '0deg');
    if (moved) { el.dataset.moved = 1; el.style.setProperty('--t', ((Math.random() - .5) * 18).toFixed(1) + 'deg'); el.dataset.justMoved = 1; setTimeout(() => delete el.dataset.justMoved, 50); }
  };
  table.addEventListener('pointerup', end);
  table.addEventListener('pointercancel', end);
  table.addEventListener('click', (e) => {
    const el = e.target.closest('.gt__card'); if (!el || el.dataset.justMoved) return;
    open(+el.dataset.i, el);
  });

  /* просмотр карты крупно */
  const img = box.querySelector('.gt-box__img'), cap = box.querySelector('.gt-box__cap');
  let at = 0, back = null;
  const show = (i) => {
    at = (i + order.length) % order.length;
    img.src = `img/game/c-${order[at]}.webp`; img.alt = `Карта «${NAMES[order[at]]}»`; cap.textContent = NAMES[order[at]];
    box.classList.remove('is-swap'); void box.offsetWidth; box.classList.add('is-swap');
  };
  const open = (i, from) => {
    back = from; show(i); box.hidden = false;
    requestAnimationFrame(() => box.classList.add('is-open'));
    window.__lenis?.stop(); document.documentElement.style.overflow = 'hidden';
    box.querySelector('.gt-box__btn--x').focus({ preventScroll: true });
  };
  const close = () => {
    box.classList.remove('is-open');
    window.__lenis?.start(); document.documentElement.style.overflow = '';
    setTimeout(() => { box.hidden = true; }, 380);
    back?.focus({ preventScroll: true });
  };
  box.addEventListener('click', (e) => {
    if (e.target.closest('[data-gt-close]')) close();
    const st = e.target.closest('[data-gt-step]'); if (st) show(at + +st.dataset.gtStep);
  });
  addEventListener('keydown', (e) => {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') show(at + 1);
    if (e.key === 'ArrowLeft') show(at - 1);
  });
})();

/* r35 · Отзывы: «Читать полностью» открывает отзыв целиком */
(() => {
  const m = document.querySelector('[data-rvm]'); if (!m) return;
  const inn = m.querySelector('[data-rvm-in]'); let back = null; const fits = [];
  document.querySelectorAll('.chip').forEach((ch) => ch.addEventListener('click', () => requestAnimationFrame(() => fits.forEach((f) => f()))));
  document.querySelectorAll('.rvx').forEach((c) => {
    const body = c.querySelector('.rvx__body'), btn = c.querySelector('.rvx__more');
    const fit = () => { btn.hidden = body.scrollHeight <= body.clientHeight + 4; c.classList.toggle('is-short', btn.hidden); };
    fits.push(fit); fit(); addEventListener('resize', fit); document.fonts?.ready.then(fit);
    btn.addEventListener('click', () => {
      back = btn;
      inn.innerHTML = c.querySelector('.rvx__lead').outerHTML + body.innerHTML + c.querySelector('.rvx__foot').outerHTML;
      m.hidden = false; requestAnimationFrame(() => m.classList.add('is-open'));
      window.__lenis?.stop(); document.documentElement.style.overflow = 'hidden';
      m.querySelector('.rvm__card').scrollTop = 0;
      m.querySelector('.rvm__x').focus({ preventScroll: true });
    });
  });
  const close = () => {
    m.classList.remove('is-open'); window.__lenis?.start(); document.documentElement.style.overflow = '';
    setTimeout(() => { m.hidden = true; }, 350); back?.focus({ preventScroll: true });
  };
  m.addEventListener('click', (e) => { if (e.target.closest('[data-rvm-close]')) close(); });
  addEventListener('keydown', (e) => { if (!m.hidden && e.key === 'Escape') close(); });
})();

/* r36 · отзывы: перетаскивание мышью, колесо, полоса прогресса */
(() => {
  const s = document.getElementById('slider'); if (!s) return;
  const fill = document.querySelector('[data-rv-fill]'), nEl = document.querySelector('[data-rv-n]'), tEl = document.querySelector('[data-rv-t]');
  const vis = () => [...s.querySelectorAll('.rv')].filter((c) => !c.hidden);
  const pad = (n) => String(n).padStart(2, '0');
  const upd = () => {
    const max = s.scrollWidth - s.clientWidth, cards = vis();
    const w = Math.max(8, Math.min(100, s.clientWidth / s.scrollWidth * 100));
    const l = max > 0 ? s.scrollLeft / max * (100 - w) : 0;
    if (fill) { fill.style.setProperty('--w', w + '%'); fill.style.setProperty('--l', l + '%'); }
    const step = cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : 1;
    const i = max > 0 && s.scrollLeft >= max - 4 ? cards.length : Math.min(cards.length, Math.round(s.scrollLeft / step) + 1);
    if (nEl) nEl.textContent = pad(i); if (tEl) tEl.textContent = pad(cards.length);
  };
  s.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd);
  document.querySelectorAll('.chip').forEach((c) => c.addEventListener('click', () => setTimeout(upd, 60)));
  upd();
  // перетаскивание мышью (на телефоне работает родной свайп)
  let upT = 0; s.addEventListener('click', (e) => { if (performance.now() - upT < 80) { e.stopPropagation(); e.preventDefault(); } }, true);
  let down = false, moved = false, x0 = 0, l0 = 0, vx = 0, lx = 0, lt = 0, raf = 0;
  s.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('button')) return;
    down = true; moved = false; x0 = lx = e.clientX; l0 = s.scrollLeft; lt = performance.now(); vx = 0; cancelAnimationFrame(raf);
  });
  addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - x0;
    if (!moved && Math.abs(dx) > 5) { moved = true; s.classList.add('is-drag'); }
    if (!moved) return;
    s.scrollLeft = l0 - dx;
    const now = performance.now(); vx = (e.clientX - lx) / Math.max(1, now - lt); lx = e.clientX; lt = now;
  });
  addEventListener('pointerup', () => {
    if (!down) return; down = false;
    if (!moved) return;
    let v = Math.max(-36, Math.min(36, -vx * 16));
    if (performance.now() - lt > 80) v = 0;
    const glide = () => {
      v *= .9; s.scrollLeft += v;
      if (Math.abs(v) > .6) raf = requestAnimationFrame(glide);
      else { s.classList.remove('is-drag'); }
    };
    raf = requestAnimationFrame(glide);
    upT = performance.now();
  });
  // горизонтальная прокрутка тачпадом/Shift+колесо уже работает; вертикальное колесо не перехватываем
})();

/* r40 · история колоды раскрывается по кнопке; отзывы с фильтром; переход по ссылке на раздел после загрузки */
(() => {
  const btn = document.querySelector('[data-tale-open]');
  if (btn) {
    const tale = btn.closest('[data-tale]'), grid = document.getElementById('tale-grid');
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? 'Свернуть историю' : 'Читать историю колоды';
      grid.hidden = !open; tale.classList.toggle('is-open', open);
      dispatchEvent(new Event('resize'));
      if (window.ScrollTrigger) ScrollTrigger.refresh();
      if (!open) {
        const y = tale.getBoundingClientRect().top + scrollY - 90;
        window.__lenis ? __lenis.scrollTo(y, { immediate: true }) : scrollTo({ top: y, behavior: 'instant' });
      }
    });
  }
  /* «Все отзывы об игре»: после перехода включаем нужный фильтр */
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('[data-rv-filter]');
    if (!a) return;
    const chip = document.querySelector(`.chip[data-filter="${a.dataset.rvFilter}"]`);
    if (chip) setTimeout(() => chip.click(), 50);
  });
  /* ссылка вида …#reviews: разделы с «прилипанием» вырастают после загрузки, поэтому доводим прокрутку ещё раз */
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id || !/^[\w-]+$/.test(id)) return;
  let user = false;
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((t) => addEventListener(t, () => { user = true; }, { once: true, passive: true }));
  const fix = () => {
    if (user) return;
    const el = document.getElementById(id);
    if (!el) return;
    const y = Math.max(0, el.getBoundingClientRect().top + scrollY - 76);
    if (Math.abs(scrollY - y) < 4) return;
    window.__lenis ? __lenis.scrollTo(y, { immediate: true }) : scrollTo({ top: y, behavior: 'instant' });
  };
  const run = () => { if (window.ScrollTrigger) ScrollTrigger.refresh(); fix(); setTimeout(fix, 400); setTimeout(fix, 1200); };
  if (document.readyState === 'complete') run(); else addEventListener('load', run);
  document.fonts?.ready.then(() => setTimeout(fix, 100));
})();
