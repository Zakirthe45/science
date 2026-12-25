/* =====================================================
   pf-fun.js — المنصة كتطبيق + واجهة أكثر حيوية
   ١) تثبيت المنصة تطبيقاً على الحاسوب (من تطبيق Claude لسطح المكتب)، أيقونة خاصة، ولوحة «ما الجديد» بعد كل تحديث
   ٢) الرئيسية: تحية حسب الوقت، عدّادات متحركة، رموز علمية عائمة، «لوحة اليوم» (سؤال اليوم + مصطلح اليوم + لعبة اليوم)،
      «عوالم المنهج» بحلقات تقدّم، وإمالة ثلاثية الأبعاد للبطاقات
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF, S = W.SCI;
  if (!PF || !S) return;
  const h = (...a) => S.h(...a), rc = (...a) => S.rc(...a), toAr = x => S.toAr(x);
  const G = () => W.GM;

  /* ================= سجل التحديثات (يظهر للمستخدم مرة واحدة بعد كل تحديث) ================= */
  const CHANGES = [
    { v: '2026.12.03', t: 'قسم جديد: الإنفوجرافيك المصوّر', items: ['📘 عشرون كتيّبًا مصوّرًا بحجم A4، كتيّب لكل درس من دروس الفصل الثاني', '🎨 رسوم علمية متجهة لكل مفهوم، وجداول مقارنة، وأخطاء شائعة وتصحيحها، ومصطلحات، وخلاصة في صفحة', '🧩 أسئلة سريعة بإجابات تظهر عند الطلب، ونشاط «سمِّ الأجزاء» التفاعلي، وبطاقة خروج', '🖨️ طباعة أو حفظ PDF بمقاس A4، ووضع عرض صفحة بصفحة للحصة'] },
    { v: '2026.12.02.4', t: 'اثنتا عشرة إضافة جديدة للمعلم والطالب', items: ['🔬 مختبر المستشعرات: مقياس الصوت بالديسيبل وطيف الترددات، ومسار الحركة، وبوابة ضوئية بالكاميرا، وزمن رد الفعل', '🧠 كاشف المفاهيم الخاطئة: ٢٠ سؤالًا ثلاثي المستويات (إجابة ← تعليل ← ثقة) وخريطة تشخيص للصف', '📝 صانع الاختبارات بجدول المواصفات ونموذجين (أ/ب) ومفتاح إجابة جاهز للطباعة', '📷 جمع النتائج برمز QR من شاشة الطالب إلى جهاز المعلم دون إنترنت', '🎲 مكتبة الصف: اختيار عادل للأسماء، ومجموعات متوازنة، وخريطة جلوس', '🚇 خريطة التقدم: مترو الشعب الست على الدروس العشرين', '🧗 التمايز: ورقة عمل بثلاثة مستويات لكل درس', '🛠️ مشاريع STEM الخمسة بمراحل التصميم الهندسي وسلّم تقدير', '🦺 رخصة السلامة في المختبر', '🎬 فيلم الدرس في دقيقة: ٢٠ فيلمًا متحركًا', '🌍 ميدان TIMSS: بنك أصلي من ٢٠ سؤالًا (سؤال لكل درس)'] },
    { v: '2026.12.02.3', t: 'هوية بصرية جديدة للأقسام الخمسة', items: ['🌍 ميدان TIMSS 2027: واجهة بكرة أرضية رقمية ومدارات للمجالات الثلاثة، ومؤشر جاهزية دائري، وبطاقات مسارات، ومكان لرفع الشعار الرسمي من المعلم', '🕵️ ملفات التحقيق: مكتب محقق بملفات ورقية وصور فورية ولوحة فلين بخيوط حمراء', '🏛️ المتحف: قاعة عرض بمنصات وإضاءة ومعاينات حيّة للمجسّمات', '🏆 البطولات: ملعب بأضواء وجمهور، وشعارات دروع للفرق بدل الرموز', '🌙 غرفة الإنقاذ: ليلة الاختبار بعدّاد سرعة للجاهزية وعدّ تنازلي لموعد الاختبار'] },
    { v: '2026.12.02.2', t: 'خمسة أقسام جديدة كاملة', items: ['🕵️ ملفات التحقيق العلمي: ٥ قضايا بأدلة وعدسة فحص واستبعاد للفرضيات', '🌍 ميدان TIMSS: أسئلة TIMSS المنشورة المرتبطة بدروسنا بأدوات الامتحان الرقمية وتقرير تشخيصي', '🏛️ المتحف ثلاثي الأبعاد: ٦ مجسمات تُفكَّك وتُقطع وتُكشف بالأشعة', '🏟️ ساحة البطولات وغرفة الإنقاذ ليلة الاختبار'] },
    { v: '2026.12.02', t: 'عشر إضافات «واو» للحصة والمنصة', items: ['🎬 شاشة استقبال سينمائية قبل الحصة بلغز صامت وعدّاد، و✍️ قلم فيزياء حيّ يحوّل رسمك إلى موجة ومرآة وكرة تتدحرج', '↔️ مسرح المقارنة بالستارة، و🌌 خلفيات حيّة لكل وحدة، و⏳ مؤقتات علمية بخمسة أشكال', '🪐 مجرّة المنهج ثلاثية الأبعاد، و🃏 ألبوم بطاقات الهولوجرام، و🏟️ ساحة دوري الشعب 3D', '🔭 مقياس الكون والعلوم، و🧭 رحلات علمية بالتمرير في التعلم الذاتي'] },
    { v: '2026.12.01.3', t: 'إصدار الزيارات: «مهمة المنارة» بمستوى سينمائي', items: ['الموجات (الجزء الثاني): بحر ليلي حيّ ومنارة بشعاع حجمي وسفينة تائهة في الضباب', 'مختبرات حيّة: سرعة الموجة، ليزر ومرآة، ليزر يدخل الماء والزجاج، وحوض أمواج حقيقي للحيود', 'حزمة كاملة: PowerPoint + أوراق عمل + خطة Word + بطاقة زائر'] },
    { v: '2026.12.01.2', t: 'قسم جديد: إصدار الزيارات (المعيار الذهبي)', items: ['درس «الموجات» بنسخة ثانية مختلفة كليًا: عالم «مرصد الإشارات البحريني» وستّ محطات رصد', 'عرض HTML5 يعمل دون إنترنت بمحاكاة حيّة ونرد ثلاثي الأبعاد ولوحة نقاط وبطاقات قوى', 'حزمة كاملة: PowerPoint + أوراق عمل + خطة درس Word + بطاقة زائر'] },
    { v: '2026.12.01', t: 'واجهة أكثر حيوية وتطبيق للحاسوب', items: ['«لوحة اليوم» في الرئيسية: سؤال اليوم ومصطلح اليوم ولعبة اليوم', '«عوالم المنهج» بحلقات تقدّم لكل وحدة', 'ثبّت المنصة تطبيقاً على حاسوبك يتحدّث تلقائياً', 'أسماء الطلاب تظهر مباشرة في قوائم الاختيار'] },
    { v: '2026.11.28', t: 'لكل درس لعبة + مستكشف ٢٠٣٠', items: ['١٣ لعبة حركية بمرحلتين لهدفي كل حصة، فردي أو ٦ مجموعات', 'لعبة ثلاثية الأبعاد لأهداف التنمية المستدامة في البحرين', 'جولة العرض ومؤشرات أثر التعلم والتقارير الرسمية'] }
  ];
  const VER = CHANGES[0].v;
  PF.CHANGES = CHANGES;

  /* ================= تطبيق الحاسوب ================= */
  let desk = null;
  const drawIcon = () => {
    const c = D.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 256, 256); g.addColorStop(0, '#0f1b3d'); g.addColorStop(1, '#1d4ed8');
    x.fillStyle = g; x.beginPath(); x.roundRect ? x.roundRect(8, 8, 240, 240, 56) : x.rect(8, 8, 240, 240); x.fill();
    x.fillStyle = '#c8102e'; x.fillRect(8, 200, 240, 14);
    x.strokeStyle = '#7dd3fc'; x.lineWidth = 9; [0, 1.05, 2.1].forEach(r => { x.save(); x.translate(128, 112); x.rotate(r); x.beginPath(); x.ellipse(0, 0, 82, 30, 0, 0, Math.PI * 2); x.stroke(); x.restore(); });
    x.fillStyle = '#fbbf24'; x.beginPath(); x.arc(128, 112, 22, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#fff'; x.font = '900 34px Alexandria, Tahoma'; x.textAlign = 'center'; x.direction = 'rtl'; x.fillText('العلوم', 128, 238);
    return c.toDataURL('image/png');
  };
  const appInit = async () => {
    try { desk = W.claude && W.claude.use ? await W.claude.use('desktop') : null; } catch (e) { desk = null; }
    if (desk && desk.app && desk.app.dock) { desk.app.dock.setIcon(drawIcon()).catch(() => { }); D.documentElement.classList.add('in-app'); }
    paintInstall();
  };
  PF.installState = async () => { try { return desk && desk.install ? await desk.install.state() : 'unavailable'; } catch (e) { return 'unavailable'; } };
  PF.installApp = async () => {
    if (!desk || !desk.install) return guide();
    try { const r = await desk.install.request(); if (r === 'installed') S.toast('✅ جارٍ تثبيت التطبيق — ستجده في قائمة البرامج'); else if (r === 'unavailable' || r === 'failed') guide(); } catch (e) { guide(); }
  };
  const guide = () => PF.S.modal('تثبيت المنصة على حاسوبك', h('div', { class: 'fn-guide' },
    h('p', null, 'التثبيت يتم من تطبيق Claude لسطح المكتب (ويندوز أو ماك):'),
    h('ol', null, h('li', null, 'افتح تطبيق Claude على الحاسوب، ثم افتح هذه المنصة من المحادثة أو من «Artifacts».'), h('li', null, 'من قائمة المنصة (⋯) اختر «Install as app» أو اضغط زر «ثبّت التطبيق» هنا.'), h('li', null, 'ستظهر «منصة العلوم التفاعلية» برنامجاً مستقلاً بأيقونته في قائمة البرامج وشريط المهام.')),
    h('p', null, h('b', null, 'التحديث تلقائي: '), 'كل تحديث أنشره يظهر في التطبيق في المرة التالية التي تفتحه فيها، مع لوحة «ما الجديد».'),
    h('p', { class: 'pf-note' }, 'على الجوال: افتح الرابط في المتصفح واختر «إضافة إلى الشاشة الرئيسية» من قائمة المتصفح.')), { wide: true });
  async function paintInstall() {
    const st = await PF.installState();
    D.querySelectorAll('.fn-inst').forEach(b => { b.hidden = st === 'installed' || D.documentElement.classList.contains('in-app'); b.dataset.st = st; });
  }
  PF.installBtn = (cls) => h('button', { type: 'button', class: 'fn-inst ' + (cls || ''), onclick: () => PF.installApp() }, '💻 ثبّت المنصة على حاسوبك');
  /* ما الجديد */
  const whatsNew = (force) => {
    if (!force && window.SHARE && SHARE.solo) return;
    const seen = PF.get('seenVer', '');
    if (!force && (seen === VER || !seen && !PF.get('xp', 0) && !PF.get('last', null))) { PF.set('seenVer', VER); return; }
    PF.set('seenVer', VER);
    const L = force ? CHANGES : CHANGES.filter(c => !seen || c.v > seen);
    PF.S.modal('✨ ما الجديد في المنصة', h('div', { class: 'fn-new' }, L.map(c => h('section', null, h('span', null, toAr(c.v.replace(/\./g, '/'))), h('b', null, c.t), h('ul', null, c.items.map(i => h('li', null, i)))))), { wide: true });
  };
  PF.whatsNew = whatsNew;

  /* ================= الرئيسية: حيوية وفاعلية ================= */
  const greet = () => { const hr = new Date().getHours(); return hr < 11 ? 'صباح العلوم! ☀️' : hr < 16 ? 'نهارك علمي! 🔬' : hr < 20 ? 'مساء الاكتشاف! 🌇' : 'ليلة هادئة للمراجعة 🌙'; };
  const dayKey = () => { const d = new Date(); return d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate(); };
  const countUp = el => { const t = el.textContent, n = parseInt(String(t).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)), 10); if (!n || PF.reduced()) return; let s = null; const step = ts => { s = s || ts; const k = Math.min(1, (ts - s) / 1100), e = 1 - Math.pow(1 - k, 3); el.textContent = toAr(Math.round(n * e)); if (k < 1) requestAnimationFrame(step); }; el.textContent = toAr(0); requestAnimationFrame(step); };
  const floaters = hero => { if (PF.reduced()) return; const ic = ['⚛️', '🔭', '🌊', '💡', '🦴', '🧠', '🌍', '🚀', '🧲', '🌡️', '🔊', '🌱']; hero.append(h('div', { class: 'fn-float', 'aria-hidden': 'true' }, ic.map((e, k) => h('span', { style: `--x:${(k * 83) % 100}%;--y:${(k * 47) % 100}%;--d:${(k % 6) * 1.3}s;--s:${.8 + (k % 4) * .25}` }, e)))); };
  const unitIc = { U6: '🌊', U7: '🦴', U8: '🧬', U9: '🌍', U10: '🚀' };

  async function enhanceHome() {
    const main = D.querySelector('.pf-main'), hero = main && main.querySelector('.of-hero'); if (!hero || main.querySelector('.fn-today')) return;
    /* تحية + تثبيت */
    const txt = hero.querySelector('.of-hero-txt');
    txt.prepend(h('span', { class: 'fn-greet' }, greet()));
    txt.querySelector('.of-who') && txt.querySelector('.of-who').after(h('div', { class: 'fn-herob' }, PF.installBtn('hero'), h('button', { type: 'button', class: 'fn-newb', onclick: () => whatsNew(true) }, '✨ ما الجديد؟')));
    hero.querySelectorAll('.of-stat b').forEach(countUp);
    floaters(hero);
    /* لوحة اليوم */
    const ls = PF.READY(), dk = dayKey(), L = ls[dk % ls.length], typ = PF.MOTION ? PF.motionOf(L.id) : null, T = typ && PF.MOTION[typ];
    const qBox = h('article', { class: 'fn-card fn-q' }, h('span', { class: 'fn-k' }, '❓ سؤال اليوم'), h('div', { class: 'of-skel' }));
    const tBox = h('article', { class: 'fn-card fn-t' }, h('span', { class: 'fn-k' }, '📖 مصطلح اليوم'), h('div', { class: 'of-skel' }));
    const gBox = T ? h('a', { class: 'fn-card fn-g', href: '#/motion/' + L.id, style: '--tc:' + T.c }, h('span', { class: 'fn-k' }, '🎮 لعبة اليوم'), h('span', { class: 'fn-gic' }, T.ic), h('b', null, T.n + ': ' + L.title), h('small', null, 'مرحلتان على هدفي الدرس — فردي أو ٦ مجموعات'), h('i', null, 'العب الآن ←')) : null;
    const today = h('section', { class: 'fn-today' }, h('h2', { class: 'pf-sec' }, 'لوحة اليوم'), h('div', { class: 'fn-row' }, qBox, tBox, gBox));
    const feats = main.querySelector('.of-feats'); (feats || hero).after(today);
    /* سؤال اليوم */
    try {
      const B = await G().bank(L.id), pool = B.main.filter(q => q.d <= 2 && q.o.length >= 3), q = pool[dk % pool.length], done = PF.get('qday', {});
      const opts = PF.seeded(q.o.slice(0, 3).map((t, k) => ({ t, ok: !k })), dk);
      const fb = h('p', { class: 'fn-fb', hidden: true });
      rc(qBox, h('span', { class: 'fn-k' }, '❓ سؤال اليوم'), h('small', { class: 'fn-l' }, 'من درس: ' + L.title), h('b', { class: 'fn-qq' }, q.q),
        h('div', { class: 'fn-opts' }, opts.map(o => h('button', { type: 'button', onclick: e => {
          if (qBox.dataset.done) return; qBox.dataset.done = 1; const b = e.currentTarget;
          qBox.querySelectorAll('.fn-opts button').forEach((x, k) => { if (opts[k].ok) x.classList.add('ok'); });
          if (o.ok) { b.classList.add('ok'); S.confetti && S.confetti(90); G() && G().sfx.ok(); if (done.d !== dk) { PF.addXP(20); done.d = dk; PF.set('qday', done); } fb.textContent = '🎉 أحسنت! +٢٠ نقطة. ' + (q.why || ''); }
          else { b.classList.add('bad'); G() && G().sfx.bad(); fb.textContent = 'الصحيح: ' + q.o[0] + '. ' + (q.why || ''); }
          fb.hidden = false; S.arabize(qBox);
        } }, o.t))), fb);
      S.arabize(qBox);
    } catch (e) { rc(qBox, h('span', { class: 'fn-k' }, '❓ سؤال اليوم'), PF.btn('افتح تحدي اليوم', '#/play/daily/all', 'pri')); }
    /* مصطلح اليوم */
    try {
      const all = await PF.allLessons(), defs = []; all.forEach(Ls => ((Ls.visualSummary || {}).defs || []).forEach(d => defs.push({ t: d.t, d: d.d, id: Ls.meta.id })));
      const d = defs[(dk * 7) % defs.length];
      rc(tBox, h('span', { class: 'fn-k' }, '📖 مصطلح اليوم'), h('b', { class: 'fn-term' }, d.t), h('p', null, d.d), h('div', { class: 'pf-acts' }, PF.btn('القاموس المصوّر', '#/glossary/' + encodeURIComponent(d.t), 'sm'), PF.btn('الدرس', '#/' + d.id + '/summary', 'sm')));
      S.arabize(tBox);
    } catch (e) { tBox.remove(); }
    /* عوالم المنهج */
    const w = G() && G().who(), mine = w ? G().atts().filter(a => a.sec === w.sec && a.i === w.i) : [];
    const best = {}; mine.forEach(a => best[a.L] = Math.max(best[a.L] || 0, a.score));
    const worlds = h('section', { class: 'fn-worlds' }, h('h2', { class: 'pf-sec' }, 'عوالم المنهج'),
      h('div', { class: 'fn-wrow' }, PF.CUR().units.filter(u => ls.some(l => l.unit === u.id)).map(u => {
        const ul = ls.filter(l => l.unit === u.id), m = ul.filter(l => (best[l.id] || 0) >= 80).length, p = Math.round(m / ul.length * 100);
        return h('a', { class: 'fn-world', href: '#/unit/' + u.id, style: '--uc:' + u.color }, h('span', { class: 'fn-wic' }, unitIc[u.id] || '🔬'), h('span', { class: 'fn-wn' }, 'الوحدة ' + toAr(u.num)), h('b', null, u.title),
          h('span', { class: 'fn-ring', style: '--p:' + p }, h('em', null, toAr(p) + '٪')), h('small', null, w ? 'أتقنت ' + toAr(m) + ' من ' + toAr(ul.length) + ' دروس' : toAr(ul.length) + ' دروس'));
      })));
    today.after(worlds);
    tilt(main);
  }
  /* إمالة ثلاثية الأبعاد خفيفة للبطاقات */
  const tilt = root => { if (PF.reduced() || matchMedia('(pointer:coarse)').matches) return; root.querySelectorAll('.of-feat, .fn-world, .fn-g, .of-qt, .gm-lt, .of-entry').forEach(el => { el.classList.add('fn-tilt'); el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; el.style.transform = `perspective(700px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-3px)`; el.style.setProperty('--mx', (x + .5) * 100 + '%'); el.style.setProperty('--my', (y + .5) * 100 + '%'); }); el.addEventListener('pointerleave', () => { el.style.transform = ''; }); }); };

  /* ربط بالمسارات */
  const wrap = (name, fn) => { const o = PF.routes[name]; if (!o) return; PF.routes[name] = (...a) => { const r = o(...a); Promise.resolve(r).then(() => setTimeout(() => { try { fn(...a); } catch (e) { console.error(e); } }, 40)); return r; }; };
  wrap('home', enhanceHome);
  wrap('teacher', () => { const c = D.querySelector('.of-tcenter'); if (c && !D.querySelector('.fn-tapp')) { c.before(h('section', { class: 'fn-tapp pf-card' }, h('div', null, h('b', null, '💻 المنصة تطبيقاً على حاسوبك'), h('p', null, 'تفتح بنافذة مستقلة وأيقونة خاصة، وتتحدّث تلقائياً مع كل تحديث.')), h('div', { class: 'pf-acts' }, PF.installBtn('pri'), h('button', { type: 'button', class: 'pf-btn', onclick: () => whatsNew(true) }, '✨ سجل التحديثات')))); paintInstall(); } });
  W.addEventListener('hashchange', () => setTimeout(paintInstall, 200));
  setTimeout(() => { appInit(); whatsNew(false); }, 900);
})();
