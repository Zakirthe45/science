/* =====================================================
   pf-official.js — جاهزية العرض الرسمي
   ١) توحيد الأرقام العربية في كل ما يُرسم على الشاشة
   ٢) المحاكاة البطلة في الواجهة (موجة: التردد والسعة)
   ٣) وضع العرض الآمن + جولة العرض الموجّهة (بيانات توضيحية بأسماء وهمية، مفصولة تماماً عن البيانات الحقيقية)
   ٤) مؤشرات أثر التعلم + التقارير الرسمية القابلة للطباعة
   ٥) تحدي ضيف الشرف + مسار الإتقان + لمسات التفاعل
   ٦) صفحات الهوية: عن المبادرة، كيف تُستخدم، الخصوصية، دليل المعلم، التجهيز دون إنترنت، مركز المعلم
   المسارات: #/tour  #/impact  #/report/<school|section|student>/…  #/guest  #/about  #/how  #/privacy  #/tguide  #/ready
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF, S = W.SCI;
  if (!PF || !S) return;
  const h = (...a) => S.h(...a), rc = (...a) => S.rc(...a), toAr = x => S.toAr(x);
  const GMx = () => W.GM || null;
  const esc = s => PF.esc(s);

  /* ================= ١) الأرقام العربية في كل مكان ================= */
  /* يحوّل الأرقام اللاتينية في النصوص الجديدة فقط (لا يمس الحقول ولا .ltr ولا الرموز البرمجية) */
  const SKIP = 'svg,script,style,textarea,input,.ltr,code,pre,[data-noar]';
  const fixNode = n => { const p = n.parentElement; if (!p || !/\d/.test(n.nodeValue) || p.closest(SKIP)) return; n.nodeValue = toAr(n.nodeValue); };
  const fixTree = root => { if (root.nodeType === 3) return fixNode(root); if (root.nodeType !== 1 || root.closest && root.closest(SKIP)) return; const tw = D.createTreeWalker(root, NodeFilter.SHOW_TEXT); const l = []; while (tw.nextNode()) l.push(tw.currentNode); l.forEach(fixNode); };
  let pend = new Set(), sched = false;
  const flush = () => { sched = false; const a = [...pend]; pend = new Set(); a.forEach(n => { if (n.isConnected) fixTree(n); }); };
  new MutationObserver(ms => { ms.forEach(m => { if (m.type === 'characterData') pend.add(m.target); else m.addedNodes.forEach(n => pend.add(n)); }); if (!sched) { sched = true; requestAnimationFrame(flush); } })
    .observe(D.body, { subtree: true, childList: true, characterData: true });
  const t0 = () => { fixTree(D.body); D.title = toAr(D.title); };
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', t0); else t0();
  new MutationObserver(() => { if (/\d/.test(D.title)) D.title = toAr(D.title); }).observe(D.querySelector('title') || D.head, { childList: true, characterData: true, subtree: true });

  /* ================= لمسات التفاعل: اهتزاز خفيف مع التغذية الراجعة على الجوال ================= */
  const buzz = ms => { try { if (navigator.vibrate && matchMedia('(pointer:coarse)').matches) navigator.vibrate(ms); } catch (e) { } };
  const wrapSfx = () => { const G = GMx(); if (!G || !G.sfx || G.sfx.__of) return; const ok = G.sfx.ok, bad = G.sfx.bad; G.sfx.ok = (...a) => { buzz(25); return ok.apply(G.sfx, a); }; G.sfx.bad = (...a) => { buzz([40, 50, 40]); return bad.apply(G.sfx, a); }; G.sfx.__of = 1; };
  wrapSfx();
  /* انتقال ناعم بين المسارات حين يدعمه المتصفح */
  if (D.startViewTransition && !PF.reduced()) {
    const route = W.PLAT.route.bind(W.PLAT);
    W.PLAT.route = p => {
      const key = p[0] || 'home';
      if (/^L\d\d$/.test(key) || !PF.routes[key] || D.querySelector('.gm-stage, .gm-solo')) return route(p);
      try { const vt = D.startViewTransition(() => { route(p); }); vt.ready && vt.ready.catch(() => { }); vt.finished && vt.finished.catch(() => { }); } catch (e) { return route(p); }
      return true;
    };
  }

  /* ================= ٢) المحاكاة البطلة: موجة تتغيّر بلمسة ================= */
  PF.waveSim = host => {
    const cv = h('canvas', { class: 'of-wave', 'aria-label': 'محاكاة موجة: اسحب أفقياً لتغيير التردد وعمودياً لتغيير السعة' });
    const fIn = h('input', { type: 'range', min: 1, max: 8, step: .1, value: 3, 'aria-label': 'التردد' });
    const aIn = h('input', { type: 'range', min: .15, max: 1, step: .01, value: .55, 'aria-label': 'السعة' });
    const fOut = h('b'), aOut = h('b'), lOut = h('b'), note = h('p', { class: 'of-sim-n' });
    let ac = null, osc = null, gain = null, playing = false;
    const snd = h('button', { class: 'of-sim-play', type: 'button', 'aria-pressed': 'false' }, PF.icon('sound'), h('span', null, 'اسمع الموجة'));
    const lesson = (PF.READY().find(l => /الموجات/.test(l.title) && !/الصوت|الضوء/.test(l.title)) || {}).id || 'L01';
    host.append(h('div', { class: 'of-sim-h' }, h('span', { class: 'of-live' }, 'محاكاة حيّة'), h('b', null, 'جرّبها بنفسك: الموجة'), h('small', null, 'اسحب على الموجة: أفقياً للتردد، وعمودياً للسعة')),
      cv,
      h('div', { class: 'of-sim-c' }, h('label', null, 'التردد', fIn, fOut), h('label', null, 'السعة', aIn, aOut)),
      h('div', { class: 'of-sim-r' }, h('span', null, 'الطول الموجي: ', lOut), snd),
      note,
      h('a', { class: 'of-sim-l', href: '#/' + lesson + '/1' }, 'تعلّم الفكرة في درس «الموجات» ←'));
    const ctx = cv.getContext('2d'); let w = 0, hh = 0, ph = 0, raf = 0, alive = true;
    const size = () => { const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2); w = r.width; hh = r.height; cv.width = w * dpr; cv.height = hh * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    const label = () => {
      const f = +fIn.value, a = +aIn.value, lam = 1 / f;
      fOut.textContent = toAr(f.toFixed(1)) + ' هرتز'; aOut.textContent = toAr(Math.round(a * 100)) + '٪'; lOut.textContent = toAr(lam.toFixed(2)) + ' م (عند سرعة ١ م/ث)';
      note.textContent = (f >= 5 ? 'تردد عالٍ ← طول موجي أقصر، والصوت أحدّ.' : f <= 2 ? 'تردد منخفض ← طول موجي أطول، والصوت أغلظ.' : 'كلما زاد التردد قصر الطول الموجي.') + ' ' + (a >= .75 ? 'السعة كبيرة ← طاقة أكبر وصوت أعلى.' : a <= .3 ? 'السعة صغيرة ← طاقة أقل وصوت أخفض.' : '');
      if (playing && osc) { osc.frequency.setTargetAtTime(160 + f * 90, ac.currentTime, .05); gain.gain.setTargetAtTime(.04 + a * .16, ac.currentTime, .05); }
    };
    const draw = () => {
      if (!alive || !cv.isConnected) { alive = false; stop(); return; }
      const f = +fIn.value, a = +aIn.value, mid = hh / 2, amp = a * (hh * .38), k = f * Math.PI * 2 / w * 1.6;
      ctx.clearRect(0, 0, w, hh);
      /* خط الاتزان */
      ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.setLineDash([6, 6]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, mid); ctx.lineTo(w, mid); ctx.stroke(); ctx.setLineDash([]);
      /* الموجة */
      const g = ctx.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#22d3ee'); g.addColorStop(1, '#a78bfa');
      ctx.strokeStyle = g; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath();
      for (let x = 0; x <= w; x += 2) { const y = mid - Math.sin(k * x - ph) * amp; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke();
      /* الطول الموجي بين قمتين متتاليتين */
      const lamPx = 2 * Math.PI / k; let x0 = ((Math.PI / 2 + ph) / k) % lamPx; if (x0 < 0) x0 += lamPx; while (x0 < 20) x0 += lamPx;
      if (x0 + lamPx < w - 10) {
        const yT = mid - amp - 16; ctx.strokeStyle = '#fbbf24'; ctx.fillStyle = '#fbbf24'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x0, yT); ctx.lineTo(x0 + lamPx, yT); ctx.stroke();
        [x0, x0 + lamPx].forEach(x => { ctx.beginPath(); ctx.moveTo(x, yT - 6); ctx.lineTo(x, yT + 6); ctx.stroke(); });
        ctx.font = '700 14px Readex Pro, Tahoma'; ctx.textAlign = 'center'; ctx.fillText('الطول الموجي', x0 + lamPx / 2, Math.max(14, yT - 8));
        /* السعة */
        ctx.strokeStyle = '#f472b6'; ctx.fillStyle = '#f472b6'; ctx.beginPath(); ctx.moveTo(x0, mid); ctx.lineTo(x0, mid - amp); ctx.stroke();
        ctx.textAlign = 'left'; ctx.fillText('السعة', x0 + 8, mid - amp / 2);
      }
      ph += .045 * f; if (!PF.reduced()) raf = requestAnimationFrame(draw);
    };
    const stop = () => { try { if (osc) { gain.gain.setTargetAtTime(0, ac.currentTime, .05); const o = osc; setTimeout(() => { try { o.stop(); } catch (e) { } }, 200); } } catch (e) { } osc = null; playing = false; snd.setAttribute('aria-pressed', 'false'); snd.classList.remove('on'); };
    snd.onclick = () => {
      if (playing) return stop();
      if (S.soundOn && !S.soundOn()) { S.toast('الصوت مكتوم — فعّله من زر الصوت في الأعلى'); return; }
      try { ac = ac || new (W.AudioContext || W.webkitAudioContext)(); ac.resume && ac.resume(); osc = ac.createOscillator(); gain = ac.createGain(); osc.type = 'sine'; gain.gain.value = 0; osc.connect(gain).connect(ac.destination); osc.start(); playing = true; snd.setAttribute('aria-pressed', 'true'); snd.classList.add('on'); label(); setTimeout(() => { if (playing) stop(); }, 6000); } catch (e) { }
    };
    let drag = null;
    cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, f: +fIn.value, a: +aIn.value }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => { if (!drag) return; const dx = (drag.x - e.clientX) / w * 8, dy = (drag.y - e.clientY) / hh * 1.2; fIn.value = Math.max(1, Math.min(8, drag.f + dx)); aIn.value = Math.max(.15, Math.min(1, drag.a + dy)); label(); if (PF.reduced()) draw(); });
    cv.addEventListener('pointerup', () => { drag = null; }); cv.addEventListener('pointercancel', () => { drag = null; });
    fIn.oninput = aIn.oninput = () => { label(); if (PF.reduced()) draw(); };
    requestAnimationFrame(() => { size(); label(); draw(); });
    W.addEventListener('resize', size);
    S.onCleanup && S.onCleanup(() => { alive = false; cancelAnimationFrame(raf); stop(); W.removeEventListener('resize', size); });
  };

  /* ================= ٣) وضع العرض الآمن ================= */
  const DKEY = 'sci2:demo';
  const isDemo = () => { try { return sessionStorage.getItem(DKEY) === '1'; } catch (e) { return false; } };
  PF.isDemo = isDemo;
  if (isDemo()) {
    /* (أ) فصل كل التخزين: مفاتيح مستقلة لا تمس بيانات المعلم والطلاب الحقيقية */
    const st = S.store, LP = 'sci2demo:';
    st.get = (k, d) => { try { const v = localStorage.getItem(LP + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
    st.set = (k, v) => { try { localStorage.setItem(LP + k, JSON.stringify(v)); return true; } catch (e) { return false; } };
    /* (ب) أسماء وهمية بالكامل، وتعطيل فتح الكشف الحقيقي ومفاتيح روابطه في هذه الجلسة */
    W.STUDENTS = fakeRoster(); W.STUDENTS_LOCKED = false;
    PF.linkKeys = () => null;
    PF.teacherUnlock = async () => { S.toast('أنت في وضع العرض: الأسماء وهمية، وفتح الكشف الحقيقي معطّل حتى تنهي العرض.'); return false; };
    D.documentElement.classList.add('of-demo');
  }
  function fakeRoster() {
    const F = ['أحمد', 'محمد', 'علي', 'حسن', 'يوسف', 'عبدالله', 'خالد', 'فيصل', 'سلمان', 'راشد', 'عمر', 'حمد', 'جاسم', 'مهدي', 'ناصر', 'إبراهيم', 'سعيد', 'عيسى', 'مالك', 'زياد', 'طلال', 'هشام', 'ماجد', 'بدر', 'سامي', 'كريم', 'فهد', 'منصور', 'نواف', 'وليد'];
    const M = ['جاسم', 'حسين', 'عبدالرحمن', 'محمود', 'صالح', 'إسماعيل', 'عادل', 'مبارك', 'خليل', 'جعفر', 'سلطان', 'عيسى', 'حمزة', 'رضا', 'أنور'];
    const cnt = W.STUDENTS_COUNT || {}, out = {}; let s = 7;
    const rnd = n => (s = (s * 16807) % 2147483647) % n;
    (Object.keys(cnt).length ? Object.keys(cnt) : ['2ع1', '2ع2', '2ع3', '2ع4', '2ع5', '2ع6']).forEach(sec => {
      const n = cnt[sec] || 26, used = new Set(), arr = [];
      while (arr.length < n) { const nm = F[rnd(F.length)] + ' ' + M[rnd(M.length)] + ' (توضيحي)'; if (!used.has(nm)) { used.add(nm); arr.push(nm); } }
      out[sec] = arr;
    });
    return out;
  }
  /* شريط وضع العرض: ظاهر دائماً، مع زر الإنهاء */
  const demoBar = () => {
    if (!isDemo() || D.querySelector('.of-demobar')) return;
    D.body.append(h('div', { class: 'of-demobar', role: 'status' }, h('b', null, 'وضع العرض'), h('span', null, 'بيانات توضيحية بأسماء وهمية — لا تُعرض أي بيانات حقيقية'), h('button', { type: 'button', onclick: PF.endDemo }, 'إنهاء العرض')));
  };
  PF.startDemo = async (go) => {
    try { sessionStorage.setItem(DKEY, '1'); sessionStorage.setItem('sci2:tour', JSON.stringify({ i: 0, auto: false })); } catch (e) { }
    location.hash = go || '#/tour/run'; location.reload();
  };
  PF.endDemo = () => {
    try { sessionStorage.removeItem(DKEY); sessionStorage.removeItem('sci2:tour'); Object.keys(localStorage).filter(k => k.startsWith('sci2demo:')).forEach(k => localStorage.removeItem(k)); } catch (e) { }
    location.hash = '#/'; location.reload();
  };
  /* بيانات توضيحية واقعية: تُبنى من بنوك الأسئلة الحقيقية، بتحسّن تدريجي ومفاهيم خاطئة شائعة */
  PF.seedDemo = async () => {
    const G = GMx(); if (!G || !isDemo()) return;
    if (G.get('demoSeeded', false)) return;
    const lessons = PF.READY().slice(0, 4).map(l => l.id), games = ['mil', 'shot', 'tower', 'race', 'maze', 'arch'];
    const banks = {}; for (const id of lessons) { try { banks[id] = await G.bank(id); } catch (e) { } }
    let seed = 11; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const atts = [], now = Date.now(), DAY = 864e5;
    Object.keys(W.STUDENTS).forEach((sec, si) => {
      W.STUDENTS[sec].forEach((name, k) => {
        const i = k + 1, ab = Math.min(.96, Math.max(.4, .72 + (r() - .5) * .44 + si * .012));
        if (r() < .12) return;
        lessons.forEach((L, li) => {
          const B = banks[L]; if (!B || r() < .15 + li * .08) return;
          const n = 1 + Math.floor(r() * 3);
          for (let t = 0; t < n; t++) {
            const g = games[Math.floor(r() * games.length)], qs = PF.seeded(B.main, Math.floor(r() * 1e6)).slice(0, 12), p = Math.min(.97, ab + t * .1);
            const ans = qs.map(q => { const ok = r() < p - (q.d - 1) * .08; const pick = ok ? q.o[0] : (r() < .65 ? q.o[1] : q.o[2 + Math.floor(r() * Math.max(1, q.o.length - 2))] || q.o[1]); return { key: q.key, q: q.q, c: q.c, slide: q.slide, ok, pick, right: q.o[0], o: q.o, why: q.why }; });
            const cor = ans.filter(a => a.ok).length;
            atts.push({ t: now - (lessons.length - li) * 6 * DAY + t * DAY + Math.floor(r() * 5e7), date: PF.today(), sec, i, name, real: true, L, g, mode: t === n - 1 && r() < .5 ? 'off' : 'tr', cor, tot: 12, score: Math.round(cor / 12 * 100), pts: cor * 100, secs: 150 + Math.floor(r() * 200), ans, src: r() < .5 ? 'in' : undefined, ver: true });
          }
        });
      });
    });
    atts.sort((a, b) => a.t - b.t);
    G.set('att', atts);
    /* ملفات الطلاب: نقاط خبرة تقريبية */
    const xp = {}; atts.forEach(a => { const k = a.sec + '|' + a.i; xp[k] = (xp[k] || 0) + a.cor * 10 + (a.score >= 80 ? 20 : 0); });
    Object.entries(xp).forEach(([k, v]) => { const [sec, i] = k.split('|'); G.saveProf({ sec, i: +i }, { xp: v, badges: v > 400 ? ['first', 'expert'] : ['first'], av: (+i) % 8, fixed: 0 }); });
    const first = Object.keys(W.STUDENTS)[0]; G.setWho({ sec: first, i: 3, name: W.STUDENTS[first][2], real: true });
    G.set('tf', { sec: first, L: 'all', q: '' });
    G.set('demoSeeded', true);
  };

  /* ================= جولة العرض ================= */
  const STEPS = () => {
    const L1 = PF.READY()[0] || { id: 'L01' };
    return [
      { go: '#/', t: 'الفكرة في ٥ ثوانٍ', d: 'منصة تحوّل كل درس من دروس الفصل إلى حصة تفاعلية، وألعاب تقيس فهم كل هدف، ومتابعة تُظهر للمعلم من أتقن ومن يحتاج دعماً. جرّب المحاكاة الحيّة: اسحب على الموجة.' },
      { go: '#/map', t: 'المنهج كاملاً', d: 'الوحدات والدروس مرتبة كما في كتاب الطالب، ولكل درس حصة وألعاب وواجبان وملخص صوري وخطة درس بنموذج الوزارة.' },
      { go: '#/' + L1.id + '/3', t: 'الحصة التفاعلية', d: 'شرائح الحصة على السبورة مع أدوات المعلم: المؤقت، النرد، عجلة الأسماء، نقاط المجموعات، وسؤال تقويمي بعد كل مفهوم.' },
      { go: '#/gm/' + L1.id, t: 'ثماني ألعاب لكل درس', d: 'المليون، رمية نظيفة، برج المعرفة، المتاهة، وثلاث ألعاب ثلاثية الأبعاد، وواجب معركة. كل سؤال مرتبط بمفهوم من الدرس ويشرح سبب الخطأ.' },
      { go: '#/motion', t: 'لكل درس لعبة', d: 'ألعاب حركية للسبورة والجوال: ١٣ نوعاً، ولكل حصة لعبة من مرحلتين تقيس هدفي الحصة، فردياً أو بين ست مجموعات.' },
      { go: '#/world', t: 'مستكشف ٢٠٣٠', d: 'لعبة عالم مفتوح ثلاثية الأبعاد: بالدراجة والسيارة الكهربائية والطائرة بين معالم البحرين، وسبع مهمات لأهداف التنمية المستدامة، والسرعة والتسارع على الشاشة حيّة.' },
      { go: '#/gm-me', t: 'ملف الطالب ومسار الإتقان', d: 'يرى الطالب مستواه وأوسمته، وتضيء نجوم المفاهيم التي أتقنها، فيعرف بالضبط ماذا يراجع.' },
      { go: '#/gm-t/in', t: 'متابعة المعلم', d: 'تصل نتائج الطلاب إلى المعلم برسالة واحدة، فيرى من أنجز ومن لم ينجز في كل شعبة، ويصدّرها بضغطة.' },
      { go: '#/impact', t: 'مؤشرات أثر التعلم', d: 'نسبة الإتقان لكل درس ومفهوم، والتحسن بين المحاولات، والمفاهيم الخاطئة الأكثر شيوعاً، مع تقارير رسمية للطباعة.' },
      { go: '#/plans', t: 'خطط الدروس', d: 'خطة لكل درس على نموذج الوزارة، قابلة للتعديل والتنزيل بصيغة Word.' },
      { go: '#/guest', t: 'جرّب بنفسك', d: 'تحدي ضيف الشرف: خمسة أسئلة في ستين ثانية، تنتهي بشهادة باسمك.' }
    ];
  };
  const tourState = () => { try { return JSON.parse(sessionStorage.getItem('sci2:tour') || 'null'); } catch (e) { return null; } };
  const setTour = v => { try { v ? sessionStorage.setItem('sci2:tour', JSON.stringify(v)) : sessionStorage.removeItem('sci2:tour'); } catch (e) { } };
  let autoT = 0;
  const tourPanel = () => {
    const ts = tourState(); const old = D.querySelector('.of-tour'); if (!ts) { old && old.remove(); D.documentElement.classList.remove('of-touring'); return; }
    const st = STEPS(), i = Math.max(0, Math.min(st.length - 1, ts.i)), s = st[i];
    const go = k => { clearTimeout(autoT); const n = Math.max(0, Math.min(st.length - 1, k)); setTour({ i: n, auto: tourState().auto }); location.hash = st[n].go; setTimeout(tourPanel, 60); };
    const auto = h('button', { type: 'button', class: 'of-tb' + (ts.auto ? ' on' : ''), onclick: () => { const t = tourState(); t.auto = !t.auto; setTour(t); tourPanel(); } }, ts.auto ? '⏸ إيقاف التلقائي' : '▶ تشغيل تلقائي');
    const panel = h('aside', { class: 'of-tour' + (D.querySelector('.pf') ? '' : ' stage'), role: 'dialog', 'aria-label': 'جولة العرض' },
      isDemo() ? h('span', { class: 'of-tour-demo' }, 'وضع العرض — أسماء وهمية') : null,
      h('div', { class: 'of-tour-p' }, st.map((_, k) => h('i', { class: k < i ? 'd' : k === i ? 'c' : '' }))),
      h('span', { class: 'of-tour-k' }, 'الخطوة ' + toAr(i + 1) + ' من ' + toAr(st.length)),
      h('h3', null, s.t), h('p', null, s.d),
      h('div', { class: 'of-tour-a' }, h('button', { type: 'button', class: 'of-tb', disabled: i === 0 ? '' : null, onclick: () => go(i - 1) }, '→ السابق'), auto,
        i < st.length - 1 ? h('button', { type: 'button', class: 'of-tb pri', onclick: () => go(i + 1) }, 'التالي ←') : h('button', { type: 'button', class: 'of-tb pri', onclick: () => { setTour(null); tourPanel(); } }, 'إنهاء الجولة ✓'),
        h('button', { type: 'button', class: 'of-tb x', 'aria-label': 'إخفاء الجولة', onclick: () => { setTour(null); tourPanel(); } }, '✕')));
    old ? old.replaceWith(panel) : D.body.append(panel);
    D.documentElement.classList.add('of-touring');
    clearTimeout(autoT); if (ts.auto && i < st.length - 1) autoT = setTimeout(() => go(i + 1), 14000);
  };
  D.addEventListener('keydown', e => { const ts = tourState(); if (!ts || /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || '')) return; if (e.key === 'PageDown') { e.preventDefault(); const b = D.querySelector('.of-tour .of-tb.pri'); b && b.click(); } });
  PF.routes.tour = async ([sub]) => {
    if (sub === 'run') { if (!isDemo()) return PF.startDemo('#/tour/run'); await PF.seedDemo(); setTour(tourState() || { i: 0, auto: false }); location.hash = STEPS()[0].go; setTimeout(tourPanel, 80); return; }
    const st = STEPS();
    PF.page('جولة العرض', PF.head('جولة العرض', 'تعرّف على المنصة في ثلاث دقائق', 'جولة موجّهة تتنقل بين أهم الأقسام بشرح قصير لكل خطوة. تعمل في <b>وضع العرض الآمن</b>: بيانات توضيحية بأسماء وهمية، فلا تظهر أي أسماء أو نتائج حقيقية على شاشة العرض، ولا تتأثر بيانات المعلم.'),
      h('section', { class: 'of-tour-start pf-card' },
        h('ol', { class: 'of-tsteps' }, st.map((s, k) => h('li', null, h('b', null, s.t), h('span', null, s.d)))),
        h('div', { class: 'pf-acts' }, isDemo() ? PF.act('▶ تابع الجولة', () => { setTour({ i: 0, auto: false }); location.hash = st[0].go; setTimeout(tourPanel, 80); }, 'pri big') : PF.act('▶ ابدأ الجولة في وضع العرض', () => PF.startDemo('#/tour/run'), 'pri big'),
          isDemo() ? PF.act('إنهاء وضع العرض', PF.endDemo) : null),
        h('p', { class: 'pf-note' }, 'أثناء الجولة: «التالي» أو مفتاح Page Down للانتقال، و«تشغيل تلقائي» ينتقل كل ١٤ ثانية. شريط أحمر صغير أسفل الشاشة يذكّر بأنك في وضع العرض.')));
  };
  W.addEventListener('hashchange', () => setTimeout(() => { demoBar(); tourPanel(); }, 120));
  setTimeout(() => { demoBar(); tourPanel(); if (isDemo()) PF.seedDemo(); }, 300);

  PF.__of = { isDemo, fixTree, buzz };
})();
