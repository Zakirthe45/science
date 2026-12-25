/* ============================================================
   رخصة السلامة في المختبر (#/safety)
   ١) صيد المخاطر في مشهد مختبر  ٢) مطابقة رموز الخطر  ٣) اختبار القواعد  ← رخصة مطبوعة
   ============================================================ */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF, X = W.XS, S = W.SCI || {}; if (!PF || !X) return;
  const el = X.el, AR = X.AR, db = X.db('safety');
  const HZ = [
    { x: 236, y: 300, r: 46, t: 'طعام وشراب على طاولة المختبر', d: 'يُمنع الأكل والشرب في المختبر: قد تتلوث الأطعمة بمواد كيميائية.' },
    { x: 404, y: 270, r: 50, t: 'أوراق بجانب لهب مشتعل', d: 'أبعِد المواد القابلة للاشتعال عن اللهب، ولا تترك الموقد مشتعلًا دون مراقبة.' },
    { x: 556, y: 286, r: 38, t: 'قارورة بلا ملصق', d: 'لا تستخدم مادة مجهولة: كل وعاء يجب أن يحمل اسم المادة وتحذيراتها.' },
    { x: 760, y: 300, r: 50, t: 'سلك كهربائي بجانب الماء', d: 'الماء موصل للكهرباء: أبعِد الأجهزة والأسلاك عن المغسلة لتجنّب الصعق.' },
    { x: 330, y: 500, r: 56, t: 'سائل مسكوب على الأرض', d: 'نظّف الانسكاب فورًا وأبلغ المعلم؛ فقد يسبب الانزلاق أو يكون مادة خطرة.' },
    { x: 540, y: 486, r: 50, t: 'حقيبة في ممر الحركة', d: 'الممرات تبقى خالية: الحقائب توضع في المكان المخصص بعيدًا عن طاولات العمل.' },
    { x: 690, y: 510, r: 44, t: 'زجاج مكسور على الأرض', d: 'لا تلمس الزجاج المكسور بيدك؛ أبلغ المعلم ليُجمع بأداة ويوضع في حاوية الزجاج.' },
    { x: 92, y: 380, r: 52, t: 'طفاية الحريق مسدودة بالصناديق', d: 'يجب أن يصل الجميع إلى طفاية الحريق ومخرج الطوارئ دون عوائق.' }];
  const SYM = [
    { k: 'fire', t: 'قابل للاشتعال', d: 'يشتعل بسهولة: أبعِده عن اللهب والحرارة.', g: '<path d="M50 78c-14 0-22-9-22-21 0-12 9-18 12-30 4 7 6 11 6 16 4-4 6-10 5-18 11 8 21 20 21 33 0 12-8 20-22 20z" fill="#111"/><path d="M28 82h44" stroke="#111" stroke-width="5"/>' },
    { k: 'corr', t: 'أكّال', d: 'يتلف الجلد والمعادن: ارتدِ القفازات والنظارات.', g: '<path d="M30 30l10 0-6 16zM58 30h10l-6 16z" fill="#111"/><circle cx="35" cy="52" r="3" fill="#111"/><circle cx="63" cy="52" r="3" fill="#111"/><rect x="22" y="62" width="26" height="8" fill="#111"/><path d="M52 66h28l-4 10H56z" fill="#111"/><path d="M58 60c4-6 10-6 14 0" stroke="#111" stroke-width="3" fill="none"/>' },
    { k: 'tox', t: 'سام', d: 'خطير إذا ابتُلع أو استُنشق أو لامس الجلد.', g: '<ellipse cx="50" cy="40" rx="16" ry="15" fill="#111"/><rect x="42" y="50" width="16" height="10" rx="2" fill="#111"/><circle cx="44" cy="40" r="4" fill="#fff"/><circle cx="56" cy="40" r="4" fill="#fff"/><path d="M28 64l44 16M72 64L28 80" stroke="#111" stroke-width="6" stroke-linecap="round"/>' },
    { k: 'warn', t: 'مهيّج / تحذير', d: 'قد يسبب تهيّج الجلد أو العين أو الجهاز التنفسي.', g: '<rect x="45" y="24" width="10" height="38" rx="5" fill="#111"/><circle cx="50" cy="74" r="6" fill="#111"/>' }];
  const QZ = [
    ['انسكبت مادة كيميائية على يدك. ما أول ما تفعله؟', ['أمسحها بمنديل وأكمل التجربة', 'أغسل يدي بماء جارٍ كثير وأبلغ المعلم فورًا', 'أنتظر حتى تجف', 'أضع عليها مادة أخرى لتعادلها'], 1],
    ['متى ترتدي نظارات الحماية في المختبر؟', ['عند التسخين فقط', 'عند لمس الزجاج فقط', 'طوال إجراء أي تجربة', 'إذا طلب زميلك ذلك'], 2],
    ['عند تسخين سائل في أنبوب اختبار، إلى أين توجّه فوهة الأنبوب؟', ['نحو وجهي لأراقب', 'نحو زميلي', 'بعيدًا عن الجميع', 'إلى الأعلى مباشرة فوق رأسي'], 2],
    ['كيف تشمّ رائحة مادة في المختبر بأمان؟', ['أقرّب أنفي من فوهة الوعاء', 'أحرّك الهواء بيدي من فوق الوعاء نحو أنفي', 'أتذوقها قليلًا', 'لا يجوز شمّ أي مادة إطلاقًا ولو طلبها المعلم'], 1],
    ['انكسر أنبوب زجاجي أثناء التجربة. ماذا تفعل؟', ['أجمعه بيدي بسرعة', 'أرميه في سلة المهملات العادية', 'أبتعد وأبلغ المعلم ليُجمع بأداة مناسبة', 'أتركه وأكمل العمل'], 2],
    ['ماذا تفعل بعد انتهاء التجربة؟', ['أترك الأدوات للحصة التالية', 'أعيد الأدوات وأنظّف مكاني وأغسل يدي', 'أسكب البقايا في أي مغسلة', 'آخذ ما تبقى من المواد للبيت'], 1]];

  const scene = () => X.svg(900, 600, `<defs><linearGradient id="sw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dbeafe"/><stop offset="1" stop-color="#bfdbfe"/></linearGradient><linearGradient id="sf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cbd5e1"/><stop offset="1" stop-color="#94a3b8"/></linearGradient><linearGradient id="sb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#475569"/><stop offset="1" stop-color="#1e293b"/></linearGradient><radialGradient id="sfl"><stop offset="0" stop-color="#fef08a"/><stop offset=".5" stop-color="#fb923c"/><stop offset="1" stop-color="#ef4444" stop-opacity="0"/></radialGradient></defs>
    <rect width="900" height="420" fill="url(#sw)"/><rect y="420" width="900" height="180" fill="url(#sf)"/>${Array.from({ length: 10 }, (_, i) => `<line x1="${i * 100}" y1="420" x2="${i * 100 - 120}" y2="600" stroke="#64748b" stroke-opacity=".35"/>`).join('')}
    <rect x="620" y="40" width="200" height="120" rx="6" fill="#e0f2fe" stroke="#64748b" stroke-width="6"/><line x1="720" y1="40" x2="720" y2="160" stroke="#64748b" stroke-width="5"/>
    <rect x="160" y="70" width="380" height="12" fill="#78716c"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="${176 + i * 52}" y="${28 + (i % 2) * 6}" width="30" height="${42 - (i % 2) * 6}" rx="5" fill="${['#93c5fd', '#fca5a5', '#86efac', '#fde68a', '#c4b5fd', '#fdba74', '#a5f3fc'][i]}"/><rect x="${178 + i * 52}" y="48" width="26" height="12" fill="#fff"/>`).join('')}
    <rect x="160" y="320" width="460" height="22" rx="4" fill="#334155"/><rect x="170" y="342" width="440" height="80" fill="url(#sb)"/>
    <rect x="206" y="282" width="40" height="38" rx="6" fill="#f8fafc" stroke="#94a3b8"/><path d="M246 292h10a8 8 0 0 1 0 16h-10" fill="none" stroke="#94a3b8" stroke-width="4"/><ellipse cx="256" cy="312" rx="22" ry="8" fill="#fcd34d"/><path d="M238 308q18-12 36 0" fill="#d97706"/>
    <rect x="392" y="282" width="26" height="38" fill="#64748b"/><circle cx="405" cy="262" r="28" fill="url(#sfl)"/><path d="M405 236c-8 10-12 18-6 26 4 4 10 4 12 0 4-8-2-16-6-26z" fill="#fb923c"/><rect x="424" y="300" width="56" height="18" fill="#fef3c7" transform="rotate(-6 450 310)"/><rect x="430" y="296" width="52" height="16" fill="#fff" transform="rotate(4 450 304)"/>
    <path d="M540 260h30v10l8 40h-46l8-40z" fill="#e2e8f0" stroke="#64748b" stroke-width="2"/><text x="556" y="300" text-anchor="middle" font-size="22" font-weight="900" fill="#ef4444" font-family="Readex Pro">؟</text>
    <rect x="650" y="300" width="230" height="22" rx="4" fill="#334155"/><rect x="660" y="322" width="210" height="100" fill="url(#sb)"/><rect x="760" y="290" width="90" height="14" rx="6" fill="#94a3b8"/><path d="M820 240v40" stroke="#64748b" stroke-width="7"/><path d="M820 240h-24" stroke="#64748b" stroke-width="7"/><path d="M796 250q4 14 0 30" stroke="#38bdf8" stroke-width="3" fill="none"/>
    <rect x="690" y="270" width="40" height="30" rx="6" fill="#f1f5f9" stroke="#64748b" stroke-width="2"/><path d="M710 300 C720 330 760 300 770 296" stroke="#111827" stroke-width="4" fill="none"/>
    <ellipse cx="330" cy="505" rx="70" ry="18" fill="#60a5fa" opacity=".55"/><ellipse cx="300" cy="500" rx="22" ry="6" fill="#bfdbfe" opacity=".7"/>
    <path d="M510 470h60l8 44h-76z" fill="#dc2626"/><rect x="520" y="456" width="40" height="18" rx="8" fill="none" stroke="#991b1b" stroke-width="6"/><rect x="518" y="486" width="44" height="16" rx="4" fill="#b91c1c"/>
    <path d="M664 508l14-12 6 16zM690 500l18 4-10 14zM700 520l14-6 2 12z" fill="#e0f2fe" stroke="#64748b" stroke-width="1.5"/><rect x="740" y="470" width="44" height="54" rx="6" fill="#475569"/>
    <rect x="70" y="300" width="40" height="96" rx="12" fill="#dc2626"/><rect x="80" y="286" width="20" height="18" fill="#1f2937"/><rect x="44" y="350" width="96" height="66" fill="#a16207"/><rect x="58" y="388" width="70" height="40" fill="#ca8a04"/><path d="M44 350l96 66M140 350L44 416" stroke="#713f12" stroke-width="3"/>
    <rect x="20" y="120" width="120" height="160" rx="6" fill="#f8fafc" stroke="#64748b" stroke-width="4"/><rect x="34" y="134" width="92" height="58" fill="#22c55e"/><path d="M60 170h40l-14-14M100 170l-14 14" stroke="#fff" stroke-width="6" fill="none"/><text x="80" y="226" text-anchor="middle" font-size="16" font-weight="900" fill="#166534" font-family="Readex Pro">مخرج</text>`);

  function page() {
    const best = db.get({}).best || null;
    let step = 0, found = new Set(), miss = 0, symDone = new Set(), qi = 0, qok = 0;
    const stage = el('section', { class: 'sf-stage' });
    const bar = el('div', { class: 'sf-bar' }, ['صيد المخاطر', 'رموز الخطر', 'قواعد السلامة', 'الرخصة'].map((t, i) => el('div', { class: 'sf-b' }, el('i', null, AR(i + 1)), el('span', null, t))));
    const paintBar = () => bar.querySelectorAll('.sf-b').forEach((b, i) => b.className = 'sf-b' + (i < step ? ' done' : i === step ? ' now' : ''));
    const go = n => { step = n; paintBar(); [hunt, match, quiz, license][n](); stage.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    function hunt() {
      const pic = el('div', { class: 'sf-scene', html: scene() }), side = el('div', { class: 'sf-side' }), cnt = el('b', null, '٠ / ٨');
      const svg = pic.querySelector('svg');
      const paintSide = () => side.replaceChildren(el('div', { class: 'sf-cnt' }, X.icn('search'), el('div', null, cnt, el('small', null, 'مخاطر مكتشفة'))), ...[...found].map(i => el('div', { class: 'sf-found' }, el('i', null, AR(i + 1)), el('div', null, el('b', null, HZ[i].t), el('small', null, HZ[i].d)))), found.size === 8 ? X.btn('التالي: رموز الخطر ←', () => go(1), 'gold big') : el('p', { class: 'sf-hint' }, 'انقر على كل خطر تراه في المختبر. تلميح: انظر إلى الطاولات والأرض والجدار.'));
      svg.addEventListener('click', e => { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(svg.getScreenCTM().inverse());
        const i = HZ.findIndex(h => Math.hypot(h.x - p.x, h.y - p.y) < h.r); const NS = 'http://www.w3.org/2000/svg';
        if (i >= 0 && !found.has(i)) { found.add(i); X.snd.ok(); const g = D.createElementNS(NS, 'g'); g.setAttribute('class', 'sf-mark'); g.innerHTML = `<circle cx="${HZ[i].x}" cy="${HZ[i].y}" r="${HZ[i].r}" fill="rgba(34,197,94,.15)" stroke="#16a34a" stroke-width="5"/><circle cx="${HZ[i].x + HZ[i].r * .7}" cy="${HZ[i].y - HZ[i].r * .7}" r="15" fill="#16a34a"/><text x="${HZ[i].x + HZ[i].r * .7}" y="${HZ[i].y - HZ[i].r * .7 + 6}" text-anchor="middle" fill="#fff" font-size="16" font-weight="900" font-family="Readex Pro">${AR(i + 1)}</text>`; svg.append(g); cnt.textContent = AR(found.size) + ' / ٨'; paintSide(); if (found.size === 8) { X.snd.fanfare(); } }
        else if (i < 0) { miss++; X.snd.bad(); const c = D.createElementNS(NS, 'circle'); c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.setAttribute('r', 16); c.setAttribute('class', 'sf-miss'); svg.append(c); setTimeout(() => c.remove(), 700); } });
      paintSide(); stage.replaceChildren(el('div', { class: 'sf-hunt' }, pic, side));
    }
    function match() {
      let sel = null; const syms = el('div', { class: 'sf-syms' }), means = el('div', { class: 'sf-means' });
      const order = X.shuffle(SYM.map((_, i) => i));
      const paint = () => { syms.replaceChildren(...SYM.map((s, i) => el('button', { type: 'button', class: 'sf-sym' + (sel === i ? ' sel' : '') + (symDone.has(i) ? ' ok' : ''), disabled: symDone.has(i), onclick: () => { sel = i; X.snd.glass(); paint(); }, html: X.svg(100, 100, `<rect x="18" y="18" width="64" height="64" transform="rotate(45 50 50)" fill="#fff" stroke="#dc2626" stroke-width="7"/><g transform="translate(50 50) scale(.58) translate(-50 -52)">${s.g}</g>`) })));
        means.replaceChildren(...order.map(i => el('button', { type: 'button', class: 'sf-mean' + (symDone.has(i) ? ' ok' : ''), disabled: symDone.has(i), onclick: e => { if (sel === null) return; if (sel === i) { symDone.add(i); X.snd.ok(); sel = null; paint(); if (symDone.size === 4) { X.snd.fanfare(); nextB.hidden = false; } } else { X.snd.bad(); e.currentTarget.classList.add('shake'); setTimeout(() => e.currentTarget && e.currentTarget.classList.remove('shake'), 500); } } }, el('b', null, SYM[i].t), el('small', null, SYM[i].d)))); };
      const nextB = X.btn('التالي: قواعد السلامة ←', () => go(2), 'gold big'); nextB.hidden = symDone.size < 4;
      paint(); stage.replaceChildren(el('div', { class: 'sf-match' }, el('p', { class: 'sf-hint' }, 'اختر رمزًا، ثم انقر معناه الصحيح.'), el('div', { class: 'sf-mgrid' }, syms, means), nextB));
    }
    function quiz() {
      if (qi >= QZ.length) return go(3);
      const [q, o, a] = QZ[qi];
      stage.replaceChildren(el('div', { class: 'sf-quiz' }, el('span', { class: 'ms-no' }, 'السؤال ' + AR(qi + 1) + ' من ' + AR(QZ.length)), el('h3', null, q), el('div', { class: 'sf-qo' }, o.map((t, i) => el('button', { type: 'button', onclick: e => { const ok = i === a; if (ok) qok++; e.currentTarget.classList.add(ok ? 'ok' : 'bad'); if (!ok) e.currentTarget.parentNode.children[a].classList.add('ok'); (ok ? X.snd.ok : X.snd.bad)(); e.currentTarget.parentNode.querySelectorAll('button').forEach(b => b.disabled = true); setTimeout(() => { qi++; quiz(); }, 1100); } }, el('i', null, 'أبجد'[i]), t)))));
    }
    function license() {
      const score = Math.max(0, Math.round((8 - Math.min(8, miss * .5)) / 8 * 40 + 20 + qok / QZ.length * 40));
      db.up(v => { v.best = Math.max(v.best || 0, score); return v; }, {}); if (score >= 70) X.xp(20, 'safety', 'رخصة المختبر');
      const nm = el('input', { class: 'sx-in sm', maxlength: 40, placeholder: 'اسم الطالب (يُكتب على الرخصة فقط)' });
      const card = () => el('div', { class: 'sf-lic' }, el('div', { class: 'sf-lh' }, el('img', { src: W.MOE_LOGO || '', alt: '' }), el('div', null, el('b', null, 'رخصة السلامة في المختبر'), el('small', null, (PF.CUR().school || '')))), el('div', { class: 'sf-lb' }, el('div', { class: 'sf-seal', html: X.svg(120, 120, `<circle cx="60" cy="60" r="54" fill="#16a34a"/><circle cx="60" cy="60" r="44" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="4 4"/><path d="M38 62l14 14 30-32" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`) }),
        el('div', null, el('small', null, 'يُشهد بأن الطالب'), el('b', { class: 'sf-nm' }, nm.value.trim() || '..............................'), el('p', null, 'اجتاز تدريب السلامة في مختبر العلوم: اكتشاف المخاطر، ورموز الخطر، وقواعد العمل الآمن.'), el('div', { class: 'sf-meta' }, el('span', null, 'النتيجة: ' + AR(score) + '٪'), el('span', null, 'التاريخ: ' + AR(new Date().toLocaleDateString('ar-BH'))), el('span', null, 'المعلم: ' + (PF.CUR().teacher || ''))))));
      const holder = el('div', null, card()); nm.oninput = () => holder.replaceChildren(card());
      stage.replaceChildren(el('div', { class: 'sf-done' }, el('h2', null, score >= 70 ? '🎉 مبروك! حصلت على رخصة المختبر' : 'أعد التدريب لتحصل على الرخصة (٧٠٪ فأكثر)'), score >= 70 ? el('div', { class: 'sx-acts' }, nm, X.btn('🖨️ اطبع الرخصة', () => X.printDoc(holder.firstChild, 'lic'), 'gold')) : null, holder, X.btn('↺ ابدأ التدريب من جديد', () => page())));
      if (score >= 70) X.snd.fanfare();
    }
    X.page('safety', 'رخصة السلامة في المختبر', X.hero({ key: 'safety', chip: ['shield', 'قبل أول تجربة عملية'], small: 'رخصة', big: 'السلامة في المختبر', lead: 'تدريب تفاعلي قصير في ثلاث مراحل: اكتشف ٨ مخاطر في مشهد مختبر، وطابق رموز الخطر بمعانيها، وأجب عن قواعد العمل الآمن — ثم اطبع رخصتك.', stats: [['search', '٨', 'مخاطر مخفية'], ['trap', '٤', 'رموز خطر'], ['star', best ? AR(best) + '٪' : '—', 'أفضل نتيجة']], art: X.svg(420, 380, `<defs><linearGradient id="shg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4ade80"/><stop offset="1" stop-color="#15803d"/></linearGradient></defs><path d="M210 30 350 80v100c0 90-60 150-140 180C130 330 70 270 70 180V80z" fill="url(#shg)" stroke="#bbf7d0" stroke-width="6"/><path d="M210 60 322 100v82c0 72-48 120-112 146C146 302 98 254 98 182v-82z" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/><path d="M180 110h60v20l-10 10v40l50 90c6 12-2 24-16 24H156c-14 0-22-12-16-24l50-90v-40l-10-10z" fill="#f0fdf4"/><path d="M152 260l36-64h44l36 64c4 8-2 14-10 14H162c-8 0-14-6-10-14z" fill="#38bdf8"/><circle cx="196" cy="240" r="6" fill="#fff"/><circle cx="222" cy="224" r="4" fill="#fff"/>`) }),
      bar, stage);
    go(0);
  }
  PF.routes.safety = () => page();
})();
