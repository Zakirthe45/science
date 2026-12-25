/* افتح الصندوق – صناديق خشبية مرقّمة: سؤال أو مكافأة أو فخ أو مضاعفة أو سرقة */
(function(){
  const S = window.SCI, A = S.arena, esc = S.esc, ar = S.ar;
  A.css("box", `.g-box .ar-stage{background:radial-gradient(ellipse at top,#4a2e10,#0f0904 70%)}.bx{flex:1;padding:.8rem;overflow:auto;display:flex;flex-direction:column;gap:.6rem}
  .bx-g{display:grid;grid-template-columns:repeat(4,1fr);gap:.7rem;flex:1;align-content:center;max-width:820px;width:100%;margin:auto}
  .bx-c{all:unset;cursor:pointer;aspect-ratio:1.15;position:relative;perspective:600px}.bx-c .bd{position:absolute;inset:18% 4% 0;border-radius:6px;background:linear-gradient(90deg,#7a4a18,#a8702c 30%,#8a5a22 70%,#6a3e12);border:2px solid #3a2208;box-shadow:inset 0 -10px 18px rgba(0,0,0,.35),0 10px 20px rgba(0,0,0,.4)}
  .bx-c .bd::before,.bx-c .bd::after{content:"";position:absolute;top:0;bottom:0;width:10%;background:linear-gradient(#ffe27a,#c8961e)}.bx-c .bd::before{inset-inline-start:45%}.bx-c .bd::after{display:none}
  .bx-c .ld{position:absolute;inset:4% 0 auto;height:22%;border-radius:6px;background:linear-gradient(#c58a3c,#8a5a22);border:2px solid #3a2208;transform-origin:top;transition:transform .5s}
  .bx-c .nm{position:absolute;inset:35% 0 0;display:grid;place-items:center;font:900 clamp(1.2rem,3.5vw,2.2rem) var(--fh);color:#fff;text-shadow:0 3px 6px #000}
  .bx-c.open .ld{transform:rotateX(110deg)}.bx-c.open .nm{font-size:clamp(.75rem,1.8vw,1rem);padding:.3rem;text-align:center;line-height:1.3}
  .bx-c.used{cursor:default;opacity:.55}.bx-c:hover:not(.used) .ld{transform:rotateX(18deg)}`);
  const FX = { bonus:["🎁","مكافأة +٢٠٠"], trap:["🕳","فخ: خسارة ١٠٠"], dbl:["✖️٢","السؤال التالي مضاعف"], steal:["🦝","اسرق ١٠٠ من فرقة أخرى"], empty:["📦","صندوق فارغ"] };
  A.G.box = {
    how:"اختر رقم صندوق فيُفتح: قد يكون فيه سؤال (١٠٠ نقطة)، أو مكافأة، أو فخ، أو مضاعفة للسؤال التالي، أو سرقة نقاط من فرقة أخرى.\nفي اللعب الجماعي تختار كل فرقة صندوقًا بالدور، والمعلم يضغط إجابتها.",
    teamOpts:{ def:4, time:30, steal:false },
    async run(ctx){
      const st = ctx.stage, team = ctx.mode==="teams", P = A.pools(ctx.D);
      const qs = S.shuffle(ctx.round.concat(P.tf.slice(0,3), P.pic.slice(0,3), P.concept.slice(0,3))).filter(q=>q.o && q.o.length>=2);
      const nQ = Math.min(qs.length, 11), specials = team ? ["bonus","trap","dbl","steal","bonus"] : ["bonus","trap","dbl","bonus","empty"];
      const crates = S.shuffle(qs.slice(0,nQ).map(q=>({ q })).concat(specials.map(f=>({ f })))).slice(0,16);
      const TM = team ? ctx.TM : { T:[{ n:"أنت", c:"#ffd34d", s:0, ok:0 }], cur:0, time:30 };
      st.innerHTML = `<div class="bx"><div class="tbx"></div><div class="bx-g">${crates.map((c,i)=>`<button class="bx-c" data-i="${i}" aria-label="صندوق ${ar(i+1)}"><span class="ld"></span><span class="bd"></span><span class="nm">${ar(i+1)}</span></button>`).join("")}</div></div>`;
      const hud = A.hud(st, ctx, { total:crates.length }), sc = A.scorer(); let opened = 0, mult = 1, busy = false;
      if(team) A.teamBoard(st.querySelector(".tbx"), TM); else TM.draw = () => hud.score(TM.T[0].s);
      const next = () => { if(team){ TM.cur = (TM.cur+1)%TM.T.length; } TM.draw(); };
      await new Promise(res => {
        st.querySelectorAll(".bx-c").forEach(b => b.onclick = async () => { if(busy || b.classList.contains("used")) return; busy = true; const c = crates[+b.dataset.i], cur = TM.T[TM.cur];
          b.classList.add("open","used"); S.sound.whoosh(); opened++; hud.prog(opened); await A.sleep(450);
          if(c.q){ b.querySelector(".nm").textContent = "❓ سؤال";
            const r = await A.ask(st, c.q, { title:`${team?cur.n+": ":""}سؤال الصندوق ${ar(+b.dataset.i+1)}${mult>1?" (مضاعف)":""}`, time:TM.time||0 });
            sc.add(c.q, r.ok, r.ms, r.i, (TM.time||30)*1000); if(r.ok){ cur.s += 100*mult; cur.ok++; } mult = 1; }
          else { const [ic, t] = FX[c.f]; b.querySelector(".nm").textContent = ic+" "+t; S.sound[c.f==="trap"?"bad":"win"]();
            if(c.f==="bonus") cur.s += 200; if(c.f==="trap") cur.s -= 100; if(c.f==="dbl") mult = 2;
            if(c.f==="steal" && team){ const v = await new Promise(r2 => S.dialog(`<h3>🦝 سرقة!</h3><p>${esc(cur.n)} تختار فرقة تسرق منها ١٠٠ نقطة:</p><div class="acts">${TM.T.map((t,i)=>i===TM.cur?"":`<button class="btn" data-v="${i}">${esc(t.n)}</button>`).join("")}</div>`, { label:"سرقة" }).then(r2));
              if(v!=null){ TM.T[+v].s -= 100; cur.s += 100; } }
            A.banner(st, `${ic} ${t}`, 1100); await A.sleep(900); }
          if(!team) hud.score(Math.max(0,TM.T[0].s)); next(); busy = false;
          if(opened>=crates.length) res(); });
      });
      if(team) return A.teamWin(st, TM, ctx);
      A.end(ctx, { ok:sc.ok, bad:sc.bad, total:sc.ok+sc.bad, pts:Math.max(0,TM.T[0].s), log:sc.log, fast:sc.mf, title:"فتحت كل الصناديق!" });
    }
  };
})();
