/* السحب والإفلات – سمِّ أجزاء رسم الكتاب، وأكمل التعريفات، واربط الإجابات بأسئلتها (لمس وفأرة) */
(function(){
  const S = window.SCI, A = S.arena, esc = S.esc, ar = S.ar;
  A.css("dragdrop", `.g-dragdrop .ar-stage{background:linear-gradient(#13283b,#081018)}.dd{flex:1;padding:.8rem;overflow:auto;display:flex;flex-direction:column;gap:.7rem}
  .dd-h{text-align:center}.dd-h h3{margin:.2rem 0}.dd-fig{position:relative;max-width:min(760px,100%);margin:auto;border-radius:16px;overflow:hidden;background:#fff}.dd-fig img{display:block;width:100%;max-height:52vh;object-fit:contain}
  .dd-slot{position:absolute;transform:translate(-50%,-50%);min-width:44px;min-height:36px;padding:.25rem .5rem;border-radius:10px;border:2px dashed #ff2d55;background:rgba(255,255,255,.88);color:#0a1a2a;font:700 .85rem var(--fb);display:grid;place-items:center;text-align:center;box-shadow:0 2px 10px rgba(0,0,0,.35)}
  .dd-slot b{position:absolute;top:-10px;inset-inline-start:-10px;width:22px;height:22px;border-radius:50%;background:#ff2d55;color:#fff;font-size:.75rem;display:grid;place-items:center}
  .dd-slot.hov{background:#fff7c2;border-color:#ffd34d}.dd-slot.ok{border:2px solid #2fe08b;background:#d9ffe9}.dd-slot.no{border:2px solid #ff5a74;background:#ffe0e6}
  .dd-bank{display:flex;flex-wrap:wrap;gap:.5rem;justify-content:center;min-height:48px;padding:.5rem;border-radius:14px;border:1px dashed var(--line)}
  .dd-chip{touch-action:none;user-select:none;cursor:grab;padding:.5rem .85rem;border-radius:999px;background:linear-gradient(#ffe27a,#f0b429);color:#2a1a00;font:700 .92rem var(--fb);box-shadow:0 3px 10px rgba(0,0,0,.35)}
  .dd-chip.on{outline:3px solid #3fd8ff}.dd-chip.fly{position:fixed;z-index:9999;pointer-events:none;transform:translate(-50%,-50%) scale(1.06);opacity:.95}
  .dd-rows{display:grid;gap:.55rem;max-width:900px;width:100%;margin:auto}.dd-row{display:flex;gap:.6rem;align-items:center;padding:.55rem .8rem;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid var(--line)}
  .dd-row .dd-slot{position:static;transform:none;min-width:150px;flex:0 0 auto}.dd-row p{margin:0;flex:1;line-height:1.6}`);
  /* أداة السحب العامة: سحب بالمؤشر أو ضغط ثم ضغط */
  const dnd = (root, onDrop) => { let pick = null;
    const place = (chip, slot) => { if(slot.dataset.lock) return; const old = slot.querySelector(".dd-chip"); const bank = root.querySelector(".dd-bank"); if(old) bank.appendChild(old); slot.querySelector("span").replaceChildren(chip); chip.classList.remove("on"); pick = null; S.sound.pop(); onDrop && onDrop(); };
    root.addEventListener("click", e => { const c = e.target.closest(".dd-chip"), s = e.target.closest(".dd-slot");
      if(c && !c.closest(".dd-slot")){ root.querySelectorAll(".dd-chip").forEach(x=>x.classList.remove("on")); c.classList.add("on"); pick = c; return; }
      if(c && c.closest(".dd-slot") && !c.closest(".dd-slot").dataset.lock){ root.querySelector(".dd-bank").appendChild(c); onDrop && onDrop(); return; }
      if(s && pick) place(pick, s); });
    root.addEventListener("pointerdown", e => { const c = e.target.closest(".dd-chip"); if(!c || (c.closest(".dd-slot")||{}).dataset?.lock) return; const sx = e.clientX, sy = e.clientY; let fly = null;
      const mv = ev => { if(!fly && Math.hypot(ev.clientX-sx, ev.clientY-sy) < 8) return; if(!fly){ fly = c.cloneNode(true); fly.classList.add("fly"); document.body.appendChild(fly); c.style.opacity = ".3"; }
        fly.style.left = ev.clientX+"px"; fly.style.top = ev.clientY+"px"; root.querySelectorAll(".dd-slot").forEach(s=>s.classList.remove("hov")); const t = document.elementFromPoint(ev.clientX, ev.clientY); const s = t && t.closest && t.closest(".dd-slot"); if(s) s.classList.add("hov"); };
      const up = ev => { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); if(!fly) return; fly.remove(); c.style.opacity = ""; root.querySelectorAll(".dd-slot").forEach(s=>s.classList.remove("hov"));
        const t = document.elementFromPoint(ev.clientX, ev.clientY); const s = t && t.closest && t.closest(".dd-slot"); if(s && root.contains(s)) place(c, s); else if(t && t.closest && t.closest(".dd-bank")) { root.querySelector(".dd-bank").appendChild(c); onDrop && onDrop(); }
        const blk = e2 => { e2.stopPropagation(); }; root.addEventListener("click", blk, { capture:true, once:true }); setTimeout(()=>root.removeEventListener("click", blk, { capture:true }), 50); };
      window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); });
  };
  A.dnd = dnd;
  A.G.dragdrop = {
    how:"اسحب البطاقة الصفراء وأفلتها في مكانها الصحيح، أو اضغط البطاقة ثم اضغط المكان.\nفي رسوم الكتاب: ضع اسم كل جزء على العلامة الحمراء المرقّمة.\nاضغط «تحقّق» عندما تنتهي؛ الصحيح يثبت باللون الأخضر، والخاطئ يعود لتجرّب مرة أخرى.",
    async run(ctx){
      const D = ctx.D, st = ctx.stage, tasks = [];
      S.shuffle(D.figs.filter(f=>!f.noq)).forEach(f => { const pts = f.pts.filter(p=>!/^[\d١-٩]/.test(p[2])); if(pts.length>=2) tasks.push({ k:"fig", f, pts }); });
      const T = S.shuffle(D.terms); for(let i=0;i+2<T.length;i+=4) tasks.push({ k:"def", items:T.slice(i,i+4) });
      if(D.ce.length>=3) tasks.push({ k:"ce", items:S.shuffle(D.ce).slice(0,4) });
      if(!tasks.length) tasks.push({ k:"mcq", items:ctx.round.slice(0,4) });
      const pick = []; const figs = tasks.filter(t=>t.k==="fig"), rest = S.shuffle(tasks.filter(t=>t.k!=="fig"));
      while(pick.length < Math.max(2, Math.ceil(ctx.n/2)) && (figs.length || rest.length)){ if(figs.length && (pick.length%2===0 || !rest.length)) pick.push(figs.shift()); else if(rest.length) pick.push(rest.shift()); }
      const total = pick.reduce((a,t)=>a+(t.pts?t.pts.length:t.items.length),0);
      st.innerHTML = `<div class="dd"></div>`; const hud = A.hud(st, ctx, { total }), box = st.querySelector(".dd"); const sc = A.scorer(); let firstTry = 0, done = 0; dnd(box);
      for(let ti=0; ti<pick.length; ti++){ if(!ctx.alive()) return; const t = pick[ti];
        let items, head, html;
        if(t.k==="fig"){ items = t.pts.map(p=>({ ans:p[2], q:`اسم الجزء المشار إليه في ${t.f.sub||"الرسم"}` })); head = "سمِّ أجزاء الرسم";
          html = `<p class="mute" style="text-align:center">${esc(t.f.sub||"")}</p><div class="dd-fig"><img src="${esc(t.f.q||t.f.src)}" alt="رسم من الكتاب بلا أسماء">${t.pts.map((p,i)=>`<div class="dd-slot" data-i="${i}" style="left:${p[0]}%;top:${p[1]}%"><b>${ar(i+1)}</b><span></span></div>`).join("")}</div>`; }
        else { const it = t.items; items = it.map(x => t.k==="def" ? { ans:x.k, q:x.d } : t.k==="ce" ? { ans:x.c, q:"النتيجة: "+x.e } : { ans:x.o[x.a], q:x.q });
          head = t.k==="def" ? "أكمل كل تعريف بالمصطلح المناسب" : t.k==="ce" ? "ضع السبب أمام نتيجته" : "ضع الإجابة أمام سؤالها";
          html = `<div class="dd-rows">${items.map((x,i)=>`<div class="dd-row"><div class="dd-slot" data-i="${i}"><span></span></div><p>${esc(x.q)}</p></div>`).join("")}</div>`; }
        await new Promise(res => { const tries = items.map(()=>0);
          box.innerHTML = `<div class="dd-h"><span class="kick">المهمة ${ar(ti+1)} من ${ar(pick.length)}</span><h3>${esc(head)}</h3></div>${html}<div class="dd-bank">${S.shuffle(items.map((x,i)=>({x,i}))).map(({x,i})=>`<span class="dd-chip" data-i="${i}">${esc(x.ans)}</span>`).join("")}</div><div class="acts" style="justify-content:center"><button class="btn pri chk">تحقّق</button></div>`;
          box.querySelector(".chk").onclick = () => { let allOk = true;
            box.querySelectorAll(".dd-slot").forEach(s => { if(s.dataset.lock) return; const c = s.querySelector(".dd-chip"), i = +s.dataset.i; if(!c){ allOk = false; return; }
              const ok = A.norm(items[+c.dataset.i].ans)===A.norm(items[i].ans); tries[i]++;
              const fq = { q:items[i].q, o:[items[i].ans, items[+c.dataset.i].ans], a:0, w:["",""], x:items[i].ans };
              if(ok){ s.classList.add("ok"); s.dataset.lock = 1; c.style.cursor = "default"; done++; if(tries[i]===1){ firstTry++; sc.add(fq, true, 0, 0, 1); } else sc.bonus(40); }
              else { allOk = false; s.classList.add("no"); sc.add(fq, false, 0, 1, 1); setTimeout(()=>{ s.classList.remove("no"); box.querySelector(".dd-bank").appendChild(c); }, 700); } });
            hud.prog(done); hud.score(sc.pts);
            if(allOk){ S.sound.win(); A.banner(box, "أحسنت! اكتملت المهمة", 900); setTimeout(res, 1100); } else S.sound.bad(); };
        });
      }
      A.end(ctx, { ok:firstTry, bad:total-firstTry, total, pts:sc.pts, log:sc.log, fast:0, terms:pick.filter(t=>t.k==="def").reduce((a,t)=>a+t.items.length,0), title:"أنهيت مهام السحب والإفلات" });
    }
  };
})();
