/* ===== الواجبات المُلعّبة: الطالب يختار شعبته ثم رقمه، ثم جولتان، ثم بطاقة نتيجة برمز QR ===== */
(function(){
  const S = window.SCI, esc = S.esc, ar = S.ar;
  S.pages.hw = async (args) => {
    const [id, n] = args, app = S.$("#app"), m = S.lessonMeta(id);
    if(!m || !S.hasBank(id)){ app.innerHTML = `<div class="wrap sec"><h2>الواجب قيد الإعداد</h2><a class="btn" href="#home">الرئيسية</a></div>`; return; }
    const L = await S.loadLesson(id), B = S.banks[id], H = B.hw[n]; const u = S.unitMeta(m.unit);
    if(!H){ app.innerHTML = `<div class="wrap sec"><h2>لا يوجد هذا الواجب</h2></div>`; return; }
    const me = S.store.get("hw:me", {});
    const shell = body => `<section class="hw" style="--c1:${u.c1};--c2:${u.c2}"><div class="wrap"><div class="hwh"><span class="kick">${esc(L.title)} · الجزء ${m.part===1?"الأول":"الثاني"}</span><h1>${esc(H.title)}</h1></div><div class="hwb glass">${body}</div></div></section>`;

    /* ١) اختيار الشعبة والرقم */
    const pick = () => {
      app.innerHTML = shell(`<h2>من أنت؟</h2><p class="mute">اختر شعبتك ثم رقمك في كشف الصف. لا نطلب اسمك.</p>
        <div class="secs">${CUR.school.sections.map(s=>`<button class="secb ${me.sec===s?"on":""}" data-s="${s}">${s}</button>`).join("")}</div>
        <label class="numl">رقمك في الكشف<input type="number" class="field num" min="1" max="45" inputmode="numeric" value="${me.num||""}" placeholder="مثلًا ١٢"></label>
        <div class="acts"><button class="btn pri start" ${me.sec?"":"disabled"}>ابدأ الواجب</button></div>
        <p class="mute">الواجب جولتان: اختيار من متعدد، ثم «صح أم خطأ». كل إجابة تأتيك معها شرح.</p>`);
      let sec = me.sec;
      app.querySelectorAll(".secb").forEach(b=>b.onclick=()=>{ sec=b.dataset.s; app.querySelectorAll(".secb").forEach(x=>x.classList.toggle("on",x===b)); app.querySelector(".start").disabled=false; });
      app.querySelector(".start").onclick=()=>{ const num = parseInt(S.en(app.querySelector(".num").value),10); if(!sec||!(num>=1&&num<=45)){ S.toast("اختر الشعبة واكتب رقمك من ١ إلى ٤٥"); return; } S.store.set("hw:me",{sec,num}); play(sec,num); };
    };

    /* ٢) اللعب */
    const play = (sec, num) => {
      const qs = S.shuffle(H.q.map(x=>S.qById(id,x))), tfs = S.shuffle(H.tf.map(x=>B.tf.find(t=>t.id===x)));
      const total = qs.length + tfs.length; let i = 0, score = 0, pts = 0, streak = 0, best = 0, firstTry = 0; const missed = []; const t0 = Date.now();
      const hud = () => `<div class="hwhud"><span>السؤال ${ar(Math.min(i+1,total))} من ${ar(total)}</span><div class="pbar"><i style="width:${100*i/total}%"></i></div><span class="ptsb">النقاط: <b>${ar(pts)}</b></span><span class="strk ${streak>=3?"hot":""}">سلسلة: ${ar(streak)}</span></div>`;
      const level = () => pts >= total*8 ? "خبير الشحنات" : pts >= total*5 ? "مستكشف متقدم" : "مستكشف";
      const step = () => {
        if(i >= total) return finish();
        const box = app.querySelector(".hwb");
        if(i < qs.length){ const q = qs[i];
          box.innerHTML = hud() + `<span class="round">الجولة الأولى: اختر الإجابة · ${"★".repeat(q.lv)}</span><div class="hq"></div><div class="acts"><button class="btn pri nx" hidden>التالي</button></div>`;
          let tries = 0;
          S.mcq(box.querySelector(".hq"), q, { single:true,
            onRight:(qq, first)=>{ if(first){ score++; firstTry++; streak++; best=Math.max(best,streak); pts += 10 + (streak>=3?5:0); } box.querySelector(".nx").hidden=false; box.querySelector(".ptsb b").textContent=ar(pts); },
            onWrong:()=>{ streak=0; missed.push(q.id); box.querySelector(".nx").hidden=false; } });
        } else { const t = tfs[i-qs.length];
          box.innerHTML = hud() + `<span class="round">الجولة الثانية: صح أم خطأ؟</span><p class="tfq">${esc(t.t)}</p><div class="tfb"><button class="btn tf" data-v="1">صح</button><button class="btn tf" data-v="0">خطأ</button></div><div class="fb"></div><div class="acts"><button class="btn pri nx" hidden>التالي</button></div>`;
          box.querySelectorAll(".tf").forEach(b=>b.onclick=()=>{ const ok = (b.dataset.v==="1")===t.ok; box.querySelectorAll(".tf").forEach(x=>x.disabled=true); b.classList.add(ok?"right":"wrong");
            const fb = box.querySelector(".fb"); fb.className = "fb " + (ok?"good":"badf"); fb.innerHTML = `<b>${ok?"إجابة صحيحة":"ليست صحيحة"}</b><p>${esc(t.why)}</p>`;
            if(ok){ score++; streak++; best=Math.max(best,streak); pts += 10 + (streak>=3?5:0); S.sound.ok(); } else { streak=0; missed.push(t.id); S.sound.bad(); }
            box.querySelector(".nx").hidden=false; });
        }
        box.querySelector(".nx").onclick = () => { i++; step(); };
      };
      const finish = () => {
        const mins = Math.max(1, Math.round((Date.now()-t0)/60000)), pct = Math.round(100*score/total);
        const payload = ["SCI7", id, n, S.en(sec).replace("ع","-"), num, score, total, S.en(new Date().toLocaleDateString("en-GB"))].join("|"); /* رموز ASCII فقط ليقرأها QR بلا تشويه */
        const code = payload + "|" + S.sig(payload);
        try{ missed.forEach(x=>S.me.wrong(id+":"+x)); S.me.xp(pts); }catch(e){}
        const att = S.store.get("hw:att", []); att.push({ id, n, sec, num, score, total, at: Date.now() }); S.store.set("hw:att", att.slice(-50));
        const rev = missed.map(x => S.qById(id,x) || B.tf.find(t=>t.id===x)).filter(Boolean);
        app.querySelector(".hwb").innerHTML = `<div class="res"><div class="rescard"><span class="kick">${esc(CUR.school.credit)} – ${esc(CUR.school.name)}</span><h2>بطاقة النتيجة</h2>
          <div class="rgrid"><div><small>الشعبة</small><b>${esc(sec)}</b></div><div><small>الرقم</small><b>${ar(num)}</b></div><div><small>الدرجة</small><b>${ar(score)} / ${ar(total)}</b></div><div><small>النقاط</small><b>${ar(pts)}</b></div></div>
          <p class="lvl">لقبك: <b>${level()}</b> · أطول سلسلة: ${ar(best)} · ${ar(pct)}٪</p><div class="qr" aria-label="رمز QR لنتيجتك"></div><p class="mute">صوّر البطاقة وأرسلها لمعلمك، أو اعرض الرمز عليه.</p><code class="rc">${esc(code)}</code></div>
          ${rev.length?`<div class="rev"><h3>راجع أخطاءك</h3>${rev.map(r=>`<div class="rv1"><b>${esc(r.q||r.t)}</b><p>${esc(r.q?("الصحيح: "+r.o[r.a].t+" — "+r.x):r.why)}</p></div>`).join("")}</div>`:`<p class="okc" style="text-align:center">لم تخطئ في أي سؤال. ممتاز!</p>`}
          <div class="acts" style="justify-content:center"><button class="btn again">أعد المحاولة</button><a class="btn pri" href="#info-${id}">الملخص البصري</a>${n==="1"?`<a class="btn" href="#hw-${id}-2">الواجب الثاني</a>`:""}</div></div>`;
        try{ const qr = qrcode(0,"M"); qr.addData(code); qr.make(); app.querySelector(".qr").innerHTML = qr.createSvgTag({ cellSize:5, margin:2, scalable:true }); }catch(e){ app.querySelector(".qr").textContent = "تعذّر إنشاء الرمز؛ أرسل النص أدناه."; }
        if(pct>=70){ S.sound.win(); }
        app.querySelector(".again").onclick = () => play(sec, num);
      };
      app.innerHTML = shell(""); step();
    };
    if(!window.qrcode){ try{ await S.load("lib/qrcode.js"); }catch(e){} }
    pick();
  };
})();
