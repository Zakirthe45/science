/* =====================================================
   pf-practice.js — بنك الأسئلة والتدريب الفردي
   الأوضاع: ملك السلسلة، التحدي اليومي/الأسبوعي، راجع أخطائي، لعبة من الدرس،
            البطاقات الذكية (تكرار متباعد)، غرفة هروب الوحدة، تحدي محطة QR
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF;
  const h = (...a) => PF.h(...a), toAr = x => PF.toAr(x);

  /* ---------- بناء بنك الأسئلة من ملفات الدروس ---------- */
  const TF = [{ k: 't', t: '✔ صواب' }, { k: 'f', t: '✘ خطأ' }];
  PF.bank = L => {
    if (L.__bank) return L.__bank;
    const id = L.meta.id, out = [], push = q => out.push(Object.assign({ lesson: id }, q));
    ['part1', 'part2'].forEach((p, pi) => (((L.homeworks || {})[p] || {}).questions || []).forEach(q => {
      const obj = 'g' + (pi + 1), wr = q.wrongReasons || {};
      if (!q.kind || q.kind === 'mcq') push({ id: 'hw' + q.id, obj, kind: 'mcq', q: q.q, hint: q.hint, opts: q.options.map(o => ({ k: o.k, t: o.t, why: wr[o.k] })), a: q.correctKey, why: q.explanationRight });
      else if (q.kind === 'tf') push({ id: 'hw' + q.id, obj, kind: 'tf', q: q.q, hint: q.hint, opts: TF.map(o => Object.assign({ why: wr[o.k] }, o)), a: q.correctKey, why: q.explanationRight });
    }));
    L.slides.forEach((s, si) => {
      const obj = /^g\d$/.test(s.section) ? s.section : 'x', base = { obj, slide: s.id, n: si + 1, src: PF.strip(s.title) };
      if (['millionaire', 'basket', 'rockets', 'wheel'].includes(s.type)) (s.qs || []).forEach((q, i) => push(Object.assign({}, base, { id: s.id + '.' + i, kind: 'mcq', q: q.q, hint: q.hint, opts: q.options.map(o => ({ k: o.k, t: o.t, why: o.why })), a: q.correct, why: q.why })));
      if ((s.type === 'quick' || s.type === 'clues') && s.options && s.correct) push(Object.assign({}, base, { id: s.id, kind: 'mcq', q: s.type === 'clues' ? '🕵️ من أنا؟ ' + s.clues.join(' ← ') : s.q, opts: s.options.map(o => ({ k: o.k, t: o.t, why: o.why })), a: s.correct, why: s.why, img: s.type === 'quick' && s.img ? 'img/' + L.meta.imgDir + '/' + s.img : null }));
      if (s.type === 'tfrush') (s.items || []).forEach((it, i) => push(Object.assign({}, base, { id: s.id + '.' + i, kind: 'tf', q: it.t, opts: TF.map(o => Object.assign({}, o)), a: it.a ? 't' : 'f', why: it.why })));
      if (s.type === 'boxes') (s.boxes || []).forEach((b, i) => { if (b.q) push(Object.assign({}, base, { id: s.id + '.' + i, kind: 'mcq', q: b.q, opts: b.options.map(o => ({ k: o.k, t: o.t, why: o.why })), a: b.correct, why: b.why })); });
      if (s.type === 'pickimg' && s.options) push(Object.assign({}, base, { id: s.id, kind: 'mcq', q: s.q, opts: s.options.map(o => ({ k: o.k, t: o.t, why: o.why, img: o.img ? 'img/' + L.meta.imgDir + '/' + o.img : null })), a: s.correct, why: s.why }));
      if (s.type === 'balloons') (s.items || []).forEach((it, i) => push(Object.assign({}, base, { id: s.id + '.' + i, kind: 'tf', q: PF.strip(s.q).replace(/^فرقعوا البالونات التي تحمل عبارات صحيحة عن\s*/, '') + ': «' + it.t + '»', opts: TF.map(o => Object.assign({}, o)), a: it.ok ? 't' : 'f', why: it.why || 'عبارة صحيحة.' })));
    });
    out.forEach(q => { q.key = q.lesson + '|' + q.id + '|' + q.obj; });
    L.__bank = out; return out;
  };
  /* أول شريحة تشرح الهدف داخل الحصة (لربط الخطأ بمكان شرحه) */
  PF.explainAt = (L, obj) => { const i = L.slides.findIndex(s => s.section === obj && ['explain', 'anatomy', 'flips', 'compare', 'sim', 'scene', 'expert'].includes(s.type)); return i < 0 ? 1 : i + 1; };
  PF.scopeLessons = async scope => { const ls = await PF.allLessons(); if (!scope || scope === 'all') return ls; if (/^U\d+$/.test(scope)) return ls.filter(L => (PF.info(L.meta.id) || {}).unit === scope); return ls.filter(L => L.meta.id === scope); };

  /* ---------- الموجّه ---------- */
  PF.routes.play = async ([mode, scope]) => {
    mode = mode || 'chain'; scope = decodeURIComponent(scope || 'all');
    const box = h('div', { class: 'pf-play pf-card' }, h('div', { class: 'pf-load' }, '⏳ جارٍ تجهيز الأسئلة…'));
    const ttl = { chain: '👑 ملك السلسلة', daily: '🔥 التحدي اليومي', weekly: '🏆 تحدّي الأسبوع', mistakes: '🔁 راجع أخطائي', cards: '🧠 البطاقات الذكية', escape: '🚪 غرفة هروب الوحدة', slide: '👤 وضع فردي', station: '🛂 تحدي المحطة' }[mode] || 'تدريب';
    PF.page(ttl, box);
    const ls = await PF.scopeLessons(mode === 'slide' ? scope.split('~')[0] : scope);
    const all = ls.flatMap(PF.bank);
    if (mode === 'cards') return cards(box, ls, scope);
    if (mode === 'escape') return escape(box, all, scope);
    if (mode === 'station') return station(box, scope);
    if (mode === 'slide') {
      const [lid, sid] = scope.split('~'), L = ls[0], s = L && L.slides.find(x => x.id === sid);
      if (!s) return PF.S.rc(box, 'اللعبة غير موجودة');
      const kind = PF.SOLO[s.type];
      if (kind === 'pairs') return pairs(box, L, s);
      if (kind === 'sort') return sorter(box, L, s);
      if (kind === 'order') return orderer(box, L, s);
      if (kind === 'escape') return escSlide(box, L, s);
      if (kind === 'doctors') return doctors(box, L, s);
      if (kind === 'hotspot') return hotspot(box, L, s);
      if (kind === 'tag') return tagSolo(box, L, s);
      if (kind === 'story') return storySolo(box, L, s);
      if (kind === 'stars') return starsSolo(box, L, s);
      return quiz(box, all.filter(q => q.slide === sid), { title: PF.strip(s.title), mode, L });
    }
    let qs;
    if (mode === 'daily') qs = PF.seeded(all, +PF.today().replace(/-/g, '')).slice(0, 3);
    else if (mode === 'weekly') qs = PF.seeded(all, PF.week() * 7).slice(0, 5);
    else if (mode === 'mistakes') { const m = PF.get('mist', []); qs = all.filter(q => m.includes(q.key)); if (!qs.length) return PF.S.rc(box, h('div', { class: 'pf-empty' }, h('div', { class: 'pf-big' }, '🎉'), h('h2', null, 'لا توجد أخطاء محفوظة!'), h('p', null, 'كل سؤال تخطئ فيه في التدريب الفردي يُحفظ هنا لتراجعه لاحقاً.'), PF.btn('👑 ابدأ ملك السلسلة', '#/play/chain/all', 'pri'))); }
    else qs = PF.shuffle(all).slice(0, 10);
    quiz(box, qs, { title: ttl, mode, scope });
  };

  /* ---------- لعبة الأسئلة (اختيار/صح وخطأ) مع تلميح ومحاولة ثانية ---------- */
  PF.quiz = (box, qs, o) => quiz(box, qs, o);
  /* تحويل عنصر من مخزن الأسئلة الموحّد إلى صيغة الاختبار */
  PF.toQuiz = q => ({ kind: q.kind === 'tf' ? 'tf' : 'mcq', q: q.q, opts: q.opts.map((t, i) => ({ k: 'abcd'[i], t, img: q.optImg ? q.optImg[i] : null })), a: 'abcd'[q.ai], why: q.why, key: q.key, lesson: q.lesson, obj: q.obj });
  function quiz(box, qs, o) {
    qs = PF.shuffle(qs); let i = 0, score = 0, mult = 1, streak = 0, best = PF.get('bestStreak', 0), xpGain = 0; const wrong = [];
    const lmap = {}; PF.READY().forEach(l => lmap[l.id] = l);
    const hud = h('div', { class: 'pf-hud' }), card = h('div', { class: 'pf-qc' });
    PF.S.rc(box, h('div', { class: 'pf-ph' }, h('h2', null, o.title), h('p', null, 'أجب عن كل سؤال. إذا أخطأت تحصل على تلميح ومحاولة ثانية، ثم شرح لسبب الخطأ.')), hud, card);
    const paintHud = () => PF.S.rc(hud, PF.chip('السؤال ' + toAr(Math.min(i + 1, qs.length)) + ' من ' + toAr(qs.length)), PF.chip('⭐ ' + toAr(score)), o.mode === 'chain' ? PF.chip('🔥 المضاعف ×' + toAr(mult), mult >= 3 ? '#f59e0b' : null) : null, h('div', { class: 'pf-bar' }, h('i', { style: 'width:' + (i / qs.length * 100) + '%' })));
    const next = () => { i++; if (i >= qs.length) return finish(); show(); };
    function show() {
      paintHud(); const q = qs[i], li = lmap[q.lesson] || {}; let tries = 0, done = false;
      const fb = h('div', { class: 'pf-fb', 'aria-live': 'polite' });
      const opts = (q.kind === 'tf' ? q.opts : PF.shuffle(q.opts)).map(op => h('button', { class: 'pf-opt' + (q.kind === 'tf' ? ' tf ' + op.k : ''), type: 'button', 'data-k': op.k, html: (op.img ? `<img class="pf-optimg" src="${op.img}" alt="">` : '') + op.t, onclick: e => pick(op, e.currentTarget) }));
      function pick(op, el) {
        if (done || el.disabled) return; tries++;
        PF.record(q, op.k === q.a && tries === 1);
        if (op.k === q.a) {
          done = true; el.classList.add('ok'); PF.S.sfx.ok(); if (!PF.reduced()) PF.S.confetti(50);
          const pts = (tries === 1 ? 10 : 4) * (o.mode === 'chain' ? mult : 1); score += pts; xpGain += pts;
          if (tries === 1) { streak++; mult = Math.min(5, mult + (streak % 2 === 0 ? 1 : 0)); } else { streak = 0; mult = 1; }
          if (streak > best) { best = streak; PF.set('bestStreak', best); }
          if (best >= 10) PF.badge('streak10', '١٠ إجابات صحيحة متتالية');
          if (mult >= 5) PF.badge('chain5', 'المضاعف ×٥ في ملك السلسلة');
          PF.badge('first', 'أول إجابة صحيحة');
          PF.S.rc(fb, h('div', { class: 'pf-good' }, h('b', null, tries === 1 ? '✅ إجابة صحيحة! ' : '✅ أحسنت في المحاولة الثانية! '), h('span', { html: q.why || '' })), h('button', { class: 'pf-btn pri', onclick: next }, i + 1 < qs.length ? 'السؤال التالي ←' : 'النتيجة 🏁'));
        } else {
          el.classList.add('no'); el.disabled = true; PF.S.sfx.bad(); box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); streak = 0; mult = 1;
          if (tries === 1 && q.opts.length > 2) { PF.S.rc(fb, h('div', { class: 'pf-hint' }, h('b', null, '🤔 قريب جداً! '), q.hint ? 'فكّر في: ' + q.hint : 'فكّر مرة أخرى، واستبعد الخيار الذي اخترته.', ' جرّب مرة ثانية.')); paintHud(); return; }
          done = true; const right = q.opts.find(x => x.k === q.a); opts.forEach(b => { if (b.dataset.k === q.a) b.classList.add('ok'); });
          wrong.push(q); const m = PF.get('mist', []); if (!m.includes(q.key)) { m.push(q.key); PF.set('mist', m); }
          PF.S.rc(fb, h('div', { class: 'pf-bad' }, h('b', null, '❌ الإجابة الصحيحة: '), h('span', { html: right.t }),
            op.why ? h('div', null, h('b', null, 'لماذا خيارك غير صحيح؟ '), h('span', { html: op.why })) : null, q.why ? h('div', null, h('b', null, 'التفسير: '), h('span', { html: q.why })) : null),
            h('button', { class: 'pf-btn pri', onclick: next }, i + 1 < qs.length ? 'السؤال التالي ←' : 'النتيجة 🏁'));
        }
        paintHud(); PF.S.arabize(fb);
      }
      PF.S.rc(card, h('div', { class: 'pf-qsrc' }, '📘 الدرس ' + (li.code || '') + ' ' + (li.part || '') + (q.src ? ' | ' + q.src : '')),
        q.img ? h('img', { class: 'pf-qimg', src: q.img, alt: '' }) : null,
        h('div', { class: 'pf-q', html: q.q }), h('div', { class: 'pf-opts' + (q.kind === 'tf' ? ' tf' : '') }, opts), fb);
      PF.S.arabize(card);
    }
    async function finish() {
      paintHud(); PF.addXP(xpGain);
      if (o.mode === 'daily') { const d = PF.get('days', []); if (!d.includes(PF.today())) { d.push(PF.today()); PF.set('days', d.slice(-120)); } if (d.length >= 3) PF.badge('days3', 'تحدي اليوم ٣ أيام'); if (d.length >= 7) PF.badge('days7', 'تحدي اليوم ٧ أيام'); }
      if (o.mode === 'mistakes' && !PF.get('mist', []).length) PF.badge('clean', 'صحّحت كل أخطائك');
      if (o.onDone) o.onDone(score, wrong);
      const pct = qs.length ? Math.round((qs.length - wrong.length) / qs.length * 100) : 0;
      const ls = await PF.allLessons(); const byId = {}; ls.forEach(L => byId[L.meta.id] = L);
      PF.S.rc(card, h('div', { class: 'pf-res' }, h('div', { class: 'pf-big' }, pct >= 80 ? '🏆' : pct >= 50 ? '👏' : '💪'), h('h2', null, 'النتيجة: ' + toAr(qs.length - wrong.length) + ' من ' + toAr(qs.length) + ' (' + toAr(pct) + '٪)'),
        h('p', null, '+' + toAr(xpGain) + ' XP | أفضل سلسلة: ' + toAr(best)),
        wrong.length ? h('div', { class: 'pf-wl' }, h('h3', null, 'الأسئلة التي أخطأت فيها وشرحها'), wrong.map(q => { const L = byId[q.lesson], r = q.opts.find(x => x.k === q.a);
          return h('div', { class: 'pf-wi' }, h('div', { html: '❓ ' + q.q }), h('div', { html: '✔ ' + r.t + (q.why ? ' — ' + q.why : '') }), L ? PF.btn('📖 راجع الشرح في الحصة', '#/' + q.lesson + '/' + (q.n && q.obj === 'x' ? q.n : PF.explainAt(L, q.obj)), 'sm') : null); })) : h('p', null, 'لا أخطاء! ممتاز 🌟'),
        h('div', { class: 'pf-acts' }, PF.act('🔄 العب مرة أخرى', () => PF.W_route()), PF.btn('🔁 راجع أخطائي', '#/play/mistakes/all'), PF.btn('🏅 إنجازاتي', '#/me'))));
      PF.S.sfx.win(); PF.S.arabize(card);
    }
    if (!qs.length) return PF.S.rc(card, 'لا توجد أسئلة في هذا النطاق.');
    show();
  }
  PF.W_route = () => W.PLAT.route(location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent));
  /* تسجيل الإجابة: [صحيح, محاولات, آخر إجابة صحيحة؟] */
  PF.record = (q, ok) => { const r = PF.get('qres', {}); const v = r[q.key] || [0, 0, false]; v[1]++; if (ok) v[0]++; v[2] = ok; r[q.key] = v; PF.set('qres', r);
    if (ok) { const m = PF.get('mist', []); const j = m.indexOf(q.key); if (j >= 0) { m.splice(j, 1); PF.set('mist', m); } } };

  /* ---------- طابق الأزواج (فردي) ---------- */
  function pairs(box, L, s) {
    const P = s.pairs.map((p, i) => ({ i, a: p.a, b: p.b })); let sel = null, done = 0, miss = 0;
    const A = h('div', { class: 'pf-col' }), B = h('div', { class: 'pf-col' }), fb = h('div', { class: 'pf-fb' });
    const mk = (p, side) => h('button', { class: 'pf-tilebtn', type: 'button', 'data-i': p.i, 'data-s': side, html: p[side], onclick: e => tap(e.currentTarget) });
    PF.shuffle(P).forEach(p => A.append(mk(p, 'a'))); PF.shuffle(P).forEach(p => B.append(mk(p, 'b')));
    function tap(el) {
      if (el.classList.contains('ok')) return;
      if (!sel || sel.dataset.s === el.dataset.s) { box.querySelectorAll('.pf-tilebtn.sel').forEach(x => x.classList.remove('sel')); sel = el; el.classList.add('sel'); PF.S.sfx.click(); return; }
      if (sel.dataset.i === el.dataset.i) { [sel, el].forEach(x => { x.classList.remove('sel'); x.classList.add('ok'); }); done++; PF.S.sfx.ok(); PF.S.rc(fb, h('div', { class: 'pf-good' }, '✅ ' + PF.strip(P[+el.dataset.i].a) + ' ← ' + PF.strip(P[+el.dataset.i].b))); if (done === P.length) end(); }
      else { miss++; PF.S.sfx.bad(); [sel, el].forEach(x => { x.classList.add('no'); setTimeout(() => x.classList.remove('no', 'sel'), 600); }); PF.S.rc(fb, h('div', { class: 'pf-hint' }, '🤔 ليس هذا زوجها. «' + PF.strip(P[+sel.dataset.i].a) + '» تبحث عن وصف آخر.')); }
      sel = null;
    }
    const end = () => { const xp = Math.max(5, P.length * 8 - miss * 3); PF.addXP(xp); PF.S.sfx.win(); PF.S.confetti(80); PF.S.rc(fb, h('div', { class: 'pf-res' }, h('h2', null, '🏁 أنهيت المطابقة!'), h('p', null, 'محاولات خاطئة: ' + toAr(miss) + ' | +' + toAr(xp) + ' XP'), PF.btn('📖 راجع في الحصة', '#/' + L.meta.id + '/' + (L.slides.indexOf(s) + 1), 'sm'), PF.act('🔄 مرة أخرى', PF.W_route, 'sm'))); };
    PF.S.rc(box, h('div', { class: 'pf-ph' }, h('h2', { html: '🔗 ' + PF.strip(s.title) }), h('p', null, 'اضغط عنصراً من العمود الأول ثم ما يطابقه من الثاني.')), h('div', { class: 'pf-pairs' }, A, B), fb);
    PF.S.arabize(box);
  }
  /* ---------- صنّف (فردي) ---------- */
  function sorter(box, L, s) {
    const items = PF.shuffle(s.items.map((it, i) => Object.assign({ i }, it))); let k = 0, ok = 0;
    const card = h('div', { class: 'pf-sortitem' }), fb = h('div', { class: 'pf-fb' });
    const cols = h('div', { class: 'pf-sortcols' }, s.cols.map((c, ci) => h('button', { class: 'pf-sortcol', type: 'button', style: '--cc:' + (c.tc || '#0891b2'), onclick: () => put(ci) }, h('b', { html: c.h }), h('div', { class: 'pf-colin' }))));
    function show() { if (k >= items.length) return end(); PF.S.rc(card, h('small', null, 'العنصر ' + toAr(k + 1) + ' من ' + toAr(items.length)), h('div', { html: items[k].t })); PF.S.arabize(card); }
    function put(ci) { const it = items[k]; if (!it) return; const right = it.c === ci; const colEl = cols.children[it.c].querySelector('.pf-colin');
      colEl.append(h('span', { class: 'pf-mini' + (right ? '' : ' fixed') }, PF.strip(it.t)));
      if (right) { ok++; PF.S.sfx.ok(); PF.S.rc(fb, h('div', { class: 'pf-good' }, '✅ ', h('span', { html: it.why || 'تصنيف صحيح.' }))); } else { PF.S.sfx.bad(); PF.S.rc(fb, h('div', { class: 'pf-bad' }, '↩️ مكانه الصحيح: ', h('b', { html: s.cols[it.c].h }), it.why ? h('span', { html: ' — ' + it.why }) : null)); }
      PF.S.arabize(fb); k++; show(); }
    const end = () => { const xp = ok * 6; PF.addXP(xp); PF.S.sfx.win(); PF.S.rc(card, h('div', { class: 'pf-res' }, h('h2', null, '🏁 ' + toAr(ok) + ' من ' + toAr(items.length) + ' صحيحة'), h('p', null, '+' + toAr(xp) + ' XP'), PF.act('🔄 مرة أخرى', PF.W_route, 'sm'))); };
    PF.S.rc(box, h('div', { class: 'pf-ph' }, h('h2', { html: '🧺 ' + PF.strip(s.title) }), h('p', null, 'اقرأ العنصر ثم اضغط السلة التي ينتمي إليها. الخطأ يرتد إلى مكانه الصحيح مع السبب.')), card, cols, fb);
    show(); PF.S.arabize(box);
  }
  /* ---------- رتّب (فردي) ---------- */
  function orderer(box, L, s) {
    const N = s.items.length, pool = PF.shuffle(s.items.map((t, i) => ({ t, i }))), got = []; let miss = 0;
    const seq = h('ol', { class: 'pf-seq' }), bank = h('div', { class: 'pf-bank' }), fb = h('div', { class: 'pf-fb' });
    pool.forEach(it => bank.append(h('button', { class: 'pf-tilebtn', type: 'button', html: it.t, onclick: e => tap(it, e.currentTarget) })));
    function tap(it, el) { if (it.i === got.length) { got.push(it); el.remove(); seq.append(h('li', { html: it.t })); PF.S.sfx.ok(); PF.S.rc(fb); if (got.length === N) end(); }
      else { miss++; PF.S.sfx.bad(); el.classList.add('no'); setTimeout(() => el.classList.remove('no'), 500); PF.S.rc(fb, h('div', { class: 'pf-hint' }, '🤔 ليست هذه الخطوة رقم ' + toAr(got.length + 1) + '. ماذا يأتي مباشرة بعد آخر خطوة رتّبتها؟')); } PF.S.arabize(seq); }
    const end = () => { const xp = Math.max(5, N * 8 - miss * 3); PF.addXP(xp); PF.S.sfx.win(); PF.S.rc(fb, h('div', { class: 'pf-res' }, h('h2', null, '🏁 الترتيب صحيح!'), s.why ? h('p', { html: s.why }) : null, h('p', null, 'أخطاء: ' + toAr(miss) + ' | +' + toAr(xp) + ' XP'), PF.act('🔄 مرة أخرى', PF.W_route, 'sm'))); PF.S.arabize(fb); };
    PF.S.rc(box, h('div', { class: 'pf-ph' }, h('h2', { html: '🔢 ' + PF.strip(s.title) }), s.q ? h('p', { html: s.q }) : null), seq, bank, fb); PF.S.arabize(box);
  }

  /* ---------- مساعدات الألعاب الفردية الإضافية ---------- */
  const imgOf = (L, f) => 'img/' + L.meta.imgDir + '/' + f;
  const head = (icon, s, sub) => h('div', { class: 'pf-ph' }, h('h2', { html: icon + ' ' + PF.strip(s.title) }), sub ? h('p', { html: sub }) : null);
  const done = (box, L, s, xp, line) => { PF.addXP(xp); PF.S.sfx.win(); if (!PF.reduced()) PF.S.confetti(90);
    return h('div', { class: 'pf-res' }, h('div', { class: 'pf-big' }, '🏆'), h('h2', null, line), h('p', null, '+' + toAr(xp) + ' XP'), h('div', { class: 'pf-acts center' }, PF.btn('📖 الشريحة في الحصة', '#/' + L.meta.id + '/' + (L.slides.indexOf(s) + 1), 'sm'), PF.act('🔄 مرة أخرى', PF.W_route, 'sm'), PF.btn('🎮 ساحة الألعاب', '#/games', 'sm'))); };

  /* ---------- غرفة الهروب (فردي): كل قفل سؤال، والرمز من الإجابات ---------- */
  function escSlide(box, L, s) {
    let k = 0, miss = 0; const locks = h('div', { class: 'pf-locks' }, s.locks.map(() => h('div', { class: 'pf-lock' }, '🔒', h('b', null, '؟')))), stage = h('div', { class: 'pf-qc' });
    const open = () => { const lk = locks.children[k]; lk.classList.add('open'); lk.firstChild.textContent = '🔓'; lk.querySelector('b').textContent = toAr(s.locks[k].code); PF.S.sfx.unlock(); k++; setTimeout(show, 600); };
    const wrong = (l, el) => { miss++; PF.S.sfx.bad(); el && el.classList.add('no'); const fb = stage.querySelector('.pf-fb'); PF.S.rc(fb, h('div', { class: 'pf-hint' }, '🔒 القفل لم يُفتح. ', l.hint || 'فكّر مرة أخرى.')); };
    function show() {
      if (k >= s.locks.length) return final();
      const l = s.locks[k]; let body;
      if (l.options) body = h('div', { class: 'pf-opts' }, l.options.map((t, j) => h('button', { class: 'pf-opt', type: 'button', html: t, onclick: e => { if (stage.dataset.busy) return; if (j + 1 === +l.code) { stage.dataset.busy = 1; e.currentTarget.classList.add('ok'); open(); } else wrong(l, e.currentTarget); } })));
      else { const inp = h('input', { class: 'pf-code', inputmode: 'numeric', maxlength: '3', 'aria-label': 'الإجابة' }); body = h('div', { class: 'pf-acts center' }, inp, PF.act('افتح القفل', () => { if (stage.dataset.busy) return; const v = inp.value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).trim(); if (v === String(l.code)) { stage.dataset.busy = 1; open(); } else wrong(l, inp); }, 'pri')); }
      delete stage.dataset.busy;
      PF.S.rc(stage, h('div', { class: 'pf-qsrc' }, 'القفل ' + toAr(k + 1) + ' من ' + toAr(s.locks.length)), h('div', { class: 'pf-q', html: l.q }), body, h('div', { class: 'pf-fb' }));
      PF.S.arabize(stage); const i = stage.querySelector('input'); i && i.focus();
    }
    function final() { const code = s.locks.map(l => l.code).join(''); const inp = h('input', { class: 'pf-code', inputmode: 'numeric', maxlength: String(code.length), placeholder: '_'.repeat(code.length), 'aria-label': 'الرمز' });
      PF.S.rc(stage, h('h3', null, '🔐 أدخل الرمز من الأقفال بالترتيب'), inp, PF.act('اخرج من الغرفة', () => { const v = inp.value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)); if (v === code) PF.S.rc(stage, done(box, L, s, Math.max(10, 30 - miss * 4), 'هربت من الغرفة! أخطاء: ' + toAr(miss))); else { PF.S.sfx.bad(); inp.classList.add('no'); setTimeout(() => inp.classList.remove('no'), 600); } }, 'pri')); inp.focus(); }
    PF.S.rc(box, head('🚪', s, s.story), locks, stage); show();
  }

  /* ---------- عيادة الجمل (فردي): اختر الكلمة الصحيحة لعلاج كل جملة ---------- */
  function doctors(box, L, s) {
    let i = 0, miss = 0; const stage = h('div', { class: 'pf-qc' }), beds = h('div', { class: 'pf-beds' }, s.patients.map(() => h('span', null, '🤒')));
    function show() {
      if (i >= s.patients.length) return PF.S.rc(stage, done(box, L, s, Math.max(10, s.patients.length * 6 - miss * 3), 'شُفيت كل الجمل! 💚'));
      const p = s.patients[i], m = p.match(/\[([^|\]]+)\|([^\]]+)\]/), wrongW = m[1], right = m[2], sent = p.replace(m[0], '<b class="pf-gap">؟</b>');
      const fb = h('div', { class: 'pf-fb' });
      PF.S.rc(stage, h('div', { class: 'pf-qsrc' }, 'المريض ' + toAr(i + 1) + ' من ' + toAr(s.patients.length) + ' | اختر الكلمة التي تجعل الجملة صحيحة علمياً'), h('div', { class: 'pf-q', html: sent }),
        h('div', { class: 'pf-opts' }, PF.shuffle([wrongW, right]).map(t => h('button', { class: 'pf-opt', type: 'button', html: t, onclick: e => {
          if (t === right) { e.currentTarget.classList.add('ok'); PF.S.sfx.ok(); beds.children[i].textContent = '💚'; i++; setTimeout(show, 700); }
          else { miss++; e.currentTarget.classList.add('no'); e.currentTarget.disabled = true; PF.S.sfx.bad(); PF.S.rc(fb, h('div', { class: 'pf-hint' }, '🤒 هذه الكلمة تُبقي الجملة مريضة! راجع الشريحة وجرّب الأخرى.')); } } }))), fb);
      PF.S.arabize(stage);
    }
    PF.S.rc(box, head('🩺', s, 'كل جملة فيها خطأ علمي واحد. عالجها بالكلمة الصحيحة.'), beds, stage); show();
  }

  /* ---------- صيد الأجزاء (فردي): اضغط على مكان الجزء في الصورة ---------- */
  function hotspot(box, L, s) {
    const T = PF.shuffle(s.targets); let i = 0, miss = 0, tries = 0;
    const fig = h('div', { class: 'pf-hot' }, h('img', { src: imgOf(L, s.img), alt: '' })), ask = h('div', { class: 'pf-q' }), fb = h('div', { class: 'pf-fb' });
    function show() { tries = 0; if (i >= T.length) return PF.S.rc(fb, done(box, L, s, Math.max(10, T.length * 7 - miss * 2), 'وجدت كل الأجزاء! 🎯')); PF.S.rc(ask, '🎯 اضغط على: ', h('b', null, T[i].t), h('small', null, ' (' + toAr(i + 1) + ' من ' + toAr(T.length) + ')')); PF.S.rc(fb); PF.S.arabize(ask); }
    fig.addEventListener('click', e => { if (i >= T.length) return; const r = fig.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100, t = T[i];
      if (Math.hypot(x - t.x, (y - t.y) * r.height / r.width) <= (t.r || 6) * 1.25) { PF.S.sfx.ok(); fig.append(h('span', { class: 'pf-hdot ok', style: `left:${t.x}%;top:${t.y}%` }, '✓')); PF.S.rc(fb, h('div', { class: 'pf-good' }, '✅ ' + t.t + ': ' + (t.info || ''))); PF.S.arabize(fb); i++; setTimeout(show, 1200); }
      else { miss++; tries++; PF.S.sfx.bad(); const d = h('span', { class: 'pf-hdot no', style: `left:${x}%;top:${y}%` }, '✕'); fig.append(d); setTimeout(() => d.remove(), 700); PF.S.rc(fb, h('div', { class: 'pf-hint' }, '🤔 ' + (t.hint || 'ليس هنا.'), tries >= 2 ? ' (انظر حول المكان المضيء)' : '')); if (tries >= 2) { const g = h('span', { class: 'pf-glow', style: `left:${t.x}%;top:${t.y}%` }); fig.append(g); setTimeout(() => g.remove(), 1500); } PF.S.arabize(fb); } });
    PF.S.rc(box, head('🎯', s, 'اقرأ اسم الجزء ثم اضغط مكانه على الصورة.'), ask, fig, fb); show();
  }

  /* ---------- ثبّت الملصقات (فردي): ما اسم الجزء المشار إليه؟ ---------- */
  function tagSolo(box, L, s) {
    const Z = PF.shuffle(s.zones); let i = 0, miss = 0; const names = s.zones.map(z => z.a).concat(s.decoys || []);
    const fig = h('div', { class: 'pf-hot' }, h('img', { src: imgOf(L, s.img), alt: '' })), stage = h('div', { class: 'pf-qc' });
    function show() {
      fig.querySelectorAll('.pf-pin2').forEach(p => p.remove());
      if (i >= Z.length) return PF.S.rc(stage, done(box, L, s, Math.max(10, Z.length * 7 - miss * 3), 'ثبّتّ كل الملصقات! 🏷️'));
      const z = Z[i]; fig.append(h('span', { class: 'pf-pin2', style: `left:${z.x}%;top:${z.y}%` }, '؟'));
      const opts = PF.shuffle([z.a].concat(PF.shuffle(names.filter(n => n !== z.a)).slice(0, 3))); const fb = h('div', { class: 'pf-fb' });
      PF.S.rc(stage, h('div', { class: 'pf-q' }, '🏷️ ما اسم الجزء المشار إليه بالعلامة الصفراء؟'), h('div', { class: 'pf-opts' }, opts.map(t => h('button', { class: 'pf-opt', type: 'button', onclick: e => {
        if (t === z.a) { e.currentTarget.classList.add('ok'); PF.S.sfx.ok(); fig.append(h('span', { class: 'pf-hdot ok lab', style: `left:${z.x}%;top:${z.y}%` }, z.a)); i++; setTimeout(show, 700); }
        else { miss++; e.currentTarget.classList.add('no'); e.currentTarget.disabled = true; PF.S.sfx.bad(); PF.S.rc(fb, h('div', { class: 'pf-hint' }, '🤔 ' + (s.hint || 'انظر إلى موقع العلامة جيداً.'))); } } }, t))), fb);
      PF.S.arabize(stage);
    }
    PF.S.rc(box, head('🏷️', s, 'العلامة الصفراء تشير إلى جزء في الرسم. اختر اسمه.'), h('div', { class: 'pf-tagw' }, fig, stage)); show();
  }

  /* ---------- المغامرة القصصية (فردي): اقرأ، فكّر، اكتب، ثم قارن ---------- */
  function storySolo(box, L, s) {
    let n = 0; const lines = h('div', { class: 'pf-story-l' }), ctl = h('div', { class: 'pf-acts center' }), end = h('div');
    const next = () => { if (n < s.lines.length) { lines.append(h('p', { class: 'pf-rv in' }, s.lines[n++])); PF.S.sfx.click(); PF.S.arabize(lines); } if (n >= s.lines.length) { PF.S.rc(ctl); ask(); } };
    function ask() { const ta = h('textarea', { class: 'pf-in pf-ta', rows: 3, placeholder: 'اكتب إجابتك بكلماتك…', 'aria-label': 'إجابتك' });
      PF.S.rc(end, h('div', { class: 'pf-q', html: '❓ ' + s.q }), ta, PF.act('قارن إجابتك بإجابة المعلم', () => { if (ta.value.trim().length < 3) return PF.S.toast('اكتب إجابتك أولاً ✍️'); const ex = (s.notes || {}).expect || 'ناقش إجابتك مع معلمك.';
        PF.S.rc(end, h('div', { class: 'pf-q', html: '❓ ' + s.q }), h('div', { class: 'pf-wi' }, h('b', null, '✍️ إجابتك: '), ta.value), h('div', { class: 'pf-good' }, h('b', null, '💡 الإجابة المتوقعة: '), ex), h('p', null, 'هل تتفق إجابتك مع الإجابة المتوقعة؟'),
          h('div', { class: 'pf-acts center' }, PF.act('✅ نعم', () => PF.S.rc(end, done(box, L, s, 12, 'أحسنت التفكير!')), 'ok'), PF.act('🔁 ليس تماماً', () => PF.S.rc(end, done(box, L, s, 5, 'التعلم من الخطأ نجاح!')))));
        PF.S.arabize(end); }, 'pri')); PF.S.arabize(end); }
    PF.S.rc(box, head('📖', s, 'اقرأ الحكاية سطراً بسطر ثم أجب.'), s.img ? h('img', { class: 'pf-qimg', src: imgOf(L, s.img), alt: '' }) : null, lines, ctl, end);
    PF.S.rc(ctl, PF.act('السطر التالي ←', next, 'pri')); next();
  }

  /* ---------- تحدّي النجوم (فردي): ثلاث درجات صعوبة مع تقييم ذاتي ---------- */
  function starsSolo(box, L, s) {
    let i = 0, stars = 0; const stage = h('div', { class: 'pf-qc' }), lbl = ['⭐ بسيط', '⭐⭐ متوسط', '⭐⭐⭐ فكّر كعالم'];
    function show() {
      if (i >= s.levels.length) return PF.S.rc(stage, done(box, L, s, stars * 5, 'جمعت ' + toAr(stars) + ' نجوم من ' + toAr(s.levels.reduce((a, _, j) => a + j + 1, 0))));
      const lv = s.levels[i], ta = h('textarea', { class: 'pf-in pf-ta', rows: 3, placeholder: 'اكتب إجابتك…', 'aria-label': 'إجابتك' });
      PF.S.rc(stage, h('div', { class: 'pf-qsrc' }, lbl[i] || ''), h('div', { class: 'pf-q', html: lv.q }), lv.bank ? h('div', { class: 'pf-meta' }, lv.bank.map(b => PF.chip(b))) : null, ta,
        PF.act('اكشف الإجابة النموذجية', e => { if (ta.value.trim().length < 1) return PF.S.toast('حاول أولاً ✍️'); e.currentTarget.replaceWith(h('div', null, h('div', { class: 'pf-good' }, h('b', null, '✔ '), lv.a), h('p', null, 'قيّم إجابتك بصدق:'),
          h('div', { class: 'pf-acts center' }, PF.act('صحيحة ✅', () => { stars += i + 1; PF.S.sfx.ok(); i++; show(); }, 'ok'), PF.act('جزئياً 🟡', () => { stars += Math.max(0, i); i++; show(); }), PF.act('أحتاج مراجعة 🔁', () => { i++; show(); })))); PF.S.arabize(stage); }, 'pri'));
      PF.S.arabize(stage);
    }
    PF.S.rc(box, head('⭐', s, 'ثلاثة أسئلة متدرجة الصعوبة. حل كل سؤال ثم قارن إجابتك بالإجابة النموذجية.'), stage); show();
  }

  /* ---------- البطاقات الذكية: صناديق لايتنر ---------- */
  function cards(box, ls, scope) {
    const st = PF.get('cards', {}), now = Date.now(), DAY = 864e5, gap = [0, 0, DAY, 3 * DAY, 7 * DAY, 16 * DAY];
    let deck = ls.flatMap(L => ((L.visualSummary || {}).defs || []).map(d => ({ k: L.meta.id + '|' + d.t, t: d.t, d: d.d, en: ((PF.PD().glossary || {})[d.t] || [])[0], L: L.meta.id })));
    deck.forEach(c => { c.box = (st[c.k] || {}).b || 1; c.due = (st[c.k] || {}).due || 0; });
    deck = deck.sort((a, b) => (a.due > now) - (b.due > now) || a.box - b.box || Math.random() - .5).slice(0, 12);
    let i = 0, known = 0; const total = deck.length;
    const card = h('div', { class: 'pf-flash', tabindex: '0', role: 'button', 'aria-label': 'اقلب البطاقة' }), ctl = h('div', { class: 'pf-acts center' }), hud = h('div', { class: 'pf-hud' });
    const save = c => { st[c.k] = { b: c.box, due: Date.now() + gap[c.box] }; PF.set('cards', st); const m = Object.values(st).filter(x => x.b >= 3).length; if (m >= 20) PF.badge('cards20', 'أتقنت ٢٠ بطاقة ذكية'); };
    function show() {
      if (i >= deck.length) return end();
      const c = deck[i]; card.classList.remove('flip');
      PF.S.rc(hud, PF.chip('البطاقة ' + toAr(i + 1)), PF.chip('الصندوق ' + toAr(c.box) + ' من ٥'), PF.chip('عرفتها: ' + toAr(known)));
      PF.S.rc(card, h('div', { class: 'f' }, h('small', null, 'ما معنى هذا المصطلح؟'), h('b', null, c.t), c.en ? h('span', { class: 'ltr' }, c.en) : null, h('em', null, 'اضغط للقلب')), h('div', { class: 'b' }, h('b', null, c.t), h('p', null, c.d)));
      PF.S.rc(ctl, PF.act('❌ لم أعرفها', () => { c.box = 1; save(c); deck.splice(Math.min(i + 3, deck.length), 0, Object.assign({}, c)); i++; PF.S.sfx.bad(); show(); }, 'bad'), PF.act('✅ عرفتها', () => { c.box = Math.min(5, c.box + 1); save(c); known++; PF.addXP(3); i++; PF.S.sfx.ok(); show(); }, 'ok'));
      PF.S.arabize(card); PF.S.arabize(hud);
    }
    card.addEventListener('click', () => { card.classList.toggle('flip'); PF.S.sfx.click(); });
    card.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); card.click(); } });
    const end = () => { PF.S.rc(card, h('div', { class: 'f' }, h('b', null, '🏁 انتهت الجلسة'), h('p', null, 'عرفت ' + toAr(known) + ' من ' + toAr(total) + '. البطاقات الصعبة ستعود إليك أسرع في الجلسة القادمة.'))); PF.S.rc(ctl, PF.act('🔄 جلسة جديدة', PF.W_route, 'pri')); PF.S.sfx.win(); };
    PF.S.rc(box, h('div', { class: 'pf-ph' }, h('h2', null, '🧠 البطاقات الذكية'), h('p', null, 'اقلب البطاقة، ثم قيّم نفسك بصدق. البطاقة التي لا تعرفها تعود بعد ثلاث بطاقات، والتي تعرفها تعود بعد أيام (تكرار متباعد).')), hud, card, ctl);
    if (!deck.length) return PF.S.rc(card, 'لا توجد بطاقات.'); show();
  }

  /* ---------- غرفة هروب الوحدة: ٤ أقفال، كل قفل يعطي رقماً من الشيفرة ---------- */
  function escape(box, all, uid) {
    const u = PF.unit(uid); if (!u) return PF.S.rc(box, 'وحدة غير موجودة');
    const lsn = PF.CUR().lessons.filter(l => l.unit === uid && l.status === 'ready');
    const picks = lsn.map(l => PF.shuffle(all.filter(q => q.lesson === l.id && q.kind === 'mcq'))[0]).filter(Boolean);
    const code = picks.map((_, i) => ((PF.week() + i * 7 + uid.length * 3) % 9) + 1); let k = 0;
    const locks = h('div', { class: 'pf-locks' }, picks.map((_, i) => h('div', { class: 'pf-lock' }, '🔒', h('b', null, '؟'))));
    const stage = h('div', { class: 'pf-qc' });
    function show() {
      delete stage.dataset.busy; if (k >= picks.length) return final();
      const q = picks[k];
      PF.S.rc(stage, h('div', { class: 'pf-qsrc' }, 'القفل ' + toAr(k + 1) + ' من ' + toAr(picks.length)), h('div', { class: 'pf-q', html: q.q }),
        h('div', { class: 'pf-opts' }, PF.shuffle(q.opts).map(op => h('button', { class: 'pf-opt', type: 'button', html: op.t, onclick: e => {
          if (stage.dataset.busy) return;
          if (op.k === q.a) { stage.dataset.busy = 1; PF.record(q, true); PF.S.sfx.unlock(); const lk = locks.children[k]; lk.classList.add('open'); lk.firstChild.textContent = '🔓'; lk.querySelector('b').textContent = toAr(code[k]); k++; setTimeout(show, 650); }
          else { PF.record(q, false); PF.S.sfx.bad(); e.currentTarget.classList.add('no'); e.currentTarget.disabled = true; stage.querySelector('.pf-fb').replaceChildren(h('div', { class: 'pf-hint' }, '🔒 القفل لم يُفتح. ', op.why ? h('span', { html: op.why }) : 'فكّر مرة أخرى.')); }
        } }))), h('div', { class: 'pf-fb' }));
      PF.S.arabize(stage);
    }
    function final() {
      const inp = h('input', { class: 'pf-code', inputmode: 'numeric', maxlength: String(code.length), placeholder: '_'.repeat(code.length), 'aria-label': 'الشيفرة' });
      PF.S.rc(stage, h('h3', null, '🔐 الباب الأخير: أدخل الشيفرة من الأقفال بالترتيب'), inp, PF.act('افتح الباب', () => {
        const v = inp.value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
        if (v === code.join('')) { PF.S.sfx.win(); PF.S.confetti(220); PF.addXP(60); PF.badge('esc' + uid, 'الهروب من غرفة الفصل ' + u.num); const m = PF.get('missionsWon', {}); m[uid] = PF.today(); PF.set('missionsWon', m);
          PF.S.rc(stage, h('div', { class: 'pf-res' }, h('div', { class: 'pf-big' }, '🏆'), h('h2', null, 'نجحتم في الهروب! أنجزتم مهمة الفصل ' + toAr(u.num)), h('p', null, '+٦٠ XP ووسام الوحدة'), PF.btn('🛂 جواز السفر', '#/passport', 'pri'), PF.btn('🏅 الشهادة', '#/me'))); }
        else { PF.S.sfx.bad(); inp.classList.add('no'); setTimeout(() => inp.classList.remove('no'), 600); }
      }, 'pri'));
      inp.focus();
    }
    PF.S.rc(box, h('div', { class: 'pf-ph' }, h('h2', null, '🚪 التحدي النهائي: غرفة هروب الفصل ' + toAr(u.num)), h('p', null, 'كل قفل سؤال من درس في الوحدة. افتحوا الأقفال، واجمعوا الأرقام، ثم أدخلوا الشيفرة.')), locks, stage);
    show();
  }

  /* ---------- تحدي محطة QR داخل المدرسة ---------- */
  function station(box, sid) {
    const st = (PF.PD().stations || []).find(x => x.id === sid); if (!st) return PF.S.rc(box, 'محطة غير معروفة');
    const qs = st.qs.map((q, i) => ({ key: 'st|' + sid + '.' + i + '|x', lesson: st.lessons[0], id: sid + i, obj: 'x', kind: 'mcq', q: q[0], opts: q[1].map((t, j) => ({ k: 'k' + j, t })), a: 'k' + q[2], why: st.text }));
    const wrap = h('div');
    PF.S.rc(box, h('div', { class: 'pf-ph' }, h('span', { class: 'pf-big' }, st.icon), h('h2', null, 'محطة: ' + st.name), h('p', null, st.text)), wrap);
    quiz(wrap, qs, { title: '🛂 تحدي ' + st.name, mode: 'station', onDone: (sc, wrong) => { if (wrong.length <= 1) { const s = PF.get('stations', {}); s[sid] = PF.today(); PF.set('stations', s); PF.S.toast('🛂 خُتم جوازك: ' + st.name, 'ok'); if (Object.keys(s).length >= 4) PF.badge('pass4', 'ختمت ٤ محطات في المدرسة'); } } });
  }
})();
