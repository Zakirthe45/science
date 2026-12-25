/* ===== محرك الشرائح العام — لا يحتوي أي محتوى علمي =====
   المحتوى يأتي من data/Lxx.js (الشرائح)، gm/Lxx.js (بنك الأسئلة)، illus/Lxx.js (الرسوم والمحاكاة) */
(function(){
  const S = window.SCI, esc = S.esc, ar = S.ar;
  const T = S.types = {};
  let D = null; // حالة العرض الحالي

  /* ---------- أدوات مساعدة ---------- */
  const getP = (o, p) => p.split(".").reduce((a,k)=>a==null?a:a[k], o);
  const setP = (o, p, v) => { const ks=p.split("."); let a=o; ks.slice(0,-1).forEach(k=>{ if(a[k]==null) a[k]={}; a=a[k]; }); a[ks[ks.length-1]]=v; };
  const clone = o => JSON.parse(JSON.stringify(o));
  const E = (p, txt, tag="span", cls="") => `<${tag} class="${cls}" data-e="${p}">${txt==null?"":txt}</${tag}>`; // نص قابل للتعديل
  S.E = E;
  const icon = n => { if(!n) return ""; const I = (S.illus[D.L.id]||{}).icons||{}; return I[n] ? I[n]() : n; };
  S.icon = icon;
  const bank = id => (S.banks[D.L.id]||{}).q.find(q=>q.id===id);
  S.qById = (lid, id) => (S.banks[lid]||{q:[]}).q.find(q=>q.id===id);

  /* ---------- حالة التعديل (محفوظة محليًا) ---------- */
  const edKey = () => "edit:"+D.L.id;
  const edGet = () => S.store.get(edKey(), { del:[], ord:{}, f:{}, img:{} });
  const edSet = st => { D.undo.push(JSON.stringify(edGet())); D.redo=[]; S.store.set(edKey(), st); };
  function applyEdits(s){
    const st = edGet(), o = clone(s), f = st.f[s.id]||{}, im = st.img[s.id]||{};
    Object.keys(f).forEach(p => setP(o, p, f[p]));
    Object.keys(im).forEach(p => setP(o, p, im[p]));
    return o;
  }
  function computeOrder(){
    const st = edGet(), mode = D.mode;
    let base = (mode==="s" && D.L.scOrder) ? D.L.scOrder.slice() : D.L.slides.map(s=>s.id);
    if(st.ord[mode]) base = st.ord[mode].filter(id=>base.includes(id)).concat(base.filter(id=>!st.ord[mode].includes(id)));
    return base.filter(id => !st.del.includes(id));
  }
  const slideById = id => D.L.slides.find(s=>s.id===id);

  /* ---------- النقاط والفرق ---------- */
  const scKey = () => "scores:"+D.L.id;
  function scores(){ return S.store.get(scKey(), Object.fromEntries(COMMON.teams.map(t=>[t.id,0]))); }
  function award(n, why){
    const sc = scores(); sc[D.team] = (sc[D.team]||0) + n; S.store.set(scKey(), sc);
    const t = COMMON.teams.find(x=>x.id===D.team);
    renderScores(); if(n>0){ S.sound.ok(); burst(); S.toast(`+${ar(n)} لفريق ${t.name}${why?" — "+why:""}`); }
  }
  function burst(){
    const st = S.$(".stage-wrap"); if(!st || document.documentElement.dataset.motion==="off") return;
    for(let i=0;i<18;i++){ const p=document.createElement("i"); p.className="spark"; p.style.setProperty("--x",(Math.random()*2-1)*40+"cqw"); p.style.setProperty("--y",(-Math.random()*30-5)+"cqw"); p.style.setProperty("--h",Math.floor(Math.random()*360)); st.appendChild(p); setTimeout(()=>p.remove(),1100); }
  }

  /* ---------- مكوّنات مشتركة للشرائح ---------- */
  const fig = (f, p="fig") => !f ? "" : `<figure class="fig st">${f.svg ? `<div class="svgw">${S.illus[D.L.id][f.svg] ? S.illus[D.L.id][f.svg]() : ""}</div>` : f.video ? `<video controls preload="metadata" playsinline poster="${esc(f.poster||"")}" src="${esc(f.video)}"></video>` : `<img data-ei="${p}.img" src="${esc(f.img)}" alt="${esc(f.alt||f.cap||"")}" loading="lazy">`}${f.cap?`<figcaption>${E(p+".cap",f.cap)}${f.src?` <small class="src">${esc(f.src)}</small>`:""}</figcaption>`:""}</figure>`;
  S.fig = fig;
  const revealCard = (c, p, i) => `<div class="card st rvc" style="--i:${i}"><button class="rvh" aria-expanded="false">${c.ic?`<span class="ic">${icon(c.ic)}</span>`:""}${E(p+".h",c.h,"b")}<span class="tap">اضغط للكشف</span></button><div class="rvb">${E(p+".t",c.t,"p")}</div></div>`;
  const strip = s => {
    const o = [];
    if(s.life) o.push(`<div class="pill life st"><b>من حياتنا</b>${E("life",s.life,"span")}</div>`);
    if(s.mis) o.push(`<div class="pill mis st"><b>انتبه!</b><span><s>${E("mis.wrong",s.mis.wrong)}</s> ← ${E("mis.right",s.mis.right)}</span></div>`);
    if(s.quick) o.push(`<div class="pill quick st"><b>سؤال سريع</b><span>${E("quick.q",s.quick.q)}</span><button class="btn sm qa">الإجابة</button><span class="qans" hidden>${E("quick.a",s.quick.a)}</span></div>`);
    return o.length ? `<div class="strip">${o.join("")}</div>` : "";
  };
  const head = s => `<header class="sh st"><h2>${E("title",s.title)}</h2>${s.lead?E("lead",s.lead,"p","lead"):""}</header>`;
  S.head = head;

  /* سؤال اختيار من متعدد بتغذية راجعة لكل خيار (يستعمله أكثر من نوع) */
  S.mcq = (el, q, opts={}) => {
    const letters = ["أ","ب","ج","د"];
    el.innerHTML = `<div class="mcq"><p class="q">${esc(q.q)}</p><div class="opts">${q.o.map((o,i)=>`<button class="opt" data-i="${i}"><span class="l">${letters[i]}</span><span>${esc(o.t)}</span></button>`).join("")}</div><div class="fb" aria-live="polite"></div>${q.hint?`<button class="btn sm ghost hint">تلميح</button>`:""}</div>`;
    const fb = el.querySelector(".fb");
    el.querySelector(".hint")?.addEventListener("click", e => { fb.innerHTML = `<p class="hintt"><b>تلميح:</b> ${esc(q.hint)}</p>`; fb.className="fb hint-on"; });
    let done = false;
    el.querySelectorAll(".opt").forEach(b => b.addEventListener("click", () => {
      if(done) return; const i = +b.dataset.i, ok = i===q.a;
      b.classList.add(ok?"right":"wrong");
      if(ok){ done = true; el.querySelectorAll(".opt").forEach(x=>x.disabled=true);
        fb.className="fb good"; fb.innerHTML = `<b>إجابة صحيحة</b><p>${esc(q.x)}</p>`; opts.onRight && opts.onRight(q, !el.dataset.miss); }
      else { el.dataset.miss = "1"; S.sound.bad(); b.disabled = true; fb.className="fb badf"; fb.innerHTML = `<b>ليست هذه</b><p>${esc(q.o[i].w||"")}</p>`; opts.onWrong && opts.onWrong(q, i);
        if(opts.single){ done = true; el.querySelectorAll(".opt").forEach(x=>{ x.disabled=true; if(+x.dataset.i===q.a) x.classList.add("right"); }); fb.innerHTML += `<p class="x2">الصحيحة: ${esc(q.o[q.a].t)} — ${esc(q.x)}</p>`; } }
    }));
  };

  /* ---------- أنواع الشرائح ---------- */
  T.story = { html: s => `<div class="sl story">${s.scene?`<div class="scene">${S.illus[D.L.id][s.scene]()}</div>`:""}<div class="storyb glass st">${s.kicker?`<span class="kick">${E("kicker",s.kicker)}</span>`:""}<h2>${E("title",s.title)}</h2>${s.lines.map((l,i)=>E("lines."+i,l,"p","stp line")).join("")}${s.ask?`<p class="ask stp">${E("ask",s.ask)}</p>`:""}</div></div>` };

  const arrOf = v => typeof v === "string" ? (S.illus[D.L.id][v]||[]) : v;
  T.cipher = {
    html: s => { const key = arrOf(s.key), code = arrOf(s.code); return `<div class="sl cipher">${head(s)}<div class="ckey glass st"><b>مفتاح الشيفرة</b><div class="keys">${key.map(k=>`<span class="k"><i>${k.sym}</i>=<b>${esc(k.ch)}</b></span>`).join("")}</div></div><div class="tiles st">${code.map((c,i)=>`<button class="tile" data-ch="${esc(c.ch)}" aria-label="رمز ${i+1}"><i>${c.sym}</i><b></b></button>`).join("")}</div><div class="crow st"><button class="btn pri reveal-all">اكشف الكلمة</button><span class="cans" hidden>${E("answer",s.answer,"b")}</span></div></div>`; },
    mount(el){ el.querySelectorAll(".tile").forEach(t=>t.addEventListener("click",()=>{ t.classList.add("on"); t.querySelector("b").textContent=t.dataset.ch; S.sound.pop(); }));
      el.querySelector(".reveal-all").addEventListener("click",()=>{ el.querySelectorAll(".tile").forEach((t,i)=>setTimeout(()=>{t.classList.add("on");t.querySelector("b").textContent=t.dataset.ch;S.sound.pop();},i*120)); setTimeout(()=>{ el.querySelector(".cans").hidden=false; S.sound.win(); }, el.querySelectorAll(".tile").length*120+200); }); }
  };

  T.cover = { html: s => { const m = S.lessonMeta(D.L.id), u = S.unitMeta(m.unit);
    return `<div class="sl cover">${s.scene?`<div class="scene">${S.illus[D.L.id][s.scene]()}</div>`:""}<div class="covb st"><span class="kick">الفصل ${ar(u.n)}: ${esc(u.title)} · الدرس ${esc(m.code)} · الجزء ${m.part===1?"الأول":"الثاني"}</span><h1>${E("title",s.title)}</h1>${s.sub?E("sub",s.sub,"p","sub"):""}<p class="cred">${esc(CUR.school.credit)} – ${esc(CUR.school.name)}</p><p class="cred2">${esc(CUR.school.subject)} · ${esc(CUR.school.grade)} · ${esc(CUR.school.term)}</p></div></div>`; } };

  T.goals = { html: s => `<div class="sl goals">${head(s)}<ol class="gl">${s.items.map((g,i)=>`<li class="st" style="--i:${i}"><span class="gn">${ar(i+1)}</span><div>${E("items."+i+".t",g.t,"p")}<small>${esc(g.k||"")}</small></div></li>`).join("")}</ol>${s.note?`<p class="gnote st">${E("note",s.note)}</p>`:""}</div>` };

  T.predict = {
    html: s => `<div class="sl predict">${head(s)}<div class="pgrid"><div class="pq"><div class="opts big st">${s.opts.map((o,i)=>`<button class="opt vote" data-i="${i}"><span class="l">${["أ","ب","ج","د"][i]}</span>${E("opts."+i,o)}<em class="cnt">٠</em></button>`).join("")}</div><p class="hintline st">صوّتوا برفع الأيدي، والمعلم يضغط الخيار لتسجيل عدد الأصوات</p><button class="btn pri st reveal">اكشف النتيجة</button><div class="card good-c pres" hidden>${E("result",s.result,"p")}</div></div><div class="pside st"><div class="pimg">${s.img?fig(s.img,"img"):""}</div><div class="pvid" hidden>${s.video?fig({video:s.video,poster:s.poster,cap:s.vcap},"vid"):""}</div></div></div></div>`,
    mount(el, s){ el.querySelectorAll(".vote").forEach(b=>b.addEventListener("click",()=>{ const c=b.querySelector(".cnt"); c.textContent=ar(+S.en(c.textContent)+1); S.sound.tick(); }));
      el.querySelector(".reveal").addEventListener("click",()=>{ el.querySelector(".pres").hidden=false; el.querySelector(".pq").classList.add("done"); if(s.video){ el.querySelector(".pimg").hidden=true; el.querySelector(".pvid").hidden=false; } el.querySelectorAll(".vote")[s.ok]?.classList.add("right"); el.querySelector(".reveal").hidden=true; S.sound.ok(); }); }
  };

  T.explain = { html: s => `<div class="sl explain ${s.layout||""}">${head(s)}<div class="exg"><div class="exc">${(s.cards||[]).map((c,i)=>revealCard(c,"cards."+i,i)).join("")}${s.def?`<div class="def st">${E("def.h",s.def.h,"b")}<span>${E("def.t",s.def.t)}</span></div>`:""}</div>${fig(s.fig)}</div>${strip(s)}</div>` };

  T.compare = {
    html: s => `<div class="sl compare">${head(s)}<div class="cmp st"><div class="ch"></div>${s.cols.map((c,i)=>`<div class="ch c${i}">${icon(c.ic)}${E("cols."+i+".h",c.h,"b")}</div>`).join("")}${s.rows.map((r,ri)=>`<button class="rh" data-r="${ri}">${E("rows."+ri+".k",r.k,"b")}<span class="tap">اكشف</span></button>${r.v.map((v,ci)=>`<div class="cv c${ci}" data-r="${ri}">${E("rows."+ri+".v."+ci,v)}</div>`).join("")}`).join("")}</div>${strip(s)}</div>`,
    mount(el){ el.querySelectorAll(".rh").forEach(b=>b.addEventListener("click",()=>{ el.querySelectorAll(`.cv[data-r="${b.dataset.r}"]`).forEach(x=>x.classList.add("on")); b.classList.add("on"); S.sound.pop(); })); }
  };

  T.sim = { html: s => `<div class="sl sim">${head(s)}<div class="simw st" data-sim="${s.sim}"></div>${strip(s)}</div>`,
    mount(el, s, ctx){ const f = S.sims[D.L.id][s.sim]; if(f) f(el.querySelector(".simw"), ctx, s); } };

  /* تصنيف في أعمدة: اضغط البطاقة ثم العمود، أو اسحبها */
  T.sortcols = {
    html: s => `<div class="sl sortcols">${head(s)}<div class="pool st">${S.shuffle(s.items.map((it,i)=>({...it,i}))).map(it=>`<button class="itm" data-i="${it.i}" data-k="${it.k}">${it.svg?S.illus[D.L.id][it.svg]():""}<span>${esc(it.t)}</span></button>`).join("")}</div><div class="cols st">${s.cols.map(c=>`<div class="col" data-k="${c.k}" role="button" tabindex="0"><h3>${esc(c.label)}</h3><div class="drop"></div></div>`).join("")}</div><div class="crow st"><button class="btn pri chk">تحقّق</button><p class="fbl" aria-live="polite"></p></div></div>`,
    mount(el, s){
      let sel = null;
      const pick = b => { el.querySelectorAll(".itm").forEach(x=>x.classList.remove("sel")); sel=b; b.classList.add("sel"); };
      el.querySelectorAll(".itm").forEach(b=>{ b.addEventListener("click",()=>pick(b)); b.draggable=true; b.addEventListener("dragstart",e=>{ pick(b); e.dataTransfer.setData("text","x"); }); });
      el.querySelectorAll(".col").forEach(c=>{
        const put = () => { if(!sel) return; c.querySelector(".drop").appendChild(sel); sel.classList.remove("sel","right","wrong"); sel=null; S.sound.pop(); };
        c.addEventListener("click",put); c.addEventListener("keydown",e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); put(); } });
        c.addEventListener("dragover",e=>e.preventDefault()); c.addEventListener("drop",e=>{ e.preventDefault(); put(); });
      });
      el.querySelector(".chk").addEventListener("click",()=>{
        let ok=0, n=0, msgs=[];
        el.querySelectorAll(".col").forEach(c=>c.querySelectorAll(".itm").forEach(b=>{ n++; const good=b.dataset.k===c.dataset.k; b.classList.toggle("right",good); b.classList.toggle("wrong",!good); if(good) ok++; else { const it=s.items[+b.dataset.i]; if(it.why) msgs.push(it.why); } }));
        const left = el.querySelectorAll(".pool .itm").length;
        const fb = el.querySelector(".fbl");
        fb.innerHTML = left ? `بقيت ${ar(left)} بطاقات لم تُصنّف بعد.` : ok===n ? `<b class="okc">ممتاز! ${ar(ok)} من ${ar(n)} صحيحة.</b>` : `<b>${ar(ok)} من ${ar(n)} صحيحة.</b> ${msgs.slice(0,2).map(esc).join(" — ")}`;
        if(!left && ok===n){ award(s.pts||3, "تصنيف صحيح كامل"); } else if(!left) S.sound.bad();
      });
    }
  };

  /* مطابقة: اختر من اليمين ثم من اليسار */
  T.match = {
    html: s => { const R = S.shuffle(s.pairs.map((p,i)=>({t:p.b,i})));
      return `<div class="sl match">${head(s)}<div class="mgrid st"><div class="mcol">${s.pairs.map((p,i)=>`<button class="mi a" data-i="${i}">${p.asvg?S.illus[D.L.id][p.asvg]():""}<span>${esc(p.a)}</span></button>`).join("")}</div><div class="mcol">${R.map(r=>`<button class="mi b" data-i="${r.i}"><span>${esc(r.t)}</span></button>`).join("")}</div></div><p class="fbl st" aria-live="polite">اختر بطاقة من العمود الأيمن، ثم ما يناسبها من الأيسر.</p></div>`; },
    mount(el, s){
      let a=null, done=0, miss=0; const hues=[195,28,280,140,350,50];
      el.querySelectorAll(".mi.a").forEach(b=>b.addEventListener("click",()=>{ if(b.classList.contains("ok")) return; el.querySelectorAll(".mi.a").forEach(x=>x.classList.remove("sel")); a=b; b.classList.add("sel"); }));
      el.querySelectorAll(".mi.b").forEach(b=>b.addEventListener("click",()=>{
        if(!a||b.classList.contains("ok")) return; const fb=el.querySelector(".fbl"), p=s.pairs[+a.dataset.i];
        if(a.dataset.i===b.dataset.i){ const h=hues[done%hues.length]; [a,b].forEach(x=>{x.classList.add("ok");x.classList.remove("sel");x.style.setProperty("--h",h);}); done++; S.sound.ok(); fb.innerHTML=`<b class="okc">صحيح:</b> ${esc(p.why||"")}`; a=null;
          if(done===s.pairs.length) award(miss?2:3, "مطابقة كاملة"); }
        else { miss++; S.sound.bad(); b.classList.add("shake"); setTimeout(()=>b.classList.remove("shake"),500); fb.innerHTML=`<b>ليست مطابقة.</b> ${esc(p.hint||"فكّر في نوع الشحنتين.")}`; }
      }));
    }
  };

  /* رمية نظيفة: بطاقة تظهر، ارمها في السلة الصحيحة */
  T.basket = {
    html: s => `<div class="sl basket">${head(s)}<div class="bk st"><button class="bas b0" data-k="${s.bins[0].k}">${icon(s.bins[0].ic)}<b>${esc(s.bins[0].label)}</b><em>٠</em></button><div class="ball-zone"><div class="ball" aria-live="polite"></div><p class="fbl"></p></div><button class="bas b1" data-k="${s.bins[1].k}">${icon(s.bins[1].ic)}<b>${esc(s.bins[1].label)}</b><em>٠</em></button></div><p class="prog st"></p></div>`,
    mount(el, s){
      const items = S.shuffle(s.items); let i=0, good=0;
      const ball = el.querySelector(".ball"), fb = el.querySelector(".fbl"), prog = el.querySelector(".prog");
      const show = () => { if(i>=items.length){ ball.innerHTML=`<b>انتهت الرميات: ${ar(good)} من ${ar(items.length)}</b>`; if(good>=items.length-1) award(good===items.length?3:2,"رمية نظيفة"); return; }
        ball.className="ball in"; ball.innerHTML=`${items[i].svg?S.illus[D.L.id][items[i].svg]():""}<span>${esc(items[i].t)}</span>`; prog.textContent=`البطاقة ${ar(i+1)} من ${ar(items.length)}`; };
      el.querySelectorAll(".bas").forEach(b=>b.addEventListener("click",()=>{
        if(i>=items.length) return; const it=items[i], ok=b.dataset.k===it.k;
        ball.className="ball fly "+(b.classList.contains("b0")?"to0":"to1");
        if(ok){ good++; const e=b.querySelector("em"); e.textContent=ar(+S.en(e.textContent)+1); S.sound.ok(); fb.innerHTML=`<b class="okc">صحيح</b> ${esc(it.why||"")}`; } else { S.sound.bad(); fb.innerHTML=`<b>خطأ</b> ${esc(it.why||"")}`; }
        i++; setTimeout(show, 650);
      }));
      show();
    }
  };

  /* اكتشف الخطأ */
  T.verify = {
    html: s => `<div class="sl verify">${head(s)}<div class="vgrid st">${s.items.map((it,i)=>`<button class="vi" data-i="${i}">${it.svg?`<div class="svgw">${S.illus[D.L.id][it.svg]()}</div>`:""}${E("items."+i+".t",it.t,"p")}<span class="stamp"></span></button>`).join("")}</div><p class="fbl st" aria-live="polite">ابحث عن البطاقة التي فيها خطأ علمي واضغطها.</p></div>`,
    mount(el, s){ el.querySelectorAll(".vi").forEach(b=>b.addEventListener("click",()=>{ const it=s.items[+b.dataset.i], fb=el.querySelector(".fbl");
      if(it.bad){ b.classList.add("caught"); b.querySelector(".stamp").textContent="خطأ!"; fb.innerHTML=`<b class="okc">أحسنت، وجدت الخطأ.</b> التصحيح: ${esc(it.fix)}`; if(!el.dataset.got){ el.dataset.got=1; award(2,"اكتشف الخطأ"); } }
      else { b.classList.add("fine"); b.querySelector(".stamp").textContent="صحيحة"; S.sound.bad(); fb.innerHTML=`هذه البطاقة صحيحة علميًا: ${esc(it.why||"")}`; } })); }
  };

  /* فرقعة البالونات: افقع العبارات الصحيحة فقط */
  T.balloons = {
    html: s => `<div class="sl balloons">${head(s)}<div class="sky st">${S.shuffle(s.items.map((it,i)=>({...it,i}))).map((it,j)=>`<button class="bl" data-i="${it.i}" style="--j:${j};--h:${[200,25,280,140,350,50,170][j%7]}"><span>${esc(it.t)}</span></button>`).join("")}</div><p class="fbl st" aria-live="polite">افقع البالونات التي تحمل عبارات <b>صحيحة</b> فقط.</p></div>`,
    mount(el, s){ const need = s.items.filter(x=>x.ok).length; let got=0, miss=0;
      el.querySelectorAll(".bl").forEach(b=>b.addEventListener("click",()=>{ const it=s.items[+b.dataset.i], fb=el.querySelector(".fbl"); if(b.classList.contains("pop")) return;
        if(it.ok){ got++; b.classList.add("pop"); S.sound.pop(); fb.innerHTML=`<b class="okc">صحيحة!</b> ${esc(it.why||"")}`; if(got===need) award(miss?2:3,"فرقعة البالونات"); }
        else { miss++; b.classList.add("shake","nope"); S.sound.bad(); setTimeout(()=>b.classList.remove("shake"),500); fb.innerHTML=`<b>هذه عبارة خاطئة:</b> ${esc(it.why||"")}`; } })); }
  };

  /* تقويم قصير: سؤال من البنك، مع مؤقت السبورات الصغيرة */
  T.assess = {
    html: s => `<div class="sl assess">${head(s)}<div class="asw st"><div class="aq"></div><div class="aside glass"><b>السبورات الصغيرة</b><p>اكتب حرف الإجابة على سبورتك وارفعها عند الإشارة</p><div class="cd" aria-live="polite">${ar(s.secs||20)}</div><button class="btn sm go">ابدأ العدّ</button><div class="qnav"></div></div></div></div>`,
    mount(el, s){ let qi=0; const ids=s.qs; const qbox=el.querySelector(".aq"), nav=el.querySelector(".qnav");
      const draw=()=>{ const q=bank(ids[qi]); if(!q) return; S.mcq(qbox,q,{onRight:(q,first)=>{ if(first) award(1,"إجابة صحيحة"); }}); nav.innerHTML = ids.length>1 ? ids.map((x,i)=>`<button class="btn sm ${i===qi?"pri":""}" data-q="${i}">${ar(i+1)}</button>`).join("") : ""; nav.querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>{qi=+b.dataset.q;draw();}); };
      draw(); let tm; el.querySelector(".go").addEventListener("click",()=>{ let n=s.secs||20; const cd=el.querySelector(".cd"); clearInterval(tm); cd.textContent=ar(n); tm=setInterval(()=>{ n--; cd.textContent=ar(n); if(n<=3&&n>0) S.sound.tick(); if(n<=0){ clearInterval(tm); cd.textContent="ارفعوا السبورات!"; S.sound.win(); } },1000); D.timers.push(tm); });
    }
  };

  /* تحدي النجوم: ثلاثة مستويات، والرؤوس المرقمة تحدد من يجيب */
  T.stars = {
    html: s => `<div class="sl stars">${head(s)}<div class="tiers st">${s.tiers.map((t,i)=>`<button class="tier" data-t="${i}"><span class="sts">${"★".repeat(i+1)}</span><b>${esc(t.name)}</b><small>${ar(i+1)} ${i===0?"نقطة":"نقاط"} · ${ar(t.qs.length)} أسئلة</small></button>`).join("")}</div><div class="nh st"><button class="btn sm warm roll">الرأس المرقّم: من يجيب؟</button><b class="nhn" aria-live="polite"></b></div><div class="sq st"><div class="eqph">اختر مستوى التحدي من الأعلى ليظهر السؤال</div></div></div>`,
    mount(el, s){ const used={}; el.querySelectorAll(".tier").forEach(b=>b.addEventListener("click",()=>{ const t=+b.dataset.t, tier=s.tiers[t]; used[t]=(used[t]||0); const id=tier.qs[used[t]%tier.qs.length]; used[t]++; el.querySelectorAll(".tier").forEach(x=>x.classList.toggle("on",x===b)); S.mcq(el.querySelector(".sq"), bank(id), { single:true, onRight:(q,first)=>{ if(first) award(t+1, "تحدي النجوم"); } }); }));
      el.querySelector(".roll").addEventListener("click",()=>{ const n=1+Math.floor(Math.random()*4), o=el.querySelector(".nhn"); o.textContent="…"; S.sound.tick(); setTimeout(()=>{ o.textContent=`الطالب رقم ${ar(n)} في كل مجموعة`; S.sound.pop(); },500); }); }
  };

  /* غرفة الهروب: ثلاثة أقفال، كل قفل يعطي رقمًا */
  T.escape = {
    html: s => `<div class="sl escape">${head(s)}<div class="eg st"><div class="locks">${s.locks.map((l,i)=>`<button class="lock" data-l="${i}"><span class="lk"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2.5" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.4"/></svg></span><b>القفل ${ar(i+1)}</b><em class="dg">؟</em></button>`).join("")}</div><div class="eq"><div class="eqph">اختر قفلًا لتبدأ. كل قفل يُفتح بإجابة صحيحة.</div></div><div class="door glass"><b>أدخل رمز الباب</b><div class="code"><input inputmode="numeric" maxlength="${s.locks.length}" aria-label="رمز الباب" class="field cin"><button class="btn pri open">افتح</button></div><p class="fbl" aria-live="polite"></p></div></div></div>`,
    mount(el, s){ el.querySelectorAll(".lock").forEach(b=>b.addEventListener("click",()=>{ const i=+b.dataset.l, l=s.locks[i]; el.querySelectorAll(".lock").forEach(x=>x.classList.toggle("on",x===b));
        S.mcq(el.querySelector(".eq"), bank(l.q), { onRight:()=>{ b.classList.add("solved"); b.querySelector(".dg").textContent=ar(l.digit); S.sound.win(); } }); }));
      el.querySelector(".open").addEventListener("click",()=>{ const v=S.en(el.querySelector(".cin").value.trim()), fb=el.querySelector(".fbl");
        if(v===s.locks.map(l=>l.digit).join("")){ el.querySelector(".door").classList.add("opened"); fb.innerHTML=`<b class="okc">${esc(s.win||"خرجتم من الغرفة!")}</b>`; award(3,"غرفة الهروب"); }
        else { S.sound.bad(); fb.textContent="الرمز غير صحيح. افتحوا الأقفال أولًا واقرؤوا الأرقام بالترتيب."; } }); }
  };

  T.exit321 = { html: s => `<div class="sl exit321">${head(s)}<div class="ex3">${s.rows.map((r,i)=>`<div class="exr glass st" style="--i:${i}"><span class="exn">${ar(r.n)}</span><div>${E("rows."+i+".t",r.t,"b")}<small>${E("rows."+i+".d",r.d)}</small></div></div>`).join("")}</div>${s.note?`<p class="gnote st">${E("note",s.note)}</p>`:""}</div>` };

  T.winner = { html: s => `<div class="sl winner">${head(s)}<div class="podium st"></div><p class="gnote st">النقاط محفوظة لهذا الدرس على هذا الجهاز. يمكن تصفيرها من لوحة الفرق.</p></div>`,
    mount(el){ const sc=scores(); const arr=COMMON.teams.map(t=>({...t,v:sc[t.id]||0})).sort((a,b)=>b.v-a.v); const mx=Math.max(1,...arr.map(a=>a.v));
      el.querySelector(".podium").innerHTML=arr.map((t,i)=>`<div class="pod ${i===0&&t.v>0?"first":""}" style="--c:${t.color};--hgt:${20+70*t.v/mx}%"><b>${esc(t.name)}</b><div class="bar"><em>${ar(t.v)}</em></div><span>${i===0&&t.v>0?"الفائز":ar(i+1)}</span></div>`).join(""); if(arr[0].v>0){ S.sound.win(); setTimeout(burst,300); setTimeout(burst,800); } } };

  T.closing = { html: s => `<div class="sl closing">${s.scene?`<div class="scene">${S.illus[D.L.id][s.scene]()}</div>`:""}<div class="covb st"><h1>${E("title",s.title)}</h1>${E("sub",s.sub,"p","sub")}<div class="nextl glass">${(s.links||[]).map(l=>`<a class="btn ${l.pri?"pri":""}" href="#${l.h}">${esc(l.t)}</a>`).join("")}</div><p class="cred">${esc(CUR.school.credit)} – ${esc(CUR.school.name)}</p></div></div>` };

  /* ---------- بناء الواجهة ---------- */
  S.openLesson = async (id, startIdx=0) => {
    const app = S.$("#app");
    app.innerHTML = `<div class="boot">جارٍ تحميل الدرس…</div>`;
    let L; try{ L = await S.loadLesson(id); }catch(e){ app.innerHTML = `<div class="boot">تعذّر تحميل الدرس. ${esc(e.message)}</div>`; return; }
    if(!L){ app.innerHTML = `<div class="boot">هذا الدرس قيد الإعداد.</div>`; return; }
    D = { L, mode: S.store.get("mode:"+id, "t"), idx: 0, team: COMMON.teams[0].id, undo:[], redo:[], editing:false, timers:[] };
    D.order = computeOrder(); D.idx = Math.min(S.store.get("pos:"+id, startIdx)||0, D.order.length-1);
    const u = S.unitMeta(S.lessonMeta(id).unit);
    document.body.classList.add("in-lesson");
    app.innerHTML = `<div class="deck" data-u="${u.n}" style="--c1:${u.c1};--c2:${u.c2}">
      <div class="bgscene" aria-hidden="true">${S.illus[id].bg ? S.illus[id].bg() : ""}</div>
      <div class="phase" aria-live="polite"></div>
      <div class="ttimer" hidden><b></b><button class="btn sm tclose" aria-label="إيقاف المؤقت">×</button></div>
      <div class="stage-wrap"><div class="stage" id="stage"></div></div>
      <nav class="hud" aria-label="أدوات المعلم">
        <button class="hb nav-prev" aria-label="الشريحة السابقة" title="السابقة (→)"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <span class="cnt" aria-live="polite"></span>
        <button class="hb nav-next" aria-label="الشريحة التالية" title="التالية (← أو المسافة)"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <span class="sep"></span>
        <button class="hb" data-p="map" title="خريطة الدرس (M)">خريطة الدرس</button>
        <button class="hb" data-p="timer" title="المؤقت (T)">المؤقت</button>
        <button class="hb" data-p="dice" title="النرد (D)">النرد</button>
        <button class="hb" data-p="teams" title="نقاط الفرق">الفرق <span class="tsc"></span></button>
        <button class="hb" data-p="notes" title="ملاحظات المعلم (N)">ملاحظات المعلم</button>
        <button class="hb" data-p="edit" title="تعديل الشريحة (E)">تعديل</button>
        <button class="hb" data-p="more" title="المزيد">المزيد</button>
      </nav>
      <aside class="panel" hidden aria-live="polite"></aside>
    </div>`;
    bindDeck(); show(D.idx, true);
  };

  function bindDeck(){
    const dk = S.$(".deck");
    dk.querySelector(".nav-next").onclick = next;
    dk.querySelector(".nav-prev").onclick = prev;
    dk.querySelectorAll("[data-p]").forEach(b => b.onclick = () => panel(b.dataset.p));
    dk.querySelector(".tclose").onclick = stopTimer;
    S.$("#stage").addEventListener("click", e => {
      const rv = e.target.closest(".rvh"); if(rv && !D.editing){ const c=rv.parentElement; c.classList.toggle("open"); rv.setAttribute("aria-expanded", c.classList.contains("open")); S.sound.pop(); }
      const qa = e.target.closest(".qa"); if(qa){ qa.nextElementSibling.hidden = false; qa.remove(); S.sound.pop(); }
      if(D.editing){ const im = e.target.closest("[data-ei]"); if(im){ e.preventDefault(); pickImage(im); } }
    });
    document.onkeydown = e => {
      if(!S.$(".deck") || !S.$("#modal").hidden) return;
      if(e.target.closest("input,textarea,[contenteditable=true],select")) return;
      const k = e.key;
      if(k==="ArrowLeft"||k===" "||k==="PageDown"){ e.preventDefault(); next(); }
      else if(k==="ArrowRight"||k==="PageUp"){ e.preventDefault(); prev(); }
      else if(k==="Escape"){ closePanel(); }
      else if(/^[nN]$|^ى$/.test(k)) panel("notes"); else if(/^[tT]$|^ف$/.test(k)) panel("timer");
      else if(/^[mM]$|^ة$/.test(k)) panel("map"); else if(/^[dD]$|^ي$/.test(k)) panel("dice");
      else if(/^[fF]$|^ب$/.test(k)) full(); else if(/^[eE]$|^ث$/.test(k)) panel("edit");
    };
    let sx = null; S.$("#stage").addEventListener("touchstart", e=>{ sx = e.touches[0].clientX; }, {passive:true});
    S.$("#stage").addEventListener("touchend", e=>{ if(sx==null) return; const dx = e.changedTouches[0].clientX - sx; if(Math.abs(dx)>80 && !e.target.closest(".simw,.sky,.pool,input,.bk")){ dx>0 ? next() : prev(); } sx=null; });
    renderScores();
  }

  /* الخطوات داخل الشريحة: عناصر .stp تظهر بالتتابع قبل الانتقال */
  function step(){ const h = S.$$("#stage .stp:not(.on)"); if(h.length){ h[0].classList.add("on"); S.sound.tick(); return true; } return false; }
  function next(){ if(D.editing) return; if(step()) return; if(D.idx < D.order.length-1) show(D.idx+1); else S.toast("هذه آخر شريحة"); }
  function prev(){ if(D.editing) return; if(D.idx>0) show(D.idx-1, false, true); }

  function show(i, first, back){
    D.timers.forEach(clearInterval); D.timers=[];
    D.idx = i; S.store.set("pos:"+D.L.id, i);
    const s = applyEdits(slideById(D.order[i])), st = S.$("#stage");
    const t = T[s.type]; if(!t){ st.innerHTML = `<div class="sl"><p>نوع شريحة غير معروف: ${esc(s.type)}</p></div>`; return; }
    const old = st.querySelector(".sl");
    const wrap = document.createElement("div"); wrap.className = "slw " + (first?"":"in"+(back?" back":"")); wrap.dataset.id = s.id;
    wrap.innerHTML = t.html(s) + (D.mode==="s" && s.roles ? rolesBar() : "");
    if(old){ old.parentElement.classList.add("out"); if(back) old.parentElement.classList.add("back"); setTimeout(()=>{ S.$$("#stage .slw.out").forEach(x=>x.remove()); }, 650); S.sound.whoosh(); }
    else st.innerHTML = "";
    st.appendChild(wrap);
    wrap.querySelectorAll(".st").forEach((x,k)=>{ if(!x.style.getPropertyValue("--i")) x.style.setProperty("--i", k); });
    if(t.mount) t.mount(wrap, s, { award, L:D.L, mode:D.mode });
    if(s.bookfig){ const h = wrap.querySelector(".sh"); if(h){ const b=document.createElement("button"); b.className="btn sm clipb bookb"; b.textContent="الشكل في الكتاب"; b.onclick=()=>S.dialog(`<h3>${esc(s.bookfig.cap)}</h3><img src="${esc(s.bookfig.img)}" alt="${esc(s.bookfig.cap)}" style="display:block;margin:auto;max-height:65vh;background:#fff;border-radius:14px;padding:10px"><p class="mute">${esc(s.bookfig.src||"")}</p>`,{label:"شكل الكتاب"}); h.appendChild(b); } }
    if(s.clip){ const h = wrap.querySelector(".sh"); if(h){ const b=document.createElement("button"); b.className="btn sm clipb"; b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>شاهد المقطع`; b.onclick=()=>S.dialog(`<h3>${esc(s.clip.cap||"مقطع")}</h3><video controls autoplay playsinline preload="metadata" poster="${esc(s.clip.poster||"")}" src="${esc(s.clip.video)}" style="width:100%;border-radius:14px;background:#000"></video>`,{label:"مقطع فيديو"}); h.appendChild(b); } }
    const ph = COMMON.phases[s.phase]||"", goal = s.phase && s.phase[0]==="g" ? (D.L.goalsShort||{})[s.phase] : "";
    S.$(".phase").innerHTML = `<b>${esc(ph)}</b>${goal?`<span>${esc(goal)}</span>`:""}${D.mode==="s"?`<em>وضع: محوره الطالب</em>`:""}`;
    S.$(".phase").dataset.ph = s.phase||"";
    S.$(".hud .cnt").textContent = `${ar(i+1)} / ${ar(D.order.length)}`;
    S.$(".nav-prev").disabled = i===0; S.$(".nav-next").disabled = false;
    if(D.editing) enableEditing();
    const pn = S.$(".panel"); if(!pn.hidden && pn.dataset.p==="notes") panel("notes", true);
    if(!pn.hidden && pn.dataset.p==="map") panel("map", true);
  }
  S.deckShow = i => show(i);
  function rolesBar(){ return `<div class="roles">${COMMON.roles.map(r=>`<span><b>${esc(r.k)}</b>${esc(r.d)}</span>`).join("")}<em>المعلم: ميسّر يطرح الأسئلة ولا يعطي الإجابة</em></div>`; }

  /* ---------- اللوحات ---------- */
  function closePanel(){ const p=S.$(".panel"); if(p){ p.hidden=true; p.dataset.p=""; } S.$$(".hud [data-p]").forEach(b=>b.classList.remove("on")); }
  function panel(name, keep){
    const p = S.$(".panel"); if(!keep && !p.hidden && p.dataset.p===name){ closePanel(); return; }
    if(name==="edit"){ toggleEdit(); return; }
    p.dataset.p = name; p.hidden = false; S.$$(".hud [data-p]").forEach(b=>b.classList.toggle("on", b.dataset.p===name));
    const s = applyEdits(slideById(D.order[D.idx]));
    const H = { map: pMap, timer: pTimer, dice: pDice, teams: pTeams, notes: ()=>pNotes(s), more: pMore }[name];
    p.innerHTML = `<button class="x pclose" aria-label="إغلاق اللوحة">×</button>` + H();
    p.querySelector(".pclose").onclick = closePanel;
    ({ map: mMap, timer: mTimer, dice: mDice, teams: mTeams, notes: mNotes, more: mMore }[name]||(()=>{}))(p);
  }

  const pMap = () => { const ph = {}; D.order.forEach((id,i)=>{ const s=applyEdits(slideById(id)); (ph[s.phase]=ph[s.phase]||[]).push({s,i}); });
    const total = D.order.reduce((a,id)=>a+(slideById(id).time||0),0);
    return `<h3>خريطة الدرس</h3><p class="mute">الزمن المخطط: ${ar(Math.round(total))} دقيقة · ${ar(D.order.length)} شريحة</p>${Object.keys(ph).map(k=>`<div class="mph"><b class="mphh" data-ph="${k}">${esc(COMMON.phases[k]||k)}${k[0]==="g"&&D.L.goalsShort?" — "+esc(D.L.goalsShort[k]||""):""}</b>${ph[k].map(o=>`<button class="mrow ${o.i===D.idx?"cur":""}" data-i="${o.i}"><span>${ar(o.i+1)}</span><b>${esc(stripTags(o.s.title))}</b><small>${esc(TN[o.s.type]||o.s.type)} · ${ar(o.s.time||0)} د</small></button>`).join("")}</div>`).join("")}`; };
  const stripTags = h => String(h||"").replace(/<[^>]+>/g,"");
  const mMap = p => p.querySelectorAll(".mrow").forEach(b=>b.onclick=()=>{ show(+b.dataset.i); });
  const TN = { story:"قصة",cipher:"لغز",cover:"غلاف",goals:"أهداف",predict:"تنبّأ",explain:"شرح",compare:"مقارنة",sim:"محاكاة",sortcols:"تصنيف",match:"مطابقة",basket:"رمية نظيفة",verify:"اكتشف الخطأ",balloons:"فرقعة",assess:"تقويم",stars:"تحدي النجوم",escape:"غرفة هروب",exit321:"بطاقة خروج",winner:"الفائز",closing:"ختام" };
  S.TN = TN;

  /* المؤقت: يضبطه المعلم بنفسه */
  let TM = { left:0, run:false, h:null, total:0 };
  const pTimer = () => `<h3>المؤقت</h3><div class="tset"><label>دقائق<input type="number" min="0" max="59" value="${Math.floor((TM.left||120)/60)}" class="field tm"></label><label>ثوانٍ<input type="number" min="0" max="59" step="5" value="${(TM.left||120)%60}" class="field ts"></label></div><div class="tpre">${[0.5,1,2,3,5,10].map(m=>`<button class="btn sm" data-m="${m}">${m<1?"٣٠ ث":ar(m)+" د"}</button>`).join("")}</div><div class="tbig" aria-live="off">${fmt(TM.left||120)}</div><div class="acts"><button class="btn pri tgo">${TM.run?"إيقاف مؤقت":"ابدأ"}</button><button class="btn treset">إعادة</button></div>`;
  const fmt = n => ar(String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0"));
  function mTimer(p){ const rd=()=>Math.max(0,(+p.querySelector(".tm").value||0)*60+(+p.querySelector(".ts").value||0));
    p.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{ const sec=Math.round(+b.dataset.m*60); p.querySelector(".tm").value=Math.floor(sec/60); p.querySelector(".ts").value=sec%60; TM.left=sec; p.querySelector(".tbig").textContent=fmt(sec); });
    p.querySelectorAll(".tm,.ts").forEach(x=>x.oninput=()=>{ if(!TM.run){ TM.left=rd(); p.querySelector(".tbig").textContent=fmt(TM.left); } });
    p.querySelector(".tgo").onclick=()=>{ if(TM.run){ pauseTimer(); } else { if(!TM.left) TM.left=rd(); startTimer(); } panel("timer",true); };
    p.querySelector(".treset").onclick=()=>{ stopTimer(); TM.left=rd(); panel("timer",true); }; }
  function startTimer(){ if(!TM.left) return; TM.run=true; TM.total=TM.total||TM.left; const box=S.$(".ttimer"); box.hidden=false; box.classList.remove("end");
    clearInterval(TM.h); const tick=()=>{ box.querySelector("b").textContent=fmt(TM.left); box.style.setProperty("--p", TM.left/TM.total); const big=S.$(".panel .tbig"); if(big) big.textContent=fmt(TM.left); };
    tick(); TM.h=setInterval(()=>{ TM.left--; if(TM.left<=5&&TM.left>0) S.sound.tick(); if(TM.left<=0){ clearInterval(TM.h); TM.run=false; TM.left=0; tick(); box.classList.add("end"); box.querySelector("b").textContent="انتهى الوقت"; S.sound.win(); return; } tick(); },1000); }
  function pauseTimer(){ clearInterval(TM.h); TM.run=false; }
  function stopTimer(){ clearInterval(TM.h); TM={left:0,run:false,h:null,total:0}; const b=S.$(".ttimer"); if(b) b.hidden=true; }

  /* النرد: مجموعة، رقم طالب، أو اسم من القائمة المحلية */
  const pDice = () => { const secs = CUR.school.sections, cur = S.store.get("dice:sec", secs[0]), names = S.roster.of(cur);
    return `<h3>حجر النرد</h3><div class="dmode"><label>الشعبة<select class="field dsec">${secs.map(x=>`<option ${x===cur?"selected":""}>${x}</option>`).join("")}</select></label></div><div class="dice-face" aria-live="polite"><div class="cube"><i></i></div><b class="dres">—</b></div><div class="acts"><button class="btn pri" data-d="team">مجموعة عشوائية</button><button class="btn" data-d="num">رقم طالب</button><button class="btn" data-d="name" ${names.length?"":"disabled"}>اسم طالب</button><button class="btn sm ghost" data-d="die">نرد ١–٦</button></div><p class="mute">${names.length?`قائمة ${esc(cur)}: ${ar(names.length)} طالبًا (محفوظة على هذا الجهاز فقط). الأسماء المختارة لا تتكرر حتى تنتهي القائمة.`:`لا توجد أسماء لهذه الشعبة على هذا الجهاز. استوردها من <a href="#class">سجل الصف</a> (ملف CSV)، أو استعمل رقم الطالب.`}</p>`; };
  function mDice(p){ p.querySelector(".dsec").onchange=e=>{ S.store.set("dice:sec",e.target.value); panel("dice",true); };
    p.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{ const kind=b.dataset.d, sec=p.querySelector(".dsec").value, names=S.roster.of(sec), out=p.querySelector(".dres"), cube=p.querySelector(".cube");
      let val; if(kind==="team"){ const t=COMMON.teams[Math.floor(Math.random()*COMMON.teams.length)]; val=`فريق ${t.name}`; }
      else if(kind==="die") val=ar(1+Math.floor(Math.random()*6));
      else if(kind==="num"){ const n=Math.max(names.length,S.store.get("secSize:"+sec,33)); val=`الطالب رقم ${ar(1+Math.floor(Math.random()*n))}`; }
      else { const k="dice:used:"+sec; let used=S.store.get(k,[]); let pool=names.map((x,i)=>i).filter(i=>!used.includes(i)); if(!pool.length){ used=[]; pool=names.map((x,i)=>i); } const pick=pool[Math.floor(Math.random()*pool.length)]; used.push(pick); S.store.set(k,used); val=names[pick]; }
      cube.classList.remove("roll"); void cube.offsetWidth; cube.classList.add("roll"); out.textContent="…"; let n=0; const iv=setInterval(()=>{ S.sound.tick(); if(++n>6){ clearInterval(iv); out.textContent=val; S.sound.pop(); } },90); }); }

  /* نقاط الفرق */
  const pTeams = () => { const sc=scores(); return `<h3>نقاط الفرق</h3><p class="mute">اختر الفريق الذي يلعب الآن؛ نقاط الألعاب تُضاف له تلقائيًا.</p><div class="teams">${COMMON.teams.map(t=>`<div class="team ${t.id===D.team?"act":""}" style="--c:${t.color}"><button class="tpick" data-t="${t.id}" aria-pressed="${t.id===D.team}"><b>${esc(t.name)}</b><em>${ar(sc[t.id]||0)}</em></button><button class="btn sm" data-a="${t.id}" data-n="1" aria-label="أضف نقطة لفريق ${esc(t.name)}">+١</button><button class="btn sm" data-a="${t.id}" data-n="-1" aria-label="اطرح نقطة من فريق ${esc(t.name)}">−١</button></div>`).join("")}</div><div class="acts"><button class="btn sm ghost treset2">تصفير النقاط</button></div>`; };
  function mTeams(p){ p.querySelectorAll(".tpick").forEach(b=>b.onclick=()=>{ D.team=b.dataset.t; panel("teams",true); renderScores(); });
    p.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{ const sc=scores(); sc[b.dataset.a]=Math.max(0,(sc[b.dataset.a]||0)+(+b.dataset.n)); S.store.set(scKey(),sc); if(+b.dataset.n>0) S.sound.ok(); panel("teams",true); renderScores(); });
    p.querySelector(".treset2").onclick=async()=>{ if(await S.confirm("تصفير نقاط كل الفرق في هذا الدرس؟","صفّر")){ S.store.del(scKey()); panel("teams",true); renderScores(); } }; }
  function renderScores(){ const sc=scores(), t=COMMON.teams.find(x=>x.id===D.team), el=S.$(".hud .tsc"); if(el) el.innerHTML=`<i style="background:${t.color}"></i>${esc(t.name)} ${ar(sc[D.team]||0)}`; }

  /* ملاحظات المعلم بأجزائها الأربعة */
  const pNotes = s => { const n=s.notes||{}; const tab=S.store.get("notesTab","b");
    const tabs=[["b","التأصيل العلمي"],["s","النص الجاهز"],["q","أسئلة محرجة"],["z","الزبدة والتقويم"]];
    const al=(s.al||[]).map(c=>(D.L.strategies||[]).find(x=>x.code===c)).filter(Boolean);
    const body={ b:`<p>${n.base||"—"}</p>`, s:`<div class="script">${(n.script||"—").split("\n").map(l=>`<p>${l}</p>`).join("")}</div>`,
      q:(n.tricky||[]).map(t=>`<details class="tq"><summary>${esc(t.q)}</summary><p>${esc(t.a)}</p></details>`).join("")||"<p>—</p>",
      z:`<p class="zub"><b>الزبدة:</b> ${n.zubda||"—"}</p>${(n.qs||[]).map((q,i)=>`<div class="zq"><b>سؤال ${ar(i+1)}:</b> ${esc(q.q)}<details><summary>الإجابة النموذجية</summary><p>${esc(q.a)}</p></details></div>`).join("")}` };
    return `<h3>ملاحظات المعلم <small class="mute">— ${esc(stripTags(s.title))} · ${ar(s.time||0)} د</small></h3><div class="tabs" role="tablist">${tabs.map(([k,l])=>`<button role="tab" class="tab ${k===tab?"on":""}" data-tab="${k}" aria-selected="${k===tab}">${l}</button>`).join("")}</div><div class="tbody">${body[tab]}</div>${al.length?`<div class="alref"><b>استراتيجيات هذه الشريحة:</b> ${al.map(a=>`<button class="chip alc" data-c="${a.code}">${esc(a.name)} · ${esc(COMMON.alCats[a.cat])}</button>`).join(" ")}</div>`:""}`; };
  function mNotes(p){ p.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{ S.store.set("notesTab",b.dataset.tab); panel("notes",true); }); p.querySelectorAll(".alc").forEach(b=>b.onclick=()=>S.strategyCard(D.L,b.dataset.c)); }

  S.strategyCard = (L, code) => { const a=(L.strategies||[]).find(x=>x.code===code); if(!a) return;
    const R=[["الهدف",a.goal],["المفهوم المرتبط",a.concept],["دور المعلم",a.tRole],["دور الطالب",a.sRole],["الأدوات",a.tools],["الزمن",a.time],["المهمة",a.task],["المخرج المتوقع",a.output],["التحقق من التعلم",a.check]];
    S.dialog(`<h3>${esc(a.name)} <small class="chip">${esc(COMMON.alCats[a.cat])}</small></h3><ol class="steps">${a.steps.map(x=>`<li>${esc(x)}</li>`).join("")}</ol><dl class="card11">${R.map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl>`,{label:"بطاقة تنفيذ"}); };

  /* المزيد: حذف، وضع الحصة، الاستراتيجيات، الشاشة الكاملة، الصوت، الخروج */
  const pMore = () => `<h3>المزيد</h3><div class="mgridb">
    <button class="btn" data-m="mode">${D.mode==="t"?"التبديل إلى: محوره الطالب":"التبديل إلى: محوره المعلم"}</button>
    <button class="btn" data-m="full">ملء الشاشة (F)</button>
    <button class="btn" data-m="sound">${S.sound.on?"كتم الأصوات":"تشغيل الأصوات"}</button>
    <button class="btn" data-m="al">بطاقات الاستراتيجيات (${ar((D.L.strategies||[]).length)})</button>
    <button class="btn" data-m="info">الملخص البصري</button>
    <button class="btn warm" data-m="del">حذف هذه الشريحة</button>
    <button class="btn" data-m="hidden">الشرائح المحذوفة (${ar(edGet().del.length)})</button>
    <button class="btn" data-m="exit">خروج إلى الرئيسية</button></div>
    <p class="mute">الوضع الحالي: <b>${D.mode==="t"?"محوره المعلم (الافتراضي)":"محوره الطالب — للزيارات الإشرافية"}</b>. في وضع الطالب يكتشف الطلاب قبل الشرح وتظهر أدوار المجموعات.</p>`;
  function mMore(p){ p.querySelectorAll("[data-m]").forEach(b=>b.onclick=async()=>{ const m=b.dataset.m;
    if(m==="mode"){ D.mode = D.mode==="t"?"s":"t"; S.store.set("mode:"+D.L.id, D.mode); const cur=D.order[D.idx]; D.order=computeOrder(); show(Math.max(0,D.order.indexOf(cur))); panel("more",true); S.toast(D.mode==="s"?"وضع محوره الطالب":"وضع محوره المعلم"); }
    else if(m==="full") full();
    else if(m==="sound"){ S.sound.on=!S.sound.on; S.store.set("sound",S.sound.on); panel("more",true); }
    else if(m==="al") alList();
    else if(m==="info") S.go("info-"+D.L.id);
    else if(m==="del"){ const s=slideById(D.order[D.idx]); if(await S.confirm(`حذف الشريحة «${stripTags(s.title)}»؟ يمكنك استرجاعها من «الشرائح المحذوفة».`,"احذف")){ const st=edGet(); st.del.push(s.id); edSet(st); D.order=computeOrder(); show(Math.min(D.idx,D.order.length-1)); S.toast("حُذفت الشريحة"); closePanel(); } }
    else if(m==="hidden") hiddenList();
    else if(m==="exit"){ S.go("home"); }
  }); }
  function alList(){ const L=D.L, by={}; (L.strategies||[]).forEach(a=>(by[a.cat]=by[a.cat]||[]).push(a));
    S.dialog(`<h3>استراتيجيات التعلم النشط في الدرس (${ar((L.strategies||[]).length)})</h3>${Object.keys(COMMON.alCats).map(c=>`<div class="alcat"><b>${esc(COMMON.alCats[c])} (${ar((by[c]||[]).length)})</b><div>${(by[c]||[]).map(a=>`<button class="chip alc" data-c="${a.code}">${esc(a.name)}</button>`).join(" ")}</div></div>`).join("")}`,{label:"الاستراتيجيات",mount:(el)=>el.querySelectorAll(".alc").forEach(b=>b.onclick=()=>S.strategyCard(L,b.dataset.c))}); }
  function hiddenList(){ const st=edGet(); if(!st.del.length){ S.toast("لا توجد شرائح محذوفة"); return; }
    S.dialog(`<h3>الشرائح المحذوفة</h3>${st.del.map(id=>`<div class="hrow"><span>${esc(stripTags(slideById(id).title))}</span><button class="btn sm" data-r="${id}">استرجاع</button></div>`).join("")}`,{mount:(el,close)=>el.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{ const s2=edGet(); s2.del=s2.del.filter(x=>x!==b.dataset.r); edSet(s2); D.order=computeOrder(); show(D.idx); close(); S.toast("استُرجعت الشريحة"); })}); }
  function full(){ try{ if(!document.fullscreenElement) document.documentElement.requestFullscreen(); else document.exitFullscreen(); }catch(e){ S.toast("ملء الشاشة غير متاح هنا"); } }

  /* ---------- وضع التعديل: انقر أي نص لتعديله ---------- */
  function toggleEdit(){ D.editing = !D.editing; S.$(".deck").classList.toggle("editing", D.editing); S.$$(".hud [data-p=edit]").forEach(b=>b.classList.toggle("on",D.editing));
    if(D.editing){ closePanel(); enableEditing(); editBar(); S.toast("وضع التعديل: انقر أي نص لتعديله، أو أي صورة لتبديلها"); }
    else { S.$(".editbar")?.remove(); S.$$("#stage [data-e]").forEach(x=>x.removeAttribute("contenteditable")); show(D.idx); } }
  function enableEditing(){ const id=D.order[D.idx];
    S.$$("#stage .slw:last-child [data-e]").forEach(x=>{ x.contentEditable="true"; x.spellcheck=false;
      x.onblur=()=>{ const st=edGet(); const v=x.innerHTML.replace(/<br>$/,"").trim(); const orig=getP(slideById(id), x.dataset.e); if(v===orig) return; st.f[id]=st.f[id]||{}; st.f[id][x.dataset.e]=v; edSet(st); S.toast("حُفظ التعديل"); };
      x.onkeydown=e=>{ if(e.key==="Escape") x.blur(); }; });
    S.$$("#stage .rvc").forEach(c=>c.classList.add("open"));
    S.$$("#stage .stp").forEach(c=>c.classList.add("on"));
    S.$$("#stage .qans").forEach(c=>c.hidden=false);
  }
  function pickImage(img){ const inp=document.createElement("input"); inp.type="file"; inp.accept="image/*";
    inp.onchange=()=>{ const f=inp.files[0]; if(!f) return; if(f.size>1.5e6){ S.toast("الصورة كبيرة؛ اختر صورة أقل من ١٫٥ ميغابايت"); return; }
      const r=new FileReader(); r.onload=()=>{ const st=edGet(), id=D.order[D.idx]; st.img[id]=st.img[id]||{}; st.img[id][img.dataset.ei]=r.result; if(edSet(st)!==false){ img.src=r.result; S.toast("استُبدلت الصورة"); } }; r.readAsDataURL(f); };
    inp.click(); }
  function editBar(){ const b=document.createElement("div"); b.className="editbar glass"; b.innerHTML=`<b>وضع التعديل</b>
    <button class="btn sm" data-x="up">تقديم الشريحة</button><button class="btn sm" data-x="down">تأخير الشريحة</button>
    <button class="btn sm" data-x="undo">تراجع</button><button class="btn sm" data-x="redo">إعادة</button>
    <button class="btn sm" data-x="exp">تصدير التعديلات</button><button class="btn sm" data-x="imp">استيراد</button>
    <button class="btn sm warm" data-x="reset">استعادة الأصل</button><button class="btn sm pri" data-x="done">إنهاء التعديل</button>`;
    S.$(".deck").appendChild(b);
    b.querySelectorAll("[data-x]").forEach(x=>x.onclick=async()=>{ const k=x.dataset.x, st=edGet();
      if(k==="done") return toggleEdit();
      if(k==="up"||k==="down"){ const ord=D.order.slice(), i=D.idx, j=k==="up"?i-1:i+1; if(j<0||j>=ord.length) return; [ord[i],ord[j]]=[ord[j],ord[i]]; st.ord[D.mode]=ord.concat(st.del); edSet(st); D.order=computeOrder(); show(j); S.toast("تغيّر الترتيب"); }
      if(k==="undo"){ if(!D.undo.length) return S.toast("لا شيء للتراجع"); D.redo.push(JSON.stringify(st)); S.store.set(edKey(), JSON.parse(D.undo.pop())); D.order=computeOrder(); show(Math.min(D.idx,D.order.length-1)); }
      if(k==="redo"){ if(!D.redo.length) return S.toast("لا شيء للإعادة"); D.undo.push(JSON.stringify(st)); S.store.set(edKey(), JSON.parse(D.redo.pop())); D.order=computeOrder(); show(Math.min(D.idx,D.order.length-1)); }
      if(k==="reset"){ if(await S.confirm("حذف كل تعديلاتك على هذا الدرس والعودة إلى النسخة الأصلية؟","استعد الأصل")){ D.undo.push(JSON.stringify(st)); S.store.del(edKey()); D.order=computeOrder(); show(0); S.toast("عاد الدرس إلى أصله"); } }
      if(k==="exp"){ const txt=JSON.stringify({lesson:D.L.id, edits:st}); S.dialog(`<h3>تصدير التعديلات</h3><p class="mute">انسخ النص واحفظه في ملف، لتنقل تعديلاتك إلى جهاز آخر.</p><textarea class="field" readonly>${esc(txt)}</textarea><div class="acts"><button class="btn pri cp">نسخ</button></div>`,{mount:(el)=>el.querySelector(".cp").onclick=async()=>{ try{ await navigator.clipboard.writeText(txt); S.toast("نُسخ"); }catch(e){ el.querySelector("textarea").select(); S.toast("حدّد النص وانسخه يدويًا"); } }}); }
      if(k==="imp"){ S.dialog(`<h3>استيراد التعديلات</h3><textarea class="field imt" placeholder="ألصق نص التعديلات هنا"></textarea><div class="acts"><button class="btn pri go">استيراد</button></div>`,{mount:(el,close)=>el.querySelector(".go").onclick=()=>{ try{ const o=JSON.parse(el.querySelector(".imt").value); if(o.lesson!==D.L.id) throw 0; edSet(o.edits); D.order=computeOrder(); show(0); close(); S.toast("استُوردت التعديلات"); }catch(e){ S.toast("النص غير صالح لهذا الدرس"); } }}); }
    }); }
})();
