/* =====================================================
   gm-core.js — نواة «ألعاب الدروس الثماني»
   العوالم، الكشف عبر روابط الطلاب، نظام الطالب (الهوية، الخبرة، الأوسمة، الأخطاء)،
   بنوك الأسئلة (المؤلَّفة gm/Lxx.js أو المولَّدة من محتوى الدرس)، الصوت والموسيقى المركّبة
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF;
  const GM = W.GM = W.GM || {};
  GM.IMPL = GM.IMPL || {};
  const toAr = x => PF.toAr(x);
  const SK = 'gm:';
  const get = (k, d) => PF.get(SK + k, d), set = (k, v) => PF.set(SK + k, v);
  GM.get = get; GM.set = set;

  /* ---------- الألعاب ---------- */
  GM.GAMES = [
    { id: 'sj', ic: '🎯', name: 'سين جيم', tag: 'صفّي – فريقان', d: 'لوحة فئات المفاهيم بين فريقين على شاشة الصف، بأسئلة متصاعدة القيمة ووسائل مساعدة.' },
    { id: 'mil', ic: '💰', name: 'من سيربح المليون؟', tag: 'فردي', d: '١٢ سؤالاً متدرجاً وسلّم جوائز ومحطتان آمنتان وثلاث وسائل مساعدة.' },
    { id: 'shot', ic: '🏀', name: 'رمية نظيفة', tag: 'فردي', d: 'كل إجابة صحيحة تمنحك رمية: أوقف مؤشر الاتجاه ثم مؤشر القوة وسجّل في السلة.' },
    { id: 'tower', ic: '🏗️', name: 'برج المعرفة', tag: 'فردي', d: 'كل إجابة صحيحة تضيف طابقاً مجسّماً؛ أجب ١٠ صحيحة وارفع العلم على القمة.' },
    { id: 'maze', ic: '🌀', name: 'المتاهة', tag: 'فردي', d: 'متاهة بمنظور الشخص الأول: افتح ٨ أبواب ذهبية بالإجابة واجمع الجواهر حتى البوابة الخضراء.' },
    { id: 'race', ic: '🏎️', name: 'سباق المعرفة 3D', tag: 'فردي', g3: 1, d: 'سباق مجسّم ضد ٣ متسابقين: البوابة الصحيحة «نيترو» والخاطئة «تباطؤ».' },
    { id: 'run', ic: '🏃', name: 'عدّاء المعرفة 3D', tag: 'فردي', g3: 1, d: 'اركض على ٣ مسارات، اقفز الحواجز وتجنب الجدران، وادخل بوابة الإجابة الصحيحة.' },
    { id: 'arch', ic: '🏹', name: 'الرماية 3D', tag: 'فردي', g3: 1, d: 'شُدّ القوس وأطلق السهم نحو الهدف الذي يحمل الإجابة الصحيحة، مع رياح وأهداف متحركة.' }
  ];
  GM.BATTLE = { id: 'battle', ic: '⚔️', name: 'واجب المعركة 3D', tag: 'واجب', g3: 1, d: 'مراحل بأسماء مفاهيم الدرس وزعيم في النهاية: أصب العدو الذي يحمل الإجابة الصحيحة.' };
  GM.byId = id => GM.GAMES.concat([GM.BATTLE, { id: 'quiz', ic: '🎯', name: 'إعادة أخطائي', tag: 'تدريب' }, { id: 'hw1', ic: '📝', name: 'الواجب ١', tag: 'واجب' }, { id: 'hw2', ic: '📝', name: 'الواجب ٢', tag: 'واجب' }]).find(g => g.id === id);

  /* ---------- عوالم الدروس ---------- */
  /* [اسم العالم، لون١، لون٢، سماء أعلى، سماء أسفل، أرض، المضمار، المتاهة، البرج، المعركة، رموز] */
  const WD = {
    L01: ['محيط الموجات', '#0ea5e9', '#22d3ee', '#06213a', '#0b4a6f', '#0c3b52', 'مضمار الأمواج', 'متاهة الأطوال الموجية', 'برج السعة', 'معركة الموجات', '🌊〰️📡'],
    L02: ['مختبر الانعكاس', '#06b6d4', '#818cf8', '#0b1d3a', '#1e3a8a', '#13294b', 'مضمار الانكسار', 'متاهة المرايا', 'برج التردد', 'معركة الحيود', '🔦🪞🌈'],
    L03: ['قاعة الصدى', '#8b5cf6', '#f472b6', '#1a1033', '#3b1d6e', '#2a1a44', 'مضمار الصدى', 'متاهة الأذن', 'برج شدة الصوت', 'معركة الضجيج', '🔊🎵👂'],
    L04: ['طيف الضوء', '#f59e0b', '#ec4899', '#170f2e', '#4c1d95', '#2e1a47', 'مضمار الطيف', 'متاهة القزحية', 'برج الألوان', 'معركة الأشعة', '🌈👁️💡'],
    L05: ['درع الجسم', '#f97316', '#fbbf24', '#2a1208', '#7c2d12', '#3b1d10', 'مضمار البشرة', 'متاهة طبقات الجلد', 'برج الأدمة', 'معركة حماية الجلد', '🛡️🧴☀️'],
    L06: ['مختبر الحركة', '#ef4444', '#fb923c', '#2a0b0b', '#7f1d1d', '#3a1414', 'مضمار الألياف', 'متاهة الروافع', 'برج العضلات', 'معركة الأزواج العضلية', '💪⚙️🏋️'],
    L07: ['قلعة العظام', '#e2e8f0', '#38bdf8', '#0f172a', '#334155', '#1e293b', 'مضمار المفاصل', 'متاهة الهيكل', 'برج الفقرات', 'معركة الغضاريف', '🦴🦵🩻'],
    L08: ['شبكة الأعصاب', '#a855f7', '#22d3ee', '#0d0a26', '#312e81', '#1b1640', 'مضمار السيال العصبي', 'متاهة الدماغ', 'برج العصبونات', 'معركة رد الفعل', '🧠⚡🧬'],
    L09: ['مملكة الهرمونات', '#10b981', '#a3e635', '#04201a', '#065f46', '#0b3328', 'مضمار الهرمونات', 'متاهة الغدد', 'برج التغذية الراجعة', 'معركة التوازن', '⚖️💧🧪'],
    L10: ['مختبر الحياة', '#ec4899', '#a78bfa', '#200a1c', '#6b2160', '#33122f', 'مضمار الحياة', 'متاهة الدورة', 'برج الهرمونات', 'مهمة حماية الصحة', '🧬🔬❤️'],
    L11: ['رحلة النمو', '#f472b6', '#fde68a', '#22101d', '#7a2a5a', '#3a1630', 'مضمار الأسابيع', 'متاهة النمو الجنيني', 'برج المراحل', 'معركة النمو', '🌱👶🧬'],
    L12: ['مسيرة العمر', '#22c55e', '#facc15', '#0a2012', '#14532d', '#12301c', 'مضمار مراحل الحياة', 'متاهة النمو', 'برج العادات الصحية', 'معركة العادات الصحية', '🧒🧑👴'],
    L13: ['طبقات السماء', '#38bdf8', '#e0f2fe', '#07122b', '#1d4ed8', '#0f2a4a', 'مضمار الطبقات', 'متاهة الغلاف الجوي', 'برج الضغط الجوي', 'معركة الأوزون', '🌍☁️🛰️'],
    L14: ['محطة الطقس', '#60a5fa', '#a5f3fc', '#0b1730', '#1e40af', '#13264a', 'مضمار الرياح', 'متاهة الغيوم', 'برج الرطوبة', 'معركة العواصف', '🌦️💨🌡️'],
    L15: ['سماء نظيفة', '#84cc16', '#38bdf8', '#0b1a14', '#1f5130', '#13301e', 'مضمار الهواء النقي', 'متاهة الضباب الدخاني', 'برج الأوزون', 'معركة الملوثات', '🌫️🏭🌿'],
    L16: ['بحر البحرين النقي', '#14b8a6', '#4ade80', '#051e22', '#0f5c5c', '#0b3536', 'مضمار المياه الجوفية', 'متاهة النفايات', 'برج إعادة التدوير', 'معركة التلوث', '🌊♻️🐠'],
    L17: ['حلبة الحركة', '#f43f5e', '#f59e0b', '#1d0b12', '#7f1d3a', '#341320', 'مضمار السرعة', 'متاهة الإزاحة', 'برج المسافات', 'معركة النقطة المرجعية', '🏁📏⏱️'],
    L18: ['مختبر السرعة', '#f97316', '#facc15', '#1c0f05', '#7c3a0a', '#33190a', 'مضمار المسافة والزمن', 'متاهة السرعة المتجهة', 'برج السرعة المتوسطة', 'معركة السرعات', '🏎️📈⏱️'],
    L19: ['نفق التسارع', '#e11d48', '#a855f7', '#1a0714', '#5b1240', '#2c0d24', 'مضمار التسارع', 'متاهة الاتجاهات', 'برج التسارع', 'معركة التسريع والتباطؤ', '🚀↗️⏩'],
    L20: ['مختبر التسارع', '#d946ef', '#38bdf8', '#140b24', '#4a1d6e', '#24123a', 'مضمار السرعة والزمن', 'متاهة الحسابات', 'برج المنحنيات', 'معركة التسارع السالب', '📉🚦🧮']
  };
  GM.world = id => {
    const a = WD[id] || ['عالم العلوم', '#6366f1', '#22d3ee', '#0b1020', '#1e1b4b', '#1a1a33', 'مضمار المعرفة', 'متاهة المعرفة', 'برج المعرفة', 'معركة العلوم', '🔬🧪⚗️'];
    return { id, name: a[0], c1: a[1], c2: a[2], sky1: a[3], sky2: a[4], ground: a[5], track: a[6], maze: a[7], tower: a[8], battle: a[9], deco: [...a[10]].filter(c => c.trim() && c !== '️') };
  };

  /* ---------- المستويات والأوسمة والشخصيات ---------- */
  GM.LEVELS = [[0, '🌱', 'مبتدئ'], [300, '🧭', 'مستكشف'], [900, '🚀', 'متقدم'], [2000, '🏅', 'خبير'], [4000, '👑', 'أسطورة العلوم']];
  GM.level = xp => { let k = 0; GM.LEVELS.forEach((l, i) => { if (xp >= l[0]) k = i; }); const nx = GM.LEVELS[k + 1]; return { i: k, ic: GM.LEVELS[k][1], name: GM.LEVELS[k][2], next: nx ? nx[0] : null, nextName: nx ? nx[2] : null, from: GM.LEVELS[k][0] }; };
  GM.BADGES = {
    first: ['🔬', 'العالم الصغير', 'إكمال أول لعبة أو واجب'],
    genius: ['🧠', 'العبقري العلمي', '١٠٠ من ١٠٠ في لعبة من ١٠ أسئلة أو أكثر'],
    fast: ['⚡', 'أسرع متعلم', 'دقة ٨٠٪ أو أكثر بمتوسط ١٢ ثانية أو أقل للسؤال'],
    champ: ['🏆', 'بطل التحدي', '٩٠ أو أكثر في الوضع الرسمي'],
    expert: ['🎓', 'خبير العلوم', 'إكمال ألعاب في ٤ دروس مختلفة بمتوسط ٧٠ أو أكثر'],
    fixer: ['🔍', 'مكتشف الأخطاء', 'تصحيح ٥ أسئلة أخطأت فيها سابقاً في «إعادة أخطائي»'],
    king: ['👑', 'ملك المعرفة', 'جمع ٣٠٠٠ نقطة خبرة']
  };
  GM.AVATARS = [['⚛️', 'ذرّة'], ['🔭', 'فلكي'], ['⚗️', 'كيميائي'], ['🧬', 'باحث أحياء'], ['👨‍🚀', 'رائد فضاء'], ['🪨', 'جيولوجي'], ['🛰️', 'مهندس أقمار'], ['💡', 'مخترع']];

  /* ---------- الكشف: الشعب والأسماء ---------- */
  const b64u = s => { s = String(s).replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), c => c.charCodeAt(0)); };
  const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  GM.sections = () => Object.keys(W.STUDENTS_COUNT || W.STUDENTS || {});
  /* فك نسخة الشعبة بمفتاح الرابط */
  GM.useLinkKey = async (sec, key) => {
    const L = W.STUDENTS_LINK; if (!L || !L[sec] || !key) return false;
    try {
      const C = W.crypto && W.crypto.subtle; if (!C) return false;
      const k = await C.importKey('raw', b64u(key), 'AES-GCM', false, ['decrypt']);
      const pt = await C.decrypt({ name: 'AES-GCM', iv: b64(L[sec].iv) }, k, b64(L[sec].ct));
      const d = JSON.parse(new TextDecoder().decode(pt)), ros = get('ros', {});
      if (sec === 'all') Object.keys(d).forEach(s => { ros[s] = d[s]; }); else ros[sec] = d;
      set('ros', ros); return true;
    } catch (e) { return false; }
  };
  /* أسماء الشعبة: من رابط المعلم، أو الكشف المفتوح على جهاز المعلم، أو أرقام الطلاب */
  GM.names = sec => {
    const ros = get('ros', {});
    if (ros[sec] && ros[sec].length) return { names: ros[sec], real: true };
    if ((W.STUDENTS_LOCKED === false || W.STUDENTS_PUBLIC) && W.STUDENTS && W.STUDENTS[sec]) return { names: W.STUDENTS[sec], real: true };
    const n = (W.STUDENTS_COUNT || {})[sec] || ((W.STUDENTS || {})[sec] || []).length;
    return { names: Array.from({ length: n }, (_, i) => 'الطالب رقم ' + toAr(i + 1)), real: false };
  };
  GM.who = () => get('who', null);
  GM.setWho = w => set('who', w);
  GM.sk = w => w ? w.sec + '|' + w.i : 'guest';
  GM.first = name => /^الطالب رقم/.test(name) ? name : (String(name || '').split(/\s+/)[0] || name);

  /* ---------- الملف الشخصي والمحاولات ---------- */
  GM.prof = w => Object.assign({ xp: 0, badges: [], av: 0, fixed: 0 }, get('p:' + GM.sk(w), {}));
  GM.saveProf = (w, p) => set('p:' + GM.sk(w), p);
  GM.atts = () => get('att', []);
  GM.mis = w => get('mis:' + GM.sk(w), {});
  GM.code = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36).toUpperCase().padStart(7, '0').slice(-6); };
  GM.certCode = a => GM.code([a.name, a.sec, a.L, a.g, a.score, a.date].join('|'));
  /* ---------- «أرسل نتيجتك للمعلم»: رمز نتيجة يُلصق في Teams ويستورده المعلم ---------- */
  const enc64 = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const dec64 = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return decodeURIComponent(escape(atob(s))); };
  GM.rpTok = a => { const j = JSON.stringify({ n: a.name, s: a.sec, i: a.i, L: a.L, g: a.g, sc: a.score, c: a.cor, t: a.tot, p: a.pts || 0, x: a.secs || 0, m: a.mode, d: a.t }); return 'PFR1.' + enc64(j) + '.' + GM.code('r|' + j); };
  GM.rpRead = text => {
    const out = [], seen = new Set(), re = /PFR1\.([A-Za-z0-9_-]{8,})\.([0-9A-Z]{6})/g; let m;
    while ((m = re.exec(String(text || '')))) {
      if (seen.has(m[0])) continue; seen.add(m[0]);
      try { const j = dec64(m[1]), o = JSON.parse(j); if (!o || typeof o.s !== 'string' || !(o.i > 0) || typeof o.L !== 'string' || typeof o.g !== 'string') throw 0;
        out.push({ tk: m[0], ok: GM.code('r|' + j) === m[2], sec: o.s, i: +o.i, name: String(o.n || '').slice(0, 80), L: o.L, g: o.g, score: Math.max(0, Math.min(100, +o.sc || 0)), cor: +o.c || 0, tot: +o.t || 0, pts: +o.p || 0, secs: +o.x || 0, mode: o.m === 'off' ? 'off' : 'tr', t: +o.d || Date.now() });
      } catch (e) { out.push({ tk: m[0], bad: true }); }
    }
    return out;
  };
  /* يدمج النتائج الواردة في محاولات جهاز المعلم (بلا تكرار) لتظهر في كل تبويبات المتابعة */
  GM.rpImport = list => {
    const all = GM.atts(), have = new Set(all.map(a => a.tk).filter(Boolean)); let add = 0, dup = 0, bad = 0, warn = 0;
    list.forEach(r => { if (r.bad) { bad++; return; } if (have.has(r.tk)) { dup++; return; } have.add(r.tk); if (!r.ok) warn++;
      const R = GM.names(r.sec), nm = R.real && R.names[r.i - 1] ? R.names[r.i - 1] : r.name;
      all.push({ tk: r.tk, src: 'in', ver: r.ok, sec: r.sec, i: r.i, name: nm, L: r.L, g: r.g, score: r.score, cor: r.cor, tot: r.tot, pts: r.pts, secs: r.secs, mode: r.mode, t: r.t, ans: [] }); add++; });
    if (all.length > 6000) all.splice(0, all.length - 6000);
    set('att', all); return { add, dup, bad, warn };
  };
  /* تسجيل محاولة وحساب الخبرة والأوسمة */
  GM.record = att => {
    const w = { sec: att.sec, i: att.i }, p = GM.prof(w), before = p.xp;
    let xp = att.cor * 10 + (att.score >= 80 ? 20 : 0) + (att.mode === 'off' ? 10 : 0) + (att.score === 100 ? 20 : 0);
    if (att.g === 'quiz') xp = att.cor * 5;
    p.xp += xp; att.xp = xp;
    const all = GM.atts(); all.push(att); if (all.length > 4000) all.splice(0, all.length - 4000);
    const ok = set('att', all);
    /* الأخطاء: تُضاف الخاطئة ويُزال ما صُحّح */
    const m = GM.mis(w); let fixedNow = 0;
    (att.ans || []).forEach(a => { if (!a.key) return; if (a.ok) { if (m[a.key]) { delete m[a.key]; if (att.g === 'quiz') fixedNow++; } } else m[a.key] = { L: att.L, q: a.q, o: a.o, ai: a.ai, why: a.why, wn: a.wn, hint: a.hint, c: a.c, slide: a.slide, key: a.key, id: a.id }; });
    set('mis:' + GM.sk(w), m); p.fixed = (p.fixed || 0) + fixedNow;
    /* الأوسمة */
    const mine = all.filter(x => x.sec === att.sec && x.i === att.i), nb = [];
    const give = k => { if (!p.badges.includes(k)) { p.badges.push(k); nb.push(k); } };
    give('first');
    if (att.score === 100 && att.tot >= 10) give('genius');
    if (att.score >= 80 && att.secs / Math.max(1, att.tot) <= 12) give('fast');
    if (att.mode === 'off' && att.score >= 90) give('champ');
    const byL = {}; mine.filter(x => x.g !== 'quiz').forEach(x => { (byL[x.L] = byL[x.L] || []).push(x.score); });
    if (Object.keys(byL).length >= 4 && Object.values(byL).flat().reduce((a, b) => a + b, 0) / Object.values(byL).flat().length >= 70) give('expert');
    if (p.fixed >= 5) give('fixer');
    if (p.xp >= 3000) give('king');
    GM.saveProf(w, p);
    return { xp, newBadges: nb, saved: ok !== false, lvBefore: GM.level(before), lvAfter: GM.level(p.xp), prof: p };
  };
  GM.best = (w, L, g) => { const a = GM.atts().filter(x => x.sec === (w || {}).sec && x.i === (w || {}).i && x.L === L && x.g === g); return a.length ? Math.max(...a.map(x => x.score)) : null; };

  /* ---------- بنوك الأسئلة ---------- */
  const strip = s => PF.strip(s).replace(/\s+/g, ' ').trim();
  const loadScript = src => new Promise(ok => { const s = D.createElement('script'); s.src = src; s.onload = () => ok(true); s.onerror = () => { s.remove(); ok(false); }; D.head.append(s); });
  const authored = {};
  GM.loadBank = async id => { if (W.GMB && W.GMB[id]) return W.GMB[id]; if (!(id in authored)) authored[id] = loadScript('gm/' + id + '.js'); await authored[id]; return (W.GMB || {})[id] || null; };
  const cache = {};
  /* السؤال الموحّد: {id,key,c,slide,d,q,o:[الصحيح أولاً…],why,hint,wn:[سبب لكل خاطئ]} */
  GM.bank = async id => {
    if (cache[id]) return cache[id];
    const L = await PF.lesson(id), A = await GM.loadBank(id);
    const slideNo = sid => { const i = L.slides.findIndex(s => s.id === sid); return i >= 0 ? i + 1 : null; };
    let main = [], run = [], authoredOk = false;
    if (A && (A.main || []).length) {
      authoredOk = true;
      const C = A.concepts || {};
      main = A.main.map((q, i) => ({ id: 'm' + (i + 1), key: id + '|m' + (i + 1), c: (C[q.c] || {}).n || q.c || '', slide: (C[q.c] || {}).s ? slideNo(C[q.c].s) : null, d: q.d || 1, q: q.q, o: q.o.slice(), why: q.why || '', hint: q.hint || '', wn: (q.wn || []).slice(), img: q.img || '' }));
      run = (A.run || []).map((q, i) => ({ id: 'r' + (i + 1), key: id + '|r' + (i + 1), c: (C[q.c] || {}).n || q.c || '', slide: (C[q.c] || {}).s ? slideNo(C[q.c].s) : null, d: q.d || 1, q: q.q, o: q.o.slice(), why: q.why || '', hint: q.hint || '', wn: (q.wn || []).slice() }));
    } else {
      /* توليد من محتوى الدرس: أسئلة البنك والمصطلحات والتصنيف والصور… مع سبب خطأ لكل خيار من تعريفاته */
      const P = PF.qpool(L), defs = {};
      ((L.visualSummary || {}).defs || []).forEach(d => { defs[strip(d.t)] = strip(d.d); });
      L.slides.forEach(s => { if (s.type === 'match' || s.type === 'memory') (s.pairs || []).forEach(p => { const a = strip(p.a), b = strip(p.b); if (a && b && !defs[a]) defs[a] = b; }); });
      const seen = new Set();
      P.items.filter(q => q.opts && q.opts.length >= 2 && q.ai >= 0 && !q.optImg && q.kind !== 'open').forEach(q => {
        const k = PF.S.norm(q.q).replace(/\s/g, ''); if (seen.has(k)) return; seen.add(k);
        const right = q.opts[q.ai], wrong = q.opts.filter((_, j) => j !== q.ai);
        const wn = wrong.map(o => defs[o] ? '«' + o + '» يعني: ' + defs[o] : (q.src === 'sortcols' ? '«' + o + '» ليست المجموعة الصحيحة لهذا العنصر؛ فهو ينتمي إلى «' + right + '».' : q.kind === 'tf' ? 'راجع العبارة جيداً: ' + (q.why || '') : 'هذا الخيار لا ينطبق على ما يصفه السؤال؛ الخيار الصحيح «' + right + '».'));
        const d = q.kind === 'tf' ? 1 : q.diff >= 2.2 ? 3 : q.diff >= 1.6 ? 2 : 1;
        main.push({ id: 'a' + q.id, key: id + '|' + q.id, c: q.catName || '', slide: (q.cat || '').split(':')[1] ? slideNo(q.cat.split(':')[1]) : null, d, q: q.q, o: [right].concat(wrong), why: q.why || ('الإجابة الصحيحة: ' + right), hint: q.catName ? 'راجع فكرة «' + q.catName + '» في عرض الدرس.' : '', wn, img: q.img || '' });
      });
      /* أسئلة الواجبين أيضاً إن قلّ البنك (اختيار متعدد/صح وخطأ فقط) */
      if (main.length < 40) ['part1', 'part2'].forEach(p => (((L.homeworks || {})[p] || {}).questions || []).forEach((q, i) => {
        if (q.kind && q.kind !== 'mcq' && q.kind !== 'tf') return;
        const opts = q.kind === 'tf' ? [{ k: 't', t: 'صواب' }, { k: 'f', t: 'خطأ' }] : (q.options || []); const r = opts.find(o => o.k === q.correctKey); if (!r) return;
        const k = PF.S.norm(strip(q.q)).replace(/\s/g, ''); if (seen.has(k)) return; seen.add(k);
        const wr = opts.filter(o => o !== r);
        main.push({ id: 'h' + p.slice(-1) + i, key: id + '|hw' + p.slice(-1) + '.' + i, c: 'الواجب', slide: null, d: q.kind === 'tf' ? 1 : 2, q: strip(q.q), o: [strip(r.t)].concat(wr.map(o => strip(o.t))), why: strip(q.explanationRight || ''), hint: strip(q.hint || ''), wn: wr.map(o => strip(((q.wrongReasons || {})[o.k]) || 'هذا الخيار غير صحيح.')) });
      }));
    }
    /* بنك العدّاء: خيارات قصيرة جداً */
    if (!run.length) run = main.filter(q => q.o.length >= 3 && q.o.slice(0, 3).every(o => o.length <= 22) && q.q.length <= 110).slice(0, 15).map(q => Object.assign({}, q, { o: q.o.slice(0, 3), wn: q.wn.slice(0, 2) }));
    if (run.length < 10) run = run.concat(main.filter(q => !run.includes(q) && q.o.length >= 2 && q.o.every(o => o.length <= 30)).slice(0, 12 - run.length).map(q => Object.assign({}, q, { o: q.o.slice(0, 3), wn: q.wn.slice(0, 2) })));
    const B = { id, L, A, authored: authoredOk, main, run, sj: (A && A.sj) || null };
    cache[id] = B; return B;
  };
  /* توزيع البنك على الألعاب (دون تكرار بين الأربع الأولى) */
  const byD = arr => [1, 2, 3].flatMap(d => PF.shuffle(arr.filter(q => (q.d || 1) === d))).concat(PF.shuffle(arr.filter(q => ![1, 2, 3].includes(q.d || 1))));
  GM.pick = (B, g) => {
    const M = B.main, n = M.length;
    const seg = k => { if (n >= 48) return M.slice(k * 12, k * 12 + 12); const per = Math.max(6, Math.floor(n / 4)); let s = M.slice(k * per, k * per + per); if (s.length < 8) s = s.concat(M.filter(q => !s.includes(q)).slice(0, 12 - s.length)); return s.slice(0, 12); };
    let qs;
    if (g === 'race') qs = seg(0); else if (g === 'shot') qs = seg(1); else if (g === 'arch') qs = seg(2); else if (g === 'tower') qs = seg(3);
    else if (g === 'maze') qs = M.filter((_, i) => i % 4 === 3).concat(M.filter((_, i) => i % 4 !== 3)).slice(0, 12).slice(0, 8);
    else if (g === 'mil') { const e = PF.shuffle(M.filter(q => q.d === 1)), m = PF.shuffle(M.filter(q => q.d === 2)), t = PF.shuffle(M.filter(q => q.d >= 3)); qs = e.slice(0, 4).concat(m.slice(0, 4), t.slice(0, 4)); if (qs.length < 12) qs = qs.concat(PF.shuffle(M.filter(q => !qs.includes(q))).slice(0, 12 - qs.length)); return qs.slice(0, 12).sort((a, b) => a.d - b.d); }
    else if (g === 'run') qs = B.run.slice(0, 12);
    else if (g === 'battle') qs = M.slice();
    else qs = M.slice(0, 12);
    return byD(qs);
  };
  /* تجهيز سؤال للعرض: خلط الخيارات، أو اختصارها إلى n مع إبقاء الصحيح وأقوى الخاطئة */
  GM.prep = (q, n) => {
    let o = q.o.slice(), wn = q.wn.slice(); const right = o[0];
    if (n && o.length > n) { o = o.slice(0, n); wn = wn.slice(0, n - 1); }
    const map = {}; o.slice(1).forEach((t, i) => { map[t] = wn[i] || ''; });
    const sh = PF.shuffle(o);
    return Object.assign({}, q, { opts: sh, ai: sh.indexOf(right), right, wnMap: map });
  };

  /* ---------- الصوت والموسيقى المركّبة ---------- */
  const A = GM.audio = { vol: get('vol', .7), mute: get('mute', false), ctx: null, bgm: null, duck: 1 };
  A.ac = () => { try { if (!A.ctx) A.ctx = new (W.AudioContext || W.webkitAudioContext)(); if (A.ctx.state === 'suspended') A.ctx.resume(); } catch (e) { } return A.ctx; };
  A.tone = (f, d = .12, type = 'sine', v = .16, delay = 0, f2) => {
    if (A.mute || !A.vol) return; const c = A.ac(); if (!c) return;
    try { const t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v * A.vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + .03); } catch (e) { }
  };
  A.noise = (d = .3, v = .12, f = 1200, delay = 0) => {
    if (A.mute || !A.vol) return; const c = A.ac(); if (!c) return;
    try { const t = c.currentTime + delay, n = c.sampleRate * d, b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; fl.type = 'bandpass'; fl.frequency.value = f; g.gain.value = v * A.vol; s.connect(fl).connect(g).connect(c.destination); s.start(t); } catch (e) { }
  };
  GM.sfx = {
    ok() { A.tone(660, .1, 'triangle'); A.tone(990, .16, 'triangle', .16, .09); },
    bad() { A.tone(170, .28, 'sawtooth', .1); },
    click() { A.tone(720, .05, 'triangle', .1); },
    count() { A.tone(520, .12, 'square', .09); },
    go() { A.tone(1040, .35, 'square', .1); },
    nitro() { A.noise(.5, .25, 900); A.tone(200, .5, 'sawtooth', .06, 0, 900); },
    coin() { A.tone(988, .06, 'square', .08); A.tone(1319, .16, 'square', .08, .06); },
    shoot() { A.noise(.18, .2, 2400); A.tone(900, .15, 'triangle', .08, 0, 300); },
    hit() { A.noise(.12, .3, 500); A.tone(140, .18, 'sine', .2); },
    combo() { [784, 988, 1175].forEach((f, i) => A.tone(f, .1, 'triangle', .12, i * .06)); },
    win() { [523, 659, 784, 1046, 1318].forEach((f, i) => A.tone(f, .2, 'triangle', .15, i * .1)); },
    heart() { A.tone(330, .18, 'square', .1); A.tone(220, .3, 'square', .1, .14); },
    whoosh() { A.noise(.35, .14, 1600); },
    bell() { A.tone(1568, .6, 'sine', .14); A.tone(2093, .5, 'sine', .08, .02); }
  };
  /* موسيقى خلفية حلقية: tense (مليون/معركة) أو drive (سباق/عدّاء) */
  GM.music = {
    start(kind) {
      GM.music.stop(); if (A.mute) return; const c = A.ac(); if (!c) return;
      const master = c.createGain(); master.gain.value = .0001; master.connect(c.destination); master.gain.exponentialRampToValueAtTime(.06 * A.vol, c.currentTime + 1.2);
      const notes = kind === 'drive' ? [55, 55, 65.4, 55, 73.4, 55, 65.4, 49] : [55, 58.3, 55, 51.9, 55, 58.3, 61.7, 51.9];
      const step = kind === 'drive' ? .22 : .42; let k = 0, next = c.currentTime + .1, alive = true;
      const tick = () => {
        if (!alive) return;
        while (next < c.currentTime + .6) {
          const f = notes[k % notes.length] * (kind === 'drive' ? 2 : 1), o = c.createOscillator(), g = c.createGain(), fl = c.createBiquadFilter();
          o.type = kind === 'drive' ? 'sawtooth' : 'triangle'; o.frequency.value = f; fl.type = 'lowpass'; fl.frequency.value = kind === 'drive' ? 700 : 500;
          g.gain.setValueAtTime(.0001, next); g.gain.exponentialRampToValueAtTime(.7 * A.duck, next + .02); g.gain.exponentialRampToValueAtTime(.0001, next + step * .95);
          o.connect(fl).connect(g).connect(master); o.start(next); o.stop(next + step);
          if (kind === 'drive' && k % 2 === 0) { const kk = c.createOscillator(), kg = c.createGain(); kk.frequency.setValueAtTime(120, next); kk.frequency.exponentialRampToValueAtTime(40, next + .12); kg.gain.setValueAtTime(.8 * A.duck, next); kg.gain.exponentialRampToValueAtTime(.0001, next + .14); kk.connect(kg).connect(master); kk.start(next); kk.stop(next + .15); }
          if (kind !== 'drive' && k % 4 === 0) { const p = c.createOscillator(), pg = c.createGain(); p.type = 'sine'; p.frequency.value = f * 4; pg.gain.setValueAtTime(.0001, next); pg.gain.exponentialRampToValueAtTime(.25 * A.duck, next + .3); pg.gain.exponentialRampToValueAtTime(.0001, next + step * 3.5); p.connect(pg).connect(master); p.start(next); p.stop(next + step * 3.6); }
          next += step; k++;
        }
        A.bgmT = setTimeout(tick, 200);
      };
      tick();
      A.bgm = { stop() { alive = false; clearTimeout(A.bgmT); try { master.gain.cancelScheduledValues(c.currentTime); master.gain.setValueAtTime(master.gain.value, c.currentTime); master.gain.exponentialRampToValueAtTime(.0001, c.currentTime + .3); setTimeout(() => master.disconnect(), 400); } catch (e) { } } };
    },
    stop() { if (A.bgm) { A.bgm.stop(); A.bgm = null; } },
    duck(on) { A.duck = on ? .25 : 1; }
  };
  GM.setVol = v => { A.vol = Math.max(0, Math.min(1, v)); set('vol', A.vol); };
  GM.isMuted = () => !!A.mute;
  GM.toggleMute = () => { A.mute = !A.mute; set('mute', A.mute); if (A.mute) GM.music.stop(); return A.mute; };

  /* ---------- أدوات مشتركة للألعاب ---------- */
  GM.hasGL2 = () => { if (get('force2d', false)) return false; try { const c = D.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } };
  GM.quality = () => get('q', 'mid');
  /* لوحة رسم عالية الدقة تتبع حجم العنصر */
  GM.canvas = (host, cls) => {
    const cv = D.createElement('canvas'); cv.className = cls || 'gm-cv'; host.append(cv); const c = cv.getContext('2d');
    const fit = () => { const r = cv.getBoundingClientRect(), dpr = Math.min(2, W.devicePixelRatio || 1); const w = Math.max(10, Math.round(r.width * dpr)), hh = Math.max(10, Math.round(r.height * dpr)); if (cv.width !== w || cv.height !== hh) { cv.width = w; cv.height = hh; } c.setTransform(dpr, 0, 0, dpr, 0, 0); return { w: r.width, h: r.height }; };
    return { cv, c, fit };
  };
  /* حلقة حركة مربوطة بالزمن، تتوقف عند الإيقاف أو إخفاء الصفحة */
  GM.loop = (fn, ctx) => {
    let last = performance.now(), id = 0, alive = true;
    const f = t => { if (!alive) return; const dt = Math.min(.05, (t - last) / 1000) * (GM.timeScale || 1); last = t; if (!ctx.paused && !D.hidden) fn(dt, t / 1000); id = requestAnimationFrame(f); };
    id = requestAnimationFrame(f);
    return () => { alive = false; cancelAnimationFrame(id); };
  };
  /* لف النص العربي في لوحة مرسومة */
  GM.wrap = (c, text, maxW) => { const words = String(text).split(/\s+/), lines = []; let cur = ''; words.forEach(w => { const t = cur ? cur + ' ' + w : w; if (c.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }); if (cur) lines.push(cur); return lines; };
  GM.FONT = 'Alexandria, "Readex Pro", Tahoma, sans-serif';
})();
