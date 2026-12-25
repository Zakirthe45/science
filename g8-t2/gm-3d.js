/* =====================================================
   gm-3d.js — مشهد موحّد بخلفيتين: WebGL (محرّك pf-3d) أو Canvas مرسوم بالمنظور (البديل الآمن)
   + 🏎️ سباق المعرفة 3D  + 🏃 عدّاء المعرفة 3D
   القواعد والأسئلة واحدة في الخلفيتين؛ يُفتح البديل تلقائياً عند غياب WebGL
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF, GM = W.GM;
  if (!PF || !GM) return;
  const h = (...a) => PF.h(...a), toAr = x => PF.toAr(x);
  const QDPR = { low: .75, mid: 1.25, high: 2 }, QDECO = { low: .45, mid: 1, high: 1.6 };

  /* ---------- ألوان ---------- */
  const hx = c => { c = String(c).replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join(''); const n = parseInt(c, 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  const HC = {}; const col = c => Array.isArray(c) ? c : (HC[c] || (HC[c] = hx(c)));
  const css = (c, k = 1, fog, f = 0) => { const a = col(c); let r = a[0] * k, g = a[1] * k, b = a[2] * k; if (fog) { r = r * (1 - f) + fog[0] * f; g = g * (1 - f) + fog[1] * f; b = b * (1 - f) + fog[2] * f; } return `rgb(${Math.min(255, r * 255) | 0},${Math.min(255, g * 255) | 0},${Math.min(255, b * 255) | 0})`; };

  /* ======================= المشهد الموحّد ======================= */
  GM.scene = (host, ctx) => {
    const E = PF.G3E, cv = D.createElement('canvas'); cv.className = 'gm-cv g3c'; host.append(cv);
    let R = null, K = null;
    if (E && GM.hasGL2()) { try { R = E.Renderer(cv); if (R) { R.dprCap = QDPR[ctx.quality] || 1.25; K = E.kit(R); } } catch (e) { R = null; } }
    const SC = { gl: !!R, cv, deco: QDECO[ctx.quality] || 1, texCache: {} };
    if (!R) { const n = D.createElement('canvas'); n.className = cv.className; cv.replaceWith(n); SC.cv = n; SC.c2 = n.getContext('2d'); }
    const M4 = E ? E.M4 : null;
    /* مصفوفات للنسخة المرسومة */
    const persp = (f, a, n, fr) => { const t = 1 / Math.tan(f / 2), r = 1 / (n - fr); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (n + fr) * r, -1, 0, 0, 2 * n * fr * r, 0]; };
    const look = (e, c) => { let z = [e[0] - c[0], e[1] - c[1], e[2] - c[2]]; const zl = Math.hypot(...z); z = z.map(v => v / zl); let x = [z[2], 0, -z[0]]; const xl = Math.hypot(...x) || 1; x = x.map(v => v / xl); const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]]; return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -(x[0] * e[0] + x[1] * e[1] + x[2] * e[2]), -(y[0] * e[0] + y[1] * e[1] + y[2] * e[2]), -(z[0] * e[0] + z[1] * e[1] + z[2] * e[2]), 1]; };
    const mul = (a, b) => { const o = new Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; };
    let VP = null, Wd = 1, Ht = 1, env = null, polys = [], EYE = [0, 0, 0];
    const proj = (x, y, z) => { const m = VP, cx = m[0] * x + m[4] * y + m[8] * z + m[12], cy = m[1] * x + m[5] * y + m[9] * z + m[13], cw = m[3] * x + m[7] * y + m[11] * z + m[15]; return { x: (cx / cw * .5 + .5) * Wd, y: (1 - (cy / cw * .5 + .5)) * Ht, w: cw }; };
    SC.project = (x, y, z) => { if (R) { const p = R.project(x, y, z); return { x: p.x, y: p.y, vis: p.vis }; } const p = proj(x, y, z); return { x: p.x, y: p.y, vis: p.w > .1 }; };
    /* بداية الإطار */
    SC.begin = (e, eye, at, fov = .95) => {
      env = e; EYE = eye;
      if (R) { R.env = { light: e.light || [.35, .85, .45], sky: col(e.skyLight || '#bcd4ff'), gnd: col(e.gndLight || '#30253f'), fog: col(e.fog), fn: e.fn || 30, ff: e.ff || 110 }; R.frame(eye, at, fov); return; }
      const c = SC.c2, r = SC.cv.getBoundingClientRect(), dpr = Math.min(QDPR[ctx.quality] || 1.25, W.devicePixelRatio || 1);
      Wd = r.width; Ht = r.height; const pw = Math.max(10, Math.round(Wd * dpr)), ph = Math.max(10, Math.round(Ht * dpr)); if (SC.cv.width !== pw || SC.cv.height !== ph) { SC.cv.width = pw; SC.cv.height = ph; } c.setTransform(dpr, 0, 0, dpr, 0, 0);
      VP = mul(persp(fov, Wd / Ht, .1, 400), look(eye, at)); polys = [];
      /* السماء والأرض حتى خط الأفق */
      const hz = proj(eye[0] + (at[0] - eye[0]) * 1000, eye[1], eye[2] + (at[2] - eye[2]) * 1000), hy = Math.max(-Ht, Math.min(Ht * 2, hz.w > 0 ? hz.y : Ht * .4));
      const g = c.createLinearGradient(0, 0, 0, Math.max(1, hy)); g.addColorStop(0, e.sky1); g.addColorStop(1, e.sky2); c.fillStyle = g; c.fillRect(0, 0, Wd, Math.max(0, hy));
      const g2 = c.createLinearGradient(0, hy, 0, Ht); g2.addColorStop(0, css(e.fog)); g2.addColorStop(1, e.ground); c.fillStyle = g2; c.fillRect(0, hy, Wd, Ht - hy);
    };
    const depthF = (x, y, z) => Math.hypot(x - EYE[0], y - EYE[1], z - EYE[2]);
    const fogK = d => Math.max(0, Math.min(1, (d - (env.fn || 30)) / ((env.ff || 110) - (env.fn || 30))));
    const L = [.35, .85, .45], Ln = Math.hypot(...L), LN = L.map(v => v / Ln);
    /* صندوق: مركز، أبعاد، دوران حول y ثم x */
    SC.box = (x, y, z, sx, sy, sz, ry = 0, c = '#fff', o = {}) => {
      if (R) { R.draw(K.box, M4.tr(x, y, z, o.rx || 0, ry, o.rz || 0, sx, sy, sz), { c: col(c), em: o.em || 0, a: o.a, sp: o.sp }); return; }
      const cy = Math.cos(ry), syr = Math.sin(ry), rx = o.rx || 0, cx = Math.cos(rx), sxr = Math.sin(rx);
      const tf = (a, b, cc) => { const y1 = b * cx - cc * sxr, z1 = b * sxr + cc * cx; return [x + a * cy + z1 * syr, y + y1, z - a * syr + z1 * cy]; };
      const hx2 = sx / 2, hy = sy / 2, hz = sz / 2;
      const V = [[-hx2, -hy, -hz], [hx2, -hy, -hz], [hx2, hy, -hz], [-hx2, hy, -hz], [-hx2, -hy, hz], [hx2, -hy, hz], [hx2, hy, hz], [-hx2, hy, hz]].map(v => tf(v[0], v[1], v[2]));
      const F = [[0, 1, 2, 3, [0, 0, -1]], [5, 4, 7, 6, [0, 0, 1]], [4, 0, 3, 7, [-1, 0, 0]], [1, 5, 6, 2, [1, 0, 0]], [3, 2, 6, 7, [0, 1, 0]], [4, 5, 1, 0, [0, -1, 0]]];
      F.forEach(f => {
        const nl = f[4], n = tf(nl[0], nl[1], nl[2]).map((v, k) => v - [x, y, z][k]);
        const cxp = (V[f[0]][0] + V[f[2]][0]) / 2, cyp = (V[f[0]][1] + V[f[2]][1]) / 2, czp = (V[f[0]][2] + V[f[2]][2]) / 2;
        if (n[0] * (EYE[0] - cxp) + n[1] * (EYE[1] - cyp) + n[2] * (EYE[2] - czp) <= 0) return;
        const pts = f.slice(0, 4).map(i => proj(V[i][0], V[i][1], V[i][2])); if (pts.some(p => p.w < .15)) return;
        const lit = .55 + .45 * Math.max(0, n[0] * LN[0] + n[1] * LN[1] + n[2] * LN[2]) + (o.em || 0) * .5, d = depthF(cxp, cyp, czp);
        polys.push({ d, pts, fill: css(c, lit, col(env.fog), fogK(d) * (o.em ? .4 : 1)), a: o.a });
      });
    };
    SC.sph = (x, y, z, r, c, o = {}) => {
      if (R) { R.draw(K.sphere, M4.tr(x, y, z, 0, 0, 0, r * 2), { c: col(c), em: o.em || 0, a: o.a, sp: o.sp == null ? .5 : o.sp }); return; }
      const p = proj(x, y, z); if (p.w < .15) return; const pr = proj(x + r, y, z), rad = Math.abs(pr.x - p.x) || r * Ht / p.w, d = depthF(x, y, z);
      polys.push({ d, circ: [p.x, p.y, Math.max(1, rad)], fill: css(c, 1 + (o.em || 0) * .3, col(env.fog), fogK(d)), shade: true, a: o.a });
    };
    SC.cyl = (x, y, z, r, hh, c, o = {}) => {
      if (R) { R.draw(K.cyl, M4.tr(x, y, z, o.rx || 0, o.ry || 0, o.rz || 0, r * 2, hh, r * 2), { c: col(c), em: o.em || 0, a: o.a }); return; }
      if (o.rx) { /* قرص يواجه الكاميرا (أهداف الرماية) */ const p = proj(x, y, z); if (p.w < .15) return; const pr = proj(x + r, y, z), rad = Math.abs(pr.x - p.x); const d = depthF(x, y, z) - (o.bias || 0); polys.push({ d, circ: [p.x, p.y, Math.max(1, rad)], fill: css(c, 1, col(env.fog), fogK(d)), a: o.a }); return; }
      SC.box(x, y, z, r * 1.8, hh, r * 1.8, o.ry || 0, c, o);
    };
    SC.cone = (x, y, z, r, hh, c, o = {}) => {
      if (R) { R.draw(K.cyl, M4.tr(x, y, z, 0, 0, 0, r * 2, hh, r * 2), { c: col(c), em: o.em || 0 }); R.draw(K.sphere, M4.tr(x, y + hh / 2, z, 0, 0, 0, r * .5), { c: col(c) }); return; }
      const a = proj(x - r, y - hh / 2, z), b = proj(x + r, y - hh / 2, z), t = proj(x, y + hh / 2, z); if ([a, b, t].some(p => p.w < .15)) return; const d = depthF(x, y, z);
      polys.push({ d, pts: [a, b, t], fill: css(c, 1, col(env.fog), fogK(d)) });
    };
    /* لوحة نصية عمودية (تواجه +z) */
    SC.panel = (x, y, z, w, hh, text, o = {}) => {
      const key = text + '|' + (o.bg || '') + '|' + (o.badge || '');
      if (R) {
        let t = SC.texCache[key]; if (!t) { t = SC.texCache[key] = R.tex(PF.G3E.textCanvas(text, { w: 512, h: Math.round(512 * hh / w), bg: o.bg || 'rgba(15,23,42,.85)', border: o.border || 'rgba(255,255,255,.85)', badge: o.badge, badgeBg: '#fff', badgeFg: '#1e1b4b', size: o.size || 64, shadow: true })); }
        R.draw(K.quad, M4.tr(x, y, z, 0, o.ry || 0, 0, w, hh, 1), { tex: t, c: [1, 1, 1], txMode: 3, em: .35, sp: 0, cull: false }); return;
      }
      const cy = Math.cos(o.ry || 0), sy = Math.sin(o.ry || 0), P4 = [[-w / 2, -hh / 2], [w / 2, -hh / 2], [w / 2, hh / 2], [-w / 2, hh / 2]].map(v => proj(x + v[0] * cy, y + v[1], z - v[0] * sy));
      if (P4.some(p => p.w < .15)) return; const d = depthF(x, y, z);
      polys.push({ d: d - .01, pts: P4, fill: o.bg || 'rgba(15,23,42,.85)', stroke: o.border || 'rgba(255,255,255,.85)', text, badge: o.badge, a: o.a });
    };
    /* أرضية واسعة */
    SC.floor = (cx, cz, size, c, y = 0, texKey) => {
      if (R) { let t = null; if (texKey) { t = SC.texCache['floor' + texKey]; if (!t) t = SC.texCache['floor' + texKey] = R.tex(PF.G3E.gridTex(texKey.split('|')[0], texKey.split('|')[1], 8, 3), true); } R.draw(K.floor, M4.tr(cx, y, cz, 0, 0, 0, size), t ? { tex: t, c: [1, 1, 1], sp: .2 } : { c: col(c), sp: .1 }); return; }
      /* في البديل المرسوم تكفي خلفية الأرض المرسومة في begin */
    };
    SC.end = () => {
      if (R) return;
      const c = SC.c2; polys.sort((a, b) => b.d - a.d);
      polys.forEach(p => {
        c.globalAlpha = p.a == null ? 1 : p.a;
        if (p.circ) { const [x, y, r] = p.circ; if (p.shade) { const g = c.createRadialGradient(x - r * .35, y - r * .35, r * .1, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(.25, p.fill); g.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = p.fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = g; c.fill(); } else { c.fillStyle = p.fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }
        else { c.fillStyle = p.fill; c.beginPath(); p.pts.forEach((q, i) => i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)); c.closePath(); c.fill(); if (p.stroke) { c.lineWidth = 2; c.strokeStyle = p.stroke; c.stroke(); } }
        if (p.text) {
          const xs = p.pts.map(q => q.x), ys = p.pts.map(q => q.y), w = Math.max(...xs) - Math.min(...xs), hh = Math.max(...ys) - Math.min(...ys), cx0 = (Math.max(...xs) + Math.min(...xs)) / 2, cy0 = (Math.max(...ys) + Math.min(...ys)) / 2;
          if (w > 26) {
            let fs = Math.max(9, Math.min(hh * .32, w * .14)); c.font = `800 ${fs}px ${GM.FONT}`; c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff';
            const area = p.badge ? w * .72 : w * .9; let lines = GM.wrap(c, toAr(p.text), area); while (lines.length * fs * 1.2 > hh * .9 && fs > 9) { fs -= 1; c.font = `800 ${fs}px ${GM.FONT}`; lines = GM.wrap(c, toAr(p.text), area); }
            const tx = p.badge ? cx0 - w * .1 : cx0; lines.forEach((l, k) => c.fillText(l, tx, cy0 + (k - (lines.length - 1) / 2) * fs * 1.2));
            if (p.badge) { c.fillStyle = '#fff'; c.beginPath(); c.arc(cx0 + w * .36, cy0, Math.min(hh * .32, w * .1), 0, 7); c.fill(); c.fillStyle = '#1e1b4b'; c.font = `900 ${Math.min(hh * .36, w * .11)}px ${GM.FONT}`; c.fillText(p.badge, cx0 + w * .36, cy0 + 1); }
          }
        }
      });
      c.globalAlpha = 1;
    };
    SC.label = () => SC.gl ? 'WebGL' : 'نسخة مرسومة';
    SC.free = () => { if (R) Object.values(SC.texCache).forEach(t => { try { R.free(t); } catch (e) { } }); };
    ctx.cleanup(SC.free);
    return SC;
  };
  /* أزرار تحكم على الشاشة (ضغط مطوّل) */
  GM.pad = (host, defs, keys) => { const pad = h('div', { class: 'g3pad' }, defs.map(d => { const b = h('button', { type: 'button', class: 'g3pb ' + (d.cls || ''), 'aria-label': d.lab || d.t }, d.t); const on = v => e => { e.preventDefault(); keys[d.k] = v; if (v && d.tap) d.tap(); }; b.addEventListener('pointerdown', on(true)); ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, on(false))); return b; })); host.append(pad); return pad; };
  GM.keyState = (ctx, map) => { const keys = {}; const kd = e => { if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; const k = map[e.key] || map[e.key.toLowerCase()] || map[e.code]; if (k) { keys[k] = e.type === 'keydown'; if (['up', 'down', 'left', 'right', 'jump', 'fire'].includes(k)) e.preventDefault(); } }; D.addEventListener('keydown', kd); D.addEventListener('keyup', kd); ctx.cleanup(() => { D.removeEventListener('keydown', kd); D.removeEventListener('keyup', kd); }); return keys; };
  const banner = (ctx, t, ms = 1500) => { const b = h('div', { class: 'g3ban' }, t); ctx.layer.append(b); PF.S.arabize && PF.S.arabize(b); setTimeout(() => b.remove(), ms); };
  GM.banner = banner;
  const qbar = (ctx, txt) => { let el = ctx.el.querySelector('.g3qbar'); if (!txt) { el && el.remove(); return; } if (!el) { el = h('div', { class: 'g3qbar' }); ctx.el.append(el); } el.textContent = toAr(txt); };
  GM.qbar = qbar;
  const countdown = async ctx => { for (const t of ['٣', '٢', '١']) { banner(ctx, t, 800); GM.sfx.count(); await new Promise(r => setTimeout(r, 850)); } banner(ctx, 'انطلق!', 900); GM.sfx.go(); };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const OPTC = ['#7c3aed', '#0891b2', '#db2777', '#ea580c'], BADGE = ['أ', 'ب', 'ج', 'د'];

  /* ======================= 🏎️ سباق المعرفة 3D ======================= */
  const CARC = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#06b6d4', '#3b82f6', '#a855f7', '#f8fafc'], MODELS = [['sport', '🏎️ رياضية'], ['gt', '🚙 GT مرتفعة'], ['f1', '🏁 فورمولا']];
  function drawCar(SC, x, y, z, ry, c, model, wheelA) {
    const lo = model === 'gt' ? .15 : 0;
    if (model === 'f1') { SC.box(x, y + .35, z, .9, .35, 3.4, ry, c); SC.box(x, y + .55, z + .3 * Math.cos(ry), .55, .3, .9, ry, '#111827'); SC.box(x, y + .4, z - 1.75 * Math.cos(ry), 2.2, .12, .5, ry, c); SC.box(x, y + .75, z + 1.6 * Math.cos(ry), 1.8, .1, .4, ry, '#111827'); }
    else { SC.box(x, y + .45 + lo, z, 1.8, .55 + lo, 3.6, ry, c, { sp: .8 }); SC.box(x, y + .95 + lo * 2, z + .25 * Math.cos(ry), 1.5, .45 + lo, 1.7, ry, '#0f172a', { sp: .9 }); if (model === 'sport') SC.box(x, y + 1, z + 1.65 * Math.cos(ry), 1.6, .08, .35, ry, c); }
    const cy = Math.cos(ry), sy = Math.sin(ry);
    [[.95, 1.15], [-.95, 1.15], [.95, -1.2], [-.95, -1.2]].forEach(([dx, dz]) => SC.cyl(x + dx * cy + dz * sy, y + .38, z - dx * sy + dz * cy, .38, .32, '#111', { rz: Math.PI / 2, ry, rx: 0 }));
  }
  GM.IMPL.race = { run: ctx => new Promise(async done => {
    const wd = ctx.world, qs = ctx.qs.slice(0, 12); ctx.n = qs.length;
    /* الكراج */
    const car = Object.assign({ c: 5, m: 0 }, GM.get('car', {}));
    await new Promise(go => {
      const paint = () => PF.rc(ctx.el, h('div', { class: 'gm-card g3gar' }, h('h2', null, '🔧 الكراج'), h('p', null, 'اختر لون سيارتك وتصميمها قبل السباق في «' + wd.track + '».'),
        h('div', { class: 'g3cols' }, CARC.map((c, i) => h('button', { type: 'button', class: i === car.c ? 'on' : '', style: 'background:' + c, 'aria-label': 'لون ' + (i + 1), onclick: () => { car.c = i; GM.sfx.click(); paint(); } }))),
        h('div', { class: 'g3models' }, MODELS.map((m, i) => h('button', { type: 'button', class: 'gm-mode' + (i === car.m ? ' on' : ''), onclick: () => { car.m = i; GM.sfx.click(); paint(); } }, m[1]))),
        h('div', { class: 'g3carprev', style: '--cc:' + CARC[car.c] }, MODELS[car.m][1].split(' ')[0]),
        h('button', { type: 'button', class: 'gm-btn pri big', onclick: () => { GM.set('car', car); go(); } }, '🏁 إلى خط الانطلاق')));
      paint();
    });
    PF.rc(ctx.el);
    const SC = GM.scene(ctx.el, ctx), keys = GM.keyState(ctx, { ArrowLeft: 'left', ArrowRight: 'right', a: 'left', d: 'right' });
    GM.pad(ctx.el, [{ k: 'left', t: '◀', lab: 'يسار' }, { k: 'right', t: '▶', lab: 'يمين' }], keys);
    ctx.el.append(h('div', { class: 'g3tag' }, '🏁 ' + wd.track + ' — ' + SC.label()));
    const cxF = s => 14 * Math.sin(s / 95) + 6 * Math.sin(s / 41), hd = s => Math.atan2(cxF(s + 1) - cxF(s - 1), 2);
    const GAP = 85, START = 70, gates = qs.map((q, i) => ({ s: START + i * GAP, q, pq: GM.prep(q, 3), done: false })), FIN = START + qs.length * GAP + 70;
    const cones = []; for (let s = 40; s < FIN; s += 23) if (!gates.some(g => Math.abs(g.s - s) < 14)) cones.push({ s, x: ((s * 7919) % 7) - 3, hit: false });
    const deco = []; for (let s = 0; s < FIN + 200; s += 10 / SC.deco) deco.push({ s, side: Math.round(s) % 2 ? 1 : -1, k: Math.round(s * 13) % 4, h: 1 + (Math.round(s * 7) % 5) * .5 });
    const P = { s: 0, x: 0, v: 0, base: 26, boost: 0, slow: 0, wa: 0 }, AI = [.94, 1.0, 1.06].map((k, i) => ({ s: -6 - i * 5, x: [-2.6, 2.6, 0][i], k, c: CARC[(car.c + 2 + i * 2) % 8], m: i % 3 }));
    let started = false, t0 = 0, finished = false, curG = 0;
    const kmh = () => Math.round(P.v * 6.2);
    const rank = () => 1 + AI.filter(a => a.s > P.s).length;
    ctx.extra = ''; const upd = () => { ctx.extra = '🚀 ' + toAr(kmh()) + ' كم/س | ' + ['🥇', '🥈', '🥉', '4️⃣'][rank() - 1] + ' | 🚧 ' + toAr(Math.min(curG + 1, gates.length)) + '/' + toAr(gates.length); ctx.hud(); };
    ctx.startMusic('drive');
    const render = t => {
      const th = hd(P.s), px = cxF(P.s) + P.x, pz = -P.s;
      const eye = [px - Math.sin(th) * 8, 3.6, pz + Math.cos(th) * 8], at = [cxF(P.s + 12) + P.x * .6, 1, -P.s - 12];
      SC.begin({ sky1: wd.sky1, sky2: wd.sky2, ground: wd.ground, fog: wd.sky2, fn: 35, ff: 170, skyLight: wd.c2, gndLight: wd.ground }, eye, at, .95);
      SC.floor(px, pz, 400, wd.ground, -.05, wd.ground + '|' + 'rgba(255,255,255,.06)');
      for (let s = Math.max(0, P.s - 20); s < P.s + 160 && s < FIN + 40; s += 4) {
        const x = cxF(s), a = hd(s), k = Math.floor(s / 4) % 2;
        SC.box(x, 0, -s, 9, .1, 4.3, -a, k ? '#2b2f3a' : '#323745', { sp: .1 });
        SC.box(x + 4.7 * Math.cos(a), .08, -s - 4.7 * Math.sin(a) * 0, .5, .16, 4.2, -a, k ? wd.c1 : '#f8fafc');
        SC.box(x - 4.7 * Math.cos(a), .08, -s, .5, .16, 4.2, -a, k ? '#f8fafc' : wd.c1);
        if (k) SC.box(x, .06, -s, .2, .05, 2, -a, '#e2e8f0', { em: .3 });
      }
      deco.forEach(d => { if (d.s < P.s - 15 || d.s > P.s + 150) return; const x = cxF(d.s) + d.side * (9 + d.k), z = -d.s; if (d.k === 0) SC.sph(x, d.h, z, d.h * .6, wd.c1, { em: .2 }); else if (d.k === 1) SC.cone(x, d.h, z, .8, d.h * 2, wd.c2); else if (d.k === 2) SC.box(x, d.h / 2, z, 1, d.h, 1, d.s, '#475569'); else SC.sph(x, 2.5 + Math.sin(t + d.s) * .3, z, .5, wd.c2, { em: .8 }); });
      cones.forEach(c => { if (c.s < P.s - 6 || c.s > P.s + 150) return; SC.cone(cxF(c.s) + c.x, .45, -c.s, .35, .9, c.hit ? '#64748b' : '#f97316'); });
      gates.forEach((g, i) => {
        if (g.s < P.s - 6 || g.s > P.s + 160) return; const x = cxF(g.s), a = hd(g.s), z = -g.s;
        SC.box(x + 5.2, 2.6, z, .4, 5.2, .4, 0, wd.c1, { em: .3 }); SC.box(x - 5.2, 2.6, z, .4, 5.2, .4, 0, wd.c1, { em: .3 }); SC.box(x, 5.3, z, 10.8, .5, .5, 0, wd.c2, { em: .4 });
        if (!g.done) [2.9, 0, -2.9].forEach((dx, j) => SC.panel(x + dx, 2.5, z, 2.7, 1.6, g.pq.opts[j], { bg: OPTC[j], badge: BADGE[j], size: 54 }));
        else SC.panel(x, 2.6, z, 5, 1.2, g.ok ? '🔥 نيترو!' : '🐢 تباطؤ', { bg: g.ok ? '#16a34a' : '#b91c1c' });
      });
      SC.box(cxF(FIN), 3, -FIN, 10, .6, .4, 0, '#fff', { em: .5 }); SC.panel(cxF(FIN), 4.2, -FIN, 6, 1.2, '🏁 خط النهاية', { bg: '#111827' });
      AI.forEach(a => { if (a.s < P.s - 30 || a.s > P.s + 160) return; drawCar(SC, cxF(a.s) + a.x, 0, -a.s, -hd(a.s), a.c, MODELS[a.m][0], 0); });
      drawCar(SC, px, 0, pz, -th + P.x * .0, CARC[car.c], MODELS[car.m][0], P.wa);
      if (P.boost > 0) for (let k = 0; k < 3; k++) SC.sph(px + (Math.random() - .5) * .6, .5, pz + 2.2 + k * .5, .25 - k * .05, '#f59e0b', { em: 1 });
      SC.end();
    };
    const stop = GM.loop((dt, t) => {
      if (started && !finished) {
        const target = P.base * (P.boost > 0 ? 1.55 : 1) * (P.slow > 0 ? .55 : 1); P.v += (target - P.v) * Math.min(1, dt * 2.5);
        P.boost = Math.max(0, P.boost - dt); P.slow = Math.max(0, P.slow - dt);
        const steer = (keys.right ? 1 : 0) - (keys.left ? 1 : 0); P.x = Math.max(-4.2, Math.min(4.2, P.x + steer * dt * 9));
        /* إبطاء القراءة عند اقتراب البوابة */
        const g = gates[curG], near = g && !g.done && g.s - P.s < 60 && g.s - P.s > 0;
        const k = near ? .38 : 1; P.s += P.v * dt * k; P.wa += P.v * dt;
        qbar(ctx, near ? '🚧 ' + g.q.q : '');
        AI.forEach(a => { a.s += P.base * a.k * dt * (near ? k : 1); });
        cones.forEach(c => { if (!c.hit && Math.abs(c.s - P.s) < 1.2 && Math.abs(c.x - P.x) < 1.1) { c.hit = true; P.slow = Math.max(P.slow, 1.2); GM.sfx.hit(); ctx.float('🚧 اصطدمت بقمع'); ctx.shake(); } });
        if (g && !g.done && P.s >= g.s) { g.done = true; const pick = P.x > 1.45 ? 0 : P.x < -1.45 ? 2 : 1; ctx.i = curG; curG++; qbar(ctx, '');
          ctx.judge(g.pq, pick, { bonus: '🔥 نيترو!' }).then(ok => { g.ok = ok; if (ok) { P.boost = 2.6; ctx.addPts(10); GM.sfx.nitro(); ctx.float('🔥 نيترو!', 'gold'); } else { P.slow = 2; ctx.float('🐢 تباطؤ'); } }); }
        if (P.s >= FIN && !finished) { finished = true; const r = rank(), secs = (performance.now() - t0) / 1000; ctx.addPts([100, 60, 40, 20][r - 1]); GM.sfx.win(); banner(ctx, ['🥇 المركز الأول!', '🥈 المركز الثاني', '🥉 المركز الثالث', 'المركز الرابع'][r - 1], 1800);
          setTimeout(() => { ctx.end({ extra: { '🏁 المركز': toAr(r), '⏱️ زمن السباق': toAr(secs.toFixed(1)) + ' ث', '💡 السرعة': 'كل إجابة صحيحة منحتك نيترو' } }); done(); }, 1900); }
        upd();
      }
      render(t);
    }, ctx); ctx.cleanup(stop);
    render(0); upd(); await countdown(ctx); started = true; t0 = performance.now();
  }) };

  /* ======================= 🏃 عدّاء المعرفة 3D ======================= */
  function drawRunner(SC, x, y, z, t, c, jumpH) {
    const sw = Math.sin(t * 12) * .5;
    SC.box(x, y + 1.25, z, .7, .9, .4, 0, c, { sp: .6 }); SC.sph(x, y + 1.95, z, .28, '#f1c27d');
    SC.box(x, y + 2.15, z, .55, .12, .55, 0, '#111827');
    SC.box(x + .48, y + 1.25, z + sw * .3, .2, .8, .2, 0, c, { rx: sw }); SC.box(x - .48, y + 1.25, z - sw * .3, .2, .8, .2, 0, c, { rx: -sw });
    SC.box(x + .2, y + .45, z - sw * .35, .24, .9, .24, 0, '#1e293b', { rx: -sw * (jumpH ? .2 : 1) }); SC.box(x - .2, y + .45, z + sw * .35, .24, .9, .24, 0, '#1e293b', { rx: sw * (jumpH ? .2 : 1) });
  }
  GM.IMPL.run = { run: ctx => new Promise(async done => {
    const wd = ctx.world, qs = ctx.qs.slice(0, 12); ctx.n = qs.length; ctx.hearts = 3; ctx.hud();
    const SC = GM.scene(ctx.el, ctx), keys = GM.keyState(ctx, { ArrowLeft: 'left', ArrowRight: 'right', a: 'left', d: 'right', ArrowUp: 'jump', w: 'jump', Space: 'jump', ' ': 'jump' });
    const LX = [2.6, 0, -2.6]; let lane = 1, x = 0, y = 0, vy = 0, z = 0, sp = 15, coins = 0, hitT = 0, curG = 0, finished = false, edge = {};
    const tap = (k, f) => () => f();
    GM.pad(ctx.el, [{ k: 'left', t: '◀', lab: 'مسار يسار' }, { k: 'jump', t: '⬆', lab: 'اقفز', cls: 'jump' }, { k: 'right', t: '▶', lab: 'مسار يمين' }], keys);
    ctx.el.append(h('div', { class: 'g3tag' }, '🏃 ' + wd.name + ' — ' + SC.label()));
    /* السحب بالإصبع */
    let sx0 = null, sy0 = null; SC.cv.addEventListener('pointerdown', e => { sx0 = e.clientX; sy0 = e.clientY; }); SC.cv.addEventListener('pointerup', e => { if (sx0 == null) return; const dx = e.clientX - sx0, dy = e.clientY - sy0; if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 1 : -1); else if (dy < -30) jump(); sx0 = null; });
    const move = d => { lane = Math.max(0, Math.min(2, lane - d)); GM.sfx.click(); }; /* اليمين = المسار ٠ */
    const jump = () => { if (y <= .01) { vy = 9; GM.sfx.whoosh(); } };
    const GAP = 70, START = 60, gates = qs.map((q, i) => ({ z: START + i * GAP, q, pq: GM.prep(q, 3), done: false })), FIN = START + qs.length * GAP + 50;
    const obs = [], coinsA = [];
    for (let s = 25; s < FIN - 20; s += 13) { if (gates.some(g => Math.abs(g.z - s) < 16)) continue; const r = (s * 7907) % 10; if (r < 4) obs.push({ z: s, lane: r % 3, k: 'hurdle' }); else if (r < 6) obs.push({ z: s, lane: (r + 1) % 3, k: 'wall' }); else coinsA.push({ z: s, lane: r % 3, got: false }); }
    const deco = []; for (let s = 0; s < FIN + 120; s += 9 / SC.deco) deco.push({ s, side: Math.round(s) % 2 ? 1 : -1, k: Math.round(s * 3) % 3 });
    ctx.startMusic('drive');
    const render = t => {
      const eye = [x * .5, 3.4, -z + 6.5], at = [x * .3, 1.2, -z - 8];
      SC.begin({ sky1: wd.sky1, sky2: wd.sky2, ground: wd.ground, fog: wd.sky2, fn: 30, ff: 120, skyLight: wd.c2, gndLight: wd.ground }, eye, at, 1);
      for (let s = Math.max(0, z - 10); s < z + 110 && s < FIN + 20; s += 4) { const k = Math.floor(s / 4) % 2; SC.box(0, -.05, -s, 8.4, .1, 4.1, 0, k ? '#1f2937' : '#273244'); SC.box(1.3, .02, -s, .08, .02, 4, 0, '#94a3b8', { em: .3 }); SC.box(-1.3, .02, -s, .08, .02, 4, 0, '#94a3b8', { em: .3 }); }
      deco.forEach(d => { if (d.s < z - 10 || d.s > z + 110) return; const X = d.side * (6 + (d.k)), Z = -d.s; if (d.k === 0) SC.box(X, 1.5, Z, 1.2, 3, 1.2, 0, wd.c1); else if (d.k === 1) SC.sph(X, 2 + Math.sin(t * 2 + d.s) * .3, Z, .7, wd.c2, { em: .6 }); else SC.cone(X, 1, Z, .7, 2, wd.c1); });
      obs.forEach(o => { if (o.z < z - 5 || o.z > z + 110) return; const X = LX[o.lane], Z = -o.z; if (o.k === 'hurdle') { SC.box(X, .55, Z, 2.2, .25, .25, 0, '#f8fafc'); SC.box(X, .55, Z, 2.2, .25, .26, 0, '#ef4444', { a: .6 }); SC.box(X + 1, .3, Z, .15, .6, .15, 0, '#94a3b8'); SC.box(X - 1, .3, Z, .15, .6, .15, 0, '#94a3b8'); } else SC.box(X, 1.4, Z, 2.3, 2.8, .5, 0, wd.c1, { em: .15 }); });
      coinsA.forEach(c => { if (c.got || c.z < z - 5 || c.z > z + 100) return; SC.cyl(LX[c.lane], 1 + Math.sin(t * 4 + c.z) * .15, -c.z, .35, .1, '#facc15', { rz: Math.PI / 2, ry: t * 3, em: .5 }); });
      gates.forEach(g => { if (g.z < z - 5 || g.z > z + 120) return; const Z = -g.z; SC.box(4.1, 2.5, Z, .3, 5, .3, 0, wd.c2, { em: .3 }); SC.box(-4.1, 2.5, Z, .3, 5, .3, 0, wd.c2, { em: .3 }); SC.box(0, 5, Z, 8.6, .4, .4, 0, wd.c1, { em: .3 });
        if (!g.done) LX.forEach((X, j) => SC.panel(X, 2.4, Z, 2.4, 2.6, g.pq.opts[j], { bg: OPTC[j], badge: BADGE[j], size: 58 })); else SC.panel(0, 2.6, Z, 4.5, 1.1, g.ok ? '✅ صحيح' : '❌', { bg: g.ok ? '#16a34a' : '#b91c1c' }); });
      SC.box(0, .05, -FIN, 8.4, .1, 1, 0, '#fff', { em: .6 }); SC.panel(0, 4, -FIN, 5, 1.2, '🏁 خط النهاية', { bg: '#111827' });
      drawRunner(SC, x, y, -z, finished ? 0 : t, wd.c1, y > .1);
      SC.end();
    };
    const stop = GM.loop((dt, t) => {
      if (!finished) {
        ['left', 'right', 'jump'].forEach(k => { if (keys[k] && !edge[k]) { if (k === 'jump') jump(); else move(k === 'left' ? -1 : 1); } edge[k] = keys[k]; });
        x += (LX[lane] - x) * Math.min(1, dt * 12); vy -= 26 * dt; y = Math.max(0, y + vy * dt); if (y === 0) vy = Math.max(0, vy);
        const g = gates[curG], near = g && !g.done && g.z - z < 48 && g.z - z > 0, k = near ? .4 : 1;
        z += sp * dt * k; sp = Math.min(22, sp + dt * .15); hitT = Math.max(0, hitT - dt);
        GM.qbar(ctx, near ? 'اركض نحو: ' + String(g.q.q).replace(/^\s*اركض نحو\s*:\s*/, '') : '');
        obs.forEach(o => { if (o.hit || Math.abs(o.z - z) > .6 || o.lane !== lane) return; if (o.k === 'hurdle' && y > .7) return; o.hit = true; sp = Math.max(10, sp - 4); hitT = 1; GM.sfx.hit(); ctx.shake(); ctx.addPts(-5); ctx.float(o.k === 'wall' ? '🧱 جدار! غيّر المسار' : '🚧 اقفز فوق الحاجز'); });
        coinsA.forEach(c => { if (!c.got && Math.abs(c.z - z) < .8 && c.lane === lane && y < 1.6) { c.got = true; coins++; ctx.addPts(5); GM.sfx.coin(); } });
        if (g && !g.done && z >= g.z) { g.done = true; ctx.i = curG; curG++; GM.qbar(ctx, '');
          ctx.judge(g.pq, lane).then(ok => { g.ok = ok; if (ok) { ctx.addPts(10); ctx.float('✅ +١٠', 'gold'); } else { ctx.hearts--; ctx.hud(); GM.sfx.heart(); if (ctx.hearts <= 0 && !finished) { finished = true; banner(ctx, '💔 انتهت القلوب', 1400); setTimeout(() => { ctx.end({ extra: { '🪙 العملات': toAr(coins) } }); done(); }, 1500); } } }); }
        if (z >= FIN && !finished) { finished = true; GM.sfx.win(); banner(ctx, '🏁 وصلت إلى خط النهاية!', 1500); ctx.addPts(50); setTimeout(() => { ctx.end({ extra: { '🪙 العملات': toAr(coins), '❤️ القلوب الباقية': toAr(ctx.hearts) } }); done(); }, 1600); }
      }
      render(t);
    }, ctx); ctx.cleanup(stop);
    render(0); await countdown(ctx);
  }) };
})();
