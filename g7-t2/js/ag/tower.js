/* برج المعرفة – أجب لتحصل على كتلة، ثم أسقطها بدقة فوق البرج أمام أفق المنامة */
(function(){
  const S = window.SCI, A = S.arena, ar = S.ar;
  const PAL = ["#3fd8ff","#ff8a1f","#2fe08b","#b48cff","#ffd34d","#ff5a74","#5ad1c8","#ff9a6b"];
  A.css("tower", `.g-tower .ar-stage{background:#140c24}.tw-v{height:min(52vh,430px);position:relative;touch-action:manipulation}.tw-q{flex:1;overflow:auto;padding:.8rem}
  .tw-hint{position:absolute;bottom:12px;left:0;right:0;text-align:center;font:800 1.05rem var(--fh);color:#ffd34d;text-shadow:0 2px 8px #000;pointer-events:none}`);
  A.G.tower = {
    how:"أجب عن السؤال: الإجابة الصحيحة تعطيك كتلة بناء تتأرجح فوق البرج.\nاضغط على الشاشة (أو المسافة) لإسقاط الكتلة؛ الجزء الزائد عن حافة البرج يسقط وتصغر الكتلة.\nالإجابة الخاطئة تُسقط الكتلة العليا من البرج. الإسقاط الدقيق تمامًا يعطيك مكافأة.",
    async run(ctx){
      const st = ctx.stage; st.innerHTML = `<div class="tw-v"><p class="tw-hint"></p></div><div class="tw-q"></div>`;
      const hud = A.hud(st, ctx), view = st.querySelector(".tw-v"), qel = st.querySelector(".tw-q"), hint = st.querySelector(".tw-hint");
      const cv = A.cv(view), x = cv.x; view.insertBefore(cv.c, view.firstChild);
      const qs = ctx.round, N = qs.length, sc = A.scorer();
      const BH = 26; let stack = [{ x:-.5, w:1, c:"#6b5a8a" }], swing = null, falls = [], cam = 0, perfect = 0, best = 1;
      const top = () => stack[stack.length-1];
      const drop = () => new Promise(res => { const w = top().w; swing = { w, t:0, sp:1.4+stack.length*.08, c:PAL[stack.length%PAL.length], res }; hint.textContent = "اضغط لإسقاط الكتلة"; });
      const place = () => { if(!swing) return; const s = swing, tp = top(); const sx = Math.sin(s.t*s.sp)*1.1 - s.w/2;
        const l = Math.max(sx, tp.x), r = Math.min(sx+s.w, tp.x+tp.w); let w = r-l; hint.textContent = ""; swing = null;
        if(w <= .02){ falls.push({ x:sx, w:s.w, y:stack.length, vy:0, c:s.c, a:0 }); S.sound.bad(); A.banner(view, "سقطت الكتلة!", 900); return s.res(false); }
        if(Math.abs(sx-tp.x) < .035){ w = tp.w; perfect++; sc.bonus(50); S.sound.win(); A.banner(view, "إسقاط مثالي! +٥٠", 900); stack.push({ x:tp.x, w, c:s.c }); }
        else { if(sx<l) falls.push({ x:sx, w:l-sx, y:stack.length, vy:0, c:s.c, a:0 }); if(sx+s.w>r) falls.push({ x:r, w:sx+s.w-r, y:stack.length, vy:0, c:s.c, a:0 }); stack.push({ x:l, w, c:s.c }); S.sound.pop(); }
        best = Math.max(best, stack.length); hud.score(sc.pts); s.res(true); };
      view.addEventListener("pointerdown", place);
      A.keys(ctx, e => { if(e.code==="Space" && swing){ e.preventDefault(); place(); } });
      A.loop(ctx, (dt, t) => { const W = cv.w, H = cv.h, U = Math.min(W*.32, 200);
        const target = Math.max(0, (stack.length-6)*BH); cam += (target-cam)*Math.min(1,dt*3);
        const sky = x.createLinearGradient(0,0,0,H); sky.addColorStop(0,"#1b1240"); sky.addColorStop(.55,"#6b2f63"); sky.addColorStop(1,"#ff9a4d"); x.fillStyle = sky; x.fillRect(0,0,W,H);
        x.fillStyle = "rgba(255,214,120,.85)"; x.beginPath(); x.arc(W*.18, H*.32+cam*.1, 26, 0, 7); x.fill();
        /* أفق المنامة: برجا مركز التجارة العالمي مع التوربينات، وأبراج أخرى */
        const base = H + cam*.35; x.fillStyle = "#1c1233";
        [[.05,.18,.06],[.12,.3,.05],[.2,.22,.07],[.74,.26,.06],[.82,.36,.05],[.9,.2,.07]].forEach(([px,ph,pw])=>{ x.fillRect(W*px, base-H*ph, W*pw, H*ph); });
        [[.56,-1],[.66,1]].forEach(([px,s]) => { x.beginPath(); x.moveTo(W*px-W*.035, base); x.quadraticCurveTo(W*px-W*.03, base-H*.3, W*px+s*W*.005, base-H*.48); x.lineTo(W*px+W*.035, base); x.closePath(); x.fill(); });
        x.strokeStyle = "#2a1f48"; x.lineWidth = 4; for(let k=0;k<3;k++){ const by = base-H*(.12+.11*k); x.beginPath(); x.moveTo(W*.565, by); x.lineTo(W*.655, by); x.stroke(); x.save(); x.translate(W*.61, by); x.rotate(t/400+k); x.strokeStyle = "rgba(255,255,255,.6)"; x.lineWidth = 2; for(let b=0;b<3;b++){ x.rotate(2.09); x.beginPath(); x.moveTo(0,0); x.lineTo(0,-10); x.stroke(); } x.restore(); }
        x.fillStyle = "#0d0a1a"; x.fillRect(0, H-18+cam, W, 400);
        const cx = W/2, y0 = H-18+cam;
        const blk = (bx, by, bw, c, al) => { const X = cx+bx*U, Y = y0-(by+1)*BH, Wd = bw*U; x.globalAlpha = al==null?1:al; const g = x.createLinearGradient(0,Y,0,Y+BH); g.addColorStop(0,"#fff"); g.addColorStop(.12,c); g.addColorStop(1,"#1a1030"); x.fillStyle = g; x.fillRect(X, Y, Wd, BH-2);
          x.fillStyle = "rgba(255,255,255,.18)"; for(let k=X+6;k<X+Wd-6;k+=12) x.fillRect(k, Y+7, 6, 8); x.globalAlpha = 1; };
        stack.forEach((b,i) => blk(b.x, i, b.w, b.c));
        falls = falls.filter(f => f.y > -20); falls.forEach(f => { f.vy += dt*18; f.y -= f.vy*dt; f.a += dt; blk(f.x, f.y, f.w, f.c, Math.max(0,1-f.a)); });
        if(swing){ swing.t += dt; const sx = Math.sin(swing.t*swing.sp)*1.1 - swing.w/2, Y = y0-(stack.length+3)*BH;
          x.strokeStyle = "#ffd34d"; x.lineWidth = 2; x.beginPath(); x.moveTo(cx+(sx+swing.w/2)*U, 0); x.lineTo(cx+(sx+swing.w/2)*U, Y); x.stroke();
          x.fillStyle = "#ffd34d"; x.fillRect(0, 0, W, 6); blk(sx, stack.length+2, swing.w, swing.c);
          x.setLineDash([4,6]); x.strokeStyle = "rgba(255,255,255,.35)"; x.beginPath(); x.moveTo(cx+top().x*U, Y); x.lineTo(cx+top().x*U, y0-stack.length*BH); x.moveTo(cx+(top().x+top().w)*U, Y); x.lineTo(cx+(top().x+top().w)*U, y0-stack.length*BH); x.stroke(); x.setLineDash([]); }
        x.fillStyle = "rgba(0,0,0,.5)"; A.rr(x, 10, 10, 128, 30, 10); x.fill(); x.fillStyle = "#ffd34d"; x.font = "800 14px Alexandria,sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.direction = "rtl"; x.fillText("الطوابق: "+ar(stack.length-1), 74, 26);
      });
      for(let i=0;i<N;i++){ if(!ctx.alive()) return; hud.prog(i+1);
        const r = await A.qcard(qel, qs[i], { time:25, auto:900 }); sc.add(qs[i], r.ok, r.ms, r.i, 25000); hud.score(sc.pts); if(!ctx.alive()) return;
        if(r.ok){ qel.innerHTML = `<p class="mute" style="text-align:center;padding:1rem">أسقط الكتلة فوق البرج ⬆</p>`; await drop(); await A.sleep(500); }
        else if(stack.length>1){ const b = stack.pop(); falls.push({ x:b.x, w:b.w, y:stack.length, vy:0, c:b.c, a:0 }); }
      }
      await A.sleep(400);
      A.end(ctx, { ok:sc.ok, bad:sc.bad, total:N, pts:sc.pts + (stack.length-1)*20, log:sc.log, fast:sc.mf, stage:ar(stack.length-1)+" طابقًا", title: stack.length-1>=N*.7 ? "ناطحة سحاب علمية!" : "برجك جاهز" });
    }
  };
})();
