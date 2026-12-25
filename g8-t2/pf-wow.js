/* =====================================================
   pf-wow.js — إضافات «واو» داخل الحصة
   ١) الخلفيات الفيزيائية الحيّة لكل وحدة (تتفاعل مع المؤشر والإجابات، وتتوقف عند الخمول)
   ٢) شاشة الاستقبال السينمائية قبل الحصة (لغز بصري صامت + عدّاد + انقسام سينمائي)
   ٣) قلم الفيزياء الحيّ (موجة / سطح ومرآة / كرة تتدحرج / ليزر ينعكس)
   ٤) مسرح المقارنة بالستارة المتوازية (نوع شريحة csplit + أداة + في الملخص البصري)
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document;
  const WOW = W.WOW = W.WOW || {};
  const S = () => W.SCI, PF = () => W.PF;
  const AR = x => String(x).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]).replace(/\./g, '٫');
  const el = (tag, attrs, ...kids) => { const e = D.createElement(tag); if (attrs) for (const k in attrs) { const v = attrs[k]; if (v == null || v === false) continue; if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); } kids.flat(9).forEach(c => { if (c == null || c === false) return; e.append(c.nodeType ? c : D.createTextNode(c)); }); return e; };
  WOW.el = el; WOW.AR = AR;
  const store = { get(k, d) { try { const v = localStorage.getItem('wow:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('wow:' + k, JSON.stringify(v)); } catch (e) { } } };
  WOW.store = store;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const layer = () => D.fullscreenElement || D.body;
  const tone = (f, d, v, type, at) => { try { const s = S(); if (s && s.tone && s.soundOn && s.soundOn()) s.tone(f, d, type || 'sine', v || .06, at || 0); } catch (e) { } };
  const UNIT_KIND = { U6: 'ripple', U7: 'neuron', U8: 'cells', U9: 'air', U10: 'speed' };
  const lessonUnit = id => { try { return (S().lessonInfo(id) || {}).unit; } catch (e) { return null; } };
  WOW.kindOf = id => UNIT_KIND[lessonUnit(id)] || 'ripple';

  /* ======================= ١) محرك الخلفيات الحيّة ======================= */
  const PAL = { ripple: ['#22d3ee', '#38bdf8', '#a5f3fc'], neuron: ['#c084fc', '#f0abfc', '#fde68a'], cells: ['#f472b6', '#a78bfa', '#fbcfe8'], air: ['#7dd3fc', '#e0f2fe', '#34d399'], speed: ['#fbbf24', '#fb923c', '#fde68a'] };
  WOW.backdrop = function (cv, kind, opt = {}) {
    const ctx = cv.getContext('2d'); const pal = PAL[kind] || PAL.ripple; const dpr = Math.min(1.5, W.devicePixelRatio || 1);
    let w = 0, h = 0, raf = 0, last = 0, t = 0, alive = true, idleAt = performance.now(), flash = 0, px = -999, py = -999, boost = 0;
    const strength = opt.strength || 1;
    const size = () => { const r = cv.getBoundingClientRect(); w = Math.max(10, r.width); h = Math.max(10, r.height); cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); init(); };
    const R = (a, b) => a + Math.random() * (b - a);
    let P = [], X = [];
    function init() {
      P = []; X = [];
      if (kind === 'ripple') { for (let i = 0; i < 5; i++) X.push({ x: R(0, w), y: R(0, h), r: R(0, 300), s: R(40, 70) }); for (let i = 0; i < 7; i++) P.push({ x: R(0, w), y: R(0, h), vx: R(-12, 12), vy: R(-8, 8), r: R(80, 200) }); }
      else if (kind === 'neuron') { const n = Math.round(Math.min(60, w * h / 26000)); for (let i = 0; i < n; i++) P.push({ x: R(0, w), y: R(0, h), vx: R(-9, 9), vy: R(-9, 9), r: R(2, 4.5) }); }
      else if (kind === 'cells') { for (let i = 0; i < 16; i++) P.push({ x: R(0, w), y: R(0, h), vx: R(-7, 7), vy: R(-5, 5), r: R(26, 80), ph: R(0, 6) }); for (let i = 0; i < 90; i++) X.push({ u: R(0, 1), v: R(-1, 1), s: R(.03, .07) }); }
      else if (kind === 'air') { for (let i = 0; i < Math.round(w * h / 4200); i++) P.push({ x: R(0, w), y: R(0, h), life: R(0, 200) }); }
      else { for (let i = 0; i < 160; i++) P.push(newStar(true)); }
    }
    function newStar(any) { return { x: R(-1, 1), y: R(-1, 1), z: any ? R(.05, 1) : 1, pz: 1 }; }
    function step(dt) {
      t += dt; flash = Math.max(0, flash - dt * 1.2); boost = Math.max(0, boost - dt * .6);
      const A = strength;
      if (kind === 'ripple') {
        ctx.clearRect(0, 0, w, h);
        ctx.globalCompositeOperation = 'lighter';
        P.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; if (b.x < -200 || b.x > w + 200) b.vx *= -1; if (b.y < -200 || b.y > h + 200) b.vy *= -1;
          const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r); g.addColorStop(0, hexA(pal[0], .07 * A)); g.addColorStop(1, hexA(pal[0], 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill(); });
        X.forEach(r => { r.r += r.s * dt * (1 + boost); const life = 1 - r.r / 520; if (life <= 0) { Object.assign(r, { x: R(0, w), y: R(0, h), r: 0, s: R(40, 70) }); return; }
          for (let k = 0; k < 3; k++) { const rr = r.r - k * 26; if (rr <= 0) continue; ctx.strokeStyle = hexA(k ? pal[1] : pal[2], life * (.22 - k * .06) * A); ctx.lineWidth = 2.2 - k * .5; ctx.beginPath(); ctx.arc(r.x, r.y, rr, 0, 7); ctx.stroke(); } });
        ctx.globalCompositeOperation = 'source-over';
      } else if (kind === 'neuron') {
        ctx.clearRect(0, 0, w, h);
        P.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; if (p.x < 0 || p.x > w) p.vx *= -1; if (p.y < 0 || p.y > h) p.vy *= -1;
          const dx = px - p.x, dy = py - p.y, d = Math.hypot(dx, dy); if (d < 220 && d > 1) { p.x += dx / d * 12 * dt; p.y += dy / d * 12 * dt; } });
        const L = 170;
        for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const a = P[i], b = P[j], d = Math.hypot(a.x - b.x, a.y - b.y); if (d > L) continue;
          ctx.strokeStyle = hexA(pal[0], (1 - d / L) * .28 * A); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo((a.x + b.x) / 2 + (a.y - b.y) * .12, (a.y + b.y) / 2 + (b.x - a.x) * .12, b.x, b.y); ctx.stroke();
          if (Math.random() < (.0009 + boost * .01) * dt * 60) X.push({ a, b, k: 0 }); }
        X = X.filter(s => { s.k += dt * 1.6; if (s.k >= 1) return false; const x = s.a.x + (s.b.x - s.a.x) * s.k, y = s.a.y + (s.b.y - s.a.y) * s.k;
          const g = ctx.createRadialGradient(x, y, 0, x, y, 12); g.addColorStop(0, hexA(pal[2], .9 * A)); g.addColorStop(1, hexA(pal[2], 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.fill(); return true; });
        P.forEach(p => { ctx.fillStyle = hexA(pal[1], .55 * A); ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); });
      } else if (kind === 'cells') {
        ctx.clearRect(0, 0, w, h);
        P.forEach(c => { c.x += c.vx * dt; c.y += c.vy * dt; c.ph += dt * .6; if (c.x < -100) c.x = w + 90; if (c.x > w + 100) c.x = -90; if (c.y < -100) c.y = h + 90; if (c.y > h + 100) c.y = -90;
          const r = c.r * (1 + Math.sin(c.ph) * .04); const g = ctx.createRadialGradient(c.x - r * .3, c.y - r * .3, r * .1, c.x, c.y, r); g.addColorStop(0, hexA(pal[2], .10 * A)); g.addColorStop(.85, hexA(pal[1], .07 * A)); g.addColorStop(1, hexA(pal[0], .22 * A));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, 7); ctx.fill(); ctx.fillStyle = hexA(pal[1], .18 * A); ctx.beginPath(); ctx.arc(c.x + r * .15, c.y + r * .1, r * .26, 0, 7); ctx.fill(); });
        X.forEach(q => { q.u += q.s * dt * (1 + boost * 2); if (q.u > 1) q.u = 0; const x = q.u * w, y = h * .55 + Math.sin(q.u * 9 + t * .4) * h * .18 + q.v * 26;
          ctx.fillStyle = hexA(pal[2], .5 * A); ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 7); ctx.fill(); });
      } else if (kind === 'air') {
        ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = 'rgba(0,0,0,.09)'; ctx.fillRect(0, 0, w, h); ctx.globalCompositeOperation = 'source-over';
        ctx.lineWidth = 1.4;
        P.forEach(p => { const a = Math.sin(p.x * .0032 + t * .17) * Math.cos(p.y * .0041 - t * .13) * Math.PI + .35;
          let vx = Math.cos(a) * 46, vy = Math.sin(a) * 30; const dx = p.x - px, dy = p.y - py, d = Math.hypot(dx, dy); if (d < 200) { vx += -dy / d * 90 * (1 - d / 200); vy += dx / d * 90 * (1 - d / 200); }
          const nx = p.x + vx * dt * (1 + boost), ny = p.y + vy * dt * (1 + boost); ctx.strokeStyle = hexA(p.life % 7 < 1 ? pal[2] : pal[0], .33 * A); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(nx, ny); ctx.stroke();
          p.x = nx; p.y = ny; p.life -= dt * 10; if (p.life < 0 || p.x < -5 || p.x > w + 5 || p.y < -5 || p.y > h + 5) { p.x = R(0, w); p.y = R(0, h); p.life = R(60, 200); } });
      } else {
        ctx.clearRect(0, 0, w, h);
        const cx = w * .5 + (px > 0 ? (px - w / 2) * .08 : 0), cy = h * .42 + (py > 0 ? (py - h / 2) * .06 : 0), sp = (.18 + boost * .9) * dt;
        P.forEach((s, i) => { s.pz = s.z; s.z -= sp; if (s.z <= .02) { P[i] = newStar(false); return; }
          const k = 520 / s.z, pk = 520 / s.pz, x = cx + s.x * k, y = cy + s.y * k, x0 = cx + s.x * pk, y0 = cy + s.y * pk;
          if (x < -50 || x > w + 50 || y < -50 || y > h + 50) { P[i] = newStar(false); return; }
          ctx.strokeStyle = hexA(i % 5 ? pal[0] : pal[2], Math.min(1, (1 - s.z) * 1.3) * .5 * A); ctx.lineWidth = (1 - s.z) * 2.6 + .3; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke(); });
        ctx.strokeStyle = hexA(pal[1], .08 * A); ctx.lineWidth = 1; for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + i * w * .2, h); ctx.stroke(); }
      }
      if (flash > 0) { const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * .7); g.addColorStop(0, `rgba(74,222,128,${flash * .22})`); g.addColorStop(1, 'rgba(74,222,128,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); }
    }
    function loop(ts) {
      if (!alive) return;
      raf = requestAnimationFrame(loop);
      if (D.hidden) return;
      if (performance.now() - idleAt > 45000 && flash <= 0) return; // خمول: تبقى آخر صورة
      if (ts - last < 32) return; const dt = Math.min(.08, (ts - last) / 1000 || .033); last = ts; step(dt);
    }
    const act = e => { idleAt = performance.now(); if (e && e.clientX != null) { const r = cv.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; if (kind === 'ripple' && Math.random() < .08) X.push({ x: px, y: py, r: 0, s: 80 }); } };
    D.addEventListener('pointermove', act, { passive: true }); D.addEventListener('keydown', act); D.addEventListener('pointerdown', act, { passive: true });
    const ro = new ResizeObserver(size); ro.observe(cv);
    size(); if (reduced()) step(.033); else raf = requestAnimationFrame(loop);
    return {
      stop() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); D.removeEventListener('pointermove', act); D.removeEventListener('keydown', act); D.removeEventListener('pointerdown', act); },
      flash() { flash = 1; boost = 1; idleAt = performance.now(); if (kind === 'ripple') for (let i = 0; i < 3; i++) X.push({ x: w / 2 + R(-200, 200), y: h / 2 + R(-120, 120), r: i * 20, s: 120 }); }
    };
  };
  function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, a)).toFixed(3)})`; }
  WOW.hexA = hexA;

  /* ربط الإجابة الصحيحة بوميض الخلفية */
  const hookOk = () => { const s = S(); if (!s || !s.sfx || s.sfx.__wow) return; const o = s.sfx.ok; s.sfx.ok = function () { D.dispatchEvent(new Event('wow:ok')); return o.apply(this, arguments); }; s.sfx.__wow = 1; };

  /* ======================= ٢) شاشة الاستقبال قبل الحصة ======================= */
  const PUZ = { L01: 'bird-ripples.jpg', L02: 'diffraction-water.jpg', L03: 'cymbals.jpg', L04: 'rods-cones.jpg', L05: 'skin-block.png', L06: 'tissue-skeletal.jpg', L07: 'spine-xray.jpg', L08: 'synapse.png', L09: 'g-thyroid.jpg', L10: 'fertilization.jpg', L11: 'zygote.jpg', L12: 'growth-stages.jpg', L13: 'ozone-earth.jpg', L14: 'dewpoint.jpg', L15: 'smog.jpg', L16: 'oil-spill.jpg', L17: 'paths.jpg', L18: 'balls-speed.jpg', L19: 'car-accel.jpg', L20: 'crash-dummy.jpg' };
  const DIRS = { U6: 'ch6', U7: 'ch7', U8: 'ch8', U9: 'ch9', U10: 'ch10' };
  WOW.puzzleOf = id => { const u = lessonUnit(id); return PUZ[id] && DIRS[u] ? 'img/' + DIRS[u] + '/' + PUZ[id] : null; };
  WOW.preshow = function (o) {
    if (D.querySelector('.wps')) return;
    const s = S(), cur = s ? s.CUR() : {}, kind = o.kind || 'ripple';
    let mins = store.get('psMin', 3), left = mins * 60, iv = null, amb = null, endT = 0;
    const cv = el('canvas', { class: 'wps-cv' });
    const num = el('div', { class: 'wps-num' }), nlab = el('div', { class: 'wps-nlab' }, 'تبدأ الحصة بعد');
    const secs = s ? s.secs() : [];
    const secName = el('b', { class: 'wps-secn' }, s ? s.curSec() : '');
    const secRow = el('div', { class: 'wps-secs' }, secs.map(x => el('button', { type: 'button', class: s && s.curSec() === x ? 'on' : '', onclick: e => { try { s.store.set('sec', x); } catch (er) { } secName.textContent = x; secRow.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === e.currentTarget)); D.dispatchEvent(new Event('scores')); } }, x)));
    const lens = el('div', { class: 'wps-lens' }, o.img ? el('img', { src: o.img, alt: '' }) : null, el('i', { class: 'wps-scan' }));
    const emblem = el('div', { class: 'wps-emb', 'aria-hidden': 'true' }, el('i', { class: 'r1' }), el('i', { class: 'r2' }), el('i', { class: 'r3' }), el('div', { class: 'core' }, el('span', null, o.code || '')));
    const startB = el('button', { type: 'button', class: 'wps-go', onclick: () => go() }, el('span', null, '🚀'), 'ابدأ الرحلة');
    const minus = el('button', { type: 'button', onclick: () => setM(mins - 1) }, '−'), plus = el('button', { type: 'button', onclick: () => setM(mins + 1) }, '+');
    const sndB = el('button', { type: 'button', class: 'wps-ic', title: 'الموسيقى الخافتة', onclick: () => { amb ? stopAmb() : startAmb(); sndB.textContent = amb ? '🔊' : '🔈'; } }, '🔈');
    const root = el('div', { class: 'wps', role: 'dialog', 'aria-label': 'شاشة الاستقبال', style: '--a:' + (o.color || '#22d3ee') },
      cv, el('div', { class: 'wps-vig' }),
      el('header', { class: 'wps-top' }, el('img', { src: W.MOE_LOGO || '', alt: '' }), el('div', null, el('b', null, cur.school || ''), el('small', null, (cur.subject || 'العلوم') + ' — ' + (cur.teacher || ''))), el('span', { class: 'sp' }), sndB, el('button', { type: 'button', class: 'wps-ic', title: 'إغلاق', onclick: () => close() }, '✕')),
      el('main', { class: 'wps-main' },
        el('section', { class: 'wps-l' }, emblem, el('div', { class: 'wps-kick' }, o.kicker || 'رحلة علمية جديدة'), el('div', { class: 'wps-sec' }, 'أهلًا بشعبة ', secName), secRow,
          el('div', { class: 'wps-cd' }, nlab, num, el('div', { class: 'wps-adj' }, minus, el('span', null, 'دقائق'), plus)), startB),
        el('section', { class: 'wps-r' }, lens, el('div', { class: 'wps-q' }, el('b', null, '🔍 لغز صامت'), el('span', null, o.q || 'ما الذي تراه؟ فكّر بصمت… وسنكتشف الإجابة معًا في الحصة.')))));
    const setM = m => { mins = Math.max(0, Math.min(30, m)); store.set('psMin', mins); left = mins * 60; endT = Date.now() + left * 1000; paint(); };
    const paint = () => { num.textContent = AR(Math.floor(left / 60)) + ':' + AR(String(left % 60).padStart(2, '0')); root.classList.toggle('ready', left <= 0); nlab.textContent = left <= 0 ? '🔔 حان وقت الانطلاق' : 'تبدأ الحصة بعد'; };
    endT = Date.now() + left * 1000;
    iv = setInterval(() => { const l = Math.max(0, Math.round((endT - Date.now()) / 1000)); if (l !== left) { left = l; if (left <= 5 && left > 0) tone(880, .05, .04, 'triangle'); if (left === 0) { tone(523, .3, .06, 'triangle'); tone(784, .5, .06, 'triangle', .25); } paint(); } }, 250);
    paint();
    const bd = WOW.backdrop(cv, kind, { strength: 1.8 });
    function startAmb() { try { const s2 = S(); if (s2 && s2.soundOn && !s2.soundOn()) return; const A = new (W.AudioContext || W.webkitAudioContext)(); const g = A.createGain(); g.gain.value = 0; g.gain.linearRampToValueAtTime(.035, A.currentTime + 2.5); const f = A.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; f.connect(g); g.connect(A.destination);
      const os = [110, 164.8, 220.5].map((fr, i) => { const x = A.createOscillator(); x.type = i === 2 ? 'triangle' : 'sine'; x.frequency.value = fr; x.connect(f); x.start(); return x; });
      const l = A.createOscillator(), lg = A.createGain(); l.frequency.value = .08; lg.gain.value = 320; l.connect(lg); lg.connect(f.frequency); l.start(); amb = { A, g, os: os.concat(l) }; } catch (e) { amb = null; } }
    function stopAmb() { if (!amb) return; const a = amb; amb = null; try { a.g.gain.linearRampToValueAtTime(0, a.A.currentTime + .6); setTimeout(() => { a.os.forEach(x => x.stop()); a.A.close(); }, 700); } catch (e) { } }
    function close() { clearInterval(iv); stopAmb(); bd.stop(); root.remove(); D.removeEventListener('keydown', onK, true); }
    function go() {
      clearInterval(iv); stopAmb(); D.removeEventListener('keydown', onK, true);
      tone(220, .5, .05, 'sine'); [260, 420, 680, 1000, 1500].forEach((f, i) => tone(f, .08, .05, 'sine', .2 + i * .04));
      if (reduced()) { close(); o.onStart && o.onStart(); return; }
      const twin = root.cloneNode(true); twin.querySelector('.wps-cv').replaceWith(snap(cv));
      root.classList.add('door', 'dr'); twin.classList.add('door', 'dl'); root.after(twin);
      const seam = el('div', { class: 'wps-seam' }); root.after(seam);
      o.onStart && setTimeout(() => o.onStart(), 120);
      setTimeout(() => { bd.stop(); root.remove(); twin.remove(); seam.remove(); D.removeEventListener('keydown', onK, true); }, 1500);
    }
    function snap(c) { const im = el('img', { class: 'wps-cv' }); try { im.src = c.toDataURL(); } catch (e) { } return im; }
    const onK = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); go(); } else e.stopPropagation(); };
    D.addEventListener('keydown', onK, true);
    (o.host || layer()).append(root);
    return { close };
  };
  /* من مشغّل الدرس */
  WOW.lessonPreshow = function () {
    const st = W.V3 && W.V3.U && W.V3.U.st && W.V3.U.st(); if (!st) return;
    const L = st.L, id = L.meta.id, info = S().lessonInfo(id) || {}, u = S().unitOf(info.unit) || {};
    const go = () => { const r = st.root; if (!D.fullscreenElement && r.requestFullscreen) r.requestFullscreen().catch(() => { }); };
    go();
    setTimeout(() => WOW.preshow({ code: (info.code || '').replace(/-/g, '‑'), kicker: 'الوحدة ' + AR(u.num || '') + ' — ' + (u.title || ''), img: WOW.puzzleOf(id), color: (L.meta.theme || {}).a, kind: WOW.kindOf(id),
      host: st.root, onStart: () => { const i = W.V3.U.st(); if (i && i.idx !== 0) D.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home' })); } }), 60);
  };

  /* ======================= ٣) قلم الفيزياء الحيّ ======================= */
  WOW.livePen = function () {
    const old = D.querySelector('.wlp'); if (old) { old._close(); return; }
    const cv = el('canvas', { class: 'wlp-cv' }); const ctx = cv.getContext('2d');
    const dpr = Math.min(2, W.devicePixelRatio || 1); let w, h;
    let mode = 'auto', veil = store.get('lpVeil', true), raf = 0, lastT = 0;
    const segs = [], waves = [], balls = [], strokes = []; let lasers = [], drawing = null, laserDrag = null;
    const G = 980; // ٩٫٨ م/ث² بمقياس ١٠٠ بكسل = ١ م
    const help = el('div', { class: 'wlp-help' }, 'ارسم: ', el('b', null, 'خطًا متموجًا'), ' ← موجة حيّة • ', el('b', null, 'خطًا مستقيمًا'), ' ← سطح ومرآة • ', el('b', null, 'دائرة'), ' ← كرة تتدحرج • ', el('b', null, '🔦 ليزر'), ' ← اسحب لتوجيه الشعاع');
    const mb = (m, t, lab) => el('button', { type: 'button', 'data-m': m, class: m === mode ? 'on' : '', onclick: () => { mode = m; bar.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === m)); } }, t, el('span', null, lab));
    const bar = el('div', { class: 'wlp-bar' }, el('b', { class: 'wlp-t' }, '✍️ القلم الحيّ'), mb('auto', '✨', 'ارسم'), mb('laser', '🔦', 'ليزر'), mb('erase', '🧽', 'ممحاة'),
      el('button', { type: 'button', onclick: () => { veil = !veil; store.set('lpVeil', veil); root.classList.toggle('veil', veil); } }, '🖤', el('span', null, 'سبورة')),
      el('button', { type: 'button', onclick: () => { segs.length = waves.length = balls.length = strokes.length = 0; lasers = []; } }, '🗑️', el('span', null, 'مسح')),
      el('button', { type: 'button', onclick: () => close() }, '✕', el('span', null, 'إغلاق')));
    const root = el('div', { class: 'wlp' + (veil ? ' veil' : '') }, cv, bar, help);
    const size = () => { w = innerWidth; h = innerHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    const P = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); const p = P(e); help.classList.add('gone');
      if (mode === 'laser') { laserDrag = { x: p.x, y: p.y, a: 0 }; lasers = [laserDrag]; return; }
      if (mode === 'erase') return eraseAt(p);
      drawing = [p]; });
    cv.addEventListener('pointermove', e => { const p = P(e);
      if (laserDrag) { laserDrag.a = Math.atan2(p.y - laserDrag.y, p.x - laserDrag.x); return; }
      if (mode === 'erase' && e.buttons) return eraseAt(p);
      if (drawing) { const q = drawing[drawing.length - 1]; if (Math.hypot(p.x - q.x, p.y - q.y) > 3) drawing.push(p); } });
    const up = () => { if (laserDrag) { laserDrag = null; tone(1200, .08, .04, 'square'); return; } if (drawing) { classify(drawing); drawing = null; } };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    function eraseAt(p) { const near = (a, b) => distSeg(p, a, b) < 24;
      for (let i = segs.length - 1; i >= 0; i--) if (near(segs[i].a, segs[i].b)) { const g = segs[i].g; for (let j = segs.length - 1; j >= 0; j--) if (segs[j].g === g) segs.splice(j, 1); }
      for (let i = waves.length - 1; i >= 0; i--) if (distSeg(p, waves[i].a, waves[i].b) < waves[i].A + 20) waves.splice(i, 1);
      for (let i = balls.length - 1; i >= 0; i--) if (Math.hypot(p.x - balls[i].x, p.y - balls[i].y) < balls[i].r + 10) balls.splice(i, 1);
      for (let i = strokes.length - 1; i >= 0; i--) if (strokes[i].pts.some(q => Math.hypot(q.x - p.x, q.y - p.y) < 20)) strokes.splice(i, 1); }
    let gid = 0;
    function classify(pts) {
      if (pts.length < 2) return;
      const a = pts[0], b = pts[pts.length - 1], len = pts.reduce((s, p, i) => i ? s + Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y) : 0, 0), chord = Math.hypot(b.x - a.x, b.y - a.y);
      const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length, cy = pts.reduce((s, p) => s + p.y, 0) / pts.length;
      const rs = pts.map(p => Math.hypot(p.x - cx, p.y - cy)), rm = rs.reduce((s, r) => s + r, 0) / rs.length, rsd = Math.sqrt(rs.reduce((s, r) => s + (r - rm) ** 2, 0) / rs.length);
      // دائرة: مغلقة تقريبًا، ونصف القطر متقارب
      if (chord < Math.max(40, len * .2) && rsd / rm < .3 && len > 80) { const r = Math.max(14, Math.min(70, rm)); balls.push({ x: cx, y: cy, r, vx: 0, vy: 0, ax: 0, ay: 0, pvx: 0, pvy: 0, hue: 45 + balls.length * 40 }); tone(523, .12, .05, 'triangle'); return; }
      if (chord < 30) return strokes.push({ pts, col: '#e2e8f0' });
      // المحور الرئيسي للرسم (أفضل خط مستقيم) بدل الوتر بين الطرفين
      let sxx = 0, syy = 0, sxy = 0; pts.forEach(p => { const dx = p.x - cx, dy = p.y - cy; sxx += dx * dx; syy += dy * dy; sxy += dx * dy; });
      const th = .5 * Math.atan2(2 * sxy, sxx - syy); let ux = Math.cos(th), uy = Math.sin(th); if (ux * (b.x - a.x) + uy * (b.y - a.y) < 0) { ux = -ux; uy = -uy; }
      const tt = pts.map(p => (p.x - cx) * ux + (p.y - cy) * uy), t0 = Math.min(...tt), t1 = Math.max(...tt), span = t1 - t0 || 1;
      const d = pts.map(p => (p.x - cx) * -uy + (p.y - cy) * ux), mx = Math.max(...d.map(Math.abs));
      const A0 = { x: cx + ux * t0, y: cy + uy * t0 }, B0 = { x: cx + ux * t1, y: cy + uy * t1 };
      if (mx / span < .06) { gid++; segs.push({ a, b, g: gid }); tone(660, .1, .05, 'triangle'); return; }
      // موجة: تناوب الإشارة حول الوتر
      let ext = 0, sgn = 0; const thr = Math.max(6, mx * .3); for (const v of d) { if (Math.abs(v) < thr) continue; const s2 = Math.sign(v); if (s2 !== sgn) { ext++; sgn = s2; } }
      if (ext >= 3) { const amps = d.map(Math.abs).sort((x, y) => y - x); const A = Math.max(10, Math.min(120, amps[Math.floor(amps.length * .1)] || mx)); const lam = Math.max(40, 2 * span / ext);
        waves.push({ a: A0, b: B0, ux, uy, A, lam, ph: 0, born: performance.now() }); tone(330, .2, .05, 'sine'); tone(495, .2, .04, 'sine', .1); return; }
      // منحنى حر: يتحوّل إلى أسطح صغيرة (يدحرج الكرات ويعكس الليزر)
      gid++; const step = Math.max(1, Math.floor(pts.length / 40)); for (let i = step; i < pts.length; i += step) segs.push({ a: pts[i - step], b: pts[i], g: gid, curve: 1 });
      tone(560, .1, .04, 'triangle');
    }
    function distSeg(p, a, b) { const vx = b.x - a.x, vy = b.y - a.y, l2 = vx * vx + vy * vy || 1; let t = ((p.x - a.x) * vx + (p.y - a.y) * vy) / l2; t = Math.max(0, Math.min(1, t)); return Math.hypot(p.x - a.x - vx * t, p.y - a.y - vy * t); }
    function physics(dt) {
      for (const B of balls) {
        const n = 4, h2 = dt / n;
        for (let k = 0; k < n; k++) {
          B.vy += G * h2; B.x += B.vx * h2; B.y += B.vy * h2;
          for (const s of segs) { const vx = s.b.x - s.a.x, vy = s.b.y - s.a.y, l2 = vx * vx + vy * vy || 1; let t = ((B.x - s.a.x) * vx + (B.y - s.a.y) * vy) / l2; t = Math.max(0, Math.min(1, t));
            const qx = s.a.x + vx * t, qy = s.a.y + vy * t, dx = B.x - qx, dy = B.y - qy, d = Math.hypot(dx, dy);
            if (d < B.r && d > 0) { const nx = dx / d, ny = dy / d; B.x = qx + nx * B.r; B.y = qy + ny * B.r; const vn = B.vx * nx + B.vy * ny; if (vn < 0) { B.vx -= 1.25 * vn * nx; B.vy -= 1.25 * vn * ny; } } }
          for (const C of balls) { if (C === B) continue; const dx = B.x - C.x, dy = B.y - C.y, d = Math.hypot(dx, dy), m = B.r + C.r; if (d < m && d > 0) { const nx = dx / d, ny = dy / d, o = (m - d) / 2; B.x += nx * o; B.y += ny * o; C.x -= nx * o; C.y -= ny * o; const rv = (B.vx - C.vx) * nx + (B.vy - C.vy) * ny; if (rv < 0) { B.vx -= rv * nx * .9; B.vy -= rv * ny * .9; C.vx += rv * nx * .9; C.vy += rv * ny * .9; } } }
        }
        const ax = (B.vx - B.pvx) / dt, ay = (B.vy - B.pvy) / dt; B.ax += (ax - B.ax) * .12; B.ay += (ay - B.ay) * .12; B.pvx = B.vx; B.pvy = B.vy;
      }
      for (let i = balls.length - 1; i >= 0; i--) if (balls[i].y > h + 200 || balls[i].x < -300 || balls[i].x > w + 300) balls.splice(i, 1);
    }
    const arrow = (x, y, dx, dy, col, lab) => { const L = Math.hypot(dx, dy); if (L < 6) return; ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx, y + dy); ctx.stroke(); const a = Math.atan2(dy, dx); ctx.beginPath(); ctx.moveTo(x + dx, y + dy); ctx.lineTo(x + dx - 14 * Math.cos(a - .45), y + dy - 14 * Math.sin(a - .45)); ctx.lineTo(x + dx - 14 * Math.cos(a + .45), y + dy - 14 * Math.sin(a + .45)); ctx.fill();
      ctx.font = '800 18px Alexandria, Segoe UI, Tahoma'; ctx.fillText(lab, x + dx + 8 * Math.sign(dx || 1), y + dy - 6); };
    const glow = (col, b) => { ctx.shadowColor = col; ctx.shadowBlur = b; };
    function render(now) {
      ctx.clearRect(0, 0, w, h); ctx.lineCap = ctx.lineJoin = 'round';
      // الأسطح
      glow('#38bdf8', 14); ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 6;
      segs.forEach(s => { ctx.beginPath(); ctx.moveTo(s.a.x, s.a.y); ctx.lineTo(s.b.x, s.b.y); ctx.stroke(); });
      ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(125,211,252,.35)'; ctx.lineWidth = 2;
      segs.filter(s => !s.curve).forEach(s => { const L = Math.hypot(s.b.x - s.a.x, s.b.y - s.a.y), nx = -(s.b.y - s.a.y) / L, ny = (s.b.x - s.a.x) / L; for (let d = 10; d < L; d += 16) { const x = s.a.x + (s.b.x - s.a.x) * d / L, y = s.a.y + (s.b.y - s.a.y) * d / L; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + nx * 10 - (s.b.x - s.a.x) / L * 8, y + ny * 10 - (s.b.y - s.a.y) / L * 8); ctx.stroke(); } });
      strokes.forEach(s => { ctx.strokeStyle = s.col; ctx.lineWidth = 5; ctx.beginPath(); s.pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke(); });
      // الموجات الحيّة
      waves.forEach(o => {
        const t = (now - o.born) / 1000, L = Math.hypot(o.b.x - o.a.x, o.b.y - o.a.y), k = 2 * Math.PI / o.lam, om = 2 * Math.PI * .7, nx = -o.uy, ny = o.ux;
        const pt = s => { const y = o.A * Math.sin(k * s - om * t); return [o.a.x + o.ux * s + nx * y, o.a.y + o.uy * s + ny * y]; };
        ctx.setLineDash([8, 10]); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(o.a.x, o.a.y); ctx.lineTo(o.b.x, o.b.y); ctx.stroke(); ctx.setLineDash([]);
        glow('#22d3ee', 18); ctx.strokeStyle = '#67e8f9'; ctx.lineWidth = 6; ctx.beginPath(); for (let s = 0; s <= L; s += 4) { const [x, y] = pt(s); s ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.shadowBlur = 0;
        // القمم والقيعان: k s − ω t = π/2 + 2πn (قمة) أو −π/2 + 2πn (قاع) — بعلامة الإزاحة على جهة الناظم
        ctx.font = '800 17px Alexandria, Segoe UI, Tahoma'; ctx.textAlign = 'center';
        const crests = [];
        const wph = (om * t) % (2 * Math.PI), cp = ny >= 0 ? Math.PI / 2 : -Math.PI / 2;
        for (let n = -2; n < L / o.lam + 2; n++) for (const [ph, lab, col] of [[-cp, 'قمة', '#fde047'], [cp, 'قاع', '#f472b6']]) {
          const s = (ph + 2 * Math.PI * n + wph) / k; if (s < 0 || s > L) continue; const [x, y] = pt(s); const up = (ph > 0 ? 1 : -1) * Math.sign(ny || 1);
          ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill(); const out = Math.sin(ph) < 0 ? -1 : 1; ctx.fillText(lab, x + nx * out * 30, y + ny * out * 30 + 6); if (lab === 'قمة') crests.push([s, x, y]); }
        if (crests.length >= 2) { crests.sort((p, q) => p[0] - q[0]); const [, x1, y1] = crests[0], [, x2, y2] = crests[1]; const sg = ny >= 0 ? 1 : -1, ax1 = x1 - nx * 58 * sg, ay1 = y1 - ny * 58 * sg, ax2 = x2 - nx * 58 * sg, ay2 = y2 - ny * 58 * sg;
          ctx.strokeStyle = '#fde047'; ctx.fillStyle = '#fde047'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(ax1, ay1); ctx.lineTo(ax2, ay2); ctx.stroke(); [[ax1, ay1], [ax2, ay2]].forEach(([x, y]) => { ctx.beginPath(); ctx.moveTo(x, y - 9); ctx.lineTo(x, y + 9); ctx.stroke(); });
          ctx.fillText('λ الطول الموجي', (ax1 + ax2) / 2 - nx * 16 * sg, (ay1 + ay2) / 2 - ny * 16 * sg); }
        const [sx, sy] = [o.a.x + o.ux * L * .5, o.a.y + o.uy * L * .5]; ctx.strokeStyle = '#a5b4fc'; ctx.fillStyle = '#c7d2fe'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + nx * o.A, sy + ny * o.A); ctx.stroke(); ctx.fillText('السعة', sx + nx * o.A * .5 + o.ux * 34, sy + ny * o.A * .5 + o.uy * 34);
        ctx.textAlign = 'start';
      });
      // الليزر
      lasers.forEach(Lz => traceLaser(Lz));
      // الكرات
      balls.forEach(B => {
        const g = ctx.createRadialGradient(B.x - B.r * .35, B.y - B.r * .4, B.r * .1, B.x, B.y, B.r); g.addColorStop(0, '#fff'); g.addColorStop(.25, `hsl(${B.hue},95%,65%)`); g.addColorStop(1, `hsl(${B.hue},80%,30%)`);
        glow(`hsl(${B.hue},95%,60%)`, 18); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(B.x, B.y, B.r, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
        const v = Math.hypot(B.vx, B.vy) / 100, a = Math.hypot(B.ax, B.ay) / 100;
        arrow(B.x, B.y, B.vx * .25, B.vy * .25, '#4ade80', 'ع'); arrow(B.x, B.y, B.ax * .09, B.ay * .09, '#fb923c', 'ت');
        ctx.font = '700 16px Alexandria, Segoe UI, Tahoma'; ctx.fillStyle = 'rgba(2,6,23,.75)'; const tx = 'ع = ' + AR(v.toFixed(1)) + ' م/ث   ت = ' + AR(a.toFixed(1)) + ' م/ث²'; const tw = ctx.measureText(tx).width;
        ctx.fillRect(B.x - tw / 2 - 10, B.y - B.r - 44, tw + 20, 28); ctx.fillStyle = '#f8fafc'; ctx.textAlign = 'center'; ctx.fillText(tx, B.x, B.y - B.r - 24); ctx.textAlign = 'start';
      });
      // الرسم الجاري
      if (drawing) { glow('#f0abfc', 10); ctx.strokeStyle = '#f5d0fe'; ctx.lineWidth = 5; ctx.beginPath(); drawing.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke(); ctx.shadowBlur = 0; }
    }
    function traceLaser(Lz) {
      let x = Lz.x, y = Lz.y, dx = Math.cos(Lz.a), dy = Math.sin(Lz.a); const path = [[x, y]]; let first = null;
      for (let bounce = 0; bounce < 14; bounce++) {
        let best = null;
        for (const s of segs) { const ex = s.b.x - s.a.x, ey = s.b.y - s.a.y, den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) continue;
          const t = ((s.a.x - x) * ey - (s.a.y - y) * ex) / den, u = ((s.a.x - x) * dy - (s.a.y - y) * dx) / den; if (t > 1 && u >= 0 && u <= 1 && (!best || t < best.t)) best = { t, s }; }
        if (!best) { path.push([x + dx * 4000, y + dy * 4000]); break; }
        x += dx * best.t; y += dy * best.t; path.push([x, y]);
        const ex = best.s.b.x - best.s.a.x, ey = best.s.b.y - best.s.a.y, L = Math.hypot(ex, ey); let nx = -ey / L, ny = ex / L; if (nx * dx + ny * dy > 0) { nx = -nx; ny = -ny; }
        const dot = dx * nx + dy * ny; const rdx = dx - 2 * dot * nx, rdy = dy - 2 * dot * ny;
        if (!first) first = { x, y, nx, ny, i: Math.acos(Math.min(1, Math.abs(dot))) * 180 / Math.PI, inA: Math.atan2(-dy, -dx), outA: Math.atan2(rdy, rdx) };
        dx = rdx; dy = rdy;
      }
      ctx.strokeStyle = '#ef4444'; glow('#ef4444', 22); ctx.lineWidth = 4; ctx.beginPath(); path.forEach(([px2, py2], i) => i ? ctx.lineTo(px2, py2) : ctx.moveTo(px2, py2)); ctx.stroke();
      ctx.strokeStyle = '#fee2e2'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#334155'; ctx.save(); ctx.translate(Lz.x, Lz.y); ctx.rotate(Lz.a); ctx.fillRect(-46, -11, 46, 22); ctx.fillStyle = '#ef4444'; ctx.fillRect(-6, -5, 6, 10); ctx.restore();
      if (first) {
        const { x: fx, y: fy, nx, ny } = first; ctx.setLineDash([7, 7]); ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + nx * 120, fy + ny * 120); ctx.stroke(); ctx.setLineDash([]);
        const na = Math.atan2(ny, nx); const arc = (a0, a1, r, col) => { ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); let d = a1 - a0; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; ctx.arc(fx, fy, r, a0, a0 + d, d < 0); ctx.stroke(); };
        arc(na, first.inA, 54, '#fde047'); arc(na, first.outA, 70, '#4ade80');
        ctx.font = '800 19px Alexandria, Segoe UI, Tahoma'; ctx.fillStyle = 'rgba(2,6,23,.8)'; const tx = 'زاوية السقوط = زاوية الانعكاس = ' + AR(Math.round(first.i)) + '°'; const tw = ctx.measureText(tx).width;
        ctx.fillRect(fx - tw / 2 - 12, fy + ny * 150 - 22, tw + 24, 34); ctx.fillStyle = '#fef9c3'; ctx.textAlign = 'center'; ctx.fillText(tx, fx, fy + ny * 150); ctx.textAlign = 'start';
        ctx.fillStyle = '#e2e8f0'; ctx.font = '700 15px Alexandria, Segoe UI, Tahoma'; ctx.fillText('العمود المقام', fx + nx * 128 + 6, fy + ny * 128);
      }
    }
    function loop(ts) { raf = requestAnimationFrame(loop); const dt = Math.min(.033, (ts - lastT) / 1000 || .016); lastT = ts; physics(dt); render(ts); }
    const onK = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } else if (!/^(F|f)$/.test(e.key)) e.stopPropagation(); };
    function close() { cancelAnimationFrame(raf); removeEventListener('resize', size); D.removeEventListener('keydown', onK, true); root.remove(); }
    root._close = close;
    addEventListener('resize', size); D.addEventListener('keydown', onK, true);
    layer().append(root); size(); raf = requestAnimationFrame(loop);
    return { close, _test: { classify, balls, segs, waves, set mode(m) { mode = m; } } };
  };

  /* ======================= ٤) مسرح المقارنة بالستارة المتوازية ======================= */
  const lerp = (a, b, t) => a + (b - a) * t;
  const CMP = {};
  WOW.CMP = CMP;
  /* (أ) التردد المنخفض مقابل المرتفع — السرعة ثابتة */
  CMP.freq = { title: 'تردد منخفض ↔ تردد مرتفع (السرعة ثابتة)', lessons: ['L01', 'L02', 'L03'], a: 'تردد منخفض: ٢ هرتز', b: 'تردد مرتفع: ٨ هرتز',
    draw(c, W2, H, t, side) { const f = side ? 8 : 2, v = 4, lam = v / f, sc = 170, amp = 120, y0 = H * .52, sim = t * .35;
      bgGrid(c, W2, H, side ? '#12062a' : '#04172a', side ? '#c084fc' : '#22d3ee');
      c.strokeStyle = 'rgba(255,255,255,.25)'; c.setLineDash([10, 10]); c.beginPath(); c.moveTo(0, y0); c.lineTo(W2, y0); c.stroke(); c.setLineDash([]);
      const col = side ? '#e879f9' : '#22d3ee'; c.shadowColor = col; c.shadowBlur = 24; c.strokeStyle = col; c.lineWidth = 8; c.beginPath();
      for (let x = 0; x <= W2; x += 3) { const y = y0 - amp * Math.sin(2 * Math.PI * (x / (lam * sc) - f * sim)); x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.shadowBlur = 0;
      const ph = ((f * sim) % 1 + 1) % 1; const xs = []; for (let n = 0; n < 40; n++) { const x = (n + .25 + ph) * lam * sc; if (x > 40 && x < W2 - 40) xs.push(x); }
      xs.forEach(x => { c.fillStyle = '#fde047'; c.beginPath(); c.arc(x, y0 - amp, 9, 0, 7); c.fill(); });
      if (xs.length >= 2) { const i = Math.max(0, Math.floor(xs.length / 2) - 1), x1 = xs[i], x2 = xs[i + 1], yy = y0 - amp - 56; c.strokeStyle = '#fde047'; c.lineWidth = 3; c.beginPath(); c.moveTo(x1, yy); c.lineTo(x2, yy); c.moveTo(x1, yy - 12); c.lineTo(x1, yy + 12); c.moveTo(x2, yy - 12); c.lineTo(x2, yy + 12); c.stroke(); txt(c, 'λ = ' + AR(lam) + ' م', (x1 + x2) / 2, yy - 18, 30, '#fef08a'); }
    },
    cards: x => { const f = lerp(2, 8, x), lam = 4 / f; return [['التردد (د)', AR(f.toFixed(1)) + ' هرتز'], ['الطول الموجي (λ = ع ÷ د)', AR(lam.toFixed(2)) + ' م'], ['الزمن الدوري (ز = ١ ÷ د)', AR((1 / f).toFixed(2)) + ' ث'], ['سرعة الموجة (ثابتة في الوسط نفسه)', AR(4) + ' م/ث']]; },
    note: 'في الوسط نفسه تبقى السرعة ثابتة؛ فكلما زاد التردد قصر الطول الموجي (ع = λ × د).' };
  /* (ب) العين السليمة مقابل قصر النظر / طول النظر */
  const eyeDraw = kind => (c, W2, H, t, side) => {
    bgGrid(c, W2, H, '#06121f', '#38bdf8');
    const fx = W2 * .33, cy = H * .5, R0 = 210, stretch = side ? (kind === 'myo' ? 1.18 : .86) : 1, rx = R0 * stretch, ry = R0, cx = fx + rx, back = cx + rx;
    const g = c.createRadialGradient(cx, cy, 30, cx, cy, rx); g.addColorStop(0, 'rgba(226,232,240,.08)'); g.addColorStop(1, 'rgba(148,163,184,.18)'); c.fillStyle = g; c.strokeStyle = 'rgba(226,232,240,.75)'; c.lineWidth = 5;
    c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, 7); c.fill(); c.stroke();
    c.strokeStyle = '#f87171'; c.lineWidth = 9; c.beginPath(); c.ellipse(cx, cy, rx - 6, ry - 6, 0, -1.1, 1.1); c.stroke(); txt(c, 'الشبكية', back - 10, cy - ry - 4, 26, '#fca5a5');
    c.strokeStyle = '#fbbf24'; c.lineWidth = 10; c.beginPath(); c.moveTo(back - 4, cy + 20); c.quadraticCurveTo(back + 60, cy + 40, back + 130, cy + 30); c.stroke(); txt(c, 'العصب البصري', back + 120, cy + 80, 22, '#fde68a');
    c.strokeStyle = 'rgba(186,230,253,.9)'; c.lineWidth = 6; c.beginPath(); c.ellipse(fx + 6, cy, 46, 120, 0, Math.PI * .62, Math.PI * 1.38); c.stroke(); txt(c, 'القرنية', fx - 30, cy - 150, 24, '#bae6fd');
    const lx = fx + 95; c.fillStyle = 'rgba(165,243,252,.35)'; c.strokeStyle = 'rgba(165,243,252,.9)'; c.lineWidth = 3; c.beginPath(); c.ellipse(lx, cy, 28, 92, 0, 0, 7); c.fill(); c.stroke(); txt(c, 'العدسة', lx, cy + 128, 24, '#a5f3fc');
    const fN = R0 * 2 + fx - 8, focus = fN, ret = back - 8, anim = (t * .5) % 1;
    for (let i = -3; i <= 3; i++) { const y = cy + i * 34; c.strokeStyle = 'rgba(253,224,71,.95)'; c.shadowColor = '#fde047'; c.shadowBlur = 12; c.lineWidth = 3.5; c.beginPath(); c.moveTo(40, y); c.lineTo(lx, y);
      const k = (ret - lx) / (focus - lx); c.lineTo(lx + (focus - lx) * k, y + (cy - y) * k); c.stroke(); c.shadowBlur = 0;
      const px2 = 40 + (lx - 40) * anim; c.fillStyle = '#fff'; c.beginPath(); c.arc(px2, y, 4, 0, 7); c.fill(); }
    c.fillStyle = side ? '#f87171' : '#4ade80'; c.beginPath(); c.arc(focus, cy, 13, 0, 7); c.fill();
    if (side) txt(c, kind === 'myo' ? 'تتجمع الأشعة أمام الشبكية' : 'تتجمع الأشعة خلف الشبكية', W2 * .27, H * .1, 32, '#fecaca');
    else txt(c, 'تتجمع الأشعة على الشبكية', W2 * .76, H * .1, 32, '#bbf7d0');
    if (side) { const lx2 = fx - 190, kindC = kind === 'myo'; c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 5; c.beginPath();
      if (kindC) { c.moveTo(lx2 - 26, cy - 110); c.quadraticCurveTo(lx2 - 4, cy, lx2 - 26, cy + 110); c.lineTo(lx2 + 26, cy + 110); c.quadraticCurveTo(lx2 + 4, cy, lx2 + 26, cy - 110); c.closePath(); }
      else { c.moveTo(lx2, cy - 110); c.quadraticCurveTo(lx2 - 40, cy, lx2, cy + 110); c.quadraticCurveTo(lx2 + 40, cy, lx2, cy - 110); }
      c.stroke(); txt(c, kindC ? 'التصحيح: عدسة مقعّرة' : 'التصحيح: عدسة محدّبة', lx2 + 10, cy + 160, 24, '#e2e8f0'); }
  };
  CMP.eye = { title: 'عين سليمة ↔ قصر النظر', lessons: ['L04'], a: 'عين سليمة', b: 'قصر النظر', draw: eyeDraw('myo'),
    cards: x => [['موضع تجمّع الأشعة', x <= .55 ? 'على الشبكية' : 'أمام الشبكية'], ['رؤية الأجسام البعيدة', x <= .55 ? 'واضحة' : 'مشوّشة'], ['شكل كرة العين', x <= .55 ? 'طبيعي' : 'أطول من الطبيعي (غالبًا)'], ['التصحيح', x <= .55 ? 'لا يلزم' : 'عدسة مقعّرة (مفرّقة)']],
    note: 'في قصر النظر تتجمع الأشعة الآتية من الأجسام البعيدة أمام الشبكية، وتصحّحها عدسة مقعّرة.' };
  CMP.eyeh = { title: 'عين سليمة ↔ طول النظر', lessons: ['L04'], a: 'عين سليمة', b: 'طول النظر', draw: eyeDraw('hyp'),
    cards: x => [['موضع تجمّع الأشعة', x <= .55 ? 'على الشبكية' : 'خلف الشبكية'], ['رؤية الأجسام القريبة', x <= .55 ? 'واضحة' : 'مشوّشة'], ['شكل كرة العين', x <= .55 ? 'طبيعي' : 'أقصر من الطبيعي (غالبًا)'], ['التصحيح', x <= .55 ? 'لا يلزم' : 'عدسة محدّبة (مجمّعة)']],
    note: 'في طول النظر تتجمع الأشعة خلف الشبكية، وتصحّحها عدسة محدّبة.' };
  /* (ج) انبساط الذراع مقابل انثنائها: العضلات المتقابلة */
  CMP.muscle = { title: 'ذراع ممدودة ↔ ذراع مثنية (العضلات المتقابلة)', lessons: ['L06', 'L07', 'L08'], a: 'الذراع ممدودة', b: 'الذراع مثنية',
    draw(c, W2, H, t, side) { bgGrid(c, W2, H, '#1a0610', '#fb7185');
      const ang = side ? 50 : 168, sx = W2 * .5, sy = 120, ex = sx, ey = 430, fl = 270, th = (180 - ang) * Math.PI / 180, vx = -Math.sin(th), vy = Math.cos(th), wx = ex + vx * fl, wy = ey + vy * fl;
      const bone = (x1, y1, x2, y2, wd) => { const g = c.createLinearGradient(x1 - wd, y1, x1 + wd, y1); g.addColorStop(0, '#d6cfb8'); g.addColorStop(.5, '#fbf7ea'); g.addColorStop(1, '#cfc6aa'); c.strokeStyle = g; c.lineWidth = wd; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
        c.fillStyle = '#f3ecd6'; [[x1, y1], [x2, y2]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, wd * .78, 0, 7); c.fill(); }); };
      const tendon = (x1, y1, x2, y2) => { c.strokeStyle = '#f1f5f9'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
      // ذات الثلاثة رؤوس: خلف العضد إلى النتوء خلف المرفق
      const tOx = sx + 26, tOy = sy + 40, tIx = ex + 30, tIy = ey + 6; tendon(tOx, tOy, tOx + 4, tOy + 30); tendon(tIx, tIy - 40, tIx, tIy);
      muscle2(c, tOx + 4, tOy + 30, tIx, tIy - 40, side ? 18 : 34, side ? 14 : 22, side ? '#9f1239' : '#e11d48', -1);
      bone(sx, sy, ex, ey, 30); bone(ex, ey, wx, wy, 22);
      // ذات الرأسين: من الكتف أمام العضد إلى الساعد
      const bOx = sx - 24, bOy = sy + 40, ix = ex + vx * 62 - 6, iy = ey + vy * 62; tendon(bOx, bOy, bOx - 2, bOy + 34);
      const mIx = ex + vx * 20 - 26, mIy = ey + vy * 20 - 10; tendon(mIx, mIy, ix, iy);
      muscle2(c, bOx - 2, bOy + 34, mIx, mIy, side ? 50 : 22, side ? 30 : 14, side ? '#f43f5e' : '#be123c', 1);
      
      txt(c, 'العضد', sx + 70, sy - 14, 22, '#e7e5e4'); txt(c, 'المرفق', ex + 96, ey + 46, 22, '#e7e5e4'); txt(c, 'الساعد', (ex + wx) / 2 + vy * 46, (ey + wy) / 2 - vx * 46 + 8, 22, '#e7e5e4');
      if (side) { txt(c, 'ذات الرأسين: منقبضة', W2 * .2, 210, 30, '#fecdd3'); txt(c, '(تقصر وتسمك فتسحب الساعد)', W2 * .2, 250, 22, '#fda4af'); txt(c, 'ذات الثلاثة رؤوس: منبسطة', W2 * .2, 320, 26, '#fda4af'); }
      else { txt(c, 'ذات الثلاثة رؤوس: منقبضة', W2 * .8, 210, 30, '#fecdd3'); txt(c, '(تسحب الساعد فتمدّ الذراع)', W2 * .8, 250, 22, '#fda4af'); txt(c, 'ذات الرأسين: منبسطة', W2 * .8, 320, 26, '#fda4af'); }
    },
    cards: x => [['زاوية مفصل المرفق', AR(Math.round(lerp(165, 48, x))) + '°'], ['العضلة ذات الرأسين', x < .5 ? 'منبسطة' : 'منقبضة'], ['العضلة ذات الثلاثة رؤوس', x < .5 ? 'منقبضة' : 'منبسطة'], ['القاعدة', 'العضلة تسحب ولا تدفع']],
    note: 'العضلات الهيكلية تعمل في أزواج متقابلة: حين تنقبض إحداهما تنبسط الأخرى.' };
  function muscle2(c, x1, y1, x2, y2, thick, off, col, sgn) { const L = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / L * sgn, ny = (x2 - x1) / L * sgn, mx = (x1 + x2) / 2 + nx * off, my = (y1 + y2) / 2 + ny * off;
    const g = c.createLinearGradient(mx - nx * thick, my - ny * thick, mx + nx * thick, my + ny * thick); g.addColorStop(0, '#4c0519'); g.addColorStop(.45, col); g.addColorStop(1, '#881337');
    c.fillStyle = g; c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(mx + nx * thick * 1.7, my + ny * thick * 1.7, x2, y2); c.quadraticCurveTo(mx - nx * thick * .9, my - ny * thick * .9, x1, y1); c.fill();
    c.strokeStyle = 'rgba(255,228,230,.22)'; c.lineWidth = 1.6; for (let k = -.7; k <= 1.5; k += .22) { c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(mx + nx * thick * k, my + ny * thick * k, x2, y2); c.stroke(); }
    }
  function muscleShape(c, x1, y1, x2, y2, bulge, col, sgn) { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, L = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / L * sgn, ny = (x2 - x1) / L * sgn;
    const g = c.createLinearGradient(mx - nx * bulge, my - ny * bulge, mx + nx * bulge, my + ny * bulge); g.addColorStop(0, col); g.addColorStop(1, '#4c0519');
    c.fillStyle = g; c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(mx + nx * bulge * 1.6, my + ny * bulge * 1.6, x2, y2); c.quadraticCurveTo(mx + nx * bulge * .2, my + ny * bulge * .2, x1, y1); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2; for (let k = .2; k < 1; k += .2) { c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(mx + nx * bulge * (1.6 * k), my + ny * bulge * (1.6 * k), x2, y2); c.stroke(); } }
  /* (د) هواء نقي مقابل هواء ملوث */
  const AQI = v => v <= 50 ? 'جيد' : v <= 100 ? 'مقبول' : v <= 150 ? 'غير صحي للفئات الحساسة' : v <= 200 ? 'غير صحي' : 'غير صحي جدًا';
  CMP.air = { title: 'هواء نقي ↔ هواء ملوّث', lessons: ['L13', 'L14', 'L15', 'L16'], a: 'هواء نقي', b: 'ضباب دخاني (هواء ملوّث)',
    draw(c, W2, H, t, side) {
      const g = c.createLinearGradient(0, 0, 0, H); if (side) { g.addColorStop(0, '#57534e'); g.addColorStop(.6, '#a8a29e'); g.addColorStop(1, '#78716c'); } else { g.addColorStop(0, '#0c4a6e'); g.addColorStop(.6, '#38bdf8'); g.addColorStop(1, '#bae6fd'); }
      c.fillStyle = g; c.fillRect(0, 0, W2, H);
      c.fillStyle = side ? 'rgba(251,146,60,.55)' : '#fef9c3'; c.shadowColor = side ? '#fb923c' : '#fde047'; c.shadowBlur = side ? 30 : 60; c.beginPath(); c.arc(W2 * .78, H * .2, 60, 0, 7); c.fill(); c.shadowBlur = 0;
      const base = H * .82; let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
      for (let layerN = 0; layerN < 2; layerN++) { let x = 0; c.fillStyle = layerN ? (side ? '#44403c' : '#0f172a') : (side ? '#78716c' : '#1e3a5f');
        while (x < W2) { const bw = 50 + rnd() * 90, bh = (layerN ? 120 : 200) + rnd() * (layerN ? 160 : 260); c.fillRect(x, base - bh + layerN * 40, bw - 6, bh); if (!side) { c.fillStyle = 'rgba(253,224,71,.45)'; for (let wy = base - bh + layerN * 40 + 14; wy < base; wy += 26) for (let wx = x + 8; wx < x + bw - 14; wx += 16) if (rnd() > .55) c.fillRect(wx, wy, 6, 10); c.fillStyle = layerN ? '#0f172a' : '#1e3a5f'; } x += bw; } }
      c.fillStyle = side ? '#292524' : '#0b1220'; c.fillRect(0, base + 40, W2, H - base);
      if (side) { for (let k = 0; k < 3; k++) { const sx = W2 * (.12 + k * .3); c.fillStyle = '#57534e'; c.fillRect(sx, base - 300, 34, 340);
          for (let p = 0; p < 9; p++) { const r = 30 + p * 16, yy = base - 320 - p * 38 - ((t * 30) % 38), xx = sx + 17 + p * 22 + Math.sin(t + p) * 8; c.fillStyle = `rgba(68,64,60,${.5 - p * .045})`; c.beginPath(); c.arc(xx, yy, r, 0, 7); c.fill(); } }
        const hz = c.createLinearGradient(0, 0, 0, H); hz.addColorStop(0, 'rgba(120,113,108,.15)'); hz.addColorStop(.7, 'rgba(168,162,158,.6)'); hz.addColorStop(1, 'rgba(120,113,108,.3)'); c.fillStyle = hz; c.fillRect(0, 0, W2, H);
        for (let i = 0; i < 180; i++) { const x = (i * 97.3 + t * 18 * (1 + i % 3)) % W2, y = (i * 53.1 + Math.sin(t * .6 + i) * 20) % (H * .85); c.fillStyle = 'rgba(41,37,36,.55)'; c.beginPath(); c.arc(x, y, 1.5 + i % 3, 0, 7); c.fill(); } }
      else { c.fillStyle = 'rgba(255,255,255,.55)'; [[.2, .22], [.45, .14], [.62, .3]].forEach(([a, b], i) => { const x = ((a * W2 + t * 12 * (i + 1)) % (W2 + 300)) - 150, y = b * H; c.beginPath(); c.ellipse(x, y, 110, 30, 0, 0, 7); c.ellipse(x + 60, y - 18, 70, 26, 0, 0, 7); c.fill(); }); }
    },
    cards: x => { const v = Math.round(lerp(28, 185, x)); return [['مؤشر جودة الهواء (مثال توضيحي)', AR(v) + ' — ' + AQI(v)], ['مدى الرؤية', x < .35 ? 'بعيد وواضح' : x < .7 ? 'يتناقص' : 'قصير ومعتم'], ['أبرز الملوّثات', x < .35 ? 'قليلة جدًا' : 'دخان، أكاسيد النيتروجين والكبريت، جسيمات دقيقة'], ['التأثير', x < .35 ? 'آمن للتنفس' : 'يهيّج العينين والجهاز التنفسي']]; },
    note: 'تصنيفات مؤشر جودة الهواء حقيقية، والأرقام المعروضة هنا مثال توضيحي للمقارنة فقط.' };
  /* (هـ) سرعة ثابتة مقابل تسارع */
  CMP.motion = { title: 'سرعة ثابتة ↔ حركة متسارعة', lessons: ['L17', 'L18', 'L19', 'L20'], a: 'سرعة ثابتة ١٠ م/ث', b: 'تسارع ٢٫٥ م/ث² من السكون',
    draw(c, W2, H, t, side) { bgGrid(c, W2, H, side ? '#1c0a02' : '#03140d', side ? '#fb923c' : '#34d399');
      const road = H * .62, sc = 28, x0 = 110, T = 4.6, tt = (t * .9) % (T + 1.2), tm = Math.min(tt, T);
      c.fillStyle = '#1f2937'; c.fillRect(0, road, W2, 90); c.strokeStyle = '#fde047'; c.setLineDash([40, 30]); c.lineWidth = 5; c.beginPath(); c.moveTo(0, road + 45); c.lineTo(W2, road + 45); c.stroke(); c.setLineDash([]);
      const pos = s => side ? .5 * 2.5 * s * s : 10 * s; const col = side ? '#fb923c' : '#34d399';
      for (let s = 0; s <= T; s += 1) { const x = x0 + pos(s) * sc; c.fillStyle = s <= tm ? col : 'rgba(255,255,255,.12)'; c.globalAlpha = s <= tm ? .55 : 1; car(c, x, road - 6, s <= tm ? col : '#334155'); c.globalAlpha = 1;
        txt(c, AR(s) + ' ث', x, road + 130 + (side && s % 2 ? 30 : 0), 24, '#e5e7eb'); c.strokeStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.moveTo(x, road + 96); c.lineTo(x, road + 108); c.stroke(); }
      car(c, x0 + pos(tm) * sc, road - 6, col, true);
      const v = side ? 2.5 * tm : 10, cxT = side ? W2 * .27 : W2 * .73; txt(c, 'ع = ' + AR(v.toFixed(1)) + ' م/ث', cxT, H * .2, 44, col);
      txt(c, side ? 'المسافات بين المواضع تزداد كل ثانية' : 'المسافات بين المواضع متساوية', cxT, H * .3, 28, '#e5e7eb'); },
    cards: x => [['التسارع', AR(lerp(0, 2.5, x).toFixed(1)) + ' م/ث²'], ['التغيّر في السرعة كل ثانية', AR(lerp(0, 2.5, x).toFixed(1)) + ' م/ث'], ['المسافة في كل ثانية', x < .5 ? 'ثابتة' : 'تزداد'], ['القانون', 'ت = (ع٢ − ع١) ÷ ز']],
    note: 'في الحركة المتسارعة تتغير السرعة؛ فتتباعد المواضع المتتالية في الفترات الزمنية المتساوية.' };
  function car(c, x, y, col, main) { c.save(); c.translate(x, y); const s = main ? 1 : .8; c.scale(s, s); c.fillStyle = col; c.beginPath(); c.roundRect ? c.roundRect(-46, -40, 92, 32, 10) : c.rect(-46, -40, 92, 32); c.fill(); c.beginPath(); c.roundRect ? c.roundRect(-26, -62, 46, 26, 8) : c.rect(-26, -62, 46, 26); c.fill(); c.fillStyle = '#0f172a'; c.beginPath(); c.arc(-26, -8, 12, 0, 7); c.arc(28, -8, 12, 0, 7); c.fill(); if (main) { c.shadowColor = col; c.shadowBlur = 25; c.fillStyle = '#fef9c3'; c.fillRect(42, -34, 8, 8); } c.restore(); }
  function bgGrid(c, W2, H, bg, col) { c.fillStyle = bg; c.fillRect(0, 0, W2, H); c.strokeStyle = hexA(col, .09); c.lineWidth = 1; for (let x = 0; x < W2; x += 60) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y < H; y += 60) { c.beginPath(); c.moveTo(0, y); c.lineTo(W2, y); c.stroke(); } const v = c.createRadialGradient(W2 / 2, H / 2, H * .2, W2 / 2, H / 2, W2 * .7); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = v; c.fillRect(0, 0, W2, H); }
  function txt(c, s, x, y, sz, col) { c.font = `800 ${sz}px Alexandria, 'Segoe UI', Tahoma, sans-serif`; c.textAlign = 'center'; c.direction = 'rtl'; c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,.55)'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }
  WOW.presetsFor = id => Object.keys(CMP).filter(k => CMP[k].lessons.includes(id));

  /* يبني مسرح المقارنة داخل عنصر (العرض 1600×800 منطقيًا) */
  WOW.mountCompare = function (host, key, opt = {}) {
    const P = CMP[key]; const Wd = 1600, Ht = opt.h || 760;
    const ca = el('canvas', { width: Wd, height: Ht, class: 'wcs-a' }), cb = el('canvas', { width: Wd, height: Ht, class: 'wcs-b' });
    const knob = el('div', { class: 'wcs-knob', role: 'slider', tabindex: '0', 'aria-label': 'مقبض المقارنة', 'aria-valuemin': '0', 'aria-valuemax': '100' }, el('span', null, '⟷'));
    const lab = el('div', { class: 'wcs-labs' }, el('b', { class: 'b' }, P.b), el('b', { class: 'a' }, P.a));
    const view = el('div', { class: 'wcs-view' }, ca, cb, el('div', { class: 'wcs-line' }), knob, lab);
    const cards = el('div', { class: 'wcs-cards' });
    const wrap = el('div', { class: 'wcs' }, el('div', { class: 'wcs-h' }, el('b', null, '↔️ ' + P.title), opt.picker || null), view, cards, el('p', { class: 'wcs-note' }, '💡 ' + P.note));
    host.append(wrap);
    let x = .5, raf = 0, alive = true, t0 = performance.now();
    const set = v => { x = Math.max(0, Math.min(1, Math.abs(v - .5) < .025 ? .5 : v)); view.style.setProperty('--x', (x * 100) + '%'); knob.setAttribute('aria-valuenow', Math.round(x * 100));
      cards.replaceChildren(...P.cards(x).map(([k, v]) => el('div', { class: 'wcs-card' }, el('small', null, k), el('b', null, v)))); };
    const fromE = e => { const r = view.getBoundingClientRect(); set((e.clientX - r.left) / r.width); };
    let drag = false; view.addEventListener('pointerdown', e => { drag = true; view.setPointerCapture(e.pointerId); fromE(e); }); view.addEventListener('pointermove', e => drag && fromE(e)); view.addEventListener('pointerup', () => drag = false);
    knob.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { set(x - .05); e.preventDefault(); e.stopPropagation(); } if (e.key === 'ArrowRight') { set(x + .05); e.preventDefault(); e.stopPropagation(); } });
    const A = ca.getContext('2d'), B = cb.getContext('2d');
    const frame = () => { if (!alive) return; if (!wrap.isConnected) { alive = false; return; } raf = requestAnimationFrame(frame); const t = (performance.now() - t0) / 1000; A.save(); P.draw(A, Wd, Ht, t, 0); A.restore(); B.save(); P.draw(B, Wd, Ht, t, 1); B.restore(); };
    set(.5); frame();
    return { stop() { alive = false; cancelAnimationFrame(raf); }, set, el: wrap };
  };
  WOW.compare = function (key, id) {
    const keys = id ? WOW.presetsFor(id) : []; const all = Object.keys(CMP); key = key || keys[0] || all[0];
    D.querySelector('.wcs-ov') && D.querySelector('.wcs-ov')._close();
    const box = el('div', { class: 'wcs-box' }), ov = el('div', { class: 'wcs-ov', role: 'dialog', 'aria-label': 'مسرح المقارنة' }, box);
    let m = null;
    const open = k => { m && m.stop(); box.replaceChildren(el('button', { type: 'button', class: 'wcs-x', onclick: () => close(), 'aria-label': 'إغلاق' }, '✕'));
      const pick = el('div', { class: 'wcs-pick' }, (keys.length ? keys.concat(all.filter(z => !keys.includes(z))) : all).map(z => el('button', { type: 'button', class: z === k ? 'on' : '', onclick: () => open(z) }, CMP[z].title.split('↔')[0].trim() + ' ↔')));
      m = WOW.mountCompare(box, k, { picker: pick }); };
    const close = () => { m && m.stop(); ov.remove(); D.removeEventListener('keydown', onK, true); };
    const onK = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    ov._close = close; ov.addEventListener('pointerdown', e => { if (e.target === ov) close(); });
    D.addEventListener('keydown', onK, true); layer().append(ov); open(key);
  };

  /* ======================= الربط بمشغّل الدروس v3 ======================= */
  const V3hook = () => {
    const V3 = W.V3; if (!V3 || !V3.T || V3.T.csplit) return;
    V3.KICK && (V3.KICK.csplit = 'مسرح المقارنة');
    V3.T.csplit = { render(s, ctx) { const host = el('div', { class: 'wcs-slide' }); const id = ctx && ctx.L && ctx.L.meta.id; WOW.mountCompare(host, s.preset || WOW.presetsFor(id)[0] || 'freq', { h: 620 }); return host; } };
  };
  let bgCtl = null;
  function mountBg(root) {
    if (bgCtl) { bgCtl.stop(); bgCtl = null; } D.querySelectorAll('.wow-bg').forEach(c => c.remove());
    if (!store.get('bg', !reduced())) return;
    const st = W.V3.U.st(); if (!st) return;
    const cv = el('canvas', { class: 'wow-bg', 'aria-hidden': 'true' }); const bg = root.querySelector('.v3-bg'); bg ? bg.after(cv) : root.prepend(cv);
    bgCtl = WOW.backdrop(cv, WOW.kindOf(st.L.meta.id));
    const stopIfGone = new MutationObserver(() => { if (!cv.isConnected) { bgCtl && bgCtl.stop(); bgCtl = null; stopIfGone.disconnect(); } }); stopIfGone.observe(D.body, { childList: true, subtree: false });
  }
  D.addEventListener('wow:ok', () => bgCtl && bgCtl.flash());
  function injectDock(root) {
    const dock = root.querySelector('.v3-dock'); if (!dock || dock.dataset.wow) return; dock.dataset.wow = 1;
    const mk = (e, label, fn, title, cls = '') => el('button', { class: 'wow-db ' + cls, type: 'button', title, onclick: fn, html: `<span style="font-size:24px;line-height:1">${e}</span><span class="lb">${label}</span>` });
    const pen = Array.from(dock.children).find(b => /القلم/.test(b.title || ''));
    const live = mk('✍️', 'قلم حيّ', () => WOW.livePen(), 'قلم الفيزياء الحيّ (L): ارسم موجة أو مرآة أو كرة');
    pen ? pen.after(live) : dock.append(live);
    const home = dock.firstElementChild; const ps = mk('🎬', 'الاستقبال', () => WOW.lessonPreshow(), 'شاشة الاستقبال قبل الحصة'); home.after(ps);
    const cmpB = mk('↔️', 'مقارنة', () => { const st = W.V3.U.st(); WOW.compare(null, st && st.L.meta.id); }, 'مسرح المقارنة بالستارة المتوازية');
    live.after(cmpB);
    const bgB = mk('🌌', 'خلفية حيّة', () => { const on = !store.get('bg', !reduced()); store.set('bg', on); bgB.classList.toggle('on', on); mountBg(root); S().toast && S().toast(on ? '🌌 الخلفية الحيّة مفعّلة' : 'الخلفية الحيّة متوقفة'); }, 'تشغيل/إيقاف الخلفية الحيّة', store.get('bg', !reduced()) ? 'on' : '');
    cmpB.after(bgB);
  }
  const onKey = e => { if (!D.getElementById('v3') || (e.target.closest && e.target.closest('input,textarea,select'))) return; if (e.key === 'l' || e.key === 'L' || e.key === 'م') { e.preventDefault(); WOW.livePen(); } };
  D.addEventListener('keydown', onKey);
  const mo = new MutationObserver(() => {
    hookOk(); V3hook();
    const root = D.getElementById('v3'); if (root && !root.dataset.wow) { root.dataset.wow = 1; injectDock(root); mountBg(root); }
    else if (root) injectDock(root);
    const sum = /^#\/(L\d\d)\/summary/.exec(location.hash); if (sum) summaryHook(sum[1]);
  });
  const go = () => { mo.observe(D.body, { childList: true, subtree: true }); hookOk(); V3hook(); };
  if (D.body) go(); else D.addEventListener('DOMContentLoaded', go);

  /* مسرح المقارنة داخل الملخص البصري */
  function summaryHook(id) {
    const keys = WOW.presetsFor(id); if (!keys.length || D.querySelector('.wcs-sum')) return;
    const app = D.getElementById('app') || D.querySelector('main'); if (!app || !app.textContent) return;
    const anchor = app.querySelector('.sum-wrap, .vsum, .summary, .wrap, section') || app.firstElementChild; if (!anchor) return;
    const sec = el('section', { class: 'wcs-sum' }, el('h2', null, '↔️ مسرح المقارنة'), el('p', null, 'اسحب المقبض المضيء للمقارنة بين حالتين، وراقب الأرقام تتغيّر.'));
    const host = el('div'); sec.append(host);
    const tabs = el('div', { class: 'wcs-pick' }); let m = null; const open = k => { m && m.stop(); host.replaceChildren(); tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.k === k)); m = WOW.mountCompare(host, k, { picker: tabs }); };
    keys.forEach(k => tabs.append(el('button', { type: 'button', 'data-k': k, onclick: () => open(k) }, CMP[k].title)));
    (anchor.parentElement || app).append(sec); open(keys[0]);
  }
})();
