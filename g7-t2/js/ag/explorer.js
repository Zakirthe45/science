/* مستكشف العلوم – خريطة رحلة بخمس محطات تُفتح بالترتيب */
(function(){
  const S = window.SCI, A = S.arena, esc = S.esc, ar = S.ar;
  const ST = [
    { k:"know", n:"محطة المعرفة", ic:"📘", c:"#3fd8ff", d:"مفاهيم الدرس ومصطلحاته", x:12, y:78 },
    { k:"obs",  n:"محطة الملاحظة", ic:"🔍", c:"#2fe08b", d:"تعرّف الكائنات والأجزاء من الصور والرسوم", x:33, y:52 },
    { k:"exp",  n:"محطة التجربة", ic:"🧪", c:"#b48cff", d:"ماذا يحدث لو؟ والسبب والنتيجة", x:55, y:74 },
    { k:"think",n:"محطة التفكير", ic:"🧠", c:"#ff8a1f", d:"صحّح المفهوم الخاطئ وأسئلة التفكير", x:74, y:42 },
    { k:"final",n:"التحدي النهائي", ic:"🏆", c:"#ffd34d", d:"أسئلة من كل المحطات بمستوى أعلى", x:88, y:16 }
  ];
  A.css("explorer", `.g-explorer .ar-stage{background:#06131c}.exr{flex:1;display:flex;flex-direction:column;gap:.5rem;padding:.6rem;overflow:auto}
  .ex-map{position:relative;width:min(980px,100%);margin:auto;aspect-ratio:16/9;border-radius:22px;overflow:hidden;box-shadow:0 18px 50px rgba(0,0,0,.5)}.ex-map>svg{position:absolute;inset:0;width:100%;height:100%}
  .ex-s{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:.2rem;background:none;border:0;color:#fff;cursor:pointer;font:700 clamp(.62rem,1.4vw,.85rem) var(--fb)}
  .ex-s i{width:clamp(42px,6.5vw,66px);aspect-ratio:1;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:clamp(1.2rem,2.8vw,1.9rem);background:radial-gradient(circle at 35% 30%,#fff8,transparent 45%),var(--c);border:3px solid #fff;box-shadow:0 0 0 5px rgba(0,0,0,.25),0 0 28px var(--c)}
  .ex-s span{padding:.1rem .55rem;border-radius:99px;background:rgba(3,10,18,.8);white-space:nowrap}.ex-s.exl{cursor:not-allowed}.ex-s.exl i{filter:grayscale(1) brightness(.55);box-shadow:0 0 0 5px rgba(0,0,0,.25)}
  .ex-s.exl i::after{content:"🔒";position:absolute;font-size:.9rem;transform:translate(60%,60%)}.ex-s.done i{border-color:#2fe08b}.ex-s.cur i{animation:exb 1.1s infinite alternate}@keyframes exb{to{transform:scale(1.12)}}
  .ex-me{position:absolute;transform:translate(-50%,-115%);font-size:clamp(1.4rem,3vw,2.2rem);transition:left 1.2s ease,top 1.2s ease;filter:drop-shadow(0 4px 6px #000);pointer-events:none}
  .ex-keys{display:flex;gap:.6rem;justify-content:center;flex-wrap:wrap}.ex-keys span{padding:.25rem .7rem;border-radius:99px;border:1px solid var(--line);font:700 .85rem var(--fb)}.ex-keys span.on{background:#ffd34d;color:#2a1a00}
  .ex-card{width:min(820px,100%);margin:auto}.ex-hd{display:flex;align-items:center;gap:.6rem;justify-content:center}.ex-hd i{font-style:normal;font-size:1.8rem}.ex-hd h3{margin:0;color:var(--c)}
  .ex-dots{display:flex;gap:.3rem;justify-content:center;margin:.3rem 0}.ex-dots b{width:12px;height:12px;border-radius:50%;background:rgba(255,255,255,.18)}.ex-dots b.ok{background:#2fe08b}.ex-dots b.no{background:#ff5a74}`);
  const mapSVG = () => `<svg viewBox="0 0 160 90" preserveAspectRatio="none" aria-hidden="true"><defs>
    <radialGradient id="exsea" cx=".5" cy=".5" r=".8"><stop offset="0" stop-color="#0f5a7a"/><stop offset="1" stop-color="#062033"/></radialGradient>
    <linearGradient id="exland" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9c38a"/><stop offset=".25" stop-color="#7fae5a"/><stop offset="1" stop-color="#3f6e34"/></linearGradient>
    <filter id="exn"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .35 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <filter id="exs"><feGaussianBlur stdDeviation="1.4"/></filter></defs>
    <rect width="160" height="90" fill="url(#exsea)"/>
    ${Array.from({length:14},(_,i)=>`<path d="M${(i*13)%160} ${(i*29)%90} q3 -1.2 6 0" stroke="#5fc6e6" stroke-width=".35" fill="none" opacity=".5"/>`).join("")}
    <path d="M6 80 C4 60 18 50 28 44 C40 36 46 30 62 32 C80 34 90 22 106 20 C126 18 132 6 150 8 C158 12 156 26 148 34 C138 46 120 48 108 56 C96 66 86 84 64 86 C40 88 10 88 6 80Z" fill="#000" opacity=".35" filter="url(#exs)" transform="translate(1.5 2)"/>
    <path d="M6 80 C4 60 18 50 28 44 C40 36 46 30 62 32 C80 34 90 22 106 20 C126 18 132 6 150 8 C158 12 156 26 148 34 C138 46 120 48 108 56 C96 66 86 84 64 86 C40 88 10 88 6 80Z" fill="url(#exland)" stroke="#f2e2b0" stroke-width="1.2"/>
    <path d="M6 80 C4 60 18 50 28 44 C40 36 46 30 62 32 C80 34 90 22 106 20 C126 18 132 6 150 8 C158 12 156 26 148 34 C138 46 120 48 108 56 C96 66 86 84 64 86 C40 88 10 88 6 80Z" fill="#fff" filter="url(#exn)"/>
    ${[[30,70],[44,60],[70,56],[96,40],[120,30],[138,20],[22,62],[84,68]].map(([x,y])=>`<g transform="translate(${x} ${y})"><ellipse cx="0" cy="1.6" rx="2.6" ry=".9" fill="#000" opacity=".3"/><rect x="-.35" y="-1" width=".7" height="2.6" fill="#6b4a2a"/><circle cx="0" cy="-2" r="2.3" fill="#2f6b2a"/><circle cx="-.7" cy="-2.6" r="1.1" fill="#4f9a3e"/></g>`).join("")}
    <path d="M98 34 l5 -9 l5 9z M104 36 l4 -7 l4 7z" fill="#8c8c8c" stroke="#e8e8e8" stroke-width=".4"/>
    <path d="M${ST.map(s=>`${s.x*1.6} ${s.y*.9}`).join(" L")}" stroke="#fff3c4" stroke-width="1" stroke-dasharray="2 1.6" fill="none" opacity=".85"/></svg>`;
  A.G.explorer = {
    how:"رحلة على خريطة فيها خمس محطات: المعرفة، الملاحظة، التجربة، التفكير، ثم التحدي النهائي.\nفي كل محطة أسئلة من نوعها؛ أجب عن ٣ من ٤ على الأقل لتحصل على مفتاح المحطة التالية.\nإن لم تنجح تعيد المحطة بأسئلة جديدة. أكمل المحطات الخمس لتنال وسام «المستكشف المتميز».",
    async run(ctx){
      const st = ctx.stage, P = A.pools(ctx.D), mcq = ctx.round.concat(P.easy, P.hard);
      const pools = {
        know: S.shuffle(P.concept.concat(P.complete, P.easy.slice(0,6))),
        obs: P.pic.length>=4 ? S.shuffle(P.pic) : S.shuffle(P.pic.concat(P.complete, P.easy)),
        exp: S.shuffle(P.whatif.concat(P.why)).concat(S.shuffle(P.tf)),
        think: S.shuffle(P.mis.concat(P.hard.slice(0,8), P.tf.slice(0,6))),
        final: S.shuffle(P.hard.concat(P.why.slice(0,4), P.pic.slice(0,4), P.mis.slice(0,4)))
      };
      const used = new Set(); const take = (k, n) => { const out = []; for(const src of [pools[k], S.shuffle(mcq)]) for(const q of src){ if(out.length>=n) break; if(!q||!q.o||q.o.length<2) continue; const id = q.q+"|"+q.o[q.a]; if(used.has(id)) continue; used.add(id); out.push(q); } return out; };
      const N = { know:4, obs:4, exp:4, think:4, final:5 }, NEED = { know:3, obs:3, exp:3, think:3, final:4 };
      let cur = 0; const done = [], passed = [], tries = [0,0,0,0,0]; const sc = A.scorer();
      st.innerHTML = `<div class="exr"></div>`; const hud = A.hud(st, ctx, { total:5 }), box = st.querySelector(".exr");
      const map = () => { hud.prog(cur);
        box.innerHTML = `<div class="ex-keys">${ST.map((s,i)=>`<span class="${done[i]?"on":""}">${s.ic} ${done[i]?"🔑":""} ${esc(s.n)}</span>`).join("")}</div><div class="ex-map">${mapSVG()}${ST.map((s,i)=>`<button class="ex-s ${done[i]?"done":i===cur?"cur":i>cur?"exl":""}" data-i="${i}" style="left:${s.x}%;top:${s.y}%;--c:${s.c}" aria-label="${esc(s.n)}"><i>${done[i]?"✓":s.ic}</i><span>${esc(s.n)}</span></button>`).join("")}<span class="ex-me" style="left:${ST[Math.min(cur,4)].x}%;top:${ST[Math.min(cur,4)].y}%">🧭</span></div><p class="mute" style="text-align:center">${cur<5?`اضغط «${esc(ST[cur].n)}» لتبدأ: ${esc(ST[cur].d)}`:"أكملت الرحلة!"}</p>`;
        return new Promise(res => box.querySelectorAll(".ex-s").forEach(b => b.onclick = () => { const i = +b.dataset.i; if(i===cur) res(i); else if(i>cur){ S.sound.bad(); A.banner(st, "🔒 تحتاج مفتاح المحطة السابقة", 900); } }));
      };
      while(cur<5 && ctx.alive()){
        await map(); if(!ctx.alive()) return; const s = ST[cur], qs = take(s.k, N[s.k]); if(qs.length<2){ done[cur] = 1; cur++; continue; }
        tries[cur]++; let ok = 0; const res = [];
        for(let i=0;i<qs.length;i++){ if(!ctx.alive()) return;
          const top = `<div class="ex-hd" style="--c:${s.c}"><i>${s.ic}</i><h3>${esc(s.n)}</h3></div><div class="ex-dots">${qs.map((_,k)=>`<b class="${res[k]===1?"ok":res[k]===0?"no":""}"></b>`).join("")}</div>`;
          box.innerHTML = `<div class="ex-card"></div>`;
          const r = await A.qcard(box.querySelector(".ex-card"), qs[i], { top, time:s.k==="final"?25:30, auto:1200 }); if(!ctx.alive()) return;
          sc.add(qs[i], r.ok, r.ms, r.i, s.k==="final"?25000:30000); hud.score(sc.pts); res.push(r.ok?1:0); if(r.ok) ok++;
        }
        const need = Math.min(NEED[s.k], qs.length);
        if(ok>=need || tries[cur]>=3){ done[cur] = 1; if(ok>=need){ passed[cur] = 1; sc.bonus(150); S.sound.win(); A.banner(st, `🔑 حصلت على مفتاح ${esc(s.n)}`, 1300); } else A.banner(st, "تابعت بعد ثلاث محاولات. راجع هذه المحطة لاحقًا", 1600); cur++; hud.score(sc.pts); await A.sleep(1500); }
        else { S.sound.bad(); A.banner(st, `${ar(ok)} من ${ar(qs.length)} ، تحتاج ${ar(need)}؛ أعد المحطة بأسئلة جديدة`, 1700); await A.sleep(1800); }
      }
      if(!ctx.alive()) return; map(); A.confetti(st, 120); await A.sleep(1800); if(!ctx.alive()) return;
      const all = passed.filter(Boolean).length===5; if(all) sc.bonus(300);
      A.end(ctx, { ok:sc.ok, bad:sc.bad, total:sc.ok+sc.bad, pts:sc.pts, log:sc.log, fast:sc.mf, explorer:all, stage:"محطات اجتزتها: "+ar(passed.filter(Boolean).length)+" من ٥", title: all ? "أنت مستكشف متميز!" : "أنهيت رحلة الاستكشاف" });
    }
  };
})();
