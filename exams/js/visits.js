/* عداد الزوار: يُحسب كل جهاز مرة واحدة. يُرسل طلب عدّ فقط، بلا اسم ولا درجة. إذا تعذّر العداد لا يظهر شيء */
import {LS} from './util.js';const U=window.EXAMS_CONFIG?.visits;let P;
const get=async k=>{const r=await fetch(U.replace('/hit/',`/${k}/`),{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout?.(8000)});if(!r.ok)throw 0;return(await r.json()).value};
export const visits=el=>{if(!U)return;const n0=LS.get('vn',0),show=n=>{if(n>0){el.hidden=false;el.lastChild.textContent=n.toLocaleString('en')}};show(n0);(P??=(async()=>{const n=await get(LS.get('seenV',0)?'get':'hit');LS.set('seenV',1);LS.set('vn',n);return n})()).then(show,()=>{P=null})};
