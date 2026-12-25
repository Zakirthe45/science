/* ============================================================
   فيلم الدرس في دقيقة (#/films) — فيلم متحرك قصير لكل درس يُبنى من محتواه:
   افتتاحية ← الفكرة في جملة ← المفاهيم ← العملية خطوة بخطوة ← تذكّر ← زبدة الدرس
   مع شريط زمني بفصول، وتعليق صوتي اختياري (قراءة آلية إن توفّر صوت عربي)، وملء الشاشة.
   ============================================================ */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF, X = W.XS, S = W.SCI || {}; if (!PF || !X) return;
  const el = X.el, AR = X.AR;
  const KIND = { U6: 'ripple', U7: 'neuron', U8: 'cells', U9: 'air', U10: 'speed' };
  const UC = { U6: ['#22d3ee', '#0e7490'], U7: ['#f472b6', '#9d174d'], U8: ['#a78bfa', '#5b21b6'], U9: ['#34d399', '#065f46'], U10: ['#fbbf24', '#92400e'] };
  const unitOf = id => (X.UNITS.find(u => u[2].includes(id)) || ['U6'])[0];
  const strip = t => String(t || '').replace(/<[^>]+>/g, '').trim();
  const ICS = ['atom', 'bulb', 'layers', 'target', 'star', 'compass'];

  function scenesOf(L) {
    const v = L.visualSummary || {}, inf = PF.info(L.meta.id) || {}, defs = (v.defs || []).filter(d => d.t && d.d).slice(0, 4), steps = ((v.process || {}).steps || []).slice(0, 5), rem = (v.remember || []).slice(0, 3);
    const sc = [];
    sc.push({ ch: 'الافتتاح', dur: 6, say: 'الدرس ' + (inf.code || '') + ': ' + (inf.title || L.meta.title), r: s => el('div', { class: 'fm-open' }, el('span', { class: 'fm-k' }, 'فيلم الدرس في دقيقة'), el('small', null, 'الدرس ' + AR(inf.code || '') + (inf.part ? ' • ' + inf.part : '')), el('h2', null, (inf.title || L.meta.title).split(' ').map((c, i) => el('i', { style: '--i:' + (i * 4) }, c + ' '))), el('div', { class: 'fm-line' })) });
    if (v.mainIdea) sc.push({ ch: 'الفكرة', dur: 8, say: strip(v.mainIdea), r: () => el('div', { class: 'fm-idea' }, el('span', { class: 'fm-k' }, 'الفكرة في جملة'), el('p', null, strip(v.mainIdea).split(' ').map((w, i) => el('i', { style: '--i:' + i }, w + ' ')))) });
    defs.forEach((d, i) => sc.push({ ch: i ? '' : 'المفاهيم', dur: 6.5, say: d.t + '. ' + strip(d.d), r: () => el('div', { class: 'fm-def' }, el('div', { class: 'fm-num' }, AR(i + 1) + ' / ' + AR(defs.length)), el('div', { class: 'fm-ic', html: X.ic(ICS[i % ICS.length]) }), el('h3', null, d.t), el('p', null, strip(d.d)), el('div', { class: 'fm-rings' }, el('i'), el('i'), el('i'))) }));
    if (steps.length >= 2) sc.push({ ch: 'العملية', dur: 3 + steps.length * 2.2, say: strip(v.process.title) + '. ' + steps.map(s => strip(s.h) + ': ' + strip(s.t)).join('. '), r: () => el('div', { class: 'fm-proc' }, el('span', { class: 'fm-k' }, strip(v.process.title)), el('ol', null, steps.map((s, i) => el('li', { style: '--i:' + i }, el('b', null, AR(i + 1)), el('div', null, el('strong', null, strip(s.h)), el('span', null, strip(s.t)))))) ) });
    if (rem.length) sc.push({ ch: 'تذكّر', dur: 3 + rem.length * 2.3, say: 'تذكّر: ' + rem.map(strip).join('. '), r: () => el('div', { class: 'fm-rem' }, el('span', { class: 'fm-k', html: X.ic('bolt') + 'تذكّر' }), rem.map((t, i) => el('p', { style: '--i:' + i }, strip(t)))) });
    sc.push({ ch: 'الزبدة', dur: 7, say: strip(v.conclusion || v.mainIdea), r: () => el('div', { class: 'fm-end' }, el('span', { class: 'fm-k' }, 'زبدة الدرس'), el('p', null, strip(v.conclusion || v.mainIdea)), el('div', { class: 'fm-ctas' }, el('a', { href: '#/' + L.meta.id + '/1', html: X.ic('play') + 'افتح الدرس' }), el('a', { href: '#/gm/' + L.meta.id, html: X.ic('target') + 'العب لعبة الدرس' }), el('a', { href: '#/mis', html: X.ic('brain') + 'اختبر فهمك' }))) });
    return sc;
  }

  async function player(id) {
    const L = await PF.lesson(id), u = unitOf(id), [c1, c2] = UC[u], sc = scenesOf(L), total = sc.reduce((a, s) => a + s.dur, 0);
    let t = 0, started = false, playing = false, last = 0, idx = -1, raf = 0, voice = false, bd = null;
    const cv = el('canvas', { class: 'fm-bg' }), layer = el('div', { class: 'fm-layer' }), cap = el('div', { class: 'fm-cap' });
    const screen = el('div', { class: 'fm-screen', style: '--c1:' + c1 + ';--c2:' + c2 }, cv, el('div', { class: 'fm-vig' }), layer, cap, el('div', { class: 'fm-wm' }, 'منصة العلوم التفاعلية'));
    const bar = el('div', { class: 'fm-bar' }), fill = el('i'), chap = el('div', { class: 'fm-chaps' });
    let acc = 0, lastP = -99; sc.forEach(s => { s.t0 = acc; acc += s.dur; if (s.ch) { const pc = s.t0 / total * 100, tight = pc - lastP < 9; if (!tight) lastP = pc; chap.append(el('button', { type: 'button', class: tight ? 'tk' : null, title: s.ch, style: 'right:' + pc + '%', onclick: () => seek(s.t0) }, s.ch)); } });
    bar.append(fill, chap); bar.addEventListener('pointerdown', e => { const r = bar.getBoundingClientRect(); seek((r.right - e.clientX) / r.width * total); });
    const playB = el('button', { type: 'button', class: 'fm-play', 'aria-label': 'تشغيل' }), tm = el('span', { class: 'fm-tm ltr' });
    const icon = () => { playB.innerHTML = playing ? '<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg>'; };
    const arVoice = () => { try { return (speechSynthesis.getVoices() || []).find(v => /^ar/i.test(v.lang)); } catch (e) { return null; } };
    const speak = txt => { if (!voice || !W.speechSynthesis) return; try { speechSynthesis.cancel(); const u2 = new SpeechSynthesisUtterance(txt); const v = arVoice(); if (v) u2.voice = v; u2.lang = 'ar'; u2.rate = 1.02; speechSynthesis.speak(u2); } catch (e) { } };
    const show = i => { idx = i; const s = sc[i]; layer.replaceChildren(s.r()); layer.className = 'fm-layer in'; cap.textContent = s.say; if (bd && bd.flash) try { bd.flash(); } catch (e) { } speak(s.say); if (!playing) layer.classList.add('paused'); };
    const seek = x => { started = true; t = Math.max(0, Math.min(total - .01, x)); const i = sc.findIndex(s => t >= s.t0 && t < s.t0 + s.dur); show(i); paintT(); };
    const paintT = () => { fill.style.width = (t / total * 100) + '%'; const f = v => AR(Math.floor(v / 60) + ':' + String(Math.floor(v % 60)).padStart(2, '0')); tm.textContent = f(t) + ' / ' + f(total); };
    const loop = now => { if (!screen.isConnected) { try { speechSynthesis.cancel(); } catch (e) { } try { bd && bd.stop(); } catch (e) { } return; } raf = requestAnimationFrame(loop); if (!playing) { last = now; return; } t += (now - last) / 1000; last = now; if (t >= total) { t = total; playing = false; icon(); layer.classList.add('paused'); paintT(); X.snd.fanfare(); return; } const i = sc.findIndex(s => t >= s.t0 && t < s.t0 + s.dur); if (i !== idx) show(i); paintT(); };
    const toggle = () => { if (t >= total - .02) { t = 0; idx = -1; } playing = !playing; icon(); layer.classList.toggle('paused', !playing); if (playing && (idx < 0 || !started)) { started = true; show(Math.max(0, idx)); } if (!playing) { try { speechSynthesis.pause(); } catch (e) { } } else { try { speechSynthesis.resume(); } catch (e) { } } };
    playB.onclick = toggle; screen.addEventListener('click', e => { if (!e.target.closest('a,button')) toggle(); });
    const vB = el('button', { type: 'button', class: 'fm-cb', onclick: () => { voice = !voice; vB.classList.toggle('on', voice); if (voice && !arVoice()) S.toast && S.toast('لا يتوفر صوت عربي في هذا الجهاز؛ ستظهر الترجمة النصية فقط.'); if (voice && idx >= 0) speak(sc[idx].say); else try { speechSynthesis.cancel(); } catch (e) { } }, html: X.ic('wave') + '<span>التعليق الصوتي</span>' });
    const cB = el('button', { type: 'button', class: 'fm-cb on', onclick: () => { cap.hidden = !cap.hidden; cB.classList.toggle('on', !cap.hidden); }, html: X.ic('book') + '<span>الترجمة</span>' });
    const fB = el('button', { type: 'button', class: 'fm-cb', onclick: () => { const n = screen.parentNode; D.fullscreenElement ? D.exitFullscreen() : (n.requestFullscreen || n.webkitRequestFullscreen).call(n); }, html: X.ic('layers') + '<span>ملء الشاشة</span>' });
    const onKey = e => { if (!screen.isConnected) return D.removeEventListener('keydown', onKey); if (e.code === 'Space' && !/INPUT|TEXTAREA/.test(D.activeElement.tagName)) { e.preventDefault(); toggle(); } if (e.key === 'ArrowLeft') seek(t + 5); if (e.key === 'ArrowRight') seek(t - 5); };
    D.addEventListener('keydown', onKey);
    const all = X.UNITS.flatMap(x => x[2]), k = all.indexOf(id);
    X.page('films', 'فيلم الدرس: ' + L.meta.title, el('header', { class: 'fm-top xs-rv' }, el('a', { class: 'sx-back', href: '#/films', html: X.ic('folder') + '<span>كل الأفلام</span>' }), el('div', null, el('small', null, 'فيلم الدرس في دقيقة • ' + X.lessonName(id).split(':')[0]), el('h1', null, L.meta.title)), el('div', { class: 'fm-nav' }, k > 0 ? el('a', { href: '#/films/' + all[k - 1] }, '→ السابق') : null, k < all.length - 1 ? el('a', { href: '#/films/' + all[k + 1] }, 'التالي ←') : null)),
      el('section', { class: 'fm-wrap xs-rv', style: '--c1:' + c1 }, screen, el('div', { class: 'fm-ctrl' }, playB, bar, tm, el('div', { class: 'fm-cbs' }, cB, vB, fB))));
    try { if (W.WOW && W.WOW.backdrop) bd = W.WOW.backdrop(cv, KIND[u], { strength: 1.3 }); } catch (e) { }
    icon(); show(0); layer.classList.add('paused'); paintT(); raf = requestAnimationFrame(loop);
    layer.replaceChildren(el('div', { class: 'fm-poster' }, el('button', { type: 'button', class: 'fm-big', onclick: e => { e.stopPropagation(); toggle(); }, html: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg>' }), el('h2', null, L.meta.title), el('small', null, 'اضغط للتشغيل • ' + AR(Math.round(total)) + ' ثانية')));
    void raf;
  }
  function hub() {
    const all = X.UNITS.flatMap(u => u[2].map(id => [u[0], id]));
    X.page('films', 'فيلم الدرس في دقيقة', X.hero({ key: 'films', chip: ['play', 'عشرون فيلمًا قصيرًا'], small: 'فيلم الدرس', big: 'في دقيقة', lead: 'لكل درس فيلم متحرك قصير يلخّص الفكرة الرئيسة والمفاهيم والعملية خطوة بخطوة، بخلفية حيّة تناسب موضوع الوحدة. اعرضه في التهيئة أو الختام أو للمراجعة في البيت.', art: el('div', { class: 'fm-reel' }, el('div', { class: 'fm-proj' }), el('div', { class: 'fm-beamh' }), el('div', { class: 'fm-scr' }, el('b', null, '▶'), el('span', null, 'عرض خاص'))) }),
      X.UNITS.map(([u, n, ls], ui) => el('section', { class: 'fm-row xs-rv' }, el('h2', { style: '--c1:' + UC[u][0] }, el('i', null, AR(ui + 6)), n), el('div', { class: 'fm-posters' }, ls.map(id => { const inf = PF.info(id) || {}; return el('a', { class: 'fm-pc', href: '#/films/' + id, style: '--c1:' + UC[u][0] + ';--c2:' + UC[u][1] }, el('div', { class: 'fm-pa' }, el('span', null, AR(inf.code || '') + (inf.part ? ' • ' + inf.part : '')), el('b', null, inf.title || id), el('i', { html: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg>' })), el('small', null, '≈ ١ دقيقة')); })))));
    void all;
  }
  PF.routes.films = ([id]) => id && /^L\d\d$/.test(id) ? player(id) : hub();
})();
