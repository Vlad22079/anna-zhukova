// Разбор по блокам: эффекты поверх «Основы». Всё уважает «уменьшить движение».
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const desk = matchMedia('(min-width: 861px)').matches;
  const gsap = window.gsap, ST = window.ScrollTrigger;
  const RB = window.RB;

  /* 1. Первый экран: при прокрутке Анна отступает, плашки расходятся */
  const ring = $('[data-ring]');
  if (ring && gsap && ST && !reduce) {
    const trig = { trigger: '.hero4', start: 'top top', end: 'bottom top', scrub: 1.1 };
    gsap.to('.ring__anna', { scale: 0.9, yPercent: 6, ease: 'none', scrollTrigger: trig });
    gsap.to('.ring__items', { scale: 1.14, opacity: 0.25, ease: 'none', scrollTrigger: { ...trig } });
    gsap.to('.ring__petals', { scale: 1.2, opacity: 0, ease: 'none', scrollTrigger: { ...trig } });
    gsap.to('.hero4__l, .hero4__r', { yPercent: -8, ease: 'none', scrollTrigger: { ...trig } });
  }

  /* 2. Коллаж: фото наклоняются за курсором (по мотивам Tilted Card) */
  if (fine && !reduce) $$('[data-tilt]').forEach((f) => {
    // снимок оборачивается: рамка обрезает, внутренний слой двигается
    const img = f.querySelector('img');
    if (img && !img.closest('.tilt__clip')) {
      const clip = document.createElement('span'), pan = document.createElement('span');
      clip.className = 'tilt__clip'; pan.className = 'tilt__pan';
      img.replaceWith(clip); clip.appendChild(pan); pan.appendChild(img);
    }
    f.addEventListener('pointermove', (e) => {
      const r = f.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      // рамка остаётся ровной – внутри неё мягко смещается только снимок
      const im = f.querySelector('.tilt__pan'); if (!im) return;
      f.classList.add('tilting');
      im.style.transform = `translate3d(${(-x * 14).toFixed(1)}px,${(-y * 14).toFixed(1)}px,0) scale(1.07)`;
    });
    f.addEventListener('pointerleave', () => { f.classList.remove('tilting'); const im = f.querySelector('.tilt__pan'); if (im) im.style.transform = ''; });
  });

  /* 3. Фото у окна открывается шторками */
  $$('[data-shutter]').forEach((fig) => {
    if (reduce || !gsap) return;
    const sh = document.createElement('div'); sh.className = 'shutter'; sh.setAttribute('aria-hidden', 'true');
    sh.innerHTML = '<i></i><i></i><i></i><i></i><i></i>'; fig.appendChild(sh);
    const img = fig.querySelector('img');
    gsap.set(img, { scale: 1.18 });
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      gsap.to(sh.children, { scaleY: 0, duration: 1.1, ease: 'power3.inOut', stagger: 0.09, onComplete: () => sh.remove() });
      gsap.to(img, { scale: 1, duration: 1.8, ease: 'power3.out' });
    }, { threshold: 0.25 });
    io.observe(fig);
  });

  /* 4. Инструменты консультации – карточки с подсветкой за курсором (Spotlight Card) */
  if (RB) $$('[data-spot]').forEach((li) => {
    const inner = li.innerHTML;
    li.innerHTML = ''; li.classList.add('is-spot');
    RB.mount('SpotlightCard', li, { theme: 'light', spotlightColor: 'rgba(122,69,214,0.55)', intensity: 0.22, spotlightSize: 260, borderGlow: 0.8,
      style: { borderRadius: 22, height: '100%' }, html: inner, htmlClass: 'tc' });
  });

  /* 5. Объём «Тебе можно»: резиновый переключатель + перетекание фото */
  const card = $('[data-product-card="tebe-mozhno"]');
  if (card && RB) {
    const radios = $$('input[name="vol"]', card);
    const segEl = $('[data-vol-seg]', card);
    const items = radios.map((r) => ({ value: r.dataset.product, label: r.nextElementSibling.textContent }));
    const cur = () => (radios.find((r) => r.checked) || radios[0]).dataset.product;
    let seg = null, morph = null;
    const choose = (v) => {
      const r = radios.find((x) => x.dataset.product === v); if (!r || r.checked) return;
      r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true }));
    };
    if (segEl) {
      const legend = document.createElement('span'); legend.className = 'vol-seg__legend'; legend.textContent = 'Объём';
      const box = document.createElement('div');
      segEl.append(legend, box);
      seg = RB.mount('RubberSegment', box, { items, value: cur(), onChange: choose, 'aria-label': 'Объём',
        trackColor: '#EDE4F8', thumbColor: '#5B2DA0', textColor: '#5B2DA0', activeTextColor: '#FFFFFF', size: 'lg', radius: 999 });
    }
    const fig = $('[data-morph]', card);
    if (fig && !reduce) {
      const host = document.createElement('div'); host.className = 'morph'; fig.appendChild(host);
      morph = RB.mount('MorphSlider', host, { items: radios.map((r) => ({ image: r.dataset.img })), startIndex: radios.findIndex((r) => r.checked),
        transition: 'melt', duration: 1.1, showCaptions: false, showControls: false, showIndicators: false, radius: 0, autoplay: false, activeIndex: radios.findIndex((r) => r.checked) });
      fig.classList.add('is-morph');
    }
    card.addEventListener('change', () => {
      const i = radios.findIndex((r) => r.checked);
      if (seg) seg.update({ value: radios[i].dataset.product });
      if (morph) morph.update({ activeIndex: i });
    });
  }

  /* 6. Колода: комплект по кругу (Circular Gallery) */
  const gal = $('[data-deck-gallery]');
  if (gal && RB) {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      RB.mount('CircularGallery', gal, {
        items: ['img/gal/cards.webp', 'img/gal/box-set.webp', 'img/gal/kit-open.webp', 'img/gal/pouch.webp', 'img/gal/booklet.webp', 'img/gal/kit-full.webp']
          .map((image) => ({ image, text: '' })),
        bend: desk ? 2.4 : 1.4, borderRadius: 0.06, scrollSpeed: 1.6, showTitles: false, snap: true, autoScroll: 0, openOnClick: false });
    }, { rootMargin: '1600px 0px' }); // заранее: загрузка фото в WebGL не попадает на момент прокрутки
    io.observe(gal);
  }

  /* 7. Комплект: точки на фото ↔ пункты списка */
  const hots = $$('[data-hot]'), list = $('[data-hot-list]');
  if (hots.length && list) {
    const lis = [...list.children];
    const set = (n) => {
      hots.forEach((h) => h.classList.toggle('is-on', h.dataset.hot === String(n)));
      lis.forEach((li, i) => li.classList.toggle('is-on', i + 1 === n));
    };
    hots.forEach((h) => {
      const n = +h.dataset.hot;
      h.title = lis[n - 1] ? lis[n - 1].textContent.replace(/^\d+/, '').trim() : '';
      h.addEventListener('pointerenter', () => set(n)); h.addEventListener('focus', () => set(n));
      h.addEventListener('click', () => set(n)); h.addEventListener('pointerleave', () => set(0)); h.addEventListener('blur', () => set(0));
    });
    lis.forEach((li, i) => { li.addEventListener('pointerenter', () => set(i + 1)); li.addEventListener('pointerleave', () => set(0)); });
  }

  /* 8. Предзаказ: линия заполняется, шаги загораются по очереди */
  const tl = $('[data-fill]');
  if (tl) {
    const bar = document.createElement('span'); bar.className = 'timeline__bar'; bar.setAttribute('aria-hidden', 'true'); tl.prepend(bar);
    const steps = [...tl.querySelectorAll('li')];
    const vertical = () => innerWidth <= (tl.classList.contains('timeline--6') ? 1099 : 860);
    const paint = (p) => {
      bar.style.transform = vertical() ? `scaleY(${p})` : `scaleX(${p})`;
      // шаг загорается ровно когда линия доходит до его точки
      const tr = tl.getBoundingClientRect();
      steps.forEach((li) => {
        const d = li.querySelector('i').getBoundingClientRect();
        const at = vertical() ? (d.top + d.height / 2 - tr.top) / tr.height : (d.left + d.width / 2 - tr.left) / tr.width;
        li.classList.toggle('on', p > 0.005 && p >= at - 0.01);
      });
    };
    if (reduce || !ST) paint(1);
    else ST.create({ trigger: tl, start: 'top 80%', end: 'bottom 45%', scrub: 1, onUpdate: (s) => paint(s.progress), onRefresh: (s) => paint(s.progress) });
  }

  /* 9. «С чего начать»: фото продукта летит за курсором */
  if (fine && desk) {
    const peek = document.createElement('div'); peek.className = 'peek'; peek.setAttribute('aria-hidden', 'true');
    const pimg = document.createElement('img'); pimg.alt = ''; peek.appendChild(pimg); document.body.appendChild(peek);
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0, on = false;
    const loop = () => { x += (tx - x) * 0.18; y += (ty - y) * 0.18; peek.style.left = x + 'px'; peek.style.top = y + 'px';
      raf = on || Math.abs(tx - x) > 0.5 ? requestAnimationFrame(loop) : 0; };
    $$('[data-peek]').forEach((a) => {
      new Image().src = a.dataset.peek;
      a.addEventListener('pointerenter', (e) => { pimg.src = a.dataset.peek; x = tx = e.clientX; y = ty = e.clientY; on = true; peek.classList.add('on'); if (!raf) raf = requestAnimationFrame(loop); });
      a.addEventListener('pointermove', (e) => { tx = e.clientX + 200; ty = e.clientY - 20; });
      a.addEventListener('pointerleave', () => { on = false; peek.classList.remove('on'); });
    });
  }

  /* 10. Плавный переход цвета из светлых блоков в тёмные */
  if (gsap && ST && !reduce) $$('[data-tone]').forEach((sec) => {
    const v = document.createElement('div'); v.className = 'tone-veil'; v.setAttribute('aria-hidden', 'true'); sec.prepend(v);
    gsap.fromTo(v, { opacity: 1 }, { opacity: 0, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top 65%', scrub: 1 } });
  });


  /* 11. Консультация: четыре раскрывашки → вкладки с живыми панелями */
  const parts = $('.service__parts');
  if (parts) {
    const folds = $$(':scope > details.fold', parts);
    if (folds.length) {
      const wrap = document.createElement('div'); wrap.className = 'qtabs';
      const nav = document.createElement('div'); nav.className = 'qtabs__nav'; nav.setAttribute('role', 'tablist');
      const stage = document.createElement('div'); stage.className = 'qtabs__stage';
      const tabs = [], panels = [];
      folds.forEach((d, i) => {
        const title = d.querySelector('summary span').textContent.trim();
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'qtab'; b.setAttribute('role', 'tab'); b.id = 'qtab-' + i;
        b.setAttribute('aria-controls', 'qpanel-' + i);
        b.innerHTML = `<span class="qtab__n">0${i + 1}</span><span class="qtab__t">${title}</span><i class="qtab__bar" aria-hidden="true"></i>`;
        const pnl = document.createElement('div');
        pnl.className = 'qpanel'; pnl.id = 'qpanel-' + i; pnl.setAttribute('role', 'tabpanel'); pnl.setAttribute('aria-labelledby', b.id);
        pnl.innerHTML = d.querySelector('.fold__b').innerHTML;
        // запросы – карточками с кавычками
        const rows = pnl.querySelector('ol.rows');
        if (rows) {
          const g = document.createElement('ul'); g.className = 'qcards';
          [...rows.children].forEach((li) => { const c = document.createElement('li'); c.innerHTML = `<span class="qcards__q" aria-hidden="true">“</span><p>${li.innerHTML}</p>`; g.appendChild(c); });
          rows.replaceWith(g);
        }
        nav.appendChild(b); stage.appendChild(pnl); tabs.push(b); panels.push(pnl);
      });
      wrap.append(nav, stage);
      folds.forEach((d) => d.replaceWith(document.createTextNode('')));
      parts.appendChild(wrap);
      let cur = -1;
      const show = (i, focus) => {
        if (i === cur) return;
        tabs.forEach((t, k) => { const on = k === i; t.classList.toggle('is-on', on); t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
        panels.forEach((p, k) => { p.classList.toggle('is-on', k === i); p.setAttribute('aria-hidden', k !== i); p.inert = k !== i; });
        if (focus) tabs[i].focus();
        const kids = panels[i].querySelectorAll(':scope > p, :scope > h3, .qcards > li, .arrows > li, .included > li');
        if (gsap && !reduce && cur !== -1) gsap.fromTo(kids, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'power3.out', stagger: .045, overwrite: true, clearProps: 'filter' });
        cur = i;
      };
      tabs.forEach((t, i) => t.addEventListener('click', () => show(i)));
      nav.addEventListener('keydown', (e) => {
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (d) { e.preventDefault(); show((cur + d + tabs.length) % tabs.length, true); }
      });
      show(0);
    }
  }


  /* 12. Погружение: слова появляются между картами, по бокам – те же карты вдали */
  const dive = $('[data-dive]');
  if (dive) {
    const echoes = $$('[data-echo]', dive);
    if (desk && !reduce) {
      const io = new IntersectionObserver(([e]) => {
        echoes.forEach((v, i) => {
          if (e.isIntersecting) {
            if (v.preload === 'none') {
              v.preload = 'auto';
              v.addEventListener('loadedmetadata', () => { v.currentTime = ((i + 1) * 2.3) % (v.duration || 8); }, { once: true });
              v.load();
            }
            v.play().catch(() => {});
          } else v.pause();
        });
      }, { rootMargin: '200px' });
      io.observe(dive);
    }
    const lines = $$('.dive__t', dive);
    if (gsap && ST && !reduce) {
      gsap.set(lines, { opacity: 0, y: 30 });
      const tl = gsap.timeline({ scrollTrigger: { trigger: dive, start: desk ? 'top 20%' : 'top 60%', end: desk ? 'bottom bottom' : 'bottom 40%', scrub: 1.2 } });
      lines.forEach((l, i) => tl.to(l, { opacity: 1, y: 0, duration: 1, ease: 'power2.out' }, i * 1.1));
      tl.to({}, { duration: 0.6 });
    }
  }

  if (ST) setTimeout(() => ST.refresh(), 400);
})();

/* r45 · если браузер отобрал у живого слоя WebGL (много вкладок, слабая видеокарта), холст мог стать белой полосой.
   Прячем такой холст, а вместо галереи комплекта показываем обычные фото */
(() => {
  const GAL = ['img/v2/cards.webp', 'img/v11/box-set.webp', 'img/v11/kit-open.webp', 'img/v11/pouch.webp', 'img/v11/booklet.webp'];
  document.addEventListener('webglcontextlost', (e) => {
    const c = e.target;
    if (!(c instanceof HTMLCanvasElement)) return;
    c.style.visibility = 'hidden';
    const gal = c.closest('[data-deck-gallery]');
    if (gal && !gal.querySelector('.deck-static')) {
      const row = document.createElement('div');
      row.className = 'deck-static';
      row.innerHTML = GAL.map((s) => `<img src="${s}" alt="" loading="lazy">`).join('');
      gal.appendChild(row);
    }
  }, true);
})();

/* r48 · анимации блока стоят на паузе, пока его не видно на экране */
(() => {
  const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('fx-off', !e.isIntersecting)), { rootMargin: '120px 0px' });
  document.querySelectorAll('main section, main > div, footer').forEach((s) => io.observe(s));
})();
