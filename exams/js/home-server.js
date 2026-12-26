/* نسخة البيت: المركز كله يعمل على جهاز الطالب. لا خادم، ولا أسماء جاهزة، ولا حساب معلم. الدرجات تبقى على الجهاز */
import {createCore} from './core/core.js';import {memStore} from './core/store-mem.js';import {rid} from './core/crypt.js';
const L=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},S=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},K='مركز الاختبارات';
/* المفاتيح مخلوطة كي لا تُقرأ بالنظر. هذا ليس تشفيرًا يمنع خبيرًا */
const open=b=>{const k=new TextEncoder().encode(K),u=new Uint8Array(b);for(let i=0;i<u.length;i++)u[i]^=k[i%k.length]^(i*7&255);return JSON.parse(new TextDecoder().decode(u))};
let core,data;const secs=g=>window.EXAMS_CONFIG.grades.find(x=>x.g===g)?.sections||[];
const mk=()=>{const st=memStore({students:L('exh:ms',[]),exams:data.exams,keys:data.keys,persist:{load:()=>L('exh:at',{}),save:a=>S('exh:at',a),studs:l=>S('exh:ms',l)}});st.sections=async g=>secs(+g);let s=L('exh:k',null);if(!s)S('exh:k',s=rid()+rid());core=createCore({store:st,secret:s,self:true})};
const get=(u,f)=>fetch(new URL('core/'+u,import.meta.url)).then(r=>{if(!r.ok)throw 0;return r[f]()});
let P;const ready=()=>P??=Promise.all([get('q.json','json'),get('m.bin','arrayBuffer')]).then(([q,m])=>{for(const x of q.exams)x.cfg={...x.cfg,review:'full'};data={exams:q.exams,keys:open(m)};mk()}).catch(e=>{P=null;throw e});
/* نافذتان مفتوحتان معًا: الثانية تقرأ ما حفظته الأولى */
addEventListener('storage',e=>{if(data&&(e.key==='exh:at'||e.key==='exh:ms'))mk()});
export async function call(m,p,b,t){await ready();if(p.startsWith('/teacher'))return{status:404,body:{error:'route',message:'هذه الصفحة غير متاحة.'}};return JSON.parse(JSON.stringify(await core(m,p,JSON.parse(JSON.stringify(b||{})),t)))}
