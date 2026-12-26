/* محرك صفحات A4: يخطط الصفحات أولًا، ثم يرسمها ويحوّلها إلى PDF */
import {h,ic,dialog,toast} from './util.js';import {pdf,saveFile} from './files.js';import {pic} from './util.js';
export const W=1654,H=2339,M=112;const INK='#14234f',SOFT='#56638a',LINE='#9aa6c4',RED='#c01727';
const IM=new Map();export const loadImg=n=>{if(!IM.has(n))IM.set(n,new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=pic(n)}));return IM.get(n)};
const mc=document.createElement('canvas').getContext('2d'),font=(s,b)=>b===2?`900 ${s}px Alexandria,Tahoma`:`${b?500:400} ${s}px "Readex Pro",Tahoma`;
export async function ready(){await Promise.all(['400 30px "Readex Pro"','500 30px "Readex Pro"','900 30px Alexandria'].map(f=>document.fonts.load(f,'أبج 123')))}
export const wrap=(t,w,s,b)=>{mc.font=font(s,b);mc.direction='rtl';const o=[];for(const p of String(t??'').split('\n')){let l='';for(const x of p.split(/\s+/)){const n=l?l+' '+x:x;if(l&&mc.measureText(n).width>w){o.push(l);l=x}else l=n}o.push(l)}return o};
export const width=(t,s,b)=>{mc.font=font(s,b);mc.direction='rtl';return mc.measureText(t).width};
export class Doc{
  constructor(title,{foot='',top=M}={}){this.title=title;this.foot=foot;this.top=top;this.pages=[];this.R=W-M;this.L=M;this.add()}
  add(){this.ops=[];this.pages.push(this.ops);this.y=this.pages.length>1?90:this.top}
  get room(){return this.inf?1e6:H-130-this.y}
  /* ارتفاع كتلة دون رسمها */
  async measure(f){const d=new Doc('');d.inf=1;d.y=0;await f(d);return d.y}
  need(n){if(this.room<n&&this.y>120)this.add()}
  put(f){this.ops.push(f)}
  str(t,x,y,{s=30,b=0,c=INK,a='right'}={}){this.put(g=>{g.font=font(s,b);g.fillStyle=c;g.textAlign=a;g.direction='rtl';g.fillText(t,x,y)})}
  line(x1,y1,x2,y2,{c=LINE,w=2,dash}={}){this.put(g=>{g.strokeStyle=c;g.lineWidth=w;g.setLineDash(dash||[]);g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.setLineDash([])})}
  box(x,y,w,h,{c=LINE,f,w:lw=2,r=0}={}){this.put(g=>{g.beginPath();r?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h);if(f){g.fillStyle=f;g.fill()}if(c){g.strokeStyle=c;g.lineWidth=lw;g.stroke()}})}
  /* فقرة. ind: إزاحة من اليمين، end: مساحة محجوزة في اليسار */
  text(t,{s=30,b=0,c=INK,ind=0,end=0,lh=1.72,gap=8,keep=0}={}){const l=wrap(t,this.R-this.L-ind-end,s,b),k=s*lh;this.need(Math.min(l.length,3)*k+keep);for(const x of l){this.need(k);this.str(x,this.R-ind,this.y+k*.68,{s,b,c});this.y+=k}this.y+=gap}
  dots(n=1,{ind=0,end=0,k=62}={}){for(let i=0;i<n;i++){this.need(k);this.line(this.L+end,this.y+k-14,this.R-ind,this.y+k-14,{dash:[3,9],c:SOFT,w:3});this.y+=k}}
  /* cells: نص، أو {t,f,c,b,span,draw}. w: نسب الأعمدة من اليمين */
  table(rows,{w,s=26,head=1,pad=12,ind=0,end=0,repeat=true,al='center',min=0}={}){const n=Math.max(...rows.map(r=>r.reduce((a,c)=>a+(c?.span||1),0))),T=this.R-this.L-ind-end,sum=w?w.reduce((a,b)=>a+b,0):n,cw=Array.from({length:n},(_,i)=>(w?w[i]:1)/sum*T),lay=r=>{let i=0;return r.map(c=>{const o=c!==null&&typeof c==='object'?c:{t:c},p=o.span||1,ww=cw.slice(i,i+p).reduce((a,b)=>a+b,0),x=cw.slice(0,i).reduce((a,b)=>a+b,0);i+=p;return{o,ww,x,l:wrap(o.t??'',ww-pad*2,s,o.b)}})},ht=L=>Math.max(min,...L.map(c=>c.l.length*s*1.5+pad*2,...[0])),row=(r,hd)=>{const L=lay(r.map(c=>hd?{...(c!==null&&typeof c==='object'?c:{t:c}),b:1,f:'#e9eef9'}:c)),k=ht(L);if(this.room<k){this.add();if(repeat&&!hd&&head)rows.slice(0,head).forEach(r=>row(r,1))}for(const{o,ww,x,l}of L){const rx=this.R-ind-x,y=this.y;this.box(rx-ww,y,ww,k,{f:o.f,c:LINE});l.forEach((t,i)=>{const a=o.a||al;this.str(t,a==='center'?rx-ww/2:rx-pad,y+(k-l.length*s*1.5)/2+(i+.72)*s*1.5,{s,b:o.b,c:o.c||INK,a})});if(o.draw)this.put(g=>o.draw(g,rx-ww/2,y+k/2))}this.y+=k};
    if(head&&rows.length>head){const k=rows.slice(0,head+1).reduce((a,r)=>a+ht(lay(r)),0);if(this.room<k&&this.y>120)this.add()}rows.forEach((r,i)=>row(r,i<head));this.y+=16}
  image(im,mw,mh,{x}={}){if(!im)return;const k=Math.min(mw/im.width,mh/im.height,2.2),w=im.width*k,hh=im.height*k;this.need(hh+16);const X=x??(this.L+this.R-w)/2,y=this.y;this.put(g=>{g.fillStyle='#fff';g.fillRect(X,y,w,hh);g.drawImage(im,X,y,w,hh)});this.y+=hh+18}
  async render(on){await ready();const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),out=[];for(const[i,ops]of this.pages.entries()){g.fillStyle='#fff';g.fillRect(0,0,W,H);for(const f of ops)f(g);g.strokeStyle=LINE;g.lineWidth=2;g.beginPath();g.moveTo(M,H-104);g.lineTo(W-M,H-104);g.stroke();g.font=font(22,0);g.fillStyle=SOFT;g.direction='rtl';g.textAlign='right';g.fillText(this.foot,W-M,H-66);g.textAlign='left';g.fillText(`${i+1} من ${this.pages.length}`,M,H-66);const blob=await new Promise(r=>cv.toBlob(r,'image/jpeg',.9));out.push({blob,w:W,h:H});on?.(i+1,this.pages.length)}cv.width=0;return out}}
/* معاينة الصفحات ثم الحفظ */
export async function preview(make,name){const st=h('p.tip',{role:'status'},'تُجهّز الصفحات…'),box=h('div.pgs'),go=h('button.btn.main',{type:'button',disabled:true},ic('down'),'احفظ PDF'),d=dialog([h('h2',name),st,box,h('div.acts',go)],{cls:'wide',label:name}),U=[];d.addEventListener('close',()=>U.forEach(u=>URL.revokeObjectURL(u)));
  try{await ready();const D=await make(),P=await D.render();st.textContent=P.length===1?'صفحة واحدة، مقاس A4.':P.length===2?'صفحتان، مقاس A4.':`${P.length} ${P.length>10?'صفحة':'صفحات'}، مقاس A4.`;box.replaceChildren(...P.map((p,i)=>{const u=URL.createObjectURL(p.blob);U.push(u);return h('img',{src:u,alt:`الصفحة ${i+1}`,width:W,height:H})}));go.disabled=false;go.onclick=async()=>{go.disabled=true;try{await saveFile(await pdf(P,name),name+'.pdf','حُفظ ملف PDF.')}finally{go.disabled=false}};return P}catch(e){console.error(e);st.textContent='تعذّر تجهيز الصفحات. أعد المحاولة.'}}
export{INK,SOFT,LINE,RED};
