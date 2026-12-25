/* عدّاء المعرفة – طريق ثلاثي المسارات، بوابات إجابات، عوائق، نجوم، مستويات */
(function(){
  const S = window.SCI, A = S.arena, esc = S.esc, ar = S.ar;
  const COL = ["#2fe08b","#ffd34d","#ff6ad5"], LT = ["أ","ب","ج"];
  A.css("runner", `.g-runner .ar-stage{background:#0b0620}.rn-p{padding:.6rem .8rem;background:rgba(10,6,32,.85);border-bottom:1px solid var(--line)}
  .rn-p .op-o{direction:ltr}.rn-p .op-i{direction:rtl}.rn-v{flex:1;position:relative;min-height:260px}
  .rn-ctl{position:absolute;bottom:10px;left:0;right:0;display:flex;justify-content:center;gap:12px;z-index:4}
  .rn-ctl button{width:64px;height:54px;border-radius:16px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.12);color:#fff;font-size:1.5rem;backdrop-filter:blur(6px)}
  .rn-lvl{position:absolute;top:8px;inset-inline-start:10px;padding:.15em .8em;border-radius:99px;background:rgba(0,0,0,.5);font:800 .9rem var(--fh);color:#9fe9ff}`);
  A.G.runner = {
    how:"تحرّك بين المسارات الثلاثة بالأسهم أو بالسحب على الشاشة أو بالأزرار.\nاعبر البوابة التي تحمل حرف الإجابة الصحيحة (الخيارات مكتوبة أعلى الشاشة بنفس الألوان).\nاجمع النجوم وتفادَ الحواجز؛ لديك ثلاث محاولات، والسرعة تزيد في كل مستوى.",
    async run(ctx){
      const st = ctx.stage; st.innerHTML = `<div class="rn-p"></div><div class="rn-v"><span class="rn-lvl"></span><div class="rn-ctl"><button class="l" aria-label="يسار">◀</button><button class="r" aria-label="يمين">▶</button></div></div>`;
      const hud = A.hud(st, ctx, { lives:3 }), panel = st.querySelector(".rn-p"), view = st.querySelector(".rn-v"), lvlEl = st.querySelector(".rn-lvl");
      const cv = A.cv(view), x = cv.x; view.prepend(cv.c);
      const qs = ctx.round.map(q => { /* بوابات ثلاث: الصحيحة + خطآن */ const wr = S.shuffle([0,1,2,3].filter(i=>i!==q.a)).slice(0,2); const idx = S.shuffle([q.a].concat(wr)); return Object.assign({}, q, { o:idx.map(i=>q.o[i]), w:idx.map(i=>q.w[i]), a:idx.indexOf(q.a) }); });
      const N = qs.length; let lane = 1, laneV = 1, lives = 3, qi = -1, speed = 1, dist = 0, paused = false, over = false, lvl = 1, stars = 0, hitT = 0, jumpT = 0;
      const sc = A.scorer(); let objs = []; let gateZ = null, gateQ = null, qStart = 0;
      const nextQ = () => { qi++; if(qi>=N){ finish(); return; } gateQ = qs[qi]; A.optPanel(panel, gateQ, COL, LT); hud.prog(qi+1); qStart = performance.now();
        gateZ = 1; objs = objs.filter(o=>o.z<.55); for(let k=0;k<3;k++){ const z = .3 + k*.12; if(Math.random()<.55) objs.push({ t:"bar", l:Math.floor(Math.random()*3), z:1+z*.2+.25 }); objs.push({ t:"star", l:Math.floor(Math.random()*3), z:1.1+k*.18 }); }
        const nl = Math.min(4, 1+Math.floor(qi/4)); if(nl!==lvl){ lvl = nl; A.banner(view, "المستوى "+ar(lvl)); S.sound.whoosh(); } lvlEl.textContent = "المستوى "+ar(lvl); };
      const move = d => { if(paused||over) return; lane = Math.max(0, Math.min(2, lane+d)); S.sound.pop(); };
      st.querySelector(".l").onclick = () => move(-1); st.querySelector(".r").onclick = () => move(1);
      A.keys(ctx, e => { if(e.key==="ArrowLeft"||e.key==="a"){ move(-1); e.preventDefault(); } if(e.key==="ArrowRight"||e.key==="d"){ move(1); e.preventDefault(); } });
      A.swipe(cv.c, d => { if(d==="left") move(-1); else if(d==="right") move(1); else if(d==="tap"){} });
      /* إسقاط منظور الطريق */
      const proj = (l, z, W, H) => { const hy = H*.28, p = 1/(1+z*5.5), y = hy + (H-hy)*p, rw = W*.82*p, cx = W/2; return { x: cx + (l-1)*rw/3, y, s:p, rw }; };
      const finish = () => { over = true; A.end(ctx, { ok:sc.ok, bad:sc.bad, total:N, pts:sc.pts + stars*20, log:sc.log, fast:sc.mf, stage:"المستوى "+ar(lvl), title: lives>0 ? "وصلت إلى خط النهاية!" : "انتهت المحاولات" }); };
      const gatePass = async () => { const pick = Math.round(laneV), q = gateQ, ok = pick===q.a, ms = performance.now()-qStart; sc.add(q, ok, ms, pick, 15000); hud.score(sc.pts + stars*20);
        if(ok){ S.sound.ok(); A.banner(view, "✓ "+esc(q.o[q.a]), 900); }
        else { S.sound.bad(); lives--; hud.lives(Math.max(0,lives)); hitT = .6; paused = true; await A.explain(view, q, pick); paused = false; if(lives<=0){ finish(); return; } }
        nextQ(); };
      nextQ();
      A.loop(ctx, (dt, t) => { const W = cv.w, H = cv.h; if(!paused && !over){ const v = (.16 + lvl*.035) * speed; dist += dt*v*10; if(gateZ!=null){ gateZ -= dt*v; if(gateZ<=0){ gateZ = null; gatePass(); } } objs.forEach(o=>o.z -= dt*v); objs = objs.filter(o=>{ if(o.z<=.02){ if(o.l===Math.round(laneV)){ if(o.t==="star"){ stars++; S.sound.tone(1200,.08,"triangle"); hud.score(sc.pts+stars*20); } else if(jumpT<=0){ hitT = .5; S.sound.bad(); speed = .5; setTimeout(()=>speed=1, 700); } } return false; } return true; }); }
        laneV += (lane-laneV)*Math.min(1,dt*12); hitT = Math.max(0,hitT-dt);
        /* السماء والأفق */
        const g = x.createLinearGradient(0,0,0,H); g.addColorStop(0,"#1a0b3a"); g.addColorStop(.28,"#5a2a6a"); g.addColorStop(.29,"#120a28"); g.addColorStop(1,"#07041a"); x.fillStyle = g; x.fillRect(0,0,W,H);
        x.fillStyle = "#ffb347"; x.globalAlpha = .85; x.beginPath(); x.arc(W*.72, H*.2, H*.08, 0, 7); x.fill(); x.globalAlpha = 1;
        x.fillStyle = "#1b1438"; for(let i=0;i<14;i++){ const bw = W/14, bh = H*(.05+((i*37)%7)/60); x.fillRect(i*bw, H*.28-bh, bw-3, bh); }
        /* الطريق */
        const a = proj(-.5,0,W,H), b = proj(2.5,0,W,H), c2 = proj(2.5,8,W,H), d = proj(-.5,8,W,H);
        x.fillStyle = "#1b1838"; x.beginPath(); x.moveTo(a.x,a.y); x.lineTo(b.x,b.y); x.lineTo(c2.x,c2.y); x.lineTo(d.x,d.y); x.fill();
        for(let k=0;k<26;k++){ const z0 = ((k*.35 - dist*.12)%9+9)%9; const p1 = proj(.5,z0,W,H), p2 = proj(.5,z0+.15,W,H), q1 = proj(1.5,z0,W,H), q2 = proj(1.5,z0+.15,W,H); x.strokeStyle = "rgba(255,211,77,.6)"; x.lineWidth = 3*p1.s; x.beginPath(); x.moveTo(p1.x,p1.y); x.lineTo(p2.x,p2.y); x.moveTo(q1.x,q1.y); x.lineTo(q2.x,q2.y); x.stroke(); }
        x.strokeStyle = "#3fd8ff"; x.lineWidth = 3; x.beginPath(); x.moveTo(a.x,a.y); x.lineTo(d.x,d.y); x.moveTo(b.x,b.y); x.lineTo(c2.x,c2.y); x.stroke();
        /* الأجسام */
        const items = objs.map(o=>({ ...o })).concat(gateZ!=null?[{ t:"gate", z:gateZ }]:[]).sort((p,q)=>q.z-p.z);
        items.forEach(o => { if(o.z>8) return;
          if(o.t==="gate"){ for(let l=0;l<3;l++){ const p = proj(l,o.z,W,H), w = p.rw/3*.9, h = w*.7; x.fillStyle = COL[l]; x.globalAlpha = .85; A.rr(x, p.x-w/2, p.y-h, w, h, 8*p.s); x.fill(); x.globalAlpha = 1; x.strokeStyle = "#fff"; x.lineWidth = 2*p.s; x.stroke(); x.fillStyle = "#081020"; x.font = `900 ${Math.max(10,h*.55)}px Alexandria,sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(LT[l], p.x, p.y-h/2); } x.textBaseline = "alphabetic"; }
          else if(o.t==="bar"){ const p = proj(o.l,o.z,W,H), w = p.rw/3*.8, h = w*.28; x.fillStyle = "#ff5a74"; x.fillRect(p.x-w/2,p.y-h,w,h); x.fillStyle = "#fff"; for(let k=0;k<4;k++) x.fillRect(p.x-w/2+k*w/4, p.y-h, w/8, h); }
          else { const p = proj(o.l,o.z,W,H), r = p.rw/3*.12; x.save(); x.translate(p.x, p.y-r*2-Math.sin(t/200+o.z*9)*r*.4); x.fillStyle = "#ffd34d"; x.beginPath(); for(let k=0;k<10;k++){ const rr = k%2?r*.45:r, an = -Math.PI/2+k*Math.PI/5; x.lineTo(Math.cos(an)*rr, Math.sin(an)*rr); } x.fill(); x.restore(); } });
        /* العدّاء */
        const p = proj(laneV, .02, W, H), s = p.rw/3*.5, ph = t/90, bob = Math.abs(Math.sin(ph))*s*.08;
        x.save(); x.translate(p.x, p.y - bob); if(hitT>0) x.globalAlpha = .5 + .5*Math.sin(t/40);
        x.fillStyle = "rgba(0,0,0,.4)"; x.beginPath(); x.ellipse(0,0,s*.35,s*.08,0,0,7); x.fill();
        x.strokeStyle = "#0d4a7a"; x.lineCap = "round"; x.lineWidth = s*.13;
        x.beginPath(); x.moveTo(0,-s*.55); x.lineTo(Math.sin(ph)*s*.22, -s*.05); x.moveTo(0,-s*.55); x.lineTo(-Math.sin(ph)*s*.22, -s*.05); x.stroke();
        const bg = x.createLinearGradient(-s*.2,0,s*.2,0); bg.addColorStop(0,"#2b7bff"); bg.addColorStop(1,"#3fd8ff"); x.strokeStyle = bg; x.lineWidth = s*.2; x.beginPath(); x.moveTo(0,-s*.95); x.lineTo(0,-s*.55); x.stroke();
        x.lineWidth = s*.09; x.strokeStyle = "#3fd8ff"; x.beginPath(); x.moveTo(0,-s*.9); x.lineTo(-Math.sin(ph)*s*.25,-s*.6); x.moveTo(0,-s*.9); x.lineTo(Math.sin(ph)*s*.25,-s*.6); x.stroke();
        x.fillStyle = "#f1c9a5"; x.beginPath(); x.arc(0,-s*1.1,s*.14,0,7); x.fill(); x.fillStyle = "#222"; x.beginPath(); x.arc(0,-s*1.14,s*.14,Math.PI,0); x.fill();
        x.restore();
        x.fillStyle = "#ffd34d"; x.font = "800 14px Alexandria,sans-serif"; x.textAlign = "left"; x.fillText("★ "+ar(stars), 10, H-14);
      });
    }
  };
})();
