/* =====================================================
   pf-timss.js — «ميدان TIMSS الدولي» — المسار #/timss
   لوحة الجاهزية (مخطط راداري للمجالات المعرفية) • ٣ أوضاع تدريب • بيئة eTIMSS بأدوات عائمة
   (آلة حاسبة، مسطرة ومنقلة، قلم تظليل، علم المراجعة) • تقرير تشخيصي وبطاقة جاهزية للطباعة
   التخزين: sci_timss_v1
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF, S = W.SCI, X = W.XS;
  if (!PF || !X || !W.TIMSS) return;
  const el = X.el, AR = X.AR, db = X.db('sci_timss_v1');
  const DOM = { k: ['المعرفة', 'Knowing', '#38bdf8'], a: ['التطبيق', 'Applying', '#2dd4bf'], r: ['الاستدلال', 'Reasoning', '#a78bfa'] };
  const ALL = () => W.TIMSS.flatMap(t => t.items.map(it => Object.assign({ task: t }, it)));
  const OALL = () => (W.TIMSS_ORIG || []).flatMap(t => t.items.map(it => Object.assign({ task: t }, it)));
  const srcTag = it => it.orig ? 'سؤال أصلي بأسلوب TIMSS' : 'TIMSS • ' + it.src + (it.adapted ? ' • مُعدّل' : '') + (it.derived ? ' • مشتق' : '');
  const st = () => db.get({ items: {}, runs: [] });
  const domStats = () => { const s = st().items, out = {}; Object.keys(DOM).forEach(d => { const its = ALL().filter(i => i.d === d), tried = its.filter(i => s[i.id]); out[d] = { n: its.length, tried: tried.length, ok: tried.filter(i => s[i.id].ok).length, p: tried.length ? Math.round(tried.filter(i => s[i.id].ok).length / its.length * 100) : 0 }; }); return out; };
  const readiness = () => { const d = domStats(); return Math.round((d.k.p + d.a.p + d.r.p) / 3); };

  /* ---------- مخطط راداري ثلاثي ---------- */
  const radar = (vals, size = 320) => {
    const c = size / 2, R = size * .38, ang = i => -Math.PI / 2 + i * 2 * Math.PI / 3, P = (i, k) => [c + Math.cos(ang(i)) * R * k, c + Math.sin(ang(i)) * R * k];
    const keys = ['k', 'a', 'r'];
    const rings = [.25, .5, .75, 1].map(k => `<polygon points="${keys.map((_, i) => P(i, k).join(',')).join(' ')}" fill="none" stroke="currentColor" stroke-opacity="${k === 1 ? .5 : .18}"/>`).join('');
    const spokes = keys.map((_, i) => `<line x1="${c}" y1="${c}" x2="${P(i, 1)[0]}" y2="${P(i, 1)[1]}" stroke="currentColor" stroke-opacity=".25"/>`).join('');
    const poly = `<polygon class="tm-rpoly" points="${keys.map((k, i) => P(i, Math.max(.04, vals[k] / 100)).join(',')).join(' ')}" fill="rgba(45,212,191,.28)" stroke="#2dd4bf" stroke-width="3"/>`;
    const dots = keys.map((k, i) => { const [x, y] = P(i, Math.max(.04, vals[k] / 100)); return `<circle cx="${x}" cy="${y}" r="6" fill="${DOM[k][2]}"><title>${DOM[k][0]}</title></circle>`; }).join('');
    const labs = keys.map((k, i) => { const [x, y] = P(i, 1.2); return `<text x="${x}" y="${y - 6}" text-anchor="middle" font-size="15" font-weight="800" fill="${DOM[k][2]}" font-family="Readex Pro,Segoe UI,Tahoma">${DOM[k][0]}</text><text x="${x}" y="${y + 14}" text-anchor="middle" font-size="16" font-weight="900" fill="${DOM[k][2]}" font-family="Readex Pro,Segoe UI,Tahoma" direction="rtl" unicode-bidi="embed">${AR(vals[k])}٪</text>`; }).join('');
    return el('div', { class: 'tm-radar', html: X.svg(size, size, rings + spokes + poly + dots + labs) });
  };

  /* ======================= اللوحة الرئيسية ======================= */
  const DDESC = { k: 'تذكّر الحقائق والمصطلحات، والتعرّف على الأمثلة، ووصف التراكيب والعمليات.', a: 'المقارنة والتصنيف، واستخدام النماذج والقوانين، وتفسير المعلومات في مواقف مألوفة.', r: 'التحليل والتركيب، وصياغة الفرضيات وتصميم الاستقصاء، والاستنتاج في مواقف جديدة.' };
  const DIC = { k: 'bulb', a: 'gear', r: 'compass' };
  const gauge = (v) => { const R = 104, C = 2 * Math.PI * R, ticks = Array.from({ length: 60 }, (_, i) => { const a = i / 60 * 2 * Math.PI - Math.PI / 2, r1 = 124, r2 = i % 5 ? 130 : 136; return `<line x1="${140 + Math.cos(a) * r1}" y1="${140 + Math.sin(a) * r1}" x2="${140 + Math.cos(a) * r2}" y2="${140 + Math.sin(a) * r2}" stroke="currentColor" stroke-opacity="${i / 60 * 100 < v ? .9 : .2}" stroke-width="${i % 5 ? 1.5 : 2.5}"/>`; }).join('');
    return el('div', { class: 'tm-gauge', html: X.svg(280, 280, `<defs><linearGradient id="tmg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5eead4"/><stop offset=".55" stop-color="#38bdf8"/><stop offset="1" stop-color="#a78bfa"/></linearGradient><filter id="tmgl"><feGaussianBlur stdDeviation="6"/></filter></defs>${ticks}<circle cx="140" cy="140" r="${R}" fill="none" stroke="currentColor" stroke-opacity=".12" stroke-width="18"/><circle class="tm-garc" cx="140" cy="140" r="${R}" fill="none" stroke="url(#tmg)" stroke-width="18" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-to="${C * (1 - Math.max(.005, v / 100))}" transform="rotate(-90 140 140)"/><circle class="tm-garc" cx="140" cy="140" r="${R}" fill="none" stroke="url(#tmg)" stroke-width="18" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-to="${C * (1 - Math.max(.005, v / 100))}" transform="rotate(-90 140 140)" filter="url(#tmgl)" opacity=".6"/>`) }, el('div', { class: 'tm-gnum' }, el('b', { class: 'tm-cnt' }, '٠'), el('span', null, '٪'))); };
  /* شعار الميدان: كرة أرضية رقمية من النقاط بثلاثة مدارات للمجالات المعرفية (رسم أصلي) */
  function emblem(host) {
    const cv = el('canvas', { class: 'tm-globe', 'aria-hidden': 'true' }); host.prepend(cv);
    const ctx = cv.getContext('2d'), N = 720, P = [], ga = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) { const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = ga * i; P.push([Math.cos(th) * r, y, Math.sin(th) * r]); }
    const arcs = Array.from({ length: 7 }, () => [P[Math.floor(Math.random() * N)], P[Math.floor(Math.random() * N)], Math.random()]);
    const orb = [['k', 1.25, .2, 1.3], ['a', 1.12, 2.3, 1.48], ['r', 1.32, 4.2, 1.66]];
    let raf = 0, t0 = performance.now(), W2 = 0, H2 = 0, dpr = 1;
    const size = () => { const r = cv.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); W2 = r.width; H2 = r.height; cv.width = W2 * dpr; cv.height = H2 * dpr; };
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const frame = now => {
      if (!D.body.contains(cv)) return cancelAnimationFrame(raf);
      if (!W2) size(); const t = (now - t0) / 1000, R = Math.min(W2, H2) * .31, cx = W2 / 2, cy = H2 / 2, ry = t * .22, tl = .38;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W2, H2);
      const rot = ([x, y, z]) => { const c = Math.cos(ry), s2 = Math.sin(ry); let X1 = x * c + z * s2, Z1 = -x * s2 + z * c; const c2 = Math.cos(tl), s3 = Math.sin(tl); const Y1 = y * c2 - Z1 * s3; Z1 = y * s3 + Z1 * c2; return [X1, Y1, Z1]; };
      const halo = ctx.createRadialGradient(cx, cy, R * .2, cx, cy, R * 1.9); halo.addColorStop(0, 'rgba(45,212,191,.28)'); halo.addColorStop(.5, 'rgba(56,189,248,.08)'); halo.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = halo; ctx.fillRect(0, 0, W2, H2);
      const body = ctx.createRadialGradient(cx - R * .35, cy - R * .4, R * .1, cx, cy, R); body.addColorStop(0, 'rgba(56,189,248,.22)'); body.addColorStop(1, 'rgba(6,18,38,.85)'); ctx.fillStyle = body; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(94,234,212,.35)'; ctx.lineWidth = 1; ctx.stroke();
      for (const p of P) { const [x, y, z] = rot(p); const a = z > 0 ? .35 + .65 * z : .1 + .12 * (1 + z); ctx.fillStyle = `rgba(${z > 0 ? '190,248,255' : '56,189,248'},${a})`; const s3 = z > 0 ? 1.4 + 1.3 * z : 1.2; ctx.fillRect(cx + x * R - s3 / 2, cy + y * R - s3 / 2, s3, s3); }
      arcs.forEach(([p1, p2, ph]) => { const k = ((t * .35 + ph) % 1); ctx.beginPath(); for (let i = 0; i <= 24; i++) { const u = i / 24; let v = [p1[0] + (p2[0] - p1[0]) * u, p1[1] + (p2[1] - p1[1]) * u, p1[2] + (p2[2] - p1[2]) * u]; const L = Math.hypot(...v) || 1, lift = 1 + .35 * Math.sin(Math.PI * u); v = v.map(q => q / L * lift); const [x, y, z] = rot(v); if (z < -.1) { ctx.moveTo(cx + x * R, cy + y * R); continue; } i ? ctx.lineTo(cx + x * R, cy + y * R) : ctx.moveTo(cx + x * R, cy + y * R); } const g = ctx.createLinearGradient(0, 0, W2, H2); g.addColorStop(0, 'rgba(94,234,212,0)'); g.addColorStop(k, 'rgba(94,234,212,.9)'); g.addColorStop(Math.min(1, k + .15), 'rgba(167,139,250,0)'); ctx.strokeStyle = g; ctx.lineWidth = 1.6; ctx.stroke(); });
      orb.forEach(([k, inc, ph, rr], oi) => { const col = DOM[k][2], node = oi * 1.05 - .9;
        const pt = a => { let x = Math.cos(a) * rr, y = 0, z = Math.sin(a) * rr; const y1 = y * Math.cos(inc) - z * Math.sin(inc), z1 = y * Math.sin(inc) + z * Math.cos(inc); const x2 = x * Math.cos(node) - y1 * Math.sin(node), y2 = x * Math.sin(node) + y1 * Math.cos(node); return [cx + x2 * R, cy + y2 * R, z1]; };
        for (let i = 0; i < 96; i++) { const p1 = pt(i / 96 * 6.2832), p2 = pt((i + 1) / 96 * 6.2832); if (i % 2) continue; ctx.strokeStyle = col; ctx.globalAlpha = p1[2] > 0 ? .55 : .16; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke(); }
        ctx.globalAlpha = 1; const [X1, Y1, Z1] = pt(ph + t * (.42 - oi * .08)); const sc = Z1 > 0 ? 1 : .7;
        const gl = ctx.createRadialGradient(X1, Y1, 0, X1, Y1, 20 * sc); gl.addColorStop(0, col); gl.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(X1, Y1, 20 * sc, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(X1, Y1, 3.6 * sc, 0, 7); ctx.fill();
        ctx.font = '800 13px Readex Pro,Segoe UI,Tahoma'; ctx.textAlign = 'center'; ctx.direction = 'rtl'; ctx.fillStyle = col; ctx.globalAlpha = Z1 > 0 ? 1 : .55; ctx.fillText(DOM[k][0], X1, Y1 - 16); ctx.globalAlpha = 1; });
      if (!still) raf = requestAnimationFrame(frame);
    };
    addEventListener('resize', () => { W2 = 0; }, { passive: true }); raf = requestAnimationFrame(frame);
  }
  PF.routes.timss = ([mode, arg]) => {
    if (mode === 'run') return;
    const d = domStats(), rd = readiness(), s = st(), core = ALL().filter(i => i.core).length, logo = s.logo;
    const status = rd >= 75 ? ['جاهز للمنافسة الدولية', '#4ade80'] : rd >= 40 ? ['في منتصف الطريق — واصل', '#fbbf24'] : ['بداية الرحلة — ابدأ بالمحاكاة', '#5eead4'];
    const fact = (ic, b, t) => el('div', { class: 'tm-fact' }, X.icn(ic), el('div', null, el('b', null, b), el('small', null, t)));
    const logoCtl = el('div', { class: 'tm-logoctl' }, el('button', { type: 'button', class: 'tm-ghost', onclick: () => X.teacherGate('رفع الشعار الرسمي لـ TIMSS 2027', () => X.pickImage(420, url => { db.up(v => { v.logo = url; }, { items: {}, runs: [] }); PF.routes.timss([]); })) , html: X.ic('upload') + '<span>' + (logo ? 'تغيير الشعار الرسمي' : 'رفع الشعار الرسمي (للمعلم)') + '</span>' }),
      logo ? el('button', { type: 'button', class: 'tm-ghost', onclick: () => X.teacherGate('إزالة الشعار', () => { db.up(v => { delete v.logo; }, { items: {}, runs: [] }); PF.routes.timss([]); }) }, 'إزالة') : null);
    const hero = el('section', { class: 'tm-hero xs-rv' },
      el('div', { class: 'tm-hcopy' },
        el('span', { class: 'tm-pill' }, el('i'), 'الدورة التاسعة من الدراسة الدولية'),
        el('h1', { class: 'tm-title', 'aria-label': 'ميدان TIMSS 2027' }, el('small', null, 'ميدان'), el('span', { class: 'tm-word ltr' }, el('b', null, 'TIMSS'), el('em', null, '2027'))),
        el('p', { class: 'tm-lead' }, 'محاكي eTIMSS للعلوم — الصف الثامن. مهام استقصائية بنمط الاختبار الدولي الرقمي، بأدوات الامتحان نفسها، وتقرير يوجّهك إلى الدروس التي تحتاج مراجعتها.'),
        el('div', { class: 'tm-facts' }, fact('history', 'منذ ١٩٩٥', 'تُعقد كل ٤ سنوات'), fact('globe', 'اختبار رقمي', 'بالكامل على الحاسوب'), fact('users', 'الصفان ٤ و٨', 'الرياضيات والعلوم'), fact('layers', '٣ مجالات', 'معرفة • تطبيق • استدلال')),
        el('div', { class: 'tm-cta' }, el('button', { type: 'button', class: 'tm-go', onclick: () => { X.snd.advance(); start('full'); }, html: '<span>ابدأ المحاكاة الكاملة</span><small>' + AR(core) + ' سؤالًا • ٤٥ دقيقة</small>' + X.ic('play') }), logoCtl)),
      el('div', { class: 'tm-emb' },
        el('div', { class: 'tm-ring', html: X.svg(400, 400, `<defs><path id="tmrp" d="M200,200 m-176,0 a176,176 0 1,1 352,0 a176,176 0 1,1 -352,0"/></defs><circle cx="200" cy="200" r="190" fill="none" stroke="#5eead4" stroke-opacity=".25"/><circle cx="200" cy="200" r="162" fill="none" stroke="#5eead4" stroke-opacity=".12" stroke-dasharray="2 6"/><text font-size="13.5" font-weight="700" letter-spacing="3.2" fill="#99f6e4" font-family="Readex Pro,Segoe UI,Tahoma"><textPath href="#tmrp">TRENDS IN INTERNATIONAL MATHEMATICS AND SCIENCE STUDY • TIMSS 2027 • GRADE 8 SCIENCE •</textPath></text>`) }),
        logo ? el('figure', { class: 'tm-offlogo' }, el('img', { src: logo, alt: 'الشعار الرسمي لـ TIMSS 2027' }), el('figcaption', null, 'الشعار الرسمي')) : null,
        el('div', { class: 'tm-embtag ltr' }, el('b', null, 'TIMSS'), el('span', null, '2027'))));
    const dash = el('section', { class: 'tm-dash' },
      el('article', { class: 'tm-panel tm-gp xs-rv' }, el('span', { class: 'tm-kk' }, X.icn('chart'), 'مؤشر الجاهزية'), gauge(rd), el('p', { class: 'tm-status', style: '--c:' + status[1] }, el('i'), status[0]), el('small', { class: 'xs-muted' }, 'يُحسب من أفضل إجابة لكل سؤال على هذا الجهاز.')),
      el('div', { class: 'tm-dcards' }, Object.keys(DOM).map(k => el('article', { class: 'tm-panel tm-dc xs-rv', style: '--c:' + DOM[k][2] },
        el('div', { class: 'tm-dch' }, X.icn(DIC[k], 'tm-dic'), el('div', null, el('b', null, DOM[k][0]), el('small', null, DOM[k][1])), el('strong', null, AR(d[k].p) + '٪')),
        el('p', null, DDESC[k]), el('div', { class: 'tm-mbar' }, el('i', { style: 'width:' + Math.max(2, d[k].p) + '%' })), el('small', { class: 'xs-muted' }, 'أتقنت ' + AR(d[k].ok) + ' من ' + AR(d[k].n) + ' سؤالًا')))),
      el('article', { class: 'tm-panel tm-rp xs-rv' }, el('span', { class: 'tm-kk' }, X.icn('target'), 'بصمة المجالات'), radar({ k: d.k.p, a: d.a.p, r: d.r.p })));
    const art = {
      full: `<defs><radialGradient id="ta1" cx=".8" cy=".2" r="1"><stop offset="0" stop-color="#2dd4bf" stop-opacity=".55"/><stop offset="1" stop-color="#0b2140" stop-opacity="0"/></radialGradient></defs><rect width="400" height="130" fill="url(#ta1)"/>${Array.from({ length: 9 }, (_, i) => `<ellipse cx="300" cy="96" rx="${40 + i * 26}" ry="${14 + i * 9}" fill="none" stroke="#5eead4" stroke-opacity="${.5 - i * .05}"/>`).join('')}<circle cx="300" cy="96" r="40" fill="#0b2140" stroke="#5eead4"/><path d="M260 96h80M300 56c12 12 18 26 18 40s-6 28-18 40c-12-12-18-26-18-40s6-28 18-40z" fill="none" stroke="#5eead4" stroke-opacity=".7"/>`,
      unit: `<defs><radialGradient id="ta2" cx=".2" cy=".3" r="1"><stop offset="0" stop-color="#38bdf8" stop-opacity=".5"/><stop offset="1" stop-color="#0b2140" stop-opacity="0"/></radialGradient></defs><rect width="400" height="130" fill="url(#ta2)"/>${[70, 54, 38, 22, 8].map((r, i) => `<circle cx="300" cy="78" r="${r}" fill="${i % 2 ? '#0b2140' : 'none'}" stroke="#38bdf8" stroke-opacity="${.35 + i * .13}" stroke-width="2"/>`).join('')}<path d="M300 78 386 6" stroke="#fbbf24" stroke-width="3"/><path d="m300 78 14-3-3 14z" fill="#fbbf24"/>${X.UNITS.map((u, i) => `<rect x="${24 + i * 34}" y="${96 - i * 14}" width="22" height="${18 + i * 14}" rx="5" fill="#38bdf8" fill-opacity="${.25 + i * .12}"/>`).join('')}`,
      dom: `<defs><radialGradient id="ta3" cx=".5" cy=".1" r="1"><stop offset="0" stop-color="#a78bfa" stop-opacity=".5"/><stop offset="1" stop-color="#0b2140" stop-opacity="0"/></radialGradient></defs><rect width="400" height="130" fill="url(#ta3)"/>${[[60, 40], [130, 90], [200, 30], [270, 80], [340, 44], [100, 20], [240, 110], [320, 112]].map((p, i, A) => (i ? `<line x1="${A[i - 1][0]}" y1="${A[i - 1][1]}" x2="${p[0]}" y2="${p[1]}" stroke="#c4b5fd" stroke-opacity=".45"/>` : '') + `<circle cx="${p[0]}" cy="${p[1]}" r="${i % 3 ? 4 : 7}" fill="${['#38bdf8', '#2dd4bf', '#a78bfa'][i % 3]}"/>`).join('')}`
    };
    const ticket = (k, n, title, desc, meta, foot) => el('article', { class: 'tm-ticket tm-mode xs-rv tm-t-' + k }, el('div', { class: 'tm-tart', html: X.svg(400, 130, art[k]) }, el('span', { class: 'tm-tno' }, 'المسار ' + n)),
      el('div', { class: 'tm-tbody' }, el('h3', null, title), el('p', null, desc), el('div', { class: 'tm-meta' }, meta.map(([ic, t]) => el('span', null, X.icn(ic), t)))), el('div', { class: 'tm-perf' }), el('div', { class: 'tm-tfoot' }, foot));
    const modes = el('section', { class: 'tm-tickets' },
      ticket('full', '١', 'المحاكاة الكاملة', 'خمس مهام استقصائية — مهمة لكل وحدة — كما في جلسة الاختبار الرقمي.', [['layers', AR(core) + ' سؤالًا'], ['clock', '٤٥ دقيقة'], ['calc', 'أدوات الامتحان']], [el('ol', { class: 'tm-tasks' }, W.TIMSS.map((t, i) => el('li', null, el('b', null, AR(i + 1)), el('span', null, (t.title || X.UNITS[i][1]).replace(/^مهمة [^:]+:\s*/, '')), el('small', null, AR(t.items.filter(x => x.core).length) + ' أسئلة')))), X.btn('ابدأ المحاكاة ▶', () => start('full'), 'pri tm-tbtn')]),
      ticket('unit', '٢', 'تحدّي الوحدة', 'كل أسئلة المهمة المرتبطة بوحدة واحدة، بزمن دقيقتين للسؤال.', [['target', '٥ وحدات'], ['clock', '٢ د / سؤال']], el('div', { class: 'tm-units' }, W.TIMSS.map((t, i) => el('button', { type: 'button', class: 'tm-ubtn', onclick: () => { X.snd.glass(); start('unit', t.u); } }, el('b', null, AR(i + 6)), el('span', null, X.UNITS[i][1]), el('small', null, AR(t.items.length) + ' سؤالًا'))))),
      ticket('dom', '٣', 'التدريب حسب المجال', 'ركّز على مهارة واحدة من الوحدات الخمس حتى تتقنها.', [['brain', '٣ مجالات'], ['chart', 'تقرير فوري']], el('div', { class: 'tm-dbtns' }, Object.keys(DOM).map(k => el('button', { type: 'button', class: 'tm-dbtn', style: '--c:' + DOM[k][2], onclick: () => { X.snd.glass(); start('dom', k); }, html: X.ic(DIC[k]) + '<b>' + DOM[k][0] + '</b><small>' + AR(ALL().filter(i => i.d === k).length) + ' سؤالًا</small>' })))));
    const OB = W.TIMSS_ORIG || [], on = OALL(), oDone = on.filter(i => s.items[i.id]).length, oOk = on.filter(i => s.items[i.id] && s.items[i.id].ok).length;
    const orig = OB.length ? el('section', { class: 'tm-orig xs-rv' },
      el('div', { class: 'tm-oart', html: X.svg(260, 200, '<defs><linearGradient id="tog" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbbf24"/><stop offset="1" stop-color="#f472b6"/></linearGradient></defs>' + [0, 1, 2, 3, 4].map(i => `<rect x="${40 + i * 14}" y="${30 + i * 12}" width="150" height="110" rx="14" fill="#0b1f3a" stroke="url(#tog)" stroke-opacity="${.3 + i * .15}" stroke-width="2" transform="rotate(${-8 + i * 4} ${115 + i * 14} ${85 + i * 12})"/>`).join('') + '<text x="183" y="135" text-anchor="middle" font-size="44" font-weight="900" fill="url(#tog)" font-family="Segoe UI">٢٠</text><text x="183" y="160" text-anchor="middle" font-size="13" fill="#fde68a" font-family="Segoe UI">سؤالًا أصليًّا</text>') }),
      el('div', { class: 'tm-obody' }, el('span', { class: 'tm-tno' }, 'المسار ٤'), el('h3', null, 'البنك الأصلي: سؤال لكل درس'),
        el('p', null, 'عشرون سؤالًا كتبتها المنصة على نمط TIMSS — سياق واقعي، وتعليل، وتصنيف، ورسوم بيانية — تغطي الدروس العشرين كلها. للتدريب الإضافي فقط؛ لا تدخل في «نسبة الجاهزية» المحسوبة من الأسئلة المنشورة.'),
        el('div', { class: 'tm-ometa' }, el('span', null, X.icn('layers'), AR(on.length) + ' سؤالًا'), el('span', null, X.icn('check'), 'أجبت عن ' + AR(oDone)), el('span', null, X.icn('star'), 'صحيحة ' + AR(oOk)), el('span', null, X.icn('clock'), '٢ د / سؤال'))),
      el('div', { class: 'tm-ogo' }, X.btn('ابدأ البنك كاملًا ▶', () => start('orig'), 'gold tm-tbtn'), el('div', { class: 'tm-ochips' }, OB.map((t, i) => el('button', { type: 'button', class: 'tm-ochip', onclick: () => { X.snd.glass(); start('orig', t.u); } }, el('b', null, AR(i + 6)), X.UNITS[i][1]))))) : null;
    const hist = s.runs.slice(-6).reverse();
    const histBox = hist.length ? el('section', { class: 'tm-panel xs-rv' }, el('span', { class: 'tm-kk' }, X.icn('history'), 'رحلتك في الميدان'), el('ol', { class: 'tm-tl' }, hist.map(r => el('li', { style: '--c:' + (r.score >= 75 ? '#4ade80' : r.score >= 50 ? '#fbbf24' : '#f87171') }, el('b', null, AR(r.score) + '٪'), el('span', null, r.label), el('small', null, AR(r.date)))))) : null;
    const src = el('details', { class: 'tm-panel tm-src xs-rv' }, el('summary', null, X.icn('book'), el('b', null, 'مصدر الأسئلة وطريقة اختيارها'), el('small', null, AR(ALL().length) + ' سؤالًا من أسئلة TIMSS المنشورة')), el('p', null, 'الأسئلة مأخوذة من ملف أسئلة TIMSS المنشورة الذي زوّد به المعلم، واختيرت منها فقط الأسئلة المرتبطة بدروس الفصل الدراسي الثاني العشرين. كل سؤال يحمل رقمه في الملف. أسئلة «مُعدّل» غُيّر شكل إجابتها فقط لتناسب الإجابة الإلكترونية، وأسئلة «مشتق» أُضيفت على الشكل نفسه لاستكمال تدرّج المهمة.'),
      el('div', { class: 'tm-srcs' }, W.TIMSS.map((t, i) => el('div', null, el('b', null, X.UNITS[i][1]), el('span', null, AR(t.items.length) + ' سؤالًا • الدروس ' + [...new Set(t.items.map(x => (PF.info(x.L) || {}).code))].map(AR).join('، '))))));
    PF.page('ميدان TIMSS 2027', el('div', { class: 'xs xs-timss' }, hero, dash, el('h2', { class: 'tm-sech xs-rv' }, 'اختر مسارك'), modes, orig, histBox, src));
    const root = D.querySelector('.xs-timss'); X.reveal(root); emblem(root.querySelector('.tm-emb'));
    const cnt = root.querySelector('.tm-cnt'); cnt && X.count(cnt, rd);
    setTimeout(() => root.querySelectorAll('.tm-garc').forEach(c => c.style.strokeDashoffset = c.dataset.to), 120);
  };

  /* ======================= بيئة الاختبار ======================= */
  let RUN = null;
  function start(mode, arg) {
    let items = ALL(), label = '';
    if (mode === 'full') { items = items.filter(i => i.core); label = 'محاكاة كاملة'; }
    else if (mode === 'unit') { items = items.filter(i => i.task.u === arg); label = 'تحدّي ' + X.UNITS.find(u => u[0] === arg)[1]; }
    else if (mode === 'orig') { items = OALL().filter(i => !arg || i.task.u === arg); label = 'البنك الأصلي' + (arg ? ' — ' + X.UNITS.find(u => u[0] === arg)[1] : ''); }
    else { items = items.filter(i => i.d === arg); label = 'مجال ' + DOM[arg][0]; }
    RUN = { mode, label, items, i: 0, ans: {}, flags: new Set(), sec: mode === 'full' ? 45 * 60 : items.length * 120, showT: true, t0: Date.now() };
    workspace();
  }
  function workspace() {
    const r = RUN;
    const top = el('div', { class: 'tm-top' });
    const nav = el('div', { class: 'tm-nav' });
    const left = el('section', { class: 'tm-ctx' }), right = el('section', { class: 'tm-qs' });
    const root = el('div', { class: 'tm-ws', role: 'application', 'aria-label': 'بيئة الاختبار' }, top, nav, el('div', { class: 'tm-split' }, left, right));
    PF.page('ميدان TIMSS — ' + r.label, el('div', { class: 'xs xs-timss' }, root));
    D.querySelectorAll('.tm-tools').forEach(n => n.remove()); const tb = toolbar(); D.body.append(tb);
    let iv = setInterval(() => { if (!D.body.contains(root)) { tb.remove(); D.querySelectorAll('.tm-float').forEach(n => n.remove()); return clearInterval(iv); } paintTop(); }, 1000);
    const paintTop = () => { const left = Math.max(0, r.sec - Math.floor((Date.now() - r.t0) / 1000)); const done = Object.keys(r.ans).length;
      top.replaceChildren(el('span', { class: 'tm-brand ltr' }, el('b', null, 'TIMSS'), el('i', null, '2027')), el('b', null, r.label), el('span', null, 'المهمة: ' + (r.items[r.i].task.title.split(':')[0])), el('span', null, 'السؤال ' + AR(r.i + 1) + ' من ' + AR(r.items.length)),
        el('div', { class: 'tm-prog' }, el('i', { style: 'width:' + (done / r.items.length * 100) + '%' })),
        el('button', { type: 'button', class: 'tm-timer' + (left < 300 ? ' warn' : ''), onclick: () => { r.showT = !r.showT; paintTop(); }, title: 'إظهار/إخفاء المؤقت' }, r.showT ? '⏱ ' + AR(Math.floor(left / 60)) + ':' + AR(String(left % 60).padStart(2, '0')) : '⏱ إظهار'),
        X.btn('إنهاء وتسليم', () => finish(), 'gold'));
      if (left === 0 && !r.timeUp) { r.timeUp = 1; S.toast && S.toast('⏰ انتهى الوقت — سُلّمت الإجابات'); finish(); } };
    const paintNav = () => nav.replaceChildren(...r.items.map((it, k) => el('button', { type: 'button', class: (k === r.i ? 'cur ' : '') + (r.ans[it.id] != null ? 'done ' : '') + (r.flags.has(it.id) ? 'flag' : ''), title: (r.flags.has(it.id) ? 'مميّز للمراجعة • ' : '') + DOM[it.d][0], onclick: () => { r.i = k; show(); } }, AR(k + 1))));
    function show() {
      const it = r.items[r.i]; paintTop(); paintNav();
      left.replaceChildren(el('div', { class: 'tm-task' }, el('span', { class: 'xs-kick' }, it.task.title), el('p', null, it.task.ctx)), figure(it));
      const flagB = el('button', { type: 'button', class: 'tm-flag' + (r.flags.has(it.id) ? ' on' : ''), onclick: () => { r.flags.has(it.id) ? r.flags.delete(it.id) : r.flags.add(it.id); X.snd.pin(); show(); } }, r.flags.has(it.id) ? '🚩 مميّز للمراجعة' : '🏳️ ميّز للمراجعة');
      right.replaceChildren(el('div', { class: 'tm-qhead' }, el('span', { class: 'tm-dom', style: '--c:' + DOM[it.d][2] }, DOM[it.d][0]), el('span', { class: 'tm-srcb' + (it.orig ? ' orig' : '') }, srcTag(it)), flagB),
        el('p', { class: 'tm-q' }, it.q), answerUI(it, v => { r.ans[it.id] = v; paintNav(); paintTop(); }, r.ans[it.id]),
        el('div', { class: 'tm-move' }, r.i > 0 ? X.btn('→ السابق', () => { r.i--; show(); }) : el('span'), r.i < r.items.length - 1 ? X.btn('التالي ←', () => { r.i++; show(); }, 'pri') : X.btn('مراجعة وتسليم ✓', () => finish(), 'gold')));
      S.arabize && S.arabize(right);
    }
    RUN.show = show; show();
  }
  /* ---------- الأشكال ---------- */
  function figure(it) {
    const F = W.TIMSS_FIG; if (!it.fig) return el('div', { class: 'tm-nofig' }, '📝 لا يحتاج هذا السؤال إلى شكل؛ اقرأ السؤال جيدًا وظلّل المعطيات المهمة.');
    if (it.fig === 'beetle') return beetle();
    if (it.fig === 'book') return el('div', { class: 'tm-figbox' }, el('p', { class: 'xs-muted' }, 'الأسهم الحمراء تمثل اتجاه انتقال الضوء في كل رسم:'), el('div', { class: 'tm-books' }, ['a', 'b', 'c', 'd'].map((k, i) => el('figure', null, el('div', { html: F.book(k) }), el('figcaption', null, 'الرسم ' + 'أبجد'[i])))));
    return el('div', { class: 'tm-figbox', html: F[it.fig] });
  }
  function beetle() {
    const g = 40, ox = 60, oy = 300, sx = 9.6, sy = 18; // ١ ث = ٩٫٦ بكسل، ١ سم = ١٨ بكسل
    let grid = ''; for (let t = 0; t <= 30; t += 5) grid += `<line x1="${ox + t * sx}" x2="${ox + t * sx}" y1="${oy}" y2="${oy - 14 * sy}" stroke="currentColor" stroke-opacity=".2"/><text x="${ox + t * sx}" y="${oy + 20}" font-size="13" text-anchor="middle" fill="currentColor">${AR(t)}</text>`;
    for (let d = 0; d <= 14; d += 2) grid += `<line x1="${ox}" x2="${ox + 30 * sx}" y1="${oy - d * sy}" y2="${oy - d * sy}" stroke="currentColor" stroke-opacity=".2"/><text x="${ox - 10}" y="${oy - d * sy + 5}" font-size="13" text-anchor="end" fill="currentColor">${AR(d)}</text>`;
    void g;
    const svg = X.svg(400, 350, grid + `<path d="M${ox} ${oy} L${ox + 15 * sx} ${oy - 6 * sy}" stroke="#2dd4bf" stroke-width="4"/>${[5, 10, 15].map(t => `<circle cx="${ox + t * sx}" cy="${oy - t * .4 * sy}" r="5" fill="#2dd4bf"/>`).join('')}<line class="bx" x1="0" x2="0" y1="${oy}" y2="${oy - 14 * sy}" stroke="#fbbf24" stroke-dasharray="4 4" opacity="0"/><line class="by" x1="${ox}" x2="${ox + 30 * sx}" y1="0" y2="0" stroke="#fbbf24" stroke-dasharray="4 4" opacity="0"/>
      <text x="${ox + 15 * sx}" y="${oy + 42}" font-size="14" text-anchor="middle" fill="currentColor">الزمن (ثانية)</text><text x="18" y="${oy - 7 * sy}" font-size="14" text-anchor="middle" fill="currentColor" transform="rotate(-90 18 ${oy - 7 * sy})">المسافة (سم)</text>`, 'tm-beetle');
    const read = el('div', { class: 'tm-read' }, 'مرّر المؤشر على الرسم: الزمن —، المسافة —');
    const box = el('div', { class: 'tm-figbox' }, el('div', { html: svg }), read);
    const s = box.querySelector('svg');
    s.addEventListener('pointermove', e => { const r = s.getBoundingClientRect(), x = (e.clientX - r.left) * 400 / r.width, y = (e.clientY - r.top) * 350 / r.height; const t = Math.max(0, Math.min(30, (x - ox) / sx)), d = Math.max(0, Math.min(14, (oy - y) / sy));
      s.querySelector('.bx').setAttribute('x1', ox + t * sx); s.querySelector('.bx').setAttribute('x2', ox + t * sx); s.querySelector('.bx').setAttribute('opacity', 1); s.querySelector('.by').setAttribute('y1', oy - d * sy); s.querySelector('.by').setAttribute('y2', oy - d * sy); s.querySelector('.by').setAttribute('opacity', 1);
      read.textContent = 'الزمن ≈ ' + AR(t.toFixed(1)) + ' ث، المسافة ≈ ' + AR(d.toFixed(1)) + ' سم'; });
    return box;
  }
  /* ---------- آليات الإجابة ---------- */
  function answerUI(it, set, cur) {
    const L = 'أبجده';
    if (it.type === 'mcq' || it.type === 'pick') return el('div', { class: 'tm-opts' }, it.opts.map((o, k) => el('button', { type: 'button', class: 'tm-opt' + (cur === k ? ' on' : ''), onclick: e => { X.snd.glass(); set(k); e.currentTarget.parentElement.querySelectorAll('.tm-opt').forEach((b, j) => b.classList.toggle('on', j === k)); } }, el('i', null, L[k]), it.type === 'pick' ? 'الرسم ' + L[k] : o)));
    if (it.type === 'reason') { const v = cur || {}; const upd = () => set({ a: v.a, r: v.r });
      return el('div', { class: 'tm-col' }, el('b', { class: 'tm-sub' }, '١) اختر الإجابة:'), el('div', { class: 'tm-opts' }, it.opts.map((o, k) => el('button', { type: 'button', class: 'tm-opt' + (v.a === k ? ' on' : ''), onclick: e => { X.snd.glass(); v.a = k; upd(); e.currentTarget.parentElement.querySelectorAll('.tm-opt').forEach((b, j) => b.classList.toggle('on', j === k)); } }, el('i', null, L[k]), o))),
        el('b', { class: 'tm-sub' }, '٢) اختر التعليل العلمي:'), el('div', { class: 'tm-opts' }, it.reasons.map((o, k) => el('button', { type: 'button', class: 'tm-opt rs' + (v.r === k ? ' on' : ''), onclick: e => { X.snd.glass(); v.r = k; upd(); e.currentTarget.parentElement.querySelectorAll('.tm-opt').forEach((b, j) => b.classList.toggle('on', j === k)); } }, el('i', null, '١٢٣٤'[k]), o)))); }
    if (it.type === 'multi') { const v = new Set(cur || []); return el('div', { class: 'tm-col' }, el('small', { class: 'xs-muted' }, 'اختر ' + AR(it.a.length) + ' إجابتين.'), el('div', { class: 'tm-opts' }, it.opts.map((o, k) => el('button', { type: 'button', class: 'tm-opt chk' + (v.has(k) ? ' on' : ''), onclick: e => { X.snd.glass(); v.has(k) ? v.delete(k) : v.add(k); e.currentTarget.classList.toggle('on', v.has(k)); set([...v]); } }, el('i', null, v.has(k) ? '☑' : '☐'), o)))); }
    if (it.type === 'rows') { const v = Object.assign({}, cur || {}); return el('table', { class: 'tm-rows' }, el('thead', null, el('tr', null, el('th'), it.cols.map(c => el('th', null, c)))), el('tbody', null, it.rows.map((rw, i) => el('tr', null, el('th', null, rw.t), it.cols.map((c, j) => el('td', null, el('button', { type: 'button', class: 'tm-dot' + (v[i] === j ? ' on' : ''), 'aria-label': rw.t + ' — ' + c, onclick: e => { X.snd.glass(); v[i] = j; e.currentTarget.closest('tr').querySelectorAll('.tm-dot').forEach((b, k) => b.classList.toggle('on', k === j)); set(Object.assign({}, v)); } }))))))); }
    if (it.type === 'num') { const v = Object.assign({}, cur || {}); const inp = el('input', { class: 'xs-in tm-numin', inputmode: 'decimal', placeholder: 'اكتب الناتج', value: v.n != null ? AR(v.n) : '' });
      inp.addEventListener('input', () => { v.n = inp.value; set(Object.assign({}, v)); });
      return el('div', { class: 'tm-col' }, el('div', { class: 'tm-numrow' }, inp, el('div', { class: 'xs-chips' }, it.units.map((u, k) => el('button', { type: 'button', class: 'xs-chip' + (v.u === k ? ' on' : ''), onclick: e => { X.snd.glass(); v.u = k; e.currentTarget.parentElement.querySelectorAll('.xs-chip').forEach((b, j) => b.classList.toggle('on', j === k)); set(Object.assign({}, v)); } }, u)))), el('small', { class: 'xs-muted' }, 'استعن بالآلة الحاسبة من شريط الأدوات.')); }
    if (it.type === 'order') { let ord = cur ? cur.slice() : X.shuffle(it.steps.map((_, i) => i)); const list = el('ol', { class: 'tm-order' });
      const paint = () => { list.replaceChildren(el('li', { class: 'fx' }, el('b', null, '١'), it.fixed), ...ord.map((k, i) => el('li', null, el('b', null, AR(i + 2)), el('span', null, it.steps[k]), el('div', null, el('button', { type: 'button', 'aria-label': 'لأعلى', disabled: i === 0, onclick: () => { [ord[i - 1], ord[i]] = [ord[i], ord[i - 1]]; X.snd.flip(); paint(); set(ord.slice()); } }, '▲'), el('button', { type: 'button', 'aria-label': 'لأسفل', disabled: i === ord.length - 1, onclick: () => { [ord[i + 1], ord[i]] = [ord[i], ord[i + 1]]; X.snd.flip(); paint(); set(ord.slice()); } }, '▼'))))); };
      paint(); return el('div', { class: 'tm-col' }, el('small', { class: 'xs-muted' }, 'استخدم الأسهم لتحريك كل خطوة إلى مكانها.'), list, el('button', { type: 'button', class: 'xs-btn', onclick: () => set(ord.slice()) }, 'اعتمد هذا الترتيب')); }
    return el('p', null, '—');
  }
  const check = (it, v) => {
    if (v == null) return false;
    if (it.type === 'mcq' || it.type === 'pick') return v === it.a;
    if (it.type === 'reason') return v.a === it.a && v.r === it.ra;
    if (it.type === 'multi') return v.length === it.a.length && it.a.every(k => v.includes(k));
    if (it.type === 'rows') return it.rows.every((rw, i) => v[i] === rw.a);
    if (it.type === 'num') return Math.abs(X.num(v.n) - it.val) <= it.tol && v.u === it.ua;
    if (it.type === 'order') return v.every((k, i) => k === i);
    return false;
  };
  const modelAns = it => {
    const L = 'أبجده';
    if (it.type === 'mcq') return L[it.a] + ') ' + it.opts[it.a];
    if (it.type === 'pick') return 'الرسم ' + L[it.a] + ': من الشمس إلى الكتاب ثم إلى العين';
    if (it.type === 'reason') return it.opts[it.a] + ' — لأن: ' + it.reasons[it.ra];
    if (it.type === 'multi') return it.a.map(k => it.opts[k]).join(' + ');
    if (it.type === 'rows') return it.rows.map(rw => rw.t + ': ' + it.cols[rw.a]).join(' • ');
    if (it.type === 'num') return AR(it.val) + ' ' + it.units[it.ua];
    if (it.type === 'order') return [it.fixed].concat(it.steps).map((s, i) => AR(i + 1) + '. ' + s).join(' ');
    return '';
  };
  /* ======================= التقرير التشخيصي ======================= */
  function finish() {
    const r = RUN; if (!r || r.done) return; r.done = 1;
    const res = r.items.map(it => ({ it, ok: check(it, r.ans[it.id]), skipped: r.ans[it.id] == null }));
    const ok = res.filter(x => x.ok).length, score = Math.round(ok / res.length * 100);
    const dom = {}; Object.keys(DOM).forEach(k => { const z = res.filter(x => x.it.d === k); dom[k] = z.length ? Math.round(z.filter(x => x.ok).length / z.length * 100) : null; });
    const uni = X.UNITS.map(u => { const z = res.filter(x => x.it.task.u === u[0]); return { u, n: z.length, p: z.length ? Math.round(z.filter(x => x.ok).length / z.length * 100) : null }; });
    db.up(s => { res.forEach(x => { const o = s.items[x.it.id]; if (!o || x.ok) s.items[x.it.id] = { ok: x.ok || (o && o.ok) || false, t: PF.today() }; }); s.runs.push({ date: PF.today(), label: r.label, score, dom }); s.runs = s.runs.slice(-30); return s; }, { items: {}, runs: [] });
    X.xp(ok * 5); if (r.mode === 'full' && score >= 75) X.xp(30, 'timss', 'جاهز لـ TIMSS');
    const weak = {}; res.filter(x => !x.ok).forEach(x => { weak[x.it.L] = (weak[x.it.L] || 0) + 1; });
    const recs = Object.entries(weak).sort((a, b) => b[1] - a[1]).slice(0, 4);
    S.confetti && score >= 75 && S.confetti(140); score >= 75 ? X.snd.fanfare() : X.snd.radar();
    const card = el('section', { class: 'xs-card xs-rv tm-rep' }, el('div', { class: 'tm-score' }, el('b', { class: 'tm-cnt2' }, '٠'), el('span', null, '٪')), el('p', null, AR(ok) + ' إجابة صحيحة من ' + AR(res.length) + ' • ' + r.label),
      el('div', { class: 'tm-bars' }, Object.keys(DOM).map(k => dom[k] == null ? null : el('div', { style: '--c:' + DOM[k][2] }, el('b', null, DOM[k][0]), el('div', { class: 'tm-bar' }, el('i', { style: 'width:' + dom[k] + '%' })), el('span', null, AR(dom[k]) + '٪')))),
      el('h3', null, 'الأداء حسب الوحدات'), el('div', { class: 'tm-bars' }, uni.filter(x => x.n).map(x => el('div', { style: '--c:#38bdf8' }, el('b', null, x.u[1]), el('div', { class: 'tm-bar' }, el('i', { style: 'width:' + x.p + '%' })), el('span', null, AR(x.p) + '٪')))));
    const recBox = el('section', { class: 'xs-card xs-rv' }, el('h3', null, '🧭 توصيات ذكية'), recs.length ? el('div', { class: 'tm-recs' }, recs.map(([L, n]) => el('a', { class: 'tm-rec', href: '#/' + L + '/1' }, el('b', null, X.lessonName(L)), el('span', null, AR(n) + ' ' + (n === 1 ? 'سؤال يحتاج' : 'أسئلة تحتاج') + ' مراجعة'), el('em', null, 'افتح الدرس ←')))) : el('p', null, '🌟 أتقنت كل أسئلة هذه المحاولة! جرّب مجالًا آخر أو المحاكاة الكاملة.'));
    const review = el('section', { class: 'xs-card xs-rv' }, el('h3', null, '🔎 مراجعة كل سؤال'), el('div', { class: 'tm-review' }, res.map((x, i) => el('details', { class: x.ok ? 'ok' : 'no' }, el('summary', null, el('span', null, x.ok ? '✅' : x.skipped ? '⚪' : '❌'), AR(i + 1) + '. ' + x.it.q.slice(0, 90) + (x.it.q.length > 90 ? '…' : ''), el('small', null, DOM[x.it.d][0])),
      el('p', null, el('b', null, 'الإجابة النموذجية: '), modelAns(x.it)), el('p', null, el('b', null, 'الشرح: '), x.it.why), el('p', { class: 'xs-muted' }, srcTag(x.it) + ' • ' + X.lessonName(x.it.L))))));
    PF.page('تقرير TIMSS التشخيصي', el('div', { class: 'xs xs-timss' }, el('header', { class: 'xs-hero xs-rv' }, el('span', { class: 'xs-kick' }, '📊 التقرير التشخيصي'), el('h1', null, score >= 75 ? 'أداء دولي متميّز!' : score >= 50 ? 'في الطريق الصحيح' : 'لنبنِ جاهزيتك معًا')),
      card, recBox, el('div', { class: 'xs-acts xs-rv' }, X.btn('🖨️ بطاقة جاهزية TIMSS', () => printCard(score, dom, uni, recs), 'gold'), X.btn('↩︎ إلى ميدان TIMSS', () => { location.hash = '#/timss'; }), X.btn('🔁 أعد المحاولة', () => start(r.mode, r.mode === 'unit' ? r.items[0].task.u : r.mode === 'dom' ? r.items[0].d : r.mode === 'orig' && r.items.length < OALL().length ? r.items[0].task.u : null), 'pri')), review));
    X.reveal(D.querySelector('.xs-timss')); const c2 = D.querySelector('.tm-cnt2'); c2 && X.count(c2, score); RUN = null;
  }
  function printCard(score, dom, uni, recs) {
    const who = (W.GM && W.GM.who && W.GM.who()) || null;
    X.print('بطاقة جاهزية TIMSS', el('div', { class: 'xp-card' },
      el('p', null, 'الطالب: ', el('b', null, who ? who.name : '................................'), '   الشعبة: ', el('b', null, who ? who.sec : '........'), '   التاريخ: ', el('b', null, AR(PF.today()))),
      el('div', { class: 'xp-big' }, 'مؤشر الجاهزية: ', el('b', null, AR(score) + '٪')),
      el('table', null, el('tr', null, el('th', null, 'المجال المعرفي'), el('th', null, 'النسبة')), Object.keys(DOM).map(k => dom[k] == null ? null : el('tr', null, el('td', null, DOM[k][0] + ' (' + DOM[k][1] + ')'), el('td', null, AR(dom[k]) + '٪')))),
      el('table', null, el('tr', null, el('th', null, 'الوحدة'), el('th', null, 'النسبة')), uni.filter(x => x.n).map(x => el('tr', null, el('td', null, x.u[1]), el('td', null, AR(x.p) + '٪')))),
      el('h3', null, 'دروس أنصح بمراجعتها'), recs.length ? el('ul', null, recs.map(([L]) => el('li', null, X.lessonName(L)))) : el('p', null, 'لا يوجد — أداء متقن.'),
      el('p', { class: 'xp-sign' }, 'توقيع المعلم: ......................   توقيع ولي الأمر: ......................')));
  }

  /* ======================= شريط أدوات الامتحان ======================= */
  function toolbar() {
    const b = (ic, t, fn) => el('button', { type: 'button', title: t, onclick: e => { X.snd.glass(); fn(e.currentTarget); } }, el('span', null, ic), el('small', null, t));
    const bar = el('div', { class: 'tm-tools', role: 'toolbar', 'aria-label': 'أدوات الامتحان' }, el('i', { class: 'tm-grip', title: 'اسحب الشريط' }, '⋮⋮'),
      b('🧮', 'الحاسبة', () => calc()), b('📏', 'المسطرة', () => ruler()), b('📐', 'المنقلة', () => protractor()), b('🖍️', 'التظليل', t => { const on = D.documentElement.classList.toggle('tm-hl'); t.classList.toggle('on', on); }),
      b('🚩', 'تمييز', () => { const it = RUN && RUN.items[RUN.i]; if (!it) return; RUN.flags.has(it.id) ? RUN.flags.delete(it.id) : RUN.flags.add(it.id); RUN.show(); }));
    X.drag(bar, bar.querySelector('.tm-grip'));
    return bar;
  }
  /* قلم التظليل */
  D.addEventListener('mouseup', () => { if (!D.documentElement.classList.contains('tm-hl')) return; const s = W.getSelection(); if (!s || s.isCollapsed) return; const rg = s.getRangeAt(0); const host = rg.commonAncestorContainer.nodeType === 1 ? rg.commonAncestorContainer : rg.commonAncestorContainer.parentElement; if (!host || !host.closest('.tm-q, .tm-task, .tm-opt')) return; try { const m = D.createElement('mark'); m.className = 'tm-mark'; rg.surroundContents(m); X.snd.pin(); } catch (e) { } s.removeAllRanges(); });
  D.addEventListener('click', e => { const m = e.target.closest && e.target.closest('mark.tm-mark'); if (m && D.documentElement.classList.contains('tm-hl')) { m.replaceWith(...m.childNodes); } });
  const OFF = { 'tm-calc': [40, 110], 'tm-ruler': [Math.max(20, innerWidth / 2 - 330), Math.max(300, innerHeight - 260)], 'tm-prot': [Math.max(20, innerWidth - 420), 120] };
  const floater = (cls, title, body) => { D.querySelectorAll('.' + cls).forEach(n => n.remove()); const head = el('div', { class: 'tm-fh' }, el('b', null, title), el('button', { type: 'button', 'aria-label': 'إغلاق', onclick: () => f.remove() }, '✕')); const f = el('div', { class: 'tm-float ' + cls, style: 'left:' + Math.min(innerWidth - 300, (OFF[cls] || [110])[0]) + 'px;top:' + (OFF[cls] || [0, 120])[1] + 'px' }, head, body); X.drag(f, head); (D.fullscreenElement || D.body).append(f); return f; };
  function calc() {
    let expr = ''; const scr = el('div', { class: 'tm-scr' }, '٠'), sub = el('div', { class: 'tm-scr2' }, '');
    const show = () => { scr.textContent = expr ? AR(expr.replace(/Math\.sqrt\(/g, '√(').replace(/\*\*2/g, '²').replace(/\*/g, '×').replace(/\//g, '÷')) : '٠'; };
    const push = t => { expr += t; show(); };
    const evalE = () => { if (!/^[0-9.+\-*/()\s]*$/.test(expr.replace(/Math\.sqrt\(/g, '(').replace(/\*\*2/g, ''))) { sub.textContent = 'خطأ'; return; }
      try { const v = Function('"use strict";return (' + expr + ')')(); if (!isFinite(v)) throw 0; sub.textContent = AR(expr.replace(/Math\.sqrt\(/g, '√(').replace(/\*\*2/g, '²').replace(/\*/g, '×').replace(/\//g, '÷')) + ' ='; expr = String(+v.toFixed(8)); show(); } catch (e) { sub.textContent = 'تعبير غير صحيح'; } };
    const K = [['7'], ['8'], ['9'], ['÷', '/'], ['4'], ['5'], ['6'], ['×', '*'], ['1'], ['2'], ['3'], ['−', '-'], ['0'], ['.'], ['(', '('], [')', ')'], ['√', 'Math.sqrt('], ['x²', '**2'], ['+', '+'], ['=', '=']];
    floater('tm-calc', '🧮 الآلة الحاسبة', el('div', { class: 'tm-calcb', dir: 'ltr' }, sub, scr, el('div', { class: 'tm-keys' }, el('button', { type: 'button', class: 'c', onclick: () => { expr = ''; sub.textContent = ''; show(); } }, 'C'), el('button', { type: 'button', class: 'c', onclick: () => { expr = expr.replace(/(Math\.sqrt\(|\*\*2|.)$/, ''); show(); } }, '⌫'), K.map(([l, v]) => el('button', { type: 'button', class: v === '=' ? 'eq' : /[\/*\-+]/.test(v || '') ? 'op' : '', onclick: () => { X.snd.glass(); (v || l) === '=' ? evalE() : push(v || l); } }, AR(l))))));
  }
  function ruler() {
    const f = floater('tm-ruler', '📏 المسطرة (اسحب الجسم، ودوّر بالمقبض)', el('div'));
    const px = 37.8; let ticks = ''; for (let mm = 0; mm <= 150; mm++) { const x = 10 + mm * px / 10, L = mm % 10 ? (mm % 5 ? 8 : 13) : 20; ticks += `<line x1="${x}" x2="${x}" y1="0" y2="${L}" stroke="#0f172a" stroke-width="${mm % 10 ? 1 : 1.6}"/>` + (mm % 10 ? '' : `<text x="${x}" y="34" font-size="12" text-anchor="middle" fill="#0f172a">${AR(mm / 10)}</text>`); }
    const rot = el('div', { class: 'tm-rot', title: 'دوّر' }, '⟳');
    const body = el('div', { class: 'tm-rbody', html: X.svg(590, 50, `<rect width="590" height="50" rx="6" fill="rgba(254,240,138,.55)" stroke="#a16207"/>${ticks}<text x="580" y="44" font-size="11" text-anchor="end" fill="#0f172a">سم</text>`) }, rot);
    f.querySelector('div:last-child').replaceWith(body); spin(f, body, rot);
  }
  function protractor() {
    const f = floater('tm-prot', '📐 المنقلة (ضع المركز على رأس الزاوية)', el('div'));
    let s = ''; for (let a = 0; a <= 180; a++) { const r = a % 10 ? (a % 5 ? 8 : 13) : 20, c = Math.cos(a * Math.PI / 180), si = Math.sin(a * Math.PI / 180); s += `<line x1="${170 - c * 160}" y1="${170 - si * 160}" x2="${170 - c * (160 - r)}" y2="${170 - si * (160 - r)}" stroke="#0f172a" stroke-width="${a % 10 ? .8 : 1.6}"/>` + (a % 10 ? '' : `<text x="${170 - c * 128}" y="${174 - si * 128}" font-size="11" text-anchor="middle" fill="#0f172a">${AR(a)}</text>`); }
    const rot = el('div', { class: 'tm-rot', title: 'دوّر' }, '⟳');
    const body = el('div', { class: 'tm-rbody', html: X.svg(340, 180, `<path d="M10 170 A160 160 0 0 1 330 170 Z" fill="rgba(165,243,252,.45)" stroke="#0e7490"/>${s}<circle cx="170" cy="170" r="4" fill="#ef4444"/><line x1="10" x2="330" y1="170" y2="170" stroke="#0e7490"/>`) }, rot);
    f.querySelector('div:last-child').replaceWith(body); spin(f, body, rot);
  }
  function spin(f, body, rot) { let a = 0, act = false; rot.addEventListener('pointerdown', e => { act = true; rot.setPointerCapture(e.pointerId); e.stopPropagation(); });
    rot.addEventListener('pointermove', e => { if (!act) return; const r = body.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; a = Math.atan2(e.clientY - cy, e.clientX - cx) * 180 / Math.PI; body.style.transform = `rotate(${a}deg)`; });
    rot.addEventListener('pointerup', () => act = false); }
  W.TIMSS_API = { check, ALL, OALL };
})();
window.addEventListener('hashchange', () => { document.querySelectorAll('.tm-float,.tm-tools').forEach(n => n.remove()); document.documentElement.classList.remove('tm-hl'); });
