/* نسخة المعلم على الموقع: يوجّه الملفات التي تختلف عن نسخة الطالب، ويفتح الملفات المضغوطة (.bin) */
(function () {
  'use strict';
  var T = {"m":{"l14/lesson.js":"l14/lesson.tch.js","l1/lesson.js":"l1/lesson.tch.js","l12/lesson.js":"l12/lesson.tch.js","l6/lesson.js":"l6/lesson.tch.js","l5/lesson.js":"l5/lesson.tch.js","l15/lesson.js":"l15/lesson.tch.js","l18/lesson.js":"l18/lesson.tch.js","l8/lesson.js":"l8/lesson.tch.js","l11/lesson.js":"l11/lesson.tch.js","x/exps.js":"x/exps.tch.js","l7/lesson.js":"l7/lesson.tch.js","l2/lesson.js":"l2/lesson.tch.js","l10/lesson.js":"l10/lesson.tch.js","files/l14/pv.js":"files/l14/pv.tch.js","files/l12/pv.js":"files/l12/pv.tch.js","files/l6/pv.js":"files/l6/pv.tch.js","files/l5/pv.js":"files/l5/pv.tch.js","files/l15/pv.js":"files/l15/pv.tch.js","files/l18/pv.js":"files/l18/pv.tch.js","files/l8/pv.js":"files/l8/pv.tch.js","files/l11/pv.js":"files/l11/pv.tch.js","files/l7/pv.js":"files/l7/pv.tch.js","files/l10/pv.js":"files/l10/pv.tch.js","files/l4/pv.js":"files/l4/pv.tch.js","files/l16/pv.js":"files/l16/pv.tch.js","files/l17/pv.js":"files/l17/pv.tch.js","files/l3/pv.js":"files/l3/pv.tch.js","files/l9/pv.js":"files/l9/pv.tch.js","files/l13/pv.js":"files/l13/pv.tch.js","l4/lesson.js":"l4/lesson.tch.js","l16/lesson.js":"l16/lesson.tch.js","l17/lesson.js":"l17/lesson.tch.js","l3/lesson.js":"l3/lesson.tch.js","l9/lesson.js":"l9/lesson.tch.js","js/app.js":"js/app.tch.js","l13/lesson.js":"l13/lesson.tch.js"},"z":{"l14/lesson.tch.js":1,"l1/lesson.tch.js":1,"l12/lesson.tch.js":1,"l6/lesson.tch.js":1,"l5/lesson.tch.js":1,"l15/lesson.tch.js":1,"l18/lesson.tch.js":1,"l8/lesson.tch.js":1,"l11/lesson.tch.js":1,"l7/lesson.tch.js":1,"l2/lesson.tch.js":1,"l10/lesson.tch.js":1,"files/l14/pv.tch.js":1,"files/l12/pv.tch.js":1,"files/l6/pv.tch.js":1,"files/l5/pv.tch.js":1,"files/l15/pv.tch.js":1,"files/l18/pv.tch.js":1,"files/l8/pv.tch.js":1,"files/l11/pv.tch.js":1,"files/l7/pv.tch.js":1,"files/l10/pv.tch.js":1,"files/l4/pv.tch.js":1,"files/l16/pv.tch.js":1,"files/l17/pv.tch.js":1,"files/l3/pv.tch.js":1,"files/l9/pv.tch.js":1,"files/l13/pv.tch.js":1,"l4/lesson.tch.js":1,"l16/lesson.tch.js":1,"l17/lesson.tch.js":1,"l3/lesson.tch.js":1,"l9/lesson.tch.js":1,"l13/lesson.tch.js":1}}, P = HTMLScriptElement.prototype, d = Object.getOwnPropertyDescriptor(P, 'src'), sa = Element.prototype.setAttribute, U = {};
  var key = function (u) { try { var a = new URL(u, document.baseURI), b = new URL('./', document.baseURI).href; return a.href.indexOf(b) ? null : decodeURIComponent(a.href.slice(b.length).split(/[?#]/)[0]); } catch (e) { return null; } };
  var open = function (p) {
    return U[p] || (U[p] = fetch(p + '.bin').then(function (r) { if (!r.ok) throw new Error(p); return r.arrayBuffer(); }).then(function (b) {
      var a = new Uint8Array(b); if (a[0] !== 31 || a[1] !== 139) return b;
      return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    }).then(function (b) { return URL.createObjectURL(new Blob([b], { type: 'text/javascript' })); }).catch(function (e) { delete U[p]; throw e; }));
  };
  var go = function (s, u) {
    var k = key(u); if (k && T.m[k]) { u = T.m[k]; k = u; }
    if (!k || !T.z[k]) return d.set.call(s, u);
    open(k).then(function (b) { d.set.call(s, b); }, function () { s.dispatchEvent(new Event('error')); });
  };
  Object.defineProperty(P, 'src', { configurable: true, enumerable: true, get: d.get, set: function (u) { go(this, String(u)); } });
  P.setAttribute = function (n, v) { if (String(n).toLowerCase() === 'src') go(this, String(v)); else sa.call(this, n, v); };
  window.TCH = { student: function (p) { return new URL(p || './', document.baseURI).href; } };
})();
