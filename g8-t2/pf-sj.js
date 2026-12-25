/* =====================================================
   pf-sj.js — «سين جيم العلوم»: مسابقة الفئات بين فريقين (على نمط سين جيم الخليجي)
   المسار: #/sj/<scope>   (Lxx | Uxx | all | set:ID)
   كل فريق يختار ٣ فئات ← لوحة ٦ فئات × (٢٠٠/٤٠٠/٦٠٠ مرتين) ← وسائل مساعدة:
   🔁 جاوب جوابين، 📞 اتصل بصديق، 🕳️ الحفرة ← مؤقت الفريق ثم مؤقت السرقة ← الإجابة والتعليل
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF;
  const h = (...a) => PF.h(...a), toAr = x => PF.toAr(x);
  const VALS = [200, 200, 400, 400, 600, 600];
  const HELP = { two: ['🔁', 'جاوب جوابين', 'يحق للفريق تقديم إجابتين لهذا السؤال.'], call: ['📞', 'اتصل بصديق', 'يختار الفريق زميلاً من خارج الفريقين ليساعده (٣٠ ثانية).'], pit: ['🕳️', 'الحفرة', 'إذا أجاب الفريق صحيحاً تُخصم قيمة السؤال من الفريق الآخر.'] };
  const MIN_CAT = 3;

  /* ---------- تجهيز الفئات: دمج الفئات الصغيرة في «منوّعات» ---------- */
  function prepCats(pool) {
    const big = pool.cats.filter(c => c.n >= MIN_CAT), small = pool.cats.filter(c => c.n < MIN_CAT);
    const items = pool.items.slice();
    if (small.length) {
      const keys = new Set(small.map(c => c.key)), n = items.filter(q => keys.has(q.cat)).length;
      if (n >= MIN_CAT) { big.push({ key: 'mix', name: 'منوّعات علمية', ic: '🎲', img: '', n }); items.forEach((q, i) => { if (keys.has(q.cat)) items[i] = Object.assign({}, q, { cat: 'mix' }); }); }
    }
    return { cats: big, items };
  }
  /* اختيار ٦ أسئلة متدرجة من الفئة */
  function pickCells(items) {
    const s = PF.shuffle(items).sort((a, b) => (a.diff || 2) - (b.diff || 2)), n = s.length;
    if (n >= 6) {
      const out = []; for (let i = 0; i < 6; i++) { const a = Math.floor(i * n / 6), b = Math.max(a + 1, Math.floor((i + 1) * n / 6)); out.push(s[a + Math.floor(Math.random() * (b - a))]); }
      return out.map((q, i) => ({ v: VALS[i], q }));
    }
    return s.map((q, i) => ({ v: VALS[Math.min(5, Math.round(i * 5 / Math.max(1, n - 1)))], q }));
  }

  PF.routes.sj = async ([scope]) => {
    scope = decodeURIComponent(scope || 'all');
    const stage = h('div', { class: 'sj', id: 'sj' }, h('div', { class: 'pf-load' }, '⏳ جارٍ تجهيز سين جيم…'));
    PF.page('سين جيم العلوم', stage);
    let pool;
    try { pool = await PF.poolScope(scope); } catch (e) { PF.S.rc(stage, h('div', { class: 'pf-card' }, '⚠️ ' + e.message)); return; }
    const P = prepCats(pool);
    if (P.cats.length < 2) return PF.S.rc(stage, h('div', { class: 'pf-card' }, '⚠️ لا توجد فئات كافية لهذا النطاق. أضف أسئلة من استوديو المعلم.'));
    const saved = PF.get('sj:' + scope, null);
    if (saved && !saved.over && saved.cells) return resumeAsk(stage, scope, pool, P, saved);
    setup(stage, scope, pool, P);
  };

  function resumeAsk(stage, scope, pool, P, saved) {
    PF.S.rc(stage, h('div', { class: 'sj-setup' }, logo(),
      h('div', { class: 'sj-resume' }, h('h2', null, '⏸️ لديك لعبة لم تكتمل'), h('p', null, saved.teams.map(t => t.e + ' ' + t.name + ': ' + toAr(t.score)).join('  —  ')),
        h('div', { class: 'sj-row' }, PF.act('▶️ أكمل اللعبة', () => board(stage, scope, pool, saved), 'pri big'), PF.act('🆕 لعبة جديدة', () => { PF.set('sj:' + scope, null); setup(stage, scope, pool, P); }, 'big')))));
    PF.S.arabize(stage);
  }
  const logo = () => h('div', { class: 'sj-logo', 'aria-label': 'سين جيم العلوم' }, h('span', { class: 'sj-l1' }, 'س'), h('span', { class: 'sj-l2' }, 'ج'), h('div', null, h('b', null, 'سين جيم'), h('small', null, 'نسخة العلوم')));

  /* ======================= شاشة الإعداد ======================= */
  function setup(stage, scope, pool, P) {
    const G = PF.S.groups();
    const teams = [{ g: 0, name: G[0] ? G[0].name : 'الفريق الأول', e: G[0] ? G[0].e : '🔵', c: G[0] ? G[0].c : '#3b82f6' }, { g: 1, name: G[1] ? G[1].name : 'الفريق الثاني', e: G[1] ? G[1].e : '🔴', c: G[1] ? G[1].c : '#ef4444' }];
    const pick = [[], []]; let cur = 0;
    const per = Math.min(3, Math.floor(P.cats.length / 2)) || 1, need = per * 2;
    const opts = { t1: PF.get('sj:t1', 60), t2: PF.get('sj:t2', 30), showOpts: PF.get('sj:showOpts', '200') };
    const grid = h('div', { class: 'sj-cgrid' }), status = h('div', { class: 'sj-pstat' }), start = PF.act('🚀 ابدأ المسابقة', go, 'pri big');
    const teamBox = i => {
      const sel = h('select', { class: 'pf-in', 'aria-label': 'مجموعة الفريق ' + (i + 1), onchange: e => { const g = G[+e.target.value]; Object.assign(teams[i], { g: +e.target.value, name: g.name, e: g.e, c: g.c }); nm.value = g.name; paint(); } }, G.map((g, k) => h('option', { value: k, selected: k === teams[i].g }, g.e + ' ' + g.name)));
      const nm = h('input', { class: 'pf-in', value: teams[i].name, 'aria-label': 'اسم الفريق', oninput: e => { teams[i].name = e.target.value || teams[i].name; paint(); } });
      return h('div', { class: 'sj-tcard', style: '--tc:' + teams[i].c }, h('b', null, i ? 'الفريق الثاني' : 'الفريق الأول'), sel, nm);
    };
    function paint() {
      PF.S.rc(grid, P.cats.map(c => {
        const who = pick[0].includes(c.key) ? 0 : pick[1].includes(c.key) ? 1 : -1;
        return h('button', { type: 'button', class: 'sj-cpick' + (who >= 0 ? ' on' : ''), style: who >= 0 ? '--tc:' + teams[who].c : '', onclick: () => toggle(c.key) },
          c.img ? h('img', { src: c.img, alt: '', loading: 'lazy' }) : h('i', { class: 'sj-cic' }, c.ic), h('span', null, c.ic + ' ' + c.name), h('small', null, toAr(c.n) + ' سؤالاً'), who >= 0 ? h('em', null, teams[who].e) : null);
      }));
      const done = pick[0].length + pick[1].length;
      cur = pick[0].length < per ? 0 : 1;
      PF.S.rc(status, done < need ? h('span', { style: '--tc:' + teams[cur].c }, teams[cur].e + ' ' + teams[cur].name + ': اختر ' + toAr(per - pick[cur].length) + ' فئات') : h('span', { class: 'ok' }, '✅ اكتملت الفئات — ابدؤوا!'));
      start.disabled = done < need; PF.S.arabize(grid);
    }
    function toggle(k) {
      for (const p of pick) { const i = p.indexOf(k); if (i >= 0) { p.splice(i, 1); paint(); return; } }
      if (pick[0].length + pick[1].length >= need) return;
      pick[pick[0].length < per ? 0 : 1].push(k); PF.S.sfx.click(); paint();
    }
    const auto = () => { pick[0] = []; pick[1] = []; PF.shuffle(P.cats).sort((a, b) => b.n - a.n).slice(0, need).forEach((c, i) => pick[i % 2].push(c.key)); paint(); };
    function go() {
      PF.set('sj:t1', opts.t1); PF.set('sj:t2', opts.t2); PF.set('sj:showOpts', opts.showOpts);
      const order = [pick[0][0], pick[1][0], pick[0][1], pick[1][1], pick[0][2], pick[1][2]].filter(Boolean);
      const st = { scope, title: pool.title, teams: teams.map(t => Object.assign({}, t, { score: 0, help: { two: 0, call: 0, pit: 0 } })), turn: 0, opts,
        cells: order.map(k => { const c = P.cats.find(x => x.key === k); return { key: k, name: c.name, ic: c.ic, img: c.img, cells: pickCells(P.items.filter(q => q.cat === k)).map(x => ({ v: x.v, q: x.q, by: null })) }; }), over: false, t0: Date.now() };
      PF.set('sj:' + scope, st); PF.S.sfx.win(); board(stage, scope, pool, st);
    }
    const num = (k, lab, min, max) => h('label', { class: 'sj-opt' }, lab, h('input', { type: 'number', class: 'pf-in', min, max, step: 5, value: opts[k], onchange: e => { opts[k] = Math.max(min, Math.min(max, +e.target.value || opts[k])); } }), 'ث');
    PF.S.rc(stage, h('div', { class: 'sj-setup' },
      h('div', { class: 'sj-hero' }, logo(), h('p', { class: 'sj-sub' }, pool.title + ' — ' + toAr(P.items.length) + ' سؤالاً في ' + toAr(P.cats.length) + ' فئة'),
        h('div', { class: 'sj-rules' }, h('span', null, '١) كل فريق يختار ' + toAr(per) + ' فئات'), h('span', null, '٢) الفريق صاحب الدور يختار سؤالاً ٢٠٠ أو ٤٠٠ أو ٦٠٠'), h('span', null, '٣) ينتهي الوقت؟ يحق للفريق الآخر السرقة'), h('span', null, '٤) لكل فريق ٣ وسائل مساعدة مرة واحدة'))),
      h('div', { class: 'sj-teams' }, teamBox(0), h('div', { class: 'sj-vs' }, 'VS'), teamBox(1)),
      h('div', { class: 'sj-pickhead' }, h('h2', null, '🗂️ اختيار الفئات'), status, PF.act('🎲 اختيار تلقائي', auto, 'sm')), grid,
      h('details', { class: 'sj-more' }, h('summary', null, '⚙️ إعدادات الوقت والخيارات'),
        h('div', { class: 'sj-row' }, num('t1', 'وقت الفريق صاحب الدور', 15, 180), num('t2', 'وقت السرقة', 10, 90),
          h('label', { class: 'sj-opt' }, 'إظهار الخيارات تلقائياً: ', h('select', { class: 'pf-in', onchange: e => opts.showOpts = e.target.value }, [['none', 'لا (سؤال مفتوح)'], ['200', 'لأسئلة ٢٠٠ فقط'], ['400', 'لأسئلة ٢٠٠ و٤٠٠'], ['all', 'لكل الأسئلة']].map(o => h('option', { value: o[0], selected: o[0] === opts.showOpts }, o[1])))))),
      h('div', { class: 'sj-go' }, start)));
    paint(); PF.S.arabize(stage);
  }

  /* ======================= اللوحة ======================= */
  function board(stage, scope, pool, st) {
    const save = () => PF.set('sj:' + scope, st);
    const left = () => st.cells.reduce((n, c) => n + c.cells.filter(x => x.by == null).length, 0);
    const teamPanel = (t, i) => h('div', { class: 'sj-team' + (st.turn === i ? ' turn' : ''), style: '--tc:' + t.c },
      h('div', { class: 'sj-tn' }, h('span', { class: 'sj-te' }, t.e), h('b', null, t.name), st.turn === i ? h('em', null, 'دورك ▶') : null),
      h('div', { class: 'sj-score' }, toAr(t.score)),
      h('div', { class: 'sj-helps' }, Object.keys(HELP).map(k => h('span', { class: 'sj-help' + (t.help[k] ? ' used' : ''), title: HELP[k][1] + ' — ' + HELP[k][2] }, HELP[k][0]))));
    function paint() {
      const fs = h('button', { class: 'pf-ib', title: 'ملء الشاشة', onclick: () => { const el = D.getElementById('sj'); D.fullscreenElement ? D.exitFullscreen() : el.requestFullscreen && el.requestFullscreen().catch(() => { }); } }, '⛶');
      PF.S.rc(stage,
        h('div', { class: 'sj-bar' }, teamPanel(st.teams[0], 0), h('div', { class: 'sj-mid' }, logo(), h('small', null, st.title), h('div', { class: 'sj-row' }, fs, PF.act('🏁 إنهاء', () => { PF.S.ask('إنهاء اللعبة وإعلان النتيجة؟', finish); }, 'sm'), PF.act('🔀 تبديل الدور', () => { st.turn = 1 - st.turn; save(); paint(); }, 'sm'))), teamPanel(st.teams[1], 1)),
        h('div', { class: 'sj-board', style: '--n:' + st.cells.length }, st.cells.map((c, ci) => h('div', { class: 'sj-cat' },
          h('div', { class: 'sj-chead' + (c.img ? '' : ' noimg') }, c.img ? h('img', { src: c.img, alt: '' }) : h('i', null, c.ic), h('span', null, c.name)),
          h('div', { class: 'sj-cells' }, [0, 1].map(col => h('div', { class: 'sj-col' }, c.cells.map((x, xi) => xi % 2 === col ? h('button', { type: 'button', class: 'sj-cell' + (x.by != null ? ' used' : ''), disabled: x.by != null, style: x.by != null && x.by >= 0 ? '--tc:' + st.teams[x.by].c : '', onclick: () => ask(ci, xi), 'aria-label': c.name + ' ' + x.v }, x.by != null ? (x.by >= 0 ? st.teams[x.by].e : '—') : toAr(x.v)) : null))))))));
      PF.S.arabize(stage);
      if (!left()) setTimeout(finish, 600);
    }
    function finish() {
      st.over = true; save(); const [a, b] = st.teams, win = a.score === b.score ? -1 : a.score > b.score ? 0 : 1;
      PF.S.sfx.win(); PF.S.confetti && PF.S.confetti(160);
      PF.addXP(20); PF.badge('sj1', 'نجم سين جيم');
      const G = PF.S.groups();
      PF.S.rc(stage, h('div', { class: 'sj-end' }, logo(),
        h('h1', null, win < 0 ? '🤝 تعادل مثير!' : '🏆 الفائز: ' + st.teams[win].e + ' ' + st.teams[win].name),
        h('div', { class: 'sj-podium' }, st.teams.map((t, i) => h('div', { class: 'sj-pod' + (i === win ? ' win' : ''), style: '--tc:' + t.c }, h('span', null, t.e), h('b', null, t.name), h('strong', null, toAr(t.score))))),
        h('div', { class: 'sj-row' },
          G.length ? PF.act('➕ أضف النتيجة إلى نقاط مجموعات الحصة', e => { st.teams.forEach(t => { if (t.score > 0 && t.g != null) PF.S.award(t.g, Math.round(t.score / 100)); }); e.currentTarget.disabled = true; PF.S.toast('أُضيفت النقاط (كل ١٠٠ = نقطة)', 'ok'); }, 'pri') : null,
          PF.act('🔁 لعبة جديدة', () => { PF.set('sj:' + scope, null); PF.routes.sj([encodeURIComponent(scope)]); }, ''),
          PF.btn('🎮 ساحة الألعاب', '#/games', ''))));
      PF.S.arabize(stage);
    }
    /* ---------- نافذة السؤال ---------- */
    function ask(ci, xi) {
      const c = st.cells[ci], x = c.cells[xi], q = x.q, T = st.teams, me = st.turn, other = 1 - me;
      let phase = 'main', left = st.opts.t1, iv = null, active = { two: false, call: false, pit: false }, shown = false;
      const tLab = h('b', null, toAr(left)), ring = h('div', { class: 'sj-ring', style: '--p:1;--tc:' + T[me].c }, tLab), who = h('div', { class: 'sj-who' });
      const showO = st.opts.showOpts === 'all' || (st.opts.showOpts === '400' && x.v <= 400) || (st.opts.showOpts === '200' && x.v <= 200);
      const optsBox = h('div', { class: 'sj-opts', hidden: !showO });
      if (q.opts) PF.S.rc(optsBox, q.opts.map((o, i) => h('div', { class: 'sj-o' }, q.optImg && q.optImg[i] ? h('img', { src: q.optImg[i], alt: '' }) : null, h('i', null, 'أبجد'[i]), h('span', null, o))));
      const ansBox = h('div', { class: 'sj-ans', hidden: true }, h('div', { class: 'sj-a' }, '✅ ', h('b', null, q.a)), q.why ? h('p', null, '💡 ' + q.why) : null);
      const helpRow = h('div', { class: 'sj-hrow' }), callBox = h('div', { class: 'sj-call', hidden: true });
      const award = h('div', { class: 'sj-award', hidden: true },
        h('b', null, 'مَن أجاب إجابة صحيحة؟'),
        T.map((t, i) => PF.act(t.e + ' ' + t.name, () => close(i), 'big'), ''), PF.act('❌ لا أحد', () => close(-1), 'big'));
      const paintWho = () => { PF.S.rc(who, phase === 'main' ? h('span', { style: '--tc:' + T[me].c }, '🎤 يجيب: ' + T[me].e + ' ' + T[me].name) : phase === 'steal' ? h('span', { class: 'steal', style: '--tc:' + T[other].c }, '⚡ فرصة سرقة لـ ' + T[other].e + ' ' + T[other].name) : h('span', null, '⏹️ انتهى الوقت')); ring.style.setProperty('--tc', T[phase === 'steal' ? other : me].c); };
      const paintHelp = () => PF.S.rc(helpRow, Object.keys(HELP).map(k => h('button', { type: 'button', class: 'sj-hbtn' + (active[k] ? ' on' : ''), disabled: !!T[me].help[k] && !active[k] || phase !== 'main' || shown, title: HELP[k][2], onclick: () => useHelp(k) }, HELP[k][0] + ' ' + HELP[k][1])));
      function useHelp(k) {
        if (T[me].help[k] || active[k]) return; T[me].help[k] = 1; active[k] = true; save(); PF.S.sfx.coin(); paintHelp();
        PF.S.toast(HELP[k][0] + ' ' + HELP[k][1] + ': ' + HELP[k][2]);
        if (k === 'call') { let s = 30; callBox.hidden = false; const it = setInterval(() => { s--; callBox.textContent = '📞 وقت الاستشارة: ' + toAr(s) + ' ث'; if (s <= 0) { clearInterval(it); callBox.textContent = '📞 انتهت المكالمة!'; } }, 1000); callBox.textContent = '📞 وقت الاستشارة: ٣٠ ث'; }
      }
      const tick = () => {
        left--; tLab.textContent = toAr(Math.max(0, left)); ring.style.setProperty('--p', Math.max(0, left) / (phase === 'main' ? st.opts.t1 : st.opts.t2));
        if (left <= 5 && left > 0) PF.S.sfx.tick();
        if (left <= 0) { clearInterval(iv); iv = null; PF.S.sfx.bad(); if (phase === 'main') { phase = 'steal'; left = st.opts.t2; paintWho(); paintHelp(); iv = setInterval(tick, 1000); } else { phase = 'end'; paintWho(); } }
      };
      const pause = PF.act('⏸️', () => { if (iv) { clearInterval(iv); iv = null; pause.textContent = '▶️'; } else if (phase !== 'end') { iv = setInterval(tick, 1000); pause.textContent = '⏸️'; } }, 'sm');
      const steal = PF.act('⚡ انقل للسرقة', () => { if (phase !== 'main') return; clearInterval(iv); phase = 'steal'; left = st.opts.t2; paintWho(); paintHelp(); iv = setInterval(tick, 1000); }, 'sm');
      const reveal = PF.act('👁️ أظهر الإجابة', () => { shown = true; clearInterval(iv); iv = null; ansBox.hidden = false; award.hidden = false; optsBox.hidden = false; if (q.opts) optsBox.children[q.ai] && optsBox.children[q.ai].classList.add('ok'); reveal.hidden = true; PF.S.sfx.ok(); paintHelp(); PF.S.arabize(ov); }, 'pri big');
      const showOptsBtn = q.opts ? PF.act('🔠 أظهر الخيارات', () => { optsBox.hidden = false; showOptsBtn.hidden = true; }, '') : null;
      if (showOptsBtn && showO) showOptsBtn.hidden = true;
      function close(winner) {
        clearInterval(iv);
        if (winner >= 0) {
          T[winner].score += x.v;
          if (active.pit && winner === me) { T[other].score -= x.v; PF.S.toast('🕳️ الحفرة! خُصمت ' + toAr(x.v) + ' من ' + T[other].name); }
          PF.S.sfx.coin(); PF.S.confetti && PF.S.confetti(60);
        }
        x.by = winner; st.turn = other; save(); ov.remove(); paint();
      }
      const media = q.img ? h('div', { class: 'sj-media' }, h('img', { src: q.img, alt: '' }), q.mark ? h('span', { class: 'sj-mark', style: `left:${q.mark.x}%;top:${q.mark.y}%` }) : null) : null;
      const ov = h('div', { class: 'sj-ov', role: 'dialog', 'aria-modal': 'true' }, h('div', { class: 'sj-qbox', style: '--tc:' + T[me].c },
        h('div', { class: 'sj-qtop' }, h('span', { class: 'sj-qcat' }, c.ic + ' ' + c.name), h('span', { class: 'sj-qv' }, toAr(x.v)), who, h('div', { class: 'sj-row' }, ring, pause)),
        h('div', { class: 'sj-qmain' + (media ? ' has-media' : '') }, media, h('div', null, h('div', { class: 'sj-q' }, q.q), optsBox, ansBox)),
        callBox, helpRow,
        h('div', { class: 'sj-qact' }, showOptsBtn, steal, reveal, PF.act('↩️ رجوع دون احتساب', () => { clearInterval(iv); ov.remove(); }, 'sm')), award));
      stage.append(ov); paintWho(); paintHelp(); PF.S.arabize(ov); iv = setInterval(tick, 1000); PF.S.sfx.click();
    }
    paint();
  }
})();
