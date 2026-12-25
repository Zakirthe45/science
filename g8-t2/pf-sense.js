/* ============================================================
   مختبر الحساسات — قياس حقيقي بأجهزة الطلاب (#/sense)
   ١) مقياس الصوت والطيف (الميكروفون)  ٢) مختبر الحركة (حساس الحركة أو السحب)
   ٣) البوابة الضوئية بالكاميرا        ٤) زمن رد الفعل (الجهاز العصبي)
   كل البيانات تبقى على هذا الجهاز فقط (sci2:sense) ولا تُرسل لأي مكان.
   ============================================================ */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF, X = W.XS, S = W.SCI || {}; if (!PF || !X) return;
  const el = X.el, AR = X.AR, db = X.db('sense');
  const st = () => db.get({ notes: {}, sound: [], gate: [], react: [], motion: [] });
  const save = fn => db.up(v => { fn(v); return v; }, { notes: {}, sound: [], gate: [], react: [], motion: [] });
  const f1 = (v, d = 1) => AR((+v).toFixed(d));
  /* تتبّع الموارد لإيقافها عند مغادرة الصفحة */
  let RES = [];
  const own = stop => { RES.push(stop); return stop; };
  const freeAll = () => { RES.forEach(f => { try { f(); } catch (e) { } }); RES = []; };
  W.addEventListener('hashchange', () => { if (!/^#\/sense/.test(location.hash)) freeAll(); });
  /* لوحة رسم بدقة الشاشة */
  const canvas = (cls, h) => { const c = el('canvas', { class: cls }); c.style.height = h + 'px'; return c; };
  const fit = c => { const r = c.getBoundingClientRect(), d = Math.min(2, W.devicePixelRatio || 1); if (c.width !== Math.round(r.width * d) || c.height !== Math.round(r.height * d)) { c.width = Math.round(r.width * d); c.height = Math.round(r.height * d); } const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); return [g, r.width, r.height]; };
  const loop = fn => { let on = true, raf = 0; const f = t => { if (!on) return; fn(t); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return own(() => { on = false; cancelAnimationFrame(raf); }); };
  const grid = (g, w, h, col = 'rgba(94,234,212,.09)', n = 10) => { g.strokeStyle = col; g.lineWidth = 1; g.beginPath(); for (let i = 1; i < n; i++) { g.moveTo(w * i / n, 0); g.lineTo(w * i / n, h); } for (let i = 1; i < 6; i++) { g.moveTo(0, h * i / 6); g.lineTo(w, h * i / 6); } g.stroke(); };
  const LINK = id => el('a', { class: 'sx-lesson', href: '#/' + id + '/1', html: X.ic('book') + '<span>' + X.lessonName(id) + '</span>' });

  /* ---------------- الأجهزة ---------------- */
  const INST = [
    { k: 'sound', ic: 'wave', t: 'مقياس الصوت والطيف', s: 'الميكروفون', L: 'L03', c: '#22d3ee', d: 'شدة الصوت بالديسيبل، وبصمة الحدة (التردد) تتحرك أمامك لحظة بلحظة، ومولّد نغمات للتجربة.' },
    { k: 'motion', ic: 'rocket', t: 'مختبر الحركة', s: 'حساس الحركة أو السحب', L: 'L18', c: '#a78bfa', d: 'حرّك سيارة على المضمار أو حرّك جوالك، فتُرسم منحنيات المسافة والسرعة والتسارع حيّة. ومعها تحديات «ارسم المنحنى بحركتك».' },
    { k: 'gate', ic: 'eye', t: 'البوابة الضوئية', s: 'الكاميرا', L: 'L18', c: '#fbbf24', d: 'بوابتان افتراضيتان على صورة الكاميرا تقيسان زمن مرور كرة متدحرجة، فتحسب سرعتها من تجربة حقيقية.' },
    { k: 'react', ic: 'neuron', t: 'زمن رد الفعل', s: 'لمس الشاشة', L: 'L08', c: '#f472b6', d: 'كم يحتاج السيال العصبي ليصل من عينك أو أذنك إلى يدك؟ قِس، وقارن البصري بالسمعي، وارسم بيانات الصف.' }];
  const mini = {
    sound: `<rect x="10" y="20" width="220" height="120" rx="16" fill="#03141c" stroke="#22d3ee" stroke-opacity=".5"/>${Array.from({ length: 26 }, (_, i) => { const h = 12 + Math.abs(Math.sin(i * .7) * 60) * (1 - i / 34); return `<rect x="${22 + i * 8}" y="${128 - h}" width="5" height="${h}" rx="2" fill="url(#sg1)"/>`; }).join('')}<defs><linearGradient id="sg1" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#0891b2"/><stop offset=".6" stop-color="#22d3ee"/><stop offset="1" stop-color="#f0abfc"/></linearGradient></defs><path d="M22 60 q10-30 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="#a5f3fc" stroke-width="2.5" opacity=".9"/>`,
    motion: `<rect x="10" y="20" width="220" height="120" rx="16" fill="#0f0a24" stroke="#a78bfa" stroke-opacity=".5"/><path d="M24 128 C80 128 110 120 140 92 S200 34 220 30" fill="none" stroke="#a78bfa" stroke-width="3"/><path d="M24 128 L120 70 L220 70" fill="none" stroke="#22d3ee" stroke-width="2.5" stroke-dasharray="6 5"/><g transform="translate(120 96)"><rect x="-22" y="-12" width="44" height="18" rx="6" fill="#c4b5fd"/><circle cx="-12" cy="8" r="6" fill="#1e1b4b" stroke="#c4b5fd" stroke-width="2"/><circle cx="12" cy="8" r="6" fill="#1e1b4b" stroke="#c4b5fd" stroke-width="2"/></g>`,
    gate: `<rect x="10" y="20" width="220" height="120" rx="16" fill="#1a1405" stroke="#fbbf24" stroke-opacity=".5"/><line x1="70" y1="30" x2="70" y2="130" stroke="#fbbf24" stroke-width="3" stroke-dasharray="6 4"/><line x1="170" y1="30" x2="170" y2="130" stroke="#fbbf24" stroke-width="3" stroke-dasharray="6 4"/><circle cx="118" cy="112" r="14" fill="#f97316"/><path d="M90 112h-40M88 104h-26M88 120h-20" stroke="#fde68a" stroke-width="2.5" stroke-linecap="round" opacity=".7"/><text x="70" y="44" fill="#fde68a" font-size="13" font-weight="800" text-anchor="middle" font-family="Readex Pro,Tahoma">أ</text><text x="170" y="44" fill="#fde68a" font-size="13" font-weight="800" text-anchor="middle" font-family="Readex Pro,Tahoma">ب</text>`,
    react: `<rect x="10" y="20" width="220" height="120" rx="16" fill="#1f0716" stroke="#f472b6" stroke-opacity=".5"/><circle cx="54" cy="80" r="26" fill="#22c55e" opacity=".9"/><circle cx="54" cy="80" r="38" fill="none" stroke="#22c55e" stroke-opacity=".35" stroke-width="3"/><path d="M86 80 C110 40 140 40 152 70 S190 110 206 76" fill="none" stroke="#f472b6" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/><circle cx="206" cy="76" r="8" fill="#fbcfe8"/><text x="150" y="122" fill="#fbcfe8" font-size="20" font-weight="900" text-anchor="middle" font-family="Readex Pro,Tahoma">٢٤٨ م.ث</text>`
  };

  /* ---------------- الواجهة الرئيسية ---------------- */
  function hub() {
    const osc = el('canvas', { class: 'sx-osc', 'aria-hidden': 'true' });
    const bezel = el('div', { class: 'sx-bezel' }, el('div', { class: 'sx-scr' }, osc, el('span', { class: 'sx-rec' }, el('i'), 'LIVE')), el('div', { class: 'sx-knobs' }, ['التردد', 'السعة', 'الزمن'].map(t => el('div', null, el('i'), el('small', null, t)))));
    const root = X.page('sense', 'مختبر الحساسات',
      X.hero({ key: 'sense', chip: ['bolt', 'بيانات حقيقية من جهازك'], small: 'مختبر', big: 'الحساسات', lead: 'جوالك أو حاسوبك يصبح جهاز قياس علميًا: ميكروفون يقيس الصوت ويحلّل تردده، وحساس حركة وسحب يرسم المنحنيات، وكاميرا تصبح بوابة ضوئية، وشاشة تقيس سرعة جهازك العصبي.', stats: [['layers', '٤', 'أجهزة قياس'], ['bolt', 'حيّ', 'رسم لحظي'], ['lock', '١٠٠٪', 'على جهازك فقط']], art: bezel }),
      X.sec('gear', 'اختر جهاز القياس', 'كل جهاز مرتبط بدرس، ومعه بطاقة استقصاء كاملة'),
      el('div', { class: 'sx-grid' }, INST.map((I, i) => el('a', { class: 'sx-card xs-rv xs-tilt', href: '#/sense/' + I.k, style: '--c:' + I.c, onclick: () => X.snd.glass() },
        el('div', { class: 'sx-cart', html: X.svg(240, 160, mini[I.k]) }), el('span', { class: 'sx-no' }, 'الجهاز ' + AR(i + 1)),
        el('div', { class: 'sx-cbody' }, el('div', { class: 'sx-ch' }, X.icn(I.ic), el('b', null, I.t)), el('p', null, I.d), el('div', { class: 'sx-tags' }, el('span', null, 'يستخدم: ' + I.s), el('span', null, X.lessonName(I.L).split(':')[0])), el('em', null, 'شغّل الجهاز ←'))))),
      el('div', { class: 'sx-note xs-rv' }, X.icn('lock'), el('p', null, 'الميكروفون والكاميرا يعملان فقط بعد إذنك، ولا يُسجَّل صوت ولا تُحفظ صور: تُحلَّل الإشارة لحظيًا ثم تُهمل. إن رفض المتصفح الإذن، ستجد في كل جهاز وضعًا بديلًا يعمل دون حساس.')));
    X.tilt(root);
    let t0 = performance.now();
    loop(t => { if (!osc.isConnected) return; const [g, w, h] = fit(osc), k = (t - t0) / 1000; g.clearRect(0, 0, w, h); grid(g, w, h, 'rgba(94,234,212,.12)');
      [['#22d3ee', 1, 0, 3], ['#f0abfc', .55, 1.3, 2]].forEach(([c, a, ph, lw]) => { g.beginPath(); for (let x = 0; x <= w; x += 2) { const u = x / w; const y = h / 2 + Math.sin(u * 14 + k * 3 + ph) * h * .28 * a * Math.sin(u * Math.PI) + Math.sin(u * 41 + k * 7) * h * .04 * a; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.strokeStyle = c; g.lineWidth = lw; g.shadowColor = c; g.shadowBlur = 14; g.stroke(); g.shadowBlur = 0; }); });
  }

  /* ---------------- هيكل صفحة الجهاز ---------------- */
  const INQ = {
    sound: { q: 'ما العلاقة بين ما نسمعه (علوّ الصوت وحدّته) وما يقيسه الجهاز (الشدة والتردد)؟', steps: ['اضغط «شغّل الميكروفون» واسمح بالإذن.', 'تكلّم بهدوء ثم بصوت أعلى: راقب مؤشر الديسيبل.', 'شغّل مولّد النغمات بتردد ٣٠٠ ثم ١٢٠٠ هرتز: راقب موضع القمة في الطيف.', 'التقط قراءة لثلاثة أصوات من الفصل وسجّلها في الجدول.'], c: 'كلما زادت سعة الموجة زادت شدة الصوت (الديسيبل)، وكلما زاد التردد ارتفعت حدّة الصوت وانتقلت القمة يمينًا في الطيف.' },
    motion: { q: 'كيف يظهر السكون والسرعة الثابتة والتسارع في منحنيات الحركة؟', steps: ['اختر تحديًا، وانظر إلى المنحنى المطلوب (الخط الباهت).', 'اضغط «ابدأ التسجيل» وحرّك السيارة لتطابق المنحنى.', 'قارن منحنى السرعة–الزمن بمنحنى المسافة–الزمن.', 'سجّل نسبة المطابقة، وفسّر شكل كل منحنى.'], c: 'الخط الأفقي في منحنى المسافة–الزمن = سكون، والخط المائل المستقيم = سرعة ثابتة، والمنحنى المتقوّس = تسارع؛ وميل منحنى السرعة–الزمن هو التسارع.' },
    gate: { q: 'كم سرعة كرة تتدحرج على منحدر؟ وهل تتغيّر بتغيّر ارتفاع المنحدر؟', steps: ['ضع الجوال أو الحاسوب بحيث تُرى طاولة الكرة من الجانب.', 'حرّك البوابتين أ وب فوق علامتين على الطاولة، وقِس المسافة بينهما بالمسطرة.', 'أدخل المسافة بالسنتيمتر، واضغط «جهّز البوابة»، ثم دحرج الكرة.', 'كرّر ٣ مرات لكل ارتفاع، واحسب المتوسط.'], c: 'السرعة المتوسطة = المسافة ÷ الزمن. وكلما زاد ارتفاع المنحدر زادت سرعة الكرة عند البوابتين.' },
    react: { q: 'أيهما أسرع: استجابتنا لمثير بصري أم لمثير سمعي؟ وهل يتحسّن زمن رد الفعل بالتدريب؟', steps: ['اختر المثير: بصري (ضوء) أو سمعي (صوت).', 'انتظر حتى يتحوّل اللون إلى الأخضر أو تسمع الصوت، ثم المس بأسرع ما يمكن.', 'أكمل ٥ محاولات، ثم احفظ متوسطك في لوحة الصف.', 'قارن متوسطات الصف للمثيرين في الرسم البياني.'], c: 'ينتقل السيال العصبي من المستقبِل (العين أو الأذن) عبر عصب حسي إلى الدماغ، ثم عبر عصب حركي إلى العضلة. وغالبًا تكون الاستجابة للصوت أسرع قليلًا من الضوء.' } };
  function frame(k, ...device) {
    const I = INST.find(x => x.k === k), N = st().notes[k] || '';
    const pred = el('textarea', { class: 'sx-in', rows: 3, placeholder: 'اكتب تنبؤك قبل القياس…' }); pred.value = N; pred.oninput = () => save(v => { v.notes[k] = pred.value; });
    const concl = el('details', { class: 'sx-concl' }, el('summary', null, X.icn('bulb'), 'اكشف الاستنتاج العلمي بعد القياس'), el('p', null, INQ[k].c));
    const head = el('header', { class: 'sx-top xs-rv', style: '--c:' + I.c }, el('a', { class: 'sx-back', href: '#/sense', html: X.ic('folder') + '<span>كل الأجهزة</span>' }), el('div', { class: 'sx-tt' }, X.icn(I.ic), el('div', null, el('small', null, 'مختبر الحساسات • ' + I.s), el('h1', null, I.t))), LINK(I.L));
    const side = el('aside', { class: 'sx-inq xs-rv' }, el('span', { class: 'sx-k' }, X.icn('search'), 'بطاقة الاستقصاء'), el('h3', null, INQ[k].q), el('label', { class: 'sx-lab' }, 'تنبؤي:', pred), el('ol', { class: 'sx-steps' }, INQ[k].steps.map(s => el('li', null, s))), concl);
    return X.page('sense', I.t, el('div', { class: 'sx-room', style: '--c:' + I.c }, head, el('div', { class: 'sx-split' }, el('div', { class: 'sx-dev xs-rv' }, ...device), side)));
  }
  const table = (cols, rows, empty) => rows.length ? el('table', { class: 'sx-tbl' }, el('thead', null, el('tr', null, cols.map(c => el('th', null, c)))), el('tbody', null, rows.map(r => el('tr', null, r.map(c => el('td', null, c)))))) : el('p', { class: 'sx-empty' }, empty);

  /* ================= ١) مقياس الصوت والطيف ================= */
  function sound() {
    const meter = el('div', { class: 'sx-meter' }), spec = canvas('sx-spec', 220), wave = canvas('sx-wave', 90);
    const db0 = el('b', { class: 'sx-big ltr' }, '—'), hz0 = el('b', { class: 'sx-big ltr' }, '—'), pk = el('small', null, 'أعلى قراءة: —'), pitch = el('small', null, 'الحدّة: —');
    const msg = el('p', { class: 'sx-msg' }, 'اضغط «شغّل الميكروفون» لتبدأ. لن يُسجَّل أي صوت.');
    const cal = el('input', { type: 'range', min: -20, max: 20, value: st().cal || 0, 'aria-label': 'معايرة' }), calv = el('span', null, AR(+cal.value));
    cal.oninput = () => { calv.textContent = AR(+cal.value); save(v => { v.cal = +cal.value; }); };
    const fr = el('input', { type: 'range', min: 150, max: 2500, step: 10, value: 440, 'aria-label': 'تردد المولّد' }), frv = el('b', { class: 'ltr' }, '٤٤٠');
    const lab = el('input', { class: 'sx-in sm', placeholder: 'اسم الصوت (مثلاً: همس، تصفيق)', maxlength: 30 });
    const tbox = el('div');
    let ctx = null, an = null, osc = null, gain = null, stream = null, peak = 0, cur = { db: 0, hz: 0 };
    const paintT = () => tbox.replaceChildren(table(['الصوت', 'الشدة (ديسيبل تقريبي)', 'التردد الغالب (هرتز)'], st().sound.map(r => [r.l, f1(r.db, 0), r.hz ? AR(Math.round(r.hz)) : '—']), 'لا قراءات بعد — التقط أول قراءة.'));
    const ensure = () => { if (ctx) return; ctx = new (W.AudioContext || W.webkitAudioContext)(); an = ctx.createAnalyser(); an.fftSize = 4096; an.smoothingTimeConstant = .55; own(() => { try { stream && stream.getTracks().forEach(t => t.stop()); ctx.close(); } catch (e) { } }); run(); };
    const startMic = async () => { ensure(); try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); ctx.createMediaStreamSource(stream).connect(an); msg.textContent = 'الميكروفون يعمل ✓ — القراءات تقريبية لأن ميكروفونات الأجهزة غير معايرة.'; msg.className = 'sx-msg ok'; micB.disabled = true; X.snd.ok(); } catch (e) { msg.textContent = 'لم يُسمح باستخدام الميكروفون. يمكنك تجربة مولّد النغمات: سيظهر طيفه هنا مباشرة.'; msg.className = 'sx-msg warn'; } };
    const tone = () => { ensure(); if (osc) { osc.stop(); osc = null; toneB.innerHTML = X.ic('play') + '<span>شغّل النغمة</span>'; return; } osc = ctx.createOscillator(); gain = ctx.createGain(); gain.gain.value = .06; osc.frequency.value = +fr.value; osc.connect(gain); gain.connect(ctx.destination); gain.connect(an); osc.start(); toneB.innerHTML = X.ic('clock') + '<span>أوقف النغمة</span>'; };
    fr.oninput = () => { frv.textContent = AR(+fr.value); if (osc) osc.frequency.setTargetAtTime(+fr.value, ctx.currentTime, .02); };
    const micB = el('button', { type: 'button', class: 'xh-btn', onclick: startMic, html: X.ic('wave') + '<span>شغّل الميكروفون</span>' });
    const toneB = el('button', { type: 'button', class: 'xh-ghost', onclick: tone, html: X.ic('play') + '<span>شغّل النغمة</span>' });
    const capB = X.btn('📸 التقط قراءة', () => { if (!ctx) { S.toast && S.toast('شغّل الميكروفون أو النغمة أولًا'); return; } save(v => { v.sound.push({ l: lab.value.trim() || ('قراءة ' + AR(v.sound.length + 1)), db: cur.db, hz: cur.hz }); v.sound = v.sound.slice(-12); }); lab.value = ''; X.snd.pin(); paintT(); }, 'pri');
    const clrB = X.btn('مسح الجدول', () => { if (confirm('مسح كل قراءات الصوت؟')) { save(v => { v.sound = []; }); paintT(); } });
    // عدّاد الإبرة
    meter.innerHTML = X.svg(320, 190, `<defs><linearGradient id="smz" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#22c55e"/><stop offset=".55" stop-color="#facc15"/><stop offset=".75" stop-color="#f97316"/><stop offset="1" stop-color="#ef4444"/></linearGradient></defs>
      <path d="M30 170 A130 130 0 0 1 290 170" fill="none" stroke="url(#smz)" stroke-width="14" stroke-linecap="round"/>${Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (1 - i / 12), x1 = 160 + Math.cos(a) * 112, y1 = 170 - Math.sin(a) * 112, x2 = 160 + Math.cos(a) * 100, y2 = 170 - Math.sin(a) * 100, tx = 160 + Math.cos(a) * 84, ty = 170 - Math.sin(a) * 84 + 4; return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#cbd5e1" stroke-width="2"/>${i % 2 ? '' : `<text x="${tx}" y="${ty}" fill="#94a3b8" font-size="11" text-anchor="middle" font-family="Readex Pro,Tahoma">${AR(i * 10)}</text>`}`; }).join('')}
      <g class="sx-needle"><line x1="160" y1="170" x2="160" y2="52" stroke="#f8fafc" stroke-width="4" stroke-linecap="round"/></g><circle cx="160" cy="170" r="11" fill="#0b1220" stroke="#22d3ee" stroke-width="3"/>`);
    const needle = meter.querySelector('.sx-needle');
    const zone = el('span', { class: 'sx-zone' }, '—');
    function run() {
      const td = new Float32Array(an.fftSize), fd = new Uint8Array(an.frequencyBinCount), sr = ctx.sampleRate, maxHz = 5000, maxBin = Math.floor(maxHz / (sr / an.fftSize));
      let sm = 0;
      loop(() => {
        if (!spec.isConnected) return;
        an.getFloatTimeDomainData(td); an.getByteFrequencyData(fd);
        let rms = 0; for (let i = 0; i < td.length; i++) rms += td[i] * td[i]; rms = Math.sqrt(rms / td.length);
        const dbv = Math.max(0, Math.min(120, 20 * Math.log10(rms || 1e-8) + 100 + (+cal.value)));
        sm = sm * .8 + dbv * .2; cur.db = sm; peak = Math.max(peak, sm);
        let bi = -1, bv = 0; for (let i = 3; i < maxBin; i++) if (fd[i] > bv) { bv = fd[i]; bi = i; }
        let hz = 0; if (bv > 110 && bi > 0) { const a = fd[bi - 1], b = fd[bi], c = fd[bi + 1], p = (a - c) / (2 * (a - 2 * b + c) || 1); hz = (bi + p) * sr / an.fftSize; }
        cur.hz = hz;
        db0.textContent = AR(Math.round(sm)); pk.textContent = 'أعلى قراءة: ' + AR(Math.round(peak)) + ' ديسيبل';
        hz0.textContent = hz ? AR(Math.round(hz)) : '—'; pitch.textContent = 'الحدّة: ' + (!hz ? '—' : hz < 300 ? 'منخفضة (غليظة)' : hz < 1000 ? 'متوسطة' : 'مرتفعة (حادّة)');
        zone.textContent = sm < 50 ? 'هادئ' : sm < 70 ? 'حديث عادي' : sm < 85 ? 'مرتفع' : 'مرتفع جدًا — احمِ أذنيك'; zone.dataset.z = sm < 50 ? 0 : sm < 70 ? 1 : sm < 85 ? 2 : 3;
        needle.style.transform = `rotate(${sm / 120 * 180 - 90}deg)`;
        // الطيف المتدفق
        const [g, w, h] = fit(spec); const col = 2; g.drawImage(spec, col * (spec.width / w), 0, spec.width - col * (spec.width / w), spec.height, 0, 0, w - col, h);
        for (let y = 0; y < h; y++) { const bin = Math.floor((1 - y / h) * maxBin), v = fd[bin] / 255; g.fillStyle = `hsl(${260 - v * 230},90%,${8 + v * 58}%)`; g.fillRect(w - col, y, col, 1); }
        // شكل الموجة
        const [g2, w2, h2] = fit(wave); g2.clearRect(0, 0, w2, h2); grid(g2, w2, h2); g2.beginPath(); for (let x = 0; x < w2; x++) { const v = td[Math.floor(x / w2 * 1024)] * 4; const y = h2 / 2 - Math.max(-1, Math.min(1, v)) * h2 * .45; x ? g2.lineTo(x, y) : g2.moveTo(x, y); } g2.strokeStyle = '#a5f3fc'; g2.lineWidth = 2; g2.shadowColor = '#22d3ee'; g2.shadowBlur = 10; g2.stroke(); g2.shadowBlur = 0;
      });
    }
    paintT();
    frame('sound',
      el('div', { class: 'sx-panel' }, el('div', { class: 'sx-read' }, el('div', { class: 'sx-dial' }, meter, el('div', { class: 'sx-dv' }, db0, el('span', null, 'ديسيبل'), zone, pk)),
        el('div', { class: 'sx-hz' }, el('span', { class: 'sx-k' }, X.icn('wave'), 'التردد الغالب'), el('div', null, hz0, el('span', null, 'هرتز')), pitch, el('div', { class: 'sx-wavebox' }, wave))),
        el('div', { class: 'sx-specbox' }, el('span', { class: 'sx-k' }, X.icn('chart'), 'الطيف المتدفق (٠–٥٠٠٠ هرتز)'), spec, el('div', { class: 'sx-axis' }, el('span', null, '٥٠٠٠ هرتز'), el('span', null, 'الزمن ←'), el('span', null, '٠'))),
        el('div', { class: 'sx-acts' }, micB, el('div', { class: 'sx-gen' }, el('span', null, 'مولّد النغمات'), fr, frv, el('span', null, 'هرتز'), toneB)), msg,
        el('details', { class: 'sx-cal' }, el('summary', null, 'معايرة تقريبية للجهاز'), el('p', null, 'إن توفّر جهاز قياس ديسيبل حقيقي في المدرسة، قارن القراءتين وحرّك المؤشر حتى تتطابقا.'), el('label', null, 'إزاحة المعايرة: ', cal, ' ', calv))),
      el('div', { class: 'sx-panel' }, el('span', { class: 'sx-k' }, X.icn('layers'), 'جدول القراءات'), el('div', { class: 'sx-acts' }, lab, capB, clrB), tbox));
  }

  /* ================= ٢) مختبر الحركة ================= */
  const CH = [
    { k: 'rest', t: 'سكون ثم انطلاق', d: t => t < 3 ? 2 : Math.min(9, 2 + (t - 3) * 1.4) },
    { k: 'const', t: 'سرعة ثابتة', d: t => Math.min(9.5, .5 + t * .9) },
    { k: 'acc', t: 'تسارع منتظم', d: t => Math.min(9.5, .5 + .1 * t * t) },
    { k: 'back', t: 'ذهاب وعودة', d: t => t < 5 ? 1 + t * 1.5 : Math.max(1, 8.5 - (t - 5) * 1.5) }];
  function motion() {
    const s0 = st(); let mode = 'drag', chal = CH[0], rec = false, T0 = 0, data = [], pos = 1, live = { v: 0, a: 0 };
    const track = el('div', { class: 'sx-track' }, el('div', { class: 'sx-ruler' }, Array.from({ length: 11 }, (_, i) => el('i', null, AR(i)))), el('div', { class: 'sx-car', tabindex: 0, 'aria-label': 'السيارة: اسحبها أو استخدم الأسهم', html: X.svg(90, 46, '<defs><linearGradient id="carg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ddd6fe"/><stop offset="1" stop-color="#7c3aed"/></linearGradient></defs><path d="M8 30 L14 16 Q18 8 30 8 H58 Q68 8 74 16 L84 26 Q88 28 88 32 V36 H4 V34 Q4 30 8 30z" fill="url(#carg)"/><path d="M22 16 Q24 12 30 12 H44 V24 H18z M50 12 H58 Q64 12 68 18 L72 24 H50z" fill="#1e1b4b" opacity=".75"/><circle cx="24" cy="38" r="8" fill="#0f0a24" stroke="#c4b5fd" stroke-width="3"/><circle cx="68" cy="38" r="8" fill="#0f0a24" stroke="#c4b5fd" stroke-width="3"/>') }));
    const car = track.querySelector('.sx-car');
    const plots = ['المسافة (م)', 'السرعة (م/ث)', 'التسارع (م/ث²)'].map((t, i) => el('div', { class: 'sx-plot' }, el('span', { class: 'sx-pt' }, t), canvas('sx-pc p' + i, 130)));
    const vd = el('b', { class: 'ltr' }, '٠٫٠'), vv = el('b', { class: 'ltr' }, '٠٫٠'), va = el('b', { class: 'ltr' }, '٠٫٠'), tt = el('b', { class: 'ltr' }, '٠٫٠'), score = el('div', { class: 'sx-score', hidden: true });
    const setPos = x => { pos = Math.max(0, Math.min(10, x)); car.style.left = (pos / 10 * 100) + '%'; };
    setPos(1);
    let drag = false;
    const px2m = e => { const r = track.getBoundingClientRect(); return (1 - (e.clientX - r.left) / r.width) * 10; }; // RTL: الصفر يمين المضمار
    track.addEventListener('pointerdown', e => { if (mode !== 'drag') return; drag = true; track.setPointerCapture(e.pointerId); setPos(px2m(e)); });
    track.addEventListener('pointermove', e => { if (drag) setPos(px2m(e)); });
    track.addEventListener('pointerup', () => drag = false);
    car.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') setPos(pos + .3); if (e.key === 'ArrowRight') setPos(pos - .3); });
    // حساس الجوال
    let ax = 0, phoneV = 0, phoneX = 0, still = 0, lastT = 0, sensOn = false;
    const onMotion = e => { const a = e.acceleration || {}; const val = Math.abs(a.y || 0) > Math.abs(a.x || 0) ? (a.y || 0) : (a.x || 0); ax = ax * .7 + val * .3; };
    const startPhone = async () => { try { if (W.DeviceMotionEvent && typeof DeviceMotionEvent.requestPermission === 'function') { const r = await DeviceMotionEvent.requestPermission(); if (r !== 'granted') throw 0; } if (!('DeviceMotionEvent' in W)) throw 0; W.addEventListener('devicemotion', onMotion); own(() => W.removeEventListener('devicemotion', onMotion)); sensOn = true; pmsg.textContent = 'الحساس يعمل ✓ — أمسك الجوال بثبات ثم حرّكه للأمام والخلف. (القيم تقريبية وتنجرف مع الزمن.)'; pmsg.className = 'sx-msg ok'; } catch (e) { pmsg.textContent = 'هذا الجهاز لا يوفّر حساس حركة، أو لم يُمنح الإذن. استخدم «مضمار السحب».'; pmsg.className = 'sx-msg warn'; } };
    const pmsg = el('p', { class: 'sx-msg' }, 'على الجوال: اضغط «فعّل الحساس»، ثم ابدأ التسجيل.');
    const modeSeg = el('div', { class: 'sx-seg' }, [['drag', 'مضمار السحب (سبورة/حاسوب)'], ['phone', 'حساس الجوال']].map(([k, t]) => el('button', { type: 'button', class: k === mode ? 'on' : '', onclick: e => { mode = k; modeSeg.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === e.currentTarget)); phoneBox.hidden = k !== 'phone'; track.hidden = k !== 'drag'; } }, t)));
    const phoneBox = el('div', { class: 'sx-phone', hidden: true }, X.btn('📱 فعّل الحساس', startPhone, 'pri'), pmsg);
    const chSeg = el('div', { class: 'sx-chal' }, CH.map((c, i) => el('button', { type: 'button', class: i ? '' : 'on', onclick: e => { chal = c; chSeg.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === e.currentTarget)); } }, c.t)), el('button', { type: 'button', class: 'free', onclick: e => { chal = null; chSeg.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === e.currentTarget)); } }, 'حركة حرة'));
    const recB = el('button', { type: 'button', class: 'xh-btn', onclick: () => toggle(), html: X.ic('play') + '<span>ابدأ التسجيل (١٠ ث)</span>' });
    const toggle = () => { if (rec) return stop(); rec = true; data = []; T0 = performance.now(); score.hidden = true; phoneV = 0; phoneX = 0; recB.innerHTML = X.ic('clock') + '<span>أوقف</span>'; X.snd.advance(); };
    const stop = () => { rec = false; recB.innerHTML = X.ic('play') + '<span>سجّل من جديد</span>'; if (data.length < 5) return; const dist = data.reduce((a, p, i) => i ? a + Math.abs(p.d - data[i - 1].d) : 0, 0), dur = data[data.length - 1].t, vmax = Math.max(...data.map(p => Math.abs(p.v)));
      let m = null; if (chal) { const err = data.reduce((a, p) => a + Math.abs(p.d - chal.d(p.t)), 0) / data.length; m = Math.max(0, Math.round(100 - err * 22)); }
      save(v => { v.motion.push({ c: chal ? chal.t : 'حرة', m, dist, dur, vmax }); v.motion = v.motion.slice(-10); });
      score.hidden = false; score.replaceChildren(m !== null ? el('div', { class: 'sx-ring', style: '--p:' + m }, el('b', null, AR(m) + '٪'), el('small', null, 'مطابقة')) : null, el('div', null, el('b', null, m === null ? 'تحليل الحركة' : m >= 80 ? 'ممتاز! منحنى مطابق' : m >= 55 ? 'قريب — حاول مرة أخرى' : 'ابتعدت عن المنحنى'), el('p', null, 'المسافة الكلية ' + f1(dist) + ' م في ' + f1(dur) + ' ث ← السرعة المتوسطة = ' + f1(dist / dur) + ' م/ث • أقصى سرعة ' + f1(vmax) + ' م/ث')));
      if (m >= 80) { X.snd.fanfare(); X.xp(10); } paintHist(); };
    const hist = el('div');
    const paintHist = () => hist.replaceChildren(table(['التحدي', 'المطابقة', 'المسافة (م)', 'الزمن (ث)', 'السرعة المتوسطة'], st().motion.slice().reverse().map(r => [r.c, r.m === null || r.m === undefined ? '—' : AR(r.m) + '٪', f1(r.dist), f1(r.dur), f1(r.dist / r.dur)]), 'سجّل أول حركة لترى نتائجك هنا.'));
    paintHist();
    let prev = null, vS = 0, aS = 0;
    loop(t => {
      if (!track.isConnected) return; const now = t / 1000;
      if (mode === 'phone' && sensOn) { const dt = lastT ? Math.min(.05, now - lastT) : .016; if (Math.abs(ax) < .08) { still += dt; if (still > .4) phoneV *= .8; } else still = 0; phoneV += ax * dt; phoneX += phoneV * dt; setPos(1 + phoneX * 4); }
      lastT = now;
      if (prev) { const dt = Math.max(.001, now - prev.t), v = (pos - prev.d) / dt; vS = vS * .85 + v * .15; const a = (vS - prev.v) / dt; aS = aS * .9 + a * .1; }
      prev = { t: now, d: pos, v: vS };
      if (rec) { const tr = (t - T0) / 1000; data.push({ t: tr, d: pos, v: -(-vS), a: aS }); tt.textContent = f1(tr); if (tr >= 10) stop(); }
      vd.textContent = f1(pos); vv.textContent = f1(Math.abs(vS)); va.textContent = f1(aS);
      const rng = [[0, 10], [-6, 6], [-8, 8]];
      plots.forEach((p, i) => { const c = p.querySelector('canvas'), [g, w, h] = fit(c); g.clearRect(0, 0, w, h); grid(g, w, h, 'rgba(167,139,250,.12)'); const [lo, hi] = rng[i], Y = v => h - (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo) * h;
        if (i === 0 && chal) { g.beginPath(); for (let x = 0; x <= w; x += 3) { const tt2 = x / w * 10, y = Y(chal.d(tt2)); x ? g.lineTo(w - x, y) : g.moveTo(w, y); } g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 10; g.lineCap = 'round'; g.stroke(); }
        if (lo < 0) { g.strokeStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.moveTo(0, Y(0)); g.lineTo(w, Y(0)); g.stroke(); }
        g.beginPath(); data.forEach((pt, j) => { const x = w - pt.t / 10 * w, y = Y([pt.d, pt.v, pt.a][i]); j ? g.lineTo(x, y) : g.moveTo(x, y); }); g.strokeStyle = ['#c4b5fd', '#22d3ee', '#f472b6'][i]; g.lineWidth = 3; g.shadowColor = g.strokeStyle; g.shadowBlur = 10; g.stroke(); g.shadowBlur = 0; });
    });
    frame('motion',
      el('div', { class: 'sx-panel' }, el('div', { class: 'sx-row' }, modeSeg), el('span', { class: 'sx-k' }, X.icn('target'), 'اختر تحديًا: طابِق الخط الباهت في منحنى المسافة'), chSeg, track, phoneBox,
        el('div', { class: 'sx-live' }, [['المسافة', vd, 'م'], ['السرعة', vv, 'م/ث'], ['التسارع', va, 'م/ث²'], ['الزمن', tt, 'ث']].map(([a, b, c]) => el('div', null, el('small', null, a), b, el('span', null, c)))),
        el('div', { class: 'sx-acts' }, recB), score, el('div', { class: 'sx-plots' }, plots)),
      el('div', { class: 'sx-panel' }, el('span', { class: 'sx-k' }, X.icn('history'), 'سجل المحاولات'), hist));
    void s0;
  }

  /* ================= ٣) البوابة الضوئية ================= */
  function gate() {
    const vid = el('video', { class: 'sx-vid', playsinline: '', muted: '', autoplay: '' }); vid.muted = true;
    const ov = el('canvas', { class: 'sx-ov' }), view = el('div', { class: 'sx-view' }, vid, ov, el('div', { class: 'sx-novid' }, X.icn('eye'), el('b', null, 'الكاميرا متوقفة'), el('small', null, 'اضغط «شغّل الكاميرا»')));
    const dist = el('input', { class: 'sx-in sm ltr', type: 'number', min: 1, max: 500, value: st().gd || 50, 'aria-label': 'المسافة بين البوابتين بالسنتيمتر' });
    dist.onchange = () => save(v => { v.gd = +dist.value; });
    const msg = el('p', { class: 'sx-msg' }, 'ضع الكاميرا جانب مسار الكرة، ثم شغّلها.'), big = el('div', { class: 'sx-gres' }, el('b', null, '—'), el('small', null, 'م/ث'));
    const lamps = el('div', { class: 'sx-lamps' }, el('span', { 'data-g': 'a' }, 'البوابة أ'), el('span', { 'data-g': 'b' }, 'البوابة ب'));
    let G = { a: .32, b: .68 }, state = 'off', tA = 0, first = null, prevF = null, noise = { a: 4, b: 4 }, cool = 0;
    const off = D.createElement('canvas'); off.width = 160; off.height = 120; const og = off.getContext('2d', { willReadFrequently: true });
    const tbox = el('div');
    const paintT = () => { const rs = st().gate; const avg = rs.length ? rs.reduce((a, r) => a + r.v, 0) / rs.length : 0; tbox.replaceChildren(table(['المحاولة', 'المسافة (سم)', 'الزمن (ث)', 'السرعة (م/ث)'], rs.map((r, i) => [AR(i + 1), AR(r.d), f1(r.t, 3), f1(r.v, 2)]), 'لا محاولات بعد.'), rs.length ? el('p', { class: 'sx-avg' }, 'متوسط السرعة: ', el('b', null, f1(avg, 2) + ' م/ث')) : ''); };
    const camB = el('button', { type: 'button', class: 'xh-btn', html: X.ic('eye') + '<span>شغّل الكاميرا</span>', onclick: async () => {
      try { const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 60 } }, audio: false }); vid.srcObject = s; await vid.play(); own(() => s.getTracks().forEach(t => t.stop())); view.classList.add('on'); state = 'idle'; msg.textContent = 'اسحب الخطين فوق علامتي البداية والنهاية، ثم اضغط «جهّز البوابة».'; msg.className = 'sx-msg ok'; X.snd.ok(); }
      catch (e) { msg.textContent = 'لم يُسمح باستخدام الكاميرا. استخدم «ساعة الإيقاف اليدوية» أدناه.'; msg.className = 'sx-msg warn'; } } });
    const armB = X.btn('🎯 جهّز البوابة', () => { if (state === 'off') return; state = 'armed'; first = null; lamps.querySelectorAll('span').forEach(s => s.className = ''); msg.textContent = 'جاهزة! دحرج الكرة الآن…'; msg.className = 'sx-msg'; X.snd.radar(); }, 'pri');
    const record = secs => { const d = +dist.value || 50, v = d / 100 / secs; big.querySelector('b').textContent = f1(v, 2); save(x => { x.gate.push({ d, t: secs, v }); x.gate = x.gate.slice(-15); }); paintT(); X.snd.stamp(); };
    // سحب الخطين
    let dragG = null; ov.addEventListener('pointerdown', e => { const r = ov.getBoundingClientRect(), x = (e.clientX - r.left) / r.width; dragG = Math.abs(x - G.a) < Math.abs(x - G.b) ? 'a' : 'b'; ov.setPointerCapture(e.pointerId); G[dragG] = Math.max(.05, Math.min(.95, x)); });
    ov.addEventListener('pointermove', e => { if (!dragG) return; const r = ov.getBoundingClientRect(); G[dragG] = Math.max(.05, Math.min(.95, (e.clientX - r.left) / r.width)); });
    ov.addEventListener('pointerup', () => dragG = null);
    const level = (img, gx) => { const x0 = Math.round(gx * 160) - 2; let s = 0, n = 0; for (let y = 10; y < 110; y += 2) for (let x = x0; x < x0 + 4; x++) { const i = (y * 160 + x) * 4; s += (img[i] + img[i + 1] + img[i + 2]) / 3; n++; } return s / n; };
    let la = null, lb = null;
    loop(t => {
      if (!ov.isConnected) return; const [g, w, h] = fit(ov); g.clearRect(0, 0, w, h);
      let hitA = false, hitB = false;
      if (state !== 'off' && vid.readyState >= 2) { og.drawImage(vid, 0, 0, 160, 120); const img = og.getImageData(0, 0, 160, 120).data; const a = level(img, G.a), b = level(img, G.b);
        if (la !== null) { const da = Math.abs(a - la), dbb = Math.abs(b - lb); noise.a = noise.a * .97 + da * .03; noise.b = noise.b * .97 + dbb * .03; hitA = da > noise.a * 3 + 6; hitB = dbb > noise.b * 3 + 6; }
        la = a; lb = b; void prevF; }
      if (state === 'armed' && t > cool) { const now = performance.now() / 1000;
        if (!first && (hitA || hitB)) { first = hitA ? 'a' : 'b'; tA = now; lamps.querySelector(`[data-g="${first}"]`).className = 'on'; X.snd.pin(); }
        else if (first && ((first === 'a' && hitB) || (first === 'b' && hitA)) && now - tA > .03) { const sec = now - tA; lamps.querySelector(`[data-g="${first === 'a' ? 'b' : 'a'}"]`).className = 'on'; state = 'idle'; record(sec); msg.textContent = 'تم القياس: ' + f1(sec, 3) + ' ث. جهّز البوابة للمحاولة التالية.'; cool = t + 600; } }
      [['a', hitA], ['b', hitB]].forEach(([k, hit]) => { const x = G[k] * w; g.strokeStyle = hit ? '#f97316' : '#fbbf24'; g.lineWidth = hit ? 6 : 3; g.setLineDash(hit ? [] : [10, 8]); g.shadowColor = '#fbbf24'; g.shadowBlur = hit ? 24 : 8; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.setLineDash([]); g.shadowBlur = 0; g.fillStyle = 'rgba(15,10,0,.75)'; g.fillRect(x - 22, 10, 44, 28); g.fillStyle = '#fde68a'; g.font = '800 15px Readex Pro,Tahoma'; g.textAlign = 'center'; g.fillText(k === 'a' ? 'أ' : 'ب', x, 30); });
    });
    // ساعة يدوية
    let sw = 0; const swB = el('button', { type: 'button', class: 'sx-sw', onclick: () => { if (!sw) { sw = performance.now(); swB.classList.add('run'); swB.textContent = 'أوقف'; } else { const s = (performance.now() - sw) / 1000; sw = 0; swB.classList.remove('run'); swB.textContent = 'ابدأ'; record(s); } } }, 'ابدأ');
    paintT();
    frame('gate',
      el('div', { class: 'sx-panel' }, view, el('div', { class: 'sx-acts' }, camB, armB, el('label', { class: 'sx-dist' }, 'المسافة بين البوابتين', dist, 'سم')), lamps, msg,
        el('div', { class: 'sx-gwrap' }, big, el('p', null, 'السرعة = المسافة ÷ الزمن. دقة الكاميرا نحو جزء من ثلاثين من الثانية، فاجعل المسافة بين البوابتين ٣٠ سم أو أكثر.'))),
      el('div', { class: 'sx-panel' }, el('span', { class: 'sx-k' }, X.icn('clock'), 'بديل: ساعة الإيقاف اليدوية'), el('div', { class: 'sx-acts' }, swB, el('small', null, 'اضغط عند مرور الكرة بالعلامة الأولى، ثم عند الثانية.'))),
      el('div', { class: 'sx-panel' }, el('span', { class: 'sx-k' }, X.icn('layers'), 'جدول المحاولات'), tbox, el('div', { class: 'sx-acts' }, X.btn('مسح المحاولات', () => { if (confirm('مسح كل محاولات البوابة؟')) { save(v => { v.gate = []; }); paintT(); } }))));
  }

  /* ================= ٤) زمن رد الفعل ================= */
  function react() {
    let mode = 'see', state = 'idle', tGo = 0, timer = 0, trials = [], ac = null;
    const pad = el('button', { type: 'button', class: 'sx-pad', 'aria-live': 'polite' }, el('b', null, 'اضغط هنا للبدء'), el('small', null, '٥ محاولات • المس عند ظهور الأخضر'));
    const path = el('div', { class: 'sx-npath', html: X.svg(560, 150, `<defs><linearGradient id="np" x1="0" x2="1"><stop offset="0" stop-color="#22c55e"/><stop offset=".5" stop-color="#f472b6"/><stop offset="1" stop-color="#a78bfa"/></linearGradient></defs>
      <path id="npth" d="M60 90 C130 20 200 20 280 50 S430 120 500 80" fill="none" stroke="rgba(244,114,182,.25)" stroke-width="10" stroke-linecap="round"/>
      <path class="np-run" d="M60 90 C130 20 200 20 280 50 S430 120 500 80" fill="none" stroke="url(#np)" stroke-width="6" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>
      ${[[60, 90, 'المستقبِل', 'eye'], [280, 50, 'الدماغ', 'brain'], [500, 80, 'عضلة اليد', 'arm']].map(([x, y, t]) => `<circle cx="${x}" cy="${y}" r="20" fill="#1f0716" stroke="#f472b6" stroke-width="3"/><text x="${x}" y="${y + 44}" fill="#fbcfe8" font-size="15" font-weight="800" text-anchor="middle" font-family="Readex Pro,Tahoma">${t}</text>`).join('')}
      <text x="170" y="22" fill="#94a3b8" font-size="12" text-anchor="middle" font-family="Readex Pro,Tahoma">عصب حسي</text><text x="400" y="128" fill="#94a3b8" font-size="12" text-anchor="middle" font-family="Readex Pro,Tahoma">عصب حركي</text>`) });
    const bars = el('div', { class: 'sx-bars' }), sum = el('div', { class: 'sx-rsum' });
    const beep = () => { try { ac = ac || new (W.AudioContext || W.webkitAudioContext)(); const o = ac.createOscillator(), gg = ac.createGain(); o.frequency.value = 880; gg.gain.value = .12; o.connect(gg); gg.connect(ac.destination); o.start(); o.stop(ac.currentTime + .15); } catch (e) { } };
    const setPad = (cls, b, sm) => { pad.className = 'sx-pad ' + cls; pad.replaceChildren(el('b', null, b), el('small', null, sm)); };
    const paintBars = () => { bars.replaceChildren(...Array.from({ length: 5 }, (_, i) => { const v = trials[i]; return el('div', { class: v ? 'on' : '' }, el('i', { style: 'height:' + (v ? Math.min(100, v / 6) : 4) + '%' }), el('small', null, v ? AR(Math.round(v)) : AR(i + 1))); })); };
    const nextTrial = () => { state = 'wait'; setPad('wait', mode === 'see' ? 'انتظر الأخضر…' : 'انتظر الصوت…', 'لا تلمس قبل الإشارة'); timer = setTimeout(() => { state = 'go'; tGo = performance.now(); if (mode === 'see') setPad('go', 'الآن!', ''); else { setPad('go ear', 'الآن!', ''); beep(); } }, 1400 + Math.random() * 2600); own(() => clearTimeout(timer)); };
    pad.addEventListener('pointerdown', e => { e.preventDefault();
      if (state === 'idle' || state === 'done') { trials = []; paintBars(); sum.replaceChildren(); return nextTrial(); }
      if (state === 'wait') { clearTimeout(timer); state = 'early'; setPad('early', 'مبكر جدًا!', 'المس للمحاولة مرة أخرى'); X.snd.bad(); return; }
      if (state === 'early') return nextTrial();
      if (state === 'go') { const ms = performance.now() - tGo; trials.push(ms); paintBars(); const run = path.querySelector('.np-run'); run.style.transition = 'none'; run.style.strokeDashoffset = 100; requestAnimationFrame(() => { run.style.transition = `stroke-dashoffset ${Math.min(1.2, ms / 400)}s linear`; run.style.strokeDashoffset = 0; });
        if (trials.length >= 5) { state = 'done'; const avg = trials.reduce((a, b) => a + b, 0) / 5, best = Math.min(...trials); setPad('done', AR(Math.round(avg)) + ' م.ث', 'متوسطك — المس لجولة جديدة'); X.snd.fanfare(); showSum(avg, best); }
        else { state = 'res'; setPad('res', AR(Math.round(ms)) + ' م.ث', 'المس للمحاولة التالية'); X.snd.ok(); } return; }
      if (state === 'res') nextTrial(); });
    const who = el('input', { class: 'sx-in sm', maxlength: 20, placeholder: 'رمز اختياري (مثلاً: م٣)' });
    const showSum = (avg, best) => { sum.replaceChildren(el('div', null, el('small', null, 'المتوسط'), el('b', null, AR(Math.round(avg)) + ' م.ث')), el('div', null, el('small', null, 'الأفضل'), el('b', null, AR(Math.round(best)) + ' م.ث')), el('div', null, el('small', null, 'السيال العصبي'), el('b', null, avg < 250 ? 'سريع جدًا ⚡' : avg < 350 ? 'سريع' : 'تدرّب أكثر')), who, X.btn('💾 احفظ في لوحة الصف', () => { save(v => { v.react.push({ w: who.value.trim() || ('متسابق ' + AR(v.react.length + 1)), m: mode, avg }); v.react = v.react.slice(-60); }); X.snd.stamp(); X.xp(5); paintClass(); }, 'pri')); };
    const cls = el('div');
    const paintClass = () => { const R = st().react, see = R.filter(r => r.m === 'see'), ear = R.filter(r => r.m === 'ear'), mean = a => a.length ? a.reduce((s, r) => s + r.avg, 0) / a.length : 0;
      const bins = [150, 200, 250, 300, 350, 400, 500], hist2 = k => bins.map((b, i) => R.filter(r => r.m === k && r.avg >= (i ? bins[i - 1] : 0) && r.avg < b).length), hs = hist2('see'), he = hist2('ear'), mx = Math.max(1, ...hs, ...he);
      cls.replaceChildren(R.length ? el('div', { class: 'sx-cls' }, el('div', { class: 'sx-means' }, el('div', { style: '--c:#22c55e' }, el('small', null, 'متوسط البصري (' + AR(see.length) + ')'), el('b', null, see.length ? AR(Math.round(mean(see))) + ' م.ث' : '—')), el('div', { style: '--c:#f472b6' }, el('small', null, 'متوسط السمعي (' + AR(ear.length) + ')'), el('b', null, ear.length ? AR(Math.round(mean(ear))) + ' م.ث' : '—'))),
        el('div', { class: 'sx-hist' }, bins.map((b, i) => el('div', null, el('div', { class: 'cols' }, el('i', { style: 'height:' + hs[i] / mx * 100 + '%;background:#22c55e' }), el('i', { style: 'height:' + he[i] / mx * 100 + '%;background:#f472b6' })), el('small', null, '<' + AR(b))))),
        el('p', { class: 'sx-empty' }, 'المحور الأفقي: زمن رد الفعل بالملّي ثانية • الأخضر بصري والوردي سمعي')) : el('p', { class: 'sx-empty' }, 'لا بيانات للصف بعد — كل طالب يكمل ٥ محاولات ثم يحفظ متوسطه.'),
        R.length ? X.btn('مسح لوحة الصف', () => X.teacherGate('مسح بيانات زمن رد الفعل', () => { save(v => { v.react = []; }); paintClass(); })) : ''); };
    const seg = el('div', { class: 'sx-seg' }, [['see', 'مثير بصري (ضوء)'], ['ear', 'مثير سمعي (صوت)']].map(([k, t]) => el('button', { type: 'button', class: k === mode ? 'on' : '', onclick: e => { mode = k; clearTimeout(timer); state = 'idle'; setPad('', 'اضغط هنا للبدء', k === 'see' ? '٥ محاولات • المس عند ظهور الأخضر' : '٥ محاولات • المس عند سماع الصوت'); seg.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === e.currentTarget)); } }, t)));
    paintBars(); paintClass();
    frame('react', el('div', { class: 'sx-panel' }, seg, pad, el('div', { class: 'sx-rrow' }, bars, sum), path), el('div', { class: 'sx-panel' }, el('span', { class: 'sx-k' }, X.icn('users'), 'لوحة بيانات الصف'), cls));
  }

  PF.routes.sense = ([k]) => { freeAll(); ({ sound, motion, gate, react })[k] ? ({ sound, motion, gate, react })[k]() : hub(); };
})();
