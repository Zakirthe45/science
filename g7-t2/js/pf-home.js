/* ===== الصفحة الرئيسية: خريطة المنهج، لوحة اليوم، البحث ===== */
(function(){
  const S = window.SCI, esc = S.esc, ar = S.ar;

  const heroArt = () => `<svg viewBox="0 0 1600 700" preserveAspectRatio="xMinYMid slice" aria-hidden="true"><defs><radialGradient id="hg" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#3fd8ff" stop-opacity=".45"/><stop offset="1" stop-color="#3fd8ff" stop-opacity="0"/></radialGradient></defs>
    <circle cx="330" cy="350" r="330" fill="url(#hg)"/>
    ${Array.from({length:20},(_,i)=>{ const a=i*Math.PI/10, r1=140, r2=300; return `<line x1="${330+Math.cos(a)*r1}" y1="${350+Math.sin(a)*r1}" x2="${330+Math.cos(a)*r2}" y2="${350+Math.sin(a)*r2}" stroke="#3fd8ff" stroke-width="2.5" opacity=".55" stroke-linecap="round"/>`; }).join("")}
    ${[0,60,120].map((r,i)=>`<g transform="rotate(${r} 330 350)"><ellipse cx="330" cy="350" rx="230" ry="80" fill="none" stroke="#9fe9ff" stroke-width="2" opacity=".6"/><circle cx="560" cy="350" r="14" fill="#ef3b46"><animateTransform attributeName="transform" type="rotate" from="0 330 350" to="360 330 350" dur="${7+i*2}s" repeatCount="indefinite"/></circle></g>`).join("")}
    <circle cx="330" cy="350" r="46" fill="#ff8a1f"/><circle cx="314" cy="334" r="14" fill="#ffd7a3" opacity=".7"/>
  </svg>`;

  S.pages.home = async () => {
    const app = S.$("#app");
    const ready = CUR.lessons.filter(l=>l.status==="ready");
    app.innerHTML = `
    <section class="hero hero3d" id="hero3d"><div class="art">${heroArt()}</div><div class="w3d" id="w3d"></div><div class="w3-ui" id="w3ui"></div><div class="wrap"><div class="htxt">
      <span class="kick">${esc(CUR.school.credit)} · ${esc(CUR.school.name)}</span>
      <h1>منصة <em>العلوم</em> التفاعلية</h1>
      <p class="lead">${esc(CUR.school.subject)} – ${esc(CUR.school.grade)} – ${esc(CUR.school.term)}. دروس للعرض في الحصة، وملخصات بصرية، وواجبات مُلعّبة، وأدوات للمعلم، مبنية على كتاب الطالب.</p>
      <div class="acts">${ready[0]?`<a class="btn pri" href="#lesson-${ready[0].id}">ابدأ الحصة: ${esc(ready[0].title)}</a>`:""}<a class="btn warm" href="#arena">ساحة الألعاب</a><a class="btn" href="#tools">كل الأدوات</a></div>
      <div class="facts"><div><b>${ar(CUR.units.length)}</b><span>فصول</span></div><div><b>${ar(CUR.lessons.length)}</b><span>حصة</span></div><div><b>${ar(CUR.lessons.filter(l=>l.status!=="soon").length)}</b><span>جاهزة الآن</span></div></div>
    </div></div></section>
    <section class="sec"><div class="wrap"><h2>لوحة اليوم</h2><p class="sub">سؤال، ومصطلح، ولعبة: تتغير كل يوم.</p><div class="today" id="today"><div class="tcard"><p>جارٍ التحميل…</p></div></div></div></section>
    ${S.arena?S.arena.homeSec():""}
    <section class="sec" id="map"><div class="wrap"><h2>خريطة المنهج</h2><p class="sub">${esc(CUR.school.book)}. الحلقة تبيّن عدد الحصص الجاهزة في كل فصل.</p><div class="units">${CUR.units.map(unitCard).join("")}</div></div></section>
    <footer class="foot"><div class="wrap"><span>${esc(CUR.school.credit)} – ${esc(CUR.school.name)} · ${esc(CUR.school.country)}</span><span><a href="#about">عن المنصة</a> · <a href="#privacy">الخصوصية</a> · <a href="#help">دليل المعلم</a> · الإصدار ${ar(CUR.version.split("-")[0])}</span></div></footer>`;
    todayBoard();
    init3d();
  };


  /* ===== العالم ثلاثي الأبعاد: فصول الكتاب كواكب، والدروس أقمار ===== */
  function init3d(){
    if(S.world){ try{ S.world.destroy(); }catch(e){} S.world = null; }
    const host = S.$("#w3d"), ui = S.$("#w3ui"), hero = S.$("#hero3d");
    if(!host || !window.SCIWorld3D) return;
    const link = l => l.status==="ready" ? "#lesson-"+l.id : l.file;
    const card = document.createElement("div"); card.className = "w3-card"; card.hidden = true; card.setAttribute("role","dialog"); card.setAttribute("aria-label","تفاصيل الدرس");
    let world = null;
    try{
      world = SCIWorld3D.create(host, { CUR, ar, esc, fontFamily: getComputedStyle(document.body).getPropertyValue("--fh") || "sans-serif",
        onOpen: l => { const u = S.unitMeta(l.unit);
          card.style.setProperty("--u1", u.c1); card.hidden = false;
          card.innerHTML = `<button class="x" aria-label="إغلاق">×</button><span class="code">الفصل ${ar(u.n)} · الدرس ${l.code} · الجزء ${l.part===1?"الأول":"الثاني"}</span><h3>${esc(l.title)}</h3><small>كتاب الطالب ص${l.pages}</small><div class="acts"><a class="btn pri" href="${link(l)}">افتح الدرس التفاعلي</a></div>`;
          card.querySelector(".x").onclick = () => { card.hidden = true; };
          S.sound && S.sound.pop && S.sound.pop(); } });
    }catch(e){ console.error(e); world = null; }
    if(!world) return;
    S.world = world; hero.classList.add("has3d");
    ui.innerHTML = `<p class="w3-hint">اسحب للتدوير · اضغط كوكبًا للاقتراب · اضغط قمرًا لفتح الدرس</p>
      <aside class="w3-panel" hidden></aside>
      <nav class="w3-dock" aria-label="التنقل بين الفصول"><button type="button" data-i="-1" aria-pressed="true">كل الفصول</button>${CUR.units.map((u,i)=>`<button type="button" data-i="${i}" aria-pressed="false" style="--u1:${u.c1};--u2:${u.c2}"><i></i><span>${ar(u.n)} · ${esc(u.title)}</span></button>`).join("")}</nav>`;
    ui.appendChild(card);
    const panel = S.$(".w3-panel", ui), btns = S.$$(".w3-dock button", ui);
    btns.forEach(b => b.onclick = () => { const i = +b.dataset.i; world.focus(world.current===i && i>=0 ? -1 : i); S.sound && S.sound.pop && S.sound.pop(); });
    world.onFocus = i => {
      btns.forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.i === i)));
      hero.classList.toggle("w3-focus", i >= 0);
      card.hidden = true;
      if(i < 0){ panel.hidden = true; return; }
      const u = CUR.units[i], ls = CUR.lessons.filter(l=>l.unit===u.n);
      panel.style.setProperty("--u1", u.c1); panel.hidden = false;
      panel.innerHTML = `<span class="code">الفصل ${ar(u.n)} · ص${u.pages}</span><h3>${esc(u.title)}</h3><ul>${ls.map(l=>`<li><a href="${link(l)}"><b>${ar(Number(l.id.slice(1)))}</b><span>${esc(l.title)}<small>الجزء ${l.part===1?"الأول":"الثاني"} · ص${l.pages}</small></span></a></li>`).join("")}</ul><button type="button" class="btn sm back">عودة إلى كل الفصول</button>`;
      panel.querySelector(".back").onclick = () => world.focus(-1);
    };
    hero.addEventListener("keydown", e => { if(e.key==="Escape"){ card.hidden = true; world.focus(-1); } });
  }

  function unitCard(u){
    const ls = CUR.lessons.filter(l=>l.unit===u.n), rd = ls.filter(l=>l.status==="ready").length, p = Math.round(100*rd/ls.length);
    return `<article class="unit" style="--u1:${u.c1};--u2:${u.c2}"><div class="uh"><div class="ring" style="--p:${p}" role="img" aria-label="${ar(rd)} من ${ar(ls.length)} حصص جاهزة"><span>${ar(rd)}/${ar(ls.length)}</span></div><div><span class="num">الفصل ${ar(u.n)} · ص${u.pages}</span><h3>${esc(u.title)}</h3></div></div>
      <div class="lgrid">${ls.map(l=>`<div class="lc ${l.status}"><span class="code">الدرس ${l.code} · الجزء ${l.part===1?"الأول":"الثاني"}</span><b>${esc(l.title)}</b><small class="mute">الكتاب ص${l.pages}</small><div class="st2">${l.status==="ready"||l.status==="html"?`<span class="tag ok">جاهز</span>`:`<span class="tag">قيد الإعداد</span>`}</div>${l.status==="html"?`<div class="lacts"><a class="btn sm pri" href="${l.file}">افتح الدرس التفاعلي</a>${S.hasBank(l.id)?`<a class="btn sm" href="#info-${l.id}">الملخص</a><a class="btn sm" href="#hw-${l.id}-1">الواجب ١</a><a class="btn sm" href="#hw-${l.id}-2">الواجب ٢</a><a class="btn sm" href="#practice-${l.id}">تدريب</a><a class="btn sm warm" href="#arena-lesson-${l.id}">ألعاب الدرس</a>`:""}</div>`:""}${l.status==="ready"?`<div class="lacts"><a class="btn sm pri" href="#lesson-${l.id}">الدرس</a><a class="btn sm" href="#info-${l.id}">الملخص</a><a class="btn sm" href="#hw-${l.id}-1">الواجب ١</a><a class="btn sm" href="#hw-${l.id}-2">الواجب ٢</a><a class="btn sm warm" href="#arena-lesson-${l.id}">ألعاب الدرس</a></div>`:""}</div>`).join("")}</div></article>`;
  }

  async function todayBoard(){
    const el = S.$("#today"); const ready = CUR.lessons.filter(l=>S.hasBank(l.id));
    if(!ready.length){ el.innerHTML = ""; return; }
    const day = Math.floor(Date.now()/864e5);
    const lid = ready[day % ready.length].id;
    try{ await S.load("data/"+lid+".js"); await S.load("gm/"+lid+".js"); }catch(e){ el.innerHTML = `<div class="tcard"><p>تعذّر تحميل لوحة اليوم.</p></div>`; return; }
    const L = S.lessons[lid], B = S.banks[lid], q = B.q[day % B.q.length], t = L.terms[day % L.terms.length];
    el.innerHTML = `<div class="tcard"><b>سؤال اليوم</b><div class="tq1"></div></div>
      <div class="tcard"><b>مصطلح اليوم</b><h3>${esc(t.k)}</h3><p>${esc(t.d)}</p>${t.p?`<small class="mute">كتاب الطالب ص${t.p}</small>`:""}</div>
      <div class="tcard"><b>لعبة اليوم</b><h3>${esc(B.hw["1"].title)}</h3><p>واجب مُلعّب بتغذية راجعة لكل سؤال.</p><a class="btn pri" href="#hw-${lid}-1">العب الآن</a></div>`;
    S.mcq(el.querySelector(".tq1"), q, { single:true });
  }

  /* البحث الشامل في الدروس والمصطلحات */
  S.search = async () => {
    const box = document.createElement("div"); box.className = "searchbox"; box.setAttribute("role","dialog"); box.setAttribute("aria-label","بحث");
    box.innerHTML = `<div class="in"><div style="display:flex;gap:.5rem"><input type="search" placeholder="ابحث عن درس أو مصطلح… مثل: المجال، النحاس، الطيور" aria-label="نص البحث" class="q"><button class="btn cl" aria-label="إغلاق البحث">إغلاق</button></div><div class="sres" aria-live="polite"></div></div>`;
    document.body.appendChild(box); const inp = box.querySelector(".q"); inp.focus();
    const close = () => box.remove();
    box.querySelector(".cl").onclick = close; box.addEventListener("keydown", e => { if(e.key==="Escape") close(); });
    box.addEventListener("click", e => { if(e.target===box || e.target.closest("a")) close(); });
    for(const l of CUR.lessons.filter(x=>S.hasBank(x.id))){ try{ await S.load("data/"+l.id+".js"); }catch(e){} }
    const norm = s => String(s).replace(/[ًٌٍَُِّْـ]/g,"").replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي");
    const run = () => { const v = norm(inp.value.trim()); const out = [];
      if(v.length>=2){
        CUR.lessons.forEach(l => { if(norm(l.title).includes(v)) out.push(`<a href="${l.status==="ready"?"#lesson-"+l.id:l.status==="html"?l.file:"#home"}"><b>${esc(l.title)}</b><small>الدرس ${l.code} · الجزء ${l.part===1?"الأول":"الثاني"} · ${l.status==="ready"?"جاهز":"قيد الإعداد"}</small></a>`); });
        Object.values(S.lessons).forEach(L => (L.terms||[]).forEach(t => { if(norm(t.k+" "+t.d).includes(v)) out.push(`<a href="#info-${L.id}"><b>${esc(t.k)}</b><small>${esc(t.d)} — ${esc(L.title)}${t.p?"، ص"+t.p:""}</small></a>`); }));
      }
      box.querySelector(".sres").innerHTML = out.length ? out.join("") : (v.length>=2 ? `<div>لا نتائج. جرّب كلمة أخرى.</div>` : ""); };
    inp.oninput = run;
  };
})();
