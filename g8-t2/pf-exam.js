/* ============================================================
   صانع الاختبارات وجدول المواصفات (#/exam)
   يختار المعلم الدروس ووزنها والمستويات المعرفية وعدد الأسئلة، فيُبنى:
   جدول المواصفات، ونموذجان متكافئان (أ/ب)، ومفتاح الإجابة، وورقة جاهزة للطباعة.
   مصدر الأسئلة: بنك أسئلة الدروس في المنصة + أسئلة «اختر وعلّل» الأصلية.
   ============================================================ */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF, X = W.XS, S = W.SCI || {}; if (!PF || !X) return;
  const el = X.el, AR = X.AR, db = X.db('exam');
  const LV = { k: ['معرفة', '#38bdf8'], a: ['تطبيق', '#22c55e'], r: ['استدلال', '#f59e0b'] };
  const LET = ['أ', 'ب', 'ج', 'د'];
  /* تصنيف تقريبي للمستوى المعرفي من صياغة السؤال (يمكن للمعلم تعديل التوزيع) */
  const level = q => { const t = q.q || ''; if (/(لماذا|علّل|علل|فسّر|فسر|استنتج|توقّع|توقع|ماذا يحدث|ماذا لو|السبب|ما الدليل|أفضل تفسير)/.test(t)) return 'r'; if (/(احسب|كم |صنّف|صنف|قارن|أيّ مما|أي مما|مثال|ما مقدار|طبّق|[0-9٠-٩]|÷|×|=)/.test(t)) return 'a'; return 'k'; };
  const def = () => ({ title: 'اختبار قصير', term: 'الفصل الدراسي الثاني', date: '', dur: 40, marks: 20, ls: ['L01', 'L02', 'L03', 'L04'], w: {}, mix: { k: 40, a: 40, r: 20 }, n: { mcq: 10, tf: 5, why: 2 }, seed: 1 });
  const cfg = () => Object.assign(def(), db.get({}));
  const put = c => db.set(c);
  /* مولّد عشوائي ثابت البذرة لإعادة إنتاج النموذج نفسه */
  const rng = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const shuf = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  async function build(c) {
    const banks = {}; for (const id of c.ls) { try { const L = await PF.lesson(id); banks[id] = PF.bank(L).filter(q => (q.kind === 'mcq' && q.opts && q.opts.length >= 3) || q.kind === 'tf').map(q => Object.assign({ lv: level(q) }, q)); } catch (e) { banks[id] = []; } }
    const r = rng(c.seed * 7919 + 17), wsum = c.ls.reduce((a, id) => a + (+c.w[id] || 2), 0);
    const quota = (n) => { const raw = c.ls.map(id => n * (+c.w[id] || 2) / wsum), fl = raw.map(Math.floor); let rest = n - fl.reduce((a, b) => a + b, 0); raw.map((v, i) => [v - fl[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (rest > 0) { fl[i]++; rest--; } }); return fl; };
    const pick = (kind, n) => { const qn = quota(n), out = [];
      c.ls.forEach((id, li) => { const pool = shuf(banks[id].filter(q => q.kind === kind && !out.includes(q)), r), need = qn[li]; const want = { k: Math.round(need * c.mix.k / 100), a: Math.round(need * c.mix.a / 100) }; want.r = Math.max(0, need - want.k - want.a);
        const got = []; ['r', 'a', 'k'].forEach(lv => pool.filter(q => q.lv === lv && !got.includes(q)).slice(0, want[lv]).forEach(q => got.push(q))); pool.forEach(q => { if (got.length < need && !got.includes(q)) got.push(q); }); out.push(...got.slice(0, need)); });
      return out; };
    const mcq = pick('mcq', c.n.mcq), tf = pick('tf', c.n.tf);
    const why = shuf((W.MIS_ITEMS || []).filter(i => c.ls.includes(i.L)), r).slice(0, c.n.why).map(i => Object.assign({ kind: 'why', lesson: i.L, lv: 'r' }, i));
    return { mcq, tf, why, all: [...mcq, ...tf, ...why], short: { mcq: c.n.mcq - mcq.length, tf: c.n.tf - tf.length, why: c.n.why - why.length } };
  }
  /* توزيع الدرجات: كل سؤال اختيار وصواب = درجة، واختر وعلّل = درجتان، ثم يُضبط على الدرجة الكلية */
  const points = (E, c) => { const raw = E.mcq.length + E.tf.length + E.why.length * 2; return raw ? c.marks / raw : 0; };
  /* درجات الأقسام مقرّبة لأقرب نصف درجة ومجموعها يساوي الدرجة الكلية */
  const secMarks = (E, c) => { const pt = points(E, c), raw = [E.mcq.length * pt, E.tf.length * pt, E.why.length * 2 * pt], r = raw.map(v => Math.round(v * 2) / 2); const idx = r.map((v, i) => [v, i]).filter(x => raw[x[1]] > 0).map(x => x[1]); if (idx.length) r[idx[idx.length - 1]] += c.marks - r.reduce((a, b) => a + b, 0); return r; };

  /* ---------------- الورقة ---------------- */
  function paper(E, c, model) {
    const r = rng(c.seed * 31 + (model === 'ب' ? 99991 : 7)), cur = PF.CUR(), sm = secMarks(E, c);
    const order = arr => model === 'أ' ? arr : shuf(arr, r);
    const mcq = order(E.mcq).map(q => { const opts = model === 'أ' ? q.opts : shuf(q.opts, r); return { q, opts, ans: LET[opts.findIndex(o => o.k === q.a)] }; });
    const tf = order(E.tf), why = order(E.why);
    const fmt = v => AR(+v.toFixed(2));
    const head = el('header', { class: 'ex-ph' }, el('div', { class: 'ex-phr' }, el('b', null, 'مملكة البحرين'), el('span', null, 'وزارة التربية والتعليم'), el('span', null, cur.school || '')), el('img', { src: W.MOE_LOGO || '', alt: '' }),
      el('div', { class: 'ex-phl' }, el('b', null, (cur.subject || 'العلوم') + ' — ' + (cur.grade || 'الصف الثاني الإعدادي')), el('span', null, c.term), el('span', null, 'الزمن: ' + AR(c.dur) + ' دقيقة • الدرجة: ' + AR(c.marks))));
    const idb = el('div', { class: 'ex-id' }, ['اسم الطالب:', 'الشعبة:', 'الرقم:', 'الدرجة:      / ' + AR(c.marks)].map(t => el('div', null, el('span', null, t), el('i'))));
    const kids = [head, el('h1', { class: 'ex-t' }, c.title, el('em', null, 'النموذج (' + model + ')')), idb, el('p', { class: 'ex-ins' }, 'أجب عن جميع الأسئلة. اقرأ كل سؤال بعناية قبل الإجابة.')];
    let n = 0;
    if (mcq.length) kids.push(el('section', { class: 'ex-sec' }, el('h2', null, 'السؤال الأول: اختر الإجابة الصحيحة', el('small', null, '(' + fmt(sm[0]) + ' درجات)')), el('ol', { class: 'ex-q' }, mcq.map(m => el('li', null, el('p', null, el('b', null, AR(++n) + '. '), m.q.q), el('div', { class: 'ex-opts' + (m.opts.some(o => (o.t || '').length > 28) ? ' long' : '') }, m.opts.map((o, i) => el('span', null, el('i', null, LET[i]), o.t))))))));
    if (tf.length) kids.push(el('section', { class: 'ex-sec' }, el('h2', null, 'السؤال الثاني: ضع علامة (✓) أمام العبارة الصحيحة وعلامة (✗) أمام الخاطئة', el('small', null, '(' + fmt(sm[1]) + ' درجات)')), el('ol', { class: 'ex-tf' }, tf.map(q => el('li', null, el('span', { class: 'ex-box' }), el('p', null, el('b', null, AR(++n) + '. '), q.q))))));
    if (why.length) kids.push(el('section', { class: 'ex-sec' }, el('h2', null, 'السؤال الثالث: اختر الإجابة، ثم اختر السبب العلمي الذي يفسّرها', el('small', null, '(' + fmt(sm[2]) + ' درجات)')), el('ol', { class: 'ex-why' }, why.map(i => el('li', null, el('p', null, el('b', null, AR(++n) + '. '), i.q), el('div', { class: 'ex-opts long' }, i.o.map((t, k) => el('span', null, el('i', null, LET[k]), t))), el('small', null, 'السبب:'), el('div', { class: 'ex-opts long' }, i.r.map((x, k) => el('span', null, el('i', null, AR(k + 1)), x[0]))))))));
    kids.push(el('footer', { class: 'ex-pf' }, el('span', null, 'انتهت الأسئلة — مع تمنياتنا بالتوفيق'), el('span', null, 'معلم المادة: ' + (cur.teacher || ''))));
    const key = { mcq: mcq.map(m => m.ans), tf: tf.map(q => q.a === 't' ? '✓' : '✗'), why: why.map(i => [LET[i.a], AR(i.r.findIndex(x => x[1] === null) + 1)]) };
    return { node: el('article', { class: 'ex-paper' }, kids), key };
  }
  function keyNode(c, A, B) {
    const row = (lab, k) => { let n = 0; return el('div', { class: 'ex-krow' }, el('h3', null, 'النموذج (' + lab + ')'), el('div', { class: 'ex-kg' }, k.mcq.map(a => el('span', null, el('b', null, AR(++n)), a)), k.tf.map(a => el('span', null, el('b', null, AR(++n)), a)), k.why.map(([a, r]) => el('span', { class: 'w' }, el('b', null, AR(++n)), a + ' + السبب ' + r)))); };
    return el('article', { class: 'ex-paper ex-key' }, el('h1', { class: 'ex-t' }, 'مفتاح الإجابة — ' + c.title), row('أ', A.key), row('ب', B.key), el('p', { class: 'ex-ins' }, 'في أسئلة «اختر وعلّل»: درجة للإجابة الصحيحة ودرجة للسبب الصحيح. الإجابة الصحيحة مع سبب خاطئ تكشف مفهومًا خاطئًا يستحق المعالجة.'));
  }
  function specNode(E, c) {
    const pt = points(E, c), cell = (id, lv) => E.all.filter(q => q.lesson === id && q.lv === lv);
    const tot = lv => E.all.filter(q => q.lv === lv).length;
    const marksOf = arr => arr.reduce((a, q) => a + (q.kind === 'why' ? 2 : 1) * pt, 0);
    const mx = Math.max(1, ...c.ls.flatMap(id => Object.keys(LV).map(lv => cell(id, lv).length)));
    return el('div', { class: 'ex-spec' }, el('table', null, el('thead', null, el('tr', null, el('th', null, 'الدرس'), el('th', null, 'الوزن'), Object.values(LV).map(([t, col]) => el('th', { style: '--c:' + col }, t)), el('th', null, 'الأسئلة'), el('th', null, 'الدرجة'), el('th', null, 'النسبة'))),
      el('tbody', null, c.ls.map(id => { const all = E.all.filter(q => q.lesson === id); return el('tr', null, el('td', null, X.lessonName(id)), el('td', null, AR(+c.w[id] || 2)), Object.keys(LV).map(lv => { const k = cell(id, lv).length; return el('td', { class: 'hm', style: '--a:' + (k / mx) + ';--c:' + LV[lv][1] }, k ? AR(k) : '—'); }), el('td', null, AR(all.length)), el('td', null, AR(+marksOf(all).toFixed(1))), el('td', null, AR(Math.round(marksOf(all) / c.marks * 100)) + '٪')); })),
      el('tfoot', null, el('tr', null, el('td', null, 'المجموع'), el('td'), Object.keys(LV).map(lv => el('td', null, AR(tot(lv)) + ' (' + AR(Math.round(tot(lv) / Math.max(1, E.all.length) * 100)) + '٪)')), el('td', null, AR(E.all.length)), el('td', null, AR(c.marks)), el('td', null, '١٠٠٪')))));
  }

  /* ---------------- الواجهة ---------------- */
  const blueprint = () => X.svg(520, 420, `<defs><pattern id="bpg" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="rgba(147,197,253,.18)"/></pattern><linearGradient id="bpp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#e2e8f0"/></linearGradient><filter id="bps"><feDropShadow dx="0" dy="16" stdDeviation="14" flood-opacity=".5"/></filter></defs>
    <rect width="520" height="420" fill="url(#bpg)" rx="24"/>
    <g filter="url(#bps)" transform="rotate(-8 230 230)"><rect x="110" y="70" width="230" height="300" rx="8" fill="url(#bpp)"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${140}" y="${130 + i * 26}" width="${i % 3 ? 160 : 120}" height="8" rx="4" fill="#cbd5e1"/>`).join('')}<text x="326" y="110" text-anchor="start" font-size="18" font-weight="900" fill="#1e3a8a" font-family="Alexandria,Readex Pro,Tahoma" direction="rtl">النموذج (أ)</text></g>
    <g filter="url(#bps)" transform="rotate(6 300 240)"><rect x="190" y="80" width="230" height="300" rx="8" fill="url(#bpp)"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<circle cx="${398}" cy="${144 + i * 26}" r="6" fill="none" stroke="#94a3b8" stroke-width="2"/><rect x="${222}" y="${140 + i * 26}" width="${i % 2 ? 150 : 160}" height="8" rx="4" fill="#cbd5e1"/>`).join('')}<text x="404" y="122" text-anchor="start" font-size="18" font-weight="900" fill="#1e3a8a" font-family="Alexandria,Readex Pro,Tahoma" direction="rtl">النموذج (ب)</text>
      <g transform="rotate(-14 330 330)"><circle cx="330" cy="330" r="44" fill="none" stroke="#16a34a" stroke-width="5"/><circle cx="330" cy="330" r="36" fill="none" stroke="#16a34a" stroke-width="2"/><text x="330" y="337" text-anchor="middle" font-size="18" font-weight="900" fill="#16a34a" font-family="Alexandria,Readex Pro,Tahoma">مُعتمد</text></g></g>
    <g stroke="#93c5fd" stroke-width="2" fill="none" opacity=".8"><path d="M40 60h70M40 60v40M480 360h-70M480 360v-40"/><circle cx="460" cy="70" r="30" stroke-dasharray="4 6"/><path d="M440 70h40M460 50v40"/></g>`);
  async function view() {
    const c = cfg();
    const preview = el('div', { class: 'ex-prev' }, el('p', { class: 'sx-empty' }, '⏳ جارٍ تجهيز النموذج…'));
    const tabs = el('div', { class: 'sx-seg ex-tabs' }), spec = el('div', { class: 'ex-specw' }), warn = el('div');
    let E = null, A = null, B = null, tab = 'أ';
    const regen = async () => { put(c); E = await build(c); A = paper(E, c, 'أ'); B = paper(E, c, 'ب'); paint(); };
    const paint = () => { tabs.replaceChildren(...[['أ', 'النموذج (أ)'], ['ب', 'النموذج (ب)'], ['k', 'مفتاح الإجابة']].map(([k, t]) => el('button', { type: 'button', class: tab === k ? 'on' : '', onclick: () => { tab = k; paint(); } }, t)));
      preview.replaceChildren(tab === 'k' ? keyNode(c, A, B) : (tab === 'أ' ? A : B).node);
      spec.replaceChildren(specNode(E, c)); const sh = E.short;
      warn.replaceChildren(sh.mcq + sh.tf + sh.why > 0 ? el('p', { class: 'sx-msg warn' }, '⚠️ بنك الأسئلة في الدروس المختارة لا يكفي العدد المطلوب: نقص ' + [sh.mcq ? AR(sh.mcq) + ' اختيار' : '', sh.tf ? AR(sh.tf) + ' صواب وخطأ' : '', sh.why ? AR(sh.why) + ' اختر وعلّل' : ''].filter(Boolean).join('، ') + '. أضف دروسًا أو قلّل العدد.') : ''); };
    const deb = (() => { let t; return () => { clearTimeout(t); t = setTimeout(regen, 250); }; })();
    const inp = (lab, k, type = 'text', attrs = {}) => { const i = el('input', Object.assign({ class: 'sx-in', type, value: c[k] }, attrs)); i.oninput = () => { c[k] = type === 'number' ? +i.value : i.value; deb(); }; return el('label', { class: 'ex-f' }, el('span', null, lab), i); };
    const lessons = el('div', { class: 'ex-ls' }, X.UNITS.map(([u, n, ls], ui) => el('div', { class: 'ex-u' }, el('b', null, AR(ui + 6) + ' • ' + n), el('div', null, ls.map(id => { const on = c.ls.includes(id), info = PF.info(id) || {};
      const w = el('input', { type: 'number', min: 1, max: 9, value: c.w[id] || 2, class: 'ex-w ltr', title: 'عدد الحصص (الوزن)', 'aria-label': 'وزن ' + (info.title || id) }); w.onclick = e => e.stopPropagation(); w.oninput = () => { c.w[id] = +w.value; deb(); };
      return el('button', { type: 'button', class: 'ex-l' + (on ? ' on' : ''), onclick: e => { if (e.target === w) return; const i = c.ls.indexOf(id); i >= 0 ? c.ls.splice(i, 1) : c.ls.push(id); c.ls.sort(); e.currentTarget.classList.toggle('on'); if (!c.ls.length) { c.ls.push(id); e.currentTarget.classList.add('on'); } deb(); } }, el('span', null, AR(info.code || '') + ' ' + (info.title || id)), w); })))));
    const donut = el('div', { class: 'ex-donut' }); const sliders = el('div', { class: 'ex-mix' });
    const paintMix = () => { const k = c.mix.k, a = c.mix.a; donut.style.background = `conic-gradient(${LV.k[1]} 0 ${k}%,${LV.a[1]} ${k}% ${k + a}%,${LV.r[1]} ${k + a}% 100%)`; donut.replaceChildren(el('b', null, AR(c.mix.r) + '٪'), el('small', null, 'استدلال')); };
    Object.keys(LV).forEach(lv => { const s = el('input', { type: 'range', min: 0, max: 100, step: 5, value: c.mix[lv], style: '--c:' + LV[lv][1] }), v = el('b', null, AR(c.mix[lv]) + '٪');
      s.oninput = () => { c.mix[lv] = +s.value; const others = Object.keys(LV).filter(x => x !== lv), rest = 100 - c.mix[lv], sum = others.reduce((a, x) => a + c.mix[x], 0) || 1; others.forEach(x => { c.mix[x] = Math.round(c.mix[x] / sum * rest / 5) * 5; }); const fix = 100 - Object.values(c.mix).reduce((a, b) => a + b, 0); c.mix[others[0]] += fix; sliders.querySelectorAll('input').forEach((ii, j) => { const kk = Object.keys(LV)[j]; ii.value = c.mix[kk]; ii.nextSibling.textContent = AR(c.mix[kk]) + '٪'; }); paintMix(); deb(); };
      sliders.append(el('label', { class: 'ex-sl', style: '--c:' + LV[lv][1] }, el('span', null, LV[lv][0]), s, v)); });
    paintMix();
    const counts = el('div', { class: 'ex-counts' }, [['mcq', 'اختيار من متعدد', 0, 40], ['tf', 'صواب وخطأ', 0, 30], ['why', 'اختر وعلّل', 0, 6]].map(([k, t, mn, mxx]) => { const v = el('b', null, AR(c.n[k])); const set = d => { c.n[k] = Math.max(mn, Math.min(mxx, c.n[k] + d)); v.textContent = AR(c.n[k]); deb(); };
      return el('div', { class: 'ex-cnt' }, el('span', null, t), el('div', null, el('button', { type: 'button', onclick: () => set(-1), 'aria-label': 'إنقاص' }, '−'), v, el('button', { type: 'button', onclick: () => set(1), 'aria-label': 'زيادة' }, '+'))); }));
    const pr = (lab, fn) => X.btn(lab, fn);
    X.page('exam', 'صانع الاختبارات',
      X.hero({ key: 'exam', chip: ['printer', 'من الفكرة إلى الورقة في دقيقة'], small: 'صانع', big: 'الاختبارات', lead: 'اختر الدروس ووزنها والمستويات المعرفية، فيُبنى جدول المواصفات تلقائيًا، ونموذجان متكافئان بترتيب مختلف للأسئلة والبدائل، ومفتاح الإجابة — بترويسة رسمية جاهزة للطباعة.', stats: [['layers', '٢', 'نموذجان متكافئان'], ['chart', '٣', 'مستويات معرفية'], ['check', 'تلقائي', 'مفتاح الإجابة']], art: blueprint() }),
      el('div', { class: 'ex-work' },
        el('aside', { class: 'ex-side xs-rv' },
          el('section', { class: 'ex-step' }, el('span', { class: 'ex-sn' }, '١'), el('h3', null, 'بيانات الاختبار'), inp('العنوان', 'title'), el('div', { class: 'ex-2' }, inp('الزمن (دقيقة)', 'dur', 'number', { min: 5, max: 180 }), inp('الدرجة الكلية', 'marks', 'number', { min: 5, max: 100 })), inp('الفصل/الفترة', 'term')),
          el('section', { class: 'ex-step' }, el('span', { class: 'ex-sn' }, '٢'), el('h3', null, 'الدروس ووزنها'), el('small', { class: 'xs-muted' }, 'الرقم بجانب الدرس = عدد حصصه (يحدد نصيبه من الأسئلة).'), lessons),
          el('section', { class: 'ex-step' }, el('span', { class: 'ex-sn' }, '٣'), el('h3', null, 'المستويات المعرفية'), el('div', { class: 'ex-mixw' }, donut, sliders)),
          el('section', { class: 'ex-step' }, el('span', { class: 'ex-sn' }, '٤'), el('h3', null, 'عدد الأسئلة'), counts, el('div', { class: 'sx-acts' }, X.btn('🎲 تبديل الأسئلة', () => { c.seed++; regen(); }, 'pri')))),
        el('main', { class: 'ex-main xs-rv' },
          el('section', { class: 'xpanel' }, el('div', { class: 'ex-h' }, X.icn('chart'), el('h2', null, 'جدول المواصفات'), el('small', null, 'يُحدَّث مع كل تغيير')), spec, warn),
          el('section', { class: 'xpanel' }, el('div', { class: 'ex-h' }, X.icn('printer'), el('h2', null, 'المعاينة'), tabs), el('div', { class: 'sx-acts ex-pacts' }, pr('🖨️ اطبع النموذج (أ)', () => X.printDoc(A.node, 'exam')), pr('🖨️ اطبع النموذج (ب)', () => X.printDoc(B.node, 'exam')), pr('🔑 اطبع المفتاح', () => X.printDoc(keyNode(c, A, B), 'exam')), pr('📊 اطبع جدول المواصفات', () => X.print('جدول المواصفات — ' + c.title, specNode(E, c)))), preview))));
    regen();
  }
  PF.routes.exam = () => view();
})();
