/* أكمل الشكل – خرائط مفاهيم ومخططات سبب ونتيجة ورسوم الكتاب فيها فراغات تُكمل بالسحب */
(function(){
  const S = window.SCI, A = S.arena, esc = S.esc, ar = S.ar;
  A.css("figure", `.g-figure .ar-stage{background:radial-gradient(ellipse at top,#2a2050,#090712 70%)}.fg{flex:1;padding:.8rem;overflow:auto;display:flex;flex-direction:column;gap:.7rem}
  .fg-h{text-align:center}.fg-h h3{margin:.2rem 0}.fg-map{position:relative;width:min(880px,100%);margin:auto;aspect-ratio:16/10;min-height:320px}
  .fg-map svg{position:absolute;inset:0;width:100%;height:100%}.fg-map line{stroke:#b48cff;stroke-width:.4;stroke-dasharray:1 .6}
  .fg-n{position:absolute;transform:translate(-50%,-50%);max-width:30%;padding:.45rem .7rem;border-radius:14px;background:#2a2050;border:2px solid #b48cff;text-align:center;font:700 clamp(.75rem,1.6vw,.95rem)/1.45 var(--fb)}
  .fg-n.c{background:linear-gradient(#b48cff,#7a5ad6);color:#120a30;font:900 clamp(.85rem,2vw,1.1rem) var(--fh);max-width:34%}.fg-n small{display:block;font:500 .78em/1.4 var(--fb);color:var(--mute);margin-top:.2rem}
  .fg-map .dd-slot{max-width:30%;min-width:clamp(110px,16vw,170px);min-height:46px}.fg-ch{display:grid;gap:.5rem;width:min(860px,100%);margin:auto}.fg-r{display:grid;grid-template-columns:1fr auto 1fr;gap:.5rem;align-items:center}
  .fg-r .bx{padding:.55rem .8rem;border-radius:12px;background:#2a2050;border:2px solid #b48cff;min-height:44px;display:flex;align-items:center;font:600 .95rem/1.5 var(--fb)}.fg-r .ar{font-size:1.5rem;color:#ffd34d}
  .fg-r .dd-slot{position:static;transform:none;min-height:44px;width:100%}.fg-map .dd-slot>span:empty::before,.fg-r .dd-slot>span:empty::before{content:'ضع البطاقة هنا';color:#8a7fb0;font-size:.8rem}
  @media(max-width:640px){.fg-map{aspect-ratio:auto;min-height:0;display:grid;gap:.5rem}.fg-map svg{display:none}.fg-n,.fg-map .dd-slot{position:static;transform:none;max-width:none}}`);
  A.G.figure = {
    how:"تظهر خريطة مفاهيم الدرس أو مخطط سبب ونتيجة أو رسم من الكتاب، وفيها أماكن فارغة.\nاسحب البطاقة الصفراء إلى مكانها الفارغ (أو اضغطها ثم اضغط المكان)، ثم اضغط «تحقّق».",
    async run(ctx){
      if(!A.dnd) await S.load("js/ag/dragdrop.js"); const D = ctx.D, st = ctx.stage, tasks = [];
      ctx.lids.forEach(lid => { const con = D.con.filter(c=>c.lid===lid); if(con.length>=3) tasks.push({ k:"map", lid, con }); });
      const ce = S.shuffle(D.ce); for(let i=0;i+2<ce.length;i+=4) tasks.push({ k:"ce", items:ce.slice(i,i+4) });
      S.shuffle(D.figs.filter(f=>!f.noq)).forEach(f => { const pts = f.pts.filter(p=>!/^[\d١-٩]/.test(p[2])); if(pts.length>=2) tasks.push({ k:"fig", f, pts }); });
      if(!tasks.length) throw new Error("لا يوجد شكل مناسب لهذا النطاق");
      const pick = S.shuffle(tasks).sort((a,b)=>({map:0,fig:1,ce:2}[a.k])-({map:0,fig:1,ce:2}[b.k])).slice(0, ctx.n);
      st.innerHTML = `<div class="fg"></div>`; const hud = A.hud(st, ctx, { total:pick.length }), box = st.querySelector(".fg"); const sc = A.scorer(); let solved = 0, first = 0; A.dnd(box);
      for(let ti=0; ti<pick.length; ti++){ if(!ctx.alive()) return; hud.prog(ti+1); const t = pick[ti]; let items = [], head = "", body = "";
        if(t.k==="map"){ const nodes = t.con.slice(0,6), blanks = new Set(S.shuffle(nodes.map((_,i)=>i)).slice(0, Math.min(3, nodes.length-1))); head = "أكمل خريطة مفاهيم الدرس";
          const pos = nodes.map((_,i)=>{ const a = -Math.PI/2 + i*2*Math.PI/nodes.length; return [50+38*Math.cos(a), 50+36*Math.sin(a)]; });
          body = `<div class="fg-map"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${pos.map(p=>`<line x1="50" y1="50" x2="${p[0]}" y2="${p[1]}"/>`).join("")}</svg><div class="fg-n c" style="left:50%;top:50%">${esc((S.lessonMeta(t.lid)||{}).title||"الدرس")}</div>${nodes.map((n,i)=>{ if(blanks.has(i)){ items.push({ ans:n.h, slot:items.length, hint:n.t }); return `<div class="dd-slot" data-i="${items.length-1}" style="left:${pos[i][0]}%;top:${pos[i][1]}%"><span></span></div>`; } return `<div class="fg-n" style="left:${pos[i][0]}%;top:${pos[i][1]}%">${esc(n.h)}<small>${esc(n.t.length>70?n.t.slice(0,68)+"…":n.t)}</small></div>`; }).join("")}</div>`; }
        else if(t.k==="ce"){ head = "أكمل مخطط السبب والنتيجة"; body = `<div class="fg-ch">${t.items.map((c,i)=>{ const hideC = i%2===0; items.push({ ans:hideC?c.c:c.e }); return `<div class="fg-r">${hideC?`<div class="dd-slot" data-i="${i}"><span></span></div>`:`<div class="bx">${esc(c.c)}</div>`}<span class="ar">⬅</span>${hideC?`<div class="bx">${esc(c.e)}</div>`:`<div class="dd-slot" data-i="${i}"><span></span></div>`}</div>`; }).join("")}</div><p class="mute" style="text-align:center">العمود الأيمن: السبب · العمود الأيسر: النتيجة</p>`; }
        else { head = "أكمل أسماء الأجزاء في رسم الكتاب"; items = t.pts.map(p=>({ ans:p[2] })); body = `<p class="mute" style="text-align:center">${esc(t.f.sub||"")}</p><div class="dd-fig"><img src="${esc(t.f.q||t.f.src)}" alt="رسم من الكتاب بلا أسماء">${t.pts.map((p,i)=>`<div class="dd-slot" data-i="${i}" style="left:${p[0]}%;top:${p[1]}%"><b>${ar(i+1)}</b><span></span></div>`).join("")}</div>`; }
        await new Promise(res => { let tries = 0;
          box.innerHTML = `<div class="fg-h"><span class="kick">الشكل ${ar(ti+1)} من ${ar(pick.length)}</span><h3>${esc(head)}</h3></div>${body}<div class="dd-bank">${S.shuffle(items.map((x,i)=>({x,i}))).map(({x,i})=>`<span class="dd-chip" data-i="${i}">${esc(x.ans)}</span>`).join("")}</div><div class="acts" style="justify-content:center"><button class="btn pri chk">تحقّق</button></div>`;
          box.querySelector(".chk").onclick = () => { tries++; let all = true, good = 0;
            box.querySelectorAll(".dd-slot").forEach(s => { const c = s.querySelector(".dd-chip"), i = +s.dataset.i; if(s.dataset.lock){ good++; return; } if(!c){ all = false; return; }
              if(A.norm(items[+c.dataset.i].ans)===A.norm(items[i].ans)){ s.classList.add("ok"); s.dataset.lock = 1; good++; } else { all = false; s.classList.add("no"); setTimeout(()=>{ s.classList.remove("no"); box.querySelector(".dd-bank").appendChild(c); }, 700); } });
            const fq = { q:head, o:[items.map(x=>x.ans).join("، ")], a:0, w:[""], x:"" };
            if(all){ S.sound.win(); solved++; if(tries===1){ first++; sc.add(fq, true, 0, 0, 1); } else { sc.ok++; sc.bonus(Math.max(20, 100-tries*20)); } hud.score(sc.pts); A.banner(box, "اكتمل الشكل!", 900); setTimeout(res, 1100); }
            else { S.sound.bad(); if(tries===1) sc.add(fq, false, 0, -1, 1); A.banner(box, `${ar(good)} من ${ar(items.length)} صحيحة`, 900); } };
        });
      }
      A.end(ctx, { ok:first, bad:pick.length-first, total:pick.length, pts:sc.pts, log:[], fast:0, stage:"من المحاولة الأولى: "+ar(first)+" من "+ar(pick.length), title:"أكملت كل الأشكال!" });
    }
  };
})();
