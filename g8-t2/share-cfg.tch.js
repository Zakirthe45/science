/* share-cfg.js — ما يُشارَك في هذه المنصة وكيف يظهر للطالب (يعمل مع share.js) */
(function () {
  'use strict';
  const W = window, D = document, pf = () => W.PF || {}, isL = s => /^L\d\d$/.test(s || '');
  const GAME = { sj: 'سين جيم' };
  /* الصفحات المناسبة للطالب فقط: لا لوحة معلم ولا خطط ولا مفاتيح إجابة ولا روابط أسماء */
  const STU = new Set(['map', 'games', 'gm', 'g', 'sj', 'motion', 'world', '3d', 'play', 'self', 'info', 'illus', 'films', 'story', 'lab', 'museum', 'cases', 'cram', 'sense', 'stem', 'safety', 'mis', 'timss', 'events', 'atlas', 'glossary', 'summaries', 'unit', 'scale', 'guest', 'review']);
  const HUB = new Set(['map', 'games', 'unit', 'summaries', 'review']);
  const lessonOf = p => { const m = p.join('/').match(/\bL\d\d\b/); return m ? m[0] : ''; };
  const allow = p => !p.length || (isL(p[0]) ? !p[1] || /^\d{1,3}$/.test(p[1]) || p[1] === 'summary' || p[1] === 'ws' || (p[1] === 'hw' && /^[12]$/.test(p[2] || '1'))
    : STU.has(p[0]) && !(p[0] === 'gm' && p[2] === 'key') && !(p[0] === 'g' && p.length > 3));
  const inf = id => (pf().info && pf().info(id)) || {};
  const lname = id => { const i = inf(id); return i.title ? 'الدرس ' + i.code + (i.part ? ' ' + i.part : '') + ': ' + i.title : ''; };
  const gname = g => { try { const m = W.GM.byId(g); if (m) return m.name; } catch (e) { } return GAME[g] || ''; };
  const KIND = { gm: 'ألعاب الدرس', sj: 'سين جيم', motion: 'اللعبة الحركية', self: 'تعلّم ذاتي', info: 'إنفوجرافيك', illus: 'الإنفوجرافيك المصوّر', films: 'فيلم الدرس', story: 'قصة الدرس', lab: 'المختبر' };
  const title = p => {
    const L = lessonOf(p), t = L && lname(L); if (!t) return '';
    if (isL(p[0])) return (p[1] === 'hw' ? 'الواجب ' + (p[2] === '2' ? '٢' : '١') : p[1] === 'summary' ? 'الملخص' : p[1] === 'ws' ? 'أوراق العمل' : 'العرض التفاعلي') + ' — ' + t;
    if (p[0] === 'g') return gname(p[1 + 1]) + ' — ' + t;
    return (KIND[p[0]] || D.title.split(' — ')[0]) + ' — ' + t;
  };
  const groups = (id, n) => {
    const G = W.GM || {}, gs = (G.GAMES || []).concat(G.BATTLE || []), L = W.LABS || {}, lab = L[id] || (L.ch6links || {})[id];
    return [
      ['الدرس', [n ? [[id, String(n)], 'هذه الشريحة من العرض'] : null, [['self', id], 'تعلّم ذاتي (أنسب للجوال)'], [[id, '1'], 'العرض التفاعلي من البداية']].filter(Boolean)],
      ['الواجبات', [[[id, 'hw', '1'], 'الواجب الأول'], [[id, 'hw', '2'], 'الواجب الثاني'], [[id, 'ws'], 'أوراق العمل'], [['gm', id, 'sheet'], 'ورقة عمل الألعاب']]],
      ['الألعاب', [[['gm', id], 'كل ألعاب الدرس في صفحة واحدة']].concat(gs.map(g => [['g', id, g.id], g.name]), [[['motion', id], 'لعبة الحصة الحركية'], [['play', 'chain', id], 'ملك السلسلة'], [['play', 'cards', id], 'البطاقات الذكية']])],
      ['المراجعة والمشاهدة', [[[id, 'summary'], 'الملخص'], [['info', id], 'إنفوجرافيك'], [['illus', id], 'الإنفوجرافيك المصوّر'], [['films', id], 'فيلم الدرس'], lab ? [['lab', id], 'المختبر'] : null].filter(Boolean)]
    ];
  };
  const list = (id, n) => W.SHARE.list(lname(id), groups(id, n));
  W.SHARE_CFG = {
    id: 'R6ESE428TjWfMmtyKpu47R', name: 'منصة العلوم التفاعلية، الصف الثاني الإعدادي', accent: '#0e7490',
    base: () => pf().get ? pf().get('baseUrl', '') || pf().get('pubUrl', '') || TCH.student() : TCH.student(),
    allow, title,
    hub: p => !p.length || HUB.has(p[0]),
    same: (a, b) => { const x = lessonOf(a), y = lessonOf(b); return x ? x === y && !(a[0] === 'g' && b[0] !== 'g') : a[0] === b[0]; },
    busy: () => !!D.querySelector('.gm-stage,.gm-hero .sh-in-b,#v3,.topbar,.wsbar,.tm-ws,html.mv-playing'),
    keep: '.pf-brand,.topbar .brand',
    hide: ['.pf-nav', '.pf-tourb', '.pf-sw', '.pf-xp', '.pf-bottom', '.pf-foot-l', '.tm-logoctl', '.wsbar button:first-child']
      .concat(['الرئيسية', 'شاشة الاستقبال', 'نرد', 'عجلة', 'النقاط', 'ملاحظات المعلم', 'الاستراتيجيات', 'قلم الفيزياء', 'مسرح المقارنة', 'اكشف الإجابات', 'أدوات إضافية', 'وضع الزيارة'].map(t => '#v3 .v3-dock button[title^="' + t + '"]'), ['#v3 .v3-dock .sep']),
    keys: e => !!D.querySelector('#v3') && ['KeyN', 'KeyA', 'KeyG', 'KeyS', 'KeyV', 'KeyL'].includes(e.code),
    css: '.mv-card,.g3-tile{position:relative}.mv-card>b{padding-inline-end:40px}@media(max-width:900px){.sh-fab{bottom:calc(84px + env(safe-area-inset-bottom))}}#v3 .v3-dock{gap:3px;padding-inline:10px}#v3 .v3-dock button:not(.nav){min-width:70px;padding-inline:4px}.topbar .sh-in-b{white-space:nowrap}',
    slots: [
      ['.pf-lc .pf-lcb > .pf-acts', (el, S) => { const a = el.querySelector('a[href^="#/L"]'), id = a && a.getAttribute('href').split('/')[1]; return isL(id) ? S.btn(() => list(id), lname(id), 'pf-btn', 'شارك') : null; }],
      ['.gm-hero > div', (el, S) => { const id = lessonOf(S.segs(location.hash)); return id ? S.btn(() => list(id), lname(id), 'pf-btn', 'شارك أي عنصر من الدرس') : null; }],
      ['.pf-gc .pf-acts', (el, S) => { const a = [...el.querySelectorAll('a')].pop(); if (!a) return null; const c = el.closest('.pf-gc'), t = (c.querySelector('h3') || {}).textContent || 'لعبة'; return S.btn(a.getAttribute('href'), t, 'pf-btn sm'); }],
      ['.mv-card,.g3-tile', (el, S) => S.btn(el.getAttribute('href'), (el.querySelector('b,h3') || {}).textContent, 'sh-corner sh-raw', '')],
      ['.topbar', (el, S) => { const p = S.segs(location.hash); if (!isL(p[0]) || !allow(p)) return undefined; const b = S.btn(p.slice(), title(p), 'btn'); el.append(b); return b; }],
      ['.wsbar', (el, S) => { const p = S.segs(location.hash); const b = S.btn(p.slice(), title(p), 'sh-raw'); el.insertBefore(b, el.lastChild); return b; }],
      ['#v3 .v3-dock', (el, S) => { const b = S.btn(() => { const p = S.segs(location.hash); list(p[0], p[1] || 1); }, '', 'sh-raw', 'مشاركة'); b.querySelector('span').className = 'lb'; const nav = el.querySelector('button.nav'); nav ? el.insertBefore(b, nav) : el.append(b); return b; }]
    ]
  };
})();
