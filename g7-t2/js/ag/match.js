/* المطابقة الكهربائية – صِل المصطلح بتعريفه، أو السبب بنتيجته، أو الكائن بمجموعته */
(function(){
  const S = window.SCI, A = S.arena, esc = S.esc, ar = S.ar;
  A.css("match", `.g-match .ar-stage{background:linear-gradient(#0f2238,#07101c)}.mt{flex:1;padding:.8rem;overflow:auto;display:flex;flex-direction:column;gap:.6rem}
  .mt-h{text-align:center}.mt-h h3{margin:.2rem 0}.mt-b{position:relative;display:grid;grid-template-columns:minmax(0,.8fr) minmax(40px,.25fr) minmax(0,1.3fr);gap:0;align-items:stretch}
  .mt-c{display:flex;flex-direction:column;gap:.55rem;justify-content:space-around}.mt-i{all:unset;cursor:pointer;padding:.65rem .8rem;border-radius:14px;background:#13314f;border:2px solid #2e5f8f;font:600 .95rem/1.5 var(--fb);position:relative;transition:transform .15s,background .2s}
  .mt-r .mt-i{background:#2a1a3f;border-color:#6a3fa0}.mt-i:hover{transform:translateY(-2px)}.mt-i.on{border-color:#ffd34d;box-shadow:0 0 0 3px rgba(255,211,77,.3)}.mt-i.done{border-color:#2fe08b;background:#0d3a2a;cursor:default}.mt-i.bad{animation:mtb .4s;border-color:#ff5a74}
  .mt-i img{display:block;width:100%;max-height:110px;object-fit:cover;border-radius:10px;margin-bottom:.3rem}
  @keyframes mtb{25%{transform:translateX(6px)}75%{transform:translateX(-6px)}}.mt-sv{position:absolute;inset:0;pointer-events:none;overflow:visible}
  .mt-sv path{fill:none;stroke-width:4;stroke-linecap:round;filter:drop-shadow(0 0 6px currentColor)}
  @media(max-width:640px){.mt-b{grid-template-columns:minmax(0,1fr) 24px minmax(0,1.25fr)}.mt-i{font-size:.85rem;padding:.5rem}}`);
  const COLS = ["#ffd34d","#2fe08b","#3fd8ff","#ff7ad9","#ff8a1f","#b48cff"];
  A.G.match = {
    how:"اضغط على بطاقة من العمود الأول ثم على ما يطابقها في العمود الثاني، فيتصل بينهما سلك مضيء.\nالتوصيل الخاطئ لا يُحسب ويُسجَّل خطأً، فحاول مرة أخرى.\nفي كل جولة نوع مختلف من المطابقة.",
    async run(ctx){
      const D = ctx.D, st = ctx.stage, per = 5;
      const rounds = [];
      const T = S.shuffle(D.terms); for(let i=0;i+2<T.length && rounds.length<2;i+=per) rounds.push({ t:"صِل المصطلح بتعريفه", a:"المصطلح", b:"التعريف", p:T.slice(i,i+per).map(t=>({ l:t.k, r:t.d, lid:t.lid })) });
      if(D.ce.length>=3) rounds.push({ t:"صِل السبب بنتيجته", a:"السبب", b:"النتيجة", p:S.shuffle(D.ce).slice(0,per).map(c=>({ l:c.c, r:c.e, lid:c.lid })) });
      if(D.pics.length>=3){ const seen = new Set(); const pp = S.shuffle(D.pics).filter(p=>!seen.has(p.g) && seen.add(p.g)).slice(0,per); if(pp.length>=3) rounds.push({ t:"صِل الكائن الحي بمجموعته", a:"الكائن", b:"المجموعة", p:pp.map(p=>({ l:p.n, img:p.src, r:p.g, lid:p.lid })) }); }
      if(!rounds.length){ const qs = ctx.round.slice(0,per); rounds.push({ t:"صِل السؤال بإجابته", a:"السؤال", b:"الإجابة", p:qs.map(q=>({ l:q.q, r:q.o[q.a] })) }); }
      const R = rounds.slice(0, Math.max(1, Math.ceil(ctx.n/2))), total = R.reduce((a,r)=>a+r.p.length,0);
      st.innerHTML = `<div class="mt"></div>`; const hud = A.hud(st, ctx, { total }), box = st.querySelector(".mt");
      const sc = A.scorer(); let done = 0;
      for(let ri=0; ri<R.length; ri++){ if(!ctx.alive()) return; const r = R[ri], L = S.shuffle(r.p.map((p,i)=>({ ...p, i }))), Rt = S.shuffle(r.p.map((p,i)=>({ ...p, i })));
        await new Promise(res => {
          box.innerHTML = `<div class="mt-h"><span class="kick">الجولة ${ar(ri+1)} من ${ar(R.length)}</span><h3>${esc(r.t)}</h3></div><div class="mt-b"><div class="mt-c mt-l">${L.map(p=>`<button class="mt-i" data-i="${p.i}">${p.img?`<img src="${esc(p.img)}" alt="${esc(p.l)}" loading="lazy">`:""}${esc(p.l)}</button>`).join("")}</div><span></span><div class="mt-c mt-r">${Rt.map(p=>`<button class="mt-i" data-i="${p.i}">${esc(p.r)}</button>`).join("")}</div><svg class="mt-sv"></svg></div>`;
          const b = box.querySelector(".mt-b"), sv = b.querySelector(".mt-sv"); let sel = null; const links = []; const t0 = performance.now();
          const pos = el => { const a = el.getBoundingClientRect(), o = b.getBoundingClientRect(); return { x1:a.left-o.left, x2:a.right-o.left, y:a.top-o.top+a.height/2 }; };
          const redraw = () => { sv.innerHTML = links.map(([i,c]) => { const l = pos(b.querySelector(`.mt-l [data-i="${i}"]`)), rr = pos(b.querySelector(`.mt-r [data-i="${i}"]`)); const xa = l.x1 < rr.x1 ? l.x2 : l.x1, xb = l.x1 < rr.x1 ? rr.x1 : rr.x2, mx = (xa+xb)/2; return `<path d="M${xa} ${l.y} C${mx} ${l.y} ${mx} ${rr.y} ${xb} ${rr.y}" stroke="${c}" style="color:${c}"/>`; }).join(""); };
          let ro; try{ ro = new ResizeObserver(redraw); ro.observe(b); }catch(e){}
          b.querySelectorAll(".mt-l .mt-i").forEach(el => el.onclick = () => { if(el.classList.contains("done")) return; b.querySelectorAll(".mt-l .mt-i").forEach(x=>x.classList.remove("on")); el.classList.add("on"); sel = +el.dataset.i; S.sound.pop(); });
          b.querySelectorAll(".mt-r .mt-i").forEach(el => el.onclick = () => { if(el.classList.contains("done")) return; if(sel==null){ S.toast("اختر أولًا من العمود الأول"); return; }
            const k = +el.dataset.i, p = r.p[sel], fake = { q:`${r.b} المناسب لـ «${p.l}»`, o:[p.r, r.p[k].r], a:0, w:["",""], x:`${p.l} ← ${p.r}` };
            if(k===sel){ const lEl = b.querySelector(`.mt-l [data-i="${sel}"]`); lEl.classList.add("done"); lEl.classList.remove("on"); el.classList.add("done"); links.push([sel, COLS[links.length%COLS.length]]); redraw(); sc.add(fake, true, performance.now()-t0, 0, 60000); S.sound.ok(); done++; hud.prog(done); hud.score(sc.pts); sel = null;
              if(links.length===r.p.length){ ro && ro.disconnect(); A.banner(box, "اكتملت الدارة ⚡", 900); setTimeout(res, 1100); } }
            else { el.classList.add("bad"); setTimeout(()=>el.classList.remove("bad"), 450); sc.add(fake, false, 0, 1); S.sound.bad(); hud.score(sc.pts); }
          });
        });
      }
      A.end(ctx, { ok:done, bad:sc.bad, total:done+sc.bad, pts:sc.pts, log:sc.log, fast:0, terms:R.filter(r=>r.a==="المصطلح").reduce((a,r)=>a+r.p.length,0), title: sc.bad===0 ? "توصيل مثالي بلا أخطاء!" : "اكتملت المطابقة" });
    }
  };
})();
