/* رسوم ومحاكاة الدرس L01 — أشكال الشحنات على غرار الكتاب: الموجب كرة برتقالية، السالب كرة حمراء، أسهم المجال زرقاء */
(function(){
  const S = window.SCI, ar = S.ar, esc = S.esc;

  /* تدرجات مشتركة تُحقن مرة واحدة في الصفحة */
  if(!document.getElementById("defsL01")){
    const d = document.createElement("div");
    d.innerHTML = `<svg id="defsL01" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
      <radialGradient id="gP" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#ffd7a3"/><stop offset=".45" stop-color="#ff8a1f"/><stop offset="1" stop-color="#c14d00"/></radialGradient>
      <radialGradient id="gN" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#ffb3b8"/><stop offset=".45" stop-color="#ef3b46"/><stop offset="1" stop-color="#8e0d18"/></radialGradient>
      <radialGradient id="gZ" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#dfe6ff"/><stop offset=".5" stop-color="#6f7fb8"/><stop offset="1" stop-color="#2f3a6b"/></radialGradient>
      <radialGradient id="gGlow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#3fd8ff" stop-opacity=".55"/><stop offset="1" stop-color="#3fd8ff" stop-opacity="0"/></radialGradient>
      <linearGradient id="gCu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb07a"/><stop offset=".5" stop-color="#c8662d"/><stop offset="1" stop-color="#7a3512"/></linearGradient>
      <linearGradient id="gPl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6f2ff"/><stop offset=".5" stop-color="#9fc3e8"/><stop offset="1" stop-color="#5f84ad"/></linearGradient>
      <marker id="arB" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#1d8bff"/></marker>
      <marker id="arC" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#3fd8ff"/></marker>
      <marker id="arG" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#ffd34d"/></marker>
    </defs></svg>`;
    document.body.appendChild(d.firstChild);
  }

  /* كرة شحنة */
  const sign = (x,y,r,s) => s==="p"
    ? `<rect x="${x-r*.45}" y="${y-r*.11}" width="${r*.9}" height="${r*.22}" rx="${r*.08}" fill="#4a1a00"/><rect x="${x-r*.11}" y="${y-r*.45}" width="${r*.22}" height="${r*.9}" rx="${r*.08}" fill="#4a1a00"/>`
    : s==="n" ? `<rect x="${x-r*.45}" y="${y-r*.11}" width="${r*.9}" height="${r*.22}" rx="${r*.08}" fill="#fff"/>` : "";
  const ch = (x,y,r,s,cls="") => `<g class="chg ${cls}" data-t="${s}"><circle cx="${x}" cy="${y}" r="${r}" fill="url(#g${s==="p"?"P":s==="n"?"N":"Z"})"/>${sign(x,y,r,s)}</g>`;
  const arrow = (x1,y1,x2,y2,c="#1d8bff",w=6,m="arB") => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" marker-end="url(#${m})"/>`;

  const I = S.illus.L01 = {};

  /* ---------- خلفية الدرس ---------- */
  I.bg = () => { let s = ""; const pts = [[8,18,"p"],[22,80,"n"],[90,12,"n"],[78,88,"p"],[50,94,"p"],[96,52,"n"],[4,55,"p"]];
    pts.forEach(([x,y,t],i)=>{ s += `<g style="animation:drift ${14+i*3}s ease-in-out ${-i*2}s infinite alternate">${ch(x*16,y*9,10+i%3*4,t)}</g>`; });
    return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><style>@keyframes drift{to{transform:translate(30px,-26px)}}</style><g opacity=".5" stroke="#3fd8ff" stroke-width="1" fill="none" stroke-dasharray="4 10">${[0,1,2,3,4].map(i=>`<path d="M-50 ${150+i*160} C 400 ${60+i*170}, 1100 ${260+i*140}, 1650 ${120+i*170}"/>`).join("")}</g>${s}</svg>`; };

  /* ---------- مشهد القصة: ظهيرة صيف ومكيفات متوقفة ---------- */
  I.sceneCity = () => { const b = []; let x = 0; const H = [300,420,260,520,360,460,300,560,340,440,280,500,380];
    H.forEach((h,i)=>{ const w = 110 + (i%3)*24; b.push(`<rect x="${x}" y="${900-h}" width="${w}" height="${h}" fill="#1c1030"/>`);
      for(let r=0;r<Math.floor(h/70)-1;r++) for(let c=0;c<Math.floor(w/40);c++) b.push(`<rect x="${x+12+c*38}" y="${900-h+24+r*66}" width="18" height="26" fill="#2b1a45"/>`);
      if(i%2===0) b.push(`<g transform="translate(${x+w-56} ${900-h+60})"><rect width="44" height="30" rx="4" fill="#4a3a63"/><g stroke="#2b1a45" stroke-width="2">${[8,14,20,26,32].map(k=>`<line x1="${k+2}" y1="6" x2="${k+2}" y2="24"/>`).join("")}</g><circle cx="40" cy="6" r="3" fill="#ef3b46"/></g>`);
      x += w + 6; });
    return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="hot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb347"/><stop offset=".45" stop-color="#ff6a3d"/><stop offset="1" stop-color="#5a1546"/></linearGradient><radialGradient id="sun" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff6d6"/><stop offset=".3" stop-color="#ffe08a"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient></defs><rect width="1600" height="900" fill="url(#hot)"/><circle cx="300" cy="200" r="260" fill="url(#sun)"/><circle cx="300" cy="200" r="70" fill="#fff7dc"/><g opacity=".25" fill="none" stroke="#fff" stroke-width="3">${[0,1,2].map(i=>`<path d="M${700+i*300} 640 q 20 -30 0 -60 q -20 -30 0 -60" style="animation:haze 3s ${i*.6}s ease-in-out infinite"/>`).join("")}</g><style>@keyframes haze{50%{transform:translateY(-14px);opacity:.4}}</style><g transform="translate(560 0)">${b.join("")}</g><rect y="880" width="1600" height="20" fill="#120a20"/></svg>`; };

  /* ---------- مشهد الغلاف: ذرة متوهجة ومجال ---------- */
  I.sceneCover = () => { const rays = Array.from({length:24},(_,i)=>{ const a=i*Math.PI/12, r1=190, r2=330; return arrow(380+Math.cos(a)*r1, 450+Math.sin(a)*r1, 380+Math.cos(a)*r2, 450+Math.sin(a)*r2, "#3fd8ff", 3, "arC"); }).join("");
    return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMinYMid slice"><style>@keyframes spin{to{transform:rotate(360deg)}}.orb{transform-origin:380px 450px}</style><circle cx="380" cy="450" r="360" fill="url(#gGlow)"/><g opacity=".7">${rays}</g>${nucleus(380,450,1.6)}${[0,60,120].map((r,i)=>`<g transform="rotate(${r} 380 450)"><ellipse cx="380" cy="450" rx="250" ry="88" fill="none" stroke="#9fe9ff" stroke-width="2.5" opacity=".75"/><g class="orb" style="animation:spin ${6+i*2}s linear infinite">${ch(630,450,20,"n")}</g></g>`).join("")}</svg>`; };

  function nucleus(cx,cy,k=1){ const pts=[[0,0,"p"],[-22,-14,"z"],[22,-12,"p"],[-14,20,"p"],[16,22,"z"],[0,-30,"z"],[-30,6,"z"],[30,8,"p"],[4,4,"p"],[-6,-6,"z"]];
    return pts.map(([x,y,t])=>ch(cx+x*k,cy+y*k,17*k,t)).join(""); }

  /* ---------- رموز الشيفرة ---------- */
  const sym = { p:`<svg viewBox="0 0 40 40">${ch(20,20,16,"p")}</svg>`, n:`<svg viewBox="0 0 40 40">${ch(20,20,16,"n")}</svg>`, z:`<svg viewBox="0 0 40 40">${ch(20,20,16,"z")}</svg>`,
    bolt:`<svg viewBox="0 0 40 40"><path d="M23 3 8 23h10l-3 14 17-22H21z" fill="#ffd34d"/></svg>`,
    bal:`<svg viewBox="0 0 40 40"><ellipse cx="20" cy="16" rx="12" ry="14" fill="#ffd23f"/><path d="M20 30l-3 4h6z" fill="#e0a800"/><path d="M20 34q-3 3 0 6" stroke="#fff" fill="none" stroke-width="1.5"/></svg>`,
    fld:`<svg viewBox="0 0 40 40">${[0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4;return arrow(20+Math.cos(a)*7,20+Math.sin(a)*7,20+Math.cos(a)*17,20+Math.sin(a)*17,"#3fd8ff",2.4,"arC");}).join("")}<circle cx="20" cy="20" r="5" fill="#ff8a1f"/></svg>`,
    wire:`<svg viewBox="0 0 40 40"><path d="M4 28c8-16 14 8 22-6s8-6 10-6" stroke="#c8662d" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`,
    atom:`<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="4" fill="#ff8a1f"/>${[0,60,120].map(r=>`<ellipse cx="20" cy="20" rx="16" ry="6" fill="none" stroke="#3fd8ff" stroke-width="1.8" transform="rotate(${r} 20 20)"/>`).join("")}</svg>` };
  I.cipherKey = [ {sym:sym.p,ch:"ا"},{sym:sym.n,ch:"ل"},{sym:sym.z,ch:"ش"},{sym:sym.bolt,ch:"ح"},{sym:sym.bal,ch:"ن"},{sym:sym.fld,ch:"ت"},{sym:sym.wire,ch:"م"},{sym:sym.atom,ch:"ك"} ];
  I.cipherCode = ["p","n","z","bolt","bal","p","fld"].map((k,i)=>({ sym:sym[k], ch:"الشحنات"[i] }));

  /* ---------- أيقونات البطاقات ---------- */
  I.icons = {
    eq: () => `<svg viewBox="0 0 40 40">${ch(13,20,9,"p")}${ch(27,20,9,"n")}</svg>`,
    plus: () => `<svg viewBox="0 0 40 40">${ch(20,20,15,"p")}</svg>`,
    minus: () => `<svg viewBox="0 0 40 40">${ch(20,20,15,"n")}</svg>`,
    attract: () => `<svg viewBox="0 0 40 40">${ch(9,20,8,"p")}${ch(31,20,8,"n")}${arrow(17,20,20,20,"#1d8bff",2.5)}${arrow(23,20,20.5,20,"#1d8bff",2.5)}</svg>`,
    repelp: () => `<svg viewBox="0 0 40 40">${ch(13,20,7,"p")}${ch(27,20,7,"p")}${arrow(6,20,1,20,"#1d8bff",2.5)}${arrow(34,20,39,20,"#1d8bff",2.5)}</svg>`,
    repeln: () => `<svg viewBox="0 0 40 40">${ch(13,20,7,"n")}${ch(27,20,7,"n")}${arrow(6,20,1,20,"#1d8bff",2.5)}${arrow(34,20,39,20,"#1d8bff",2.5)}</svg>`,
    q: () => `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="none" stroke="#ffd34d" stroke-width="3"/><path d="M15 15a5 5 0 1 1 7 4.6c-1.4.6-2 1.4-2 2.9v1" stroke="#ffd34d" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="20" cy="29" r="2" fill="#ffd34d"/></svg>`,
    field: () => sym.fld,
    eye: () => `<svg viewBox="0 0 40 40"><path d="M3 20s6-11 17-11 17 11 17 11-6 11-17 11S3 20 3 20z" fill="none" stroke="#3fd8ff" stroke-width="2.6"/><circle cx="20" cy="20" r="5" fill="#3fd8ff"/><line x1="6" y1="34" x2="34" y2="6" stroke="#ff5a74" stroke-width="3"/></svg>`,
    cond: () => `<svg viewBox="0 0 40 40"><rect x="2" y="13" width="36" height="14" rx="7" fill="url(#gCu)"/>${[8,18,28].map(x=>`<circle cx="${x}" cy="20" r="3" fill="#ef3b46"/>`).join("")}${arrow(12,7,30,7,"#ffd34d",2,"arG")}</svg>`,
    ins: () => `<svg viewBox="0 0 40 40"><rect x="2" y="13" width="36" height="14" rx="7" fill="url(#gPl)"/>${[8,18,28].map(x=>`<circle cx="${x}" cy="20" r="3.4" fill="none" stroke="#3a4d7a" stroke-width="1.4"/><circle cx="${x+3}" cy="20" r="1.8" fill="#ef3b46"/>`).join("")}<line x1="10" y1="5" x2="30" y2="9" stroke="#ff5a74" stroke-width="2.4"/></svg>`
  };

  /* ---------- جسم بعدد محدد من الموجب والسالب ---------- */
  const body = (p,e,w=300,h=200) => { const n = p+e, cols = Math.ceil(Math.sqrt(n*1.6)), rows = Math.ceil(n/cols), cw = (w-40)/cols, rh = (h-40)/rows, r = Math.min(cw,rh)*.34;
    const mix = []; let a=0,b=0; while(a<p||b<e){ if(a<p) mix.push("p"),a++; if(b<e) mix.push("n"),b++; }
    return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="جسم عليه ${ar(p)} شحنة موجبة و${ar(e)} شحنة سالبة"><rect x="6" y="6" width="${w-12}" height="${h-12}" rx="26" fill="#f3f6ff" stroke="#c7d0ee" stroke-width="4"/>${mix.map((t,i)=>ch(26+cw/2+(i%cols)*cw, 26+rh/2+Math.floor(i/cols)*rh, r, t)).join("")}</svg>`; };
  [[4,4],[5,3],[3,5],[6,6],[6,4],[2,4],[4,6]].forEach(([p,e])=>{ I[`body_${p}_${e}`] = () => body(p,e); });

  /* ---------- الميزان: متعادل، موجب، سالب ---------- */
  const scale = (x, tilt, lp, rn, label, col) => { const bx=x, by=80, L=82, dy=Math.sin(tilt)*L;
    const lpY = by-dy+48, rpY = by+dy+48;
    const balls = (cx,cy,n,t) => Array.from({length:n},(_,i)=>ch(cx-((n-1)*9.5)+i*19, cy-9, 9, t)).join("");
    return `<g><rect x="${bx-6}" y="${by}" width="12" height="150" rx="5" fill="#8b5a2b"/><rect x="${bx-55}" y="${by+148}" width="110" height="16" rx="8" fill="#6b4220"/><circle cx="${bx}" cy="${by}" r="9" fill="#6b4220"/>
      <line x1="${bx-L}" y1="${by-dy}" x2="${bx+L}" y2="${by+dy}" stroke="#8b5a2b" stroke-width="9" stroke-linecap="round"/>
      <line x1="${bx-L}" y1="${by-dy}" x2="${bx-L}" y2="${lpY}" stroke="#a37a4e" stroke-width="2"/><line x1="${bx+L}" y1="${by+dy}" x2="${bx+L}" y2="${rpY}" stroke="#a37a4e" stroke-width="2"/>
      <path d="M${bx-L-52} ${lpY} h104 q-12 20 -52 20 q-40 0 -52 -20z" fill="#c9905a"/><path d="M${bx+L-52} ${rpY} h104 q-12 20 -52 20 q-40 0 -52 -20z" fill="#c9905a"/>
      ${balls(bx+L, rpY, lp, "p")}${balls(bx-L, lpY, rn, "n")}
      <text x="${bx}" y="${by+200}" text-anchor="middle" font-size="25" font-weight="700" fill="${col}">${label}</text></g>`; };
  I.balance3 = () => `<svg viewBox="0 0 900 300" role="img" aria-label="ثلاثة موازين: متعادل، موجب، سالب">${scale(150,0,4,4,"متعادل: موجب = سالب","#2c3a70")}${scale(450,.16,5,3,"موجب: فقد إلكترونات","#c14d00")}${scale(750,-.16,3,5,"سالب: اكتسب إلكترونات","#b3121f")}<text x="450" y="22" font-size="18" fill="#5b648c" text-anchor="middle">الكفة اليمنى: الشحنات الموجبة · الكفة اليسرى: الشحنات السالبة</text></svg>`;

  /* ---------- أزواج الشحنات (للمطابقة) ---------- */
  const pair = (a,b,att,gap=150) => { const cx=200, x1=cx+gap/2, x2=cx-gap/2;
    const arr = att ? arrow(x1-30,45,x1-58,45)+arrow(x2+30,45,x2+58,45) : arrow(x1+30,45,x1+70,45)+arrow(x2-30,45,x2-70,45);
    return `<svg viewBox="0 0 400 90">${ch(x1,45,26,a)}${ch(x2,45,26,b)}${arr}</svg>`; };
  I.pair_pn = () => pair("p","n",true); I.pair_pp = () => pair("p","p",false); I.pair_nn = () => pair("n","n",false);
  I.pair_close = () => `<svg viewBox="0 0 400 90">${ch(235,45,26,"p")}${ch(165,45,26,"n")}${arrow(207,45,200,45,"#1d8bff",9)}${arrow(193,45,200.5,45,"#1d8bff",9)}${arrow(330,45,280,45,"#9aa6c8",3)}${arrow(70,45,120,45,"#9aa6c8",3)}</svg>`;

  /* ---------- المواد ---------- */
  I.m_copper = () => `<svg viewBox="0 0 160 100"><path d="M10 70c20-50 40 30 60-10s40 20 60-20" stroke="url(#gCu)" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M10 70c20-50 40 30 60-10s40 20 60-20" stroke="#ffd2b0" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/></svg>`;
  I.m_gold = () => `<svg viewBox="0 0 160 100"><defs><linearGradient id="au" x1="0" x2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="#e3b230"/><stop offset="1" stop-color="#9b6d00"/></linearGradient></defs><ellipse cx="80" cy="56" rx="44" ry="32" fill="none" stroke="url(#au)" stroke-width="14"/><path d="M68 22l12-14 12 14-12 10z" fill="#bfe8ff" stroke="#7ab8e0" stroke-width="2"/></svg>`;
  I.m_silver = () => `<svg viewBox="0 0 160 100"><defs><linearGradient id="ag" x1="0" x2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#b9c2cf"/><stop offset="1" stop-color="#6d7787"/></linearGradient></defs><ellipse cx="44" cy="50" rx="30" ry="20" fill="url(#ag)"/><rect x="70" y="45" width="80" height="10" rx="5" fill="url(#ag)"/></svg>`;
  I.m_plastic = () => `<svg viewBox="0 0 160 100"><rect x="10" y="34" width="140" height="34" rx="6" fill="#4fc3f7" opacity=".9"/>${Array.from({length:13},(_,i)=>`<line x1="${18+i*10.5}" y1="34" x2="${18+i*10.5}" y2="${i%2?44:50}" stroke="#0b4a6b" stroke-width="2"/>`).join("")}</svg>`;
  I.m_glass = () => `<svg viewBox="0 0 160 100"><path d="M52 10h56l-8 82H60z" fill="#d8f3ff" fill-opacity=".55" stroke="#8fd3f0" stroke-width="4"/><path d="M58 50h44l-3 38H61z" fill="#7fd0ff" opacity=".5"/><line x1="66" y1="18" x2="62" y2="80" stroke="#fff" stroke-width="4" opacity=".8"/></svg>`;
  I.m_wood = () => `<svg viewBox="0 0 160 100"><ellipse cx="40" cy="50" rx="28" ry="20" fill="#b9793a"/><rect x="64" y="45" width="86" height="10" rx="5" fill="#a06328"/><path d="M24 46q16-6 32 0" stroke="#7d4a1a" stroke-width="2" fill="none"/></svg>`;
  I.m_rubber = () => `<svg viewBox="0 0 160 100"><path d="M60 92V52l-14-16a6 6 0 0 1 9-8l9 10V14a6 6 0 0 1 12 0v26-30a6 6 0 0 1 12 0v30-26a6 6 0 0 1 12 0v28-20a6 6 0 0 1 12 0v40q0 18-14 30z" fill="#ffb02e" stroke="#c77a00" stroke-width="3"/></svg>`;

  /* ---------- رسوم الملخص (ثابتة) ---------- */
  I.atomStatic = () => `<svg viewBox="0 0 400 300" role="img" aria-label="ذرة: نواة فيها بروتونات ونيوترونات وحولها إلكترونات"><rect width="400" height="300" rx="20" fill="#0b1236"/>${nucleus(200,150,1)}${[0,60,120].map(r=>`<ellipse cx="200" cy="150" rx="150" ry="52" fill="none" stroke="#9fe9ff" stroke-width="2" transform="rotate(${r} 200 150)" opacity=".7"/>`).join("")}${ch(350,150,13,"n")}${ch(125,85,13,"n")}${ch(125,215,13,"n")}<g font-size="17" fill="#fff" text-anchor="middle"><text x="200" y="290">النواة: بروتونات (+) ونيوترونات</text></g></svg>`;
  I.forces3 = () => `<svg viewBox="0 0 400 300"><rect width="400" height="300" rx="20" fill="#fff"/>${["pn","pp","nn"].map((k,i)=>`<g transform="translate(0 ${10+i*95})">${I["pair_"+k]().replace('<svg viewBox="0 0 400 90">','<g>').replace("</svg>","</g>")}<text x="200" y="88" text-anchor="middle" font-size="16" fill="#2c3a70">${i===0?"مختلفتان تتجاذبان":"متشابهتان تتنافران"}</text></g>`).join("")}</svg>`;
  const fieldPic = (cx,cy,s,R=110) => Array.from({length:16},(_,i)=>{ const a=i*Math.PI/8, r1=34, r2=R; return s==="p" ? arrow(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1,cx+Math.cos(a)*r2,cy+Math.sin(a)*r2,"#1d8bff",4) : arrow(cx+Math.cos(a)*r2,cy+Math.sin(a)*r2,cx+Math.cos(a)*(r1+6),cy+Math.sin(a)*(r1+6),"#1d8bff",4); }).join("") + ch(cx,cy,26,s);
  I.field2 = () => `<svg viewBox="0 0 400 300" role="img" aria-label="المجال حول شحنة موجبة يتجه بعيدًا عنها وحول السالبة نحوها"><rect width="400" height="300" rx="20" fill="#fff"/><g transform="translate(0 -10) scale(.78)">${fieldPic(125,190,"p",110)}${fieldPic(385,190,"n",110)}</g><g font-size="16" fill="#2c3a70" text-anchor="middle"><text x="100" y="285">موجبة: بعيدًا عنها</text><text x="300" y="285">سالبة: نحوها</text></g></svg>`;
  I.condIns = () => `<svg viewBox="0 0 400 300"><rect width="400" height="300" rx="20" fill="#fff"/><rect x="30" y="50" width="340" height="60" rx="30" fill="url(#gCu)"/>${[70,130,190,250,310].map(x=>`<circle cx="${x}" cy="80" r="9" fill="url(#gN)"/>`).join("")}${arrow(110,32,290,32,"#e3a000",4,"arG")}<text x="200" y="135" text-anchor="middle" font-size="17" fill="#7a3512">نحاس: إلكترونات حرة الحركة</text><rect x="30" y="165" width="340" height="60" rx="30" fill="url(#gPl)"/>${[70,130,190,250,310].map(x=>`<circle cx="${x}" cy="195" r="14" fill="none" stroke="#3a4d7a" stroke-width="2"/><circle cx="${x+13}" cy="195" r="7" fill="url(#gN)"/>`).join("")}<text x="200" y="255" text-anchor="middle" font-size="17" fill="#2c4a73">بلاستيك: إلكترونات مرتبطة بذراتها</text></svg>`;

  /* =================== المحاكاة =================== */
  const SM = S.sims.L01 = {};
  const alive = el => el && el.isConnected;
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion==="off";

  /* ١) الذرة التفاعلية + خريطة المفاهيم */
  SM.atom = (el, ctx) => {
    const pt = (r,deg) => [Math.round(r*Math.cos(deg*Math.PI/180)), Math.round(r*Math.sin(deg*Math.PI/180))];
    const ring1 = [0,60,120,180,240,300].map(a=>pt(25,a)), ring2 = [30,102,174,246,318].map(a=>pt(46,a));
    const P = [[0,0], ring1[0], ring1[2], ring1[4], ring2[1], ring2[3]], Z = [ring1[1], ring1[3], ring1[5], ring2[0], ring2[2], ring2[4]];
    const cx = 300, cy = 260;
    const nuc = P.map(([x,y])=>ch(cx+x*1.25,cy+y*1.25,19,"p","pick")).join("") + Z.map(([x,y])=>ch(cx+x*1.25,cy+y*1.25,19,"z","pick")).join("");
    const orbs = [ {rx:120,ry:120,n:2,d:7},{rx:220,ry:200,n:4,d:12} ];
    const eo = orbs.map((o,k)=>`<ellipse cx="${cx}" cy="${cy}" rx="${o.rx}" ry="${o.ry}" fill="none" stroke="#9fe9ff" stroke-width="2" stroke-dasharray="6 8" opacity=".6"/><g class="spin" style="transform-origin:${cx}px ${cy}px;animation:aspin ${o.d}s linear infinite">${Array.from({length:o.n},(_,i)=>{ const a=i*2*Math.PI/o.n+k; return ch(cx+Math.cos(a)*o.rx, cy+Math.sin(a)*o.ry, 16, "n","pick"); }).join("")}</g>`).join("");
    el.innerHTML = `<div class="simg"><div class="sv"><svg viewBox="0 0 600 520" role="img" aria-label="ذرة تفاعلية"><style>@keyframes aspin{to{transform:rotate(360deg)}}.pick{cursor:pointer}.pick:hover circle{stroke:#fff;stroke-width:3}.hl circle{stroke:#ffd34d;stroke-width:4}</style><circle cx="${cx}" cy="${cy}" r="70" fill="url(#gGlow)"/>${eo}${nuc}</svg><div class="legend"><span>${sym.p}بروتون</span><span>${sym.z}نيوترون</span><span>${sym.n}إلكترون</span></div></div>
      <div class="sp"><div class="info glass"><b class="nm">اضغط أي جسيم</b><p class="ds">ابدأ بالكرة البرتقالية داخل النواة.</p></div>
      <div class="cmap"><b>خريطة المفاهيم</b><div class="cm"><span class="node">المادة</span><i>تتكوّن من</i><span class="node">الذرات</span><i>وكل ذرة فيها</i><span class="node">نواة فيها: <span class="node blank" data-k="p">بروتونات <em>؟</em></span> <span class="node blank" data-k="z">نيوترونات <em>؟</em></span></span><i>وحولها</i><span class="node blank" data-k="n">إلكترونات <em>؟</em></span></div></div>
      <div class="count glass"><span>البروتونات: <b>${ar(6)}</b></span><span>الإلكترونات: <b>${ar(6)}</b></span><span class="verdict">العددان متساويان ← الذرة متعادلة</span></div></div></div>`;
    const info = { p:["البروتون","شحنته موجبة (+)، ويوجد داخل النواة.","موجبة"], z:["النيوترون","متعادل الشحنة (لا شحنة له)، ويوجد داخل النواة.","متعادلة"], n:["الإلكترون","شحنته سالبة (−)، ويتحرك حول النواة. كمية شحنته تساوي كمية شحنة البروتون.","سالبة"] };
    const seen = new Set();
    el.querySelectorAll(".pick").forEach(g=>g.addEventListener("click",()=>{ const t=g.dataset.t, d=info[t];
      el.querySelectorAll(".pick").forEach(x=>x.classList.toggle("hl", x.dataset.t===t));
      el.querySelector(".nm").textContent=d[0]; el.querySelector(".ds").textContent=d[1];
      const nd=el.querySelector(`.node[data-k="${t}"]`); if(nd){ nd.classList.remove("blank"); nd.classList.add("k"+t); nd.querySelector("em").textContent=d[2]; }
      S.sound.pop(); seen.add(t); if(seen.size===3 && !el.dataset.done){ el.dataset.done=1; el.querySelector(".count").classList.add("show"); ctx.award(1,"اكتملت خريطة الذرة"); } }));
    if(reduced()) el.querySelectorAll(".spin").forEach(x=>x.style.animation="none");
  };

  /* ٢) مختبر الشحن */
  SM.chargeLab = (el, ctx) => {
    const st = { p:6, e:6, missions:[false,false,false], changed:false };
    el.innerHTML = `<div class="simg"><div class="sv"><svg viewBox="0 0 600 440" class="cl"></svg></div><div class="sp">
      <div class="state glass"><span class="lbl">حالة الجسم</span><b class="stt">متعادل</b><div class="meter"><i></i></div><div class="cnts"><span>موجب: <b class="cp">٦</b></span><span>سالب: <b class="cn">٦</b></span></div></div>
      <div class="btns"><button class="btn pri add">أضف إلكترونًا</button><button class="btn warm rem">انزع إلكترونًا</button><button class="btn addp">أضف بروتونًا</button><button class="btn ghost rst">إعادة</button></div>
      <p class="warnp" hidden></p>
      <ol class="mis"><li data-m="0">اجعل الجسم <b>موجبًا</b></li><li data-m="1">اجعله <b>سالبًا</b> بفرق إلكترونين بالضبط</li><li data-m="2">أعده <b>متعادلًا</b></li></ol></div></div>`;
    const svg = el.querySelector(".cl");
    const draw = () => { const pos = [], R = 26; for(let i=0;i<st.p;i++) pos.push(["p",i]); for(let i=0;i<st.e;i++) pos.push(["n",i]);
      const cols = 6; let h = `<rect x="20" y="20" width="560" height="400" rx="40" fill="#f3f6ff" stroke="#c7d0ee" stroke-width="5"/><text x="300" y="66" text-anchor="middle" font-size="26" fill="#2c3a70" font-weight="700">الجسم</text>`;
      for(let i=0;i<st.p;i++) h += ch(95+i*82, 140, R, "p");
      for(let i=0;i<st.e;i++){ const r = Math.floor(i/cols), c = i%cols; h += `<g class="eIn">${ch(95+c*82, 250+r*80, R, "n")}</g>`; }
      h += `<text x="300" y="412" text-anchor="middle" font-size="18" fill="#5b648c">البروتونات ثابتة في الأعلى · الإلكترونات في الأسفل</text>`;
      svg.innerHTML = h;
      const d = st.p - st.e, stt = el.querySelector(".stt");
      stt.textContent = d===0 ? "متعادل" : d>0 ? `موجب (فقد ${ar(d)} ${d===1?"إلكترونًا":"إلكترونات"})` : `سالب (اكتسب ${ar(-d)} ${d===-1?"إلكترونًا":"إلكترونات"})`;
      stt.className = "stt " + (d===0?"neu":d>0?"pos":"neg");
      el.querySelector(".meter i").style.setProperty("--d", Math.max(-4,Math.min(4,d)));
      el.querySelector(".cp").textContent = ar(st.p); el.querySelector(".cn").textContent = ar(st.e);
      if(d>0) mark(0); if(d===-2) mark(1); if(d===0 && st.missions[0] && st.missions[1]) mark(2);
    };
    const mark = i => { if(st.missions[i]) return; st.missions[i]=true; el.querySelector(`[data-m="${i}"]`).classList.add("done"); S.sound.ok(); if(st.missions.every(Boolean)) ctx.award(2,"أنجزتم مهمات الشحن"); };
    el.querySelector(".add").onclick = () => { if(st.e>=12) return S.toast("يكفي لهذا الجسم"); st.e++; S.sound.pop(); draw(); };
    el.querySelector(".rem").onclick = () => { if(st.e<=0) return; st.e--; S.sound.pop(); draw(); };
    el.querySelector(".addp").onclick = () => { const w = el.querySelector(".warnp"); w.hidden=false; w.innerHTML = "<b>لا يمكن!</b> البروتونات مرتبطة داخل النواة ولا تنتقل عند شحن الأجسام. الذي ينتقل هو الإلكترونات فقط."; S.sound.bad(); };
    el.querySelector(".rst").onclick = () => { st.e=6; st.missions=[false,false,false]; el.querySelectorAll(".mis li").forEach(x=>x.classList.remove("done")); el.querySelector(".warnp").hidden=true; draw(); };
    draw();
  };

  /* ٣) مختبر القوة */
  SM.forceLab = (el, ctx) => {
    const st = { a:"p", b:"n", qa:2, qb:2, d:3, prev:null };
    el.innerHTML = `<div class="simg wide"><div class="sv"><svg viewBox="0 0 900 380" class="fl"></svg></div><div class="sp">
      <div class="state glass"><span class="lbl">نوع القوة</span><b class="ftype">تجاذب</b><span class="lbl">مقدار القوة</span><div class="fbar"><i></i></div><p class="fchg" aria-live="polite">غيّر شيئًا وراقب.</p></div>
      <label class="rng">المسافة بين الجسمين<input type="range" min="1" max="5" step="1" value="3" class="rd"><span><em>قريبة</em><em>بعيدة</em></span></label>
      <label class="rng">كمية شحنة الجسم (أ)<input type="range" min="1" max="3" step="1" value="2" class="ra"><span><em>صغيرة</em><em>كبيرة</em></span></label>
      <label class="rng">كمية شحنة الجسم (ب)<input type="range" min="1" max="3" step="1" value="2" class="rb"><span><em>صغيرة</em><em>كبيرة</em></span></label>
      <p class="mute">اضغط أي كرة لتبديل نوع شحنتها.</p></div></div>`;
    const svg = el.querySelector(".fl");
    const draw = () => { const gap = 110 + st.d*70, cx = 450, xa = cx + gap/2, xb = cx - gap/2, ra = 24+st.qa*10, rb = 24+st.qb*10;
      const F = st.qa*st.qb/(st.d*st.d), Fm = 9, L = 18 + 150*Math.min(1,F/Fm*1.4), att = st.a!==st.b;
      const aw = att ? arrow(xa-ra-6,190,xa-ra-6-L,190,"#1d8bff",10)+arrow(xb+rb+6,190,xb+rb+6+L,190,"#1d8bff",10) : arrow(xa+ra+6,190,xa+ra+6+L,190,"#1d8bff",10)+arrow(xb-rb-6,190,xb-rb-6-L,190,"#1d8bff",10);
      svg.innerHTML = `<rect width="900" height="380" rx="28" fill="#f3f6ff"/><line x1="${xb}" y1="300" x2="${xa}" y2="300" stroke="#9aa6c8" stroke-width="3" stroke-dasharray="8 8"/><text x="${cx}" y="335" text-anchor="middle" font-size="22" fill="#5b648c">المسافة</text>${aw}<g class="ka" style="cursor:pointer">${ch(xa,190,ra,st.a)}</g><g class="kb" style="cursor:pointer">${ch(xb,190,rb,st.b)}</g><text x="${xa}" y="${190-ra-18}" text-anchor="middle" font-size="24" font-weight="700" fill="#2c3a70">أ</text><text x="${xb}" y="${190-rb-18}" text-anchor="middle" font-size="24" font-weight="700" fill="#2c3a70">ب</text>`;
      svg.querySelector(".ka").onclick = () => { st.a = st.a==="p"?"n":"p"; S.sound.pop(); draw(); };
      svg.querySelector(".kb").onclick = () => { st.b = st.b==="p"?"n":"p"; S.sound.pop(); draw(); };
      el.querySelector(".ftype").textContent = att ? "تجاذب (شحنتان مختلفتان)" : "تنافر (شحنتان متشابهتان)";
      el.querySelector(".ftype").className = "ftype " + (att?"att":"rep");
      el.querySelector(".fbar i").style.width = (8+92*Math.min(1,F/Fm*1.4))+"%";
      const msg = el.querySelector(".fchg");
      if(st.prev!=null){ msg.innerHTML = F>st.prev+1e-9 ? "<b class=okc>ازدادت القوة</b>" : F<st.prev-1e-9 ? "<b style='color:#ff8a9a'>قلّت القوة</b>" : "مقدار القوة لم يتغير (تغيّر نوعها فقط إن بدّلت الشحنة)"; }
      st.prev = F; };
    el.querySelector(".rd").oninput = e => { st.d = +e.target.value; draw(); };
    el.querySelector(".ra").oninput = e => { st.qa = +e.target.value; draw(); };
    el.querySelector(".rb").oninput = e => { st.qb = +e.target.value; draw(); };
    draw();
  };

  /* ٤) المجال الكهربائي وشحنات الاختبار */
  SM.fieldSim = (el, ctx) => {
    const st = { s:"p", tests:[] };
    el.innerHTML = `<div class="simg wide"><div class="sv"><svg viewBox="0 0 900 460" class="fs" role="img" aria-label="المجال حول الشحنة، اضغط لوضع شحنة اختبار"></svg></div><div class="sp">
      <div class="btns"><button class="btn pri bp" aria-pressed="true">شحنة موجبة</button><button class="btn bn" aria-pressed="false">شحنة سالبة</button></div>
      <div class="state glass"><span class="lbl">اتجاه المجال</span><b class="fdir">بعيدًا عن الشحنة الموجبة</b><p class="mute">الأسهم الزرقاء: المجال عند نقاط قليلة فقط. المجال موجود في كل نقطة حول الشحنة.</p></div>
      <p class="tinfo">اضغط داخل الرسم لتضع <b>شحنة اختبار موجبة</b> صغيرة، ويظهر سهم أصفر باتجاه القوة عليها.</p>
      <button class="btn ghost clr">امسح شحنات الاختبار</button></div></div>`;
    const svg = el.querySelector(".fs"), cx=450, cy=230;
    const draw = () => { let h = `<rect width="900" height="460" rx="28" fill="#f3f6ff"/><style>@keyframes fl{to{stroke-dashoffset:${st.s==="p"?-28:28}}}.fln{stroke-dasharray:14 14;animation:fl 1.2s linear infinite}</style>`;
      for(let ring=0; ring<2; ring++) for(let i=0;i<16;i++){ const a=i*Math.PI/8 + ring*Math.PI/16, r1 = ring?140:52, r2 = ring?210:120;
        h += st.s==="p" ? arrow(cx+Math.cos(a)*r1, cy+Math.sin(a)*r1, cx+Math.cos(a)*r2, cy+Math.sin(a)*r2, "#1d8bff", 5) : arrow(cx+Math.cos(a)*r2, cy+Math.sin(a)*r2, cx+Math.cos(a)*(r1+8), cy+Math.sin(a)*(r1+8), "#1d8bff", 5); }
      h += `<circle cx="${cx}" cy="${cy}" r="230" fill="none" stroke="#1d8bff" stroke-width="1.5" class="fln" opacity=".35"/>`;
      h += ch(cx,cy,40,st.s);
      st.tests.forEach(([x,y])=>{ const dx=x-cx, dy=y-cy, r=Math.hypot(dx,dy)||1, ux=dx/r, uy=dy/r, L=Math.max(30, Math.min(110, 9000/r)), sgn = st.s==="p"?1:-1;
        h += arrow(x+ux*sgn*18, y+uy*sgn*18, x+ux*sgn*(18+L), y+uy*sgn*(18+L), "#e3a000", 6, "arG") + ch(x,y,14,"p"); });
      svg.innerHTML = h;
      if(reduced()) svg.querySelectorAll(".fln").forEach(x=>x.style.animation="none");
      el.querySelector(".fdir").textContent = st.s==="p" ? "بعيدًا عن الشحنة الموجبة" : "نحو الشحنة السالبة"; };
    svg.addEventListener("click", e => { const r = svg.getBoundingClientRect(), x = (e.clientX-r.left)*900/r.width, y = (e.clientY-r.top)*460/r.height;
      if(Math.hypot(x-cx,y-cy) < 60) return; if(st.tests.length>=6) st.tests.shift(); st.tests.push([x,y]); S.sound.pop(); draw();
      if(st.tests.length===3 && !el.dataset.got){ el.dataset.got=1; ctx.award(1,"تمثيل المجال"); } });
    el.querySelector(".bp").onclick = () => { st.s="p"; el.querySelector(".bp").setAttribute("aria-pressed","true"); el.querySelector(".bn").setAttribute("aria-pressed","false"); el.querySelector(".bp").classList.add("pri"); el.querySelector(".bn").classList.remove("pri"); draw(); };
    el.querySelector(".bn").onclick = () => { st.s="n"; el.querySelector(".bn").setAttribute("aria-pressed","true"); el.querySelector(".bp").setAttribute("aria-pressed","false"); el.querySelector(".bn").classList.add("pri"); el.querySelector(".bp").classList.remove("pri"); draw(); };
    el.querySelector(".clr").onclick = () => { st.tests=[]; draw(); };
    draw();
  };

  /* ٥) الموصل والعازل: حركة الإلكترونات */
  SM.conductors = (el, ctx) => {
    el.innerHTML = `<div class="simg wide"><div class="sv"><svg viewBox="0 0 900 440" class="cd2"></svg></div><div class="sp">
      <button class="btn pri go">شغّل: ادفع الإلكترونات</button>
      <div class="state glass"><span class="lbl">النحاس (موصل)</span><b class="pos2">الإلكترونات حرة الحركة</b><span class="lbl">البلاستيك (عازل)</span><b class="neg2">الإلكترونات مرتبطة بذراتها</b></div>
      <p class="mute">الكتاب ص١٦: ترتبط الإلكترونات في العازلات بذراتها ارتباطًا وثيقًا، وفي الموصلات بعضها مرتبط ارتباطًا ضعيفًا فيتحرك بسهولة.</p></div></div>`;
    const svg = el.querySelector(".cd2"); let run = false, t = 0;
    const atomsX = Array.from({length:9},(_,i)=>90+i*90);
    const free = Array.from({length:12},(_,i)=>({ x: 60+i*68, y: 105 + (i%3-1)*26 }));
    const frame = () => { if(!alive(svg)) return;
      let h = `<rect width="900" height="440" rx="28" fill="#f3f6ff"/><text x="450" y="40" text-anchor="middle" font-size="24" font-weight="700" fill="#7a3512">النحاس (موصل)</text><rect x="30" y="58" width="840" height="100" rx="50" fill="url(#gCu)"/>`;
      atomsX.forEach(x=>{ h += `<circle cx="${x}" cy="108" r="17" fill="#7a3512" opacity=".55"/>`; });
      free.forEach(f=>{ if(run && !reduced()){ f.x -= 2.2; if(f.x<50) f.x = 850; } h += ch(f.x, f.y + Math.sin(t/9+f.x)*3, 11, "n"); });
      if(run) h += arrow(620,190,280,190,"#e3a000",6,"arG") + `<text x="450" y="222" text-anchor="middle" font-size="20" fill="#7a3512">تتحرك الإلكترونات بسهولة</text>`;
      h += `<text x="450" y="272" text-anchor="middle" font-size="24" font-weight="700" fill="#2c4a73">البلاستيك (عازل)</text><rect x="30" y="288" width="840" height="100" rx="50" fill="url(#gPl)"/>`;
      atomsX.forEach((x,i)=>{ const j = run && !reduced() ? Math.sin(t/4+i)*5 : 0; h += `<circle cx="${x}" cy="338" r="17" fill="#3a4d7a" opacity=".55"/><circle cx="${x}" cy="338" r="30" fill="none" stroke="#3a4d7a" stroke-width="1.5" stroke-dasharray="4 5"/>${ch(x+24+j, 338-8, 10, "n")}`; });
      if(run) h += `<text x="450" y="420" text-anchor="middle" font-size="20" fill="#2c4a73">تهتز الإلكترونات في أماكنها ولا تنتقل</text>`;
      svg.innerHTML = h; t++;
      if(run && !reduced() && !document.hidden) requestAnimationFrame(frame); };
    el.querySelector(".go").onclick = e => { run = !run; e.target.textContent = run ? "أوقف" : "شغّل: ادفع الإلكترونات"; S.sound.pop(); if(run && !el.dataset.got){ el.dataset.got=1; ctx.award(1,"لاحظتم الفرق"); } frame(); };
    document.addEventListener("visibilitychange", () => { if(!document.hidden && run) frame(); });
    frame();
  };
})();
