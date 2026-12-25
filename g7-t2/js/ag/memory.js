/* ذاكرة العلوم – بطاقات تنقلب ثلاثية الأبعاد: طابق المصطلح بتعريفه أو الكائن بصورته، ٣ مستويات */
(function(){
  const S = window.SCI, A = S.arena, esc = S.esc, ar = S.ar;
  A.css("memory", `.g-memory .ar-stage{background:radial-gradient(ellipse at top,#2a1f6e,#08061a 70%)}.mm{flex:1;padding:.7rem;overflow:auto;display:flex;flex-direction:column;gap:.6rem}
  .mm-h{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:.4rem}.mm-g{display:grid;gap:.5rem;flex:1;align-content:center}
  .mm-c{all:unset;cursor:pointer;perspective:800px;min-height:clamp(84px,15vh,140px)}.mm-in{position:relative;width:100%;height:100%;min-height:inherit;transform-style:preserve-3d;transition:transform .45s}
  .mm-c.up .mm-in,.mm-c.done .mm-in{transform:rotateY(180deg)}.mm-f,.mm-b{position:absolute;inset:0;backface-visibility:hidden;border-radius:14px;display:grid;place-items:center;padding:.4rem;text-align:center}
  .mm-f{background:repeating-linear-gradient(45deg,#2c1f6e 0 10px,#33247e 10px 20px);border:2px solid #7a6bff}.mm-f::after{content:"⚛";font-size:1.8rem;color:#b9b0ff}
  .mm-b{transform:rotateY(180deg);background:#f4f6ff;color:#1a1440;font:600 clamp(.68rem,1.5vw,.9rem)/1.45 var(--fb);overflow:hidden}.mm-b.k{font:800 clamp(.85rem,2vw,1.15rem) var(--fh);color:#4a35d6}
  .mm-b img{width:100%;height:100%;object-fit:cover;border-radius:10px}.mm-c.done .mm-b{background:#dcffe9;box-shadow:0 0 0 3px #2fe08b inset}.mm-c.miss .mm-b{background:#ffe0e6}`);
  A.G.memory = {
    how:"اقلب بطاقتين في كل دور. إذا تطابق المصطلح مع تعريفه (أو الكائن مع اسمه) تبقيان مكشوفتين.\nثلاثة مستويات: ٤ أزواج ثم ٦ ثم ٨. كلما قلّت محاولاتك زادت نقاطك.\nفي اللعب الجماعي: الفرقة التي تجد زوجًا تلعب مرة أخرى، وإذا أخطأت ينتقل الدور.",
    teamOpts:{ def:2, time:0, steal:false },
    async run(ctx){
      const D = ctx.D, st = ctx.stage, team = ctx.mode==="teams";
      const pool = S.shuffle(D.terms.map(t=>({ a:{ t:t.k, k:1 }, b:{ t:t.d.length>110?t.d.slice(0,108)+"…":t.d }, x:t.k+": "+t.d })));
      const pp = S.shuffle(D.pics.map(p=>({ a:{ t:p.n, k:1 }, b:{ img:p.src, t:p.n }, x:`${p.n} من ${p.g}` })));
      if(pool.length+pp.length<4){ ctx.round.forEach(q => pool.push({ a:{ t:q.o[q.a], k:1 }, b:{ t:q.q }, x:q.x })); }
      const LV = [4,6,8]; let used = 0, upool = 0; const sc = A.scorer(); let terms = 0, moves = 0, miss = 0;
      st.innerHTML = `<div class="mm"><div class="mm-h"><span class="kick lvl"></span><span class="tag mv"></span></div><div class="tbx"></div><div class="mm-g"></div></div>`;
      const totalPairs = LV.reduce((a,b)=>a+b,0), hud = A.hud(st, ctx, { total:totalPairs }), grid = st.querySelector(".mm-g");
      if(team) A.teamBoard(st.querySelector(".tbx"), ctx.TM);
      let found = 0;
      for(let lv=0; lv<LV.length; lv++){ if(!ctx.alive()) return;
        const need = LV[lv], P = []; if(lv===2) for(let i=0;i<3 && upool<pp.length;i++) P.push(pp[upool++]); while(P.length<need && used<pool.length) P.push(pool[used++]); while(P.length<need && upool<pp.length) P.push(pp[upool++]);
        if(P.length<2) break;
        const cards = S.shuffle(P.flatMap((p,i)=>[{ ...p.a, p:i }, { ...p.b, p:i }])); const cols = cards.length<=8?4:cards.length<=12?4:4;
        st.querySelector(".lvl").textContent = `المستوى ${ar(lv+1)} من ${ar(LV.length)}`;
        grid.style.gridTemplateColumns = `repeat(${window.innerWidth<640?Math.min(4,cols):cards.length>12?4:cols},1fr)`;
        grid.innerHTML = cards.map((c,i)=>`<button class="mm-c" data-i="${i}" aria-label="بطاقة ${ar(i+1)}"><div class="mm-in"><div class="mm-f"></div><div class="mm-b ${c.k?"k":""}">${c.img?`<img src="${esc(c.img)}" alt="صورة كائن حي">`:esc(c.t)}</div></div></button>`).join("");
        await new Promise(res => { let open = [], lock = false, left = P.length; const t0 = performance.now();
          const mvTag = () => st.querySelector(".mv").textContent = `المحاولات: ${ar(moves)}`; mvTag();
          grid.querySelectorAll(".mm-c").forEach(b => b.onclick = async () => { if(lock || b.classList.contains("up") || b.classList.contains("done")) return; b.classList.add("up"); S.sound.pop(); open.push(b); if(open.length<2) return;
            lock = true; moves++; mvTag(); const [x,y] = open, cx = cards[+x.dataset.i], cy = cards[+y.dataset.i];
            if(cx.p===cy.p && !!cx.k!==!!cy.k){ await A.sleep(350); x.classList.add("done"); y.classList.add("done"); S.sound.ok(); left--; found++; if(P[cx.p].a.k && !P[cx.p].b.img) terms++;
              const fq = { q:`زوج: ${P[cx.p].a.t}`, o:[P[cx.p].a.t], a:0, w:[""], x:P[cx.p].x }; sc.add(fq, true, performance.now()-t0, 0, 120000);
              if(team){ ctx.TM.T[ctx.TM.cur].s += 100; ctx.TM.T[ctx.TM.cur].ok++; ctx.TM.draw(); }
              hud.prog(found); hud.score(sc.pts); open = []; lock = false; if(!left){ sc.bonus(Math.max(0, (P.length*2-moves)*15)); hud.score(sc.pts); A.banner(grid.parentElement, `أنهيت المستوى ${ar(lv+1)}!`, 1000); setTimeout(res, 1200); moves = 0; } }
            else { miss++; x.classList.add("miss"); y.classList.add("miss"); S.sound.bad(); await A.sleep(900); x.classList.remove("up","miss"); y.classList.remove("up","miss"); open = []; lock = false; if(team){ ctx.TM.cur = (ctx.TM.cur+1)%ctx.TM.T.length; ctx.TM.draw(); } }
          });
        });
      }
      if(team) return A.teamWin(st, ctx.TM, ctx);
      A.end(ctx, { ok:found, bad:Math.max(0, miss-found), total:found+Math.max(0, miss-found), pts:sc.pts, log:sc.log, fast:0, terms, title:"ذاكرة علمية قوية!" });
    }
  };
})();
