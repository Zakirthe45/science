/* تحويل النموذج بين صيغته الكاملة (بالإجابات، للمعلم) وبين نصه العام ومفاتيحه المنفصلة، مع فحصه */
import {LES} from './catalog.js';
export const humid={corner:'درجة حرارة الثرمومتر الجاف',top:'الفرق بين درجتي حرارة الثرمومترين الجاف والرطب',head:['','1','2','3','4','5'],rows:[['20','91','83','74','66','59'],['22','92','83','76','68','61'],['24','92','84','77','69','62'],['26','92','85','78','71','64']]};
const KN={choice:'اختيار',text:'إجابة قصيرة',num:'قيمة عددية',calc:'مسألة حسابية',long:'تفسير',multi:'اختيار متعدد',pick:'إكمال'};
export const TYPES=['اختيار','صح وخطأ','إجابة قصيرة','إكمال','توصيل','مقارنة','قيمة عددية','مسألة حسابية','تفسير','متعدد الفقرات'];
const r2=n=>Math.round(n*100)/100,str=v=>typeof v==='string'&&v.trim()!=='';
/* img: دالة تتأكد من وجود الصورة، وتُستعمل عند البناء */
export function split(src,{img,strict}={}){const E=[],{q:qs=[],...ex}=src||{},keys={},bad=(q,m)=>E.push(q?`السؤال ${q}: ${m}`:m);let sum=0,manual=0,fields=0;const S={},ids=new Set();
  if(!str(ex.id)||!/^[\w-]{3,60}$/.test(ex.id))bad(0,'معرّف النموذج مفقود أو فيه رموز غير مسموحة.');if(!(ex.grade>=1&&ex.grade<=12))bad(0,'حدد الصف.');if(!str(ex.title))bad(0,'اكتب عنوان النموذج.');if(!(ex.minutes>0&&ex.minutes<=300))bad(0,'زمن الاختبار بين 1 و300 دقيقة.');if(!(ex.total>0))bad(0,'اكتب الدرجة الكلية.');if(!Array.isArray(ex.sections)||!ex.sections.length)bad(0,'أضف قسمًا واحدًا على الأقل.');if(!qs.length)bad(0,'لا توجد أسئلة.');
  const out=qs.map(q=>{const{h,note,g,parts=[],no,tf1,tblId,g0,...p}=q,id=String(q.id||'');for(const k of['img','optImg'])if(p[k]){p[k]=p[k].map(n=>n.startsWith('data:')?n:n.split('+')[0]);if(!p[k].length)delete p[k]}
    if(!/^\d{1,2}\.\d{1,2}$/.test(id))bad(id||'؟','رقمه يجب أن يكون مثل 1.3 (القسم ثم السؤال).');if(ids.has(id))bad(id,'الرقم مكرر.');ids.add(id);if(!str(q.t))bad(id,'نص السؤال فارغ.');if(!LES[q.L])bad(id,'اختر الدرس.');else if(LES[q.L][2]!==ex.grade)bad(id,'الدرس من صف آخر.');if(!str(q.sk))bad(id,'اكتب المهارة.');if(!['k','u','a','n'].includes(q.lv))bad(id,'حدد مستوى التفكير.');if(![1,2,3].includes(q.d))bad(id,'حدد الصعوبة من 1 إلى 3.');if(!parts.length||!parts.some(p=>p.f?.length))bad(id,'أضف خانة إجابة واحدة على الأقل.');
    const sn=parts.filter(p=>p.f?.some(f=>f.set)).map(p=>p.n);if(new Set(sn).size!==sn.length)bad(id,'مجموعات متبادلة الترتيب بالرمز نفسه.');
    const k={h,note,g,f:{},...(tf1?{tf1}:{}),...(no?{no}:{}),...(tblId?{tblId}:{})};let m=0,i=0;
    p.parts=parts.map(pt=>({n:pt.n||'',t:pt.t||'',f:(pt.f||[]).map(F=>{const fid=id+'/'+(i++),{a,w,tol,model,unit,alt,set,nu,id:_,...o}=F,at=pt.n?`الفقرة ${pt.n}`:'الإجابة';fields++;if(F.k==='long')manual++;if(!KN[F.k])bad(id,`${at}: نوع الإجابة غير معروف.`);if(!(F.m>0))bad(id,`${at}: الدرجة يجب أن تكون أكبر من صفر.`);m+=+F.m||0;
      if(F.k==='choice'){if(!Array.isArray(F.opts)||F.opts.length<2||F.opts.some(x=>!(Array.isArray(x)?x.length:str(x))))bad(id,`${at}: أضف خيارين على الأقل دون خيار فارغ.`);else if(!(a>=0&&a<F.opts.length))bad(id,`${at}: حدد الخيار الصحيح.`)}
      else if(F.k==='multi'){if(!Array.isArray(a)||!a.length||a.some(x=>!(x>=0&&x<(F.opts?.length||0))))bad(id,`${at}: حدد الخيارات الصحيحة.`)}
      else if(F.k==='num'||F.k==='calc'){if(typeof a!=='number'||!isFinite(a))bad(id,`${at}: اكتب الناتج الصحيح رقمًا.`)}
      else if(F.k==='pick'&&!set){if(!(a>=0&&a<(F.opts?.length||0)))bad(id,`${at}: حدد الكلمة الصحيحة.`)}
      else if(F.k==='long'){if(!str(model))bad(id,`${at}: اكتب نموذج الإجابة.`)}
      else if(!Array.isArray(a)||!a.length||a.some(x=>!(Array.isArray(x)?x.length&&x.every(str):str(x))))bad(id,`${at}: اكتب الإجابة الصحيحة.`);
      k.f[fid]={k:F.k,m:F.m,a,w,tol:F.k==='num'||F.k==='calc'?tol||0:tol,alt,model,unit,set:set?id+'#'+(pt.n||''):undefined,opts:set&&F.opts?F.opts:undefined};return{...o,...(set?{set:1}:{}),...(F.k==='num'&&!unit?{nu:1}:{}),id:fid}})}));
    for(const im of[...(p.img||[]),...(p.optImg||[])])if(img?!img(im):im.startsWith('data:')&&im.length>4e5)bad(id,img?'الصورة غير موجودة: '+im:'الصورة كبيرة. صغّرها ثم أعد رفعها.');if(p.optImg&&p.optAlt?.length!==p.optImg.length)bad(id,'اكتب وصفًا لكل صورة خيار.');
    if(tblId)p.tbl2=humid;p.m=r2(m);p.unit=LES[q.L]?.[0];p.sec=+id.split('.')[0]-1;if(ex.sections&&!(p.sec<ex.sections.length))bad(id,'القسم غير موجود.');S[p.sec]=r2((S[p.sec]||0)+m);sum+=m;const kinds=[...new Set(parts.flatMap(z=>(z.f||[]).map(F=>F.k)))];
    p.type=tf1||q.kind==='tf'?'صح وخطأ':q.kind==='match'||q.kind==='join'?'توصيل':q.kind==='bank'?'إكمال':q.kind==='grid'?'مقارنة':parts.length>1||parts[0]?.f?.length>1?'متعدد الفقرات':KN[kinds[0]];
    p.src=q.src||{year:ex.year||'',round:ex.roundName||'',kind:ex.kind||'',no:no||id,...(q.page?{page:q.page,file:(ex.filePage||0)+q.page-1}:{})};p.src.m=p.m;keys[id]=JSON.parse(JSON.stringify(k));return p});
  sum=r2(sum);if(qs.length&&sum!==r2(+ex.total))bad(0,`مجموع درجات الأسئلة ${sum}، والدرجة الكلية ${ex.total}.`);
  if(ex.sums)ex.sums.forEach((v,i)=>(S[i]||0)!==v&&bad(0,`مجموع ${ex.sections?.[i]||'القسم '+(i+1)} هو ${S[i]||0}، والمكتوب ${v}.`));
  const x={...ex,n:out.length,manual,units:new Set(out.map(q=>q.unit)).size,unitIds:[...new Set(out.map(q=>q.unit))].filter(Boolean),q:out};delete x.cfg;return{x,keys,errs:E,fields,manual}}
export function merge(x,keys){const{q,cfg,n,manual,units,unitIds,...ex}=x;return{...ex,q:q.map(({m,unit,sec,type,tbl2,sim,...p})=>{const K=keys[p.id]||{f:{}},{f:_,...rest}=K;return{...p,...rest,parts:p.parts.map(pt=>({...pt,f:pt.f.map(({id,...f})=>{const{k,m,set,opts,...ans}=K.f[id]||{};return{...f,...ans}})}))}})}}
