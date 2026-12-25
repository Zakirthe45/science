/* =====================================================
   pf-illus.js — «الإنفوجرافيك المصوّر» (#/illus و #/illus/Lxx)
   كتيّب مصوّر لكل درس بصفحات A4 حقيقية: غلاف، خريطة الدرس، صفحات المفاهيم برسوم علمية متجهة،
   أخطاء شائعة ومصطلحات، وخلاصة في صفحة مع أسئلة ونشاط تسمية تفاعلي. يُطبع أو يُحفظ PDF من المتصفح.
   محتوى كل درس في illus/Lxx.js (يُحمَّل عند الحاجة).
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF, X = W.XS; if (!PF || !X) return;
  const el = X.el, AR = X.AR;
  W.ILX = W.ILX || {};
  const UC = { U6: '#38bdf8', U7: '#fb7185', U8: '#a78bfa', U9: '#34d399', U10: '#fbbf24' };
  const ORD = ['', 'الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر'];
  const ALL = () => X.UNITS.flatMap(u => u[2]);
  const unitOf = id => (X.UNITS.find(u => u[2].includes(id)) || ['U6'])[0];
  const em = s => String(s == null ? '' : s).replace(/\*([^*]+)\*/g, '<em>$1</em>');
  const pg = n => AR(n);

  /* ================= مكتبة الرسم (تُمرَّر لدوال الأشكال) ================= */
  let UID = 0;
  function mkA() {
    const p = 'i' + (++UID).toString(36) + '_';
    const A = {
      id: n => p + n, u: n => `url(#${p}${n})`,
      defs: () => `<defs>
        <radialGradient id="${p}sun" cx=".42" cy=".4" r=".62"><stop offset="0" stop-color="#fff7c2"/><stop offset=".35" stop-color="#fde047"/><stop offset=".8" stop-color="#f59e0b"/><stop offset="1" stop-color="#ea580c"/></radialGradient>
        <radialGradient id="${p}halo"><stop offset="0" stop-color="#fde68a" stop-opacity=".55"/><stop offset="1" stop-color="#fde68a" stop-opacity="0"/></radialGradient>
        <radialGradient id="${p}cy"><stop offset="0" stop-color="#7dd3fc" stop-opacity=".5"/><stop offset="1" stop-color="#7dd3fc" stop-opacity="0"/></radialGradient>
        <radialGradient id="${p}pk"><stop offset="0" stop-color="#f9a8d4" stop-opacity=".5"/><stop offset="1" stop-color="#f9a8d4" stop-opacity="0"/></radialGradient>
        <linearGradient id="${p}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1638"/><stop offset="1" stop-color="#16285e"/></linearGradient>
        <filter id="${p}gl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="${p}sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#000" flood-opacity=".45"/></filter>
        <marker id="${p}ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker>
      </defs>`,
      svg: (w, h, inner, o = {}) => `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" direction="rtl" role="img" font-family="Alexandria, Readex Pro, Tahoma, sans-serif">${A.defs()}${o.lt ? '' : A.stars(w, h, o.stars == null ? 46 : o.stars)}${inner}</svg>`,
      stars: (w, h, n) => { let s = '', r = 7; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280; for (let i = 0; i < n; i++) { const x = rnd() * w, y = rnd() * h, k = rnd(); s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(.4 + k * 1.3).toFixed(2)}" fill="#fff" opacity="${(.25 + k * .55).toFixed(2)}"${k > .8 ? ` class="a-tw" style="--d:${(2 + k * 3).toFixed(1)}s"` : ''}/>`; } return s; },
      t: (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.fs || 15}" fill="${o.c || '#fff'}" text-anchor="${o.a === 'start' ? 'end' : o.a === 'end' ? 'start' : 'middle'}" font-weight="${o.w || 700}"${o.op ? ` opacity="${o.op}"` : ''}${o.tr ? ` transform="${o.tr}"` : ''}>${s}</text>`,
      tag: (x, y, s, c = '#fcd34d', o = {}) => { const fs = o.fs || 13, w = Math.max(30, String(s).length * fs * .56 + 18), a = o.a || 'middle', x0 = a === 'middle' ? x - w / 2 : a === 'end' ? x - w : x; return `<g><rect x="${x0}" y="${y - fs - 4}" width="${w}" height="${fs + 12}" rx="${(fs + 12) / 2}" fill="${o.bg || '#0b1220'}" fill-opacity=".78" stroke="${c}" stroke-opacity=".55"/><text x="${x0 + w / 2}" y="${y + 1}" font-size="${fs}" fill="${c}" text-anchor="middle" font-weight="700">${s}</text></g>`; },
      arr: (x1, y1, x2, y2, o = {}) => `<path d="M${x1} ${y1}${o.q ? ` Q${o.q[0]} ${o.q[1]}` : ' L'} ${x2} ${y2}" fill="none" stroke="${o.c || '#fcd34d'}" stroke-width="${o.w || 3}" stroke-linecap="round" marker-end="url(#${p}ah)"${o.dash ? ' class="a-dash"' : ''}${o.op ? ` opacity="${o.op}"` : ''}/>`,
      line: (x1, y1, x2, y2, o = {}) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.c || '#fff'}" stroke-width="${o.w || 1.5}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''} opacity="${o.op || 1}" stroke-linecap="round"/>`,
      wave: (x0, y0, w, amp, n, o = {}) => { let d = ''; const N = Math.max(60, n * 40); for (let i = 0; i <= N; i++) { const x = x0 + w * i / N, y = y0 - amp * Math.sin(2 * Math.PI * n * i / N + (o.ph || 0)); d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); } return `<path d="${d}" fill="none" stroke="${o.c || '#38bdf8'}" stroke-width="${o.sw || 3}" stroke-linecap="round"${o.f ? ` filter="url(#${p}gl)"` : ''}${o.cls ? ` class="${o.cls}"` : ''}/>`; },
      sun: (cx, cy, r, o = {}) => `<circle cx="${cx}" cy="${cy}" r="${r * 1.9}" fill="url(#${p}halo)" class="a-pulse" style="--d:4s"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${p}sun)"/>`,
      orb: (cx, cy, r, c1, c2, o = {}) => { const g = p + 'o' + (++UID); return `<defs><radialGradient id="${g}" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${g})"${o.sh === false ? '' : ` filter="url(#${p}sh)"`}${o.cls ? ` class="${o.cls}"` : ''}/>`; },
      lg: (c1, c2, o = {}) => { const g = p + 'g' + (++UID); return { id: `url(#${g})`, d: `<defs><linearGradient id="${g}" x1="${o.x1 || 0}" y1="${o.y1 || 0}" x2="${o.x2 == null ? 0 : o.x2}" y2="${o.y2 == null ? 1 : o.y2}"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>` }; },
      glow: (cx, cy, r, c = 'cy') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${p}${c})"/>`,
      axes: (ox, oy, w, h, o = {}) => { let g = ''; const nx = o.nx || 5, ny = o.ny || 4; for (let i = 0; i <= nx; i++) g += `<line x1="${ox + w * i / nx}" x2="${ox + w * i / nx}" y1="${oy}" y2="${oy - h}" stroke="#fff" stroke-opacity=".09"/>`; for (let j = 0; j <= ny; j++) g += `<line x1="${ox}" x2="${ox + w}" y1="${oy - h * j / ny}" y2="${oy - h * j / ny}" stroke="#fff" stroke-opacity=".09"/>`; g += `<path d="M${ox} ${oy - h - 10}L${ox} ${oy}L${ox + w + 10} ${oy}" fill="none" stroke="#cbd5e1" stroke-width="2"/>`; if (o.xl) g += A.t(ox + w / 2, oy + 34, o.xl, { fs: 13, c: '#cbd5e1' }); if (o.yl) g += A.t(ox - 30, oy - h / 2, o.yl, { fs: 13, c: '#cbd5e1', tr: `rotate(-90 ${ox - 30} ${oy - h / 2})` }); (o.xt || []).forEach((v, i, a) => g += A.t(ox + w * i / (a.length - 1), oy + 16, v, { fs: 11, c: '#94a3b8', w: 500 })); (o.yt || []).forEach((v, j, a) => g += A.t(ox - 8, oy - h * j / (a.length - 1) + 4, v, { fs: 11, c: '#94a3b8', w: 500, a: 'end' })); return g; },
      rr: (x, y, w, h, r, f, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"${o.s ? ` stroke="${o.s}" stroke-width="${o.sw || 1.5}"` : ''}${o.op ? ` opacity="${o.op}"` : ''}${o.fo ? ` fill-opacity="${o.fo}"` : ''}/>`,
      ic: (n, x, y, sz = 32, c = '#fff') => { const v = X.ic ? X.ic(n) : ''; return v.replace('<svg', `<svg x="${x - sz / 2}" y="${y - sz / 2}" width="${sz}" height="${sz}" color="${c}" style="color:${c}"`); },
      ar: AR
    };
    return A;
  }
  W.ILXA = mkA;
  const art = fn => { try { return typeof fn === 'function' ? fn(mkA()) : (fn || ''); } catch (e) { console.warn('ILX art', e); return ''; } };

  /* ================= تحميل بيانات الدرس ================= */
  const loading = {};
  function load(id) {
    if (W.ILX[id]) return Promise.resolve(W.ILX[id]);
    if (loading[id]) return loading[id];
    return loading[id] = new Promise((ok, no) => { const s = D.createElement('script'); s.src = 'illus/' + id + '.js'; s.onload = () => W.ILX[id] ? ok(W.ILX[id]) : no(new Error('empty')); s.onerror = () => { delete loading[id]; no(new Error('load')); }; D.head.append(s); });
  }

  /* ================= بناء الكتل ================= */
  const fig = f => {
    if (!f) return null;
    const [a, b, c, o = {}] = f, box = el('div', { class: 'ip-art' + (o.lt ? ' lt' : ''), style: o.mh ? '--mh:' + o.mh + 'px' : null });
    if (typeof a === 'string' && /\.(png|jpe?g|webp)$/i.test(a)) box.append(el('img', { src: a, alt: b || '', loading: 'lazy', style: o.fit ? 'object-fit:' + o.fit + (o.bg ? ';background:' + o.bg : '') : null })); else box.innerHTML = art(a);
    return el('figure', { class: 'ip-fig' }, box, b || c ? el('figcaption', { html: (b ? '<b>' + em(b) + ':</b>' : '') + em(c || '') }) : null);
  };
  const IC = { idea: 'bulb', def: 'book', num: 'calc', life: 'globe', warn: 'shield', test: 'target' };
  const card = ([t, d, ic], cls) => el('div', { class: 'ip-card' + (cls ? ' ' + cls : '') }, ic ? el('span', { class: 'ip-ic', html: X.ic(IC[ic] || ic) }) : null, el('h4', { html: em(t) }), el('p', { html: em(d) }));
  function block(b) { const n = block0(b); if (n && b.opt) n.classList.add('ip-opt'); return n; }
  function block0(b) {
    if (b.f) return el('div', { class: 'ip-figs', style: '--n:' + (b.n || b.f.length) }, b.f.map(fig));
    if (b.c) return el('div', { class: 'ip-cards', style: '--n:' + (b.n || Math.min(b.c.length, 2)) }, b.c.map(c => card(c, b.top ? 'top' : '')));
    if (b.s) return el('div', { class: 'ip-stat' }, el('div', { class: 'ip-big' }, el('strong', { html: b.s[0] + (b.s[1] ? '<small>' + b.s[1] + '</small>' : '') }), el('span', { html: em(b.s[2] || '') })), b.sc ? card(b.sc) : el('div'));
    if (b.m) return el('div', { class: 'ip-myth' }, el('div', null, el('h5', null, '× فكرة خاطئة'), el('p', { html: em(b.m[0]) })), el('div', null, el('h5', null, '✓ التصحيح العلمي'), el('p', { html: em(b.m[1]) })));
    if (b.tb) return el('table', { class: 'ip-tbl' }, el('thead', null, el('tr', null, b.tb[0].map(h => el('th', { html: em(h) })))), el('tbody', null, b.tb.slice(1).map(r => el('tr', null, r.map(c => el('td', { html: em(c) }))))));
    if (b.p) return el('ol', { class: 'ip-steps', style: '--n:' + (b.n || 1) }, b.p.map(([h, t], i) => el('li', null, el('b', null, AR(i + 1)), el('div', null, el('strong', { html: em(h) }), el('span', { html: em(t) })))));
    if (b.fl) return el('div', { class: 'ip-flow' }, b.fl.map(([h, t]) => el('div', null, el('b', { html: em(h) }), el('span', { html: em(t) }))));
    if (b.w) return el('div', { class: 'ip-note' }, el('h5', { html: em(b.w[0]) }), el('p', { html: em(b.w[1]) }));
    if (b.i) return el('div', { class: 'ip-note info' }, el('h5', { html: em(b.i[0]) }), el('p', { html: em(b.i[1]) }));
    if (b.ok) return el('div', { class: 'ip-note ok' }, el('h5', { html: em(b.ok[0]) }), el('p', { html: em(b.ok[1]) }));
    if (b.h) return el('div', { class: 'ip-sh', html: em(b.h) });
    if (b.ch) return el('div', { class: 'ip-chips' }, b.ch.map(c => el('span', { html: em(c) })));
    if (b.cols) return el('div', { class: 'ip-cols', style: b.gc ? '--gc:' + b.gc : null }, b.cols.map(col => el('div', null, col.map(block))));
    if (b.x) return el('div', { html: b.x });
    return null;
  }

  /* ================= الصفحات ================= */
  function frame(d, cls, goal, kids) {
    return el('article', { class: 'ip ilx u' + unitOf(d.id).slice(1) + ' ' + (cls || '') }, el('header', { class: 'ip-hd' }, el('span', null, 'الدرس ' + d.code + ' · ' + d.title), el('span', null, goal || '')), el('div', { class: 'ip-bd' }, kids), el('footer', { class: 'ip-ft' }, el('span', null, 'منصة العلوم التفاعلية · الإنفوجرافيك المصوّر'), el('b', null, '')));
  }
  function cover(d) {
    const cur = PF.CUR ? PF.CUR() : {};
    return el('article', { class: 'ip ip-cover ilx u' + unitOf(d.id).slice(1) }, el('div', { class: 'ip-cv-art', html: art(d.cover) }),
      el('div', { class: 'ip-cv-top' }, el('div', { class: 'ip-moe' }, W.MOE_LOGO ? el('img', { src: W.MOE_LOGO, alt: 'وزارة التربية والتعليم' }) : el('b', { style: 'color:#0b1638;font:800 13px var(--hf)' }, 'وزارة التربية والتعليم — مملكة البحرين')), el('span', { class: 'ip-cv-site' }, 'منصة العلوم التفاعلية')),
      el('div', { class: 'ip-cv-txt' }, el('small', null, 'العلوم · الصف الثاني الإعدادي · الفصل الدراسي الثاني · الدرس ' + d.code), el('h1', { html: (d.t2 || [d.title]).join('<br>') }), el('p', null, d.q), el('span', { class: 'ip-cv-chip' }, 'الإنفوجرافيك المصوّر')),
      el('div', { class: 'ip-cv-by' }, el('div', null, 'إعداد وتقديم', el('b', null, cur.teacher || 'أ. زكي محمد زكي'), cur.school || 'مدرسة أحمد الفاتح الابتدائية الإعدادية للبنين'), el('div', null, 'المرجع: كتاب العلوم — الصف الثاني الإعدادي، الفصل الدراسي الثاني', el('br'), 'الدرس ' + d.code + (d.part ? ' (' + d.part + ')' : '') + ' · ' + d.pages)));
  }
  function mapPage(d) {
    const m = d.map;
    return frame(d, '', 'نظرة عامة', [el('div', { class: 'ip-kick' }, 'خريطة الدرس'), el('h2', { class: 'ip-h', html: em(m.t) }), el('p', { class: 'ip-lead', html: em(m.lead) }), el('div', { class: 'ip-figs', style: '--n:1' }, fig([m.art, m.cap ? m.cap[0] : '', m.cap ? m.cap[1] : ''])),
      el('div', { class: 'ip-cards', style: '--n:' + m.nodes.length }, m.nodes.map((n, i) => card([AR(i + 1) + '. ' + n[0], n[1]], 'top'))),
      el('div', { class: 'ip-note info', style: 'grid-template-columns:1fr' }, el('h5', null, 'في نهاية الدرس ستكون قادرًا على أن:'), el('ul', { style: 'margin:4px 0 0;padding-right:18px;columns:2;column-gap:28px;font-size:12.5px' }, m.goals.map(g => el('li', { html: em(g) }))))]);
  }
  function secPage(d, s, i) {
    return frame(d, '', s.g || '', [el('div', { class: 'ip-kick' }, el('b', null, AR(i + 1)), s.k), el('h2', { class: 'ip-h', html: em(s.t) }), s.lead ? el('p', { class: 'ip-lead', html: em(s.lead) }) : null, ...(s.b || []).map(block)]);
  }
  function reviewPage(d) {
    return frame(d, '', 'مراجعة', [el('div', { class: 'ip-kick' }, 'راجع قبل الاختبار'), el('h2', { class: 'ip-h', html: 'أخطاء شائعة <em>ومصطلحات</em> أساسية' }), ...d.myths.map(m => block({ m })),
      el('div', { class: 'ip-sh' }, 'مصطلحات الدرس'), el('div', { class: 'ip-cards', style: '--n:2' }, d.terms.map(t => el('div', { class: 'ip-card', style: 'padding:8px 14px' }, el('h4', { style: 'font-size:13.5px' }, t[0]), el('p', { style: 'font-size:11.8px;line-height:1.6' }, t[1]))))]);
  }
  function summaryPage(d) {
    const lb = d.label, box = el('div', { class: 'ip-art ip-label' + (lb && lb.lt ? ' lt' : ''), html: lb ? art(lb.art) : '' }), bank = el('div', { class: 'ip-bank no-print' });
    let sel = null;
    if (lb) {
      lb.pins.forEach(([x, y, name], i) => { const pin = el('span', { class: 'ip-pin', style: `left:${x}%;top:${y}%`, onclick: () => { if (pin.classList.contains('ok')) return; if (!sel) { pin.append(el('i', null, name)); setTimeout(() => pin.querySelector('i') && pin.querySelector('i').remove(), 1400); return; } if (sel.dataset.n === name) { pin.classList.add('ok'); pin.append(el('i', null, name)); sel.classList.add('used'); sel.classList.remove('sel'); sel = null; X.snd.ok(); } else { pin.classList.add('shake'); setTimeout(() => pin.classList.remove('shake'), 400); X.snd.bad(); } } }, AR(i + 1)); box.append(pin); });
      X.shuffle(lb.pins.map(p => p[2])).forEach(n => bank.append(el('button', { type: 'button', 'data-n': n, onclick: e => { bank.querySelectorAll('.sel').forEach(b => b.classList.remove('sel')); sel = e.currentTarget; sel.classList.add('sel'); } }, n)));
    }
    const qs = el('ol', { class: 'ip-qs' }, d.qs.map(([q, a], i) => { const ans = el('span', { class: 'ip-ans', hidden: true, html: em(a) }); return el('li', null, el('b', null, AR(i + 1)), el('div', null, el('span', { html: em(q) }), el('button', { type: 'button', class: 'no-print', onclick: e => { ans.hidden = !ans.hidden; e.target.textContent = ans.hidden ? 'الإجابة' : 'إخفاء'; } }, 'الإجابة'), ans)); }));
    return frame(d, '', 'مراجعة', [el('div', { class: 'ip-kick' }, 'اختبر نفسك'), el('h2', { class: 'ip-h', html: 'خلاصة الدرس <em>في صفحة</em>' }),
      el('div', { class: 'ip-dark' }, el('h3', null, 'أهم ما تعلمته'), el('ul', null, d.points.map(p => el('li', { html: em(p) })))),
      el('div', { class: 'ip-cols', style: '--gc:1.05fr .95fr' }, el('div', null, el('div', { class: 'ip-sh' }, 'أسئلة سريعة'), qs, el('div', { class: 'ip-keys print-only' }, el('b', null, 'إجابات مختصرة: '), d.qs.map(([, a], i) => AR(i + 1) + ') ' + a.replace(/\*/g, '')).join('  '))),
        lb ? el('div', null, el('div', { class: 'ip-sh' }, lb.t || 'سمِّ الأجزاء المرقّمة'), box, bank, el('div', { class: 'ip-lines print-only' }, lb.pins.map((p, i) => el('span', null, AR(i + 1) + ' ')))) : el('div')),
      d.hot ? block({ i: ['سؤال تفكير', d.hot], opt: 1 }) : null,
      el('div', { class: 'ip-opt' }, el('div', { class: 'ip-sh', style: 'margin-bottom:8px' }, 'بطاقة الخروج'), el('div', { class: 'ip-exit' }, [['٣', 'أشياء تعلمتها', 'اكتب ثلاث أفكار جديدة.'], ['٢', 'تطبيقان في حياتي', 'أين أرى هذا الدرس حولي؟'], ['١', 'سؤال ما زال لديّ', 'ماذا أريد أن أعرف أكثر؟']].map(([n, t, h]) => el('div', null, el('b', null, el('i', null, n), t), el('span', null, h)))))]);
  }
  function build(d) {
    const pages = [cover(d), mapPage(d), ...d.secs.map((s, i) => secPage(d, s, i)), reviewPage(d), summaryPage(d)];
    pages.forEach((p, i) => { const b = p.querySelector('.ip-ft b'); if (b) b.textContent = pg(i + 1); p.dataset.n = i + 1; });
    return pages;
  }
  /* ملاءمة المحتوى لارتفاع الصفحة (يصغّر النص تدريجيًا عند الحاجة) */
  function fit(p) {
    const bd = p.querySelector('.ip-bd'); if (!bd) return; bd.style.gap = ''; const ch = () => { const l = bd.lastElementChild; return l ? l.offsetTop + l.offsetHeight : 0; }; const over = () => ch() > bd.clientHeight + 1; let f = 1; p.style.setProperty('--fit', 1);
    let opts = [...bd.querySelectorAll('.ip-opt')]; while (over() && opts.length) opts.pop().remove();
    for (let k = 0; k < 9 && over(); k++) { f -= .03; p.style.setProperty('--fit', f.toFixed(2)); }
    if (!over()) for (let k = 0; k < 4 && ch() < bd.clientHeight - 30; k++) { f += .025; p.style.setProperty('--fit', f.toFixed(3)); if (over()) { f -= .025; p.style.setProperty('--fit', f.toFixed(3)); break; } }
    if (!over()) { const rows = [...bd.querySelectorAll(':scope > .ip-figs, :scope > .ip-cols .ip-figs')]; let free = bd.clientHeight - ch(); if (free > 40 && rows.length) { const add = Math.min(150, free * .85 / rows.length); rows.forEach(r => r.querySelectorAll('.ip-art').forEach(a => { a.style.height = (a.offsetHeight + add).toFixed(0) + 'px'; const v = a.querySelector('svg,img'); if (v) { v.style.height = '100%'; if (v.tagName === 'IMG') v.style.maxHeight = 'none'; } })); for (let g = 0; g < 40 && over(); g++) { rows.forEach(r => r.querySelectorAll('.ip-art').forEach(a => a.style.height = (a.offsetHeight - 6) + 'px')); } } }
    if (!over()) { const free = bd.clientHeight - ch(); const gaps = Math.max(1, bd.children.length - 1); if (free > 24) bd.style.gap = Math.min(36, 14 * f + free / gaps * .8).toFixed(1) + 'px'; }
    p.classList.toggle('ip-over', over());
  }

  /* ================= الطباعة / PDF ================= */
  function printPages(pages, title) {
    const box = el('div', { class: 'ix-print' }, pages.map(p => { const c = p.cloneNode(true); c.classList.remove('on'); return c; }));
    D.body.append(box); D.body.classList.add('ix-printing');
    const old = D.title; D.title = title;
    const done = () => { box.remove(); D.body.classList.remove('ix-printing'); D.title = old; W.removeEventListener('afterprint', done); };
    W.addEventListener('afterprint', done);
    setTimeout(() => { W.print(); setTimeout(() => { if (D.body.classList.contains('ix-printing') && !matchMedia('print').matches) done(); }, 1500); }, 350);
  }

  /* ================= وضع العرض ================= */
  function present(pages, start = 0) {
    let i = start, dir = 1;
    const stage = el('div', { class: 'ix-stage' }), lab = el('span'), ov = el('div', { class: 'ix-show' }, stage,
      el('nav', null, el('button', { type: 'button', onclick: () => go(i - 1), 'aria-label': 'السابقة' }, '→'), lab, el('button', { type: 'button', onclick: () => go(i + 1), 'aria-label': 'التالية' }, '←')),
      el('button', { type: 'button', class: 'ix-btn ix-x', onclick: () => close() }, '✕ إغلاق'));
    const show = () => { const z = Math.min(innerWidth * .94 / 794, (innerHeight - 120) / 1123); const c = pages[i].cloneNode(true); c.classList.add('on'); c.style.zoom = z; wireClone(c, pages[i]); stage.replaceChildren(el('div', { class: 'ix-sp' + (dir < 0 ? ' back' : '') }, c)); lab.textContent = pg(i + 1) + ' / ' + pg(pages.length); };
    const go = n => { if (n < 0 || n >= pages.length) return; dir = n > i ? 1 : -1; i = n; X.snd.flip && X.snd.flip(); show(); };
    const key = e => { if (e.key === 'ArrowLeft' || e.key === ' ' || e.key === 'PageDown') { e.preventDefault(); go(i + 1); } else if (e.key === 'ArrowRight' || e.key === 'PageUp') go(i - 1); else if (e.key === 'Escape') close(); };
    const close = () => { D.removeEventListener('keydown', key); W.removeEventListener('resize', show); ov.remove(); if (D.fullscreenElement) D.exitFullscreen().catch(() => { }); };
    D.addEventListener('keydown', key); W.addEventListener('resize', show);
    D.body.append(ov); try { ov.requestFullscreen && ov.requestFullscreen().catch(() => { }); } catch (e) { }
    show();
  }
  /* نسخ صفحة الخلاصة يفقد مستمعي الأحداث؛ نعيد ربط أزرار الإجابة فقط في النسخة */
  function wireClone(c) { c.querySelectorAll('.ip-qs li').forEach(li => { const b = li.querySelector('button'), a = li.querySelector('.ip-ans'); if (b && a) b.onclick = () => { a.hidden = !a.hidden; b.textContent = a.hidden ? 'الإجابة' : 'إخفاء'; }; }); c.querySelectorAll('.ip-bank').forEach(b => b.remove()); }

  /* ================= العارض ================= */
  async function viewer(id) {
    const u = unitOf(id), all = ALL(), k = all.indexOf(id);
    X.page('illus', 'الإنفوجرافيك المصوّر', el('div', { class: 'sx-empty' }, 'جارٍ تجهيز الكتيّب…'));
    let d; try { d = await load(id); } catch (e) { X.page('illus', 'الإنفوجرافيك المصوّر', el('div', { class: 'sx-empty' }, 'تعذّر تحميل هذا الدرس.', el('br'), el('a', { href: '#/illus' }, 'العودة إلى المكتبة'))); return; }
    const pages = build(d), host = el('div', { class: 'ix-pages' }), rail = el('nav', { class: 'ix-rail' });
    const wrap = el('div', { class: 'ilx u' + u.slice(1) });
    const names = ['الغلاف', 'خريطة الدرس', ...d.secs.map(s => s.k), 'أخطاء ومصطلحات', 'اختبر نفسك'];
    pages.forEach((p, i) => host.append(el('div', { class: 'ix-page', id: 'ixp' + (i + 1) }, p)));
    X.page('illus', 'الإنفوجرافيك المصوّر: ' + d.title,
      el('div', { class: 'ix-bar' }, el('a', { class: 'ix-btn', href: '#/illus', html: X.ic('folder') + '<span>المكتبة</span>' }), el('h1', null, el('small', null, 'الإنفوجرافيك المصوّر · الدرس ' + d.code), d.title),
        el('button', { type: 'button', class: 'ix-btn pri', onclick: () => present(pages), html: X.ic('play') + '<span>وضع العرض</span>' }),
        el('button', { type: 'button', class: 'ix-btn', onclick: () => printPages(pages, 'الإنفوجرافيك المصوّر - ' + d.title), html: X.ic('printer') + '<span>طباعة / حفظ PDF</span>' }),
        k > 0 ? el('a', { class: 'ix-btn', href: '#/illus/' + all[k - 1] }, '→ السابق') : null, k < all.length - 1 ? el('a', { class: 'ix-btn', href: '#/illus/' + all[k + 1] }, 'التالي ←') : null),
      el('div', { class: 'ilx-host ' + 'ilx u' + u.slice(1) }, el('div', { class: 'ix-wrap' }, rail, host)));
    void wrap;
    const resize = () => { const w = host.clientWidth; const z = Math.min(1, (Math.min(w, 794)) / 794); host.querySelectorAll('.ix-page').forEach(b => b.style.setProperty('--z', z)); };
    resize(); W.addEventListener('resize', resize, { passive: true });
    try { await D.fonts.ready; } catch (e) { }
    pages.forEach(fit);
    pages.forEach((p, i) => { const mini = p.cloneNode(true); mini.querySelectorAll('.ip-bank,.ip-pin').forEach(n => n.remove()); rail.append(el('button', { type: 'button', class: 'ix-th', onclick: () => D.getElementById('ixp' + (i + 1)).scrollIntoView({ behavior: 'smooth', block: 'start' }) }, el('span', { class: 'ix-mini' }, mini), el('span', null, el('b', null, names[i]), el('small', null, 'صفحة ' + pg(i + 1))))); });
    const io = new IntersectionObserver(es => es.forEach(e => { e.target.firstChild && e.target.firstChild.classList.toggle('on', e.isIntersecting); if (e.isIntersecting) { const n = +e.target.id.slice(3); rail.querySelectorAll('.ix-th').forEach((t, j) => t.classList.toggle('on', j === n - 1)); } }), { threshold: .35 });
    host.querySelectorAll('.ix-page').forEach(b => io.observe(b));
    const off = () => { if (!host.isConnected) { io.disconnect(); W.removeEventListener('resize', resize); W.removeEventListener('hashchange', off); } };
    W.addEventListener('hashchange', off);
    X.xp && X.xp(2, 'illus', 'قارئ الإنفوجرافيك');
  }

  /* ================= المكتبة ================= */
  function hub() {
    const fan = el('div', { class: 'ix-fan' });
    const books = [];
    X.page('illus', 'الإنفوجرافيك المصوّر', X.hero({ key: 'illus', chip: ['book', 'كتيّب مصوّر لكل درس'], small: 'الإنفوجرافيك', big: 'المصوّر', lead: 'عشرون كتيّبًا مصوّرًا بمقاس ورقة الطباعة القياسي، يشرح كلٌّ منها درسًا كاملًا برسوم علمية متجهة وجداول مقارنة وأخطاء شائعة وخلاصة في صفحة. اقرأه على الشاشة، أو اعرضه صفحة صفحة في الحصة، أو احفظه PDF واطبعه.', stats: [['layers', '٢٠', 'كتيّبًا'], ['book', '٧–٩', 'صفحات لكل درس'], ['printer', 'PDF', 'طباعة وحفظ']], art: el('div', { class: 'ix-hero-art' }, fan) }),
      X.UNITS.map(([u, n, ls], ui) => el('section', { class: 'ix-unit xs-rv', style: '--uc:' + UC[u] }, el('h2', null, el('i', null, AR(ui + 6)), el('span', null, n, el('br'), el('small', null, AR(ls.length) + ' كتيّبات'))),
        el('div', { class: 'ix-shelf' }, ls.map(id => { const inf = PF.info(id) || {}, cv = el('div', { class: 'ix-cvw' }, el('div', { class: 'ix-ph' }, AR(inf.code || ''))); books.push([id, cv]); return el('a', { class: 'ix-book ilx u' + u.slice(1), href: '#/illus/' + id }, cv, el('b', null, inf.title || id), el('small', null, 'الدرس ' + AR(inf.code || '') + (inf.part ? ' • ' + inf.part : ''))); })))));
    const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); const b = books.find(x => x[1] === e.target); if (!b) return; load(b[0]).then(d => { const c = cover(d); c.style.setProperty('--z', e.target.clientWidth / 794); e.target.replaceChildren(c); }).catch(() => { }); }), { rootMargin: '200px' });
    books.forEach(b => io.observe(b[1]));
    ['L03', 'L08', 'L13'].forEach((id, i) => load(id).then(d => { const c = cover(d); fan.append(el('div', { style: `transform:translateX(${(i - 1) * -34}%) rotate(${(i - 1) * -8}deg) translateY(${Math.abs(i - 1) * 14}px);z-index:${i === 1 ? 3 : 1}` }, c)); }).catch(() => { }));
  }

  PF.routes.illus = ([id]) => id && /^L\d\d$/.test(id) ? viewer(id) : hub();
  W.ILX_API = { load, build, fit, mkA };
})();
