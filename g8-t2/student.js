/* نسخة الموقع للطالب: تفتح صفحات الطالب فقط، وتخفي روابط أدوات المعلم وأزرارها (تُحمَّل بعد share.js وقبل المحرك) */
(function () {
  'use strict';
  var W = window, D = document, C = W.SHARE_CFG;
  var MORE = { home: 1, more: 1, how: 1, about: 1, privacy: 1, 404: 1, 'gm-me': 1, s: 1 };
  var segs = function (h) { return (h || '').replace(/^#\/?/, '').split('/').filter(Boolean).map(function (x) { try { return decodeURIComponent(x); } catch (e) { return x; } }); };
  var ok = function (h) { var p = segs(h); return /^#s-/.test(h || '') || MORE[p[0]] === 1 || C.allow(p); };
  var guard = function () { if (!ok(location.hash)) { try { history.replaceState(null, '', '#/'); } catch (e) { } return true; } return false; };
  guard();
  addEventListener('hashchange', guard);
  /* أزرار المعلم داخل العرض */
  var DOCK = ['ملاحظات المعلم', 'اكشف الإجابات', 'وضع الزيارة', 'شاشة الاستقبال', 'الاستراتيجيات', 'أدوات إضافية'];
  var css = D.createElement('style');
  css.textContent = '.st-no{display:none!important}' + DOCK.map(function (t) { return '#v3 .v3-dock button[title^="' + t + '"]'; }).join(',') + '{display:none!important}';
  D.head.append(css);
  D.addEventListener('keydown', function (e) {
    if (!D.querySelector('#v3') || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName || '')) return;
    if (['KeyN', 'KeyA', 'KeyV', 'KeyL'].indexOf(e.code) >= 0) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  /* الروابط إلى صفحات المعلم */
  var tidy = function () {
    D.querySelectorAll('a[href^="#"]').forEach(function (a) { var h = a.getAttribute('href'); if (h.length < 2 || h[1] !== '/') return; var no = !ok(h); if (a.classList.contains('st-no') !== no) a.classList.toggle('st-no', no); });
    D.querySelectorAll('.of-stat').forEach(function (e) { if (/خطة درس/.test(e.textContent)) e.remove(); });
  };
  addEventListener('DOMContentLoaded', function () { tidy(); new MutationObserver(tidy).observe(D.body, { childList: true, subtree: true }); });
  D.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href^="#/"]'); if (a && !ok(a.getAttribute('href'))) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
})();
