/* ============================================================
   كاشف المفاهيم الخاطئة (#/mis) — اختبار ثلاثي المستوى:
   الإجابة ← السبب ← درجة الثقة. يميّز بين: الفهم السليم، والإجابة الصحيحة بفهم خاطئ،
   وخطأ التطبيق، والمفهوم الخاطئ الراسخ، والفجوة المعرفية.
   يُحفظ على هذا الجهاز فقط (sci2:mis).
   ============================================================ */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF, X = W.XS, S = W.SCI || {}; if (!PF || !X) return;
  const el = X.el, AR = X.AR, db = X.db('mis');
  const ITEMS = () => W.MIS_ITEMS || [];
  const st = () => db.get({ runs: [] });
  const CAT = {
    ok: ['فهم سليم', '#22c55e', 'check', 'إجابة صحيحة بسبب صحيح.'],
    lucky: ['صحيحة بفهم خاطئ', '#f59e0b', 'trap', 'الإجابة صحيحة لكن التعليل خاطئ: مفهوم خاطئ مختبئ خلف إجابة صحيحة.'],
    slip: ['خطأ في التطبيق', '#38bdf8', 'gear', 'التعليل صحيح لكن الاختيار خاطئ: يعرف الفكرة ولم يطبّقها.'],
    mis: ['مفهوم خاطئ راسخ', '#ef4444', 'bolt', 'إجابة وتعليل خاطئان بثقة: يحتاج تصحيحًا مقصودًا.'],
    gap: ['فجوة معرفية', '#a78bfa', 'search', 'إجابة خاطئة مع تردد أو تخمين: ينقصه التعلم لا التصحيح.'] };
  const esc = t => String(t).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
  const catOf = (it, a, r, c) => { const A = a === it.a, R = it.r[r] && it.r[r][1] === null; if (A && R) return 'ok'; if (A) return 'lucky'; if (R) return 'slip'; return c >= 2 ? 'mis' : 'gap'; };

  /* رادار متحرك: عقد مفاهيم، بعضها أحمر (مفاهيم خاطئة) يكشفها الشعاع */
  function radar(cv) {
    const N = Array.from({ length: 46 }, (_, i) => { const a = i * 2.39996, r = Math.sqrt((i + 1) / 47); return { x: Math.cos(a) * r, y: Math.sin(a) * r, bad: [5, 11, 17, 23, 31, 38].includes(i), hit: 0 }; });
    const E = []; N.forEach((n, i) => N.forEach((m, j) => { if (j > i && Math.hypot(n.x - m.x, n.y - m.y) < .3) E.push([n, m]); }));
    let raf = 0; const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const f = t => { if (!cv.isConnected) return; const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(r.width * d)) { cv.width = r.width * d; cv.height = r.height * d; }
      const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); const w = r.width, h = r.height, cx = w / 2, cy = h / 2, R = Math.min(w, h) * .44, sw = (t / 1000 * 1.1) % (Math.PI * 2);
      g.clearRect(0, 0, w, h);
      [1, .75, .5, .25].forEach(k => { g.beginPath(); g.arc(cx, cy, R * k, 0, 7); g.strokeStyle = 'rgba(240,171,252,.16)'; g.lineWidth = 1; g.stroke(); });
      g.beginPath(); g.moveTo(cx - R, cy); g.lineTo(cx + R, cy); g.moveTo(cx, cy - R); g.lineTo(cx, cy + R); g.stroke();
      const grd = g.createConicGradient ? g.createConicGradient(sw - .9, cx, cy) : null;
      if (grd) { grd.addColorStop(0, 'rgba(217,70,239,0)'); grd.addColorStop(.14, 'rgba(217,70,239,.35)'); grd.addColorStop(.145, 'rgba(217,70,239,0)'); g.fillStyle = grd; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); }
      E.forEach(([a, b]) => { g.beginPath(); g.moveTo(cx + a.x * R, cy + a.y * R); g.lineTo(cx + b.x * R, cy + b.y * R); g.strokeStyle = 'rgba(196,181,253,.18)'; g.stroke(); });
      N.forEach(n => { const ang = (Math.atan2(n.y, n.x) + Math.PI * 2) % (Math.PI * 2), dd = (sw - ang + Math.PI * 2) % (Math.PI * 2); if (dd < .08) n.hit = 1; n.hit *= .985; const x = cx + n.x * R, y = cy + n.y * R;
        if (n.bad) { const k = .35 + n.hit * .65; g.fillStyle = `rgba(239,68,68,${k})`; g.beginPath(); g.arc(x, y, 6 + n.hit * 6, 0, 7); g.fill(); g.strokeStyle = `rgba(254,202,202,${n.hit})`; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 10 + (1 - n.hit) * 18, 0, 7); g.stroke(); }
        else { g.fillStyle = `rgba(233,213,255,${.35 + n.hit * .65})`; g.beginPath(); g.arc(x, y, 3 + n.hit * 2, 0, 7); g.fill(); } });
      if (!still) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f); void raf;
  }

  /* ---------------- الواجهة الرئيسية ---------------- */
  function hub() {
    const runs = st().runs, cv = el('canvas', { class: 'ms-radar', 'aria-hidden': 'true' });
    const agg = {}; runs.forEach(r => r.items.forEach(x => { const it = ITEMS().find(i => i.L === x.L); if (!it) return; const c = catOf(it, x.a, x.r, x.c); if (c === 'mis' || c === 'lucky') { const m = it.r[x.r] && it.r[x.r][1]; if (m) { agg[m] = agg[m] || { n: 0, L: it.L }; agg[m].n++; } } }));
    const top = Object.entries(agg).sort((a, b) => b[1].n - a[1].n).slice(0, 8), mx = top.length ? top[0][1].n : 1;
    const root = X.page('mis', 'كاشف المفاهيم الخاطئة',
      X.hero({ key: 'mis', chip: ['brain', 'تشخيص ثلاثي المستوى'], small: 'كاشف', big: 'المفاهيم الخاطئة', lead: 'سؤال واحد لا يكفي لمعرفة ما في رأس الطالب. هنا يجيب، ثم يختار سبب إجابته، ثم يحدد مدى ثقته — فيكشف الرادار المفهوم الخاطئ المختبئ حتى خلف الإجابة الصحيحة.',
        stats: [['layers', AR(ITEMS().length), 'سؤالًا أصليًا'], ['target', '٥', 'أنماط فهم'], ['users', AR(runs.length), 'تشخيصًا محفوظًا']],
        acts: [el('button', { type: 'button', class: 'xh-btn', onclick: () => start(ITEMS().map(i => i.L), 'التشخيص الشامل'), html: X.ic('play') + '<span>التشخيص الشامل (' + AR(ITEMS().length) + ')</span>' })], art: cv }),
      X.sec('layers', 'أو اختر وحدة', 'أربعة أسئلة لكل وحدة — نحو ٦ دقائق'),
      el('div', { class: 'ms-units' }, X.UNITS.map(([u, n, ls], i) => el('button', { type: 'button', class: 'ms-unit xs-rv', style: '--k:' + i, onclick: () => start(ls, 'وحدة ' + n) }, el('b', null, AR(i + 6)), el('span', null, n), el('small', null, AR(ls.length) + ' أسئلة'), X.icn('play')))),
      X.sec('target', 'كيف يقرأ الكاشف الفهم؟', 'خمسة أنماط بدل «صح» و«خطأ»'),
      el('div', { class: 'ms-cats xs-rv' }, Object.entries(CAT).map(([k, [t, c, ic, d]]) => el('div', { style: '--c:' + c }, X.icn(ic), el('b', null, t), el('small', null, d)))),
      X.sec('chart', 'أكثر المفاهيم الخاطئة انتشارًا', 'من التشخيصات المحفوظة على هذا الجهاز'),
      el('div', { class: 'xpanel xs-rv ms-agg' }, top.length ? top.map(([m, v]) => el('div', { class: 'ms-bar' }, el('span', null, m), el('i', null, el('em', { style: 'width:' + (v.n / mx * 100) + '%' })), el('b', null, AR(v.n)), el('a', { href: '#/' + v.L + '/1', class: 'ms-lk' }, X.lessonName(v.L).split(':')[0]))) : el('p', { class: 'sx-empty' }, 'لا تشخيصات بعد. بعد أن يُجري الطلاب التشخيص على هذا الجهاز، تظهر هنا المفاهيم الخاطئة الأكثر تكرارًا لتعالجها في الحصة.'),
        runs.length ? el('div', { class: 'sx-acts' }, X.btn('🖨️ طباعة تقرير الصف', () => printClass(top)), X.btn('مسح التشخيصات', () => X.teacherGate('مسح تشخيصات المفاهيم', () => { db.set({ runs: [] }); hub(); }))) : null));
    radar(cv); void root;
  }
  function printClass(top) {
    X.print('تقرير المفاهيم الخاطئة للصف', el('div', { html: `<h2>أكثر المفاهيم الخاطئة انتشارًا</h2><table><tr><th>المفهوم الخاطئ</th><th>التكرار</th><th>الدرس</th><th>النشاط العلاجي المقترح</th></tr>${top.map(([m, v]) => { const it = ITEMS().find(i => i.L === v.L); return `<tr><td>${m}</td><td>${AR(v.n)}</td><td>${X.lessonName(v.L)}</td><td>${it ? it.fix : ''}</td></tr>`; }).join('')}</table>` }));
  }

  /* ---------------- جلسة التشخيص ---------------- */
  function start(ls, label) {
    const set = ITEMS().filter(i => ls.includes(i.L)); let i = 0; const ans = [];
    const dots = el('div', { class: 'ms-dots' }, set.map(() => el('i')));
    const stage = el('div', { class: 'ms-stage' });
    X.page('mis', 'كاشف المفاهيم الخاطئة', el('header', { class: 'ms-top xs-rv' }, el('a', { class: 'sx-back', href: '#/mis', html: X.ic('folder') + '<span>الكاشف</span>' }), el('div', null, el('small', null, 'تشخيص ثلاثي المستوى'), el('h1', null, label)), dots), stage);
    const show = () => {
      const it = set[i], pick = { a: -1, r: -1, c: -1 };
      dots.querySelectorAll('i').forEach((d, k) => d.className = k < i ? 'done' : k === i ? 'now' : '');
      const opts = el('div', { class: 'ms-opts' }, it.o.map((t, k) => el('button', { type: 'button', class: 'ms-opt', onclick: e => { pick.a = k; opts.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === e.currentTarget)); X.snd.glass(); t2.hidden = false; requestAnimationFrame(() => t2.classList.add('in')); } }, el('b', null, 'أبجد'[k]), el('span', null, t))));
      const ridx = X.shuffle(it.r.map((_, k) => k));
      const reasons = el('div', { class: 'ms-rs' }, ridx.map(k => el('button', { type: 'button', class: 'ms-r', onclick: e => { pick.r = k; reasons.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === e.currentTarget)); X.snd.glass(); t3.hidden = false; requestAnimationFrame(() => t3.classList.add('in')); } }, X.icn('bulb'), el('span', null, it.r[k][0]))));
      const conf = el('div', { class: 'ms-conf' }, [['أخمّن', 0, '🎲'], ['متردد', 1, '🤔'], ['متأكد', 2, '💪']].map(([t, v, e2]) => el('button', { type: 'button', onclick: ev => { pick.c = v; conf.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === ev.currentTarget)); nextB.disabled = false; X.snd.pin(); } }, el('i', null, e2), el('b', null, t))));
      const nextB = el('button', { type: 'button', class: 'xh-btn', disabled: true, onclick: () => { ans.push({ L: it.L, a: pick.a, r: pick.r, c: pick.c }); X.snd.advance(); i++; i < set.length ? show() : finish(); }, html: '<span>' + (i < set.length - 1 ? 'السؤال التالي' : 'اكشف النتيجة') + '</span>' + X.ic('play') });
      const t2 = el('section', { class: 'ms-tier', hidden: true }, el('span', { class: 'ms-tn' }, 'المستوى ٢'), el('h3', null, 'لماذا اخترت هذه الإجابة؟'), reasons);
      const t3 = el('section', { class: 'ms-tier', hidden: true }, el('span', { class: 'ms-tn' }, 'المستوى ٣'), el('h3', null, 'ما مدى ثقتك بإجابتك وسببك؟'), conf, el('div', { class: 'sx-acts' }, nextB));
      stage.replaceChildren(el('article', { class: 'ms-card' }, el('div', { class: 'ms-qh' }, el('span', { class: 'ms-no' }, 'السؤال ' + AR(i + 1) + ' من ' + AR(set.length)), el('a', { class: 'sx-lesson', href: '#/' + it.L + '/1', html: X.ic('book') + '<span>' + X.lessonName(it.L) + '</span>' })),
        el('section', { class: 'ms-tier in' }, el('span', { class: 'ms-tn' }, 'المستوى ١'), el('h2', null, it.q), opts), t2, t3));
      stage.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    const who = el('input', { class: 'sx-in sm', maxlength: 20, placeholder: 'رمز اختياري للطالب (مثلاً: ٢ع٣-١٢)' });
    const finish = () => {
      const res = ans.map(x => { const it = set.find(s => s.L === x.L); return { it, x, c: catOf(it, x.a, x.r, x.c) }; });
      const cnt = k => res.filter(r => r.c === k).length, okP = Math.round(cnt('ok') / res.length * 100);
      dots.querySelectorAll('i').forEach((d, k) => { d.className = 'done'; d.style.background = CAT[res[k].c][1]; });
      const saveB = X.btn('💾 احفظ في تقرير الصف', () => { db.up(v => { v.runs.push({ t: Date.now(), who: who.value.trim(), label, items: ans }); v.runs = v.runs.slice(-120); return v; }, { runs: [] }); saveB.disabled = true; saveB.textContent = '✓ حُفظ'; X.snd.stamp(); X.xp(15, 'misfix', 'صائد المفاهيم الخاطئة'); }, 'pri');
      stage.replaceChildren(
        el('section', { class: 'ms-res xpanel' }, el('div', { class: 'ms-score' }, el('div', { class: 'sx-ring', style: '--p:' + okP }, el('b', null, AR(okP) + '٪'), el('small', null, 'فهم سليم')), el('div', null, el('h2', null, okP >= 80 ? 'فهم متين — أحسنت!' : okP >= 50 ? 'فهم جيد مع مفاهيم تحتاج تصحيحًا' : 'الرادار رصد مفاهيم تحتاج إلى معالجة'), el('p', null, 'كل نقطة في الخريطة سؤال، ولونها نمط فهمك له.'))),
          el('div', { class: 'ms-map' }, Object.entries(CAT).map(([k, [t, c, ic]]) => el('div', { class: 'ms-zone', style: '--c:' + c }, el('div', { class: 'ms-zh' }, X.icn(ic), el('b', null, t), el('em', null, AR(cnt(k)))), el('div', { class: 'ms-pts' }, res.filter(r => r.c === k).map(r => el('span', { title: X.lessonName(r.it.L) }, PF.info(r.it.L) ? AR(PF.info(r.it.L).code || '') : '')))))),
          el('div', { class: 'sx-acts' }, who, saveB, X.btn('🖨️ اطبع خطة التصحيح', () => printMe(res)), X.btn('↺ تشخيص جديد', () => hub()))),
        X.sec('trap', 'خطة التصحيح', 'كل فكرة خاطئة رصدها الكاشف، وما يصحّحها، ونشاط علاجي'),
        el('div', { class: 'ms-fixes' }, res.filter(r => r.c !== 'ok').map(r => { const wrong = r.it.r[r.x.r], right = r.it.r.find(x => x[1] === null);
          return el('article', { class: 'ms-fix xs-rv', style: '--c:' + CAT[r.c][1] }, el('div', { class: 'ms-fh' }, el('span', null, CAT[r.c][0]), el('a', { href: '#/' + r.it.L + '/1' }, X.lessonName(r.it.L))), el('p', { class: 'ms-q' }, r.it.q),
            wrong && wrong[1] ? el('div', { class: 'ms-wrong' }, el('small', null, 'الفكرة الخاطئة'), el('s', null, wrong[1])) : el('div', { class: 'ms-wrong' }, el('small', null, 'اختيارك'), el('s', null, r.it.o[r.x.a])),
            el('div', { class: 'ms-right' }, el('small', null, 'الفكرة العلمية الصحيحة'), el('b', null, r.it.o[r.it.a] + ' — ' + right[0])), el('div', { class: 'ms-act' }, X.icn('flask'), el('span', null, r.it.fix))); }), res.every(r => r.c === 'ok') ? el('p', { class: 'ms-perfect' }, '🌟 لم يرصد الكاشف أي مفهوم خاطئ في هذه الجولة.') : null));
      X.reveal(D.querySelector('.xs-mis')); X.snd.fanfare();
    };
    const printMe = res => X.print('خطة تصحيح المفاهيم — ' + label, el('div', { html: `<p>${who.value ? 'الطالب: ' + esc(who.value) + ' — ' : ''}${label}</p><table><tr><th>الدرس</th><th>النمط</th><th>الفكرة الخاطئة</th><th>الفكرة الصحيحة</th><th>النشاط العلاجي</th></tr>${res.filter(r => r.c !== 'ok').map(r => `<tr><td>${X.lessonName(r.it.L)}</td><td>${CAT[r.c][0]}</td><td>${(r.it.r[r.x.r] || [])[1] || r.it.o[r.x.a]}</td><td>${r.it.r.find(x => x[1] === null)[0]}</td><td>${r.it.fix}</td></tr>`).join('')}</table>` }));
    show();
  }

  PF.routes.mis = () => hub();
})();
