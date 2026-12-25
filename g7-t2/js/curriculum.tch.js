/* الفهرس المركزي — كل نص خاص بالمدرسة يُقرأ من هنا فقط.
   لنقل المنصة إلى معلم أو مدرسة أخرى: عدّل كائن school وأسماء الشعب فقط. */
window.CUR = {
  version: "1.0.0-pilot",
  updated: "2026-12-15",
  school: {
    credit: "إعداد: قسم العلوم",
    name: "مدرسة أحمد الفاتح الابتدائية الإعدادية للبنين",
    country: "مملكة البحرين",
    subject: "العلوم",
    grade: "الأول الإعدادي (الصف السابع)",
    term: "الفصل الدراسي الثاني",
    book: "العلوم – الجزء الثاني – الصف السابع، الطبعة الثالثة ٢٠٢٠م",
    dialect: "بحرينية",
    sections: ["١ع١","١ع٢","١ع٣","١ع٤","١ع٥","١ع٦","١ع٧","١ع٨","١ع٩"],
    device: "جهاز عرض"
  },
  /* فصول الكتاب — لونان لكل فصل */
  units: [
    { n: 6,  title: "الكهرباء",              c1: "#3fd8ff", c2: "#ff8a1f", icon: "bolt",  pages: "١٠–٣٩" },
    { n: 7,  title: "الحيوانات اللافقارية",   c1: "#2ee6b0", c2: "#ff6b9a", icon: "shell", pages: "٤٠–٦٥" },
    { n: 8,  title: "الحيوانات الفقارية",     c1: "#7aa8ff", c2: "#ffc44d", icon: "fish",  pages: "٦٦–٩٥" },
    { n: 9,  title: "القوى المشكّلة للأرض",   c1: "#ff7a45", c2: "#ffd38a", icon: "globe", pages: "٩٦–١٢٥" },
    { n: 10, title: "الطاقة",                c1: "#ffd23f", c2: "#59f08f", icon: "sun",   pages: "١٢٦–١٥٥" }
  ],
  /* الدروس: كل درس من الكتاب جزءان كما في العروض الأصلية للدروس.
     الصفحات: صفحات الدرس كاملًا في الكتاب (ما عدا L01 وL02 فهي صفحات الجزء نفسه بعد التحقق) */
  lessons: [
    { id: "L01", unit: 6,  code: "٦-١", part: 1, title: "الشحنات والقوى الكهربائية", pages: "١٤–١٧", status: "ready" },
    { id: "L02", unit: 6,  code: "٦-١", part: 2, title: "الشحنات والقوى الكهربائية", pages: "١٦–٢٠", status: "html", file: "lessons/L02.tch.html" },
    { id: "L03", unit: 6,  code: "٦-٢", part: 1, title: "الكهرباء التيارية", pages: "٢٢–٢٥", status: "html", file: "lessons/L03.tch.html" },
    { id: "L04", unit: 6,  code: "٦-٢", part: 2, title: "الكهرباء التيارية", pages: "٢٤–٢٩", status: "html", file: "lessons/L04.tch.html" },
    { id: "L05", unit: 7,  code: "٧-١", part: 1, title: "الإسفنجيات والجوفمعويات والديدان المفلطحة والأسطوانية", pages: "٤٤–٤٧", status: "html", file: "lessons/L05.tch.html" },
    { id: "L06", unit: 7,  code: "٧-١", part: 2, title: "الإسفنجيات والجوفمعويات والديدان المفلطحة والأسطوانية", pages: "٤٨–٤٩", status: "html", file: "lessons/L06.tch.html" },
    { id: "L07", unit: 7,  code: "٧-٢", part: 1, title: "الرخويات والديدان الحلقية والمفصليات وشوكيات الجلد", pages: "٥٠–٥٣", status: "html", file: "lessons/L07.tch.html" },
    { id: "L08", unit: 7,  code: "٧-٢", part: 2, title: "الرخويات والديدان الحلقية والمفصليات وشوكيات الجلد", pages: "٥٣–٥٩", status: "html", file: "lessons/L08.tch.html" },
    { id: "L09", unit: 8,  code: "٨-١", part: 1, title: "الحبليات: الأسماك والبرمائيات والزواحف", pages: "٧٠–٧٣", status: "html", file: "lessons/L09.tch.html" },
    { id: "L10", unit: 8,  code: "٨-١", part: 2, title: "الحبليات: الأسماك والبرمائيات والزواحف", pages: "٧٣–٧٨", status: "html", file: "lessons/L10.tch.html" },
    { id: "L11", unit: 8,  code: "٨-٢", part: 1, title: "الطيور والثدييات", pages: "٧٩–٨١", status: "html", file: "lessons/L11.tch.html" },
    { id: "L12", unit: 8,  code: "٨-٢", part: 2, title: "الطيور والثدييات", pages: "٨٢–٨٧", status: "html", file: "lessons/L12.tch.html" },
    { id: "L13", unit: 9,  code: "٩-١", part: 1, title: "صفائح الأرض المتحركة", pages: "١٠٠–١٠٢", status: "html", file: "lessons/L13.tch.html" },
    { id: "L14", unit: 9,  code: "٩-١", part: 2, title: "صفائح الأرض المتحركة", pages: "١٠٣–١٠٦", status: "html", file: "lessons/L14.tch.html" },
    { id: "L15", unit: 9,  code: "٩-٢", part: 1, title: "التجوية والتعرية", pages: "١٠٨–١١١", status: "html", file: "lessons/L15.tch.html" },
    { id: "L16", unit: 9,  code: "٩-٢", part: 2, title: "التجوية والتعرية", pages: "١١٢–١١٦", status: "html", file: "lessons/L16.tch.html" },
    { id: "L17", unit: 10, code: "١٠-١", part: 1, title: "الطاقة وتحولاتها", pages: "١٣٠–١٣٤", status: "html", file: "lessons/L17.tch.html" },
    { id: "L18", unit: 10, code: "١٠-١", part: 2, title: "الطاقة وتحولاتها", pages: "١٣٥–١٣٩", status: "html", file: "lessons/L18.tch.html" },
    { id: "L19", unit: 10, code: "١٠-٢", part: 1, title: "مصادر الطاقة", pages: "١٤٠–١٤٣", status: "html", file: "lessons/L19.tch.html" },
    { id: "L20", unit: 10, code: "١٠-٢", part: 2, title: "مصادر الطاقة", pages: "١٤٤–١٤٦", status: "html", file: "lessons/L20.tch.html" }
  ]
};

/* الدروس التي لها بنك أسئلة وواجبان (تُحدَّث تلقائيًا بالأمر tools/bankgen.py ثم tools/setbanks.py) */
CUR.banks = ["L01","L02","L03","L04","L05","L06","L07","L08","L09","L10","L11","L12","L13","L14","L15","L16","L17","L18","L19","L20"];
