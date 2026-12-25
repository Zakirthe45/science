// رابط واحد للصفوف الأربعة. الصفحات من مجلد public، والبيانات من كائن مستقل لكل صف.
import {DurableObject} from 'cloudflare:workers';
import make from './core.js';import C from './config.js';
const IDS=Object.keys(C.grades);
export class Grade extends DurableObject{
 constructor(ctx,env){super(ctx,env);ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping','pong'))}
 fetch(req){const id=req.headers.get('x-grade'),g=C.grades[id];this.h??=make(this.ctx,{...g,id,key:C.key,portal:IDS});return this.h(req,req.headers.get('x-path'))}
 webSocketMessage(){}
 webSocketClose(w,c){try{w.close(1000)}catch{}}
}
export default{async fetch(req,env){
 const u=new URL(req.url),ok=(r)=>{if(r.status===101)return r;r=new Response(r.body,r);for(const[k,v]of Object.entries({'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow','Content-Security-Policy':`default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' ${u.protocol==='https:'?'wss':'ws'}://${u.host}; frame-ancestors 'none'; base-uri 'self'; form-action 'self'`}))r.headers.set(k,v);return r};
 const bad=()=>ok(Response.json({error:'غير موجود'},{status:404}));let p;try{p=decodeURIComponent(u.pathname)}catch{return bad()}
 const m=p.match(/^\/(g\d+)(\/.*)?$/),id=m&&IDS.includes(m[1])?m[1]:null;let f;
 if(id){if(!m[2])return Response.redirect(`${u.origin}/${id}/`,302);
  if(/^\/(api|photo)\//.test(m[2])){const h=new Headers(req.headers);h.set('x-grade',id);h.set('x-path',encodeURI(m[2]));return ok(await env.GRADE.get(env.GRADE.idFromName(id)).fetch(new Request(req,{headers:h})))}
  f=m[2]==='/'?'index.html':/^\/r\/[\w-]+$/.test(m[2])?'r.html':m[2].slice(1)}
 else if(p==='/api/portal')return ok(Response.json({school:C.school,dept:C.dept,platforms:IDS.map(i=>({id:i,grade:C.grades[i].grade,name:C.grades[i].gradeName}))}));
 else f=p==='/'?'portal.html':p.slice(1);
 if(req.method!=='GET'&&req.method!=='HEAD')return bad();
 const r=await env.ASSETS.fetch(new Request(`${u.origin}/${f}`,{headers:req.headers}));return r.status===404?bad():ok(r)}};
