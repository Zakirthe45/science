/* =====================================================
   pf-plans.js — قسم «خطط الدروس» (تحضير الدروس على نموذج الوزارة)
   • خطة جاهزة لكل درس تُبنى من محتوى الدرس نفسه (lp-core.js) على نمط الخطة النموذجية المعتمدة
   • محرّر مرن: حقول، قوائم قابلة للترتيب، بنك عبارات، أهداف تُضاف وتُحذف، تراجع، حفظ تلقائي، معاينة حيّة
   • التنزيل بصيغة Word (.docx) على القالب الرسمي نفسه (الشعار، الترويسة، التذييل، مربعات الاختيار)
   • تنزيل كل الخطط دفعة واحدة (ZIP)، ونسخة احتياطية JSON للنقل بين الأجهزة
   المسارات: #/plans   #/plans/<Lxx>
   الخطط تُحفظ على هذا الجهاز فقط (لا تحتوي بيانات طلاب)
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF, LP = W.LP;
  if (!PF || !LP) return;
  const h = (...a) => PF.h(...a);
  const KEY = id => 'plan:' + id, CFG = 'plan:cfg';
  const MAXS = 4000, MAXL = 40;

  /* بطاقة في صفحة أدوات المعلم */
  if (PF.TOOLS && !PF.TOOLS.some(t => t[0] === '#/plans')) PF.TOOLS.unshift(['#/plans', '📝', 'خطط الدروس (Word)', 'تحضير جاهز لكل الدروس على نموذج الوزارة المعتمد… عدّله بمرونة ونزّله ملف Word بنقرة.', '#22c55e', 'تخطيط']);

  /* ---------- الإعدادات العامة ---------- */
  const cfg = () => Object.assign({ teacher: PF.strip(PF.CUR().teacher || '').replace(/^أ\.\s*/, ''), grade: 'الثاني الإعدادي', subject: 'العلوم', period: 40, approval: false }, PF.get(CFG, {}));

  /* ---------- تنظيف البيانات (للتخزين والاستيراد) ---------- */
  const str = v => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').slice(0, MAXS);
  const num = (v, d) => { const n = Math.round(+String(v).replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c))); return isFinite(n) && n >= 0 && n <= 120 ? n : d; };
  const strs = a => (Array.isArray(a) ? a : []).slice(0, MAXL).map(str);
  const chks = a => (Array.isArray(a) ? a : []).slice(0, 30).map(x => ({ t: str(x && x.t).slice(0, 200), on: !!(x && x.on) })).filter(x => x.t);
  const clean = P => {
    P = P && typeof P === 'object' ? P : {};
    return {
      v: 1, lesson: /^L\d\d$/.test(P.lesson) ? P.lesson : '', title: str(P.title).slice(0, 200), teacher: str(P.teacher).slice(0, 120), grade: str(P.grade).slice(0, 80), subject: str(P.subject).slice(0, 80), date: str(P.date).slice(0, 80), period: str(P.period).slice(0, 80), topic: str(P.topic).slice(0, 300),
      values: chks(P.values), skills: chks(P.skills), sdg: chks(P.sdg), compMain: str(P.compMain), compSub: str(P.compSub),
      tools: chks(P.tools), toolsOther: str(P.toolsOther).slice(0, 600), strat: chks(P.strat), stratOther: str(P.stratOther).slice(0, 1000), assess: chks(P.assess), assessOther: str(P.assessOther).slice(0, 600),
      introTime: num(P.introTime, 5), intro: strs(P.intro),
      objs: (Array.isArray(P.objs) ? P.objs : []).slice(0, 8).map(o => ({ time: num(o && o.time, 10), text: str(o && o.text).slice(0, 600), proc: strs(o && o.proc), ass: strs(o && o.ass) })),
      closeTime: num(P.closeTime, 5), closeTitle: str(P.closeTitle).slice(0, 200), closing: strs(P.closing), approval: !!P.approval, notes: str(P.notes)
    };
  };

  /* ---------- الخطة الافتراضية والمحفوظة ---------- */
  const defs = {};
  const defPlan = async id => {
    if (!defs[id]) { const L = await PF.lesson(id), inf = PF.info(id); defs[id] = { L, P: LP.gen(L, inf, PF.unit(inf.unit), PF.CUR()) }; }
    const c = cfg(), P = JSON.parse(JSON.stringify(defs[id].P));
    Object.assign(P, { teacher: c.teacher, grade: c.grade, subject: c.subject, approval: c.approval });
    return clean(P);
  };
  const saved = id => { const s = PF.get(KEY(id), null); return s && s.P ? { P: clean(s.P), t: s.t || 0 } : null; };
  const getPlan = async id => (saved(id) || {}).P || defPlan(id);
  const save = (id, P) => PF.set(KEY(id), { P: clean(P), t: Date.now() });

  /* ---------- Word ---------- */
  let BASE = null;
  /* ملفات Word لا تُخدم مباشرة على الاستضافة: الحزمة مضمّنة base64 داخل ملف JS يُحمَّل عند أول تنزيل فقط */
  const loadJS = (src, test) => test() ? Promise.resolve() : new Promise((ok, no) => { const s = h('script', { src }); s.onload = () => test() ? ok() : no(new Error(src)); s.onerror = () => no(new Error(src)); D.head.append(s); });
  const b64 = s => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; };
  const base = async () => {
    if (BASE) return BASE;
    await loadJS('plans/base.js', () => !!W.LP_PKG);
    const files = await LP.unzip(b64(W.LP_PKG.base).buffer);
    BASE = { files, skel: new TextDecoder().decode(files['word/document.xml']), proto: W.LP_PKG.row };
    return BASE;
  };
  const template = async () => { try { await loadJS('plans/template.js', () => !!W.LP_TPL); saveBlob(new Blob([b64(W.LP_TPL)], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }), 'نموذج تحضير درس.docx'); } catch (e) { PF.S.toast && PF.S.toast('⚠️ تعذّر تحميل القالب، تحقق من الاتصال.'); } };
  const docx = async P => {
    const B = await base(), f = { '[Content_Types].xml': B.files['[Content_Types].xml'] };
    Object.keys(B.files).forEach(k => { if (!(k in f)) f[k] = B.files[k]; });
    f['word/document.xml'] = LP.docXml(clean(P), B.skel, B.proto);
    return LP.zip(f);
  };
  const saveBlob = (blob, name) => PF.saveFile(name, blob);
  const download = async (id, P) => {
    const S = PF.S;
    try { P = P || await getPlan(id); saveBlob(await docx(P), LP.fileName(P)); S.toast && S.toast('⬇️ تم تجهيز ملف Word: ' + LP.fileName(P)); }
    catch (e) { console.error(e); S.toast && S.toast('⚠️ تعذّر تجهيز الملف. تحقق من الاتصال بالإنترنت أو جرّب متصفحاً أحدث (Chrome / Edge / Safari).'); }
  };
  const downloadAll = async btn => {
    const S = PF.S, ids = PF.READY().map(l => l.id), files = {}; let n = 0;
    btn.disabled = true;
    try {
      for (const id of ids) { btn.textContent = '⏳ ' + PF.toAr(++n) + ' / ' + PF.toAr(ids.length); const P = await getPlan(id); const b = await docx(P); files[id + ' - ' + LP.fileName(P)] = new Uint8Array(await b.arrayBuffer()); }
      saveBlob(await LP.zip(files, 'application/zip'), 'خطط دروس العلوم - ' + PF.strip(PF.CUR().term || '') + '.zip');
      S.toast && S.toast('📦 تم تنزيل ' + PF.toAr(ids.length) + ' خطة في ملف واحد');
    } catch (e) { console.error(e); S.toast && S.toast('⚠️ تعذّر تجهيز الملف المضغوط في هذا المتصفح.'); }
    btn.disabled = false; btn.textContent = '📦 تنزيل كل الخطط (ZIP)';
  };

  /* ---------- مكوّنات التحرير ---------- */
  const grow = t => { t.style.height = 'auto'; t.style.height = (t.scrollHeight + 2) + 'px'; };
  const ta = (val, on, ph, cls) => { const t = h('textarea', { class: 'lp-ta ' + (cls || ''), rows: 1, placeholder: ph || '' }); t.value = val || ''; t.addEventListener('input', () => { grow(t); on(t.value); }); requestAnimationFrame(() => grow(t)); return t; };
  const inp = (val, on, ph, type) => { const i = h('input', { class: 'lp-in', type: type || 'text', placeholder: ph || '' }); i.value = val == null ? '' : val; i.addEventListener('input', () => on(i.value)); return i; };
  const field = (label, el, cls) => h('label', { class: 'lp-f ' + (cls || '') }, h('span', null, label), el);

  /* قائمة نصوص قابلة للترتيب + بنك عبارات */
  function listEd(arr, ch, opts) {
    const box = h('div', { class: 'lp-list' });
    const draw = () => {
      PF.rc(box, arr.map((t, i) => h('div', { class: 'lp-li' },
        h('span', { class: 'lp-n' }, (opts.num ? (i + 1) + (opts.dash ? '-' : '.') : '•')),
        ta(t, v => { arr[i] = v; ch(); }, opts.ph),
        h('div', { class: 'lp-ops' },
          h('button', { type: 'button', title: 'إلى الأعلى', 'aria-label': 'تحريك للأعلى', disabled: i === 0, onclick: () => { [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; ch(true); draw(); } }, '↑'),
          h('button', { type: 'button', title: 'إلى الأسفل', 'aria-label': 'تحريك للأسفل', disabled: i === arr.length - 1, onclick: () => { [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]]; ch(true); draw(); } }, '↓'),
          h('button', { type: 'button', title: 'نسخ السطر', 'aria-label': 'تكرار السطر', onclick: () => { arr.splice(i + 1, 0, arr[i]); ch(true); draw(); } }, '⧉'),
          h('button', { type: 'button', class: 'del', title: 'حذف', 'aria-label': 'حذف السطر', onclick: () => { arr.splice(i, 1); ch(true); draw(); } }, '✕')))),
      h('div', { class: 'lp-add' },
        h('button', { type: 'button', class: 'pf-btn sm', onclick: () => { if (arr.length >= MAXL) return; arr.push(''); ch(true); draw(); const all = box.querySelectorAll('.lp-ta'); all[all.length - 1] && all[all.length - 1].focus(); } }, '➕ سطر جديد'),
        opts.bank && opts.bank.length ? bankBtn(opts.bank, t => { if (arr.length >= MAXL) return; arr.push(t); ch(true); draw(); }) : null));
    };
    draw();
    return box;
  }
  function bankBtn(items, pick) {
    const pop = h('div', { class: 'lp-bank', hidden: true });
    const q = h('input', { class: 'lp-in', type: 'search', placeholder: '🔎 ابحث في العبارات…' });
    const lst = h('div', { class: 'lp-bl' });
    const fill = () => { const v = PF.S.norm(q.value); PF.rc(lst, items.filter(t => !v || PF.S.norm(t).includes(v)).map(t => h('button', { type: 'button', onclick: () => { pick(t); pop.hidden = true; PF.S.toast && PF.S.toast('✔️ أُضيفت العبارة'); } }, t))); };
    q.addEventListener('input', fill);
    pop.append(h('div', { class: 'lp-bh' }, h('b', null, '📚 بنك العبارات'), h('button', { type: 'button', 'aria-label': 'إغلاق', onclick: () => { pop.hidden = true; } }, '✕')), q, lst);
    return h('span', { class: 'lp-bw' }, h('button', { type: 'button', class: 'pf-btn sm', onclick: () => { pop.hidden = !pop.hidden; if (!pop.hidden) { fill(); q.focus(); } } }, '📚 من بنك العبارات'), pop);
  }
  /* مجموعة اختيارات (رقائق) + إضافة عنصر خاص */
  function chips(arr, ch, mode, base, otherGet, otherSet) {
    const box = h('div', { class: 'lp-chips ' + mode });
    const draw = () => {
      PF.rc(box, arr.map((x, i) => h('span', { class: 'lp-chip' + (x.on ? ' on' : '') },
        h('button', { type: 'button', 'aria-pressed': x.on ? 'true' : 'false', onclick: () => { x.on = !x.on; ch(true); draw(); } }, h('i', null, mode === 'hl' ? (x.on ? '🖍️' : '○') : (x.on ? '☑' : '☐')), x.t),
        !base.includes(x.t) ? h('button', { type: 'button', class: 'x', title: 'حذف', 'aria-label': 'حذف ' + x.t, onclick: () => { arr.splice(i, 1); ch(true); draw(); } }, '✕') : null)),
      h('span', { class: 'lp-cadd' }, (() => { const i = h('input', { class: 'lp-in', placeholder: 'عنصر جديد…', 'aria-label': 'إضافة عنصر' }); const add = () => { const v = i.value.trim(); if (!v) return; arr.push({ t: v.slice(0, 200), on: true }); i.value = ''; ch(true); draw(); }; i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }); return [i, h('button', { type: 'button', class: 'pf-btn sm', onclick: add }, '➕')]; })()),
      otherSet ? field('أخرى:', inp(otherGet(), v => { otherSet(v); ch(); }, 'اكتب بقية العناصر مفصولة بـ –'), 'wide') : null);
    };
    draw();
    return box;
  }

  /* ---------- المعاينة (تحاكي ورقة Word) ---------- */
  const tick = (arr, mode, other) => h('p', { class: 'pv-ch ' + mode }, arr.map((x, i) => [mode === 'hl' ? h('mark', { class: x.on ? 'on' : '' }, x.t) : h('span', { class: x.on ? 'on' : '' }, (x.on ? '☑ ' : '☐ ') + x.t), i < arr.length - 1 || other ? ' – ' : '']), other ? h('mark', { class: 'on' }, 'أخرى: ' + other) : null);
  function preview(P, id) {
    const inf = PF.info(id) || {}, total = (+P.introTime || 0) + P.objs.reduce((a, o) => a + (+o.time || 0), 0) + (+P.closeTime || 0);
    return h('div', { class: 'pv-paper' },
      h('div', { class: 'pv-hd' }, h('img', { src: W.MOE_LOGO || '', alt: '' }), h('div', null, h('b', null, 'مملكة البحرين — وزارة التربية والتعليم'), h('span', null, PF.CUR().school))),
      h('h2', { class: 'pv-title' }, P.title || 'تحضير درس'),
      h('table', { class: 'pv-t' }, h('tbody', null,
        h('tr', null, h('th', { colspan: 6, class: 'pv-sec' }, 'بيانات الدرس:')),
        h('tr', null, h('th', null, 'اسم المعلم'), h('td', null, P.teacher), h('th', null, 'الصف'), h('td', null, P.grade), h('th', null, 'المقرر'), h('td', null, P.subject)),
        h('tr', null, h('th', null, 'موضوع الدرس'), h('td', null, P.topic), h('th', null, 'التاريخ'), h('td', null, P.date || '……'), h('th', null, 'الحصة'), h('td', null, P.period || '……')),
        h('tr', null, h('th', { colspan: 6, class: 'pv-sec' }, 'الأفكار الرئيسية للدرس:')),
        h('tr', null, h('th', { class: 'r' }, 'القيم'), h('td', { colspan: 5 }, tick(P.values, 'ck'))),
        h('tr', null, h('th', { class: 'r' }, 'مهارات القرن الحادي والعشرين'), h('td', { colspan: 5 }, tick(P.skills, 'ck'))),
        h('tr', null, h('th', { class: 'r' }, 'الربط بالمواطنة / التنمية المستدامة'), h('td', { colspan: 5 }, tick(P.sdg, 'ck'))),
        h('tr', null, h('th', { class: 'r' }, 'الكفايات الرئيسية والفرعية'), h('td', { colspan: 5, class: 'c b' }, h('p', null, 'الرئيسية: ' + P.compMain), h('p', null, 'الفرعية: ' + P.compSub.replace(/^الفرعية:\s*/, '')))),
        h('tr', null, h('th', { class: 'r' }, 'الأدوات الرقمية المستخدمة'), h('td', { colspan: 5 }, tick(P.tools, 'hl', P.toolsOther))),
        h('tr', null, h('th', { class: 'r' }, 'استراتيجيات التعليم والتعلم'), h('td', { colspan: 5 }, tick(P.strat, 'hl', P.stratOther))),
        h('tr', null, h('th', { class: 'r' }, 'استراتيجيات التقويم من أجل التعلم'), h('td', { colspan: 5 }, tick(P.assess, 'hl', P.assessOther))),
        h('tr', null, h('th', { class: 'tm' }, 'الزمن (' + P.introTime + ' دقائق)'), h('th', null, 'المقدمة'), h('td', { colspan: 4, class: 'c b' }, P.intro.filter(Boolean).map(x => h('p', null, x)))),
        h('tr', { class: 'pv-cols' }, h('th', null, 'الزمن'), h('th', null, 'أهداف التعلم'), h('th', { colspan: 2 }, 'الإجراءات والأساليب والأنشطة'), h('th', { colspan: 2 }, 'التقييم من أجل التعلم')),
        P.objs.map(o => h('tr', null, h('td', { class: 'tm b' }, o.time + ' د'), h('td', { class: 'b' }, o.text), h('td', { colspan: 2 }, h('ol', null, o.proc.filter(Boolean).map(x => h('li', null, x)))), h('td', { colspan: 2 }, h('ol', null, o.ass.filter(Boolean).map(x => h('li', null, x)))))),
        h('tr', null, h('td', { class: 'tm b' }, P.closeTime + ' دقائق'), h('th', null, 'الخاتمة'), h('td', { colspan: 4, class: 'b' }, h('p', { class: 'pv-red' }, P.closeTitle || 'الخاتمة'), P.closing.filter(Boolean).map((x, i) => h('p', null, (i + 1) + '- ' + x)))),
        h('tr', null, h('th', null, 'التأمل'), h('td', { colspan: 5, class: 'sm' }, h('p', null, LP.REFLECT.join('     ') + ' ……………'), h('p', null, 'ملاحظات: ' + (P.notes || '……………………………………'))))
      )),
      P.approval ? h('p', { class: 'pv-ap' }, 'اعتماد رئيس القسم: ……………………') : null,
      h('p', { class: 'pv-tot' + (total === cfg().period ? ' ok' : '') }, '⏱️ مجموع الأزمنة: ' + total + ' دقيقة' + (total === cfg().period ? ' ✓' : ' (زمن الحصة ' + cfg().period + ' دقيقة)')));
  }

  /* ---------- صفحة القائمة ---------- */
  PF.routes.plans = async ([id]) => {
    if (id) { if (!PF.info(id) || PF.info(id).status !== 'ready') return PF.routes['404'](); return editor(id); }
    const c = cfg(), S = PF.S;
    const cfgBox = h('details', { class: 'pf-card lp-cfg' }, h('summary', null, '⚙️ بياناتك العامة (تُطبَّق على كل الخطط الجديدة)'),
      h('div', { class: 'lp-grid' },
        field('اسم المعلم', inp(c.teacher, v => upd('teacher', v))), field('الصف', inp(c.grade, v => upd('grade', v))), field('المقرر', inp(c.subject, v => upd('subject', v))),
        field('زمن الحصة (دقيقة)', inp(c.period, v => upd('period', num(v, 40)), '', 'number')),
        h('label', { class: 'lp-f lp-tg' }, (() => { const i = h('input', { type: 'checkbox' }); i.checked = c.approval; i.addEventListener('change', () => upd('approval', i.checked)); return i; })(), h('span', null, 'إضافة سطر «اعتماد رئيس القسم» أسفل الخطة'))),
      h('div', { class: 'pf-acts' }, PF.act('↻ تطبيق البيانات على الخطط المعدّلة أيضاً', () => { const k = cfg(); let n = 0; PF.READY().forEach(l => { const s = saved(l.id); if (s) { Object.assign(s.P, { teacher: k.teacher, grade: k.grade, subject: k.subject, approval: k.approval }); save(l.id, s.P); n++; } }); S.toast && S.toast('✔️ تم التحديث في ' + PF.toAr(n) + ' خطة معدّلة'); })));
    function upd(k, v) { const o = PF.get(CFG, {}); o[k] = v; PF.set(CFG, o); }
    const allBtn = h('button', { class: 'pf-btn pri', type: 'button', onclick: () => downloadAll(allBtn) }, '📦 تنزيل كل الخطط (ZIP)');
    const imp = h('input', { type: 'file', accept: '.json,application/json', hidden: true });
    imp.addEventListener('change', async () => {
      const f = imp.files[0]; imp.value = ''; if (!f) return;
      if (f.size > 3e6) { S.toast('⚠️ الملف كبير جداً'); return; }
      try { const o = JSON.parse(await f.text()); if (!o || o.kind !== 'sci-lesson-plans' || typeof o.plans !== 'object') throw 0; let n = 0;
        Object.keys(o.plans).forEach(k => { if (/^L\d\d$/.test(k) && PF.info(k)) { save(k, o.plans[k]); n++; } });
        S.toast('📥 تم استيراد ' + PF.toAr(n) + ' خطة'); PF.routes.plans([]);
      } catch (e) { S.toast('⚠️ الملف غير صالح: اختر ملف نسخة احتياطية لخطط الدروس'); }
    });
    const units = PF.CUR().units;
    PF.page('خطط الدروس', PF.head('📝 تحضير الدروس', 'خطط الدروس — نموذج الوزارة المعتمد', 'خطة تحضير كاملة لكل درس مبنية من محتوى الدرس نفسه: الأهداف، الإجراءات، الاستراتيجيات، التقويم، والخاتمة التمايزية. عدّل ما تشاء ثم نزّلها <b>ملف Word</b> على القالب الرسمي.', '#22c55e'),
      h('div', { class: 'pf-card lp-top' },
        h('div', { class: 'pf-acts' }, allBtn,
          PF.act('💾 نسخة احتياطية (JSON)', () => { const o = { kind: 'sci-lesson-plans', v: 1, at: new Date().toISOString(), plans: {} }; PF.READY().forEach(l => { const s = saved(l.id); if (s) o.plans[l.id] = s.P; }); saveBlob(new Blob([JSON.stringify(o, null, 1)], { type: 'application/json' }), 'نسخة خطط الدروس ' + PF.today() + '.json'); }),
          PF.act('📥 استيراد نسخة', () => imp.click()), imp,
          PF.act('📄 القالب الفارغ', template)),
        h('p', { class: 'lp-note' }, '🔒 تُحفظ تعديلاتك تلقائياً على هذا الجهاز فقط، ولا تحتوي الخطط أي بيانات للطلبة. لنقل خططك إلى جهاز آخر استخدم «نسخة احتياطية» ثم «استيراد».')),
      cfgBox,
      units.map(u => { const ls = PF.READY().filter(l => l.unit === u.id); if (!ls.length) return null;
        return h('section', { class: 'lp-unit pf-rv', style: '--uc:' + u.color + ';--uc2:' + u.color2 }, h('h2', null, h('span', null, 'الفصل ' + u.num), u.title),
          h('div', { class: 'lp-cards' }, ls.map(l => { const s = saved(l.id);
            return h('article', { class: 'lp-card' + (s ? ' ed' : '') },
              h('div', { class: 'lp-ct' }, h('em', null, 'الدرس ' + l.code + ' ' + (l.part || '')), h('h3', null, l.title), h('span', { class: 'lp-st' }, s ? '✏️ معدّلة — ' + new Date(s.t).toLocaleDateString('ar-BH') : '✅ جاهزة')),
              h('div', { class: 'lp-cb' }, PF.btn('✏️ فتح وتعديل', '#/plans/' + l.id, 'pri sm'), PF.act('⬇️ Word', () => download(l.id), 'sm')));
          })));
      }));
  };

  /* ---------- المحرّر ---------- */
  async function editor(id) {
    const main = PF.page('خطة الدرس', h('div', { class: 'pf-load' }, '⏳ تجهيز خطة الدرس…'));
    const inf = PF.info(id), L = await PF.lesson(id), S = PF.S;
    let P = await getPlan(id); const bank = LP.bank(L);
    const undo = [JSON.stringify(P)]; let utimer = 0, stimer = 0, lastSave = (saved(id) || {}).t || 0;
    const stamp = h('span', { class: 'lp-stamp' }), pv = h('div', { class: 'lp-pv' }), tot = h('span', { class: 'lp-tot' });
    const total = () => (+P.introTime || 0) + P.objs.reduce((a, o) => a + (+o.time || 0), 0) + (+P.closeTime || 0);
    const showStamp = () => { stamp.textContent = lastSave ? '💾 محفوظة ' + new Date(lastSave).toLocaleTimeString('ar-BH', { hour: '2-digit', minute: '2-digit' }) : '📄 الخطة الافتراضية'; const t = total(), p = cfg().period; tot.textContent = '⏱️ ' + PF.toAr(t) + ' / ' + PF.toAr(p) + ' د'; tot.className = 'lp-tot ' + (t === p ? 'ok' : 'warn'); };
    const render = () => { PF.rc(pv, preview(P, id)); showStamp(); };
    const ch = now => {
      clearTimeout(stimer); stimer = setTimeout(() => { if (save(id, P)) { lastSave = Date.now(); } render(); }, now ? 0 : 450);
      clearTimeout(utimer); utimer = setTimeout(() => { const j = JSON.stringify(P); if (undo[undo.length - 1] !== j) { undo.push(j); if (undo.length > 40) undo.shift(); } }, now ? 0 : 900);
    };
    const sec = (ic, title, open, ...kids) => h('details', { class: 'lp-sec', open: open || null }, h('summary', null, h('i', null, ic), title), h('div', { class: 'lp-sb' }, kids));
    const form = h('div', { class: 'lp-form' });
    const set = k => v => { P[k] = v; ch(); };
    const drawForm = () => PF.rc(form,
      sec('🗂️', 'بيانات الدرس', true, h('div', { class: 'lp-grid' },
        field('عنوان الخطة', inp(P.title, set('title')), 'wide'), field('اسم المعلم', inp(P.teacher, set('teacher'))), field('الصف', inp(P.grade, set('grade'))), field('المقرر', inp(P.subject, set('subject'))),
        field('التاريخ', inp(P.date, set('date'), 'مثال: الأحد 2026/12/6')), field('الحصة', inp(P.period, set('period'), 'مثال: الثالثة – 2ع1')), field('موضوع الدرس', ta(P.topic, set('topic')), 'wide'))),
      sec('💎', 'القيم والمهارات والتنمية المستدامة', false,
        h('h4', null, 'القيم'), chips(P.values, ch, 'ck', LP.VALUES), h('h4', null, 'مهارات القرن الحادي والعشرين'), chips(P.skills, ch, 'ck', LP.SKILLS), h('h4', null, 'الربط بالمواطنة / التنمية المستدامة'), chips(P.sdg, ch, 'ck', LP.SDG)),
      sec('🧭', 'الكفايات الرئيسية والفرعية', false, field('الكفاية الرئيسية', ta(P.compMain, set('compMain')), 'wide'), field('الكفاية الفرعية', ta(P.compSub, set('compSub')), 'wide')),
      sec('🧰', 'الأدوات والاستراتيجيات والتقويم', false, h('p', { class: 'lp-hint' }, '🖍️ العنصر المختار يظهر في ملف Word مظللاً بالأصفر كما في الخطة النموذجية.'),
        h('h4', null, 'الأدوات الرقمية المستخدمة'), chips(P.tools, ch, 'hl', LP.TOOLS, () => P.toolsOther, v => { P.toolsOther = v; }),
        h('h4', null, 'استراتيجيات التعليم والتعلم'), chips(P.strat, ch, 'hl', LP.STRAT, () => P.stratOther, v => { P.stratOther = v; }),
        h('h4', null, 'استراتيجيات التقويم من أجل التعلم'), chips(P.assess, ch, 'hl', LP.ASSESS, () => P.assessOther, v => { P.assessOther = v; })),
      sec('🚀', 'المقدمة (التهيئة)', true, h('div', { class: 'lp-grid' }, field('الزمن (دقائق)', inp(P.introTime, v => { P.introTime = num(v, P.introTime); ch(); }, '', 'number'))), listEd(P.intro, ch, { ph: 'فقرة من التهيئة…', bank: bank.intro })),
      sec('🎯', 'أهداف التعلم والإجراءات والتقويم', true, P.objs.map((o, i) => h('div', { class: 'lp-obj' },
        h('div', { class: 'lp-oh' }, h('b', null, 'الهدف ' + (i + 1)),
          h('span', { class: 'lp-ops' },
            h('button', { type: 'button', title: 'تقديم الهدف', disabled: i === 0, onclick: () => { [P.objs[i - 1], P.objs[i]] = [P.objs[i], P.objs[i - 1]]; ch(true); drawForm(); } }, '↑'),
            h('button', { type: 'button', title: 'تأخير الهدف', disabled: i === P.objs.length - 1, onclick: () => { [P.objs[i + 1], P.objs[i]] = [P.objs[i], P.objs[i + 1]]; ch(true); drawForm(); } }, '↓'),
            h('button', { type: 'button', class: 'del', title: 'حذف الهدف', onclick: () => PF.S.ask('حذف الهدف ' + (i + 1) + ' بكل إجراءاته وتقويمه؟', () => { P.objs.splice(i, 1); ch(true); drawForm(); }) }, '✕ حذف'))),
        h('div', { class: 'lp-grid' }, field('الزمن (دقائق)', inp(o.time, v => { o.time = num(v, o.time); ch(); }, '', 'number')), field('نص الهدف', ta(o.text, v => { o.text = v; ch(); }), 'wide')),
        h('h4', null, 'الإجراءات والأساليب والأنشطة'), listEd(o.proc, ch, { num: true, ph: 'إجراء / نشاط…', bank: bank.proc }),
        h('h4', null, 'التقييم من أجل التعلم'), listEd(o.ass, ch, { num: true, ph: 'أسلوب التقويم…', bank: bank.assess }))),
        h('button', { type: 'button', class: 'pf-btn', onclick: () => { if (P.objs.length >= 8) return; P.objs.push({ time: 10, text: (P.objs.length + 1) + ') أن ', proc: [''], ass: [''] }); ch(true); drawForm(); } }, '➕ إضافة هدف')),
      sec('🏁', 'الخاتمة', true, h('div', { class: 'lp-grid' }, field('الزمن (دقائق)', inp(P.closeTime, v => { P.closeTime = num(v, P.closeTime); ch(); }, '', 'number')), field('عنوان الخاتمة (بالأحمر)', inp(P.closeTitle, set('closeTitle')), 'wide')), listEd(P.closing, ch, { num: true, dash: true, ph: 'بند من الخاتمة…', bank: bank.closing })),
      sec('📝', 'التأمل والملاحظات', false, field('ملاحظات (اتركها فارغة لتُطبع أسطر منقطة للكتابة اليدوية)', ta(P.notes, set('notes')), 'wide'),
        h('label', { class: 'lp-f lp-tg' }, (() => { const i = h('input', { type: 'checkbox' }); i.checked = P.approval; i.addEventListener('change', () => { P.approval = i.checked; ch(true); }); return i; })(), h('span', null, 'إضافة سطر «اعتماد رئيس القسم» أسفل الخطة'))));
    const ids = PF.READY().map(l => l.id), k = ids.indexOf(id);
    const pick = h('select', { class: 'lp-in lp-pick', 'aria-label': 'الانتقال إلى درس آخر' }, PF.READY().map(l => h('option', { value: l.id }, l.code + ' ' + (l.part || '') + ' — ' + l.title)));
    pick.value = id; pick.addEventListener('change', () => { location.hash = '#/plans/' + pick.value; });
    const bar = h('div', { class: 'lp-bar' },
      PF.btn('↩ كل الخطط', '#/plans', 'sm'), pick, stamp, tot,
      h('span', { class: 'lp-sp' }),
      PF.act('↶ تراجع', () => { if (undo.length < 2) { S.toast && S.toast('لا يوجد ما يُتراجع عنه'); return; } undo.pop(); P = clean(JSON.parse(undo[undo.length - 1])); save(id, P); lastSave = Date.now(); drawForm(); render(); }, 'sm'),
      PF.act('🖨️ طباعة', () => { D.body.classList.add('lp-printing'); const pg = h('style', { id: 'lp-page' }, '@page{size:A4 landscape;margin:10mm}'); D.head.append(pg); const off = () => { D.body.classList.remove('lp-printing'); pg.remove(); W.removeEventListener('afterprint', off); }; W.addEventListener('afterprint', off); setTimeout(() => W.print(), 60); }, 'sm'),
      PF.act('↺ الافتراضية', () => PF.S.ask('استعادة الخطة الافتراضية لهذا الدرس؟ ستُحذف تعديلاتك عليه (يمكنك التراجع).', async () => { undo.push(JSON.stringify(P)); P = await defPlan(id); PF.set(KEY(id), null); lastSave = 0; drawForm(); render(); undo.push(JSON.stringify(P)); }), 'sm'),
      PF.act('⬇️ تنزيل Word', () => download(id, P), 'pri'));
    const tabs = h('div', { class: 'lp-tabs', role: 'tablist' }, h('button', { type: 'button', class: 'on', onclick: e => tab(e, 'f') }, '✏️ التحرير'), h('button', { type: 'button', onclick: e => tab(e, 'p') }, '👁️ المعاينة'));
    const wrap = h('div', { class: 'lp-ed', 'data-v': 'f' }, form, h('aside', { class: 'lp-pvw' }, h('div', { class: 'lp-pvh' }, '👁️ معاينة حيّة لملف Word'), pv));
    function tab(e, v) { wrap.dataset.v = v; tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === e.currentTarget)); }
    const nav = h('div', { class: 'lp-nav' }, k > 0 ? PF.btn('→ خطة الدرس السابق', '#/plans/' + ids[k - 1], 'sm') : h('span'), PF.btn('▶️ افتح عرض الدرس', '#/' + id + '/1', 'sm'), k < ids.length - 1 ? PF.btn('خطة الدرس التالي ←', '#/plans/' + ids[k + 1], 'sm') : h('span'));
    PF.rc(main, PF.head('📝 خطة الدرس ' + inf.code + ' ' + (inf.part || ''), inf.title, 'عدّل أي جزء وستُحفظ تعديلاتك تلقائياً وتظهر فوراً في المعاينة. زر «⬇️ تنزيل Word» يُخرج الخطة على القالب الرسمي.', '#22c55e'), bar, tabs, wrap, nav);
    drawForm(); render();
    const key = e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !/^(INPUT|TEXTAREA)$/.test((e.target || {}).tagName)) { e.preventDefault(); bar.querySelector('button').click(); } };
    D.addEventListener('keydown', key); W.addEventListener('hashchange', () => D.removeEventListener('keydown', key), { once: true });
  }
  PF.plans = { getPlan, defPlan, docx, clean };
})();
