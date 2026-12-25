/* =====================================================
   pf-events.js — «ساحة البطولات والكأس» — المسار #/events
   لوحة البطولات وقاعة الأبطال • معالج إنشاء (محمي برمز المعلم) • شجرة بطولة حيّة بخطوط نيون
   • بطاقة مواجهة سينمائية (سين جيم / الألعاب الحركية / جولة حسم مدمجة من بنك الدروس / تسجيل النتيجة)
   • حفل تتويج بكأس ثلاثي الأبعاد وشهادة بطولة للطباعة
   التخزين: sci_events_v1
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF, S = W.SCI, X = W.XS;
  if (!PF || !X) return;
  const el = X.el, AR = X.AR, db = X.db('sci_events_v1');
  const get = () => db.get({ cur: null, hall: [] }), put = v => db.set(v);
  const COLS = ['#22d3ee', '#a78bfa', '#f472b6', '#fbbf24', '#4ade80', '#fb923c', '#60a5fa', '#f87171'];
  const LOGOS = ['⚛️', '🔬', '🧪', '🧬', '🛰️', '🧲', '💡', '🌋'];
  const EIC = { '⚛️': 'atom', '🔬': 'micro', '🧪': 'flask', '🧬': 'dna', '🛰️': 'sat', '🧲': 'magnet', '💡': 'bulb', '🌋': 'planet' };
  let gid = 0;
  const crestSVG = t => { const id = 'evc' + (++gid), ic = X.ic(EIC[t.e] || 'star').replace('class="xi "', 'x="12" y="13" width="24" height="24" stroke="#fff" stroke-width="2"'); return `<svg viewBox="0 0 48 56" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.c}"/><stop offset="1" stop-color="${t.c}" stop-opacity=".55"/></linearGradient></defs><path d="M24 2 45 9v17c0 14-9 24-21 28C12 50 3 40 3 26V9z" fill="#0b1020"/><path d="M24 4 43 10.4V26c0 12.6-8 21.6-19 25.6C13 47.6 5 38.6 5 26V10.4z" fill="url(#${id})"/><path d="M24 8 39 13v13c0 10-6.4 17.4-15 20.8C15.4 43.4 9 36 9 26V13z" fill="none" stroke="#fff" stroke-opacity=".35"/><path d="M5 18h38" stroke="#000" stroke-opacity=".12" stroke-width="6"/>${ic}</svg>`; };
  const CR = (t, cls) => el('span', { class: 'ev-crest ' + (cls || ''), html: crestSVG(t) });
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const scopeName = sc => sc.type === 'all' ? 'المنهج كاملًا' : sc.type === 'U' ? 'وحدة ' + (X.UNITS.find(u => u[0] === sc.id) || [0, ''])[1] : X.lessonName(sc.id);

  PF.routes.events = () => hub();

  /* ======================= اللوحة وقاعة الأبطال ======================= */
  function hub() {
    const s = get(), T = s.cur;
    const played = T ? T.matches.filter(m => m.win !== null).length : 0, total = T ? T.matches.length : 0;
    const stageName = T ? (T.done ? 'انتهت البطولة' : (T.rounds || [])[Math.min(...T.matches.filter(m => m.win === null).map(m => m.r).concat([99]))] || '') : '';
    const newT = () => X.teacherGate('إنشاء بطولة جديدة', () => { if (!get().cur || confirm('توجد بطولة جارية. هل تريد استبدالها ببطولة جديدة؟')) wizard(); });
    const hero = el('section', { class: 'ev-arena xs-rv' },
      el('div', { class: 'ev-beams', 'aria-hidden': 'true' }, el('i'), el('i'), el('i'), el('i')), el('canvas', { class: 'ev-crowd', 'aria-hidden': 'true' }),
      el('div', { class: 'ev-acopy' },
        el('span', { class: 'ev-season' }, X.icn('trophy'), 'موسم البطولات العلمية'),
        el('h1', { class: 'ev-title' }, el('span', null, 'ساحة'), el('b', null, 'البطولات والكأس')),
        el('p', { class: 'ev-lead' }, 'نافس بين الشُّعب أو بين فرق الصف بشجرة بطولة حيّة على السبورة الذكية. شغّل كل مباراة بألعاب المنصة أو بجولة حسم مدمجة، ثم توّج البطل بالكأس.'),
        T ? el('div', { class: 'ev-live' }, el('span', { class: 'ev-dot' }), el('b', null, T.done ? 'انتهت: ' + T.title : 'مباشر الآن: ' + T.title), el('small', null, stageName + ' • ' + AR(played) + ' / ' + AR(total) + ' مباريات')) : null,
        el('div', { class: 'ev-acts' }, el('button', { type: 'button', class: 'ev-cta', onclick: () => { X.snd.glass(); T ? newT() : X.teacherGate('إنشاء بطولة جديدة', wizard); }, html: X.ic('spark') + '<span>' + (T ? 'بطولة جديدة' : 'أنشئ بطولة الآن') + '</span>' }), T ? el('a', { class: 'ev-ghost', href: '#ev-board', html: X.ic('chart') + '<span>شجرة البطولة</span>' }) : null)),
      el('div', { class: 'ev-podium' }, el('div', { class: 'ev-rays' }), el('div', { class: 'ev-cupic', html: trophy() }), el('div', { class: 'ev-ped' }, el('b', null, T && T.done && team(T, T.champ) ? team(T, T.champ).n : 'بطل الموسم'), el('small', null, T && T.done ? 'البطل' : 'بانتظار التتويج'))));
    const how = el('section', { class: 'ev-how xs-rv' }, [['users', 'كوّن الفرق', 'الشُّعب الست أو ٤–٨ فرق صفية بألوان وشعارات.'], ['spark', 'أجرِ القرعة', 'قرعة متحركة توزّع المواجهات أمام الطلاب.'], ['bolt', 'العب المواجهات', 'سين جيم، أو الألعاب الحركية، أو جولة حسم مدمجة.'], ['trophy', 'توّج البطل', 'حفل تتويج وشهادة رسمية وقاعة للأبطال.']].map(([ic, b, t], i) => el('div', null, el('i', null, AR(i + 1)), X.icn(ic), el('b', null, b), el('small', null, t))));
    const curBox = T ? el('section', { class: 'ev-board xs-rv', id: 'ev-board' },
      el('div', { class: 'ev-bhead' }, el('div', null, el('span', { class: 'ev-bk' }, T.done ? 'انتهت البطولة' : 'البطولة الجارية'), el('h2', null, T.title), el('p', null, (T.mode === 'sec' ? 'بطولة الشُّعب الرسمية' : 'بطولة الفرق الصفية') + ' • ' + AR(T.teams.length) + ' فرق • الأسئلة: ' + scopeName(T.scope) + (T.fmt === 'groups' ? ' • نظام المجموعتين' : ''))),
        el('div', { class: 'ev-bacts' }, T.done ? X.btn('🏆 حفل التتويج من جديد', () => ceremony(T), 'gold') : null, X.btn('🗑️ إنهاء البطولة وحذفها', () => X.teacherGate('إنهاء البطولة الحالية', () => { if (confirm('ستُحذف البطولة الحالية (يبقى سجل الأبطال). متابعة؟')) { const v = get(); v.cur = null; put(v); hub(); } })))),
      el('div', { class: 'ev-teams' }, T.teams.map(t => el('span', { class: 'ev-chip', style: '--tc:' + t.c }, CR(t), t.n))), bracket(T)) : null;
    const hall = el('section', { class: 'ev-hallw xs-rv' }, el('div', { class: 'ev-hh' }, X.icn('star'), el('h2', null, 'قاعة الأبطال'), el('small', null, AR(s.hall.length) + ' ألقاب')),
      s.hall.length ? el('div', { class: 'ev-hall' }, s.hall.slice().reverse().map(x => el('article', { style: '--tc:' + (x.c || '#fbbf24') }, x.e ? CR({ e: x.e, c: x.c || '#fbbf24' }) : X.icn('trophy'), el('div', null, el('b', null, x.champ), el('small', null, x.title), el('em', null, AR(x.date)))))) : el('div', { class: 'ev-hempty' }, Array.from({ length: 3 }, () => el('span', { html: X.ic('trophy') })), el('p', null, 'لم يُتوَّج أحد بعد — أول بطل سيُنقش اسمه هنا.')));
    PF.page('ساحة البطولات والكأس', el('div', { class: 'xs xs-events' }, hero, T ? null : how, curBox, hall));
    const root = D.querySelector('.xs-events'); X.reveal(root); crowd(root.querySelector('.ev-crowd'));
    requestAnimationFrame(drawLinks);
  }
  function crowd(cv) {
    if (!cv) return; const ctx = cv.getContext('2d'); let raf = 0, P = [], w = 0, h = 0;
    const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); w = r.width; h = r.height; cv.width = w * d; cv.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); P = []; for (let row = 0; row < 7; row++) for (let x = 0; x < w; x += 13 + row * 1.5) P.push({ x: x + (row % 2) * 6 + Math.random() * 4, y: h - 8 - row * 15 - Math.random() * 3, r: 6 - row * .45, c: Math.random(), f: 0 }); };
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fr = t => { if (!cv.isConnected) return; ctx.clearRect(0, 0, w, h); P.forEach(p => { const b = Math.sin(t / 300 + p.x * .05) * (still ? 0 : 1.4); ctx.fillStyle = `rgba(${30 + p.c * 30},${20 + p.c * 20},${60 + p.c * 60},.95)`; ctx.beginPath(); ctx.arc(p.x, p.y + b, p.r, 0, 7); ctx.arc(p.x, p.y + b + p.r * 1.9, p.r * 1.5, Math.PI, 0); ctx.fill(); if (!still && Math.random() < .0009) p.f = 1; if (p.f > 0) { ctx.fillStyle = `rgba(255,255,255,${p.f})`; ctx.beginPath(); ctx.arc(p.x, p.y + b - 2, 3 + 6 * p.f, 0, 7); ctx.fill(); p.f -= .08; } }); raf = requestAnimationFrame(fr); };
    size(); new ResizeObserver(size).observe(cv); raf = requestAnimationFrame(fr); void raf;
  }

  /* ======================= معالج الإنشاء ======================= */
  function wizard() {
    const st = { title: 'بطولة أبطال العلوم', mode: 'sec', fmt: 'bye', n: 4, scope: { type: 'all' }, teams: [] };
    const body = el('div', { class: 'ev-wiz' });
    const m = X.modal('✨ إنشاء بطولة جديدة', body, { cls: 'wide', sticky: true });
    const paint = () => {
      const secs = (S.secs && S.secs()) || ['٢ع١', '٢ع٢', '٢ع٣', '٢ع٤', '٢ع٥', '٢ع٦'];
      if (st.mode === 'sec') st.teams = secs.slice(0, 6).map((n, i) => ({ n, c: COLS[i], e: LOGOS[i] }));
      else if (st.teams.length !== st.n || st.teams.fromSec) { st.teams = Array.from({ length: st.n }, (_, i) => ({ n: ['فريق النيوترون', 'فريق الفوتون', 'فريق الإلكترون', 'فريق البروتون', 'فريق الكوارك', 'فريق الجزيء', 'فريق المجرّة', 'فريق المدار'][i], c: COLS[i], e: LOGOS[i] })); }
      const tIn = el('input', { class: 'xs-in', value: st.title, maxlength: 60, 'aria-label': 'عنوان البطولة' }); tIn.oninput = () => st.title = tIn.value;
      const seg = (k, opts) => el('div', { class: 'xs-chips' }, opts.map(([v, l]) => el('button', { type: 'button', class: 'xs-chip' + (st[k] === v ? ' on' : ''), onclick: () => { st[k] = v; X.snd.glass(); paint(); } }, l)));
      const scopeSel = el('select', { class: 'xs-in', 'aria-label': 'نطاق الأسئلة' }, el('option', { value: 'all' }, 'المنهج كاملًا'), X.UNITS.map(u => el('option', { value: 'U:' + u[0] }, 'وحدة: ' + u[1])), PF.READY().map(l => el('option', { value: 'L:' + l.id }, X.lessonName(l.id))));
      scopeSel.value = st.scope.type === 'all' ? 'all' : st.scope.type + ':' + st.scope.id; scopeSel.onchange = () => { const v = scopeSel.value; st.scope = v === 'all' ? { type: 'all' } : { type: v.split(':')[0], id: v.split(':')[1] }; };
      body.replaceChildren(
        el('label', { class: 'ev-f' }, el('b', null, '١) عنوان البطولة'), tIn, el('div', { class: 'xs-chips' }, ['كأس وحدة الموجات', 'بطولة أبطال العلوم', 'كأس الجسم المتحرك', 'دوري الأرض والغلاف الجوي', 'كأس السرعة والتسارع'].map(x => el('button', { type: 'button', class: 'xs-chip', onclick: () => { st.title = x; paint(); } }, x)))),
        el('div', { class: 'ev-f' }, el('b', null, '٢) النمط'), seg('mode', [['sec', '🏫 بطولة الشُّعب الرسمية (٦ فرق)'], ['teams', '👥 بطولة الفرق الصفية']]),
          st.mode === 'sec' ? seg('fmt', [['bye', 'تصفيات تمهيدية + تأهل مباشر للأول والثاني'], ['groups', 'مجموعتان (٣ فرق لكل مجموعة) ثم نصف النهائي']]) : seg('n', [[4, '٤ فرق'], [8, '٨ فرق']])),
        st.mode === 'teams' ? el('div', { class: 'ev-f' }, el('b', null, 'أسماء الفرق وألوانها وشعاراتها'), el('div', { class: 'ev-tedit' }, st.teams.map((t, i) => { const n = el('input', { class: 'xs-in', value: t.n, maxlength: 24, 'aria-label': 'اسم الفريق ' + AR(i + 1) }); n.oninput = () => t.n = n.value.trim() || t.n;
          return el('div', { style: '--tc:' + t.c }, el('button', { type: 'button', class: 'ev-logo', title: 'غيّر الشعار', onclick: e => { t.e = LOGOS[(LOGOS.indexOf(t.e) + 1) % LOGOS.length]; e.currentTarget.innerHTML = crestSVG(t); } , html: crestSVG(t) }), n, el('button', { type: 'button', class: 'ev-colr', title: 'غيّر اللون', style: 'background:' + t.c, onclick: e => { t.c = COLS[(COLS.indexOf(t.c) + 1) % COLS.length]; e.currentTarget.style.background = t.c; e.currentTarget.parentElement.style.setProperty('--tc', t.c); } })); }))) : '',
        el('label', { class: 'ev-f' }, el('b', null, '٣) نطاق الأسئلة'), scopeSel),
        el('div', { class: 'ev-f' }, el('b', null, '٤) القرعة'), el('div', { class: 'ev-draw' }, st.teams.map(t => el('span', { class: 'ev-chip', style: '--tc:' + t.c }, CR(t), t.n)))),
        el('div', { class: 'xs-acts' }, X.btn('🎲 إجراء القرعة وبدء البطولة', () => draw(), 'gold big')));
    };
    function draw() {
      const box = body.querySelector('.ev-draw'), order = X.shuffle(st.teams); let k = 0; X.snd.radar();
      const iv = setInterval(() => { const sh = X.shuffle(st.teams); box.replaceChildren(...sh.map(t => el('span', { class: 'ev-chip shuf', style: '--tc:' + t.c }, CR(t), t.n))); X.snd.flip(); if (++k > 10) { clearInterval(iv); box.replaceChildren(...order.map((t, i) => el('span', { class: 'ev-chip in', style: '--tc:' + t.c + ';--d:' + i * 90 + 'ms' }, el('i', null, AR(i + 1)), CR(t), t.n))); X.snd.advance();
        setTimeout(() => { const T = make(Object.assign({}, st, { teams: order })); const v = get(); v.cur = T; put(v); m.close(); hub(); }, 1300); } }, 130);
    }
    paint();
  }
  /* إنشاء البنية */
  function make(st) {
    const T = { id: uid(), title: st.title.trim() || 'بطولة أبطال العلوم', mode: st.mode, fmt: st.mode === 'sec' ? st.fmt : 'ko', scope: st.scope, teams: st.teams.map((t, i) => Object.assign({ id: 't' + i }, t)), matches: [], done: false, created: PF.today() };
    const M = (id, r, a, b, next, slot, lab) => T.matches.push({ id, r, a, b, sa: null, sb: null, win: null, next, slot, lab });
    const t = i => T.teams[i].id;
    if (T.mode === 'sec' && T.fmt === 'bye') { // ٦ فرق: الأول والثاني إلى نصف النهائي مباشرة
      M('q1', 0, t(2), t(5), 's1', 'b', 'تمهيدي ١'); M('q2', 0, t(3), t(4), 's2', 'b', 'تمهيدي ٢');
      M('s1', 1, t(0), null, 'f', 'a', 'نصف النهائي ١'); M('s2', 1, t(1), null, 'f', 'b', 'نصف النهائي ٢'); M('f', 2, null, null, null, null, 'النهائي');
      T.byes = [t(0), t(1)]; T.rounds = ['التمهيدي', 'نصف النهائي', 'النهائي'];
    } else if (T.mode === 'sec') { // مجموعتان
      T.groups = [[t(0), t(2), t(4)], [t(1), t(3), t(5)]];
      T.groups.forEach((g, gi) => [[0, 1], [0, 2], [1, 2]].forEach(([x, y], k) => M('g' + gi + k, 0, g[x], g[y], null, null, 'المجموعة ' + (gi ? 'ب' : 'أ'))));
      M('s1', 1, null, null, 'f', 'a', 'نصف النهائي ١ (أول أ × ثاني ب)'); M('s2', 1, null, null, 'f', 'b', 'نصف النهائي ٢ (أول ب × ثاني أ)'); M('f', 2, null, null, null, null, 'النهائي');
      T.rounds = ['دور المجموعات', 'نصف النهائي', 'النهائي'];
    } else if (T.teams.length === 4) { M('s1', 0, t(0), t(3), 'f', 'a', 'نصف النهائي ١'); M('s2', 0, t(1), t(2), 'f', 'b', 'نصف النهائي ٢'); M('f', 1, null, null, null, null, 'النهائي'); T.rounds = ['نصف النهائي', 'النهائي']; }
    else { [[0, 7], [3, 4], [1, 6], [2, 5]].forEach(([a, b], i) => M('q' + (i + 1), 0, t(a), t(b), 's' + (i < 2 ? 1 : 2), i % 2 ? 'b' : 'a', 'ربع النهائي ' + AR(i + 1))); M('s1', 1, null, null, 'f', 'a', 'نصف النهائي ١'); M('s2', 1, null, null, 'f', 'b', 'نصف النهائي ٢'); M('f', 2, null, null, null, null, 'النهائي'); T.rounds = ['ربع النهائي', 'نصف النهائي', 'النهائي']; }
    return T;
  }
  const team = (T, id) => T.teams.find(x => x.id === id);
  /* ترتيب المجموعة */
  function table(T, gi) { const g = T.groups[gi], rows = g.map(id => ({ id, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 })), R = id => rows.find(r => r.id === id);
    T.matches.filter(m => m.id.startsWith('g' + gi) && m.win !== null).forEach(m => { const a = R(m.a), b = R(m.b); a.gf += m.sa; a.ga += m.sb; b.gf += m.sb; b.ga += m.sa; if (m.win === 'draw') { a.d++; b.d++; a.p++; b.p++; } else { const w = m.win === m.a ? a : b, l = m.win === m.a ? b : a; w.w++; w.p += 3; l.l++; } });
    return rows.sort((x, y) => y.p - x.p || (y.gf - y.ga) - (x.gf - x.ga) || y.gf - x.gf); }
  function settle(T) {
    if (T.groups) { const gDone = gi => T.matches.filter(m => m.id.startsWith('g' + gi)).every(m => m.win !== null);
      if (gDone(0) && gDone(1)) { const A = table(T, 0), B = table(T, 1), s1 = T.matches.find(m => m.id === 's1'), s2 = T.matches.find(m => m.id === 's2'); if (!s1.a) { s1.a = A[0].id; s1.b = B[1].id; s2.a = B[0].id; s2.b = A[1].id; } } }
    T.matches.forEach(m => { if (m.win && m.next) { const n = T.matches.find(x => x.id === m.next); n[m.slot] = m.win; } });
    const f = T.matches.find(m => m.id === 'f'); if (f && f.win && !T.done) { T.done = true; T.champ = f.win; return true; } return false; }

  /* ======================= شجرة البطولة ======================= */
  function bracket(T) {
    const cols = T.rounds.map((r, ri) => el('div', { class: 'ev-col' }, el('h4', null, r), T.matches.filter(m => m.r === ri).map(m => matchBox(T, m))));
    const g = T.groups ? el('div', { class: 'ev-groups' }, T.groups.map((_, gi) => el('table', { class: 'ev-gt' }, el('caption', null, 'المجموعة ' + (gi ? 'ب' : 'أ')), el('tr', null, ['الفريق', 'لعب', 'فوز', 'تعادل', 'خسارة', 'له', 'عليه', 'نقاط'].map(x => el('th', null, x))),
      table(T, gi).map((r, k) => { const tm = team(T, r.id); return el('tr', { class: k < 2 ? 'q' : '' }, el('td', null, CR(tm), tm.n), [r.w + r.d + r.l, r.w, r.d, r.l, r.gf, r.ga, r.p].map(v => el('td', null, AR(v)))); })))) : null;
    T.byes && T.byes.length ? null : null;
    return el('div', { class: 'ev-bwrap' }, g, el('div', { class: 'ev-bracket' }, cols, el('div', { class: 'ev-links', html: '<svg></svg>' })), T.byes ? el('p', { class: 'xs-muted' }, '⭐ تأهل مباشر إلى نصف النهائي (القرعة): ' + T.byes.map(id => team(T, id).n).join(' و')) : null);
  }
  function matchBox(T, m) {
    const A = team(T, m.a), B = team(T, m.b), ready = A && B && m.win === null;
    const row = (tm, sc, side) => el('div', { class: 'ev-tr' + (m.win && m.win === (tm && tm.id) ? ' win' : '') + (m.win && m.win !== 'draw' && tm && m.win !== tm.id ? ' lose' : ''), style: tm ? '--tc:' + tm.c : '' }, el('span', null, tm ? [CR(tm), tm.n] : side === 'a' && m.r > 0 && T.byes && !A ? '…' : '⏳ بانتظار الفائز'), el('b', null, sc == null ? '' : AR(sc)));
    return el('button', { type: 'button', class: 'ev-m' + (ready ? ' ready' : '') + (m.win ? ' done' : '') + (m.id === 'f' ? ' final' : ''), 'data-m': m.id, onclick: () => { if (ready) faceoff(T, m); else if (m.win) S.toast && S.toast('حُسمت هذه المباراة'); else S.toast && S.toast('المباراة غير جاهزة بعد: تنتظر فائزًا من الدور السابق'); } },
      el('small', null, m.lab), row(A, m.sa, 'a'), row(B, m.sb, 'b'), ready ? el('em', null, '▶ اضغط للمواجهة') : null);
  }
  function drawLinks() {
    const host = D.querySelector('.ev-bracket'); if (!host) return; const svg = host.querySelector('.ev-links svg'); const R = host.getBoundingClientRect(); svg.setAttribute('viewBox', `0 0 ${R.width} ${R.height}`); svg.setAttribute('width', R.width); svg.setAttribute('height', R.height);
    const T = get().cur; if (!T) return; let out = '';
    T.matches.forEach(m => { if (!m.next) return; const a = host.querySelector(`[data-m="${m.id}"]`), b = host.querySelector(`[data-m="${m.next}"]`); if (!a || !b) return; const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      const rtl = ra.left > rb.left; const x1 = (rtl ? ra.left : ra.right) - R.left, y1 = ra.top + ra.height / 2 - R.top, x2 = (rtl ? rb.right : rb.left) - R.left, y2 = rb.top + rb.height / 2 - R.top, mx = (x1 + x2) / 2;
      out += `<path d="M${x1} ${y1} H${mx} V${y2} H${x2}" class="ev-path${m.win ? ' lit' : ''}"/>`; });
    svg.innerHTML = out;
  }
  addEventListener('resize', () => { if (/^#\/events/.test(location.hash)) drawLinks(); });

  /* ======================= بطاقة المواجهة ======================= */
  function faceoff(T, m) {
    const A = team(T, m.a), B = team(T, m.b), groups = !!T.groups && m.r === 0;
    const sc = T.scope, sjScope = sc.type === 'all' ? 'all' : sc.id, motionL = sc.type === 'L' ? sc.id : sc.type === 'U' ? (X.UNITS.find(u => u[0] === sc.id) || [0, 0, ['L01']])[2][0] : 'L01';
    const sa = el('input', { class: 'xs-in ev-sc', inputmode: 'numeric', value: '', 'aria-label': 'نقاط ' + A.n }), sb = el('input', { class: 'xs-in ev-sc', inputmode: 'numeric', value: '', 'aria-label': 'نقاط ' + B.n });
    const body = el('div', { class: 'ev-face' },
      el('div', { class: 'ev-vs' }, el('div', { class: 'ev-side', style: '--tc:' + A.c }, el('span', { class: 'ev-bigcrest' }, CR(A)), el('b', null, A.n)), el('div', { class: 'ev-vsx' }, 'VS'), el('div', { class: 'ev-side', style: '--tc:' + B.c }, el('span', { class: 'ev-bigcrest' }, CR(B)), el('b', null, B.n))),
      el('p', { class: 'xs-muted' }, m.lab + ' • الأسئلة: ' + scopeName(sc)),
      el('h3', null, '١) شغّل المباراة'), el('div', { class: 'xs-chips' }, el('a', { class: 'xs-btn', href: '#/sj/' + sjScope, target: '_blank', rel: 'noopener' }, '🎯 سين جيم العلوم'), el('a', { class: 'xs-btn', href: '#/motion/' + motionL, target: '_blank', rel: 'noopener' }, '🏃 الألعاب الحركية'), X.btn('⚡ جولة حسم سريعة (٥ أسئلة)', () => quick(T, A, B, (x, y) => { sa.value = AR(x); sb.value = AR(y); }), 'gold')),
      el('p', { class: 'xs-muted' }, 'الألعاب تُفتح في تبويب جديد حتى تبقى البطولة مفتوحة هنا.'),
      el('h3', null, '٢) سجّل النتيجة واحسم الفائز'), el('div', { class: 'ev-scores' }, el('label', null, el('span', null, CR(A), A.n), sa), el('label', null, el('span', null, CR(B), B.n), sb)),
      X.btn('✅ اعتماد النتيجة', () => X.teacherGate('تسجيل نتيجة مباراة', () => { const x = X.num(sa.value), y = X.num(sb.value); if (!(x >= 0) || !(y >= 0)) { S.toast && S.toast('أدخل نقاط الفريقين'); return; } if (x === y && !groups) { S.toast && S.toast('تعادل! أجروا سؤال حسم ثم أضيفوا نقطة للفائز.'); X.snd.bad(); return; }
        const v = get(), TT = v.cur, mm = TT.matches.find(z => z.id === m.id); mm.sa = x; mm.sb = y; mm.win = x === y ? 'draw' : x > y ? mm.a : mm.b; const fin = settle(TT); put(v); md.close(); X.snd.advance(); hub();
        setTimeout(() => { const n = D.querySelector(`[data-m="${mm.next || mm.id}"]`); n && n.classList.add('pulse'); }, 120); if (fin) setTimeout(() => ceremony(TT), 900); }), 'pri big'));
    const md = X.modal('⚔️ بطاقة المواجهة', body, { cls: 'wide ev-modal' }); X.snd.radar();
  }
  /* جولة حسم مدمجة: ٥ أسئلة من بنك الدروس */
  async function quick(T, A, B, done) {
    const sc = T.scope, ids = sc.type === 'all' ? PF.READY().map(l => l.id) : sc.type === 'U' ? (X.UNITS.find(u => u[0] === sc.id) || [0, 0, []])[2] : [sc.id];
    let pool = []; for (const id of ids) { try { const L = await PF.lesson(id); pool = pool.concat((PF.bank ? PF.bank(L) : []).filter(q => q.kind === 'mcq' && q.opts && q.opts.length >= 3)); } catch (e) { } }
    if (!pool.length) { S.toast && S.toast('تعذّر تحميل الأسئلة'); return; }
    const qs = X.shuffle(pool).slice(0, 5); let i = 0, a = 0, b = 0;
    const body = el('div', { class: 'ev-quick' }), md = X.modal('⚡ جولة حسم سريعة', body, { cls: 'wide', sticky: true });
    const paint = () => { if (i >= qs.length) { body.replaceChildren(el('h2', null, 'النتيجة: ' + A.n + ' ' + AR(a) + ' — ' + AR(b) + ' ' + B.n), X.btn('↩︎ انقل النتيجة إلى بطاقة المواجهة', () => { done(a, b); md.close(); }, 'gold big')); X.snd.fanfare(); return; }
      const q = qs[i]; let shown = false; const LT = 'أبجده';
      body.replaceChildren(el('div', { class: 'ev-qhead' }, el('span', { style: '--tc:' + A.c }, CR(A), ' ' + AR(a)), el('b', null, 'سؤال ' + AR(i + 1) + ' من ٥'), el('span', { style: '--tc:' + B.c }, AR(b) + ' ', CR(B))), el('p', { class: 'ev-q', html: q.q }),
        el('div', { class: 'ev-opts' }, q.opts.map((o, k) => el('div', { class: 'ev-o', 'data-k': o.k }, el('i', null, LT[k]), el('span', { html: o.t })))),
        el('div', { class: 'xs-acts' }, X.btn('👁️ اكشف الإجابة', () => { if (shown) return; shown = true; body.querySelectorAll('.ev-o').forEach(n => n.classList.toggle('ok', n.dataset.k === q.a)); X.snd.ok(); }),
          X.btn('✔ ' + A.n, () => { a++; i++; X.snd.ok(); paint(); }), X.btn('✔ ' + B.n, () => { b++; i++; X.snd.ok(); paint(); }), X.btn('✔ كلاهما', () => { a++; b++; i++; paint(); }), X.btn('✖ لا أحد', () => { i++; paint(); })),
        el('small', { class: 'xs-muted' }, 'المصدر: ' + X.lessonName(q.lesson)));
      S.arabize && S.arabize(body); };
    paint();
  }
  /* ======================= حفل التتويج ======================= */
  function trophy() { return `<svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="evg" x1="0" x2="1"><stop offset="0" stop-color="#78350f"/><stop offset=".3" stop-color="#fde68a"/><stop offset=".55" stop-color="#f59e0b"/><stop offset=".8" stop-color="#fef3c7"/><stop offset="1" stop-color="#92400e"/></linearGradient></defs><path d="M40 30 H160 V70 C160 120 130 140 100 146 C70 140 40 120 40 70 Z" fill="url(#evg)"/><path d="M40 44 C10 44 10 96 48 104 M160 44 C190 44 190 96 152 104" fill="none" stroke="url(#evg)" stroke-width="10"/><rect x="90" y="144" width="20" height="40" fill="url(#evg)"/><rect x="62" y="182" width="76" height="18" rx="4" fill="url(#evg)"/><rect x="50" y="198" width="100" height="28" rx="6" fill="#1f2937" stroke="#fbbf24" stroke-width="3"/><path d="M100 52 l8 17 18 2 -13 12 4 18 -17 -9 -17 9 4 -18 -13 -12 18 -2 Z" fill="#fff8"/></svg>`; }
  function ceremony(T) {
    const C = team(T, T.champ); if (!C) return;
    const v = get(); if (!v.hall.some(h => h.tid === T.id)) { v.hall.push({ tid: T.id, title: T.title, champ: C.n, e: C.e, c: C.c, date: PF.today() }); put(v); X.xp(20, 'champ', 'بطل البطولة'); }
    const cv = el('canvas', { class: 'ev-conf' });
    const ov = el('div', { class: 'ev-cer', role: 'dialog', 'aria-label': 'حفل التتويج', style: '--tc:' + C.c }, cv, el('div', { class: 'ev-spot' }),
      el('div', { class: 'ev-cup' }, el('div', { class: 'ev-spin' }, el('div', { class: 'fr', html: trophy() }), el('div', { class: 'bk', html: trophy() }))),
      el('div', { class: 'ev-ctxt' }, CR(C, 'xl'), el('small', null, 'بطل ' + T.title), el('b', null, C.n), el('span', null, 'تهانينا لأبطال العلوم!')),
      el('div', { class: 'xs-acts' }, X.btn('🖨️ شهادة البطولة الرسمية', () => cert(T, C), 'gold'), X.btn('إغلاق', () => close())));
    const ctx = cv.getContext('2d'); let parts = [], raf = 0; const size = () => { cv.width = innerWidth; cv.height = innerHeight; }; size();
    for (let i = 0; i < 220; i++) parts.push({ x: Math.random() * innerWidth, y: -Math.random() * innerHeight, vy: 1.5 + Math.random() * 3, vx: (Math.random() - .5) * 1.5, r: 3 + Math.random() * 5, c: [C.c, '#fde047', '#ffffff', '#f472b6', '#22d3ee'][i % 5], a: Math.random() * 6 });
    const loop = () => { raf = requestAnimationFrame(loop); ctx.clearRect(0, 0, cv.width, cv.height); parts.forEach(p => { p.y += p.vy; p.x += p.vx + Math.sin(p.a += .05) * .6; if (p.y > cv.height + 10) { p.y = -10; p.x = Math.random() * cv.width; } ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); ctx.restore(); }); };
    const close = () => { cancelAnimationFrame(raf); ov.remove(); removeEventListener('resize', size); if (/^#\/events/.test(location.hash)) hub(); };
    addEventListener('resize', size); (D.fullscreenElement || D.body).append(ov); loop(); X.snd.fanfare();
  }
  function cert(T, C) {
    X.print('شهادة بطولة رسمية', el('div', { class: 'xp-cert' }, el('p', null, 'تشهد منصة العلوم التفاعلية بأن'), el('h2', null, C.n), el('p', null, 'قد حصل على لقب البطولة في'), el('h3', null, '«' + T.title + '»'),
      el('p', null, (T.mode === 'sec' ? 'بطولة الشُّعب الرسمية للصف الثاني الإعدادي' : 'بطولة الفرق الصفية') + ' — نطاق الأسئلة: ' + scopeName(T.scope)), el('p', null, 'بتاريخ ' + AR(PF.today()) + '، تقديرًا للتميّز العلمي وروح الفريق.'),
      el('p', { class: 'xp-sign' }, 'معلم المادة: ' + PF.CUR().teacher + '          مدير المدرسة: ......................')));
  }
})();
