/* =====================================================
   pf-motion.js — «لكل درس لعبة»: ألعاب حركية مرتبطة بهدفي كل حصة
   ١٣ نوعاً من اللعب الحركي، ومرحلتان في كل لعبة = هدفا الحصة، فردي أو ٦ مجموعات، للسبورة الذكية والجوال
   المسارات: #/motion  (البوابة)   #/motion/<Lxx>[/<type>]  (اللعبة)
   الأسئلة: من بنك الدرس المؤلَّف (gm/Lxx.js)، ويُقسَم على الهدفين حسب شريحة المفهوم (g1 / g2)
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF, S = W.SCI;
  if (!PF || !S) return;
  const h = (...a) => S.h(...a), rc = (...a) => S.rc(...a), toAr = x => S.toAr(x);
  const G = () => W.GM;
  const LW = 1280, LH = 720;

  /* ---------- أنواع اللعب الحركي ---------- */
  const TYPES = [
    ['run', '🏃', 'جري', 'اركض في المسار الصحيح وعبر بوابة الإجابة الصحيحة.', '#0ea5e9'],
    ['maze', '🧩', 'متاهة', 'تنقّل في المتاهة حتى تصل إلى باب الإجابة الصحيحة.', '#8b5cf6'],
    ['soccer', '⚽', 'كرة قدم', 'سدّد الكرة في زاوية الإجابة الصحيحة وتجاوز الحارس.', '#16a34a'],
    ['basket', '🏀', 'كرة سلة', 'اسحب الكرة وأطلقها في سلة الإجابة الصحيحة.', '#ea580c'],
    ['sling', '🎯', 'مقلاع', 'شدّ المقلاع واقذف الحجر نحو برج الإجابة الصحيحة.', '#b45309'],
    ['jump', '🐸', 'قفز', 'اقفز إلى ورقة النيلوفر التي تحمل الإجابة الصحيحة.', '#059669'],
    ['tug', '🪢', 'شد الحبل', 'كل إجابة صحيحة سريعة تشدّ الحبل نحو فريقك.', '#dc2626'],
    ['snake', '🐍', 'ثعبان', 'وجّه الثعبان ليأكل الإجابة الصحيحة فقط.', '#65a30d'],
    ['slice', '🗡️', 'تقطيع', 'اسحب إصبعك لتقطع الإجابة الصحيحة وهي تطير.', '#e11d48'],
    ['whack', '🔨', 'اضرب بسرعة', 'اضرب الإجابة الصحيحة حين تظهر من الحفرة.', '#a16207'],
    ['fly', '🐝', 'طيران', 'حلّق عبر البوابة التي تحمل الإجابة الصحيحة.', '#ca8a04'],
    ['launch', '🚀', 'إطلاق', 'وجّه الصاروخ وأطلقه نحو هدف الإجابة الصحيحة.', '#2563eb'],
    ['catch', '🧺', 'التقاط', 'حرّك السلة والتقط الإجابة الصحيحة وهي تسقط.', '#0d9488']
  ];
  const T = {}; TYPES.forEach(t => T[t[0]] = { id: t[0], ic: t[1], n: t[2], d: t[3], c: t[4] });
  PF.MOTION = T;
  /* لعبة كل حصة: نوع يناسب موضوعها، وكل الأنواع الثلاثة عشر حاضرة */
  const ASSIGN = { L01: 'run', L02: 'fly', L03: 'basket', L04: 'launch', L05: 'catch', L06: 'tug', L07: 'jump', L08: 'whack', L09: 'maze', L10: 'snake', L11: 'slice', L12: 'soccer', L13: 'sling', L14: 'fly', L15: 'snake', L16: 'catch', L17: 'run', L18: 'soccer', L19: 'launch', L20: 'basket' };
  PF.motionOf = id => ASSIGN[id] || TYPES[(parseInt(String(id).slice(1), 10) || 1) % TYPES.length][0];

  /* أسماء اللعب الحركي في سجلات المتابعة */
  const patchById = () => { const g = G(); if (!g || g.byId.__mv) return; const o = g.byId; g.byId = id => { if (/^mv-/.test(id || '')) { const t = T[id.slice(3)]; return t ? { id, ic: t.ic, name: 'حركي: ' + t.n, tag: 'حركي' } : null; } return o(id); }; g.byId.__mv = 1; };

  /* ---------- الأسئلة: مرحلتان = هدفا الحصة ---------- */
  async function stages(id) {
    const g = G(), B = await g.bank(id), L = await PF.lesson(id);
    const sec = n => ((L.slides || [])[(n || 0) - 1] || {}).section || '';
    const ok = q => q.o && q.o.length >= 3 && q.o.slice(0, 4).every(o => String(o).length <= 46) && q.q.length <= 150;
    let g1 = B.main.filter(q => ok(q) && sec(q.slide) === 'g1'), g2 = B.main.filter(q => ok(q) && sec(q.slide) === 'g2');
    if (g1.length < 4 || g2.length < 4) { const all = B.main.filter(ok); g1 = all.filter((_, i) => i % 2 === 0); g2 = all.filter((_, i) => i % 2 === 1); }
    const prep = arr => PF.shuffle(arr).slice(0, 6).map(q => { const o = PF.shuffle(q.o.slice(0, 3).map((t, k) => ({ t, ok: k === 0, wn: k ? (q.wn || [])[k - 1] : '' }))); return { q: q.q, o, why: q.why || '', key: q.key, c: q.c, slide: q.slide, right: q.o[0], raw: q.o }; });
    const obj = (L.meta || {}).objectives || [];
    return [{ n: 'المرحلة الأولى', obj: obj[0] || 'الهدف الأول', qs: prep(g1) }, { n: 'المرحلة الثانية', obj: obj[1] || 'الهدف الثاني', qs: prep(g2) }];
  }

  /* ---------- أدوات الرسم ---------- */
  const F = 'Alexandria, "Readex Pro", Tahoma, sans-serif';
  const rr = (c, x, y, w, hh, r) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, hh, r); else c.rect(x, y, w, hh); };
  function wrap(c, t, maxW) { const ws = String(t).split(/\s+/), out = []; let cur = ''; ws.forEach(w => { const s = cur ? cur + ' ' + w : w; if (c.measureText(s).width > maxW && cur) { out.push(cur); cur = w; } else cur = s; }); if (cur) out.push(cur); return out; }
  /* لافتة نصية متمركزة عند (x,y) */
  function label(c, x, y, w, hh, text, o = {}) {
    c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot);
    c.shadowColor = 'rgba(0,0,0,.28)'; c.shadowBlur = 14; c.shadowOffsetY = 5;
    rr(c, -w / 2, -hh / 2, w, hh, o.r == null ? 16 : o.r); c.fillStyle = o.bg || '#fff'; c.fill(); c.shadowColor = 'transparent';
    if (o.bd) { c.lineWidth = o.bw || 4; c.strokeStyle = o.bd; c.stroke(); }
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = o.fg || '#0f172a';
    let size = o.size || 30, lines;
    for (; size >= 14; size -= 2) { c.font = `800 ${size}px ${F}`; lines = wrap(c, toAr(text), w - 18); if (lines.length <= (o.max || 2) && lines.length * size * 1.2 <= hh - 8) break; }
    lines.forEach((l, k) => c.fillText(l, 0, (k - (lines.length - 1) / 2) * size * 1.2 + 1));
    c.restore();
  }
  const sky = (c, a, b) => { const g = c.createLinearGradient(0, 0, 0, LH); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, LW, LH); };
  const circle = (c, x, y, r, col) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = col; c.fill(); };
  const PAL = ['#2563eb', '#db2777', '#059669', '#d97706'];
  function Particles() { const P = []; return { burst(x, y, col, n = 24) { for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, s = 120 + Math.random() * 380; P.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 120, l: .7 + Math.random() * .5, col }); } }, step(dt, c) { for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.l -= dt; if (p.l <= 0) { P.splice(i, 1); continue; } p.vy += 700 * dt; p.x += p.vx * dt; p.y += p.vy * dt; c.globalAlpha = Math.min(1, p.l * 1.6); c.fillStyle = p.col; c.fillRect(p.x - 4, p.y - 4, 8, 8); } c.globalAlpha = 1; } }; }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* =====================================================
     الآليات الثلاث عشرة: كل آلية تعرض خيارات السؤال الحالي ككائنات في اللعبة،
     وتستدعي api.pick(i) حين يختار اللاعب خياراً بالحركة
     ===================================================== */
  const MECH = {};
  /* ١) جري: ثلاثة مسارات، والبوابات تقترب من الأفق */
  MECH.run = api => {
    const lanes = [-1, 0, 1]; let lane = 1, px = 0, z = 1, spd = .22, q = null, t = 0;
    const laneX = (l, zz) => LW / 2 + l * (120 + 300 * (1 - zz)), yOf = zz => 250 + (1 - zz) * 380;
    return {
      setQ(it) { q = it; z = 1; spd = .2 + api.idx * .012; },
      key(k) { if (k === 'ArrowLeft') lane = Math.min(2, lane + 1); if (k === 'ArrowRight') lane = Math.max(0, lane - 1); },
      down(x) { lane = x < LW / 3 ? 2 : x > LW * 2 / 3 ? 0 : 1; },
      swipe(dx) { if (dx < 0) lane = Math.min(2, lane + 1); else lane = Math.max(0, lane - 1); },
      update(dt) { t += dt; px += (lanes[2 - lane] - px) * Math.min(1, dt * 12); if (!q) return; z -= spd * dt; if (z <= 0) { q = null; api.pick(lane); } },
      draw(c) {
        sky(c, '#7dd3fc', '#e0f2fe'); c.fillStyle = '#86efac'; c.fillRect(0, 250, LW, LH);
        c.fillStyle = '#334155'; c.beginPath(); c.moveTo(LW / 2 - 200, 250); c.lineTo(LW / 2 + 200, 250); c.lineTo(LW / 2 + 620, LH); c.lineTo(LW / 2 - 620, LH); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 6; c.setLineDash([30, 30]); c.lineDashOffset = -t * 300;
        [-.5, .5].forEach(k => { c.beginPath(); c.moveTo(LW / 2 + k * 133, 250); c.lineTo(LW / 2 + k * 413, LH); c.stroke(); }); c.setLineDash([]);
        if (q) { const sc = .45 + (1 - z) * .75, y = yOf(z) - 40 * sc; q.o.forEach((o, k) => { const l = [1, 0, -1][k]; const x = laneX(l, z); c.fillStyle = 'rgba(15,23,42,.5)'; c.fillRect(x - 4 * sc, y, 8 * sc, 80 * sc); label(c, x, y, 250 * sc, 92 * sc, o.t, { bg: PAL[k], fg: '#fff', size: 28 * sc + 4 }); }); }
        const x = LW / 2 + px * 420, y = 650, b = Math.abs(Math.sin(t * 12)) * 10;
        c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x, y + 40, 40, 12, 0, 0, 7); c.fill();
        c.fillStyle = '#1d4ed8'; rr(c, x - 24, y - 40 - b, 48, 64, 18); c.fill(); circle(c, x, y - 62 - b, 22, '#fcd34d'); c.fillStyle = '#0f172a'; rr(c, x - 22, y + 16 - b, 14, 26, 6); c.fill(); rr(c, x + 8, y + 16 - b + Math.sin(t * 24) * 6, 14, 26, 6); c.fill();
      }
    };
  };
  /* ٢) متاهة: تنقّل حتى باب الإجابة */
  MECH.maze = api => {
    const CW = 13, CH = 6, cs = 76, ox = (LW - CW * cs) / 2, oy = 150; let cells, doors, p, tgt, q;
    const gen = () => { cells = Array.from({ length: CW * CH }, () => ({ w: [1, 1, 1, 1], v: 0 })); const st = [[6, 2]]; cells[2 * CW + 6].v = 1; const dirs = [[0, -1, 0, 2], [1, 0, 1, 3], [0, 1, 2, 0], [-1, 0, 3, 1]];
      while (st.length) { const [x, y] = st[st.length - 1], nb = PF.shuffle(dirs).filter(([dx, dy]) => { const nx = x + dx, ny = y + dy; return nx >= 0 && ny >= 0 && nx < CW && ny < CH && !cells[ny * CW + nx].v; }); if (!nb.length) { st.pop(); continue; } const [dx, dy, a, b] = nb[0]; cells[y * CW + x].w[a] = 0; cells[(y + dy) * CW + x + dx].w[b] = 0; cells[(y + dy) * CW + x + dx].v = 1; st.push([x + dx, y + dy]); }
      PF.shuffle(cells.map((c, i) => i)).slice(0, 14).forEach(i => { const x = i % CW, y = Math.floor(i / CW); if (x < CW - 1) { cells[i].w[1] = 0; cells[i + 1].w[3] = 0; } });
      doors = [[0, 0], [CW - 1, 0], [0, CH - 1], [CW - 1, CH - 1]].slice(0, 3).map(([x, y], k) => ({ x, y, k }));
    };
    const open = (x, y, d) => !cells[y * CW + x].w[d];
    return {
      setQ(it) { q = it; gen(); doors = PF.shuffle([[0, 0], [CW - 1, 0], [0, CH - 1], [CW - 1, CH - 1]]).slice(0, 3).map(([x, y], k) => ({ x, y, k })); p = { x: 6, y: 2, fx: 6, fy: 2 }; tgt = null; },
      key(k) { const m = { ArrowUp: [0, -1, 0], ArrowRight: [1, 0, 1], ArrowDown: [0, 1, 2], ArrowLeft: [-1, 0, 3] }[k]; if (m) this.go(m); },
      go(m) { if (!q || tgt) return; if (open(p.x, p.y, m[2])) { p.x += m[0]; p.y += m[1]; const d = doors.find(d => d.x === p.x && d.y === p.y); if (d) { tgt = d; setTimeout(() => { const k = d.k; q = null; api.pick(k); }, 250); } api.sfx('step'); } },
      dpad: true,
      swipe(dx, dy) { const m = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? [1, 0, 1] : [-1, 0, 3]) : (dy > 0 ? [0, 1, 2] : [0, -1, 0]); this.go(m); },
      update(dt) { if (!p) return; p.fx += (p.x - p.fx) * Math.min(1, dt * 16); p.fy += (p.y - p.fy) * Math.min(1, dt * 16); },
      draw(c) {
        sky(c, '#1e1b4b', '#312e81'); if (!cells) return;
        c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(ox, oy, CW * cs, CH * cs);
        c.strokeStyle = '#c4b5fd'; c.lineWidth = 6; c.lineCap = 'round';
        cells.forEach((cl, i) => { const x = ox + (i % CW) * cs, y = oy + Math.floor(i / CW) * cs; c.beginPath(); if (cl.w[0]) { c.moveTo(x, y); c.lineTo(x + cs, y); } if (cl.w[1]) { c.moveTo(x + cs, y); c.lineTo(x + cs, y + cs); } if (cl.w[2]) { c.moveTo(x, y + cs); c.lineTo(x + cs, y + cs); } if (cl.w[3]) { c.moveTo(x, y); c.lineTo(x, y + cs); } c.stroke(); });
        doors && q && doors.forEach(d => { const x = ox + d.x * cs + cs / 2, y = oy + d.y * cs + cs / 2; c.fillStyle = PAL[d.k]; rr(c, x - cs / 2 + 6, y - cs / 2 + 6, cs - 12, cs - 12, 10); c.fill(); label(c, clamp(x, 180, LW - 180), d.y === 0 ? y - cs / 2 - 46 : y + cs / 2 + 46, 330, 70, q.o[d.k].t, { bg: PAL[d.k], fg: '#fff', size: 24 }); });
        if (p) { const x = ox + p.fx * cs + cs / 2, y = oy + p.fy * cs + cs / 2; circle(c, x, y, cs * .3, '#fde047'); circle(c, x - 7, y - 5, 4, '#1e1b4b'); circle(c, x + 7, y - 5, 4, '#1e1b4b'); }
      }
    };
  };
  /* ٣) كرة قدم: سدّد في زاوية الإجابة وتجاوز الحارس */
  MECH.soccer = api => {
    let q, ball, kx = LW / 2, kd = 1, aim = null, t = 0;
    const goal = { x: 290, y: 150, w: 700, h: 230 }, zx = k => goal.x + goal.w * (k + .5) / 3;
    return {
      setQ(it) { q = it; ball = { x: LW / 2, y: 610, vx: 0, vy: 0, fly: false }; },
      down(x, y) { if (ball && !ball.fly) aim = { x, y }; },
      move(x, y) { if (aim) { aim.x = x; aim.y = y; } },
      up(x, y) { if (!aim || !ball || ball.fly) return; aim = null; const tx = clamp(x, goal.x + 20, goal.x + goal.w - 20), ty = goal.y + goal.h * .55, d = Math.hypot(tx - ball.x, ty - ball.y); ball.vx = (tx - ball.x) / d * 1100; ball.vy = (ty - ball.y) / d * 1100; ball.fly = true; ball.tx = tx; api.sfx('kick'); },
      key(k) { if (k === ' ' || k === 'Enter') this.up(zx(1), 0); },
      update(dt) { t += dt; kx += kd * (180 + api.idx * 15) * dt; if (kx > goal.x + goal.w - 70) kd = -1; if (kx < goal.x + 70) kd = 1;
        if (ball && ball.fly) { ball.x += ball.vx * dt; ball.y += ball.vy * dt; if (ball.y <= goal.y + goal.h * .6) { ball.fly = false; if (Math.abs(ball.x - kx) < 70) { api.toast('صدّها الحارس! سدّد مرة أخرى'); api.sfx('bad'); ball = { x: LW / 2, y: 610, fly: false }; } else { const k = clamp(Math.floor((ball.x - goal.x) / goal.w * 3), 0, 2); const qq = q; q = null; ball = null; qq && api.pick(k); } } } },
      draw(c) {
        sky(c, '#38bdf8', '#bae6fd'); const g = c.createLinearGradient(0, 300, 0, LH); g.addColorStop(0, '#15803d'); g.addColorStop(1, '#22c55e'); c.fillStyle = g; c.fillRect(0, 300, LW, LH);
        for (let k = 0; k < 8; k++) { c.fillStyle = k % 2 ? 'rgba(255,255,255,.05)' : 'transparent'; c.fillRect(0, 300 + k * 52, LW, 52); }
        if (q) [0, 1, 2].forEach(k => { c.fillStyle = PAL[k] + '55'; c.fillRect(goal.x + goal.w * k / 3, goal.y, goal.w / 3, goal.h); label(c, zx(k), goal.y - 52, 220, 78, q.o[k].t, { bg: PAL[k], fg: '#fff', size: 24 }); });
        c.strokeStyle = '#fff'; c.lineWidth = 10; c.strokeRect(goal.x, goal.y, goal.w, goal.h);
        c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; for (let x = goal.x; x < goal.x + goal.w; x += 28) { c.beginPath(); c.moveTo(x, goal.y); c.lineTo(x, goal.y + goal.h); c.stroke(); }
        c.fillStyle = '#f97316'; rr(c, kx - 45, goal.y + goal.h - 120, 90, 110, 24); c.fill(); circle(c, kx, goal.y + goal.h - 140, 26, '#fcd34d'); c.fillStyle = '#fff'; rr(c, kx - 80, goal.y + goal.h - 110, 34, 22, 10); c.fill(); rr(c, kx + 46, goal.y + goal.h - 110, 34, 22, 10); c.fill();
        if (ball) { if (aim && !ball.fly) { c.strokeStyle = '#fde047'; c.lineWidth = 6; c.setLineDash([14, 12]); c.beginPath(); c.moveTo(ball.x, ball.y); c.lineTo(aim.x, Math.min(aim.y, ball.y - 40)); c.stroke(); c.setLineDash([]); } const r = ball.fly ? 26 - (610 - ball.y) / 40 : 26; circle(c, ball.x, ball.y, Math.max(12, r), '#fff'); c.strokeStyle = '#111'; c.lineWidth = 3; c.stroke(); circle(c, ball.x, ball.y, Math.max(5, r * .35), '#111'); }
        if (!ball || !ball.fly) { c.fillStyle = 'rgba(15,23,42,.6)'; c.font = `700 22px ${F}`; c.textAlign = 'center'; c.direction = 'rtl'; c.fillText('اسحب من الكرة نحو الزاوية ثم أفلت', LW / 2, 690); }
      }
    };
  };
  /* أداة مقذوفات مشتركة لكرة السلة والمقلاع */
  const projectile = (api, opt) => {
    let q, ball, drag = null, tries = 0; const g = 980, base = opt.base;
    const targets = () => opt.targets(q);
    return {
      setQ(it) { q = it; ball = { x: base.x, y: base.y, fly: false }; tries = 0; },
      down(x, y) { if (ball && !ball.fly && Math.hypot(x - base.x, y - base.y) < 180) drag = { x, y }; },
      move(x, y) { if (drag) { drag.x = x; drag.y = y; } },
      up() { if (!drag || !ball) return; const dx = base.x - drag.x, dy = base.y - drag.y; drag = null; if (Math.hypot(dx, dy) < 20) return; ball.vx = dx * 6.2; ball.vy = dy * 6.2; ball.fly = true; tries++; api.sfx('kick'); },
      key(k) { if (k === ' ') { drag = { x: base.x - 110, y: base.y + 90 }; this.up(); } },
      update(dt) {
        if (!ball || !ball.fly) return; ball.vy += g * dt; ball.x += ball.vx * dt; ball.y += ball.vy * dt;
        const hit = targets().findIndex(tg => opt.hit(tg, ball)); if (hit >= 0) { const qq = q; q = null; ball = null; qq && api.pick(targets.idx ? targets.idx[hit] : hit); return; }
        if (ball.y > LH + 40 || ball.x > LW + 40 || ball.x < -40) { api.sfx('bad'); api.toast(tries >= 3 ? 'تلميح: اسحب أبعد للخلف لقوة أكبر' : 'لم تصب! حاول مرة أخرى'); ball = { x: base.x, y: base.y, fly: false }; }
      },
      draw(c) {
        opt.bg(c);
        if (q) targets().forEach((tg, k) => opt.drawT(c, tg, k, q.o[k].t));
        if (drag && ball) { const vx = (base.x - drag.x) * 6.2, vy = (base.y - drag.y) * 6.2; c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 1; i < 16; i++) { const tt = i * .06; circle(c, base.x + vx * tt, base.y + vy * tt + .5 * g * tt * tt, 6 - i * .25, 'rgba(255,255,255,.85)'); } opt.drawBall(c, drag.x, drag.y, true); }
        else if (ball) opt.drawBall(c, ball.x, ball.y, false);
        opt.fg && opt.fg(c, drag);
      }
    };
  };
  /* ٤) كرة سلة */
  MECH.basket = api => projectile(api, {
    base: { x: 230, y: 560 },
    targets: () => [{ x: 760, y: 300 }, { x: 960, y: 220 }, { x: 1140, y: 360 }],
    hit: (t, b) => b.vy > 0 && Math.abs(b.x - t.x) < 52 && Math.abs(b.y - t.y) < 22,
    bg: c => { sky(c, '#1e293b', '#334155'); c.fillStyle = '#c2410c'; c.fillRect(0, 620, LW, 100); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 4; c.beginPath(); c.arc(230, 720, 200, Math.PI, 0); c.stroke(); },
    drawT: (c, t, k, txt) => { c.fillStyle = '#e2e8f0'; c.fillRect(t.x + 60, t.y - 110, 12, LH); rr(c, t.x - 70, t.y - 130, 140, 100, 8); c.fillStyle = '#f8fafc'; c.fill(); c.strokeStyle = '#ef4444'; c.lineWidth = 5; c.strokeRect(t.x - 30, t.y - 100, 60, 50); c.strokeStyle = '#f97316'; c.lineWidth = 8; c.beginPath(); c.ellipse(t.x, t.y, 55, 12, 0, 0, 7); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(t.x + i * 12, t.y + 4); c.lineTo(t.x + i * 8, t.y + 60); c.stroke(); } label(c, t.x, t.y - 180, 250, 76, txt, { bg: PAL[k], fg: '#fff', size: 24 }); },
    drawBall: (c, x, y) => { circle(c, x, y, 24, '#ea580c'); c.strokeStyle = '#431407'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 24, 0, 7); c.moveTo(x - 24, y); c.lineTo(x + 24, y); c.moveTo(x, y - 24); c.lineTo(x, y + 24); c.stroke(); },
    fg: (c, drag) => { if (!drag) { c.fillStyle = 'rgba(255,255,255,.8)'; c.font = `700 22px ${F}`; c.textAlign = 'center'; c.direction = 'rtl'; c.fillText('اسحب الكرة للخلف ثم أفلت', 230, 690); } }
  });
  /* ٥) مقلاع */
  MECH.sling = api => {
    const P = projectile(api, {
      base: { x: 220, y: 500 },
      targets: () => [{ x: 760, h: 4 }, { x: 950, h: 6 }, { x: 1140, h: 3 }],
      hit: (t, b) => { const top = 620 - t.h * 46; return b.x > t.x - 46 && b.x < t.x + 46 && b.y > top - 10; },
      bg: c => { sky(c, '#fb923c', '#fde68a'); c.fillStyle = '#92400e'; c.beginPath(); c.moveTo(380, 620); c.lineTo(560, 260); c.lineTo(620, 250); c.lineTo(800, 620); c.fill(); c.fillStyle = '#ef4444'; c.beginPath(); c.moveTo(560, 262); c.lineTo(590, 230); c.lineTo(620, 252); c.fill(); c.fillStyle = '#65a30d'; c.fillRect(0, 620, LW, 100); },
      drawT: (c, t, k, txt) => { for (let i = 0; i < t.h; i++) { c.fillStyle = i % 2 ? '#f59e0b' : '#fbbf24'; rr(c, t.x - 44, 620 - (i + 1) * 46, 88, 44, 6); c.fill(); c.strokeStyle = '#92400e'; c.lineWidth = 2; c.stroke(); } label(c, t.x, 620 - t.h * 46 - 52, 230, 76, txt, { bg: PAL[k], fg: '#fff', size: 23 }); },
      drawBall: (c, x, y) => { circle(c, x, y, 18, '#57534e'); circle(c, x - 5, y - 5, 6, '#a8a29e'); },
      fg: (c, drag) => { c.strokeStyle = '#78350f'; c.lineWidth = 16; c.beginPath(); c.moveTo(220, 640); c.lineTo(220, 540); c.moveTo(220, 540); c.lineTo(190, 490); c.moveTo(220, 540); c.lineTo(250, 490); c.stroke(); if (drag) { c.strokeStyle = '#1c1917'; c.lineWidth = 5; c.beginPath(); c.moveTo(190, 490); c.lineTo(drag.x, drag.y); c.lineTo(250, 490); c.stroke(); } }
    });
    return P;
  };
  /* ٦) قفز: الضفدع ينتقل إلى ورقة الإجابة */
  MECH.jump = api => {
    let q, pads = [], frog, t = 0;
    return {
      setQ(it) { q = it; pads = [0, 1, 2].map(k => ({ k, x: 250 + k * 390 + Math.random() * 60, y: 330 + (k % 2) * 60, v: (k % 2 ? -1 : 1) * (50 + api.idx * 6) })); frog = { x: LW / 2, y: 620, jump: null }; },
      down(x, y) { if (!q || frog.jump) return; const p = pads.find(p => Math.hypot(x - p.x, (y - p.y) * 1.6) < 150); if (p) { frog.jump = { p, t: 0, x0: frog.x, y0: frog.y }; api.sfx('jump'); } },
      key(k) { const i = { '1': 0, '2': 1, '3': 2 }[k]; if (i != null && pads[i]) this.down(pads[i].x, pads[i].y); },
      update(dt) { t += dt; pads.forEach(p => { p.x += p.v * dt; if (p.x < 160 || p.x > LW - 160) p.v *= -1; });
        if (frog && frog.jump) { const j = frog.jump; j.t += dt * 1.8; const k = Math.min(1, j.t); frog.x = j.x0 + (j.p.x - j.x0) * k; frog.y = j.y0 + (j.p.y - j.y0) * k - Math.sin(k * Math.PI) * 160; if (k >= 1) { const kk = j.p.k; frog.jump = null; q = null; api.pick(kk); } } },
      draw(c) {
        sky(c, '#7dd3fc', '#bae6fd'); const g = c.createLinearGradient(0, 200, 0, LH); g.addColorStop(0, '#0369a1'); g.addColorStop(1, '#0ea5e9'); c.fillStyle = g; c.fillRect(0, 200, LW, 400);
        c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 3; for (let k = 0; k < 8; k++) { c.beginPath(); for (let x = 0; x <= LW; x += 20) { const y = 230 + k * 48 + Math.sin(x / 60 + t * 2 + k) * 5; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
        c.fillStyle = '#4d7c0f'; c.fillRect(0, 590, LW, 130); [80, 1180].forEach(x => { c.fillStyle = '#365314'; for (let i = 0; i < 5; i++) c.fillRect(x + i * 14, 470 + i * 6, 6, 130); });
        if (q) pads.forEach(p => { c.fillStyle = '#16a34a'; c.beginPath(); c.ellipse(p.x, p.y, 120, 46, 0, .3, Math.PI * 2 - .1); c.lineTo(p.x, p.y); c.fill(); c.strokeStyle = '#14532d'; c.lineWidth = 3; c.stroke(); label(c, p.x, p.y - 80, 250, 74, q.o[p.k].t, { bg: PAL[p.k], fg: '#fff', size: 23 }); });
        if (frog) { const x = frog.x, y = frog.y; c.fillStyle = '#22c55e'; c.beginPath(); c.ellipse(x, y, 46, 34, 0, 0, 7); c.fill(); circle(c, x - 20, y - 30, 14, '#22c55e'); circle(c, x + 20, y - 30, 14, '#22c55e'); circle(c, x - 20, y - 32, 7, '#fff'); circle(c, x + 20, y - 32, 7, '#fff'); circle(c, x - 19, y - 32, 3.5, '#111'); circle(c, x + 21, y - 32, 3.5, '#111'); c.strokeStyle = '#14532d'; c.lineWidth = 3; c.beginPath(); c.arc(x, y - 8, 16, .2, Math.PI - .2); c.stroke(); }
        if (q && !frog.jump) { c.fillStyle = 'rgba(255,255,255,.9)'; c.font = `700 22px ${F}`; c.textAlign = 'center'; c.direction = 'rtl'; c.fillText('اضغط على ورقة الإجابة الصحيحة ليقفز الضفدع', LW / 2, 700); }
      }
    };
  };
  /* ٧) شد الحبل */
  MECH.tug = api => {
    let q, pos = 0, t = 0, btns = [], pull = 0;
    return {
      setQ(it) { q = it; pos = 0; btns = [0, 1, 2].map(k => ({ k, x: 260 + k * 380, y: 610, w: 340, h: 110 })); },
      down(x, y) { if (!q) return; const b = btns.find(b => Math.abs(x - b.x) < b.w / 2 && Math.abs(y - b.y) < b.h / 2); if (b) { const qq = q, ok = qq.o[b.k].ok; pull = ok ? 1 : -1; q = null; setTimeout(() => api.pick(b.k), 380); } },
      key(k) { const i = { '1': 0, '2': 1, '3': 2 }[k]; if (i != null) this.down(btns[i].x, btns[i].y); },
      update(dt) { t += dt; if (q) pos -= dt * (6 + api.idx); pos += pull * dt * 300; pull *= Math.pow(.02, dt); pos = clamp(pos, -220, 220); },
      draw(c) {
        sky(c, '#fde68a', '#fef3c7'); c.fillStyle = '#a16207'; c.fillRect(0, 430, LW, 70); c.fillStyle = '#ef4444'; c.fillRect(LW / 2 - 4, 330, 8, 170);
        const mid = LW / 2 + pos; c.strokeStyle = '#78350f'; c.lineWidth = 12; c.beginPath(); c.moveTo(140, 390); c.lineTo(LW - 140, 390); c.stroke();
        c.fillStyle = '#dc2626'; c.fillRect(mid - 10, 370, 20, 44);
        const man = (x, col, f) => { for (let i = 0; i < 3; i++) { const xx = x + f * i * 70; c.fillStyle = col; rr(c, xx - 20, 360, 40, 70, 14); c.fill(); circle(c, xx, 340, 18, '#fcd34d'); } };
        man(mid + 140, '#2563eb', 1); man(mid - 140, '#64748b', -1);
        c.font = `800 26px ${F}`; c.textAlign = 'center'; c.direction = 'rtl'; c.fillStyle = '#1e3a8a'; c.fillText(api.team(), Math.min(LW - 160, mid + 280), 300); c.fillStyle = '#334155'; c.fillText('الخصم', Math.max(160, mid - 280), 300);
        if (q) btns.forEach(b => label(c, b.x, b.y, b.w, b.h, q.o[b.k].t, { bg: PAL[b.k], fg: '#fff', size: 28 }));
      }
    };
  };
  /* ٨) ثعبان */
  MECH.snake = api => {
    const C = 24, R = 11, cs = 50, ox = (LW - C * cs) / 2, oy = 150; let q, sn, dir, nd, acc, food;
    return {
      dpad: true,
      setQ(it) { q = it; if (!sn) sn = [[12, 6], [11, 6], [10, 6]]; dir = [1, 0]; nd = dir; acc = 0; const used = new Set(sn.map(p => p.join())); food = [0, 1, 2].map(k => { let p; do { p = [2 + Math.floor(Math.random() * (C - 4)), 1 + Math.floor(Math.random() * (R - 2))]; } while (used.has(p.join()) || Math.abs(p[0] - sn[0][0]) + Math.abs(p[1] - sn[0][1]) < 5); used.add(p.join()); return { k, p }; }); },
      key(k) { const m = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[k]; if (m && (m[0] !== -dir[0] || m[1] !== -dir[1])) nd = m; },
      go(m) { this.key({ '0': 'ArrowUp', '1': 'ArrowRight', '2': 'ArrowDown', '3': 'ArrowLeft' }[m[2]]); },
      swipe(dx, dy) { this.key(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'ArrowRight' : 'ArrowLeft') : (dy > 0 ? 'ArrowDown' : 'ArrowUp')); },
      update(dt) { if (!q) return; acc += dt; const step = .17 - Math.min(.06, api.idx * .006); if (acc < step) return; acc = 0; dir = nd; const hd = [(sn[0][0] + dir[0] + C) % C, (sn[0][1] + dir[1] + R) % R]; sn.unshift(hd); const f = food.find(f => f.p[0] === hd[0] && f.p[1] === hd[1]); if (f) { const qq = q; q = null; if (!qq.o[f.k].ok) sn.pop(); api.pick(f.k); } else sn.pop(); },
      draw(c) {
        sky(c, '#14532d', '#166534'); for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) { c.fillStyle = (x + y) % 2 ? '#4ade80' : '#22c55e'; c.fillRect(ox + x * cs, oy + y * cs, cs, cs); }
        if (q) food.forEach(f => { const x = ox + f.p[0] * cs + cs / 2, y = oy + f.p[1] * cs + cs / 2; circle(c, x, y, 18, PAL[f.k]); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); label(c, clamp(x, 130, LW - 130), f.p[1] < 2 ? y + 58 : y - 52, 230, 66, q.o[f.k].t, { bg: PAL[f.k], fg: '#fff', size: 21 }); });
        sn && sn.forEach((p, i) => { c.fillStyle = i ? '#1e3a8a' : '#1d4ed8'; rr(c, ox + p[0] * cs + 3, oy + p[1] * cs + 3, cs - 6, cs - 6, 12); c.fill(); if (!i) { circle(c, ox + p[0] * cs + cs / 2 - 8, oy + p[1] * cs + 18, 5, '#fff'); circle(c, ox + p[0] * cs + cs / 2 + 8, oy + p[1] * cs + 18, 5, '#fff'); } });
      }
    };
  };
  /* ٩) تقطيع */
  MECH.slice = api => {
    let q, items = [], trail = [], down = false, cut = null;
    const toss = () => { items = PF.shuffle([0, 1, 2]).map((k, i) => ({ k, x: 260 + i * 380 + (Math.random() - .5) * 80, y: LH + 60, vx: (Math.random() - .5) * 120, vy: -(820 + Math.random() * 120) - i * 30, r: 0, vr: (Math.random() - .5) * 2, delay: i * .45 })); };
    return {
      setQ(it) { q = it; toss(); cut = null; },
      down(x, y) { down = true; trail = [{ x, y, t: 0 }]; },
      move(x, y) { if (!down) return; trail.push({ x, y, t: 0 }); if (!q) return; const a = trail[trail.length - 2]; if (!a) return; items.forEach(it => { if (it.delay > 0 || it.dead) return; const d = distSeg(it.x, it.y, a.x, a.y, x, y); if (d < 90) { it.dead = true; cut = { x: it.x, y: it.y, k: it.k, t: 0 }; const qq = q; q = null; api.sfx('slice'); setTimeout(() => api.pick(it.k), 300); } }); },
      up() { down = false; },
      key(k) { const i = { '1': 0, '2': 1, '3': 2 }[k]; if (i != null && q) { const it = items.find(x => x.k === i); if (it) { it.dead = true; q = null; api.pick(i); } } },
      update(dt) { items.forEach(it => { if (it.delay > 0) { it.delay -= dt; return; } it.vy += 700 * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.r += it.vr * dt; }); if (q && items.every(it => it.dead || (it.delay <= 0 && it.y > LH + 80 && it.vy > 0))) toss(); trail.forEach(p => p.t += dt); trail = trail.filter(p => p.t < .18); if (cut) cut.t += dt; },
      draw(c) {
        const g = c.createRadialGradient(LW / 2, LH / 2, 100, LW / 2, LH / 2, 800); g.addColorStop(0, '#78350f'); g.addColorStop(1, '#1c0a00'); c.fillStyle = g; c.fillRect(0, 0, LW, LH);
        c.strokeStyle = 'rgba(255,255,255,.05)'; c.lineWidth = 2; for (let x = 0; x < LW; x += 80) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, LH); c.stroke(); }
        if (q) items.forEach(it => { if (it.dead || it.delay > 0) return; c.save(); c.translate(it.x, it.y); c.rotate(it.r * .2); circle(c, 0, 0, 62, PAL[it.k]); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 4; c.stroke(); circle(c, -18, -20, 14, 'rgba(255,255,255,.35)'); c.restore(); label(c, it.x, it.y + 2, 240, 70, q.o[it.k].t, { bg: 'rgba(15,23,42,.82)', fg: '#fff', size: 22 }); });
        if (cut && cut.t < .5) { const k = cut.t * 400; c.globalAlpha = 1 - cut.t * 2; circle(c, cut.x - k, cut.y + k * .4, 50, PAL[cut.k]); circle(c, cut.x + k, cut.y + k * .4, 50, PAL[cut.k]); c.globalAlpha = 1; }
        if (trail.length > 1) { c.strokeStyle = '#fef9c3'; c.lineCap = 'round'; c.lineWidth = 10; c.beginPath(); trail.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.stroke(); }
        c.fillStyle = 'rgba(255,255,255,.7)'; c.font = `700 22px ${F}`; c.textAlign = 'center'; c.direction = 'rtl'; c.fillText('اسحب بسرعة عبر الإجابة الصحيحة لتقطعها', LW / 2, 700);
      }
    };
  };
  const distSeg = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1; let t = ((px - ax) * dx + (py - ay) * dy) / l; t = clamp(t, 0, 1); return Math.hypot(px - ax - t * dx, py - ay - t * dy); };
  /* ١٠) اضرب بسرعة */
  MECH.whack = api => {
    const holes = [[290, 330], [640, 330], [990, 330], [290, 560], [640, 560], [990, 560]]; let q, up = [], tm = 0, hit = null;
    const shuffleUp = () => { const hs = PF.shuffle(holes.map((_, i) => i)).slice(0, 3); up = [0, 1, 2].map((k, i) => ({ k, hi: hs[i], a: 0 })); tm = Math.max(1.4, 2.6 - api.idx * .08); };
    return {
      setQ(it) { q = it; shuffleUp(); hit = null; },
      down(x, y) { if (!q) return; const m = up.find(m => { const [hx, hy] = holes[m.hi]; return Math.abs(x - hx) < 140 && y > hy - 170 && y < hy + 40 && m.a > .5; }); if (m) { hit = { hi: m.hi, t: 0 }; const qq = q; q = null; api.sfx('hit'); setTimeout(() => api.pick(m.k), 250); } },
      key(k) { const i = { '1': 0, '2': 1, '3': 2 }[k]; if (i != null) { const m = up.find(m => m.k === i); if (m) { const [hx, hy] = holes[m.hi]; this.down(hx, hy - 60); } } },
      update(dt) { if (!q) return; tm -= dt; up.forEach(m => m.a = clamp(m.a + dt * 4 * (tm > .3 ? 1 : -1), 0, 1)); if (tm <= 0) shuffleUp(); if (hit) hit.t += dt; },
      draw(c) {
        sky(c, '#a3e635', '#65a30d');
        holes.forEach(([x, y], i) => { c.fillStyle = '#3f2a14'; c.beginPath(); c.ellipse(x, y, 130, 36, 0, 0, 7); c.fill(); const m = up.find(m => m.hi === i); if (m && q) { const yy = y - 90 * m.a; c.save(); c.beginPath(); c.rect(x - 140, y - 260, 280, 260); c.clip(); c.fillStyle = '#92400e'; rr(c, x - 60, yy - 70, 120, 140, 50); c.fill(); circle(c, x - 22, yy - 30, 9, '#fff'); circle(c, x + 22, yy - 30, 9, '#fff'); circle(c, x - 22, yy - 30, 4, '#111'); circle(c, x + 22, yy - 30, 4, '#111'); circle(c, x, yy - 8, 10, '#fda4af'); c.restore(); if (m.a > .3) label(c, x, yy - 120, 260, 70, q.o[m.k].t, { bg: PAL[m.k], fg: '#fff', size: 22 }); } c.fillStyle = '#4d7c0f'; c.beginPath(); c.ellipse(x, y + 6, 140, 30, 0, 0, Math.PI); c.fill(); });
      }
    };
  };
  /* ١١) طيران */
  MECH.fly = api => {
    let q, b, gx, t = 0;
    return {
      setQ(it) { q = it; b = b || { y: 360, v: 0 }; gx = LW + 120; },
      down() { if (b) { b.v = -420; api.sfx('flap'); } },
      key(k) { if (k === ' ' || k === 'ArrowUp') this.down(); },
      update(dt) { t += dt; if (!b) return; b.v += 1100 * dt; b.y = clamp(b.y + b.v * dt, 140, 680); if (b.y >= 680) b.v = 0; if (!q) return; gx -= (230 + api.idx * 10) * dt; if (gx < 300 && gx > 240) { const seg = clamp(Math.floor((b.y - 130) / (560 / 3)), 0, 2); const qq = q; q = null; api.pick(seg); } },
      draw(c) {
        sky(c, '#38bdf8', '#e0f2fe'); for (let k = 0; k < 4; k++) { const x = ((k * 400 - t * 60) % (LW + 300)) + LW + 300; const xx = x % (LW + 300) - 150; c.fillStyle = 'rgba(255,255,255,.85)'; circle(c, xx, 180 + k * 40, 40, '#fff'); circle(c, xx + 40, 170 + k * 40, 50, '#fff'); circle(c, xx + 90, 185 + k * 40, 36, '#fff'); }
        c.fillStyle = '#84cc16'; c.fillRect(0, 690, LW, 30);
        if (q) [0, 1, 2].forEach(k => { const y0 = 130 + k * 560 / 3; c.fillStyle = PAL[k] + '33'; c.fillRect(gx - 30, y0 + 6, 60, 560 / 3 - 12); c.fillStyle = '#475569'; c.fillRect(gx - 34, y0 - 6, 68, 12); label(c, gx + 160, y0 + 560 / 6, 250, 76, q.o[k].t, { bg: PAL[k], fg: '#fff', size: 23 }); });
        if (q) { c.fillStyle = '#475569'; c.fillRect(gx - 34, 684, 68, 12); }
        if (b) { const x = 270, y = b.y, w = Math.sin(t * 30) * 12; c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(x - 6, y - 26 - w, 24, 12, -.6, 0, 7); c.fill(); c.beginPath(); c.ellipse(x + 12, y - 26 + w, 24, 12, .6, 0, 7); c.fill(); c.fillStyle = '#facc15'; c.beginPath(); c.ellipse(x, y, 38, 26, 0, 0, 7); c.fill(); c.fillStyle = '#111'; c.fillRect(x - 12, y - 26, 8, 52); c.fillRect(x + 6, y - 26, 8, 52); circle(c, x + 30, y - 6, 5, '#111'); }
        c.fillStyle = 'rgba(15,23,42,.7)'; c.font = `700 22px ${F}`; c.textAlign = 'center'; c.direction = 'rtl'; c.fillText('اضغط أو مسافة لترفرف، وادخل بوابة الإجابة الصحيحة', LW / 2, 712);
      }
    };
  };
  /* ١٢) إطلاق: وجّه الصاروخ نحو الهدف */
  MECH.launch = api => {
    let q, ang = -Math.PI / 2, rk = null, tg = [], aimX = LW / 2, aimY = 200, t = 0;
    return {
      setQ(it) { q = it; rk = null; tg = [0, 1, 2].map(k => ({ k, x: 240 + k * 400, y: 170 + (k % 2) * 90, v: (k % 2 ? -1 : 1) * (60 + api.idx * 8) })); },
      move(x, y) { aimX = x; aimY = y; ang = Math.atan2(Math.min(y, 560) - 640, x - LW / 2); },
      down(x, y) { this.move(x, y); if (!q || rk) return; rk = { x: LW / 2, y: 620, vx: Math.cos(ang) * 900, vy: Math.sin(ang) * 900 }; api.sfx('launch'); },
      key(k) { if (k === 'ArrowLeft') ang -= .08; if (k === 'ArrowRight') ang += .08; ang = clamp(ang, -Math.PI + .2, -.2); if (k === ' ') this.down(LW / 2 + Math.cos(ang) * 300, 640 + Math.sin(ang) * 300); },
      update(dt) { t += dt; tg.forEach(o => { o.x += o.v * dt; if (o.x < 140 || o.x > LW - 140) o.v *= -1; });
        if (rk) { rk.x += rk.vx * dt; rk.y += rk.vy * dt; const hit = q && tg.find(o => Math.hypot(rk.x - o.x, rk.y - o.y) < 80); if (hit) { const qq = q; q = null; rk = null; api.pick(hit.k); return; } if (rk.y < -40 || rk.x < -40 || rk.x > LW + 40) { rk = null; api.toast('أخطأت الهدف! صوّب من جديد'); } } },
      draw(c) {
        const g = c.createLinearGradient(0, 0, 0, LH); g.addColorStop(0, '#020617'); g.addColorStop(1, '#1e3a8a'); c.fillStyle = g; c.fillRect(0, 0, LW, LH);
        for (let k = 0; k < 60; k++) { c.fillStyle = 'rgba(255,255,255,' + (.3 + (k % 5) / 8) + ')'; c.fillRect((k * 211) % LW, (k * 97) % 520, 2, 2); }
        c.fillStyle = '#334155'; c.fillRect(0, 660, LW, 60);
        if (q) tg.forEach(o => { circle(c, o.x, o.y, 54, '#e2e8f0'); circle(c, o.x, o.y, 38, PAL[o.k]); circle(c, o.x, o.y, 20, '#fff'); circle(c, o.x, o.y, 8, PAL[o.k]); label(c, o.x, o.y + 92, 250, 70, q.o[o.k].t, { bg: PAL[o.k], fg: '#fff', size: 22 }); });
        if (!rk) { c.setLineDash([10, 14]); c.strokeStyle = 'rgba(253,224,71,.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(LW / 2, 620); c.lineTo(LW / 2 + Math.cos(ang) * 700, 620 + Math.sin(ang) * 700); c.stroke(); c.setLineDash([]); }
        const rx = rk ? rk.x : LW / 2, ry = rk ? rk.y : 620, ra = rk ? Math.atan2(rk.vy, rk.vx) : ang;
        c.save(); c.translate(rx, ry); c.rotate(ra + Math.PI / 2); c.fillStyle = '#e2e8f0'; rr(c, -14, -46, 28, 74, 12); c.fill(); c.fillStyle = '#ef4444'; c.beginPath(); c.moveTo(-14, -30); c.lineTo(0, -62); c.lineTo(14, -30); c.fill(); c.fillStyle = '#2563eb'; c.beginPath(); c.moveTo(-14, 16); c.lineTo(-30, 34); c.lineTo(-14, 28); c.fill(); c.beginPath(); c.moveTo(14, 16); c.lineTo(30, 34); c.lineTo(14, 28); c.fill(); if (rk) { c.fillStyle = '#f97316'; c.beginPath(); c.moveTo(-10, 28); c.lineTo(0, 60 + Math.random() * 20); c.lineTo(10, 28); c.fill(); } c.restore();
        c.fillStyle = 'rgba(255,255,255,.8)'; c.font = `700 22px ${F}`; c.textAlign = 'center'; c.direction = 'rtl'; c.fillText('وجّه بالمؤشر واضغط للإطلاق', LW / 2, 702);
      }
    };
  };
  /* ١٣) التقاط */
  MECH.catch = api => {
    let q, bx = LW / 2, items = [], kL = false, kR = false, t = 0;
    const drop = () => { items = PF.shuffle([0, 1, 2]).map((k, i) => ({ k, x: 220 + Math.random() * (LW - 440), y: -60 - i * 230, v: 150 + api.idx * 10 + Math.random() * 40 })); };
    return {
      setQ(it) { q = it; drop(); },
      move(x) { bx = clamp(x, 120, LW - 120); },
      down(x) { this.move(x); },
      key(k, dn) { if (k === 'ArrowLeft') kL = dn !== false; if (k === 'ArrowRight') kR = dn !== false; },
      update(dt) { t += dt; bx = clamp(bx + ((kR ? 1 : 0) - (kL ? 1 : 0)) * 700 * dt, 120, LW - 120); if (!q) return;
        items.forEach(it => { it.y += it.v * dt; if (!it.dead && it.y > 590 && it.y < 640 && Math.abs(it.x - bx) < 140) { it.dead = true; const qq = q; q = null; api.pick(it.k); } });
        if (q && items.every(it => it.dead || it.y > LH + 60)) drop(); },
      draw(c) {
        sky(c, '#fef3c7', '#fde68a'); c.fillStyle = '#d97706'; c.fillRect(0, 670, LW, 50);
        for (let k = 0; k < 5; k++) { c.fillStyle = '#15803d'; circle(c, 100 + k * 270, 80, 70, '#15803d'); }
        if (q) items.forEach(it => { if (it.dead) return; circle(c, it.x, it.y, 34, PAL[it.k]); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke(); label(c, it.x, it.y - 64, 240, 66, q.o[it.k].t, { bg: PAL[it.k], fg: '#fff', size: 21 }); });
        c.fillStyle = '#92400e'; c.beginPath(); c.moveTo(bx - 120, 610); c.lineTo(bx + 120, 610); c.lineTo(bx + 95, 680); c.lineTo(bx - 95, 680); c.fill(); c.strokeStyle = '#78350f'; c.lineWidth = 3; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(bx + i * 32, 612); c.lineTo(bx + i * 25, 678); c.stroke(); } c.strokeStyle = '#78350f'; c.lineWidth = 8; c.beginPath(); c.arc(bx, 610, 110, Math.PI, 0); c.stroke();
      }
    };
  };

  /* =====================================================
     المشغّل: مرحلتان، فردي أو ٦ مجموعات، تغذية راجعة فورية، نتائج وتسجيل
     ===================================================== */
  const groups = () => ((W.COMMON || {}).groups || []).slice(0, 6);
  async function player(host, id, type, mode, who) {
    const info = PF.info(id), meta = T[type], stg = await stages(id), gs = groups();
    const cv = h('canvas', { class: 'mv-cv', width: LW, height: LH, 'aria-label': 'لعبة ' + meta.n });
    const qEl = h('div', { class: 'mv-q', 'aria-live': 'polite' }), hud = h('div', { class: 'mv-hud' }), fb = h('div', { class: 'mv-fb', hidden: true }), toastEl = h('div', { class: 'mv-toast', hidden: true });
    const keysEl = h('div', { class: 'mv-keys' });
    const dpad = h('div', { class: 'mv-dpad', hidden: true }, [['↑', 0], ['→', 1], ['↓', 2], ['←', 3]].map(([s, d]) => h('button', { type: 'button', class: 'd' + d, 'aria-label': ['أعلى', 'يمين', 'أسفل', 'يسار'][d], onpointerdown: e => { e.preventDefault(); M && M.go && M.go([[0, -1, 0], [1, 0, 1], [0, 1, 2], [-1, 0, 3]][d]); } }, s)));
    const stage = h('div', { class: 'mv-stage', style: '--mc:' + meta.c }, hud, qEl, h('div', { class: 'mv-cw' }, cv, fb, toastEl, dpad), keysEl);
    rc(host, stage);
    const c = cv.getContext('2d'); const P = Particles();
    let si = 0, qi = 0, M = null, cur = null, alive = true, busy = false, score = 0, combo = 0;
    const res = stg.map(() => ({ ok: 0, n: 0 })), gScore = gs.map(() => 0), ans = [];
    const api = {
      get idx() { return qi + si * 6; },
      team: () => mode === 'g' ? gs[qi % gs.length].name : 'فريقك',
      toast(t) { toastEl.textContent = t; toastEl.hidden = false; clearTimeout(api._tt); api._tt = setTimeout(() => toastEl.hidden = true, 1600); },
      sfx(k) { const s = G() && G().sfx; if (!s) return; ({ kick: s.click, jump: s.click, flap: s.click, launch: s.go, slice: s.click, hit: s.hit, step: s.click, bad: s.bad }[k] || s.click).call(s); },
      pick(k) {
        if (busy || !cur) return; busy = true; const it = cur, o = it.o[k] || it.o[0], ok = !!o.ok;
        res[si].n++; if (ok) { res[si].ok++; combo++; score += 100 + Math.min(4, combo - 1) * 25; if (mode === 'g') gScore[qi % gs.length] += 1; G() && G().sfx.ok(); P.burst(LW / 2, LH / 2, '#22c55e', 40); } else { combo = 0; G() && G().sfx.bad(); }
        ans.push({ key: it.key, q: it.q, c: it.c, slide: it.slide, ok, pick: o.t, right: it.right, o: it.raw, why: it.why });
        rc(fb, h('div', { class: 'mv-fb-in ' + (ok ? 'ok' : 'bad') }, h('b', null, ok ? (combo > 2 ? '✔ رائع! سلسلة ' + toAr(combo) : '✔ إجابة صحيحة') : '✘ ليست الإجابة الصحيحة'),
          ok ? null : h('p', null, 'الصحيح: ', h('strong', null, it.right)), !ok && o.wn ? h('p', { class: 'wn' }, o.wn) : null, it.why ? h('p', null, it.why) : null,
          h('button', { type: 'button', class: 'mv-btn', onclick: next }, 'التالي ←')));
        fb.hidden = false; paintHud(); setTimeout(() => fb.querySelector('button') && fb.querySelector('button').focus(), 50);
        autoT = setTimeout(next, ok ? 2600 : 6000);
      }
    };
    let autoT = 0;
    const paintHud = () => rc(hud,
      h('span', { class: 'mv-chip' }, meta.ic + ' ' + meta.n), h('span', { class: 'mv-chip st' }, stg[si].n + ' — ' + 'سؤال ' + toAr(Math.min(qi + 1, stg[si].qs.length)) + ' من ' + toAr(stg[si].qs.length)),
      h('span', { class: 'mv-chip' }, '⭐ ' + toAr(score)),
      mode === 'g' ? h('span', { class: 'mv-groups' }, gs.map((g, k) => h('span', { class: 'mv-g' + (k === qi % gs.length ? ' on' : ''), style: '--gc:' + g.c }, g.e + ' ' + toAr(gScore[k])))) : h('span', { class: 'mv-chip who' }, '👤 ' + (who ? who.name : 'لاعب')),
      h('button', { type: 'button', class: 'mv-x', 'aria-label': 'إنهاء اللعبة', onclick: () => S.ask('إنهاء اللعبة الآن؟', () => finish(true)) }, '✕'));
    function stageIntro(done) {
      M = null; cur = null; busy = true;
      rc(fb, h('div', { class: 'mv-fb-in intro' }, h('span', { class: 'mv-k' }, stg[si].n), h('b', null, 'الهدف: ' + stg[si].obj), h('p', null, toAr(stg[si].qs.length) + ' أسئلة على هذا الهدف. ' + (mode === 'g' ? 'تتناوب المجموعات الست على الأسئلة.' : '')), h('button', { type: 'button', class: 'mv-btn', onclick: () => { fb.hidden = true; done(); } }, 'ابدأ ▶')));
      fb.hidden = false; setTimeout(() => fb.querySelector('button') && fb.querySelector('button').focus(), 50);
    }
    function ask() {
      busy = false; fb.hidden = true;
      cur = stg[si].qs[qi]; if (!cur) return next();
      if (!M) { M = MECH[type](api); dpad.hidden = !M.dpad; }
      M.setQ(cur); paintHud();
      rc(qEl, h('span', { class: 'mv-qn' }, mode === 'g' ? 'دور: ' + gs[qi % gs.length].e + ' ' + gs[qi % gs.length].name : 'السؤال'), h('p', null, cur.q));
      rc(keysEl, h('small', null, 'بديل لوحة المفاتيح: '), cur.o.map((o, k) => h('button', { type: 'button', class: 'mv-kb', style: '--kc:' + PAL[k], onclick: () => api.pick(k) }, toAr(k + 1) + ') ' + o.t)));
      S.arabize(stage);
    }
    function next() {
      clearTimeout(autoT); if (!alive) return; fb.hidden = true; busy = true;
      qi++; if (qi >= stg[si].qs.length) { si++; qi = 0; if (si >= stg.length) return finish(); return stageIntro(ask); }
      ask();
    }
    function finish(early) {
      alive = false; clearTimeout(autoT);
      const tot = res.reduce((a, r) => a + r.n, 0), cor = res.reduce((a, r) => a + r.ok, 0), pc = tot ? Math.round(cor / tot * 100) : 0;
      if (tot && mode !== 'g' && who && G()) { try { G().record({ t: Date.now(), date: PF.today(), sec: who.sec, i: who.i, name: who.name, real: !!who.real, L: id, g: 'mv-' + type, mode: 'tr', cor, tot, score: pc, pts: score, secs: 0, ans }); } catch (e) { } }
      if (pc >= 80) { S.confetti && S.confetti(150); G() && G().sfx.win(); }
      const best = Math.max(...gScore), lead = gs.map((g, k) => ({ g, s: gScore[k] })).sort((a, b) => b.s - a.s);
      rc(host, h('div', { class: 'mv-res pf-card' },
        h('h2', null, early ? 'انتهت اللعبة' : pc >= 80 ? 'إتقان رائع للهدفين!' : 'أحسنت المحاولة!'),
        h('div', { class: 'mv-ring', style: '--p:' + pc }, h('b', null, toAr(pc) + '٪')),
        h('div', { class: 'mv-objs' }, stg.map((s, k) => { const r = res[k], p = r.n ? Math.round(r.ok / r.n * 100) : 0; return h('div', { class: 'mv-obj ' + (p >= 80 ? 'ok' : r.n ? 'mid' : '') }, h('span', null, s.n), h('b', null, s.obj), h('em', null, r.n ? toAr(r.ok) + ' من ' + toAr(r.n) + ' — ' + (p >= 80 ? 'متقن' : 'يحتاج مراجعة') : 'لم تُلعب')); })),
        mode === 'g' ? h('div', { class: 'mv-lead' }, h('h3', null, 'ترتيب المجموعات'), lead.map((x, k) => h('div', { class: 'mv-lr' + (x.s === best && best > 0 ? ' win' : ''), style: '--gc:' + x.g.c }, h('span', null, toAr(k + 1)), h('b', null, x.g.e + ' ' + x.g.name), h('em', null, toAr(x.s) + ' إجابة صحيحة')))) : null,
        mode !== 'g' && !who ? h('p', { class: 'pf-note' }, 'لم تُحفظ النتيجة لأنك لعبت دون اختيار اسمك.') : mode !== 'g' ? h('p', { class: 'pf-note' }, 'حُفظت النتيجة على هذا الجهاز، وتظهر في ملفك ولوحة المتابعة.') : null,
        h('div', { class: 'pf-acts' }, PF.act('🔁 العب مرة أخرى', () => PF.routes.motion([id, type]), 'pri'), PF.btn('🎮 ألعاب أخرى للدرس', '#/motion/' + id), PF.btn('🏠 لكل درس لعبة', '#/motion'), mode !== 'g' && who && pc < 100 ? PF.btn('📝 راجع ملخص الدرس', '#/' + id + '/summary') : null)));
      S.arabize(host);
    }
    /* الإدخال */
    const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * LW, (e.clientY - r.top) / r.height * LH]; };
    let sw = null;
    cv.addEventListener('pointerdown', e => { if (busy) return; e.preventDefault(); cv.setPointerCapture(e.pointerId); const [x, y] = pt(e); sw = { x, y }; M && M.down && M.down(x, y); });
    cv.addEventListener('pointermove', e => { if (busy) return; const [x, y] = pt(e); M && M.move && M.move(x, y); });
    cv.addEventListener('pointerup', e => { const [x, y] = pt(e); if (!busy && M) { if (M.up) M.up(x, y); if (sw && M.swipe && Math.hypot(x - sw.x, y - sw.y) > 60) M.swipe(x - sw.x, y - sw.y); } sw = null; });
    const kd = e => { if (!alive || !D.body.contains(cv)) return D.removeEventListener('keydown', kd); if (busy) { if (e.key === 'Enter' && !fb.hidden) { const b = fb.querySelector('button'); b && b.click(); e.preventDefault(); } return; } if (/^[1-3]$/.test(e.key)) { api.pick(+e.key - 1); return; } if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) e.preventDefault(); M && M.key && M.key(e.key, true); };
    const ku = e => { if (!alive) return D.removeEventListener('keyup', ku); M && M.key && M.key(e.key, false); };
    D.addEventListener('keydown', kd); D.addEventListener('keyup', ku);
    let last = performance.now();
    (function loop(t) { if (!alive || !D.body.contains(cv)) { alive = false; return; } const dt = Math.min(.05, (t - last) / 1000); last = t; try { if (M && !busy) M.update(dt); else if (M && M.update && type === 'tug') M.update(dt); c.clearRect(0, 0, LW, LH); if (M) M.draw(c); else { sky(c, '#0f172a', '#1e293b'); } P.step(dt, c); } catch (e) { console.error(e); } requestAnimationFrame(loop); })(last);
    S.onCleanup && S.onCleanup(() => { alive = false; D.removeEventListener('keydown', kd); D.removeEventListener('keyup', ku); });
    stageIntro(ask);
  }

  /* =====================================================
     البوابة وشاشة الإعداد
     ===================================================== */
  const units = () => PF.CUR().units.filter(u => PF.READY().some(l => l.unit === u.id));
  PF.routes.motion = async ([id, type]) => {
    patchById();
    if (id && PF.info(id)) return setup(id, type);
    const ls = PF.READY(), nObj = ls.reduce((a, l) => a + (l.objectives || 2), 0);
    const stat = (n, t, col) => h('div', { class: 'mv-stat', style: '--sc:' + col }, h('b', null, toAr(n)), h('span', null, t));
    PF.page('لكل درس لعبة', h('section', { class: 'mv-hero' },
      h('div', { class: 'mv-hero-t' }, h('span', { class: 'of-kick' }, 'مبادرة تعليمية | ' + PF.CUR().subject + ' | ' + PF.CUR().grade), h('h1', null, 'لكل درس ', h('em', null, 'لعبة')),
        h('p', null, 'ألعاب حركية مرتبطة بهدفي كل حصة… نتعلّم ونحن نجري ونقفز ونسدّد!'),
        h('div', { class: 'mv-tags' }, h('span', null, '👥 فردي أو ٦ مجموعات'), h('span', null, '🎯 مرحلتان في كل لعبة = هدفا الحصة'), h('span', null, '🖐️ للسبورة الذكية والجوال')),
        h('p', { class: 'mv-by' }, 'إعداد وتصميم: ', h('b', null, PF.CUR().teacher), ' — ', PF.CUR().school)),
      h('div', { class: 'mv-hero-v', 'aria-hidden': 'true' }, TYPES.slice(0, 6).map((t, k) => h('span', { style: '--d:' + k * .25 + 's;--tc:' + t[4] }, t[1])))),
      h('section', { class: 'mv-stats' }, stat(ls.length, 'لعبة لـ ' + toAr(ls.length) + ' حصة في الفصل الدراسي', '#dc2626'), stat(TYPES.length, 'نوعاً من اللعب الحركي', '#2563eb'), stat(nObj, 'هدفاً تعليمياً تخدمه الألعاب', '#059669'), stat(units().length, 'وحدات من كتاب العلوم', '#7c3aed')),
      h('section', { class: 'mv-types' }, TYPES.map(t => h('span', { style: '--tc:' + t[4], title: t[3] }, t[1] + ' ' + t[2]))),
      units().map(u => h('section', { class: 'mv-unit pf-card', style: '--uc:' + u.color },
        h('div', { class: 'mv-uh' }, h('span', { class: 'mv-un' }, toAr(u.num)), h('div', null, h('h2', null, u.title), h('small', null, toAr(ls.filter(l => l.unit === u.id).length) + ' ألعاب'))),
        h('div', { class: 'mv-grid' }, ls.filter(l => l.unit === u.id).map(l => { const t = T[PF.motionOf(l.id)], n = ls.indexOf(l) + 1; return h('a', { class: 'mv-card', href: '#/motion/' + l.id, style: '--tc:' + t.c }, h('span', { class: 'mv-ic' }, t.ic), h('b', null, t.n + ': ' + l.title + ' ' + (l.part || '')), h('small', null, 'الدرس ' + l.code + ' ' + (l.part || '')), h('span', { class: 'mv-meta' }, h('em', null, t.n), h('i', null, 'الحصة ' + toAr(n)))); })))),
      h('p', { class: 'pf-note' }, 'كل لعبة من مرحلتين: الأولى على الهدف الأول للحصة والثانية على الهدف الثاني، وأسئلتها من بنك الدرس المؤلَّف مع شرح سبب الخطأ.'));
  };
  async function setup(id, type) {
    const info = PF.info(id), L = await PF.lesson(id), def = PF.motionOf(id); type = T[type] ? type : def;
    const obj = (L.meta || {}).objectives || [];
    const wrapEl = h('div', { class: 'mv-wrap' });
    let mode = PF.get('mvMode', 'i');
    const modeBtns = h('div', { class: 'mv-mode', role: 'radiogroup', 'aria-label': 'طريقة اللعب' }, [['i', '👤 فردي', 'يسجّل نتيجتك في ملفك'], ['g', '👥 ٦ مجموعات', 'تتناوب المجموعات على السبورة']].map(m => h('button', { type: 'button', role: 'radio', 'aria-checked': String(mode === m[0]), class: mode === m[0] ? 'on' : '', onclick: () => { mode = m[0]; PF.set('mvMode', mode); setup(id, type); } }, h('b', null, m[1]), h('small', null, m[2]))));
    const start = () => {
      const g = G();
      if (mode === 'i' && g) { const w = g.who(); if (w) return go(w); const box = h('div', { class: 'pf-card mv-gate' }); rc(wrapEl, box); g.gate(box, {}, () => go(g.who())); return; }
      go(null);
    };
    const go = w => { D.documentElement.classList.add('mv-playing'); player(wrapEl, id, type, mode, w).catch(e => { console.error(e); rc(wrapEl, h('div', { class: 'pf-card' }, '⚠️ تعذّر تحميل أسئلة الدرس.')); }); };
    const t = T[type];
    PF.page(t.n + ' — ' + info.title,
      wrapEl);
    rc(wrapEl, h('section', { class: 'mv-setup pf-card', style: '--mc:' + t.c },
      h('div', { class: 'mv-sh' }, h('span', { class: 'mv-big' }, t.ic), h('div', null, h('span', { class: 'of-kick' }, 'لكل درس لعبة — الدرس ' + info.code + ' ' + (info.part || '')), h('h1', null, t.n + ': ' + info.title), h('p', null, t.d))),
      h('div', { class: 'mv-stg' }, [0, 1].map(k => h('div', null, h('span', null, ['المرحلة الأولى', 'المرحلة الثانية'][k]), h('b', null, obj[k] || ['الهدف الأول', 'الهدف الثاني'][k])))),
      modeBtns,
      h('div', { class: 'pf-acts' }, PF.act('▶ ابدأ اللعب', start, 'pri big'), PF.btn('📖 ملخص الدرس', '#/' + id + '/summary'), PF.btn('← كل الألعاب', '#/motion')),
      h('details', { class: 'mv-other' }, h('summary', null, 'العب هذا الدرس بنوع آخر من الأنواع الثلاثة عشر'), h('div', { class: 'mv-types' }, TYPES.map(x => h('a', { href: '#/motion/' + id + '/' + x[0], class: x[0] === type ? 'on' : '', style: '--tc:' + x[4] }, x[1] + ' ' + x[2]))))));
  }
  W.addEventListener('hashchange', () => { if (!/^#\/motion\//.test(location.hash)) D.documentElement.classList.remove('mv-playing'); });
  setTimeout(patchById, 500);
})();
