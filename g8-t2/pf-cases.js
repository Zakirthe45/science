/* =====================================================
   pf-cases.js — «ملفات التحقيق العلمي» — المسار #/cases و #/cases/<id>
   مكتب القضايا ← غرفة التحقيق (حقيبة الأدلة + عدسة فحص + تثبيت الأدلة + لوحة الفرضيات والاستبعاد بخطوط ضوئية)
   ← قرار الحسم العلمي (ختم + شرح + تقرير قابل للطباعة + XP + وسام المحقق العلمي)
   التخزين: sci_cases_v1
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF, S = W.SCI, X = W.XS;
  if (!PF || !X || !W.CASES) return;
  const el = X.el, AR = X.AR, db = X.db('sci_cases_v1');
  const C = () => W.CASES;
  const stOf = id => (db.get({ cases: {} }).cases[id]) || { pinned: [], elim: {}, solved: false };
  const save = (id, v) => db.up(s => { s.cases = s.cases || {}; s.cases[id] = v; return s; }, { cases: {} });
  const status = c => { const s = stOf(c.id); if (s.solved) return ['solved', 'تم الإغلاق ✓']; if (s.pinned.length || Object.keys(s.elim).length) return ['work', 'قيد التحقيق']; return ['open', 'مفتوحة']; };
  const prog = c => { const s = stOf(c.id), f = c.hyp.filter(h => !h.ok).length; if (s.solved) return 100; return Math.round((Object.keys(s.elim).length / (f + 1)) * 90); };

  PF.routes.cases = ([id]) => { if (id) { const c = C().find(x => x.id === id); if (c) return room(c); } lobby(); };

  /* ======================= مكتب القضايا ======================= */
  const RANKS = [[0, 'محقق متدرّب', 'افتح أول ملف وابدأ الفحص.'], [1, 'محقق ميداني', 'أغلقت أول قضية — واصل.'], [3, 'مفتش علمي', 'تقرأ الأدلة كالمحترفين.'], [5, 'كبير المحققين العلميين', 'أغلقت كل الملفات. أحسنت!']];
  const deskArt = () => X.svg(600, 440, `<defs>
      <radialGradient id="csl" cx=".55" cy=".42" r=".5"><stop offset="0" stop-color="#fde68a" stop-opacity=".55"/><stop offset=".45" stop-color="#f59e0b" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
      <linearGradient id="csm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3dfb1"/><stop offset="1" stop-color="#d9b97a"/></linearGradient>
      <linearGradient id="csm2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6cd94"/><stop offset="1" stop-color="#c9a464"/></linearGradient>
      <radialGradient id="csg2" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#e0f2fe" stop-opacity=".75"/><stop offset=".35" stop-color="#7dd3fc" stop-opacity=".18"/><stop offset="1" stop-color="#0c4a6e" stop-opacity=".35"/></radialGradient>
      <filter id="css" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="14" stdDeviation="12" flood-color="#000" flood-opacity=".55"/></filter>
      <filter id="csn"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .4 0 0 0 0 .28 0 0 0 0 .1 0 0 0 .25 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    </defs>
    <rect width="600" height="440" fill="url(#csl)"/>
    <g filter="url(#css)" transform="rotate(-9 230 250)"><path d="M70 130h110l16 18h214v230H70z" fill="url(#csm2)"/><path d="M70 130h110l16 18h214v230H70z" fill="#000" filter="url(#csn)"/></g>
    <g filter="url(#css)" transform="rotate(5 300 260)"><path d="M120 110h120l18 20h230v240H120z" fill="url(#csm)"/><path d="M120 110h120l18 20h230v240H120z" filter="url(#csn)"/>
      ${[0, 1, 2, 3, 4].map(i => `<rect x="${210 + (i % 2) * 40}" y="${206 + i * 22}" width="${220 - (i % 2) * 40}" height="7" rx="3" fill="#8a6a3a" opacity=".35"/>`).join('')}
      <g transform="rotate(-14 230 310)"><rect x="150" y="282" width="170" height="54" rx="6" fill="none" stroke="#b91c1c" stroke-width="5"/><rect x="157" y="289" width="156" height="40" rx="3" fill="none" stroke="#b91c1c" stroke-width="2"/><text x="235" y="318" text-anchor="middle" font-size="24" font-weight="900" fill="#b91c1c" font-family="Alexandria,Readex Pro,Tahoma" direction="rtl">سري للغاية</text></g></g>
    <g filter="url(#css)" transform="rotate(-6 455 120)"><rect x="390" y="40" width="150" height="170" fill="#fafaf9"/><rect x="402" y="52" width="126" height="118" fill="#0b1220"/>
      ${Array.from({ length: 7 }, (_, i) => `<line x1="${402 + i * 21}" y1="52" x2="${402 + i * 21}" y2="170" stroke="#1e293b"/>`).join('')}<path d="M406 120 q10-48 20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="#22d3ee" stroke-width="3"/><path d="M406 140 q10-22 20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="#a78bfa" stroke-width="2" opacity=".8"/>
      <circle cx="465" cy="40" r="8" fill="#dc2626"/><circle cx="462" cy="37" r="3" fill="#fca5a5"/></g>
    <g filter="url(#css)" transform="rotate(8 120 90)"><rect x="40" y="30" width="130" height="150" fill="#fafaf9"/><rect x="50" y="40" width="110" height="104" fill="#e2e8f0"/>
      <g transform="translate(64 50) scale(3.4)" fill="none" stroke="#475569" stroke-width=".9" stroke-linecap="round">${'<path d="M6.5 7.5A7 7 0 0 1 19 12v1.5M5 11v2a7 7 0 0 0 2.2 5.1M9 12a3 3 0 0 1 6 0v1.5c0 2.5.6 4.4 1.6 6M12 12v2c0 3 1 5.2 2.5 7M8.5 4.2A9 9 0 0 1 21 9"/>'}</g>
      <circle cx="105" cy="30" r="8" fill="#dc2626"/><circle cx="102" cy="27" r="3" fill="#fca5a5"/></g>
    <path d="M105 30 C 220 70, 330 20, 465 40" fill="none" stroke="#dc2626" stroke-width="2.4" opacity=".9"/>
    <path d="M465 40 C 520 160, 470 250, 420 300" fill="none" stroke="#dc2626" stroke-width="2.4" opacity=".9"/>
    <g filter="url(#css)" transform="rotate(-28 400 330)"><rect x="380" y="372" width="36" height="120" rx="12" fill="#3f2a14"/><rect x="384" y="372" width="10" height="120" rx="5" fill="#6b4423"/><rect x="372" y="358" width="52" height="24" rx="6" fill="#a3a3a3"/>
      <circle cx="398" cy="290" r="86" fill="url(#csg2)" stroke="#d4d4d8" stroke-width="13"/><circle cx="398" cy="290" r="86" fill="none" stroke="#71717a" stroke-width="2"/><path d="M350 250 a62 62 0 0 1 40 -32" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none" opacity=".7"/></g>`, 'cs-desk');
  function lobby() {
    const solved = C().filter(c => stOf(c.id).solved).length;
    const all = Math.round(C().reduce((a, c) => a + prog(c), 0) / C().length);
    const rk = RANKS.filter(r => solved >= r[0]).pop();
    const hero = el('section', { class: 'cs-hero xs-rv' },
      el('div', { class: 'cs-hcopy' },
        el('span', { class: 'cs-badge' }, X.icn('shield'), 'مكتب كبير المحققين العلميين'),
        el('h1', { class: 'cs-title' }, el('span', null, 'ملفات'), el('b', null, 'التحقيق العلمي')),
        el('p', { class: 'cs-lead' }, 'خمس قضايا غامضة — قضية لكل وحدة. افحص الأدلة بالعدسة، وثبّتها على لوحة التحقيق، واستبعد كل فرضية بالدليل الذي ينقضها، ثم أصدر قرار الحسم العلمي.'),
        el('div', { class: 'cs-steps' }, [['search', 'افحص الأدلة'], ['pin', 'ثبّت المهم'], ['cut', 'استبعد الخطأ'], ['scale', 'أصدر الحكم']].map(([ic, t], i) => el('div', null, el('i', null, AR(i + 1)), X.icn(ic), el('span', null, t))))),
      el('div', { class: 'cs-art', html: deskArt() }));
    const rank = el('section', { class: 'cs-rank xs-rv' },
      el('div', { class: 'cs-rbadge', html: X.svg(120, 140, `<defs><linearGradient id="csb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fde68a"/><stop offset="1" stop-color="#b45309"/></linearGradient></defs><path d="M60 6 110 24v40c0 34-22 58-50 70C32 122 10 98 10 64V24z" fill="url(#csb)" stroke="#78350f" stroke-width="3"/><path d="M60 18 98 32v32c0 27-17 46-38 56-21-10-38-29-38-56V32z" fill="none" stroke="#fff7ed" stroke-opacity=".6" stroke-width="2"/><text x="60" y="84" text-anchor="middle" font-size="44" font-weight="900" fill="#78350f" font-family="Alexandria,Readex Pro,Tahoma">${AR(solved)}</text>`) }),
      el('div', { class: 'cs-rtext' }, el('small', null, 'رتبتك الحالية'), el('b', null, rk[1]), el('span', null, rk[2]), el('div', { class: 'cs-bar' }, el('i', { style: 'width:' + all + '%' })), el('small', null, 'التقدم العام ' + AR(all) + '٪ • ' + AR(solved) + ' من ' + AR(C().length) + ' ملفات مغلقة')),
      el('div', { class: 'cs-slots' }, C().map(c => el('span', { class: stOf(c.id).solved ? 'on' : '', style: '--cc:' + c.color, title: c.title }, AR(c.no)))));
    const files = el('section', { class: 'cs-grid' }, C().map(c => { const [k, lab] = status(c), u = X.UNITS.find(x => x[0] === c.u), ev = c.ev.find(e => /<svg/.test(e.svg)) || c.ev[0];
      return el('a', { class: 'cs-folder xs-rv xs-tilt st-' + k, href: '#/cases/' + c.id, style: '--cc:' + c.color, onclick: () => X.snd.flip(), 'aria-label': 'ملف رقم ' + c.no + ': ' + c.title },
        el('span', { class: 'cs-ftab' }, 'ملف ' + AR('0' + c.no.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)))),
        el('div', { class: 'cs-paper' },
          el('div', { class: 'cs-clip', html: X.svg(30, 70, '<path d="M10 62V14a6 6 0 0 1 12 0v40a3 3 0 0 1-6 0V18" fill="none" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/>') }),
          el('figure', { class: 'cs-polar' }, el('div', { class: 'cs-thumb', html: ev.svg }), el('figcaption', null, ev.t)),
          el('span', { class: 'cs-unit' }, 'الوحدة ' + AR(c.u.slice(1)) + ' • ' + u[1]),
          el('h3', null, c.title),
          el('div', { class: 'cs-meta' }, el('span', { class: 'cs-diff', title: 'الصعوبة' }, [1, 2, 3].map(i => el('i', { class: i <= c.diff ? 'on' : '', html: X.ic('search') }))), el('span', null, AR(c.ev.length) + ' أدلة'), el('span', null, AR(c.hyp.length) + ' فرضيات')),
          el('div', { class: 'cs-bar sm' }, el('i', { style: 'width:' + prog(c) + '%' })),
          el('div', { class: 'cs-ffoot' }, el('span', { class: 'cs-status' }, lab), el('span', { class: 'cs-open' }, k === 'open' ? 'افتح الملف ←' : k === 'work' ? 'تابع التحقيق ←' : 'راجع الملف ←')),
          el('div', { class: 'cs-secret' }, 'سري'), k === 'solved' ? el('div', { class: 'cs-stamp' }, 'تم الإغلاق ✓') : null)); }));
    PF.page('ملفات التحقيق العلمي', el('div', { class: 'xs xs-cases' }, hero, rank, el('h2', { class: 'cs-sech xs-rv' }, 'الملفات المفتوحة على مكتبك'), files));
    const root = D.querySelector('.xs-cases'); X.reveal(root); X.tilt(root);
  }

  /* ======================= غرفة التحقيق ======================= */
  function room(c) {
    const s = stOf(c.id);
    const bag = el('section', { class: 'cs-bag' });
    const board = el('section', { class: 'cs-board' });
    const lines = el('div', { class: 'cs-lines', html: '<svg></svg>' });
    const work = el('div', { class: 'cs-work' }, bag, board, lines);
    const u = X.UNITS.find(x => x[0] === c.u);
    const head = el('header', { class: 'cs-rhead xs-rv' },
      el('div', { class: 'cs-rtop' }, el('a', { class: 'cs-back', href: '#/cases', html: X.ic('folder') + '<span>مكتب القضايا</span>' }), el('span', { class: 'cs-rno' }, 'ملف رقم ' + c.no), el('span', { class: 'cs-runit' }, 'الوحدة ' + AR(c.u.slice(1)) + ' • ' + u[1]),
        el('button', { type: 'button', class: 'cs-reset', onclick: () => { if (confirm('ستُمسح خطوات التحقيق في هذه القضية فقط. متابعة؟')) { save(c.id, { pinned: [], elim: {}, solved: false }); room(c); } }, html: X.ic('history') + '<span>إعادة فتح الملف</span>' })),
      el('h1', { class: 'cs-rtitle' }, c.title),
      el('div', { class: 'cs-brief' }, el('span', { class: 'cs-blab' }, X.icn('book'), 'نص البلاغ'), el('p', null, c.brief), el('div', { class: 'cs-secret' }, 'سري')));
    PF.page(c.title, el('div', { class: 'xs xs-cases cs-roomv' }, head, work));
    const root = D.querySelector('.xs-cases'); X.reveal(root);
    root.style.setProperty('--cc', c.color);
    paintBag(); paintBoard();
    function paintBag() {
      bag.replaceChildren(el('div', { class: 'cs-sh' }, X.icn('folder'), el('h2', null, 'حقيبة الأدلة'), el('small', null, AR(s.pinned.length) + ' / ' + AR(c.ev.length) + ' مثبّتة')), el('p', { class: 'cs-shp' }, 'افتح كل دليل وافحصه بالعدسة، ثم ثبّته على لوحة التحقيق.'),
        ...c.ev.map((e, i) => { const pin = s.pinned.includes(e.id);
          return el('article', { class: 'cs-ev' + (pin ? ' pinned' : ''), 'data-ev': e.id, style: '--r:' + ((i % 2 ? 1 : -1) * (.4 + (i % 3) * .3)) + 'deg' },
            el('div', { class: 'cs-evthumb', html: e.svg }), el('span', { class: 'cs-evno' }, 'دليل #' + AR(i + 1)),
            el('div', { class: 'cs-evt' }, el('small', null, e.k), el('b', null, e.t)),
            el('div', { class: 'cs-evacts' }, X.btn('🔍 افحص', () => inspect(e), 'cs-insb'), X.btn(pin ? '📌 مثبّت' : '📍 ثبّت', () => { if (pin) s.pinned = s.pinned.filter(x => x !== e.id); else { s.pinned.push(e.id); X.snd.pin(); } save(c.id, s); paintBag(); paintBoard(); }, pin ? 'on cs-pinb' : 'cs-pinb'))); }));
    }
    function paintBoard() {
      const falseH = c.hyp.filter(h => !h.ok), done = falseH.every(h => s.elim[h.id]);
      const pinned = el('div', { class: 'cs-pins' }, s.pinned.length ? s.pinned.map((id, i) => { const e = c.ev.find(x => x.id === id); return el('span', { class: 'cs-pin', 'data-pin': id, style: '--r:' + ((i % 2 ? 1.5 : -1.5)) + 'deg' }, e.t); }) : el('span', { class: 'cs-empty' }, 'لم تثبّت أي دليل بعد — ابدأ من حقيبة الأدلة.'));
      const left = falseH.filter(h => !s.elim[h.id]).length;
      board.replaceChildren(el('div', { class: 'cs-sh' }, X.icn('pin'), el('h2', null, 'لوحة التحقيق'), el('small', null, 'مستبعدة ' + AR(falseH.length - left) + ' من ' + AR(falseH.length))), el('div', { class: 'cs-pinbox' }, el('b', null, 'الأدلة المثبّتة'), pinned),
        el('div', { class: 'cs-hyps' }, X.shuffleOnce(c).map((h, i) => { const e = s.elim[h.id];
          return el('article', { class: 'cs-hyp' + (e ? ' out' : '') + (h.ok && done ? ' last' : ''), 'data-h': h.id, style: '--r:' + ((i % 2 ? .8 : -.8)) + 'deg' }, el('span', { class: 'cs-tack' }), el('small', { class: 'cs-hno' }, 'فرضية ' + 'أبجدهوز'[i]), el('p', null, h.t),
            e ? el('span', { class: 'cs-why' }, '✖ استُبعدت بالدليل: ' + c.ev.find(x => x.id === e).t) : h.ok && done ? el('span', { class: 'cs-why ok' }, '✔ الفرضية الباقية بعد الاستبعاد') : X.btn('استبعد بدليل', () => eliminate(h), 'cs-elb'),
            e ? el('span', { class: 'cs-xst' }, 'مستبعدة') : null); })),
        done ? el('div', { class: 'cs-final' }, s.solved ? solvedBox() : X.btn('⚖️ إلى قرار الحسم العلمي', () => verdict(), 'gold big')) : el('p', { class: 'cs-hint' }, X.icn('trap'), 'استبعد ' + AR(left) + ' فرضيات أخرى لتفتح قرار الحسم.'));
      requestAnimationFrame(drawLines);
    }
    function eliminate(h) {
      if (!s.pinned.length) { S.toast && S.toast('ثبّت دليلًا أولًا من حقيبة الأدلة'); X.snd.bad(); return; }
      const m = X.modal('اختر الدليل الذي ينقض: «' + h.t + '»', el('div', { class: 'cs-choose' }, s.pinned.map(id => { const e = c.ev.find(x => x.id === id);
        return X.btn(e.ic + ' ' + e.t, () => { if (h.ok) { X.snd.bad(); fb.textContent = '🤔 هذه الفرضية تتفق مع الأدلة؛ لا يوجد دليل ينقضها. ربما هي الحل!'; return; }
          if ((h.ref || []).includes(id)) { s.elim[h.id] = id; save(c.id, s); X.snd.ok(); m.close(); paintBoard(); }
          else { X.snd.bad(); fb.textContent = '❌ هذا الدليل لا ينقض الفرضية مباشرة. اقرأ ملاحظة الفحص لكل دليل وابحث عن الدليل المناقض.'; } }); }), el('p', { class: 'cs-fb' })));
      const fb = m.box.querySelector('.cs-fb');
    }
    function drawLines() {
      const svg = lines.querySelector('svg'); if (!svg) return; const R = work.getBoundingClientRect(); svg.setAttribute('viewBox', `0 0 ${R.width} ${R.height}`); svg.setAttribute('width', R.width); svg.setAttribute('height', R.height);
      let out = '';
      Object.entries(s.elim).forEach(([hid, eid], i) => { const a = bag.querySelector(`[data-ev="${eid}"]`), b = board.querySelector(`[data-h="${hid}"]`); if (!a || !b) return; const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
        const narrow = innerWidth < 900; const x1 = (narrow ? ra.left + ra.width / 2 : ra.left) - R.left, y1 = (narrow ? ra.bottom : ra.top + ra.height / 2) - R.top, x2 = (narrow ? rb.left + rb.width / 2 : rb.right) - R.left, y2 = (narrow ? rb.top : rb.top + rb.height / 2) - R.top;
        const mx = (x1 + x2) / 2; out += `<path d="M${x1} ${y1} C${mx} ${y1 + 40} ${mx} ${y2 + 40} ${x2} ${y2}" class="cs-beam" style="animation-delay:${i * .15}s"/><circle cx="${x1}" cy="${y1}" r="5" class="cs-node"/><circle cx="${x2}" cy="${y2}" r="5" class="cs-node"/>`; });
      svg.innerHTML = `<defs><filter id="csg"><feGaussianBlur stdDeviation="3"/></filter></defs>` + out;
    }
    const onR = () => { if (!work.isConnected) return removeEventListener('resize', onR); drawLines(); }; addEventListener('resize', onR);
    function verdict() {
      const v = c.verdict, idx = X.shuffle(v.opts.map((_, i) => i));
      const fb = el('p', { class: 'cs-fb' });
      const m = X.modal('⚖️ قرار الحسم العلمي', el('div', { class: 'cs-verd' }, el('p', null, v.q), idx.map(i => X.btn(v.opts[i], () => { if (i === v.a) { s.solved = true; s.date = PF.today(); save(c.id, s); m.close(); X.snd.stamp(); setTimeout(() => X.snd.fanfare(), 350); X.xp(60, 'detective', 'المحقق العلمي'); S.confetti && S.confetti(160); stamp(); } else { X.snd.bad(); fb.textContent = '❌ هذا التفسير لا يفسّر كل الأدلة. راجع الأدلة المثبّتة وأعد المحاولة.'; } }, 'cs-vopt')), fb), { cls: 'wide' });
    }
    function stamp() { const st = el('div', { class: 'cs-bigstamp', role: 'status' }, el('span', null, 'تم حل القضية'), el('small', null, 'ملف رقم ' + c.no)); (D.fullscreenElement || D.body).append(st); setTimeout(() => { st.remove(); paintBoard(); board.querySelector('.cs-final') && board.querySelector('.cs-final').scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 2300); }
    function solvedBox() { return el('div', { class: 'cs-solved' }, el('div', { class: 'cs-stamp in' }, 'تم الإغلاق ✓'), el('h3', null, '🔬 التفسير العلمي'), el('p', null, c.verdict.opts[c.verdict.a]), el('p', null, c.verdict.why), el('p', { class: 'xs-muted' }, c.verdict.fix),
      el('div', { class: 'xs-acts' }, X.btn('🖨️ تقرير الحسم العلمي', () => report(c), 'gold'), el('div', { class: 'xs-chips' }, c.lessons.map(l => el('a', { class: 'xs-chip', href: '#/' + l + '/1' }, '📘 ' + (PF.info(l) || {}).title))))); }
    function inspect(e) {
      const view = el('div', { class: 'cs-view', html: e.svg });
      const lens = el('div', { class: 'cs-lens', 'aria-hidden': 'true' }), inner = el('div', { class: 'cs-lensin', html: e.svg }); lens.append(inner);
      const wrap = el('div', { class: 'cs-viewwrap' }, view, lens);
      const lensOn = el('button', { type: 'button', class: 'xs-btn on' }, '🔍 العدسة مفعّلة');
      let useLens = true; lensOn.onclick = () => { useLens = !useLens; lensOn.classList.toggle('on', useLens); lensOn.textContent = useLens ? '🔍 العدسة مفعّلة' : '🔍 تفعيل العدسة'; lens.style.display = 'none'; };
      const move = ev => { if (!useLens) return; const r = wrap.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top; if (x < 0 || y < 0 || x > r.width || y > r.height) { lens.style.display = 'none'; return; }
        const Z = 2.6, L = 170; lens.style.display = 'block'; lens.style.left = (x - L / 2) + 'px'; lens.style.top = (y - L / 2) + 'px'; inner.style.width = r.width + 'px'; inner.style.height = r.height + 'px'; inner.style.transform = `translate(${L / 2 - x * Z}px, ${L / 2 - y * Z}px) scale(${Z})`; };
      wrap.addEventListener('pointermove', move); wrap.addEventListener('pointerdown', move); wrap.addEventListener('pointerleave', () => lens.style.display = 'none');
      const pin = s.pinned.includes(e.id);
      X.modal(e.ic + ' ' + e.t, el('div', { class: 'cs-insp' }, wrap, el('div', { class: 'cs-note' }, el('b', null, '📝 ملاحظة المحقق بعد الفحص'), el('p', null, e.note)),
        el('div', { class: 'xs-acts' }, lensOn, pin ? el('span', { class: 'xs-chip on' }, '📌 مثبّت على اللوحة') : X.btn('📍 ثبّت الدليل على لوحة الاستنتاج', () => { s.pinned.push(e.id); save(c.id, s); X.snd.pin(); paintBag(); paintBoard(); D.querySelector('.xs-mov') && D.querySelector('.xs-mov').remove(); }, 'pri'))), { cls: 'wide' });
      X.snd.flip(); S.arabize && S.arabize(D.querySelector('.cs-note'));
    }
  }
  X.shuffleOnce = c => { if (!c._ord) c._ord = X.shuffle(c.hyp); return c._ord; };
  function report(c) {
    const s = stOf(c.id), who = (W.GM && W.GM.who && W.GM.who()) || null;
    X.print('تقرير الحسم العلمي — ملف رقم ' + c.no, el('div', { class: 'xp-card' },
      el('p', null, 'المحقق: ', el('b', null, who ? who.name : '................................'), '   الشعبة: ', el('b', null, who ? who.sec : '........'), '   تاريخ الإغلاق: ', el('b', null, AR(s.date || PF.today()))),
      el('h2', null, c.title), el('p', null, el('b', null, 'ملخص البلاغ: '), c.brief),
      el('h3', null, 'الأدلة المفحوصة'), el('ul', null, c.ev.map(e => el('li', null, el('b', null, e.t + ': '), e.note))),
      el('h3', null, 'الفرضيات المستبعدة وأدلة نقضها'), el('table', null, el('tr', null, el('th', null, 'الفرضية'), el('th', null, 'الدليل الناقض')), c.hyp.filter(h => !h.ok).map(h => el('tr', null, el('td', null, h.t), el('td', null, (c.ev.find(e => e.id === s.elim[h.id]) || {}).t || '—')))),
      el('h3', null, 'قرار الحسم العلمي'), el('p', null, c.verdict.opts[c.verdict.a]), el('p', null, c.verdict.why), el('p', null, el('b', null, 'التوصية: '), c.verdict.fix),
      el('p', null, el('b', null, 'الدروس المرتبطة: '), c.lessons.map(l => X.lessonName(l)).join(' • ')),
      el('p', { class: 'xp-sign' }, 'ختم: تم الإغلاق ✓        توقيع المعلم: ......................')));
  }
})();
