/* ============================================================
   استوديو الفرق (#/groups): السحب العادل • المجموعات المتوازنة بالأدوار • مخطط الجلوس
   الأسماء تظهر فقط إن فتح المعلم الكشف؛ وإلا تظهر أرقام الطلاب.
   ============================================================ */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF, X = W.XS, S = W.SCI || {}; if (!PF || !X) return;
  const el = X.el, AR = X.AR, db = X.db('groups');
  const GMx = () => W.GM;
  const secs = () => GMx() && GMx().sections ? GMx().sections() : Object.keys(W.STUDENTS_COUNT || W.STUDENTS || {});
  const roster = sec => { const R = GMx() ? GMx().names(sec) : { names: [] }; const n = (W.STUDENTS_COUNT || {})[sec] || R.names.length; return Array.from({ length: n }, (_, k) => ({ i: k + 1, n: R.real && R.names[k] ? R.names[k] : 'الطالب رقم ' + AR(k + 1), real: !!(R.real && R.names[k]) })); };
  const st = () => db.get({ sec: secs()[0], bag: {}, absent: {}, hist: {}, size: 4, by: 'size', mode: 'bal', groups: {}, seats: { r: 3, c: 3 } });
  const save = fn => db.up(v => { fn(v); return v; }, st());
  const score = sec => { const m = {}; (GMx() ? GMx().atts() : []).filter(a => a.sec === sec).forEach(a => { (m[a.i] = m[a.i] || []).push(+a.score || 0); }); const o = {}; Object.keys(m).forEach(k => o[k] = m[k].reduce((x, y) => x + y, 0) / m[k].length); return o; };
  const ROLES = [['قائد الفريق', '#fbbf24', 'star'], ['الكاتب', '#38bdf8', 'book'], ['المتحدث', '#f472b6', 'users'], ['مراقب الوقت', '#34d399', 'clock'], ['المدقّق العلمي', '#a78bfa', 'search'], ['مسؤول الأدوات', '#fb923c', 'flask']];
  const GC = ['#22d3ee', '#f472b6', '#a78bfa', '#fbbf24', '#34d399', '#fb7185', '#60a5fa', '#facc15', '#2dd4bf', '#c084fc'];
  const GN = ['الذرّة', 'المجرّة', 'النيوترون', 'الموجة', 'الطيف', 'الكوكب', 'الشعاع', 'المغناطيس', 'البلّورة', 'النواة'];

  function page(tab) {
    tab = ['pick', 'make', 'seat'].includes(tab) ? tab : 'pick';
    const s = st(); if (!secs().includes(s.sec)) s.sec = secs()[0];
    const secSel = el('div', { class: 'gp-secs' }, secs().map(k => el('button', { type: 'button', class: k === s.sec ? 'on' : '', onclick: () => { save(v => { v.sec = k; }); page(tab); } }, k)));
    const tabs = el('nav', { class: 'gp-tabs' }, [['pick', 'target', 'السحب العادل'], ['make', 'users', 'صانع المجموعات'], ['seat', 'layers', 'مخطط الجلوس']].map(([k, ic, t]) => el('a', { href: '#/groups/' + k, class: k === tab ? 'on' : '', html: X.ic(ic) + '<span>' + t + '</span>' })));
    const body = el('div', { class: 'gp-body' });
    const anyReal = roster(s.sec).some(x => x.real);
    X.page('groups', 'استوديو الفرق', X.hero({ key: 'groups', chip: ['users', 'عدالة وتنظيم في ثوانٍ'], small: 'استوديو', big: 'الفرق', lead: 'سحب عادل لا يتكرر فيه اسم حتى يأتي دور الجميع، ومجموعات متوازنة بحسب مستوى الطلاب الفعلي مع توزيع الأدوار، ومخطط جلوس جاهز للعرض والطباعة.', art: reelArt() }),
      el('div', { class: 'gp-bar xs-rv' }, el('div', null, el('small', null, 'الشعبة'), secSel), tabs), anyReal ? null : el('p', { class: 'sx-msg gp-note' }, '🔒 الكشف مقفل: تظهر أرقام الطلاب بدل الأسماء. افتح الكشف برمز المعلم من «أدوات المعلم» لإظهار الأسماء.'), body);
    ({ pick, make, seat })[tab](body, s); X.reveal(body);
  }
  const reelArt = () => el('div', { class: 'gp-art' }, el('div', { class: 'gp-reel' }, ['٧', '١٢', '٣', '٢١', '٩'].map((n, i) => el('span', { class: i === 2 ? 'mid' : '' }, 'الطالب رقم ' + n))), el('div', { class: 'gp-spot' }), [0, 1, 2, 3, 4, 5].map(i => el('i', { class: 'gp-conf', style: '--i:' + i })));

  /* ---------------- ١) السحب العادل ---------------- */
  function pick(body, s) {
    const all = roster(s.sec), absent = new Set(s.absent[s.sec] || []);
    const present = () => all.filter(x => !absent.has(x.i));
    const bag = () => { const b = (st().bag[s.sec] || []).filter(i => !absent.has(i) && i <= all.length); return b.length ? b : present().map(x => x.i); };
    const reel = el('div', { class: 'gp-slot' }, el('div', { class: 'gp-strip' }), el('div', { class: 'gp-win' }));
    const out = el('div', { class: 'gp-out' }, el('b', null, 'جاهز للسحب'), el('small', null, 'اضغط الزر أو المسافة'));
    const left = el('span', { class: 'gp-left' }), hist = el('div', { class: 'gp-hist' });
    const paintInfo = () => { left.textContent = 'في الكيس: ' + AR(bag().length) + ' من ' + AR(present().length); const h = (st().hist[s.sec] || []).slice(-12).reverse(); hist.replaceChildren(...h.map((i, k) => el('span', { class: k ? '' : 'new' }, (all[i - 1] || {}).n || i))); };
    let spinning = false;
    const draw = (count = 1) => { if (spinning) return; let b = bag(); if (!b.length) return; spinning = true;
      const picks = []; for (let k = 0; k < count && b.length; k++) { const j = Math.floor(Math.random() * b.length); picks.push(b[j]); b = b.filter((_, q) => q !== j); if (!b.length && k < count - 1) b = present().map(x => x.i).filter(i => !picks.includes(i)); }
      save(v => { v.bag[s.sec] = b; v.hist[s.sec] = (v.hist[s.sec] || []).concat(picks).slice(-60); });
      const strip = reel.querySelector('.gp-strip'), pool = present(), N = 34, items = [];
      for (let k = 0; k < N; k++) items.push(pool[Math.floor(Math.random() * pool.length)].n); items.push(picks.map(i => all[i - 1].n).join(' و '));
      strip.replaceChildren(...items.map(t => el('span', null, t))); strip.style.transition = 'none'; strip.style.transform = 'translateY(0)';
      out.className = 'gp-out wait'; out.replaceChildren(el('b', null, '…'));
      requestAnimationFrame(() => requestAnimationFrame(() => { const hgt = strip.firstChild.getBoundingClientRect().height; strip.style.transition = 'transform 3.2s cubic-bezier(.12,.75,.12,1)'; strip.style.transform = `translateY(${-hgt * N}px)`; }));
      let ticks = 0; const tk = setInterval(() => { if (++ticks > 22) return clearInterval(tk); try { X.snd.flip(); } catch (e) { } }, 60 + ticks * 4);
      setTimeout(() => { spinning = false; X.snd.fanfare(); out.className = 'gp-out win'; out.replaceChildren(el('small', null, count > 1 ? 'الثنائي المختار' : 'الدور على'), el('b', null, picks.map(i => all[i - 1].n).join(' و '))); burst(reel); paintInfo(); }, 3300);
    };
    const absBox = el('details', { class: 'gp-abs' }, el('summary', null, X.icn('users'), 'الغياب اليوم (لا يدخلون السحب)'), el('div', { class: 'gp-chips' }, all.map(x => el('button', { type: 'button', class: absent.has(x.i) ? 'off' : '', onclick: e => { absent.has(x.i) ? absent.delete(x.i) : absent.add(x.i); e.currentTarget.classList.toggle('off'); save(v => { v.absent[s.sec] = [...absent]; }); paintInfo(); } }, x.real ? x.n : AR(x.i)))));
    const onKey = e => { if (e.code === 'Space' && !/INPUT|TEXTAREA|BUTTON/.test((D.activeElement || {}).tagName)) { e.preventDefault(); draw(1); } };
    D.addEventListener('keydown', onKey); W.addEventListener('hashchange', () => D.removeEventListener('keydown', onKey), { once: true });
    body.replaceChildren(el('section', { class: 'gp-stage xs-rv' }, el('div', { class: 'gp-lights' }, Array.from({ length: 14 }, (_, k) => el('i', { style: '--k:' + k }))), reel, out,
      el('div', { class: 'sx-acts gp-acts' }, el('button', { type: 'button', class: 'xh-btn', onclick: () => draw(1), html: X.ic('play') + '<span>اسحب اسمًا</span>' }), el('button', { type: 'button', class: 'xh-ghost', onclick: () => draw(2), html: X.ic('users') + '<span>اسحب ثنائيًا</span>' }), X.btn('↺ املأ الكيس من جديد', () => { save(v => { v.bag[s.sec] = []; }); paintInfo(); X.snd.glass(); })), left),
      el('section', { class: 'xpanel xs-rv' }, el('span', { class: 'sx-k' }, X.icn('history'), 'آخر من وقع عليهم الدور'), hist), absBox);
    paintInfo();
  }
  function burst(host) { const r = host.getBoundingClientRect(); for (let k = 0; k < 26; k++) { const p = el('i', { class: 'gp-p', style: `--x:${(Math.random() - .5) * 520}px;--y:${-120 - Math.random() * 220}px;--r:${Math.random() * 720}deg;background:${GC[k % GC.length]}` }); host.append(p); setTimeout(() => p.remove(), 1400); } void r; }

  /* ---------------- ٢) صانع المجموعات ---------------- */
  function make(body, s) {
    const all = roster(s.sec).filter(x => !(s.absent[s.sec] || []).includes(x.i)), sc = score(s.sec);
    const known = Object.keys(sc).length, med = (() => { const v = Object.values(sc).sort((a, b) => a - b); return v.length ? v[Math.floor(v.length / 2)] : 50; })();
    const build = () => { const c = st(), n = all.length, G = c.by === 'size' ? Math.max(1, Math.round(n / c.size)) : Math.max(1, Math.min(n, c.size)); const gs = Array.from({ length: G }, () => []);
      let order = X.shuffle(all); if (c.mode === 'bal') order = order.sort((a, b) => (sc[b.i] ?? med) - (sc[a.i] ?? med));
      order.forEach((x, k) => { const round = Math.floor(k / G), pos = k % G; gs[c.mode === 'bal' && round % 2 ? G - 1 - pos : pos].push(x.i); });
      save(v => { v.groups[s.sec] = gs.map(g => X.shuffle(g)); }); paint(); X.snd.fanfare(); };
    const wrap = el('div', { class: 'gp-groups' });
    const paint = () => { const gs = (st().groups[s.sec] || []), find = i => all.find(x => x.i === i) || { n: 'الطالب رقم ' + AR(i) };
      wrap.replaceChildren(...(gs.length ? gs.map((g, gi) => { const avg = g.length ? g.reduce((a, i) => a + (sc[i] ?? med), 0) / g.length : 0; return el('article', { class: 'gp-team', style: '--c:' + GC[gi % GC.length] + ';--d:' + gi * 70 + 'ms' },
        el('header', null, el('i', null, AR(gi + 1)), el('div', null, el('b', null, 'فريق ' + GN[gi % GN.length]), el('small', null, AR(g.length) + ' أعضاء' + (known ? ' • متوسط الأداء ' + AR(Math.round(avg)) + '٪' : '')))),
        el('ol', null, g.map((i, k) => el('li', null, el('span', { class: 'gp-role', style: '--rc:' + ROLES[k % ROLES.length][1], html: X.ic(ROLES[k % ROLES.length][2]) + '<em>' + ROLES[k % ROLES.length][0] + '</em>' }), el('b', null, find(i).n))))); }) : [el('p', { class: 'sx-empty' }, 'اضغط «كوّن المجموعات» لتظهر الفرق هنا.')])); };
    const c = st();
    const seg = (k, opts) => el('div', { class: 'sx-seg' }, opts.map(([v, t]) => el('button', { type: 'button', class: st()[k] === v ? 'on' : '', onclick: e => { save(x => { x[k] = v; }); e.currentTarget.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === e.currentTarget)); lab.textContent = st().by === 'size' ? 'عدد الأعضاء في الفريق' : 'عدد الفرق'; } }, t)));
    const num = el('b', null, AR(c.size)), lab = el('span', null, c.by === 'size' ? 'عدد الأعضاء في الفريق' : 'عدد الفرق');
    const step = d => { save(v => { v.size = Math.max(2, Math.min(10, v.size + d)); }); num.textContent = AR(st().size); };
    body.replaceChildren(el('section', { class: 'xpanel gp-ctl xs-rv' },
      el('div', null, el('small', null, 'طريقة التوزيع'), seg('mode', [['bal', 'متوازنة حسب الأداء'], ['rnd', 'عشوائية']])),
      el('div', null, el('small', null, 'التحديد بـ'), seg('by', [['size', 'حجم الفريق'], ['count', 'عدد الفرق']])),
      el('div', { class: 'ex-cnt' }, lab, el('div', null, el('button', { type: 'button', onclick: () => step(-1) }, '−'), num, el('button', { type: 'button', onclick: () => step(1) }, '+'))),
      el('div', { class: 'sx-acts' }, el('button', { type: 'button', class: 'xh-btn', onclick: build, html: X.ic('spark') + '<span>كوّن المجموعات</span>' }), X.btn('🖨️ طباعة', () => X.print('مجموعات الشعبة ' + s.sec, wrap.cloneNode(true))), X.btn('⛶ عرض على السبورة', () => { const n = wrap.closest('.gp-body'); (n.requestFullscreen || n.webkitRequestFullscreen || (() => { })).call(n); })),
      el('p', { class: 'gp-hint' }, known ? 'التوزيع المتوازن يعتمد على متوسط نتائج ' + AR(known) + ' طالبًا في ألعاب المنصة على هذا الجهاز؛ ومن لا نتائج له يُعامل بالمتوسط.' : 'لا توجد نتائج محفوظة لهذه الشعبة بعد، فسيكون التوزيع المتوازن قريبًا من العشوائي.')), wrap);
    paint();
  }

  /* ---------------- ٣) مخطط الجلوس ---------------- */
  function seat(body, s) {
    const gs = st().groups[s.sec] || [], all = roster(s.sec), name = i => { const x = all[i - 1]; return x ? (x.real ? x.n : AR(i)) : AR(i); };
    if (!gs.length) { body.replaceChildren(el('section', { class: 'xpanel xs-rv gp-emptyseat' }, X.icn('layers'), el('h3', null, 'كوّن المجموعات أولًا'), el('p', null, 'مخطط الجلوس يرتّب كل فريق حول طاولة.'), el('a', { class: 'xh-btn', href: '#/groups/make', html: X.ic('users') + '<span>إلى صانع المجموعات</span>' }))); return; }
    const room = el('div', { class: 'gp-room' }, el('div', { class: 'gp-board' }, 'السبورة'), el('div', { class: 'gp-tdesk' }, 'مكتب المعلم'),
      el('div', { class: 'gp-tables', style: '--cols:' + Math.min(4, Math.ceil(Math.sqrt(gs.length))) }, gs.map((g, gi) => el('div', { class: 'gp-table', style: '--c:' + GC[gi % GC.length] }, el('div', { class: 'gp-top' }, el('b', null, AR(gi + 1)), el('small', null, GN[gi % GN.length])),
        g.map((i, k) => { const a = (k / g.length) * Math.PI * 2 - Math.PI / 2; return el('span', { class: 'gp-chair', style: `--x:${Math.cos(a) * 92}px;--y:${Math.sin(a) * 78}px` }, name(i)); })))), el('div', { class: 'gp-door' }, 'الباب'));
    body.replaceChildren(el('section', { class: 'xpanel xs-rv' }, el('div', { class: 'sx-acts' }, X.btn('🖨️ اطبع المخطط', () => X.print('مخطط جلوس الشعبة ' + s.sec, room.cloneNode(true))), X.btn('⛶ ملء الشاشة', () => (room.requestFullscreen || (() => { })).call(room))), room));
  }
  PF.routes.groups = ([tab]) => page(tab);
})();
