/* =====================================================
   pf-pages.js — الملخصات، القاموس، إنجازاتي، لوحة المعلم، الأطلس، المهمات،
                 جواز السفر، رموز QR، تقرير الزيارة، عن المنصة، دليل التشغيل
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF;
  const h = (...a) => PF.h(...a), toAr = x => PF.toAr(x), R = PF.routes;
  const img = p => 'img/' + p;
  PF.prompt = (msg, cb) => { const inp = h('input', { class: 'pf-in', type: 'text', maxlength: '30' }); const ok = () => { m.close(); cb(inp.value.trim()); }; const m = PF.S.modal(msg, h('div', { class: 'pf-acts col' }, inp, PF.act('موافق', ok, 'pri'))); inp.focus(); inp.addEventListener('keydown', e => { if (e.key === 'Enter') ok(); }); };

  /* ======================= الملخصات ======================= */
  R.summaries = async () => {
    const grid = h('div', { class: 'pf-lgrid' });
    PF.page('الملخصات الصورية', PF.head('الملخصات الصورية', 'كل درس في دقيقتين', 'ملخص تفاعلي لكل درس يُطبع PDF بمقاس A4، وصورة عمودية 1080×1920 لمجموعات أولياء الأمور، ولوحة تجمع دروس كل وحدة.'),
      h('div', { class: 'pf-acts' }, PF.CUR().units.filter(u => PF.READY().some(l => l.unit === u.id)).map(u => PF.btn('🗂️ ملخص الفصل ' + toAr(u.num) + ': ' + u.title, '#/unit/' + u.id, 'pri'))), grid);
    const ls = await PF.allLessons();
    PF.S.rc(grid, ls.map(L => { const l = PF.info(L.meta.id), u = PF.unit(l.unit), v = L.visualSummary || {};
      return h('article', { class: 'pf-lc', style: '--uc:' + u.color }, h('div', { class: 'pf-lcov' }, h('img', { src: l.cover, alt: '', loading: 'lazy' }), h('span', { class: 'pf-lcode' }, 'الدرس ' + l.code + ' ' + (l.part || ''))),
        h('div', { class: 'pf-lcb' }, h('h3', null, l.title), h('p', { class: 'pf-mi' }, v.mainIdea || ''), h('div', { class: 'pf-meta' }, (v.concepts || []).slice(0, 6).map(c => PF.chip(c))),
          h('div', { class: 'pf-acts' }, PF.btn('🗂️ الملخص التفاعلي + PDF', '#/' + l.id + '/summary', 'pri'), PF.btn('📱 صورة للمشاركة', '#/story/' + l.id)))); }));
    PF.S.arabize(grid);
  };

  /* لوحة ملخص الوحدة */
  R.unit = async ([uid]) => {
    const u = PF.unit(uid); if (!u) return R.summaries();
    const board = h('div', { class: 'pf-uboard', style: '--uc:' + u.color + ';--uc2:' + u.color2 });
    PF.page('ملخص الفصل ' + u.num, PF.head('ملخص الوحدة للمراجعة قبل الاختبار', 'الفصل ' + toAr(u.num) + ': ' + u.title, 'لوحة واحدة تجمع دروس الفصل وتربط بينها. اطبعها من زر الطباعة.', u.color),
      h('div', { class: 'pf-acts noprint' }, PF.act('🖨️ طباعة A4', () => print(), 'pri'), PF.btn('🚪 غرفة هروب الوحدة', '#/play/escape/' + uid), PF.btn('🧠 بطاقات الوحدة', '#/play/cards/' + uid)), board);
    const ls = await PF.scopeLessons(uid);
    const qs = PF.seeded(ls.flatMap(PF.bank).filter(q => q.kind === 'mcq'), PF.week()).slice(0, 3);
    PF.S.rc(board, h('div', { class: 'pf-ubig' }, h('small', null, 'الفكرة الكبرى للفصل'), h('b', null, ls.map(L => (L.visualSummary || {}).mainIdea).filter(Boolean)[0] || u.title)),
      h('div', { class: 'pf-ucols' }, ls.map((L, i) => { const v = L.visualSummary || {}, l = PF.info(L.meta.id);
        return [i ? h('div', { class: 'pf-uarrow', 'aria-hidden': 'true' }, '⬅') : null, h('section', { class: 'pf-ucol' }, h('span', { class: 'pf-lcode' }, 'الدرس ' + l.code + ' ' + (l.part || '')), h('h3', null, l.title),
          l.cover ? h('img', { src: l.cover, alt: '' }) : null, h('p', { class: 'pf-mi' }, v.mainIdea),
          h('div', { class: 'pf-defs' }, (v.defs || []).map(d => h('div', null, h('b', null, d.t + ': '), d.d))))]; })),
      h('div', { class: 'pf-urow' }, h('section', { class: 'pf-ubox warn' }, h('h3', null, '⚠️ احذر الخلط!'), ls.map(L => { const c = (L.visualSummary || {}).compare; return c ? h('div', null, h('b', null, c.title + ': '), c.rows.map(r => r[0] + ' (' + r[1] + ')').join(' ≠ ')) : null; })),
        h('section', { class: 'pf-ubox' }, h('h3', null, '🧪 اختبر نفسك (اضغط لكشف الإجابة)'), qs.map(q => h('div', { class: 'pf-flipq', tabindex: '0', onclick: e => e.currentTarget.classList.toggle('open') }, h('div', { html: '❓ ' + q.q }), h('div', { class: 'a', html: '✔ ' + q.opts.find(o => o.k === q.a).t })))),
        h('section', { class: 'pf-ubox' }, h('h3', null, '🇧🇭 اربطها بحياتك'), (PF.PD().atlas || []).filter(a => ls.some(L => L.meta.id === a.lesson)).slice(0, 3).map(a => h('div', null, a.icon + ' ', h('b', null, a.name + ': '), a.sci)))),
      h('div', { class: 'pf-usign' }, PF.CUR().teacher + ' | ' + PF.CUR().school));
    PF.S.arabize(board);
  };

  /* صورة عمودية 1080×1920 للمشاركة */
  R.story = async ([id]) => {
    const L = await PF.lesson(id), l = PF.info(id), u = PF.unit(l.unit), v = L.visualSummary || {};
    const cv = h('canvas', { width: 1080, height: 1920, class: 'pf-story', 'aria-label': 'ملخص الدرس كصورة' }), msg = h('p', { class: 'pf-note' });
    PF.page('صورة الملخص', PF.head('صورة للمشاركة 1080×1920', 'الدرس ' + l.code + ' ' + (l.part || '') + ': ' + l.title, 'مناسبة لمجموعات أولياء الأمور. اضغط «تنزيل الصورة».', u.color),
      h('div', { class: 'pf-acts' }, PF.act('⬇️ تنزيل الصورة PNG', () => { try { const a = h('a', { href: cv.toDataURL('image/png'), download: 'ملخص-' + l.code + '-' + (l.part || '') + '.png' }); D.body.append(a); a.click(); a.remove(); } catch (e) { msg.textContent = 'المتصفح منع التنزيل لأن المنصة مفتوحة كملف محلي. افتحها من رابط ويب، أو خذ لقطة شاشة للصورة.'; } }, 'pri'), PF.btn('🗂️ الملخص التفاعلي', '#/' + id + '/summary')), msg, h('div', { class: 'pf-storywrap' }, cv));
    try { await D.fonts.ready; } catch (e) { }
    const c = cv.getContext('2d'), F = (w, s) => `${w} ${s}px Alexandria, "Readex Pro", Tahoma, sans-serif`;
    const g = c.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, '#05071a'); g.addColorStop(.5, u.color); g.addColorStop(1, '#05071a'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    c.globalAlpha = .12; for (let i = 0; i < 60; i++) { c.fillStyle = i % 2 ? u.color2 : '#fff'; c.beginPath(); c.arc((i * 197) % 1080, (i * 331) % 1920, 3 + i % 5, 0, 7); c.fill(); } c.globalAlpha = 1;
    c.direction = 'rtl'; c.textAlign = 'right';
    const wrap = (t, x, y, mw, lh, max = 9) => { const ws = String(t).split(/\s+/); let line = '', n = 0; for (const w of ws) { const tt = line ? line + ' ' + w : w; if (c.measureText(tt).width > mw && line) { c.fillText(line, x, y); y += lh; line = w; if (++n >= max) return y; } else line = tt; } if (line) { c.fillText(line, x, y); y += lh; } return y; };
    const rr = (x, y, w, hh, r, fill, stroke) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, hh, r) : c.rect(x, y, w, hh); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = 3; c.stroke(); } };
    c.fillStyle = u.color2; c.font = F(700, 34); c.fillText('📘 ' + PF.CUR().subject + ' | ' + PF.CUR().grade, 1010, 110);
    c.fillStyle = '#fff'; c.font = F(900, 78); let y = wrap('الدرس ' + toAr(l.code) + ' ' + toAr(l.part || ''), 1010, 210, 940, 90, 1); c.font = F(900, 92); y = wrap(l.title, 1010, y + 10, 940, 100, 2);
    const im = new Image(); im.src = l.cover;
    await new Promise(r => { im.onload = r; im.onerror = r; setTimeout(r, 2500); });
    if (im.naturalWidth) { const bw = 940, bh = 560, k = Math.max(bw / im.naturalWidth, bh / im.naturalHeight); c.save(); rr(70, y + 10, bw, bh, 36); c.clip(); c.drawImage(im, 70 + (bw - im.naturalWidth * k) / 2, y + 10 + (bh - im.naturalHeight * k) / 2, im.naturalWidth * k, im.naturalHeight * k); c.restore(); rr(70, y + 10, bw, bh, 36, null, 'rgba(255,255,255,.5)'); y += bh + 40; }
    rr(70, y, 940, 210, 32, 'rgba(255,255,255,.12)', u.color2); c.fillStyle = u.color2; c.font = F(800, 32); c.fillText('💡 الفكرة الكبرى', 1000, y + 52); c.fillStyle = '#fff'; c.font = F(700, 40); wrap(v.mainIdea || '', 1000, y + 110, 900, 52, 3); y += 240;
    (v.defs || []).slice(0, 4).forEach((d, i) => { const x = i % 2 ? 70 : 555, yy = y + Math.floor(i / 2) * 250; rr(x, yy, 455, 225, 28, 'rgba(5,7,26,.55)', 'rgba(255,255,255,.25)'); c.fillStyle = u.color2; c.font = F(900, 38); c.fillText(d.t, x + 430, yy + 58); c.fillStyle = '#e8ecff'; c.font = F(500, 29); wrap(d.d, x + 430, yy + 108, 405, 40, 3); });
    c.fillStyle = 'rgba(255,255,255,.9)'; c.font = F(700, 30); c.textAlign = 'center'; c.fillText(PF.CUR().teacher + ' | ' + PF.CUR().school, 540, 1860);
  };

  /* ======================= القاموس المصوّر ======================= */
  R.glossary = async ([term]) => {
    const q = h('input', { class: 'pf-in', type: 'search', placeholder: 'اكتب مصطلحاً بالعربية أو الإنجليزية…', value: term ? decodeURIComponent(term) : '', 'aria-label': 'بحث في القاموس' });
    const grid = h('div', { class: 'pf-gloss' });
    PF.page('القاموس العلمي المصوّر', PF.head('القاموس العلمي المصوّر', 'كل مصطلحات المنهج', 'التعريف كما في الكتاب، والمقابل الإنجليزي، وصورة من الكتاب حين تشرح المصطلح، وزر استماع للنطق، والدرس الذي ورد فيه.'), h('div', { class: 'pf-card pf-filters' }, q, h('span', { class: 'pf-cnt' })), grid);
    const ls = await PF.allLessons(), G = PF.PD().glossary || {};
    const items = ls.flatMap(L => ((L.visualSummary || {}).defs || []).map(d => ({ t: d.t, d: d.d, en: (G[d.t] || [])[0], im: (G[d.t] || [])[1], l: PF.info(L.meta.id) })));
    const speak = t => { try { const s = W.speechSynthesis; if (!s) throw 0; s.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'ar-SA'; u.rate = .85; const v = s.getVoices().find(v => /^ar/.test(v.lang)); if (v) u.voice = v; else PF.S.toast('لا يوجد صوت عربي مثبت على هذا الجهاز'); s.speak(u); } catch (e) { PF.S.toast('الاستماع غير مدعوم في هذا المتصفح'); } };
    const paint = () => { const n = PF.S.norm(q.value), f = items.filter(x => !n || PF.S.norm(x.t + ' ' + (x.en || '') + ' ' + x.d).includes(n));
      D.querySelector('.pf-cnt').textContent = toAr(f.length) + ' مصطلحاً';
      PF.S.rc(grid, f.map(x => { const u = PF.unit(x.l.unit);
        return h('article', { class: 'pf-term', style: '--uc:' + u.color }, x.im ? h('img', { src: img(x.im), alt: x.t, loading: 'lazy' }) : h('div', { class: 'pf-tph', 'aria-hidden': 'true' }, ({ U6: '〰️', U7: '🦴', U8: '🧬', U9: '🌍', U10: '🏎️' })[x.l.unit] || '🔬'),
          h('div', { class: 'pf-tb' }, h('div', { class: 'pf-th' }, h('h3', null, x.t), h('button', { class: 'pf-ib', title: 'استمع', 'aria-label': 'استمع لنطق ' + x.t, onclick: () => speak(x.t + '. ' + x.d) }, '🔊')),
            x.en ? h('div', { class: 'pf-en ltr' }, x.en) : null, h('p', null, x.d), h('a', { class: 'pf-tl', href: '#/' + x.l.id + '/1' }, '📘 الدرس ' + x.l.code + ' ' + (x.l.part || '') + ' | ص ' + x.l.pages))); }));
      PF.S.arabize(grid); };
    q.addEventListener('input', paint); paint();
  };

  /* ======================= إنجازاتي ======================= */
  const BADGES = [['first', '🌱', 'أول إجابة صحيحة'], ['streak10', '🔥', '١٠ إجابات صحيحة متتالية'], ['chain5', '👑', 'المضاعف ×٥ في ملك السلسلة'], ['cards20', '🧠', 'أتقنت ٢٠ بطاقة ذكية'],
    ['days3', '📅', 'تحدي اليوم ٣ أيام'], ['days7', '🗓️', 'تحدي اليوم ٧ أيام'], ['clean', '🧹', 'صحّحت كل أخطائك'], ['atlas', '📍', 'أجبت عن كل دبابيس الأطلس'], ['pass4', '🛂', 'ختمت ٤ محطات في المدرسة'],
    ['labU6', '🔊', 'أنهيت كل مختبرات الفصل ٦'], ['labU7', '🦴', 'أنهيت كل مختبرات الفصل ٧'], ['labU8', '🧬', 'أنهيت كل مختبرات الفصل ٨'], ['labU9', '🌍', 'أنهيت كل مختبرات الفصل ٩'],
    ['escU6', '📡', 'الهروب من غرفة الفصل ٦'], ['escU7', '🏅', 'الهروب من غرفة الفصل ٧'], ['escU8', '🔬', 'الهروب من غرفة الفصل ٨'], ['escU9', '🛰️', 'الهروب من غرفة الفصل ٩'], ['labU10', '🏎️', 'أنهيت كل مختبرات الفصل ١٠'], ['escU10', '🏁', 'الهروب من غرفة الفصل ١٠']];
  PF.BADGES = BADGES;
  R.me = () => {
    const xp = PF.get('xp', 0), lv = PF.level(xp), bd = PF.get('badges', {}), mist = PF.get('mist', []).length, days = PF.get('days', []);
    const units = PF.CUR().units.filter(u => PF.READY().some(l => l.unit === u.id));
    const certOk = u => PF.get('missionsWon', {})[u.id] || PF.CUR().lessons.filter(l => l.unit === u.id && l.status === 'ready').every(l => PF.mastery(l.id).done);
    PF.page('إنجازاتي', PF.head('إنجازاتي', lv.e + ' لقبك العلمي: ' + lv.name, 'نقاط الخبرة تأتي من التدريب الفردي والمختبرات والتحديات. الأوسمة مرتبطة بإنجاز حقيقي.'),
      h('section', { class: 'pf-row3' },
        h('article', { class: 'pf-card pf-feat', style: '--fc:#fbbf24' }, h('span', { class: 'pf-kick' }, 'نقاط الخبرة'), h('div', { class: 'pf-big' }, toAr(xp) + ' XP'), h('div', { class: 'pf-prog' }, h('i', { style: 'width:' + lv.pct + '%' }), h('span', null, lv.next ? 'إلى «' + PF.levels[lv.i + 1][1] + '»: ' + toAr(lv.next - xp) + ' XP' : 'وصلت أعلى لقب!')),
          h('div', { class: 'pf-lvls' }, PF.levels.map((l, i) => h('span', { class: i <= lv.i ? 'on' : '' }, l[2] + ' ' + l[1])))),
        h('article', { class: 'pf-card pf-feat', style: '--fc:#f472b6' }, h('span', { class: 'pf-kick' }, 'سلسلة الأيام'), h('div', { class: 'pf-big' }, '🔥 ' + toAr(days.length)), h('p', null, 'يوماً أنجزت فيها التحدي اليومي'), PF.btn('تحدي اليوم', '#/play/daily/all', 'pri')),
        h('article', { class: 'pf-card pf-feat', style: '--fc:#22d3ee' }, h('span', { class: 'pf-kick' }, 'راجع أخطائي'), h('div', { class: 'pf-big' }, toAr(mist)), h('p', null, 'سؤالاً تنتظر التصحيح'), PF.btn('🔁 ابدأ المراجعة', '#/play/mistakes/all', 'pri'))),
      h('h2', { class: 'pf-sec' }, 'الأوسمة'), h('div', { class: 'pf-badges' }, BADGES.map(b => h('div', { class: 'pf-badge' + (bd[b[0]] ? ' on' : ''), title: bd[b[0]] ? 'حصلت عليه ' + bd[b[0]] : 'لم تحصل عليه بعد' }, h('span', null, bd[b[0]] ? b[1] : '🔒'), h('b', null, b[2])))),
      h('h2', { class: 'pf-sec' }, 'خريطة الإتقان'),
      h('div', { class: 'pf-card pf-tblw' }, h('table', { class: 'pf-tbl' }, h('thead', null, h('tr', null, h('th', null, 'الدرس'), h('th', null, 'الهدف الأول'), h('th', null, 'الهدف الثاني'), h('th', null, ''))),
        h('tbody', null, PF.READY().map(l => { const m = PF.mastery(l.id); const cell = o => h('td', { class: 'pf-m ' + o.s }, o.i + ' ' + o.t + (o.s !== 'none' ? ' (' + toAr(o.p) + '٪)' : ''));
          return h('tr', null, h('td', null, l.code + ' ' + (l.part || '') + ' ' + l.title), cell(m.g1), cell(m.g2), h('td', null, PF.btn('تدرّب', '#/play/chain/' + l.id, 'sm'))); })))),
      h('h2', { class: 'pf-sec' }, 'شهادات الإنجاز'), h('div', { class: 'pf-row3' }, units.map(u => h('article', { class: 'pf-card pf-feat', style: '--fc:' + u.color }, h('span', { class: 'pf-kick' }, 'الفصل ' + toAr(u.num)), h('h3', null, u.title),
        certOk(u) ? PF.act('🎓 اطبع الشهادة', () => PF.prompt('اكتب اسمك الأول كما تريده على الشهادة', v => { location.hash = '#/cert/' + u.id + '/' + encodeURIComponent(v || 'الطالب'); }), 'pri') : h('p', null, '🔒 تُفتح بعد إتقان دروس الفصل أو الهروب من غرفة الوحدة.')))),
      h('p', { class: 'pf-note' }, 'ℹ️ يُحفظ تقدمك على هذا الجهاز وهذا المتصفح فقط، ولا يُرسل إلى أي خادم. لإرسال نتيجة للمعلم استخدم كود التحقق في الواجبات.'));
  };
  R.cert = ([uid, name]) => {
    const u = PF.unit(uid); name = decodeURIComponent(name || 'الطالب').replace(/[<>]/g, '').slice(0, 40);
    const won = u && (PF.get('missionsWon', {})[u.id] || PF.CUR().lessons.filter(l => l.unit === u.id && l.status === 'ready').every(l => PF.mastery(l.id).done));
    if (!u || !won) return PF.page('شهادة إنجاز', h('div', { class: 'pf-card pf-empty' }, h('div', { class: 'pf-big' }, '🔒'), h('h2', null, u ? 'الشهادة لم تُفتح بعد' : 'اختر الفصل من صفحة إنجازاتي'), h('p', null, u ? 'تُفتح شهادة «' + u.title + '» بعد إتقان دروس الفصل أو إنجاز مهمته.' : ''), PF.btn('🏅 إنجازاتي', '#/me', 'pri')));
    const main = PF.page('شهادة إنجاز', h('div', { class: 'pf-acts noprint' }, PF.act('🖨️ طباعة', () => print(), 'pri'), PF.btn('رجوع', '#/me')),
      h('div', { class: 'pf-cert', style: '--uc:' + u.color + ';--uc2:' + u.color2 }, h('img', { src: W.MOE_LOGO || '', alt: '' }), h('small', null, PF.CUR().ministry), h('h1', null, 'شهادة إنجاز علمي'),
        h('p', null, 'تُمنح هذه الشهادة للطالب'), h('b', { class: 'pf-cn' }, name), h('p', null, 'لإتمامه بنجاح الفصل ' + toAr(u.num) + ': «' + u.title + '» في منصة العلوم التفاعلية'),
        h('div', { class: 'pf-csig' }, h('div', null, h('small', null, 'معلم المادة'), h('b', null, PF.CUR().teacher)), h('div', null, h('small', null, 'المدرسة'), h('b', null, PF.CUR().school)), h('div', null, h('small', null, 'التاريخ'), h('b', null, toAr(PF.today()))))));
    main.classList.add('pf-printpage');
  };

  /* ======================= أطلس البحرين العلمي ======================= */
  /* خريطة توضيحية مبسطة للجزر (خط الطول/العرض تقريبي) — ليست بمقياس رسم دقيق */
  const X = lon => (lon - 50.33) / (50.86 - 50.33) * 600, Y = lat => (26.33 - lat) / (26.33 - 25.57) * 860;
  const poly = pts => 'M' + pts.map(p => X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' L') + 'Z';
  const ISL = {
    main: [[50.452, 26.215], [50.49, 26.236], [50.53, 26.241], [50.575, 26.239], [50.60, 26.226], [50.612, 26.205], [50.593, 26.19], [50.566, 26.177], [50.574, 26.161], [50.60, 26.154], [50.612, 26.13], [50.62, 26.10], [50.627, 26.06], [50.62, 26.0], [50.60, 25.93], [50.585, 25.86], [50.56, 25.80], [50.535, 25.83], [50.52, 25.90], [50.50, 25.97], [50.473, 26.03], [50.463, 26.08], [50.453, 26.12], [50.444, 26.16], [50.446, 26.19]],
    muharraq: [[50.595, 26.25], [50.618, 26.283], [50.66, 26.292], [50.686, 26.272], [50.672, 26.246], [50.63, 26.24]],
    sitra: [[50.625, 26.157], [50.66, 26.162], [50.667, 26.137], [50.642, 26.114], [50.621, 26.126]],
    nasan: [[50.389, 26.13], [50.418, 26.134], [50.425, 26.155], [50.396, 26.166]],
    hawar: [[50.758, 25.64], [50.789, 25.655], [50.802, 25.755], [50.783, 25.792], [50.765, 25.72]]
  };
  R.atlas = () => {
    const A = PF.PD().atlas || [], done = PF.get('atlas', {});
    let svg = `<svg viewBox="0 0 600 860" class="pf-atlas" role="img" aria-label="خريطة البحرين التوضيحية"><defs><radialGradient id="sea" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#0e7490"/><stop offset="1" stop-color="#062a3d"/></radialGradient><linearGradient id="land" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9d8a6"/><stop offset="1" stop-color="#c8a96a"/></linearGradient><filter id="ash"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-opacity=".45"/></filter></defs>
      <rect width="600" height="860" fill="url(#sea)"/>${Array.from({ length: 9 }, (_, i) => `<path d="M0 ${90 + i * 90} q75 -14 150 0 t150 0 t150 0 t150 0" stroke="#67e8f9" stroke-opacity=".12" fill="none" stroke-width="2"/>`).join('')}
      ${Object.values(ISL).map(p => `<path d="${poly(p)}" fill="url(#land)" stroke="#fff7d6" stroke-width="2.5" stroke-linejoin="round" filter="url(#ash)"/>`).join('')}
      <path d="M${X(50.418)} ${Y(26.148)} L${X(50.33)} ${Y(26.17)}" stroke="#fff" stroke-dasharray="6 6" stroke-width="2" opacity=".6"/>
      <text x="${X(50.36)}" y="${Y(26.19)}" fill="#e0f2fe" font-size="13" text-anchor="middle">جسر الملك فهد</text>
      <text x="${X(50.535)}" y="${Y(25.905)}" fill="#5b4520" font-size="20" font-weight="800" text-anchor="middle">جزيرة البحرين</text>
      <text x="${X(50.72)}" y="${Y(26.285)}" fill="#e0f2fe" font-size="14" text-anchor="middle">المحرّق</text><text x="${X(50.70)}" y="${Y(26.165)}" fill="#e0f2fe" font-size="13" text-anchor="middle">سترة</text>
      <text x="${X(50.79)}" y="${Y(25.60)}" fill="#e0f2fe" font-size="14" text-anchor="middle">جزر حوار</text><text x="${X(50.70)}" y="${Y(25.86)}" fill="#bae6fd" font-size="16" text-anchor="middle" opacity=".8">الخليج العربي</text>
      ${A.map(p => `<g class="pf-pin${done[p.id] ? ' done' : ''}" data-id="${p.id}" tabindex="0" role="button" aria-label="${PF.esc(p.name)}" transform="translate(${X(p.lon).toFixed(1)} ${Y(p.lat).toFixed(1)})"><circle r="22" class="pulse"/><path d="M0 0 C-15 -18 -15 -40 0 -40 C15 -40 15 -18 0 0Z" fill="${done[p.id] ? '#22c55e' : '#ef4444'}" stroke="#fff" stroke-width="2.5"/><text y="-21" text-anchor="middle" font-size="17">${p.icon}</text></g>`).join('')}</svg>`;
    const side = h('div', { class: 'pf-card pf-aside' }, h('h3', null, '👆 اضغط دبوساً على الخريطة'), h('p', null, 'كل دبوس مكان حقيقي في البحرين يظهر فيه مفهوم من المنهج. أجب عن سؤاله ليتحول إلى الأخضر.'), h('div', { class: 'pf-alist' }, A.map(p => h('button', { class: 'pf-ali' + (done[p.id] ? ' done' : ''), type: 'button', onclick: () => open(p.id) }, p.icon + ' ' + p.name))));
    const mapbox = h('div', { class: 'pf-card pf-mapw', html: svg });
    PF.page('أطلس البحرين العلمي', PF.head('أطلس بلدي العلمي', 'العلوم تحدث في البحرين', 'خريطة توضيحية مبسطة (ليست بمقياس رسم دقيق)، والمواقع تقريبية.'), PF.chip('✅ ' + toAr(Object.keys(done).length) + ' من ' + toAr(A.length) + ' دبوساً'), h('div', { class: 'pf-atlasw' }, mapbox, side));
    const open = id => { const p = A.find(x => x.id === id), l = PF.info(p.lesson);
      const fb = h('div', { class: 'pf-fb' });
      PF.S.rc(side, h('span', { class: 'pf-kick' }, p.icon + ' الدرس ' + l.code + ' ' + (l.part || '') + ': ' + l.title), h('h3', null, p.name), h('p', null, '🔬 ' + p.sci), h('div', { class: 'pf-q' }, p.q),
        h('div', { class: 'pf-opts' }, PF.shuffle(p.opts.map((t, i) => ({ t, i }))).map(o => h('button', { class: 'pf-opt', type: 'button', onclick: e => {
          if (o.i === p.a) { e.currentTarget.classList.add('ok'); PF.S.sfx.ok(); const d = PF.get('atlas', {}); if (!d[p.id]) PF.addXP(8); d[p.id] = 1; PF.set('atlas', d); mapbox.querySelector(`[data-id="${p.id}"]`).classList.add('done'); mapbox.querySelector(`[data-id="${p.id}"] path`).setAttribute('fill', '#22c55e'); PF.S.rc(fb, h('div', { class: 'pf-good' }, '✅ صحيح! +٨ XP'));
            if (Object.keys(d).length === A.length) PF.badge('atlas', 'أجبت عن كل دبابيس الأطلس'); }
          else { e.currentTarget.classList.add('no'); PF.S.sfx.bad(); PF.S.rc(fb, h('div', { class: 'pf-hint' }, '🤔 اقرأ المعلومة العلمية أعلاه وجرّب مرة أخرى.')); } } }, o.t))), fb,
        h('div', { class: 'pf-acts' }, PF.btn('📘 افتح الدرس', '#/' + l.id + '/1', 'sm'), PF.act('⬅ كل الدبابيس', () => R.atlas(), 'sm')));
      PF.S.arabize(side); };
    mapbox.addEventListener('click', e => { const g = e.target.closest('.pf-pin'); if (g) open(g.dataset.id); });
    mapbox.addEventListener('keydown', e => { const g = e.target.closest('.pf-pin'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(g.dataset.id); } });
  };

  /* ======================= مهمات الوحدات القصصية ======================= */
  const chapterOpen = (uid, lid) => PF.get('openAll', {})[uid] || (PF.get('visited', {})[lid] || 0) >= 3 || PF.mastery(lid).pct > 0;
  R.missions = () => {
    const M = PF.PD().missions || {};
    PF.page('مهمات الوحدات', PF.head('مهمة الوحدة', 'قصة تربط دروس كل فصل', 'كل درس تحضره أو تتدرب عليه يفتح فصلاً من القصة وقطعة من خريطة الإنقاذ، وفي النهاية غرفة هروب تجمع مفاهيم الوحدة.'),
      h('div', { class: 'pf-row3' }, Object.keys(M).map(uid => { const m = M[uid], u = PF.unit(uid), ch = Object.keys(m.ch), n = ch.filter(l => chapterOpen(uid, l)).length;
        return h('a', { class: 'pf-card pf-feat pf-rv', href: '#/mission/' + uid, style: '--fc:' + u.color }, h('span', { class: 'pf-big' }, m.icon), h('span', { class: 'pf-kick' }, 'الفصل ' + toAr(u.num)), h('h3', null, m.title), h('p', null, m.intro), h('div', { class: 'pf-prog' }, h('i', { style: 'width:' + (n / ch.length * 100) + '%' }), h('span', null, toAr(n) + ' من ' + toAr(ch.length) + ' فصول'))); })));
  };
  R.mission = ([uid]) => {
    const m = (PF.PD().missions || {})[uid], u = PF.unit(uid); if (!m) return R.missions();
    const ch = Object.keys(m.ch), opened = ch.map(l => chapterOpen(uid, l)), all = opened.every(Boolean), won = PF.get('missionsWon', {})[uid];
    const puzzle = h('div', { class: 'pf-puzzle', style: '--uc:' + u.color }, ch.map((l, i) => h('div', { class: 'pf-pc' + (opened[i] ? ' on' : ''), style: opened[i] ? `background-image:url(${PF.info(l).cover})` : '' }, opened[i] ? '' : '🔒')));
    PF.page(m.title, PF.head('الفصل ' + toAr(u.num) + ': ' + u.title, m.icon + ' ' + m.title, m.intro, u.color),
      h('div', { class: 'pf-mission' }, h('div', { class: 'pf-card' }, h('h3', null, '🧩 خريطة الإنقاذ'), puzzle, h('p', { class: 'pf-note' }, 'كل درس يفتح قطعة. القطعة تُفتح بعد حضور ٣ شرائح من الدرس أو التدرب عليه.')),
        h('div', { class: 'pf-chs' }, ch.map((l, i) => { const li = PF.info(l);
          return h('article', { class: 'pf-card pf-ch' + (opened[i] ? '' : ' lock') }, h('span', { class: 'pf-kick' }, (opened[i] ? '📖 ' : '🔒 ') + 'الدرس ' + li.code + ' ' + (li.part || '') + ': ' + li.title), h('p', null, opened[i] ? m.ch[l] : 'احضر الدرس أو تدرّب عليه لتفتح هذا الفصل من القصة.'), opened[i] ? null : PF.btn('افتح الدرس', '#/' + l + '/1', 'sm')); }),
          h('article', { class: 'pf-card pf-ch final' }, h('span', { class: 'pf-kick' }, '🚪 التحدي النهائي'), h('p', null, won ? '🏆 أنجزتم المهمة بتاريخ ' + toAr(won) : 'غرفة هروب تجمع كل مفاهيم الوحدة، والفائزون يحصلون على وسام الوحدة.'),
            all || PF.get('openAll', {})[uid] ? PF.btn('ادخلوا غرفة الهروب', '#/play/escape/' + uid, 'pri') : h('p', { class: 'pf-note' }, 'يُفتح بعد فتح كل فصول القصة.')))));
  };

  /* ======================= جواز السفر العلمي ======================= */
  R.passport = () => {
    const st = PF.get('stations', {}), P = PF.PD().stations || [];
    const units = PF.CUR().units.filter(u => PF.READY().some(l => l.unit === u.id));
    PF.page('جواز السفر العلمي', PF.head('جواز السفر العلمي', 'صفحة لكل وحدة وختم لكل درس', 'يُختم الدرس عند إتقان هدفيه، وتُختم المحطة عند حل تحديها بمسح رمز QR في المدرسة.'),
      h('div', { class: 'pf-pass' }, units.map(u => h('section', { class: 'pf-ppage', style: '--uc:' + u.color }, h('h3', null, '🛂 الفصل ' + toAr(u.num) + ': ' + u.title),
        h('div', { class: 'pf-stamps' }, PF.READY().filter(l => l.unit === u.id).map(l => { const ok = PF.mastery(l.id).done; return h('a', { class: 'pf-stamp' + (ok ? ' on' : ''), href: ok ? '#/' + l.id + '/summary' : '#/play/chain/' + l.id, title: ok ? 'مختوم' : 'تدرّب لتحصل على الختم' }, h('span', null, ok ? '✅' : '⭕'), h('b', null, l.code + ' ' + (l.part || '')), h('small', null, l.title)); }))))),
      h('h2', { class: 'pf-sec' }, 'محطات المدرسة'), h('div', { class: 'pf-stamps big' }, P.map(s => h('a', { class: 'pf-stamp' + (st[s.id] ? ' on' : ''), href: '#/play/station/' + s.id }, h('span', null, st[s.id] ? s.icon : '⭕'), h('b', null, s.name), h('small', null, st[s.id] ? 'مختومة ' + toAr(st[s.id]) : 'امسح الرمز أو اضغط للتحدي')))),
      h('p', { class: 'pf-note' }, '🖨️ يطبع المعلم رموز المحطات من لوحة المعلم ← «رموز QR للمحطات» ويلصقها في أماكنها.'));
  };
  R.qr = () => {
    const base = PF.get('baseUrl', '') || location.href.split('#')[0];
    PF.page('رموز QR للمحطات', h('div', { class: 'pf-acts noprint' }, PF.act('🖨️ طباعة', () => print(), 'pri'), PF.btn('⚙️ تغيير رابط المنصة', '#/teacher')), h('p', { class: 'pf-note noprint' }, 'الرابط المستخدم: ' + base + ' — يجب أن يكون رابط المنصة المنشورة حتى تعمل الرموز من جوالات الطلاب.'),
      h('div', { class: 'pf-qrs' }, (PF.PD().stations || []).map(s => { const url = base + '#/play/station/' + s.id;
        return h('div', { class: 'pf-qrc' }, h('div', { class: 'pf-qri', html: PF.qrSVG ? PF.qrSVG(url) : '' }), h('b', null, s.icon + ' ' + s.name), h('small', null, 'امسح الرمز وحلّ التحدي لتختم جوازك'), h('small', { class: 'ltr' }, url)); }))).classList.add('pf-printpage');
  };

  /* ======================= لوحة المعلم ======================= */
  R.teacher = async () => {
    const S = PF.S, CUR = PF.CUR(), cats = (W.COMMON || {}).alCategories || [];
    const selL = h('select', { class: 'pf-in' }, PF.READY().map(l => h('option', { value: l.id }, 'الدرس ' + l.code + ' ' + (l.part || '') + ': ' + l.title)));
    const today = h('select', { class: 'pf-in', onchange: e => { PF.set('todayLesson', e.target.value); S.toast('تم تثبيت درس اليوم'); } }, h('option', { value: '' }, 'تلقائي (أول درس غير مُتقَن)'), PF.READY().map(l => h('option', { value: l.id, selected: PF.get('todayLesson', '') === l.id ? '' : null }, l.code + ' ' + (l.part || '') + ' ' + l.title)));
    const base = h('input', { class: 'pf-in ltr', value: PF.get('baseUrl', ''), placeholder: 'https://… رابط المنصة المنشورة', onchange: e => { PF.set('baseUrl', e.target.value.trim()); S.toast('حُفظ الرابط'); } });
    const plan = h('div'), quizOut = h('div'), mats = h('div');
    const openAll = PF.get('openAll', {});
    PF.page('لوحة المعلم', PF.head('لوحة المعلم', 'التحضير والطباعة والإدارة', 'كل ما يحتاجه المعلم قبل الحصة وأثناءها وبعدها، في مكان واحد. أدوات المعلم تُفتح برمز المعلم.'),
      h('section', { class: 'pf-row3' },
        h('article', { class: 'pf-card' }, h('h3', null, '⚙️ إعدادات الصف'), h('label', { class: 'pf-lbl' }, 'الشعبة الحالية', S.secSelect()), h('label', { class: 'pf-lbl' }, 'درس اليوم في الرئيسية', today), h('label', { class: 'pf-lbl' }, 'رابط المنصة المنشورة (لرموز QR)', base),
          h('div', { class: 'pf-lbl' }, 'فتح فصول المهمات للصف كله:', PF.CUR().units.filter(u => (PF.PD().missions || {})[u.id]).map(u => h('label', { class: 'pf-chk' }, h('input', { type: 'checkbox', checked: openAll[u.id] ? '' : null, onchange: e => { const o = PF.get('openAll', {}); o[u.id] = e.target.checked; PF.set('openAll', o); } }), 'الفصل ' + toAr(u.num))))),
        h('article', { class: 'pf-card' }, h('h3', null, '🖨️ الطباعة بضغطة'), h('div', { class: 'pf-acts col' }, PF.act('📄 أوراق العمل ومفتاح الإجابات', () => location.hash = '#/' + selL.value + '/ws', 'pri'), PF.act('🗂️ الملخص الصوري PDF', () => location.hash = '#/' + selL.value + '/summary'),
          PF.btn('🔳 رموز QR للمحطات', '#/qr'), PF.btn('📊 تقارير الزيارات الإشرافية', '#/visits'), PF.act('🧾 سجل نتائج الواجبات (CSV)', exportResults)), h('p', { class: 'pf-note' }, 'الدرس المختار:'), selL),
        h('article', { class: 'pf-card' }, h('h3', null, '🧑‍🏫 في الحصة'), h('ul', { class: 'pf-ul' }, h('li', null, 'افتح الدرس ← شريط الأدوات السفلي: المؤقت، الخريطة، النردان، النقاط، الملاحظات، القلم.'), h('li', null, 'زر «أدوات+»: الكشاف، الستارة، السبورة، مؤشر الضوضاء، الموسيقى، المختبر.'), h('li', null, 'زر «وضع الزيارة» (V): شريط للمشرف وتقرير مطبوع في نهاية الحصة.'), h('li', null, 'اختصارات: ← → التنقل، F ملء الشاشة، T المؤقت، D النرد، M الخريطة، N الملاحظات.')))),
      h('h2', { class: 'pf-sec' }, '📋 ملخص خطة الدرس'), h('div', { class: 'pf-card' }, h('div', { class: 'pf-acts' }, PF.act('عرض الخطة', () => showPlan(), 'pri'), PF.act('📋 نسخ الجدول', () => copyPlan()), PF.act('🖨️ طباعة', () => print())), plan),
      h('h2', { class: 'pf-sec' }, '📝 مولّد اختبار قصير (نموذجا أ و ب)'), quizGen(quizOut), quizOut,
      h('h2', { class: 'pf-sec' }, '🧰 المواد والأدوات المطلوبة'), h('div', { class: 'pf-card' }, PF.act('اعرض قائمة الدرس المختار', () => showMats(), 'pri'), mats),
      h('h2', { class: 'pf-sec' }, '🧹 إدارة الجهاز'), h('div', { class: 'pf-card' }, h('p', null, 'تصفير تقدم الطالب على هذا الجهاز (النقاط والأوسمة والإتقان والأخطاء). لا يمس نقاط المجموعات ولا نتائج الواجبات.'), PF.act('تصفير تقدم هذا الجهاز', () => S.ask('تصفير كل تقدم الطالب على هذا الجهاز؟', () => { ['xp', 'qres', 'mist', 'cards', 'days', 'badges', 'stations', 'atlas', 'labs', 'missionsWon', 'bestStreak'].forEach(k => PF.set(k, null)); S.toast('تم التصفير'); }), 'bad')));
    let planRows = [];
    async function showPlan() {
      const L = await PF.lesson(selL.value); W.V3 && W.V3.normStrat(L);
      const PH = (W.V3 && W.V3.PH) || {}, secs = [];
      L.slides.forEach((s, i) => { let p = secs.find(x => x.s === s.section); if (!p) secs.push(p = { s: s.section, min: 0, slides: [] }); p.min += +s.time || 0; p.slides.push(toAr(i + 1) + '. ' + PF.strip(s.title || '')); });
      const tot = secs.reduce((a, b) => a + b.min, 0);
      planRows = [['المرحلة', 'الزمن', 'الشرائح']].concat(secs.map(p => [(PH[p.s] || {}).n || p.s, p.min + ' د', p.slides.length + ' شريحة']));
      const byCat = cats.map((c, ci) => ({ c, list: L.strategies.filter(x => x.cat === ci + 1) }));
      PF.S.rc(plan, h('h3', null, L.meta.title + ' | ص ' + L.meta.pages + ' | المجموع ' + toAr(tot) + ' دقيقة'), h('ol', { class: 'pf-ul' }, (L.meta.objectives || []).map(o => h('li', null, o))),
        h('table', { class: 'pf-tbl' }, h('thead', null, h('tr', null, ['المرحلة', 'الزمن', 'الشرائح'].map(x => h('th', null, x)))), h('tbody', null, secs.map(p => h('tr', null, h('td', null, (PH[p.s] || {}).n || p.s), h('td', null, toAr(p.min) + ' د'), h('td', { class: 'pf-small' }, p.slides.join(' | ')))))),
        h('h3', null, 'الاستراتيجيات حسب الفئات السبع (' + toAr(L.strategies.length) + ')'),
        h('table', { class: 'pf-tbl' }, h('thead', null, h('tr', null, ['الفئة', 'العدد', 'الاستراتيجيات والشريحة'].map(x => h('th', null, x)))), h('tbody', null, byCat.map(b => h('tr', { class: b.list.length >= 3 ? '' : 'warn' }, h('td', null, b.c), h('td', null, toAr(b.list.length) + (b.list.length >= 3 ? ' ✅' : ' ⚠️')), h('td', { class: 'pf-small' }, b.list.map(x => x.name + ' (' + PF.strip((L.slides.find(s => s.id === x.slide) || {}).title || x.slide) + ')').join('، ')))))));
      byCat.forEach(b => planRows.push([b.c, b.list.length, b.list.map(x => x.name).join('، ')]));
      PF.S.arabize(plan);
    }
    function copyPlan() { if (!planRows.length) return S.toast('اعرض الخطة أولاً'); const t = planRows.map(r => r.join('\t')).join('\n'); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => S.toast('نُسخ الجدول — الصقه في نموذج التحضير'), () => S.toast('تعذّر النسخ في هذا المتصفح')); }
    async function showMats() { const L = await PF.lesson(selL.value); W.V3 && W.V3.normStrat(L); const set = {}; L.strategies.forEach(x => String(x.tools || '').split(/[،,]/).map(t => t.trim()).filter(Boolean).forEach(t => set[t] = 1));
      PF.S.rc(mats, h('ul', { class: 'pf-ul cols' }, Object.keys(set).map(t => h('li', null, '☐ ' + t))), h('p', { class: 'pf-note' }, 'مجمّعة من بطاقات تنفيذ الاستراتيجيات في الدرس.')); }
    function exportResults() { const log = S.store.get('results', []); if (!log.length) return S.toast('لا توجد نتائج محفوظة على هذا الجهاز'); const csv = '﻿' + ['التاريخ,الشعبة,الطالب,الدرس,الواجب,الصحيح,المجموع,الكود'].concat(log.map(r => [r.date, r.sec, r.name, r.lesson, r.part, r.correct, r.total, r.code].join(','))).join('\n');
      const a = h('a', { href: URL.createObjectURL(new Blob([csv], { type: 'text/csv' })), download: 'نتائج-الواجبات.csv' }); D.body.append(a); a.click(); a.remove(); }
  };
  /* مولّد الاختبار: يختار من بنك الأسئلة ويقسمه نموذجين مختلفين مع مفتاح الإجابات */
  function quizGen(out) {
    const box = h('div', { class: 'pf-card' }), chks = PF.READY().map(l => h('label', { class: 'pf-chk' }, h('input', { type: 'checkbox', value: l.id }), l.code + ' ' + (l.part || '')));
    const n = h('select', { class: 'pf-in' }, [5, 8, 10, 15].map(x => h('option', { value: x, selected: x === 10 ? '' : null }, toAr(x) + ' أسئلة لكل نموذج')));
    const lvl = h('select', { class: 'pf-in' }, [['all', 'كل المستويات'], ['tf', '⭐ تذكّر (صح وخطأ)'], ['mcq', '⭐⭐ فهم وتطبيق (اختيار من متعدد)']].map(o => h('option', { value: o[0] }, o[1])));
    const go = async () => {
      const ids = chks.map(c => c.firstChild).filter(i => i.checked).map(i => i.value); if (!ids.length) return PF.S.toast('اختر درساً واحداً على الأقل');
      const ls = await Promise.all(ids.map(PF.lesson)); let pool = ls.flatMap(PF.bank).filter(q => lvl.value === 'all' || q.kind === lvl.value);
      const seen = {}; pool = PF.shuffle(pool.filter(q => { const k = PF.strip(q.q); if (seen[k]) return false; return seen[k] = 1; }));
      const k = +n.value; if (pool.length < 2 * k) PF.S.toast('الأسئلة المتاحة ' + toAr(pool.length) + ' فقط؛ قد يتكرر بعضها بين النموذجين');
      const A = pool.slice(0, k), B = pool.length >= 2 * k ? pool.slice(k, 2 * k) : PF.shuffle(pool).slice(0, k);
      const form = (qs, nm) => h('section', { class: 'pf-paper' }, h('div', { class: 'pf-ph2' }, h('b', null, 'اختبار قصير — النموذج (' + nm + ')'), h('span', null, PF.CUR().subject + ' | ' + PF.CUR().grade), h('span', null, 'الاسم: ……………… الشعبة: ……')),
        h('ol', null, qs.map(q => h('li', null, h('div', { html: q.q }), h('div', { class: 'pf-po' }, q.opts.map((o, j) => h('span', { html: (q.kind === 'tf' ? '' : 'أبجد'[j] + ') ') + o.t.replace(/[✔✘] /, '') })))))));
      const key = (qs, nm) => h('div', null, h('b', null, 'مفتاح النموذج (' + nm + '): '), qs.map((q, i) => toAr(i + 1) + '-' + (q.kind === 'tf' ? (q.a === 't' ? 'صواب' : 'خطأ') : 'أبجد'[q.opts.findIndex(o => o.k === q.a)])).join('   '));
      PF.S.rc(out, h('div', { class: 'pf-acts noprint' }, PF.act('🖨️ طباعة النموذجين والمفتاح', () => print(), 'pri')), form(A, 'أ'), form(B, 'ب'), h('section', { class: 'pf-paper' }, h('h3', null, '🔑 مفتاح الإجابات (للمعلم)'), key(A, 'أ'), key(B, 'ب')));
      PF.S.arabize(out);
    };
    PF.S.rc(box, h('div', { class: 'pf-chks' }, chks), h('div', { class: 'pf-acts' }, n, lvl, PF.act('🎲 ولّد النموذجين', go, 'pri')));
    return box;
  }

  /* ======================= تقارير الزيارة الإشرافية ======================= */
  R.visits = () => {
    const all = PF.get('visits', []);
    PF.page('تقارير الزيارات', PF.head('وضع الزيارة الإشرافية', 'تقارير الحصص المسجلة', 'شغّل «وضع الزيارة» من شريط أدوات الدرس، وسيُحفظ تقرير الحصة هنا تلقائياً.'),
      all.length ? h('div', { class: 'pf-card pf-tblw' }, h('table', { class: 'pf-tbl' }, h('thead', null, h('tr', null, ['التاريخ', 'الدرس', 'الشعبة', 'المدة', ''].map(x => h('th', null, x)))),
        h('tbody', null, all.slice().reverse().map((v, i) => h('tr', null, h('td', null, v.date), h('td', null, v.title), h('td', null, v.sec), h('td', null, toAr(Math.round(v.total / 60)) + ' د'), h('td', null, PF.btn('📄 التقرير', '#/visit/' + (all.length - 1 - i), 'sm'))))))) : h('div', { class: 'pf-card pf-empty' }, 'لا توجد تقارير بعد.'));
  };
  R.visit = async ([ix]) => {
    const v = PF.get('visits', [])[+ix]; if (!v) return R.visits();
    const L = await PF.lesson(v.id); W.V3 && W.V3.normStrat(L); const PH = (W.V3 && W.V3.PH) || {}, cats = (W.COMMON || {}).alCategories || [], G = (W.COMMON || {}).groups || [];
    const plan = {}, act = {}; L.slides.forEach((s, i) => { plan[s.section] = (plan[s.section] || 0) + (+s.time || 0); act[s.section] = (act[s.section] || 0) + ((v.slides || {})[i + 1] || 0) / 60; });
    const seen = new Set(Object.keys(v.slides || {}).filter(k => v.slides[k] >= 10).map(k => (L.slides[+k - 1] || {}).id));
    const done = L.strategies.filter(x => seen.has(x.slide));
    const main = PF.page('تقرير الزيارة', h('div', { class: 'pf-acts noprint' }, PF.act('🖨️ طباعة صفحة واحدة', () => print(), 'pri'), PF.btn('كل التقارير', '#/visits')),
      h('section', { class: 'pf-paper pf-visitrep' }, h('div', { class: 'pf-ph2' }, h('img', { src: W.MOE_LOGO || '', alt: '' }), h('b', null, 'تقرير حصة — وضع الزيارة الإشرافية'), h('span', null, PF.CUR().school)),
        h('p', null, h('b', null, 'الدرس: '), L.meta.title + ' (ص ' + L.meta.pages + ')', h('b', null, '   المعلم: '), PF.CUR().teacher, h('b', null, '   الشعبة: '), v.sec, h('b', null, '   التاريخ: '), v.date),
        h('h3', null, '🎯 الأهداف'), h('ol', null, (L.meta.objectives || []).map(o => h('li', null, o))),
        h('h3', null, '⏱ المراحل: المخطط والفعلي'), h('table', { class: 'pf-tbl' }, h('thead', null, h('tr', null, ['المرحلة', 'المخطط', 'الفعلي', 'الفرق'].map(x => h('th', null, x)))),
          h('tbody', null, Object.keys(plan).map(k => { const d = Math.round(act[k] - plan[k]); return h('tr', null, h('td', null, (PH[k] || {}).n || k), h('td', null, toAr(plan[k]) + ' د'), h('td', null, toAr(Math.round(act[k] * 10) / 10) + ' د'), h('td', null, d === 0 ? 'في الموعد' : d > 0 ? 'أطول بـ ' + toAr(d) + ' د' : 'أقصر بـ ' + toAr(-d) + ' د')); }))),
        h('h3', null, '🧠 الاستراتيجيات المنفذة فعلياً (' + toAr(done.length) + ')'), h('table', { class: 'pf-tbl' }, h('tbody', null, cats.map((c, ci) => { const l = done.filter(x => x.cat === ci + 1); return h('tr', null, h('td', null, c), h('td', null, toAr(l.length)), h('td', { class: 'pf-small' }, l.map(x => x.name).join('، '))); }))),
        h('h3', null, '📊 نتائج التقييم اللحظي'), h('p', null, 'الأنشطة التي حصلت فيها المجموعات على نقاط: ' + toAr((v.awards || []).length)),
        h('table', { class: 'pf-tbl' }, h('thead', null, h('tr', null, G.map(g => h('th', null, g.e + ' ' + g.name)))), h('tbody', null, h('tr', null, G.map((g, i) => h('td', null, toAr((v.final || [])[i] || 0)))))),
        h('p', { class: 'pf-small' }, 'المدة الكلية: ' + toAr(Math.round(v.total / 60)) + ' دقيقة | الشرائح المعروضة: ' + toAr(Object.keys(v.slides || {}).length) + ' من ' + toAr(L.slides.length))));
    main.classList.add('pf-printpage');
  };

  /* ======================= عن المنصة + دليل التشغيل ======================= */
  R.about = () => {
    const c = PF.CUR();
    PF.page('عن المنصة', PF.head('عن المنصة', c.title, c.subject + ' | ' + c.grade + ' | ' + c.term),
      h('div', { class: 'pf-row2' },
        h('article', { class: 'pf-card' }, h('h3', null, '🧑‍🏫 المعلم والمدرسة'), h('p', null, h('b', null, c.teacher)), h('p', null, c.school), h('p', null, c.ministry), h('p', null, 'الشُّعب: ' + c.sections.join('، '))),
        h('article', { class: 'pf-card' }, h('h3', null, '📚 المصادر'), h('ul', { class: 'pf-ul' }, h('li', null, 'كتاب الطالب: العلوم، الصف الثاني الإعدادي، الفصل الدراسي الثاني، وزارة التربية والتعليم بمملكة البحرين. الأهداف والتعريفات منقولة منه مع أرقام الصفحات.'), h('li', null, 'الصور العلمية: من كتاب الطالب نفسه، وكل صورة عليها رقم صفحتها في الكتاب.'), h('li', null, 'الرسوم المتحركة والمحاكاة والخرائط: مرسومة برمجياً داخل المنصة (SVG وCanvas).'), h('li', null, 'الخطوط: Alexandria وReadex Pro من Google Fonts (تحتاج الإنترنت أول مرة، وإلا يُستخدم خط النظام).'))),
        h('article', { class: 'pf-card' }, h('h3', null, '⚖️ حدود المنصة بصدق'), h('ul', { class: 'pf-ul' }, h('li', null, 'المنصة موقع ثابت بلا خادم: تقدم الطالب ونقاطه محفوظة على جهازه فقط، ولا تُجمع نتائج الطلاب تلقائياً عند المعلم. البديل: كود التحقق في الواجبات أو Microsoft Forms.'), h('li', null, 'أسماء الطلاب مشفّرة (AES-256) ولا تظهر إلا برمز المعلم. أما لوحة المعلم ومفاتيح الإجابات وملاحظات الشرح فهي داخل ملفات الموقع العامة، فلا تضع فيها ما لا يجوز للطلاب رؤيته.'), h('li', null, 'كود التحقق في الواجبات يكشف تعديل الرسالة يدوياً (أداة التحقق في لوحة المعلم)، لكنه ليس ضماناً ضد طالب متمكن تقنياً؛ للاختبارات الرسمية استخدم الورق أو Microsoft Forms.'), h('li', null, 'الأرقام في بعض المحاكاة توضيحية لتقريب الفكرة، ومكتوب ذلك بجانبها.'), h('li', null, 'الأطلس خريطة مبسطة غير مقيسة، والمواقع تقريبية.'), h('li', null, 'العمل دون إنترنت (PWA) يعمل عند فتح المنصة من رابط ويب، ولا يعمل عند فتحها كملف محلي.'))),
        h('article', { class: 'pf-card' }, h('h3', null, '🔒 الخصوصية'), h('p', null, 'لا إعلانات ولا متتبعات ولا حسابات. كشف الطلاب منشور مشفّراً فقط؛ يفتحه المعلم على جهازه برمز المعلم، وقبل الفتح تعمل الأدوات بأرقام الطلاب. كل البيانات الأخرى محفوظة في متصفح الجهاز ويمكن أخذ نسخة احتياطية منها من لوحة المعلم. الخطوط تُحمَّل من Google Fonts عند الاتصال.'))));
  };
  R.guide = () => {
    const step = (n, t, ...b) => h('article', { class: 'pf-card pf-step' }, h('span', { class: 'pf-sn' }, toAr(n)), h('div', null, h('h3', null, t), b));
    const code = t => h('pre', { class: 'pf-pre ltr' }, t);
    PF.page('دليل التشغيل', PF.head('دليل التشغيل المختصر', 'كيف تضيف درساً وتعدّل سؤالاً وتنشر المنصة', 'المحرك ثابت؛ كل درس ملف بيانات واحد.'),
      step(1, 'تشغيل المنصة', h('p', null, 'افتح index.html في Chrome أو Edge. للعرض في الصف: افتح الدرس ← F لملء الشاشة. على الشاشة الذكية تعمل كل الأزرار باللمس.')),
      step(2, 'إضافة درس جديد', h('p', null, 'أنشئ ملفاً في مجلد data باسم الدرس (مثل L21.js) على نمط L20.js، وضع صوره في مجلد جديد مثل img/ch11، ثم أضف سطراً للدرس في curriculum.js بالحالة ready:'), code("{ id: 'L21', unit: 'U11', code: '1-11', title: 'عنوان الدرس', pages: '150–153', status: 'ready', cover: 'img/ch11/cover.jpg' }"), h('p', null, 'يظهر الدرس تلقائياً في الرئيسية والخريطة وساحة الألعاب والقاموس والمراجعة.')),
      step(3, 'تعديل سؤال', h('p', null, 'افتح ملف الدرس وابحث عن نص السؤال. غيّر q أو options أو correct، ثم احفظ وحدّث الصفحة. أسئلة الواجبات داخل homeworks، وأسئلة الحصة داخل slides.')),
      step(4, 'تعديل الأطلس والمحطات والمهمات', h('p', null, 'كلها في data/platform-data.js: دبابيس الأطلس، ومحطات QR، وقصص المهمات، والمقابل الإنجليزي للمصطلحات.')),
      step(5, 'النشر', h('p', null, 'ارفع المجلد كاملاً كما هو إلى أي استضافة ملفات ثابتة (GitHub Pages أو Netlify أو منصة المدرسة). بعد النشر ضع الرابط في لوحة المعلم ← إعدادات الصف، ثم اطبع رموز QR.')),
      step(6, 'العمل دون إنترنت', h('p', null, 'عند فتح المنصة من رابط ويب مرة واحدة، يحفظ المتصفح ملفاتها، فتعمل الحصة حتى لو انقطع الإنترنت. يمكن أيضاً تثبيتها كتطبيق من قائمة المتصفح.')));
  };
})();
