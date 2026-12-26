/* رسوم الشهادات: عشرون ظاهرة علمية تُحسب لحظيًا. الإحداثيات: u.x من 0 إلى 1، وu.y من 0 (أعلى) إلى 1.414 */
const PRE=`#version 300 es
precision highp float;uniform vec2 R;uniform float T;uniform vec2 P;out vec4 O;
#define S smoothstep
const float PI=3.14159265;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*97.3);}
vec2 h22(vec2 p){float n=h2(p);return vec2(n,h2(p+n+17.7));}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return s;}
vec3 pal(float t,vec3 a,vec3 b,vec3 c,vec3 d){return a+b*cos(6.28318*(c*t+d));}
float ln(float d,float w){float a=fwidth(d);return 1.-S(w-a*.5,w+a,abs(d));}
/* لون الطيف المرئي: 0 أحمر، 1 بنفسجي */
vec3 spec(float t){vec3 c=vec3(0);c.r=S(-.06,.08,t)*(1.-S(.34,.50,t))+.42*S(.80,.93,t)*(1.-S(1.,1.08,t));c.g=S(.13,.33,t)*(1.-S(.52,.70,t))*.93;c.b=S(.46,.66,t)*(1.-S(.98,1.09,t));return pow(c,vec3(.75));}
float stars(vec2 u,float k,float d){vec2 g=u*k,i=floor(g),o=h22(i);float r=length(fract(g)-.2-.6*o);float b=step(d,h2(i+4.));return b*S(.11,.0,r)*(.35+.65*h2(i+9.));}
vec4 vor(vec2 p){vec2 i=floor(p),f=fract(p),mg,mr;float m=8.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=.12+.76*h22(i+g),r=g+o-f;float d=dot(r,r);if(d<m){m=d;mr=r;mg=g;}}float e=8.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 g=mg+vec2(x,y),o=.12+.76*h22(i+g),r=g+o-f;if(dot(mr-r,mr-r)>1e-5)e=min(e,dot(.5*(mr+r),normalize(r-mr)));}return vec4(sqrt(m),e,i+mg);}
`,POST=`
void main(){vec2 u=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/R.x;vec3 c=art(u);c+=(h2(gl_FragCoord.xy)-.5)/170.;O=vec4(clamp(c,0.,1.),1);}`;
export const ART={
waves:`vec3 art(vec2 u){vec2 g=vec2(0);float h=0.;vec2 s[3];s[0]=vec2(.20+.03*P.x,.17);s[1]=vec2(.80,.10+.02*P.y);s[2]=vec2(.56+.05*P.x,.47+.04*P.y);
 for(int i=0;i<3;i++){vec2 d=u-s[i];float r=length(d)+1e-4,k=i==2?95.:78.,a=S(0.,.035,r)/(1.+4.2*r),q=k*r-T*2.4;h+=cos(q)*a;g+=-sin(q)*k*a*d/r;}
 vec3 n=normalize(vec3(-g*.016,1.)),l=normalize(vec3(-.45,-.6,.62));float df=max(dot(n,l),0.),sp=pow(max(dot(reflect(-l,n),vec3(0,0,1)),0.),26.);
 vec3 c=mix(vec3(.004,.07,.12),vec3(.03,.62,.64),df*df);c+=vec3(.70,1.,.95)*sp*.95;c+=vec3(.0,.10,.11)*h*.35;float f=S(.50,.80,u.y);return mix(c,vec3(.004,.085,.125)+c*.13,f);}`,
spectrum:`vec3 art(vec2 u){float y=u.y/1.414+.035*sin(u.x*5.+T*.22)+.02*P.y+.10*u.x;vec3 c=spec(y*1.04-.02);
 float L=0.;for(int i=0;i<46;i++){float f=float(i),p=h1(f+3.)*1.02+.01,w=.0004+.0016*pow(h1(f+71.),4.);L=max(L,(1.-S(w,w+.0012,abs(y-p)))*(.35+.65*h1(f+11.)));}
 c*=1.-.9*L;c=mix(vec3(dot(c,vec3(.34,.5,.16))),c,.90)*.94;float gl=.93+.07*sin(u.x*26.+4.*fbm(vec2(u.x*3.,u.y*2.+T*.12)));c*=gl;c+=.12*pow(fbm(vec2(u.x*9.,u.y*1.5-T*.05)),3.);return c;}`,
sound:`vec3 art(vec2 u){vec2 p=u-vec2(.33,.28)-.02*P;float r=length(p),a=atan(p.y,p.x);vec3 c=vec3(.055,.045,.12);
 float env=.35+.65*pow(.5+.5*sin(a*3.+T*.5),2.);float wv=sin(a*24.+T*1.6)*.5+sin(a*41.-T*2.1)*.32+sin(a*9.+T)*.4;float q=r+wv*env*.017*S(.05,.22,r);
 float k=q*64.,id=floor(k);float w=.16+.26*(.5+.5*sin(id*.9-T*2.2));float l=1.-S(w-.03,w+fwidth(k)*1.2,abs(fract(k)-.5));
 vec3 o=mix(vec3(1.,.78,.25),vec3(1.,.27,.30),S(.05,.42,r));o=mix(o,vec3(.66,.16,.62),S(.36,.62,r));c+=o*l*(1.-S(.46,.60,r));c+=vec3(1.,.72,.35)*exp(-r*16.)*.9;return c;}`,
pearl:`vec3 art(vec2 u){vec2 ce=vec2(.5,.315),p=(u-ce)/.215;float r=length(p);vec2 q=u-ce;
 float w=fbm(u*3.+T*.02)*.55;float b=length(q*vec2(1.,1.25)+.03*sin(u.yx*7.))+w*.16;vec3 nac=pal(b*2.6+.12*P.x+T*.015,vec3(.30,.22,.32),vec3(.13,.11,.13),vec3(1.),vec3(.0,.28,.55));float gr=.5+.5*sin(b*210.);vec3 c=nac*(.62+.38*gr)*(1.15-.70*S(.2,.62,length(q)));
 c*=1.-.72*exp(-pow(length((u-ce-vec2(.0,.07))/vec2(.245,.215)),4.)*1.1);
 if(r<1.03){float z=sqrt(max(0.,1.-r*r));vec3 n=vec3(p,z);vec3 l=normalize(vec3(-.5-.35*P.x,-.7-.25*P.y,.72));float d=.5+.5*dot(n,l);vec3 ir=pal(z*.85+fbm(p*1.6+3.)*.38+.10*P.x+T*.02,vec3(.90,.86,.88),vec3(.10,.09,.10),vec3(1.),vec3(.02,.36,.62));vec3 s=ir*(.30+.78*pow(d,1.35));s=mix(s,vec3(.96,.70,.78),.20*pow(1.-z,2.));float sp=pow(max(dot(normalize(l+vec3(0,0,1)),n),0.),90.);s+=vec3(1.)*sp*.95+vec3(1.)*pow(max(dot(normalize(l+vec3(0,0,1)),n),0.),14.)*.16;s+=vec3(.55,.42,.62)*pow(1.-z,3.)*.45*S(-.2,1.,p.y);c=mix(c,s,1.-S(1.-fwidth(r)*1.5,1.,r));}
 float f=S(.50,.74,u.y);return mix(c,vec3(.115,.055,.13),f*.96);}`,
cochlea:`vec3 art(vec2 u){vec2 p=u-vec2(.62,.30);p=rot(.35+.08*P.x+T*.012)*p;float r=length(p)+1e-4,a=atan(p.y,p.x);float b=.205,s=log(r/.013)/b/ (2.*PI)*1.55-a/(2.*PI),f=fract(s),id=floor(s);float ang=a+id*2.*PI;
 float tube=sin(f*PI);vec3 c=mix(vec3(.45,.05,.16),vec3(1.,.55,.46),pow(tube,.75));float ridge=.5+.5*sin(ang*26.+f*3.);c*=.82+.18*ridge;c+=vec3(1.,.86,.72)*pow(max(0.,sin(f*PI-.55)),18.)*.55;
 float w=1.-S(.0,.055,min(f,1.-f));c=mix(c,vec3(.99,.90,.86),w*.92);
 float hc=ln(f-.42,.012)*step(.35,fract(ang*14.));float run=.5+.5*sin(ang*2.-T*2.2);c=mix(c,vec3(1.,.95,.55),hc*(.35+.65*run));c+=vec3(1.,.75,.3)*exp(-abs(f-.42)*26.)*run*.28;c*=1.-.45*exp(-r*30.);return c;}`,
neuron:`vec3 net(vec2 p,float k,vec3 col,float sp){p+=.16*vec2(fbm(p*2.),fbm(p*2.+7.))*2.;vec4 v=vor(p);float e=v.y;float pul=pow(.5+.5*sin(v.x*7.-T*sp+h2(v.zw)*6.28),10.);vec3 c=col*(exp(-e*34.)*.85+exp(-e*7.)*.14);c+=vec3(.85,.98,1.)*exp(-e*60.)*pul*1.1;return c*k;}
 vec3 art(vec2 u){vec3 c=mix(vec3(.05,.03,.17),vec3(.02,.015,.07),u.y);c+=net(u*3.1+.05*P,.38,vec3(.28,.20,.85),1.1);c+=net(u*5.2+vec2(3.)+.11*P,.95,vec3(.25,.75,1.),1.9);
 for(int i=0;i<4;i++){float f=float(i);vec2 s=vec2(.18+.64*h1(f*3.1+1.),.10+.36*h1(f*5.7+2.))+.012*P*(1.+f);vec2 d=u-s;float a=atan(d.y,d.x),r=length(d);float body=.022+.010*sin(a*5.+f*2.)+.006*sin(a*9.-f);float fire=pow(.5+.5*sin(T*1.3+f*1.9),6.);c+=vec3(1.,.55,.75)*exp(-max(0.,r-body)*48.)*(.55+fire*.8);c=mix(c,vec3(1.,.92,.90),1.-S(body*.45,body*.8,r));}
 return mix(c,vec3(.04,.03,.13)+c*.10,S(.46,.74,u.y));}`,
osteon:`vec3 art(vec2 u){vec2 p=u*3.4+.05*P;p+=.12*vec2(fbm(p*1.3),fbm(p*1.3+5.));vec4 v=vor(p);float r=v.x*(1.+.12*sin(8.*h2(v.zw)));float id=h2(v.zw);
 float rg=.5+.5*sin(r*95.+id*20.);float ang=id*6.28+T*.10+.6*P.x;float pol=.5+.5*sin(r*26.-ang*2.);vec3 a=vec3(.80,.42,.12),b=vec3(1.,.80,.42),d=vec3(.30,.36,.50);vec3 c=mix(mix(a,b,rg),d,pol*.42*id);
 float lac=S(.72,.80,ns(vec2(r*46.,id*90.)+p*26.))*S(.35,.65,rg);c=mix(c,vec3(.16,.06,.03),lac*.72);c=mix(c,vec3(.10,.035,.02),1.-S(.085,.105,r));c+=vec3(1.,.55,.25)*exp(-abs(r-.115)*60.)*.35;c=mix(c,vec3(.25,.10,.05),(1.-S(.0,.035,v.y))*.85);return c*(.86+.2*fbm(p*4.));}`,
muscle:`vec3 art(vec2 u){float x=u.x+.012*sin(u.y*4.+.4*P.x);float k=x*21.,id=floor(k),f=fract(k);float con=.5+.5*sin(u.y*3.2-T*.9+id*.23);float y=u.y*(62.)+h1(id)*7.+3.*sin(u.y*3.2-T*.9+id*.23)*.6;float z=fract(y);
 float band=S(.16,.22,z)*(1.-S(.72,.78,z));float zl=ln(z-.97,.022),hz=S(.40,.44,z)*(1.-S(.52,.56,z));vec3 c=mix(vec3(1.,.66,.64),vec3(.66,.05,.13),band);c=mix(c,vec3(.80,.17,.23),hz*.8);c=mix(c,vec3(.34,.0,.07),zl*.9);
 float rd=sin(f*PI);c*=.34+.72*pow(rd,.55);c+=vec3(1.,.85,.82)*pow(max(0.,sin(f*PI-.5)),16.)*.28;c*=.93+.13*con;float th=ns(vec2(x*260.,u.y*9.));return c*(.93+.14*th);}`,
iris:`vec3 art(vec2 u){vec2 p=u-vec2(.5,.335);float r=length(p),a=atan(p.y,p.x);float pu=.082+.012*sin(T*.7)-.02*P.y,ro=.262;vec3 c=vec3(.010,.013,.02);float t=(r-pu)/(ro-pu);
 float w=fbm(vec2(a*3./PI*4.,r*9.))*.12;float f1=fbm(vec2(cos(a)*9.+sin(a*31.)*.25,sin(a)*9.)*2.2+r*2.),fi=ns(vec2(a*62./PI,r*7.+f1*2.)),fi2=ns(vec2(a*128./PI,r*11.));
 vec3 am=vec3(.98,.60,.16),gr=vec3(.10,.55,.48),bl=vec3(.05,.26,.42);vec3 i=mix(am,gr,S(.10,.42,t+w));i=mix(i,bl,S(.45,1.,t+w));i*=.34+1.05*pow(fi*.62+fi2*.38,1.3);i+=vec3(.95,.90,.62)*S(.66,.92,fi)*.34*(1.-t);float col=exp(-pow((t-.27-w*.5+.03*sin(a*17.))*13.,2.));i=mix(i,vec3(.99,.80,.40),col*.30);
 i*=1.-.88*S(.76,1.02,t);i*=S(-.02,.07,t);float m=S(ro+.006,ro-.006,r);c=mix(c,i,m);c+=vec3(.06,.22,.26)*exp(-abs(r-ro)*20.)*.30;
 vec2 q=p-vec2(-.075-.02*P.x,-.085-.02*P.y);float win=S(.040,.034,max(abs(q.x+.18*q.y)*1.1,abs(q.y)*.8));c=mix(c,vec3(.80,.93,1.),win*.42);c+=vec3(.6,.8,.9)*S(.022,.0,length(p-vec2(.085,.10)))*.35;return c;}`,
atmos:`vec3 art(vec2 u){vec2 ce=vec2(.5+.03*P.x,3.05);float r=length(u-ce),h=(2.62-r);float y=r-2.62;vec3 c=vec3(.004,.006,.02);c+=vec3(.9,.95,1.)*(stars(u,46.,.80)+stars(u+.3,90.,.88)*.7)*S(.05,.22,y);
 float sx=u.x-.72-.05*P.x;float sun=exp(-sx*sx*9.);vec3 L=vec3(1.,.36,.06)*exp(-pow((y-.006)/.012,2.))*1.15+vec3(1.,.72,.30)*exp(-pow((y-.020)/.012,2.))*.95+vec3(.82,.95,1.)*exp(-pow((y-.040)/.017,2.))*.9+vec3(.16,.50,1.)*exp(-pow((y-.075)/.034,2.))*.95+vec3(.07,.16,.66)*exp(-pow((y-.135)/.060,2.))*.75;c+=L*(.50+.75*sun);
 for(int i=0;i<4;i++){float e=.030+.030*float(i)*(1.+.28*float(i));c+=vec3(.6,.8,1.)*ln(y-e,.0006)*.10;}
 c+=vec3(1.,.93,.80)*exp(-length(vec2(sx,(y-.018)))*30.)*1.5;
 float g=S(.004,-.004,y);vec3 e=vec3(.008,.02,.055)+vec3(.02,.05,.10)*fbm(u*vec2(4.,16.))*exp(y*3.);float ct=pow(fbm(u*vec2(16.,30.)+3.),7.)*S(.0,-.10,y)*S(-.45,-.12,y);e+=vec3(1.,.72,.34)*ct*4.5*step(.45,ns(u*130.));c=mix(c,e,g);return c;}`,
aurora:`float cur(vec2 u,float o,out float b){float y0=.40+.10*sin(u.x*2.6+o*2.+T*.10)+.05*sin(u.x*6.3-T*.16+o)+.10*(fbm(vec2(u.x*2.+o,T*.05))-.5);b=y0-u.y;float ray=ns(vec2(u.x*30.+o*9.+3.*sin(u.y*2.+o),T*.25))*.6+ns(vec2(u.x*85.+o*5.,T*.4))*.4;return S(-.012,.012,b)*exp(-b*(5.+5.*ray))*(.35+1.05*ray);}
 vec3 art(vec2 u){vec3 c=mix(vec3(.012,.02,.07),vec3(.01,.06,.09),S(0.,.6,u.y));c+=vec3(.9,.95,1.)*(stars(u,52.,.82)+.6*stars(u+.7,95.,.9))*S(.62,.3,u.y);float b;
 for(int i=0;i<3;i++){float a=cur(u+vec2(.04*P.x*float(i),0),float(i)*1.7,b);vec3 k=mix(vec3(.12,1.,.52),vec3(.25,.55,1.),S(.02,.20,b));k=mix(k,vec3(.90,.20,.72),S(.13,.36,b));c+=k*a*(.95-.22*float(i));}
 float m=.575+.05*fbm(vec2(u.x*3.,1.))+.022*fbm(vec2(u.x*14.,4.));float g=S(m,m+.003,u.y);vec3 gd=vec3(.008,.028,.05);vec2 rf=vec2(u.x+.006*sin(u.y*160.+T),1.10-u.y);float a2=cur(rf,0.,b);gd+=vec3(.03,.20,.14)*a2*.5*S(.62,.70,u.y)*S(1.0,.72,u.y);return mix(c,gd,g);}`,
throwx:`float cp(vec2 p,vec2 a,vec2 b,float r){vec2 d=b-a;float t=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*t)-r;}
 vec2 pos(float t){return vec2(.09+.82*t,.56-1.72*t*(1.-t)*1.06);}
 vec3 art(vec2 u){vec3 c=mix(vec3(1.,.83,.22),vec3(1.,.72,.10),S(0.,1.4,u.y));vec2 g=abs(fract(u*20.)-.5);c=mix(c,vec3(1.,.93,.62),(1.-S(.0,.06,.5-max(g.x,g.y)))*.55*S(.72,.60,u.y));
 float ph=fract(T*.10)*8.;for(int i=0;i<9;i++){float t=float(i)/8.;vec2 q=pos(t);float px=S(.0,-.003,abs(u.x-q.x)-.0012)*step(q.y,u.y)*step(u.y,.60)*step(.5,fract(u.y*46.));c=mix(c,vec3(.55,.28,.05),px*.55);}
 c=mix(c,vec3(.12,.11,.28),S(.002,-.001,abs(u.y-.60)-.0022)*step(.05,u.x)*step(u.x,.95));
 for(int i=0;i<9;i++){float t=float(i)/8.;vec2 q=pos(t);float R0=.034;float sh=S(.05,.0,length((u-vec2(q.x,.607))*vec2(1.,5.)))*.35;c=mix(c,vec3(.45,.22,.02),sh);vec2 d=(u-q)/R0;float r=length(d);float hot=exp(-pow(float(i)-ph,2.)*1.6);
  vec2 v=normalize(vec2(1.,-1.823*(1.-2.*t)));float sp=length(vec2(1.,1.823*(1.-2.*t)))*.045;vec2 e=q+v*(sp+.034);float ar=min(cp(u,q,e,.0030),min(cp(u,e,e-rot(.6)*v*.017,.0030),cp(u,e,e-rot(-.6)*v*.017,.0030)));c=mix(c,vec3(.86,.16,.10),S(.0012,-.0008,ar));
  if(r<1.05){float z=sqrt(max(0.,1.-r*r));vec3 n=vec3(d,z),l=normalize(vec3(-.45-.3*P.x,-.7,.6));float df=max(dot(n,l),0.);vec3 b=mix(vec3(.05,.10,.42),vec3(.16,.36,.95),df)+vec3(.05,.10,.3)*pow(1.-z,2.);b+=pow(max(dot(normalize(l+vec3(0,0,1)),n),0.),40.)*.8;b=mix(b,vec3(.95,.98,1.),hot*.35);c=mix(c,b,S(1.02,.96,r));}}
 return c;}`,
lights:`vec3 art(vec2 u){vec2 v=vec2(.5+.05*P.x,.215+.02*P.y),p=u-v;vec3 c=mix(vec3(.02,.025,.09),vec3(.32,.10,.26),exp(-abs(p.y)*9.)*.9);c+=vec3(1.,.50,.28)*exp(-length(p*vec2(1.,2.6))*9.)*.75;
 float sk=.03*S(.4,.9,ns(vec2(floor(u.x*36.),2.)))+.05*step(.55,h1(floor(u.x*36.)))*h1(floor(u.x*36.)+5.);float bl=step(p.y,0.)*step(-p.y,sk+.012);c=mix(c,vec3(.03,.025,.09),bl);vec2 wn=fract(vec2(u.x*180.,u.y*180.));c+=vec3(1.,.8,.5)*bl*step(.72,h2(floor(u*180.)))*step(.3,wn.x)*step(.4,wn.y)*.55;
 if(p.y>0.){float z=1./(p.y+.004),x=p.x*z;vec3 rd=vec3(.025,.025,.055);rd+=vec3(.10,.05,.08)*exp(-p.y*7.);
  float e=0.;vec3 l=vec3(0);for(int i=0;i<22;i++){float f=float(i),sd=mod(f,2.)*2.-1.,X=sd*(.16+1.05*h1(f+2.)*(.35+.65*h1(f*3.+1.)));X+=.05*sin(z*.18+f+T*.05);float w=.0045+.011*h1(f+8.);float d=abs(x-X);float a=exp(-d*d/(w*w))+.22*exp(-d/(w*4.));float br=.35+.65*S(.25,.75,ns(vec2(z*.9+sd*T*(2.2+2.*h1(f)),f*7.)));vec3 k=sd>0.?mix(vec3(1.,.06,.05),vec3(1.,.42,.08),h1(f+6.)):mix(vec3(1.,.97,.86),vec3(.62,.80,1.),h1(f+6.));l+=k*a*br;}
  float edge=ln(abs(x)-1.45,.012)+ln(x,.008)*step(.5,fract(z*.5+T*1.2));rd+=l*(.85+.75*S(0.,.12,p.y))+vec3(.9,.85,.7)*edge*.25*S(.0,.06,p.y);rd*=step(abs(x),3.4)*.6+.4;c=rd;}
 return mix(c,vec3(.03,.025,.07)+c*.10,S(.44,.66,u.y));}`,
ozone:`vec4 mol(vec2 p,float a,float sz){p=rot(a)*p/sz;vec4 o=vec4(0);for(int i=0;i<3;i++){float f=float(i);vec2 q=i==0?vec2(0,-.30):vec2(f==1.?-.62:.62,.22);vec2 d=(p-q)/.50;float r=length(d);if(r<1.04){float z=sqrt(max(0.,1.-r*r));vec3 n=vec3(rot(-a)*d,z),l=normalize(vec3(-.5,-.75,.7));float df=.5+.5*dot(n,l);vec3 b=i==0?mix(vec3(.55,.05,.16),vec3(1.,.36,.34),df):mix(vec3(.42,.03,.14),vec3(.96,.24,.28),df);b+=pow(max(dot(normalize(l+vec3(0,0,1)),n),0.),46.)*.8;b+=vec3(.4,.6,1.)*pow(1.-z,3.)*.35;float m=S(1.02,.97,r);o=vec4(mix(o.rgb,b,m),max(o.a,m));}}return o;}
 vec3 art(vec2 u){vec3 c=mix(vec3(.10,.20,.62),vec3(.50,.84,1.),S(0.,.75,u.y));float ry=0.;for(int i=0;i<6;i++){float f=float(i);float x=u.x+u.y*.35-(.12+.21*f)-.03*P.x;ry+=exp(-x*x*900.)*(.5+.5*sin(T*.8+f));}float sh=.50;c+=vec3(.62,.36,1.)*ry*.55*(1.-S(sh-.24,sh+.05,u.y));
 for(int k=0;k<3;k++){float f=float(k),s=.23-.055*f*-1.*.0-.05*(2.-f);s=.115+.055*f;vec2 g=(u+vec2(.012*T*(1.+f*.4)+.03*P.x*(f+1.),.004*sin(T*.4+f)+.02*P.y*(f+1.)))/s,i=floor(g);if(i.y<1.&&k==2)continue;float rn=h2(i+f*31.);if(rn<.45-.10*f)continue;vec2 q=fract(g)-.5-.10*(h22(i+f*7.)-.5);vec4 m=mol(q,rn*6.28+T*.12*(rn-.4),.30);float fade=mix(.45,1.,f/2.);c=mix(c,mix(vec3(.45,.72,1.),m.rgb,fade),m.a*mix(.75,1.,f/2.));}
 return c;}`,
em:`vec3 art(vec2 u){vec3 c=mix(vec3(.13,.05,.30),vec3(.05,.02,.16),length(u-vec2(.5,.3)));c+=vec3(.30,.12,.55)*exp(-length((u-vec2(.5,.33))*vec2(1.,1.9))*4.)*.55;vec2 q=rot(-.17-.05*P.y)*(u-vec2(.5,.335));float k=17.,t=T*1.5,A=.165,x=q.x;
 vec2 b=vec2(.42+.12*P.x,.36);float m=q.y/b.y*1.,s=q.x-q.y*b.x/b.y;float B=.145*2.0;float yb=B*sin(k*s-t);
 float fb=step(0.,m*yb)*step(abs(m),abs(yb));float lb=fb*(.10+.75*(1.-S(.10,.17,abs(fract(s*34.)-.5))));c=mix(c,vec3(.25,.85,1.),lb*.62);float db=abs(m-yb)/sqrt(1.+pow(B*k*cos(k*s-t)*b.y,2.))*b.y;c+=vec3(.35,.92,1.)*(S(.0042,.0016,db)+exp(-db*70.)*.30);
 c=mix(c,vec3(.95,.92,1.),S(.0022,.0008,abs(q.y)));
 float ye=-A*sin(k*x-t);float fe=step(0.,q.y*ye)*step(abs(q.y),abs(ye));float le=fe*(.12+.80*(1.-S(.10,.17,abs(fract(x*34.)-.5))));c=mix(c,vec3(1.,.55,.14),le*.72);float de=abs(q.y-ye)/sqrt(1.+pow(A*k*cos(k*x-t),2.));c+=vec3(1.,.66,.22)*(S(.0046,.0018,de)+exp(-de*70.)*.34);return c;}`,
cell:`vec3 art(vec2 u){vec3 c=mix(vec3(.01,.035,.06),vec3(.004,.012,.03),S(0.,1.,u.y));for(int i=0;i<7;i++){float f=float(i);vec2 s=vec2(h1(f+1.)*1.2-.1,h1(f*2.3+4.)*.75)+.02*P*(h1(f)+.4)+.01*vec2(sin(T*.2+f),cos(T*.17+f));float r=length(u-s),R0=.09+.05*h1(f+8.);c+=vec3(.05,.40,.36)*(S(R0,R0-.05,r)*.16+exp(-abs(r-R0)*60.)*.22)*(.4+.6*h1(f+3.));}
 vec2 p=rot(-.38+.05*P.x)*(u-vec2(.5,.315));float sp=.072+.036*sin(T*.45);float br=.0035*sin(atan(p.y,p.x)*6.+T);vec2 a=vec2(-sp*1.25,0.),b=-a;float R0=.150;float d1=length(p-a),d2=length(p-b);float k=.045;float hh=clamp(.5+.5*(d2-d1)/k,0.,1.);float d=mix(d2,d1,hh)-k*hh*(1.-hh)-R0+br;
 float in_=S(.004,-.004,d);vec3 cy=vec3(.02,.20,.20)+vec3(.05,.42,.34)*fbm(p*22.+T*.05)*.75;cy+=vec3(.1,.7,.55)*exp(d*26.)*.55;c=mix(c,cy,in_*.94);
 float ax=clamp(p.x/(sp*1.9),-1.,1.),env=.075*sqrt(max(0.,1.-ax*ax));float q=p.y/max(env,1e-3);float fib=(1.-S(.10,.32,abs(fract(q*5.5)-.5)))*step(abs(q),1.)*step(abs(p.x),sp*1.9);c+=vec3(.25,.95,.80)*fib*.36;
 for(int s=0;s<2;s++){float sd=float(s)*2.-1.;for(int i=0;i<7;i++){float f=float(i)-3.;vec2 q0=vec2(sd*(sp*1.05-.012*abs(f)*.55),f*.0185);vec2 d0=p-q0;float w=h1(f+sd*3.+9.);d0=rot(sd*.5*f*.22+w*.3)*d0;float l=length(vec2(max(abs(d0.x)-.018,0.),d0.y-sd*0.-.12*(w-.5)*d0.x))-.0062;c+=vec3(1.,.18,.72)*exp(-max(l,0.)*150.)*.62;c=mix(c,vec3(1.,.56,.90),S(.002,-.002,l)*.92);}vec2 ct=vec2(sd*sp*1.9,0.);c+=vec3(1.,.95,.55)*exp(-length(p-ct)*90.)*1.1;}
 c+=vec3(.35,1.,.72)*exp(-abs(d)*190.)*.9+vec3(.10,.55,.45)*exp(-abs(d)*32.)*.42;return mix(c,vec3(.006,.03,.045),S(.53,.76,u.y)*.94);}`,
dna:`vec3 art(vec2 u){vec3 c=mix(vec3(.03,.09,.24),vec3(.02,.20,.30),u.y/1.414);c+=vec3(.05,.25,.35)*exp(-abs(u.x-.17)*9.)*.6;c+=vec3(.5,.8,1.)*stars(u,30.,.72)*.25;float y=u.y,cx=.17+.012*P.x,A=.098,w=8.2,ph=T*.55;vec3 o=c;
 float an=y*w+ph;float N=19.;for(int pass=0;pass<2;pass++){
  float yi=(floor(y*N)+.5)/N,ai=yi*w+ph,x1=cx+A*cos(ai),x2=cx+A*cos(ai+2.35),z1=sin(ai),z2=sin(ai+2.35);float t=clamp((u.x-x1)/(x2-x1+1e-4*sign(x2-x1)),0.,1.);float inx=step(min(x1,x2),u.x)*step(u.x,max(x1,x2)),zz=mix(z1,z2,t);bool fr=zz>0.;if(fr==(pass==1)){float dy=(y-yi)/.0078;if(abs(dy)<1.&&inx>.5){float sh=sqrt(1.-dy*dy);float ty=h1(floor(y*N)+2.);vec3 k1=ty<.5?vec3(1.,.42,.36):vec3(1.,.80,.28),k2=ty<.5?vec3(.35,.80,1.):vec3(.55,.92,.55);vec3 k=t<.5?k1:k2;k*=(.35+.65*sh)*(fr?1.:.55);k*=.75+.25*S(.0,.03,abs(t-.5));o=mix(o,k,1.);}}
  for(int s=0;s<2;s++){float a=an+(s==0?0.:2.35),x=cx+A*cos(a),z=sin(a);if((z>0.)==(pass==1)){float sl=A*w*sin(a);float d=(u.x-x)/sqrt(1.+sl*sl)/(.0175*(1.+.18*z));if(abs(d)<1.){float sh=sqrt(1.-d*d);vec3 k=(s==0?vec3(.30,.95,.86):vec3(.62,.70,1.));k=k*(.22+.78*sh)*(.62+.38*z)+pow(max(0.,sh-.02*d),30.)*.35*step(0.,z);k+=vec3(1.)*pow(max(0.,1.-abs(d+.38)*2.4),3.)*.35;o=mix(o,k,S(1.,.90,abs(d)));}}}}
 return o;}`,
startrail:`vec3 art(vec2 u){vec2 ce=vec2(.60+.02*P.x,.20+.015*P.y),p=u-ce;float r=length(p),a=atan(p.y,p.x);vec3 c=mix(vec3(.02,.03,.12),vec3(.10,.10,.26),S(.0,.6,u.y));c+=vec3(.55,.26,.20)*S(.30,.62,u.y)*.55;
 for(int k=0;k<2;k++){float N=k==0?105.:190.,q=r*N,id=floor(q)+float(k)*500.;for(int j=0;j<3;j++){float f=id*3.+float(j);float st=h1(f)*6.283+T*.035,len=.55+.9*h1(f+3.3);float d=mod(a-st,6.2832);float on=S(0.,.02,d)*S(len,len-.10,d);float w=.10+.25*h1(f+7.);float l=1.-S(w,w+.22,abs(fract(q)-.5));float br=pow(h1(f+1.7),2.2);vec3 t=mix(vec3(1.,.78,.52),vec3(.62,.80,1.),h1(f+5.));c+=t*on*l*br*(k==0?.85:.42)*(.55+.45*d/len);}}
 c+=vec3(1.)*exp(-r*210.);float d1=.560+.05*sin(u.x*4.2+.6)+.012*sin(u.x*11.),d2=.605+.045*sin(u.x*3.1+3.2);vec3 s1=mix(vec3(.17,.09,.14),vec3(.05,.035,.085),S(0.,.12,u.y-d1)),s2=mix(vec3(.10,.055,.10),vec3(.035,.025,.065),S(0.,.16,u.y-d2));float rp=sin((u.y-d2)*520.+9.*fbm(u*vec2(7.,3.)))*.010*S(.20,.0,u.y-d2);c=mix(c,s1,S(d1,d1+.002,u.y));c=mix(c,s2+rp,S(d2,d2+.002,u.y));return c;}`,
wind:`vec3 art(vec2 u){vec2 p=u*vec2(1.5,2.3);float a=ns(p*1.05+vec2(T*.05,0.)+.05*P),b=ns(p*1.9+a*1.1+vec2(4.,T*.04));float s=u.y*2.2+a*.95+b*.36+.05*P.y;float k=s*30.,l=abs(fract(k)-.5)*2.;float aa=fwidth(k)*1.6;float w=.42+.30*sin(u.x*9.-T*1.4+floor(k)*1.7);float ln_=1.-S(w,w+aa,l);
 vec3 b0=mix(vec3(.02,.24,.42),vec3(.05,.50,.62),S(.3,1.6,s));b0=mix(b0,vec3(.96,.70,.38),S(1.75,2.9,s));vec3 li=mix(vec3(.72,.95,.98),vec3(1.,.95,.80),S(1.7,2.8,s));vec3 c=mix(b0,li,ln_*.62);c*=.90+.20*b;return c;}`,
crystal:`vec3 art(vec2 u){vec2 p=u*3.3;vec4 v=vor(p);float id=h2(v.zw),i2=h2(v.zw+5.);float an=id*3.1416;vec2 d=vec2(cos(an),sin(an));vec2 q=p-v.zw;float g=dot(q,d);float re=i2*1.5+g*.85+.10*sin(T*.3+id*6.);float ex=pow(sin(2.*(an+T*.06+.7*P.x)),2.);
 vec3 c=pal(re*.62,vec3(.60,.55,.60),vec3(.34,.32,.30),vec3(1.,1.12,1.30),vec3(.02,.30,.62));c=mix(vec3(dot(c,vec3(.33))),c,.86)*(.46+.62*ex)+.04;float st=.5+.5*sin(g*70.+id*9.);c*=.90+.12*S(.35,.65,st);float f=dot(q,vec2(-d.y,d.x));c=mix(c,vec3(1.),(1.-S(.004,.018,v.y))*.75);c+=exp(-v.y*26.)*.10;return c;}`};
let G=null;
/* سياق رسم واحد يُعاد استعماله. يرجع null إذا لم يدعم الجهاز WebGL2 */
export function gl(){if(G!==null)return G||null;try{const cv=document.createElement('canvas'),g=cv.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});if(!g){G=0;return null}const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);
  const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(x));return x},C={};
  const prog=k=>{if(C[k])return C[k];const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,'#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}'));g.attachShader(p,sh(g.FRAGMENT_SHADER,PRE+ART[k]+POST));g.bindAttribLocation(p,0,'a');g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error(g.getProgramInfoLog(p));return C[k]={p,R:g.getUniformLocation(p,'R'),T:g.getUniformLocation(p,'T'),P:g.getUniformLocation(p,'P')}};
  cv.addEventListener('webglcontextlost',()=>{G=null});
  G={cv,draw(k,w,h,t=0,px=0,py=0){if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}g.viewport(0,0,w,h);const p=prog(k);g.useProgram(p.p);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.uniform2f(p.R,w,h);g.uniform1f(p.T,t);g.uniform2f(p.P,px,py);g.drawArrays(g.TRIANGLES,0,3);return cv}}}catch(e){console.error(e);G=0}return G||null}
