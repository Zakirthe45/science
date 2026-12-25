/* =====================================================================
   v3.js — محرك «مستوى الزيارات»: مسرح 1920×1080 ثلاثي الأبعاد
   يقرأ LESSONS[id] حين يكون meta.engine === 'v3'
   ===================================================================== */
(function () {
  'use strict';
  const W = window, D = document;
  const V3 = W.V3 = {};
  let S, h, rc, toAr, store, sfx;
  const init = () => { S = W.SCI; h = S.h; rc = S.rc; toAr = S.toAr; store = S.store; sfx = S.sfx; };

  const PH = {
    start: { n: 'الانطلاق', c: '#fbbf24' }, g1: { n: 'الهدف الأول', c: '#22d3ee' },
    g2: { n: 'الهدف الثاني', c: '#c084fc' }, end: { n: 'الختامي التمايزي', c: '#4ade80' }
  };
  const KICK = {
    cipher: 'نشاط استهلالي | فكّ الشيفرة', goals: 'أهداف الحصة وخريطتها', predict: 'تنبّأ (POE)', predictReveal: 'لاحظ وفسّر', explain: 'شرح تفاعلي',
    anatomy: 'المعلم الصغير', flips: 'المعلم الصغير', compare: 'قارن وصنّف', scene: 'مشهد متحرك', joints: 'مشهد ثلاثي الأبعاد', tagdrop: 'لعبة: ثبّت الملصقات',
    sortcols: 'تحدي الدقيقة: صنّف', order: 'سباق الترتيب', clues: 'من أنا؟', tfrush: 'تحدي الدقيقة', pickimg: 'تحدي الصور', quick: 'سؤال سريع',
    doctors: 'تحدٍّ بجائزة', boxes: 'افتح الصندوق', expert: 'النشاط الجماعي الرئيسي', verify: 'عرض المبعوث', assess: 'تقييم الهدف', stars: 'تحدّي النجوم',
    exit321: 'بطاقة الخروج ٣-٢-١', winner: 'إعلان المجموعة الفائزة', closing: 'ختام الحصة'
  };
  const GAMES = ['cipher', 'predict', 'tagdrop', 'sortcols', 'order', 'clues', 'tfrush', 'pickimg', 'quick', 'doctors', 'boxes', 'verify', 'flips', 'anatomy'];
  const IMG = (L, f) => 'img/' + (L.meta.imgDir || 'ch7') + '/' + f;
  const ICONS = {
    prev: '<path d="M9 5l7 7-7 7"/>', next: '<path d="M15 5l-7 7 7 7"/>', map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
    timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>', dice: '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8" cy="8" r="1.4" fill="currentColor"/><circle cx="16" cy="16" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>', wheel: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0z"/><path d="M7 6H4a3 3 0 003 4M17 6h3a3 3 0 01-3 4"/>', notes: '<path d="M5 3h10l4 4v14H5z"/><path d="M9 11h6M9 15h6M9 7h3"/>',
    bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 00-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0012 3z"/>', pen: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', fs: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>', play: '<path d="M7 4l13 8-13 8z"/>', reset: '<path d="M4 4v6h6"/><path d="M4.5 15a8 8 0 102-8.5L4 10"/>',
    check: '<path d="M4 12l5 5L20 6"/>', back: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/>', print: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>'
  };
  const ic = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ICONS[n] || ''}</svg>`;
  const TROPHY = `<svg viewBox="0 0 240 260"><defs><linearGradient id="tg1" x1="0" x2="1"><stop offset="0" stop-color="#8a5a00"/><stop offset=".35" stop-color="#ffe27a"/><stop offset=".55" stop-color="#fff6c8"/><stop offset=".75" stop-color="#f2b705"/><stop offset="1" stop-color="#8a5a00"/></linearGradient><linearGradient id="tg2" x1="0" y1="0" y2="1"><stop offset="0" stop-color="#3b2a6b"/><stop offset="1" stop-color="#14102b"/></linearGradient><radialGradient id="tg3" cx=".5" cy=".3" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
    <path d="M52 40H22c0 46 22 70 52 74M188 40h30c0 46-22 70-52 74" fill="none" stroke="url(#tg1)" stroke-width="12" stroke-linecap="round"/>
    <path d="M50 22h140v40c0 52-30 88-70 88S50 114 50 62z" fill="url(#tg1)"/><ellipse cx="120" cy="24" rx="70" ry="10" fill="#fff3b0"/>
    <path d="M104 148h32l6 34h-44z" fill="url(#tg1)"/><rect x="72" y="182" width="96" height="18" rx="6" fill="url(#tg1)"/><rect x="58" y="200" width="124" height="46" rx="10" fill="url(#tg2)"/>
    <rect x="80" y="212" width="80" height="22" rx="5" fill="url(#tg1)" opacity=".9"/><path d="M120 54l9 18 20 3-14 14 3 20-18-9-18 9 3-20-14-14 20-3z" fill="#fff8d6" stroke="#b07a00" stroke-width="3"/>
    <ellipse cx="92" cy="60" rx="14" ry="34" fill="url(#tg3)" transform="rotate(-12 92 60)"/></svg>`;

  let ST = null;
  const groups = () => S.groups();
  const phases = L => { const out = []; L.slides.forEach((s, i) => { let p = out.find(x => x.s === s.section); if (!p) out.push(p = { s: s.section, i, min: 0 }); p.min += +s.time || 0; }); return out; };
  const fmtMin = m => { const w = Math.floor(m), half = m - w >= .5; return w ? toAr(w) + (half ? '٫٥' : '') + ' د' : (half ? '٣٠ ث' : '٠ د'); };
  const step = (el, n) => { el.dataset.step = n; return el; };
  const rise = (el, i) => { el.classList.add('rise'); el.style.setProperty('--i', i); return el; };

  /* ======================= الخلفية ======================= */
  function buildBg(L) {
    const sc = L.meta.scene, bg = h('div', { class: 'v3-bg' });
    let extra = '';
    if (sc === 'skin' || sc === 'muscle') {
      const cells = Array.from({ length: 14 }, (_, i) => { const s = 30 + (i * 37) % 90; return `<i class="cell" style="width:${s}px;height:${s}px;left:${(i * 53) % 96}%;top:${(i * 31) % 90}%;animation-delay:${-i * 1.7}s;animation-duration:${12 + i % 6}s"></i>`; }).join('');
      extra = (sc === 'muscle' ? '<div class="fibers"></div>' : '') + `<div class="cells">${cells}</div>`;
    } else if (sc === 'bone') extra = '<div class="scan"></div>';
    else if (sc === 'sky' || sc === 'smog') {
      const cl = Array.from({ length: 7 }, (_, i) => `<g opacity="${sc === 'smog' ? .22 : .16}"><ellipse cx="0" cy="0" rx="${160 + i * 30}" ry="${50 + i * 8}" fill="${sc === 'smog' ? '#a8a29e' : '#e0f2fe'}"/><ellipse cx="${80 + i * 10}" cy="-30" rx="${110 + i * 20}" ry="${50 + i * 6}" fill="${sc === 'smog' ? '#a8a29e' : '#e0f2fe'}"/><animateTransform attributeName="transform" type="translate" from="${-400 - i * 90} ${120 + i * 130}" to="${2300} ${120 + i * 130}" dur="${60 + i * 12}s" begin="${-i * 9}s" repeatCount="indefinite"/></g>`).join('');
      extra = `<svg class="net" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice"><defs><filter id="cb"><feGaussianBlur stdDeviation="18"/></filter></defs><g filter="url(#cb)">${cl}</g></svg>`;
    }
    else if (sc === 'wave' || sc === 'sound' || sc === 'light') {
      const col = sc === 'sound' ? ['#f472b6', '#fbbf24'] : sc === 'light' ? ['#facc15', '#a78bfa'] : ['#22d3ee', '#6366f1'];
      let w = '';
      for (let i = 0; i < 7; i++) { const y = 140 + i * 130, a = 24 + (i % 3) * 16, L = 260 + (i % 4) * 70; let d = `M-${L} ${y}`; for (let x = -L; x < 1920 + L * 2; x += L) d += ` q${L / 4} ${-a} ${L / 2} 0 t${L / 2} 0`;
        w += `<path d="${d}" stroke="url(#wg)" stroke-width="${2 + i % 3}" fill="none" opacity="${.18 + (i % 3) * .1}"><animateTransform attributeName="transform" type="translate" from="0 0" to="${L} 0" dur="${5 + i}s" repeatCount="indefinite"/></path>`; }
      const rings = sc === 'sound' ? Array.from({ length: 4 }, (_, i) => `<circle cx="1650" cy="860" r="40" fill="none" stroke="${col[0]}" stroke-width="3" opacity="0"><animate attributeName="r" from="40" to="520" dur="6s" begin="${i * 1.5}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".5;0" dur="6s" begin="${i * 1.5}s" repeatCount="indefinite"/></circle>`).join('') : '';
      extra = `<svg class="net" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="wg"><stop offset="0" stop-color="${col[0]}"/><stop offset="1" stop-color="${col[1]}"/></linearGradient></defs>${w}${rings}</svg>`;
    }
    else if (sc === 'nerve') {
      const nodes = Array.from({ length: 26 }, (_, i) => [((i * 137) % 100), ((i * 61 + 13) % 100)]);
      let paths = '', dots = '';
      nodes.forEach((a, i) => { const b = nodes[(i * 7 + 3) % nodes.length], c = nodes[(i + 5) % nodes.length];
        [b, c].forEach((t, j) => { const d = `M${a[0] * 19.2} ${a[1] * 10.8} Q${(a[0] + t[0]) * 9.6 + 80} ${(a[1] + t[1]) * 5.4 - 60} ${t[0] * 19.2} ${t[1] * 10.8}`; paths += `<path d="${d}" stroke="url(#ng)" stroke-width="2" fill="none" opacity=".55"/>`;
          if ((i + j) % 3 === 0) dots += `<circle r="6" fill="#fff" filter="url(#nb)"><animateMotion dur="${3 + (i % 5)}s" repeatCount="indefinite" path="${d}" begin="-${i % 4}s"/></circle>`; }); });
      extra = `<svg class="net" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="ng"><stop offset="0" stop-color="#a78bfa"/><stop offset="1" stop-color="#22d3ee"/></linearGradient><filter id="nb"><feGaussianBlur stdDeviation="3"/></filter></defs>${paths}${nodes.map(n => `<circle cx="${n[0] * 19.2}" cy="${n[1] * 10.8}" r="7" fill="#c4b5fd" opacity=".8"/>`).join('')}${dots}</svg>`;
    }
    else if (sc === 'motion') {
      /* خطوط سرعة تنساب أفقياً + مسار متقطع: هوية فصل الحركة والتسارع */
      let ln = '';
      for (let i = 0; i < 16; i++) { const y = 60 + (i * 67) % 960, len = 180 + (i * 97) % 420, d = 2.2 + (i % 5) * .7;
        ln += `<line x1="0" y1="${y}" x2="${len}" y2="${y}" stroke="url(#mg)" stroke-width="${2 + i % 3}" stroke-linecap="round" opacity="${.18 + (i % 4) * .08}"><animateTransform attributeName="transform" type="translate" from="${-len - 200} 0" to="2100 0" dur="${d}s" begin="-${(i * .37) % d}s" repeatCount="indefinite"/></line>`; }
      extra = `<svg class="net" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="mg"><stop offset="0" stop-color="#fb923c" stop-opacity="0"/><stop offset="1" stop-color="#facc15"/></linearGradient></defs>${ln}<path d="M-100 1000 H2100" stroke="#fde68a" stroke-width="5" stroke-dasharray="60 40" opacity=".22"><animate attributeName="stroke-dashoffset" from="0" to="-100" dur=".9s" repeatCount="indefinite"/></path></svg>`;
    }
    bg.innerHTML = `<div class="orb o1"></div><div class="orb o2"></div><div class="orb o3"></div>${extra}<div class="floor"></div><div class="vig"></div>`;
    return bg;
  }

  /* ======================= المشغّل ======================= */
  const SKEYS = ['id', 'cat', 'name', 'slide', 'goal', 'concept', 'steps', 'teacher', 'student', 'tools', 'time', 'task', 'output', 'check', 'phase'];
  V3.normStrat = L => { L.strategies = (L.strategies || []).map(a => { if (!Array.isArray(a)) return a; const o = {}; SKEYS.forEach((k, i) => o[k] = a[i]); if (typeof o.steps === 'string') o.steps = o.steps.split('|'); const s = L.slides.find(x => x.id === o.slide); o.phase = o.phase || (s ? PH[s.section].n : ''); return o; }); };
  V3.render = function (L, n) {
    init(); V3.normStrat(L);
    const id = L.meta.id, th = L.meta.theme || {}, info = S.lessonInfo(id) || {};
    D.title = L.meta.title + ' — ' + S.CUR().title;
    const root = h('div', { id: 'v3', style: `--a:${th.a};--b:${th.b};--c:${th.c};--bgimg:${th.bg}` });
    const canvas = h('div', { class: 'v3-canvas' }), slides = h('div', { class: 'v3-slides' });
    const phs = phases(L);
    const phaseBar = h('div', { class: 'phases' }, phs.map(p => h('button', { 'data-s': p.s, style: `--pc:${PH[p.s].c};--w:${Math.max(p.min, 2)}`, onclick: () => show(p.i) }, PH[p.s].n + ' | ' + fmtMin(p.min))));
    const scoresEl = h('div', { class: 'scores' });
    const hud = h('div', { class: 'v3-hud' },
      h('div', { class: 'lesson' }, h('img', { src: W.MOE_LOGO || '', alt: '' }), h('span', null, 'الدرس ' + (info.code || '') + ' ' + (info.part || '') + ' | ' + L.meta.title)),
      phaseBar, scoresEl);
    const pos = h('span', { class: 'pos' });
    const db = (icon, label, fn, cls = '', title) => h('button', { class: cls, onclick: fn, title: title || label, html: ic(icon) + `<span class="lb">${label}</span>` });
    const dock = h('div', { class: 'v3-dock' },
      db('home', 'الرئيسية', () => S.go('#/')), h('i', { class: 'sep' }),
      db('map', 'الخريطة', showMap, '', 'خريطة الدرس (M)'), db('timer', 'المؤقت', () => timerTool(), '', 'المؤقت (T)'),
      db('dice', 'نرد المجموعات', () => diceTool('g'), 'gold', 'نرد المجموعات (G)'), db('user', 'نرد الطالب', () => diceTool('s'), '', 'نرد الطالب (S)'),
      db('wheel', 'عجلة الأسماء', () => S.wheelTool()), db('trophy', 'النقاط', scorePanel), db('notes', 'الملاحظات', () => notesTool(), '', 'ملاحظات المعلم (N)'),
      db('bulb', 'الاستراتيجيات', () => alPanel()), db('pen', 'القلم', togglePen, '', 'القلم (P)'), db('eye', 'اكشف الإجابات', revealAnswers, '', 'اكشف الإجابات (A)'),
      db('fs', 'ملء الشاشة', toggleFS, '', 'ملء الشاشة (F)'), h('i', { class: 'sep' }),
      db('prev', 'السابق', () => prev(), 'nav'), pos, db('next', 'التالي', () => next(), 'nav'));
    const prog = h('div', { class: 'v3-prog' }, L.slides.map((s, i) => h('i', { style: '--pc:' + PH[s.section].c, title: toAr(i + 1) + '. ' + strip(s.title || ''), onclick: () => show(i) })));
    canvas.append(slides, hud, dock, prog);
    root.append(buildBg(L), h('div', { class: 'v3-view' }, canvas));
    rc(S.app, root);
    ST = { L, id, root, canvas, slides, idx: -1, step: 0, max: 0, el: null, k: 1, phaseBar, scoresEl, pos, prog, dock, timers: [] };

    const paintScores = () => { const sc = S.getScores(), mx = Math.max(...sc); rc(scoresEl, groups().map((g, gi) => h('div', { class: 'sc' + (mx > 0 && sc[gi] === mx ? ' lead' : ''), style: '--gc:' + g.c, title: g.name, onclick: scorePanel }, h('span', { class: 'e' }, g.e), toAr(sc[gi] || 0)))); };
    paintScores(); ST.paintScores = paintScores;
    const onScores = () => { paintScores(); };
    D.addEventListener('scores', onScores);
    const fit = () => { const k = Math.min(innerWidth / 1920, innerHeight / 1080); ST.k = k; canvas.style.transform = `translate(-50%,-50%) scale(${k})`; };
    fit();
    const onKey = e => {
      if (e.target.closest && e.target.closest('input,textarea,select')) return;
      if (D.querySelector('.blk3')) { D.querySelector('.blk3').remove(); e.preventDefault(); return; }
      const k = e.key;
      if (['ArrowLeft', 'PageDown', ' ', 'ArrowDown', 'Enter'].includes(k)) { e.preventDefault(); next(); }
      else if (['ArrowRight', 'PageUp', 'ArrowUp', 'Backspace'].includes(k)) { e.preventDefault(); prev(); }
      else if ('fFب'.includes(k)) toggleFS(); else if ('mMة'.includes(k)) showMap(); else if ('tTف'.includes(k)) timerTool();
      else if ('gGdDلي'.includes(k)) diceTool('g'); else if ('sSس'.includes(k)) diceTool('s'); else if ('nNى'.includes(k)) notesTool();
      else if ('pPح'.includes(k)) togglePen(); else if ('aAش'.includes(k)) revealAnswers(); else if ('bB.ﻻ'.includes(k)) blackout();
      else if (k === 'Escape') closeAll(); else if (k === 'Home') show(0); else if (k === 'End') show(L.slides.length - 1);
    };
    const onMove = e => { ST.px = e.clientX; ST.py = e.clientY; const sc = ST.el && ST.el.querySelector('.v3-scene'); if (!sc) return; const dx = e.clientX / innerWidth - .5, dy = e.clientY / innerHeight - .5; sc.style.setProperty('--ry', (dx * 5).toFixed(2) + 'deg'); sc.style.setProperty('--rx', (-dy * 4).toFixed(2) + 'deg');
      dock.classList.remove('dim'); clearTimeout(ST.dimT); ST.dimT = setTimeout(() => dock.classList.add('dim'), 3500); };
    const onDown = e => { ST.px = e.clientX; ST.py = e.clientY; };
    D.addEventListener('keydown', onKey); W.addEventListener('resize', fit); root.addEventListener('pointermove', onMove); D.addEventListener('pointerdown', onDown, true);
    S.onCleanup(() => { D.removeEventListener('keydown', onKey); W.removeEventListener('resize', fit); D.removeEventListener('scores', onScores); D.removeEventListener('pointerdown', onDown, true); closeAll(); stopTimers(); D.querySelectorAll('.timer3').forEach(t => t.remove()); W.WOWT && W.WOWT.close(); ST = null; });
    show(Math.min(n, L.slides.length) - 1, false, true);
  };
  const strip = s => String(s).replace(/<[^>]+>/g, '');

  function stopTimers() { if (ST) { ST.timers.forEach(f => f()); ST.timers = []; } }
  function show(i, back, first) {
    const L = ST.L; if (i < 0 || i >= L.slides.length || i === ST.idx) return;
    stopTimers(); removePen();
    back = back == null ? i < ST.idx : back;
    const s = L.slides[i], el = build(s, i);
    const old = ST.el;
    if (old && !first) { old.classList.remove('in', 'back'); old.classList.add('out'); if (back) old.classList.add('back'); setTimeout(() => old.remove(), 760); } else if (old) old.remove();
    el.classList.add('in'); if (back) el.classList.add('back');
    ST.slides.append(el); ST.el = el; ST.idx = i; ST.step = 0;
    ST.max = Math.max(0, ...Array.from(el.querySelectorAll('[data-step]')).map(x => +x.dataset.step || 0));
    if (back && ST.max && !first) ST.step = ST.max;
    reveal();
    requestAnimationFrame(() => { el.querySelectorAll('.imgbox').forEach(sizeBox); el.querySelectorAll('[data-fit]').forEach(fitZoom); el._after && el._after(); });
    // تحديث الواجهة
    ST.phaseBar.querySelectorAll('button').forEach(b => b.classList.toggle('cur', b.dataset.s === s.section));
    ST.pos.textContent = toAr(i + 1) + ' / ' + toAr(L.slides.length);
    ST.prog.querySelectorAll('i').forEach((x, j) => { x.classList.toggle('cur', j === i); x.classList.toggle('done', j < i); });
    const hs = '#/' + ST.id + '/' + (i + 1); if (location.hash !== hs) history.replaceState(null, '', hs);
    if (D.querySelector('.notes3')) notesTool(true);
    if (!first) sfx.click();
  }
  function reveal() { ST.el.querySelectorAll('[data-step]').forEach(x => x.classList.toggle('shown', +x.dataset.step <= ST.step)); }
  function next() { if (!ST) return; if (ST.step < ST.max) { ST.step++; reveal(); sfx.click(); return; } show(ST.idx + 1, false); }
  function prev() { if (!ST) return; if (ST.step > 0) { ST.step--; reveal(); return; } show(ST.idx - 1, true); }
  function revealAnswers() { if (!ST || !ST.el) return; ST.step = ST.max; reveal(); ST.el.classList.add('show-ans'); ST.el._reveal && ST.el._reveal(); sfx.ok(); }
  function toggleFS() { if (D.fullscreenElement) D.exitFullscreen(); else { const r = ST.root; (r.requestFullscreen || (() => { })).call(r); } }
  function blackout() { const b = h('div', { class: 'blk3', onclick: () => b.remove() }, 'انتبهوا من فضلكم 👀'); (D.fullscreenElement || D.body).append(b); }
  const layer = () => D.fullscreenElement || D.body;
  function closeAll() { D.querySelectorAll('.ov3,.notes3,.blk3').forEach(x => x.remove()); }

  /* حجم صناديق الصور حتى تبقى الدبابيس فوق موضعها الصحيح */
  function fitZoom(e) { let z = 1; e.style.zoom = 1; while (e.scrollHeight > e.clientHeight + 2 && z > .55) { z -= .04; e.style.zoom = z; } }
  function sizeBox(b) {
    const img = b.querySelector('img'); if (!img) return;
    const go = () => { const p = b.parentElement, ar = img.naturalWidth / img.naturalHeight || 1.5; const Wd = p.clientWidth, Ht = p.clientHeight; let w = Wd, hh = w / ar; if (hh > Ht) { hh = Ht; w = hh * ar; } b.style.width = w + 'px'; b.style.height = hh + 'px'; };
    if (img.complete && img.naturalWidth) go(); else img.addEventListener('load', go, { once: true });
  }

  /* ======================= بناء الشريحة ======================= */
  function build(s, i) {
    const L = ST.L, R = T[s.type];
    const el = h('section', { class: 'v3-slide t-' + s.type, style: '--ph:' + PH[s.section].c });
    if (!R) { el.append(h('div', { class: 'g3', style: 'padding:30px;font-size:30px' }, 'نوع شريحة غير معروف: ' + s.type)); return el; }
    if (R.head !== false && !s.noHead) el.append(head(s));
    const sc = h('div', { class: 'v3-scene' });
    try { sc.append(R.render(s, { L, i, el })); } catch (e) { console.error(e); sc.append(h('div', { class: 'g3', style: 'padding:30px;font-size:30px' }, 'تعذر عرض الشريحة: ' + e.message)); }
    el.append(sc);
    S.arabize(el);
    return el;
  }
  function head(s) {
    const L = ST.L, cats = S.COM().alCategories || [], cols = S.COM().alColors || [], icons = S.COM().alIcons || [];
    const als = (s.al || []).map(aid => { const A = (L.strategies || []).find(x => x.id === aid); return A ? h('span', { class: 'al3', style: '--alc:' + cols[A.cat - 1], onclick: () => alPanel(aid), title: cats[A.cat - 1] }, h('i', null, icons[A.cat - 1]), A.name, h('small', null, '| ' + cats[A.cat - 1])) : null; }).filter(Boolean);
    const sec = s.timer || Math.round((+s.time || 0) * 60);
    return h('div', { class: 'v3-headwrap', style: 'display:flex;flex-direction:column;gap:12px' },
      h('div', { class: 'v3-head' }, h('span', { class: 'v3-kick' }, s.kicker || KICK[s.type] || PH[s.section].n),
        h('h2', { class: 'v3-title', html: s.title || '' }), h('span', { class: 'sp' }),
        (+s.time || s.timer) ? h('button', { class: 'v3-time', style: 'color:#fff', title: 'شغّل مؤقت هذه الشريحة', onclick: () => timerTool(sec) }, '⏱ ' + fmtMin(+s.time || sec / 60)) : null),
      als.length ? h('div', { class: 'v3-als' }, als) : null);
  }

  /* ======================= عناصر مشتركة ======================= */
  function fig(L, src, cap, cls = '') { return h('div', { class: 'fig3 ' + cls }, h('img', { src: IMG(L, src), alt: cap || '', draggable: 'false' }), cap ? h('span', { class: 'cap3' }, '📖 ' + cap) : null); }
  function awardRow(pts, label) {
    return h('div', { class: 'award' }, h('span', null, (label || 'امنح') + ' ' + toAr(pts) + ' نقاط:'),
      groups().map((g, gi) => h('button', { class: 'ag', style: '--gc:' + g.c, onclick: () => giveTo(gi, pts) }, h('i', null, g.e), g.name)));
  }
  function giveTo(gi, pts) {
    S.award(gi, pts);
    const fx = h('div', { class: 'plusfx', style: `left:${(ST.px || innerWidth / 2) - 30}px;top:${(ST.py || innerHeight / 2) - 60}px` }, '+' + toAr(pts));
    layer().append(fx); setTimeout(() => fx.remove(), 1300);
    const pill = ST.scoresEl.children[gi]; pill && (pill.classList.remove('pop'), void pill.offsetWidth, pill.classList.add('pop'));
  }
  const diceBtn = () => h('button', { class: 'dicebtn', onclick: () => diceTool('g') }, h('span', { class: 'mini', html: '<i></i><b></b><i></i><b></b><i></i><b></b><i></i><b></b><i></i>' }), 'نرد المجموعات');
  const tbtn = (icon, label, fn, tc, cls = '') => h('button', { class: 'tbtn ' + cls, style: tc ? '--tc:' + tc : '', onclick: fn, html: (icon ? ic(icon) : '') + '<span>' + label + '</span>' });
  function fb(ok, html) { return h('div', { class: 'feedback3 ' + (ok ? 'ok' : 'no'), html: (ok ? '<b>إجابة صحيحة! </b>' : '<b>حاول مرة أخرى: </b>') + (html || '') }); }
  const K = ['أ', 'ب', 'ج', 'د', 'هـ', 'و'];

  /* سحب وإفلات (يعمل باللمس) + اختيار بالنقر */
  function dragify(chip, onDrop) {
    chip._drop = onDrop;
    chip.addEventListener('pointerdown', e => {
      if (chip.classList.contains('used') || chip.classList.contains('ok')) return;
      e.preventDefault(); const r = chip.getBoundingClientRect(), ox = e.clientX - r.left, oy = e.clientY - r.top; let g = null, moved = false, over = null;
      chip.setPointerCapture(e.pointerId);
      const mv = ev => {
        if (!moved && Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 8) return;
        if (!g) { moved = true; g = chip.cloneNode(true); g.classList.add('ghost'); g.style.setProperty('--k', ST.k); g.style.width = (r.width / ST.k) + 'px'; layer().append(g); chip.style.opacity = '.3'; }
        g.style.left = (ev.clientX - ox) + 'px'; g.style.top = (ev.clientY - oy) + 'px';
        const t = D.elementFromPoint(ev.clientX, ev.clientY); const z = t && t.closest('[data-drop]');
        if (z !== over) { over && over.classList.remove('over'); over = z; over && over.classList.add('over'); }
      };
      const up = ev => {
        chip.removeEventListener('pointermove', mv); chip.removeEventListener('pointerup', up); chip.removeEventListener('pointercancel', up);
        over && over.classList.remove('over'); chip.style.opacity = '';
        if (g) { g.remove(); if (over) onDrop(over); }
        else { D.querySelectorAll('.chip3.sel').forEach(c => c !== chip && c.classList.remove('sel')); chip.classList.toggle('sel'); ST.sel = chip.classList.contains('sel') ? chip : null; if (ST.sel) chip.style.outline = '5px solid var(--gold)'; else chip.style.outline = ''; }
      };
      chip.addEventListener('pointermove', mv); chip.addEventListener('pointerup', up); chip.addEventListener('pointercancel', up);
    });
  }
  function dropzone(z) { z.dataset.drop = '1'; z.addEventListener('click', () => { const c = ST.sel; if (!c) return; c.classList.remove('sel'); c.style.outline = ''; ST.sel = null; c._drop(z); }); return z; }

  /* ======================= أنواع الشرائح ======================= */
  const T = {};

  /* --- فكّ الشيفرة --- */
  T.cipher = {
    render(s, { el }) {
      const map = new Map(s.key.map(([n, l]) => [n, l]));
      const letters = Array.from(s.word);
      const val = e => Function('return (' + e.replace(/×/g, '*').replace(/÷/g, '/') + ')')();
      const tiles = s.key.map(([n, l]) => h('div', { class: 'kt', 'data-n': n }, h('b', null, toAr(n)), h('span', null, '←'), h('span', null, l)));
      const word = h('div', { class: 'word' }, s.reveal || s.word);
      let opened = 0;
      const eqs = letters.map((l, j) => {
        const v = val(s.ops[j]); if (map.get(v) !== l) console.warn('cipher mismatch', s.ops[j], v, l);
        const card = h('div', { class: 'eq rise', style: '--i:' + j, onclick: () => { if (card.classList.contains('open')) return; card.classList.add('open'); sfx.coin(); opened++; tiles.forEach(t => +t.dataset.n === v && t.classList.add('hit')); if (opened === letters.length) setTimeout(() => { word.classList.add('on'); S.confetti(); sfx.win(); }, 700); } },
          h('div', { class: 'ex g3' }, toAr(s.ops[j]).replace(/\*/g, '×')), h('div', { class: 'lt' }, h('div', { class: 'f' }, '؟'), h('div', { class: 'bk' }, h('small', null, '= ' + toAr(v)), l)));
        return card;
      });
      el._reveal = () => eqs.forEach(c => !c.classList.contains('open') && c.click());
      const bonus = s.bonus ? h('div', { class: 'bonus g3' }, h('span', null, '⭐ سؤال إضافي: ' + s.bonus.q), h('button', { class: 'tbtn', style: '--tc:#f59e0b', onclick: e => { e.currentTarget.textContent = s.bonus.a; } }, 'اكشف')) : null;
      return h('div', { class: 'cipher' },
        h('div', { class: 'key g3 tint z1', style: '--tc:#6366f1' }, h('h4', null, '🔑 مفتاح الشيفرة'), tiles),
        h('div', { class: 'eqs' }, h('p', { class: 'p3', style: 'text-align:center' }, s.prompt || 'احسب ناتج كل عملية، ثم ابحث عن الحرف في المفتاح… واضغط البطاقة لكشفه!'),
          h('div', { class: 'row' }, eqs), word, h('div', { style: 'display:flex;gap:16px;align-items:center;justify-content:center;flex-wrap:wrap' }, bonus, awardRow(s.points || 5))));
    }
  };

  /* --- الغلاف --- */
  T.cover = {
    head: false,
    render(s, { L }) {
      const c = S.CUR(), info = S.lessonInfo(L.meta.id) || {}, u = S.unitOf(info.unit) || {};
      const m = (k, v) => h('div', { class: 'g3' }, h('b', null, k), v);
      return h('div', { class: 'cover3' },
        h('div', { class: 'id' },
          rise(h('div', { class: 'tag' }, 'الفصل ' + toAr(u.num || '') + ': ' + (u.title || '') + ' | الدرس ' + (info.code || '') + ' ' + (info.part || '')), 0),
          rise(h('h1', null, s.title, h('span', null, L.meta.title)), 1),
          rise(h('div', { class: 'meta' }, m('المعلم', c.teacher), m('المدرسة', c.school), m('الجهة', c.ministry), m('الصف', c.grade + ' | الشعب ٢ع١–٢ع٦'),
            m('نوع الحصة', s.visit || 'حصة صفية نموذجية — زيارة إشرافية'), m('العام الدراسي', s.date || c.term + ' ٢٠٢٦–٢٠٢٧')), 2)),
        h('div', { class: 'stage3' }, h('div', { class: 'ring3' }), h('div', { class: 'ring3 r2' }), fig(L, s.img, s.cap)));
    }
  };

  /* --- الأهداف + الخط الزمني --- */
  T.goals = {
    render(s, { L }) {
      const phs = phases(L), tot = phs.reduce((a, p) => a + p.min, 0);
      return h('div', { class: 'goals3' },
        h('div', { class: 'obs3' }, L.meta.objectives.map((o, j) => rise(h('div', { class: 'ob3 g3 tint', style: '--tc:' + (j ? PH.g2.c : PH.g1.c) },
          h('div', { style: 'display:flex;gap:18px;align-items:center' }, h('span', { class: 'orb3', style: '--tc:' + (j ? PH.g2.c : PH.g1.c) }, toAr(j + 1)), h('span', { class: 'lvl' }, j ? 'الهدف الثاني | مستوى متوسط' : 'الهدف الأول | مستوى بسيط')),
          h('p', { html: o })), j))),
        rise(h('div', { class: 'tl3' }, phs.map(p => h('button', { style: `--pc:${PH[p.s].c};--w:${Math.max(p.min, 3)}`, onclick: () => show(p.i) }, h('b', null, PH[p.s].n), h('span', null, '⏱ ' + fmtMin(p.min))))), 2),
        h('p', { class: 'p3 muted', style: 'text-align:center;font-size:24px' }, 'مجموع زمن الحصة: ' + fmtMin(tot) + ' | اضغط أي مرحلة للانتقال إليها'));
    }
  };

  /* --- التنبؤ (POE) --- */
  const predKey = s => 'pred:' + ST.id + ':' + (s.ref || s.id) + ':' + S.curSec();
  T.predict = {
    render(s, { L, el }) {
      let votes = store.get(predKey(s), s.options.map(() => 0));
      const opts = s.options.map((o, j) => h('button', { class: 'opt3 slab rise', style: `--tc:${['#4f46e5', '#0891b2', '#c026d3', '#ea580c'][j % 4]};--i:${j}`, oncontextmenu: e => { e.preventDefault(); votes[j] = Math.max(0, votes[j] - 1); paint(); }, onclick: () => { votes[j]++; sfx.click(); paint(); } },
        h('span', { class: 'k' }, K[j]), h('span', null, o.t), h('span', { class: 'n' }), h('i', { class: 'bar' })));
      function paint() { const tot = votes.reduce((a, b) => a + b, 0) || 1; opts.forEach((b, j) => { b.querySelector('.n').textContent = votes[j] ? toAr(votes[j]) : ''; b.style.setProperty('--p', (votes[j] / tot * 100) + '%'); }); store.set(predKey(s), votes); }
      paint();
      return h('div', { class: 'poe' },
        h('div', { class: 'q g3' }, h('p', { class: 'qt', html: s.q }), h('div', { class: 'ops3' }, opts),
          h('div', { style: 'display:flex;gap:14px;align-items:center;flex-wrap:wrap' }, h('span', { class: 'p3', style: 'font-size:22px' }, 'اضغط الخيار لتسجيل تصويت كل طالب (النقر الأيمن يُنقص)'), tbtn('reset', 'تصفير', () => { votes = s.options.map(() => 0); paint(); }, '#475569', 'ghost'))),
        h('div', { style: 'display:flex;flex-direction:column;gap:20px;min-width:0' }, s.scene ? h('div', { class: 'g3', style: 'flex:1;min-height:0;padding:10px;display:grid;overflow:hidden' }, SCENES[s.scene](s, L)) : s.img ? h('div', { style: 'flex:1;min-height:0;display:grid' }, fig(L, s.img, s.cap, s.photo ? 'photo' : '')) : null,
          h('div', { class: 'lock3 g3 tint', style: '--tc:#f59e0b' }, h('span', { style: 'font-size:44px' }, '🔒'), 'سجّلنا تنبؤاتكم… سنكشف الإجابة في منتصف الحصة!')));
    }
  };
  T.predictReveal = {
    render(s, { L, el }) {
      const P = L.slides.find(x => x.id === s.ref) || {}; const votes = store.get(predKey(s), (P.options || []).map(() => 0)), tot = votes.reduce((a, b) => a + b, 0) || 1;
      const opts = (P.options || []).map((o, j) => h('div', { class: 'opt3 slab ' + (o.k === P.correct ? 'right' : 'wrong'), style: `--tc:#334155;--p:${votes[j] / tot * 100}%;padding:12px 18px;font-size:25px` },
        h('span', { class: 'k', style: 'width:46px;height:46px;font-size:24px' }, K[j]), h('span', null, o.t), h('span', { class: 'n' }, votes[j] ? toAr(votes[j]) + ' صوت' : ''), h('i', { class: 'bar' })));
      const vis = s.scene ? h('div', { class: 'g3', style: 'flex:1;min-height:0;padding:10px;display:grid;overflow:hidden' }, SCENES[s.scene](s, L)) : s.img ? h('div', { style: 'flex:1;min-height:0;display:grid' }, fig(L, s.img, s.cap, s.photo ? 'photo' : '')) : null;
      return h('div', { class: 'poe', style: 'grid-template-columns:1fr 1fr' },
        h('div', { class: 'q g3', style: 'gap:14px;padding:22px 26px' }, h('p', { class: 'qt', style: 'font-size:32px', html: P.q || '' }), h('div', { class: 'ops3', style: 'display:grid;gap:10px' }, opts),
          step(h('div', { class: 'feedback3 ok', style: 'font-size:24px;padding:14px 18px', html: '<b>التفسير: </b>' + s.explain }), 1)),
        h('div', { style: 'display:flex;flex-direction:column;gap:14px;min-height:0' }, vis,
          s.life ? step(h('div', { class: 'feedback3', style: 'border-color:#38bdf8;font-size:23px;padding:14px 18px', html: '<b>🏝️ من حياتنا في البحرين: </b>' + s.life }), 2) : null));
    }
  };

  /* --- شرح: صورة + نقاط تظهر تدريجياً --- */
  T.explain = {
    render(s, { L }) {
      const pts = h('div', { class: 'pts' }, (s.points || []).map((p, j) => step(h('div', { class: 'pt3 g3', style: '--tc:' + (p.tc || 'var(--a)') }, h('span', { class: 'ic' }, p.ic || '🔹'), h('div', null, h('h4', { html: p.h }), h('p', { html: p.t }))), j + 1)));
      const right = s.scene ? h('div', { class: 'g3', style: 'padding:10px;display:grid' }, SCENES[s.scene](s, L)) : fig(L, s.img, s.cap, s.photo ? 'photo' : '');
      return h('div', { class: 'ex3', style: s.cols ? '--cols:' + s.cols : '' }, pts, right);
    }
  };

  /* --- مخطط تشريحي بدبابيس (المعلم الصغير) --- */
  T.anatomy = {
    render(s, { L, el }) {
      const box = h('div', { class: 'imgbox', style: 'position:relative;margin:auto;transform-style:preserve-3d' }, h('img', { src: IMG(L, s.img), style: 'width:100%;height:100%;filter:drop-shadow(0 40px 40px rgba(0,0,0,.6))', draggable: 'false' }));
      const items = [];
      s.pins.forEach((p, j) => {
        const li = h('div', { class: 'pt3 g3', style: 'padding:12px 18px;align-items:center;--tc:' + (p.tc || 'var(--a)') }, h('span', { class: 'orb3 sm', style: '--tc:' + (p.tc || '#f59e0b') }, toAr(j + 1)), h('div', { style: 'position:relative;flex:1' }, h('span', { class: 'ph3' }, '👆 اضغط الرقم ' + toAr(j + 1)), h('h4', { class: 'ans', style: 'font-size:28px' }, p.t), p.d ? h('p', { class: 'ans', style: 'font-size:22px' }, p.d) : null));
        const pin = h('button', { class: 'pin', style: `left:${p.x}%;top:${p.y}%`, onclick: () => { pin.classList.toggle('on'); li.querySelectorAll('.ans').forEach(a => a.classList.toggle('on', pin.classList.contains('on'))); sfx.coin(); } }, toAr(j + 1), h('span', { class: 'tip' }, p.t));
        pin.style.right = 'auto'; box.append(pin); items.push(li);
      });
      return h('div', { class: 'anat' },
        h('div', { class: 'abrd' }, h('div', { style: 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center' }, box), s.cap ? h('span', { class: 'cap3' }, '📖 ' + s.cap) : null),
        h('div', { class: 'side' }, h('p', { class: 'p3', style: 'font-size:24px' }, s.lead || '🧑‍🏫 المعلم الصغير: يخرج طالب ويضغط الرقم ليكشف الجزء ويشرحه لزملائه.'), items,
          s.ask ? h('div', { class: 'ask3 g3 tint' }, h('span', { class: 'ic' }, '🎤'), h('span', { html: '<b>سؤالك لزملائك: </b>' + s.ask })) : null));
    }
  };

  /* --- بطاقات تُقلب --- */
  T.flips = {
    render(s, { L }) {
      const n = s.cols || s.cards.length;
      const cards = s.cards.map((c, j) => rise(h('div', { class: 'flip3', style: '--tc:' + (c.tc || '#6366f1'), onclick: e => { e.currentTarget.classList.toggle('open'); sfx.click(); } },
        h('div', { class: 'in' },
          h('div', { class: 'fa' }, c.img ? h('img', { src: IMG(L, c.img), draggable: 'false' }) : h('span', { class: 'big' }, c.e || '❓'), h('h4', { html: c.h }), h('span', { class: 'hint' }, '👆 اضغط للكشف')),
          h('div', { class: 'ba' }, c.bimg ? h('img', { src: IMG(L, c.bimg) }) : null, h('h4', { html: c.bh || c.h }), h('p', { html: c.t })))), j));
      const wrap = h('div', { style: 'display:flex;flex-direction:column;gap:18px;height:100%' }, h('div', { class: 'flp3', style: '--n:' + n + ';flex:1;min-height:0' }, cards));
      if (s.ask) wrap.append(h('div', { class: 'ask3 g3 tint' }, h('span', { class: 'ic' }, '🎤'), h('span', { html: '<b>سؤال المعلم الصغير لزملائه: </b>' + s.ask })));
      return wrap;
    }
  };

  /* --- مقارنة أعمدة --- */
  T.compare = {
    render(s, { L }) {
      const rows = Math.max(...s.cols.map(c => c.rows.length));
      return h('div', { class: 'cmp3', style: '--n:' + s.cols.length }, s.cols.map((c, j) => rise(h('div', { class: 'col g3 tint', style: '--tc:' + c.tc },
        h('div', { class: 'hd' }, h('span', { class: 'orb3 sm', style: '--tc:' + c.tc }, toAr(j + 1)), h('h4', { html: c.h })),
        c.img ? h('div', { class: 'pic' + (c.cut ? ' cut' : '') }, h('img', { src: IMG(L, c.img), draggable: 'false' })) : null,
        c.rows.map((r, k) => step(h('div', { class: 'row' }, h('span', null, r[0]), h('span', { html: r[1] })), k + 1))), j)));
    }
  };

  /* --- مشهد متحرك --- */
  T.scene = {
    render(s, { L }) {
      const pts = (s.points || []).map((p, j) => step(h('div', { class: 'pt3 g3', style: 'padding:14px 20px;--tc:' + (p.tc || 'var(--a)') }, h('span', { class: 'ic', style: 'width:56px;height:56px;font-size:30px' }, p.ic || toAr(j + 1)), h('div', null, h('h4', { style: 'font-size:28px', html: p.h }), h('p', { style: 'font-size:24px', html: p.t }))), j + 1));
      return h('div', { class: 'ex3', style: '--cols:' + (s.cols || '1.25fr .75fr') }, h('div', { class: 'g3', style: 'padding:14px;display:grid;overflow:hidden' }, SCENES[s.scene](s, L)), h('div', { class: 'pts' }, s.img ? h('div', { style: 'height:' + (s.imgH || 260) + 'px;display:flex;flex:none' }, fig(L, s.img, s.cap, 'photo still')) : null, pts));
    }
  };
  T.joints = {
    render(s, { L }) {
      const MV = { ball: '↻ جميع الاتجاهات', pivot: '⟳ دوران', hinge: '⇅ أمام وخلف', glide: '⇄ انزلاق' };
      return h('div', { style: 'display:flex;flex-direction:column;gap:18px;height:100%' }, h('div', { class: 'joint3', style: 'flex:1;min-height:0' }, s.items.map((j, k) => rise(h('div', { class: 'j g3 tint', style: '--tc:' + j.tc },
        h('div', { class: 'ob3 jm-' + j.kind }, h('img', { src: IMG(L, j.img), draggable: 'false' }), h('span', { class: 'mv' }, MV[j.kind] || '')), h('h4', null, j.h), h('p', { html: j.t })), k))),
        s.fixed ? step(h('div', { class: 'pt3 g3', style: '--tc:#d97706;align-items:center;padding:12px 22px' }, h('img', { src: IMG(L, s.fixed.img), style: 'height:96px;filter:drop-shadow(0 10px 14px rgba(0,0,0,.6))' }), h('div', null, h('h4', null, s.fixed.h), h('p', { html: s.fixed.t }))), 1) : null);
    }
  };

  /* ======================= الألعاب ======================= */
  function gameBar(s, extra) { return h('div', { class: 'bar' }, diceBtn(), extra || null, h('span', { class: 'sp' }), awardRow(s.points || 10)); }
  function winFx(el, msg) { S.confetti(); sfx.win(); if (msg) S.toast(msg); }

  /* ثبّت الملصقات على الصورة */
  T.tagdrop = {
    render(s, { L, el }) {
      const box = h('div', { class: 'imgbox', style: 'position:relative;margin:auto;transform-style:preserve-3d' }, h('img', { src: IMG(L, s.img), style: 'width:100%;height:100%;filter:drop-shadow(0 40px 40px rgba(0,0,0,.6))', draggable: 'false' }));
      let done = 0; const zones = s.zones.map((z, j) => { const d = dropzone(h('div', { class: 'tagzone drop3', style: `left:${z.x}%;top:${z.y}%;right:auto` }, h('span', { class: 'num' }, toAr(j + 1)))); d._a = z.a; box.append(d); return d; });
      const all = S.shuffle(s.zones.map(z => z.a).concat(s.decoys || []));
      const chips = all.map(t => { const c = h('div', { class: 'chip3' }, t); dragify(c, z => {
        if (z._a === t && !z.querySelector('.chip3')) { c.classList.add('ok'); z.append(c); sfx.ok(); if (++done === s.zones.length) winFx(el, 'أحسنتم! كل الملصقات في مكانها 🎉'); }
        else { c.classList.add('no'); sfx.bad(); setTimeout(() => c.classList.remove('no'), 600); S.toast(s.hint || 'راجع موقع هذا الجزء في صورة الكتاب'); }
      }); return c; });
      el._reveal = () => zones.forEach(z => { if (!z.querySelector('.chip3,.sol')) z.append(h('span', { class: 'sol' }, z._a)); });
      return h('div', { class: 'game3' }, gameBar(s),
        h('div', { class: 'gstage', style: 'display:grid;grid-template-columns:1fr 360px;gap:20px' },
          h('div', { style: 'position:relative;display:flex;align-items:center;justify-content:center;min-height:0' }, box),
          h('div', { class: 'bank3 g3', style: 'flex-direction:column;justify-content:flex-start;align-items:stretch;overflow:auto' }, h('b', { style: 'font:800 24px Alexandria;text-align:center' }, '🏷️ بنك الملصقات'), chips)));
    }
  };

  /* صنّف في أعمدة */
  T.sortcols = {
    render(s, { el }) {
      let left = s.items.length;
      const cols = s.cols.map((c, j) => { const d = dropzone(h('div', { class: 'drop3' })); d._c = j; return h('div', { class: 'colz g3 tint', style: '--tc:' + c.tc }, h('h4', null, c.h), d); });
      const out = h('div', { class: 'fbx' });
      const chips = S.shuffle(s.items).map(it => { const c = h('div', { class: 'chip3' }, it.t); dragify(c, z => {
        if (z._c === undefined) return;
        if (z._c === it.c) { c.classList.add('ok'); z.append(c); sfx.ok(); rc(out); if (--left === 0) winFx(el, 'تصنيف كامل صحيح! 🎉'); }
        else { c.classList.add('no'); sfx.bad(); setTimeout(() => c.classList.remove('no'), 600); rc(out, fb(false, it.why || '')); S.arabize(out); }
      }); return c; });
      el._reveal = () => chips.forEach((c, j) => { if (!c.classList.contains('ok')) { const it = s.items.find(x => x.t === c.textContent); c.classList.add('ok'); cols[it.c].querySelector('.drop3').append(c); } });
      return h('div', { class: 'game3' }, gameBar(s, s.timer ? tbtn('timer', 'دقيقة!', () => timerTool(s.timer), '#ef4444') : null), h('div', { class: 'bank3 g3' }, chips), out,
        h('div', { class: 'gstage' }, h('div', { class: 'cols3', style: '--n:' + s.cols.length }, cols)));
    }
  };

  /* سباق الترتيب */
  T.order = {
    render(s, { el }) {
      const n = s.items.length;
      const slots = s.items.map((_, j) => { const d = dropzone(h('div', { class: 'drop3' })); d._j = j; return d; });
      const chips = S.shuffle(s.items.map((t, j) => ({ t, j }))).map(it => { const c = h('div', { class: 'chip3' }, it.t); c._j = it.j; dragify(c, z => { if (z._j === undefined) return; const old = z.querySelector('.chip3'); if (old) bank.append(old); z.append(c); sfx.click(); }); return c; });
      const bank = dropzone(h('div', { class: 'bank3 g3' }, chips)); bank._j = undefined;
      const res = h('div');
      const check = () => { let ok = 0; slots.forEach(z => { const c = z.querySelector('.chip3'); if (!c) return; if (c._j === z._j) { c.classList.add('ok'); ok++; } else { c.classList.add('no'); setTimeout(() => { c.classList.remove('no'); bank.append(c); }, 700); } });
        if (ok === n) { winFx(el, 'ترتيب صحيح تماماً! 🏁'); rc(res, fb(true, s.why || '')); } else { sfx.bad(); rc(res, fb(false, 'صحيح ' + toAr(ok) + ' من ' + toAr(n) + '. أعيدوا المحاولة.')); } S.arabize(res); };
      el._reveal = () => slots.forEach(z => { const c = chips.find(x => x._j === z._j); z.append(c); c.classList.add('ok'); });
      const row = []; slots.forEach((z, j) => { row.push(h('div', { class: 'slot', style: '--sw:' + Math.floor(1500 / n - 40) + 'px' }, h('span', { class: 'orb3 sm', style: '--tc:var(--ph)' }, toAr(j + 1)), z)); if (j < n - 1) row.push(h('span', { class: 'arrow' }, '←')); });
      return h('div', { class: 'game3' }, gameBar(s, tbtn('check', 'تحقّق', check, '#16a34a')), h('p', { class: 'p3', html: s.q || 'رتّبوا البطاقات من الأول إلى الأخير' }), bank,
        h('div', { class: 'gstage', style: 'display:flex;flex-direction:column;justify-content:center;gap:16px' }, h('div', { class: 'order3' }, row), res));
    }
  };

  /* من أنا؟ أدلة متدرجة النقاط */
  T.clues = {
    render(s, { L, el }) {
      const pts = s.pts || [30, 20, 10]; let shown = 1, done = false;
      const cls = s.clues.map((c, j) => h('div', { class: 'cl g3' + (j ? ' hid' : '') }, h('span', { class: 'pts' }, toAr(pts[j])), h('span', { html: c })));
      const out = h('div');
      const more = tbtn('eye', 'دليل جديد (تقل النقاط)', () => { if (done || shown >= cls.length) return; cls[shown++].classList.remove('hid'); sfx.click(); }, '#7c3aed');
      const opts = s.options.map((o, j) => h('button', { class: 'opt3 slab', style: '--tc:' + ['#0f766e', '#1d4ed8', '#9d174d', '#a16207'][j % 4], onclick: e => {
        if (done) return; const ok = o.k === s.correct; e.currentTarget.classList.add(ok ? 'right' : 'wrong');
        if (ok) { done = true; const p = pts[shown - 1]; rc(out, fb(true, (s.why || '') + ' <br>🏅 تستحق المجموعة <b>' + toAr(p) + '</b> نقطة.'), awardRow(p)); winFx(el); } else { sfx.bad(); rc(out, fb(false, o.why || 'اقرأ الدليل مرة أخرى.')); }
        S.arabize(out); } }, h('span', { class: 'k' }, K[j]), h('span', null, o.t)));
      el._reveal = () => { cls.forEach(c => c.classList.remove('hid')); opts[s.options.findIndex(o => o.k === s.correct)].classList.add('right'); };
      return h('div', { class: 'game3' }, h('div', { class: 'bar' }, diceBtn(), more),
        h('div', { class: 'clue3 gstage' }, h('div', { class: 'clues' }, cls, out),
          h('div', { style: 'display:flex;flex-direction:column;gap:14px' }, s.img ? h('div', { style: 'height:220px;display:grid' }, fig(L, s.img, '', 'still')) : h('div', { class: 'mystery3' }, '؟'), h('div', { style: 'display:grid;gap:12px' }, opts))));
    }
  };

  /* تحدي الدقيقة: صح أم خطأ */
  T.tfrush = {
    render(s, { el }) {
      let i = 0, sc = 0; const card = h('div', { class: 'tfcard g3 tint', style: '--tc:#0ea5e9' }), out = h('div', { style: 'min-height:110px' });
      const dots = h('div', { class: 'cnt' }, s.items.map(() => h('i')));
      const paint = () => { if (i >= s.items.length) { rc(card, h('span', null, '🏁 انتهى التحدي: ' + toAr(sc) + ' من ' + toAr(s.items.length))); winFx(el); return; } rc(card, h('span', { html: s.items[i].t })); dots.children[i] && dots.children[i].classList.add('cur'); S.arabize(card); };
      const ans = v => { if (i >= s.items.length) return; const it = s.items[i], ok = it.a === v; sc += ok; dots.children[i].classList.remove('cur'); dots.children[i].classList.add(ok ? 'ok' : 'no'); ok ? sfx.ok() : sfx.bad();
        rc(out, h('div', { class: 'feedback3 ' + (ok ? 'ok' : 'no'), html: '<b>' + (it.a ? 'العبارة صحيحة. ' : 'العبارة خاطئة. ') + '</b>' + (it.why || '') })); S.arabize(out); i++; setTimeout(paint, 900); };
      paint();
      el._reveal = () => rc(out, h('div', { class: 'feedback3', style: 'font-size:21px;line-height:1.5', html: s.items.map((it, j) => toAr(j + 1) + ') ' + (it.a ? 'صحيحة' : 'خاطئة') + ' | ' + (it.why || '')).join('<br>') }));
      return h('div', { class: 'game3' }, gameBar(s, tbtn('timer', 'ابدأ الدقيقة', () => timerTool(s.timer || 60), '#ef4444')),
        h('div', { class: 'tf3 gstage' }, card, h('div', { class: 'btns' }, h('button', { class: 'slab', style: '--tc:#16a34a', onclick: () => ans(true) }, 'صح'), h('button', { class: 'slab', style: '--tc:#dc2626', onclick: () => ans(false) }, 'خطأ')), dots, out));
    }
  };

  /* تحدي الصور */
  T.pickimg = {
    render(s, { L, el }) {
      const out = h('div'); let done = false;
      const bt = s.options.map(o => h('button', { class: 'g3', onclick: e => { if (done) return; const ok = o.k === s.correct; e.currentTarget.classList.add(ok ? 'right' : 'wrong'); if (ok) { done = true; winFx(el); } else sfx.bad(); rc(out, fb(ok, ok ? s.why : (o.why || ''))); S.arabize(out); } },
        h('img', { src: IMG(L, o.img), draggable: 'false' }), h('b', null, o.t)));
      el._reveal = () => bt[s.options.findIndex(o => o.k === s.correct)].classList.add('right');
      return h('div', { class: 'game3' }, gameBar(s), h('p', { class: 'h3x', html: s.q }), h('div', { class: 'gstage imgq3', style: '--n:' + s.options.length }, bt), out);
    }
  };

  /* سؤال سريع باختيارات */
  T.quick = {
    render(s, { L, el }) {
      const out = h('div'); let done = false;
      const opts = s.options.map((o, j) => h('button', { class: 'opt3 slab rise', style: `--tc:${['#4338ca', '#0e7490', '#a21caf', '#c2410c'][j % 4]};--i:${j}`, onclick: e => { if (done) return; const ok = o.k === s.correct; e.currentTarget.classList.add(ok ? 'right' : 'wrong'); if (ok) { done = true; winFx(el); } else sfx.bad(); rc(out, fb(ok, ok ? s.why : (o.why || ''))); S.arabize(out); } }, h('span', { class: 'k' }, K[j]), h('span', null, o.t)));
      el._reveal = () => opts[s.options.findIndex(o => o.k === s.correct)].classList.add('right');
      return h('div', { class: 'game3' }, gameBar(s), h('div', { class: 'gstage', style: 'display:grid;grid-template-columns:1fr ' + (s.img ? '520px' : '0') + ';gap:28px' },
        h('div', { style: 'display:flex;flex-direction:column;gap:16px;justify-content:center' }, h('p', { class: 'h3x', html: s.q }), h('div', { class: 'ops3', style: 'display:grid;grid-template-columns:1fr 1fr;gap:16px' }, opts), out),
        s.img ? fig(L, s.img, s.cap, s.photo ? 'photo' : '') : h('span')));
    }
  };

  /* المستشفى: تحدٍّ بجائزة */
  T.doctors = {
    render(s, { el }) {
      let healed = 0; const tro = h('div', { class: 'trophy3 locked' }, h('div', { class: 'rays', style: 'display:none' }), h('span', { html: TROPHY }), h('h4', null, '🔒 ' + (s.prize || 'لقب الأطباء')), h('p', { class: 'p3', style: 'font-size:22px' }, 'عالجوا كل المرضى لفتح الكأس'));
      const beds = s.patients.map(p => {
        const row = h('div', { class: 'bed3 g3' }, h('span', { class: 'st' }, '🤒')); const sent = h('div', { style: 'flex:1' });
        p.split(/(\[[^\]]+\])/).forEach(part => { const m = part.match(/^\[([^|\]]+)\|([^\]]+)\]$/);
          if (m) { const w = h('span', { class: 'w' }, m[1]); w.onclick = () => { if (row.classList.contains('healed')) return; w.classList.add('sick'); w.after(h('span', { class: 'fix' }, m[2])); row.classList.add('healed'); row.querySelector('.st').textContent = '💚'; sfx.ok();
            if (++healed === s.patients.length) { tro.classList.remove('locked'); tro.querySelector('.rays').style.display = ''; tro.querySelector('h4').textContent = '🏆 ' + (s.prize || 'لقب الأطباء'); rc(tro.querySelector('p'), awardRow(s.points || 15, 'الجائزة:')); S.arabize(tro); winFx(el, 'شُفي جميع المرضى! 🏆'); } }; sent.append(w); }
          else part.split(/(\s+)/).forEach(t => { if (!t.trim()) { sent.append(t); return; } const w = h('span', { class: 'w' }, t); w.onclick = () => { if (row.classList.contains('healed')) return; sfx.bad(); w.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 300); }; sent.append(w); }); });
        row.append(sent); return row; });
      el._reveal = () => s.patients.forEach((p, j) => { if (!beds[j].classList.contains('healed')) { const m = p.match(/\[([^|\]]+)\|([^\]]+)\]/); const ws = Array.from(beds[j].querySelectorAll('.w')).find(x => x.textContent === m[1]); ws && ws.click(); } });
      return h('div', { class: 'game3' }, h('div', { class: 'bar' }, diceBtn(), h('span', { class: 'p3', style: 'font-size:24px', html: s.story || '🏥 كل جملة «مريضة» بكلمة خاطئة: اضغطوا الكلمة الخاطئة لعلاجها.' })),
        h('div', { class: 'ward3 gstage' }, h('div', { class: 'beds' }, beds), tro));
    }
  };

  /* افتح الصندوق (احتياطي) */
  T.boxes = {
    render(s) {
      const cols = ['#e11d48', '#2563eb', '#16a34a', '#d97706', '#7c3aed', '#0891b2', '#db2777', '#65a30d'];
      return h('div', { class: 'game3' }, gameBar(s), h('div', { class: 'boxes3 gstage' }, s.boxes.map((b, j) => {
        const bx = h('div', { class: 'box3 rise', style: '--tc:' + cols[j % cols.length] + ';--i:' + j, onclick: () => { if (bx.classList.contains('open')) return; bx.classList.add('open'); sfx.coin(); openBox(b); } },
          h('div', { class: 'cb3' }, h('div', { class: 'lid' }), h('div', { class: 'body' }, toAr(j + 1)), h('div', { class: 'rib' }))); return bx; })));
    }
  };
  function openBox(b) {
    if (b.bonus) { S.confetti(); sfx.win(); return dialog('🎁 مفاجأة!', h('div', { style: 'display:grid;gap:16px;font:700 28px Readex Pro' }, b.bonus, awardRow(b.pts || 5))); }
    const out = h('div');
    const opts = (b.options || []).map((o, j) => h('button', { class: 'opt3 slab', style: '--tc:' + ['#4338ca', '#0e7490', '#a21caf', '#c2410c'][j], onclick: e => { const ok = o.k === b.correct; e.currentTarget.classList.add(ok ? 'right' : 'wrong'); ok ? sfx.ok() : sfx.bad(); rc(out, fb(ok, b.why || '')); S.arabize(out); } }, h('span', { class: 'k' }, K[j]), h('span', null, o.t)));
    dialog('📦 سؤال الصندوق', h('div', { style: 'display:grid;gap:16px;min-width:min(900px,90vw)' }, diceBtn(), h('p', { class: 'h3x', style: 'font-size:clamp(22px,2.4vw,36px)', html: b.q }), h('div', { style: 'display:grid;gap:12px' }, opts), out, awardRow(b.pts || 5)));
  }

  /* النشاط الجماعي الرئيسي: الكتاب المفتوح */
  T.expert = {
    render(s, { L }) {
      const pops = (s.pops || []).map((p, j) => h('span', { class: 'pop', style: `left:${30 + (j * 17) % 50}%;top:24%;animation-delay:${j * .9}s;--dx:${(j % 2 ? 1 : -1) * (60 + j * 20)}px;--rot:${j % 2 ? 12 : -12}deg` }, p.endsWith('.png') || p.endsWith('.jpg') ? h('img', { src: IMG(L, p) }) : p));
      const book = h('div', { class: 'book3' }, h('div', { class: 'bk' }, h('div', { class: 'bkcover' }), h('div', { class: 'pg l' }), h('div', { class: 'pg r' }), h('div', { class: 'pg fl' })), pops, h('div', { class: 'lens' }));
      const parts = s.parts.map((p, j) => { const g = groups()[p.g] || groups()[j]; return rise(h('div', { class: 'part3 g3', style: '--gc:' + g.c }, h('span', { class: 'ge' }, g.e), h('div', null, h('h5', null, g.name + ': ' + p.h), h('p', null, '📖 ص' + toAr(p.page) + ' | تبدأ الفقرة بـ: «' + p.start + '»'))), j); });
      return h('div', { class: 'expert' }, book, h('div', { style: 'display:flex;flex-direction:column;gap:16px;justify-content:center' },
        h('p', { class: 'p3', html: s.lead || 'كل مجموعة «فريق خبراء» لجزء مختلف: ابحثوا في الكتاب بدليل البحث، وأكملوا الجمل من <b>بنك الكلمات</b> في ورقتكم.' }),
        h('div', { class: 'parts3' }, parts),
        h('div', { style: 'display:flex;gap:16px;align-items:center;flex-wrap:wrap' }, tbtn('timer', 'ابدأ المؤقت (' + toAr(Math.round((s.timer || 300) / 60)) + ' دقائق)', () => timerTool(s.timer || 300), '#ef4444'), tbtn('print', 'أوراق المجموعات', () => S.go('#/' + ST.id + '/ws'), '#475569', 'ghost'))));
    }
  };
  T.verify = {
    render(s, { L }) {
      const E = L.slides.find(x => x.id === s.ref) || { parts: [] };
      const cards = E.parts.map((p, j) => { const g = groups()[p.g] || groups()[j]; return rise(h('div', { class: 'flip3', style: '--tc:' + g.c, onclick: e => { e.currentTarget.classList.toggle('open'); sfx.click(); } },
        h('div', { class: 'in' }, h('div', { class: 'fa' }, h('span', { class: 'big' }, g.e), h('h4', null, g.name), h('span', { style: 'font:700 24px Readex Pro' }, p.h), h('span', { class: 'hint' }, '👆 بطاقة التحقق')),
          h('div', { class: 'ba' }, h('h4', null, g.e + ' ' + p.h), p.items.map(t => h('p', { html: '• ' + t.replace(/\{([^}]+)\}/g, '<b>$1</b>') }))))), j); });
      return h('div', { style: 'display:flex;flex-direction:column;gap:16px;height:100%' },
        h('div', { class: 'bar', style: 'display:flex;gap:14px;align-items:center;flex-wrap:wrap' }, diceBtn(), tbtn('user', 'نرد الطالب (المبعوث)', () => diceTool('s'), '#0891b2'), h('span', { class: 'p3', style: 'font-size:23px' }, 'النرد يختار المجموعة ثم المبعوث، يعرض ثم نقلب بطاقة التحقق.'), h('span', { style: 'flex:1' }), awardRow(s.points || 10)),
        h('div', { class: 'ver3', style: 'flex:1;min-height:0' }, cards));
    }
  };

  /* التقييم: ورقة الأسئلة / شريحة الإجابات */
  function paperQ(q, j, withAns, stepN) {
    const blank = a => withAns ? stepAns(h('span', { class: 'an' }, a), stepN) : h('span', null, '…………');
    const box = h('div', { class: 'qq', style: '--tc:' + ['#6366f1', '#0891b2', '#db2777', '#ea580c'][j % 4] }, h('span', { class: 'n' }, toAr(j + 1)), h('div', { html: '<b>' + q.q + '</b>' + (q.marks ? ' <small>(' + toAr(q.marks) + ' درجات)</small>' : '') }));
    if (q.bank) box.append(h('div', { class: 'bk' }, q.bank.map(b => h('span', null, b))));
    if (q.items) q.items.forEach((it, k) => { const line = h('div', null, toAr(k + 1) + ') '); const parts = it.t.split('___'); line.append(parts[0], blank(it.a), parts[1] || ''); box.append(line); });
    if (q.rows) { const tb = h('table', { style: 'width:100%;border-collapse:collapse;font:600 22px Readex Pro;margin-top:6px' }, h('tr', null, h('th', { style: 'text-align:start;padding:4px 8px;border-bottom:2px solid #cbd5e1' }, ''), q.cols.map(c => h('th', { style: 'padding:4px 8px;border-bottom:2px solid #cbd5e1' }, c))),
      q.rows.map(r => h('tr', null, h('td', { style: 'padding:4px 8px' }, r.t), q.cols.map((c, ci) => h('td', { style: 'text-align:center;padding:4px 8px;font-size:26px' }, ci === r.a ? (withAns ? stepAns(h('span', { class: 'an' }, '✓'), stepN) : '◻') : '◻'))))); box.append(tb); }
    if (q.opts) box.append(h('div', { style: 'display:flex;gap:14px;flex-wrap:wrap;margin-top:6px' }, q.opts.map((o, k) => h('span', { style: 'padding:4px 14px;border-radius:999px;border:2px solid ' + (withAns && k === q.a ? '#16a34a' : '#94a3b8') + (withAns && k === q.a ? ';background:#dcfce7' : '') }, o))));
    if (q.why) box.append(h('div', null, withAns ? stepAns(h('span', { class: 'an' }, q.why), stepN) : h('span', { style: 'color:#94a3b8' }, '……………………………………………………')));
    return box;
  }
  const stepAns = (el, n) => n ? step(el, n) : el;
  T.assess = {
    render(s, { L }) {
      const self = s.mode === 'self';
      const paper = h('div', { class: 'paper', 'data-fit': '1' }, h('h4', null, h('span', null, (s.answers ? '✅ الإجابات | ' : '📝 ') + 'تقييم الهدف ' + (s.obj === 2 ? 'الثاني' : 'الأول')), h('span', { style: 'font-size:22px;color:#475569' }, 'الدرجة: ……… / ' + toAr(s.marks))),
        h('div', { style: 'display:grid;gap:14px;align-content:start;' + (s.qs.length >= 4 ? 'grid-template-columns:1fr 1fr' : '') }, s.qs.map((q, j) => paperQ(q, j, s.answers, s.answers ? j + 1 : 0))));
      const side = s.answers ? (self
        ? [h('div', { class: 'g3 tint', style: '--tc:#16a34a;padding:16px 20px;font:700 25px/1.5 Readex Pro' }, '🖊️ صحّح ورقتك بنفسك بالقلم الأخضر، ثم اكتب درجتك من ١٠.'),
          h('div', { class: 'ladder' }, [['١٠', 'بطل العلوم 🏆', '#facc15'], ['٨–٩', 'ممتاز 🌟', '#4ade80'], ['٦–٧', 'جيد جداً 👍', '#38bdf8'], ['أقل من ٦', 'سنتدرب معاً 💪', '#f472b6']].map(([a, b, c]) => h('div', { style: '--tc:' + c }, h('span', null, a), h('span', null, b))))]
        : [h('div', { class: 'steps3' }, [['🔄', 'تبادلوا الأوراق مع الزميل المجاور'], ['👀', 'قارنوا الإجابات بما على الشاشة'], ['✍️', 'اكتب درجة زميلك ووقّع باسمك'], ['🤝', 'أعد الورقة لصاحبها وشجّعه']].map(([e, t], k) => h('div', { class: 's g3' }, h('span', { style: 'font-size:34px' }, e), t)))])
        : [h('div', { class: 'g3 tint', style: '--tc:' + (s.obj === 2 ? PH.g2.c : PH.g1.c) + ';padding:20px;display:flex;flex-direction:column;gap:12px;align-items:center;text-align:center' },
            h('span', { style: 'font:900 80px Alexandria' }, '⏱'), h('b', { style: 'font:900 40px Alexandria' }, fmtMin(s.minutes || 2)), h('span', { class: 'p3', style: 'font-size:24px' }, self ? 'تقييم ذاتي من ١٠' : 'تقييم أقران'), tbtn('timer', 'ابدأ المؤقت', () => timerTool((s.minutes || 2) * 60), '#ef4444')),
          h('div', { class: 'g3', style: 'padding:16px 20px;font:600 23px/1.5 Readex Pro' }, '📄 الورقة مطبوعة في «أوراق العمل». أجب بمفردك وبهدوء.'), tbtn('print', 'أوراق العمل', () => S.go('#/' + ST.id + '/ws'), '#475569', 'ghost')];
      return h('div', { class: 'asq' }, paper, h('div', { class: 'side' }, side));
    }
  };

  /* تحدّي النجوم (ختامي تمايزي) */
  T.stars = {
    render(s) {
      const cols = ['#38bdf8', '#a78bfa', '#f59e0b'];
      return h('div', { style: 'display:flex;flex-direction:column;gap:16px;height:100%' },
        h('p', { class: 'p3', style: 'font-size:25px' }, 'ابدأ بالنجمة الأولى، ثم انتقل لما بعدها. بعد التصحيح لوّن نجومك (المجموع ٦ نجوم). ', tbtn('timer', 'المؤقت ٤ دقائق', () => timerTool(240), '#ef4444')),
        h('div', { class: 'stars3', style: 'flex:1;min-height:0' }, s.levels.map((lv, j) => rise(h('div', { class: 'lv g3 tint', style: '--tc:' + cols[j] }, h('div', { class: 'st' }, '⭐'.repeat(j + 1)), h('h4', null, ['بسيط | الهدف الأول', 'متوسط | الهدف الثاني', 'علّل | فكّر كعالِم'][j]),
          h('p', { html: lv.q }), lv.bank ? h('div', { class: 'bk' }, lv.bank.map(b => h('span', null, b))) : null, step(h('div', { class: 'an', html: '✔ ' + lv.a }), j + 1)), j))));
    }
  };

  /* بطاقة الخروج 3-2-1 + الأصابع */
  T.exit321 = {
    render(s, { L }) {
      const key = 'fing:' + ST.id + ':' + S.curSec(); const data = store.get(key, [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]);
      const fing = h('div', { class: 'fingers g3' }, h('h4', null, '🖐️ قيّم فهمك بأصابعك (١–٥)'), L.meta.objectives.map((o, oi) => h('div', null, h('div', { style: 'font:700 20px Readex Pro;margin-bottom:6px' }, 'الهدف ' + (oi ? 'الثاني' : 'الأول')),
        h('div', { class: 'r' }, [1, 2, 3, 4, 5].map(v => { const b = h('button', { onclick: () => { data[oi][v - 1]++; store.set(key, data); paint(); } }, toAr(v), h('i')); return b; })))));
      const paint = () => fing.querySelectorAll('.r').forEach((r, oi) => r.querySelectorAll('button').forEach((b, v) => { const n = data[oi][v]; b.querySelector('i').textContent = n ? toAr(n) : ''; b.querySelector('i').style.display = n ? '' : 'none'; }));
      paint();
      const c = (n, t, p, tc, j) => rise(h('div', { class: 'c g3 tint', style: '--tc:' + tc }, h('span', { class: 'big' }, toAr(n)), h('b', { style: 'font:900 30px Alexandria' }, t), h('p', { html: p })), j);
      return h('div', { class: 'x321' }, c(3, 'أشياء تعلّمتها', s.three, '#38bdf8', 0), c(2, 'معلومتان أدهشتاني', s.two, '#a78bfa', 1), c(1, 'سؤال ما زال لديّ', s.one, '#f472b6', 2), rise(fing, 3));
    }
  };

  /* المجموعة الفائزة */
  T.winner = {
    render(s, { el }) {
      const sc = S.getScores(), G = groups(); const rank = G.map((g, i) => ({ g, i, p: sc[i] || 0 })).sort((a, b) => b.p - a.p);
      const top = rank[0]; const tie = rank.filter(r => r.p === top.p && top.p > 0);
      const order = [rank[1], rank[0], rank[2]].filter(Boolean), H = [260, 360, 200];
      const pod = h('div', { class: 'podium' }, order.map((r, j) => h('div', { class: 'p' }, h('span', { style: 'font-size:60px' }, r.g.e), h('span', { class: 'nm' }, r.g.name), h('span', { class: 'pt' }, toAr(r.p) + ' نقطة'),
        h('div', { class: 'blk', style: `--gc:${r.g.c};height:${H[j]}px;animation-delay:${j * .25}s` }, toAr([2, 1, 3][j])))));
      const tro = h('div', { class: 'trophy3' }, h('div', { class: 'rays' }), h('span', { html: TROPHY }),
        h('h4', null, top.p > 0 ? (tie.length > 1 ? 'تعادل: ' + tie.map(r => r.g.name).join(' و') : 'الفائز: ' + top.g.e + ' ' + top.g.name) : 'لم تُسجّل نقاط بعد'),
        h('p', { class: 'p3', style: 'color:var(--b)' }, '🏅 لقب الحصة: ' + (s.prize || 'أبطال العلوم')));
      el._after = () => setTimeout(() => { if (top.p > 0 && ST && ST.el === el) { S.confetti(220); sfx.win(); } }, 900);
      return h('div', { class: 'win3' }, tro, pod);
    }
  };

  /* الختام */
  T.closing = {
    render(s, { L }) {
      return h('div', { class: 'ex3', style: '--cols:1.1fr .9fr' },
        h('div', { class: 'pts' }, (s.summary || []).map((t, j) => rise(h('div', { class: 'pt3 g3', style: 'padding:14px 20px' }, h('span', { class: 'orb3 sm' }, toAr(j + 1)), h('p', { style: 'font-size:26px', html: t })), j)),
          h('div', { style: 'display:flex;gap:12px;flex-wrap:wrap;margin-top:8px' }, tbtn('', '🗂️ الملخص البصري', () => S.go('#/' + ST.id + '/summary'), '#0891b2'), tbtn('', '🎮 الواجب ١', () => S.go('#/' + ST.id + '/hw/1'), '#7c3aed'), tbtn('', '🎮 الواجب ٢', () => S.go('#/' + ST.id + '/hw/2'), '#db2777'), tbtn('print', 'أوراق العمل', () => S.go('#/' + ST.id + '/ws'), '#475569'))),
        h('div', { style: 'display:flex;flex-direction:column;gap:18px;justify-content:center;align-items:center;text-align:center' }, s.scene ? h('div', { style: 'height:420px;width:100%;display:grid' }, SCENES[s.scene](s, L)) : s.img ? h('div', { style: 'height:420px;width:100%;display:grid' }, fig(L, s.img, '')) : null,
          h('div', { class: 'h3x', style: 'color:var(--b)' }, s.thanks || 'شكراً لكم… أنتم علماء المستقبل 🌟'), s.next ? h('div', { class: 'g3', style: 'padding:14px 22px;font:700 26px Readex Pro' }, '⏭️ ' + s.next) : null));
    }
  };

  /* ======================= المشاهد المتحركة (SVG/CSS) ======================= */
  const SCENES = {};
  SCENES.flexarm = () => h('div', { html: `<svg class="scene-svg flexarm" viewBox="0 0 640 420"><defs>
      <linearGradient id="bn" x1="0" y1="0" y2="1"><stop offset="0" stop-color="#fff7e0"/><stop offset="1" stop-color="#d9c08a"/></linearGradient>
      <pattern id="mf" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(80)"><rect width="10" height="10" fill="#dc2626"/><rect width="4" height="10" fill="#f87171"/></pattern>
      <pattern id="mf2" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(100)"><rect width="10" height="10" fill="#9f1239"/><rect width="4" height="10" fill="#e11d48"/></pattern>
      <radialGradient id="jt"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#c9b27a"/></radialGradient></defs>
    <rect x="40" y="40" width="40" height="300" rx="14" fill="url(#bn)" opacity=".5"/>
    <rect x="70" y="270" width="270" height="34" rx="17" fill="url(#bn)" stroke="#8a6d2f" stroke-width="3"/>
    <g class="bi"><ellipse cx="220" cy="250" rx="95" ry="34" fill="url(#mf)" stroke="#7f1d1d" stroke-width="3"/></g>
    <g class="tri"><ellipse cx="210" cy="318" rx="100" ry="26" fill="url(#mf2)" stroke="#4c0519" stroke-width="3"/></g>
    <g class="fore"><rect x="330" y="274" width="250" height="28" rx="14" fill="url(#bn)" stroke="#8a6d2f" stroke-width="3"/><circle cx="590" cy="288" r="26" fill="#f4c99b" stroke="#a16207" stroke-width="3"/></g>
    <circle cx="335" cy="288" r="20" fill="url(#jt)" stroke="#8a6d2f" stroke-width="3"/>
    <text x="215" y="200" fill="#fff" font-size="24" font-family="Alexandria" text-anchor="middle">العضلة الأمامية</text>
    <text x="215" y="378" fill="#fecdd3" font-size="24" font-family="Alexandria" text-anchor="middle">العضلة الخلفية</text>
    <text x="335" y="250" fill="#fde68a" font-size="20" font-family="Readex Pro" text-anchor="middle">المفصل</text>
    <text x="320" y="30" fill="#fff" font-size="22" font-family="Readex Pro" text-anchor="middle" opacity=".85">عندما تنقبض إحداهما تنبسط الأخرى (رسم تقريبي)</text></svg>` });
  SCENES.armpair = (s, L) => h('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:12px;height:100%;align-items:stretch' },
    [['arm-up.png', 'ثني الذراع', 'العضلة الأمامية تنقبض وتقصر… والخلفية تنبسط', '#ef4444'], ['arm-out.png', 'مدّ الذراع', 'العضلة الخلفية تنقبض… والأمامية تنبسط', '#38bdf8']].map(([f, t, d, c], j) =>
      h('div', { style: 'display:flex;flex-direction:column;gap:8px;min-height:0;text-align:center' }, h('div', { style: 'flex:1;min-height:0;display:flex;animation:v3pulse2 4s ease-in-out infinite;animation-delay:' + (j * 2) + 's' }, fig(L, f, '', 'still')),
        h('b', { style: 'font:900 28px Alexandria;color:' + c }, t), h('span', { style: 'font:600 21px/1.4 Readex Pro' }, d))));
  SCENES.lever = (s, L) => {
    const kinds = s.levers || [];
    return h('div', { style: 'display:grid;grid-template-columns:repeat(3,1fr);gap:14px;height:100%;align-items:center' }, kinds.map((k, j) => {
      const fx = { 1: 150, 2: 40, 3: 40 }[k.type], lx = { 1: 40, 2: 150, 3: 255 }[k.type], ex = { 1: 255, 2: 255, 3: 150 }[k.type];
      return step(h('div', { style: 'display:flex;flex-direction:column;align-items:center;gap:8px' }, h('div', { html: `<svg viewBox="0 0 300 200" style="width:100%"><defs><linearGradient id="lv${j}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fde68a"/><stop offset="1" stop-color="#b45309"/></linearGradient></defs>
        <g style="transform-origin:${fx}px 120px;animation:v3lev${k.type} 2.6s ease-in-out infinite"><rect x="20" y="110" width="260" height="16" rx="8" fill="url(#lv${j})" stroke="#78350f" stroke-width="2"/>
        <rect x="${lx - 26}" y="70" width="52" height="40" rx="8" fill="#64748b" stroke="#0f172a" stroke-width="2"/><text x="${lx}" y="96" fill="#fff" font-size="15" text-anchor="middle" font-family="Readex Pro">مقاومة</text>
        <path d="M${ex} ${k.type === 1 ? 40 : 190} L${ex} ${k.type === 1 ? 100 : 136}" stroke="#ef4444" stroke-width="8" marker-end="url(#ar${j})"/></g>
        <marker id="ar${j}" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0 0L6 3L0 6z" fill="#ef4444"/></marker>
        <path d="M${fx - 22} 160 L${fx} 126 L${fx + 22} 160z" fill="#22d3ee" stroke="#0e7490" stroke-width="3"/><text x="${fx}" y="182" fill="#a5f3fc" font-size="15" text-anchor="middle" font-family="Readex Pro">ارتكاز</text>
        <text x="${ex}" y="${k.type === 1 ? 30 : 30}" fill="#fca5a5" font-size="15" text-anchor="middle" font-family="Readex Pro">قوة</text></svg>
        <style>@keyframes v3lev1{50%{transform:rotate(-8deg)}}@keyframes v3lev2{50%{transform:rotate(-10deg)}}@keyframes v3lev3{50%{transform:rotate(-14deg)}}</style>` }),
        h('b', { style: 'font:900 30px Alexandria;color:var(--b)' }, k.h), h('span', { style: 'font:600 22px/1.45 Readex Pro;text-align:center' }, k.t), k.img ? h('img', { src: IMG(L, k.img), style: 'height:170px;max-width:100%;object-fit:cover;border-radius:18px;border:3px solid rgba(255,255,255,.7);box-shadow:0 16px 30px -12px #000' }) : null), j + 1);
    }));
  };
  SCENES.impulse = () => h('div', { html: `<svg class="scene-svg" viewBox="0 0 900 420"><defs><radialGradient id="cb" cx=".4" cy=".35"><stop offset="0" stop-color="#fef3c7"/><stop offset=".6" stop-color="#f59e0b"/><stop offset="1" stop-color="#92400e"/></radialGradient><filter id="gl"><feGaussianBlur stdDeviation="5"/></filter></defs>
      <g stroke="#fbbf24" stroke-width="6" fill="none" stroke-linecap="round"><path d="M150 210 L70 140 L40 150 M70 140 L60 100"/><path d="M150 210 L60 250 L30 240 M60 250 L50 290"/><path d="M150 210 L110 320 L90 350"/><path d="M150 210 L120 90 L100 60"/></g>
      <circle cx="160" cy="210" r="58" fill="url(#cb)" stroke="#78350f" stroke-width="4"/><circle cx="160" cy="210" r="18" fill="#7c2d12"/>
      <path d="M215 210 C350 210 420 200 720 210" stroke="#fde68a" stroke-width="16" fill="none" stroke-linecap="round"/>
      ${[260, 340, 420, 500, 580, 660].map(x => `<rect x="${x}" y="196" width="60" height="28" rx="14" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>`).join('')}
      <g stroke="#fbbf24" stroke-width="6" fill="none" stroke-linecap="round"><path d="M720 210 L790 160 M720 210 L800 210 M720 210 L790 262"/></g>
      ${[[796, 158], [806, 210], [796, 264]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="#fbbf24" stroke="#78350f" stroke-width="3"/>`).join('')}
      <path class="pulse-path" d="M60 100 L70 140 L150 210 L720 210 L800 210" stroke="#22d3ee" stroke-width="14" fill="none" filter="url(#gl)" stroke-linecap="round"/>
      <path class="pulse-path" d="M60 100 L70 140 L150 210 L720 210 L800 210" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>
      <g font-family="Alexandria" font-size="24" fill="#fff" text-anchor="middle"><text x="80" y="390">زوائد شجيرية</text><text x="165" y="300">جسم الخلية</text><text x="470" y="170">المحور الأسطواني</text><text x="810" y="320">نهايات عصبية</text></g>
      <text x="450" y="40" fill="#a5f3fc" font-size="24" font-family="Readex Pro" text-anchor="middle">السيال العصبي ينتقل في اتجاه واحد ←</text></svg>` });
  SCENES.reflex = () => h('div', { html: `<svg class="scene-svg" viewBox="0 0 900 460"><defs><filter id="gl2"><feGaussianBlur stdDeviation="5"/></filter><radialGradient id="sc"><stop offset="0" stop-color="#fef9c3"/><stop offset="1" stop-color="#ca8a04"/></radialGradient></defs>
      <ellipse cx="650" cy="200" rx="150" ry="120" fill="#fde68a" stroke="#a16207" stroke-width="4"/><path d="M590 120 Q650 200 590 280 Q650 250 710 280 Q650 200 710 120 Q650 150 590 120z" fill="#d6b25e" stroke="#a16207" stroke-width="3"/>
      <text x="650" y="355" fill="#fde68a" font-size="24" font-family="Alexandria" text-anchor="middle">الحبل الشوكي</text>
      <path d="M90 330 q30 -40 70 -10 q30 30 70 10" fill="#f4c99b" stroke="#a16207" stroke-width="3"/><text x="150" y="390" fill="#fff" font-size="22" font-family="Readex Pro" text-anchor="middle">الجلد (المنبّه: شيء ساخن)</text>
      <path id="sens" d="M150 320 C220 220 420 120 600 170" stroke="#38bdf8" stroke-width="8" fill="none"/><path d="M600 170 C640 190 660 210 690 220" stroke="#a78bfa" stroke-width="8" fill="none"/>
      <path d="M690 220 C560 300 380 380 240 420" stroke="#f87171" stroke-width="8" fill="none"/><ellipse cx="230" cy="425" rx="60" ry="24" fill="#dc2626" stroke="#7f1d1d" stroke-width="3"/>
      <text x="300" y="190" fill="#7dd3fc" font-size="22" font-family="Readex Pro">١ خلية حسية</text><text x="700" y="210" fill="#c4b5fd" font-size="22" font-family="Readex Pro">٢ خلية بينية</text><text x="420" y="410" fill="#fca5a5" font-size="22" font-family="Readex Pro">٣ خلية محركة</text><text x="230" y="460" fill="#fff" font-size="20" font-family="Readex Pro" text-anchor="middle">٤ العضلة تسحب اليد</text>
      <path class="pulse-path" style="stroke-dasharray:70 1600;animation-duration:2.4s" d="M150 320 C220 220 420 120 600 170 C640 190 660 210 690 220 C560 300 380 380 240 420" stroke="#fff" stroke-width="10" fill="none" filter="url(#gl2)" stroke-linecap="round"/>
      <text x="450" y="40" fill="#fde68a" font-size="24" font-family="Readex Pro" text-anchor="middle">الأمر يصدر من الحبل الشوكي دون تدخّل الدماغ</text></svg>` });
  SCENES.bruise = () => h('div', { style: 'display:grid;grid-template-columns:repeat(4,1fr);gap:16px;height:100%;align-items:center' }, [
    ['#e11d48', 'سحق الأوعية', 'تتحطم أوعية دموية صغيرة تحت الجلد'], ['#7c3aed', 'أزرق وأرجواني', 'يتحطم الهيموجلوبين إلى صبغات ملونة'], ['#ca8a04', 'أصفر', 'تتكسر الصبغات الحمراء أكثر'], ['#f4c99b', 'يختفي الكدم', 'تعود الصبغة إلى مجرى الدم']
  ].map(([c, t, d], j) => rise(h('div', { style: 'display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center' },
    h('div', { style: `width:170px;height:170px;border-radius:50%;background:radial-gradient(circle at 50% 50%,${c} 0,${c} 30%,#f4c99b 72%);box-shadow:inset 0 -10px 20px rgba(0,0,0,.25),0 20px 30px -10px #000;animation:v3bob2 ${4 + j}s ease-in-out infinite` }),
    h('b', { style: 'font:900 28px Alexandria' }, toAr(j + 1) + ') ' + t), h('span', { style: 'font:600 22px/1.45 Readex Pro' }, d)), j)));
  SCENES.thermo = () => h('div', { html: `<svg class="scene-svg" viewBox="0 0 800 420"><defs><linearGradient id="sk" x1="0" y1="0" y2="1"><stop offset="0" stop-color="#fbcfe8"/><stop offset=".35" stop-color="#f9a8d4"/><stop offset=".36" stop-color="#fda4af"/><stop offset=".8" stop-color="#fb7185"/><stop offset=".81" stop-color="#fde68a"/><stop offset="1" stop-color="#facc15"/></linearGradient></defs>
      <rect x="40" y="120" width="720" height="280" rx="20" fill="url(#sk)"/>
      <path d="M60 300 C200 260 300 330 420 290 S640 270 740 300" stroke="#dc2626" stroke-width="16" fill="none" style="animation:v3vas 3s ease-in-out infinite"/><style>@keyframes v3vas{50%{stroke-width:30}}@keyframes v3drop{0%{transform:translateY(0);opacity:1}70%{opacity:1}100%{transform:translateY(-120px);opacity:0}}</style>
      ${[180, 400, 620].map((x, i) => `<path d="M${x} 330 q-14 -40 0 -60 q14 -30 0 -150" stroke="#7dd3fc" stroke-width="7" fill="none"/><g style="animation:v3drop 2.4s ${i * .6}s ease-in infinite"><path d="M${x} 110 q-14 22 0 30 q14 -8 0 -30z" fill="#7dd3fc"/></g>`).join('')}
      <text x="400" y="40" fill="#fff" font-size="26" font-family="Alexandria" text-anchor="middle">تتسع الأوعية + يُفرز العرق ويتبخر ⇐ يبرد الجسم</text>
      <text x="120" y="160" fill="#831843" font-size="20" font-family="Readex Pro">البشرة</text><text x="120" y="250" fill="#881337" font-size="20" font-family="Readex Pro">الأدمة</text><text x="120" y="385" fill="#713f12" font-size="20" font-family="Readex Pro">الطبقة الدهنية</text></svg>` });
  SCENES.joint = kind => {
    if (kind === 'hinge') return h('div', { class: 'j3d hinge' }, h('div', { class: 'slabA' }), h('div', { class: 'slabB' }));
    if (kind === 'glide') return h('div', { class: 'j3d glide' }, h('div', { class: 'slabA' }), h('div', { class: 'slabB' }));
    if (kind === 'ball') return h('div', { class: 'j3d ball' }, h('div', { class: 'rod' }), h('div', { class: 'sph' }), h('div', { class: 'socket' }));
    if (kind === 'pivot') return h('div', { class: 'j3d pivot' }, h('div', { class: 'base' }), h('div', { class: 'post' }), h('div', { class: 'arrow', style: 'inset:auto;left:40px;top:10px;width:90px;height:90px' }));
    return h('div', { class: 'j3d fixed' }, h('div', { class: 'plate' }));
  };

  /* ======================= الأدوات ======================= */
  function dialog(title, body, cls = '') {
    const ov = h('div', { class: 'ov3', onclick: e => { if (e.target === ov) ov.remove(); } });
    ov.append(h('div', { class: 'dlg3 ' + cls }, h('button', { class: 'x', onclick: () => ov.remove() }, '✕'), h('h3', null, title), body));
    S.arabize(ov); layer().append(ov); return ov;
  }

  /* النرد ثلاثي الأبعاد */
  const ROT = [[0, 0], [0, -90], [0, -180], [0, 90], [-90, 0], [90, 0]];
  const FACE = ['rotateY(0deg)', 'rotateY(90deg)', 'rotateY(180deg)', 'rotateY(-90deg)', 'rotateX(90deg)', 'rotateX(-90deg)'];
  const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  function diceTool(mode) {
    const G = groups(); const isG = mode !== 's';
    const cube = h('div', { class: 'cb3' }); const box = h('div', { class: 'dice3' }, cube);
    const faces = Array.from({ length: 6 }, (_, f) => {
      if (isG) { const g = G[f] || { c: '#64748b', e: '?', name: '' }; return h('div', { class: 'f', style: '--gc:' + g.c }, h('span', { class: 'e' }, g.e), h('small', null, g.name)); }
      const p = h('div', { class: 'pips' }); for (let k = 0; k < 9; k++) p.append(PIPS[f + 1].includes(k) ? h('i') : h('span')); return h('div', { class: 'f white' }, p);
    });
    cube.append(...faces);
    const res = h('div', { class: 'dice3res' }, isG ? 'اضغط «ارمِ النرد»' : 'اضغط «ارمِ النرد»');
    const ukey = 'dused3:' + S.curSec();
    const hist = h('div', { class: 'dice3hist' });
    const paintHist = () => { const used = store.sget(ukey, []); rc(hist, G.map((g, gi) => h('span', { class: used.includes(gi) ? 'used' : '', style: '--gc:' + g.c, title: g.name }, g.e))); };
    let spins = 0, rolling = false; const extra = h('div', { style: 'min-height:60px' });
    const place = () => { const d = box.offsetWidth / 2; faces.forEach((f, k) => f.style.transform = FACE[k] + ` translateZ(${d}px)`); };
    const roll = () => {
      if (rolling) return; rolling = true; rc(extra); let r;
      if (isG) { let used = store.sget(ukey, []); let pool = G.map((_, i) => i).filter(i => !used.includes(i)); if (!pool.length) { used = []; pool = G.map((_, i) => i); } r = pool[Math.random() * pool.length | 0]; used.push(r); store.sset(ukey, used); }
      else r = Math.random() * 6 | 0;
      spins++; const [rx, ry] = ROT[r];
      cube.style.transform = `rotateX(${rx + 720 * spins + 360 * (spins % 2)}deg) rotateY(${ry + 1080 * spins}deg)`;
      let t = 0; const tk = setInterval(() => { sfx.tick(); if (++t > 14) clearInterval(tk); }, 120);
      setTimeout(() => { rolling = false; sfx.win();
        if (isG) { const g = G[r]; res.innerHTML = ''; res.append(h('span', { style: 'color:' + g.c }, g.e + ' ' + g.name)); rc(extra, h('div', { style: 'display:flex;gap:10px;justify-content:center;flex-wrap:wrap' }, [1, 2, 3, 5].map(p => h('button', { class: 'tbtn', style: '--tc:' + g.c, onclick: () => giveTo(r, p) }, '+' + toAr(p))))); paintHist(); }
        else res.textContent = 'الطالب رقم ' + toAr(r + 1) + ' في المجموعة';
        S.arabize(res); S.arabize(extra); }, 2300);
    };
    const body = h('div', { class: 'dice3wrap' }, box, res, extra, h('div', { style: 'display:flex;gap:12px;flex-wrap:wrap;justify-content:center' }, tbtn('dice', 'ارمِ النرد', roll, '#f59e0b'), isG ? tbtn('reset', 'إعادة كل المجموعات', () => { store.sset(ukey, []); paintHist(); }, '#475569', 'ghost') : null), isG ? hist : null);
    dialog(isG ? '🎲 نرد المجموعات (لا يكرر مجموعة حتى تجيب الجميع)' : '🎲 نرد الطالب (١–٦)', body);
    requestAnimationFrame(() => { place(); cube.style.transform = 'rotateX(-20deg) rotateY(30deg)'; }); paintHist();
  }

  /* المؤقت العائم */
  function timerTool(sec) {
    if (W.WOWT) { D.querySelectorAll('.timer3').forEach(t => t.remove()); return W.WOWT.open(sec, { layer: layer(), scene: ST && ST.L.meta.scene }); }
    D.querySelectorAll('.timer3').forEach(t => t.remove());
    let total = sec || 120, left = total, run = false, iv = null;
    const C = 2 * Math.PI * 66;
    const ring = `<svg viewBox="0 0 150 150"><circle cx="75" cy="75" r="66" stroke="rgba(255,255,255,.15)" stroke-width="12" fill="none"/><circle class="rg" cx="75" cy="75" r="66" stroke="#facc15" stroke-width="12" fill="none" stroke-linecap="round" transform="rotate(-90 75 75)" stroke-dasharray="${C}" stroke-dashoffset="0"/></svg>`;
    const t = h('div', { class: 't' }); const w = h('div', { class: 'timer3', html: ring }); w.append(t);
    const paint = () => { const m = Math.floor(left / 60), s2 = left % 60; t.textContent = toAr(m) + ':' + toAr(String(s2).padStart(2, '0')); const rg = w.querySelector('.rg'); rg.setAttribute('stroke-dashoffset', C * (1 - left / total)); rg.setAttribute('stroke', left <= 10 ? '#ef4444' : left <= total / 3 ? '#fb923c' : '#facc15'); };
    const tick = () => { if (left <= 0) { stop(); w.classList.add('end'); sfx.end(); return; } left--; if (left <= 5 && left > 0) sfx.tick(); paint(); };
    const start = () => { if (run) return; run = true; w.classList.remove('end'); iv = setInterval(tick, 1000); };
    const stop = () => { run = false; clearInterval(iv); };
    const set = s2 => { stop(); total = left = s2; paint(); };
    w.append(h('div', { class: 'rowb' }, h('button', { onclick: () => run ? stop() : start() }, '▶ / ❚❚'), h('button', { onclick: () => set(total) }, '↺'), h('button', { onclick: () => { left += 30; total = Math.max(total, left); paint(); } }, '+٣٠ث'), h('button', { onclick: () => { stop(); w.remove(); } }, '✕')),
      h('div', { class: 'rowb' }, [1, 2, 3, 4, 5].map(m => h('button', { onclick: () => set(m * 60) }, toAr(m) + 'د'))));
    // سحب المؤقت
    let dx, dy; w.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; dx = e.clientX - w.offsetLeft; dy = e.clientY - w.offsetTop; w.setPointerCapture(e.pointerId); const mv = ev => { w.style.left = (ev.clientX - dx) + 'px'; w.style.top = (ev.clientY - dy) + 'px'; }; w.addEventListener('pointermove', mv); w.addEventListener('pointerup', () => w.removeEventListener('pointermove', mv), { once: true }); });
    paint(); layer().append(w); if (sec) start();
  }

  /* الخريطة */
  function showMap() {
    const L = ST.L;
    const cols = phases(L).map(p => h('div', { class: 'ph', style: '--pc:' + PH[p.s].c }, h('h4', null, PH[p.s].n + ' | ' + fmtMin(p.min)),
      L.slides.map((s, i) => s.section === p.s ? h('button', { class: i === ST.idx ? 'cur' : '', onclick: () => { closeAll(); show(i); } }, h('b', null, toAr(i + 1)), h('span', { html: strip(s.title || KICK[s.type] || '') }), h('span', { class: 'tm' }, +s.time ? fmtMin(+s.time) : '')) : null)));
    const sec = S.secSelect(() => ST.paintScores());
    dialog('🗺️ خريطة الدرس', h('div', null, h('div', { style: 'display:flex;gap:12px;align-items:center;margin-bottom:16px;flex-wrap:wrap;font:700 18px Readex Pro' }, 'الشعبة:', sec,
      tbtn('', '🗂️ الملخص البصري', () => S.go('#/' + ST.id + '/summary'), '#0891b2'), tbtn('', '🎮 الواجب ١', () => S.go('#/' + ST.id + '/hw/1'), '#7c3aed'), tbtn('', '🎮 الواجب ٢', () => S.go('#/' + ST.id + '/hw/2'), '#db2777'), tbtn('print', 'أوراق العمل', () => S.go('#/' + ST.id + '/ws'), '#475569')),
      h('div', { class: 'map3' }, cols)), 'wide');
  }

  /* لوحة النقاط */
  function scorePanel() {
    const G = groups(); const grid = h('div', { class: 'sc3grid' });
    const paint = () => { const sc = S.getScores(); rc(grid, G.map((g, gi) => h('div', { class: 'g', style: '--gc:' + g.c }, h('span', { style: 'font-size:40px' }, g.e), h('span', { class: 'nm' }, g.name), h('b', null, toAr(sc[gi] || 0)),
      h('div', { class: 'r' }, [-1, 1, 3, 5].map(p => h('button', { onclick: () => { p > 0 ? giveTo(gi, p) : S.award(gi, p); paint(); } }, (p > 0 ? '+' : '') + toAr(p))))))); };
    paint();
    dialog('🏆 لوحة نقاط المجموعات — ' + S.curSec(), h('div', { style: 'display:grid;gap:16px' }, grid, h('div', { style: 'display:flex;gap:12px;align-items:center;font:700 18px Readex Pro' }, 'الشعبة:', S.secSelect(paint),
      tbtn('reset', 'تصفير النقاط', () => S.ask('تصفير نقاط الشعبة ' + S.curSec() + '؟', () => { store.set('scores:' + S.curSec(), G.map(() => 0)); D.dispatchEvent(new Event('scores')); paint(); }), '#dc2626', 'ghost'))));
  }

  /* ملاحظات المعلم */
  function notesTool(refresh) {
    const old = D.querySelector('.notes3'); if (old && !refresh) { old.remove(); return; } if (old) old.remove();
    const s = ST.L.slides[ST.idx], n = s.notes || {};
    const sec = (t, v) => v ? [h('h5', null, t), Array.isArray(v) ? h('ul', { style: 'margin:0;padding-inline-start:22px' }, v.map(x => h('li', { html: x }))) : h('p', { html: v })] : null;
    const box = h('div', { class: 'notes3' }, h('button', { class: 'x', onclick: () => box.remove() }, '✕'), h('h3', null, '📝 ملاحظات المعلم | الشريحة ' + toAr(ST.idx + 1)),
      h('div', { style: 'font:700 18px Readex Pro;opacity:.8' }, (s.title ? strip(s.title) : KICK[s.type]) + (s.time ? ' | ⏱ ' + fmtMin(+s.time) : '')),
      sec('🗣️ ماذا أقول', n.say), sec('🧭 ماذا أفعل', n.do), sec('❓ أسئلة سابرة', n.probe), sec('✅ الإجابات المتوقعة', n.expect), sec('⚠️ أخطاء شائعة', n.mistakes), sec('📖 صفحات الكتاب', n.pages), sec('💡 إثراء', n.extra),
      !s.notes ? h('p', null, 'لا توجد ملاحظات لهذه الشريحة.') : null);
    S.arabize(box); layer().append(box);
  }

  /* الاستراتيجيات */
  function alPanel(focus) {
    const L = ST.L, A = L.strategies || [], cats = S.COM().alCategories || [], cols = S.COM().alColors || [];
    const tbl = h('table', { class: 'altable' }, h('tr', null, h('th', null, 'الفئة'), h('th', null, 'العدد'), h('th', null, 'الاستراتيجيات')),
      cats.map((c, ci) => { const xs = A.filter(a => a.cat === ci + 1); return h('tr', null, h('td', { style: 'color:' + cols[ci] + ';font-weight:800' }, c), h('td', null, toAr(xs.length) + (xs.length >= 3 ? ' ✔' : ' ✘')), h('td', null, xs.map(x => x.name).join('، '))); }),
      h('tr', null, h('th', null, 'المجموع'), h('th', null, toAr(A.length)), h('th', null, A.length >= 21 ? 'مكتمل (٢١ فأكثر)' : 'ناقص')));
    const cards = A.map(a => { const si = L.slides.findIndex(s => s.id === a.slide); return h('div', { class: 'ac', id: 'ac-' + a.id, style: '--alc:' + cols[a.cat - 1] },
      h('h4', null, a.name, h('span', { class: 'al3', style: '--alc:' + cols[a.cat - 1] }, cats[a.cat - 1]), si >= 0 ? h('button', { class: 'tbtn ghost', style: 'font-size:16px;padding:4px 12px', onclick: () => { closeAll(); show(si); } }, 'الشريحة ' + toAr(si + 1)) : null),
      h('dl', null, [['الهدف التعليمي', a.goal], ['المفهوم العلمي', a.concept], ['خطوات التنفيذ', (a.steps || []).map((x, j) => toAr(j + 1) + ') ' + x).join('<br>')], ['دور المعلم', a.teacher], ['دور الطالب', a.student], ['الأدوات', a.tools], ['الزمن', a.time], ['السؤال/المهمة', a.task], ['المخرج المتوقع', a.output], ['التحقق من التعلم', a.check], ['رقم الشريحة', si >= 0 ? toAr(si + 1) : '—']]
        .map(([k, v]) => v ? [h('dt', null, k), h('dd', { style: 'margin:0', html: v })] : null))); });
    const ov = dialog('💡 استراتيجيات التعلم النشط وبطاقات التنفيذ', h('div', { class: 'alcards3' }, tbl, cards), 'wide');
    if (focus) setTimeout(() => { const c = ov.querySelector('#ac-' + focus); c && (c.scrollIntoView({ block: 'start' }), c.style.outline = '3px solid var(--gold)'); }, 60);
  }

  /* القلم */
  let pen = null;
  function removePen() { if (pen) { pen.cv.remove(); pen.bar.remove(); pen = null; } }
  function togglePen() {
    if (pen) return removePen();
    const cv = h('canvas', { class: 'pen3', width: innerWidth, height: innerHeight }); const c = cv.getContext('2d'); let col = '#facc15', dn = false;
    c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 6;
    cv.addEventListener('pointerdown', e => { dn = true; c.strokeStyle = col; c.beginPath(); c.moveTo(e.clientX, e.clientY); });
    cv.addEventListener('pointermove', e => { if (!dn) return; c.lineTo(e.clientX, e.clientY); c.stroke(); });
    cv.addEventListener('pointerup', () => dn = false);
    const bar = h('div', { class: 'penbar3' }, ['#facc15', '#ef4444', '#22d3ee', '#4ade80', '#ffffff'].map(x => h('button', { style: 'background:' + x, onclick: () => col = x })), h('button', { style: 'background:#334155;color:#fff', onclick: () => c.clearRect(0, 0, cv.width, cv.height) }, '🧽'), h('button', { style: 'background:#334155;color:#fff', onclick: removePen }, '✕'));
    layer().append(cv, bar); pen = { cv, bar };
  }

  /* ======================= أوراق العمل (A4) ======================= */
  V3.worksheets = function (L) {
    init(); V3.normStrat(L);
    const c = S.CUR(), info = S.lessonInfo(L.meta.id) || {};
    const E = L.slides.find(s => s.type === 'expert'), A1 = L.slides.find(s => s.type === 'assess' && s.obj === 1 && !s.answers), A2 = L.slides.find(s => s.type === 'assess' && s.obj === 2 && !s.answers), ST2 = L.slides.find(s => s.type === 'stars'), X = L.slides.find(s => s.type === 'exit321');
    const th = L.meta.theme || {};
    const hdr = (title, tc, small) => h('div', { class: 'wsh', style: '--tc:' + tc }, h('img', { src: IMG(L, L.meta.wsImg || 'skin-block.png') }), h('div', null, h('b', null, title), h('span', null, L.meta.title + ' | ' + c.grade + ' | ' + c.teacher)),
      h('div', { class: 'wwho' }, h('span', null, 'الاسم: ……………………………'), h('span', null, 'الشعبة: ……'), small ? null : h('span', null, 'الدرجة: ……')));
    const pages = [];
    if (E) for (let k = 0; k < E.parts.length; k += 2) pages.push(h('div', { class: 'wsp' }, E.parts.slice(k, k + 2).map((p, j) => { const g = groups()[p.g] || groups()[k + j]; return h('div', { class: 'half' + (j ? '' : ' cut') },
      hdr('ورقة فريق الخبراء: ' + g.e + ' ' + g.name, g.c, true), h('div', { class: 'guide' }, '🔎 دليل البحث: الكتاب صفحة ' + toAr(p.page) + ' | الفقرة التي تبدأ بـ: «' + p.start + '»'),
      h('div', { class: 'bk' }, '🏦 بنك الكلمات: ', S.shuffle(p.items.map(t => (t.match(/\{([^}]+)\}/) || [])[1]).filter(Boolean).concat(p.extra || [])).map(w => h('span', null, w))),
      p.items.map((t, n) => h('div', { class: 'ln' }, h('i', null, toAr(n + 1)), h('span', { html: t.replace(/\{([^}]+)\}/g, '<u>……………………</u>') })))); })));
    const assessBlock = (A, half) => h('div', { class: half ? 'half' : '' }, hdr('تقييم الهدف ' + (A.obj === 2 ? 'الثاني (تقييم ذاتي من ١٠)' : 'الأول (تقييم أقران)'), A.obj === 2 ? '#7c3aed' : '#0891b2'),
      h('div', { class: 'qs' }, A.qs.map((q, j) => paperQ(q, j, false, 0))), A.obj === 1 ? h('div', { class: 'sign' }, 'درجة الزميل: …… / ' + toAr(A.marks) + '   توقيع المصحّح: ……………') : h('div', { class: 'sign' }, 'درجتي: …… / ١٠   (١٠ بطل | ٨–٩ ممتاز | ٦–٧ جيد جداً)'));
    if (A1) pages.push(h('div', { class: 'wsp' }, assessBlock(A1, true), h('div', { class: 'cutline' }, '✂ - - - - - - - - - - - - - - - - - - - - - - - - - - - -'), assessBlock(A1, true)));
    if (A2) pages.push(h('div', { class: 'wsp' }, assessBlock(A2, false)));
    if (ST2) pages.push(h('div', { class: 'wsp' }, hdr('تحدّي النجوم ⭐ (لوّن نجومك بعد التصحيح)', '#f59e0b'), ST2.levels.map((lv, j) => h('div', { class: 'qq star', style: '--tc:' + ['#0ea5e9', '#8b5cf6', '#f59e0b'][j] },
      h('div', { class: 'stt' }, '☆'.repeat(j + 1) + '  ' + ['بسيط', 'متوسط', 'علّل'][j]), h('div', { html: '<b>' + lv.q + '</b>' }), lv.bank ? h('div', { class: 'bk' }, '🏦 ', lv.bank.map(b => h('span', null, b))) : null, h('div', { class: 'lines' }, '…………………………………………………………………………………………………………', h('br'), '…………………………………………………………………………………………………………')))));
    if (X) { const card = () => h('div', { class: 'half' }, hdr('بطاقة الخروج ٣-٢-١', '#db2777', true), [['٣', 'أشياء تعلّمتها', X.three], ['٢', 'معلومتان أدهشتاني', X.two], ['١', 'سؤال ما زال لديّ', X.one]].map(([n, t, p]) => h('div', { class: 'ln x' }, h('i', null, n), h('div', null, h('b', null, t + ': '), h('small', { html: p }), h('div', { class: 'lines' }, '…………………………………………………………………………………')))),
      h('div', { class: 'sign' }, 'قيّم فهمك: الهدف الأول ①②③④⑤   الهدف الثاني ①②③④⑤'));
      pages.push(h('div', { class: 'wsp' }, card(), h('div', { class: 'cutline' }, '✂ - - - - - - - - - - - - - - - - - - - - - - - - - - - -'), card())); }
    const bar = h('div', { class: 'wsbar' }, h('button', { onclick: () => S.go('#/' + L.meta.id + '/1') }, '⬅ العودة للعرض'), h('b', null, 'أوراق العمل | ' + L.meta.title + ' (' + toAr(pages.length) + ' صفحات A4)'), h('button', { onclick: () => { try { W.print(); } catch (e) { S.toast('الطباعة غير متاحة هنا؛ استخدم نسخة الملف المضغوط'); } } }, '🖨️ طباعة'));
    const wrap = h('div', { class: 'wswrap' }, bar, pages);
    S.arabize(wrap); rc(S.app, wrap); D.title = 'أوراق العمل — ' + L.meta.title;
  };
  V3.T = T; V3.SC = SCENES; V3.KICK = KICK; V3.PH = PH;
  V3.U = { fig, awardRow, giveTo, diceBtn, tbtn, fb, dragify, dropzone, gameBar, winFx, step, rise, IMG, K, ic, timerTool, diceTool, dialog, strip, fmtMin,
    st: () => ST, S: () => S, onStop: f => ST && ST.timers.push(f), local: (el, root) => { const r = el.getBoundingClientRect(), c = root.getBoundingClientRect(), k = ST ? ST.k : 1; return { x: (r.left - c.left + r.width / 2) / k, y: (r.top - c.top + r.height / 2) / k, w: r.width / k, h: r.height / k }; } };
})();
