/* =====================================================================
   v3sims.js — المختبرات الافتراضية (canvas) لكل الفصول
   كل مختبر: SIMS[name](s, L, el) يعيد عنصراً
   ===================================================================== */
(function () {
  'use strict';
  const W = window, D = document, V3 = W.V3; if (!V3 || !V3.SIMS) return;
  const SIMS = V3.SIMS, U = V3.U, S = () => W.SCI; const h = (...a) => S().h(...a); const toAr = x => S().toAr(x);
  const fit = cv => { const w = cv.clientWidth * 2, hh = cv.clientHeight * 2; if (w && (cv.width !== w || cv.height !== hh)) { cv.width = w; cv.height = hh; } return [cv.width, cv.height]; };
  const txt = (c, t, x, y, size = 30, col = '#fff', al = 'center', w = 800) => { c.font = `700 ${Math.round(size * 1.6)}px "Readex Pro",Tahoma`; c.fillStyle = col; c.textAlign = al; c.direction = 'rtl'; c.fillText(t, x, y, w); };
  const arrow = (c, x1, y1, x2, y2, col, lw = 6) => { c.strokeStyle = col; c.fillStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); const a = Math.atan2(y2 - y1, x2 - x1); c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - 26 * Math.cos(a - .4), y2 - 26 * Math.sin(a - .4)); c.lineTo(x2 - 26 * Math.cos(a + .4), y2 - 26 * Math.sin(a + .4)); c.fill(); };
  const loop = (cv, draw) => V3.canvasLoop(cv, (c, t) => { const [w, hh] = fit(cv); c.clearRect(0, 0, w, hh); draw(c, t, w, hh); });
  const ro = () => h('div', { class: 'readout' });
  const setRo = (el, items) => { el.innerHTML = items.map(([k, v]) => `<span>${k}: <b>${toAr(v)}</b></span>`).join(''); };

  /* ---------- موجة مستعرضة: السعة والطول الموجي والتردد ---------- */
  SIMS.wave = () => {
    const st = { A: 60, L: 300, f: 1 }; const cv = h('canvas'), r = ro();
    const upd = () => setRo(r, [['السعة', st.A + ' وحدة'], ['الطول الموجي', (st.L / 100).toFixed(1) + ' م'], ['التردد', st.f + ' هرتز'], ['الزمن الدوري', (1 / st.f).toFixed(2) + ' ث'], ['السرعة ع = λ × د', (st.L / 100 * st.f).toFixed(1) + ' م/ث']]);
    loop(cv, (c, t, w, hh) => {
      const y0 = hh / 2, k = 2 * Math.PI / (st.L * 2), wv = 2 * Math.PI * st.f, A = st.A * 2.2;
      c.strokeStyle = 'rgba(255,255,255,.15)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, y0); c.lineTo(w, y0); c.stroke();
      const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#22d3ee'); g.addColorStop(1, '#a78bfa');
      c.strokeStyle = g; c.lineWidth = 10; c.lineCap = 'round'; c.shadowColor = '#22d3ee'; c.shadowBlur = 24; c.beginPath();
      for (let x = 0; x <= w; x += 4) { const y = y0 - A * Math.sin(k * x - wv * t); x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.shadowBlur = 0;
      // نقطة على الحبل تتحرك عمودياً
      const px = w * .62, py = y0 - A * Math.sin(k * px - wv * t); c.fillStyle = '#facc15'; c.beginPath(); c.arc(px, py, 16, 0, 7); c.fill();
      arrow(c, px + 50, y0 - 60, px + 50, y0 + 60, 'rgba(250,204,21,.6)', 4); arrow(c, px + 50, y0 + 60, px + 50, y0 - 60, 'rgba(250,204,21,.6)', 4);
      // قمة وقاع وطول موجي
      const ph = (wv * t) % (2 * Math.PI); let xc = (Math.PI / 2 + ph) / k; while (xc < 150) xc += 2 * Math.PI / k;
      if (xc + 2 * Math.PI / k < w - 40) { txt(c, 'قمة', xc, y0 - A - 22, 30, '#a5f3fc'); txt(c, 'قاع', xc + Math.PI / k, y0 + A + 46, 30, '#c4b5fd');
        const yl = y0 - A - 70; arrow(c, xc, yl, xc + 2 * Math.PI / k, yl, '#fbbf24', 4); arrow(c, xc + 2 * Math.PI / k, yl, xc, yl, '#fbbf24', 4); txt(c, 'الطول الموجي λ', xc + Math.PI / k, yl - 14, 28, '#fde68a'); }
      arrow(c, 80, y0, 80, y0 - A, '#4ade80', 5); txt(c, 'السعة', 140, y0 - A / 2, 26, '#86efac');
      arrow(c, w - 260, hh - 40, w - 60, hh - 40, '#fff', 4); txt(c, 'اتجاه انتشار الموجة', w - 160, hh - 60, 24, '#e2e8f0');
    });
    upd();
    return h('div', { style: 'display:flex;flex-direction:column;gap:12px;height:100%' }, cv, h('div', { class: 'sims' },
      V3.slider('السعة', 10, 100, st.A, 5, '', v => { st.A = v; upd(); }), V3.slider('الطول الموجي', 150, 600, st.L, 10, '', v => { st.L = v; upd(); }), V3.slider('التردد', .5, 3, st.f, .5, ' هرتز', v => { st.f = v; upd(); })), r);
  };

  /* ---------- موجة طولية في نابض ---------- */
  SIMS.spring = () => {
    const st = { A: 30, f: 1 }; const cv = h('canvas');
    loop(cv, (c, t, w, hh) => {
      const n = 38, y0 = hh / 2 + 10, x1 = 150, x2 = w - 60, lam = (x2 - x1) / 2.5, k = 2 * Math.PI / lam, wt = 2 * Math.PI * st.f * t, R = Math.min(120, hh * .22), sp = (x2 - x1) / n;
      const disp = x0 => Math.min(st.A * 2.6, sp * .9) * Math.sin(k * (x0 - x1) - wt);
      // اليد/المكبس عند البداية
      const px = x1 + disp(x1) - 30; c.fillStyle = '#64748b'; c.fillRect(px - 70, y0 - 14, 70, 28); c.fillStyle = '#94a3b8'; c.fillRect(px - 8, y0 - R - 10, 16, 2 * R + 20); txt(c, 'مصدر الاهتزاز', x1 + 40, y0 + R + 100, 24, '#cbd5e1');
      const xs = []; for (let i = 0; i <= n; i++) { const x0 = x1 + i * sp; xs.push(x0 + disp(x0)); }
      // النصف الخلفي من الحلقات ثم الأمامي لإيحاء ثلاثي الأبعاد
      for (const back of [true, false]) for (let i = 0; i < n; i++) {
        const xa = xs[i], xb = xs[i + 1], gap = xb - xa, dens = Math.max(-1, Math.min(1, (sp - gap) / (sp * .8)));
        const col = back ? `hsla(${200 - dens * 30},70%,${35 + dens * 8}%,.9)` : `hsl(${195 - dens * 35},95%,${62 + dens * 14}%)`;
        c.strokeStyle = col; c.lineWidth = back ? 5 : 7; c.lineCap = 'round'; c.beginPath();
        if (back) { c.moveTo(xa, y0 + R); c.bezierCurveTo(xa + gap * .2, y0 + R * .2, xa + gap * .3, y0 - R * .9, xa + gap * .5, y0 - R); }
        else { c.moveTo(xa + gap * .5, y0 - R); c.bezierCurveTo(xa + gap * .7, y0 - R * .9, xb - gap * .2, y0 + R * .2, xb, y0 + R); }
        c.stroke(); }
      // تسميات تتحرك مع التضاغط والتخلخل
      let xc = x1 + (((wt % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) / k; // موقع أقصى تضاغط (حيث مشتقة الإزاحة سالبة)
      xc += lam / 2; while (xc > x1 + lam) xc -= lam;
      for (let m = 0; m < 3; m++) { const a = xc + m * lam, b = a + lam / 2;
        if (a > x1 + 40 && a < x2 - 40) { c.fillStyle = 'rgba(56,189,248,.16)'; c.fillRect(a - 70, y0 - R - 20, 140, 2 * R + 40); txt(c, 'تضاغط', a, y0 - R - 40, 30, '#7dd3fc'); }
        if (b > x1 + 40 && b < x2 - 40) txt(c, 'تخلخل', b, y0 + R + 60, 30, '#c4b5fd'); }
      // حلقة مميزة تتحرك للأمام والخلف فقط
      const mi = Math.round(n * .55), mx = xs[mi]; c.strokeStyle = '#facc15'; c.lineWidth = 9; c.beginPath(); c.ellipse(mx, y0, 16, R + 6, 0, 0, 7); c.stroke();
      arrow(c, mx - 80, y0 - R - 90, mx + 80, y0 - R - 90, '#facc15', 4); arrow(c, mx + 80, y0 - R - 90, mx - 80, y0 - R - 90, '#facc15', 4);
      arrow(c, w - 360, hh - 30, w - 80, hh - 30, '#fff', 4); txt(c, 'اتجاه انتشار الموجة', w - 220, hh - 50, 24, '#e2e8f0');
      txt(c, 'الحلقة الصفراء تهتز للأمام والخلف فقط', 520, hh - 30, 24, '#fde68a');
    });
    return h('div', { style: 'display:flex;flex-direction:column;gap:12px;height:100%' }, cv, h('div', { class: 'sims' }, V3.slider('السعة (طاقة أكبر)', 5, 50, st.A, 5, '', v => st.A = v), V3.slider('التردد', .5, 3, st.f, .5, ' هرتز', v => st.f = v)));
  };


  /* ---------- مشاهد (SVG) للفصل السادس ---------- */
  const SC = V3.SC;
  // إنفوجرافيك سرعة الموجة: ع = λ × د
  SC.wavespeed = () => { let d = 'M0 200'; for (let x = 0; x <= 1800; x += 300) d += ` q75 -110 150 0 t150 0`;
    return h('div', { style: 'position:relative;min-height:0;height:100%', html: `<svg class="scene-svg" style="position:absolute;inset:0" viewBox="0 0 900 460"><defs><linearGradient id="wsg" x1="0" x2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset="1" stop-color="#a78bfa"/></linearGradient><clipPath id="wsc"><rect x="40" y="60" width="820" height="260" rx="20"/></clipPath><filter id="wsb"><feGaussianBlur stdDeviation="6"/></filter></defs>
      <rect x="40" y="60" width="820" height="260" rx="20" fill="#0b1830" stroke="#1e3a5f" stroke-width="3"/>
      <g clip-path="url(#wsc)"><g><path d="${d}" stroke="url(#wsg)" stroke-width="12" fill="none" stroke-linecap="round" filter="url(#wsb)" opacity=".6"/><path d="${d}" stroke="url(#wsg)" stroke-width="7" fill="none" stroke-linecap="round"/><animateTransform attributeName="transform" type="translate" from="-300 0" to="0 0" dur="2s" repeatCount="indefinite"/></g></g>
      <line x1="300" y1="60" x2="300" y2="320" stroke="#fbbf24" stroke-width="3" stroke-dasharray="10 8"/><text x="300" y="350" fill="#fde68a" font-size="24" text-anchor="middle" font-weight="700">نقطة المراقبة</text>
      <g stroke="#4ade80" stroke-width="4" fill="#4ade80"><line x1="465" y1="110" x2="765" y2="110"/><path d="M465 110l16-9v18zM765 110l-16-9v18z"/></g><text x="615" y="98" fill="#86efac" font-size="28" text-anchor="middle" font-weight="800">λ الطول الموجي</text>
      <g transform="translate(140 110)"><circle r="40" fill="#0f172a" stroke="#f472b6" stroke-width="5"/><line x1="0" y1="0" x2="0" y2="-28" stroke="#f9a8d4" stroke-width="5" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="1s" repeatCount="indefinite"/></line><text y="72" fill="#f9a8d4" font-size="22" text-anchor="middle" font-weight="700">ثانية واحدة</text></g>
      <rect x="220" y="380" width="460" height="70" rx="35" fill="#1e1b4b" stroke="#a78bfa" stroke-width="3"/>
      <text x="450" y="428" fill="#fff" font-size="38" text-anchor="middle" font-weight="900" direction="rtl">ع = λ × د</text>
      <text x="205" y="428" fill="#93c5fd" font-size="26" font-weight="800" text-anchor="start">م/ث</text><text x="695" y="428" fill="#93c5fd" font-size="26" font-weight="800" text-anchor="end">م × هرتز</text></svg>` }); };
  // قلم في كأس ماء: تنبؤ ثم كشف
  SC.pencil = s => { const br = !!s.broken;
    const pen = (dx, clip) => `<g clip-path="url(#${clip})" transform="translate(${dx} 0)"><g transform="rotate(28 300 250)"><rect x="285" y="20" width="30" height="440" rx="4" fill="url(#pnb)"/><rect x="285" y="20" width="30" height="26" fill="#f472b6"/><rect x="285" y="46" width="30" height="10" fill="#cbd5e1"/><path d="M285 460l15 46 15-46z" fill="#fcd9b6"/><path d="M295 490l5 16 5-16z" fill="#334155"/></g></g>`;
    return h('div', { style: 'position:relative;min-height:0;height:100%', html: `<svg class="scene-svg" style="position:absolute;inset:0" viewBox="0 0 640 560"><defs><linearGradient id="pnb" x1="0" x2="1"><stop offset="0" stop-color="#b45309"/><stop offset=".5" stop-color="#facc15"/><stop offset="1" stop-color="#b45309"/></linearGradient>
      <linearGradient id="gw" x1="0" y1="0" y2="1"><stop offset="0" stop-color="#7dd3fc" stop-opacity=".55"/><stop offset="1" stop-color="#0369a1" stop-opacity=".75"/></linearGradient><linearGradient id="gl" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".2" stop-color="#fff" stop-opacity=".05"/><stop offset=".85" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity=".3"/></linearGradient>
      <clipPath id="up"><rect x="0" y="0" width="640" height="${br ? 300 : 560}"/></clipPath><clipPath id="dn"><rect x="0" y="300" width="640" height="260"/></clipPath></defs>
      <ellipse cx="320" cy="530" rx="190" ry="20" fill="#000" opacity=".35"/>
      ${br ? pen(0, 'up') : `<g transform="translate(0 -120)">${pen(0, 'up')}</g>`}
      <path d="M150 300 L178 520 Q320 545 462 520 L490 300 Z" fill="url(#gw)"/>${br ? `<g opacity=".85">${pen(-70, 'dn')}</g><path d="M150 300 L178 520 Q320 545 462 520 L490 300 Z" fill="#38bdf8" opacity=".18"/>` : ''}<ellipse cx="320" cy="300" rx="170" ry="16" fill="#bae6fd" opacity=".7"/>
      <path d="M130 120 L178 520 Q320 545 462 520 L510 120" fill="url(#gl)" stroke="#e0f2fe" stroke-width="4" opacity=".9"/><ellipse cx="320" cy="120" rx="190" ry="20" fill="none" stroke="#e0f2fe" stroke-width="4" opacity=".8"/>
      ${br ? `<g font-weight="800" font-size="26" text-anchor="middle"><rect x="360" y="262" width="270" height="44" rx="22" fill="#0f172a" opacity=".85"/><text x="495" y="292" fill="#fde68a">القلم يبدو مكسوراً هنا!</text><text x="320" y="40" fill="#bae6fd">هواء</text><text x="230" y="470" fill="#e0f2fe">ماء</text></g>`
        : `<text x="560" y="210" font-size="120" fill="#facc15" font-weight="900" text-anchor="middle">؟</text><g stroke="#facc15" stroke-width="5" fill="#facc15"><line x1="560" y1="40" x2="560" y2="110"/><path d="M560 120l-12-20h24z"/></g><text x="560" y="30" font-size="22" fill="#fde68a" text-anchor="middle" font-weight="700">نُنزل القلم</text>`}</svg>` }); };


  // سباق الصوت في ثلاثة أوساط
  SC.soundrace = s => { const rv = !!s.race;
    const lanes = [['هواء ٢٠°س', 343, '#93c5fd', 'rgba(147,197,253,.10)'], ['ماء ٢٥°س', 1493, '#22d3ee', 'rgba(34,211,238,.16)'], ['فولاذ', 5940, '#cbd5e1', 'rgba(148,163,184,.22)']];
    const rows = lanes.map(([n, v, c, bg], i) => { const y = 40 + i * 140, dur = (8 * 343 / v).toFixed(2);
      return `<g><rect x="20" y="${y}" width="860" height="110" rx="18" fill="${bg}" stroke="${c}" stroke-opacity=".5" stroke-width="2"/>
        ${i === 2 ? `<rect x="130" y="${y + 30}" width="640" height="50" rx="8" fill="url(#steel)"/>` : i === 1 ? `<path d="M130 ${y + 55} q40 -12 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0" stroke="#67e8f9" stroke-opacity=".4" stroke-width="3" fill="none"/>` : ''}
        <text x="860" y="${y + 66}" fill="#fff" font-size="28" font-weight="800" text-anchor="start">${n}</text>
        <g transform="translate(70 ${y + 55})"><path d="M-22 -14h14l18 -16v60l-18 -16h-14z" fill="#e2e8f0"/></g>
        <line x1="770" y1="${y + 12}" x2="770" y2="${y + 98}" stroke="#facc15" stroke-width="5" stroke-dasharray="8 6"/>
        ${rv ? `<g><circle cx="0" cy="${y + 55}" r="14" fill="${c}"/><circle cx="0" cy="${y + 55}" r="26" fill="none" stroke="${c}" stroke-width="4" opacity=".6"/><animateTransform attributeName="transform" type="translate" from="110 0" to="770 0" dur="${dur}s" repeatCount="indefinite"/></g>
          <rect x="560" y="${y + 66}" width="190" height="38" rx="19" fill="#0f172a" opacity=".85"/><text x="655" y="${y + 93}" fill="${c}" font-size="26" font-weight="900" text-anchor="middle">${toAr(v)} م/ث</text>`
          : `<text x="720" y="${y + 74}" fill="#facc15" font-size="54" font-weight="900" text-anchor="middle">؟</text>`}</g>`; }).join('');
    return h('div', { style: 'position:relative;min-height:0;height:100%', html: `<svg class="scene-svg" style="position:absolute;inset:0" viewBox="0 0 900 460"><defs><linearGradient id="steel" x1="0" y1="0" y2="1"><stop offset="0" stop-color="#e2e8f0"/><stop offset=".5" stop-color="#64748b"/><stop offset="1" stop-color="#cbd5e1"/></linearGradient></defs>${rows}</svg>` }); };


  // مكبر صوت تنطلق منه موجات (تضاغطات وتخلخلات)
  SC.soundwaves = () => { let arcs = ''; for (let i = 0; i < 6; i++) arcs += `<path d="M0 -60 A60 60 0 0 1 0 60" transform="translate(250 230)" fill="none" stroke="url(#swg)" stroke-width="10" stroke-linecap="round" opacity="0"><animateTransform attributeName="transform" type="translate" values="250 230;760 230" dur="4.2s" begin="${i * .7}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="4.2s" begin="${i * .7}s" repeatCount="indefinite"/></path>`;
    let dots = ''; for (let i = 0; i < 90; i++) { const x = 280 + (i % 18) * 28, y = 140 + Math.floor(i / 18) * 45; dots += `<circle cx="${x}" cy="${y}" r="5" fill="#fbcfe8" opacity=".55"><animate attributeName="cx" values="${x};${x + 12};${x}" dur="0.7s" begin="${-(x - 280) / 400}s" repeatCount="indefinite"/></circle>`; }
    return h('div', { style: 'position:relative;min-height:0;height:100%', html: `<svg class="scene-svg" style="position:absolute;inset:0" viewBox="0 0 800 460"><defs><linearGradient id="swg"><stop offset="0" stop-color="#f472b6"/><stop offset="1" stop-color="#fbbf24"/></linearGradient><radialGradient id="spk" cx=".4" cy=".4"><stop offset="0" stop-color="#475569"/><stop offset="1" stop-color="#0f172a"/></radialGradient></defs>${dots}${arcs}
      <g transform="translate(150 230)"><rect x="-110" y="-120" width="150" height="240" rx="26" fill="#1e293b" stroke="#64748b" stroke-width="4"/><circle cx="-35" cy="-55" r="32" fill="url(#spk)" stroke="#94a3b8" stroke-width="4"/><circle cx="-35" cy="45" r="52" fill="url(#spk)" stroke="#94a3b8" stroke-width="5"><animate attributeName="r" values="52;56;52" dur=".35s" repeatCount="indefinite"/></circle><circle cx="-35" cy="45" r="14" fill="#64748b"/></g></svg>` }); };


  /* ---------- مشاهد الفصل الثامن ---------- */
  // الهرمون: غدة ← الدم ← خلايا هدف بمستقبلات (مفتاح وقفل)
  SC.hormone = () => { let dots = ''; for (let i = 0; i < 9; i++) dots += `<circle r="9" fill="#facc15" stroke="#fff" stroke-width="2"><animateMotion dur="4.5s" begin="${i * .5}s" repeatCount="indefinite" path="M150 170 C 260 170 280 250 400 250 S 620 250 700 250"/></circle>`;
    const cell = (x, y, ok) => `<g transform="translate(${x} ${y})"><circle r="56" fill="${ok ? '#86efac' : '#cbd5e1'}" fill-opacity=".22" stroke="${ok ? '#4ade80' : '#94a3b8'}" stroke-width="4">${ok ? '<animate attributeName="fill-opacity" values=".15;.55;.15" dur="1.6s" repeatCount="indefinite"/>' : ''}</circle><circle r="16" fill="${ok ? '#22c55e' : '#64748b'}"/>${ok ? '<path d="M-10 -56 h20 v-12 h-6 v6 h-8 v-6 h-6z" fill="#facc15"/>' : '<path d="M-10 -56 l10 -14 l10 14z" fill="#94a3b8"/>'}<text y="86" fill="${ok ? '#86efac' : '#cbd5e1'}" font-size="22" font-weight="800" text-anchor="middle">${ok ? 'خلية هدف تستجيب' : 'لا تستجيب'}</text></g>`;
    return h('div', { style: 'position:relative;min-height:0;height:100%', html: `<svg class="scene-svg" style="position:absolute;inset:0" viewBox="0 0 900 460"><defs><radialGradient id="gland" cx=".4" cy=".35"><stop offset="0" stop-color="#fdba74"/><stop offset="1" stop-color="#c2410c"/></radialGradient><linearGradient id="vein" gradientUnits="userSpaceOnUse" x1="120" y1="0" x2="860" y2="0"><stop offset="0" stop-color="#991b1b"/><stop offset="1" stop-color="#dc2626"/></linearGradient></defs>
      <path d="M120 250 L860 250" stroke="url(#vein)" stroke-width="70" stroke-linecap="round" opacity=".85"/><text x="470" y="320" fill="#fecaca" font-size="24" font-weight="800" text-anchor="middle">مجرى الدم</text>
      <ellipse cx="110" cy="160" rx="80" ry="62" fill="url(#gland)"/><text x="110" y="168" fill="#fff" font-size="26" font-weight="900" text-anchor="middle">غدة صماء</text><text x="110" y="70" fill="#fde68a" font-size="22" font-weight="700" text-anchor="middle">بلا قنوات</text>
      ${dots}${cell(560, 120, false)}${cell(780, 120, true)}${cell(670, 390, true)}
      <g transform="translate(600 425)"><circle r="10" fill="#facc15"/><text x="-22" y="8" fill="#fde68a" font-size="22" font-weight="700">= هرمون (رسالة كيميائية)</text></g></svg>` }); };
  // مقياس سكر الدم: تنبؤ ثم منحنى الارتفاع والعودة
  SC.sugar = s => { const rv = !!s.done;
    const curve = 'M60 300 C 140 300 170 300 200 290 C 260 130 300 110 340 120 C 420 150 460 280 560 292 C 640 300 760 300 840 300';
    return h('div', { style: 'position:relative;min-height:0;height:100%', html: `<svg class="scene-svg" style="position:absolute;inset:0" viewBox="0 0 900 460"><defs><linearGradient id="sg" x1="0" x2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset=".4" stop-color="#f97316"/><stop offset="1" stop-color="#22c55e"/></linearGradient></defs>
      <rect x="40" y="40" width="830" height="320" rx="20" fill="#0b1324" stroke="#334155" stroke-width="3"/>
      <rect x="40" y="250" width="830" height="70" fill="#22c55e" opacity=".12"/><text x="855" y="290" fill="#86efac" font-size="22" font-weight="800" text-anchor="start">المستوى الطبيعي</text>
      <text x="855" y="80" fill="#cbd5e1" font-size="22" font-weight="700" text-anchor="start">سكر الدم</text>
      <g font-size="26" font-weight="800" fill="#fde68a" text-anchor="middle"><text x="200" y="400">🍰 وجبة حلوة</text><text x="460" y="400">⏱ بعد ساعتين؟</text></g>
      <line x1="200" y1="60" x2="200" y2="340" stroke="#f472b6" stroke-dasharray="8 8" stroke-width="3"/>
      ${rv ? `<path d="${curve}" stroke="url(#sg)" stroke-width="9" fill="none" stroke-linecap="round" stroke-dasharray="1400" stroke-dashoffset="1400"><animate attributeName="stroke-dashoffset" from="1400" to="0" dur="3s" fill="freeze"/></path>
          <g font-size="22" font-weight="800"><rect x="300" y="60" width="210" height="40" rx="20" fill="#7c2d12"/><text x="405" y="88" fill="#fed7aa" text-anchor="middle">البنكرياس يفرز الأنسولين</text><rect x="560" y="170" width="230" height="40" rx="20" fill="#14532d"/><text x="675" y="198" fill="#bbf7d0" text-anchor="middle">يعود السكر لمستواه الطبيعي</text></g>`
        : `<path d="M60 300 C 140 300 170 300 200 290 C 240 190 270 150 300 140" stroke="#f97316" stroke-width="9" fill="none" stroke-linecap="round"/><text x="560" y="210" font-size="120" fill="#facc15" font-weight="900" text-anchor="middle">؟</text>`}</svg>` }); };


  // ميزانا حرارة: داخل الجسم والخصيتين
  SC.temp = s => { const rv = !!s.done;
    const th = (x, lvl, col, lab, val) => `<g transform="translate(${x} 0)"><rect x="-26" y="60" width="52" height="300" rx="26" fill="#0f172a" stroke="#94a3b8" stroke-width="4"/><circle cx="0" cy="380" r="44" fill="${col}" stroke="#94a3b8" stroke-width="4"/>
      <rect x="-12" y="${360 - lvl}" width="24" height="${lvl}" rx="12" fill="${col}">${rv ? `<animate attributeName="height" from="0" to="${lvl}" dur="1.6s"/><animate attributeName="y" from="360" to="${360 - lvl}" dur="1.6s"/>` : ''}</rect>
      <text y="455" fill="#fff" font-size="26" font-weight="800" text-anchor="middle">${lab}</text><text y="40" fill="${col}" font-size="30" font-weight="900" text-anchor="middle">${val}</text></g>`;
    return h('div', { style: 'position:relative;min-height:0;height:100%', html: `<svg class="scene-svg" style="position:absolute;inset:0" viewBox="0 0 700 470">${th(220, 240, '#ef4444', 'داخل تجويف الجسم', '٣٧°س')}${rv ? th(480, 190, '#38bdf8', 'الخصيتان في كيس الصفن', 'أقل') : th(480, 0, '#facc15', 'الخصيتان في كيس الصفن', '؟')}</svg>` }); };


  // التوائم: تنبؤ ثم مخطط بويضة واحدة أم بويضتين
  SC.twins = s => { const rv = !!s.done;
    const egg = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#fde68a" stroke-width="3" opacity=".95"/>`;
    const sp = (x, y) => `<path d="M${x} ${y} q-20 -8 -40 0 t-40 0" stroke="#e2e8f0" stroke-width="3" fill="none"/><ellipse cx="${x + 6}" cy="${y}" rx="9" ry="6" fill="#e2e8f0"/>`;
    const body = rv ? `<g><text x="225" y="40" fill="#86efac" font-size="28" font-weight="900" text-anchor="middle">متماثلة</text>${sp(205, 110)}${egg(225, 110, 34, '#fbbf24')}
        <path d="M225 150 L170 220 M225 150 L280 220" stroke="#fde68a" stroke-width="4"/>${egg(170, 250, 26, '#fb923c')}${egg(280, 250, 26, '#fb923c')}
        <text x="225" y="330" fill="#fff" font-size="22" font-weight="700" text-anchor="middle">بويضة مخصبة واحدة تنقسم</text><text x="225" y="362" fill="#bbf7d0" font-size="22" font-weight="700" text-anchor="middle">المادة الوراثية نفسها والجنس نفسه</text></g>
      <line x1="450" y1="30" x2="450" y2="400" stroke="#475569" stroke-width="3" stroke-dasharray="8 8"/>
      <g><text x="675" y="40" fill="#f9a8d4" font-size="28" font-weight="900" text-anchor="middle">غير متماثلة</text>${sp(580, 110)}${egg(600, 110, 30, '#fbbf24')}${sp(735, 110)}${egg(755, 110, 30, '#fbbf24')}
        <path d="M600 145 L600 220 M755 145 L755 220" stroke="#fde68a" stroke-width="4"/>${egg(600, 250, 26, '#fb923c')}${egg(755, 250, 26, '#f472b6')}
        <text x="675" y="330" fill="#fff" font-size="22" font-weight="700" text-anchor="middle">بويضتان يُخصَّب كل منهما</text><text x="675" y="362" fill="#fbcfe8" font-size="22" font-weight="700" text-anchor="middle">قد يكونان ذكراً وأنثى</text></g>`
      : `<text x="300" y="250" font-size="190" text-anchor="middle">👦</text><text x="600" y="250" font-size="190" text-anchor="middle">👧</text><text x="450" y="200" font-size="110" fill="#facc15" font-weight="900" text-anchor="middle">؟</text><text x="450" y="360" fill="#e2e8f0" font-size="30" font-weight="800" text-anchor="middle">توأمان وُلدا في اليوم نفسه</text>`;
    return h('div', { style: 'position:relative;min-height:0;height:100%', html: `<svg class="scene-svg" style="position:absolute;inset:0" viewBox="0 0 900 420">${body}</svg>` }); };


  /* ---------- مشاهد الفصل التاسع ---------- */
  // الميزان: دورق محقون بالهواء ودورق مفرّغ
  SC.balance = s => { const rv = !!s.done, a = rv ? 9 : 0;
    const flask = (lab, full) => `<g><path d="M-22 -150 h44 v40 q70 30 70 95 q0 55 -92 55 q-92 0 -92 -55 q0 -65 70 -95z" fill="${full ? 'rgba(125,211,252,.35)' : 'rgba(255,255,255,.08)'}" stroke="#e0f2fe" stroke-width="4"/><rect x="-26" y="-168" width="52" height="20" rx="4" fill="#64748b"/>${full ? Array.from({ length: 14 }, (_, i) => `<circle cx="${-60 + (i * 37) % 120}" cy="${-70 + (i * 23) % 70}" r="5" fill="#bae6fd"><animate attributeName="cy" values="${-70 + (i * 23) % 70};${-60 + (i * 31) % 70};${-70 + (i * 23) % 70}" dur="${1 + i % 3 * .4}s" repeatCount="indefinite"/></circle>`).join('') : ''}<text y="40" fill="#fff" font-size="24" font-weight="800" text-anchor="middle">${lab}</text></g>`;
    return h('div', { style: 'position:relative;min-height:0;height:100%', html: `<svg class="scene-svg" style="position:absolute;inset:0" viewBox="0 0 800 460">
      <rect x="250" y="410" width="300" height="30" rx="8" fill="#dc2626"/><rect x="385" y="200" width="30" height="215" fill="#94a3b8"/>
      <g transform="rotate(${-a} 400 200)"><rect x="140" y="192" width="520" height="16" rx="8" fill="#475569"/><path d="M400 200 l-10 -40 h20z" fill="#facc15"/>
        <g transform="translate(200 ${200 + (rv ? 0 : 0)})"><g transform="rotate(${a} 0 0)"><rect x="-70" y="-14" width="140" height="10" fill="#cbd5e1"/><g transform="translate(0 -24) scale(.75)">${flask('', true)}</g></g></g>
        <g transform="translate(600 200)"><g transform="rotate(${a} 0 0)"><rect x="-70" y="-14" width="140" height="10" fill="#cbd5e1"/><g transform="translate(0 -24) scale(.75)">${flask('', false)}</g></g></g></g>
      <text x="200" y="70" fill="#7dd3fc" font-size="26" font-weight="800" text-anchor="middle">دورق محقون بالهواء</text><text x="600" y="70" fill="#cbd5e1" font-size="26" font-weight="800" text-anchor="middle">دورق مفرّغ من الهواء</text>
      ${rv ? '<text x="400" y="30" fill="#4ade80" font-size="28" font-weight="900" text-anchor="middle">⬇ الهواء له وزن!</text>' : '<text x="400" y="130" fill="#facc15" font-size="90" font-weight="900" text-anchor="middle">؟</text>'}</svg>` }); };


  // كأس ماء بارد تتكاثف عليه القطرات
  SC.glass = s => { const rv = !!s.done;
    const drops = Array.from({ length: 16 }, (_, i) => { const x = 280 + (i * 53) % 240, y = 170 + (i * 71) % 230; return `<ellipse cx="${x}" cy="${y}" rx="6" ry="9" fill="#e0f2fe" opacity=".9"><animate attributeName="cy" values="${y};${y + 26};${y}" dur="${3 + i % 4}s" repeatCount="indefinite"/></ellipse>`; }).join('');
    const vap = rv ? Array.from({ length: 10 }, (_, i) => { const y0 = 120 + i * 30, side = i % 2 ? 1 : -1, x0 = 400 + side * 300; return `<g><text x="${x0}" y="${y0}" fill="#bae6fd" font-size="26" text-anchor="middle">💨</text><animateTransform attributeName="transform" type="translate" values="0 0;${-side * 120} 0" dur="2.5s" begin="${i * .25}s" repeatCount="indefinite"/></g>`; }).join('') : '';
    return h('div', { style: 'position:relative;min-height:0;height:100%', html: `<svg class="scene-svg" style="position:absolute;inset:0" viewBox="0 0 800 470">
      <path d="M250 90 L285 430 Q400 450 515 430 L550 90 Z" fill="rgba(186,230,253,.18)" stroke="#e0f2fe" stroke-width="5"/>
      <path d="M262 180 L288 428 Q400 446 512 428 L538 180 Z" fill="rgba(56,189,248,.35)"/>
      ${[[330, 230], [430, 260], [380, 320], [470, 200]].map(([x, y]) => `<rect x="${x - 30}" y="${y - 30}" width="60" height="60" rx="10" fill="rgba(255,255,255,.55)" stroke="#fff" stroke-width="2" transform="rotate(${x % 30} ${x} ${y})"/>`).join('')}
      ${drops}${vap}
      <text x="400" y="40" fill="#fde68a" font-size="28" font-weight="900" text-anchor="middle">${rv ? 'بخار الماء في الهواء يتكاثف على السطح البارد' : 'من أين جاءت القطرات؟'}</text></svg>` }); };


  // سيارة مغلقة تحت شمس الصيف (الدفيئة)
  SC.carheat = s => { const rv = !!s.done;
    const rays = Array.from({ length: 4 }, (_, i) => `<line x1="${120 + i * 40}" y1="${60 + i * 10}" x2="${330 + i * 45}" y2="270" stroke="#facc15" stroke-width="5" stroke-dasharray="14 10"><animate attributeName="stroke-dashoffset" from="48" to="0" dur="1s" repeatCount="indefinite"/></line>`).join('');
    const trapped = rv ? Array.from({ length: 5 }, (_, i) => `<path d="M${360 + i * 50} 340 q20 -40 0 -70 q-20 -30 0 -50" stroke="#ef4444" stroke-width="5" fill="none" opacity=".85"><animate attributeName="opacity" values=".2;.9;.2" dur="1.4s" begin="${i * .2}s" repeatCount="indefinite"/></path>`).join('') + '<text x="480" y="440" fill="#fca5a5" font-size="26" font-weight="900" text-anchor="middle">الزجاج يحبس الحرارة داخل السيارة</text>' : '<text x="480" y="440" fill="#facc15" font-size="40" font-weight="900" text-anchor="middle">؟ °س</text>';
    return h('div', { style: 'position:relative;min-height:0;height:100%', html: `<svg class="scene-svg" style="position:absolute;inset:0" viewBox="0 0 800 470">
      <circle cx="90" cy="60" r="46" fill="#fbbf24"><animate attributeName="r" values="44;50;44" dur="2s" repeatCount="indefinite"/></circle>${rays}
      <path d="M250 330 q10 -70 80 -80 l60 -60 h170 l70 60 q70 10 80 80 v40 h-460z" fill="#0ea5e9" stroke="#e0f2fe" stroke-width="4"/>
      <path d="M400 200 h150 l55 50 h-205z" fill="rgba(186,230,253,.55)" stroke="#fff" stroke-width="3"/><path d="M345 250 l50 -50 v50z" fill="rgba(186,230,253,.55)" stroke="#fff" stroke-width="3"/>
      <circle cx="340" cy="370" r="36" fill="#1e293b" stroke="#94a3b8" stroke-width="6"/><circle cx="620" cy="370" r="36" fill="#1e293b" stroke="#94a3b8" stroke-width="6"/>${trapped}</svg>` }); };


  // بركة: سماد ← طحالب ← نقص الأكسجين
  SC.pond = s => { const rv = !!s.done;
    const fish = (x, y, dead) => `<g transform="translate(${x} ${y})${dead ? ' rotate(180)' : ''}"><ellipse rx="34" ry="16" fill="${dead ? '#94a3b8' : '#f59e0b'}"/><path d="M30 0 l26 -16 v32z" fill="${dead ? '#94a3b8' : '#f59e0b'}"/><circle cx="-18" cy="-4" r="4" fill="#0f172a"/>${dead ? '' : `<animateTransform attributeName="transform" type="translate" values="${x} ${y};${x - 60} ${y + 6};${x} ${y}" dur="4s" repeatCount="indefinite"/>`}</g>`;
    const bubbles = rv ? '' : Array.from({ length: 10 }, (_, i) => `<circle cx="${180 + i * 50}" cy="400" r="6" fill="#e0f2fe" opacity=".8"><animate attributeName="cy" from="420" to="200" dur="${3 + i % 3}s" begin="${i * .3}s" repeatCount="indefinite"/></circle>`).join('');
    const algae = Array.from({ length: rv ? 26 : 6 }, (_, i) => `<ellipse cx="${130 + (i * 37) % 560}" cy="${192 + (i % 3) * 6}" rx="${30 + i % 4 * 8}" ry="9" fill="#65a30d" opacity=".9"/>`).join('');
    return h('div', { style: 'position:relative;min-height:0;height:100%', html: `<svg class="scene-svg" style="position:absolute;inset:0" viewBox="0 0 800 470">
      <path d="M90 190 Q400 170 710 190 L670 430 Q400 460 130 430Z" fill="${rv ? '#3f6212' : '#0e7490'}" opacity=".75"/>${algae}${bubbles}
      ${fish(300, 300, rv)}${fish(520, 360, rv)}${fish(430, 260, false && rv)}
      <g transform="translate(70 80)"><rect width="70" height="90" rx="8" fill="#a16207"/><text x="35" y="55" fill="#fff" font-size="22" font-weight="900" text-anchor="middle">سماد</text></g>
      <text x="420" y="60" fill="${rv ? '#fca5a5' : '#facc15'}" font-size="28" font-weight="900" text-anchor="middle">${rv ? 'طحالب كثيرة ← تموت فتحللها البكتيريا ← يقل الأكسجين' : 'لماذا ماتت الأسماك؟'}</text></svg>` }); };

  /* ---------- الانعكاس ---------- */
  SIMS.reflect = () => {
    const st = { a: 40 }; const cv = h('canvas'), r = ro(); const upd = () => setRo(r, [['زاوية السقوط', st.a + '°'], ['زاوية الانعكاس', st.a + '°']]);
    loop(cv, (c, t, w, hh) => {
      const x0 = w / 2, y0 = hh - 90, L = Math.min(hh - 150, 520), a = st.a * Math.PI / 180;
      const mg = c.createLinearGradient(0, y0, 0, y0 + 40); mg.addColorStop(0, '#e2e8f0'); mg.addColorStop(1, '#475569'); c.fillStyle = mg; c.fillRect(x0 - 420, y0, 840, 34); txt(c, 'سطح عاكس (مرآة)', x0, y0 + 74, 26, '#cbd5e1');
      c.setLineDash([14, 12]); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0, y0 - L - 20); c.stroke(); c.setLineDash([]); txt(c, 'العمود المقام', x0, y0 - L - 34, 26);
      const xi = x0 - L * Math.sin(a), yi = y0 - L * Math.cos(a), xr = x0 + L * Math.sin(a);
      c.shadowColor = '#facc15'; c.shadowBlur = 20; arrow(c, xi, yi, x0, y0, '#facc15', 10); arrow(c, x0, y0, xr, yi, '#fb923c', 10); c.shadowBlur = 0;
      const p = (t * .6) % 1; c.fillStyle = '#fff'; c.beginPath(); p < .5 ? c.arc(xi + (x0 - xi) * p * 2, yi + (y0 - yi) * p * 2, 12, 0, 7) : c.arc(x0 + (xr - x0) * (p - .5) * 2, y0 + (yi - y0) * (p - .5) * 2, 12, 0, 7); c.fill();
      c.lineWidth = 5; c.strokeStyle = '#4ade80'; c.beginPath(); c.arc(x0, y0, 120, -Math.PI / 2 - a, -Math.PI / 2); c.stroke(); c.strokeStyle = '#f472b6'; c.beginPath(); c.arc(x0, y0, 140, -Math.PI / 2, -Math.PI / 2 + a); c.stroke();
      txt(c, 'السقوط ' + toAr(st.a) + '°', x0 - 190, y0 - 150, 26, '#86efac'); txt(c, 'الانعكاس ' + toAr(st.a) + '°', x0 + 200, y0 - 160, 26, '#f9a8d4');
      txt(c, 'الشعاع الساقط', xi, yi - 18, 26, '#fde68a'); txt(c, 'الشعاع المنعكس', xr, yi - 18, 26, '#fdba74');
    });
    upd();
    return h('div', { style: 'display:flex;flex-direction:column;gap:12px;height:100%' }, cv, h('div', { class: 'sims' }, V3.slider('زاوية السقوط', 0, 80, st.a, 5, '°', v => { st.a = v; upd(); })), r);
  };

  /* ---------- الانكسار ---------- */
  SIMS.refract = () => {
    const med = { 'الماء': 1.33, 'الزجاج': 1.5, 'الماس': 2.4 }; const st = { a: 45, m: 'الماء' }; const cv = h('canvas'), r = ro();
    const ang = () => Math.asin(Math.sin(st.a * Math.PI / 180) / med[st.m]) * 180 / Math.PI;
    const upd = () => setRo(r, [['زاوية السقوط', st.a + '°'], ['زاوية الانكسار ≈', Math.round(ang()) + '°'], ['الوسط الثاني', st.m]]);
    loop(cv, (c, t, w, hh) => {
      const x0 = w / 2, y0 = hh / 2, L = Math.min(hh / 2 - 40, 420), a = st.a * Math.PI / 180, b = ang() * Math.PI / 180;
      c.fillStyle = 'rgba(125,211,252,.08)'; c.fillRect(0, 0, w, y0); const g = c.createLinearGradient(0, y0, 0, hh); g.addColorStop(0, st.m === 'الماء' ? 'rgba(14,165,233,.55)' : st.m === 'الزجاج' ? 'rgba(148,163,184,.5)' : 'rgba(224,231,255,.55)'); g.addColorStop(1, 'rgba(2,6,23,.4)'); c.fillStyle = g; c.fillRect(0, y0, w, hh - y0);
      txt(c, 'الهواء (أسرع)', 150, 60, 28, '#e0f2fe'); txt(c, st.m + ' (أبطأ)', 150, hh - 40, 28, '#e0f2fe');
      c.setLineDash([14, 12]); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, 20); c.lineTo(x0, hh - 20); c.stroke(); c.setLineDash([]); txt(c, 'العمود المقام', x0 + 110, 50, 24);
      const xi = x0 - L * Math.sin(a), yi = y0 - L * Math.cos(a), xr = x0 + L * Math.sin(b), yr = y0 + L * Math.cos(b);
      c.setLineDash([8, 10]); c.strokeStyle = 'rgba(250,204,21,.35)'; c.lineWidth = 4; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + L * Math.sin(a), y0 + L * Math.cos(a)); c.stroke(); c.setLineDash([]);
      c.shadowColor = '#facc15'; c.shadowBlur = 22; arrow(c, xi, yi, x0, y0, '#facc15', 10); arrow(c, x0, y0, xr, yr, '#f97316', 10); c.shadowBlur = 0;
      txt(c, 'ينكسر مقترباً من العمود المقام', x0 + 260, y0 + 60, 26, '#fdba74');
      c.lineWidth = 5; c.strokeStyle = '#4ade80'; c.beginPath(); c.arc(x0, y0, 110, -Math.PI / 2 - a, -Math.PI / 2); c.stroke(); c.strokeStyle = '#f472b6'; c.beginPath(); c.arc(x0, y0, 110, Math.PI / 2 - b, Math.PI / 2); c.stroke();
    });
    upd();
    return h('div', { style: 'display:flex;flex-direction:column;gap:12px;height:100%' }, cv, h('div', { class: 'sims' }, V3.slider('زاوية السقوط', 0, 80, st.a, 5, '°', v => { st.a = v; upd(); }),
      h('div', { class: 'sl3', style: 'grid-template-columns:auto 1fr' }, h('span', null, 'الوسط'), h('div', { style: 'display:flex;gap:8px' }, Object.keys(med).map(m => h('button', { class: 'tbtn', style: '--tc:#0369a1;padding:6px 14px;font-size:20px', onclick: () => { st.m = m; upd(); } }, m))))), r);
  };

  /* ---------- الحيود ---------- */
  SIMS.diffract = () => {
    const st = { gap: 120, lam: 60 }; const cv = h('canvas'), r = ro(); const upd = () => setRo(r, [['اتساع الفتحة', st.gap], ['الطول الموجي', st.lam], ['الحيود', st.lam >= st.gap * .7 ? 'كبير جداً' : st.lam >= st.gap * .35 ? 'متوسط' : 'قليل']]);
    loop(cv, (c, t, w, hh) => {
      const xw = w * .42, y0 = hh / 2, v = 120, off = (t * v) % st.lam;
      c.strokeStyle = 'rgba(56,189,248,.8)'; c.lineWidth = 5;
      for (let x = xw - off; x > 0; x -= st.lam) { c.beginPath(); c.moveTo(x, 30); c.lineTo(x, hh - 30); c.stroke(); }
      const spread = Math.min(1, st.lam / st.gap) * Math.PI / 2 + .12;
      for (let rr = st.lam - off; rr < w; rr += st.lam) { c.globalAlpha = Math.max(.15, 1 - rr / w); c.beginPath(); c.arc(xw, y0, rr, -spread, spread); c.stroke();
        if (st.lam < st.gap * .7) { c.beginPath(); c.moveTo(xw + rr, y0 - st.gap / 2 + 10); c.lineTo(xw + rr, y0 + st.gap / 2 - 10); c.stroke(); } }
      c.globalAlpha = 1; c.fillStyle = '#334155'; c.fillRect(xw - 18, 0, 36, y0 - st.gap / 2); c.fillRect(xw - 18, y0 + st.gap / 2, 36, hh);
      txt(c, 'عائق', xw, 40, 26, '#e2e8f0'); txt(c, 'الموجات تنعطف حول الحواف', w * .75, hh - 30, 26, '#a5f3fc');
    });
    upd();
    return h('div', { style: 'display:flex;flex-direction:column;gap:12px;height:100%' }, cv, h('div', { class: 'sims' }, V3.slider('اتساع الفتحة', 40, 300, st.gap, 10, '', v => { st.gap = v; upd(); }), V3.slider('الطول الموجي', 30, 160, st.lam, 10, '', v => { st.lam = v; upd(); })), r);
  };

  /* ---------- الصوت: الدرجة والشدة (مع صوت حقيقي) ---------- */
  SIMS.sound = () => {
    const st = { f: 440, A: 50 }; let ac = null, osc = null, gn = null; const cv = h('canvas'), r = ro();
    const db = () => Math.round(20 + st.A * .9);
    const upd = () => { setRo(r, [['التردد', st.f + ' هرتز'], ['الدرجة', st.f > 900 ? 'حاد (رفيع)' : st.f < 300 ? 'غليظ' : 'متوسط'], ['مستوى الشدة ≈', db() + ' ديسيبل']]); if (osc) { osc.frequency.value = st.f; gn.gain.value = st.A / 100 * .25; } };
    const play = () => { if (osc) return stop(); ac = ac || new (W.AudioContext || W.webkitAudioContext)(); osc = ac.createOscillator(); gn = ac.createGain(); osc.type = 'sine'; osc.frequency.value = st.f; gn.gain.value = st.A / 100 * .25; osc.connect(gn).connect(ac.destination); osc.start(); btn.querySelector('span').textContent = 'أوقف الصوت'; };
    const stop = () => { if (osc) { osc.stop(); osc = null; } btn.querySelector('span').textContent = 'شغّل الصوت'; };
    U.onStop(stop);
    const btn = U.tbtn('play', 'شغّل الصوت', play, '#16a34a');
    loop(cv, (c, t, w, hh) => {
      const y0 = hh / 2, k = st.f / 4000 * 0.35, A = st.A * 2.4;
      for (let i = 0; i < 5; i++) { c.strokeStyle = `rgba(250,204,21,${.5 - i * .09})`; c.lineWidth = 4; c.beginPath(); c.arc(70, y0, 60 + i * 40 + (t * 80 % 40), -.9, .9); c.stroke(); }
      txt(c, '🔊', 70, y0 + 14, 60);
      c.strokeStyle = '#38bdf8'; c.lineWidth = 8; c.shadowColor = '#38bdf8'; c.shadowBlur = 18; c.beginPath();
      for (let x = 160; x <= w - 20; x += 3) { const y = y0 - A * Math.sin(k * x - t * 8); x > 160 ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.shadowBlur = 0;
      txt(c, 'ارتفاع الموجة = السعة (الشدة)  |  تقارب القمم = التردد (الدرجة)', w / 2 + 60, hh - 24, 24, '#cbd5e1');
    });
    upd();
    return h('div', { style: 'display:flex;flex-direction:column;gap:12px;height:100%' }, cv, h('div', { class: 'sims' }, V3.slider('التردد (الدرجة)', 100, 2000, st.f, 50, '', v => { st.f = v; upd(); }), V3.slider('السعة (الشدة)', 5, 100, st.A, 5, '', v => { st.A = v; upd(); }), btn), r);
  };

  /* ---------- مقياس الديسيبل ---------- */
  SIMS.decibel = () => {
    const pts = [[0, '🤫', 'أخفض صوت'], [15, '🐱', 'صوت القط'], [20, '🗣️', 'همس'], [50, '💬', 'محادثة'], [85, '🏍️', 'دراجة نارية'], [100, '🏟️', 'ملعب مزدحم'], [120, '✈️', 'طائرة: ألم!']];
    const st = { v: 50 }; const box = h('div', { class: 'dbscale' }), r = ro();
    const paint = () => { const cur = pts.reduce((a, p) => p[0] <= st.v ? p : a, pts[0]); box.style.setProperty('--p', (st.v / 130 * 100) + '%'); box.dataset.zone = st.v >= 120 ? 'pain' : st.v >= 85 ? 'warn' : 'safe';
      setRo(r, [['المستوى', st.v + ' ديسيبل'], ['مثال', cur[2]], ['الحالة', st.v >= 120 ? 'مؤذٍ للأذن ⚠️' : st.v >= 85 ? 'التعرض الدائم يسبب تلف السمع' : 'آمن']]); };
    box.append(h('div', { class: 'dbbar' }, h('i', { class: 'fill' })), h('div', { class: 'dbmarks' }, pts.map(p => h('div', { style: `left:${p[0] / 130 * 100}%` }, h('span', { class: 'e' }, p[1]), h('b', null, toAr(p[0])), h('small', null, p[2])))));
    paint();
    return h('div', { style: 'display:flex;flex-direction:column;gap:16px;height:100%;justify-content:center' }, box, h('div', { class: 'sims' }, V3.slider('مستوى الشدة', 0, 130, st.v, 5, ' dB', v => { st.v = v; paint(); })), r);
  };

  /* ---------- المنشور وتحليل الضوء ---------- */
  SIMS.prism = () => {
    const cols = [['أحمر', '#ef4444'], ['برتقالي', '#f97316'], ['أصفر', '#facc15'], ['أخضر', '#22c55e'], ['أزرق', '#3b82f6'], ['نيلي', '#4f46e5'], ['بنفسجي', '#a855f7']]; const cv = h('canvas');
    loop(cv, (c, t, w, hh) => {
      const cx = w * .45, cy = hh * .55, s = Math.min(w, hh) * .32;
      c.shadowColor = '#fff'; c.shadowBlur = 20; c.strokeStyle = '#fff'; c.lineWidth = 12; c.beginPath(); c.moveTo(40, cy + 40); c.lineTo(cx - s * .35, cy); c.stroke(); c.shadowBlur = 0;
      txt(c, 'ضوء أبيض', 150, cy + 20, 28);
      cols.forEach(([n, col], i) => { c.strokeStyle = col; c.lineWidth = 12; c.shadowColor = col; c.shadowBlur = 16; const ey = cy - 120 + i * 50 + Math.sin(t * 2 + i) * 3;
        c.beginPath(); c.moveTo(cx + s * .2, cy - 10 + i * 5); c.lineTo(w - 200, ey); c.stroke(); c.shadowBlur = 0; txt(c, n, w - 110, ey + 10, 26, col); });
      const g = c.createLinearGradient(cx - s, cy - s, cx + s, cy + s); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(186,230,253,.12)');
      c.fillStyle = g; c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 4; c.beginPath(); c.moveTo(cx, cy - s); c.lineTo(cx + s * .85, cy + s * .6); c.lineTo(cx - s * .85, cy + s * .6); c.closePath(); c.fill(); c.stroke();
      txt(c, 'منشور', cx, cy + s * .45, 26); txt(c, 'البنفسجي أكثر انكساراً (أقصر طول موجي) والأحمر أقل', w / 2, 44, 26, '#e9d5ff');
    });
    return h('div', { style: 'display:flex;flex-direction:column;gap:12px;height:100%' }, cv);
  };

  /* ---------- الطيف الكهرومغناطيسي ---------- */
  SIMS.spectrum = () => {
    const B = [['موجات الراديو', '📻', 'نقل المعلومات إلى المذياع والتلفاز', '#64748b'], ['الميكروويف', '♨️', 'تسخين الطعام والهاتف النقال', '#0ea5e9'], ['تحت الحمراء', '🌡️', 'جهاز التحكم والمناظير الليلية', '#ef4444'], ['الضوء المرئي', '🌈', 'نراه ونميز ألوانه', 'linear-gradient(90deg,#ef4444,#facc15,#22c55e,#3b82f6,#a855f7)'], ['فوق البنفسجية', '☀️', 'تكوين فيتامين د | كثرتها تحرق الجلد', '#8b5cf6'], ['الأشعة السينية', '🦴', 'تصوير العظام', '#94a3b8'], ['أشعة جاما', '☢️', 'قتل البكتيريا المفسدة للطعام', '#22c55e']];
    const st = { i: 3 }; const band = h('div', { class: 'specband' }), card = h('div', { class: 'speccard g3' }), cv = h('canvas', { style: 'flex:1;min-height:160px' });
    const paint = () => { [...band.children].forEach((b, j) => b.classList.toggle('on', j === st.i)); const b = B[st.i];
      card.innerHTML = `<span class="e">${b[1]}</span><div><h4>${b[0]}</h4><p>${b[2]}</p><div class="lvls"><span>الطاقة والتردد</span><i class="lv"><b style="width:${(st.i + 1) / 7 * 100}%;background:linear-gradient(90deg,#facc15,#ef4444)"></b></i><span>الطول الموجي</span><i class="lv"><b style="width:${(7 - st.i) / 7 * 100}%;background:linear-gradient(90deg,#38bdf8,#6366f1)"></b></i></div></div>`; S().arabize(card); };
    B.forEach((b, j) => band.append(h('button', { style: 'background:' + b[3], onclick: () => { st.i = j; S().sfx.click(); paint(); } }, b[1], h('small', null, b[0]))));
    loop(cv, (c, t, w, hh) => { const lam = 260 / Math.pow(1.6, st.i), y0 = hh / 2; c.strokeStyle = '#fbbf24'; c.lineWidth = 6; c.beginPath(); for (let x = 0; x <= w; x += 3) { const y = y0 - 60 * Math.sin(2 * Math.PI * x / lam - t * 5); x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
      txt(c, 'طول موجي طويل ← قصير', w - 220, 30, 24, '#cbd5e1'); });
    paint();
    return h('div', { style: 'display:flex;flex-direction:column;gap:14px;height:100%' }, band, cv, card, h('div', { class: 'sims' }, V3.slider('حرّك عبر الطيف', 0, 6, st.i, 1, '', v => { st.i = v; paint(); })));
  };

  /* ---------- العين وعيوب الإبصار ---------- */
  SIMS.eye = () => {
    const st = { len: 0, fix: false }; const cv = h('canvas'), r = ro();
    const name = () => st.len > 0 ? 'قصر النظر' : st.len < 0 ? 'طول النظر' : 'عين سليمة';
    const upd = () => setRo(r, [['الحالة', name()], ['مكان الصورة', st.fix || !st.len ? 'على الشبكية ✔' : st.len > 0 ? 'أمام الشبكية' : 'خلف الشبكية'], ['العلاج', st.len > 0 ? 'عدسة مقعرة' : st.len < 0 ? 'عدسة محدبة' : '—']]);
    loop(cv, (c, t, w, hh) => {
      const cx = w * .55, cy = hh / 2, R0 = Math.min(hh * .36, 260), rx = R0 * (1 + st.len * .18), lensX = cx - rx + 40;
      c.fillStyle = 'rgba(254,215,170,.18)'; c.strokeStyle = '#fdba74'; c.lineWidth = 6; c.beginPath(); c.ellipse(cx, cy, rx, R0, 0, 0, 7); c.fill(); c.stroke();
      c.strokeStyle = '#f43f5e'; c.lineWidth = 12; c.beginPath(); c.ellipse(cx, cy, rx - 6, R0 - 6, 0, -Math.PI / 3.2, Math.PI / 3.2); c.stroke(); txt(c, 'الشبكية', cx + rx + 70, cy - 20, 26, '#fda4af');
      c.fillStyle = 'rgba(186,230,253,.9)'; c.beginPath(); c.ellipse(lensX, cy, 26, 90, 0, 0, 7); c.fill(); txt(c, 'العدسة', lensX, cy - 110, 26, '#bae6fd');
      const focus = st.fix || !st.len ? cx + rx - 8 : st.len > 0 ? cx + rx - 8 - rx * .45 * st.len : cx + rx - 8 + R0 * .5 * -st.len;
      let x0 = 60; if (st.fix && st.len) { c.fillStyle = 'rgba(167,243,208,.8)'; c.beginPath(); const cc = st.len > 0; c.moveTo(150, cy - 100); c.quadraticCurveTo(cc ? 175 : 125, cy, 150, cy + 100); c.lineTo(180, cy + 100); c.quadraticCurveTo(cc ? 155 : 205, cy, 180, cy - 100); c.fill(); txt(c, cc ? 'عدسة مقعرة' : 'عدسة محدبة', 165, cy - 120, 24, '#6ee7b7'); }
      [-70, 0, 70].forEach(dy => { c.strokeStyle = '#facc15'; c.lineWidth = 4; c.beginPath(); c.moveTo(x0, cy + dy); c.lineTo(lensX, cy + dy); c.lineTo(focus, cy); if (focus < cx + rx - 10) c.lineTo(cx + rx - 8, cy - dy * .4); c.stroke(); });
      c.fillStyle = '#fff'; c.shadowColor = '#fff'; c.shadowBlur = 20; c.beginPath(); c.arc(Math.min(focus, cx + rx + 160), cy, 12, 0, 7); c.fill(); c.shadowBlur = 0;
      txt(c, name(), cx, 46, 34, '#fde68a');
    });
    upd();
    return h('div', { style: 'display:flex;flex-direction:column;gap:12px;height:100%' }, cv, h('div', { class: 'sims' },
      V3.slider('طول كرة العين (قصيرة ← مستطيلة)', -1, 1, st.len, 1, '', v => { st.len = v; upd(); }),
      U.tbtn('eye', 'ضع النظارة المناسبة', () => { st.fix = !st.fix; upd(); }, '#0891b2')), r);
  };

  /* ======================= الفصل العاشر: الحركة والتسارع ======================= */
  /* ---------- المسافة والإزاحة: ابنِ مساراً بخطوات ١٠ م ---------- */
  SIMS.path = () => {
    const st = { pts: [[0, 0]] }, STEP = 10; const cv = h('canvas'), r = ro();
    const dist = () => st.pts.length - 1, last = () => st.pts[st.pts.length - 1];
    const dirName = (x, y) => { if (!x && !y) return '—'; const a = Math.atan2(y, x) * 180 / Math.PI; const n = ['شرقاً', 'شمال الشرق', 'شمالاً', 'شمال الغرب', 'غرباً', 'جنوب الغرب', 'جنوباً', 'جنوب الشرق']; return n[((Math.round(a / 45) % 8) + 8) % 8]; };
    const upd = () => { const [x, y] = last(), d = Math.hypot(x, y) * STEP; setRo(r, [['المسافة (طول المسار)', dist() * STEP + ' م'], ['الإزاحة', (Math.round(d * 10) / 10) + ' م ' + (d ? dirName(x, y) : '')], ['المسافة − الإزاحة', (Math.round((dist() * STEP - d) * 10) / 10) + ' م']]); };
    const mv = (dx, dy) => { const [x, y] = last(); if (Math.abs(x + dx) > 7 || Math.abs(y + dy) > 4) return S().toast('وصلت حافة الحديقة'); st.pts.push([x + dx, y + dy]); S().sfx.click(); upd(); };
    loop(cv, (c, t, w, hh) => {
      const g = Math.min(w / 17, hh / 10.5), ox = w / 2, oy = hh / 2 + g * .2, X = x => ox + x * g, Y = y => oy - y * g;
      c.fillStyle = 'rgba(34,197,94,.12)'; c.fillRect(X(-7.5), Y(4.5), g * 15, g * 9);
      c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 2; for (let i = -7; i <= 7; i++) { c.beginPath(); c.moveTo(X(i), Y(4.5)); c.lineTo(X(i), Y(-4.5)); c.stroke(); } for (let j = -4; j <= 4; j++) { c.beginPath(); c.moveTo(X(-7.5), Y(j)); c.lineTo(X(7.5), Y(j)); c.stroke(); }
      txt(c, 'ش', X(0), Y(4.5) - 16, 28, '#fde68a'); txt(c, 'كل مربع = ١٠ م', X(5.6), Y(-4.5) + 46, 26, '#cbd5e1');
      c.strokeStyle = '#ef4444'; c.lineWidth = 10; c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath(); st.pts.forEach(([x, y], i) => i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))); c.stroke();
      const [lx, ly] = last(); if (lx || ly) { c.setLineDash([18, 12]); arrow(c, X(0), Y(0), X(lx), Y(ly), '#22d3ee', 7); c.setLineDash([]); }
      c.fillStyle = '#facc15'; c.beginPath(); c.arc(X(0), Y(0), 16, 0, 7); c.fill(); txt(c, 'البداية', X(0), Y(0) + 56, 28, '#fde68a');
      const pulse = 18 + 4 * Math.sin(t * 5); c.fillStyle = '#f472b6'; c.beginPath(); c.arc(X(lx), Y(ly), pulse, 0, 7); c.fill();
      txt(c, '🔴 المسار = المسافة   🔵 السهم = الإزاحة', w / 2, 40, 28, '#e2e8f0');
    });
    upd();
    const B = (l, f) => U.tbtn('', l, f, '#ea580c');
    return h('div', { style: 'display:flex;flex-direction:column;gap:12px;height:100%' }, cv, h('div', { class: 'sims', style: 'justify-content:center' },
      B('⬆️ شمالاً ١٠ م', () => mv(0, 1)), B('⬇️ جنوباً ١٠ م', () => mv(0, -1)), B('➡️ شرقاً ١٠ م', () => mv(1, 0)), B('⬅️ غرباً ١٠ م', () => mv(-1, 0)),
      U.tbtn('reset', 'ابدأ من جديد', () => { st.pts = [[0, 0]]; upd(); }, '#64748b')), r);
  };

  /* ---------- سباق عدّاءين: منحنى المسافة–الزمن يُرسم مباشرة ---------- */
  SIMS.race = () => {
    const st = { va: 2, vb: 1, stop: false, t: 0, run: false, last: 0 }, T = 10; const cv = h('canvas'), r = ro();
    const dA = t => st.va * t, dB = t => st.stop ? (t < 4 ? st.vb * t : t < 7 ? st.vb * 4 : st.vb * (t - 3)) : st.vb * t;
    const upd = () => setRo(r, [['زمن السباق', (Math.round(st.t * 10) / 10) + ' ث'], ['مسافة (أ)', (Math.round(dA(st.t) * 10) / 10) + ' م'], ['مسافة (ب)', (Math.round(dB(st.t) * 10) / 10) + ' م'], ['السرعة المتوسطة (ب)', st.t ? (Math.round(dB(st.t) / st.t * 100) / 100) + ' م/ث' : '—']]);
    loop(cv, (c, tt, w, hh) => {
      const now = performance.now() / 1000; if (st.run) { st.t = Math.min(T, st.t + (now - st.last)); if (st.t >= T) st.run = false; upd(); } st.last = now;
      const maxD = Math.max(10, st.va * T, dB(T)) * 1.05;
      // المضمار (أعلى) ثم المنحنى (أسفل)
      const tx1 = 120, tx2 = w - 80, ty = 70; c.fillStyle = 'rgba(234,88,12,.25)'; c.fillRect(tx1, ty - 40, tx2 - tx1, 130);
      [[dA(st.t), '#ef4444', 'أ', ty], [dB(st.t), '#facc15', 'ب', ty + 60]].forEach(([d, col, n, y]) => { const x = tx1 + d / maxD * (tx2 - tx1); c.fillStyle = col; c.beginPath(); c.arc(x, y + 6, 20, 0, 7); c.fill(); txt(c, n, x, y + 18, 26, '#111'); });
      const gx = 150, gy = hh - 70, gw = w - 240, gh = hh - 290;
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(gx, gy - gh); c.lineTo(gx, gy); c.lineTo(gx + gw, gy); c.stroke();
      for (let k = 0; k <= T; k += 2) { txt(c, toAr(k), gx + k / T * gw, gy + 40, 26, '#cbd5e1'); c.strokeStyle = 'rgba(255,255,255,.08)'; c.beginPath(); c.moveTo(gx + k / T * gw, gy); c.lineTo(gx + k / T * gw, gy - gh); c.stroke(); }
      txt(c, 'الزمن (ث)', gx + gw / 2, gy + 70, 28, '#e2e8f0'); txt(c, 'المسافة (م)', gx - 10, gy - gh - 20, 28, '#e2e8f0');
      [[dA, '#ef4444'], [dB, '#facc15']].forEach(([f, col]) => { c.strokeStyle = col; c.lineWidth = 8; c.beginPath(); for (let k = 0; k <= st.t + 1e-9; k += .05) { const x = gx + k / T * gw, y = gy - f(k) / maxD * gh; k ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); });
      txt(c, 'الخط الأشد انحداراً = السرعة الأكبر', gx + gw / 2, gy - gh - 20, 28, '#fde68a');
    });
    upd();
    const go = () => { st.t = 0; st.run = true; st.last = performance.now() / 1000; S().sfx.click(); };
    return h('div', { style: 'display:flex;flex-direction:column;gap:12px;height:100%' }, cv, h('div', { class: 'sims' },
      V3.slider('سرعة (أ)', .5, 3, st.va, .5, ' م/ث', v => { st.va = v; upd(); }), V3.slider('سرعة (ب)', .5, 3, st.vb, .5, ' م/ث', v => { st.vb = v; upd(); }),
      U.tbtn('', st.stop ? 'ب لا تتوقف' : 'ب تتوقف ٣ ث', e => { st.stop = !st.stop; e.currentTarget.querySelector('span').textContent = st.stop ? 'ب لا تتوقف' : 'ب تتوقف ٣ ث'; upd(); }, '#7c3aed'),
      U.tbtn('play', 'انطلقا!', go, '#16a34a')), r);
  };

  /* ---------- سيارة تتسارع: مواقعها كل ثانية + منحنى السرعة–الزمن ---------- */
  SIMS.accel = () => {
    const st = { v0: 2, a: 1, t: 0, run: false, last: 0 }, T = 5; const cv = h('canvas'), r = ro();
    const v = t => { const tStop = st.a < 0 ? st.v0 / -st.a : 1e9; return Math.max(0, st.v0 + st.a * Math.min(t, tStop)); };
    const x = t => { const tStop = st.a < 0 ? st.v0 / -st.a : 1e9, tt = Math.min(t, tStop); return st.v0 * tt + .5 * st.a * tt * tt; };
    const kind = () => st.a > 0 ? 'تسارع موجب (تزداد السرعة)' : st.a < 0 ? 'تسارع سالب (تباطؤ)' : 'تسارع صفر (سرعة ثابتة)';
    const upd = () => setRo(r, [['الزمن', (Math.round(st.t * 10) / 10) + ' ث'], ['السرعة الآن', (Math.round(v(st.t) * 10) / 10) + ' م/ث'], ['التسارع ت = (ع٢ − ع١) ÷ ز', st.a + ' م/ث²'], ['النوع', kind()]]);
    loop(cv, (c, tt, w, hh) => {
      const now = performance.now() / 1000; if (st.run) { st.t = Math.min(T, st.t + (now - st.last)); if (st.t >= T) st.run = false; upd(); } st.last = now;
      const maxX = Math.max(12, x(T) * 1.05), rx1 = 140, rx2 = w - 160, ry = Math.max(170, hh * .24), X = d => rx1 + d / maxX * (rx2 - rx1);
      c.fillStyle = '#c08a4a'; c.fillRect(rx1 - 20, ry + 30, rx2 - rx1 + 60, 34);
      for (let k = 0; k <= Math.floor(st.t); k++) { const px = X(x(k)); c.fillStyle = '#facc15'; c.beginPath(); c.arc(px, ry + 47, 13, 0, 7); c.fill(); txt(c, toAr(k) + ' ث', px, ry + 120, 26, '#fde68a'); }
      const cx = X(x(st.t)); c.fillStyle = '#818cf8'; c.beginPath(); c.roundRect ? c.roundRect(cx - 100, ry - 70, 200, 72, 26) : c.rect(cx - 100, ry - 70, 200, 72); c.fill(); c.fillStyle = '#c7d2fe'; c.beginPath(); c.roundRect ? c.roundRect(cx - 50, ry - 110, 110, 46, 16) : c.rect(cx - 50, ry - 110, 110, 46); c.fill(); c.fillStyle = '#1e1b4b'; [cx - 58, cx + 58].forEach(wx => { c.beginPath(); c.arc(wx, ry + 6, 24, 0, 7); c.fill(); });
      if (st.a) arrow(c, cx, ry - 140, cx + (st.a > 0 ? 160 : -160), ry - 140, st.a > 0 ? '#22c55e' : '#ef4444', 8);
      txt(c, st.a ? 'اتجاه التسارع' : 'لا تسارع', cx, ry - 160, 26, '#e2e8f0');
      const gx = 170, gy = hh - 100, gw = w - 300, gh = hh - ry - 290, vMax = Math.max(8, st.v0 + Math.max(0, st.a) * T) * 1.1;
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(gx, gy - gh); c.lineTo(gx, gy); c.lineTo(gx + gw, gy); c.stroke();
      for (let k = 0; k <= T; k++) txt(c, toAr(k), gx + k / T * gw, gy + 46, 26, '#cbd5e1');
      txt(c, 'السرعة (م/ث)', gx + 60, gy - gh - 18, 28, '#e2e8f0'); txt(c, 'الزمن (ث)', gx + gw / 2, gy + 90, 28, '#e2e8f0');
      c.strokeStyle = st.a > 0 ? '#22c55e' : st.a < 0 ? '#ef4444' : '#38bdf8'; c.lineWidth = 8; c.beginPath(); for (let k = 0; k <= st.t + 1e-9; k += .05) { const px = gx + k / T * gw, py = gy - v(k) / vMax * gh; k ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
    });
    upd();
    const go = () => { st.t = 0; st.run = true; st.last = performance.now() / 1000; S().sfx.click(); };
    return h('div', { style: 'display:flex;flex-direction:column;gap:12px;height:100%' }, cv, h('div', { class: 'sims' },
      V3.slider('السرعة الابتدائية', 0, 10, st.v0, 1, ' م/ث', val => { st.v0 = val; st.t = 0; upd(); }), V3.slider('التسارع', -3, 3, st.a, .5, ' م/ث²', val => { st.a = val; st.t = 0; upd(); }), U.tbtn('play', 'شغّل ٥ ثوانٍ', go, '#16a34a')), r);
  };

  /* ---------- ابنِ منحنى السرعة–الزمن واقرأ التسارع من الميل ---------- */
  SIMS.vt = () => {
    const st = { v: [0, 10, 10, 4] }; const cv = h('canvas'), r = ro(), seg = i => (st.v[i + 1] - st.v[i]) / 2;
    const name = a => a > 0 ? 'موجب' : a < 0 ? 'سالب' : 'صفر';
    const upd = () => setRo(r, ['أ', 'ب', 'ج'].map((n, i) => ['الجزء ' + n + ' (' + toAr(i * 2) + '–' + toAr(i * 2 + 2) + ' ث)', seg(i) + ' م/ث² ' + name(seg(i))]));
    loop(cv, (c, t, w, hh) => {
      const gx = 160, gy = hh - 80, gw = w - 280, gh = hh - 170, X = k => gx + k / 6 * gw, Y = val => gy - val / 12 * gh;
      for (let k = 0; k <= 12; k += 2) { c.strokeStyle = 'rgba(255,255,255,.1)'; c.lineWidth = 2; c.beginPath(); c.moveTo(gx, Y(k)); c.lineTo(gx + gw, Y(k)); c.stroke(); txt(c, toAr(k), gx - 40, Y(k) + 10, 26, '#cbd5e1'); }
      for (let k = 0; k <= 6; k++) txt(c, toAr(k), X(k), gy + 40, 26, '#cbd5e1');
      txt(c, 'السرعة (م/ث)', gx + 40, 40, 28, '#e2e8f0'); txt(c, 'الزمن (ث)', gx + gw - 40, gy + 76, 28, '#e2e8f0');
      ['أ', 'ب', 'ج'].forEach((n, i) => { const a = seg(i), col = a > 0 ? '#22c55e' : a < 0 ? '#ef4444' : '#38bdf8';
        c.strokeStyle = col; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(X(i * 2), Y(st.v[i])); c.lineTo(X(i * 2 + 2), Y(st.v[i + 1])); c.stroke();
        txt(c, n, (X(i * 2) + X(i * 2 + 2)) / 2, (Y(st.v[i]) + Y(st.v[i + 1])) / 2 - 30, 26, col); });
      st.v.forEach((val, i) => { c.fillStyle = '#facc15'; c.beginPath(); c.arc(X(i * 2), Y(val), 14 + (i ? 3 * Math.sin(t * 4) : 0), 0, 7); c.fill(); });
    });
    upd();
    return h('div', { style: 'display:flex;flex-direction:column;gap:12px;height:100%' }, cv, h('div', { class: 'sims' },
      ...[1, 2, 3].map(i => V3.slider('السرعة عند ' + toAr(i * 2) + ' ث', 0, 12, st.v[i], 1, ' م/ث', val => { st.v[i] = val; upd(); }))), r);
  };

  /* ---------- مشاهد التنبؤ للفصل العاشر ---------- */
  // في الحافلة المدرسية: متحرك أم ساكن؟
  SC.bus = s => { const rv = !!s.done;
    const trees = Array.from({ length: 6 }, (_, i) => `<g><g transform="translate(${i * 190} 0)"><rect x="-8" y="300" width="16" height="70" fill="#7c2d12"/><circle cy="285" r="44" fill="#16a34a"/></g><animateTransform attributeName="transform" type="translate" values="900 0;-300 0" dur="4.5s" begin="-${i * .75}s" repeatCount="indefinite"/></g>`).join('');
    return h('div', { style: 'position:relative;min-height:0;height:100%', html: `<svg class="scene-svg" style="position:absolute;inset:0" viewBox="0 0 800 470">
      <rect y="370" width="800" height="100" fill="#334155"/><path d="M0 420 H800" stroke="#fde68a" stroke-width="6" stroke-dasharray="40 30"><animate attributeName="stroke-dashoffset" from="0" to="70" dur=".5s" repeatCount="indefinite"/></path>${trees}
      <g transform="translate(250 170)"><rect width="330" height="170" rx="26" fill="#facc15" stroke="#fff" stroke-width="4"/><rect x="20" y="22" width="70" height="60" rx="8" fill="#bae6fd"/><rect x="110" y="22" width="70" height="60" rx="8" fill="#bae6fd"/><rect x="200" y="22" width="70" height="60" rx="8" fill="#bae6fd"/>
      <circle cx="145" cy="48" r="16" fill="#f5c2a5"/><rect x="130" y="62" width="30" height="20" rx="6" fill="#2563eb"/><circle cx="70" cy="175" r="30" fill="#1e293b"/><circle cx="270" cy="175" r="30" fill="#1e293b"/><text x="165" y="130" fill="#1e293b" font-size="26" font-weight="900" text-anchor="middle">الحافلة المدرسية</text></g>
      ${rv ? '<text x="400" y="60" fill="#86efac" font-size="26" font-weight="900" text-anchor="middle">بالنسبة لمقعدك: ساكن ✋</text><text x="400" y="100" fill="#fde68a" font-size="26" font-weight="900" text-anchor="middle">بالنسبة للأشجار والطريق: متحرك 🚌</text>' : '<text x="400" y="70" fill="#fde68a" font-size="30" font-weight="900" text-anchor="middle">هل الطالب داخل الحافلة متحرك؟</text>'}</svg>` }); };

  // عدّاء ١٠٠ م: هل سرعته ثابتة طوال السباق؟
  SC.sprint = s => { const rv = !!s.done;
    const curve = 'M60 400 C 140 400 170 170 300 150 S 600 140 740 175';
    return h('div', { style: 'position:relative;min-height:0;height:100%', html: `<svg class="scene-svg" style="position:absolute;inset:0" viewBox="0 0 800 470">
      <rect x="40" y="60" width="720" height="70" rx="12" fill="#c2410c" opacity=".55"/>${[85, 110].map(y => `<path d="M40 ${y} H760" stroke="#fff" stroke-width="2" opacity=".5"/>`).join('')}
      <g><text font-size="44">🏃</text><animateMotion dur="3.5s" repeatCount="indefinite" path="M740 120 L60 120" keyPoints="0;.08;.6;1" keyTimes="0;.3;.75;1" calcMode="linear"/></g>
      ${rv ? `<path d="M60 420 H740" stroke="#94a3b8" stroke-width="3"/><path d="M60 420 V180" stroke="#94a3b8" stroke-width="3"/><path d="${curve}" stroke="#22d3ee" stroke-width="8" fill="none"/><path d="M60 205 H740" stroke="#facc15" stroke-width="5" stroke-dasharray="16 10"/>
      <text x="420" y="196" fill="#fde68a" font-size="22" font-weight="800" text-anchor="middle">السرعة المتوسطة ١٠ م/ث</text><text x="520" y="290" fill="#a5f3fc" font-size="22" font-weight="800" text-anchor="middle">السرعة اللحظية تتغير</text><text x="400" y="455" fill="#cbd5e1" font-size="20" text-anchor="middle">الزمن ←</text>`
      : '<text x="400" y="270" fill="#facc15" font-size="88" font-weight="900" text-anchor="middle">١٠٠ م ÷ ١٠ ث</text><text x="400" y="360" fill="#fde68a" font-size="30" font-weight="900" text-anchor="middle">هل جرى بسرعة ١٠ م/ث طوال الوقت؟</text>'}</svg>` }); };

  // سيارة حول الدوّار بسرعة ثابتة المقدار
  SC.round = s => { const rv = !!s.done;
    const arrows = rv ? [0, 90, 180, 270].map(a => { const r = a * Math.PI / 180, x = 400 + 150 * Math.cos(r), y = 245 + 150 * Math.sin(r); const tx = -Math.sin(r), ty = Math.cos(r); return `<line x1="${x}" y1="${y}" x2="${x + tx * 80}" y2="${y + ty * 80}" stroke="#22c55e" stroke-width="7" marker-end="url(#ra)"/>`; }).join('') : '';
    return h('div', { style: 'position:relative;min-height:0;height:100%', html: `<svg class="scene-svg" style="position:absolute;inset:0" viewBox="0 0 800 470"><defs><marker id="ra" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#22c55e"/></marker></defs>
      <circle cx="400" cy="245" r="190" fill="#334155"/><circle cx="400" cy="245" r="110" fill="#15803d" stroke="#fde68a" stroke-width="6"/><circle cx="400" cy="245" r="150" fill="none" stroke="#fde68a" stroke-width="4" stroke-dasharray="20 16"/>
      <g><rect x="-30" y="-16" width="60" height="32" rx="10" fill="#ef4444"/><animateMotion dur="5s" repeatCount="indefinite" rotate="auto" path="M550 245 A150 150 0 1 1 250 245 A150 150 0 1 1 550 245"/></g>${arrows}
      <g transform="translate(400 245)"><circle r="56" fill="#0f172a" stroke="#94a3b8" stroke-width="4"/><text y="10" fill="#facc15" font-size="30" font-weight="900" text-anchor="middle">٤٠</text><text y="34" fill="#cbd5e1" font-size="14" text-anchor="middle">كم/س ثابتة</text></g>
      <text x="400" y="36" fill="${rv ? '#86efac' : '#fde68a'}" font-size="26" font-weight="900" text-anchor="middle">${rv ? 'الاتجاه يتغير ⇐ السرعة المتجهة تتغير ⇐ تتسارع!' : 'هل السيارة تتسارع؟'}</text></svg>` }); };

  // دراجة تضغط الكوابح: إشارة التسارع
  SC.brake = s => { const rv = !!s.done;
    return h('div', { style: 'position:relative;min-height:0;height:100%', html: `<svg class="scene-svg" style="position:absolute;inset:0" viewBox="0 0 800 470"><defs><marker id="bkb" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#38bdf8"/></marker><marker id="bkr" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ef4444"/></marker></defs>
      <rect y="360" width="800" height="110" fill="#475569"/>
      <g><g transform="translate(0 0)"><circle cx="-60" cy="320" r="42" fill="none" stroke="#e2e8f0" stroke-width="8"/><circle cx="60" cy="320" r="42" fill="none" stroke="#e2e8f0" stroke-width="8"/><path d="M-60 320 L-10 250 L50 250 L60 320 M-10 250 L0 210 M50 250 L40 210 L70 210" stroke="#ef4444" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="0" cy="180" r="22" fill="#f5c2a5"/></g>
      <animateTransform attributeName="transform" type="translate" values="80 0;420 0;560 0;600 0;600 0" keyTimes="0;.35;.65;.85;1" dur="4s" repeatCount="indefinite"/></g>
      <line x1="200" y1="110" x2="360" y2="110" stroke="#38bdf8" stroke-width="8" marker-end="url(#bkb)"/><text x="280" y="90" fill="#7dd3fc" font-size="22" font-weight="800" text-anchor="middle">اتجاه الحركة</text>
      ${rv ? '<line x1="600" y1="110" x2="440" y2="110" stroke="#ef4444" stroke-width="8" marker-end="url(#bkr)"/><text x="520" y="90" fill="#fca5a5" font-size="22" font-weight="800" text-anchor="middle">اتجاه التسارع</text><text x="400" y="170" fill="#fde68a" font-size="26" font-weight="900" text-anchor="middle">ت = (٠ − ٦) ÷ ٣ = −٢ م/ث² (سالب)</text>'
      : '<text x="400" y="180" fill="#fde68a" font-size="28" font-weight="900" text-anchor="middle">من ٦ م/ث إلى صفر في ٣ ث… ما إشارة التسارع؟</text>'}</svg>` }); };

})();
