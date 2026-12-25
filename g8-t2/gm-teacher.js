/* =====================================================
   gm-teacher.js — «👤 ملفي العلمي» + «👨‍🏫 لوحة المعلم — متابعة الطلاب» + ورقة العمل ومفتاحها
   المسارات: #/gm-me   #/gm-t[/<tab>]   #/gm/<Lxx>/sheet   #/gm/<Lxx>/key
   البيانات: محاولات هذا الجهاز فقط (لا توجد قاعدة بيانات مركزية لحسابات الطلاب) — يُصرَّح بذلك في كل شاشة
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF, GM = W.GM;
  if (!PF || !GM) return;
  const h = (...a) => PF.h(...a), toAr = x => PF.toAr(x);
  const gName = g => (GM.byId(g) || { name: g }).name, lName = id => { const l = PF.info(id) || {}; return l.code ? l.code + ' ' + (l.part || '') + ' ' + l.title : id; };
  const avg = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : 0;
  const fmt = t => new Date(t).toLocaleString('ar-BH', { dateStyle: 'short', timeStyle: 'short' });
  const LOCAL = '💾 تعرض هذه الصفحة ما على هذا الجهاز: محاولاتك أنت + النتائج التي استوردتها من رسائل الطلاب في تبويب «📥 النتائج الواردة». لا توجد قاعدة بيانات مركزية.';

  /* ======================= ملفي العلمي ======================= */
  PF.routes['gm-me'] = () => {
    const w = GM.who();
    if (!w) { const host = h('div'); PF.page('ملفي العلمي', PF.head('👤 ملفي العلمي', 'اختر شعبتك واسمك أولاً', '', '#22c55e'), host); GM.gate(host, {}, () => PF.routes['gm-me']()); return; }
    const p = GM.prof(w), lv = GM.level(p.xp), mine = GM.atts().filter(a => a.sec === w.sec && a.i === w.i), mis = Object.values(GM.mis(w));
    const rows = {}; mine.forEach(a => { const k = a.L + '|' + a.g; (rows[k] = rows[k] || { L: a.L, g: a.g, s: [] }).s.push(a.score); });
    const conc = {}; mine.forEach(a => (a.ans || []).forEach(x => { if (!x.c) return; conc[x.c] = conc[x.c] || { ok: 0, n: 0 }; conc[x.c].n++; if (x.ok) conc[x.c].ok++; }));
    const strong = Object.keys(conc).filter(k => conc[k].n >= 2 && conc[k].ok / conc[k].n >= .85), weak = Object.keys(conc).filter(k => conc[k].ok / conc[k].n < .6);
    const avSel = h('div', { class: 'gm-avs' }, GM.AVATARS.map((a, i) => h('button', { type: 'button', class: p.av === i ? 'on' : '', title: a[1], onclick: () => { p.av = i; GM.saveProf(w, p); PF.routes['gm-me'](); } }, a[0], h('small', null, a[1]))));
    const pct = lv.next ? Math.round((p.xp - lv.from) / (lv.next - lv.from) * 100) : 100;
    PF.page('ملفي العلمي',
      h('header', { class: 'gm-me-h pf-card' }, h('div', { class: 'gm-av' }, GM.AVATARS[p.av || 0][0]), h('div', null, h('h1', null, w.name), h('p', null, 'الشعبة ' + w.sec + ' — ' + GM.AVATARS[p.av || 0][1]),
        h('p', { class: 'gm-lvl' }, lv.ic + ' ' + lv.name + ' — ' + toAr(p.xp) + ' نقطة خبرة'), h('div', { class: 'gm-meter' }, h('i', { style: 'width:' + pct + '%' })), h('small', null, lv.next ? 'المستوى التالي: ' + lv.nextName + ' عند ' + toAr(lv.next) : 'أعلى مستوى!')),
        h('button', { class: 'gm-btn sm', type: 'button', onclick: () => { GM.setWho(null); PF.routes['gm-me'](); } }, 'لست أنا؟ غيّر')),
      h('section', { class: 'pf-card' }, h('h3', null, '🧑‍🔬 اختر شخصيتك العلمية'), avSel),
      h('div', { class: 'gm-kv big' }, [['المحاولات', mine.length], ['الألعاب المكتملة', new Set(mine.map(a => a.L + a.g)).size], ['متوسط الدرجات', avg(mine.map(a => a.score))], ['آخر لعب', mine.length ? fmt(mine[mine.length - 1].t) : '—']].map(k => h('div', null, h('small', null, k[0]), h('b', null, typeof k[1] === 'number' ? toAr(k[1]) : k[1])))),
      h('section', { class: 'pf-card' }, h('h3', null, '🎖️ الأوسمة'), h('div', { class: 'gm-bgrid' }, Object.entries(GM.BADGES).map(([k, b]) => h('div', { class: 'gm-bd' + (p.badges.includes(k) ? ' on' : '') }, h('i', null, b[0]), h('b', null, b[1]), h('small', null, b[2]))))),
      h('section', { class: 'pf-card' }, h('h3', null, '📊 نتائجي'), Object.keys(rows).length ? h('div', { class: 'gm-tw' }, h('table', { class: 'gm-t' }, h('thead', null, h('tr', null, ['الدرس', 'اللعبة', 'أعلى درجة', 'المحاولات', 'المتوسط'].map(x => h('th', null, x)))),
        h('tbody', null, Object.values(rows).map(r => h('tr', null, h('td', null, lName(r.L)), h('td', null, gName(r.g)), h('td', null, toAr(Math.max(...r.s))), h('td', null, toAr(r.s.length)), h('td', null, toAr(avg(r.s)))))))) : h('p', null, 'لم تلعب بعد. افتح ألعاب أي درس من «ألعاب الدروس».')),
      h('div', { class: 'gm-cols' }, h('section', { class: 'pf-card gm-weak' }, h('h3', null, '📌 أحتاج إلى مراجعة'), weak.length ? h('ul', null, weak.map(k => h('li', null, k))) : h('p', null, '—')),
        h('section', { class: 'pf-card gm-good' }, h('h3', null, '💪 نقاط قوتي'), strong.length ? h('ul', null, strong.map(k => h('li', null, k))) : h('p', null, '—'))),
      h('section', { class: 'pf-card' }, h('h3', null, '🎯 إعادة أخطائي'), h('p', null, 'لديك ' + toAr(mis.length) + ' سؤالاً أخطأت فيها في الألعاب. صحّحت حتى الآن ' + toAr(p.fixed || 0) + ' من ٥ لوسام «مكتشف الأخطاء».'),
        mis.length ? h('button', { class: 'gm-btn pri', type: 'button', onclick: () => GM.open(mis[0].L, 'quiz', { qs: PF.shuffle(mis).slice(0, 12).map(x => ({ id: x.id, key: x.key, q: x.q, o: x.o, why: x.why, wn: x.wn || [], hint: x.hint, c: x.c, slide: x.slide, d: 1 })) }) }, '🎯 ابدأ جولة الأخطاء') : null),
      h('p', { class: 'gm-note' }, '💾 ملفك محفوظ على هذا الجهاز فقط.'), h('div', { class: 'pf-acts' }, PF.btn('🎮 ألعاب الدروس', '#/gm', 'pri')));
  };

  /* ======================= لوحة المعلم ======================= */
  const TABS = [['in', '📥 النتائج الواردة'], ['st', '👥 الطلاب'], ['done', '✅ الإنجاز'], ['cmp', '📊 مقارنة الشعب'], ['hard', '🧩 الأسئلة الأصعب'], ['top', '🏆 لوحة الصدارة'], ['all', '🕒 كل المحاولات'], ['bt', '⚔️ واجبات المعركة'], ['set', '⚙️ الإعدادات والتحقق']];
  PF.routes['gm-t'] = ([tab]) => {
    tab = TABS.some(t => t[0] === tab) ? tab : 'in';
    const st = Object.assign({ sec: 'all', L: 'all', q: '' }, GM.get('tf', {}));
    const atts = GM.atts(), body = h('div', { class: 'gm-tb' });
    const secs = GM.sections(), ls = PF.READY();
    const flt = () => atts.filter(a => (st.sec === 'all' || a.sec === st.sec) && (st.L === 'all' || a.L === st.L) && (!st.q || PF.S.norm(a.name).includes(PF.S.norm(st.q))));
    const sel = (k, opts) => { const s = h('select', { class: 'gm-in', onchange: e => { st[k] = e.target.value; GM.set('tf', st); paint(); } }, opts.map(o => h('option', { value: o[0] }, o[1]))); s.value = st[k]; return s; };
    const q = h('input', { class: 'gm-in', type: 'search', placeholder: '🔍 بحث بالاسم', value: st.q, oninput: e => { st.q = e.target.value; GM.set('tf', st); paint(); } });
    const csv = (name, head, rows) => PF.saveFile(name + '.csv', '﻿' + [head].concat(rows).map(r => r.map(c => '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"').join(',')).join('\r\n'), 'text/csv');
    const tbl = (head, rows) => h('div', { class: 'gm-tw' }, h('table', { class: 'gm-t' }, h('thead', null, h('tr', null, head.map(x => h('th', null, x)))), h('tbody', null, rows)));
    const nameOf = (sec, i) => { const R = GM.names(sec); return R.names[i - 1] || ('الطالب رقم ' + toAr(i)); };
    function paint() {
      const A = flt();
      let out;
      if (tab === 'in') {
        const K = PF.linkKeys ? PF.linkKeys() : null;
        const cp = async (t, msg) => { try { await navigator.clipboard.writeText(t); PF.S.toast(msg, 'ok'); } catch (e) { PF.S.modal('انسخ النص', h('textarea', { class: 'gm-in ltr', rows: 4, readonly: '' }, t)); } };
        const links = h('section', { class: 'pf-card' }, h('h3', null, '🔗 الخطوة ١: رابط كل شعبة (يُرسل مرة واحدة)'),
          K ? [h('p', { class: 'gm-note' }, 'انسخ رابط الشعبة وانشره في قناتها على Teams. يفتح الطالب الرابط مرة واحدة فتظهر أسماء شعبته في كل الألعاب على جهازه، ويختار اسمه.'),
            h('div', { class: 'gm-seclinks' }, secs.map(sc => { const u = GM.secLink(sc); return h('div', { class: 'gm-secl' }, h('b', null, 'الشعبة ' + sc), h('input', { class: 'gm-in ltr', readonly: '', value: u || '' }), h('button', { class: 'gm-btn sm pri', type: 'button', onclick: () => cp(u, '🔗 نُسخ رابط الشعبة ' + sc) }, '📋 نسخ')); })),
            h('button', { class: 'gm-btn sm', type: 'button', onclick: () => cp(secs.map(sc => 'الشعبة ' + sc + ':\n' + GM.secLink(sc)).join('\n\n'), '🔗 نُسخت روابط الشعب كلها') }, '📋 نسخ روابط الشعب الست معاً')]
            : [h('p', { class: 'gm-note warn' }, '🔒 كشف الأسماء مقفل على هذا الجهاز، لذلك لا تظهر روابط الشعب. افتحه برمز المعلم ثم ارجع إلى هذه الصفحة.'), PF.btn('🔑 افتح كشف الطلاب', '#/teacher', 'sm pri')],
          GM.base() === location.href.split('#')[0] && /claude|localhost|127\.0/.test(location.host) ? h('p', { class: 'gm-note' }, 'ℹ️ تأكد أن «رابط المنصة المنشور» في لوحة المعلم هو الرابط الذي يفتحه الطلاب.') : null);
        const ta = h('textarea', { class: 'gm-in gm-inbox', rows: 7, placeholder: 'الصق هنا رسائل النتائج التي وصلتك من الطلاب في Teams — رسالة واحدة أو عشرات الرسائل معاً (يمكنك نسخ المحادثة كاملة).' });
        const msg = h('p', { class: 'gm-note' });
        const imp = h('section', { class: 'pf-card' }, h('h3', null, '📥 الخطوة ٢: استلم النتائج'),
          h('p', { class: 'gm-note' }, 'بعد كل لعبة يضغط الطالب «📨 أرسل نتيجتك للمعلم» ويلصق الرسالة في محادثتك. انسخ الرسائل من Teams والصقها هنا، فتُضاف النتائج إلى كشف الشعبة وكل تبويبات المتابعة.'),
          ta, h('div', { class: 'gm-acts' }, h('button', { class: 'gm-btn pri', type: 'button', onclick: () => {
            const L = GM.rpRead(ta.value); if (!L.length) { msg.textContent = '⚠️ لم أجد أي رمز نتيجة (يبدأ بـ PFR1) في النص الملصق.'; msg.className = 'gm-note warn'; return; }
            const r = GM.rpImport(L); ta.value = '';
            PF.S.toast('✔️ أُضيفت ' + toAr(r.add) + ' نتيجة', 'ok');
            msg.textContent = '✔️ جديدة: ' + toAr(r.add) + ' — مكررة سبق استلامها: ' + toAr(r.dup) + (r.bad ? ' — تالفة: ' + toAr(r.bad) : '') + (r.warn ? ' — ⚠️ ' + toAr(r.warn) + ' نتيجة رمزها لا يطابق بياناتها (ربما عُدّلت) وعليها علامة ⚠️' : '');
            msg.className = 'gm-note ' + (r.warn || r.bad ? 'warn' : 'okc');
            setTimeout(() => { paint(); }, 900);
          } }, '📥 استيراد النتائج'), h('button', { class: 'gm-btn sm', type: 'button', onclick: async () => { try { ta.value = await navigator.clipboard.readText(); } catch (e) { PF.S.toast('الصق يدوياً بالضغط المطوّل أو Ctrl+V'); } } }, '📋 لصق من الحافظة')), msg);
        /* من أرسل ومن لم يرسل */
        const S = st.sec === 'all' ? secs[0] : st.sec, Lid = st.L === 'all' ? null : st.L, R = GM.names(S);
        const got = atts.filter(a => a.src === 'in' && a.sec === S && (!Lid || a.L === Lid));
        const per = {}; got.forEach(a => { (per[a.i] = per[a.i] || []).push(a); });
        const sent = Object.keys(per).length, N = R.names.length;
        const rows = R.names.map((n, k) => { const a = per[k + 1] || []; const best = {}; a.forEach(x => { const kk = x.L + '|' + x.g; if (!best[kk] || x.score > best[kk].score) best[kk] = x; });
          const items = Object.values(best).sort((x, y) => x.L.localeCompare(y.L));
          return h('tr', { class: a.length ? '' : 'mut' }, h('td', null, toAr(k + 1)), h('td', null, n), h('td', null, a.length ? '✅ أرسل' : '⏳ لم يرسل'),
            h('td', null, items.length ? items.map(x => h('span', { class: 'gm-chip ' + (x.score >= 80 ? 'okc' : '') }, (Lid ? '' : (PF.info(x.L) || {}).code + ' ') + gName(x.g) + ': ' + toAr(x.score) + '٪' + (x.ver === false ? ' ⚠️' : ''))) : '—'),
            h('td', null, a.length ? fmt(Math.max(...a.map(x => x.t))) : '—')); });
        const miss = R.names.filter((n, k) => !per[k + 1]);
        const sum = h('section', { class: 'pf-card' }, h('h3', null, '📋 الخطوة ٣: من أنجز ومن لم ينجز'),
          h('p', { class: 'gm-note' }, 'الشعبة ' + S + ' — ' + (Lid ? 'الدرس ' + lName(Lid) : 'كل الدروس') + ' (غيّرهما من القائمتين في الأعلى). أرسل ' + toAr(sent) + ' من ' + toAr(N) + ' طالباً.'),
          R.real ? null : h('p', { class: 'gm-note warn' }, '🔒 الكشف مقفل: تظهر أرقام الطلاب بدل أسمائهم. الرقم هو ترتيب الطالب في كشف الشعبة.'),
          h('div', { class: 'gm-acts' }, miss.length ? h('button', { class: 'gm-btn sm', type: 'button', onclick: () => cp('طلاب الشعبة ' + S + ' الذين لم يرسلوا نتيجة' + (Lid ? ' الدرس ' + lName(Lid) : '') + ':\n' + miss.join('\n'), '📋 نُسخت قائمة من لم يرسل') }, '📋 نسخ أسماء من لم يرسل (' + toAr(miss.length) + ')') : null,
            h('button', { class: 'gm-btn sm', type: 'button', onclick: () => csv('النتائج-الواردة-' + S, ['الشعبة', 'رقم الطالب', 'الطالب', 'الدرس', 'اللعبة', 'الوضع', 'الصحيحة', 'من', 'الدرجة', 'الرمز سليم', 'الوقت'], got.slice().sort((x, y) => x.i - y.i || x.t - y.t).map(a => [a.sec, a.i, nameOf(a.sec, a.i), lName(a.L), gName(a.g), a.mode === 'off' ? 'رسمي' : 'تدريب', a.cor, a.tot, a.score, a.ver === false ? 'لا' : 'نعم', fmt(a.t)])) }, '⬇️ تصدير CSV')),
          tbl(['#', 'الطالب', 'الحالة', 'النتائج المرسلة (أعلى درجة)', 'آخر إرسال'], rows));
        out = [links, imp, sum, h('p', { class: 'gm-note' }, '🔐 للأمانة: هذا ربط بلا خادم مركزي. النتيجة تصلك فقط حين يرسل الطالب رسالته، والرمز يكشف التعديل العادي على الرسالة لكنه لا يمنع طالباً متمرساً من تزويره؛ للدرجات الرسمية اعتمد الاختبار داخل الحصة.')];
      } else if (tab === 'st') {
        const by = {}; A.forEach(a => { const k = a.sec + '|' + a.i; (by[k] = by[k] || []).push(a); });
        const rows = Object.entries(by).map(([k, a]) => { const wrongC = {}; a.forEach(x => (x.ans || []).forEach(y => { if (!y.ok && y.c) wrongC[y.c] = (wrongC[y.c] || 0) + 1; })); return { k, sec: a[0].sec, i: a[0].i, name: a[0].name, n: a.length, avg: avg(a.map(x => x.score)), games: new Set(a.map(x => x.L + x.g)).size, need: Object.entries(wrongC).sort((x, y) => y[1] - x[1]).slice(0, 2).map(x => x[0]).join('، '), last: Math.max(...a.map(x => x.t)), a }; }).sort((x, y) => x.sec.localeCompare(y.sec) || x.i - y.i);
        out = [h('div', { class: 'gm-acts' }, h('button', { class: 'gm-btn sm', type: 'button', onclick: () => csv('متابعة-الطلاب', ['الشعبة', 'الطالب', 'المحاولات', 'المتوسط', 'الألعاب المكتملة', 'يحتاج مراجعة', 'آخر لعب'], rows.map(r => [r.sec, r.name, r.n, r.avg, r.games, r.need, fmt(r.last)])) }, '⬇️ تصدير CSV')),
          rows.length ? tbl(['الطالب', 'الشعبة', 'المحاولات', 'المتوسط', 'الألعاب المكتملة', 'يحتاج مراجعة', 'آخر لعب'], rows.map(r => h('tr', null, h('td', null, h('button', { class: 'gm-link', type: 'button', onclick: () => student(r) }, r.name)), h('td', null, r.sec), h('td', null, toAr(r.n)), h('td', null, toAr(r.avg)), h('td', null, toAr(r.games)), h('td', null, r.need || '—'), h('td', null, fmt(r.last))))) : h('p', null, 'لا توجد محاولات على هذا الجهاز بعد.')];
      } else if (tab === 'done') {
        const S = st.sec === 'all' ? secs[0] : st.sec, L = st.L === 'all' ? (ls[0] || {}).id : st.L, games = [GM.byId('hw1'), GM.byId('hw2')].concat(GM.GAMES.filter(g => g.id !== 'sj'), [GM.BATTLE]);
        const R = GM.names(S);
        out = [h('p', { class: 'gm-note' }, 'الشعبة ' + S + ' — الدرس ' + lName(L) + ' (اختر الشعبة والدرس من الأعلى). ✔ مع أعلى درجة، و«—» لمن لم يلعب.'),
          tbl(['الطالب'].concat(games.map(g => g.ic + ' ' + g.name)), R.names.map((n, k) => h('tr', null, h('td', null, n), games.map(g => { const s = atts.filter(a => a.sec === S && a.i === k + 1 && a.L === L && a.g === g.id).map(a => a.score); return h('td', { class: s.length ? (Math.max(...s) >= 80 ? 'okc' : '') : 'mut' }, s.length ? '✔ ' + toAr(Math.max(...s)) : '—'); }))))];
      } else if (tab === 'cmp') {
        out = tbl(['الشعبة', 'متوسط الدرجات', 'من لعب من طلابها', 'المحاولات', 'محاولات رسمية'], secs.map(s => { const a = A.filter(x => x.sec === s), who = new Set(a.map(x => x.i)).size, n = (W.STUDENTS_COUNT || {})[s] || GM.names(s).names.length; return h('tr', null, h('td', null, s), h('td', null, a.length ? toAr(avg(a.map(x => x.score))) : '—'), h('td', null, toAr(who) + ' / ' + toAr(n) + ' (' + toAr(n ? Math.round(who / n * 100) : 0) + '٪)'), h('td', null, toAr(a.length)), h('td', null, toAr(a.filter(x => x.mode === 'off').length))); }));
      } else if (tab === 'hard') {
        const Q = {}; A.forEach(a => (a.ans || []).forEach(x => { const k = x.key || x.q; const o = Q[k] = Q[k] || { q: x.q, L: a.L, c: x.c, n: 0, bad: 0, picks: {} }; o.n++; if (!x.ok) { o.bad++; if (x.pick) o.picks[x.pick] = (o.picks[x.pick] || 0) + 1; } }));
        const rows = Object.values(Q).filter(o => o.n >= 1 && o.bad).sort((a, b) => b.bad / b.n - a.bad / a.n || b.n - a.n).slice(0, 60);
        out = [h('p', { class: 'gm-note' }, 'الإجابة الخاطئة الأشيع تكشف المفهوم الخاطئ المنتشر بين الطلاب.'), rows.length ? tbl(['السؤال', 'الدرس', 'المفهوم', 'نسبة الخطأ', 'الخاطئة الأشيع'], rows.map(o => { const top = Object.entries(o.picks).sort((a, b) => b[1] - a[1])[0]; return h('tr', null, h('td', null, o.q), h('td', null, lName(o.L)), h('td', null, o.c || '—'), h('td', null, toAr(Math.round(o.bad / o.n * 100)) + '٪ (' + toAr(o.bad) + '/' + toAr(o.n) + ')'), h('td', null, top ? '«' + top[0] + '» ×' + toAr(top[1]) : '—')); })) : h('p', null, 'لا توجد أخطاء مسجّلة بعد.')];
      } else if (tab === 'top') {
        const by = {}; A.forEach(a => { const k = a.sec + '|' + a.i; by[k] = by[k] || { sec: a.sec, i: a.i, name: a.name, xp: 0 }; }); Object.values(by).forEach(r => { r.xp = GM.prof(r).xp; });
        const rows = Object.values(by).sort((a, b) => b.xp - a.xp).slice(0, 30);
        out = rows.length ? tbl(['#', 'الطالب', 'الشعبة', 'نقاط الخبرة', 'المستوى'], rows.map((r, k) => { const lv = GM.level(r.xp); return h('tr', null, h('td', null, k < 3 ? ['🥇', '🥈', '🥉'][k] : toAr(k + 1)), h('td', null, r.name), h('td', null, r.sec), h('td', null, toAr(r.xp)), h('td', null, lv.ic + ' ' + lv.name)); })) : h('p', null, 'لا توجد بيانات بعد.');
      } else if (tab === 'all') {
        const rows = A.slice().reverse().slice(0, 400);
        out = [h('div', { class: 'gm-acts' }, h('button', { class: 'gm-btn sm', type: 'button', onclick: () => csv('كل-المحاولات', ['الوقت', 'الشعبة', 'الطالب', 'الدرس', 'اللعبة', 'الوضع', 'الصحيحة', 'من', 'الدرجة', 'النقاط', 'الثواني'], A.map(a => [fmt(a.t), a.sec, a.name, lName(a.L), gName(a.g), a.mode === 'off' ? 'رسمي' : 'تدريب', a.cor, a.tot, a.score, a.pts, a.secs])) }, '⬇️ تصدير CSV')),
          rows.length ? tbl(['الوقت', 'الطالب', 'الشعبة', 'الدرس', 'اللعبة', 'الوضع', 'الدرجة'], rows.map(a => h('tr', null, h('td', null, fmt(a.t)), h('td', null, a.name), h('td', null, a.sec), h('td', null, lName(a.L)), h('td', null, gName(a.g)), h('td', null, a.mode === 'off' ? '📋 رسمي' : '🧪 تدريب'), h('td', null, toAr(a.score))))) : h('p', null, 'لا توجد محاولات بعد.')];
      } else if (tab === 'bt') {
        const a = A.filter(x => x.g === 'battle'); const by = {}; a.forEach(x => { const k = x.L; (by[k] = by[k] || []).push(x); });
        out = Object.keys(by).length ? tbl(['الدرس', 'من أنجز', 'أفضل نسبة', 'عدد المحاولات'], Object.entries(by).map(([L, x]) => h('tr', null, h('td', null, lName(L)), h('td', null, toAr(new Set(x.map(y => y.sec + y.i)).size) + ' طالباً'), h('td', null, toAr(Math.max(...x.map(y => y.score))) + '٪'), h('td', null, toAr(x.length))))) : h('p', null, 'لا توجد محاولات معركة بعد.');
      } else {
        const c = Object.assign({ mastery: 80 }, GM.get('cfg', {}));
        const m = h('input', { class: 'gm-in', type: 'number', min: 50, max: 100, value: c.mastery, onchange: e => { c.mastery = Math.max(50, Math.min(100, +e.target.value || 80)); GM.set('cfg', c); PF.S.toast('✔️ حُفظت نسبة الإتقان على هذا الجهاز', 'ok'); } });
        const vf = { name: h('input', { class: 'gm-in', placeholder: 'اسم الطالب كما في الشهادة' }), sec: h('select', { class: 'gm-in' }, secs.map(s => h('option', { value: s }, s))), L: h('select', { class: 'gm-in' }, ls.map(l => h('option', { value: l.id }, l.code + ' ' + (l.part || '') + ' ' + l.title))), g: h('select', { class: 'gm-in' }, GM.GAMES.concat([GM.BATTLE]).map(g => h('option', { value: g.id }, g.name))), score: h('input', { class: 'gm-in', type: 'number', placeholder: 'النسبة' }), date: h('input', { class: 'gm-in', type: 'date' }), code: h('input', { class: 'gm-in ltr', placeholder: 'رمز التحقق' }) };
        const res = h('p', { class: 'gm-note' });
        out = [h('section', { class: 'pf-card' }, h('h3', null, '🎯 نسبة الإتقان للشهادة'), h('label', { class: 'gm-lbl' }, 'النسبة المئوية (الافتراضي ٨٠٪)', m), h('p', { class: 'gm-note' }, 'تُطبَّق على الألعاب المفتوحة من هذا الجهاز. أجهزة الطلاب تستخدم ٨٠٪.')),
          h('section', { class: 'pf-card' }, h('h3', null, '🔐 التحقق من شهادة طالب'), h('div', { class: 'gm-vf' }, Object.entries(vf).map(([k, el]) => el)), h('button', { class: 'gm-btn pri', type: 'button', onclick: () => { const ok = GM.certCode({ name: vf.name.value.trim(), sec: vf.sec.value, L: vf.L.value, g: vf.g.value, score: +vf.score.value, date: vf.date.value }) === vf.code.value.trim().toUpperCase(); res.textContent = ok ? '✅ الشهادة صحيحة: البيانات تطابق رمز التحقق.' : '❌ لا تطابق: تأكد من كتابة الاسم والنسبة والتاريخ كما في الشهادة تماماً.'; res.className = 'gm-note ' + (ok ? 'okc' : 'warn'); } }, 'تحقّق'), res),
          h('section', { class: 'pf-card' }, h('h3', null, '🔗 روابط الطلاب'), h('p', null, PF.linkKeys && PF.linkKeys() ? '✅ مفاتيح أسماء الشعب متاحة على هذا الجهاز: روابط الألعاب التي تنسخها تُظهر للطالب أسماء شعبته.' : '🔒 افتح كشف الطلاب برمز المعلم (من لوحة المعلم) لتتضمن روابط الألعاب أسماء الطلاب.'), PF.btn('🧑‍🏫 لوحة المعلم الرئيسية', '#/teacher', 'sm')),
          h('section', { class: 'pf-card' }, h('h3', null, '🧹 بيانات هذا الجهاز'), h('p', null, 'عدد المحاولات المحفوظة: ' + toAr(atts.length)), h('button', { class: 'gm-btn sm', type: 'button', onclick: () => PF.S.ask('مسح كل محاولات الألعاب المحفوظة على هذا الجهاز؟ (لا يمكن التراجع — صدّر CSV أولاً إن احتجت)', () => { GM.set('att', []); PF.routes['gm-t'](['set']); }) }, '🗑️ مسح المحاولات'))];
      }
      PF.rc(body, out); PF.S.arabize && PF.S.arabize(body);
    }
    function student(r) {
      const a = r.a.slice().sort((x, y) => x.t - y.t);
      const pts = a.map((x, i) => [i, x.score]), Wd = 560, Ht = 160, sx = i => 20 + i * (Wd - 40) / Math.max(1, pts.length - 1), sy = v => Ht - 20 - v / 100 * (Ht - 40);
      const svg = '<svg viewBox="0 0 ' + Wd + ' ' + Ht + '" class="gm-spark"><line x1="20" x2="' + (Wd - 20) + '" y1="' + sy(80) + '" y2="' + sy(80) + '" stroke="#22c55e" stroke-dasharray="6 6"/><polyline fill="none" stroke="#6366f1" stroke-width="4" points="' + pts.map(p => sx(p[0]) + ',' + sy(p[1])).join(' ') + '"/>' + pts.map(p => '<circle r="5" fill="#6366f1" cx="' + sx(p[0]) + '" cy="' + sy(p[1]) + '"/>').join('') + '</svg>';
      PF.S.modal('📈 تطوّر ' + r.name + ' (' + r.sec + ')', h('div', null, h('div', { html: svg }), h('p', { class: 'gm-note' }, 'الخط الأخضر = نسبة الإتقان ٨٠٪.'),
        tbl(['الوقت', 'الدرس', 'اللعبة', 'الوضع', 'الدرجة'], a.slice().reverse().map(x => h('tr', null, h('td', null, fmt(x.t)), h('td', null, lName(x.L)), h('td', null, gName(x.g)), h('td', null, x.mode === 'off' ? 'رسمي' : 'تدريب'), h('td', null, toAr(x.score)))))), { wide: true });
    }
    PF.page('لوحة المعلم — متابعة الطلاب', PF.head('👨‍🏫 لوحة المعلم — متابعة الطلاب', 'نتائج ألعاب الدروس وواجبات المعركة', LOCAL, '#8b5cf6'),
      h('nav', { class: 'gm-tabs' }, TABS.map(t => h('a', { href: '#/gm-t/' + t[0], class: t[0] === tab ? 'on' : '' }, t[1]))),
      h('div', { class: 'gm-flt pf-card' }, sel('sec', [['all', 'كل الشعب']].concat(secs.map(s => [s, s]))), sel('L', [['all', 'كل الدروس']].concat(ls.map(l => [l.id, l.code + ' ' + (l.part || '') + ' ' + l.title]))), q),
      body);
    paint();
  };

  /* ======================= ورقة العمل ومفتاح الإجابة ======================= */
  GM.sheet = async (id, key) => {
    const inf = PF.info(id), B = await GM.bank(id), cur = PF.CUR(), wd = GM.world(id);
    const qs = [1, 2, 3].flatMap(d => B.main.filter(q => q.d === d)).filter(q => q.o.length >= 3).slice(0, 20);
    const LT = ['أ', 'ب', 'ج', 'د'];
    const items = qs.map((q, i) => { const o = PF.seeded(q.o.slice(0, 4), 97 + i * 13), ai = o.indexOf(q.o[0]); return { q, o, ai }; });
    PF.page((key ? 'مفتاح الإجابة' : 'ورقة العمل') + ' — ' + inf.title,
      h('div', { class: 'pf-acts noprint' }, h('button', { class: 'gm-btn pri', type: 'button', onclick: () => print() }, '🖨️ طباعة / حفظ PDF'), PF.btn(key ? '🧾 ورقة العمل' : '🔑 مفتاح الإجابة', '#/gm/' + id + '/' + (key ? 'sheet' : 'key'), 'sm'), PF.btn('🎮 ألعاب الدرس', '#/gm/' + id, 'sm')),
      h('p', { class: 'gm-note noprint' }, '💡 لحفظها PDF: اضغط «طباعة» ثم اختر «حفظ بتنسيق PDF» من قائمة الطابعة.'),
      h('article', { class: 'gm-sheet', style: '--w1:' + wd.c1 },
        h('header', null, h('img', { src: W.MOE_LOGO || '', alt: '' }), h('div', null, h('b', null, cur.ministry), h('span', null, cur.school), h('span', null, 'العلوم — ' + (cur.grade || 'الصف الثاني الإعدادي')))),
        h('h1', null, (key ? '🔑 مفتاح إجابة ' : '🧾 ورقة عمل ') + 'الدرس ' + inf.code + ' ' + (inf.part || '') + ': ' + inf.title),
        key ? null : h('div', { class: 'gm-sline' }, h('span', null, 'اسم الطالب: ………………………………'), h('span', null, 'الشعبة: …………'), h('span', null, 'التاريخ: ……………'), h('span', null, 'الدرجة: ……… / ' + toAr(items.length))),
        h('p', { class: 'gm-sins' }, key ? 'الإجابة الصحيحة مظللة مع تفسيرها.' : 'ضع دائرة حول رمز الإجابة الصحيحة.'),
        h('ol', { class: 'gm-sq' }, items.map(x => h('li', null, h('p', null, x.q.q), h('div', { class: 'gm-so' }, x.o.map((t, j) => h('span', { class: key && j === x.ai ? 'on' : '' }, LT[j] + ') ' + t))), key ? h('p', { class: 'gm-sw' }, '✔ ' + LT[x.ai] + ') ' + x.q.o[0] + (x.q.why ? ' — ' + x.q.why : '')) : null))),
        h('footer', null, cur.teacher + ' — ' + cur.school)));
  };
})();
