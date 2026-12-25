/* الرمية الصحيحة – كرة سلة بفيزياء حقيقية: اسحب وارمِ في سلة الإجابة الصحيحة */
(function(){
  const S = window.SCI, A = S.arena, esc = S.esc, ar = S.ar;
  const COL = ["#3fd8ff","#ffd34d","#2fe08b","#ff7ad9"];
  A.css("shot", `.g-shot .ar-stage{background:#120804}.sh-p{padding:.55rem .8rem;background:rgba(30,12,4,.9);border-bottom:1px solid rgba(255,160,90,.25)}
  .sh-p .op-o{direction:ltr;grid-template-columns:repeat(4,1fr)}.sh-p .op-i{direction:rtl;cursor:pointer}.sh-v{flex:1;position:relative;min-height:280px}
  .sh-tip{position:absolute;bottom:10px;left:0;right:0;text-align:center;color:#ffd9b0;font-size:.85rem;pointer-events:none}
  .sh-t{height:6px;background:rgba(255,255,255,.1)}.sh-t i{display:block;height:100%;background:linear-gradient(90deg,#ff5a74,#ffd34d,#2fe08b)}
  @media(max-width:760px){.sh-p .op-o{grid-template-columns:1fr 1fr}}`);
  A.G.shot = {
    how:"اسحب الكرة إلى الأسفل ثم أفلتها لترميها (مثل المقلاع)؛ الاتجاه الجانبي يحدد السلة.\nكل سلة تحمل حرف خيار، والخيارات مكتوبة أعلى الشاشة.\nإذا لم تدخل الكرة أي سلة أعد المحاولة قبل انتهاء الوقت. يمكنك أيضًا الضغط على الخيار لرمية مساعدة.",
    async run(ctx){
      const st = ctx.stage; st.innerHTML = `<div class="sh-p"></div><div class="sh-t"><i></i></div><div class="sh-v"><p class="sh-tip">اسحب الكرة للأسفل ثم أفلتها</p></div>`;
      const hud = A.hud(st, ctx), panel = st.querySelector(".sh-p"), view = st.querySelector(".sh-v"), tbar = st.querySelector(".sh-t i");
      const cv = A.cv(view), x = cv.x; view.prepend(cv.c);
      const qs = ctx.round, N = qs.length, sc = A.scorer(); let qi = -1, q = null, qStart = 0, T = 22, left = T, busy = false;
      const D = 3, HH = 1.8, C = 1.6, F = 1.2, RIM = .24, BR = .12, G = 9.8, XS = [-1.5,-.5,.5,1.5];
      let ball = null, drag = null, net = [0,0,0,0], flash = [0,0,0,0];
      const geo = () => { const W = cv.w, H = cv.h; const sh = F/(D+F); const U = .64*H; const L = Math.min(U, (W*.44)/(1.5*sh)); return { W, H, U, L, H0:H*.4 }; };
      const P = (X,Y,Z) => { const g = geo(), s = F/(Z+F); return { x: g.W/2 + X*g.L*s, y: g.H0 - (Y-C)*g.U*s, s, g }; };
      const reset = () => { ball = { X:0, Y:.9, Z:0, vX:0, vY:0, vZ:0, fly:false, at:false, r:0 }; };
      const next = () => { qi++; if(qi>=N) return fin(); q = qs[qi]; A.optPanel(panel, q, COL); hud.prog(qi+1); reset(); left = T; qStart = performance.now(); busy = false;
        panel.querySelectorAll(".op-i").forEach((el,i) => el.onclick = () => { if(!ball.fly && !busy){ shootTo(i); } }); };
      const fin = () => A.end(ctx, { ok:sc.ok, bad:sc.bad, total:N, pts:sc.pts, log:sc.log, fast:sc.mf, title: sc.ok>=N*.8 ? "رامٍ محترف!" : "انتهت المباراة" });
      const shootTo = i => { /* رمية مساعدة محسوبة */ const t = .95; ball.vZ = D/t; ball.vX = XS[i]/t; ball.vY = (2.35 - .9 + .5*G*t*t)/t; ball.fly = true; S.sound.whoosh(); };
      const judge = async i => { if(busy) return; busy = true; const ok = i===q.a; sc.add(q, ok, performance.now()-qStart, i, T*1000); hud.score(sc.pts);
        if(i>=0){ flash[i] = 1; net[i] = 1; }
        if(ok){ S.sound.ok(); A.banner(view, "سلة! ✓", 800); await A.sleep(900); }
        else { S.sound.bad(); await A.explain(view, q, i); }
        if(ctx.alive()) next(); };
      cv.c.addEventListener("pointerdown", e => { if(!ball || ball.fly || busy) return; const r = cv.c.getBoundingClientRect(), p = P(ball.X,ball.Y,ball.Z); const mx = e.clientX-r.left, my = e.clientY-r.top; if(Math.hypot(mx-p.x,my-p.y) < 90){ drag = { sx:mx, sy:my, mx, my }; cv.c.setPointerCapture(e.pointerId); } });
      cv.c.addEventListener("pointermove", e => { if(!drag) return; const r = cv.c.getBoundingClientRect(); drag.mx = e.clientX-r.left; drag.my = e.clientY-r.top; });
      cv.c.addEventListener("pointerup", () => { if(!drag) return; const g = geo(); const dx = (drag.sx-drag.mx)/g.W, dy = (drag.my-drag.sy)/g.H; drag = null; if(dy < .04) return; const p = Math.min(.75, dy);
        ball.vZ = p*9; ball.vY = p*12+2; ball.vX = dx*4.2; ball.fly = true; S.sound.whoosh(); });
      next();
      A.loop(ctx, (dt, t) => { const g = geo(), W = g.W, H = g.H;
        if(!busy && q){ left -= dt; tbar.style.width = Math.max(0,100*left/T)+"%"; if(left<=0) judge(-1); }
        if(ball && ball.fly){ for(let k=0;k<4;k++){ const h = dt/4; ball.vY -= G*h; ball.X += ball.vX*h; ball.Y += ball.vY*h; ball.r += h*8;
          if(!ball.at){ ball.Z += ball.vZ*h; if(ball.Z>=D){ ball.Z = D; ball.at = true; if(ball.Y < HH){ ball.vZ = 0; } } }
          if(ball.at){ /* السقوط عبر الحلقة */ if(ball.vY<0 && ball.Y<=HH && ball.Y-ball.vY*h>HH){ let hit = -1; XS.forEach((hx,i)=>{ const d = Math.abs(ball.X-hx); if(d<RIM-BR*.4) hit = i; else if(d<RIM+BR && hit<0){ ball.vX += (ball.X>hx?1:-1)*1.6; ball.vY = Math.abs(ball.vY)*.45; S.sound.tone(300,.06,"square",.05); } }); if(hit>=0 && !busy){ judge(hit); ball.vX *= .2; } }
            if(Math.abs(ball.X)>3) ball.vX *= -.6; }
          if(ball.Y < -0.3 && !busy){ /* ضاعت الرمية */ A.banner(view, "رمية ضائعة، حاول مرة أخرى", 800); reset(); } } }
        net = net.map(v=>Math.max(0,v-dt*1.5)); flash = flash.map(v=>Math.max(0,v-dt));
        /* الملعب */
        const bg = x.createLinearGradient(0,0,0,H); bg.addColorStop(0,"#2a1206"); bg.addColorStop(.55,"#4a210c"); bg.addColorStop(.56,"#8a4a1c"); bg.addColorStop(1,"#5a2c0e"); x.fillStyle = bg; x.fillRect(0,0,W,H);
        for(let i=0;i<9;i++){ x.fillStyle = `rgba(255,220,160,${.04+(i%2)*.03})`; x.fillRect(0, H*.56+i*(H*.05), W, H*.025); }
        const fl = P(0,0,D), fr = P(0,0,0); x.strokeStyle = "rgba(255,255,255,.35)"; x.lineWidth = 2; x.beginPath(); x.ellipse(W/2, fl.y+ (fr.y-fl.y)*.35, W*.22, H*.05, 0, 0, 7); x.stroke();
        XS.forEach((hx,i) => { const b = P(hx-.45, HH+.95, D+.15), b2 = P(hx+.45, HH+.05, D+.15); const r = P(hx, HH, D), rr = RIM*r.g.L*r.s;
          x.fillStyle = "rgba(240,246,255,.92)"; A.rr(x, b.x, b.y, b2.x-b.x, b2.y-b.y, 4); x.fill(); x.strokeStyle = COL[i]; x.lineWidth = 4; x.stroke(); if(flash[i]){ x.fillStyle = `rgba(255,255,255,${flash[i]*.6})`; x.fill(); }
          x.strokeStyle = COL[i]; x.lineWidth = 2; x.strokeRect(r.x-rr*.7, b.y+(b2.y-b.y)*.42, rr*1.4, (b2.y-b.y)*.42);
          x.fillStyle = "#123"; x.font = `900 ${Math.max(14, (b2.y-b.y)*.36)}px Alexandria,sans-serif`; x.textAlign = "center"; x.fillText(A.LET[i], r.x, b.y+(b2.y-b.y)*.36);
          const sw = Math.sin(t/80)*net[i]*rr*.25; x.strokeStyle = "rgba(255,255,255,.8)"; x.lineWidth = 1.2; for(let k=-3;k<=3;k++){ x.beginPath(); x.moveTo(r.x+k*rr/3.2, r.y); x.lineTo(r.x+k*rr/5+sw, r.y+rr*1.3); x.stroke(); }
          x.beginPath(); x.moveTo(r.x-rr*.75+sw, r.y+rr*.7); x.lineTo(r.x+rr*.75+sw, r.y+rr*.7); x.stroke();
          x.strokeStyle = "#ff5a1f"; x.lineWidth = 3.5; x.beginPath(); x.ellipse(r.x, r.y, rr, rr*.28, 0, 0, 7); x.stroke(); });
        /* مسار متوقع أثناء السحب */
        if(drag){ const dx = (drag.sx-drag.mx)/W, dy = Math.max(0,(drag.my-drag.sy)/H), p = Math.min(.75,dy); let X=ball.X, Y=ball.Y, Z=0, vX=dx*4.2, vY=p*12+2, vZ=p*9; x.fillStyle = "rgba(255,211,77,.8)"; for(let k=0;k<22 && Z<D;k++){ const h=.05; vY-=G*h; X+=vX*h; Y+=vY*h; Z+=vZ*h; const pp = P(X,Y,Math.min(Z,D)); x.beginPath(); x.arc(pp.x,pp.y,3*pp.s,0,7); x.fill(); }
          const pb = P(ball.X,ball.Y,0); x.strokeStyle = "rgba(255,255,255,.5)"; x.setLineDash([5,5]); x.beginPath(); x.moveTo(pb.x,pb.y); x.lineTo(drag.mx,drag.my); x.stroke(); x.setLineDash([]); }
        /* الكرة */
        if(ball){ const p = P(ball.X, ball.Y, ball.Z), r = BR*p.g.U*p.s*1.15; const sh = P(ball.X, 0, ball.Z); x.fillStyle = "rgba(0,0,0,.35)"; x.beginPath(); x.ellipse(sh.x, sh.y, r, r*.3, 0, 0, 7); x.fill();
          const bgd = x.createRadialGradient(p.x-r*.35,p.y-r*.35,r*.1,p.x,p.y,r); bgd.addColorStop(0,"#ffb36b"); bgd.addColorStop(.6,"#e8742a"); bgd.addColorStop(1,"#8a3a0c"); x.fillStyle = bgd; x.beginPath(); x.arc(p.x,p.y,r,0,7); x.fill();
          x.save(); x.translate(p.x,p.y); x.rotate(ball.r); x.strokeStyle = "#4a1c04"; x.lineWidth = Math.max(1,r*.08); x.beginPath(); x.moveTo(-r,0); x.lineTo(r,0); x.moveTo(0,-r); x.lineTo(0,r); x.stroke(); x.beginPath(); x.arc(-r*1.1,0,r*.9,-.9,.9); x.stroke(); x.beginPath(); x.arc(r*1.1,0,r*.9,Math.PI-.9,Math.PI+.9); x.stroke(); x.restore(); }
      });
    }
  };
})();
