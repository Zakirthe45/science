/* المحقق العلمي – ملف قضية وأدلة تنكشف تدريجيًا ومشتبهون: كلما حللت أبكر ربحت أكثر */
(function(){
  const S = window.SCI, A = S.arena, esc = S.esc, ar = S.ar;
  A.css("detective", `.g-detective .ar-stage{background:radial-gradient(ellipse at 30% 20%,#3a3020,#0a0806 70%)}.dt{flex:1;padding:.8rem;overflow:auto;display:grid;grid-template-columns:1.2fr 1fr;gap:.9rem}
  .dt-file{background:linear-gradient(#e9dcbc,#d6c49a);color:#2a1e0a;border-radius:6px;padding:1rem 1.2rem;box-shadow:0 12px 30px rgba(0,0,0,.5);transform:rotate(-.6deg);position:relative}
  .dt-file::before{content:"سري";position:absolute;top:10px;inset-inline-end:14px;border:3px solid #b3261e;color:#b3261e;font:900 1rem var(--fh);padding:0 .5rem;transform:rotate(8deg);opacity:.75}
  .dt-file h3{margin:.1rem 0 .6rem;color:#4a2e08}.dt-cl{list-style:none;margin:0;padding:0;display:grid;gap:.5rem}.dt-cl li{padding:.55rem .7rem;border-radius:8px;background:rgba(255,255,255,.45);border-inline-start:5px solid #8a5a22;font:600 1rem/1.6 var(--fb);animation:dti .4s}
  .dt-cl li.dtl{background:repeating-linear-gradient(45deg,rgba(0,0,0,.08) 0 8px,transparent 8px 16px);color:transparent;border-color:#a89a7a}@keyframes dti{from{opacity:0;transform:translateY(8px)}}
  .dt-cl img{display:block;max-width:100%;max-height:200px;margin:.3rem auto 0;border-radius:6px}.dt-cl img.bl{filter:blur(14px) grayscale(.6)}
  .dt-sus{display:grid;gap:.55rem;align-content:start}.dt-s{all:unset;cursor:pointer;display:flex;gap:.6rem;align-items:center;padding:.7rem .9rem;border-radius:14px;background:#221b12;border:2px solid #6a5434;font:700 1.02rem var(--fb);color:#f3e6c8}
  .dt-s i{font-style:normal;font-size:1.4rem}.dt-s:hover:not([disabled]){border-color:#ffd34d}.dt-s[disabled]{opacity:.35;text-decoration:line-through;cursor:default}.dt-s.ok{border-color:#2fe08b;background:#0d3a2a;opacity:1;text-decoration:none}
  .dt-pts{font:900 1.6rem var(--fh);color:#ffd34d;text-align:center}
  @media(max-width:760px){.dt{grid-template-columns:1fr}}`);
  A.G.detective = {
    how:"لكل قضية ملف فيه أدلة مخفية تنكشف واحدًا تلو الآخر، وقائمة مشتبهين (مصطلحات أو كائنات).\nحدّد المشتبه الصحيح بأقل عدد من الأدلة: ٤٠٠ نقطة مع الدليل الأول ثم ٣٠٠ ثم ٢٠٠ ثم ١٠٠.\nالاتهام الخاطئ يستبعد ذلك المشتبه ويكشف دليلًا جديدًا.",
    teamOpts:{ def:4, time:0, steal:false },
    async run(ctx){
      const D = ctx.D, st = ctx.stage, team = ctx.mode==="teams", cases = [];
      const lname = lid => (S.lessonMeta(lid)||{}).title || "";
      S.shuffle(D.terms).forEach(t => { const w = t.d.split(/\s+/), h = Math.ceil(w.length/2); const sus = S.shuffle(D.terms.filter(x=>A.norm(x.k)!==A.norm(t.k))).slice(0,3).map(x=>x.k); if(sus.length<3) return;
        cases.push({ ans:t.k, sus:S.shuffle([t.k].concat(sus)), clues:[ { t:`المشتبه مصطلح علمي من درس «${lname(t.lid)}»، يتكوّن من ${ar(t.k.split(/\s+/).length)} ${t.k.split(/\s+/).length>1?"كلمات":"كلمة"}.` }, { t:"من أقواله: «"+w.slice(0,h).join(" ")+" …»" }, { t:"اعترافه الكامل: «"+t.d+"»" }, { t:`يبدأ اسمه بحرف «${t.k.replace(/^ال/,"").trim()[0]}» (بعد أل التعريف).` } ], x:`${t.k}: ${t.d}` }); });
      S.shuffle(D.pics).forEach(p => { const sus = S.shuffle(Array.from(new Set(D.pics.map(x=>x.n).filter(n=>n!==p.n)))).slice(0,3); if(sus.length<3) return;
        cases.push({ ans:p.n, sus:S.shuffle([p.n].concat(sus)), clues:[ { t:"صورة المشتبه من كاميرا المراقبة (مشوّشة):", img:p.src, blur:1 }, { t:`ينتمي إلى مجموعة ${p.g}.` }, { t:"صورة أوضح للمشتبه:", img:p.src }, { t:`يبدأ اسمه بحرف «${p.n.replace(/^ال/,"")[0]}».` } ], x:`${p.n} من ${p.g}.` }); });
      if(!cases.length) ctx.round.forEach(q => cases.push({ ans:q.o[q.a], sus:q.o.slice(), clues:[ { t:"السؤال: "+q.q }, { t:q.hint||"فكّر في المفهوم الأساسي للدرس." }, { t:q.x||"راجع الشرح." }, { t:`يبدأ بحرف «${q.o[q.a][0]}».` } ], x:q.x }));
      const pick = S.shuffle(cases).slice(0, Math.min(ctx.n, cases.length)); if(!pick.length) throw new Error("لا توجد قضايا كافية");
      st.innerHTML = `<div class="tbx"></div><div class="dt"></div>`; const hud = A.hud(st, ctx, { total:pick.length }), box = st.querySelector(".dt"); const sc = A.scorer();
      if(team) A.teamBoard(st.querySelector(".tbx"), ctx.TM);
      for(let k=0;k<pick.length;k++){ if(!ctx.alive()) return; const c = pick[k]; hud.prog(k+1); let shown = 1; const elim = new Set(); const t0 = performance.now();
        await new Promise(res => {
          const draw = () => { const pts = [400,300,200,100][shown-1]||0;
            box.innerHTML = `<div class="dt-file"><h3>🗂 القضية ${ar(k+1)} من ${ar(pick.length)}${team?` · دور ${esc(ctx.TM.T[ctx.TM.cur].n)}`:""}</h3><ul class="dt-cl">${c.clues.map((cl,i)=>i<shown?`<li><b>الدليل ${ar(i+1)}:</b> ${esc(cl.t)}${cl.img?`<img src="${esc(cl.img)}" class="${cl.blur?"bl":""}" alt="دليل مصوّر">`:""}</li>`:`<li class="dtl">دليل مخفي</li>`).join("")}</ul>${shown<c.clues.length?`<div class="acts"><button class="btn sm more">🔍 اكشف دليلًا جديدًا</button></div>`:""}</div>
            <div class="dt-sus"><div class="dt-pts">${ar(pts)} نقطة</div><h4>المشتبهون: من الفاعل؟</h4>${c.sus.map((s,i)=>`<button class="dt-s" data-i="${i}" ${elim.has(i)?"disabled":""}><i>🕵️</i>${esc(s)}</button>`).join("")}</div>`;
            box.querySelector(".more")?.addEventListener("click", () => { shown++; S.sound.whoosh(); draw(); });
            box.querySelectorAll(".dt-s").forEach(b => b.onclick = async () => { const i = +b.dataset.i, ok = c.sus[i]===c.ans; const fq = { q:"من المشتبه الصحيح في القضية؟", o:c.sus, a:c.sus.indexOf(c.ans), w:c.sus.map(()=>""), x:c.x };
              if(ok){ const p = [400,300,200,100][shown-1]||50; S.sound.win(); b.classList.add("ok"); if(elim.size===0) sc.add(fq, true, performance.now()-t0, i, 90000); else sc.ok++; sc.bonus(p-100); if(team){ ctx.TM.T[ctx.TM.cur].s += p; ctx.TM.T[ctx.TM.cur].ok++; ctx.TM.draw(); }
                hud.score(sc.pts); A.banner(box, `حُلّت القضية! +${ar(p)}`, 1000); box.querySelectorAll(".dt-s").forEach(x=>x.disabled = true);
                const f = box.querySelector(".dt-file"); const nx = document.createElement("div"); nx.className = "aq-f good"; nx.innerHTML = `<p>${esc(c.x||"")}</p><button class="btn pri">القضية التالية</button>`; f.appendChild(nx); nx.querySelector("button").onclick = () => { if(team){ ctx.TM.cur = (ctx.TM.cur+1)%ctx.TM.T.length; ctx.TM.draw(); } res(); }; }
              else { S.sound.bad(); if(elim.size===0) sc.add(fq, false, 0, i, 1); elim.add(i); if(shown<c.clues.length) shown++;
                if(elim.size>=c.sus.length-1){ draw(); const f = box.querySelector(".dt-file"); const nx = document.createElement("div"); nx.className = "aq-f bad"; nx.innerHTML = `<b>أفلت المشتبه! الفاعل: ${esc(c.ans)}</b><p>${esc(c.x||"")}</p><button class="btn pri">القضية التالية</button>`; f.appendChild(nx); box.querySelectorAll(".dt-s").forEach(x=>x.disabled=true); nx.querySelector("button").onclick = () => { if(team){ ctx.TM.cur = (ctx.TM.cur+1)%ctx.TM.T.length; ctx.TM.draw(); } res(); }; }
                else { draw(); A.banner(box, "اتهام خاطئ: انكشف دليل جديد", 900); } } });
          };
          draw();
        });
      }
      if(team) return A.teamWin(st, ctx.TM, ctx);
      A.end(ctx, { ok:sc.ok, bad:pick.length-sc.ok, total:pick.length, pts:sc.pts, log:sc.log, fast:0, terms:sc.ok, title:"أُغلقت ملفات القضايا" });
    }
  };
})();
