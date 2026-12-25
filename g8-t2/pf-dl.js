/* =====================================================
   pf-dl.js — التنزيل داخل الصفحة المستضافة
   الصفحة المنشورة لا تستطيع تنزيل الملفات مباشرة؛ لذلك نلتقط كل نقرة على رابط <a download>
   ونمرّر الملف إلى قدرة «downloads» في المنصة (تطلب تأكيد الزائر). خارج المنصة يعمل الرابط عادياً.
   كذلك: PF.saveFile(name, blob|string) للاستعمال المباشر.
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document;
  let dl, asked = null;
  const cap = () => {
    if (dl !== undefined) return Promise.resolve(dl);
    if (!(W.claude && typeof W.claude.use === 'function')) return Promise.resolve(null);
    if (!asked) asked = Promise.race([W.claude.use('downloads'), new Promise(r => setTimeout(() => r(null), 10000))]).then(x => (dl = x || null), () => (dl = null));
    return asked;
  };
  if (W.claude && W.claude.use) cap();
  const toast = (m, c) => { try { W.SCI.toast(m, c || ''); } catch (e) { } };
  const MSG = { declined: 'أُلغي التنزيل.', rate_limited: 'انتظر لحظة ثم أعد المحاولة.', rejected_extension: 'صيغة الملف غير مسموحة هنا.', too_large: 'الملف كبير جداً للتنزيل هنا.', host_unavailable: 'هذا التطبيق لا يحفظ الملفات؛ افتح المنصة من المتصفح أو الحاسوب.' };
  async function viaCap(name, data) {
    try { await dl.save({ filename: name, data }); toast('⬇️ تم حفظ الملف', 'ok'); return true; }
    catch (e) { const c = e && e.code; if (c !== 'declined') toast('⚠️ ' + (MSG[c] || 'تعذّر حفظ الملف في هذا العرض.')); return c === 'declined'; }
  }
  function direct(name, blob) { const a = D.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.dataset.dlDirect = '1'; D.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); }
  /* واجهة مباشرة */
  W.PF = W.PF || {};
  W.PF.saveFile = async (name, data, type) => {
    const blob = data instanceof Blob ? data : new Blob([data], { type: type || 'application/octet-stream' });
    if (await cap()) return viaCap(name, blob);
    direct(name, blob); return true;
  };
  /* التقاط روابط التنزيل */
  D.addEventListener('click', e => {
    const a = e.target && e.target.closest && e.target.closest('a[download]');
    if (!a || a.dataset.dlDirect) return;
    if (dl === null || !(W.claude && W.claude.use)) return; /* خارج المنصة: سلوك المتصفح العادي */
    e.preventDefault();
    const name = a.getAttribute('download') || (a.href.split('/').pop() || 'file'), href = a.href;
    cap().then(async c => {
      let blob; try { blob = await (await fetch(href)).blob(); } catch (err) { toast('⚠️ تعذّر تجهيز الملف'); return; }
      if (c) viaCap(name, blob); else direct(name, blob);
    });
  }, true);
})();
