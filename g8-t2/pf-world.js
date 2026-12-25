/* =====================================================
   pf-world.js — «مستكشف ٢٠٣٠: رحلة العلوم الخضراء في البحرين» — لعبة عالم مفتوح ثلاثية الأبعاد
   من بوابة مدرسة أحمد الفاتح ينطلق المستكشف بالمشي والدراجة والسيارة الكهربائية والطائرة
   عبر مدينة مصغّرة مستوحاة من معالم البحرين، وينجز سبع مهمات لأهداف التنمية المستدامة،
   وفي كل مهمة حقيقة علمية وسؤال استدامة وأسئلة من دروس المنهج. السرعة والتسارع على الشاشة حيّة (درسا الحركة والتسارع).
   المسار: #/world
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF, S = W.SCI;
  if (!PF || !S) return;
  const h = (...a) => S.h(...a), rc = (...a) => S.rc(...a), toAr = x => S.toAr(x);
  const G = () => W.GM;
  const TITLE = 'مستكشف ٢٠٣٠', SUB = 'رحلة العلوم الخضراء في البحرين';

  /* ---------- المهمات: أهداف التنمية المستدامة (الأسماء الرسمية بالعربية) ---------- */
  const MIS = [
    { id: 4, n: 'التعليم الجيد', place: 'بوابة المعرفة — مدرسة أحمد الفاتح', c: '#C5192D', x: 0, z: 128, L: 'L18',
      fact: 'الهدف الرابع: ضمان تعليم جيد ومنصف وشامل للجميع. والعلم يبدأ بسؤال: كم تقطع سيارتك في الثانية؟ راقب لوحة السرعة أثناء القيادة.',
      sq: { q: 'تقطع سيارة كهربائية ١٠٠ متر في ١٠ ثوانٍ بسرعة ثابتة. ما سرعتها؟', o: ['١٠ م/ث', '١٠٠٠ م/ث', '٠٫١ م/ث'], why: 'السرعة = المسافة ÷ الزمن = ١٠٠ ÷ ١٠ = ١٠ م/ث.' } },
    { id: 7, n: 'طاقة نظيفة وبأسعار معقولة', place: 'مركز البحرين التجاري العالمي — المنامة', c: '#FCC30B', x: 40, z: -150, L: 'L15',
      fact: 'بين برجي مركز البحرين التجاري العالمي ثلاثة توربينات رياح عملاقة تولّد جزءاً من كهرباء المبنى من طاقة الرياح، دون حرق وقود يلوّث الهواء.',
      sq: { q: 'ما مصدر الطاقة الذي تستخدمه توربينات مركز البحرين التجاري العالمي؟', o: ['الرياح', 'حرق النفط', 'الفحم'], why: 'التوربينات تحوّل طاقة حركة الرياح إلى كهرباء، وهي طاقة متجددة لا تطلق ملوثات.' } },
    { id: 14, n: 'الحياة تحت الماء', place: 'خليج توبلي وأشجار القرم', c: '#0A97D9', x: 196, z: -30, L: 'L16',
      fact: 'أشجار القرم (المانجروف) في خليج توبلي مأوى لصغار الأسماك والروبيان والطيور، وجذورها تثبّت الساحل. تلوث مياه الخليج بالنفايات والمياه العادمة يهدد هذه البيئة.',
      sq: { q: 'لماذا نحافظ على أشجار القرم في خليج توبلي؟', o: ['لأنها مأوى للكائنات البحرية وتحمي الساحل', 'لأنها تزيد ملوحة البحر', 'لأنها تمنع هطول الأمطار'], why: 'القرم بيئة حضانة للأسماك والطيور، وجذوره تقلل تآكل الساحل.' } },
    { id: 6, n: 'المياه النظيفة والنظافة الصحية', place: 'محطة تحلية المياه — الساحل الغربي', c: '#26BDE2', x: -196, z: 40, L: 'L16',
      fact: 'تعتمد البحرين في معظم مياه الشرب على تحلية مياه البحر، وهي عملية تستهلك طاقة كبيرة؛ لذلك فترشيد استهلاك الماء ومنع تلوثه مسؤولية كل فرد.',
      sq: { q: 'ما المصدر الرئيس لمياه الشرب في البحرين اليوم؟', o: ['تحلية مياه البحر', 'الأنهار', 'ذوبان الثلوج'], why: 'لا توجد أنهار في البحرين، ومعظم مياه الشرب تأتي من محطات التحلية.' } },
    { id: 2, n: 'القضاء التام على الجوع', place: 'المزرعة الذكية', c: '#DDA63A', x: -130, z: 150, L: 'L16',
      fact: 'الزراعة الذكية، مثل الزراعة المائية والري بالتنقيط داخل البيوت المحمية، تنتج غذاءً أكثر بماء أقل، وتحمي التربة من التلوث بالمبيدات والأسمدة الزائدة.',
      sq: { q: 'أيّ طريقة ريّ توفّر الماء أكثر في المزرعة الذكية؟', o: ['الري بالتنقيط', 'الغمر بالماء', 'الرش في وقت الظهيرة'], why: 'التنقيط يوصل الماء إلى الجذور مباشرة فيقل الفاقد بالتبخر والجريان.' } },
    { id: 12, n: 'الاستهلاك والإنتاج المسؤولان', place: 'مركز إعادة التدوير', c: '#BF8B2E', x: 140, z: 120, L: 'L16',
      fact: 'فرز النفايات من مصدرها (ورق، بلاستيك، معادن) يتيح إعادة تدويرها، فيقلّ ما يُدفن في المكبّات ويقلّ تلوث التربة والمياه الجوفية.',
      sq: { q: 'أين نضع علبة ألمنيوم فارغة؟', o: ['في حاوية المعادن لإعادة التدوير', 'في الحديقة', 'في البحر'], why: 'الألمنيوم يُعاد تدويره مرات كثيرة، ورميه في البيئة يلوّثها.' } },
    { id: 13, n: 'العمل المناخي', place: 'شجرة الحياة — الصحراء', c: '#3F7E44', x: -150, z: -150, L: 'L13',
      fact: 'شجرة الحياة شجرة منفردة تعيش في صحراء البحرين منذ نحو ٤٠٠ عام. الأشجار تمتص ثاني أكسيد الكربون، وزيادة هذا الغاز في الغلاف الجوي تزيد ظاهرة الاحتباس الحراري.',
      sq: { q: 'أيّ غاز تمتصه الأشجار فتساعد في الحد من الاحتباس الحراري؟', o: ['ثاني أكسيد الكربون', 'الأكسجين', 'النيتروجين'], why: 'تستخدم النباتات ثاني أكسيد الكربون في البناء الضوئي.' } }
  ];
  const VEH = [
    { k: 'walk', ic: '🚶', n: 'مشي', max: 6, acc: 10, turn: 2.6, cam: [7, 3.4] },
    { k: 'bike', ic: '🚲', n: 'دراجة', max: 11, acc: 6, turn: 2.2, cam: [8, 3.8] },
    { k: 'car', ic: '🚗', n: 'سيارة كهربائية', max: 26, acc: 5, turn: 1.6, cam: [11, 4.6] },
    { k: 'plane', ic: '✈️', n: 'طائرة', max: 48, acc: 9, turn: 1.1, cam: [16, 6] }
  ];
  const ST = () => Object.assign({ done: {}, coins: 0, name: '' }, PF.get('world', {}));
  const save = s => PF.set('world', s);

  /* ---------- قوامات مولّدة ---------- */
  const cvs = (w, hh, f) => { const c = D.createElement('canvas'); c.width = w; c.height = hh; f(c.getContext('2d'), w, hh); return c; };
  const facade = (bg, win, lit) => cvs(256, 512, (c, w, hh) => { c.fillStyle = bg; c.fillRect(0, 0, w, hh); for (let y = 12; y < hh - 8; y += 32) for (let x = 12; x < w - 8; x += 40) { c.fillStyle = Math.random() < lit ? '#fde68a' : win; c.fillRect(x, y, 28, 20); } });
  const glass = () => cvs(256, 512, (c, w, hh) => { const g = c.createLinearGradient(0, 0, w, hh); g.addColorStop(0, '#93c5fd'); g.addColorStop(.5, '#1e3a8a'); g.addColorStop(1, '#60a5fa'); c.fillStyle = g; c.fillRect(0, 0, w, hh); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; for (let y = 0; y < hh; y += 24) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, hh); c.stroke(); } });
  const roadT = () => cvs(256, 256, (c, w, hh) => { c.fillStyle = '#374151'; c.fillRect(0, 0, w, hh); c.fillStyle = '#f8fafc'; for (let y = 0; y < hh; y += 64) c.fillRect(w / 2 - 4, y, 8, 34); c.fillStyle = '#fbbf24'; c.fillRect(6, 0, 6, hh); c.fillRect(w - 12, 0, 6, hh); });
  const sandT = () => cvs(256, 256, (c, w, hh) => { c.fillStyle = '#e7d3a7'; c.fillRect(0, 0, w, hh); for (let i = 0; i < 1400; i++) { c.fillStyle = Math.random() < .5 ? 'rgba(180,140,80,.18)' : 'rgba(255,255,255,.18)'; c.fillRect(Math.random() * w, Math.random() * hh, 2, 2); } });
  const seaT = () => cvs(256, 256, (c, w, hh) => { c.fillStyle = '#0e7490'; c.fillRect(0, 0, w, hh); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2; for (let y = 8; y < hh; y += 22) { c.beginPath(); for (let x = 0; x <= w; x += 8) c.lineTo(x, y + Math.sin(x / 20 + y) * 3); c.stroke(); } });
  const grassT = () => cvs(256, 256, (c, w, hh) => { c.fillStyle = '#4d9b3a'; c.fillRect(0, 0, w, hh); for (let i = 0; i < 1600; i++) { c.fillStyle = Math.random() < .5 ? 'rgba(20,83,45,.25)' : 'rgba(190,242,100,.18)'; c.fillRect(Math.random() * w, Math.random() * hh, 2, 3); } c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 4; c.strokeRect(10, 10, w - 20, hh - 20); c.beginPath(); c.moveTo(w / 2, 10); c.lineTo(w / 2, hh - 10); c.stroke(); c.beginPath(); c.arc(w / 2, hh / 2, 30, 0, 7); c.stroke(); });

  /* =====================================================
     بناء المدينة
     ===================================================== */
  function build(R, K, E) {
    const M4 = E.M4, hex = E.hex, objs = [], solid = [], labels = [], spin = [];
    const T = { glass: R.tex(glass()), off: R.tex(facade('#e2e8f0', '#475569', .25)), sand: R.tex(facade('#d6b98c', '#7c5e3c', .15)), white: R.tex(facade('#f8fafc', '#64748b', .2)), road: R.tex(roadT(), true), ground: R.tex(sandT(), true), sea: R.tex(seaT(), true), grass: R.tex(grassT()) };
    const add = (m, Mx, o) => objs.push({ m, M: Mx, o });
    const box = (x, y, z, sx, sy, sz, col, o = {}) => { add(K.box, M4.tr(x, y + sy / 2, z, 0, o.ry || 0, 0, sx, sy, sz), Object.assign({ c: hex(col), sp: .2 }, o.tex ? { tex: o.tex, txMode: 3 } : {}, o)); if (o.solid !== false && sy > 1.5) solid.push([x - sx / 2 - .8, x + sx / 2 + .8, z - sz / 2 - .8, z + sz / 2 + .8, y + sy]); };
    const cyl = (x, y, z, r, hh, col, o = {}) => { add(K.cyl, M4.tr(x, y + hh / 2, z, 0, 0, 0, r * 2, hh, r * 2), Object.assign({ c: hex(col), sp: .25 }, o)); if (o.solid !== false && hh > 1.5) solid.push([x - r - .6, x + r + .6, z - r - .6, z + r + .6, y + hh]); };
    const sph = (x, y, z, r, col, o = {}) => add(K.sphere, M4.tr(x, y, z, 0, 0, 0, r * 2, r * 2, r * 2), Object.assign({ c: hex(col), sp: .5 }, o));
    const label = (x, y, z, text, o = {}) => labels.push({ x, y, z, w: o.w || 14, hh: o.h || 3.4, tex: R.tex(E.textCanvas(text, { w: 1024, h: 248, bg: o.bg || 'rgba(15,27,61,.88)', border: o.bd || null, fg: '#fff', size: 92, r: 60 })) });
    const palm = (x, z, s = 1) => { cyl(x, 0, z, .28 * s, 7 * s, '#8b5a2b', { solid: false }); for (let k = 0; k < 6; k++) add(K.box, M4.tr(x + Math.cos(k) * 1.4 * s, 7 * s, z + Math.sin(k) * 1.4 * s, .5, -k + Math.PI / 2, 0, 3.4 * s, .12, .8 * s), { c: hex('#2f7d32'), sp: .1 }); };

    /* الأرض: جزيرة رملية، بحر، طرق */
    add(K.floor, M4.tr(0, -.6, 0, 0, 0, 0, 900, 1, 900), { tex: T.sea, txMode: 1, c: hex('#0e7490'), sp: .9, em: .05 });
    add(K.box, M4.tr(0, -.5, 0, 0, 0, 0, 440, 1, 440), { tex: T.ground, txMode: 3, c: hex('#e7d3a7'), sp: .05 });
    const road = (x, z, sx, sz, rot) => add(K.box, M4.tr(x, .02, z, 0, rot ? Math.PI / 2 : 0, 0, rot ? sz : sx, .06, rot ? sx : sz), { tex: T.road, txMode: 3, c: hex('#374151'), sp: .1 });
    road(0, 0, 14, 430); road(0, 0, 14, 430, true); road(0, -110, 14, 400, true); road(0, 90, 14, 400, true); road(-110, 0, 14, 420); road(110, 0, 14, 420);
    /* المنامة: أبراج زجاجية */
    let seed = 5; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let gx = -90; gx <= 90; gx += 30) for (let gz = -200; gz <= -125; gz += 26) { if (Math.abs(gx - 40) < 24 && Math.abs(gz + 150) < 24) continue; if (Math.abs(gx) < 12) continue; const hgt = 18 + rnd() * 60, tex = rnd() < .55 ? T.glass : T.off; box(gx + (rnd() - .5) * 6, 0, gz, 12 + rnd() * 6, hgt, 12 + rnd() * 6, '#ffffff', { tex }); }
    /* مركز البحرين التجاري العالمي: برجان على شكل شراعين وثلاثة جسور بتوربينات */
    [[-9, 1], [9, -1]].forEach(([dx, s]) => { for (let k = 0; k < 12; k++) { const y = k * 8, w = 16 - k * .9; add(K.box, M4.tr(40 + dx + s * k * .25, y + 4, -150, 0, s * .45, 0, w, 8, 10 - k * .4), { tex: T.glass, txMode: 3, c: hex('#ffffff'), sp: .6 }); } solid.push([40 + dx - 9, 40 + dx + 9, -158, -142, 96]); });
    [22, 44, 66].forEach(y => { add(K.box, M4.tr(40, y, -150, 0, 0, 0, 10, 1.2, 2.2), { c: hex('#cbd5e1') }); cyl(40, y - 0.1, -148.4, .8, .2, '#e2e8f0', { solid: false }); spin.push({ x: 40, y, z: -147.6, r: 0 }); });
    label(40, 104, -150, 'مركز البحرين التجاري العالمي', { w: 30, h: 6.5 });
    /* مرفأ البحرين المالي: برجان توأمان على الماء */
    [[-60, -214], [-44, -214]].forEach(([x, z]) => box(x, 0, z, 10, 62, 10, '#fff', { tex: T.glass }));
    label(-52, 70, -214, 'مرفأ البحرين المالي', { w: 24, h: 5.5 });
    /* جامع أحمد الفاتح */
    box(-120, 0, -60, 34, 9, 34, '#f5f0e6', { tex: T.white }); sph(-120, 12, -60, 11, '#f5f0e6'); cyl(-120, 22, -60, .4, 4, '#c9a227', { solid: false });
    [[-140, -78], [-100, -78]].forEach(([x, z]) => { cyl(x, 0, z, 1.6, 34, '#efe7d6'); sph(x, 35, z, 1.8, '#c9a227'); });
    label(-120, 44, -60, 'جامع أحمد الفاتح', { w: 20, h: 5 });
    /* باب البحرين */
    box(70, 0, -104, 24, 12, 8, '#e8dcc0', { tex: T.sand }); box(70, 12, -104, 10, 6, 8, '#e8dcc0', { tex: T.sand });
    label(70, 24, -104, 'باب البحرين', { w: 14, h: 4 });
    /* المدرسة: نقطة الانطلاق */
    box(-14, 0, 150, 54, 10, 14, '#fff', { tex: T.white }); box(32, 0, 150, 16, 10, 28, '#fff', { tex: T.white });
    add(K.box, M4.tr(-10, .06, 118, 0, 0, 0, 40, .08, 24), { tex: T.grass, txMode: 3, c: hex('#4d9b3a') });
    [[-8, 128], [8, 128]].forEach(([x, z]) => box(x, 0, z, 2, 7, 2, '#c8102e')); box(0, 7, 128, 18, 2.2, 2, '#c8102e', { solid: false });
    cyl(-30, 0, 132, .2, 12, '#cbd5e1', { solid: false }); box(-27.5, 10, 132, 5, 3, .1, '#c8102e', { solid: false });
    label(0, 14, 128, 'مدرسة أحمد الفاتح الابتدائية الإعدادية للبنين', { w: 30, h: 5.5, bg: 'rgba(200,16,46,.92)' });
    /* خليج توبلي: أشجار القرم */
    for (let k = 0; k < 40; k++) { const x = 190 + rnd() * 30, z = -70 + rnd() * 80; cyl(x, -.4, z, .25, 1.6, '#5b3a1e', { solid: false }); sph(x, 2.2, z, 1.6 + rnd(), '#2f6b2f', { sp: .1 }); }
    label(200, 12, -30, 'خليج توبلي — أشجار القرم', { w: 22, h: 5 });
    /* محطة التحلية */
    for (let k = 0; k < 4; k++) cyl(-200, 0, 20 + k * 14, 5, 9, '#e2e8f0'); box(-186, 0, 40, 18, 14, 44, '#94a3b8', { tex: T.off }); add(K.cyl, M4.tr(-215, 2, 40, 0, 0, Math.PI / 2, 2, 40, 2), { c: hex('#64748b') });
    label(-196, 22, 40, 'محطة تحلية المياه', { w: 20, h: 5 });
    /* المزرعة الذكية: بيوت محمية وألواح شمسية */
    for (let k = 0; k < 4; k++) { box(-150 + k * 14, 0, 160, 10, 5, 22, '#e0f2fe', { a: .55, solid: true }); for (let r = 0; r < 4; r++) box(-150 + k * 14, .2, 152 + r * 5, 8, .6, 1.2, '#16a34a', { solid: false }); }
    for (let k = 0; k < 5; k++) add(K.box, M4.tr(-150 + k * 10, 2, 186, -.5, 0, 0, 8, .3, 5), { c: hex('#1e3a8a'), sp: 1.2 });
    label(-130, 14, 150, 'المزرعة الذكية', { w: 16, h: 4.5 });
    /* مركز إعادة التدوير */
    box(140, 0, 132, 30, 8, 16, '#cbd5e1', { tex: T.off }); [['#2563eb', 'ورق'], ['#eab308', 'بلاستيك'], ['#16a34a', 'زجاج'], ['#9ca3af', 'معادن']].forEach(([col], k) => box(128 + k * 8, 0, 112, 5, 4, 4, col));
    label(140, 16, 120, 'مركز إعادة التدوير', { w: 18, h: 4.5 });
    /* شجرة الحياة في الصحراء */
    add(K.box, M4.tr(-150, .03, -150, 0, 0, 0, 90, .04, 90), { c: hex('#e9c98a'), sp: 0 });
    cyl(-150, 0, -150, 1.1, 8, '#6b4423'); [[0, 9, 0, 7], [3, 8, 2, 5], [-3, 8.5, -2, 5.5], [2, 10, -3, 4.5]].forEach(([dx, y, dz, r]) => sph(-150 + dx, y, -150 + dz, r, '#4d7c3a', { sp: .05 }));
    label(-150, 20, -150, 'شجرة الحياة', { w: 14, h: 4 });
    /* أحياء سكنية ونخيل */
    for (let k = 0; k < 70; k++) { const x = (rnd() - .5) * 380, z = -60 + rnd() * 250; if (Math.abs(x) < 12 || Math.abs(z) < 12 || Math.abs(z - 90) < 12 || Math.abs(Math.abs(x) - 110) < 12) continue; if (MIS.some(m => Math.hypot(m.x - x, m.z - z) < 34) || Math.hypot(x + 120, z + 60) < 34 || (Math.abs(x) < 60 && z > 100)) continue; box(x, 0, z, 8 + rnd() * 6, 5 + rnd() * 8, 8 + rnd() * 6, '#fff', { tex: rnd() < .5 ? T.sand : T.white }); }
    for (let k = -200; k <= 200; k += 22) { palm(8.5, k, .9); palm(k, 8.5, .9); }
    return { objs, solid, labels, spin, T };
  }

  /* =====================================================
     اللعبة
     ===================================================== */
  PF.routes.world = async () => {
    const st = ST();
    const host = h('div', { class: 'wd-wrap' });
    PF.page(TITLE + ' — ' + SUB, host);
    D.documentElement.classList.add('wd-on');
    intro();
    function intro() {
      const nm = h('input', { class: 'pf-in', maxlength: 30, placeholder: 'اسم المستكشف (اختياري)', value: st.name || '' });
      const n = Object.keys(st.done).length;
      rc(host, h('section', { class: 'wd-intro' },
        h('div', { class: 'wd-i-t' }, h('span', { class: 'of-kick' }, 'لعبة تعليمية ثلاثية الأبعاد'),
          h('h1', null, 'مستكشف ', h('em', null, '٢٠٣٠')), h('h2', null, SUB),
          h('p', null, 'من بوابة ', h('b', null, 'مدرسة أحمد الفاتح'), ' تنطلق الرحلة: يتنقّل المستكشف مشياً وبالدراجة والسيارة الكهربائية والطائرة بين معالم مستوحاة من البحرين، وينجز سبع مهمات تخدم أهداف التنمية المستدامة، وفي كل مهمة أسئلة من دروس العلوم.'),
          h('div', { class: 'wd-sdg' }, MIS.map(m => h('span', { style: '--sc:' + m.c, class: st.done[m.id] ? 'ok' : '' }, h('b', null, toAr(m.id)), m.n))),
          h('label', { class: 'wd-lbl' }, 'اسمك في شهادة سفير الاستدامة', nm),
          h('div', { class: 'pf-acts' }, PF.act(n ? '▶ تابع الرحلة (' + toAr(n) + ' من ٧)' : '▶ العب الآن', () => { st.name = nm.value.trim().replace(/[<>]/g, ''); save(st); play(); }, 'pri big'), n === 7 ? PF.act('🏅 شهادتي', () => cert()) : null, n ? PF.act('↺ رحلة جديدة', () => S.ask('بدء رحلة جديدة ومسح المهمات المنجزة؟', () => { PF.set('world', { done: {}, coins: 0, name: st.name }); location.reload(); })) : null),
          h('p', { class: 'wd-keys' }, 'التحكم: الأسهم أو W A S D للحركة، V لتبديل وسيلة التنقل، المسافة/Shift للارتفاع والهبوط بالطائرة. على الجوال: عصا التحكم والأزرار.'),
          h('p', { class: 'wd-foot' }, 'التعليم الأخضر | أهداف التنمية المستدامة | رؤية البحرين ٢٠٣٠ — إعداد: ' + PF.CUR().teacher)),
        h('div', { class: 'wd-i-v', 'aria-hidden': 'true' }, [['🏫', 'نقطة الانطلاق: المدرسة'], ['🌬️', 'توربينات الرياح في المنامة'], ['🌳', 'شجرة الحياة'], ['🚗', 'سيارة كهربائية'], ['✈️', 'طائرة فوق الخليج'], ['♻️', 'مركز إعادة التدوير']].map(x => h('div', null, h('span', null, x[0]), h('small', null, x[1]))))));
    }
    function play() {
      const E = PF.G3E; const cv = h('canvas', { class: 'wd-cv' });
      const hud = h('div', { class: 'wd-hud' }), mini = h('canvas', { class: 'wd-mini', width: 220, height: 220 }), arrow = h('div', { class: 'wd-arrow' }), panel = h('div', { class: 'wd-panel', hidden: true }), lbl = h('div', { class: 'wd-lbls' });
      const vbtn = h('button', { type: 'button', class: 'wd-vb', onclick: () => switchV() });
      const joy = h('div', { class: 'wd-joy' }, h('i')), upB = h('button', { type: 'button', class: 'wd-up', 'aria-label': 'ارتفاع' }, '⬆'), dnB = h('button', { type: 'button', class: 'wd-dn', 'aria-label': 'هبوط' }, '⬇');
      const exit = h('button', { type: 'button', class: 'wd-exit', onclick: () => { alive = false; intro(); } }, '✕ خروج');
      rc(host, h('div', { class: 'wd-stage' }, cv, lbl, hud, mini, arrow, vbtn, joy, upB, dnB, exit, panel));
      let R = null, K = null; try { R = E && E.Renderer(cv); if (R) { R.dprCap = 1.5; K = E.kit(R); } } catch (e) { R = null; }
      if (!R) { rc(panel, h('div', { class: 'wd-p-in' }, h('h3', null, 'جهازك لا يدعم الرسوم ثلاثية الأبعاد'), h('p', null, 'يمكنك إنجاز المهمات السبع مباشرة من هنا.'), h('div', { class: 'wd-mlist' }, MIS.map(m => h('button', { type: 'button', style: '--sc:' + m.c, onclick: () => mission(m) }, toAr(m.id) + ' ' + m.n + (st.done[m.id] ? ' ✓' : '')))))); panel.hidden = false; return; }
      const W3 = build(R, K, E), M4 = E.M4, hex = E.hex;
      const beam = MIS.map(m => ({ m, tex: R.tex(E.textCanvas(toAr(m.id) + ' ' + m.n, { w: 1024, h: 220, bg: m.c, fg: '#fff', size: 84, r: 50 })) }));
      R.env = { light: [.45, .9, .3], sky: hex('#cfe8ff'), gnd: hex('#7a6a4f'), fog: hex('#bcdcf5'), fn: 120, ff: 330 };
      const P = { x: 0, y: 0, z: 108, yaw: Math.PI, v: 0, vy: 0, vi: 0, alt: 0, pv: 0, a: 0, t: 0 };
      const keys = {}; let alive = true, paused = false, near = null, joyV = null;
      const kd = e => { if (!alive) return; if (/INPUT|TEXTAREA/.test(e.target.tagName)) return; keys[e.key.toLowerCase()] = true; if (e.key === 'v' || e.key === 'V') switchV(); if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault(); if (e.key === 'Enter' && near && !paused) mission(near); };
      const ku = e => { keys[e.key.toLowerCase()] = false; };
      D.addEventListener('keydown', kd); D.addEventListener('keyup', ku);
      [[upB, 'space'], [dnB, 'shift']].forEach(([b, k]) => { b.addEventListener('pointerdown', e => { e.preventDefault(); keys[k] = true; }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => keys[k] = false)); });
      joy.addEventListener('pointerdown', e => { joy.setPointerCapture(e.pointerId); joyV = [0, 0]; mvJoy(e); }); joy.addEventListener('pointermove', e => joyV && mvJoy(e)); ['pointerup', 'pointercancel'].forEach(ev => joy.addEventListener(ev, () => { joyV = null; joy.firstChild.style.transform = ''; }));
      function mvJoy(e) { const r = joy.getBoundingClientRect(), dx = (e.clientX - r.left - r.width / 2) / (r.width / 2), dy = (e.clientY - r.top - r.height / 2) / (r.height / 2), l = Math.min(1, Math.hypot(dx, dy)) / (Math.hypot(dx, dy) || 1); joyV = [dx * l, dy * l]; joy.firstChild.style.transform = `translate(${joyV[0] * 40}px,${joyV[1] * 40}px)`; }
      function switchV() { P.vi = (P.vi + 1) % VEH.length; if (VEH[P.vi].k !== 'plane') { P.alt = 0; } else { P.alt = Math.max(P.alt, 1); } P.v = Math.min(P.v, VEH[P.vi].max * .5); S.toast(VEH[P.vi].ic + ' ' + VEH[P.vi].n); G() && G().sfx.click(); }
      const collide = (x, z, y) => W3.solid.some(b => x > b[0] && x < b[1] && z > b[2] && z < b[3] && y < b[4]);
      let last = performance.now(), cam = [P.x, 6, P.z + 10], hudT = 0;
      function frame(t) {
        if (!alive || !D.body.contains(cv)) { alive = false; D.removeEventListener('keydown', kd); D.removeEventListener('keyup', ku); D.documentElement.classList.remove('wd-on'); return; }
        const dt = Math.min(.05, (t - last) / 1000); last = t; P.t += dt;
        const V = VEH[P.vi];
        if (!paused) {
          let fw = (keys.arrowup || keys.w ? 1 : 0) - (keys.arrowdown || keys.s ? 1 : 0), tr = (keys.arrowleft || keys.a ? 1 : 0) - (keys.arrowright || keys.d ? 1 : 0);
          if (joyV) { fw = -joyV[1]; tr = -joyV[0]; }
          const target = fw * V.max; P.v += clamp(target - P.v, -V.acc * 1.6 * dt, V.acc * dt) ; if (!fw) P.v *= Math.pow(.35, dt);
          if (V.k === 'plane' && P.v < 14 && P.alt < 1) P.v = Math.max(P.v, fw > 0 ? P.v : P.v);
          P.yaw += tr * V.turn * dt * (V.k === 'walk' ? 1 : clamp(Math.abs(P.v) / 6, .2, 1)) * (P.v < -.1 ? -1 : 1);
          const nx = P.x - Math.sin(P.yaw) * P.v * dt, nz = P.z - Math.cos(P.yaw) * P.v * dt;
          if (V.k === 'plane') { const up = (keys[' '] || keys.space ? 1 : 0) - (keys.shift ? 1 : 0); P.alt = clamp(P.alt + up * 14 * dt + (P.v > 20 && P.alt < 8 && up >= 0 ? 4 * dt : 0), 0, 140); }
          const yy = P.alt;
          if (Math.abs(nx) > 240 || Math.abs(nz) > 240) { P.v *= -.3; } else if (!collide(nx, nz, yy)) { P.x = nx; P.z = nz; } else { P.v *= -.25; }
          P.a = (Math.abs(P.v) - Math.abs(P.pv)) / Math.max(dt, .001); P.pv = P.v;
        }
        /* الكاميرا */
        const [cd, ch] = V.cam, ex = P.x + Math.sin(P.yaw) * cd, ez = P.z + Math.cos(P.yaw) * cd, ey = P.alt + ch + (V.k === 'plane' ? 2 : 0);
        cam = cam.map((c, k) => c + ([ex, ey, ez][k] - c) * Math.min(1, dt * 4));
        R.frame(cam, [P.x, P.alt + 1.4, P.z], .95);
        W3.objs.forEach(o => { const dx = o.M[12] - P.x, dz = o.M[14] - P.z; if (dx * dx + dz * dz > 340 * 340 && o.M[0] < 300) return; R.draw(o.m, o.M, o.o); });
        W3.spin.forEach(s => { s.r += dt * 2.4; for (let k = 0; k < 3; k++) R.draw(K.box, M4.tr(s.x, s.y, s.z, 0, 0, s.r + k * 2.094, .5, 7, .2), { c: hex('#f8fafc'), sp: .6 }); });
        drawPlayer(V);
        /* حلقات المهمات */
        near = null;
        beam.forEach(b => { const m = b.m, done = st.done[m.id], d = Math.hypot(P.x - m.x, P.z - m.z); if (d < 13 && !done && P.alt < 6) near = m;
          R.draw(K.cyl, M4.tr(m.x, 30, m.z, 0, 0, 0, done ? 2 : 6, 60, done ? 2 : 6), { c: hex(m.c), a: done ? .25 : .35 + Math.sin(P.t * 3) * .1, em: .8, cull: false });
          R.draw(K.torus, M4.tr(m.x, 1 + Math.sin(P.t * 2) * .3, m.z, Math.PI / 2, 0, 0, 16, 16, 16), { c: hex(m.c), em: .6 });
          const ry = Math.atan2(cam[0] - m.x, cam[2] - m.z); R.draw(K.quad, M4.tr(m.x, 9 + Math.sin(P.t * 2), m.z, 0, ry, 0, 14, 3, 1), { tex: b.tex, txMode: 3, cull: false, em: .4 }); });
        W3.labels.forEach(L => { const dx = cam[0] - L.x, dz = cam[2] - L.z; if (dx * dx + dz * dz > 260 * 260) return; R.draw(K.quad, M4.tr(L.x, L.y, L.z, 0, Math.atan2(dx, dz), 0, L.w, L.hh, 1), { tex: L.tex, txMode: 3, cull: false, em: .3 }); });
        hudT -= dt; if (hudT <= 0) { hudT = .12; paintHud(V); drawMini(); }
        requestAnimationFrame(frame);
      }
      function drawPlayer(V) {
        const x = P.x, z = P.z, y = P.alt, ry = P.yaw, b = Math.abs(Math.sin(P.t * 10)) * (V.k === 'walk' && Math.abs(P.v) > .5 ? .15 : 0);
        const part = (m, dx, dy, dz, sx, sy, sz, col, o = {}) => { const c = Math.cos(ry), s = Math.sin(ry); R.draw(m, M4.tr(x + dx * c + dz * s, y + dy, z - dx * s + dz * c, o.rx || 0, ry + (o.ry || 0), o.rz || 0, sx, sy, sz), { c: hex(col), sp: o.sp == null ? .4 : o.sp }); };
        if (V.k === 'walk' || V.k === 'bike') {
          if (V.k === 'bike') { part(K.cyl, 0, .55, -.9, 1.1, .12, 1.1, '#111827', { rz: Math.PI / 2 }); part(K.cyl, 0, .55, .9, 1.1, .12, 1.1, '#111827', { rz: Math.PI / 2 }); part(K.box, 0, .9, 0, .12, .12, 1.8, '#16a34a'); }
          const sy = V.k === 'bike' ? .5 : 0;
          part(K.cyl, 0, 1.25 + b + sy, 0, .7, 1.1, .5, '#1d4ed8'); part(K.sphere, 0, 2.1 + b + sy, 0, .55, .55, .55, '#f1c27d'); part(K.box, 0, 2.3 + b + sy, .05, .62, .18, .62, '#f8fafc');
          if (V.k === 'walk') { part(K.box, -.18, .4 + b, Math.sin(P.t * 10) * .2 * Math.min(1, Math.abs(P.v)), .2, .8, .22, '#0f172a'); part(K.box, .18, .4 + b, -Math.sin(P.t * 10) * .2 * Math.min(1, Math.abs(P.v)), .2, .8, .22, '#0f172a'); }
        } else if (V.k === 'car') {
          part(K.box, 0, .75, 0, 2.1, .8, 4.2, '#f8fafc', { sp: 1 }); part(K.box, 0, 1.45, .2, 1.8, .7, 2.2, '#1e3a8a', { sp: 1.2 }); part(K.box, 0, .8, -2.12, 1.6, .25, .05, '#22c55e');
          [[-1.05, -1.4], [1.05, -1.4], [-1.05, 1.4], [1.05, 1.4]].forEach(([dx, dz]) => part(K.cyl, dx, .45, dz, .9, .3, .9, '#111827', { rz: Math.PI / 2, sp: .1 }));
        } else {
          part(K.cyl, 0, 1.2, 0, 1.2, 6, 1.2, '#f8fafc', { rx: Math.PI / 2, sp: 1 }); part(K.box, 0, 1.2, -.3, 9, .18, 1.6, '#c8102e'); part(K.box, 0, 1.9, 2.6, .15, 1.6, 1, '#c8102e'); part(K.box, 0, 1.3, 2.7, 3, .12, .8, '#c8102e'); part(K.sphere, 0, 1.2, -3, 1.1, 1.1, 1.1, '#93c5fd');
          part(K.box, 0, 1.2, -3.3, .1, 2.6, .12, '#334155', { rz: P.t * 30 });
        }
      }
      function paintHud(V) {
        const n = Object.keys(st.done).length, kmh = Math.abs(P.v) * 3.6;
        rc(hud, h('div', { class: 'wd-h1' }, h('b', null, TITLE), h('span', null, 'المهمات: ' + toAr(n) + ' / ٧'), h('span', null, '🪙 ' + toAr(st.coins))),
          h('div', { class: 'wd-phys' }, h('div', null, h('small', null, 'السرعة'), h('b', null, toAr(Math.abs(P.v).toFixed(1)).replace('.', '٫') + ' م/ث'), h('em', null, toAr(Math.round(kmh)) + ' كم/س')), h('div', null, h('small', null, 'التسارع'), h('b', null, toAr(clamp(P.a, -20, 20).toFixed(1)).replace('.', '٫') + ' م/ث²'), h('em', null, P.a > .3 ? 'تزايد السرعة' : P.a < -.3 ? 'تباطؤ' : 'سرعة ثابتة')), V.k === 'plane' ? h('div', null, h('small', null, 'الارتفاع'), h('b', null, toAr(Math.round(P.alt)) + ' م')) : null));
        rc(vbtn, VEH[P.vi].ic, h('span', null, VEH[P.vi].n), h('small', null, 'تبديل (V)'));
        upB.hidden = dnB.hidden = V.k !== 'plane';
        const nx = MIS.filter(m => !st.done[m.id]).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0];
        if (near) { rc(arrow, h('button', { type: 'button', class: 'wd-go', style: '--sc:' + near.c, onclick: () => mission(near) }, '▶ ابدأ مهمة: ' + near.n), h('small', null, near.place)); }
        else if (nx) { const ang = Math.atan2(nx.x - P.x, nx.z - P.z) - Math.atan2(-Math.sin(P.yaw), -Math.cos(P.yaw)); rc(arrow, h('i', { style: 'transform:rotate(' + (-ang) + 'rad);--sc:' + nx.c }, '⬆'), h('span', null, 'المهمة التالية: ' + nx.n), h('small', null, nx.place + ' — ' + toAr(Math.round(Math.hypot(nx.x - P.x, nx.z - P.z))) + ' م')); }
        else rc(arrow, h('button', { type: 'button', class: 'wd-go', onclick: cert }, '🏅 أنجزت المهمات السبع! استلم شهادتك'));
      }
      function drawMini() {
        const c = mini.getContext('2d'), s = 220 / 480, mp = (x, z) => [110 + x * s, 110 + z * s];
        c.clearRect(0, 0, 220, 220); c.fillStyle = '#0e7490'; c.beginPath(); c.arc(110, 110, 108, 0, 7); c.fill(); c.save(); c.clip();
        c.fillStyle = '#e7d3a7'; c.fillRect(110 - 220 * s, 110 - 220 * s, 440 * s, 440 * s); c.fillStyle = '#475569';
        [[0, 0, 14, 430], [0, 0, 430, 14], [0, -110, 400, 14], [0, 90, 400, 14], [-110, 0, 14, 420], [110, 0, 14, 420]].forEach(([x, z, w, hh]) => { const [a, b] = mp(x - w / 2, z - hh / 2); c.fillRect(a, b, w * s, hh * s); });
        c.fillStyle = '#94a3b8'; [[0, -165, 180, 80]].forEach(([x, z, w, hh]) => { const [a, b] = mp(x - w / 2, z - hh / 2); c.fillRect(a, b, w * s, hh * s); });
        MIS.forEach(m => { const [a, b] = mp(m.x, m.z); c.beginPath(); c.arc(a, b, st.done[m.id] ? 5 : 8, 0, 7); c.fillStyle = m.c; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#fff'; c.font = '700 10px Tahoma'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(toAr(m.id), a, b); });
        const [px, pz] = mp(P.x, P.z); c.translate(px, pz); c.rotate(-P.yaw); c.fillStyle = '#c8102e'; c.beginPath(); c.moveTo(0, -9); c.lineTo(6, 7); c.lineTo(0, 3); c.lineTo(-6, 7); c.fill(); c.restore();
        c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3; c.beginPath(); c.arc(110, 110, 108, 0, 7); c.stroke();
      }
      /* المهمة */
      async function mission(m) {
        paused = true; P.v = 0;
        rc(panel, h('div', { class: 'wd-p-in', style: '--sc:' + m.c }, h('div', { class: 'of-skel' }))); panel.hidden = false;
        let qs = [];
        try { const B = await G().bank(m.L); qs = PF.shuffle(B.main.filter(q => q.d <= 2 && q.o.length >= 3)).slice(0, 2).map(q => ({ q: q.q, o: q.o.slice(0, 3), why: q.why })); } catch (e) { }
        const all = [{ q: m.sq.q, o: m.sq.o, why: m.sq.why, sdg: true }].concat(qs);
        let i = 0, ok = 0;
        const factV = () => rc(panel, h('div', { class: 'wd-p-in', style: '--sc:' + m.c }, h('div', { class: 'wd-sdgb' }, h('b', null, toAr(m.id)), h('span', null, 'الهدف ' + toAr(m.id) + ' من أهداف التنمية المستدامة'), h('strong', null, m.n)), h('h3', null, m.place), h('p', { class: 'wd-fact' }, '💡 ', m.fact),
          h('p', { class: 'pf-note' }, 'أجب عن ' + toAr(all.length) + ' أسئلة (سؤال استدامة + أسئلة من درس «' + ((PF.info(m.L) || {}).title || '') + '»). تنجح المهمة بإجابتين صحيحتين.'),
          h('div', { class: 'pf-acts' }, PF.act('ابدأ المهمة ▶', ask, 'pri'), PF.act('لاحقاً', close))));
        const ask = () => { const q = all[i], opts = PF.shuffle(q.o.map((t, k) => ({ t, ok: k === 0 })));
          rc(panel, h('div', { class: 'wd-p-in', style: '--sc:' + m.c }, h('span', { class: 'wd-qk' }, (q.sdg ? 'سؤال الاستدامة' : 'سؤال من الدرس') + ' — ' + toAr(i + 1) + ' من ' + toAr(all.length)), h('h3', null, q.q),
            h('div', { class: 'wd-opts' }, opts.map(o => h('button', { type: 'button', onclick: e => { if (panel.dataset.lock) return; panel.dataset.lock = 1; const b = e.currentTarget; if (o.ok) { ok++; b.classList.add('ok'); G() && G().sfx.ok(); } else { b.classList.add('bad'); G() && G().sfx.bad(); panel.querySelectorAll('.wd-opts button').forEach(x => { if (x.textContent === opts.find(y => y.ok).t) x.classList.add('ok'); }); } panel.querySelector('.wd-why').hidden = false; panel.querySelector('.wd-nx').hidden = false; } }, o.t))),
            h('p', { class: 'wd-why', hidden: true }, q.why || ''), h('button', { type: 'button', class: 'mv-btn wd-nx', hidden: true, onclick: () => { delete panel.dataset.lock; i++; i < all.length ? ask() : end(); } }, 'التالي ←')));
          S.arabize(panel); };
        const end = () => { const pass = ok >= 2;
          if (pass) { st.done[m.id] = PF.today(); st.coins += ok * 50; save(st); S.confetti && S.confetti(120); G() && G().sfx.win(); }
          rc(panel, h('div', { class: 'wd-p-in', style: '--sc:' + m.c }, h('h3', null, pass ? '🏅 أنجزت مهمة «' + m.n + '»' : 'لم تكتمل المهمة'), h('p', null, 'إجاباتك الصحيحة: ' + toAr(ok) + ' من ' + toAr(all.length) + (pass ? ' — ربحت ' + toAr(ok * 50) + ' عملة.' : ' — تحتاج إجابتين صحيحتين.')),
            h('div', { class: 'pf-acts' }, pass ? PF.act(Object.keys(st.done).length === 7 ? '🏅 استلم شهادة سفير الاستدامة' : 'تابع الرحلة ▶', Object.keys(st.done).length === 7 ? cert : close, 'pri') : PF.act('أعد المحاولة', () => { i = 0; ok = 0; ask(); }, 'pri'), pass ? null : PF.act('لاحقاً', close)))); };
        const close = () => { panel.hidden = true; paused = false; delete panel.dataset.lock; };
        factV(); S.arabize(panel);
      }
      PF.__wdMission = mission;
      requestAnimationFrame(frame);
      S.onCleanup && S.onCleanup(() => { alive = false; D.removeEventListener('keydown', kd); D.removeEventListener('keyup', ku); D.documentElement.classList.remove('wd-on'); });
    }
    function cert() {
      const c = D.createElement('canvas'); c.width = 1600; c.height = 1130; const x = c.getContext('2d'), Wd = 1600, F = 'Alexandria, "Readex Pro", Tahoma', cur = PF.CUR(), who = st.name || 'المستكشف';
      x.fillStyle = '#fff'; x.fillRect(0, 0, Wd, 1130); x.fillStyle = '#0f3d2e'; x.fillRect(0, 0, Wd, 26); x.fillRect(0, 1104, Wd, 26); x.fillStyle = '#c8102e'; x.fillRect(Wd - 90, 0, 90, 1130);
      for (let y = 0; y < 1130; y += 56) { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(Wd - 90, y); x.lineTo(Wd - 60, y + 28); x.lineTo(Wd - 90, y + 56); x.fill(); }
      const go = () => { x.direction = 'rtl'; x.textAlign = 'center';
        x.fillStyle = '#334155'; x.font = '600 30px ' + F; x.fillText(cur.ministry + ' — ' + cur.school, Wd / 2 - 40, 270);
        x.fillStyle = '#0f3d2e'; x.font = '900 92px ' + F; x.fillText('شهادة سفير الاستدامة ٢٠٣٠', Wd / 2 - 40, 390);
        x.fillStyle = '#475569'; x.font = '500 36px ' + F; x.fillText('تشهد لعبة «' + TITLE + ': ' + SUB + '» بأن', Wd / 2 - 40, 470);
        x.fillStyle = '#c8102e'; x.font = '900 80px ' + F; x.fillText(who, Wd / 2 - 40, 580);
        x.fillStyle = '#334155'; x.font = '600 34px ' + F; x.fillText('أنجز المهمات السبع لأهداف التنمية المستدامة', Wd / 2 - 40, 660);
        MIS.forEach((m, k) => { const cx = 260 + k * 160; x.fillStyle = m.c; x.beginPath(); x.roundRect ? x.roundRect(cx - 62, 720, 124, 124, 18) : x.rect(cx - 62, 720, 124, 124); x.fill(); x.fillStyle = '#fff'; x.font = '900 56px ' + F; x.fillText(toAr(m.id), cx, 800); });
        x.fillStyle = '#475569'; x.font = '500 28px ' + F; x.fillText('التاريخ: ' + toAr(PF.today()), Wd * .72, 960); x.fillText(cur.teacher, Wd * .25, 960);
        x.fillStyle = '#0f3d2e'; x.font = '700 26px ' + F; x.fillText('التعليم الأخضر | أهداف التنمية المستدامة | رؤية البحرين ٢٠٣٠', Wd / 2 - 40, 1050); };
      const img = new Image(); img.onload = () => { x.drawImage(img, (Wd - 90 - 480) / 2, 70, 480, 480 * img.height / img.width); go(); }; img.onerror = go; img.src = W.MOE_LOGO || '';
      rc(host, h('section', { class: 'wd-cert pf-card' }, h('h2', null, '🏅 مبروك يا ' + who + '!'), c, h('div', { class: 'pf-acts' }, PF.act('💾 حفظ الشهادة صورة', () => c.toBlob(b => b && PF.saveFile('شهادة سفير الاستدامة - ' + who + '.png', b), 'image/png'), 'pri'), PF.act('🖨️ طباعة', () => print()), PF.act('← العودة', intro))));
      S.confetti && S.confetti(180);
    }
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
})();
