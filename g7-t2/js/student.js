/* نسخة الموقع للطالب: صفحات الأدوات تفتح للطالب فقط، وتختفي روابط صفحات المعلم (تُحمَّل بعد share.js وقبل المحرك) */
(function () {
  'use strict';
  var D = document, T = /^(arena-(teacher|present)|help|tguide|class|teacher|plans?|exam|studio|analysis|collect|groups|pace|diff|vip|cards|ready|tour|impact|print)(-|\/|$)/;
  var bad = function (h) { h = (h || '').replace(/^#/, ''); if (/^s-/.test(h)) return false; return T.test(h); };
  var guard = function () { if (bad(location.hash)) { try { history.replaceState(null, '', '#home'); } catch (e) { } } };
  guard(); addEventListener('hashchange', guard);
  var css = D.createElement('style'); css.textContent = '.st-no{display:none!important}'; D.head.append(css);
  var tidy = function () {
    D.querySelectorAll('a[href*="#"]').forEach(function (a) {
      var h = a.getAttribute('href'), i = h.indexOf('#'); if (i > 0 && !/^tools\.html$/.test(h.slice(0, i))) return;
      var no = bad(h.slice(i)); if (a.classList.contains('st-no') !== no) a.classList.toggle('st-no', no);
    });
  };
  addEventListener('DOMContentLoaded', function () { tidy(); new MutationObserver(tidy).observe(D.body, { childList: true, subtree: true }); });
  D.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href*="#"]'); if (!a) return; var h = a.getAttribute('href'); if (bad(h.slice(h.indexOf('#')))) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
})();
