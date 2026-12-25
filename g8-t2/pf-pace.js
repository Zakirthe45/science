/* ============================================================
   خريطة سير المنهج (#/pace) — خريطة مترو: ستة خطوط (الشُّعب) × عشرون محطة (الدروس)
   يحدّد المعلم موضع كل شعبة، وبداية الفصل ونهايته، فتظهر الخطة الزمنية والتأخر.
   ============================================================ */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF, X = W.XS, S = W.SCI || {}; if (!PF || !X) return;
  const el = X.el, AR = X.AR, db = X.db('pace');
  const secs = () => W.GM && W.GM.sections ? W.GM.sections() : Object.keys(W.STUDENTS_COUNT || W.STUDENTS || {});
  const LS = () => X.UNITS.flatMap(u => u[2]);
  const st = () => db.get({ start: '', end: '', pos: {}, log: {} });
  const LC = ['#22d3ee', '#f472b6', '#a3e635', '#fbbf24', '#a78bfa', '#fb7185', '#34d399', '#60a5fa'];
  const UC = ['#38bdf8', '#f472b6', '#a78bfa', '#34d399', '#fbbf24'];
  const planned = s => { if (!s.start || !s.end) return null; const a = new Date(s.start), b = new Date(s.end), t = new Date(); if (isNaN(a) || isNaN(b) || b <= a) return null; return Math.max(0, Math.min(20, (t - a) / (b - a) * 20)); };
  const nL = n => n === 1 ? 'بدرس' : n === 2 ? 'بدرسين' : n <= 10 ? 'بـ' + AR(n) + ' دروس' : 'بـ' + AR(n) + ' درسًا';
  const fmtD = d => AR(new Date(d).toLocaleDateString('ar-BH', { day: 'numeric', month: 'short' }).replace(/[٠-٩]/g, c => c));

  const metroArt = () => X.svg(520, 380, `<defs><filter id="mg"><feGaussianBlur stdDeviation="5"/></filter></defs>${[['#22d3ee', 'M40 300 C140 300 160 120 260 120 S420 60 490 60'], ['#f472b6', 'M40 90 C150 90 180 250 280 250 S430 300 490 300'], ['#a3e635', 'M40 190 H490'], ['#fbbf24', 'M120 360 C150 260 300 200 330 40']].map(([c, d]) => `<path d="${d}" stroke="${c}" stroke-width="14" fill="none" stroke-linecap="round" filter="url(#mg)" opacity=".5"/><path d="${d}" stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round"/>`).join('')}
    ${[[260, 120], [280, 250], [190, 190], [330, 190], [440, 190], [100, 190], [240, 190], [450, 75], [140, 300]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="#0b1022" stroke="#fff" stroke-width="4"/>`).join('')}
    <circle cx="240" cy="190" r="20" fill="#0b1022" stroke="#fde68a" stroke-width="5"/><circle cx="240" cy="190" r="34" fill="none" stroke="#fde68a" stroke-opacity=".35" stroke-width="3"/>
    <g transform="translate(370 190)"><rect x="-38" y="-19" width="76" height="38" rx="13" fill="#a3e635"/><rect x="-28" y="-11" width="18" height="11" rx="3" fill="#0b1022" opacity=".55"/><rect x="-4" y="-11" width="18" height="11" rx="3" fill="#0b1022" opacity=".55"/><rect x="20" y="-11" width="10" height="11" rx="3" fill="#0b1022" opacity=".55"/></g>`);
  function view() {
    const s = st(), L = LS(), SC = secs(), plan = planned(s);
    const W0 = 1500, H0 = 120 + SC.length * 74 + 40, x0 = 90, dx = (W0 - 170) / (L.length - 1), xOf = i => W0 - x0 - i * dx, yOf = k => 150 + k * 74;
    let svg = `<defs><filter id="pglow"><feGaussianBlur stdDeviation="4"/></filter><linearGradient id="pfade" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset="1" stop-color="#fff" stop-opacity=".08"/></linearGradient></defs>`;
    let ui = 0, acc = 0; X.UNITS.forEach(([u, n, ls], k) => { const a = xOf(acc) + dx / 2, b = xOf(acc + ls.length - 1) - dx / 2; svg += `<rect x="${b}" y="40" width="${a - b}" height="${H0 - 60}" rx="22" fill="${UC[k]}" fill-opacity=".06" stroke="${UC[k]}" stroke-opacity=".25" stroke-dasharray="4 6"/><text x="${(a + b) / 2}" y="72" text-anchor="middle" font-size="17" font-weight="900" fill="${UC[k]}" font-family="Alexandria,Readex Pro,Tahoma" direction="rtl">الوحدة ${AR(k + 6)}: ${n}</text>`; acc += ls.length; ui++; });
    L.forEach((id, i) => { const inf = PF.info(id) || {}; svg += `<text x="${xOf(i)}" y="104" text-anchor="middle" font-size="12.5" font-weight="800" fill="#cbd5e1" font-family="Readex Pro,Tahoma">${AR(inf.code || '')}${inf.part ? ' ' + inf.part : ''}</text>`; });
    if (plan !== null) { const px = W0 - x0 - Math.min(19.4, plan) * dx; svg += `<line x1="${px}" y1="112" x2="${px}" y2="${H0 - 34}" stroke="#fde68a" stroke-width="2.5" stroke-dasharray="8 6"/><rect x="${px - 60}" y="${H0 - 32}" width="120" height="26" rx="13" fill="#fde68a"/><text x="${px}" y="${H0 - 14}" text-anchor="middle" font-size="13" font-weight="900" fill="#422006" font-family="Readex Pro,Tahoma" direction="rtl">موضع الخطة اليوم</text>`; }
    SC.forEach((sec, k) => { const y = yOf(k), c = LC[k % LC.length], p = Math.max(0, Math.min(20, +(s.pos[sec] || 0)));
      svg += `<path d="M${xOf(0) + 30} ${y}H${xOf(19) - 30}" stroke="${c}" stroke-opacity=".18" stroke-width="10" stroke-linecap="round"/>`;
      if (p > 0) { const xe = p >= 20 ? xOf(19) - 30 : xOf(p - 1) - dx * .5; svg += `<path class="pc-run" d="M${xOf(0) + 30} ${y}H${xe}" stroke="${c}" stroke-width="10" stroke-linecap="round" filter="url(#pglow)" opacity=".6"/><path class="pc-run" d="M${xOf(0) + 30} ${y}H${xe}" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`; }
      L.forEach((id, i) => { const done = i < p, cur = i === p; svg += `<circle class="pc-st" data-s="${k}" data-i="${i}" cx="${xOf(i)}" cy="${y}" r="${cur ? 12 : 9}" fill="${done ? c : '#0b1022'}" stroke="${c}" stroke-width="${cur ? 4 : 3}" ${done ? '' : 'stroke-opacity=".55"'}/>`; });
      const tx = p >= 20 ? xOf(19) - 46 : xOf(p) ; svg += `<g class="pc-train" style="--x:${tx}px;--y:${y}px"><rect x="-34" y="-17" width="68" height="34" rx="12" fill="${c}"/><rect x="-26" y="-10" width="16" height="10" rx="3" fill="#0b1022" opacity=".55"/><rect x="-6" y="-10" width="16" height="10" rx="3" fill="#0b1022" opacity=".55"/><text x="0" y="13" text-anchor="middle" font-size="12" font-weight="900" fill="#0b1022" font-family="Readex Pro,Tahoma" direction="rtl">${AR(sec)}</text></g>`;
      svg += `<text x="${W0 - 30}" y="${y + 5}" text-anchor="end" font-size="16" font-weight="900" fill="${c}" font-family="Readex Pro,Tahoma" direction="rtl">${AR(sec)}</text>`; });
    const map = el('div', { class: 'pc-map', html: X.svg(W0, H0, svg) });
    map.addEventListener('click', e => { const t = e.target.closest('.pc-st'); if (!t) return; const sec = SC[+t.dataset.s], i = +t.dataset.i;
      X.teacherGate('تحديث موضع الشعبة ' + sec, () => { db.up(v => { const cur = +(v.pos[sec] || 0), np = i + 1 === cur ? i : i + 1; v.pos[sec] = np; (v.log[sec] = v.log[sec] || []).push({ p: np, t: Date.now() }); v.log[sec] = v.log[sec].slice(-60); return v; }, st()); X.snd.advance(); view(); }); });
    /* بطاقات الشعب */
    const cards = el('div', { class: 'pc-cards' }, SC.map((sec, k) => { const p = +(s.pos[sec] || 0), c = LC[k % LC.length], next = L[p], diff = plan === null ? null : Math.round((p - plan) * 10) / 10;
      const tag = diff === null ? ['حدّد مواعيد الفصل', '#94a3b8'] : diff <= -1.5 ? ['متأخرة ' + nL(Math.round(-diff)), '#f87171'] : diff >= 1.5 ? ['متقدمة ' + nL(Math.round(diff)), '#60a5fa'] : ['في الموعد ✓', '#4ade80'];
      const lastLog = (s.log[sec] || []).slice(-1)[0];
      return el('article', { class: 'pc-card xs-rv', style: '--c:' + c }, el('header', null, el('b', null, sec), el('span', { style: '--t:' + tag[1] }, tag[0])), el('div', { class: 'pc-prog' }, el('i', { style: 'width:' + p / 20 * 100 + '%' })), el('small', null, 'أنهت ' + AR(p) + ' من ٢٠ درسًا' + (lastLog ? ' • آخر تحديث ' + fmtD(lastLog.t) : '')),
        next ? el('div', { class: 'pc-next' }, el('small', null, 'الحصة القادمة'), el('b', null, X.lessonName(next)), el('div', { class: 'pc-links' }, el('a', { href: '#/' + next + '/1', html: X.ic('play') + '<span>العرض</span>' }), el('a', { href: '#/plans', html: X.ic('book') + '<span>الخطة</span>' }), el('a', { href: '#/gm/' + next, html: X.ic('star') + '<span>الألعاب</span>' }))) : el('div', { class: 'pc-next done' }, el('b', null, '🏁 أنهت المنهج كاملًا'))); }));
    const sIn = el('input', { type: 'date', class: 'sx-in', value: s.start }), eIn = el('input', { type: 'date', class: 'sx-in', value: s.end });
    const saveDates = () => X.teacherGate('تحديد مواعيد الفصل', () => { db.up(v => { v.start = sIn.value; v.end = eIn.value; return v; }, st()); view(); });
    sIn.onchange = saveDates; eIn.onchange = saveDates;
    const avg = SC.length ? SC.reduce((a, k) => a + +(s.pos[k] || 0), 0) / SC.length : 0, behind = SC.slice().sort((a, b) => (+(s.pos[a] || 0)) - (+(s.pos[b] || 0)))[0];
    X.page('pace', 'خريطة سير المنهج', X.hero({ key: 'pace', chip: ['map', 'ست شعب على خريطة واحدة'], small: 'خريطة', big: 'سير المنهج', lead: 'كل شعبة خط مترو، وكل درس محطة. انقر المحطة التي وصلت إليها الشعبة، فيتحرك قطارها، وتظهر الحصة القادمة وروابطها، ويقارن النظام موضعها بالخطة الزمنية للفصل.', stats: [['chart', AR(Math.round(avg * 5)) + '٪', 'متوسط الإنجاز'], ['flag', behind ? AR(behind) : '—', 'الأقل تقدّمًا'], ['layers', '٢٠', 'محطة']], art: metroArt() }),
      el('section', { class: 'xpanel pc-dates xs-rv' }, el('label', { class: 'ex-f' }, el('span', null, 'بداية الفصل'), sIn), el('label', { class: 'ex-f' }, el('span', null, 'نهاية الفصل (آخر حصة)'), eIn), el('p', null, X.icn('bulb'), 'انقر محطة على أي خط لتحديد آخر درس أنهته الشعبة (النقر مرة أخرى يتراجع خطوة). التعديل للمعلم فقط.')),
      el('section', { class: 'pc-wrap xs-rv' }, map), cards);
  }
  PF.routes.pace = () => view();
})();
