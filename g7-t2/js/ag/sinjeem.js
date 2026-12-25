/* سين جيم – لوحة فئات ونقاط: سرقة، مضاعفة، ذهبي، مفاجأة، جولة سرعة، جولة نهائية */
(function(){
  const S = window.SCI, A = S.arena, esc = S.esc, ar = S.ar;
  const CATS = [["concept","المفاهيم العلمية"],["why","علّل علميًا"],["whatif","ماذا يحدث لو؟"],["pic","الصور والرسومات"],["hard","التحدي الصعب"],["tf","صح أم خطأ"],["complete","أكمل الفراغ"],["mis","صحّح المفهوم الخاطئ"]];
  A.css("sinjeem", `.g-sinjeem .ar-stage{background:radial-gradient(ellipse at top,#10275e,#050b1f 70%)}
  .sj{flex:1;display:flex;flex-direction:column;gap:.6rem;padding:.7rem;min-height:0;overflow:auto}.sj-tb{display:flex;gap:.4rem;flex-wrap:wrap;justify-content:center}
  .sj-b{display:grid;gap:6px;flex:1}.sj-h{display:grid;place-items:center;text-align:center;padding:.5rem .3rem;border-radius:12px;font:800 clamp(.75rem,1.6vw,1rem)/1.3 var(--fh);color:#04122a;background:var(--k)}
  .sj-c{all:unset;cursor:pointer;display:grid;place-items:center;border-radius:12px;min-height:56px;background:linear-gradient(#183a86,#0d2257);border:1px solid #2f58b8;font:900 clamp(1.1rem,3vw,1.9rem) var(--fh);color:#ffd34d;text-shadow:0 2px 6px #000;transition:transform .15s}
  .sj-c:hover:not(.used){transform:scale(1.04)}.sj-c.used{background:var(--t,#1a2340);color:rgba(255,255,255,.75);font-size:.85rem;cursor:default}
  .sj-set{max-width:820px;margin:auto;padding:1.2rem;display:grid;gap:.8rem}.sj-set .ar-row label{display:flex;gap:.3rem;align-items:center}.sj-vals input{width:72px}
  .sj-qv{max-width:900px;width:100%;margin:auto;padding:1rem 1.2rem;display:grid;gap:.7rem}.sj-qh{display:flex;gap:.6rem;align-items:center;flex-wrap:wrap}.sj-qh .tag{font-size:.9rem}
  .sj-qq{font:800 clamp(1.15rem,2.8vw,1.8rem)/1.6 var(--fb);text-align:center}.sj-ans{padding:.7rem 1rem;border-radius:14px;background:rgba(47,224,139,.12);border:1px solid rgba(47,224,139,.5);font-size:1.15rem;text-align:center}
  .sj-judge{display:flex;gap:.5rem;flex-wrap:wrap;justify-content:center}.sj-judge .tm{min-width:4ch;text-align:center;font:900 1.6rem var(--fh);color:var(--gold)}
  .sj-sp{display:flex;gap:.4rem;flex-wrap:wrap;justify-content:center}.sj-sp button{--c:#888;border-color:var(--c)}.sj-sp button.on{background:var(--c);color:#111}
  .sj-fin{display:grid;gap:.5rem}.sj-fin label{display:flex;gap:.5rem;align-items:center;justify-content:space-between;padding:.4rem .7rem;border-radius:12px;border:1px solid var(--line)}`);
  A.G.sinjeem = {
    how:"اختر فئة وقيمة من اللوحة، فيظهر السؤال للفرقة صاحبة الدور.\nيمكن للمعلم إظهار الخيارات أو إبقاء السؤال مفتوحًا ثم إظهار الإجابة النموذجية والحكم بزر (صحيح/خطأ).\nعند الخطأ يمكن لفرقة أخرى أن تسرق السؤال. في اللوحة خلايا خاصة: مضاعفة النقاط، السؤال الذهبي، والمفاجأة.\nأزرار المعلم: تحدي السرعة، الجولة النهائية (رهان)، وتعديل النقاط يدويًا بأزرار + و −.\nفي اللعب الفردي تجيب بنفسك على أسئلة الاختيار، وفي الأسئلة المفتوحة تقيّم إجابتك بأمانة بعد رؤية الإجابة النموذجية.",
    teamOpts:{ def:4, time:30 },
    async run(ctx){
      const st = ctx.stage, team = ctx.mode==="teams", TM = team ? ctx.TM : { T:[{ n:ctx.player?ctx.player.name:"أنت", c:"#ffd34d", s:0, ok:0 }], cur:0, time:30, steal:false };
      const P = A.pools(ctx.D), avail = CATS.filter(([k])=>(P[k]||[]).length>=1);
      if(avail.length<2) throw new Error("محتوى هذا النطاق لا يكفي للوحة سين جيم");
      /* إعداد اللوحة */
      const cfg = await new Promise(res => { const def = ["concept","why","whatif","pic","hard"].filter(k=>avail.some(a=>a[0]===k)); while(def.length<5 && def.length<avail.length){ const n = avail.find(a=>!def.includes(a[0])); def.push(n[0]); }
        st.innerHTML = `<div class="sj-set glass"><h3>إعداد لوحة سين جيم</h3><p class="mute">اختر الفئات (٣ إلى ٦) وقيم الأسئلة. يمكن تعديل القيم بحرية.</p>
        <div class="ar-row">${avail.map(([k,n])=>`<label class="chip"><input type="checkbox" class="ck" value="${k}" ${def.includes(k)?"checked":""}> ${esc(n)} <small class="mute">(${ar(P[k].length)})</small></label>`).join("")}</div>
        <div class="ar-row sj-vals"><span>القيم</span>${[100,200,300,400,500].map(v=>`<input type="number" class="field vv" min="10" max="5000" step="10" value="${v}">`).join("")}</div>
        <div class="ar-row"><label class="ck"><input type="checkbox" class="o-dbl" checked> خلية مضاعفة النقاط</label><label class="ck"><input type="checkbox" class="o-gld" checked> سؤال ذهبي (+٢٠٠)</label><label class="ck"><input type="checkbox" class="o-sur" checked> خلية مفاجأة</label>${team?`<label class="ck"><input type="checkbox" class="o-opt"> إظهار الخيارات تلقائيًا</label>`:""}</div>
        <div class="acts"><button class="btn pri go">اعرض اللوحة</button></div></div>`;
        st.querySelector(".go").onclick = () => { const cats = Array.from(st.querySelectorAll(".ck:checked")).map(c=>c.value).slice(0,6); if(cats.length<2){ S.toast("اختر فئتين على الأقل"); return; }
          const vals = Array.from(st.querySelectorAll(".vv")).map(i=>Math.max(10,Math.round(+i.value||100))); res({ cats, vals, dbl:st.querySelector(".o-dbl").checked, gld:st.querySelector(".o-gld").checked, sur:st.querySelector(".o-sur").checked, opt:team ? st.querySelector(".o-opt").checked : true }); }; });
      /* بناء الخلايا: الأصعب للقيم الأعلى */
      const cells = []; cfg.cats.forEach((k,ci) => { const pool = P[k].slice().sort((a,b)=>(a.lv||1)-(b.lv||1)); cfg.vals.forEach((v,ri) => { const q = pool.length ? pool.splice(Math.min(pool.length-1, Math.floor(ri*pool.length/(cfg.vals.length-ri||1))),1)[0] : null; cells.push({ ci, ri, v, q, used:false, fx:"" }); }); });
      const live = cells.filter(c=>c.q); const sp = S.shuffle(live.filter(c=>c.ri>=1));
      if(cfg.dbl && sp[0]) sp[0].fx = "dbl"; if(cfg.gld && sp[1]) sp[1].fx = "gld"; if(cfg.sur && sp[2]) sp[2].fx = "sur";
      const sc = A.scorer(); let busy = false;
      st.innerHTML = `<div class="sj"><div class="sj-tb"></div><div class="sj-b" style="grid-template-columns:repeat(${cfg.cats.length},1fr)"></div><div class="sj-tools acts" style="justify-content:center">${team?`<button class="btn sm spd">⚡ تحدي السرعة</button>`:""}<button class="btn sm fin">🏁 الجولة النهائية</button><button class="btn sm ghost end">إنهاء وعرض النتيجة</button></div></div>`;
      const hud = A.hud(st, ctx, { total: live.length }), tbEl = st.querySelector(".sj-tb"), board = st.querySelector(".sj-b");
      if(team) A.teamBoard(tbEl, TM); else TM.draw = () => { tbEl.innerHTML = `<div class="ar-tb"><div class="tbi cur" style="--c:#ffd34d"><b>${esc(TM.T[0].n)}</b><span class="ts">${ar(TM.T[0].s)}</span></div></div>`; }, TM.draw();
      const sync = () => { TM.draw(); hud.score(TM.T.reduce((a,t)=>Math.max(a,t.s),0)); hud.prog(cells.filter(c=>c.used).length); };
      const draw = () => { board.innerHTML = cfg.cats.map((k,ci)=>`<div class="sj-h" style="--k:${A.TEAMC[ci%8]}">${esc(CATS.find(c=>c[0]===k)[1])}</div>`).join("") +
        cfg.vals.map((_,ri)=>cfg.cats.map((_,ci)=>{ const c = cells.find(z=>z.ci===ci&&z.ri===ri); return !c.q ? `<span></span>` : c.used ? `<span class="sj-c used" style="--t:${c.by!=null?TM.T[c.by].c+"55":"#1a2340"}">${c.by!=null?esc(TM.T[c.by].n):"—"}</span>` : `<button class="sj-c" data-c="${cells.indexOf(c)}">${ar(c.v)}</button>`; }).join("")).join("");
        board.querySelectorAll("[data-c]").forEach(b => b.onclick = () => open(cells[+b.dataset.c])); };
      const nextTurn = () => { if(team){ TM.cur = (TM.cur+1)%TM.T.length; } sync(); };
      const timer = (el, secs, onEnd) => { if(!secs) return () => {}; let l = secs; el.textContent = ar(l); const h = setInterval(()=>{ if(!ctx.alive()) return clearInterval(h); l--; el.textContent = ar(Math.max(0,l)); if(l<=3&&l>0) S.sound.tick(); if(l<=0){ clearInterval(h); S.sound.bad(); onEnd&&onEnd(); } }, 1000); return () => clearInterval(h); };
      /* عرض سؤال وخطوات الحكم */
      const play = (q, o) => new Promise(res => {
        const ov = document.createElement("div"); ov.className = "ar-ov"; st.appendChild(ov);
        let who = TM.cur, stealing = false, showOpts = cfg.opt, stopT = () => {};
        const render = () => { stopT();
          ov.innerHTML = `<div class="ar-ovb sj-qv"><div class="sj-qh"><span class="tag" style="background:${TM.T[who].c};color:#111">${esc(TM.T[who].n)}${stealing?" (سرقة)":""}</span><span class="tag">${esc(o.cat)}</span><span class="tag">${ar(o.v)} نقطة</span>${o.badge?`<span class="tag warm">${esc(o.badge)}</span>`:""}</div>
          ${q.img?A.figHTML(q):""}<p class="sj-qq">${esc(q.q)}</p>
          ${showOpts && q.o ? `<div class="aq-o">${q.o.map((t,i)=>`<button class="aq-b" data-i="${i}"><span>${A.LET[i]}</span><b>${esc(t)}</b></button>`).join("")}</div>` : ""}
          <div class="sj-answ"></div>
          <div class="sj-judge"><span class="tm"></span>${!showOpts && q.o?`<button class="btn sm so">إظهار الخيارات</button>`:""}<button class="btn sm sa">إظهار الإجابة</button>${team||!q.o?`<button class="btn sm pri yes">✓ ${team?"إجابة صحيحة":"أجبت إجابة صحيحة"}</button><button class="btn sm warm no">✗ ${team?"إجابة خاطئة":"أخطأت"}</button>`:""}</div></div>`;
          const tm = ov.querySelector(".tm"); stopT = timer(tm, TM.time||0, () => judge(false, -1));
          ov.querySelector(".so")?.addEventListener("click", () => { showOpts = true; render(); });
          ov.querySelector(".sa").onclick = () => { stopT(); ov.querySelector(".sj-answ").innerHTML = `<div class="sj-ans">الإجابة: <b>${esc(q.ans || (q.o?q.o[q.a]:""))}</b>${q.x?`<br><small>${esc(q.x)}</small>`:""}</div>`; };
          ov.querySelector(".yes")?.addEventListener("click", () => judge(true, q.a));
          ov.querySelector(".no")?.addEventListener("click", () => judge(false, -1));
          ov.querySelectorAll(".aq-b").forEach(b => b.onclick = () => judge(+b.dataset.i===q.a, +b.dataset.i));
        };
        const judge = (ok, i) => { stopT(); ov.querySelectorAll(".aq-b").forEach(b=>{ b.disabled = true; const k = +b.dataset.i; if(k===q.a) b.classList.add("ok"); else if(k===i) b.classList.add("no"); });
          const pts = o.v * (o.mult||1) + (ok&&o.gold?200:0);
          if(ok){ TM.T[who].s += pts; TM.T[who].ok++; S.sound.ok(); A.banner(ov, `+${ar(pts)} لـ ${esc(TM.T[who].n)}`, 900); }
          else { S.sound.bad(); if(o.penal) TM.T[who].s -= o.v; }
          if(!team) sc.add(q, ok, 0, i, 1);
          sync();
          const after = ov.querySelector(".sj-judge"); after.innerHTML = "";
          if(!ok && team && TM.steal && !stealing){ after.innerHTML = `<span>سرقة؟ اختر الفرقة:</span>${TM.T.map((t,k)=>k===who?"":`<button class="btn sm" data-s="${k}" style="border-color:${t.c}">${esc(t.n)}</button>`).join("")}<button class="btn sm ghost ns">بلا سرقة</button>`;
            after.querySelectorAll("[data-s]").forEach(b => b.onclick = () => { who = +b.dataset.s; stealing = true; render(); });
            after.querySelector(".ns").onclick = () => done(ok, null); return; }
          done(ok, ok?who:null); };
        const done = (ok, by) => { const f = ov.querySelector(".sj-judge"); if(!ov.querySelector(".sj-ans")) ov.querySelector(".sj-answ").innerHTML = `<div class="sj-ans">الإجابة: <b>${esc(q.ans || (q.o?q.o[q.a]:""))}</b>${q.x?`<br><small>${esc(q.x)}</small>`:""}</div>`;
          f.innerHTML = `<button class="btn pri bk">العودة إلى اللوحة</button>`; f.querySelector(".bk").onclick = () => { ov.remove(); res({ ok, by }); }; f.querySelector(".bk").focus(); };
        render();
      });
      const open = async c => { if(busy || c.used) return; busy = true; const cat = CATS.find(k=>k[0]===cfg.cats[c.ci])[1]; const o = { v:c.v, cat };
        if(c.fx==="dbl"){ o.mult = 2; o.badge = "نقاط مضاعفة ×٢"; S.sound.win(); A.banner(st, "خلية مضاعفة! النقاط ×٢", 1200); await A.sleep(1100); }
        if(c.fx==="gld"){ o.gold = true; o.badge = "السؤال الذهبي +٢٠٠"; S.sound.win(); A.banner(st, "🌟 السؤال الذهبي", 1200); await A.sleep(1100); }
        if(c.fx==="sur"){ const r = A.pickOne(team ? ["gift","swap","extra"] : ["gift","extra"]);
          if(r==="gift"){ TM.T[TM.cur].s += 150; A.banner(st, `🎁 مفاجأة: هدية ١٥٠ نقطة لـ ${esc(TM.T[TM.cur].n)}`, 1600); }
          if(r==="extra"){ o.mult = 1.5; o.badge = "مفاجأة: النقاط ×١٫٥"; A.banner(st, "🎁 مفاجأة: هذا السؤال بنقاط ونصف", 1600); }
          if(r==="swap"){ const k = (TM.cur+1+Math.floor(Math.random()*(TM.T.length-1)))%TM.T.length; A.banner(st, `🎁 مفاجأة: السؤال ينتقل إلى ${esc(TM.T[k].n)}`, 1600); TM.cur = k; }
          S.sound.pop(); sync(); await A.sleep(1500); }
        const r = await play(c.q, o); c.used = true; c.by = r.by; draw(); nextTurn(); busy = false;
        if(cells.every(z=>!z.q||z.used)) finalRound(); };
      /* تحدي السرعة: أول فرقة تضغط الجرس */
      const speed = async () => { if(busy) return; busy = true; const qs = S.shuffle(P.easy.concat(P.concept)).slice(0,5);
        for(let k=0;k<qs.length;k++){ const q = qs[k]; const r = await new Promise(res => { const ov = document.createElement("div"); ov.className = "ar-ov"; st.appendChild(ov); let by = -1;
          ov.innerHTML = `<div class="ar-ovb sj-qv"><div class="sj-qh"><span class="tag warm">⚡ تحدي السرعة ${ar(k+1)}/${ar(qs.length)}</span><span class="tag">١٠٠ نقطة</span></div>${q.img?A.figHTML(q):""}<p class="sj-qq">${esc(q.q)}</p><p class="mute" style="text-align:center">من رفع يده أولًا؟</p><div class="sj-sp">${TM.T.map((t,i)=>`<button class="btn sm" data-t="${i}" style="--c:${t.c}">${esc(t.n)}</button>`).join("")}</div><div class="aq-o">${q.o.map((t,i)=>`<button class="aq-b" data-i="${i}" disabled><span>${A.LET[i]}</span><b>${esc(t)}</b></button>`).join("")}</div><div class="acts" style="justify-content:center"><button class="btn sm ghost sjskip">تخطٍّ</button></div></div>`;
          ov.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { by = +b.dataset.t; ov.querySelectorAll("[data-t]").forEach(x=>x.classList.toggle("on", x===b)); ov.querySelectorAll(".aq-b").forEach(x=>x.disabled = false); S.sound.pop(); });
          ov.querySelectorAll(".aq-b").forEach(b => b.onclick = async () => { const i = +b.dataset.i, ok = i===q.a; ov.querySelectorAll(".aq-b").forEach(x=>{ x.disabled = true; if(+x.dataset.i===q.a) x.classList.add("ok"); else if(+x.dataset.i===i) x.classList.add("no"); });
            if(ok){ TM.T[by].s += 100; S.sound.ok(); } else S.sound.bad(); sync(); await A.sleep(1300); ov.remove(); res(); });
          ov.querySelector(".sjskip").onclick = () => { ov.remove(); res(); }; }); if(!ctx.alive()) return; }
        busy = false; };
      /* الجولة النهائية: رهان على سؤال صعب */
      const finalRound = async () => { if(busy) return; busy = true; const q = (P.hard[0] || S.shuffle(P.easy)[0]); if(!q){ return finish(); }
        const bets = await new Promise(res => { const ov = document.createElement("div"); ov.className = "ar-ov"; st.appendChild(ov);
          ov.innerHTML = `<div class="ar-ovb sj-qv"><h3>🏁 الجولة النهائية</h3><p>${team?"تراهن كل فرقة على جزء من نقاطها (حتى رصيدها كاملًا، أو ٢٠٠ إن كان رصيدها أقل)، ثم يظهر سؤال صعب واحد.":"راهن على جزء من نقاطك، ثم يظهر سؤال صعب واحد."}</p><div class="sj-fin">${TM.T.map((t,i)=>`<label style="border-color:${t.c}"><b>${esc(t.n)}</b><span>${ar(t.s)} نقطة</span><input type="number" class="field bt" min="0" max="${Math.max(200,t.s)}" value="${Math.min(Math.max(200,t.s), Math.max(100, Math.round(t.s/2/50)*50))}" style="width:100px"></label>`).join("")}</div><div class="acts"><button class="btn pri go">اعرض السؤال</button><button class="btn ghost cx">إلغاء</button></div></div>`;
          ov.querySelector(".go").onclick = () => { const b = Array.from(ov.querySelectorAll(".bt")).map((x,i)=>Math.max(0,Math.min(Math.max(200,TM.T[i].s), Math.round(+x.value||0)))); ov.remove(); res(b); };
          ov.querySelector(".cx").onclick = () => { ov.remove(); res(null); }; });
        if(!bets){ busy = false; return; }
        await new Promise(res => { const ov = document.createElement("div"); ov.className = "ar-ov"; st.appendChild(ov); const mark = TM.T.map(()=>null);
          ov.innerHTML = `<div class="ar-ovb sj-qv"><div class="sj-qh"><span class="tag warm">الجولة النهائية</span><span class="tag tmr"></span></div>${q.img?A.figHTML(q):""}<p class="sj-qq">${esc(q.q)}</p><div class="aq-o">${q.o.map((t,i)=>`<div class="aq-b" data-i="${i}"><span>${A.LET[i]}</span><b>${esc(t)}</b></div>`).join("")}</div><p class="mute" style="text-align:center">${team?"تكتب كل فرقة حرف إجابتها على ورقة، ثم يكشف المعلم الإجابة ويحدد الفرق المصيبة.":"اختر إجابتك."}</p><div class="sj-fin">${TM.T.map((t,i)=>`<label><b>${esc(t.n)}</b><span>الرهان ${ar(bets[i])}</span><span><button class="btn sm" data-m="${i}" data-v="1">✓</button> <button class="btn sm" data-m="${i}" data-v="0">✗</button></span></label>`).join("")}</div><div class="acts"><button class="btn pri rv">اكشف الإجابة واحسب النقاط</button></div></div>`;
          if(!team){ ov.querySelectorAll(".aq-b").forEach(b => { b.style.cursor = "pointer"; b.onclick = () => { mark[0] = +b.dataset.i===q.a ? 1 : 0; ov.querySelectorAll(".aq-b").forEach(x=>x.classList.toggle("sel", x===b)); }; }); ov.querySelector(".sj-fin").hidden = true; }
          const stopT = timer(ov.querySelector(".tmr"), 30, null);
          ov.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { mark[+b.dataset.m] = +b.dataset.v; b.parentElement.querySelectorAll("button").forEach(x=>x.classList.toggle("pri", x===b)); });
          ov.querySelector(".rv").onclick = async () => { stopT && stopT(); ov.querySelectorAll(".aq-b").forEach(x=>{ if(+x.dataset.i===q.a) x.classList.add("ok"); });
            TM.T.forEach((t,i)=>{ if(mark[i]===1){ t.s += bets[i]; t.ok++; } else if(mark[i]===0) t.s -= bets[i]; }); if(!team) sc.add(q, mark[0]===1, 0, -1, 1);
            sync(); S.sound.win(); ov.querySelector(".rv").remove(); const sh = document.createElement("div"); sh.className = "sj-ans"; sh.innerHTML = `الإجابة: <b>${esc(q.o[q.a])}</b>${q.x?`<br><small>${esc(q.x)}</small>`:""}<div class="acts" style="justify-content:center"><button class="btn pri ok2">النتيجة النهائية</button></div>`; ov.querySelector(".ar-ovb").appendChild(sh); sh.querySelector(".ok2").onclick = () => { ov.remove(); res(); }; }; });
        finish(); };
      const finish = () => { if(!ctx.alive()) return; if(team) return A.teamWin(st, TM, ctx);
        A.end(ctx, { ok:sc.ok, bad:sc.bad, total:sc.ok+sc.bad, pts:Math.max(0,TM.T[0].s), log:sc.log.filter(l=>l.q&&l.q.o), fast:0, title:"انتهت لوحة سين جيم", champ: TM.T[0].s >= 1500 }); };
      st.querySelector(".spd")?.addEventListener("click", speed);
      st.querySelector(".fin").onclick = finalRound;
      st.querySelector(".end").onclick = () => S.confirm("إنهاء اللعبة وعرض النتيجة؟", "إنهاء").then(y => y && finish());
      draw(); sync();
    }
  };
})();
