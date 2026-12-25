/* =====================================================
   pf-studio.js — استوديو المعلم: صانع الأسئلة والألعاب
   ينشئ المعلم «مجموعات أسئلة» بفئات، ويلعبها في: سين جيم، الألعاب ثلاثية الأبعاد،
   بطاقات الكاميرا، الاختبار الفردي. استيراد/تصدير ملف، ولصق سريع، ورابط مشاركة.
   المسارات: #/studio   #/studio/edit/<id>   #/studio/play/<id>   #/studio/import/<data>
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF;
  const h = (...a) => PF.h(...a), toAr = x => PF.toAr(x);
  const KEY = 'studio:sets', LET = ['أ', 'ب', 'ج', 'د'];
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  /* تعقيم أي مجموعة قادمة من ملف أو رابط (حماية من الحقن) */
  const str = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').slice(0, n);
  const safeImg = v => { v = String(v || ''); return /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(v) && v.length < 2.5e6 ? v : /^img\/[\w\-\/.]+\.(png|jpe?g|webp|svg)$/i.test(v) && !/\.\./.test(v) ? v : ''; };
  const sanitize = S => {
    if (!S || typeof S !== 'object' || !Array.isArray(S.qs) || !Array.isArray(S.cats)) throw new Error('ملف أو رابط غير صالح');
    const cats = S.cats.slice(0, 30).map(c => ({ id: str(c && c.id, 24) || uid(), name: str(c && c.name, 60) || 'فئة', ic: str(c && c.ic, 4) || '🧩', img: safeImg(c && c.img) }));
    if (!cats.length) cats.push({ id: uid(), name: 'عام', ic: '🧩', img: '' });
    const qs = S.qs.slice(0, 400).map(q => { q = q || {}; const kind = ['mcq', 'tf', 'open'].includes(q.kind) ? q.kind : 'mcq', opts = Array.isArray(q.opts) ? q.opts.slice(0, 4).map(o => str(o, 200)) : [];
      return { id: str(q.id, 24) || uid(), cat: cats.some(c => c.id === q.cat) ? q.cat : cats[0].id, kind, q: str(q.q, 600), opts, ai: Math.max(0, Math.min(kind === 'tf' ? 1 : Math.max(0, opts.length - 1), parseInt(q.ai, 10) || 0)), a: str(q.a, 300), why: str(q.why, 400), img: safeImg(q.img), diff: [1, 2, 3].includes(+q.diff) ? +q.diff : 2 }; });
    return { id: uid(), title: str(S.title, 80) || 'مجموعة مستوردة', lesson: /^L\d\d$/.test(S.lesson || '') ? S.lesson : '', cats, qs, updated: Date.now() };
  };
  PF.studioSets = () => PF.get(KEY, []);
  const saveSets = a => { if (PF.set(KEY, a) === false) { PF.S.toast('⚠️ امتلأت ذاكرة المتصفح — احذف صوراً أو صدّر المجموعة ملفاً', 'bad'); return false; } return true; };
  const getSet = id => PF.studioSets().find(s => s.id === id);
  const putSet = S => { S.updated = Date.now(); const a = PF.studioSets().filter(x => x.id !== S.id); a.push(S); return saveSets(a); };

  /* تحويل مجموعة إلى مخزن الأسئلة الموحّد */
  PF.setPool = S => {
    const cats = S.cats.map(c => ({ key: 'S:' + c.id, name: c.name, ic: c.ic || '🧩', img: c.img || '', n: 0 }));
    const items = S.qs.filter(q => q.q && (q.kind === 'open' ? q.a : q.kind === 'tf' ? true : q.opts && q.opts.filter(Boolean).length >= 2)).map(q => {
      const c = cats.find(x => x.key === 'S:' + q.cat) || cats[0]; c.n++;
      const opts = q.kind === 'tf' ? ['صواب', 'خطأ'] : q.kind === 'mcq' ? q.opts.filter(Boolean) : null;
      return { id: q.id, lesson: S.lesson || 'set', obj: 'x', key: 'set:' + S.id + '|' + q.id + '|x', cat: c.key, catName: c.name, catIc: c.ic, catImg: c.img, kind: q.kind, q: q.q, opts, ai: q.kind === 'open' ? -1 : q.ai, a: q.kind === 'open' ? q.a : opts[q.ai], why: q.why || '', img: q.img || '', diff: q.diff || 2 };
    });
    return { items, cats: cats.filter(c => c.n), title: S.title };
  };

  /* ---------- لصق سريع ---------- */
  /* س: نص السؤال  |  * خيار صحيح  |  - خيار  |  ج: إجابة مفتوحة  |  ت: تفسير  |  # فئة جديدة  |  صح/خطأ: (ص) أو (خ) في آخر السؤال */
  function parsePaste(txt, S) {
    const out = []; let cur = null, cat = S.cats[0] ? S.cats[0].id : null;
    const flush = () => { if (cur && cur.q) { if (cur.kind === 'mcq' && cur.ai < 0) cur.ai = 0; out.push(cur); } cur = null; };
    String(txt).split(/\r?\n/).map(l => l.trim()).filter(Boolean).forEach(l => {
      let m;
      if ((m = l.match(/^#\s*(.+)/))) { flush(); let c = S.cats.find(x => x.name === m[1].trim()); if (!c) { c = { id: uid(), name: m[1].trim(), ic: '🧩' }; S.cats.push(c); } cat = c.id; return; }
      if ((m = l.match(/^(س|سؤال|Q)\s*[:：.\-)]\s*(.+)/i)) || (!cur && !/^[*\-–•ج]/.test(l))) {
        flush(); const t = m ? m[2] : l, tf = t.match(/\((ص|صح|صواب|خ|خطأ)\)\s*$/);
        cur = { id: uid(), cat, kind: tf ? 'tf' : 'mcq', q: tf ? t.replace(tf[0], '').trim() : t, opts: [], ai: tf ? (/^ص/.test(tf[1]) ? 0 : 1) : -1, a: '', why: '', diff: 2 }; return;
      }
      if (!cur) return;
      if ((m = l.match(/^\*\s*(.+)/))) { cur.ai = cur.opts.length; cur.opts.push(m[1]); return; }
      if ((m = l.match(/^[\-–•]\s*(.+)/))) { cur.opts.push(m[1]); return; }
      if ((m = l.match(/^(ج|جواب|الإجابة)\s*[:：]\s*(.+)/))) { cur.kind = 'open'; cur.a = m[2]; return; }
      if ((m = l.match(/^(ت|تفسير|لماذا)\s*[:：]\s*(.+)/))) { cur.why = m[2]; return; }
      cur.q += ' ' + l;
    });
    flush(); out.forEach(q => { if (q.kind === 'mcq') q.opts = q.opts.slice(0, 4); });
    return out;
  }
  /* ---------- ضغط للمشاركة برابط ---------- */
  const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  async function pack(obj) { const raw = new TextEncoder().encode(JSON.stringify(obj)); if (!W.CompressionStream) return 'j' + b64u(raw); const cs = new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw')); return 'z' + b64u(await new Response(cs).arrayBuffer()); }
  async function unpack(s) { const t = s[0], bytes = unb64u(s.slice(1)); if (t === 'j') return JSON.parse(new TextDecoder().decode(bytes)); const ds = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')); return JSON.parse(await new Response(ds).text()); }
  /* تصغير الصورة المرفوعة */
  const shrink = (file, max = 900) => new Promise(ok => { const im = new Image(); im.onload = () => { const s = Math.min(1, max / Math.max(im.width, im.height)), c = D.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', .82)); }; im.onerror = () => ok(''); im.src = URL.createObjectURL(file); });

  PF.routes.studio = async ([mode, id]) => {
    if (mode === 'edit') return edit(id);
    if (mode === 'play') return play(id);
    if (mode === 'import') return importLink(id);
    list();
  };

  function newSet(from) { const S = { id: uid(), title: 'مجموعة جديدة', lesson: '', cats: [{ id: uid(), name: 'عام', ic: '🧩' }], qs: [], updated: Date.now() }; if (from) Object.assign(S, from); putSet(S); location.hash = '#/studio/edit/' + S.id; }
  function playBtns(S) {
    const n = PF.setPool(S).items.length;
    return h('div', { class: 'st-play' },
      PF.btn('🎯 سين جيم', '#/sj/set:' + S.id, 'sm'), PF.btn('🏃 عدّاء 3D', '#/3d/run/set:' + S.id, 'sm'), PF.btn('🧱 برج 3D', '#/3d/stack/set:' + S.id, 'sm'), PF.btn('🏀 رمية 3D', '#/3d/throw/set:' + S.id, 'sm'),
      PF.btn('📷 بطاقات الكاميرا', '#/cards/scan/set:' + S.id, 'sm'), PF.btn('👤 اختبار فردي', '#/studio/play/' + S.id, 'sm'), n < 4 ? h('small', { class: 'st-warn' }, '⚠️ أضف ٤ أسئلة على الأقل لتعمل كل الألعاب') : null);
  }
  function list() {
    const sets = PF.studioSets().sort((a, b) => b.updated - a.updated);
    const fileIn = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async e => { const f = e.target.files[0]; if (!f) return; try { const o = JSON.parse(await f.text()); const arr = (Array.isArray(o) ? o : [o]).slice(0, 50).map(sanitize); arr.forEach(S => putSet(S)); PF.S.toast('✅ استُوردت ' + toAr(arr.length) + ' مجموعة', 'ok'); list(); } catch (er) { PF.S.toast('⚠️ ' + er.message); } } });
    const ready = PF.READY();
    const fromLesson = h('select', { class: 'pf-in', 'aria-label': 'نسخ أسئلة درس' }, h('option', { value: '' }, '📘 ابدأ من أسئلة درس جاهز…'), ready.map(l => h('option', { value: l.id }, l.code + ' ' + l.title)));
    fromLesson.onchange = async () => {
      const id = fromLesson.value; if (!id) return; const L = await PF.lesson(id), p = PF.qpool(L), cats = {};
      const qs = p.items.slice(0, 80).map(q => { if (!cats[q.cat]) cats[q.cat] = { id: uid(), name: q.catName, ic: q.catIc || '🧩', img: q.catImg || '' }; return { id: uid(), cat: cats[q.cat].id, kind: q.kind === 'open' ? 'open' : q.kind === 'tf' ? 'tf' : 'mcq', q: q.q, opts: q.kind === 'mcq' ? q.opts.slice(0, 4) : [], ai: q.kind === 'tf' ? q.ai : Math.min(q.ai, 3), a: q.kind === 'open' ? q.a : '', why: q.why, img: q.img && !/^data:/.test(q.img) ? q.img : '', diff: Math.round(q.diff || 2) }; });
      newSet({ title: 'نسختي من: ' + L.meta.title, lesson: id, cats: Object.values(cats), qs });
    };
    PF.page('استوديو المعلم', PF.head('🧩 اصنع لعبتك بنفسك', 'استوديو المعلم: صانع الأسئلة والألعاب', 'اكتب أسئلتك مرة واحدة… والعبها في سين جيم والألعاب ثلاثية الأبعاد وبطاقات الكاميرا والاختبار الفردي. صدّرها ملفاً وشاركها مع زملائك.', '#10b981'),
      h('div', { class: 'pf-card st-new' }, PF.act('➕ مجموعة جديدة', () => newSet(), 'pri big'), fromLesson, PF.act('📥 استيراد ملف', () => fileIn.click(), ''), fileIn),
      sets.length ? h('div', { class: 'st-list' }, sets.map(S => h('div', { class: 'pf-card st-item pf-rv' },
        h('div', { class: 'st-ih' }, h('h3', null, '🧩 ' + S.title), h('small', null, toAr(S.qs.length) + ' سؤالاً · ' + toAr(S.cats.length) + ' فئات' + (S.lesson ? ' · ' + ((PF.info(S.lesson) || {}).title || '') : ''))),
        playBtns(S), h('div', { class: 'pf-acts' }, PF.btn('✏️ تحرير', '#/studio/edit/' + S.id, 'sm'), PF.act('🗑️ حذف', () => { PF.S.ask('حذف المجموعة «' + S.title + '» نهائياً؟', () => { saveSets(PF.studioSets().filter(x => x.id !== S.id)); list(); }); }, 'sm'))))) :
        h('div', { class: 'pf-empty pf-card' }, h('div', { class: 'pf-big' }, '🧩'), h('p', null, 'لا توجد مجموعات بعد. أنشئ مجموعة جديدة أو ابدأ من أسئلة درس جاهز وعدّلها.')),
      h('div', { class: 'pf-card st-help' }, h('h3', null, '⚡ اللصق السريع (داخل المحرر)'), h('pre', { class: 'st-pre' }, '# الحركة\nس: ما وحدة قياس السرعة في النظام الدولي؟\n* م/ث\n- كجم\n- نيوتن\nت: السرعة = المسافة (م) ÷ الزمن (ث)\nس: الإزاحة كمية متجهة (ص)\nس: عرّف التسارع.\nج: التغير في السرعة مقسوماً على الزمن')));
  }

  function edit(id) {
    const S = getSet(id); if (!S) { PF.page('غير موجود', h('div', { class: 'pf-card' }, 'المجموعة غير موجودة. ', PF.btn('→ الاستوديو', '#/studio'))); return; }
    let dirty = false; const save = () => { if (putSet(S)) { dirty = false; stat.textContent = '✅ حُفظ تلقائياً'; } };
    const stat = h('span', { class: 'st-saved' }, '✅ محفوظ');
    const touch = () => { dirty = true; stat.textContent = '…'; clearTimeout(touch.t); touch.t = setTimeout(save, 500); };
    const box = h('div', { class: 'st-qs' }), catBox = h('div', { class: 'st-cats' });
    const ready = PF.READY();
    function paintCats() {
      PF.S.rc(catBox, h('b', null, '🗂️ الفئات (لسين جيم):'), S.cats.map(c => h('span', { class: 'st-cat' },
        h('input', { class: 'st-ic', value: c.ic || '🧩', maxlength: 4, 'aria-label': 'أيقونة الفئة', oninput: e => { c.ic = e.target.value; touch(); } }),
        h('input', { value: c.name, 'aria-label': 'اسم الفئة', oninput: e => { c.name = e.target.value; touch(); } }),
        S.cats.length > 1 ? h('button', { type: 'button', title: 'حذف الفئة', onclick: () => { const go = () => { S.cats = S.cats.filter(x => x !== c); S.qs.forEach(q => { if (q.cat === c.id) q.cat = S.cats[0].id; }); touch(); paintCats(); paint(); }; if (S.qs.some(q => q.cat === c.id)) PF.S.ask('أسئلة هذه الفئة ستنتقل إلى الفئة الأولى. متابعة؟', go); else go(); } }, '✕') : null)),
        PF.act('➕ فئة', () => { S.cats.push({ id: uid(), name: 'فئة ' + toAr(S.cats.length + 1), ic: '🧩' }); touch(); paintCats(); paint(); }, 'sm'));
    }
    function qRow(q, i) {
      const optsBox = h('div', { class: 'st-opts' });
      const paintOpts = () => {
        if (q.kind === 'open') return PF.S.rc(optsBox, h('label', { class: 'st-l' }, '✅ الإجابة النموذجية', h('input', { class: 'pf-in', value: q.a || '', oninput: e => { q.a = e.target.value; touch(); } })));
        if (q.kind === 'tf') return PF.S.rc(optsBox, ['صواب', 'خطأ'].map((t, k) => h('label', { class: 'st-o' + (q.ai === k ? ' ok' : '') }, h('input', { type: 'radio', name: 'c' + q.id, checked: q.ai === k, onchange: () => { q.ai = k; touch(); paintOpts(); } }), t)));
        while (q.opts.length < 2) q.opts.push('');
        PF.S.rc(optsBox, q.opts.map((t, k) => h('label', { class: 'st-o' + (q.ai === k ? ' ok' : '') },
          h('input', { type: 'radio', name: 'c' + q.id, checked: q.ai === k, title: 'الإجابة الصحيحة', onchange: () => { q.ai = k; touch(); paintOpts(); } }), h('i', null, LET[k]),
          h('input', { class: 'pf-in', value: t, placeholder: 'الخيار ' + LET[k], oninput: e => { q.opts[k] = e.target.value; touch(); } }),
          q.opts.length > 2 ? h('button', { type: 'button', title: 'حذف الخيار', onclick: () => { q.opts.splice(k, 1); if (q.ai >= q.opts.length) q.ai = 0; touch(); paintOpts(); } }, '✕') : null)),
          q.opts.length < 4 ? PF.act('➕ خيار', () => { q.opts.push(''); touch(); paintOpts(); }, 'sm') : null);
      };
      paintOpts();
      const imgIn = h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: async e => { const f = e.target.files[0]; if (!f) return; q.img = await shrink(f); touch(); paint(); } });
      return h('div', { class: 'st-q pf-card' },
        h('div', { class: 'st-qh' }, h('b', null, toAr(i + 1)),
          h('select', { class: 'pf-in', 'aria-label': 'نوع السؤال', onchange: e => { q.kind = e.target.value; if (q.kind === 'tf') q.ai = q.ai === 1 ? 1 : 0; touch(); paintOpts(); } }, [['mcq', '🔘 اختيار من متعدد'], ['tf', '✔️ صواب / خطأ'], ['open', '💬 مفتوح (لسين جيم)']].map(o => h('option', { value: o[0], selected: q.kind === o[0] }, o[1]))),
          h('select', { class: 'pf-in', 'aria-label': 'الفئة', onchange: e => { q.cat = e.target.value; touch(); } }, S.cats.map(c => h('option', { value: c.id, selected: q.cat === c.id }, (c.ic || '') + ' ' + c.name))),
          h('select', { class: 'pf-in', 'aria-label': 'الصعوبة', onchange: e => { q.diff = +e.target.value; touch(); } }, [[1, '⭐ سهل (٢٠٠)'], [2, '⭐⭐ متوسط (٤٠٠)'], [3, '⭐⭐⭐ صعب (٦٠٠)']].map(o => h('option', { value: o[0], selected: (q.diff || 2) === o[0] }, o[1]))),
          h('span', { class: 'st-sp' }),
          i > 0 ? h('button', { type: 'button', class: 'pf-ib', title: 'لأعلى', onclick: () => { S.qs.splice(i - 1, 0, S.qs.splice(i, 1)[0]); touch(); paint(); } }, '⬆') : null,
          h('button', { type: 'button', class: 'pf-ib', title: 'نسخ', onclick: () => { S.qs.splice(i + 1, 0, Object.assign({}, q, { id: uid(), opts: q.opts.slice() })); touch(); paint(); } }, '⧉'),
          h('button', { type: 'button', class: 'pf-ib', title: 'حذف', onclick: () => { S.qs.splice(i, 1); touch(); paint(); } }, '🗑️')),
        h('textarea', { class: 'pf-in st-qt', rows: 2, placeholder: 'اكتب نص السؤال…', oninput: e => { q.q = e.target.value; touch(); } }, q.q || ''),
        h('div', { class: 'st-row2' }, optsBox, h('div', { class: 'st-img' }, q.img ? h('img', { src: q.img, alt: '' }) : null, imgIn, PF.act(q.img ? '🔁 تغيير الصورة' : '🖼️ صورة', () => imgIn.click(), 'sm'), q.img ? PF.act('✕', () => { q.img = ''; touch(); paint(); }, 'sm') : null)),
        h('input', { class: 'pf-in st-why', value: q.why || '', placeholder: '💡 التفسير أو سبب الإجابة (يظهر بعد الإجابة)', oninput: e => { q.why = e.target.value; touch(); } }));
    }
    function paint() { PF.S.rc(box, S.qs.map(qRow), h('div', { class: 'pf-acts' }, PF.act('➕ سؤال اختيار', () => add('mcq'), 'pri'), PF.act('➕ صواب/خطأ', () => add('tf'), ''), PF.act('➕ سؤال مفتوح', () => add('open'), ''))); PF.S.arabize(box); }
    const add = k => { S.qs.push({ id: uid(), cat: S.cats[0].id, kind: k, q: '', opts: k === 'mcq' ? ['', '', ''] : [], ai: 0, a: '', why: '', diff: 2 }); touch(); paint(); setTimeout(() => { const t = box.querySelectorAll('.st-qt'); t[t.length - 1] && t[t.length - 1].focus(); }, 50); };
    const paste = h('textarea', { class: 'pf-in', rows: 6, placeholder: 'الصق أسئلتك هنا بالصيغة الموضحة في صفحة الاستوديو…' });
    const exportFile = () => { const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' })), download: (S.title || 'مجموعة') + '.json' }); D.body.append(a); a.click(); a.remove(); };
    const shareLink = async () => { const lite = Object.assign({}, S, { qs: S.qs.map(q => Object.assign({}, q, { img: /^data:/.test(q.img || '') ? '' : q.img })) }); const code = await pack(lite), base = (PF.get('pubUrl', '') || location.href.split('#')[0]); const url = base + '#/studio/import/' + code; try { await navigator.clipboard.writeText(url); PF.S.toast('🔗 نُسخ رابط المشاركة (الصور المرفوعة لا تُرسل بالرابط — استخدم الملف)', 'ok'); } catch (e) { const i = PF.h('input', { class: 'pf-in ltr', readonly: '', style: 'width:100%' }); i.value = url; PF.S.modal('🔗 انسخ الرابط', i); setTimeout(() => i.select(), 50); } };
    PF.page('تحرير: ' + S.title,
      h('div', { class: 'st-top pf-card' }, h('a', { class: 'pf-btn sm', href: '#/studio' }, '→ الاستوديو'),
        h('input', { class: 'pf-in st-title', value: S.title, 'aria-label': 'اسم المجموعة', oninput: e => { S.title = e.target.value || 'مجموعة'; touch(); } }),
        h('select', { class: 'pf-in', 'aria-label': 'ربط بدرس', onchange: e => { S.lesson = e.target.value; touch(); } }, h('option', { value: '' }, '— غير مرتبطة بدرس —'), ready.map(l => h('option', { value: l.id, selected: S.lesson === l.id }, l.code + ' ' + l.title))), stat),
      playBtns(S), catBox, box,
      h('details', { class: 'pf-card st-pastebox' }, h('summary', null, '⚡ لصق سريع لعدة أسئلة'), paste, PF.act('➕ أضف الأسئلة', () => { const qs = parsePaste(paste.value, S); if (!qs.length) return PF.S.toast('لم أجد أسئلة — راجع الصيغة'); S.qs.push(...qs); paste.value = ''; touch(); paintCats(); paint(); PF.S.toast('✅ أُضيف ' + toAr(qs.length) + ' سؤالاً', 'ok'); }, 'pri')),
      h('div', { class: 'pf-card pf-acts' }, PF.act('💾 تصدير ملف', exportFile, ''), PF.act('🔗 رابط مشاركة', shareLink, ''), PF.act('🖨️ ورقة عمل', () => printSet(S), '')));
    paintCats(); paint();
    W.addEventListener('beforeunload', () => { if (dirty) save(); }, { once: true });
  }
  function printSet(S) {
    const w = W.open('', '_blank'); if (!w) return PF.S.toast('اسمح بالنوافذ المنبثقة للطباعة');
    const css = 'body{font-family:Tahoma,Arial;direction:rtl;padding:24px;color:#111}h1{font-size:22px}ol{font-size:17px;line-height:1.9}li{margin-bottom:14px}img{max-height:160px;display:block;margin:6px 0}.o{display:inline-block;margin-inline-end:26px}.ans{page-break-before:always}';
    const body = `<h1>${PF.esc(S.title)}</h1><p>الاسم: ……………………… الشعبة: ……… التاريخ: ………</p><ol>${S.qs.map(q => `<li>${PF.esc(q.q)}${safeImg(q.img) ? `<img src="${PF.esc(safeImg(q.img))}">` : ''}<div>${q.kind === 'mcq' ? q.opts.map((o, k) => `<span class="o">(${LET[k]}) ${PF.esc(o)}</span>`).join('') : q.kind === 'tf' ? '<span class="o">( ) صواب</span><span class="o">( ) خطأ</span>' : '……………………………………………………………'}</div></li>`).join('')}</ol>
      <div class="ans"><h1>🔑 مفتاح الإجابات</h1><ol>${S.qs.map(q => `<li>${q.kind === 'open' ? PF.esc(q.a) : q.kind === 'tf' ? (q.ai === 0 ? 'صواب' : 'خطأ') : '(' + LET[q.ai] + ') ' + PF.esc(q.opts[q.ai] || '')}</li>`).join('')}</ol></div>`;
    w.document.write(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${PF.esc(S.title)}</title><style>${css}</style></head><body>${body}<script>onload=()=>print()<\/script></body></html>`); w.document.close();
  }
  function play(id) {
    const S = getSet(id), box = h('div', { class: 'pf-play pf-card' });
    PF.page('اختبار: ' + (S ? S.title : ''), box);
    if (!S) return PF.S.rc(box, 'المجموعة غير موجودة');
    const E = PF.esc, qs = PF.setPool(S).items.filter(q => q.opts && q.ai >= 0).map(q => PF.toQuiz(Object.assign({}, q, { q: E(q.q), why: E(q.why), opts: q.opts.map(E) })));
    if (!qs.length) return PF.S.rc(box, 'لا توجد أسئلة اختيار في هذه المجموعة.');
    PF.quiz(box, qs, { title: '🧩 ' + S.title, mode: 'set' });
  }
  async function importLink(code) {
    PF.page('استيراد مجموعة', h('div', { class: 'pf-card' }, '⏳ جارٍ الاستيراد…'));
    try {
      if (String(code || '').length > 200000) throw new Error('الرابط أطول من المسموح');
      const S = sanitize(await unpack(code));
      PF.page('استيراد مجموعة', h('div', { class: 'pf-card' }, h('h2', null, '🧩 مجموعة أسئلة مشتركة'), h('p', null, 'العنوان: ', h('b', null, S.title), ' — ', toAr(S.qs.length) + ' سؤالاً في ' + toAr(S.cats.length) + ' فئات.'), h('p', { class: 'pf-muted' }, 'لن تُضاف إلا إذا وافقت. راجع الأسئلة بعد الاستيراد قبل استخدامها مع الطلاب.'),
        h('div', { class: 'pf-acts' }, PF.act('✅ أضفها إلى الاستوديو', () => { if (putSet(S)) { PF.S.toast('✅ استُوردت «' + S.title + '»', 'ok'); location.replace('#/studio/edit/' + S.id); } }, 'pri'), PF.btn('إلغاء', '#/studio'))));
    }
    catch (e) { PF.page('استيراد مجموعة', h('div', { class: 'pf-card' }, '⚠️ تعذّر استيراد الرابط: ' + e.message, ' ', PF.btn('→ الاستوديو', '#/studio'))); }
  }
  PF._studioTest = { parsePaste, pack, unpack };
})();
