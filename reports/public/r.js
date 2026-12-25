// صفحة ولي الأمر: تعرض تقرير طالب واحد برابطه الخاص
{const k=location.pathname.split('/').pop(),$=i=>document.getElementById(i);
fetch('api/share/'+k).then(async r=>{const d=await r.json();if(!r.ok)throw Error(d.error);setCtx(d.cfg);const s=toStudent(d.B,d.cats,d.cfg,d.sid,id=>`photo/${id}?k=${k}`);
 $('r').innerHTML=`<div class="pc">${cover(s,calc(s),d.tpl)}</div><div class="scr go">${digital(s,d.tpl)}</div><p class="pb1"><button class="b1" id="pr">طباعة التقرير أو حفظه PDF</button></p>`;
 $('pr').onclick=async()=>{printDoc(s,d.tpl,$('print'));await Promise.all([...document.querySelectorAll('#print img')].map(i=>i.decode().catch(()=>0)));print()}}).catch(e=>{$('r').innerHTML='<p class="wait"></p>';$('r').firstChild.textContent=e.message||'تعذر فتح التقرير. تحقق من الإنترنت ثم أعد المحاولة.'});
const tip=p=>{const r=p.getBoundingClientRect(),t=$('tip');t.textContent=p.dataset.tip;t.style.opacity=1;t.style.left=Math.max(8,Math.min(innerWidth-t.offsetWidth-8,r.left+r.width/2-t.offsetWidth/2))+'px';t.style.top=Math.max(8,r.top-t.offsetHeight-8)+'px'};
document.addEventListener('click',e=>{const p=e.target.closest('[data-tip]');p?tip(p):$('tip').style.opacity=0});document.addEventListener('pointerover',e=>{const p=e.target.closest?.('[data-tip]');p?tip(p):$('tip').style.opacity=0});addEventListener('scroll',()=>$('tip').style.opacity=0,{passive:true})}
