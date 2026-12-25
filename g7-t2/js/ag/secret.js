/* الكلمة السرية – اكتشف المصطلح حرفًا حرفًا قبل أن تنفد طاقة المفاعل */
(function(){
  const S = window.SCI, A = S.arena, esc = S.esc, ar = S.ar;
  const KEYS = "ض ص ث ق ف غ ع ه خ ح ج د ش س ي ب ل ا ت ن م ك ط ئ ء ؤ ر ة و ز ظ ذ".split(" ");
  const nl = c => ({ "أ":"ا","إ":"ا","آ":"ا","ى":"ي","ة":"ه" })[c] || c;
  A.css("secret", `.g-secret .ar-stage{background:radial-gradient(ellipse at top,#073845,#020b10 70%)}.sw{flex:1;padding:.8rem;overflow:auto;display:flex;flex-direction:column;gap:.75rem;align-items:center}
  .sw-clue{max-width:820px;text-align:center;font:600 1.08rem/1.7 var(--fb);padding:.8rem 1rem;border-radius:16px;background:rgba(46,230,176,.08);border:1px solid rgba(46,230,176,.35)}
  .sw-w{display:flex;flex-wrap:wrap;gap:1rem;justify-content:center;direction:rtl}.sw-wd{display:flex;gap:.3rem}.sw-l{width:clamp(28px,6vw,46px);height:clamp(38px,8vw,58px);border-radius:10px;background:#0b3440;border:2px solid #2ee6b0;display:grid;place-items:center;font:900 clamp(1.1rem,3.4vw,1.8rem) var(--fh);color:#fff}
  .sw-l.on{animation:swp .35s}.sw-l.miss{border-color:#ff5a74;color:#ff9aa9}@keyframes swp{50%{transform:scale(1.2);background:#2ee6b0;color:#032}}
  .sw-en{width:min(520px,92%);height:22px;border-radius:12px;background:#0b2028;border:2px solid #2ee6b0;overflow:hidden;position:relative}.sw-en i{position:absolute;inset:0;transform-origin:right;background:linear-gradient(90deg,#ff5a74,#ffd34d,#2fe08b);transition:transform .4s}
  .sw-en span{position:absolute;inset:0;display:grid;place-items:center;font:800 .8rem var(--fh);color:#032}
  .sw-k{display:grid;grid-template-columns:repeat(11,1fr);gap:.3rem;width:min(760px,100%);direction:rtl}.sw-k button{all:unset;cursor:pointer;text-align:center;padding:.5rem 0;border-radius:8px;background:#123a44;color:#dff;font:800 1.05rem var(--fh)}
  .sw-k button.y{background:#2fe08b;color:#032}.sw-k button.n{background:#3a1a22;color:#866;cursor:default}
  .sw-g{display:flex;gap:.4rem}.sw-g input{width:min(260px,60vw)}
  @media(max-width:560px){.sw-k{grid-template-columns:repeat(8,1fr)}}`);
  A.G.secret = {
    how:"اقرأ التعريف، ثم اكتشف المصطلح بالضغط على الحروف (أو اكتبها من لوحة المفاتيح).\nكل حرف غير موجود يستهلك جزءًا من طاقة المفاعل؛ لديك ٦ أخطاء. حروف «ال» التعريف تظهر لك مجانًا.\nيمكنك كتابة الكلمة كاملة إذا عرفتها لتربح نقاطًا أكثر. الهمزات تُقبل بأي شكل.",
    teamOpts:{ def:3, time:0, steal:false },
    async run(ctx){
      const D = ctx.D, st = ctx.stage, team = ctx.mode==="teams";
      let words = S.shuffle(D.terms).map(t=>({ k:t.k.split("(")[0].replace(/[^\u0621-\u064A\s]/g,"").replace(/[\u064B-\u0652]/g,"").trim(), d:t.d, full:t.k })).filter(w=>w.k.replace(/\s/g,"").length>=3 && w.k.replace(/\s/g,"").length<=16);
      if(words.length<2) words = S.shuffle(ctx.round).map(q=>({ k:q.o[q.a].replace(/[^\u0621-\u064A\s]/g,"").trim(), d:q.q, full:q.o[q.a] })).filter(w=>w.k.length>=3 && w.k.length<=16);
      const pick = words.slice(0, ctx.n); if(!pick.length) throw new Error("لا توجد مصطلحات مناسبة");
      st.innerHTML = `<div class="tbx"></div><div class="sw"></div>`; const hud = A.hud(st, ctx, { total:pick.length }), box = st.querySelector(".sw"); const sc = A.scorer(); let terms = 0;
      if(team) A.teamBoard(st.querySelector(".tbx"), ctx.TM);
      for(let k=0;k<pick.length;k++){ if(!ctx.alive()) return; hud.prog(k+1); const w = pick[k], chars = Array.from(w.k), MAX = 6; let miss = 0; const got = new Set(), tried = new Set(), t0 = performance.now();
        const show = chars.map(c=>c===" "?2:0); chars.forEach((c,i)=>{ if(c==="ا" && chars[i+1]==="ل" && (i===0||chars[i-1]===" ") && chars.length>i+3){ show[i] = 1; show[i+1] = 1; } });
        await new Promise(res => {
          const draw = () => { const words2 = []; let cur = []; chars.forEach((c,i)=>{ if(show[i]===2){ words2.push(cur); cur = []; } else cur.push(i); }); words2.push(cur);
            box.innerHTML = `<span class="kick">الكلمة ${ar(k+1)} من ${ar(pick.length)}${team?` · دور ${esc(ctx.TM.T[ctx.TM.cur].n)}`:""}</span><p class="sw-clue">${esc(w.d)}</p><div class="sw-w">${words2.map(ws=>`<div class="sw-wd">${ws.map(i=>`<span class="sw-l" data-i="${i}">${show[i]||got.has(nl(chars[i]))?esc(chars[i]):""}</span>`).join("")}</div>`).join("")}</div>
            <div class="sw-en"><i style="transform:scaleX(${(MAX-miss)/MAX})"></i><span>طاقة المفاعل ${ar(MAX-miss)}/${ar(MAX)}</span></div>
            <div class="sw-k">${KEYS.map(c=>`<button data-c="${c}" class="${tried.has(nl(c))?(chars.some(x=>nl(x)===nl(c))?"y":"n"):""}">${c}</button>`).join("")}</div>
            <div class="sw-g"><input class="field gw" placeholder="أعرف الكلمة كاملة…" maxlength="30"><button class="btn sm gb">تخمين</button></div>`;
            box.querySelectorAll(".sw-k button").forEach(b => b.onclick = () => guess(b.dataset.c));
            const gw = box.querySelector(".gw"); box.querySelector(".gb").onclick = () => whole(gw.value); gw.onkeydown = e => { if(e.key==="Enter") whole(gw.value); }; };
          const solved = () => chars.every((c,i)=>show[i] || got.has(nl(c)));
          const finish = (ok) => { window.removeEventListener("keydown", kd); const pts = ok ? 100 + (MAX-miss)*20 : 0; const fq = { q:"المصطلح الدال على: "+w.d, o:[w.full], a:0, w:[""], x:w.full+": "+w.d };
            if(ok){ sc.add(fq, true, performance.now()-t0, 0, 120000); sc.bonus((MAX-miss)*20); terms++; S.sound.win(); if(team){ ctx.TM.T[ctx.TM.cur].s += pts; ctx.TM.T[ctx.TM.cur].ok++; ctx.TM.draw(); } }
            else { sc.add(fq, false, 0, -1, 1); S.sound.bad(); }
            hud.score(sc.pts); chars.forEach((c,i)=>{ if(!show[i] && !got.has(nl(c))){ const el = box.querySelector(`.sw-l[data-i="${i}"]`); if(el){ el.textContent = c; el.classList.add("miss"); } } });
            const f = document.createElement("div"); f.className = "aq-f "+(ok?"good":"bad"); f.innerHTML = `<b>${ok?"أحسنت! +"+ar(pts):"نفدت طاقة المفاعل"}</b><p>${esc(w.full)}: ${esc(w.d)}</p><button class="btn pri">التالي</button>`; box.appendChild(f);
            f.querySelector("button").onclick = () => { if(team){ ctx.TM.cur = (ctx.TM.cur+1)%ctx.TM.T.length; ctx.TM.draw(); } res(); }; f.querySelector("button").focus(); };
          const guess = c => { const n = nl(c); if(tried.has(n)) return; tried.add(n);
            if(chars.some(x=>nl(x)===n)){ got.add(n); S.sound.ok(); draw(); box.querySelectorAll(".sw-l").forEach(el=>{ if(nl(chars[+el.dataset.i])===n) el.classList.add("on"); }); if(solved()) finish(true); }
            else { miss++; S.sound.bad(); draw(); if(team && miss<MAX){ ctx.TM.cur = (ctx.TM.cur+1)%ctx.TM.T.length; ctx.TM.draw(); draw(); } if(miss>=MAX) finish(false); } };
          const whole = v => { if(!v.trim()) return; if(A.norm(v)===A.norm(w.k)){ chars.forEach(c=>got.add(nl(c))); sc.bonus(60); draw(); finish(true); } else { miss = Math.min(MAX, miss+2); S.sound.bad(); draw(); A.banner(box, "ليست هذه الكلمة (−٢ طاقة)", 900); if(miss>=MAX) finish(false); } };
          const kd = e => { if(!ctx.alive()) return window.removeEventListener("keydown", kd); if(e.target && e.target.tagName==="INPUT") return; if(/^[\u0621-\u064A]$/.test(e.key)){ e.preventDefault(); guess(e.key); } };
          window.addEventListener("keydown", kd); draw();
        });
      }
      if(team) return A.teamWin(st, ctx.TM, ctx);
      A.end(ctx, { ok:sc.ok, bad:sc.bad, total:pick.length, pts:sc.pts, log:sc.log, fast:0, terms, title:"فككت الشيفرات!" });
    }
  };
})();
