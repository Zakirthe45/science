/* =====================================================================
   مركز الألعاب العلمية – SCIENCE GAME ARENA
   نواة الساحة: السجل، البيانات، الروابط، المشاركة، الفرق، النقاط، النتائج.
   كل لعبة في ملف مستقل js/ag/<id>.js يُحمَّل عند فتحها فقط (عزل الأخطاء).
   ===================================================================== */
(function(){
  const S = window.SCI, esc = S.esc, ar = S.ar, $ = S.$;
  const A = S.arena = { G:{}, tok:0 };
  const BASE = location.href.split('#')[0];
  const SALT = "arena7";
  const LET = ["أ","ب","ج","د"];
  const TEAMN = ["المخترعون","العلماء","المستكشفون","الباحثون","الكيميائيون","الفيزيائيون","المبتكرون","الروّاد"];
  const TEAMC = ["#3fd8ff","#ff8a1f","#b48cff","#2fe08b","#ff5a74","#ffd34d","#6aa8ff","#ff7ad9"];
  A.TEAMN = TEAMN; A.TEAMC = TEAMC; A.LET = LET;

  /* ---------------- سجل الألعاب ---------------- */
  /* t: أنواع للتصفية · solo/teams: أنماط اللعب · lv: سهل/متوسط/متقدم · q: عدد الأسئلة الافتراضي */
  A.LIST = [
    { id:"race",     n:"سباق المعرفة",        en:"Knowledge Race",   d:"سباق على مضمار حقيقي: كل إجابة صحيحة تدفع متسابقك للأمام.", t:["main","quick"], teams:true, q:12, lv:1 },
    { id:"runner",   n:"عدّاء المعرفة",        en:"Knowledge Runner", d:"اركض في الطريق واعبر بوابة الإجابة الصحيحة، واجمع النجوم وتفادَ العوائق.", t:["main","adv"], q:14, lv:2 },
    { id:"shot",     n:"الرمية الصحيحة",       en:"Perfect Shot",     d:"اسحب الكرة وارمِها في السلة التي تحمل الإجابة الصحيحة.", t:["main","quick"], q:10, lv:1 },
    { id:"shooter",  n:"صائد الإجابات",        en:"Science Shooter",  d:"أهداف متحركة تحمل الإجابات: صوّب على الصحيحة قبل أن تختفي.", t:["main","adv"], q:12, lv:2 },
    { id:"maze",     n:"متاهة العلوم",         en:"Science Maze",     d:"تحرّك في متاهة حقيقية؛ الأبواب المغلقة لا تُفتح إلا بإجابة صحيحة.", t:["main","adv"], q:8, lv:2 },
    { id:"tower",    n:"برج المعرفة",          en:"Knowledge Tower",  d:"ابنِ برجك فوق أفق المنامة: كل إجابة صحيحة كتلة جديدة.", t:["main","quick"], q:12, lv:1 },
    { id:"million",  n:"مليونير العلوم",       en:"Science Millionaire", d:"استوديو وسلّم جوائز ووسائل مساعدة: ٥٠:٥٠ والجمهور والاتصال بصديق.", t:["show","adv"], q:12, lv:3 },
    { id:"sinjeem",  n:"سين جيم",              en:"Q&A Board",        d:"لوحة فئات ونقاط للفرق: سرقة، مضاعفة، سؤال ذهبي، جولة سرعة وجولة نهائية.", t:["show","group"], teams:true, q:25, lv:2 },
    { id:"match",    n:"المطابقة الكهربائية",  en:"Matching",         d:"صِل كل مصطلح بتعريفه بسلك مضيء.", t:["drag","quick"], q:6, lv:1 },
    { id:"dragdrop", n:"السحب والإفلات",        en:"Drag & Drop",      d:"اسحب البطاقات إلى أماكنها: سمِّ أجزاء الرسم وأكمل التعريفات.", t:["drag"], q:6, lv:1 },
    { id:"sort",     n:"المصنّف العلمي",       en:"Sorting",          d:"صنّف العبارات بسرعة: علم صحيح أم مفهوم خاطئ؟ أو إلى أي درس تنتمي؟", t:["drag","quick"], q:12, lv:1 },
    { id:"sequence", n:"سيد الترتيب",          en:"Sequence Master",  d:"رتّب كلمات التعريف أو مراحل دورة الحياة بالترتيب الصحيح.", t:["drag","adv"], q:6, lv:2 },
    { id:"mistake",  n:"اكتشف الخطأ",          en:"Find the Mistake", d:"أربع عبارات، واحدة فقط خاطئة: اكتشفها وصحّحها.", t:["think"], q:10, lv:2 },
    { id:"memory",   n:"ذاكرة العلوم",         en:"Science Memory",   d:"بطاقات تنقلب: طابق المصطلح بتعريفه في ثلاثة مستويات.", t:["think","quick"], teams:true, q:8, lv:1 },
    { id:"detective",n:"المحقق العلمي",        en:"Science Detective",d:"أدلة تنكشف واحدًا تلو الآخر: كلما حللت القضية أبكر ربحت أكثر.", t:["think","adv"], teams:true, q:6, lv:2 },
    { id:"box",      n:"افتح الصندوق",         en:"Open the Box",     d:"صناديق مرقّمة: سؤال، أو مكافأة، أو مفاجأة. مناسبة للفرق.", t:["show","group"], teams:true, q:16, lv:1 },
    { id:"secret",   n:"الكلمة السرية",        en:"Secret Word",      d:"اكتشف المصطلح حرفًا حرفًا قبل أن ينفد مفاعل الطاقة.", t:["think"], teams:true, q:6, lv:2 },
    { id:"picture",  n:"تحدي الصورة",          en:"Picture Challenge",d:"صور وأشكال حقيقية من الكتاب تنكشف تدريجيًا: ما هذا؟ وإلى أي مجموعة ينتمي؟", t:["think","new"], teams:true, q:8, lv:2 },
    { id:"figure",   n:"أكمل الشكل",           en:"Complete the Figure", d:"خريطة مفاهيم وأشكال الكتاب فيها فراغات: أكملها.", t:["drag","new"], q:5, lv:2 },
    { id:"time",     n:"تحدي الزمن",           en:"Time Challenge",   d:"٦٠ ثانية: أجب عن أكبر عدد من الأسئلة؛ الخطأ يأكل من وقتك.", t:["quick"], q:40, lv:2 },
    { id:"explorer", n:"المستكشف العلمي",      en:"Science Explorer", d:"خريطة رحلة بخمس محطات تُفتح بالترتيب، ومفاتيح ومكافآت.", t:["main","new","adv"], q:15, lv:2 },
    { id:"battle",   n:"معركة الفرق",          en:"Team Battle",      d:"مسابقة صفّية على شاشة العرض: أدوار ومؤقت ونقاط وسرقة وجولة نهائية.", t:["group","show"], teams:true, teamsOnly:true, q:15, lv:2 }
  ];
  A.byId = id => A.LIST.find(g=>g.id===id);
  A.FILT = [["all","كل الألعاب"],["main","الرئيسية"],["show","العروض الكبرى"],["drag","سحب وترتيب"],["think","تفكير وتحدٍّ"],["solo","فردية"],["group","جماعية"],["quick","سريعة"],["adv","متقدمة"],["new","جديدة"],["top","الأكثر لعبًا"]];

  /* ---------------- أدوات عامة ---------------- */
  A.rnd = (a,b) => a + Math.random()*(b-a);
  A.pickOne = a => a[Math.floor(Math.random()*a.length)];
  A.today = () => { const d = new Date(); return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate(); };
  A.fmtD = n => { n = String(n); return n.length===8 ? ar(n.slice(6)+"/"+n.slice(4,6)+"/"+n.slice(0,4)) : ""; };
  A.norm = s => String(s||"").replace(/[\u064B-\u0652\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/[()«»"'،.:؛]/g,"").replace(/^ال/,"").replace(/\s+/g," ").trim();
  A.lessonName = lid => { const m = S.lessonMeta(lid); return m ? `الدرس ${m.code}${m.part?` (الجزء ${m.part===1?"الأول":"الثاني"})`:""}: ${m.title}` : lid; };
  A.scopeName = sc => { if(!sc||sc==="ALL") return "كل الدروس"; if(/^L\d\d$/.test(sc)) return A.lessonName(sc); if(/^U\d+$/.test(sc)){ const u = S.unitMeta(+sc.slice(1)); return u?`الفصل ${ar(u.n)}: ${u.title}`:sc; } if(/^M\d+$/.test(sc)) return "دروس مختارة: "+A.lidsOf(sc).map(l=>(S.lessonMeta(l)||{}).code||l).map(ar).join("، "); return sc; };
  A.lidsOf = sc => { const all = (CUR.banks||[]).slice(); if(!sc||sc==="ALL") return all; if(/^L\d\d$/.test(sc)) return [sc]; if(/^U\d+$/.test(sc)){ const n=+sc.slice(1); return CUR.lessons.filter(l=>l.unit===n).map(l=>l.id).filter(i=>all.includes(i)); } if(/^M\d+$/.test(sc)){ const s = sc.slice(1), o=[]; for(let i=0;i+1<s.length;i+=2) o.push("L"+s.substr(i,2)); return o.filter(i=>all.includes(i)); } return []; };
  A.css = (id, txt) => { if(document.getElementById("agcss-"+id)) return; const t = document.createElement("style"); t.id = "agcss-"+id; t.textContent = txt; document.head.appendChild(t); };
  A.html = (el, h) => { el.innerHTML = h; return el; };
  A.sleep = ms => new Promise(r=>setTimeout(r,ms));
  A.copy = async (txt, btn) => {
    let ok = false;
    try{ await navigator.clipboard.writeText(txt); ok = true; }catch(e){
      try{ const t = document.createElement("textarea"); t.value = txt; t.setAttribute("readonly",""); t.style.cssText="position:fixed;opacity:0;top:0"; document.body.appendChild(t); t.select(); ok = document.execCommand("copy"); t.remove(); }catch(e2){} }
    if(ok){ S.toast("نُسخ الرابط"); if(btn){ const o = btn.textContent; btn.textContent = "✓ نُسخ"; setTimeout(()=>btn.textContent=o, 1600); } }
    else S.dialog(`<h3>انسخ الرابط</h3><p class="mute">لم يسمح المتصفح بالنسخ التلقائي. حدّد النص وانسخه:</p><textarea class="field" rows="4" readonly>${esc(txt)}</textarea>`, {label:"نسخ الرابط"});
    return ok;
  };

  /* ---------------- التخزين المحلي للساحة ---------------- */
  const st = { get:(k,d)=>S.store.get("arena:"+k,d), set:(k,v)=>S.store.set("arena:"+k,v), del:k=>S.store.del("arena:"+k) };
  A.st = st;

  /* ---------------- البيانات: بنك أسئلة مركزي موحّد ---------------- */
  A.cache = {};
  A.data = async (sc) => {
    const lids = A.lidsOf(sc); if(!lids.length) throw new Error("لا توجد أسئلة لهذا النطاق.");
    const key = lids.join(","); if(A.cache[key]) return A.cache[key];
    await Promise.all(lids.map(id => S.loadBank(id).catch(()=>null)));
    await Promise.all(lids.map(id => S.load("data/"+id+".js").catch(()=>null)));
    try{ await S.load("data/arena-pics.js"); }catch(e){}
    const hid = st.get("hidden", {}), D = { lids, mcq:[], tf:[], terms:[], ce:[], mis:[], con:[], pics:[], figs:[], hw:{} };
    lids.forEach(lid => { const B = S.banks[lid]; const L = S.lessons[lid] || {}; const sm = L.summary || {};
      if(B){ (B.q||[]).forEach(q => { const id = lid+":"+q.id; if(hid[id]) return; D.mcq.push({ id, lid, q:q.q, o:q.o.map(o=>o.t), w:q.o.map(o=>o.w||""), a:q.a, x:q.x||"", hint:q.hint||"", lv:q.lv||1, lvl:q.lvl||"know", g:q.g }); });
        (B.tf||[]).forEach(t => { const id = lid+":"+t.id; if(hid[id]) return; D.tf.push({ id, lid, t:t.t, ok:!!t.ok, why:t.why||"" }); });
        D.hw[lid] = B.hw || {}; }
      (L.terms||[]).forEach(t => t.k && t.d && D.terms.push({ lid, k:t.k, d:t.d }));
      (sm.causeEffect||[]).forEach(c => D.ce.push({ lid, c:c.c, e:c.e }));
      (sm.mistakes||[]).forEach(m => D.mis.push({ lid, w:m.w, r:m.r }));
      (sm.concepts||[]).forEach(c => D.con.push({ lid, h:c.h, t:c.t }));
      const P = S.arenaPics || {}; ((P.pics||{})[lid]||[]).forEach(p => D.pics.push(Object.assign({ lid }, p))); ((P.figs||{})[lid]||[]).forEach(f => D.figs.push(Object.assign({ lid }, f)));
    });
    /* أسئلة المعلم الخاصة (على هذا الجهاز فقط) */
    st.get("custom", []).forEach((q,i) => { if(!q.lid || lids.includes(q.lid)) D.mcq.push({ id:"C:"+i, lid:q.lid||lids[0], q:q.q, o:q.o, w:["","","",""], a:q.a, x:q.x||"", hint:"", lv:q.lv||2, lvl:"apply", g:"", custom:1 }); });
    return (A.cache[key] = D);
  };
  /* خلط خيارات سؤال مع الإبقاء على الإجابة الصحيحة */
  A.shufQ = q => { const idx = S.shuffle([0,1,2,3].slice(0,q.o.length)); return Object.assign({}, q, { o:idx.map(i=>q.o[i]), w:idx.map(i=>q.w[i]), a:idx.indexOf(q.a), _src:q }); };
  /* جولة أسئلة: بلا تكرار داخل الجولة، بمزج مستويات حسب الصعوبة */
  A.round = (D, n, d=2) => {
    const by = l => S.shuffle(D.mcq.filter(q=>q.lv===l));
    const mix = { 1:[.7,.3,0], 2:[.4,.4,.2], 3:[.15,.45,.4], 4:[0,.3,.7] }[d] || [.4,.4,.2];
    const pools = [by(1), by(2), by(3)], out = [];
    const want = mix.map(f=>Math.round(f*n));
    for(let l=0;l<3;l++) out.push(...pools[l].splice(0, want[l]));
    const rest = S.shuffle([].concat(...pools)); while(out.length<n && rest.length) out.push(rest.shift());
    const r = S.shuffle(out).slice(0,n).map(A.shufQ);
    /* ترتيب متدرج من الأسهل للأصعب في الألعاب التي تطلب ذلك */
    return r;
  };
  A.graded = qs => qs.slice().sort((a,b)=>a.lv-b.lv);
  /* أسئلة مولّدة من المصطلحات: تعريف ← مصطلح */
  A.termQs = (D, n) => { const T = S.shuffle(D.terms); return T.slice(0, n).map(t => { const others = S.shuffle(D.terms.filter(x=>A.norm(x.k)!==A.norm(t.k))).slice(0,3).map(x=>x.k); if(others.length<3) return null; const o = S.shuffle([t.k].concat(others)); return { id:"T:"+t.lid+":"+t.k, lid:t.lid, q:t.d, o, w:o.map(x=>x===t.k?"":"هذا مصطلح آخر من الدرس."), a:o.indexOf(t.k), x:t.k+": "+t.d, lv:1, lvl:"know" }; }).filter(Boolean); };

  /* ---------------- الروابط المستقلة ---------------- */
  /* الشكل: #arena-g-<game>-<scope>[-n12][-d2][-a3][-s20261220][-e20261231][-r0][-h1][-k1][-v0][-z<بصمة>] */
  A.OPTK = { n:"عدد الأسئلة", d:"الصعوبة", a:"المحاولات", s:"يبدأ", e:"ينتهي", r:"إعادة اللعب", h:"واجب", k:"تسجيل الاسم", v:"عرض الإجابات" };
  A.mkHash = (game, sc, o={}) => {
    const p = ["arena","g",game,sc||"ALL"];
    ["n","d","a","s","e","r","h","k","v"].forEach(k => { if(o[k]!==undefined && o[k]!==null && o[k]!=="") p.push(k+o[k]); });
    const restricted = ["a","s","e","h","k","v"].some(k=>o[k]!==undefined&&o[k]!==""&&o[k]!==null) || o.r===0;
    if(restricted) p.push("z"+S.sig(SALT+"|"+p.join("|")));
    return p.join("-");
  };
  A.parseG = args => { /* args بعد "g" */
    const [game, sc, ...rest] = args; const o = {}; let z = "";
    rest.forEach(t => { const k = t[0], v = t.slice(1); if(k==="z") z = v; else if(A.OPTK[k]) o[k] = /^\d+$/.test(v) ? +v : v; });
    const base = ["arena","g",game,sc].concat(rest.filter(t=>t[0]!=="z"));
    const restricted = ["a","s","e","h","k","v"].some(k=>o[k]!==undefined) || o.r===0;
    const valid = !restricted || z===S.sig(SALT+"|"+base.join("|"));
    return { game, sc:sc||"ALL", o, valid, restricted, key:base.join("-") };
  };
  A.base = () => { try{ if(/^https?:$/.test(location.protocol) && !/claude|anthropic|usercontent|sandbox/i.test(location.hostname) && window.top===window) return location.origin+location.pathname; }catch(e){} return BASE; };
  A.url = h => A.base() + "#" + h;

  /* نافذة المشاركة */
  A.share = (h, title) => {
    const u = A.url(h), msg = `${title}\n${u}`;
    return S.dialog(`<h3>مشاركة الرابط</h3><p class="mute">${esc(title)}</p>
      <div class="ar-link"><input class="field" readonly value="${esc(u)}" aria-label="الرابط"><button class="btn pri cp">نسخ</button></div>
      <div class="ar-shr">
        <a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">واتساب</a>
        <a class="btn" target="_blank" rel="noopener" href="https://teams.microsoft.com/share?href=${encodeURIComponent(u)}&msgText=${encodeURIComponent(title)}">Microsoft Teams</a>
        <a class="btn" href="mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(msg)}">البريد</a>
        <a class="btn" href="#${esc(h)}">معاينة</a>
      </div>
      <div class="ar-qr"><div class="qrb" aria-label="رمز QR للرابط"></div><p class="mute">يمسح الطالب الرمز بكاميرا هاتفه فتُفتح اللعبة مباشرة.</p></div>
      <p class="mute ar-note">ليفتح الطلاب الروابط يجب أن تكون صفحة المنصة مشاركة معهم من زر «مشاركة» في Claude. النتائج تُحفظ على جهاز كل طالب، وتصلك برمز النتيجة.</p>`,
      { label:"مشاركة", mount:(el)=>{ el.querySelector(".cp").onclick = e => A.copy(u, e.currentTarget); el.querySelector("input").onclick = e => e.target.select();
        const qb = el.querySelector(".qrb"); const draw = () => { try{ const q = qrcode(0,"L"); q.addData(u); q.make(); qb.innerHTML = q.createSvgTag({cellSize:3,margin:2,scalable:true}); }catch(e){ qb.textContent = ""; } };
        if(window.qrcode) draw(); else S.load("lib/qrcode.js").then(draw).catch(()=>{}); } });
  };

  /* ---------------- الهوية والإنجازات ---------------- */
  A.BADGES = { small:"العالم الصغير", genius:"عبقري العلوم", explorer:"المستكشف المتميز", fast:"أسرع متسابق", champ:"بطل التحدي", concept:"خبير المفاهيم", star:"نجم المعرفة" };
  A.BDESC = { small:"أنهِ أول لعبة في الساحة", genius:"احصل على الدرجة الكاملة في لعبة من ١٠ أسئلة أو أكثر", explorer:"أكمل محطات المستكشف العلمي الخمس", fast:"أجب ٥ إجابات صحيحة متتالية بسرعة", champ:"اربح الجولة النهائية أو المليون", concept:"أتقن ٥٠ مصطلحًا في ألعاب المصطلحات", star:"اجمع ٥٠٠٠ نقطة في الساحة" };
  A.me = () => { const m = st.get("me", {}); m.pts = m.pts||0; m.games = m.games||0; m.b = m.b||{}; m.terms = m.terms||0; m.plays = m.plays||{}; return m; };
  A.badge = (k, m) => { const own = !m; m = m || A.me(); if(!m.b[k]){ m.b[k] = A.today(); if(own) st.set("me", m); S.toast("وسام جديد: "+A.BADGES[k]); S.sound.win(); return true; } return false; };


  /* ---------------- مولّد أسئلة متنوعة من محتوى الدرس ---------------- */
  A.figHTML = q => `<div class="ar-fig"><img src="${esc(q.img)}" alt="${esc(q.alt||"صورة السؤال")}" loading="lazy">${q.pt?`<i class="ar-pt" style="left:${q.pt[0]}%;top:${q.pt[1]}%"></i>`:""}</div>`;
  const GROUPS = ["الإسفنجيات","اللاسعات","الديدان المفلطحة","الديدان الأسطوانية","الديدان الحلقية","الرخويات","الحشرات","العنكبيات","القشريات","عديدة الأرجل","شوكيات الجلد","الأسماك","البرمائيات","الزواحف","الطيور","الثدييات"];
  const opts = (ans, pool, n=3) => { const others = S.shuffle(Array.from(new Set(pool.filter(v=>v && A.norm(v)!==A.norm(ans))))).slice(0,n); const o = S.shuffle([ans].concat(others)); return { o, a:o.indexOf(ans), w:o.map(()=>"") }; };
  A.mk = {
    term:(D,t) => Object.assign({ type:"المفاهيم", q:`ما المصطلح العلمي الدال على: ${t.d}`, ans:t.k, x:`${t.k}: ${t.d}`, lv:1, lid:t.lid }, opts(t.k, D.terms.map(x=>x.k))),
    complete:(D,t) => Object.assign({ type:"أكمل", q:`أكمل الفراغ: ـــــــ هو ${t.d}`, ans:t.k, x:`${t.k}: ${t.d}`, lv:2, lid:t.lid }, opts(t.k, D.terms.map(x=>x.k))),
    why:(D,c) => Object.assign({ type:"علّل", q:`علّل: ${c.e}`, ans:c.c, x:`السبب: ${c.c}، والنتيجة: ${c.e}.`, lv:2, lid:c.lid }, opts(c.c, D.ce.map(x=>x.c))),
    whatif:(D,c) => Object.assign({ type:"ماذا يحدث", q:`ماذا يحدث (أو ما النتيجة) عندما: ${c.c}؟`, ans:c.e, x:`عندما ${c.c}، فإنه ${c.e}.`, lv:2, lid:c.lid }, opts(c.e, D.ce.map(x=>x.e))),
    tf:(D,t) => ({ type:"صح أم خطأ", q:`صح أم خطأ: ${t.t}`, o:["صحيح","خطأ"], w:["",""], a:t.ok?0:1, ans:t.ok?"صحيح":"خطأ", x:t.why, lv:1, lid:t.lid }),
    mis:(D,m) => Object.assign({ type:"صحّح المفهوم", q:`أين الخطأ؟ «${m.w}». اختر التصحيح العلمي.`, ans:m.r, x:m.r, lv:3, lid:m.lid }, opts(m.r, D.mis.map(x=>x.r).concat(D.con.map(x=>x.t)))),
    pic:(D,p) => Object.assign({ type:"صورة", img:p.src, alt:"صورة كائن حي", q:"ما اسم هذا الكائن الحي؟", ans:p.n, x:`${p.n}، وينتمي إلى ${p.g}.`, lv:1, lid:p.lid }, opts(p.n, D.pics.map(x=>x.n))),
    picg:(D,p) => Object.assign({ type:"صورة", img:p.src, alt:"صورة كائن حي", q:"إلى أي مجموعة ينتمي هذا الكائن الحي؟", ans:p.g, x:`${p.n} من ${p.g}.`, lv:2, lid:p.lid }, opts(p.g, D.pics.map(x=>x.g).concat(GROUPS))),
    fig:(D,f,k) => { const pt = f.pts[k]; if(!pt || f.noq || /^[\d١-٩]/.test(pt[2])) return null; return Object.assign({ type:"رسم", img:f.q||f.src, pt, alt:"رسم من الكتاب", q:`ما اسم الجزء الذي تشير إليه العلامة في ${f.sub||"الرسم"}؟`, ans:pt[2], x:`الجزء المشار إليه: ${pt[2]}.`, lv:2, lid:f.lid }, opts(pt[2], f.pts.map(x=>x[2]).concat(D.figs.flatMap(g=>g.pts.map(x=>x[2])).filter(v=>!/^[\d١-٩(]/.test(v))))); },
    mcq:(D,q) => Object.assign({ type:"اختيار من متعدد", ans:q.o[q.a] }, A.shufQ(q))
  };
  /* كل أنواع الأسئلة المفتوحة/الاختيارية مصنفة */
  A.pools = D => { const ok = q => q && q.o && q.o.length>=2 && q.a>=0;
    const ce = S.shuffle(D.ce), half = Math.ceil(ce.length/2);
    const P = {
      concept: S.shuffle(D.terms).map(t=>A.mk.term(D,t)).filter(ok),
      complete: S.shuffle(D.terms).map(t=>A.mk.complete(D,t)).filter(ok),
      why: ce.slice(0,half).map(c=>A.mk.why(D,c)).filter(ok),
      whatif: ce.slice(half).concat(ce.slice(0,half)).map(c=>A.mk.whatif(D,c)).filter(ok),
      tf: S.shuffle(D.tf).map(t=>A.mk.tf(D,t)),
      mis: S.shuffle(D.mis).map(m=>A.mk.mis(D,m)).filter(ok),
      pic: S.shuffle(D.pics).flatMap(p=>[A.mk.pic(D,p), A.mk.picg(D,p)]).filter(ok).concat(S.shuffle(D.figs).flatMap(f=>f.pts.map((_,k)=>A.mk.fig(D,f,k)))).filter(ok),
      hard: A.graded(D.mcq.filter(q=>q.lv>=3)).map(q=>A.mk.mcq(D,q)),
      easy: S.shuffle(D.mcq.filter(q=>q.lv<=2)).map(q=>A.mk.mcq(D,q))
    };
    P.pic = S.shuffle(P.pic); return P; };

  /* ---------------- مكوّنات اللعب المشتركة ---------------- */
  /* بطاقة سؤال قابلة للاستخدام داخل أي لعبة: تغذية راجعة لكل خيار + شرح */
  A.qcard = (el, q, o={}) => new Promise(res => {
    const t0 = performance.now(); let done = false, tm = null, left = o.time||0;
    el.innerHTML = `<div class="aq ${o.cls||""}">${o.top||""}${q.img?A.figHTML(q):""}<p class="aq-q">${esc(q.q)}</p>${o.time?`<div class="aq-t"><i></i></div>`:""}<div class="aq-o">${q.o.map((t,i)=>`<button class="aq-b" data-i="${i}"><span>${LET[i]}</span><b>${esc(t)}</b></button>`).join("")}</div><div class="aq-f" aria-live="polite"></div></div>`;
    const bar = el.querySelector(".aq-t i"), fb = el.querySelector(".aq-f");
    const fin = (i) => { if(done) return; done = true; clearInterval(tm); const ok = i===q.a, ms = performance.now()-t0;
      const mark = () => el.querySelectorAll(".aq-b").forEach(b => { b.disabled = true; const k=+b.dataset.i; if(k===q.a) b.classList.add("ok"); else if(k===i) b.classList.add("no"); });
      if(o.hold && !ok){ el.querySelectorAll(".aq-b").forEach(b => { b.disabled = true; if(+b.dataset.i===i) b.classList.add("no"); }); S.sound.bad(); fb.className = "aq-f bad"; fb.innerHTML = `<b>${i<0?"انتهى الوقت":"ليست هذه"}</b><p>لم تُكشف الإجابة الصحيحة بعد.</p>`;
        return res({ ok, i, ms, q, reveal(){ mark(); fb.innerHTML = `<b>الإجابة الصحيحة: ${esc(q.o[q.a])}</b>${i>=0&&q.w&&q.w[i]?`<p>${esc(q.o[i])}: ${esc(q.w[i])}</p>`:""}${q.x?`<p>${esc(q.x)}</p>`:""}`; } }); }
      mark();
      if(ok){ S.sound.ok(); fb.className = "aq-f good"; fb.innerHTML = `<b>إجابة صحيحة</b>${q.x?`<p>${esc(q.x)}</p>`:""}`; }
      else { S.sound.bad(); fb.className = "aq-f bad"; fb.innerHTML = `<b>${i<0?"انتهى الوقت":"ليست هذه"}</b>${i>=0&&q.w&&q.w[i]?`<p>${esc(q.w[i])}</p>`:""}<p class="x2">الصحيحة: <b>${esc(q.o[q.a])}</b>${q.x?`. ${esc(q.x)}`:""}</p>`; }
      const r = { ok, i, ms, q };
      if(o.noWait) return res(r);
      const nx = document.createElement("button"); nx.className = "btn pri aq-n"; nx.textContent = o.nextLabel||"متابعة"; fb.appendChild(nx); nx.focus({preventScroll:true});
      nx.onclick = () => res(r); if(o.auto && ok) setTimeout(()=>{ if(nx.isConnected) res(r); }, o.auto);
    };
    el.querySelectorAll(".aq-b").forEach(b => b.onclick = () => fin(+b.dataset.i));
    if(o.time){ const T = o.time; tm = setInterval(()=>{ left -= .1; if(bar) bar.style.width = Math.max(0,100*left/T)+"%"; if(left<=3 && Math.abs(left-Math.round(left))<.05) S.sound.tick(); if(left<=0) fin(-1); }, 100); }
    if(o.mount) o.mount(el, fin);
  });
  /* سؤال في نافذة فوق اللعبة */
  A.ask = (host, q, o={}) => new Promise(async res => {
    const ov = document.createElement("div"); ov.className = "ar-ov "+(o.cls||""); ov.innerHTML = `<div class="ar-ovb">${o.title?`<h4>${esc(o.title)}</h4>`:""}<div class="ar-ovq"></div></div>`; host.appendChild(ov);
    const r = await A.qcard(ov.querySelector(".ar-ovq"), q, o); ov.classList.add("out"); setTimeout(()=>ov.remove(), 220); res(r);
  });
  /* زخات احتفال */
  A.confetti = (host, n=90) => { const c = document.createElement("canvas"); c.className = "ar-conf"; host.appendChild(c); const w = c.width = host.clientWidth||600, h = c.height = host.clientHeight||400, x = c.getContext("2d");
    const P = Array.from({length:n},()=>({x:w/2+A.rnd(-60,60),y:h*.35,vx:A.rnd(-7,7),vy:A.rnd(-11,-3),r:A.rnd(3,7),c:A.pickOne(TEAMC),a:A.rnd(0,6)}));
    let f = 0; const step = () => { x.clearRect(0,0,w,h); P.forEach(p=>{ p.vy+=.28; p.x+=p.vx; p.y+=p.vy; p.a+=.2; x.save(); x.translate(p.x,p.y); x.rotate(p.a); x.fillStyle=p.c; x.fillRect(-p.r,-p.r/2,p.r*2,p.r); x.restore(); }); if(++f<140 && c.isConnected) requestAnimationFrame(step); else c.remove(); }; step(); };
  /* شريط معلومات اللعبة */
  A.hud = (host, ctx, o={}) => {
    const h = document.createElement("div"); h.className = "ar-hud";
    h.innerHTML = `<div class="hl"><b>${esc(ctx.meta.n)}</b><small>${esc(A.scopeName(ctx.sc))}</small></div><div class="hm">${o.lives?`<span class="hv" title="المحاولات">❤ <b class="lv">${ar(o.lives)}</b></span>`:""}<span class="hs">النقاط <b class="sc">٠</b></span><span class="hp"><b class="hpv">٠</b>/${ar(o.total||ctx.round.length)}</span>${o.timer?`<span class="ht">⏱ <b class="tm"></b></span>`:""}</div><div class="hr"><button class="ar-ic snd" aria-label="الصوت">${S.sound.on?"🔊":"🔇"}</button><button class="ar-ic fs" aria-label="ملء الشاشة">⛶</button><button class="ar-ic ex" aria-label="خروج">✕</button></div>`;
    host.prepend(h);
    h.querySelector(".snd").onclick = e => { S.sound.on = !S.sound.on; S.store.set("sound", S.sound.on); e.currentTarget.textContent = S.sound.on?"🔊":"🔇"; };
    h.querySelector(".fs").onclick = () => { const r = document.documentElement; try{ if(document.fullscreenElement) document.exitFullscreen(); else r.requestFullscreen && r.requestFullscreen(); }catch(e){} };
    h.querySelector(".ex").onclick = () => ctx.exit();
    return { el:h, score(v){ h.querySelector(".sc").textContent = ar(v); }, prog(v){ h.querySelector(".hpv").textContent = ar(v); }, lives(v){ const l=h.querySelector(".lv"); if(l) l.textContent = ar(v); }, time(v){ const t=h.querySelector(".tm"); if(t) t.textContent = ar(v); } };
  };
  /* النقاط: ١٠٠ للإجابة + مكافأة سرعة حتى ٥٠ + سلسلة */
  A.scorer = () => { const s = { pts:0, ok:0, bad:0, streak:0, best:0, fast:0, mf:0, log:[] };
    s.add = (q, ok, ms, i, limit=20000) => { if(ok){ s.ok++; s.streak++; s.best = Math.max(s.best, s.streak); const sp = Math.max(0, Math.round(50*(1-ms/limit))); s.pts += 100 + sp + Math.min(5,s.streak-1)*10; if(ms<5000){ s.fast++; s.mf = Math.max(s.mf, s.fast); } else s.fast = 0; } else { s.bad++; s.streak = 0; s.fast = 0; } s.log.push({ q, ok, i }); return s; };
    s.bonus = n => { s.pts += n; }; return s; };
  /* نوافذ حالة داخل اللعبة */
  A.banner = (host, html, ms=1200) => { const b = document.createElement("div"); b.className = "ar-ban"; b.innerHTML = html; host.appendChild(b); setTimeout(()=>b.classList.add("out"), ms); setTimeout(()=>b.remove(), ms+400); };

  /* ---------------- أدوات اللوحات الرسومية والتحكم ---------------- */
  A.cv = el => { const c = document.createElement("canvas"); c.className = "ar-cv"; el.appendChild(c); const x = c.getContext("2d"); const o = { c, x, w:0, h:0 };
    const fit = () => { const r = el.getBoundingClientRect(); const d = Math.min(2, window.devicePixelRatio||1); o.w = Math.max(10,r.width); o.h = Math.max(10,r.height); c.width = Math.round(o.w*d); c.height = Math.round(o.h*d); c.style.width = o.w+"px"; c.style.height = o.h+"px"; x.setTransform(d,0,0,d,0,0); o.onfit && o.onfit(); };
    fit(); let ro = null; try{ ro = new ResizeObserver(fit); ro.observe(el); }catch(e){ window.addEventListener("resize", fit); } o.stop = () => ro && ro.disconnect(); return o; };
  A.loop = (ctx, fn) => { let last = performance.now(); const f = t => { if(!ctx.alive()) return; const dt = Math.min(.05, (t-last)/1000); last = t; try{ fn(dt, t); }catch(e){ console.error(e); return; } requestAnimationFrame(f); }; requestAnimationFrame(f); };
  A.keys = (ctx, fn) => { const h = e => { if(!ctx.alive()){ document.removeEventListener("keydown", h); return; } if(e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if(/^(ArrowUp|ArrowDown|ArrowLeft|ArrowRight| )$/.test(e.key) && !(e.key===" " && e.target && e.target.closest && e.target.closest("button,a"))) e.preventDefault(); fn(e); }; document.addEventListener("keydown", h); };
  A.swipe = (el, fn) => { let sx = 0, sy = 0, t0 = 0; el.addEventListener("pointerdown", e => { sx = e.clientX; sy = e.clientY; t0 = Date.now(); }); el.addEventListener("pointerup", e => { const dx = e.clientX-sx, dy = e.clientY-sy; if(Date.now()-t0 > 600) return; if(Math.max(Math.abs(dx),Math.abs(dy)) < 28) return fn("tap", e); fn(Math.abs(dx)>Math.abs(dy) ? (dx>0?"right":"left") : (dy>0?"down":"up"), e); }); };
  A.lines = (x, txt, maxW) => { const w = String(txt).split(/\s+/), out = []; let cur = ""; w.forEach(t => { const tt = cur ? cur+" "+t : t; if(x.measureText(tt).width > maxW && cur){ out.push(cur); cur = t; } else cur = tt; }); if(cur) out.push(cur); return out; };
  A.rr = (x, X, Y, W, H, r) => { x.beginPath(); x.moveTo(X+r,Y); x.arcTo(X+W,Y,X+W,Y+H,r); x.arcTo(X+W,Y+H,X,Y+H,r); x.arcTo(X,Y+H,X,Y,r); x.arcTo(X,Y,X+W,Y,r); x.closePath(); };
  /* لوحة خيارات نصية مرتبطة بأهداف/بوابات اللعبة */
  A.optPanel = (el, q, cols, letters) => { el.innerHTML = `<p class="op-q">${esc(q.q)}</p><div class="op-o">${q.o.map((t,i)=>`<div class="op-i" style="--k:${cols[i%cols.length]}"><span>${(letters||LET)[i]}</span>${esc(t)}</div>`).join("")}</div>`; };
  A.explain = (host, q, i, o={}) => new Promise(res => { const ok = i===q.a; const ov = document.createElement("div"); ov.className = "ar-ov"; ov.innerHTML = `<div class="ar-ovb"><div class="aq-f ${ok?"good":"bad"}"><b>${ok?"إجابة صحيحة":i<0?"انتهى الوقت":"ليست هذه"}</b><p class="aq-qq">${esc(q.q)}</p>${!ok&&i>=0&&q.w&&q.w[i]?`<p>${esc(q.o[i])}: ${esc(q.w[i])}</p>`:""}<p class="x2">الصحيحة: <b>${esc(q.o[q.a])}</b>${q.x?`. ${esc(q.x)}`:""}</p><button class="btn pri aq-n">${esc(o.next||"متابعة")}</button></div></div>`; host.appendChild(ov); const b = ov.querySelector(".aq-n"); b.focus({preventScroll:true}); b.onclick = () => { ov.remove(); res(); }; });

  /* ---------------- نظام الفرق المركزي ---------------- */
  A.teamSetup = (host, ctx, o={}) => new Promise(res => {
    const sv = st.get("teams", null); let n = sv?sv.names.length:(o.def||4);
    const draw = () => {
      const names = (sv&&sv.names.length===n) ? sv.names : TEAMN.slice(0,n);
      host.innerHTML = `<div class="ar-setup glass"><h3>إعداد الفرق</h3><p class="mute">تُدار المسابقة من شاشة العرض في الصف؛ المعلم يضغط الإجابة التي تقولها الفرقة أو يحكم على إجابتها.</p>
      <div class="ar-row"><span>عدد الفرق</span>${[2,3,4,5,6].map(k=>`<button class="chip ${k===n?"on":""}" data-n="${k}">${ar(k)}</button>`).join("")}<label class="chip">مخصص <input type="number" min="2" max="8" value="${n}" class="cn"></label></div>
      <div class="ar-tnames">${names.map((t,i)=>`<label style="--c:${TEAMC[i%8]}"><i></i><input class="field tn" maxlength="18" value="${esc(t)}"></label>`).join("")}</div>
      <div class="ar-row"><label>الفرقة التي تبدأ <select class="field fst"><option value="r">بالقرعة</option>${names.map((t,i)=>`<option value="${i}">${esc(t)}</option>`).join("")}</select></label>
      <label>زمن الدور <select class="field tt">${[0,15,20,30,45,60].map(v=>`<option value="${v}" ${v===(o.time||30)?"selected":""}>${v?ar(v)+" ث":"بلا مؤقت"}</option>`).join("")}</select></label>
      ${o.steal!==false?`<label class="ck"><input type="checkbox" class="stl" checked> السماح بالسرقة</label>`:""}</div>
      <div class="acts"><button class="btn pri go">ابدأ المسابقة</button></div></div>`;
      host.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>{ n=+b.dataset.n; draw(); });
      host.querySelector(".cn").onchange = e => { n = Math.max(2,Math.min(8,+e.target.value||2)); draw(); };
      host.querySelector(".go").onclick = () => {
        const nm = Array.from(host.querySelectorAll(".tn")).map((x,i)=>x.value.trim()||TEAMN[i]||("فرقة "+ar(i+1)));
        st.set("teams", { names:nm });
        const T = nm.map((x,i)=>({ n:x, c:TEAMC[i%8], s:0, ok:0 }));
        const f = host.querySelector(".fst").value; const first = f==="r" ? Math.floor(Math.random()*T.length) : +f;
        res({ T, cur:first, time:+host.querySelector(".tt").value, steal:!!(host.querySelector(".stl")||{}).checked });
      };
    }; draw();
  });
  A.teamBoard = (el, TM, o={}) => {
    const draw = () => { el.innerHTML = `<div class="ar-tb">${TM.T.map((t,i)=>`<div class="tbi ${i===TM.cur?"cur":""}" style="--c:${t.c}"><b>${esc(t.n)}</b><span class="ts">${ar(t.s)}</span>${o.adj!==false?`<span class="tadj"><button data-a="${i}" data-d="-50" aria-label="خصم">−</button><button data-a="${i}" data-d="50" aria-label="إضافة">+</button></span>`:""}</div>`).join("")}</div>`;
      el.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{ TM.T[+b.dataset.a].s += +b.dataset.d; S.sound.pop(); draw(); }); };
    TM.draw = draw; draw(); return draw;
  };
  A.teamWin = (host, TM, ctx) => {
    const R = TM.T.slice().sort((a,b)=>b.s-a.s); const top = R[0];
    host.innerHTML = `<div class="ar-win"><div class="crown">🏆</div><h2>الفائز: <span style="color:${top.c}">${esc(top.n)}</span></h2><ol class="ar-rank">${R.map((t,i)=>`<li style="--c:${t.c}"><span>${ar(i+1)}</span><b>${esc(t.n)}</b><em>${ar(t.s)} نقطة</em></li>`).join("")}</ol><div class="acts"><button class="btn pri again">مسابقة جديدة</button><a class="btn" href="#arena">ساحة الألعاب</a></div></div>`;
    A.confetti(host, 160); S.sound.win();
    host.querySelector(".again").onclick = () => ctx.restart();
    const res = st.get("res", []); res.unshift({ g:ctx.meta.id, sc:ctx.sc, team:1, win:top.n, pts:top.s, at:Date.now() }); st.set("res", res.slice(0,300));
    const m = A.me(); m.games++; m.plays[ctx.meta.id] = (m.plays[ctx.meta.id]||0)+1; st.set("me", m);
  };

  /* ---------------- شاشة النهاية الموحّدة ---------------- */
  A.end = (ctx, R) => {
    const host = ctx.stage, total = R.total!=null ? R.total : (R.ok+R.bad), pct = total ? R.ok/total : 0;
    const stars = pct>=.9?3:pct>=.7?2:pct>=.4?1:0;
    const m = A.me(); m.pts += R.pts; m.games++; m.plays[ctx.meta.id] = (m.plays[ctx.meta.id]||0)+1; if(R.terms) m.terms += R.terms;
    const nb = [];
    if(A.badge("small", m)) nb.push("small");
    if(total>=10 && R.ok===total && A.badge("genius", m)) nb.push("genius");
    if(R.fast>=5 && A.badge("fast", m)) nb.push("fast");
    if(R.champ && A.badge("champ", m)) nb.push("champ");
    if(R.explorer && A.badge("explorer", m)) nb.push("explorer");
    if(m.terms>=50 && A.badge("concept", m)) nb.push("concept");
    if(m.pts>=5000 && A.badge("star", m)) nb.push("star");
    st.set("me", m);
    const who = ctx.player;
    const rec = { g:ctx.meta.id, sc:ctx.sc, ok:R.ok, bad:R.bad, total, pts:R.pts, stage:R.stage||"", at:Date.now(), name:who?who.name:"", sec:who?who.sec:"", num:who?who.num:"", hw:ctx.o.h||0 };
    const res = st.get("res", []); res.unshift(rec); st.set("res", res.slice(0,300));
    if(ctx.o.a){ const ak = "att:"+ctx.key; st.set(ak, (st.get(ak,0))+1); }
    /* إظهار الإجابات: فورًا أو بعد تاريخ الانتهاء */
    const showAns = ctx.o.v===0 ? (ctx.o.e && A.today()>ctx.o.e) : true;
    const wrong = (R.log||[]).filter(l=>!l.ok && l.q && l.q.o);
    const canReplay = ctx.o.r!==0 && !(ctx.o.a && st.get("att:"+ctx.key,0)>=ctx.o.a);
    const one = ctx.lids.length===1 ? ctx.lids[0] : "";
    host.innerHTML = `<div class="ar-end"><div class="ar-endc glass">
      <div class="stars">${[0,1,2].map(i=>`<i class="${i<stars?"on":""}">★</i>`).join("")}</div>
      <h2>${esc(R.title || (pct>=.7?"أداء رائع!":pct>=.4?"أحسنت، واصل التدريب":"لا بأس، حاول مرة أخرى"))}</h2>
      ${who?`<p class="who">${esc(who.name)} · ${esc(who.sec)} · رقم ${ar(who.num)}</p>`:""}
      <p class="mute">${esc(ctx.meta.n)} · ${esc(A.scopeName(ctx.sc))}</p>
      <div class="ar-stats"><div><b>${ar(R.pts)}</b><small>نقطة</small></div><div class="g"><b>${ar(R.ok)}</b><small>صحيحة</small></div><div class="r"><b>${ar(R.bad)}</b><small>خاطئة</small></div>${R.stage?`<div><b>${esc(R.stage)}</b><small>المرحلة</small></div>`:""}</div>
      ${nb.length?`<div class="ar-nb">${nb.map(k=>`<span class="bdg">🏅 ${A.BADGES[k]}</span>`).join("")}</div>`:""}
      <div class="acts">${canReplay?`<button class="btn pri again">العب مرة أخرى</button>`:`<span class="tag">انتهت المحاولات المسموحة</span>`}<button class="btn shr">مشاركة اللعبة</button>${one && who?`<button class="btn warm code">رمز النتيجة للمعلم</button>`:""}<a class="btn ghost" href="#arena">ساحة الألعاب</a></div>
      </div>
      ${wrong.length?`<div class="ar-rev glass"><h3>راجع أخطاءك</h3>${showAns?wrong.map(l=>`<div class="rv"><p class="q">${esc(l.q.q)}</p>${l.i>=0?`<p class="y">إجابتك: ${esc(l.q.o[l.i])}${l.q.w&&l.q.w[l.i]?` — ${esc(l.q.w[l.i])}`:""}</p>`:`<p class="y">لم تُجب</p>`}<p class="c">الصحيحة: <b>${esc(l.q.o[l.q.a])}</b>${l.q.x?` — ${esc(l.q.x)}`:""}</p></div>`).join(""):`<p class="mute">ستظهر الإجابات الصحيحة وشرحها بعد ${A.fmtD(ctx.o.e)||"موعد يحدده المعلم"}.</p>`}</div>`:""}
    </div>`;
    if(stars>=2) A.confetti(host); if(stars===3) S.sound.win();
    host.querySelector(".again")?.addEventListener("click", ()=>ctx.restart());
    host.querySelector(".shr").onclick = () => A.share(ctx.hash, `${ctx.meta.n} – ${A.scopeName(ctx.sc)}`);
    host.querySelector(".code")?.addEventListener("click", async () => {
      const p = ["SCI7", one, "A-"+ctx.meta.id.slice(0,6)+(ctx.o.h?ctx.o.h:""), S.en(who.sec).replace("ع","-"), who.num, R.ok, total, S.en(new Date().toLocaleDateString("en-GB"))]; const code = p.join("|")+"|"+S.sig(p.join("|"));
      if(!window.qrcode) try{ await S.load("lib/qrcode.js"); }catch(e){}
      let svg = ""; try{ const q = qrcode(0,"M"); q.addData(code); q.make(); svg = q.createSvgTag({cellSize:5,margin:2,scalable:true}); }catch(e){}
      S.dialog(`<h3>رمز النتيجة</h3><p class="mute">اعرض الرمز على معلمك أو أرسل صورته؛ يقرؤه المعلم في «سجل الصف ← استلام النتائج».</p><div class="ar-qr big">${svg}</div><input class="field" readonly value="${esc(code)}"><div class="acts"><button class="btn cp">نسخ الرمز النصي</button></div>`, { label:"رمز النتيجة", mount:el=>{ el.querySelector(".cp").onclick = e => A.copy(code, e.currentTarget); } });
    });
  };

  /* الواجب: أسئلة الواجب المحددة في بنك الدرس أولًا، ثم أسئلة إضافية من الدرس إن لزم */
  const hwRound = (D, n, cnt) => { const lid = D.lids[0], hw = (D.hw[lid]||{})[String(n)] || {}, ids = (hw.q||[]).map(x=>lid+":"+x);
    const first = ids.map(id=>D.mcq.find(q=>q.id===id)).filter(Boolean); const rest = S.shuffle(D.mcq.filter(q=>!ids.includes(q.id)));
    return first.concat(rest).slice(0, Math.max(cnt, first.length)).map(A.shufQ); };
  /* ---------------- تشغيل لعبة ---------------- */
  const loadGame = async id => { if(!A.G[id]) await S.load("js/ag/"+id+".js"); if(!A.G[id]) throw new Error("تعذّر تحميل اللعبة"); return A.G[id]; };
  A.prefetch = id => { if(!A.G[id]) S.load("js/ag/"+id+".js").catch(()=>{}); };

  /* host: عنصر يحتوي اللعبة (الصفحة أو نافذة العرض) */
  A.launch = async (host, P, opts={}) => {
    const meta = A.byId(P.game); if(!meta) throw new Error("لعبة غير معروفة");
    const tok = ++A.tok;
    const root = document.createElement("div"); root.className = "ar-play g-"+meta.id; host.innerHTML = ""; host.appendChild(root);
    root.innerHTML = `<div class="ar-load"><div class="spin"></div><p>جارٍ تجهيز ${esc(meta.n)}…</p></div>`;
    if(!P.valid){ root.innerHTML = `<div class="ar-msg glass"><h3>الرابط غير صالح</h3><p>يبدو أن الرابط عُدّل أو نُسخ ناقصًا. اطلب من معلمك الرابط الأصلي.</p><a class="btn" href="#arena">ساحة الألعاب</a></div>`; return; }
    const o = P.o, today = A.today();
    if(st.get("off",{})[P.key]){ root.innerHTML = `<div class="ar-msg glass"><h3>هذا الرابط موقوف</h3><p>أوقف المعلم هذا الرابط على هذا الجهاز.</p><a class="btn" href="#arena">ساحة الألعاب</a></div>`; return; }
    if(o.s && today<o.s){ root.innerHTML = `<div class="ar-msg glass"><h3>لم يبدأ بعد</h3><p>تُفتح هذه اللعبة يوم ${A.fmtD(o.s)}.</p></div>`; return; }
    if(o.e && today>o.e){ root.innerHTML = `<div class="ar-msg glass"><h3>انتهى موعد اللعبة</h3><p>كان آخر موعد ${A.fmtD(o.e)}.</p><a class="btn" href="#arena">ساحة الألعاب</a></div>`; return; }
    let D, G; try{ [D, G] = await Promise.all([A.data(P.sc), loadGame(meta.id)]); }catch(e){ root.innerHTML = `<div class="ar-msg glass"><h3>تعذّر تشغيل اللعبة</h3><p>${esc(e.message)}</p><a class="btn" href="#arena">ساحة الألعاب</a></div>`; return; }
    if(tok!==A.tok) return;
    const ctx = { meta, G, D, sc:P.sc, lids:D.lids, o, key:P.key, hash:opts.hash || A.mkHash(meta.id, P.sc, o), root, mode:"solo", player:null, tok,
      alive:()=>tok===A.tok && root.isConnected,
      exit:()=>{ A.tok++; if(document.fullscreenElement) try{ document.exitFullscreen(); }catch(e){} if(opts.onExit) opts.onExit(); else S.go(D.lids.length===1?"arena-lesson-"+D.lids[0]:"arena"); },
      restart:()=>A.launch(host, P, opts),
      n:o.n || meta.q, diff:o.d || 2 };
    const att = st.get("att:"+P.key, 0);
    if(o.a && att>=o.a){ root.innerHTML = `<div class="ar-msg glass"><h3>انتهت المحاولات</h3><p>استخدمت ${ar(att)} من ${ar(o.a)} محاولات مسموحة على هذا الجهاز.</p><a class="btn" href="#arena">ساحة الألعاب</a></div>`; return; }
    /* شاشة البداية */
    const needId = !!(o.k || o.h);
    const canTeams = meta.teams && !opts.solo, onlyTeams = meta.teamsOnly;
    root.innerHTML = `<div class="ar-intro"><div class="ar-introc glass"><div class="ar-cov">${A.cover(meta.id)}</div><div class="ar-introt"><span class="kick">${esc(meta.en)}${o.h?` · واجب ${ar(o.h)}`:""}</span><h2>${esc(meta.n)}</h2><p class="lsn">${esc(A.scopeName(P.sc))}</p><p>${esc(meta.d)}</p>
      <ul class="ar-meta"><li>الأسئلة: ${ar(Math.min(ctx.n, Math.max(D.mcq.length,1)))}</li><li>الصعوبة: ${["","سهل","متوسط","متقدم","خبير"][ctx.diff]}</li>${o.a?`<li>المحاولات: ${ar(att)}/${ar(o.a)}</li>`:""}${o.e?`<li>ينتهي: ${A.fmtD(o.e)}</li>`:""}</ul>
      ${needId?`<div class="ar-id"><label>الاسم<input class="field pn" maxlength="40" autocomplete="off" placeholder="اسمك الأول والأخير"></label><label>الشعبة<select class="field ps">${CUR.school.sections.map(s=>`<option>${esc(s)}</option>`).join("")}</select></label><label>الرقم<input class="field pm" type="number" min="1" max="40" inputmode="numeric"></label></div><p class="mute small">يُحفظ اسمك على هذا الجهاز فقط ليظهر في بطاقة النتيجة.</p>`:""}
      <div class="acts">${onlyTeams?"":`<button class="btn pri solo">ابدأ اللعب</button>`}${canTeams?`<button class="btn ${onlyTeams?"pri":""} teams">لعب جماعي على شاشة الصف</button>`:""}<button class="btn ghost how">طريقة اللعب</button></div>
      </div></div></div>`;
    const me = st.get("who", null); if(me && needId){ root.querySelector(".pn").value = me.name||""; root.querySelector(".ps").value = me.sec||CUR.school.sections[0]; root.querySelector(".pm").value = me.num||""; }
    root.querySelector(".how").onclick = () => S.dialog(`<h3>طريقة اللعب: ${esc(meta.n)}</h3>${(G.how||"").split("\n").map(l=>`<p>${esc(l)}</p>`).join("")}`, { label:"طريقة اللعب" });
    const go = async mode => {
      if(needId){ const name = root.querySelector(".pn").value.trim().replace(/[|<>]/g,"").slice(0,40), sec = root.querySelector(".ps").value, num = Math.round(+root.querySelector(".pm").value);
        if(name.length<3 || !(num>=1&&num<=40)){ S.toast("اكتب اسمك ورقمك الصحيح"); return; } ctx.player = { name, sec, num }; st.set("who", ctx.player); }
      ctx.mode = mode; try{ window.scrollTo(0,0); }catch(e){} root.innerHTML = `<div class="ar-stage"></div>`; ctx.stage = root.querySelector(".ar-stage");
      if(mode==="teams"){ ctx.TM = await A.teamSetup(ctx.stage, ctx, G.teamOpts||{}); if(!ctx.alive()) return; }
      ctx.round = (o.h && D.lids.length===1) ? hwRound(D, o.h, ctx.n) : A.round(D, Math.min(ctx.n, D.mcq.length), ctx.diff);
      try{ await G.run(ctx); }catch(e){ console.error(e); ctx.stage.innerHTML = `<div class="ar-msg glass"><h3>حدث خطأ في اللعبة</h3><p>${esc(e.message)}</p><p class="mute">بقية المنصة تعمل بشكل طبيعي.</p><button class="btn" onclick="history.back()">رجوع</button></div>`; }
    };
    root.querySelector(".solo")?.addEventListener("click", ()=>go("solo"));
    root.querySelector(".teams")?.addEventListener("click", ()=>go("teams"));
  };

  /* ---------------- أغلفة الألعاب (رسومات متجهة) ---------------- */
  const g = (id, a, b) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;
  const COV = {
    race:()=>`${g("cr","#0a2a55","#071226")}<rect width="320" height="180" fill="url(#cr)"/><path d="M-10 150 Q160 60 330 150 L330 190 L-10 190Z" fill="#1d3b2a"/><path d="M-10 160 Q160 80 330 160" stroke="#f4f7ff" stroke-width="34" fill="none" opacity=".12"/>${[0,1,2].map(i=>`<path d="M-10 ${146+i*14} Q160 ${66+i*14} 330 ${146+i*14}" stroke="${["#ff5a74","#ffd34d","#3fd8ff"][i]}" stroke-width="3" fill="none" stroke-dasharray="14 10"/>`).join("")}<g transform="translate(200 98)"><rect x="-26" y="-11" width="52" height="20" rx="9" fill="#ff8a1f"/><rect x="-10" y="-20" width="22" height="12" rx="5" fill="#ffd9b0"/><circle cx="-14" cy="10" r="7" fill="#111"/><circle cx="16" cy="10" r="7" fill="#111"/></g><g transform="translate(110 118)"><rect x="-24" y="-10" width="48" height="18" rx="8" fill="#3fd8ff"/><circle cx="-13" cy="9" r="6" fill="#111"/><circle cx="14" cy="9" r="6" fill="#111"/></g><rect x="270" y="40" width="6" height="70" fill="#ccd"/><path d="M276 40h34v22h-34z" fill="#fff"/><path d="M276 40h8.5v5.5h-8.5zM293 40h8.5v5.5h-8.5zM284.5 45.5h8.5v5.5h-8.5zM301.5 45.5h8.5v5.5h-8.5zM276 51h8.5v5.5h-8.5zM293 51h8.5v5.5h-8.5z" fill="#111"/>`,
    runner:()=>`${g("cu","#2b0f4e","#0b0620")}<rect width="320" height="180" fill="url(#cu)"/><circle cx="250" cy="44" r="22" fill="#ffb347" opacity=".9"/><path d="M110 180 L150 70 L170 70 L210 180Z" fill="#1b1838"/><path d="M160 70 L160 180" stroke="#ffd34d" stroke-width="3" stroke-dasharray="10 9"/><path d="M110 180 L150 70" stroke="#3fd8ff" stroke-width="3"/><path d="M210 180 L170 70" stroke="#3fd8ff" stroke-width="3"/>${[["#2fe08b",126],["#ff5a74",160],["#b48cff",194]].map(([c,x])=>`<rect x="${x-17}" y="92" width="34" height="22" rx="5" fill="${c}" opacity=".85"/>`).join("")}<g transform="translate(160 150)"><circle cy="-30" r="8" fill="#ffd9b0"/><path d="M0 -22 L0 0 M0 -16 L-12 -6 M0 -16 L12 -24 M0 0 L-10 16 M0 0 L12 12" stroke="#3fd8ff" stroke-width="6" stroke-linecap="round"/></g><g fill="#ffd34d">${[[60,120],[262,132],[230,96]].map(([x,y])=>`<path transform="translate(${x} ${y})" d="M0-8 2.4-2.5 8-2.5 3.5 1 5.2 7 0 3.6-5.2 7-3.5 1-8-2.5-2.4-2.5Z"/>`).join("")}</g>`,
    shot:()=>`${g("cs","#3a1606","#120804")}<rect width="320" height="180" fill="url(#cs)"/><path d="M0 150 H320 V180 H0Z" fill="#7a3b12"/><path d="M0 150 H320" stroke="#c46a2a" stroke-width="2"/>${[60,130,200,270].map((x,i)=>`<rect x="${x-24}" y="40" width="48" height="32" rx="3" fill="#f2f6ff" opacity=".9"/><ellipse cx="${x}" cy="76" rx="16" ry="4" fill="none" stroke="#ff5a1f" stroke-width="3"/><path d="M${x-15} 77 L${x-9} 96 M${x+15} 77 L${x+9} 96 M${x-5} 79 L${x-3} 97 M${x+5} 79 L${x+3} 97" stroke="#fff" stroke-width="1.2" opacity=".7"/><text x="${x}" y="62" font-size="14" text-anchor="middle" fill="#123" font-weight="700">${LET[i]}</text>`).join("")}<circle cx="160" cy="128" r="17" fill="#e8742a"/><path d="M143 128 H177 M160 111 V145 M148 116 Q160 128 148 140 M172 116 Q160 128 172 140" stroke="#5a2508" stroke-width="1.6" fill="none"/><path d="M160 128 Q190 70 200 82" stroke="#ffd34d" stroke-width="2" stroke-dasharray="4 5" fill="none"/>`,
    shooter:()=>`${g("ch","#061a2c","#020810")}<rect width="320" height="180" fill="url(#ch)"/>${Array.from({length:40},(_,i)=>`<circle cx="${(i*73)%320}" cy="${(i*37)%180}" r="${i%3?0.8:1.4}" fill="#fff" opacity=".6"/>`).join("")}${[[70,60,"#2fe08b"],[170,110,"#ff5a74"],[250,56,"#ffd34d"]].map(([x,y,c])=>`<g transform="translate(${x} ${y})"><circle r="24" fill="none" stroke="${c}" stroke-width="3"/><circle r="15" fill="none" stroke="${c}" stroke-width="2" opacity=".7"/><circle r="5" fill="${c}"/></g>`).join("")}<g transform="translate(170 110)" stroke="#fff" stroke-width="2"><circle r="34" fill="none" opacity=".8"/><path d="M-44 0H-26M26 0H44M0-44V-26M0 26V44"/></g>`,
    maze:()=>`${g("cm","#0c2a1f","#04120c")}<rect width="320" height="180" fill="url(#cm)"/><g stroke="#2ee6b0" stroke-width="5" stroke-linecap="round" fill="none" opacity=".85"><path d="M40 20H280V160H40Z"/><path d="M40 60H120M160 20V80H220M260 60V120H180M80 100V160M120 100H200V140M240 160V130"/></g><rect x="196" y="74" width="14" height="22" rx="2" fill="#ffd34d"/><circle cx="203" cy="86" r="2" fill="#6a4"/><circle cx="60" cy="40" r="9" fill="#3fd8ff"/><g transform="translate(262 140) rotate(-30)"><circle r="6" fill="none" stroke="#ffd34d" stroke-width="3"/><path d="M6 0H20M15 0V5M19 0V4" stroke="#ffd34d" stroke-width="3"/></g>`,
    tower:()=>`${g("ct","#ff9a4d","#2a1640")}<rect width="320" height="180" fill="url(#ct)"/><circle cx="70" cy="60" r="20" fill="#ffd36b" opacity=".8"/><path d="M0 150 L20 120 L30 150 L50 96 L60 150 L250 150 L262 104 L276 150 L292 126 L300 150 L320 150 L320 180 L0 180Z" fill="#1b1430"/><path d="M262 104 L270 60 L278 104Z" fill="#2a1f48"/>${[0,1,2,3,4,5].map(i=>`<rect x="${132+((i%2)*6)}" y="${136-i*18}" width="${56-i*2}" height="16" rx="2" fill="${["#3fd8ff","#ff8a1f","#2fe08b","#b48cff","#ffd34d","#ff5a74"][i]}"/>`).join("")}<path d="M160 10 V24 M120 10 H220" stroke="#ffd34d" stroke-width="3"/><rect x="146" y="24" width="30" height="12" rx="2" fill="#fff" opacity=".9"/>`,
    million:()=>`<defs><radialGradient id="cmi" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="#3a2a8a"/><stop offset="1" stop-color="#05031a"/></radialGradient></defs><rect width="320" height="180" fill="url(#cmi)"/>${Array.from({length:12},(_,i)=>`<path d="M160 90 L${160+200*Math.cos(i*Math.PI/6)} ${90+200*Math.sin(i*Math.PI/6)}" stroke="#7a6bff" stroke-width="10" opacity=".12"/>`).join("")}<circle cx="160" cy="90" r="46" fill="none" stroke="#ffd34d" stroke-width="3"/><circle cx="160" cy="90" r="38" fill="#120a40" stroke="#5b4bd6" stroke-width="2"/><text x="160" y="104" text-anchor="middle" font-size="40" font-weight="800" fill="#ffd34d">؟</text>${[0,1,2,3].map(i=>`<path d="M${i%2?178:22} ${140+Math.floor(i/2)*20} h120 l8 8 -8 8 h-120 l-8 -8z" fill="#0d0a3a" stroke="#6a5cff" stroke-width="1.5"/>`).join("")}`,
    sinjeem:()=>`${g("cj","#0b1d47","#050b1f")}<rect width="320" height="180" fill="url(#cj)"/>${[0,1,2,3,4].map(c=>`<rect x="${14+c*60}" y="12" width="54" height="22" rx="4" fill="${TEAMC[c]}"/>`+[0,1,2,3].map(r=>`<rect x="${14+c*60}" y="${40+r*34}" width="54" height="28" rx="4" fill="${(c+r)%3===0?"#1a2a5a":"#13306b"}" stroke="#2a4c9a"/><text x="${41+c*60}" y="${59+r*34}" text-anchor="middle" font-size="12" font-weight="700" fill="#ffd34d">${ar((r+1)*100)}</text>`).join("")).join("")}`,
    match:()=>`${g("cma","#0f2238","#07101c")}<rect width="320" height="180" fill="url(#cma)"/>${[0,1,2].map(i=>`<rect x="20" y="${26+i*48}" width="90" height="30" rx="8" fill="#13314f" stroke="#3fd8ff"/><rect x="210" y="${26+i*48}" width="90" height="30" rx="8" fill="#2a1a3f" stroke="#ff8a1f"/>`).join("")}<path d="M110 41 C160 41 160 137 210 137" stroke="#ffd34d" stroke-width="3" fill="none"/><path d="M110 89 C160 89 160 41 210 41" stroke="#2fe08b" stroke-width="3" fill="none"/><path d="M110 137 C160 137 160 89 210 89" stroke="#3fd8ff" stroke-width="3" fill="none" stroke-dasharray="5 5"/>`,
    dragdrop:()=>`${g("cd","#13283b","#081018")}<rect width="320" height="180" fill="url(#cd)"/><ellipse cx="200" cy="96" rx="70" ry="34" fill="#2a6b8a"/><path d="M130 96 L100 70 L100 122Z" fill="#2a6b8a"/><circle cx="246" cy="90" r="5" fill="#fff"/><path d="M220 80 Q230 96 220 112" stroke="#123" stroke-width="3" fill="none"/>${[[246,90,262,40],[222,96,236,150],[180,80,150,30]].map(([x,y,a,b])=>`<path d="M${x} ${y} L${a} ${b}" stroke="#ffd34d" stroke-width="1.5"/><rect x="${a-30}" y="${b-11}" width="60" height="22" rx="6" fill="#0b1a28" stroke="#ffd34d" stroke-dasharray="4 3"/>`).join("")}<rect x="24" y="140" width="64" height="24" rx="7" fill="#ffd34d"/>`,
    sort:()=>`${g("cso","#1b1b3a","#0a0a1a")}<rect width="320" height="180" fill="url(#cso)"/><path d="M30 110 h110 v56 h-110z" fill="#0e3b2a" stroke="#2fe08b" stroke-width="2"/><path d="M180 110 h110 v56 h-110z" fill="#3b0e1a" stroke="#ff5a74" stroke-width="2"/><text x="85" y="145" text-anchor="middle" font-size="22" fill="#2fe08b">✓</text><text x="235" y="145" text-anchor="middle" font-size="22" fill="#ff5a74">✗</text>${[[70,30],[150,56],[230,24]].map(([x,y],i)=>`<rect x="${x-40}" y="${y}" width="80" height="26" rx="7" fill="#26264e" stroke="#9aa0ff" transform="rotate(${[-6,4,-3][i]} ${x} ${y+13})"/>`).join("")}`,
    sequence:()=>`${g("cq","#0e2a2a","#061414")}<rect width="320" height="180" fill="url(#cq)"/>${[0,1,2,3].map(i=>`<circle cx="${50+i*74}" cy="90" r="26" fill="#0e3b3b" stroke="#2ee6b0" stroke-width="3"/><text x="${50+i*74}" y="99" text-anchor="middle" font-size="24" font-weight="800" fill="#2ee6b0">${ar(i+1)}</text>`).join("")}${[0,1,2].map(i=>`<path d="M${80+i*74} 90 h14 l-5 -5 M${94+i*74} 90 l-5 5" stroke="#ffd34d" stroke-width="3" fill="none"/>`).join("")}`,
    mistake:()=>`${g("ck","#2a0e18","#10050a")}<rect width="320" height="180" fill="url(#ck)"/>${[0,1,2,3].map(i=>`<rect x="40" y="${16+i*38}" width="240" height="28" rx="7" fill="${i===2?"#4a0f1f":"#1f1520"}" stroke="${i===2?"#ff5a74":"#5a4050"}"/><rect x="54" y="${27+i*38}" width="${[150,120,170,130][i]}" height="6" rx="3" fill="#cbb"/>`).join("")}<g transform="translate(250 104)"><circle r="22" fill="none" stroke="#ffd34d" stroke-width="5"/><path d="M15 15 L32 32" stroke="#ffd34d" stroke-width="7" stroke-linecap="round"/></g>`,
    memory:()=>`${g("cmm","#1a1240","#08061a")}<rect width="320" height="180" fill="url(#cmm)"/>${[0,1,2,3,4,5,6,7].map(i=>{const x=32+(i%4)*68,y=22+Math.floor(i/4)*72; return i===1||i===6?`<rect x="${x}" y="${y}" width="56" height="62" rx="8" fill="#f4f6ff"/><rect x="${x+10}" y="${y+24}" width="36" height="6" rx="3" fill="#5b4bd6"/>`:`<rect x="${x}" y="${y}" width="56" height="62" rx="8" fill="#2c1f6e" stroke="#7a6bff"/><circle cx="${x+28}" cy="${y+31}" r="10" fill="none" stroke="#7a6bff" stroke-width="2"/>`;}).join("")}`,
    detective:()=>`${g("cde","#1e1a12","#0a0806")}<rect width="320" height="180" fill="url(#cde)"/><rect x="40" y="26" width="150" height="128" rx="4" fill="#d9c9a3" transform="rotate(-4 115 90)"/><rect x="60" y="46" width="100" height="6" fill="#8a7a5a" transform="rotate(-4 115 90)"/><rect x="60" y="62" width="80" height="6" fill="#8a7a5a" transform="rotate(-4 115 90)"/><rect x="60" y="78" width="110" height="6" fill="#8a7a5a" transform="rotate(-4 115 90)"/><g transform="translate(220 96)"><circle r="34" fill="#2a3a4a" fill-opacity=".4" stroke="#c9a14a" stroke-width="7"/><path d="M24 24 L54 54" stroke="#6a4a2a" stroke-width="12" stroke-linecap="round"/></g>`,
    box:()=>`${g("cb","#2a1a08","#0f0904")}<rect width="320" height="180" fill="url(#cb)"/>${[0,1,2,3,4,5,6,7].map(i=>{const x=24+(i%4)*72,y=18+Math.floor(i/4)*78; return `<rect x="${x}" y="${y+12}" width="58" height="54" rx="4" fill="#8a5a22" stroke="#4a2e10" stroke-width="2"/><rect x="${x-3}" y="${y}" width="64" height="16" rx="3" fill="#a8702c" stroke="#4a2e10" stroke-width="2"/><rect x="${x+25}" y="${y}" width="8" height="66" fill="#ffd34d" opacity=".8"/><text x="${x+29}" y="${y+50}" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${ar(i+1)}</text>`;}).join("")}`,
    secret:()=>`${g("cse","#06222b","#020b10")}<rect width="320" height="180" fill="url(#cse)"/>${[0,1,2,3,4,5].map(i=>`<rect x="${42+i*40}" y="44" width="34" height="42" rx="6" fill="#0b3440" stroke="#2ee6b0"/>${i%2?"":`<text x="${59+i*40}" y="74" text-anchor="middle" font-size="22" font-weight="800" fill="#2ee6b0">${"مجالك"[i/2]||"ل"}</text>`}`).join("")}<rect x="60" y="120" width="200" height="16" rx="8" fill="#0b2028" stroke="#2ee6b0"/><rect x="62" y="122" width="120" height="12" rx="6" fill="#ffd34d"/>`,
    picture:()=>`${g("cp","#102a1a","#06100a")}<rect width="320" height="180" fill="url(#cp)"/><rect x="60" y="20" width="200" height="140" rx="8" fill="#183a24"/>${Array.from({length:20},(_,i)=>`<rect x="${60+(i%5)*40}" y="${20+Math.floor(i/5)*35}" width="39" height="34" fill="${[3,7,8,12,13,17].includes(i)?"none":"#0d2216"}" stroke="#2fe08b" stroke-opacity=".25"/>`).join("")}<path d="M150 80 q20 -20 40 0 q-20 14 -40 0z" fill="#2fe08b" opacity=".5"/>`,
    figure:()=>`${g("cf","#1a1630","#090712")}<rect width="320" height="180" fill="url(#cf)"/><rect x="120" y="16" width="80" height="28" rx="8" fill="#b48cff"/>${[50,160,270].map((x,i)=>`<path d="M160 44 L${x} 100" stroke="#b48cff" stroke-width="2"/><rect x="${x-44}" y="100" width="88" height="28" rx="8" fill="${i===1?"none":"#2a2050"}" stroke="#b48cff" ${i===1?'stroke-dasharray="5 4"':""}/>`).join("")}<text x="160" y="120" text-anchor="middle" font-size="18" fill="#ffd34d">؟</text>`,
    time:()=>`${g("cti","#2a0a0a","#0f0303")}<rect width="320" height="180" fill="url(#cti)"/><circle cx="160" cy="92" r="62" fill="#1a0606" stroke="#ff5a74" stroke-width="6"/><circle cx="160" cy="92" r="62" fill="none" stroke="#ffd34d" stroke-width="6" stroke-dasharray="290 400" transform="rotate(-90 160 92)"/><path d="M160 92 V50 M160 92 L190 104" stroke="#fff" stroke-width="5" stroke-linecap="round"/><text x="160" y="170" text-anchor="middle" font-size="16" font-weight="800" fill="#ffd34d">٦٠</text>`,
    explorer:()=>`${g("cx","#3a2a12","#120d05")}<rect width="320" height="180" fill="url(#cx)"/><path d="M20 150 Q80 120 70 90 T140 60 T220 100 T300 40" stroke="#ffd34d" stroke-width="3" stroke-dasharray="7 6" fill="none"/>${[[20,150],[70,90],[140,60],[220,100],[300,40]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="13" fill="${["#3fd8ff","#2fe08b","#ff8a1f","#b48cff","#ff5a74"][i]}" stroke="#fff" stroke-width="2"/><text x="${x}" y="${y+5}" text-anchor="middle" font-size="12" font-weight="800" fill="#111">${ar(i+1)}</text>`).join("")}`,
    battle:()=>`${g("cba","#1a0f3a","#07041a")}<rect width="320" height="180" fill="url(#cba)"/>${[0,1,2,3].map(i=>`<rect x="${30+i*70}" y="${150-[90,120,70,105][i]}" width="50" height="${[90,120,70,105][i]}" rx="6" fill="${TEAMC[i]}" opacity=".85"/>`).join("")}<path d="M120 20 l40 0 -6 16 -14 4 -14 -4z" fill="#ffd34d"/>`
  };
  /* قسم ساحة الألعاب في الصفحة الرئيسية */
  A.homeSec = () => { try{ const pick = ["million","shot","sinjeem","maze","explorer","battle"]; const m = A.me();
    return `<section class="sec ar-home"><div class="wrap"><div class="arh-h"><div><span class="kick">جديد · SCIENCE GAME ARENA</span><h2>مركز الألعاب العلمية</h2><p class="sub">${ar(A.LIST.length)} لعبة تعمل مع كل درس من دروس الفصل الثاني. لكل لعبة رابط مستقل يرسله المعلم للطلاب، وألعاب للفرق على شاشة العرض.</p></div><div class="acts"><a class="btn pri" href="#arena">ادخل الساحة</a><a class="btn" href="#arena-teacher">لوحة المعلم</a></div></div>
    <div class="arh-g">${pick.map(id=>{ const g = A.byId(id); return `<a class="arh-c" href="#arena"><span>${A.cover(id)}</span><b>${esc(g.n)}</b></a>`; }).join("")}</div>${m.games?`<p class="mute">على هذا الجهاز: ${ar(m.games)} لعبة لُعبت · ${ar(m.pts)} نقطة · ${ar(Object.keys(m.b).length)} وسام</p>`:""}</div></section>`; }catch(e){ return ""; } };
  A.cover = id => `<svg viewBox="0 0 320 180" role="img" aria-label="${esc((A.byId(id)||{}).n||"")}" preserveAspectRatio="xMidYMid slice">${(COV[id]||COV.race)()}</svg>`;

  /* ---------------- الصفحات ---------------- */
  const foot = `<footer class="foot"><div class="wrap"><span>${esc(CUR.school.credit)} – ${esc(CUR.school.name)}</span><span class="mute">إعداد وإشراف: أ. زكي محمد زكي – منصة العلوم التفاعلية – مملكة البحرين</span><a href="#arena">ساحة الألعاب</a></div></footer>`;
  const lessonsWithBank = () => CUR.lessons.filter(l=>S.hasBank(l.id));
  const card = (gm, sc) => { const h = A.mkHash(gm.id, sc||"ALL", {}); const plays = (A.me().plays||{})[gm.id]||0;
    return `<article class="ag-card" data-g="${gm.id}" data-t="${gm.t.join(" ")} ${gm.teamsOnly?"group":"solo"} ${gm.teams?"group":""}"><a class="ag-cov" href="#${h}" aria-label="ابدأ ${esc(gm.n)}">${A.cover(gm.id)}</a><div class="ag-b"><span class="ag-en">${esc(gm.en)}</span><h3>${esc(gm.n)}</h3><p>${esc(gm.d)}</p>
      <ul class="ag-tags"><li>${gm.teamsOnly?"جماعي":gm.teams?"فردي وجماعي":"فردي"}</li><li>${["","سهل","متوسط","متقدم"][gm.lv]}</li><li>${ar(gm.q)} سؤالًا</li>${plays?`<li>لُعبت ${ar(plays)}</li>`:""}</ul>
      <div class="ag-a"><a class="btn pri sm" href="#${h}">ابدأ</a><button class="btn sm shr" data-h="${h}" data-n="${esc(gm.n)}">مشاركة</button></div></div></article>`; };

  /* الصفحة الرئيسية للساحة */
  const hub = async () => {
    const app = $("#app"), m = A.me(), res = st.get("res", []);
    const feat = A.byId(["million","runner","sinjeem","maze","explorer","shot"][new Date().getDay()%6]);
    const top = Object.entries(m.plays||{}).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
    app.innerHTML = `<section class="ar-hero"><div class="ar-heroart" aria-hidden="true">${heroArt()}</div><div class="wrap ar-herot"><span class="kick">SCIENCE GAME ARENA</span><h1>مركز الألعاب العلمية</h1><p>${ar(A.LIST.length)} لعبة بآليات حقيقية، تعمل مع كل درس من دروس الفصل الثاني، ولكل لعبة رابط مستقل يُرسل للطلاب.</p>
      <div class="acts"><a class="btn pri" href="#${A.mkHash(feat.id,"ALL",{})}">العب «${esc(feat.n)}»</a><a class="btn" href="#arena-teacher">لوحة المعلم</a><a class="btn ghost" href="#${A.mkHash("explorer","ALL",{})}">رحلة المستكشف</a></div></div></section>
      <section class="wrap sec"><div class="ar-feat glass"><div class="ar-cov">${A.cover(feat.id)}</div><div><span class="kick">لعبة مميزة اليوم</span><h2>${esc(feat.n)}</h2><p>${esc(feat.d)}</p><div class="acts"><a class="btn pri" href="#${A.mkHash(feat.id,"ALL",{})}">ابدأ الآن</a><button class="btn shr" data-h="${A.mkHash(feat.id,"ALL",{})}" data-n="${esc(feat.n)}">مشاركة</button></div></div></div></section>
      <section class="wrap sec" id="ar-lessons"><h2>العب حسب الدرس</h2><p class="sub">اختر الدرس لترى كل ألعابه وروابطه المستقلة وواجبيه المُلعّبين.</p><div class="ar-units">${CUR.units.map(u=>`<div class="ar-unit" style="--u1:${u.c1};--u2:${u.c2}"><b>الفصل ${ar(u.n)}: ${esc(u.title)}</b><div>${CUR.lessons.filter(l=>l.unit===u.n&&S.hasBank(l.id)).map(l=>`<a class="chip" href="#arena-lesson-${l.id}">${ar(l.code)} · ج${ar(l.part)}<small>${esc(l.title)}</small></a>`).join("")}<a class="chip all" href="#${A.mkHash("time","U"+u.n,{})}">تحدي الفصل كاملًا</a></div></div>`).join("")}</div></section>
      <section class="wrap sec"><div class="ar-bar"><h2>كل الألعاب</h2><input class="field ar-q" type="search" placeholder="ابحث عن لعبة…" aria-label="ابحث عن لعبة"></div>
      <div class="ar-filt" role="tablist">${A.FILT.map(([k,t],i)=>`<button class="chip ${i?"":"on"}" data-f="${k}">${t}</button>`).join("")}</div>
      <div class="ag-grid">${A.LIST.map(gm=>card(gm)).join("")}</div><p class="mute ar-empty" hidden>لا توجد لعبة بهذا الاسم.</p></section>
      <section class="wrap sec"><h2>لوحة الإنجازات</h2><p class="sub">نتائج حقيقية لمن لعب على هذا الجهاز فقط؛ لا أسماء وهمية ولا نتائج تجريبية.</p>
      <div class="ar-ach"><div class="glass ach1"><h3>نقاطي في الساحة</h3><p class="big">${ar(m.pts)}</p><p class="mute">ألعاب منتهية: ${ar(m.games)} · أوسمة: ${ar(Object.keys(m.b).length)}/${ar(Object.keys(A.BADGES).length)}</p></div>
      <div class="glass ach2"><h3>الأوسمة</h3><div class="bdgs">${Object.keys(A.BADGES).map(k=>`<span class="bd ${m.b[k]?"on":""}" title="${esc(A.BDESC[k])}"><i>${m.b[k]?"🏅":"🔒"}</i><b>${A.BADGES[k]}</b><small>${esc(A.BDESC[k])}</small></span>`).join("")}</div></div>
      <div class="glass ach3"><h3>أعلى النتائج على هذا الجهاز</h3>${board(res)}</div></div></section>${foot}`;
    wire(app);
    const filt = f => { let shown = 0; app.querySelectorAll(".ag-grid .ag-card").forEach(c => { const q = A.norm(app.querySelector(".ar-q").value); const gm = A.byId(c.dataset.g); let ok = f==="all" || c.dataset.t.split(" ").includes(f) || (f==="top" && top.includes(gm.id)); if(f==="solo") ok = !gm.teamsOnly; if(q && !A.norm(gm.n+" "+gm.en+" "+gm.d).includes(q)) ok = false; c.hidden = !ok; if(ok) shown++; }); app.querySelector(".ar-empty").hidden = !!shown; };
    let cur = "all";
    app.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { cur = b.dataset.f; app.querySelectorAll("[data-f]").forEach(x=>x.classList.toggle("on", x===b)); filt(cur); });
    app.querySelector(".ar-q").oninput = () => filt(cur);
  };
  const board = res => { const r = res.filter(x=>!x.team && x.total).sort((a,b)=>b.pts-a.pts).slice(0,8); if(!r.length) return `<p class="mute">لا توجد نتائج بعد. أول لعبة تنتهي على هذا الجهاز تظهر هنا.</p>`;
    return `<ol class="ar-lb">${r.map((x,i)=>`<li><span>${ar(i+1)}</span><b>${esc(x.name||"لاعب على هذا الجهاز")}</b><small>${esc((A.byId(x.g)||{}).n||"")} · ${ar(x.ok)}/${ar(x.total)}</small><em>${ar(x.pts)}</em></li>`).join("")}</ol>`; };
  const wire = el => el.querySelectorAll(".shr[data-h]").forEach(b => b.onclick = () => A.share(b.dataset.h, b.dataset.n));
  const heroArt = () => `<svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="ha" cx=".75" cy=".3" r=".8"><stop offset="0" stop-color="#2a2f8a"/><stop offset=".5" stop-color="#0b1440"/><stop offset="1" stop-color="#050816"/></radialGradient><linearGradient id="hb" x1="0" x2="1"><stop offset="0" stop-color="#3fd8ff"/><stop offset="1" stop-color="#ff8a1f"/></linearGradient></defs><rect width="1200" height="420" fill="url(#ha)"/>${Array.from({length:70},(_,i)=>`<circle cx="${(i*157)%1200}" cy="${(i*89)%420}" r="${i%4?1:2}" fill="#fff" opacity="${.3+(i%5)/10}"/>`).join("")}<g opacity=".9" transform="translate(900 200)"><ellipse rx="170" ry="60" fill="none" stroke="url(#hb)" stroke-width="3"/><ellipse rx="170" ry="60" fill="none" stroke="url(#hb)" stroke-width="3" transform="rotate(60)"/><ellipse rx="170" ry="60" fill="none" stroke="url(#hb)" stroke-width="3" transform="rotate(120)"/><circle r="34" fill="#ff8a1f"/><circle r="34" fill="none" stroke="#ffd34d" stroke-width="6" opacity=".5"/><circle cx="170" r="10" fill="#3fd8ff"/><circle cx="-85" cy="-148" r="9" fill="#2fe08b"/><circle cx="-85" cy="148" r="9" fill="#ff5a74"/></g><path d="M0 380 Q300 330 600 370 T1200 350 L1200 420 L0 420Z" fill="#070b22"/></svg>`;

  /* صفحة ألعاب الدرس */
  const lessonPage = async lid => {
    const m = S.lessonMeta(lid); if(!m || !S.hasBank(lid)) return hub();
    const u = S.unitMeta(m.unit), app = $("#app");
    app.innerHTML = `<section class="ar-lh" style="--u1:${u.c1};--u2:${u.c2}"><div class="wrap"><a class="mute" href="#arena" style="display:inline-block;margin-bottom:.4rem">→ ساحة الألعاب</a><br><span class="kick">الفصل ${ar(u.n)}: ${esc(u.title)} · الدرس ${ar(m.code)} · الجزء ${m.part===1?"الأول":"الثاني"}</span><h1>ألعاب درس: ${esc(m.title)}</h1><p>كل لعبة هنا تفتح مباشرة بأسئلة هذا الدرس فقط. انسخ الرابط وأرسله للطلاب.</p>
      <div class="acts"><a class="btn pri" href="#arena-present-${lid}">العرض مع الألعاب في الحصة</a><a class="btn" href="#arena-teacher-${lid}">رابط بإعدادات خاصة</a>${m.file?`<a class="btn ghost" href="${m.file}">الدرس التفاعلي</a>`:`<a class="btn ghost" href="#lesson-${lid}">الدرس التفاعلي</a>`}</div></div></section>
      <section class="wrap sec"><h2>الواجبان المُلعّبان</h2><div class="ar-hw">${[1,2].map(n=>{ const h = hwHash(lid,n); return `<div class="glass ar-hwc"><span class="kick">الواجب ${ar(n)}</span><h3>${n===1?"مهمة العدّاء":"مهمة المتاهة"}</h3><p>${n===1?"عدّاء المعرفة بأسئلة الواجب الأول: اسم وشعبة ورقم، وبطاقة نتيجة برمز QR.":"متاهة العلوم بأسئلة الواجب الثاني: مراجعة للأخطاء وشرح، ورمز نتيجة للمعلم."}</p><div class="acts"><a class="btn pri sm" href="#${h}">افتح</a><button class="btn sm cpy" data-h="${h}">نسخ الرابط</button><button class="btn sm shr" data-h="${h}" data-n="الواجب ${ar(n)} – ${esc(m.title)}">مشاركة</button></div></div>`; }).join("")}</div></section>
      <section class="wrap sec"><h2>ألعاب الدرس (${ar(A.LIST.length)})</h2><div class="ag-grid lesson">${A.LIST.map(gm=>{ const h = A.mkHash(gm.id, lid, {}); return `<article class="ag-card sm"><a class="ag-cov" href="#${h}">${A.cover(gm.id)}</a><div class="ag-b"><h3>${esc(gm.n)}</h3><p class="lk"><code>#${esc(h)}</code></p><div class="ag-a"><a class="btn pri sm" href="#${h}">العب</a><button class="btn sm cpy" data-h="${h}">نسخ الرابط</button><button class="btn sm shr" data-h="${h}" data-n="${esc(gm.n)} – ${esc(m.title)}">مشاركة</button><a class="btn sm ghost" href="#arena-teacher-${lid}-${gm.id}">إعدادات</a></div></div></article>`; }).join("")}</div></section>${foot}`;
    wire(app); app.querySelectorAll(".cpy").forEach(b => b.onclick = () => A.copy(A.url(b.dataset.h), b));
  };
  const hwHash = (lid, n) => A.mkHash(n===1?"runner":"maze", lid, { h:n, k:1, n:12 });

  /* وضع العرض: الدرس التفاعلي في إطار + منصة ألعاب جانبية؛ إغلاق اللعبة يعيدك للشريحة نفسها */
  const present = async lid => {
    const m = S.lessonMeta(lid); if(!m) return hub();
    document.body.classList.add("in-lesson");
    const src = m.file || ("tools.html#lesson-"+lid);
    const app = $("#app");
    app.innerHTML = `<div class="ar-pres"><iframe class="ar-frame" src="${esc(src)}" title="الدرس ${esc(m.title)}" allow="fullscreen"></iframe>
      <div class="ar-dock"><button class="btn pri dk" aria-expanded="false">🎮 الألعاب</button><a class="btn sm ghost" href="#arena-lesson-${lid}">خروج</a></div>
      <div class="ar-dmenu" hidden><h3>أدرج لعبة الآن</h3><p class="mute">تُفتح فوق الشريحة، وعند الإغلاق تعود إلى الشريحة نفسها.</p><div class="ar-dg">${A.LIST.map(gm=>`<button class="ar-di" data-g="${gm.id}">${A.cover(gm.id)}<b>${esc(gm.n)}</b></button>`).join("")}</div></div>
      <div class="ar-gl" hidden></div></div>`;
    const menu = app.querySelector(".ar-dmenu"), gl = app.querySelector(".ar-gl"), dk = app.querySelector(".dk");
    dk.onclick = () => { menu.hidden = !menu.hidden; dk.setAttribute("aria-expanded", String(!menu.hidden)); };
    app.querySelectorAll(".ar-di").forEach(b => b.onclick = () => { menu.hidden = true; gl.hidden = false; A.launch(gl, { game:b.dataset.g, sc:lid, o:{}, valid:true, key:"pres-"+lid }, { onExit:()=>{ gl.hidden = true; gl.innerHTML = ""; } }); });
  };

  /* ---------------- لوحة المعلم ---------------- */
  const teacher = async args => {
    const app = $("#app"), pre = args[0]||"", preG = args[1]||"race";
    const ls = lessonsWithBank(), lib = st.get("lib", []), off = st.get("off", {});
    const tab = st.get("ttab","links");
    app.innerHTML = `<section class="wrap sec ar-teach"><a class="mute" href="#arena">← ساحة الألعاب</a><h2>لوحة المعلم – مركز الألعاب</h2><p class="sub">أنشئ روابط الألعاب والواجبات، وتحكم في الأسئلة، واطّلع على النتائج. كل ذلك دون أي برمجة.</p>
      <div class="ar-tabs" role="tablist">${[["links","منشئ الروابط"],["lib","روابطي"],["bank","بنك الأسئلة"],["mine","أسئلتي"],["res","النتائج"],["guide","كيف تعمل؟"]].map(([k,t])=>`<button class="chip ${k===tab?"on":""}" data-tab="${k}">${t}</button>`).join("")}</div><div class="ar-tbody"></div></section>${foot}`;
    const body = app.querySelector(".ar-tbody");
    const show = k => { st.set("ttab", k); app.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("on", b.dataset.tab===k)); T[k](); };
    app.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => show(b.dataset.tab));
    const T = {};
    T.links = () => {
      body.innerHTML = `<div class="ar-form glass">
        <label>اللعبة<select class="field fg">${A.LIST.map(gm=>`<option value="${gm.id}" ${gm.id===preG?"selected":""}>${esc(gm.n)}</option>`).join("")}</select></label>
        <label>النطاق<select class="field fsc"><option value="L">درس واحد</option><option value="M">عدة دروس</option><option value="U">فصل كامل</option><option value="ALL">كل الدروس</option></select></label>
        <label class="fl1">الدرس<select class="field fl">${ls.map(l=>`<option value="${l.id}" ${l.id===pre?"selected":""}>${ar(l.code)} ج${ar(l.part)} – ${esc(l.title)}</option>`).join("")}</select></label>
        <div class="flm" hidden><span>اختر الدروس</span><div class="ar-ms">${ls.map(l=>`<label class="ck"><input type="checkbox" value="${l.id}"> ${ar(l.code)} ج${ar(l.part)}</label>`).join("")}</div></div>
        <label class="flu" hidden>الفصل<select class="field fu">${CUR.units.map(u=>`<option value="${u.n}">${ar(u.n)} – ${esc(u.title)}</option>`).join("")}</select></label>
        <label>عدد الأسئلة<input class="field fn" type="number" min="4" max="40" value=""></label>
        <label>الصعوبة<select class="field fd"><option value="1">سهل</option><option value="2" selected>متوسط</option><option value="3">متقدم</option><option value="4">خبير</option></select></label>
        <label>نوع الرابط<select class="field fh"><option value="0">لعبة تدريب</option><option value="1">واجب ١</option><option value="2">واجب ٢</option></select></label>
        <label class="ck"><input type="checkbox" class="fk"> يكتب الطالب اسمه وشعبته ورقمه</label>
        <label>يبدأ من<input class="field fs" type="date"></label><label>ينتهي في<input class="field fe" type="date"></label>
        <label>عدد المحاولات<select class="field fa"><option value="">غير محدود</option>${[1,2,3,5].map(v=>`<option value="${v}">${ar(v)}</option>`).join("")}</select></label>
        <label class="ck"><input type="checkbox" class="fr" checked> السماح بإعادة اللعب</label>
        <label>الإجابات الصحيحة<select class="field fv"><option value="">تظهر بعد اللعب مباشرة</option><option value="0">تظهر بعد تاريخ الانتهاء</option></select></label>
        <label class="fnm">اسم الرابط عندك<input class="field fname" maxlength="60" placeholder="مثال: واجب ١ع٣ – الكهرباء"></label>
        </div>
        <div class="ar-out glass"><b>الرابط الجاهز</b><input class="field fo" readonly><div class="acts"><button class="btn pri cp">نسخ</button><button class="btn shr2">مشاركة</button><button class="btn pv">معاينة</button><button class="btn sv">حفظ في روابطي</button></div><p class="mute small fx"></p></div>`;
      const q = c => body.querySelector(c);
      const scope = () => { const t = q(".fsc").value; if(t==="L") return q(".fl").value; if(t==="U") return "U"+q(".fu").value; if(t==="ALL") return "ALL"; const sel = Array.from(body.querySelectorAll(".ar-ms input:checked")).map(x=>x.value.slice(1)); return sel.length ? "M"+sel.join("") : "ALL"; };
      const opts = () => { const o = {}; const n = +q(".fn").value; if(n) o.n = Math.max(4,Math.min(40,n)); const d = +q(".fd").value; if(d!==2) o.d = d; const h = +q(".fh").value; if(h){ o.h = h; o.k = 1; } if(q(".fk").checked) o.k = 1;
        const s = q(".fs").value, e = q(".fe").value; if(s) o.s = +s.replace(/-/g,""); if(e) o.e = +e.replace(/-/g,""); const a = q(".fa").value; if(a) o.a = +a; if(!q(".fr").checked) o.r = 0; if(q(".fv").value==="0"){ o.v = 0; if(!o.e) q(".fx").textContent = "حدد تاريخ الانتهاء ليعرف الطالب متى تظهر الإجابات."; } return o; };
      const upd = () => { const t = q(".fsc").value; q(".fl1").hidden = t!=="L"; q(".flm").hidden = t!=="M"; q(".flu").hidden = t!=="U"; q(".fx").textContent = ""; const h = A.mkHash(q(".fg").value, scope(), opts()); q(".fo").value = A.url(h); q(".fo").dataset.h = h;
        const o = opts(); const notes = []; if(o.a) notes.push("المحاولات تُحسب على جهاز الطالب نفسه."); if(o.s||o.e) notes.push("التواريخ تُقرأ من تاريخ جهاز الطالب."); if(o.k) notes.push("الطالب يرسل نتيجته برمز QR أو رمز نصي تقرؤه في «سجل الصف» (لدرس واحد)."); if(notes.length) q(".fx").textContent += " "+notes.join(" "); };
      body.querySelectorAll("select,input").forEach(x => x.addEventListener("change", upd)); q(".fn").oninput = upd; upd();
      q(".cp").onclick = e => A.copy(q(".fo").value, e.currentTarget);
      q(".shr2").onclick = () => A.share(q(".fo").dataset.h, (A.byId(q(".fg").value)||{}).n+" – "+A.scopeName(scope()));
      q(".pv").onclick = () => S.go(q(".fo").dataset.h);
      q(".sv").onclick = () => { const L = st.get("lib", []); L.unshift({ h:q(".fo").dataset.h, name:q(".fname").value.trim()||((A.byId(q(".fg").value)||{}).n+" – "+A.scopeName(scope())), at:Date.now() }); st.set("lib", L.slice(0,200)); S.toast("حُفظ في روابطي"); };
    };
    T.lib = () => { const L = st.get("lib", []), off = st.get("off", {});
      body.innerHTML = L.length ? `<p class="mute">الإيقاف يمنع فتح الرابط على هذا الجهاز. الرابط المرسل للطلاب يتوقف من تلقاء نفسه بعد تاريخ الانتهاء المكتوب فيه؛ لإيقافه مبكرًا أنشئ رابطًا بتاريخ انتهاء أقرب.</p><div class="ar-libl">${L.map((x,i)=>{ const P = A.parseG(x.h.split("-").slice(2)); return `<div class="glass ar-li ${off[P.key]?"off":""}"><div><b>${esc(x.name)}</b><small>${esc((A.byId(P.game)||{}).n||"")} · ${esc(A.scopeName(P.sc))}${P.o.e?` · ينتهي ${A.fmtD(P.o.e)}`:""}${P.o.a?` · ${ar(P.o.a)} محاولات`:""}${P.o.h?` · واجب ${ar(P.o.h)}`:""}</small></div><div class="acts"><button class="btn sm cp" data-i="${i}">نسخ</button><button class="btn sm sh" data-i="${i}">مشاركة</button><a class="btn sm" href="#${esc(x.h)}">معاينة</a><button class="btn sm tg" data-i="${i}">${off[P.key]?"تفعيل":"إيقاف"}</button><button class="btn sm ghost rm" data-i="${i}">حذف</button><button class="btn sm ghost rs" data-i="${i}">نتائجه</button></div></div>`; }).join("")}</div>` : `<p class="mute">لم تحفظ روابط بعد. أنشئ رابطًا من «منشئ الروابط» واضغط «حفظ في روابطي».</p>`;
      body.querySelectorAll(".cp").forEach(b=>b.onclick=()=>A.copy(A.url(L[+b.dataset.i].h), b));
      body.querySelectorAll(".sh").forEach(b=>b.onclick=()=>A.share(L[+b.dataset.i].h, L[+b.dataset.i].name));
      body.querySelectorAll(".tg").forEach(b=>b.onclick=()=>{ const P = A.parseG(L[+b.dataset.i].h.split("-").slice(2)); const o = st.get("off",{}); if(o[P.key]) delete o[P.key]; else o[P.key]=1; st.set("off",o); T.lib(); });
      body.querySelectorAll(".rm").forEach(b=>b.onclick=async()=>{ if(await S.confirm("حذف هذا الرابط من قائمتك؟","احذف")){ L.splice(+b.dataset.i,1); st.set("lib",L); T.lib(); } });
      body.querySelectorAll(".rs").forEach(b=>b.onclick=()=>{ st.set("rfilter", L[+b.dataset.i].h); show("res"); });
    };
    T.bank = async () => { body.innerHTML = `<div class="ar-load"><div class="spin"></div></div>`;
      const lid = st.get("blid", pre||ls[0].id); const D = await A.data(lid).catch(()=>null); A.cache = {}; const hid = st.get("hidden", {});
      const B = S.banks[lid]; if(!B){ body.innerHTML = `<p>تعذّر تحميل البنك.</p>`; return; }
      body.innerHTML = `<div class="ar-row"><label>الدرس<select class="field bl">${ls.map(l=>`<option value="${l.id}" ${l.id===lid?"selected":""}>${ar(l.code)} ج${ar(l.part)} – ${esc(l.title)}</option>`).join("")}</select></label><label>المستوى<select class="field bv"><option value="">الكل</option><option value="1">سهل</option><option value="2">متوسط</option><option value="3">متقدم</option></select></label><input class="field bq" type="search" placeholder="بحث في الأسئلة"></div>
        <p class="mute">${ar(B.q.length)} سؤال اختيار من متعدد و${ar((B.tf||[]).length)} عبارة صح وخطأ، مأخوذة من محتوى الدرس في الكتاب. إخفاء سؤال يستبعده من الألعاب على هذا الجهاز (للعرض في الصف).</p>
        <div class="ar-bank">${B.q.map(q=>{ const id = lid+":"+q.id; return `<div class="bq-i ${hid[id]?"hid":""}" data-lv="${q.lv}" data-t="${esc(A.norm(q.q+" "+q.o.map(o=>o.t).join(" ")))}"><div class="bqh"><span class="tag">${["","سهل","متوسط","متقدم"][q.lv]||""}</span><span class="tag">${{know:"معرفة",apply:"تطبيق",reason:"استدلال"}[q.lvl]||""}</span><button class="btn sm ghost hd" data-id="${id}">${hid[id]?"إظهار":"إخفاء"}</button></div><p>${esc(q.q)}</p><ol class="bqo">${q.o.map((o,i)=>`<li class="${i===q.a?"ok":""}">${esc(o.t)}</li>`).join("")}</ol><p class="mute small">${esc(q.x)}</p></div>`; }).join("")}
        ${(B.tf||[]).map(t=>{ const id = lid+":"+t.id; return `<div class="bq-i tf ${hid[id]?"hid":""}" data-lv="1" data-t="${esc(A.norm(t.t))}"><div class="bqh"><span class="tag">صح أم خطأ</span><button class="btn sm ghost hd" data-id="${id}">${hid[id]?"إظهار":"إخفاء"}</button></div><p>${esc(t.t)} <b class="${t.ok?"okc":"noc"}">${t.ok?"صح":"خطأ"}</b></p><p class="mute small">${esc(t.why)}</p></div>`; }).join("")}</div>`;
      body.querySelector(".bl").onchange = e => { st.set("blid", e.target.value); T.bank(); };
      const f = () => { const v = body.querySelector(".bv").value, s = A.norm(body.querySelector(".bq").value); body.querySelectorAll(".bq-i").forEach(x => x.hidden = (v && x.dataset.lv!==v) || (s && !x.dataset.t.includes(s))); };
      body.querySelector(".bv").onchange = f; body.querySelector(".bq").oninput = f;
      body.querySelectorAll(".hd").forEach(b => b.onclick = () => { const h = st.get("hidden", {}); if(h[b.dataset.id]) delete h[b.dataset.id]; else h[b.dataset.id] = 1; st.set("hidden", h); A.cache = {}; b.closest(".bq-i").classList.toggle("hid"); b.textContent = h[b.dataset.id]?"إظهار":"إخفاء"; });
    };
    T.mine = () => { const C = st.get("custom", []);
      body.innerHTML = `<p class="mute">أسئلة تضيفها بنفسك تظهر في الألعاب على هذا الجهاز (مثل شاشة العرض في الصف). لا تصل إلى أجهزة الطلاب عبر الروابط لأن المنصة بلا خادم.</p>
        <div class="glass ar-form"><label>الدرس<select class="field cl"><option value="">كل الدروس</option>${ls.map(l=>`<option value="${l.id}">${ar(l.code)} ج${ar(l.part)} – ${esc(l.title)}</option>`).join("")}</select></label><label class="wide">نص السؤال<input class="field cq" maxlength="200"></label>${[0,1,2,3].map(i=>`<label>الخيار ${LET[i]}<input class="field co" maxlength="80"></label>`).join("")}<label>الصحيح<select class="field ca">${LET.map((l,i)=>`<option value="${i}">${l}</option>`).join("")}</select></label><label class="wide">الشرح<input class="field cx" maxlength="200"></label><div class="acts"><button class="btn pri add">إضافة السؤال</button></div></div>
        <div class="ar-bank">${C.map((q,i)=>`<div class="bq-i"><div class="bqh"><span class="tag">${q.lid?esc(A.lessonName(q.lid)):"كل الدروس"}</span><button class="btn sm ghost del" data-i="${i}">حذف</button></div><p>${esc(q.q)}</p><ol class="bqo">${q.o.map((o,k)=>`<li class="${k===q.a?"ok":""}">${esc(o)}</li>`).join("")}</ol></div>`).join("")||`<p class="mute">لا أسئلة خاصة بعد.</p>`}</div>`;
      body.querySelector(".add").onclick = () => { const q = body.querySelector(".cq").value.trim(), o = Array.from(body.querySelectorAll(".co")).map(x=>x.value.trim()); if(q.length<5 || o.some(x=>!x)){ S.toast("أكمل السؤال والخيارات الأربعة"); return; } C.push({ lid:body.querySelector(".cl").value, q, o, a:+body.querySelector(".ca").value, x:body.querySelector(".cx").value.trim() }); st.set("custom", C); A.cache = {}; T.mine(); S.toast("أُضيف السؤال"); };
      body.querySelectorAll(".del").forEach(b => b.onclick = () => { C.splice(+b.dataset.i,1); st.set("custom", C); A.cache = {}; T.mine(); });
    };
    T.res = () => { let R = st.get("res", []); const fh = st.get("rfilter", ""); let note = "";
      if(fh){ const P = A.parseG(fh.split("-").slice(2)); R = R.filter(x=>x.g===P.game && x.sc===P.sc); note = `<p class="mute">نتائج رابط: ${esc((A.byId(P.game)||{}).n)} – ${esc(A.scopeName(P.sc))} <button class="btn sm ghost clr">عرض الكل</button></p>`; }
      body.innerHTML = `<div class="glass ar-info"><b>من أين تأتي النتائج؟</b><p>المنصة بلا خادم ولا قاعدة بيانات، لذلك نتيجة كل طالب تُحفظ على جهازه. تظهر هنا النتائج التي لُعبت على <b>هذا الجهاز</b> (مثل شاشة الصف). نتائج الطلاب في بيوتهم تصلك برمز النتيجة (QR أو نص) في <a href="#class">سجل الصف ← استلام النتائج</a>.</p></div>${note}
        ${R.length?`<div class="tblw"><table class="ar-tbl"><thead><tr><th>التاريخ</th><th>اللعبة</th><th>النطاق</th><th>اللاعب</th><th>صحيحة</th><th>خاطئة</th><th>النقاط</th></tr></thead><tbody>${R.map(x=>`<tr><td>${ar(new Date(x.at).toLocaleDateString("en-GB"))}</td><td>${esc((A.byId(x.g)||{}).n||x.g)}</td><td>${esc(A.scopeName(x.sc))}</td><td>${x.team?`فوز: ${esc(x.win)}`:esc(x.name?`${x.name} ${x.sec} (${x.num})`:"—")}</td><td>${x.team?"":ar(x.ok)}</td><td>${x.team?"":ar(x.bad)}</td><td>${ar(x.pts)}</td></tr>`).join("")}</tbody></table></div><div class="acts"><button class="btn csv">نسخ النتائج لـ Excel</button><button class="btn ghost wipe">حذف نتائج الساحة من هذا الجهاز</button></div>`:`<p class="mute">لا توجد نتائج على هذا الجهاز بعد.</p>`}`;
      body.querySelector(".clr")?.addEventListener("click", ()=>{ st.del("rfilter"); T.res(); });
      body.querySelector(".csv")?.addEventListener("click", e => { const rows = [["التاريخ","اللعبة","النطاق","الاسم","الشعبة","الرقم","صحيحة","خاطئة","المجموع","النقاط"]].concat(R.map(x=>[new Date(x.at).toLocaleDateString("en-GB"),(A.byId(x.g)||{}).n||x.g,A.scopeName(x.sc),x.team?("فوز "+x.win):(x.name||""),x.sec||"",x.num||"",x.ok||"",x.bad||"",x.total||"",x.pts]));
        A.copy("\ufeff"+rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n"), e.currentTarget); });
      body.querySelector(".wipe")?.addEventListener("click", async () => { if(await S.confirm("حذف كل نتائج الساحة من هذا الجهاز؟","احذف")){ st.del("res"); T.res(); } });
    };
    T.guide = () => { body.innerHTML = `<div class="doc"><h3>الخطوات</h3><ol class="pl"><li>من صفحة أي درس في الساحة: كل لعبة لها رابط مستقل يفتحها مباشرة بأسئلة ذلك الدرس فقط.</li><li>لرابط بشروط (عدد أسئلة، صعوبة، تاريخ بدء وانتهاء، محاولات، اسم الطالب، إظهار الإجابات لاحقًا) استخدم «منشئ الروابط».</li><li>شارك صفحة المنصة مع طلابك من زر «مشاركة» في Claude مرة واحدة، ثم أرسل روابط الألعاب عبر واتساب أو Teams أو رمز QR.</li><li>في الحصة: «العرض مع الألعاب» يفتح الدرس التفاعلي مع زر يدرج أي لعبة فوق الشريحة، وعند إغلاقها تعود للشريحة نفسها.</li><li>الألعاب الجماعية (سين جيم، معركة الفرق، افتح الصندوق، السباق…) تُدار من شاشة واحدة: الفرق ترفع الإجابة والمعلم يضغطها أو يحكم عليها.</li></ol>
      <h3>بصراحة: ما الذي تحفظه المنصة؟</h3><ul class="pl"><li>لا يوجد خادم، فلا مزامنة فورية بين أجهزة الطلاب، ولا تُجمع النتائج مركزيًا.</li><li>كل جهاز يحفظ نتائجه محليًا؛ والنتيجة تصلك برمز موقّع يكشف التعديل العابر.</li><li>المحاولات والتواريخ تُطبّق على جهاز الطالب، وهي تنظيم لا حماية مطلقة.</li><li>لا تُحفظ بيانات شخصية سوى الاسم والشعبة والرقم عند طلبك ذلك، وعلى جهاز الطالب فقط.</li></ul></div>`; };
    T[tab] ? T[tab]() : T.links();
  };

  /* ---------------- الموجّه ---------------- */
  S.pages.arena = async args => {
    A.tok++; document.body.classList.add("arena-on");
    const sub = args[0]||"";
    if(sub==="g"){ const P = A.parseG(args.slice(1)); const app = $("#app"); app.innerHTML = `<div class="ar-host"></div>`; document.body.classList.add("in-game"); return A.launch(app.firstChild, P, { hash:["arena","g"].concat(args.slice(1)).join("-") }); }
    if(sub==="lesson") return lessonPage(args[1]);
    if(sub==="teacher") return teacher(args.slice(1));
    if(sub==="present") return present(args[1]);
    return hub();
  };
  window.addEventListener("hashchange", ev => { if(/#arena-g-/.test(ev.oldURL||"")){ const md = document.querySelector("#modal"); if(md && !md.hidden){ const x = md.querySelector("[data-x]"); if(x) x.click(); } } if(!/^#arena-g-/.test(location.hash)) document.body.classList.remove("in-game"); if(!/^#arena/.test(location.hash)){ A.tok++; document.body.classList.remove("arena-on"); } });
})();
