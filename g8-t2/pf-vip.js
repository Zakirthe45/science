/* =====================================================
   pf-vip.js — قسم «إصدار الزيارات (المعيار الذهبي)»
   نسخة ثانية مستقلة تمامًا من الدرس نفسه، مصممة لحصص الزيارات الإشرافية:
   عرض HTML5 بملف واحد يعمل دون إنترنت + PowerPoint + أوراق العمل + خطة الدرس + بطاقة الزائر
   الملفات في vip/<الدرس>/ ولا تشارك أي CSS/JS مع بقية الموقع.
   المسار: #/vip  (و #/vip/L01 لفتح العرض مباشرة)
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF, S = W.SCI;
  if (!PF || !S) return;
  const h = (...a) => S.h(...a), rc = (...a) => S.rc(...a), toAr = x => S.toAr(x);
  const LESSONS = [
    { id: 'L02', title: 'الموجات', part: 'الجزء الثاني (ص١٨–٢٠)', world: 'مهمة المنارة', tag: 'جديد — المستوى السينمائي', key: 'L02/',
      blurb: 'ليلة في ميناء بحريني: سفينة «السنبوك» تائهة في الضباب، وستة طواقم بأسماء السفن البحرينية التقليدية تنقذها بالعلم: سرعة الموجة، والمرايا، والضوء في الماء، والموج حول كاسر الأمواج.',
      phases: [['الانطلاق', 7, '#ffb547'], ['الهدف الأول', 12, '#b6ff5c'], ['الهدف الثاني', 19, '#4fe3ff'], ['الختامي التمايزي', 7, '#ff7ad9']],
      cats: [['التفكير والمناقشة', 4, '#6366f1'], ['الاستقصاء والتجريب', 5, '#059669'], ['التعلم التعاوني', 4, '#ea580c'], ['تنظيم المفاهيم', 5, '#7c3aed'], ['الألعاب', 4, '#db2777'], ['التقويم من أجل التعلم', 7, '#0891b2'], ['المشاريع والواقع (STEM)', 4, '#b45309']],
      shots: [['cover', 'غلاف سينمائي: منارة وبحر ليلي حيّ'], ['sos', 'نداء استغاثة في الضباب'], ['speed', 'مختبر سرعة الموجة: ع = λ × د'], ['solve', 'مسألة الرعد بأربع خطوات'], ['match', 'لوحة الرموز تضيء المنارة'], ['mirror', 'مختبر المرآة: قانونا الانعكاس'], ['refract', 'ليزر يدخل الماء: الانكسار'], ['diffract', 'حوض أمواج حقيقي: الحيود'], ['harbor', 'ميناء الظواهر'], ['winner', 'وصلت السفينة: التتويج']],
      pptx: '٢٤ شريحة رئيسية + ٢٦ شريحة مساعدة مخفية (تغذية راجعة، حلول، نرد، نقاط)، وملاحظات المعلم كاملة.' },
    { id: 'L01', title: 'الموجات', part: 'الجزء الأول (ص١٤–١٧)', world: 'مرصد الإشارات البحريني', tag: 'الإصدار الأول', key: '',
      blurb: 'شاشة إشارات حيّة وستّ محطات رصد باسم مدن البحرين: حوض جسيمات يُفرَّغ من الهواء، ومساطر قياس λ والسعة، وعيادة الإشارات.',
      phases: [['الانطلاق', 7, '#ffb020'], ['الهدف الأول', 12, '#39ff9f'], ['الهدف الثاني', 19, '#3dd6ff'], ['الختامي التمايزي', 7, '#ff7ad9']],
      cats: [['التفكير والمناقشة', 6, '#6366f1'], ['الاستقصاء والتجريب', 5, '#059669'], ['التعلم التعاوني', 5, '#ea580c'], ['تنظيم المفاهيم', 4, '#7c3aed'], ['الألعاب', 4, '#db2777'], ['التقويم من أجل التعلم', 5, '#0891b2'], ['المشاريع والواقع (STEM)', 4, '#b45309']],
      shots: [['cover', 'الغلاف: مرصد الإشارات'], ['signal', 'إشارة غامضة + تحدّي STEM'], ['tank', 'حوض الجسيمات الحي'], ['gate', 'بوابة العزل (سحب وإفلات)'], ['shapes', 'مستعرضة أم طولية؟'], ['scope', 'شاشة القياس بالمساطر'], ['clinic', 'عيادة الإشارات'], ['winner', 'تتويج محطة الرصد']],
      pptx: '٢٤ شريحة رئيسية + ٢٧ شريحة مساعدة مخفية (تغذية راجعة، نرد، حلول)، وملاحظات المعلم كاملة.' }
  ];
  const filesOf = L => { const B = 'vip/' + L.id + '/', nm = 'الموجات (' + L.part.split(' ')[0] + ' ' + L.part.split(' ')[1] + ')';
    return [
      { k: 'html', icon: '🛰️', t: 'العرض التفاعلي HTML5', d: 'ملف واحد يعمل دون إنترنت على أي حاسوب أو شاشة تفاعلية (١٩٢٠×١٠٨٠).', f: nm + ' - إصدار الزيارات.html', src: B + 'lesson.html' },
      { k: 'pptx', icon: '📽️', t: 'عرض PowerPoint', d: L.pptx, f: nm + ' - إصدار الزيارات.pptx', js: B + 'dl-pptx.js', key: L.key + 'lesson.pptx', mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' },
      { k: 'ws', icon: '🖨️', t: 'أوراق العمل (PDF)', d: 'ملفات الخبراء الستة، تقييم الهدفين، تحدّي النجوم، بطاقات الخروج، ومفتاح الإجابات — آمنة للطباعة بالأبيض والأسود.', f: nm + ' - أوراق العمل.pdf', src: B + 'worksheets.pdf' },
      { k: 'docx', icon: '📝', t: 'خطة الدرس (Word)', d: 'على نموذج تحضير الدرس المعتمد نفسه، بزمن ٧ + ١٢ + ١٩ + ٧ دقيقة.', f: nm + ' - خطة الدرس (إصدار الزيارات).docx', js: B + 'dl-docx.js', key: L.key + 'lesson_plan.docx', mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
      { k: 'brief', icon: '🪪', t: 'بطاقة الزائر (PDF)', d: 'صفحة واحدة يقرأ منها الزائر الأهداف ومسار الحصة والاستراتيجيات قبل الدخول.', f: nm + ' - بطاقة الزائر.pdf', src: B + 'visitor_brief.pdf' },
      { k: 'json', icon: '🧬', t: 'بيانات الدرس (JSON)', d: 'المصدر الواحد الذي بُنيت منه كل الملفات — للتعديل وإعادة التوليد.', f: L.id + '_lesson_data.json', src: B + 'lesson_data.json' }]; };
  const loadScript = src => new Promise((ok, no) => { const s = D.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; D.head.append(s); });
  async function download(F, btn) {
    const old = btn.textContent; btn.disabled = true; btn.textContent = '⏳ جارٍ التجهيز…';
    try {
      let blob;
      if (F.js) { if (!(W.VIP_DL && W.VIP_DL[F.key])) await loadScript(F.js); const b = atob(W.VIP_DL[F.key]); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); blob = new Blob([u], { type: F.mime }); }
      else blob = await (await fetch(F.src)).blob();
      await PF.saveFile(F.f, blob);
    } catch (e) { S.toast && S.toast('⚠️ تعذّر تجهيز الملف، أعد المحاولة.'); }
    btn.disabled = false; btn.textContent = old;
  }
  function present(L) {
    const B = 'vip/' + L.id + '/';
    const ov = h('div', { class: 'vip-ov', role: 'dialog', 'aria-label': 'عرض إصدار الزيارات' });
    const fr = h('iframe', { src: B + 'lesson.html', title: L.title + ' — ' + L.world, allow: 'fullscreen; autoplay', allowfullscreen: 'true' });
    const close = () => { ov.remove(); D.documentElement.classList.remove('vip-lock'); D.removeEventListener('keydown', esc, true); };
    const esc = e => { if (e.key === 'Escape' && !D.fullscreenElement) close(); };
    ov.append(h('div', { class: 'vip-ovbar' }, h('b', null, '🛰️ ' + L.world + ' — ' + L.title + ' ' + L.part), h('span', null, 'اضغط داخل العرض ثم استخدم الأسهم و M T D S N A'),
      h('button', { type: 'button', onclick: () => { try { (fr.requestFullscreen ? fr : ov).requestFullscreen(); } catch (e) { } } }, '⛶ ملء الشاشة'),
      h('a', { href: B + 'lesson.html', target: '_blank', rel: 'noopener' }, '↗ صفحة مستقلة'),
      h('button', { type: 'button', class: 'x', onclick: close, 'aria-label': 'إغلاق' }, '✕')), fr);
    D.body.append(ov); D.documentElement.classList.add('vip-lock'); D.addEventListener('keydown', esc, true); setTimeout(() => fr.focus(), 400);
  }
  const lessonSection = L => { const B = 'vip/' + L.id + '/', tot = L.phases.reduce((a, p) => a + p[1], 0), stot = L.cats.reduce((a, c) => a + c[1], 0);
    const files = h('div', { class: 'vip-files' }, filesOf(L).map(F => { const b = h('button', { type: 'button', class: 'pf-btn ' + (F.k === 'pptx' ? 'pri' : '') }, '⬇ تنزيل'); b.onclick = () => download(F, b); return h('article', { class: 'vip-file' }, h('span', { class: 'vi' }, F.icon), h('div', null, h('b', null, F.t), h('p', null, F.d)), b); }));
    return h('section', { class: 'vip-lesson', id: 'vip-' + L.id },
      h('div', { class: 'vip-hero' }, h('div', { class: 'vip-ht' }, h('span', { class: 'vip-kick' }, L.tag), h('h1', null, L.title + ' — ' + L.part.split(' (')[0]), h('h3', { class: 'vip-world' }, '«' + L.world + '» ' + L.part.slice(L.part.indexOf('('))), h('p', null, L.blurb),
        h('div', { class: 'pf-acts' }, PF.act('▶ ابدأ العرض', () => present(L), 'pri big'), W.WOW ? PF.act('🎬 شاشة الاستقبال', () => { const r = D.documentElement; if (!D.fullscreenElement && r.requestFullscreen) r.requestFullscreen().catch(() => {}); W.WOW.preshow({ host: D.body, code: '٦‑١', kicker: 'الوحدة ٦ — الموجات والصوت والضوء', img: 'img/ch6/' + (L.id === 'L02' ? 'diffraction-water.jpg' : 'bird-ripples.jpg'), color: L.id === 'L02' ? '#4fe3ff' : '#22d3ee', kind: 'ripple', q: 'ماذا ترى في هذه الصورة المقرّبة؟ خمّن بصمت… وستكتشف الإجابة في مهمة اليوم.', onStart: () => present(L) }); }, '') : null, h('a', { class: 'pf-btn', href: B + 'lesson.html', target: '_blank', rel: 'noopener' }, '↗ صفحة مستقلة'))),
        h('figure', { class: 'vip-hcov', onclick: () => present(L) }, h('img', { src: B + 'shot-cover.jpg', alt: 'غلاف ' + L.world }), h('span', null, '▶'))),
      h('div', { class: 'vip-card' }, h('div', { class: 'vip-tl' }, L.phases.map(p => h('div', { style: 'flex:' + p[1] + ';--c:' + p[2] }, h('b', null, p[0]), toAr(p[1]) + ' د'))),
        h('p', { class: 'vip-sum' }, 'المجموع ', h('b', null, toAr(tot) + ' دقيقة'), ' | ', h('b', null, toAr(stot) + ' استراتيجية تعلم نشط'), ' في ٧ فئات | ٦ مجموعات'),
        h('div', { class: 'vip-cats' }, L.cats.map(c => h('span', { style: '--c:' + c[2] }, c[0], h('b', null, toAr(c[1])))))),
      h('div', { class: 'vip-card' }, h('h2', null, 'لقطات من العرض'), h('div', { class: 'vip-shots' }, L.shots.map(([k, t]) => h('figure', null, h('img', { src: B + 'shot-' + k + '.jpg', alt: t, loading: 'lazy' }), h('figcaption', null, t))))),
      h('div', { class: 'vip-card' }, h('h2', null, 'حزمة الحصة (تنزيل)'), files)); };
  PF.routes.vip = async ([id]) => {
    const nav = h('div', { class: 'vip-tabs' }, LESSONS.map(L => h('a', { href: '#vip-' + L.id, onclick: e => { e.preventDefault(); D.getElementById('vip-' + L.id).scrollIntoView({ behavior: 'smooth' }); } }, h('b', null, L.title + ' — ' + L.part.split(' (')[0]), h('small', null, L.world))));
    const cmp = [['الفكرة الجامعة', 'شرائح شرح وأنشطة ضمن محرك الدروس العام', 'عالم قصصي واحد لكل درس («مرصد الإشارات»، «مهمة المنارة») ومجموعات بهوية بحرينية'],
      ['الزمن', 'مرن حسب المعلم', 'مضبوط بالدقيقة: ٧ + ١٢ + ١٩ + ٧ = ٤٥، مع شرائح احتياطية بزمن صفر'],
      ['المحاكاة', 'رسوم ومحاكاة عامة للدرس', 'مختبرات حيّة يتحكم فيها الطالب: حوض أمواج بمعادلة الموجة، ليزر ومرآة، ليزر يدخل الماء، منزلقات السرعة'],
      ['التقييم', 'أسئلة ومسابقات داخل الدرس', 'معايرة ← تقييم أقران للهدف الأول ← تقييم ذاتي من ١٠ للهدف الثاني ← نجوم ثلاثية ← بطاقة خروج'],
      ['أدوات المعلم', 'أدوات المنصة العامة', 'شريط واحد: خريطة، مؤقت، نرد ثلاثي الأبعاد بلا تكرار، نقاط وبطاقات قوى، قلم وليزر، كشف إجابات، تعتيم، عرض مقدّم'],
      ['ملاحظات المعلم', 'ملاحظات مختصرة', 'لكل شريحة: ماذا أقول (باللهجة البحرينية) وماذا أفعل وإشارة الانتقال وسلّم أسئلة سابرة والخطأ الشائع وصفحة الكتاب'],
      ['الحزمة', 'ملفات الموقع', 'HTML + PowerPoint + أوراق عمل + خطة Word + بطاقة زائر — كلها من مصدر بيانات واحد']];
    const page = h('div', { class: 'vip' },
      h('section', { class: 'vip-intro' }, h('span', { class: 'vip-kick' }, 'المعيار الذهبي للزيارات'), h('h1', null, 'إصدار الزيارات'), h('p', null, 'نسخة ثانية مختلفة كليًا من دروس المنهج، صُممت لتُعرض أمام الزوّار: عالم قصصي لكل درس، زمن مضبوط بالدقيقة، مختبرات حيّة، تقييم مستمر، وحزمة ملفات كاملة.'), nav),
      ...LESSONS.map(lessonSection),
      h('section', { class: 'vip-card' }, h('h2', null, 'ما الذي يختلف عن درس المنصة؟'), h('div', { class: 'vip-tw' }, h('table', { class: 'vip-cmp' }, h('tr', null, h('th', null, 'الجانب'), h('th', null, 'درس المنصة الحالي'), h('th', null, 'إصدار الزيارات')), cmp.map(r => h('tr', null, h('th', null, r[0]), h('td', null, r[1]), h('td', null, r[2])))))),
      h('section', { class: 'vip-card' }, h('h2', null, 'قبل الزيارة بخمس دقائق'), h('ol', { class: 'vip-chk' }, ['افتح العرض واضغط زر «بدء شعبة جديدة» لتصفير النقاط والنرد.', 'اكتب التاريخ والشعبة في الغلاف والخطة (الخانات [أدخل التاريخ] و[أدخل الشعبة]).', 'اطبع ملفات الخبراء الستة، وورقتي تقييم الهدفين، وتحدّي النجوم، وبطاقات الخروج.', 'سلّم الزائر «بطاقة الزائر» عند الباب.', 'جرّب الصوت، وافتح «عرض المقدّم» في نافذة ثانية إن كانت لديك شاشتان.', 'احتفظ بنسخة PowerPoint على الحاسوب احتياطًا.'].map(t => h('li', null, t)))));
    PF.page('إصدار الزيارات — المعيار الذهبي', page);
    const L = LESSONS.find(x => x.id === id); if (L) setTimeout(() => { D.getElementById('vip-' + L.id).scrollIntoView(); present(L); }, 250);
  };
  /* شريط تعريفي في الرئيسية */
  const oh = PF.routes.home;
  if (oh) PF.routes.home = async (...a) => { const r = await oh(...a); try { const main = D.getElementById('pf-main'); if (main && !main.querySelector('.vip-home') && main.firstElementChild) main.firstElementChild.after(h('a', { class: 'vip-home', href: '#/vip' }, h('span', { class: 'vip-kick' }, 'جديد'), h('b', null, '🛰️ إصدار الزيارات — المعيار الذهبي'), h('span', null, 'جديد: «مهمة المنارة» — الموجات (الجزء الثاني) بمستوى سينمائي، بعد «مرصد الإشارات» للجزء الأول'), h('em', null, 'افتح القسم ←'))); } catch (e) { } return r; };
})();
