export const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
/* h('div.cls',{props},...children) — كل نص يدخل عقدة نصية، لا HTML */
export function h(tag,props,...kids){const[t,...c]=tag.split('.'),e=document.createElement(t||'div');if(c.length)e.className=c.join(' ');
  if(props&&(props.nodeType||typeof props!=='object'||Array.isArray(props))){kids.unshift(props);props=null}
  for(const k in props||{}){const v=props[k];if(v==null||v===false)continue;if(k==='class')e.className+=' '+v;else if(k==='style')e.style.cssText=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k in e&&k!=='list'&&k!=='form'&&typeof v!=='string')e[k]=v;else e.setAttribute(k,v===true?'':v)}
  add(e,kids);return e}
export const add=(e,k)=>{for(const x of[k].flat(9))if(x!=null&&x!==false)e.append(x.nodeType?x:document.createTextNode(x));return e};
export const svg=(d,vb='0 0 24 24',cls='ic')=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox',vb);s.setAttribute('class',cls);s.setAttribute('aria-hidden','true');s.innerHTML=d;return s};
const P=d=>`<path d="${d}"/>`;
const I={down:P('M12 4v11M7 11l5 5 5-5M5 20h14'),up:P('M12 16V5M7 9l5-5 5 5M5 20h14'),edit:P('M4 20l1-5L16 4l4 4L9 19l-5 1z'),copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/>',print:P('M7 9V4h10v5M7 17H4v-8h16v8h-3M7 14h10v6H7z'),bin:P('M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13'),plus:P('M12 5v14M5 12h14'),swap:P('M4 8h14l-4-4M20 16H6l4 4'),next:P('M15 5l-7 7 7 7'),prev:P('M9 5l7 7-7 7'),flag:P('M6 21V4h11l-2 4 2 4H6'),calc:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>',pad:P('M4 20l4-1L19 8l-3-3L5 16l-1 4zM14 7l3 3'),mark:P('M9 15l-3 4h5l1-1M8 13l7-9 5 4-7 9-3 .5L8 13z'),moon:P('M20 14A8 8 0 1110 4a7 7 0 0010 10z'),big:P('M3 19L9 5l6 14M5 14h8M18 9v8M14 13h8'),grid:P('M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z'),x:P('M6 6l12 12M18 6L6 18'),zoom:'<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M10.5 8v5M8 10.5h5"/>',strike:P('M4 12h16M8 7c1-2 8-2 8 1M8 17c1 2 8 2 8-1'),sound:P('M4 10v4h4l5 4V6L8 10H4zM16 9c1.500 1.500 1.500 4.500 0 6M18.500 6.500c3 3 3 8 0 11'),mute:P('M4 10v4h4l5 4V6L8 10H4zM16 10l5 5M21 10l-5 5'),bolt:P('M13 3L5 14h6l-1 7 8-11h-6l1-7z'),half:'<circle cx="12" cy="12" r="8"/><path d="M12 4v16M12 8h6M12 12h8M12 16h6"/>',bulb:P('M9 18h6M10 21h4M8 14a6 6 0 118 0c-1 1-1.500 2-1.500 4h-5C9.500 16 9 15 8 14z'),snow:P('M12 3v18M4 7.500l16 9M20 7.500l-16 9M9 4l3 3 3-3M9 20l3-3 3 3'),check:P('M5 12l5 5L20 7'),clock:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 15-5 16 0"/>',cloud:P('M7 18a4 4 0 010-8 5 5 0 019.600-1A4.500 4.500 0 0117 18H7z'),off:P('M7 18a4 4 0 010-8 5 5 0 019.600-1A4.500 4.500 0 0117 18H7zM4 4l16 16'),undo:P('M9 7L4 12l5 5M4 12h10a5 5 0 010 10'),star:P('M12 4l2.500 5 5.500.800-4 3.900 1 5.500-5-2.600-5 2.600 1-5.500-4-3.900 5.500-.800z')};
export const ic=n=>svg(I[n]||'');
export const cnt=(n,one,two,few,many)=>n===1?one:n===2?two:n>=3&&n<=10?n+' '+few:n+' '+many;
export const nQ=n=>n===0?'لا أسئلة':cnt(n,'سؤال واحد','سؤالان','أسئلة','سؤالًا');
export const nM=n=>n===.5?'نصف درجة':n===1?'درجة واحدة':n===2?'درجتان':n%1?n+' درجة':n<=10?n+' درجات':n+' درجة';
export const dur=ms=>{const m=Math.round(ms/6e4),H=Math.floor(m/60),r=m%60,a=[];if(H)a.push(cnt(H,'ساعة','ساعتان','ساعات','ساعة'));if(r||!H)a.push(cnt(r,'دقيقة','دقيقتان','دقائق','دقيقة'));return m<1?'أقل من دقيقة':a.join(' و')};
export const clock=ms=>{const s=Math.max(0,Math.ceil(ms/1e3)),p=n=>String(n).padStart(2,'0');return(s>=3600?Math.floor(s/3600)+':':'')+p(Math.floor(s%3600/60))+':'+p(s%60)};
export const LS={get(k,d){try{const v=localStorage.getItem('exc:'+k);return v==null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem('exc:'+k,JSON.stringify(v));return true}catch{return false}},del(k){try{localStorage.removeItem('exc:'+k)}catch{}},keys(p){try{return Object.keys(localStorage).filter(k=>k.startsWith('exc:'+p)).map(k=>k.slice(4))}catch{return[]}}};
let last;
export function dialog(body,{cls='',close=true,label=''}={}){const d=h('dialog.dlg',{class:cls,'aria-label':label});if(close)d.append(h('button.x',{type:'button','aria-label':'إغلاق',onclick:()=>d.close()},ic('x')));add(d,[body]);last=document.activeElement;d.addEventListener('close',()=>{d.remove();last?.focus?.()});d.addEventListener('click',e=>{if(close&&e.target===d)d.close()});if(!close)d.addEventListener('cancel',e=>e.preventDefault());document.body.append(d);d.showModal();return d}
export const confirmBox=(title,text,yes,no='رجوع')=>new Promise(r=>{let v=false;const d=dialog([h('h2',title),...[text].flat().map(t=>t.nodeType?t:h('p',t)),h('div.acts',h('button.btn.main',{type:'button',onclick:()=>{v=true;d.close()}},yes),h('button.btn',{type:'button',onclick:()=>d.close()},no))],{label:title});d.addEventListener('close',()=>r(v))});
let tt;export const toast=(m,k='')=>{let t=$('#toast');if(!t){t=h('div',{id:'toast',role:'status'});document.body.append(t)}const host=$('dialog[open]')||document.body;if(t.parentNode!==host)host.append(t);t.textContent=m;t.className='on '+k;clearTimeout(tt);tt=setTimeout(()=>t.className='',3600)};
export const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
/* يستبدل محتوى العنصر، ويتجاهل القيم الفارغة */
export const fill=(e,...k)=>{e.replaceChildren();return add(e,k)};
/* اسم النموذج: الرسمي بسنته ودوره، واختبار المعلم بعنوانه */
export const xname=x=>x.made||x.custom||!x.year?x.title:`${x.kind} ${x.year}، ${x.roundName}`;
export const srcOf=s=>s.new?`${s.kind}، ${s.round}`:`${s.kind} ${s.year}، ${s.round}`;
/* صورة من ملفات المركز، أو صورة رفعها المعلم */
export const pic=n=>/^(data|blob):/.test(n)?n:`img/${n}.webp`;
export const cover=x=>x.thumb?h('img',{src:pic(x.thumb),alt:'',width:460,height:652}):h('div.cov',{'aria-hidden':'true'},h('b',x.title||'اختبار'),h('span',x.kind&&x.kind!==x.title?x.kind:''),h('i'),h('i'),h('i'),h('i'));
/* دائرة الدرجة كما في ورقة الامتحان: المكتسب فوق الخط والكلية تحته */
export const ring=(top,bottom,cls='')=>h('span.ring',{class:cls},h('b',String(top)),h('i',String(bottom)));
