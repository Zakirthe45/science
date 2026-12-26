/* اختيار متوازن من بنك الأسئلة: يوزّع على الوحدات ثم الدروس، ولا يكرر المهارة نفسها إلا عند الحاجة */
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mix=(l,r)=>{const a=l.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export const match=(z,f)=>(!f.units?.length||f.units.includes(z.q.unit))&&(!f.lessons?.length||f.lessons.includes(z.q.L))&&(!f.d?.length||f.d.includes(z.q.d))&&(!f.types?.length||f.types.includes(z.q.type));
/* ترتيب بالتناوب بين الوحدات، ثم بين دروس كل وحدة */
const turns=(l,r)=>{const U=new Map();for(const z of l){const u=U.get(z.q.unit)||U.set(z.q.unit,new Map()).get(z.q.unit);(u.get(z.q.L)||u.set(z.q.L,[]).get(z.q.L)).push(z)}
  const q=mix([...U.values()],r).map(u=>mix([...u.values()],r)),o=[];while(q.length)for(let i=0;i<q.length;i++){const u=q[i],les=u.shift();o.push(les.shift());if(les.length)u.push(les);if(!u.length)q.splice(i--,1)}return o};
export function order(pool,f,r,avoid=new Set()){const l=mix(pool.filter(z=>match(z,f)),r).sort((a,b)=>avoid.has(a.e+'|'+a.q.id)-avoid.has(b.e+'|'+b.q.id)),g=new Set(),a=[],b=[];for(const z of l){const k=z.g||z.e+z.q.id;(g.has(k)?b:a).push(z);g.add(k)}
  const fresh=a.filter(z=>!avoid.has(z.e+'|'+z.q.id)),seen=a.filter(z=>avoid.has(z.e+'|'+z.q.id));return[...turns(fresh,r),...turns(seen,r),...turns(b,r)]}
export const pickN=(pool,f,n,r,avoid)=>order(pool,f,r,avoid).slice(0,n);
/* اختيار بمجموع درجات محدد تمامًا */
export function pickM(pool,f,total,r,avoid){let best=null;for(let k=0;k<160;k++){const o=order(pool,f,r,avoid),take=[];let s=0;for(const z of o)if(s+z.q.m<=total+1e-9){take.push(z);s+=z.q.m;if(total-s<1e-9)break}const gap=total-s;if(!best||gap<best.gap)best={gap,take};if(gap<1e-9)break}return best.take}
/* ترتيب الورقة: حسب الوحدة، ثم من الأسهل إلى الأصعب */
export const lay=(l,UN)=>{const u=Object.keys(UN).filter(k=>l.some(z=>z.q.unit===k)),o=u.map(k=>l.filter(z=>z.q.unit===k).sort((a,b)=>a.q.d-b.q.d||a.q.m-b.q.m));return{units:u,rows:o.flatMap((s,i)=>s.map((z,j)=>[z.e,z.q.id,`${i+1}.${j+1}`]))}};
export const TPL={short:{t:'اختبار قصير',m:20,min:20},unit:{t:'اختبار وحدة',m:40,min:45},full:{t:'اختبار شامل',m:50,min:60},final:{t:'اختبار نهائي تجريبي',m:100,min:120}};
