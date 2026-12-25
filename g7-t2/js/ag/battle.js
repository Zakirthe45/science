/* معركة الفرق – مسابقة صفية على شاشة العرض: أدوار، مؤقت، سرقة، أسئلة ذهبية، جولة نقاط مضاعفة */
(function(){
  const S = window.SCI, A = S.arena, esc = S.esc, ar = S.ar;
  A.css("battle", `.g-battle .ar-stage{background:radial-gradient(ellipse at 50% 120%,#3b1a72,#0a0620 60%)}.btl{flex:1;display:flex;flex-direction:column;gap:.5rem;padding:.6rem;overflow:auto}
  .bt-ar{display:flex;gap:clamp(.3rem,1.5vw,1rem);align-items:flex-end;justify-content:center;height:clamp(120px,24vh,210px);padding:0 .5rem;border-bottom:3px solid rgba(255,255,255,.15)}
  .bt-t{flex:1;max-width:130px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;position:relative}
  .bt-t .tw{width:100%;border-radius:10px 10px 0 0;background:linear-gradient(90deg,color-mix(in srgb,var(--c) 70%,#000),var(--c) 45%,color-mix(in srgb,var(--c) 60%,#fff));transition:height .8s cubic-bezier(.3,1.4,.5,1);min-height:10px;position:relative;box-shadow:0 0 22px color-mix(in srgb,var(--c) 50%,transparent)}
  .bt-t .tw::before{content:"";position:absolute;top:-10px;inset-inline:0;height:10px;background:repeating-linear-gradient(90deg,var(--c) 0 12px,transparent 12px 20px)}
  .bt-t .fl{font-size:1.3rem;transform:translateY(4px)}.bt-t b{font:800 clamp(.7rem,1.5vw,.9rem) var(--fh);margin-top:.25rem;text-align:center}.bt-t em{font:900 clamp(.9rem,2vw,1.2rem) var(--fh);font-style:normal;color:var(--gold)}
  .bt-t.cur .tw{outline:3px solid #fff;outline-offset:2px}.bt-t.cur::after{content:"▼";position:absolute;top:-1.3rem;color:#fff;animation:exb .6s infinite alternate}
  .bt-q{width:min(880px,100%);margin:auto}.bt-tag{display:inline-block;padding:.15rem .7rem;border-radius:99px;font:800 .85rem var(--fh);background:#ffd34d;color:#2a1a00;margin-inline-start:.4rem}.bt-tag.x2{background:#ff5a74;color:#fff}
  .bt-st{display:flex;flex-wrap:wrap;gap:.4rem;justify-content:center;margin:.5rem 0}.bt-rd{text-align:center;padding:2rem 1rem}.bt-rd h2{font:900 clamp(1.8rem,5vw,3rem) var(--fh);margin:.4rem 0;color:#ffd34d}`);
  A.G.battle = {
    how:"مسابقة للصف كله على شاشة العرض. الفرق تجيب بالدور، والمعلم يضغط الإجابة التي تقولها الفرقة.\nالإجابة الصحيحة: ١٠٠ نقطة. إذا أخطأت الفرقة يمكن لفرقة أخرى سرقة السؤال (٥٠ نقطة).\nبعض الأسئلة ذهبية (+٢٠٠)، والجولة الأخيرة نقاطها مضاعفة. يمكن تعديل النقاط يدويًا بزر + و −.",
    teamOpts:{ def:4, time:30, steal:true },
    async run(ctx){
      const st = ctx.stage, TM = ctx.TM, P = A.pools(ctx.D), n = TM.T.length;
      const base = ctx.round.slice(), extra = S.shuffle([].concat(P.why.slice(0,4), P.pic.slice(0,4), P.mis.slice(0,3), P.concept.slice(0,4)));
      const perT = Math.max(2, Math.ceil(Math.max(base.length, 10)/n)), mainN = perT*n, finN = n;
      const Q = base.concat(extra).filter(q=>q&&q.o&&q.o.length>=2).slice(0, mainN), F = S.shuffle(P.hard.filter(q=>!Q.includes(q))).slice(0, finN);
      while(F.length<finN && extra.length) F.push(extra.pop());
      const gold = new Set(S.shuffle(Q.map((_,i)=>i)).slice(0, Math.max(1, Math.round(Q.length/6))));
      st.innerHTML = `<div class="btl"><div class="bt-ar"></div><div class="bt-tb"></div><div class="bt-q"></div></div>`;
      const hud = A.hud(st, ctx, { total:Q.length+F.length }), ar_ = st.querySelector(".bt-ar"), qel = st.querySelector(".bt-q");
      const board = A.teamBoard(st.querySelector(".bt-tb"), TM);
      const arena = () => { const mx = Math.max(300, ...TM.T.map(t=>t.s)); ar_.innerHTML = TM.T.map((t,i)=>`<div class="bt-t ${i===TM.cur?"cur":""}" style="--c:${t.c}"><span class="fl">${t.s>=mx&&t.s>0?"🚩":""}</span><div class="tw" style="height:${Math.max(6, 82*Math.max(0,t.s)/mx)}%"></div><b>${esc(t.n)}</b><em>${ar(t.s)}</em></div>`).join(""); };
      const redraw = () => { board(); arena(); }; const tbEl = st.querySelector(".bt-tb"); tbEl.addEventListener("click", () => setTimeout(arena, 0));
      const steal = (q, from, mult, bad) => new Promise(res => { if(!TM.steal || n<2) return res(false);
        const f = document.createElement("div"); f.className = "bt-st"; f.innerHTML = `<span class="mute" style="width:100%;text-align:center">سرقة السؤال؟ اختر الفرقة التي رفعت يدها أولًا ثم اضغط إجابتها</span>${TM.T.map((t,i)=>i===from?"":`<button class="btn sm" data-s="${i}" style="border-color:${t.c};color:${t.c}">${esc(t.n)}</button>`).join("")}<button class="btn sm ghost" data-s="-1">بلا سرقة</button>`;
        qel.appendChild(f); f.querySelectorAll("[data-s]").forEach(b => b.onclick = async () => { const k = +b.dataset.s; f.remove(); if(k<0) return res(false);
          const q2 = Object.assign({}, q); const host = document.createElement("div"); qel.innerHTML = ""; qel.appendChild(host);
          if(bad>=0 && q2.o.length>2){ const keep = q2.o.map((_,j)=>j).filter(j=>j!==bad); q2.o = keep.map(j=>q.o[j]); q2.w = q.w ? keep.map(j=>q.w[j]) : q.w; q2.a = keep.indexOf(q.a); }
          const r = await A.qcard(host, q2, { top:`<p style="text-align:center">سرقة: <b style="color:${TM.T[k].c}">${esc(TM.T[k].n)}</b></p>`, time:15, noWait:true });
          if(r.ok){ TM.T[k].s += 50*mult; TM.T[k].ok++; A.banner(st, `💰 ${esc(TM.T[k].n)} سرقت ${ar(50*mult)} نقطة`); } redraw(); res(true); }); });
      const turn = async (q, gi, mult, label) => { if(!ctx.alive()) return; const T = TM.T[TM.cur]; redraw();
        const tag = gold.has(gi) && mult===1 ? `<span class="bt-tag">⭐ سؤال ذهبي +٢٠٠</span>` : mult>1 ? `<span class="bt-tag x2">×${ar(mult)} نقاط مضاعفة</span>` : "";
        const top = `<p style="text-align:center">${label} · دور <b style="color:${T.c}">${esc(T.n)}</b>${tag}</p>`;
        const r = await A.qcard(qel, q, { top, time:TM.time||0, noWait:true, hold:true }); if(!ctx.alive()) return;
        if(r.ok){ const pts = (gold.has(gi)&&mult===1 ? 200 : 100)*mult; T.s += pts; T.ok++; S.sound.win(); A.banner(st, `+${ar(pts)} ${esc(T.n)}`, 900); redraw(); }
        else { redraw(); const stolen = await steal(q, TM.cur, mult, r.i); if(!stolen && r.reveal) r.reveal(); }
        await new Promise(res => { const b = document.createElement("button"); b.className = "btn pri"; b.textContent = "الدور التالي"; b.style.cssText = "display:block;margin:.6rem auto"; qel.appendChild(b); b.focus({preventScroll:true}); b.onclick = res; });
        TM.cur = (TM.cur+1)%n; };
      for(let i=0;i<Q.length;i++){ if(!ctx.alive()) return; hud.prog(i+1); await turn(Q[i], i, 1, `السؤال ${ar(i+1)} من ${ar(Q.length)}`); }
      if(F.length && ctx.alive()){
        qel.innerHTML = `<div class="bt-rd"><span class="kick">الجولة الأخيرة</span><h2>جولة النقاط المضاعفة ×٢</h2><p class="mute">سؤال صعب لكل فرقة. الصحيحة ٢٠٠ نقطة والسرقة ١٠٠.</p><button class="btn pri go">ابدأ الجولة</button></div>`;
        S.sound.whoosh(); await new Promise(r => qel.querySelector(".go").onclick = r);
        const order = TM.T.map((_,i)=>i).sort((a,b)=>TM.T[a].s-TM.T[b].s); /* الأقل نقاطًا يبدأ */
        for(let k=0;k<F.length;k++){ if(!ctx.alive()) return; TM.cur = order[k%n]; hud.prog(Q.length+k+1); await turn(F[k], -1, 2, `الجولة الأخيرة ${ar(k+1)} من ${ar(F.length)}`); }
      }
      if(!ctx.alive()) return; A.teamWin(st, TM, ctx);
    }
  };
})();
