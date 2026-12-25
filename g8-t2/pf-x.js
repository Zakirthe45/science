/* =====================================================
   pf-x.js — أدوات مشتركة للأقسام الخمسة الجديدة
   (ملفات التحقيق، ميدان TIMSS، المتحف، البطولات، غرفة الإنقاذ)
   التخزين: S.store → مفاتيح «sci2:sci_xxx_v1» فتدخل تلقائيًا في النسخ الاحتياطي، وتنفصل تلقائيًا في وضع العرض
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF, S = W.SCI;
  if (!PF || !S) return;
  const X = W.XS = {};
  X.AR = x => String(x == null ? '' : x).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]).replace(/([٠-٩])\.([٠-٩])/g, '$1٫$2');
  X.num = v => { const s = String(v).trim().replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫,،]/g, '.'); return s === '' ? NaN : +s; };
  X.el = (tag, a, ...kids) => { const e = D.createElement(tag); if (a) for (const k in a) { const v = a[k]; if (v == null || v === false) continue; if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v); else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    kids.flat(9).forEach(c => { if (c == null || c === false) return; e.append(c.nodeType ? c : D.createTextNode(c)); }); return e; };
  const el = X.el;
  X.db = key => ({ get: (d) => S.store.get(key, d), set: v => S.store.set(key, v), up(fn, d) { const v = S.store.get(key, d); const r = fn(v) || v; S.store.set(key, r); return r; } });
  X.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  X.svg = (w, h, inner, cls) => `<svg viewBox="0 0 ${w} ${h}" class="${cls || ''}" role="img" xmlns="http://www.w3.org/2000/svg" direction="ltr">${inner}</svg>`;
  /* ---------- الأصوات (مرتبطة بمفتاح كتم المنصة) ---------- */
  const on = () => !S.soundOn || S.soundOn();
  const t = (f, d, type, v, at) => { if (on() && S.tone) S.tone(f, d, type || 'sine', v || .08, at || 0); };
  X.snd = {
    glass() { t(1760, .05, 'sine', .07); t(2640, .09, 'triangle', .04, .02); },
    flip() { [520, 700, 900].forEach((f, i) => t(f, .04, 'triangle', .05, i * .025)); },
    pin() { t(880, .07, 'triangle', .08); t(1320, .12, 'sine', .06, .07); },
    radar() { t(1200, .35, 'sine', .05); t(1200, .25, 'sine', .025, .4); },
    explode() { [900, 700, 520, 380, 260].forEach((f, i) => t(f, .09, 'sine', .06, i * .045)); },
    ok() { t(660, .1, 'triangle', .1); t(990, .16, 'triangle', .09, .09); },
    bad() { t(240, .18, 'sawtooth', .06); t(180, .24, 'sawtooth', .05, .1); },
    stamp() { t(110, .18, 'square', .09); t(70, .3, 'sine', .12, .05); },
    advance() { [523, 659, 784, 1046].forEach((f, i) => t(f, .12, 'triangle', .09, i * .08)); },
    fanfare() { [[523, 0], [659, .14], [784, .28], [1046, .42], [784, .62], [1046, .76], [1318, .9]].forEach(([f, a]) => t(f, a > .8 ? .6 : .18, 'triangle', .1, a)); }
  };
  /* ---------- قشرة القسم ---------- */
  X.shell = (key, title, kicker, sub, ...content) => {
    PF.page(title, el('div', { class: 'xs xs-' + key }, el('header', { class: 'xs-hero xs-rv' }, el('span', { class: 'xs-kick' }, kicker), el('h1', null, title), sub ? el('p', null, sub) : null), ...content));
    X.reveal(D.querySelector('.xs-' + key)); return D.querySelector('.xs-' + key);
  };
  X.reveal = root => { if (!root) return; const items = root.querySelectorAll('.xs-rv'); items.forEach((n, i) => { n.style.setProperty('--d', Math.min(i, 14) * 55 + 'ms'); requestAnimationFrame(() => n.classList.add('in')); }); };
  X.tilt = root => { if (matchMedia('(pointer:coarse)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return; root.querySelectorAll('.xs-tilt').forEach(c => { c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-3px)`; }); c.addEventListener('pointerleave', () => { c.style.transform = ''; }); }); };
  X.count = (n, to, dec) => { const t0 = performance.now(); const st = ts => { const k = Math.min(1, (ts - t0) / 900), v = to * (1 - Math.pow(1 - k, 3)); n.textContent = X.AR(dec ? v.toFixed(dec) : Math.round(v)); if (k < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); };
  X.btn = (label, fn, cls) => el('button', { type: 'button', class: 'xs-btn ' + (cls || ''), onclick: e => { X.snd.glass(); fn(e); } }, label);
  X.modal = (title, body, opt = {}) => {
    const box = el('div', { class: 'xs-mbox ' + (opt.cls || '') }, el('div', { class: 'xs-mhead' }, el('b', null, title), el('button', { type: 'button', class: 'xs-x', 'aria-label': 'إغلاق', onclick: () => close() }, '✕')), body);
    const host = D.querySelector('.xs'), th = host ? [...host.classList].find(c => /^xs-(cases|timss|museum|events|cram)$/.test(c)) || '' : '';
    const ov = el('div', { class: 'xs-mov ' + th, role: 'dialog', 'aria-label': title }, box);
    const close = () => { ov.remove(); D.removeEventListener('keydown', k, true); opt.onClose && opt.onClose(); };
    const k = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    ov.addEventListener('pointerdown', e => { if (e.target === ov && !opt.sticky) close(); });
    D.addEventListener('keydown', k, true); (D.fullscreenElement || D.body).append(ov); return { close, box };
  };
  /* سحب عنصر عائم بلا مكتبات */
  X.drag = (node, handle) => { let dx = null, dy; (handle || node).addEventListener('pointerdown', e => { if (e.target.closest('button,input,select,textarea')) return; const r = node.getBoundingClientRect(); dx = e.clientX - r.left; dy = e.clientY - r.top; (handle || node).setPointerCapture(e.pointerId); });
    (handle || node).addEventListener('pointermove', e => { if (dx == null) return; node.style.left = Math.max(0, Math.min(innerWidth - 60, e.clientX - dx)) + 'px'; node.style.top = Math.max(0, Math.min(innerHeight - 40, e.clientY - dy)) + 'px'; node.style.right = 'auto'; node.style.bottom = 'auto'; node.style.transform = 'none'; });
    (handle || node).addEventListener('pointerup', () => { dx = null; }); };
  /* طباعة وثيقة أنيقة */
  X.print = (title, inner) => {
    const cur = PF.CUR();
    const doc = el('div', { class: 'xs-print' }, el('header', null, el('img', { src: W.MOE_LOGO || '', alt: '' }), el('div', null, el('b', null, cur.ministry || 'وزارة التربية والتعليم — مملكة البحرين'), el('span', null, cur.school), el('span', null, (cur.subject || 'العلوم') + ' — ' + (cur.grade || '') + ' — إعداد: ' + cur.teacher))), el('h1', null, title), inner, el('footer', null, 'منصة العلوم التفاعلية • ' + X.AR(new Date().toLocaleDateString('ar-BH'))));
    D.querySelectorAll('.xs-print').forEach(n => n.remove()); D.body.append(doc); D.documentElement.classList.add('xs-printing');
    const done = () => { D.documentElement.classList.remove('xs-printing'); doc.remove(); W.removeEventListener('afterprint', done); };
    W.addEventListener('afterprint', done); setTimeout(() => { W.print(); setTimeout(done, 1500); }, 250);
  };
  /* طباعة مستند كامل جاهز (دون الترويسة الافتراضية) */
  X.printDoc = (node, cls) => {
    const doc = el('div', { class: 'xs-print raw ' + (cls || '') }, node.cloneNode(true));
    D.querySelectorAll('.xs-print').forEach(n => n.remove()); D.body.append(doc); D.documentElement.classList.add('xs-printing');
    const done = () => { D.documentElement.classList.remove('xs-printing'); doc.remove(); W.removeEventListener('afterprint', done); };
    W.addEventListener('afterprint', done); setTimeout(() => { W.print(); setTimeout(done, 1500); }, 250);
  };
  /* بوابة رمز المعلم (نفس آلية المنصة: التحقق بفك تشفير الكشف دون حفظ أي رمز) */
  X.teacherGate = (why, cb) => {
    let ok = false; try { ok = sessionStorage.getItem('sci2:editorOK') === '1'; } catch (e) { }
    if (ok || (PF.isDemo && PF.isDemo())) return cb();
    const inp = el('input', { type: 'password', class: 'xs-in', placeholder: 'رمز المعلم', autocomplete: 'off' });
    const msg = el('p', { class: 'xs-muted' }, why + ' — هذه العملية للمعلم فقط.');
    const go = async () => { b.disabled = true; b.textContent = '⏳ جارٍ التحقق…'; const r = PF.teacherUnlock ? await PF.teacherUnlock(inp.value, true) : false; if (r) { try { sessionStorage.setItem('sci2:editorOK', '1'); } catch (e) { } m.close(); cb(); } else { b.disabled = false; b.textContent = 'تحقق'; msg.textContent = '⚠️ الرمز غير صحيح.'; X.snd.bad(); } };
    const b = X.btn('تحقق', go, 'pri'); inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    const m = X.modal('🔐 صلاحية المعلم', el('div', { class: 'xs-col' }, msg, inp, b)); setTimeout(() => inp.focus(), 50);
  };
  X.xp = (n, badge, name) => { try { PF.addXP(n); if (badge) PF.badge(badge, name); } catch (e) { } };
  X.lessonName = id => { const l = PF.info(id) || {}; return 'الدرس ' + (l.code || '') + ' ' + (l.part || '') + ': ' + (l.title || id); };
  X.UNITS = [['U6', 'الموجات والصوت والضوء', ['L01', 'L02', 'L03', 'L04']], ['U7', 'الدعامة والحركة والاستجابة', ['L05', 'L06', 'L07', 'L08']], ['U8', 'التنظيم والتكاثر', ['L09', 'L10', 'L11', 'L12']], ['U9', 'الغلاف الجوي وتلوث الأرض', ['L13', 'L14', 'L15', 'L16']], ['U10', 'الحركة والتسارع', ['L17', 'L18', 'L19', 'L20']]];


  /* ---------- واجهة افتتاحية موحّدة البنية مختلفة الهوية ----------
     o = { key, chip:[icon,text], small, big, lead, art (Node|html), stats:[[icon,num,label]], acts:[Node] } */
  X.hero = o => el('section', { class: 'xh xs-rv xh-' + o.key },
    o.bg || null,
    el('div', { class: 'xh-copy' },
      o.chip ? el('span', { class: 'xh-chip' }, X.icn(o.chip[0]), o.chip[1]) : null,
      el('h1', { class: 'xh-title' }, o.small ? el('span', null, o.small) : null, el('b', null, o.big)),
      o.lead ? el('p', { class: 'xh-lead' }, o.lead) : null,
      o.stats ? el('div', { class: 'xh-stats' }, o.stats.map(([ic, n, t]) => el('div', null, X.icn(ic), el('b', null, n), el('small', null, t)))) : null,
      o.acts ? el('div', { class: 'xh-acts' }, o.acts) : null),
    o.art ? (typeof o.art === 'string' ? el('div', { class: 'xh-art', html: o.art }) : el('div', { class: 'xh-art' }, o.art)) : null);
  X.sec = (ic, title, sub) => el('div', { class: 'xh-sec xs-rv' }, X.icn(ic), el('div', null, el('h2', null, title), sub ? el('small', null, sub) : null));
  X.page = (key, title, ...kids) => { PF.page(title, el('div', { class: 'xs xs-' + key }, ...kids)); const r = D.querySelector('.xs-' + key); X.reveal(r); return r; };
  /* ---------- مكتبة أيقونات خطية موحّدة (بديل الرموز التعبيرية) ---------- */
  const IC = {
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.8 3.9 5.8 3.9 9s-1.3 6.2-3.9 9c-2.6-2.8-3.9-5.8-3.9-9S9.4 5.8 12 3z"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="2"/><path d="M12 1v4M23 12h-4"/>',
    brain: '<path d="M9 4.5a3 3 0 0 0-5 2.3 3 3 0 0 0-1 5.2 3.2 3.2 0 0 0 2.5 5A3 3 0 0 0 9 19.5V4.5zM15 4.5a3 3 0 0 1 5 2.3 3 3 0 0 1 1 5.2 3.2 3.2 0 0 1-2.5 5 3 3 0 0 1-3.5 2.5V4.5z"/><path d="M9 9.5H7.5M15 9.5h1.5M9 14H7M15 14h2"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v2.6M12 18.9v2.6M21.5 12h-2.6M5.1 12H2.5M18.7 5.3l-1.9 1.9M7.2 16.8l-1.9 1.9M18.7 18.7l-1.9-1.9M7.2 7.2 5.3 5.3"/><circle cx="12" cy="12" r="6.6"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.8 8.2-2.3 5.3-5.3 2.3 2.3-5.3z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 3.5 2 3.5H5"/>',
    calc: '<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><rect x="8" y="5.5" width="8" height="3.5" rx="1"/><path d="M8.5 13h.01M12 13h.01M15.5 13h.01M8.5 16.5h.01M12 16.5h.01M15.5 16.5h.01"/>',
    ruler: '<path d="m3 16.5 13.5-13.5 4.5 4.5L7.5 21z"/><path d="m7 12.5 2 2M10 9.5l1.5 1.5M13 6.5l2 2"/>',
    history: '<path d="M3 12a9 9 0 1 0 2.6-6.4L3 8"/><path d="M3 3v5h5M12 7.5V12l3 2"/>',
    book: '<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5zM4 19.5A1.5 1.5 0 0 0 5.5 21H20v-3"/><path d="M8 7h8M8 10.5h6"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
    folder: '<path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4.2l2 2.2h8.8A1.5 1.5 0 0 1 21 8.7v9.8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z"/>',
    finger: '<path d="M6.5 7.5A7 7 0 0 1 19 12v1.5M5 11v2a7 7 0 0 0 2.2 5.1M9 12a3 3 0 0 1 6 0v1.5c0 2.5.6 4.4 1.6 6M12 12v2c0 3 1 5.2 2.5 7M8.5 4.2A9 9 0 0 1 21 9"/>',
    pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    scale: '<path d="M12 3v18M7 21h10M4.5 7h15M12 5l-7.5 2M12 5l7.5 2"/><path d="m4.5 7-2.5 6a2.8 2.8 0 0 0 5 0zM19.5 7 17 13a2.8 2.8 0 0 0 5 0z"/>',
    trophy: '<path d="M8 3.5h8v5.5a4 4 0 0 1-8 0zM8 5.5H4.5a3.5 3.5 0 0 0 3.8 4.6M16 5.5h3.5a3.5 3.5 0 0 1-3.8 4.6M12 13v4M8.5 21h7M9.5 17h5v4h-5z"/>',
    shield: '<path d="M12 2.8 4.5 5.6v5.9c0 4.6 3.1 8.2 7.5 9.7 4.4-1.5 7.5-5.1 7.5-9.7V5.6z"/>',
    bolt: '<path d="M13 2.5 4.5 13.5H11l-1 8 8.5-11H12z"/>',
    map: '<path d="m9 4-6 2.3v13.4L9 17.4l6 2.3 6-2.3V4l-6 2.3zM9 4v13.4M15 6.3v13.4"/>',
    vault: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="12" cy="12" r="4.3"/><path d="M12 7.7V9.5M12 14.5v1.8M7.7 12H9.5M14.5 12h1.8M5.5 20v1.5M18.5 20v1.5"/>',
    trap: '<path d="M10.3 3.9 2.5 18a2 2 0 0 0 1.7 3h15.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4.5M12 17.2h.01"/>',
    steth: '<path d="M5 3.5v5a5 5 0 0 0 10 0v-5M5 3.5h2M13 3.5h2M10 13.5v2a4.5 4.5 0 0 0 9 0V13"/><circle cx="19" cy="11" r="2"/>',
    moon: '<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    eye: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3.2"/>',
    arm: '<path d="M4 17.5c2-.5 3.2-2 4-4.2l1.4-4.6a2.5 2.5 0 0 1 4.7-.2l.4 1.2c1.7-1.5 4.6-1.4 5.7.8.9 1.9.2 4.2-1.8 5.6-2.6 1.8-6.4 2.6-11 2.8z"/><path d="M9.5 6.2 11 3.5h3l.5 2"/>',
    neuron: '<circle cx="7" cy="12" r="3"/><path d="M10 12h10M17 9.5 20 12l-3 2.5M4.5 10 2.5 7M4.5 14l-2 3M7 9V5.5M7 15v3.5M12.5 12v0M14.5 12v0"/>',
    dna: '<path d="M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9M8.5 6.5h7M8.5 17.5h7M10 9.5h4M10 14.5h4"/>',
    atmo: '<path d="M2.5 19a9.5 9.5 0 0 1 19 0"/><path d="M5.8 19a6.2 6.2 0 0 1 12.4 0M9 19a3 3 0 0 1 6 0M2.5 19h19"/>',
    wave: '<path d="M2 12c2.2-5 4.3-5 6.5 0s4.3 5 6.5 0 4.3-5 6.5 0"/>',
    play: '<path d="M7 4.5v15l12.5-7.5z"/>',
    chart: '<path d="M4 20V4M4 20h16"/><path d="m7 15 3.5-4 3 2.5L19 7"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M4.5 16.5V19a1.5 1.5 0 0 0 1.5 1.5h12a1.5 1.5 0 0 0 1.5-1.5v-2.5"/>',
    check: '<path d="m4.5 12.5 5 5 10-11"/>',
    spark: '<path d="M12 2.5v5M12 16.5v5M2.5 12h5M16.5 12h5M5.3 5.3l3 3M15.7 15.7l3 3M18.7 5.3l-3 3M8.3 15.7l-3 3"/>',
    atom: '<circle cx="12" cy="12" r="1.6"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(-60 12 12)"/>',
    micro: '<path d="M7 21h12M10 18h6M13 18v-3M8.5 3.5l4 2.3-3.5 6-4-2.3zM11.5 11.5A5.5 5.5 0 0 1 18 18"/><circle cx="13" cy="15" r="1.4"/>',
    flask: '<path d="M9.5 3h5M10 3v6.2L4.6 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.4-2.5L14 9.2V3"/><path d="M7.2 14.5h9.6"/>',
    sat: '<rect x="9" y="9" width="6" height="6" rx="1" transform="rotate(45 12 12)"/><path d="m7.8 7.8-3-3M4.8 4.8l-2 2 3 3 2-2M16.2 16.2l3 3M19.2 19.2l2-2-3-3-2 2M18 3.5a3 3 0 0 1 2.5 2.5M17.5 1a5.5 5.5 0 0 1 5.5 5.5"/>',
    magnet: '<path d="M5 3.5h4.5v8a2.5 2.5 0 0 0 5 0v-8H19v8a7 7 0 0 1-14 0z"/><path d="M5 7.5h4.5M14.5 7.5H19"/>',
    planet: '<circle cx="12" cy="12" r="5.5"/><path d="M6.8 14.4C3.7 16.6 2.4 18.7 3.2 19.6c1.2 1.3 6.6-1.3 11.1-5.8s7.1-9.9 5.8-11.1c-.9-.8-3 .5-5.2 3.6"/>',
    rocket: '<path d="M12 2.5c3.3 2.2 5 5.6 5 9.6l-2 4.4H9l-2-4.4c0-4 1.7-7.4 5-9.6z"/><circle cx="12" cy="9.5" r="1.8"/><path d="M9 16.5 6 20l3.5-.7M15 16.5l3 3.5-3.5-.7M10.5 19.5 12 22l1.5-2.5"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.2A6.5 6.5 0 0 1 21.5 20"/>',
    lock: '<rect x="4.5" y="10.5" width="15" height="10.5" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
    hourglass: '<path d="M6.5 3h11M6.5 21h11M7.5 3c0 5 9 5 9 9s-9 4-9 9M16.5 3c0 5-9 5-9 9s9 4 9 9"/>',
    printer: '<path d="M7 9V3.5h10V9M7 17.5H5A1.5 1.5 0 0 1 3.5 16v-5.5A1.5 1.5 0 0 1 5 9h14a1.5 1.5 0 0 1 1.5 1.5V16a1.5 1.5 0 0 1-1.5 1.5h-2"/><path d="M7 14h10v7H7z"/>',
    layers: '<path d="m12 3 9.5 5-9.5 5-9.5-5z"/><path d="m2.5 12.5 9.5 5 9.5-5M2.5 16.5l9.5 5 9.5-5"/>',
    xray: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M12 6v12M8.5 8.5c1.2.8 5.8.8 7 0M8 12c1.3.9 6.7.9 8 0M8.5 15.5c1.2.8 5.8.8 7 0"/>',
    cut: '<circle cx="6" cy="6.5" r="2.5"/><circle cx="6" cy="17.5" r="2.5"/><path d="M8 8 20 18M8 16 20 6"/>'
  };
  X.ic = (name, cls) => `<svg class="xi ${cls || ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[name] || IC.spark}</svg>`;
  X.icn = (name, cls) => el('span', { class: 'xi-w ' + (cls || ''), html: X.ic(name) });
  /* صورة مضغوطة من ملف يرفعه المعلم (تُحفظ محليًا فقط) */
  X.pickImage = (max, cb) => { const f = el('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/svg+xml' }); f.onchange = () => { const file = f.files[0]; if (!file) return; if (file.size > 3e6) return S.toast && S.toast('الملف أكبر من ٣ ميغابايت'); const r = new FileReader(); r.onload = () => { const img = new Image(); img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)), c = D.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); cb(c.toDataURL('image/png')); }; img.src = r.result; }; r.readAsDataURL(file); }; f.click(); };
  /* أوسمة الأقسام الجديدة في «إنجازاتي» */
  const XB = [['detective', '🕵️', 'المحقق العلمي'], ['timss', '🌍', 'جاهز لـ TIMSS'], ['champ', '🏆', 'بطل البطولة'], ['cram', '🛟', 'ناجٍ من ليلة الاختبار'], ['museum', '🏛️', 'زائر المتحف']];
  const meHook = () => { if (!/^#\/me\b/.test(location.hash)) return; const b = D.querySelector('.pf-badges'); if (!b || b.dataset.xb) return; b.dataset.xb = 1; const got = PF.get('badges', {}); XB.forEach(x => b.append(el('div', { class: 'pf-badge' + (got[x[0]] ? ' on' : ''), title: got[x[0]] ? 'حصلت عليه' : 'لم تحصل عليه بعد' }, el('span', null, got[x[0]] ? x[1] : '🔒'), el('b', null, x[2])))); };
  new MutationObserver(() => { clearTimeout(meHook.t); meHook.t = setTimeout(meHook, 80); }).observe(D.documentElement, { childList: true, subtree: true });
})();
