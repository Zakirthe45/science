/* محرك التصحيح. يعمل في الخادم فقط */
const AR='٠١٢٣٤٥٦٧٨٩',FA='۰۱۲۳۴۵۶۷۸۹';
export const digits=s=>String(s??'').replace(/[₀-₉]/g,d=>'₀₁₂₃₄₅₆₇₈₉'.indexOf(d)).replace(/[\u2066-\u2069\u200e\u200f]/g,'').replace(/[٠-٩]/g,d=>AR.indexOf(d)).replace(/[۰-۹]/g,d=>FA.indexOf(d)).replace(/٫/g,'.').replace(/[−–—]/g,'-');
export const norm=s=>digits(s).toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^\u0621-\u064Aa-z0-9.%\- ]/g,' ').replace(/\s+/g,' ').trim();
const bare=s=>norm(s).split(' ').map(w=>w.length>4&&w.startsWith('ال')?w.slice(2):w).join(' ');
export const num=s=>{let t=digits(s).replace(/\s/g,'').replace(/^(\d+),(\d{1,2})$/,'$1.$2').replace(/,/g,'');const m=t.match(/^-?\d+(\.\d+)?|^-?\.\d+/);return m?parseFloat(m[0]):null};
const lev=(a,b)=>{if(Math.abs(a.length-b.length)>1)return 9;const d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]!==b[j-1]));p=t}}return d[b.length]};
/* حرف واحد خطأ إملائي مقبول في الكلمات الطويلة فقط، ولا يقبل إذا كان أقرب إلى إجابة خاطئة معروفة */
const like=(v,list)=>{const x=bare(v);for(const a of list)if(bare(a)===x)return 2;/* لا تسامح في الرموز والصيغ والأرقام */if(/[a-z0-9]/.test(x))return 0;for(const a of list){const y=bare(a);if(y.length>=6&&x.length>=5&&lev(x,y)===1)return 1}return 0};
const blank=v=>v==null||v===''||(Array.isArray(v)&&!v.length)||(typeof v==='object'&&!Array.isArray(v)&&blank(v.v)&&blank(v.w));
const hit=(k,n)=>[k.a,...(k.alt||[])].some(a=>Math.abs(n-a)<=k.tol+1e-9),flip=(k,n)=>k.a<0&&hit(k,-n);
const R=(m,s,g)=>({m,s,g});/* s: ok خطأ no جزئي part ينتظر المعلم wait فارغ none */
export function gradeField(k,v,others=[]){
  if(blank(v))return R(k.m,'none',0);
  if(k.k==='choice'||k.k==='pick')return +v===k.a?R(k.m,'ok',k.m):R(k.m,'no',0);
  if(k.k==='multi'){const s=new Set(v.map(Number)),hit=k.a.filter(i=>s.has(i)).length,bad=[...s].filter(i=>!k.a.includes(i)).length,g=Math.max(0,(hit-bad))/k.a.length*k.m;return R(k.m,g===k.m?'ok':g>0?'part':'no',g)}
  if(k.k==='num'){const n=num(v.v??v);if(n===null)return R(k.m,'wait',0);return hit(k,n)?R(k.m,'ok',k.m):flip(k,n)?R(k.m,'wait',0):R(k.m,'no',0)}
  if(k.k==='calc'){const n=num(v.v),w=!blank(v.w);if(n!==null&&hit(k,n))return R(k.m,'ok',k.m);return w||n!==null&&flip(k,n)?R(k.m,'wait',0):R(k.m,'no',0)}
  if(k.k==='long')return R(k.m,'wait',0);
  if(k.k==='text'){const y=like(v,k.a);if(y===2)return R(k.m,'ok',k.m);const wrong=[...(k.w||[]),...others];if(like(v,wrong)===2)return R(k.m,'no',0);if(y===1)return R(k.m,'ok',k.m);return R(k.m,'wait',0)}
  return R(k.m,'wait',0)}
export function gradeQ(key,ans){const f=key.f,out={},sets={};
  for(const id in f){const k=f[id];if(k.set){(sets[k.set]??=[]).push(id);continue}
    const others=k.k==='text'?Object.keys(f).filter(o=>o!==id&&f[o].k==='text'&&!f[o].set).flatMap(o=>f[o].a).filter(x=>!k.a.includes(x)):[];out[id]=gradeField(k,ans[id],others)}
  for(const s in sets){const left=f[sets[s][0]].a.map(x=>x),used=new Set();
    for(const id of sets[s]){const k=f[id];let v=ans[id];if(blank(v)){out[id]=R(k.m,'none',0);continue}if(k.opts)v=k.opts[+v];
      const i=left.findIndex((a,j)=>!used.has(j)&&like(v,a));if(i>=0){used.add(i);out[id]=R(k.m,'ok',k.m)}else out[id]=like(v,[...(k.w||[]),...left.flat()])||k.opts?R(k.m,'no',0):R(k.m,'wait',0)}}
  return out}
export const sumQ=r=>{const v=Object.values(r),m=v.reduce((a,x)=>a+x.m,0),g=v.reduce((a,x)=>a+x.g,0),w=v.filter(x=>x.s==='wait').reduce((a,x)=>a+x.m,0);return{m,g,w,s:v.every(x=>x.s==='none')?'none':w?'wait':g===m?'ok':g>0?'part':'no'}};
