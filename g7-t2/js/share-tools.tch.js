/* share-tools.js — زر المشاركة في صفحات الأدوات: رابط ‎#t-…‎ يفتح الصفحة كما يراها الطالب (قبل js/core.js) */
(function () {
  'use strict';
  const W = window, D = document, L = 'L(?:0[1-9]|1\\d|20)';
  /* صفحات الأدوات التي تصلح للطالب */
  const PG = { hw: ['الواجب', L + '-[12]'], info: ['الملخص البصري', L], practice: ['التدريب', '(?:' + L + ')?'], self: ['التعلم الذاتي', '(?:' + L + ')?'], film: ['فيلم الدرس', '(?:' + L + ')?'], booklet: ['الكتيّب المصوّر', '(?:' + L + ')?'], mis: ['كاشف المفاهيم الخاطئة'], timss: ['ميدان TIMSS'], cram: ['غرفة الإنقاذ'], qa: ['سين جيم'], games: ['ألعاب الحصة'], safety: ['رخصة السلامة'], stem: ['بطاقات STEM'], cases: ['ملفات التحقيق', '\\w*'], arena: ['مركز الألعاب العلمية', '(?:lesson-' + L + ')?'], passport: ['جواز السفر'], me: ['إنجازاتي'] };
  const ok = h => { const i = h.indexOf('-'), k = i < 0 ? h : h.slice(0, i), a = i < 0 ? '' : h.slice(i + 1); return Object.hasOwn(PG, k) && new RegExp('^' + (PG[k][1] || '') + '$').test(a) && !(k === 'hw' && !a) && !(k === 'info' && !a); };
  const free = h => ok(h) || /^arena-g-/.test(h), cur = () => location.hash.slice(1);
  const les = id => ((W.CUR || {}).lessons || []).find(l => l.id === id);
  const title = h => { const p = h.split('-'), id = (/L\d\d/.exec(h) || [])[0], m = id && les(id), n = p[0] === 'hw' ? (p[2] === '2' ? 'الواجب الثاني' : 'الواجب الأول') : p[0] === 'arena' && id ? 'ألعاب الدرس' : PG[p[0]][0]; return n + (m ? '، ' + m.title : ''); };
  /* وضع الطالب */
  const student = h => { W.STU = 1; D.documentElement.classList.add('sh-stu'); try { history.replaceState({ stu: 1 }, '', '#' + h); } catch (e) { } };
  const take = () => { if (/^#s-/.test(location.hash)) { location.replace('teacher.html' + location.hash); return; } const m = /^#t-(.+)$/.exec(location.hash); if (!m) return; if (ok(m[1])) student(m[1]); else try { history.replaceState(null, '', '#home'); } catch (e) { } };
  take(); try { if (history.state && history.state.stu && free(cur())) student(cur()); } catch (e) { }
  let last = cur();
  addEventListener('hashchange', e => { take(); if (W.STU && !free(cur())) { e.stopImmediatePropagation(); try { history.replaceState({ stu: 1 }, '', '#' + last); } catch (x) { } return; } last = cur(); });
  D.addEventListener('click', e => { const a = W.STU && e.target.closest && e.target.closest('a[href]'); if (!a) return; const h = a.getAttribute('href'); if (h[0] === '#' ? h !== '#app' && !free(h.slice(1)) : /^(teacher|index|student|tools)(\.tch)?\.html/.test(h)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  const tidy = () => { if (W.STU) D.querySelectorAll('a[href]').forEach(a => { const h = a.getAttribute('href'), no = a.classList.contains('brand') ? false : h[0] === '#' ? h !== '#app' && !free(h.slice(1)) : /^(teacher|index|student|tools)(\.tch)?\.html|^lessons\//.test(h); if (a.classList.contains('sh-hid') !== no) a.classList.toggle('sh-hid', no); }); if (W.STU) D.querySelectorAll('.ar-lh p').forEach(e => { if (/ انسخ الرابط/.test(e.textContent)) e.textContent = e.textContent.replace(/ انسخ الرابط.*$/, ''); }); };
  W.SHARE_CFG = {
    id: '8Wbd8rjKnfCGTEeZtndY3E', name: 'منصة العلوم التفاعلية، الصف الأول الإعدادي', accent: '#1d6796',
    priv: 'يفتحه الطلاب بعد أن تفتح المنصة لهم من زر Share.',
    allow: () => false, title: () => '',
    current: () => { tidy(); return !W.STU && ok(cur()) ? { p: '=t-' + cur(), title: title(cur()) } : null; },
    busy: () => !!D.querySelector('body.in-lesson,body.in-game,body.printing'),
    css: '.sh-stu .sh-hid,.sh-stu .shr,.sh-stu .srch,.sh-stu .foot,.sh-stu .cpy{display:none!important}'
  };
  /* عنوان المنصة الصحيح لأي رابط يُنسخ من هذه الصفحات */
  W.shareLink = h => W.SHARE ? W.SHARE.url('=' + h) : location.href.split('#')[0] + '#' + h;
})();
