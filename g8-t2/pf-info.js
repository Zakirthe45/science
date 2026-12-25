/* =====================================================
   pf-info.js — قسم «الإنفوجرافيك والملخصات البصرية»
   إنفوجرافيك مستقل لكل درس يُبنى من محتوى الدرس المعتمد (الكتاب المدرسي):
   الفكرة الأساسية، الأهداف، المفاهيم المصورة، رسم توضيحي مُسمّى، المصطلحات، المراحل،
   المقارنات، العلاقات (السبب ← النتيجة)، تطبيقات من البحرين، معلومات مهمة وأخطاء شائعة، اختبر فهمك
   لكل درس: هوية بصرية (ألوان + زخرفة الفصل + تخطيط من ثلاثة) — وملف PDF مستقل في pdf/infographics/
   المسارات: #/info   #/info/<Lxx>
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF;
  const h = (...a) => PF.h(...a), toAr = x => PF.toAr(x);
  const rich = s => String(s == null ? '' : s).replace(/<(?!\/?(b|u|sub|sup|br)\b)[^>]*>/gi, '');
  const txt = s => PF.strip(s).replace(/\s+/g, ' ').trim();
  const AL = 'أبجدهوزحطي';
  /* زخرفة كل فصل (SVG خفيف يعبّر عن موضوعه) */
  const MOTIF = {
    U6: c => `<svg xmlns='http://www.w3.org/2000/svg' width='240' height='80'><path d='M0 40 Q30 5 60 40 T120 40 T180 40 T240 40' fill='none' stroke='${c}' stroke-width='2' opacity='.35'/><path d='M0 60 Q30 35 60 60 T120 60 T180 60 T240 60' fill='none' stroke='${c}' stroke-width='1.4' opacity='.25'/></svg>`,
    U7: c => `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='104'><path d='M30 2 L90 2 L120 52 L90 102 L30 102 L0 52 Z' fill='none' stroke='${c}' stroke-width='1.6' opacity='.28'/><circle cx='60' cy='52' r='6' fill='${c}' opacity='.25'/></svg>`,
    U8: c => `<svg xmlns='http://www.w3.org/2000/svg' width='160' height='120'><g fill='${c}' opacity='.3'><circle cx='30' cy='30' r='9'/><circle cx='80' cy='55' r='12'/><circle cx='130' cy='25' r='7'/><circle cx='60' cy='100' r='6'/></g><g stroke='${c}' stroke-width='2' opacity='.25'><line x1='30' y1='30' x2='80' y2='55'/><line x1='80' y1='55' x2='130' y2='25'/><line x1='80' y1='55' x2='60' y2='100'/></g></svg>`,
    U9: c => `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='120'><path d='M30 70 a22 22 0 0 1 40 -14 a28 28 0 0 1 52 8 a18 18 0 0 1 2 36 H34 a18 18 0 0 1 -4 -30z' fill='${c}' opacity='.18'/><path d='M160 20 q8 14 0 22 q-8 -8 0 -22z' fill='${c}' opacity='.3'/></svg>`,
    U10: c => `<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80'><path d='M0 0 H80 M0 0 V80' stroke='${c}' stroke-width='1' opacity='.25'/><path d='M10 60 L70 20' stroke='${c}' stroke-width='2' opacity='.3' stroke-dasharray='6 5'/></svg>`
  };
  const motifUrl = (u, c) => 'url("data:image/svg+xml;utf8,' + encodeURIComponent((MOTIF[u] || MOTIF.U6)(c)) + '")';

  /* ---------- بناء الإنفوجرافيك ---------- */
  async function build(id, mode) {
    const L = await PF.lesson(id), inf = PF.info(id), u = PF.unit(inf.unit), V = L.visualSummary || {};
    const idx = PF.READY().findIndex(l => l.id === id), variant = idx % 3, dir = 'img/' + L.meta.imgDir + '/';
    const im = f => !f ? '' : /^(img|data:|https?:)/.test(f) ? f : dir + f;
    const used = new Set(); const take = f => { f = im(f); if (!f || used.has(f)) return ''; used.add(f); return f; };
    const heroImg = (String(V.heroArt || '').match(/src="([^"]+)"/) || [])[1];
    const heroCap = txt((String(V.heroArt || '').match(/<figcaption>([\s\S]*?)<\/figcaption>/) || [])[1] || '');
    const cA = u.color, cB = u.color2;
    const sec = (ic, title, cls, ...kids) => h('section', { class: 'ig-sec ' + (cls || '') }, h('h2', { class: 'ig-h' }, h('span', { class: 'ig-hi' }, ic), title), ...kids);
    const parts = [];
    /* حجز صور الرسوم المسمّاة أولاً حتى لا تتكرر صورة في الإنفوجرافيك */
    const reserved = new Set(); L.slides.forEach(s => { if (s.type === 'anatomy' && s.img) reserved.add(im(s.img)); });
    if (V.diagram) { const m = String(V.diagram.art || '').match(/href="([^"]+)"/); if (m) reserved.add(im(m[1])); }
    const exImgs = new Set(L.slides.filter(s => s.type === 'explain' && s.img).map(s => im(s.img)));
    const cands = [inf.cover, heroImg].concat(L.slides.filter(s => ['cover', 'closing', 'scene', 'predictReveal'].includes(s.type)).map(s => s.img), L.slides.filter(s => s.img && !['explain', 'anatomy'].includes(s.type)).map(s => s.img)).map(im).filter(f => f && /\.(jpe?g|png|webp)$/i.test(f) && !reserved.has(f) && !exImgs.has(f));
    /* ١) الغلاف */
    const hero = cands.length ? take(cands[0]) : '';
    parts.push(h('header', { class: 'ig-hero v' + variant + (hero ? '' : ' noimg'), style: `--mot:${motifUrl(u.id, '#ffffff')}` },
      h('div', { class: 'ig-hero-t' },
        h('div', { class: 'ig-kick' }, h('span', null, 'الفصل ' + toAr(u.num) + ': ' + u.title), h('span', null, 'الدرس ' + inf.code + (inf.part ? ' ' + inf.part : '')), h('span', null, '📖 ص ' + inf.pages)),
        h('h1', null, L.meta.title),
        h('p', { class: 'ig-main', html: rich(V.mainIdea || '') }),
        (L.meta.objectives || []).length ? h('div', { class: 'ig-goals' }, h('b', null, '🎯 بعد هذا الدرس أستطيع أن:'), h('ol', null, L.meta.objectives.map(o => h('li', { html: rich(o) })))) : null),
      hero ? h('figure', { class: 'ig-hero-f' }, h('img', { src: hero, alt: L.meta.title }), heroCap && heroImg && im(heroImg) === hero ? h('figcaption', null, heroCap.replace(/^📖\s*/, '')) : null) : null));
    /* ٢) خريطة المفاهيم المصغّرة */
    if ((V.concepts || []).length) parts.push(sec('🧠', 'كلمات الدرس المفتاحية', 'ig-cmap', h('div', { class: 'ig-cm' }, h('div', { class: 'ig-cm-c' }, L.meta.title), V.concepts.map((c, i) => h('span', { class: 'ig-cm-n', style: '--i:' + i }, txt(c))))));
    /* ٣) المفاهيم مصوّرة (من شرائح الشرح) */
    const ex = L.slides.filter(s => s.type === 'explain' && (s.points || []).length);
    if (ex.length) parts.push(sec('💡', 'الأفكار العلمية الرئيسة', 'ig-ideas v' + variant, ...ex.map((s, k) => { const f = take(s.img);
      return h('article', { class: 'ig-idea' + (k % 2 ? ' alt' : '') }, f ? h('figure', null, h('img', { src: f, alt: txt(s.title), loading: 'lazy' }), s.cap ? h('figcaption', null, txt(s.cap)) : null) : null,
        h('div', { class: 'ig-idea-b' }, h('h3', null, txt(s.title)), h('ul', null, s.points.map(p => h('li', { style: p.tc ? '--pc:' + p.tc : '' }, h('i', null, p.ic || '•'), h('div', null, h('b', null, txt(p.h)), h('span', { html: rich(p.t) })))))));
    })));
    /* ٤) رسم توضيحي مُسمّى: شرائح التشريح ثم مخطط الملخص */
    const diag = [];
    L.slides.filter(s => s.type === 'anatomy' && s.img && (s.pins || []).length).forEach(s => { const f = take(s.img); if (f) diag.push({ f, title: txt(s.title), cap: txt(s.cap || ''), pts: s.pins.map(p => ({ x: p.x, y: p.y, t: txt(p.t), d: txt(p.d), c: p.tc })) }); });
    if (V.diagram && (V.diagram.spots || []).length) { const m = String(V.diagram.art || '').match(/href="([^"]+)"/), f = m && take(m[1]), vb = V.diagram.vb || [100, 100]; if (f) diag.push({ f, title: txt(V.diagram.title).replace(/^مخطط تفاعلي:\s*/, ''), pts: V.diagram.spots.map(p => ({ x: p.x / vb[0] * 100, y: p.y / vb[1] * 100, t: txt(p.t), d: txt(p.d) })) }); }
    diag.slice(0, 2).forEach(dg => parts.push(sec('🔬', 'رسم توضيحي: ' + dg.title, 'ig-diag', h('div', { class: 'ig-dg' },
      h('div', { class: 'ig-dg-img' }, h('img', { src: dg.f, alt: dg.title, loading: 'lazy' }), dg.pts.map((p, i) => h('span', { class: 'ig-pin', style: `left:${p.x}%;top:${p.y}%;${p.c ? '--pc:' + p.c : ''}` }, toAr(i + 1)))),
      h('ol', { class: 'ig-legend' }, dg.pts.map((p, i) => h('li', { style: p.c ? '--pc:' + p.c : '' }, h('i', null, toAr(i + 1)), h('div', null, h('b', null, p.t), p.d ? h('span', null, p.d) : null))))), dg.cap ? h('p', { class: 'ig-cap' }, '📖 ' + dg.cap) : null)));
    /* ٥) المصطلحات */
    const G = (W.PLATDATA || {}).glossary || [];
    const en = t => { const g = (Array.isArray(G) ? G : Object.entries(G)).find(e => e[0] === t); return g ? g[1][0] : ''; };
    if ((V.defs || []).length) parts.push(sec('📚', 'المصطلحات العلمية', 'ig-terms', h('div', { class: 'ig-tg' }, V.defs.map((d, i) => h('div', { class: 'ig-term' }, h('div', { class: 'ig-tt' }, h('b', null, txt(d.t)), en(txt(d.t)) ? h('em', { dir: 'ltr' }, en(txt(d.t))) : null), h('p', { html: rich(d.d) }))))));
    /* ٦) الوظائف/الأنواع من بطاقات المعلم الصغير أو الملخص */
    const fl = L.slides.find(s => s.type === 'flips' && (s.cards || []).every(c => c.t));
    const fn = fl ? { title: txt(fl.title).replace(/^المعلم الصغير:\s*/, ''), items: fl.cards.map(c => ({ ic: c.e && c.e.length < 5 ? c.e : '', h: txt(c.h), t: rich(c.t), c: c.tc })) } : (V.functions || []).length ? { title: txt(V.functionsTitle || 'أبرز ما يميّز الموضوع'), items: V.functions.map(f => ({ h: txt(f.h), t: rich(f.t) })) } : null;
    if (fn) parts.push(sec('🧩', fn.title, 'ig-fn', h('div', { class: 'ig-fg', style: '--n:' + Math.min(4, fn.items.length) }, fn.items.map((f, i) => h('div', { class: 'ig-f', style: f.c ? '--pc:' + f.c : '' }, h('span', { class: 'ig-fi' }, f.ic || toAr(i + 1)), h('b', null, f.h), h('p', { html: f.t }))))));
    /* ٧) المراحل والعمليات */
    if (V.process && (V.process.steps || []).length) { const cyc = /دورة|الدورة/.test(V.process.title || '');
      parts.push(sec(cyc ? '🔄' : '➡️', txt(V.process.title), 'ig-proc' + (cyc ? ' cyc' : ''), h('ol', { class: 'ig-steps' }, V.process.steps.map((s, i) => h('li', null, h('i', null, toAr(i + 1)), h('b', null, txt(s.h)), h('span', { html: rich(s.t) }))))));
    }
    const ord = L.slides.find(s => s.type === 'order' && (s.items || []).length >= 3);
    const words = t => new Set(txt(t).split(/[\s،.]+/).filter(w => w.length > 2));
    const overlap = (() => { if (!ord || !V.process) return 0; const A = words(ord.items.join(' ')), B = words(V.process.steps.map(x => x.h + ' ' + x.t).join(' ')); let n = 0; A.forEach(w => { if (B.has(w)) n++; }); return n / Math.max(1, Math.min(A.size, B.size)); })();
    if (ord && overlap < .3) parts.push(sec('🪜', txt(ord.title).replace(/^(رتّب|رتّبوا|ترتيب)[^:：]*[:：]\s*/, '') || 'التسلسل الصحيح', 'ig-seq', ord.q ? h('p', { class: 'ig-note' }, h('span', { html: rich(ord.q) })) : null, h('ol', { class: 'ig-seql' }, ord.items.map((t, i) => h('li', null, h('i', null, toAr(i + 1)), h('span', { html: rich(t) })))), ord.why ? h('p', { class: 'ig-note' }, '💡 ', h('span', { html: rich(ord.why) })) : null));
    /* ٨) المقارنات */
    const cmpS = L.slides.find(s => s.type === 'compare' && (s.cols || []).length >= 2);
    if (cmpS) parts.push(sec('⚖️', txt(cmpS.title), 'ig-cmp2', h('div', { class: 'ig-vs', style: '--n:' + cmpS.cols.length }, cmpS.cols.map(c => h('div', { class: 'ig-vsc', style: '--pc:' + (c.tc || cA) }, h('h3', null, txt(c.h)), h('dl', null, c.rows.map(r => [h('dt', null, txt(r[0])), h('dd', { html: rich(r[1]) })]).flat()))))));
    const simT = (a, b) => { const A = words(a), B = words(b); let n = 0; A.forEach(w => { if (B.has(w)) n++; }); return n / Math.max(1, Math.min(A.size, B.size)); };
    if (V.compare && (V.compare.rows || []).length && (!cmpS || simT(V.compare.title, cmpS.title) < .5)) parts.push(sec('📊', txt(V.compare.title), 'ig-cmp', h('table', { class: 'ig-tab' }, h('thead', null, h('tr', null, V.compare.head.map(t => h('th', null, txt(t))))), h('tbody', null, V.compare.rows.map(r => h('tr', null, r.map((c, k) => h(k ? 'td' : 'th', { html: rich(c) }))))))));
    /* ٩) العلاقات: السبب ← النتيجة + من حياتنا */
    const pr = L.slides.find(s => s.type === 'predict'), rv = L.slides.find(s => s.type === 'predictReveal');
    if (pr && rv && rv.explain) { const right = (pr.options || []).find(o => o.k === pr.correct), sc = L.slides.find(x => x.type === 'scene' && x.img), relImg = take(rv.img) || (sc ? take(sc.img) : '');
      parts.push(sec('🔗', 'فكّر ثم اكتشف: العلاقة العلمية', 'ig-rel', h('div', { class: 'ig-rel-g' },
        h('div', { class: 'ig-rq' }, h('small', null, 'السؤال'), h('p', { html: rich(pr.q) }), relImg ? h('img', { src: relImg, alt: '', loading: 'lazy' }) : null), h('div', { class: 'ig-arrow' }, '←'),
        h('div', { class: 'ig-ra' }, h('small', null, 'التفسير العلمي'), right ? h('b', { html: '✅ ' + rich(right.t) }) : null, h('p', { html: rich(rv.explain) }))),
        rv.life ? h('div', { class: 'ig-life' }, h('span', null, '🇧🇭'), h('div', null, h('b', null, 'من حياتنا في البحرين'), h('p', { html: rich(rv.life) }))) : null));
    }
    /* ١٠) معلومات مهمة وأخطاء شائعة */
    const docs = []; L.slides.filter(s => s.type === 'doctors').forEach(s => (s.patients || []).forEach(p => { const m = p.match(/\[([^|\]]+)\|([^\]]+)\]/); if (m) docs.push({ bad: rich(p.replace(m[0], '<s>' + m[1] + '</s>')), good: rich(p.replace(m[0], '<b>' + m[2] + '</b>')) }); }));
    if ((V.remember || []).length || docs.length) parts.push(sec('⚠️', 'انتبه! معلومات مهمة لا تخلط بينها', 'ig-warn', h('div', { class: 'ig-wg' },
      (V.remember || []).length ? h('ul', { class: 'ig-rem' }, V.remember.map(r => h('li', { html: rich(r) }))) : null,
      docs.length ? h('div', { class: 'ig-docs' }, docs.slice(0, 4).map(d => h('div', { class: 'ig-doc' }, h('p', { class: 'no' }, h('i', null, '✗'), h('span', { html: d.bad.replace(/<s>/g, '<del>').replace(/<\/s>/g, '</del>') })), h('p', { class: 'ok' }, h('i', null, '✓'), h('span', { html: d.good }))))) : null)));
    /* ١١) الخلاصة */
    if (V.conclusion) parts.push(h('section', { class: 'ig-sec ig-concl' }, h('span', null, '🏁'), h('div', null, h('b', null, 'الخلاصة في سطور'), h('p', { html: rich(V.conclusion) }))));
    /* ١٢) اختبر فهمك */
    const st = L.slides.find(s => s.type === 'stars'), qs = [];
    if (st) st.levels.slice(0, 2).forEach(lv => qs.push({ q: rich(lv.q), a: rich(lv.a) }));
    if (qs.length < 2) { const b = PF.bank(L).filter(q => q.kind === 'mcq' && !/^hw/.test(q.id)); if (b[0]) { const ok = b[0].opts.find(o => o.k === b[0].a); qs.push({ q: rich(b[0].q), opts: b[0].opts.map(o => rich(o.t)), a: rich(ok ? ok.t : '') }); } }
    if (qs.length) parts.push(sec('✍️', 'اختبر فهمك', 'ig-test', h('ol', { class: 'ig-qs' }, qs.map((q, i) => h('li', null, h('p', { html: q.q }), q.opts ? h('div', { class: 'ig-qo' }, q.opts.map((o, k) => h('span', null, '(' + AL[k] + ') ', h('span', { html: o })))) : null,
      h('details', { class: 'ig-ans' }, h('summary', null, '👁️ أظهر الإجابة'), h('p', { html: q.a })), h('div', { class: 'ig-lines' })))),
      h('div', { class: 'ig-key' }, h('b', null, '🔑 مفتاح الإجابة: '), qs.map((q, i) => h('span', null, toAr(i + 1) + ') ', h('span', { html: q.a }), ' ')))));
    /* تذييل */
    const C = PF.CUR();
    parts.push(h('footer', { class: 'ig-foot' }, h('span', null, '📘 المصدر: كتاب العلوم — الصف الثاني الإعدادي — ' + (C.term || '') + ' — ص ' + inf.pages), h('span', null, C.teacher + ' — ' + C.school)));
    const poster = h('article', { class: 'ig v' + variant + ' ig-' + u.id, id: 'ig-' + id, style: `--a:${cA};--b:${cB};--mot:${motifUrl(u.id, cA)}`, 'data-lesson': id }, parts);
    PF.S.arabize(poster);
    return { poster, L, inf, u };
  }
  PF.infoBuild = build;

  /* ---------- الصفحات ---------- */
  const pdfOf = id => 'pdf/infographics/' + id + '.pdf', thumbOf = id => 'img/info/' + id + '.jpg';
  const fileName = l => 'إنفوجرافيك-' + l.code + (l.part ? '-' + l.part : '') + '-' + l.title.replace(/\s+/g, '-') + '.pdf';
  PF.routes.info = async ([id]) => {
    if (id && /^L\d\d$/.test(id)) return view(id);
    const ready = PF.READY(), units = PF.CUR().units.filter(u => ready.some(l => l.unit === u.id));
    let box = null;
    const zoom = l => { box = h('div', { class: 'ig-zoom', role: 'dialog', 'aria-modal': 'true', onclick: e => { if (e.target === box) box.remove(); } }, h('div', { class: 'ig-zin' }, h('img', { src: thumbOf(l.id), alt: l.title }), h('div', { class: 'pf-acts' }, PF.btn('🖼️ عرض الإنفوجرافيك كاملاً', '#/info/' + l.id, 'pri'), h('a', { class: 'pf-btn', href: pdfOf(l.id), download: fileName(l) }, '⬇️ تحميل PDF'), PF.act('✕ إغلاق', () => box.remove(), '')))); D.body.append(box); };
    PF.page('الإنفوجرافيك والملخصات البصرية', PF.head('🖼️ ملخص الدرس في نظرة', 'الإنفوجرافيك والملخصات البصرية', 'لكل درس إنفوجرافيك علمي شامل مصمم خصيصاً له من محتوى الكتاب المدرسي، مع ملف PDF عالي الدقة جاهز للطباعة والمشاركة.', '#f472b6'),
      units.map(u => h('section', { class: 'ig-unit' }, h('h2', { class: 'pf-sec', style: '--uc:' + u.color }, 'الفصل ' + toAr(u.num) + ': ' + u.title),
        h('div', { class: 'ig-grid' }, ready.filter(l => l.unit === u.id).map(l => h('article', { class: 'ig-card pf-rv', style: '--uc:' + u.color + ';--uc2:' + u.color2 },
          h('button', { type: 'button', class: 'ig-thumb', onclick: () => zoom(l), 'aria-label': 'تكبير إنفوجرافيك ' + l.title }, h('img', { src: thumbOf(l.id), alt: 'إنفوجرافيك ' + l.title, loading: 'lazy' }), h('span', null, '🔍 تكبير')),
          h('div', { class: 'ig-cb' }, h('small', null, 'الدرس ' + l.code + (l.part ? ' ' + l.part : '') + ' — ص ' + l.pages), h('h3', null, l.title),
            h('div', { class: 'pf-acts' }, PF.btn('🖼️ عرض الإنفوجرافيك', '#/info/' + l.id, 'pri sm'), h('a', { class: 'pf-btn sm', href: pdfOf(l.id), download: fileName(l) }, '⬇️ تحميل PDF')))))))));
  };
  async function view(id) {
    const main = PF.page('إنفوجرافيك', h('div', { class: 'pf-load' }, '⏳ تجهيز الإنفوجرافيك…'));
    let B; try { B = await build(id); } catch (e) { PF.S.rc(main, h('div', { class: 'pf-card' }, '⚠️ ' + e.message)); return; }
    const ready = PF.READY(), i = ready.findIndex(l => l.id === id), prev = ready[i - 1], next = ready[i + 1], l = ready[i];
    D.title = 'إنفوجرافيك: ' + B.L.meta.title + ' — منصة العلوم التفاعلية';
    const fs = () => { const el = B.poster; D.fullscreenElement ? D.exitFullscreen() : el.requestFullscreen && el.requestFullscreen().catch(() => { }); };
    PF.S.rc(main, h('div', { class: 'ig-bar noprint' }, PF.btn('→ كل الإنفوجرافيك', '#/info', 'sm'), h('b', null, '🖼️ ' + B.L.meta.title), h('span', { class: 'st-sp' }),
      h('a', { class: 'pf-btn pri', href: pdfOf(id), download: fileName(l) }, '⬇️ تحميل PDF'), PF.act('🖨️ طباعة', () => print(), ''), h('button', { class: 'pf-ib', title: 'ملء الشاشة', onclick: fs }, '⛶'),
      prev ? PF.btn('→ ' + prev.title, '#/info/' + prev.id, 'sm') : null, next ? PF.btn(next.title + ' ←', '#/info/' + next.id, 'sm') : null),
      h('div', { class: 'ig-wrap' }, B.poster),
      h('div', { class: 'pf-acts noprint ig-after' }, PF.btn('▶️ ابدأ الدرس', '#/' + id + '/1', ''), PF.btn('🗂️ الملخص التفاعلي', '#/' + id + '/summary', ''), PF.btn('🎯 سين جيم الدرس', '#/sj/' + id, '')));
    main.classList.add('pf-printpage');
  }
})();
