/* ===== النواة: تخزين، توجيه، أرقام عربية، صوت، حوارات ===== */
(function(){
  const S = window.SCI = { lessons:{}, banks:{}, illus:{}, sims:{}, pages:{}, loaded:{} };
  const PFX = "sci7s:";

  /* التخزين المحلي الآمن — قد يكون غير متاح أو يرمي خطأ */
  S.store = {
    get(k, d){ try{ const v = localStorage.getItem(PFX+k); return v==null ? d : JSON.parse(v); }catch(e){ return d; } },
    set(k, v){ try{ localStorage.setItem(PFX+k, JSON.stringify(v)); return true; }catch(e){ S.toast("تعذّر الحفظ في هذا المتصفح"); return false; } },
    del(k){ try{ localStorage.removeItem(PFX+k); }catch(e){} },
    keys(){ const o=[]; try{ for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(k.startsWith(PFX)) o.push(k.slice(PFX.length)); } }catch(e){} return o; },
    /* نسخ احتياطي واستعادة — الأسماء والدرجات تبقى على هذا الجهاز فقط */
    backup(){ const o={}; S.store.keys().forEach(k=>o[k]=S.store.get(k)); return { app:"sci7", v:CUR.version, at:new Date().toLocaleString("ar-BH"), data:o }; },
    restore(obj){ if(!obj||obj.app!=="sci7"||!obj.data) throw new Error("ملف غير صالح"); Object.keys(obj.data).forEach(k=>S.store.set(k,obj.data[k])); }
  };

  /* الأرقام الهندية في النص المعروض فقط */
  const AD = "٠١٢٣٤٥٦٧٨٩";
  S.ar = x => String(x).replace(/[0-9]/g, d => AD[d]);
  S.en = x => String(x).replace(/[٠-٩]/g, d => AD.indexOf(d));
  S.esc = s => String(s==null?"":s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  S.$ = (q, r=document) => r.querySelector(q);
  S.$$ = (q, r=document) => Array.from(r.querySelectorAll(q));
  S.shuffle = a => { a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
  S.lessonMeta = id => CUR.lessons.find(l=>l.id===id);
  S.unitMeta = n => CUR.units.find(u=>u.n===n);

  /* تحميل ملفات الدرس عند الحاجة فقط (يعمل من رابط ومن ملف محلي) */
  S.load = src => new Promise((res, rej) => {
    if(S.loaded[src]) return res();
    const s = document.createElement("script");
    s.src = src; s.onload = () => { S.loaded[src]=1; res(); };
    s.onerror = () => rej(new Error("تعذّر تحميل "+src));
    document.body.appendChild(s);
  });
  S.loadLesson = async id => {
    await S.load("data/"+id+".js");
    await S.load("gm/"+id+".js");
    if(!(S.lessons[id]||{}).lite){ try{ await S.load("illus/"+id+".js"); }catch(e){} }
    return S.lessons[id];
  };
  /* بنوك الدروس: قائمة الدروس التي لها بنك أسئلة وواجبان في CUR.banks */
  S.hasBank = id => (window.CUR.banks||[]).indexOf(id) >= 0;
  S.loadBank = async id => { await S.load("gm/"+id+".js"); return S.banks[id]; };
  S.loadAllBanks = async () => { const ids = (window.CUR.banks||[]); await Promise.all(ids.map(i=>S.loadBank(i).catch(()=>null))); return ids.filter(i=>S.banks[i]); };

  /* الصوت: يُولَّد بالمتصفح، لا ملفات */
  let ac = null;
  S.sound = {
    on: S.store.get("sound", true),
    tone(f, d, type="sine", g=.12, when=0){
      if(!S.sound.on) return;
      try{
        ac = ac || new (window.AudioContext||window.webkitAudioContext)();
        const t = ac.currentTime + when, o = ac.createOscillator(), v = ac.createGain();
        o.type = type; o.frequency.setValueAtTime(f, t);
        v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0001, t + d);
        o.connect(v).connect(ac.destination); o.start(t); o.stop(t + d);
      }catch(e){}
    },
    ok(){ this.tone(660,.12,"triangle"); this.tone(990,.22,"triangle",.12,.1); },
    bad(){ this.tone(220,.25,"sawtooth",.07); },
    pop(){ this.tone(520,.08,"square",.06); },
    whoosh(){ if(!S.sound.on) return; try{ ac = ac || new (window.AudioContext||window.webkitAudioContext)(); const t=ac.currentTime, o=ac.createOscillator(), v=ac.createGain(); o.type="sine"; o.frequency.setValueAtTime(180,t); o.frequency.exponentialRampToValueAtTime(720,t+.22); v.gain.setValueAtTime(.05,t); v.gain.exponentialRampToValueAtTime(.0001,t+.3); o.connect(v).connect(ac.destination); o.start(t); o.stop(t+.32);}catch(e){} },
    win(){ [523,659,784,1046].forEach((f,i)=>this.tone(f,.25,"triangle",.1,i*.12)); },
    tick(){ this.tone(880,.05,"square",.04); }
  };

  /* إشعار قصير */
  let tt;
  S.toast = msg => { const t = S.$("#toast"); if(!t) return; t.textContent = msg; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(()=>t.classList.remove("on"), 2600); };

  /* نافذة حوار (بديل confirm/alert المحظورة في إطار العرض) */
  S.dialog = (html, opts={}) => new Promise(res => {
    const m = S.$("#modal");
    m.innerHTML = `<div class="dlg" role="dialog" aria-modal="true" aria-label="${S.esc(opts.label||"نافذة")}"><button class="x" data-x aria-label="إغلاق">×</button>${html}</div>`;
    m.hidden = false;
    const prev = document.activeElement;
    const close = v => { m.hidden = true; m.innerHTML = ""; document.removeEventListener("keydown", kd, true); if(prev&&prev.focus) prev.focus(); res(v); };
    const kd = e => { if(e.key==="Escape"){ e.stopPropagation(); close(null); } };
    document.addEventListener("keydown", kd, true);
    m.onclick = e => { if(e.target===m || e.target.closest("[data-x]")) close(null); const b = e.target.closest("[data-v]"); if(b) close(b.dataset.v); };
    if(opts.mount) opts.mount(m.firstChild, close);
    const f = m.querySelector("[autofocus],input,button.btn,button");
    if(f) setTimeout(()=>f.focus(), 30);
  });
  S.confirm = (msg, yes="نعم", no="إلغاء") => S.dialog(`<h3>${S.esc(msg)}</h3><div class="acts"><button class="btn warm" data-v="1">${S.esc(yes)}</button><button class="btn" data-v="0">${S.esc(no)}</button></div>`).then(v=>v==="1");

  /* تجزئة بملح لرمز المعلم (ليست حماية حقيقية للدرجات — انظر صفحة الخصوصية) */
  S.hash = async (txt, salt) => {
    try{ const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(salt+":"+txt)); return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,"0")).join(""); }
    catch(e){ let h=5381; const s=salt+":"+txt; for(let i=0;i<s.length;i++) h=((h<<5)+h+s.charCodeAt(i))|0; return "d"+(h>>>0).toString(16); }
  };
  /* بصمة قصيرة لبطاقة النتيجة تكشف التعديل اليدوي العابر فقط */
  S.sig = s => { let h=2166136261; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return (h>>>0).toString(36).slice(-4).toUpperCase(); };

  /* أسماء الطلاب: تُستورد من ملف CSV يختاره المعلم وتُحفظ في هذا الجهاز فقط */
  S.roster = {
    all(){ return S.store.get("roster", {}); },
    of(sec){ return (S.roster.all()[sec] || []); },
    save(obj){ S.store.set("roster", obj); },
    parseCSV(txt){
      const out = {}; let n = 0;
      txt.replace(/^﻿/,"").split(/\r?\n/).forEach(line => {
        if(!line.trim()) return;
        const cells = line.split(/[\t,;]/).map(c=>c.trim()).filter(Boolean);
        if(cells.length<2) return;
        const name = cells[0]; let sec = cells[1];
        sec = S.ar(sec.replace(/\s+/g,""));
        if(!/ع/.test(sec) || /^الاسم/.test(name)) return;
        (out[sec] = out[sec] || []).push(name); n++;
      });
      return { out, n };
    }
  };

  /* المسارات: #name فقط (قيد بيئة النشر) */
  S.route = () => {
    const h = (location.hash||"#home").slice(1) || "home";
    const [page, ...args] = h.split("-");
    return { page, args, raw:h };
  };
  S.go = h => { if(location.hash === "#"+h) window.dispatchEvent(new HashChangeEvent("hashchange")); else location.hash = h; };

  /* تفضيلات العرض: حجم الخط، التباين، خط عسر القراءة، الحركة */
  S.prefs = {
    load(){ const p = S.store.get("prefs", {}); const r = document.documentElement;
      if(p.fs) r.style.setProperty("--fs", p.fs+"px");
      r.dataset.contrast = p.hc ? "high" : ""; r.dataset.font = p.dys ? "dys" : ""; r.dataset.motion = p.motion===false ? "off" : "";
      return p; },
    save(p){ S.store.set("prefs", p); S.prefs.load(); }
  };
})();
