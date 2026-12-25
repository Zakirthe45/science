/* =====================================================
   pf-museum.js — «المتحف العلمي ثلاثي الأبعاد» — المسار #/museum[/<model>]
   محرك ثلاثي الأبعاد إجرائي خفيف على Canvas 2D بالمنظور (يعمل على كل جهاز بلا WebGL وبلا مكتبات):
   شبكات مثلثية/رباعية، إضاءة لامبرت ولمعان، فرز العمق (Painter's Algorithm)، شفافية، أشعة سينية، قطع عرضي، تفكيك، دبابيس مُسقطة
   ٦ مجسمات: العين • الذراع والعضلات المتضادة • الخلية العصبية • الغدد الصماء • طبقات الغلاف الجوي • الموجات
   التخزين: sci_museum_v1
   ===================================================== */
(function () {
  'use strict';
  const W = window, D = document, PF = W.PF, S = W.SCI, X = W.XS;
  if (!PF || !X) return;
  const el = X.el, AR = X.AR, db = X.db('sci_museum_v1');
  /* ---------- رياضيات ---------- */
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const lerp = (a, b, t) => a + (b - a) * t, lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  /* ---------- مولّدات الشبكات ---------- */
  // كرة/إهليلج بمحور قطبي على z (v: 0 = الخلف +z، π = الأمام −z)
  function ellip(c, r, o = {}) { const sx = o.sx || 1, sy = o.sy || 1, sz = o.sz || 1, nu = o.nu || 18, nv = o.nv || 12, v0 = o.v0 || 0, v1 = o.v1 == null ? Math.PI : o.v1, axis = o.axis || 'z', F = [];
    const P = (u, v) => { let p = [r * sx * Math.sin(v) * Math.cos(u), r * sy * Math.sin(v) * Math.sin(u), r * sz * Math.cos(v)]; if (axis === 'y') p = [p[0], p[2], p[1]]; if (axis === 'x') p = [p[2], p[1], p[0]]; return add(c, p); };
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const u0 = i / nu * 2 * Math.PI, u1 = (i + 1) / nu * 2 * Math.PI, a = lerp(v0, v1, j / nv), b = lerp(v0, v1, (j + 1) / nv); F.push([P(u0, a), P(u1, a), P(u1, b), P(u0, b)]); }
    return F; }
  // أنبوب على مسار مع نصف قطر متغير
  function tube(path, rad, o = {}) { const segs = o.segs || 10, F = [], rings = [], n = path.length;
    for (let i = 0; i < n; i++) { const t = norm(sub(path[Math.min(n - 1, i + 1)], path[Math.max(0, i - 1)])); let up = Math.abs(t[1]) < .9 ? [0, 1, 0] : [1, 0, 0]; const nx = norm(cross(t, up)), ny = cross(t, nx); const r = typeof rad === 'function' ? rad(i / (n - 1)) : rad;
      rings.push(Array.from({ length: segs }, (_, k) => { const a = k / segs * 2 * Math.PI; return add(path[i], add(mul(nx, Math.cos(a) * r), mul(ny, Math.sin(a) * r))); })); }
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < segs; k++) { const k2 = (k + 1) % segs; F.push([rings[i][k], rings[i][k2], rings[i + 1][k2], rings[i + 1][k]]); }
    if (o.caps) { [0, n - 1].forEach(i => { for (let k = 0; k < segs; k++) F.push([path[i], rings[i][k], rings[i][(k + 1) % segs]]); }); }
    return F; }
  // حلقة (قرص مثقوب) في مستوى عمودي على المحور
  function ring(c, r0, r1, axis = 'z', segs = 28) { const F = [], P = (r, a) => { const p = [Math.cos(a) * r, Math.sin(a) * r, 0]; return add(c, axis === 'z' ? p : axis === 'y' ? [p[0], 0, p[1]] : [0, p[1], p[0]]); };
    for (let k = 0; k < segs; k++) { const a = k / segs * 2 * Math.PI, b = (k + 1) / segs * 2 * Math.PI; F.push([P(r0, a), P(r1, a), P(r1, b), P(r0, b)]); } return F; }
  const bez = (a, b, c, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return add(add(mul(a, (1 - t) * (1 - t)), mul(b, 2 * t * (1 - t))), mul(c, t * t)); });
  /* ======================= المجسمات ======================= */
  const M = {};
  /* ١) العين */
  M.eye = { title: 'العين البشرية ومسار الضوء', L: 'L04', cam: { yaw: 1.15, pitch: .22, dist: 5.2 }, cut: true,
    parts() { return [
      { id: 'sclera', name: 'الصُّلبة (الطبقة البيضاء)', fn: 'غلاف خارجي متين يحمي العين ويحافظ على شكلها الكروي.', col: [236, 232, 222], f: ellip([0, 0, 0], 1, { v0: 0, v1: Math.PI - .5, nu: 22, nv: 14 }), outer: 1, cutable: 1 },
      { id: 'cornea', name: 'القرنية', fn: 'طبقة شفافة في مقدمة العين يعبرها الضوء أولًا فتبدأ بكسره وتجميعه.', col: [150, 210, 255], a: .4, f: ellip([0, 0, -.5], .58, { v0: Math.PI - 1.05, v1: Math.PI, nu: 22, nv: 5 }), ex: [0, 0, -1.1] },
      { id: 'iris', name: 'القزحية', fn: 'الجزء الملوّن من العين؛ عضلات تتحكم في اتساع البؤبؤ وكمية الضوء الداخلة.', col: [70, 120, 185], f: ring([0, 0, -.83], .17, .5, 'z', 30), ex: [0, 0, -.8] },
      { id: 'pupil', name: 'البؤبؤ', fn: 'فتحة في وسط القزحية يدخل منها الضوء؛ يضيق في الضوء الساطع ويتسع في الخافت.', col: [8, 10, 16], f: ring([0, 0, -.82], 0, .17, 'z', 20), ex: [0, 0, -.8] },
      { id: 'lens', name: 'العدسة', fn: 'عدسة محدّبة مرنة تُركّز الأشعة على الشبكية، ويتغيّر تحدّبها للرؤية القريبة والبعيدة.', col: [200, 235, 255], a: .6, f: ellip([0, 0, -.62], .42, { sx: 1, sy: 1, sz: .42, nu: 18, nv: 10 }), ex: [0, 0, -.5] },
      { id: 'vitreous', name: 'الجسم الزجاجي', fn: 'مادة هلامية شفافة تملأ تجويف العين وتحافظ على شكلها ويمر الضوء خلالها.', col: [170, 215, 255], a: .12, f: ellip([0, 0, .05], .9, { nu: 16, nv: 10, v0: 0, v1: Math.PI - .8 }) },
      { id: 'retina', name: 'الشبكية', fn: 'طبقة داخلية فيها الخلايا العصوية والمخروطية تحوّل الضوء إلى إشارات عصبية.', col: [228, 92, 92], f: ellip([0, 0, 0], .955, { v0: 0, v1: 1.3, nu: 22, nv: 7 }), ex: [0, 0, .55] },
      { id: 'nerve', name: 'العصب البصري', fn: 'ينقل الإشارات من الشبكية إلى الدماغ ليكوّن الصورة.', col: [250, 196, 60], f: tube(bez([0, 0, .95], [.05, 0, 1.35], [.3, 0, 1.75], 8), .13, { segs: 10, caps: 1 }), ex: [0, 0, 1.1] }]; },
    pins: [['cornea', [0, .28, -1.05]], ['iris', [0, .36, -.84]], ['pupil', [0, 0, -.85]], ['lens', [0, -.3, -.62]], ['vitreous', [0, .45, .2]], ['retina', [0, -.55, .74]], ['nerve', [.22, 0, 1.6]]],
    ctrls: [['state', 'حالة العين', [['ok', 'عين سليمة'], ['myo', 'قصر نظر'], ['hyp', 'طول نظر']]]],
    custom(R, t, P) { const st = P.state || 'ok', F = st === 'ok' ? .95 : st === 'myo' ? .5 : 1.4, out = [];
      [-.32, -.16, 0, .16, .32].forEach(y => { const pts = [[0, y, -2.4], [0, y, -1.07], [0, y * .82, -.66]]; const f = [0, 0, F]; const dir = norm(sub(f, pts[2])); let end; if (F < .95) { end = add(f, mul(dir, .48)); pts.push(f, end); } else { const k = (.92 - pts[2][2]) / dir[2]; pts.push(add(pts[2], mul(dir, k))); } out.push(pts); });
      R.rays(out, t, '#fde047'); R.dot([0, 0, F], st === 'ok' ? '#4ade80' : '#f87171', 7);
      return st === 'ok' ? 'تتجمع الأشعة على الشبكية: صورة واضحة' : st === 'myo' ? 'قصر النظر: تتجمع الأشعة أمام الشبكية (يُصحَّح بعدسة مقعّرة)' : 'طول النظر: تتجمع الأشعة خلف الشبكية (يُصحَّح بعدسة محدّبة)'; } };
  /* ٢) الذراع */
  M.arm = { title: 'الذراع والمفصل والعضلات المتضادة', L: 'L06', cam: { yaw: -1.25, pitch: .1, dist: 4.6 },
    parts(P) { const fl = (P.flex == null ? .3 : P.flex), phi = fl * 2.3, sh = [0, 1.7, 0], el0 = [0, 0, 0], d = [0, -Math.cos(phi), -Math.sin(phi)], wr = mul(d, 1.5), along = k => mul(d, k);
      const bi0 = [0, 1.48, -.16], biIns = add(along(.32), [0, 0, -.06]), bMid = add(lerp3(bi0, biIns, .5), [0, 0, -.18 - .16 * fl]);
      const tr0 = [0, 1.5, .16], trIns = [0, -.06, .2], tMid = add(lerp3(tr0, trIns, .5), [0, 0, .2 + .1 * (1 - fl)]);
      return [
        { id: 'humerus', name: 'عظم العضد', fn: 'العظم الطويل في أعلى الذراع، يتصل بالكتف من أعلى وبمفصل المرفق من أسفل.', col: [240, 234, 214], f: tube([sh, lerp3(sh, el0, .5), el0], t => .1 + .06 * Math.pow(Math.abs(t - .5) * 2, 3), { segs: 12 }).concat(ellip(sh, .17, { nu: 12, nv: 8 })), ex: [0, .6, 0] },
        { id: 'joint', name: 'مفصل المرفق', fn: 'مفصل رزّي يسمح بحركة الثني والمدّ في اتجاه واحد مثل مفصلة الباب، تغطي أطرافَه غضاريفُ ملساء.', col: [170, 220, 255], a: .85, f: ellip(el0, .19, { nu: 14, nv: 10 }) },
        { id: 'radius', name: 'عظم الكعبرة', fn: 'أحد عظمي الساعد، في جهة الإبهام، وتتصل به العضلة ذات الرأسين.', col: [232, 224, 200], f: tube([add(el0, [-.08, 0, 0]), add(wr, [-.09, 0, 0])], .065, { segs: 10 }), ex: [-.5, -.3, -.3] },
        { id: 'ulna', name: 'عظم الزند', fn: 'عظم الساعد في جهة الخنصر، يكوّن مع العضد مفصل المرفق.', col: [244, 238, 220], f: tube([add(el0, [.08, 0, .06]), add(wr, [.09, 0, 0])], .07, { segs: 10 }), ex: [.5, -.3, -.3] },
        { id: 'hand', name: 'اليد', fn: 'تتحرك مع الساعد حين تنقبض العضلة ذات الرأسين أو ذات الثلاثة رؤوس.', col: [240, 200, 170], a: .5, f: tube([add(wr, mul(d, -.04)), add(wr, mul(d, .22)), add(wr, mul(d, .5))], t => .07 + .08 * Math.sin(Math.PI * Math.min(1, t * 1.15)), { segs: 12 }), ex: [0, -.4, -.4] },
        { id: 'biceps', name: 'العضلة ذات الرأسين', fn: 'في مقدمة العضد؛ حين تنقبض تقصر وتسمك فتسحب الساعد فينثني الذراع.', col: [214, 58, 82], f: tube(bez(bi0, bMid, biIns, 12), t => Math.sin(Math.PI * Math.min(1, Math.max(0, t * 1.05))) * (.1 + .13 * fl) + .03, { segs: 14 }), ex: [0, 0, -.9] },
        { id: 'triceps', name: 'العضلة ذات الثلاثة رؤوس', fn: 'في خلف العضد؛ حين تنقبض تسحب الساعد فيمتدّ الذراع، فهي مضادة لذات الرأسين.', col: [178, 40, 66], f: tube(bez(tr0, tMid, trIns, 12), t => Math.sin(Math.PI * t) * (.1 + .12 * (1 - fl)) + .03, { segs: 14 }), ex: [0, 0, .9] }]; },
    pins: [['humerus', [0, 1.1, 0]], ['joint', [0, 0, 0]], ['radius', null], ['ulna', null], ['biceps', null], ['triceps', [0, .8, .34]]],
    ctrls: [['flex', 'ثني الذراع ↔ بسطه', 'range']],
    custom(R, t, P) { const fl = P.flex == null ? .3 : P.flex; return 'زاوية المرفق ≈ ' + AR(Math.round(180 - fl * 132)) + '° • ذات الرأسين: ' + (fl > .5 ? 'منقبضة' : 'منبسطة') + ' • ذات الثلاثة رؤوس: ' + (fl > .5 ? 'منبسطة' : 'منقبضة'); },
    pinPos(id, P) { const fl = P.flex == null ? .3 : P.flex, phi = fl * 2.3, d = [0, -Math.cos(phi), -Math.sin(phi)]; if (id === 'radius') return add(mul(d, .9), [-.1, 0, 0]); if (id === 'ulna') return add(mul(d, .75), [.12, 0, 0]); if (id === 'biceps') return add(lerp3([0, 1.48, -.16], mul(d, .32), .5), [0, 0, -.3 - .14 * fl]); return null; } };
  /* ٣) الخلية العصبية */
  M.neuron = { title: 'الخلية العصبية وانتقال السيال العصبي', L: 'L08', cam: { yaw: .35, pitch: .3, dist: 6.6 },
    parts() { const soma = [-1.7, 0, 0], F = [];
      const dend = []; [[.9, .7, .2], [.6, -.8, .3], [-.2, .9, -.4], [-.5, -.6, -.5], [0, .2, .9], [.1, -.3, -.9]].forEach((v, i) => { const a = add(soma, mul(norm(v), .3)), b = add(soma, mul(norm(v), .85)), c = add(b, [-.35 - .1 * i, v[1] * .35, v[2] * .3]); dend.push(...tube(bez(a, b, c, 6), t => .07 * (1 - t) + .015, { segs: 7 })); const b2 = add(lerp3(b, c, .5), [-.25, v[1] > 0 ? .3 : -.3, .1]); dend.push(...tube([lerp3(b, c, .4), b2], .025, { segs: 6 })); });
      const axon = tube([[-1.38, 0, 0], [-.6, .03, 0], [.4, -.03, 0], [1.6, 0, 0]], .055, { segs: 10 });
      const my = []; for (let k = 0; k < 6; k++) { const x0 = -1.15 + k * .43; my.push(...tube([[x0, 0, 0], [x0 + .34, 0, 0]], .13, { segs: 12, caps: 1 })); }
      const term = []; const bulbs = []; [[.5, .35], [.55, -.3], [.7, .05]].forEach(([dx, dy]) => { const e = [1.6 + dx, dy, dy * .4]; term.push(...tube(bez([1.6, 0, 0], [1.6 + dx * .5, dy * .3, 0], e, 6), .03, { segs: 6 })); bulbs.push(...ellip(e, .09, { nu: 10, nv: 7 })); });
      return [
        { id: 'dend', name: 'الزوائد الشجيرية', fn: 'تفرّعات قصيرة تستقبل الإشارات من الخلايا الأخرى أو من المستقبلات وتنقلها إلى جسم الخلية.', col: [196, 160, 255], f: dend, ex: [-.6, 0, 0] },
        { id: 'soma', name: 'جسم الخلية', fn: 'يحتوي النواة ومعظم مكوّنات الخلية، ويجمع الإشارات القادمة من الزوائد الشجيرية.', col: [150, 105, 240], f: ellip(soma, .36, { nu: 18, nv: 12 }), outer: 1, cutable: 1 },
        { id: 'nucleus', name: 'النواة', fn: 'تتحكم في أنشطة الخلية العصبية. (فعّل القطع العرضي أو الأشعة السينية لتراها)', col: [255, 214, 120], f: ellip(soma, .14, { nu: 12, nv: 8 }), ex: [0, .8, 0] },
        { id: 'axon', name: 'المحور الأسطواني', fn: 'امتداد طويل ينقل السيال العصبي بعيدًا عن جسم الخلية إلى الخلية التالية أو إلى عضلة.', col: [232, 214, 255], f: axon },
        { id: 'myelin', name: 'الغمد الميليني', fn: 'غلاف دهني عازل حول المحور، يسرّع انتقال السيال العصبي؛ والفراغات بين قطعه تقفز عندها الإشارة.', col: [250, 246, 230], a: .78, f: my, outer: 1, ex: [0, 0, .9] },
        { id: 'term', name: 'النهايات العصبية', fn: 'تفرّعات في نهاية المحور تنقل الإشارة عبر الشق التشابكي إلى الخلية التالية بمواد كيميائية.', col: [255, 140, 190], f: term.concat(bulbs), ex: [.7, 0, 0] }]; },
    pins: [['dend', [-2.55, .55, .1]], ['soma', [-1.7, .38, 0]], ['nucleus', [-1.7, 0, 0]], ['axon', [-1.28, .02, 0]], ['myelin', [.1, .14, 0]], ['term', [2.2, .3, .1]]],
    custom(R, t) { const k = (t * .35) % 1, x = k < .12 ? -2.3 + k / .12 * .6 : -1.7 + (k - .12) / .88 * 4.1, p = x < -1.4 ? [x, .3 * (1 - (x + 2.3) / .6), 0] : [x, 0, 0]; R.glow(p, '#fde047', 18); R.glow(p, '#ffffff', 7); return 'السيال العصبي: يبدأ من الزوائد الشجيرية ← جسم الخلية ← المحور ← النهايات العصبية'; } };
  /* ٤) الغدد الصماء */
  M.endo = { title: 'منظومة الغدد الصماء', L: 'L09', cam: { yaw: .55, pitch: .08, dist: 6.2 }, xrayDefault: true,
    parts() { const body = ellip([0, 1.62, 0], .4, { sy: 1.15, nu: 16, nv: 10, axis: 'y' }).concat(tube([[0, 1.2, 0], [0, .95, 0]], .16, { segs: 12 }), ellip([0, .25, 0], 1, { sx: .62, sy: .3, sz: .95, nu: 18, nv: 12, axis: 'y' }));
      return [
        { id: 'body', name: 'الجسم', fn: 'مجسّم شفاف للجسم يُظهر مواقع الغدد الصماء. الغدد الصماء تفرز هرموناتها في الدم مباشرة.', col: [148, 163, 184], a: .1, f: body, outer: 1, cutable: 1 },
        { id: 'pit', name: 'الغدة النخامية', fn: 'في قاعدة الدماغ؛ تفرز هرمون النمو وهرمونات تنظّم عمل غدد أخرى، لذلك تُسمّى «سيدة الغدد».', col: [251, 191, 36], f: ellip([0, 1.48, .02], .07, { nu: 10, nv: 6 }), glow: 1, ex: [0, .35, -.4] },
        { id: 'pin', name: 'الغدة الصنوبرية', fn: 'في وسط الدماغ؛ تفرز الميلاتونين الذي يساعد على تنظيم دورة النوم واليقظة.', col: [244, 114, 182], f: ellip([0, 1.68, .14], .055, { nu: 10, nv: 6 }), glow: 1, ex: [0, .5, .3] },
        { id: 'thy', name: 'الغدة الدرقية', fn: 'في مقدمة الرقبة؛ تفرز الثيروكسين الذي ينظّم سرعة الأيض (استهلاك الجسم للطاقة).', col: [56, 189, 248], f: ellip([-.08, 1.04, -.12], .07, { sy: 1.5, nu: 10, nv: 6, axis: 'y' }).concat(ellip([.08, 1.04, -.12], .07, { sy: 1.5, nu: 10, nv: 6, axis: 'y' })), glow: 1, ex: [0, 0, -.6] },
        { id: 'adr', name: 'الغدتان الكظريتان', fn: 'فوق الكليتين؛ تفرزان الأدرينالين الذي يهيّئ الجسم للخطر: يسرّع النبض والتنفس ويرفع السكر في الدم.', col: [74, 222, 128], f: ellip([-.26, .42, .18], .075, { nu: 10, nv: 6 }).concat(ellip([.26, .42, .18], .075, { nu: 10, nv: 6 })), glow: 1, ex: [0, .2, .6] },
        { id: 'kid', name: 'الكليتان', fn: 'ليستا من الغدد الصماء؛ تظهران هنا لتحديد موقع الغدتين الكظريتين فوقهما.', col: [180, 83, 9], a: .55, f: ellip([-.26, .22, .2], .13, { sy: 1.4, nu: 12, nv: 8, axis: 'y' }).concat(ellip([.26, .22, .2], .13, { sy: 1.4, nu: 12, nv: 8, axis: 'y' })), ex: [0, -.2, .6] },
        { id: 'pan', name: 'البنكرياس', fn: 'خلف المعدة؛ يفرز الأنسولين الذي يخفّض سكر الدم، إضافة إلى عصارة هضمية.', col: [239, 68, 68], f: ellip([.05, .32, .02], .3, { sx: 1, sy: .22, sz: .26, nu: 14, nv: 8, axis: 'x' }), glow: 1, ex: [0, -.3, -.6] }]; },
    pins: [['pit', [0, 1.48, .02]], ['pin', [0, 1.68, .14]], ['thy', [0, 1.04, -.14]], ['adr', [.26, .42, .18]], ['pan', [.05, .32, .02]], ['kid', [-.26, .2, .2]]],
    custom(R, t, P, parts) { parts.filter(p => p.glow).forEach((p, i) => R.glow(p.c, 'rgb(' + p.col.join(',') + ')', 16 + 6 * Math.sin(t * 2.4 + i))); return 'الغدد الصماء تفرز الهرمونات في الدم مباشرة فتصل إلى أعضاء بعيدة'; } };
  /* ٥) طبقات الغلاف الجوي (السماكات مبالغ فيها للتوضيح) */
  const LAY = [['tropo', 'التروبوسفير', '٠–١٠ كم', 1.08, [56, 189, 248], 'تحدث فيه ظواهر الطقس كلها تقريبًا (الغيوم والمطر والرياح)، وتقل الحرارة كلما ارتفعنا.'], ['strato', 'الستراتوسفير', '١٠–٥٠ كم', 1.22, [99, 102, 241], 'فيه طبقة الأوزون التي تمتص معظم الأشعة فوق البنفسجية الضارة، فترتفع الحرارة فيه مع الارتفاع.'], ['meso', 'الميزوسفير', '٥٠–٨٥ كم', 1.34, [139, 92, 246], 'تحترق فيه معظم الشهب، وهو أبرد طبقات الغلاف الجوي.'], ['thermo', 'الثيرموسفير', '٨٥–٥٠٠ كم', 1.5, [192, 38, 211], 'حرارته مرتفعة جدًا، ويضم الأيونوسفير الذي يعكس موجات الراديو، وتظهر فيه أضواء الشفق القطبي.'], ['exo', 'الإكسوسفير', 'فوق ٥٠٠ كم', 1.66, [100, 116, 139], 'الطبقة الخارجية التي تتلاشى تدريجيًا في الفضاء، وتدور فيها أقمار صناعية كثيرة.']];
  M.atmo = { title: 'طبقات الغلاف الجوي', L: 'L13', cam: { yaw: .9, pitch: .35, dist: 6 }, cutDefault: true,
    parts() { const earth = ellip([0, 0, 0], 1, { nu: 26, nv: 16, axis: 'y' }).map(f => { const c = f.reduce((a, p) => add(a, p), [0, 0, 0]); const lat = Math.asin(Math.max(-1, Math.min(1, c[1] / 4))), lon = Math.atan2(c[2], c[0]); const land = Math.sin(lon * 3 + 1) + Math.cos(lat * 4 + lon * 2) > .9; f.col = Math.abs(lat) > 1.2 ? [235, 245, 255] : land ? [52, 140, 72] : [30, 96, 180]; return f; });
      return [{ id: 'earth', name: 'الأرض', fn: 'الغلاف الجوي طبقات من الغازات تحيط بالأرض وتجذبها الجاذبية (السماكات هنا مكبّرة للتوضيح).', col: [30, 96, 180], f: earth }].concat(LAY.map((l, i) => ({ id: l[0], name: l[1] + ' (' + l[2] + ')', fn: l[5], col: l[4], a: .13 + i * .015, f: ellip([0, 0, 0], l[3], { nu: 22, nv: 12, axis: 'y' }), outer: 1, cutable: 1, ex: [.35 * (i + 1), 0, 0] }))); },
    pins: LAY.map((l, i) => { const r = i ? (LAY[i - 1][3] + l[3]) / 2 : 1.04, th = -.95 + i * .42; return [l[0], [0, r * Math.cos(th), r * Math.sin(th)]]; }).concat([['ozone', [0, 1.13 * Math.cos(.75), 1.13 * Math.sin(.75)]]]),
    extraPins: { ozone: { name: 'طبقة الأوزون', fn: 'جزء من الستراتوسفير غني بغاز الأوزون؛ يحمي المخلوقات الحية من الأشعة فوق البنفسجية الضارة.', L: 'L13' } },
    custom(R, t) { R.dot([0, 1.13, 0], '#fde047', 6); return 'السماكات مكبّرة للتوضيح؛ الطبقات تُقسَّم بحسب تغيّر درجة الحرارة مع الارتفاع'; } };
  /* ٦) الموجات */
  M.waves = { title: 'الموجات ثلاثية الأبعاد', L: 'L01', cam: { yaw: .55, pitch: .45, dist: 7 }, noFaces: 1,
    parts() { return []; },
    ctrls: [['mode', 'نوع الموجة', [['tr', 'مستعرضة'], ['lo', 'طولية']]], ['amp', 'السعة', 'range'], ['freq', 'التردد', 'range']],
    pins: [], extraPins: {},
    custom(R, t, P) { const mode = P.mode || 'tr', A = .1 + (P.amp == null ? .5 : P.amp) * .45, f = .3 + (P.freq == null ? .4 : P.freq) * 1.6, v = 1.4, lam = v / f, k = 2 * Math.PI / lam, w = 2 * Math.PI * f, pts = [];
      const ex = P.explode || 0;
      for (let r = 0; r < 5; r++) { const z = (r - 2) * (.32 + ex * .5), row = []; for (let i = 0; i <= 40; i++) { const x0 = -2.6 + i * 5.2 / 40; const ph = k * x0 - w * t; const p = mode === 'tr' ? [x0, A * Math.sin(ph), z] : [x0 + A * .6 * Math.sin(ph), 0, z]; const dens = mode === 'lo' ? -Math.cos(ph) : 0; row.push({ p, dens }); pts.push({ p, dens, r }); } if (mode === 'tr') R.line(row.map(o => o.p), r === 2 ? '#22d3ee' : 'rgba(34,211,238,.45)', r === 2 ? 3 : 1.5); }
      R.balls(pts.map(o => ({ p: o.p, col: mode === 'lo' ? (o.dens > .4 ? '#f472b6' : o.dens < -.4 ? '#93c5fd' : '#e2e8f0') : (o.r === 2 ? '#67e8f9' : '#a5f3fc'), r: o.r === 2 ? 7 : 5 })));
      const x0c = (Math.PI / 2 + w * t) / k, crestX = -1.8 + (((x0c + 1.8) % lam) + lam) % lam;
      const dyn = mode === 'tr' ? { crest: ['القمة', 'أعلى نقطة في الموجة المستعرضة.', [crestX, A, 0]], trough: ['القاع', 'أدنى نقطة في الموجة المستعرضة.', [crestX + lam / 2, -A, 0]], lambda: ['الطول الموجي λ', 'المسافة بين قمتين متتاليتين = ' + AR(lam.toFixed(2)) + ' وحدة؛ ويقصر كلما زاد التردد عند ثبات السرعة (ع = λ × د).', [crestX + lam, A + .25, 0]], amp: ['السعة', 'أقصى إزاحة للجسيم عن موضع سكونه؛ كلما زادت حملت الموجة طاقة أكبر.', [crestX, A / 2, .7]] }
        : { comp: ['التضاغط', 'منطقة تتقارب فيها الجسيمات في الموجة الطولية (الوردية).', [crestX + lam / 4, .35, 0]], rare: ['التخلخل', 'منطقة تتباعد فيها الجسيمات (الزرقاء).', [crestX + lam * .75, .35, 0]], lambda: ['الطول الموجي λ', 'المسافة بين مركزي تضاغطين متتاليين = ' + AR(lam.toFixed(2)) + ' وحدة.', [crestX + lam * 1.25, .7, 0]] };
      M.waves.dyn = dyn; R.dynPins(dyn);
      return (mode === 'tr' ? 'موجة مستعرضة: تهتز الجسيمات عموديًا على اتجاه انتشار الموجة' : 'موجة طولية: تهتز الجسيمات موازية لاتجاه انتشار الموجة (مثل الصوت)') + ' • التردد ' + AR(f.toFixed(1)) + ' هرتز'; } };
  const ORDER = ['eye', 'arm', 'neuron', 'endo', 'atmo', 'waves'];
  const ICON = { eye: '👁️', arm: '💪', neuron: '⚡', endo: '🧬', atmo: '🌍', waves: '〰️' };
  const LES = { eye: 'L04', arm: 'L06', neuron: 'L08', endo: 'L09', atmo: 'L13', waves: 'L01' };
  M.arm.L2 = 'L07'; M.waves.L2 = 'L02';

  /* ======================= المحرك والواجهة ======================= */
  const MIC = { eye: 'eye', arm: 'arm', neuron: 'neuron', endo: 'dna', atmo: 'atmo', waves: 'wave' };
  const WING = { eye: 'جناح الضوء والإبصار', arm: 'جناح الحركة', neuron: 'جناح الإحساس', endo: 'جناح التنظيم', atmo: 'جناح الأرض', waves: 'جناح الموجات' };
  PF.routes.museum = ([key]) => {
    const explicit = ORDER.includes(key); key = explicit ? key : 'eye';
    const seen = (db.get({}).seen) || {};
    const cv = el('canvas', { class: 'mu-cv', 'aria-label': 'مجسم ثلاثي الأبعاد: اسحب للتدوير، وعجلة الفأرة للتقريب' });
    const info = el('div', { class: 'mu-info' }), card = el('div', { class: 'mu-card', hidden: true }), status = el('div', { class: 'mu-status' });
    const ctl = el('div', { class: 'mu-ctl', role: 'toolbar', 'aria-label': 'تحكم المجسم' });
    const stage = el('section', { class: 'mu-stage xs-rv', id: 'mu-stage' }, cv, info, status, card, ctl);
    const hero = el('header', { class: 'mu-hero xs-rv' },
      el('div', { class: 'mu-arch', 'aria-hidden': 'true' }),
      el('span', { class: 'mu-kick' }, X.icn('star'), 'صالة العرض المستقبلية'),
      el('h1', { class: 'mu-title' }, el('span', null, 'المتحف العلمي'), el('b', null, 'ثلاثي الأبعاد')),
      el('p', { class: 'mu-lead' }, 'ستة مجسّمات علمية في ستة أجنحة. دوّرها بإصبعك، وفكّك أجزاءها، واكشف داخلها بالأشعة السينية والقطع العرضي، واضغط الدبابيس المضيئة لتعرف وظيفة كل جزء.'),
      el('div', { class: 'mu-stats' }, [['layers', '٦', 'أجنحة عرض'], ['eye', AR(Object.keys(seen).length), 'قطع زرتها'], ['pin', AR(ORDER.reduce((n, k) => n + (M[k].pins || []).length, 0)) + '+', 'دبوس معلومة']].map(([ic, n, t]) => el('div', null, X.icn(ic), el('b', null, n), el('small', null, t)))));
    const gal = el('nav', { class: 'mu-hall xs-rv', 'aria-label': 'أجنحة المتحف' }, ORDER.map((k, i) => el('a', { href: '#/museum/' + k, class: 'mu-ex' + (k === key ? ' on' : '') + (seen[k] ? ' seen' : ''), onclick: () => X.snd.glass(), 'aria-label': M[k].title },
      el('div', { class: 'mu-beam' }), el('canvas', { class: 'mu-pv', 'data-k': k }), el('div', { class: 'mu-plinth' }),
      el('div', { class: 'mu-plate' }, el('small', null, 'القطعة ' + AR('0' + (i + 1)) + ' • ' + WING[k]), el('b', null, M[k].title), el('span', null, X.lessonName(LES[k]).split(':')[0])),
      k === key ? el('em', { class: 'mu-now' }, 'تُعرض الآن') : seen[k] ? el('em', { class: 'mu-seen', html: X.ic('check') }) : null)));
    PF.page('المتحف العلمي ثلاثي الأبعاد', el('div', { class: 'xs xs-museum' }, hero, gal, el('h2', { class: 'mu-sech xs-rv' }, X.icn(MIC[key]), M[key].title), stage));
    const root = D.querySelector('.xs-museum'); X.reveal(root);
    db.up(s => { s.seen = s.seen || {}; s.seen[key] = 1; if (Object.keys(s.seen).length >= 6) X.xp(25, 'museum', 'زائر المتحف'); return s; }, {});
    root.querySelectorAll('.mu-pv').forEach(c => { const k = c.dataset.k, ex = c.closest('.mu-ex'); let hov = false; ex.addEventListener('pointerenter', () => hov = true); ex.addEventListener('pointerleave', () => hov = false); const d = () => el('div'); run(k, c, d(), d(), d(), d(), null, { preview: true, anim: () => hov }); });
    run(key, cv, info, card, status, ctl, stage);
    if (explicit) setTimeout(() => stage.scrollIntoView({ behavior: 'smooth', block: 'center' }), 250);
  };
  function run(key, cv, info, card, status, ctl, stage, opt = {}) {
    const PV = !!opt.preview, m = M[key], ctx = cv.getContext('2d'), dpr = Math.min(2, W.devicePixelRatio || 1);
    const P = { explode: 0, xray: !!m.xrayDefault, cut: !!m.cutDefault, pins: true, state: 'ok', flex: .3, mode: 'tr', amp: .5, freq: .4 };
    let yaw = m.cam.yaw, pitch = m.cam.pitch, dist = m.cam.dist, vy = 0, vp = 0, w = 0, h = 0, raf = 0, alive = true, parts = [], tour = false, tourI = -1, tourT = 0, lastIn = performance.now(), sel = null, hover = null, pinScr = [];
    const build = () => { parts = m.parts(P).map(p => { const c = p.f.reduce((a, f) => add(a, f.reduce((b, q) => add(b, q), [0, 0, 0]).map(v => v / f.length)), [0, 0, 0]).map(v => v / Math.max(1, p.f.length)); return Object.assign({ c, ex: p.ex || mul(norm(c[0] || c[1] || c[2] ? c : [0, 1, 0]), .5) }, p); }); };
    build();
    const size = () => { const r = cv.getBoundingClientRect(); w = r.width; h = r.height; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    const rot = p => { const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch); let x = p[0] * cy - p[2] * sy, z = p[0] * sy + p[2] * cy, y = p[1]; const y2 = y * cp - z * sp, z2 = y * sp + z * cp; return [x, y2, z2]; };
    const proj = p => { const r = rot(p), z = r[2] + dist; if (z < .2) return null; const f = Math.min(w, h) * .9 / z; return { x: w / 2 + r[0] * f, y: h / 2 - r[1] * f, z, f }; };
    const LIGHT = norm([-.45, .65, -.6]);
    const R = { /* أدوات الرسم للعناصر المتحركة */
      rays(list, t, col) { ctx.save(); ctx.lineWidth = 3; ctx.strokeStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 12; ctx.setLineDash([14, 10]); ctx.lineDashOffset = -t * 40; list.forEach(pts => { ctx.beginPath(); pts.forEach((p, i) => { const q = proj(p); if (!q) return; i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y); }); ctx.stroke(); }); ctx.restore(); },
      dot(p, col, r) { const q = proj(p); if (!q) return; ctx.save(); ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 16; ctx.beginPath(); ctx.arc(q.x, q.y, r, 0, 7); ctx.fill(); ctx.restore(); },
      glow(p, col, r) { const q = proj(p); if (!q) return; const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, r * 2); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, r * 2, 0, 7); ctx.fill(); ctx.restore(); },
      line(pts, col, lw) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); pts.forEach((p, i) => { const q = proj(p); if (!q) return; i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y); }); ctx.stroke(); ctx.restore(); },
      balls(list) { list.map(o => ({ o, q: proj(o.p) })).filter(z => z.q).sort((a, b) => b.q.z - a.q.z).forEach(({ o, q }) => { const r = o.r * q.f / 120; const g = ctx.createRadialGradient(q.x - r * .3, q.y - r * .3, r * .1, q.x, q.y, r); g.addColorStop(0, '#fff'); g.addColorStop(.35, o.col); g.addColorStop(1, '#0b1020'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, Math.max(1.5, r), 0, 7); ctx.fill(); }); },
      dynPins(dyn) { R._dyn = dyn; } };
    function frame(ts) {
      if (!alive) return; if (!cv.isConnected) { alive = false; return; } raf = requestAnimationFrame(frame);
      if (PV) { const on = opt.anim(); if (!on && frame.drawn) return; frame.drawn = 1; if (on) yaw += .012; }
      const t = ts / 1000;
      if (tour) { yaw += .004; if (ts - tourT > 3800) { tourT = ts; tourI++; const list = pinList(); if (tourI >= list.length) { const nx = ORDER[(ORDER.indexOf(key) + 1) % ORDER.length]; sessionStorage.setItem('sci2:museTour', '1'); location.hash = '#/museum/' + nx; return; } showPin(list[tourI]); } }
      else if (performance.now() - lastIn > 6000 && !sel) yaw += .0022;
      yaw += vy; pitch = Math.max(-1.2, Math.min(1.2, pitch + vp)); vy *= .92; vp *= .92;
      ctx.clearRect(0, 0, w, h);
      if (!PV) { const bg = ctx.createRadialGradient(w / 2, h * .45, 0, w / 2, h / 2, Math.max(w, h) * .75); bg.addColorStop(0, '#16213e'); bg.addColorStop(.55, '#070b18'); bg.addColorStop(1, '#010206'); ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
      const spot = ctx.createRadialGradient(w / 2, -h * .1, 0, w / 2, h * .2, h * .9); spot.addColorStop(0, 'rgba(147,197,253,.22)'); spot.addColorStop(1, 'rgba(147,197,253,0)'); ctx.fillStyle = spot; ctx.fillRect(0, 0, w, h);
      // أرضية عاكسة
      ctx.save(); ctx.strokeStyle = 'rgba(56,189,248,.08)'; for (let i = -8; i <= 8; i++) { const a = proj([i * .5, -2.2, -3]), b = proj([i * .5, -2.2, 3]); if (a && b) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); } const c = proj([-4, -2.2, i * .4]), d = proj([4, -2.2, i * .4]); if (c && d) { ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.stroke(); } } ctx.restore(); }
      if (key === 'arm' || key === 'waves') build();
      // تجميع الوجوه
      const faces = [];
      parts.forEach(p => { const off = mul(p.ex, P.explode * 1.2); const xr = P.xray && p.outer;
        p.f.forEach(f => { const pts = f.map(q => add(q, off)); if (P.cut && p.cutable) { const cx = pts.reduce((a, q) => a + q[0], 0) / pts.length, cz = pts.reduce((a, q) => a + q[2], 0) / pts.length; if (key === 'eye' ? cx > 0 : key === 'atmo' ? cx > 0 && cz < 0 : cx > 0) return; }
          const rp = pts.map(rot); const z = rp.reduce((a, q) => a + q[2], 0) / rp.length; const n = norm(cross(sub(rp[1], rp[0]), sub(rp[2], rp[0])));
          faces.push({ rp, z, n, p, xr, col: f.col || p.col }); }); });
      faces.sort((a, b) => b.z - a.z);
      const pr = q => { const z = q[2] + dist, f = Math.min(w, h) * .9 / z; return [w / 2 + q[0] * f, h / 2 - q[1] * f]; };
      faces.forEach(F => { if (F.rp.some(q => q[2] + dist < .2)) return; const li = Math.abs(dot(F.n, LIGHT)), sp = Math.pow(li, 18) * .55, amb = .32, k = amb + .7 * li; const c = F.col; const hi = sel && sel.id === F.p.id ? 1.25 : hover === F.p.id ? 1.12 : 1;
        const col = `rgba(${Math.min(255, c[0] * k * hi + sp * 255) | 0},${Math.min(255, c[1] * k * hi + sp * 255) | 0},${Math.min(255, c[2] * k * hi + sp * 255) | 0},`;
        ctx.beginPath(); F.rp.forEach((q, i) => { const [x, y] = pr(q); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath();
        if (F.xr) { ctx.fillStyle = col + '.04)'; ctx.fill(); ctx.strokeStyle = 'rgba(103,232,249,.35)'; ctx.lineWidth = .8; ctx.stroke(); }
        else { ctx.fillStyle = col + (F.p.a || 1) + ')'; ctx.fill(); if ((F.p.a || 1) > .9) { ctx.strokeStyle = col + '.35)'; ctx.lineWidth = .5; ctx.stroke(); } } });
      R._dyn = null; const msg = m.custom ? m.custom(R, t, P, parts) : ''; if (PV) return;
      status.textContent = msg || '';
      // الدبابيس
      pinScr = [];
      if (P.pins) pinList().forEach((pn, i) => { const q = proj(pn.pos); if (!q) return; pinScr.push({ pn, x: q.x, y: q.y }); const act = sel && sel.pinId === pn.id; const pulse = 9 + 3 * Math.sin(t * 3 + i);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, pulse * 2.4); g.addColorStop(0, act ? 'rgba(253,224,71,.9)' : 'rgba(56,189,248,.85)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, pulse * 2.4, 0, 7); ctx.fill(); ctx.restore();
        ctx.fillStyle = act ? '#fde047' : '#e0f2fe'; ctx.beginPath(); ctx.arc(q.x, q.y, 9, 0, 7); ctx.fill(); ctx.fillStyle = '#0b1020'; ctx.font = '800 11px Readex Pro, Segoe UI, Tahoma'; ctx.textAlign = 'center'; ctx.fillText(AR(i + 1), q.x, q.y + 4); });
    }
    function pinList() {
      const out = (m.pins || []).map(([id, pos]) => { const part = parts.find(p => p.id === id); const ext = m.extraPins && m.extraPins[id]; let p = pos || (m.pinPos && m.pinPos(id, P)) || (part && part.c) || [0, 0, 0]; if (part) p = add(p, mul(part.ex, P.explode * 1.2)); return { id, pos: p, name: ext ? ext.name : part ? part.name : id, fn: ext ? ext.fn : part ? part.fn : '', L: (ext && ext.L) || m.L }; });
      if (R._dyn) Object.entries(R._dyn).forEach(([id, d]) => out.push({ id, pos: d[2], name: d[0], fn: d[1], L: id === 'lambda' ? 'L02' : 'L01' }));
      return out; }
    function showPin(pn) { sel = { pinId: pn.id, id: pn.id }; X.snd.pin(); card.hidden = false; card.replaceChildren(el('button', { type: 'button', class: 'mu-cx', 'aria-label': 'إغلاق', onclick: () => { card.hidden = true; sel = null; } }, '✕'), el('small', null, '📍 ' + m.title), el('h3', null, pn.name), el('p', null, pn.fn), el('a', { class: 'xs-btn pri', href: '#/' + pn.L + '/1' }, '📘 افتح الدرس المرتبط: ' + ((PF.info(pn.L) || {}).title || ''))); S.arabize && S.arabize(card); }
    /* التحكم */
    let drag = null; const pts = new Map(); let pinch = null;
    cv.addEventListener('pointerdown', e => { pts.set(e.pointerId, e); cv.setPointerCapture(e.pointerId); lastIn = performance.now(); tour && stopTour(); if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), dist }; drag = null; } else drag = { x: e.clientX, y: e.clientY, m: 0 }; });
    cv.addEventListener('pointermove', e => { if (pts.has(e.pointerId)) pts.set(e.pointerId, e); const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
      if (pinch && pts.size === 2) { const [a, b] = [...pts.values()]; dist = Math.max(2.4, Math.min(14, pinch.dist * pinch.d / Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY))); return; }
      if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.m += Math.abs(dx) + Math.abs(dy); yaw += dx * .008; pitch = Math.max(-1.2, Math.min(1.2, pitch + dy * .006)); vy = dx * .0012; vp = dy * .0009; drag.x = e.clientX; drag.y = e.clientY; lastIn = performance.now(); return; }
      const hit = pinScr.find(s => Math.hypot(s.x - mx, s.y - my) < 16); cv.style.cursor = hit ? 'pointer' : 'grab'; hover = hit ? hit.pn.id : null; });
    const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (drag && drag.m < 6) { const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top; const hit = pinScr.find(s => Math.hypot(s.x - mx, s.y - my) < 18); if (hit) showPin(hit.pn); } drag = null; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', e => { e.preventDefault(); dist = Math.max(2.4, Math.min(14, dist * (e.deltaY > 0 ? 1.08 : .93))); lastIn = performance.now(); }, { passive: false });
    if (PV) { new ResizeObserver(() => { size(); frame.drawn = 0; }).observe(cv); size(); raf = requestAnimationFrame(frame); return; }
    const tg = (lab, k, ic) => { const b = el('button', { type: 'button', class: 'mu-b' + (P[k] ? ' on' : ''), 'aria-pressed': String(!!P[k]), onclick: () => { P[k] = !P[k]; b.classList.toggle('on', P[k]); b.setAttribute('aria-pressed', String(P[k])); X.snd.glass(); }, html: X.ic(ic) + '<span>' + lab + '</span>' }); return b; };
    const rng = (lab, k, fn) => { const i = el('input', { type: 'range', min: 0, max: 100, value: Math.round(P[k] * 100), 'aria-label': lab }); i.addEventListener('input', () => { P[k] = +i.value / 100; fn && fn(); if (k === 'explode' && +i.value > 5 && !rng.snd) { X.snd.explode(); rng.snd = 1; } if (+i.value < 5) rng.snd = 0; }); return el('label', { class: 'mu-rng' }, el('span', { html: (k === 'explode' ? X.ic('layers') : '') + lab }), i); };
    const startTour = () => { tour = true; tourI = -1; tourT = 0; tourB.classList.add('on'); tourB.innerHTML = X.ic('clock') + '<span>إيقاف الجولة</span>'; P.pins = true; };
    const stopTour = () => { tour = false; tourB.classList.remove('on'); tourB.innerHTML = X.ic('play') + '<span>الجولة المتحفية</span>'; try { sessionStorage.removeItem('sci2:museTour'); } catch (e) { } };
    const tourB = el('button', { type: 'button', class: 'mu-b gold', onclick: () => tour ? stopTour() : startTour(), html: X.ic('play') + '<span>الجولة المتحفية</span>' });
    const extra = (m.ctrls || []).map(([k, lab, opts]) => opts === 'range' ? rng(lab, k) : el('div', { class: 'mu-seg', role: 'group', 'aria-label': lab }, opts.map(([v, l]) => el('button', { type: 'button', class: 'mu-b' + (P[k] === v ? ' on' : ''), onclick: e => { P[k] = v; X.snd.glass(); e.currentTarget.parentElement.querySelectorAll('.mu-b').forEach(b => b.classList.toggle('on', b === e.currentTarget)); if (key === 'waves') { card.hidden = true; sel = null; } } }, l))));
    ctl.replaceChildren(el('div', { class: 'mu-row' }, rng('تفكيك الأجزاء', 'explode'), m.noFaces ? null : tg('أشعة سينية', 'xray', 'xray'), m.noFaces ? null : tg('قطع عرضي', 'cut', 'cut'), tg('الدبابيس', 'pins', 'pin')),
      el('div', { class: 'mu-row' }, ...extra, el('button', { type: 'button', class: 'mu-b', 'aria-label': 'تقريب', onclick: () => { dist = Math.max(2.4, dist * .85); } }, '＋'), el('button', { type: 'button', class: 'mu-b', 'aria-label': 'تبعيد', onclick: () => { dist = Math.min(14, dist * 1.15); } }, '－'),
        el('button', { type: 'button', class: 'mu-b', onclick: () => { yaw = m.cam.yaw; pitch = m.cam.pitch; dist = m.cam.dist; vy = vp = 0; X.snd.glass(); }, html: X.ic('history') + '<span>إعادة الكاميرا</span>' }), tourB,
        el('button', { type: 'button', class: 'mu-b', onclick: () => { const s = cv.closest('.mu-stage'); D.fullscreenElement ? D.exitFullscreen() : s.requestFullscreen && s.requestFullscreen(); } }, '⛶')));
    info.replaceChildren(el('b', { html: X.ic(MIC[key]) + '<span>' + m.title + '</span>' }), el('span', null, X.lessonName(m.L) + (m.L2 ? ' • ' + X.lessonName(m.L2).split(':')[0] : '')));
    new ResizeObserver(size).observe(cv); size(); raf = requestAnimationFrame(frame);
    try { if (sessionStorage.getItem('sci2:museTour') === '1') startTour(); } catch (e) { }
    void stage;
  }
})();
