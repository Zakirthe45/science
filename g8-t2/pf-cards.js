/* =====================================================
   pf-cards.js — بطاقات الإجابة الورقية بالكاميرا (بلا أجهزة للطلاب)
   كل طالب يحمل بطاقة مطبوعة برمز خاص؛ يدير البطاقة لتصبح الإجابة (أ/ب/ج/د) في الأعلى،
   والمعلم يمسح الصف بكاميرا الحاسوب أو الجوال فتظهر النتائج فوراً.
   المسارات: #/cards   #/cards/print/<sec>/<size>   #/cards/scan/<scope>
   كاشف الرموز مكتوب هنا بالكامل (عتبة تكيفية ← مكوّنات متصلة ← غلاف محدّب ← تحويل منظوري ← فك ٤×٤ بت)
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF;
  const h = (...a) => PF.h(...a), toAr = x => PF.toAr(x);
  const LET = ['أ', 'ب', 'ج', 'د'], LCOL = ['#7c3aed', '#0891b2', '#db2777', '#f59e0b'];

  /* ======================= القاموس: ٤٨ رمزاً بمسافة هامنغ ≥ ٤ بين كل الدورانات ======================= */
  const pc = x => { let n = 0; while (x) { n += x & 1; x >>>= 1; } return n; };
  const bit = (c, r, k) => (c >> (r * 4 + k)) & 1;
  const rot = c => { let o = 0; for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) if (bit(c, 3 - k, r)) o |= 1 << (r * 4 + k); return o; };
  const rots = c => { const a = [c]; for (let i = 0; i < 3; i++) a.push(rot(a[a.length - 1])); return a; };
  const CODES = (() => {
    const acc = [];
    for (let i = 0; i < 65536 && acc.length < 48; i++) {
      const x = (i * 40503 + 12345) & 0xffff, p = pc(x); if (p < 6 || p > 10) continue;
      const R = rots(x); let ok = true;
      for (let a = 0; a < 4 && ok; a++) for (let b = a + 1; b < 4; b++) if (pc(R[a] ^ R[b]) < 4) { ok = false; break; }
      if (ok) for (const y of acc) { for (const r of R) if (pc(r ^ y) < 4) { ok = false; break; } if (!ok) break; }
      if (ok) acc.push(x);
    }
    return acc.map(rots);
  })();
  PF.CARD_CODES = CODES;

  /* ======================= رسم البطاقة (SVG) ======================= */
  /* الشبكة ٦×٦: إطار أسود + ٤×٤ بيانات؛ حرف «أ» في الأعلى في الوضع الأصلي */
  function cardSVG(num, name, sec, px = 300) {
    const c = CODES[num - 1][0], m = 1 / 8; let cells = '';
    for (let r = 0; r < 6; r++) for (let k = 0; k < 6; k++) {
      const border = r === 0 || k === 0 || r === 5 || k === 5, on = border || bit(c, r - 1, k - 1);
      if (on) cells += `<rect x="${(k + 1) * m}" y="${(r + 1) * m}" width="${m + .002}" height="${m + .002}"/>`;
    }
    const t = (txt, x, y, rotd) => `<g transform="translate(${x} ${y}) rotate(${rotd})"><text text-anchor="middle" dominant-baseline="central" font-size=".055" font-weight="800" fill="#334155" font-family="Alexandria,Tahoma,sans-serif">${txt}</text></g>`;
    const lab = (k, x, y, r) => t(LET[k] + '  ' + toAr(num), x, y, r);
    return `<svg viewBox="0 0 1 1" width="${px}" height="${px}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="بطاقة رقم ${num}"><rect width="1" height="1" fill="#fff"/><g fill="#000">${cells}</g>
      ${lab(0, .5, .055, 0)}${lab(1, .945, .5, 90)}${lab(2, .5, .945, 180)}${lab(3, .055, .5, -90)}
      <text x=".5" y=".985" text-anchor="middle" font-size=".022" fill="#94a3b8" font-family="Tahoma">${PF.esc(name || '')} ${PF.esc(sec || '')}</text></svg>`;
  }
  PF.cardSVG = cardSVG;

  /* ======================= الكاشف ======================= */
  function sq2quad(p) {
    const [x0, y0, x1, y1, x2, y2, x3, y3] = p, dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
    const den = dx1 * dy2 - dx2 * dy1 || 1e-9, g = (sx * dy2 - dx2 * sy) / den, hh = (dx1 * sy - sx * dy1) / den;
    const a = x1 - x0 + g * x1, b = x3 - x0 + hh * x3, d = y1 - y0 + g * y1, e = y3 - y0 + hh * y3;
    return (u, v) => { const w = g * u + hh * v + 1; return [(a * u + b * v + x0) / w, (d * u + e * v + y0) / w]; };
  }
  function hull(pts) {
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
    for (const p of pts) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    up.pop(); lo.pop(); return lo.concat(up);
  }
  function quadOf(H) {
    if (H.length < 4) return null;
    let best = 0, A = 0, C = 0;
    for (let i = 0; i < H.length; i++) for (let j = i + 1; j < H.length; j++) { const d = (H[i][0] - H[j][0]) ** 2 + (H[i][1] - H[j][1]) ** 2; if (d > best) { best = d; A = i; C = j; } }
    const a = H[A], c = H[C], side = p => (c[0] - a[0]) * (p[1] - a[1]) - (c[1] - a[1]) * (p[0] - a[0]);
    let bmax = 0, bmin = 0, B = null, Dd = null;
    H.forEach(p => { const s = side(p); if (s > bmax) { bmax = s; B = p; } if (s < bmin) { bmin = s; Dd = p; } });
    if (!B || !Dd) return null;
    /* نرتّب الأركان باتجاه عقارب الساعة على الشاشة ونبدأ من الضلع الأعلى */
    const q = [a, B, c, Dd], cx = q.reduce((s, p) => s + p[0], 0) / 4, cy = q.reduce((s, p) => s + p[1], 0) / 4;
    q.sort((p1, p2) => Math.atan2(p1[1] - cy, p1[0] - cx) - Math.atan2(p2[1] - cy, p2[0] - cx));
    let top = 0, ty = Infinity; for (let k = 0; k < 4; k++) { const m = (q[k][1] + q[(k + 1) % 4][1]) / 2; if (m < ty) { ty = m; top = k; } }
    const o = [0, 1, 2, 3].map(k => q[(top + k) % 4]);
    /* رفض الأشكال غير المربعة */
    const L = [0, 1, 2, 3].map(k => Math.hypot(o[k][0] - o[(k + 1) % 4][0], o[k][1] - o[(k + 1) % 4][1]));
    if (Math.min(...L) / Math.max(...L) < .35) return null;
    return o;
  }
  /* img: {data,width,height} ← [{id, ans, quad}] */
  function detect(img) {
    const Wd = img.width, Ht = img.height, d = img.data, N = Wd * Ht, g = new Uint8Array(N);
    for (let i = 0, j = 0; i < N; i++, j += 4) g[i] = (d[j] * 77 + d[j + 1] * 150 + d[j + 2] * 29) >> 8;
    const W1 = Wd + 1, I = new Float64Array(W1 * (Ht + 1));
    for (let y = 0; y < Ht; y++) { let s = 0; for (let x = 0; x < Wd; x++) { s += g[y * Wd + x]; I[(y + 1) * W1 + x + 1] = I[y * W1 + x + 1] + s; } }
    const r = Math.max(6, Math.round(Math.min(Wd, Ht) / 18)), bin = new Uint8Array(N);
    for (let y = 0; y < Ht; y++) { const y0 = Math.max(0, y - r), y1 = Math.min(Ht, y + r + 1); for (let x = 0; x < Wd; x++) { const x0 = Math.max(0, x - r), x1 = Math.min(Wd, x + r + 1), area = (x1 - x0) * (y1 - y0), s = I[y1 * W1 + x1] - I[y0 * W1 + x1] - I[y1 * W1 + x0] + I[y0 * W1 + x0]; bin[y * Wd + x] = g[y * Wd + x] * area < s * .82 ? 1 : 0; } }
    const lab = new Int32Array(N), comps = [], st = new Int32Array(N); let id = 0;
    for (let i = 0; i < N; i++) {
      if (!bin[i] || lab[i]) continue; id++; let sp = 0, n = 0, mnx = Wd, mxx = 0, mny = Ht, mxy = 0; st[sp++] = i; lab[i] = id;
      while (sp) { const p = st[--sp], x = p % Wd, y = (p - x) / Wd; n++; if (x < mnx) mnx = x; if (x > mxx) mxx = x; if (y < mny) mny = y; if (y > mxy) mxy = y;
        if (x > 0 && bin[p - 1] && !lab[p - 1]) { lab[p - 1] = id; st[sp++] = p - 1; } if (x < Wd - 1 && bin[p + 1] && !lab[p + 1]) { lab[p + 1] = id; st[sp++] = p + 1; }
        if (y > 0 && bin[p - Wd] && !lab[p - Wd]) { lab[p - Wd] = id; st[sp++] = p - Wd; } if (y < Ht - 1 && bin[p + Wd] && !lab[p + Wd]) { lab[p + Wd] = id; st[sp++] = p + Wd; } }
      const bw = mxx - mnx + 1, bh = mxy - mny + 1;
      if (bw >= 16 && bh >= 16 && bw / bh < 3 && bh / bw < 3 && n > bw * bh * .15 && n < bw * bh * .92 && mnx > 1 && mny > 1 && mxx < Wd - 2 && mxy < Ht - 2) comps.push({ id, mnx, mxx, mny, mxy });
    }
    const out = [], seen = {};
    const px = (x, y) => { x = Math.round(x); y = Math.round(y); return x < 0 || y < 0 || x >= Wd || y >= Ht ? 255 : g[y * Wd + x]; };
    comps.forEach(c => {
      const pts = [];
      for (let y = c.mny; y <= c.mxy; y++) { let a = -1, b = -1; for (let x = c.mnx; x <= c.mxx; x++) if (lab[y * Wd + x] === c.id) { if (a < 0) a = x; b = x; } if (a >= 0) { pts.push([a, y]); if (b !== a) pts.push([b + 1, y]); } }
      const q = quadOf(hull(pts)); if (!q) return;
      const H = sq2quad([q[0][0], q[0][1], q[1][0], q[1][1], q[2][0], q[2][1], q[3][0], q[3][1]]);
      const cell = (rr, kk) => { let s = 0; for (const du of [.3, .5, .7]) for (const dv of [.3, .5, .7]) { const p = H((kk + du) / 6, (rr + dv) / 6); s += px(p[0], p[1]); } return s / 9; };
      const vals = []; for (let rr = 0; rr < 6; rr++) for (let kk = 0; kk < 6; kk++) vals.push(cell(rr, kk));
      const quiet = []; for (let k = 0; k < 6; k++) { quiet.push(cell(-1, k), cell(6, k), cell(k, -1), cell(k, 6)); }
      const all = vals.concat(quiet), mn = Math.min(...all), mx = Math.max(...all); if (mx - mn < 35) return;
      const t = (mn + mx) / 2;
      for (let rr = 0; rr < 6; rr++) for (let kk = 0; kk < 6; kk++) if ((rr === 0 || kk === 0 || rr === 5 || kk === 5) && vals[rr * 6 + kk] >= t) return;
      if (quiet.filter(v => v >= t).length < quiet.length * .6) return;
      let bits = 0; for (let rr = 0; rr < 4; rr++) for (let kk = 0; kk < 4; kk++) if (vals[(rr + 1) * 6 + kk + 1] < t) bits |= 1 << (rr * 4 + kk);
      let best = 9, bi = -1, br = 0, second = 9;
      CODES.forEach((R, ci) => R.forEach((code, ri) => { const dd = pc(code ^ bits); if (dd < best) { second = best; best = dd; bi = ci; br = ri; } else if (dd < second) second = dd; }));
      if (best > 1 || second <= best) return;
      if (seen[bi]) return; seen[bi] = 1;
      out.push({ id: bi + 1, ans: (4 - br) % 4, quad: q });
    });
    return out;
  }
  PF.cardDetect = detect;

  /* ======================= الصفحات ======================= */
  const secs = () => Object.keys(W.STUDENTS || {});
  const curSec = () => PF.S.curSec();
  const roster = s => (W.STUDENTS || {})[s] || [];
  const short = n => { const p = String(n).split(/\s+/); return p.length > 1 ? p[0] + ' ' + p[1] : p[0]; };
  PF.cardSessions = () => PF.get('cards:sessions', []);

  PF.routes.cards = async ([mode, a, b]) => {
    if (mode === 'print') return printPage(decodeURIComponent(a || curSec()), b || 'L');
    if (mode === 'scan') return scanPage(decodeURIComponent(a || PF.get('cards:scope', 'all')));
    hub();
  };
  function hub() {
    const ready = PF.READY(), sess = PF.cardSessions();
    let sec = curSec(), scope = PF.get('cards:scope', 'all');
    const secSel = h('select', { class: 'pf-in', onchange: e => sec = e.target.value }, secs().map(s => h('option', { value: s, selected: s === sec }, s + ' (' + toAr(roster(s).length) + ' طالباً)')));
    const scSel = h('select', { class: 'pf-in', onchange: e => { scope = e.target.value; PF.set('cards:scope', scope); } }, h('option', { value: 'oral' }, '🗣️ أسئلة شفهية (أسأل بنفسي)'), h('option', { value: 'all', selected: scope === 'all' }, '📚 المنهج كاملاً'),
      PF.CUR().units.filter(u => ready.some(l => l.unit === u.id)).map(u => h('optgroup', { label: u.title }, h('option', { value: u.id, selected: scope === u.id }, '🧭 ' + u.title), ready.filter(l => l.unit === u.id).map(l => h('option', { value: l.id, selected: scope === l.id }, '📘 ' + l.code + ' ' + l.title)))),
      (PF.studioSets ? PF.studioSets() : []).map(s => h('option', { value: 'set:' + s.id, selected: scope === 'set:' + s.id }, '🧩 ' + s.title)));
    PF.page('بطاقات الإجابة بالكاميرا',
      PF.head('📷 تقويم فوري بلا أجهزة', 'بطاقات الإجابة بالكاميرا', 'كل طالب يرفع بطاقة ورقية… والكاميرا تقرأ إجابات الصف كله في ثوانٍ. لا جوالات للطلاب ولا إنترنت ولا تسجيل دخول.', '#a855f7'),
      h('div', { class: 'cd-steps' }, [['🖨️', 'اطبع البطاقات', 'بطاقة خاصة لكل طالب برقمه في كشف الشعبة. تُطبع مرة واحدة وتُستخدم طوال العام.'], ['🔄', 'الطالب يُدير البطاقة', 'الحرف الذي في الأعلى هو إجابته (أ / ب / ج / د). الحروف صغيرة فلا يرى زميله إجابته.'], ['📷', 'امسح الصف', 'وجّه كاميرا الحاسوب أو الجوال نحو الصف فتظهر الإجابات والنتائج والرسم البياني فوراً.'], ['📊', 'حلّل وعالج', 'تُحفظ كل جلسة وتنتقل تلقائياً إلى «تحليل النتائج والخطط العلاجية».']].map((s, i) => h('div', { class: 'cd-step pf-rv' }, h('b', null, toAr(i + 1)), h('span', null, s[0]), h('h3', null, s[1]), h('p', null, s[2])))),
      h('div', { class: 'pf-card cd-ctl' },
        h('label', null, '👥 الشعبة', secSel), h('label', null, '❓ مصدر الأسئلة', scSel),
        h('div', { class: 'pf-acts' }, PF.act('🖨️ اطبع بطاقات الشعبة (كبيرة)', () => location.hash = '#/cards/print/' + encodeURIComponent(sec) + '/L', ''), PF.act('🖨️ بطاقات متوسطة (٤ في الصفحة)', () => location.hash = '#/cards/print/' + encodeURIComponent(sec) + '/M', ''),
          PF.act('📷 ابدأ جلسة المسح', () => { PF.S.store.set('sec', sec); location.hash = '#/cards/scan/' + encodeURIComponent(scope); }, 'pri big'))),
      h('div', { class: 'cd-demo pf-card' }, h('div', { html: cardSVG(7, 'نموذج', '', 210) }), h('div', null, h('h3', null, 'كيف تُقرأ البطاقة؟'), h('p', null, 'المربع الأسود رمز خاص بالطالب رقم ٧. إذا رفعها والحرف «ب» في الأعلى فإجابته «ب». الكاميرا تميّز الطالب من الرمز والإجابة من اتجاه البطاقة.'), h('p', null, '💡 نصائح: إضاءة جيدة، ولا تغطِّ المربع الأسود بالأصابع، وارفع البطاقة ثابتة ثانيتين. المسافة المناسبة حتى ٥ أمتار بالبطاقة الكبيرة.'))),
      h('h2', { class: 'pf-sec' }, '🗂️ الجلسات السابقة'),
      sess.length ? h('div', { class: 'cd-sess' }, sess.slice().reverse().slice(0, 12).map(s => { const tot = s.qs.reduce((a, q) => a + Object.keys(q.answers).length, 0), ok = s.qs.reduce((a, q) => a + Object.values(q.answers).filter(v => v === q.ai).length, 0);
        return h('div', { class: 'pf-card cd-s' }, h('b', null, s.title), h('small', null, s.date + ' — ' + s.sec + ' — ' + toAr(s.qs.length) + ' أسئلة'), h('div', { class: 'cd-bar' }, h('i', { style: 'width:' + (tot ? Math.round(ok / tot * 100) : 0) + '%' })), h('span', null, 'نسبة الإجابات الصحيحة: ' + toAr(tot ? Math.round(ok / tot * 100) : 0) + '٪'), PF.btn('📊 التحليل', '#/analysis/cards:' + s.id, 'sm')); })) : h('p', { class: 'pf-muted' }, 'لا توجد جلسات بعد.'));
  }

  function printPage(sec, size) {
    const names = roster(sec), n = Math.max(names.length, 30), per = size === 'M' ? 4 : 2;
    const cards = Array.from({ length: Math.min(48, n) }, (_, i) => h('div', { class: 'cd-pc cd-' + size, html: cardSVG(i + 1, names[i] || '', sec, size === 'M' ? 330 : 470) }));
    const pages = []; for (let i = 0; i < cards.length; i += per) pages.push(h('div', { class: 'cd-page cd-' + size }, cards.slice(i, i + per)));
    PF.page('طباعة بطاقات الإجابة', h('div', { class: 'pf-card noprint cd-pbar' }, h('b', null, '🖨️ بطاقات الشعبة ' + sec + ' — ' + toAr(cards.length) + ' بطاقة'), h('p', null, 'الطالب رقم (ن) في كشف الشعبة يأخذ البطاقة رقم (ن). اطبع على ورق مقوّى أبيض، ويفضَّل التغليف (Laminating). لا تُصغّر الطباعة.'),
      h('div', { class: 'pf-acts' }, PF.act('🖨️ طباعة', () => W.print(), 'pri'), PF.btn('→ رجوع', '#/cards', ''))), h('div', { class: 'cd-print' }, pages));
  }

  /* ======================= جلسة المسح ======================= */
  async function scanPage(scope) {
    PF.set('cards:scope', scope);
    let sec = curSec(), names = roster(sec);
    const wrap = h('div', { class: 'cd-scan' }, h('div', { class: 'pf-load' }, '⏳ تجهيز الجلسة…'));
    PF.page('جلسة المسح', wrap);
    let list = [];
    if (scope !== 'oral') { const pool = await PF.poolScope(scope); list = PF.shuffle(PF.mcqOnly(pool.items, 4, 90)); }
    const sess = { id: Date.now().toString(36), date: PF.today(), sec, scope, title: scope === 'oral' ? 'أسئلة شفهية' : (PF.info(scope) || {}).title || (PF.unit(scope) || {}).title || (scope === 'all' ? 'المنهج كاملاً' : 'مجموعة المعلم'), qs: [] };
    let qi = -1, cur = null, stream = null, timer = null, reveal = false, hideLetters = true;
    const video = h('video', { autoplay: true, playsinline: true, muted: true, class: 'cd-video' }), ov = h('canvas', { class: 'cd-ov' }), work = D.createElement('canvas');
    const camBox = h('div', { class: 'cd-cam' }, video, ov, h('div', { class: 'cd-camoff' }, '📷 الكاميرا متوقفة'));
    const qBox = h('div', { class: 'cd-q' }), grid = h('div', { class: 'cd-grid' }), chart = h('div', { class: 'cd-chart' }), cnt = h('div', { class: 'cd-cnt' });
    const camSel = h('select', { class: 'pf-in', 'aria-label': 'الكاميرا', onchange: () => startCam(camSel.value) });
    const fileIn = h('input', { type: 'file', accept: 'image/*', capture: 'environment', hidden: true, onchange: e => { const f = e.target.files[0]; if (f) fromPhoto(f); e.target.value = ''; } });
    const btnScan = PF.act('📷 ابدأ المسح', () => stream ? stopCam() : startCam(camSel.value), 'pri');
    const btnRev = PF.act('👁️ اكشف النتائج', () => doReveal(), 'gold');
    const btnNext = PF.act('⏭️ السؤال التالي', () => next(), '');
    const eyeBtn = PF.act('🙈 الحروف مخفية على الشاشة', e => { hideLetters = !hideLetters; e.currentTarget.textContent = hideLetters ? '🙈 الحروف مخفية على الشاشة' : '👁️ الحروف ظاهرة'; paintGrid(); }, 'sm');
    const secSel = h('select', { class: 'pf-in', onchange: e => { sec = e.target.value; names = roster(sec); sess.sec = sec; PF.S.store.set('sec', sec); paintGrid(); } }, secs().map(s => h('option', { value: s, selected: s === sec }, s)));
    function next() {
      if (cur && Object.keys(cur.answers).length) { if (!sess.qs.includes(cur)) sess.qs.push(cur); save(); }
      reveal = false; qi++;
      if (scope === 'oral') cur = { q: 'السؤال الشفهي ' + toAr(qi + 1), opts: LET.slice(), ai: -1, answers: {}, oral: true };
      else { const q = list[qi]; if (!q) return summary(); cur = { q: q.q, opts: q.opts, ai: q.ai, why: q.why, key: q.key, lesson: q.lesson, obj: q.obj, img: q.img, mark: q.mark, answers: {} }; }
      paintQ(); paintGrid(); PF.S.sfx.click();
    }
    function save() { const all = PF.cardSessions().filter(s => s.id !== sess.id); if (sess.qs.length) all.push(sess); PF.set('cards:sessions', all.slice(-60)); }
    function paintQ() {
      PF.S.rc(qBox, h('div', { class: 'cd-qn' }, (scope === 'oral' ? '🗣️ ' : '❓ السؤال ') + toAr(qi + 1) + (list.length ? ' من ' + toAr(list.length) : '')),
        cur.img ? h('div', { class: 'cd-qimg' }, h('img', { src: cur.img, alt: '' }), cur.mark ? h('span', { class: 'sj-mark', style: `left:${cur.mark.x}%;top:${cur.mark.y}%` }) : null) : null,
        h('h2', null, cur.oral ? 'اطرح سؤالك على الطلاب، واكتب الخيارات على السبورة أ / ب / ج / د' : cur.q),
        h('div', { class: 'cd-opts' }, cur.opts.map((o, i) => h('div', { class: 'cd-o' + (reveal && i === cur.ai ? ' ok' : ''), style: '--lc:' + LCOL[i] }, h('i', null, LET[i]), h('span', null, cur.oral ? 'الخيار ' + LET[i] : o), h('em', null, reveal ? toAr(Object.values(cur.answers).filter(v => v === i).length) : '')))),
        reveal && cur.why ? h('p', { class: 'cd-why' }, '💡 ' + cur.why) : null,
        cur.oral && reveal ? h('div', { class: 'cd-oral' }, h('b', null, 'ما الإجابة الصحيحة؟'), LET.map((l, i) => PF.act(l, () => { cur.ai = i; paintQ(); paintGrid(); save(); }, cur.ai === i ? 'pri' : ''))) : null);
      PF.S.arabize(qBox);
    }
    function paintGrid() {
      const n = Math.max(names.length, 0), ans = cur ? cur.answers : {}, got = Object.keys(ans).length;
      PF.S.rc(cnt, h('b', null, toAr(got)), ' / ' + toAr(n) + ' أجابوا');
      PF.S.rc(grid, names.map((nm, i) => { const a = ans[i + 1], has = a != null, ok = reveal && cur.ai >= 0 && a === cur.ai;
        return h('div', { class: 'cd-t' + (has ? ' got' : '') + (reveal && has ? (ok ? ' ok' : ' no') : ''), title: nm }, h('b', null, toAr(i + 1)), h('span', null, short(nm)), has ? h('em', { style: '--lc:' + LCOL[a] }, reveal || !hideLetters ? LET[a] : '✓') : null); }));
      if (reveal && cur) { const cs = cur.opts.map((o, i) => Object.values(ans).filter(v => v === i).length), mx = Math.max(1, ...cs); PF.S.rc(chart, cur.opts.map((o, i) => { const c = cs[i]; return h('div', { class: 'cd-cb' + (i === cur.ai ? ' ok' : ''), style: '--lc:' + LCOL[i] }, h('div', { class: 'cd-cbar', style: 'height:' + Math.round(c / mx * 82) + '%' }, h('b', null, toAr(c))), h('i', null, LET[i])); })); }
      else PF.S.rc(chart);
      PF.S.arabize(grid);
    }
    function doReveal() { if (!cur) return; reveal = true; stopCam(); PF.S.sfx.ok(); paintQ(); paintGrid(); if (!sess.qs.includes(cur) && Object.keys(cur.answers).length) sess.qs.push(cur); save(); const c = Object.values(cur.answers).filter(v => v === cur.ai).length, t = Object.keys(cur.answers).length; if (t && c / t >= .8) PF.S.confetti && PF.S.confetti(80); }
    function onDetect(res) {
      if (!cur || reveal) return; let added = false;
      res.forEach(r => { if (r.id > names.length && names.length) return; const prev = cur.answers[r.id]; if (prev !== r.ans) { cur.answers[r.id] = r.ans; added = true; } });
      if (added) { PF.S.sfx.tick(); paintGrid(); }
    }
    function drawOv(res, vw, vh) {
      const c = ov.getContext('2d'); ov.width = vw; ov.height = vh; c.clearRect(0, 0, vw, vh); c.lineWidth = Math.max(3, vw / 300);
      res.forEach(r => { c.strokeStyle = '#22c55e'; c.fillStyle = 'rgba(34,197,94,.25)'; c.beginPath(); r.quad.forEach((p, k) => k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); c.stroke();
        const cx = r.quad.reduce((s, p) => s + p[0], 0) / 4, cy = r.quad.reduce((s, p) => s + p[1], 0) / 4; c.fillStyle = '#fff'; c.font = `900 ${Math.max(18, vw / 40)}px Tahoma`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = '#000'; c.lineWidth = 4; const t = toAr(r.id) + (hideLetters ? '' : ' ' + LET[r.ans]); c.strokeText(t, cx, cy); c.fillText(t, cx, cy); });
    }
    function frame() {
      if (!stream || !D.body.contains(video)) return stopCam();
      const vw = video.videoWidth, vh = video.videoHeight; if (!vw) return;
      const sc = Math.min(1, 1600 / vw), w = Math.round(vw * sc), hh = Math.round(vh * sc);
      work.width = w; work.height = hh; const c = work.getContext('2d', { willReadFrequently: true }); c.drawImage(video, 0, 0, w, hh);
      let res = []; try { res = detect(c.getImageData(0, 0, w, hh)); } catch (e) { console.error(e); }
      res.forEach(r => r.quad = r.quad.map(p => [p[0] / sc, p[1] / sc]));
      drawOv(res, vw, vh); onDetect(res);
    }
    async function listCams() { try { const ds = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput'); PF.S.rc(camSel, ds.map((d, i) => h('option', { value: d.deviceId }, d.label || 'كاميرا ' + toAr(i + 1)))); } catch (e) { } }
    async function startCam(devId) {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { PF.S.toast('الكاميرا غير متاحة هنا — استخدم «صورة للصف»'); return; }
      stopCam();
      try { stream = await navigator.mediaDevices.getUserMedia({ video: devId ? { deviceId: { exact: devId }, width: { ideal: 1920 }, height: { ideal: 1080 } } : { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false }); }
      catch (e) { PF.S.toast('تعذّر تشغيل الكاميرا: اسمح للموقع باستخدامها، أو استخدم «صورة للصف»'); stream = null; return; }
      video.srcObject = stream; camBox.classList.add('on'); btnScan.textContent = '⏸️ أوقف المسح'; await video.play().catch(() => { });
      timer = setInterval(frame, 220); listCams();
    }
    function stopCam() { clearInterval(timer); timer = null; if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; camBox.classList.remove('on'); btnScan.textContent = '📷 ابدأ المسح'; }
    function fromPhoto(f) {
      const im = new Image(); im.onload = () => { const sc = Math.min(1, 2200 / im.width), w = Math.round(im.width * sc), hh = Math.round(im.height * sc); work.width = w; work.height = hh; const c = work.getContext('2d'); c.drawImage(im, 0, 0, w, hh); const res = detect(c.getImageData(0, 0, w, hh)); camBox.classList.add('photo'); camBox.style.backgroundImage = `url(${im.src})`; drawOv(res, w, hh); onDetect(res); PF.S.toast('📸 قُرئت ' + toAr(res.length) + ' بطاقة من الصورة', res.length ? 'ok' : ''); };
      im.src = URL.createObjectURL(f);
    }
    function summary() {
      stopCam(); save();
      const per = names.map((nm, i) => { const k = i + 1, t = sess.qs.filter(q => q.answers[k] != null).length, ok = sess.qs.filter(q => q.answers[k] === q.ai).length; return { nm, k, t, ok }; });
      PF.S.rc(wrap, h('div', { class: 'pf-card cd-sum' }, h('h2', null, '🏁 انتهت الجلسة — ' + sess.title), h('p', null, toAr(sess.qs.length) + ' أسئلة — الشعبة ' + sec),
        h('div', { class: 'cd-grid' }, per.map(p => h('div', { class: 'cd-t got ' + (p.t ? (p.ok / p.t >= .7 ? 'ok' : p.ok / p.t >= .5 ? 'mid' : 'no') : ''), title: p.nm }, h('b', null, toAr(p.k)), h('span', null, short(p.nm)), h('em', null, toAr(p.ok) + '/' + toAr(p.t))))),
        h('div', { class: 'pf-acts' }, PF.btn('📊 التحليل والخطط العلاجية', '#/analysis/cards:' + sess.id, 'pri big'), PF.btn('📷 جلسة جديدة', '#/cards', 'big'))));
      PF.S.arabize(wrap);
    }
    PF.S.rc(wrap,
      h('div', { class: 'cd-bar2' }, h('a', { class: 'pf-btn sm', href: '#/cards' }, '→ البطاقات'), h('b', null, '📷 ' + sess.title), h('label', null, 'الشعبة: ', secSel), camSel, eyeBtn, PF.act('🖼️ صورة للصف', () => fileIn.click(), 'sm'), fileIn, PF.act('🏁 إنهاء', () => summary(), 'sm')),
      h('div', { class: 'cd-main' }, h('div', { class: 'cd-left' }, qBox, chart), h('div', { class: 'cd-right' }, camBox, h('div', { class: 'cd-ctl2' }, btnScan, btnRev, btnNext, cnt), grid)));
    if (scope !== 'oral' && !list.length) { PF.S.rc(qBox, h('p', null, 'لا توجد أسئلة اختيار مناسبة في هذا النطاق — اختر «أسئلة شفهية».')); return; }
    next(); listCams();
  }
})();
