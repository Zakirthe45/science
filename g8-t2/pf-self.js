/* =====================================================
   pf-self.js — وضع التعلم الذاتي (صفحة تمرير للبيت) + إعدادات إمكانية الوصول
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF;
  const h = (...a) => PF.h(...a), toAr = x => PF.toAr(x);

  /* ---------- القراءة الآلية بالعربية ---------- */
  PF.speak = t => { try { const s = W.speechSynthesis; if (!s) throw 0; s.cancel(); const u = new SpeechSynthesisUtterance(PF.strip(t)); u.lang = 'ar-SA'; u.rate = .9; const v = s.getVoices().find(v => /^ar/.test(v.lang)); if (v) u.voice = v; else PF.S.toast('لا يوجد صوت عربي مثبت على هذا الجهاز'); s.speak(u); } catch (e) { PF.S.toast('الاستماع غير مدعوم في هذا المتصفح'); } };
  const say = t => h('button', { class: 'pf-ib pf-say', type: 'button', title: 'استمع', 'aria-label': 'استمع للنص', onclick: () => PF.speak(t) }, '🔊');

  PF.routes.self = async ([id]) => {
    const l = PF.info(id); if (!l || l.status !== 'ready') return PF.routes.map();
    const L = await PF.lesson(id), v = L.visualSummary || {}, u = PF.unit(l.unit), bank = PF.bank(L);
    const key = 'self:' + id, saved = PF.get(key, 0);
    const pick = obj => PF.shuffle(bank.filter(q => q.obj === obj && q.kind === 'mcq'))[0] || PF.shuffle(bank)[0];
    const other = (txt, alt) => { const box = h('div', { class: 'pf-alt', hidden: true }, alt);
      return [h('button', { class: 'pf-btn sm', type: 'button', onclick: () => { box.hidden = !box.hidden; } }, '💡 اشرح لي بطريقة أخرى'), box]; };
    const check = (q, n) => { if (!q) return null; const fb = h('div', { class: 'pf-fb' }); let done = false;
      return h('section', { class: 'pf-self-s pf-chk-s pf-rv', 'data-i': n }, h('h3', null, '✋ تحقّق قبل أن تكمل'), h('div', { class: 'pf-q', html: q.q }),
        h('div', { class: 'pf-opts' }, PF.shuffle(q.opts).map(o => h('button', { class: 'pf-opt', type: 'button', html: o.t, onclick: e => { if (done) return;
          if (o.k === q.a) { done = true; e.currentTarget.classList.add('ok'); PF.S.sfx.ok(); PF.record(q, true); PF.addXP(5); PF.S.rc(fb, h('div', { class: 'pf-good' }, '✅ ', h('span', { html: q.why || 'أحسنت!' }))); }
          else { e.currentTarget.classList.add('no'); e.currentTarget.disabled = true; PF.S.sfx.bad(); PF.record(q, false); PF.S.rc(fb, h('div', { class: 'pf-hint' }, '🤔 ', o.why ? h('span', { html: o.why }) : 'ارجع إلى الفقرة أعلاه وحاول مرة أخرى.')); }
          PF.S.arabize(fb); } }))), fb); };
    const sec = (n, icon, title, body, alt, speakTxt) => h('section', { class: 'pf-self-s pf-rv', 'data-i': n }, h('div', { class: 'pf-sh' }, h('h2', null, icon + ' ' + title), speakTxt ? say(speakTxt) : null), body, alt ? other(title, alt) : null);
    let n = 0;
    const parts = [
      sec(n++, '🎯', 'أهداف الدرس', h('ol', { class: 'pf-ul' }, (L.meta.objectives || []).map(o => h('li', null, o))), null, (L.meta.objectives || []).join('. ')),
      sec(n++, '💡', 'الفكرة الكبرى', h('p', { class: 'pf-bigidea' }, v.mainIdea), h('p', null, v.conclusion), v.mainIdea),
      sec(n++, '📖', 'المصطلحات كما في الكتاب', h('div', { class: 'pf-gloss' }, (v.defs || []).map(d => { const g = (PF.PD().glossary || {})[d.t] || [];
        return h('article', { class: 'pf-term', style: '--uc:' + u.color }, g[1] ? h('img', { src: 'img/' + g[1], alt: d.t, loading: 'lazy' }) : h('div', { class: 'pf-tph' }, '🔬'), h('div', { class: 'pf-tb' }, h('div', { class: 'pf-th' }, h('h3', null, d.t), say(d.t + '. ' + d.d)), g[0] ? h('div', { class: 'pf-en ltr' }, g[0]) : null, h('p', null, d.d))); })),
        h('ul', { class: 'pf-ul' }, (v.remember || []).map(r => h('li', null, r))), (v.defs || []).map(d => d.t + ': ' + d.d).join('. ')),
      check(pick('g1'), n++),
      v.functions ? sec(n++, '🧩', v.functionsTitle || 'الأنواع والوظائف', h('div', { class: 'pf-fgrid' }, v.functions.map(f => h('div', { class: 'pf-fcard' }, h('b', null, f.h), h('p', null, f.t)))), v.process ? h('div', null, h('b', null, v.process.title + ': '), v.process.steps.map(s => s.h + ' (' + s.t + ')').join(' ← ')) : null, v.functions.map(f => f.h + ': ' + f.t).join('. ')) : null,
      v.process ? sec(n++, '🔁', v.process.title, h('ol', { class: 'pf-seq' }, v.process.steps.map(s => h('li', null, h('b', null, s.h + ': '), s.t))), null, v.process.steps.map(s => s.h + '، ' + s.t).join('. ')) : null,
      check(pick('g2'), n++),
      v.compare ? sec(n++, '⚖️', v.compare.title, h('div', { class: 'pf-tblw' }, h('table', { class: 'pf-tbl' }, h('thead', null, h('tr', null, v.compare.head.map(x => h('th', null, x)))), h('tbody', null, v.compare.rows.map(r => h('tr', null, r.map(c => h('td', null, c))))))), null, null) : null,
      h('section', { class: 'pf-self-s pf-rv', 'data-i': n++ }, h('h2', null, '🚀 أكمل رحلتك'), h('div', { class: 'pf-acts' }, W.LABS && W.LABS[id] ? PF.btn('🧪 المختبر الافتراضي', '#/lab/' + id, 'pri') : null, PF.btn('👑 ملك السلسلة', '#/play/chain/' + id), PF.btn('🧠 البطاقات الذكية', '#/play/cards/' + id), PF.btn('🗂️ الملخص الصوري', '#/' + id + '/summary'), PF.btn('🎮 الواجب ١', '#/' + id + '/hw/1'), PF.btn('🎮 الواجب ٢', '#/' + id + '/hw/2')))
    ].filter(Boolean);
    const prog = h('div', { class: 'pf-selfbar' }, h('i'));
    const main = PF.page('التعلم الذاتي — ' + l.title, PF.head('📱 وضع التعلم الذاتي | الدرس ' + l.code + ' ' + (l.part || ''), l.title, 'اقرأ بالترتيب وأجب عن سؤال التحقق قبل أن تكمل. يُحفظ موضعك تلقائياً، واضغط 🔊 للاستماع.', u.color), prog, h('div', { class: 'pf-self' }, parts));
    /* نقاط حفظ تلقائية: آخر قسم وصل إليه الطالب */
    if (saved > 1) { const t = main.querySelector(`[data-i="${saved}"]`); if (t) { PF.S.toast('↩️ أكملت من حيث توقفت'); setTimeout(() => t.scrollIntoView({ behavior: PF.reduced() ? 'auto' : 'smooth', block: 'start' }), 300); } }
    if ('IntersectionObserver' in W) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const i = +e.target.dataset.i; if (i > PF.get(key, 0)) PF.set(key, i); prog.firstChild.style.width = Math.round((i + 1) / parts.length * 100) + '%'; } }), { threshold: .5 });
      main.querySelectorAll('.pf-self-s').forEach(s => io.observe(s)); }
  };

  /* ---------- إمكانية الوصول: حجم الخط، القراءة المريحة، تقليل الحركة ---------- */
  const A = () => PF.get('a11y', { size: 0, calm: false, still: false });
  const applyA = () => { const a = A(), r = D.documentElement; r.classList.toggle('pf-fs1', a.size === 1); r.classList.toggle('pf-fs2', a.size === 2); r.classList.toggle('pf-calm', !!a.calm); r.classList.toggle('pf-still', !!a.still); };
  PF.a11y = () => {
    const a = A(), set = (k, v) => { const x = A(); x[k] = v; PF.set('a11y', x); applyA(); };
    const sz = h('div', { class: 'pf-acts' }, ['عادي', 'كبير', 'كبير جداً'].map((t, i) => h('button', { type: 'button', class: 'pf-hb' + (a.size === i ? ' on' : ''), onclick: e => { set('size', i); e.currentTarget.parentNode.querySelectorAll('.pf-hb').forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); } }, t)));
    const tg = (k, t) => h('label', { class: 'pf-chk' }, h('input', { type: 'checkbox', checked: a[k] ? '' : null, onchange: e => set(k, e.target.checked) }), t);
    PF.S.modal('♿ إعدادات القراءة والوصول', h('div', { class: 'pf a11y-box', style: 'min-height:0;padding:0;background:none' }, h('p', null, 'حجم الخط:'), sz, tg('calm', 'وضع القراءة المريحة (تباعد أكبر وخلفية هادئة لعسر القراءة)'), tg('still', 'إيقاف الحركة والمؤثرات'), h('p', { class: 'pf-note' }, 'تُحفظ الإعدادات على هذا الجهاز.')));
  };
  applyA();
})();
