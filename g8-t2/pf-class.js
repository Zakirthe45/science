/* =====================================================
   pf-class.js — سجل الصف: نقاط السلوك والمشاركة لكل طالب + دوري الشُّعب
   + تقرير الطالب + رسالة ولي الأمر + شهادات التميّز المطبوعة
   المسارات: #/class   #/class/report/<sec>   #/class/student/<sec>/<n>   #/class/league
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF;
  const h = (...a) => PF.h(...a), toAr = x => PF.toAr(x);
  const POS = [['part', '🙋', 'مشاركة فاعلة', 1], ['team', '🤝', 'تعاون مع المجموعة', 1], ['idea', '💡', 'فكرة أو سؤال مبدع', 2], ['hw', '📝', 'واجب متقن', 1], ['sci', '🔬', 'مهارة علمية', 1], ['help', '🧑‍🏫', 'المعلم الصغير', 2], ['order', '🧹', 'انضباط ونظام', 1]];
  const NEG = [['talk', '💬', 'حديث جانبي', -1], ['focus', '😴', 'عدم التركيز', -1], ['tools', '🎒', 'نسيان الأدوات', -1], ['late', '⏰', 'تأخر', -1]];
  const ALL = POS.concat(NEG), BY = Object.fromEntries(ALL.map(b => [b[0], b]));
  const LOG = 'class:log';
  const secs = () => Object.keys(W.STUDENTS || {}), roster = s => (W.STUDENTS || {})[s] || [];
  const log = () => PF.get(LOG, []);
  const push = e => { const a = log(); a.push(e); if (a.length > 30000) a.splice(0, a.length - 30000); PF.set(LOG, a); };
  const short = n => { const p = String(n).split(/\s+/); return p.length > 1 ? p[0] + ' ' + p[1] : p[0]; };
  const initials = n => { const p = String(n).trim().split(/\s+/); return (p[0] || '').slice(0, 1) + (p[1] || '').slice(0, 1); };
  const hue = n => [...String(n)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 17);
  const sumFor = (sec, from) => { const r = {}; log().forEach(e => { if (e.s !== sec || (from && e.t < from)) return; r[e.i] = r[e.i] || { p: 0, n: 0, net: 0, by: {} }; const x = r[e.i]; if (e.p > 0) x.p += e.p; else x.n += -e.p; x.net += e.p; x.by[e.b] = (x.by[e.b] || 0) + 1; }); return r; };
  const weekStart = () => { const d = new Date(); d.setHours(0, 0, 0, 0); const back = (d.getDay() + 1) % 7; d.setDate(d.getDate() - back); return d.getTime(); }; /* الأسبوع يبدأ السبت */
  PF.classSum = sumFor; PF.classLog = log; PF.classBeh = BY;

  PF.routes.class = ([mode, a, b]) => {
    if (mode === 'report') return report(decodeURIComponent(a || PF.S.curSec()));
    if (mode === 'student') return student(decodeURIComponent(a), +b);
    if (mode === 'league') return league();
    board();
  };

  function board() {
    let sec = PF.S.curSec(); if (!roster(sec).length && secs().length) sec = secs()[0];
    let range = 'week';
    const grid = h('div', { class: 'cl-grid' }), pop = h('div', { class: 'cl-pop', hidden: true }), totals = h('div', { class: 'cl-tot' });
    const secSel = h('select', { class: 'pf-in', 'aria-label': 'الشعبة', onchange: e => { sec = e.target.value; PF.S.store.set('sec', sec); paint(); } }, secs().map(s => h('option', { value: s, selected: s === sec }, s)));
    const rangeSel = h('select', { class: 'pf-in', 'aria-label': 'الفترة', onchange: e => { range = e.target.value; paint(); } }, [['today', 'اليوم'], ['week', 'هذا الأسبوع'], ['all', 'الفصل كاملاً']].map(o => h('option', { value: o[0], selected: o[0] === range }, o[1])));
    const from = () => range === 'all' ? 0 : range === 'week' ? weekStart() : new Date().setHours(0, 0, 0, 0);
    function paint() {
      const names = roster(sec), sm = sumFor(sec, from()), tot = Object.values(sm).reduce((a, x) => a + x.net, 0), mx = Math.max(1, ...Object.values(sm).map(x => x.net));
      PF.S.rc(totals, h('span', null, '⭐ مجموع الشعبة: ', h('b', null, toAr(tot))), h('span', null, '👥 ', toAr(names.length), ' طالباً'));
      PF.S.rc(grid, names.map((nm, i) => { const x = sm[i + 1] || { net: 0, p: 0, n: 0 }; return h('button', { type: 'button', class: 'cl-t' + (x.net === mx && x.net >= 2 ? ' top' : ''), 'data-i': i + 1, style: '--hu:' + hue(nm), onclick: e => open(i + 1, e.currentTarget) },
        h('span', { class: 'cl-av' }, initials(nm)), h('b', null, short(nm)), h('em', { class: x.net < 0 ? 'neg' : '' }, toAr(x.net)), h('small', null, toAr(i + 1))); }));
      PF.S.arabize(grid);
    }
    function open(i, el) {
      const nm = roster(sec)[i - 1]; pop.hidden = false;
      const act = b => () => { push({ t: Date.now(), s: sec, i, b: b[0], p: b[3] }); b[3] > 0 ? PF.S.sfx.coin() : PF.S.sfx.bad(); float(el, b); pop.hidden = true; paint(); };
      PF.S.rc(pop, h('div', { class: 'cl-pin' }, h('div', { class: 'cl-ph' }, h('span', { class: 'cl-av', style: '--hu:' + hue(nm) }, initials(nm)), h('div', null, h('b', null, nm), h('small', null, 'رقم ' + toAr(i) + ' — ' + sec)), h('button', { type: 'button', class: 'pf-ib', onclick: () => pop.hidden = true, 'aria-label': 'إغلاق' }, '✕')),
        h('div', { class: 'cl-bs' }, POS.map(b => h('button', { type: 'button', class: 'cl-b pos', onclick: act(b) }, h('i', null, b[1]), h('span', null, b[2]), h('em', null, '+' + toAr(b[3]))))),
        h('div', { class: 'cl-bs' }, NEG.map(b => h('button', { type: 'button', class: 'cl-b neg', onclick: act(b) }, h('i', null, b[1]), h('span', null, b[2]), h('em', null, toAr(b[3]))))),
        h('div', { class: 'pf-acts' }, PF.btn('📄 تقرير الطالب', '#/class/student/' + encodeURIComponent(sec) + '/' + i, 'sm'))));
      PF.S.arabize(pop);
    }
    function float(el, b) { if (!el) return; const f = h('span', { class: 'cl-float ' + (b[3] > 0 ? 'pos' : 'neg') }, b[1] + ' ' + (b[3] > 0 ? '+' : '') + toAr(b[3])); el.append(f); setTimeout(() => f.remove(), 1200); }
    const random = () => {
      const tiles = [...grid.querySelectorAll('.cl-t')]; if (!tiles.length) return; let k = 0, n = 14 + Math.floor(Math.random() * tiles.length);
      const iv = setInterval(() => { tiles.forEach(t => t.classList.remove('pick')); const t = tiles[k++ % tiles.length]; t.classList.add('pick'); PF.S.sfx.tick(); if (k >= n) { clearInterval(iv); PF.S.sfx.win(); setTimeout(() => open(+t.dataset.i, t), 500); } }, 90);
    };
    const all = () => { const names = roster(sec); PF.S.ask('إضافة «مشاركة فاعلة +١» لكل طلاب الشعبة؟', () => { const t = Date.now(); const a = log(); names.forEach((_, i) => a.push({ t, s: sec, i: i + 1, b: 'part', p: 1 })); PF.set(LOG, a); PF.S.sfx.win(); PF.S.confetti && PF.S.confetti(80); paint(); }); };
    const undo = () => { const a = log(); for (let k = a.length - 1; k >= 0; k--) if (a[k].s === sec) { const e = a.splice(k, 1)[0]; PF.set(LOG, a); PF.S.toast('↩️ أُلغيت: ' + (BY[e.b] || [0, '', ''])[2] + ' — ' + short(roster(sec)[e.i - 1] || '')); paint(); return; } };
    PF.page('سجل الصف', PF.head('⭐ التعزيز الفوري', 'سجل الصف: نقاط المشاركة والسلوك', 'اضغط اسم الطالب لتمنحه نقطة مشاركة أو تعاون أو إبداع… وتتحول النقاط تلقائياً إلى تقارير ورسائل لأولياء الأمور وشهادات ودوري بين الشُّعب.', '#f59e0b'),
      h('div', { class: 'pf-card cl-bar' }, secSel, rangeSel, totals, h('span', { class: 'st-sp' }), PF.act('🎲 طالب عشوائي', random, 'gold'), PF.act('⭐ +١ للجميع', all, ''), PF.act('↩️ تراجع', undo, ''), PF.btn('📊 التقرير', '#/class/report/' + encodeURIComponent(sec), ''), PF.btn('🏆 دوري الشُّعب', '#/class/league', 'pri')),
      grid, pop);
    secSel.addEventListener('change', () => { D.querySelector('.cl-bar a[href^="#/class/report"]').href = '#/class/report/' + encodeURIComponent(sec); });
    paint();
  }

  /* ---------- تقرير الشعبة ---------- */
  function report(sec) {
    const names = roster(sec), sm = sumFor(sec), wk = sumFor(sec, weekStart());
    const rows = names.map((nm, i) => ({ i: i + 1, nm, x: sm[i + 1] || { p: 0, n: 0, net: 0, by: {} }, w: (wk[i + 1] || { net: 0 }).net })).sort((a, b) => b.x.net - a.x.net);
    const mx = Math.max(1, ...rows.map(r => r.x.p));
    const csv = () => { const lines = [['الرقم', 'الاسم', 'نقاط إيجابية', 'نقاط سلبية', 'الصافي', 'هذا الأسبوع'].concat(POS.concat(NEG).map(b => b[2]))].concat(rows.map(r => [r.i, r.nm, r.x.p, r.x.n, r.x.net, r.w].concat(ALL.map(b => r.x.by[b[0]] || 0)))); const a = h('a', { href: URL.createObjectURL(new Blob(['﻿' + lines.map(l => l.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\n')], { type: 'text/csv' })), download: 'سجل-الصف-' + sec + '.csv' }); D.body.append(a); a.click(); a.remove(); };
    PF.page('تقرير الشعبة ' + sec, h('div', { class: 'pf-card noprint pf-acts' }, PF.btn('→ سجل الصف', '#/class', ''), PF.act('🖨️ طباعة', () => print(), 'pri'), PF.act('🧾 تصدير CSV', csv, ''), PF.act('🏅 شهادات أفضل ٥ طلاب', () => certs(sec, rows.filter(r => r.x.net > 0).slice(0, 5)), 'gold')),
      h('div', { class: 'pf-card' }, h('h2', null, '📊 سجل المشاركة والسلوك — الشعبة ' + sec), h('p', { class: 'pf-muted' }, PF.CUR().teacher + ' — ' + PF.CUR().school + ' — ' + PF.today()),
        h('table', { class: 'cl-tab' }, h('thead', null, h('tr', null, ['#', 'الطالب', 'الإيجابي', 'السلبي', 'الصافي', 'هذا الأسبوع', 'أبرز السلوكيات', ''].map(t => h('th', null, t)))),
          h('tbody', null, rows.map((r, k) => h('tr', null, h('td', null, toAr(k + 1)), h('td', null, h('a', { href: '#/class/student/' + encodeURIComponent(sec) + '/' + r.i }, r.nm)),
            h('td', null, h('div', { class: 'cl-mini' }, h('i', { style: 'width:' + Math.round(r.x.p / mx * 100) + '%' }), h('b', null, toAr(r.x.p)))), h('td', null, toAr(r.x.n)), h('td', null, h('b', null, toAr(r.x.net))), h('td', null, toAr(r.w)),
            h('td', null, Object.entries(r.x.by).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, c]) => (BY[k] || ['', '?'])[1] + toAr(c)).join('  ')),
            h('td', { class: 'noprint' }, PF.btn('💬', '#/class/student/' + encodeURIComponent(sec) + '/' + r.i, 'sm'))))))));
  }
  /* ---------- تقرير الطالب + رسالة ولي الأمر ---------- */
  function student(sec, i) {
    const nm = roster(sec)[i - 1] || '—', mine = log().filter(e => e.s === sec && e.i === i), x = sumFor(sec)[i] || { p: 0, n: 0, net: 0, by: {} };
    const days = {}; mine.forEach(e => { const d = new Date(e.t).toISOString().slice(0, 10); days[d] = (days[d] || 0) + e.p; });
    const last = Array.from({ length: 28 }, (_, k) => { const d = new Date(Date.now() - (27 - k) * 864e5).toISOString().slice(0, 10); return days[d] || 0; });
    const mx = Math.max(1, ...last.map(Math.abs));
    const goods = POS.filter(b => x.by[b[0]]).sort((a, b) => x.by[b[0]] - x.by[a[0]]).slice(0, 3).map(b => b[2]);
    const bads = NEG.filter(b => x.by[b[0]] >= 2).map(b => b[2]);
    const mastery = PF.READY().map(l => PF.mastery(l.id)).filter(m => m.pct > 0);
    const msg = `السلام عليكم ورحمة الله وبركاته،\nولي أمر الطالب: ${nm} (${sec}) المحترم\nيسعدني إبلاغكم بمشاركة ابنكم في حصص العلوم${goods.length ? '، ومن أبرز ما يميّزه: ' + goods.join('، ') : ''}.\nمجموع نقاط التميّز: ${x.p}${bads.length ? '\nونأمل متابعته في: ' + bads.join('، ') + '.' : '.'}\nشاكرين تعاونكم الدائم.\n${PF.CUR().teacher} — معلم العلوم\n${PF.CUR().school}`;
    const ta = h('textarea', { class: 'pf-in cl-msg', rows: 8 }, msg);
    PF.page('تقرير ' + nm, h('div', { class: 'pf-card noprint pf-acts' }, PF.btn('→ تقرير الشعبة', '#/class/report/' + encodeURIComponent(sec), ''), PF.act('🖨️ طباعة', () => print(), ''), PF.act('🏅 شهادة تميّز', () => certs(sec, [{ i, nm, x }]), 'gold')),
      h('div', { class: 'pf-card cl-stu' }, h('div', { class: 'cl-ph' }, h('span', { class: 'cl-av big', style: '--hu:' + hue(nm) }, initials(nm)), h('div', null, h('h2', null, nm), h('p', { class: 'pf-muted' }, 'الشعبة ' + sec + ' — رقم ' + toAr(i)))),
        h('div', { class: 'g3-stats' }, [['⭐', x.p, 'نقاط إيجابية'], ['⚠️', x.n, 'نقاط سلبية'], ['🏁', x.net, 'الصافي']].map(s => h('div', null, h('b', null, s[0] + ' ' + toAr(s[1])), h('small', null, s[2])))),
        h('h3', null, '📈 آخر ٤ أسابيع'), h('div', { class: 'cl-spark' }, last.map(v => h('i', { class: v < 0 ? 'neg' : '', style: 'height:' + Math.round(Math.abs(v) / mx * 100) + '%', title: toAr(v) }))),
        h('h3', null, '🧩 توزيع السلوكيات'), h('div', { class: 'cl-bs' }, ALL.filter(b => x.by[b[0]]).map(b => h('span', { class: 'cl-chip ' + (b[3] > 0 ? 'pos' : 'neg') }, b[1] + ' ' + b[2] + ': ' + toAr(x.by[b[0]])))),
        mastery.length ? h('p', { class: 'pf-muted' }, '💡 ملاحظة: نسب الإتقان في المنصة تخص الجهاز الذي يتدرّب عليه الطالب.') : null),
      h('div', { class: 'pf-card noprint cl-par' }, h('h3', null, '💬 رسالة لولي الأمر (قابلة للتعديل)'), ta,
        h('div', { class: 'pf-acts' }, PF.act('📋 نسخ', async () => { try { await navigator.clipboard.writeText(ta.value); PF.S.toast('نُسخت الرسالة', 'ok'); } catch (e) { ta.select(); } }, ''), h('a', { class: 'pf-btn pri', href: 'https://wa.me/?text=' + encodeURIComponent(msg), target: '_blank', rel: 'noopener', onclick: e => { e.currentTarget.href = 'https://wa.me/?text=' + encodeURIComponent(ta.value); } }, '🟢 فتح في واتساب'))));
  }
  /* ---------- دوري الشُّعب ---------- */
  PF.classLeague = () => leagueData();
  function leagueData() {
    return secs().map(s => { const n = roster(s).length || 1, all = sumFor(s), wk = sumFor(s, weekStart()), tot = Object.values(all).reduce((a, x) => a + x.net, 0), w = Object.values(wk).reduce((a, x) => a + x.net, 0);
      const stars = Object.entries(wk).sort((a, b) => b[1].net - a[1].net).slice(0, 3).filter(e => e[1].net > 0).map(e => short(roster(s)[e[0] - 1] || ''));
      return { s, n, tot, w, avg: tot / n, wavg: w / n, stars }; }).sort((a, b) => b.wavg - a.wavg || b.avg - a.avg);
  }
  function league() {
    const S = leagueData();
    const mx = Math.max(.01, ...S.map(x => x.wavg));
    const medal = k => ['🥇', '🥈', '🥉'][k] || '🎖️';
    PF.page('دوري الشُّعب', PF.head('🏆 منافسة شريفة', 'دوري الشُّعب الست', 'الترتيب بمتوسط نقاط الطالب في كل شعبة هذا الأسبوع (عادل مهما اختلف عدد الطلاب). يتجدّد كل سبت.', '#f59e0b'),
      h('div', { class: 'cl-league' }, S.map((x, k) => h('div', { class: 'cl-lr pf-rv' + (k === 0 ? ' first' : '') }, h('span', { class: 'cl-md' }, medal(k)), h('b', { class: 'cl-ls' }, x.s),
        h('div', { class: 'cl-lbar' }, h('i', { style: 'width:' + Math.max(3, Math.round(x.wavg / mx * 100)) + '%' }), h('em', null, toAr(x.wavg.toFixed(1)).replace('.', '٫') + ' نقطة للطالب')),
        h('small', null, 'الأسبوع: ' + toAr(x.w) + ' · الفصل: ' + toAr(x.tot) + (x.stars.length ? ' · ⭐ نجوم الأسبوع: ' + x.stars.join('، ') : ''))))),
      h('div', { class: 'pf-acts' }, PF.btn('→ سجل الصف', '#/class', ''), PF.act('🏅 شهادة الشعبة الأولى', () => certs(S[0].s, [{ team: true, nm: 'طلاب الشعبة ' + S[0].s }]), 'gold')));
  }
  /* ---------- الشهادات ---------- */
  function certs(sec, list) {
    if (!list.length) return PF.S.toast('لا توجد نقاط بعد');
    const w = W.open('', '_blank'); if (!w) return PF.S.toast('اسمح بالنوافذ المنبثقة للطباعة');
    const C = PF.CUR(), logo = W.MOE_LOGO || '';
    const css = `@page{size:A4 landscape;margin:0}body{margin:0;font-family:Tahoma,Arial;direction:rtl}.c{width:297mm;height:210mm;box-sizing:border-box;padding:16mm;page-break-after:always;position:relative;background:radial-gradient(circle at 85% 15%,#fde68a55,transparent 40%),radial-gradient(circle at 10% 90%,#a5f3fc55,transparent 40%),#fff}
      .f{position:absolute;inset:8mm;border:3mm double #b45309;border-radius:6mm}.in{position:relative;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:6mm}
      img{height:22mm}h1{font-size:44px;margin:0;color:#7c2d12;letter-spacing:1px}h2{font-size:34px;margin:0;color:#0f172a}p{font-size:21px;margin:0;color:#334155;line-height:1.8}.s{display:flex;justify-content:space-between;width:80%;margin-top:8mm;font-size:17px;color:#475569}.st{font-size:60px}`;
    const body = list.map(r => `<div class="c"><div class="f"></div><div class="in">${logo ? `<img src="${logo}">` : ''}<div class="st">🏅</div><h1>شهادة تميّز</h1><p>يسرّ معلم العلوم أن يمنح</p><h2>${PF.esc(r.nm)}</h2><p>${r.team ? 'لقب «الشعبة الأولى» في دوري الشُّعب لهذا الأسبوع' : 'الطالب في الشعبة ' + PF.esc(sec) + ' هذه الشهادة تقديراً لمشاركته الفاعلة وتميّزه في حصص العلوم'}${r.x && r.x.p ? ' (' + r.x.p + ' نقطة تميّز)' : ''}<br>متمنّين له دوام التفوق والنجاح</p>
      <div class="s"><span>المعلم: ${PF.esc(C.teacher.replace(/^أ\.\s*/, ''))}</span><span>${PF.esc(C.school)}</span><span>التاريخ: ${PF.today()}</span></div></div></div>`).join('');
    w.document.write(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>شهادات تميّز</title><style>${css}</style></head><body>${body}<script>onload=()=>setTimeout(()=>print(),300)<\/script></body></html>`); w.document.close();
  }
})();
