/* ===== أقسام الفئة ج: مؤشرات الأثر، إصدار الزيارات، الجولة الإرشادية، ملفات التحقيق، مختبر الحساسات، بطاقات الإجابة بالكاميرا ===== */
(function(){
  const S = window.SCI, esc = S.esc, ar = S.ar, $ = S.$;
  const page = (h, sub, body) => `<section class="wrap sec mp"><h2>${h}</h2>${sub?`<p class="sub">${sub}</p>`:""}${body}</section><footer class="foot"><div class="wrap"><span>${esc(CUR.school.credit)} – ${esc(CUR.school.name)}</span><a href="#tools">كل الأدوات</a> <a href="#home">الرئيسية</a></div></footer>`;
  const loc = `<p class="mute localnote">البيانات في هذه الصفحة محفوظة <b>على هذا الجهاز فقط</b> ولا تُرسل إلى أي مكان.</p>`;
  const L4 = ["أ","ب","ج","د"];
  const dayKey = () => Math.floor((Date.now()+3*36e5)/864e5);

  /* ---------- مؤشرات الأثر (محلية) ---------- */
  S.pages.impact = async () => {
    const me = S.me.get(), self = S.store.get("self",{}), tm = S.store.get("timss",[]), mis2 = S.store.get("mis2",{}), pace = S.store.get("pace",{}), lic = S.store.get("safety",null);
    const lessons = CUR.lessons.length, doneSelf = Object.keys(self).length, mastered = Object.keys(me.master||{}).length;
    const dom = { know:[0,0], apply:[0,0], reason:[0,0] }; tm.forEach(r=>Object.keys(dom).forEach(k=>{ dom[k][0]+=r.s[k][0]; dom[k][1]+=r.s[k][1]; }));
    const pc = k => dom[k][1] ? Math.round(100*dom[k][0]/dom[k][1])+"٪" : "—";
    const paceN = Object.keys(pace).length, topMis = Object.entries(mis2).sort((a,b)=>b[1]-a[1]).slice(0,3);
    $("#app").innerHTML = page("مؤشرات الأثر", "أرقام من نشاطك على هذا الجهاز فقط، تساعد المعلم على رؤية أين يتحرك التعلم وأين يتعثر. لا تُنشر ولا تحتوي أسماء.", `<div class="cgrid">
      <div class="ccard glass"><h3>النشاط</h3><div class="big">${ar(me.xp)}<small> نقطة خبرة</small></div><p>المستوى ${ar(S.me.level(me.xp))} · أطول سلسلة ${ar(me.best)} · أوسمة ${ar(Object.keys(me.badges).length)}</p></div>
      <div class="ccard glass"><h3>التعلم الذاتي</h3><div class="big">${ar(doneSelf)}<small> من ${ar(lessons)} درسًا</small></div><p>دروس أنجزت مساراتها الثلاثة.</p></div>
      <div class="ccard glass"><h3>ميدان TIMSS</h3><p>المعرفة: <b>${pc("know")}</b> · التطبيق: <b>${pc("apply")}</b> · الاستدلال: <b>${pc("reason")}</b></p><p class="mute">${ar(tm.length)} جولة محفوظة.</p></div>
      <div class="ccard glass"><h3>أخطاء بانتظار المراجعة</h3><div class="big">${ar(Object.keys(me.mis).length)}</div>${topMis.length?`<p>أكثر الدروس أفكارًا خاطئة: ${topMis.map(([k,v])=>esc(S.lessonMeta(k).title)+" ("+ar(v)+")").join("، ")}</p>`:`<p class="mute">لم يُشغَّل كاشف المفاهيم الخاطئة بعد.</p>`}</div>
      <div class="ccard glass"><h3>وتيرة المنهج (للمعلم)</h3><div class="big">${ar(paceN)}<small> درسًا-شعبة</small></div><p>من أصل ${ar(lessons*CUR.school.sections.length)} (٢٠ درسًا × ٩ شعب).</p></div>
      <div class="ccard glass"><h3>رخصة السلامة</h3><p>${lic?"سارية بدرجة "+ar(lic.s)+" من "+ar(lic.t):"لم تُنجَز بعد"}</p></div></div>${loc}`);
  };

  /* ---------- الجولة الإرشادية ---------- */
  const TOUR = [["الدرس التفاعلي","كل درس عرض شرائح للسبورة مع مؤقت وخريطة الدرس ونرد للأسماء.","lesson-L01"],["الملخص البصري","صفحة وملف PDF لكل درس: فكرة، مفاهيم، سبب ونتيجة، أخطاء شائعة، اختبر فهمك.","info-L05"],["الواجبات المُلعّبة","واجبان لكل درس، محاولتان، وبطاقة نتيجة برمز QR بلا اسم.","hw-L05-1"],["التدريب","ملك السلسلة والتحدي اليومي ودفتر الأخطاء والبطاقات الذكية.","practice"],["كاشف المفاهيم الخاطئة","يعرض إجابات خاطئة شائعة ويشرح سبب كل خطأ.","mis"],["ميدان TIMSS","أسئلة زمنية بحسب المعرفة والتطبيق والاستدلال.","timss"],["استوديو المعلم وصانع الاختبارات","أسئلتك تُلعب في الألعاب، واختبار بنموذجين ومفتاح.","exam"],["سجل الصف والتحليل","أسماء محلية فقط، وتحليل سهولة السؤال وتمييزه.","analysis"]];
  S.pages.tour = async (args) => { const i = Math.max(0, Math.min(TOUR.length-1, (+S.en(args[0]||"1")||1)-1)), t = TOUR[i];
    $("#app").innerHTML = page("الجولة الإرشادية", `الخطوة ${ar(i+1)} من ${ar(TOUR.length)}`, `<div class="ccard glass"><h3>${esc(t[0])}</h3><p class="big2">${esc(t[1])}</p><div class="acts"><a class="btn pri" href="#${t[2]}">افتح هذا القسم</a>${i>0?`<a class="btn" href="#tour-${i}">السابق</a>`:""}${i<TOUR.length-1?`<a class="btn" href="#tour-${i+2}">التالي</a>`:`<a class="btn" href="#tools">كل الأدوات</a>`}</div></div>`); };

  /* ---------- إصدار الزيارات: صفحة واحدة تعرض ما في المنصة بالأرقام الفعلية ---------- */
  S.pages.vip = async () => { const P = await S.pool(); const sc = CUR.school;
    $("#app").innerHTML = page("إصدار الزيارات", `${esc(sc.credit)} – ${esc(sc.name)} · ${esc(sc.subject)} · ${esc(sc.grade)}`, `<div class="cgrid">
      <div class="ccard glass"><div class="big">${ar(CUR.lessons.length)}</div><p>درسًا في ${ar(CUR.units.length)} فصول، لكل درس عرض تفاعلي وملخص بصري وخطة.</p></div>
      <div class="ccard glass"><div class="big">${ar(P.Q.length)}</div><p>سؤالًا في بنك الأسئلة، لكل سؤال تعليل وتلميح وسبب خطأ كل خيار.</p></div></div>
      <div class="ccard glass"><h3>الطالب محور التعلم</h3><p>الطالب يقرر مساره ويتحقق بنفسه من فهمه:</p><div class="chips"><a class="btn" href="#self">التعلم الذاتي</a><a class="btn" href="#mis">كاشف المفاهيم الخاطئة</a><a class="btn" href="#timss">ميدان TIMSS</a><a class="btn" href="#qa">سين جيم</a><a class="btn" href="#games">ألعاب الحصة</a><a class="btn" href="#cases">ملفات التحقيق</a><a class="btn" href="#stem">STEM</a></div></div>
      <div class="ccard glass"><h3>التقويم والمتابعة</h3><div class="chips"><a class="btn" href="#analysis">تحليل النتائج</a><a class="btn" href="#exam">صانع الاختبارات</a><a class="btn" href="#diff">التعلم المتمايز</a><a class="btn" href="#impact">مؤشرات الأثر</a><a class="btn" href="#pace">خريطة الوتيرة</a></div></div>${loc}`); };

  /* ---------- ملفات التحقيق: حالات استدلالية قصيرة ---------- */
  const CASES = [
    { u:6, t:"لغز البالون والجدار", s:"فركت منى بالونًا بشعرها ثم قرّبته من جدار الصف فالتصق به.", c:["البالون بعد الفرك صار مشحونًا.","الجدار متعادل كهربائيًا قبل التقريب."], q:"أفضل تفسير لالتصاق البالون:", o:["البالون المشحون يُحدِث إعادة توزيع للشحنات في الجدار المتعادل فيجذبه","البالون صار مغناطيسًا يجذب الجدار","الجدار اكتسب شحنة مماثلة لشحنة البالون فتجاذبا","الجاذبية الأرضية هي التي تلصق البالون"], a:0, w:["","المغناطيس يجذب مواد معينة كالحديد، والجذب هنا كهربائي.","الشحنتان المتماثلتان تتنافران ولا تتجاذبان.","الجاذبية تسحب الأجسام نحو الأرض لا نحو الجدار."], x:"الشحنات المختلفة تتجاذب، والبالون المشحون يحرّك شحنات الجدار فيظهر قرب سطحه شحنة مخالفة تجذبه." },
    { u:7, t:"الحيوان الغامض في الصخور", s:"وجد طالب حيوانًا جسمه رخو، له صدفة صلبة وقدم عضلية يزحف بها.", c:["لا توجد لديه أرجل مفصلية.","جسمه غير مقسّم إلى حلقات."], q:"ينتمي الحيوان إلى:", o:["المفصليات","الرخويات","الشوكيات","الديدان الحلقية"], a:1, w:["المفصليات لها هيكل خارجي صلب وأرجل مفصلية.","","الشوكيات جلدها شائك وتماثلها شعاعي.","الديدان الحلقية أجسامها مقسمة إلى حلقات وبلا صدفة."], x:"الجسم الرخو والصدفة والقدم العضلية صفات الرخويات." },
    { u:8, t:"الزاحف أم البرمائي؟", s:"عثرت مجموعة على حيوان جلده جاف مغطى بحراشف، يضع بيضًا بقشرة جلدية على اليابسة.", c:["دمه بارد.","لا يحتاج إلى الماء لوضع بيضه."], q:"هذا الحيوان من:", o:["البرمائيات","الطيور","الزواحف","الأسماك"], a:2, w:["جلد البرمائيات رطب وتضع بيضها في الماء.","الطيور ذات دم حار وجسمها مغطى بالريش.","","الأسماك تعيش في الماء وتتنفس بالخياشيم."], x:"الجلد الجاف بالحراشف والبيض ذو القشرة الجلدية على اليابسة صفات الزواحف." },
    { u:9, t:"من حفر هذا الوادي؟", s:"في جبل عالٍ وادٍ على شكل حرف U عميق، وتغطي قمة الجبل ثلوج دائمة.", c:["الوادي واسع القاع وجوانبه شديدة الانحدار.","لا توجد حوله كثبان رملية."], q:"العامل الأرجح في تشكيله:", o:["الرياح","الجليديات","الزلازل","التجوية الكيميائية وحدها"], a:1, w:["الرياح تنحت وتكوّن الكثبان لا أودية U.","","الزلازل تصدّع الصخور ولا تحفر أودية بهذا الشكل.","التجوية تفتت الصخر، لكنها لا تنقل الفتات وتحفر الوادي وحدها."], x:"الجليديات كتل ضخمة تنزلق فتحفر أودية على شكل U." },
    { u:10, t:"رحلة الطاقة في اللوح الشمسي", s:"لوح شمسي يضيء مصباحًا صغيرًا فيسخن المصباح قليلًا.", c:["اللوح يستقبل ضوء الشمس.","المصباح يعطي ضوءًا وحرارة."], q:"أي تحول للطاقة يحدث في اللوح؟", o:["حركية إلى ضوئية","ضوئية إلى كهربائية","كيميائية إلى صوتية","نووية إلى حرارية"], a:1, w:["لا حركة هنا تتحول إلى ضوء.","","لا مواد كيميائية تتفاعل في اللوح لإنتاج صوت.","الشمس ضوؤها هو المستقبَل في اللوح، ولا تفاعل نووي داخله."], x:"الخلايا الشمسية تحوّل الطاقة الضوئية إلى طاقة كهربائية." }
  ];
  S.pages.cases = async (args) => { const i = args[0]!=null && args[0]!=="" ? +S.en(args[0])-1 : -1, app = $("#app");
    if(!(i>=0 && i<CASES.length)){ app.innerHTML = page("ملفات التحقيق", "خمس حالات غامضة، لكل فصل حالة: اقرأ القرائن ثم استنتج.", `<div class="tgrid">${CASES.map((c,k)=>`<a class="tl" href="#cases-${k+1}"><small class="tag">الفصل ${ar(c.u)}</small><b>${esc(c.t)}</b></a>`).join("")}</div>`); return; }
    const c = CASES[i]; app.innerHTML = page(esc(c.t), "", `<div class="ccard glass"><p class="big2">${esc(c.s)}</p><h4>القرائن</h4><ul>${c.c.map(x=>`<li>${esc(x)}</li>`).join("")}</ul><div class="qq"></div><div class="acts">${i<CASES.length-1?`<a class="btn pri" href="#cases-${i+2}">الحالة التالية</a>`:""}<a class="btn" href="#cases">كل الحالات</a></div></div>`);
    S.mcq(app.querySelector(".qq"), { q:c.q, o:c.o.map((t,k)=>({t,w:c.w[k]})), a:c.a, x:c.x, hint:"ارجع إلى القرائن." }, { single:true, onRight:(_,f)=>f&&S.me.xp(8) }); };

  /* ---------- مختبر الحساسات: ميكروفون وتسارع الجهاز، محليًا ---------- */
  S.pages.sensors = async () => { const app = $("#app");
    app.innerHTML = page("مختبر الحساسات", "قِس بحساسات جهازك: مستوى الصوت (الميكروفون) والتسارع. لا يُسجَّل صوت ولا يُرسل شيء؛ القراءة تُعرض ثم تُمسح.", `<div class="cgrid"><div class="ccard glass"><h3>مستوى الصوت</h3><div class="big snd">—</div><div class="fbar"><i class="sb"></i></div><div class="acts"><button class="btn pri mic">شغّل الميكروفون</button><button class="btn mstop" hidden>أوقف</button></div><p class="mute">الرقم نسبي (٠–١٠٠) وليس ديسيبل معايَرًا.</p></div>
      <div class="ccard glass"><h3>التسارع</h3><div class="big acc">—</div><div class="acts"><button class="btn pri acb">شغّل حساس الحركة</button></div><p class="mute">يعمل على الجوال والتابلت؛ حرّك الجهاز وراقب الرقم.</p></div></div>`);
    let stream = null, raf = 0, ctx = null; const stopMic = () => { cancelAnimationFrame(raf); stream && stream.getTracks().forEach(t=>t.stop()); stream = null; ctx && ctx.close().catch(()=>{}); ctx = null; const mb = app.querySelector(".mic"), ms = app.querySelector(".mstop"); if(mb) mb.hidden = false; if(ms) ms.hidden = true; };
    app.querySelector(".mic").onclick = async () => { if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){ S.toast("هذا المتصفح لا يدعم الميكروفون"); return; }
      try{ stream = await navigator.mediaDevices.getUserMedia({ audio:true }); }catch(e){ S.toast("لم يُسمح باستعمال الميكروفون"); return; }
      ctx = new (window.AudioContext||window.webkitAudioContext)(); const an = ctx.createAnalyser(); an.fftSize = 1024; ctx.createMediaStreamSource(stream).connect(an); const buf = new Uint8Array(an.fftSize);
      app.querySelector(".mic").hidden = true; app.querySelector(".mstop").hidden = false; const loop = () => { an.getByteTimeDomainData(buf); let m = 0; for(const v of buf) m += (v-128)*(v-128); const lv = Math.min(100, Math.round(Math.sqrt(m/buf.length)*3)); app.querySelector(".snd").textContent = ar(lv); app.querySelector(".sb").style.width = lv+"%"; raf = requestAnimationFrame(loop); }; loop(); };
    app.querySelector(".mstop").onclick = stopMic;
    app.querySelector(".acb").onclick = async () => { if(typeof DeviceMotionEvent === "undefined"){ S.toast("لا يوجد حساس حركة في هذا الجهاز"); return; }
      try{ if(DeviceMotionEvent.requestPermission){ const r = await DeviceMotionEvent.requestPermission(); if(r!=="granted"){ S.toast("لم يُسمح بالحساس"); return; } } }catch(e){ return; }
      let got = false; const h = e => { const a = e.accelerationIncludingGravity; if(!a) return; got = true; const m = Math.sqrt((a.x||0)**2+(a.y||0)**2+(a.z||0)**2); const el = app.querySelector(".acc"); if(el) el.textContent = ar(m.toFixed(1))+" م/ث²"; }; window.addEventListener("devicemotion", h);
      const off = () => { window.removeEventListener("devicemotion", h); window.removeEventListener("hashchange", off); }; window.addEventListener("hashchange", off); setTimeout(()=>{ if(!got) S.toast("لم تصل قراءات من الجهاز"); }, 2500); };
    const off2 = () => { stopMic(); window.removeEventListener("hashchange", off2); }; window.addEventListener("hashchange", off2);
  };

  /* ---------- بطاقات الإجابة بالكاميرا: رمز QR لكل طالب، ودوران البطاقة يحدد الإجابة (أ ب ج د) ---------- */
  const L4s = L4;
  const decodeTile = (data, w, h, max) => { const out = [], d = new Uint8ClampedArray(data);
    for(let n=0;n<max;n++){ const r = jsQR(d, w, h, { inversionAttempts:"dontInvert" }); if(!r) break;
      const l = r.location, tl = l.topLeftFinderPattern, tr = l.topRightFinderPattern; const ang = (Math.atan2(tr.y-tl.y, tr.x-tl.x)*180/Math.PI+360)%360, k = Math.round(ang/90)%4;
      const cs = [l.topLeftCorner,l.topRightCorner,l.bottomLeftCorner,l.bottomRightCorner], xs = cs.map(p=>p.x), ys = cs.map(p=>p.y);
      out.push({ code:r.data, ans:L4s[k], ang:Math.round(ang), cx:(Math.min(...xs)+Math.max(...xs))/2, cy:(Math.min(...ys)+Math.max(...ys))/2 });
      const x0 = Math.max(0,Math.floor(Math.min(...xs))-4), x1 = Math.min(w,Math.ceil(Math.max(...xs))+4), y0 = Math.max(0,Math.floor(Math.min(...ys))-4), y1 = Math.min(h,Math.ceil(Math.max(...ys))+4);
      for(let y=y0;y<y1;y++){ const o = (y*w+x0)*4; d.fill(255, o, o+(x1-x0)*4); } }
    return out; };
  /* jsQR يقرأ رمزًا واحدًا لكل صورة، فيُقسَّم الإطار إلى مربعات متداخلة ويُقرأ كل مربع على حدة */
  const decodeAll = (img, max=6) => { const W = img.width, H = img.height, seen = new Map();
    for(const [fx, fy, minS] of [[2,2,600],[3,2,480],[4,3,380],[6,4,320]]){
      const tw = Math.min(W, Math.max(minS, Math.round(W/fx))), th = Math.min(H, Math.max(minS, Math.round(H/fy))), sx = Math.max(1, Math.round(tw/3)), sy = Math.max(1, Math.round(th/3));
      const xs = new Set(), ys = new Set(); for(let x=0; x+tw<W+sx; x+=sx) xs.add(Math.min(x, W-tw)); for(let y=0; y+th<H+sy; y+=sy) ys.add(Math.min(y, H-th));
      for(const y of ys) for(const x of xs){ const t = new Uint8ClampedArray(tw*th*4); for(let r=0;r<th;r++){ const o = ((y+r)*W+x)*4; t.set(img.data.subarray(o, o+tw*4), r*tw*4); }
        for(const r of decodeTile(t, tw, th, max)) if(!seen.has(r.code)) seen.set(r.code, r); } }
    return [...seen.values()]; };
  S.cardsDecode = decodeAll;
  S.pages.cards = async () => { const app = $("#app"); if(!window.jsQR){ try{ await S.load("lib/jsQR.js"); }catch(e){} } if(!window.qrcode){ try{ await S.load("lib/qrcode.js"); }catch(e){} }
    const secs = CUR.school.sections, sec0 = S.store.get("cards:sec", secs[0]), n0 = S.store.get("cards:n", 30);
    app.innerHTML = page("بطاقات الإجابة بالكاميرا", "اطبع لكل طالب بطاقة برمز QR. عند الإجابة يرفع الطالب البطاقة بحيث يكون حرف إجابته على الحافة العليا، ثم تمسح الكاميرا الصف فتُسجَّل الإجابات. البطاقة تحمل الشعبة ورقم الطالب فقط.", `
      <div class="ccard glass"><h3>١. اطبع البطاقات</h3><label>الشعبة <select class="field cs" style="display:inline-block;width:auto">${secs.map(s=>`<option ${s===sec0?"selected":""}>${esc(s)}</option>`).join("")}</select></label> <label>عدد الطلاب <input class="field cn" type="number" min="1" max="60" value="${n0}" style="width:5rem;display:inline-block"></label><div class="acts"><button class="btn pri pc">ولّد البطاقات</button><button class="btn" onclick="window.print()">طباعة</button></div></div>
      <div class="cardg"></div>
      <div class="ccard glass noprint"><h3>٢. امسح الإجابات</h3><label>الإجابة الصحيحة <select class="field ck" style="display:inline-block;width:auto">${L4.map(l=>`<option>${l}</option>`).join("")}</select></label><div class="acts"><button class="btn pri cam">شغّل الكاميرا</button><button class="btn scn" hidden>امسح الآن</button><button class="btn cst" hidden>أوقف الكاميرا</button></div><video class="vid" playsinline muted hidden style="width:100%;max-width:560px;border-radius:14px"></video><div class="cres" aria-live="polite"></div></div>${loc}`);
    const gen = () => { const sec = app.querySelector(".cs").value, n = Math.max(1,Math.min(60,+app.querySelector(".cn").value||30)); S.store.set("cards:sec",sec); S.store.set("cards:n",n);
      app.querySelector(".cardg").innerHTML = Array.from({length:n},(_,i)=>{ const code = ["SCI7C", S.en(sec).replace("ع","-"), i+1].join("|"); const q = qrcode(0,"M"); q.addData(code); q.make(); return `<div class="acard"><span class="la">أ</span><span class="lb">ب</span><span class="lc">ج</span><span class="ld">د</span><div class="cq">${q.createSvgTag({cellSize:4,margin:2})}</div><b>${esc(sec)} · ${ar(i+1)}</b></div>`; }).join(""); };
    app.querySelector(".pc").onclick = gen; gen();
    let stream = null; const v = app.querySelector(".vid"), res = app.querySelector(".cres"); const stop = () => { stream && stream.getTracks().forEach(t=>t.stop()); stream = null; if(!v.isConnected) return; v.hidden = true; app.querySelector(".cam").hidden = false; app.querySelector(".scn").hidden = app.querySelector(".cst").hidden = true; };
    app.querySelector(".cam").onclick = async () => { if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){ S.toast("الكاميرا غير مدعومة في هذا المتصفح"); return; } try{ stream = await navigator.mediaDevices.getUserMedia({ video:{ facingMode:"environment", width:{ideal:1920} } }); }catch(e){ S.toast("لم يُسمح باستعمال الكاميرا"); return; } v.srcObject = stream; await v.play(); v.hidden = false; app.querySelector(".cam").hidden = true; app.querySelector(".scn").hidden = app.querySelector(".cst").hidden = false; };
    app.querySelector(".cst").onclick = stop; const off = () => { stop(); window.removeEventListener("hashchange", off); }; window.addEventListener("hashchange", off);
    app.querySelector(".scn").onclick = () => { const c = document.createElement("canvas"); c.width = v.videoWidth; c.height = v.videoHeight; const cx = c.getContext("2d", { willReadFrequently:true }); cx.drawImage(v,0,0); const r = decodeAll(cx.getImageData(0,0,c.width,c.height)); show(r); };
    const show = r => { const ok = app.querySelector(".ck").value, seen = new Map(); r.filter(x=>/^SCI7C\|/.test(x.code)).forEach(x=>seen.set(x.code.split("|").slice(1).join("-"), x.ans)); const arr = [...seen.entries()].sort(); const cnt = { "أ":0,"ب":0,"ج":0,"د":0 }; arr.forEach(([,a])=>cnt[a]++); const right = arr.filter(([,a])=>a===ok).length;
      res.innerHTML = `<p>قُرئت <b>${ar(arr.length)}</b> بطاقة · صحيح <b>${ar(right)}</b> · خطأ <b>${ar(arr.length-right)}</b></p><p>التوزيع: ${L4.map(l=>`${l}: ${ar(cnt[l])}`).join(" · ")}</p><details><summary>التفاصيل بالأرقام</summary><ul>${arr.map(([id,a])=>`<li>${esc(ar(id.replace("-","/")))}: ${a} ${a===ok?"✓":"✗"}</li>`).join("")}</ul></details>`; };
    S._cardsShow = show;
  };
})();
