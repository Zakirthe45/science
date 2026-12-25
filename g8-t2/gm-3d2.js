/* =====================================================
   gm-3d2.js — 🏹 الرماية 3D  +  ⚔️ واجب المعركة 3D (SCIENCE BATTLE)
   يعتمدان على المشهد الموحّد GM.scene (WebGL أو البديل المرسوم بالمنظور)
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF, GM = W.GM;
  if (!PF || !GM || !GM.scene) return;
  const h = (...a) => PF.h(...a), toAr = x => PF.toAr(x);
  const OPTC = ['#7c3aed', '#0891b2', '#db2777', '#ea580c'], BADGE = ['أ', 'ب', 'ج', 'د'];
  const wait = ms => new Promise(r => setTimeout(r, ms));

  /* ======================= 🏹 الرماية 3D ======================= */
  GM.IMPL.arch = { run: ctx => new Promise(done => {
    const wd = ctx.world, qs = ctx.qs.slice(0, 12); ctx.n = qs.length; ctx.hud();
    const SC = GM.scene(ctx.el, ctx), keys = GM.keyState(ctx, { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', ' ': 'fire', Space: 'fire' });
    ctx.el.append(h('div', { class: 'g3tag' }, '🏹 ميدان ' + wd.name + ' — ' + SC.label()));
    const bow = h('div', { class: 'ar-bow' }, h('div', { class: 'ar-string' }), h('div', { class: 'ar-pow' }, h('i')));
    const cross = h('div', { class: 'ar-cross' }), windEl = h('div', { class: 'ar-wind' });
    ctx.el.append(bow, cross, windEl);
    GM.pad(ctx.el, [{ k: 'left', t: '◀' }, { k: 'up', t: '▲' }, { k: 'down', t: '▼' }, { k: 'right', t: '▶' }, { k: 'fire', t: '🏹', cls: 'jump', lab: 'شدّ القوس وأطلق' }], keys);
    const EYE = [0, 1.8, 7], AT = [0, 2.2, -20];
    let qi = 0, pq = null, Z = -18, tg = [], aim = { x: 0, y: 2.2 }, pow = 0, drawing = false, arrow = null, stuck = [], wind = 0, retry = false, finished = false, flags = 0, t = 0;
    const setup = () => {
      if (qi >= qs.length) { finished = true; GM.sfx.win(); setTimeout(() => { ctx.end({ extra: { '🎯 الإصابات المركزية': toAr(stuck.filter(s => s.pts === 10).length) } }); done(); }, 700); return; }
      ctx.i = qi; ctx.hud(); pq = GM.prep(qs[qi], 3); pq.__t = Date.now(); retry = false;
      Z = qi >= 4 ? -24 : -18; wind = qi >= 4 ? Math.round((Math.random() * 2.4 - 1.2) * 10) / 10 : 0;
      const xs = [4, 0, -4]; tg = pq.opts.map((o, j) => ({ x0: xs[j], x: xs[j], y: 2.3, j, ph: Math.random() * 6 }));
      stuck = stuck.filter(s => s.keep); GM.qbar(ctx, '🎯 أصب الهدف الذي يحمل الإجابة: ' + pq.q);
      windEl.textContent = wind ? '💨 الرياح: ' + (wind > 0 ? '← ' : '→ ') + toAr(Math.abs(wind).toFixed(1)) : '';
      if (qi === 4) GM.banner(ctx, '💨 تهبّ الرياح والأهداف أبعد!', 1500); if (qi === 8) GM.banner(ctx, '↔️ الأهداف تتحرك الآن!', 1500);
    };
    /* التصويب بالفأرة/السحب: تحويل موضع الشاشة إلى مستوى الأهداف */
    const toPlane = (cx, cy) => { const r = SC.cv.getBoundingClientRect(), a = SC.project(0, 2.3, Z), b = SC.project(1, 3.3, Z); if (!a.vis) return; const kx = (b.x - a.x) || 1, ky = (b.y - a.y) || -1; aim.x = Math.max(-7, Math.min(7, (cx - r.left - a.x) / kx)); aim.y = Math.max(0, Math.min(5.5, 2.3 + (cy - r.top - a.y) / ky)); };
    SC.cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || drawing) toPlane(e.clientX, e.clientY); });
    SC.cv.addEventListener('pointerdown', e => { toPlane(e.clientX, e.clientY); if (!arrow && !finished) { drawing = true; pow = 0; } });
    const release = () => { if (drawing) { drawing = false; fire(); } };
    SC.cv.addEventListener('pointerup', release); SC.cv.addEventListener('pointercancel', () => { drawing = false; pow = 0; });
    let fireEdge = false;
    function fire() {
      if (arrow || finished || ctx.paused) return; GM.sfx.shoot();
      const good = pow >= .55, drop = good ? 0 : (0.55 - pow) * 5;
      arrow = { t: 0, dur: .55 + Math.abs(Z) / 60, from: [0, 1.6, 5], to: [aim.x + wind * 1.4, aim.y - drop, Z], pow };
      pow = 0;
    }
    function land(p) {
      const hit = tg.find(o => Math.hypot(o.x - p[0], o.y - p[1]) <= 1.15);
      if (!hit) {
        stuck.push({ x: p[0], y: Math.max(.1, p[1]), z: Z, pts: 0 }); GM.sfx.bad();
        if (!retry) { retry = true; ctx.float('🏹 سهم طائش — لك محاولة أخرى'); return; }
        /* بعد السهم الطائش الثاني: يجيب الطالب مباشرة حتى يُحسب فهمه */
        ctx.float('🎯 اختر إجابتك مباشرة'); ctx.ask(pq, { label: 'اختر الإجابة' }).then(ok => { if (ok) ctx.addPts(4); qi++; setup(); }); return;
      }
      const d = Math.hypot(hit.x - p[0], hit.y - p[1]), ring = d < .32 ? 10 : d < .7 ? 7 : 4;
      stuck.push({ x: p[0], y: p[1], z: Z + .05, pts: ring, tgt: hit }); GM.sfx.hit();
      ctx.judge(pq, hit.j, { bonus: '🎯 +' + toAr(ring) }).then(ok => { if (ok) { ctx.addPts(ring); ctx.float(ring === 10 ? '🎯 إصابة علمية دقيقة! +١٠' : '+' + toAr(ring), 'gold'); } qi++; setup(); });
    }
    const stop = GM.loop((dt, tt) => {
      t = tt;
      if (!finished) {
        const ax = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), ay = (keys.up ? 1 : 0) - (keys.down ? 1 : 0);
        aim.x = Math.max(-7, Math.min(7, aim.x + ax * dt * 5)); aim.y = Math.max(0, Math.min(5.5, aim.y + ay * dt * 4));
        if (keys.fire && !fireEdge && !arrow) { drawing = true; pow = 0; } if (!keys.fire && fireEdge) release(); fireEdge = keys.fire;
        if (drawing) pow = Math.min(1, pow + dt / 1.1);
        if (qi >= 8) tg.forEach(o => { o.x = o.x0 + Math.sin(tt * 1.2 + o.ph) * 1.3; });
        if (arrow) { arrow.t += dt / arrow.dur; if (arrow.t >= 1) { const p = arrow.to; arrow = null; land(p); } }
      }
      /* رسم */
      SC.begin({ sky1: wd.sky1, sky2: wd.sky2, ground: wd.ground, fog: wd.sky2, fn: 20, ff: 90, skyLight: wd.c2, gndLight: wd.ground }, EYE, AT, .9);
      SC.floor(0, -10, 120, wd.ground, 0, wd.ground + '|rgba(255,255,255,.05)');
      for (let k = 0; k < 8 * SC.deco; k++) { const x = (k % 2 ? 1 : -1) * (9 + (k % 3) * 2), z = -k * 6; SC.box(x, 1.5, z, .8, 3, .8, 0, wd.c1); SC.sph(x, 3.4, z, .6, wd.c2, { em: .6 }); }
      if (wind) [6.5, -6.5].forEach(x => { SC.box(x, 2, Z + 2, .12, 4, .12, 0, '#cbd5e1'); SC.box(x - Math.sign(wind) * .55 - Math.sin(t * 8) * .05 * 0, 3.6, Z + 2, 1.1, .5, .05, Math.sin(t * 6) * .3 * Math.sign(wind), wd.c2, { em: .4 }); });
      tg.forEach(o => {
        SC.box(o.x + .7, 1, Z - .3, .12, 2.4, .12, 0, '#78350f'); SC.box(o.x - .7, 1, Z - .3, .12, 2.4, .12, 0, '#78350f');
        [[1.1, '#f8fafc', 0], [.95, '#1e293b', .01], [.7, '#2563eb', .02], [.48, '#dc2626', .03], [.25, '#facc15', .04]].forEach(([r, c, b]) => SC.cyl(o.x, o.y, Z + b, r, .08, c, { rx: Math.PI / 2, bias: b }));
        SC.panel(o.x, o.y + 1.85, Z, 3, 1.1, pq ? pq.opts[o.j] : '', { bg: OPTC[o.j], badge: BADGE[o.j], size: 50 });
      });
      stuck.forEach(s => { SC.box(s.x, s.y, s.z + .5, .05, .05, 1, 0, '#e5e7eb'); SC.box(s.x, s.y, s.z + 1, .18, .12, .12, 0, '#ef4444'); });
      if (arrow) { const k = arrow.t, f = arrow.from, tt2 = arrow.to, x = f[0] + (tt2[0] - f[0]) * k, y = f[1] + (tt2[1] - f[1]) * k + Math.sin(Math.PI * k) * 1.4, z = f[2] + (tt2[2] - f[2]) * k; SC.box(x, y, z, .06, .06, 1.1, Math.atan2(tt2[0] - f[0], -(tt2[2] - f[2])) * -1, '#f8fafc', { em: .4 }); SC.box(x, y, z + .55, .2, .02, .2, 0, '#ef4444'); }
      SC.end();
      const cp = SC.project(aim.x, aim.y, Z); cross.style.transform = `translate(${cp.x}px,${cp.y}px)`;
      bow.style.setProperty('--p', pow); bow.classList.toggle('drawn', drawing);
    }, ctx); ctx.cleanup(stop);
    setup();
  }) };

  /* ======================= ⚔️ واجب المعركة 3D ======================= */
  const RANKS = [[95, '🏆 أسطورة العلوم'], [85, '🎖️ قائد الميدان'], [70, '⭐ رقيب متميز'], [50, '🪖 جندي مقاتل'], [0, '🔰 مجنّد جديد']];
  GM.IMPL.battle = { run: ctx => new Promise(async done => {
    const wd = ctx.world, all = ctx.qs;
    /* المراحل: أكثر المفاهيم أسئلةً، ٤ أسئلة لكل مرحلة، وآخر سؤال هو الزعيم */
    const byC = {}; all.forEach(q => { const k = q.c || 'المفاهيم'; (byC[k] = byC[k] || []).push(q); });
    let cs = Object.keys(byC).sort((a, b) => byC[b].length - byC[a].length);
    let stages = cs.slice(0, 4).map((c, i) => ({ n: c, ic: wd.deco[i % wd.deco.length] || '⚔️', qs: byC[c].slice().sort((a, b) => a.d - b.d).slice(0, 4) })).filter(s => s.qs.length);
    if (stages.length < 3) { const pool = all.slice(0, 16); stages = [0, 1, 2, 3].map(i => ({ n: 'المرحلة ' + toAr(i + 1), ic: wd.deco[i % wd.deco.length] || '⚔️', qs: pool.slice(i * 4, i * 4 + 4) })).filter(s => s.qs.length); }
    const last = stages[stages.length - 1], hard = all.filter(q => q.d >= 3 && !stages.some(s => s.qs.includes(q)));
    if (hard.length) last.qs.push(hard[0]); last.boss = true;
    const plan = stages.flatMap((s, si) => s.qs.map((q, qi) => ({ q, si, boss: s.boss && qi === s.qs.length - 1 })));
    ctx.n = plan.length; ctx.hearts = 3; ctx.hud();
    const SC = GM.scene(ctx.el, ctx), keys = GM.keyState(ctx, { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', a: 'left', d: 'right', w: 'up', s: 'down' });
    ctx.el.append(h('div', { class: 'g3tag' }, '⚔️ ' + wd.battle + ' — ' + SC.label()));
    const abil = { frz: 1, shd: 1, bmb: 1, rad: 1 }; let shield = false, frozen = 0, radar = false, combo = 0, stageDone = 0;
    const abBar = h('div', { class: 'bt-ab' });
    const paintAb = () => PF.rc(abBar, [['frz', '❄️', 'تجميد ٦ ث (F)'], ['shd', '🛡️', 'درع يحمي قلباً (G)'], ['bmb', '💣', 'قنبلة تُقصي الخاطئين إلا واحداً (B)'], ['rad', '📡', 'رادار يكشف الهدف (R) — الإصابة ٧'], ['fire', '🔫', 'أطلق على العدو الأقرب أمامك']].map(([k, ic, t]) => h('button', { type: 'button', class: 'bt-b' + (k !== 'fire' && !abil[k] ? ' used' : '') + (k === 'shd' && shield ? ' on' : '') + (k === 'rad' && radar ? ' on' : ''), title: t, 'aria-label': t, disabled: k !== 'fire' && !abil[k], onclick: () => use(k) }, ic)),
      h('button', { type: 'button', class: 'bt-b end', title: 'إنهاء المعركة', onclick: () => PF.S.ask('إنهاء المعركة الآن؟ تُسجَّل الأسئلة المُجابة، والباقي يُعدّ غير مُجاب.', () => finish(true)) }, '🏳️'));
    ctx.el.append(abBar); paintAb();
    GM.pad(ctx.el, [{ k: 'left', t: '◀' }, { k: 'up', t: '▲' }, { k: 'down', t: '▼' }, { k: 'right', t: '▶' }], keys);
    const P = { x: 0, z: 6 }; let cur = null, idx = 0, enemies = [], shots = [], finished = false, t = 0;
    const kd = e => { if (ctx.paused || finished) return; const k = e.key.toLowerCase(); if (/^[1-4]$/.test(k) && enemies[+k - 1]) { e.preventDefault(); shoot(enemies.find(en => en.n === +k)); } if (k === 'f') use('frz'); if (k === 'g') use('shd'); if (k === 'b') use('bmb'); if (k === 'r') use('rad'); };
    D.addEventListener('keydown', kd); ctx.cleanup(() => D.removeEventListener('keydown', kd));
    SC.cv.addEventListener('pointerdown', e => { if (ctx.paused || finished) return; const r = SC.cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top; let best = null, bd = 1e9; enemies.forEach(en => { if (en.dead) return; const p = SC.project(en.x, 1.4 * en.sc, en.z); const d = Math.hypot(p.x - mx, p.y - my); if (p.vis && d < bd) { bd = d; best = en; } }); if (best && bd < 90) shoot(best); });
    function use(k) {
      if (finished || ctx.paused) return;
      if (k === 'fire') { const live = enemies.filter(e => !e.dead); if (!live.length) return; shoot(live.sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0]); return; }
      if (!abil[k]) return; abil[k] = 0; GM.sfx.whoosh();
      if (k === 'frz') { frozen = 6; ctx.float('❄️ تجميد ٦ ثوانٍ'); }
      if (k === 'shd') { shield = true; ctx.float('🛡️ درع جاهز'); }
      if (k === 'bmb') { const wrong = enemies.filter(e => !e.dead && e.j !== cur.pq.ai); PF.shuffle(wrong).slice(0, Math.max(0, wrong.length - 1)).forEach(e => { e.dead = true; e.boom = .6; }); GM.sfx.hit(); ctx.float('💣 أُقصي الأعداء الخاطئون إلا واحداً'); }
      if (k === 'rad') { radar = true; ctx.float('📡 الرادار يكشف الهدف — الإصابة تُحسب ٧'); }
      paintAb();
    }
    function spawn() {
      if (idx >= plan.length) return finish(false);
      cur = plan[idx]; const st = stages[cur.si];
      if (idx === 0 || plan[idx - 1].si !== cur.si) { GM.banner(ctx, '🚀 ننتقل إلى: ' + st.ic + ' ' + st.n, 1600); GM.sfx.bell(); }
      ctx.i = idx; ctx.hud(); cur.pq = GM.prep(cur.q, 4); cur.pq.__t = Date.now(); radar = false; paintAb();
      const n = cur.pq.opts.length, xs = n === 4 ? [6, 2, -2, -6] : n === 3 ? [4.5, 0, -4.5] : [3, -3];
      const d = cur.q.d || 1, spd = d >= 3 ? 1.5 : d === 2 ? 2.2 : 3;
      enemies = cur.pq.opts.map((o, j) => ({ j, n: j + 1, x: xs[j], z: -34 - Math.random() * 3, sp: spd * (cur.boss && j === cur.pq.ai ? .8 : 1), hp: cur.boss && j === cur.pq.ai ? 3 : d >= 3 ? 2 : 1, sc: cur.boss && j === cur.pq.ai ? 1.9 : d >= 3 ? 1.25 : 1, dead: false, boom: 0, ph: Math.random() * 6 }));
      GM.qbar(ctx, (cur.boss ? '👑 الزعيم! ' : '🎯 أمر المهمة: ') + cur.pq.q);
    }
    function shoot(en) {
      if (!en || en.dead || !cur || cur.busy) return;
      GM.sfx.shoot(); shots.push({ x: P.x, z: P.z - .5, en, t: 0 });
    }
    function hitEnemy(en) {
      if (!cur || cur.busy || en.dead) return;
      en.hp--; GM.sfx.hit();
      if (en.hp > 0) { en.flash = .3; ctx.float(en.j === cur.pq.ai && cur.boss ? '👑 الزعيم يتراجع! أصبه مرة أخرى' : '🛡️ درع مكسور — أصبه مرة أخرى'); return; }
      en.dead = true; en.boom = .7; resolve(en.j);
    }
    function loseHeart() { if (shield) { shield = false; ctx.float('🛡️ الدرع حماك من خسارة قلب'); paintAb(); return; } ctx.hearts--; ctx.hud(); GM.sfx.heart(); ctx.shake(); }
    function resolve(pick) {
      cur.busy = true; GM.qbar(ctx, '');
      ctx.judge(cur.pq, pick, { bonus: pick === cur.pq.ai ? '+' + (radar ? '٧' : '١٠') : '' }).then(ok => {
        if (ok) { combo++; ctx.addPts(radar ? 7 : 10); if (combo >= 2) { ctx.addPts(combo); GM.sfx.combo(); ctx.float('🔥 كومبو ×' + toAr(combo) + ' +' + toAr(combo), 'gold'); } }
        else { combo = 0; loseHeart(); }
        enemies.forEach(e => { if (!e.dead) { e.dead = true; e.boom = .5; } });
        const st = stages[cur.si], lastOfStage = idx === plan.length - 1 || plan[idx + 1].si !== cur.si;
        if (lastOfStage) { stageDone++; ctx.addPts(15); ctx.float('🏁 أكملت مرحلة «' + st.n + '» +١٥', 'gold'); }
        idx++;
        if (ctx.hearts <= 0) { GM.banner(ctx, '💔 انتهت القلوب', 1400); setTimeout(() => finish(false), 1400); return; }
        setTimeout(spawn, 700);
      });
    }
    function finish(early) {
      if (finished) return; finished = true; GM.qbar(ctx, '');
      const cor = ctx.ans.filter(a => a.ok).length, pct = Math.round(cor / Math.max(1, ctx.n) * 100), rk = RANKS.find(r => pct >= r[0])[1];
      if (pct >= 70) GM.sfx.win();
      ctx.end({ extra: { '🎖️ الرتبة': rk, '🏁 المراحل المكتملة': toAr(stageDone) + ' / ' + toAr(stages.length), '📋 الفائتة': toAr(ctx.n - cor) + (early ? ' (إنهاء مبكر)' : '') } }); done();
    }
    ctx.startMusic('tense');
    const stop = GM.loop((dt, tt) => {
      t = tt;
      if (!finished) {
        const mx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), mz = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
        P.x = Math.max(-7.5, Math.min(7.5, P.x + mx * dt * 6)); P.z = Math.max(1, Math.min(9, P.z + mz * dt * 5));
        frozen = Math.max(0, frozen - dt);
        if (cur && !cur.busy) enemies.forEach(e => { if (e.dead) return; if (!frozen) { e.z += e.sp * dt; e.x += Math.sin(tt * 1.5 + e.ph) * dt * .6; }
          if (e.z > P.z - 1.2) { e.dead = true; e.boom = .5; if (e.j === cur.pq.ai) resolve(-1); else { ctx.float('💥 عدو خاطئ اخترق الخط'); } } });
        if (cur && !cur.busy && enemies.length && enemies.every(e => e.dead)) resolve(-1);
        shots.forEach(s => { s.t += dt * 4; const k = Math.min(1, s.t); s.cx = s.x + (s.en.x - s.x) * k; s.cz = s.z + (s.en.z - s.z) * k; if (s.t >= 1 && !s.done) { s.done = true; hitEnemy(s.en); } });
        shots = shots.filter(s => !s.done);
        enemies.forEach(e => { if (e.boom > 0) e.boom -= dt; if (e.flash > 0) e.flash -= dt; });
      }
      SC.begin({ sky1: wd.sky1, sky2: wd.sky2, ground: wd.ground, fog: wd.sky1, fn: 18, ff: 70, skyLight: wd.c2, gndLight: wd.ground }, [P.x * .4, 8, P.z + 10], [P.x * .2, 0, -10], .95);
      SC.floor(0, -12, 140, wd.ground, 0, wd.ground + '|rgba(255,255,255,.07)');
      for (let k = 0; k < 10 * SC.deco; k++) { const x = (k % 2 ? 1 : -1) * 11, z = 8 - k * 5; SC.box(x, 1.2, z, 1.2, 2.4, 1.2, 0, '#334155'); SC.sph(x, 2.8, z, .5, wd.c2, { em: .8 }); }
      SC.box(0, .02, P.z - 1.4, 16, .04, .15, 0, wd.c2, { em: .6 });
      enemies.forEach(e => {
        if (e.dead) { if (e.boom > 0) SC.sph(e.x, 1.2, e.z, (0.7 - e.boom) * 3, '#f59e0b', { em: 1, a: Math.max(0, e.boom) }); return; }
        const hot = radar && e.j === cur.pq.ai, s = e.sc, bob = Math.sin(t * 4 + e.ph) * .15, c = hot ? '#22c55e' : (e.flash > 0 ? '#fff' : wd.c1);
        SC.sph(e.x, 1.3 * s + bob, e.z, .75 * s, c, { em: hot ? .8 : .25, sp: .8 });
        SC.cyl(e.x, 1.3 * s + bob, e.z, 1 * s, .08, wd.c2, { rz: 0, em: .5 });
        SC.sph(e.x + .28 * s, 1.45 * s + bob, e.z + .62 * s, .14 * s, '#fef08a', { em: 1 }); SC.sph(e.x - .28 * s, 1.45 * s + bob, e.z + .62 * s, .14 * s, '#fef08a', { em: 1 });
        if (e.hp >= 2) SC.box(e.x, 1.3 * s + bob, e.z + .7 * s, 1.2 * s, .2 * s, .1, 0, '#94a3b8');
        if (cur.boss && e.j === cur.pq.ai) SC.cone(e.x, 2.9 * s + bob, e.z, .45, .7, '#facc15');
        SC.panel(e.x, 2.9 * s + 1, e.z, 3.4, 1.15, cur.pq.opts[e.j], { bg: hot ? '#16a34a' : OPTC[e.j], badge: toAr(e.n), size: 50 });
      });
      shots.forEach(s => SC.sph(s.cx, 1.4, s.cz, .18, '#fde047', { em: 1 }));
      /* الجندي */
      SC.box(P.x, .9, P.z, .8, 1.1, .5, 0, '#334155'); SC.sph(P.x, 1.75, P.z, .32, '#f1c27d'); SC.box(P.x, 2, P.z, .7, .2, .7, 0, '#1f2937'); SC.box(P.x + .35, 1.15, P.z - .6, .14, .14, 1.1, 0, '#0f172a');
      if (shield) SC.sph(P.x, 1.2, P.z, 1.2, '#38bdf8', { a: .25, em: .6 });
      SC.end();
    }, ctx); ctx.cleanup(stop);
    await wait(400); spawn();
  }) };
})();
