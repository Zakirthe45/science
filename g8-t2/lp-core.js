/* =====================================================
   lp-core.js — نواة «خطط الدروس»
   ١) LP.gen(L, info, unit, cur): يبني خطة الدرس الافتراضية من محتوى الدرس نفسه (الشرائح، الاستراتيجيات، التقييمات)
   ٢) LP.docXml(plan, skeleton, rowProto): يملأ قالب Word المعتمد (نموذج تحضير درس) بالخطة
   ٣) LP.unzip / LP.zip: فك وتغليف ملفات docx داخل المتصفح (DecompressionStream / CompressionStream)
   يعمل في المتصفح وفي Node (لتوليد ملفات Word الجاهزة على الخادم)
   ===================================================== */
(function (root) {
  'use strict';
  const LP = {};
  /* ---------- قوائم القالب (بالترتيب نفسه في نموذج الوزارة) ---------- */
  LP.VALUES = ['المواطنة', 'النظافة', 'تحمل المسؤولية', 'التعاون', 'الاتقان والابداع'];
  LP.SKILLS = ['التفكير الناقد وحل المشكلات', 'التعاون والتواصل', 'الابداع والابتكار', 'المعرفة المعلوماتية', 'المعرفة الرقمية', 'الوعي العالمي والثقافي', 'القدرة على التكيف والمرونة', 'الذكاء العاطفي'];
  LP.SDG = ['الطاقة النظيفة', 'السلام والعدل', 'القضاء على الفقر', 'الصحة الجيدة والرفاه', 'التعليم الجيد', 'المساواة بين الجنسين', 'المياه النظيفة والنظافة الصحية', 'العمل اللائق ونمو الاقتصاد الصناعة والابتكار', 'المحافظة على المناخ والبيئة البرية والبحرية'];
  LP.TOOLS = ['Laptop', 'Microsoft teams app (حال توفرت الإمكانات)', 'عرض بوربوينت', 'عرض تفاعلي HTML5 (مؤقت – نرد – لوحة نقاط)', 'أفلام فيديو كلما أمكن', 'صور ثابتة', 'Microsoft form', 'Quizizz', 'أدوات التجريب العملي', 'لعبة الكترونية'];
  LP.STRAT = ['التفكير الإبداعي', 'حل المشكلات', 'العصف الذهني', 'التفكير الاستدلالي', 'التفكير الاستقصائي', 'التعلم الجماعي', 'الاقران', 'لعب الأدوار', 'العرض', 'المناقشة'];
  LP.ASSESS = ['الأسئلة الصفية الشفهية', 'الكتابية (فردي – جماعي)', 'استراتيجية التفكير', 'استراتيجية المسابقات', 'استراتيجية التلخيص', 'التغذية الراجعة', 'تقويم ذاتي', 'تقويم الاقران'];
  LP.REFLECT = ['تم الدرس بنجاح', 'تأجل لظروف', 'يتمم في المرة القادمة', 'يحتاج إلى أنشطة متمايزة أخرى', 'يعاد بسبب'];

  /* ---------- بيانات تربوية لكل درس (القيم، المهارات، التنمية المستدامة، الكفايات) ---------- */
  const UNIT_COMP = {
    U6: 'تطبيق المكتسبات المفاهيمية والمهارية في تعرّف الموجات وخصائصها وسلوكها، وتطبيقاتها في الصوت والضوء.',
    U7: 'تطبيق المكتسبات المفاهيمية والمهارية في تعرّف تركيب أجهزة الدعامة والحركة والاستجابة في جسم الإنسان ووظائفها وطرق المحافظة عليها.',
    U8: 'تطبيق المكتسبات المفاهيمية والمهارية في تعرّف أجهزة التنظيم والتكاثر في جسم الإنسان ومراحل نموّه وطرق المحافظة على صحته.',
    U9: 'تطبيق المكتسبات المفاهيمية والمهارية في تعرّف الغلاف الجوي والطقس، ومصادر تلوث الهواء والماء والتربة وسبل الحد منها.',
    U10: 'تطبيق المكتسبات المفاهيمية والمهارية في وصف حركة الأجسام وتمثيلها بيانياً، وحساب السرعة والتسارع.'
  };
  const SUB = 'اكتساب قدر مناسب من المعارف العلمية حول ';
  const META = {
    L01: { sub: 'نشوء الموجات ونقلها للطاقة دون المادة، وأنواعها (المستعرضة والطولية، الميكانيكية والكهرومغناطيسية)، وخصائصها (الطول الموجي، الزمن الدوري، التردد، السعة).', v: [2, 3, 4], s: [0, 1, 2, 4], g: [4, 7] },
    L02: { sub: 'حساب سرعة الموجة باستخدام العلاقة ع = λ × د، وسلوك الموجات: الانعكاس وقانونيه، والانكسار، والحيود.', v: [2, 3, 4], s: [0, 1, 3, 4], g: [4, 7] },
    L03: { sub: 'خصائص موجات الصوت وسرعتها في الأوساط المختلفة، والتمييز بين شدة الصوت ودرجته، والصدى وتطبيقاته، وتركيب الأذن ودور أجزائها في السمع.', v: [2, 3, 4], s: [0, 1, 2, 4], g: [3, 4] },
    L04: { sub: 'خصائص الضوء والطيف الكهرومغناطيسي واستخدامات موجاته، وتركيب العين ودور أجزائها في الرؤية وتمييز الألوان.', v: [2, 3, 4], s: [0, 1, 2, 4], g: [3, 4] },
    L05: { sub: 'طبقات الجلد الثلاث وتركيبها، ووظائف الجلد، وتفسير حدوث الكدمات وتغيّر لونها.', v: [1, 2, 3], s: [0, 1, 2, 4], g: [3, 4] },
    L06: { sub: 'أنواع العضلات الثلاثة والمقارنة بينها، وآلية عمل العضلات الهيكلية في أزواج وكروافع لتحريك أجزاء الجسم.', v: [2, 3, 4], s: [0, 1, 2, 4], g: [3, 4] },
    L07: { sub: 'وظائف الجهاز الهيكلي وتركيب العظم، وأنواع المفاصل الثابتة والمتحركة، ودور الغضروف والأربطة.', v: [2, 3, 4], s: [0, 1, 2, 4], g: [3, 4] },
    L08: { sub: 'وظائف الجهاز العصبي وتركيب الخلية العصبية وأنواعها، والمقارنة بين الجهازين المركزي والطرفي، ورد الفعل المنعكس.', v: [2, 3, 4], s: [0, 1, 2, 4], g: [3, 4] },
    L09: { sub: 'عمل الهرمونات ووظائف الغدد الصماء، والمقارنة بين جهاز الغدد الصماء والجهاز العصبي، ونظام التغذية الراجعة السلبي.', v: [2, 3, 4], s: [0, 1, 3, 4], g: [3, 4] },
    L10: { sub: 'أجزاء الجهازين التناسليين الذكري والأنثوي ووظائفها، وأطوار دورة الحيض ودور الهرمونات في تنظيمها، بأسلوب علمي محترم.', v: [1, 2, 3], s: [0, 1, 4, 7], g: [3, 4] },
    L11: { sub: 'الإخصاب، والتوائم المتماثلة وغير المتماثلة، ومراحل النمو الجنيني، وعملية الولادة.', v: [2, 3, 4], s: [0, 1, 4, 7], g: [3, 4] },
    L12: { sub: 'خصائص مراحل حياة الإنسان بعد الولادة (الطفولة المبكرة، الطفولة، المراهقة، الشباب، الشيخوخة)، والعادات الصحية التي تحافظ على الجسم.', v: [1, 2, 3], s: [0, 1, 4, 7], g: [3, 4] },
    L13: { sub: 'وزن الهواء وضغطه، ومكوّنات الغلاف الجوي، وطبقاته وخصائص كل منها.', v: [0, 2, 3], s: [0, 1, 2, 4], g: [4, 8] },
    L14: { sub: 'عوامل الطقس وحساب الرطوبة النسبية، وتشكّل الغيوم وأنواع الهطل، ودور الطاقة في دورة الماء.', v: [2, 3, 4], s: [0, 1, 3, 4], g: [4, 6, 8] },
    L15: { sub: 'مصادر تلوث الهواء والضباب الدخاني والتلوث داخل المباني، وظاهرة الاحتباس الحراري، وأهمية طبقة الأوزون وأسباب استنزافها.', v: [0, 1, 2], s: [0, 1, 2, 5], g: [0, 3, 8] },
    L16: { sub: 'أسباب تلوث المياه السطحية والجوفية ومياه البحار، ومصادر تلوث التربة بالنفايات الصلبة والخطرة، وطرق الحد منها.', v: [0, 1, 2], s: [0, 1, 2, 5], g: [6, 8] },
    L17: { sub: 'المسافة والإزاحة والنقطة المرجعية، ومفهوم السرعة وحسابها بالعلاقة ع = ف ÷ ز.', v: [2, 3, 4], s: [0, 1, 3, 4], g: [4] },
    L18: { sub: 'السرعة المتوسطة واللحظية والثابتة، والسرعة المتجهة، وتمثيل الحركة بمنحنى المسافة–الزمن وتفسيره.', v: [2, 3, 4], s: [0, 1, 3, 4], g: [4] },
    L19: { sub: 'مفهوم التسارع والمقارنة بينه وبين السرعة والسرعة المتجهة، وأثره في حالات التسريع والتباطؤ وتغيّر الاتجاه.', v: [2, 3, 4], s: [0, 1, 2, 4], g: [4] },
    L20: { sub: 'حساب التسارع لجسم يتحرك في خط مستقيم، والتمييز بين التسارع الموجب والسالب، ووصف الحركة من منحنى السرعة–الزمن.', v: [0, 2, 3], s: [0, 1, 3, 4], g: [3, 4] }
  };
  LP.META = META;

  /* ---------- أدوات نصية ---------- */
  const strip = s => String(s == null ? '' : s).replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/[{}]/g, '').replace(/\s+/g, ' ').trim();
  const dot = s => { s = strip(s); return s && !/[.؟!:…]$/.test(s) ? s + '.' : s; };
  const NOUN = { q: ['سؤال واحد', 'سؤالين', 'أسئلة'], st: ['عبارة واحدة', 'عبارتين', 'عبارات'], pr: ['زوج واحد', 'زوجين', 'أزواج'], cn: ['مفهوم واحد', 'مفهومين', 'مفاهيم'], cd: ['بطاقة واحدة', 'بطاقتين', 'بطاقات'], sn: ['جملة واحدة', 'جملتين', 'جمل'], lk: ['قفل واحد', 'قفلين', 'أقفال'], lb: ['ملصق واحد', 'ملصقين', 'ملصقات'], gr: ['مجموعة واحدة', 'مجموعتين', 'مجموعات'], op: ['عملية واحدة', 'عمليتين', 'عمليات حسابية'] };
  const cnt = (n, k) => { const w = NOUN[k]; n = +n || 0; return n === 1 ? w[0] : n === 2 ? w[1] : n + ' ' + w[2]; };
  const mins = m => m === 1 ? 'دقيقة واحدة' : m === 2 ? 'دقيقتين' : m + ' دقائق';
  const list = a => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join('، ') + ' و' + a[a.length - 1];
  const pagesOf = s => { const m = strip((s.notes || {}).pages || s.cap || '').match(/ص\s*[٠-٩0-9–\-]+/); return m ? m[0].replace(/\s+/, '') : ''; };
  const probeOf = s => { const n = s.notes || {}; const p = Array.isArray(n.probe) ? n.probe[0] : n.probe; return p ? '، ويطرح سؤالاً سابراً: «' + strip(p) + '»' + (n.expect && strip(n.expect).length < 120 ? ' (' + strip(n.expect).replace(/\.$/, '') + ')' : '') : ''; };
  const T = s => strip(s.title);
  const nQ = s => (s.qs || s.items || s.pairs || s.patients || s.locks || s.targets || s.zones || s.boxes || []).length;

  const GAME = {
    wheel: s => 'تدير المجموعات عجلة الأسئلة وتجيب عن ' + cnt(nQ(s), 'q'),
    millionaire: s => 'تتنافس المجموعات في ' + cnt(nQ(s), 'q') + ' متدرجة الصعوبة مع وسائل مساعدة',
    rockets: s => 'تُطلق كل مجموعة صاروخها مع كل إجابة صحيحة عن ' + cnt(nQ(s), 'q'),
    basket: s => 'ترمي المجموعات الكرة في سلة الإجابة الصحيحة عن ' + cnt(nQ(s), 'q'),
    balloons: () => 'تفرقع المجموعات البالونات التي تحمل عبارات صحيحة، ويناقش المعلم العبارات الخاطئة',
    tfrush: s => 'يحكم الطلبة على ' + cnt(nQ(s) || 6, 'st') + ' بصح أو خطأ خلال دقيقة',
    memory: s => 'تطابق المجموعات ' + cnt(nQ(s), 'pr') + ' من البطاقات (المفهوم وما يقابله)',
    match: s => 'يصل الطلبة ' + cnt(nQ(s), 'cn') + ' بما يناسبها',
    sortcols: s => 'تصنّف المجموعات ' + cnt(nQ(s), 'cd') + ' في أعمدة: ' + list((s.cols || []).map(c => strip(c.h || c))),
    order: s => 'يرتّب الطلبة ' + cnt(nQ(s), 'cd') + ' ترتيباً صحيحاً' + (s.q ? ' (' + strip(s.q).replace(/[:：.]+$/, '') + ')' : ''),
    doctors: s => 'يعالج الطلبة الخلل العلمي في ' + cnt(nQ(s), 'sn') + '، وتفوز أول مجموعة تعالجها كلها' + (s.prize ? ' بـ«' + strip(s.prize).replace(/^لقب:\s*/, 'لقب ') + '»' : ''),
    boxes: () => 'تختار كل مجموعة صندوقاً وتجيب عن سؤاله، مع احتساب المفاجآت والنقاط',
    hotspot: s => 'يحدّد الطلبة على صورة الكتاب مواضع: ' + list((s.targets || []).map(t => strip(t.t))),
    escape: s => 'تفتح المجموعات ' + cnt(nQ(s), 'lk') + ' بالإجابات الصحيحة للخروج من الغرفة',
    clues: () => 'يكتشف الطلبة المفهوم المقصود من أدلة متدرجة، وكلما أجابوا مبكراً زادت النقاط',
    pickimg: s => nQ(s) ? 'يختار الطلبة الصورة المناسبة لكل سؤال (' + cnt(nQ(s), 'q') + ')' : 'يختار الطلبة الصورة المناسبة للسؤال: «' + strip(s.q) + '»',
    tagdrop: s => 'يثبّت الطلبة ' + cnt(nQ(s), 'lb') + ' على أجزاء الصورة الصحيحة',
    stars: () => 'يجيب الطلبة عن أسئلة متدرجة بثلاثة مستويات',
    story: s => 'يستمع الطلبة إلى الحكاية ويجيبون: «' + strip(s.q) + '»',
    quick: s => 'لغز بصري سريع: «' + strip(s.q) + '»',
    joints: s => 'يستكشف الطلبة المجسّمات ويقارنون بين ' + list((s.items || []).map(i => strip(i.h)))
  };
  /* جملة الإجراء لكل شريحة */
  function proc(s, L) {
    const t = T(s);
    switch (s.type) {
      case 'explain': return 'يعرض المعلم شريحة «' + t + '»' + (pagesOf(s) ? ' (الكتاب ' + pagesOf(s) + ')' : '') + ' ويوضّح: ' + list((s.points || []).map(p => strip(p.h))) + probeOf(s) + '.';
      case 'flips': return 'يطبّق استراتيجية «المعلم الصغير»: يختار طالباً يشرح لزملائه ' + list((s.cards || []).map(c => strip(c.h))) + ' من بطاقات الشاشة' + (s.ask ? '، ثم يطرح على زملائه سؤالاً: «' + strip(s.ask) + '»' : '') + '.';
      case 'anatomy': return 'يعرض المعلم الرسم التوضيحي «' + t + '»' + (pagesOf(s) ? ' (الكتاب ' + pagesOf(s) + ')' : '') + '، ويحدّد الطلبة عليه: ' + list((s.pins || []).map(p => strip(p.t))) + probeOf(s) + '.';
      case 'compare': return 'يقارن المعلم مع الطلبة في جدول «' + t + '» بين ' + list((s.cols || []).map(c => strip(c.h))) + probeOf(s) + '.';
      case 'sim': return 'ينفّذ الطلبة المحاكاة التفاعلية «' + t + '»' + (s.lead ? ': ' + strip(s.lead).replace(/[.،]+$/, '') : '') + ((s.tasks || [])[0] ? '، ويجيبون عن سؤال: «' + strip(s.tasks[0].q) + '»' : '') + '.';
      case 'expert': { const P = s.parts || []; return 'يطلق المعلم نشاط «فرق الخبراء» بالكتاب المفتوح: يقسّم الطلبة إلى ' + cnt(P.length, 'gr') + '، تدرس كل مجموعة جزءاً: ' + list(P.map(p => strip(p.h) + (p.page ? ' (ص' + String(p.page).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) + ')' : ''))) + '، وتكمل جمله من «بنك الكلمات» خلال ' + mins(Math.round((s.timer || 300) / 60)) + '، ويتابع المعلم عمل المجموعات ويوجّه دون إعطاء الإجابات مباشرة.'; }
      case 'verify': return 'يرمي المعلم النرد لاختيار «المبعوث» من كل مجموعة (الرؤوس المرقمة) ليعرض ما توصّلت إليه مجموعته، ثم يقلب بطاقة التحقق على الشاشة ويمنح النقاط.';
      case 'predictReveal': return 'يعود المعلم إلى تنبؤ البداية ويكشف الإجابة: ' + strip(s.explain).replace(/\.$/, '') + (s.life ? '، رابطاً ذلك بحياة الطالب: ' + strip(s.life).replace(/\.$/, '') : '') + '.';
      case 'scene': return 'يعرض المعلم مشهد «' + t + '» ويناقش الطلبة فيه' + probeOf(s) + '.';
      case 'goals': case 'cover': case 'assess': case 'closing': case 'winner': case 'exit321': return '';
      case 'quick': return 'يعرض المعلم لغزاً بصرياً «' + t + '»: «' + strip(s.q) + '»، ويجيب الطلبة على الألواح الصغيرة وتُمنح النقاط.';
      default: return GAME[s.type] ? 'ينفّذ لعبة «' + t + '»: ' + GAME[s.type](s) + '، وتُمنح النقاط للمجموعات.' : 'ينفّذ الطلبة نشاط «' + t + '».';
    }
  }
  function assessLines(a, ord) {
    if (!a) return [];
    let tf = 0, mc = 0, comp = 0, open = 0;
    (a.qs || []).forEach(q => { if (q.cols) tf += (q.rows || []).length || 1; else if (q.opts) mc++; else if (q.bank || q.items) comp++; else open++; });
    const parts = []; if (tf) parts.push('ضع ✓ أمام ' + cnt(tf, 'st')); if (mc) parts.push(cnt(mc, 'q') + ' اختيار من متعدد'); if (comp) parts.push('إكمال من بنك الكلمات'); if (open) parts.push('سؤال قصير');
    const m = a.minutes || Math.round(a.time || 2), marks = a.marks || 10;
    const out = ['يوزّع المعلم ورقة «تقييم الهدف ' + (ord === 1 ? 'الأول' : 'الثاني') + '» (' + parts.join(' + ') + ')، ويحدّد زمن الإجابة (' + mins(m) + ').'];
    out.push(a.mode === 'self' ? 'يعرض الإجابات الصحيحة ويطبّق التقويم الذاتي: يصحح كل طالب ورقته بالقلم الأحمر ويكتب درجته من ' + marks + '.' : 'يطبّق تقييم الأقران: يتبادل الطلبة الأوراق، ويعرض المعلم الإجابات الصحيحة على الشاشة، فيصحح كل طالب ورقة زميله ويكتب الدرجة من ' + marks + ' ويوقّع، مع تقديم التغذية الراجعة المناسبة.');
    return out;
  }

  /* ---------- توليد الخطة الافتراضية ---------- */
  LP.gen = (L, info, unit, cur) => {
    const id = L.meta.id, M = META[id] || { sub: '', v: [2, 3, 4], s: [0, 1, 4], g: [4] }, S = L.slides;
    const sec = k => S.filter(s => s.section === k), mt = k => Math.round(sec(k).reduce((a, s) => a + (+s.time || 0), 0));
    const names = [...new Set((L.strategies || []).map(s => strip(Array.isArray(s) ? s[2] : s.name).replace(/\s*\(.*\)$/, '')))];
    const has = re => names.some(n => re.test(n));
    const stratOn = [has(/إبداع|تصميم|ابتكار/), has(/مشكل|STEM|تحدّي/), has(/عصف|بالون/), has(/علّل|استنتاج|اكتشف الخطأ|عيادة|دكاترة|فكّر كعالم/), has(/استقص|تنبّأ|مختبر|محاكاة|تجرب/), has(/خبراء|تعاون|جيكسو|طاولة|مبعوث/), has(/أقران|المعلم الصغير|زاوج/), has(/أدوار/), true, has(/زاوج|ناقش|حوار|سابرة/)];
    const std = /عصف|خبراء|المعلم الصغير|أقران|لعب الأدوار|الشيفرة/;
    const other = names.filter(n => !std.test(n)).slice(0, 10);
    /* المقدمة */
    const intro = [], st = sec('start');
    const ci = st.find(s => s.type === 'cipher'), ba = st.find(s => s.type === 'balloons'), cv = st.find(s => s.type === 'cover'), pr = st.find(s => s.type === 'predict');
    if (ci) intro.push('يبدأ المعلم بنشاط استهلالي «فكّ الشيفرة» (ربط بمادة الرياضيات): يعرض على الشاشة مفتاح شيفرة (رقم ← حرف) و' + cnt((ci.ops || []).length, 'op') + ' بسيطة، ويطلب من كل طالب حلّها خلال 90 ثانية والبحث عن الناتج في المفتاح وكتابة الحرف المقابل، فتتكوّن كلمة «' + strip(ci.word) + '»' + (ci.bonus ? '، ثم يطرح سؤالاً إضافياً: «' + strip(ci.bonus.q) + '» (' + strip(ci.bonus.a).replace(/\.$/, '') + ')' : '') + '.');
    if (ba) intro.push('ثم ينشّط التعلم السابق بلعبة «فرقعة البالونات»: تفرقع المجموعات البالونات التي تحمل عبارات صحيحة عن الدرس السابق، ويناقش المعلم العبارات الخاطئة.');
    const p3 = ['بعد ذلك يعلن عنوان الدرس «' + strip(L.meta.title) + '»' + (cv ? ' مع شريحة افتتاحية «' + T(cv) + '»' : '') + '، ويعرض الهدفين وخريطة الحصة'];
    st.filter(s => !['cipher', 'balloons', 'cover', 'goals', 'predict'].includes(s.type)).forEach(s => { const x = proc(s, L); if (x) p3.push('ثم ' + x.replace(/^ي/, 'ي').replace(/\.$/, '')); });
    if (pr) p3.push('ويختم بسؤال تنبؤ (تنبّأ – لاحظ – فسّر): «' + strip(pr.q) + '» فيسجّل تنبؤات الطلبة دون كشف الإجابة');
    intro.push(p3.join('، ') + '.');
    /* الأهداف */
    const objs = ['g1', 'g2'].map((g, k) => {
      const sl = sec(g); const proc_ = sl.map(s => proc(s, L)).filter(Boolean);
      const a = sl.find(s => s.type === 'assess' && (s.qs || []).length);
      const ass = assessLines(a, k + 1); ass.push('تقويم تكويني مستمر أثناء النشاط: أسئلة شفهية سابرة، وتغذية راجعة فورية، ونقاط الألعاب على لوحة النقاط.');
      return { time: mt(g), text: (k + 1) + ') ' + dot((L.meta.objectives || [])[k] || ''), proc: proc_, ass };
    });
    /* الخاتمة */
    const en = sec('end'), stars = en.find(s => s.type === 'stars'), closing = [];
    if (stars) { const lv = stars.levels || []; closing.push('يوزّع المعلم ورقة «تحدّي النجوم» (ورقة واحدة بثلاثة مستويات): ' + lv.map((l, i) => 'المستوى ' + (i + 1) + ': ' + strip(l.q)).join(' – ')); closing.push('يبدأ جميع الطلبة بالمستوى الأول ثم يتقدمون حسب قدراتهم خلال ' + mins(Math.max(2, Math.round(stars.time || 3))) + '، ويتجول المعلم لدعم المتعثرين وتحدي المتميزين.'); closing.push('يكشف المعلم الإجابات مستوى مستوى، ويلوّن الطلبة نجومهم (المجموع 6 نجوم).'); }
    en.filter(s => GAME[s.type] && s.type !== 'stars').forEach(s => closing.push('مراجعة سريعة بلعبة «' + T(s) + '»: ' + GAME[s.type](s) + '.'));
    const ex = en.find(s => s.type === 'exit321'); if (ex) closing.push('بطاقة الخروج 3-2-1: ' + strip(ex.three).replace(/\.$/, '') + ' – ' + strip(ex.two).replace(/\.$/, '') + ' – ' + strip(ex.one).replace(/\.$/, '') + '.');
    if (en.some(s => s.type === 'winner')) closing.push('يعلن المعلم المجموعة الفائزة على لوحة النقاط ويكرّمها.');
    const hw = L.homeworks || {}, hwt = ['part1', 'part2'].map(k => hw[k] && strip(hw[k].title).replace(/^الواجب (الأول|الثاني):\s*/, '')).filter(Boolean);
    if (hwt.length) closing.push('الواجب المنزلي: يكلّف المعلم الطلبة بالواجبين المُلعّبين على المنصة (' + hwt.join(' – ') + ') عبر رمز QR، ويتابع النتائج لاحقاً.');
    return {
      v: 1, lesson: id, title: 'تحضير درس ' + strip(L.meta.title), teacher: strip(cur.teacher || '').replace(/^أ\.\s*/, ''), grade: 'الثاني الإعدادي', subject: 'العلوم', date: '', period: '',
      topic: strip(unit.title) + ' (' + strip(L.meta.title) + (info.part ? ' – ' + info.part : '') + ')',
      values: LP.VALUES.map((t, i) => ({ t, on: M.v.includes(i) })), skills: LP.SKILLS.map((t, i) => ({ t, on: M.s.includes(i) })), sdg: LP.SDG.map((t, i) => ({ t, on: M.g.includes(i) })),
      compMain: UNIT_COMP[info.unit] || '', compSub: M.sub ? SUB + M.sub : '',
      tools: LP.TOOLS.map((t, i) => ({ t, on: [0, 3, 5, 8, 9].includes(i) })), toolsOther: '',
      strat: LP.STRAT.map((t, i) => ({ t, on: !!stratOn[i] })), stratOther: other.join(' – '),
      assess: LP.ASSESS.map((t, i) => ({ t, on: [0, 1, 3, 5, 6, 7].includes(i) })), assessOther: 'بطاقة الخروج 3-2-1 – التقويم الختامي المتمايز (تحدّي النجوم)',
      introTime: mt('start'), intro, objs, closeTime: mt('end'), closeTitle: stars ? 'النشاط الختامي التمايزي «تحدّي النجوم»' : 'الخاتمة', closing, approval: false, notes: ''
    };
  };

  /* ======================= بناء document.xml ======================= */
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const RTL = '<w:rtl/><w:lang w:bidi="ar-BH"/>', MB = '<w:rFonts w:asciiTheme="majorBidi" w:hAnsiTheme="majorBidi" w:cstheme="majorBidi"/>';
  const rPr = o => '<w:rPr>' + (o.font || '') + (o.b ? '<w:b/><w:bCs/>' : '') + (o.color ? '<w:color w:val="' + o.color + '"/>' : '') + (o.sz ? '<w:sz w:val="' + o.sz + '"/><w:szCs w:val="' + o.sz + '"/>' : '') + (o.hl ? '<w:highlight w:val="yellow"/>' : '') + (o.u ? '<w:u w:val="single"/>' : '') + RTL + '</w:rPr>';
  const run = (t, o = {}) => '<w:r>' + rPr(o) + '<w:t xml:space="preserve">' + esc(t) + '</w:t></w:r>';
  const para = (runs, o = {}) => '<w:p><w:pPr>' + (o.sp ? '<w:spacing w:before="' + o.sp + '" w:after="' + o.sp + '"/>' : '') + (o.ind ? '<w:ind w:left="' + o.ind + '"/>' : '') + ((o.jc || 'center') === 'center' ? '<w:jc w:val="center"/>' : '') + '<w:rPr>' + RTL + '</w:rPr></w:pPr>' + (Array.isArray(runs) ? runs.join('') : runs) + '</w:p>';
  let sdtId = 7101;
  const box = (on) => '<w:sdt><w:sdtPr><w:rPr>' + RTL + '</w:rPr><w:id w:val="' + (sdtId++) + '"/><w14:checkbox><w14:checked w14:val="' + (on ? 1 : 0) + '"/><w14:checkedState w14:val="221A" w14:font="Calibri"/><w14:uncheckedState w14:val="2610" w14:font="MS Gothic"/></w14:checkbox></w:sdtPr><w:sdtContent><w:r><w:rPr><w:rFonts w:ascii="Segoe UI Symbol" w:hAnsi="Segoe UI Symbol" w:cs="Segoe UI Symbol"/>' + RTL + '</w:rPr><w:t>' + (on ? '√' : '☐') + '</w:t></w:r></w:sdtContent></w:sdt>';
  const checks = arr => para(arr.map((x, i) => box(x.on) + run(x.t, { b: x.on }) + (i < arr.length - 1 ? run(' – ') : '')));
  const hilite = (arr, other) => para(arr.map((x, i) => run(x.t, { hl: x.on }) + (i < arr.length - 1 || other ? run(' – ') : '')).concat(other ? [run('أخرى: ' + other, { hl: true })] : []));
  const numbered = (items, o = {}) => items.filter(x => strip(x)).map((x, i) => para([run((i + 1) + '. ', { b: true, sz: o.sz }), run(strip(x), { sz: o.sz, b: o.b })], { jc: 'both', sp: o.sp || 60 })).join('');
  const lines = (items, o = {}) => items.filter(x => strip(x)).map(x => para(run(strip(x), o), { jc: o.jc || 'center', sp: 60 })).join('') || para('');

  LP.docXml = (P, skel, proto) => {
    sdtId = 7101;
    const head = (t, o = {}) => para(run(t, Object.assign({ font: MB, sz: 32 }, o)));
    const C = {
      teacher: head(P.teacher), grade: head(P.grade), subject: head(P.subject), date: head(P.date), topic: head(P.topic, { sz: 28 }), period: head(P.period),
      values: checks(P.values), skills: checks(P.skills), sdg: checks(P.sdg),
      comp: para(run('الرئيسية: ' + strip(P.compMain), { b: true })) + para(run('الفرعية: ' + strip(P.compSub).replace(/^الفرعية:\s*/, ''), { b: true })),
      tools: hilite(P.tools, P.toolsOther), strat: hilite(P.strat, P.stratOther), assess: hilite(P.assess, P.assessOther),
      introTime: para(run('الزمن (' + P.introTime + ' دقائق)', { b: true })), intro: lines(P.intro, { b: true }),
      closeTime: para(run(String(P.closeTime), { b: true })) + para(run('دقائق', { b: true })),
      closing: para(run(P.closeTitle || 'الخاتمة', { b: true, color: 'EE0000' })) + (P.closing || []).filter(x => strip(x)).map((x, i) => para(run((i + 1) + '- ' + strip(x), { b: true }), { jc: 'both', sp: 40 })).join(''),
      reflect: para([run(LP.REFLECT.slice(0, 4).join('            ') + '            يعاد بسبب ' + '.'.repeat(60), { b: true, sz: 20 })], { jc: 'right' }) + para([run('ملاحظات: ', { b: true, sz: 20 }), run(strip(P.notes) || '.'.repeat(200), { b: true, sz: 20 })], { jc: 'right' })
    };
    const rows = (P.objs || []).map(o => proto
      .replace('<!--C:oTime-->', para(run(o.time + ' د', { b: true })))
      .replace('<!--C:oT-->', para(run(strip(o.text), { b: true }), { jc: 'right' }))
      .replace('<!--C:oP-->', numbered(o.proc, { sz: 26 }) || para(''))
      .replace('<!--C:oA-->', numbered(o.ass) || para(''))).join('');
    let x = skel.replace('<!--P:TITLE-->', para([run(P.title, { font: MB, b: true, sz: 32, u: true })]) + para(''))
      .replace('<!--ROWS:OBJ-->', rows)
      .replace('<!--P:AFTER-->', P.approval ? para(run('اعتماد رئيس القسم: ............................', { b: true, sz: 24 }), { jc: 'left' }) : '');
    Object.keys(C).forEach(k => { x = x.replace('<!--C:' + k + '-->', C[k]); });
    return x.replace(/ w:hint="cs"/g, '');
  };
  /* بنك العبارات: جمل جاهزة من شرائح الدرس + عبارات تربوية عامة، يدرجها المعلم بنقرة */
  LP.bank = L => {
    const S = L.slides, out = { intro: [], proc: [], assess: [], closing: [] };
    S.forEach(s => { const x = proc(s, L); if (!x) return; (s.section === 'start' ? out.intro : s.section === 'end' ? out.closing : out.proc).push(x); });
    S.filter(s => s.type === 'assess' && (s.qs || []).length).forEach((a, i) => assessLines(a, i % 2 + 1).forEach(x => out.assess.push(x)));
    out.intro.push('يربط المعلم الدرس بالتعلم السابق بسؤال: «……………؟» ويستمع لإجابات الطلبة ويدوّنها على السبورة.', 'يعرض المعلم صورة/مقطعاً قصيراً من حياة الطالب في البحرين ويسأل: «ماذا تلاحظ؟» تمهيداً لموضوع الدرس.');
    out.proc.push('يطبّق المعلم استراتيجية «فكّر–زاوج–شارك»: يفكر كل طالب في السؤال دقيقة، ثم يناقش زميله، ثم تعرض الأزواج إجاباتها.', 'يطرح المعلم سؤالاً سابراً: «لماذا……؟» ويطلب من الطلبة تبرير إجاباتهم بالأدلة العلمية.', 'يوجّه المعلم الطلبة إلى الكتاب المدرسي ص…… لقراءة الفقرة واستخراج المفهوم، ثم يناقشهم فيه.', 'يطبّق استراتيجية «اكتشف الخطأ العلمي»: يعرض عبارة خاطئة ويطلب من المجموعات تصحيحها وتعليل التصحيح.', 'يكلّف المعلم المجموعات بتنظيم المفاهيم في خريطة مفاهيم على ورقة A3 ثم تعرضها إحدى المجموعات.', 'يقدّم المعلم دعماً إضافياً للطلبة المتعثرين بأمثلة محسوسة، ويكلّف المتميزين بسؤال إثرائي.');
    out.assess.push('تقويم تكويني مستمر أثناء النشاط: أسئلة شفهية سابرة، وتغذية راجعة فورية، ونقاط الألعاب على لوحة النقاط.', 'يرفع الطلبة إجاباتهم على الألواح البيضاء الصغيرة، ويقدّم المعلم التغذية الراجعة فوراً.', 'إشارة المرور: يرفع كل طالب بطاقة (أخضر/أصفر/أحمر) لتحديد مستوى فهمه، ويعيد المعلم الشرح للمحتاجين.', 'سؤال المفهوم الخاطئ: «……» ويطلب من الطلبة تحديد الخطأ وتصحيحه.');
    out.closing.push('يلخّص الطلبة الدرس في ثلاث جمل على بطاقة الخروج، ويقرأ المعلم بعضها.', 'يكلّف المعلم الطلبة بحل تمارين الكتاب ص…… واجباً منزلياً.', 'يربط المعلم الدرس بالدرس القادم بسؤال تشويقي: «……؟»');
    Object.keys(out).forEach(k => { out[k] = [...new Set(out[k])]; });
    return out;
  };
  LP.fileName = P => (P.title || 'خطة درس').replace(/[\\/:*?"<>|]/g, '-') + '.docx';

  /* ======================= ZIP (متصفح) ======================= */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  const pipe = async (bytes, S) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new S('deflate-raw'))).arrayBuffer());
  LP.unzip = async buf => {
    const u = new Uint8Array(buf), dv = new DataView(u.buffer, u.byteOffset, u.byteLength); let e = u.length - 22; while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error('ملف القالب تالف');
    const n = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true); const out = {};
    for (let i = 0; i < n; i++) {
      const meth = dv.getUint16(p + 10, true), csz = dv.getUint32(p + 20, true), fl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
      const name = new TextDecoder().decode(u.subarray(p + 46, p + 46 + fl)); p += 46 + fl + el + cl;
      if (name.endsWith('/')) continue;
      const ds = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true), data = u.subarray(ds, ds + csz);
      out[name] = meth === 0 ? data.slice() : await pipe(data, DecompressionStream);
    }
    return out;
  };
  LP.zip = async (files, type) => {
    const parts = [], cent = []; let off = 0; const enc = new TextEncoder(), dt = new Date(), dtime = (dt.getHours() << 11) | (dt.getMinutes() << 5) | (dt.getSeconds() >> 1), ddate = ((dt.getFullYear() - 1980) << 9) | ((dt.getMonth() + 1) << 5) | dt.getDate();
    for (const [name, raw] of Object.entries(files)) {
      const data = typeof raw === 'string' ? enc.encode(raw) : raw, nm = enc.encode(name), crc = crc32(data);
      let body = data, meth = 0; if (data.length > 256 && W.CompressionStream) { const c = await pipe(data, CompressionStream); if (c.length < data.length) { body = c; meth = 8; } }
      const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, meth, true); h.setUint16(10, dtime, true); h.setUint16(12, ddate, true); h.setUint32(14, crc, true); h.setUint32(18, body.length, true); h.setUint32(22, data.length, true); h.setUint16(26, nm.length, true);
      parts.push(new Uint8Array(h.buffer), nm, body);
      const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, meth, true); c.setUint16(12, dtime, true); c.setUint16(14, ddate, true); c.setUint32(16, crc, true); c.setUint32(20, body.length, true); c.setUint32(24, data.length, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
      cent.push(new Uint8Array(c.buffer), nm); off += 30 + nm.length + body.length;
    }
    const csz = cent.reduce((a, b) => a + b.length, 0), end = new DataView(new ArrayBuffer(22)); end.setUint32(0, 0x06054b50, true); end.setUint16(8, Object.keys(files).length, true); end.setUint16(10, Object.keys(files).length, true); end.setUint32(12, csz, true); end.setUint32(16, off, true);
    return new Blob(parts.concat(cent, [new Uint8Array(end.buffer)]), { type: type || 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  };
  const W = typeof window !== 'undefined' ? window : {};
  if (typeof module !== 'undefined' && module.exports) module.exports = LP; else root.LP = LP;
})(typeof window !== 'undefined' ? window : this);
