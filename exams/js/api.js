import {LS} from './util.js';
const C=window.EXAMS_CONFIG||{};
let anchor=LS.get('clock',null)&&{s:LS.get('clock').s+Math.max(0,Date.now()-LS.get('clock').d),p:performance.now()};
/* الوقت من الخادم، ثم يُعد بعدّاد لا يتأثر بتغيير ساعة الجهاز */
export const serverNow=()=>anchor?anchor.s+performance.now()-anchor.p:Date.now();
const sync=(n,rtt)=>{if(n){anchor={s:n+rtt/2,p:performance.now()};LS.set('clock',{s:anchor.s,d:Date.now()})}};
export const session={get:()=>LS.get('me',null),set:v=>LS.set('me',v),clear:()=>LS.del('me')};
export const staff={get:()=>LS.get('tch',null),set:v=>LS.set('tch',v),clear:()=>LS.del('tch')};
export const GRADES=C.grades||[{g:8,name:'الصف الثاني الإعدادي',sections:[]}],gradeName=g=>GRADES.find(x=>x.g===g)?.name||'';
export const isDemo=!!C.demo;
/* نسخة البيت: لا معلم خلفها، فالطالب يصحح إجاباته المكتوبة بنفسه مقارنةً بالحل */
export const isHome=!!C.home,WAIT=isHome?'تحتاج تصحيحك':'تنتظر المعلم';
export class ApiError extends Error{constructor(b,s){super(b.message||'');Object.assign(this,b);this.status=s}}
export class Offline extends Error{constructor(){super('لا يوجد اتصال بالإنترنت.');this.offline=true}}
/* نسخة Google: كل طلب يأخذ نحو ثانيتين، فيظهر شريط تحميل، ويُعاد الطلب إذا تعثّر */
export const slow='gas'in C;let nb=0;const wait=ms=>new Promise(r=>setTimeout(r,ms)),bar=d=>{nb+=d;document.documentElement.classList.toggle('busy',nb>0)};
async function gas(m,p,b,t){if(!C.gas)return{status:503,body:{error:'soon',message:'المركز قيد التجهيز. عد بعد قليل.'}};const quiet=p==='/save';if(!quiet)bar(1);try{for(let i=0;;i++){const c=new AbortController(),k=setTimeout(()=>c.abort(),45e3);try{if(navigator.onLine===false)throw 0;const r=await fetch(C.gas,{method:'POST',signal:c.signal,body:JSON.stringify({m,p,b:b||{},t:t||''})}),j=JSON.parse(await r.text());if(j.s===503&&i<3&&!quiet){await wait(1500+Math.random()*1500);continue}return{status:j.s,body:j.b}}catch{if(quiet||i>=2||navigator.onLine===false)throw new Offline();await wait(900*(i+1)+Math.random()*900)}finally{clearTimeout(k)}}}finally{if(!quiet)bar(-1)}}
let demo,hs;
export async function api(method,path,body){const t0=performance.now(),T=path.startsWith('/teacher')?staff:session,tok=T.get()?.token;let st,b;
  if(C.demo){demo??=import('./demo-server.js');const D=await demo;if(D.offline())throw new Offline();({status:st,body:b}=await D.call(method,path,body,tok))}
  else if(isHome){try{hs??=import('./home-server.js');({status:st,body:b}=await(await hs).call(method,path,body,tok))}catch(e){hs=null;throw new Offline()}}
  else if(slow)({status:st,body:b}=await gas(method,path,body,tok));
  else{let r;const c=new AbortController(),k=setTimeout(()=>c.abort(),12e3);try{r=await fetch(C.server+path+(method==='GET'&&body?'?'+new URLSearchParams(body):''),{method,signal:c.signal,headers:{...(body&&method!=='GET'?{'content-type':'application/json'}:{}),...(tok?{authorization:'Bearer '+tok}:{})},body:method==='GET'?undefined:JSON.stringify(body||{})});b=await r.json()}catch{throw new Offline()}finally{clearTimeout(k)}st=r.status}
  if(slow&&st<400&&method==='POST'&&path!=='/save'&&path!=='/check'&&path!=='/life')LS.set('listT',0);sync(b.now,performance.now()-t0);if(st>=400){if(st===401)T.clear();throw new ApiError(b,st)}return b}
