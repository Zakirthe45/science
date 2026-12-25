/* نسخة المعلم على الموقع: يوجّه الملفات التي تختلف عن نسخة الطالب، ويفتح الملفات المضغوطة (.bin) */
(function () {
  'use strict';
  var T = {"m":{"play.js":"play.tch.js","core.js":"core.tch.js","exam.js":"exam.tch.js","sheets.js":"sheets.tch.js","files/L20-worksheets.pdf":"files/L20-worksheets.tch.pdf"},"z":{"img/L07/plan.js":1,"img/L23/plan.js":1,"img/L17/plan.js":1,"img/L06/plan.js":1,"img/L02/plan.js":1,"img/L10/plan.js":1,"img/L16/plan.js":1,"img/L18/plan.js":1,"img/L01/plan.js":1,"img/L19/plan.js":1,"img/L15/plan.js":1,"img/L14/plan.js":1,"img/L09/plan.js":1,"img/L12/plan.js":1,"img/L04/plan.js":1,"img/L03/plan.js":1,"img/L11/plan.js":1,"img/L08/plan.js":1,"img/L05/plan.js":1,"img/L22/plan.js":1,"img/L13/plan.js":1,"img/L21/plan.js":1,"img/L20/plan.js":1}}, P = HTMLScriptElement.prototype, d = Object.getOwnPropertyDescriptor(P, 'src'), sa = Element.prototype.setAttribute, U = {};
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
