/* تحدي الزمن – ٦٠ ثانية: أجب عن أكبر عدد؛ الصحيحة تضيف ثانيتين والخاطئة تخصم خمسًا */
(function(){
  const S = window.SCI, A = S.arena, esc = S.esc, ar = S.ar;
  A.css("time", `.g-time .ar-stage{background:radial-gradient(circle at 50% 30%,#3a1406,#0b0503 70%)}.tmc{flex:1;display:flex;flex-direction:column;align-items:center;gap:.6rem;padding:.8rem;overflow:auto}
  .tm-clk{position:relative;width:min(170px,34vw);aspect-ratio:1}.tm-clk svg{width:100%;height:100%;transform:rotate(-90deg)}.tm-clk circle{fill:none;stroke-width:9}.tm-clk .bg{stroke:rgba(255,255,255,.1)}.tm-clk .fg{stroke:url(#tmg);stroke-linecap:round;transition:stroke-dashoffset .1s linear}
  .tm-clk b{position:absolute;inset:0;display:grid;place-items:center;font:900 clamp(2rem,7vw,3.2rem) var(--fh);color:#ffd34d}.tm-clk.low b{color:#ff5a74;animation:tmp .5s infinite alternate}@keyframes tmp{to{transform:scale(1.12)}}
  .tm-fx{position:absolute;inset-inline-end:-18%;top:10%;font:900 1.4rem var(--fh);animation:tmf .9s forwards}.tm-fx.p{color:#2fe08b}.tm-fx.m{color:#ff5a74}@keyframes tmf{to{transform:translateY(-40px);opacity:0}}
  .tm-st{display:flex;gap:1rem;font:700 .95rem var(--fb)}.tm-st span b{color:#ffd34d}.tm-q{width:min(820px,100%)}.tm-go{text-align:center;padding:2rem}.tm-go h2{font:900 clamp(2rem,6vw,3rem) var(--fh);margin:.3rem 0}
  .tm-cd{font:900 clamp(4rem,16vw,8rem) var(--fh);color:#ffd34d;text-shadow:0 0 30px #ff8a1f;animation:tmc .9s}@keyframes tmc{from{transform:scale(2);opacity:0}}`);
  A.G.time = {
    how:"لديك ٦٠ ثانية فقط.\nكل إجابة صحيحة تضيف ثانيتين وتزيد النقاط، وكل إجابة خاطئة تخصم ٥ ثوانٍ.\nسلسلة الإجابات الصحيحة تضاعف النقاط حتى ×٣. الأسئلة من كل أنواع أسئلة الدرس.",
    async run(ctx){
      const st = ctx.stage, P = A.pools(ctx.D);
      let Q = S.shuffle([].concat(ctx.round, P.concept.slice(0,12), P.why.slice(0,8), P.tf.slice(0,10), P.complete.slice(0,8), P.pic.slice(0,6), P.mis.slice(0,6))).filter(q=>q&&q.o&&q.o.length>=2);
      if(Q.length<5) throw new Error("لا توجد أسئلة كافية");
      st.innerHTML = `<div class="tmc"><div class="tm-go"><p class="mute">استعد…</p><div class="tm-cd">٣</div></div></div>`; const hud = A.hud(st, ctx, { total:Q.length }), box = st.querySelector(".tmc");
      for(const n of [3,2,1]){ if(!ctx.alive()) return; box.querySelector(".tm-cd").outerHTML = `<div class="tm-cd">${ar(n)}</div>`; S.sound.tone(500,.15,"square",.15); await A.sleep(800); }
      S.sound.tone(900,.3,"square",.2);
      const C = 2*Math.PI*54; let left = 60, maxT = 60, idx = 0, ans = 0, over = false; const sc = A.scorer();
      box.innerHTML = `<div class="tm-clk"><svg viewBox="0 0 120 120"><defs><linearGradient id="tmg"><stop offset="0" stop-color="#ffd34d"/><stop offset="1" stop-color="#ff5a1f"/></linearGradient></defs><circle class="bg" cx="60" cy="60" r="54"/><circle class="fg" cx="60" cy="60" r="54" stroke-dasharray="${C}"/></svg><b>٦٠</b></div><div class="tm-st"><span>صحيحة <b class="k1">٠</b></span><span>السلسلة <b class="k2">×١</b></span></div><div class="tm-q"></div>`;
      const clk = box.querySelector(".tm-clk"), fg = clk.querySelector(".fg"), num = clk.querySelector("b"), qel = box.querySelector(".tm-q");
      const fx = (t, c) => { const s = document.createElement("span"); s.className = "tm-fx "+c; s.textContent = t; clk.appendChild(s); setTimeout(()=>s.remove(), 900); };
      const paint = () => { const v = Math.max(0,left); num.textContent = ar(Math.ceil(v)); fg.style.strokeDashoffset = C*(1-Math.min(1,v/maxT)); clk.classList.toggle("low", v<=10); };
      let stopRes = null; const tick = setInterval(()=>{ if(!ctx.alive()){ clearInterval(tick); return; } left -= .1; if(left<=5 && Math.abs(left-Math.round(left))<.05) S.sound.tick(); paint(); if(left<=0){ over = true; clearInterval(tick); stopRes && stopRes(); } }, 100);
      while(!over && ctx.alive()){
        if(idx>=Q.length){ Q = Q.concat(S.shuffle(Q.slice())); }
        const q = Q[idx++]; hud.prog(idx);
        const r = await new Promise(res => { stopRes = () => res(null); A.qcard(qel, q, { noWait:true }).then(res); });
        stopRes = null; if(!r || over) break;
        const mult = 1 + Math.min(2, Math.floor(sc.streak/3));
        if(r.ok){ sc.add(q, true, r.ms, r.i, 8000); sc.bonus((mult-1)*100); left += 2; maxT = Math.max(maxT, left); fx("+٢ث","p"); ans++; }
        else { sc.add(q, false, r.ms, r.i); left -= 5; fx("−٥ث","m"); }
        hud.score(sc.pts); box.querySelector(".k1").textContent = ar(sc.ok); box.querySelector(".k2").textContent = "×"+ar(1+Math.min(2, Math.floor(sc.streak/3))); paint();
        await A.sleep(r.ok?350:900);
      }
      clearInterval(tick); if(!ctx.alive()) return;
      S.sound.tone(220,.5,"sawtooth",.2); A.banner(st, "⏰ انتهى الوقت!", 1100); await A.sleep(1300); if(!ctx.alive()) return;
      A.end(ctx, { ok:sc.ok, bad:sc.bad, total:sc.ok+sc.bad, pts:sc.pts, log:sc.log, fast:sc.mf, stage:ar(sc.ok)+" إجابة صحيحة في الزمن", title: sc.ok>=15 ? "سرعة مذهلة!" : "انتهى تحدي الزمن" });
    }
  };
})();
