/* ===== أقسام الأولوية ب: سين جيم، كاشف المفاهيم الخاطئة، ميدان TIMSS، غرفة الإنقاذ، التعلم الذاتي،
   التعلم المتمايز، الكتيّب، فيلم الدرس، خريطة الوتيرة، استوديو المجموعات، رخصة السلامة، STEM، بطاقات QR، البطولات، ألعاب الحصة ===== */
(function(){
  const S = window.SCI, esc = S.esc, ar = S.ar, $ = S.$;
  const page = (h, sub, body) => `<section class="wrap sec mp"><h2>${h}</h2>${sub?`<p class="sub">${sub}</p>`:""}${body}</section><footer class="foot"><div class="wrap"><span>${esc(CUR.school.credit)} – ${esc(CUR.school.name)}</span><a href="#tools">كل الأدوات</a> <a href="#home">الرئيسية</a></div></footer>`;
  const loc = `<p class="mute localnote">البيانات في هذه الصفحة محفوظة <b>على هذا الجهاز فقط</b> ولا تُرسل إلى أي مكان.</p>`;
  const L4 = ["أ","ب","ج","د"];
  const rnd = (n) => Math.floor(Math.random()*n);
  const shuf = a => { a = a.slice(); for(let i=a.length-1;i>0;i--){ const j = rnd(i+1); [a[i],a[j]] = [a[j],a[i]]; } return a; };
  const fmt = q => { const o = shuf(q.o.map((x,i)=>({x,i}))); return { q:q.q, o:o.map(z=>z.x), a:o.findIndex(z=>z.i===q.a), x:q.x, hint:q.hint }; };
  const lessonSel = (cur, id="lsel", all=true) => `<label class="mute">الدرس: <select class="field" id="${id}" style="max-width:24rem;display:inline-block">${all?'<option value="">كل الدروس</option>':""}${CUR.lessons.filter(l=>S.hasBank(l.id)).map(l=>`<option value="${l.id}" ${l.id===cur?"selected":""}>${esc(l.code)} · ${esc(l.title)} (جـ${ar(l.part)})</option>`).join("")}</select></label>`;
  const bindSel = (name, id="lsel") => { const e = $("#"+id); if(e) e.onchange = () => S.go(name + (e.value?"-"+e.value:"")); };
  const lid0 = a => (a[0]||"").startsWith("L") ? a[0] : "";
  const dayKey = () => Math.floor((Date.now()+3*36e5)/864e5);
  const printBtn = `<button class="btn" onclick="window.print()">طباعة / حفظ PDF</button>`;
  const pool = async () => S.pool();
  const sm = async id => { const L = await S.loadLesson(id); return L.summary || null; };

  /* ---------- سين جيم: بطاقات سؤال ← جواب مع التعليل ---------- */
  S.pages.qa = async (args) => {
    const lid = lid0(args), P = await pool(), Q = lid ? P.Q.filter(q=>q.lid===lid) : P.Q; let i = 0; const order = shuf(Q);
    const app = $("#app"); app.innerHTML = page("سين جيم", "اقرأ السؤال، أجب في ذهنك أو مع زميلك، ثم اقلب البطاقة لترى الجواب وتعليله.", `<div class="ccard glass">${lessonSel(lid)}</div><div class="qaw"></div>`);
    bindSel("qa");
    const w = app.querySelector(".qaw"), go = () => { const q = order[i % order.length], ok = q.o[q.a].t;
      w.innerHTML = `<div class="ccard glass qacard"><small class="tag">${esc(q.ltitle)} · ${ar(i+1)} من ${ar(order.length)}</small><h3>س: ${esc(q.q)}</h3><p class="mute">${q.o.map((o,k)=>`${L4[k]}) ${esc(o.t)}`).join(" · ")}</p>
        <div class="ans" hidden><h3>ج: ${esc(ok)}</h3><p>${esc(q.x)}</p></div><div class="acts"><button class="btn pri flip">اقلب البطاقة</button><button class="btn nx">التالي</button></div></div>`;
      w.querySelector(".flip").onclick = e => { w.querySelector(".ans").hidden = false; e.target.hidden = true; };
      w.querySelector(".nx").onclick = () => { i++; go(); }; };
    go();
  };

  /* ---------- كاشف المفاهيم الخاطئة: هل الإجابة المقترحة صحيحة؟ يُظهر سبب كل خطأ شائع ---------- */
  S.pages.mis = async (args) => {
    const lid = lid0(args), P = await pool(), app = $("#app"); const Q = lid ? P.Q.filter(q=>q.lid===lid) : P.Q;
    const cl = []; Q.forEach(q => q.o.forEach((o,k)=>{ if(k===q.a) cl.push({ q, t:o.t, ok:true, why:q.x }); else if(o.w) cl.push({ q, t:o.t, ok:false, why:o.w }); }));
    const items = shuf(cl.filter(c=>!c.ok)).slice(0,10).concat(shuf(cl.filter(c=>c.ok)).slice(0,6)); const run = shuf(items);
    const st = S.store.get("mis2", {}); let i = 0, hit = 0; const wrongL = {};
    app.innerHTML = page("كاشف المفاهيم الخاطئة", "تُعرض عليك إجابات مقترحة بعضها صحيح وبعضها فكرة خاطئة شائعة. احكم، ثم اقرأ السبب. الهدف كشف الفكرة الخاطئة لا تسجيل درجة.", `<div class="ccard glass">${lessonSel(lid)}</div><div class="misw"></div>${loc}`);
    bindSel("mis"); const w = app.querySelector(".misw");
    const go = () => { if(i>=run.length){ const rows = Object.entries(wrongL).sort((a,b)=>b[1]-a[1]);
        Object.entries(wrongL).forEach(([k,v])=>{ st[k] = (st[k]||0)+v; }); S.store.set("mis2", st);
        w.innerHTML = `<div class="ccard glass rescard"><h3>نتيجة الكشف: ${ar(hit)} من ${ar(run.length)}</h3>${rows.length?`<p>الدروس التي ظهرت فيها أفكار خاطئة عندك:</p><ul>${rows.map(([k,v])=>`<li>${esc(S.lessonMeta(k).title)} (جـ${ar(S.lessonMeta(k).part)}): ${ar(v)}</li>`).join("")}</ul><p>راجع هذه الدروس من صفحة التدريب.</p>`:`<p>لم تقع في أي فكرة خاطئة هذه الجولة.</p>`}<div class="acts"><button class="btn pri again">جولة جديدة</button></div></div>`;
        w.querySelector(".again").onclick = () => S.go("mis"+(lid?"-"+lid:"")); return; }
      const c = run[i]; w.innerHTML = `<div class="ccard glass"><small class="tag">${esc(c.q.ltitle)} · ${ar(i+1)} من ${ar(run.length)}</small><p><b>السؤال:</b> ${esc(c.q.q)}</p><p class="big2"><b>إجابة مقترحة:</b> ${esc(c.t)}</p><div class="acts"><button class="btn pri y">صحيحة</button><button class="btn warm n">خاطئة</button></div><div class="fb" aria-live="polite"></div></div>`;
      const ans = v => { const ok = v===c.ok; if(ok) hit++; else wrongL[c.q.lid] = (wrongL[c.q.lid]||0)+1;
        w.querySelectorAll(".acts .btn").forEach(b=>b.disabled=true);
        w.querySelector(".fb").innerHTML = `<p class="${ok?"good":"badf"}"><b>${ok?"حكمك صحيح":"حكمك غير صحيح"}</b> — العبارة ${c.ok?"صحيحة":"خاطئة"}.</p><p>${esc(c.why)}</p><button class="btn pri nx">التالي</button>`; w.querySelector(".nx").onclick = () => { i++; go(); }; };
      w.querySelector(".y").onclick = () => ans(true); w.querySelector(".n").onclick = () => ans(false); };
    go();
  };

  /* ---------- ميدان TIMSS: أسئلة المعرفة والتطبيق والاستدلال بزمن محدد ---------- */
  S.pages.timss = async (args) => {
    const lid = lid0(args), P = await pool(), app = $("#app"); const src = lid ? P.Q.filter(q=>q.lid===lid) : P.Q;
    const pick = []; ["know","apply","reason"].forEach(l => pick.push(...shuf(src.filter(q=>q.lvl===l)).slice(0,5)));
    const run = shuf(pick), names = { know:"المعرفة", apply:"التطبيق", reason:"الاستدلال" }; let i = 0; const sc = { know:[0,0], apply:[0,0], reason:[0,0] }; let tm = null;
    app.innerHTML = page("ميدان TIMSS", "١٥ سؤالًا بالتساوي بين المعرفة والتطبيق والاستدلال، لكل سؤال ٩٠ ثانية، ثم تقرير بمستوى كل مجال.", `<div class="ccard glass">${lessonSel(lid)}</div><div class="tmw"></div>`);
    bindSel("timss"); const w = app.querySelector(".tmw");
    const go = () => { clearInterval(tm); if(i>=run.length){ const m = S.store.get("timss", []); m.push({ d:dayKey(), l:lid||"all", s:sc }); S.store.set("timss", m.slice(-30));
        w.innerHTML = `<div class="ccard glass rescard"><h3>تقرير الميدان</h3><table class="a4tb"><thead><tr><th>المجال</th><th>الصحيح</th><th>النسبة</th></tr></thead><tbody>${Object.entries(sc).map(([k,v])=>`<tr><td>${names[k]}</td><td>${ar(v[0])} من ${ar(v[1])}</td><td>${ar(v[1]?Math.round(100*v[0]/v[1]):0)}٪</td></tr>`).join("")}</tbody></table><div class="acts"><button class="btn pri again">جولة جديدة</button></div></div>`; w.querySelector(".again").onclick = () => S.go("timss"+(lid?"-"+lid:"")); return; }
      const q = run[i]; let left = 90; w.innerHTML = `<div class="ccard glass"><div class="chainb">${names[q.lvl]} · ${ar(i+1)} من ${ar(run.length)} · <b class="tl2">${ar(left)}</b> ث</div><div class="qq"></div><div class="acts"><button class="btn pri nx" hidden>التالي</button></div></div>`;
      let done = false; const fin = ok => { if(done) return; done = true; clearInterval(tm); sc[q.lvl][1]++; if(ok) sc[q.lvl][0]++; S.me.xp(ok?6:1); if(!ok) S.me.wrong(q.key); const n = w.querySelector(".nx"); n.hidden = false; n.onclick = () => { i++; go(); }; };
      S.mcq(w.querySelector(".qq"), fmt(q), { single:true, onRight:(_,f)=>fin(f), onWrong:()=>fin(false) });
      tm = setInterval(() => { left--; const e = w.querySelector(".tl2"); if(e) e.textContent = ar(left); if(left<=0){ w.querySelectorAll(".opt").forEach(b=>b.disabled=true); fin(false); } }, 1000); };
    go();
  };

  /* ---------- غرفة الإنقاذ: مراجعة سريعة قبل الاختبار ---------- */
  S.pages.cram = async (args) => {
    const app = $("#app"); const picked = (S.store.get("cram:sel", [])).filter(x=>S.hasBank(x));
    const ls = CUR.lessons.filter(l=>S.hasBank(l.id));
    app.innerHTML = page("غرفة الإنقاذ", "اختر الدروس التي ستُختبر فيها، فتحصل على فكرة كل درس ومفاهيمه وأصعب أسئلته وأخطائك المسجلة.", `<div class="ccard glass"><div class="chips">${ls.map(l=>`<label class="chip"><input type="checkbox" value="${l.id}" ${picked.includes(l.id)?"checked":""}> ${esc(l.code)} جـ${ar(l.part)}</label>`).join(" ")}</div><div class="acts"><button class="btn pri go">ابدأ المراجعة</button></div></div><div class="crw"></div>${loc}`);
    app.querySelector(".go").onclick = async () => { const sel = [...app.querySelectorAll(".chips input:checked")].map(x=>x.value); S.store.set("cram:sel", sel); if(!sel.length){ S.toast("اختر درسًا واحدًا على الأقل"); return; }
      const P = await pool(), me = S.me.get(), w = app.querySelector(".crw"); w.innerHTML = "";
      for(const id of sel){ const m = S.lessonMeta(id), s = await sm(id), hard = shuf(P.Q.filter(q=>q.lid===id && q.lv===3)).slice(0,3), mine = P.Q.filter(q=>q.lid===id && me.mis[q.key]).slice(0,3);
        w.insertAdjacentHTML("beforeend", `<div class="ccard glass"><h3>${esc(m.code)} · ${esc(m.title)} (جـ${ar(m.part)})</h3>${s?`<p><b>الفكرة:</b> ${esc(s.idea)}</p><ul>${s.concepts.map(c=>`<li><b>${esc(c.h)}:</b> ${esc(c.t)}</li>`).join("")}</ul>`:""}
          <h4>أصعب الأسئلة (اقلب للجواب)</h4>${hard.map(q=>`<details><summary>${esc(q.q)}</summary><p>${esc(q.o[q.a].t)} — ${esc(q.x)}</p></details>`).join("")}
          ${mine.length?`<h4>أسئلة أخطأت فيها سابقًا</h4>${mine.map(q=>`<details><summary>${esc(q.q)}</summary><p>${esc(q.o[q.a].t)} — ${esc(q.x)}</p></details>`).join("")}`:""}<a class="btn sm" href="#practice-${id}">تدرّب على الدرس</a></div>`); } };
  };

  /* ---------- التعلم الذاتي: مسار من ثلاث خطوات لكل درس ---------- */
  S.pages.self = async (args) => {
    const lid = lid0(args), app = $("#app"); const done = S.store.get("self", {});
    if(!lid){ app.innerHTML = page("وضع التعلم الذاتي", "اختر درسًا، ثم اتبع الخطوات: اقرأ، أجب، ثم لخّص بكلماتك.", `<div class="tgrid">${CUR.lessons.filter(l=>S.hasBank(l.id)).map(l=>`<a class="tl ${done[l.id]?"ready":""}" href="#self-${l.id}"><span class="tag ${done[l.id]?"ok":""}">${done[l.id]?"أنجزته":"لم يبدأ"}</span><b>${esc(l.title)} (جـ${ar(l.part)})</b><small>${esc(l.code)}</small></a>`).join("")}</div>${loc}`); return; }
    const s = await sm(lid), L = await S.loadLesson(lid), P = await pool(), qs = shuf(P.Q.filter(q=>q.lid===lid)).slice(0,5), m = S.lessonMeta(lid); let step = 0, right = 0, qi = 0;
    const body = app; const render = () => {
      if(step===0) body.innerHTML = page(`${esc(m.title)} — الخطوة ١: اقرأ`, "", `<div class="ccard glass">${s?`<p><b>الفكرة الأساسية:</b> ${esc(s.idea)}</p><ul>${s.concepts.map(c=>`<li><b>${esc(c.h)}:</b> ${esc(c.t)}</li>`).join("")}</ul>`:""}<h4>الأهداف</h4><ol>${L.goals.map(g=>`<li>${esc(g.t)}</li>`).join("")}</ol><div class="acts"><button class="btn pri nx">انتقل للأسئلة</button></div></div>`);
      else if(step===1){ if(qi>=qs.length){ step = 2; render(); return; } body.innerHTML = page(`${esc(m.title)} — الخطوة ٢: أجب`, `السؤال ${ar(qi+1)} من ${ar(qs.length)}`, `<div class="ccard glass"><div class="qq"></div><div class="acts"><button class="btn pri nx" hidden>التالي</button></div></div>`); let d=false; const f = ok => { if(d) return; d = true; if(ok) right++; else S.me.wrong(qs[qi].key); body.querySelector(".nx").hidden = false; };
        S.mcq(body.querySelector(".qq"), fmt(qs[qi]), { single:true, onRight:(_,f1)=>f(f1), onWrong:()=>f(false) }); body.querySelector(".nx").onclick = () => { qi++; render(); }; return; }
      else body.innerHTML = page(`${esc(m.title)} — الخطوة ٣: لخّص`, "", `<div class="ccard glass"><p>أصبت ${ar(right)} من ${ar(qs.length)}.</p><p>اكتب ثلاث جمل بكلماتك عمّا تعلمته في هذا الدرس، ثم اضغط «أنجزت».</p><textarea class="field" rows="5" aria-label="ملخصك"></textarea><div class="acts"><button class="btn pri fin">أنجزت</button><a class="btn" href="#self">دروس أخرى</a></div></div>${loc}`);
      const n = body.querySelector(".nx"); if(n && step===0) n.onclick = () => { step = 1; render(); };
      const f = body.querySelector(".fin"); if(f) f.onclick = () => { done[lid] = { d:dayKey(), s:right }; S.store.set("self", done); S.me.xp(20); S.toast("سُجّل الإنجاز على هذا الجهاز"); S.go("self"); };
    }; render();
  };

  /* ---------- التعلم المتمايز: ورقة بثلاثة مستويات ---------- */
  S.pages.diff = async (args) => {
    const lid = lid0(args), P = await pool(), app = $("#app"); const src = lid ? P.Q.filter(q=>q.lid===lid) : [];
    const lv = [[1,"مستوى الدعم","أسئلة معرفة مباشرة مع التلميح"],[2,"المستوى الأساسي","أسئلة تطبيق"],[3,"مستوى التحدي","أسئلة استدلال"]];
    const sec = lv.map(([n,t,d]) => { const qs = src.filter(q=>q.lv===n).slice(0,5); return `<div class="ccard glass"><h3>${t}</h3><p class="mute">${d}</p><ol>${qs.map(q=>`<li><b>${esc(q.q)}</b><br>${q.o.map((o,k)=>`${L4[k]}) ${esc(o.t)}`).join(" &nbsp; ")}${n===1?`<br><small class="mute">تلميح: ${esc(q.hint)}</small>`:""}</li>`).join("")}</ol></div>`; }).join("");
    const key = lv.map(([n,t]) => `<b>${t}:</b> ` + src.filter(q=>q.lv===n).slice(0,5).map((q,i)=>`<span class="ky">${ar(i+1)}-${L4[q.a]}</span>`).join(" ")).join(" &nbsp;|&nbsp; ");
    app.innerHTML = page("التعلم المتمايز", "ورقة عمل بثلاثة مستويات لكل درس؛ وزّع المستوى حسب نتائج الطلاب في صفحة التحليل.", `<div class="ccard glass">${lessonSel(lid,"lsel",false)} ${lid?printBtn:""}</div>${lid?sec+`<p class="mute"><b>مفتاح الإجابة:</b> ${key}</p>`:"<p>اختر درسًا.</p>"}`);
    const e = $("#lsel"); if(e){ if(!lid) e.insertAdjacentHTML("afterbegin","<option value='' selected>— اختر —</option>"); e.onchange = () => e.value && S.go("diff-"+e.value); }
  };

  /* ---------- الكتيّب المصوّر القابل للطباعة ---------- */
  S.pages.booklet = async (args) => {
    const lid = lid0(args), app = $("#app"); if(!lid){ app.innerHTML = page("الكتيّب المصوّر", "كتيّب مطبوع لكل درس: ملخص ومصطلحات وعبارات صح/خطأ وأسئلة وسطور للكتابة.", `<div class="tgrid">${CUR.lessons.filter(l=>S.hasBank(l.id)).map(l=>`<a class="tl" href="#booklet-${l.id}"><b>${esc(l.title)} (جـ${ar(l.part)})</b><small>${esc(l.code)}</small></a>`).join("")}</div>`); return; }
    const L = await S.loadLesson(lid), s = L.summary, m = S.lessonMeta(lid), B = S.banks[lid] || (await S.loadBank(lid), S.banks[lid]), I = (S.illus && S.illus[lid]) || {};
    const tf = B.tf.slice(0,8), mq = B.q.filter(q=>q.lv<=2).slice(0,6);
    app.innerHTML = `<section class="wrap sec mp booklet"><div class="noprint">${printBtn} <a class="btn" href="#booklet">دروس أخرى</a></div>
      <div class="a4"><h1>${esc(L.title)}</h1><p class="mute">${esc(CUR.school.credit)} – ${esc(CUR.school.name)} · ${esc(m.code)} · جـ${ar(m.part)}</p><p>الاسم / الرقم: ......................... الشعبة: ...........</p>
      ${s?`<p class="a4idea"><b>الفكرة الأساسية:</b> ${esc(s.idea)}</p>${s.concepts.map(c=>`<div>${c.svg&&I[c.svg]?`<div class="a4p">${I[c.svg]()}</div>`:""}<b>${esc(c.h)}</b><p>${esc(c.t)}</p></div>`).join("")}`:""}
      <h2>المصطلحات</h2><dl class="a4t">${L.terms.map(t=>`<div><dt>${esc(t.k)}</dt><dd>${esc(t.d)}</dd></div>`).join("")}</dl>
      <h2 class="pb">صح أم خطأ؟</h2><ol>${tf.map(t=>`<li>${esc(t.t)} &nbsp; ☐ صح &nbsp; ☐ خطأ</li>`).join("")}</ol>
      <h2>اختر الإجابة الصحيحة</h2><ol>${mq.map(q=>`<li><b>${esc(q.q)}</b><br>${q.o.map((o,k)=>`${L4[k]}) ${esc(o.t)}`).join(" &nbsp; ")}</li>`).join("")}</ol>
      <h2>اكتب بكلماتك</h2>${"<p class='ln'></p>".repeat(5)}
      <p class="a4ans"><b>مفتاح الإجابة:</b> صح/خطأ: ${tf.map((t,i)=>`<span class="ky">${ar(i+1)}-${t.ok?"صح":"خطأ"}</span>`).join(" ")} &nbsp;|&nbsp; الاختيار: ${mq.map((q,i)=>`<span class="ky">${ar(i+1)}-${L4[q.a]}</span>`).join(" ")}</p></div></section>`;
  };

  /* ---------- فيلم الدرس: عرض متحرك مدته نحو دقيقة، من ملخص الدرس ---------- */
  S.pages.film = async (args) => {
    const lid = lid0(args), app = $("#app"); if(!lid){ app.innerHTML = page("فيلم الدرس", "عرض متحرك قصير (نحو دقيقة) يُولَّد من ملخص كل درس؛ مناسب لبداية الحصة أو نهايتها.", `<div class="tgrid">${CUR.lessons.filter(l=>S.hasBank(l.id)).map(l=>`<a class="tl" href="#film-${l.id}"><b>${esc(l.title)} (جـ${ar(l.part)})</b><small>${esc(l.code)}</small></a>`).join("")}</div>`); return; }
    const s = await sm(lid), L = await S.loadLesson(lid), m = S.lessonMeta(lid), u = S.unitMeta(m.unit); if(!s){ app.innerHTML = page("فيلم الدرس","","<p>لا ملخص لهذا الدرس.</p>"); return; }
    const fr = [{ k:"الدرس", h:L.title, t:`الفصل ${ar(u.n)}: ${u.title}` }, { k:"الفكرة الأساسية", h:"", t:s.idea }, ...s.concepts.map((c,i)=>({ k:"مفهوم "+ar(i+1), h:c.h, t:c.t })), ...s.causeEffect.slice(0,3).map(c=>({ k:"سبب ← نتيجة", h:c.c, t:"← "+c.e })), ...s.mistakes.slice(0,2).map(x=>({ k:"فكرة خاطئة", h:x.w, t:"الصحيح: "+x.r })), { k:"سؤال الختام", h:"", t:(S.qById(lid,s.test[0])||{}).q || "راجع ما تعلمته" }];
    const dur = Math.max(5, Math.min(8, Math.round(60/fr.length))); let i = 0, tm = null, play = true;
    app.innerHTML = `<section class="wrap sec mp filmw" style="--u1:${u.c1};--u2:${u.c2}"><div class="film glass" aria-live="polite"></div><div class="fbar"><i></i></div><div class="acts"><button class="btn pri pp">إيقاف مؤقت</button><button class="btn prv">السابق</button><button class="btn nxt">التالي</button><a class="btn" href="#film">دروس أخرى</a><span class="mute">${ar(fr.length)} مشهدًا · نحو ${ar(fr.length*dur)} ثانية</span></div></section>`;
    const el = app.querySelector(".film"), bar = app.querySelector(".fbar i"); const show = () => { const f = fr[i]; el.innerHTML = `<div class="fs"><small>${esc(f.k)}</small>${f.h?`<h2>${esc(f.h)}</h2>`:""}<p>${esc(f.t)}</p></div>`; bar.style.transition = "none"; bar.style.width = (100*i/fr.length)+"%"; requestAnimationFrame(()=>requestAnimationFrame(()=>{ bar.style.transition = `width ${dur}s linear`; bar.style.width = (100*(i+1)/fr.length)+"%"; })); };
    const tick = () => { clearTimeout(tm); if(!play) return; tm = setTimeout(() => { if(i<fr.length-1){ i++; show(); tick(); } else play = false; }, dur*1000); };
    app.querySelector(".pp").onclick = e => { play = !play; e.target.textContent = play?"إيقاف مؤقت":"تشغيل"; if(play){ if(i>=fr.length-1) i = 0; show(); tick(); } else { clearTimeout(tm); bar.style.transition = "none"; } };
    app.querySelector(".nxt").onclick = () => { if(i<fr.length-1){ i++; show(); tick(); } }; app.querySelector(".prv").onclick = () => { if(i>0){ i--; show(); tick(); } };
    const stop = () => { clearTimeout(tm); window.removeEventListener("hashchange", stop); }; window.addEventListener("hashchange", stop); show(); tick();
  };

  /* ---------- خريطة الوتيرة (للمعلم): أين وصلت في كل شعبة ---------- */
  S.pages.pace = async () => {
    const app = $("#app"), secs = CUR.school.sections, ls = CUR.lessons, P = S.store.get("pace", {});
    app.innerHTML = page("خريطة الوتيرة", "علّم كل درس أُنجز في كل شعبة لترى الفروق بين الشعب. تُحفظ العلامات على هذا الجهاز فقط.", `<div class="ccard glass" style="overflow:auto"><table class="a4tb pace"><thead><tr><th>الدرس</th>${secs.map(s=>`<th>${esc(s)}</th>`).join("")}</tr></thead><tbody>${ls.map(l=>`<tr><th scope="row">${esc(l.code)} جـ${ar(l.part)}</th>${secs.map(s=>`<td><input type="checkbox" aria-label="${esc(l.id)} ${esc(s)}" data-k="${l.id}|${s}" ${P[l.id+"|"+s]?"checked":""}></td>`).join("")}</tr>`).join("")}</tbody><tfoot><tr><th>المنجز</th>${secs.map(s=>`<td><b>${ar(ls.filter(l=>P[l.id+"|"+s]).length)}</b></td>`).join("")}</tr></tfoot></table></div>${loc}`);
    app.querySelectorAll(".pace input").forEach(c=>c.onchange = () => { const q = S.store.get("pace", {}); if(c.checked) q[c.dataset.k] = 1; else delete q[c.dataset.k]; S.store.set("pace", q); S.pages.pace(); });
  };

  /* ---------- استوديو المجموعات: توزيع عشوائي بأدوار ---------- */
  S.pages.groups = async () => {
    const app = $("#app"), secs = CUR.school.sections, cur = S.store.get("grp:sec", secs[0]), n = S.store.get("grp:n", 6), size = S.store.get("grp:size", 4);
    const roles = ["قائد المجموعة","مُقرِّر","مسؤول الأدوات","ضابط الوقت"];
    app.innerHTML = page("استوديو المجموعات", "يوزّع طلاب الشعبة على مجموعات بأدوار. إن لم تُدخل أسماء في سجل الصف تُستعمل أرقام الطلاب.", `<div class="ccard glass"><label>الشعبة <select class="field gs" style="display:inline-block;width:auto">${secs.map(s=>`<option ${s===cur?"selected":""}>${esc(s)}</option>`).join("")}</select></label> <label>حجم المجموعة <input class="field gz" type="number" min="2" max="8" value="${size}" style="width:5rem;display:inline-block"></label> <label>عدد الطلاب (إن لم يوجد سجل) <input class="field gn" type="number" min="4" max="60" value="${n}" style="width:5rem;display:inline-block"></label><div class="acts"><button class="btn pri mk">وزّع</button> ${printBtn}</div></div><div class="grw"></div>${loc}`);
    app.querySelector(".mk").onclick = () => { const sec = app.querySelector(".gs").value, z = Math.max(2,+app.querySelector(".gz").value||4), cnt = Math.max(4,+app.querySelector(".gn").value||24); S.store.set("grp:sec",sec); S.store.set("grp:size",z); S.store.set("grp:n",cnt);
      const ro = S.roster.of(sec), people = ro.length ? ro.map((r,i)=>r.name||r.n||("طالب "+ar(i+1))) : Array.from({length:cnt},(_,i)=>"طالب رقم "+ar(i+1)); const sh = shuf(people), g = Math.ceil(sh.length/z), out = Array.from({length:g},()=>[]); sh.forEach((p,i)=>out[i%g].push(p));
      app.querySelector(".grw").innerHTML = `<div class="tgrid">${out.map((m,i)=>`<div class="ccard glass"><h3>المجموعة ${ar(i+1)}</h3><ul>${m.map((p,k)=>`<li>${esc(p)} <small class="mute">— ${roles[k%roles.length]}</small></li>`).join("")}</ul></div>`).join("")}</div>`; };
    app.querySelector(".mk").click();
  };

  /* ---------- رخصة السلامة في المختبر ---------- */
  const SAFE = [
    ["قبل بدء أي نشاط عملي يجب أن:", "أقرأ الخطوات وأفهمها وأنتظر إذن المعلم", ["أبدأ بسرعة لأسبق زملائي","أستعمل الأدوات التي أريدها فقط"], "الإذن والفهم المسبق يمنعان الحوادث."],
    ["إذا انكسر زجاج أثناء العمل:", "أُبلغ المعلم فورًا ولا ألمس الزجاج", ["أجمعه بيدي بسرعة","أخفيه تحت الطاولة"], "الزجاج المكسور يجرح، ويتعامل معه المعلم بأدوات خاصة."],
    ["ارتداء النظارات الواقية مهم لأنه:", "يحمي العينين من الرذاذ والشظايا", ["يجعل الرؤية أوضح فقط","يمنع الحرارة عن الجسم كله"], "العين أكثر أعضاء الجسم حساسية للمواد."],
    ["عند تسخين مادة في أنبوب اختبار:", "أوجّه فوهته بعيدًا عني وعن زملائي", ["أنظر داخله لأرى ما يحدث","أغلقه بإحكام بسدادة"], "قد يتناثر السائل أو ينفجر الأنبوب المغلق."],
    ["تذوق المواد في المختبر:", "ممنوع دائمًا", ["مسموح إذا كانت تبدو مثل الطعام","مسموح بكمية صغيرة"], "قد تكون المادة سامة مهما بدت مألوفة."],
    ["قبل توصيل دائرة كهربائية بمصدر الطاقة:", "أتأكد أن يديّ جافتان وأن التوصيلات سليمة", ["أبلّل يديّ لأتأكد من التوصيل","أوصل كل الأسلاك دفعة واحدة"], "الماء يوصل الكهرباء ويزيد خطر الصعق."],
    ["الأسلاك الكهربائية التي يظهر نحاسها المكشوف:", "لا أستعملها وأُبلغ المعلم", ["ألفّها بيدي ثم أستعملها","أستعملها بحذر"], "النحاس المكشوف موصل قد يصعق من يلمسه."],
    ["بعد انتهاء النشاط:", "أنظّف مكاني وأغسل يديّ", ["أترك الأدوات للطالب التالي","أنصرف فور انتهاء الوقت"], "النظافة تزيل بقايا المواد عن اليدين والمكان."],
    ["إذا انسكبت مادة على جلدي:", "أُبلغ المعلم وأغسل المكان بالماء الجاري", ["أنتظر لأرى هل تؤذيني","أمسحها بملابسي"], "الغسل السريع يقلل أثر المادة ويحتاج إشراف المعلم."],
    ["الشعر الطويل والملابس الفضفاضة في المختبر:", "تُثبَّت قبل العمل", ["لا تهم","تُترك حرة لتبقى مريحة"], "قد تقترب من اللهب أو تعلق بالأدوات."],
    ["عند ملاحظة شيء غير آمن في المختبر:", "أُخبر المعلم فورًا", ["أتجاهله إن لم يخصني","أصلحه بنفسي"], "الإبلاغ المبكر يحمي الجميع."],
    ["الركض والمزاح داخل المختبر:", "ممنوعان لأنهما يسببان السقوط وكسر الأدوات", ["مسموحان في آخر الحصة","مسموحان عند الانتهاء من النشاط"], "المختبر مكان فيه مواد وأدوات حادة."]
  ].map((r,i)=>{ const pos = [1,2,0,2,1,0,2,1,0,2,1,0][i]; const o = r[2].slice(); o.splice(pos,0,r[1]); return { q:r[0], o:o.map((t,k)=>({ t, w: k===pos?"":"هذا تصرف غير آمن." })), a:pos, x:r[3], hint:"فكّر في حماية نفسك وزملائك." }; });
  S.pages.safety = async () => {
    const app = $("#app"), lic = S.store.get("safety", null); let i = 0, ok = 0; const qs = shuf(SAFE);
    app.innerHTML = page("رخصة السلامة في المختبر", `اثنا عشر سؤالًا، ولا بد من عشر إجابات صحيحة للحصول على الرخصة قبل الأنشطة العملية.`, `${lic?`<div class="ccard glass rescard"><h3>رخصتك سارية</h3><p>حصلت عليها بدرجة ${ar(lic.s)} من ${ar(lic.t)}. ${printBtn}</p></div>`:""}<div class="sfw ccard glass"></div>${loc}`);
    const w = app.querySelector(".sfw"), go = () => { if(i>=qs.length){ const pass = ok>=10; if(pass){ S.store.set("safety", { s:ok, t:qs.length, d:dayKey() }); S.me.xp(30); }
        w.innerHTML = `<div class="rescard"><h3>${pass?"حصلت على رخصة السلامة":"لم تبلغ الدرجة المطلوبة"}</h3><p>أجبت ${ar(ok)} من ${ar(qs.length)} إجابة صحيحة.</p><button class="btn pri again">${pass?"إعادة الاختبار":"حاول مرة أخرى"}</button></div>`; w.querySelector(".again").onclick = () => S.pages.safety(); return; }
      w.innerHTML = `<div class="chainb">${ar(i+1)} من ${ar(qs.length)}</div><div class="qq"></div><div class="acts"><button class="btn pri nx" hidden>التالي</button></div>`; let d=false; const f = r => { if(d) return; d = true; if(r) ok++; w.querySelector(".nx").hidden = false; };
      S.mcq(w.querySelector(".qq"), fmt(qs[i]), { single:true, onRight:(_,f1)=>f(f1), onWrong:()=>f(false) }); w.querySelector(".nx").onclick = () => { i++; go(); }; }; go();
  };

  /* ---------- بطاقات STEM: تحدٍّ لكل فصل ---------- */
  const STEM = {
    6: ["أوجد أفضل مادة تُصنع منها «مبعد شحنات»", "ادلك أنواعًا مختلفة من المواد بقطعة صوف وقِس عدد القصاصات الورقية التي تجذبها كل مادة.", "ما المادة التي جذبت أكبر عدد؟ وكيف تفسّر ذلك بانتقال الإلكترونات؟"],
    7: ["صمّم نموذجًا لحيوان لافقاري يناسب بيئة محددة", "اختر بيئة (بحرية أو أرضية) وصمّم من مواد مُعاد تدويرها حيوانًا لافقاريًا بصفات تناسبها.", "اشرح كيف تساعد كل صفة في تصميمك الحيوان على البقاء."],
    8: ["قارن بين غطاء الجسم في مجموعات الفقاريات", "جرّب كيف تحمي مواد مثل القطن والورق المقوى والبلاستيك قطرة ماء دافئة من البرودة خلال خمس دقائق.", "أي مادة تشبه الريش أو الفرو في العزل؟ ولماذا؟"],
    9: ["اختبر كيف يغيّر الماء شكل سطح الأرض", "صبّ الماء بسرعتين مختلفتين على منحدر من الرمل ولاحظ حجم الأخدود الذي يتكون.", "ما علاقة سرعة الماء بسرعة التعرية؟"],
    10: ["صمّم جهازًا يحوّل شكلًا من الطاقة إلى آخر", "استعمل مواد بسيطة لبناء جهاز يحوّل الطاقة الحركية إلى طاقة صوتية أو حرارية.", "ارسم مخطط تحولات الطاقة في جهازك وحدد الطاقة المفقودة."]
  };
  S.pages.stem = async () => { const app = $("#app");
    app.innerHTML = page("بطاقات STEM", "خمسة تحديات هندسية، لكل فصل تحدٍّ بمواد بسيطة. اقرأ بطاقة السلامة أولًا ولا تبدأ قبل إذن المعلم.", `<div class="tgrid">${CUR.units.map(u=>{ const c = STEM[u.n]; return `<div class="ccard glass" style="border-color:${u.c1}"><small class="tag">الفصل ${ar(u.n)}: ${esc(u.title)}</small><h3>${esc(c[0])}</h3><p><b>المهمة:</b> ${esc(c[1])}</p><p><b>فكّر وسجّل:</b> ${esc(c[2])}</p></div>`; }).join("")}</div><p class="mute">المواد المقترحة بسيطة وآمنة، وتحتاج مراجعة المعلم قبل التنفيذ. <a href="#safety">رخصة السلامة</a></p>`); };

  /* ---------- بطاقات QR لمحطات الصف ---------- */
  S.pages.qr = async () => { const app = $("#app"); if(!window.qrcode){ try{ await S.load("lib/qrcode.js"); }catch(e){} }
    const base = window.shareLink("").split("#")[0]; const ls = CUR.lessons.filter(l=>S.hasBank(l.id));
    app.innerHTML = page("بطاقات QR للمحطات", "بطاقة لكل درس: يمسحها الطالب بالجوال ليفتح تدريب الدرس مباشرة. اطبعها وعلّقها في المحطات.", `<div class="noprint ccard glass">${printBtn}</div><div class="qrg">${ls.map(l=>`<div class="qrc"><div class="qrs" data-u="${esc(base+"#t-practice-"+l.id)}"></div><b>${esc(l.title)}</b><small>${esc(l.code)} · جـ${ar(l.part)}</small></div>`).join("")}</div>`);
    app.querySelectorAll(".qrs").forEach(e=>{ try{ const q = qrcode(0,"M"); q.addData(e.dataset.u); q.make(); e.innerHTML = q.createSvgTag({ cellSize:3, margin:2 }); }catch(x){ e.textContent = "تعذّر الرمز"; } });
    if(!/^https?:/.test(location.protocol)) app.querySelector(".qrg").insertAdjacentHTML("beforebegin", `<p class="mute">تنبيه: الرمز يحمل عنوان الصفحة الحالية، لذا افتح المنصة من عنوانها النهائي قبل الطباعة.</p>`);
  };

  /* ---------- بطولات الصف: فرق، جولات أسئلة، نقاط يمنحها المعلم ---------- */
  S.pages.events = async (args) => {
    const lid = lid0(args), P = await pool(), app = $("#app"), src = lid ? P.Q.filter(q=>q.lid===lid) : P.Q; let teams = S.store.get("ev:teams", ["الصقور","النمور","الفهود","النسور"].map(n=>({ n, s:0 }))); let cur = null, turn = 0;
    const draw = () => { app.innerHTML = page("بطولات الصف", "شاشة للعرض على الجهاز: يظهر سؤال، يجيب الفريق الذي عليه الدور، ويمنح المعلم النقطة.", `<div class="ccard glass">${lessonSel(lid)} <label>الفرق <input class="field tn" type="number" min="2" max="8" value="${teams.length}" style="width:5rem;display:inline-block"></label></div>
      <div class="score">${teams.map((t,i)=>`<div class="ccard glass tm ${i===turn%teams.length?"on":""}"><b>${esc(t.n)}</b><div class="big">${ar(t.s)}</div><div class="acts"><button class="btn sm pl" data-i="${i}" aria-label="زِد نقطة ${esc(t.n)}">+١</button><button class="btn sm mn" data-i="${i}" aria-label="أنقص نقطة ${esc(t.n)}">−١</button></div></div>`).join("")}</div>
      <div class="ccard glass evq">${cur?`<small class="tag">الدور على فريق ${esc(teams[turn%teams.length].n)}</small><h3>${esc(cur.q)}</h3><ul>${cur.o.map((o,k)=>`<li>${L4[k]}) ${esc(o.t)}</li>`).join("")}</ul><details><summary>أظهر الجواب</summary><p><b>${esc(cur.o[cur.a].t)}</b> — ${esc(cur.x)}</p></details>`:`<p>اضغط «سؤال جديد» للبدء.</p>`}<div class="acts"><button class="btn pri nq">سؤال جديد</button><button class="btn rs">تصفير النقاط</button></div></div>${loc}`);
      bindSel("events"); app.querySelector(".tn").onchange = e => { const n = Math.max(2,Math.min(8,+e.target.value||4)); const nm = ["الصقور","النمور","الفهود","النسور","الأسود","الصواريخ","النجوم","الأمواج"]; teams = Array.from({length:n},(_,i)=>teams[i]||{ n:nm[i], s:0 }); S.store.set("ev:teams",teams); draw(); };
      app.querySelectorAll(".pl").forEach(b=>b.onclick=()=>{ teams[+b.dataset.i].s++; S.store.set("ev:teams",teams); S.sound.good && S.sound.good(); draw(); }); app.querySelectorAll(".mn").forEach(b=>b.onclick=()=>{ const t = teams[+b.dataset.i]; t.s = Math.max(0,t.s-1); S.store.set("ev:teams",teams); draw(); });
      app.querySelector(".nq").onclick = () => { cur = src[rnd(src.length)]; turn++; draw(); }; app.querySelector(".rs").onclick = async () => { if(await S.confirm("تصفير نقاط كل الفرق؟")){ teams.forEach(t=>t.s=0); S.store.set("ev:teams",teams); draw(); } }; };
    draw();
  };

  /* ---------- ألعاب الحصة: مطابقة المصطلحات وسباق صح/خطأ ---------- */
  S.pages.games = async (args) => {
    const lid = lid0(args), P = await pool(), app = $("#app"); const T = (lid ? P.T.filter(t=>t.lid===lid) : P.T);
    app.innerHTML = page("ألعاب الحصة", "لعبتان سريعتان للتثبيت: مطابقة المصطلح بتعريفه، وسباق صح أم خطأ.", `<div class="ccard glass">${lessonSel(lid)}</div><div class="tabs"><button class="tab on" data-g="m">مطابقة المصطلحات</button><button class="tab" data-g="t">سباق صح أم خطأ</button></div><div class="gmw"></div>`);
    bindSel("games"); const w = app.querySelector(".gmw");
    const match = () => { const set = shuf(T).slice(0,6); if(set.length<3){ w.innerHTML = "<p>عدد المصطلحات قليل في هذا النطاق.</p>"; return; } let sel = null, found = 0, tries = 0;
      const defs = shuf(set); w.innerHTML = `<p class="mute">اختر مصطلحًا ثم تعريفه. المحاولات: <b class="tr">٠</b></p><div class="mgrid"><div>${set.map((t,i)=>`<button class="btn mt" data-k="${i}">${esc(t.k)}</button>`).join("")}</div><div>${defs.map(t=>`<button class="btn md" data-k="${set.indexOf(t)}">${esc(String(t.d).slice(0,90))}</button>`).join("")}</div></div><p class="msg" aria-live="polite"></p>`;
      w.querySelectorAll(".mt").forEach(b=>b.onclick=()=>{ w.querySelectorAll(".mt").forEach(x=>x.classList.remove("pri")); sel = b; b.classList.add("pri"); });
      w.querySelectorAll(".md").forEach(b=>b.onclick=()=>{ if(!sel||b.disabled) return; tries++; w.querySelector(".tr").textContent = ar(tries); if(sel.dataset.k===b.dataset.k){ sel.disabled = b.disabled = true; sel.classList.remove("pri"); sel.classList.add("ok"); b.classList.add("ok"); sel = null; found++; if(found===set.length){ w.querySelector(".msg").innerHTML = `أحسنت! أنهيت اللعبة بـ ${ar(tries)} محاولة. <button class="btn pri again">لعبة جديدة</button>`; S.me.xp(10); w.querySelector(".again").onclick = match; } } else { S.sound.bad(); w.querySelector(".msg").textContent = "ليست هذه، حاول مرة أخرى."; } }); };
    const tf = async () => { const ids = lid ? [lid] : P.ids; let all = []; ids.forEach(id=>(S.banks[id].tf||[]).forEach(t=>all.push(Object.assign({lid:id},t)))); const set = shuf(all).slice(0,12); let i = 0, s = 0;
      const go = () => { if(i>=set.length){ w.innerHTML = `<div class="ccard glass rescard"><h3>${ar(s)} من ${ar(set.length)}</h3><button class="btn pri again">جولة جديدة</button></div>`; S.me.xp(s*2); w.querySelector(".again").onclick = tf; return; } const t = set[i];
        w.innerHTML = `<div class="ccard glass"><div class="chainb">${ar(i+1)} من ${ar(set.length)}</div><p class="big2">${esc(t.t)}</p><div class="acts"><button class="btn pri y">صح</button><button class="btn warm n">خطأ</button></div><div class="fb" aria-live="polite"></div></div>`;
        const a = v => { const ok = v===t.ok; if(ok) s++; w.querySelectorAll(".acts .btn").forEach(b=>b.disabled=true); w.querySelector(".fb").innerHTML = `<p class="${ok?"good":"badf"}"><b>${ok?"أصبت":"لم تصب"}</b> — ${esc(t.why)}</p><button class="btn pri nx">التالي</button>`; w.querySelector(".nx").onclick = () => { i++; go(); }; };
        w.querySelector(".y").onclick = () => a(true); w.querySelector(".n").onclick = () => a(false); }; go(); };
    app.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{ app.querySelectorAll(".tab").forEach(x=>x.classList.toggle("on",x===b)); b.dataset.g==="m"?match():tf(); }); match();
  };
})();
