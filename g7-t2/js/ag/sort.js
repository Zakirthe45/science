/* المصنّف العلمي – بطاقات تُسحب إلى صناديقها بسرعة: صحيح أم خاطئ، مجموعات الكائنات، أو الدرس */
(function(){
  const S = window.SCI, A = S.arena, esc = S.esc, ar = S.ar;
  A.css("sort", `.g-sort .ar-stage{background:radial-gradient(ellipse at top,#26265e,#0a0a1a 70%)}.so{flex:1;display:flex;flex-direction:column;gap:.6rem;padding:.8rem;min-height:0}
  .so-h{text-align:center}.so-h h3{margin:.1rem 0}.so-arena{flex:1;display:grid;place-items:center;position:relative;min-height:180px}
  .so-card{touch-action:none;user-select:none;cursor:grab;max-width:min(560px,92%);padding:1rem 1.3rem;border-radius:20px;background:linear-gradient(#f7f8ff,#dfe3ff);color:#14163a;font:700 clamp(1rem,2.4vw,1.25rem)/1.6 var(--fb);text-align:center;box-shadow:0 14px 40px rgba(0,0,0,.5);transition:transform .25s,opacity .25s}
  .so-card img{display:block;max-width:100%;max-height:200px;margin:0 auto .5rem;border-radius:12px;object-fit:contain}
  .so-card.go{opacity:0}.so-t{height:6px;border-radius:3px;background:rgba(255,255,255,.1);overflow:hidden}.so-t i{display:block;height:100%;background:linear-gradient(90deg,#ff5a74,#ffd34d)}
  .so-bins{display:grid;gap:.6rem}.so-bin{all:unset;cursor:pointer;min-height:84px;border-radius:18px;border:3px dashed var(--k);background:color-mix(in srgb,var(--k) 14%,transparent);display:grid;place-items:center;text-align:center;font:800 clamp(.9rem,2vw,1.15rem) var(--fh);color:var(--k);padding:.4rem}
  .so-bin.hov{background:color-mix(in srgb,var(--k) 35%,transparent);transform:scale(1.03)}.so-bin small{display:block;color:var(--mute);font:500 .78rem var(--fb)}`);
  A.G.sort = {
    how:"تظهر بطاقة في المنتصف: اسحبها إلى الصندوق المناسب، أو اضغط الصندوق مباشرة (أو الأسهم ← → في لوحة المفاتيح).\nلكل بطاقة وقت محدد، وتسلسل الإجابات الصحيحة يضاعف نقاطك.\nبعد كل خطأ يظهر التصحيح العلمي.",
    async run(ctx){
      const D = ctx.D, st = ctx.stage, rounds = [];
      const tf = D.tf.map(t=>({ t:t.t, b:t.ok?0:1, why:t.why })).concat(D.mis.flatMap(m=>[{ t:m.w, b:1, why:m.r }, { t:m.r, b:0, why:"عبارة علمية صحيحة." }]));
      if(tf.length>=4) rounds.push({ h:"صحيح علميًا أم مفهوم خاطئ؟", bins:[["صحيح علميًا","#2fe08b"],["مفهوم خاطئ","#ff5a74"]], cards:S.shuffle(tf) });
      const G = {}; D.pics.forEach(p => (G[p.g] = G[p.g]||[]).push(p)); const gk = S.shuffle(Object.keys(G)).slice(0,3);
      if(gk.length>=2) rounds.push({ h:"صنّف كل كائن حي إلى مجموعته", bins:gk.map((g,i)=>[g, A.TEAMC[i+1]]), cards:S.shuffle(gk.flatMap((g,i)=>G[g].map(p=>({ t:p.n, img:p.src, b:i, why:`${p.n} من ${g}.` })))) });
      if(ctx.lids.length>1){ const L = S.shuffle(ctx.lids.filter(l=>D.terms.some(t=>t.lid===l))).slice(0,3); if(L.length>=2) rounds.push({ h:"إلى أي درس ينتمي هذا المصطلح؟", bins:L.map((l,i)=>[(S.lessonMeta(l)||{}).title||l, A.TEAMC[i+2], "الدرس "+ar((S.lessonMeta(l)||{}).code||"")]), cards:S.shuffle(D.terms.filter(t=>L.includes(t.lid)).map(t=>({ t:t.k, b:L.indexOf(t.lid), why:t.d }))) }); }
      if(!rounds.length){ rounds.push({ h:"هل هذه الإجابة صحيحة للسؤال؟", bins:[["صحيحة","#2fe08b"],["خاطئة","#ff5a74"]], cards:ctx.round.map(q=>{ const ok = Math.random()<.5, i = ok?q.a:(q.a+1)%q.o.length; return { t:`${q.q} ← ${q.o[i]}`, b:ok?0:1, why:"الإجابة الصحيحة: "+q.o[q.a] }; }) }); }
      const per = Math.max(4, Math.ceil(ctx.n/rounds.length)); rounds.forEach(r => r.cards = r.cards.slice(0, per));
      const total = rounds.reduce((a,r)=>a+r.cards.length,0), TL = 12;
      st.innerHTML = `<div class="so"></div>`; const hud = A.hud(st, ctx, { total }), box = st.querySelector(".so"); const sc = A.scorer(); let n = 0;
      for(let ri=0; ri<rounds.length; ri++){ const r = rounds[ri];
        box.innerHTML = `<div class="so-h"><span class="kick">الجولة ${ar(ri+1)} من ${ar(rounds.length)}</span><h3>${esc(r.h)}</h3></div><div class="so-t"><i></i></div><div class="so-arena"></div><div class="so-bins" style="grid-template-columns:repeat(${r.bins.length},1fr)">${r.bins.map((b,i)=>`<button class="so-bin" data-b="${i}" style="--k:${b[1]}">${esc(b[0])}${b[2]?`<small>${esc(b[2])}</small>`:""}</button>`).join("")}</div>`;
        const arena = box.querySelector(".so-arena"), bar = box.querySelector(".so-t i"), bins = box.querySelectorAll(".so-bin");
        for(const c of r.cards){ if(!ctx.alive()) return; n++; hud.prog(n);
          const choice = await new Promise(res => { arena.innerHTML = `<div class="so-card">${c.img?`<img src="${esc(c.img)}" alt="${esc(c.t)}">`:""}${esc(c.t)}</div>`; const card = arena.firstChild; let left = TL, fin = false; const t0 = performance.now();
            const end = v => { if(fin) return; fin = true; clearInterval(tm); window.removeEventListener("keydown", kd); res({ v, ms:performance.now()-t0 }); };
            const tm = setInterval(()=>{ if(!ctx.alive()){ clearInterval(tm); return; } left -= .1; bar.style.width = Math.max(0,100*left/TL)+"%"; if(left<=0) end(-1); }, 100);
            bins.forEach(b => b.onclick = () => end(+b.dataset.b));
            const kd = e => { if(!ctx.alive()) return window.removeEventListener("keydown", kd); if(r.bins.length===2){ if(e.key==="ArrowRight") end(0); if(e.key==="ArrowLeft") end(1); } const k = "123".indexOf(e.key); if(k>=0 && k<r.bins.length) end(k); }; window.addEventListener("keydown", kd);
            card.addEventListener("pointerdown", e => { const sx = e.clientX, sy = e.clientY; card.setPointerCapture(e.pointerId); card.style.transition = "none";
              const hit = ev => { card.style.visibility = "hidden"; const t = document.elementFromPoint(ev.clientX, ev.clientY); card.style.visibility = ""; return t && t.closest && t.closest(".so-bin"); };
              card.onpointermove = ev => { card.style.transform = `translate(${ev.clientX-sx}px,${ev.clientY-sy}px) rotate(${(ev.clientX-sx)/20}deg)`; bins.forEach(b=>b.classList.remove("hov")); const b = hit(ev); if(b) b.classList.add("hov"); };
              card.onpointerup = ev => { card.onpointermove = null; card.style.transition = ""; bins.forEach(b=>b.classList.remove("hov")); const b = hit(ev); if(b) return end(+b.dataset.b);
                const dx = ev.clientX-sx; if(r.bins.length===2 && Math.abs(dx)>90) return end(dx>0?0:1); card.style.transform = ""; }; });
          });
          const ok = choice.v===c.b, fq = { q:`صنّف: «${c.t}»`, o:r.bins.map(b=>b[0]), a:c.b, w:r.bins.map(()=>""), x:c.why };
          sc.add(fq, ok, choice.ms, choice.v, TL*1000); hud.score(sc.pts);
          const card = arena.firstChild; if(card){ card.classList.add("go"); card.style.transform = `translateY(${ok?140:0}px) scale(.6)`; }
          if(ok){ S.sound.ok(); if(sc.streak>=3) A.banner(box, `سلسلة ${ar(sc.streak)} ✓`, 600); await A.sleep(350); }
          else { S.sound.bad(); await A.explain(box, fq, choice.v); }
        }
      }
      A.end(ctx, { ok:sc.ok, bad:sc.bad, total, pts:sc.pts, log:sc.log, fast:sc.mf, title: sc.ok>=total*.85 ? "مصنّف خبير!" : "انتهى التصنيف" });
    }
  };
})();
