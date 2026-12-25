/* ==========================================================
   engine.js — محرك عام لعرض الدروس (لا يحتوي أي محتوى علمي)
   يقرأ: CURRICULUM, COMMON, STUDENTS, LESSONS[id]
   ========================================================== */
(function () {
  'use strict';
  const W = window, D = document;
  W.LESSONS = W.LESSONS || {};
  const CUR = () => W.CURRICULUM, COM = () => W.COMMON || {}, STU = () => W.STUDENTS || {};

  /* ---------------- أدوات عامة ---------------- */
  const AR = '٠١٢٣٤٥٦٧٨٩';
  const toAr = x => String(x).replace(/\d/g, d => AR[d]);
  const rc = (el, ...k) => el.replaceChildren(...k.flat(9).filter(x => x != null && x !== false));
  const $ = (s, r = D) => r.querySelector(s);
  const $$ = (s, r = D) => Array.from(r.querySelectorAll(s));
  function h(tag, a, ...kids) {
    const el = D.createElement(tag);
    if (a) for (const k in a) {
      const v = a[k]; if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'style') el.style.cssText = v;
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    kids.flat(9).forEach(c => { if (c == null || c === false) return; el.append(c.nodeType ? c : D.createTextNode(String(c))); });
    return el;
  }
  const store = {
    get(k, d) { try { const v = localStorage.getItem('sci2:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('sci2:' + k, JSON.stringify(v)); return true; } catch (e) { try { W.dispatchEvent(new CustomEvent('sci-storage-full', { detail: k })); } catch (x) { } return false; } },
    sget(k, d) { try { const v = sessionStorage.getItem('sci2:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    sset(k, v) { try { sessionStorage.setItem('sci2:' + k, JSON.stringify(v)); } catch (e) { } }
  };
  /* تحويل الأرقام داخل النصوص فقط (لا يمس SVG أو حقول الإدخال أو النص اللاتيني) */
  function arabize(root) {
    const tw = D.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        const p = n.parentElement; if (!p) return 2;
        if (p.closest('svg,script,style,textarea,input,.ltr,code')) return 2;
        return /\d/.test(n.nodeValue) ? 1 : 2;
      }
    });
    const list = []; while (tw.nextNode()) list.push(tw.currentNode);
    list.forEach(n => n.nodeValue = toAr(n.nodeValue));
  }
  const norm = s => String(s || '').trim().replace(/[ً-ْـ]/g, '').replace(/[إأآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
    .replace(/[٠-٩]/g, d => AR.indexOf(d)).replace(/\s+/g, ' ').toLowerCase();
  const shuffle = (a, seed) => { const r = a.slice(); let s = seed || Math.random() * 1e9; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1));[r[i], r[j]] = [r[j], r[i]]; } return r; };
  const hash = s => { let x = 2166136261; for (const c of s) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619); } return (x >>> 0).toString(36).toUpperCase().slice(0, 6).padStart(6, '7'); };

  /* ---------------- أيقونات الواجهة ---------------- */
  const P = {
    next: '<path d="M15 5l-7 7 7 7"/>', prev: '<path d="M9 5l7 7-7 7"/>', home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
    fs: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', pen: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
    snd: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11"/>', mute: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/>',
    timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>', wheel: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4"/>',
    dice: '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8" cy="8" r="1.3" fill="currentColor"/><circle cx="16" cy="16" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/>',
    map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>', trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0z"/><path d="M7 6H4a3 3 0 003 4M17 6h3a3 3 0 01-3 4"/>',
    exp: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 17v3h16v-3"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 00-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0012 3z"/>',
    moon: '<path d="M20 14A8 8 0 1110 4a6.5 6.5 0 0010 10z"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', back: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>', print: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>', star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    sum: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="5" rx="2"/><rect x="13" y="10" width="8" height="11" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/>',
    game: '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v4M5 13h4"/><circle cx="16" cy="12" r="1.2" fill="currentColor"/><circle cx="18" cy="14.5" r="1.2" fill="currentColor"/>',
    play: '<path d="M7 4l13 8-13 8z"/>', pause: '<path d="M8 5v14M16 5v14"/>', reset: '<path d="M4 4v6h6"/><path d="M4.5 15a8 8 0 102-8.5L4 10"/>', hint: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 015 .5c0 2-2.5 2-2.5 4M12 17h.01"/>',
    all: '<path d="M4 6h16M4 12h16M4 18h10"/>', review: '<path d="M4 4h12l4 4v12H4z"/><path d="M8 12l3 3 5-6"/>'
  };
  const ic = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${P[n] || ''}</svg>`;
  const btn = (icon, label, on, cls = '', title) => h('button', { class: 'btn ' + cls, onclick: on, title: title || label, 'aria-label': title || label, html: (icon ? ic(icon) : '') + (label ? `<span class="lb">${label}</span>` : '') });

  /* الشخصية العلمية المرافقة (رسم متجه حديث) */
  const MASCOT = `<svg viewBox="0 0 64 64"><defs><linearGradient id="mg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7cf3ff"/><stop offset="1" stop-color="#4f46e5"/></linearGradient><radialGradient id="mg2" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#9ff"/><stop offset="1" stop-color="#0b1b3a"/></radialGradient></defs>
  <ellipse cx="32" cy="34" rx="25" ry="9" fill="none" stroke="#ffc83d" stroke-width="2.5" transform="rotate(-18 32 34)"/>
  <rect x="14" y="16" width="36" height="34" rx="14" fill="url(#mg1)" stroke="#16131f" stroke-width="3"/>
  <rect x="19" y="24" width="26" height="14" rx="7" fill="url(#mg2)" stroke="#16131f" stroke-width="2.5"/>
  <circle cx="27" cy="31" r="2.6" fill="#7cf3ff"/><circle cx="37" cy="31" r="2.6" fill="#7cf3ff"/><path d="M28 43q4 3 8 0" stroke="#16131f" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <path d="M32 16V9" stroke="#16131f" stroke-width="3"/><circle cx="32" cy="7" r="4" fill="#ffc83d" stroke="#16131f" stroke-width="2.5"/>
  <circle cx="55" cy="27" r="3.2" fill="#ff4d8d" stroke="#16131f" stroke-width="2"/></svg>`;
  const MEDAL = (c1 = '#ffd54a', c2 = '#f59e0b') => `<svg viewBox="0 0 200 200"><defs><radialGradient id="md" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fff8d6"/><stop offset=".35" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs>
  <path d="M70 10h25l15 60H85zM130 10h-25L90 70h25z" fill="#5b5bf7" stroke="#16131f" stroke-width="5"/><circle cx="100" cy="122" r="62" fill="url(#md)" stroke="#16131f" stroke-width="6"/>
  <circle cx="100" cy="122" r="44" fill="none" stroke="#16131f" stroke-width="3" stroke-dasharray="5 6" opacity=".5"/>
  <path d="M100 92l10 20 22 3-16 15 4 22-20-11-20 11 4-22-16-15 22-3z" fill="#fff" stroke="#16131f" stroke-width="4" stroke-linejoin="round"/></svg>`;

  /* ---------------- الأصوات (Web Audio) ---------------- */
  let AC = null, soundOn = store.get('sound', true);
  function tone(f, d = .12, type = 'sine', vol = .18, delay = 0) {
    if (!soundOn) return;
    try {
      AC = AC || new (W.AudioContext || W.webkitAudioContext)();
      if (AC.state === 'suspended') AC.resume();
      const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
      o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + .02);
    } catch (e) { }
  }
  const sfx = {
    click() { tone(660, .06, 'triangle', .12); }, tick() { tone(1200, .04, 'square', .06); },
    ok() { tone(660, .1, 'triangle'); tone(880, .12, 'triangle', .18, .1); tone(1320, .18, 'triangle', .16, .2); },
    bad() { tone(220, .22, 'sawtooth', .12); tone(160, .3, 'sawtooth', .1, .12); },
    end() { [0, .25, .5].forEach(d => tone(880, .2, 'square', .14, d)); tone(440, .6, 'square', .14, .75); },
    win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, .18, 'triangle', .16, i * .09)); },
    coin() { tone(988, .07, 'square', .1); tone(1319, .2, 'square', .1, .07); },
    pop() { tone(1500, .04, 'square', .1); tone(420, .09, 'triangle', .12, .03); },
    whoosh() { [260, 420, 680, 1000, 1500].forEach((f, i) => tone(f, .07, 'sine', .07, i * .035)); },
    boing() { tone(200, .14, 'sine', .2); tone(130, .22, 'sine', .16, .1); },
    unlock() { tone(1046, .06, 'square', .1); tone(1568, .14, 'triangle', .14, .06); },
    drum() { for (let i = 0; i < 12; i++) tone(90 + (i % 2) * 10, .05, 'square', .08, i * .06); }
  };

  /* ---------------- قصاصات الاحتفال ---------------- */
  function confetti(n = 170) {
    const cv = h('canvas', { class: 'confetti' }); D.body.append(cv);
    const c = cv.getContext('2d'); cv.width = innerWidth; cv.height = innerHeight;
    const cols = ['#ffc83d', '#ff4d8d', '#5b5bf7', '#22d3ee', '#1fbf75', '#ff7a18'];
    const ps = Array.from({ length: n }, () => ({ x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .45, vx: (Math.random() - .5) * 18, vy: -Math.random() * 18 - 6, r: Math.random() * 7 + 4, c: cols[Math.random() * cols.length | 0], a: Math.random() * 6, va: (Math.random() - .5) * .4 }));
    let f = 0; (function loop() {
      c.clearRect(0, 0, cv.width, cv.height);
      ps.forEach(p => { p.vy += .5; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va; c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = p.c; c.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); c.restore(); });
      if (++f < 150) requestAnimationFrame(loop); else cv.remove();
    })();
  }
  function toast(msg, cls = '') { const t = h('div', { class: 'toast card ' + cls }, msg); arabize(t); D.body.append(t); setTimeout(() => t.remove(), 1900); }

  /* ---------------- النوافذ ---------------- */
  function modal(title, body, opts = {}) {
    const bg = h('div', { class: 'modal-bg', onclick: e => { if (e.target === bg) close(); } });
    const m = h('div', { class: 'modal card ' + (opts.wide ? 'wide' : '') }, btn('x', '', () => close(), 'icon x', 'إغلاق'), h('h3', null, title), body);
    bg.append(m); D.body.append(bg); arabize(m);
    function close() { bg.remove(); opts.onclose && opts.onclose(); }
    bg.close = close; return bg;
  }
  const closeModals = () => $$('.modal-bg').forEach(m => m.close ? m.close() : m.remove());
  /* حوار تأكيد/إدخال داخل الصفحة (بديل confirm/prompt) */
  function ask(msg, onOk, withInput) {
    const inp = withInput ? h('input', { class: 'input', type: 'password', style: 'width:100%' }) : null;
    let m; const ok = () => { const v = inp ? inp.value : true; m.close(); onOk(v); };
    m = modal('تأكيد', h('div', { style: 'display:grid;gap:12px' }, h('p', { style: 'font-size:18px;font-weight:700' }, msg), inp,
      h('div', { style: 'display:flex;gap:10px' }, btn('', 'موافق', ok, 'primary'), btn('', 'إلغاء', () => m.close()))));
    inp && (inp.focus(), inp.addEventListener('keydown', e => e.key === 'Enter' && ok()));
  }

  /* ---------------- السمة واللون ---------------- */
  function applyTheme() {
    const t = store.get('theme', null) || 'dark';
    D.documentElement.dataset.theme = t;
  }
  function toggleTheme() { const t = D.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; store.set('theme', t); applyTheme(); }
  function setUnitColor(u) {
    const r = D.documentElement.style;
    r.setProperty('--unit-color', (u && u.color) || '#5b5bf7'); r.setProperty('--unit-2', (u && u.color2) || '#22d3ee');
  }
  const unitOf = id => CUR().units.find(u => u.id === id);
  const PHASE = { start: '#fbbf24', g1: '#22d3ee', g2: '#a78bfa', g3: '#34d399', g4: '#f472b6', g5: '#fb923c', g6: '#60a5fa', g7: '#e879f9', end: '#facc15' };
  function applyTheme2(th) {
    const r = D.documentElement.style; th = th || {};
    if (th.bg) r.setProperty('--th-bg', th.bg); else r.removeProperty('--th-bg');
    ['a', 'b', 'c'].forEach(k => th[k] ? r.setProperty('--th-' + k, th[k]) : r.removeProperty('--th-' + k));
  }
  function fxLayer(kind) {
    const fx = h('div', { class: 'fx' }); let r = 7; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
    const orb = (c) => h('i', { class: 'orb', style: `width:${260 + rnd() * 200}px;height:${260 + rnd() * 200}px;left:${rnd() * 90}%;top:${rnd() * 80}%;background:var(--th-${c});animation-delay:-${rnd() * 9}s` });
    fx.append(orb('a'), orb('b'));
    if (kind === 'stars') for (let i = 0; i < 70; i++) fx.append(h('i', { class: 'star', style: `left:${rnd() * 100}%;top:${rnd() * 100}%;animation-delay:-${rnd() * 3}s` }));
    if (kind === 'bars') for (let i = 0; i < 46; i++) fx.append(h('i', { class: 'bar', style: `left:${i * 2.2}%;animation-delay:-${rnd() * 1.6}s` }));
    if (kind === 'waves') fx.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 1280 200" preserveAspectRatio="none" style="bottom:0;height:200px"><path d="M0 120 Q160 60 320 120 T640 120 T960 120 T1280 120 V200 H0Z" fill="var(--th-a)"><animate attributeName="d" dur="8s" repeatCount="indefinite" values="M0 120 Q160 60 320 120 T640 120 T960 120 T1280 120 V200 H0Z;M0 110 Q160 160 320 110 T640 110 T960 110 T1280 110 V200 H0Z;M0 120 Q160 60 320 120 T640 120 T960 120 T1280 120 V200 H0Z"/></path><path d="M0 150 Q200 110 400 150 T800 150 T1280 150 V200 H0Z" fill="var(--th-b)" opacity=".7"/></svg>`);
    if (kind === 'beams') for (let i = 0; i < 5; i++) fx.append(h('i', { style: `width:6px;height:140%;top:-20%;left:${10 + i * 20}%;border-radius:4px;background:linear-gradient(var(--th-a),transparent);transform:rotate(${20 + i * 4}deg);opacity:.12;filter:blur(2px)` }));
    return fx;
  }
  const lessonInfo = id => CUR().lessons.find(l => l.id === id);

  /* ---------------- الشعبة والنقاط ---------------- */
  const secs = () => CUR().sections || ['2ع1', '2ع2', '2ع3', '2ع4', '2ع5', '2ع6'];
  const curSec = () => store.get('sec', secs()[0]);
  const groups = () => COM().groups || [];
  const getScores = () => store.get('scores:' + curSec(), groups().map(() => 0));
  function award(g, pts) {
    const s = getScores(); s[g] = (s[g] || 0) + pts; store.set('scores:' + curSec(), s);
    const G = groups()[g]; pts > 0 ? sfx.coin() : sfx.bad();
    toast(`${G.e} ${G.name}: ${pts > 0 ? '+' : ''}${pts} نقطة`, pts > 0 ? '' : 'bad');
    D.dispatchEvent(new Event('scores'));
  }
  function secSelect(onchange) {
    const s = h('select', { class: 'input', title: 'الشعبة الحالية', onchange: e => { store.set('sec', e.target.value); D.dispatchEvent(new Event('scores')); onchange && onchange(); } },
      secs().map(x => h('option', { value: x, selected: x === curSec() ? true : null }, x)));
    return s;
  }

  /* ---------------- تحميل الملفات ---------------- */
  const loaded = {};
  function loadScript(src) {
    if (loaded[src]) return loaded[src];
    return loaded[src] = new Promise((res, rej) => { const s = h('script', { src }); s.onload = res; s.onerror = () => { delete loaded[src]; rej(new Error('تعذر تحميل ' + src)); }; D.head.append(s); });
  }
  async function getLesson(id) {
    if (!W.LESSONS[id]) await loadScript('data/' + id + '.js');
    const L = W.LESSONS[id]; if (!L) throw new Error('ملف الدرس غير موجود');
    if (!L.__ov) { const ov = store.get('edit:' + id, null); if (ov) L.slides = L.slides.map(s => ov[s.id] ? Object.assign({}, s, ov[s.id]) : s); L.__ov = 1; }
    return L;
  }

  /* ---------------- الموجّه ---------------- */
  const app = h('div', { id: 'app' });
  let cleanup = [];
  function route() {
    cleanup.forEach(f => { try { f(); } catch (e) { } }); cleanup = []; closeModals();
    const p = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
    W.scrollTo(0, 0);
    if (W.PLAT && W.PLAT.route(p)) return;
    if (!p.length) return renderHome();
    if (p[0] === 'review') return renderReview(p[1]);
    const id = p[0];
    if (!lessonInfo(id)) { W.__routeMiss = location.hash; return W.PLAT ? W.PLAT.route(['404']) : renderHome(); }
    if (p[1] === 'summary') return renderSummary(id);
    if (p[1] === 'hw') return renderHW(id, p[2] === '2' ? 2 : 1);
    if (p[1] === 'ws' && W.V3) return getLesson(id).then(L => W.V3.worksheets(L)).catch(renderError);
    return renderPlayer(id, Math.max(1, parseInt(p[1] || '1', 10) || 1));
  }
  const go = hsh => { if (location.hash === hsh) route(); else location.hash = hsh; };

  function topbar(extra) {
    const c = CUR();
    return h('header', { class: 'topbar' },
      h('a', { class: 'brand', href: '#/' }, h('img', { class: 'logo', src: W.MOE_LOGO || '', alt: 'وزارة التربية والتعليم' }), h('span', null, c.title)),
      h('span', { class: 'sp' }), extra || null,
      btn('moon', 'الوضع', toggleTheme, '', 'الوضع الليلي/النهاري'));
  }

  /* ======================= الصفحة الرئيسية ======================= */
  function renderHome() {
    const c = CUR(); setUnitColor(c.units[0]); applyTheme2(null); D.title = c.title;
    const page = h('main', { class: 'home' });
    page.append(h('section', { class: 'hero' },
      h('div', { class: 'card intro' }, h('h1', null, c.title), h('p', { html: c.intro }),
        h('div', { style: 'display:flex;gap:10px;flex-wrap:wrap;margin-top:12px' },
          h('span', { class: 'chip tag-unit' }, c.grade), h('span', { class: 'chip' }, c.term), h('span', { class: 'chip' }, c.teacher))),
      h('div', { class: 'card cover' },
        h('div', { class: 'logo-wrap' }, h('img', { src: W.MOE_LOGO || '', alt: 'مملكة البحرين - وزارة التربية والتعليم' })),
        h('div', null, h('h2', null, c.title), h('div', { class: 'cv-who' }, c.subject + ' — ' + c.grade), h('div', { class: 'cv-who' }, c.teacher + ' | ' + c.school)),
        h('div', { class: 'orbit', html: c.coverArt || '' }))));
    c.units.forEach(u => {
      const ls = c.lessons.filter(l => l.unit === u.id);
      const blk = h('section', { class: 'unit-block', style: `--uc:${u.color}` },
        h('div', { class: 'unit-head' }, h('div', { class: 'num' }, toAr(u.num)), h('h2', null, u.title), h('span', { class: 'sp' }),
          ls.some(l => l.status === 'ready') ? h('a', { class: 'btn', href: '#/review/' + u.id, html: ic('review') + '<span class="lb">وضع المراجعة</span>' }) : null),
        h('div', { class: 'lesson-grid' }, ls.map(l => lessonCard(l, u))));
      page.append(blk);
    });
    page.append(h('div', { class: 'site-foot' }, c.teacher + ' — ' + c.school + ' — ' + c.ministry));
    rc(app, topbar(h('div', { style: 'display:flex;gap:8px' }, secSelect(), btn('exp', 'سجل نتائج الواجبات', showResultsLog))), page);
    arabize(page);
  }
  function lessonCard(l, u) {
    const ready = l.status === 'ready';
    const a = (href, icon, label, cls = '') => h('a', { class: 'btn ' + cls, href: ready ? href : null, html: ic(icon) + `<span>${label}</span>` });
    return h('article', { class: 'card lcard ' + (ready ? '' : 'soon') + (l.cover ? ' v3card' : ''), style: `--uc:${u.color}` + (l.bg ? `;--cbg:${l.bg}` : '') },
      l.cover ? h('div', { class: 'v3cov' }, h('img', { src: l.cover, alt: '', loading: 'lazy' }), h('span', { class: 'v3tag' }, '✨ مستوى الزيارات | 3D')) : null,
      h('span', { class: 'code' }, 'الدرس ' + l.code + (l.part ? ' | ' + l.part : '')),
      ready ? null : h('span', { class: 'soon-badge' }, 'قريباً'),
      h('h3', { style: 'margin-top:8px' }, l.title),
      h('div', { class: 'meta' }, h('span', { class: 'chip' }, '📖 ص ' + l.pages), h('span', { class: 'chip' }, '🖼️ ' + (l.slides || '—') + ' شريحة'), h('span', { class: 'chip' }, '🎯 ' + (l.objectives || '—') + ' أهداف')),
      h('div', { class: 'acts' }, a('#/' + l.id + '/1', 'play', 'ابدأ الحصة', 'primary'),
        h('div', { class: 'row' }, a('#/' + l.id + '/summary', 'sum', 'الملخص البصري'), a('#/' + l.id + '/hw/1', 'game', 'الواجب ١')),
        h('div', { class: 'row' }, a('#/' + l.id + '/hw/2', 'game', 'الواجب ٢'), l.cover ? a('#/' + l.id + '/ws', 'sum', 'أوراق العمل') : h('span'))));
  }

  /* ======================= مشغل الشرائح ======================= */
  const SEC_LABEL = s => s === 'start' ? 'التهيئة وإدارة الصف' : s === 'end' ? 'ختام الحصة' : s && s[0] === 'g' ? 'الهدف ' + toAr(s.slice(1)) : s;
  const QTYPES = ['group', 'hero', 'quiz', 'exit', 'sort', 'match', 'who', 'doctors', 'order', 'box', 'hotspot', 'memory', 'race'];
  let PL = null; // حالة المشغل

  async function renderPlayer(id, n) {
    let L;
    try { L = await getLesson(id); } catch (e) { return renderError(e); }
    if (L.meta.engine === 'v3' && W.V3) { PL = null; return W.V3.render(L, n); }
    const info = lessonInfo(id), u = unitOf(info.unit); setUnitColor(u); applyTheme2(L.meta.theme);
    D.title = L.meta.title + ' — ' + CUR().title;
    if (!PL || PL.id !== id) PL = { id, L, info, u, idx: 0, step: 0, all: false, marks: store.sget('marks:' + id, {}), ret: null, timers: [] };
    const st = PL;
    const stage = h('div', { class: 'stage' });
    const wrap = h('div', { class: 'slide-wrap' });
    stage.append(wrap,
      h('div', { class: 'fsnav' }, btn('prev', '', () => prev(), 'icon', 'السابق'), btn('next', '', () => next(), 'icon', 'التالي'), btn('fs', '', toggleFS, 'icon', 'خروج من ملء الشاشة')));
    const prog = h('div', { class: 'progress' }, h('i'));
    const secbar = h('nav', { class: 'secbar' });
    const dots = h('nav', { class: 'dots' });
    const sndBtn = btn(soundOn ? 'snd' : 'mute', '', () => { soundOn = !soundOn; store.set('sound', soundOn); sndBtn.innerHTML = ic(soundOn ? 'snd' : 'mute'); }, 'icon', 'الأصوات');
    const penBtn = btn('pen', 'القلم', () => togglePen(), '', 'قلم الكتابة (P)');
    const bar = h('div', { class: 'pbar' },
      btn('home', '', () => go('#/'), 'icon', 'الرئيسية'), h('div', { class: 'ttl' }, L.meta.title), secSelect(),
      h('span', { class: 'sp' }),
      btn('map', 'خريطة الدرس', showMap, '', 'خريطة الدرس (M)'), btn('timer', 'مؤقت', timerTool, '', 'مؤقت المعلم (T)'), btn('wheel', 'عجلة الأسماء', wheelTool), btn('dice', 'النرد', () => diceTool('g'), '', 'نرد المجموعات (D)'),
      btn('trophy', 'النقاط', scoreTool), btn('edit', 'ملاحظات المعلم', notesTool, '', 'ملاحظات المعلم (N)'), btn('bulb', 'الاستراتيجيات', () => alPanel()), penBtn, sndBtn,
      btn('exp', 'تصدير', exportMenu), btn('edit', '', editorTool, 'icon', 'المحرر الحي'), btn('moon', '', toggleTheme, 'icon', 'الوضع الليلي'),
      btn('all', '', revealAll, 'icon', 'إظهار الكل'), btn('fs', '', toggleFS, 'icon', 'ملء الشاشة (F)'),
      btn('prev', '', () => prev(), 'icon', 'السابق'), btn('next', '', () => next(), 'icon primary', 'التالي'));
    const strip = h('div', { class: 'scorestrip' });
    const paintStrip = () => { const sc = getScores(), mx = Math.max(...sc); rc(strip, h('b', { style: 'font-size:13px' }, '🏆 ' + curSec()), groups().map((g, gi) => h('span', { class: 'sg' + (mx > 0 && sc[gi] === mx ? ' lead' : ''), style: '--gc:' + g.c, onclick: scoreTool, title: g.name }, g.e + ' ' + g.name + ' ', h('b', null, toAr(sc[gi] || 0))))); };
    paintStrip(); D.addEventListener('scores', paintStrip); cleanup.push(() => D.removeEventListener('scores', paintStrip));
    const player = h('div', { class: 'player' }, bar, prog, secbar, stage, strip, dots);
    rc(app, player);
    st.els = { player, stage, wrap, prog, secbar, dots, penBtn };

    // شريط الأقسام
    const secs = []; L.slides.forEach((s, i) => { if (!secs.find(x => x.s === s.section)) secs.push({ s: s.section, i }); });
    secs.forEach(x => secbar.append(h('button', { 'data-s': x.s, style: '--pc:' + (PHASE[x.s] || '#94a3b8'), onclick: () => show(x.i) }, SEC_LABEL(x.s))));
    // النقاط المرقمة
    L.slides.forEach((s, i) => dots.append(h('button', { class: QTYPES.includes(s.type) ? 'q' : '', style: '--pc:' + (PHASE[s.section] || '#94a3b8'), title: s.title || '', onclick: () => show(i) }, toAr(i + 1))));

    // التنقل باللمس في ملء الشاشة
    stage.addEventListener('click', e => {
      if (!D.fullscreenElement || $('canvas.pen')) return;
      if (e.target.closest('button,a,input,select,textarea,.opt,.tk,.flip,.lbl,.tile,.gbtn,.hs,label,.rtabs')) return;
      const r = stage.getBoundingClientRect(), x = e.clientX - r.left;
      if (x > r.width * 2 / 3) next(); else if (x < r.width / 3) prev();
    });
    const onKey = e => {
      if (e.target.closest && e.target.closest('input,textarea,select')) return;
      if ($('.blackout')) { $('.blackout').remove(); e.preventDefault(); return; }
      const k = e.key;
      if (['ArrowLeft', 'PageDown', ' ', 'ArrowDown'].includes(k)) { e.preventDefault(); next(); }
      else if (['ArrowRight', 'PageUp', 'ArrowUp', 'Backspace'].includes(k)) { e.preventDefault(); prev(); }
      else if (k === 'f' || k === 'F' || k === 'ب') toggleFS();
      else if (k === 'p' || k === 'P' || k === 'ح') togglePen();
      else if (k === 'r' || k === 'R' || k === 'ق') backToExplain();
      else if (k === 'b' || k === 'B' || k === '.' || k === 'لا') blackout();
      else if (k === 'm' || k === 'M' || k === 'ة') showMap();
      else if (k === 't' || k === 'T' || k === 'ف') timerTool();
      else if (k === 'n' || k === 'N' || k === 'ى') notesTool();
      else if (k === 'd' || k === 'D' || k === 'ي') diceTool('g');
      else if (k === 'Escape') { closeModals(); $('.notes') && $('.notes').remove(); }
      else if (k === 'Home') show(0); else if (k === 'End') show(L.slides.length - 1);
    };
    D.addEventListener('keydown', onKey);
    const onRes = () => fit(); W.addEventListener('resize', onRes);
    const onFs = () => { player.classList.toggle('fs', !!D.fullscreenElement); setTimeout(fit, 80); };
    D.addEventListener('fullscreenchange', onFs);
    cleanup.push(() => { D.removeEventListener('keydown', onKey); W.removeEventListener('resize', onRes); D.removeEventListener('fullscreenchange', onFs); stopTimers(); });
    show(Math.min(n, L.slides.length) - 1, 0, true);
  }

  function stopTimers() { if (PL) { PL.timers.forEach(t => t.stop && t.stop()); PL.timers = []; } }
  function show(i, dir = 1, noHash) {
    const st = PL, L = st.L; if (i < 0 || i >= L.slides.length) return;
    stopTimers(); removePen();
    const back = i < st.idx; st.idx = i; const s = L.slides[i];
    st.all = innerWidth < 760; st.step = 0;
    const el = buildSlide(s, L, i);
    el.classList.add('enter', ['fx-cube', 'fx-zoom', 'fx-flip'][i % 3]); if (back) el.classList.add('back');
    rc(st.els.wrap, el); st.cur = el;
    st.max = Math.max(0, ...$$('[data-step]', el).map(x => +x.dataset.step || 0));
    if (back && dir !== 0 && st.max) { st.step = st.max; }
    reveal();
    // تحديث الأشرطة
    st.els.prog.firstChild.style.width = ((i + 1) / L.slides.length * 100) + '%';
    $$('button', st.els.secbar).forEach(b => b.classList.toggle('cur', b.dataset.s === s.section));
    const cb = $('button.cur', st.els.secbar); cb && cb.scrollIntoView({ inline: 'center', block: 'nearest' });
    paintDots();
    const hs = '#/' + st.id + '/' + (i + 1);
    if (!noHash || location.hash !== hs) history.replaceState(null, '', hs);
    requestAnimationFrame(() => { fit(); if (s.type === 'done') { confetti(); sfx.win(); } });
    if ($('.notes')) notesTool(true);
  }
  function paintDots() {
    const st = PL; $$('button', st.els.dots).forEach((b, j) => {
      const s = st.L.slides[j]; b.classList.toggle('cur', j === st.idx);
      b.classList.remove('ok', 'bad'); const m = st.marks[s.id]; if (m) b.classList.add(m);
    });
    const cd = $('button.cur', st.els.dots); cd && cd.scrollIntoView({ inline: 'center', block: 'nearest' });
  }
  function reveal() {
    const st = PL; $$('[data-step]', st.cur).forEach(x => x.classList.toggle('shown', st.all || +x.dataset.step <= st.step));
    st.cur.classList.toggle('all', st.all);
  }
  function revealAll() { PL.all = true; PL.step = PL.max; reveal(); fit(); }
  function next() {
    const st = PL; if (!st) return;
    if (!st.all && st.step < st.max) { st.step++; reveal(); sfx.click(); return; }
    if (st.idx < st.L.slides.length - 1) { sfx.click(); show(st.idx + 1); }
  }
  function prev() {
    const st = PL; if (!st) return;
    if (!st.all && st.step > 0) { st.step--; reveal(); return; }
    if (st.idx > 0) show(st.idx - 1, 1);
  }
  function fit() {
    const st = PL; if (!st || !st.cur) return;
    const wrap = st.els.wrap, stage = st.els.stage;
    if (innerWidth < 760) { wrap.style.transform = ''; sizeStages(st.cur); return; }
    const k = Math.min(stage.clientWidth / 1280, stage.clientHeight / 720) * .965;
    wrap.style.transform = `translate(-50%,-50%) scale(${k})`;
    autoFit(st.cur);
  }
  function sizeStages(slide) {
    $$('.stagebox[data-vb]', slide).forEach(sb => {
      const [w, hh] = sb.dataset.vb.split(',').map(Number), d = sb.parentElement;
      const W = d.clientWidth, H = d.clientHeight; const k = H > 60 ? Math.min(W / w, H / hh) : W / w;
      sb.style.width = (w * k) + 'px'; sb.style.height = (hh * k) + 'px';
    });
  }
  function autoFit(slide) {
    sizeStages(slide);
    const body = $('.s-body', slide); if (!body) return;
    let fs = 1; body.style.setProperty('--fs', fs);
    for (let n = 0; n < 9 && (body.scrollHeight > body.clientHeight + 8 || body.scrollWidth > body.clientWidth + 8); n++) { fs -= .055; body.style.setProperty('--fs', fs.toFixed(3)); }
  }
  function toggleFS() { if (D.fullscreenElement) D.exitFullscreen(); else (PL.els.player.requestFullscreen || (() => { })).call(PL.els.player); }
  function blackout() { const b = h('div', { class: 'blackout', onclick: () => b.remove() }, 'انتبهوا من فضلكم 👀'); D.body.append(b); }
  function mark(slideId, ok) { if (!PL || !PL.els || !D.contains(PL.els.player)) return; PL.marks[slideId] = ok ? 'ok' : 'bad'; store.sset('marks:' + PL.id, PL.marks); paintDots(); }
  function backToExplain() {
    const st = PL; const s = st.L.slides[st.idx];
    if (st.ret != null) { const r = st.ret; st.ret = null; $('.ret-btn') && $('.ret-btn').remove(); show(r); return; }
    if (!s.linkedExplainId) return toast('لا توجد شريحة شرح مرتبطة بهذه الشريحة');
    const j = st.L.slides.findIndex(x => x.id === s.linkedExplainId); if (j < 0) return;
    st.ret = st.idx; show(j);
    const rb = h('button', { class: 'btn gold ret-btn', style: 'position:fixed;bottom:70px;left:20px;z-index:60', onclick: () => backToExplain(), html: ic('back') + '<span>العودة للسؤال</span>' });
    D.body.append(rb); cleanup.push(() => rb.remove());
  }

  /* ---------- بناء الشريحة ---------- */
  function buildSlide(s, L, i, isPrint) {
    const info = lessonInfo(L.meta.id) || {}, cur = CUR();
    const R = T[s.type] || T.bullets;
    const ctx = { L, s, i, print: !!isPrint };
    const body = h('div', { class: 's-body' });
    const headCfg = R.head ? R.head(s, ctx) : { kick: kickOf(s), title: s.title };
    const head = headCfg === false ? null : h('div', { class: 's-head' }, headCfg.kick ? h('span', { class: 'kick' }, headCfg.kick) : null, h('h2', { html: headCfg.title || '' }));
    try { const c = R.render(s, ctx); if (c) body.append(c); } catch (e) { console.warn(e); body.append(h('div', { class: 'box' }, 'تعذر عرض هذه الشريحة: ' + e.message)); }
    const chips = (s.al || []).map(aid => { const A = (L.strategies || []).find(x => x.id === aid); return A ? h('span', { class: 'chip al-chip', style: '--alc:' + ((COM().alColors || [])[A.cat - 1] || '#fbbf24'), onclick: () => alPanel(aid), title: (COM().alCategories || [])[A.cat - 1] || '' }, ((COM().alIcons || [])[A.cat - 1] || '💡') + ' ' + A.name) : null; });
    const foot = h('div', { class: 's-foot' }, h('span', { class: 'mascot', html: MASCOT }), h('span', null, cur.teacher),
      h('span', { class: 'chip' }, 'الدرس ' + (info.code || '') + ' ' + (info.part || '')), chips, h('span', { class: 'sp' }),
      h('span', { class: 'chip' }, toAr(i + 1) + ' / ' + toAr(L.slides.length)), h('img', { class: 'logo', src: W.MOE_LOGO || '', alt: '' }));
    const el = h('section', { class: 'slide t-' + s.type, style: '--pc:' + (PHASE[s.section] || 'var(--th-a)') + (s.bg ? ';--sl-bg:' + s.bg : '') }, fxLayer((L.meta.theme || {}).fx), head, body, foot);
    arabize(el);
    return el;
  }
  function kickOf(s) {
    const m = { hook: 'نشاط استهلالي', terms: 'مصطلحات الدرس', group: 'تحدي المجموعات', hero: 'الطالب الخارق', quiz: 'تقييم الهدف', exit: 'نشاط ختامي فردي', final: 'اللعبة الختامية الكبرى', think: 'فكّر وناقش', sort: 'صنّف', match: 'طابق' };
    return s.kicker || m[s.type] || SEC_LABEL(s.section);
  }
  const step = (el, n) => { el.dataset.step = n; return el; };
  const icBox = (svg, cls = 'ic') => svg ? h('div', { class: cls, html: svg }) : null;
  const artBox = svg => h('div', { class: 'art', html: svg || '' });

  /* مؤقت داخل الشريحة */
  function slideTimer(sec, auto) {
    let left = sec, iv = null;
    const lab = h('span', null, fmt(left));
    const pill = h('span', { class: 'timer-pill' }, '⏱️', lab);
    const play = btn('play', '', () => iv ? stop() : start(), 'icon', 'تشغيل/إيقاف');
    const rst = btn('reset', '', () => { stop(); left = sec; upd(); }, 'icon', 'إعادة');
    function fmt(x) { return toAr(Math.floor(x / 60) + ':' + String(x % 60).padStart(2, '0')); }
    function upd() { lab.textContent = fmt(left); pill.classList.toggle('warn', left <= 5 && left > 0); }
    function start() { if (left <= 0) left = sec; play.innerHTML = ic('pause'); iv = setInterval(() => { left--; upd(); if (left <= 5 && left > 0) sfx.tick(); if (left <= 0) { stop(); sfx.end(); pill.classList.add('warn'); } }, 1000); }
    function stop() { clearInterval(iv); iv = null; play.innerHTML = ic('play'); }
    const t = { stop }; PL && PL.timers.push(t);
    if (auto) setTimeout(start, 400);
    return h('span', { style: 'display:inline-flex;gap:6px;align-items:center' }, pill, play, rst);
  }
  /* أزرار منح النقاط للمجموعات */
  function groupAward(pts) {
    let minus = false;
    const row = h('div', { class: 'groups-row' });
    const mb = h('button', { class: 'gbtn', style: '--gc:#555', onclick: () => { minus = !minus; mb.style.setProperty('--gc', minus ? '#ff4d5e' : '#555'); mb.textContent = minus ? '➖ وضع الخصم' : '➕ وضع المنح'; } }, '➕ وضع المنح');
    row.append(h('b', { style: 'font-size:.7em' }, 'امنح ' + toAr(pts) + ' نقاط:'));
    groups().forEach((g, gi) => row.append(h('button', { class: 'gbtn', style: '--gc:' + g.c, onclick: () => award(gi, minus ? -pts : pts) }, g.e + ' ' + g.name)));
    row.append(mb); return row;
  }
  /* خيارات سؤال */
  function optionsUI(q, onAnswer, opts = {}) {
    const list = q.kind === 'tf' ? [{ k: 't', t: 'صواب' }, { k: 'f', t: 'خطأ' }] : q.options;
    const box = h('div', { class: 'opts' });
    const fb = h('div', { class: 'fb hidden' });
    let done = false;
    list.forEach((o, j) => {
      const b = h('button', { class: 'opt', onclick: () => {
        if (done && !opts.multi) return; done = true;
        const ok = o.k === q.correctKey;
        $$('.opt', box).forEach(x => { x.classList.add('dim'); if (x.dataset.k === q.correctKey) { x.classList.remove('dim'); x.classList.add('ok'); } });
        if (!ok) { b.classList.remove('dim'); b.classList.add('bad'); }
        ok ? sfx.ok() : sfx.bad();
        const why = ok ? (q.why || q.explanationRight || '') : ((q.wrongReasons && q.wrongReasons[o.k]) || '') + (q.why || q.explanationRight ? ' <br>✅ ' + (q.why || q.explanationRight) : '');
        fb.className = 'fb ' + (ok ? 'ok' : 'bad'); fb.innerHTML = (ok ? '🎉 <b>إجابة صحيحة!</b> ' : '❌ <b>ليست صحيحة.</b> ') + why; arabize(fb);
        onAnswer && onAnswer(ok, o.k);
      }, 'data-k': o.k }, h('span', { class: 'k' }, q.kind === 'tf' ? (o.k === 't' ? '✔' : '✘') : 'أبجدهوزحطي'[j]), h('span', { html: o.t }));
      box.append(b);
    });
    return { box, fb };
  }

  /* ---------- قوالب الشرائح ---------- */
  const T = {};
  T.hook = {
    render(s) {
      const { box } = optionsUI({ kind: 'mcq', options: s.options, correctKey: '__' }, null);
      $$('.opt', box).forEach(b => b.onclick = () => { $$('.opt', box).forEach(x => x.classList.remove('ok')); b.classList.add('ok'); sfx.click(); });
      return h('div', { class: 'hook' },
        h('div', { class: 'qwrap' }, h('div', { class: 'qtext', html: s.q }), box, s.timer ? h('div', null, slideTimer(s.timer)) : null,
          step(h('div', { class: 'box', style: 'background:var(--gold);color:#16131f' }, h('b', { html: '💡 ' + (s.reveal.title || 'الفكرة المركزية') }), h('div', { html: s.reveal.text })), 1)),
        artBox(s.art));
    }
  };
  T.rules = {
    render() {
      return h('div', { class: 'rules' }, (COM().rules || []).map((r, j) => step(h('div', { class: 'box rule' }, h('span', { class: 'e' }, r.e), h('div', null, h('b', null, r.t), h('p', null, r.d))), j < 3 ? 0 : j < 6 ? 1 : 2)));
    }, head: s => ({ kick: 'قوانين الصف', title: s.title || 'قوانيننا الذهبية التسعة' })
  };
  T.signals = {
    render() {
      const c = COM();
      return h('div', { class: 'sig' },
        h('div', { class: 'list' }, (c.signals || []).map(x => h('div', { class: 'box s' }, h('span', { class: 'e' }, x.e), h('div', null, h('b', null, x.t + ': '), x.d)))),
        step(h('div', null, h('div', { class: 'grps' }, groups().map(g => h('div', { class: 'grp', style: '--gc:' + g.c }, h('div', { class: 'e' }, g.e), h('b', null, g.name)))),
          h('div', { class: 'roles' }, (c.roles || []).map(r => h('div', { class: 'role' }, h('b', null, r.e + ' ' + r.t), r.d)))), 1));
    }, head: s => ({ kick: 'إدارة الصف', title: s.title || 'إشاراتنا الصفية ومجموعاتنا' })
  };
  T.title = {
    render(s, ctx) {
      const m = ctx.L.meta, info = lessonInfo(m.id) || {}, u = unitOf(info.unit) || {};
      const many = m.objectives.length > 4;
      return h('div', { class: 'grid-art', style: many ? 'grid-template-columns:1.6fr .4fr' : '' },
        h('div', { style: 'display:flex;flex-direction:column;gap:14px' + (many ? ';font-size:.82em' : '') },
          h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap' }, h('span', { class: 'chip tag-unit' }, 'الفصل ' + u.num + ': ' + u.title), h('span', { class: 'chip' }, '📖 صفحات الكتاب ' + info.pages)),
          h('h3', { style: 'font-size:1.9em;background:linear-gradient(90deg,var(--th-a,#a5b4fc),var(--th-b,#f0abfc));-webkit-background-clip:text;background-clip:text;color:transparent' }, m.title),
          h('div', { class: 'objs', style: many ? 'display:grid;grid-template-columns:1fr 1fr;gap:10px' : '' }, m.objectives.map((o, j) => step(h('div', { class: 'box obj' }, h('span', { class: 'n' }, toAr(j + 1)), h('span', { html: o })), j + 1)))),
        artBox(s.art));
    }, head: () => ({ kick: 'عنوان الدرس وأهدافه', title: 'ماذا سنتعلم اليوم؟' })
  };
  T.terms = {
    render(s) { return h('div', { class: 'terms' }, s.items.map((t, j) => step(h('div', { class: 'box term' }, icBox(t.icon), h('h3', null, t.term), t.en ? h('span', { class: 'en ltr' }, t.en) : null, h('p', { html: t.def })), j + 1))); }
  };
  T.bullets = {
    render(s) {
      const list = h('div', { class: 'bul' }, (s.points || []).map((p, j) => step(h('div', { class: 'it' }, p.icon ? icBox(p.icon) : h('div', { class: 'ic' }, toAr(j + 1)), h('div', null, p.h ? h('b', { html: p.h }) : null, h('span', { html: p.t }))), j + 1)));
      return s.art ? h('div', { class: 'grid-art' }, list, artBox(s.art)) : list;
    }
  };
  T.diagram = {
    render(s) {
      const [Wd, Ht] = s.vb || [800, 450];
      const sb = h('div', { class: 'stagebox', 'data-vb': Wd + ',' + Ht, style: `aspect-ratio:${Wd}/${Ht}` });
      sb.innerHTML = s.art;
      const ln = D.createElementNS('http://www.w3.org/2000/svg', 'svg'); ln.setAttribute('viewBox', `0 0 ${Wd} ${Ht}`); ln.setAttribute('class', 'ln'); ln.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
      (s.labels || []).forEach((l, j) => {
        const g = D.createElementNS(ln.namespaceURI, 'g'); g.dataset.step = j + 1;
        g.innerHTML = `<line x1="${l.x}" y1="${l.y}" x2="${l.lx}" y2="${l.ly}"/><circle cx="${l.x}" cy="${l.y}" r="7"/>`; ln.append(g);
        const lb = h('div', { class: 'lbl', style: `left:${l.lx / Wd * 100}%;top:${l.ly / Ht * 100}%;transform:translate(-50%,-50%)`, onclick: e => e.currentTarget.classList.toggle('open') }, h('span', { html: l.t }), l.d ? h('small', { html: l.d }) : null);
        sb.append(step(lb, j + 1));
      });
      sb.append(ln);
      const d = h('div', { class: 'diagram' }, sb);
      if (s.side) return h('div', { class: 'grid-art', style: 'grid-template-columns:1.35fr .65fr' }, d, h('div', { class: 'box', html: s.side }));
      return d;
    }
  };
  T.compare = {
    render(s) {
      const cmp = h('div', { class: 'cmp' }, s.cols.map(c => h('div', { class: 'col', style: '--cc:' + c.color },
        h('h3', null, c.icon ? h('span', { class: 'ci', html: c.icon }) : null, h('span', { html: c.h })),
        c.items.map((it, j) => step(h('div', { class: 'row' }, it.k ? h('small', null, it.k) : null, h('span', { html: it.t || it })), j + 1)))));
      return s.art ? h('div', { class: 'grid-art', style: 'grid-template-columns:1.5fr .5fr' }, cmp, artBox(s.art)) : cmp;
    }
  };
  T.flip = {
    render(s) {
      return h('div', { class: 'flips' }, s.cards.map((c, j) => step(h('div', { class: 'flip', onclick: e => { e.currentTarget.classList.toggle('on'); sfx.click(); } },
        h('div', { class: 'in' }, h('div', { class: 'fc' }, icBox(c.icon), h('b', { html: c.front }), h('small', null, 'اضغط للقلب 🔄')), h('div', { class: 'bc', html: c.back }))), j + 1)));
    }
  };
  T.steps = {
    render(s) { return h('div', { class: 'stp' }, s.items.map((it, j) => step(h('div', { class: 'box s' }, h('span', { class: 'n' }, toAr(j + 1)), icBox(it.icon), h('b', { html: it.h }), h('p', { html: it.t })), j + 1))); }
  };
  T.table = {
    render(s) {
      const t = h('table', { class: 'tbl' }, h('thead', null, h('tr', null, s.head.map(x => h('th', { html: x })))),
        h('tbody', null, s.rows.map((r, j) => step(h('tr', null, r.map(c => h('td', { html: c }))), j + 1))));
      return s.art ? h('div', { class: 'grid-art', style: 'grid-template-columns:1.3fr .7fr' }, t, artBox(s.art)) : t;
    }
  };
  T.think = {
    render(s) {
      return h('div', { class: 'think' },
        h('div', { class: 'qwrap' }, h('div', { class: 'box q', html: '🤔 ' + s.q }), s.timer ? h('div', null, slideTimer(s.timer)) : null,
          s.hint ? h('div', { class: 'box', html: '🔎 <b>تلميح:</b> ' + s.hint }) : null,
          step(h('div', { class: 'box ans', html: '💡 <b>إجابة مقترحة:</b> ' + s.answer }), 1)),
        s.art ? artBox(s.art) : h('div', { class: 'bubble' }, '💭'));
    }
  };
  T.custom = {
    render(s, ctx) {
      const el = h('div', { style: 'height:100%' });
      if (s.html) el.innerHTML = s.html;
      if (typeof s.render === 'function') s.render(el, { h, toAr, sfx, confetti, step, slideTimer, ctx });
      return el;
    }
  };
  T.sort = {
    render(s, ctx) {
      let sel = null, tries = 0;
      const pool = h('div', { class: 'pool' });
      const cats = h('div', { class: 'cats', style: `grid-template-columns:repeat(${s.cats.length},1fr)` });
      const toks = shuffle(s.items.map((it, j) => ({ ...it, j })), 7).map(it => {
        const t = h('div', { class: 'tk', style: 'touch-action:none', 'data-cat': it.cat, onclick: () => { if (t.__dragged) return; $$('.tk.sel').forEach(x => x.classList.remove('sel')); sel = t; t.classList.add('sel'); } }, it.t);
        t.removeAttribute('draggable'); pointerDrag(t, tg => { const c = tg && tg.closest('.cat'), pl = tg && tg.closest('.pool'); if (c) { c.querySelector('.in').append(t); t.classList.remove('sel', 'ok', 'bad'); sel = null; sfx.click(); } else if (pl) pl.append(t); });
        pool.append(t); return t;
      });
      s.cats.forEach(c => {
        const inn = h('div', { class: 'in' });
        const box = h('div', { class: 'cat', style: '--cc:' + c.color, 'data-id': c.id, onclick: () => { if (sel) { inn.append(sel); sel.classList.remove('sel', 'ok', 'bad'); sel = null; sfx.click(); } } }, h('h4', null, c.name), inn);
        box.addEventListener('dragover', e => e.preventDefault()); box.addEventListener('drop', e => { e.preventDefault(); if (sel) { inn.append(sel); sel.classList.remove('sel', 'ok', 'bad'); sel = null; } });
        cats.append(box);
      });
      const res = h('div', { class: 'fb hidden' });
      const check = () => {
        tries++; let ok = 0;
        toks.forEach(t => { const c = t.closest('.cat'); t.classList.remove('ok', 'bad'); if (c) { const good = c.dataset.id === t.dataset.cat; t.classList.add(good ? 'ok' : 'bad'); if (good) ok++; } });
        const all = ok === toks.length; all ? (sfx.ok(), confetti(80)) : sfx.bad();
        res.className = 'fb ' + (all ? 'ok' : 'bad'); res.innerHTML = all ? '🎉 تصنيف صحيح بالكامل! ' + (s.why || '') : `✔ ${ok} من ${toks.length} صحيحة — راجع البطاقات الحمراء وحاول مرة أخرى.`; arabize(res);
        if (all || tries >= 2) mark(s.id, all && tries === 1);
      };
      return h('div', { class: 'sort' }, s.q ? h('div', { class: 'qtext', html: s.q }) : null, pool, cats,
        h('div', { style: 'display:flex;gap:10px;align-items:center' }, btn('', '✔ تحقق', check, 'ok'), btn('reset', 'إعادة', () => { toks.forEach(t => { t.classList.remove('ok', 'bad'); pool.append(t); }); res.className = 'fb hidden'; }), s.points ? groupAward(s.points) : null), res);
    }
  };
  T.match = {
    render(s) {
      const A = s.pairs.map((p, j) => ({ t: p.a, j })), B = shuffle(s.pairs.map((p, j) => ({ t: p.b, j })), 11);
      let pick = null, found = 0, miss = 0;
      const svg = D.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'lines');
      const wrap = h('div', { class: 'match' });
      const colA = h('div', { class: 'colm' }), colB = h('div', { class: 'colm' });
      const fb = h('div', { class: 'fb hidden' });
      A.forEach(a => colA.append(h('div', { class: 'tk', 'data-j': a.j, html: a.t, onclick: e => { if (e.currentTarget.classList.contains('ok')) return; $$('.tk.sel', colA).forEach(x => x.classList.remove('sel')); pick = e.currentTarget; pick.classList.add('sel'); } })));
      B.forEach(b => colB.append(h('div', { class: 'tk', 'data-j': b.j, html: b.t, onclick: e => {
        const t = e.currentTarget; if (!pick || t.classList.contains('ok')) return;
        if (pick.dataset.j === t.dataset.j) {
          pick.classList.remove('sel'); pick.classList.add('ok'); t.classList.add('ok'); found++; sfx.ok();
          const r = wrap.getBoundingClientRect(), p1 = pick.getBoundingClientRect(), p2 = t.getBoundingClientRect(), k = r.width / wrap.offsetWidth || 1;
          const l = D.createElementNS(svg.namespaceURI, 'line');
          l.setAttribute('x1', (p1.left - r.left) / k); l.setAttribute('y1', (p1.top + p1.height / 2 - r.top) / k); l.setAttribute('x2', (p2.right - r.left) / k); l.setAttribute('y2', (p2.top + p2.height / 2 - r.top) / k);
          l.setAttribute('stroke', '#1fbf75'); l.setAttribute('stroke-width', '5'); l.setAttribute('stroke-linecap', 'round'); svg.append(l);
          pick = null;
          if (found === A.length) { confetti(80); fb.className = 'fb ok'; fb.innerHTML = '🎉 أحسنت! ' + (miss ? `(محاولات خاطئة: ${toAr(miss)})` : 'مطابقة كاملة من أول محاولة') + ' ' + (s.why || ''); arabize(fb); PL && mark(s.id, miss === 0); }
        } else { miss++; sfx.bad(); t.classList.add('bad'); setTimeout(() => t.classList.remove('bad'), 600); }
      } })));
      wrap.append(colA, h('div'), colB, svg);
      return h('div', { class: 'qwrap' }, s.q ? h('div', { class: 'qtext', html: s.q }) : null, wrap, fb, s.points ? groupAward(s.points) : null);
    }
  };
  T.group = {
    render(s, ctx) {
      const { box, fb } = optionsUI(s, ok => mark(s.id, ok));
      return h('div', { class: 'qwrap' },
        h('div', { style: 'display:flex;gap:10px;align-items:center;flex-wrap:wrap' }, h('span', { class: 'hero-badge', style: 'background:linear-gradient(90deg,#22d3ee,#5b5bf7);color:#fff' }, '👥 سؤال المجموعات | ' + toAr(s.points || 10) + ' نقاط'), diceBtn(), s.timer ? slideTimer(s.timer) : null,
          s.linkedExplainId ? btn('back', 'الرجوع للشرح', backToExplain) : null),
        h('div', { class: s.art ? 'grid-art' : '', style: s.art ? 'grid-template-columns:1.25fr .75fr' : '' }, h('div', { class: 'qwrap' }, h('div', { class: 'qtext', html: s.q }), box, fb), s.art ? artBox(s.art) : null),
        groupAward(s.points || 10));
    }
  };
  T.hero = {
    render(s) {
      const parts = [h('div', { style: 'display:flex;gap:10px;align-items:center;flex-wrap:wrap' }, h('span', { class: 'hero-badge' }, '🦸 تحدي الطالب الخارق' + (s.timss ? ' | نمط TIMSS' : '')), s.timer ? slideTimer(s.timer) : null,
        btn('wheel', 'اختر بطلاً', wheelTool, 'gold'), btn('dice', 'نرد الطالب', () => diceTool('s')), s.linkedExplainId ? btn('back', 'الرجوع للشرح', backToExplain) : null),
      h('div', { class: 'qtext', html: s.q })];
      if (s.art) parts.splice(1, 0);
      if (s.options) { const { box, fb } = optionsUI(s, ok => mark(s.id, ok)); parts.push(box, fb); }
      else parts.push(step(h('div', { class: 'box', style: 'background:var(--success);color:#fff', html: '✅ ' + s.answer }), 1));
      parts.push(groupAward(s.points || 15));
      const q = h('div', { class: 'qwrap' }, parts);
      return s.art ? h('div', { class: 'grid-art', style: 'grid-template-columns:1.25fr .75fr' }, q, artBox(s.art)) : q;
    }
  };
  function quizItems(s, qs) {
    const res = {};
    return h('div', { class: 'qquiz' }, qs.map((q, j) => {
      const done = (ok) => { res[q.id] = ok; if (Object.keys(res).length === qs.length) { const all = Object.values(res).every(Boolean); mark(s.id, all); if (all) { confetti(90); } } };
      let inner;
      if (q.kind === 'text') {
        const inp = h('input', { class: 'input', placeholder: 'اكتب إجابتك…' });
        const fb = h('div', { class: 'fb hidden' });
        inner = h('div', null, h('div', { class: 'txtans' }, inp, btn('', 'تحقق', () => {
          const ok = (q.accept || []).some(a => norm(inp.value).includes(norm(a)));
          ok ? sfx.ok() : sfx.bad(); fb.className = 'fb ' + (ok ? 'ok' : 'bad'); fb.innerHTML = (ok ? '🎉 صحيح! ' : '❌ الإجابة المتوقعة: <b>' + q.answer + '</b>. ') + (q.why || ''); arabize(fb);
          if (!(q.id in res)) done(ok);
        }, 'primary')), fb);
      } else { const o = optionsUI(q, ok => done(ok)); inner = h('div', null, o.box, o.fb); }
      return h('div', { class: 'box qitem' }, h('div', { class: 'qn', html: toAr(j + 1) + '. ' + q.q }), inner);
    }));
  }
  T.quiz = { render(s) { return h('div', { class: 'qwrap' }, s.linkedExplainId ? h('div', null, btn('back', 'الرجوع للشرح', backToExplain)) : null, quizItems(s, s.questions)); } };
  T.exit = {
    render(s) {
      return h('div', { class: 'grid2', style: 'grid-template-columns:.8fr 1.2fr' },
        h('div', { class: 'box', style: 'background:var(--unit-soft)' }, h('b', { style: 'font-family:var(--f-head);font-size:1.2em', html: '📝 ' + (s.task || 'بطاقة الخروج') }),
          h('ol', { style: 'margin:8px 0 0;line-height:1.9' }, (s.prompts || []).map(p => h('li', { html: p }))), s.timer ? h('div', { style: 'margin-top:10px' }, slideTimer(s.timer)) : null),
        h('div', { style: 'overflow:auto' }, quizItems(s, s.questions || [])));
    }
  };
  T.done = {
    render(s) {
      return h('div', { class: 'done-scr' }, h('div', { class: 'medal', html: MEDAL() }), h('div', { class: 'stars' }, h('span', null, '⭐'), h('span', null, '⭐'), h('span', null, '⭐')),
        h('h3', { html: s.msg || 'أحسنتم! أتممنا الهدف بنجاح' }), s.next ? h('div', { class: 'chip', html: '⏭️ ' + s.next }) : null);
    }, head: s => ({ kick: 'إنجاز', title: s.title || 'تم تحقيق الهدف 🎉' })
  };
  T.final = {
    render(s) {
      const wrap = h('div', { style: 'height:100%;display:flex;flex-direction:column' });
      const tabs = h('div', { class: 'rtabs' }); const area = h('div', { style: 'flex:1;min-height:0' });
      s.rounds.forEach((r, ri) => tabs.append(h('button', { class: ri ? '' : 'cur', onclick: e => { $$('button', tabs).forEach(b => b.classList.remove('cur')); e.currentTarget.classList.add('cur'); paint(ri); } }, toAr(ri + 1) + '. ' + r.name)));
      function qView(q, pts, back) {
        const { box, fb } = optionsUI(q, null);
        rc(area, h('div', { class: 'qwrap' }, h('div', { style: 'display:flex;gap:10px;align-items:center;flex-wrap:wrap' }, h('span', { class: 'hero-badge' }, '🏆 ' + toAr(pts) + ' نقطة'), slideTimer(q.timer || 30, true), back ? btn('back', 'رجوع للوحة', back) : null), h('div', { class: 'qtext', html: q.q }), box, fb, groupAward(pts)));
        arabize(area);
      }
      function paint(ri) {
        const r = s.rounds[ri]; stopTimers();
        if (r.kind === 'board') {
          const b = h('div', { class: 'board', style: `grid-template-columns:repeat(${r.cats.length},1fr)` }, r.cats.map((c, ci) => h('div', { class: 'bc' }, h('div', { class: 'bh' }, c.name),
            c.qs.map((q, qi) => { const key = `${s.id}:${ri}:${ci}:${qi}`; return h('div', { class: 'tile' + (store.sget(key) ? ' used' : ''), onclick: () => { store.sset(key, 1); sfx.click(); qView(q, q.v, () => paint(ri)); } }, toAr(q.v)); }))));
          rc(area, h('p', { style: 'margin:0 0 8px;font-size:.7em;font-weight:800' }, r.intro || 'تختار كل مجموعة بالدور فئة وقيمة؛ الإجابة الصحيحة تمنح النقاط.'), b); arabize(area);
        } else {
          let qi = 0;
          const run = () => {
            const q = r.qs[qi]; qView(q, r.points || 5, null);
            area.firstChild.append(h('div', { style: 'display:flex;gap:10px' }, qi > 0 ? btn('next', 'السابق', () => { qi--; run(); }) : null,
              h('span', { class: 'chip' }, toAr(qi + 1) + ' / ' + toAr(r.qs.length)), qi < r.qs.length - 1 ? btn('prev', 'السؤال التالي', () => { qi++; run(); }, 'primary') : h('b', null, '🏁 نهاية الجولة')));
            arabize(area);
          };
          rc(area, h('div', { class: 'box', style: 'text-align:center' }, h('h3', { style: 'color:var(--unit-color);font-size:1.4em' }, r.name), h('p', { html: r.intro || '' }), btn('play', 'ابدأ الجولة', run, 'primary')));
          arabize(area);
        }
      }
      wrap.append(tabs, area); setTimeout(() => paint(0)); return wrap;
    }
  };
  T.end = {
    render(s, ctx) {
      const id = ctx.L.meta.id;
      return h('div', { class: 'grid-art', style: 'grid-template-columns:1.2fr .8fr' },
        h('div', { style: 'display:flex;flex-direction:column;gap:10px' },
          h('div', { class: 'box' }, h('b', { style: 'font-family:var(--f-head);font-size:1.15em;color:var(--unit-color)' }, '📌 خلاصة الحصة'), h('ul', { style: 'margin:6px 0 0;line-height:1.8' }, s.summary.map(x => h('li', { html: x })))),
          step(h('div', { class: 'box', style: 'background:var(--gold);color:#16131f', html: '🚀 <b>في الحصة القادمة:</b> ' + s.teaser }), 1),
          step(h('div', { style: 'display:flex;gap:10px;flex-wrap:wrap' }, h('a', { class: 'btn primary', href: '#/' + id + '/summary', html: ic('sum') + 'الملخص البصري' }), h('a', { class: 'btn gold', href: '#/' + id + '/hw/1', html: ic('game') + 'الواجب ١' }), h('a', { class: 'btn gold', href: '#/' + id + '/hw/2', html: ic('game') + 'الواجب ٢' })), 2)),
        h('div', { class: 'done-scr' }, h('div', { class: 'medal', html: MEDAL('#a5f3fc', '#5b5bf7') }), h('h3', null, s.msg || 'شكراً لتفاعلكم!')));
    }, head: s => ({ kick: 'نهاية الدرس', title: s.title || 'أنهينا درسنا بنجاح' })
  };

  /* ======================= أدوات المعلم ======================= */
  function showMap() {
    const L = PL.L; const body = h('div', { class: 'map-grid' });
    const secs = [...new Set(L.slides.map(s => s.section))];
    secs.forEach(sc => body.append(h('div', { class: 'map-sec' }, h('h4', null, SEC_LABEL(sc)),
      h('div', { class: 'row' }, L.slides.map((s, i) => s.section === sc ? h('button', { class: i === PL.idx ? 'cur' : '', onclick: () => { closeModals(); show(i); } }, toAr(i + 1) + '. ' + (s.title || kickOf(s)).replace(/<[^>]+>/g, '')) : null)))));
    modal('🗺️ خريطة الدرس', body, { wide: true });
  }
  let ftimer = null;
  function timerTool() {
    const mm = h('input', { class: 'input', type: 'number', min: 0, max: 59, value: 2, style: 'width:90px' }), ss = h('input', { class: 'input', type: 'number', min: 0, max: 59, value: 0, style: 'width:90px' });
    const start = sec => { closeModals(); floatTimer(sec); };
    const body = h('div', { style: 'display:grid;gap:14px' },
      h('div', { style: 'display:flex;gap:10px;align-items:center;flex-wrap:wrap' }, h('b', null, 'دقائق'), mm, h('b', null, 'ثوانٍ'), ss, btn('play', 'ابدأ', () => start((+mm.value || 0) * 60 + (+ss.value || 0)), 'primary')),
      h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap' }, [30, 60, 120, 180, 300, 600].map(x => btn('', x < 60 ? x + ' ث' : x / 60 + ' د', () => start(x)))));
    modal('⏱️ مؤقت المعلم', body);
  }
  function floatTimer(sec) {
    if (W.WOWT) return W.WOWT.open(sec, { layer: D.fullscreenElement || D.body });
    ftimer && ftimer.remove();
    let left = sec, iv; const lab = h('span', null);
    const upd = () => { lab.textContent = toAr(Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0')); el.classList.toggle('warn', left <= 10); };
    const el = h('div', { class: 'card float-timer timer-pill' }, '⏱️', lab, btn('pause', '', () => { if (iv) { clearInterval(iv); iv = null; } else run(); }, 'icon', 'إيقاف/استئناف'), btn('x', '', () => { clearInterval(iv); el.remove(); }, 'icon', 'إغلاق'));
    const run = () => { iv = setInterval(() => { left--; upd(); if (left <= 5 && left > 0) sfx.tick(); if (left <= 0) { clearInterval(iv); iv = null; sfx.end(); toast('⏰ انتهى الوقت!'); } }, 1000); };
    let dx, dy; el.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; dx = e.clientX - el.offsetLeft; dy = e.clientY - el.offsetTop; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', e => { if (dx == null) return; el.style.left = (e.clientX - dx) + 'px'; el.style.top = (e.clientY - dy) + 'px'; });
    el.addEventListener('pointerup', () => dx = null);
    (D.fullscreenElement || D.body).append(el); ftimer = el; upd(); run();
  }
  function wheelTool() {
    const names = (STU()[curSec()] || []).slice();
    const removed = new Set(store.sget('wheelout:' + curSec(), []));
    const cv = h('canvas', { width: 900, height: 900 }); const res = h('div', { class: 'wheel-res' }, 'اضغط «أدِر العجلة»');
    const rm = h('input', { type: 'checkbox', checked: true }); let ang = 0, spinning = false;
    const pool = () => names.filter(n => !removed.has(n));
    const cols = ['#5b5bf7', '#ff4d8d', '#ffc83d', '#1fbf75', '#22d3ee', '#ff7a18', '#a855f7', '#ef4444'];
    function draw() {
      const c = cv.getContext('2d'), p = pool(), n = Math.max(p.length, 1), R = 430; c.clearRect(0, 0, 900, 900); c.save(); c.translate(450, 450); c.rotate(ang);
      p.forEach((nm, i) => { const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, a0, a1); c.fillStyle = cols[i % cols.length]; c.fill(); c.lineWidth = 4; c.strokeStyle = '#16131f'; c.stroke();
        c.save(); c.rotate((a0 + a1) / 2); c.textAlign = 'right'; c.fillStyle = i % cols.length === 2 ? '#16131f' : '#fff'; c.font = `bold ${n > 24 ? 22 : 30}px Tajawal, Tahoma, sans-serif`; c.direction = 'rtl'; c.fillText(toAr(nm.length > 18 ? nm.slice(0, 18) + '…' : nm), R - 24, 10); c.restore(); });
      if (!p.length) { c.fillStyle = '#888'; c.font = 'bold 40px Tahoma'; c.textAlign = 'center'; c.fillText('لا توجد أسماء', 0, 0); }
      c.restore(); c.beginPath(); c.arc(450, 450, 60, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 8; c.strokeStyle = '#16131f'; c.stroke();
      c.beginPath(); c.moveTo(890, 450); c.lineTo(830, 420); c.lineTo(830, 480); c.closePath(); c.fillStyle = '#ffc83d'; c.fill(); c.lineWidth = 5; c.stroke();
    }
    function spin() {
      const p = pool(); if (spinning || !p.length) return; spinning = true;
      const total = Math.PI * 2 * (6 + Math.random() * 4), t0 = performance.now(), dur = 4200, a0 = ang; let lastSeg = -1;
      (function f(t) {
        const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4); ang = a0 + total * e; draw();
        const n = p.length, seg = Math.floor(((-ang % (Math.PI * 2)) + Math.PI * 4) % (Math.PI * 2) / (Math.PI * 2) * n); if (seg !== lastSeg) { sfx.tick(); lastSeg = seg; }
        if (k < 1) requestAnimationFrame(f); else { spinning = false; const win = p[seg]; res.textContent = '🎉 ' + toAr(win); sfx.win(); confetti(); if (rm.checked) { removed.add(win); store.sset('wheelout:' + curSec(), [...removed]); } }
      })(t0);
    }
    const body = h('div', { class: 'wheel-box' }, cv, h('div', { style: 'display:grid;gap:12px' },
      h('div', { class: 'chip tag-unit' }, 'الشعبة: ' + curSec() + ' — ' + toAr(names.length) + ' طالب'), res, btn('wheel', 'أدِر العجلة', spin, 'primary'),
      h('label', { style: 'display:flex;gap:8px;align-items:center;font-weight:800' }, rm, 'استبعد من اختير'),
      btn('reset', 'أعد جميع الأسماء', () => { removed.clear(); store.sset('wheelout:' + curSec(), []); draw(); }),
      names.length ? null : h('p', { style: 'color:var(--error);font-weight:800' }, 'أضف أسماء طلاب هذه الشعبة في الملف students.js')));
    modal('🎡 عجلة اختيار الطالب', body, { wide: true }); draw();
  }
  /* ---------- نرد ثلاثي الأبعاد (المجموعات بلا تكرار / الطالب) ---------- */
  function diceTool(mode) {
    mode = mode === 's' ? 's' : 'g';
    const G = groups(), key = 'dused:' + curSec();
    const faces = n => Array.from({ length: 6 }, (_, j) => { const g = G[j]; return h('div', { class: 'f f' + (j + 1), style: '--fc:' + (mode === 'g' && g ? `linear-gradient(135deg,${g.c},#0b1026)` : 'linear-gradient(135deg,#6366f1,#0b1026)') }, h('div', null, toAr(j + 1), mode === 'g' && g ? h('small', null, g.e + ' ' + g.name) : null)); });
    const cube = h('div', { class: 'cube' }, faces()); const res = h('div', { class: 'dres' }, mode === 'g' ? 'ارمِ لاختيار المجموعة المجيبة' : 'ارمِ لاختيار رقم الطالب في المجموعة');
    const usedBox = h('div', { class: 'dused' });
    const paintUsed = () => { const u = store.sget(key, []); rc(usedBox, mode === 'g' ? G.map((g, j) => h('span', { class: u.includes(j) ? 'on' : '', style: '--gc:' + g.c }, g.e + ' ' + toAr(j + 1))) : null); arabize(usedBox); };
    const ROT = { 1: [0, 0], 2: [0, -90], 3: [0, 180], 4: [0, 90], 5: [-90, 0], 6: [90, 0] };
    let spins = 0;
    const roll = () => {
      let n;
      if (mode === 'g') { let u = store.sget(key, []); if (u.length >= G.length) u = []; const left = G.map((_, j) => j).filter(j => !u.includes(j)); n = left[Math.random() * left.length | 0] + 1; u.push(n - 1); store.sset(key, u); }
      else n = 1 + (Math.random() * 6 | 0);
      spins++; const [x, y] = ROT[n]; cube.style.transform = `rotateX(${x + 720 * spins}deg) rotateY(${y + 1080 * spins}deg)`;
      let t = 0; const iv = setInterval(() => { sfx.tick(); if (++t > 10) clearInterval(iv); }, 120);
      setTimeout(() => { const g = G[n - 1]; res.innerHTML = mode === 'g' && g ? `<span style="color:${g.c}">${g.e} ${g.name}</span> — المجموعة ${toAr(n)}` : 'الطالب رقم ' + toAr(n); sfx.coin(); confetti(60); paintUsed(); }, 1650);
    };
    paintUsed();
    const tabs = h('div', { class: 'dtabs' }, btn('dice', 'نرد المجموعات', () => { closeModals(); diceTool('g'); }, mode === 'g' ? 'primary' : ''), btn('dice', 'نرد الطالب (١–٦)', () => { closeModals(); diceTool('s'); }, mode === 's' ? 'primary' : ''));
    modal('🎲 ' + (mode === 'g' ? 'نرد المجموعات — لا يكرر مجموعة حتى تجيب الجميع' : 'نرد الطالب'), h('div', { class: 'dice3d' }, tabs, h('div', { class: 'cube-wrap' }, cube), res,
      h('div', { style: 'display:flex;gap:10px' }, btn('dice', 'ارمِ النرد', roll, 'gold'), mode === 'g' ? btn('reset', 'جولة جديدة', () => { store.sset(key, []); paintUsed(); }) : null), usedBox));
  }
  const diceBtn = () => btn('dice', 'نرد المجموعات', () => diceTool('g'), 'gold', 'نرد المجموعات');

  /* ---------- ملاحظات المعلم ---------- */
  const NOTE_DO = {
    hook: 'اعرض الموقف، واطلب من كل طالب أن يصوّت برفع يده لأحد الخيارين، وشغّل المؤقت. استمع إلى تبريرين مختلفين دون تصحيح، ثم اضغط «التالي» لكشف الفكرة المركزية.',
    rules: 'راجع القوانين بسرعة (دقيقة واحدة) واطلب من طالب قراءة قانون يختاره.', signals: 'جرّب إشارة صفية واحدة مع الطلاب، وذكّر المجموعات بأسمائها وألوانها.',
    title: 'اقرأ الأهداف مع الطلاب، واطلب من طالب أن يعيد صياغة هدف بلغته.', terms: 'اكشف المصطلحات واحداً تلو الآخر، واطلب من «المعلم الصغير» قراءة كل تعريف وإعطاء مثال.',
    bullets: 'اكشف النقاط تدريجياً، واطرح بعد كل نقطة سؤالاً سابراً قصيراً.', diagram: 'اكشف التسميات بالنقر، واطلب من الطلاب الإشارة إلى كل جزء قبل كشفه. اضغط على أي تسمية لعرض شرحها.',
    compare: 'اكشف المقارنة صفاً صفاً، واطلب من الطلاب توقع الصف التالي قبل كشفه.', flip: 'اطلب من مجموعة أن تتوقع قبل قلب البطاقة، وامنح نقطة للتوقع الصحيح.',
    steps: 'اكشف الخطوات بالتسلسل، واطلب من طالب إعادة ترتيبها شفهياً.', table: 'اكشف الجدول صفاً صفاً، واطلب من الطلاب نقله أو إكماله في الدفتر.',
    think: 'شغّل المؤقت واترك الطلاب يناقشون في أزواج، ثم اكشف الإجابة المقترحة.', custom: 'نفّذ النشاط التفاعلي أمام الصف، واطلب من طالب التحكم فيه بينما يصف الآخرون ما يلاحظون.',
    sort: 'يتقدم ممثل من كل مجموعة بالدور ويسحب بطاقة إلى فئتها، ثم اضغط «تحقق» وامنح النقاط.', match: 'اختر مجموعة بالنرد، ويطابق ممثلها عنصراً واحداً في كل دور.',
    group: 'شغّل المؤقت، واستخدم نرد المجموعات لاختيار المجموعة المجيبة، واضغط خيارها ثم امنح النقاط.', hero: 'اختر طالباً بعجلة الأسماء أو متطوعاً، وامنحه وقتاً للتفكير، واطلب تعليل الإجابة.',
    quiz: 'يجيب الطلاب فردياً على الألواح أو الورق، ثم اضغط على الإجابات لكشف التغذية الراجعة. لون النقطة يتغير بالأخضر أو الأحمر.', done: 'احتفل بإنجاز الهدف، واسأل: ما أهم شيء تعلمناه في هذا الهدف؟',
    exit: 'يعمل كل طالب بمفرده، ثم يسلّم بطاقة الخروج.', final: 'أدِر الجولات بالتناوب بين المجموعات، وأعلن المتصدر بعد كل جولة.', end: 'لخّص الحصة، وأعلن المجموعة الفائزة، وذكّر بالواجبين التفاعليين.',
    who: 'اكشف الأدلة دليلاً دليلاً؛ كلما أجابت المجموعة مبكراً حصلت على نقاط أكثر.', doctors: 'قصة المستشفى: على «الأطباء» أن يجدوا الكلمة المريضة في كل جملة ويعالجوها. كل علاج صحيح نقاط، ومن يعالج الجميع يأخذ اللقب.',
    box: 'شريحة احتياطية: تختار المجموعة صندوقاً، ويحتوي سؤالاً أو مكافأة.', order: 'يرتب الطلاب البطاقات بالسحب، ثم اضغط «تحقق».'
  };
  function answerOf(q) { if (!q) return ''; if (q.kind === 'tf') return q.correctKey === 't' ? 'صواب' : 'خطأ'; if (q.kind === 'text') return q.answer; const o = (q.options || []).find(o => o.k === q.correctKey); return o ? o.t : (q.answer || ''); }
  function notesTool(refresh) {
    const old = $('.notes'); if (old && !refresh) { old.remove(); return; } if (old) old.remove();
    if (!PL) return; const L = PL.L, s = L.slides[PL.idx], info = lessonInfo(L.meta.id);
    const sec = (t, html) => html ? h('div', { class: 'n-sec' }, h('b', null, t), h('div', { html })) : null;
    let ans = '';
    if (['group', 'hero'].includes(s.type)) ans = answerOf(s) + (s.why ? '<br>' + s.why : '');
    if (['quiz', 'exit'].includes(s.type)) ans = (s.questions || []).map((q, j) => toAr(j + 1) + ') ' + answerOf(q)).join('<br>');
    if (s.type === 'hook') ans = s.reveal && s.reveal.text; if (s.type === 'think') ans = s.answer;
    if (s.type === 'sort') ans = s.cats.map(c => '<b>' + c.name + ':</b> ' + s.items.filter(i => i.cat === c.id).map(i => i.t).join('، ')).join('<br>');
    if (s.type === 'who') ans = answerOf(s); if (s.type === 'doctors') ans = (s.patients || []).map(p => (p.t.match(/\[([^|\]]+)\|([^\]]+)\]/) || [])[2]).filter(Boolean).map((x, j) => toAr(j + 1) + ') ' + x).join('<br>');
    if (s.type === 'order') ans = s.items.map((x, j) => toAr(j + 1) + ') ' + x).join('<br>');
    const box = h('aside', { class: 'notes' }, btn('x', '', () => box.remove(), 'icon', 'إغلاق'), h('h3', null, '📝 ملاحظات المعلم — الشريحة ' + toAr(PL.idx + 1)),
      sec('🎬 ماذا تفعل وتقول:', (s.notes ? s.notes + '<br>' : '') + (NOTE_DO[s.type] || '')),
      sec('✅ الإجابات المتوقعة:', ans), sec('❓ أسئلة سابرة:', s.probe), sec('⚠️ خطأ شائع:', s.mistake),
      sec('📖 المرجع:', 'كتاب العلوم — الصفحات ' + (info.pages || '') + ' | عرض الوزارة للدرس ' + (info.code || '') + ' ' + (info.part || '')));
    arabize(box); (D.fullscreenElement || D.body).append(box);
  }

  /* ---------- تحدي الصور (نقاط ساخنة) ---------- */
  T.hotspot = {
    render(s) {
      const [Wd, Ht] = s.vb; let i = 0, score = 0;
      const sb = h('div', { class: 'stagebox', 'data-vb': Wd + ',' + Ht, style: `aspect-ratio:${Wd}/${Ht};cursor:crosshair` }); sb.innerHTML = s.art;
      const prompt = h('div', { class: 'box', style: 'font-family:var(--f-head);font-size:1.15em;background:linear-gradient(135deg,#fde68a,#f59e0b)!important;color:#1f1300' });
      const fb = h('div', { class: 'fb hidden' }), prog = h('span', { class: 'chip' });
      const ask = () => { if (i >= s.targets.length) { prompt.innerHTML = '🏆 أنهيتم التحدي! ' + toAr(score) + ' من ' + toAr(s.targets.length); confetti(); sfx.win(); PL && mark(s.id, score === s.targets.length); return; } prompt.innerHTML = '🎯 ' + (s.targets[i].prompt || ('أين ' + s.targets[i].name + '؟')); prog.textContent = toAr(i + 1) + ' / ' + toAr(s.targets.length); };
      const pin = (t, ok) => sb.append(h('div', { class: 'lbl' + (ok ? ' hot' : ''), style: `left:${t.x / Wd * 100}%;top:${t.y / Ht * 100}%;transform:translate(-50%,-50%);pointer-events:none` }, (ok ? '✔ ' : '') + t.name));
      sb.addEventListener('click', e => {
        if (i >= s.targets.length) return; const r = sb.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * Wd, y = (e.clientY - r.top) / r.height * Ht, t = s.targets[i];
        const ok = Math.hypot(x - t.x, y - t.y) <= (t.r || 40);
        if (ok) { score++; sfx.ok(); pin(t, true); fb.className = 'fb ok'; fb.innerHTML = '🎉 صحيح! ' + (t.info || ''); i++; setTimeout(ask, 400); }
        else { sfx.bad(); fb.className = 'fb bad'; fb.innerHTML = '❌ ليس هنا. ' + (t.hint || 'حاول مرة أخرى.'); }
        arabize(fb);
      });
      const skip = btn('eye', 'أظهر المكان', () => { const t = s.targets[i]; if (!t) return; pin(t, false); i++; ask(); });
      ask();
      return h('div', { class: 'grid-art', style: 'grid-template-columns:1.05fr .95fr' }, h('div', { class: 'diagram' }, sb),
        h('div', { style: 'display:flex;flex-direction:column;gap:12px' }, h('div', { style: 'display:flex;gap:10px;align-items:center;flex-wrap:wrap' }, h('span', { class: 'hero-badge' }, '📸 تحدي الصور'), diceBtn(), prog), prompt, fb, h('div', { style: 'display:flex;gap:8px' }, skip), s.points ? groupAward(s.points) : null));
    }, head: s => ({ kick: s.kicker || 'لعبة: تحدي الصور', title: s.title })
  };
  /* ---------- لعبة الذاكرة ---------- */
  T.memory = {
    render(s) {
      const cards = shuffle(s.pairs.flatMap((p, j) => [{ t: p.a, j }, { t: p.b, j }]), 17); let open = [], found = 0, moves = 0, lock = false;
      const info = h('span', { class: 'chip' }, 'المحاولات: ٠');
      const grid = h('div', { class: 'memgrid', style: `display:grid;grid-template-columns:repeat(${cards.length > 12 ? 5 : 4},1fr);gap:12px` });
      cards.forEach(c => {
        const el = h('div', { class: 'flip mem' }, h('div', { class: 'in' }, h('div', { class: 'fc' }, h('b', { style: 'font-size:2em' }, '؟')), h('div', { class: 'bc', html: c.t })));
        el.onclick = () => {
          if (lock || el.classList.contains('on')) return; el.classList.add('on'); sfx.click(); open.push([el, c]);
          if (open.length === 2) { moves++; info.textContent = 'المحاولات: ' + toAr(moves); const [[e1, c1], [e2, c2]] = open; open = [];
            if (c1.j === c2.j) { found++; sfx.ok(); [e1, e2].forEach(e => e.classList.add('matched')); if (found === s.pairs.length) { confetti(); sfx.win(); PL && mark(s.id, true); } }
            else { lock = true; sfx.bad(); setTimeout(() => { e1.classList.remove('on'); e2.classList.remove('on'); lock = false; }, 1000); } }
        };
        grid.append(el);
      });
      return h('div', { class: 'qwrap' }, h('div', { style: 'display:flex;gap:10px;align-items:center;flex-wrap:wrap' }, h('span', { class: 'hero-badge' }, '🧠 لعبة الذاكرة'), diceBtn(), info, s.timer ? slideTimer(s.timer) : null), s.q ? h('div', { style: 'font-size:.8em', html: s.q }) : null, grid, s.points ? groupAward(s.points) : null);
    }, head: s => ({ kick: s.kicker || 'لعبة الذاكرة', title: s.title })
  };
  /* ---------- سباق المجموعات (مضمار) ---------- */
  T.race = {
    render(s) {
      const G = groups(), goal = s.goal || s.qs.length, key = 'race:' + s.id + ':' + curSec(); let pos = store.sget(key, G.map(() => 0)), qi = 0, won = false;
      const track = h('div', { class: 'track' }); const qa = h('div');
      const paint = () => {
        rc(track, G.map((g, gi) => h('div', { class: 'lane', style: '--gc:' + g.c }, h('span', { class: 'ln' }, g.e + ' ' + g.name),
          h('div', { class: 'road' }, Array.from({ length: goal }, (_, k) => h('i', { class: k < pos[gi] ? 'on' : '' })), h('span', { class: 'car', style: `right:calc(${pos[gi] / goal * 100}% - ${pos[gi] / goal * 34}px)` }, '🏎️'), h('span', { class: 'flag' }, '🏁')),
          h('button', { class: 'gbtn', style: '--gc:' + g.c, onclick: () => { if (won) return; pos[gi] = Math.min(goal, pos[gi] + 1); store.sset(key, pos); sfx.coin(); paint(); if (pos[gi] >= goal) { won = true; confetti(); sfx.win(); rc(qa, h('div', { class: 'trophy' }, h('div', { html: TROPHY }), h('b', { style: 'font-size:1.2em' }, '🏆 الفائز: ' + g.e + ' ' + g.name), btn('', 'امنح ٢٠ نقطة للفائز', () => award(gi, 20), 'gold'))); arabize(qa); } } }, '+ تقدّم'))));
        arabize(track);
      };
      const showQ = () => { if (won) return; const q = s.qs[qi % s.qs.length]; const { box, fb } = optionsUI(q, null); rc(qa, h('div', { class: 'qwrap' }, h('div', { style: 'display:flex;gap:8px;align-items:center;flex-wrap:wrap' }, h('span', { class: 'chip' }, 'سؤال ' + toAr(qi + 1)), slideTimer(q.timer || 30, true), btn('prev', 'السؤال التالي', () => { qi++; showQ(); }, 'primary'), btn('reset', 'إعادة السباق', () => { pos = G.map(() => 0); store.sset(key, pos); won = false; qi = 0; paint(); showQ(); })), h('div', { class: 'qtext', style: 'font-size:1.05em', html: q.q }), box, fb)); arabize(qa); };
      paint(); showQ();
      return h('div', { class: 'grid2', style: 'grid-template-columns:1fr 1fr' }, h('div', { style: 'display:flex;flex-direction:column;gap:8px' }, h('div', { style: 'display:flex;gap:10px;align-items:center' }, h('span', { class: 'hero-badge' }, '🏎️ سباق المجموعات'), h('small', null, 'كل إجابة صحيحة = خطوة للأمام')), track), qa);
    }, head: s => ({ kick: s.kicker || 'سباق المجموعات', title: s.title })
  };
  /* ---------- سحب وإفلات باللمس والفأرة ---------- */
  function pointerDrag(tok, onDrop) {
    let sx, sy, ghost = null;
    tok.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; tok.setPointerCapture(e.pointerId); });
    tok.addEventListener('pointermove', e => {
      if (sx == null) return; if (!ghost && Math.hypot(e.clientX - sx, e.clientY - sy) < 8) return;
      if (!ghost) { ghost = tok.cloneNode(true); ghost.classList.add('drag-ghost'); D.body.append(ghost); tok.classList.add('dragging'); }
      ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px';
    });
    tok.addEventListener('pointerup', e => {
      const was = !!ghost; sx = null; if (ghost) { ghost.remove(); ghost = null; tok.classList.remove('dragging'); }
      if (was) { tok.__dragged = true; setTimeout(() => tok.__dragged = false, 50); const t = D.elementFromPoint(e.clientX, e.clientY); onDrop(t); }
    });
  }

  /* ---------- ألعاب إضافية ---------- */
  const TROPHY = `<svg viewBox="0 0 200 200"><defs><linearGradient id="trg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#fff7c2"/><stop offset=".45" stop-color="#fbbf24"/><stop offset="1" stop-color="#b45309"/></linearGradient></defs><path d="M60 30h80v40a40 40 0 01-80 0z" fill="url(#trg)" stroke="#78350f" stroke-width="4"/><path d="M60 42H34a26 26 0 0026 36M140 42h26a26 26 0 01-26 36" fill="none" stroke="#f59e0b" stroke-width="8"/><rect x="90" y="108" width="20" height="30" fill="url(#trg)"/><rect x="62" y="138" width="76" height="22" rx="6" fill="url(#trg)" stroke="#78350f" stroke-width="4"/><rect x="50" y="160" width="100" height="18" rx="6" fill="#1e293b"/><path d="M100 46l6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2z" fill="#fff"/></svg>`;
  T.who = {
    render(s) {
      const pts = s.pts || [30, 20, 10]; let shown = 1, done = false;
      const clues = s.clues.map((c, j) => h('div', { class: 'box clue' + (j ? ' hid' : '') }, h('span', { class: 'pt' }, toAr(pts[j] || pts[pts.length - 1])), h('span', { html: c })));
      const awardBox = h('div');
      const { box, fb } = optionsUI(s, ok => { done = true; if (s.id && PL) mark(s.id, ok); if (ok) { const p = pts[shown - 1] || pts[pts.length - 1]; rc(awardBox, groupAward(p)); arabize(awardBox); confetti(80); } });
      const more = btn('eye', 'دليل جديد (تقل النقاط)', () => { if (done || shown >= clues.length) return; clues[shown].classList.remove('hid'); shown++; sfx.click(); }, 'primary');
      return h('div', { class: 'who' }, h('div', { style: 'display:flex;flex-direction:column;gap:12px' }, h('div', { style: 'display:flex;gap:10px;align-items:center;flex-wrap:wrap' }, h('span', { class: 'hero-badge' }, '🕵️ من أنا؟'), diceBtn(), s.timer ? slideTimer(s.timer) : null), h('div', { class: 'clues' }, clues), more),
        h('div', { style: 'display:flex;flex-direction:column;gap:12px' }, s.art ? artBox(s.art) : h('div', { class: 'mystery' }, '؟'), box, fb, awardBox));
    }, head: s => ({ kick: s.kicker || 'تحدي المجموعات: من أنا؟', title: s.title })
  };
  T.doctors = {
    render(s) {
      let healed = 0; const pts = s.points || 10; const win = h('div');
      const ward = h('div', { class: 'ward' }, s.patients.map((p, j) => {
        const row = h('div', { class: 'box patient' }, h('span', { class: 'bed' }, '🛏️'));
        const sent = h('div', { style: 'flex:1;line-height:2' });
        p.t.split(/(\[[^\]]+\])/).forEach(part => {
          const m = part.match(/^\[([^|\]]+)\|([^\]]+)\]$/);
          if (m) { const w = h('span', { class: 'w', 'data-sick': '1' }, m[1]); w.onclick = () => { if (row.classList.contains('healed')) return; w.classList.add('sick'); w.after(h('span', { class: 'fix' }, '← ' + m[2])); row.classList.add('healed'); row.querySelector('.bed').textContent = '💚'; sfx.ok(); healed++; if (healed === s.patients.length) { rc(win, h('div', { class: 'trophy' }, h('div', { html: TROPHY }), h('b', { style: 'font-size:1.2em' }, '🏅 ' + (s.prize || 'لقب: كبير الأطباء')), groupAward(pts * 2))); arabize(win); confetti(); sfx.win(); } }; sent.append(w); }
          else part.split(/(\s+)/).forEach(t => { if (!t.trim()) { sent.append(t); return; } const w = h('span', { class: 'w' }, t); w.onclick = () => { if (row.classList.contains('healed')) return; sfx.bad(); w.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 300); }; sent.append(w); });
        });
        row.append(sent); return row;
      }));
      return h('div', { class: 'doctors grid-art', style: 'grid-template-columns:1.45fr .55fr' }, h('div', { style: 'display:flex;flex-direction:column;gap:10px' }, h('div', { style: 'display:flex;gap:10px;align-items:center;flex-wrap:wrap' }, h('span', { class: 'hero-badge' }, '🏥 مستشفى الأطباء'), diceBtn(), s.timer ? slideTimer(s.timer) : null), h('p', { style: 'margin:0;font-size:.75em', html: s.story || 'في كل جملة كلمة «مريضة» بمعلومة خاطئة. اضغطوا عليها لعلاجها!' }), ward, groupAward(pts)), win);
    }, head: s => ({ kick: s.kicker || 'تحدٍّ بجائزة', title: s.title })
  };
  T.box = {
    render(s) {
      const wrap = h('div', { style: 'height:100%' });
      const grid = () => { rc(wrap, h('div', { class: 'boxes' }, s.boxes.map((b, j) => { const key = 'box:' + s.id + ':' + j; return h('div', { class: 'gift' + (store.sget(key) ? ' open' : ''), onclick: () => { store.sset(key, 1); sfx.coin(); openB(b); } }, store.sget(key) ? 'تم ✔' : toAr(j + 1)); }))); arabize(wrap); };
      const openB = b => { if (b.bonus) { rc(wrap, h('div', { class: 'done-scr' }, h('div', { style: 'font-size:90px' }, '🎁'), h('h3', null, b.bonus), groupAward(b.points || 5), btn('back', 'عودة للصناديق', grid))); confetti(); }
        else { const { box, fb } = optionsUI(b, null); rc(wrap, h('div', { class: 'qwrap' }, h('div', { style: 'display:flex;gap:10px' }, btn('back', 'عودة للصناديق', grid), diceBtn()), h('div', { class: 'qtext', html: b.q }), box, fb, groupAward(s.points || 10))); }
        arabize(wrap); };
      grid(); return wrap;
    }, head: s => ({ kick: 'شريحة احتياطية: افتح الصندوق', title: s.title })
  };
  T.order = {
    render(s) {
      const items = shuffle(s.items.map((t, j) => ({ t, j })), 13); let sel = null;
      const list = h('div', { class: 'slots' });
      const renum = () => $$('.it', list).forEach((e, k) => { e.querySelector('.num').textContent = toAr(k + 1); e.classList.remove('ok', 'bad'); });
      items.forEach(it => {
        const e = h('div', { class: 'box it', 'data-j': it.j }, h('span', { class: 'num' }), h('span', { html: it.t }));
        e.onclick = () => { if (e.__dragged) return; if (!sel) { sel = e; e.classList.add('lift'); return; } if (sel !== e) { const a = sel.nextSibling === e ? e : sel.nextSibling; list.insertBefore(sel, e); list.insertBefore(e, a); } sel.classList.remove('lift'); sel = null; renum(); sfx.click(); };
        pointerDrag(e, t => { const tg = t && t.closest('.it'); if (tg && tg !== e && list.contains(tg)) { const r = tg.getBoundingClientRect(); list.insertBefore(e, tg); renum(); sfx.click(); } });
        list.append(e);
      });
      renum();
      const fb = h('div', { class: 'fb hidden' });
      const check = () => { let ok = 0; $$('.it', list).forEach((e, k) => { const good = +e.dataset.j === k; e.classList.add(good ? 'ok' : 'bad'); if (good) ok++; }); const all = ok === items.length; all ? (sfx.ok(), confetti(80)) : sfx.bad(); fb.className = 'fb ' + (all ? 'ok' : 'bad'); fb.innerHTML = all ? '🎉 ترتيب صحيح! ' + (s.why || '') : `✔ ${ok} من ${items.length} في مكانها الصحيح.`; arabize(fb); PL && mark(s.id, all); };
      return h('div', { class: 'order qwrap' + (s.horizontal ? ' horiz' : '') }, h('div', { style: 'display:flex;gap:10px;align-items:center;flex-wrap:wrap' }, h('span', { class: 'hero-badge' }, '🏁 سباق الترتيب'), diceBtn(), s.timer ? slideTimer(s.timer) : null), s.q ? h('div', { class: 'qtext', style: 'font-size:1.05em', html: s.q }) : null, list, h('div', { style: 'display:flex;gap:10px;align-items:center;flex-wrap:wrap' }, btn('', 'تحقق من الترتيب', check, 'ok'), s.points ? groupAward(s.points) : null), fb);
    }, head: s => ({ kick: s.kicker || 'لعبة الترتيب', title: s.title })
  };
  function scoreTool() {
    const list = h('div', { class: 'score-list' });
    const paint = () => {
      const s = getScores(), mx = Math.max(10, ...s);
      rc(list, ...groups().map((g, gi) => h('div', { class: 'card score-row', style: '--gc:' + g.c },
        h('span', { class: 'e' }, g.e), h('div', null, h('b', null, g.name), h('div', { class: 'bar' }, h('i', { style: `width:${Math.max(0, s[gi]) / mx * 100}%` }))),
        h('span', { class: 'pts' }, toAr(s[gi] || 0)), btn('', '+٥', () => award(gi, 5), 'ok'), btn('', '−١', () => award(gi, -1), 'bad'))));
      const best = s.indexOf(Math.max(...s));
      if (Math.max(...s) > 0) list.prepend(h('div', { class: 'chip', style: 'background:var(--gold);color:#16131f;font-size:16px' }, '👑 المتصدر: ' + groups()[best].e + ' ' + groups()[best].name));
      arabize(list);
    };
    const on = () => paint(); D.addEventListener('scores', on);
    paint();
    modal('🏆 لوحة صدارة المجموعات — ' + curSec(), h('div', null, list, h('div', { style: 'margin-top:14px;display:flex;gap:10px' }, btn('reset', 'تصفير نقاط هذه الشعبة', () => ask('تصفير نقاط الشعبة ' + curSec() + '؟', () => { store.set('scores:' + curSec(), groups().map(() => 0)); D.dispatchEvent(new Event('scores')); }), 'bad'))), { onclose: () => D.removeEventListener('scores', on) });
  }
  /* القلم */
  let pen = null;
  function removePen() { if (pen) { pen.cv.remove(); pen.bar.remove(); pen = null; PL && PL.els && PL.els.penBtn.classList.remove('on'); } }
  function togglePen() {
    if (pen) return removePen();
    const wrap = PL.els.wrap; const cv = h('canvas', { class: 'pen', width: 1280, height: 720 }); wrap.append(cv);
    const c = cv.getContext('2d'); let color = '#ff2d55', size = 5, mode = 'pen', drawing = false;
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 1280 / r.width, (e.clientY - r.top) * 720 / r.height]; };
    cv.addEventListener('pointerdown', e => { drawing = true; cv.setPointerCapture(e.pointerId); const [x, y] = pos(e); c.beginPath(); c.moveTo(x, y); });
    cv.addEventListener('pointermove', e => { if (!drawing) return; const [x, y] = pos(e);
      c.globalCompositeOperation = mode === 'erase' ? 'destination-out' : 'source-over'; c.globalAlpha = mode === 'hl' ? .35 : 1; c.strokeStyle = color; c.lineWidth = mode === 'erase' ? 40 : mode === 'hl' ? 26 : size; c.lineCap = c.lineJoin = 'round'; c.lineTo(x, y); c.stroke(); });
    cv.addEventListener('pointerup', () => drawing = false);
    const sw = (col, m) => h('span', { class: 'sw', style: 'background:' + col, onclick: e => { color = col; mode = m || 'pen'; $$('.sw', bar).forEach(x => x.classList.remove('cur')); e.currentTarget.classList.add('cur'); } });
    const bar = h('div', { class: 'card penbar' }, sw('#ff2d55'), sw('#2563eb'), sw('#16a34a'), sw('#16131f'), sw('#ffe600', 'hl'),
      h('span', { class: 'sw', title: 'ممحاة', style: 'background:repeating-linear-gradient(45deg,#fff 0 4px,#ccc 4px 8px)', onclick: () => mode = 'erase' }),
      btn('reset', '', () => c.clearRect(0, 0, 1280, 720), 'icon', 'مسح الكل'), btn('x', '', removePen, 'icon', 'إغلاق القلم'));
    $('.sw', bar).classList.add('cur');
    (D.fullscreenElement || D.body).append(bar); pen = { cv, bar }; PL.els.penBtn.classList.add('on');
  }
  /* الاستراتيجيات */
  function alPanel(focus) {
    const L = PL.L, A = L.strategies || [], cats = COM().alCategories || [];
    const body = h('div');
    const check = h('div', { class: 'al-check' }, cats.map((c, ci) => { const n = A.filter(a => a.cat === ci + 1).length; return h('div', { class: 'c ' + (n >= 3 ? 'ok' : 'no') }, c + ': ' + toAr(n) + (n >= 3 ? ' ✔' : ' ✘')); }),
      h('div', { class: 'c ' + (A.length >= 21 ? 'ok' : 'no') }, 'المجموع: ' + toAr(A.length)));
    body.append(check);
    A.forEach(a => {
      const si = L.slides.findIndex(s => s.id === a.slide);
      const card = h('div', { class: 'card al-card', id: 'al-' + a.id },
        h('h4', null, '💡 ' + a.name, h('span', { class: 'chip' }, cats[a.cat - 1] || ''), h('span', { class: 'chip' }, a.phase || ''), si >= 0 ? h('button', { class: 'chip', style: 'cursor:pointer', onclick: () => { closeModals(); show(si); } }, '↪ الشريحة ' + toAr(si + 1)) : null),
        h('dl', null, [['الهدف', a.goal], ['المفهوم', a.concept], ['خطوات التنفيذ', (a.steps || []).map((x, j) => toAr(j + 1) + ') ' + x).join('<br>')], ['دور المعلم', a.teacher], ['دور الطالب', a.student], ['الأدوات', a.tools], ['الزمن', a.time], ['المهمة/السؤال', a.task], ['المخرج المتوقع', a.output], ['التحقق من التعلم', a.check]]
          .map(([k, v]) => v ? [h('dt', null, k), h('dd', { html: v })] : null)));
      body.append(card);
    });
    const m = modal('💡 استراتيجيات التعلم النشط في الدرس — بطاقات التنفيذ', body, { wide: true });
    if (focus) setTimeout(() => { const c = $('#al-' + focus, m); c && (c.scrollIntoView({ block: 'start' }), c.style.outline = '4px solid var(--gold)'); }, 60);
  }

  /* ======================= التصدير ======================= */
  function exportMenu() {
    modal('📤 تصدير الدرس', h('div', { style: 'display:grid;gap:12px' },
      btn('print', 'PDF / طباعة الشرائح (شريحة لكل صفحة)', () => { closeModals(); printDeck(); }, 'primary'),
      btn('exp', 'عرض PowerPoint قابل للتعديل (.pptx)', () => { closeModals(); exportPPTX(); }, 'gold'),
      btn('print', 'ملخص الدرس المختصر (صفحة واحدة)', () => { closeModals(); printOnePage(PL.L); }),
      btn('sum', 'الملخص البصري (إنفوجرافيك)', () => go('#/' + PL.id + '/summary'))));
  }
  function setPage(size) { let st = $('#pagesize'); if (!st) { st = h('style', { id: 'pagesize' }); D.head.append(st); } st.textContent = `@page{size:${size};margin:8mm}`; }
  function printDeck() {
    const L = PL.L; const deck = h('div', { class: 'print-deck' });
    L.slides.forEach((s, i) => { const w = h('div', { class: 'slide-wrap', style: 'position:relative;left:auto;top:auto;transform:none;zoom:.82;break-after:page;margin:0 auto' }); const el = buildSlide(s, L, i, true); el.classList.add('all'); w.append(el); deck.append(w); });
    stopTimers(); setPage('A4 landscape');
    const keep = app.firstChild; rc(app, deck);
    setTimeout(() => { W.print(); setTimeout(() => { rc(app, keep); fit(); }, 300); }, 500);
  }
  function printOnePage(L) {
    const info = lessonInfo(L.meta.id), vs = L.visualSummary || {};
    const terms = L.slides.filter(s => s.type === 'terms').flatMap(s => s.items);
    const pg = h('div', { class: 'sum', style: 'max-width:190mm' },
      h('div', { class: 'card', style: 'padding:14px;display:flex;align-items:center;gap:12px;margin-bottom:10px' }, h('img', { src: W.MOE_LOGO, style: 'height:46px' }), h('div', { style: 'flex:1' }, h('h2', { style: 'color:var(--unit-color)' }, 'ملخص الدرس ' + info.code + ' ' + (info.part || '') + ': ' + L.meta.title), h('small', null, CUR().teacher + ' — ' + CUR().school))),
      h('div', { class: 'card', style: 'padding:12px;margin-bottom:10px' }, h('b', null, '🎯 الأهداف'), h('ol', { style: 'margin:4px 0' }, L.meta.objectives.map(o => h('li', { html: o })))),
      h('div', { class: 'card', style: 'padding:12px;margin-bottom:10px' }, h('b', null, '📚 المصطلحات'), h('ul', { style: 'margin:4px 0' }, terms.map(t => h('li', { html: `<b>${t.term}:</b> ${t.def}` })))),
      h('div', { class: 'card', style: 'padding:12px;margin-bottom:10px' }, h('b', null, '⭐ أهم ما يجب تذكره'), h('ul', { style: 'margin:4px 0' }, (vs.remember || []).map(x => h('li', { html: x })))),
      vs.conclusion ? h('div', { class: 'card conclusion', style: 'padding:12px', html: '<b>الخلاصة:</b> ' + vs.conclusion }) : null);
    arabize(pg); setPage('A4 portrait'); const keep = app.firstChild; rc(app, pg);
    setTimeout(() => { W.print(); setTimeout(() => { rc(app, keep); PL && fit(); }, 300); }, 400);
  }
  const strip = x => String(x == null ? '' : x).replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();
  function slideText(s, L) {
    const c = COM(), out = [];
    switch (s.type) {
      case 'hook': out.push(s.q, ...s.options.map(o => '• ' + o.t), '💡 ' + s.reveal.text); break;
      case 'rules': (c.rules || []).forEach(r => out.push(r.e + ' ' + r.t + ': ' + r.d)); break;
      case 'signals': (c.signals || []).forEach(r => out.push(r.e + ' ' + r.t + ': ' + r.d)); out.push('المجموعات: ' + groups().map(g => g.e + ' ' + g.name).join('، ')); break;
      case 'title': out.push(L.meta.title, ...L.meta.objectives.map((o, j) => (j + 1) + '. ' + o)); break;
      case 'terms': s.items.forEach(t => out.push(t.term + ': ' + t.def)); break;
      case 'bullets': (s.points || []).forEach(p => out.push('• ' + (p.h ? p.h + ': ' : '') + p.t)); break;
      case 'diagram': (s.labels || []).forEach(l => out.push('• ' + l.t + (l.d ? ': ' + l.d : ''))); if (s.side) out.push(s.side); break;
      case 'compare': s.cols.forEach(col => { out.push('◆ ' + col.h); col.items.forEach(it => out.push('   - ' + (it.k ? it.k + ': ' : '') + (it.t || it))); }); break;
      case 'flip': s.cards.forEach(x => out.push('• ' + x.front + ': ' + x.back)); break;
      case 'steps': s.items.forEach((x, j) => out.push((j + 1) + '. ' + x.h + ': ' + x.t)); break;
      case 'table': out.push(s.head.join(' | '), ...s.rows.map(r => r.join(' | '))); break;
      case 'think': out.push('🤔 ' + s.q, '💡 ' + s.answer); break;
      case 'group': case 'hero': out.push(s.q); (s.options || []).forEach(o => out.push((o.k === s.correctKey ? '✔ ' : '○ ') + o.t)); if (s.answer) out.push('✔ ' + s.answer); break;
      case 'quiz': case 'exit': (s.prompts || []).forEach(p => out.push('• ' + p)); (s.questions || []).forEach((q, j) => out.push((j + 1) + '. ' + q.q + ' ← ' + (q.kind === 'tf' ? (q.correctKey === 't' ? 'صواب' : 'خطأ') : q.kind === 'text' ? q.answer : (q.options.find(o => o.k === q.correctKey) || {}).t))); break;
      case 'sort': s.cats.forEach(ct => out.push('◆ ' + ct.name + ': ' + s.items.filter(i => i.cat === ct.id).map(i => i.t).join('، '))); break;
      case 'match': s.pairs.forEach(p => out.push('• ' + p.a + ' ↔ ' + p.b)); break;
      case 'done': out.push(s.msg || 'أحسنتم!'); break;
      case 'final': s.rounds.forEach(r => { out.push('◆ ' + r.name); (r.cats ? r.cats.flatMap(ct => ct.qs) : r.qs).slice(0, 6).forEach(q => out.push('   - ' + q.q)); }); break;
      case 'who': out.push(...s.clues.map((c, j) => 'دليل ' + (j + 1) + ': ' + c), '✔ ' + answerOf(s)); break;
      case 'doctors': s.patients.forEach(p => out.push('• ' + p.t.replace(/\[([^|\]]+)\|([^\]]+)\]/g, '$2'))); break;
      case 'order': s.items.forEach((x, j) => out.push((j + 1) + '. ' + x)); break;
      case 'box': s.boxes.forEach((b, j) => out.push((j + 1) + '. ' + (b.q || b.bonus))); break;
      case 'hotspot': s.targets.forEach(t => out.push('• ' + t.name + (t.info ? ': ' + t.info : ''))); break;
      case 'memory': s.pairs.forEach(p => out.push('• ' + p.a + ' ↔ ' + p.b)); break;
      case 'race': s.qs.forEach((q, j) => out.push((j + 1) + '. ' + q.q + ' ← ' + answerOf(q))); break;
      case 'end': out.push(...s.summary.map(x => '• ' + x), '🚀 ' + s.teaser); break;
      default: if (s.text) out.push(s.text);
    }
    return out.map(strip).filter(Boolean);
  }
  async function exportPPTX() {
    toast('⏳ جارٍ إنشاء ملف PowerPoint…');
    try { await loadScript('lib/pptxgen.bundle.js'); } catch (e) { return toast('تعذر تحميل مكتبة PowerPoint', 'bad'); }
    const L = PL.L, info = lessonInfo(L.meta.id), u = unitOf(info.unit), col = (u.color || '#5b5bf7').replace('#', '');
    const p = new W.PptxGenJS(); p.layout = 'LAYOUT_WIDE'; p.rtlMode = true; p.title = L.meta.title; p.author = CUR().teacher;
    L.slides.forEach((s, i) => {
      const sl = p.addSlide(); sl.background = { color: 'FFFDF7' };
      sl.addShape(p.ShapeType.rect, { x: 0, y: 0, w: 13.33, h: .35, fill: { color: col } });
      sl.addText(strip(kickOf(s)), { x: 9.6, y: .5, w: 3.4, h: .45, fontSize: 14, bold: true, color: 'FFFFFF', fill: { color: col }, align: 'center', rtlMode: true, fontFace: 'Tahoma' });
      sl.addText(strip(T[s.type] && T[s.type].head ? (T[s.type].head(s, { L }) || {}).title : s.title), { x: .4, y: 1.0, w: 12.5, h: .8, fontSize: 30, bold: true, color: '16131F', align: 'right', rtlMode: true, fontFace: 'Tahoma' });
      const lines = slideText(s, L);
      sl.addText(lines.map(t => ({ text: t, options: { breakLine: true } })), { x: .5, y: 1.9, w: 12.3, h: 4.7, fontSize: lines.length > 9 ? 14 : 18, color: '222222', align: 'right', rtlMode: true, valign: 'top', fontFace: 'Tahoma', paraSpaceAfter: 6 });
      sl.addShape(p.ShapeType.rect, { x: 0, y: 6.95, w: 13.33, h: .55, fill: { color: 'F1EDE4' }, line: { color: '16131F', width: 1.5 } });
      sl.addText(CUR().teacher + ' — ' + (i + 1) + ' / ' + L.slides.length, { x: 3, y: 7.0, w: 9.9, h: .45, fontSize: 12, color: '444444', align: 'right', rtlMode: true, fontFace: 'Tahoma' });
      if (W.MOE_LOGO) sl.addImage({ data: W.MOE_LOGO, x: .2, y: 7.0, w: 1.65, h: .44 });
    });
    await p.writeFile({ fileName: `${info.code} ${info.part || ''} ${L.meta.title}.pptx` });
    toast('✅ تم إنشاء ملف PowerPoint');
  }

  /* ======================= المحرر الحي ======================= */
  function editorTool() {
    if (!store.sget('editorOK')) {
      if (W.STUDENTS_LOCKED === false) store.sset('editorOK', 1);
      else return ask('أدخل رمز المعلم لفتح المحرر:', v => { if (!W.PF || !W.PF.teacherUnlock) return toast('تعذّر التحقق', 'bad'); W.PF.teacherUnlock(v, true).then(ok => { if (!ok) return toast('رمز غير صحيح', 'bad'); store.sset('editorOK', 1); editorTool(); }); }, true);
    }
    const L = PL.L, s = L.slides[PL.idx];
    const ta = h('textarea', { spellcheck: 'false' }); ta.value = JSON.stringify(s, (k, v) => typeof v === 'function' ? undefined : v, 2);
    const apply = () => {
      try {
        const nv = JSON.parse(ta.value); const merged = Object.assign({}, s, nv); L.slides[PL.idx] = merged;
        const ov = store.get('edit:' + PL.id, {}); ov[s.id] = nv; store.set('edit:' + PL.id, ov);
        closeModals(); show(PL.idx); toast('✅ تم حفظ التعديل على هذا الجهاز');
      } catch (e) { toast('خطأ في الصيغة: ' + e.message, 'bad'); }
    };
    modal('✏️ المحرر الحي — الشريحة ' + toAr(PL.idx + 1), h('div', { class: 'editor', style: 'display:grid;gap:10px' }, ta,
      h('div', { style: 'display:flex;gap:10px;flex-wrap:wrap' }, btn('', 'حفظ وتطبيق', apply, 'primary'), btn('exp', 'تنزيل ملف الدرس المعدّل', () => download(PL.id + '.js', serializeLesson(L), 'text/javascript'), 'gold'),
        btn('reset', 'إلغاء كل تعديلات الدرس', () => ask('حذف جميع التعديلات المحفوظة لهذا الدرس؟', () => { store.set('edit:' + PL.id, null); location.reload(); }), 'bad'))), { wide: true });
  }
  function ser(v, ind = '') {
    const n = ind + '  ';
    if (typeof v === 'function') return v.toString();
    if (Array.isArray(v)) return v.length ? '[\n' + v.map(x => n + ser(x, n)).join(',\n') + '\n' + ind + ']' : '[]';
    if (v && typeof v === 'object') { const ks = Object.keys(v).filter(k => !k.startsWith('__')); return '{\n' + ks.map(k => n + JSON.stringify(k) + ': ' + ser(v[k], n)).join(',\n') + '\n' + ind + '}'; }
    return JSON.stringify(v);
  }
  const serializeLesson = L => `/* ملف بيانات الدرس — عُدّل عبر المحرر الحي */\nwindow.LESSONS = window.LESSONS || {};\nwindow.LESSONS[${JSON.stringify(L.meta.id)}] = ${ser(L)};\n`;
  function download(name, text, type) { const a = h('a', { href: URL.createObjectURL(new Blob(['﻿' + text], { type })), download: name }); D.body.append(a); a.click(); setTimeout(() => a.remove(), 100); }

  /* ======================= الملخص البصري ======================= */
  async function renderSummary(id) {
    let L; try { L = await getLesson(id); } catch (e) { return renderError(e); }
    const info = lessonInfo(id), u = unitOf(info.unit); setUnitColor(u); applyTheme2(L.meta.theme); const v = L.visualSummary || {};
    D.title = 'الملخص البصري — ' + L.meta.title;
    const n = k => h('span', { class: 'n' }, toAr(k));
    const card = (cls, k, title, ...kids) => h('section', { class: 'card ' + cls }, h('h3', null, n(k), title), ...kids);
    const tip = h('div', { class: 'hs-tip' }, '👆 اضغط على النقاط المضيئة لعرض شرح كل جزء');
    let diag = null;
    if (v.diagram) {
      const [Wd, Ht] = v.diagram.vb || [800, 450];
      const bx = h('div', { class: 'hs-box', html: v.diagram.art });
      (v.diagram.spots || []).forEach((sp, j) => bx.append(h('button', { class: 'hs', style: `left:${sp.x / Wd * 100}%;top:${sp.y / Ht * 100}%;transform:translate(-50%,-50%)`, title: strip(sp.t), onclick: () => { tip.innerHTML = `<b>${sp.t}:</b> ${sp.d}`; arabize(tip); sfx.click(); } }, toAr(j + 1))));
      diag = card('w4', 8, v.diagram.title || 'المخطط التوضيحي', bx, tip);
    }
    const page = h('main', { class: 'sum sum-page' },
      h('div', { class: 'sum-print-head card', style: 'padding:10px;align-items:center;gap:12px;margin-bottom:10px' }, h('img', { src: W.MOE_LOGO, style: 'height:40px' }), h('b', null, CUR().teacher + ' — ' + CUR().school)),
      h('section', { class: 'card sum-hero' },
        h('div', null, h('span', { class: 'chip', style: 'color:var(--text)' }, 'الدرس ' + info.code + ' ' + (info.part || '') + ' — صفحات الكتاب ' + info.pages), h('h1', { style: 'margin-top:10px' }, L.meta.title),
          h('div', { class: 'mi', html: '<b>💡 الفكرة الرئيسية:</b> ' + (v.mainIdea || '') })),
        h('div', { class: 'art', html: v.heroArt || '' })),
      h('div', { class: 'bento' },
        card('w2', 3, 'المفاهيم والمصطلحات', h('div', { class: 'concepts' }, (v.concepts || []).map(c => h('span', { class: 'chip' }, c)))),
        card('w4 defs', 4, 'التعريفات العلمية', (v.defs || []).map((d, j) => h('details', { open: j < 2 ? true : null }, h('summary', { html: d.t }), h('p', { html: d.d })))),
        card('w3', 5, v.functionsTitle || 'الوظائف والمكونات', h('div', { class: 'fn-grid' }, (v.functions || []).map(f => h('div', { class: 'fn' }, icBox(f.icon), h('b', { html: f.h }), h('span', { html: f.t }))))),
        card('w3', 6, (v.process && v.process.title) || 'المراحل والعمليات', h('div', { class: 'flow' }, ((v.process && v.process.steps) || []).map((s, j) => h('div', { class: 'f' }, h('div', { class: 'n' }, toAr(j + 1)), h('b', { html: s.h }), h('div', { html: s.t }))))),
        v.compare ? card('w6', 7, v.compare.title || 'مقارنات وعلاقات', h('table', { class: 'tbl' }, h('thead', null, h('tr', null, v.compare.head.map(x => h('th', { html: x })))), h('tbody', null, v.compare.rows.map(r => h('tr', null, r.map(c => h('td', { html: c }))))))) : null,
        diag,
        card('w2 remember', 9, 'تذكّر جيداً ⭐', h('ul', null, (v.remember || []).map(x => h('li', { html: x })))),
        h('section', { class: 'card w6 conclusion' }, h('h3', { style: 'color:#16131f' }, n(10), 'الخلاصة النهائية'), h('p', { style: 'font-size:18px;font-weight:700', html: v.conclusion || '' }))));
    const extra = h('div', { style: 'display:flex;gap:8px' }, h('a', { class: 'btn', href: '#/' + id + '/1', html: ic('play') + '<span class="lb">الحصة</span>' }), h('a', { class: 'btn', href: '#/' + id + '/hw/1', html: ic('game') + '<span class="lb">الواجب</span>' }),
      btn('print', 'حفظ/طباعة (A4)', () => { $$('details').forEach(d => d.open = true); setPage('A4 portrait'); W.print(); }, 'gold'));
    rc(app, topbar(extra), page); arabize(page);
  }

  /* ======================= الواجبات المُلعّبة ======================= */
  async function renderHW(id, part) {
    let L; try { L = await getLesson(id); } catch (e) { return renderError(e); }
    const info = lessonInfo(id), u = unitOf(info.unit); setUnitColor(u); applyTheme2(L.meta.theme);
    const hw = L.homeworks && L.homeworks['part' + part]; if (!hw) return renderError(new Error('الواجب غير متاح بعد'));
    D.title = hw.title + ' — ' + L.meta.title;
    const main = h('main', { class: 'hw' });
    const extra = h('div', { style: 'display:flex;gap:8px' }, h('a', { class: 'btn', href: '#/' + id + '/hw/' + (part === 1 ? 2 : 1), html: ic('game') + `<span class="lb">الواجب ${part === 1 ? '٢' : '١'}</span>` }), h('a', { class: 'btn', href: '#/' + id + '/summary', html: ic('sum') + '<span class="lb">الملخص</span>' }));
    rc(app, topbar(extra), main);
    const GMx = W.GM && W.GM.names ? W.GM : null;
    let who = store.sget('student', null);
    if (GMx && (!who || !who.i)) { const g = GMx.who(); who = g && g.i ? { sec: g.sec, i: g.i, name: g.name, real: g.real } : null; }
    if (!who || (GMx && !who.i)) gate(); else intro(who);

    function gate() {
      const sSel = h('select', { class: 'input' }, h('option', { value: '' }, '— اختر الشعبة —'), secs().map(x => h('option', { value: x }, x)));
      const nSel = h('select', { class: 'input', disabled: true }, h('option', { value: '' }, '— اختر اسمك —'));
      let R = { names: [], real: false };
      sSel.onchange = () => { R = GMx ? GMx.names(sSel.value) : { names: STU()[sSel.value] || [], real: !W.STUDENTS_LOCKED || !!W.STUDENTS_PUBLIC }; const ns = R.names; rc(nSel, h('option', { value: '' }, ns.length ? '— اختر اسمك —' : 'لا توجد أسماء لهذه الشعبة'), ...ns.map((x, k) => h('option', { value: String(k + 1) }, x))); nSel.disabled = !ns.length; if (nick) nick.style.display = R.real ? 'none' : ''; };
      const nick = W.STUDENTS_LOCKED && !W.STUDENTS_PUBLIC ? h('input', { class: 'input', maxlength: 30, placeholder: 'اسمك الأول (اختياري)', 'aria-label': 'اسمك الأول' }) : null;
      const go2 = btn('play', 'ادخل إلى الواجب', () => { if (!sSel.value || !nSel.value) return toast(W.STUDENTS_LOCKED && !W.STUDENTS_PUBLIC ? 'اختر الشعبة ثم رقمك في الكشف' : 'اختر الشعبة ثم اسمك أولاً', 'bad'); const nk = !R.real && nick && nick.value.trim().replace(/[<>"'&]/g, '').slice(0, 30); const i = +nSel.value, nm = R.names[i - 1] || nSel.value; const w = { sec: sSel.value, i, real: !!R.real, name: nm + (nk ? ' — ' + nk : '') }; store.sset('student', w); if (GMx) GMx.setWho({ sec: w.sec, i, name: nm, real: !!R.real }); intro(w); }, 'primary');
      rc(main, h('div', { class: 'card gate' }, h('div', { style: 'font-size:60px' }, '🎮'), h('h2', null, hw.title), h('p', null, 'الدرس ' + info.code + ' ' + (info.part || '') + ': ' + L.meta.title),
        h('div', { class: 'row' }, sSel, nSel), nick, W.STUDENTS_LOCKED && !W.STUDENTS_PUBLIC ? h('p', { style: 'opacity:.8;font-size:.9em' }, '🔒 لحماية خصوصيتكم لا تُعرض أسماء الطلاب علناً؛ اختر رقمك في كشف الشعبة.') : null, go2)); arabize(main);
    }
    function intro(w) {
      const GT = { hearts: ['❤️ تحدي القلوب والمراحل', 'لديك ٣ قلوب؛ كل إجابة خاطئة تُفقدك قلباً. اجمع أكبر عدد من نقاط الخبرة!'], race: ['🏁 سباق المعرفة', 'لكل سؤال وقت محدد؛ كلما أسرعت زادت مكافأة الوقت.'], path: ['🧭 مغامرة المسار العلمي', 'تقدّم محطة بعد محطة حتى تصل إلى نهاية المسار.'], match: ['🧩 لعبة مطابقة المفاهيم', 'طابق وصنّف المفاهيم بدقة لتحصل على أعلى النقاط.'] };
      const g = GT[hw.gameType] || GT.hearts;
      rc(main, h('div', { class: 'card gate' }, h('h2', null, 'أهلاً يا ' + w.name + ' 👋'), h('div', { class: 'chip tag-unit', style: 'justify-self:center' }, 'الشعبة ' + w.sec),
        h('h3', { style: 'font-size:26px' }, g[0]), h('p', { style: 'font-size:18px', html: (hw.intro || '') + '<br>' + g[1] }),
        h('p', { style: 'color:var(--text-muted)' }, 'عدد الأسئلة: ' + toAr(hw.questions.length) + ' — زر التلميح 💡 يخصم ٥ نقاط خبرة.'),
        h('div', { style: 'display:flex;gap:10px;justify-content:center' }, btn('play', 'ابدأ اللعبة', () => play(w), 'primary'), btn('reset', 'لست ' + w.name + '؟', () => { store.sset('student', null); if (GMx) GMx.setWho(null); gate(); }))));
      arabize(main);
    }
    function play(w) {
      const qs = hw.questions; let i = 0, xp = 0, streak = 0, best = 0, hearts = 3, correct = 0, tmr = null; const mistakes = [], marks = [];
      const hud = h('div', { class: 'card hud' }); const qbox = h('div'); const path = h('div', { class: 'pathmap' });
      rc(main, hud, hw.gameType === 'path' ? path : null, qbox);
      cleanup.push(() => clearInterval(tmr));
      const paintHud = (tl) => {
        rc(hud, h('span', { class: 'st' }, '⭐ ' + toAr(xp) + ' XP'), h('span', { class: 'st' }, '🔥 ' + toAr(streak)),
          hw.gameType === 'hearts' ? h('span', { class: 'hearts' }, [0, 1, 2].map(k => h('span', { class: k < hearts ? '' : 'lost' }, '❤️'))) : null,
          tl != null ? h('span', { class: 'st', style: tl <= 5 ? 'color:var(--error)' : '' }, '⏱️ ' + toAr(tl)) : null,
          h('div', { class: 'bar' }, h('i', { style: `width:${i / qs.length * 100}%` })), h('span', { class: 'st' }, toAr(i) + '/' + toAr(qs.length)));
        if (hw.gameType === 'path') rc(path, ...qs.flatMap((q, k) => [h('i', { class: k < i ? (marks[k] ? 'done' : 'miss') : k === i ? 'cur' : '' }, toAr(k + 1)), k < qs.length - 1 ? h('b') : null]));
      };
      const answered = (ok, q, chosenTxt) => {
        clearInterval(tmr); marks[i] = ok;
        if (ok) { correct++; streak++; best = Math.max(best, streak); xp += 10 + Math.min(streak - 1, 5) * 2 + (q.__bonus || 0); }
        else { streak = 0; hearts--; mistakes.push({ q: q.q, chosen: chosenTxt, right: rightText(q), why: q.explanationRight || '' }); }
        i++; paintHud();
      };
      const rightText = q => q.kind === 'tf' ? (q.correctKey === 't' ? 'صواب' : 'خطأ') : q.options ? (q.options.find(o => o.k === q.correctKey) || {}).t : (q.kind === 'sort' ? 'التصنيف الصحيح' : 'المطابقة الصحيحة');
      const nextBtn = () => btn('prev', i >= qs.length || (hw.gameType === 'hearts' && hearts <= 0) ? 'عرض النتيجة' : 'السؤال التالي', () => (i >= qs.length || (hw.gameType === 'hearts' && hearts <= 0)) ? finish() : ask(), 'primary');
      function ask() {
        const q = qs[i]; paintHud(); let hintUsed = false; q.__bonus = 0;
        const fbx = h('div'); const hint = btn('hint', 'تلميح', () => { if (hintUsed) return; hintUsed = true; xp = Math.max(0, xp - 5); paintHud(tl); fbx.prepend(h('div', { class: 'fb', style: 'background:var(--unit-soft)', html: '💡 ' + (q.hint || 'راجع الملخص البصري لهذا الجزء.') })); arabize(fbx); }, 'gold');
        let tl = null;
        if (hw.gameType === 'race') { tl = q.time || 25; tmr = setInterval(() => { tl--; paintHud(tl); if (tl <= 5 && tl > 0) sfx.tick(); if (tl <= 0) { clearInterval(tmr); sfx.bad(); lock(); answered(false, q, 'انتهى الوقت'); rc(fbx, h('div', { class: 'fb bad', html: '⏰ انتهى الوقت! الإجابة الصحيحة: <b>' + rightText(q) + '</b><br>' + (q.explanationRight || '') }), nextBtn()); arabize(fbx); } }, 1000); paintHud(tl); }
        let lockFn = () => { };
        const lock = () => lockFn();
        const card = h('div', { class: 'card gq' }, h('div', { style: 'display:flex;justify-content:space-between;gap:8px;align-items:center' }, h('span', { class: 'chip tag-unit' }, 'السؤال ' + toAr(i + 1)), hint), h('div', { class: 'qtext', html: q.q }));
        if (q.kind === 'sort' || q.kind === 'match') {
          const fake = Object.assign({ id: 'hw' + i }, q); const el = (q.kind === 'sort' ? T.sort : T.match).render(fake, {});
          card.append(el);
          const done = h('div', null, btn('', '✔ أنهيت النشاط', () => { if (q.kind === 'sort') { const cb = $$('button', el).find(b => b.textContent.includes('تحقق')); cb && cb.click(); } const bad = $$('.tk.bad', el).length, okc = $$('.tk.ok', el).length, total = q.kind === 'sort' ? q.items.length : q.pairs.length * 2; const ok = bad === 0 && okc >= total; answered(ok, q, ok ? '' : 'تصنيف/مطابقة غير مكتملة'); rc(done, h('div', { class: 'fb ' + (ok ? 'ok' : 'bad'), html: (ok ? '🎉 ممتاز! ' : '❌ لم يكتمل بشكل صحيح. ') + (q.explanationRight || '') }), nextBtn()); arabize(done); }, 'primary'));
          card.append(done);
        } else {
          const list = q.kind === 'tf' ? [{ k: 't', t: 'صواب' }, { k: 'f', t: 'خطأ' }] : shuffle(q.options, i * 31 + 5);
          const box = h('div', { class: 'opts' });
          lockFn = () => $$('.opt', box).forEach(x => { x.disabled = true; if (x.dataset.k === q.correctKey) x.classList.add('ok'); else x.classList.add('dim'); });
          list.forEach(o => box.append(h('button', { class: 'opt', 'data-k': o.k, onclick: e => {
            if (box.dataset.done) return; box.dataset.done = 1; const ok = o.k === q.correctKey; if (hw.gameType === 'race' && ok) q.__bonus = Math.max(0, tl || 0); lock(); if (!ok) e.currentTarget.classList.replace('dim', 'bad');
            ok ? (sfx.ok(), streak >= 2 && confetti(50)) : sfx.bad(); answered(ok, q, o.t);
            rc(fbx, h('div', { class: 'fb ' + (ok ? 'ok' : 'bad'), html: ok ? '🎉 <b>إجابة صحيحة!</b> ' + (q.explanationRight || '') : '❌ <b>لماذا إجابتك غير صحيحة؟</b> ' + ((q.wrongReasons || {})[o.k] || 'هذا الخيار لا يتفق مع ما درسته في الكتاب.') + '<br>✅ <b>الإجابة الصحيحة:</b> ' + rightText(q) + ' — ' + (q.explanationRight || '') }), nextBtn()); arabize(fbx);
          } }, h('span', { class: 'k' }, q.kind === 'tf' ? (o.k === 't' ? '✔' : '✘') : '•'), h('span', { html: o.t }))));
          card.append(box);
        }
        card.append(fbx); rc(qbox, card); arabize(card);
      }
      function finish() {
        clearInterval(tmr); paintHud();
        const pct = Math.round(correct / qs.length * 100);
        const medal = pct >= 90 ? ['ذهبي', '#ffd54a', '#f59e0b', '🥇'] : pct >= 70 ? ['فضي', '#f1f5f9', '#94a3b8', '🥈'] : pct >= 50 ? ['برونزي', '#fdba74', '#c2410c', '🥉'] : ['المحاولة', '#c7d2fe', '#6366f1', '🎖️'];
        const date = new Date().toISOString().slice(0, 10);
        const code = hash([w.name, w.sec, id, part, correct, xp, date].join('|'));
        const rec = { date, sec: w.sec, name: w.name, lesson: id, title: L.meta.title, part, correct, total: qs.length, pct, xp, streak: best, code };
        const log = store.get('results', []); log.push(rec); store.set('results', log);
        const txt = `🎮 ${hw.title}\n👤 ${w.name} — ${w.sec}\n📘 ${L.meta.title}\n✅ ${correct}/${qs.length} (${pct}%) — ⭐ ${xp} XP\n🏅 وسام ${medal[0]} — كود التحقق: ${code}`;
        const tok = GMx && w.i ? GMx.rpTok({ name: w.name, sec: w.sec, i: w.i, L: id, g: 'hw' + part, score: pct, cor: correct, tot: qs.length, pts: xp, secs: 0, mode: 'off', t: Date.now() }) : '';
        const sendTxt = txt + (tok ? '\nرمز النتيجة (لا تعدّله):\n' + tok : '');
        if (pct >= 70) { confetti(); sfx.win(); }
        rc(main, h('div', { class: 'card result' }, h('div', { class: 'badge', html: MEDAL(medal[1], medal[2]) }), h('h2', { style: 'font-size:32px;color:var(--unit-color)' }, medal[3] + ' وسام ' + medal[0]),
          h('div', { style: 'font-size:20px;font-weight:800' }, w.name + ' — الشعبة ' + w.sec), h('div', { style: 'font-size:18px' }, hw.title + ' | ' + L.meta.title),
          h('div', { style: 'display:flex;gap:10px;justify-content:center;flex-wrap:wrap' }, h('span', { class: 'chip' }, '✅ ' + correct + ' / ' + qs.length), h('span', { class: 'chip' }, '📊 ' + pct + '%'), h('span', { class: 'chip' }, '⭐ ' + xp + ' XP'), h('span', { class: 'chip' }, '🔥 أطول سلسلة ' + best)),
          h('div', null, 'كود التحقق: ', h('span', { class: 'code ltr' }, code)),
          GMx && w.i && W.PF && W.PF.resultQR ? W.PF.resultQR({ name: w.name, sec: w.sec, i: w.i, L: id, g: 'hw' + part, score: pct, cor: correct, tot: qs.length, pts: xp, secs: 0, mode: 'off', t: Date.now() }) : null,
          mistakes.length ? h('div', { class: 'mist' }, h('b', null, '📌 راجع هذه الأخطاء:'), h('ol', null, mistakes.map(m => h('li', { html: `${m.q}<br>✘ إجابتك: ${m.chosen || '—'} — ✔ الصحيح: <b>${m.right}</b><br><small>${m.why}</small>` })))) : h('div', { class: 'fb ok' }, '🌟 لا أخطاء! أداء مثالي.'),
          h('div', { style: 'display:flex;gap:10px;justify-content:center;flex-wrap:wrap' }, btn('', '📨 أرسل نتيجتك للمعلم (نسخ)', () => { (navigator.clipboard ? navigator.clipboard.writeText(sendTxt) : Promise.reject()).then(() => toast('✔ نُسخت — الصقها في محادثة معلمك على Teams'), () => modal('انسخ النتيجة وأرسلها لمعلمك', h('textarea', { class: 'input', style: 'width:100%;min-height:180px' }, sendTxt))); }, 'primary'),
            navigator.share ? btn('', '📤 مشاركة (Teams / واتساب)', () => navigator.share({ text: sendTxt }).catch(() => { })) : null,
            btn('reset', 'إعادة المحاولة', () => play(w)), btn('exp', 'تصدير سجل النتائج', showResultsLog))));
        arabize(main);
      }
      ask();
    }
  }
  function showResultsLog() {
    const log = store.get('results', []);
    const csv = () => '﻿' + ['التاريخ,الشعبة,الطالب,الدرس,العنوان,الواجب,الصحيح,المجموع,النسبة,XP,الكود'].concat(log.map(r => [r.date, r.sec, r.name, r.lesson, r.title, r.part, r.correct, r.total, r.pct, r.xp, r.code].map(x => `"${String(x).replace(/"/g, '""')}"`).join(','))).join('\n');
    modal('📊 سجل نتائج الواجبات على هذا الجهاز', h('div', { style: 'display:grid;gap:12px' },
      h('p', null, 'عدد السجلات: ' + toAr(log.length) + '. يُحفظ السجل في متصفح هذا الجهاز؛ يرسل الطالب كود التحقق ويصدّر المعلم السجل من جهازه.'),
      log.length ? h('table', { class: 'tbl' }, h('thead', null, h('tr', null, ['الطالب', 'الشعبة', 'الدرس', 'الواجب', 'النسبة', 'الكود'].map(x => h('th', null, x)))), h('tbody', null, log.slice(-30).reverse().map(r => h('tr', null, h('td', null, r.name), h('td', null, r.sec), h('td', null, r.title), h('td', null, r.part), h('td', null, r.pct + '%'), h('td', { class: 'ltr' }, r.code))))) : null,
      h('div', { style: 'display:flex;gap:10px;flex-wrap:wrap' }, btn('exp', 'تصدير CSV', () => download('نتائج-الواجبات.csv', csv().slice(1), 'text/csv'), 'primary'), btn('exp', 'تصدير JSON', () => download('نتائج-الواجبات.json', JSON.stringify(log, null, 2), 'application/json')),
        btn('reset', 'مسح السجل', () => ask('مسح جميع النتائج المحفوظة على هذا الجهاز؟', () => { store.set('results', []); closeModals(); }), 'bad'))), { wide: true });
  }

  /* ======================= وضع المراجعة ======================= */
  async function renderReview(uid) {
    const u = unitOf(uid); if (!u) return renderHome(); setUnitColor(u);
    const ls = CUR().lessons.filter(l => l.unit === uid && l.status === 'ready');
    const main = h('main', { class: 'rv' }, h('div', { class: 'card', style: 'padding:18px;margin-bottom:18px;background:var(--unit-color);color:#fff' }, h('h1', { style: 'font-size:34px' }, '📚 وضع المراجعة — الفصل ' + u.num + ': ' + u.title), h('p', null, 'مصطلحات الفصل مرتبة حسب الدرس، مع أسئلة مراجعة سريعة: اضغط على السؤال لإظهار الإجابة أو إخفائها.')));
    const fsb = btn('fs', 'ملء الشاشة', () => D.fullscreenElement ? D.exitFullscreen() : D.documentElement.requestFullscreen && D.documentElement.requestFullscreen());
    rc(app, topbar(fsb), main);
    for (const l of ls) {
      let L; try { L = await getLesson(l.id); } catch (e) { continue; }
      let terms = L.slides.filter(s => s.type === 'terms').flatMap(s => s.items);
      let qs = L.slides.filter(s => s.type === 'quiz' || s.type === 'group').flatMap(s => s.questions || [s]);
      if (L.meta.engine === 'v3') { terms = ((L.visualSummary || {}).defs || []).map(d => ({ term: d.t, def: d.d }));
        qs = ['part1', 'part2'].flatMap(p => ((L.homeworks || {})[p] || {}).questions || []).filter(q => !q.kind || q.kind === 'mcq' || q.kind === 'tf'); }
      main.append(h('section', { class: 'card rv-sec' }, h('h2', { style: 'color:var(--unit-color);margin-bottom:10px' }, 'الدرس ' + l.code + ' ' + (l.part || '') + ': ' + l.title),
        h('div', { class: 'rv-terms' }, terms.map(t => h('div', { class: 'box' }, h('b', { style: 'color:var(--unit-color)' }, t.term), h('div', { style: 'font-size:15px', html: t.def })))),
        qs.map(q => h('div', { class: 'rv-q', onclick: e => e.currentTarget.classList.toggle('open') }, h('div', { html: '❓ ' + q.q }), h('div', { class: 'a', html: '✔ ' + (q.kind === 'tf' ? (q.correctKey === 't' ? 'صواب' : 'خطأ') : q.kind === 'text' ? q.answer : (q.options.find(o => o.k === q.correctKey) || {}).t) + (q.why ? ' — ' + q.why : '') })))));
    }
    arabize(main);
    const onClick = e => { if (!D.fullscreenElement || e.target.closest('.rv-q,button,a')) return; const x = e.clientX; if (x > innerWidth * 2 / 3) W.scrollBy({ top: innerHeight * .8, behavior: 'smooth' }); else if (x < innerWidth / 3) W.scrollBy({ top: -innerHeight * .8, behavior: 'smooth' }); };
    D.addEventListener('click', onClick); cleanup.push(() => D.removeEventListener('click', onClick));
  }

  function renderError(e) {
    rc(app, topbar(), h('main', { class: 'home' }, h('div', { class: 'card', style: 'padding:30px;text-align:center' }, h('h2', null, '⚠️ ' + e.message), h('p', null, 'تأكد من وجود ملف الدرس في مجلد data.'), h('a', { class: 'btn primary', href: '#/' }, 'العودة للرئيسية'))));
  }

  /* ======================= الإقلاع ======================= */
  function boot() {
    applyTheme();
    matchMedia('(prefers-color-scheme: dark)').addEventListener && matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (!store.get('theme', null)) applyTheme(); });
    D.body.append(app); W.addEventListener('hashchange', route); route();
  }
  const setSound = v => { soundOn = !!v; store.set('sound', soundOn); };
  W.SCI = { setSound, soundOn: () => soundOn, tone, toAr, h, rc, $, $$, sfx, confetti, toast, modal, ask, closeModals, store, arabize, shuffle, norm, ic, btn, groups, getScores, award, curSec, secs, secSelect, go, wheelTool, lessonInfo, unitOf, CUR, COM, STU, app, onCleanup: f => cleanup.push(f), sound: () => soundOn, version: '3.0' };
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot); else boot();
})();
