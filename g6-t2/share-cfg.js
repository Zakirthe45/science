/* share-cfg.js — ما يُشارَك في «الدانة» وكيف يظهر للطالب (يعمل مع share.js، ويُحمَّل قبل js/app.js) */
(function () {
  'use strict';
  const W = window, D = document, X = () => W.DANA || {};
  const isL = s => /^l([1-9]|1[0-8])$/.test(s || ''), isM = s => /^m[0-5]$/.test(s || '');
  const IN = { lesson: 'رحلة الدرس', games: 'ألعاب الدرس', hw1: 'الواجب الأول', hw2: 'الواجب الثاني', film: 'فيلم الدرس', terms: 'مصطلحات الدرس', summary: 'الملخص المصوّر', sheets: 'ورقة العمل وأوراق المستويات' };
  /* الأقسام العامة التي يراها الطالب: الاسم، ثم ما يقبله بعد الشَّرطة */
  const PG = { home: ['الدانة'], daily: ['تحدي اليوم'], passport: ['جواز السفر'], search: ['البحث'], arena: ['ساحة الألعاب'], summaries: ['معرض الملخصات'], review: ['غرفة المراجعة'], radar: ['رادار الأخطاء'], mock: ['الاختبار التجريبي'], cups: ['المسابقات', 'dome|cup|league'], lab: ['المختبر الافتراضي', '\\w+'], cinema: ['سينما العوالم', 'w[1-5]|l\\d+'], atlas: ['الأطلس', 'dic|fc|mis|sci|cir|prj(?:-w[1-5])?'], world: ['العالم المفتوح'] };
  const allow = p => {
    if (!p.length) return true;
    if (isL(p[0]) || isM(p[0])) { const k = p[1]; if (!k || k === 'hub') return !p[2]; if (/^game-\w+$/.test(k) || k === 'games') return !p[2]; return isL(p[0]) && Object.hasOwn(IN, k) && (k === 'lesson' ? /^\d{0,2}$/.test(p[2] || '') : !p[2]); }
    if (p.length > 1) return false; if (/^w[1-5]$/.test(p[0])) return true;
    const i = p[0].indexOf('-'), k = i < 0 ? p[0] : p[0].slice(0, i), a = i < 0 ? '' : p[0].slice(i + 1); return Object.hasOwn(PG, k) && (!a ? i < 0 : new RegExp('^(?:' + (PG[k][1] || '(?!)') + ')$').test(a));
  };
  const les = id => { for (const w of X().worlds || []) for (const l of w.lessons) if (l.id === id) return l; return null; };
  const mix = id => id === 'm0' ? 'الفصل كله' : 'عالم ' + ((X().worlds || [])[+id[1] - 1] || {}).n;
  const lname = id => { if (isM(id)) return mix(id); const l = les(id); return l ? 'الدرس ' + l.no + ': ' + l.t : ''; };
  const L_ = id => (X().L || {})[id] || {};
  const gname = (id, k) => { const g = (L_(id).G2 || {})[k] || (X().game && X().game(k)); return g ? g.n : 'لعبة'; };
  const hname = (id, k) => { const h = (L_(id).hw || {})[k]; return IN[k] + (h && h.n ? ': ' + h.n : ''); };
  const h1 = () => { const e = D.querySelector('#app .page h1, #app .gamepg h1'); return e ? e.textContent.trim() : ''; };
  const title = p => {
    if (!p.length || p[0] === 'home') return 'الدانة: علوم الصف السادس';
    if (isL(p[0]) || isM(p[0])) { const k = p[1], t = lname(p[0]); return (!k || k === 'hub' ? '' : k.startsWith('game-') ? 'لعبة ' + gname(p[0], k.slice(5)) + '، ' : /^hw/.test(k) ? hname(p[0], k) + '، ' : (k === 'games' ? 'الألعاب' : IN[k]) + '، ') + t; }
    if (/^w\d$/.test(p[0])) return mix('m' + p[0][1]);
    const k = p[0].split('-')[0], n = PG[k][0]; if (p[0] === k) return n;
    if (k === 'cinema') { const a = p[0].slice(7); return 'فيلم ' + (isL(a) ? lname(a) : mix('m' + a[1])); }
    const t = here().join('/') === p.join('/') && h1(); return t && t !== n ? t + '، ' + n : n;
  };
  const here = () => W.SHARE.segs(location.hash);
  /* رقم المحطة كما يراها الطالب (قد يكون المعلم أضاف محطات أو رتّبها في جهازه) */
  const stopNo = id => { const J = X().J; try { return J && J.root.isConnected && X().cur === id ? X().stations.filter(s => s.s).findIndex(s => s.id === J.cur.id) : -1; } catch (e) { return -1; } };
  const groups = id => {
    const at = stopNo(id), g = L_(id).gameOrder || [], n = +id.slice(1), w = (X().worlds || []).find(x => x.lessons.some(l => l.id === id)), lab = ((X().X || {}).labs || []).filter(x => x.l === id);
    return [
      ['الواجبات', [[[id, 'hw1'], hname(id, 'hw1')], [[id, 'hw2'], hname(id, 'hw2')]]],
      ['الألعاب', [[[id, 'games'], 'كل ألعاب الدرس في صفحة واحدة']].concat(g.map(k => [[id, 'game-' + k], gname(id, k)]))],
      ['الدرس', [at > 0 ? [[id, 'lesson', String(at)], 'هذه المحطة من الرحلة'] : null, [[id], 'صفحة الدرس كاملة'], [[id, 'lesson', '0'], 'رحلة الدرس من البداية']].filter(Boolean)],
      ['للمراجعة والتجريب', [[[id, 'film'], IN.film], [[id, 'terms'], IN.terms], [[id, 'summary'], IN.summary], [[id, 'sheets'], IN.sheets]].concat(lab.map(x => [['lab-' + x.k], 'تجربة: ' + x.t]))]
    ];
  };
  const list = async id => { try { await X().loadLesson(id); await X().loadBk(id); if (X().GX) await X().GX.data('labs'); } catch (e) { } W.SHARE.list(lname(id), groups(id)); };
  const word = k => /^game-/.test(k || '') ? 'شارك اللعبة' : /^hw/.test(k || '') ? 'شارك الواجب' : /^lab-/.test(k || '') ? 'شارك التجربة' : 'مشاركة';
  const mk = (S, cls, label) => { const p = here(); return allow(p) ? S.btn(() => { const q = here(); S.open(q, title(q)); }, title(p), 'btn sm sh-raw sh-hd-b ' + (cls || ''), label || word(p[1] || p[0])) : null; };
  const put = (el, b) => { if (b) el.append(b); return b; };
  const corner = (el, b) => { el.classList.add('sh-card'); return b; };
  let jump = null;
  W.SHARE_CFG = {
    id: 'VmPqXnSesaVCu1CW3pQr9W', name: 'الدانة، الصف السادس الابتدائي', accent: '#b3491b',
    priv: 'الرابط يفتح نسخة الطالب. يفتحه الطلاب بعد أن تفتح صفحة نسخة الطالب لهم من زر Share.',
    allow, title, groups, pages: PG,
    toHash: p => '#' + (p.length ? (p[1] === 'lesson' ? p.slice(0, 2) : p).join('/') : 'home'),
    /* نسخة الطالب كلها للطالب، فيتنقل فيها بحرية بعد فتح العنصر */
    hub: () => true,
    onSolo: p => { if (p[1] === 'lesson') { jump = +(p[2] || 0); try { localStorage.setItem('dana6-' + p[0] + '-last', JSON.stringify(jump)); } catch (e) { } } },
    busy: () => !!D.querySelector('#app .sh-hd-b'),
    css: `.sh-card{position:relative}
      #stage .sh-corner{display:inline-flex;width:60px;height:60px!important;min-width:60px;min-height:60px;border-radius:30px!important;padding:0!important;transform:none!important;background:rgba(8,14,30,.72)!important;font-size:27px;top:14px;inset-inline-end:14px}
      .mob #stage .sh-corner{width:92px;height:92px!important;min-width:92px;min-height:92px!important;border-radius:46px!important;font-size:38px}
      .srch .sh-hd-b{flex:none;white-space:nowrap}.mob .srch{flex-wrap:wrap}
      .page>header>.sh-hd-b{margin-inline-start:auto;flex:none}.page>header>.seg~.sh-hd-b{margin-inline-start:0}
      .gamepg>header>.sh-hd-b,.bar>.sh-hd-b{flex:none;white-space:nowrap}
      .mob #stage .sh-hd-b{min-height:92px;font-size:28px}
      .les .sh-corner{inset-inline-end:auto!important;inset-inline-start:14px}`,
    slots: [
      ['.hub .htx', (el, S) => { const id = X().cur; if (!isL(id)) return null; const b = S.btn(() => list(id), lname(id), 'btn sh-raw sh-hd-b', 'شارك أي عنصر من الدرس'), s = el.querySelector('small'); s ? s.before(b) : el.append(b); return b; }],
      ['.home .htx', (el, S) => { const m = here()[0] === 'home' || !here().length; return put(m && el.querySelector('.srch') || el, mk(S, '', m ? 'شارك المنصة' : 'شارك هذا العالم')); }],
      ['.page>header', (el, S) => put(el, mk(S))],
      ['.gamepg>header', (el, S) => put(el, mk(S))],
      ['.wld>header', (el, S) => put(el, mk(S))],
      ['.film .fc', (el, S) => put(el, mk(S, '', 'شارك الفيلم'))],
      ['.journey .bar', (el, S) => { const id = X().cur; if (!isL(id)) return null; const b = S.btn(() => list(id), lname(id), 'sh-raw sh-hd-b', 'مشاركة'); el.querySelector('[data-a=home]').before(b); return b; }],
      ['.glist button:not(.sh-in-b)', (el, S) => { const id = X().cur, k = (X().gameOrder || [])[[...el.parentNode.children].indexOf(el)]; return !k ? null : corner(el, S.btn(() => S.open([id, 'game-' + k], title([id, 'game-' + k])), gname(id, k), 'sh-corner sh-raw', '')); }],
      ['.les button:not(.sh-in-b)', (el, S) => { const w = (X().worlds || []).find(x => x.id === here()[0]), l = w && w.lessons[[...el.parentNode.children].indexOf(el)]; return !l ? null : corner(el, S.btn(() => list(l.id), lname(l.id), 'sh-corner sh-raw', '')); }]
    ]
  };
  /* رابط محطة بعينها يصل والصفحة مفتوحة: نبدأ من تلك المحطة لا من الأولى */
  addEventListener('DOMContentLoaded', () => { const d = X(), go = d.route; if (!go) return; d.route = (r, a) => { if (/^l\d+\/lesson$/.test(r) && a === undefined && jump != null) { a = jump; } jump = null; return go(r, a); }; });
})();
