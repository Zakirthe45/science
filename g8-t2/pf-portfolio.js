/* =====================================================
   pf-portfolio.js — ملف الإنجاز الرقمي للمعلم (يُجمع تلقائياً من بيانات المنصة)
   الغلاف، الإحصاءات، مصفوفة الاستراتيجيات × الدروس، أدلة التقويم، المشاركة، الزيارات، الابتكار، التوقيعات
   المسار: #/portfolio
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF;
  const h = (...a) => PF.h(...a), toAr = x => PF.toAr(x);
  const CAT = [[1, 'التفكير والمناقشة', '#6366f1'], [2, 'الاستقصاء والتجريب', '#0891b2'], [3, 'التعلم التعاوني', '#16a34a'], [4, 'تنظيم المفاهيم', '#ca8a04'], [5, 'الألعاب التعليمية', '#db2777'], [6, 'التقويم من أجل التعلم', '#ea580c'], [7, 'المشاريع والواقع', '#7c3aed']];
  const GAMES = ['wheel', 'millionaire', 'rockets', 'basket', 'balloons', 'tfrush', 'memory', 'match', 'sortcols', 'order', 'doctors', 'boxes', 'hotspot', 'escape', 'clues', 'pickimg', 'tagdrop', 'stars', 'quick'];
  const svgBars = rows => { const mx = Math.max(1, ...rows.map(r => r[1])); return '<div class="pfo-bars">' + rows.map(r => `<div class="pfo-br"><span>${r[0]}</span><div><i style="width:${Math.max(2, Math.round(r[1] / mx * 100))}%;background:${r[2]}"></i></div><b>${toAr(r[1])}</b></div>`).join('') + '</div>'; };

  PF.routes.portfolio = async () => {
    const main = PF.page('ملف الإنجاز', h('div', { class: 'pf-load' }, '⏳ تجميع ملف الإنجاز من بيانات المنصة…'));
    const C = PF.CUR(), ls = await PF.allLessons();
    const strat = ls.flatMap(L => (L.strategies || []).map(s => ({ L: L.meta.id, c: s[1], name: s[2] })));
    const byCat = CAT.map(c => [c[1], strat.filter(s => s.c === c[0]).length, c[2]]);
    const slides = ls.reduce((a, L) => a + L.slides.length, 0), games = ls.reduce((a, L) => a + L.slides.filter(s => GAMES.includes(s.type)).length, 0), sims = ls.reduce((a, L) => a + L.slides.filter(s => s.type === 'sim').length, 0);
    const pool = ls.reduce((a, L) => a + PF.qpool(L).items.length, 0);
    const labs = W.LABS ? Object.keys(W.LABS).filter(k => /^L\d\d$/.test(k)).length : 20;
    const cards = PF.cardSessions ? PF.cardSessions() : [], srcs = PF.analysisSources ? PF.analysisSources() : [], comp = srcs.map(A => PF.analysisCompute(A));
    const avg = comp.length ? comp.reduce((a, c) => a + c.avg, 0) / comp.length : 0, rem = comp.reduce((a, c) => a + c.objs.filter(o => o.mastered < .7).length, 0);
    const logs = PF.classLog ? PF.classLog() : [], secs = Object.keys(W.STUDENTS || {});
    const visits = PF.get('visits', []), sets = PF.studioSets ? PF.studioSets() : [];
    const sjPlayed = (() => { try { return Object.keys(localStorage).filter(k => /sj:L|sj:U|sj:all|sj:set/.test(k)).length; } catch (e) { return 0; } })();
    const stat = (n, t, ic) => h('div', { class: 'pfo-st' }, h('span', null, ic), h('b', null, toAr(n)), h('small', null, t));
    const page = (title, ...c) => h('section', { class: 'pfo-page pf-card' }, h('h2', { class: 'pfo-h' }, title), ...c);
    PF.S.rc(main,
      h('div', { class: 'pf-card noprint pf-acts' }, PF.act('🖨️ طباعة / حفظ PDF', () => print(), 'pri big'), h('span', { class: 'pf-muted' }, 'يُجمع الملف تلقائياً من بيانات هذا الجهاز: الدروس، الاستراتيجيات، الجلسات، التحليلات، سجل الصف، الزيارات.')),
      h('section', { class: 'pfo-cover' }, W.MOE_LOGO ? h('img', { src: W.MOE_LOGO, alt: 'وزارة التربية والتعليم' }) : null, h('span', { class: 'pfo-k' }, 'ملف الإنجاز الرقمي'), h('h1', null, 'مادة العلوم — ' + (C.grade || 'الصف الثاني الإعدادي')), h('h2', null, C.teacher), h('p', null, C.school), h('p', null, C.ministry), h('p', { class: 'pfo-d' }, 'العام الدراسي ٢٠٢٦–٢٠٢٧ — ' + (C.term || 'الفصل الدراسي الثاني') + ' — تاريخ الإصدار: ' + PF.today()),
        h('div', { class: 'pfo-sec' }, secs.map(s => h('span', null, s)))),
      page('١. المنصة التعليمية في أرقام', h('div', { class: 'pfo-stats' }, stat(ls.length, 'درساً تفاعلياً', '📘'), stat(slides, 'شريحة', '🎞️'), stat(games, 'لعبة داخل الدروس', '🎮'), stat(sims, 'محاكاة تفاعلية', '🧪'), stat(labs, 'مختبراً افتراضياً', '🔬'), stat(pool, 'سؤالاً في بنك الأسئلة', '❓'), stat(strat.length, 'استراتيجية تعلّم نشط', '🧠'), stat(3, 'ألعاب ثلاثية الأبعاد', '🕹️'))),
      page('٢. التعلّم النشط: توزيع الاستراتيجيات على الفئات السبع', h('div', { class: 'pfo-chart', html: svgBars(byCat) }),
        h('table', { class: 'cl-tab pfo-mx' }, h('thead', null, h('tr', null, h('th', null, 'الدرس'), CAT.map(c => h('th', { style: 'color:' + c[2] }, c[1])), h('th', null, 'المجموع'))),
          h('tbody', null, ls.map(L => { const mine = strat.filter(s => s.L === L.meta.id); return h('tr', null, h('td', null, (PF.info(L.meta.id) || {}).code + ' ' + L.meta.title), CAT.map(c => { const n = mine.filter(s => s.c === c[0]).length; return h('td', { class: n >= 3 ? 'ok' : 'low' }, toAr(n)); }), h('td', null, h('b', null, toAr(mine.length)))); }))),
        h('p', { class: 'pf-muted' }, '✅ المعيار: ٣ استراتيجيات على الأقل من كل فئة في كل درس (٢١ فأكثر)، ولكل استراتيجية بطاقة تنفيذ من ١١ حقلاً داخل الدرس.')),
      page('٣. أدلة التقويم من أجل التعلم', h('div', { class: 'pfo-stats' }, stat(cards.length, 'جلسة بطاقات بالكاميرا', '📷'), stat(srcs.length, 'تقويماً محلَّلاً', '📊'), stat(Math.round(avg * 100), 'متوسط الأداء ٪', '📈'), stat(rem, 'خطة علاجية مقترحة', '🩹')),
        srcs.length ? h('table', { class: 'cl-tab' }, h('thead', null, h('tr', null, ['التقويم', 'الشعبة', 'التاريخ', 'الطلاب', 'المتوسط', 'أهداف تحتاج علاجاً'].map(t => h('th', null, t)))), h('tbody', null, srcs.slice(0, 25).map((A, i) => h('tr', null, h('td', null, A.title), h('td', null, A.sec), h('td', null, A.date), h('td', null, toAr(comp[i].n)), h('td', null, toAr(Math.round(comp[i].avg * 100)) + '٪'), h('td', null, toAr(comp[i].objs.filter(o => o.mastered < .7).length)))))) : h('p', { class: 'pf-muted' }, 'لم تُسجَّل تقويمات بعد على هذا الجهاز.'),
        h('p', null, '🔧 أدوات التقويم المتاحة: تقييم الأقران والتقييم الذاتي في كل هدف، بطاقات الخروج ٣-٢-١، الواجبات التفاعلية، الاختبار القصير بنموذجين، بطاقات الإجابة بالكاميرا، تحليل السهولة والتمييز والمشتتات.')),
      page('٤. المشاركة والتعزيز', logs.length ? h('div', { class: 'pfo-chart', html: svgBars(secs.map((s, i) => [s, logs.filter(e => e.s === s && e.p > 0).reduce((a, e) => a + e.p, 0), ['#6366f1', '#0891b2', '#16a34a', '#ca8a04', '#db2777', '#ea580c'][i % 6]])) }) : h('p', { class: 'pf-muted' }, 'لم تُسجَّل نقاط مشاركة بعد.'),
        h('p', null, 'إجمالي نقاط التعزيز الإيجابي المسجلة: ', h('b', null, toAr(logs.filter(e => e.p > 0).reduce((a, e) => a + e.p, 0))), ' — عدد الطلاب المتابَعين: ', h('b', null, toAr(secs.reduce((a, s) => a + ((W.STUDENTS || {})[s] || []).length, 0))))),
      page('٥. الزيارات الإشرافية', visits.length ? h('table', { class: 'cl-tab' }, h('thead', null, h('tr', null, ['التاريخ', 'الدرس', 'الشعبة', 'المدة'].map(t => h('th', null, t)))), h('tbody', null, visits.slice(-15).map(v => h('tr', null, h('td', null, v.date), h('td', null, v.title), h('td', null, v.sec), h('td', null, toAr(Math.round((v.total || 0) / 60)) + ' د'))))) : h('p', { class: 'pf-muted' }, 'تُحفظ تقارير «وضع الزيارة» هنا تلقائياً عند استخدامه.')),
      page('٦. الابتكار والتحول الرقمي', h('ul', { class: 'pfo-ul' },
        h('li', null, '🕹️ ثلاث ألعاب ثلاثية الأبعاد مبرمجة بمحرّك WebGL خاص (عدّاء العلوم، برج المعرفة، رمية العالِم المبنية على قوانين المقذوفات).'),
        h('li', null, '🎯 مسابقة «سين جيم» لكل درس ووحدة بفئات مفاهيمية ووسائل مساعدة' + (sjPlayed ? ' — لُعبت ' + toAr(sjPlayed) + ' مرة على هذا الجهاز' : '') + '.'),
        h('li', null, '📷 تقويم فوري بالبطاقات الورقية والكاميرا دون أجهزة للطلاب (' + toAr(cards.length) + ' جلسة).'),
        h('li', null, '🧩 استوديو المعلم لصناعة الألعاب من أسئلة المعلم (' + toAr(sets.length) + ' مجموعة).'),
        h('li', null, '🧪 مختبرات افتراضية لكل درس، ومحاكيات داخل الشرائح، وأطلس البحرين، ومهام الوحدات، وجواز العالِم برموز QR.'),
        h('li', null, '♿ إتاحة: تكبير الخط، وضع هادئ، إيقاف الحركة، قراءة صوتية، وعمل دون إنترنت.'))),
      h('section', { class: 'pfo-page pf-card pfo-sign' }, h('h2', { class: 'pfo-h' }, '٧. الاعتماد'), h('div', { class: 'pfo-sg' }, ['معلم المادة', 'المعلم الأول / رئيس القسم', 'مدير المدرسة', 'المشرف التربوي'].map((t, i) => h('div', null, h('b', null, t), h('span', null, i === 0 ? C.teacher.replace(/^أ\.\s*/, '') : '……………………'), h('i', null, 'التوقيع: ……………………'))))));
    PF.S.arabize(main);
  };
})();
