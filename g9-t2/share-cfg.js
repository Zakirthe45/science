/* share-cfg.js — ما يُشارَك في هذه المنصة وكيف يظهر للطالب (يعمل مع share.js) */
(function () {
  'use strict';
  const D = document, W = window, isL = s => /^L\d\d$/.test(s || '');
  const PG = { world: 'جزيرة العلوم', arcade: 'ساحة الألعاب', review: 'مراجعة الاختبار', cram: 'غرفة ليلة الاختبار', mis: 'كاشف المفاهيم الخاطئة', dict: 'القاموس المصوّر', sj: 'سين جيم العلوم', cup: 'البطولات' };
  const IN = { deck: 'الحصة التفاعلية', games: 'ألعاب الدرس', info: 'الإنفوجرافيك', sheet: 'أوراق العمل' };
  /* صفحات الطالب فقط: لا خطة ولا مفتاح إجابة ولا صانع اختبارات */
  const allow = p => !p.length || (isL(p[0]) ? !p[1] || p[1] === 'deck' || p[1] === 'games' || p[1] === 'info' || (p[1] === 'sheet' && !p[2]) || (p[1] === 'hw' && /^[12]$/.test(p[2] || '1')) || (p[1] === 'g' && !!p[2]) : Object.hasOwn(PG, p[0]));
  const lname = id => { const m = meta(id); return m ? 'الدرس ' + m.code + ': ' + m.t : ''; };
  const scope = s => isL(s) ? lname(s) : /^\d+$/.test(s || '') ? 'الفصل ' + ar(s) : 'كل الدروس';
  const title = p => {
    if (!p.length) return 'منصة العلوم التفاعلية: الثالث الإعدادي';
    if (isL(p[0])) { const t = lname(p[0]), k = p[1]; return (k === 'hw' ? 'الواجب ' + (p[2] === '2' ? 'الثاني' : 'الأول') + '، ' : k === 'g' ? (gInfo(p[2]) || ['لعبة'])[0] + '، ' : k ? IN[k] + '، ' : '') + t; }
    return p[0] === 'arcade' && p[1] ? (gInfo(p[1]) || ['لعبة'])[0] + '، ' + scope(p[2]) : PG[p[0]];
  };
  const groups = (id, n) => [
    ['الدرس', [n ? [[id, 'deck', String(n)], 'هذه الشريحة من الحصة'] : null, [[id], 'صفحة الدرس كاملة'], [[id, 'deck'], 'الحصة التفاعلية من البداية']].filter(Boolean)],
    ['الواجبات', [[[id, 'hw', '1'], 'الواجب الأول'], [[id, 'hw', '2'], 'الواجب الثاني'], [[id, 'sheet'], 'أوراق العمل']]],
    ['الألعاب', [[[id, 'games'], 'كل ألعاب الدرس في صفحة واحدة']].concat(GK.flatMap(x => x[1]).map(k => [[id, 'g', k], gInfo(k)[0]]))],
    ['المراجعة', [[[id, 'info'], 'الإنفوجرافيك']]]
  ];
  const list = (id, n) => W.SHARE.list(lname(id), groups(id, n));
  W.SHARE_CFG = {
    id: 'XZVbpZigHhsqmVkGo68gi3', name: 'منصة العلوم التفاعلية، الصف الثالث الإعدادي', accent: '#b4531a',
    allow, title,
    hub: p => !p.length || p[0] === 'review' || (p[0] === 'arcade' && !p[1]),
    same: (a, b) => isL(a[0]) ? a[0] === b[0] : a[0] === b[0] || (['cram', 'mis', 'dict'].includes(a[0]) && ['cram', 'mis', 'dict'].includes(b[0])) || (['sj', 'cup'].includes(a[0]) && ['sj', 'cup'].includes(b[0])),
    busy: () => !!D.querySelector('#play,.sh-hd-b,#app.hub'),
    keep: '.top .brand',
    tidy: () => { D.querySelectorAll('#app p.pd').forEach(e => { if (/مجلد files/.test(e.textContent)) e.hidden = true; }); D.querySelectorAll('a[href$="/sheet"] *').forEach(e => { if (!e.children.length && /ومفتاح الإجابة/.test(e.textContent)) e.textContent = e.textContent.replace(/\s*ومفتاح الإجابة/, ''); }); },
    hide: ['#hud button[title="N"]', '#hud button[title="O"]', '.sl[data-t="assess"] .shh .pill.go', '#nt'],
    keys: (e, s) => !!D.querySelector('#play') && ['KeyN', 'KeyO', 'KeyE'].includes(e.code),
    css: `.gt,.les{position:relative}.les .sh-corner{min-width:44px}.sh-row0{display:flex;margin:0 0 18px}.sh-solo .sh-row0{display:none}
      #hud .sh-in-b{white-space:nowrap}`,
    slots: [
      ['#app.hub .ht .row', (el, S) => { const id = S.segs(location.hash)[0]; return S.btn(() => list(id), lname(id), 'pill sh-raw', 'شارك أي عنصر من الدرس'); }],
      ['a.les', (el, S) => { const id = S.segs(el.getAttribute('href'))[0]; return S.btn(() => list(id), lname(id), 'sh-corner sh-raw', ''); }],
      ['a.gt', (el, S) => S.btn(() => S.open(el.getAttribute('href')), el.querySelector('b').textContent, 'sh-corner sh-raw', '')],
      ['#app.pg > h1.ph', (el, S) => { const p = S.segs(location.hash); if (!allow(p)) return null; const t = isL(p[0]) && p[1] === 'hw' ? 'شارك الواجب' : p[1] === 'g' || (p[0] === 'arcade' && p[1]) ? 'شارك اللعبة' : 'مشاركة', b = S.btn(() => { const q = S.segs(location.hash); S.open(q, title(q)); }, title(p), 'pill sh-raw sh-hd-b', t), w = D.createElement('div'); w.className = 'sh-row0 noprint'; w.append(b); const n = el.nextElementSibling; (n && n.matches('.pd') ? n : el).after(w); return b; }],
      ['#hud', (el, S) => { const b = S.btn(() => { const p = S.segs(location.hash); list(p[0], p[2] || 1); }, '', 'sh-raw', 'مشاركة'); el.append(b); return b; }]
    ]
  };
})();
