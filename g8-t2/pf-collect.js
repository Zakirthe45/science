/* ============================================================
   جمع النتائج برمز QR (#/collect)
   ١) الطالب: بعد أي لعبة أو واجب تظهر له «بطاقة QR» تحمل نتيجته في رمز قصير موقّع.
   ٢) المعلم: «بوابة الاستلام» تقرأ الرموز بالكاميرا واحدًا تلو الآخر (طابور الصف)
      وتضمّها إلى متابعة الطلاب في جهازه — دون إنترنت ودون حسابات.
   قارئ QR مكتوب بالكامل هنا (الإصدارات ١–٦ وتصحيح الأخطاء Reed–Solomon)،
   ويستخدم BarcodeDetector في المتصفح إن توفّر لأنه أسرع.
   ============================================================ */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF; if (!PF) return;

  /* ======================= قارئ QR ======================= */
  const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
  (() => { let x = 1; for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11D; } for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255]; })();
  const gmul = (a, b) => a && b ? EXP[LOG[a] + LOG[b]] : 0;
  const gdiv = (a, b) => a ? EXP[(LOG[a] + 255 - LOG[b]) % 255] : 0;
  const gpow = (x, p) => EXP[((LOG[x] * p) % 255 + 255) % 255];
  const ginv = x => EXP[255 - LOG[x]];
  const pScale = (p, x) => p.map(c => gmul(c, x));
  const pAdd = (p, q) => { const r = new Array(Math.max(p.length, q.length)).fill(0); p.forEach((c, i) => r[i + r.length - p.length] = c); q.forEach((c, i) => r[i + r.length - q.length] ^= c); return r; };
  const pMul = (p, q) => { const r = new Array(p.length + q.length - 1).fill(0); for (let j = 0; j < q.length; j++) for (let i = 0; i < p.length; i++) r[i + j] ^= gmul(p[i], q[j]); return r; };
  const pEval = (p, x) => { let y = p[0]; for (let i = 1; i < p.length; i++) y = gmul(y, x) ^ p[i]; return y; };
  const pDivRem = (a, b) => { const o = a.slice(); for (let i = 0; i < a.length - (b.length - 1); i++) { const c = o[i]; if (c) for (let j = 1; j < b.length; j++) if (b[j]) o[i + j] ^= gmul(b[j], c); } return o.slice(o.length - (b.length - 1)); };
  function rsCorrect(msg, nsym) {
    const synd = [0]; let bad = false; for (let i = 0; i < nsym; i++) { const s = pEval(msg, gpow(2, i)); synd.push(s); if (s) bad = true; }
    if (!bad) return msg;
    let loc = [1], old = [1];
    for (let i = 0; i < nsym; i++) { const K = i + 1; let delta = synd[K]; for (let j = 1; j < loc.length; j++) delta ^= gmul(loc[loc.length - 1 - j], synd[K - j]); old = old.concat([0]);
      if (delta) { if (old.length > loc.length) { const nl = pScale(old, delta); old = pScale(loc, ginv(delta)); loc = nl; } loc = pAdd(loc, pScale(old, delta)); } }
    while (loc.length && loc[0] === 0) loc.shift();
    const errs = loc.length - 1; if (errs * 2 > nsym) return null;
    const rl = loc.slice().reverse(), pos = [];
    for (let i = 0; i < msg.length; i++) if (pEval(rl, gpow(2, i)) === 0) pos.push(msg.length - 1 - i);
    if (pos.length !== errs) return null;
    const coef = pos.map(p => msg.length - 1 - p);
    let eloc = [1]; coef.forEach(c => { eloc = pMul(eloc, pAdd([1], [gpow(2, c), 0])); });
    const sr = synd.slice().reverse(), evl = pDivRem(pMul(sr, eloc), [1].concat(new Array(eloc.length).fill(0))).reverse();
    const Xs = coef.map(c => gpow(2, c - 255 + 255 * 2)); // = α^c
    const out = msg.slice();
    Xs.forEach((Xi, i) => { const xin = ginv(Xi); let lp = 1; Xs.forEach((Xj, j) => { if (j !== i) lp = gmul(lp, 1 ^ gmul(xin, Xj)); }); let y = pEval(evl.slice().reverse(), xin); y = gmul(Xi, y); if (!lp) return; out[pos[i]] ^= gdiv(y, lp); });
    for (let i = 0; i < nsym; i++) if (pEval(out, gpow(2, i))) return null;
    return out;
  }
  /* جدول الكتل للإصدارات ١–٦: [الإجمالي، {L,M,Q,H: [ec, [[عدد, بيانات], ...]]}] */
  const ECB = { 1: [26, { L: [7, [[1, 19]]], M: [10, [[1, 16]]], Q: [13, [[1, 13]]], H: [17, [[1, 9]]] }], 2: [44, { L: [10, [[1, 34]]], M: [16, [[1, 28]]], Q: [22, [[1, 22]]], H: [28, [[1, 16]]] }],
    3: [70, { L: [15, [[1, 55]]], M: [26, [[1, 44]]], Q: [18, [[2, 17]]], H: [22, [[2, 13]]] }], 4: [100, { L: [20, [[1, 80]]], M: [18, [[2, 32]]], Q: [26, [[2, 24]]], H: [16, [[4, 9]]] }],
    5: [134, { L: [26, [[1, 108]]], M: [24, [[2, 43]]], Q: [18, [[2, 15], [2, 16]]], H: [22, [[2, 11], [2, 12]]] }], 6: [172, { L: [18, [[2, 68]]], M: [16, [[4, 27]]], Q: [24, [[4, 19]]], H: [28, [[4, 15]]] }] };
  const MASKS = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, x => x % 3 === 0, (x, y) => (x + y) % 3 === 0, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => x * y % 2 + x * y % 3 === 0, (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0];
  const FMT = []; for (let d = 0; d < 32; d++) { let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); FMT.push([((d << 10) | r) ^ 0x5412, d]); }
  const LVL = ['M', 'L', 'H', 'Q'];
  const pop = x => { let c = 0; while (x) { c += x & 1; x >>>= 1; } return c; };
  /* يقرأ مصفوفة الوحدات (get(x,y) → 0/1) ويعيد النص */
  function readMatrix(get, dim) {
    const ver = (dim - 17) / 4; if (!ECB[ver]) return null;
    let b1 = 0, b2 = 0; const cb = (x, y, b) => (b << 1) | get(x, y);
    for (let i = 0; i < 6; i++) b1 = cb(i, 8, b1); b1 = cb(7, 8, b1); b1 = cb(8, 8, b1); b1 = cb(8, 7, b1); for (let j = 5; j >= 0; j--) b1 = cb(8, j, b1);
    for (let j = dim - 1; j >= dim - 7; j--) b2 = cb(8, j, b2); for (let i = dim - 8; i < dim; i++) b2 = cb(i, 8, b2);
    let best = null, bd = 99; FMT.forEach(([v, d]) => { const a = Math.min(pop(v ^ b1), pop(v ^ b2)); if (a < bd) { bd = a; best = d; } });
    if (bd > 3) return null;
    const lvl = LVL[(best >> 3) & 3], mask = MASKS[best & 7];
    /* مناطق الأنماط الثابتة */
    const fn = (x, y) => (x <= 8 && y <= 8) || (x >= dim - 8 && y <= 8) || (x <= 8 && y >= dim - 8) || x === 6 || y === 6 || (ver >= 2 && x >= dim - 9 && x <= dim - 5 && y >= dim - 9 && y <= dim - 5);
    const raw = []; let cur = 0, n = 0, up = true;
    for (let j = dim - 1; j > 0; j -= 2) { if (j === 6) j--; for (let c = 0; c < dim; c++) { const y = up ? dim - 1 - c : c; for (let k = 0; k < 2; k++) { const x = j - k; if (fn(x, y)) continue; cur = (cur << 1) | (get(x, y) ^ (mask(x, y) ? 1 : 0)); if (++n === 8) { raw.push(cur); cur = 0; n = 0; } } } up = !up; }
    const [total, T] = ECB[ver], [ec, groups] = T[lvl], blocks = []; groups.forEach(([cnt, nd]) => { for (let i = 0; i < cnt; i++) blocks.push({ nd, cw: [] }); });
    let k = 0; const md = Math.max(...blocks.map(b => b.nd));
    for (let i = 0; i < md; i++) blocks.forEach(b => { if (i < b.nd) b.cw.push(raw[k++]); });
    for (let i = 0; i < ec; i++) blocks.forEach(b => b.cw.push(raw[k++]));
    if (raw.length < total) return null;
    const data = []; for (const b of blocks) { const fixed = rsCorrect(b.cw, ec); if (!fixed) return null; data.push(...fixed.slice(0, b.nd)); }
    /* فك البيانات: بايت / حروف وأرقام / أرقام */
    let bp = 0; const rd = nb => { let v = 0; for (let i = 0; i < nb; i++) { v = (v << 1) | ((data[bp >> 3] >> (7 - (bp & 7))) & 1); bp++; } return v; };
    const AN = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:'; let out = '', bytes = [];
    while (bp + 4 <= data.length * 8) { const mode = rd(4); if (mode === 0) break;
      if (mode === 4) { const c = rd(8); for (let i = 0; i < c; i++) bytes.push(rd(8)); }
      else if (mode === 2) { const c = rd(9); for (let i = 0; i + 1 < c; i += 2) { const v = rd(11); out += AN[Math.floor(v / 45)] + AN[v % 45]; } if (c % 2) out += AN[rd(6)]; }
      else if (mode === 1) { const c = rd(10); let i = 0; for (; i + 3 <= c; i += 3) out += String(rd(10)).padStart(3, '0'); if (c - i === 2) out += String(rd(7)).padStart(2, '0'); else if (c - i === 1) out += String(rd(4)); }
      else break; }
    try { if (bytes.length) out += new TextDecoder().decode(new Uint8Array(bytes)); } catch (e) { return null; }
    return out || null;
  }
  /* حلّ معادلات خطية صغيرة (للتحويل المنظوري) */
  const solve = (A, b) => { const n = b.length; for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]]; if (Math.abs(A[i][i]) < 1e-12) return null; for (let r = i + 1; r < n; r++) { const f = A[r][i] / A[i][i]; for (let c = i; c < n; c++) A[r][c] -= f * A[i][c]; b[r] -= f * b[i]; } } const x = new Array(n); for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let c = i + 1; c < n; c++) s -= A[i][c] * x[c]; x[i] = s / A[i][i]; } return x; };
  const homog = (src, dst) => { const A = [], b = []; for (let i = 0; i < 4; i++) { const [x, y] = src[i], [u, v] = dst[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u); A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v); } const h = solve(A, b); if (!h) return null; return (x, y) => { const w = h[6] * x + h[7] * y + 1; return [(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w]; }; };
  /* البحث عن أنماط المحدِّد الثلاثة في صورة ثنائية */
  function decodeBits(bin, w, h) {
    const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : bin[y * w + x];
    const ok = (s) => { const t = s.reduce((a, b) => a + b, 0); if (t < 7) return false; const m = t / 7, v = m / 1.6; return Math.abs(m - s[0]) < v && Math.abs(m - s[1]) < v && Math.abs(3 * m - s[2]) < 3 * v && Math.abs(m - s[3]) < v && Math.abs(m - s[4]) < v; };
    const cross = (cx, cy, dx, dy, lim) => { if (!at(cx, cy)) return null;
      const walk = (sx, sy) => { let x = cx, y = cy; const r = [0, 0, 0]; for (let k = 0; k < 3; k++) { const want = k === 1 ? 0 : 1; while (at(x, y) === want && x >= 0 && y >= 0 && x < w && y < h) { r[k]++; x += sx; y += sy; if (r[k] > lim) return null; } if (!r[k]) return null; } return r; };
      const f = walk(dx, dy), bk = walk(-dx, -dy); if (!f || !bk) return null; const sz = [bk[2], bk[1], f[0] + bk[0] - 1, f[1], f[2]]; if (!ok(sz)) return null; return { c: (f[0] - bk[0]) / 2, t: sz.reduce((a2, b2) => a2 + b2, 0) }; };
    const C = [];
    const addC = (x, y, m) => { const e = C.find(q => Math.hypot(q.x - x, q.y - y) < Math.max(m, q.m) * 2.5 && Math.abs(q.m - m) < q.m * .6); if (e) { e.x = (e.x * e.n + x) / (e.n + 1); e.y = (e.y * e.n + y) / (e.n + 1); e.m = (e.m * e.n + m) / (e.n + 1); e.n++; } else C.push({ x, y, m, n: 1 }); };
    for (let y = 1; y < h; y += 2) { const runs = []; let c0 = bin[y * w], st0 = 0;
      for (let x = 1; x <= w; x++) { const v = x < w ? bin[y * w + x] : 2; if (v !== c0) { runs.push([c0, x - st0, st0]); c0 = v; st0 = x; } }
      for (let k = 0; k + 4 < runs.length; k++) { if (runs[k][0] !== 1) continue; const sz = [runs[k][1], runs[k + 1][1], runs[k + 2][1], runs[k + 3][1], runs[k + 4][1]]; if (!ok(sz)) continue;
        const m = sz.reduce((a2, b2) => a2 + b2, 0) / 7, cx = Math.round(runs[k + 2][2] + runs[k + 2][1] / 2), vc = cross(cx, y, 0, 1, m * 4); if (!vc) continue;
        const cy = Math.round(y + vc.c), hc = cross(cx, cy, 1, 0, m * 4); if (!hc) continue; addC(cx + hc.c, cy, (vc.t + hc.t) / 14); } }
    const cand = C.filter(c => c.n >= 2).sort((a, b) => b.n - a.n).slice(0, 6); if (cand.length < 3) return null;
    for (let a = 0; a < cand.length; a++) for (let b = a + 1; b < cand.length; b++) for (let c = b + 1; c < cand.length; c++) {
      const P = [cand[a], cand[b], cand[c]], mods = P.map(p => p.m); if (Math.max(...mods) > Math.min(...mods) * 1.5) continue;
      const d = [[0, 1], [0, 2], [1, 2]].map(([i, j]) => Math.hypot(P[i].x - P[j].x, P[i].y - P[j].y)), li = d.indexOf(Math.max(...d)), tl = P[[2, 1, 0][li]], rest = P.filter(p => p !== tl);
      let [tr, bl] = rest; if ((tr.x - tl.x) * (bl.y - tl.y) - (tr.y - tl.y) * (bl.x - tl.x) < 0) [tr, bl] = [bl, tr];
      const m = (tl.m + tr.m + bl.m) / 3, dd = (Math.hypot(tr.x - tl.x, tr.y - tl.y) + Math.hypot(bl.x - tl.x, bl.y - tl.y)) / 2;
      let dim = Math.round(dd / m) + 7; const r = dim & 3; if (r === 0) dim++; else if (r === 2) dim--; else if (r === 3) dim -= 2;
      for (const dimT of [dim, dim + 4, dim - 4]) { if (dimT < 21 || dimT > 41) continue;
        const ux = (tr.x - tl.x) / (dimT - 7), uy = (tr.y - tl.y) / (dimT - 7), vx = (bl.x - tl.x) / (dimT - 7), vy = (bl.y - tl.y) / (dimT - 7);
        let br = [tr.x + bl.x - tl.x, tr.y + bl.y - tl.y], mB = [dimT - 3.5, dimT - 3.5];
        if (dimT > 21) { /* البحث عن نمط المحاذاة قرب موضعه المتوقع */
          const ex = tl.x + ux * (dimT - 10) + vx * (dimT - 10), ey = tl.y + uy * (dimT - 10) + vy * (dimT - 10); let bs = -1, bxy = [ex, ey, 1]; const R = Math.ceil(Math.hypot(ux, uy) * 4);
          for (let yy = -R; yy <= R; yy++) for (let xx = -R; xx <= R; xx++) { const cx = ex + xx, cy = ey + yy; let sc = 0;
            for (let a2 = -2; a2 <= 2; a2++) for (let b2 = -2; b2 <= 2; b2++) { const want = Math.max(Math.abs(a2), Math.abs(b2)) !== 1 ? 1 : 0; if (at(Math.round(cx + ux * a2 + vx * b2), Math.round(cy + uy * a2 + vy * b2)) === want) sc++; }
            if (sc > bs) { bs = sc; bxy = [cx, cy, 1]; } else if (sc === bs) { bxy = [bxy[0] + cx, bxy[1] + cy, bxy[2] + 1]; } }
          bxy = [bxy[0] / bxy[2], bxy[1] / bxy[2]];
          if (bs >= 21) { br = bxy; mB = [dimT - 6.5, dimT - 6.5]; } else { br = [ex, ey]; mB = [dimT - 6.5, dimT - 6.5]; } }
        const H = homog([[3.5, 3.5], [dimT - 3.5, 3.5], [3.5, dimT - 3.5], mB], [[tl.x, tl.y], [tr.x, tr.y], [bl.x, bl.y], br]); if (!H) continue;
        const g = new Uint8Array(dimT * dimT); for (let y = 0; y < dimT; y++) for (let x = 0; x < dimT; x++) { const [px, py] = H(x + .5, y + .5); g[y * dimT + x] = at(Math.round(px), Math.round(py)); }
        const txt = readMatrix((x, y) => g[y * dimT + x], dimT); if (txt) return txt; } }
    return null;
  }
  /* صورة → نص: تحويل ثنائي بعتبة محلية (صورة تكاملية) */
  function decodeImage(img) {
    const { data, width: w, height: h } = img, gray = new Uint8Array(w * h), I = new Float64Array((w + 1) * (h + 1));
    for (let i = 0, j = 0; i < w * h; i++, j += 4) gray[i] = (data[j] * 77 + data[j + 1] * 150 + data[j + 2] * 29) >> 8;
    for (let y = 0; y < h; y++) { let s = 0; for (let x = 0; x < w; x++) { s += gray[y * w + x]; I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + s; } }
    const r = Math.max(8, Math.round(Math.min(w, h) / 16)), bin = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) { const y0 = Math.max(0, y - r), y1 = Math.min(h, y + r + 1); for (let x = 0; x < w; x++) { const x0 = Math.max(0, x - r), x1 = Math.min(w, x + r + 1), sum = I[y1 * (w + 1) + x1] - I[y0 * (w + 1) + x1] - I[y1 * (w + 1) + x0] + I[y0 * (w + 1) + x0], mean = sum / ((x1 - x0) * (y1 - y0)); bin[y * w + x] = gray[y * w + x] < mean - 6 ? 1 : 0; } }
    return decodeBits(bin, w, h);
  }
  W.QRD = { decodeImage, readMatrix };

  /* ======================= رمز النتيجة المختصر ======================= */
  const GMx = () => W.GM;
  const code = s => GMx() ? GMx().code(s) : '';
  const secs = () => (GMx() && GMx().sections ? GMx().sections() : Object.keys(W.STUDENTS_COUNT || W.STUDENTS || {}));
  PF.resultPayload = a => { const si = secs().indexOf(a.sec); if (si < 0 || !(a.i > 0)) return null; const body = ['PQ1', si, a.i, a.L, a.g, Math.round(a.score), a.cor | 0, a.tot | 0, a.pts | 0, a.secs | 0, a.mode === 'off' ? 1 : 0, Math.floor((a.t || Date.now()) / 1000).toString(36)].join('.'); return body + '.' + code('q|' + body); };
  const parse = txt => { const m = /^PQ1\.(\d+)\.(\d+)\.(L\d\d)\.([A-Za-z0-9_-]{1,24})\.(\d+)\.(\d+)\.(\d+)\.(\d+)\.(\d+)\.([01])\.([0-9a-z]+)\.([0-9A-Z]{6})$/.exec(String(txt || '').trim()); if (!m) return null;
    const body = txt.trim().slice(0, txt.trim().lastIndexOf('.')), sec = secs()[+m[1]]; if (!sec) return null;
    const R = GMx() ? GMx().names(sec) : { names: [] }, i = +m[2], name = (R.real && R.names[i - 1]) || ('الطالب رقم ' + String(i).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]));
    return { tk: txt.trim(), ok: code('q|' + body) === m[12], sec, i, name, L: m[3], g: m[4], score: Math.min(100, +m[5]), cor: +m[6], tot: +m[7], pts: +m[8], secs: +m[9], mode: m[10] === '1' ? 'off' : 'tr', t: parseInt(m[11], 36) * 1000 }; };
  PF.parseResultQR = parse;
  /* بطاقة QR للطالب */
  PF.resultQR = a => { const p = PF.resultPayload(a); if (!p || !PF.qrSVG) return null; const box = D.createElement('div'); box.className = 'qc-card';
    box.innerHTML = '<div class="qc-qr">' + PF.qrSVG(p, 220) + '</div><div class="qc-tx"><b>📷 اعرض هذا الرمز لمعلمك</b><span>يقرؤه المعلم بكاميرا جهازه في «بوابة الاستلام» فتُسجَّل نتيجتك فورًا — دون إنترنت.</span></div>'; return box; };

  /* ======================= بوابة الاستلام (المعلم) ======================= */
  const X = W.XS; if (!X) return;
  const el = X.el, AR = X.AR;
  PF.routes.collect = () => {
    let stream = null, timer = 0, busy = false, last = '', lastT = 0;
    const got = [];
    const vid = el('video', { class: 'qc-vid', playsinline: '', muted: '', autoplay: '' }); vid.muted = true;
    const cv = D.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true });
    const vf = el('div', { class: 'qc-vf' }, vid, el('div', { class: 'qc-frame' }, el('i'), el('i'), el('i'), el('i'), el('b', { class: 'qc-laser' })), el('div', { class: 'qc-off' }, X.icn('eye'), el('b', null, 'الكاميرا متوقفة'), el('small', null, 'اضغط «افتح البوابة» وامنح الإذن')), el('div', { class: 'qc-flash' }));
    const list = el('div', { class: 'qc-list' }), cnt = el('b', null, '٠'), msg = el('p', { class: 'sx-msg' }, 'يصطف الطلاب، ويعرض كل طالب بطاقة الـQR من نتيجته أمام الكاميرا.');
    const engine = el('small', { class: 'qc-eng' }, '');
    let bd = null; try { if ('BarcodeDetector' in W) bd = new W.BarcodeDetector({ formats: ['qr_code'] }); } catch (e) { bd = null; }
    const accept = txt => { const now = performance.now(); if (txt === last && now - lastT < 4000) return; last = txt; lastT = now;
      let r = parse(txt); if (!r && GMx()) { const L = GMx().rpRead(txt); r = L[0] && !L[0].bad ? L[0] : null; }
      if (!r) { msg.textContent = 'رمز غير معروف — ليس رمز نتيجة من المنصة.'; msg.className = 'sx-msg warn'; X.snd.bad(); return; }
      const res = GMx() ? GMx().rpImport([r]) : { add: 0, dup: 0 }; const dup = !res.add && res.dup;
      vf.querySelector('.qc-flash').className = 'qc-flash ' + (dup ? 'dup' : 'ok'); setTimeout(() => { const f = vf.querySelector('.qc-flash'); if (f) f.className = 'qc-flash'; }, 600);
      (dup ? X.snd.bad : X.snd.ok)(); if (navigator.vibrate) navigator.vibrate(dup ? [40, 60, 40] : 60);
      got.unshift({ r, dup }); cnt.textContent = AR(got.filter(x => !x.dup).length);
      const inf = PF.info(r.L) || {};
      list.prepend(el('article', { class: 'qc-item' + (dup ? ' dup' : '') + (r.ok ? '' : ' warn') }, el('div', { class: 'qc-sc', style: '--p:' + r.score }, el('b', null, AR(r.score) + '٪')), el('div', null, el('b', null, r.name), el('small', null, 'الشعبة ' + r.sec + ' • الدرس ' + AR(inf.code || '') + ' ' + (inf.title || r.L))), el('em', null, dup ? 'مسجّلة سابقًا' : r.ok ? '✓ استُلمت' : '⚠ رمز معدَّل')));
      msg.textContent = dup ? 'هذه النتيجة مسجّلة من قبل.' : '✓ استُلمت نتيجة ' + r.name + '. التالي!'; msg.className = 'sx-msg ' + (dup ? 'warn' : 'ok'); };
    const tick = async () => { if (!vid.isConnected) return stop(); if (busy || vid.readyState < 2) return; busy = true;
      try { if (bd) { const r = await bd.detect(vid); if (r && r[0]) accept(r[0].rawValue); }
        else { const vw = vid.videoWidth, vh = vid.videoHeight, k = Math.min(1, 640 / Math.max(vw, vh)); cv.width = Math.round(vw * k); cv.height = Math.round(vh * k); g.drawImage(vid, 0, 0, cv.width, cv.height); const t = decodeImage(g.getImageData(0, 0, cv.width, cv.height)); if (t) accept(t); } } catch (e) { }
      busy = false; };
    const stop = () => { clearInterval(timer); timer = 0; if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; vf.classList.remove('on'); };
    const startB = el('button', { type: 'button', class: 'xh-btn', html: X.ic('eye') + '<span>افتح البوابة</span>', onclick: async () => {
      if (timer) { stop(); startB.innerHTML = X.ic('eye') + '<span>افتح البوابة</span>'; return; }
      try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }); vid.srcObject = stream; await vid.play(); vf.classList.add('on'); timer = setInterval(tick, bd ? 160 : 220); startB.innerHTML = X.ic('clock') + '<span>أغلق البوابة</span>'; engine.textContent = bd ? 'القارئ: المدمج في المتصفح' : 'القارئ: قارئ المنصة الداخلي'; X.snd.radar(); }
      catch (e) { msg.textContent = 'لم يُسمح باستخدام الكاميرا. يمكنك لصق رسائل النتائج في المربع أدناه بدلًا من ذلك.'; msg.className = 'sx-msg warn'; } } });
    W.addEventListener('hashchange', stop, { once: true });
    const ta = el('textarea', { class: 'sx-in', rows: 4, placeholder: 'الصق هنا رسالة نتيجة أو أكثر (تحتوي على رمز يبدأ بـ PFR1 أو PQ1)…' });
    const pasteB = X.btn('استورد من النص', () => { const t = ta.value; const qs = (t.match(/PQ1\.[^\s]+/g) || []); qs.forEach(accept); if (GMx()) { const L = GMx().rpRead(t); L.forEach(r => { if (!r.bad) { last = ''; accept(r.tk); } }); } ta.value = ''; }, 'pri');
    const demoQR = () => { const s0 = secs()[0]; const a = { sec: s0, i: 7, L: 'L03', g: 'mill', score: 85, cor: 17, tot: 20, pts: 340, secs: 420, mode: 'tr', t: Date.now() }; const card = PF.resultQR(a); return card ? el('div', { class: 'qc-demo' }, el('small', null, 'هكذا تظهر البطاقة على جهاز الطالب بعد اللعبة أو الواجب:'), card) : null; };
    const qrArt = () => { let q = ''; try { const M = PF.qrMatrix('PQ1.0.7.L03.mill.85.17.20.340.420.0.demo.ABCDEF'), n = M.length, k = 108 / n; M.forEach((r, y) => r.forEach((v, x) => { if (v) q += `<rect x="${(x * k).toFixed(2)}" y="${(y * k).toFixed(2)}" width="${(k + .3).toFixed(2)}" height="${(k + .3).toFixed(2)}"/>`; })); } catch (e) { }
      return X.svg(560, 400, `<defs><linearGradient id="qcb" x1="0" x2="1"><stop offset="0" stop-color="#5eead4" stop-opacity="0"/><stop offset=".5" stop-color="#5eead4" stop-opacity=".55"/><stop offset="1" stop-color="#5eead4" stop-opacity="0"/></linearGradient><filter id="qcs"><feDropShadow dx="0" dy="18" stdDeviation="16" flood-opacity=".55"/></filter></defs>
        <polygon points="190,150 360,110 360,300 190,250" fill="url(#qcb)" opacity=".8"/>
        <g filter="url(#qcs)" transform="rotate(-10 120 200)"><rect x="50" y="70" width="150" height="270" rx="26" fill="#0f172a" stroke="#334155" stroke-width="4"/><rect x="62" y="92" width="126" height="226" rx="14" fill="#f8fafc"/><g transform="translate(71 120)" fill="#0f172a">${q}</g><rect x="80" y="244" width="90" height="10" rx="5" fill="#5eead4"/><rect x="92" y="262" width="66" height="8" rx="4" fill="#cbd5e1"/><circle cx="125" cy="82" r="4" fill="#334155"/></g>
        <g filter="url(#qcs)"><rect x="330" y="90" width="200" height="140" rx="12" fill="#0f172a" stroke="#334155" stroke-width="4"/><rect x="342" y="102" width="176" height="116" rx="6" fill="#06231f"/><circle cx="430" cy="96" r="3" fill="#5eead4"/>
          ${[0, 1, 2].map(i => `<rect x="356" y="${116 + i * 30}" width="148" height="22" rx="7" fill="rgba(94,234,212,${.25 - i * .06})"/><circle cx="490" cy="${127 + i * 30}" r="7" fill="#22c55e"/><path d="M486 ${127 + i * 30}l3 3 5-6" stroke="#fff" stroke-width="2" fill="none"/>`).join('')}
          <path d="M310 230h240l-14 18H324z" fill="#1e293b"/></g>
        <circle cx="430" cy="300" r="34" fill="#22c55e" opacity=".15"/><circle cx="430" cy="300" r="22" fill="#22c55e"/><path d="M419 300l8 8 14-16" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`); };
    X.page('collect', 'بوابة استلام النتائج',
      X.hero({ key: 'collect', chip: ['bolt', 'دون إنترنت ودون حسابات'], small: 'بوابة', big: 'استلام النتائج', lead: 'ينهي الطالب لعبته أو واجبه، فتظهر له بطاقة QR تحمل نتيجته في رمز موقّع. يقف الطلاب في طابور أمام كاميرا جهازك، فتُسجَّل النتائج واحدة تلو الأخرى في «متابعة الطلاب» خلال ثوانٍ.', stats: [['users', '٣٠', 'طالبًا في دقيقتين'], ['lock', 'موقّع', 'يكشف التعديل'], ['bolt', '٠', 'إنترنت مطلوب']], art: qrArt() }),
      el('div', { class: 'qc-main' },
        el('section', { class: 'xpanel qc-gate xs-rv' }, vf, el('div', { class: 'sx-acts' }, startB, engine), msg),
        el('aside', { class: 'xpanel qc-side xs-rv' }, el('div', { class: 'qc-count' }, X.icn('users'), el('div', null, cnt, el('small', null, 'نتيجة استُلمت في هذه الجلسة'))), list, el('a', { class: 'xh-ghost', href: '#/gm-t', html: X.ic('chart') + '<span>افتح متابعة الطلاب</span>' }))),
      el('section', { class: 'xpanel xs-rv' }, el('span', { class: 'sx-k' }, X.icn('book'), 'بديل: لصق رسائل النتائج'), ta, el('div', { class: 'sx-acts' }, pasteB)),
      el('section', { class: 'xpanel xs-rv' }, el('span', { class: 'sx-k' }, X.icn('star'), 'للتجربة'), demoQR(), el('p', { class: 'sx-empty' }, 'كل نتيجة تحمل رمز تحقق؛ فإن عدّل أحد الدرجة أو الرقم ظهرت النتيجة بعلامة «رمز معدَّل». البيانات تُحفظ في جهازك فقط.')));
  };
})();
