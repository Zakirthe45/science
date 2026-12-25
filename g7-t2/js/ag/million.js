/* مليونير العلوم – استوديو، سلّم نقاط، وسائل مساعدة، إجابة نهائية مع ترقّب */
(function(){
  const S = window.SCI, A = S.arena, esc = S.esc, ar = S.ar;
  const LAD15 = [100,200,300,500,1000,2000,4000,8000,16000,32000,64000,125000,250000,500000,1000000];
  const LAD12 = [100,300,500,1000,2500,5000,10000,25000,50000,125000,500000,1000000];
  A.css("million", `.g-million .ar-stage{background:radial-gradient(ellipse at 50% 30%,#2a1d7a,#07041c 70%)}
  .mil{flex:1;display:grid;grid-template-columns:1fr 220px;gap:1rem;padding:1rem;min-height:0;overflow:auto}.mi-main{display:flex;flex-direction:column;gap:.8rem;min-width:0}
  .mi-spot{height:120px;position:relative;border-radius:20px;overflow:hidden;background:radial-gradient(circle at 50% 120%,rgba(120,100,255,.5),transparent 60%)}
  .mi-spot i{position:absolute;top:-40px;width:60px;height:220px;background:linear-gradient(rgba(180,170,255,.35),transparent);transform-origin:top;animation:mis 4s ease-in-out infinite alternate}
  @keyframes mis{from{transform:rotate(-25deg)}to{transform:rotate(25deg)}}
  .mi-logo{position:absolute;inset:0;display:grid;place-items:center}.mi-logo b{width:92px;height:92px;border-radius:50%;display:grid;place-items:center;border:3px solid #ffd34d;background:radial-gradient(#2a1d7a,#0b0626);font:900 2.4rem var(--fh);color:#ffd34d;box-shadow:0 0 30px rgba(255,211,77,.4)}
  .mi-q{position:relative;padding:1rem 1.4rem;background:linear-gradient(#120a46,#070322);border:2px solid #6a5cff;border-radius:999px;text-align:center;font:700 clamp(1rem,2.4vw,1.35rem)/1.6 var(--fb);clip-path:polygon(3% 0,97% 0,100% 50%,97% 100%,3% 100%,0 50%)}
  .mi-o{display:grid;grid-template-columns:1fr 1fr;gap:.6rem}.mi-o button{all:unset;cursor:pointer;padding:.75rem 1.2rem;background:linear-gradient(#120a46,#070322);border:2px solid #6a5cff;clip-path:polygon(4% 0,96% 0,100% 50%,96% 100%,4% 100%,0 50%);font:600 1rem/1.5 var(--fb);display:flex;gap:.6rem;align-items:center}
  .mi-o button span{color:#ffd34d;font-weight:800}.mi-o button:hover:not([disabled]){background:#2a1d7a}.mi-o button.sel{background:linear-gradient(#ff9a1f,#b85a00);border-color:#ffd34d;color:#111}.mi-o button.sel span{color:#111}
  .mi-o button.ok{background:linear-gradient(#2fe08b,#0a8a4a);border-color:#bfffdc;color:#03140a;animation:mib .4s 3}.mi-o button.no{background:linear-gradient(#ff5a74,#8a0f24)}.mi-o button[disabled]{opacity:.25;cursor:default}
  @keyframes mib{50%{filter:brightness(1.6)}}
  .mi-life{display:flex;gap:.6rem;justify-content:center;flex-wrap:wrap}.mi-life button{all:unset;cursor:pointer;width:64px;height:42px;border-radius:50%;border:2px solid #6a5cff;background:#0b0626;display:grid;place-items:center;font:800 .9rem var(--fh);color:#ffd34d}.mi-life button[disabled]{opacity:.3;text-decoration:line-through}
  .mi-lad{list-style:none;margin:0;padding:.6rem;border-radius:16px;background:rgba(5,3,26,.85);border:1px solid #3a2f9a;display:flex;flex-direction:column-reverse;gap:2px;font:600 .85rem var(--fh)}
  .mi-lad li{display:flex;justify-content:space-between;padding:.2rem .6rem;border-radius:8px;color:#b8b0ff}.mi-lad li.safe{color:#fff}.mi-lad li.cur{background:#ff9a1f;color:#111}.mi-lad li.done{color:#2fe08b}
  .mi-bar{display:flex;gap:.5rem;justify-content:center;flex-wrap:wrap}.mi-aud{display:flex;gap:1rem;align-items:flex-end;justify-content:center;height:140px;padding-top:.6rem}.mi-aud div{width:46px;display:flex;flex-direction:column;align-items:center;gap:4px;font-weight:700}.mi-aud i{display:block;width:100%;background:linear-gradient(#ffd34d,#ff8a1f);border-radius:6px 6px 0 0}
  .mi-pick{display:grid;gap:.8rem;max-width:560px;margin:auto;padding:1.2rem}.mi-pick button{text-align:start}
  @media(max-width:760px){.mil{grid-template-columns:1fr}.mi-lad{flex-direction:column-reverse;max-height:120px;overflow:auto}.mi-o{grid-template-columns:1fr}.mi-spot{height:80px}.mi-logo b{width:64px;height:64px;font-size:1.7rem}}`);
  const susp = () => { [196,233,262,233].forEach((f,i)=>S.sound.tone(f,.5,"sine",.06,i*.45)); };
  A.G.million = {
    how:"أجب عن الأسئلة بالتدريج من الأسهل إلى الأصعب، وكل إجابة صحيحة ترفعك درجة في سلّم النقاط.\nالدرجات المضيئة نقاط أمان: إذا أخطأت بعدها لا تنزل تحتها.\nلديك ثلاث وسائل مساعدة مرة واحدة لكل منها: حذف إجابتين (٥٠:٥٠)، سؤال الجمهور (تصويت حقيقي من الصف أو تقدير يوضَّح أنه تقدير)، الاتصال بصديق (تلميح علمي).\nيمكنك الانسحاب بالنقاط التي جمعتها في أي وقت.",
    async run(ctx){
      const st = ctx.stage, D = ctx.D;
      /* اختيار النسخة */
      const ver = await new Promise(res => { st.innerHTML = `<div class="mi-pick glass"><h3>اختر نسخة المسابقة</h3><button class="btn pri" data-v="s">النسخة القصيرة: ${ar(12)} سؤالًا (حصة سريعة)</button><button class="btn" data-v="l">النسخة الممتدة: ${ar(15)} سؤالًا من بنك يصل إلى ${ar(35)} سؤالًا متدرّج الصعوبة</button></div>`; st.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>res(b.dataset.v)); });
      const LAD = ver==="l" ? LAD15 : LAD12, SAFE = ver==="l" ? [4,9] : [3,7];
      let pool = S.shuffle(D.mcq).slice(0, ver==="l"?35:Math.max(14,LAD.length+2)).map(A.shufQ); pool = A.graded(pool);
      /* توزيع الأسئلة على السلّم حسب الصعوبة */
      const qs = []; const used = new Set(); for(let k=0;k<LAD.length;k++){ const want = 1+Math.floor(k*4/LAD.length); let c = pool.find(q=>!used.has(q) && q.lv===want) || pool.find(q=>!used.has(q) && q.lv>=want) || pool.find(q=>!used.has(q)); if(!c) break; used.add(c); qs.push(c); }
      if(qs.length<3) throw new Error("لا توجد أسئلة كافية لهذه المسابقة");
      const L = qs.length, ladder = LAD.slice(LAD.length-L);
      st.innerHTML = `<div class="mil"><div class="mi-main"><div class="mi-spot"><i style="left:15%"></i><i style="left:45%;animation-delay:-1.5s"></i><i style="left:75%;animation-delay:-3s"></i><div class="mi-logo"><b>؟</b></div></div><div class="mi-life"><button data-l="5" title="حذف إجابتين">٥٠:٥٠</button><button data-l="a" title="سؤال الجمهور">👥</button><button data-l="p" title="الاتصال بصديق">📞</button><button data-l="w" title="انسحاب">🏳</button></div><div class="mi-q"></div><div class="mi-o"></div><div class="mi-x"></div></div><ol class="mi-lad">${ladder.map((v,i)=>`<li class="${SAFE.includes(i)?"safe":""}"><span>${ar(i+1)}</span><b>${ar(v.toLocaleString("en"))}</b></li>`).join("")}</ol></div>`;
      const hud = A.hud(st, ctx, { total:L }), qel = st.querySelector(".mi-q"), oel = st.querySelector(".mi-o"), xel = st.querySelector(".mi-x"), lad = st.querySelectorAll(".mi-lad li");
      const sc = A.scorer(); let lvl = 0, used5 = false, usedA = false, usedP = false, cur = null, lock = false;
      const safeAt = () => { let s = 0; SAFE.forEach(i=>{ if(lvl>i) s = ladder[i]; }); return s; };
      const finish = (won, banked, title) => { sc.pts = banked; A.end(ctx, { ok:sc.ok, bad:sc.bad, total:sc.ok+sc.bad, pts:banked, log:sc.log, fast:sc.mf, stage:ar(lvl)+" / "+ar(L), champ:won, title }); };
      const show = () => { cur = qs[lvl]; lock = false; xel.innerHTML = ""; hud.prog(lvl+1); hud.score(lvl?ladder[lvl-1]:0);
        lad.forEach((li,i)=>{ li.classList.toggle("cur", i===lvl); li.classList.toggle("done", i<lvl); });
        qel.textContent = cur.q; oel.innerHTML = cur.o.map((t,i)=>`<button data-i="${i}"><span>${A.LET[i]}:</span>${esc(t)}</button>`).join(""); S.sound.tone(330,.3,"sine",.06);
        oel.querySelectorAll("button").forEach(b => b.onclick = () => pick(+b.dataset.i)); };
      const pick = async i => { if(lock) return; lock = true; const btn = oel.querySelector(`[data-i="${i}"]`);
        oel.querySelectorAll("button").forEach(b=>b.classList.remove("sel")); btn.classList.add("sel");
        const sure = await new Promise(res => { xel.innerHTML = `<div class="mi-bar"><span>هل هذه إجابتك النهائية؟</span><button class="btn pri sm y">نعم، إجابة نهائية</button><button class="btn sm n">لا، سأغيّر</button></div>`; xel.querySelector(".y").onclick = () => res(true); xel.querySelector(".n").onclick = () => res(false); });
        if(!sure){ btn.classList.remove("sel"); xel.innerHTML = ""; lock = false; return; }
        xel.innerHTML = `<p class="mute" style="text-align:center">لحظة ترقّب…</p>`; susp(); await A.sleep(1900); if(!ctx.alive()) return;
        const ok = i===cur.a; sc.add(cur, ok, 0, i, 1); oel.querySelector(`[data-i="${cur.a}"]`).classList.add("ok"); if(!ok) btn.classList.add("no");
        if(ok){ S.sound.win(); lvl++; xel.innerHTML = `<div class="aq-f good"><b>إجابة صحيحة! رصيدك ${ar(ladder[lvl-1].toLocaleString("en"))} نقطة</b>${cur.x?`<p>${esc(cur.x)}</p>`:""}<button class="btn pri nx">${lvl>=L?"استلم الجائزة الكبرى":"السؤال التالي"}</button></div>`;
          xel.querySelector(".nx").onclick = () => { if(lvl>=L){ A.confetti(st, 200); finish(true, ladder[L-1], "بطل مليونير العلوم!"); } else show(); }; }
        else { S.sound.bad(); const bank = safeAt(); xel.innerHTML = `<div class="aq-f bad"><b>للأسف، ليست هذه</b>${cur.w&&cur.w[i]?`<p>${esc(cur.w[i])}</p>`:""}<p class="x2">الصحيحة: <b>${esc(cur.o[cur.a])}</b>${cur.x?`. ${esc(cur.x)}`:""}</p><p>تخرج بنقاط الأمان: <b>${ar(bank.toLocaleString("en"))}</b></p><button class="btn pri nx">النتيجة</button></div>`;
          xel.querySelector(".nx").onclick = () => finish(false, bank, "انتهت المسابقة"); } };
      st.querySelectorAll(".mi-life button").forEach(b => b.onclick = async () => { if(lock && b.dataset.l!=="w") return; const l = b.dataset.l;
        if(l==="5" && !used5){ used5 = true; b.disabled = true; S.sound.whoosh(); S.shuffle([0,1,2,3].filter(i=>i!==cur.a)).slice(0,2).forEach(i=>{ const e = oel.querySelector(`[data-i="${i}"]`); if(e) e.disabled = true; }); }
        if(l==="p" && !usedP){ usedP = true; b.disabled = true; const hint = cur.hint || (cur._src && cur._src.hint); S.dialog(`<h3>📞 الاتصال بصديق</h3><p class="mute">صديقك هنا تلميح علمي من بنك الأسئلة، وليس إجابة جاهزة.</p><p style="font-size:1.1rem">«${esc(hint || "فكّر في التعريف الدقيق للمفهوم، واستبعد الخيار الذي يناقض ما درسته.")}»</p>`, { label:"الاتصال بصديق" }); }
        if(l==="a" && !usedA){ usedA = true; b.disabled = true;
          S.dialog(`<h3>👥 سؤال الجمهور</h3><p>اطلب من طلاب الصف رفع أيديهم لكل خيار، واكتب عدد الأصوات:</p><div class="ar-row">${cur.o.map((t,i)=>`<label>${A.LET[i]} <input type="number" min="0" max="60" class="field av" data-i="${i}" style="width:70px" ${oel.querySelector(`[data-i="${i}"]`).disabled?"disabled":""}></label>`).join("")}</div><div class="acts"><button class="btn pri real">اعرض تصويت الصف</button><button class="btn est">لا يوجد صف: اعرض تقديرًا</button></div><div class="mi-aud"></div><p class="mute note"></p>`, { label:"سؤال الجمهور", mount:el=>{
            const draw = (v, est) => { const tot = v.reduce((a,b)=>a+b,0)||1; el.querySelector(".mi-aud").innerHTML = v.map((n,i)=>`<div><small>${ar(Math.round(100*n/tot))}٪</small><i style="height:${Math.round(100*n/tot)}px"></i><span>${A.LET[i]}</span></div>`).join(""); el.querySelector(".note").textContent = est ? "هذا تقدير آلي تقريبي يميل إلى الإجابة الصحيحة في الأسئلة السهلة، وليس تصويتًا حقيقيًا." : "هذا تصويت طلاب الصف الحقيقي."; };
            el.querySelector(".real").onclick = () => draw(Array.from(el.querySelectorAll(".av")).map(i=>Math.max(0,+i.value||0)), false);
            el.querySelector(".est").onclick = () => { const conf = [0,.7,.55,.42,.35][cur.lv]||.45; const v = cur.o.map((_,i)=>{ if(oel.querySelector(`[data-i="${i}"]`).disabled) return 0; return i===cur.a ? conf*100 : (1-conf)*100*Math.random(); }); draw(v, true); };
          } }); }
        if(l==="w"){ const bank = lvl?ladder[lvl-1]:0; S.dialog(`<h3>الانسحاب</h3><p>ستخرج بـ <b>${ar(bank.toLocaleString("en"))}</b> نقطة. هل تنسحب؟</p><div class="acts"><button class="btn pri wy" data-v>نعم، أنسحب</button><button class="btn" data-v>أكمل اللعب</button></div>`, { label:"الانسحاب", mount:el=>{ el.querySelector(".wy").addEventListener("click", ()=>{ lock = true; finish(false, bank, "انسحبت بنقاطك"); }); } }); }
      });
      show();
    }
  };
})();
