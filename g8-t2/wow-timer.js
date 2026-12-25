/* =====================================================
   wow-timer.js — المؤقتات العلمية السينمائية (مستقل بلا اعتماديات)
   أشكال: حلقة • مكثّف طاقة • عدّاد سرعة ليزري • موشور ضوئي • ساعة رملية
   آخر ١٠ ثوانٍ: نبض لوني وصوتي يتسارع بهدوء. يعمل في المنصة وفي عروض إصدار الزيارات.
   الاستخدام: WOWT.open(ثوانٍ, { layer, scene })
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document;
  if (W.WOWT) return;
  const AR = s => String(s).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const ST = {
    get(k, d) { try { const v = localStorage.getItem('wowt:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('wowt:' + k, JSON.stringify(v)); } catch (e) { } }
  };
  const STYLES = [
    ['ring', '⭕', 'حلقة'], ['cap', '🔋', 'مكثّف طاقة'], ['speed', '🎯', 'عدّاد ليزري'], ['prism', '🔺', 'موشور ضوئي'], ['glass', '⏳', 'ساعة رملية']
  ];
  const AUTO = { light: 'prism', wave: 'prism', sound: 'cap', motion: 'speed', sky: 'glass', smog: 'glass' };
  const styleFor = scene => { const s = ST.get('style', 'auto'); return s === 'auto' ? (AUTO[scene] || 'cap') : s; };
  /* صوت خافت */
  let ac = null;
  const muted = () => { try { if (W.SCI && W.SCI.soundOn) return !W.SCI.soundOn(); } catch (e) { } return ST.get('mute', false); };
  const beep = (f, d, v = .06, type = 'sine', at = 0) => {
    if (muted()) return;
    try {
      ac = ac || new (W.AudioContext || W.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .05);
    } catch (e) { }
  };
  const heart = left => { if (left <= 5) { beep(140, .16, .09); beep(120, .14, .07, 'sine', .18); } else beep(150, .18, .06); beep(880 + (10 - left) * 40, .05, .02, 'triangle'); };
  const done = () => { [0, .18, .36].forEach(t => beep(988, .16, .07, 'triangle', t)); beep(659, .7, .07, 'triangle', .56); };

  /* ---------- رسوم الأشكال (SVG 300×300) ---------- */
  const SPEC = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6'];
  const svgs = {
    ring: () => `<svg viewBox="0 0 300 300"><defs><linearGradient id="wtR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#facc15"/><stop offset="1" stop-color="#22d3ee"/></linearGradient></defs>
      <circle cx="150" cy="150" r="118" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="18"/>
      <circle class="wt-arc" cx="150" cy="150" r="118" fill="none" stroke="url(#wtR)" stroke-width="18" stroke-linecap="round" transform="rotate(-90 150 150)" stroke-dasharray="741.4" stroke-dashoffset="0" filter="drop-shadow(0 0 10px #22d3ee)"/>
      ${Array.from({ length: 60 }, (_, i) => { const a = i * 6 * Math.PI / 180, r1 = i % 5 ? 96 : 90; return `<line x1="${150 + Math.sin(a) * r1}" y1="${150 - Math.cos(a) * r1}" x2="${150 + Math.sin(a) * 100}" y2="${150 - Math.cos(a) * 100}" stroke="rgba(255,255,255,${i % 5 ? .18 : .4})" stroke-width="2"/>`; }).join('')}</svg>`,
    cap: () => `<svg viewBox="0 0 300 300"><defs><linearGradient id="wtC" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#0ea5e9"/><stop offset="1" stop-color="#a5f3fc"/></linearGradient>
      <linearGradient id="wtG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="rgba(255,255,255,.18)"/><stop offset=".45" stop-color="rgba(255,255,255,.04)"/><stop offset="1" stop-color="rgba(255,255,255,.14)"/></linearGradient></defs>
      <rect x="112" y="26" width="76" height="16" rx="5" fill="#94a3b8"/><rect x="100" y="40" width="100" height="236" rx="26" fill="rgba(15,23,42,.6)" stroke="rgba(148,163,184,.7)" stroke-width="3"/>
      ${Array.from({ length: 10 }, (_, i) => `<rect class="wt-cell" data-i="${i}" x="114" y="${250 - i * 21.5}" width="72" height="16" rx="5" fill="url(#wtC)"/>`).join('')}
      <rect x="100" y="40" width="100" height="236" rx="26" fill="url(#wtG)"/>
      <path class="wt-spark" d="M60 110 l14 18 -10 4 16 22" fill="none" stroke="#a5f3fc" stroke-width="3" stroke-linecap="round"/><path class="wt-spark s2" d="M240 150 l-14 16 10 5 -16 22" fill="none" stroke="#a5f3fc" stroke-width="3" stroke-linecap="round"/>
      <text x="150" y="20" text-anchor="middle" fill="#cbd5e1" font-size="13" font-weight="700">+</text></svg>`,
    speed: () => { const tk = Array.from({ length: 41 }, (_, i) => { const a = (-120 + i * 6) * Math.PI / 180, r1 = i % 5 ? 112 : 102; return `<line x1="${150 + Math.sin(a) * r1}" y1="${168 - Math.cos(a) * r1}" x2="${150 + Math.sin(a) * 122}" y2="${168 - Math.cos(a) * 122}" stroke="${i > 32 ? '#ef4444' : 'rgba(255,255,255,.55)'}" stroke-width="${i % 5 ? 2 : 4}"/>`; }).join('');
      return `<svg viewBox="0 0 300 300"><defs><radialGradient id="wtS"><stop offset="0" stop-color="#1e293b"/><stop offset="1" stop-color="#020617"/></radialGradient></defs>
      <circle cx="150" cy="168" r="134" fill="url(#wtS)" stroke="rgba(56,189,248,.35)" stroke-width="3"/>
      <path class="wt-sarc" d="${arcPath(150, 168, 128, -120, 120)}" fill="none" stroke="#22d3ee" stroke-width="7" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="0" filter="drop-shadow(0 0 8px #22d3ee)"/>${tk}
      <g class="wt-needle" style="transform-origin:150px 168px"><path d="M147 172 L150 62 L153 172 Z" fill="#f43f5e" filter="drop-shadow(0 0 6px #f43f5e)"/><line x1="150" y1="168" x2="150" y2="62" stroke="#fecdd3" stroke-width="1"/></g>
      <circle cx="150" cy="168" r="12" fill="#e2e8f0"/><circle cx="150" cy="168" r="5" fill="#0f172a"/></svg>`; },
    prism: () => `<svg viewBox="0 0 300 300"><defs><linearGradient id="wtP" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.55)"/><stop offset="1" stop-color="rgba(186,230,253,.15)"/></linearGradient></defs>
      <line x1="6" y1="190" x2="104" y2="160" stroke="#fff" stroke-width="5" filter="drop-shadow(0 0 6px #fff)"/>
      ${SPEC.map((c, i) => `<path class="wt-band" data-i="${i}" d="M150 150 L296 ${70 + i * 24} L296 ${94 + i * 24} Z" fill="${c}" opacity=".85"/>`).join('')}
      <path d="M150 60 L222 200 L78 200 Z" fill="url(#wtP)" stroke="rgba(255,255,255,.8)" stroke-width="2.5"/>
      <path d="M150 60 L170 200" stroke="rgba(255,255,255,.25)" stroke-width="2"/></svg>`,
    glass: () => `<svg viewBox="0 0 300 300"><defs><linearGradient id="wtSand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fde68a"/><stop offset="1" stop-color="#f59e0b"/></linearGradient>
      <clipPath id="wtTop"><path d="M92 46 H208 C208 104 160 120 154 150 H146 C140 120 92 104 92 46 Z"/></clipPath><clipPath id="wtBot"><path d="M146 150 H154 C160 180 208 196 208 254 H92 C92 196 140 180 146 150 Z"/></clipPath></defs>
      <rect x="74" y="30" width="152" height="16" rx="6" fill="#a16207"/><rect x="74" y="254" width="152" height="16" rx="6" fill="#a16207"/>
      <rect class="wt-st" x="80" y="40" width="140" height="110" fill="url(#wtSand)" clip-path="url(#wtTop)"/>
      <rect class="wt-sb" x="80" y="254" width="140" height="0" fill="url(#wtSand)" clip-path="url(#wtBot)"/>
      <line class="wt-flow" x1="150" y1="150" x2="150" y2="252" stroke="#fbbf24" stroke-width="3" stroke-dasharray="4 7"/>
      <path d="M92 46 H208 C208 104 160 120 154 150 C160 180 208 196 208 254 H92 C92 196 140 180 146 150 C140 120 92 104 92 46 Z" fill="rgba(186,230,253,.08)" stroke="rgba(226,232,240,.75)" stroke-width="3"/>
      <path d="M104 56 C106 92 128 108 138 130" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="4" stroke-linecap="round"/></svg>`
  };
  function arcPath(cx, cy, r, a0, a1) { const p = a => [cx + Math.sin(a * Math.PI / 180) * r, cy - Math.cos(a * Math.PI / 180) * r]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return `M${x0} ${y0} A${r} ${r} 0 1 1 ${x1} ${y1}`; }
  const paint = {
    ring(el, f) { const a = el.querySelector('.wt-arc'); a.setAttribute('stroke-dashoffset', 741.4 * (1 - f)); },
    cap(el, f) { const on = Math.ceil(f * 10); el.querySelectorAll('.wt-cell').forEach(c => { const i = +c.dataset.i; c.style.opacity = i < on ? 1 : .08; c.setAttribute('fill', f < .3 ? (f < .12 ? '#ef4444' : '#f59e0b') : 'url(#wtC)'); }); },
    speed(el, f) { el.querySelector('.wt-needle').style.transform = `rotate(${-120 + 240 * f}deg)`; el.querySelector('.wt-sarc').setAttribute('stroke-dashoffset', 100 * (1 - f)); },
    prism(el, f) { const on = f * 7; el.querySelectorAll('.wt-band').forEach(b => { const i = 6 - +b.dataset.i; b.style.opacity = Math.max(0, Math.min(1, on - i)) * .9; }); },
    glass(el, f) { const t = el.querySelector('.wt-st'), b = el.querySelector('.wt-sb'); const ht = 110 * f, hb = 104 * (1 - f); t.setAttribute('y', 150 - ht); t.setAttribute('height', ht); b.setAttribute('y', 254 - hb); b.setAttribute('height', hb); el.querySelector('.wt-flow').style.opacity = f > 0 && f < 1 ? 1 : 0; }
  };

  let CUR = null;
  function open(sec, opt = {}) {
    if (CUR) CUR.close();
    const layer = opt.layer || D.fullscreenElement || D.body;
    let style = opt.style || styleFor(opt.scene), total = Math.max(1, sec || ST.get('last', 120)), left = total, run = false, iv = null, lastBeat = -1;
    const el = D.createElement('div'); el.className = 'wowt'; el.setAttribute('role', 'timer'); el.dir = 'rtl';
    const pos = ST.get('pos', null); if (pos) { el.style.left = Math.min(innerWidth - 320, Math.max(0, pos[0])) + 'px'; el.style.top = Math.min(innerHeight - 420, Math.max(0, pos[1])) + 'px'; }
    el.innerHTML = `<div class="wowt-art"></div><div class="wowt-num" aria-live="polite"></div><div class="wowt-row wowt-ctl"><button data-a="tog" title="تشغيل / إيقاف">▶</button><button data-a="rst" title="إعادة">↺</button><button data-a="add" title="أضف ٣٠ ثانية">+٣٠ث</button><button data-a="sty" title="شكل المؤقت">🎨</button><button data-a="x" title="إغلاق">✕</button></div>
      <div class="wowt-row wowt-min">${[0.5, 1, 2, 3, 5, 10].map(m => `<button data-m="${m}">${m < 1 ? AR(30) + 'ث' : AR(m) + 'د'}</button>`).join('')}</div>
      <div class="wowt-sty" hidden>${STYLES.map(s => `<button data-s="${s[0]}"><span>${s[1]}</span>${s[2]}</button>`).join('')}<button data-s="auto"><span>✨</span>حسب الدرس</button></div>`;
    const art = el.querySelector('.wowt-art'), num = el.querySelector('.wowt-num'), tog = el.querySelector('[data-a=tog]'), sty = el.querySelector('.wowt-sty');
    const setStyle = s => { style = s; art.className = 'wowt-art wt-' + s; art.innerHTML = svgs[s](); draw(); el.querySelectorAll('[data-s]').forEach(b => b.classList.toggle('on', b.dataset.s === (ST.get('style', 'auto')))); };
    const draw = () => {
      const f = Math.max(0, left / total); paint[style](art, f);
      num.textContent = AR(Math.floor(left / 60)) + ':' + AR(String(left % 60).padStart(2, '0'));
      el.classList.toggle('hot', left <= 10 && left > 0 && run); el.classList.toggle('end', left <= 0);
      el.style.setProperty('--pd', Math.max(.35, left / 10) + 's');
      tog.textContent = run ? '❚❚' : '▶';
    };
    const tick = () => {
      if (left <= 0) { stop(); done(); el.classList.add('end'); return; }
      left--; if (left <= 10 && left > 0 && left !== lastBeat) { lastBeat = left; heart(left); }
      draw(); if (left <= 0) { stop(); done(); el.classList.add('end'); if (opt.onEnd) opt.onEnd(); }
    };
    const start = () => { if (run) return; if (left <= 0) left = total; run = true; iv = setInterval(tick, 1000); draw(); };
    const stop = () => { run = false; clearInterval(iv); draw(); };
    const set = s => { stop(); total = left = Math.round(s); ST.set('last', total); el.classList.remove('end'); draw(); start(); };
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; e.stopPropagation();
      if (b.dataset.m) return set(+b.dataset.m * 60);
      if (b.dataset.s) { ST.set('style', b.dataset.s); setStyle(b.dataset.s === 'auto' ? styleFor(opt.scene) : b.dataset.s); sty.hidden = true; return; }
      const a = b.dataset.a;
      if (a === 'tog') run ? stop() : start(); else if (a === 'rst') { stop(); left = total; el.classList.remove('end'); draw(); }
      else if (a === 'add') { left += 30; total = Math.max(total, left); draw(); } else if (a === 'sty') sty.hidden = !sty.hidden; else if (a === 'x') close();
    });
    /* سحب */
    let dx = null, dy;
    el.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; const r = el.getBoundingClientRect(); dx = e.clientX - r.left; dy = e.clientY - r.top; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', e => { if (dx == null) return; el.style.left = (e.clientX - dx) + 'px'; el.style.top = (e.clientY - dy) + 'px'; el.style.right = 'auto'; });
    el.addEventListener('pointerup', () => { if (dx == null) return; dx = null; const r = el.getBoundingClientRect(); ST.set('pos', [r.left, r.top]); });
    function close() { stop(); el.remove(); if (CUR && CUR.el === el) CUR = null; }
    layer.append(el); setStyle(style);
    CUR = { el, close, start, stop, set }; if (sec) start();
    return CUR;
  }
  const css = `.wowt{position:fixed;top:90px;right:28px;z-index:2147483000;width:300px;padding:14px 14px 12px;border-radius:26px;background:linear-gradient(160deg,rgba(15,23,42,.82),rgba(2,6,23,.9));border:1px solid rgba(148,163,184,.35);box-shadow:0 30px 80px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.12);backdrop-filter:blur(14px);color:#f8fafc;font-family:Alexandria,'Segoe UI',Tahoma,sans-serif;user-select:none;touch-action:none;cursor:grab}
.wowt-art{width:220px;height:220px;margin:0 auto;position:relative}.wowt-art svg{width:100%;height:100%;overflow:visible}
.wowt-num{text-align:center;font:900 54px/1 Alexandria,'Segoe UI',Tahoma,sans-serif;letter-spacing:1px;margin:2px 0 8px;direction:ltr;text-shadow:0 0 18px rgba(34,211,238,.55);font-variant-numeric:tabular-nums}
.wt-ring+.wowt-num,.wowt-art.wt-ring~.wowt-num{}
.wowt-row{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-top:6px}
.wowt button{font:700 15px Alexandria,'Segoe UI',Tahoma,sans-serif;color:#e2e8f0;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);border-radius:12px;padding:7px 10px;cursor:pointer;min-width:42px}
.wowt button:hover{background:rgba(34,211,238,.22)}.wowt-min button{padding:5px 8px;font-size:13px}
.wowt-sty[hidden]{display:none}.wowt-sty{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:10px}.wowt-sty button{display:flex;gap:6px;align-items:center;font-size:13px}.wowt-sty button.on{background:rgba(250,204,21,.25);border-color:#facc15}
.wowt.hot{animation:wtPulse var(--pd,1s) ease-in-out infinite}.wowt.hot .wowt-num{color:#fca5a5;text-shadow:0 0 22px #ef4444}
@keyframes wtPulse{0%,100%{box-shadow:0 30px 80px rgba(0,0,0,.55),0 0 0 0 rgba(239,68,68,.0)}50%{box-shadow:0 30px 80px rgba(0,0,0,.55),0 0 0 10px rgba(239,68,68,.35)}}
.wowt.end .wowt-num{color:#f87171;animation:wtBlink .5s steps(2) 6}@keyframes wtBlink{50%{opacity:.2}}
.wt-cap .wt-cell{transition:opacity .5s,fill .5s;filter:drop-shadow(0 0 6px #38bdf8)}.wt-spark{opacity:0;animation:wtSp 2.6s infinite}.wt-spark.s2{animation-delay:1.3s}@keyframes wtSp{0%,86%,100%{opacity:0}88%,94%{opacity:1}}
.wt-speed .wt-needle{transition:transform .9s cubic-bezier(.3,1.4,.5,1)}.wt-speed .wt-sarc{transition:stroke-dashoffset .9s}
.wt-prism .wt-band{transition:opacity .8s;mix-blend-mode:screen}.wt-glass rect{transition:all .9s linear}.wt-flow{animation:wtFlow .5s linear infinite}@keyframes wtFlow{to{stroke-dashoffset:-11}}
.wt-ring .wt-arc{transition:stroke-dashoffset .9s linear}
@media (prefers-reduced-motion:reduce){.wowt.hot{animation:none}.wt-flow,.wt-spark{animation:none}}`;
  const add = () => { if (D.getElementById('wowt-css')) return; const s = D.createElement('style'); s.id = 'wowt-css'; s.textContent = css; D.head.append(s); };
  if (D.head) add(); else D.addEventListener('DOMContentLoaded', add);
  W.WOWT = { open, styles: STYLES, styleFor, close: () => CUR && CUR.close() };
})();
