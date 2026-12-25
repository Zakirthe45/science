/* ===== أقسام الأولوية أ: التدريب، الاستوديو، صانع الاختبارات، التحليل، الخطط، مركز المعلم، إنجازاتي ===== */
(function(){
  const S = window.SCI, esc = S.esc, ar = S.ar, $ = S.$;
  const L4 = ["أ","ب","ج","د"];
  const page = (h, sub, body) => `<section class="wrap sec mp"><h2>${h}</h2>${sub?`<p class="sub">${sub}</p>`:""}${body}</section><footer class="foot"><div class="wrap"><span>${esc(CUR.school.credit)} – ${esc(CUR.school.name)}</span><a href="#home">الرئيسية</a></div></footer>`;
  const noteLocal = `<p class="mute localnote">البيانات في هذه الصفحة محفوظة <b>على هذا الجهاز فقط</b> ولا تُرسل إلى أي مكان.</p>`;
  const day = () => Math.floor((Date.now()+3*36e5)/864e5);
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed>>>15, 1|seed); t = t + Math.imul(t ^ t>>>7, 61|t) ^ t; return ((t ^ t>>>14)>>>0)/4294967296; };
  const shuf = (a, r) => { a = a.slice(); for(let i=a.length-1;i>0;i--){ const j = Math.floor(r()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; } return a; };
  const clean = (s, n=300) => String(s==null?"":s).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g," ").replace(/\s+/g," ").trim().slice(0,n);
  const dl = (name, text, type="text/plain") => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff"+text],{type:type+";charset=utf-8"})); a.download = name; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },500); };

  /* ---------- المخزن الموحد ---------- */
  S.pool = async () => {
    const ids = await S.loadAllBanks(); const Q = [], T = [];
    for(const id of ids){ try{ await S.load("data/"+id+".js"); }catch(e){} const m = S.lessonMeta(id), B = S.banks[id], L = S.lessons[id] || {};
      B.q.forEach(q => Q.push(Object.assign({}, q, { lid:id, key:id+":"+q.id, ltitle:m.title, unit:m.unit, gname:(L.goalsShort||{})[q.g]||"" })));
      (L.terms||[]).forEach(t => T.push(Object.assign({ lid:id, ltitle:m.title }, t))); }
    return { ids, Q, T };
  };

  /* ---------- هوية الطالب على الجهاز: نقاط، أوسمة، دفتر الأخطاء ---------- */
  S.me = {
    get(){ const m = S.store.get("me", null) || {}; m.xp = m.xp||0; m.best = m.best||0; m.mis = m.mis||{}; m.master = m.master||{}; m.daily = m.daily||{}; m.cards = m.cards||{}; m.badges = m.badges||{}; return m; },
    save(m){ S.store.set("me", m); },
    xp(n){ const m = S.me.get(); m.xp += n; S.me.save(m); },
    wrong(key){ const m = S.me.get(); m.mis[key] = { box:0, due:day() }; S.me.save(m); },
    right(key){ const m = S.me.get(); if(m.mis[key]){ const b = m.mis[key].box+1; if(b>=4) delete m.mis[key]; else m.mis[key] = { box:b, due:day()+[1,2,4,8][b] }; S.me.save(m); } },
    badge(k){ const m = S.me.get(); if(!m.badges[k]){ m.badges[k] = day(); S.me.save(m); S.toast("وسام جديد: "+BADGES[k]); } },
    level(xp){ return Math.floor(Math.sqrt(xp/40))+1; }
  };
  const BADGES = { first:"أول إتقان", s10:"سلسلة ١٠", s20:"سلسلة ٢٠", daily:"التحدي اليومي", mistakes:"طبيب الأخطاء", sci:"محقق علمي" };

  /* ---------- التدريب ---------- */
  S.pages.practice = async (args) => {
    const app = $("#app"); const P = await S.pool(); const lid = (args[0]||"").startsWith("L") ? args[0] : ""; const mode = S.store.get("pr:mode","chain");
    const scope = lid ? P.Q.filter(q=>q.lid===lid) : P.Q; const me = S.me.get();
    const modes = [["chain","ملك السلسلة"],["daily","التحدي اليومي"],["mis","راجع أخطائي"],["cards","البطاقات الذكية"]];
    app.innerHTML = page("بنك الأسئلة والتدريب", `${ar(P.Q.length)} سؤالًا من ${ar(P.ids.length)} دروس. كل سؤال له تعليل وتلميح وسبب خطأ كل خيار.`,
      `<div class="ccard glass"><label class="mute">النطاق: <select class="field scp" style="max-width:22rem;display:inline-block"><option value="">كل الدروس</option>${P.ids.map(i=>`<option value="${i}" ${i===lid?"selected":""}>${esc(S.lessonMeta(i).code+" ج"+S.lessonMeta(i).part+" — "+S.lessonMeta(i).title)}</option>`).join("")}</select></label>
      <div class="tabs" role="tablist">${modes.map(([k,t])=>`<button class="tab ${k===mode?"on":""}" data-m="${k}" role="tab" aria-selected="${k===mode}">${t}</button>`).join("")}</div>
      <p class="mute">نقاط الخبرة: <b>${ar(me.xp)}</b> · المستوى ${ar(S.me.level(me.xp))} · أطول سلسلة: <b>${ar(me.best)}</b> · أخطاء بانتظار المراجعة: ${ar(Object.keys(me.mis).length)}</p><div class="prbox"></div></div>${noteLocal}`);
    app.querySelector(".scp").onchange = e => S.go("practice"+(e.target.value?"-"+e.target.value:""));
    app.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{ S.store.set("pr:mode",b.dataset.m); S.pages.practice(args); });
    const box = app.querySelector(".prbox"), fmt = q => { const r = rng(Date.now()&0xffff); const o = q.o.map((x,i)=>({x,i})); const sh = shuf(o,r); return { q:q.q, o:sh.map(z=>z.x), a:sh.findIndex(z=>z.i===q.a), x:q.x, hint:q.hint }; };
    const ask = (q, host, onDone) => { host.innerHTML = `<small class="tag">${esc(q.ltitle)} · ${esc(q.gname)}</small><div class="qq"></div><div class="acts"><button class="btn pri nx" hidden>التالي</button></div>`;
      let dn = false; const f = fmt(q); S.mcq(host.querySelector(".qq"), f, { single:true, onRight:(_,first)=>{ S.me.right(q.key); S.me.xp(first?10:3); finish(true); }, onWrong:()=>{ S.me.wrong(q.key); finish(false); } });
      function finish(ok){ if(dn) return; dn = true; const n = host.querySelector(".nx"); n.hidden = false; n.onclick = () => onDone(ok); } };
    if(mode==="chain"){ let chain = 0; const go = () => { if(!scope.length){ box.innerHTML = "<p>لا أسئلة في هذا النطاق.</p>"; return; } const q = scope[Math.floor(Math.random()*scope.length)];
        box.innerHTML = `<div class="chainb">السلسلة الحالية: <b>${ar(chain)}</b></div><div class="qh"></div>`; ask(q, box.querySelector(".qh"), ok => { if(ok){ chain++; const m = S.me.get(); if(chain>m.best){ m.best = chain; S.me.save(m); } if(chain===10) S.me.badge("s10"); if(chain===20) S.me.badge("s20"); go(); } else { box.innerHTML = `<div class="rescard glass"><h3>انتهت السلسلة</h3><p>أجبت ${ar(chain)} إجابة متتالية صحيحة.</p><button class="btn pri again">سلسلة جديدة</button></div>`; box.querySelector(".again").onclick = () => { chain = 0; go(); }; } }); }; go(); }
    else if(mode==="daily"){ const k = String(day()), done = me.daily[k]; const r = rng(day()*7919+(lid?lid.charCodeAt(2):0)); const qs = shuf(scope, r).slice(0,5);
      if(done){ box.innerHTML = `<div class="rescard glass"><h3>أتممت تحدي اليوم</h3><p>نتيجتك: <b>${ar(done.s)} / ${ar(done.t)}</b>. يتغير التحدي تلقائيًا غدًا.</p></div>`; return; }
      let i = 0, s = 0; const go = () => { if(i>=qs.length){ const m = S.me.get(); m.daily[k] = { s, t:qs.length }; S.me.save(m); S.me.badge("daily"); S.me.xp(s*5); box.innerHTML = `<div class="rescard glass"><h3>انتهى تحدي اليوم</h3><p>نتيجتك: <b>${ar(s)} / ${ar(qs.length)}</b></p></div>`; return; }
        box.innerHTML = `<div class="chainb">السؤال ${ar(i+1)} من ${ar(qs.length)}</div><div class="qh"></div>`; ask(qs[i], box.querySelector(".qh"), ok => { if(ok) s++; i++; go(); }); }; go(); }
    else if(mode==="mis"){ const due = scope.filter(q=>me.mis[q.key] && me.mis[q.key].due<=day()), all = scope.filter(q=>me.mis[q.key]);
      if(!all.length){ box.innerHTML = `<div class="rescard glass"><h3>دفتر أخطائك فارغ</h3><p>كل سؤال تخطئ فيه هنا أو في الواجبات يُسجَّل لتعيده لاحقًا بتكرار متباعد.</p></div>`; return; }
      const list = due.length ? due : all; let i = 0; const go = () => { if(i>=list.length){ if(!Object.keys(S.me.get().mis).length) S.me.badge("mistakes"); box.innerHTML = `<div class="rescard glass"><h3>أنهيت المراجعة</h3><p>بقي في الدفتر ${ar(Object.keys(S.me.get().mis).length)} سؤال.</p></div>`; return; }
        box.innerHTML = `<div class="chainb">${due.length?"مستحقة اليوم":"مراجعة مبكرة"} · ${ar(i+1)} من ${ar(list.length)}</div><div class="qh"></div>`; ask(list[i], box.querySelector(".qh"), () => { i++; go(); }); }; go(); }
    else { const terms = lid ? P.T.filter(t=>t.lid===lid) : P.T; const dueT = terms.filter(t=>!me.cards[t.lid+t.k] || me.cards[t.lid+t.k].due<=day());
      if(!dueT.length){ box.innerHTML = `<div class="rescard glass"><h3>لا بطاقات مستحقة اليوم</h3><p>عد غدًا؛ تظهر البطاقة بعد ١ ثم ٢ ثم ٤ ثم ٨ أيام كلما تذكّرتها.</p></div>`; return; }
      let i = 0; const go = () => { if(i>=Math.min(dueT.length,15)){ box.innerHTML = `<div class="rescard glass"><h3>انتهت بطاقات اليوم</h3></div>`; return; } const t = dueT[i];
        box.innerHTML = `<div class="chainb">بطاقة ${ar(i+1)} من ${ar(Math.min(dueT.length,15))} · ${esc(t.ltitle)}</div><button class="fcard glass" aria-label="اقلب البطاقة"><b>${esc(t.k)}</b><small>اضغط لرؤية التعريف</small></button><div class="acts rate" hidden><button class="btn warm no">لم أتذكر</button><button class="btn pri yes">تذكرت</button></div>`;
        const fc = box.querySelector(".fcard"); fc.onclick = () => { fc.innerHTML = `<b>${esc(t.k)}</b><span>${esc(t.d)}</span>`; box.querySelector(".rate").hidden = false; };
        const rate = ok => { const m = S.me.get(), c = m.cards[t.lid+t.k] || { box:0 }; c.box = ok ? Math.min(c.box+1,3) : 0; c.due = day()+(ok?[1,2,4,8][c.box]:0); m.cards[t.lid+t.k] = c; S.me.save(m); i++; go(); };
        box.querySelector(".yes").onclick = () => rate(true); box.querySelector(".no").onclick = () => rate(false); }; go(); }
  };

  /* ---------- إنجازاتي وجواز السفر العلمي ---------- */
  const mastered = () => { const att = S.store.get("hw:att", []), by = {}; att.forEach(a => { const p = a.score/a.total; const k = a.id; by[k] = by[k]||{}; by[k][a.n] = Math.max(by[k][a.n]||0, p); }); return by; };
  S.pages.me = async () => {
    const m = S.me.get(), by = mastered();
    $("#app").innerHTML = page("إنجازاتي", "نقاطك وأوسمتك وجواز سفرك العلمي. كلها على هذا الجهاز.", `<div class="cgrid"><div class="ccard glass"><h3>المستوى ${ar(S.me.level(m.xp))}</h3><p class="big">${ar(m.xp)} <small>نقطة خبرة</small></p><p class="mute">أطول سلسلة إجابات: ${ar(m.best)}</p><div class="acts"><a class="btn pri" href="#practice">تدرّب الآن</a></div></div>
      <div class="ccard glass"><h3>أوسمتي</h3><div class="bdg">${Object.keys(BADGES).map(k=>`<span class="bd ${m.badges[k]?"on":""}" title="${BADGES[k]}"><i aria-hidden="true">${m.badges[k]?"★":"☆"}</i>${BADGES[k]}</span>`).join("")}</div></div></div>
      <div class="ccard glass"><h3>جواز السفر العلمي</h3><p class="mute">يُختم الدرس عند بلوغ ٨٠٪ في كل واجبيه.</p><div class="stamps">${CUR.lessons.filter(l=>S.hasBank(l.id)).map(l=>{ const b = by[l.id]||{}, ok = (b[1]||0)>=.8 && (b[2]||0)>=.8; return `<div class="stamp ${ok?"on":""}"><b>${esc(l.code)} ج${ar(l.part)}</b><span>${esc(l.title)}</span><em>${ok?"✓ أُتقن":"قيد الإتقان"}</em></div>`; }).join("")}</div></div>${noteLocal}`);
    if(Object.keys(by).some(k=>(by[k][1]||0)>=.8&&(by[k][2]||0)>=.8)) S.me.badge("first");
  };
  S.pages.passport = S.pages.me;

  /* ---------- استوديو المعلم ---------- */
  const b64e = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,"_").replace(/\//g,"~").replace(/=+$/,"");
  const b64d = s => JSON.parse(decodeURIComponent(escape(atob(s.replace(/_/g,"+").replace(/~/g,"/")))));
  const sanitizeSet = o => { if(!o || typeof o!=="object" || !Array.isArray(o.items)) throw new Error("بنية غير مقبولة"); const items = o.items.slice(0,200).map(it => { if(!it || !Array.isArray(it.o)) return null; const opts = it.o.slice(0,4).map(x=>clean(x,120)); const a = Number.isInteger(it.a) ? it.a : -1; if(opts.length<2 || a<0 || a>=opts.length || opts.some(x=>!x)) return null; return { q:clean(it.q,240), o:opts, a, x:clean(it.x||"",240) }; }).filter(x=>x&&x.q); if(!items.length) throw new Error("لا أسئلة صالحة"); return { name:clean(o.name||"مجموعة",60), items }; };
  const parseQuick = txt => txt.split(/\r?\n/).map(l=>l.trim()).filter(Boolean).map(l => { const p = l.split("|").map(x=>x.trim()); if(p.length<3) return null; const q = p[0], raw = p.slice(1); const a = raw.findIndex(x=>x.startsWith("*")); if(a<0) return null; return { q, o:raw.map(x=>x.replace(/^\*/,"").trim()), a, x:"" }; }).filter(Boolean);
  S.pages.studio = async (args) => {
    const app = $("#app");
    if(args[0]==="play" && args[1]){ try{ const set = sanitizeSet(b64d(args.slice(1).join("-"))); return playSet(app, set, false); }catch(e){ app.innerHTML = page("استوديو المعلم","",`<p>الرابط غير صالح: ${esc(e.message)}</p>`); return; } }
    const sets = S.store.get("studio:sets", []);
    app.innerHTML = page("استوديو المعلم","أنشئ مجموعات أسئلة بنفسك والعبها في الصف. كل ما تكتبه يُحفظ على هذا الجهاز.",`<div class="cgrid"><div class="ccard glass"><h3>لصق سريع</h3><p class="mute">كل سطر سؤال: <code>السؤال | خيار | *الخيار الصحيح | خيار | خيار</code> (علامة النجمة قبل الصحيح).</p>
      <input class="field sn" placeholder="اسم المجموعة"><textarea class="field sq" rows="7" placeholder="ما عاصمة البحرين؟ | الرياض | *المنامة | الدوحة"></textarea><div class="acts"><button class="btn pri sv">حفظ المجموعة</button><label class="btn">استيراد ملف<input type="file" accept=".json,application/json" class="sr imp"></label></div></div>
      <div class="ccard glass"><h3>مجموعاتي (${ar(sets.length)})</h3>${sets.length?sets.map((s,i)=>`<div class="srow"><b>${esc(s.name)}</b><span class="mute">${ar(s.items.length)} سؤالًا</span><button class="btn sm pri pl" data-i="${i}">العب</button><button class="btn sm ex" data-i="${i}">تصدير</button><button class="btn sm sh" data-i="${i}">رابط</button><button class="btn sm ghost dl" data-i="${i}">حذف</button></div>`).join(""):`<p class="mute">لا مجموعات بعد.</p>`}</div></div>${noteLocal}
      <p class="mute">كل مجموعة قادمة من ملف أو رابط تُعقَّم قبل العرض: تُحذف رموز التحكم، وتُحدّ الأطوال، وتُرفض البنى غير المتوقعة، ويُدرج النص نصًّا لا HTML.</p>`);
    app.querySelector(".sv").onclick = () => { const items = parseQuick(app.querySelector(".sq").value); if(!items.length){ S.toast("لم أجد أسئلة صالحة: تأكد من النجمة قبل الإجابة الصحيحة"); return; } sets.push(sanitizeSet({ name:app.querySelector(".sn").value||"مجموعة "+ar(sets.length+1), items })); S.store.set("studio:sets", sets); S.pages.studio([]); };
    app.querySelector(".imp").onchange = e => { const f = e.target.files[0]; if(!f) return; const r = new FileReader(); r.onload = () => { try{ sets.push(sanitizeSet(JSON.parse(r.result))); S.store.set("studio:sets", sets); S.pages.studio([]); }catch(err){ S.toast("ملف غير صالح: "+err.message); } }; r.readAsText(f,"utf-8"); };
    app.querySelectorAll(".pl").forEach(b=>b.onclick=()=>playSet(app, sets[+b.dataset.i], true));
    app.querySelectorAll(".ex").forEach(b=>b.onclick=()=>dl((sets[+b.dataset.i].name||"set")+".json", JSON.stringify(sets[+b.dataset.i]), "application/json"));
    app.querySelectorAll(".sh").forEach(b=>b.onclick=async()=>{ const link = window.shareLink("").split("#")[0]+"#studio-play-"+b64e(sets[+b.dataset.i]); if(link.length>3500){ S.toast("المجموعة كبيرة للرابط؛ استخدم التصدير"); return; } try{ await navigator.clipboard.writeText(link); S.toast("نُسخ الرابط"); }catch(e){ S.dialog(`<h3>الرابط</h3><textarea class="field" rows="4" readonly>${esc(link)}</textarea>`); } });
    app.querySelectorAll(".dl").forEach(b=>b.onclick=async()=>{ if(await S.confirm("حذف هذه المجموعة؟","احذف")){ sets.splice(+b.dataset.i,1); S.store.set("studio:sets", sets); S.pages.studio([]); } });
  };
  function playSet(app, set, back){ let i = 0, s = 0; const order = shuf(set.items, rng(Date.now()&0xffff)); const go = () => { if(i>=order.length){ app.innerHTML = page(esc(set.name),"",`<div class="rescard glass"><h3>انتهت المجموعة</h3><p>نتيجتك: <b>${ar(s)} / ${ar(order.length)}</b></p><div class="acts"><button class="btn pri again">مرة أخرى</button>${back?`<a class="btn" href="#studio">العودة للاستوديو</a>`:""}</div></div>`); app.querySelector(".again").onclick = () => playSet(app,set,back); return; }
      const it = order[i], opts = it.o.map((t,k)=>({t,k})), sh = shuf(opts, rng(i+1+(Date.now()&0xff))); const q = { q:it.q, o:sh.map(z=>({t:z.t,w:""})), a:sh.findIndex(z=>z.k===it.a), x:it.x||"", hint:"" };
      app.innerHTML = page(esc(set.name),`السؤال ${ar(i+1)} من ${ar(order.length)}`,`<div class="ccard glass"><div class="qq"></div><div class="acts"><button class="btn pri nx" hidden>التالي</button></div></div>`);
      S.mcq(app.querySelector(".qq"), q, { single:true, onRight:(_,f)=>{ if(f) s++; app.querySelector(".nx").hidden=false; }, onWrong:()=>{ app.querySelector(".nx").hidden=false; } }); app.querySelector(".nx").onclick = () => { i++; go(); }; }; go(); }

  /* ---------- صانع الاختبارات وجدول المواصفات ---------- */
  S.pages.exam = async () => {
    const app = $("#app"); const P = await S.pool(); const saved = S.store.get("exam:cfg", { title:"اختبار قصير", n:20, sel:P.ids.slice(0,2), know:40, apply:35 });
    app.innerHTML = page("صانع الاختبارات وجدول المواصفات","اختر الدروس والعدد والمستويات المعرفية، فيُبنى جدول المواصفات ونموذجان متكافئان (أ وب) ومفتاح الإجابة.",
      `<div class="cgrid"><div class="ccard glass"><h3>١. الإعداد</h3><input class="field et" value="${esc(saved.title)}" aria-label="عنوان الاختبار"><label class="mute">عدد الأسئلة: <input type="number" class="field en" style="width:6rem;display:inline-block" min="6" max="60" value="${saved.n}"></label>
      <label class="mute">معرفة ٪ <input type="number" class="field ek" style="width:5rem;display:inline-block" min="0" max="100" value="${saved.know}"></label><label class="mute">تطبيق ٪ <input type="number" class="field ea" style="width:5rem;display:inline-block" min="0" max="100" value="${saved.apply}"></label><p class="mute">الباقي استدلال.</p></div>
      <div class="ccard glass"><h3>٢. الدروس</h3><div class="chk">${P.ids.map(i=>`<label><input type="checkbox" value="${i}" ${saved.sel.includes(i)?"checked":""}> ${esc(S.lessonMeta(i).code)} ج${ar(S.lessonMeta(i).part)} — ${esc(S.lessonMeta(i).title)}</label>`).join("")}</div></div></div>
      <div class="acts"><button class="btn pri mk">أنشئ الاختبار</button><button class="btn pr" disabled>طباعة</button></div><div class="exout"></div>`);
    const out = app.querySelector(".exout");
    app.querySelector(".mk").onclick = () => {
      const sel = Array.from(app.querySelectorAll(".chk input:checked")).map(x=>x.value); const n = Math.max(6,Math.min(60,+S.en(app.querySelector(".en").value)||20)); const pk = +app.querySelector(".ek").value||0, pa = +app.querySelector(".ea").value||0, title = clean(app.querySelector(".et").value,80)||"اختبار";
      if(!sel.length){ S.toast("اختر درسًا واحدًا على الأقل"); return; } S.store.set("exam:cfg",{ title, n, sel, know:pk, apply:pa });
      const need = { know:Math.round(n*pk/100), apply:Math.round(n*pa/100) }; need.reason = Math.max(0,n-need.know-need.apply);
      const r = rng(day()+n*131), chosen = []; const used = new Set();
      ["know","apply","reason"].forEach(lv => { const pool = shuf(P.Q.filter(q=>sel.includes(q.lid) && q.lvl===lv), r); const per = {}; let c = 0, guard = 0; while(c<need[lv] && pool.length && guard++<2000){ for(const q of pool){ if(c>=need[lv]) break; if(used.has(q.key)) continue; const k = q.lid+q.g; per[k] = per[k]||0; if(per[k] > Math.ceil(need[lv]/ (sel.length*2))+guard/20) continue; used.add(q.key); chosen.push(q); per[k]++; c++; } if(guard>40) break; } });
      if(chosen.length<n){ for(const q of shuf(P.Q.filter(q=>sel.includes(q.lid)&&!used.has(q.key)),r)){ if(chosen.length>=n) break; chosen.push(q); } }
      const gl = {}; chosen.forEach(q=>{ const k = q.lid+" — "+q.gname; gl[k] = gl[k]||{know:0,apply:0,reason:0}; gl[k][q.lvl]++; });
      const form = (seed) => { const rr = rng(seed); return shuf(chosen, rr).map(q => { const sh = shuf(q.o.map((x,i)=>({x,i})), rr); return { q:q.q, o:sh.map(z=>z.x.t), a:sh.findIndex(z=>z.i===q.a), src:q.key }; }); };
      const FA = form(101), FB = form(202);
      const sheet = (F, name) => `<div class="exs"><header><b>${esc(CUR.school.name)}</b><span>${esc(CUR.school.subject)} · ${esc(CUR.school.grade)} · ${esc(CUR.school.term)}</span><h3>${esc(title)} — النموذج ${name}</h3><p>الاسم: ................................ الشعبة: ........ الرقم: ......... الدرجة: ...... / ${ar(F.length)}</p></header><ol>${F.map(q=>`<li><p>${esc(q.q)}</p><ul>${q.o.map((o,k)=>`<li>${L4[k]}) ${esc(o)}</li>`).join("")}</ul></li>`).join("")}</ol></div>`;
      const key = (F, name) => `<div class="exk"><b>مفتاح النموذج ${name}:</b> ${F.map((q,i)=>`${ar(i+1)}) ${L4[q.a]}`).join(" · ")}</div>`;
      out.innerHTML = `<div class="ccard glass"><h3>جدول المواصفات</h3><div class="scroll"><table class="rt"><thead><tr><th>الدرس — الهدف</th><th>معرفة</th><th>تطبيق</th><th>استدلال</th><th>المجموع</th></tr></thead><tbody>${Object.keys(gl).map(k=>`<tr><td>${esc(k)}</td><td>${ar(gl[k].know)}</td><td>${ar(gl[k].apply)}</td><td>${ar(gl[k].reason)}</td><td>${ar(gl[k].know+gl[k].apply+gl[k].reason)}</td></tr>`).join("")}<tr><th>المجموع</th><th>${ar(chosen.filter(q=>q.lvl==="know").length)}</th><th>${ar(chosen.filter(q=>q.lvl==="apply").length)}</th><th>${ar(chosen.filter(q=>q.lvl==="reason").length)}</th><th>${ar(chosen.length)}</th></tr></tbody></table></div></div>${sheet(FA,"أ")}${key(FA,"أ")}<div class="pb"></div>${sheet(FB,"ب")}${key(FB,"ب")}`;
      const pr = app.querySelector(".pr"); pr.disabled = false; pr.onclick = () => window.print();
    };
  };

  /* ---------- تحليل النتائج والخطط العلاجية ---------- */
  const GROUPS = [["علاجي","أقل من ٥٠٪",0,50,"إعادة شرح المفاهيم الأساسية بالأمثلة والصور، ثم تدريب موجّه في مجموعة صغيرة مع المعلم، وبطاقات المصطلحات وتصحيح الأخطاء الشائعة."],["دعم","٥٠–٧٤٪",50,75,"حل أسئلة متدرجة مع تلميحات، وعمل في أزواج مع زميل متمكن، ومراجعة دفتر الأخطاء في صفحة التدريب."],["أساسي","٧٥–٨٩٪",75,90,"أسئلة تطبيق وتعليل متنوعة، وبطاقة خروج في نهاية الحصة لتثبيت المفاهيم."],["إثرائي","٩٠٪ فأكثر",90,101,"مهام استدلال وتفكير ناقد، وأن يقدّم الطالب جزءًا من الشرح للصف (المعلم الصغير)."]];
  S.pages.analysis = async () => {
    const app = $("#app"); const res = S.store.get("results", []); const show = S.store.get("class:show", false);
    const rows = res.filter(r=>r.ok!==false).map(r => ({ sec:r.sec, num:r.num, id:r.id, pct:Math.round(100*r.score/r.total) }));
    const gs = GROUPS.map(g => ({ g, list: rows.filter(r=>r.pct>=g[2] && r.pct<g[3]) }));
    app.innerHTML = page("تحليل النتائج والخطط العلاجية","المصادر: نتائج الواجبات المستلمة برمز QR، ومصفوفة إجابات تلصقها بنفسك لتحليل الأسئلة.",
      `<div class="ccard glass"><h3>١. مجموعات الطلاب من النتائج المستلمة</h3>${rows.length?`<div class="gcards">${gs.map(({g,list})=>`<div class="gc"><b>${g[0]} <small>${g[1]}</small></b><p class="gn">${ar(list.length)}</p><p class="mute">${list.map(r=>esc(r.sec+"-"+ar(r.num))).slice(0,30).join("، ")||"—"}</p><details><summary>الخطة العلاجية</summary><p>${g[4]}</p></details></div>`).join("")}</div>`:`<p class="mute">لا نتائج مستلمة بعد. استلمها من صفحة <a href="#class">سجل الصف</a>.</p>`}</div>
      <div class="ccard glass"><h3>٢. تحليل الأسئلة من مصفوفة إجابات</h3><p class="mute">ألصق جدولًا: السطر الأول «مفتاح» ثم الإجابات الصحيحة (أ ب ج د)، وكل سطر بعده: رقم الطالب ثم إجاباته. الفواصل: فاصلة أو مسافة. لا تكتب أسماء.</p>
      <textarea class="field mx" rows="8" placeholder="مفتاح, أ, ب, ج, د&#10;1, أ, ب, ج, ج&#10;2, أ, أ, ج, د"></textarea><div class="acts"><button class="btn pri an">حلّل</button><button class="btn smp">مثال تجريبي</button></div><div class="anout"></div></div>${noteLocal}`);
    app.querySelector(".smp").onclick = () => { const r = rng(5); const key = ["أ","ب","ج","د","ب","أ"]; let t = "مفتاح,"+key.join(","); for(let i=1;i<=24;i++){ const sk = r(); t += "\n"+i+","+key.map((k,j)=> r()<(.35+sk*.6-j*.05) ? k : L4[Math.floor(r()*4)]).join(","); } app.querySelector(".mx").value = t; };
    app.querySelector(".an").onclick = () => { const lines = app.querySelector(".mx").value.split(/\r?\n/).map(l=>l.split(/[,\t;]|\s{2,}/).map(x=>x.trim()).filter(Boolean)).filter(a=>a.length>2); const kr = lines.find(a=>a[0]==="مفتاح"); const out = app.querySelector(".anout");
      if(!kr){ out.innerHTML = "<p>أضف سطر «مفتاح» أولًا.</p>"; return; } const key = kr.slice(1), st = lines.filter(a=>a!==kr).map(a=>({ id:a[0], ans:a.slice(1) })); if(st.length<6){ out.innerHTML = "<p>أضف ٦ طلاب على الأقل.</p>"; return; }
      st.forEach(s => s.sc = key.reduce((t,k,i)=>t+(s.ans[i]===k?1:0),0)); const sorted = st.slice().sort((a,b)=>b.sc-a.sc), c = Math.max(1,Math.round(st.length*.27)), up = sorted.slice(0,c), lo = sorted.slice(-c);
      const items = key.map((k,i)=>{ const ok = st.filter(s=>s.ans[i]===k).length, p = ok/st.length, d = (up.filter(s=>s.ans[i]===k).length - lo.filter(s=>s.ans[i]===k).length)/c; const cnt = {}; L4.forEach(l=>cnt[l]=st.filter(s=>s.ans[i]===l).length); return { i, p, d, cnt, k }; });
      const diffL = p => p>=.85?"سهل جدًا":p>=.65?"سهل":p>=.35?"متوسط":p>=.15?"صعب":"صعب جدًا";
      out.innerHTML = `<div class="scroll"><table class="rt"><thead><tr><th>السؤال</th><th>السهولة</th><th>التصنيف</th><th>التمييز</th><th>الحكم</th><th>اختيار كل بديل (أ ب ج د)</th><th>ملاحظة المشتتات</th></tr></thead><tbody>${items.map(x=>{ const bad = L4.filter(l=>l!==x.k); const dead = bad.filter(l=>x.cnt[l]===0); return `<tr><td>${ar(x.i+1)}</td><td>${ar(Math.round(x.p*100))}٪</td><td>${diffL(x.p)}</td><td>${ar(x.d.toFixed(2))}</td><td>${x.d<.2?"ضعيف، راجع السؤال":x.d<.4?"مقبول":"جيد"}</td><td>${L4.map(l=>(l===x.k?"✓":"")+ar(x.cnt[l])).join(" · ")}</td><td>${dead.length?"لم يختره أحد: "+dead.join("، "):"—"}</td></tr>`; }).join("")}</tbody></table></div>
        <h4>مستويات الطلاب</h4><div class="gcards">${GROUPS.map(g=>{ const l = st.filter(s=>{ const p = 100*s.sc/key.length; return p>=g[2]&&p<g[3]; }); return `<div class="gc"><b>${g[0]} <small>${g[1]}</small></b><p class="gn">${ar(l.length)}</p><p class="mute">${l.map(s=>esc(s.id)).join("، ")||"—"}</p></div>`; }).join("")}</div><div class="acts"><button class="btn csvx">تصدير CSV</button></div>`;
      out.querySelector(".csvx").onclick = () => dl("تحليل-الأسئلة.csv", "السؤال,السهولة,التمييز\n"+items.map(x=>`${x.i+1},${x.p.toFixed(2)},${x.d.toFixed(2)}`).join("\n"), "text/csv"); };
  };

  /* ---------- خطط الدروس ---------- */
  S.pages.plans = async (args) => {
    const rows = CUR.lessons.map(l => { const u = S.unitMeta(l.unit); return `<tr><td>${esc(l.code)} ج${ar(l.part)}</td><td>${esc(l.title)}</td><td>${esc(u.title)}</td><td>ص${esc(l.pages)}</td><td><span class="mut">خطة_${l.id}.docx — ملف مرفق خارج الصفحة</span></td></tr>`; }).join("");
    $("#app").innerHTML = page("خطط الدروس","عشرون خطة Word قابلة للتعديل، مملوءة داخل خانات قالب المدرسة نفسه: أهداف سلوكية قابلة للقياس، وإجراءات كل هدف، وأسئلة التقويم من المذكرة.",
      `<div class="scroll"><table class="rt"><thead><tr><th>الدرس</th><th>العنوان</th><th>الفصل</th><th>الكتاب</th><th>الملف</th></tr></thead><tbody>${rows}</tbody></table></div>
      <div class="ccard glass"><h3>ملاحظات</h3><ul class="pl"><li>الخطط لا تحتوي أي بيانات طلاب.</li><li>الخطط مبنية خارج المتصفح على قالب المدرسة، وليست مولَّدة داخل المنصة. للتعديل افتح الملف في Word.</li><li>راجع ملف NEEDS_TEACHER_REVIEW.md لما يحتاج تأكيدك.</li></ul></div>`);
  };

  /* ---------- مركز المعلم ---------- */
  S.pages.teacher = async () => {
    const res = S.store.get("results", []), R = S.roster.all(), size = (() => { let n = 0; S.store.keys().forEach(k=>{ try{ n += (localStorage.getItem("sci7s:"+k)||"").length; }catch(e){} }); return Math.round(n/1024); })();
    const T = [["#class","سجل الصف","نقاط، طالب عشوائي، استلام النتائج بـQR"],["#analysis","التحليل","مستويات الطلاب وسهولة الأسئلة وتمييزها"],["#exam","صانع الاختبارات","جدول مواصفات ونموذجان ومفتاح"],["#studio","استوديو المعلم","مجموعات أسئلتك بنفسك"],["#plans","خطط الدروس","عشرون خطة Word"],["#practice","التدريب","ما يراه الطالب لمراجعته"],["#ready","تجهيز العرض دون إنترنت","قبل الحصة"],["#tguide","دليل المعلم","خطوات لكل قسم"]];
    $("#app").innerHTML = page("مركز المعلم","كل أدوات المعلم وحالة بيانات هذا الجهاز في مكان واحد.",
      `<div class="tgrid">${T.map(([h,t,d])=>`<a class="tl ready" href="${h}"><b>${t}</b><span>${d}</span></a>`).join("")}</div>
      <div class="ccard glass"><h3>حالة البيانات على هذا الجهاز</h3><ul class="pl"><li>نتائج مستلمة: ${ar(res.length)}</li><li>قوائم أسماء محفوظة: ${Object.keys(R).length?ar(Object.keys(R).length)+" شعبة (على هذا الجهاز وحده)":"لا توجد"}</li><li>حجم بيانات المنصة: نحو ${ar(size)} ك.ب</li></ul>
      <div class="acts"><button class="btn pri bk">نسخة احتياطية (JSON)</button><label class="btn">استعادة نسخة<input type="file" accept=".json" class="sr rs"></label><button class="btn warm wp">حذف كل بيانات المنصة من هذا الجهاز</button></div></div>`);
    $(".bk").onclick = () => dl("نسخة-المنصة-"+new Date().toISOString().slice(0,10)+".json", JSON.stringify(S.store.backup()), "application/json");
    $(".rs").onchange = e => { const f = e.target.files[0]; if(!f) return; const r = new FileReader(); r.onload = () => { try{ S.store.restore(JSON.parse(r.result)); S.toast("تمت الاستعادة"); S.pages.teacher(); }catch(err){ S.toast("ملف غير صالح"); } }; r.readAsText(f,"utf-8"); };
    $(".wp").onclick = async () => { if(await S.confirm("سيُحذف كل ما حفظته المنصة على هذا الجهاز (أسماء ونتائج ونقاط). تابع؟","احذف الكل")){ S.store.keys().forEach(k=>S.store.del(k)); S.toast("تم الحذف"); S.pages.teacher(); } };
  };
  S.pages.collect = async () => { await S.pages.class(); const h = document.querySelectorAll(".ccard h3"); h.forEach(x=>{ if(/استلام/.test(x.textContent)) x.scrollIntoView(); }); };

  /* ---------- صفحات الإرشاد ---------- */
  S.pages.how = async () => { $("#app").innerHTML = page("كيف تُستخدم المنصة","","<div class='cgrid'><div class='ccard glass'><h3>للمعلم</h3><ol class='pl'><li>افتح الدرس التفاعلي من بطاقة الدرس في الرئيسية وشغّله على جهاز العرض.</li><li>استخدم الواجبين وبنك الأسئلة بعد الحصة، واطلب من الطلاب بطاقة النتيجة.</li><li>استلم البطاقات من «سجل الصف» وحلّلها من «التحليل».</li><li>ابنِ اختبارك من «صانع الاختبارات».</li></ol></div><div class='ccard glass'><h3>للطالب</h3><ol class='pl'><li>اختر الدرس ثم الملخص أو الواجب.</li><li>اختر شعبتك ثم رقمك في الكشف، ولا نطلب اسمك.</li><li>تدرّب من صفحة «التدريب» وراجع أخطاءك.</li><li>أرسل بطاقة النتيجة لمعلمك.</li></ol></div><div class='ccard glass'><h3>لولي الأمر</h3><ol class='pl'><li>تعمل المنصة على الجوال والحاسوب دون حساب.</li><li>النتائج والنقاط تُحفظ على جهاز ابنك فقط.</li><li>يمكنك مراجعة ملخصات الدروس وأسئلة التدريب معه.</li></ol></div></div>"); };
  S.pages.tguide = async () => { $("#app").innerHTML = page("دليل المعلم","خطوات لكل قسم.",`<div class="ccard glass"><ol class="pl"><li><b>الدروس:</b> كل درس ملف HTML واحد يعمل دون إنترنت: اختصارات اللوحة: ← → للتنقل، M خريطة الدرس، T المؤقت، E تعديل الشريحة.</li><li><b>الواجبات:</b> محاولتان، تغذية راجعة لكل سؤال، وبطاقة نتيجة برمز QR.</li><li><b>سجل الصف:</b> استورد ملف الأسماء مرة واحدة؛ يبقى على جهازك.</li><li><b>التحليل:</b> ألصق مصفوفة الإجابات (أرقام لا أسماء).</li><li><b>الاختبارات:</b> اختر الدروس والأوزان؛ يُبنى نموذجان.</li><li><b>إضافة درس جديد:</b> انسخ ملف tools/src/L02.txt، عدّل الأسئلة، شغّل <code>python3 tools/bankgen.py Lxx</code> ثم <code>python3 tools/bankcheck.py Lxx</code>، وأضف الرمز في CUR.banks داخل js/curriculum.js.</li><li><b>النسخ الاحتياطي:</b> من مركز المعلم.</li></ol></div>`); };
  S.pages.ready = async () => { $("#app").innerHTML = page("تجهيز العرض دون إنترنت","قبل الحصة بساعة افتح الدروس التي ستعرضها مرة واحدة ثم اختبر قطع الشبكة.",`<div class="ccard glass"><ol class="pl"><li>افتح هذه الصفحة بالإنترنت وانتظر حتى تظهر عبارة «جاهز».</li><li>افتح كل درس ستعرضه مرة واحدة.</li><li>اقطع الإنترنت وأعد تحميل الصفحة؛ يجب أن تعمل.</li><li>جرّب الصوت والمؤقت على جهاز العرض.</li></ol><div class="acts"><button class="btn pri pre">حمّل ملفات المنصة للعمل دون إنترنت</button></div><p class="mute prs" aria-live="polite"></p></div>`);
    $(".pre").onclick = async () => { const s = $(".prs"); if(!("serviceWorker" in navigator)){ s.textContent = "المتصفح لا يدعم العمل دون إنترنت هنا."; return; } try{ const reg = await navigator.serviceWorker.register("sw.js"); await navigator.serviceWorker.ready; const c = await caches.open("sci7-lessons"); let n = 0; const files = CUR.lessons.map(l=>l.file||"").filter(Boolean); for(const f of files){ try{ await c.add(f); n++; s.textContent = "جاري التحميل: "+ar(n)+" من "+ar(files.length); }catch(e){} } s.textContent = "جاهز: حُمّل "+ar(n)+" درسًا."; }catch(e){ s.textContent = "تعذّر التسجيل: "+e.message; } }; };
})();
