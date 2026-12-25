/* =====================================================
   pf-3d.js — محرّك WebGL خفيف (بلا مكتبات) + ثلاث ألعاب ثلاثية الأبعاد
   🏃 عدّاء العلوم   🧱 برج المعرفة   🏀 رمية العالِم
   المسارات: #/3d (البوابة)   #/3d/<run|stack|throw>/<scope>
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF;
  const h = (...a) => PF.h(...a), toAr = x => PF.toAr(x);

  /* ======================= رياضيات ======================= */
  const M4 = {
    persp(f, a, n, fr) { const t = 1 / Math.tan(f / 2), r = 1 / (n - fr); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (n + fr) * r, -1, 0, 0, 2 * n * fr * r, 0]; },
    look(e, c, u) {
      let z = [e[0] - c[0], e[1] - c[1], e[2] - c[2]]; const zl = Math.hypot(...z); z = z.map(v => v / zl);
      let x = [u[1] * z[2] - u[2] * z[1], u[2] * z[0] - u[0] * z[2], u[0] * z[1] - u[1] * z[0]]; const xl = Math.hypot(...x); x = x.map(v => v / xl);
      const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
      return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -(x[0] * e[0] + x[1] * e[1] + x[2] * e[2]), -(y[0] * e[0] + y[1] * e[1] + y[2] * e[2]), -(z[0] * e[0] + z[1] * e[1] + z[2] * e[2]), 1];
    },
    mul(a, b) { const o = new Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; },
    /* موضع + دوران (Y ثم X ثم Z) + مقياس */
    tr(x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
      const cx = Math.cos(rx), sxr = Math.sin(rx), cy = Math.cos(ry), syr = Math.sin(ry), cz = Math.cos(rz), szr = Math.sin(rz);
      const m00 = cy * cz + syr * sxr * szr, m01 = cx * szr, m02 = -syr * cz + cy * sxr * szr;
      const m10 = -cy * szr + syr * sxr * cz, m11 = cx * cz, m12 = syr * szr + cy * sxr * cz;
      const m20 = syr * cx, m21 = -sxr, m22 = cy * cx;
      return [m00 * sx, m01 * sx, m02 * sx, 0, m10 * sy, m11 * sy, m12 * sy, 0, m20 * sz, m21 * sz, m22 * sz, 0, x, y, z, 1];
    }
  };
  const hex = c => { c = c.replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join(''); const n = parseInt(c, 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  const hsl = (hh, s, l) => { const a = s * Math.min(l, 1 - l), f = n => { const k = (n + hh / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return [f(0), f(8), f(4)]; };
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ======================= المحرّك ======================= */
  const VS = `attribute vec3 p;attribute vec3 n;attribute vec2 t;uniform mat4 M,VP;varying vec3 vN,vW;varying vec2 vT;
  void main(){vec4 w=M*vec4(p,1.);vW=w.xyz;vN=mat3(M)*n;vT=t;gl_Position=VP*w;}`;
  const FS = `precision mediump float;varying vec3 vN,vW;varying vec2 vT;uniform vec3 uC,uL,uSky,uGnd,uFog,uE;uniform float uTx,uA,uEm,uFn,uFf,uSp;uniform sampler2D uT;
  void main(){vec3 N=normalize(vN);vec4 b=vec4(uC,1.);if(uTx>.5){vec4 x=texture2D(uT,vT);b=uTx>2.5?x:uTx>1.5?vec4(uC,x.a):vec4(mix(uC,x.rgb,x.a),1.);}
  float d=max(dot(N,uL),0.);vec3 hm=mix(uGnd,uSky,N.y*.5+.5);vec3 V=normalize(uE-vW);float s=pow(max(dot(N,normalize(uL+V)),0.),36.)*uSp;
  vec3 c=b.rgb*(hm*.6+d*.72)+s+b.rgb*uEm;float f=smoothstep(uFn,uFf,distance(uE,vW));c=mix(c,uFog,f);gl_FragColor=vec4(c,b.a*uA);}`;
  function Renderer(cv) {
    const gl = cv.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: false });
    if (!gl) return null;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    const A = { p: gl.getAttribLocation(pr, 'p'), n: gl.getAttribLocation(pr, 'n'), t: gl.getAttribLocation(pr, 't') };
    const U = {}; ['M', 'VP', 'uC', 'uL', 'uSky', 'uGnd', 'uFog', 'uE', 'uTx', 'uA', 'uEm', 'uFn', 'uFf', 'uT', 'uSp'].forEach(k => U[k] = gl.getUniformLocation(pr, k));
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.CULL_FACE);
    const R = { gl, cv };
    R.mesh = (v, idx) => { const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW); return { vb, ib, n: idx.length }; };
    R.tex = (canvas, repeat) => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
      const pow2 = (canvas.width & (canvas.width - 1)) === 0 && (canvas.height & (canvas.height - 1)) === 0;
      if (pow2) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
      else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      const wrap = pow2 && repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
      return t;
    };
    R.free = t => t && gl.deleteTexture(t);
    R.env = { light: [.35, .85, .4], sky: [.75, .85, 1], gnd: [.25, .2, .3], fog: [.1, .1, .2], fn: 30, ff: 90 };
    R.frame = (eye, at, fov = .9) => {
      const w = cv.clientWidth, hh = cv.clientHeight, dpr = Math.min(R.dprCap || 2, W.devicePixelRatio || 1);
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(hh * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(hh * dpr); }
      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const VP = M4.mul(M4.persp(fov, cv.width / cv.height, .1, 400), M4.look(eye, at, [0, 1, 0]));
      gl.uniformMatrix4fv(U.VP, false, VP); gl.uniform3fv(U.uE, eye);
      const L = R.env.light, l = Math.hypot(...L); gl.uniform3fv(U.uL, L.map(v => v / l)); gl.uniform3fv(U.uSky, R.env.sky); gl.uniform3fv(U.uGnd, R.env.gnd); gl.uniform3fv(U.uFog, R.env.fog); gl.uniform1f(U.uFn, R.env.fn); gl.uniform1f(U.uFf, R.env.ff);
      R.VP = VP; R.eye = eye;
    };
    /* o: {c:[r,g,b], tex, txMode(1 مزج،2 ألفا), a, em, sp, cull:false} */
    R.draw = (m, Mx, o = {}) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib);
      gl.enableVertexAttribArray(A.p); gl.vertexAttribPointer(A.p, 3, gl.FLOAT, false, 32, 0);
      if (A.n >= 0) { gl.enableVertexAttribArray(A.n); gl.vertexAttribPointer(A.n, 3, gl.FLOAT, false, 32, 12); }
      if (A.t >= 0) { gl.enableVertexAttribArray(A.t); gl.vertexAttribPointer(A.t, 2, gl.FLOAT, false, 32, 24); }
      gl.uniformMatrix4fv(U.M, false, Mx); gl.uniform3fv(U.uC, o.c || [1, 1, 1]); gl.uniform1f(U.uA, o.a == null ? 1 : o.a); gl.uniform1f(U.uEm, o.em || 0); gl.uniform1f(U.uSp, o.sp == null ? .3 : o.sp);
      if (o.tex) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o.tex); gl.uniform1i(U.uT, 0); gl.uniform1f(U.uTx, o.txMode || 1); } else gl.uniform1f(U.uTx, 0);
      if (o.cull === false) gl.disable(gl.CULL_FACE);
      if (o.a != null && o.a < 1 || o.txMode >= 2) gl.depthMask(false);
      gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
      gl.depthMask(true); if (o.cull === false) gl.enable(gl.CULL_FACE);
    };
    /* إسقاط نقطة ثلاثية الأبعاد إلى الشاشة (بكسل CSS) */
    R.project = (x, y, z) => { const m = R.VP, cx = m[0] * x + m[4] * y + m[8] * z + m[12], cy = m[1] * x + m[5] * y + m[9] * z + m[13], cw = m[3] * x + m[7] * y + m[11] * z + m[15]; return { x: (cx / cw * .5 + .5) * cv.clientWidth, y: (1 - (cy / cw * .5 + .5)) * cv.clientHeight, vis: cw > 0 }; };
    return R;
  }
  /* ---------- أشكال ---------- */
  const GEO = {
    box() {
      const v = [], i = []; const F = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]];
      F.forEach(([nx, ny, nz], f) => {
        const u = ny ? [1, 0, 0] : [nz, 0, -nx], vv = ny ? [0, 0, -ny] : [0, 1, 0];
        const b = v.length / 8;
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, c]) => v.push(nx * .5 + u[0] * a * .5 + vv[0] * c * .5, ny * .5 + u[1] * a * .5 + vv[1] * c * .5, nz * .5 + u[2] * a * .5 + vv[2] * c * .5, nx, ny, nz, (a + 1) / 2, (c + 1) / 2));
        i.push(b, b + 1, b + 2, b, b + 2, b + 3);
      });
      return [v, i];
    },
    sphere(sg = 24, rg = 16) { const v = [], i = []; for (let y = 0; y <= rg; y++) for (let x = 0; x <= sg; x++) { const th = y / rg * Math.PI, ph = x / sg * Math.PI * 2, nx = Math.sin(th) * Math.cos(ph), ny = Math.cos(th), nz = Math.sin(th) * Math.sin(ph); v.push(nx * .5, ny * .5, nz * .5, nx, ny, nz, x / sg, 1 - y / rg); } for (let y = 0; y < rg; y++) for (let x = 0; x < sg; x++) { const a = y * (sg + 1) + x, b = a + sg + 1; i.push(a, a + 1, b, b, a + 1, b + 1); } return [v, i]; },
    cyl(sg = 24) { const v = [], i = []; for (let k = 0; k <= sg; k++) { const a = k / sg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); v.push(c * .5, -.5, s * .5, c, 0, s, k / sg, 0, c * .5, .5, s * .5, c, 0, s, k / sg, 1); } for (let k = 0; k < sg; k++) { const a = k * 2; i.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
      [.5, -.5].forEach(yy => { const b = v.length / 8; v.push(0, yy, 0, 0, Math.sign(yy), 0, .5, .5); for (let k = 0; k <= sg; k++) { const a = k / sg * Math.PI * 2; v.push(Math.cos(a) * .5, yy, Math.sin(a) * .5, 0, Math.sign(yy), 0, .5 + Math.cos(a) * .5, .5 + Math.sin(a) * .5); } for (let k = 0; k < sg; k++) yy > 0 ? i.push(b, b + k + 2, b + k + 1) : i.push(b, b + k + 1, b + k + 2); });
      return [v, i]; },
    torus(R = .5, r = .08, s1 = 36, s2 = 12) { const v = [], i = []; for (let a = 0; a <= s1; a++) for (let b = 0; b <= s2; b++) { const u = a / s1 * Math.PI * 2, w = b / s2 * Math.PI * 2, cx = Math.cos(u), sx = Math.sin(u), nx = cx * Math.cos(w), ny = Math.sin(w), nz = sx * Math.cos(w); v.push((R + r * Math.cos(w)) * cx, r * ny, (R + r * Math.cos(w)) * sx, nx, ny, nz, a / s1, b / s2); } for (let a = 0; a < s1; a++) for (let b = 0; b < s2; b++) { const p = a * (s2 + 1) + b, q = p + s2 + 1; i.push(p, q, p + 1, p + 1, q, q + 1); } return [v, i]; },
    quad() { return [[-.5, -.5, 0, 0, 0, 1, 0, 0, .5, -.5, 0, 0, 0, 1, 1, 0, .5, .5, 0, 0, 0, 1, 1, 1, -.5, .5, 0, 0, 0, 1, 0, 1], [0, 1, 2, 0, 2, 3]]; },
    plane(rep = 1) { return [[-.5, 0, .5, 0, 1, 0, 0, 0, .5, 0, .5, 0, 1, 0, rep, 0, .5, 0, -.5, 0, 1, 0, rep, rep, -.5, 0, -.5, 0, 1, 0, 0, rep], [0, 1, 2, 0, 2, 3]]; }
  };
  const kit = R => { const k = {}; Object.keys(GEO).forEach(n => { const [v, i] = GEO[n](); k[n] = R.mesh(v, i); }); const [pv, pi] = GEO.plane(24); k.floor = R.mesh(pv, pi); return k; };

  /* ---------- لوحات النص (عربي RTL) ---------- */
  function wrapLines(c, text, maxW) { const words = String(text).split(/\s+/), lines = []; let cur = ''; words.forEach(w => { const t = cur ? cur + ' ' + w : w; if (c.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }); if (cur) lines.push(cur); return lines; }
  function textCanvas(text, o = {}) {
    const w = o.w || 512, hh = o.h || 256, cv = D.createElement('canvas'); cv.width = w; cv.height = hh; const c = cv.getContext('2d');
    const r = o.r == null ? 36 : o.r;
    if (o.bg) { c.fillStyle = o.bg; c.beginPath(); c.roundRect ? c.roundRect(6, 6, w - 12, hh - 12, r) : c.rect(6, 6, w - 12, hh - 12); c.fill(); if (o.border) { c.lineWidth = 10; c.strokeStyle = o.border; c.stroke(); } }
    if (o.badge) { c.fillStyle = o.badgeBg || '#fff'; c.beginPath(); c.arc(w - 66, hh / 2, 44, 0, 7); c.fill(); c.fillStyle = o.badgeFg || '#111'; c.font = '900 52px Alexandria, Tahoma, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.badge, w - 66, hh / 2 + 3); }
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = o.fg || '#fff';
    const pad = o.badge ? 130 : 30, area = w - pad - 30;
    let size = o.size || 64, lines;
    for (; size > 22; size -= 4) { c.font = `800 ${size}px Alexandria, "Readex Pro", Tahoma, sans-serif`; lines = wrapLines(c, text, area); if (lines.length * size * 1.25 <= hh - 30) break; }
    const lh = size * 1.25, y0 = hh / 2 - (lines.length - 1) * lh / 2, cx = o.badge ? (w - pad + 30) / 2 : w / 2;
    if (o.shadow) { c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 8; c.shadowOffsetY = 3; }
    lines.forEach((l, k) => c.fillText(PF.toAr ? PF.toAr(l) : l, cx, y0 + k * lh));
    return cv;
  }
  const radial = (inner = 'rgba(0,0,0,.55)') => { const cv = D.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'), g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, inner); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return cv; };
  const gridTex = (bg, line, n = 8, w = 3) => { const cv = D.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d'); c.fillStyle = bg; c.fillRect(0, 0, 256, 256); c.strokeStyle = line; c.lineWidth = w; for (let k = 0; k <= n; k++) { const p = k * 256 / n; c.beginPath(); c.moveTo(p, 0); c.lineTo(p, 256); c.moveTo(0, p); c.lineTo(256, p); c.stroke(); } return cv; };

  /* ======================= إطار اللعبة المشترك ======================= */
  const GAMES = {
    run: { ic: '🏃', name: 'عدّاء العلوم', d: 'اركض في نفق المختبر واعبر بوابة الإجابة الصحيحة. التقط ذرات الطاقة وتجنّب البوابات الخاطئة.', c: '#22d3ee', keys: '← → أو ١ ٢ ٣ أو اسحب أو اضغط زر الإجابة' },
    stack: { ic: '🧱', name: 'برج المعرفة', d: 'ابنِ أعلى برج! أسقط الطابق بدقة، وكل إجابة صحيحة تمنحك طابقاً ذهبياً كاملاً.', c: '#f59e0b', keys: 'مسافة / نقرة لإسقاط الطابق' },
    throw: { ic: '🏀', name: 'رمية العالِم', d: 'اسحب الكرة للخلف وأطلقها نحو سلة الإجابة الصحيحة… المقذوفات تتبع قوانين الحركة!', c: '#f97316', keys: 'اسحب وأفلت، أو ١ ٢ ٣ لرمية تلقائية' }
  };
  PF.G3 = GAMES;
  /* المحرّك متاح لألعاب الدروس (gm-3d.js) */
  PF.G3E = { Renderer, kit, textCanvas, M4, hex, hsl, lerp, radial, gridTex, Particles, GEO };
  const scopeName = s => s === 'all' ? 'المنهج كاملاً' : /^U/.test(s) ? 'الوحدة: ' + ((PF.unit(s) || {}).title || s) : /^set:/.test(s) ? 'مجموعة المعلم' : 'الدرس: ' + ((PF.info(s) || {}).title || s);

  PF.routes['3d'] = async ([game, scope]) => {
    if (!game || !GAMES[game]) return hub();
    scope = decodeURIComponent(scope || 'all');
    const wrap = h('div', { class: 'g3w', id: 'g3', style: '--gc:' + GAMES[game].c });
    PF.page(GAMES[game].name + ' ثلاثية الأبعاد', wrap);
    const pool = await PF.poolScope(scope);
    let qs = PF.mcqOnly(pool.items, game === 'stack' ? 4 : 3, game === 'stack' ? 60 : 44);
    if (qs.length < 4) { PF.S.rc(wrap, h('div', { class: 'pf-card' }, '⚠️ لا توجد أسئلة اختيار قصيرة كافية في هذا النطاق.')); return; }
    start(wrap, game, scope, qs, pool.title || scopeName(scope));
  };

  function hub() {
    const ready = PF.READY(), units = PF.CUR().units.filter(u => ready.some(l => l.unit === u.id));
    let sel = PF.get('g3:scope', 'all');
    const scopeSel = h('select', { class: 'pf-in', 'aria-label': 'نطاق الأسئلة', onchange: e => { sel = e.target.value; PF.set('g3:scope', sel); } },
      h('option', { value: 'all' }, '📚 المنهج كاملاً'), units.map(u => h('optgroup', { label: u.title }, h('option', { value: u.id, selected: sel === u.id }, '🧭 الوحدة كاملة: ' + u.title), ready.filter(l => l.unit === u.id).map(l => h('option', { value: l.id, selected: sel === l.id }, '📘 ' + l.code + ' ' + l.title)))),
      (PF.studioSets ? PF.studioSets() : []).map(s => h('option', { value: 'set:' + s.id, selected: sel === 'set:' + s.id }, '🧩 ' + s.title)));
    PF.page('الألعاب ثلاثية الأبعاد', PF.head('🕹️ عالم ثلاثي الأبعاد', 'ألعاب العلوم ثلاثية الأبعاد', 'ألعاب حركية حقيقية تعمل على شاشة الفصل والجوال، وكل حركة فيها تحتاج إجابة علمية صحيحة.', '#22d3ee'),
      h('div', { class: 'pf-card g3-scope' }, h('b', null, '🎯 اختر نطاق الأسئلة:'), scopeSel),
      h('div', { class: 'g3-hub' }, Object.keys(GAMES).map(k => { const g = GAMES[k]; return h('a', { class: 'g3-tile pf-rv', href: '#/3d/' + k + '/' + 'all', style: '--gc:' + g.c, onclick: e => { e.preventDefault(); location.hash = '#/3d/' + k + '/' + encodeURIComponent(sel); } },
        h('canvas', { class: 'g3-prev', 'data-g': k, width: 640, height: 360 }), h('div', { class: 'g3-tin' }, h('span', { class: 'g3-ic' }, g.ic), h('h3', null, g.name), h('p', null, g.d), h('small', null, '⌨️ ' + g.keys), h('span', { class: 'pf-btn pri' }, '▶ العب الآن'))); })));
    /* معاينات حية صغيرة */
    D.querySelectorAll('.g3-prev').forEach(cv => preview(cv, cv.dataset.g));
  }
  function preview(cv, g) {
    let R; try { R = Renderer(cv); } catch (e) { return; } if (!R) return; const K = kit(R); let t0 = performance.now(), alive = true;
    const theme = { run: ['#0e7490', '#22d3ee'], stack: ['#b45309', '#fbbf24'], throw: ['#9a3412', '#fb923c'] }[g];
    R.env.fog = g === 'throw' ? [.1, .06, .03] : [.04, .06, .14]; R.env.fn = 10; R.env.ff = 45;
    (function f(t) {
      if (!alive || !D.body.contains(cv)) return; const s = (t - t0) / 1000;
      const cam = { run: [[Math.sin(s * .35) * 3, 3.2, 6.5], [0, 1.6, -2]], stack: [[Math.sin(s * .4) * 8, 6.5, Math.cos(s * .4) * 8], [0, 2, 0]], throw: [[Math.sin(s * .3) * 2.5, 3.2, 6], [0, 2.6, -1.5]] }[g];
      R.frame(cam[0], cam[1], .85);
      R.draw(K.floor, M4.tr(0, 0, 0, 0, 0, 0, 40), { c: hex(g === 'throw' ? '#b5773d' : '#141b4d') });
      if (g === 'stack') { R.draw(K.cyl, M4.tr(0, -.3, 0, 0, 0, 0, 5, .6, 5), { c: hex('#3b1d5c') }); for (let k = 0; k < 8; k++) R.draw(K.box, M4.tr(Math.sin(k * 1.7) * .12, k * .62 + .3, Math.cos(k * 1.3) * .12, 0, 0, 0, 2.8 - k * .1, .6, 2.8 - k * .1), { c: k === 5 ? [1, .8, .25] : hsl(195 + k * 14, .75, .58), em: k === 5 ? .4 : .05, sp: .6 }); const y = 8 * .62 + .3, x = Math.sin(s * 2) * 3; R.draw(K.box, M4.tr(x, y, 0, 0, 0, 0, 2, .6, 2), { c: hsl(320, .8, .62), em: .15 }); }
      if (g === 'run') { for (let k = -1; k < 6; k++) R.draw(K.box, M4.tr(0, -.2, -k * 4 + (s * 8) % 4, 0, 0, 0, 7, .4, 4), { c: k % 2 ? hex('#1c2566') : hex('#222c7a') }); [-3.6, 3.6].forEach(x => R.draw(K.box, M4.tr(x, .1, -6, 0, 0, 0, .2, .2, 30), { c: [.95, .3, .9], em: 1 })); ['#7c3aed', '#0891b2', '#db2777'].forEach((c, k) => { const x = (1 - k) * 2.3; R.draw(K.box, M4.tr(x - 1, 1.5, -5, 0, 0, 0, .15, 3, .15), { c: [.9, .95, 1], em: .3 }); R.draw(K.box, M4.tr(x + 1, 1.5, -5, 0, 0, 0, .15, 3, .15), { c: [.9, .95, 1], em: .3 }); R.draw(K.box, M4.tr(x, 3.4, -5, 0, 0, 0, 2.1, .9, .1), { c: hex(c), em: .5 }); }); const b = Math.abs(Math.sin(s * 9)) * .15; R.draw(K.box, M4.tr(0, 1.05 + b, 1, 0, 0, 0, .7, .8, .5), { c: [.92, .95, 1] }); R.draw(K.sphere, M4.tr(0, 1.8 + b, 1, 0, 0, 0, .65), { c: [.92, .95, 1], sp: .9 }); R.draw(K.box, M4.tr(0, 1.1 + b, 1.26, 0, 0, 0, .35, .25, .02), { c: hex('#22d3ee'), em: 1.2 }); R.draw(K.torus, M4.tr(2.3, 1.2, -1, Math.PI / 2, s * 3, 0, .9), { c: [1, .8, .2], em: .5 }); }
      if (g === 'throw') { [-2.6, 0, 2.6].forEach((x, k) => { R.draw(K.cyl, M4.tr(x, 1.5, -3.1, 0, 0, 0, .1, 3, .1), { c: [.7, .72, .8] }); R.draw(K.box, M4.tr(x, 3.6, -3, 0, 0, 0, 2, 1.3, .08), { c: hex(['#7c3aed', '#0891b2', '#db2777'][k]), em: .3 }); R.draw(K.torus, M4.tr(x, 2.9, -2.3, 0, 0, 0, 1.1), { c: hex('#f97316'), em: .2 }); }); const tt = (s % 1.6) / 1.6; R.draw(K.sphere, M4.tr(lerp(0, 2.6, tt) * 0, 1.2 + 2.4 * Math.sin(tt * Math.PI) + tt * 1.2, lerp(3, -2.3, tt), s * 6, 0, 0, .55), { c: hex('#ea580c') }); }
      requestAnimationFrame(f);
    })(t0);
  }

  /* ---------- الهيكل العام لكل لعبة: شاشة البداية + HUD + النهاية ---------- */
  function start(wrap, game, scope, qs, title) {
    const g = GAMES[game];
    const cv = h('canvas', { class: 'g3-cv', 'aria-label': 'ساحة اللعب ثلاثية الأبعاد' });
    const hud = h('div', { class: 'g3-hud' }), over = h('div', { class: 'g3-over' });
    const stageEl = h('div', { class: 'g3-stage g3-' + game }, cv, hud, over);
    const fs = () => { D.fullscreenElement ? D.exitFullscreen() : stageEl.requestFullscreen && stageEl.requestFullscreen().catch(() => { }); };
    PF.S.rc(wrap, h('div', { class: 'g3-top' }, h('a', { class: 'pf-btn sm', href: '#/3d' }, '→ كل الألعاب'), h('b', null, g.ic + ' ' + g.name), h('span', { class: 'g3-scope-t' }, title), h('button', { class: 'pf-ib', title: 'ملء الشاشة', onclick: fs }, '⛶')), stageEl);
    let R; try { R = Renderer(cv); } catch (e) { R = null; }
    if (!R) { PF.S.rc(over, h('div', { class: 'g3-card' }, h('h2', null, '⚠️ المتصفح لا يدعم الرسوم ثلاثية الأبعاد (WebGL)'), h('p', null, 'جرّب متصفح Chrome أو Edge حديثاً، أو العب سين جيم والألعاب الأخرى.'))); return; }
    const N = Math.min(PF.get('g3:n', 10), qs.length);
    const intro = () => PF.S.rc(over, h('div', { class: 'g3-card g3-intro' }, h('span', { class: 'g3-big' }, g.ic), h('h2', null, g.name), h('p', null, g.d), h('p', { class: 'g3-keys' }, '⌨️ ' + g.keys),
      h('label', { class: 'g3-n' }, 'عدد الأسئلة: ', h('select', { class: 'pf-in', onchange: e => PF.set('g3:n', +e.target.value) }, [5, 8, 10, 15, 20].filter(n => n <= qs.length || n === 5).map(n => h('option', { value: n, selected: n === N }, toAr(n))))),
      PF.act('▶ ابدأ', () => { over.classList.add('off'); PF.S.rc(over); run(); }, 'pri big')));
    intro(); PF.S.arabize(over);
    function run() {
      const n = Math.min(PF.get('g3:n', 10), qs.length), list = PF.shuffle(qs).slice(0, n);
      const api = { R, cv, hud, over, stageEl, list, title, done: res => finish(res), record: (q, ok) => { try { PF.record(q, ok); } catch (e) { } } };
      ({ run: Runner, stack: Stack, throw: Thrower })[game](api);
    }
    function finish(res) {
      over.classList.remove('off');
      PF.addXP(Math.round(res.score / 50)); if (res.correct >= Math.ceil(res.total * .8)) PF.badge('g3' + game, 'بطل ' + g.name);
      PF.S.sfx.win(); PF.S.confetti && res.correct > res.total / 2 && PF.S.confetti(120);
      PF.S.rc(over, h('div', { class: 'g3-card g3-end' }, h('span', { class: 'g3-big' }, res.total && res.correct >= res.total * .8 ? '🏆' : res.correct >= res.total / 2 ? '🥈' : '💪'),
        h('h2', null, res.head || 'انتهت الجولة!'), h('div', { class: 'g3-stats' }, h('div', null, h('b', null, toAr(res.score)), h('small', null, 'النقاط')), h('div', null, h('b', null, toAr(res.correct) + '/' + toAr(res.total)), h('small', null, 'إجابات صحيحة')), res.extra ? h('div', null, h('b', null, res.extra[0]), h('small', null, res.extra[1])) : null),
        res.wrong.length ? h('details', { class: 'g3-rev', open: true }, h('summary', null, '📝 راجع ما فاتك (' + toAr(res.wrong.length) + ')'), h('ul', null, res.wrong.map(q => h('li', null, h('b', null, q.q), h('span', null, '✅ ' + q.opts[q.ai]), q.why ? h('small', null, '💡 ' + q.why) : null)))) : res.total ? h('p', { class: 'g3-perfect' }, '🌟 لا أخطاء… أداء عالِم حقيقي!') : null,
        h('div', { class: 'sj-row' }, PF.act('🔄 العب مرة أخرى', () => { PF.S.rc(over); over.classList.add('off'); run(); }, 'pri big'), PF.btn('🕹️ لعبة أخرى', '#/3d', 'big'))));
      PF.S.arabize(over);
    }
  }
  /* HUD مشترك */
  function hudQ(hud, q, i, n, extra) {
    PF.S.rc(hud, h('div', { class: 'g3-q' }, h('span', { class: 'g3-qn' }, toAr(i + 1) + '/' + toAr(n)), h('b', null, q.q)), extra || null);
    PF.S.arabize(hud);
  }
  const stat = (score, lives, extra) => h('div', { class: 'g3-stat' }, h('span', null, '⭐ ', h('b', null, toAr(score))), lives != null ? h('span', null, '❤️'.repeat(Math.max(0, lives)) + '🖤'.repeat(Math.max(0, 3 - lives))) : null, extra || null);
  const toast = (hud, ok, msg) => { const t = h('div', { class: 'g3-fb ' + (ok ? 'ok' : 'no') }, msg); hud.append(t); PF.S.arabize(t); setTimeout(() => t.remove(), ok ? 1300 : 3200); };
  /* جسيمات */
  function Particles() { const P = []; return { burst(x, y, z, col, n = 26, sp = 6) { for (let k = 0; k < n; k++) P.push({ x, y, z, vx: (Math.random() - .5) * sp, vy: Math.random() * sp * .9 + 1, vz: (Math.random() - .5) * sp, life: 1, c: col, r: Math.random() * 6 }); }, step(dt, R, K, dz = 0) { for (let k = P.length - 1; k >= 0; k--) { const p = P[k]; p.vy -= 12 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += (p.vz + dz) * dt; p.life -= dt * 1.1; p.r += dt * 8; if (p.life <= 0 || p.y < -1) { P.splice(k, 1); continue; } R.draw(K.box, M4.tr(p.x, p.y, p.z, p.r, p.r, 0, .16 * p.life + .05), { c: p.c, em: .8, sp: 0 }); } } }; }
  const loop = (fn, alive) => { let last = performance.now(); (function f(t) { if (!alive()) return; const dt = Math.min(.05, (t - last) / 1000); last = t; fn(dt, t / 1000); requestAnimationFrame(f); })(last); };
  const alive = el => () => D.body.contains(el);

  /* ======================= ١) عدّاء العلوم ======================= */
  function Runner(api) {
    const { R, cv, hud, list } = api, K = kit(R), P = Particles();
    R.env = { light: [.3, .9, .6], sky: [.55, .75, 1], gnd: [.15, .1, .3], fog: hex('#0b1033'), fn: 25, ff: 95 };
    const LX = [2.4, 0, -2.4]; /* المسار ١ (أ) يمين الشاشة */
    const tileT = R.tex(gridTex('#141b4d', '#2d3a8c', 4, 4), true), shadow = R.tex(radial());
    let lane = 1, px = 0, speed = 13, score = 0, lives = 3, qi = 0, correct = 0, wrong = [], t = 0, shake = 0, flash = 0, ended = false;
    const gates = [], coins = [], deco = [];
    for (let k = 0; k < 26; k++) deco.push({ z: -k * 8, side: k % 2 ? 1 : -1, kind: k % 3, hue: (k * 47) % 360 });
    const panelTex = (txt, i, col) => R.tex(textCanvas(txt, { w: 512, h: 256, bg: col, border: 'rgba(255,255,255,.85)', badge: 'أبج'[i], badgeBg: '#fff', badgeFg: '#1e1b4b', size: 60, shadow: true }));
    function spawn() {
      if (qi >= list.length) return;
      const q = list[qi], dist = Math.max(70, speed * Math.min(11, 4 + q.q.length / 14));
      const cols = ['#7c3aed', '#0891b2', '#db2777'];
      gates.push({ q, z: -dist, tex: q.opts.map((o, i) => panelTex(o, i, cols[i])), done: false, i: qi });
      for (let k = 1; k < 7; k++) coins.push({ z: -dist + k * dist / 8, lane: (qi + k) % 3, got: false });
      hudQ(hud, q, qi, list.length, h('div', { class: 'g3-lanes' }, q.opts.map((o, i) => h('button', { type: 'button', class: 'g3-lb', onclick: () => { lane = i; }, }, h('i', null, 'أبج'[i]), o))));
      hud.append(stat(score, lives));
    }
    spawn();
    const key = e => { if (ended) return; if (e.key === 'ArrowRight' || e.key === 'd') lane = Math.max(0, lane - 1); if (e.key === 'ArrowLeft' || e.key === 'a') lane = Math.min(2, lane + 1); const n = '123١٢٣'.indexOf(e.key); if (n >= 0) lane = n % 3; };
    D.addEventListener('keydown', key);
    let sx = null; cv.addEventListener('pointerdown', e => sx = e.clientX); cv.addEventListener('pointerup', e => { if (sx == null) return; const d = e.clientX - sx; if (Math.abs(d) > 30) lane = d > 0 ? Math.max(0, lane - 1) : Math.min(2, lane + 1); else { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width; lane = x > .62 ? 0 : x < .38 ? 2 : 1; } sx = null; });
    const isAlive = alive(cv);
    loop((dt, now) => {
      if (!isAlive()) { D.removeEventListener('keydown', key); return; }
      t += dt; const g = gates.find(x => !x.done);
      const sp = ended ? 0 : speed; px = lerp(px, LX[lane], Math.min(1, dt * 12));
      /* تحريك العالم نحو اللاعب */
      gates.forEach(x => x.z += sp * dt); coins.forEach(c => c.z += sp * dt); deco.forEach(d => { d.z += sp * dt; if (d.z > 12) d.z -= 26 * 8; });
      if (g && g.z > 0 && !g.done) {
        g.done = true; const ok = lane === g.q.ai; api.record(g.q, ok);
        if (ok) { correct++; score += 100 + Math.round(speed * 5); speed = Math.min(26, speed + 1.2); P.burst(LX[lane], 1.6, 0, [.2, 1, .5], 40, 9); PF.S.sfx.ok(); toast(hud, true, '✅ أحسنت! +' + toAr(100 + Math.round(speed * 5))); }
        else { lives--; wrong.push(g.q); shake = .5; flash = 1; P.burst(LX[lane], 1.6, 0, [1, .25, .3], 40, 9); PF.S.sfx.bad(); toast(hud, false, '❌ الصحيح: ' + g.q.opts[g.q.ai] + (g.q.why ? ' — ' + g.q.why : '')); speed = Math.max(11, speed - 1); }
        qi++;
        if (lives <= 0 || qi >= list.length) { ended = true; setTimeout(() => { D.removeEventListener('keydown', key); api.done({ score, correct, total: qi, wrong, head: lives <= 0 ? 'نفدت المحاولات!' : 'وصلت إلى خط النهاية!' }); }, 1400); }
        else setTimeout(spawn, 900);
      }
      coins.forEach(c => { if (!c.got && Math.abs(c.z) < .8 && c.lane === lane) { c.got = true; score += 10; PF.S.sfx.tick(); P.burst(LX[c.lane], 1.2, 0, [1, .85, .2], 8, 4); } });
      for (let k = coins.length - 1; k >= 0; k--) if (coins[k].z > 8) coins.splice(k, 1);
      for (let k = gates.length - 1; k >= 0; k--) if (gates[k].z > 14) { gates[k].tex.forEach(R.free); gates.splice(k, 1); }
      /* الكاميرا */
      shake = Math.max(0, shake - dt); flash = Math.max(0, flash - dt * 2);
      const sh = shake * .4, eye = [px * .55 + Math.sin(now * 40) * sh, 4.2, 7.5], at = [px * .7, 1.4, -10];
      R.frame(eye, at, .95);
      /* الأرضية والمسار */
      const off = (t * sp) % 8;
      for (let k = -2; k < 14; k++) { const z = -k * 8 + off; R.draw(K.box, M4.tr(0, -.25, z, 0, 0, 0, 7.6, .5, 8), { tex: tileT, c: [.6, .65, 1], sp: .5 }); }
      [-1.2, 1.2].forEach(x => R.draw(K.box, M4.tr(x, .02, -40, 0, 0, 0, .08, .04, 120), { c: [.4, .9, 1], em: 1.2 }));
      [-3.9, 3.9].forEach(x => R.draw(K.box, M4.tr(x, .15, -40, 0, 0, 0, .2, .3, 120), { c: [.95, .3, .9], em: 1 }));
      /* زخارف علمية جانبية: أنابيب اختبار مضيئة، ذرات تدور، أعمدة */
      deco.forEach(d => {
        const x = d.side * (7 + (d.kind === 2 ? 2 : 0)), col = hsl(d.hue, .8, .55);
        if (d.kind === 0) { R.draw(K.cyl, M4.tr(x, 2, d.z, 0, 0, 0, 1, 4, 1), { c: [.8, .9, 1], a: .28, sp: .9 }); R.draw(K.cyl, M4.tr(x, 1.3, d.z, 0, 0, 0, .86, 2.5, .86), { c: col, em: .7 }); R.draw(K.sphere, M4.tr(x, 4.1, d.z, 0, 0, 0, 1.05), { c: [.8, .9, 1], a: .25 }); }
        else if (d.kind === 1) { const s = now * 1.5 + d.z; R.draw(K.sphere, M4.tr(x, 3, d.z, 0, 0, 0, .9), { c: col, em: .6 }); for (let o = 0; o < 3; o++) R.draw(K.torus, M4.tr(x, 3, d.z, s + o * 1.05, o * 1.05, s * .5, 2.4), { c: [.75, .85, 1], em: .4 }); }
        else { R.draw(K.box, M4.tr(x, 4, d.z, 0, 0, 0, 1.4, 8, 1.4), { c: [.13, .15, .35] }); R.draw(K.box, M4.tr(x - d.side * .72, 4, d.z, 0, 0, 0, .06, 7.6, .9), { c: col, em: 1.2 }); }
      });
      /* البوابات */
      gates.forEach(gt => {
        LX.forEach((x, i) => {
          if (i >= gt.q.opts.length) return;
          const res = gt.done ? (i === gt.q.ai ? [.2, 1, .45] : [1, .3, .35]) : [.9, .95, 1];
          R.draw(K.box, M4.tr(x - 1.05, 1.6, gt.z, 0, 0, 0, .18, 3.2, .18), { c: res, em: gt.done ? .8 : .3 });
          R.draw(K.box, M4.tr(x + 1.05, 1.6, gt.z, 0, 0, 0, .18, 3.2, .18), { c: res, em: gt.done ? .8 : .3 });
          R.draw(K.box, M4.tr(x, 3.25, gt.z, 0, 0, 0, 2.3, .16, .18), { c: res, em: gt.done ? .8 : .3 });
          R.draw(K.quad, M4.tr(x, 4.45, gt.z, 0, 0, 0, 2.3, 1.15, 1), { tex: gt.tex[i], txMode: 1, c: [1, 1, 1], em: .55, sp: 0, cull: false });
          R.draw(K.quad, M4.tr(x, 1.6, gt.z - .01, 0, 0, 0, 2, 3, 1), { c: gt.done ? res : [.4, .8, 1], a: gt.done ? .35 : .12, em: 1, sp: 0, cull: false });
        });
      });
      /* ذرات الطاقة */
      coins.forEach(c => { if (c.got) return; R.draw(K.torus, M4.tr(LX[c.lane], 1.2 + Math.sin(now * 4 + c.z) * .15, c.z, Math.PI / 2, now * 3, 0, 1.1), { c: [1, .8, .2], em: .5, sp: .9 }); R.draw(K.sphere, M4.tr(LX[c.lane], 1.2 + Math.sin(now * 4 + c.z) * .15, c.z, 0, 0, 0, .3), { c: [1, .95, .5], em: 1 }); });
      /* الروبوت العدّاء */
      const run = ended ? 0 : now * 12, bob = Math.abs(Math.sin(run)) * .18, tilt = (LX[lane] - px) * .12;
      R.draw(K.quad, M4.tr(px, .03, 0, -Math.PI / 2, 0, 0, 1.6, 1.6, 1), { tex: shadow, txMode: 2, c: [0, 0, 0], sp: 0 });
      const body = [.92, .95, 1], acc = hex('#22d3ee');
      R.draw(K.box, M4.tr(px - .22, .45, Math.sin(run) * .35, Math.sin(run) * .7, 0, 0, .22, .7, .26), { c: [.25, .3, .5] });
      R.draw(K.box, M4.tr(px + .22, .45, -Math.sin(run) * .35, -Math.sin(run) * .7, 0, 0, .22, .7, .26), { c: [.25, .3, .5] });
      R.draw(K.box, M4.tr(px, 1.25 + bob, 0, -.15, 0, tilt, .8, .9, .55), { c: body, sp: .8 });
      R.draw(K.box, M4.tr(px, 1.3 + bob, .29, -.15, 0, tilt, .4, .3, .02), { c: acc, em: 1.2 });
      R.draw(K.box, M4.tr(px - .52, 1.3 + bob, -Math.sin(run) * .25, -Math.sin(run) * .9, 0, tilt, .18, .65, .2), { c: body });
      R.draw(K.box, M4.tr(px + .52, 1.3 + bob, Math.sin(run) * .25, Math.sin(run) * .9, 0, tilt, .18, .65, .2), { c: body });
      R.draw(K.sphere, M4.tr(px, 2.05 + bob, 0, 0, 0, tilt, .72), { c: body, sp: .9 });
      R.draw(K.box, M4.tr(px, 2.07 + bob, .3, 0, 0, tilt, .5, .16, .05), { c: [.05, .07, .2] });
      R.draw(K.sphere, M4.tr(px - .12, 2.08 + bob, .33, 0, 0, 0, .09), { c: acc, em: 1.5 }); R.draw(K.sphere, M4.tr(px + .12, 2.08 + bob, .33, 0, 0, 0, .09), { c: acc, em: 1.5 });
      R.draw(K.cyl, M4.tr(px, 2.5 + bob, 0, 0, 0, 0, .04, .3, .04), { c: [.7, .7, .8] }); R.draw(K.sphere, M4.tr(px, 2.68 + bob, 0, 0, 0, 0, .14), { c: [1, .3, .5], em: 1 });
      P.step(dt, R, K, sp);
      cv.style.boxShadow = flash > 0 ? `inset 0 0 ${120 * flash}px rgba(255,40,60,${.8 * flash})` : '';
      /* إبراز زر المسار المختار */
      hud.querySelectorAll('.g3-lb').forEach((b, i) => b.classList.toggle('on', i === lane));
      const st = hud.querySelector('.g3-stat'), sk = score + '|' + lives; if (st && st.dataset.s !== sk) { const ns = stat(score, lives); ns.dataset.s = sk; st.replaceWith(ns); PF.S.arabize(ns); }
    }, isAlive);
  }

  /* ======================= ٢) برج المعرفة ======================= */
  function Stack(api) {
    const { R, cv, hud, list } = api, K = kit(R), P = Particles();
    R.env = { light: [.5, .9, .3], sky: [1, .92, .85], gnd: [.35, .2, .3], fog: hex('#1f1030'), fn: 30, ff: 80 };
    const BH = .7, base = 4;
    const tower = [{ x: 0, z: 0, w: base, d: base, y: 0, hue: 195 }], falling = [];
    let cur = null, axis = 'x', speed = 2.6, score = 0, lives = 3, qi = 0, correct = 0, wrong = [], placed = 0, camY = 3, ended = false, waiting = false, golden = 0, combo = 0;
    const top = () => tower[tower.length - 1];
    function newBlock() {
      const t = top(); axis = axis === 'x' ? 'z' : 'x';
      const g = golden > 0; if (g) golden--;
      cur = { x: axis === 'x' ? -7 : t.x, z: axis === 'z' ? -7 : t.z, w: g ? Math.max(t.w, base * .9) : t.w, d: g ? Math.max(t.d, base * .9) : t.d, y: t.y + BH, dir: 1, hue: (t.hue + 14) % 360, gold: g };
      if (g) { cur.x = axis === 'x' ? -7 : 0; cur.z = axis === 'z' ? -7 : 0; }
      paintHud();
    }
    function paintHud(q) {
      PF.S.rc(hud, stat(score, lives, h('span', null, '🧱 ', h('b', null, toAr(placed)))));
      if (q) { const box = h('div', { class: 'g3-ask' }, h('div', { class: 'g3-q' }, h('span', { class: 'g3-qn' }, toAr(qi + 1) + '/' + toAr(list.length)), h('b', null, q.q)), h('div', { class: 'g3-opts' }, q.opts.map((o, i) => h('button', { type: 'button', class: 'g3-ob', onclick: e => answer(q, i, e.currentTarget) }, h('i', null, 'أبجد'[i]), o)))); hud.append(box); }
      else if (!ended) hud.append(h('div', { class: 'g3-tip' }, cur && cur.gold ? '✨ طابق ذهبي كامل! أسقطه بدقة' : '👆 اضغط (أو مسافة) لإسقاط الطابق — كل ٣ طوابق سؤال'));
      PF.S.arabize(hud);
    }
    function answer(q, i, btn) {
      if (!waiting) return; waiting = false; const ok = i === q.ai; api.record(q, ok);
      hud.querySelectorAll('.g3-ob').forEach((b, k) => { b.disabled = true; if (k === q.ai) b.classList.add('ok'); });
      if (ok) { correct++; golden = 2; score += 150; PF.S.sfx.ok(); toast(hud, true, '✅ صحيح! طابقان ذهبيان كاملان +١٥٠'); }
      else { btn.classList.add('no'); wrong.push(q); speed += .6; const t = top(); t.w *= .8; t.d *= .8; PF.S.sfx.bad(); toast(hud, false, '❌ الصحيح: ' + q.opts[q.ai] + ' — البرج يضيق والسرعة تزيد!'); }
      qi++;
      setTimeout(() => { if (qi >= list.length) return end('اكتملت الأسئلة!'); newBlock(); }, ok ? 1100 : 2600);
    }
    function end(head) { if (ended) return; ended = true; cur = null; paintHud(); setTimeout(() => api.done({ score, correct, total: qi, wrong, head, extra: [toAr(placed), 'طابقاً'] }), 1500); }
    function drop() {
      if (!cur || waiting || ended) return; const t = top(), k = axis, size = k === 'x' ? 'w' : 'd';
      const delta = cur[k] - t[k], overlap = cur[size] - Math.abs(delta);
      if (overlap <= .05) { falling.push(Object.assign({ vy: 0, rx: 0, vr: 2 }, cur)); cur = null; lives--; PF.S.sfx.bad(); toast(hud, false, '💥 أفلت الطابق!'); combo = 0; if (lives <= 0) return end('سقط البرج!'); setTimeout(newBlock, 700); return; }
      const perfect = Math.abs(delta) < .12;
      if (perfect) { cur[k] = t[k]; combo++; score += 50 + combo * 10; PF.S.sfx.coin(); P.burst(cur.x, cur.y, cur.z, [1, .9, .4], 30, 5); toast(hud, true, '🎯 إسقاط مثالي! ×' + toAr(combo)); }
      else {
        combo = 0; const cut = Math.abs(delta) , piece = Object.assign({}, cur);
        cur[size] = overlap; cur[k] = t[k] + delta / 2;
        piece[size] = cut; piece[k] = cur[k] + Math.sign(delta) * (overlap / 2 + cut / 2);
        falling.push(Object.assign(piece, { vy: 0, rx: 0, vr: Math.sign(delta) * 2.5 })); score += 20; PF.S.sfx.click();
      }
      tower.push(cur); placed++; cur = null;
      if (placed % 3 === 0 && qi < list.length) { waiting = true; paintHud(list[qi]); }
      else setTimeout(newBlock, 250);
    }
    const key = e => { if (e.code === 'Space' || e.key === 'Enter') { e.preventDefault(); drop(); } };
    D.addEventListener('keydown', key); cv.addEventListener('pointerdown', drop);
    api.stageEl.__perfect = () => { if (cur && !waiting) { cur[axis] = top()[axis] + .3; drop(); } };
    newBlock();
    const isAlive = alive(cv), shadow = R.tex(radial('rgba(0,0,0,.6)'));
    loop((dt, now) => {
      if (!isAlive()) { D.removeEventListener('keydown', key); return; }
      if (cur && !waiting) { const k = axis; cur[k] += cur.dir * speed * dt * (1 + placed * .03); if (Math.abs(cur[k]) > 6.5) cur.dir *= -1; }
      api.stageEl.dataset.off = cur && !waiting ? Math.abs(cur[axis] - top()[axis]).toFixed(2) : '';
      camY = lerp(camY, top().y + 3, dt * 2);
      const ang = now * .08 + .8;
      R.frame([Math.sin(ang) * 11.5, camY + 5.5, Math.cos(ang) * 11.5], [0, camY - .6, 0], .85);
      R.draw(K.floor, M4.tr(0, -BH / 2 - .01, 0, 0, 0, 0, 80), { c: hex('#2a1640') });
      R.draw(K.quad, M4.tr(0, -BH / 2, 0, -Math.PI / 2, 0, 0, 9, 9, 1), { tex: shadow, txMode: 2, c: [0, 0, 0], sp: 0 });
      /* قاعدة */
      R.draw(K.cyl, M4.tr(0, -BH / 2 - .4, 0, 0, 0, 0, 7.5, .8, 7.5), { c: hex('#3b1d5c'), sp: .4 });
      R.draw(K.torus, M4.tr(0, -BH / 2 - .02, 0, 0, now * .3, 0, 7.4, 1.6, 7.4), { c: hex('#f472b6'), em: 1 });
      const from = Math.max(0, tower.length - 40);
      for (let k = from; k < tower.length; k++) { const b = tower[k]; R.draw(K.box, M4.tr(b.x, b.y, b.z, 0, 0, 0, b.w, BH, b.d), { c: b.gold ? [1, .8, .25] : hsl(b.hue, .75, .58), em: b.gold ? .35 : .05, sp: .6 }); }
      if (cur) R.draw(K.box, M4.tr(cur.x, cur.y, cur.z, 0, 0, 0, cur.w, BH, cur.d), { c: cur.gold ? [1, .82, .3] : hsl(cur.hue, .8, .62), em: cur.gold ? .5 + Math.sin(now * 8) * .2 : .12, sp: .8 });
      for (let k = falling.length - 1; k >= 0; k--) { const f = falling[k]; f.vy -= 18 * dt; f.y += f.vy * dt; f.rx += f.vr * dt; if (f.y < top().y - 30) { falling.splice(k, 1); continue; } R.draw(K.box, M4.tr(f.x, f.y, f.z, axis === 'z' ? f.rx : 0, 0, axis === 'x' ? -f.rx : 0, f.w, BH, f.d), { c: hsl(f.hue, .6, .5) }); }
      /* نجوم خلفية */
      for (let k = 0; k < 40; k++) { const a = k * 2.4, r = 22 + (k % 5) * 3; R.draw(K.sphere, M4.tr(Math.cos(a) * r, (k * 7.3) % 40 + camY - 10, Math.sin(a) * r, 0, 0, 0, .25), { c: [1, 1, 1], em: 2, sp: 0 }); }
      P.step(dt, R, K);
    }, isAlive);
  }

  /* ======================= ٣) رمية العالِم ======================= */
  function Thrower(api) {
    const { R, cv, hud, list } = api, K = kit(R), P = Particles();
    R.env = { light: [-.3, .9, .5], sky: [1, .95, .88], gnd: [.35, .22, .15], fog: hex('#1a0f0a'), fn: 30, ff: 75 };
    const wood = (() => { const c = D.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); for (let k = 0; k < 8; k++) { x.fillStyle = k % 2 ? '#c2854a' : '#b5773d'; x.fillRect(0, k * 32, 256, 32); for (let j = 0; j < 30; j++) { x.fillStyle = 'rgba(80,40,10,.12)'; x.fillRect(Math.random() * 256, k * 32 + Math.random() * 32, 40 + Math.random() * 60, 1.5); } } x.strokeStyle = 'rgba(60,30,10,.4)'; for (let k = 0; k <= 8; k++) { x.beginPath(); x.moveTo(0, k * 32); x.lineTo(256, k * 32); x.stroke(); } return R.tex(c, true); })();
    const ballTex = (() => { const c = D.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#ea580c'; x.fillRect(0, 0, 256, 128); x.strokeStyle = '#1c0a00'; x.lineWidth = 5; [64, 128, 192].forEach(p => { x.beginPath(); x.moveTo(p, 0); x.lineTo(p, 128); x.stroke(); }); x.beginPath(); x.moveTo(0, 64); x.lineTo(256, 64); x.stroke(); return R.tex(c); })();
    const shadow = R.tex(radial('rgba(0,0,0,.55)'));
    const G = 9.8, START = [0, 2.0, 3.6];
    let hoops = [], ball = null, aim = null, score = 0, qi = 0, correct = 0, wrong = [], tries = 0, ended = false, q = null, trail = [];
    function setup() {
      q = list[qi]; tries = 0; ball = { p: START.slice(), v: [0, 0, 0], fly: false, spin: 0 };
      const xs = q.opts.length === 2 ? [3.2, -3.2] : [5, 0, -5];
      hoops.forEach(hp => R.free(hp.tex));
      hoops = q.opts.map((o, i) => ({ x: xs[i] + (Math.random() - .5) * .6, y: 2.8 + Math.random() * 1, z: -2 - Math.random() * 2.5, r: .62, tex: R.tex(textCanvas(o, { w: 512, h: 256, bg: ['#7c3aed', '#0891b2', '#db2777'][i], border: '#fff', badge: 'أبج'[i], badgeBg: '#fff', badgeFg: '#1e1b4b', size: 60, shadow: true })), hit: 0 }));
      PF.S.rc(hud, h('div', { class: 'g3-q' }, h('span', { class: 'g3-qn' }, toAr(qi + 1) + '/' + toAr(list.length)), h('b', null, q.q)), stat(score, null, h('span', null, '🏀 ', h('b', null, toAr(3 - tries)))), h('div', { class: 'g3-tip g3-tip-up' }, '🖐️ اسحب الكرة للخلف ثم أفلتها… أو اضغط زر الإجابة لرمية تلقائية'), h('div', { class: 'g3-lanes' }, q.opts.map((o, i) => h('button', { type: 'button', class: 'g3-lb', onclick: () => { if (!ball.fly && hoops[i]) launch(solve(hoops[i])); } }, h('i', null, 'أبج'[i]), o))));
      PF.S.arabize(hud);
    }
    /* سرعة ابتدائية تصيب هدفاً (حل تحليلي بزمن طيران ثابت) */
    const solve = (hp, T = 1.15) => [(hp.x - START[0]) / T, (hp.y + .25 - START[1] + .5 * G * T * T) / T, (hp.z - START[2]) / T];
    function launch(v) { if (ball.fly || ended) return; ball.v = v; ball.fly = true; tries++; trail = []; PF.S.sfx.click(); }
    function resolve(i) {
      const ok = i === q.ai; api.record(q, ok); ball.fly = false;
      if (ok) { correct++; score += 120 - (tries - 1) * 30; PF.S.sfx.ok(); P.burst(hoops[i].x, hoops[i].y, hoops[i].z, [.3, 1, .5], 50, 8); toast(hud, true, '🏀 سلة صحيحة! +' + toAr(120 - (tries - 1) * 30)); }
      else { wrong.push(q); PF.S.sfx.bad(); P.burst(hoops[i].x, hoops[i].y, hoops[i].z, [1, .3, .3], 30, 6); toast(hud, false, '❌ سلة خاطئة! الصحيح: ' + q.opts[q.ai] + (q.why ? ' — ' + q.why : '')); }
      hoops[i].hit = ok ? 1 : -1; qi++;
      setTimeout(() => { if (qi >= list.length) { ended = true; api.done({ score, correct, total: qi, wrong, head: 'انتهت المباراة!' }); } else setup(); }, ok ? 1500 : 3200);
    }
    function miss() {
      ball.fly = false;
      if (tries >= 3) { wrong.push(q); api.record(q, false); toast(hud, false, '😮 نفدت الرميات… الصحيح: ' + q.opts[q.ai]); qi++; setTimeout(() => { if (qi >= list.length) { ended = true; api.done({ score, correct, total: qi, wrong, head: 'انتهت المباراة!' }); } else setup(); }, 2600); }
      else { toast(hud, false, '↩️ خارج السلة! بقيت ' + toAr(3 - tries) + ' رميات'); ball.p = START.slice(); ball.v = [0, 0, 0]; const st = hud.querySelector('.g3-stat'); st && st.replaceWith(stat(score, null, h('span', null, '🏀 ', h('b', null, toAr(3 - tries))))); }
    }
    setup();
    /* السحب: الإزاحة على الشاشة ← سرعة */
    const toV = (dx, dy) => { const pw = Math.min(1.6, Math.hypot(dx, dy) / 160); return [-dx / 160 * 4.2, 5 + pw * 6.5, -(3 + pw * 9)]; };
    cv.addEventListener('pointerdown', e => { if (ball.fly || ended) return; aim = { x0: e.clientX, y0: e.clientY, dx: 0, dy: 0 }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => { if (!aim) return; aim.dx = e.clientX - aim.x0; aim.dy = e.clientY - aim.y0; });
    cv.addEventListener('pointerup', () => { if (!aim) return; const a = aim; aim = null; if (Math.hypot(a.dx, a.dy) > 25 && a.dy > 0) launch(toV(a.dx, a.dy)); });
    const key = e => { const n = '123١٢٣'.indexOf(e.key); if (n >= 0 && hoops[n % 3] && !ball.fly) launch(solve(hoops[n % 3])); };
    D.addEventListener('keydown', key);
    const isAlive = alive(cv);
    loop((dt, now) => {
      if (!isAlive()) { D.removeEventListener('keydown', key); return; }
      R.frame([0, 4.0, 8.4], [0, 2.3, -3], .95);
      /* الملعب */
      R.draw(K.floor, M4.tr(0, 0, -4, 0, 0, 0, 34), { tex: wood, c: [1, 1, 1], sp: .6 });
      R.draw(K.box, M4.tr(0, 6, -16, 0, 0, 0, 40, 14, .5), { c: hex('#1e1b4b') });
      for (let k = -3; k <= 3; k++) R.draw(K.box, M4.tr(k * 5.5, 11.5, -15.7, 0, 0, 0, 2.2, .3, .2), { c: [1, .95, .8], em: 2 });
      R.draw(K.box, M4.tr(0, .01, -4, 0, 0, 0, 14, .02, .12), { c: [1, 1, 1], em: .4 });
      R.draw(K.torus, M4.tr(0, .015, -4, 0, 0, 0, 5, 1, 5), { c: [1, 1, 1], em: .4 });
      /* السلال */
      hoops.forEach((hp, i) => {
        const col = hp.hit === 1 ? [.3, 1, .5] : hp.hit === -1 ? [1, .3, .35] : [1, .45, .1];
        R.draw(K.cyl, M4.tr(hp.x, hp.y / 2 + .6, hp.z - 1.1, 0, 0, 0, .14, hp.y + 1.2, .14), { c: [.7, .72, .8], sp: .9 });
        R.draw(K.box, M4.tr(hp.x, hp.y + .95, hp.z - .95, 0, 0, 0, 3.3, 2, .08), { c: [.95, .97, 1], a: .92 });
        R.draw(K.quad, M4.tr(hp.x, hp.y + 1.05, hp.z - .9, 0, 0, 0, 3, 1.5, 1), { tex: hp.tex, txMode: 1, c: [1, 1, 1], em: .5, sp: 0 });
        R.draw(K.torus, M4.tr(hp.x, hp.y, hp.z, 0, 0, 0, hp.r * 2.05, 1, hp.r * 2.05), { c: col, em: hp.hit ? .9 : .2, sp: 1 });
        for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; R.draw(K.box, M4.tr(hp.x + Math.cos(a) * hp.r * .8, hp.y - .35, hp.z + Math.sin(a) * hp.r * .8, 0, -a, 0, .025, .7, .025), { c: [1, 1, 1], a: .7 }); }
      });
      /* مسار التصويب المتوقع */
      if (aim && !ball.fly && aim.dy > 0) { const v = toV(aim.dx, aim.dy); for (let k = 1; k < 16; k++) { const tt = k * .09, x = START[0] + v[0] * tt, y = START[1] + v[1] * tt - .5 * G * tt * tt, z = START[2] + v[2] * tt; if (y < 0) break; R.draw(K.sphere, M4.tr(x, y, z, 0, 0, 0, .12), { c: [1, 1, 1], em: 1.5, a: 1 - k / 18 }); } }
      /* الكرة */
      if (ball.fly) {
        const prevY = ball.p[1];
        ball.v[1] -= G * dt; ball.p = ball.p.map((p, k) => p + ball.v[k] * dt); ball.spin += dt * 8; trail.push(ball.p.slice()); if (trail.length > 14) trail.shift();
        hoops.forEach((hp, i) => { if (ball.fly && prevY >= hp.y && ball.p[1] < hp.y && ball.v[1] < 0 && Math.hypot(ball.p[0] - hp.x, ball.p[2] - hp.z) < hp.r) resolve(i); });
        if (ball.fly && (ball.p[1] < .3 || ball.p[2] < -15 || Math.abs(ball.p[0]) > 14)) miss();
      }
      trail.forEach((p, k) => R.draw(K.sphere, M4.tr(p[0], p[1], p[2], 0, 0, 0, .25 * k / trail.length), { c: [1, .6, .2], a: .35 * k / trail.length, em: 1 }));
      const bp = ball.p, pull = aim ? Math.min(1, aim.dy / 160) : 0;
      R.draw(K.quad, M4.tr(bp[0], .02, bp[2], -Math.PI / 2, 0, 0, 1.2 - Math.min(.8, bp[1] / 10), 1.2 - Math.min(.8, bp[1] / 10), 1), { tex: shadow, txMode: 2, c: [0, 0, 0], sp: 0 });
      R.draw(K.sphere, M4.tr(bp[0] + (aim ? -aim.dx / 400 : 0), bp[1] - pull * .3, bp[2] + pull * .5, ball.spin, 0, ball.spin * .3, .5), { tex: ballTex, c: [1, 1, 1], sp: .5 });
      P.step(dt, R, K);
    }, isAlive);
  }
})();
