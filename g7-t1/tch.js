/* نسخة المعلم على الموقع: يوجّه الملفات التي تختلف عن نسخة الطالب، ويفتح الملفات المضغوطة (.bin) */
(function () {
  'use strict';
  var T = {"m":{"edition.js":"edition.tch.js","core.js":"core.tch.js","journey.js":"journey.tch.js","share-cfg.js":"share-cfg.tch.js","io.js":"io.tch.js"},"z":{"pk/L16d.js":1,"pk/L14p.js":1,"pk/L12d.js":1,"pk/L10d.js":1,"pk/L18d.js":1,"pk/L13p.js":1,"pk/L17p.js":1,"pk/L03d.js":1,"pk/L16p.js":1,"pk/L23p.js":1,"pk/L18p.js":1,"pk/L22d.js":1,"pk/L22p.js":1,"pk/L04p.js":1,"pk/L21p.js":1,"pk/L10p.js":1,"pk/L01p.js":1,"pk/L23d.js":1,"pk/L05d.js":1,"pk/L20p.js":1,"pk/L05p.js":1,"pk/L06d.js":1,"pk/L07p.js":1,"pk/L09d.js":1,"pk/L06p.js":1,"pk/L19d.js":1,"pk/L07d.js":1,"pk/L02p.js":1,"pk/L08p.js":1,"pk/L09p.js":1,"pk/L24p.js":1,"pk/L24d.js":1,"pk/L13d.js":1,"pk/L25p.js":1,"pk/L01d.js":1,"pk/L25d.js":1,"pk/L03p.js":1,"pk/L04d.js":1,"pk/L20d.js":1,"pk/L17d.js":1,"pk/L11d.js":1,"pk/L11p.js":1,"pk/L19p.js":1,"pk/L02d.js":1,"pk/L14d.js":1,"pk/L15d.js":1,"pk/L21d.js":1,"pk/L08d.js":1,"pk/L15p.js":1,"pk/L12p.js":1}}, P = HTMLScriptElement.prototype, d = Object.getOwnPropertyDescriptor(P, 'src'), sa = Element.prototype.setAttribute, U = {};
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
