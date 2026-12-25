/* ===== الملخص البصري لكل درس ===== */
(function(){
  const S = window.SCI, esc = S.esc, ar = S.ar;
  S.pages.info = async (args) => {
    const id = args[0], app = S.$("#app"), m = S.lessonMeta(id);
    if(!m || !(m.status==="ready"||S.hasBank(id))){ app.innerHTML = `<div class="wrap sec"><h2>الملخص قيد الإعداد</h2><a class="btn" href="#home">الرئيسية</a></div>`; return; }
    const L = await S.loadLesson(id), u = S.unitMeta(m.unit), sm = L.summary, I = S.illus[id] || {};
    app.innerHTML = `<article class="info" style="--c1:${u.c1};--c2:${u.c2}">
      <header class="ihero"><div class="wrap"><span class="kick">الفصل ${ar(u.n)}: ${esc(u.title)} · الدرس ${m.code} · الجزء ${m.part===1?"الأول":"الثاني"}</span><h1>${esc(L.title)}</h1><p class="idea"><b>الفكرة الأساسية:</b> ${esc(sm.idea)}</p>
        <div class="iacts"><a class="btn pri" href="pdf/${id}-summary.pdf" target="_blank" rel="noopener">الملخص PDF للطباعة</a><a class="btn" href="#lesson-${id}">عرض الدرس</a><a class="btn" href="#hw-${id}-1">الواجب ١</a><a class="btn" href="#hw-${id}-2">الواجب ٢</a><button class="btn ghost shr">رابط المشاركة</button></div></div></header>
      <section class="wrap isec"><h2>ماذا سأتعلم؟</h2><ol class="igoals">${L.goals.map(g=>`<li>${esc(g.t)}</li>`).join("")}</ol></section>
      <section class="wrap isec"><h2>${sm.concepts.some(c=>c.svg&&I[c.svg])?"المفاهيم مصوّرة":"المفاهيم الأساسية"}</h2><div class="iconc">${sm.concepts.map((c,i)=>`<div class="icard">${c.svg&&I[c.svg]?`<div class="ipic">${I[c.svg]()}</div>`:""}<span class="in">${ar(i+1)}</span><h3>${esc(c.h)}</h3><p>${esc(c.t)}</p></div>`).join("")}</div></section>
      <section class="wrap isec two"><div><h2>المصطلحات</h2><dl class="iterms">${L.terms.map(t=>`<div><dt>${esc(t.k)}</dt><dd>${esc(t.d)} ${t.p?`<small>ص${t.p}</small>`:""}</dd></div>`).join("")}</dl></div>
        <div><h2>سبب ← نتيجة</h2><div class="ice">${sm.causeEffect.map(c=>`<div><span>${esc(c.c)}</span><i aria-hidden="true">←</i><b>${esc(c.e)}</b></div>`).join("")}</div>
        <h2 style="margin-top:1.6rem">أخطاء شائعة</h2><div class="imis">${sm.mistakes.map(x=>`<div><s>${esc(x.w)}</s><b>${esc(x.r)}</b></div>`).join("")}</div></div></section>
      <section class="wrap isec"><h2>مقارنة: الموصلات والعازلات</h2><div class="icmp">${(()=>{ const c=(L.slides||[]).find(s=>s.type==="compare"); return c?`<table><thead><tr><th></th>${c.cols.map(x=>`<th>${esc(x.h)}</th>`).join("")}</tr></thead><tbody>${c.rows.map(r=>`<tr><th>${esc(r.k)}</th>${r.v.map(v=>`<td>${esc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table>`:""; })()}</div></section>
      <section class="wrap isec"><h2>اختبر فهمك</h2><div class="itest">${sm.test.map((q,i)=>`<div class="tcard" data-q="${q}"></div>`).join("")}</div></section>
      <footer class="foot"><div class="wrap"><span>${esc(CUR.school.credit)} – ${esc(CUR.school.name)}</span><span>المصدر: كتاب الطالب ص${m.pages}</span></div></footer></article>`;
    app.querySelectorAll(".itest [data-q]").forEach(el => S.mcq(el, S.qById(id, el.dataset.q), { single:true }));
    app.querySelector(".shr").onclick = async () => { const link = window.shareLink("t-info-" + id);
      try{ await navigator.clipboard.writeText(link); S.toast("نُسخ الرابط"); }catch(e){ S.dialog(`<h3>رابط الملخص</h3><input class="field" readonly value="${esc(link)}"><p class="mute">انسخه يدويًا. ملاحظة: الرابط يعمل لمن شاركت معه المنصة.</p>`); } };
  };
})();

/* ===== نسخة الطباعة A4 للملخص (تُولَّد منها ملفات pdf/Lxx-summary.pdf) ===== */
(function(){
  const S = window.SCI, esc = S.esc, ar = S.ar;
  S.pages.print = async (args) => {
    const id = args[0], m = S.lessonMeta(id), L = await S.loadLesson(id), u = S.unitMeta(m.unit), sm = L.summary, I = S.illus[id] || {}; if (S.hasBank(id)) await S.loadBank(id);
    document.body.classList.add("printing");
    const cmp = (L.slides||[]).find(s=>s.type==="compare");
    const qs = sm.test.map(q=>S.qById(id,q)), letters=["أ","ب","ج","د"];
    S.$("#app").innerHTML = `<div class="a4">
      <header class="a4h"><div><span>${esc(CUR.school.credit)} – ${esc(CUR.school.name)}</span><span>${esc(CUR.school.subject)} · ${esc(CUR.school.grade)} · ${esc(CUR.school.term)}</span></div><h1>${esc(L.title)}</h1><p class="a4k">الفصل ${ar(u.n)}: ${esc(u.title)} · الدرس ${m.code} · الجزء ${m.part===1?"الأول":"الثاني"} · كتاب الطالب ص${m.pages}</p></header>
      <p class="a4idea"><b>الفكرة الأساسية:</b> ${esc(sm.idea)}</p>
      <h2>ماذا سأتعلم؟</h2><ol class="a4g">${L.goals.map(g=>`<li>${esc(g.t)}</li>`).join("")}</ol>
      <h2>${sm.concepts.some(c=>c.svg&&I[c.svg])?"المفاهيم مصوّرة":"المفاهيم الأساسية"}</h2><div class="a4c">${sm.concepts.map((c,i)=>`<div>${c.svg&&I[c.svg]?`<div class="a4p">${I[c.svg]()}</div>`:""}<b>${ar(i+1)}. ${esc(c.h)}</b><p>${esc(c.t)}</p></div>`).join("")}</div>
      <div class="a4two pb"><div><h2>سبب ← نتيجة</h2>${sm.causeEffect.map(c=>`<p class="a4ce"><span>${esc(c.c)}</span> ← <b>${esc(c.e)}</b></p>`).join("")}</div><div><h2>أخطاء شائعة</h2>${sm.mistakes.map(x=>`<p class="a4m"><s>${esc(x.w)}</s><br><b>الصحيح:</b> ${esc(x.r)}</p>`).join("")}</div></div>
      <h2>المصطلحات</h2><dl class="a4t">${L.terms.map(t=>`<div><dt>${esc(t.k)}</dt><dd>${esc(t.d)} ${t.p?`<small>(ص${t.p})</small>`:""}</dd></div>`).join("")}</dl>
      ${cmp?`<h2 class="pb">مقارنة: الموصلات والعازلات</h2><table class="a4tb"><thead><tr><th></th>${cmp.cols.map(x=>`<th>${esc(x.h)}</th>`).join("")}</tr></thead><tbody>${cmp.rows.map(r=>`<tr><th>${esc(r.k)}</th>${r.v.map(v=>`<td>${esc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table>`:""}
      <h2>اختبر فهمك</h2><div class="a4q">${qs.map((q,i)=>`<div><b>${ar(i+1)}. ${esc(q.q)}</b><ul>${q.o.map((o,k)=>`<li>${letters[k]}) ${esc(o.t)}</li>`).join("")}</ul></div>`).join("")}</div>
      <p class="a4ans"><b>نموذج الإجابة:</b> ${qs.map((q,i)=>`${ar(i+1)}) ${letters[q.a]}`).join(" · ")}</p>
      <footer class="a4f">المصدر: كتاب الطالب – العلوم – الصف السابع – الجزء الثاني، للدرس. ${esc(CUR.school.credit)}.</footer></div>`;
  };
})();
