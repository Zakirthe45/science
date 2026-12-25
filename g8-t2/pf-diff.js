/* ============================================================
   التعليم المتمايز (#/diff) — ثلاث أوراق عمل لكل درس تُبنى من محتواه:
   🟢 دعم (بنك كلمات، خطوات قصيرة، خط أكبر) • 🔵 أساسي • 🟣 إثراء (اختر وعلّل، ماذا لو، مهمة TIMSS)
   ============================================================ */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF, X = W.XS, S = W.SCI || {}; if (!PF || !X) return;
  const el = X.el, AR = X.AR, db = X.db('diff');
  const LV = { s: ['دعم', '#22c55e', 'مسار الدعم', 'خطوات قصيرة، وبنك كلمات، وصور ذهنية تساعد على البدء.'], c: ['أساسي', '#3b82f6', 'المسار الأساسي', 'يغطي أهداف الدرس كاملة بالمستوى المتوقع.'], e: ['إثراء', '#a855f7', 'مسار الإثراء', 'تفكير أعمق: تعليل، وتوقّع، ومواقف جديدة.'] };
  const LET = ['أ', 'ب', 'ج', 'د'];
  const strip = t => String(t || '').replace(/<[^>]+>/g, '').trim();
  const rngS = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const shuf = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function sheet(L, lv, opt) {
    const v = L.visualSummary || {}, id = L.meta.id, defs = (v.defs || []).filter(d => d.t && d.d), r = rngS(id.charCodeAt(2) * 97 + lv.charCodeAt(0)), bank = PF.bank(L);
    const mcq = shuf(bank.filter(q => q.kind === 'mcq' && q.opts && q.opts.length >= 3 && !q.img), r), tf = shuf(bank.filter(q => q.kind === 'tf'), r), steps = (v.process && v.process.steps) || [];
    const cur = PF.CUR(), [ln, col] = LV[lv];
    const head = el('header', { class: 'df-ph' }, el('div', { class: 'df-lv', style: '--c:' + col }, el('b', null, ln), el('small', null, 'المستوى')), el('div', null, el('b', null, 'ورقة عمل — ' + X.lessonName(id)), el('span', null, (cur.school || '') + ' • ' + (cur.subject || 'العلوم') + ' • ' + (cur.grade || ''))), el('img', { src: W.MOE_LOGO || '', alt: '' }));
    const idb = el('div', { class: 'ex-id df-id' }, ['الاسم:', 'الشعبة:', 'التاريخ:'].map(t => el('div', null, el('span', null, t), el('i'))));
    const sec = (ic, t, ...k) => el('section', { class: 'df-sec' }, el('h3', null, el('i', null, ic), t), ...k);
    const kids = [head, idb, el('p', { class: 'df-idea' }, el('b', null, '💡 الفكرة الرئيسة: '), strip(v.mainIdea))];
    if (lv === 's') {
      const ds = defs.slice(0, 5), words = shuf(ds.map(d => d.t), r);
      kids.push(sec('١', 'أكمل الفراغ مستعينًا ببنك الكلمات', el('div', { class: 'df-bank' }, words.map(w => el('span', null, w))), el('ol', null, ds.map(d => el('li', null, strip(d.d).replace(/\.$/, '') + ' ← ', el('span', { class: 'df-blank' }))))));
      if (tf.length) kids.push(sec('٢', 'لوّن الدائرة: أخضر للعبارة الصحيحة، وأحمر للخاطئة', el('ol', { class: 'df-tf' }, tf.slice(0, 4).map(q => el('li', null, el('span', { class: 'df-dot' }), strip(q.q))))));
      if (steps.length >= 3) { const first = steps[0]; kids.push(sec('٣', 'رتّب الخطوات: الخطوة الأولى مكتوبة لك (' + strip(v.process.title) + ')', el('div', { class: 'df-steps' }, el('div', { class: 'given' }, el('b', null, '١'), strip(first.h) + ': ' + strip(first.t)), shuf(steps.slice(1), r).map(s2 => el('div', null, el('b', { class: 'df-sq' }), strip(s2.h) + ': ' + strip(s2.t)))))); }
      if (mcq.length) kids.push(sec('٤', 'اختر الإجابة الصحيحة', el('ol', null, mcq.slice(0, 2).map(q => el('li', null, strip(q.q), el('div', { class: 'ex-opts long' }, q.opts.slice(0, 3).map((o, i) => el('span', null, el('i', null, LET[i]), strip(o.t)))))))));
      kids.push(el('p', { class: 'df-tip' }, '🧭 تلميح: ارجع إلى الملخص البصري للدرس في المنصة إن احتجت.'));
    } else if (lv === 'c') {
      const ds = defs.slice(0, 6);
      kids.push(sec('١', 'اكتب المصطلح العلمي المناسب', el('ol', null, ds.map(d => el('li', null, strip(d.d), el('span', { class: 'df-blank long' }))))));
      if (mcq.length) kids.push(sec('٢', 'اختر الإجابة الصحيحة', el('ol', null, mcq.slice(0, 4).map(q => el('li', null, strip(q.q), el('div', { class: 'ex-opts' + (q.opts.some(o => strip(o.t).length > 26) ? ' long' : '') }, q.opts.map((o, i) => el('span', null, el('i', null, LET[i]), strip(o.t)))))))));
      if (tf.length) kids.push(sec('٣', 'ضع (✓) أو (✗)، وصحّح العبارة الخاطئة', el('ol', { class: 'df-tf' }, tf.slice(0, 4).map(q => el('li', null, el('span', { class: 'ex-box' }), strip(q.q), el('span', { class: 'df-line' }))))));
      if (steps.length >= 3) kids.push(sec('٤', 'رتّب خطوات: ' + strip(v.process.title), el('div', { class: 'df-steps' }, shuf(steps, r).map(s2 => el('div', null, el('b', { class: 'df-sq' }), strip(s2.h) + ': ' + strip(s2.t))))));
    } else {
      const mi = (W.MIS_ITEMS || []).find(x => x.L === id), tm = (W.TIMSS || []).flatMap(t => t.items).filter(x => x.L === id && (x.type === 'mcq' || x.type === 'reason')).slice(0, 1);
      if (mi) kids.push(sec('١', 'اختر الإجابة، ثم اختر السبب العلمي', el('p', { class: 'df-q' }, mi.q), el('div', { class: 'ex-opts long' }, mi.o.map((t, i) => el('span', null, el('i', null, LET[i]), t))), el('small', { class: 'df-sm' }, 'السبب:'), el('div', { class: 'ex-opts long' }, mi.r.map((x, i) => el('span', null, el('i', null, AR(i + 1)), x[0])))));
      const c3 = (v.concepts || []).slice(0, 3);
      kids.push(sec('٢', 'فكّر كعالِم: ماذا لو؟', el('ol', null, [
        'ماذا لو اختفى «' + (c3[0] || 'المفهوم الأول') + '»؟ اكتب نتيجتين متوقعتين وفسّرهما.',
        'صمّم تجربة بسيطة تختبر بها فكرة «' + (c3[1] || c3[0] || 'الدرس') + '»: ما المتغير المستقل؟ وما المتغير التابع؟ وما الذي تثبّته؟',
        'اربط «' + (c3[2] || c3[0] || 'الدرس') + '» بموقف من حياتك اليومية في البحرين، واشرح العلاقة.'].map(q => el('li', null, q, el('span', { class: 'df-lines' }))))));
      if (tm.length) { const t = tm[0]; kids.push(sec('٣', 'مهمة بنمط TIMSS الدولي', el('p', { class: 'df-q' }, t.q), el('div', { class: 'ex-opts long' }, (t.opts || []).map((o, i) => el('span', null, el('i', null, LET[i]), typeof o === 'string' ? o : o.t))), t.type === 'reason' ? el('span', { class: 'df-lines' }) : null)); }
      kids.push(sec(tm.length ? '٤' : '٣', 'تحدٍّ مفتوح', el('p', null, 'اكتب سؤالًا علميًا ذكيًا عن هذا الدرس لا تعرف إجابته بعد، ثم اقترح طريقة للبحث عنها.'), el('span', { class: 'df-lines' })));
    }
    kids.push(el('footer', { class: 'ex-pf' }, el('span', null, 'تقييمي الذاتي: 😀 فهمت  🙂 تقريبًا  🤔 أحتاج مساعدة'), el('span', null, 'المعلم: ' + (cur.teacher || ''))));
    return el('article', { class: 'ex-paper df-paper lv-' + lv + (opt && opt.big ? ' big' : ''), style: '--c:' + col }, kids);
  }

  async function view(id) {
    const all = X.UNITS.flatMap(u => u[2]); id = all.includes(id) ? id : (db.get({}).last || 'L01'); db.set({ last: id });
    const big = el('input', { type: 'checkbox', checked: db.get({}).big !== false });
    const picker = el('div', { class: 'df-pick' }, X.UNITS.map(([u, n, ls], ui) => el('div', null, el('small', null, AR(ui + 6) + ' • ' + n), el('div', null, ls.map(l => { const inf = PF.info(l) || {}; return el('a', { href: '#/diff/' + l, class: l === id ? 'on' : '' }, AR(inf.code || '') + (inf.part ? ' ' + inf.part : '')); })))));
    const stage = el('div', { class: 'df-stage' }, el('p', { class: 'sx-empty' }, '⏳ جارٍ بناء الأوراق…'));
    X.page('diff', 'التعليم المتمايز', X.hero({ key: 'diff', chip: ['layers', 'لكل طالب طريقه إلى الهدف نفسه'], small: 'التعليم', big: 'المتمايز', lead: 'ثلاث أوراق عمل لكل درس تُبنى تلقائيًا من محتواه: مسار دعم ببنك كلمات وخطوات قصيرة وخط أوضح، ومسار أساسي، ومسار إثراء بالتعليل والتوقّع ومهام TIMSS — والهدف واحد للجميع.', art: mountain() }),
      el('section', { class: 'xpanel xs-rv' }, el('span', { class: 'sx-k' }, X.icn('book'), 'اختر الدرس'), picker), stage);
    const L = await PF.lesson(id), make = () => { const sheets = ['s', 'c', 'e'].map(k => [k, sheet(L, k, { big: k === 's' && big.checked })]);
      stage.replaceChildren(el('div', { class: 'df-opts' }, el('label', null, big, ' خط أكبر وتباعد أوسع في ورقة الدعم (مناسب لصعوبات القراءة)'), X.btn('🖨️ اطبع الأوراق الثلاث', () => { const box = el('div'); sheets.forEach(([, n]) => box.append(n.cloneNode(true))); X.printDoc(box, 'exam diff'); }, 'pri')),
        el('div', { class: 'df-cols' }, sheets.map(([k, node]) => el('section', { class: 'df-col xs-rv in', style: '--c:' + LV[k][1] }, el('header', null, el('i', null, LV[k][0]), el('div', null, el('b', null, LV[k][2]), el('small', null, LV[k][3]))), el('div', { class: 'df-thumb' }, node), X.btn('🖨️ اطبع ' + LV[k][0], () => X.printDoc(node, 'exam diff'))))));
      };
    big.onchange = () => { db.set({ last: id, big: big.checked }); make(); };
    make();
  }
  const mountain = () => X.svg(520, 380, `<defs><linearGradient id="dfm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#334155"/><stop offset="1" stop-color="#0f172a"/></linearGradient><linearGradient id="dfs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cbd5e1"/></linearGradient></defs>
    <path d="M10 360 L200 120 L260 170 L330 60 L510 360 Z" fill="url(#dfm)"/><path d="M330 60 L300 110 L318 104 L330 120 L346 100 L362 112 Z" fill="url(#dfs)"/>
    <path d="M60 350 C160 340 120 300 220 290 S200 240 280 220 S290 160 330 72" fill="none" stroke="#22c55e" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 12"/>
    <path d="M170 355 C220 300 250 250 290 200 S320 110 330 72" fill="none" stroke="#3b82f6" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 12"/>
    <path d="M300 358 C320 250 320 170 330 72" fill="none" stroke="#a855f7" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 12"/>
    <line x1="330" y1="70" x2="330" y2="20" stroke="#e2e8f0" stroke-width="4"/><path d="M330 20 L376 32 L330 44 Z" fill="#fbbf24"/>
    ${[[60, 350, '#22c55e'], [170, 355, '#3b82f6'], [300, 358, '#a855f7']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="13" fill="${c}"/><circle cx="${x}" cy="${y}" r="22" fill="none" stroke="${c}" stroke-opacity=".4" stroke-width="3"/>`).join('')}`);
  PF.routes.diff = ([id]) => view(id);
})();
