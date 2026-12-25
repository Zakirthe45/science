/* =====================================================
   pf-player.js — أدوات إضافية داخل الحصة + وضع الزيارة الإشرافية
   الكشاف، الستارة، السبورة المربعة، مؤشر الضوضاء، موسيقى هادئة، المختبر،
   إخفاء المؤشر بعد ٣ ثوانٍ، وشريط الزيارة مع تقرير مطبوع
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF;
  const h = (...a) => PF.h(...a), toAr = x => PF.toAr(x);
  const cur = () => { const m = location.hash.match(/^#\/(L\d\d)\/(\d+)/); return m ? { id: m[1], n: +m[2] } : null; };
  const layer = () => D.fullscreenElement || D.body;
  const closeBtn = (fn, label = 'إغلاق') => h('button', { class: 'pf-x', type: 'button', onclick: fn, 'aria-label': label }, '✕ ' + label);

  /* ---------- حقن الأزرار في شريط المشغّل ---------- */
  const mo = new MutationObserver(() => { const dock = D.querySelector('#v3 .v3-dock'); if (dock && !dock.dataset.pf) inject(dock); });
  const start = () => mo.observe(D.body, { childList: true, subtree: true });
  if (D.body) start(); else D.addEventListener('DOMContentLoaded', start);
  function inject(dock) {
    dock.dataset.pf = 1;
    const mk = (e, label, fn, title, cls = '') => h('button', { class: cls, type: 'button', title, onclick: fn, html: `<span style="font-size:24px;line-height:1">${e}</span><span class="lb">${label}</span>` });
    const fs = Array.from(dock.children).find(b => /ملء الشاشة/.test(b.title || ''));
    const visitB = mk('👁️', 'الزيارة', () => toggleVisit(), 'وضع الزيارة الإشرافية (V)', visitOn() ? 'on' : '');
    visitB.id = 'pf-visitbtn';
    dock.insertBefore(mk('🧰', 'أدوات+', e => toolsMenu(e.currentTarget), 'أدوات إضافية: الكشاف، الستارة، السبورة، الضوضاء، الموسيقى، المختبر'), fs || null);
    dock.insertBefore(visitB, fs || null);
    if (visitOn()) panel();
  }
  function toolsMenu(anchor) {
    const old = D.querySelector('.pf-tmenu'); if (old) return old.remove();
    const c = cur(), hasLab = c && W.LABS && W.LABS[c.id];
    const it = (e, t, k, fn) => h('button', { type: 'button', onclick: () => { m.remove(); fn(); } }, h('span', null, e), h('b', null, t), h('kbd', null, k));
    const m = h('div', { class: 'pf-tmenu', role: 'menu' }, it('🔦', 'الكشاف', 'K', spotlight), it('🎭', 'الستارة', 'C', curtain), it('🟦', 'السبورة المربعة', 'W', board), it('🔉', 'مؤشر الضوضاء', '', noise), it('🎵', music.on ? 'إيقاف الموسيقى' : 'موسيقى هادئة', '', () => music.toggle()), hasLab ? it('🧪', 'مختبر الدرس', 'L', lab) : null);
    layer().append(m); const r = anchor.getBoundingClientRect(); m.style.left = Math.max(8, r.left + r.width / 2 - 140) + 'px'; m.style.bottom = (innerHeight - r.top + 10) + 'px';
    setTimeout(() => D.addEventListener('pointerdown', function f(e) { if (!m.contains(e.target)) { m.remove(); D.removeEventListener('pointerdown', f, true); } }, true), 0);
  }

  /* ---------- الكشاف ---------- */
  function spotlight() {
    const old = D.querySelector('.pf-spot'); if (old) return old.close();
    let R = 170, x = innerWidth / 2, y = innerHeight / 2;
    const el = h('div', { class: 'pf-spot' }), paint = () => el.style.background = `radial-gradient(circle ${R}px at ${x}px ${y}px, transparent 0 ${R - 6}px, rgba(0,0,0,.9) ${R}px)`;
    const mv = e => { x = e.clientX; y = e.clientY; paint(); }, wh = e => { if (!D.querySelector('.pf-spot')) return; R = Math.max(60, Math.min(600, R - e.deltaY * .4)); paint(); };
    el.close = () => { el.remove(); D.removeEventListener('pointermove', mv); D.removeEventListener('wheel', wh); };
    el.append(h('div', { class: 'pf-tip' }, 'الكشاف: حرّك المؤشر | عجلة الفأرة للتكبير | K أو Esc للإغلاق'));
    D.addEventListener('pointermove', mv); D.addEventListener('wheel', wh, { passive: true }); paint(); layer().append(el);
  }
  /* ---------- الستارة ---------- */
  function curtain() {
    const old = D.querySelector('.pf-curtain'); if (old) return old.remove();
    let H = innerHeight * .92;
    const el = h('div', { class: 'pf-curtain', style: 'height:' + H + 'px' }), grip = h('div', { class: 'pf-grip', title: 'اسحب لكشف جزء من الشاشة' }, '⇕ اسحب الستارة');
    let dy = null;
    grip.addEventListener('pointerdown', e => { dy = e.clientY - H; grip.setPointerCapture(e.pointerId); });
    grip.addEventListener('pointermove', e => { if (dy == null) return; H = Math.max(40, Math.min(innerHeight, e.clientY - dy)); el.style.height = H + 'px'; });
    grip.addEventListener('pointerup', () => dy = null);
    el.append(closeBtn(() => el.remove()), grip); layer().append(el);
  }
  /* ---------- السبورة المربعة ---------- */
  function board() {
    const old = D.querySelector('.pf-board'); if (old) return old.remove();
    const cv = h('canvas'), ctx = cv.getContext('2d'); let col = '#0f172a', size = 5, er = false, last = null;
    const fit = () => { const img = cv.width ? ctx.getImageData(0, 0, cv.width, cv.height) : null; cv.width = innerWidth; cv.height = innerHeight; if (img) ctx.putImageData(img, 0, 0); };
    const bar = h('div', { class: 'pf-bbar' }, ['#0f172a', '#dc2626', '#2563eb', '#16a34a', '#f59e0b'].map(c => h('button', { type: 'button', class: 'pf-dot', style: 'background:' + c, 'aria-label': 'لون', onclick: () => { col = c; er = false; } })),
      h('button', { type: 'button', onclick: () => { size = size === 5 ? 12 : 5; }, title: 'سُمك القلم' }, '✏️ السُّمك'), h('button', { type: 'button', onclick: () => { er = true; } }, '🧽 ممحاة'), h('button', { type: 'button', onclick: () => ctx.clearRect(0, 0, cv.width, cv.height) }, '🗑️ مسح'), closeBtn(() => el.remove()));
    const el = h('div', { class: 'pf-board' }, cv, bar);
    cv.addEventListener('pointerdown', e => { last = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => { if (!last) return; ctx.globalCompositeOperation = er ? 'destination-out' : 'source-over'; ctx.strokeStyle = col; ctx.lineWidth = er ? 40 : size; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(last[0], last[1]); ctx.lineTo(e.clientX, e.clientY); ctx.stroke(); last = [e.clientX, e.clientY]; });
    cv.addEventListener('pointerup', () => last = null);
    layer().append(el); fit();
  }
  /* ---------- مؤشر الضوضاء (يحتاج إذن الميكروفون) ---------- */
  function noise() {
    const old = D.querySelector('.pf-noise'); if (old) return old.close();
    const face = h('span', { class: 'pf-nf' }, '🎤'), bar = h('i'), txt = h('small', null, 'اطلب إذن الميكروفون…');
    const el = h('div', { class: 'pf-noise' }, face, h('div', { class: 'pf-nbar' }, bar), txt, h('button', { type: 'button', class: 'pf-x', onclick: () => el.close() }, '✕'));
    let stream, ctxA, raf; el.close = () => { cancelAnimationFrame(raf); stream && stream.getTracks().forEach(t => t.stop()); ctxA && ctxA.close(); el.remove(); };
    layer().append(el);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { txt.textContent = 'الميكروفون غير متاح في هذا المتصفح'; return; }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(s => { stream = s; ctxA = new (W.AudioContext || W.webkitAudioContext)(); const an = ctxA.createAnalyser(); an.fftSize = 1024; ctxA.createMediaStreamSource(s).connect(an); const buf = new Float32Array(an.fftSize);
      const loop = () => { an.getFloatTimeDomainData(buf); let rms = 0; buf.forEach(v => rms += v * v); rms = Math.sqrt(rms / buf.length); const lv = Math.min(1, rms * 9);
        bar.style.width = (lv * 100) + '%'; bar.style.background = lv < .35 ? '#22c55e' : lv < .65 ? '#f59e0b' : '#ef4444'; face.textContent = lv < .35 ? '🙂' : lv < .65 ? '😐' : '🙉'; txt.textContent = lv < .35 ? 'هدوء ممتاز' : lv < .65 ? 'الصوت يرتفع' : 'الصوت عالٍ جداً!'; raf = requestAnimationFrame(loop); };
      loop(); }).catch(() => { txt.textContent = 'لم يُسمح باستخدام الميكروفون'; });
  }
  /* ---------- موسيقى هادئة مولّدة بالمتصفح (بلا ملفات) ---------- */
  const music = { on: false, toggle() { this.on ? this.stop() : this.play(); },
    play() { try { const A = this.ctx = new (W.AudioContext || W.webkitAudioContext)(), out = A.createGain(); out.gain.value = .05; const lp = A.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(out); out.connect(A.destination);
      const chords = [[261.6, 329.6, 392], [220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7]]; let i = 0;
      const playChord = () => { const t = A.currentTime; chords[i++ % 4].forEach(f => { const o = A.createOscillator(), g = A.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.5, t + 1.5); g.gain.linearRampToValueAtTime(0, t + 4); o.connect(g); g.connect(lp); o.start(t); o.stop(t + 4.1); }); };
      playChord(); this.t = setInterval(playChord, 4000); this.on = true; PF.S.toast('🎵 موسيقى هادئة'); } catch (e) { PF.S.toast('الصوت غير مدعوم'); } },
    stop() { clearInterval(this.t); this.ctx && this.ctx.close(); this.on = false; } };
  W.addEventListener('hashchange', () => { if (!cur()) { music.on && music.stop(); D.querySelectorAll('.pf-spot,.pf-noise').forEach(e => e.close ? e.close() : e.remove()); D.querySelectorAll('.pf-curtain,.pf-board,.pf-labov,.pf-visit,.pf-tmenu').forEach(e => e.remove()); } });
  /* ---------- مختبر الدرس فوق الشريحة ---------- */
  function lab() {
    const c = cur(); if (!c || !W.LABS || !W.LABS[c.id]) return PF.S.toast('لا يوجد مختبر لهذا الدرس');
    const old = D.querySelector('.pf-labov'); if (old) return old.remove();
    const host = h('div', { class: 'pf-labhost pf' }); const el = h('div', { class: 'pf-labov' }, h('div', { class: 'pf-labovh' }, h('b', null, '🧪 ' + W.LABS[c.id].title), closeBtn(() => { stop && stop(); el.remove(); })), host);
    layer().append(el); const stop = W.LABS.render(host, c.id, { mode: 'present' });
  }
  /* ---------- إخفاء مؤشر الفأرة بعد ٣ ثوانٍ في العرض ---------- */
  let hideT = 0; D.addEventListener('pointermove', () => { D.body.classList.remove('pf-cur-hide'); clearTimeout(hideT); if (D.getElementById('v3')) hideT = setTimeout(() => { if (D.getElementById('v3')) D.body.classList.add('pf-cur-hide'); }, 3000); }, { passive: true });

  /* ---------- اختصارات لوحة المفاتيح ---------- */
  D.addEventListener('keydown', e => {
    if (!D.getElementById('v3') || (e.target.closest && e.target.closest('input,textarea,select'))) return;
    const k = e.key;
    if (k === 'Escape') { D.querySelectorAll('.pf-spot').forEach(x => x.close()); D.querySelectorAll('.pf-tmenu').forEach(x => x.remove()); return; }
    if ('vVر'.includes(k)) toggleVisit(); else if ('kKن'.includes(k)) spotlight(); else if ('cCؤ'.includes(k)) curtain(); else if ('wWص'.includes(k)) board(); else if ('lLم'.includes(k)) lab();
  });

  /* ======================= وضع الزيارة الإشرافية ======================= */
  const SKILL = { cipher: 'التفكير المنطقي وفك الرموز', cover: 'إثارة الدافعية', goals: 'وضوح الأهداف', predict: 'التنبؤ والتبرير', predictReveal: 'الملاحظة والتفسير', explain: 'الملاحظة والفهم', anatomy: 'التعليم بالأقران', flips: 'التعليم بالأقران', compare: 'المقارنة', sim: 'الاستقصاء وضبط المتغيرات', scene: 'الملاحظة', joints: 'التصور المكاني',
    sortcols: 'التصنيف', order: 'التسلسل', match: 'الربط', memory: 'التذكّر', clues: 'الاستنتاج', tfrush: 'تصحيح المفاهيم الخاطئة', pickimg: 'الاستنتاج من الصور', quick: 'الاستنتاج السريع', doctors: 'الدقة العلمية', boxes: 'المراجعة', expert: 'البحث في الكتاب والتعاون', verify: 'العرض والتواصل',
    assess: 'التقويم الذاتي والأقران', stars: 'التفكير العليا (تمايز)', exit321: 'التأمل في التعلم', winner: 'الروح الرياضية', closing: 'التلخيص', story: 'الربط بالحياة', millionaire: 'التذكّر والفهم', balloons: 'تصحيح المفاهيم', wheel: 'الاسترجاع', escape: 'حل المشكلات', basket: 'التطبيق', rockets: 'حل المسائل', hotspot: 'التعرّف على التراكيب', tagdrop: 'توسيم الرسوم' };
  const VALUE = ['احترام الرأي الآخر', 'الأمانة العلمية', 'التعاون وتحمل المسؤولية', 'التنظيم والدقة', 'الروح الرياضية والمنافسة الشريفة', 'تحمل مسؤولية التعلم', 'المواطنة والاستدامة'];
  const visitOn = () => !!PF.get('visitCur', null);
  function toggleVisit() {
    const c = cur(); if (!c) return;
    const v = PF.get('visitCur', null);
    if (v) { finish(); return; }
    PF.set('visitCur', { id: c.id, date: PF.toAr ? PF.today() : '', sec: PF.S.curSec(), t0: Date.now(), slides: {}, awards: [], last: PF.S.getScores() });
    D.getElementById('pf-visitbtn') && D.getElementById('pf-visitbtn').classList.add('on');
    PF.S.toast('👁️ بدأ وضع الزيارة: يُسجَّل زمن كل مرحلة والاستراتيجيات ونتائج التقييم'); panel();
  }
  let tick = 0, pnl = null;
  function panel() {
    if (pnl && pnl.isConnected) return;
    pnl = h('aside', { class: 'pf-visit', 'aria-label': 'شريط الزيارة الإشرافية' });
    layer().append(pnl);
    clearInterval(tick); tick = setInterval(update, 1000); update();
    const onSc = () => { const v = PF.get('visitCur', null), c = cur(); if (!v || !c) return; const sc = PF.S.getScores(); sc.forEach((s, g) => { const d = s - (v.last[g] || 0); if (d > 0) v.awards.push({ n: c.n, g, d }); }); v.last = sc; PF.set('visitCur', v); update(); };
    D.addEventListener('scores', onSc); pnl._off = () => D.removeEventListener('scores', onSc);
  }
  async function update() {
    const v = PF.get('visitCur', null), c = cur();
    if (!v || !c || !D.getElementById('v3')) { if (pnl) { pnl._off && pnl._off(); pnl.remove(); } clearInterval(tick); pnl = null; return; }
    if (c.id !== v.id) return;
    v.slides[c.n] = (v.slides[c.n] || 0) + 1; PF.set('visitCur', v);
    const L = W.LESSONS[c.id]; if (!L) return; W.V3.normStrat(L);
    const s = L.slides[c.n - 1] || {}, PH = W.V3.PH, cats = (W.COMMON || {}).alCategories || [];
    const st = L.strategies.filter(x => x.slide === s.id), el = Math.floor((Date.now() - v.t0) / 1000);
    const groupsHere = new Set(v.awards.filter(a => a.n === c.n).map(a => a.g)).size, G = PF.S.groups().length;
    const done = new Set(Object.keys(v.slides).filter(k => v.slides[k] >= 10).map(k => (L.slides[+k - 1] || {}).id));
    const nStr = L.strategies.filter(x => done.has(x.slide)).length;
    if (!pnl || !pnl.isConnected) return;
    PF.S.rc(pnl, h('div', { class: 'pf-vh' }, h('b', null, '👁️ وضع الزيارة'), h('span', { class: 'pf-vt' }, toAr(Math.floor(el / 60)) + ':' + toAr(String(el % 60).padStart(2, '0'))), h('button', { type: 'button', class: 'pf-x', title: 'طيّ', onclick: () => pnl.classList.toggle('min') }, '⇔')),
      h('div', { class: 'pf-vb' },
        h('section', null, h('small', null, '🎯 أهداف الدرس'), h('ol', null, (L.meta.objectives || []).map(o => h('li', null, o)))),
        h('section', null, h('small', null, '📍 المرحلة والشريحة'), h('b', { style: 'color:' + ((PH[s.section] || {}).c || '#fff') }, (PH[s.section] || {}).n || ''), h('div', null, toAr(c.n) + ' / ' + toAr(L.slides.length) + ' — ' + PF.strip(s.title || ''))),
        h('section', null, h('small', null, '🧠 الاستراتيجية الجارية وفئتها'), st.length ? st.map(x => h('div', { class: 'pf-vs' }, h('b', null, x.name), h('span', null, cats[x.cat - 1] || ''))) : h('div', null, (W.V3.KICK || {})[s.type] || '—')),
        h('section', null, h('small', null, '🛠️ المهارة | 💎 القيمة'), h('div', null, SKILL[s.type] || 'الفهم العلمي'), h('div', null, VALUE[((st[0] || {}).cat || 3) - 1])),
        h('section', null, h('small', null, '📊 التقييم اللحظي'), h('b', null, toAr(groupsHere) + ' من ' + toAr(G) + ' مجموعات'), h('div', null, 'حصلت على نقاط في هذا النشاط')),
        h('section', null, h('small', null, '✅ المنفذ حتى الآن'), h('div', null, toAr(nStr) + ' استراتيجية من ' + toAr(L.strategies.length)))),
      h('button', { type: 'button', class: 'pf-btn pri', onclick: finish }, '🏁 إنهاء الحصة وطباعة التقرير'));
  }
  function finish() {
    const v = PF.get('visitCur', null); if (!v) return;
    const L = W.LESSONS[v.id];
    const rec = { id: v.id, title: L ? L.meta.title : v.id, date: v.date || PF.today(), sec: v.sec, total: Math.round((Date.now() - v.t0) / 1000), slides: v.slides, awards: v.awards, final: PF.S.getScores() };
    const all = PF.get('visits', []); all.push(rec); PF.set('visits', all.slice(-40)); PF.set('visitCur', null);
    if (pnl) { pnl._off && pnl._off(); pnl.remove(); pnl = null; } clearInterval(tick);
    location.hash = '#/visit/' + (Math.min(all.length, 40) - 1);
  }
})();
