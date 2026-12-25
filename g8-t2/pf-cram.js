/* =====================================================
   pf-cram.js — «غرفة الإنقاذ ليلة الاختبار» — المسار #/cram[/<tab>]
   ١) خرائط المفاهيم في ٣ دقائق (من ملفات الدروس) ٢) خزنة القوانين ومحوّل الوحدات
   ٣) أشهر ٣٠ فخًّا امتحانيًا (بطاقات تنقلب) ٤) التشخيص السريع وخطة الإنقاذ (قابلة للطباعة)
   التخزين: sci_cram_v1
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF, S = W.SCI, X = W.XS;
  if (!PF || !X) return;
  const el = X.el, AR = X.AR, db = X.db('sci_cram_v1');
  const st = () => db.get({ units: {}, laws: {}, traps: {}, diag: null });
  const TRAPS = {
    U6: [['الموجة تنقل المادة من مكان إلى آخر.', 'الموجة تنقل الطاقة، أما جزيئات الوسط فتهتز في مكانها ثم تعود.', 'تذكّر العوّامة: تصعد وتهبط والموجة تمر من تحتها.', 'L01'],
      ['كلما زاد التردد زادت سرعة الموجة.', 'في الوسط نفسه تبقى السرعة ثابتة؛ زيادة التردد تُقصّر الطول الموجي (ع = λ × د).', 'السرعة يحددها الوسط، لا المصدر.', 'L02'],
      ['السعة هي المسافة بين القمة والقاع.', 'السعة من موضع السكون إلى القمة (أو إلى القاع)؛ المسافة بين القمة والقاع ضعف السعة.', 'ارسم خط السكون أولًا ثم قِس منه.', 'L01'],
      ['الصوت ينتقل في الفراغ مثل الضوء.', 'الصوت موجة ميكانيكية تحتاج إلى وسط مادي، فلا ينتقل في الفراغ؛ أما الضوء فينتقل فيه.', 'الجرس في ناقوس مفرّغ من الهواء لا يُسمع.', 'L03'],
      ['شدة الصوت ودرجته شيء واحد.', 'الشدة (العلوّ) تعتمد على السعة وتُقاس بالديسيبل، والدرجة (الحدّة) تعتمد على التردد.', 'سعة ← علوّ، تردد ← حدّة.', 'L03'],
      ['نرى الأجسام لأن العين تُرسل أشعة نحوها.', 'نرى لأن الضوء ينعكس عن الأجسام ويدخل العين؛ العين تستقبل الضوء ولا ترسله.', 'المسار دائمًا: مصدر ← جسم ← عين.', 'L04']],
    U7: [['الأوعية الدموية والأعصاب موجودة في البشرة.', 'الأوعية والأعصاب والغدد العرقية في الأدمة؛ البشرة طبقة خارجية لا أوعية دموية فيها.', 'خدش البشرة لا ينزف عادة؛ جرح الأدمة ينزف.', 'L05'],
      ['العضلة تدفع العظم لتمدّ الذراع.', 'العضلات تسحب فقط؛ لمدّ الذراع تنقبض ذات الثلاثة رؤوس فتسحب الساعد.', 'كل حركة تحتاج زوجًا متقابلًا من العضلات.', 'L06'],
      ['عضلة القلب إرادية لأنها تعمل باستمرار.', 'عضلة القلب لاإرادية، تعمل دون تحكم منا.', 'الإرادية: الهيكلية فقط.', 'L06'],
      ['يولد الطفل بـ ٢٠٦ عظام مثل البالغ.', 'يولد الطفل بأكثر من ٣٠٠ عظم، يندمج بعضها مع النمو فيصبح العدد عند البالغ ٢٠٦ عظام.', 'الاندماج يقلل العدد ولا يزيده.', 'L07'],
      ['رد الفعل المنعكس يمر بالدماغ أولًا.', 'رد الفعل المنعكس يمر بالحبل الشوكي، فيستجيب الجسم بسرعة قبل أن يصل الإحساس إلى الدماغ.', 'منبه ← حسي ← حبل شوكي ← حركي ← عضلة.', 'L08'],
      ['السيال العصبي ينتقل بين خليتين بالتلامس المباشر.', 'بين الخليتين شق تشابكي، تعبره الإشارة بمواد كيميائية.', 'الخلايا العصبية متقاربة لكنها غير ملتصقة.', 'L08']],
    U8: [['الهرمونات تُنقل في قنوات خاصة إلى أعضائها.', 'الغدد الصماء بلا قنوات؛ تفرز هرموناتها في الدم مباشرة فينقلها إلى الأعضاء.', 'صمّاء = بلا قنوات.', 'L09'],
      ['الأنسولين يرفع سكر الدم.', 'الأنسولين يخفّض سكر الدم، إذ يساعد الكبد والخلايا على أخذ الجلوكوز.', 'بعد الوجبة يرتفع السكر ← يُفرَز الأنسولين ← يعود السكر.', 'L09'],
      ['يحدث الإخصاب في الرحم.', 'يحدث الإخصاب عادةً في قناة البيض، ثم تنتقل اللاقحة وتلتصق بجدار الرحم.', 'قناة البيض: لقاء؛ الرحم: نمو.', 'L11'],
      ['الجنين يتكوّن مباشرة بعد الإخصاب.', 'أول ما يتكوّن اللاقحة (الزيجوت)، ثم تنقسم مرات كثيرة لتكوّن الجنين.', 'بويضة + حيوان منوي ← لاقحة ← انقسام.', 'L11'],
      ['كل التوائم متطابقة.', 'المتطابقان من بويضة مخصبة واحدة انقسمت، وغير المتطابقين من بويضتين، وقد يكونان ولدًا وبنتًا.', 'ولد وبنت = توأم غير متطابق حتمًا.', 'L11'],
      ['تبدأ المراهقة في العمر نفسه عند الجميع.', 'تبدأ المراهقة غالبًا بين ١٢ و١٣ عامًا، لكن موعدها يختلف من شخص لآخر.', 'المراحل متسلسلة، والأعمار تقريبية.', 'L12']],
    U9: [['الأكسجين هو الغاز الأكثر في الهواء.', 'النيتروجين نحو ٧٨٪ والأكسجين نحو ٢١٪ فقط.', 'نيتروجين أولًا ثم أكسجين.', 'L13'],
      ['يزداد الضغط الجوي كلما صعدنا إلى أعلى.', 'يقل الضغط الجوي مع الارتفاع، لأن وزن عمود الهواء فوقنا يقل.', 'القنينة المغلقة في القمة تنبعج في الوادي.', 'L13'],
      ['طبقة الأوزون الواقية في التروبوسفير.', 'طبقة الأوزون التي تمتص الأشعة فوق البنفسجية في الستراتوسفير (١٠–٥٠ كم).', 'الطقس في التروبوسفير، والأوزون في الستراتوسفير.', 'L13'],
      ['الطقس والمناخ كلمتان بمعنى واحد.', 'الطقس حالة الجو في وقت قصير، والمناخ نمط الطقس المتكرر لمكان ما خلال سنوات طويلة.', '«اليوم ممطر» طقس؛ «الصيف حار دائمًا» مناخ.', 'L14'],
      ['الاحتباس الحراري هو ثقب الأوزون.', 'الاحتباس الحراري سببه زيادة غازات الدفيئة مثل ثاني أكسيد الكربون التي تحبس الحرارة، وثقب الأوزون مشكلة أخرى تخص الأشعة فوق البنفسجية.', 'دفيئة ← حرارة؛ أوزون ← أشعة فوق بنفسجية.', 'L15'],
      ['الأسمدة في الماء تزيد الأكسجين لأنها تنمّي النباتات.', 'تسبب نموًا سريعًا للطحالب، ثم تستهلك البكتيريا المحلِّلة الأكسجين فتموت الأسماك.', 'سماد ← طحالب ← بكتيريا ← نقص أكسجين.', 'L16']],
    U10: [['المسافة والإزاحة متساويتان دائمًا.', 'الإزاحة خط مستقيم من البداية إلى النهاية مع اتجاه؛ تتساويان فقط في الحركة المستقيمة باتجاه واحد.', 'مَن يدور دورة كاملة إزاحته صفر.', 'L17'],
      ['يمكن وصف الحركة دون نقطة مرجعية.', 'الحركة والسكون نسبيان، ويُحدَّدان دائمًا بالنسبة إلى نقطة مرجعية.', 'الراكب ساكن بالنسبة للسيارة ومتحرك بالنسبة للطريق.', 'L17'],
      ['السرعة المتوسطة = متوسط أعلى سرعة وأقل سرعة.', 'السرعة المتوسطة = المسافة الكلية ÷ الزمن الكلي.', 'اجمع المسافات واجمع الأزمنة ثم اقسم.', 'L18'],
      ['الخط الأفقي في منحنى (المسافة–الزمن) يعني سرعة ثابتة.', 'الخط الأفقي في منحنى المسافة–الزمن يعني أن الجسم ساكن؛ أما في منحنى السرعة–الزمن فيعني سرعة ثابتة.', 'اقرأ عنوان المحور الرأسي قبل أن تجيب.', 'L18'],
      ['التسارع يعني زيادة السرعة فقط.', 'التسارع تغيّر السرعة: زيادتها أو نقصانها (تباطؤ) أو تغيّر اتجاه الحركة.', 'الكرة المقذوفة تتباطأ صعودًا وتتسارع هبوطًا.', 'L19'],
      ['وحدة التسارع م/ث.', 'وحدة التسارع م/ث²، لأنه تغيّر السرعة (م/ث) في كل ثانية.', 'ت = (ع٢ − ع١) ÷ ز ← (م/ث) ÷ ث = م/ث².', 'L20']]
  };
  const LAWS = [
    { id: 'wave', name: 'سرعة الموجة', L: 'L02', f: 'ع = λ × د', vars: { 'ع': ['السرعة', 'م/ث'], 'λ': ['الطول الموجي', 'م'], 'د': ['التردد', 'هرتز'] }, top: 'ع', bot: ['λ', 'د'], forms: { 'ع': 'ع = λ × د', 'λ': 'λ = ع ÷ د', 'د': 'د = ع ÷ λ' }, calc: { 'ع': v => v['λ'] * v['د'], 'λ': v => v['ع'] / v['د'], 'د': v => v['ع'] / v['λ'] },
      ex: ['موجة على حبل ترددها ٤ هرتز وطولها الموجي ٠٫٥ م. ما سرعتها؟', 'المعطيات: د = ٤ هرتز، λ = ٠٫٥ م', 'القانون: ع = λ × د', 'التعويض: ع = ٠٫٥ × ٤', 'الناتج: ع = ٢ م/ث'] },
    { id: 'speed', name: 'السرعة المتوسطة', L: 'L18', f: 'ع = ف ÷ ز', vars: { 'ع': ['السرعة المتوسطة', 'م/ث'], 'ف': ['المسافة الكلية', 'م'], 'ز': ['الزمن الكلي', 'ث'] }, top: 'ف', bot: ['ع', 'ز'], forms: { 'ع': 'ع = ف ÷ ز', 'ف': 'ف = ع × ز', 'ز': 'ز = ف ÷ ع' }, calc: { 'ع': v => v['ف'] / v['ز'], 'ف': v => v['ع'] * v['ز'], 'ز': v => v['ف'] / v['ع'] },
      ex: ['قطع عدّاء ٤٠٠ م في ٨٠ ث. ما سرعته المتوسطة؟', 'المعطيات: ف = ٤٠٠ م، ز = ٨٠ ث', 'القانون: ع = ف ÷ ز', 'التعويض: ع = ٤٠٠ ÷ ٨٠', 'الناتج: ع = ٥ م/ث'] },
    { id: 'acc', name: 'التسارع', L: 'L20', f: 'ت = (ع٢ − ع١) ÷ ز', vars: { 'ت': ['التسارع', 'م/ث²'], 'ع٢': ['السرعة النهائية', 'م/ث'], 'ع١': ['السرعة الابتدائية', 'م/ث'], 'ز': ['الزمن', 'ث'] }, top: 'Δع', bot: ['ت', 'ز'], forms: { 'ت': 'ت = (ع٢ − ع١) ÷ ز', 'ع٢': 'ع٢ = ع١ + ت × ز', 'ع١': 'ع١ = ع٢ − ت × ز', 'ز': 'ز = (ع٢ − ع١) ÷ ت' }, calc: { 'ت': v => (v['ع٢'] - v['ع١']) / v['ز'], 'ع٢': v => v['ع١'] + v['ت'] * v['ز'], 'ع١': v => v['ع٢'] - v['ت'] * v['ز'], 'ز': v => (v['ع٢'] - v['ع١']) / v['ت'] },
      ex: ['تزداد سرعة دراجة من ٢ م/ث إلى ١٠ م/ث خلال ٤ ث. ما تسارعها؟', 'المعطيات: ع١ = ٢ م/ث، ع٢ = ١٠ م/ث، ز = ٤ ث', 'القانون: ت = (ع٢ − ع١) ÷ ز', 'التعويض: ت = (١٠ − ٢) ÷ ٤', 'الناتج: ت = ٢ م/ث²'] }];
  const CONV = [['كم/س', 'م/ث', v => v / 3.6, v => v * 3.6, 'اقسم على ٣٫٦ (لأن ١ كم/س = ١٠٠٠ م ÷ ٣٦٠٠ ث)', 'اضرب في ٣٫٦'], ['دقيقة', 'ثانية', v => v * 60, v => v / 60, 'اضرب في ٦٠', 'اقسم على ٦٠'], ['سم', 'م', v => v / 100, v => v * 100, 'اقسم على ١٠٠', 'اضرب في ١٠٠'], ['كيلوهرتز', 'هرتز', v => v * 1000, v => v / 1000, 'اضرب في ١٠٠٠', 'اقسم على ١٠٠٠'], ['كم', 'م', v => v * 1000, v => v / 1000, 'اضرب في ١٠٠٠', 'اقسم على ١٠٠٠']];
  const fmt = v => AR(+(+v).toFixed(3));
  /* نسبة الجاهزية: الوحدات ٤٠٪ + القوانين ٢٠٪ + الفخاخ ٣٠٪ + التشخيص ١٠٪ */
  const ready = () => { const s = st(); const u = Object.keys(s.units).filter(k => s.units[k]).length / 5, l = Object.keys(s.laws).filter(k => s.laws[k]).length / 3, t = Object.keys(s.traps).filter(k => s.traps[k]).length / 30, d = s.diag ? s.diag.score / 100 : 0; return Math.round(u * 40 + l * 20 + t * 30 + d * 10); };

  const speedo = r => { const ang = v => Math.PI * (1 - v / 100), P = (v, R) => [160 + Math.cos(ang(v)) * R, 170 - Math.sin(ang(v)) * R], arc = (a, b2, R) => { const [x1, y1] = P(a, R), [x2, y2] = P(b2, R); return `M${x1} ${y1} A${R} ${R} 0 0 1 ${x2} ${y2}`; };
    const ticks = Array.from({ length: 21 }, (_, i) => { const v = i * 5, [x1, y1] = P(v, 118), [x2, y2] = P(v, i % 2 ? 126 : 132); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#cbd5e1" stroke-opacity="${i % 2 ? .35 : .7}" stroke-width="${i % 2 ? 1.5 : 2.5}"/>`; }).join('');
    const [nx, ny] = P(r, 96);
    return X.svg(320, 200, `<defs><filter id="crgl"><feGaussianBlur stdDeviation="4"/></filter></defs><path d="${arc(0, 40, 140)}" stroke="#ef4444" stroke-width="16" fill="none" stroke-linecap="round" opacity=".85"/><path d="${arc(41, 74, 140)}" stroke="#f59e0b" stroke-width="16" fill="none" opacity=".85"/><path d="${arc(75, 100, 140)}" stroke="#22c55e" stroke-width="16" fill="none" stroke-linecap="round" opacity=".85"/>${ticks}
      <g class="cr-needle" style="--deg:${r * 1.8 - 90}deg"><line x1="160" y1="170" x2="160" y2="66" stroke="#fde68a" stroke-width="5" stroke-linecap="round"/><line x1="160" y1="170" x2="160" y2="66" stroke="#fde68a" stroke-width="9" filter="url(#crgl)" opacity=".6"/></g><circle cx="160" cy="170" r="13" fill="#0b1220" stroke="#fde68a" stroke-width="4"/>
      <text x="28" y="196" fill="#fca5a5" font-size="13" font-weight="800" font-family="Readex Pro,Segoe UI,Tahoma" text-anchor="middle">خطر</text><text x="292" y="196" fill="#86efac" font-size="13" font-weight="800" font-family="Readex Pro,Segoe UI,Tahoma" text-anchor="middle">جاهز</text>`, 'cr-speedo'); };
  const countdown = () => { const s = st(); if (!s.exam) return null; const ms = new Date(s.exam + 'T07:00:00').getTime() - Date.now(); if (isNaN(ms)) return null; if (ms <= 0) return ['اليوم يومك!', 'بالتوفيق — ثق بما راجعته.']; const d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5); return [AR(d) + ' يوم و' + AR(h) + ' ساعة', 'متبقٍّ على الاختبار (' + AR(s.exam.split('-').reverse().join('/')) + ')']; };
  PF.routes.cram = ([tab]) => {
    tab = ['maps', 'laws', 'traps', 'diag'].includes(tab) ? tab : 'maps';
    const r = ready(), s = st(), cd = countdown();
    const cnt = { maps: [Object.keys(s.units).filter(k => s.units[k]).length, 5, 'وحدات'], laws: [Object.keys(s.laws).filter(k => s.laws[k]).length, 3, 'قوانين'], traps: [Object.keys(s.traps).filter(k => s.traps[k]).length, 30, 'فخًّا'], diag: [s.diag ? s.diag.score : 0, 100, '٪'] };
    const tabs = el('nav', { class: 'cr-missions xs-rv', role: 'tablist' }, [['maps', 'map', 'خرائط المفاهيم', 'كل وحدة في ٣ دقائق'], ['laws', 'vault', 'خزنة القوانين', 'القانون وخطواته ومحوّل الوحدات'], ['traps', 'trap', 'أشهر ٣٠ فخًّا', 'الأخطاء التي يقع فيها الطلاب'], ['diag', 'steth', 'التشخيص والإنقاذ', '١٠ أسئلة تصنع خطتك']].map(([k, ic, l, sub], i) => { const [n, m, u] = cnt[k];
      return el('a', { href: '#/cram/' + k, role: 'tab', 'aria-selected': String(k === tab), class: 'cr-mis' + (k === tab ? ' on' : ''), onclick: () => X.snd.glass(), style: '--p:' + Math.round(n / m * 100) + '%' }, el('span', { class: 'cr-mno' }, 'المهمة ' + AR(i + 1)), X.icn(ic, 'cr-mic'), el('b', null, l), el('small', null, sub), el('div', { class: 'cr-mbar' }, el('i')), el('em', null, k === 'diag' ? (s.diag ? AR(n) + '٪' : 'لم يبدأ') : AR(n) + ' / ' + AR(m) + ' ' + u)); }));
    const pane = el('section', { class: 'cr-pane xs-rv' });
    const dIn = el('input', { type: 'date', lang: 'ar', class: 'cr-date', value: s.exam || '', 'aria-label': 'تاريخ الاختبار' }); dIn.onchange = () => { db.up(v => { v.exam = dIn.value; }, { units: {}, laws: {}, traps: {}, diag: null }); PF.routes.cram([tab]); };
    const status = r >= 75 ? 'جاهز للانطلاق' : r >= 40 ? 'في المنطقة الصفراء' : 'تحتاج خطة إنقاذ';
    const hero = el('section', { class: 'cr-hero xs-rv' }, el('canvas', { class: 'cr-sky', 'aria-hidden': 'true' }), el('div', { class: 'cr-moon', 'aria-hidden': 'true' }),
      el('div', { class: 'cr-hcopy' }, el('span', { class: 'cr-chip' }, X.icn('moon'), 'ليلة الاختبار'), el('h1', { class: 'cr-title' }, el('b', null, 'غرفة الإنقاذ'), el('span', null, 'كل ما تحتاجه قبل الاختبار في مكان واحد')),
        el('p', { class: 'cr-lead' }, 'خرائط مفاهيم مختصرة، وقوانين بخطوات الحل، وأشهر الفخاخ الامتحانية، وتشخيص سريع يرتّب لك ما تراجعه أولًا.'),
        el('div', { class: 'cr-count' }, X.icn('hourglass'), cd ? el('div', null, el('b', null, cd[0]), el('small', null, cd[1])) : el('div', null, el('b', null, 'متى اختبارك؟'), el('small', null, 'اختر التاريخ ليظهر العدّ التنازلي')), dIn)),
      el('div', { class: 'cr-dash' }, el('div', { class: 'cr-gauge', html: speedo(r) }), el('div', { class: 'cr-gnum' }, el('b', { class: 'cr-pct' }, AR(r) + '٪'), el('span', null, status)), el('small', { class: 'cr-wt' }, 'الوحدات ٤٠٪ • القوانين ٢٠٪ • الفخاخ ٣٠٪ • التشخيص ١٠٪')));
    PF.page('غرفة الإنقاذ ليلة الاختبار', el('div', { class: 'xs xs-cram' }, hero, el('div', { class: 'cr-ready', hidden: true }, el('div', { class: 'cr-bar' }, el('i')), el('b', { class: 'cr-pct' })), tabs, pane));
    const root = D.querySelector('.xs-cram'); X.reveal(root); sky(root.querySelector('.cr-sky'));
    ({ maps, laws, traps, diag })[tab](pane);
    if (r >= 90) X.xp(20, 'cram', 'ناجٍ من ليلة الاختبار');
  };
  function sky(cv) { if (!cv) return; const ctx = cv.getContext('2d'); let w, h, S2 = []; const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); w = r.width; h = r.height; cv.width = w * d; cv.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); S2 = Array.from({ length: Math.round(w * h / 2600) }, () => ({ x: Math.random() * w, y: Math.random() * h * .9, r: Math.random() * 1.3 + .3, p: Math.random() * 6 })); };
    const fr = t => { if (!cv.isConnected) return; ctx.clearRect(0, 0, w, h); S2.forEach(s3 => { const a = .35 + .65 * Math.abs(Math.sin(t / 900 + s3.p)); ctx.fillStyle = `rgba(226,232,240,${still ? .7 : a})`; ctx.beginPath(); ctx.arc(s3.x, s3.y, s3.r, 0, 7); ctx.fill(); }); if (!still) requestAnimationFrame(fr); };
    size(); new ResizeObserver(size).observe(cv); requestAnimationFrame(fr); }
  const refreshReady = () => { const n = D.querySelector('.cr-ready'); if (!n) return; const r = ready(); const g = D.querySelector('.cr-gauge'); if (g) { g.innerHTML = speedo(r); D.querySelector('.cr-gnum .cr-pct').textContent = AR(r) + '٪'; } n.querySelector('.cr-bar i').style.width = r + '%'; n.querySelector('.cr-bar i').style.setProperty('--h', r * 1.2); n.querySelector('.cr-pct').textContent = AR(r) + '٪'; if (r >= 90) X.xp(0, 'cram', 'ناجٍ من ليلة الاختبار'); };

  /* ======================= ١) خرائط المفاهيم ======================= */
  async function maps(pane) {
    pane.replaceChildren(el('p', { class: 'xs-muted' }, '⏳ جارٍ تحميل خرائط الوحدات…'));
    const all = await PF.allLessons(), byId = {}; all.forEach(L => byId[L.meta.id] = L);
    const s = st();
    pane.replaceChildren(el('p', { class: 'xs-muted' }, 'افتح الوحدة ثم الدرس ثم المفهوم. المصطلح الذهبي ⭐ هو أهم تعريف في الدرس.'), ...X.UNITS.map(([uid, uname, ls], ui) => {
      const done = !!s.units[uid];
      const lessons = ls.filter(id => byId[id]).map(id => { const L = byId[id], v = L.visualSummary || {}, gold = (v.defs || [])[0];
        return el('details', { class: 'cr-node l2' }, el('summary', null, el('span', { class: 'cr-dot' }), X.lessonName(id)),
          el('div', { class: 'cr-kids' }, el('p', { class: 'cr-idea' }, '💡 ' + (v.mainIdea || '')), el('div', { class: 'cr-concepts' }, (v.concepts || []).map(c => { const d = (v.defs || []).find(x => x.t === c); return el('details', { class: 'cr-node l3' }, el('summary', null, c), el('p', null, d ? d.d : 'راجع هذا المفهوم في الملخص البصري للدرس.')); })),
            gold ? el('div', { class: 'cr-gold' }, el('b', null, '⭐ المصطلح الذهبي: ' + gold.t), el('span', null, gold.d)) : null, el('a', { class: 'xs-chip', href: '#/' + id + '/summary' }, '🗂️ الملخص البصري'))); });
      const btn = X.btn(done ? '✓ تمت مراجعة الوحدة' : 'تمت مراجعة الوحدة ✓', () => { db.up(v => { v.units[uid] = !v.units[uid]; return v; }, { units: {}, laws: {}, traps: {} }); X.snd.ok(); maps(pane); refreshReady(); }, done ? 'on' : 'pri');
      return el('details', { class: 'cr-node l1' + (done ? ' done' : ''), open: ui === 0 ? true : null, style: '--uc:' + (PF.unit(uid) || {}).color }, el('summary', null, el('span', { class: 'cr-u' }, AR(uid.slice(1))), uname, done ? el('em', null, '✓') : null), el('div', { class: 'cr-kids' }, lessons, btn)); }));
    pane.querySelectorAll('details').forEach(d => d.addEventListener('toggle', () => d.open && X.snd.flip()));
    S.arabize && S.arabize(pane);
  }

  /* ======================= ٢) القوانين ======================= */
  function laws(pane) {
    const s = st();
    pane.replaceChildren(el('div', { class: 'cr-laws' }, LAWS.map(Lw => lawCard(Lw, !!s.laws[Lw.id]))), converter());
    S.arabize && S.arabize(pane);
  }
  function lawCard(Lw, done) {
    const keys = Object.keys(Lw.vars); let target = keys[0];
    const form = el('div', { class: 'cr-form' }, Lw.forms[target]);
    const tri = el('div', { class: 'cr-tri', html: X.svg(220, 170, `<path d="M110 10 L210 160 L10 160 Z" fill="rgba(56,189,248,.12)" stroke="#38bdf8" stroke-width="3"/><line x1="45" x2="175" y1="95" y2="95" stroke="#38bdf8" stroke-width="2"/><line x1="110" x2="110" y1="95" y2="160" stroke="#38bdf8" stroke-width="2"/>` +
      `<text x="110" y="75" text-anchor="middle" font-size="26" font-weight="900" fill="#fde047" font-family="Readex Pro,Segoe UI,Tahoma" class="tv" data-v="${Lw.top}">${Lw.top}</text><text x="70" y="140" text-anchor="middle" font-size="24" font-weight="900" fill="#e0f2fe" font-family="Readex Pro,Segoe UI,Tahoma" class="tv" data-v="${Lw.bot[0]}">${Lw.bot[0]}</text><text x="150" y="140" text-anchor="middle" font-size="24" font-weight="900" fill="#e0f2fe" font-family="Readex Pro,Segoe UI,Tahoma" class="tv" data-v="${Lw.bot[1]}">${Lw.bot[1]}</text>`) });
    const chips = el('div', { class: 'xs-chips' }, keys.map(k => el('button', { type: 'button', class: 'xs-chip' + (k === target ? ' on' : ''), 'data-k': k, onclick: () => setT(k) }, 'احسب ' + k + ' (' + Lw.vars[k][0] + ')')));
    const inputs = el('div', { class: 'cr-ins' }); const out = el('div', { class: 'cr-steps' });
    const setT = k => { target = k; form.textContent = Lw.forms[k]; X.snd.glass(); chips.querySelectorAll('.xs-chip').forEach(b => b.classList.toggle('on', b.dataset.k === k)); tri.querySelectorAll('.tv').forEach(t => t.setAttribute('fill', t.dataset.v === k || (k === 'ع٢' || k === 'ع١') && t.dataset.v === 'Δع' ? '#fb7185' : t.dataset.v === Lw.top ? '#fde047' : '#e0f2fe')); paintIns(); };
    tri.addEventListener('click', e => { const t = e.target.closest('.tv'); if (t && Lw.vars[t.dataset.v]) setT(t.dataset.v); else if (t && t.dataset.v === 'Δع') setT('ع٢'); });
    const vals = {};
    const paintIns = () => { inputs.replaceChildren(...keys.filter(k => k !== target).map(k => { const i = el('input', { class: 'xs-in', inputmode: 'decimal', placeholder: Lw.vars[k][0] + ' (' + Lw.vars[k][1] + ')', value: vals[k] != null ? AR(vals[k]) : '', 'aria-label': Lw.vars[k][0] }); i.oninput = () => { vals[k] = X.num(i.value); }; return el('label', null, el('b', null, k + ' ='), i, el('small', null, Lw.vars[k][1])); }), X.btn('احسب وأظهر الخطوات', compute, 'pri')); out.replaceChildren(); };
    const compute = () => { const need = keys.filter(k => k !== target); if (need.some(k => !isFinite(vals[k]))) { out.replaceChildren(el('p', { class: 'cr-err' }, 'أدخل كل المعطيات أرقامًا.')); X.snd.bad(); return; }
      const r = Lw.calc[target](vals); if (!isFinite(r)) { out.replaceChildren(el('p', { class: 'cr-err' }, 'لا يمكن القسمة على صفر.')); return; }
      const sub = Lw.forms[target].split('=')[1].replace(/ع٢|ع١|λ|د|ع|ف|ز|ت/g, m => vals[m] != null && m !== target ? fmt(vals[m]) : m);
      out.replaceChildren(el('ol', null, el('li', null, 'المعطيات: ' + need.map(k => k + ' = ' + fmt(vals[k]) + ' ' + Lw.vars[k][1]).join('، ')), el('li', null, 'المطلوب: ' + target + ' (' + Lw.vars[target][0] + ')'), el('li', null, 'القانون: ' + Lw.forms[target]), el('li', null, 'التعويض: ' + target + ' =' + sub), el('li', { class: 'res' }, 'الناتج: ' + target + ' = ' + fmt(r) + ' ' + Lw.vars[target][1])));
      X.snd.ok(); db.up(v => { v.laws[Lw.id] = true; return v; }, { units: {}, laws: {}, traps: {} }); refreshReady(); };
    paintIns();
    return el('article', { class: 'xs-card cr-law' + (done ? ' done' : '') }, el('div', { class: 'cr-lh' }, el('h3', null, '🔐 ' + Lw.name), el('a', { class: 'xs-chip', href: '#/' + Lw.L + '/1' }, X.lessonName(Lw.L).split(':')[0])), el('div', { class: 'cr-big' }, Lw.f),
      el('div', { class: 'cr-lgrid' }, el('div', null, tri, el('small', { class: 'xs-muted' }, 'اضغط أي متغير في المثلث لترى المعادلة بعد إعادة ترتيبها.')), el('div', null, form, chips, inputs, out)),
      el('details', { class: 'cr-ex' }, el('summary', null, '📘 مثال محلول خطوة بخطوة'), el('ol', null, Lw.ex.slice(1).map(x => el('li', null, x))), el('p', null, Lw.ex[0])));
  }
  function converter() {
    let k = 0, dir = 0; const inp = el('input', { class: 'xs-in', inputmode: 'decimal', value: '٧٢', 'aria-label': 'القيمة' }), res = el('div', { class: 'cr-cres' }), rule = el('small', { class: 'cr-rule' });
    const sel = el('select', { class: 'xs-in', 'aria-label': 'التحويل' }, CONV.map((c, i) => el('option', { value: i }, c[0] + ' ↔ ' + c[1])));
    const swap = X.btn('⇄ اعكس الاتجاه', () => { dir = 1 - dir; go(); });
    const go = () => { const c = CONV[k], v = X.num(inp.value); const from = dir ? c[1] : c[0], to = dir ? c[0] : c[1]; if (!isFinite(v)) { res.textContent = '—'; return; } const r = dir ? c[3](v) : c[2](v); res.replaceChildren(el('b', null, fmt(v) + ' ' + from), ' = ', el('b', { class: 'hl' }, fmt(r) + ' ' + to)); rule.textContent = '📏 القاعدة: من ' + from + ' إلى ' + to + ': ' + (dir ? c[5] : c[4]); };
    sel.onchange = () => { k = +sel.value; go(); }; inp.oninput = go; go();
    return el('article', { class: 'xs-card cr-conv' }, el('h3', null, '🔄 محوّل الوحدات السريع'), el('div', { class: 'cr-crow' }, sel, inp, swap), res, rule);
  }

  /* ======================= ٣) الفخاخ ======================= */
  function traps(pane, filter) {
    filter = filter || 'all'; const s = st(), got = Object.keys(s.traps).filter(k => s.traps[k]).length;
    const bar = el('div', { class: 'cr-tbar' }, el('div', { class: 'xs-chips' }, [['all', 'الكل']].concat(X.UNITS.map(u => [u[0], u[1]])).map(([k, l]) => el('button', { type: 'button', class: 'xs-chip' + (filter === k ? ' on' : ''), onclick: () => traps(pane, k) }, l))), el('b', { class: 'cr-cnt' }, 'أتقنتُ ' + AR(got) + ' من ٣٠'));
    const grid = el('div', { class: 'cr-traps' });
    Object.entries(TRAPS).forEach(([u, list]) => { if (filter !== 'all' && filter !== u) return; list.forEach((t, i) => { const id = u + '-' + i, ok = !!s.traps[id];
      const card = el('div', { class: 'cr-flip' + (ok ? ' ok' : ''), tabindex: '0', role: 'button', 'aria-label': 'بطاقة فخ: ' + t[0] },
        el('div', { class: 'cr-fin' }, el('div', { class: 'cr-front' }, el('span', { class: 'cr-tag' }, '🪤 فخ ' + AR(i + 1) + ' • ' + (X.UNITS.find(x => x[0] === u) || [0, ''])[1]), el('p', null, '«' + t[0] + '»'), el('small', null, 'هل هذه العبارة صحيحة؟ اقلب البطاقة ↻')),
          el('div', { class: 'cr-back' }, el('b', null, '✔ التصحيح'), el('p', null, t[1]), el('small', null, '💡 ' + t[2]), el('div', { class: 'cr-bacts' }, el('a', { class: 'xs-chip', href: '#/' + t[3] + '/1', onclick: e => e.stopPropagation() }, (PF.info(t[3]) || {}).title), el('button', { type: 'button', class: 'xs-chip' + (ok ? ' on' : ''), onclick: e => { e.stopPropagation(); db.up(v => { v.traps[id] = !v.traps[id]; return v; }, { units: {}, laws: {}, traps: {} }); X.snd.ok(); traps(pane, filter); refreshReady(); } }, ok ? '✓ أتقنتُها' : 'أتقنتُها')))));
      const flip = () => { card.classList.toggle('on'); X.snd.flip(); }; card.addEventListener('click', flip); card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
      grid.append(card); }); });
    pane.replaceChildren(bar, grid); S.arabize && S.arabize(pane);
  }

  /* ======================= ٤) التشخيص وخطة الإنقاذ ======================= */
  async function diag(pane) {
    const s = st();
    const intro = el('div', { class: 'cr-diag' }, el('h3', null, '🩺 تشخيص سريع في ١٠ أسئلة'), el('p', null, 'سؤالان من كل وحدة من بنك أسئلة الدروس. بعد الإجابة تحصل على خطة إنقاذ مرتبة بالأولوية: 🔴 عاجل • 🟠 يحتاج مراجعة • 🟢 جاهز.'), X.btn('ابدأ التشخيص ▶', () => runDiag(pane), 'pri big'));
    pane.replaceChildren(intro, s.diag ? plan(s.diag) : null);
  }
  async function runDiag(pane) {
    pane.replaceChildren(el('p', { class: 'xs-muted' }, '⏳ جارٍ تجهيز الأسئلة…'));
    const qs = [];
    for (const [uid, , ls] of X.UNITS) { let pool = []; for (const id of ls) { try { const L = await PF.lesson(id); pool = pool.concat((PF.bank ? PF.bank(L) : []).filter(q => q.kind === 'mcq' && q.opts && q.opts.length >= 3)); } catch (e) { } } X.shuffle(pool).slice(0, 2).forEach(q => qs.push(Object.assign({ u: uid }, q))); }
    let i = 0; const res = {};
    const next = () => { if (i >= qs.length) return finish(); const q = qs[i]; const L = 'أبجده';
      pane.replaceChildren(el('div', { class: 'cr-q' }, el('div', { class: 'cr-qh' }, el('b', null, 'سؤال ' + AR(i + 1) + ' من ' + AR(qs.length)), el('span', null, (X.UNITS.find(u => u[0] === q.u) || [0, ''])[1])), el('div', { class: 'cr-qbar' }, el('i', { style: 'width:' + (i / qs.length * 100) + '%' })), el('p', { class: 'cr-qt', html: q.q }),
        el('div', { class: 'cr-opts' }, q.opts.map((o, k) => el('button', { type: 'button', class: 'cr-opt', onclick: e => { const ok = o.k === q.a; res[q.u] = (res[q.u] || 0) + (ok ? 1 : 0); e.currentTarget.classList.add(ok ? 'ok' : 'no'); pane.querySelectorAll('.cr-opt').forEach(b => { b.disabled = true; }); ok ? X.snd.ok() : X.snd.bad(); setTimeout(() => { i++; next(); }, 650); } }, el('i', null, L[k]), el('span', { html: o.t }))))));
      S.arabize && S.arabize(pane); };
    const finish = () => { const per = X.UNITS.map(([u]) => ({ u, ok: res[u] || 0, n: qs.filter(q => q.u === u).length })); const score = Math.round(per.reduce((a, x) => a + x.ok, 0) / Math.max(1, qs.length) * 100);
      const d = { date: PF.today(), score, per }; db.up(v => { v.diag = d; return v; }, { units: {}, laws: {}, traps: {} }); refreshReady(); X.snd.radar(); diag(pane); };
    next();
  }
  function plan(d) {
    const lv = x => x.n && x.ok === x.n ? ['g', '🟢 جاهز', 'مراجعة خفيفة: اقلب فخاخ الوحدة الست.'] : x.ok >= 1 ? ['a', '🟠 يحتاج مراجعة', 'افتح خريطة الوحدة، ثم الفخاخ، ثم سؤالين من «اختبر نفسك».'] : ['r', '🔴 عاجل', 'ابدأ بالملخص البصري لكل درس، ثم خريطة المفاهيم، ثم الفخاخ، ثم أعد التشخيص.'];
    const rows = d.per.map(x => ({ x, l: lv(x) })).sort((a, b) => 'rag'.indexOf(a.l[0]) - 'rag'.indexOf(b.l[0]));
    const mins = rows.map(r => r.l[0] === 'r' ? 30 : r.l[0] === 'a' ? 20 : 10);
    const box = el('div', { class: 'cr-plan' }, el('h3', null, '🛟 خطة الإنقاذ — آخر تشخيص ' + AR(d.date) + ' • النتيجة ' + AR(d.score) + '٪'),
      el('div', { class: 'cr-prows' }, rows.map((r, i) => { const u = X.UNITS.find(z => z[0] === r.x.u); return el('article', { class: 'cr-prow ' + r.l[0] }, el('b', null, AR(i + 1) + '. ' + u[1]), el('span', { class: 'cr-lv' }, r.l[1] + ' (' + AR(r.x.ok) + '/' + AR(r.x.n) + ')'), el('p', null, r.l[2] + ' — ⏱ ' + AR(mins[i]) + ' دقيقة'), el('div', { class: 'xs-chips' }, u[2].map(id => el('a', { class: 'xs-chip', href: '#/' + id + '/summary' }, (PF.info(id) || {}).title)))); })),
      el('p', { class: 'xs-muted' }, '⏱ مجموع الخطة: ' + AR(mins.reduce((a, b) => a + b, 0)) + ' دقيقة، مع استراحة ٥ دقائق بعد كل ٢٥ دقيقة، ونوم كافٍ قبل الاختبار.'),
      X.btn('🖨️ اطبع خطة الإنقاذ', () => X.print('خطة الإنقاذ ليلة الاختبار', el('div', { class: 'xp-card' }, el('p', null, 'تاريخ التشخيص: ' + AR(d.date) + ' • النتيجة: ' + AR(d.score) + '٪'),
        el('table', null, el('tr', null, el('th', null, 'الأولوية'), el('th', null, 'الوحدة'), el('th', null, 'النتيجة'), el('th', null, 'ماذا أفعل؟'), el('th', null, 'الزمن')), rows.map((r, i) => el('tr', null, el('td', null, r.l[1]), el('td', null, X.UNITS.find(z => z[0] === r.x.u)[1]), el('td', null, AR(r.x.ok) + '/' + AR(r.x.n)), el('td', null, r.l[2]), el('td', null, AR(mins[i]) + ' د')))),
        el('h3', null, 'القوانين التي يجب حفظها'), el('ul', null, LAWS.map(l => el('li', null, l.name + ': ' + l.f))), el('p', { class: 'xp-sign' }, '☐ نمت جيدًا   ☐ راجعت القوانين   ☐ قلبت الفخاخ   ☐ جهّزت أدواتي'))), 'gold'));
    return box;
  }
})();
