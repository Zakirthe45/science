// سجل التقويم: بنود المدرسة وأوزانها كما في ملف الرصد
const RUB=[{id:'a',t:'الملاحظة المنظمة',to:15,f:[['a1','وقفة 1: سلوك الطالب',4],['a2','وقفة 1: الأداء الأكاديمي',4],['a3','وقفة 2: سلوك الطالب',4],['a4','وقفة 2: الأداء الأكاديمي',4]]},{id:'b',t:'ملف الطالب',to:20,f:[['b1','الإجراءات التنظيمية',4],['b2','تحسين التعلم',4],['b3','المبادرات',4]]},{id:'c',t:'المهمة',to:15,f:[['c1','مجال 1',4],['c2','مجال 2',4],['c3','مجال 3',4]]},{id:'t',t:'الاختبارات',to:50,f:[['t1','اختبار 1',25],['t2','اختبار 2',25]]}];
const RUBF=[...RUB.flatMap(g=>g.f),['y','الامتحان النهائي',50]],RUBM=Object.fromEntries(RUBF.map(f=>[f[0],f]));
// الحساب كما في الملف: الفارغ صفر في المجموع، و done يخبر أن كل البنود رُصدت
function calcRub(m){m=m||{};const G=RUB.map(g=>{const sum=g.f.reduce((a,f)=>a+(m[f[0]]??0),0),max=g.f.reduce((a,f)=>a+f[2],0);return{...g,sum,got:sum*g.to/max,n:g.f.filter(f=>m[f[0]]!=null).length,done:g.f.every(f=>m[f[0]]!=null)}}),total=G.reduce((a,g)=>a+g.got,0),y=m.y??null;return{G,m,total,half:total/2,y,done:G.every(g=>g.done),any:G.some(g=>g.n)||y!=null,all:total/2+(y??0)}}
// الاختبارات تقبل الكسور، وبقية البنود أعداد صحيحة من 1 إلى 4
const rubBad=(k,v)=>{const f=RUBM[k];return v!=null&&(!(v<=f[2])||v<0||(f[2]===4&&(v<1||v%1)))},rubTip=k=>RUBM[k][2]===4?'اكتب 1 أو 2 أو 3 أو 4':`اكتب رقمًا من 0 إلى ${RUBM[k][2]}`;
