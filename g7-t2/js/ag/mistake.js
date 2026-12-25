/* اكتشف الخطأ – أربع عبارات، واحدة خاطئة علميًا: اكتشفها ثم اختر تصحيحها */
(function(){
  const S = window.SCI, A = S.arena, esc = S.esc, ar = S.ar;
  A.css("mistake", `.g-mistake .ar-stage{background:radial-gradient(ellipse at top,#3a0f1f,#10050a 70%)}.mk{flex:1;padding:.9rem;overflow:auto;display:flex;flex-direction:column;gap:.7rem;align-items:center}
  .mk-h{text-align:center}.mk-h h3{margin:.2rem 0}.mk-l{display:grid;gap:.6rem;width:min(760px,100%)}
  .mk-s{all:unset;cursor:pointer;display:flex;gap:.7rem;align-items:flex-start;padding:.8rem 1rem;border-radius:16px;background:#1f1520;border:2px solid #5a4050;font:600 1.02rem/1.6 var(--fb);transition:transform .15s}
  .mk-s:hover:not([disabled]){transform:translateX(-4px);border-color:#ffd34d}.mk-s i{font-style:normal;flex:0 0 30px;height:30px;border-radius:50%;display:grid;place-items:center;background:#5a4050;font:800 .9rem var(--fh)}
  .mk-s.bad{border-color:#ff5a74;background:#4a0f1f}.mk-s.bad i{background:#ff5a74}.mk-s.good{border-color:#2fe08b}.mk-s.good i{background:#2fe08b;color:#032}.mk-s[disabled]{cursor:default}
  .mk-lens{font-size:2rem;animation:mkl 2.4s ease-in-out infinite}@keyframes mkl{50%{transform:translate(14px,-6px) rotate(10deg)}}`);
  A.G.mistake = {
    how:"تظهر أربع عبارات علمية، ثلاث منها صحيحة وواحدة فقط خاطئة.\nاضغط العبارة الخاطئة. إذا اكتشفتها تظهر لك مرحلة ثانية: اختر التصحيح العلمي لتربح نقاطًا إضافية.",
    async run(ctx){
      const D = ctx.D, st = ctx.stage;
      const trues = S.shuffle(D.tf.filter(t=>t.ok).map(t=>({ t:t.t })).concat(D.mis.map(m=>({ t:m.r }))).concat(D.con.map(c=>({ t:c.t.length<180?c.t:"" }))).concat(D.ce.map(c=>({ t:`${c.c}؛ لذلك ${c.e}.` }))).filter(x=>x.t));
      let falses = S.shuffle(D.tf.filter(t=>!t.ok).map(t=>({ t:t.t, fix:t.why })).concat(D.mis.map(m=>({ t:m.w, fix:m.r }))));
      if(falses.length<2){ ctx.round.forEach(q => { const wi = (q.a+1)%q.o.length; falses.push({ t:`${q.q.replace(/[؟?]\s*$/,"")}: ${q.o[wi]}.`, fix:`${q.q.replace(/[؟?]\s*$/,"")}: ${q.o[q.a]}.` }); trues.push({ t:`${q.q.replace(/[؟?]\s*$/,"")}: ${q.o[q.a]}.` }); }); }
      const N = Math.min(ctx.n, falses.length); if(N<1 || trues.length<3) throw new Error("لا توجد عبارات كافية لهذه اللعبة");
      st.innerHTML = `<div class="mk"></div>`; const hud = A.hud(st, ctx, { total:N }), box = st.querySelector(".mk"); const sc = A.scorer(); let ti = 0;
      for(let k=0;k<N;k++){ if(!ctx.alive()) return; hud.prog(k+1); const f = falses[k]; const tr = []; for(let j=0;j<3;j++){ tr.push(trues[ti%trues.length]); ti++; }
        const items = S.shuffle([{ ...f, bad:1 }].concat(tr)), fi = items.findIndex(x=>x.bad), t0 = performance.now();
        const pick = await new Promise(res => { box.innerHTML = `<div class="mk-h"><div class="mk-lens">🔎</div><span class="kick">القضية ${ar(k+1)} من ${ar(N)}</span><h3>أي عبارة خاطئة علميًا؟</h3></div><div class="mk-l">${items.map((x,i)=>`<button class="mk-s" data-i="${i}"><i>${A.LET[i]}</i><span>${esc(x.t)}</span></button>`).join("")}</div>`;
          box.querySelectorAll(".mk-s").forEach(b => b.onclick = () => res(+b.dataset.i)); });
        const ok = pick===fi, fq = { q:"العبارة الخاطئة علميًا هي:", o:items.map(x=>x.t), a:fi, w:items.map((x,i)=>i===fi?"":"هذه العبارة صحيحة علميًا."), x:f.fix?("التصحيح: "+f.fix):"" };
        sc.add(fq, ok, performance.now()-t0, pick, 40000); hud.score(sc.pts);
        box.querySelectorAll(".mk-s").forEach((b,i)=>{ b.disabled = true; if(i===fi) b.classList.add("bad"); else if(i===pick) b.classList.add("good"); });
        if(ok && f.fix){ S.sound.ok(); const others = S.shuffle(trues.filter(x=>A.norm(x.t)!==A.norm(f.fix))).slice(0,2).map(x=>x.t); const o = S.shuffle([f.fix].concat(others));
          const q2 = { q:"أحسنت! والآن: ما التصحيح العلمي للعبارة الخاطئة؟", o, a:o.indexOf(f.fix), w:o.map(()=>"هذه عبارة صحيحة لكنها لا تصحّح الخطأ المقصود."), x:"" };
          const host = document.createElement("div"); host.style.width = "min(760px,100%)"; box.appendChild(host); host.scrollIntoView({ behavior:"smooth", block:"nearest" });
          const r = await A.qcard(host, q2, { auto:1200 }); if(r.ok){ sc.bonus(60); hud.score(sc.pts); } }
        else if(ok){ S.sound.ok(); await A.sleep(1000); }
        else { S.sound.bad(); await A.explain(box, fq, pick); }
      }
      A.end(ctx, { ok:sc.ok, bad:sc.bad, total:N, pts:sc.pts, log:sc.log, fast:sc.mf, title: sc.ok===N ? "محقق علمي لا يُخدع!" : "انتهت القضايا" });
    }
  };
})();
