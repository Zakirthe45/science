/* =====================================================
   pf-official2.js — مؤشرات أثر التعلم، التقارير الرسمية، تحدي ضيف الشرف، مسار الإتقان،
   مركز المعلم، صفحات الهوية (عن المبادرة، كيف تُستخدم، الخصوصية، دليل المعلم)، والتجهيز دون إنترنت
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF, S = W.SCI;
  if (!PF || !S) return;
  const h = (...a) => S.h(...a), rc = (...a) => S.rc(...a), toAr = x => S.toAr(x);
  const G = () => W.GM || null;
  const CUR = () => PF.CUR();
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  const pct = x => toAr(Math.round(x)) + '٪';
  const lName = id => { const l = PF.info(id) || {}; return l.code ? 'الدرس ' + l.code + ' ' + (l.part || '') + ': ' + l.title : id; };
  const lShort = id => { const l = PF.info(id) || {}; return l.title ? l.title + ' ' + (l.part || '') : id; };
  const secsAll = () => (G() ? G().sections() : Object.keys(W.STUDENTS_COUNT || {}));
  const nameOf = (sec, i) => { const g = G(); if (!g) return 'الطالب رقم ' + toAr(i); const R = g.names(sec); return R.names[i - 1] || ('الطالب رقم ' + toAr(i)); };
  const count = sec => (W.STUDENTS_COUNT || {})[sec] || ((W.STUDENTS || {})[sec] || []).length;
  const demoNote = () => PF.isDemo && PF.isDemo() ? h('p', { class: 'of-demo-n' }, 'بيانات توضيحية لأغراض العرض (أسماء وهمية).') : null;

  /* ================= حساب المؤشرات ================= */
  PF.metrics = (f = {}) => {
    const g = G(); const all = g ? g.atts().filter(a => a.g !== 'quiz') : [];
    const A = all.filter(a => (!f.sec || f.sec === 'all' || a.sec === f.sec) && (!f.L || f.L === 'all' || a.L === f.L) && (!f.i || a.i === +f.i));
    const secs = f.sec && f.sec !== 'all' ? [f.sec] : secsAll();
    const N = secs.reduce((n, s) => n + count(s), 0);
    const stu = new Set(A.map(a => a.sec + '|' + a.i));
    const pairs = {}; A.forEach(a => { const k = a.sec + '|' + a.i + '|' + a.L; pairs[k] = Math.max(pairs[k] || 0, a.score); });
    const pv = Object.values(pairs);
    const runs = {}; A.slice().sort((x, y) => x.t - y.t).forEach(a => { const k = a.sec + '|' + a.i + '|' + a.L + '|' + a.g; (runs[k] = runs[k] || []).push(a.score); });
    const gains = Object.values(runs).filter(r => r.length >= 2).map(r => r[r.length - 1] - r[0]);
    const byL = {}; Object.entries(pairs).forEach(([k, v]) => { const L = k.split('|')[2]; (byL[L] = byL[L] || []).push(v); });
    const bySec = {}; Object.entries(pairs).forEach(([k, v]) => { const s = k.split('|')[0]; (bySec[s] = bySec[s] || []).push(v); });
    const conc = {}, qs = {};
    A.forEach(a => (a.ans || []).forEach(x => {
      if (x.c) { const c = conc[x.c] = conc[x.c] || { n: 0, ok: 0, L: a.L, slide: x.slide }; c.n++; if (x.ok) c.ok++; }
      const k = x.key || x.q; if (!k) return; const q = qs[k] = qs[k] || { q: x.q, L: a.L, c: x.c, n: 0, bad: 0, picks: {}, right: x.right }; q.n++; if (!x.ok) { q.bad++; if (x.pick) q.picks[x.pick] = (q.picks[x.pick] || 0) + 1; }
    }));
    const bands = [0, 0, 0, 0, 0]; pv.forEach(v => { bands[v < 50 ? 0 : v < 70 ? 1 : v < 80 ? 2 : v < 90 ? 3 : 4]++; });
    return {
      A, N, part: stu.size, pairs: pv.length, avgBest: avg(pv), mastery: pv.length ? pv.filter(v => v >= 80).length / pv.length * 100 : 0,
      gain: avg(gains), improved: gains.length ? gains.filter(x => x > 0).length / gains.length * 100 : 0, nGain: gains.length,
      byL: Object.entries(byL).map(([L, v]) => ({ L, avg: avg(v), m: v.filter(x => x >= 80).length / v.length * 100, n: v.length })).sort((a, b) => a.L.localeCompare(b.L)),
      bySec: secs.map(s => { const v = bySec[s] || []; const p = new Set(A.filter(a => a.sec === s).map(a => a.i)).size; return { s, avg: avg(v), m: v.length ? v.filter(x => x >= 80).length / v.length * 100 : 0, part: p, N: count(s) }; }),
      conc: Object.entries(conc).filter(([, c]) => c.n >= 4).map(([k, c]) => ({ k, acc: c.ok / c.n * 100, n: c.n, L: c.L, slide: c.slide })).sort((a, b) => a.acc - b.acc),
      mis: Object.values(qs).filter(q => q.n >= 4 && q.bad).map(q => { const t = Object.entries(q.picks).sort((a, b) => b[1] - a[1])[0]; return Object.assign(q, { rate: q.bad / q.n * 100, top: t ? t[0] : '', topN: t ? t[1] : 0 }); }).sort((a, b) => b.rate - a.rate),
      bands, attempts: A.length, official: A.filter(a => a.mode === 'off').length
    };
  };
  const bar = (label, v, sub, color) => h('div', { class: 'of-bar' }, h('span', { class: 'of-bar-l' }, label), h('span', { class: 'of-bar-t' }, h('i', { style: 'width:' + Math.max(1.5, Math.min(100, v)) + '%;' + (color ? '--bc:' + color : '') })), h('b', null, pct(v)), sub ? h('small', null, sub) : null);
  const kpi = (v, t, sub, tone) => h('div', { class: 'of-kpi ' + (tone || '') }, h('b', null, v), h('span', null, t), sub ? h('small', null, sub) : null);
  const tone = v => v >= 80 ? '#15803d' : v >= 60 ? '#b45309' : '#b91c1c';

  /* ================= مؤشرات أثر التعلم ================= */
  PF.routes.impact = () => {
    const st = Object.assign({ sec: 'all', L: 'all' }, PF.get('impF', {}));
    const ls = PF.READY(), body = h('div', { class: 'of-imp' });
    const sel = (k, opts) => { const s = h('select', { class: 'pf-in', 'aria-label': k === 'sec' ? 'الشعبة' : 'الدرس', onchange: e => { st[k] = e.target.value; PF.set('impF', st); paint(); } }, opts.map(o => h('option', { value: o[0] }, o[1]))); s.value = st[k]; return s; };
    function paint() {
      const M = PF.metrics(st);
      if (!M.attempts) { rc(body, h('section', { class: 'pf-card of-empty' }, h('h3', null, 'لا توجد نتائج بعد لهذا الاختيار'), h('p', null, 'تظهر المؤشرات بعد أن يلعب الطلاب ألعاب الدروس على هذا الجهاز، أو بعد استيراد رسائل نتائجهم من تبويب «النتائج الواردة». لاستعراض اللوحة ببيانات توضيحية آمنة استخدم جولة العرض.'), h('div', { class: 'pf-acts' }, PF.btn('📥 استلام نتائج الطلاب', '#/gm-t/in', 'pri'), PF.btn('▶ جولة العرض', '#/tour')))); return; }
      const weak = M.conc.slice(0, 8), strong = M.conc.slice().reverse().filter(c => c.acc >= 80).slice(0, 5);
      const bandL = ['أقل من ٥٠', '٥٠–٦٩', '٧٠–٧٩', '٨٠–٨٩', '٩٠–١٠٠'], bmax = Math.max(1, ...M.bands);
      rc(body,
        demoNote(),
        h('section', { class: 'of-kpis' },
          kpi(toAr(M.part) + ' / ' + toAr(M.N), 'طالباً شاركوا', pct(M.N ? M.part / M.N * 100 : 0) + ' من الطلاب'),
          kpi(pct(M.mastery), 'نسبة بلوغ الإتقان', 'أفضل درجة ٨٠٪ فأكثر في الدرس', M.mastery >= 70 ? 'ok' : 'warn'),
          kpi(pct(M.avgBest), 'متوسط أفضل درجة', 'لكل طالب في كل درس'),
          kpi((M.gain >= 0 ? '+' : '') + toAr(Math.round(M.gain)), 'متوسط التحسّن (نقطة)', M.nGain ? pct(M.improved) + ' من المحاولات المتكررة تحسّنت' : 'يظهر عند تكرار المحاولة', M.gain > 0 ? 'ok' : ''),
          kpi(toAr(M.attempts), 'محاولة مسجّلة', toAr(M.official) + ' منها اختبار رسمي')),
        h('section', { class: 'of-grid2' },
          h('article', { class: 'pf-card' }, h('h3', null, 'الإتقان حسب الدرس'), h('p', { class: 'pf-note' }, 'نسبة الطلاب الذين بلغوا ٨٠٪ فأكثر في الدرس.'), M.byL.length ? M.byL.map(r => bar(lShort(r.L), r.m, 'متوسط ' + pct(r.avg) + ' — ' + toAr(r.n) + ' طالباً', tone(r.m))) : h('p', null, '—')),
          h('article', { class: 'pf-card' }, h('h3', null, 'مقارنة الشعب'), h('p', { class: 'pf-note' }, 'متوسط أفضل درجة، ونسبة المشاركة.'), M.bySec.map(r => bar('الشعبة ' + r.s, r.avg, 'شارك ' + toAr(r.part) + ' من ' + toAr(r.N), tone(r.avg))))),
        h('section', { class: 'of-grid2' },
          h('article', { class: 'pf-card' }, h('h3', null, 'توزيع مستويات الطلاب'), h('div', { class: 'of-hist' }, M.bands.map((n, k) => h('div', { class: 'of-hb' }, h('b', null, toAr(n)), h('i', { style: 'height:' + (n / bmax * 100) + '%;--bc:' + ['#b91c1c', '#c2410c', '#b45309', '#15803d', '#166534'][k] }), h('small', null, bandL[k]))))),
          h('article', { class: 'pf-card' }, h('h3', null, 'المفاهيم الأقوى والأضعف'), h('p', { class: 'pf-note' }, 'نسبة الإجابات الصحيحة في أسئلة كل مفهوم.'),
            weak.length ? [h('h4', null, 'تحتاج إعادة تدريس'), weak.slice(0, 5).map(c => bar(c.k, c.acc, lShort(c.L), tone(c.acc)))] : null,
            strong.length ? [h('h4', null, 'متقنة'), strong.map(c => bar(c.k, c.acc, lShort(c.L), tone(c.acc)))] : null)),
        M.mis.length ? h('section', { class: 'pf-card' }, h('h3', null, 'المفاهيم الخاطئة الأكثر شيوعاً'), h('p', { class: 'pf-note' }, 'الإجابة الخاطئة التي يختارها الطلاب أكثر من غيرها تكشف الفكرة الخاطئة التي تحتاج علاجاً في الحصة القادمة.'),
          h('div', { class: 'of-tw' }, h('table', { class: 'of-t' }, h('thead', null, h('tr', null, ['السؤال', 'الدرس', 'نسبة الخطأ', 'الإجابة الخاطئة الأشيع', 'الصحيحة'].map(x => h('th', null, x)))),
            h('tbody', null, M.mis.slice(0, 8).map(q => h('tr', null, h('td', null, q.q), h('td', null, lShort(q.L)), h('td', null, pct(q.rate)), h('td', null, q.top ? '«' + q.top + '»' : '—'), h('td', null, q.right || '—'))))))) : null,
        h('section', { class: 'pf-card of-how' }, h('h3', null, 'كيف تقيس المنصة التعلّم؟'),
          h('ol', { class: 'of-how4' },
            h('li', null, h('b', null, 'سؤال مرتبط بمفهوم'), h('span', null, 'كل سؤال في الألعاب مربوط بمفهوم من الدرس وبالشريحة التي تشرحه.')),
            h('li', null, h('b', null, 'معيار إتقان واضح'), h('span', null, '٨٠٪ فأكثر = إتقان، مع شهادة للطالب برمز تحقق.')),
            h('li', null, h('b', null, 'تتبّع التحسّن'), h('span', null, 'مقارنة المحاولة الأولى بالأخيرة تُظهر أثر المراجعة والتغذية الراجعة.')),
            h('li', null, h('b', null, 'قرار تعليمي'), h('span', null, 'المفاهيم الضعيفة والإجابات الخاطئة الشائعة تحدد ما يُعاد تدريسه ولمن.')))),
        h('p', { class: 'pf-note' }, 'مصدر البيانات: نتائج الألعاب على هذا الجهاز والنتائج التي استوردها المعلم من رسائل الطلاب.'));
    }
    PF.page('مؤشرات أثر التعلم', PF.head('مؤشرات أثر التعلم', 'هل تعلّم الطلاب فعلاً؟', 'لوحة تلخّص مشاركة الطلاب وإتقانهم وتحسّنهم، وتكشف المفاهيم التي تحتاج دعماً.'),
      h('div', { class: 'of-flt pf-card noprint' }, sel('sec', [['all', 'كل الشعب']].concat(secsAll().map(s => [s, 'الشعبة ' + s]))), sel('L', [['all', 'كل الدروس']].concat(ls.map(l => [l.id, lName(l.id)]))),
        h('span', { class: 'sp' }), PF.act('🖨️ تقرير المدرسة', () => location.hash = '#/report/school'), PF.act('🖨️ تقرير الشعبة', () => location.hash = '#/report/section/' + encodeURIComponent(st.sec === 'all' ? secsAll()[0] : st.sec), 'pri')),
      body);
    paint();
  };

  /* ================= التقارير الرسمية ================= */
  const rHead = (title, sub) => { const c = CUR(); return h('header', { class: 'of-rh' }, h('img', { src: W.MOE_LOGO || '', alt: 'وزارة التربية والتعليم' }), h('div', null, h('b', null, c.school), h('span', null, c.subject + ' — ' + c.grade + ' — ' + c.term), h('span', null, 'المعلم: ' + c.teacher)), h('div', { class: 'of-rt' }, h('h1', null, title), h('span', null, sub), h('span', null, 'تاريخ الإصدار: ' + toAr(PF.today())))); };
  const rFoot = () => h('footer', { class: 'of-rf' }, h('span', null, 'توقيع المعلم: ……………………'), h('span', null, 'اعتماد مدير المدرسة: ……………………'), h('span', null, CUR().title));
  const status = v => v == null ? ['لم يشارك', 'none'] : v >= 80 ? ['متقن', 'ok'] : v >= 60 ? ['يتقدّم', 'mid'] : ['يحتاج دعماً', 'low'];
  PF.routes.report = ([type, a, b]) => {
    const sec = a ? decodeURIComponent(a) : null, M = PF.metrics({ sec: type === 'school' ? 'all' : sec, i: type === 'student' ? +b : null });
    const acts = h('div', { class: 'pf-acts noprint' }, PF.act('🖨️ طباعة / حفظ PDF', () => print(), 'pri'), PF.btn('← مؤشرات الأثر', '#/impact'),
      type !== 'school' ? h('select', { class: 'pf-in', onchange: e => location.hash = '#/report/section/' + encodeURIComponent(e.target.value) }, secsAll().map(s => h('option', { value: s, selected: s === sec ? '' : null }, 'تقرير الشعبة ' + s))) : null);
    let doc;
    if (type === 'student') {
      const i = +b, nm = nameOf(sec, i), mine = M.A;
      const byL = {}; mine.forEach(x => { const o = byL[x.L] = byL[x.L] || { best: 0, games: new Set(), n: 0, first: null, last: null }; o.best = Math.max(o.best, x.score); o.games.add(x.g); o.n++; if (o.first == null) o.first = x.score; o.last = x.score; });
      const rows = Object.entries(byL).sort((x, y) => x[0].localeCompare(y[0]));
      const weak = M.conc.filter(c => c.acc < 70).slice(0, 6), strong = M.conc.slice().reverse().filter(c => c.acc >= 85).slice(0, 6);
      doc = h('article', { class: 'of-rep' }, rHead('تقرير أداء طالب', nm + ' — الشعبة ' + sec), demoNote(),
        h('section', { class: 'of-kpis sm' }, kpi(toAr(rows.length), 'درساً لعبه'), kpi(pct(M.avgBest), 'متوسط أفضل درجة'), kpi(toAr(rows.filter(r => r[1].best >= 80).length), 'درساً أتقنه'), kpi((M.gain >= 0 ? '+' : '') + toAr(Math.round(M.gain)), 'التحسّن بين المحاولات')),
        h('h2', null, 'النتائج حسب الدرس'),
        rows.length ? h('table', { class: 'of-t' }, h('thead', null, h('tr', null, ['الدرس', 'الألعاب', 'المحاولات', 'أول درجة', 'أفضل درجة', 'الحالة'].map(x => h('th', null, x)))),
          h('tbody', null, rows.map(([L, o]) => { const s = status(o.best); return h('tr', null, h('td', null, lName(L)), h('td', null, toAr(o.games.size)), h('td', null, toAr(o.n)), h('td', null, pct(o.first)), h('td', null, pct(o.best)), h('td', null, h('span', { class: 'of-st ' + s[1] }, s[0]))); }))) : h('p', null, 'لا توجد نتائج لهذا الطالب بعد.'),
        h('div', { class: 'of-grid2' }, h('section', null, h('h2', null, 'نقاط القوة'), strong.length ? h('ul', null, strong.map(c => h('li', null, c.k + ' (' + pct(c.acc) + ')'))) : h('p', null, '—')),
          h('section', null, h('h2', null, 'يحتاج إلى مراجعة'), weak.length ? h('ul', null, weak.map(c => h('li', null, c.k + ' (' + pct(c.acc) + ') — ' + lShort(c.L) + (c.slide ? '، الشريحة ' + toAr(c.slide) : '')))) : h('p', null, 'لا مفاهيم ضعيفة واضحة.'))),
        h('h2', null, 'توصية المعلم'), h('p', { class: 'of-rec' }, weak.length ? 'مراجعة المفاهيم أعلاه من شرائح الدرس المذكورة، ثم إعادة لعبة الدرس حتى يبلغ ٨٠٪.' : rows.length ? 'أداء متمكن؛ يُقترح تحدي «واجب المعركة» وأسئلة الإثراء.' : 'تشجيع الطالب على بدء ألعاب الدروس.'), h('div', { class: 'of-lines' }), rFoot());
    } else if (type === 'section') {
      const n = count(sec), per = {}; M.A.forEach(x => { const o = per[x.i] = per[x.i] || { L: {}, n: 0, c: {} }; o.L[x.L] = Math.max(o.L[x.L] || 0, x.score); o.n++; (x.ans || []).forEach(y => { if (!y.c) return; const c = o.c[y.c] = o.c[y.c] || [0, 0]; c[1]++; if (y.ok) c[0]++; }); });
      const rows = Array.from({ length: n }, (_, k) => { const o = per[k + 1]; const v = o ? Object.values(o.L) : []; const av = v.length ? avg(v) : null; const wc = o ? Object.entries(o.c).filter(([, c]) => c[1] >= 3).sort((x, y) => x[1][0] / x[1][1] - y[1][0] / y[1][1])[0] : null; return { i: k + 1, nm: nameOf(sec, k + 1), nL: v.length, av, m: v.filter(x => x >= 80).length, wc: wc && wc[1][0] / wc[1][1] < .7 ? wc[0] : '' }; });
      const cnt = { ok: 0, mid: 0, low: 0, none: 0 }; rows.forEach(r => cnt[status(r.av)[1]]++);
      doc = h('article', { class: 'of-rep' }, rHead('تقرير أداء الشعبة', 'الشعبة ' + sec + ' — ' + toAr(n) + ' طالباً'), demoNote(),
        h('section', { class: 'of-kpis sm' }, kpi(toAr(M.part) + ' / ' + toAr(n), 'شاركوا'), kpi(pct(M.mastery), 'بلوغ الإتقان'), kpi(pct(M.avgBest), 'متوسط أفضل درجة'), kpi(toAr(cnt.low), 'يحتاجون دعماً', null, cnt.low ? 'warn' : '')),
        h('h2', null, 'كشف الطلاب'),
        h('table', { class: 'of-t' }, h('thead', null, h('tr', null, ['#', 'الطالب', 'دروس لعبها', 'متوسط أفضل درجة', 'دروس أتقنها', 'مفهوم يحتاج مراجعة', 'الحالة'].map(x => h('th', null, x)))),
          h('tbody', null, rows.map(r => { const s = status(r.av); return h('tr', null, h('td', null, toAr(r.i)), h('td', null, h('a', { class: 'noprint-link', href: '#/report/student/' + encodeURIComponent(sec) + '/' + r.i }, r.nm)), h('td', null, toAr(r.nL)), h('td', null, r.av == null ? '—' : pct(r.av)), h('td', null, toAr(r.m)), h('td', null, r.wc || '—'), h('td', null, h('span', { class: 'of-st ' + s[1] }, s[0]))); }))),
        M.conc.length ? [h('h2', null, 'مفاهيم تحتاج إعادة تدريس للشعبة'), h('ul', null, M.conc.filter(c => c.acc < 70).slice(0, 6).map(c => h('li', null, c.k + ' — ' + pct(c.acc) + ' (' + lShort(c.L) + ')')))] : null,
        h('h2', null, 'خطة علاجية مقترحة'), h('p', { class: 'of-rec' }, 'مجموعات علاجية لطلاب «يحتاج دعماً» على المفاهيم أعلاه بإعادة الشرح من الشرائح المرتبطة ثم لعبة قصيرة، وتحديات إثرائية للطلاب المتقنين.'), rFoot());
    } else {
      doc = h('article', { class: 'of-rep' }, rHead('تقرير أثر التعلم — مستوى المدرسة', 'كل الشعب — ' + toAr(PF.READY().length) + ' درساً'), demoNote(),
        h('section', { class: 'of-kpis sm' }, kpi(toAr(M.part) + ' / ' + toAr(M.N), 'طالباً شاركوا'), kpi(pct(M.mastery), 'بلوغ الإتقان'), kpi(pct(M.avgBest), 'متوسط أفضل درجة'), kpi((M.gain >= 0 ? '+' : '') + toAr(Math.round(M.gain)), 'متوسط التحسّن')),
        h('h2', null, 'ملخص الشعب'),
        h('table', { class: 'of-t' }, h('thead', null, h('tr', null, ['الشعبة', 'عدد الطلاب', 'المشاركون', 'نسبة المشاركة', 'متوسط أفضل درجة', 'بلوغ الإتقان'].map(x => h('th', null, x)))),
          h('tbody', null, M.bySec.map(r => h('tr', null, h('td', null, r.s), h('td', null, toAr(r.N)), h('td', null, toAr(r.part)), h('td', null, pct(r.N ? r.part / r.N * 100 : 0)), h('td', null, r.part ? pct(r.avg) : '—'), h('td', null, r.part ? pct(r.m) : '—'))))),
        h('h2', null, 'الإتقان حسب الدرس'),
        h('table', { class: 'of-t' }, h('thead', null, h('tr', null, ['الدرس', 'طلاب لعبوا', 'متوسط أفضل درجة', 'بلوغ الإتقان'].map(x => h('th', null, x)))), h('tbody', null, M.byL.map(r => h('tr', null, h('td', null, lName(r.L)), h('td', null, toAr(r.n)), h('td', null, pct(r.avg)), h('td', null, pct(r.m)))))),
        M.mis.length ? [h('h2', null, 'أبرز المفاهيم الخاطئة'), h('ul', null, M.mis.slice(0, 5).map(q => h('li', null, q.q + ' — اختار ' + pct(q.rate) + ' إجابة خاطئة، أشيعها «' + q.top + '»')))] : null, rFoot());
    }
    const main = PF.page('تقرير رسمي', acts, doc); main.classList.add('of-print');
  };

  /* ================= تحدي ضيف الشرف ================= */
  PF.routes.guest = async () => {
    const c = CUR();
    const nm = h('input', { class: 'pf-in of-gname', maxlength: 40, placeholder: 'اكتب الاسم كما يظهر في الشهادة', value: '' });
    const stage = h('div', { class: 'of-guest' });
    PF.page('تحدي ضيف الشرف', h('section', { class: 'of-gwrap' }, stage));
    const intro = () => rc(stage, h('div', { class: 'of-gintro' }, h('span', { class: 'of-kick' }, 'تحدي ضيف الشرف'), h('h1', null, '٥ أسئلة علمية في ٦٠ ثانية'), h('p', null, 'من دروس الفصل نفسه، وبالأسلوب الذي يتعلم به الطلاب. في النهاية شهادة تقدير باسمك.'),
      h('label', { class: 'of-glbl' }, 'الاسم في الشهادة', nm), h('button', { class: 'of-gbtn', type: 'button', onclick: start }, 'ابدأ التحدي')));
    let qs = [];
    async function start() {
      rc(stage, h('div', { class: 'of-skel' }));
      const g = G(), ids = PF.seeded(PF.READY().map(l => l.id), Date.now() % 9973).slice(0, 5); qs = [];
      for (const id of ids) { try { const B = await g.bank(id); const pool = B.main.filter(q => q.d === 1 && q.o.length >= 3 && q.q.length < 110); const q = pool[Math.floor(Math.random() * pool.length)]; if (q) qs.push(Object.assign({ L: id }, q)); } catch (e) { } }
      if (qs.length < 3) { S.toast('تعذّر تحميل الأسئلة'); return intro(); }
      run();
    }
    function run() {
      let i = 0, ok = 0, left = 60, done = false; const T0 = Date.now();
      const ring = h('div', { class: 'of-gring', style: '--p:100' }, h('b', null, toAr(60))), prog = h('div', { class: 'of-gprog' }), box = h('div', { class: 'of-gq' });
      rc(stage, h('div', { class: 'of-gplay' }, h('div', { class: 'of-ghud' }, ring, prog), box));
      const tick = setInterval(() => { if (done) return clearInterval(tick); left = Math.max(0, 60 - Math.floor((Date.now() - T0) / 1000)); ring.style.setProperty('--p', left / 60 * 100); ring.firstChild.textContent = toAr(left); if (left <= 10) ring.classList.add('hot'); if (!left) end(); }, 250);
      S.onCleanup && S.onCleanup(() => { done = true; clearInterval(tick); });
      const ask = () => {
        if (i >= qs.length) return end();
        const q = qs[i], opts = PF.shuffle(q.o.slice(0, 4));
        rc(prog, qs.map((_, k) => h('i', { class: k < i ? 'd' : k === i ? 'c' : '' })));
        rc(box, h('span', { class: 'of-gl' }, lShort(q.L) + ' — السؤال ' + toAr(i + 1) + ' من ' + toAr(qs.length)), h('h2', null, q.q),
          h('div', { class: 'of-gopts' }, opts.map((o, k) => h('button', { type: 'button', class: 'of-gopt', 'data-ok': o === q.o[0] ? '1' : null, onclick: e => pick(e.currentTarget, o) }, h('span', null, ['أ', 'ب', 'ج', 'د'][k]), o))), h('p', { class: 'of-gwhy', hidden: true }));
      };
      const pick = (btn, o) => {
        if (box.dataset.lock) return; box.dataset.lock = '1'; const q = qs[i], right = o === q.o[0];
        box.querySelectorAll('.of-gopt[data-ok]').forEach(b => b.classList.add('ok'));
        if (right) { ok++; btn.classList.add('ok'); G() && G().sfx.ok(); } else { btn.classList.add('bad'); G() && G().sfx.bad(); }
        const why = box.querySelector('.of-gwhy'); why.hidden = false; why.textContent = (right ? '✔ ' : '✘ الصحيح: ' + q.o[0] + ' — ') + (q.why || '');
        setTimeout(() => { delete box.dataset.lock; i++; ask(); }, right ? 1500 : 2600);
      };
      const end = () => { if (done) return; done = true; clearInterval(tick); result(ok, qs.length, Math.round((Date.now() - T0) / 1000)); };
      ask();
    }
    function result(ok, n, secs) {
      const who = (nm.value || '').trim().replace(/[<>]/g, '') || 'ضيف الشرف', stars = ok >= n ? 3 : ok >= n - 1 ? 2 : 1;
      if (ok >= n - 1) { S.confetti && S.confetti(160); G() && G().sfx.win(); }
      const cv = h('canvas', { class: 'of-gcert', width: 1600, height: 1130 });
      drawCert(cv, who, ok, n, stars);
      rc(stage, h('div', { class: 'of-gres' }, h('h2', null, ok >= n - 1 ? 'أداء علمي رائع!' : 'شكراً لمشاركتك!'), h('p', null, 'أجبت ' + toAr(ok) + ' من ' + toAr(n) + ' في ' + toAr(secs) + ' ثانية.'), cv,
        h('div', { class: 'pf-acts' }, PF.act('💾 حفظ الشهادة صورة', () => cv.toBlob(b => b && PF.saveFile('شهادة ضيف الشرف - ' + who + '.png', b), 'image/png'), 'pri'), PF.act('🖨️ طباعة', () => print()), PF.act('🔁 تحدٍّ جديد', () => intro()))));
    }
    function drawCert(cv, who, ok, n, stars) {
      const x = cv.getContext('2d'), Wd = cv.width, Ht = cv.height, F = 'Alexandria, "Readex Pro", Tahoma';
      x.fillStyle = '#fff'; x.fillRect(0, 0, Wd, Ht);
      const gb = x.createLinearGradient(0, 0, Wd, Ht); gb.addColorStop(0, '#0f1b3d'); gb.addColorStop(1, '#1d3a7a');
      x.strokeStyle = gb; x.lineWidth = 26; x.strokeRect(30, 30, Wd - 60, Ht - 60);
      x.strokeStyle = '#c9a227'; x.lineWidth = 4; x.strokeRect(62, 62, Wd - 124, Ht - 124);
      x.fillStyle = '#c8102e'; x.fillRect(62, 62, Wd - 124, 10);
      const go = () => {
        x.direction = 'rtl'; x.textAlign = 'center';
        x.fillStyle = '#334155'; x.font = '600 30px ' + F; x.fillText(c.ministry + ' — ' + c.school, Wd / 2, 290);
        x.fillStyle = '#0f1b3d'; x.font = '900 96px ' + F; x.fillText('شهادة تقدير', Wd / 2, 410);
        x.fillStyle = '#475569'; x.font = '500 36px ' + F; x.fillText('تتشرف ' + c.title + ' بتقديم هذه الشهادة إلى', Wd / 2, 490);
        x.fillStyle = '#c8102e'; x.font = '900 80px ' + F; x.fillText(who, Wd / 2, 600);
        x.fillStyle = '#334155'; x.font = '600 36px ' + F; x.fillText('تقديراً لمشاركته في «تحدي ضيف الشرف» العلمي', Wd / 2, 680);
        x.fillText('وإجابته عن ' + toAr(ok) + ' من ' + toAr(n) + ' أسئلة من دروس ' + c.subject + ' — ' + c.grade, Wd / 2, 735);
        x.font = '64px ' + F; x.fillText('⭐'.repeat(stars), Wd / 2, 830);
        x.fillStyle = '#475569'; x.font = '500 28px ' + F; x.fillText('التاريخ: ' + toAr(PF.today()), Wd * .78, 980); x.fillText(c.teacher, Wd * .22, 980);
        x.strokeStyle = '#94a3b8'; x.lineWidth = 2; x.beginPath(); x.moveTo(Wd * .12, 940); x.lineTo(Wd * .32, 940); x.stroke();
      };
      const img = new Image(); img.onload = () => { const w = 520, hh = w * img.height / img.width; x.drawImage(img, (Wd - w) / 2, 110, w, hh); go(); }; img.onerror = go; img.src = W.MOE_LOGO || '';
    }
    intro();
  };

  /* ================= مسار الإتقان في ملف الطالب ================= */
  const wrapAfter = (name, fn) => { const o = PF.routes[name]; if (!o) return; PF.routes[name] = (...a) => { const r = o(...a); Promise.resolve(r).then(() => setTimeout(() => { try { fn(...a); } catch (e) { console.error(e); } }, 30)); return r; }; };
  wrapAfter('gm-me', async () => {
    const g = G(); if (!g) return; const w = g.who(), main = D.querySelector('.pf-main'); if (!w || !main || main.querySelector('.of-path')) return;
    const mine = g.atts().filter(a => a.sec === w.sec && a.i === w.i && a.g !== 'quiz'); const Ls = [...new Set(mine.map(a => a.L))].sort();
    const sec = h('section', { class: 'pf-card of-path' }, h('h3', null, 'مسار الإتقان'), h('p', { class: 'pf-note' }, 'لكل درس كوكبة من المفاهيم: تضيء النجمة حين تجيب بدقة ٨٠٪ فأكثر في أسئلة المفهوم. وسام الدرس يُمنح عند الإتقان في ثلاث ألعاب مختلفة.'), h('div', { class: 'of-skel' }));
    const anchor = main.querySelector('.pf-card:nth-of-type(2)') || main.lastChild; anchor.after(sec);
    if (!Ls.length) { rc(sec, h('h3', null, 'مسار الإتقان'), h('p', null, 'العب أي لعبة من ألعاب الدروس لتبدأ أول كوكبة لك.'), PF.btn('🎮 ألعاب الدروس', '#/gm', 'pri')); return; }
    const out = [];
    for (const L of Ls) {
      const A = await g.loadBank(L).catch(() => null); const names = A && A.concepts ? Object.values(A.concepts).map(c => c.n) : [];
      const acc = {}; mine.filter(a => a.L === L).forEach(a => (a.ans || []).forEach(x => { if (!x.c) return; const o = acc[x.c] = acc[x.c] || [0, 0]; o[1]++; if (x.ok) o[0]++; }));
      const cs = (names.length ? names : Object.keys(acc)).slice(0, 10);
      const best = {}; mine.filter(a => a.L === L).forEach(a => { best[a.g] = Math.max(best[a.g] || 0, a.score); });
      const badge = Object.values(best).filter(v => v >= 80).length >= 3;
      const Wd = 560, Ht = 150, pts = cs.map((c, k) => [40 + k * (Wd - 80) / Math.max(1, cs.length - 1), 75 + Math.sin(k * 1.7) * 42]);
      const lit = cs.map(c => { const o = acc[c]; return !o ? 0 : o[0] / o[1] >= .8 && o[1] >= 2 ? 2 : 1; });
      const svg = '<svg viewBox="0 0 ' + Wd + ' ' + Ht + '" role="img" aria-label="كوكبة مفاهيم ' + PF.esc(lShort(L)) + '">' + pts.slice(1).map((p, k) => '<line x1="' + pts[k][0] + '" y1="' + pts[k][1] + '" x2="' + p[0] + '" y2="' + p[1] + '" stroke="' + (lit[k] === 2 && lit[k + 1] === 2 ? '#fbbf24' : 'rgba(148,163,184,.45)') + '" stroke-width="2"/>').join('') +
        pts.map((p, k) => '<g transform="translate(' + p[0] + ' ' + p[1] + ')"><path d="M0-14L4-4 14-4 6 3 9 13 0 7-9 13-6 3-14-4-4-4z" fill="' + (lit[k] === 2 ? '#fbbf24' : lit[k] === 1 ? 'rgba(251,191,36,.28)' : 'none') + '" stroke="' + (lit[k] ? '#fbbf24' : '#94a3b8') + '" stroke-width="1.5"' + (lit[k] === 2 ? ' class="glow"' : '') + '/><title>' + PF.esc(cs[k]) + '</title></g>').join('') + '</svg>';
      const nLit = lit.filter(x => x === 2).length;
      out.push(h('article', { class: 'of-const' + (badge ? ' badge' : '') }, h('div', { class: 'of-const-h' }, h('b', null, lShort(L)), h('span', null, toAr(nLit) + ' من ' + toAr(cs.length) + ' مفاهيم متقنة'), badge ? h('em', null, '🏅 وسام إتقان الدرس') : null), h('div', { html: svg }),
        h('div', { class: 'of-const-l' }, cs.map((c, k) => h('span', { class: ['n', 'p', 'y'][lit[k]] }, c)))));
    }
    rc(sec, h('h3', null, 'مسار الإتقان'), h('p', { class: 'pf-note' }, 'تضيء النجمة حين تجيب بدقة ٨٠٪ فأكثر في أسئلة المفهوم (مرتين على الأقل). وسام الدرس يُمنح عند الإتقان في ثلاث ألعاب مختلفة من الدرس.'), out);
  });

  /* ================= مركز المعلم: تنظيم الأدوات حسب لحظة الاستخدام ================= */
  wrapAfter('teacher', () => {
    const main = D.querySelector('.pf-main'), head = main && main.querySelector('.pf-head'); if (!head || main.querySelector('.of-tcenter')) return;
    const L1 = (PF.READY()[0] || {}).id || 'L01';
    const grp = (ic, t, items) => h('article', { class: 'of-tg' }, h('h3', null, PF.icon(ic), t), h('div', { class: 'of-tg-l' }, items.map(x => h('a', { href: x[0] }, h('b', null, x[1]), h('small', null, x[2])))));
    head.after(h('section', { class: 'of-tcenter' },
      grp('book', 'قبل الحصة', [['#/plans', 'خطط الدروس (Word)', 'نموذج الوزارة، قابلة للتعديل'], ['#/' + L1 + '/ws', 'أوراق العمل ومفاتيحها', 'طباعة بضغطة'], ['#/studio', 'استوديو المعلم', 'أسئلتك في كل الألعاب'], ['#/tguide', 'دليل المعلم السريع', 'صفحة واحدة للطباعة']]),
      grp('teach', 'أثناء الحصة', [['#/map', 'ابدأ الحصة التفاعلية', 'اختر الدرس من الخريطة'], ['#/motion', 'لكل درس لعبة', 'ألعاب حركية لهدفي الحصة — ٦ مجموعات'], ['#/sj', 'سين جيم العلوم', 'مسابقة فريقين على السبورة'], ['#/cards', 'بطاقات الإجابة بالكاميرا', 'تقويم الصف كله في ثوانٍ'], ['#/class', 'سجل الصف ودوري الشُّعب', 'نقاط المشاركة والسلوك']]),
      grp('chart', 'بعد الحصة', [['#/gm-t/in', 'استلام نتائج الطلاب', 'من أنجز ومن لم ينجز'], ['#/impact', 'مؤشرات أثر التعلم', 'الإتقان والتحسّن والمفاهيم الخاطئة'], ['#/report/school', 'التقارير الرسمية', 'طالب، شعبة، مدرسة — PDF'], ['#/analysis', 'تحليل النتائج والخطط العلاجية', 'السهولة والتمييز والمجموعات'], ['#/portfolio', 'ملف الإنجاز الرقمي', 'جاهز للطباعة']]),
      grp('play', 'للعرض الرسمي', [['#/tour', 'جولة العرض', 'بيانات توضيحية بأسماء وهمية'], ['#/ready', 'تجهيز العرض دون إنترنت', 'تنزيل المنصة كاملة على هذا الجهاز'], ['#/guest', 'تحدي ضيف الشرف', 'تجربة الضيف وشهادته'], ['#/world', 'مستكشف ٢٠٣٠', 'لعبة ثلاثية الأبعاد للاستدامة']])));
    main.classList.add('of-tpage');
  });

  /* ================= صفحات الهوية ================= */
  const nums = () => { const n = PF.READY().length; return [[n, 'درساً تفاعلياً'], [n * 48, 'سؤالاً مؤلَّفاً لألعاب الدروس'], [n * 9, 'لعبة تعليمية (٨ لكل درس + واجب معركة)'], [n * 2, 'واجباً منزلياً'], [n, 'خطة درس بنموذج الوزارة']]; };
  PF.routes.about = async () => {
    const c = CUR();
    const strat = h('b', null, '…');
    PF.page('عن المبادرة', PF.head('عن المبادرة', c.title, c.subject + ' — ' + c.grade + ' — ' + c.term + ' | ' + c.school),
      h('section', { class: 'of-about' },
        h('article', { class: 'pf-card of-lead' }, h('h2', null, 'الفكرة'), h('p', null, 'منصة رقمية تحوّل كل درس من دروس العلوم في الفصل الدراسي إلى تجربة تعلم متكاملة: حصة تفاعلية على السبورة، وألعاب تقيس فهم كل هدف، وواجبات، وملخصات صورية، ومتابعة تساعد المعلم على اتخاذ قرار تعليمي مبني على بيانات.'), h('p', null, 'أعدّها ', h('b', null, c.teacher), ' لطلاب ', c.grade, ' في ', c.school, '، وهي مبنية بالكامل على محتوى كتاب الطالب المعتمد.')),
        h('article', { class: 'pf-card' }, h('h2', null, 'لماذا؟'), h('ul', { class: 'pf-ul' }, h('li', null, 'تفاوت مستويات الطلاب داخل الصف الواحد يحتاج تقويماً مستمراً لا ينتظر الاختبار.'), h('li', null, 'المفاهيم العلمية المجردة تُفهم أعمق حين يراها الطالب ويجرّبها بنفسه.'), h('li', null, 'المعلم يحتاج أن يعرف بسرعة: من أتقن؟ ومن يحتاج دعماً؟ وفي أي مفهوم؟'))),
        h('article', { class: 'pf-card' }, h('h2', null, 'الأهداف'), h('ol', { class: 'pf-ul' }, h('li', null, 'جعل الطالب محور الحصة عبر استراتيجيات التعلم النشط في كل درس.'), h('li', null, 'قياس إتقان كل هدف من أهداف الدرس بمعيار واضح (٨٠٪).'), h('li', null, 'تقديم تغذية راجعة فورية تشرح سبب الخطأ لا الإجابة الصحيحة فقط.'), h('li', null, 'ربط العلوم بحياة الطالب وبيئته في مملكة البحرين.'), h('li', null, 'تخفيف عبء التحضير والطباعة والمتابعة عن المعلم.')))),
      h('section', { class: 'of-nums' }, nums().map(x => h('div', null, h('b', null, toAr(x[0])), h('span', null, x[1]))), h('div', null, strat, h('span', null, 'استراتيجية تعلم نشط في المتوسط لكل درس'))),
      h('section', { class: 'of-about' },
        h('article', { class: 'pf-card' }, h('h2', null, 'مكوّنات المنصة'), h('ul', { class: 'of-comp' }, [['teach', 'الحصة التفاعلية', 'شرائح وأدوات المعلم على السبورة'], ['game', 'ألعاب الدروس', 'ثماني ألعاب لكل درس، منها ثلاث ثلاثية الأبعاد'], ['flask', 'المختبر الافتراضي', 'غيّر المتغير وشاهد النتيجة'], ['sum', 'الملخصات والإنفوجرافيك', 'لكل درس ولكل وحدة'], ['pin', 'أطلس البحرين العلمي', 'العلوم في أماكن من البيئة المحلية'], ['chart', 'المتابعة ومؤشرات الأثر', 'نتائج وتقارير للمعلم والإدارة'], ['book', 'خطط الدروس', 'على نموذج الوزارة، بصيغة Word']].map(x => h('li', null, PF.icon(x[0]), h('b', null, x[1]), h('span', null, x[2]))))),
        h('article', { class: 'pf-card' }, h('h2', null, 'المصادر والمرجعية'), h('ul', { class: 'pf-ul' }, h('li', null, 'كتاب الطالب: العلوم، ' + c.grade + '، ' + c.term + '، وزارة التربية والتعليم بمملكة البحرين. الأهداف والتعريفات مأخوذة منه مع أرقام الصفحات.'), h('li', null, 'محتوى الإثراء موسوم بكلمة «إثراء» ليُميَّز عن محتوى الكتاب.'), h('li', null, 'الأسئلة والألعاب من تأليف معلم المادة ومراجعته.'))),
        h('article', { class: 'pf-card' }, h('h2', null, 'الخصوصية باختصار'), h('p', null, 'لا حسابات ولا إعلانات ولا متتبعات. يختار الطالب اسمه من كشف شعبته، ونتائجه تبقى على جهازه حتى يرسلها لمعلمه بنفسه.'), PF.btn('تفاصيل الخصوصية والأمان', '#/privacy')),
        h('article', { class: 'pf-card' }, h('h2', null, 'للتواصل'), h('p', null, h('b', null, c.teacher)), h('p', null, 'معلم ' + c.subject + ' — ' + c.school), h('p', null, c.ministry))));
    PF.allLessons().then(ls => { const n = ls.map(L => (L.strategies || []).length).filter(Boolean); strat.textContent = n.length ? toAr(Math.round(avg(n))) : '—'; }).catch(() => { strat.textContent = '—'; });
  };
  PF.routes.how = () => {
    const col = (ic, t, steps, link) => h('article', { class: 'pf-card of-howc' }, h('h2', null, PF.icon(ic), t), h('ol', null, steps.map(s => h('li', null, s))), link);
    PF.page('كيف تُستخدم المنصة؟', PF.head('كيف تُستخدم المنصة؟', 'ثلاث خطوات لكل مستخدم', ''),
      h('section', { class: 'of-how3' },
        col('book', 'الطالب', ['يفتح المنصة، ويختار شعبته واسمه من القائمة عند أول لعبة.', 'يدخل الدرس: يشاهد الملخص، ويلعب ألعاب الدرس، ويحل الواجب.', 'بعد كل لعبة يضغط «أرسل نتيجتك للمعلم» ويلصق الرسالة في محادثة معلمه.', 'يتابع مستواه وأوسمته ونجوم مسار الإتقان في «ملفي».'], PF.btn('ابدأ كطالب', '#/map', 'pri')),
        col('teach', 'المعلم', ['قبل الحصة: يجهز خطة الدرس وأوراق العمل من «للمعلم».', 'في الحصة: يعرض الحصة التفاعلية على السبورة ويدير المجموعات بالنرد والمؤقت والنقاط.', 'بعد الحصة: يلصق رسائل نتائج الطلاب في «النتائج الواردة»، فيرى من أنجز ومن يحتاج دعماً.', 'يطبع تقرير الشعبة أو الطالب من «مؤشرات الأثر».'], PF.btn('مركز المعلم', '#/teacher', 'pri')),
        col('shield', 'ولي الأمر', ['يفتح المنصة على جهاز ابنه نفسه، ففيه يُحفظ تقدمه.', 'يطلع على «ملفي»: المستوى والأوسمة والمفاهيم المتقنة وما يحتاج مراجعة.', 'يرى شهادات الإتقان التي حصل عليها ابنه، ويشجعه على مراجعة الملخص قبل الاختبار.'], PF.btn('ملف الطالب', '#/gm-me'))),
      h('section', { class: 'pf-card' }, h('h2', null, 'أسئلة شائعة'),
        [['هل يحتاج الطالب حساباً أو كلمة مرور؟', 'لا. يختار اسمه من كشف شعبته فقط.'], ['هل تعمل المنصة دون إنترنت؟', 'نعم بعد فتحها مرة واحدة، ويمكن للمعلم تنزيلها كاملة من «تجهيز العرض دون إنترنت».'], ['هل تصل نتائج الطلاب تلقائياً؟', 'لا؛ يرسلها الطالب برسالة في Teams، والمعلم يستوردها بضغطة. لا يوجد خادم يجمع البيانات.'], ['هل تعمل على الجوال والسبورة الذكية؟', 'نعم، الواجهة مصممة للمس على الجوال والسبورة والحاسوب.']].map(q => h('details', { class: 'of-faq' }, h('summary', null, q[0]), h('p', null, q[1])))));
  };
  PF.routes.privacy = () => {
    PF.page('الخصوصية والأمان', PF.head('الخصوصية والأمان', 'بيانات الطلاب أمانة', 'بلغة واضحة: ماذا نحفظ، وأين، ومن يراه.'),
      h('section', { class: 'of-priv' }, [
        ['shield', 'لا حسابات ولا إعلانات ولا متتبعات', 'لا تطلب المنصة بريداً ولا رقم هاتف ولا كلمة مرور من الطالب، ولا تحتوي على إعلانات أو أدوات تتبع.'],
        ['teach', 'أسماء الطلاب', 'لا تُعرض أسماء الطلاب في المنصة. يختار كل طالب شعبته ثم رقمه في الكشف. الأسماء محفوظة مشفّرة ولا تُفتح إلا برمز المعلم على جهازه.'],
        ['book', 'النتائج على جهاز الطالب', 'تقدم الطالب ونقاطه وشهاداته محفوظة على جهازه، ولا تصل إلى المعلم إلا حين يرسلها الطالب بنفسه.'],
        ['chart', 'ما يراه المعلم', 'النتائج التي يستوردها المعلم تُحفظ على جهازه فقط، ويمكنه تصديرها أو حذفها في أي وقت.'],
        ['play', 'وضع العرض الآمن', 'عند عرض المنصة أمام الجمهور تُستخدم بيانات توضيحية بأسماء وهمية، ولا تظهر أي بيانات حقيقية.'],
        ['info', 'حدود نذكرها بصدق', 'لا يوجد خادم مركزي. رمز النتيجة يكشف التعديل العادي على رسالة الطالب لكنه ليس ضماناً مطلقاً؛ لذلك تُعتمد الدرجات الرسمية من التقويم داخل الحصة.']
      ].map(x => h('article', { class: 'pf-card' }, h('h3', null, PF.icon(x[0]), x[1]), h('p', null, x[2])))),
      h('section', { class: 'pf-card' }, h('h3', null, 'مسح بياناتي من هذا الجهاز'), h('p', null, 'يمسح تقدّمك ونتائجك المحفوظة في هذا المتصفح. لا يمكن التراجع.'), PF.act('مسح بيانات هذا الجهاز', () => S.ask('مسح كل بيانات المنصة من هذا الجهاز؟ (لا يمكن التراجع)', () => { try { Object.keys(localStorage).filter(k => /^sci2(demo)?:/.test(k)).forEach(k => localStorage.removeItem(k)); } catch (e) { } S.toast('تم المسح'); setTimeout(() => location.reload(), 600); }))));
  };
  PF.routes.tguide = () => {
    const c = CUR(); const step = (n, t, d) => h('li', null, h('b', null, t), h('span', null, d));
    const main = PF.page('دليل المعلم السريع', h('div', { class: 'pf-acts noprint' }, PF.act('🖨️ طباعة / حفظ PDF', () => print(), 'pri'), PF.btn('← مركز المعلم', '#/teacher')),
      h('article', { class: 'of-rep of-guide' }, rHead('دليل المعلم السريع', c.title),
        h('div', { class: 'of-grid2' },
          h('section', null, h('h2', null, '١. التجهيز (مرة واحدة)'), h('ol', null, step(1, 'افتح الكشف', 'للمعلم ← أدخل رمز المعلم لعرض أسماء الطلاب على جهازك فقط.'), step(2, 'انشر روابط الشعب', 'متابعة الطلاب ← النتائج الواردة ← انسخ رابط كل شعبة وضعه في قناتها على Teams.'), step(3, 'جهّز العرض دون إنترنت', 'للمعلم ← تجهيز العرض دون إنترنت.'))),
          h('section', null, h('h2', null, '٢. قبل الحصة'), h('ol', null, step(1, 'خطة الدرس', 'خطط الدروس ← افتح الدرس، عدّل، ونزّلها Word.'), step(2, 'أوراق العمل', 'من بطاقة الدرس ← أوراق العمل ومفتاحها.'), step(3, 'درس اليوم', 'للمعلم ← إعدادات الصف ← درس اليوم.'))),
          h('section', null, h('h2', null, '٣. في الحصة'), h('ol', null, step(1, 'ابدأ الحصة', 'الدروس ← ابدأ الحصة، ثم F لملء الشاشة.'), step(2, 'أدِر المجموعات', 'الشريط السفلي: المؤقت، النرد، عجلة الأسماء، النقاط.'), step(3, 'تقويم فوري', 'سؤال بعد كل مفهوم، أو بطاقات الكاميرا، أو سين جيم.'))),
          h('section', null, h('h2', null, '٤. بعد الحصة'), h('ol', null, step(1, 'الواجب والألعاب', 'انشر رابط اللعبة أو الواجب للشعبة.'), step(2, 'استلم النتائج', 'الصق رسائل الطلاب في «النتائج الواردة» ← استيراد.'), step(3, 'قرّر وعالج', 'مؤشرات الأثر ← المفاهيم الضعيفة ← تقرير الشعبة PDF.')))),
        h('section', { class: 'of-tip' }, h('b', null, 'للعرض أمام الضيوف: '), 'استخدم «جولة العرض» (الزر الأحمر في الأعلى): بيانات توضيحية بأسماء وهمية، ولا تظهر أي بيانات حقيقية.'), rFoot()));
    main.classList.add('of-print');
  };
  PF.routes.ready = () => {
    const bar = h('div', { class: 'of-rbar' }, h('i')), msg = h('p', { class: 'pf-note' }, 'لم يبدأ التنزيل بعد.');
    const go = async (btn) => {
      if (!('serviceWorker' in navigator) || !W.caches) { msg.textContent = 'هذا المتصفح لا يدعم الحفظ دون إنترنت. استخدم Chrome أو Edge من رابط المنصة المنشور.'; return; }
      btn.disabled = true; let list = [];
      try { list = await (await fetch('assets/files.json', { cache: 'no-store' })).json(); } catch (e) { msg.textContent = 'تعذّر قراءة قائمة الملفات. تأكد من الاتصال ثم أعد المحاولة.'; btn.disabled = false; return; }
      let done = 0, fail = 0; const N = list.length, q = list.slice();
      const worker = async () => { while (q.length) { const u = q.shift(); try { const r = await fetch(u); if (!r.ok) fail++; } catch (e) { fail++; } done++; bar.firstChild.style.width = (done / N * 100) + '%'; msg.textContent = 'جارٍ التنزيل: ' + toAr(done) + ' من ' + toAr(N) + ' ملفاً'; } };
      await Promise.all([1, 2, 3, 4, 5, 6].map(worker));
      msg.textContent = fail ? '⚠️ اكتمل مع ' + toAr(fail) + ' ملفات لم تُحمَّل. أعد المحاولة بعد التأكد من الاتصال.' : '✅ اكتمل: المنصة كاملة محفوظة على هذا الجهاز وتعمل دون إنترنت.'; btn.disabled = false; PF.set('readyAt', Date.now());
    };
    const b = PF.act('⬇️ نزّل المنصة كاملة على هذا الجهاز', e => go(e.currentTarget), 'pri big');
    const last = PF.get('readyAt', 0);
    PF.page('تجهيز العرض', PF.head('تجهيز العرض دون إنترنت', 'جهاز العرض جاهز حتى لو انقطعت الشبكة', 'ينزّل كل صفحات المنصة وصورها وألعابها إلى ذاكرة المتصفح على هذا الجهاز (نحو ٤٥ ميغابايت). نفّذه على جهاز العرض نفسه قبل يوم العرض.'),
      h('section', { class: 'pf-card' }, b, bar, msg, last ? h('p', { class: 'pf-note' }, 'آخر تجهيز على هذا الجهاز: ' + new Date(last).toLocaleString('ar-BH')) : null),
      h('section', { class: 'pf-card' }, h('h2', null, 'قائمة التحقق ليوم العرض'), h('ul', { class: 'of-check' }, ['نفّذ التنزيل أعلاه على جهاز العرض، ثم افصل الإنترنت وجرّب فتح درس ولعبة.', 'افتح «جولة العرض» قبل الدخول وتأكد من ظهور الشريط الأحمر «وضع العرض».', 'اضبط مستوى الصوت وجرّب زر «اسمع الموجة» في الرئيسية.', 'استخدم Chrome أو Edge بملء الشاشة (F11)، وكبّر الصفحة ١٢٥٪ إن كانت القاعة كبيرة.', 'جرّب اللمس على السبورة الذكية نفسها: الأزرار، والسحب على الموجة، وتحدي ضيف الشرف.', 'جهّز خطة بديلة: تسجيل فيديو قصير للجولة على جهاز آخر.', 'بعد العرض: اضغط «إنهاء العرض» لتعود البيانات الحقيقية.'].map(t => h('li', null, h('input', { type: 'checkbox', 'aria-label': t }), h('span', null, t))))));
  };
})();
