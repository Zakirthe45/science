/* سيد الترتيب – رتّب مراحل دورات الحياة من رسوم الكتاب، وأجزاء التعريفات العلمية */
(function(){
  const S = window.SCI, A = S.arena, esc = S.esc, ar = S.ar;
  const CYC = {
    "L06/fig8": { h:"رتّب مراحل إصابة الإنسان بالدودة الشريطية", s:["الدودة في أمعاء الإنسان","خروج القطع الناضجة المليئة بالبيض","البيض على الأعشاب","تأكل الأبقار الأعشاب","اليرقات في عضلات البقرة","يأكل الإنسان لحمًا غير مطهوّ جيدًا"] },
    "L08/fig16": [{ h:"رتّب مراحل التحول الكامل في النحلة", s:["بيضة","يرقة","عذراء","نحلة مكتملة النمو"] }, { h:"رتّب مراحل التحول الناقص في الجندب", s:["بيض الجندب","حورية","جندب مكتمل النمو"] }],
    "L10/cycle": { h:"رتّب مراحل تحول الضفدع", s:["البيض","أبو ذنيبة","ظهور الأرجل","الضفدع البالغ"] }
  };
  A.css("sequence", `.g-sequence .ar-stage{background:linear-gradient(#0e2a2a,#061414)}.sq{flex:1;padding:.8rem;overflow:auto;display:flex;flex-direction:column;gap:.7rem;align-items:center}
  .sq-h{text-align:center}.sq-h h3{margin:.2rem 0}.sq-l{list-style:none;margin:0;padding:0;display:grid;gap:.5rem;width:min(640px,100%)}
  .sq-i{touch-action:none;user-select:none;display:flex;gap:.7rem;align-items:center;padding:.65rem .9rem;border-radius:14px;background:#0e3b3b;border:2px solid #1f7a6e;cursor:grab;font:600 1rem/1.5 var(--fb);transition:transform .15s}
  .sq-i b{flex:0 0 32px;height:32px;border-radius:50%;display:grid;place-items:center;background:#2ee6b0;color:#032;font-family:var(--fh)}.sq-i.on{border-color:#ffd34d;box-shadow:0 0 0 3px rgba(255,211,77,.3)}
  .sq-i.drag{opacity:.4}.sq-i.ok{border-color:#2fe08b;background:#0d3a2a}.sq-i.no{border-color:#ff5a74;background:#3a0d1a}.sq-i .gr{margin-inline-start:auto;opacity:.5}
  .sq-fig{max-width:min(620px,100%);border-radius:14px;overflow:hidden;background:#fff}.sq-fig img{display:block;width:100%;max-height:34vh;object-fit:contain}`);
  A.G.sequence = {
    how:"رتّب البطاقات من الأولى (أعلى) إلى الأخيرة (أسفل).\nاسحب البطاقة إلى مكانها، أو اضغط بطاقتين متتاليتين لتبديل مكانيهما.\nاضغط «تحقّق»: البطاقات في مكانها الصحيح تتلوّن بالأخضر. المحاولة الأولى الصحيحة تعطيك نقاطًا كاملة.",
    async run(ctx){
      const D = ctx.D, st = ctx.stage, tasks = [];
      D.figs.forEach(f => { const k = f.src.replace(/^img\/arena\//,"").replace(/\.webp$/,""); const c = CYC[k]; if(!c) return; [].concat(c).forEach(x => tasks.push(Object.assign({ img:f.src, fig:f.sub }, x))); });
      S.shuffle(D.terms.filter(t=>t.d.split(/\s+/).length>=7)).forEach(t => { const w = t.d.replace(/[.،]$/,"").split(/\s+/), n = Math.min(5, Math.max(3, Math.round(w.length/3))), sz = Math.ceil(w.length/n), parts = []; for(let i=0;i<w.length;i+=sz) parts.push(w.slice(i,i+sz).join(" ")); if(parts.length>=3) tasks.push({ h:`رتّب أجزاء تعريف «${t.k}»`, s:parts, term:t }); });
      if(!tasks.length) ctx.round.filter(q=>(q.x||"").split(/\s+/).length>=8).slice(0,4).forEach(q => { const w = q.x.split(/\s+/), sz = Math.ceil(w.length/4), parts = []; for(let i=0;i<w.length;i+=sz) parts.push(w.slice(i,i+sz).join(" ")); tasks.push({ h:"رتّب أجزاء الشرح العلمي", s:parts }); });
      if(!tasks.length) throw new Error("لا يوجد محتوى ترتيب لهذا النطاق");
      const cyc = tasks.filter(t=>t.img), defs = tasks.filter(t=>!t.img), pick = [];
      while(pick.length < Math.min(ctx.n, tasks.length)){ if(cyc.length && (pick.length%2===0 || !defs.length)) pick.push(cyc.shift()); else pick.push(defs.shift()); }
      st.innerHTML = `<div class="sq"></div>`; const hud = A.hud(st, ctx, { total:pick.length }), box = st.querySelector(".sq"); const sc = A.scorer(); let terms = 0;
      for(let ti=0; ti<pick.length; ti++){ if(!ctx.alive()) return; const t = pick[ti]; hud.prog(ti+1); let order = S.shuffle(t.s.map((_,i)=>i)); if(order.every((v,i)=>v===i)) order.reverse(); let tries = 0; const t0 = performance.now();
        await new Promise(res => {
          const draw = () => { box.innerHTML = `<div class="sq-h"><span class="kick">${ar(ti+1)} من ${ar(pick.length)}</span><h3>${esc(t.h)}</h3>${t.fig?`<p class="mute">${esc(t.fig)}</p>`:""}</div><ol class="sq-l">${order.map((k,i)=>`<li class="sq-i" data-k="${k}"><b>${ar(i+1)}</b><span>${esc(t.s[k])}</span><span class="gr">⋮⋮</span></li>`).join("")}</ol><div class="acts"><button class="btn pri chk">تحقّق</button></div>`;
            const L = box.querySelector(".sq-l"); let sel = null;
            L.querySelectorAll(".sq-i").forEach(li => {
              li.addEventListener("click", () => { if(sel===null){ sel = li; li.classList.add("on"); return; } if(sel===li){ li.classList.remove("on"); sel = null; return; } const a = order.indexOf(+sel.dataset.k), b = order.indexOf(+li.dataset.k); [order[a], order[b]] = [order[b], order[a]]; S.sound.pop(); draw(); });
              li.addEventListener("pointerdown", e => { const sy = e.clientY; let moved = false;
                const mv = ev => { if(!moved && Math.abs(ev.clientY-sy)<10) return; moved = true; li.classList.add("drag"); const over = document.elementFromPoint(ev.clientX, ev.clientY); const o = over && over.closest && over.closest(".sq-i"); if(o && o!==li){ const a = order.indexOf(+li.dataset.k), b = order.indexOf(+o.dataset.k); order.splice(a,1); order.splice(b,0,+li.dataset.k); const r = o.getBoundingClientRect(); if(ev.clientY > r.top + r.height/2) o.after(li); else o.before(li); L.querySelectorAll(".sq-i b").forEach((x,i)=>x.textContent = ar(i+1)); } };
                const up = () => { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); if(moved){ li.classList.remove("drag"); sel = null; const blk = ev => ev.stopPropagation(); li.addEventListener("click", blk, { capture:true, once:true }); setTimeout(()=>li.removeEventListener("click", blk, { capture:true }), 40); S.sound.pop(); } };
                window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); });
            });
            box.querySelector(".chk").onclick = async () => { tries++; let good = 0; L.querySelectorAll(".sq-i").forEach((li,i) => { const ok = +li.dataset.k===i; li.classList.add(ok?"ok":"no"); if(ok) good++; });
              const fq = { q:t.h, o:[t.s.join(" ← ")], a:0, w:[""], x:"الترتيب الصحيح: "+t.s.join(" ← ") };
              if(good===t.s.length){ S.sound.win(); if(tries===1) sc.add(fq, true, performance.now()-t0, 0, 90000); else sc.bonus(Math.max(20, 100-tries*20)), sc.ok++; if(t.term) terms++; hud.score(sc.pts);
                if(t.img){ const f = document.createElement("div"); f.className = "sq-fig"; f.innerHTML = `<img src="${esc(t.img)}" alt="الرسم في الكتاب">`; box.appendChild(f); }
                const nx = document.createElement("button"); nx.className = "btn pri"; nx.textContent = ti+1<pick.length ? "التالي" : "النتيجة"; box.querySelector(".acts").replaceChildren(nx); nx.onclick = res; }
              else { S.sound.bad(); if(tries===1) sc.add(fq, false, 0, -1, 1); A.banner(box, `${ar(good)} من ${ar(t.s.length)} في مكانها الصحيح`, 1000); setTimeout(()=>{ L.querySelectorAll(".sq-i").forEach(li=>li.classList.remove("ok","no")); }, 1200); }
            };
          };
          draw();
        });
      }
      A.end(ctx, { ok:sc.ok, bad:pick.length-sc.ok, total:pick.length, pts:sc.pts, log:sc.log, fast:0, terms, title:"أنهيت تحديات الترتيب" });
    }
  };
})();
