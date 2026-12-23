/* ===== Soul: who each champion is =====
   identity.json gives every champion a realm, a weather, two colours and a signature: one of eighteen families of light and matter, tuned by eight numbers. This file plays them.
   A signature has four beats: it gathers, strikes, settles, and leaves embers; after that a very quiet trace stays behind the champion for as long as the page is open. Families are WebGL2 programs that
   WORLD (flow-world.js) runs twice a frame, behind the champion's picture and in front of it. Nothing here copies an ability from the game: a family says how someone moves, not what they cast.
   Without WebGL2, or with motion on Light or Off, only the colours and a small CSS accent remain. */
const SOUL = (() => {
  const TAU = 6.2831853;
  /* what every family can use. p: origin at the champion's face, y up, 1 is the height of the screen (less on a phone). T seconds since the start, H seconds since the strike, E when the entrance ends, I how much of the quiet trace is there.
     sst is smoothstep that may run backwards; eo leaves fast and lands softly; pu goes up and down again; ln is a line of light: a hot core and a coloured glow */
  const LIB = `#version 300 es
precision highp float;precision highp int;
uniform vec2 uRes,uO,uAt;uniform float uT,uTm,uS,uE,uSeed,uPx;uniform vec4 uP,uQ;uniform vec3 uA,uB;float uLay=0.;
#define T uT
#define H (uT-uS)
#define E uE
#define DIR uP.x
#define CNT uP.y
#define SPD uP.z
#define ANG uP.w
#define DEN uQ.x
#define WGT uQ.y
#define SPN uQ.z
#define RHY uQ.w
#define FRONT (uLay>.5)
#define TAU 6.2831853
float sq(float x){return x*x;}
float sst(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){float a=h1(p);return vec2(a,h1(p+a*7.7+3.1));}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
float fb3(vec2 p){float a=.55,s=0.;for(int i=0;i<3;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
float rdg(float n,float k){return pow(max(0.,1.-abs(2.*n-1.)),k);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float eo(float x){return 1.-exp2(-9.*clamp(x,0.,3.));}
float pu(float x,float a,float b){return sst(0.,a,x)*(1.-sst(a,b,x));}
float spr(float t,float f){return t<=0.?0.:1.-exp(-t*f*.62)*cos(t*f);}
vec3 hot(vec3 c,float k){return mix(c,vec3(1.,.99,.96),k);}
vec3 ln(float d,float w,vec3 c){float x=d/max(w,uPx*.7),k=min(1.,w/(uPx*.7));return (hot(c,.78)*exp(-x*x)*1.25+c*exp(-abs(x)*.42)*.42)*k;}
float seg(vec2 p,vec2 a,vec2 b,out float h){vec2 q=p-a,d=b-a;h=clamp(dot(q,d)/max(dot(d,d),1e-5),0.,1.);return length(q-d*h);}
/* their head and shoulders, roughly: whatever plays behind them fades out here, so the picture stays whole and the light seems to pass at their back */
float body(vec2 p){p-=vec2(0.,-.05);float w=p.y<0.?1.-.35*sst(0.,-.5,p.y):1.;p.y*=p.y<0.?.62:1.;return sst(.12,.33,length(p*vec2(w,1.)));}
vec3 vor(vec2 p,out vec2 id){vec2 n=floor(p),f=fract(p),mr=vec2(0.),mg=vec2(0.);float md=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),r=g+.12+.76*h2(n+g+uSeed)-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}
 md=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=mg+vec2(i,j),r=g+.12+.76*h2(n+g+uSeed)-f;vec2 df=r-mr;float q=dot(df,df);if(q>1e-5)md=min(md,dot(.5*(mr+r),df/sqrt(q)));}id=n+mg;return vec3(md,mr);}
`;
  const MAIN = `
out vec4 o0;
void main(){vec2 uv=gl_FragCoord.xy/uRes;float asp=uRes.x/uRes.y,k=clamp(asp,.62,1.);vec2 p=(uv-uO)*vec2(asp,1.)/k;
 float m=body(p);uLay=1.;vec4 f=sig(p,uv);f.rgb*=1.-.55*(1.-m);if(m>.003){uLay=0.;vec4 b=sig(p,uv);b.a=max(b.a,.50*sst(0.,uS*.8,T)*(1.-sst(uS+.05,uS+.55,T)));b*=m;f=vec4(f.rgb+b.rgb*(1.-clamp(f.a,0.,1.)),1.-(1.-clamp(f.a,0.,1.))*(1.-clamp(b.a,0.,1.)));}
 f.rgb=max(f.rgb,0.);float x=max(f.r,max(f.g,f.b)),l=1.-exp(-x*1.45);f.rgb=mix(f.rgb/max(x,1e-4),vec3(1.),.55*sst(1.1,3.2,x))*l; /* light keeps its colour as it gets brighter, and only the very hottest turns white */ f.rgb+=(h1(gl_FragCoord.xy)-.5)/255.*step(.004,f.a+dot(f.rgb,vec3(1.)));o0=vec4(max(f.rgb,0.),clamp(f.a,0.,.96));}`;

  /* ----- the eighteen families. Each returns light in rgb and, in a, how much of what lies behind it hides (matter, smoke, the dark inside a cut) ----- */
  const SIG = {
    /* quick cuts, one after another, each opening for a moment into a dark gash, then silence */
    cuts: `vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.;float gap=mix(.17,.085,RHY)*(1.+WGT*.9),slow=mix(.10,.26,WGT);
 for(int i=0;i<5;i++){if(float(i)>=CNT)break;float f=float(i),last=step(CNT-1.5,f);bool fr=mod(CNT-1.-f,2.)<.5;if(fr!=FRONT&&last<.5||last>.5&&!FRONT&&T<E-.2&&H-f*gap<0.)continue;if(last<.5&&fr!=FRONT)continue;
  float h=H-f*gap;if(h<-.16)continue;float odd=mod(f,2.),an=DIR+(h1(vec2(f,uSeed))-.5)*.7+odd*mix(.7,2.2,h1(vec2(f+3.,uSeed)))*(1.-last*.5);
  vec2 o=(h2(vec2(f+7.,uSeed))-.5)*vec2(.62,.40)*(1.-.7*last)+vec2(0.,-.05);vec2 q=rot(an)*(p-o);float len=mix(.62,1.05,h1(vec2(f+1.,uSeed+2.)))*mix(1.,1.25,last),x=q.x/len;if(abs(x)>1.25)continue;
  float cv=mix(.62,.02,ANG)*(odd>.5?-1.:1.)+SPN*.3,d=(q.y-cv*(q.x*q.x-.10))/sqrt(1.+sq(2.*cv*q.x));
  float hd=-1.15+2.35*eo(h/slow*.42),lit=sst(hd+.01,hd-.06,x),tp=pow(max(0.,1.-x*x),.75),w=mix(.0022,.0075,WGT)*tp+.0004;
  if(h<0.){float k=sst(-.13,0.,h);c+=uA*exp(-sq(d/.0016))*k*.35*tp;continue;}
  float op=pu(h-slow*.35,.07+.08*WGT,.42+.32*WGT)*mix(.016,.075,WGT)*tp*tp*(1.+.35*(fb3(vec2(x*9.,f))-.5)),in_=sst(op,op*.55,abs(d))*step(.0006,op);
  float life=exp(-max(0.,h-slow)*mix(5.2,3.,WGT))*(1.-sst(E-.3,E,T));
  a=max(a,in_*.94*lit);c*=1.-in_*lit*.9;c+=uB*in_*lit*rdg(fb3(vec2(x*5.-h*3.,d*30.)),5.)*.55*life;
  c+=ln(abs(d)-op,w*(1.+1.8*exp(-h*16.)),uA)*lit*life*1.35;
  float side=step(0.,d*cv+1e-6*d),wk=ns(vec2(x*2.2-h*5.,d*150.+f*9.));c+=mix(uA,uB,.35)*pow(wk,3.)*exp(-abs(d)/mix(.035,.10,WGT))*lit*exp(-h*9.)*tp*(.35+.95*side);
  if(hd<1.15)c+=hot(uA,.85)*exp(-length(vec2((x-hd)*len,d*7.))*26.)*1.6;
 }
 float lt=H-(CNT-1.)*gap;if(!FRONT&&lt>0.){float r=length(p);c+=uA*exp(-r*r*5.)*.42*exp(-lt*6.5)*(.6+.8*WGT);float ry=pow(ns(vec2(atan(p.y,p.x)*9.,uSeed)),4.);c+=uB*ry*exp(-r*2.6)*exp(-lt*9.)*.9;}
 if(!FRONT&&T>E-.4){float s=sst(E-.4,E+.5,T);vec2 q=rot(DIR)*(p-vec2(.02,-.04));float x=q.x/.95,cv=mix(.45,.02,ANG)+SPN*.3,d=q.y-cv*(q.x*q.x-.10),tp=max(0.,1.-x*x),g=fract(uTm*.13)*5.-2.;c+=ln(d,.0012*tp+.0002,uA)*tp*s*(.16+.9*exp(-sq((x-g)*5.)));}
 return vec4(c,a);}`,
    /* straight, fast lines: shots that cross the whole screen, with rings where they broke through the air */
    volley: `vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,sp=mix(5.5,10.,SPD)*(1.-.35*WGT),grp=CNT<4.?1.:RHY>.6?1.:RHY<.35?CNT:2.;
 for(int i=0;i<9;i++){float f=float(i);if(f>=CNT)break;bool fr=mod(f+CNT,2.)>.5;if(CNT<1.5)fr=true;if(fr!=FRONT)continue;
  float m=f-(CNT-1.)*.5,gp=min(.17,.66/max(CNT,1.)),j=h1(vec2(f,uSeed)),off=m*gp+(j-.5)*gp*.7*(1.-ANG*.6),h=H-floor(f/grp)*mix(.16,.075,RHY)-j*.035;if(h<-.1)continue;
  float an=DIR+m*mix(.10,.0,ANG)+SPN*.05*m;vec2 q=rot(an)*(p-vec2(0.,-.06));float v=q.y-off,u=q.x,hd=-.95+max(h,0.)*sp;
  float th=mix(.0030,.0100,WGT)*mix(1.,.62,min(1.,CNT/9.))*(.75+.5*j)*(CNT<2.5?1.7:1.),tl=mix(.5,1.15,WGT),b=hd-u,on=sst(-.004,.006,b);
  if(h<0.){c+=uA*exp(-sq(v/.0013))*.20*sst(-.1,0.,h);continue;}
  float t=on*exp(-b/tl*2.2);c+=ln(v,th*(.35+.65*sst(0.,.5,b)*exp(-b*.8)),mix(uA,uB,j*.6))*t*1.5;
  c+=hot(uA,.9)*exp(-sq(length(vec2(b*.32,v))/(th*3.2)))*1.9+uA*exp(-length(vec2(b*.45,v))*mix(34.,17.,WGT))*.75;
  float cone=abs(v)-max(b,0.)*mix(.10,.21,WGT);c+=uB*exp(-sq(cone/(.0035+.02*max(b,0.))))*exp(-max(b,0.)*4.2)*on*.42;
  float age=max(0.,b/sp),wob=(fb3(vec2(u*4.-uTm*.3,f*7.+age*2.))-.5)*.05*age*3.,wd=th*1.4+age*.022;float tr=on*exp(-sq((v-wob)/wd))*exp(-age*(CNT<3.5?2.:3.3));c+=mix(uA,uB,.5)*tr*.42*(.4+.6*ns(vec2(u*16.,v*140.)));
  for(int r=0;r<2;r++){float ur=(float(r)-.5)*.72+(j-.5)*.3,ag=(hd-ur)/sp;if(ag<0.||ag>.5)continue;float R=mix(.035,.13,WGT)*(.5+.9*eo(ag*2.4))*(.7+j*.6);vec2 g=vec2((u-ur-ag*.10)/.34,v);float l=length(g),e=abs(l-R);c+=ln(e*mix(.4,1.,abs(g.y)/max(l,1e-3)),.0016,uB)*exp(-ag*9.)*(.45+.55*WGT);}
 }
 if(!FRONT){float h=H-.8/sp;if(h>0.){float r=length(p);c+=uA*exp(-r*r*7.)*exp(-h*7.)*.4;}}
 if(!FRONT&&T>E-.4){float s=sst(E-.4,E+.5,T);for(int i=0;i<3;i++){float f=float(i);vec2 q=rot(DIR)*(p-vec2(0.,-.06));float v=q.y-(f-1.)*.19-(h1(vec2(f,uSeed+4.))-.5)*.12,g=fract(uTm*(.045+.02*f)+f*.37)*4.4-2.2,b=g-q.x;c+=ln(v,.0011,uA)*s*(.035+.55*step(0.,b)*exp(-b*3.))*exp(-abs(q.x)*.9);}}
 return vec4(c,a);}`,
    /* the picture's air breaks like glass from one point; plates tilt, catch the light and drift apart */
    shatter: `vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.;vec2 o=vec2(cos(DIR),sin(DIR))*.13+vec2(0.,-.03),q=p-o;float r=length(q);vec2 dr=q/(r+1e-3);float ex=sst(.04,1.05,H)*(1.-.35*WGT);
 float sc=mix(2.6,4.6,CNT/12.),lr=log(1.+r*4.5)/4.5*2.4;vec2 g=mix(dr*lr,q*1.15,ANG*.45)/(1.+ex*.38)*sc;g=rot(SPN*ex*.35)*g;vec2 id;vec3 v=vor(g*vec2(1.,mix(1.,.62,ANG)),id);float k=h1(id+uSeed),k2=h1(id*1.7+9.);
 float R=1.7*eo(H/.55),seen=sst(R,R-.10,r+k*.12),px=max(sc*.9*uPx,.004);
 float shr=mix(.012,.42,ex*ex)*(.5+k)+ex*.02,pl=sst(shr,shr+px*2.5,v.x)*seen,al=1.-sst(.35+k*.35,.75+k*.45,H/(E-uS));
 vec2 nd=vec2(cos(k*TAU),sin(k*TAU));float sh=.5+.5*sin(dot(q,nd)*7.+k2*TAU+H*(2.+3.*k)),gl=pow(sh,7.),bv=sst(shr+.10,shr,v.x);
 bool mine=FRONT?(k>.62&&r>.30):(k<=.62||r<=.30);
 if(mine){vec3 pc=mix(uA,uB,k2);float m=FRONT?.75:1.;c+=pc*pl*al*(.07+.62*gl+.55*bv*(.3+gl))*m;c+=hot(pc,.8)*pl*al*pow(sh,42.)*.8*m;a=pl*al*(.34+.28*k)*(1.-.5*gl);}
 float e=v.x/sc*1.6,fr=exp(-sq((r-R*.98)*13.))*exp(-H*3.);if(!FRONT&&H>0.){c+=ln(e,.0016+.004*exp(-H*8.)*exp(-r*2.),uA)*seen*exp(-H*3.4)*exp(-r*.7)*1.2;c+=uB*fr*.35;c+=hot(uA,.7)*exp(-r*r*mix(40.,16.,WGT))*exp(-H*9.)*1.5;}
 if(H<0.&&!FRONT){float w=sst(-.12,0.,H);c+=uA*exp(-sq(r/mix(.16,.04,w)))*w*.5;c+=ln(e,.0012,uA)*exp(-r*18.)*w;}
 if(!FRONT&&T>E-.5){float s=sst(E-.5,E+.5,T),far=sst(.24,.62,r)*exp(-max(0.,r-.6)*1.5),gl2=pow(.5+.5*sin(uTm*.35+k*TAU+dot(q,nd)*4.),14.);vec2 i2;vec3 v2=vor(q*vec2(1.,mix(1.,.62,ANG))*sc*.62+3.,i2);float kk=h1(i2+2.);c+=ln(v2.x/sc,.0010,uA)*far*s*(.05+.40*pow(.5+.5*sin(uTm*.3+kk*TAU),10.));}
 return vec4(c,a);}`,
    /* fire that rises round them, leans, and sinks to a low burn */
    blaze: `vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,t=uTm*(.8+.7*SPD),lean=cos(DIR),y=uv.y,x=p.x-lean*y*.8;
 float gr=H<0.?.16*sst(0.,uS,T):mix(.16,1.,eo(H/mix(.34,.60,WGT)))*(1.-.90*sst(.24+.14*WGT,E-uS+.12,H)),q=sst(E-.35,E+.3,T);gr=mix(gr,.10,q);
 float side=sst(.05,.75,abs(p.x+.12*lean)),lob=(FRONT?.30+.45*side:.62+.55*side)+.13*cos(p.x*CNT*1.7+SPN*4.+uSeed),up=gr*lob*(1.15-.2*WGT);
 float w1=fb3(vec2(x*2.1+uSeed+uLay*5.,y*1.5-t*.8))-.45;vec2 g=vec2(x*(FRONT?4.4:5.6)+w1*(2.6+2.*y),y*1.9-t*1.9);float n=fbm(g+vec2(0.,w1*1.4)),l=rdg(fb3(g*vec2(.62,.55)+vec2(7.,t*.35)),1.6),fine=fb3(vec2(x*15.+w1*7.,y*4.4-t*3.6));
 float h=y/max(up,.012),v=n*.62+l*.52+.16*(fine-.5);v=v-mix(.18,.92,pow(clamp(h,0.,1.6),.8));v-=.30*exp(-y*16.)*(1.-n);
 float k=clamp(v*2.5,0.,1.);k=mix(k,floor(k*4.+.5)/4.,ANG*.35);float br=mix(1.,.42,q)*(H<0.?.7:1.);
 vec3 col=mix(uA*uA*uA*.45,uA*vec3(1.,.82,.80),sst(.02,.38,k));col=mix(col,mix(uA,uB,.85),sst(.34,.66,k));col=mix(col,hot(uB,.35)*1.35,sst(.72,1.,k));
 float on=sst(0.,.10,k);c=col*on*br*(.75+1.15*k);c+=uB*sst(.0,.05,v)*sst(.13,.04,v)*.50*br;a=on*.90*mix(1.,.6,q);
 float sm=fbm(vec2(x*2.4+w1*2.,y*1.7-t*.6)),sk=sst(.46,.78,sm)*sst(-.75,-.12,v)*(1.-on)*(1.-q)*step(0.,H);a=max(a,sk*.50);c+=uA*sk*.06;
 c+=uA*exp(-y/max(gr*.55,.05))*.15*br*(1.-uLay)*(1.-on);if(H>0.&&!FRONT)c+=uB*exp(-dot(p,p)*3.)*exp(-H*6.)*.45;return vec4(c,a);}`,
    /* water that comes in, stands up, breaks, and drains to a low shining line */
    tide: `vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,cs=cos(DIR),s=cs<-.05?-1.:1.,mid=1.-sst(.25,.6,abs(cs)),t=uTm,q=sst(E-.35,E+.45,T),n=clamp(CNT*.5,1.,3.);float bot=-uO.y/clamp(uRes.x/uRes.y,.62,1.);
 for(int i=0;i<3;i++){float f=float(i);if(f>=n)break;float bk=1.-uLay,dl=f*.10+(FRONT?.10:0.),h=H-dl;
  float go=clamp((h+.12)/mix(.62,.95,WGT),0.,1.5),xc=mix(-1.5+3.1*(1.-exp(-go*2.1))/.9,0.,mid),ri=pu(h+.10,mix(.26,.40,WGT),E-uS+.05),hi=(FRONT?.30:.78)*(.72+.28*DEN)*(1.-.17*f);
  float x=p.x*s;float ly=p.y-bot;float over=.55*(1.-mid)*sq(max(ly-.12,0.))*ri;x-=over;
  float hump=exp(-sq((x-xc)/mix(.34,.62,WGT))),bkS=x<xc?.42:.0;hump=max(hump,(1.-mid)*sst(xc+.05,xc-.45,x)*.62);
  float lvl=(FRONT?.035:.075)*(1.+f*.55)*sst(-.15,.15,h)*mix(1.,.8,q)+ri*hi*hump;
  float rp=.013*sin(x*(9.+3.*f)-t*(2.1+f*.6)*(.6+SPD)+f*2.)+.008*sin(x*21.+t*2.7+f)+(ANG*.03+.012)*(fb3(vec2(x*7.-t*1.2,f+t*.4))-.5)*(1.+5.*ri);rp+=SPN*.03*sin(x*5.-t*2.4)*ri;
  float d=lvl+rp-ly;if(d<-.10)continue;
  float in_=sst(0.,.0035,d),dp=exp(-max(d,0.)*5.5);vec2 cp=vec2(x*3.4+over*2.,ly*5.2-ri*1.6)+vec2(-t*.35,t*.15);float w=fb3(cp+f*5.),ca=rdg(fb3(cp*1.3+w*1.9+vec2(t*.28,-t*.22)),7.);
  vec3 body=mix(uA*uA*.05,uA*uA*.46,dp*dp)+mix(uA,uB,.4)*ca*(.03+.46*dp)*(1.-.45*ri*hump);float br=mix(1.,.55,q)*(FRONT?.9:1.-.18*f);
  float str=ns(vec2(d*26.+w*3.,x*3.-t));body+=uA*pow(str,2.5)*.42*ri*hump*dp;
  c=mix(c,body*br,in_*.86);a=max(a,in_*mix(.62,.80,ri)*(FRONT?.72:.9)*mix(1.,.45,q));
  float fo=in_*exp(-max(d,0.)*mix(48.,11.,ri*hump))*sst(.40,.64,fb3(vec2(x*13.-t*1.7,ly*13.+t*.5))+.25*ri*hump);c+=hot(uB,.72)*fo*(.30+.75*ri*hump)*br;
  c+=ln(d,.0021,uB)*(.40+.65*ri)*br;c+=uA*exp(-max(-d,0.)*26.)*(1.-in_)*.22*ri;
 }
 if(!FRONT&&H>0.)c+=uA*exp(-dot(p,p)*4.)*exp(-H*5.)*.22;return vec4(c,a);}`,
    /* a flower of light that opens ring by ring from behind their shoulders */
    bloom: `vec4 sig(vec2 p,vec2 uv){if(FRONT){float h=H-.02;if(h<0.)return vec4(0.);float r=length(p),R=.95*eo(h*.42),d=r-R;return vec4(ln(d,.0016,uB)*exp(-h*4.2)*.8+uA*exp(-max(R-r,0.)*9.)*step(r,R)*exp(-h*5.5)*.16,0.);}
 vec3 c=vec3(0.);float a=0.;vec2 o=vec2(0.,-.05),pp=p-o;float r=length(pp),an=atan(pp.y,pp.x),q=sst(E-.4,E+.4,T);
 for(int j=3;j>=0;j--){float f=float(j),op=spr(H-f*.075+.05,mix(15.,8.,WGT))*(H-f*.075+.05>0.?1.:0.);if(op<=.01)continue;float n=max(3.,CNT+(f>1.5?CNT*.0+2.:0.)),L=(.15+.145*f)*op*(1.+.06*q),as=an-DIR+f*TAU*.5/n+SPN*(.9*(1.-exp(-max(H,0.)*3.))+uTm*.035)*(mod(f,2.)<.5?1.:-.7)-(1.-op)*1.1;
  float se=TAU/n,la=as-se*floor(as/se+.5);vec2 l=vec2(cos(la),sin(la))*r;float s=l.x/max(L,.001);if(s<=0.||s>1.02)continue;
  float pt=mix(1.35,.62,ANG),wd=L*tan(min(1.,PIN(n)))*mix(.92,1.05,ANG)*pow(max(0.,sin(3.14159*pow(clamp(s,0.,1.),mix(.72,.62,ANG)))),pt)*.80;wd*=1.+.05*sin(s*26.+f)*(1.-ANG);
  float e=wd-abs(l.y),m=sst(0.,.0045,e);float vein=exp(-sq(l.y/.0016))*.5+.32*rdg(fract(abs(l.y)/max(wd,.01)*2.5+s*1.4),9.)*sst(0.,.4,s);
  float er=sst(.0,1.,(H-.50-f*.05)/(E-uS-.42)),dis=sst(er*1.25-.18,er*1.25,ns(pp*24.+f)+.30*(1.-s));float lv=mix(dis,1.,0.)*(1.-sst(E-.3,E,T));
  vec3 pc=mix(uA,uB,clamp(f*.30+.35*s-.1,0.,1.));float sh=(.10+.70*s*s+.22*sst(0.,1.,.5+l.y/max(wd,.01)*.5));vec3 col=pc*sh+hot(pc,.45)*vein*.35*s+hot(pc,.7)*exp(-sq(e/.0032))*.62;
  col+=uB*exp(-sq((er*1.25-.09-ns(pp*24.+f)-.30*(1.-s))*14.))*er*.9*(1.-sst(E-.3,E,T));
  float al=m*lv;c=mix(c,col*(.8+.5*exp(-max(H,0.)*4.)),al*.86);a=max(a,al*.74);
  c+=pc*q*(exp(-sq(e/.0022))*.20+m*.028*s)*(.75+.25*sin(uTm*.5+f*1.7));}
 float g=exp(-r*r*34.);c+=hot(uB,.55)*g*(H>0.?exp(-H*3.2)*1.5:sst(-.12,0.,H)*1.0);c+=uA*exp(-r*r*5.)*(H>0.?exp(-H*3.):0.)*.35;return vec4(c,a);}`,
    /* wind you can see: long brush strokes that go round them or tear past */
    gale: `vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,wh=sst(.32,.45,abs(SPN)),sg=SPN<0.?-1.:1.,vib=sst(.65,.9,RHY)*(1.-sst(.05,.25,ANG)),q=sst(E-.35,E+.4,T);
 for(int i=0;i<8;i++){float f=float(i),n=CNT+1.;if(f>=n)break;float j=h1(vec2(f,uSeed)),j2=h1(vec2(f+4.,uSeed)),h=H-f*mix(.05,.03,SPD)+.06;if(h<=0.)continue;float u,v,dp=1.;
  if(wh>.5){vec2 g=p-vec2(.03*sin(uTm*2.+f),mix(-.42,.34,(f+.5)/n));float ti=.24+.06*j,R=mix(.40,.20,(f+.5)/n)*(1.+.5*j)*(1.+.35*WGT)*mix(1.5,1.,eo(h*.5));g=rot((j-.5)*.35)*g;bool lo=g.y<0.;if(lo!=FRONT)continue;g.y/=ti;float r=length(g),an=atan(g.y,g.x)*sg;v=(r-R)/length(vec2(g.x/r,g.y/r/ti));u=mod(an-f*2.1,TAU)/TAU;dp=.55+.45*(FRONT?1.:.6);
   float w0=1.;float sweep=h*mix(1.5,2.4,SPD),ph=fract(u-uTm*.05*sg);float hd=min(sweep,1.);float bl=sst(0.,.35,u/max(hd,.01))*sst(hd,hd-.05,u);if(sweep<1.)w0=bl;else w0=.35+.65*pow(.5+.5*cos((u-sweep)*TAU),2.);u*=R*6.;dp*=w0;}
  else{if((mod(f,2.)>.5)!=FRONT)continue;vec2 g=rot(DIR)*(p-vec2(0.,-.05));u=g.x;float am=mix(.10,.035,ANG)*(1.-vib*.6);v=g.y-(f-(n-1.)*.5)*(.60/n)-(j-.5)*.05-am*sin(u*mix(2.6,4.,j)+j2*6.-uTm*(1.2+2.*SPD));
   if(vib>.01)v-=vib*.034*sin(u*(9.+2.*f)+f)*sin(uTm*(17.+3.*f))*exp(-max(h-.2,0.)*2.2)*exp(-u*u*1.5);
   v-=sg*abs(SPN)*.5*u*u*(f/n-.5);float hd=-1.7+h*mix(4.5,8.5,SPD)*(1.-.3*WGT),b=hd-u,tl=mix(1.1,2.6,WGT+vib);dp=sst(0.,.05,b)*exp(-max(b,0.)/tl);if(vib>.01)dp=max(dp,sst(0.,.05,b)*.55*vib);}
  float w=mix(.010,.046,j*j)*(1.+1.1*WGT)*(1.-vib*.75),x=v/w;if(abs(x)>5.)continue;
  float fi=ns(vec2(u*2.2-uTm*3.,x*4.5+f*11.)),f2=ns(vec2(u*5.-uTm*5.,x*13.+f*3.)),env=exp(-x*x*1.1),fade=(1.-sst(E*.55-uS*.5,E-uS+.1,h))*dp;vec3 col=mix(uA,uB,clamp(j2+.25*x,0.,1.));
  c+=col*env*(.10+.62*pow(fi,1.8)+.35*pow(f2,3.))*fade*1.15;c+=ln(v-w*.85,.0013+.0014*WGT,uB)*fade*(.45+.55*fi);c+=hot(uB,.5)*exp(-sq((v+w*.35)/(w*.10)))*pow(fi,3.)*fade*.6;a=max(a,env*.16*fade*(1.-j));
  float idl=q*exp(-x*x)*(.045+.10*pow(fi,2.5))*dp*(FRONT?.45:1.);c+=col*idl;if(vib>.5)c+=ln(v,.0010,col)*q*.16*exp(-u*u*1.4);}
 if(!FRONT&&H>0.)c+=uA*exp(-dot(p,p)*5.)*exp(-H*5.5)*.32;return vec4(c,a);}`,
    /* lightning that hits, flickers, hits again */
    thunder: `float gv=9.;float jg(float u,float s){float o=0.,a=1.,f=5.;for(int i=0;i<4;i++){float x=u*f+s*13.7,k=floor(x);o+=a*(mix(h1(vec2(k,s)),h1(vec2(k+1.,s)),x-k)-.5);a*=.52;f*=2.17;}return o;}
float bo(vec2 p,vec2 a,vec2 b,float s,float am,out float u){vec2 d=b-a;float L=length(d);d/=L;vec2 q=p-a;u=dot(q,d)/L;gv=9.;if(u<-.05||u>1.05)return 9.;float v=dot(q,vec2(-d.y,d.x)),e=sst(0.,.12,u)*(.35+.65*sst(1.,.85,u)),o=jg(u*L*1.4,s)*am*e,o2=jg((u+.012/L)*L*1.4,s)*am*e;gv=abs(v-o*.35);return abs(v-o)/sqrt(1.+sq((o2-o)/.012));}
vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,sum=0.;vec2 dv=vec2(cos(DIR),sin(DIR)),nv=vec2(-dv.y,dv.x);float am=mix(.10,.30,ANG)*(1.+.3*WGT);
 for(int i=0;i<6;i++){float f=float(i);if(f>=CNT)break;float j=h1(vec2(f,uSeed)),h=H-f*mix(.15,.07,RHY)*(1.+.4*WGT);if(h<-.08)continue;bool fr=mod(f+CNT,2.)>.5;
  float re=step(.11,h)+step(.21+.05*j,h)*step(.5,j),h0=h<.11?h:h<.21+.05*j||j<.5?h-.11:h-.21-.05*j,env=h<0.?0.:(exp(-h0*mix(17.,10.,WGT))*(re>.5?.72:1.)+.10*exp(-h*4.))*(1.-sst(E-.3,E,T));sum+=env;if(fr!=FRONT)continue;
  float m=(f-(CNT-1.)*.5)/max(CNT-1.,1.);vec2 e=nv*m*1.15+dv*(.18+.25*j)+vec2(0.,-.08),s=e-dv*1.65+nv*(j-.5)*.8;if(CNT>3.5&&FRONT)e+=nv*sign(m+.01)*.18;float sd=f*3.1+uSeed+re*7.;
  float u,d=bo(p,s,e,sd,am,u),gr=h<.05?h/.05:1.,lit=sst(gr+.01,gr-.03,u);float w=mix(.0018,.0065,WGT)*(1.-.45*u)*(.6+env);
  if(h<0.){c+=uA*exp(-length(p-e)*26.)*sst(-.08,0.,h)*.6;continue;}
  c+=(ln(d,w,uA)*1.7+uA*exp(-gv*9.)*.38*sst(1.05,.9,u))*env*lit;
  for(int b=0;b<3;b++){float fb=float(b),ub=.28+.22*fb+.12*h1(vec2(sd,fb)),sg=mod(fb+f,2.)<.5?1.:-1.;vec2 L=e-s,dn=normalize(L),bn=vec2(-dn.y,dn.x),o=s+L*ub+bn*jg(ub*length(L)*1.4,sd)*am,x=rot(-sg*(.45+.4*h1(vec2(fb,sd))))*dn;float u2,d2=bo(p,o,o+x*(.20+.26*h1(vec2(fb+2.,sd))),sd+fb+20.,am*.7,u2);c+=ln(d2,w*.45*(1.-.8*clamp(u2,0.,1.)),mix(uA,uB,.4))*env*step(ub,gr)*(1.-.7*clamp(u2,0.,1.))*.85;}
  float r=length((p-e)*vec2(1.,2.6)),R=.30*eo(h*1.2);c+=ln((r-R)*.6,.0018,uB)*exp(-h*8.)*.7+hot(uA,.6)*exp(-length(p-e)*20.)*env*1.1;}
 if(!FRONT){float cl=fbm(p*2.1+vec2(uTm*.12,uSeed)),b=rdg(fb3(p*3.3+cl*2.),3.);c+=mix(uA,uB,cl)*min(sum,1.4)*(.10+.75*sst(.42,.8,cl)*(.35+.65*b))*sst(-.45,.5,p.y+.25)*.62;a=.32*sst(.45,.75,cl)*sst(-.1,.12,T)*(1.-sst(E*.55,E,T));
  if(T>E-.2){float s=sst(E-.2,E+.6,T);for(int i=0;i<2;i++){float f=float(i),cy=4.3+f*2.6,k=floor(uTm/cy+f*.5),x=fract(uTm/cy+f*.5)*cy,en=(exp(-x*9.)+.6*exp(-max(x-.16,0.)*11.)*step(.16,x));if(en<.02)continue;float sx=h1(vec2(k,f))-.5,u;vec2 o=vec2(sx*1.7,.52);float d=bo(p,o,o+vec2((h1(vec2(k,f+3.))-.5)*.9,-.45),k+f*9.,am*.8,u);c+=(ln(d,.0014,uA)*.55+uA*exp(-gv*9.)*.12)*en*s*(1.-.8*clamp(u,0.,1.));c+=uB*sst(.45,.8,cl)*en*s*.05;}}}
 return vec4(c,a);}`,
    /* bodies on tilted rings that swing in from far out, pass behind them and in front of them, and slow down */
    orbit: `vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,sg=SPN<0.?-1.:1.,q=sst(E-.4,E+.5,T),vis=sst(0.,.10,T);p-=vec2(0.,-.10);
 for(int i=0;i<6;i++){float f=float(i);if(f>=CNT)break;float j=h1(vec2(f,uSeed)),ti=DIR*.5+(f-(CNT-1.)*.5)*mix(.55,.95,j)*step(1.5,CNT),sqz=mix(.20,.36,j),big=CNT<2.5?1.25:1.;float in_=eo(T/(uS+.30)),R=(.30+.075*mod(f*2.,CNT)*(CNT<2.5?1.6:1.))*(1.+1.5*(1.-in_))*(1.+.05*q),ph=j*TAU+f*2.4+sg*((8.5+5.*SPD)*(1.-exp(-T*2.3))/2.3*1.15+uTm*.16);
  vec2 g=rot(ti)*p;g.y/=sqz;float r=length(g),an=atan(g.y,g.x),gl=length(vec2(g.x,g.y/sqz))/max(r,1e-3),d=abs(r-R)/max(gl,1e-3);bool lo=g.y<0.;float da=mod((ph-an)*sg,TAU),v=exp(-T*2.3);
  float tr=exp(-da*mix(2.6,.55,v))*(.25+1.1*v+.10*q),per=lo?1.:.62;vec3 col=mix(uA,uB,j*.9);
  if(lo==FRONT){c+=ln(d,(.0014+.0046*tr)*per*big,col)*(tr*1.2+.055)*vis*mix(1.,.50,q)*per;}
  vec2 b=vec2(cos(ph),sin(ph)*sqz)*R;b=b*rot(ti);bool bl=sin(ph)<0.;if(bl==FRONT){float dep=1.-.35*sin(ph),rb=(.013+.015*DEN+.012*WGT)*big*dep*(1.+.5*exp(-sq(H*9.)));vec2 l=(p-b)/rb;float m=ANG>.6?abs(l.x)*1.25+abs(l.y)*.78:length(l),k=sst(1.,.86,m);
   vec2 ln2=normalize(-b+1e-4);float z=sqrt(max(0.,1.-dot(l,l))),li=ANG>.6?(l.x*ln2.x>0.?.9:.32)+(l.y>0.?.25:0.):.16+1.0*max(0.,dot(vec3(l,z),normalize(vec3(ln2,.55))));float dim=mix(1.,.62,q)*vis;
   c=mix(c,(ANG>.6?col*(.15+1.2*li)+hot(col,.7)*pow(clamp(li,0.,1.),8.)*.5:col*(.35+.9*z*z)+hot(col,.85)*pow(z,3.5)*1.1+mix(uB,uA,j)*exp(-sq((m-.86)*7.))*.5)*dim*1.15,k);a=max(a,k*.95*vis);c+=col*exp(-max(m-1.,0.)*1.35)*(1.-k)*.42*dim*(1.+2.2*exp(-sq(H*7.)));}
 }
 if(H>0.){float r=length(p*vec2(1.,2.2)),R=1.15*eo(H*.5);if((p.y<0.)==FRONT)c+=ln((r-R)*.6,.0020,uA)*exp(-H*4.6)*.9;if(!FRONT)c+=mix(uA,uB,.4)*exp(-dot(p,p)*7.)*exp(-H*4.5)*.62;}
 return vec4(c,a);}`,
    /* links of light that fly in, snap tight, carry one pulse to the middle and come apart */
    chains: `vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,q=sst(E-.3,E+.5,T);p-=vec2(0.,-.10);
 for(int i=0;i<6;i++){float f=float(i);if(f>=CNT)break;bool fr=mod(f+CNT,2.)>.5;if(fr!=FRONT)continue;float j=h1(vec2(f,uSeed)),h=T-uS*.35-f*mix(.07,.035,SPD);if(h<0.)continue;
  float an=DIR+3.14159+(f-(CNT-1.)*.5)*min(TAU/CNT,1.15)+(j-.5)*.35;vec2 o=vec2(cos(an),sin(an)*.86),s=o*1.75,e=-o*1.5+vec2(-o.y,o.x)*(j-.5)*.9;vec2 aw=vec2(-o.y,o.x)*(FRONT?sign(j-.5)*.26:(j-.5)*.3);s+=aw;e+=aw;
  vec2 d=e-s;float L=length(d);d/=L;vec2 g=p-s;float u=dot(g,d),v=dot(g,vec2(-d.y,d.x)),tt=h-mix(.24,.14,SPD),x=u/L;if(u<-.1||u>L+.08)continue;
  float hd=L*min(1.,eo(h/mix(.55,.36,SPD))*1.01),wb=(tt<0.?sin(x*9.-h*30.)*.06*(1.-x):exp(-tt*mix(9.,5.5,WGT))*cos(tt*46.)*.045)*sin(3.14159*clamp(x,0.,1.))+q*.010*sin(uTm*.7+j*6.)*sin(3.14159*clamp(x,0.,1.));v-=wb;
  float P=mix(.038,.070,WGT)*mix(1.12,.88,j)*(FRONT?1.25:.9),bk=sst(.38,.95,tt/(E-uS)),X=u-hd*0.;
  float x1=(fract(X/(2.*P))-.5)*2.*P,x2=(fract(X/(2.*P)+.5)-.5)*2.*P,k1=floor(X/(2.*P)),k2=floor(X/(2.*P)+.5)+.5,th=P*mix(.10,.16,WGT);
  float hl=P*.36,rr=P*mix(.40,.30,ANG);vec2 l=vec2(abs(x1),abs(v));float st=ANG>.55?max(l.x-hl-rr*.5,(l.y-rr)):length(vec2(max(l.x-hl,0.),l.y))-rr;if(ANG>.55)st=max(st,(l.x-hl+l.y*.75)-rr*.78);float d1=abs(st)-th,d2=length(vec2(max(abs(x2)-hl-rr*.2,0.),v))-th*1.05;
  float r1=h1(vec2(k1,f+uSeed)),r2=h1(vec2(k2,f+uSeed+5.));float o1=1.-sst(r1*.7,r1*.7+.3,bk),o2=1.-sst(r2*.7,r2*.7+.3,bk);float on=sst(hd+.004,hd-.004,u)*sst(-.02,.0,u);
  float wv=exp(-sq((x-clamp(tt*3.4,-.2,1.6))*5.)),base=.36+.9*exp(-max(tt,0.)*5.)+1.7*wv*step(0.,tt);vec3 col=mix(uA,uB,j*.55);
  for(int z=0;z<2;z++){float D=z==0?d1:d2,O=(z==0?o1:o2)*on;float m=sst(uPx,-uPx,D),li=.5+.5*sst(-th,th,z==0?v*sign(st)*-1.+th*.3:v);c=mix(c,col*(.22+.65*li*li)*base,m*O);c+=hot(col,.75)*exp(-sq((D+th*.35)/(th*.40)))*li*base*O*.75;a=max(a,m*O*.92);c+=col*exp(-max(D,0.)/(P*.42))*(1.-m)*O*.22*base;}
  c+=col*q*.10*(sst(uPx*2.,0.,abs(min(d1,d2)))+.25*sst(uPx,-uPx,min(d1,d2)))*sst(1.15,.2,x);
  if(tt>0.)c+=hot(col,.7)*exp(-length(p-e)*30.)*exp(-tt*8.)*1.3;else c+=hot(col,.8)*exp(-length(vec2((u-hd)*.4,v))*40.);}
 if(!FRONT&&H>0.){float r=length(p),R=.8*eo(H*.6);c+=ln(r-R,.0018,uA)*exp(-H*6.)*.8+uA*exp(-r*r*8.)*exp(-H*5.)*.45;}return vec4(c,a);}`,
    /* engraved rings that turn in beats and lock */
    clock: `float gear(float r,float an,float R,float n,float h,float sh){float t=cos(an*n);t=mix(clamp(t*3.2,-1.,1.),1.-2.*abs(fract(an*n/TAU)*2.-1.),sh);return r-R-h*.5*t;}
vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,q=sst(E-.4,E+.4,T),bt=mix(3.2,6.5,SPD);float tk=T*bt*(1.-.0*q);if(T>E)tk=E*bt+(uTm-E)*.45;float st=floor(tk)+eo(fract(tk)*mix(.9,1.6,SPD)),sg=SPN<0.?-1.:1.;
 float lock=exp(-max(H,0.)*5.)*step(0.,H),fr=uLay;vec2 g=p-vec2(0.,-.03);float sc=1.;if(FRONT){g=p-vec2(sg*.86,-.46);sc=1.05;}
 g=rot(DIR*.25)*g;g.y*=1.08;float r=length(g),an=atan(g.y,g.x),sum=0.;
 for(int j=0;j<5;j++){float f=float(j);if(f>=max(3.,min(CNT,5.)))break;if(FRONT&&f>1.5)break;float d0=T-uS*.4-f*.055;if(d0<0.)continue;float op=spr(d0,mix(17.,10.,WGT)),R=(.155+.088*f+(f>2.5?.02:0.))*op*sc;if(FRONT)R=(f<.5?.34:.25)*op;float di=mod(f,2.)<.5?1.:-1.,n=floor(8.+CNT*1.5+f*7.),th=an+sg*di*(st*TAU/(n)*(j==1?2.:1.)+f+(1.-min(op,1.))*2.);
  float rv=sst(0.,.35,d0*3.2-abs(an+3.14159*0.)/3.14159*.6),li=.38+.62*pow(.5+.5*cos(th*2.+.6),2.5),e=9.,fill=0.;int ty=(j+int(uSeed*3.))%3;if(FRONT)ty=j==0?0:2;if(j==1&&!FRONT)ty=0;
  if(ty==0){float G=gear(r,th,R,n,mix(.018,.030,WGT)*(FRONT?1.7:1.),ANG);e=min(abs(G),abs(r-R+.030));e=min(e,abs(r-R+.036)+.0008);fill=sst(uPx,-uPx,G)*sst(-.030-uPx,-.030+uPx,r-R);float sp=abs(fract(th*3./TAU)-.5)*TAU/3.*r;if(FRONT){fill*=1.;e=min(e,max(abs(sp-.012),max(r-R+.03,.05-r)));}}
  else if(ty==1){float m=floor(n*2.),x=abs(fract(th*m/TAU+.5)-.5)*TAU/m*R,lg=mod(floor(th*m/TAU+.5),4.)<.5?.022:.010;e=max(x-.0004,abs(r-R)-lg);e=max(e,0.);e=min(e,abs(r-R-.026));}
  else{float m=3.+floor(CNT*.5),x=fract(th*m/TAU),gp=max(.0,(abs(x-.5)-.36)*TAU/m*R);float b=max(abs(r-R)-.007*(1.+WGT),gp);e=abs(b);fill=sst(uPx,-uPx,b);float y=abs(fract(th*m/TAU+.5)-.5)*TAU/m*R;e=min(e,abs(length(vec2(y,r-R))-.007));}
  vec3 col=mix(uA,uB,mod(f,2.)*.75);float live=(1.-sst(E*.62+f*.04,E,T))*rv,W=.0013*(FRONT?1.8:1.);
  c+=ln(e,W,col)*li*live*(1.05+1.5*lock+.8*exp(-fract(tk)*7.));c=mix(c,c+col*.16*li,fill*live);a=max(a,fill*live*.58);c+=ln(e,.0010,col)*q*li*(FRONT?.05:.17)*(.65+.35*exp(-fract(tk)*5.));}
 if(!FRONT&&H>0.){float R=1.2*eo(H*.45),sp=pow(max(0.,cos(an*floor(6.+CNT*2.)*.5+st)),40.);c+=ln(r-R,.0018,uB)*exp(-H*5.)*.8+uA*sp*exp(-abs(r-R*.8)*9.)*exp(-H*6.)*.7+uA*exp(-r*r*8.)*exp(-H*5.)*.45;}
 return vec4(c*(FRONT?.7:1.),a);}`,
    /* pigment dropped in water: dark, slow, bright at its edge */
    ink: `vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,q=sst(E-.35,E+.5,T),fd=-9.;float w1=fbm(p*2.3+vec2(uSeed,-T*.55)),w2=fbm(p*2.3+vec2(5.2+T*.45,uSeed*2.));vec2 pw=p+(vec2(w1,w2)-.47)*mix(.62,.36,ANG);float lat=0.;
 for(int i=0;i<9;i++){float f=float(i);if(f>CNT+.5)break;float j=h1(vec2(f,uSeed)),h=H-f*mix(.075,.045,SPD);if(h<0.)continue;vec2 o;float R;
  if(FRONT){if(f>2.5)break;o=vec2((f-1.)*.86+(j-.5)*.2,-.62+.05*j);R=.20+.13*j;}
  else{float an=DIR+f*2.39996;o=vec2(cos(an),sin(an))*(f<.5?.02:.27+.22*j)*vec2(1.35,.95)+vec2(0.,-.06);R=(f<.5?.31:.10+.15*j)*mix(.85,1.2,DEN);}
  float g=eo(h*mix(.55,.85,SPD))+h*.10;fd=max(fd,R*g-length((pw-o)*(f<.5?vec2(.85,1.):vec2(1.)))*1.);fd=mix(fd,max(fd,R*g*1.06-length(pw-o)),.5);}
 float e=max(0.,H-.40-.2*WGT)/(E-uS-.36);float det=fb3(p*13.+vec2(w2*3.,-T*.6));fd-=(det-.42)*.055;fd-=e*e*.30*(.5+w1);float br=(1.-sst(E-.28,E+.02,T));
 float n1=fbm(pw*3.1+vec2(w1*2.4,w2*2.2-T*.35)),n2=fbm(pw*6.4+n1*2.7+vec2(T*.2,4.));fd+=(n2-.5)*.10;float m=sst(-.012,.035,fd),in2=clamp(fd*6.,0.,1.);
 float bi=sst(.30,.72,n1),fo=sst(.38,.70,n2);vec3 pg=mix(uA,uB,sst(.38,.62,w2+.25*(n1-.5)));vec3 body=pg*pg*.05+pg*(bi*bi*.62+.34*fo*fo*bi)*(1.-.35*in2)+hot(pg,.4)*rdg(n2,14.)*bi*.40;c=body*m*br;a=m*mix(.80,.95,in2)*br;
 c+=pg*exp(-sq((fd-.012)/.016))*br*.42;c+=uA*exp(-max(-fd,0.)*12.)*(1.-m)*br*.22*step(-1.,fd);
 if(H<0.&&!FRONT){float k=sst(0.,uS,T),d=length((p-vec2(0.,mix(.55,.0,k*k)))*vec2(1.,.72));c+=uA*exp(-sq(d/.016))*1.2+uA*exp(-d*18.)*.35;}
 if(!FRONT&&q>0.){float n=fbm(p*1.9+vec2(uTm*.028,-uTm*.02)+w1*.8),v=rdg(n,16.),r=length(p*vec2(.8,1.));c+=mix(uA,uB,w2)*v*q*.09*sst(.12,.42,r)*sst(1.05,.45,r);}
 return vec4(c,a);}`,
    /* stars that find each other: points, then lines, then the whole figure rings */
    stars: `vec2 st(float f){float a=DIR+f/CNT*TAU*.86+(h1(vec2(f,uSeed))-.5)*.75+SPN*.5*(1.-exp(-max(T,0.)*2.))+SPN*uTm*.012;float r=.25+.21*h1(vec2(f+9.,uSeed))+(mod(f,2.)*.05);return vec2(cos(a)*1.18,sin(a)*.84)*r*(1.+.5*exp(-max(T-f*.03,0.)*7.))+vec2(0.,-.02);}
float gls(vec2 p,float s){p/=s;vec2 b=abs(p);float x=exp(-b.x*1.15)*exp(-b.y*13.)+exp(-b.y*1.15)*exp(-b.x*13.),r=length(p);return x*1.1+exp(-r*r*7.)*1.5+exp(-r*2.6)*.16;}
vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,q=sst(E-.4,E+.5,T);if(FRONT){float h=H-.22;if(h<0.||h>.9)return vec4(0.);float r=length(p*vec2(1.,1.25)),R=1.25*eo(h*.36);return vec4(ln(r-R,.0016,uB)*exp(-h*4.)*.7,0.);}
 float ring=exp(-max(H-.22,0.)*4.2)*step(.22,H),nb=fbm(p*1.7+vec2(uSeed,uTm*.02)+.6*fb3(p*2.6-uTm*.015)),r=length(p*vec2(.85,1.15));
 float up=sst(0.,.28,H)*mix(1.,.22,q);vec3 nc=mix(uA,uB,sst(.35,.65,nb+.35*(p.x)));c+=nc*(sst(.36,.85,nb)*.60+rdg(nb,5.)*.10)*exp(-r*r*2.6)*up*(1.+1.2*ring);a=.40*exp(-r*r*3.)*up;
 vec2 g=p*34.,k=floor(g);float s=h1(k+uSeed);if(s>.86){vec2 o=h2(k+1.)-.5;float d=length(fract(g)-.5-o*.6);c+=hot(nc,.7)*exp(-d*d*mix(160.,40.,(s-.86)*7.))*(.35+.65*pow(.5+.5*sin(uTm*(1.+s*2.)+s*90.),2.))*exp(-r*1.4)*sst(0.,.35,H+.1)*mix(1.,.45,q)*.9;}
 vec2 pr=st(0.);float gp=mix(.05,.032,SPD);
 for(int i=0;i<12;i++){float f=float(i);if(f>=CNT)break;vec2 s0=st(f);float h=T-uS*.4-f*gp;float j=h1(vec2(f+2.,uSeed));if(h>0.){float pop=1.+2.6*exp(-h*9.),tw=.82+.18*sin(uTm*(.9+j)+j*30.);c+=mix(hot(uA,.35),hot(uB,.35),j)*gls(p-s0,(.017+.022*j)*pop*(1.+.9*ring))*min(1.,h*22.)*mix(1.15,.60,q)*tw;}
  if(i>0){float u,L=length(s0-pr),d=seg(p,pr,s0,u),g2=clamp((T-uS*.4-(f-.6)*gp)*9.,0.,1.);if(g2>0.){float on=sst(g2+.01,g2-.02,u),hd=exp(-sq((u-g2)*L*30.))*(1.-step(1.,g2)),e=min(u,1.-u)*L;c+=ln(d,.0011+.0016*ring,mix(uA,uB,f/CNT))*on*sst(.012,.045,e)*(mix(.62,.20,q)+1.3*ring+.45*q*exp(-sq((u+f-mod(uTm*.8,CNT+4.))*3.)));c+=hot(uA,.9)*hd*exp(-d*150.);}}
  if(f>2.&&mod(f,3.)<.5){vec2 s2=st(f-3.);float u,L=length(s0-s2),d=seg(p,s2,s0,u),e=min(u,1.-u)*L;c+=ln(d,.0009,uB)*sst(.10,.3,H)*sst(.012,.045,e)*(mix(.20,.07,q)+.8*ring);}
  pr=s0;}
 if(H>.0)c+=hot(uA,.5)*exp(-dot(p,p)*16.)*exp(-max(H-.0,0.)*7.)*.8;return vec4(c,a);}`,
    /* weight: the ground answers. Slabs break up round them, light in the cracks, and sink back */
    quake: `vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,bot=-uO.y/clamp(uRes.x/uRes.y,.62,1.),gy=max(bot+.24,-.34),q=sst(E-.35,E+.5,T),nb=RHY>.45?min(CNT,3.):1.,sh=0.,R=0.,hl=H;
 for(int i=0;i<3;i++){float f=float(i);if(f>=nb)break;float h=H-f*mix(.24,.15,SPD);if(h>0.){hl=h;R=max(R,(1.5+.5*WGT)*eo(h/1.5)*(1.-.2*(nb-1.-f)));sh+=exp(-h*7.);}}
 if(!FRONT&&p.y<gy+.10){float z=.20/max(gy+.105-p.y,.008);vec2 w=vec2(p.x*z*1.15,z-1.25)*vec2(1.,.62);float r=length(w),fl=sst(gy+.10,gy+.03,p.y),lod=clamp(z*.35,0.,1.);
  vec2 id;vec3 v=vor(w*mix(2.2,3.4,ANG)+uSeed,id);float e=v.x*z*.0+v.x,cr=exp(-e*mix(42.,26.,exp(-hl*4.)))*sst(R*1.1,R*.9-.1,r+h1(id)*.35)*exp(-r*.75);
  float heat=H<0.?0.:exp(-hl*mix(3.2,2.2,WGT));c+=(mix(uA,hot(uB,.5),heat)*cr*(.16+1.7*heat)+uA*exp(-e*7.)*cr*.5*heat)*fl;a=max(a,fl*.55*sst(R+.1,R-.4,r)*(1.-q)*step(0.,H));
  for(int i=0;i<3;i++){float f=float(i);if(f>=nb)break;float h=H-f*mix(.24,.15,SPD);if(h<0.)continue;float R2=(2.3+WGT)*eo(h/1.4),d=(r-R2);c+=(hot(uA,.5)*exp(-sq(d*(9.-3.*WGT)))+uA*exp(-max(-d,0.)*3.5)*step(d,0.)*.35)*exp(-h*4.8)*fl*1.1*(1.-.6*lod);}
  c+=uA*q*exp(-e*30.)*exp(-r*1.3)*fl*(.17+.07*sin(uTm*.7+h1(id)*TAU));}
 float n=FRONT?4.:5.+CNT*1.0;for(int i=0;i<10;i++){float f=float(i);if(f>=n)break;float j=h1(vec2(f,uSeed+uLay*5.)),j2=h1(vec2(f+6.,uSeed)),m=n<1.5?0.:(f/(n-1.)-.5)*2.;float x0=m*(FRONT?1.02:.88)+(j-.5)*.10,ds=abs(x0);
  if(FRONT)x0+=sign(m)*.14;float h=H-ds*mix(.16,.09,SPD)-mod(f,nb)*mix(.24,.15,SPD)*step(1.5,nb);if(h<0.)continue;
  float dn=sst(.40+.15*j,E-uS+.02,h),up=spr(h*1.,mix(24.,13.,WGT))*(1.-dn),Hh=(FRONT?.22:.18+.30*(1.-ds*.35)*mix(.6,1.1,WGT))*(.55+.75*j2)*up,wd=(.055+.075*j)*(1.+.4*WGT)*(FRONT?1.5:1.),y0=(FRONT?bot-.05:gy-.05-.03*j),lean=m*.42+(j-.5)*.3;
  float ly=p.y-y0;if(ly<-.10||ly>Hh+.02)continue;float lx=p.x-x0-lean*ly,s=clamp(ly/max(Hh,.01),0.,1.),wj=wd*(1.-pow(s,mix(1.9,1.1,ANG)))*(1.+.10*(ns(vec2(ly*36.,f))-.5)),ap=(j-.5)*wd*.8*(1.-s*.3),ed=wj-abs(lx);if(ed<-.02)continue;float in_=sst(0.,.0025,ed)*sst(-.07,.0,ly);
  float rl=lx-ap*(1.-s)-.006*(ns(vec2(ly*50.,f+3.))-.5),fc=rl>0.?1.:0.,face=(m>0.?1.-fc:fc);float gr=fb3(vec2(lx*22.,ly*15.)+f*7.);vec3 rock=vec3(.030,.040,.062)*(1.1+1.7*face)*(.55+.9*gr)+uA*.13*face*gr;
  float hh=exp(-h*3.2),cy=rdg(ns(vec2(lx*26.+gr*2.,ly*13.+f)),12.)*exp(-s*2.8);rock+=hot(uA,.25)*cy*(.25+1.5*hh)+uA*exp(-s*3.6)*(.10+.55*hh);rock+=mix(uA,uB,.5)*(exp(-sq(ed/.0032))*(.30+.55*face)+exp(-sq(rl/.0022))*.34)*(.45+.9*hh);
  float al=in_*(1.-sst(.6,1.,dn));c=mix(c,rock,al);a=max(a,al*.985);c+=uA*exp(-max(-ed,0.)*60.)*(1.-in_)*.10*hh;}
 if(H>0.){float ly=p.y-(FRONT?bot:gy),ds=fbm(vec2(p.x*3.2-sign(p.x)*H*.9,ly*3.8-H*.75)+uSeed),k=sst(.38,.80,ds+.18*exp(-hl*3.))*exp(-max(ly,0.)*mix(7.,3.6,DEN))*sst(-.12,.02,ly+.06)*sst(.0,.12,H)*(1.-sst(E*.5,E,T));k*=FRONT?.75:1.;c=mix(c,c*.45+mix(vec3(.10,.11,.13),uB,.30)*(.25+.5*ds),k*.62);a=max(a,k*.52);}
 if(!FRONT&&sh>.01)c+=uA*exp(-sq((p.y-gy)*3.6))*exp(-p.x*p.x*1.4)*min(sh,1.3)*.55;if(H<0.&&!FRONT)c+=uA*exp(-sq((p.y-gy+.04)*24.))*exp(-p.x*p.x*9.)*sst(0.,uS,T)*.55;
 return vec4(c,a);}`,
    /* things that grow: stems curl in from the edges and put out leaves or thorns as they pass */
    roots: `vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,q=sst(E-.35,E+.6,T);p-=vec2(0.,-.05);float r=length(p*vec2(.82,1.)),an=atan(p.y,p.x*.82);
 for(int i=0;i<9;i++){float f=float(i);if(f>=CNT)break;bool fr=mod(f,3.)>1.5;if(fr!=FRONT)continue;float j=h1(vec2(f,uSeed)),sg=(SPN>.35?1.:SPN<-.35?-1.:mod(f,2.)<.5?1.:-1.),a0=DIR+3.14159+(f-(CNT-1.)*.5)*min(TAU/CNT,.95)+(j-.5)*.4,h=H-f*.028+uS*.7;if(h<0.)continue;
  float R0=(FRONT?.47:.27)+.13*j,k=mix(.85,1.5,j),mx=mix(1.5,2.7,j)*mix(.8,1.1,DEN),s=mod((an-a0)*sg,TAU),g=mx*eo(h/mix(1.1,1.9,WGT)),wv=mix(.012,.030,1.-ANG);
  float rs=R0+.72*exp(-s*k),dr=-.72*k*exp(-s*k),l=.72*(1.-exp(-s*k))+R0*s;if(s>mx+.25)continue;float v=(r-rs-wv*sin(l*15.+f*2.))/sqrt(1.+sq(dr/max(rs,.05)));
  float th=mix(.017,.036,WGT)*(FRONT?1.4:1.)*(1.-.86*s/max(g,.01))*sst(g,g-.12,s)*(1.+.22*(ns(vec2(l*30.,f))-.5));float gl=.72*(1.-exp(-g*k))+R0*g,ret=sst(E*.62-uS,E-uS+.05,H-j*.1),live=(1.-ret);
  vec3 col=mix(uA,uB,j*.35);float m=sst(.0025,-.001,abs(v)-th)*step(.0008,th),li=.5+.5*clamp(v/max(th,.001),-1.,1.);vec3 bark=col*col*(.07+.38*li*li)+col*pow(ns(vec2(l*9.,v*170.)),3.)*.35;
  float tip=exp(-abs(l-gl)*7.)*exp(-max(h-.35,0.)*4.);
  float P=mix(.125,.090,DEN)*(FRONT?1.4:1.),lc=(floor(l/P)+.5)*P,id=floor(l/P),sd=mod(id,2.)<.5?1.:-1.,j3=h1(vec2(id,f+uSeed)),gw=sst(0.,.22,gl-lc-.02)*sst(1.,.86,lc/max(.01,.72*(1.-exp(-mx*k))+R0*mx))*sst(0.,.10,lc);vec2 b=vec2(l-lc+P*.32,v*sd-th*.6);float lm=0.,le=9.;
  if(ANG>.7){float Lt=P*.55*(.6+.6*j3)*gw,y=b.y/max(Lt,1e-3),x=b.x-y*Lt*.45;le=(1.-y)*P*.13-abs(x);lm=y>-.3&&y<1.?sst(0.,.002,le):0.;if(y<0.||y>1.)le=9.;}
  else{vec2 e=rot(.72)*b;float Lt=P*mix(1.05,1.45,j3)*gw,x=e.x/max(Lt,1e-3);le=Lt*.27*pow(max(0.,sin(3.14159*pow(clamp(x,0.,1.),.72))),1.15)-abs(e.y);lm=x>0.&&x<1.?sst(0.,.002,le):0.;if(x<=0.||x>=1.)le=9.;li=mix(li,e.y>0.?.95:.45,lm);}
  if(gw<.03)lm=0.;vec3 lf=mix(uB,uA,ANG>.7?.3:j3)*(.14+.52*li*li)+hot(uA,.55)*exp(-sq(le/.0022))*.42;
  c=mix(c,lf,lm*live);a=max(a,lm*.93*live);c=mix(c,bark,m*live);a=max(a,m*.96*live);c+=hot(col,.4)*exp(-sq((v-th*.75)/.0016))*step(.001,th)*live*.75;c+=hot(uA,.5)*(exp(-length(vec2((l-gl)*.6,v))*60.)*1.1)*step(h,1.)*exp(-max(h-.3,0.)*6.);
  float fl=exp(-sq((l-mod(H*2.6-j*.3,3.))*5.))*exp(-H*1.4)*step(0.,H);c+=hot(uB,.35)*exp(-abs(v)*90.)*fl*live*1.1*step(s,g);c+=col*exp(-abs(v)*30.)*tip*.22;
  if(!FRONT&&q>0.){float pl=exp(-sq((l-mod(uTm*.22+j*2.,3.2))*5.));c+=ln(v,.0012,col)*q*(.10+.42*pl)*sst(mx,mx-.4,s)*step(s,mx);c+=mix(uB,uA,j3)*q*lm*(.055+.10*pl);}}
 if(!FRONT&&H>0.)c+=uA*exp(-r*r*7.)*exp(-H*4.5)*.42;return vec4(c,a);}`,
    /* heavy cloth of mist and light that closes over them and parts */
    veil: `vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,q=sst(E-.45,E+.6,T);vec2 g=rot(DIR-1.5708)*p;float t=uTm*(.35+.5*SPD),y=g.y;
 for(int z=0;z<2;z++){float Z=float(z),s=g.x+.05*sin(y*2.6+t+Z)*(.4+SPD)-.02;float sd=s<0.?-1.:1.,x=abs(s);
  float cl=FRONT?.70:.92,o=H<0.?mix(1.15,.10+.16*Z,eo(T/max(uS,.05)*.36)):mix(.10+.16*Z,(FRONT?1.25:.78)+.28*Z,1.-exp(-max(H-Z*.05,0.)*mix(5.4,3.0,WGT)));float tr=(fb3(vec2(y*mix(2.,7.,ANG)+sd*3.,t*.7+Z*4.))-.5)*mix(.16,.42,ANG);float d=x-o-tr*.45-sd*SPN*.10*y;if(d<-.05)continue;
  float w=fb3(vec2(x*1.5+sd*7.,y*.62-t*.6+Z*3.)),ph=(CNT+1.)*7.5*pow(max(d,0.)+.02,.62)+w*3.6+sd*uSeed+Z*2.-t*.8,fo=.5+.5*sin(ph),sh=fo*fo,rm=pow(fo,5.),strk=ns(vec2(ph*2.3,y*1.6-t)),in_=sst(-.004,.012,d);
  float vg=sst(-.75,.35,y)*.75+.25,out_=1.-sst(E*.50,E-.02,T)*(1.),k=in_*out_;vec3 col=mix(uA,uB,clamp(w*1.3-.15+Z*.25,0.,1.));
  vec3 bd=col*col*.10+col*sh*(.22+.26*strk)*vg+col*rm*(.10+.30*strk)*vg;float fr=exp(-max(d,0.)*4.);bd+=col*fr*.16;
  c=mix(c,bd,k*.92);a=max(a,k*mix(.90,.62,sh)*(FRONT?.82:.92));c+=ln(d,.0015,mix(col,uB,.5))*out_*(.30+.45*exp(-abs(H)*5.));c+=col*exp(-max(-d,0.)*22.)*(1.-in_)*out_*.20;
  if(!FRONT&&Z<.5&&q>0.){float xx=max(x-.34,0.),p2=(CNT+1.)*5.*pow(xx+.02,.6)+w*4.+sd*2.-uTm*.10,f2=pow(.5+.5*sin(p2),5.);c+=col*f2*q*.12*vg*sst(.34,.62,x)*(.7+.3*sin(uTm*.3+x*3.));}}
 if(!FRONT&&H>0.){float r=length(p);c+=mix(uA,uB,.5)*exp(-r*r*6.)*exp(-H*4.5)*.50;c+=uA*exp(-sq(g.x*7.))*exp(-H*7.)*.45;}
 return vec4(c,a);}`,
    /* one white beam comes in and leaves as many: light through cut stone */
    prism: `float pol(vec2 p,float n,float R){float a=atan(p.y,p.x),s=TAU/n;return cos(floor(.5+a/s)*s-a)*length(p)-R;}
vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,q=sst(E-.4,E+.6,T);vec2 o=vec2(0.,-.04),g=rot(DIR)*(p-o);float r=length(g),an=atan(g.y,g.x),live=1.-sst(E*.6,E,T),sp=mix(.34,.72,DEN)*(CNT<3.5?.75:1.)*(1.-.45*WGT*step(CNT,3.5));
 float hd=-2.+2.*eo(T/max(uS,.05)*.40);if(!FRONT){float in_=sst(hd,hd-.05,g.x)*step(g.x,.0)*(H<0.?1.:exp(-H*3.2)),w=mix(.0024,.0085,WGT);c+=(ln(g.y,w,uA)*1.25+uA*exp(-abs(g.y)*22.)*.28)*in_*sst(0.,.05,T);}
 if(H>0.){float L=2.2*eo(H*.7);for(int i=0;i<9;i++){float f=float(i);if(f>=CNT)break;float j=h1(vec2(f,uSeed)),m=CNT<1.5?0.:f/(CNT-1.)*2.-1.;if((FRONT)!=(mod(f+floor(CNT*.5),4.)==2.))continue;float th=m*sp+(j-.5)*.05+SPN*.4*exp(-H*3.)+(ANG<.4?.015*sin(uTm*.6+f):0.),da=an-th;da-=TAU*floor(da/TAU+.5);if(abs(da)>1.2)continue;
   float d=r*sin(da),W=mix(.0025,.006,WGT)+r*mix(.030,.012,ANG)*(1.+1.2*WGT)*(.6+.8*j)*(1.+.6*exp(-H*7.)),x=d/W;vec3 col=mix(uA,uB,(m+1.)*.5);
   float sb=ANG>.6?sst(1.08,.92,abs(x)):exp(-x*x*1.3),du=.62+.38*ns(vec2(x*2.2+f*5.,r*3.-uTm*.8))+.25*pow(ns(vec2(x*6.+f,r*8.-uTm*.5)),4.);float ey=exp(-r*mix(1.35,.8,WGT))*sst(L,L-.25,r)*step(0.,cos(da));
   float e=ey*(exp(-H*mix(3.6,2.4,WGT))*1.35+.42*live*exp(-H*1.1));c+=col*sb*du*e*.95+hot(col,.8)*exp(-x*x*9.)*e*.55+(ANG>.6?hot(col,.5)*exp(-sq((abs(x)-1.)*7.))*e*.45:vec3(0.));
   c+=col*sb*du*exp(-r*1.5)*q*(FRONT?.03:.085)*(.75+.25*sin(uTm*.35+f*1.3));}}
 if(!FRONT){float n=ANG>.55?(CNT<5.?4.:6.):3.+step(5.5,CNT)*2.;for(int k=0;k<3;k++){float f=float(k),h=H-f*.05+.05;if(h<0.)continue;float op=spr(h,mix(16.,9.,WGT)),R=(.115+.095*f)*op,ro=(mod(f,2.)<.5?1.:-1.)*(f*.52+SPN*.5+.9*exp(-h*4.)+uTm*.03);vec2 z=rot(ro)*g;float d=pol(z,n,R),m=sst(.002,-.002,d);vec3 col=mix(uA,uB,f*.5);
   float fc=.5+.5*cos(floor(.5+atan(z.y,z.x)/(TAU/n))*2.4+f*2.+uTm*.12),lv=live*(1.-.2*f);c+=col*m*(.05+.22*fc*fc)*lv+col*m*exp(d*30.)*.32*lv;a=max(a,m*.20*lv);c+=ln(d,.0016,col)*(.55+1.3*exp(-max(H,0.)*5.))*lv;c+=ln(d,.0010,col)*q*.13+col*m*fc*q*.022;}
  c+=hot(uA,.75)*exp(-r*r*70.)*(H<0.?sst(-.10,0.,H)*.9:exp(-H*6.)*2.)+uA*exp(-r*r*6.)*(H<0.?0.:exp(-H*4.2))*.5;}
 else if(H>0.)for(int k=0;k<4;k++){float f=float(k);vec2 z=g-vec2(-.30-.27*f+.10*H,0.);float R=.018+.030*h1(vec2(f,uSeed)),d=pol(z,6.,R);vec3 col=mix(uB,uA,f*.33);c+=col*(sst(.002,-.002,d)*.13+exp(-sq(d/.0022))*.20)*exp(-H*3.4)*sst(0.,.08,H);}
 return vec4(c,a);}`,
    /* many small things with one mind. The bodies are the instanced points below; this is the pull they leave in the air */
    swarm: `vec4 sig(vec2 p,vec2 uv){if(FRONT)return vec4(0.);vec3 c=vec3(0.);float q=sst(E-.4,E+.5,T),r=length(p*vec2(.9,1.)),an=atan(p.y,p.x),sg=SPN<0.?-1.:1.;float lr=log(r+.04),u=an*sg/TAU+lr*.42+T*.22+uTm*.012;
 float n=fb3(vec2(fract(u)*6.,lr*3.+T*.7)),n2=fb3(vec2(abs(fract(u*2.)-.5)*7.,lr*4.2+T*1.1+4.)),arm=pow(.5+.5*cos((u*CNT)*TAU*.5*2.+n2*2.2),4.);float in_=sst(0.,uS+.06,T)*exp(-max(H-.05,0.)*2.9);
 float ring=exp(-sq((r-.30)*mix(7.,5.,DEN)));c+=mix(uA,uB,n)*arm*(.25+.75*n2)*exp(-r*1.5)*sst(.05,.26,r)*in_*.80;c+=uA*rdg(n2,9.)*exp(-r*2.)*in_*.4;
 float a=exp(-r*r*7.)*.55*sst(0.,uS,T)*(1.-sst(.1,E-uS,H));if(H>0.){float R=1.3*eo(H*.40);c+=ln(r-R,.0020,uA)*exp(-H*4.5)*.75+hot(uB,.3)*exp(-r*r*20.)*exp(-H*6.5)*.95+uA*exp(-r*r*4.)*exp(-H*4.)*.35;}
 c+=mix(uA,uB,n)*q*arm*ring*.075;return vec4(c,a);}`
  };
  SIG.bloom = "#define PIN(n) (3.14159/(n))\n" + SIG.bloom;

  /* ----- secondary motion: a few hundred points of matter, each a small drawn thing, placed by its number alone, so nothing is ever stored or updated -----
     burst: [where they start (0 middle, 1 along the floor, 2 a ring, 3 along the stroke, 4 a flock, 5 from above), speed, spread, gravity, drag, what they are, size, life, how many]
     idle: [what they are, rise, drift, wobble, size, how many] */
  const SH = { mote: 0, streak: 1, petal: 2, shard: 3, leaf: 4, ash: 5, grain: 6, bubble: 7, glint: 8, dart: 9 };
  const PTS = {
    cuts: { burst: [3, 1.5, .5, -.5, 4, SH.streak, .5, .55, 46], idle: [SH.mote, .01, .02, .5, .45, 8] }, volley: { burst: [3, 1.9, .35, -.35, 3.4, SH.streak, .5, .6, 50], idle: [SH.mote, .012, .03, .4, .45, 9] },
    shatter: { burst: [0, 1.7, 1, -.75, 2.6, SH.shard, 1.15, 1.1, 74], idle: [SH.shard, -.018, .008, .5, .7, 11] }, blaze: { burst: [1, 1.5, .4, .55, 2.2, SH.mote, .62, 1, 120], idle: [SH.mote, .085, .02, 1, .5, 20] },
    tide: { burst: [1, 1.35, .75, -1.7, 1.3, SH.bubble, .62, .95, 84], idle: [SH.bubble, .05, .012, 1, .7, 13] }, bloom: { burst: [2, .95, 1, -.13, 2.4, SH.petal, 1.2, 1.35, 44], idle: [SH.petal, -.045, .03, 1.2, 1.05, 13] },
    gale: { burst: [2, 1.2, .5, .06, 2, SH.leaf, .72, 1.1, 40], idle: [SH.streak, .012, .12, .8, .4, 12] }, thunder: { burst: [0, 1.9, 1, -.9, 3, SH.streak, .55, .5, 70], idle: [SH.glint, .02, .015, .4, .55, 9] },
    orbit: { burst: [2, .7, 1, 0, 3, SH.glint, .8, .9, 34], idle: [SH.mote, .012, .012, .6, .55, 13] }, chains: { burst: [2, 1.1, 1, -1, 2.6, SH.shard, .62, .8, 44], idle: [SH.ash, -.016, .012, .8, .6, 9] },
    clock: { burst: [2, 1.2, 1, -.35, 3, SH.streak, .42, .55, 46], idle: [SH.glint, .008, .01, .3, .5, 10] }, ink: { burst: [0, 1.05, 1, -.28, 2.3, SH.bubble, .95, 1.05, 32], idle: [SH.mote, -.02, .012, 1, .8, 10] },
    stars: { burst: [2, .55, 1, 0, 2.6, SH.glint, 1, 1.1, 38], idle: [SH.glint, .004, .005, .3, .72, 16] }, quake: { burst: [1, 1.75, .65, -2.5, 1, SH.shard, 1.25, 1.05, 70], idle: [SH.ash, .025, .012, .8, .55, 11] },
    roots: { burst: [2, .8, 1, -.18, 2.4, SH.leaf, 1.1, 1.3, 38], idle: [SH.leaf, -.035, .03, 1.1, .9, 10] }, veil: { burst: [0, .6, 1, .05, 2.2, SH.ash, .8, 1.2, 40], idle: [SH.mote, .014, .02, 1.2, .7, 14] },
    prism: { burst: [0, 1.4, .8, 0, 3, SH.glint, .9, .85, 40], idle: [SH.glint, .01, .008, .4, .6, 12] }, swarm: { burst: [4, 1, 1, 0, 1, SH.dart, 1, 1, 420], idle: [SH.dart, .01, .05, 1, .8, 26] } };
  /* a champion's weather decides what drifts about afterwards, so two of one family still leave different things in the air */
  const DRIFT = { petals: SH.petal, leaves: SH.leaf, feathers: SH.leaf, stars: SH.glint, glints: SH.glint, bubbles: SH.bubble, shards: SH.shard, ash: SH.ash, snow: SH.mote, embers: SH.mote, sand: SH.grain };
  const PV = `#version 300 es
precision highp float;uniform vec2 uRes,uO;uniform float uT,uTm,uS,uE,uSeed,uMode;uniform vec4 uP,uQ,uB1,uB2,uI1;uniform vec2 uI2;uniform vec3 uA,uB;out vec2 vL;out vec3 vC;flat out float vS,vK;out float vA,vF;
#define TAU 6.2831853
float h(float n){n=fract(n*.1031);n*=n+33.33;n*=n+n;return fract(n);}
float sst(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
mat2 R2(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec2 fly(float i,float t,out float lf){float a=h(i+1.3),b=h(i*1.7+4.1),c=h(i*2.3+7.7),sp=uB1.y*(.25+1.05*b*b)*(.7+.5*uP.z),k=uB2.x,e=(1.-exp(-k*t))/k,bot=-uO.y/clamp(uRes.x/uRes.y,.62,1.);vec2 o,v;float w=uB1.x;lf=1.;
 if(w<.5){float an=a*TAU;o=vec2(0.,-.05)+vec2(cos(an),sin(an))*.05;v=vec2(cos(an),sin(an))*sp;v=mix(v,vec2(cos(uP.x),sin(uP.x))*sp*(1.+(a-.5)*.4)+v*.45,1.-uB1.z);}
 else if(w<1.5){float x=(a-.5)*2.;x=x*abs(x);o=vec2(x*1.1,bot+.10+.06*c);v=vec2(x*.8+(c-.5)*.5+cos(uP.x)*.4,1.)*sp*vec2(uB1.z*1.3,.95)*(1.15-.45*abs(x));}
 else if(w<2.5){float an=a*TAU;o=vec2(cos(an)*1.1,sin(an)*.8)*(.16+.20*c);v=vec2(cos(an),sin(an))*sp;v=R2(uQ.z*1.3)*v;}
 else{vec2 d=vec2(cos(uP.x),sin(uP.x));o=d*(a-.5)*1.3+vec2(-d.y,d.x)*(c-.5)*.24+vec2(0.,-.05);v=d*sp*(.55+.6*b)+vec2(-d.y,d.x)*(h(i+9.)-.5)*sp*uB1.z*1.5;}
 vec2 p=o+v*e+vec2(0.,uB1.w)*t*t*.5;p=R2(uQ.z*.5*(1.-exp(-t*1.5)))*p;p+=.012*vec2(sin(t*5.+a*30.),cos(t*4.+c*30.))*t;return p;}
/* a flock: everything comes in along spirals, closes round the middle at the strike, bursts, and thins out into a loose ring */
vec2 flock(float i,float T,out float lf){float a=h(i+1.3),b=h(i*1.7+4.1),c=h(i*2.3+7.7),sg=uQ.z<0.?-1.:1.,g=floor(a*uP.y),H=T-uS-.05-.06*c;float th=uP.x+g/uP.y*TAU+(b-.5)*.9,in_=clamp(T/(uS+.05),0.,1.),r;
 float r0=1.45+.5*c,r1=.20+.13*b;r=mix(r0,r1,1.-pow(1.-in_,2.4));if(H>0.)r=r1+(.95+.6*uP.z)*(.15+b*b)*(1.-exp(-H*4.6))-.05*H;float w=sg*(2.6*in_*in_*(1.+.6*c)+max(H,0.)*(1.3+1.4*c)*exp(-H*.8));th+=w+.18*sin(T*7.+b*40.);
 vec2 p=vec2(cos(th)*1.18,sin(th)*.86)*r+vec2(0.,-.05);p+=.028*vec2(sin(T*9.+i),cos(T*8.+i*1.7))*(.4+uP.w);lf=sst(0.,.08,T-.05*c)*(1.-sst(.30+.55*b,.62+.55*b,H/(uE-uS)));return p;}
void main(){float i=float(gl_InstanceID)+uSeed*37.,z=h(i*3.1+2.),fr=step(.60,z);vec2 q=vec2(gl_VertexID==1||gl_VertexID==2||gl_VertexID==4?1.:-1.,gl_VertexID==2||gl_VertexID==4||gl_VertexID==5?1.:-1.);
 float asp=uRes.x/uRes.y,k=clamp(asp,.62,1.),al=0.,sz,sh,rt,st=1.;vec2 p,d=vec2(0.,1.);float c=h(i*5.3+1.);gl_Position=vec4(9.);vL=q;vC=vec3(0.);vS=0.;vK=c;vA=0.;vF=0.;
 if(uMode<.5){sh=uB2.y;float t=uT-uS-.10*h(i*7.7)*(uB1.x>.5?1.6:1.),lf;
  if(uB1.x>3.5){if(uT>uE+.1)return;p=flock(i,uT,lf);vec2 p2=flock(i,uT-.014,lf);d=p-p2;al=lf;sz=.0105*(.55+.9*c);st=1.+min(3.4,length(d)*62.);}
  else{if(t<=0.)return;p=fly(i,t,lf);vec2 p2=fly(i,max(0.,t-.012),lf);d=p-p2;float L=uB2.w*(.45+.75*h(i*9.1));if(t>L)return;al=sst(0.,.03,t)*(1.-sst(L*.45,L,t));sz=.0105*(.45+1.1*c*c);if(sh>.5&&sh<1.5)st=1.+min(14.,length(d)*420.);}
  sz*=uB2.z*(1.+.35*uQ.y);}
 else{sh=uI1.x;float L=7.+6.*c,ph=uTm/L+h(i*4.7)*9.,cy=floor(ph),t=(ph-cy);float a=h(i+cy*17.3),b=h(i*1.9+cy*5.1);vec2 fl=vec2(uI1.z*cos(uP.x)+uQ.z*.008,uI1.y);p=vec2((a-.5)*2.1,(b-.5)*1.1)+fl*L*(t-.5)*1.+uI1.w*.018*vec2(sin(uTm*.5+i),cos(uTm*.41+i*2.));d=vec2(-.3+.6*c,1.);if(sh>.5&&sh<1.5){d=vec2(cos(uP.x),sin(uP.x));st=9.;}
  if(sh>8.5){float th=i*2.4+uTm*.22*(uQ.z<0.?-1.:1.)*(.6+c),r=.30+.26*b;vec2 e=vec2(cos(th)*1.2,sin(th)*.8);p=e*r+.02*vec2(sin(uTm+i),cos(uTm*1.2+i));d=vec2(-sin(th)*1.2,cos(th)*.8)*(uQ.z<0.?-1.:1.);st=1.7;}
  al=sst(0.,.22,t)*(1.-sst(.72,1.,t))*sst(uE-.5,uE+.8,uT)*(.35+.4*h(i*8.1));sz=.0072*(.45+c*c)*uI2.x;}
 float nr=fr*sst(.60,1.,z);float big=sst(.90,1.,z)*fr;sz*=mix(.75,1.25,nr)*(1.+1.6*big);al*=mix(1.,.40,big);vF=big;
 vec2 bp=p-vec2(0.,-.05);bp.y*=bp.y<0.?.62:1.;al*=mix(sst(.10,.30,length(bp)),mix(.25,1.,sst(.07,.20,length(p))),fr);
 bool tum=sh>1.5&&sh<5.5;float spn=(uMode<.5?6.*exp(-max(uT-uS,0.)*1.2)+1.:.6)*(c-.5)*2.;float an=st>1.01||sh>8.5?atan(d.y,d.x):sh>7.5?0.:c*TAU+(uMode<.5?uT:uTm)*spn;vec2 l=q*vec2(st,1.);if(tum){float fl=cos((uMode<.5?uT*5.:uTm*.9)*(1.+c)+c*20.);l.y*=.30+.70*abs(fl);vK=fract(c+.12*fl);vF+=fl>0.?0.:2.;}
 l=l*sz*(sh<.5?1.9:sh>7.5&&sh<8.5?3.4:sh>1.5&&sh<2.5?2.:sh>3.5&&sh<4.5?2.:sh>5.5&&sh<6.5?.75:1.55);l=R2(an)*l;p+=l;gl_Position=vec4((uO+p*k/vec2(asp,1.))*2.-1.,0.,1.);{float w=h(i*6.1);vC=mix(uA,uB,w*w*.85);}vS=sh;vA=al;}`;
  const PF = `#version 300 es
precision highp float;in vec2 vL;in vec3 vC;flat in float vS,vK;in float vA,vF;out vec4 o0;uniform float uSeed;
float sst(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
void main(){vec2 p=vL;float back=step(1.5,vF),bl=clamp(vF-back*2.,0.,1.),r=length(p),s=mix(.16,.7,bl),a=0.,m=0.;vec3 h=mix(vC,vec3(1.,.99,.95),.7),c=vec3(0.);
 if(vS<.5||vS>5.5&&vS<6.5){float k=exp(-r*r*mix(9.,2.6,bl));c=mix(vC,h,sst(.5,1.,k)*(1.-bl))*k+vC*exp(-r*r*2.4)*.30*(1.-bl);c*=sst(1.,.7,r);a=k*.20;}
 else if(vS<1.5){float w=(1.-abs(p.y)),hd=p.x*.5+.5;float k=exp(-p.y*p.y*mix(16.,5.,bl))*hd*hd*sst(1.,.86,p.x);c=mix(vC,h,hd*hd)*k*1.35;}
 else if(vS<2.5){float x=p.x*.5+.5,w=.62*pow(max(0.,sin(3.14159*pow(x,.70))),.8)*(1.-.18*sst(.8,1.,x)),e=w-abs(p.y);m=sst(0.,s,e);float cr=exp(-abs(p.y)*22.);c=vC*(.22+.55*x+.18*step(0.,p.y))*mix(1.,.5,back)+h*cr*.16+h*exp(-e*e*260.)*.25*(1.-bl);a=m*.85;c*=m;}
 else if(vS<3.5){vec2 q=p;float k=vK*2.;float d=max(max(-q.y-.62,q.y*.62+q.x*(.75+.3*k)-.52),q.y*.72-q.x*(.62+.5*fract(k*3.))-.50);m=sst(0.,-s*.5,d);float f=q.x*.7+q.y*.4>(vK-.5)*.5?1.:0.;c=(vC*mix(.18,.62,f)*mix(1.,.55,back)+h*sst(-.14,-.02,d)*.55*(1.-bl)+h*step(.90,vK)*f*.5)*m;a=m*.88;}
 else if(vS<4.5){float x=p.x*.5+.5,w=.40*pow(max(0.,sin(3.14159*pow(x,.82))),1.25),y=p.y-.22*sin(x*3.1)+.10,e=w-abs(y);m=sst(0.,s*.7,e);c=(vC*(.20+.42*step(0.,y)+.25*x)*mix(1.,.55,back)+h*exp(-abs(y)*26.)*.26)*m;a=m*.88;}
 else if(vS<5.5){float an=atan(p.y,p.x),w=.52+.20*sin(an*3.+vK*30.)+.13*sin(an*7.+vK*70.),e=w-r;m=sst(0.,s,e);c=(vC*.20*mix(1.4,.7,back)+vC*exp(-abs(e)*9.)*.55)*m;a=m*.62;}
 else if(vS<7.5){float e=abs(r-.72);c=vC*exp(-e*e*mix(170.,20.,bl))*.75+h*exp(-dot(p-vec2(-.28,.34),p-vec2(-.28,.34))*46.)*.9+vC*sst(.76,.1,r)*.10;a=sst(.80,.70,r)*.16;}
 else if(vS<8.5){vec2 b=abs(p);float k=exp(-b.x*4.2)*exp(-b.y*34.)+exp(-b.y*4.2)*exp(-b.x*34.);c=(h*k+h*exp(-r*r*70.)+vC*exp(-r*6.)*.35)*sst(1.,.75,r);if(bl>.3)c=vC*exp(-r*r*3.)*.5;}
 else{float x=p.x,w=.40*(1.-x)*.5,y=abs(p.y),wing=sst(.26,.04,abs(x+y*1.15-.30))*sst(.95,.25,y),bd=sst(.17,.0,y)*sst(-.8,.55,x)*sst(.92,.70,x);m=clamp(wing*.8+bd,0.,1.);c=(mix(vC*.55,h,sst(.2,.8,x))*m)*1.05+vC*exp(-r*r*4.)*.14;a=m*.45;}
 o0=vec4(min(c,vec3(1.))*vA,a*vA);}`;

  /* ----- running them. One set of programs per canvas; a program is only linked into use once the driver has it ready, so nothing ever waits for a compiler ----- */
  const kits = new WeakMap(), rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  function kitOf(gl){ let K = kits.get(gl); if (K && !(K.lost && !gl.isContextLost())) return K; K = { gl, P: {}, par: gl.getExtension("KHR_parallel_shader_compile"), vao: gl.createVertexArray(), lost: false }; kits.set(gl, K); if (gl.canvas && gl.canvas.addEventListener) gl.canvas.addEventListener("webglcontextlost", () => { K.lost = true; }, { once: true }); return K; }
  const VERT = `#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}`;
  function prog(K, name){ let P = K.P[name]; const gl = K.gl; if (!P) { const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }; P = K.P[name] = { p: gl.createProgram(), u: {}, ok: null }; const v = sh(gl.VERTEX_SHADER, name === "*" ? PV : VERT), f = sh(gl.FRAGMENT_SHADER, name === "*" ? PF : LIB + SIG[name] + MAIN); gl.attachShader(P.p, v); gl.attachShader(P.p, f); gl.linkProgram(P.p); P.s = [v, f]; }
    if (P.ok == null) { if (K.par && !gl.getProgramParameter(P.p, K.par.COMPLETION_STATUS_KHR)) return null; P.ok = !gl.isContextLost() && !!gl.getProgramParameter(P.p, gl.LINK_STATUS); if (!P.ok && !gl.isContextLost()) console.warn("SOUL", name, gl.getProgramInfoLog(P.p), P.s.map(s => gl.getShaderInfoLog(s)).join("\n")); for (const s of P.s) gl.deleteShader(s); P.s = []; } return P.ok ? P : null; }
  const set = (gl, P, n, ...v) => { const l = n in P.u ? P.u[n] : P.u[n] = gl.getUniformLocation(P.p, n); if (l) gl[`uniform${v.length}f`](l, ...v); };
  const seedOf = id => { let n = 7; for (const c of id) n = (n * 31 + c.charCodeAt(0)) % 9973; return n / 997; };
  const timing = w => ({ strike: .13 + .17 * w, end: 1.1 + .3 * w });
  /* one layer of one frame. o: { gl, layer, time (seconds, running on), T (seconds since the entrance began), face [x, y] 0..1 with y down, res [w, h], soul, idle } */
  function draw(o){ const { gl, soul: s } = o, K = kitOf(gl); if (K.lost || o.layer === "back") return false; const A = prog(K, s.sig), B = prog(K, "*"); if (!A && !B) return false; const [dir, n, spd, ang, den, wt, spin, rhy] = s.p, tm = timing(wt), a = rgb(s.a), b = rgb(s.b), seed = seedOf(s.id || "x"), t = Math.max(0, o.T);
    gl.bindVertexArray(K.vao); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const all = P => { gl.useProgram(P.p); set(gl, P, "uRes", ...o.res); set(gl, P, "uO", o.face[0], 1 - o.face[1]); set(gl, P, "uAt", o.at ? o.at[0] : .5, o.at ? 1 - o.at[1] : .5); set(gl, P, "uT", t); set(gl, P, "uTm", t); set(gl, P, "uS", tm.strike); set(gl, P, "uE", tm.end); set(gl, P, "uSeed", seed); set(gl, P, "uPx", 1 / o.res[1]); set(gl, P, "uP", dir * TAU / 360, n, spd, ang); set(gl, P, "uQ", den, wt, spin, rhy); set(gl, P, "uA", ...a); set(gl, P, "uB", ...b); };
    if (A) { all(A); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    if (B) { const c = PTS[s.sig], q = c.burst, i = c.idle, few = o.few || 1; all(B); set(gl, B, "uB1", q[0], q[1], q[2], q[3]); set(gl, B, "uB2", q[4], q[5], q[6], q[7]); const w = DRIFT[s.weather && s.weather[0]], k = w == null || s.sig === "swarm" ? i[0] : w; set(gl, B, "uI1", k, k === i[0] ? i[1] : /snow|petals|leaves|feathers|ash/.test(s.weather[0]) ? -.045 : i[1], i[2], i[3]); set(gl, B, "uI2", i[4] * (k === SH.leaf || k === SH.petal ? 1.15 : 1), 0);
      if (t < tm.end + .5) { set(gl, B, "uMode", 0); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, Math.round(q[8] * (.55 + .75 * den) * few)); } if (t > tm.end - .5) { set(gl, B, "uMode", 1); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, Math.round(i[5] * (.7 + .6 * den))); } }
    gl.bindVertexArray(null); return true; }
  const ready = (gl, sig) => { const K = kitOf(gl), a = prog(K, sig), b = prog(K, "*"); return !!(a && b); };

/*REST*/
  return { draw, ready, timing, SIG };
})();
