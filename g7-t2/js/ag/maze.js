/* متاهة العلوم – متاهة مولّدة، أبواب مقفلة بأسئلة، مفاتيح تمنح مساعدة ٥٠:٥٠ */
(function(){
  const S = window.SCI, A = S.arena, ar = S.ar;
  A.css("maze", `.g-maze .ar-stage{background:#04120c}.mz-v{flex:1;position:relative;min-height:300px;touch-action:none}
  .mz-pad{position:absolute;bottom:10px;inset-inline-start:10px;display:grid;grid-template-columns:repeat(3,48px);grid-template-rows:repeat(3,48px);gap:4px;direction:ltr;opacity:.9}
  .mz-pad button{border-radius:12px;border:1px solid rgba(46,230,176,.5);background:rgba(4,30,20,.8);color:#2ee6b0;font-size:1.3rem}
  .mz-inf{position:absolute;top:8px;inset-inline-end:10px;background:rgba(0,0,0,.55);border-radius:12px;padding:.3em .8em;font:700 .9rem var(--fh);color:#bfffe9}`);
  const gen = (cw, ch) => { const C = Array.from({length:cw*ch},()=>({ w:[1,1,1,1], v:0 })); const id = (x,y)=>y*cw+x; const st = [[0,0]]; C[0].v = 1;
    const D = [[0,-1,0,2],[1,0,1,3],[0,1,2,0],[-1,0,3,1]];
    while(st.length){ const [cx,cy] = st[st.length-1]; const nb = S.shuffle(D.slice()).filter(([dx,dy])=>{ const nx=cx+dx, ny=cy+dy; return nx>=0&&ny>=0&&nx<cw&&ny<ch&&!C[id(nx,ny)].v; });
      if(!nb.length){ st.pop(); continue; } const [dx,dy,a,b] = nb[0]; C[id(cx,cy)].w[a] = 0; C[id(cx+dx,cy+dy)].w[b] = 0; C[id(cx+dx,cy+dy)].v = 1; st.push([cx+dx,cy+dy]); }
    /* فتح بعض الجدران لصنع حلقات */
    for(let k=0;k<Math.floor(cw*ch*.06);k++){ const x = 1+Math.floor(Math.random()*(cw-2)), y = 1+Math.floor(Math.random()*(ch-2)); const d = Math.floor(Math.random()*4), [dx,dy,a,b] = D[d]; C[id(x,y)].w[a] = 0; C[id(x+dx,y+dy)].w[b] = 0; }
    return { C, cw, ch, id, D }; };
  const path = (M, s, e) => { const prev = new Map([[s,-1]]), Q = [s]; while(Q.length){ const c = Q.shift(); if(c===e) break; const x = c%M.cw, y = Math.floor(c/M.cw);
      M.D.forEach(([dx,dy,a])=>{ if(M.C[c].w[a]) return; const n = M.id(x+dx,y+dy); if(!prev.has(n)){ prev.set(n,c); Q.push(n); } }); }
    const p = []; let c = e; while(c!==-1 && c!==undefined){ p.unshift(c); c = prev.get(c); } return p; };
  A.G.maze = {
    how:"حرّك المستكشف بالأسهم أو بالسحب على الشاشة أو بأزرار التحكم.\nالأبواب الذهبية مقفلة: أجب عن سؤالها لتفتحها. إذا أخطأت يظهر لك سؤال آخر في المحاولة التالية.\nاجمع المفاتيح: كل مفتاح يحذف خيارين خاطئين من السؤال التالي. الضباب يخفي ما بعيدًا عنك.",
    async run(ctx){
      const st = ctx.stage; st.innerHTML = `<div class="mz-v"><div class="mz-inf"></div><div class="mz-pad"><span></span><button data-d="0" aria-label="أعلى">▲</button><span></span><button data-d="3" aria-label="يسار">◀</button><span></span><button data-d="1" aria-label="يمين">▶</button><span></span><button data-d="2" aria-label="أسفل">▼</button><span></span></div></div>`;
      const hud = A.hud(st, ctx, { total: ctx.round.length }), view = st.querySelector(".mz-v"), inf = st.querySelector(".mz-inf");
      const cv = A.cv(view), x = cv.x; view.insertBefore(cv.c, view.firstChild);
      const bank = ctx.round.slice(), N = bank.length, sc = A.scorer(), perLv = 4, LV = Math.max(1, Math.ceil(N/perLv));
      let lv = 0, M, pos, exit, doors, keys = 0, keyCells, busy = false, seen = new Set(), anim = { x:0, y:0 }, qn = 0, reserve = ctx.D.mcq.length>N ? S.shuffle(ctx.D.mcq.filter(q=>!bank.some(b=>b._src&&b._src.id===q.id))).map(A.shufQ) : [];
      const build = () => { const cw = Math.min(13, 7+lv*2), ch = Math.min(10, 5+lv*2); M = gen(cw, ch); pos = 0; exit = M.id(cw-1, ch-1); const p = path(M, pos, exit);
        const nd = Math.min(perLv, bank.length - lv*perLv) || 1; doors = new Map(); for(let k=1;k<=nd;k++){ const c = p[Math.round(k*(p.length-1)/(nd+1))]; if(c!==pos && c!==exit) doors.set(c, { open:false, tries:0 }); }
        keyCells = new Set(); const off = S.shuffle(M.C.map((_,i)=>i).filter(i=>!p.includes(i))).slice(0, 2); off.forEach(c=>keyCells.add(c)); seen = new Set([pos]); anim = { x:0, y:0 };
        inf.textContent = `المرحلة ${ar(lv+1)} من ${ar(LV)} · مفاتيح: ${ar(keys)}`; };
      const takeQ = () => { if(qn < bank.length) return bank[qn++]; return reserve.shift(); };
      const door = async c => { busy = true; const d = doors.get(c); let q = takeQ();
        if(!q){ d.open = true; busy = false; return true; }
        let qq = q; if(keys>0){ keys--; const wr = S.shuffle([0,1,2,3].filter(i=>i!==q.a)).slice(0,2); qq = Object.assign({}, q, { o:q.o.map((t,i)=>wr.includes(i)?"✕":t) }); }
        const r = await A.ask(view, qq, { title:"باب مقفل: أجب لتفتحه", time:30, mount:el=>{ el.querySelectorAll(".aq-b").forEach(b=>{ if(qq.o[+b.dataset.i]==="✕") b.disabled = true; }); } });
        sc.add(q, r.ok, r.ms, r.i, 30000); hud.score(sc.pts); hud.prog(Math.min(N, sc.ok+sc.bad)); d.tries++;
        if(r.ok){ d.open = true; S.sound.whoosh(); } else if(d.tries>=2 && !reserve.length && qn>=bank.length){ d.open = true; A.banner(view, "فُتح الباب، لكن بلا نقاط", 1000); }
        else A.banner(view, "الباب ما زال مقفلًا: جرّب مرة أخرى بسؤال جديد", 1300);
        inf.textContent = `المرحلة ${ar(lv+1)} من ${ar(LV)} · مفاتيح: ${ar(keys)}`; busy = false; return d.open; };
      const move = async d => { if(busy || !ctx.alive()) return; const cx = pos%M.cw, cy = Math.floor(pos/M.cw); if(M.C[pos].w[d]){ S.sound.tone(140,.05,"square",.04); return; }
        const [dx,dy] = M.D[d], n = M.id(cx+dx, cy+dy); if(doors.has(n) && !doors.get(n).open){ const ok = await door(n); if(!ok) return; }
        anim = { x:-dx, y:-dy }; pos = n; seen.add(n); S.sound.tone(520,.03,"sine",.03);
        if(keyCells.has(n)){ keyCells.delete(n); keys++; S.sound.pop(); A.banner(view, "🗝 مفتاح! سيحذف خيارين خاطئين من سؤالك التالي", 1300); inf.textContent = `المرحلة ${ar(lv+1)} من ${ar(LV)} · مفاتيح: ${ar(keys)}`; }
        if(n===exit){ busy = true; sc.bonus(150); hud.score(sc.pts); S.sound.win(); A.banner(view, `أنهيت المرحلة ${ar(lv+1)}! +١٥٠`, 1300); await A.sleep(1400); lv++;
          if(lv>=LV || qn>=bank.length) return A.end(ctx, { ok:sc.ok, bad:sc.bad, total:sc.ok+sc.bad, pts:sc.pts, log:sc.log, fast:sc.mf, stage:ar(lv)+" / "+ar(LV), title:"خرجت من المتاهة!" });
          build(); busy = false; } };
      A.keys(ctx, e => { const m = { ArrowUp:0, ArrowRight:1, ArrowDown:2, ArrowLeft:3 }[e.key]; if(m!=null){ e.preventDefault(); move(m); } });
      A.swipe(cv.c, d => { const m = { up:0, right:1, down:2, left:3 }[d]; if(m!=null) move(m); });
      st.querySelectorAll(".mz-pad button").forEach(b => b.onclick = () => move(+b.dataset.d));
      build();
      A.loop(ctx, (dt, t) => { const W = cv.w, H = cv.h; anim.x *= Math.pow(.0005, dt); anim.y *= Math.pow(.0005, dt);
        x.fillStyle = "#03100b"; x.fillRect(0,0,W,H);
        const cs = Math.floor(Math.min((W-20)/M.cw, (H-20)/M.ch)), ox = (W-cs*M.cw)/2, oy = (H-cs*M.ch)/2;
        const fl = x.createLinearGradient(0,oy,0,oy+cs*M.ch); fl.addColorStop(0,"#0c2a1f"); fl.addColorStop(1,"#071a12"); x.fillStyle = fl; x.fillRect(ox,oy,cs*M.cw,cs*M.ch);
        x.strokeStyle = "rgba(46,230,176,.07)"; x.lineWidth = 1; for(let i=0;i<=M.cw;i++){ x.beginPath(); x.moveTo(ox+i*cs,oy); x.lineTo(ox+i*cs,oy+cs*M.ch); x.stroke(); }
        /* المخرج */
        const ex = ox+(exit%M.cw)*cs, ey = oy+Math.floor(exit/M.cw)*cs; const pl = .5+.5*Math.sin(t/300); x.fillStyle = `rgba(63,216,255,${.25+pl*.3})`; x.fillRect(ex+4,ey+4,cs-8,cs-8); x.font = `${cs*.55}px sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("🏁", ex+cs/2, ey+cs/2);
        keyCells.forEach(c => { const kx = ox+(c%M.cw)*cs+cs/2, ky = oy+Math.floor(c/M.cw)*cs+cs/2 + Math.sin(t/250+c)*3; x.font = `${cs*.5}px sans-serif`; x.fillText("🗝", kx, ky); });
        doors.forEach((d,c) => { if(d.open) return; const dx = ox+(c%M.cw)*cs, dy = oy+Math.floor(c/M.cw)*cs; const g = x.createLinearGradient(dx,dy,dx+cs,dy+cs); g.addColorStop(0,"#ffe27a"); g.addColorStop(1,"#b8860b"); x.fillStyle = g; A.rr(x, dx+cs*.18, dy+cs*.1, cs*.64, cs*.8, 4); x.fill(); x.strokeStyle = "#5a3d00"; x.lineWidth = 2; x.stroke(); x.fillStyle = "#5a3d00"; x.beginPath(); x.arc(dx+cs*.5, dy+cs*.48, cs*.07, 0, 7); x.fill(); x.fillRect(dx+cs*.47, dy+cs*.5, cs*.06, cs*.15); });
        x.strokeStyle = "#2ee6b0"; x.lineWidth = Math.max(2, cs*.09); x.lineCap = "round"; x.shadowColor = "#2ee6b0"; x.shadowBlur = 8; x.beginPath();
        M.C.forEach((c,i) => { const cx = ox+(i%M.cw)*cs, cy = oy+Math.floor(i/M.cw)*cs; if(c.w[0]){ x.moveTo(cx,cy); x.lineTo(cx+cs,cy); } if(c.w[3]){ x.moveTo(cx,cy); x.lineTo(cx,cy+cs); } if(c.w[1] && i%M.cw===M.cw-1){ x.moveTo(cx+cs,cy); x.lineTo(cx+cs,cy+cs); } if(c.w[2] && Math.floor(i/M.cw)===M.ch-1){ x.moveTo(cx,cy+cs); x.lineTo(cx+cs,cy+cs); } });
        x.stroke(); x.shadowBlur = 0;
        const px = ox+((pos%M.cw)+anim.x+.5)*cs, py = oy+(Math.floor(pos/M.cw)+anim.y+.5)*cs;
        /* الضباب */
        const fr = cs*(lv>=1?2.6:3.6), fog = x.createRadialGradient(px,py,fr*.55,px,py,fr*1.4); fog.addColorStop(0,"rgba(2,8,6,0)"); fog.addColorStop(1,"rgba(2,8,6,.94)"); x.fillStyle = fog; x.fillRect(0,0,W,H);
        const pg = x.createRadialGradient(px-cs*.1,py-cs*.12,2,px,py,cs*.34); pg.addColorStop(0,"#e9fbff"); pg.addColorStop(.5,"#3fd8ff"); pg.addColorStop(1,"#0b5e7a"); x.fillStyle = pg; x.beginPath(); x.arc(px,py,cs*.32,0,7); x.fill();
        x.strokeStyle = "rgba(63,216,255,.5)"; x.lineWidth = 2; x.beginPath(); x.arc(px,py,cs*(.4+.05*Math.sin(t/200)),0,7); x.stroke();
      });
    }
  };
})();
