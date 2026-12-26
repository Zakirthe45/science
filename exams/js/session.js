/* محاولة واحدة: تُحفظ الإجابات على الجهاز فورًا، ثم تُرسل إلى الخادم عند توفر الاتصال */
import {LS} from './util.js';import {api,serverNow,slow} from './api.js';import {qState} from './render.js';
const K=id=>'at:'+id;
export class Session extends EventTarget{
  constructor(d){super();const o=LS.get(K(d.attempt.id),null)||{};this.exam=d.exam;this.at=d.attempt;this.student=d.student;this.id=d.attempt.id;
    this.A={...d.attempt.answers};this.dirty=o.dirty||{};for(const k in this.dirty){const v=this.dirty[k].v;v==null?delete this.A[k]:this.A[k]=v}
    this.flags={...d.attempt.flags,...(o.flags||{})};this.U={cut:{},hl:{},seen:{},pad:'',ink:null,cur:0,...(o.U||{})};this.U.save=()=>this.persist();this.ev=o.ev||[];this.end=o.end||null;this.state='saved';this.sending=false;this.closed=d.attempt.status!=='active';
    this.persist();this.on=()=>{this.log('online');this.push()};this.off=()=>{this.log('offline');this.mark('offline')};addEventListener('online',this.on);addEventListener('offline',this.off);this.iv=setInterval(()=>this.tick(),500);this.pv=setInterval(()=>this.push(),slow?6e4:12e3);this.vis=()=>{if(document.hidden){this.persist();this.push()}};document.addEventListener('visibilitychange',this.vis);if(d.resumed)this.log('resume');if(Object.keys(this.dirty).length||this.end)setTimeout(()=>this.push(),50)}
  static async open(id){/* بدأ الآن، وورقته وصلت مع طلب البدء */if(slow&&LS.get('fresh',null)===id){LS.del('fresh');const c=LS.get(K(id),null);if(c?.exam)return new Session({exam:c.exam,attempt:c.at,student:c.student})}try{const d=await api('GET','/attempt',{id});return new Session(d)}catch(e){const c=LS.get(K(id),null);if(e.offline&&c?.exam)return new Session({exam:c.exam,attempt:c.at,student:c.student,resumed:1});throw e}}
  /* إجابات بقيت على الجهاز من جلسة سابقة */
  static pending(){return LS.keys('at:').map(k=>({id:k.slice(3),...LS.get(k,{})})).filter(x=>x.end||Object.keys(x.dirty||{}).length)}
  static async flush(){for(const p of Session.pending()){try{if(p.end){await api('POST','/submit',{id:p.id,answers:p.dirty,events:p.ev,auto:p.end.auto});LS.del(K(p.id))}else{await api('POST','/save',{id:p.id,answers:p.dirty,flags:p.flags,events:p.ev});LS.set(K(p.id),{...p,dirty:{},ev:[]})}}catch(e){if(e.offline)return false;if(e.status===404)LS.del(K(p.id))}}return true}
  persist(){const{save,...U}=this.U;this.stored=LS.set(K(this.id),{exam:this.exam,at:{...this.at,answers:this.A},student:this.student,dirty:this.dirty,flags:this.flags,U,ev:this.ev,end:this.end})}
  emit(k,d){this.dispatchEvent(new CustomEvent(k,{detail:d}))}
  mark(s){if(s!==this.state){this.state=s;this.emit('net',s)}}
  log(k){this.ev.push([Math.round(serverNow()),k]);if(this.ev.length>40)this.ev.shift()}
  get left(){return this.at.deadline?this.at.deadline-serverNow():null}
  set(id,v){if(this.closed||this.end)return;if(v==null||v==='')delete this.A[id];else this.A[id]=v;this.dirty[id]={v:v??null,t:Math.round(serverNow())};this.persist();this.mark(this.state==='offline'?'offline':slow?'local':'saving');this.emit('answer',id);this.later()}
  /* الإجابة محفوظة على الجهاز فورًا. إرسالها إلى الخادم يتجمّع في نسخة Google */
  later(){if(slow){this.tm??=setTimeout(()=>{this.tm=null;this.push()},25e3)}else{clearTimeout(this.tm);this.tm=setTimeout(()=>this.push(),900)}}
  flag(q){this.flags[q]?delete this.flags[q]:this.flags[q]=1;this.fd=1;this.persist();this.emit('answer',q);this.later()}
  async push(){if(this.sending||this.closed)return;if(this.end)return this.finish(this.end.auto);const d=this.dirty,ks=Object.keys(d);if(!ks.length&&!this.fd&&!this.ev.length&&this.state!=='offline'){this.mark('saved');return}
    this.sending=true;const snap=Object.fromEntries(ks.map(k=>[k,d[k]])),ev=this.ev.slice();try{const r=await api('POST','/save',{id:this.id,answers:snap,flags:this.flags,events:ev});for(const k of ks)if(this.dirty[k]===snap[k])delete this.dirty[k];this.ev=this.ev.slice(ev.length);this.fd=0;if(r.closed){this.closed=true;this.emit('closed')}else if(r.deadline!==undefined)this.at.deadline=r.deadline;this.persist();this.mark(Object.keys(this.dirty).length?slow?'local':'saving':'saved')}catch(e){this.mark(e.offline?'offline':'error');if(e.status===401)this.emit('login')}finally{this.sending=false}if(Object.keys(this.dirty).length&&(this.state==='saving'||this.state==='local')){if(slow)this.later();else{clearTimeout(this.tm);this.tm=setTimeout(()=>this.push(),600)}}}
  tick(){if(this.closed)return;const l=this.left;this.emit('tick',l);if(l!==null){if(!this.w10&&l<=6e5&&l>6e4){this.w10=1;this.emit('warn','بقيت 10 دقائق على نهاية الوقت.')}if(!this.w1&&l<=6e4&&l>0){this.w1=1;this.emit('warn','بقيت دقيقة واحدة.')}if(l<=0&&!this.end)this.finish(true)}}
  counts(){const s={all:0,some:0,none:0};for(const q of this.exam.q)s[qState(q,this.A)]++;return s}
  async finish(auto){if(this.fin)return;this.fin=1;this.end??={auto:!!auto,t:Math.round(serverNow())};this.persist();this.emit('ending',auto);try{while(this.sending)await new Promise(r=>setTimeout(r,80));const r=await api('POST','/submit',{id:this.id,answers:this.dirty,events:this.ev,auto:!!auto});this.closed=true;LS.set('res:'+this.id,r);LS.del(K(this.id));this.stop();this.emit('done',r)}catch(e){this.mark('offline');this.emit('waiting',e)}finally{this.fin=0}}
  stop(){clearInterval(this.iv);clearInterval(this.pv);clearTimeout(this.tm);removeEventListener('online',this.on);removeEventListener('offline',this.off);document.removeEventListener('visibilitychange',this.vis)}
}
