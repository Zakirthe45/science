/* =====================================================
   share.js — مشاركة أي لعبة أو واجب أو صفحة برابط يفتح عليها مباشرة
   الرابط الخارجي اسم بسيط: ‎#s-g-L01-mil‎ ويتحول داخل المنصة إلى مسارها الأصلي.
   إعدادات كل منصة في share-cfg.js (window.SHARE_CFG) ويُحمَّل الملفان قبل محرك المنصة.
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, C = W.SHARE_CFG || {}, SH = W.SHARE = {};
  const ECC_M = [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28];
  const BLK_M = [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49];
  const rawModules = v => { let r = (16 * v + 128) * v + 64; if (v >= 2) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; } return r; };
  const dataCW = v => Math.floor(rawModules(v) / 8) - ECC_M[v] * BLK_M[v];
  const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; };
  const divisor = deg => { const r = new Array(deg - 1).fill(0).concat([1]); let root = 1; for (let i = 0; i < deg; i++) { for (let j = 0; j < r.length; j++) { r[j] = mul(r[j], root); if (j + 1 < r.length) r[j] ^= r[j + 1]; } root = mul(root, 2); } return r; };
  const remainder = (data, div) => { const r = div.map(() => 0); for (const b of data) { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => r[i] ^= mul(c, f)); } return r; };
  const bit = (x, i) => ((x >>> i) & 1) !== 0;

  function encode(text) {
    const bytes = Array.from(new TextEncoder().encode(text));
    let ver = 1; for (; ver <= 40; ver++) { const cc = ver < 10 ? 8 : 16; if (4 + cc + bytes.length * 8 <= dataCW(ver) * 8) break; }
    if (ver > 40) throw new Error('النص طويل جداً');
    const cap = dataCW(ver) * 8, bits = [];
    const put = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    put(4, 4); put(bytes.length, ver < 10 ? 8 : 16); bytes.forEach(b => put(b, 8));
    put(0, Math.min(4, cap - bits.length)); put(0, (8 - bits.length % 8) % 8);
    for (let p = 0xEC; bits.length < cap; p ^= 0xEC ^ 0x11) put(p, 8);
    const data = []; for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((a, b) => a << 1 | b, 0));
    /* تقسيم الكتل وإضافة رموز تصحيح الخطأ ثم التشبيك */
    const nb = BLK_M[ver], el = ECC_M[ver], raw = Math.floor(rawModules(ver) / 8), nShort = nb - raw % nb, shortLen = Math.floor(raw / nb), div = divisor(el), blocks = [];
    for (let i = 0, k = 0; i < nb; i++) { const d = data.slice(k, k + shortLen - el + (i < nShort ? 0 : 1)); k += d.length; const ec = remainder(d, div); if (i < nShort) d.push(0); blocks.push(d.concat(ec)); }
    const cw = []; for (let i = 0; i < blocks[0].length; i++) blocks.forEach((b, j) => { if (i !== shortLen - el || j >= nShort) cw.push(b[i]); });

    const size = ver * 4 + 17, M = Array.from({ length: size }, () => new Array(size).fill(false)), F = Array.from({ length: size }, () => new Array(size).fill(false));
    const set = (x, y, d) => { M[y][x] = d; F[y][x] = true; };
    for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    const finder = (x, y) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)), xx = x + dx, yy = y + dy; if (xx >= 0 && xx < size && yy >= 0 && yy < size) set(xx, yy, d !== 2 && d !== 4); } };
    finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
    if (ver > 1) { const n = Math.floor(ver / 7) + 2, step = ver === 32 ? 26 : Math.ceil((ver * 4 + 4) / (n * 2 - 2)) * 2, pos = [6]; for (let p = size - 7; pos.length < n; p -= step) pos.splice(1, 0, p);
      pos.forEach((a, i) => pos.forEach((b, j) => { if ((i === 0 && j === 0) || (i === 0 && j === n - 1) || (i === n - 1 && j === 0)) return; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(a + dx, b + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); })); }
    const format = mask => { const d = (0 << 3) | mask; let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); const b = ((d << 10) | r) ^ 0x5412;
      for (let i = 0; i <= 5; i++) set(8, i, bit(b, i)); set(8, 7, bit(b, 6)); set(8, 8, bit(b, 7)); set(7, 8, bit(b, 8)); for (let i = 9; i < 15; i++) set(14 - i, 8, bit(b, i));
      for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(b, i)); for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(b, i)); set(8, size - 8, true); };
    format(0);
    if (ver >= 7) { let r = ver; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25); const b = ver << 12 | r; for (let i = 0; i < 18; i++) { const a = size - 11 + i % 3, c = Math.floor(i / 3); set(a, c, bit(b, i)); set(c, a, bit(b, i)); } }
    let i = 0; for (let right = size - 1; right >= 1; right -= 2) { if (right === 6) right = 5; for (let v = 0; v < size; v++) for (let j = 0; j < 2; j++) { const x = right - j, up = ((right + 1) & 2) === 0, y = up ? size - 1 - v : v; if (!F[y][x] && i < cw.length * 8) { M[y][x] = bit(cw[i >>> 3], 7 - (i & 7)); i++; } } }
    const MASKS = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, x => x % 3 === 0, (x, y) => (x + y) % 3 === 0, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => x * y % 2 + x * y % 3 === 0, (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0];
    const apply = m => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!F[y][x] && MASKS[m](x, y)) M[y][x] = !M[y][x]; };
    /* اختيار القناع بأقل عقوبة (تتابعات، مربعات، توازن) */
    const penalty = () => { let p = 0, dark = 0;
      for (let y = 0; y < size; y++) { let run = 1; for (let x = 1; x < size; x++) { if (M[y][x] === M[y][x - 1]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
      for (let x = 0; x < size; x++) { let run = 1; for (let y = 1; y < size; y++) { if (M[y][x] === M[y - 1][x]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
      for (let y = 0; y < size - 1; y++) for (let x = 0; x < size - 1; x++) { const c = M[y][x]; if (c === M[y][x + 1] && c === M[y + 1][x] && c === M[y + 1][x + 1]) p += 3; }
      M.forEach(r => r.forEach(c => { if (c) dark++; })); p += Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)) * 10; return p; };
    let best = 0, bp = Infinity; for (let m = 0; m < 8; m++) { apply(m); format(m); const p = penalty(); if (p < bp) { bp = p; best = m; } apply(m); }
    apply(best); format(best);
    return M;
  }

  const qrSVG = text => { const M = encode(text), n = M.length, q = 4; let d = ''; M.forEach((r, y) => r.forEach((c, x) => { if (c) d += `M${x + q} ${y + q}h1v1h-1z`; })); return `<svg viewBox="0 0 ${n + 2 * q} ${n + 2 * q}" shape-rendering="crispEdges" role="img" aria-label="رمز QR للرابط"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`; };

  /* ---------- الاسم القصير ↔ المسار ---------- */
  const enc1 = s => Array.from({ length: s.length }, (_, i) => s[i]).map(c => /[A-Ya-z0-9]/.test(c) ? c : '-Z' + c.charCodeAt(0).toString(16).padStart(4, '0')).join('');
  const dec = a => { const out = ['']; for (let i = 0; i < a.length; i++) { const m = a[i] === '-' && /^-Z([0-9a-f]{4})/.exec(a.slice(i, i + 6)); if (m) { out[out.length - 1] += String.fromCharCode(parseInt(m[1], 16)); i += 5; } else if (a[i] === '-') out.push(''); else out[out.length - 1] += a[i]; } return out; };
  const dc = s => { try { return decodeURIComponent(s); } catch (e) { return s; } };
  const segs = h => String(h || '').replace(/^#\/?/, '').split('/').filter(Boolean).map(dc);
  const hashOf = p => C.toHash ? C.toHash(p) : '#/' + p.map(encodeURIComponent).join('/');
  const allow = p => { try { return !!C.allow(p); } catch (e) { return false; } };
  const alias = p => 's-' + (p.length ? p.map(enc1).join('-') : 'home');
  const unalias = h => { const m = /^#s-([A-Za-z0-9-]+)$/.exec(h); if (!m) return null; const p = m[1] === 'home' ? [] : dec(m[1]).filter(Boolean); return allow(p) ? p : false; };
  Object.assign(SH, { alias, unalias, segs, qrSVG, allow });

  /* ---------- العنوان الأساسي ---------- */
  const inClaude = () => /(^|\.)(claude\.ai|claudeusercontent\.com|anthropic\.com)$/.test(location.hostname) || (() => { try { return W.top !== W; } catch (e) { return true; } })();
  SH.framed = inClaude();
  const base = () => { const set = C.base && C.base(); if (set && /^https?:\/\//.test(set)) return set.split('#')[0]; return location.href.split('#')[0]; };
  SH.url = p => base() + '#' + (typeof p === 'string' && p[0] === '=' ? p.slice(1) : alias(Array.isArray(p) ? p : segs(p)));

  /* ---------- وضع الطالب: الرابط المشترك يفتح عنصره وحده ---------- */
  SH.solo = null;
  const same = (a, b) => C.same ? C.same(a, b) : a[0] === b[0];
  const okSolo = p => allow(p) && (C.hub && C.hub(SH.solo) || same(SH.solo, p));
  const swap = h => { try { history.replaceState(history.state, '', h); if (location.hash === h) return true; } catch (e) { } return false; };
  const enter = p => { SH.solo = p; D.documentElement.classList.add('sh-solo'); if (C.onSolo) try { C.onSolo(p); } catch (e) { } };
  /* إن كانت نسخة المعلم محمّلة ووصل رابط مشترك: نعيد التحميل لتفتح نسخة الطالب */
  const KEEP = 'share:open:' + C.id, stale = p => { if (!C.stale || !C.stale()) return false; try { sessionStorage.setItem(KEEP, Date.now() + '|' + alias(p)); } catch (e) { return false; } location.reload(); return true; };
  let first = unalias(location.hash);
  if (C.stale) try { const m = /^(\d+)\|(.+)$/.exec(sessionStorage.getItem(KEEP) || ''); sessionStorage.removeItem(KEEP); if (!first && m && Date.now() - m[1] < 15000) first = unalias('#' + m[2]); } catch (e) { }
  if (first) { enter(first); if (!swap(hashOf(first))) location.replace(hashOf(first)); }
  else if (first === false) swap(hashOf([]));
  addEventListener('hashchange', e => {
    const h = location.hash, p = unalias(h);
    if (p) { if (stale(p)) { e.stopImmediatePropagation(); return; } enter(p); if (!swap(hashOf(p))) { e.stopImmediatePropagation(); location.replace(hashOf(p)); } return; }
    if (SH.solo && !(C.own && C.own(h)) && !okSolo(segs(h))) { if (!swap(hashOf(SH.solo))) { e.stopImmediatePropagation(); location.replace(hashOf(SH.solo)); } }
  });
  D.addEventListener('click', e => { if (!SH.solo) return; const a = e.target.closest && e.target.closest('a[href^="#/"]'); if (a && !okSolo(segs(a.getAttribute('href')))) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  if (C.keys) addEventListener('keydown', e => { if (!SH.solo || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName || '') || e.ctrlKey || e.metaKey) return; if (C.keys(e, SH.solo)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);

  /* ---------- نافذة المشاركة ---------- */
  const h = (t, a, ...k) => { const e = D.createElement(t); for (const n in a || {}) { if (n.slice(0, 2) === 'on') e.addEventListener(n.slice(2), a[n]); else if (n === 'html') e.innerHTML = a[n]; else if (a[n] != null && a[n] !== false) e.setAttribute(n, a[n] === true ? '' : a[n]); } k.flat(9).forEach(c => c != null && c !== false && e.append(c.nodeType ? c : String(c))); return e; };
  const I = {
    share: '<svg class="sh-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3.5M7.8 7.2 12 3l4.2 4.2"/><path d="M6 11H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-1"/></svg>',
    copy: '<svg class="sh-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2.5"/><path d="M16 8V5.500A2.500 2.500 0 0 0 13.500 3h-8A2.500 2.500 0 0 0 3 5.500v8A2.500 2.500 0 0 0 5.500 16H8"/></svg>',
    wa: '<svg class="sh-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.500 20.500 4.800 16A8.700 8.700 0 1 1 8 19.200z"/></svg>',
    x: '<svg class="sh-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'
  };
  const copyText = async (t, field) => {
    try { await navigator.clipboard.writeText(t); return true; } catch (e) { }
    const f = field || h('textarea', { style: 'position:fixed;opacity:0' }); if (!field) { f.value = t; (dlg || D.body).append(f); }
    f.focus(); f.select(); let ok = false; try { ok = D.execCommand('copy'); } catch (e) { } if (!field) f.remove(); return ok;
  };
  let dlg = null, last = null;
  const close = () => { if (!dlg) return; dlg.remove(); dlg = null; D.removeEventListener('keydown', onKey, true); last && last.focus && last.focus({ preventScroll: true }); };
  const onKey = e => { e.stopImmediatePropagation(); if (e.key === 'Escape') { e.preventDefault(); close(); } if (e.key === 'Tab' && dlg) { const f = [...dlg.querySelectorAll('button,a[href],input')], i = f.indexOf(D.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } } };
  const show = (title, sub, ...kids) => {
    const fresh = !dlg; if (fresh) { last = D.activeElement; D.addEventListener('keydown', onKey, true); } else dlg.remove();
    const x = h('button', { type: 'button', class: 'sh-x', 'aria-label': 'إغلاق', html: I.x, onclick: close });
    dlg = h('div', { class: 'sh-ov', dir: 'rtl', onclick: e => { e.target === dlg && close(); e.stopPropagation(); } }, h('section', { class: 'sh-dlg', role: 'dialog', 'aria-modal': 'true', 'aria-label': title }, h('header', { class: 'sh-hd' }, h('div', null, h('h2', null, title), sub ? h('p', null, sub) : null), x), ...kids));
    ['pointerdown', 'mousedown', 'touchstart', 'keyup'].forEach(n => dlg.addEventListener(n, e => e.stopPropagation()));
    if (C.accent) dlg.style.setProperty('--sh-a', C.accent);
    (D.fullscreenElement || D.body).append(dlg); x.focus({ preventScroll: true });
  };
  const siteName = () => C.name || D.title;
  const titleOf = p => { let t = ''; try { t = C.title && C.title(p); } catch (e) { } return t || D.title.split(/ [—|] /)[0]; };
  SH.open = (item, title, back) => {
    const raw = item[0] === '=', p = raw || Array.isArray(item) ? item : segs(item), t = title || titleOf(p), url = SH.url(p);
    const inp = h('input', { class: 'sh-in', readonly: true, dir: 'ltr', 'aria-label': 'الرابط', onfocus: e => e.target.select() }); inp.value = url;
    const cp = h('button', { type: 'button', class: 'sh-b pri', html: I.copy + '<span>انسخ الرابط</span>', onclick: async () => { const ok = await copyText(url, inp); cp.querySelector('span').textContent = ok ? 'نُسخ الرابط' : 'حدّد الرابط وانسخه'; cp.classList.toggle('ok', ok); setTimeout(() => { cp.querySelector('span').textContent = 'انسخ الرابط'; cp.classList.remove('ok'); }, 2200); } });
    show('مشاركة', t,
      h('div', { class: 'sh-one' }, h('div', { class: 'sh-qr', html: qrSVG(url) }),
        h('div', { class: 'sh-r' }, inp, cp, h('a', { class: 'sh-b', href: 'https://wa.me/?text=' + encodeURIComponent(t + '\n' + siteName() + '\n' + url), target: '_blank', rel: 'noopener', html: I.wa + '<span>أرسل بواتساب</span>' }),
          h('p', { class: 'sh-n' }, 'يفتح الرابط على هذا العنصر مباشرة، بلا أدوات المعلم.'), C.priv && SH.framed && !SH.solo ? h('p', { class: 'sh-n' }, C.priv) : null,
          back ? h('button', { type: 'button', class: 'sh-b', onclick: back }, 'رجوع للقائمة') : null)));
  };
  /* قائمة بكل عناصر الدرس، ولكل عنصر رابطه: [[عنوان القسم, [[المسار, الاسم], …]], …] */
  SH.list = (title, groups) => {
    const again = () => SH.list(title, groups);
    show('شارك من الدرس', title, h('div', { class: 'sh-ls' }, groups.map(([g, items]) => items.length ? [h('h3', null, g), items.map(([p, t]) => { const raw = p[0] === '=', pp = raw || Array.isArray(p) ? p : segs(p); if (!raw && !allow(pp)) return null; const full = title + ': ' + t;
      const c = h('button', { type: 'button', class: 'sh-c', html: I.copy + '<span>نسخ</span>', 'aria-label': 'انسخ رابط ' + t, onclick: async () => { const ok = await copyText(SH.url(pp)); if (!ok) return SH.open(pp, full, again); c.classList.add('ok'); c.querySelector('span').textContent = 'نُسخ'; setTimeout(() => { c.classList.remove('ok'); c.querySelector('span').textContent = 'نسخ'; }, 1800); } });
      return h('div', { class: 'sh-row' }, h('button', { type: 'button', class: 'sh-t', onclick: () => SH.open(pp, full, again) }, t), c); })] : null)));
  };
  SH.close = close;
  /* زر جاهز يوضع داخل أي بطاقة */
  SH.btn = (item, title, cls, label) => h('button', { type: 'button', class: 'sh-in-b ' + (cls || ''), title: 'مشاركة', 'aria-label': 'مشاركة' + (title ? ': ' + title : ''), html: I.share + (label === '' ? '' : '<span>' + (label || 'مشاركة') + '</span>'), onclick: e => { e.preventDefault(); e.stopPropagation(); typeof item === 'function' ? item() : SH.open(item, title); } });

  /* ---------- الزر العائم + أزرار البطاقات ---------- */
  const fab = h('button', { type: 'button', class: 'sh-fab', html: I.share + '<span>مشاركة</span>', 'aria-label': 'شارك هذه الصفحة', onclick: () => { const c = cur(); c && (c.list ? SH.list(c.title, c.list) : SH.open(c.p, c.title)); } }); fab.hidden = true;
  const cur = () => { if (C.current) return C.current(); const p = segs(location.hash); return allow(p) ? { p } : null; };
  let queued = 0;
  const refresh = () => {
    queued = 0;
    if (!SH.solo) {
      (C.slots || []).forEach(([sel, fn]) => D.querySelectorAll(sel).forEach(el => { if (el.dataset.sh) return; let b = null; try { b = fn(el, SH); } catch (e) { console.error(e); } if (b === undefined) return; el.dataset.sh = 1; b && b.nodeType && !b.isConnected && el.append(b); }));
    } else D.querySelectorAll('a[href^="#/"]').forEach(a => { if (C.keep && a.matches(C.keep)) return; const no = !okSolo(segs(a.getAttribute('href'))); if (a.classList.contains('sh-no') !== no) a.classList.toggle('sh-no', no); });
    if (SH.solo && C.tidy) try { C.tidy(SH.solo); } catch (e) { }
    const c = cur(), hide = SH.solo || !c || (C.busy && C.busy()); if (fab.hidden !== !!hide) fab.hidden = !!hide;
    const host = D.fullscreenElement || D.body; if (host === D.body && fab.parentNode !== host) host.append(fab);
  };
  const later = () => { if (!queued) queued = setTimeout(refresh, 200); };
  SH.refresh = later;
  const css = h('style', { html: `
.sh-i{width:1.15em;height:1.15em;flex:none}
.sh-fab{position:fixed;z-index:60;inset-inline-end:max(16px,env(safe-area-inset-right));bottom:calc(18px + env(safe-area-inset-bottom));display:inline-flex;align-items:center;gap:8px;min-height:46px;padding:0 18px;border:1px solid rgba(255,255,255,.28);border-radius:23px;background:var(--sh-a,#0e7490);color:#fff;font-family:inherit;font-weight:700;font-size:15px;line-height:1;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.28)}
.sh-fab[hidden]{display:none}.sh-fab:hover{filter:brightness(1.12)}
.sh-in-b{display:inline-flex;align-items:center;justify-content:center;gap:7px;cursor:pointer}
.sh-in-b:not([class*="btn"]):not(.sh-raw){min-height:40px;padding:0 14px;border:1px solid currentColor;border-radius:12px;background:transparent;color:inherit;font-family:inherit;font-weight:700;font-size:14px;line-height:1}
.sh-corner{position:absolute!important;z-index:4;top:10px;inset-inline-end:10px;min-width:42px;min-height:42px;padding:0 10px;border:1px solid rgba(255,255,255,.3);border-radius:21px;background:rgba(8,14,30,.72);color:#fff;font-family:inherit;font-weight:700;font-size:13px;line-height:1}
.sh-corner:hover{background:var(--sh-a,#0e7490)}
:where(.sh-fab,.sh-in-b,.sh-dlg button,.sh-dlg a,.sh-dlg input):focus-visible{outline:3px solid #fbbf24;outline-offset:2px}
.sh-ov{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(4,8,18,.66);font-family:'Readex Pro','IBM Plex Sans Arabic','Segoe UI',Tahoma,sans-serif;text-align:start}
.sh-dlg{--p:var(--sh-a,#0e7490);box-sizing:border-box;width:min(620px,100%);max-height:min(88vh,88dvh);overflow:auto;padding:20px;border-radius:18px;background:#fff;color:#111a2b;box-shadow:0 24px 60px rgba(0,0,0,.4)}
.sh-dlg *{box-sizing:border-box}
.sh-hd{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin:0 0 16px}
.sh-hd h2{margin:0;font-size:20px;line-height:1.4;font-weight:800;color:#111a2b}.sh-hd p{margin:2px 0 0;font-size:15px;line-height:1.6;color:#4a5568}
.sh-x{flex:none;display:grid;place-items:center;width:44px;height:44px;border:0;border-radius:12px;background:#eef1f6;color:#111a2b;font-size:18px;cursor:pointer}
.sh-one{display:grid;grid-template-columns:200px 1fr;gap:18px;align-items:start}
.sh-qr{border:1px solid #dbe1ea;border-radius:14px;overflow:hidden}.sh-qr svg{display:block;width:100%;height:auto}
.sh-r{display:grid;gap:10px;min-width:0}
.sh-in{width:100%;min-height:46px;padding:0 12px;border:1px solid #c3ccd9;border-radius:12px;background:#f6f8fb;color:#111a2b;font:500 14px/1.4 ui-monospace,Consolas,monospace;text-align:left}
.sh-b{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:46px;padding:0 14px;border:1px solid #c3ccd9;border-radius:12px;background:#fff;color:#111a2b;font-family:inherit;font-weight:700;font-size:15px;line-height:1.2;text-decoration:none;cursor:pointer}
.sh-b:hover{background:#f1f4f9}.sh-b.pri{border-color:transparent;background:var(--p);color:#fff}.sh-b.pri:hover{filter:brightness(1.08)}.sh-b.ok,.sh-c.ok{background:#15803d!important;border-color:transparent!important;color:#fff!important}
.sh-n{margin:0;font-size:13.5px;line-height:1.7;color:#4a5568}
.sh-ls h3{margin:16px 0 4px;font-size:14px;font-weight:800;color:#4a5568}.sh-ls h3:first-child{margin-top:0}
.sh-row{display:flex;align-items:center;gap:10px;border-top:1px solid #e6eaf1}
.sh-t{flex:1;min-width:0;min-height:48px;padding:8px 0;border:0;background:none;color:#111a2b;font-family:inherit;font-weight:600;font-size:15.5px;line-height:1.5;text-align:start;cursor:pointer}.sh-t:hover{color:var(--p)}
.sh-c{flex:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:88px;min-height:42px;border:1px solid #c3ccd9;border-radius:11px;background:#fff;color:#111a2b;font-family:inherit;font-weight:700;font-size:14px;line-height:1;cursor:pointer}
@media(max-width:620px){.sh-ov{align-items:flex-end;padding:0}.sh-dlg{width:100%;border-radius:18px 18px 0 0;padding-bottom:calc(20px + env(safe-area-inset-bottom))}.sh-one{grid-template-columns:1fr;justify-items:center}.sh-r{width:100%}.sh-qr{width:180px}.sh-fab{min-height:44px;padding:0 15px}}
@media print{.sh-fab,.sh-ov,.sh-in-b{display:none!important}}
.sh-solo .sh-no,.sh-solo .sh-in-b{display:none!important}
${(C.hide || []).length ? '.sh-solo :is(' + C.hide.join(',') + '){display:none!important}' : ''}
${C.css || ''}` });
  D.head.append(css); if (C.accent) D.documentElement.style.setProperty('--sh-a', C.accent);
  const boot = () => { refresh(); new MutationObserver(ms => { if (ms.some(m => m.target !== fab && !(dlg && dlg.contains(m.target)))) later(); }).observe(D.body, { childList: true, subtree: true }); addEventListener('hashchange', later); D.addEventListener('fullscreenchange', later); };
  D.body && D.readyState !== 'loading' ? boot() : addEventListener('DOMContentLoaded', boot);
})();
