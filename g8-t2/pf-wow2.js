/* =====================================================
   pf-wow2.js — إضافات «واو» في المنصة
   ١) مجرّة المنهج ثلاثية الأبعاد (الرئيسية)          ٢) ألبوم بطاقات الهولوجرام (إنجازاتي + بعد الشهادة)
   ٣) ساحة دوري الشُّعب ثلاثية الأبعاد (#/class)        ٤) مقياس الكون والعلوم بالتكبير اللوغاريتمي (#/scale)
   ٥) القصص العلمية بالتمرير في وضع التعلم الذاتي (#/self/Lxx)
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, WOW = W.WOW, PF = W.PF, S = W.SCI;
  if (!WOW || !PF || !S) return;
  const el = WOW.el, AR = WOW.AR, store = WOW.store, hexA = WOW.hexA;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const G = () => W.GM;
  /* درجة الإتقان لكل درس (أفضل محاولة لعبة للطالب الحالي + إتقان التدريب) */
  WOW.scoreOf = id => { let best = 0; try { const w = G() && G().who(); if (w) G().atts().forEach(a => { if (a.L === id && a.sec === w.sec && a.i === w.i) best = Math.max(best, a.score || 0); }); } catch (e) { }
    try { const m = PF.mastery(id); if (m.done) best = Math.max(best, Math.max(80, m.pct)); else best = Math.max(best, Math.min(79, m.pct || 0)); } catch (e) { } return best; };

  /* ======================= ١) مجرّة المنهج ======================= */
  const LINKS = [['L01', 'L04', 'الضوء موجة'], ['L01', 'L03', 'الصوت موجة'], ['L03', 'L08', 'الأذن ترسل إشارات إلى الدماغ'], ['L04', 'L08', 'العصب البصري'], ['L05', 'L08', 'مستقبلات الجلد'], ['L06', 'L08', 'العصبون الحركي يحرّك العضلة'],
    ['L06', 'L07', 'العضلات تحرّك العظام'], ['L08', 'L09', 'جهازا التنظيم'], ['L09', 'L10', 'الهرمونات والتكاثر'], ['L10', 'L11', 'الإخصاب'], ['L11', 'L12', 'مراحل الحياة'], ['L13', 'L15', 'الأوزون والتلوث'], ['L13', 'L14', 'الغلاف الجوي والطقس'],
    ['L14', 'L16', 'دورة الماء والتلوث'], ['L15', 'L16', 'التلوث'], ['L17', 'L18', 'وصف الحركة'], ['L18', 'L19', 'تغيّر السرعة'], ['L19', 'L20', 'حساب التسارع'], ['L12', 'L07', 'نمو الهيكل'], ['L02', 'L04', 'الانكسار في العين']];
  WOW.galaxy = function (host) {
    const cv = el('canvas', { class: 'wgx-cv', 'aria-label': 'مجرّة المنهج: اسحب للتدوير، وعجلة الفأرة للتقريب، واضغط كوكبًا' });
    const tip = el('div', { class: 'wgx-tip', hidden: true });
    const panel = el('div', { class: 'wgx-panel', hidden: true });
    const legend = el('div', { class: 'wgx-leg' }, el('span', { class: 'g' }, 'متقن'), el('span', { class: 'c' }, 'بدأت'), el('span', { class: 'd' }, 'لم يبدأ'), el('small', null, 'اسحب للتدوير • عجلة الفأرة أو إصبعان للتقريب'));
    const wrap = el('div', { class: 'wgx' }, cv, tip, panel, legend); host.append(wrap);
    const ctx = cv.getContext('2d'), dpr = Math.min(2, W.devicePixelRatio || 1);
    const units = PF.CUR().units, ready = PF.READY();
    const N = [], byId = {};
    units.forEach((u, ui) => { const a = ui / units.length * Math.PI * 2, c = { x: Math.cos(a) * 540, y: (ui % 2 ? -1 : 1) * 90, z: Math.sin(a) * 540 }; u._c = c;
      const ls = ready.filter(l => l.unit === u.id); ls.forEach((l, i) => { const b = i / ls.length * Math.PI * 2 + ui; const p = { id: l.id, l, u, x: c.x + Math.cos(b) * 135, y: c.y + Math.sin(b * 2) * 50, z: c.z + Math.sin(b) * 135, sc: WOW.scoreOf(l.id), r: 15 + (i % 2) * 3 }; N.push(p); byId[l.id] = p; }); });
    const stars = Array.from({ length: 650 }, () => { const u = Math.random() * 2 - 1, t = Math.random() * 6.283, r = 1500 + Math.random() * 700; return { x: Math.sqrt(1 - u * u) * Math.cos(t) * r, y: u * r, z: Math.sqrt(1 - u * u) * Math.sin(t) * r, b: Math.random() }; });
    let w = 0, h = 0, yaw = .5, pitch = .32, dist = 1500, vy = 0, vp = 0, raf = 0, alive = true, hover = null, focus = null, ox = 0, oy = 0, oz = 0, tdist = 1250, tox = 0, toy = 0, toz = 0, lastInput = 0;
    const size = () => { const r = cv.getBoundingClientRect(); w = r.width; h = r.height; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    const proj = p => { let x = p.x - ox, y = p.y - oy, z = p.z - oz; const cy = Math.cos(yaw), sy = Math.sin(yaw); [x, z] = [x * cy - z * sy, x * sy + z * cy]; const cp = Math.cos(pitch), sp = Math.sin(pitch); [y, z] = [y * cp - z * sp, y * sp + z * cp];
      const zz = z + dist; if (zz < 40) return null; const f = Math.min(w, h) * 1.05 / zz * 1.15; return { x: w / 2 + x * f, y: h / 2 + y * f, f, z: zz }; };
    const col = p => p.sc >= 80 ? '#fbbf24' : p.sc > 0 ? '#22d3ee' : '#64748b';
    function draw(ts) {
      ctx.clearRect(0, 0, w, h);
      const bg = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * .8); bg.addColorStop(0, '#0b1230'); bg.addColorStop(1, '#02030a'); ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
      const sd = dist; dist = 2200; stars.forEach(s => { const q = proj({ x: s.x + ox, y: s.y + oy, z: s.z + oz }); if (!q) return; ctx.fillStyle = `rgba(226,232,240,${.25 + s.b * .6})`; ctx.fillRect(q.x, q.y, 1.2 + s.b, 1.2 + s.b); }); dist = sd;
      ctx.globalCompositeOperation = 'lighter';
      units.forEach(u => { const q = proj(u._c); if (!q) return; [[0, 0, 1], [60, -30, .7], [-50, 40, .6]].forEach(([dx, dy, k]) => { const R = 260 * q.f * k; if (R < 2) return; const g = ctx.createRadialGradient(q.x + dx * q.f, q.y + dy * q.f, 0, q.x + dx * q.f, q.y + dy * q.f, R); g.addColorStop(0, hexA(u.color, .32)); g.addColorStop(.5, hexA(u.color2 || u.color, .1)); g.addColorStop(1, hexA(u.color, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x + dx * q.f, q.y + dy * q.f, R, 0, 7); ctx.fill(); }); });
      const t = ts / 1000;
      LINKS.forEach(([a, b], k) => { const A = byId[a], B = byId[b]; if (!A || !B) return; const p = proj(A), q = proj(B); if (!p || !q) return; const on = hover && (hover === A || hover === B);
        const g = ctx.createLinearGradient(p.x, p.y, q.x, q.y); g.addColorStop(0, hexA(A.u.color, on ? .9 : .35)); g.addColorStop(1, hexA(B.u.color, on ? .9 : .35)); ctx.strokeStyle = g; ctx.lineWidth = on ? 3 : 1.4; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        const k2 = (t * .25 + k * .17) % 1, x = p.x + (q.x - p.x) * k2, y = p.y + (q.y - p.y) * k2; const gg = ctx.createRadialGradient(x, y, 0, x, y, 7); gg.addColorStop(0, 'rgba(255,255,255,.9)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill(); });
      ctx.globalCompositeOperation = 'source-over';
      const order = N.map(p => ({ p, q: proj(p) })).filter(o => o.q).sort((a, b) => b.q.z - a.q.z);
      order.forEach(({ p, q }) => { const R = p.r * q.f * 1.2, c = col(p);
        if (p.sc >= 80) { const halo = ctx.createRadialGradient(q.x, q.y, R * .8, q.x, q.y, R * 2.6); halo.addColorStop(0, hexA(c, .45)); halo.addColorStop(1, hexA(c, 0)); ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(q.x, q.y, R * 2.6, 0, 7); ctx.fill(); }
        const g = ctx.createRadialGradient(q.x - R * .35, q.y - R * .4, R * .1, q.x, q.y, R); g.addColorStop(0, '#fff'); g.addColorStop(.3, p.sc > 0 ? c : p.u.color); g.addColorStop(1, '#020617'); ctx.globalAlpha = p.sc > 0 ? 1 : .55; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, R, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
        if (hover === p || focus === p) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(q.x, q.y, R + 6, 0, 7); ctx.stroke(); }
        if (R > 9) { ctx.font = `800 ${Math.max(11, Math.min(20, R * .75))}px Alexandria, Segoe UI, Tahoma`; ctx.textAlign = 'center'; ctx.fillStyle = '#0b1020'; ctx.fillText(AR(p.l.code || ''), q.x, q.y + R * .28); }
        if (R > 16 || hover === p) { ctx.font = '700 14px Readex Pro, Segoe UI, Tahoma'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(2,6,23,.8)'; ctx.strokeText(p.l.title, q.x, q.y + R + 18); ctx.fillStyle = '#e2e8f0'; ctx.fillText(p.l.title, q.x, q.y + R + 18); }
        p._q = q; p._R = R; });
      units.map(u => ({ u, q: proj({ x: u._c.x, y: u._c.y - 170, z: u._c.z }) })).filter(o => o.q && !focus).sort((a, b) => b.q.z - a.q.z).filter((o, i, A) => w > 640 || i >= A.length - 2).forEach(({ u, q }) => { const k = Math.max(.3, Math.min(1, (2300 - q.z) / 1100)); ctx.font = `800 ${Math.round(11 + 7 * k)}px Alexandria, Segoe UI, Tahoma`; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(2,6,23,.85)'; const tx = 'الوحدة ' + AR(u.num) + ': ' + u.title; ctx.globalAlpha = k; ctx.strokeText(tx, q.x, q.y); ctx.fillStyle = hexA(u.color2 || u.color, 1); ctx.fillText(tx, q.x, q.y); ctx.globalAlpha = 1; });
    }
    function loop(ts) { if (!alive) return; if (!wrap.isConnected) { alive = false; return; } raf = requestAnimationFrame(loop);
      if (!focus && performance.now() - lastInput > 2500 && !reduced()) yaw += .0016; yaw += vy; pitch = Math.max(-1.1, Math.min(1.1, pitch + vp)); vy *= .93; vp *= .93;
      dist += (tdist - dist) * .08; ox += (tox - ox) * .08; oy += (toy - oy) * .08; oz += (toz - oz) * .08; draw(ts); }
    let drag = null, pinch = null; const pts = new Map();
    cv.addEventListener('pointerdown', e => { pts.set(e.pointerId, e); cv.setPointerCapture(e.pointerId); lastInput = performance.now(); if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), t: tdist }; drag = null; } else drag = { x: e.clientX, y: e.clientY, moved: 0 }; });
    cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); if (pts.has(e.pointerId)) pts.set(e.pointerId, e);
      if (pinch && pts.size === 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); tdist = Math.max(260, Math.min(2600, pinch.t * pinch.d / d)); return; }
      if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved += Math.abs(dx) + Math.abs(dy); vy = dx * .0009; vp = dy * .0007; yaw += dx * .005; pitch = Math.max(-1.1, Math.min(1.1, pitch + dy * .004)); drag.x = e.clientX; drag.y = e.clientY; lastInput = performance.now(); return; }
      const mx = e.clientX - r.left, my = e.clientY - r.top; hover = null; N.forEach(p => { if (p._q && Math.hypot(p._q.x - mx, p._q.y - my) < Math.max(14, p._R + 4)) hover = p; });
      cv.style.cursor = hover ? 'pointer' : 'grab'; if (hover) { tip.hidden = false; tip.textContent = 'الدرس ' + hover.l.code + ' ' + (hover.l.part || '') + ': ' + hover.l.title + ' — ' + (hover.sc >= 80 ? 'متقن ✨' : hover.sc > 0 ? 'بدأت ' + AR(hover.sc) + '٪' : 'لم يبدأ'); tip.style.left = mx + 'px'; tip.style.top = (my - 16) + 'px'; } else tip.hidden = true; });
    const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (drag && drag.moved < 6 && hover) open(hover); drag = null; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', e => { e.preventDefault(); lastInput = performance.now(); tdist = Math.max(260, Math.min(2600, tdist * (e.deltaY > 0 ? 1.1 : .9))); }, { passive: false });
    function open(p) { focus = p; tox = p.x; toy = p.y; toz = p.z; tdist = 300; tip.hidden = true; S.sfx && S.sfx.whoosh && S.sfx.whoosh();
      const sc = p.sc, rel = LINKS.filter(k => k[0] === p.id || k[1] === p.id).map(k => { const o = byId[k[0] === p.id ? k[1] : k[0]]; return o ? el('button', { type: 'button', class: 'wgx-rel', onclick: () => open(o) }, '🔗 ' + o.l.title, el('small', null, k[2])) : null; });
      panel.replaceChildren(el('button', { type: 'button', class: 'wgx-x', onclick: back, 'aria-label': 'رجوع' }, '✕'), el('small', { style: '--uc:' + p.u.color }, 'الوحدة ' + AR(p.u.num) + ' • الدرس ' + p.l.code + ' ' + (p.l.part || '')), el('h3', null, p.l.title),
        el('div', { class: 'wgx-bar' }, el('i', { style: 'width:' + sc + '%' }), el('span', null, sc >= 80 ? '✨ متقن ' + AR(sc) + '٪' : sc > 0 ? 'التقدّم ' + AR(sc) + '٪' : 'لم يبدأ بعد')),
        el('div', { class: 'wgx-acts' }, el('a', { class: 'pf-btn pri', href: '#/' + p.id + '/1' }, '🚀 ادخل الدرس'), el('a', { class: 'pf-btn', href: '#/' + p.id + '/summary' }, '🗂️ الملخص'), el('a', { class: 'pf-btn', href: '#/self/' + p.id }, '📖 تعلّم ذاتي')),
        rel.length ? el('div', { class: 'wgx-rels' }, el('b', null, 'مرتبط علميًا بـ'), rel) : null); panel.hidden = false; }
    function back() { focus = null; tox = toy = toz = 0; tdist = 1250; panel.hidden = true; }
    const ro = new ResizeObserver(size); ro.observe(cv); size(); raf = requestAnimationFrame(loop);
    return { stop() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); } };
  };
  function homeGalaxy() {
    const worlds = D.querySelector('.fn-worlds'); if (!worlds || worlds.dataset.wgx) return; worlds.dataset.wgx = 1;
    const row = worlds.querySelector('.fn-wrow'), host = el('div', { class: 'wgx-host' });
    let ctl = null; const on = () => store.get('gx', false);
    const sw = el('div', { class: 'wgx-sw', role: 'tablist' }, el('button', { type: 'button', 'data-v': '0' }, '🗂️ البطاقات'), el('button', { type: 'button', 'data-v': '1' }, '🪐 عرض المجرّة'));
    const apply = () => { const g = on(); sw.querySelectorAll('button').forEach(b => b.classList.toggle('on', (b.dataset.v === '1') === g)); row.hidden = g; if (g && !ctl) ctl = WOW.galaxy(host); if (!g && ctl) { ctl.stop(); ctl = null; host.replaceChildren(); } };
    sw.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; store.set('gx', b.dataset.v === '1'); apply(); });
    worlds.querySelector('h2').after(sw); row.after(host); apply();
  }

  /* ======================= ٢) بطاقات الهولوجرام ======================= */
  const PHEN = { L01: 'الموجة', L02: 'الانعكاس والانكسار والحيود', L03: 'شدة الصوت ودرجته', L04: 'انكسار الضوء في العين', L05: 'طبقات الجلد', L06: 'العضلات المتقابلة', L07: 'المفاصل والعظام', L08: 'القوس الانعكاسي', L09: 'الهرمونات', L10: 'الإخصاب', L11: 'نمو الجنين', L12: 'مراحل النمو', L13: 'طبقة الأوزون', L14: 'دورة الماء', L15: 'الاحتباس الحراري', L16: 'المياه الجوفية', L17: 'النقطة المرجعية', L18: 'منحنى المسافة والزمن', L19: 'التسارع', L20: 'قانون التسارع' };
  const COVER = { L01: 'springs-amp.png', L02: 'diffraction-water.jpg', L03: 'cymbals.jpg', L04: 'eye-orange.png', L05: 'skin-block.png', L06: 'arm-up.png', L07: 'jumper.png', L08: 'neuron-cell.png', L09: 'g-brain.jpg', L10: 'fertilization.jpg', L11: 'fetus.jpg', L12: 'growth-stages.jpg', L13: 'ozone-earth.jpg', L14: 'anemometer.jpg', L15: 'greenhouse.jpg', L16: 'groundwater.jpg', L17: 'runners.jpg', L18: 'girls-walk.jpg', L19: 'ball-arc.jpg', L20: 'bike-brake.jpg' };
  const DIRS = { U6: 'ch6', U7: 'ch7', U8: 'ch8', U9: 'ch9', U10: 'ch10' };
  const RAR = { silver: ['فضّية', '🥈'], gold: ['ذهبية', '🥇'], quantum: ['كمّية', '💠'] };
  const rarity = sc => sc >= 100 ? 'quantum' : sc >= 90 ? 'gold' : sc >= 80 ? 'silver' : null;
  WOW.holoCard = (id, sc, opt = {}) => {
    const l = PF.info(id) || {}, r = opt.force || rarity(sc), img = 'img/' + (DIRS[l.unit] || 'ch6') + '/' + (COVER[id] || '');
    const inner = el('div', { class: 'wh-in' }, el('img', { class: 'wh-img', src: img, alt: '', loading: 'lazy' }), el('i', { class: 'wh-foil' }), el('i', { class: 'wh-glare' }),
      el('div', { class: 'wh-top' }, el('span', null, 'الدرس ' + (l.code || '') + ' ' + (l.part || '')), el('b', null, r ? RAR[r][1] + ' ' + RAR[r][0] : '🔒')),
      el('div', { class: 'wh-bot' }, el('small', null, l.title || ''), el('h4', null, PHEN[id] || l.title), el('div', { class: 'wh-bar' }, el('i', { style: 'width:' + Math.min(100, sc) + '%' })), el('span', null, r ? (opt.force ? 'معاينة' : 'إتقان ' + AR(sc) + '٪') : 'أتقن الدرس ٨٠٪ لتفتحها')));
    const card = el('button', { type: 'button', class: 'wh-card ' + (r ? 'r-' + r : 'locked'), 'aria-label': 'بطاقة ' + (PHEN[id] || '') + (r ? ' ' + RAR[r][0] : ' مقفلة') }, inner);
    const tilt = (x, y) => { card.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); card.style.setProperty('--my', (y * 100).toFixed(1) + '%'); card.style.setProperty('--rx', ((.5 - y) * 22).toFixed(2) + 'deg'); card.style.setProperty('--ry', ((x - .5) * 26).toFixed(2) + 'deg'); card.style.setProperty('--hyp', Math.min(1, Math.hypot(x - .5, y - .5) * 2).toFixed(2)); };
    card.addEventListener('pointermove', e => { const b = card.getBoundingClientRect(); tilt((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height); card.classList.add('act'); });
    card.addEventListener('pointerleave', () => { tilt(.5, .5); card.classList.remove('act'); });
    card._tilt = tilt; tilt(.5, .5);
    if (r && !opt.big) card.addEventListener('click', () => WOW.holoShow(id, sc, opt.force));
    return card;
  };
  WOW.holoShow = (id, sc, force) => {
    const card = WOW.holoCard(id, sc, { force, big: true }); card.classList.add('big', 'reveal');
    const gyroB = el('button', { type: 'button', class: 'pf-btn' }, '📱 فعّل الإمالة بالجوال');
    const ov = el('div', { class: 'wh-ov', role: 'dialog', 'aria-label': 'بطاقة هولوجرام' }, el('div', { class: 'wh-stage' }, card), el('div', { class: 'wh-ovb' }, el('p', null, 'حرّك الفأرة فوق البطاقة أو أمِل الجوال لترى البريق.'), gyroB, el('button', { type: 'button', class: 'pf-btn pri', onclick: () => close() }, 'تم')));
    const onOr = e => { if (e.gamma == null) return; card._tilt(Math.max(0, Math.min(1, .5 + e.gamma / 50)), Math.max(0, Math.min(1, .5 + (e.beta - 40) / 60))); card.classList.add('act'); };
    gyroB.onclick = async () => { try { if (W.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) { const r = await DeviceOrientationEvent.requestPermission(); if (r !== 'granted') return; } W.addEventListener('deviceorientation', onOr); gyroB.textContent = '✅ الإمالة مفعّلة'; } catch (e) { gyroB.textContent = 'الإمالة غير متاحة على هذا الجهاز'; } };
    if (W.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission && matchMedia('(pointer:coarse)').matches) W.addEventListener('deviceorientation', onOr);
    const close = () => { W.removeEventListener('deviceorientation', onOr); ov.remove(); };
    ov.addEventListener('pointerdown', e => { if (e.target === ov) close(); });
    (D.fullscreenElement || D.body).append(ov); S.sfx && S.sfx.unlock && S.sfx.unlock();
    let a = 0; const sweep = () => { a += .03; card._tilt(.5 + Math.sin(a) * .45, .5 + Math.cos(a * .7) * .3); if (a < 3.1 && ov.isConnected && !card.matches(':hover')) requestAnimationFrame(sweep); }; if (!reduced()) setTimeout(sweep, 500);
  };
  function holoAlbum() {
    const main = D.getElementById('pf-main'); if (!main || main.querySelector('.wh-album')) return;
    const badges = main.querySelector('.pf-badges'); if (!badges) return;
    let preview = false;
    const grid = el('div', { class: 'wh-grid' });
    const paint = () => { const ls = PF.READY(); let got = 0; grid.replaceChildren(...ls.map((l, i) => { const sc = WOW.scoreOf(l.id); if (rarity(sc)) got++; return WOW.holoCard(l.id, sc, preview && !rarity(sc) ? { force: ['silver', 'gold', 'quantum'][i % 3] } : {}); })); cnt.textContent = AR(got) + ' / ' + AR(ls.length); };
    const cnt = el('b', { class: 'wh-cnt' });
    const pv = el('button', { type: 'button', class: 'pf-btn sm', onclick: () => { preview = !preview; pv.textContent = preview ? '🔒 إخفاء المعاينة' : '👁️ معاينة كل البطاقات'; paint(); } }, '👁️ معاينة كل البطاقات');
    const sec = el('section', { class: 'wh-album' }, el('h2', { class: 'pf-sec' }, '🃏 ألبوم الهولوجرام'),
      el('div', { class: 'wh-head' }, el('p', null, 'أتقن الدرس (٨٠٪ فأكثر في ألعاب الدرس أو التدريب) لتفتح بطاقته: ', el('b', null, '🥈 فضّية ٨٠٪'), ' • ', el('b', null, '🥇 ذهبية ٩٠٪'), ' • ', el('b', null, '💠 كمّية ١٠٠٪')), el('span', null, 'جمعت ', cnt), pv), grid);
    badges.after(sec); paint();
  }
  /* بعد شهادة الإتقان: كشف البطاقة */
  function certHook() { D.querySelectorAll('.gm-cert:not([data-wh])').forEach(c => { c.dataset.wh = 1; const m = /#\/g\/(L\d\d)/.exec(location.hash); if (!m) return; const id = m[1];
    const b = el('button', { type: 'button', class: 'pf-btn gold wh-certb', onclick: () => WOW.holoShow(id, Math.max(80, WOW.scoreOf(id))) }, '🃏 افتح بطاقتك الهولوجرامية'); c.after(b); }); }

  /* ======================= ٣) ساحة دوري الشُّعب ثلاثية الأبعاد ======================= */
  WOW.arena = function () {
    if (D.querySelector('.wa')) return;
    let mode = 'w', demo = false;
    const cv = el('canvas', { class: 'wa-cv' }), stage = el('div', { class: 'wa-stage' }), crown = el('div', { class: 'wa-crown', hidden: true });
    const modeB = el('button', { type: 'button', onclick: () => { mode = mode === 'w' ? 't' : 'w'; modeB.textContent = mode === 'w' ? '📅 هذا الأسبوع' : '🗓️ الفصل كاملًا'; build(); } }, '📅 هذا الأسبوع');
    const demoB = el('button', { type: 'button', onclick: () => { demo = !demo; demoB.classList.toggle('on', demo); build(); } }, '🧪 بيانات توضيحية');
    const root = el('div', { class: 'wa', role: 'dialog', 'aria-label': 'ساحة دوري الشعب' }, cv, el('header', { class: 'wa-top' }, el('div', null, el('small', null, 'بث مباشر • دوري الشُّعب الست'), el('b', null, '🏟️ ساحة الأبطال')), el('span', { class: 'sp' }), modeB, demoB,
      el('button', { type: 'button', class: 'gold', onclick: () => crownIt() }, '👑 تتويج بطل الأسبوع'), el('button', { type: 'button', onclick: () => close() }, '✕')), stage, crown, el('div', { class: 'wa-floor' }));
    const data = () => { let L = []; try { L = PF.classLeague(); } catch (e) { } if (demo) L = L.map((x, i) => Object.assign({}, x, { wavg: [6.2, 4.8, 7.4, 3.9, 5.6, 4.1][i % 6], avg: [21, 18, 25, 15, 19, 16][i % 6] })); return L; };
    let cur = [];
    function build() {
      const L = data(); cur = L; const v = x => mode === 'w' ? x.wavg : x.avg; const mx = Math.max(.01, ...L.map(v)); const order = L.slice().sort((a, b) => a.s.localeCompare(b.s, 'ar'));
      const rank = L.slice().sort((a, b) => v(b) - v(a)).map(x => x.s);
      stage.replaceChildren(...order.map((x, i) => { const hgt = Math.max(16, Math.round(v(x) / mx * 380)), rk = rank.indexOf(x.s), hue = [190, 265, 320, 30, 140, 50][i % 6];
        const num = el('b', { class: 'wa-num' }, '٠');
        const t = el('div', { class: 'wa-col' + (rk === 0 && v(x) > 0 ? ' lead' : ''), style: `--h:${hgt}px;--hue:${hue};--d:${i * .12}s` },
          el('div', { class: 'wa-tower' }, el('i', { class: 'f' }), el('i', { class: 'r' }), el('i', { class: 't' }), el('i', { class: 'core' })),
          el('div', { class: 'wa-cap' }, rk === 0 && v(x) > 0 ? el('span', { class: 'wa-md' }, '🥇') : rk === 1 ? el('span', { class: 'wa-md' }, '🥈') : rk === 2 ? el('span', { class: 'wa-md' }, '🥉') : null, num, el('small', null, mode === 'w' ? 'نقطة للطالب' : 'متوسط الفصل')),
          el('div', { class: 'wa-name' }, x.s));
        requestAnimationFrame(() => setTimeout(() => t.classList.add('up'), 60)); countTo(num, v(x)); return t; }));
      if (!L.length) stage.replaceChildren(el('p', { class: 'wa-empty' }, 'لا توجد شعب في الكشف.'));
      else if (!L.some(x => v(x) > 0)) stage.append(el('p', { class: 'wa-empty' }, 'لا توجد نقاط ' + (mode === 'w' ? 'هذا الأسبوع' : 'هذا الفصل') + ' بعد — سجّل المشاركة من «سجل الصف»، أو جرّب «بيانات توضيحية».'));
    }
    function countTo(n, val) { const t0 = performance.now(), d = 1600; const st = ts => { const k = Math.min(1, (ts - t0) / d), e = 1 - Math.pow(1 - k, 3); n.textContent = AR((val * e).toFixed(1)); if (k < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); }
    /* شرر */
    const ctx = cv.getContext('2d'); let parts = [], raf = 0, alive = true; const size = () => { cv.width = innerWidth; cv.height = innerHeight; };
    const loop = () => { if (!alive) return; raf = requestAnimationFrame(loop); ctx.clearRect(0, 0, cv.width, cv.height);
      D.querySelectorAll('.wa-col.up .wa-tower').forEach(tw => { if (Math.random() < .35) { const r = tw.getBoundingClientRect(); const hue = getComputedStyle(tw.parentElement).getPropertyValue('--hue'); parts.push({ x: r.left + Math.random() * r.width, y: r.top + 4, vx: (Math.random() - .5) * .8, vy: -1 - Math.random() * 2.2, l: 1, hue }); } });
      ctx.globalCompositeOperation = 'lighter'; parts = parts.filter(p => { p.x += p.vx; p.y += p.vy; p.vy += .015; p.l -= .012; if (p.l <= 0) return false; ctx.fillStyle = `hsla(${p.hue},100%,70%,${p.l})`; ctx.beginPath(); ctx.arc(p.x, p.y, 2.2 * p.l + .5, 0, 7); ctx.fill(); return true; }); ctx.globalCompositeOperation = 'source-over'; };
    function crownIt() {
      const v = x => mode === 'w' ? x.wavg : x.avg; const best = cur.slice().sort((a, b) => v(b) - v(a))[0]; if (!best || v(best) <= 0) { S.toast && S.toast('لا توجد نقاط لتتويج بطل بعد'); return; }
      crown.hidden = false; root.classList.add('crowning');
      crown.replaceChildren(el('div', { class: 'wa-spot' }), el('div', { class: 'wa-trophy' }, el('div', { class: 'wa-tr-spin' }, trophySvg(), trophySvg(true))), el('div', { class: 'wa-ct' }, el('small', null, mode === 'w' ? 'بطل الأسبوع' : 'بطل الفصل'), el('b', null, 'الشعبة ' + best.s), el('span', null, AR(v(best).toFixed(1)) + (mode === 'w' ? ' نقطة للطالب' : ' متوسط النقاط'))),
        el('button', { type: 'button', class: 'wa-cx', onclick: () => { crown.hidden = true; root.classList.remove('crowning'); } }, 'متابعة'));
      [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => S.tone && S.soundOn && S.soundOn() && S.tone(f, i > 4 ? .5 : .18, 'triangle', .12, i * .14));
      S.confetti && S.confetti(220);
    }
    const onK = e => { if (e.key === 'Escape') { e.stopPropagation(); if (!crown.hidden) { crown.hidden = true; root.classList.remove('crowning'); } else close(); } };
    const onSt = () => build();
    function close() { alive = false; cancelAnimationFrame(raf); removeEventListener('resize', size); removeEventListener('storage', onSt); D.removeEventListener('keydown', onK, true); root.remove(); }
    addEventListener('resize', size); addEventListener('storage', onSt); D.addEventListener('keydown', onK, true);
    (D.fullscreenElement || D.body).append(root); size(); build(); loop();
    if (root.requestFullscreen && !D.fullscreenElement) root.requestFullscreen().catch(() => { });
  };
  function trophySvg(back) { const s = D.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 200 240'); s.setAttribute('class', back ? 'bk' : 'fr');
    s.innerHTML = `<defs><linearGradient id="wtg${back ? 1 : 0}" x1="0" x2="1"><stop offset="0" stop-color="#78350f"/><stop offset=".3" stop-color="#fde68a"/><stop offset=".55" stop-color="#f59e0b"/><stop offset=".8" stop-color="#fef3c7"/><stop offset="1" stop-color="#92400e"/></linearGradient></defs>
      <path d="M40 30 H160 V70 C160 120 130 140 100 146 C70 140 40 120 40 70 Z" fill="url(#wtg${back ? 1 : 0})"/><path d="M40 44 C10 44 10 96 48 104 M160 44 C190 44 190 96 152 104" fill="none" stroke="url(#wtg${back ? 1 : 0})" stroke-width="10"/>
      <rect x="90" y="144" width="20" height="40" fill="url(#wtg${back ? 1 : 0})"/><rect x="62" y="182" width="76" height="18" rx="4" fill="url(#wtg${back ? 1 : 0})"/><rect x="50" y="198" width="100" height="28" rx="6" fill="#1f2937" stroke="#fbbf24" stroke-width="3"/>
      <path d="M100 52 l8 17 18 2 -13 12 4 18 -17 -9 -17 9 4 -18 -13 -12 18 -2 Z" fill="#fff8" />`; return s; }
  function arenaHook() { if (!/^#\/class\/league/.test(location.hash)) return; const lg = D.querySelector('.cl-league'); if (!lg || D.querySelector('.wa-open')) return;
    lg.before(el('div', { class: 'pf-acts wa-open' }, el('button', { type: 'button', class: 'pf-btn gold big', onclick: () => WOW.arena() }, '🏟️ عرض الساحة 3D على السبورة'))); }
  function classHook() { if (!/^#\/class\/?$/.test(location.hash)) return; const bar = D.querySelector('.cl-bar'); if (!bar || bar.querySelector('.wa-open2')) return;
    bar.append(el('button', { type: 'button', class: 'pf-btn wa-open2', onclick: () => WOW.arena() }, '🏟️ الساحة 3D')); }

  /* ======================= ٤) مقياس الكون والعلوم ======================= */
  const LV = [
    { k: 'atm', s: 1.2e5, n: 'الغلاف الجوي', d: 'طبقاته الأربع حتى ارتفاع ٥٠٠ كم؛ هنا أول ١٠٠ كم', id: 'L13' },
    { k: 'cloud', s: 1.4e4, n: 'سحابة ركامية مزنية', d: 'قد يصل ارتفاعها نحو ١٠ كم أو أكثر', id: 'L14' },
    { k: 'coast', s: 1.5e3, n: 'ساحل وأمواج البحر', d: 'الأمواج تنقل الطاقة نحو الشاطئ لا الماء', id: 'L01' },
    { k: 'track', s: 1.9e2, n: 'مضمار جري ٤٠٠ م', d: 'نقيس المسافة والزمن لنحسب السرعة', id: 'L18' },
    { k: 'snd20', s: 17.2, n: 'طول موجة صوت ٢٠ هرتز', d: 'نحو ١٧ م في الهواء — من أخفض ما تسمعه الأذن', id: 'L03' },
    { k: 'car', s: 4.6, n: 'سيارة تتسارع', d: 'تتغير سرعتها بمرور الزمن', id: 'L19' },
    { k: 'body', s: 1.75, n: 'الهيكل العظمي للإنسان', d: 'يتكوّن عند البالغ من ٢٠٦ عظام', id: 'L07' },
    { k: 'snd1k', s: .343, n: 'طول موجة صوت ١٠٠٠ هرتز', d: 'نحو ٣٤ سم في الهواء (ع ≈ ٣٤٣ م/ث)', id: 'L03' },
    { k: 'eye', s: .024, n: 'كرة العين', d: 'قطرها نحو ٢٫٤ سم', id: 'L04' },
    { k: 'skin', s: .004, n: 'الجلد', d: 'سُمكه بضعة ملّيمترات: بشرة وأدمة ونسيج دهني', id: 'L05' },
    { k: 'fasc', s: 1e-3, n: 'حزمة ألياف عضلية', d: 'قطرها نحو ملّيمتر، وفيها عشرات الألياف', id: 'L06' },
    { k: 'egg', s: 1.2e-4, n: 'البويضة', d: 'نحو ٠٫١ مم — من أكبر خلايا جسم الإنسان', id: 'L11' },
    { k: 'neuron', s: 3e-5, n: 'الخلية العصبية', d: 'جسمها عشرات الميكرومترات، ومحورها قد يطول كثيرًا', id: 'L08' },
    { k: 'rods', s: 5e-6, n: 'خلايا العصوية والمخروطية', d: 'في الشبكية؛ قطر الواحدة بضعة ميكرومترات', id: 'L04' },
    { k: 'light', s: 5.5e-7, n: 'طول موجة الضوء المرئي', d: 'بين نحو ٤٠٠ و٧٠٠ نانومتر', id: 'L04' }];
  const XMIN = Math.log10(5.5e-7 / .5) - .1, XMAX = Math.log10(1.2e5 / .55) + .05;
  const DR = {};
  const T = (c, s, x, y, sz, col, al) => { c.font = `800 ${sz}px Alexandria, Segoe UI, Tahoma`; c.textAlign = al || 'center'; c.fillStyle = col; c.fillText(s, x, y); };
  DR.atm = (c, s, t) => { const H = s * .62, R = s * 6371 / 120 * .62 / (100 / 120), base = s * .2, cyE = base + R, span = .14;
    const bands = [[0, 10, '#38bdf8', 'تروبوسفير ٠–١٠ كم'], [10, 50, '#4f46e5', 'ستراتوسفير ١٠–٥٠ كم'], [50, 85, '#6d28d9', 'ميزوسفير ٥٠–٨٥ كم'], [85, 100, '#3b0764', 'ثيرموسفير ٨٥–٥٠٠ كم']];
    const ring = (r0, r1, col) => { c.fillStyle = col; c.beginPath(); c.arc(0, cyE, r1, -Math.PI / 2 - span, -Math.PI / 2 + span); c.arc(0, cyE, r0, -Math.PI / 2 + span, -Math.PI / 2 - span, true); c.closePath(); c.fill(); };
    bands.forEach(([a0, b0, col]) => ring(R + a0 / 100 * H, R + b0 / 100 * H, hexA(col, a0 ? .5 : .75)));
    ring(R + 20 / 100 * H, R + 30 / 100 * H, 'rgba(253,224,71,.22)');
    const g = c.createLinearGradient(0, base - 20, 0, base + s * .4); g.addColorStop(0, '#0f766e'); g.addColorStop(1, '#042f2e'); c.fillStyle = g; c.beginPath(); c.arc(0, cyE, R, -Math.PI / 2 - span, -Math.PI / 2 + span); c.lineTo(0, cyE); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(186,230,253,.9)'; c.lineWidth = Math.max(1.5, s * .006); c.beginPath(); c.arc(0, cyE, R, -Math.PI / 2 - span, -Math.PI / 2 + span); c.stroke();
    const fz = Math.max(11, Math.min(26, s * .03)); bands.forEach(([a0, b0, , lab]) => T(c, lab, -s * .82, base - (a0 + b0) / 200 * H + fz * .35, fz, '#e0e7ff', 'left'));
    T(c, 'طبقة الأوزون', s * .1, base - .25 * H + fz * .35, fz, '#fef08a'); };
  DR.cloud = (c, s, t) => { const H = s * .72; c.fillStyle = '#0f2a1f'; c.fillRect(-4 * s, s * .36, 8 * s, s); const g = c.createLinearGradient(0, -H / 2, 0, H / 2); g.addColorStop(0, '#f8fafc'); g.addColorStop(1, '#64748b'); c.fillStyle = g;
    c.beginPath(); c.ellipse(0, -H * .48, s * .5, s * .06, 0, 0, 7); c.fill(); for (let i = 0; i < 9; i++) { const y = -H * .4 + i * H * .1, r = s * (.12 + Math.sin(i * 1.3) * .03 + i * .012); c.beginPath(); c.arc(Math.sin(i * 2.1) * s * .05, y, r, 0, 7); c.arc(-r * .9, y + r * .3, r * .8, 0, 7); c.arc(r * .9, y + r * .2, r * .85, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(148,163,184,.6)'; c.lineWidth = 2; for (let i = 0; i < 14; i++) { const x = -s * .2 + i * s * .03, y0 = H * .5; c.beginPath(); c.moveTo(x, y0 - 10); c.lineTo(x - 6, s * .36); c.stroke(); }
    c.strokeStyle = '#fde047'; c.lineWidth = 2; c.beginPath(); c.moveTo(s * .45, -H * .5); c.lineTo(s * .45, s * .36); c.stroke(); T(c, 'نحو ١٠ كم', s * .47, 0, Math.max(10, s * .035), '#fde047', 'left'); };
  DR.coast = (c, s, t) => { c.fillStyle = '#e7c58f'; c.fillRect(-s, -s, 2 * s, 2 * s); const g = c.createLinearGradient(-s * .6, 0, s * .2, 0); g.addColorStop(0, '#075985'); g.addColorStop(1, '#22d3ee'); c.fillStyle = g; c.beginPath(); c.moveTo(-s, -s); c.lineTo(s * .1, -s);
    for (let y = -s; y <= s; y += s * .05) c.lineTo(s * .1 + Math.sin(y / s * 5) * s * .06, y); c.lineTo(-s, s); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = Math.max(1, s * .006); for (let k = 0; k < 9; k++) { const off = ((t * 18 + k * s * .07) % (s * .63)); c.beginPath(); for (let y = -s; y <= s; y += s * .04) { const x = -s * .5 + off + Math.sin(y / s * 5) * s * .06 * (off / (s * .63)); y === -s ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); } };
  DR.track = (c, s, t) => { const L = s * 176 / 190, Wd = s * 92 / 190; c.fillStyle = '#15803d'; c.fillRect(-s, -s, 2 * s, 2 * s); c.fillStyle = '#b45309'; rr(c, -L / 2, -Wd / 2, L, Wd, Wd / 2); c.fill(); c.fillStyle = '#16a34a'; rr(c, -L / 2 + Wd * .13, -Wd / 2 + Wd * .13, L - Wd * .26, Wd * .74, Wd * .37); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1; for (let i = 1; i < 8; i++) { const d = Wd * .13 * i / 8; rr(c, -L / 2 + d, -Wd / 2 + d, L - 2 * d, Wd - 2 * d, Wd / 2 - d); c.stroke(); }
    const a = t * .4, r2 = (L - Wd) / 2, ph = a % 4; const pos = ph < 1 ? [-r2 + ph * 2 * r2, Wd * .44] : ph < 2 ? [r2 + Math.sin((ph - 1) * Math.PI) * Wd * .44, Math.cos((ph - 1) * Math.PI) * Wd * .44] : ph < 3 ? [r2 - (ph - 2) * 2 * r2, -Wd * .44] : [-r2 - Math.sin((ph - 3) * Math.PI) * Wd * .44, -Math.cos((ph - 3) * Math.PI) * Wd * .44];
    c.fillStyle = '#facc15'; c.beginPath(); c.arc(pos[0], pos[1], Math.max(2, s * .012), 0, 7); c.fill(); };
  const longi = (c, s, t, col, lab) => { const lam = s * .5; c.fillStyle = '#0b1020'; c.fillRect(-s, -s * .3, 2 * s, s * .6); for (let x = -s; x < s; x += lam / 18) { const ph = Math.sin(2 * Math.PI * (x / lam - t * .6)); c.strokeStyle = hexA(col, .3 + .6 * (ph + 1) / 2); c.lineWidth = Math.max(1, lam / 60 * (1 + ph)); c.beginPath(); c.moveTo(x, -s * .25); c.lineTo(x, s * .25); c.stroke(); }
    c.strokeStyle = '#fde047'; c.lineWidth = Math.max(1.5, s * .006); c.beginPath(); c.moveTo(-lam / 2, -s * .32); c.lineTo(lam / 2, -s * .32); c.stroke(); T(c, lab, 0, -s * .36, Math.max(11, s * .05), '#fde047'); };
  DR.snd20 = (c, s, t) => longi(c, s, t, '#a78bfa', 'λ ≈ ١٧ م');
  DR.snd1k = (c, s, t) => longi(c, s, t, '#f472b6', 'λ ≈ ٣٤ سم');
  DR.car = (c, s, t) => { c.save(); c.scale(s / 100, s / 100); c.fillStyle = '#334155'; c.fillRect(-120, 26, 240, 6); c.fillStyle = '#ef4444'; rr(c, -48, -6, 96, 26, 8); c.fill(); rr(c, -28, -26, 52, 24, 8); c.fill(); c.fillStyle = '#93c5fd'; rr(c, -22, -22, 40, 16, 4); c.fill(); c.fillStyle = '#0f172a'; c.beginPath(); c.arc(-30, 20, 9, 0, 7); c.arc(30, 20, 9, 0, 7); c.fill();
    c.strokeStyle = '#fb923c'; c.fillStyle = '#fb923c'; c.lineWidth = 3; c.beginPath(); c.moveTo(52, 4); c.lineTo(86, 4); c.stroke(); c.beginPath(); c.moveTo(92, 4); c.lineTo(82, -2); c.lineTo(82, 10); c.fill(); T(c, 'ت', 72, -6, 12, '#fdba74'); c.restore(); };
  DR.body = (c, s, t) => { const k = s / 1.75 / 100; c.save(); c.scale(k * 100 / 175 * 1.75, k * 100 / 175 * 1.75); c.translate(0, -87); c.strokeStyle = '#f5f0e1'; c.fillStyle = '#f5f0e1'; c.lineCap = 'round';
    c.beginPath(); c.ellipse(0, 10, 10, 12, 0, 0, 7); c.fill(); c.lineWidth = 4; c.beginPath(); c.moveTo(0, 22); c.lineTo(0, 92); c.stroke(); c.lineWidth = 2; for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(0, 40 + i * 6, 14 - Math.abs(i - 3), 3, 0, Math.PI, 0); c.stroke(); }
    c.lineWidth = 3.5; c.beginPath(); c.moveTo(-18, 30); c.lineTo(18, 30); c.moveTo(-18, 30); c.lineTo(-24, 62); c.lineTo(-27, 92); c.moveTo(18, 30); c.lineTo(24, 62); c.lineTo(27, 92); c.stroke();
    c.beginPath(); c.ellipse(0, 96, 16, 8, 0, 0, 7); c.stroke(); c.beginPath(); c.moveTo(-9, 100); c.lineTo(-11, 136); c.lineTo(-12, 172); c.moveTo(9, 100); c.lineTo(11, 136); c.lineTo(12, 172); c.stroke(); c.restore(); };
  DR.eye = (c, s, t) => { const R = s * .5; c.fillStyle = 'rgba(241,245,249,.95)'; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill(); c.strokeStyle = '#f87171'; c.lineWidth = R * .05; c.beginPath(); c.arc(0, 0, R * .95, -1, 1); c.stroke();
    c.fillStyle = '#0ea5e9'; c.beginPath(); c.ellipse(-R * .9, 0, R * .1, R * .42, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(165,243,252,.9)'; c.beginPath(); c.ellipse(-R * .62, 0, R * .14, R * .34, 0, 0, 7); c.fill(); c.strokeStyle = '#fbbf24'; c.lineWidth = R * .12; c.beginPath(); c.moveTo(R * .95, R * .1); c.lineTo(R * 1.5, R * .2); c.stroke(); };
  DR.skin = (c, s, t) => { const w2 = s, h2 = s * .8; c.fillStyle = '#fde68a'; c.fillRect(-w2 / 2, h2 * .15, w2, h2 * .35); c.fillStyle = '#fca5a5'; c.fillRect(-w2 / 2, -h2 * .3, w2, h2 * .45); c.fillStyle = '#d97706'; c.fillRect(-w2 / 2, -h2 * .4, w2, h2 * .1);
    c.strokeStyle = '#7c2d12'; c.lineWidth = s * .012; c.beginPath(); c.moveTo(-w2 * .2, -h2 * .7); c.lineTo(-w2 * .2, -h2 * .05); c.stroke(); c.fillStyle = '#9a3412'; c.beginPath(); c.ellipse(-w2 * .2, 0, s * .03, s * .06, 0, 0, 7); c.fill();
    c.strokeStyle = '#2563eb'; c.lineWidth = s * .01; c.beginPath(); c.moveTo(w2 * .15, -h2 * .4); for (let i = 0; i < 6; i++) c.lineTo(w2 * .15 + (i % 2 ? 12 : -12) * s / 400, -h2 * .3 + i * h2 * .06); c.stroke(); c.beginPath(); c.arc(w2 * .15, h2 * .08, s * .04, 0, 7); c.stroke();
    T(c, 'البشرة', w2 * .52, -h2 * .33, Math.max(10, s * .045), '#fde68a', 'left'); T(c, 'الأدمة', w2 * .52, -h2 * .05, Math.max(10, s * .045), '#fecaca', 'left'); T(c, 'نسيج دهني', w2 * .52, h2 * .35, Math.max(10, s * .045), '#fef3c7', 'left'); };
  DR.fasc = (c, s, t) => { const R = s * .5; c.fillStyle = '#4c0519'; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill(); c.strokeStyle = '#fda4af'; c.lineWidth = Math.max(1, R * .03); c.stroke(); let seed = 3; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 60; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * R * .85, x = Math.cos(a) * r, y = Math.sin(a) * r; c.fillStyle = '#be123c'; c.beginPath(); c.arc(x, y, R * .07, 0, 7); c.fill(); c.fillStyle = '#fecdd3'; c.beginPath(); c.arc(x + R * .04, y - R * .03, R * .015, 0, 7); c.fill(); } };
  DR.egg = (c, s, t) => { const R = s * .42; c.fillStyle = 'rgba(253,230,138,.35)'; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; c.beginPath(); c.arc(Math.cos(a) * R * 1.12, Math.sin(a) * R * 1.12, R * .12, 0, 7); c.fill(); }
    c.fillStyle = 'rgba(226,232,240,.35)'; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill(); c.fillStyle = '#fef3c7'; c.beginPath(); c.arc(0, 0, R * .88, 0, 7); c.fill(); c.fillStyle = '#c084fc'; c.beginPath(); c.arc(R * .2, -R * .15, R * .22, 0, 7); c.fill(); };
  DR.neuron = (c, s, t) => { const R = s * .12; c.strokeStyle = '#c4b5fd'; c.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + .3; c.lineWidth = Math.max(1, R * .25); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(Math.cos(a + .3) * R * 2, Math.sin(a + .3) * R * 2, Math.cos(a) * R * 3.4, Math.sin(a) * R * 3.4); c.stroke(); }
    c.lineWidth = Math.max(1, R * .35); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(s * .3, s * .05, s * .5, -s * .1, s * 1.2, s * .05); c.stroke(); c.fillStyle = '#8b5cf6'; c.beginPath(); c.arc(0, 0, R * 1.2, 0, 7); c.fill(); c.fillStyle = '#f5d0fe'; c.beginPath(); c.arc(0, 0, R * .45, 0, 7); c.fill();
    const k = (t * .4) % 1; c.fillStyle = '#fde047'; c.beginPath(); c.arc(s * .1 + k * s * .9, Math.sin(k * 3) * s * .05, R * .3, 0, 7); c.fill(); };
  DR.rods = (c, s, t) => { for (let i = -4; i <= 4; i++) { const cone = i % 2 === 0, x = i * s * .11; c.fillStyle = cone ? '#f59e0b' : '#a78bfa'; c.beginPath(); if (cone) { c.moveTo(x - s * .04, s * .3); c.lineTo(x, -s * .1); c.lineTo(x + s * .04, s * .3); } else c.rect(x - s * .025, -s * .4, s * .05, s * .7); c.fill(); c.fillStyle = '#e2e8f0'; c.beginPath(); c.arc(x, s * .36, s * .03, 0, 7); c.fill(); }
    T(c, 'عصوية', -s * .5, -s * .45, Math.max(10, s * .06), '#ddd6fe'); T(c, 'مخروطية', s * .45, -s * .2, Math.max(10, s * .06), '#fde68a'); };
  DR.light = (c, s, t) => { const lam = s, g = c.createLinearGradient(-s * 1.2, 0, s * 1.2, 0); ['#8b5cf6', '#3b82f6', '#22c55e', '#facc15', '#ef4444'].forEach((cc, i) => g.addColorStop(i / 4, cc)); c.strokeStyle = g; c.lineWidth = Math.max(2, s * .03); c.beginPath();
    for (let x = -s * 1.5; x <= s * 1.5; x += s * .02) { const y = Math.sin(2 * Math.PI * (x / lam - t * .5)) * s * .25; x === -s * 1.5 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); T(c, '٤٠٠ – ٧٠٠ نانومتر', 0, -s * .45, Math.max(12, s * .09), '#f8fafc'); };
  function rr(c, x, y, w2, h2, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w2, y, x + w2, y + h2, r); c.arcTo(x + w2, y + h2, x, y + h2, r); c.arcTo(x, y + h2, x, y, r); c.arcTo(x, y, x + w2, y, r); c.closePath(); }
  const unitLen = m => { const u = [[1e3, 'كم'], [1, 'م'], [1e-2, 'سم'], [1e-3, 'مم'], [1e-6, 'ميكرومتر'], [1e-9, 'نانومتر']]; for (const [f, n] of u) if (m >= f * .999) return AR(+(m / f).toPrecision(3)) + ' ' + n; return AR(m.toExponential(1)) + ' م'; };
  PF.routes.scale = () => {
    const cv = el('canvas', { class: 'wsc-cv', 'aria-label': 'مقياس الكون والعلوم: اسحب أو استخدم الشريط للتكبير والتصغير' });
    const rng = el('input', { type: 'range', class: 'wsc-rng', min: XMIN, max: XMAX, step: '0.001', value: XMAX, 'aria-label': 'شريط المقياس', dir: 'ltr' });
    const info = el('div', { class: 'wsc-info' });
    const chips = el('div', { class: 'wsc-chips' }, LV.map((o, i) => el('button', { type: 'button', 'data-i': i, onclick: () => { tx = Math.log10(o.s / .55); } }, o.n)));
    const fsB = el('button', { type: 'button', class: 'pf-btn', onclick: () => { const st = D.querySelector('.wsc-stage'); D.fullscreenElement ? D.exitFullscreen() : st.requestFullscreen && st.requestFullscreen(); } }, '⛶ ملء الشاشة');
    const playB = el('button', { type: 'button', class: 'pf-btn pri', onclick: () => { auto = !auto; playB.textContent = auto ? '⏸ إيقاف الرحلة' : '▶ رحلة تلقائية'; if (auto && x <= XMIN + .05) tx = x = XMAX; } }, '▶ رحلة تلقائية');
    PF.page('مقياس الكون والعلوم', PF.head('🔭 من الغلاف الجوي إلى موجة الضوء', 'مقياس الكون والعلوم', 'اسحب الشريط أو الصورة، أو استخدم عجلة الفأرة: رحلة متصلة عبر المقاييس تربط وحدات المنهج الخمس. اضغط على الجسم الظاهر لتفتح درسه.', '#0891b2'),
      el('section', { class: 'wsc-stage' }, cv, info, el('div', { class: 'wsc-ctl' }, el('span', null, '🔬 أصغر'), rng, el('span', null, 'أكبر 🌍'))), el('div', { class: 'pf-acts' }, playB, fsB), chips);
    const ctx = cv.getContext('2d'), dpr = Math.min(2, W.devicePixelRatio || 1); let w = 0, h = 0, x = XMAX, tx = XMAX, raf = 0, auto = false, focus = null; const t0 = performance.now();
    const size = () => { const r = cv.getBoundingClientRect(); w = r.width; h = r.height; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    const loop = () => { if (!cv.isConnected) return cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
      if (auto) { tx -= .006; if (tx <= XMIN) { tx = XMIN; auto = false; playB.textContent = '▶ رحلة تلقائية'; } }
      x += (tx - x) * .1; if (Math.abs(+rng.value - x) > .002) rng.value = x;
      const V = Math.pow(10, x), t = (performance.now() - t0) / 1000;
      const bg = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * .7); bg.addColorStop(0, '#0b1a33'); bg.addColorStop(1, '#020617'); ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
      let best = null, bestA = 0;
      LV.forEach(o => { const s = o.s / V * w, f = Math.log10(o.s / V / .55), a = Math.exp(-((f / (f > 0 ? .3 : .5)) ** 2)); if (a < .02) return; if (a > bestA) { bestA = a; best = o; }
        ctx.save(); ctx.globalAlpha = Math.min(1, a * 1.25); ctx.translate(w / 2, h / 2); try { DR[o.k](ctx, s, t); } catch (e) { } ctx.restore(); });
      // مسطرة المقياس
      const target = V * .22, p10 = Math.pow(10, Math.floor(Math.log10(target))), nice = [1, 2, 5].map(m => m * p10).filter(v => v <= target).pop() || p10, px = nice / V * w;
      ctx.fillStyle = 'rgba(2,6,23,.65)'; ctx.fillRect(18, h - 62, px + 40, 46); ctx.fillStyle = '#f8fafc'; ctx.fillRect(38, h - 30, px, 5); ctx.fillRect(38, h - 38, 3, 20); ctx.fillRect(38 + px - 3, h - 38, 3, 20); ctx.font = '700 15px Alexandria, Segoe UI, Tahoma'; ctx.textAlign = 'center'; ctx.fillText(unitLen(nice), 38 + px / 2, h - 42);
      ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(226,232,240,.8)'; ctx.fillText('عرض الشاشة ≈ ' + unitLen(V), w - 18, h - 24);
      if (best !== focus) { focus = best; chips.querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', LV[i] === best));
        info.replaceChildren(...(best ? [el('small', null, 'الحجم الحقيقي: ' + unitLen(best.s)), el('b', null, best.n), el('p', null, best.d), el('a', { class: 'pf-btn sm pri', href: '#/' + best.id + '/1' }, '🚀 افتح الدرس ' + (PF.info(best.id) || {}).code)] : [])); } };
    rng.addEventListener('input', () => { tx = +rng.value; auto = false; });
    cv.addEventListener('wheel', e => { e.preventDefault(); tx = Math.max(XMIN, Math.min(XMAX, tx + (e.deltaY > 0 ? .12 : -.12))); auto = false; }, { passive: false });
    let dr = null; cv.addEventListener('pointerdown', e => { dr = { y: e.clientY, x: e.clientX, m: 0 }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => { if (!dr) return; const d = (e.clientY - dr.y) + (dr.x - e.clientX); dr.m += Math.abs(e.clientY - dr.y) + Math.abs(e.clientX - dr.x); tx = Math.max(XMIN, Math.min(XMAX, tx - d * .006)); dr.y = e.clientY; dr.x = e.clientX; auto = false; });
    cv.addEventListener('pointerup', () => { if (dr && dr.m < 6 && focus) location.hash = '#/' + focus.id + '/1'; dr = null; });
    new ResizeObserver(size).observe(cv); size(); loop();
  };

  /* ======================= ٥) القصص العلمية بالتمرير ======================= */
  const SC = {};
  const route = (d, extra) => `<svg viewBox="0 0 1000 640" class="wst-svg" preserveAspectRatio="xMidYMid meet"><defs><filter id="wstG"><feGaussianBlur stdDeviation="6"/></filter><radialGradient id="wstB"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#fde047"/><stop offset="1" stop-color="#fde04700"/></radialGradient></defs>${extra || ''}<path class="wst-ghost" d="${d}"/><path class="wst-path" d="${d}"/><path class="wst-path glow" d="${d}" filter="url(#wstG)"/><circle class="wst-dot" r="18" fill="url(#wstB)"/><circle class="wst-dot2" r="7" fill="#fff"/></svg>`;
  SC.L01 = { svg: () => route('M60 330 C 180 330, 260 330, 940 330', `<rect x="0" y="0" width="1000" height="640" fill="#04172a"/><path class="wst-wave" d="" fill="none" stroke="#22d3ee" stroke-width="6"/><g class="wst-buoy"><circle cx="0" cy="0" r="22" fill="#f97316"/><rect x="-3" y="-60" width="6" height="40" fill="#e2e8f0"/></g><circle cx="60" cy="330" r="26" fill="#a78bfa"/><text x="60" y="400" fill="#ddd6fe" font-size="24" text-anchor="middle">جسم يهتز</text><text x="760" y="560" fill="#fed7aa" font-size="24" text-anchor="middle">العوّامة تهتز في مكانها ولا تنتقل</text>`),
    upd(svg, p) { const ph = p * 14; let d = ''; for (let x = 60; x <= 940; x += 6) { const env = Math.min(1, Math.max(0, (p * 1100 - (x - 60)) / 120)); const y = 330 - 70 * env * Math.sin((x - 60) / 70 - ph); d += (x === 60 ? 'M' : 'L') + x + ' ' + y.toFixed(1); } svg.querySelector('.wst-wave').setAttribute('d', d);
      const bx = 760, env = Math.min(1, Math.max(0, (p * 1100 - (bx - 60)) / 120)); svg.querySelector('.wst-buoy').setAttribute('transform', `translate(${bx} ${330 - 70 * env * Math.sin((bx - 60) / 70 - ph)})`); } };
  SC.L03 = { svg: () => route('M70 300 C 150 300, 200 300, 290 320 L 420 320 C 470 320, 500 300, 560 300 C 640 300, 660 360, 720 360 C 800 360, 840 260, 930 200', `<rect width="1000" height="640" fill="#0c0a1d"/>
      <path d="M120 170 C 40 220, 40 420, 140 470 C 200 450, 220 380, 210 340 L 290 340 L 290 300 L 210 300 C 230 250, 200 190, 120 170 Z" fill="#fca5a5" opacity=".85"/><rect x="290" y="296" width="130" height="48" rx="20" fill="#fecaca" opacity=".5"/>
      <ellipse cx="425" cy="320" rx="10" ry="46" fill="#f9a8d4"/><g fill="#fde68a"><circle cx="480" cy="300" r="13"/><rect x="500" y="290" width="26" height="14" rx="6"/><path d="M540 290 l20 0 l-4 26 l-12 0 z"/></g>
      <path d="M690 380 C 620 380, 620 300, 690 300 C 760 300, 760 400, 680 410 C 590 420, 580 290, 680 280" fill="none" stroke="#c084fc" stroke-width="16" stroke-linecap="round"/><path d="M760 340 C 820 300, 860 240, 900 210" fill="none" stroke="#fbbf24" stroke-width="10"/>
      <ellipse cx="930" cy="170" rx="56" ry="42" fill="#f0abfc" opacity=".65"/>${[0, 1, 2].map(i => `<path class="wst-arc" d="M${20 + i * 18} ${250 - i * 6} q 30 50 0 100" fill="none" stroke="#67e8f9" stroke-width="4"/>`).join('')}
      <text x="150" y="530" fill="#fecaca" font-size="24" text-anchor="middle">الصيوان</text><text x="425" y="400" fill="#fbcfe8" font-size="24" text-anchor="middle">الطبلة</text><text x="520" y="260" fill="#fde68a" font-size="24" text-anchor="middle">العظيمات</text><text x="690" y="460" fill="#e9d5ff" font-size="24" text-anchor="middle">القوقعة</text><text x="930" y="110" fill="#f5d0fe" font-size="24" text-anchor="middle">الدماغ</text>`),
    upd(svg, p) { svg.querySelectorAll('.wst-arc').forEach((a, i) => a.setAttribute('transform', `translate(${((p * 400 + i * 40) % 160)} 0)`)); svg.querySelectorAll('ellipse')[0].setAttribute('rx', 10 + Math.abs(Math.sin(p * 60)) * 4); } };
  SC.L04 = { svg: () => route('M40 320 L 330 320 L 450 320 C 560 320, 650 320, 760 320 C 820 320, 860 260, 940 200', `<rect width="1000" height="640" fill="#061420"/>
      <circle cx="590" cy="320" r="220" fill="rgba(226,232,240,.08)" stroke="rgba(226,232,240,.6)" stroke-width="5"/><path d="M380 220 C 340 270, 340 370, 380 420" fill="none" stroke="#7dd3fc" stroke-width="8"/>
      <ellipse cx="450" cy="320" rx="26" ry="80" fill="rgba(165,243,252,.45)" stroke="#a5f3fc" stroke-width="3"/><path d="M780 190 C 830 260, 830 380, 780 450" fill="none" stroke="#f87171" stroke-width="10"/><path d="M805 330 C 860 300, 900 250, 940 200" fill="none" stroke="#fbbf24" stroke-width="12"/>
      <ellipse cx="950" cy="160" rx="44" ry="34" fill="#f0abfc" opacity=".6"/>${[-60, -30, 30, 60].map(d => `<path d="M40 ${320 + d} L 380 ${320 + d} L 790 320" fill="none" stroke="rgba(253,224,71,.35)" stroke-width="3"/>`).join('')}
      <text x="370" y="470" fill="#bae6fd" font-size="24" text-anchor="middle">القرنية</text><text x="455" y="440" fill="#a5f3fc" font-size="24" text-anchor="middle">العدسة</text><text x="820" y="490" fill="#fecaca" font-size="24" text-anchor="middle">الشبكية</text><text x="940" y="110" fill="#f5d0fe" font-size="24" text-anchor="middle">الدماغ</text>`) };
  SC.L08 = { svg: () => route('M170 520 C 260 450, 380 300, 520 250 C 600 225, 640 260, 640 300 C 640 340, 600 380, 520 380 C 400 380, 300 470, 230 540', `<rect width="1000" height="640" fill="#0f0820"/>
      <rect x="80" y="540" width="200" height="40" rx="8" fill="#ef4444" opacity=".8"/><text x="180" y="620" fill="#fecaca" font-size="22" text-anchor="middle">سطح ساخن (المنبه)</text>
      <g transform="translate(640 300)"><ellipse rx="110" ry="88" fill="#e9d5ff" opacity=".25" stroke="#c4b5fd" stroke-width="4"/><path d="M-60 -30 C -20 -60, 20 -60, 60 -30 C 30 0, 30 0, 60 30 C 20 60, -20 60, -60 30 C -30 0, -30 0, -60 -30 Z" fill="#a78bfa" opacity=".8"/></g>
      <text x="640" y="430" fill="#ddd6fe" font-size="24" text-anchor="middle">الحبل الشوكي</text><text x="380" y="240" fill="#93c5fd" font-size="22" text-anchor="middle">عصبون حسي ←</text><text x="360" y="460" fill="#fda4af" font-size="22" text-anchor="middle">→ عصبون حركي</text>
      <path d="M180 470 C 220 430, 260 420, 300 430" fill="none" stroke="#fb7185" stroke-width="26" stroke-linecap="round" opacity=".6"/><text x="250" y="400" fill="#fecdd3" font-size="22" text-anchor="middle">العضلة</text>`) };
  SC.L13 = { svg: () => route('M500 600 L 500 40', `<rect width="1000" height="640" fill="#020617"/><rect x="0" y="480" width="1000" height="160" fill="#0ea5e9" opacity=".35"/><rect x="0" y="300" width="1000" height="180" fill="#6366f1" opacity=".28"/><rect x="0" y="190" width="1000" height="110" fill="#7c3aed" opacity=".25"/><rect x="0" y="0" width="1000" height="190" fill="#4c1d95" opacity=".3"/>
      <rect x="0" y="380" width="1000" height="36" fill="#fde047" opacity=".18"/><text x="980" y="404" fill="#fef08a" font-size="20" text-anchor="end">طبقة الأوزون</text><rect x="0" y="600" width="1000" height="40" fill="#0f766e"/>
      <text x="30" y="560" fill="#e0f2fe" font-size="24">تروبوسفير ٠–١٠ كم</text><text x="30" y="350" fill="#e0e7ff" font-size="24">ستراتوسفير ١٠–٥٠ كم</text><text x="30" y="250" fill="#ede9fe" font-size="24">ميزوسفير ٥٠–٨٥ كم</text><text x="30" y="100" fill="#f5f3ff" font-size="24">ثيرموسفير ٨٥–٥٠٠ كم</text>
      <g class="wst-hud"><rect x="640" y="20" width="340" height="110" rx="16" fill="rgba(2,6,23,.75)" stroke="#38bdf8"/><text class="h1" x="960" y="64" fill="#f8fafc" font-size="30" text-anchor="end"></text><text class="h2" x="960" y="108" fill="#bae6fd" font-size="20" text-anchor="end"></text></g>`),
    upd(svg, p) { const km = p < .2 ? p / .2 * 10 : p < .55 ? 10 + (p - .2) / .35 * 40 : p < .78 ? 50 + (p - .55) / .23 * 35 : 85 + (p - .78) / .22 * 415;
      const trend = km < 10 ? 'تنخفض الحرارة كلما ارتفعنا' : km < 50 ? 'ترتفع الحرارة (الأوزون يمتص الأشعة فوق البنفسجية)' : km < 85 ? 'تنخفض الحرارة مرة أخرى' : 'ترتفع الحرارة كثيرًا';
      svg.querySelector('.wst-hud .h1').textContent = 'الارتفاع ≈ ' + AR(Math.round(km)) + ' كم'; svg.querySelector('.wst-hud .h2').textContent = trend + ' • والضغط يقل'; } };
  SC.L14 = { svg: () => route('M300 520 C 300 400, 380 260, 520 200 C 620 160, 720 180, 760 260 C 790 330, 790 420, 740 470 C 640 560, 420 560, 300 520', `<rect width="1000" height="640" fill="#04122a"/><rect y="500" width="560" height="140" fill="#0369a1"/><path d="M560 640 L 560 500 L 800 300 L 1000 420 L 1000 640 Z" fill="#334155"/><path d="M700 380 C 680 460, 600 520, 560 540" fill="none" stroke="#38bdf8" stroke-width="10"/>
      <circle cx="120" cy="110" r="60" fill="#fde047"/><g fill="#e2e8f0" opacity=".9"><ellipse cx="620" cy="170" rx="120" ry="44"/><ellipse cx="700" cy="140" rx="80" ry="40"/></g>${[0, 1, 2, 3, 4].map(i => `<line class="wst-rain" x1="${600 + i * 30}" y1="220" x2="${590 + i * 30}" y2="250" stroke="#7dd3fc" stroke-width="4"/>`).join('')}
      <text x="250" y="470" fill="#bae6fd" font-size="24">تبخر ↑</text><text x="560" y="110" fill="#f1f5f9" font-size="24">تكاثف</text><text x="800" y="250" fill="#7dd3fc" font-size="24">هطل</text><text x="620" y="600" fill="#e0f2fe" font-size="24">جريان</text>`),
    upd(svg, p) { svg.querySelectorAll('.wst-rain').forEach((r, i) => r.setAttribute('transform', `translate(0 ${((p * 900 + i * 37) % 160)})`)); } };
  SC.L19 = { svg: () => route('M80 560 Q 500 -240 920 560', `<rect width="1000" height="640" fill="#140a02"/><rect y="560" width="1000" height="80" fill="#3f3f46"/><g class="wst-arw"><line x1="0" y1="0" x2="0" y2="0" stroke="#4ade80" stroke-width="6"/></g><text class="wst-lab" x="500" y="60" fill="#fde68a" font-size="30" text-anchor="middle"></text>`),
    upd(svg, p) { const t = p, x = 80 + 840 * t, y = 560 - 800 * t * (1 - t), vy = -(1 - 2 * t) * 160, vx = 70; const ln = svg.querySelector('.wst-arw line');
      const pt = svg.querySelector('.wst-path'); let P; try { P = pt.getPointAtLength(pt.getTotalLength() * p); } catch (e) { P = { x, y }; } ln.setAttribute('x1', P.x); ln.setAttribute('y1', P.y); ln.setAttribute('x2', P.x + vx); ln.setAttribute('y2', P.y + vy);
      svg.querySelector('.wst-lab').textContent = p < .45 ? 'تتباطأ وهي تصعد' : p < .55 ? 'أقصى ارتفاع: السرعة الرأسية صفر' : 'تتسارع وهي تهبط'; } };
  SC.gen = (L, img) => ({ svg: () => route('M80 520 C 260 380, 360 560, 500 400 C 640 240, 760 420, 920 160', `<rect width="1000" height="640" fill="#0b1020"/>${img ? `<image href="${img}" x="0" y="0" width="1000" height="640" preserveAspectRatio="xMidYMid slice" opacity=".35"/>` : ''}<rect width="1000" height="640" fill="url(#wstV)"/><defs><radialGradient id="wstV"><stop offset=".4" stop-color="#0b1020" stop-opacity="0"/><stop offset="1" stop-color="#0b1020" stop-opacity=".9"/></radialGradient></defs>
      ${[[80, 520], [500, 400], [700, 330], [920, 160]].map((q, i) => `<circle class="wst-node" data-i="${i}" cx="${q[0]}" cy="${q[1]}" r="20" fill="#1e293b" stroke="#94a3b8" stroke-width="4"/><text x="${q[0]}" y="${q[1] + 8}" fill="#f8fafc" font-size="20" text-anchor="middle">${AR(i + 1)}</text>`).join('')}`),
    upd(svg, p) { svg.querySelectorAll('.wst-node').forEach(n => { const on = p >= +n.dataset.i / 3 - .02; n.setAttribute('fill', on ? '#f59e0b' : '#1e293b'); n.setAttribute('stroke', on ? '#fde68a' : '#94a3b8'); }); } });
  async function scrolly(id) {
    const main = D.getElementById('pf-main'); if (!main || main.querySelector('.wst')) return;
    const first = main.querySelector('.pf-self-s'); if (!first) return;
    let L; try { L = await PF.lesson(id); } catch (e) { return; } if (main.querySelector('.wst')) return;
    const v = L.visualSummary || {}, pr = v.process; if (!pr || !pr.steps) return;
    const def = SC[id] || SC.gen(L, WOW.puzzleOf(id)), u = PF.unit(PF.info(id).unit) || {};
    const steps = [{ h: '🎬 ' + pr.title, t: v.mainIdea || '' }].concat(pr.steps.map((s, i) => ({ h: AR(i + 1) + '. ' + s.h, t: s.t })));
    const stage = el('div', { class: 'wst-stage', html: def.svg() });
    const list = el('div', { class: 'wst-steps' }, steps.map((s, i) => el('article', { class: 'wst-step', 'data-i': i }, el('b', null, s.h), el('p', null, s.t))), el('div', { class: 'wst-end' }, '⬇️ أكمل الدرس بالتمرير'));
    const prog = el('div', { class: 'wst-prog' }, el('i'));
    const sec = el('section', { class: 'wst', style: '--uc:' + (u.color || '#22d3ee') }, el('div', { class: 'wst-sticky' }, stage, prog), list);
    first.before(el('div', { class: 'wst-kick' }, '🧭 رحلة علمية بالتمرير — مرّر للأسفل وشاهد ', el('b', null, pr.title)), sec);
    const svg = stage.querySelector('svg'), path = svg.querySelector('.wst-path'), glow = svg.querySelector('.wst-path.glow'), dot = svg.querySelector('.wst-dot'), dot2 = svg.querySelector('.wst-dot2');
    const len = path.getTotalLength(); [path, glow].forEach(p => { p.style.strokeDasharray = len; p.style.strokeDashoffset = len; });
    let ticking = false, lastP = -1;
    const upd = () => { ticking = false; if (!sec.isConnected) return D.removeEventListener('scroll', on, true);
      const r = sec.getBoundingClientRect(), vh = innerHeight, p = Math.max(0, Math.min(1, (vh * .35 - r.top) / Math.max(1, r.height - vh * .8)));
      if (Math.abs(p - lastP) < .001) return; lastP = p;
      [path, glow].forEach(q => q.style.strokeDashoffset = len * (1 - p)); const P = path.getPointAtLength(len * p); [dot, dot2].forEach(d => { d.setAttribute('cx', P.x); d.setAttribute('cy', P.y); });
      def.upd && def.upd(svg, p); prog.firstChild.style.width = (p * 100) + '%';
      const k = Math.min(steps.length - 1, Math.floor(p * steps.length * .999)); list.querySelectorAll('.wst-step').forEach((s, i) => { s.classList.toggle('on', i === k); s.classList.toggle('past', i < k); }); };
    const on = () => { if (!ticking) { ticking = true; requestAnimationFrame(upd); } };
    D.addEventListener('scroll', on, { passive: true, capture: true }); W.addEventListener('resize', on); upd();
  }
  WOW.scrolly = scrolly;

  /* ======================= الربط بالمسارات ======================= */
  const tick = () => {
    const hs = location.hash || '#/';
    if (hs === '#/' || hs === '#' || hs === '') homeGalaxy();
    if (/^#\/me\b/.test(hs)) holoAlbum();
    if (/^#\/g\//.test(hs)) certHook();
    arenaHook(); classHook();
    const m = /^#\/self\/(L\d\d)/.exec(hs); if (m) scrolly(m[1]);
    if (/^#\/lab\/?$/.test(hs)) labCard();
  };
  function labCard() { const main = D.getElementById('pf-main'); if (!main || main.querySelector('.wsc-card')) return; const head = main.querySelector('.pf-head'); if (!head) return;
    head.after(el('a', { class: 'wsc-card', href: '#/scale' }, el('span', { class: 'i' }, '🔭'), el('div', null, el('small', null, 'جديد • تجربة متحفية'), el('b', null, 'مقياس الكون والعلوم'), el('p', null, 'من الغلاف الجوي (١٠٠ كم) إلى موجة الضوء (٥٠٠ نانومتر) في شريط واحد يربط الوحدات الخمس.')), el('span', { class: 'go' }, 'ابدأ الرحلة ←'))); }
  const mo = new MutationObserver(() => { clearTimeout(mo._t); mo._t = setTimeout(tick, 60); });
  const go = () => { mo.observe(D.body, { childList: true, subtree: true }); tick(); };
  if (D.body) go(); else D.addEventListener('DOMContentLoaded', go);
  W.addEventListener('hashchange', () => setTimeout(tick, 120));
})();
