/* =====================================================
   pf-core.js — نواة صفحات المنصة: الموجّه، الإطار، الرئيسية، الخريطة، الألعاب، البحث
   يعتمد على: engine.js (W.SCI) و curriculum.js و data/platform-data.js
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document;
  const PF = W.PF = { routes: {} };
  let S, h, rc, toAr;
  const init = () => { if (S) return; S = W.SCI; h = S.h; rc = S.rc; toAr = S.toAr; Object.assign(PF, { S, h, rc, toAr }); };

  /* ---------- التخزين المحلي (محاط بمعالجة الأخطاء داخل SCI.store) ---------- */
  const get = (k, d) => W.SCI.store.get('pf:' + k, d), set = (k, v) => W.SCI.store.set('pf:' + k, v);
  PF.get = get; PF.set = set;
  const CUR = () => W.CURRICULUM, PD = () => W.PLATDATA || {};
  const READY = () => CUR().lessons.filter(l => l.status === 'ready');
  PF.CUR = CUR; PF.PD = PD; PF.READY = READY;
  PF.unit = id => CUR().units.find(u => u.id === id);
  PF.info = id => CUR().lessons.find(l => l.id === id);
  PF.reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches || D.documentElement.classList.contains('pf-still');
  PF.esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  PF.strip = s => String(s || '').replace(/<[^>]+>/g, '').replace(/[{}]/g, '');
  PF.today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  PF.week = () => { const d = new Date(); const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day); const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return t.getUTCFullYear() * 100 + Math.ceil(((t - y0) / 864e5 + 1) / 7); };
  PF.seeded = (arr, seed) => { const r = arr.slice(); let s = seed % 2147483647 || 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  PF.shuffle = a => PF.seeded(a, (Math.random() * 1e9) | 0);

  /* ---------- تحميل ملفات الدروس ---------- */
  const loading = {};
  PF.lesson = id => {
    if (W.LESSONS && W.LESSONS[id]) return Promise.resolve(W.LESSONS[id]);
    if (!loading[id]) loading[id] = new Promise((ok, no) => { const s = D.createElement('script'); s.src = 'data/' + id + '.js'; s.onload = () => W.LESSONS[id] ? ok(W.LESSONS[id]) : no(new Error('ملف الدرس فارغ')); s.onerror = () => no(new Error('تعذّر تحميل ' + id)); D.head.append(s); });
    return loading[id];
  };
  PF.allLessons = () => Promise.all(READY().map(l => PF.lesson(l.id).catch(() => null))).then(a => a.filter(Boolean));

  /* ---------- الموجّه ---------- */
  W.PLAT = {
    route(p) {
      init(); D.body.classList.remove('pf-cur-hide');
      const key = p[0] || 'home';
      if (p.length >= 2 && /^L\d\d$/.test(p[0]) && /^\d+$/.test(p[1])) { PF.trackLast(p[0], +p[1]); return false; }
      if (/^L\d\d$/.test(key) && !p[1]) { PF.trackLast(key, 1); return false; }
      const r = PF.routes[key];
      if (!r) return false;
      const fail = e => { console.error(e); PF.page('تعذّر فتح الصفحة', h('div', { class: 'pf-card' }, '⚠️ حدث خطأ أثناء فتح هذه الصفحة. أعد المحاولة أو ارجع للرئيسية. ', PF.btn('🏠 الرئيسية', '#/', 'pri'))); };
      try { const out = r(p.slice(1)); if (out && out.catch) out.catch(fail); } catch (e) { fail(e); }
      return true;
    }
  };
  PF.trackLast = (id, n) => { set('last', { id, n, t: Date.now() }); const v = get('visited', {}); v[id] = Math.max(v[id] || 0, n); set('visited', v); };
  /* الشريحة الحالية تُحدَّث بـ replaceState داخل المشغّل، فنلتقطها هنا */
  const rs = history.replaceState;
  history.replaceState = function (a, b, url) { const r = rs.apply(this, arguments); try { const m = String(url || '').match(/#\/(L\d\d)\/(\d+)$/); if (m) PF.trackLast(m[1], +m[2]); } catch (e) { } return r; };

  /* ---------- الإطار العام للصفحات ---------- */
  /* أيقونات خطية موحّدة للواجهة الرسمية (24×24، تأخذ لون النص) */
  const IC = {
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
    book: '<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 21V5"/><path d="M8 7h7M8 11h7"/>',
    game: '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10v5M4.5 12.5h5"/><circle cx="15.5" cy="11.5" r="1"/><circle cx="18" cy="14" r="1"/>',
    flask: '<path d="M9 3h6M10 3v6L4.5 18.5A2 2 0 006.2 21h11.6a2 2 0 001.7-2.5L14 9V3"/><path d="M7 15h10"/>',
    teach: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/><path d="M7 12l3-3 2 2 4-4"/>',
    more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
    play: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5l6 3.5-6 3.5z"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    sum: '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><path d="M13 17h8M17 13v8"/>',
    img: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
    dict: '<path d="M4 4h10a4 4 0 014 4v12H8a4 4 0 01-4-4z"/><path d="M8 9h6M8 13h4"/>',
    pin: '<path d="M12 21s-7-6.3-7-11a7 7 0 0114 0c0 4.7-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    medal: '<circle cx="12" cy="15" r="6"/><path d="M8.5 3h7l-2 6.5h-3z"/><path d="M12 12.5v5"/>',
    tools: '<path d="M14.5 6.5a4 4 0 00-5.6 5.1L3 17.5 6.5 21l5.9-5.9a4 4 0 005.1-5.6l-2.6 2.6-2.4-.6-.6-2.4z"/>',
    guide: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    a11y: '<circle cx="12" cy="4.5" r="1.8"/><path d="M5 8l7 1.5L19 8M12 9.5V14l-3 6M12 14l3 6"/>',
    sound: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/>',
    mute: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/>'
  };
  PF.icon = (k, cls) => h('i', { class: 'pf-ico' + (cls ? ' ' + cls : ''), 'aria-hidden': 'true', html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (IC[k] || IC.info) + '</svg>' });
  /* التنقل الرئيسي: خمسة روابط + «المزيد» */
  const NAV = [['#/', 'home', 'الرئيسية'], ['#/map', 'book', 'الدروس'], ['#/games', 'game', 'الألعاب'], ['#/lab', 'flask', 'المختبر'], ['#/teacher', 'teach', 'للمعلم']];
  const MORE = [['#/vip', 'medal', 'إصدار الزيارات (المعيار الذهبي)'], ['#/cases', 'guide', 'ملفات التحقيق العلمي'], ['#/timss', 'chart', 'ميدان TIMSS الدولي'], ['#/museum', 'img', 'المتحف العلمي ثلاثي الأبعاد'], ['#/events', 'medal', 'ساحة البطولات والكأس'], ['#/cram', 'shield', 'غرفة الإنقاذ ليلة الاختبار'], ['#/sense', 'flask', 'مختبر الحساسات (قياس حقيقي)'], ['#/mis', 'guide', 'كاشف المفاهيم الخاطئة'], ['#/exam', 'chart', 'صانع الاختبارات وجدول المواصفات'], ['#/collect', 'tools', 'جمع النتائج برمز QR'], ['#/groups', 'tools', 'المجموعات والسحب العادل'], ['#/pace', 'chart', 'خريطة سير المنهج'], ['#/diff', 'guide', 'التعليم المتمايز'], ['#/stem', 'flask', 'مشاريع STEM'], ['#/safety', 'shield', 'رخصة السلامة في المختبر'], ['#/illus', 'sum', 'الإنفوجرافيك المصوّر (كتيّب لكل درس)'], ['#/films', 'img', 'فيلم الدرس في دقيقة'], ['#/scale', 'img', 'مقياس الكون والعلوم'], ['#/summaries', 'sum', 'الملخصات الصورية'], ['#/info', 'img', 'الإنفوجرافيك'], ['#/glossary', 'dict', 'القاموس المصوّر'], ['#/atlas', 'pin', 'أطلس البحرين العلمي'], ['#/me', 'medal', 'إنجازاتي'], ['#/motion', 'game', 'لكل درس لعبة (ألعاب حركية)'], ['#/world', 'pin', 'مستكشف ٢٠٣٠ (لعبة ثلاثية الأبعاد)'], ['#/impact', 'chart', 'مؤشرات أثر التعلم'], ['#/tools', 'tools', 'أدوات المعلم الذكية'], ['#/about', 'info', 'عن المبادرة'], ['#/how', 'guide', 'كيف تُستخدم المنصة؟'], ['#/privacy', 'shield', 'الخصوصية والأمان']];
  const ALLNAV = NAV.concat(MORE);
  PF.NAV = ALLNAV;
  /* صفحات الهوية الرسمية الفاتحة (ما لم يختر المستخدم الوضع الليلي صراحةً) */
  const LIGHT = ['home', 'about', 'how', 'privacy', 'impact', 'teacher', 'report', 'plans', 'tools', 'guide', 'tguide', 'ready', 'map'];
  PF.levels = [[0, 'مستكشف', '🧭'], [300, 'باحث', '🔍'], [900, 'عالم', '🔬'], [2000, 'مخترع', '💡']];
  PF.level = xp => { let i = 0; PF.levels.forEach((l, k) => { if (xp >= l[0]) i = k; }); const cur = PF.levels[i], nx = PF.levels[i + 1]; return { i, name: cur[1], e: cur[2], next: nx ? nx[0] : null, base: cur[0], pct: nx ? Math.round((xp - cur[0]) / (nx[0] - cur[0]) * 100) : 100 }; };

  PF.page = function (title, ...content) {
    init();
    D.title = title === CUR().title ? CUR().title + ' | ' + CUR().school : title + ' — ' + CUR().title;
    const here = location.hash.split('/').slice(0, 2).join('/') || '#/';
    const rkey = (location.hash.split('/')[1] || 'home') || 'home';
    const xp = get('xp', 0), lv = PF.level(xp);
    const srch = h('input', { class: 'pf-search', type: 'search', placeholder: 'ابحث في الدروس والمصطلحات…', 'aria-label': 'بحث شامل' });
    const res = h('div', { class: 'pf-sres', hidden: true });
    srch.addEventListener('input', () => PF.search(srch.value, res));
    srch.addEventListener('keydown', e => { if (e.key === 'Escape') { srch.value = ''; res.hidden = true; } if (e.key === 'Enter') { const a = res.querySelector('a'); a && (location.hash = a.getAttribute('href')); } });
    const isOn = n => n[0] === here || (n[0] === '#/' && (here === '#' || here === '#/'));
    const moreOn = MORE.some(isOn);
    const menu = h('div', { class: 'pf-more-m', hidden: true, role: 'menu' }, MORE.map(n => h('a', { href: n[0], role: 'menuitem', class: isOn(n) ? 'on' : '' }, PF.icon(n[1]), n[2])));
    const moreBtn = h('button', { class: 'pf-more-b' + (moreOn ? ' on' : ''), type: 'button', 'aria-haspopup': 'true', 'aria-expanded': 'false', onclick: e => { e.stopPropagation(); menu.hidden = !menu.hidden; moreBtn.setAttribute('aria-expanded', String(!menu.hidden)); } }, PF.icon('more'), 'المزيد');
    D.addEventListener('click', () => { menu.hidden = true; moreBtn.setAttribute('aria-expanded', 'false'); }, { once: true });
    const snd = () => S.soundOn ? S.soundOn() : true;
    const sbtn = h('button', { class: 'pf-ib', type: 'button', title: 'الصوت', 'aria-label': 'تشغيل الصوت أو كتمه', onclick: () => { const on = !snd(); S.setSound && S.setSound(on); if (W.GM && GM.isMuted && GM.isMuted() === on) GM.toggleMute(); rc(sbtn, PF.icon(on ? 'sound' : 'mute')); S.toast(on ? 'الصوت مُفعّل' : 'الصوت مكتوم'); } }, PF.icon(snd() ? 'sound' : 'mute'));
    const top = h('header', { class: 'pf-top' },
      h('a', { class: 'pf-brand', href: '#/', 'aria-label': 'الصفحة الرئيسية' }, h('img', { src: W.MOE_LOGO || '', alt: 'مملكة البحرين — وزارة التربية والتعليم' }), h('span', null, h('b', null, CUR().title), h('small', null, CUR().school))),
      h('nav', { class: 'pf-nav', 'aria-label': 'التنقل الرئيسي' }, NAV.map(n => h('a', { href: n[0], class: isOn(n) ? 'on' : '' }, PF.icon(n[1]), n[2])), h('div', { class: 'pf-more' }, moreBtn, menu)),
      h('a', { class: 'pf-tourb', href: '#/tour', title: 'جولة تعريفية سريعة بالمنصة' }, PF.icon('play'), h('span', null, 'جولة العرض')),
      h('div', { class: 'pf-sw' }, srch, res),
      xp > 0 ? h('a', { class: 'pf-xp', href: '#/me', title: 'نقاط الخبرة' }, lv.e + ' ' + lv.name + ' | ', h('b', null, toAr(xp)), ' نقطة') : null,
      sbtn,
      h('button', { class: 'pf-ib pf-ib-x', type: 'button', title: 'إعدادات القراءة والوصول', 'aria-label': 'إعدادات القراءة والوصول', onclick: () => PF.a11y && PF.a11y() }, PF.icon('a11y')),
      h('button', { class: 'pf-ib pf-ib-x', type: 'button', title: 'الوضع الليلي/النهاري', 'aria-label': 'الوضع الليلي/النهاري', onclick: () => { const cur = D.querySelector('.pf.pf-light') || D.documentElement.dataset.theme === 'light'; const t = cur ? 'dark' : 'light'; S.store.set('theme', t); D.documentElement.dataset.theme = t; W.PLAT.route(location.hash.replace(/^#\/?/, '').split('/').filter(Boolean)); } }, PF.icon('sun')));
    const bottom = h('nav', { class: 'pf-bottom', 'aria-label': 'تنقل الجوال' },
      [['#/', 'home', 'الرئيسية'], ['#/map', 'book', 'الدروس'], ['#/games', 'game', 'الألعاب'], ['#/tour', 'play', 'جولة'], ['#/more', 'more', 'المزيد']].map(n => h('a', { href: n[0], class: isOn(n) ? 'on' : '' }, PF.icon(n[1]), n[2])));
    const main = h('main', { class: 'pf-main', id: 'pf-main' }, content);
    const c = CUR(), yr = toAr(new Date().getFullYear());
    const foot = h('footer', { class: 'pf-foot' },
      h('div', { class: 'pf-foot-in' },
        h('div', { class: 'pf-foot-id' }, h('img', { src: W.MOE_LOGO || '', alt: '' }), h('div', null, h('b', null, c.title), h('span', null, c.subject + ' — ' + c.grade), h('span', null, c.school), h('span', null, 'إعداد: ' + c.teacher))),
        h('nav', { class: 'pf-foot-l', 'aria-label': 'روابط تعريفية' }, h('b', null, 'عن المنصة'), [['#/about', 'عن المبادرة'], ['#/how', 'كيف تُستخدم المنصة؟'], ['#/privacy', 'الخصوصية والأمان'], ['#/tguide', 'دليل المعلم السريع']].map(x => h('a', { href: x[0] }, x[1]))),
        h('nav', { class: 'pf-foot-l', 'aria-label': 'روابط سريعة' }, h('b', null, 'روابط سريعة'), [['#/map', 'دروس المنهج'], ['#/games', 'الألعاب'], ['#/impact', 'مؤشرات أثر التعلم'], ['#/tour', 'جولة العرض']].map(x => h('a', { href: x[0] }, x[1])))),
      h('div', { class: 'pf-foot-b' }, h('span', null, c.ministry), h('span', null, '© ' + yr + ' ' + c.teacher)));
    const explicit = S.store.get('theme', null);
    const light = explicit === 'light' || (explicit !== 'dark' && LIGHT.includes(rkey));
    const root = h('div', { class: 'pf' + (light ? ' pf-light' : '') }, h('a', { class: 'pf-skip', href: '#pf-main', onclick: e => { e.preventDefault(); main.focus && main.setAttribute('tabindex', '-1'); main.focus(); } }, 'انتقل إلى المحتوى'), top, main, foot, bottom);
    rc(S.app, root);
    S.arabize(main);
    PF.reveal(main);
    return main;
  };
  /* صفحة «المزيد» للجوال */
  PF.routes.more = () => PF.page('المزيد', PF.head('المزيد', 'كل أقسام المنصة', ''), h('div', { class: 'pf-morelist' }, ALLNAV.map(n => h('a', { href: n[0], class: 'pf-card' }, PF.icon(n[1]), h('b', null, n[2]))),
    h('button', { type: 'button', class: 'pf-card', onclick: () => PF.a11y && PF.a11y() }, PF.icon('a11y'), h('b', null, 'إعدادات القراءة والوصول')),
    h('button', { type: 'button', class: 'pf-card', onclick: () => { const t = D.querySelector('.pf.pf-light') ? 'dark' : 'light'; S.store.set('theme', t); D.documentElement.dataset.theme = t; PF.routes.more(); } }, PF.icon('sun'), h('b', null, 'الوضع الليلي/النهاري'))));
  /* كشف تدريجي للعناصر عند التمرير */
  PF.reveal = root => {
    const els = root.querySelectorAll('.pf-rv'); if (!('IntersectionObserver' in W) || PF.reduced()) { els.forEach(e => e.classList.add('in')); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
    els.forEach(e => io.observe(e));
  };
  PF.head = (kicker, title, sub, color) => h('section', { class: 'pf-head pf-rv', style: color ? '--hc:' + color : '' }, h('span', { class: 'pf-kick' }, kicker), h('h1', null, title), sub ? h('p', { html: sub }) : null);
  PF.chip = (t, c) => h('span', { class: 'pf-chip', style: c ? '--cc:' + c : '' }, t);
  PF.btn = (label, href, cls = '') => h('a', { class: 'pf-btn ' + cls, href }, label);
  PF.act = (label, fn, cls = '') => h('button', { class: 'pf-btn ' + cls, onclick: fn, type: 'button' }, label);

  /* ---------- البحث الشامل ---------- */
  PF.search = async (q, box) => {
    q = S.norm(q); if (q.length < 2) { box.hidden = true; return; }
    const out = [];
    CUR().lessons.forEach(l => { if (S.norm(l.title + ' ' + l.code).includes(q)) out.push(['📘', 'الدرس ' + l.code + ' ' + (l.part || '') + ': ' + l.title, l.status === 'ready' ? '#/' + l.id + '/1' : '#/map']); });
    ALLNAV.forEach(n => { if (S.norm(n[2]).includes(q)) out.push(['🔗', n[2], n[0]]); });
    const ls = await PF.allLessons();
    ls.forEach(L => ((L.visualSummary || {}).defs || []).forEach(d => { const en = (PD().glossary[d.t] || [])[0] || ''; if (S.norm(d.t + ' ' + en + ' ' + d.d).includes(q)) out.push(['🔤', d.t + (en ? ' — ' + en : ''), '#/glossary/' + encodeURIComponent(d.t)]); }));
    rc(box, out.length ? out.slice(0, 9).map(o => h('a', { href: o[2], onclick: () => { box.hidden = true; } }, h('span', null, o[0]), o[1])) : h('div', { class: 'pf-sno' }, 'لا نتائج… جرّب كلمة أخرى'));
    box.hidden = false;
  };

  /* ---------- الإتقان والتقدّم ---------- */
  /* نسبة إتقان كل هدف: من التدريب الفردي (آخر إجابة لكل سؤال) ومن نتائج الواجبات المحفوظة على الجهاز */
  PF.mastery = (id) => {
    const qres = get('qres', {}), r = { g1: { ok: 0, n: 0 }, g2: { ok: 0, n: 0 } };
    Object.keys(qres).forEach(k => { const [lid, , obj] = k.split('|'); if (lid !== id || !r[obj]) return; r[obj].n++; if (qres[k][2]) r[obj].ok++; });
    const hw = S.store.get('results', []).filter(x => x.lesson === id);
    hw.forEach(x => { const o = 'g' + (x.part === 2 || x.part === '2' ? 2 : 1); if (x.total) { r[o].n += x.total; r[o].ok += x.correct || 0; } });
    const st = o => o.n === 0 ? { s: 'none', p: 0, t: 'لم يبدأ', i: '⚪' } : (o.ok / o.n >= .8 && o.n >= 3) ? { s: 'ok', p: Math.round(o.ok / o.n * 100), t: 'مُتقَن', i: '✅' } : { s: 'rev', p: Math.round(o.ok / o.n * 100), t: 'يحتاج مراجعة', i: '🟡' };
    const a = st(r.g1), b = st(r.g2);
    return { g1: a, g2: b, pct: Math.round((a.p + b.p) / 2), done: a.s === 'ok' && b.s === 'ok' };
  };
  PF.addXP = n => { const x = get('xp', 0) + n; set('xp', x); return x; };
  PF.badge = (id, name) => { const b = get('badges', {}); if (b[id]) return false; b[id] = PF.today(); set('badges', b); S.toast('🏅 وسام جديد: ' + name, 'ok'); S.sfx.win(); return true; };

  PF.feats = () => h('section', { class: 'of-feats' },
      h('a', { class: 'of-feat mv', href: '#/motion' }, h('span', { class: 'of-feat-k' }, 'مبادرة تعليمية'), h('b', null, 'لكل درس ', h('em', null, 'لعبة')), h('p', null, 'ألعاب حركية مرتبطة بهدفي كل حصة: جري وقفز وتسديد ومتاهة وطيران… ١٣ نوعاً، فردي أو ٦ مجموعات.'), h('span', { class: 'of-feat-i' }, '🏃 🐸 ⚽ 🏀 🎯 🐝'), h('i', null, 'العب الآن ←')),
      h('a', { class: 'of-feat wd', href: '#/world' }, h('span', { class: 'of-feat-k' }, 'لعبة ثلاثية الأبعاد'), h('b', null, 'مستكشف ', h('em', null, '٢٠٣٠')), h('p', null, 'رحلة بالدراجة والسيارة الكهربائية والطائرة بين معالم البحرين، وسبع مهمات لأهداف التنمية المستدامة.'), h('span', { class: 'of-feat-i' }, '🚲 🚗 ✈️ 🌳 ♻️ 💧'), h('i', null, 'انطلق ←')));
  /* ======================= الرئيسية ======================= */
  PF.routes.home = () => {
    const c = CUR(), last = get('last', null), lastInfo = last && PF.info(last.id);
    const todayId = get('todayLesson', '') || (READY().find(l => !PF.mastery(l.id).done) || READY()[0] || {}).id;
    const tInfo = PF.info(todayId);
    const days = get('days', []), dailyDone = days.includes(PF.today());
    const streak = (() => { let n = 0; const d = new Date(); for (; ;) { const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); if (days.includes(k)) { n++; d.setDate(d.getDate() - 1); } else if (n === 0 && k === PF.today()) { d.setDate(d.getDate() - 1); } else break; } return n; })();
    const cv = h('canvas', { class: 'pf-hero-cv', 'aria-hidden': 'true' });
    const nL = READY().length, nGames = nL * 9, nQ = nL * 48;
    const stat = (n, t) => h('div', { class: 'of-stat' }, h('b', null, toAr(n)), h('span', null, t));
    const entry = (href, ic, t, d, cls) => h('a', { class: 'of-entry ' + (cls || ''), href }, PF.icon(ic), h('span', null, h('b', null, t), h('small', null, d)));
    const sim = h('div', { class: 'of-sim' });
    const hero = h('section', { class: 'of-hero' }, cv,
      h('div', { class: 'of-hero-in' },
        h('div', { class: 'of-hero-txt' },
          h('span', { class: 'of-kick' }, 'مبادرة تعليمية رقمية | ' + c.subject + ' — ' + c.grade + ' — ' + c.term),
          h('h1', { class: 'of-hero-t' }, c.title),
          h('p', { class: 'of-hero-p' }, 'كل درس في الفصل يتحول إلى حصة تفاعلية، وألعاب تقيس فهم كل هدف، ومتابعة تُظهر للمعلم من أتقن ومن يحتاج دعماً.'),
          h('div', { class: 'of-stats' }, stat(nL, 'درساً تفاعلياً'), stat(nQ, 'سؤالاً مؤلَّفاً'), stat(nGames, 'لعبة تعليمية'), stat(nL, 'خطة درس')),
          h('div', { class: 'of-entries' },
            entry('#/map', 'book', 'أنا طالب', 'ابدأ درسك والعب وتابع إتقانك', 'st'),
            entry('#/teacher', 'teach', 'أنا معلم', 'حصص وخطط ومتابعة النتائج', 'tc'),
            entry('#/tour', 'play', 'أنا زائر', 'جولة عرض في ٣ دقائق', 'vs')),
          h('p', { class: 'of-who' }, h('b', null, c.teacher), ' — ', c.school)),
        sim));
    const quick = [['#/map', 'book', 'خريطة المنهج', 'الوحدات والدروس كاملة'], ['#/games', 'game', 'الألعاب', '٨ ألعاب لكل درس وواجب معركة'], ['#/lab', 'flask', 'المختبر الافتراضي', 'غيّر المتغير وشاهد النتيجة'], ['#/summaries', 'sum', 'الملخصات الصورية', 'لكل درس ولكل وحدة'],
      ['#/glossary', 'dict', 'القاموس المصوّر', 'تعريف وصورة ونطق'], ['#/atlas', 'pin', 'أطلس البحرين العلمي', 'العلوم في أماكن من بلدي'], ['#/impact', 'chart', 'مؤشرات أثر التعلم', 'كيف نقيس تقدّم الطالب'], ['#/guest', 'star', 'تحدي ضيف الشرف', '٥ أسئلة في ٦٠ ثانية']];
    const tl = h('section', { class: 'of-quick' }, quick.map((t, i) => h('a', { class: 'of-qt pf-rv', href: t[0], style: '--d:' + (i * 40) + 'ms' }, PF.icon(t[1]), h('b', null, t[2]), h('small', null, t[3]))));
    const mine = lastInfo || dailyDone || streak ? h('section', { class: 'pf-row3' },
      h('article', { class: 'pf-card pf-rv pf-feat', style: '--fc:#22d3ee' }, h('span', { class: 'pf-kick' }, 'تابع من حيث توقفت'),
        lastInfo ? [h('h3', null, 'الدرس ' + lastInfo.code + ' ' + (lastInfo.part || '') + ': ' + lastInfo.title), h('p', null, 'وقفت عند الشريحة ' + toAr(last.n)), PF.btn('أكمل الآن', '#/' + last.id + '/' + last.n, 'pri')]
          : [h('h3', null, 'اختر درساً وابدأ'), PF.btn('افتح الخريطة', '#/map', 'pri')]),
      h('article', { class: 'pf-card pf-rv pf-feat', style: '--fc:#fbbf24' }, h('span', { class: 'pf-kick' }, 'درس اليوم'),
        tInfo ? [h('h3', null, 'الدرس ' + tInfo.code + ' ' + (tInfo.part || '') + ': ' + tInfo.title), h('div', { class: 'pf-acts' }, PF.btn('ابدأ الحصة', '#/' + tInfo.id + '/1', 'pri'), PF.btn('تدرّب', '#/play/chain/' + tInfo.id))] : null),
      h('article', { class: 'pf-card pf-rv pf-feat', style: '--fc:#f472b6' }, h('span', { class: 'pf-kick' }, 'التحدي اليومي'),
        h('h3', null, dailyDone ? 'أنجزت تحدي اليوم ✅' : '٣ أسئلة اليوم تبني عادة المراجعة'), h('p', null, 'سلسلة أيامك: ', h('b', null, toAr(streak) + ' يوم')),
        h('div', { class: 'pf-acts' }, PF.btn(dailyDone ? 'أعد المحاولة' : 'تحدي اليوم', '#/play/daily/all', 'pri'), PF.btn('تحدّي الأسبوع', '#/play/weekly/all')))) : null;
    const feats = PF.feats();
    const main = PF.page(c.title, hero, feats, h('h2', { class: 'pf-sec' }, 'أقسام المنصة'), tl, mine,
      h('div', { class: 'of-center' }, PF.btn('عرض خريطة المنهج كاملة', '#/map', 'pri big')));
    PF.waveSim && PF.waveSim(sim);
    PF.heroCanvas(cv, c.units.filter(u => READY().some(l => l.unit === u.id)).flatMap(u => [u.color, u.color2]));
  };
  PF.lessonCard = (l, u) => {
    const ready = l.status === 'ready', m = ready ? PF.mastery(l.id) : null, hasLab = W.LABS && (W.LABS[l.id] || (W.LABS.ch6links || {})[l.id]);
    return h('article', { class: 'pf-lc' + (ready ? '' : ' soon'), style: `--uc:${u.color}` },
      h('div', { class: 'pf-lcov' }, l.cover ? h('img', { src: l.cover, alt: l.title, loading: 'lazy' }) : h('div', { class: 'pf-lcph' }, '🔬'), h('span', { class: 'pf-lcode' }, 'الدرس ' + l.code + (l.part ? ' | ' + l.part : '')), ready ? null : h('span', { class: 'pf-soon' }, 'قريباً')),
      h('div', { class: 'pf-lcb' }, h('h3', null, l.title),
        h('div', { class: 'pf-meta' }, PF.chip('📖 ص ' + l.pages), PF.chip('🎯 ' + toAr(l.objectives || 2) + ' أهداف'), PF.chip('⏱ ٤٠ د')),
        ready ? h('div', { class: 'pf-prog', title: 'نسبة الإتقان' }, h('i', { style: 'width:' + m.pct + '%' }), h('span', null, 'الإتقان ' + toAr(m.pct) + '٪')) : null,
        ready ? h('div', { class: 'pf-acts' }, PF.btn('▶️ ابدأ الحصة', '#/' + l.id + '/1', 'pri'), PF.btn('🎮 ألعاب الدرس', '#/gm/' + l.id), PF.btn('📝 الواجب', '#/' + l.id + '/hw/1')) : null,
        ready ? h('details', { class: 'pf-lmore' }, h('summary', null, 'المزيد من موارد الدرس'), h('div', { class: 'pf-acts' }, PF.btn('🗂️ الملخص', '#/' + l.id + '/summary'), PF.btn('🖼️ إنفوجرافيك', '#/info/' + l.id), hasLab ? PF.btn('🧪 المختبر', '#/lab/' + l.id) : null,
          PF.btn('📱 تعلّم ذاتي', '#/self/' + l.id), PF.btn('🎯 تدرّب', '#/play/chain/' + l.id), PF.btn('🎯 سين جيم', '#/sj/' + l.id), PF.btn('🖨️ أوراق العمل', '#/' + l.id + '/ws'), PF.btn('🏃 لعبة الحصة الحركية', '#/motion/' + l.id), PF.btn('📋 خطة الدرس', '#/plans/' + l.id))) : null));
  };

  /* المشهد الافتتاحي الحي: جسيمات وروابط تتفاعل مع الفأرة بهدوء */
  PF.heroCanvas = (cv, cols) => {
    const ctx = cv.getContext('2d'); let w, hh, dpr = Math.min(devicePixelRatio || 1, 2), mx = -1e4, my = -1e4, raf, alive = true;
    const N = innerWidth < 700 ? 46 : 95;
    const ps = Array.from({ length: N }, (_, i) => ({ x: Math.random(), y: Math.random(), vx: (Math.random() - .5) * .0006, vy: (Math.random() - .5) * .0006, r: 1.5 + Math.random() * 3.2, c: cols[i % cols.length] || '#22d3ee' }));
    const size = () => { const r = cv.getBoundingClientRect(); w = r.width; hh = r.height; cv.width = w * dpr; cv.height = hh * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    const draw = () => {
      if (!alive || !cv.isConnected) { alive = false; return; }
      ctx.clearRect(0, 0, w, hh);
      ps.forEach(p => { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > 1) p.vx *= -1; if (p.y < 0 || p.y > 1) p.vy *= -1;
        const dx = p.x * w - mx, dy = p.y * hh - my, d = Math.hypot(dx, dy); if (d < 160) { p.x += dx / d * .0009; p.y += dy / d * .0009; } });
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const a = ps[i], b = ps[j], d = Math.hypot((a.x - b.x) * w, (a.y - b.y) * hh); if (d < 130) { ctx.strokeStyle = a.c; ctx.globalAlpha = (1 - d / 130) * .35; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x * w, a.y * hh); ctx.lineTo(b.x * w, b.y * hh); ctx.stroke(); } }
      ps.forEach(p => { ctx.globalAlpha = .9; const g = ctx.createRadialGradient(p.x * w, p.y * hh, 0, p.x * w, p.y * hh, p.r * 3); g.addColorStop(0, '#fff'); g.addColorStop(.35, p.c); g.addColorStop(1, 'transparent'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x * w, p.y * hh, p.r * 3, 0, 7); ctx.fill(); });
      ctx.globalAlpha = 1;
      if (!PF.reduced()) raf = requestAnimationFrame(draw);
    };
    size(); draw();
    const onMove = e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; };
    cv.parentElement.addEventListener('pointermove', onMove); W.addEventListener('resize', size);
    /* إيقاف الحساب عندما يختفي المشهد عن الشاشة */
    if ('IntersectionObserver' in W) new IntersectionObserver(es => { const v = es[0].isIntersecting; if (v && !raf && alive && !PF.reduced()) draw(); if (!v) { cancelAnimationFrame(raf); raf = 0; } }).observe(cv);
    S.onCleanup(() => { alive = false; cancelAnimationFrame(raf); W.removeEventListener('resize', size); });
  };

  /* ======================= خريطة المنهج ======================= */
  PF.routes.map = () => {
    const c = CUR(); const units = c.units;
    const W0 = 1200, rowH = 300, H0 = units.length * rowH + 120;
    let svg = `<svg viewBox="0 0 ${W0} ${H0}" class="pf-mapsvg" role="img" aria-label="خريطة المنهج"><defs><linearGradient id="mpg" x1="0" y1="0" x2="0" y2="1">${units.map((u, i) => `<stop offset="${i / (units.length - 1)}" stop-color="${u.color}"/>`).join('')}</linearGradient><filter id="mglow"><feGaussianBlur stdDeviation="6"/></filter></defs>`;
    const pts = [];
    units.forEach((u, ui) => { const ls = c.lessons.filter(l => l.unit === u.id); const y = 120 + ui * rowH; const rev = ui % 2 === 1;
      ls.forEach((l, li) => { const x = rev ? 260 + li * 230 : W0 - 260 - li * 230; pts.push({ x, y: y + (li % 2 ? 40 : -10), l, u }); }); });
    let d = `M${pts[0].x + 120} ${pts[0].y}`; pts.forEach((p, i) => { if (i === 0) { d += ` L${p.x} ${p.y}`; return; } const q = pts[i - 1]; d += ` C${q.x + (p.x - q.x) / 2} ${q.y} ${q.x + (p.x - q.x) / 2} ${p.y} ${p.x} ${p.y}`; });
    svg += `<path d="${d}" stroke="url(#mpg)" stroke-width="18" fill="none" opacity=".25" filter="url(#mglow)"/><path d="${d}" stroke="url(#mpg)" stroke-width="6" fill="none" stroke-dasharray="2 16" stroke-linecap="round"><animate attributeName="stroke-dashoffset" from="0" to="-36" dur="1.4s" repeatCount="indefinite"/></path>`;
    units.forEach((u, ui) => { const y = 120 + ui * rowH, x = ui % 2 ? 120 : W0 - 120;
      svg += `<g class="pf-world"><circle cx="${x}" cy="${y + 15}" r="70" fill="${u.color}" opacity=".18"/><circle cx="${x}" cy="${y + 15}" r="52" fill="${u.color}" stroke="${u.color2}" stroke-width="4"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="40" fill="#fff" font-weight="900">${toAr(u.num)}</text><text x="${x}" y="${y + 40}" text-anchor="middle" font-size="16" fill="#fff">الفصل</text>${(() => { const w = u.title.split(' '), half = Math.ceil(w.length / 2), ln = u.title.length > 16 ? [w.slice(0, half).join(' '), w.slice(half).join(' ')] : [u.title]; return ln.map((t, k) => `<text x="${x}" y="${y + 104 + k * 24}" text-anchor="middle" font-size="19" font-weight="800" fill="currentColor">${PF.esc(t)}</text>`).join(''); })()}</g>`; });
    pts.forEach(p => { const ready = p.l.status === 'ready', m = ready ? PF.mastery(p.l.id) : { pct: 0 }, C = 2 * Math.PI * 46;
      svg += `<a href="${ready ? '#/' + p.l.id + '/1' : '#/map'}" class="pf-stn${ready ? '' : ' soon'}" data-id="${p.l.id}"><circle cx="${p.x}" cy="${p.y}" r="58" fill="${p.u.color}" opacity=".16"/><circle cx="${p.x}" cy="${p.y}" r="46" fill="var(--pf-card-solid)" stroke="${p.u.color}" stroke-width="5" opacity="${ready ? 1 : .45}"/>
      ${m.pct > 0 ? `<circle cx="${p.x}" cy="${p.y}" r="46" fill="none" stroke="#4ade80" stroke-width="7" stroke-dasharray="${C * m.pct / 100} ${C}" transform="rotate(-90 ${p.x} ${p.y})" stroke-linecap="round"/>` : ''}
      <text x="${p.x}" y="${p.y - 4}" text-anchor="middle" font-size="22" font-weight="900" fill="currentColor">${toAr(p.l.code)}</text><text x="${p.x}" y="${p.y + 22}" text-anchor="middle" font-size="15" fill="currentColor">${ready ? toAr(m.pct) + '٪' : '🔒'}</text>
      <text x="${p.x}" y="${p.y + 82}" text-anchor="middle" font-size="19" font-weight="700" fill="currentColor">${PF.esc(p.l.title)}${p.l.part ? ' ' + toAr(p.l.part) : ''}</text></a>`; });
    svg += '</svg>';
    const box = h('div', { class: 'pf-card pf-mapbox pf-rv', html: svg });
    box.addEventListener('click', e => { const a = e.target.closest('.pf-stn'); if (!a) return; e.preventDefault(); const l = PF.info(a.dataset.id); if (l.status !== 'ready') return S.toast('هذا الدرس قريباً'); const u = PF.unit(l.unit);
      S.modal('الدرس ' + l.code + ' ' + (l.part || '') + ': ' + l.title, PF.lessonCard(l, u)); });
    PF.page('خريطة المنهج', PF.head('خريطة المنهج', 'رحلتك عبر عوالم العلوم', 'كل فصل عالم، وكل درس محطة. الحلقة الخضراء حول المحطة تبيّن نسبة إتقانك لها.'),
      h('div', { class: 'pf-legend' }, PF.chip('✅ مُتقَن'), PF.chip('🟡 يحتاج مراجعة'), PF.chip('⚪ لم يبدأ'), PF.chip('🔒 قريباً')), box);
  };

  /* ======================= ساحة الألعاب ======================= */
  PF.GT = {
    balloons: ['🎈', 'فرقعة البالونات', 'صح أم خطأ'], millionaire: ['💰', 'من سيربح النقاط؟', 'اختيار من متعدد'], escape: ['🚪', 'غرفة الهروب', 'أقفال وشيفرة'], basket: ['🏀', 'رمية نظيفة', 'اختيار من متعدد'],
    rockets: ['🚀', 'سباق الصواريخ', 'سباق المجموعات'], wheel: ['🎡', 'عجلة الحظ', 'عجلة وتحدٍّ'], match: ['🔗', 'طابِق الأزواج', 'توصيل'], memory: ['🃏', 'لعبة الذاكرة', 'بطاقات مقلوبة'],
    sortcols: ['🧺', 'صنّف بالسحب', 'تصنيف'], order: ['🔢', 'رتّب المراحل', 'تسلسل'], tfrush: ['⚡', 'صح أم خطأ الخاطفة', 'مفاهيم خاطئة'], clues: ['🕵️', 'من أنا؟', 'أدلة تتكشف'],
    doctors: ['🩺', 'اصطد الخطأ: العيادة', 'دقة علمية'], boxes: ['🎁', 'افتح الصندوق', 'مفاجآت'], hotspot: ['🎯', 'صيد الأجزاء', 'وسّم الرسم'], tagdrop: ['🏷️', 'ثبّت الملصقات', 'وسّم الرسم'],
    pickimg: ['🖼️', 'تحدي الصور', 'استنتج من صورة'], story: ['📖', 'المغامرة القصصية', 'تطبيق'], quick: ['❓', 'لغز سريع', 'استنتاج'], stars: ['⭐', 'التحدي التمايزي', 'ثلاثة مستويات']
  };
  PF.SOLO = { millionaire: 'q', basket: 'q', rockets: 'q', wheel: 'q', quick: 'q', clues: 'q', tfrush: 'q', balloons: 'q', boxes: 'q', pickimg: 'q', match: 'pairs', memory: 'pairs', sortcols: 'sort', order: 'order', escape: 'escape', doctors: 'doctors', hotspot: 'hotspot', tagdrop: 'tag', story: 'story', stars: 'stars' };
  const LV = { start: ['تمهيدي', '#fbbf24'], g1: ['الهدف ١', '#22d3ee'], g2: ['الهدف ٢', '#c084fc'], end: ['ختامي', '#4ade80'] };
  PF.routes.games = async () => {
    const st = { u: get('gf:u', 'all'), t: get('gf:t', 'all'), l: get('gf:l', 'all') };
    const list = h('div', { class: 'pf-ggrid' });
    const head = PF.head('ساحة الألعاب', 'كل ألعاب المنهج في مكان واحد', '«وضع الصف» يفتح اللعبة داخل الحصة بالمجموعات ولوحة النقاط، و«وضع فردي» يلعبها الطالب وحده في البيت مع شرح كل إجابة.');
    const solo = h('section', { class: 'pf-row3' },
      [['#/play/chain/all', '👑', 'ملك السلسلة', 'أسئلة متتالية بمضاعف نقاط يرتفع حتى ×٥ مع كل إجابة صحيحة.', '#f59e0b'], ['#/play/cards/all', '🧠', 'البطاقات الذكية', 'تعريفات الدرس؛ البطاقة التي تخطئ فيها تعود إليك أسرع.', '#22d3ee'], ['#/play/mistakes/all', '🔁', 'راجع أخطائي', 'كل سؤال أخطأت فيه في جلسة واحدة حتى تصححه.', '#f472b6']].map(x =>
        h('a', { class: 'pf-card pf-feat pf-rv', href: x[0], style: '--fc:' + x[4] }, h('span', { class: 'pf-big' }, x[1]), h('h3', null, x[2]), h('p', null, x[3]))));
    const filt = h('div', { class: 'pf-filters pf-card' });
    PF.page('ساحة الألعاب', head, PF.feats(), solo, h('h2', { class: 'pf-sec' }, 'ألعاب الدروس'), filt, list);
    const ls = await PF.allLessons();
    const items = [];
    ls.forEach(L => L.slides.forEach((s, i) => { if (PF.GT[s.type]) items.push({ L, s, n: i + 1, info: PF.info(L.meta.id) }); }));
    const sel = (k, opts, lab) => h('label', { class: 'pf-sel' }, lab, h('select', { onchange: e => { st[k] = e.target.value; set('gf:' + k, st[k]); paint(); } }, opts.map(o => h('option', { value: o[0], selected: st[k] === o[0] ? '' : null }, o[1]))));
    rc(filt, sel('u', [['all', 'كل الفصول']].concat(CUR().units.filter(u => READY().some(l => l.unit === u.id)).map(u => [u.id, 'الفصل ' + toAr(u.num) + ': ' + u.title])), '📚 الفصل'),
      sel('t', [['all', 'كل الأنواع']].concat(Object.keys(PF.GT).filter(t => items.some(x => x.s.type === t)).map(t => [t, PF.GT[t][0] + ' ' + PF.GT[t][1]])), '🎲 النوع'),
      sel('l', [['all', 'كل المراحل']].concat(Object.keys(LV).map(k => [k, LV[k][0]])), '📶 المرحلة'), h('span', { class: 'pf-cnt' }));
    let lim = 24;
    function paint(keep) {
      if (!keep) lim = 24;
      const f = items.filter(x => (st.u === 'all' || x.info.unit === st.u) && (st.t === 'all' || x.s.type === st.t) && (st.l === 'all' || x.s.section === st.l));
      filt.querySelector('.pf-cnt').textContent = toAr(f.length) + ' لعبة';
      rc(list, f.slice(0, lim).map(x => { const g = PF.GT[x.s.type], u = PF.unit(x.info.unit), lv = LV[x.s.section] || LV.g1;
        return h('article', { class: 'pf-gc', style: '--uc:' + u.color },
          h('div', { class: 'pf-gci' }, g[0]), h('div', { class: 'pf-gcb' }, h('small', null, g[1] + ' | ' + g[2]), h('h3', { html: PF.strip(x.s.title) }),
            h('div', { class: 'pf-meta' }, PF.chip('الدرس ' + x.info.code + ' ' + (x.info.part || ''), u.color), PF.chip(lv[0], lv[1]))),
          h('div', { class: 'pf-acts' }, PF.btn('👥 وضع الصف', '#/' + x.L.meta.id + '/' + x.n, 'pri sm'), PF.SOLO[x.s.type] ? PF.btn('👤 وضع فردي', '#/play/slide/' + x.L.meta.id + '~' + x.s.id, 'sm') : null)); }),
        f.length > lim ? h('div', { class: 'pf-gmore' }, PF.act('عرض المزيد (' + toAr(Math.min(24, f.length - lim)) + ' من ' + toAr(f.length - lim) + ' متبقية)', () => { lim += 24; paint(true); })) : null);
      S.arabize(list);
    }
    paint();
  };
})();
