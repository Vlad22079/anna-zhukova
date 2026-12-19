/* Заявки с сайта: одно окно, шесть форм, отправка на сервер, который пересылает заявку в Telegram-бот (и позже в Битрикс24).
   Приём заявок – папка server/zayavki/ (PHP на хостинге), настройка описана в bot/README.md. */
(() => {
  // на GitHub Pages и на своём компьютере PHP нет – там форма остаётся в демо-режиме
  const DEMO = /(^|\.)github\.io$|^localhost$|^127\.|^$/.test(location.hostname);
  const ORDER_ENDPOINT = DEMO ? '' : 'zayavki/order.php';
  const THANKS = 'Спасибо за твою заявку! В ближайшее время я свяжусь с тобой, чтобы обсудить все детали.';

  const F = {
    name: { k: 'name', l: 'Имя', t: 'text', req: 1, ac: 'given-name' },
    birth: { k: 'birth', l: 'Дата рождения', t: 'date', req: 1, ac: 'bday' },
    phone: { k: 'phone', l: 'Номер телефона', t: 'tel', req: 1, ac: 'tel', ph: '+7 900 000-00-00' },
    email: { k: 'email', l: 'Электронная почта', t: 'email', req: 1, ac: 'email', ph: 'name@mail.ru' },
    city: { k: 'city', l: 'Город', t: 'text', req: 1, ac: 'address-level2' },
    contact: { k: 'contact', l: 'Как удобнее связаться', t: 'chips', req: 1, opts: ['Telegram', 'WhatsApp', 'MAX', 'Телефон'] },
    qty: { k: 'qty', l: 'Количество', t: 'qty', req: 1 },
    comment: { k: 'comment', l: 'Комментарий', t: 'area', opt: 1 }
  };
  const P = {
    consult: {
      title: 'Консультация «Точка ясности»', price: '10 000 ₽',
      fields: [F.name, F.birth, F.phone, F.email, F.city,
        { k: 'format', l: 'Формат консультации', t: 'chips', req: 1, opts: ['Онлайн', 'Очно'] },
        F.contact,
        { k: 'request', l: 'С каким запросом хочешь прийти на консультацию?', t: 'area', opt: 1 }]
    },
    game: {
      title: 'Игра «Путь Лотоса»', price: '',
      fields: [F.name, F.phone, F.email,
        { k: 'city', l: 'Город проведения', t: 'chips', req: 1, opts: ['Хабаровск', 'Владивосток'] },
        F.contact, F.comment]
    },
    deck: {
      title: 'Предзаказ колоды «Путь Лотоса»', price: '10 000 ₽', unit: 10000, note: 'Предоплата 50% – 5 000 ₽ за колоду',
      fields: [F.name, F.phone, F.email, { ...F.city, l: 'Город получения' }, F.qty, F.contact,
        { ...F.comment, l: 'Комментарий к заказу' }]
    },
    blend: {
      title: 'Индивидуальный ресурсный состав', variants: [
        { v: 'Индивидуальный состав', price: '5 000 ₽' },
        { v: 'Состав с подробным разбором каждого эфирного масла', price: '10 000 ₽' }],
      fields: [F.name, F.birth, F.phone, F.email, F.city, F.contact,
        { k: 'request', l: 'С каким запросом хочешь создать индивидуальный состав?', t: 'area', opt: 1 }]
    },
    tebe: {
      title: 'Авторский ресурсный состав «Тебе можно»', variants: [
        { v: '2 мл', price: '2 500 ₽', unit: 2500 },
        { v: '5 мл', price: '5 000 ₽', unit: 5000 }],
      fields: [F.name, F.phone, F.email, F.city, F.qty, F.contact, F.comment]
    },
    nav27: {
      title: 'Твой личный навигатор на 2027 год', price: '3 500 ₽', note: 'Электронный формат',
      fields: [F.name, F.birth, F.phone, F.email, F.contact, F.comment]
    }
  };
  const MAP = { 'tochka-yasnosti': ['consult'], game: ['game'], 'put-lotosa-prepay': ['deck'],
    'resource-blend': ['blend', 0], 'resource-blend-deep': ['blend', 1], 'tebe-mozhno-2ml': ['tebe', 0], 'tebe-mozhno-5ml': ['tebe', 1], 'navigator-2027': ['nav27'] };

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rub = (n) => n.toLocaleString('ru-RU').replace(/ /g, ' ') + ' ₽';

  // окно
  const box = document.createElement('div');
  box.className = 'ord'; box.hidden = true;
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'ord-title');
  box.innerHTML = '<div class="ord__bg" data-ord-close></div><div class="ord__card" tabindex="-1">' +
    '<button class="ord__x" type="button" data-ord-close aria-label="Закрыть"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
    '<div class="ord__in"></div></div>';
  document.body.appendChild(box);
  const card = box.querySelector('.ord__card'), inn = box.querySelector('.ord__in');
  let back = null, cur = null, vIdx = 0;

  const field = (f) => {
    const id = 'ord-' + f.k, star = f.req ? '<i aria-hidden="true">*</i>' : '', opt = f.opt ? '<small>по желанию</small>' : '';
    const lab = `<span class="ord__l">${esc(f.l)}${star}${opt}</span>`;
    if (f.t === 'chips') return `<fieldset class="ord__f ord__f--chips" data-k="${f.k}"><legend class="ord__l">${esc(f.l)}${star}</legend><div class="ord__chips">` +
      f.opts.map((o, i) => `<label class="ord__chip"><input type="radio" name="${f.k}" value="${esc(o)}"${f.req && i === 0 ? ' required' : ''}><span>${esc(o)}</span></label>`).join('') +
      '</div><span class="ord__err" aria-live="polite"></span></fieldset>' +
      (f.k === 'contact' ? '<label class="ord__f ord__tg" hidden><span class="ord__l">Имя пользователя в Telegram<small>по желанию</small></span><input name="tg" type="text" placeholder="@username" autocomplete="off" spellcheck="false"></label>' : '');
    if (f.t === 'area') return `<label class="ord__f ord__f--wide">${lab}<textarea name="${f.k}" id="${id}" rows="3"></textarea></label>`;
    if (f.t === 'qty') return `<div class="ord__f"><span class="ord__l">${esc(f.l)}${star}</span><div class="ord__qty"><button type="button" data-q="-1" aria-label="Меньше">–</button><input name="qty" type="number" inputmode="numeric" min="1" max="20" value="1" aria-label="Количество"><button type="button" data-q="1" aria-label="Больше">+</button></div></div>`;
    return `<label class="ord__f">${lab}<input name="${f.k}" id="${id}" type="${f.t}"${f.req ? ' required' : ''}${f.ac ? ` autocomplete="${f.ac}"` : ''}${f.ph ? ` placeholder="${esc(f.ph)}"` : ''}${f.t === 'date' ? ` max="${new Date().toISOString().slice(0, 10)}" min="1920-01-01"` : ''}><span class="ord__err" aria-live="polite"></span></label>`;
  };

  const priceNow = () => {
    const p = P[cur], v = p.variants ? p.variants[vIdx] : null;
    const unit = (v && v.unit) || p.unit, q = +(inn.querySelector('[name=qty]')?.value || 1);
    return unit && q > 1 ? `${rub(unit * q)} (${q} × ${rub(unit)})` : (v ? v.price : p.price);
  };
  const paint = () => {
    const el = inn.querySelector('[data-ord-price]'); if (el) el.textContent = priceNow();
  };

  const render = () => {
    const p = P[cur];
    inn.innerHTML = `<p class="ord__k">Заявка</p><h2 class="ord__h" id="ord-title">${esc(p.title)}</h2>` +
      (p.variants ? `<div class="ord__vars" role="radiogroup" aria-label="Вариант">${p.variants.map((v, i) =>
        `<label class="ord__var"><input type="radio" name="variant" value="${i}"${i === vIdx ? ' checked' : ''}><span><b>${esc(v.v)}</b><em>${esc(v.price)}</em></span></label>`).join('')}</div>` : '') +
      (p.price || p.variants ? `<p class="ord__price"><span>Стоимость</span><b data-ord-price></b>${p.note ? `<small>${esc(p.note)}</small>` : ''}</p>` : '') +
      `<form class="ord__form" novalidate><div class="ord__grid">${p.fields.map(field).join('')}</div>` +
      '<input class="ord__hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<label class="ord__ok"><input type="checkbox" name="consent" required><span>Я даю <a href="https://docs.google.com/document/d/1v9lH-kX9lsJ_04wVbl9wr4CNBOH5hH1v/edit?usp=sharing" target="_blank" rel="noopener">согласие на обработку моих персональных данных</a> для связи со мной по этой заявке и принимаю условия <a href="https://docs.google.com/document/d/1gV1cqTJIpaQVePzlMiYbjq21DVAG11JJ/edit?usp=sharing" target="_blank" rel="noopener">публичной оферты</a></span></label>' +
      '<span class="ord__err ord__err--ok" aria-live="polite"></span>' +
      '<button class="btn btn--violet ord__send" type="submit"><span>Отправить заявку</span></button>' +
      '<p class="ord__fail" role="alert" hidden></p></form>';
    paint();
  };

  const open = (key, idx, from) => {
    cur = key; vIdx = idx || 0; back = from; render();
    box.hidden = false; requestAnimationFrame(() => box.classList.add('is-open'));
    window.__lenis?.stop(); document.documentElement.style.overflow = 'hidden';
    card.scrollTop = 0; setTimeout(() => inn.querySelector('input:not([type=radio])')?.focus({ preventScroll: true }), 60);
  };
  const close = () => {
    box.classList.remove('is-open'); window.__lenis?.start(); document.documentElement.style.overflow = '';
    setTimeout(() => { box.hidden = true; }, 300); back?.focus?.({ preventScroll: true });
  };
  window.__openOrder = open;

  // кнопки на сайте
  document.addEventListener('click', (e) => {
    const b = e.target.closest?.('[data-order],.js-pay');
    if (!b) return;
    const m = MAP[b.dataset.order || b.dataset.product]; if (!m) return;
    e.preventDefault(); e.stopPropagation(); open(m[0], m[1], b);
  }, true);

  box.addEventListener('click', (e) => {
    if (e.target.closest('[data-ord-close]')) return close();
    const q = e.target.closest('[data-q]');
    if (q) { const i = inn.querySelector('[name=qty]'); i.value = Math.min(20, Math.max(1, (+i.value || 1) + +q.dataset.q)); paint(); }
  });
  addEventListener('keydown', (e) => {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { // фокус не уходит из окна
      const els = [...card.querySelectorAll('button,input,textarea,a[href]')].filter((x) => !x.closest('[hidden]') && x.type !== 'hidden' && !x.classList.contains('ord__hp'));
      const a = els[0], z = els[els.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });
  inn.addEventListener('change', (e) => {
    const t = e.target;
    if (t.name === 'variant') { vIdx = +t.value; paint(); }
    if (t.name === 'qty') { t.value = Math.min(20, Math.max(1, +t.value || 1)); paint(); }
    if (t.name === 'contact') { const tg = inn.querySelector('.ord__tg'); tg.hidden = t.value !== 'Telegram'; }
    if (t.closest('.ord__f')) t.closest('.ord__f').classList.remove('is-bad');
  });
  inn.addEventListener('input', (e) => {
    const t = e.target;
    if (t.name === 'phone') { // +7 900 000-00-00
      let d = t.value.replace(/\D/g, ''); if (!d) return;
      if (d[0] === '8') d = '7' + d.slice(1); if (d[0] !== '7') d = '7' + d; d = d.slice(0, 11);
      const p = [d.slice(1, 4), d.slice(4, 7), d.slice(7, 9), d.slice(9, 11)];
      t.value = '+7' + (p[0] ? ' ' + p[0] : '') + (p[1] ? ' ' + p[1] : '') + (p[2] ? '-' + p[2] : '') + (p[3] ? '-' + p[3] : '');
    }
    t.closest('.ord__f,.ord__ok')?.classList.remove('is-bad');
  });

  const check = (form) => {
    let bad = null;
    const mark = (el, msg) => { const f = el.closest('.ord__f');
      if (f) { f.classList.add('is-bad'); f.querySelector('.ord__err').textContent = msg; } bad = bad || el; };
    form.querySelectorAll('.ord__f.is-bad').forEach((f) => f.classList.remove('is-bad'));
    P[cur].fields.forEach((f) => {
      if (!f.req) return;
      if (f.t === 'chips') { if (!form.querySelector(`[name="${f.k}"]:checked`)) mark(form.querySelector(`[name="${f.k}"]`), 'Выбери вариант'); return; }
      const el = form.elements[f.k]; if (!el) return; const v = el.value.trim();
      if (!v) return mark(el, 'Заполни это поле');
      if (f.k === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) mark(el, 'Проверь адрес почты');
      if (f.k === 'phone' && v.replace(/\D/g, '').length < 11) mark(el, 'Проверь номер телефона');
      if (f.k === 'birth' && (v < '1920-01-01' || v > new Date().toISOString().slice(0, 10))) mark(el, 'Проверь дату');
    });
    const ok = form.elements.consent, er = form.querySelector('.ord__err--ok');
    er.textContent = ok.checked ? '' : 'Нужно согласие на обработку данных';
    ok.closest('.ord__ok').classList.toggle('is-bad', !ok.checked);
    if (!ok.checked) bad = bad || ok;
    if (bad) bad.focus();
    return !bad;
  };

  inn.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target; if (!check(form)) return;
    if (form.website.value) return; // бот
    const p = P[cur], v = p.variants ? p.variants[vIdx] : null, now = new Date();
    const data = {};
    p.fields.forEach((f) => {
      const v2 = f.t === 'chips' ? form.querySelector(`[name="${f.k}"]:checked`)?.value : form.elements[f.k]?.value;
      if (v2 && String(v2).trim()) data[f.l] = f.k === 'birth' ? v2.split('-').reverse().join('.') : String(v2).trim();
    });
    const tg = form.elements.tg?.value.trim();
    if (tg && data['Как удобнее связаться'] === 'Telegram') data['Telegram'] = tg.startsWith('@') ? tg : '@' + tg;
    const payload = {
      product: p.title, productKey: cur, variant: v ? v.v : '', price: priceNow(),
      createdAt: now.toISOString(), localTime: now.toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' }),
      tz: Intl.DateTimeFormat().resolvedOptions().timeZone, page: location.href.split('#')[0], fields: data, consent: true
    };
    const btn = form.querySelector('.ord__send'), fail = form.querySelector('.ord__fail');
    btn.disabled = true; btn.classList.add('is-busy'); fail.hidden = true;
    let id = '';
    try {
      if (ORDER_ENDPOINT) {
        const r = await fetch(ORDER_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || !j.ok) throw new Error(j.error || r.status);
        id = j.id || '';
      } else { await new Promise((r) => setTimeout(r, 700)); console.info('[заявка · демо, не отправлена]', payload); }
    } catch (err) {
      btn.disabled = false; btn.classList.remove('is-busy');
      fail.hidden = false;
      fail.innerHTML = 'Не получилось отправить заявку. Попробуй ещё раз или напиши мне в <a href="https://t.me/Anna_Zhukova_yasnost" target="_blank" rel="noopener">Telegram</a>.';
      return;
    }
    inn.innerHTML = `<div class="ord__done"><svg class="ord__lotus" viewBox="0 0 64 40" aria-hidden="true"><use href="#ic-lotus"/></svg>` +
      `<h2 class="ord__h" id="ord-title" tabindex="-1">${THANKS.split('! ')[0]}!</h2><p>${THANKS.split('! ')[1]}</p>` +
      (id ? `<p class="ord__num">Номер заявки: <b>${esc(id)}</b></p>` : '') +
      (ORDER_ENDPOINT ? '' : '<p class="ord__demo">Демо-режим: заявка пока никуда не отправляется. Отправка в Telegram заработает после подключения бота.</p>') +
      '<button class="btn btn--violet" type="button" data-ord-close>Хорошо</button></div>';
    inn.querySelector('.ord__h').focus({ preventScroll: true });
  });
})();
