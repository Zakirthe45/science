/* =====================================================
   pf-hub.js — بوابة «أدوات ذكية» + منتقي النطاق لسين جيم + ربط الأدوات الجديدة بساحة الألعاب ولوحة المعلم
   المسارات: #/tools   #/sj (بلا نطاق = منتقي)
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF;
  const h = (...a) => PF.h(...a), toAr = x => PF.toAr(x);
  const TOOLS = [
    ['#/sj', '🎯', 'سين جيم العلوم', 'مسابقة فئات بين فريقين على نمط «سين جيم»: لكل درس ووحدة، ٢٠٠/٤٠٠/٦٠٠، ووسائل مساعدة (جاوب جوابين، اتصل بصديق، الحفرة).', '#ec4899', 'للحصة'],
    ['#/3d', '🕹️', 'ألعاب ثلاثية الأبعاد', 'عدّاء العلوم، برج المعرفة، رمية العالِم… بمحرّك ثلاثي الأبعاد حقيقي، وكل حركة تحتاج إجابة علمية.', '#22d3ee', 'للطالب والحصة'],
    ['#/cards', '📷', 'بطاقات الإجابة بالكاميرا', 'تقويم فوري لكل الصف بلا أجهزة: بطاقة ورقية لكل طالب والكاميرا تقرأ الإجابات في ثوانٍ.', '#a855f7', 'تقويم'],
    ['#/analysis', '📊', 'تحليل النتائج والخطط العلاجية', 'مستويات الطلاب، السهولة والتمييز والمشتتات، إتقان الأهداف، ومجموعات العلاج والإثراء بخطة جاهزة.', '#22c55e', 'تقويم'],
    ['#/studio', '🧩', 'استوديو المعلم', 'اكتب أسئلتك مرة واحدة والعبها في كل الألعاب. لصق سريع، صور، تصدير ومشاركة برابط.', '#10b981', 'إنتاج'],
    ['#/class', '⭐', 'سجل الصف ودوري الشُّعب', 'نقاط المشاركة والسلوك لكل طالب بلمسة، طالب عشوائي، رسائل أولياء الأمور، شهادات، ودوري بين الشُّعب.', '#f59e0b', 'إدارة صف'],
    ['#/portfolio', '📁', 'ملف الإنجاز الرقمي', 'يُجمع تلقائياً من بيانات المنصة: الاستراتيجيات، أدلة التقويم، المشاركة، الزيارات… جاهز للطباعة.', '#38bdf8', 'تقويم المعلم']
  ];
  PF.TOOLS = TOOLS;
  const tile = t => h('a', { class: 'hb-t pf-rv', href: t[0], style: '--tc:' + t[4] }, h('span', { class: 'hb-ic' }, t[1]), h('em', null, t[5]), h('h3', null, t[2]), h('p', null, t[3]), h('b', null, 'افتح ←'));

  PF.routes.tools = () => PF.page('أدوات ذكية', PF.head('🚀 أدوات المعلم الذكية', 'كل ما يحتاجه معلم العلوم… في مكان واحد', 'ألعاب كبرى للحصة، تقويم فوري بلا أجهزة، تحليل وخطط علاجية، صناعة ألعاب من أسئلتك، إدارة الصف، وملف إنجاز يُبنى تلقائياً.', '#818cf8'),
    h('div', { class: 'hb-grid' }, TOOLS.map(tile)),
    h('div', { class: 'pf-card hb-flow' }, h('h3', null, '🔄 دورة الحصة المقترحة'), h('ol', null,
      h('li', null, h('b', null, 'قبل الحصة: '), 'جهّز أسئلتك في ', h('a', { href: '#/studio' }, 'الاستوديو'), ' أو استخدم أسئلة الدرس الجاهزة.'),
      h('li', null, h('b', null, 'أثناء الحصة: '), 'نقاط المشاركة في ', h('a', { href: '#/class' }, 'سجل الصف'), '، وسؤال منتصف الدرس عبر ', h('a', { href: '#/cards' }, 'بطاقات الكاميرا'), '.'),
      h('li', null, h('b', null, 'ختام الحصة: '), h('a', { href: '#/sj' }, 'سين جيم'), ' بين مجموعتين أو ', h('a', { href: '#/3d' }, 'لعبة ثلاثية الأبعاد'), ' على شاشة الصف.'),
      h('li', null, h('b', null, 'بعد الحصة: '), h('a', { href: '#/analysis' }, 'حلّل النتائج'), ' ونفّذ الخطة العلاجية، ثم اطبع ', h('a', { href: '#/portfolio' }, 'ملف الإنجاز'), ' عند الحاجة.'))));

  /* منتقي النطاق لسين جيم */
  const orig = PF.routes.sj;
  PF.routes.sj = p => {
    if (p && p[0]) return orig(p);
    const ready = PF.READY(), units = PF.CUR().units.filter(u => ready.some(l => l.unit === u.id)), sets = PF.studioSets ? PF.studioSets() : [];
    const card = (href, img, t, sub) => h('a', { class: 'hb-sc pf-rv', href }, img ? h('img', { src: img, alt: '', loading: 'lazy' }) : h('i', null, '🧩'), h('b', null, t), h('small', null, sub));
    PF.page('سين جيم العلوم', h('div', { class: 'sj hb-sjhead' }, h('div', { class: 'sj-hero' }, h('div', { class: 'sj-logo' }, h('span', { class: 'sj-l1' }, 'س'), h('span', { class: 'sj-l2' }, 'ج'), h('div', null, h('b', null, 'سين جيم'), h('small', null, 'نسخة العلوم'))), h('p', { class: 'sj-sub' }, 'اختر درساً أو وحدة كاملة أو مجموعة أسئلتك… ثم يختار كل فريق ٣ فئات.'))),
      h('h2', { class: 'pf-sec' }, '🧭 وحدة كاملة (كل درس فئة)'), h('div', { class: 'hb-sg' }, units.map(u => card('#/sj/' + u.id, (ready.find(l => l.unit === u.id) || {}).cover, u.title, toAr(ready.filter(l => l.unit === u.id).length) + ' دروس'))),
      h('h2', { class: 'pf-sec' }, '📘 درس واحد (الفئات = مفاهيم الدرس)'), h('div', { class: 'hb-sg' }, ready.map(l => card('#/sj/' + l.id, l.cover, l.code + ' ' + l.title, 'ص ' + l.pages))),
      sets.length ? h('h2', { class: 'pf-sec' }, '🧩 مجموعاتي من الاستوديو') : null, sets.length ? h('div', { class: 'hb-sg' }, sets.map(s => card('#/sj/set:' + s.id, '', s.title, toAr(s.qs.length) + ' سؤالاً'))) : null,
      h('div', { class: 'hb-sg' }, card('#/sj/all', '', 'المنهج كاملاً', 'كل وحدة فئة')));
  };

  /* حقن الأدوات الجديدة في ساحة الألعاب ولوحة المعلم */
  const after = (name, fn) => { const o = PF.routes[name]; if (!o) return; PF.routes[name] = (...a) => { const r = o(...a), hash = location.hash; let n = 0; const tryIt = () => { if (location.hash !== hash) return; let ok = false; try { ok = fn() !== false; } catch (e) { console.error(e); } if (!ok && n++ < 20) setTimeout(tryIt, 100); }; tryIt(); return r; }; };
  after('games', () => {
    const anchor = D.querySelector('.pf-main .pf-row3'); if (!anchor) return false; if (D.querySelector('.hb-big')) return;
    anchor.before(h('section', { class: 'hb-big' }, TOOLS.slice(0, 2).map(t => h('a', { class: 'hb-bt pf-rv', href: t[0], style: '--tc:' + t[4] }, h('span', { class: 'hb-ic' }, t[1]), h('div', null, h('h3', null, t[2]), h('p', null, t[3])), h('b', null, '▶')))));
    PF.reveal(D.querySelector('.pf-main'));
  });
  after('teacher', () => {
    const main = D.querySelector('.pf-main'), head = main && main.querySelector('.pf-head'); if (!head) return false; if (D.querySelector('.hb-tch')) return;
    head.after(h('section', { class: 'pf-card hb-tch' }, h('h2', null, '🚀 أدوات المعلم الذكية'), h('div', { class: 'hb-mini' }, TOOLS.map(t => h('a', { href: t[0], style: '--tc:' + t[4] }, h('span', null, t[1]), t[2])))));
  });
})();
