/* سباق المعرفة – مضمار حقيقي، كل إجابة صحيحة تدفع المتسابق نحو خط النهاية */
(function(){
  const S = window.SCI, A = S.arena, esc = S.esc, ar = S.ar;
  A.css("race", `.g-race .ar-stage{background:linear-gradient(#061436,#050816)}.rc-top{height:min(40vh,320px);position:relative}.rc-q{flex:1;overflow:auto;padding:1rem}
  .rc-pos{position:absolute;top:8px;inset-inline-end:10px;padding:.2em .8em;border-radius:99px;background:rgba(0,0,0,.55);font:800 1rem var(--fh);color:var(--gold)}`);
  A.G.race = {
    how:"أجب عن السؤال؛ الإجابة الصحيحة تدفع سيارتك للأمام، والأسرع تعطيك دفعة أكبر.\nفي اللعب الفردي تتسابق مع ثلاثة روبوتات (متسابقون آليون وليسوا طلابًا).\nفي اللعب الجماعي لكل فرقة سيارة، والفرق تجيب بالدور.",
    teamOpts:{ def:4, time:30, steal:false },
    async run(ctx){
      const st = ctx.stage, team = ctx.mode==="teams";
      st.innerHTML = `<div class="rc-top"><span class="rc-pos"></span></div><div class="rc-tb"></div><div class="rc-q"></div>`;
      const hud = A.hud(st, ctx), top = st.querySelector(".rc-top"), qel = st.querySelector(".rc-q"), pos = st.querySelector(".rc-pos");
      const qs = ctx.round, N = qs.length; if(!N) throw new Error("لا توجد أسئلة كافية");
      const R = team ? ctx.TM.T.map((t,i)=>({ n:t.n, c:t.c, p:0, v:0 })) : [{ n:"أنت", c:"#ff8a1f", p:0, v:0, me:1 }].concat([["روبوت ١","#3fd8ff",.62],["روبوت ٢","#b48cff",.7],["روبوت ٣","#2fe08b",.55]].map(([n,c,sk])=>({ n, c, p:0, v:0, sk })));
      const per = team ? 1/Math.ceil(N/R.length) : 1/N;
      const cv = A.cv(top), x = cv.x; let t = 0;
      const draw = dt => { t += dt; const W = cv.w, H = cv.h;
        const sky = x.createLinearGradient(0,0,0,H); sky.addColorStop(0,"#0a2a66"); sky.addColorStop(.45,"#133b7a"); sky.addColorStop(.46,"#1c5a2c"); sky.addColorStop(1,"#0d2a15"); x.fillStyle = sky; x.fillRect(0,0,W,H);
        /* مدرجات وأضواء */
        for(let i=0;i<W;i+=26){ x.fillStyle = `hsl(${(i*7)%360},60%,${30+((i/26+Math.floor(t*2))%3)*8}%)`; x.fillRect(i,H*.3,20,H*.12); }
        for(let i=0;i<4;i++){ const lx = W*(.15+.23*i); x.fillStyle = "#c8d4ff"; x.fillRect(lx,H*.04,4,H*.26); x.beginPath(); x.arc(lx+2,H*.05,8,0,7); x.fillStyle = "#fffbe0"; x.fill(); }
        const lanes = R.length, y0 = H*.47, lh = (H*.5)/lanes;
        x.fillStyle = "#3a2b2b"; x.fillRect(0,y0,W,lh*lanes);
        for(let i=0;i<=lanes;i++){ x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = 2; x.setLineDash(i===0||i===lanes?[]:[14,10]); x.beginPath(); x.moveTo(0,y0+i*lh); x.lineTo(W,y0+i*lh); x.stroke(); }
        x.setLineDash([]);
        const fx = W*.07, sx = W*.92; /* السباق من اليمين إلى اليسار */
        for(let r=0;r<lanes*2;r++) for(let k=0;k<2;k++){ x.fillStyle = (r+k)%2?"#fff":"#111"; x.fillRect(fx+k*8, y0+r*lh/2, 8, lh/2); }
        x.fillStyle = "rgba(255,255,255,.35)"; x.fillRect(sx,y0,3,lh*lanes);
        R.forEach((c,i) => { c.v += (c.p - c.v) * Math.min(1, dt*3); const cx = sx - (sx-fx-20)*c.v, cy = y0 + i*lh + lh/2, s = Math.min(1.2, lh/34);
          x.save(); x.translate(cx, cy); x.scale(-s, s);
          x.fillStyle = "rgba(0,0,0,.35)"; x.beginPath(); x.ellipse(0,12,30,5,0,0,7); x.fill();
          const g = x.createLinearGradient(0,-12,0,10); g.addColorStop(0,"#fff"); g.addColorStop(.25,c.c); g.addColorStop(1,"#111"); x.fillStyle = g;
          x.beginPath(); x.moveTo(-28,6); x.lineTo(-26,-4); x.lineTo(-8,-8); x.lineTo(2,-15); x.lineTo(16,-15); x.lineTo(24,-6); x.lineTo(30,-2); x.lineTo(30,6); x.closePath(); x.fill();
          x.fillStyle = "rgba(160,220,255,.85)"; x.beginPath(); x.moveTo(4,-13); x.lineTo(15,-13); x.lineTo(21,-6); x.lineTo(2,-6); x.closePath(); x.fill();
          [-17,18].forEach(wx => { x.fillStyle = "#0b0b0b"; x.beginPath(); x.arc(wx,7,6.5,0,7); x.fill(); x.fillStyle = "#9aa"; x.beginPath(); x.arc(wx,7,2.6,0,7); x.fill(); });
          if(c.p - c.v > .004){ x.strokeStyle = "rgba(255,200,80,.7)"; x.lineWidth = 2; for(let k=0;k<3;k++){ x.beginPath(); x.moveTo(-32-k*6,-2+k*4); x.lineTo(-48-k*8,-2+k*4); x.stroke(); } }
          x.restore();
          x.font = "700 12px Alexandria,sans-serif"; x.textAlign = "center"; x.fillStyle = c.me?"#ffd34d":"#fff"; x.direction = "rtl"; x.fillText(c.n, cx, cy - lh*.42 + 4);
        });
        const order = R.slice().sort((a,b)=>b.p-a.p); const me = R.find(c=>c.me); if(me) pos.textContent = "ترتيبك: " + ar(order.indexOf(me)+1) + " من " + ar(R.length); else pos.textContent = "المتصدر: " + order[0].n;
      };
      A.loop(ctx, draw);
      const sc = A.scorer(); let cur = team ? ctx.TM.cur : 0;
      const board = team ? A.teamBoard(st.querySelector(".rc-tb"), ctx.TM) : null;
      for(let i=0;i<N;i++){
        if(!ctx.alive()) return; hud.prog(i+1);
        if(team){ ctx.TM.cur = cur; board(); }
        const top2 = team ? `<p class="mute" style="text-align:center">دور فرقة <b style="color:${ctx.TM.T[cur].c}">${esc(ctx.TM.T[cur].n)}</b></p>` : "";
        const r = await A.qcard(qel, qs[i], { time: team ? (ctx.TM.time||0) : 25, top:top2, auto:1300 });
        if(!ctx.alive()) return;
        if(team){ const c = R[cur]; if(r.ok){ c.p = Math.min(1, c.p + per); ctx.TM.T[cur].s += 100; } board(); cur = (cur+1)%R.length; }
        else { sc.add(r.q, r.ok, r.ms, r.i, 25000); hud.score(sc.pts); const me = R[0]; me.p = Math.min(1, me.p + (r.ok ? per*(1+.35*Math.max(0,1-r.ms/12000)) : per*.15));
          R.slice(1).forEach(b => { b.p = Math.min(.999, b.p + per*(b.sk + A.rnd(-.15,.25))); }); }
      }
      await A.sleep(900); if(!ctx.alive()) return;
      if(team){ R.forEach((c,i)=>ctx.TM.T[i].s += Math.round(c.p*100)); return A.teamWin(st, ctx.TM, ctx); }
      const order = R.slice().sort((a,b)=>b.p-a.p), place = order.indexOf(R[0])+1;
      if(place===1){ sc.bonus(300); A.banner(st, "🏁 المركز الأول!"); }
      A.end(ctx, { ok:sc.ok, bad:sc.bad, total:N, pts:sc.pts, log:sc.log, fast:sc.mf, stage:"المركز "+ar(place), title: place===1 ? "فزت بالسباق!" : "أنهيت السباق في المركز "+ar(place) });
    }
  };
})();
