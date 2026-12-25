/* ===== سجل الصف: الأسماء على هذا الجهاز فقط، المشاركة، جمع النتائج برمز QR، النسخ الاحتياطي ===== */
(function(){
  const S = window.SCI, esc = S.esc, ar = S.ar;
  S.pages.class = async () => {
    const app = S.$("#app");
    const R = S.roster.all(), secs = CUR.school.sections, cur = S.store.get("class:sec", secs[0]), show = S.store.get("class:show", false);
    const names = R[cur] || [], size = names.length || S.store.get("secSize:"+cur, 33);
    const part = S.store.get("part:"+cur, {}), res = S.store.get("results", []);
    app.innerHTML = `<section class="wrap sec cls"><h2>سجل الصف</h2>
      <p class="sub">كل ما في هذه الصفحة محفوظ <b>على هذا الجهاز فقط</b>: لا يُرفع إلى الإنترنت، ولا يراه من يفتح رابط المنصة من جهاز آخر.</p>
      <div class="cgrid">
        <div class="ccard glass"><h3>١. أسماء الطلاب</h3>
          <p class="mute">${Object.keys(R).length?`محفوظ على هذا الجهاز: ${Object.keys(R).map(k=>`${esc(k)} (${ar(R[k].length)})`).join("، ")}`:"لا توجد أسماء بعد. استورد ملف CSV فيه عمودان: الاسم، الشعبة (مثل ١ع٣)."}</p>
          <div class="acts"><label class="btn pri">استيراد ملف CSV<input type="file" accept=".csv,.txt,text/csv,text/plain" class="sr csv"></label><button class="btn paste">لصق القائمة</button>${Object.keys(R).length?`<button class="btn ghost wipe">حذف الأسماء من هذا الجهاز</button>`:""}</div></div>
        <div class="ccard glass"><h3>٢. الشعبة</h3><div class="secs">${secs.map(s=>`<button class="secb ${s===cur?"on":""}" data-s="${s}">${s}</button>`).join("")}</div>
          <p class="mute">عدد الطلاب: ${names.length?ar(names.length)+" (من القائمة)":`<input type="number" class="field ssz" min="1" max="45" value="${size}" style="width:6rem;display:inline-block"> (بدون قائمة)`}</p>
          <div class="acts"><button class="btn warm pickr">طالب عشوائي</button><button class="btn tgl">${show?"إخفاء الأسماء":"إظهار الأسماء"}</button></div><p class="pickout" aria-live="polite"></p></div>
      </div>
      <div class="ccard glass"><h3>٣. نقاط المشاركة والسلوك — ${esc(cur)}</h3><p class="mute">اضغط + أو − بجانب رقم الطالب. ${show?"":"الأسماء مخفية؛ اضغط «إظهار الأسماء» لعرضها."}</p>
        <div class="plist">${Array.from({length:size},(_,i)=>{ const k=i+1, v=part[k]||0; return `<div class="prow"><span class="pn">${ar(k)}</span><span class="pname">${show&&names[i]?esc(names[i]):"طالب "+ar(k)}</span><b class="pv">${ar(v)}</b><button class="btn sm" data-p="${k}" data-d="1" aria-label="أضف نقطة للطالب ${k}">+</button><button class="btn sm" data-p="${k}" data-d="-1" aria-label="اطرح نقطة من الطالب ${k}">−</button></div>`; }).join("")}</div>
        <div class="acts"><button class="btn ghost prst">تصفير نقاط الشعبة</button></div></div>
      <div class="ccard glass"><h3>٤. استلام نتائج الواجبات (رمز QR)</h3>
        <p class="mute">اطلب من الطالب صورة بطاقة النتيجة، ثم اختر الصورة هنا (يمكن اختيار عدة صور). أو ألصق نص الرمز المكتوب تحت الـQR. القراءة تتم على جهازك دون إنترنت.</p>
        <div class="acts"><label class="btn pri">اختر صور البطاقات<input type="file" accept="image/*" multiple class="sr qri"></label><button class="btn pcode">لصق رمز نصي</button>${res.length?`<button class="btn csvb">نسخ النتائج CSV</button><button class="btn ghost rwipe">حذف النتائج</button>`:""}</div>
        <p class="qrst mute" aria-live="polite"></p>
        ${res.length?`<div class="scroll"><table class="rt"><thead><tr><th>الشعبة</th><th>الرقم</th>${show?"<th>الاسم</th>":""}<th>الدرس</th><th>الواجب</th><th>الدرجة</th><th>التاريخ</th><th>البصمة</th></tr></thead><tbody>${res.slice().reverse().map(r=>`<tr><td>${esc(r.sec)}</td><td>${ar(r.num)}</td>${show?`<td>${esc((R[r.sec]||[])[r.num-1]||"—")}</td>`:""}<td>${esc(r.id)}</td><td>${ar(r.n)}</td><td>${ar(r.score)}/${ar(r.total)}</td><td>${esc(ar(r.date))}</td><td>${r.ok?"سليمة":"<b style='color:#ff8a9a'>غير مطابقة</b>"}</td></tr>`).join("")}</tbody></table></div>`:"<p class='mute'>لا توجد نتائج بعد.</p>"}
        <p class="mute"><b>حدود هذه الطريقة:</b> البصمة تكشف التعديل اليدوي العابر على الرمز، لكنها ليست حماية حقيقية؛ فمن يعرف طريقة توليدها يستطيع تزويرها. للدرجات الرسمية اعتمد التصحيح داخل الصف.</p></div>
      <div class="ccard glass"><h3>٥. النسخ الاحتياطي</h3><p class="mute">انقل كل بيانات المنصة (التعديلات، النقاط، الأسماء، النتائج) إلى جهاز آخر.</p><div class="acts"><button class="btn bk">إنشاء نسخة احتياطية</button><button class="btn rs">استعادة نسخة</button><button class="btn ghost allw">حذف كل بيانات المنصة من هذا الجهاز</button></div></div>
    </section>`;
    bind(app, cur, names, size);
  };

  function bind(app, cur, names, size){
    const re = () => S.pages.class();
    app.querySelectorAll(".secb").forEach(b=>b.onclick=()=>{ S.store.set("class:sec", b.dataset.s); re(); });
    app.querySelector(".tgl").onclick = () => { S.store.set("class:show", !S.store.get("class:show", false)); re(); };
    app.querySelector(".ssz")?.addEventListener("change", e => { S.store.set("secSize:"+cur, Math.max(1,Math.min(45,+S.en(e.target.value)||33))); re(); });
    const doImport = txt => { const { out, n } = S.roster.parseCSV(txt); if(!n){ S.toast("لم أجد أسماء. تأكد أن في كل سطر: الاسم ثم الشعبة"); return; } const R = S.roster.all(); Object.assign(R, out); S.roster.save(R); S.toast(`حُفظ ${ar(n)} اسمًا على هذا الجهاز فقط`); re(); };
    app.querySelector(".csv").onchange = e => { const f = e.target.files[0]; if(!f) return; const r = new FileReader(); r.onload = () => doImport(r.result); r.readAsText(f, "utf-8"); };
    app.querySelector(".paste").onclick = () => S.dialog(`<h3>لصق قائمة الأسماء</h3><p class="mute">كل سطر: الاسم ثم الشعبة (مفصولين بفاصلة أو مسافة جدولة). تُحفظ على هذا الجهاز فقط.</p><textarea class="field pt" rows="8"></textarea><div class="acts"><button class="btn pri go">حفظ</button></div>`,{mount:(el,close)=>el.querySelector(".go").onclick=()=>{ doImport(el.querySelector(".pt").value); close(); }});
    app.querySelector(".wipe")?.addEventListener("click", async () => { if(await S.confirm("حذف كل أسماء الطلاب من هذا الجهاز؟","احذف")){ S.store.del("roster"); re(); } });
    app.querySelector(".pickr").onclick = () => { const o = app.querySelector(".pickout"), k = 1 + Math.floor(Math.random()*size); o.textContent = "…"; S.sound.tick(); setTimeout(()=>{ o.innerHTML = `<b>${S.store.get("class:show",false)&&names[k-1]?esc(names[k-1]):"الطالب رقم "+ar(k)}</b>`; S.sound.pop(); }, 450); };
    app.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{ const P = S.store.get("part:"+cur, {}); P[b.dataset.p] = (P[b.dataset.p]||0) + (+b.dataset.d); S.store.set("part:"+cur, P); b.parentElement.querySelector(".pv").textContent = ar(P[b.dataset.p]); if(+b.dataset.d>0) S.sound.ok(); });
    app.querySelector(".prst").onclick = async () => { if(await S.confirm(`تصفير نقاط المشاركة في ${cur}؟`,"صفّر")){ S.store.del("part:"+cur); re(); } };

    /* استلام النتائج */
    const addCode = txt => { const p = String(txt).trim().split("|"); if(p.length!==9 || p[0]!=="SCI7") return false;
      const sig = p.pop(), ok = S.sig(p.join("|"))===sig, res = S.store.get("results", []);
      const r = { id:p[1], n:p[2], sec:S.ar(String(p[3]).replace("-","ع")), num:+p[4], score:+p[5], total:+p[6], date:p[7], ok };
      if(!res.some(x=>x.id===r.id&&x.n===r.n&&x.sec===r.sec&&x.num===r.num&&x.score===r.score&&x.date===r.date)) res.push(r);
      S.store.set("results", res); return true; };
    app.querySelector(".pcode").onclick = () => S.dialog(`<h3>لصق رمز النتيجة</h3><textarea class="field pc" rows="4" placeholder="SCI7|L01|1|…"></textarea><div class="acts"><button class="btn pri go">إضافة</button></div>`,{mount:(el,close)=>el.querySelector(".go").onclick=()=>{ const lines = el.querySelector(".pc").value.split(/\s+/).filter(Boolean); const n = lines.filter(addCode).length; close(); S.toast(n?`أُضيفت ${ar(n)} نتيجة`:"الرمز غير صالح"); re(); }});
    app.querySelector(".qri").onchange = async e => { const st = app.querySelector(".qrst"); if(!window.jsQR){ st.textContent = "جارٍ تحميل قارئ الرموز…"; try{ await S.load("lib/jsQR.js"); }catch(err){ st.textContent = "تعذّر تحميل قارئ الرموز."; return; } }
      let ok = 0, bad = 0; for(const f of e.target.files){ try{ const bmp = await createImageBitmap(f); const sc = Math.min(1, 1400/Math.max(bmp.width,bmp.height)); const c = document.createElement("canvas"); c.width = Math.round(bmp.width*sc); c.height = Math.round(bmp.height*sc); const x = c.getContext("2d"); x.drawImage(bmp,0,0,c.width,c.height); const d = x.getImageData(0,0,c.width,c.height); const q = jsQR(d.data, c.width, c.height); if(q && addCode(q.data)) ok++; else bad++; }catch(err){ bad++; } }
      st.textContent = `قُرئت ${ar(ok)} بطاقة${bad?`، وتعذّرت قراءة ${ar(bad)} (جرّب صورة أوضح أو الصق الرمز النصي)`:""}.`; if(ok) setTimeout(re, 900); };
    app.querySelector(".csvb")?.addEventListener("click", async () => { const R = S.roster.all(), show = S.store.get("class:show",false); const rows = [["الشعبة","الرقم"].concat(show?["الاسم"]:[]).concat(["الدرس","الواجب","الدرجة","من","التاريخ","البصمة"])].concat(S.store.get("results",[]).map(r=>[r.sec, r.num].concat(show?[(R[r.sec]||[])[r.num-1]||""]:[]).concat([r.id,r.n,r.score,r.total,r.date,r.ok?"سليمة":"غير مطابقة"])));
      const txt = "﻿" + rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n");
      try{ await navigator.clipboard.writeText(txt); S.toast("نُسخت النتائج؛ ألصقها في Excel"); }catch(err){ S.dialog(`<h3>النتائج CSV</h3><textarea class="field" rows="10" readonly>${esc(txt)}</textarea>`); } });
    app.querySelector(".rwipe")?.addEventListener("click", async () => { if(await S.confirm("حذف كل النتائج المستلمة من هذا الجهاز؟","احذف")){ S.store.del("results"); re(); } });

    /* النسخ الاحتياطي */
    app.querySelector(".bk").onclick = () => { const txt = JSON.stringify(S.store.backup()); S.dialog(`<h3>نسخة احتياطية</h3><p class="mute">انسخ النص واحفظه في ملف نصي على جهازك. فيه أسماء الطلاب إن كانت محفوظة؛ احفظه في مكان آمن.</p><textarea class="field" rows="8" readonly>${esc(txt)}</textarea><div class="acts"><button class="btn pri cp">نسخ</button></div>`,{mount:el=>el.querySelector(".cp").onclick=async()=>{ try{ await navigator.clipboard.writeText(txt); S.toast("نُسخت النسخة الاحتياطية"); }catch(e){ el.querySelector("textarea").select(); } }}); };
    app.querySelector(".rs").onclick = () => S.dialog(`<h3>استعادة نسخة احتياطية</h3><textarea class="field rt2" rows="8" placeholder="ألصق نص النسخة الاحتياطية"></textarea><div class="acts"><button class="btn pri go">استعادة</button></div>`,{mount:(el,close)=>el.querySelector(".go").onclick=()=>{ try{ S.store.restore(JSON.parse(el.querySelector(".rt2").value)); close(); S.toast("استُعيدت البيانات"); re(); }catch(e){ S.toast("النص غير صالح"); } }});
    app.querySelector(".allw").onclick = async () => { if(await S.confirm("حذف كل بيانات المنصة من هذا الجهاز (الأسماء، النقاط، التعديلات، النتائج)؟ لا يمكن التراجع إلا بنسخة احتياطية.","احذف الكل")){ S.store.keys().forEach(k=>S.store.del(k)); S.toast("حُذفت كل البيانات"); re(); } };
  }
})();
