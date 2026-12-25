/* الأساس: أدوات عامة، تخزين، صوت، بنك الأسئلة، الموجّه */
'use strict';
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const h = (tag, at = {}, ...kids) => { const e = document.createElement(tag); for (const k in at) { const v = at[k]; if (v == null || v === false) continue; if (k === 'c') e.className = v; else if (k === 'html') e.innerHTML = v; else if (k === 'st') e.style.cssText = v; else if (k.startsWith('on')) e[k] = v; else e.setAttribute(k, v === true ? '' : v); } e.append(...kids.flat().filter(x => x != null && x !== false)); return e; };
const clone = o => JSON.parse(JSON.stringify(o));
const store = { p: 'g9:', get(k, d) { try { const v = localStorage.getItem(this.p + k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem(this.p + k, JSON.stringify(v)); return true; } catch { return false; } }, del(k) { try { localStorage.removeItem(this.p + k); } catch { } } };
/* عشوائية ثابتة مبنية على نص */
const seed = s => { let x = 2166136261; for (const c of String(s)) { x ^= c.codePointAt(0); x = Math.imul(x, 16777619); } return () => { x = Math.imul(x ^ x >>> 15, 2246822507); x = Math.imul(x ^ x >>> 13, 3266489909); return ((x ^= x >>> 16) >>> 0) / 4294967296; }; };
const shuf = (a, r = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* الصوت مركّب دون ملفات */
let AC; const SFX = window.SFX = { on: store.get('snd', true),
  beep(f, d = .12, type = 'sine', g = .07, t = 0) { if (!this.on) return; try { AC ??= new AudioContext(); const o = AC.createOscillator(), a = AC.createGain(), s = AC.currentTime + t; o.type = type; o.frequency.value = f; a.gain.setValueAtTime(g, s); a.gain.exponentialRampToValueAtTime(.0001, s + d); o.connect(a).connect(AC.destination); o.start(s); o.stop(s + d); } catch { } },
  good() { [523, 659, 784].forEach((f, i) => this.beep(f, .24, 'triangle', .08, i * .09)); }, bad() { this.beep(150, .3, 'sawtooth', .045); }, tap() { this.beep(620, .05, 'sine', .04); }, win() { [523, 659, 784, 1046, 784, 1046].forEach((f, i) => this.beep(f, .3, 'triangle', .08, i * .13)); }, whoosh() { this.beep(260, .22, 'sine', .04); this.beep(420, .2, 'sine', .03, .06); } };
/* ---------- تحميل الدروس ---------- */
window.LES = {}; const loaded = {};
const script = src => loaded[src] ??= new Promise((ok, no) => { const s = h('script', { src }); s.onload = ok; s.onerror = () => { delete loaded[src]; no(new Error(src)); }; document.head.append(s); });
/* صيغ ومعادلات لاتينية داخل نص عربي: علامة اتجاه خفية حولها كي لا تنقلب */
const FRM = /[0-9]*[(\[]*[A-Z][A-Za-z0-9₀-₉⁰-⁹⁺⁻()\[\]]*(?:\s*[+→]\s*[0-9]*[(\[]*[A-Z][A-Za-z0-9₀-₉⁰-⁹⁺⁻()\[\]]*)*/g;
const ltr = o => { if (typeof o === 'string') o = o.replace(/([٠-٩])²/g, '$1\u200f²'); if (typeof o === 'string') return /[₀-₉→]|\([A-Z]/.test(o) && !/\.(jpg|png|mp4)$/.test(o) ? o.replace(FRM, m => { const a = (m.match(/\(/g) || []).length, b = (m.match(/\)/g) || []).length, x = b > a ? ')' : ''; return '\u200e' + (x ? m.slice(0, -1) : m) + '\u200e' + x; }) : o; if (Array.isArray(o)) return o.map(ltr); if (o && typeof o === 'object') return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, ltr(v)])); return o; };
window.L = d => { LES[d.id] = ltr(d); };
const meta = id => { const m = CUR.lessons.find(l => l[0] === id); return m && { id, u: CUR.units.find(u => u.id === m[1]), code: m[2], t: m[3], i: CUR.lessons.indexOf(m) }; };
const ready = window.READY || [];
const PIC = (l, f) => window.PK?.[l]?.[f] || `img/${l}/${f}`, D_PACK = id => script(`img/${id}/pack.js`);
async function loadT(id) { await script(`lessons/${id}.js`); const d = LES[id]; if (!d.bankAll) d.bankAll = makeBank(d); return d; }
async function load(id) { await D_PACK(id); return loadT(id); }
let k3p; const load3d = u => k3p ??= Promise.resolve(), scenesFor = async u => { await script('lib/k3.js'); if (u === 6 || u === 7) await script('lib/tex.js'); await script(`scenes/ch${u}.js`); };
/* ---------- بنك الأسئلة: المكتوب + المولَّد من مصطلحات الدرس وتصنيفاته ---------- */
function makeBank(d) {
  const out = [], r = seed(d.id), push = (g, dif, lvl, q, ok, wr, why, hint, k) => { const o = [{ t: ok, ok: true }, ...wr.map(([t, w]) => ({ t, w }))]; out.push({ id: d.id + '-' + (out.length + 1), les: d.id, g, d: dif, lvl, q, o, why, hint, k }); };
  for (const [g, dif, lvl, q, ok, w1, n1, w2, n2, w3, n3, why, hint] of d.bank) push(g, dif, ['know', 'apply', 'reason'][lvl], q, ok, [[w1, n1], [w2, n2], [w3, n3]], why, hint, 'b');
  const T = d.terms; T.forEach(([t, , df, g], i) => { const oth = shuf(T.filter((_, j) => j !== i), r).slice(0, 3); if (oth.length < 3) return;
    push(g, 1, 'know', 'ما المصطلح العلمي الدال على: «' + df + '»؟', t, oth.map(x => [x[0], 'المقصود به: ' + x[2] + '.']), t + ': ' + df + '.', 'راجع مفردات الدرس.', 't');
    push(g, 1, 'know', 'ما المقصود بـ«' + t + '»؟', df, oth.map(x => [x[2], 'هذا تعريف «' + x[0] + '».']), t + ': ' + df + '.', 'تذكّر شريحة شرح المصطلح.', 'd'); });
  (d.sorts || [d.sort]).filter(Boolean).forEach(s => { s.items.forEach(([t, c], i) => { const oth = shuf(s.items.filter(x => x[1] !== c), r).slice(0, 3); if (oth.length < 3) return; push(s.g, 2, 'apply', (s.ask || 'أيّ مما يأتي ينتمي إلى') + ' «' + s.cols[c] + '»؟' + (i % 2 ? '' : ''), t, oth.map(x => [x[0], 'ينتمي إلى «' + s.cols[x[1]] + '».']), '«' + t + '» ينتمي إلى «' + s.cols[c] + '».', 'فكّر في صفات كل قسم.', 's' + c); }); });
  const F = d.tf.filter(x => !x[1]), V = d.tf.filter(x => x[1]); V.forEach(([t, , w, g], i) => { if (F.length < 3) return; const oth = [0, 1, 2].map(k => F[(i + k) % F.length]); push(g, 2, 'reason', `أيّ العبارات الآتية عن «${d.short[g - 1]}» صحيحة؟`, t, oth.map(x => [x[0], x[2]]), w, 'استبعد العبارات الخاطئة أولًا.', 'v'); });
  d.fix.forEach(([w, ok], i) => { const f = F[i % F.length]; push(Math.min(i + 1, 3), 2, 'reason', 'أيّ عبارة تصحّح الخطأ الآتي: «' + w + '»؟', ok, [...d.fix.filter((_, j) => j !== i).slice(0, 2).map(x => [x[1], 'عبارة صحيحة، لكنها لا تصحّح الخطأ المذكور.']), [f[0], f[2]]], ok, 'ابحث عن العبارة التي تتحدث عن الفكرة نفسها.', 'f'); });
  /* موضع الإجابة الصحيحة موزّع بالتساوي وثابت بين الأجهزة */
  let bag = []; out.forEach(q => { if (!bag.length) bag = shuf([0, 1, 2, 3], r); const p = bag.pop(), w = shuf(q.o.slice(1), r); w.splice(p, 0, q.o[0]); q.o = w; q.a = p; });
  return out;
}
const pick = (d, n, f = () => true, key = '') => { const r = seed(d.id + key), a = shuf(d.bankAll.filter(f), r), out = [], seen = {}; for (const pass of [1, 2, 9]) for (const q of a) { if (out.length >= n) break; if (out.includes(q)) continue; const k = q.k[0]; if ((seen[k] || 0) >= pass * (k === 'b' ? n : 2)) continue; seen[k] = (seen[k] || 0) + 1; out.push(q); } return out; };
/* ---------- نافذة منبثقة ---------- */
const dlg = (...k) => { let d = $('#dlg'); if (!d) { d = h('dialog', { id: 'dlg' }); document.body.append(d); d.addEventListener('close', () => { d.onshut?.(); d.onshut = null; }); } d.className = ''; d.replaceChildren(h('button', { c: 'x', 'aria-label': 'إغلاق', onclick: () => d.close() }, '×'), ...k); if (!d.open) d.showModal(); return d; };
const pill = (t, fn, c = '', at = {}) => h('button', { type: 'button', c: 'pill ' + c, onclick: e => { SFX.tap(); fn(e.currentTarget); }, ...at }, t);
/* رقم الطالب: لا أسماء ولا نتائج مرسلة */
const askNo = () => new Promise(ok => { const old = store.get('no', 0); const d = dlg(h('h2', {}, 'اختر رقمك التسلسلي'), h('p', {}, 'الرقم يظهر على بطاقة إنجازك فقط، ولا يُرسل إلى أحد.'), h('div', { c: 'nos' }, Array.from({ length: CUR.maxNo }, (_, i) => h('button', { c: i + 1 === old ? 'on' : '', onclick: () => { store.set('no', i + 1); d.onshut = null; d.close(); ok(i + 1); } }, ar(i + 1))))); d.onshut = () => ok(old || 0); });
/* ---------- الموجّه ---------- */
const views = {}; let leave = null, nav = 0;
const page = (cls, ...k) => { const m = $('#app'); m.className = cls; m.replaceChildren(...k.flat().filter(Boolean)); scrollTo(0, 0); };
const world = u => document.documentElement.dataset.w = u?.w || 'home';
async function route() {
  const my = ++nav; if (leave) { try { leave(); } catch (e) { console.error(e); } leave = null; } window.K3?.unmount(); if ($('#dlg')?.open) $('#dlg').close();
  const p = decodeURI(location.hash.replace(/^#\/?/, '')).split('/').filter(Boolean); document.body.className = '';
  try {
    if (!p.length) { world(); return views.home(); }
    if (/^L\d\d$/.test(p[0])) { const m = meta(p[0]); if (!m || !ready.includes(p[0])) return miss('هذا الدرس قيد الإعداد.'); world(m.u); const d = await load(p[0]); if (my !== nav) return; const v = views[p[1] || 'hub']; return v ? await v(d, m, p.slice(2)) : miss(); }
    world(); return views[p[0]] ? await views[p[0]](p.slice(1)) : miss();
  } catch (e) { console.error(e); miss('تعذّر فتح هذه الصفحة. أعد المحاولة، وإن تكرر الأمر فتأكد من اكتمال ملفات المنصة.'); }
}
const miss = (t = 'الصفحة غير موجودة.') => page('pg', topbar(), h('section', { c: 'empty' }, h('h1', {}, t), h('a', { c: 'pill go', href: '#/' }, 'العودة إلى الرئيسية')));
const topbar = (m, x) => h('header', { c: 'top' }, h('a', { c: 'brand', href: '#/' }, h('b', {}, CUR.title), h('span', {}, CUR.grade + '، ' + CUR.term)), m && h('a', { c: 'crumb', href: '#/' + m.id }, h('i', {}, m.code), m.t), x);
const footer = () => h('footer', { c: 'foot' }, h('b', {}, CUR.by), h('span', {}, CUR.school), h('span', {}, 'المحتوى من ' + CUR.book));
const embedded = (() => { try { return self !== top || /claude/.test(location.host); } catch { return true; } })();
views.home = () => {
  const stage = h('div', { c: 'hero3d' }); const U = CUR.units.map(u => h('section', { c: 'unit', 'data-w': u.w }, h('div', { c: 'uh' }, h('i', {}, u.n), h('div', {}, h('small', {}, 'الفصل ' + u.n), h('h2', {}, u.t))),
    h('div', { c: 'cards' }, CUR.lessons.filter(l => l[1] === u.id).map(l => { const on = ready.includes(l[0]); return h(on ? 'a' : 'div', { c: 'les' + (on ? '' : ' soon'), href: on ? '#/' + l[0] : null }, h('div', { c: 'th' }, on && h('img', { src: PIC(l[0], `cover.jpg`), alt: '', loading: 'lazy' })), h('div', {}, h('i', {}, l[2]), h('b', {}, l[3]), !on && h('small', {}, 'قيد الإعداد'))); }))));
  page('pg home', topbar(), h('section', { c: 'hero' }, stage, h('div', { c: 'ht' }, h('p', {}, CUR.grade + '، ' + CUR.term), h('h1', {}, 'العلوم كما لم ترها من قبل'), h('p', { c: 'sub' }, 'دروس ثلاثية الأبعاد تحرّكها بيدك، وتجارب وألعاب وواجبات من كتابك.'), h('div', { c: 'row' }, h('a', { c: 'pill go', href: '#/' + (store.get('last') || 'L01') }, store.get('last') ? 'تابع آخر درس' : 'ابدأ الدرس الأول'), h('a', { c: 'pill', href: '#/world' }, 'جزيرة العلوم'), h('a', { c: 'pill', href: '#/arcade' }, 'ساحة الألعاب'), h('a', { c: 'pill', href: '#/review' }, 'مراجعة الاختبار'), h('a', { c: 'pill', href: '#/sj' }, 'مسابقة سين جيم'), h('a', { c: 'pill', href: '#/cup' }, 'البطولات'), h('a', { c: 'pill', href: '#/exam' }, 'صانع الاختبارات')))), U, footer());
  const my = nav; scenesFor(6).then(() => { if (my === nav && !K3.mount(stage, 'plates.hero', { panel: true })) stage.append(h('img', { src: 'img/L01/cover.jpg', alt: '' })); }).catch(() => { });
};
views.hub = (d, m) => {
  store.set('last', d.id); const stage = h('div', { c: 'hero3d' }), T = (href, t, s, c = '') => h('a', { c: 'tile ' + c, href }, h('b', {}, t), h('span', {}, s)), b = '#/' + d.id;
  const nx = CUR.lessons[m.i + 1], pv = CUR.lessons[m.i - 1];
  page('pg hub', topbar(m), h('section', { c: 'hero' }, stage, h('div', { c: 'ht' }, h('p', {}, `الفصل ${m.u.n}، الدرس ${m.code}، الكتاب ص ${d.pages}`), h('h1', {}, m.t), h('p', { c: 'sub' }, d.idea), h('div', { c: 'row' }, h('a', { c: 'pill go', href: b + '/deck' }, 'ابدأ الحصة')))),
    h('section', { c: 'tiles' }, T(b + '/deck', 'الحصة التفاعلية', ar(deckOf(d).length) + ' شريحة لـ' + ar(CUR.minutes) + ' دقيقة', 'big'), T(b + '/hw/1', 'الواجب الأول', d.short[0]), T(b + '/hw/2', 'الواجب الثاني', d.short[1] + ' و' + d.short[2]), T(b + '/games', 'ألعاب الدرس', ar(GK.flatMap(x => x[1]).length) + ' لعبة من أسئلة الدرس'), T(b + '/info', 'الإنفوجرافيك', 'ملخص مصوّر في ٨ صفحات'), T(b + '/sheet', 'أوراق العمل', 'ورقتان ومفتاح الإجابة'), T(b + '/plan', 'خطة الدرس', 'الأهداف والإجراءات والتقويم')),
    h('section', { c: 'goalsb' }, h('h2', {}, 'أهداف الدرس'), h('ol', {}, d.obj.map(o => h('li', {}, o)))),
    h('nav', { c: 'pn' }, pv && ready.includes(pv[0]) ? h('a', { href: '#/' + pv[0] }, 'الدرس السابق: ' + pv[3]) : h('span'), nx && ready.includes(nx[0]) ? h('a', { href: '#/' + nx[0] }, 'الدرس التالي: ' + nx[3]) : h('span')), footer());
  const my = nav; scenesFor(m.u.id).then(() => { if (my === nav && !K3.mount(stage, d.hero, { panel: true })) stage.append(h('img', { src: PIC(d.id, `cover.jpg`), alt: '' })); }).catch(() => { });
};
const X_PACK = (id, k) => script(`img/${id}/${k}.js`);
const papers = (id, k, n, ext, alt) => { const b = h('div', { c: 'papers' + (k === 'plan' ? ' wide1' : '') }), my = nav; X_PACK(id, k).then(() => { if (my === nav) for (let i = 1; i <= n; i++) b.append(h('img', { src: PIC(id, `${k}-${i}.${ext}`), alt: 'صفحة ' + ar(i) + ' من ' + alt, loading: 'lazy', onclick: e => dlg(h('img', { c: 'zoom', src: e.currentTarget.src })).className = 'wide' })); }); return b; };
views.info = (d, m) => page('pg', topbar(m), h('h1', { c: 'ph' }, 'إنفوجرافيك الدرس'), h('p', { c: 'pd' }, embedded ? 'الصفحات معروضة للقراءة، وملف الطباعة PDF في مجلد files ضمن الحزمة.' : 'اضغط الصفحة لتكبيرها.'), !embedded && h('a', { c: 'pill go', href: `files/${d.id}-infographic.pdf`, target: '_blank' }, 'ملف PDF للطباعة'), papers(d.id, 'info', 8, 'jpg', 'إنفوجرافيك ' + m.t), footer());
addEventListener('hashchange', route); addEventListener('DOMContentLoaded', route);
