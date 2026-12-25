/* =====================================================================
   v3games.js — ألعاب «متفجرة» إضافية + مختبرات افتراضية + افتتاحية سينمائية
   تُسجَّل في V3.T و V3.SC
   ===================================================================== */
(function () {
  'use strict';
  const W = window, D = document, V3 = W.V3; if (!V3) return;
  const T = V3.T, U = V3.U, SIMS = V3.SIMS = {};
  const S = () => W.SCI; const h = (...a) => S().h(...a); const toAr = x => S().toAr(x); const rc = (...a) => S().rc(...a);
  const sfx = () => S().sfx;
  Object.assign(V3.KICK, { story: 'افتتاحية سينمائية', millionaire: 'من سيربح النقاط؟', escape: 'غرفة الهروب', balloons: 'فرقعة البالونات', wheel: 'عجلة الأسئلة', basket: 'رمية نظيفة',
    rockets: 'سباق الصواريخ', match: 'وصّل بخط', memory: 'بطاقات الذاكرة', hotspot: 'ابحث في الصورة', sim: 'مختبر افتراضي', reveal3: 'اكشف الصورة' });
  const COLORS = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#ec4899', '#14b8a6', '#eab308'];
  const shuffle = a => S().shuffle(a);
  const opt = (o, j, onClick, cls = '') => h('button', { class: 'opt3 slab ' + cls, style: `--tc:${['#4338ca', '#0e7490', '#a21caf', '#c2410c'][j % 4]}`, onclick: onClick }, h('span', { class: 'k' }, U.K[j]), h('span', null, o.t));
  const burst = (x, y, color, n = 18) => { const L = D.fullscreenElement || D.body; for (let i = 0; i < n; i++) { const p = h('i', { class: 'spark3', style: `left:${x}px;top:${y}px;background:${color};--dx:${(Math.random() - .5) * 260}px;--dy:${(Math.random() - .5) * 260}px` }); L.append(p); setTimeout(() => p.remove(), 900); } };
  const flash = (ok) => { const f = h('div', { class: 'flash3 ' + (ok ? 'ok' : 'no') }); (D.fullscreenElement || D.body).append(f); setTimeout(() => f.remove(), 600); };

  /* ===================== افتتاحية سينمائية (قصة تُكتب) ===================== */
  T.story = {
    render(s, { L, el }) {
      const lines = s.lines.map(t => h('p', { class: 'sline' }));
      const q = s.q ? h('div', { class: 'squest' }, h('span', { html: '❓ ' + s.q })) : null;
      const box = h('div', { class: 'story3' },
        h('div', { class: 'stext g3' }, h('div', { class: 'sbadge' }, s.badge || '🎬 حكاية اليوم'), lines, q),
        h('div', { class: 'sstage' }, h('div', { class: 'halo3' }), s.img ? U.fig(L, s.img, s.cap, s.photo ? 'photo' : '') : null, h('div', { class: 'sparks' }, Array.from({ length: 16 }, (_, i) => h('i', { style: `left:${(i * 37) % 100}%;animation-delay:${-i * .4}s;animation-duration:${3 + i % 4}s` })))));
      let stop = false; U.onStop(() => stop = true);
      el._after = async () => {
        for (let i = 0; i < s.lines.length; i++) { const p = lines[i], txt = s.lines[i]; p.classList.add('on');
          for (let c = 0; c <= txt.length; c++) { if (stop) return; p.innerHTML = txt.slice(0, c) + '<b class="cur">▍</b>'; if (c % 3 === 0) S().tone(900 + Math.random() * 200, .015, 'square', .03); await new Promise(r => setTimeout(r, 32)); }
          p.innerHTML = txt; await new Promise(r => setTimeout(r, 380)); }
        if (q && !stop) { q.classList.add('on'); sfx().whoosh(); }
      };
      el._reveal = () => { stop = true; lines.forEach((p, i) => { p.classList.add('on'); p.innerHTML = s.lines[i]; }); q && q.classList.add('on'); };
      return box;
    }
  };

  /* ===================== من سيربح النقاط (المليون) ===================== */
  T.millionaire = {
    render(s, { el }) {
      const ladder = (s.prizes || [5, 10, 20, 40, 80, 150, 300]).slice(0, s.qs.length);
      let i = 0, locked = false, earned = 0; const used = {};
      const rungs = h('div', { class: 'mladder' }, ladder.map((p, j) => h('div', { class: 'rung' }, h('span', null, toAr(j + 1)), h('b', null, toAr(p) + ' نقطة'))).reverse());
      const qbar = h('div', { class: 'mq' }), opts = h('div', { class: 'mopts' }), out = h('div', { class: 'mout' });
      const life = (k, icon, label, fn) => h('button', { class: 'life', onclick: e => { if (used[k] || locked) return; used[k] = 1; e.currentTarget.classList.add('used'); sfx().whoosh(); fn(); } }, h('span', null, icon), label);
      const lifes = h('div', { class: 'lifes' },
        life('ff', '½', '٥٠:٥٠', () => { const Q = s.qs[i]; const wrong = Q.options.map((o, j) => j).filter(j => Q.options[j].k !== Q.correct); shuffle(wrong).slice(0, 2).forEach(j => opts.children[j].classList.add('gone')); }),
        life('ask', '👥', 'اسأل زميلك', () => U.diceTool('s')),
        life('call', '📞', 'اتصل بصديق', () => U.timerTool(30)));
      const paint = () => {
        locked = false; rc(out);
        [...rungs.children].reverse().forEach((r, j) => { r.classList.toggle('cur', j === i); r.classList.toggle('done', j < i); });
        if (i >= s.qs.length) { rc(qbar, h('span', null, '🏆 أجبتم عن جميع الأسئلة! رصيدكم ' + toAr(earned) + ' نقطة')); rc(opts); out.append(U.awardRow(earned, 'أضيفوا للمجموعة')); U.winFx(el); S().confetti(240); S().arabize(el); return; }
        const Q = s.qs[i]; rc(qbar, h('span', { html: Q.q }));
        rc(opts, Q.options.map((o, j) => h('button', { class: 'mopt', onclick: e => choose(e.currentTarget, o) }, h('i', null, U.K[j] + ':'), h('span', null, o.t))));
        S().arabize(qbar); S().arabize(opts);
      };
      const choose = (b, o) => {
        if (locked || b.classList.contains('gone')) return; locked = true; b.classList.add('final'); sfx().drum();
        setTimeout(() => { const Q = s.qs[i], ok = o.k === Q.correct; [...opts.children].forEach((x, j) => Q.options[j].k === Q.correct && x.classList.add('right'));
          if (ok) { b.classList.remove('final'); earned = ladder[i]; sfx().win(); flash(true); rc(out, U.fb(true, Q.why || ''), U.tbtn('next', 'السؤال التالي', () => { i++; paint(); }, '#16a34a')); }
          else { b.classList.add('wrong'); sfx().bad(); flash(false); rc(out, U.fb(false, (Q.why || '') + ' <br>رصيدكم: <b>' + toAr(earned) + '</b> نقطة.'), U.awardRow(earned, 'أضيفوا للمجموعة'), U.tbtn('next', 'أكمل التحدي', () => { i++; paint(); }, '#475569', 'ghost')); }
          S().arabize(out); }, 1500);
      };
      el._reveal = () => { const Q = s.qs[i]; if (Q) [...opts.children].forEach((x, j) => Q.options[j].k === Q.correct && x.classList.add('right')); };
      paint();
      return h('div', { class: 'mill3' }, h('div', { class: 'mstage' }, h('div', { class: 'beams' }), h('div', { class: 'mtop' }, U.diceBtn(), lifes), qbar, opts, out), rungs);
    }
  };

  /* ===================== غرفة الهروب ===================== */
  const LOCK = `<svg viewBox="0 0 100 120"><defs><linearGradient id="lk1" x1="0" x2="1"><stop offset="0" stop-color="#7c5a12"/><stop offset=".45" stop-color="#fde68a"/><stop offset=".6" stop-color="#facc15"/><stop offset="1" stop-color="#7c5a12"/></linearGradient></defs><path class="shk" d="M28 52V34a22 22 0 0144 0v18" fill="none" stroke="#cbd5e1" stroke-width="10"/><rect x="14" y="50" width="72" height="62" rx="12" fill="url(#lk1)" stroke="#5b4210" stroke-width="3"/><circle cx="50" cy="76" r="8" fill="#3b2a06"/><rect x="47" y="80" width="6" height="16" rx="3" fill="#3b2a06"/></svg>`;
  T.escape = {
    render(s, { el }) {
      let i = 0, code = '';
      const locks = s.locks.map((_, j) => h('div', { class: 'padl3', html: LOCK }, h('span', null, toAr(j + 1))));
      const door = h('div', { class: 'door3' }, h('div', { class: 'leaf' }, h('div', { class: 'panels' }), h('div', { class: 'locks' }, locks), h('div', { class: 'knob' })), h('div', { class: 'light' }), h('div', { class: 'exit' }, '🏁 خرجتم!'));
      const disp = h('div', { class: 'kdisp' }), card = h('div', { class: 'ecard g3' }), out = h('div');
      const paint = () => { disp.textContent = code ? toAr(code) : '- - -'; };
      const showQ = () => {
        code = ''; paint(); rc(out);
        if (i >= s.locks.length) { door.classList.add('open'); sfx().win(); S().confetti(260); rc(card, h('h3', { class: 'h3x' }, '🎉 فتحتم كل الأقفال وهربتم من الغرفة!'), U.awardRow(s.points || 20, 'الجائزة')); S().arabize(card); return; }
        const Lk = s.locks[i];
        rc(card, h('div', { class: 'enum' }, '🔒 القفل ' + toAr(i + 1) + ' من ' + toAr(s.locks.length)), h('p', { class: 'eq3', html: Lk.q }),
          Lk.options ? h('div', { class: 'eopts' }, Lk.options.map((o, j) => h('div', { class: 'eo' }, h('b', null, toAr(j + 1)), h('span', { html: o })))) : null,
          h('div', { class: 'ehint' }, '💡 ' + (Lk.hint || (Lk.options ? 'الرمز = رقم الإجابة الصحيحة' : 'أدخل الرقم'))));
        S().arabize(card);
      };
      const press = d => { if (code.length >= 4) return; code += d; sfx().click(); paint(); };
      const tryOpen = () => {
        const Lk = s.locks[i]; if (!Lk) return;
        if (code === String(Lk.code)) { locks[i].classList.add('open'); sfx().unlock(); flash(true); rc(out, U.fb(true, Lk.why || '')); S().arabize(out); i++; setTimeout(showQ, 1300); }
        else { disp.classList.add('err'); sfx().bad(); setTimeout(() => disp.classList.remove('err'), 500); code = ''; paint(); }
      };
      const pad = h('div', { class: 'kpad' }, [1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => h('button', { class: 'slab', style: '--tc:#334155', onclick: () => press(String(d)) }, toAr(d))),
        h('button', { class: 'slab', style: '--tc:#b91c1c', onclick: () => { code = ''; paint(); } }, '⌫'), h('button', { class: 'slab', style: '--tc:#334155', onclick: () => press('0') }, '٠'), h('button', { class: 'slab', style: '--tc:#16a34a', onclick: tryOpen }, '🔓'));
      el._reveal = () => { const Lk = s.locks[i]; if (Lk) rc(out, h('div', { class: 'feedback3 ok' }, 'الرمز: ' + toAr(Lk.code))); };
      showQ();
      return h('div', { class: 'esc3' }, h('div', { class: 'eleft' }, h('div', { class: 'estory' }, s.story || '🚪 أنتم محبوسون في المختبر! افتحوا الأقفال بالإجابات الصحيحة.'), door, s.timer ? U.tbtn('timer', 'ابدأ العدّ التنازلي', () => U.timerTool(s.timer), '#ef4444') : null),
        h('div', { class: 'eright' }, card, h('div', { class: 'kwrap' }, disp, pad), out));
    }
  };

  /* ===================== فرقعة البالونات ===================== */
  T.balloons = {
    render(s, { el }) {
      const field = h('div', { class: 'bfield' }); let run = false, raf = 0, t0 = 0, hit = 0, miss = 0; const total = s.items.filter(x => x.ok).length;
      const score = h('div', { class: 'bscore' }), clock = h('div', { class: 'bclock' }), res = h('div');
      const paintScore = () => { score.innerHTML = '🎯 ' + toAr(hit) + ' / ' + toAr(total) + '  |  ❌ ' + toAr(miss); };
      let pool = [], live = [];
      const spawn = () => {
        if (!pool.length) pool = shuffle(s.items.filter(it => !it.done));
        const it = pool.pop(); if (!it) return;
        const W0 = field.offsetWidth, x = 40 + Math.random() * (W0 - 260), c = COLORS[Math.random() * COLORS.length | 0];
        const b = h('div', { class: 'balloon', style: `--bc:${c};left:${x}px` }, h('span', null, it.t), h('i', { class: 'str' }));
        b._y = field.offsetHeight + 40; b._sp = 1.1 + Math.random() * .9; b._ph = Math.random() * 6; b._it = it; b._x = x;
        b.onpointerdown = e => { e.stopPropagation(); if (!run || b._gone) return; const r = b.getBoundingClientRect();
          if (it.ok) { it.done = true; hit++; b._gone = true; b.classList.add('pop'); sfx().pop(); burst(r.left + r.width / 2, r.top + r.height / 2, c); setTimeout(() => b.remove(), 300); if (hit >= total) end(true); }
          else { miss++; b.classList.add('nope'); sfx().bad(); S().toast(it.why || 'ليست من الإجابات الصحيحة'); setTimeout(() => b.classList.remove('nope'), 500); }
          paintScore(); };
        field.append(b); live.push(b);
      };
      let last = 0;
      const loop = ts => { if (!run) return; const el2 = (ts - t0) / 1000, left = Math.max(0, (s.secs || 45) - el2); clock.textContent = '⏱ ' + toAr(Math.ceil(left));
        if (ts - last > (s.every || 900)) { spawn(); last = ts; }
        live = live.filter(b => { if (b._gone || !b.isConnected) return false; b._y -= b._sp * 2.2; b.style.transform = `translate(${Math.sin(ts / 600 + b._ph) * 18}px, ${b._y}px)`; if (b._y < -220) { b.remove(); return false; } return true; });
        if (left <= 0) return end(false); raf = requestAnimationFrame(loop); };
      const end = win => { run = false; cancelAnimationFrame(raf); live.forEach(b => b.remove()); live = [];
        const missed = s.items.filter(x => x.ok && !x.done).map(x => x.t);
        rc(res, h('div', { class: 'feedback3 ' + (win ? 'ok' : '') }, h('b', null, (win ? '🎉 فرقعتم كل الإجابات الصحيحة!' : '⏰ انتهى الوقت!') + ' النتيجة: ' + toAr(hit) + ' من ' + toAr(total)), missed.length ? h('div', null, 'فاتكم: ' + missed.join('، ')) : null), U.awardRow(Math.max(2, hit * 2)));
        if (win) U.winFx(el); S().arabize(res); };
      const start = () => { if (run) return; s.items.forEach(x => x.done = false); hit = miss = 0; pool = []; rc(res); paintScore(); run = true; t0 = performance.now(); last = 0; raf = requestAnimationFrame(loop); sfx().whoosh(); };
      U.onStop(() => { run = false; cancelAnimationFrame(raf); });
      el._reveal = () => rc(res, h('div', { class: 'feedback3 ok' }, 'الإجابات الصحيحة: ' + s.items.filter(x => x.ok).map(x => x.t).join('، ')));
      paintScore(); clock.textContent = '⏱ ' + toAr(s.secs || 45);
      return h('div', { class: 'game3' }, h('div', { class: 'bar' }, U.diceBtn(), U.tbtn('play', 'ابدأ الفرقعة!', start, '#e11d48'), h('span', { class: 'bprompt', html: '🎈 ' + s.q }), h('span', { class: 'sp' }), score, clock),
        h('div', { class: 'gstage' }, field, h('div', { class: 'bres' }, res)));
    }
  };

  /* ===================== عجلة الأسئلة ===================== */
  T.wheel = {
    render(s, { el }) {
      const segs = s.segs || [{ t: '١٠', p: 10 }, { t: '×٢', p: 'x2' }, { t: '٥', p: 5 }, { t: '🎁', p: 'gift' }, { t: '١٥', p: 15 }, { t: '٥', p: 5 }, { t: '٢٠', p: 20 }, { t: '😅', p: 'skip' }];
      const n = segs.length, a = 360 / n; let rot = 0, qi = 0, spinning = false;
      const grad = segs.map((g, j) => `${COLORS[j % COLORS.length]} ${j * a}deg ${(j + 1) * a}deg`).join(',');
      const disc = h('div', { class: 'wdisc', style: `background:conic-gradient(${grad})` }, segs.map((g, j) => h('span', { class: 'wl', style: `transform:rotate(${j * a + a / 2}deg) translateY(-160px)` }, g.t)));
      const panel = h('div', { class: 'wpanel g3' }, h('p', { class: 'p3' }, '🎡 أدِر العجلة لتعرف قيمة السؤال!'));
      const spin = () => { if (spinning) return; spinning = true; const k = Math.random() * n | 0; rot += 360 * 5 + (360 - (k * a + a / 2)) - (rot % 360); disc.style.transform = `rotate(${rot}deg)`; sfx().drum();
        setTimeout(() => { spinning = false; const g = segs[k]; sfx().coin(); ask(g); }, 4200); };
      const ask = g => {
        if (g.p === 'skip') { rc(panel, h('h3', { class: 'h3x' }, '😅 خسارة دور! تنتقل العجلة للمجموعة التالية.')); return S().arabize(panel); }
        if (g.p === 'gift') { S().confetti(); rc(panel, h('h3', { class: 'h3x' }, '🎁 هدية! ٥ نقاط دون سؤال'), U.awardRow(5)); return S().arabize(panel); }
        const Q = s.qs[qi++ % s.qs.length], pts = g.p === 'x2' ? 20 : g.p; const out = h('div');
        rc(panel, h('div', { class: 'wval' }, g.p === 'x2' ? 'نقاط مضاعفة ×٢ (٢٠)' : 'قيمة السؤال: ' + toAr(pts)), h('p', { class: 'h3x', style: 'font-size:32px', html: Q.q }),
          h('div', { style: 'display:grid;gap:10px' }, Q.options.map((o, j) => opt(o, j, e => { const ok = o.k === Q.correct; e.currentTarget.classList.add(ok ? 'right' : 'wrong'); ok ? (sfx().ok(), flash(true)) : sfx().bad(); rc(out, U.fb(ok, Q.why || ''), ok ? U.awardRow(pts) : null); S().arabize(out); }))), out);
        S().arabize(panel);
      };
      return h('div', { class: 'wheel3' }, h('div', { class: 'wwrap' }, h('div', { class: 'wptr' }), disc, h('button', { class: 'whub', onclick: spin }, 'أدِر'), h('div', { class: 'wlights' }, Array.from({ length: 24 }, (_, j) => h('i', { style: `transform:rotate(${j * 15}deg) translateY(-262px)` })))),
        h('div', { style: 'display:flex;flex-direction:column;gap:14px;min-height:0' }, h('div', { class: 'bar', style: 'display:flex;gap:12px;align-items:center' }, U.diceBtn(), U.tbtn('play', 'أدِر العجلة', spin, '#7c3aed')), panel));
    }
  };

  /* ===================== رمية نظيفة (كرة السلة) ===================== */
  const HOOP = `<svg viewBox="0 0 300 260" class="hoopsvg"><defs><linearGradient id="bb" x1="0" y1="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cbd5e1"/></linearGradient></defs>
    <rect x="40" y="10" width="220" height="140" rx="10" fill="url(#bb)" stroke="#475569" stroke-width="5"/><rect x="110" y="60" width="80" height="60" fill="none" stroke="#ef4444" stroke-width="5"/>
    <ellipse cx="150" cy="150" rx="62" ry="12" fill="none" stroke="#ea580c" stroke-width="8"/><path d="M92 152 L110 230 M208 152 L190 230 M120 156 L130 232 M180 156 L170 232 M150 162 L150 234 M100 190 Q150 205 200 190 M106 215 Q150 228 194 215" stroke="#e2e8f0" stroke-width="3" fill="none" opacity=".9"/></svg>`;
  T.basket = {
    render(s, { el }) {
      let i = 0, made = 0; const ball = h('div', { class: 'ball3' }), court = h('div', { class: 'court3' }, h('div', { class: 'hoop3', html: HOOP }), ball, h('div', { class: 'cfloor' }));
      const card = h('div', { class: 'g3', style: 'padding:22px;display:flex;flex-direction:column;gap:14px' }), score = h('div', { class: 'bscore' });
      const paint = () => { score.textContent = '🏀 ' + toAr(made) + ' / ' + toAr(s.qs.length);
        if (i >= s.qs.length) { rc(card, h('h3', { class: 'h3x' }, '🏆 النتيجة: ' + toAr(made) + ' سلات!'), U.awardRow(made * (s.per || 3))); U.winFx(el); S().arabize(card); return; }
        const Q = s.qs[i], out = h('div'); let done = false;
        rc(card, h('div', { class: 'enum' }, 'الرمية ' + toAr(i + 1) + ' من ' + toAr(s.qs.length)), h('p', { class: 'h3x', style: 'font-size:32px', html: Q.q }),
          h('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:10px' }, Q.options.map((o, j) => opt(o, j, e => { if (done) return; done = true; const ok = o.k === Q.correct; e.currentTarget.classList.add(ok ? 'right' : 'wrong'); shoot(ok); if (ok) made++;
            rc(out, U.fb(ok, Q.why || ''), U.tbtn('next', 'الرمية التالية', () => { i++; ball.className = 'ball3'; paint(); }, '#ea580c')); S().arabize(out); score.textContent = '🏀 ' + toAr(made) + ' / ' + toAr(s.qs.length); }))), out);
        S().arabize(card); };
      const shoot = ok => { ball.className = 'ball3 ' + (ok ? 'in' : 'miss'); sfx().whoosh(); setTimeout(() => { if (ok) { sfx().win(); const r = court.querySelector('.hoop3').getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height * .6, '#f97316', 26); } else sfx().boing(); }, 1000); };
      el._reveal = () => { const Q = s.qs[i]; if (Q) [...card.querySelectorAll('.opt3')].forEach((b, j) => Q.options[j].k === Q.correct && b.classList.add('right')); };
      paint();
      return h('div', { class: 'bask3' }, court, h('div', { style: 'display:flex;flex-direction:column;gap:12px;min-height:0' }, h('div', { style: 'display:flex;gap:12px;align-items:center' }, U.diceBtn(), h('span', { style: 'flex:1' }), score), card));
    }
  };

  /* ===================== سباق الصواريخ ===================== */
  const ROCKET = c => `<svg viewBox="0 0 60 120"><defs><linearGradient id="rk${c.slice(1)}" x1="0" x2="1"><stop offset="0" stop-color="${c}"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="${c}"/></linearGradient></defs><path d="M30 4 C48 24 50 56 46 86 L14 86 C10 56 12 24 30 4z" fill="url(#rk${c.slice(1)})" stroke="#0f172a" stroke-width="2"/><circle cx="30" cy="40" r="9" fill="#bae6fd" stroke="#0f172a" stroke-width="3"/><path d="M14 66 L2 96 L16 88z M46 66 L58 96 L44 88z" fill="${c}" stroke="#0f172a" stroke-width="2"/><path class="flame" d="M18 88 Q30 124 42 88z" fill="#f59e0b"/></svg>`;
  T.rockets = {
    render(s, { el }) {
      const G = S().groups(), key = 'rk3:' + U.st().id + ':' + s.id + ':' + S().curSec(), goal = s.goal || s.qs.length;
      let pos = S().store.get(key, G.map(() => 0)), qi = 0, winner = false;
      const lanes = G.map((g, gi) => h('div', { class: 'lane3', style: '--gc:' + g.c }, h('div', { class: 'track' }, Array.from({ length: goal }, (_, k) => h('i', { style: `bottom:${(k + 1) / goal * 100}%` })), h('div', { class: 'rocket', html: ROCKET(g.c) })), h('button', { class: 'gname', onclick: () => move(gi) }, g.e + ' ' + g.name)));
      const paint = () => lanes.forEach((l, gi) => { const r = l.querySelector('.rocket'); r.style.bottom = `calc(${pos[gi] / goal * 100}% - ${pos[gi] ? 40 : 0}px)`; l.classList.toggle('won', pos[gi] >= goal); });
      const move = gi => { if (pos[gi] >= goal) return; pos[gi]++; S().store.set(key, pos); sfx().whoosh(); paint(); S().award(gi, s.per || 2);
        if (pos[gi] >= goal && !winner) { winner = true; lanes[gi].classList.add('launch'); setTimeout(() => { S().confetti(260); sfx().win(); S().toast('🚀 ' + G[gi].name + ' وصلت أولاً!'); }, 700); } };
      const qcard = h('div', { class: 'g3 rq' }), out = h('div');
      const showQ = () => { const Q = s.qs[qi % s.qs.length]; rc(out); rc(qcard, h('div', { class: 'enum' }, 'سؤال ' + toAr(qi % s.qs.length + 1) + ' / ' + toAr(s.qs.length)), h('p', { class: 'h3x', style: 'font-size:30px', html: Q.q }),
        Q.options ? h('div', { style: 'display:grid;gap:8px' }, Q.options.map((o, j) => h('div', { class: 'ro' + (o.k === Q.correct ? ' c' : '') }, h('b', null, U.K[j]), o.t))) : null,
        h('div', { style: 'display:flex;gap:10px;flex-wrap:wrap' }, U.tbtn('eye', 'اكشف الإجابة', () => { qcard.classList.add('show'); sfx().ok(); }, '#16a34a'), U.tbtn('next', 'التالي', () => { qcard.classList.remove('show'); qi++; showQ(); }, '#475569', 'ghost')));
        S().arabize(qcard); };
      el._reveal = () => qcard.classList.add('show');
      showQ(); paint();
      return h('div', { class: 'rock3' }, h('div', { class: 'lanes' }, lanes),
        h('div', { style: 'display:flex;flex-direction:column;gap:12px;min-height:0' }, h('p', { class: 'p3', style: 'font-size:22px' }, 'كل المجموعات تكتب الإجابة على السبورة الصغيرة، ثم اكشفها واضغط اسم كل مجموعة أجابت صح ليتقدم صاروخها 🚀'),
          qcard, out, U.tbtn('reset', 'إعادة السباق', () => { pos = G.map(() => 0); winner = false; S().store.set(key, pos); lanes.forEach(l => l.classList.remove('launch', 'won')); paint(); }, '#475569', 'ghost')));
    }
  };

  /* ===================== وصّل بخط ===================== */
  T.match = {
    render(s, { el }) {
      const svg = D.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'mlines');
      const box = h('div', { class: 'match3' }); let sel = null, done = 0;
      const R = shuffle(s.pairs.map((p, j) => ({ t: p.b, j })));
      const left = s.pairs.map((p, j) => h('button', { class: 'mi a', onclick: e => pick(e.currentTarget, j) }, h('span', { html: p.a }), h('i', { class: 'dot' })));
      const right = R.map(r => h('button', { class: 'mi b', onclick: e => link(e.currentTarget, r.j) }, h('i', { class: 'dot' }), h('span', { html: r.t })));
      const pick = (b, j) => { if (b.classList.contains('ok')) return; left.forEach(x => x.classList.remove('sel')); b.classList.add('sel'); sel = { b, j }; sfx().click(); };
      const line = (a, b, cls) => { const p = U.local(a.querySelector('.dot'), box), q = U.local(b.querySelector('.dot'), box); const l = D.createElementNS('http://www.w3.org/2000/svg', 'path');
        l.setAttribute('d', `M${p.x} ${p.y} C${(p.x + q.x) / 2} ${p.y} ${(p.x + q.x) / 2} ${q.y} ${q.x} ${q.y}`); l.setAttribute('class', cls); svg.append(l); return l; };
      const link = (b, j) => { if (!sel || b.classList.contains('ok')) return; if (sel.j === j) { line(sel.b, b, 'ok'); sel.b.classList.add('ok'); sel.b.classList.remove('sel'); b.classList.add('ok'); sfx().ok(); sel = null; if (++done === s.pairs.length) U.winFx(el, 'كل التوصيلات صحيحة! 🎉'); }
        else { const l = line(sel.b, b, 'no'); sfx().bad(); setTimeout(() => l.remove(), 700); } };
      el._reveal = () => left.forEach((a, j) => { if (a.classList.contains('ok')) return; const b = right[R.findIndex(r => r.j === j)]; line(a, b, 'ok'); a.classList.add('ok'); b.classList.add('ok'); });
      box.append(svg, h('div', { class: 'mcol' }, left), h('div', { class: 'mcol' }, right));
      return h('div', { class: 'game3' }, U.gameBar(s, h('span', { class: 'p3', style: 'font-size:22px' }, 'اضغط على عنصر من اليمين ثم ما يقابله من اليسار')), h('div', { class: 'gstage' }, box));
    }
  };

  /* ===================== بطاقات الذاكرة ===================== */
  T.memory = {
    render(s, { el }) {
      const cards = shuffle(s.pairs.flatMap((p, j) => [{ t: p.a, j, img: p.img }, { t: p.b, j }])); let open = [], moves = 0, found = 0;
      const mv = h('span', { class: 'bscore' }, 'محاولات: ٠');
      const els = cards.map(c => { const e = h('button', { class: 'mem3', onclick: () => flip(e, c) }, h('div', { class: 'in' }, h('div', { class: 'fr' }, h('span', null, '🧠')), h('div', { class: 'bk' }, c.img ? h('img', { src: U.IMG(U.st().L, c.img) }) : null, h('span', { html: c.t })))); return e; });
      const flip = (e, c) => { if (e.classList.contains('open') || open.length === 2) return; e.classList.add('open'); sfx().click(); open.push([e, c]);
        if (open.length === 2) { moves++; mv.textContent = 'محاولات: ' + toAr(moves); const [a, b] = open;
          if (a[1].j === b[1].j) { setTimeout(() => { a[0].classList.add('ok'); b[0].classList.add('ok'); sfx().ok(); open = []; if (++found === s.pairs.length) U.winFx(el, 'وجدتم كل الأزواج في ' + toAr(moves) + ' محاولة! 🧠'); }, 400); }
          else setTimeout(() => { a[0].classList.remove('open'); b[0].classList.remove('open'); open = []; }, 1000); } };
      el._reveal = () => els.forEach(e => e.classList.add('open', 'ok'));
      return h('div', { class: 'game3' }, U.gameBar(s, mv), h('div', { class: 'gstage memgrid3', style: `--c:${Math.ceil(cards.length / (cards.length > 12 ? 3 : 2))}` }, els));
    }
  };

  /* ===================== ابحث في الصورة ===================== */
  T.hotspot = {
    render(s, { L, el }) {
      let i = 0; const ask = h('div', { class: 'hq' }), out = h('div');
      const box = h('div', { class: 'imgbox', style: 'position:relative;margin:auto' }, h('img', { src: U.IMG(L, s.img), style: 'width:100%;height:100%;filter:drop-shadow(0 30px 30px rgba(0,0,0,.6))', draggable: 'false' }));
      const paint = () => { if (i >= s.targets.length) { rc(ask, h('span', null, '🏆 وجدتم كل الأجزاء!')); U.winFx(el); return; } rc(ask, h('span', { html: '🔍 اضغط على: <b>' + s.targets[i].t + '</b>' })); S().arabize(ask); };
      box.addEventListener('click', e => { if (i >= s.targets.length) return; const r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100, Tg = s.targets[i];
        const ok = Math.hypot(x - Tg.x, (y - Tg.y) * r.height / r.width) <= (Tg.r || 8);
        const mk = h('span', { class: 'hmark ' + (ok ? 'ok' : 'no'), style: `left:${ok ? Tg.x : x}%;top:${ok ? Tg.y : y}%` }, ok ? h('b', null, Tg.t) : null); box.append(mk);
        if (ok) { sfx().ok(); burst(e.clientX, e.clientY, '#4ade80'); rc(out, Tg.info ? U.fb(true, Tg.info) : ''); i++; paint(); } else { sfx().bad(); setTimeout(() => mk.remove(), 700); rc(out, U.fb(false, Tg.hint || 'ابحث مرة أخرى')); } S().arabize(out); });
      el._reveal = () => s.targets.forEach(Tg => box.append(h('span', { class: 'hmark ok', style: `left:${Tg.x}%;top:${Tg.y}%` }, h('b', null, Tg.t))));
      paint();
      return h('div', { class: 'game3' }, U.gameBar(s, ask), h('div', { class: 'gstage', style: 'display:grid;grid-template-columns:1fr 380px;gap:18px' }, h('div', { style: 'position:relative;display:flex;align-items:center;justify-content:center;min-height:0' }, box), h('div', { style: 'display:flex;flex-direction:column;justify-content:center' }, out)));
    }
  };

  /* ===================== المختبر الافتراضي ===================== */
  T.sim = {
    render(s, { L, el }) {
      const f = SIMS[s.sim]; const body = f ? f(s, L, el) : h('div', null, 'مختبر غير معروف: ' + s.sim);
      const qs = (s.tasks || []).map((t, j) => U.step(h('div', { class: 'pt3 g3', style: 'padding:12px 18px;align-items:center' }, h('span', { class: 'orb3 sm', style: '--tc:var(--ph)' }, toAr(j + 1)), h('div', null, h('p', { style: 'font-size:24px', html: t.q }), t.a ? h('p', { class: 'ans', style: 'font-size:22px;color:#86efac', html: '✔ ' + t.a }) : null)), j + 1));
      return h('div', { class: 'ex3', style: '--cols:' + (s.cols || '1.45fr .55fr') }, h('div', { class: 'g3 simbox' }, body), h('div', { class: 'pts' }, h('div', { class: 'ask3 g3 tint', style: '--tc:#22d3ee' }, h('span', { class: 'ic' }, '🧪'), h('span', { html: s.lead || 'حرّكوا المنزلقات ولاحظوا ما يحدث.' })), qs));
    }
  };
  /* أداة منزلق */
  V3.slider = (label, min, max, val, stepv, unit, on) => { const v = h('b', null, toAr(val) + (unit || '')); const r = h('input', { type: 'range', min, max, step: stepv || 1, value: val });
    r.addEventListener('input', () => { v.textContent = toAr(+r.value) + (unit || ''); on(+r.value); }); return h('label', { class: 'sl3' }, h('span', null, label), r, v); };
  const canvasLoop = (cv, draw) => { let run = true, t0 = performance.now(); U.onStop(() => run = false); const f = ts => { if (!run || !cv.isConnected) return; draw(cv.getContext('2d'), (ts - t0) / 1000); requestAnimationFrame(f); }; requestAnimationFrame(f); };
  V3.canvasLoop = canvasLoop;
})();
