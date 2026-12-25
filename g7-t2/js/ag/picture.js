/* تحدي الصورة – صور حقيقية ورسوم الكتاب تنكشف مربعًا مربعًا: كلما عرفتها أبكر ربحت أكثر */
(function(){
  const S = window.SCI, A = S.arena, esc = S.esc, ar = S.ar;
  const GX = 6, GY = 4;
  A.css("picture", `.g-picture .ar-stage{background:linear-gradient(#102a1a,#06100a)}.pc{flex:1;padding:.8rem;overflow:auto;display:grid;grid-template-columns:1.25fr 1fr;gap:.9rem;align-items:start}
  .pc-im{position:relative;border-radius:18px;overflow:hidden;background:#fff;box-shadow:0 14px 36px rgba(0,0,0,.5)}.pc-im img{display:block;width:100%;max-height:58vh;object-fit:contain}
  .pc-t{position:absolute;inset:0;display:grid}.pc-t i{background:linear-gradient(135deg,#1d4a2e,#0d2416);border:1px solid rgba(47,224,139,.25);transition:opacity .5s,transform .5s}.pc-t i.off{opacity:0;transform:scale(.6)}
  .pc-r{display:grid;gap:.6rem}.pc-p{font:900 1.5rem var(--fh);color:#ffd34d;text-align:center}
  @media(max-width:760px){.pc{grid-template-columns:1fr}}`);
  A.G.picture = {
    how:"صورة حقيقية أو رسم من الكتاب مغطّى بمربعات تنكشف تدريجيًا.\nاختر الإجابة في أي لحظة: كلما كان الجزء المكشوف أصغر كانت النقاط أكثر.\nبعد معرفة الكائن تظهر مرحلة ثانية: إلى أي مجموعة ينتمي؟ في رسوم الكتاب المشار إليها بعلامة حمراء: سمِّ الجزء المحدد.",
    teamOpts:{ def:4, time:0, steal:false },
    async run(ctx){
      const D = ctx.D, st = ctx.stage, team = ctx.mode==="teams", P = A.pools(D);
      let items = S.shuffle(D.pics).map(p=>({ img:p.src, q:A.mk.pic(D,p), q2:A.mk.picg(D,p) })).filter(x=>x.q.o.length>=3);
      const figs = P.pic.filter(q=>q.pt).slice(0,4).map(q=>({ img:q.img, q, pt:1 }));
      items = S.shuffle(items).slice(0, Math.max(0, ctx.n - Math.min(figs.length, 3))).concat(figs.slice(0,3));
      let reward = false;
      if(items.length<2){ reward = true; const all = Object.values((S.arenaPics||{}).pics||{}).flat(); if(!all.length) throw new Error("لا توجد صور لهذا النطاق");
        const qs = ctx.round; items = S.shuffle(all).slice(0, Math.min(4, Math.ceil(qs.length/3))).map((p,i)=>({ img:p.src, name:p.n, qs:qs.slice(i*3, i*3+3) })).filter(x=>x.qs.length); }
      const total = items.length; st.innerHTML = `<div class="tbx"></div><div class="pc"></div>`; const hud = A.hud(st, ctx, { total }), box = st.querySelector(".pc"); const sc = A.scorer();
      if(team) A.teamBoard(st.querySelector(".tbx"), ctx.TM);
      const award = p => { if(team){ ctx.TM.T[ctx.TM.cur].s += p; ctx.TM.T[ctx.TM.cur].ok++; ctx.TM.draw(); } else { sc.bonus(p-100); } hud.score(team ? Math.max(...ctx.TM.T.map(t=>t.s)) : sc.pts); };
      const nextTurn = () => { if(team){ ctx.TM.cur = (ctx.TM.cur+1)%ctx.TM.T.length; ctx.TM.draw(); } };
      for(let k=0;k<items.length;k++){ if(!ctx.alive()) return; hud.prog(k+1); const it = items[k], order = S.shuffle(Array.from({length:GX*GY},(_,i)=>i));
        box.innerHTML = `<div class="pc-im"><img src="${esc(it.img)}" alt="صورة التحدي">${it.pt?`<i class="ar-pt" style="left:${it.q.pt[0]}%;top:${it.q.pt[1]}%"></i>`:""}<div class="pc-t" style="grid-template-columns:repeat(${GX},1fr);grid-template-rows:repeat(${GY},1fr)">${order.map(()=>"<i></i>").join("")}</div></div><div class="pc-r"><span class="kick">${reward?"صورة المكافأة":"الصورة"} ${ar(k+1)} من ${ar(total)}${team?` · دور ${esc(ctx.TM.T[ctx.TM.cur].n)}`:""}</span><div class="pc-p"></div><div class="pc-q"></div></div>`;
        const tiles = box.querySelectorAll(".pc-t i"), pp = box.querySelector(".pc-p"), qh = box.querySelector(".pc-q"); let shown = 0;
        const reveal = n => { for(let j=0;j<n && shown<order.length;j++){ tiles[order[shown++]].classList.add("off"); } const pts = Math.max(100, Math.round(400 - 300*shown/order.length)); pp.textContent = reward ? `انكشف ${ar(Math.round(100*shown/order.length))}٪` : `${ar(pts)} نقطة`; return pts; };
        if(it.pt){ /* الرسوم: تظهر المنطقة حول العلامة أولًا */ const cx = Math.floor(it.q.pt[0]/100*GX), cy = Math.floor(it.q.pt[1]/100*GY); order.sort((a,b)=>Math.hypot(a%GX-cx, Math.floor(a/GX)-cy)-Math.hypot(b%GX-cx, Math.floor(b/GX)-cy)); }
        if(reward){ reveal(2);
          for(const q of it.qs){ if(!ctx.alive()) return; const r = await A.qcard(qh, q, { time:25, auto:900, top:`<p class="mute">أجب لتكشف جزءًا من الصورة</p>` }); sc.add(q, r.ok, r.ms, r.i, 25000); if(r.ok) reveal(Math.ceil(order.length/(it.qs.length+1))); hud.score(sc.pts); }
          const all = Object.values(S.arenaPics.pics).flat(); const o = S.shuffle([it.name].concat(S.shuffle(Array.from(new Set(all.map(p=>p.n).filter(n=>n!==it.name)))).slice(0,3)));
          const r = await A.qcard(qh, { q:"ما هذا الكائن الحي؟ (سؤال المكافأة)", o, a:o.indexOf(it.name), w:o.map(()=>""), x:"" }, { auto:900 }); reveal(99); if(r.ok){ sc.bonus(150); hud.score(sc.pts); } await A.sleep(700); nextTurn(); continue; }
        let pts = reveal(it.pt?3:2); const t0 = performance.now(); const tick = setInterval(()=>{ if(!ctx.alive()) return clearInterval(tick); if(shown<order.length-4) pts = reveal(1); }, it.pt?1300:1600);
        const r = await A.qcard(qh, it.q, { noWait:true }); clearInterval(tick); reveal(99);
        sc.add(it.q, r.ok, performance.now()-t0, r.i, 40000); if(r.ok) award(pts); else hud.score(sc.pts);
        if(r.ok && it.q2){ await A.sleep(700); const h2 = document.createElement("div"); qh.innerHTML = ""; qh.appendChild(h2); const r2 = await A.qcard(h2, it.q2, { auto:1000, top:`<p class="mute">مرحلة ثانية (+١٠٠)</p>` }); if(r2.ok) award(team?100:200); }
        else { const nx = document.createElement("button"); nx.className = "btn pri"; nx.textContent = "التالي"; qh.appendChild(nx); await new Promise(rr=>nx.onclick=rr); }
        nextTurn();
      }
      if(team) return A.teamWin(st, ctx.TM, ctx);
      A.end(ctx, { ok:sc.ok, bad:sc.bad, total:sc.ok+sc.bad, pts:sc.pts, log:sc.log, fast:0, title:"عين العالِم الثاقبة!" });
    }
  };
})();
