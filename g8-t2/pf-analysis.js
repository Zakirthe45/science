/* =====================================================
   pf-analysis.js — تحليل نتائج التقويم والخطط العلاجية
   المصادر: جلسات بطاقات الكاميرا (cards:ID) + اختبارات يُدخل المعلم درجاتها (man:ID)
   المخرجات: مستويات الطلاب، معامل السهولة والتمييز لكل سؤال، تحليل المشتتات،
   إتقان كل هدف/درس، مجموعات (علاجي/دعم/إثرائي)، خطة علاجية من استراتيجيات الدرس، طباعة وCSV
   المسارات: #/analysis   #/analysis/<src>   #/analysis/new
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF;
  const h = (...a) => PF.h(...a), toAr = x => PF.toAr(x);
  const MAN = 'analysis:man', LET = ['أ', 'ب', 'ج', 'د'];
  const roster = s => (W.STUDENTS || {})[s] || [];
  const pct = x => toAr(Math.round(x * 100)) + '٪';
  const LV = [[.9, 'ممتاز', '#22c55e'], [.8, 'جيد جداً', '#84cc16'], [.65, 'جيد', '#eab308'], [.5, 'مقبول', '#f97316'], [0, 'يحتاج دعماً', '#ef4444']];
  const level = p => LV.find(l => p >= l[0]);
  const CATN = { 1: 'التفكير والمناقشة', 2: 'الاستقصاء والتجريب', 3: 'التعلم التعاوني', 4: 'تنظيم المفاهيم', 5: 'الألعاب التعليمية', 6: 'التقويم من أجل التعلم', 7: 'المشاريع والواقع' };
  const objName = (lesson, obj) => { const inf = PF.info(lesson); if (!inf) return obj === 'x' ? 'عام' : obj; return inf.code + ' ' + inf.title + (obj === 'g1' ? ' — الهدف الأول' : obj === 'g2' ? ' — الهدف الثاني' : ''); };

  /* ---------- توحيد المصدر إلى مصفوفة: طلاب × أسئلة ---------- */
  function fromCards(s) {
    const qs = s.qs.filter(q => q.ai >= 0).map((q, k) => ({ id: 'q' + (k + 1), t: q.q, max: 1, lesson: q.lesson || s.scope, obj: q.obj || 'x', opts: q.opts, ai: q.ai }));
    const live = s.qs.filter(q => q.ai >= 0);
    const names = roster(s.sec);
    const students = names.map((nm, i) => ({ nm, i: i + 1, sc: live.map(q => q.answers[i + 1] == null ? null : (q.answers[i + 1] === q.ai ? 1 : 0)), ch: live.map(q => q.answers[i + 1]) })).filter(st => st.sc.some(v => v != null));
    return { id: 'cards:' + s.id, title: '📷 ' + s.title, date: s.date, sec: s.sec, qs, students, kind: 'cards' };
  }
  function fromMan(m) { const names = roster(m.sec); return { id: 'man:' + m.id, title: '📝 ' + m.title, date: m.date, sec: m.sec, qs: m.qs, students: names.map((nm, i) => ({ nm, i: i + 1, sc: m.qs.map((q, k) => { const v = (m.marks[i + 1] || [])[k]; return v === '' || v == null ? null : +v; }), abs: !!(m.abs || {})[i + 1] })).filter(st => !st.abs && st.sc.some(v => v != null)), kind: 'man', raw: m }; }
  const sources = () => PF.cardSessions().map(fromCards).concat(PF.get(MAN, []).map(fromMan)).sort((a, b) => b.date < a.date ? -1 : 1);
  PF.analysisSources = sources;

  /* ---------- الحسابات ---------- */
  function compute(A) {
    const tot = A.qs.reduce((s, q) => s + (+q.max || 1), 0);
    const st = A.students.map(s => { let got = 0, mx = 0; s.sc.forEach((v, k) => { if (v != null) { got += v; mx += +A.qs[k].max || 1; } }); return Object.assign({}, s, { got, mx, p: mx ? got / mx : 0 }); }).sort((a, b) => b.p - a.p);
    const n = st.length, g = Math.max(1, Math.round(n * .27)), up = st.slice(0, g), lo = st.slice(-g);
    const items = A.qs.map((q, k) => {
      const mx = +q.max || 1, vals = st.map(s => s.sc[k]).filter(v => v != null), mean = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0, P = mean / mx;
      const m = arr => { const v = arr.map(s => s.sc[k]).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length / mx : 0; }, Dd = m(up) - m(lo);
      let dist = null; if (A.kind === 'cards' && q.opts) dist = q.opts.map((o, i) => ({ o, n: st.filter(s => s.ch[k] === i).length, up: up.filter(s => s.ch[k] === i).length, lo: lo.filter(s => s.ch[k] === i).length, ok: i === q.ai }));
      return { k, q, P, D: Dd, n: vals.length, dist };
    });
    const objs = {}; A.qs.forEach((q, k) => { const key = (q.lesson || '') + '|' + (q.obj || 'x'); (objs[key] = objs[key] || { key, lesson: q.lesson, obj: q.obj || 'x', ks: [] }).ks.push(k); });
    const thr = PF.get('analysis:thr', .7);
    Object.values(objs).forEach(o => { const per = st.map(s => { let g2 = 0, m2 = 0; o.ks.forEach(k => { if (s.sc[k] != null) { g2 += s.sc[k]; m2 += +A.qs[k].max || 1; } }); return m2 ? g2 / m2 : null; }).filter(v => v != null); o.mean = per.length ? per.reduce((a, b) => a + b, 0) / per.length : 0; o.mastered = per.length ? per.filter(v => v >= thr).length / per.length : 0; });
    const groups = { rem: st.filter(s => s.p < .5), sup: st.filter(s => s.p >= .5 && s.p < .75), mid: st.filter(s => s.p >= .75 && s.p < .9), enr: st.filter(s => s.p >= .9) };
    const avg = n ? st.reduce((a, s) => a + s.p, 0) / n : 0;
    return { tot, st, items, objs: Object.values(objs).sort((a, b) => a.mean - b.mean), groups, avg, n, thr };
  }
  PF.analysisCompute = compute;

  PF.routes.analysis = async ([src]) => {
    if (src === 'new') return manual();
    if (src && /^man-edit:/.test(src)) return manual(src.slice(9));
    if (!src) return hub();
    const A = sources().find(x => x.id === decodeURIComponent(src));
    if (!A) return hub();
    view(A);
  };

  function hub() {
    const all = sources();
    PF.page('تحليل النتائج', PF.head('📊 من البيانات إلى القرار', 'تحليل النتائج والخطط العلاجية', 'حلّل أي اختبار أو جلسة بطاقات بضغطة: مستويات الطلاب، صعوبة كل سؤال وقدرته على التمييز، الأهداف غير المتقنة، ومجموعات العلاج والإثراء مع خطة جاهزة من استراتيجيات الدرس.', '#22c55e'),
      h('div', { class: 'pf-card pf-acts' }, PF.btn('➕ إدخال درجات اختبار', '#/analysis/new', 'pri big'), PF.btn('📷 جلسة بطاقات جديدة', '#/cards', 'big'), h('label', { class: 'an-thr' }, 'حدّ الإتقان: ', h('select', { class: 'pf-in', onchange: e => PF.set('analysis:thr', +e.target.value) }, [.6, .7, .75, .8, .9].map(v => h('option', { value: v, selected: v === PF.get('analysis:thr', .7) }, pct(v)))))),
      all.length ? h('div', { class: 'an-list' }, all.map(A => { const C = compute(A), L = level(C.avg); return h('a', { class: 'pf-card an-src pf-rv', href: '#/analysis/' + encodeURIComponent(A.id), style: '--lc:' + L[2] },
        h('b', null, A.title), h('small', null, A.date + ' — ' + A.sec + ' — ' + toAr(A.qs.length) + ' أسئلة — ' + toAr(C.n) + ' طالباً'), h('div', { class: 'an-ring', style: '--p:' + C.avg }, h('span', null, pct(C.avg))), h('em', null, L[1])); })) :
        h('div', { class: 'pf-card pf-empty' }, h('div', { class: 'pf-big' }, '📊'), h('p', null, 'لا توجد بيانات بعد. أدخل درجات اختبار قصير، أو نفّذ جلسة «بطاقات الكاميرا» وستظهر هنا تلقائياً.')));
  }

  /* ---------- إدخال درجات يدوي (مع لصق من إكسل) ---------- */
  function manual(editId) {
    const all = PF.get(MAN, []), old = editId && all.find(m => m.id === editId);
    const m = old || { id: Date.now().toString(36), title: 'اختبار قصير', date: PF.today(), sec: PF.S.curSec(), qs: [1, 2, 3, 4, 5].map(k => ({ id: 'q' + k, t: 'س' + toAr(k), max: 2, lesson: PF.get('todayLesson', '') || (PF.READY()[0] || {}).id, obj: k <= 3 ? 'g1' : 'g2' })), marks: {}, abs: {} };
    const ready = PF.READY(), grid = h('div', { class: 'an-gridw' });
    const save = () => { const a = PF.get(MAN, []).filter(x => x.id !== m.id); a.push(m); PF.set(MAN, a); };
    function paint() {
      const names = roster(m.sec);
      PF.S.rc(grid, h('table', { class: 'an-grid' },
        h('thead', null, h('tr', null, h('th', null, 'الطالب'), m.qs.map((q, k) => h('th', null,
          h('input', { class: 'an-qt', value: q.t, 'aria-label': 'اسم السؤال', oninput: e => { q.t = e.target.value; } }),
          h('div', { class: 'an-qm' }, 'من ', h('input', { type: 'number', min: .5, step: .5, value: q.max, class: 'an-max', 'aria-label': 'الدرجة العظمى', oninput: e => { q.max = +e.target.value || 1; } })),
          h('select', { class: 'an-ql', 'aria-label': 'الدرس', onchange: e => { q.lesson = e.target.value; } }, ready.map(l => h('option', { value: l.id, selected: q.lesson === l.id }, l.code))),
          h('select', { class: 'an-ql', 'aria-label': 'الهدف', onchange: e => { q.obj = e.target.value; } }, [['g1', 'هـ١'], ['g2', 'هـ٢'], ['x', 'عام']].map(o => h('option', { value: o[0], selected: q.obj === o[0] }, o[1]))))), h('th', null, 'غائب'), h('th', null, 'المجموع'))),
        h('tbody', null, names.map((nm, i) => { const row = m.marks[i + 1] = m.marks[i + 1] || []; const sum = h('td', { class: 'an-sum' });
          const upd = () => { sum.textContent = toAr(row.reduce((a, v, k) => a + (+v || 0), 0)) + ' / ' + toAr(m.qs.reduce((a, q) => a + (+q.max || 1), 0)); };
          const tr = h('tr', { class: m.abs[i + 1] ? 'abs' : '' }, h('td', null, toAr(i + 1) + '. ' + nm), m.qs.map((q, k) => h('td', null, h('input', { class: 'an-c', inputmode: 'decimal', 'data-r': i, 'data-c': k, value: row[k] == null ? '' : row[k],
            oninput: e => { const v = e.target.value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)); row[k] = v === '' ? '' : Math.max(0, Math.min(+q.max || 1, +v || 0)); e.target.classList.toggle('bad', v !== '' && (+v > (+q.max || 1) || isNaN(+v))); upd(); },
            onkeydown: e => { const mv = { Enter: [1, 0], ArrowDown: [1, 0], ArrowUp: [-1, 0], ArrowLeft: [0, 1], ArrowRight: [0, -1] }[e.key]; if (!mv) return; e.preventDefault(); const t = grid.querySelector(`.an-c[data-r="${i + mv[0]}"][data-c="${k + mv[1]}"]`); t && (t.focus(), t.select()); } }))),
            h('td', null, h('input', { type: 'checkbox', checked: !!m.abs[i + 1], 'aria-label': 'غائب', onchange: e => { m.abs[i + 1] = e.target.checked; tr.classList.toggle('abs', e.target.checked); } })), sum);
          upd(); return tr; }))));
      grid.querySelector('table').addEventListener('paste', e => {
        const t = e.target.closest('.an-c'); if (!t) return; const txt = (e.clipboardData || W.clipboardData).getData('text'); if (!/[\t\n]/.test(txt)) return; e.preventDefault();
        const r0 = +t.dataset.r, c0 = +t.dataset.c; txt.trim().split(/\r?\n/).forEach((line, dr) => line.split('\t').forEach((v, dc) => { const r = r0 + dr, c = c0 + dc; if (r >= names.length || c >= m.qs.length) return; (m.marks[r + 1] = m.marks[r + 1] || [])[c] = v.trim() === '' ? '' : Math.max(0, Math.min(+m.qs[c].max || 1, +v.trim().replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)) || 0)); }));
        paint(); PF.S.toast('📋 لُصقت الدرجات', 'ok');
      });
    }
    PF.page('إدخال درجات اختبار', h('div', { class: 'pf-card an-meta' },
      h('label', null, 'عنوان الاختبار', h('input', { class: 'pf-in', value: m.title, oninput: e => m.title = e.target.value })),
      h('label', null, 'التاريخ', h('input', { class: 'pf-in', type: 'date', value: m.date, oninput: e => m.date = e.target.value })),
      h('label', null, 'الشعبة', h('select', { class: 'pf-in', onchange: e => { m.sec = e.target.value; m.marks = {}; m.abs = {}; paint(); } }, Object.keys(W.STUDENTS || {}).map(s => h('option', { value: s, selected: s === m.sec }, s)))),
      h('div', { class: 'pf-acts' }, PF.act('➕ سؤال', () => { m.qs.push({ id: 'q' + (m.qs.length + 1), t: 'س' + toAr(m.qs.length + 1), max: 1, lesson: (m.qs[m.qs.length - 1] || {}).lesson, obj: 'g1' }); paint(); }, 'sm'), m.qs.length > 1 ? PF.act('➖ آخر سؤال', () => { m.qs.pop(); paint(); }, 'sm') : null)),
      h('p', { class: 'pf-muted' }, '💡 تنقّل بين الخانات بالأسهم أو Enter. يمكنك نسخ عمود أو جدول درجات من إكسل ولصقه في أول خانة مباشرة. اكتب لكل سؤال درسه وهدفه ليظهر تحليل إتقان الأهداف.'),
      grid, h('div', { class: 'pf-acts' }, PF.act('💾 حفظ وتحليل', () => { save(); location.hash = '#/analysis/' + encodeURIComponent('man:' + m.id); }, 'pri big'), old ? PF.act('🗑️ حذف الاختبار', () => { PF.S.ask('حذف هذا الاختبار ودرجاته؟', () => { PF.set(MAN, PF.get(MAN, []).filter(x => x.id !== m.id)); location.hash = '#/analysis'; }); }, '') : null, PF.btn('→ رجوع', '#/analysis', '')));
    paint();
  }

  /* ---------- عرض التحليل ---------- */
  async function view(A) {
    const C = compute(A), L = level(C.avg);
    const lessons = {}; for (const o of C.objs) if (o.lesson && PF.info(o.lesson) && !lessons[o.lesson]) { try { lessons[o.lesson] = await PF.lesson(o.lesson); } catch (e) { } }
    const pLab = P => P > .85 ? ['سهل جداً', '#22c55e'] : P >= .3 ? ['مناسب', '#38bdf8'] : ['صعب', '#ef4444'];
    const dLab = d => d >= .4 ? ['ممتاز', '#22c55e'] : d >= .3 ? ['جيد', '#84cc16'] : d >= .2 ? ['مقبول', '#eab308'] : ['ضعيف — راجع السؤال', '#ef4444'];
    const bars = h('div', { class: 'an-hist' }, LV.slice().reverse().map(l => { const c = C.st.filter(s => level(s.p) === l).length; return h('div', { class: 'an-hb', style: '--lc:' + l[2] }, h('div', { class: 'an-hbar', style: 'height:' + (C.n ? Math.max(4, Math.round(c / C.n * 100)) : 4) + '%' }, h('b', null, toAr(c))), h('i', null, l[1])); }));
    const weak = C.objs.filter(o => o.mastered < .7);
    const plan = o => {
      const Ls = lessons[o.lesson]; if (!Ls) return null;
      const strat = (Ls.strategies || []).filter(s => { const sl = Ls.slides.find(x => x.id === s[3]); return sl && (o.obj === 'x' || sl.section === o.obj) && [3, 4, 5, 2].includes(s[1]); });
      const pick = [4, 3, 5, 2].map(c => strat.find(s => s[1] === c)).filter(Boolean).slice(0, 3);
      const idx = PF.explainAt(Ls, o.obj === 'x' ? 'g1' : o.obj);
      return h('div', { class: 'an-plan' }, h('h4', null, '🩹 خطة علاجية: ' + objName(o.lesson, o.obj)),
        h('p', null, h('b', null, 'الهدف: '), (Ls.meta.objectives || [])[o.obj === 'g2' ? 1 : 0] || ''),
        h('p', null, h('b', null, 'الطلاب: '), C.st.filter(s => { let g2 = 0, m2 = 0; o.ks.forEach(k => { if (s.sc[k] != null) { g2 += s.sc[k]; m2 += +A.qs[k].max || 1; } }); return m2 && g2 / m2 < C.thr; }).map(s => s.nm.split(' ').slice(0, 2).join(' ')).join('، ') || '—'),
        h('ol', null, pick.map(s => h('li', null, h('b', null, s[2] + ' (' + CATN[s[1]] + '، ' + s[10] + '): '), s[4] + ' — ' + String(s[6]).split('|').slice(0, 2).join(' ثم ')))),
        h('div', { class: 'pf-acts noprint' }, PF.btn('📖 إعادة الشرح من الشريحة ' + toAr(idx), '#/' + o.lesson + '/' + idx, 'sm'), PF.btn('🎯 سين جيم الدرس', '#/sj/' + o.lesson, 'sm'), PF.btn('🏃 عدّاء 3D', '#/3d/run/' + o.lesson, 'sm'), PF.btn('📷 إعادة تقييم سريعة', '#/cards/scan/' + o.lesson, 'sm')),
        h('p', { class: 'pf-muted' }, '⏱️ يُعاد التقييم بعد التنفيذ بجلسة بطاقات قصيرة (٣–٥ أسئلة) لقياس أثر العلاج.'));
    };
    const csv = () => { const head = ['الرقم', 'الطالب'].concat(A.qs.map(q => q.t), ['المجموع', 'النسبة', 'المستوى']); const rows = C.st.map(s => [s.i, s.nm].concat(s.sc.map(v => v == null ? '' : v), [s.got, Math.round(s.p * 100) + '%', level(s.p)[1]])); const a = h('a', { href: URL.createObjectURL(new Blob(['﻿' + [head].concat(rows).map(r => r.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\n')], { type: 'text/csv' })), download: 'تحليل-' + A.sec + '-' + A.date + '.csv' }); D.body.append(a); a.click(); a.remove(); };
    PF.page('تحليل: ' + A.title,
      h('div', { class: 'pf-card noprint pf-acts' }, PF.btn('→ كل التحليلات', '#/analysis', ''), PF.act('🖨️ طباعة التقرير', () => print(), 'pri'), PF.act('🧾 CSV', csv, ''), A.kind === 'man' ? PF.btn('✏️ تعديل الدرجات', '#/analysis/man-edit:' + A.raw.id, '') : null),
      h('div', { class: 'pf-card an-hero', style: '--lc:' + L[2] }, h('div', null, h('h2', null, A.title), h('p', { class: 'pf-muted' }, PF.CUR().teacher + ' — الشعبة ' + A.sec + ' — ' + A.date)),
        h('div', { class: 'g3-stats' }, [[pct(C.avg), 'متوسط الشعبة'], [toAr(C.n), 'طالباً'], [toAr(A.qs.length), 'سؤالاً'], [toAr(C.groups.rem.length), 'يحتاجون علاجاً'], [toAr(C.groups.enr.length), 'للإثراء']].map(s => h('div', null, h('b', null, s[0]), h('small', null, s[1]))))),
      h('div', { class: 'an-two' },
        h('div', { class: 'pf-card' }, h('h3', null, '📶 توزيع المستويات'), bars),
        h('div', { class: 'pf-card' }, h('h3', null, '🎯 إتقان الأهداف (حدّ الإتقان ' + pct(C.thr) + ')'), h('div', { class: 'an-objs' }, C.objs.map(o => h('div', { class: 'an-obj' }, h('span', null, objName(o.lesson, o.obj)), h('div', { class: 'an-ob' }, h('i', { style: 'width:' + Math.round(o.mastered * 100) + '%;--lc:' + (o.mastered >= .7 ? '#22c55e' : o.mastered >= .5 ? '#eab308' : '#ef4444') })), h('b', null, pct(o.mastered))))))),
      h('div', { class: 'pf-card' }, h('h3', null, '🔍 تحليل الأسئلة (السهولة والتمييز' + (A.kind === 'cards' ? ' والمشتتات' : '') + ')'),
        h('table', { class: 'cl-tab' }, h('thead', null, h('tr', null, ['السؤال', 'أجاب', 'معامل السهولة', 'معامل التمييز', A.kind === 'cards' ? 'المشتتات (العدد: عليا/دنيا)' : 'الهدف'].map(t => h('th', null, t)))),
          h('tbody', null, C.items.map(it => { const pl = pLab(it.P), dl = dLab(it.D); return h('tr', null, h('td', { class: 'an-qtd' }, it.q.t), h('td', null, toAr(it.n)),
            h('td', null, h('span', { class: 'an-tag', style: '--lc:' + pl[1] }, pct(it.P) + ' ' + pl[0])), h('td', null, h('span', { class: 'an-tag', style: '--lc:' + dl[1] }, toAr(it.D.toFixed(2)) + ' ' + dl[0])),
            h('td', null, it.dist ? h('div', { class: 'an-dist' }, it.dist.map((d, i) => h('span', { class: d.ok ? 'ok' : d.n === 0 ? 'dead' : d.n > (it.dist[it.q.ai] || {}).n ? 'lure' : '', title: d.o }, LET[i] + ': ' + toAr(d.n) + ' (' + toAr(d.up) + '/' + toAr(d.lo) + ')'))) : objName(it.q.lesson, it.q.obj))); }))),
        A.kind === 'cards' ? h('p', { class: 'pf-muted' }, '🟢 الإجابة الصحيحة · ⚪ مشتت لم يختره أحد (غير فعّال) · 🟠 مشتت جذب أكثر من الصحيح (مفهوم خاطئ شائع يحتاج معالجة)') : null),
      h('div', { class: 'pf-card' }, h('h3', null, '👥 مجموعات التدخّل'), h('div', { class: 'an-groups' },
        [['rem', '🩹 علاجي (أقل من ٥٠٪)', '#ef4444'], ['sup', '🤝 دعم (٥٠–٧٤٪)', '#f97316'], ['mid', '✅ متمكن (٧٥–٨٩٪)', '#84cc16'], ['enr', '🚀 إثرائي (٩٠٪ فأكثر)', '#22c55e']].map(g => h('div', { class: 'an-g', style: '--lc:' + g[2] }, h('b', null, g[1] + ' — ' + toAr(C.groups[g[0]].length)), h('ul', null, C.groups[g[0]].map(s => h('li', null, s.nm, h('em', null, pct(s.p))))))))),
      weak.length ? h('div', { class: 'pf-card' }, h('h3', null, '📋 الخطط العلاجية المقترحة (من استراتيجيات الدرس نفسه)'), weak.map(plan)) : h('div', { class: 'pf-card' }, h('h3', null, '🌟 كل الأهداف متقنة'), h('p', null, 'اقتراح إثرائي: تحدّي النجوم ومشروع STEM في الدرس، وسين جيم الوحدة.')),
      h('div', { class: 'pf-card' }, h('h3', null, '🧑‍🎓 نتائج الطلاب'), h('table', { class: 'cl-tab' }, h('thead', null, h('tr', null, ['#', 'الطالب', 'الدرجة', 'النسبة', 'المستوى'].map(t => h('th', null, t)))),
        h('tbody', null, C.st.map(s => { const l = level(s.p); return h('tr', null, h('td', null, toAr(s.i)), h('td', null, s.nm), h('td', null, toAr(s.got) + ' / ' + toAr(s.mx)), h('td', null, h('div', { class: 'cl-mini' }, h('i', { style: 'width:' + Math.round(s.p * 100) + '%;background:' + l[2] }), h('b', null, pct(s.p)))), h('td', null, h('span', { class: 'an-tag', style: '--lc:' + l[2] }, l[1]))); })))));
  }
})();
