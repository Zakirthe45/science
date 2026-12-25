/* share-cfg.js — ما يُشارَك في هذه المنصة وكيف يظهر للطالب (يعمل مع share.js، ويُحمَّل قبل محرك المنصة) */
(function () {
  'use strict';
  const ARN = [["race", "سباق المعرفة"], ["runner", "عدّاء المعرفة"], ["shot", "الرمية الصحيحة"], ["shooter", "صائد الإجابات"], ["maze", "متاهة العلوم"], ["tower", "برج المعرفة"], ["million", "مليونير العلوم"], ["sinjeem", "سين جيم"], ["match", "المطابقة الكهربائية"], ["dragdrop", "السحب والإفلات"], ["sort", "المصنّف العلمي"], ["sequence", "سيد الترتيب"], ["mistake", "اكتشف الخطأ"], ["memory", "ذاكرة العلوم"], ["detective", "المحقق العلمي"], ["box", "افتح الصندوق"], ["secret", "الكلمة السرية"], ["picture", "تحدي الصورة"], ["figure", "أكمل الشكل"], ["time", "تحدي الزمن"], ["explorer", "المستكشف العلمي"], ["battle", "معركة الفرق"]];
  const P = {
    id: '8Wbd8rjKnfCGTEeZtndY3E', name: 'كوكب العلوم، الصف الأول الإعدادي', accent: '#1d6796', gmOf: true,
    student: () => { W.STUDENT = 1; },
    lab: id => LABS.filter(l => l.les === id),
    pages: { w1: [], w2: [], w3: [], w4: [], w5: [], arcade: ['ساحة الألعاب', '\\d(?:/\\w+)?'], lab: ['المختبر', 'book(?:/\\d+)?|\\w+'], films: ['سينما العوالم', 'L\\d\\d'], dict: ['القاموس المصوّر'], museum: ['المتحف ثلاثي الأبعاد', '\\d+'], scale: ['سلّم الأحجام'], race: ['سباق السؤال', 'L\\d\\d|w\\d'], slides: ['الدروس التفاعلية'], hall: ['قاعة العلماء'], stem: ['مشاريع العوالم', '\\d+'], open: ['أرخبيل العوالم'], quiz: ['سين جيم والبطولات', 'dome|cup|league'], daily: ['تحدي اليوم'], rev: ['غرفة المراجعة', '[cmwxs](?:/\\d)?'], cards: ['بطاقات المراجعة', '\\d'], mis: ['كاشف المفاهيم', '\\d'], gallery: ['معرض الملخصات'], pass: ['جواز السفر'] },
    cards: '.lcards a,.fcards a,.gms a', rows: '.stations a,.pcards a,.rtools a',
    /* ألعاب «مركز الألعاب» وواجباه: روابطها المستقلة كما هي */
    arena: id => [['=t-arena-lesson-' + id, 'مركز الألعاب: صفحة ألعاب الدرس']].concat(ARN.map(([k, n]) => ['=arena-g-' + k + '-' + id, 'مركز الألعاب: ' + n])),
    more: C => { addEventListener('hashchange', e => { if (/^#(?!s-|\/)[a-z]/.test(location.hash)) { e.stopImmediatePropagation(); location.replace('tools.tch.html' + location.hash); } });  const t = C.title; C.title = p => /^w\d$/.test(p[0]) ? CUR.worlds[p[0][1] - 1].t : p[0] === 'arcade' && p[2] ? gmOf({ w: { id: +p[1] || 1 } }, { orders: {} }, p[2])[0] + '، ' + (+p[1] ? CUR.worlds[p[1] - 1].t : 'كل دروس الفصل') : t(p); }
  };
  const D = document, W = window, isL = s => /^L\d\d$/.test(s || ''), own = Object.hasOwn;
  /* صفحات الدرس التي يراها الطالب */
  const IN = Object.assign({ go: 'شرح الدرس', games: 'ألعاب الدرس', play: 'لعبة', sum: 'الملخص المصوّر', sheet: 'ورقة العمل', words: 'المصطلحات' }, P.work ? { work: 'الواجب' } : { hw: 'الواجب' }, P.IN);
  const reArg = r => new RegExp('^(?:' + r + ')?$');
  const allow = p => {
    if (!p.length) return true;
    if (isL(p[0])) { const k = p[1]; return !k || (own(IN, k) && (k === 'go' ? /^\d*$/.test(p[2] || '') : k === 'play' ? /^\w+$/.test(p[2] || '') : k === 'hw' ? /^[ab]$/.test(p[2] || '') : !p[2])); }
    return own(P.pages, p[0]) && reArg(P.pages[p[0]][1] || '').test(p.slice(1).join('/'));
  };
  const lname = id => { const m = meta(id); return m ? 'الدرس ' + m.code + ': ' + m.t : ''; };
  const gname = (id, k) => { try { return P.gmOf ? gmOf(id ? meta(id) : { w: CUR.worlds[0] }, LES[id] || { orders: {} }, k)[0] : GM[k][0]; } catch (e) { return 'لعبة'; } };
  const hname = (id, k) => { const o = k === 'b' ? 'الواجب الثاني' : 'الواجب الأول', t = (((LES[id] || {}).hw || {})[k] || {}).t; return t ? o + ': ' + t : o; };
  const h1 = () => { const e = D.querySelector('#app h1'); return e ? e.textContent.trim() : ''; };
  const title = p => {
    if (!p.length) return P.name;
    if (isL(p[0])) { const t = lname(p[0]), k = p[1]; return (k === 'play' ? gname(p[0], p[2]) + '، ' : k === 'hw' ? hname(p[0], p[2]) + '، ' : k ? IN[k] + '، ' : '') + t; }
    const n = P.pages[p[0]][0]; if (p.length < 2) return n;
    if (isL(p[1])) return n + '، ' + lname(p[1]);
    const t = W.SHARE.segs(location.hash).join('/') === p.join('/') && h1();
    return t && t !== n ? t + '، ' + n : n;
  };
  /* رقم المحطة في نسخة الطالب (قد يكون المعلم أضاف محطات أو رتّبها في جهازه) */
  const TY = ['cover', 'sim', 'explain', 'sort', 'light', 'parts', 'pairs', 'data', 'order', 'case', 'vote', 'compare', 'calc', 'fix', 'close', 'move', 'act', 'mission', 'disc'];
  const stopNo = () => { try { return J ? J.d.stops.filter(s => TY.includes(s.ty)).findIndex(s => s.id === J.s.id) : -1; } catch (e) { return -1; } };
  const groups = id => {
    const at = stopNo(), d = LES[id], gm = P.gmOf ? Object.keys(GM) : d ? gamesOf(d) : [], lab = P.lab && P.lab(id) || [];
    return [
      ['الواجبات', P.work ? [[[id, 'work'], 'الواجب']] : [[[id, 'hw', 'a'], hname(id, 'a')], [[id, 'hw', 'b'], hname(id, 'b')]]],
      ['الألعاب', [[[id, 'games'], 'كل ألعاب الدرس في صفحة واحدة']].concat(gm.map(k => [[id, 'play', k], gname(id, k)]), P.arena ? P.arena(id) : [])],
      ['الدرس', [at > 0 ? [[id, 'go', String(at)], 'هذه المحطة من الشرح'] : null, [[id], 'صفحة الدرس كاملة'], [[id, 'go', '0'], 'الشرح من البداية']].filter(Boolean)],
      ['للمراجعة والتجريب', [[[id, 'sum'], IN.sum], [[id, 'sheet'], IN.sheet], [[id, 'words'], IN.words]].concat(P.pages.films ? [[['films', id], 'فيلم الدرس']] : [], lab.map(l => [['lab', l.id], 'تجربة: ' + l.t]))]
    ];
  };
  const list = async id => { if (!P.gmOf && !LES[id]) try { await lite(id); } catch (e) { } W.SHARE.list(lname(id), groups(id)); };
  const labelOf = el => { const b = el.querySelector('b'); return (b || el).textContent.trim(); };
  const here = () => W.SHARE.segs(location.hash);
  const card = (el, S, cls) => { const p = S.segs(el.getAttribute('href')); if (!/^#\//.test(el.getAttribute('href') || '') || !allow(p)) return null; el.classList.add('sh-card'); return p.length === 1 && isL(p[0]) ? S.btn(() => list(p[0]), lname(p[0]), 'sh-corner sh-raw ' + (cls || ''), '') : S.btn(() => S.open(p, isL(p[0]) || isL(p[1]) ? title(p) : labelOf(el) + '، ' + P.pages[p[0]][0]), labelOf(el), 'sh-corner sh-raw ' + (cls || ''), ''); };
  const word = p => (isL(p[0]) ? p[1] : p[0] === 'arcade' && p[2] ? 'play' : p[0]);
  const NAME = { play: 'شارك اللعبة', race: 'شارك اللعبة', hw: 'شارك الواجب', work: 'شارك الواجب', lab: 'شارك التجربة', films: 'شارك الفيلم' };
  const head = (el, S) => { const p = here(); if (!allow(p)) return null; const b = S.btn(() => { const q = here(); S.open(q, title(q)); }, title(p), 'b sm sh-raw sh-hd-b noprint', (p[0] === 'lab' || p[0] === 'films' || p[0] === 'race') && !p[1] ? 'مشاركة' : NAME[word(p)] || 'مشاركة'); el.append(b); return b; };
  W.SHARE_CFG = {
    id: P.id, name: P.name, accent: P.accent, priv: P.priv, allow, title, groups, pages: P.pages,
    onSolo: () => { if (P.student) P.student(); W.ED = 'student'; },
    stale: () => W.ED === 'teacher',
    hub: p => !p.length || /^w\d$/.test(p[0]) || p[0] === 'arcade' || p[0] === 'gallery' || p[0] === 'posters' || p[0] === 'kit',
    same: (a, b) => a[0] === b[0] || (isL(a[0]) && b[1] === a[0]) || (isL(b[0]) && a[1] === b[0]),
    busy: () => !!D.querySelector('.sh-hd-b,#app.gm,#app.play,#app.film,#app.ow,#app .sh-hub'),
    hide: P.hide, tidy: P.tidy,
    css: `.sh-card{position:relative}.sh-corner.sh-mid{top:50%;transform:translateY(-50%)}.sh-corner{min-width:44px;min-height:44px;padding:0}.sh-corner.sh-mid{min-height:0;height:min(100% - 4px,44px);border-radius:22px}.sh-card:has(>.sh-mid){padding-inline-end:56px!important}.sh-hd-b{justify-self:start;align-self:center;width:max-content}
      .sh-solo .sh-hub{display:none}.sh-go{border:0;font-family:inherit;color:inherit;cursor:pointer;z-index:5}` + (P.css || ''),
    slots: [
      [P.cards, (el, S) => card(el, S)],
      [P.rows, (el, S) => card(el, S, 'sh-mid')],
      ['#app.stat .links', (el, S) => { const id = here()[0]; if (!isL(id)) return null; const b = S.btn(() => list(id), lname(id), 'b sm sh-raw', 'شارك أي عنصر من الدرس'), w = D.createElement('p'); w.className = 'acts sh-hub'; w.append(b); el.before(w); return b; }],
      ['#app > header.gh, #app > header.ph, #app .labp > header.gh, #app header.ph, #app .owtop', head],
      ['#app .leave:not(.sh-go)', (el, S) => {
        const p = here(); if (!allow(p)) return null;
        const b = isL(p[0]) ? S.btn(() => list(p[0]), lname(p[0]), 'sh-raw leave sh-go noprint', 'مشاركة') : S.btn(() => { const q = here(); S.open(q, title(q)); }, title(p), 'sh-raw leave sh-go noprint', NAME[p[0]] || 'مشاركة');
        /* بجانب زر الخروج مباشرة، بنفس شكله ومقاسه */
        const put = () => { if (!b.isConnected) return; const c = getComputedStyle(el); Object.assign(b.style, { position: c.position, inset: 'auto', top: el.offsetTop + 'px', left: el.offsetLeft + el.offsetWidth + 8 + 'px', height: el.offsetHeight + 'px' }); };
        el.after(b); put(); new ResizeObserver(put).observe(el); addEventListener('resize', put); return b;
      }]
    ].filter(x => x[0])
  };
  if (P.more) P.more(W.SHARE_CFG);
})();
