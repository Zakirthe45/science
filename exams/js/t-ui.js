/* أدوات مشتركة لصفحات المعلم */
import {h} from './util.js';
export const day=t=>new Date(t).toLocaleDateString('ar-BH-u-ca-gregory-nu-latn',{day:'numeric',month:'short'})+'، '+new Date(t).toLocaleTimeString('ar-BH-u-nu-latn',{hour:'numeric',minute:'2-digit'});
export const sel=(t,o,v,on,all)=>{const s=h('select',{onchange:()=>on(s.value)},all!=null&&h('option',{value:''},all),o.map(([k,n])=>h('option',{value:k},n)));s.value=v??'';const l=h('label.sel',h('span',t),s);l.s=s;return l};
export const inp=(t,v,on,p={})=>{const i=h(p.rows?'textarea':'input',{type:p.rows?null:'text',oninput:()=>on(p.type==='number'?(i.value===''?null:+i.value):i.value),...p});i.value=v??'';const l=h('label.sel.in2',{class:p.wide||p.rows?'wide':''},h('span',t),i);l.i=i;return l};
export const cls=p=>p==null?'':p>=80?'ok':p>=50?'part':'no';
export const GR={};
