/* نسخة الطالب: نشيل ما يخص المعلم من كل صفحة، لا من الروابط المشتركة فقط */
(function () {
  'use strict';
  var run = function () {
    try { window.SHARE_CFG.tidy(); } catch (e) { }
    document.querySelectorAll('#app a[href]').forEach(function (a) { if (/^#\/L\d\d\/(prep|plan|levels|remed|strat)\b/.test(a.getAttribute('href'))) a.remove(); });
  };
  addEventListener('DOMContentLoaded', function () { run(); new MutationObserver(run).observe(document.body, { childList: true, subtree: true }); });
})();
