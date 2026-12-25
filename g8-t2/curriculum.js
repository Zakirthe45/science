/* =====================================================
   الفهرس المركزي للمنهج — العلوم، الفصل الدراسي الثاني، الصف الثاني الإعدادي
   status: 'ready' = متاح ، 'soon' = قريباً
   ===================================================== */
window.CURRICULUM = {
  title: 'منصة العلوم التفاعلية',
  subject: 'العلوم',
  grade: 'الصف الثاني الإعدادي',
  term: 'الفصل الدراسي الثاني',
  teacher: 'أ. زكي محمد زكي',
  school: 'مدرسة أحمد الفاتح الابتدائية الإعدادية للبنين',
  ministry: 'مملكة البحرين — وزارة التربية والتعليم',
  sections: ['2ع1', '2ع2', '2ع3', '2ع4', '2ع5', '2ع6'],
  intro: 'دروس العلوم للفصل الدراسي الثاني في صورة <b>عروض شرائح تفاعلية</b> للسبورة الذكية، مع <b>ملخص بصري</b> لكل درس و<b>واجبين مُلعّبين</b> يحلّهما الطالب من جواله أو حاسوبه.',
  coverArt: '<svg viewBox="0 0 300 300"><defs><radialGradient id="cvp" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#7dd3fc"/><stop offset="1" stop-color="#1e3a8a"/></radialGradient></defs><g fill="none" stroke="#fff" stroke-width="3" opacity=".75"><ellipse cx="150" cy="150" rx="140" ry="52" transform="rotate(-25 150 150)"/><ellipse cx="150" cy="150" rx="140" ry="52" transform="rotate(35 150 150)"/><ellipse cx="150" cy="150" rx="140" ry="52" transform="rotate(95 150 150)"/></g><circle cx="150" cy="150" r="46" fill="url(#cvp)" stroke="#16131f" stroke-width="5"/><circle cx="270" cy="96" r="12" fill="#ffc83d" stroke="#16131f" stroke-width="4"/><circle cx="70" cy="246" r="10" fill="#ff4d8d" stroke="#16131f" stroke-width="4"/><circle cx="118" cy="20" r="9" fill="#1fbf75" stroke="#16131f" stroke-width="4"/></svg>',
  units: [
    { id: 'U6', num: 6, title: 'الموجات والصوت والضوء', color: '#4f46e5', color2: '#22d3ee' },
    { id: 'U7', num: 7, title: 'أجهزة الدعامة والحركة والاستجابة', color: '#e11d48', color2: '#fb923c' },
    { id: 'U8', num: 8, title: 'التنظيم والتكاثر', color: '#9333ea', color2: '#f472b6' },
    { id: 'U9', num: 9, title: 'الغلاف الجوي وتلوث الأرض', color: '#0284c7', color2: '#34d399' },
    { id: 'U10', num: 10, title: 'الحركة والتسارع', color: '#ea580c', color2: '#facc15' }
  ],
  lessons: [
    { id: 'L01', unit: 'U6', code: '1-6', part: 'ج1', title: 'الموجات', pages: '14–17', slides: 26, objectives: 2, status: 'ready', cover: 'img/ch6/springs-amp.png', bg: 'linear-gradient(160deg,#03203a,#020617)' },
    { id: 'L02', unit: 'U6', code: '1-6', part: 'ج2', title: 'الموجات', pages: '18–20', slides: 26, objectives: 2, status: 'ready', cover: 'img/ch6/refraction-tank.jpg', bg: 'linear-gradient(160deg,#042f2e,#020617)' },
    { id: 'L03', unit: 'U6', code: '2-6', part: 'ج1', title: 'موجات الصوت', pages: '21–25', slides: 26, objectives: 2, status: 'ready', cover: 'img/ch6/ear.png', bg: 'linear-gradient(160deg,#2a0a24,#0c0a1d)' },
    { id: 'L04', unit: 'U6', code: '2-6', part: 'ج2', title: 'موجات الضوء والعين', pages: '26–30', slides: 26, objectives: 2, status: 'ready', cover: 'img/ch6/eye-orange.png', bg: 'linear-gradient(160deg,#1e1033,#0a0618)' },
    { id: 'L05', unit: 'U7', code: '1-7', part: 'ج1', title: 'الجلد', pages: '44–47', slides: 25, objectives: 2, status: 'ready' , cover: 'img/ch7/skin-block.png', bg: 'linear-gradient(160deg,#3b0a1c,#1a0510)' },
    { id: 'L06', unit: 'U7', code: '1-7', part: 'ج2', title: 'العضلات', pages: '47–51', slides: 26, objectives: 2, status: 'ready' , cover: 'img/ch7/arm-up.png', bg: 'linear-gradient(160deg,#4a0d0d,#1c0505)' },
    { id: 'L07', unit: 'U7', code: '2-7', part: 'ج1', title: 'الجهاز الهيكلي', pages: '53–56', slides: 25, objectives: 2, status: 'ready' , cover: 'img/ch7/jumper.png', bg: 'linear-gradient(160deg,#0c2a4a,#020617)' },
    { id: 'L08', unit: 'U7', code: '2-7', part: 'ج2', title: 'الجهاز العصبي', pages: '57–60', slides: 25, objectives: 2, status: 'ready' , cover: 'img/ch7/nerves-body.png', bg: 'linear-gradient(160deg,#2e1065,#0b0420)' },
    { id: 'L09', unit: 'U8', code: '1-8', part: 'ج1', title: 'جهاز الغدد الصماء', pages: '74–78', slides: 26, objectives: 2, status: 'ready', cover: 'img/ch8/body-male.jpg', bg: 'linear-gradient(160deg,#2a120a,#0f0a08)' },
    { id: 'L10', unit: 'U8', code: '1-8', part: 'ج2', title: 'أجهزة التكاثر', pages: '79–83', slides: 25, objectives: 2, status: 'ready', cover: 'img/ch8/female-hi.jpg', bg: 'linear-gradient(160deg,#2a0b1f,#0d0a14)' },
    { id: 'L11', unit: 'U8', code: '2-8', part: 'ج1', title: 'مراحل حياة الإنسان: قبل الولادة', pages: '84–89', slides: 25, objectives: 2, status: 'ready', cover: 'img/ch8/fetus.jpg', bg: 'linear-gradient(160deg,#2a0c12,#120609)' },
    { id: 'L12', unit: 'U8', code: '2-8', part: 'ج2', title: 'مراحل حياة الإنسان: بعد الولادة', pages: '89–92', slides: 26, objectives: 2, status: 'ready', cover: 'img/ch8/growth-stages.jpg', bg: 'linear-gradient(160deg,#0b2414,#04100a)' },
    { id: 'L13', unit: 'U9', code: '1-9', part: 'ج1', title: 'الغلاف الجوي', pages: '106–108', slides: 26, objectives: 2, status: 'ready', cover: 'img/ch9/ozone-earth.jpg', bg: 'linear-gradient(180deg,#0c2340,#020617)' },
    { id: 'L14', unit: 'U9', code: '1-9', part: 'ج2', title: 'الطقس', pages: '109–115', slides: 25, objectives: 2, status: 'ready', cover: 'img/ch9/water-cycle.jpg', bg: 'linear-gradient(180deg,#08303d,#03141c)' },
    { id: 'L15', unit: 'U9', code: '2-9', part: 'ج1', title: 'تلوث الهواء', pages: '117–120', slides: 26, objectives: 2, status: 'ready', cover: 'img/ch9/smog.jpg', bg: 'linear-gradient(180deg,#292524,#0c0a09)' },
    { id: 'L16', unit: 'U9', code: '2-9', part: 'ج2', title: 'تلوث الماء والتربة', pages: '120–125', slides: 25, objectives: 2, status: 'ready', cover: 'img/ch9/water-pollution3.jpg', bg: 'linear-gradient(180deg,#063a35,#021412)' },
    { id: 'L17', unit: 'U10', code: '1-10', part: 'ج1', title: 'الحركة', pages: '136–138', slides: 26, objectives: 2, status: 'ready', cover: 'img/ch10/runners.jpg', bg: 'linear-gradient(180deg,#431407,#0c0502)' },
    { id: 'L18', unit: 'U10', code: '1-10', part: 'ج2', title: 'السرعة وتمثيل الحركة', pages: '139–141', slides: 26, objectives: 2, status: 'ready', cover: 'img/ch10/girls-walk.jpg', bg: 'linear-gradient(180deg,#422006,#0c0802)' },
    { id: 'L19', unit: 'U10', code: '2-10', part: 'ج1', title: 'التسارع', pages: '142–143', slides: 25, objectives: 2, status: 'ready', cover: 'img/ch10/ball-arc.jpg', bg: 'linear-gradient(180deg,#431407,#03101a)' },
    { id: 'L20', unit: 'U10', code: '2-10', part: 'ج2', title: 'حساب التسارع', pages: '144–148', slides: 25, objectives: 2, status: 'ready', cover: 'img/ch10/bike-brake.jpg', bg: 'linear-gradient(180deg,#4c0519,#0c0204)' }
  ]
};
