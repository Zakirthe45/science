/* نسخة الموقع: أرقام فقط، بلا أي كشف أسماء */
window.STUDENTS_COUNT = {"2ع1":29,"2ع2":30,"2ع3":29,"2ع4":31,"2ع5":29,"2ع6":29};
(function () {
  var o = {}, ar = function (n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); };
  Object.keys(window.STUDENTS_COUNT).forEach(function (k) { o[k] = []; for (var i = 1; i <= window.STUDENTS_COUNT[k]; i++) o[k].push('الطالب رقم ' + ar(i)); });
  window.STUDENTS = o; window.STUDENTS_LOCKED = true;
})();
try { sessionStorage.setItem('sci2:editorOK', '1'); } catch (e) { }
