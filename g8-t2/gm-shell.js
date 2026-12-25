/* =====================================================
   gm-shell.js — الغلاف المشترك لألعاب الدروس
   بوابة «من أنت؟» ← الترحيب والوضع ← المقدمة ← اللعبة (شريط، نافذة سؤال موحّدة) ← النتائج
   ← المراجعة ← شهادة الإتقان (٨٠٪) — ومحور ألعاب الدرس، والرابط المستقل للطلاب
   المسارات: #/gm/<Lxx>   #/g/<Lxx>/<game>[/<الشعبة>[/<مفتاح>]]
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF, GM = W.GM;
  if (!PF || !GM) return;
  const h = (...a) => PF.h(...a), toAr = x => PF.toAr(x);
  const LET = ['أ', 'ب', 'ج', 'د'];
  const cfg = () => Object.assign({ mastery: 80 }, GM.get('cfg', {}));
  const solo = () => D.body.classList.contains('gm-solo');
  const esc = s => PF.esc(s);

  /* ---------- مرحلة اللعب (طبقة بملء الشاشة) ---------- */
  let STAGE = null;
  function stage(world) {
    closeStage();
    const st = h('div', { class: 'gm-stage', role: 'dialog', 'aria-modal': 'true', style: `--w1:${world.c1};--w2:${world.c2};--sky1:${world.sky1};--sky2:${world.sky2};--gnd:${world.ground}` });
    D.body.append(st); D.body.classList.add('gm-open'); STAGE = { el: st, clean: [], hash: location.hash };
    return STAGE;
  }
  function closeStage() {
    if (!STAGE) return; STAGE.clean.forEach(f => { try { f(); } catch (e) { } }); GM.music.stop(); GM.music.duck(false);
    STAGE.el.remove(); STAGE = null; D.body.classList.remove('gm-open'); if (D.fullscreenElement) D.exitFullscreen().catch(() => { });
  }
  GM.closeStage = closeStage;
  W.addEventListener('hashchange', () => { if (STAGE && STAGE.hash !== location.hash) closeStage(); if (!/^#\/g\//.test(location.hash)) D.body.classList.remove('gm-solo'); });

  /* ---------- البوابة: من أنت؟ ---------- */
  GM.gate = (host, opt, done) => {
    const secs = GM.sections(), fixed = opt.sec && secs.includes(opt.sec) ? opt.sec : null;
    const sSel = h('select', { class: 'gm-in', 'aria-label': 'الشعبة' }, h('option', { value: '' }, '— اختر الشعبة —'), secs.map(s => h('option', { value: s }, toAr(s))));
    const q = h('input', { class: 'gm-in', type: 'search', placeholder: '🔍 ابحث عن اسمك…', 'aria-label': 'ابحث عن اسمك', disabled: true });
    const list = h('div', { class: 'gm-names', role: 'listbox', 'aria-label': 'الأسماء' });
    const go = h('button', { class: 'gm-btn pri big', type: 'button', disabled: true }, 'متابعة ◀');
    const note = h('p', { class: 'gm-note' });
    let pick = null;
    const paint = () => {
      const s = sSel.value; pick = null; go.disabled = true;
      if (!s) { PF.rc(list); q.disabled = true; note.textContent = ''; return; }
      const R = GM.names(s), v = PF.S.norm(q.value); q.disabled = false;
      note.textContent = R.real ? '' : '🔒 الأسماء لا تظهر إلا من رابط معلمك. اختر رقمك في كشف الشعبة، أو افتح الرابط الذي نشره المعلم في Teams.';
      PF.rc(list, R.names.map((n, i) => ({ n, i })).filter(x => !v || PF.S.norm(x.n).includes(v)).map(x => h('button', { type: 'button', class: 'gm-name', role: 'option', onclick: e => { pick = { sec: s, i: x.i + 1, name: x.n, real: R.real }; list.querySelectorAll('.on').forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); go.disabled = false; GM.sfx.click(); } }, h('span', null, toAr(x.i + 1)), x.n)));
    };
    sSel.addEventListener('change', () => { q.value = ''; paint(); }); q.addEventListener('input', paint);
    go.addEventListener('click', () => { if (!pick) return; GM.setWho(pick); done(pick); });
    if (fixed) { sSel.value = fixed; sSel.disabled = true; }
    PF.rc(host, h('div', { class: 'gm-card gm-gate' }, h('div', { class: 'gm-big' }, '👤'), h('h2', null, 'من أنت؟'), h('p', null, 'اختر شعبتك ثم اسمك لتُحفظ نتيجتك باسمك.'),
      h('label', { class: 'gm-lbl' }, 'الشعبة', sSel), h('label', { class: 'gm-lbl' }, 'اسمك', q), list, note, go));
    paint();
  };

  /* ---------- رأس صغير «لست أنا؟» ---------- */
  const whoChip = (w, onChange) => h('div', { class: 'gm-who' }, h('span', null, '👤 ' + w.name + ' — ' + w.sec), h('button', { type: 'button', class: 'gm-link', onclick: () => { GM.setWho(null); onChange(); } }, 'لست أنا؟ غيّر'));

  /* ---------- فتح لعبة ---------- */
  GM.open = async (id, g, opt = {}) => {
    const meta = GM.byId(g), world = GM.world(id), inf = PF.info(id) || {};
    const S = stage(world), el = S.el;
    el.append(h('div', { class: 'gm-load' }, '⏳ جارٍ تحميل اللعبة…'));
    let B; try { B = await GM.bank(id); } catch (e) { PF.rc(el, h('div', { class: 'gm-card' }, '⚠️ تعذّر تحميل أسئلة الدرس.', h('button', { class: 'gm-btn', onclick: closeStage }, 'إغلاق'))); return; }
    if (STAGE !== S) return;
    const top = h('div', { class: 'gm-top' }, solo() ? h('span', { class: 'gm-brand' }, meta.ic + ' ' + meta.name) : h('button', { class: 'gm-btn sm', type: 'button', onclick: () => { closeStage(); } }, '↩ ألعاب الدرس'), h('span', { class: 'gm-wn' }, '🌍 ' + world.name + ' — ' + (inf.title || '')));
    const body = h('div', { class: 'gm-body' });
    PF.rc(el, top, body);
    const start = w => welcome(w);
    const w0 = GM.who();
    if (w0 && (!opt.sec || opt.sec === w0.sec)) start(w0); else GM.gate(body, opt, start);

    function welcome(w) {
      const best = GM.best(w, id, g);
      const modeBtn = (m, t, d) => h('button', { type: 'button', class: 'gm-mode' + (m === mode ? ' on' : ''), onclick: e => { mode = m; el.querySelectorAll('.gm-mode').forEach(b => b.classList.toggle('on', b === e.currentTarget)); GM.sfx.click(); } }, h('b', null, t), h('small', null, d));
      let mode = opt.mode || 'tr';
      const how = (GM.HOW[g] || []).map(x => h('div', { class: 'gm-how' }, h('i', null, x[0]), h('span', null, x[1])));
      const qsel = meta.g3 ? h('div', { class: 'gm-qsel' }, h('span', null, 'جودة الرسوم:'), [['low', '⚡ منخفضة'], ['mid', '⚖️ متوسطة'], ['high', '💎 مرتفعة']].map(x => h('button', { type: 'button', class: GM.quality() === x[0] ? 'on' : '', onclick: e => { GM.set('q', x[0]); e.currentTarget.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === e.currentTarget)); } }, x[1]))) : null;
      PF.rc(body, h('div', { class: 'gm-card gm-intro' }, whoChip(w, () => GM.gate(body, opt, start)),
        h('div', { class: 'gm-big' }, meta.ic), h('h2', null, 'أهلاً يا ' + GM.first(w.name) + '!'),
        h('h3', null, meta.name + ' — ' + (g === 'race' ? world.track : g === 'maze' ? world.maze : g === 'tower' ? world.tower : g === 'battle' ? world.battle : world.name)),
        h('p', { class: 'gm-mission' }, '🎯 المهمة: ' + (GM.MISSION[g] || meta.d)),
        h('div', { class: 'gm-hows' }, how), qsel,
        g === 'quiz' ? null : h('div', { class: 'gm-modes' }, modeBtn('tr', '🧪 تدريب', 'يُحفظ ولا يُعدّ اختباراً'), modeBtn('off', '📋 اختبار رسمي', 'يظهر للمعلم كمحاولة رسمية')),
        best != null ? h('p', { class: 'gm-note' }, '🏅 أفضل نتيجة سابقة لك: ' + toAr(best) + ' من ١٠٠') : null,
        h('p', { class: 'gm-note' }, '🔊 يُفضّل تشغيل الصوت'),
        h('button', { class: 'gm-btn pri big', type: 'button', onclick: () => { GM.audio.ac(); run(w, mode); } }, '▶ ابدأ')));
      PF.S.arabize && PF.S.arabize(body);
    }

    async function run(w, mode, only) {
      const impl = GM.IMPL[g];
      if (!impl) { PF.rc(body, h('div', { class: 'gm-card' }, '⚠️ هذه اللعبة غير متاحة.')); return; }
      let qs = only || (g === 'quiz' ? (opt.qs || []) : GM.pick(B, g));
      PF.rc(body);
      const ctx = makeCtx(w, mode, qs);
      try { await impl.run(ctx); } catch (e) { console.error(e); if (!ctx.done) ctx.end({ err: true }); }
    }

    function makeCtx(w, mode, qs) {
      const hud = h('div', { class: 'gm-hud' }), play = h('div', { class: 'gm-play' }), layer = h('div', { class: 'gm-layer' });
      body.append(hud, play, layer);
      const ctx = { id, g, B, L: B.L, world, w, mode, qs, el: play, layer, ans: [], pts: 0, hearts: null, i: 0, n: qs.length, paused: false, t0: Date.now(), done: false, quality: GM.quality(), sfx: GM.sfx, music: GM.music, clean: [] };
      S.clean.push(() => ctx.clean.forEach(f => { try { f(); } catch (e) { } }));
      ctx.cleanup = f => ctx.clean.push(f);
      ctx.prep = (q, n) => GM.prep(q, n);
      const vol = h('input', { type: 'range', min: 0, max: 1, step: .1, value: GM.audio.vol, 'aria-label': 'مستوى الصوت', oninput: e => GM.setVol(+e.target.value) });
      const muteB = h('button', { type: 'button', class: 'gm-ib', title: 'الصوت (M)', onclick: () => { muteB.textContent = GM.toggleMute() ? '🔇' : '🔊'; if (!GM.audio.mute && ctx.musicKind) GM.music.start(ctx.musicKind); } }, GM.audio.mute ? '🔇' : '🔊');
      const pauseB = h('button', { type: 'button', class: 'gm-ib', title: 'إيقاف مؤقت (P)', onclick: () => ctx.pause(!ctx.paused) }, '⏸');
      const fsB = h('button', { type: 'button', class: 'gm-ib', title: 'ملء الشاشة', onclick: () => { D.fullscreenElement ? D.exitFullscreen() : (el.requestFullscreen ? el.requestFullscreen().catch(() => { }) : null); } }, '⛶');
      const stats = h('div', { class: 'gm-stats' });
      ctx.hud = () => {
        PF.rc(stats, h('span', { class: 'gm-s' }, '❓ ' + toAr(Math.min(ctx.i + 1, ctx.n)) + ' / ' + toAr(ctx.n)), h('span', { class: 'gm-s' }, '⭐ ' + toAr(ctx.pts)),
          ctx.hearts != null ? h('span', { class: 'gm-s hearts' }, [0, 1, 2].map(k => h('i', { class: k < ctx.hearts ? '' : 'lost' }, '❤️'))) : null, ctx.extra ? h('span', { class: 'gm-s' }, ctx.extra) : null);
      };
      PF.rc(hud, h('span', { class: 'gm-s who' }, '👤 ' + GM.first(w.name) + ' | ' + w.sec), stats, h('span', { class: 'gm-ctl' }, muteB, vol, pauseB, fsB));
      ctx.hud();
      const pauseBox = h('div', { class: 'gm-pause', hidden: true }, h('div', { class: 'gm-card' }, h('h2', null, '⏸ متوقفة مؤقتاً'), h('p', null, 'خذ وقتك في القراءة والتفكير.'), h('button', { class: 'gm-btn pri big', type: 'button', onclick: () => ctx.pause(false) }, '▶ متابعة')));
      layer.append(pauseBox);
      ctx.pause = on => { if (ctx.modal && on) return; ctx.paused = !!on; pauseBox.hidden = !on; pauseB.textContent = on ? '▶' : '⏸'; (ctx.onPauseFns || []).forEach(f => f(on)); };
      ctx.onPause = f => (ctx.onPauseFns = ctx.onPauseFns || []).push(f);
      const key = e => {
        if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
        const k = e.key.toLowerCase();
        if (k === 'p' && !ctx.modal) ctx.pause(!ctx.paused);
        if (k === 'm') muteB.click();
      };
      D.addEventListener('keydown', key); ctx.cleanup(() => D.removeEventListener('keydown', key));
      const vis = () => { if (D.hidden && !ctx.paused && !ctx.modal && !ctx.done) ctx.pause(true); };
      D.addEventListener('visibilitychange', vis); ctx.cleanup(() => D.removeEventListener('visibilitychange', vis));
      ctx.addPts = n => { ctx.pts = Math.max(0, ctx.pts + n); ctx.hud(); };
      ctx.float = (t, cls) => { const f = h('div', { class: 'gm-float ' + (cls || '') }, t); layer.append(f); setTimeout(() => f.remove(), 1300); };
      ctx.shake = () => { play.classList.remove('gm-shake'); void play.offsetWidth; play.classList.add('gm-shake'); };
      ctx.startMusic = kind => { ctx.musicKind = kind; GM.music.start(kind); };
      /* السجل + نافذة التغذية الراجعة */
      ctx.judge = (pq, pick, o = {}) => new Promise(res => {
        const ok = pick === pq.ai, t = Math.round((Date.now() - (pq.__t || Date.now())) / 1000);
        ctx.ans.push({ id: pq.id, key: pq.key, q: pq.q, o: pq.o, ai: 0, c: pq.c, slide: pq.slide, why: pq.why, wn: pq.wn, hint: pq.hint, pick: pick >= 0 ? pq.opts[pick] : null, right: pq.right, ok, t, wr: pick >= 0 && !ok ? (pq.wnMap[pq.opts[pick]] || '') : '' });
        ok ? GM.sfx.ok() : GM.sfx.bad();
        if (o.silent) { res(ok); return; }
        feedback(pq, pick, ok, res, o);
      });
      function feedback(pq, pick, ok, res, o) {
        ctx.modal = true; ctx.paused = true; GM.music.duck(true);
        const box = h('div', { class: 'gm-modal' + (ok ? ' ok' : ' bad') });
        const close = () => { D.removeEventListener('keydown', kd, true); box.remove(); ctx.modal = false; ctx.paused = false; GM.music.duck(false); res(ok); };
        const cont = h('button', { class: 'gm-btn pri big', type: 'button', onclick: close }, 'متابعة ◀');
        const kd = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); close(); } };
        box.append(h('div', { class: 'gm-mc' },
          h('p', { class: 'gm-fq' }, pq.q),
          ok ? [h('h3', { class: 'okc' }, '✅ صحيح!' + (o.bonus ? ' ' + o.bonus : '')), pq.why ? h('p', null, pq.why) : null]
            : [h('h3', { class: 'badc' }, pick < 0 ? '⏰ انتهى الوقت' : '❌ إجابتك «' + pq.opts[pick] + '» غير صحيحة'),
              pick >= 0 && pq.wnMap[pq.opts[pick]] ? h('p', null, '🔎 ' + pq.wnMap[pq.opts[pick]]) : null,
              h('p', { class: 'gm-right' }, '✅ الصحيح: «' + pq.right + '»' + (pq.why ? ' — ' + pq.why : '')),
              pq.hint ? h('p', { class: 'gm-hint' }, '💡 للمرة القادمة: ' + pq.hint) : null],
          cont));
        layer.append(box); setTimeout(() => cont.focus(), 60); setTimeout(() => D.addEventListener('keydown', kd, true), 250);
      }
      /* نافذة السؤال الموحّدة */
      ctx.ask = (q, o = {}) => new Promise(res => {
        const pq = q.opts ? q : GM.prep(q, o.n); pq.__t = Date.now();
        ctx.modal = true; ctx.paused = true; GM.music.duck(true);
        let tl = o.timer || 0, tm = null;
        const box = h('div', { class: 'gm-modal ask' });
        const timer = tl ? h('div', { class: 'gm-timer' }, '⏱️ ' + toAr(tl)) : null;
        const done = k => {
          if (box.dataset.done) return; box.dataset.done = 1; clearInterval(tm); D.removeEventListener('keydown', kd, true);
          box.querySelectorAll('.gm-opt').forEach((b, j) => { b.disabled = true; if (j === pq.ai) b.classList.add('ok'); else if (j === k) b.classList.add('bad'); });
          setTimeout(() => { box.remove(); ctx.modal = false; ctx.judge(pq, k, o).then(res); }, 380);
        };
        const kd = e => { const n = +e.key; if (n >= 1 && n <= pq.opts.length) { e.preventDefault(); done(n - 1); } };
        box.append(h('div', { class: 'gm-mc' }, h('div', { class: 'gm-qh' }, h('span', { class: 'gm-chip' }, (o.label || 'السؤال ' + toAr(ctx.i + 1) + ' من ' + toAr(ctx.n))), pq.c ? h('span', { class: 'gm-chip soft' }, '💡 ' + pq.c) : null, timer),
          pq.img ? h('img', { class: 'gm-qimg', src: pq.img, alt: '' }) : null,
          h('p', { class: 'gm-q' }, pq.q),
          h('div', { class: 'gm-opts' + (pq.opts.some(x => x.length > 34) ? ' long' : '') }, pq.opts.map((t, j) => h('button', { type: 'button', class: 'gm-opt', onclick: () => done(j) }, h('b', null, LET[j]), h('span', null, t)))),
          o.tools || null));
        ctx.layer.append(box); PF.S.arabize && PF.S.arabize(box);
        if (tl) tm = setInterval(() => { tl--; timer.textContent = '⏱️ ' + toAr(tl); if (tl <= 5) { timer.classList.add('warn'); GM.sfx.count(); } if (tl <= 0) done(-1); }, 1000);
        D.addEventListener('keydown', kd, true);
        ctx.curAsk = { box, done, pq };
      });
      ctx.end = (x = {}) => { if (ctx.done) return; ctx.done = true; GM.music.stop(); ctx.clean.forEach(f => { try { f(); } catch (e) { } }); ctx.clean = []; results(ctx, x); };
      return ctx;
    }

    /* ---------- النتائج والمراجعة والشهادة ---------- */
    function results(ctx, x) {
      const cor = ctx.ans.filter(a => a.ok).length, tot = Math.max(ctx.n, ctx.ans.length) || 1, score = Math.round(cor / tot * 100);
      const secs = Math.round((Date.now() - ctx.t0) / 1000);
      const att = { t: Date.now(), date: PF.today(), sec: ctx.w.sec, i: ctx.w.i, name: ctx.w.name, real: !!ctx.w.real, L: id, g, mode: ctx.mode, cor, tot, score, pts: ctx.pts, secs, ans: ctx.ans.map(a => ({ id: a.id, key: a.key, q: a.q, o: a.o, ai: 0, c: a.c, slide: a.slide, why: a.why, wn: a.wn, hint: a.hint, ok: a.ok, pick: a.pick, right: a.right, t: a.t })), extra: x.extra || null };
      const R = GM.record(att);
      const best = Math.max(score, ...GM.atts().filter(a => a.sec === att.sec && a.i === att.i && a.L === id && a.g === g).map(a => a.score));
      const mastery = cfg().mastery, passed = score >= mastery && g !== 'quiz';
      if (score >= 90) { GM.sfx.win(); PF.S.confetti && PF.S.confetti(160); } else if (score >= 60) GM.sfx.combo();
      const msg = score >= 90 ? 'أداء مذهل! أنت بطل العلوم' : score >= 60 ? 'رائع! راجع الأسئلة التي أخطأت فيها لتصل إلى القمة' : 'بداية جيدة — راجع الملخص البصري وحاول مرة أخرى';
      const wrong = ctx.ans.filter(a => !a.ok);
      const concepts = {}; ctx.ans.forEach(a => { if (!a.c) return; const k = a.c; concepts[k] = concepts[k] || { ok: 0, n: 0, slide: a.slide }; concepts[k].n++; if (a.ok) concepts[k].ok++; });
      const good = Object.keys(concepts).filter(k => concepts[k].ok === concepts[k].n), weak = Object.keys(concepts).filter(k => concepts[k].ok < concepts[k].n);
      const saveMsg = R.saved ? '💾 حُفظت المحاولة على جهازك. لتصل نتيجتك إلى معلمك اضغط «📨 أرسل نتيجتك للمعلم» والصق الرسالة في محادثته على Teams.' : '⚠️ ذاكرة المتصفح ممتلئة أو معطّلة، فلم تُحفظ المحاولة. صوّر الشهادة وأرسلها لمعلمك.';
      const review = h('section', { class: 'gm-review' }, h('h3', null, '📋 مراجعة إجاباتك'),
        h('div', { class: 'gm-cols' }, h('div', { class: 'gm-good' }, h('b', null, '💪 مفاهيم أتقنتها'), good.length ? h('ul', null, good.map(k => h('li', null, k))) : h('p', null, '—')),
          h('div', { class: 'gm-weak' }, h('b', null, '📌 تحتاج مراجعة'), weak.length ? h('ul', null, weak.map(k => h('li', null, k, concepts[k].slide && !solo() ? h('a', { href: '#/' + id + '/' + concepts[k].slide, class: 'gm-link' }, ' ↩ ارجع إلى الشرح') : null))) : h('p', null, 'لا شيء — ممتاز!'))),
        wrong.concat(ctx.ans.filter(a => a.ok)).map(a => h('article', { class: 'gm-rv ' + (a.ok ? 'ok' : 'bad') }, h('p', { class: 'q' }, (a.ok ? '✅ ' : '❌ ') + a.q),
          h('p', null, 'إجابتك: ', h('b', null, a.pick || (a.pick === null ? '— (لم تُجب)' : '—'))), a.ok ? null : h('p', null, 'الصحيح: ', h('b', null, a.right)),
          !a.ok && a.pick && a.wn ? h('p', { class: 'wr' }, '🔎 ' + ((a.o || []).indexOf(a.pick) > 0 ? a.wn[a.o.indexOf(a.pick) - 1] || '' : '')) : null,
          a.why ? h('p', { class: 'why' }, '📖 ' + a.why) : null)));
      const retryBtn = wrong.length ? h('button', { class: 'gm-btn', type: 'button', onclick: () => { const qs = wrong.map(a => ({ id: a.id, key: a.key, q: a.q, o: a.o, why: a.why, wn: a.wn || [], hint: a.hint, c: a.c, slide: a.slide, d: 1 })); GM.open(id, 'quiz', Object.assign({}, opt, { qs, sec: ctx.w.sec })); } }, '🎯 إعادة أخطائي') : null;
      const again = h('button', { class: 'gm-btn pri', type: 'button', onclick: () => GM.open(id, g, Object.assign({}, opt, { mode: ctx.mode })) }, passed || g === 'quiz' ? '🔁 العب مرة أخرى' : '🔁 حاول مرة أخرى');
      const reviewBtn = h('button', { class: 'gm-btn', type: 'button', onclick: () => review.scrollIntoView({ behavior: 'smooth' }) }, '📋 مراجعة الإجابات');
      const sendBtn = g === 'quiz' ? null : h('button', { class: 'gm-btn pri gm-send', type: 'button', onclick: () => GM.sendBox(att) }, '📨 أرسل نتيجتك للمعلم');
      const hubBtn = solo() ? null : h('button', { class: 'gm-btn', type: 'button', onclick: closeStage }, '🎮 ألعاب الدرس');
      const need = Math.max(0, Math.ceil(mastery / 100 * tot) - cor);
      const certBox = passed ? cert(att, ctx) : g === 'quiz' ? null : h('div', { class: 'gm-card gm-enc' }, h('h3', null, '🌟 بقي لك ' + toAr(need) + ' ' + (need === 1 ? 'إجابة صحيحة' : 'إجابات صحيحة') + ' لشهادة الإتقان!'),
        h('div', { class: 'gm-meter' }, h('i', { style: 'width:' + Math.min(100, score / mastery * 100) + '%' }), h('b', { style: 'inset-inline-start:100%' }, toAr(mastery) + '٪')), h('p', null, 'وصلت إلى ' + toAr(score) + '٪ — راجع أخطاءك ثم حاول من جديد، أنت قريب!'));
      const nb = R.newBadges.map(k => h('span', { class: 'gm-badge' }, GM.BADGES[k][0] + ' ' + GM.BADGES[k][1]));
      const lv = R.lvAfter;
      PF.rc(body, h('div', { class: 'gm-res' },
        h('div', { class: 'gm-card gm-sum' }, h('h2', null, g === 'quiz' ? '🎯 انتهت جولة الأخطاء' : 'انتهت الجولة!'),
          h('div', { class: 'gm-ring', style: '--p:' + score }, h('b', null, toAr(score)), h('small', null, 'من ١٠٠')),
          h('p', { class: 'gm-msg' }, msg),
          h('div', { class: 'gm-kv' }, [['✅ الصحيحة', toAr(cor) + ' / ' + toAr(tot)], ['❌ الخاطئة', toAr(tot - cor)], ['⭐ نقاط اللعبة', toAr(ctx.pts)], ['⏱️ الوقت', toAr(Math.floor(secs / 60)) + ':' + String(secs % 60).padStart(2, '0').replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d])], ['🧪 نقاط الخبرة', '+' + toAr(R.xp)], ['🏅 أفضل نتيجة', toAr(best)], ['📋 الوضع', ctx.mode === 'off' ? 'اختبار رسمي' : 'تدريب']].concat(x.extra ? Object.entries(x.extra) : []).map(k => h('div', null, h('small', null, k[0]), h('b', null, k[1])))),
          h('p', { class: 'gm-lv' }, lv.ic + ' مستواك: ' + lv.name + (lv.next ? ' — بقي ' + toAr(lv.next - R.prof.xp) + ' نقطة إلى «' + lv.nextName + '»' : '')),
          nb.length ? h('div', { class: 'gm-badges' }, h('b', null, '🎖️ وسام جديد: '), nb) : null,
          h('p', { class: 'gm-save' }, saveMsg),
          h('div', { class: 'gm-acts' }, sendBtn, again, reviewBtn, retryBtn, hubBtn)),
        certBox, review));
      PF.S.arabize && PF.S.arabize(body);
      body.scrollTop = 0;
    }
    if (opt.direct) { const w = GM.who(); if (w) run(w, opt.mode || 'tr'); }
  };

  /* ---------- شهادة الإتقان ---------- */
  function cert(att, ctx) {
    const stars = att.score >= 100 ? 3 : att.score >= 90 ? 2 : 1, inf = PF.info(att.L) || {}, meta = GM.byId(att.g), code = GM.certCode(att), cur = PF.CUR();
    const card = h('div', { class: 'gm-cert' },
      h('div', { class: 'gm-cert-in' },
        h('div', { class: 'gm-medal' }, '🏅'), h('small', null, cur.ministry + ' — ' + cur.school), h('h3', null, 'شهادة إتقان'),
        h('p', null, 'تشهد منصة العلوم التفاعلية بأن الطالب'), h('h2', { class: 'gm-cname' }, att.name), h('p', null, 'الشعبة ' + att.sec + ' — أتقن لعبة «' + meta.name + '»'),
        h('p', null, 'الدرس ' + (inf.code || '') + ' ' + (inf.part || '') + ': ' + (inf.title || '')),
        h('div', { class: 'gm-stars' }, [1, 2, 3].map(k => h('i', { class: k <= stars ? 'on' : '', style: '--d:' + k }, '⭐'))),
        h('p', { class: 'gm-cs' }, 'الدرجة ' + toAr(att.cor) + ' من ' + toAr(att.tot) + ' (' + toAr(att.score) + '٪)'),
        h('div', { class: 'gm-cf' }, h('span', null, '📅 ' + att.date.replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d])), h('span', null, cur.teacher), h('span', { class: 'ltr' }, '🔐 ' + code))));
    let tilt = e => { const r = card.getBoundingClientRect(), p = e.touches ? e.touches[0] : e; const x = (p.clientX - r.left) / r.width - .5, y = (p.clientY - r.top) / r.height - .5; card.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 8}deg)`; };
    if (!PF.reduced()) { card.addEventListener('pointermove', tilt); card.addEventListener('pointerleave', () => { card.style.transform = ''; }); }
    const save = h('button', { class: 'gm-btn pri', type: 'button', onclick: () => certPNG(att, stars, code) }, '💾 حفظ الشهادة صورة');
    const env = h('div', { class: 'gm-env' }, h('div', { class: 'gm-flap' }), card);
    setTimeout(() => { env.classList.add('open'); GM.sfx.bell(); }, 500);
    return h('div', { class: 'gm-card gm-certw' }, env, h('div', { class: 'gm-acts' }, save), h('p', { class: 'gm-note' }, '📨 أرسل الشهادة مع رسالة النتيجة لمعلمك عبر Teams.'));
  }
  function certPNG(att, stars, code) {
    const cv = D.createElement('canvas'), Wd = 1600, Ht = 1130; cv.width = Wd; cv.height = Ht; const c = cv.getContext('2d');
    const wd = GM.world(att.L), inf = PF.info(att.L) || {}, meta = GM.byId(att.g), cur = PF.CUR(), F = GM.FONT;
    const g = c.createLinearGradient(0, 0, Wd, Ht); g.addColorStop(0, wd.sky1); g.addColorStop(1, wd.sky2); c.fillStyle = g; c.fillRect(0, 0, Wd, Ht);
    c.fillStyle = '#fffdf7'; c.beginPath(); c.roundRect(60, 60, Wd - 120, Ht - 120, 40); c.fill();
    const bg = c.createLinearGradient(0, 0, Wd, 0); bg.addColorStop(0, wd.c1); bg.addColorStop(1, wd.c2); c.strokeStyle = bg; c.lineWidth = 18; c.stroke();
    c.strokeStyle = '#c9a227'; c.lineWidth = 3; c.beginPath(); c.roundRect(96, 96, Wd - 192, Ht - 192, 28); c.stroke();
    c.direction = 'rtl'; c.textAlign = 'center'; c.fillStyle = '#334155';
    c.font = `600 30px ${F}`; c.fillText(cur.ministry + ' — ' + cur.school, Wd / 2, 175);
    c.fillStyle = wd.c1; c.font = `900 92px ${F}`; c.fillText('شهادة إتقان', Wd / 2, 300);
    c.fillStyle = '#475569'; c.font = `500 34px ${F}`; c.fillText('تشهد منصة العلوم التفاعلية بأن الطالب', Wd / 2, 380);
    c.fillStyle = '#0f172a'; c.font = `900 78px ${F}`; c.fillText(att.name, Wd / 2, 480);
    c.fillStyle = '#334155'; c.font = `600 36px ${F}`; c.fillText('الشعبة ' + att.sec + ' — أتقن لعبة «' + meta.name + '»', Wd / 2, 560);
    c.fillText('الدرس ' + (inf.code || '') + ' ' + (inf.part || '') + ': ' + (inf.title || ''), Wd / 2, 615);
    c.font = `72px ${F}`; for (let k = 0; k < 3; k++) { c.globalAlpha = k < stars ? 1 : .2; c.fillText('⭐', Wd / 2 + (k - 1) * 110, 730); } c.globalAlpha = 1;
    c.fillStyle = wd.c1; c.font = `800 44px ${F}`; c.fillText('الدرجة ' + toAr(att.cor) + ' من ' + toAr(att.tot) + ' (' + toAr(att.score) + '٪)', Wd / 2, 830);
    c.fillStyle = '#475569'; c.font = `600 30px ${F}`; c.fillText('التاريخ: ' + att.date.replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) + '   |   ' + cur.teacher, Wd / 2, 920);
    c.direction = 'ltr'; c.font = `700 30px ${F}`; c.fillText('🔐 ' + code, Wd / 2, 980);
    const med = c.createRadialGradient(240, 250, 10, 240, 250, 110); med.addColorStop(0, '#fff3b0'); med.addColorStop(.6, '#f5c542'); med.addColorStop(1, '#b8860b'); c.fillStyle = med; c.beginPath(); c.arc(240, 250, 100, 0, 7); c.fill(); c.font = '90px serif'; c.fillText('🏅', 240, 282);
    cv.toBlob(b => { if (b) PF.saveFile('شهادة إتقان - ' + att.name + '.png', b); }, 'image/png');
  }

  /* ---------- لعبة «إعادة أخطائي» ---------- */
  GM.IMPL.quiz = { run: async ctx => {
    const box = h('div', { class: 'gm-quizbg' }, h('div', { class: 'gm-big' }, '🎯'), h('h2', null, 'جولة تصحيح الأخطاء'), h('p', null, 'كل سؤال تصححه يقرّبك من وسام «مكتشف الأخطاء».'));
    ctx.el.append(box);
    for (ctx.i = 0; ctx.i < ctx.n; ctx.i++) { ctx.hud(); const ok = await ctx.ask(ctx.qs[ctx.i]); if (ok) ctx.addPts(10); }
    ctx.end();
  } };

  /* ---------- كيف تلعب + المهمة ---------- */
  GM.HOW = {
    mil: [['🪜', '١٢ سؤالاً من الأسهل إلى الأصعب'], ['🛟', 'محطتان آمنتان عند السؤال ٥ و١٠'], ['🎁', 'ثلاث وسائل: حذف إجابتين، الجمهور، اتصال بصديق'], ['🏳️', 'تستطيع الانسحاب بجائزتك']],
    shot: [['❓', 'أجب صحيحاً لتربح رمية (+١٠)'], ['🎯', 'أوقف مؤشر الاتجاه في الأخضر'], ['💪', 'ثم مؤشر القوة في الذهبي'], ['🏀', 'السلة +٢٠ والثلاثية +٣٠']],
    tower: [['🧱', 'كل إجابة صحيحة = طابق جديد'], ['💔', 'الخاطئة تهز البرج وتخصم قلباً (٣ قلوب)'], ['🚩', '١٠ صحيحة أو أكثر = العلم على القمة']],
    maze: [['⬆️', 'تحرك بالأسهم أو W A S D أو أزرار الشاشة'], ['🚪', 'اقترب من الباب الذهبي وأجب لتفتحه'], ['💎', 'الجواهر في الممرات الجانبية +٢٠'], ['🟩', 'اخرج من البوابة الخضراء']],
    race: [['🏁', 'عدّ تنازلي ثم ١٢ بوابة أسئلة'], ['🔥', 'الصحيحة = نيترو، والخاطئة = تباطؤ'], ['🕹️', 'وجّه بالأسهم أو A/D أو أزرار الشاشة'], ['🚧', 'تجنّب الأقماع']],
    run: [['🏃', 'اركض على ٣ مسارات: الأسهم أو السحب'], ['⬆️', 'اقفز الحواجز بالمسافة، وغيّر المسار أمام الجدران'], ['🚪', 'ادخل بوابة الإجابة الصحيحة'], ['❤️', '٣ قلوب، وزر ⏸ للقراءة']],
    arch: [['🎯', 'صوّب بالفأرة أو السحب أو الأسهم'], ['🏹', 'اضغط مطوّلاً لشد القوس واترك للإطلاق'], ['🥇', 'المركز الذهبي ١٠ والأحمر ٧ والباقي ٤'], ['💨', 'بعد السؤال ٤ رياح، وبعد ٨ أهداف متحركة']],
    battle: [['🎯', 'أمر المهمة في الأعلى هو السؤال'], ['🔫', 'أصب العدو الذي يحمل الإجابة: المس العدو أو رقمه ١–٤'], ['🛡️', 'قدرات: ❄️ تجميد F، 🛡️ درع G، 💣 قنبلة B، 📡 رادار R'], ['👑', 'الزعيم في آخر مرحلة']],
    quiz: [['🎯', 'أسئلة أخطأت فيها من قبل'], ['📖', 'اقرأ التفسير بعد كل سؤال']]
  };
  GM.MISSION = { mil: 'اصعد سلّم الجوائز حتى ١٠٠٠٠٠ نقطة بإجابات علمية صحيحة.', shot: 'اربح الرميات بإجاباتك الصحيحة وسجّل أكبر عدد من السلال.', tower: 'ابنِ أعلى برج بإجاباتك الصحيحة وارفع العلم.', maze: 'افتح الأبواب الذهبية الثمانية واخرج من المتاهة.', race: 'اربح السباق: كل إجابة صحيحة تمنحك اندفاعة نيترو.', run: 'اعبر بوابات الإجابات الصحيحة حتى خط النهاية.', arch: 'أصب الأهداف التي تحمل الإجابات الصحيحة بدقة.', battle: 'دافع عن عالم الدرس: أصب الأعداء الذين يحملون الإجابات الصحيحة وتغلّب على الزعيم.', quiz: 'صحّح الأسئلة التي أخطأت فيها سابقاً.' };

  /* ---------- رابط الطلاب ---------- */
  GM.base = () => PF.get('baseUrl', '') || PF.get('pubUrl', '') || location.href.split('#')[0];
  /* ---------- رسالة النتيجة للمعلم ---------- */
  GM.sendBox = att => {
    const inf = PF.info(att.L) || {}, meta = GM.byId(att.g) || { name: att.g }, mm = Math.floor((att.secs || 0) / 60), ss = String((att.secs || 0) % 60).padStart(2, '0');
    const txt = ['📨 نتيجة من منصة العلوم التفاعلية', 'الطالب: ' + att.name + ' — الشعبة ' + att.sec + ' (رقم ' + att.i + ' في الكشف)', 'الدرس ' + (inf.code || '') + ' ' + (inf.part || '') + ': ' + (inf.title || ''), 'اللعبة: ' + meta.name + (att.mode === 'off' ? ' — اختبار رسمي' : ' — تدريب'), 'الدرجة: ' + att.cor + ' من ' + att.tot + ' (' + att.score + '٪) — الوقت ' + mm + ':' + ss, 'التاريخ: ' + att.date, 'رمز النتيجة (لا تعدّله):'].join('\n').replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) + '\n' + GM.rpTok(att);
    const box = h('textarea', { class: 'gm-in gm-sendtx', readonly: '', rows: 9 }); box.value = txt;
    const copy = async () => { try { await navigator.clipboard.writeText(txt); PF.S.toast('✔️ نُسخت الرسالة — الصقها في محادثة معلمك على Teams', 'ok'); return true; } catch (e) { box.focus(); box.select(); try { if (D.execCommand('copy')) { PF.S.toast('✔️ نُسخت الرسالة', 'ok'); return true; } } catch (e2) { } PF.S.toast('حدّد النص في المربع وانسخه'); return false; } };
    const share = navigator.share ? h('button', { class: 'gm-btn', type: 'button', onclick: async () => { try { await navigator.share({ text: txt }); } catch (e) { copy(); } } }, '📤 مشاركة (Teams / واتساب)') : null;
    PF.S.modal('📨 أرسل نتيجتك للمعلم', h('div', { class: 'gm-share' },
      h('ol', { class: 'gm-steps' }, h('li', null, 'اضغط «انسخ الرسالة».'), h('li', null, 'افتح Microsoft Teams ← محادثة معلمك (أو قناة الواجب).'), h('li', null, 'الصق الرسالة وأرسلها. انتهى!')),
      PF.resultQR ? PF.resultQR(att) : null, box, h('div', { class: 'gm-acts' }, h('button', { class: 'gm-btn pri', type: 'button', onclick: copy }, '📋 انسخ الرسالة'), share),
      h('p', { class: 'gm-note' }, '🔐 الرمز في آخر الرسالة يقرؤه نظام المعلم ليضيف نتيجتك إلى كشف الشعبة تلقائياً. لا تعدّله.')), { wide: true });
  };
  /* رابط الشعبة الموحد: #/s/<الشعبة>/<المفتاح> ← يفتح أسماء الشعبة على جهاز الطالب ثم ينقله إلى ألعاب الدروس */
  PF.routes['s'] = async (a) => {
    const sec = decodeURIComponent((a || [])[0] || ''), key = (a || [])[1] || '';
    const ok = sec && key ? await GM.useLinkKey(sec, key) : false;
    if (ok) { const w = GM.who(); if (w && !w.real && (sec === 'all' || w.sec === sec)) GM.setWho(null); PF.set('mySec', sec); }
    history.replaceState(null, '', '#/gm'); PF.routes.gm ? PF.routes.gm([]) : (location.hash = '#/gm');
    PF.S.toast(ok ? '✅ ظهرت أسماء الشعبة ' + toAr(sec) + ' — اختر اسمك عند أول لعبة' : '⚠️ الرابط غير مكتمل: اطلب من معلمك رابط الشعبة الصحيح', ok ? 'ok' : '');
  };
  GM.secLink = sec => { const K = PF.linkKeys ? PF.linkKeys() : null; return K && K[sec] ? GM.base() + '#/s/' + encodeURIComponent(sec) + '/' + K[sec] : null; };
  GM.link = (id, g, sec) => { const K = PF.linkKeys ? PF.linkKeys() : null; let u = GM.base() + '#/g/' + id + '/' + g; if (sec) { u += '/' + encodeURIComponent(sec); if (K && K[sec]) u += '/' + K[sec]; } return u; };
  GM.shareBox = (id, g) => {
    const K = PF.linkKeys ? PF.linkKeys() : null, secs = GM.sections();
    const sel = h('select', { class: 'gm-in' }, h('option', { value: 'all' }, 'كل الشعب'), secs.map(s => h('option', { value: s }, toAr(s))));
    const qr = h('div', { class: 'gm-qr' }), out = h('input', { class: 'gm-in ltr', readonly: '' });
    const paint = () => { const u = GM.link(id, g, sel.value); out.value = u; qr.innerHTML = PF.qrSVG ? PF.qrSVG(u, 230) : ''; };
    sel.addEventListener('change', paint);
    const copy = h('button', { class: 'gm-btn pri', type: 'button', onclick: async () => { try { await navigator.clipboard.writeText(out.value); PF.S.toast('🔗 نُسخ رابط الطلاب', 'ok'); } catch (e) { out.select(); PF.S.toast('انسخ الرابط من المربع'); } } }, '🔗 انسخ رابط الطلاب');
    const m = PF.S.modal('🔗 رابط «' + GM.byId(g).name + '» للطلاب', h('div', { class: 'gm-share' },
      h('label', { class: 'gm-lbl' }, 'الشعبة', sel), out, h('div', { class: 'gm-acts' }, copy), qr,
      h('p', { class: 'gm-note' }, K ? '✅ الرابط يحمل مفتاح أسماء الشعبة، فيرى الطالب أسماء شعبته فقط ويختار اسمه. انشره في قناة الصف على Microsoft Teams.' : '⚠️ الكشف مقفل على هذا الجهاز: الرابط يعمل، لكن الطلاب سيختارون أرقامهم بدل أسمائهم. افتح الكشف برمز المعلم من «لوحة المعلم» ثم انسخ الرابط من جديد.'),
      h('p', { class: 'gm-note' }, '🔒 حدود الحماية: الرابط يُظهر اللعبة وحدها بلا قوائم الموقع، لكنه لا يمنع طالباً متمرساً من تعديل الرابط يدوياً للوصول إلى بقية المنصة. والأسماء تظهر لكل من يملك رابط الشعبة.'),
      GM.base() === location.href.split('#')[0] ? h('p', { class: 'gm-note warn' }, 'ℹ️ لم يُضبط «رابط المنصة المنشور» بعد؛ اضبطه من لوحة المعلم حتى يعمل الرابط خارج هذا الجهاز.') : null), { wide: true });
    paint(); return m;
  };

  /* ---------- الرابط المستقل: #/g/Lxx/game[/sec[/key]] ---------- */
  PF.routes.g = async ([id, g, sec, key]) => {
    sec = sec ? decodeURIComponent(sec) : ''; const meta = GM.byId(g || '');
    if (!PF.info(id) || PF.info(id).status !== 'ready' || !meta) return PF.routes['404'] ? PF.routes['404']() : null;
    D.body.classList.add('gm-solo');
    if (key) { const ok = await GM.useLinkKey(sec === 'all' ? 'all' : sec, key); if (ok) { const w = GM.who(); if (w && !w.real && (sec === 'all' || w.sec === sec)) GM.setWho(null); history.replaceState(null, '', '#/g/' + id + '/' + g + (sec ? '/' + encodeURIComponent(sec) : '')); } }
    PF.page(meta.name, h('div', { class: 'gm-soloback' }, h('div', { class: 'gm-big' }, meta.ic), h('h1', null, meta.name), h('button', { class: 'gm-btn pri big', type: 'button', onclick: () => open() }, '▶ افتح اللعبة')));
    const open = () => g === 'sj' ? openSJ(id) : GM.open(id, g, { sec: sec && sec !== 'all' ? sec : '' });
    open();
  };
  /* سين جيم: لعبة صفّية يديرها طالب/المعلم على الشاشة */
  function openSJ(id) { closeStage(); PF.routes.sj([id]); }

  /* ---------- محور ألعاب الدرس: #/gm/Lxx ---------- */
  PF.routes.gm = async ([id, sub]) => {
    if (!id) return lessonsGrid();
    const inf = PF.info(id); if (!inf || inf.status !== 'ready') return PF.routes['404'] ? PF.routes['404']() : null;
    if (sub === 'sheet' || sub === 'key') return GM.sheet(id, sub === 'key');
    const wd = GM.world(id), w = GM.who();
    const main = PF.page('ألعاب ' + inf.title, h('div', { class: 'pf-load' }, '⏳'));
    const B = await GM.bank(id);
    const card = m => {
      const best = w ? GM.best(w, id, m.id) : null;
      const el = h('article', { class: 'gm-gc', style: '--w1:' + wd.c1 + ';--w2:' + wd.c2 },
        h('div', { class: 'gm-gci' }, m.ic), h('h3', null, m.name), h('p', null, m.d),
        h('div', { class: 'gm-tags' }, h('span', { class: 'gm-chip' }, m.tag), m.g3 ? h('span', { class: 'gm-chip soft' }, 'ثلاثية الأبعاد') : null, best != null ? h('span', { class: 'gm-chip ok' }, '🏅 أعلى درجة: ' + toAr(best)) : null),
        h('div', { class: 'gm-acts' }, h('button', { class: 'gm-btn pri', type: 'button', onclick: () => m.id === 'sj' ? (location.hash = '#/sj/' + id) : GM.open(id, m.id) }, '▶ العب'),
          window.SHARE ? SHARE.btn(['g', id, m.id], m.name + ' — ' + inf.title, 'gm-btn', 'مشاركة') : null, window.SHARE && SHARE.framed ? null : h('button', { class: 'gm-btn', type: 'button', onclick: () => GM.shareBox(id, m.id) }, '🔗 رابط بأسماء الشعبة')));
      if (!PF.reduced()) { el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); el.style.setProperty('--rx', ((e.clientY - r.top) / r.height - .5) * -10 + 'deg'); el.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 12 + 'deg'); el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px'); }); el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); }); }
      return el;
    };
    PF.rc(main,
      h('header', { class: 'gm-hero', style: `--w1:${wd.c1};--w2:${wd.c2};--sky1:${wd.sky1};--sky2:${wd.sky2}` }, inf.cover ? h('img', { src: inf.cover, alt: '' }) : null,
        h('div', null, h('span', { class: 'gm-chip' }, '🌍 عالم الدرس: ' + wd.name), h('h1', null, '🎮 ألعاب درس: ' + inf.title), h('p', null, 'الدرس ' + inf.code + ' ' + (inf.part || '') + ' — ثماني ألعاب تقيس هدفي الدرس، وواجب معركة، ولكل لعبة رابط مستقل للطلاب.'),
          w ? whoChip(w, () => PF.routes.gm([id])) : h('p', { class: 'gm-note' }, '👤 سيختار الطالب شعبته واسمه عند فتح أول لعبة.'))),
      h('nav', { class: 'gm-quick' }, [['#/' + id + '/1', '🎞️ الحصة'], ['#/' + id + '/summary', '🖼️ الملخص'], ['#/motion/' + id, '🏃 لعبة الحصة الحركية'], ['#/' + id + '/hw/1', '📝 الواجب ١'], ['#/' + id + '/hw/2', '📝 الواجب ٢'], ['#/gm-me', '👤 ملفي وأوسمتي'], ['#/gm-t', '👨‍🏫 لوحة المعلم'], ['#/gm/' + id + '/sheet', '🧾 ورقة العمل'], ['#/gm/' + id + '/key', '🔑 مفتاح الإجابة']].map(x => h('a', { class: 'pf-btn sm', href: x[0] }, x[1]))),
      h('div', { class: 'gm-grid' }, GM.GAMES.map(card)),
      h('h2', { class: 'pf-sec' }, '⚔️ واجب المعركة'), h('div', { class: 'gm-grid one' }, card(GM.BATTLE)),
      h('p', { class: 'gm-note' }, (B.authored ? '✅ بنك أسئلة مؤلَّف لهذا الدرس: ' : 'ℹ️ بنك مولَّد من محتوى الدرس نفسه: ') + toAr(B.main.length) + ' سؤالاً رئيسياً + ' + toAr(B.run.length) + ' لبنك العدّاء. الأسئلة مرتبة من الأسهل إلى الأصعب وتُخلط في كل مرة.'));
  };
  /* شبكة دروس الألعاب */
  function lessonsGrid() {
    PF.page('ألعاب الدروس', PF.head('🎮 ألعاب الدروس', 'ثماني ألعاب لكل درس + واجب المعركة', 'اختر الدرس لتفتح محور ألعابه: سين جيم، المليون، رمية نظيفة، البرج، المتاهة، والسباق والعدّاء والرماية ثلاثية الأبعاد.', '#f59e0b'), GM.lessonTiles());
  }
  GM.lessonTiles = () => h('div', { class: 'gm-ltiles' }, PF.READY().map(l => { const wd = GM.world(l.id); return h('a', { class: 'gm-lt', href: '#/gm/' + l.id, style: `--w1:${wd.c1};--w2:${wd.c2}` }, l.cover ? h('img', { src: l.cover, alt: '', loading: 'lazy' }) : h('i'), h('span', null, h('small', null, 'الدرس ' + l.code + ' ' + (l.part || '')), h('b', null, l.title), h('em', null, '🌍 ' + wd.name))); }));

  /* قسم الألعاب الموحّد أعلى الرئيسية وساحة الألعاب */
  const wrapRoute = (name, where) => { const o = PF.routes[name]; if (!o) return; PF.routes[name] = (...a) => { const r = o(...a); const add = () => { const m = D.querySelector('main.pf, main') || D.querySelector('#app'); if (!m || m.querySelector('.gm-homesec')) return; const sec = h('section', { class: 'gm-homesec' }, h('div', { class: 'gm-hs-h' }, h('h2', null, 'دروس الفصل — حصة تفاعلية و٨ ألعاب لكل درس'), PF.btn('كل الدروس', '#/gm', 'sm')), GM.lessonTiles()); const ref = where === 'top' ? m.children[1] || null : null; m.insertBefore(sec, ref); PF.S.arabize && PF.S.arabize(sec); }; if (r && r.then) r.then(add); else add(); return r; }; };
  wrapRoute('home', 'top'); wrapRoute('games', 'top');
  if (PF.TOOLS && !PF.TOOLS.some(t => t[0] === '#/gm-t')) PF.TOOLS.push(['#/gm-t', '👨‍🏫', 'لوحة متابعة الألعاب', 'نتائج ألعاب الدروس والواجبات: الطلاب، الإنجاز، مقارنة الشعب، الأسئلة الأصعب، الصدارة، وتصدير CSV.', '#8b5cf6', 'متابعة']);
})();
