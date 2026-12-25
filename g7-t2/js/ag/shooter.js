/* صائد الإجابات – أهداف متحركة في الفضاء تحمل حروف الخيارات */
(function(){
  const S = window.SCI, A = S.arena, ar = S.ar;
  const COL = ["#2fe08b","#ffd34d","#3fd8ff","#ff7ad9"];
  A.css("shooter", `.g-shooter .ar-stage{background:#020810}.sr-p{padding:.55rem .8rem;background:rgba(4,18,32,.92);border-bottom:1px solid rgba(63,216,255,.25)}
  .sr-p .op-o{grid-template-columns:repeat(2,1fr)}.sr-p .op-i{cursor:pointer}.sr-v{flex:1;position:relative;min-height:260px;cursor:crosshair}.sr-t{height:6px;background:rgba(255,255,255,.08)}.sr-t i{display:block;height:100%;background:#3fd8ff}`);
  A.G.shooter = {
    how:"تظهر الخيارات مكتوبة أعلى الشاشة، وكل هدف متحرك يحمل حرف خيار.\nاضغط على الهدف الصحيح (أو على الخيار نفسه، أو الأرقام ١–٤ في لوحة المفاتيح) لتطلق الليزر.\nلكل سؤال ٢٠ ثانية، والأهداف تتسارع مع تقدم اللعبة.",
    async run(ctx){
      const st = ctx.stage; st.innerHTML = `<div class="sr-p"></div><div class="sr-t"><i></i></div><div class="sr-v"></div>`;
      const hud = A.hud(st, ctx), panel = st.querySelector(".sr-p"), view = st.querySelector(".sr-v"), tb = st.querySelector(".sr-t i");
      const cv = A.cv(view), x = cv.x, qs = ctx.round, N = qs.length, sc = A.scorer(), T = 20;
      const stars = Array.from({length:120},()=>({ x:Math.random(), y:Math.random(), z:Math.random() }));
      let qi = -1, q = null, tg = [], left = T, busy = false, t0 = 0, beam = null, parts = [], aim = { x:.5, y:.5 };
      const spawn = () => { tg = q.o.map((_,i)=>({ i, x:.15+.7*Math.random(), y:.18+.5*Math.random(), vx:(Math.random()<.5?-1:1)*(.08+.02*qi), vy:(Math.random()<.5?-1:1)*(.05+.015*qi), r:1, hit:0 })); };
      const next = () => { qi++; if(qi>=N) return A.end(ctx, { ok:sc.ok, bad:sc.bad, total:N, pts:sc.pts, log:sc.log, fast:sc.mf, title: sc.ok>=N*.8 ? "قنّاص ماهر!" : "انتهت الجولة" });
        q = qs[qi]; A.optPanel(panel, q, COL); hud.prog(qi+1); spawn(); left = T; busy = false; t0 = performance.now();
        panel.querySelectorAll(".op-i").forEach((el,i)=>el.onclick = () => fire(i)); };
      const fire = async i => { if(busy) return; busy = true; const g = tg[i]; if(g) beam = { x:g.x, y:g.y, t:.35 }; S.sound.tone(880,.08,"sawtooth",.05);
        const ok = i===q.a; sc.add(q, ok, performance.now()-t0, i, T*1000); hud.score(sc.pts);
        if(g){ g.hit = 1; for(let k=0;k<26;k++) parts.push({ x:g.x, y:g.y, vx:A.rnd(-.4,.4), vy:A.rnd(-.4,.4), l:1, c:ok?COL[i]:"#ff5a74" }); }
        if(ok){ S.sound.ok(); A.banner(view, "إصابة مباشرة ✓", 700); await A.sleep(800); } else { S.sound.bad(); await A.sleep(350); await A.explain(view, q, i); }
        if(ctx.alive()) next(); };
      const pick = e => { const r = cv.c.getBoundingClientRect(), mx = (e.clientX-r.left)/cv.w, my = (e.clientY-r.top)/cv.h; let best = -1, bd = 1e9; tg.forEach(g=>{ const d = Math.hypot((g.x-mx)*cv.w, (g.y-my)*cv.h); if(d<bd){ bd=d; best=g.i; } }); return bd < Math.max(46, Math.min(cv.w,cv.h)*.1) ? best : -1; };
      cv.c.addEventListener("pointermove", e => { const r = cv.c.getBoundingClientRect(); aim = { x:(e.clientX-r.left)/cv.w, y:(e.clientY-r.top)/cv.h }; });
      cv.c.addEventListener("pointerdown", e => { const r = cv.c.getBoundingClientRect(); aim = { x:(e.clientX-r.left)/cv.w, y:(e.clientY-r.top)/cv.h }; const i = pick(e); if(i>=0) fire(i); else S.sound.tone(200,.05,"square",.03); });
      A.keys(ctx, e => { const k = "1234١٢٣٤".indexOf(e.key); if(k>=0 && q && (k%4)<q.o.length){ e.preventDefault(); fire(k%4); } });
      next();
      A.loop(ctx, (dt, t) => { const W = cv.w, H = cv.h;
        if(!busy && q){ left -= dt; tb.style.width = Math.max(0,100*left/T)+"%"; if(left<=0){ busy = true; sc.add(q,false,T*1000,-1); S.sound.bad(); A.explain(view, q, -1).then(()=>ctx.alive()&&next()); } }
        x.fillStyle = "#020810"; x.fillRect(0,0,W,H);
        const neb = x.createRadialGradient(W*.3,H*.4,10,W*.3,H*.4,W*.6); neb.addColorStop(0,"rgba(80,40,160,.35)"); neb.addColorStop(1,"rgba(0,0,0,0)"); x.fillStyle = neb; x.fillRect(0,0,W,H);
        stars.forEach(s => { s.y += dt*.02*(1+s.z*3); if(s.y>1) s.y = 0; x.fillStyle = `rgba(255,255,255,${.3+s.z*.6})`; x.fillRect(s.x*W, s.y*H, 1+s.z*1.5, 1+s.z*1.5); });
        const R = Math.max(26, Math.min(W,H)*.075);
        tg.forEach(g => { if(!busy){ g.x += g.vx*dt; g.y += g.vy*dt; if(g.x<.08||g.x>.92) g.vx*=-1; if(g.y<.1||g.y>.72) g.vy*=-1; }
          const px = g.x*W, py = g.y*H, c = COL[g.i]; if(g.hit){ g.r = Math.max(0, g.r-dt*2.5); if(!g.r) return; }
          x.save(); x.translate(px,py); x.scale(g.r,g.r); x.rotate(t/900*(g.i%2?1:-1));
          x.shadowColor = c; x.shadowBlur = 18; x.strokeStyle = c; x.lineWidth = 3; x.beginPath(); x.arc(0,0,R,0,7); x.stroke(); x.shadowBlur = 0;
          x.globalAlpha = .55; x.beginPath(); x.arc(0,0,R*.66,0,7); x.stroke(); x.globalAlpha = 1;
          for(let k=0;k<4;k++){ x.rotate(Math.PI/2); x.beginPath(); x.moveTo(R*.8,0); x.lineTo(R*1.15,0); x.stroke(); }
          x.rotate(-t/900*(g.i%2?1:-1)); x.fillStyle = "rgba(2,8,16,.85)"; x.beginPath(); x.arc(0,0,R*.42,0,7); x.fill();
          x.fillStyle = c; x.font = `900 ${R*.55}px Alexandria,sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(A.LET[g.i],0,2); x.restore(); });
        /* المدفع */
        const gx = W/2, gy = H-10, ang = Math.atan2(aim.y*H-gy, aim.x*W-gx);
        x.save(); x.translate(gx,gy); x.rotate(ang+Math.PI/2); const gg = x.createLinearGradient(-14,0,14,0); gg.addColorStop(0,"#56708a"); gg.addColorStop(.5,"#dfe8f5"); gg.addColorStop(1,"#3a4a5c"); x.fillStyle = gg; x.fillRect(-9,-54,18,50); x.fillStyle = "#3fd8ff"; x.fillRect(-5,-58,10,6); x.restore();
        x.fillStyle = "#1a2a3c"; x.beginPath(); x.arc(gx,gy,28,Math.PI,0); x.fill(); x.strokeStyle = "#3fd8ff"; x.lineWidth = 2; x.stroke();
        if(beam){ beam.t -= dt; x.strokeStyle = `rgba(120,240,255,${Math.max(0,beam.t*3)})`; x.lineWidth = 5; x.shadowColor = "#3fd8ff"; x.shadowBlur = 20; x.beginPath(); x.moveTo(gx,gy-50); x.lineTo(beam.x*W, beam.y*H); x.stroke(); x.shadowBlur = 0; if(beam.t<=0) beam = null; }
        parts = parts.filter(p => (p.l -= dt*1.4) > 0); parts.forEach(p => { p.x += p.vx*dt; p.y += p.vy*dt; x.fillStyle = p.c; x.globalAlpha = p.l; x.fillRect(p.x*W, p.y*H, 4, 4); }); x.globalAlpha = 1;
        x.strokeStyle = "rgba(255,255,255,.35)"; x.lineWidth = 1; x.beginPath(); x.arc(aim.x*W, aim.y*H, 16, 0, 7); x.moveTo(aim.x*W-24, aim.y*H); x.lineTo(aim.x*W+24, aim.y*H); x.moveTo(aim.x*W, aim.y*H-24); x.lineTo(aim.x*W, aim.y*H+24); x.stroke();
      });
    }
  };
})();
