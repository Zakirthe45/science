/* =====================================================
   pf-sec.js — الحماية والبيانات
   ١) فتح كشف الطلاب المشفّر برمز المعلم (WebCrypto: PBKDF2 + AES-GCM) وقفله
   ٢) نسخة احتياطية كاملة لبيانات المنصة واستعادتها (مع نسخة تلقائية قبل الاستعادة)
   ٣) التحقق من كود الواجب الذي يرسله الطالب
   ٤) تنبيه امتلاء ذاكرة المتصفح، وصفحة «غير موجودة»
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF;
  const h = (...a) => PF.h(...a), toAr = x => PF.toAr(x);
  const RKEY = 'sci:roster:v1', KKEY = 'sci:roster:keys', PREFIX = 'sci2:';
  const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

  /* ---------- ١) كشف الطلاب ---------- */
  PF.rosterLocked = () => W.STUDENTS_LOCKED !== false;
  PF.teacherUnlock = async (pass, verifyOnly) => {
    const E = W.STUDENTS_ENC; if (!E || !pass) return false;
    try {
      const C = W.crypto && W.crypto.subtle; if (!C) throw new Error('nocrypto');
      const base = await C.importKey('raw', new TextEncoder().encode(String(pass).trim()), 'PBKDF2', false, ['deriveKey']);
      const key = await C.deriveKey({ name: 'PBKDF2', salt: b64(E.salt), iterations: E.iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      const pt = await C.decrypt({ name: 'AES-GCM', iv: b64(E.iv) }, key, b64(E.ct));
      const d = JSON.parse(new TextDecoder().decode(pt));
      if (!verifyOnly) {
        localStorage.setItem(RKEY, JSON.stringify({ salt: E.salt, d })); try { sessionStorage.setItem(PREFIX + 'editorOK', '1'); } catch (e) { }
        /* مفاتيح روابط الطلاب (تبقى على جهاز المعلم فقط) */
        const K = W.STUDENTS_KEYS_ENC; if (K) { try { const kp = await C.decrypt({ name: 'AES-GCM', iv: b64(K.iv) }, key, b64(K.ct)); localStorage.setItem(KKEY, new TextDecoder().decode(kp)); } catch (e) { } }
      }
      return true;
    } catch (e) { if (e && e.message === 'nocrypto') PF.S.toast('المتصفح لا يدعم فك التشفير (استخدم رابط https)'); return false; }
  };
  PF.teacherLock = () => { try { localStorage.removeItem(RKEY); localStorage.removeItem(KKEY); sessionStorage.removeItem(PREFIX + 'editorOK'); } catch (e) { } location.reload(); };
  /* مفاتيح روابط الشعب على جهاز المعلم (بعد فتح الكشف) */
  PF.linkKeys = () => { if (PF.rosterLocked()) return null; try { return JSON.parse(localStorage.getItem(KKEY) || 'null'); } catch (e) { return null; } };
  PF.rosterBox = () => {
    const locked = PF.rosterLocked(), inp = h('input', { class: 'pf-in ltr', type: 'password', autocomplete: 'current-password', placeholder: 'رمز المعلم', 'aria-label': 'رمز المعلم' });
    const go = async () => { const b = btn; b.disabled = true; b.textContent = '⏳ جارٍ التحقق…'; const ok = await PF.teacherUnlock(inp.value); if (ok) { PF.S.toast('✅ فُتح الكشف على هذا الجهاز', 'ok'); setTimeout(() => location.reload(), 500); } else { b.disabled = false; b.textContent = '🔓 افتح الكشف'; PF.S.toast('رمز غير صحيح', 'bad'); inp.select(); } };
    const btn = PF.act('🔓 افتح الكشف', go, 'pri');
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    return h('section', { class: 'pf-card sec-box ' + (locked ? 'locked' : 'open') },
      h('h3', null, locked ? '🔒 كشف الطلاب مقفل على هذا الجهاز' : '🔓 كشف الطلاب مفتوح على هذا الجهاز'),
      h('p', null, locked ? 'الأسماء محفوظة مشفّرة داخل الموقع، ولا يراها الطلاب ولا زوار الرابط. قبل الفتح تعمل كل الأدوات بأرقام الطلاب («الطالب رقم ٧»). أدخل رمز المعلم لعرض الأسماء على جهازك فقط.' : 'تظهر أسماء الطلاب على هذا الجهاز فقط. لا تفتح الكشف على أجهزة الطلاب، واقفله إذا كان الجهاز مشتركاً.'),
      locked ? h('div', { class: 'pf-acts' }, inp, btn) : h('div', { class: 'pf-acts' }, PF.act('🔒 اقفل الكشف وامسح الأسماء من هذا الجهاز', () => { PF.S.ask('قفل الكشف؟ ستعود الأدوات لعرض الأرقام بدل الأسماء.', () => PF.teacherLock()); }, '')));
  };
  PF.rosterBanner = () => PF.rosterLocked() && !W.STUDENTS_PUBLIC ? h('div', { class: 'sec-ban' }, '🔒 الأسماء مخفية لحماية الخصوصية — تظهر أرقام الطلاب في الكشف. ', h('a', { href: '#/teacher' }, 'افتح الكشف برمز المعلم ←')) : null;

  /* ---------- ٢) النسخ الاحتياطي ---------- */
  const dataKeys = () => { const out = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(PREFIX)) out.push(k); } } catch (e) { } return out; };
  const usage = () => dataKeys().reduce((a, k) => a + (localStorage.getItem(k) || '').length * 2, 0);
  PF.backupData = (auto) => {
    const data = {}; dataKeys().forEach(k => { data[k] = localStorage.getItem(k); });
    const pkg = { app: 'sci-platform', v: 1, date: new Date().toISOString(), keys: Object.keys(data).length, data };
    const blob = new Blob([JSON.stringify(pkg)], { type: 'application/json' }), a = h('a', { href: URL.createObjectURL(blob), download: (auto ? 'نسخة-تلقائية-قبل-الاستعادة-' : 'نسخة-احتياطية-منصة-العلوم-') + PF.today() + '.json' });
    D.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    return pkg.keys;
  };
  PF.restoreData = async file => {
    let pkg; try { pkg = JSON.parse(await file.text()); } catch (e) { return PF.S.toast('⚠️ الملف ليس نسخة احتياطية صالحة'); }
    if (!pkg || pkg.app !== 'sci-platform' || typeof pkg.data !== 'object') return PF.S.toast('⚠️ الملف ليس نسخة احتياطية من هذه المنصة');
    const keys = Object.keys(pkg.data).filter(k => k.startsWith(PREFIX) && typeof pkg.data[k] === 'string' && pkg.data[k].length < 4e6);
    PF.S.ask('استعادة ' + keys.length + ' عنصراً من نسخة ' + String(pkg.date).slice(0, 10) + '؟\nسيُنزَّل أولاً ملف بالبيانات الحالية احتياطاً، ثم تُدمج البيانات المستعادة.', () => {
    PF.backupData(true);
    let n = 0; keys.forEach(k => { try { JSON.parse(pkg.data[k]); localStorage.setItem(k, pkg.data[k]); n++; } catch (e) { } });
    PF.S.toast('✅ استُعيد ' + toAr(n) + ' عنصراً — سيُعاد تحميل الصفحة', 'ok'); setTimeout(() => location.reload(), 1200);
    });
  };
  PF.backupBox = () => {
    const fi = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: e => { const f = e.target.files[0]; if (f) PF.restoreData(f); e.target.value = ''; } });
    const last = PF.get('lastBackup', null), kb = Math.round(usage() / 1024);
    return h('section', { class: 'pf-card sec-box' }, h('h3', null, '💾 النسخ الاحتياطي لبيانات المنصة'),
      h('p', null, 'كل البيانات (سجل الصف، الجلسات، التحليلات، مجموعات الاستوديو، الزيارات، التقدم) محفوظة في متصفح هذا الجهاز فقط. خذ نسخة احتياطية أسبوعياً، وانقلها إلى جهاز آخر بالاستعادة.'),
      h('p', { class: 'pf-muted' }, 'الحجم الحالي: ' + toAr(kb) + ' كيلوبايت — آخر نسخة: ' + (last ? toAr(last) : 'لم تُؤخذ بعد') + ' — أسماء الطلاب لا تُحفظ في النسخة (تبقى مشفّرة).'),
      h('div', { class: 'pf-acts' }, PF.act('⬇️ نزّل نسخة احتياطية', () => { const n = PF.backupData(); PF.set('lastBackup', PF.today()); PF.S.toast('✅ نُزّلت نسخة فيها ' + toAr(n) + ' عنصراً', 'ok'); }, 'pri'), PF.act('⬆️ استعادة من ملف', () => fi.click(), ''), fi));
  };
  let warned = 0;
  W.addEventListener('sci-storage-full', () => { if (Date.now() - warned < 15000) return; warned = Date.now(); PF.S && PF.S.toast('⚠️ ذاكرة المتصفح ممتلئة ولم يُحفظ آخر تغيير. نزّل نسخة احتياطية من لوحة المعلم واحذف ما لا تحتاجه (مثل صور الاستوديو الكبيرة).', 'bad'); });

  /* ---------- ٣) التحقق من كود الواجب ---------- */
  const fnv = s => { let x = 2166136261; for (const c of s) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619); } return (x >>> 0).toString(36).toUpperCase().slice(0, 6).padStart(6, '7'); };
  PF.hwVerifyBox = () => {
    const ta = h('textarea', { class: 'pf-in', rows: 5, placeholder: 'الصق هنا رسالة نتيجة الواجب كما أرسلها الطالب (تبدأ بـ 🎮)…' }), out = h('div', { class: 'sec-out' });
    const check = () => {
      const t = ta.value, en = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
      const who = t.match(/👤\s*(.+?)\s+—\s+(\S+)/), sc = en(t).match(/✅\s*(\d+)\/(\d+)/), xp = en(t).match(/⭐\s*(\d+)\s*XP/), code = t.match(/كود التحقق:\s*([0-9A-Z]{6})/), ttl = t.match(/🎮\s*(.+)/);
      if (!who || !sc || !xp || !code || !ttl) return PF.S.rc(out, h('p', { class: 'sec-bad' }, '⚠️ لم أتعرف على صيغة الرسالة. الصق الرسالة كاملة كما وصلت.'));
      const lessons = PF.READY(), today = new Date(); let hit = null;
      for (const l of lessons) { const L = W.LESSONS[l.id]; for (const part of [1, 2]) { if (L && L.homeworks && L.homeworks['part' + part] && L.homeworks['part' + part].title.trim() !== ttl[1].trim()) continue; for (let d = 0; d < 60 && !hit; d++) { const dt = new Date(today - d * 864e5).toISOString().slice(0, 10); if (fnv([who[1], who[2], l.id, part, sc[1], xp[1], dt].join('|')) === code[1]) hit = { l, part, dt }; } if (hit) break; } if (hit) break; }
      PF.S.rc(out, hit ? h('p', { class: 'sec-ok' }, '✅ الكود سليم: ' + who[1] + ' — ' + who[2] + ' — ' + hit.l.code + ' ' + hit.l.title + ' (الواجب ' + toAr(hit.part) + ') — ' + toAr(sc[1]) + '/' + toAr(sc[2]) + ' — بتاريخ ' + toAr(hit.dt)) : h('p', { class: 'sec-bad' }, '❌ الكود لا يطابق بيانات الرسالة (الاسم أو الدرجة أو التاريخ عُدِّل، أو الواجب أقدم من ٦٠ يوماً).'));
      PF.S.arabize(out);
    };
    return h('section', { class: 'pf-card sec-box' }, h('h3', null, '🔎 التحقق من نتيجة واجب'), h('p', { class: 'pf-muted' }, 'يكشف تعديل الاسم أو الدرجة يدوياً في رسالة الطالب. (الموقع بلا خادم، فهذا تحقق من سلامة الرسالة لا ضمان مطلق.)'), ta, h('div', { class: 'pf-acts' }, PF.act('تحقّق', async () => { for (const l of PF.READY()) { try { await PF.lesson(l.id); } catch (e) { } } check(); }, 'pri')), out);
  };

  /* ---------- ٤) صفحة غير موجودة + حقن صناديق المعلم ---------- */
  PF.routes['404'] = () => PF.page('الصفحة غير موجودة', h('div', { class: 'pf-card pf-empty' }, h('div', { class: 'pf-big' }, '🧭'), h('h2', null, 'هذه الصفحة غير موجودة'), h('p', null, 'ربما تغيّر الرابط. اختر وجهتك:'), h('div', { class: 'pf-acts' }, PF.btn('🏠 الرئيسية', '#/', 'pri'), PF.btn('🗺️ خريطة المنهج', '#/map'), PF.btn('🎮 ساحة الألعاب', '#/games'))));
  const inject = (name, make, cls) => { const o = PF.routes[name]; if (!o) return; PF.routes[name] = (...a) => { const r = o(...a), hash = location.hash; let n = 0; const t = () => { if (location.hash !== hash) return; const head = D.querySelector('.pf-main .pf-head') || D.querySelector('.pf-main .cd-bar2') || D.querySelector('.pf-main .pf-card'); if (!head) { if (n++ < 20) setTimeout(t, 100); return; } if (D.querySelector('.' + cls)) return; const el = make(); if (el) { el.classList.add(cls); head.after(el); } }; t(); return r; }; };
  ['class', 'cards', 'analysis', 'portfolio'].forEach(n => inject(n, PF.rosterBanner, 'sec-banw'));
  const orig = PF.routes.teacher;
  if (orig) PF.routes.teacher = (...a) => { const r = orig(...a), hash = location.hash; let n = 0; const t = () => { if (location.hash !== hash) return; const head = D.querySelector('.pf-main .pf-head'); if (!head) { if (n++ < 20) setTimeout(t, 100); return; } if (D.querySelector('.sec-wrap')) return; head.after(h('div', { class: 'sec-wrap' }, PF.rosterBox(), PF.backupBox(), PF.hwVerifyBox())); }; t(); return r; };
})();
