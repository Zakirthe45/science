/* =====================================================
   pf-pool.js — مخزن الأسئلة الموحّد للألعاب الكبرى
   يحصد من كل درس: أسئلة البنك + المصطلحات + التوصيل + التصنيف + العيادة
   + أكمل الفراغ + أسئلة الصور + تحدي النجوم + الترتيب، ويقسّمها إلى فئات مفاهيمية
   يستخدمه: سين جيم، الألعاب ثلاثية الأبعاد، بطاقات الكاميرا، استوديو المعلم
   ===================================================== */
(function () {
  'use strict';
  const W = window, PF = W.PF;
  const strip = s => PF.strip(s).replace(/\s+/g, ' ').trim();
  const clean = s => strip(s).replace(/^[\p{Extended_Pictographic}️‍\s]+/u, '').trim();
  /* ترتيب ثابت (لا يتغير بين التحديثات) */
  const det = (arr, key) => PF.seeded(arr, [...String(key)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483647, 7));
  const uniq = a => [...new Set(a.filter(Boolean))];
  /* بناء خيارات: الصحيح + مشتتات من القائمة */
  const optsWith = (right, pool, key, n = 4) => {
    const others = det(uniq(pool).filter(x => x !== right), key).slice(0, n - 1);
    const o = det([right].concat(others), key + '#');
    return { opts: o, ai: o.indexOf(right) };
  };
  const CONCEPT = ['explain', 'anatomy', 'flips', 'compare', 'sim', 'scene', 'expert', 'predictReveal'];
  const TYPED = {
    terms: ['🔤', 'مصطلحات علمية'], fix: ['🩺', 'عيادة الأخطاء'], blank: ['✍️', 'أكمل الفراغ'],
    eye: ['👁️', 'عين العالم'], think: ['⭐', 'تحدّي العقول'], prev: ['🔁', 'تذكّر وراجع'], final: ['🏁', 'التحدي الختامي']
  };
  PF.TYPED = TYPED;

  PF.qpool = L => {
    if (L.__pool) return L.__pool;
    const id = L.meta.id, dir = 'img/' + L.meta.imgDir + '/', info = PF.info(id) || {}, cover = info.cover || '';
    const out = [], cats = {};
    const img = f => !f ? '' : /^(img|https?:|data:)/.test(f) ? f : dir + f;
    const cat = (key, name, ic, im) => { if (!cats[key]) cats[key] = { key: id + ':' + key, lesson: id, name, ic, img: im || '', n: 0 }; return cats[key]; };
    /* الفئة المفاهيمية لكل شريحة = أقرب شريحة شرح قبلها في المقطع نفسه */
    const conceptOf = [];
    let curC = null, curSec = null;
    L.slides.forEach((s, i) => {
      if (s.section !== curSec) { curSec = s.section; curC = null; }
      if (CONCEPT.includes(s.type) && /^g\d$/.test(s.section)) {
        const im = s.img || (s.cards && (s.cards.find(c => c.img) || {}).img) || (s.parts && s.pops && s.pops.find(p => /\.(png|jpe?g|webp)$/i.test(p))) || '';
        curC = { key: s.id, name: clean(s.title).replace(/^(المعلم الصغير|فرق الخبراء|شرح تفاعلي|مختبر)\s*[:：]\s*/, ''), img: img(im) };
      }
      conceptOf[i] = curC;
    });
    const catFor = (si, fallback) => {
      const s = L.slides[si]; if (!s) return cat(fallback, TYPED[fallback][1], TYPED[fallback][0]);
      if (s.section === 'start') return cat('prev', TYPED.prev[1], TYPED.prev[0]);
      if (s.section === 'end') return cat('final', TYPED.final[1], TYPED.final[0]);
      const c = conceptOf[si]; if (c) return cat(c.key, c.name, '💡', c.img);
      return cat(s.section, 'الهدف ' + (s.section === 'g1' ? 'الأول' : 'الثاني'), '🎯');
    };
    const slideIdx = sid => L.slides.findIndex(s => s.id === sid);
    const add = (c, q) => { c.n++; out.push(Object.assign({ lesson: id, cat: c.key, catName: c.name, catIc: c.ic, catImg: c.img, obj: 'x' }, q)); };

    /* ١) بنك الأسئلة (اختيار من متعدد + صح وخطأ) */
    PF.bank(L).forEach(b => {
      if (/^hw/.test(b.id)) return; /* أسئلة الواجب تبقى للواجب */
      const si = slideIdx(b.slide), s = L.slides[si] || {};
      const opts = b.opts.map(o => strip(o.t).replace(/^[✔✘]\s*/, '')), ai = b.opts.findIndex(o => o.k === b.a);
      if (ai < 0) return;
      let diff = b.kind === 'tf' ? 1 : 1.4 + .2 * (opts.length - 2) + (strip(b.q).length > 90 ? .3 : 0);
      if (s.type === 'millionaire') diff = 1.6 + (+String(b.id).split('.').pop() || 0) * .3;
      if (s.type === 'clues') diff = 2.4;
      add(catFor(si, 'final'), { id: b.id, obj: b.obj, kind: b.kind, q: strip(b.q), opts, ai, a: opts[ai], why: strip(b.why || ''), optImg: b.opts.some(o => o.img) ? b.opts.map(o => o.img || '') : null, diff, src: s.type });
    });
    const allTerms = [];
    /* ٢) المصطلحات */
    const defs = (L.visualSummary || {}).defs || [];
    defs.forEach(d => allTerms.push(strip(d.t)));
    L.slides.forEach(s => (s.type === 'match' || s.type === 'memory') && (s.pairs || []).forEach(p => allTerms.push(strip(p.a))));
    const tc = cat('terms', TYPED.terms[1], TYPED.terms[0]);
    defs.forEach((d, i) => { const t = strip(d.t), o = optsWith(t, defs.map(x => strip(x.t)), id + 'def' + i); add(tc, { id: 'def' + i, kind: 'mcq', q: 'ما المصطلح العلمي الدال على: «' + strip(d.d) + '»؟', opts: o.opts, ai: o.ai, a: t, why: t + ': ' + strip(d.d), diff: 2, src: 'def' }); });
    L.slides.forEach((s, si) => {
      const c = () => catFor(si, 'terms');
      if (s.type === 'match' || s.type === 'memory') (s.pairs || []).forEach((p, i) => {
        const A = strip(p.a), B = strip(p.b), o = optsWith(A, s.pairs.map(x => strip(x.a)), s.id + i);
        add(s.type === 'memory' ? tc : c(), { id: s.id + '.p' + i, kind: 'mcq', q: (s.type === 'memory' ? 'ما الرمز أو المفهوم المطابق لـ: «' : 'أيّ مفهوم يوافق الوصف: «') + B + '»؟', opts: o.opts, ai: o.ai, a: A, why: A + ' ← ' + B, diff: 1.8, src: s.type });
      });
      /* ٣) التصنيف */
      if (s.type === 'sortcols') { const cols = s.cols.map(x => clean(x.h)); (s.items || []).forEach((it, i) => add(c(), { id: s.id + '.' + i, kind: 'mcq', q: 'صنّف: «' + strip(it.t) + '» — إلى أي مجموعة ينتمي؟', opts: cols, ai: it.c, a: cols[it.c], why: strip(it.why || ''), diff: 1.3 + (cols.length > 2 ? .3 : 0), src: 'sortcols' })); }
      /* ٤) العيادة: صحّح الكلمة */
      if (s.type === 'doctors') (s.patients || []).forEach((p, i) => {
        const m = p.match(/\[([^|\]]+)\|([^\]]+)\]/); if (!m) return;
        const o = det([strip(m[1]), strip(m[2])], s.id + i), right = strip(m[2]);
        add(cat('fix', TYPED.fix[1], TYPED.fix[0]), { id: s.id + '.' + i, kind: 'mcq', q: 'عالج الجملة: ' + strip(p.replace(m[0], '……')), opts: o, ai: o.indexOf(right), a: right, why: 'الجملة الصحيحة: ' + strip(p.replace(m[0], m[2])), diff: 1.8, src: 'doctors' });
      });
      /* ٥) أكمل الفراغ من فرق الخبراء */
      if (s.type === 'expert') (s.parts || []).forEach((pt, pi) => {
        const blanks = []; (pt.items || []).forEach(t => String(t).replace(/\{([^}]+)\}/g, (_, b) => blanks.push(strip(b))));
        (pt.items || []).forEach((t, ii) => {
          const m = String(t).match(/\{([^}]+)\}/); if (!m) return;
          const right = strip(m[1]), o = optsWith(right, blanks.concat((pt.extra || []).map(strip)), s.id + pi + ii);
          add(cat('blank', TYPED.blank[1], TYPED.blank[0]), { id: s.id + '.' + pi + '.' + ii, kind: 'mcq', q: 'أكمل: ' + strip(String(t).replace(m[0], '……').replace(/\{([^}]+)\}/g, '$1')), opts: o.opts, ai: o.ai, a: right, why: strip(String(t).replace(/[{}]/g, '')) + (pt.page ? ' (الكتاب ص' + PF.toAr(pt.page) + ')' : ''), diff: 2.2, src: 'expert' });
        });
      });
      /* ٦) أسئلة الصور */
      if (s.type === 'hotspot' && s.img) { const names = s.targets.map(t => strip(t.t)); s.targets.forEach((t, i) => { const o = optsWith(names[i], names, s.id + i); add(cat('eye', TYPED.eye[1], TYPED.eye[0], img(s.img)), { id: s.id + '.' + i, kind: 'mcq', q: 'ماذا يمثّل الموضع المشار إليه في الصورة؟', img: img(s.img), mark: { x: t.x, y: t.y }, opts: o.opts, ai: o.ai, a: names[i], why: strip(t.info || ''), diff: 2.2, src: 'hotspot' }); }); }
      if (s.type === 'tagdrop' && s.img) { const names = s.zones.map(z => strip(z.a)); s.zones.forEach((z, i) => { const o = optsWith(names[i], names.concat((s.decoys || []).map(strip)), s.id + i); add(cat('eye', TYPED.eye[1], TYPED.eye[0], img(s.img)), { id: s.id + '.' + i, kind: 'mcq', q: 'ما اسم الجزء المشار إليه في الصورة؟', img: img(s.img), mark: { x: z.x, y: z.y }, opts: o.opts, ai: o.ai, a: names[i], why: strip(s.hint || ''), diff: 2, src: 'tagdrop' }); }); }
      /* ٧) تحدي النجوم والترتيب (أسئلة مفتوحة) */
      if (s.type === 'stars') (s.levels || []).forEach((lv, i) => add(cat('think', TYPED.think[1], TYPED.think[0]), { id: s.id + '.' + i, kind: 'open', q: strip(lv.q), a: strip(lv.a), why: lv.bank ? 'كلمات مساعدة: ' + lv.bank.map(strip).join('، ') : '', diff: 2.4 + i * .3, src: 'stars' }));
      if (s.type === 'order' && (s.items || []).length >= 3) {
        const sh = det(s.items.map(strip), s.id + 'o'), L1 = 'أبجدهوزح';
        add(cat('think', TYPED.think[1], TYPED.think[0]), { id: s.id, kind: 'open', q: strip(s.q || s.title) + ' — رتّب: ' + sh.map((t, i) => '(' + L1[i] + ') ' + t).join('  '), a: s.items.map(t => '(' + L1[sh.indexOf(strip(t))] + ')').join(' ← '), why: strip(s.why || ''), diff: 3, src: 'order' });
      }
    });
    out.forEach(q => { q.key = q.lesson + '|' + q.id + '|' + q.obj; });
    const list = Object.values(cats).filter(c => c.n > 0);
    L.__pool = { items: out, cats: list };
    return L.__pool;
  };

  /* مخزن نطاق: درس Lxx أو وحدة Uxx أو المنهج all أو مجموعة المعلم set:ID */
  PF.poolScope = async scope => {
    scope = scope || 'all';
    if (/^set:/.test(scope)) { const S = (PF.studioSets ? PF.studioSets() : []).find(x => x.id === scope.slice(4)); return S ? PF.setPool(S) : { items: [], cats: [], title: 'مجموعة غير موجودة' }; }
    const ls = await PF.scopeLessons(scope);
    if (ls.length === 1) { const p = PF.qpool(ls[0]); return { items: p.items, cats: p.cats, title: 'الدرس ' + (PF.info(ls[0].meta.id) || {}).code + ': ' + ls[0].meta.title, lessons: ls }; }
    /* وحدة أو منهج: كل درس فئة، والفئات النوعية مدمجة */
    const items = [], cats = [], merged = {};
    const isUnit = /^U\d+$/.test(scope);
    ls.forEach(L => {
      const p = PF.qpool(L), inf = PF.info(L.meta.id) || {}, u = PF.unit(inf.unit) || {};
      const key = isUnit ? 'L:' + L.meta.id : 'U:' + inf.unit;
      if (!merged[key]) { merged[key] = { key, name: isUnit ? L.meta.title : (u.title || inf.unit), ic: isUnit ? '📘' : (u.icon || '📚'), img: inf.cover || '', n: 0 }; cats.push(merged[key]); }
      p.items.forEach(q => {
        const tk = Object.keys(TYPED).find(k => q.cat === q.lesson + ':' + k);
        const ck = tk && ['terms', 'eye', 'think', 'fix'].includes(tk) ? 'T:' + tk : key;
        if (!merged[ck]) { merged[ck] = { key: ck, name: TYPED[tk][1], ic: TYPED[tk][0], img: q.catImg || '', n: 0 }; cats.push(merged[ck]); }
        merged[ck].n++; items.push(Object.assign({}, q, { cat: ck, catName: merged[ck].name, catIc: merged[ck].ic, catImg: merged[ck].img }));
      });
    });
    const u = isUnit ? PF.unit(scope) : null;
    return { items, cats, title: u ? 'الوحدة: ' + u.title : 'المنهج كاملاً', lessons: ls };
  };
  /* أسئلة اختيار قصيرة صالحة للألعاب الحركية (ثلاثية الأبعاد / البطاقات) */
  PF.mcqOnly = (items, maxOpts = 3, maxLen = 46) => items.filter(q => q.opts && q.opts.length >= 2 && q.ai >= 0 && !q.optImg).map(q => {
    const right = q.opts[q.ai]; let o = q.opts.slice();
    if (o.length > maxOpts) o = PF.shuffle([right].concat(PF.shuffle(o.filter(x => x !== right)).slice(0, maxOpts - 1)));
    return Object.assign({}, q, { opts: o, ai: o.indexOf(right) });
  }).filter(q => q.opts.every(t => t.length <= maxLen));
})();
