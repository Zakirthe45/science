/* =====================================================
   gm-games.js — الألعاب العادية (تعمل على أي جهاز بلا WebGL)
   💰 من سيربح المليون   🏀 رمية نظيفة (Canvas)   🏗️ برج المعرفة (CSS 3D)   🌀 المتاهة (Raycasting)
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF, GM = W.GM;
  if (!PF || !GM) return;
  const h = (...a) => PF.h(...a), toAr = x => PF.toAr(x), F = () => GM.FONT;
  const fmtN = n => toAr(Number(n).toLocaleString('en-US')).replace(/,/g, '٬');
  const LET = ['أ', 'ب', 'ج', 'د'];

  /* ======================= 💰 من سيربح المليون؟ ======================= */
  const PRIZE = [100, 200, 300, 500, 1000, 2000, 4000, 8000, 16000, 32000, 64000, 100000], SAFE = [4, 9];
  GM.IMPL.mil = { run: ctx => new Promise(done => {
    ctx.startMusic('tense'); ctx.n = 12;
    const qs = ctx.qs.slice(0, 12); ctx.n = qs.length;
    let k = 0, banked = 0; const life = { fifty: true, aud: true, call: true };
    const ladder = h('ol', { class: 'ml-ladder', reversed: true }, PRIZE.slice(0, ctx.n).map((p, i) => h('li', { class: SAFE.includes(i) ? 'safe' : '' }, h('span', null, toAr(i + 1)), h('b', null, fmtN(p)))).reverse());
    const qEl = h('div', { class: 'ml-q' }), opts = h('div', { class: 'ml-opts' }), tools = h('div', { class: 'ml-tools' }), act = h('div', { class: 'ml-act' }), extra = h('div', { class: 'ml-extra' });
    ctx.el.append(h('div', { class: 'ml' }, h('div', { class: 'ml-lights' }), h('div', { class: 'ml-main' }, h('div', { class: 'ml-logo' }, '💰', h('b', null, 'من سيربح المليون؟'), h('small', null, ctx.world.name)), tools, qEl, opts, extra, act), ladder));
    const lifeBtn = (key, ic, t, fn) => h('button', { type: 'button', class: 'ml-life', disabled: !life[key], title: t, onclick: () => { if (!life[key]) return; life[key] = false; GM.sfx.whoosh(); fn(); paintTools(); } }, h('i', null, ic), h('small', null, t));
    let pq, sel = -1, hidden = [];
    const paintTools = () => PF.rc(tools, lifeBtn('fifty', '✂️', 'حذف إجابتين', () => { const wr = pq.opts.map((_, j) => j).filter(j => j !== pq.ai); hidden = PF.shuffle(wr).slice(0, Math.max(0, pq.opts.length - 2)); paintOpts(); }),
      lifeBtn('aud', '👥', 'الجمهور', () => { const p = pq.opts.map((_, j) => j === pq.ai ? 40 + Math.random() * 35 - (pq.d - 1) * 8 : Math.random() * 25); hidden.forEach(j => { p[j] = 0; }); const s = p.reduce((a, b) => a + b, 0); PF.rc(extra, h('div', { class: 'ml-aud' }, pq.opts.map((t, j) => h('div', null, h('i', { style: 'height:' + Math.round(p[j] / s * 100) + '%' }), h('b', null, toAr(Math.round(p[j] / s * 100)) + '٪'), h('small', null, LET[j]))))); }),
      lifeBtn('call', '📞', 'اتصال بصديق', () => { PF.rc(extra, h('div', { class: 'ml-call' }, '📞 صديقك يقول: «' + (pq.hint || ('فكّر في مفهوم ' + (pq.c || 'الدرس'))) + '»')); }));
    const paintOpts = () => PF.rc(opts, pq.opts.map((t, j) => h('button', { type: 'button', class: 'ml-opt' + (sel === j ? ' sel' : '') + (hidden.includes(j) ? ' gone' : ''), disabled: hidden.includes(j), onclick: () => { sel = j; GM.sfx.click(); paintOpts(); paintAct(); } }, h('b', null, LET[j] + ':'), h('span', null, t))));
    const paintAct = () => PF.rc(act, h('button', { type: 'button', class: 'gm-btn pri big', disabled: sel < 0, onclick: final }, '✔ إجابة نهائية'), h('button', { type: 'button', class: 'gm-btn', onclick: quit }, '🏳️ انسحب بـ ' + fmtN(k ? PRIZE[k - 1] : 0)));
    const paintLadder = () => [...ladder.children].reverse().forEach((li, i) => { li.classList.toggle('cur', i === k); li.classList.toggle('won', i < k); });
    function show() {
      if (k >= qs.length) return finish(PRIZE[qs.length - 1], true);
      ctx.i = k; ctx.hud(); pq = GM.prep(qs[k]); pq.__t = Date.now(); sel = -1; hidden = [];
      PF.rc(qEl, h('small', null, 'السؤال ' + toAr(k + 1) + ' — على ' + fmtN(PRIZE[k]) + ' نقطة'), h('p', null, pq.q)); PF.rc(extra); paintOpts(); paintTools(); paintAct(); paintLadder(); PF.S.arabize && PF.S.arabize(qEl);
    }
    async function final() {
      if (sel < 0) return; PF.rc(act, h('div', { class: 'ml-wait' }, '…'));
      opts.querySelectorAll('.ml-opt')[sel].classList.add('lock'); GM.sfx.count();
      await new Promise(r => setTimeout(r, 1300));
      opts.querySelectorAll('.ml-opt').forEach((b, j) => { if (j === pq.ai) b.classList.add('ok'); else if (j === sel) b.classList.add('bad'); });
      const ok = await ctx.judge(pq, sel);
      if (ok) { banked = PRIZE[k]; ctx.pts = banked; ctx.hud(); if (SAFE.includes(k)) ctx.float('🛟 محطة آمنة: ' + fmtN(banked), 'gold'); k++; show(); }
      else { const safe = k > 9 ? PRIZE[9] : k > 4 ? PRIZE[4] : 0; finish(safe, false); }
    }
    function quit() { PF.S.ask('الانسحاب الآن بجائزة ' + fmtN(k ? PRIZE[k - 1] : 0) + ' نقطة؟ الأسئلة المتبقية تُحسب غير مُجابة.', () => finish(k ? PRIZE[k - 1] : 0, false, true)); }
    function finish(prize, all, quitted) { ctx.pts = prize; ctx.end({ extra: { '💰 الجائزة': fmtN(prize) + (all ? ' 🏆' : quitted ? ' (انسحاب)' : '') } }); done(); }
    show();
  }) };

  /* ======================= 🏀 رمية نظيفة ======================= */
  GM.IMPL.shot = { run: ctx => new Promise(done => {
    const wrap = h('div', { class: 'sh' }), panel = h('div', { class: 'sh-panel' }), throwBtn = h('button', { type: 'button', class: 'gm-btn pri big sh-throw', hidden: true }, '🏀 ارمِ');
    ctx.el.append(wrap, panel); const G = GM.canvas(wrap, 'gm-cv sh-cv'); wrap.append(throwBtn);
    const wd = ctx.world; let phase = 'idle', meter = 0, mdir = 1, dirV = 0, powV = 0, ball = null, made = 0, throws = 0, three = false, msg = '', lastOk = false;
    const st = { a: 0 };
    const press = () => {
      if (ctx.paused) return;
      if (phase === 'dir') { dirV = meter; phase = 'pow'; meter = 0; mdir = 1; GM.sfx.click(); }
      else if (phase === 'pow') { powV = meter; phase = 'fly'; launch(); GM.sfx.whoosh(); throwBtn.hidden = true; }
    };
    throwBtn.addEventListener('click', press);
    const kd = e => { if (e.code === 'Space' && (phase === 'dir' || phase === 'pow')) { e.preventDefault(); press(); } };
    D.addEventListener('keydown', kd); ctx.cleanup(() => D.removeEventListener('keydown', kd));
    G.cv.addEventListener('pointerdown', press);
    /* الاتجاه: المنطقة الخضراء |x|<0.18 ، القوة: المنطقة الذهبية 0.72–0.88 */
    const inDir = v => Math.abs(v) < .18, inPow = v => v >= .72 && v <= .88;
    function launch() {
      const ok = inDir(dirV) && inPow(powV);
      const ex = dirV * 2.2, pw = (powV - .8) * 2.4;
      ball = { t: 0, dur: 1.15, x0: 0, z0: 0, tx: ok ? 0 : ex, tz: 1 + (ok ? 0 : pw * .6), ok, rim: !ok && Math.abs(ex) < .6 && Math.abs(pw) < .5 };
    }
    let resolveThrow = null;
    const doThrow = (isThree) => new Promise(r => { three = isThree; phase = 'dir'; meter = 0; mdir = 1; throwBtn.hidden = false; msg = isThree ? '🎯 رمية ثلاثية من خط البعيد!' : '🏀 دورك في الرمي'; resolveThrow = r; });
    const stop = GM.loop((dt, t) => {
      st.a = t;
      if (phase === 'dir' || phase === 'pow') { meter += mdir * dt * (phase === 'dir' ? 1.6 : 1.3); if (phase === 'dir') { if (meter > 1) { meter = 1; mdir = -1; } if (meter < -1) { meter = -1; mdir = 1; } } else { if (meter > 1) { meter = 1; mdir = -1; } if (meter < 0) { meter = 0; mdir = 1; } } }
      if (phase === 'fly' && ball) { ball.t += dt / ball.dur; if (ball.t >= 1) { ball.t = 1; phase = 'land'; land(); } }
      draw(t);
    }, ctx); ctx.cleanup(stop);
    function land() {
      throws++; lastOk = ball.ok;
      if (ball.ok) { made++; const p = three ? 30 : 20; ctx.addPts(p); ctx.float(three ? '🎯 ثلاثية! +٣٠' : '🏀 سلة! +٢٠', 'gold'); GM.sfx.coin(); GM.sfx.combo(); }
      else { GM.sfx.bad(); ctx.float(ball.rim ? '😬 ارتطمت بالحلقة' : '💨 رمية طائشة'); }
      const r = resolveThrow; setTimeout(() => { phase = 'idle'; ball = null; msg = ''; r && r(); }, 900);
    }
    function draw(t) {
      const { w, h: H } = G.fit(), c = G.c;
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, wd.sky1); g.addColorStop(.55, wd.sky2); g.addColorStop(.56, wd.ground); g.addColorStop(1, '#05070d'); c.fillStyle = g; c.fillRect(0, 0, w, H);
      /* أضواء الملعب */
      for (let i = 0; i < 6; i++) { const x = w * (i + .5) / 6; const lg = c.createRadialGradient(x, 0, 2, x, 0, H * .5); lg.addColorStop(0, 'rgba(255,255,255,.18)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = lg; c.fillRect(x - H * .5, 0, H, H * .5); }
      /* أرضية منظور */
      const hz = H * .56, cx = w / 2; c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2;
      for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(cx + i * w * .03, hz); c.lineTo(cx + i * w * .25, H); c.stroke(); }
      for (let j = 1; j < 8; j++) { const y = hz + (H - hz) * Math.pow(j / 8, 1.6); c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      c.strokeStyle = wd.c2; c.lineWidth = 4; c.beginPath(); c.ellipse(cx, H * .93, w * .32, H * .1, 0, Math.PI, 0); c.stroke();
      /* السلة */
      const hx = cx, hy = H * .3, s = Math.min(w, H) / 600;
      c.fillStyle = 'rgba(255,255,255,.92)'; c.fillRect(hx - 95 * s, hy - 75 * s, 190 * s, 120 * s); c.strokeStyle = wd.c1; c.lineWidth = 6 * s; c.strokeRect(hx - 95 * s, hy - 75 * s, 190 * s, 120 * s); c.strokeRect(hx - 38 * s, hy - 40 * s, 76 * s, 55 * s);
      c.fillStyle = '#333'; c.fillRect(hx - 6 * s, hy + 45 * s, 12 * s, H * .26);
      c.strokeStyle = '#f97316'; c.lineWidth = 7 * s; c.beginPath(); c.ellipse(hx, hy + 25 * s, 42 * s, 11 * s, 0, 0, 7); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(hx + i * 12 * s, hy + 30 * s); c.lineTo(hx + i * 8 * s, hy + 75 * s); c.stroke(); }
      c.font = `800 ${Math.round(18 * s)}px ${F()}`; c.fillStyle = wd.c1; c.textAlign = 'center'; c.fillText(wd.name, hx, hy - 50 * s);
      /* الكرة */
      let bx = cx, by = H * .86, br = 34 * s;
      if (ball) { const k = ball.t, tx = hx + ball.tx * 120 * s, ty = hy + 25 * s - (ball.tz - 1) * 160 * s; bx = cx + (tx - cx) * k; by = H * .86 + (ty - H * .86) * k - Math.sin(Math.PI * k) * H * .42; br = 34 * s * (1 - .55 * k); }
      const bg = c.createRadialGradient(bx - br * .3, by - br * .3, br * .2, bx, by, br); bg.addColorStop(0, '#ffb066'); bg.addColorStop(1, '#c2410c'); c.fillStyle = bg; c.beginPath(); c.arc(bx, by, br, 0, 7); c.fill();
      c.strokeStyle = '#3b1405'; c.lineWidth = 2; c.beginPath(); c.arc(bx, by, br, 0, 7); c.moveTo(bx - br, by); c.lineTo(bx + br, by); c.moveTo(bx, by - br); c.lineTo(bx, by + br); c.stroke();
      if (ball && ball.ok && ball.t > .85) { c.strokeStyle = '#f97316'; c.lineWidth = 7 * s; c.beginPath(); c.ellipse(hx, hy + 25 * s, 42 * s, 11 * s, 0, 0, Math.PI); c.stroke(); }
      /* المؤشرات */
      if (phase === 'dir' || phase === 'pow') {
        const bw = Math.min(w * .8, 520), x0 = cx - bw / 2, y0 = H * .64;
        c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(x0 - 10, y0 - 34, bw + 20, 74);
        c.font = `800 16px ${F()}`; c.fillStyle = '#fff'; c.fillText(phase === 'dir' ? '① أوقف مؤشر الاتجاه في الأخضر' : '② أوقف مؤشر القوة في الذهبي', cx, y0 - 12);
        c.fillStyle = '#334155'; c.fillRect(x0, y0, bw, 24);
        if (phase === 'dir') { c.fillStyle = '#22c55e'; c.fillRect(cx - bw * .09, y0, bw * .18, 24); const mx = cx + meter * bw / 2; c.fillStyle = '#fff'; c.fillRect(mx - 3, y0 - 6, 6, 36); }
        else { c.fillStyle = '#facc15'; c.fillRect(x0 + bw * .72, y0, bw * .16, 24); const mx = x0 + meter * bw; c.fillStyle = '#fff'; c.fillRect(mx - 3, y0 - 6, 6, 36); }
      }
      if (msg) { c.font = `800 ${Math.round(Math.max(16, 22 * s))}px ${F()}`; c.fillStyle = '#fde68a'; c.fillText(msg, cx, H * .54); }
      c.textAlign = 'start'; c.font = `700 15px ${F()}`; c.fillStyle = '#fff'; c.fillText('🏀 ' + toAr(made) + ' / ' + toAr(throws), 14, H - 14);
    }
    (async () => {
      for (ctx.i = 0; ctx.i < ctx.n; ctx.i++) {
        ctx.hud();
        const ok = await ctx.ask(ctx.qs[ctx.i]);
        if (ctx.done) return;
        if (ok) { ctx.addPts(10); const t3 = (ctx.i + 1) % 3 === 0; await doThrow(t3); if (!lastOk && !ctx.done) { ctx.float('🔁 رمية إضافية: الرمية الطائشة تُعاد مرة واحدة'); await new Promise(r => setTimeout(r, 500)); await doThrow(t3); } }
      }
      ctx.end({ extra: { '🏀 السلال': toAr(made) + ' من ' + toAr(throws) } }); done();
    })();
  }) };

  /* ======================= 🏗️ برج المعرفة (CSS 3D) ======================= */
  GM.IMPL.tower = { run: ctx => new Promise(done => {
    ctx.hearts = 3; ctx.hud();
    const wd = ctx.world, cols = [wd.c1, wd.c2, '#38bdf8', '#a78bfa', '#f472b6', '#34d399', '#fbbf24', '#fb7185'];
    const tower = h('div', { class: 'tw-tower' }), cam = h('div', { class: 'tw-cam' }, h('div', { class: 'tw-base' }, h('b', null, '🏗️ ' + wd.tower)), tower);
    const clouds = h('div', { class: 'tw-clouds' }, [0, 1, 2, 3, 4].map(i => h('i', { style: `--d:${12 + i * 5}s;--y:${8 + i * 14}%;--s:${.6 + i * .15}` })));
    const box = h('div', { class: 'tw', style: `--c1:${wd.c1};--c2:${wd.c2}` }, clouds, h('div', { class: 'tw-sc' }, cam), h('div', { class: 'tw-count' }));
    ctx.el.append(box);
    let floors = 0;
    const face = (cls, t) => h('div', { class: 'tw-f ' + cls }, t || '');
    const addFloor = (c, label) => {
      const f = h('div', { class: 'tw-fl drop', style: `--c:${c};--i:${floors}` }, face('fr', label), face('bk'), face('lt'), face('rt'), face('tp'), face('bt'));
      tower.append(f); floors++; cam.style.setProperty('--h', floors);
      box.querySelector('.tw-count').textContent = '🧱 ' + toAr(floors) + ' طابق';
    };
    (async () => {
      for (ctx.i = 0; ctx.i < ctx.n; ctx.i++) {
        ctx.hud();
        const ok = await ctx.ask(ctx.qs[ctx.i]);
        if (ctx.done) return;
        if (ok) { addFloor(cols[floors % cols.length], ctx.qs[ctx.i].c ? ctx.qs[ctx.i].c.slice(0, 22) : ''); ctx.addPts(10); GM.sfx.coin(); }
        else { ctx.hearts--; ctx.hud(); box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); GM.sfx.heart(); if (ctx.hearts <= 0) { ctx.float('💔 انتهت القلوب'); await new Promise(r => setTimeout(r, 900)); break; } }
      }
      const cor = ctx.ans.filter(a => a.ok).length;
      if (cor >= 10) { tower.append(h('div', { class: 'tw-flag', style: '--n:' + floors }, '🚩')); ctx.float('🚩 رفعت العلم على القمة!', 'gold'); GM.sfx.win(); ctx.addPts(50); await new Promise(r => setTimeout(r, 1600)); }
      ctx.end({ extra: { '🧱 الطوابق': toAr(floors), '🚩 العلم': cor >= 10 ? 'مرفوع' : 'لم يُرفع' } }); done();
    })();
  }) };

  /* ======================= 🌀 المتاهة (منظور الشخص الأول) ======================= */
  function mazeMap(seed, N) {
    /* N خلايا → شبكة 2N+1، توليد DFS ببذرة ثابتة */
    let s = seed; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
    const S = 2 * N + 1, m = Array.from({ length: S }, () => Array(S).fill(1));
    const st = [[0, 0]], seen = new Set(['0,0']); m[1][1] = 0;
    while (st.length) {
      const [x, y] = st[st.length - 1], nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(d => [x + d[0], y + d[1]]).filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N && !seen.has(a + ',' + b));
      if (!nb.length) { st.pop(); continue; }
      const [a, b] = nb[Math.floor(rnd() * nb.length)]; seen.add(a + ',' + b); m[2 * y + 1 + (b - y)][2 * x + 1 + (a - x)] = 0; m[2 * b + 1][2 * a + 1] = 0; st.push([a, b]);
    }
    /* فتحات إضافية قليلة لممرات جانبية */
    for (let k = 0; k < N; k++) { const x = 1 + Math.floor(rnd() * (S - 2)), y = 1 + Math.floor(rnd() * (S - 2)); if (m[y][x] === 1 && ((m[y][x - 1] === 0 && m[y][x + 1] === 0) || (m[y - 1][x] === 0 && m[y + 1][x] === 0))) m[y][x] = 0; }
    return m;
  }
  function bfs(m, a, b) {
    const S = m.length, prev = {}, q = [a], key = p => p[0] + ',' + p[1]; prev[key(a)] = null;
    while (q.length) { const p = q.shift(); if (p[0] === b[0] && p[1] === b[1]) break; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(d => { const n = [p[0] + d[0], p[1] + d[1]]; if (n[0] < 0 || n[1] < 0 || n[0] >= S || n[1] >= S || m[n[1]][n[0]] === 1 || key(n) in prev) return; prev[key(n)] = p; q.push(n); }); }
    const path = []; let c = b; while (c) { path.unshift(c); c = prev[key(c)]; } return path;
  }
  GM.IMPL.maze = { run: ctx => new Promise(done => {
    const wd = ctx.world, N = 7, seed = [...ctx.id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 2147483647 || 7;
    const m = mazeMap(seed, N), S = m.length, start = [1, 1], exit = [S - 2, S - 2];
    const path = bfs(m, start, exit);
    const doorsN = Math.min(8, ctx.qs.length), doors = [];
    for (let k = 1; k <= doorsN; k++) { const p = path[Math.round(k * (path.length - 2) / (doorsN + 1))]; if (p && !doors.some(d => d.x === p[0] && d.y === p[1])) { doors.push({ x: p[0], y: p[1], q: doors.length }); m[p[1]][p[0]] = 2; } }
    m[exit[1]][exit[0]] = 3;
    const onPath = new Set(path.map(p => p[0] + ',' + p[1])); const gems = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) if (m[y][x] === 0 && !onPath.has(x + ',' + y)) { const walls = [m[y - 1][x], m[y + 1][x], m[y][x - 1], m[y][x + 1]].filter(v => v === 1).length; if (walls === 3 && gems.length < 6) gems.push({ x: x + .5, y: y + .5, got: false }); }
    ctx.n = doors.length; ctx.hud();
    const P = { x: 1.5, y: 1.5, a: 0 };
    { const n = path[1]; if (n) P.a = Math.atan2(n[1] + .5 - P.y, n[0] + .5 - P.x); }
    const wrap = h('div', { class: 'mz' }); ctx.el.append(wrap); const G = GM.canvas(wrap, 'gm-cv mz-cv');
    const keys = {}; const kd = e => { const k = e.key.toLowerCase(); if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) { keys[k] = e.type === 'keydown'; e.preventDefault(); } };
    D.addEventListener('keydown', kd); D.addEventListener('keyup', kd); ctx.cleanup(() => { D.removeEventListener('keydown', kd); D.removeEventListener('keyup', kd); });
    const pad = h('div', { class: 'mz-pad' }, [['l', '↰'], ['f', '⬆'], ['r', '↱'], ['b', '⬇']].map(([k, t]) => { const b = h('button', { type: 'button', class: 'mz-b ' + k, 'aria-label': { l: 'استدر يساراً', f: 'تقدّم', r: 'استدر يميناً', b: 'تراجع' }[k] }, t); const on = v => e => { e.preventDefault(); keys['pad' + k] = v; }; b.addEventListener('pointerdown', on(true)); ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, on(false))); return b; }));
    wrap.append(pad, h('div', { class: 'mz-name' }, '🌀 ' + wd.maze));
    let asking = false, opened = 0, won = false, hint = '';
    const cell = (x, y) => (x < 0 || y < 0 || x >= S || y >= S) ? 1 : m[Math.floor(y)][Math.floor(x)];
    const solid = (x, y) => { const v = cell(x, y); return v === 1 || v === 2; };
    async function openDoor(d) {
      asking = true; ctx.i = d.q; ctx.hud();
      const ok = await ctx.ask(ctx.qs[d.q], { label: '🚪 الباب ' + toAr(opened + 1) + ' من ' + toAr(doors.length) });
      if (ctx.done) return;
      m[d.y][d.x] = 0; d.open = true; opened++; GM.sfx.unlock ? GM.sfx.unlock() : GM.sfx.coin();
      if (ok) { ctx.addPts(50); ctx.float('🚪 انفتح الباب! +٥٠', 'gold'); } else ctx.float('🚪 انفتح الباب — راجع التفسير');
      asking = false;
    }
    /* 🧭 بوصلة إرشاد: أقصر طريق إلى الباب التالي ثم البوابة الخضراء (تساعد الطالب ولا تحلّ السؤال عنه) */
    let guide = { path: [], diff: 0 }, gT = 0;
    const regGuide = () => {
      const cur = [Math.floor(P.x), Math.floor(P.y)], nd = doors.filter(d => !d.open).sort((a, b) => a.q - b.q)[0], tgt = nd ? [nd.x, nd.y] : exit;
      const gp = bfs(m, cur, tgt); if (gp.length < 2) { guide = { path: gp, diff: 0 }; return; }
      const nx = gp[1][0] + .5, ny = gp[1][1] + .5; let df = Math.atan2(ny - P.y, nx - P.x) - P.a; while (df > Math.PI) df -= 2 * Math.PI; while (df < -Math.PI) df += 2 * Math.PI;
      guide = { path: gp, diff: df }; wrap.dataset.turn = df.toFixed(2);
    };
    const stop = GM.loop((dt) => {
      if ((gT -= dt) <= 0) { gT = .2; regGuide(); }
      if (!asking && !won) {
        const turn = (keys.arrowleft || keys.a || keys.padl ? -1 : 0) + (keys.arrowright || keys.d || keys.padr ? 1 : 0);
        const mv = (keys.arrowup || keys.w || keys.padf ? 1 : 0) - (keys.arrowdown || keys.s || keys.padb ? 1 : 0);
        P.a += turn * dt * 2.4;
        const sp = mv * dt * 2.6, nx = P.x + Math.cos(P.a) * sp, ny = P.y + Math.sin(P.a) * sp, r = .22;
        if (!solid(nx + Math.sign(nx - P.x) * r, P.y)) P.x = nx;
        if (!solid(P.x, ny + Math.sign(ny - P.y) * r)) P.y = ny;
        /* باب أمامي قريب */
        const fx = P.x + Math.cos(P.a) * .7, fy = P.y + Math.sin(P.a) * .7, d = doors.find(d => !d.open && Math.floor(fx) === d.x && Math.floor(fy) === d.y);
        hint = d ? '🚪 باب ذهبي! اقترب أكثر للإجابة' : '';
        const near = doors.find(d => !d.open && Math.hypot(d.x + .5 - P.x, d.y + .5 - P.y) < 1.05);
        if (near) openDoor(near);
        gems.forEach(g => { if (!g.got && Math.hypot(g.x - P.x, g.y - P.y) < .45) { g.got = true; ctx.addPts(20); ctx.float('💎 جوهرة +٢٠', 'gold'); GM.sfx.coin(); } });
        if (cell(P.x, P.y) === 3 && opened >= doors.length) { won = true; ctx.addPts(100); GM.sfx.win(); ctx.float('🟩 خرجت من المتاهة! +١٠٠', 'gold'); setTimeout(() => { ctx.end({ extra: { '💎 الجواهر': toAr(gems.filter(g => g.got).length) + ' / ' + toAr(gems.length), '🚪 الأبواب': toAr(opened) } }); done(); }, 1200); }
      }
      draw();
    }, ctx); ctx.cleanup(stop);
    const hexRGB = c => { c = c.replace('#', ''); const n = parseInt(c.length === 3 ? c.split('').map(x => x + x).join('') : c, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
    const WALL = hexRGB(wd.c1), WALL2 = hexRGB(wd.c2);
    function draw() {
      const { w, h: H } = G.fit(), c = G.c, cols = Math.min(Math.round(w / 3), 420), cw = w / cols, fov = Math.PI / 3;
      const sky = c.createLinearGradient(0, 0, 0, H / 2); sky.addColorStop(0, wd.sky1); sky.addColorStop(1, wd.sky2); c.fillStyle = sky; c.fillRect(0, 0, w, H / 2);
      const fl = c.createLinearGradient(0, H / 2, 0, H); fl.addColorStop(0, '#05070d'); fl.addColorStop(1, wd.ground); c.fillStyle = fl; c.fillRect(0, H / 2, w, H / 2);
      const zb = new Float32Array(cols);
      for (let i = 0; i < cols; i++) {
        const ra = P.a - fov / 2 + fov * (i + .5) / cols, dx = Math.cos(ra), dy = Math.sin(ra);
        let mx = Math.floor(P.x), my = Math.floor(P.y); const ddx = Math.abs(1 / dx), ddy = Math.abs(1 / dy); let sx, sy, stx, sty, side = 0, v = 0;
        if (dx < 0) { stx = -1; sx = (P.x - mx) * ddx; } else { stx = 1; sx = (mx + 1 - P.x) * ddx; }
        if (dy < 0) { sty = -1; sy = (P.y - my) * ddy; } else { sty = 1; sy = (my + 1 - P.y) * ddy; }
        for (let k = 0; k < 64; k++) { if (sx < sy) { sx += ddx; mx += stx; side = 0; } else { sy += ddy; my += sty; side = 1; } v = (mx < 0 || my < 0 || mx >= S || my >= S) ? 1 : m[my][mx]; if (v === 1 || v === 2 || v === 3) break; }
        let dist = side === 0 ? sx - ddx : sy - ddy; dist *= Math.cos(ra - P.a); dist = Math.max(.05, dist); zb[i] = dist;
        const hh = Math.min(H * 3, H / dist), y0 = (H - hh) / 2;
        let col = v === 2 ? [250, 204, 21] : v === 3 ? [34, 197, 94] : (((mx + my) % 3 === 0) ? WALL2 : WALL);
        const hitX = side === 0 ? P.y + dist * dy : P.x + dist * dx, fr = hitX - Math.floor(hitX), seam = fr < .04 || fr > .96;
        const shade = Math.max(.18, 1 - dist / 9) * (side ? .78 : 1) * (seam ? .6 : 1);
        c.fillStyle = `rgb(${col[0] * shade | 0},${col[1] * shade | 0},${col[2] * shade | 0})`; c.fillRect(i * cw, y0, cw + 1, hh);
        if (v === 2 && hh > 40) { c.fillStyle = `rgba(120,53,15,${shade})`; if (Math.abs(fr - .5) < .05) c.fillRect(i * cw, y0, cw + 1, hh); if (fr > .7 && fr < .76) c.fillRect(i * cw, y0 + hh * .48, cw + 1, hh * .06); }
      }
      /* الجواهر (لوحات) */
      gems.filter(g => !g.got).forEach(g => {
        const dx = g.x - P.x, dy = g.y - P.y, d = Math.hypot(dx, dy); let ang = Math.atan2(dy, dx) - P.a; while (ang > Math.PI) ang -= 2 * Math.PI; while (ang < -Math.PI) ang += 2 * Math.PI;
        if (Math.abs(ang) > fov / 2 + .2 || d < .2) return; const sxp = (ang / fov + .5) * w, size = H / d * .35, col = Math.floor(sxp / cw);
        if (col >= 0 && col < cols && zb[col] < d) return;
        c.font = `${Math.round(size)}px serif`; c.textAlign = 'center'; c.fillText('💎', sxp, H / 2 + size * .6);
      });
      /* خريطة مصغّرة */
      const ms = Math.min(150, w * .28) / S; c.globalAlpha = .85; c.fillStyle = '#000'; c.fillRect(8, 8, ms * S + 4, ms * S + 4);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const v = m[y][x]; if (v === 0) continue; c.fillStyle = v === 1 ? wd.c1 : v === 2 ? '#facc15' : '#22c55e'; c.fillRect(10 + x * ms, 10 + y * ms, ms, ms); }
      gems.filter(g => !g.got).forEach(g => { c.fillStyle = '#67e8f9'; c.fillRect(10 + g.x * ms - 1.5, 10 + g.y * ms - 1.5, 3, 3); });
      c.fillStyle = '#86efac'; guide.path.slice(1).forEach(p => c.fillRect(10 + (p[0] + .5) * ms - 1.2, 10 + (p[1] + .5) * ms - 1.2, 2.4, 2.4));
      c.fillStyle = '#fff'; c.beginPath(); c.arc(10 + P.x * ms, 10 + P.y * ms, Math.max(2.5, ms * .4), 0, 7); c.fill(); c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(10 + P.x * ms, 10 + P.y * ms); c.lineTo(10 + (P.x + Math.cos(P.a) * 1.4) * ms, 10 + (P.y + Math.sin(P.a) * 1.4) * ms); c.stroke();
      c.globalAlpha = 1;
      c.textAlign = 'center'; c.font = `800 16px ${F()}`; c.fillStyle = '#fde68a';
      c.fillText(opened >= doors.length ? '🟩 كل الأبواب مفتوحة — اتجه إلى البوابة الخضراء!' : hint || ('🚪 ' + toAr(opened) + ' / ' + toAr(doors.length) + ' أبواب'), w / 2, H - 18);
      /* سهم البوصلة */
      if (guide.path.length > 1) {
        const cx = w / 2, cy = 46; c.save(); c.translate(cx, cy); c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.arc(0, 0, 26, 0, 7); c.fill();
        c.rotate(guide.diff); c.fillStyle = opened >= doors.length ? '#22c55e' : '#facc15'; c.beginPath(); c.moveTo(0, -19); c.lineTo(11, 8); c.lineTo(0, 3); c.lineTo(-11, 8); c.closePath(); c.fill(); c.restore();
        c.font = `700 12px ${F()}`; c.fillStyle = '#e5e7eb'; c.fillText('🧭 ' + toAr(Math.max(0, guide.path.length - 1)) + ' خطوة', cx, cy + 42);
      }
    }
  }) };
})();
