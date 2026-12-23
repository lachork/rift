/* ===== Soul: who each champion is =====
   identity.json gives every champion a realm, a weather, two colours and a signature: one of eighteen families of light and matter, tuned by eight numbers. This file plays them.
   A signature has four beats: it gathers, strikes, settles, and leaves embers; after that a very quiet trace stays behind the champion for as long as the page is open. Families are WebGL2 programs that
   WORLD (flow-world.js) runs twice a frame, behind the champion's picture and in front of it. Nothing here copies an ability from the game: a family says how someone moves, not what they cast.
   Without WebGL2, or with motion on Light or Off, only the colours and a small CSS accent remain. */
const SOUL = (() => {
  /* what every family can use. p: origin at the champion's face, y up, 1 is the height of the screen (less on a phone). T seconds since the start, H seconds since the strike, E when the entrance ends, I how much of the quiet trace is there.
     sst is smoothstep that may run backwards; eo leaves fast and lands softly; pu goes up and down again; ln is a line of light: a hot core and a coloured glow */
  const LIB = `uniform vec2 kO;uniform float kT,kS,kE,kSeed,kPx,kFr;uniform vec4 kP,kQ;uniform vec3 kA,kB;float kLay=0.;
#define T kT
#define H (kT-kS)
#define E kE
#define DIR kP.x
#define CNT kP.y
#define SPD kP.z
#define ANG kP.w
#define DEN kQ.x
#define WGT kQ.y
#define SPN kQ.z
#define RHY kQ.w
#define FRONT (kLay>.5)
#define TAU 6.2831853
vec2 h2(vec2 p){float a=h1(p);return vec2(a,h1(p+a*7.7+3.1));}
float fb3(vec2 p){float a=.55,s=0.;for(int i=0;i<3;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
float rdg(float n,float k){return pow(max(0.,1.-abs(2.*n-1.)),k);}
float eo(float x){return 1.-exp2(-9.*clamp(x,0.,3.));}
float pu(float x,float a,float b){return sst(0.,a,x)*(1.-sst(a,b,x));}
float spr(float t,float f){return t<=0.?0.:1.-exp(-t*f*.62)*cos(t*f);}
vec3 hot(vec3 c,float k){return mix(c,vec3(1.,.99,.96),k);}
vec3 ln(float d,float w,vec3 c){float x=d/max(w,kPx*.7),k=min(1.,w/(kPx*.7));return (hot(c,.78)*exp(-x*x)*1.25+c*exp(-abs(x)*.42)*.42)*k;}
float seg(vec2 p,vec2 a,vec2 b,out float h){vec2 q=p-a,d=b-a;h=clamp(dot(q,d)/max(dot(d,d),1e-5),0.,1.);return length(q-d*h);}
/* their head and shoulders, roughly: whatever plays behind them fades out here, so the picture stays whole and the light seems to pass at their back */
float body(vec2 p){p-=vec2(0.,-.05);float w=p.y<0.?1.-.35*sst(0.,-.5,p.y):1.;p.y*=p.y<0.?.62:1.;return sst(.12,.33,length(p*vec2(w,1.)));}
vec3 vor(vec2 p,out vec2 id){vec2 n=floor(p),f=fract(p),mr=vec2(0.),mg=vec2(0.);float md=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),r=g+.12+.76*h2(n+g+kSeed)-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}
 md=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=mg+vec2(i,j),r=g+.12+.76*h2(n+g+kSeed)-f;vec2 df=r-mr;float q=dot(df,df);if(q>1e-5)md=min(md,dot(.5*(mr+r),df/sqrt(q)));}id=n+mg;return vec3(md,mr);}
`;
  /* the family's two halves, one over the other: what passes in front of them, and what plays at their back. The world counts in light (a colour times itself), so it is handed over that way, with the
     hottest parts above white: those bloom by themselves */
  const MAIN = `
vec4 fx(vec2 p0,vec2 uv){float k=clamp(uAsp,.62,1.);vec2 p=(p0-uFace)/k;float m=body(p);vec4 f=vec4(0.);if(kFr>.0){kLay=1.;f=sig(p,uv)*kFr;f.rgb*=1.-.55*(1.-m);}
 if(m>.003){kLay=0.;vec4 b=sig(p,uv);b*=mix(1.,sst(.86,.56,abs(p.x))*sst(-.62,-.38,p.y),sst(kE,kE+.9,T));b.a=max(b.a,.50*sst(0.,kS*.8,T)*(1.-sst(kS+.05,kS+.55,T)));b*=m;f=vec4(f.rgb+b.rgb*(1.-clamp(f.a,0.,1.)),1.-(1.-clamp(f.a,0.,1.))*(1.-clamp(b.a,0.,1.)));}
 f.rgb=max(f.rgb,0.);float x=max(f.r,max(f.g,f.b)),l=1.-exp(-x*1.45);vec3 c=mix(f.rgb/max(x,1e-4),vec3(1.),.55*sst(1.1,3.2,x))*l;return vec4(c*c*(mix(1.7,1.2,f.a)+2.8*l*l*l*l*(1.-.8*f.a)),clamp(f.a,0.,.96));}`;

  /* ----- the eighteen families. Each returns light in rgb and, in a, how much of what lies behind it hides (matter, smoke, the dark inside a cut) ----- */
  const SIG = {
    /* quick cuts, one after another, each opening for a moment into a dark gash, then silence */
    cuts: `vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.;float gap=mix(.17,.085,RHY)*(1.+WGT*.9),slow=mix(.10,.26,WGT);
 for(int i=0;i<5;i++){if(float(i)>=CNT)break;float f=float(i),last=step(CNT-1.5,f);bool fr=mod(CNT-1.-f,2.)<.5;if(fr!=FRONT&&last<.5||last>.5&&!FRONT&&T<E-.2&&H-f*gap<0.)continue;if(last<.5&&fr!=FRONT)continue;
  float h=H-f*gap;if(h<-.16)continue;float odd=mod(f,2.),an=DIR+(h1(vec2(f,kSeed))-.5)*.7+odd*mix(.7,2.2,h1(vec2(f+3.,kSeed)))*(1.-last*.5);
  vec2 o=(h2(vec2(f+7.,kSeed))-.5)*vec2(.62,.40)*(1.-.7*last)+vec2(0.,-.05);vec2 q=rot(an)*(p-o);float len=mix(.62,1.05,h1(vec2(f+1.,kSeed+2.)))*mix(1.,1.25,last),x=q.x/len;if(abs(x)>1.25)continue;
  float cv=mix(.62,.02,ANG)*(odd>.5?-1.:1.)+SPN*.3,d=(q.y-cv*(q.x*q.x-.10))/sqrt(1.+sq(2.*cv*q.x));
  float hd=-1.15+2.35*eo(h/slow*.42),lit=sst(hd+.01,hd-.06,x),tp=pow(max(0.,1.-x*x),.75),w=mix(.0022,.0075,WGT)*tp+.0004;
  if(h<0.){float k=sst(-.13,0.,h);c+=kA*exp(-sq(d/.0016))*k*.35*tp;continue;}
  float op=pu(h-slow*.35,.07+.08*WGT,.42+.32*WGT)*mix(.016,.075,WGT)*tp*tp*(1.+.35*(fb3(vec2(x*9.,f))-.5)),in_=sst(op,op*.55,abs(d))*step(.0006,op);
  float life=exp(-max(0.,h-slow)*mix(5.2,3.,WGT))*(1.-sst(E-.3,E,T));
  a=max(a,in_*.94*lit);c*=1.-in_*lit*.9;c+=kB*in_*lit*rdg(fb3(vec2(x*5.-h*3.,d*30.)),5.)*.55*life;
  c+=ln(abs(d)-op,w*(1.+1.8*exp(-h*16.)),kA)*lit*life*1.35;
  float side=step(0.,d*cv+1e-6*d),wk=ns(vec2(x*2.2-h*5.,d*150.+f*9.));c+=mix(kA,kB,.35)*pow(wk,3.)*exp(-abs(d)/mix(.035,.10,WGT))*lit*exp(-h*9.)*tp*(.35+.95*side);
  if(hd<1.15)c+=hot(kA,.85)*exp(-length(vec2((x-hd)*len,d*7.))*26.)*1.6;
 }
 float lt=H-(CNT-1.)*gap;if(!FRONT&&lt>0.){float r=length(p);c+=kA*exp(-r*r*5.)*.42*exp(-lt*6.5)*(.6+.8*WGT);float ry=pow(ns(vec2(atan(p.y,p.x)*9.,kSeed)),4.);c+=kB*ry*exp(-r*2.6)*exp(-lt*9.)*.9;}
 if(!FRONT&&T>E-.4){float s=sst(E-.4,E+.5,T);vec2 q=rot(DIR)*(p-vec2(.02,-.04));float x=q.x/.95,cv=mix(.45,.02,ANG)+SPN*.3,d=q.y-cv*(q.x*q.x-.10),tp=max(0.,1.-x*x),g=fract(kT*.13)*5.-2.;c+=ln(d,.0012*tp+.0002,kA)*tp*s*(.16+.9*exp(-sq((x-g)*5.)));}
 return vec4(c,a);}`,
    /* straight, fast lines: shots that cross the whole screen, with rings where they broke through the air */
    volley: `vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,sp=mix(5.5,10.,SPD)*(1.-.35*WGT),grp=CNT<4.?1.:RHY>.6?1.:RHY<.35?CNT:2.;
 for(int i=0;i<9;i++){float f=float(i);if(f>=CNT)break;bool fr=mod(f+CNT,2.)>.5;if(CNT<1.5)fr=true;if(fr!=FRONT)continue;
  float m=f-(CNT-1.)*.5,gp=min(.17,.66/max(CNT,1.)),j=h1(vec2(f,kSeed)),off=m*gp+(j-.5)*gp*.7*(1.-ANG*.6),h=H-floor(f/grp)*mix(.16,.075,RHY)-j*.035;if(h<-.1)continue;
  float an=DIR+m*mix(.10,.0,ANG)+SPN*.05*m;vec2 q=rot(an)*(p-vec2(0.,-.06));float v=q.y-off,u=q.x,hd=-.95+max(h,0.)*sp;
  float th=mix(.0030,.0100,WGT)*mix(1.,.62,min(1.,CNT/9.))*(.75+.5*j)*(CNT<2.5?1.8:CNT<6.5?1.35:1.),tl=mix(.5,1.15,WGT),b=hd-u,on=sst(-.004,.006,b);
  if(h<0.){c+=kA*exp(-sq(v/.0013))*.20*sst(-.1,0.,h);continue;}
  float t=on*exp(-b/tl*2.2);c+=ln(v,th*(.35+.65*sst(0.,.5,b)*exp(-b*.8)),mix(kA,kB,j*.6))*t*1.5;
  c+=hot(kA,.9)*exp(-sq(length(vec2(b*.32,v))/(th*3.2)))*1.9+kA*exp(-length(vec2(b*.45,v))*mix(34.,17.,WGT))*.75;
  float cone=abs(v)-max(b,0.)*mix(.10,.21,WGT);c+=kB*exp(-sq(cone/(.0035+.02*max(b,0.))))*exp(-max(b,0.)*4.2)*on*.42;
  float age=max(0.,b/sp),wob=(fb3(vec2(u*4.-kT*.3,f*7.+age*2.))-.5)*.05*age*3.,wd=th*1.4+age*.022;float tr=on*exp(-sq((v-wob)/wd))*exp(-age*(CNT<3.5?2.:3.3));c+=mix(kA,kB,.5)*tr*.42*(.4+.6*ns(vec2(u*16.,v*140.)));
  for(int r=0;r<2;r++){float ur=(float(r)-.5)*.72+(j-.5)*.3,ag=(hd-ur)/sp;if(ag<0.||ag>.5)continue;float R=mix(.035,.13,WGT)*(.5+.9*eo(ag*2.4))*(.7+j*.6);vec2 g=vec2((u-ur-ag*.10)/.34,v);float l=length(g),e=abs(l-R);c+=ln(e*mix(.4,1.,abs(g.y)/max(l,1e-3)),.0016,kB)*exp(-ag*9.)*(.45+.55*WGT);}
 }
 if(!FRONT){float h=H-.8/sp;if(h>0.){float r=length(p);c+=kA*exp(-r*r*7.)*exp(-h*7.)*.4;}}
 if(!FRONT&&T>E-.4){float s=sst(E-.4,E+.5,T);for(int i=0;i<3;i++){float f=float(i);vec2 q=rot(DIR)*(p-vec2(0.,-.06));float v=q.y-(f-1.)*.19-(h1(vec2(f,kSeed+4.))-.5)*.12,g=fract(kT*(.045+.02*f)+f*.37)*4.4-2.2,b=g-q.x;c+=ln(v,.0011,kA)*s*(.035+.55*step(0.,b)*exp(-b*3.))*exp(-abs(q.x)*.9);}}
 return vec4(c,a);}`,
    /* the picture's air breaks like glass from one point; plates tilt, catch the light and drift apart */
    shatter: `vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.;vec2 o=vec2(cos(DIR),sin(DIR))*.13+vec2(0.,-.03),q=p-o;float r=length(q);vec2 dr=q/(r+1e-3);float ex=sst(.04,1.05,H)*(1.-.35*WGT);
 float sc=mix(2.6,4.6,CNT/12.),lr=log(1.+r*4.5)/4.5*2.4;vec2 g=mix(dr*lr,q*1.15,ANG*.45)/(1.+ex*.38)*sc;g=rot(SPN*ex*.35)*g;vec2 id;vec3 v=vor(g*vec2(1.,mix(1.,.62,ANG)),id);float k=h1(id+kSeed),k2=h1(id*1.7+9.);
 float R=1.7*eo(H/.55),seen=sst(R,R-.10,r+k*.12),px=max(sc*.9*kPx,.004);
 float shr=mix(.012,.42,ex*ex)*(.5+k)+ex*.02,pl=sst(shr,shr+px*2.5,v.x)*seen,al=1.-sst(.35+k*.35,.75+k*.45,H/(E-kS));
 vec2 nd=vec2(cos(k*TAU),sin(k*TAU));float sh=.5+.5*sin(dot(q,nd)*7.+k2*TAU+H*(2.+3.*k)),gl=pow(sh,7.),bv=sst(shr+.10,shr,v.x);
 bool mine=FRONT?(k>.62&&r>.30):(k<=.62||r<=.30);
 if(mine){vec3 pc=mix(kA,kB,k2);float m=FRONT?.75:1.;c+=pc*pl*al*(.07+.62*gl+.55*bv*(.3+gl))*m;c+=hot(pc,.8)*pl*al*pow(sh,42.)*.8*m;a=pl*al*(.34+.28*k)*(1.-.5*gl);}
 float e=v.x/sc*1.6,fr=exp(-sq((r-R*.98)*13.))*exp(-H*3.);if(!FRONT&&H>0.){c+=ln(e,.0016+.004*exp(-H*8.)*exp(-r*2.),kA)*seen*exp(-H*3.4)*exp(-r*.7)*1.2;c+=kB*fr*.35;c+=hot(kA,.7)*exp(-r*r*mix(40.,16.,WGT))*exp(-H*9.)*1.5;}
 if(H<0.&&!FRONT){float w=sst(-.12,0.,H);c+=kA*exp(-sq(r/mix(.16,.04,w)))*w*.5;c+=ln(e,.0012,kA)*exp(-r*18.)*w;}
 if(!FRONT&&T>E-.5){float s=sst(E-.5,E+.5,T),far=sst(.24,.62,r)*exp(-max(0.,r-.6)*1.5),gl2=pow(.5+.5*sin(kT*.35+k*TAU+dot(q,nd)*4.),14.);vec2 i2;vec3 v2=vor(q*vec2(1.,mix(1.,.62,ANG))*sc*.62+3.,i2);float kk=h1(i2+2.);c+=ln(v2.x/sc,.0010,kA)*far*s*(.05+.40*pow(.5+.5*sin(kT*.3+kk*TAU),10.));}
 return vec4(c,a);}`,
    /* fire that rises round them, leans, and sinks to a low burn */
    blaze: `vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,t=kT*(.8+.7*SPD),lean=cos(DIR),y0=p.y-max(-kO.y/clamp(uAsp,.62,1.),-.60),y=max(y0,0.),x=p.x-lean*y*.8;
 float gr=H<0.?.16*sst(0.,kS,T):mix(.16,1.,eo(H/mix(.34,.60,WGT)))*(1.-.90*sst(.24+.14*WGT,E-kS+.12,H)),q=sst(E-.35,E+.3,T);gr=mix(gr,.10,q);
 float side=sst(.05,.75,abs(p.x+.12*lean)),lob=(FRONT?.30+.45*side:.62+.55*side)+.13*cos(p.x*CNT*1.7+SPN*4.+kSeed),up=gr*lob*(1.15-.2*WGT);
 float w1=fb3(vec2(x*2.1+kSeed+kLay*5.,y*1.5-t*.8))-.45;vec2 g=vec2(x*(FRONT?4.4:5.6)+w1*(2.6+2.*y),y*1.9-t*1.9);float n=fbm(g+vec2(0.,w1*1.4)),l=rdg(fb3(g*vec2(.62,.55)+vec2(7.,t*.35)),1.6),fine=fb3(vec2(x*15.+w1*7.,y*4.4-t*3.6));
 float h=y/max(up,.012),v=n*.62+l*.52+.16*(fine-.5);v=v-mix(.27,.92,pow(clamp(h,0.,1.6),.8));v-=.30*exp(-y*16.)*(1.-n);
 float k=clamp(v*2.5,0.,1.);k=mix(k,floor(k*4.+.5)/4.,ANG*.35);float br=mix(1.,.42,q)*(H<0.?.7:1.);
 vec3 col=mix(kA*kA*kA*.45,kA*vec3(1.,.82,.80),sst(.02,.38,k));vec3 hc=mix(kB,hot(kA,.55),sst(-.05,.22,kB.b-kB.g));/* a cold second colour would put out the fire's heart */col=mix(col,mix(kA,hc,.85),sst(.34,.66,k));col=mix(col,hc*1.45,sst(.72,1.,k));
 float on=sst(0.,.10,k);c=col*on*br*(.75+1.15*k);c+=kB*sst(.0,.05,v)*sst(.13,.04,v)*.50*br;a=on*.90*mix(1.,.6,q);
 float sm=fbm(vec2(x*2.4+w1*2.,y*1.7-t*.6)),sk=sst(.46,.78,sm)*sst(-.75,-.12,v)*(1.-on)*(1.-q)*step(0.,H);a=max(a,sk*.50);c+=kA*sk*.06;
 c+=kA*exp(-y/max(gr*.55,.05))*.15*br*(1.-kLay)*(1.-on);{float lo=sst(-.10,.12,y0);c*=lo;a*=lo;}if(H>0.&&!FRONT)c+=kA*exp(-dot(p,p)*3.)*exp(-H*7.)*.35;return vec4(c,a);}`,
    /* water that comes in, stands up, breaks, and drains to a low shining line */
    tide: `vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,cs=cos(DIR),s=cs<-.05?-1.:1.,mid=1.-sst(.25,.6,abs(cs)),t=kT,q=sst(E-.35,E+.45,T),n=clamp(CNT*.5,1.,3.);float bot=max(-kO.y/clamp(uAsp,.62,1.),-.60);
 for(int i=0;i<3;i++){float f=float(i);if(f>=n)break;float bk=1.-kLay,dl=f*.10+(FRONT?.10:0.),h=H-dl;
  float go=clamp((h+.12)/mix(.62,.95,WGT),0.,1.5),xc=mix(-1.5+3.1*(1.-exp(-go*2.1))/.9,0.,mid),ri=pu(h+.10,mix(.26,.40,WGT),E-kS+.05),hi=(FRONT?.30:.78)*(.72+.28*DEN)*(1.-.17*f);
  float x=p.x*s;float ly=p.y-bot;float over=.55*(1.-mid)*sq(max(ly-.12,0.))*ri;x-=over;
  float hump=exp(-sq((x-xc)/mix(.34,.62,WGT))),bkS=x<xc?.42:.0;hump=max(hump,(1.-mid)*sst(xc+.05,xc-.45,x)*.62);
  float lvl=(FRONT?.035:.075)*(1.+f*.55)*sst(-.15,.15,h)*mix(1.,.8,q)+ri*hi*hump;
  float rp=.013*sin(x*(9.+3.*f)-t*(2.1+f*.6)*(.6+SPD)+f*2.)+.008*sin(x*21.+t*2.7+f)+(ANG*.03+.012)*(fb3(vec2(x*7.-t*1.2,f+t*.4))-.5)*(1.+5.*ri);rp+=SPN*.03*sin(x*5.-t*2.4)*ri;
  float d=lvl+rp-ly;if(d<-.10)continue;
  float in_=sst(0.,.0035,d),dp=exp(-max(d,0.)*5.5);vec2 cp=vec2(x*3.4+over*2.,ly*5.2-ri*1.6)+vec2(-t*.35,t*.15);float w=fb3(cp+f*5.),ca=rdg(fb3(cp*1.3+w*1.9+vec2(t*.28,-t*.22)),7.);
  vec3 body=mix(kA*kA*.05,kA*kA*.46,dp*dp)+mix(kA,kB,.4)*ca*(.03+.46*dp)*(1.-.45*ri*hump);float br=mix(1.,.55,q)*(FRONT?.9:1.-.18*f);
  float str=ns(vec2(d*26.+w*3.,x*3.-t));body+=kA*pow(str,2.5)*.42*ri*hump*dp;
  c=mix(c,body*br,in_*.86);a=max(a,in_*mix(.62,.80,ri)*(FRONT?.72:.9)*mix(1.,.45,q));
  float fo=in_*exp(-max(d,0.)*mix(48.,11.,ri*hump))*sst(.40,.64,fb3(vec2(x*13.-t*1.7,ly*13.+t*.5))+.25*ri*hump);c+=hot(kB,.72)*fo*(.30+.75*ri*hump)*br;
  c+=ln(d,.0021,kB)*(.40+.65*ri)*br;c+=kA*exp(-max(-d,0.)*26.)*(1.-in_)*.22*ri;
 }
 {float lo=sst(-.26,0.,p.y-bot);c*=lo;a*=lo;}if(!FRONT&&H>0.)c+=kA*exp(-dot(p,p)*4.)*exp(-H*5.)*.22;return vec4(c,a);}`,
    /* a flower of light that opens ring by ring from behind their shoulders */
    bloom: `vec4 sig(vec2 p,vec2 uv){if(FRONT){float h=H-.02;if(h<0.)return vec4(0.);float r=length(p),R=.95*eo(h*.42),d=r-R;return vec4(ln(d,.0016,kB)*exp(-h*4.2)*.8+kA*exp(-max(R-r,0.)*9.)*step(r,R)*exp(-h*5.5)*.16,0.);}
 vec3 c=vec3(0.);float a=0.;vec2 o=vec2(0.,-.05),pp=p-o;float r=length(pp),an=atan(pp.y,pp.x),q=sst(E-.4,E+.4,T);
 for(int j=3;j>=0;j--){float f=float(j),op=spr(H-f*.075+.05,mix(15.,8.,WGT))*(H-f*.075+.05>0.?1.:0.);if(op<=.01)continue;float n=max(3.,CNT+(f>1.5?CNT*.0+2.:0.)),L=(.15+.145*f)*op*(1.+.06*q),as=an-DIR+f*TAU*.5/n+SPN*(.9*(1.-exp(-max(H,0.)*3.))+kT*.035)*(mod(f,2.)<.5?1.:-.7)-(1.-op)*1.1;
  float se=TAU/n,la=as-se*floor(as/se+.5);vec2 l=vec2(cos(la),sin(la))*r;float s=l.x/max(L,.001);if(s<=0.||s>1.02)continue;
  float pt=mix(1.35,.62,ANG),wd=L*tan(min(1.,PIN(n)))*mix(.92,1.05,ANG)*pow(max(0.,sin(3.14159*pow(clamp(s,0.,1.),mix(.72,.62,ANG)))),pt)*.80;wd*=1.+.05*sin(s*26.+f)*(1.-ANG);
  float e=wd-abs(l.y),m=sst(0.,.0045,e);float vein=exp(-sq(l.y/.0016))*.5+.32*rdg(fract(abs(l.y)/max(wd,.01)*2.5+s*1.4),9.)*sst(0.,.4,s);
  float er=sst(.0,1.,(H-.50-f*.05)/(E-kS-.42)),dis=sst(er*1.25-.18,er*1.25,ns(pp*24.+f)+.30*(1.-s));float lv=mix(dis,1.,0.)*(1.-sst(E-.3,E,T));
  vec3 pc=mix(kA,kB,clamp(f*.30+.35*s-.1,0.,1.));float sh=(.10+.70*s*s+.22*sst(0.,1.,.5+l.y/max(wd,.01)*.5));vec3 col=pc*sh+hot(pc,.45)*vein*.35*s+hot(pc,.7)*exp(-sq(e/.0032))*.62;
  col+=kB*exp(-sq((er*1.25-.09-ns(pp*24.+f)-.30*(1.-s))*14.))*er*.9*(1.-sst(E-.3,E,T));
  float al=m*lv;c=mix(c,col*(.8+.5*exp(-max(H,0.)*4.)),al*.86);a=max(a,al*.74);
  c+=pc*q*(exp(-sq(e/.0022))*.20+m*.028*s)*(.75+.25*sin(kT*.5+f*1.7));}
 float g=exp(-r*r*34.);c+=hot(kB,.55)*g*(H>0.?exp(-H*3.2)*1.5:sst(-.12,0.,H)*1.0);c+=kA*exp(-r*r*5.)*(H>0.?exp(-H*3.):0.)*.35;return vec4(c,a);}`,
    /* wind you can see: long brush strokes that go round them or tear past */
    gale: `vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,wh=sst(.32,.45,abs(SPN)),sg=SPN<0.?-1.:1.,vib=sst(.65,.9,RHY)*(1.-sst(.05,.25,ANG)),q=sst(E-.35,E+.4,T);
 for(int i=0;i<8;i++){float f=float(i),n=CNT+1.;if(f>=n)break;float j=h1(vec2(f,kSeed)),j2=h1(vec2(f+4.,kSeed)),h=H-f*mix(.05,.03,SPD)+.06;if(h<=0.)continue;float u,v,dp=1.;
  if(wh>.5){vec2 g=p-vec2(.03*sin(kT*2.+f),mix(-.42,.34,(f+.5)/n));float ti=.24+.06*j,R=mix(.40,.20,(f+.5)/n)*(1.+.5*j)*(1.+.35*WGT)*mix(1.5,1.,eo(h*.5));g=rot((j-.5)*.35)*g;bool lo=g.y<0.;if(lo!=FRONT)continue;g.y/=ti;float r=length(g),an=atan(g.y,g.x)*sg;v=(r-R)/length(vec2(g.x/r,g.y/r/ti));u=mod(an-f*2.1,TAU)/TAU;dp=.55+.45*(FRONT?1.:.6);
   float w0=1.;float sweep=h*mix(1.5,2.4,SPD),ph=fract(u-kT*.05*sg);float hd=min(sweep,1.);float bl=sst(0.,.35,u/max(hd,.01))*sst(hd,hd-.05,u);if(sweep<1.)w0=bl;else w0=.35+.65*pow(.5+.5*cos((u-sweep)*TAU),2.);u*=R*6.;dp*=w0;}
  else{if((mod(f,2.)>.5)!=FRONT)continue;vec2 g=rot(DIR)*(p-vec2(0.,-.05));u=g.x;float am=mix(.10,.035,ANG)*(1.-vib*.6);v=g.y-(f-(n-1.)*.5)*(.60/n)-(j-.5)*.05-am*sin(u*mix(2.6,4.,j)+j2*6.-kT*(1.2+2.*SPD));
   if(vib>.01)v-=vib*.034*sin(u*(9.+2.*f)+f)*sin(kT*(17.+3.*f))*exp(-max(h-.2,0.)*2.2)*exp(-u*u*1.5);
   v-=sg*abs(SPN)*.5*u*u*(f/n-.5);float hd=-1.15+h*mix(4.6,8.,SPD)*(1.-.3*WGT),b=hd-u,tl=mix(1.5,2.8,WGT+vib);dp=sst(0.,.05,b)*exp(-max(b,0.)/tl);if(vib>.01)dp=max(dp,sst(0.,.05,b)*.55*vib);}
  float w=mix(.012,.050,j*j)*(1.+1.1*WGT)*(1.-vib*.75)*mix(1.45,1.,wh),x=v/w;if(abs(x)>5.)continue;
  float fi=ns(vec2(u*2.2-kT*3.,x*4.5+f*11.)),f2=ns(vec2(u*5.-kT*5.,x*13.+f*3.)),env=exp(-x*x*1.1),fade=(1.-sst(E*.55-kS*.5,E-kS+.1,h))*dp;vec3 col=mix(kA,kB,clamp(j2+.25*x,0.,1.));
  c+=col*env*(.10+.62*pow(fi,1.8)+.35*pow(f2,3.))*fade*mix(1.75,1.15,wh);c+=ln(v-w*.85,.0013+.0014*WGT,kB)*fade*mix(1.3,1.,wh)*(.45+.55*fi);c+=hot(kB,.5)*exp(-sq((v+w*.35)/(w*.10)))*pow(fi,3.)*fade*.6;a=max(a,env*.16*fade*(1.-j));
  float idl=q*exp(-x*x)*(.045+.10*pow(fi,2.5))*dp*(FRONT?.45:1.);c+=col*idl;if(vib>.5)c+=ln(v,.0010,col)*q*.16*exp(-u*u*1.4);}
 if(!FRONT&&H>0.)c+=kA*exp(-dot(p,p)*5.)*exp(-H*5.5)*.32;return vec4(c,a);}`,
    /* lightning that hits, flickers, hits again */
    thunder: `float gv=9.;float jg(float u,float s){float o=0.,a=1.,f=5.;for(int i=0;i<4;i++){float x=u*f+s*13.7,k=floor(x);o+=a*(mix(h1(vec2(k,s)),h1(vec2(k+1.,s)),x-k)-.5);a*=.52;f*=2.17;}return o;}
float bo(vec2 p,vec2 a,vec2 b,float s,float am,out float u){vec2 d=b-a;float L=length(d);d/=L;vec2 q=p-a;u=dot(q,d)/L;gv=9.;if(u<-.05||u>1.05)return 9.;float v=dot(q,vec2(-d.y,d.x)),e=sst(0.,.12,u)*(.35+.65*sst(1.,.85,u)),o=jg(u*L*1.4,s)*am*e,o2=jg((u+.012/L)*L*1.4,s)*am*e;gv=abs(v-o*.35);return abs(v-o)/sqrt(1.+sq((o2-o)/.012));}
vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,sum=0.;vec2 dv=vec2(cos(DIR),sin(DIR)),nv=vec2(-dv.y,dv.x);float am=mix(.10,.30,ANG)*(1.+.3*WGT);
 for(int i=0;i<6;i++){float f=float(i);if(f>=CNT)break;float j=h1(vec2(f,kSeed)),h=H-f*mix(.15,.07,RHY)*(1.+.4*WGT);if(h<-.08)continue;bool fr=mod(f+CNT,2.)>.5;
  float re=step(.11,h)+step(.21+.05*j,h)*step(.5,j),h0=h<.11?h:h<.21+.05*j||j<.5?h-.11:h-.21-.05*j,env=h<0.?0.:(exp(-h0*mix(17.,10.,WGT))*(re>.5?.72:1.)+.10*exp(-h*4.))*(1.-sst(E-.3,E,T));sum+=env;if(fr!=FRONT)continue;
  float m=(f-(CNT-1.)*.5)/max(CNT-1.,1.);vec2 e=nv*m*1.15+dv*(.18+.25*j)+vec2(0.,-.08),s=e-dv*1.65+nv*(j-.5)*.8;if(CNT>3.5&&FRONT)e+=nv*sign(m+.01)*.18;float sd=f*3.1+kSeed+re*7.;
  float u,d=bo(p,s,e,sd,am,u),gr=h<.05?h/.05:1.,lit=sst(gr+.01,gr-.03,u);float w=mix(.0018,.0065,WGT)*(1.-.45*u)*(.6+env);
  if(h<0.){c+=kA*exp(-length(p-e)*26.)*sst(-.08,0.,h)*.6;continue;}
  c+=(ln(d,w,kA)*1.7+kA*exp(-gv*9.)*.38*sst(1.05,.9,u))*env*lit;
  for(int b=0;b<3;b++){float fb=float(b),ub=.28+.22*fb+.12*h1(vec2(sd,fb)),sg=mod(fb+f,2.)<.5?1.:-1.;vec2 L=e-s,dn=normalize(L),bn=vec2(-dn.y,dn.x),o=s+L*ub+bn*jg(ub*length(L)*1.4,sd)*am,x=rot(-sg*(.45+.4*h1(vec2(fb,sd))))*dn;float u2,d2=bo(p,o,o+x*(.20+.26*h1(vec2(fb+2.,sd))),sd+fb+20.,am*.7,u2);c+=ln(d2,w*.45*(1.-.8*clamp(u2,0.,1.)),mix(kA,kB,.4))*env*step(ub,gr)*(1.-.7*clamp(u2,0.,1.))*.85;}
  float r=length((p-e)*vec2(1.,2.6)),R=.30*eo(h*1.2);c+=ln((r-R)*.6,.0018,kB)*exp(-h*8.)*.7+hot(kA,.6)*exp(-length(p-e)*20.)*env*1.1;}
 if(!FRONT){float cl=fbm(p*2.1+vec2(kT*.12,kSeed)),b=rdg(fb3(p*3.3+cl*2.),3.);c+=mix(kA,kB,cl)*min(sum,1.4)*(.10+.75*sst(.42,.8,cl)*(.35+.65*b))*sst(-.45,.5,p.y+.25)*.62;a=.32*sst(.45,.75,cl)*sst(-.1,.12,T)*(1.-sst(E*.55,E,T));
  if(T>E-.2){float s=sst(E-.2,E+.6,T);for(int i=0;i<2;i++){float f=float(i),cy=4.3+f*2.6,k=floor(kT/cy+f*.5),x=fract(kT/cy+f*.5)*cy,en=(exp(-x*9.)+.6*exp(-max(x-.16,0.)*11.)*step(.16,x));if(en<.02)continue;float sx=h1(vec2(k,f))-.5,u;vec2 o=vec2(sx*1.7,.52);float d=bo(p,o,o+vec2((h1(vec2(k,f+3.))-.5)*.9,-.45),k+f*9.,am*.8,u);c+=(ln(d,.0014,kA)*.55+kA*exp(-gv*9.)*.12)*en*s*(1.-.8*clamp(u,0.,1.));c+=kB*sst(.45,.8,cl)*en*s*.05;}}}
 return vec4(c,a);}`,
    /* bodies on tilted rings that swing in from far out, pass behind them and in front of them, and slow down */
    orbit: `vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,sg=SPN<0.?-1.:1.,q=sst(E-.4,E+.5,T),vis=sst(0.,.10,T);p-=vec2(0.,-.10);
 for(int i=0;i<6;i++){float f=float(i);if(f>=CNT)break;float j=h1(vec2(f,kSeed)),ti=DIR*.5+(f-(CNT-1.)*.5)*mix(.55,.95,j)*step(1.5,CNT),sqz=mix(.20,.36,j),big=CNT<2.5?1.25:1.;float in_=eo(T/(kS+.30)),R=(.30+.075*mod(f*2.,CNT)*(CNT<2.5?1.6:1.))*(1.+1.5*(1.-in_))*(1.+.05*q),ph=j*TAU+f*2.4+sg*((8.5+5.*SPD)*(1.-exp(-T*2.3))/2.3*1.15+kT*.16);
  vec2 g=rot(ti)*p;g.y/=sqz;float r=length(g),an=atan(g.y,g.x),gl=length(vec2(g.x,g.y/sqz))/max(r,1e-3),d=abs(r-R)/max(gl,1e-3);bool lo=g.y<0.;float da=mod((ph-an)*sg,TAU),v=exp(-T*2.3);
  float tr=exp(-da*mix(2.6,.55,v))*(.25+1.1*v+.10*q),per=lo?1.:.62;vec3 col=mix(kA,kB,j*.9);
  if(lo==FRONT){c+=ln(d,(.0014+.0046*tr)*per*big,col)*(tr*1.2+.055)*vis*mix(1.,.50,q)*per;}
  vec2 b=vec2(cos(ph),sin(ph)*sqz)*R;b=b*rot(ti);bool bl=sin(ph)<0.;if(bl==FRONT){float dep=1.-.35*sin(ph),rb=(.013+.015*DEN+.012*WGT)*big*dep*(1.+.5*exp(-sq(H*9.)));vec2 l=(p-b)/rb;float m=ANG>.6?abs(l.x)*1.25+abs(l.y)*.78:length(l),k=sst(1.,.86,m);
   vec2 ln2=normalize(-b+1e-4);float z=sqrt(max(0.,1.-dot(l,l))),li=ANG>.6?(l.x*ln2.x>0.?.9:.32)+(l.y>0.?.25:0.):.16+1.0*max(0.,dot(vec3(l,z),normalize(vec3(ln2,.55))));float dim=mix(1.,.62,q)*vis;
   c=mix(c,(ANG>.6?col*(.15+1.2*li)+hot(col,.7)*pow(clamp(li,0.,1.),8.)*.5:col*(.35+.9*z*z)+hot(col,.85)*pow(z,3.5)*1.1+mix(kB,kA,j)*exp(-sq((m-.86)*7.))*.5)*dim*1.15,k);a=max(a,k*.95*vis);c+=col*exp(-max(m-1.,0.)*1.35)*(1.-k)*.42*dim*(1.+2.2*exp(-sq(H*7.)));}
 }
 if(H>0.){float r=length(p*vec2(1.,2.2)),R=1.15*eo(H*.5);if((p.y<0.)==FRONT)c+=ln((r-R)*.6,.0020,kA)*exp(-H*4.6)*.9;if(!FRONT)c+=mix(kA,kB,.4)*exp(-dot(p,p)*7.)*exp(-H*4.5)*.62;}
 return vec4(c,a);}`,
    /* links of light that fly in, snap tight, carry one pulse to the middle and come apart */
    chains: `vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,q=sst(E-.3,E+.5,T);p-=vec2(0.,-.10);
 for(int i=0;i<6;i++){float f=float(i);if(f>=CNT)break;bool fr=mod(f+CNT,2.)>.5;if(fr!=FRONT)continue;float j=h1(vec2(f,kSeed)),h=T-kS*.35-f*mix(.07,.035,SPD);if(h<0.)continue;
  float an=DIR+3.14159+(f-(CNT-1.)*.5)*min(TAU/CNT,1.15)+(j-.5)*.35;vec2 o=vec2(cos(an),sin(an)*.86),s=o*1.75,e=-o*1.5+vec2(-o.y,o.x)*(j-.5)*.9;vec2 aw=vec2(-o.y,o.x)*(FRONT?sign(j-.5)*.26:(j-.5)*.3);s+=aw;e+=aw;
  vec2 d=e-s;float L=length(d);d/=L;vec2 g=p-s;float u=dot(g,d),v=dot(g,vec2(-d.y,d.x)),tt=h-mix(.24,.14,SPD),x=u/L;if(u<-.1||u>L+.08)continue;
  float hd=L*min(1.,eo(h/mix(.55,.36,SPD))*1.01),wb=(tt<0.?sin(x*9.-h*30.)*.06*(1.-x):exp(-tt*mix(9.,5.5,WGT))*cos(tt*46.)*.045)*sin(3.14159*clamp(x,0.,1.))+q*.010*sin(kT*.7+j*6.)*sin(3.14159*clamp(x,0.,1.));v-=wb;
  float P=mix(.038,.070,WGT)*mix(1.12,.88,j)*(FRONT?1.25:.9),bk=sst(.38,.95,tt/(E-kS)),X=u-hd*0.;
  float x1=(fract(X/(2.*P))-.5)*2.*P,x2=(fract(X/(2.*P)+.5)-.5)*2.*P,k1=floor(X/(2.*P)),k2=floor(X/(2.*P)+.5)+.5,th=P*mix(.10,.16,WGT);
  float hl=P*.36,rr=P*mix(.40,.30,ANG);vec2 l=vec2(abs(x1),abs(v));float st=ANG>.55?max(l.x-hl-rr*.5,(l.y-rr)):length(vec2(max(l.x-hl,0.),l.y))-rr;if(ANG>.55)st=max(st,(l.x-hl+l.y*.75)-rr*.78);float d1=abs(st)-th,d2=length(vec2(max(abs(x2)-hl-rr*.2,0.),v))-th*1.05;
  float r1=h1(vec2(k1,f+kSeed)),r2=h1(vec2(k2,f+kSeed+5.));float o1=1.-sst(r1*.7,r1*.7+.3,bk),o2=1.-sst(r2*.7,r2*.7+.3,bk);float on=sst(hd+.004,hd-.004,u)*sst(-.02,.0,u);
  float wv=exp(-sq((x-clamp(tt*3.4,-.2,1.6))*5.)),base=.36+.9*exp(-max(tt,0.)*5.)+1.7*wv*step(0.,tt);vec3 col=mix(kA,kB,j*.55);
  for(int z=0;z<2;z++){float D=z==0?d1:d2,O=(z==0?o1:o2)*on;float m=sst(kPx,-kPx,D),li=.5+.5*sst(-th,th,z==0?v*sign(st)*-1.+th*.3:v);c=mix(c,col*(.22+.65*li*li)*base,m*O);c+=hot(col,.75)*exp(-sq((D+th*.35)/(th*.40)))*li*base*O*.75;a=max(a,m*O*.92);c+=col*exp(-max(D,0.)/(P*.42))*(1.-m)*O*.22*base;}
  c+=col*q*.10*(sst(kPx*2.,0.,abs(min(d1,d2)))+.25*sst(kPx,-kPx,min(d1,d2)))*sst(1.15,.2,x);
  if(tt>0.)c+=hot(col,.7)*exp(-length(p-e)*30.)*exp(-tt*8.)*1.3;else c+=hot(col,.8)*exp(-length(vec2((u-hd)*.4,v))*40.);}
 if(!FRONT&&H>0.){float r=length(p),R=.8*eo(H*.6);c+=ln(r-R,.0018,kA)*exp(-H*6.)*.8+kA*exp(-r*r*8.)*exp(-H*5.)*.45;}return vec4(c,a);}`,
    /* engraved rings that turn in beats and lock */
    clock: `float gear(float r,float an,float R,float n,float h,float sh){float t=cos(an*n);t=mix(clamp(t*3.2,-1.,1.),1.-2.*abs(fract(an*n/TAU)*2.-1.),sh);return r-R-h*.5*t;}
vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,q=sst(E-.4,E+.4,T),bt=mix(3.2,6.5,SPD);float tk=T*bt*(1.-.0*q);if(T>E)tk=E*bt+(kT-E)*.45;float st=floor(tk)+eo(fract(tk)*mix(.9,1.6,SPD)),sg=SPN<0.?-1.:1.;
 float lock=exp(-max(H,0.)*5.)*step(0.,H),fr=kLay;vec2 g=p-vec2(0.,-.03);float sc=1.;if(FRONT){g=p-vec2(sg*.86,-.46);sc=1.05;}
 g=rot(DIR*.25)*g;g.y*=1.08;float r=length(g),an=atan(g.y,g.x),sum=0.;
 for(int j=0;j<5;j++){float f=float(j);if(f>=max(3.,min(CNT,5.)))break;if(FRONT&&f>1.5)break;float d0=T-kS*.4-f*.055;if(d0<0.)continue;float op=spr(d0,mix(17.,10.,WGT)),R=(.155+.088*f+(f>2.5?.02:0.))*op*sc;if(FRONT)R=(f<.5?.34:.25)*op;float di=mod(f,2.)<.5?1.:-1.,n=floor(8.+CNT*1.5+f*7.),th=an+sg*di*(st*TAU/(n)*(j==1?2.:1.)+f+(1.-min(op,1.))*2.);
  float rv=sst(0.,.35,d0*3.2-abs(an+3.14159*0.)/3.14159*.6),li=.38+.62*pow(.5+.5*cos(th*2.+.6),2.5),e=9.,fill=0.;int ty=(j+int(kSeed*3.))%3;if(FRONT)ty=j==0?0:2;if(j==1&&!FRONT)ty=0;
  if(ty==0){float G=gear(r,th,R,n,mix(.018,.030,WGT)*(FRONT?1.7:1.),ANG);e=min(abs(G),abs(r-R+.030));e=min(e,abs(r-R+.036)+.0008);fill=sst(kPx,-kPx,G)*sst(-.030-kPx,-.030+kPx,r-R);float sp=abs(fract(th*3./TAU)-.5)*TAU/3.*r;if(FRONT){fill*=1.;e=min(e,max(abs(sp-.012),max(r-R+.03,.05-r)));}}
  else if(ty==1){float m=floor(n*2.),x=abs(fract(th*m/TAU+.5)-.5)*TAU/m*R,lg=mod(floor(th*m/TAU+.5),4.)<.5?.022:.010;e=max(x-.0004,abs(r-R)-lg);e=max(e,0.);e=min(e,abs(r-R-.026));}
  else{float m=3.+floor(CNT*.5),x=fract(th*m/TAU),gp=max(.0,(abs(x-.5)-.36)*TAU/m*R);float b=max(abs(r-R)-.007*(1.+WGT),gp);e=abs(b);fill=sst(kPx,-kPx,b);float y=abs(fract(th*m/TAU+.5)-.5)*TAU/m*R;e=min(e,abs(length(vec2(y,r-R))-.007));}
  vec3 col=mix(kA,kB,mod(f,2.)*.75);float live=(1.-sst(E*.62+f*.04,E,T))*rv,W=.0013*(FRONT?1.8:1.);
  c+=ln(e,W,col)*li*live*(1.05+1.5*lock+.8*exp(-fract(tk)*7.));c=mix(c,c+col*.16*li,fill*live);a=max(a,fill*live*.58);c+=ln(e,.0010,col)*q*li*(FRONT?.05:.17)*(.65+.35*exp(-fract(tk)*5.));}
 if(!FRONT&&H>0.){float R=1.2*eo(H*.45),sp=pow(max(0.,cos(an*floor(6.+CNT*2.)*.5+st)),40.);c+=ln(r-R,.0018,kB)*exp(-H*5.)*.8+kA*sp*exp(-abs(r-R*.8)*9.)*exp(-H*6.)*.7+kA*exp(-r*r*8.)*exp(-H*5.)*.45;}
 return vec4(c*(FRONT?.7:1.),a);}`,
    /* pigment dropped in water: dark, slow, bright at its edge */
    ink: `vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,q=sst(E-.35,E+.5,T),fd=-9.;float w1=fbm(p*2.3+vec2(kSeed,-T*.55)),w2=fbm(p*2.3+vec2(5.2+T*.45,kSeed*2.));vec2 pw=p+(vec2(w1,w2)-.47)*mix(.62,.36,ANG);float lat=0.;
 for(int i=0;i<9;i++){float f=float(i);if(f>CNT+.5)break;float j=h1(vec2(f,kSeed)),h=H-f*mix(.075,.045,SPD);if(h<0.)continue;vec2 o;float R;
  if(FRONT){if(f>2.5)break;o=vec2((f-1.)*.86+(j-.5)*.2,-.62+.05*j);R=.20+.13*j;}
  else{float an=DIR+f*2.39996;o=vec2(cos(an),sin(an))*(f<.5?.02:.27+.22*j)*vec2(1.35,.95)+vec2(0.,-.06);R=(f<.5?.31:.10+.15*j)*mix(.85,1.2,DEN);}
  float g=eo(h*mix(.55,.85,SPD))+h*.10;fd=max(fd,R*g-length((pw-o)*(f<.5?vec2(.85,1.):vec2(1.)))*1.);fd=mix(fd,max(fd,R*g*1.06-length(pw-o)),.5);}
 float e=max(0.,H-.40-.2*WGT)/(E-kS-.36);float det=fb3(p*13.+vec2(w2*3.,-T*.6));fd-=(det-.42)*.055;fd-=e*e*.30*(.5+w1);float br=(1.-sst(E-.28,E+.02,T));
 float n1=fbm(pw*3.1+vec2(w1*2.4,w2*2.2-T*.35)),n2=fbm(pw*6.4+n1*2.7+vec2(T*.2,4.));fd+=(n2-.5)*.10;float m=sst(-.012,.035,fd),in2=clamp(fd*6.,0.,1.);
 float bi=sst(.30,.72,n1),fo=sst(.38,.70,n2);vec3 pg=mix(kA,kB,sst(.38,.62,w2+.25*(n1-.5)));vec3 body=pg*pg*.05+pg*(bi*bi*.62+.34*fo*fo*bi)*(1.-.35*in2)+hot(pg,.4)*rdg(n2,14.)*bi*.40;c=body*m*br;a=m*mix(.80,.95,in2)*br;
 c+=pg*exp(-sq((fd-.012)/.016))*br*.42;c+=kA*exp(-max(-fd,0.)*12.)*(1.-m)*br*.22*step(-1.,fd);
 if(H<0.&&!FRONT){float k=sst(0.,kS,T),d=length((p-vec2(0.,mix(.55,.0,k*k)))*vec2(1.,.72));c+=kA*exp(-sq(d/.016))*1.2+kA*exp(-d*18.)*.35;}
 if(!FRONT&&q>0.){float n=fbm(p*1.9+vec2(kT*.028,-kT*.02)+w1*.8),v=rdg(n,16.),r=length(p*vec2(.8,1.));c+=mix(kA,kB,w2)*v*q*.09*sst(.12,.42,r)*sst(1.05,.45,r);}
 return vec4(c,a);}`,
    /* stars that find each other: points, then lines, then the whole figure rings */
    stars: `vec2 st(float f){float a=DIR+f/CNT*TAU*.86+(h1(vec2(f,kSeed))-.5)*.75+SPN*.5*(1.-exp(-max(T,0.)*2.))+SPN*kT*.012;float r=.25+.21*h1(vec2(f+9.,kSeed))+(mod(f,2.)*.05);return vec2(cos(a)*1.18,sin(a)*.84)*r*(1.+.5*exp(-max(T-f*.03,0.)*7.))+vec2(0.,-.02);}
float gls(vec2 p,float s){p/=s;vec2 b=abs(p);float x=exp(-b.x*1.15)*exp(-b.y*13.)+exp(-b.y*1.15)*exp(-b.x*13.),r=length(p);return x*1.1+exp(-r*r*7.)*1.5+exp(-r*2.6)*.16;}
vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,q=sst(E-.4,E+.5,T);if(FRONT){float h=H-.22;if(h<0.||h>.9)return vec4(0.);float r=length(p*vec2(1.,1.25)),R=1.25*eo(h*.36);return vec4(ln(r-R,.0016,kB)*exp(-h*4.)*.7,0.);}
 float ring=exp(-max(H-.22,0.)*4.2)*step(.22,H),nb=fbm(p*1.7+vec2(kSeed,kT*.02)+.6*fb3(p*2.6-kT*.015)),r=length(p*vec2(.85,1.15));
 float up=sst(0.,.28,H)*mix(1.,.22,q);vec3 nc=mix(kA,kB,sst(.35,.65,nb+.35*(p.x)));c+=nc*(sst(.36,.85,nb)*.60+rdg(nb,5.)*.10)*exp(-r*r*2.6)*up*(1.+1.2*ring);a=.40*exp(-r*r*3.)*up;
 vec2 g=p*34.,k=floor(g);float s=h1(k+kSeed);if(s>.86){vec2 o=h2(k+1.)-.5;float d=length(fract(g)-.5-o*.6);c+=hot(nc,.7)*exp(-d*d*mix(160.,40.,(s-.86)*7.))*(.35+.65*pow(.5+.5*sin(kT*(1.+s*2.)+s*90.),2.))*exp(-r*1.4)*sst(0.,.35,H+.1)*mix(1.,.45,q)*.9;}
 vec2 pr=st(0.);float gp=mix(.05,.032,SPD);
 for(int i=0;i<12;i++){float f=float(i);if(f>=CNT)break;vec2 s0=st(f);float h=T-kS*.4-f*gp;float j=h1(vec2(f+2.,kSeed));if(h>0.){float pop=1.+2.6*exp(-h*9.),tw=.82+.18*sin(kT*(.9+j)+j*30.);c+=mix(hot(kA,.35),hot(kB,.35),j)*gls(p-s0,(.017+.022*j)*pop*(1.+.9*ring))*min(1.,h*22.)*mix(1.15,.60,q)*tw;}
  if(i>0){float u,L=length(s0-pr),d=seg(p,pr,s0,u),g2=clamp((T-kS*.4-(f-.6)*gp)*9.,0.,1.);if(g2>0.){float on=sst(g2+.01,g2-.02,u),hd=exp(-sq((u-g2)*L*30.))*(1.-step(1.,g2)),e=min(u,1.-u)*L;c+=ln(d,.0011+.0016*ring,mix(kA,kB,f/CNT))*on*sst(.012,.045,e)*(mix(.62,.20,q)+1.3*ring+.45*q*exp(-sq((u+f-mod(kT*.8,CNT+4.))*3.)));c+=hot(kA,.9)*hd*exp(-d*150.);}}
  if(f>2.&&mod(f,3.)<.5){vec2 s2=st(f-3.);float u,L=length(s0-s2),d=seg(p,s2,s0,u),e=min(u,1.-u)*L;c+=ln(d,.0009,kB)*sst(.10,.3,H)*sst(.012,.045,e)*(mix(.20,.07,q)+.8*ring);}
  pr=s0;}
 if(H>.0)c+=hot(kA,.5)*exp(-dot(p,p)*16.)*exp(-max(H-.0,0.)*7.)*.8;return vec4(c,a);}`,
    /* weight: the ground answers. Slabs break up round them, light in the cracks, and sink back */
    quake: `vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,bot=max(-kO.y/clamp(uAsp,.62,1.),-.60),gy=max(bot+.24,-.34),q=sst(E-.35,E+.5,T),nb=RHY>.45?min(CNT,3.):1.,sh=0.,R=0.,hl=H;
 for(int i=0;i<3;i++){float f=float(i);if(f>=nb)break;float h=H-f*mix(.24,.15,SPD);if(h>0.){hl=h;R=max(R,(1.5+.5*WGT)*eo(h/1.5)*(1.-.2*(nb-1.-f)));sh+=exp(-h*7.);}}
 if(!FRONT&&p.y<gy+.10){float z=.20/max(gy+.105-p.y,.008);vec2 w=vec2(p.x*z*1.15,z-1.25)*vec2(1.,.62);float r=length(w),fl=sst(gy+.10,gy+.03,p.y),lod=clamp(z*.35,0.,1.);
  vec2 id;vec3 v=vor(w*mix(2.2,3.4,ANG)+kSeed,id);float e=v.x*z*.0+v.x,cr=exp(-e*mix(42.,26.,exp(-hl*4.)))*sst(R*1.1,R*.9-.1,r+h1(id)*.35)*exp(-r*.75);
  float heat=H<0.?0.:exp(-hl*mix(2.6,1.7,WGT));c+=(mix(kA,mix(kA,kB,.8),heat)*cr*(.20+2.3*heat)+kA*exp(-e*7.)*cr*.5*heat)*fl;a=max(a,fl*.55*sst(R+.1,R-.4,r)*(1.-q)*step(0.,H));
  for(int i=0;i<3;i++){float f=float(i);if(f>=nb)break;float h=H-f*mix(.24,.15,SPD);if(h<0.)continue;float R2=(2.3+WGT)*eo(h/1.4),d=(r-R2);c+=(hot(kA,.12)*exp(-sq(d*(13.-4.*WGT)))*.9+kA*exp(-max(-d,0.)*7.)*step(d,0.)*.22)*exp(-h*4.8)*fl*1.1*(1.-.6*lod);}
  c+=kA*q*exp(-e*30.)*exp(-r*1.3)*fl*(.17+.07*sin(kT*.7+h1(id)*TAU));}
 float n=FRONT?4.:5.+CNT*1.0;for(int i=0;i<10;i++){float f=float(i);if(f>=n)break;float j=h1(vec2(f,kSeed+kLay*5.)),j2=h1(vec2(f+6.,kSeed)),m=n<1.5?0.:(f/(n-1.)-.5)*2.;float x0=m*(FRONT?1.02:.88)+(j-.5)*.10,ds=abs(x0);
  if(FRONT)x0+=sign(m)*.14;float h=H-ds*mix(.16,.09,SPD)-mod(f,nb)*mix(.24,.15,SPD)*step(1.5,nb);if(h<0.)continue;
  float dn=sst(.40+.15*j,E-kS+.02,h),up=spr(h*1.,mix(24.,13.,WGT))*(1.-dn),Hh=(FRONT?.22:.18+.30*(1.-ds*.35)*mix(.6,1.1,WGT))*(.55+.75*j2)*up,wd=(.055+.075*j)*(1.+.4*WGT)*(FRONT?1.5:1.),y0=(FRONT?bot-.05:gy-.05-.03*j),lean=m*.42+(j-.5)*.3;
  float ly=p.y-y0;if(ly<-.10||ly>Hh+.02)continue;float lx=p.x-x0-lean*ly,s=clamp(ly/max(Hh,.01),0.,1.),wj=wd*(1.-pow(s,mix(1.9,1.1,ANG)))*(1.+.10*(ns(vec2(ly*36.,f))-.5)),ap=(j-.5)*wd*.8*(1.-s*.3),ed=wj-abs(lx);if(ed<-.02)continue;float in_=sst(0.,.0025,ed)*sst(-.07,.0,ly);
  float rl=lx-ap*(1.-s)-.006*(ns(vec2(ly*50.,f+3.))-.5),fc=rl>0.?1.:0.,face=(m>0.?1.-fc:fc);float gr=fb3(vec2(lx*22.,ly*15.)+f*7.);vec3 rock=vec3(.030,.040,.062)*(1.1+1.7*face)*(.55+.9*gr)+kA*.13*face*gr;
  float hh=exp(-h*2.),cy=rdg(ns(vec2(lx*26.+gr*2.,ly*13.+f)),12.)*exp(-s*2.8);rock+=kA*cy*(.30+2.1*hh)+mix(kA,kB,.6)*exp(-s*3.6)*(.12+.85*hh);rock+=mix(kA,kB,.5)*(exp(-sq(ed/.0032))*(.30+.55*face)+exp(-sq(rl/.0022))*.34)*(.45+.9*hh);
  float al=in_*(1.-sst(.6,1.,dn));c=mix(c,rock,al);a=max(a,al*.985);c+=kA*exp(-max(-ed,0.)*60.)*(1.-in_)*.10*hh;}
 if(H>0.){float ly=p.y-(FRONT?bot:gy),ds=fbm(vec2(p.x*3.2-sign(p.x)*H*.9,ly*3.8-H*.75)+kSeed),k=sst(.38,.80,ds+.18*exp(-hl*3.))*exp(-max(ly,0.)*mix(7.,3.6,DEN))*sst(-.12,.02,ly+.06)*sst(.0,.12,H)*(1.-sst(E*.5,E,T));k*=FRONT?.75:1.;c=mix(c,c*.45+mix(vec3(.10,.11,.13),kB,.30)*(.25+.5*ds),k*.62);a=max(a,k*.52);}
 if(!FRONT&&sh>.01)c+=kA*exp(-sq((p.y-gy)*3.6))*exp(-p.x*p.x*1.4)*min(sh,1.3)*.55;if(H<0.&&!FRONT)c+=kA*exp(-sq((p.y-gy+.04)*24.))*exp(-p.x*p.x*9.)*sst(0.,kS,T)*.55;
 float lo=sst(bot-.20,bot+.03,p.y);return vec4(c*lo,a*lo);}`,
    /* things that grow: stems curl in from the edges and put out leaves or thorns as they pass */
    roots: `vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,q=sst(E-.35,E+.6,T);p-=vec2(0.,-.05);float r=length(p*vec2(.82,1.)),an=atan(p.y,p.x*.82);
 for(int i=0;i<9;i++){float f=float(i);if(f>=CNT)break;bool fr=mod(f,3.)>1.5;if(fr!=FRONT)continue;float j=h1(vec2(f,kSeed)),sg=(SPN>.35?1.:SPN<-.35?-1.:mod(f,2.)<.5?1.:-1.),a0=DIR+3.14159+(f-(CNT-1.)*.5)*min(TAU/CNT,.95)+(j-.5)*.4,h=H-f*.028+kS*.7;if(h<0.)continue;
  float R0=(FRONT?.47:.27)+.13*j,k=mix(.85,1.5,j),mx=mix(1.5,2.7,j)*mix(.8,1.1,DEN),s=mod((an-a0)*sg,TAU),g=mx*eo(h/mix(1.1,1.9,WGT)),wv=mix(.012,.030,1.-ANG);
  float rs=R0+.72*exp(-s*k),dr=-.72*k*exp(-s*k),l=.72*(1.-exp(-s*k))+R0*s;if(s>mx+.25)continue;float v=(r-rs-wv*sin(l*15.+f*2.))/sqrt(1.+sq(dr/max(rs,.05)));
  float th=mix(.017,.036,WGT)*(FRONT?1.4:1.)*(1.-.86*s/max(g,.01))*sst(g,g-.12,s)*(1.+.22*(ns(vec2(l*30.,f))-.5));float gl=.72*(1.-exp(-g*k))+R0*g,ret=sst(E*.62-kS,E-kS+.05,H-j*.1),live=(1.-ret);
  vec3 col=mix(kA,kB,j*.35);float m=sst(.0025,-.001,abs(v)-th)*step(.0008,th),li=.5+.5*clamp(v/max(th,.001),-1.,1.);vec3 bark=col*col*(.07+.38*li*li)+col*pow(ns(vec2(l*9.,v*170.)),3.)*.35;
  float tip=exp(-abs(l-gl)*7.)*exp(-max(h-.35,0.)*4.);
  float P=mix(.125,.090,DEN)*(FRONT?1.4:1.),lc=(floor(l/P)+.5)*P,id=floor(l/P),sd=mod(id,2.)<.5?1.:-1.,j3=h1(vec2(id,f+kSeed)),gw=sst(0.,.22,gl-lc-.02)*sst(1.,.86,lc/max(.01,.72*(1.-exp(-mx*k))+R0*mx))*sst(0.,.10,lc);vec2 b=vec2(l-lc+P*.32,v*sd-th*.6);float lm=0.,le=9.;
  if(ANG>.7){float Lt=P*.55*(.6+.6*j3)*gw,y=b.y/max(Lt,1e-3),x=b.x-y*Lt*.45;le=(1.-y)*P*.13-abs(x);lm=y>-.3&&y<1.?sst(0.,.002,le):0.;if(y<0.||y>1.)le=9.;}
  else{vec2 e=rot(.72)*b;float Lt=P*mix(1.05,1.45,j3)*gw,x=e.x/max(Lt,1e-3);le=Lt*.27*pow(max(0.,sin(3.14159*pow(clamp(x,0.,1.),.72))),1.15)-abs(e.y);lm=x>0.&&x<1.?sst(0.,.002,le):0.;if(x<=0.||x>=1.)le=9.;li=mix(li,e.y>0.?.95:.45,lm);}
  if(gw<.03)lm=0.;vec3 lf=mix(kB,kA,ANG>.7?.3:j3)*(.14+.52*li*li)+hot(kA,.55)*exp(-sq(le/.0022))*.42;
  c=mix(c,lf,lm*live);a=max(a,lm*.93*live);c=mix(c,bark,m*live);a=max(a,m*.96*live);c+=hot(col,.4)*exp(-sq((v-th*.75)/.0016))*step(.001,th)*live*.75;c+=hot(kA,.5)*(exp(-length(vec2((l-gl)*.6,v))*60.)*1.1)*step(h,1.)*exp(-max(h-.3,0.)*6.);
  float fl=exp(-sq((l-mod(H*2.6-j*.3,3.))*5.))*exp(-H*1.4)*step(0.,H);c+=hot(kB,.35)*exp(-abs(v)*90.)*fl*live*1.1*step(s,g);c+=col*exp(-abs(v)*30.)*tip*.22;
  if(!FRONT&&q>0.){float pl=exp(-sq((l-mod(kT*.22+j*2.,3.2))*5.));c+=ln(v,.0012,col)*q*(.10+.42*pl)*sst(mx,mx-.4,s)*step(s,mx);c+=mix(kB,kA,j3)*q*lm*(.055+.10*pl);}}
 if(!FRONT&&H>0.)c+=kA*exp(-r*r*7.)*exp(-H*4.5)*.42;return vec4(c,a);}`,
    /* heavy cloth of mist and light that closes over them and parts */
    veil: `vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,q=sst(E-.45,E+.6,T);vec2 g=rot(DIR-1.5708)*p;float t=kT*(.35+.5*SPD),y=g.y;
 for(int z=0;z<2;z++){float Z=float(z),s=g.x+.05*sin(y*2.6+t+Z)*(.4+SPD)-.02;float sd=s<0.?-1.:1.,x=abs(s);
  float cl=FRONT?.70:.92,o=H<0.?mix(1.15,.10+.16*Z,eo(T/max(kS,.05)*.36)):mix(.10+.16*Z,(FRONT?1.25:.78)+.28*Z,1.-exp(-max(H-Z*.05,0.)*mix(5.4,3.0,WGT)));float tr=(fb3(vec2(y*mix(1.1,3.6,ANG)+sd*3.,t*.7+Z*4.))-.5)*mix(.24,.40,ANG);float d=x-o-tr*.45-sd*SPN*.10*y;if(d<-.05)continue;
  float w=fb3(vec2(x*1.5+sd*7.,y*.62-t*.6+Z*3.)),ph=(CNT+1.)*7.5*pow(max(x-o,0.)*.75+max(d,0.)*.25+.02,.62)+w*3.6+5.5*fb3(vec2(x*1.3+sd*9.,Z*3.+kSeed))+sd*kSeed+Z*2.-t*.8,fo=.5+.5*sin(ph),sh=fo*fo,rm=pow(fo,5.),strk=ns(vec2(ph*2.3,y*1.6-t)),in_=sst(-.004,.012,d);
  float vg=(sst(-.75,.35,y)*.75+.25)*(.22+1.05*sq(ns(vec2(x*3.1+sd*4.,y*.7+Z*5.)))),out_=1.-sst(E*.50,E-.02,T)*(1.),k=in_*out_;vec3 col=mix(kA,kB,clamp(w*1.3-.15+Z*.25,0.,1.));
  vec3 bd=col*col*.10+col*sh*(.22+.26*strk)*vg+col*rm*(.10+.30*strk)*vg;float fr=exp(-max(d,0.)*4.);bd+=col*fr*.16;
  c=mix(c,bd,k*.92);a=max(a,k*mix(.90,.62,sh)*(FRONT?.82:.92));c+=ln(d,.0015,mix(col,kB,.5))*out_*(.30+.45*exp(-abs(H)*5.));c+=col*exp(-max(-d,0.)*22.)*(1.-in_)*out_*.20;
  if(!FRONT&&Z<.5&&q>0.){float xx=max(x-.34,0.),p2=(CNT+1.)*5.*pow(xx+.02,.6)+w*4.+sd*2.-kT*.10,f2=pow(.5+.5*sin(p2),5.);c+=col*f2*q*.12*vg*sst(.34,.62,x)*(.7+.3*sin(kT*.3+x*3.));}}
 if(!FRONT&&H>0.){float r=length(p);c+=mix(kA,kB,.5)*exp(-r*r*6.)*exp(-H*4.5)*.50;c+=kA*exp(-sq(g.x*7.))*exp(-H*7.)*.45;}
 return vec4(c,a);}`,
    /* one white beam comes in and leaves as many: light through cut stone */
    prism: `float pol(vec2 p,float n,float R){float a=atan(p.y,p.x),s=TAU/n;return cos(floor(.5+a/s)*s-a)*length(p)-R;}
vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,q=sst(E-.4,E+.6,T);vec2 o=vec2(0.,-.04),g=rot(DIR)*(p-o);float r=length(g),an=atan(g.y,g.x),live=1.-sst(E*.6,E,T),sp=mix(.34,.72,DEN)*(CNT<3.5?.75:1.)*(1.-.45*WGT*step(CNT,3.5));
 float hd=-2.+2.*eo(T/max(kS,.05)*.40);if(!FRONT){float in_=sst(hd,hd-.05,g.x)*step(g.x,.0)*(H<0.?1.:exp(-H*3.2)),w=mix(.0024,.0085,WGT);c+=(ln(g.y,w,kA)*1.25+kA*exp(-abs(g.y)*22.)*.28)*in_*sst(0.,.05,T);}
 if(H>0.){float L=2.2*eo(H*.7);for(int i=0;i<9;i++){float f=float(i);if(f>=CNT)break;float j=h1(vec2(f,kSeed)),m=CNT<1.5?0.:f/(CNT-1.)*2.-1.;if((FRONT)!=(mod(f+floor(CNT*.5),4.)==2.))continue;float th=m*sp+(j-.5)*.05+SPN*.4*exp(-H*3.)+(ANG<.4?.015*sin(kT*.6+f):0.),da=an-th;da-=TAU*floor(da/TAU+.5);if(abs(da)>1.2)continue;
   float d=r*sin(da),W=mix(.0025,.006,WGT)+r*mix(.030,.012,ANG)*(1.+1.2*WGT)*(.6+.8*j)*(1.+.6*exp(-H*7.)),x=d/W;vec3 col=mix(kA,kB,(m+1.)*.5);
   float sb=ANG>.6?sst(1.08,.92,abs(x)):exp(-x*x*1.3),du=.62+.38*ns(vec2(x*2.2+f*5.,r*3.-kT*.8))+.25*pow(ns(vec2(x*6.+f,r*8.-kT*.5)),4.);float ey=exp(-r*mix(1.35,.8,WGT))*sst(L,L-.25,r)*step(0.,cos(da));
   float e=ey*(exp(-H*mix(3.6,2.4,WGT))*1.35+.42*live*exp(-H*1.1));c+=col*sb*du*e*.95+hot(col,.8)*exp(-x*x*9.)*e*.55+(ANG>.6?hot(col,.5)*exp(-sq((abs(x)-1.)*7.))*e*.45:vec3(0.));
   c+=col*sb*du*exp(-r*1.5)*q*(FRONT?.03:.085)*(.75+.25*sin(kT*.35+f*1.3));}}
 if(!FRONT){float n=ANG>.55?(CNT<5.?4.:6.):3.+step(5.5,CNT)*2.;for(int k=0;k<3;k++){float f=float(k),h=H-f*.05+.05;if(h<0.)continue;float op=spr(h,mix(16.,9.,WGT)),R=(.115+.095*f)*op,ro=(mod(f,2.)<.5?1.:-1.)*(f*.52+SPN*.5+.9*exp(-h*4.)+kT*.03);vec2 z=rot(ro)*g;float d=pol(z,n,R),m=sst(.002,-.002,d);vec3 col=mix(kA,kB,f*.5);
   float fc=.5+.5*cos(floor(.5+atan(z.y,z.x)/(TAU/n))*2.4+f*2.+kT*.12),lv=live*(1.-.2*f);c+=col*m*(.05+.22*fc*fc)*lv+col*m*exp(d*30.)*.32*lv;a=max(a,m*.20*lv);c+=ln(d,.0016,col)*(.55+1.3*exp(-max(H,0.)*5.))*lv;c+=ln(d,.0010,col)*q*.13+col*m*fc*q*.022;}
  c+=hot(kA,.75)*exp(-r*r*70.)*(H<0.?sst(-.10,0.,H)*.9:exp(-H*6.)*2.)+kA*exp(-r*r*6.)*(H<0.?0.:exp(-H*4.2))*.5;}
 else if(H>0.)for(int k=0;k<4;k++){float f=float(k);vec2 z=g-vec2(-.30-.27*f+.10*H,0.);float R=.018+.030*h1(vec2(f,kSeed)),d=pol(z,6.,R);vec3 col=mix(kB,kA,f*.33);c+=col*(sst(.002,-.002,d)*.13+exp(-sq(d/.0022))*.20)*exp(-H*3.4)*sst(0.,.08,H);}
 return vec4(c,a);}`,
    /* many small things with one mind. The bodies are the instanced points below; this is the pull they leave in the air */
    swarm: `vec4 sig(vec2 p,vec2 uv){if(FRONT)return vec4(0.);vec3 c=vec3(0.);float q=sst(E-.4,E+.5,T),r=length(p*vec2(.9,1.)),an=atan(p.y,p.x),sg=SPN<0.?-1.:1.;float lr=log(r+.04),u=an*sg/TAU+lr*.42+T*.22+kT*.012;
 float n=fb3(vec2(fract(u)*6.,lr*3.+T*.7)),n2=fb3(vec2(abs(fract(u*2.)-.5)*7.,lr*4.2+T*1.1+4.)),arm=pow(.5+.5*cos((u*CNT)*TAU*.5*2.+n2*2.2),4.);float in_=sst(0.,kS+.06,T)*exp(-max(H-.05,0.)*2.9);
 float ring=exp(-sq((r-.30)*mix(7.,5.,DEN)));c+=mix(kA,kB,n)*arm*(.25+.75*n2)*exp(-r*1.5)*sst(.05,.26,r)*in_*.80;c+=kA*rdg(n2,9.)*exp(-r*2.)*in_*.4;
 float a=exp(-r*r*7.)*.55*sst(0.,kS,T)*(1.-sst(.1,E-kS,H));if(H>0.){float R=1.3*eo(H*.40);c+=ln(r-R,.0020,kA)*exp(-H*4.5)*.75+hot(kB,.3)*exp(-r*r*20.)*exp(-H*6.5)*.95+kA*exp(-r*r*4.)*exp(-H*4.)*.35;}
 c+=mix(kA,kB,n)*q*arm*ring*.075;return vec4(c,a);}`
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
  const PV = `#define TAU 6.2831853
uniform vec2 kO;uniform float kT,kS,kE,kSeed,kMode;uniform vec4 kP,kQ,kU,kV,kW;uniform vec2 kX;
float hn(float n){n=fract(n*.1031);n*=n+33.33;n*=n+n;return fract(n);}
mat2 R2(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec2 fly(float i,float t,out float lf){float a=hn(i+1.3),b=hn(i*1.7+4.1),c=hn(i*2.3+7.7),sp=kU.y*(.25+1.05*b*b)*(.7+.5*kP.z),k=kV.x,e=(1.-exp(-k*t))/k,bot=max(-kO.y/clamp(uAsp,.62,1.),-.60);vec2 o,v;float w=kU.x;lf=1.;
 if(w<.5){float an=a*TAU;o=vec2(0.,-.05)+vec2(cos(an),sin(an))*.05;v=vec2(cos(an),sin(an))*sp;v=mix(v,vec2(cos(kP.x),sin(kP.x))*sp*(1.+(a-.5)*.4)+v*.45,1.-kU.z);}
 else if(w<1.5){float x=(a-.5)*2.;x=x*abs(x);o=vec2(x*1.1,bot+.10+.06*c);v=vec2(x*.8+(c-.5)*.5+cos(kP.x)*.4,1.)*sp*vec2(kU.z*1.3,.95)*(1.15-.45*abs(x));}
 else if(w<2.5){float an=a*TAU;o=vec2(cos(an)*1.1,sin(an)*.8)*(.16+.20*c);v=vec2(cos(an),sin(an))*sp;v=R2(kQ.z*1.3)*v;}
 else{vec2 d=vec2(cos(kP.x),sin(kP.x));o=d*(a-.5)*1.3+vec2(-d.y,d.x)*(c-.5)*.24+vec2(0.,-.05);v=d*sp*(.55+.6*b)+vec2(-d.y,d.x)*(hn(i+9.)-.5)*sp*kU.z*1.5;}
 vec2 p=o+v*e+vec2(0.,kU.w)*t*t*.5;p=R2(kQ.z*.5*(1.-exp(-t*1.5)))*p;p+=.012*vec2(sin(t*5.+a*30.),cos(t*4.+c*30.))*t;return p;}
/* a flock: everything comes in along spirals, closes round the middle at the strike, bursts, and thins out into a loose ring */
vec2 flock(float i,float T,out float lf){float a=hn(i+1.3),b=hn(i*1.7+4.1),c=hn(i*2.3+7.7),sg=kQ.z<0.?-1.:1.,g=floor(a*kP.y),H=T-kS-.05-.06*c;float th=kP.x+g/kP.y*TAU+(b-.5)*.9,in_=clamp(T/(kS+.05),0.,1.),r;
 float r0=1.45+.5*c,r1=.20+.13*b;r=mix(r0,r1,1.-pow(1.-in_,2.4));if(H>0.)r=r1+(.95+.6*kP.z)*(.15+b*b)*(1.-exp(-H*4.6))-.05*H;float w=sg*(2.6*in_*in_*(1.+.6*c)+max(H,0.)*(1.3+1.4*c)*exp(-H*.8));th+=w+.18*sin(T*7.+b*40.);
 vec2 p=vec2(cos(th)*1.18,sin(th)*.86)*r+vec2(0.,-.05);p+=.028*vec2(sin(T*9.+i),cos(T*8.+i*1.7))*(.4+kP.w);lf=sst(0.,.08,T-.05*c)*(1.-sst(.30+.55*b,.62+.55*b,H/(kE-kS)));return p;}
void pt(int n,vec4 r0,vec4 r1,out vec2 pos,out vec2 size,out float rt,out vec4 col){pos=vec2(9.);size=vec2(0.);rt=0.;col=vec4(0.);float i=float(n)+kSeed*37.,z=hn(i*3.1+2.),fr=step(.60,z); float k=clamp(uAsp,.62,1.),al=0.,sz=0.,sh,st=1.;vec2 p,d=vec2(0.,1.);float c=hn(i*5.3+1.);float vK=c,vF=0.;
 if(kMode<.5){sh=kV.y;float t=kT-kS-.10*hn(i*7.7)*(kU.x>.5?1.6:1.),lf;
  if(kU.x>3.5){if(kT>kE+.1)return;p=flock(i,kT,lf);vec2 p2=flock(i,kT-.014,lf);d=p-p2;al=lf;sz=.0105*(.55+.9*c);st=1.+min(3.4,length(d)*62.);}
  else{if(t<=0.)return;p=fly(i,t,lf);vec2 p2=fly(i,max(0.,t-.012),lf);d=p-p2;float L=kV.w*(.45+.75*hn(i*9.1));if(t>L)return;al=sst(0.,.03,t)*(1.-sst(L*.45,L,t));sz=.0105*(.45+1.1*c*c);if(sh>.5&&sh<1.5)st=1.+min(14.,length(d)*420.);}
  sz*=kV.z*(1.+.35*kQ.y);}
 else{sh=kW.x;float L=7.+6.*c,ph=kT/L+hn(i*4.7)*9.,cy=floor(ph),t=(ph-cy);float a=hn(i+cy*17.3),b=hn(i*1.9+cy*5.1);vec2 fl=vec2(kW.z*cos(kP.x)+kQ.z*.008,kW.y);p=vec2((a-.5)*2.1,(b-.5)*1.1)+fl*L*(t-.5)*1.+kW.w*.018*vec2(sin(kT*.5+i),cos(kT*.41+i*2.));d=vec2(-.3+.6*c,1.);if(sh>.5&&sh<1.5){d=vec2(cos(kP.x),sin(kP.x));st=9.;}
  if(sh>8.5){float th=i*2.4+kT*.22*(kQ.z<0.?-1.:1.)*(.6+c),r=.30+.26*b;vec2 e=vec2(cos(th)*1.2,sin(th)*.8);p=e*r+.02*vec2(sin(kT+i),cos(kT*1.2+i));d=vec2(-sin(th)*1.2,cos(th)*.8)*(kQ.z<0.?-1.:1.);st=1.7;}
  al=sst(0.,.22,t)*(1.-sst(.72,1.,t))*sst(kE-.5,kE+.8,kT)*(.35+.4*hn(i*8.1));sz=.0072*(.45+c*c)*kX.x;}
 float nr=fr*sst(.60,1.,z);float big=sst(.90,1.,z)*fr;sz*=mix(.75,1.25,nr)*(1.+1.6*big);al*=mix(1.,.40,big);vF=big;
 vec2 bp=p-vec2(0.,-.05);bp.y*=bp.y<0.?.62:1.;al*=mix(sst(.10,.30,length(bp)),mix(.25,1.,sst(.07,.20,length(p))),fr);
 bool tum=sh>1.5&&sh<5.5;float spn=(kMode<.5?6.*exp(-max(kT-kS,0.)*1.2)+1.:.6)*(c-.5)*2.;rt=st>1.01||sh>8.5?atan(d.y,d.x):sh>7.5?0.:c*TAU+kT*spn;vec2 l=vec2(st,1.);float bk=0.;if(tum){float fl=cos((kMode<.5?kT*5.:kT*.9)*(1.+c)+c*20.);l.y*=.30+.70*abs(fl);vK=fract(c+.12*fl);bk=fl>0.?0.:10.;}
 size=l*sz*k*(sh<.5?1.9:sh>7.5&&sh<8.5?3.4:sh>1.5&&sh<2.5?2.:sh>3.5&&sh<4.5?2.:sh>5.5&&sh<6.5?.75:1.55);pos=uFace+p*k;float w=hn(i*6.1);col=vec4(w*w*.85,sh+.49*clamp(vF,0.,1.)+bk,vK,al);}`;
  /* col carries what it is, how blurred, and which side it shows: a colour, a kind and a number packed into four */
  const PF = `uniform vec3 kA,kB;
vec4 dot4(vec2 q,vec4 col){vec2 p=q;float back=step(9.9,col.g),g=col.g-back*10.,vS=floor(g+.001),bl=clamp((g-vS)*2.04,0.,1.),vK=col.b,vA=col.a;vec3 vC=mix(kA,kB,col.r);float r=length(p),s=mix(.16,.7,bl),a=0.,m=0.;vec3 h=mix(vC,vec3(1.,.99,.95),.7),c=vec3(0.);
 if(vS<.5||vS>5.5&&vS<6.5){float k=exp(-r*r*mix(9.,2.6,bl));c=mix(vC,h,sst(.5,1.,k)*(1.-bl))*k+vC*exp(-r*r*2.4)*.30*(1.-bl);c*=sst(1.,.7,r);a=k*.20;}
 else if(vS<1.5){float w=(1.-abs(p.y)),hd=p.x*.5+.5;float k=exp(-p.y*p.y*mix(16.,5.,bl))*hd*hd*sst(1.,.86,p.x);c=mix(vC,h,hd*hd)*k*1.35;}
 else if(vS<2.5){float x=p.x*.5+.5,w=.62*pow(max(0.,sin(3.14159*pow(x,.70))),.8)*(1.-.18*sst(.8,1.,x)),e=w-abs(p.y);m=sst(0.,s,e);float cr=exp(-abs(p.y)*22.);c=vC*(.22+.55*x+.18*step(0.,p.y))*mix(1.,.5,back)+h*cr*.16+h*exp(-e*e*260.)*.25*(1.-bl);a=m*.85;c*=m;}
 else if(vS<3.5){vec2 q=p;float k=vK*2.;float d=max(max(-q.y-.62,q.y*.62+q.x*(.75+.3*k)-.52),q.y*.72-q.x*(.62+.5*fract(k*3.))-.50);m=sst(0.,-s*.5,d);float f=q.x*.7+q.y*.4>(vK-.5)*.5?1.:0.;c=(vC*mix(.18,.62,f)*mix(1.,.55,back)+h*sst(-.14,-.02,d)*.55*(1.-bl)+h*step(.90,vK)*f*.5)*m;a=m*.88;}
 else if(vS<4.5){float x=p.x*.5+.5,w=.40*pow(max(0.,sin(3.14159*pow(x,.82))),1.25),y=p.y-.22*sin(x*3.1)+.10,e=w-abs(y);m=sst(0.,s*.7,e);c=(vC*(.20+.42*step(0.,y)+.25*x)*mix(1.,.55,back)+h*exp(-abs(y)*26.)*.26)*m;a=m*.88;}
 else if(vS<5.5){float an=atan(p.y,p.x),w=.52+.20*sin(an*3.+vK*30.)+.13*sin(an*7.+vK*70.),e=w-r;m=sst(0.,s,e);c=(vC*.20*mix(1.4,.7,back)+vC*exp(-abs(e)*9.)*.55)*m;a=m*.62;}
 else if(vS<7.5){float e=abs(r-.72);c=vC*exp(-e*e*mix(170.,20.,bl))*.75+h*exp(-dot(p-vec2(-.28,.34),p-vec2(-.28,.34))*46.)*.9+vC*sst(.76,.1,r)*.10;a=sst(.80,.70,r)*.16;}
 else if(vS<8.5){vec2 b=abs(p);float k=exp(-b.x*4.2)*exp(-b.y*34.)+exp(-b.y*4.2)*exp(-b.x*34.);c=(h*k+h*exp(-r*r*70.)+vC*exp(-r*6.)*.35)*sst(1.,.75,r);if(bl>.3)c=vC*exp(-r*r*3.)*.5;}
 else{float x=p.x,w=.40*(1.-x)*.5,y=abs(p.y),wing=sst(.26,.04,abs(x+y*1.15-.30))*sst(.95,.25,y),bd=sst(.17,.0,y)*sst(-.8,.55,x)*sst(.92,.70,x);m=clamp(wing*.8+bd,0.,1.);c=(mix(vC*.55,h,sst(.2,.8,x))*m)*1.05+vC*exp(-r*r*4.)*.14;a=m*.45;}
 c=min(c,vec3(1.));return vec4(c*c*vA*(1.8+2.*max(c.r,max(c.g,c.b))),a*vA);}`;

  /* ----- running them. WORLD keeps the programs and makes them ready before they are needed ----- */
  const TAU = Math.PI * 2, R = document.documentElement, rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), full = () => FLOW.lv() === 2, lit = () => typeof WORLD !== "undefined" && WORLD.on;
  const seedOf = id => { let n = 7; for (const c of id || "x") n = (n * 31 + c.charCodeAt(0)) % 9973; return n / 997; };
  /* seconds. The heavier they are, the longer it gathers and the longer it takes */
  const timing = w => ({ strike: .13 + .17 * w, end: 1.1 + .3 * w });
  let film = null; /* film strips hold the clock at one moment */
  const uni = (s, id, o, T, tm) => { const [dir, n, spd, ang, den, wt, spin, rhy] = s.p, asp = o.kit.asp; return { kO: [o.face[0] / asp + .5, o.face[1] + .5], kT: T, kS: tm.strike, kE: tm.end, kSeed: seedOf(id), kP: [dir * TAU / 360, n, spd, ang], kQ: [den, wt, spin, rhy], kA: rgb(s.a), kB: rgb(s.b) }; };
  function draw(o, sig){ if (o.layer !== "front") return; const s = of(o.id); if (!s) return; const den = s.p[4], tm = timing(s.weight), T = film != null ? film : o.sec, calm = Math.max(0, Math.min(1, (T - tm.end) / .9)), [fx0, fy0] = o.face, k0 = Math.max(.62, Math.min(1, o.kit.asp)), few = o.kit.tier < 1 ? 1.6 : 1, U = uni(s, o.id, o, T, tm), c = PTS[sig], q = c.burst, i = c.idle;
    /* the kit is asked for both kinds of points even when only one shows, so the programs are there before the first press; a kind that isn't due draws a single point nobody sees */
    o.kit.pass("soul-" + sig, LIB + SIG[sig] + MAIN, { ...U, kPx: 1 / Math.max(320, o.gl.drawingBufferHeight), kFr: 1 - calm }, { blend: "over", box: calm < 1 ? null : [fx0 - .86 * k0, fy0 - .62 * k0, fx0 + .86 * k0, .5] }); /* the trace: only what plays behind them, and only round them */
    const w = DRIFT[s.air], k = w == null || sig === "swarm" ? i[0] : w, fall = /snow|petals|leaves|feathers|ash/.test(s.air), P = { ...U, kU: q.slice(0, 4), kV: q.slice(4, 8), kW: [k, k !== i[0] && fall ? -.045 : i[1], i[2], i[3]], kX: [i[4] * (k === SH.leaf || k === SH.petal ? 1.15 : 1), 0] };
    if (T < tm.end + .5) o.kit.points("soul-bits", { n: Math.round(q[8] * (.55 + .75 * den) * few), vert: PV, frag: PF }, { ...P, kMode: 0 }, { blend: "over" });
    if (T > tm.end - .5) o.kit.points("soul-bits", { n: Math.round(i[5] * (.7 + .6 * den) * few), vert: PV, frag: PF }, { ...P, kMode: 1 }, { blend: "over" }); }
  /* a small answer in the champion's own matter, for a press inside their page: a ring that suits them and a handful of what they leave in the air */
  const SPARK = `uniform vec3 kA,kB;uniform vec4 kP,kQ;uniform float kT,kPow;
vec4 fx(vec2 p,vec2 uv){p-=uFace;float r=length(p),a=atan(p.y,p.x),k=1.-exp2(-9.*kT),R=(.02+.075*kPow)*k,f=max(3.,floor(kP.y))*.5,j=mix(1.+.10*sin(a*f*2.+kT*3.),1./max(.35,cos(mod(a+kQ.z*kT*2.+kP.x,6.2831853/max(3.,floor(kP.y)))-3.1415927/max(3.,floor(kP.y)))),kP.w*.6),d=abs(r*j-R*(1.+.0*j)),w=mix(.0012,.0034,kQ.y);
 float on=1.-sst(.12,.42,kT);vec3 c=mix(kA,vec3(1.),.5)*exp(-sq(d/w))*on+kA*exp(-d*70.)*.35*on+kA*exp(-r*r*mix(900.,420.,kPow))*exp(-kT*13.)*1.2;return vec4(c*c*2.,0.);}`;
  function flick(o){ if (o.layer !== "front") return; const s = of(o.id); if (!s) return; const pw = o.params.power || 1, T = film != null ? film : o.sec, U = uni(s, o.id, o, T, { strike: 0, end: .6 }), q = PTS[s.sig].burst, [x, y] = o.face, r = .16 * pw + .03;
    o.kit.pass("soul-spark", SPARK, { ...U, kPow: pw }, { blend: "over", box: [x - r, y - r, x + r, y + r] });
    o.kit.points("soul-bits", { n: Math.round(16 * pw + 6), vert: PV, frag: PF }, { ...U, kSeed: U.kSeed + (o.params.turn || 0), kU: [0, .55 * pw, 1, q[3] * .5], kV: [5, q[0] > 3 ? SH.dart : q[5], q[6] * .62, .5], kW: [0, 0, 0, 0], kX: [1, 0], kMode: 0 }, { blend: "over" }); }
  let turn = 0;
  function spark(x, y, power = 1){ const s = worn && of(worn); if (!s || !full() || !isFinite(x) || !isFinite(y)) return; const pw = Math.max(.3, Math.min(1.6, power)); if (!lit()) { FX.burst(x, y, 40 * pw, s.a, .5 * pw); return; } turn = (turn + 1) % 97; WORLD.play("soul-spark", { id: s.id, at: { x, y }, face: { x, y }, ms: 620, params: { power: pw, turn } }); }

  /* ----- who is who ----- */
  let DB = {}, worn = null; const memo = new Map();
  /* the world's own weather is one of its fourteen kinds; what an identity calls it decides what drifts close by (DRIFT) */
  const SKY = { ash: "dust", sleet: "snow", smoke: "mist", feathers: "motes", glints: "stars", shards: "dust" };
  /* how a name arrives, by family: cut in, driven in straight, pressed like metal, opened, come out of smoke, or lit */
  const NAMES = { cuts: "cut", volley: "drive", shatter: "press", blaze: "smoke", tide: "open", bloom: "open", gale: "drive", thunder: "cut", orbit: "lit", chains: "press", clock: "press", ink: "smoke", stars: "lit", quake: "press", roots: "open", veil: "smoke", prism: "lit", swarm: "smoke" };
  /* a colour light enough to read on Rift's dark ground (7 to 1), still theirs */
  const lum = c => { const [r, g, b] = c.map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const ink = h => { let c = rgb(h), n = 0; while ((lum(c) + .05) / .0575 < 7 && n++ < 24) c = c.map(v => v + (1 - v) * .08); return "#" + c.map(v => Math.round(v * 255).toString(16).padStart(2, "0")).join(""); };
  function of(id){ let s = memo.get(id); if (s) return s; const d = DB[id]; if (!d) return null; const ms = timing(d.p[5]).end * 1000; s = { id, realm: d.realm, air: d.weather[0], weather: { kind: SKY[d.weather[0]] || d.weather[0], amount: d.weather[1] }, sig: d.sig, p: d.p, weight: d.p[5], a: d.a, b: d.b, ink: ink(d.a), mood: d.mood, name: NAMES[d.sig], params: { ms } }; memo.set(id, s); return s; }

  /* ----- the page wears them: three colours and a realm on :root while a champion is open ----- */
  function wear(id = mode === "champ" && current || null){ const s = id && of(id); if (worn === (s ? id : null)) return; worn = s ? id : null; const S = R.style; if (!s) { for (const k of ["a", "b", "ink"]) S.removeProperty("--soul-" + k); delete R.dataset.realm; delete R.dataset.soul; return; } S.setProperty("--soul-a", s.a); S.setProperty("--soul-b", s.b); S.setProperty("--soul-ink", s.ink); R.dataset.realm = s.realm; R.dataset.soul = s.sig; }
  /* their name comes in the way they do. Only what the entrance itself doesn't move is moved here (the shape it is cut to, its light), so the two never pull at one element */
  function name(el, id){ const s = of(id); if (!s || !el || !full()) return; const w = s.weight, ms = 300 + 260 * w, N = { cut: [[{ clipPath: "polygon(0 0,0 0,-12% 100%,-12% 100%)" }, { clipPath: "polygon(0 -10%,118% -10%,106% 110%,-12% 110%)" }], ms * .7, "cubic-bezier(.1,.9,.2,1)"], drive: [[{ clipPath: "inset(-10% 100% -10% 0)" }, { clipPath: "inset(-10% -4% -10% 0)" }], ms * .9, "cubic-bezier(.12,.85,.2,1)"],
      press: [[{ filter: "brightness(3.2) blur(3px)" }, { filter: "brightness(1.7) blur(0)", offset: .4 }, { filter: "none" }], ms * 1.5, "cubic-bezier(.2,.8,.2,1)"], open: [[{ clipPath: "inset(-10% 50% -10% 50%)", filter: "blur(2px)" }, { clipPath: "inset(-10% -4% -10% -4%)", filter: "none" }], ms * 1.4, "cubic-bezier(.2,.7,.2,1)"],
      smoke: [[{ filter: "blur(12px) brightness(1.8)" }, { filter: "none" }], ms * 1.4, "cubic-bezier(.2,.7,.2,1)"], lit: [[{ filter: "brightness(.25)" }, { filter: "brightness(2.4)", offset: .3 }, { filter: "none" }], ms * 1.7, "ease-out"] }[s.name]; const a = FX.run(el, N[0], { duration: Math.round(N[1]), delay: 0, easing: N[2] }); return a; }
  /* the big title of the entrance, and the page's own when no entrance covered it */
  const fx = document.getElementById("fx"), panel = document.getElementById("panel"); let said = null;
  const see = () => { const id = mode === "champ" && current || null; wear(); if (id === said) return; said = id; if (!id || !panel) return; if (fx && fx.querySelector(".cx")) return; name(panel.querySelector(".hero h2"), id); };
  if (panel) new MutationObserver(see).observe(panel, { childList: true }); new MutationObserver(see).observe(document.body, { attributes: true, attributeFilter: ["data-view", "data-tab"] });
  if (fx) new MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) if (n.classList && n.classList.contains("cx") && !n.classList.contains("cx-rz")) { const t = n.querySelector(".cx-t strong"), c = t && CHAMPS.find(x => x.n === t.textContent.trim()); if (c) { wear(c.id); name(t, c.id); } } }).observe(fx, { childList: true });

  /* ----- a card under the cursor breathes in its champion's colours. One at a time, one element, moved by the browser alone (flow-soul.css) ----- */
  const halo = document.createElement("i"); halo.className = "soul-halo"; halo.setAttribute("aria-hidden", "true"); let near = null, offT = 0, soonT = 0;
  function rest(){ if (!near) return; near = null; clearTimeout(soonT); halo.classList.remove("on"); clearTimeout(offT); offT = setTimeout(() => { if (!near) halo.remove(); }, 260); }
  addEventListener("pointerover", e => { if (e.pointerType !== "mouse") return; const b = e.target.closest && e.target.closest(".card-btn[data-pick]"); if (b === near) return; rest(); const s = b && full() && of(b.dataset.pick); if (!s) return; near = b; clearTimeout(offT); halo.style.setProperty("--sa", s.a); halo.style.setProperty("--sb", s.b); halo.style.setProperty("--st", (3.6 - 1.8 * s.p[2] + s.weight).toFixed(2) + "s"); halo.dataset.as = s.name; b.prepend(halo); requestAnimationFrame(() => { if (near === b) halo.classList.add("on"); });
    /* resting on it is reason enough to get their entrance ready */ soonT = setTimeout(() => { if (near === b && lit()) WORLD.preload(s.id); }, 140); }, { passive: true });
  addEventListener("scroll", rest, { passive: true, capture: true }); addEventListener("blur", rest);

  /* a champion's entrance from a place on the screen. Resolves when it is over, or at once when there is nothing to show */
  function enter(id, o = {}){ const s = of(id); if (!s) return Promise.resolve(); wear(id); if (!lit() || !full()) return Promise.resolve(); return WORLD.champ(id, { via: "signature", at: o.at || null, stage: o.stage || "page" }); }
  const ready = fetch("identity.json").then(r => r.ok ? r.json() : {}).catch(() => ({})).then(d => { DB = d; see(); return d; });
  if (typeof WORLD !== "undefined" && WORLD.sig) { for (const k in SIG) WORLD.sig(k, o => draw(o, k), { ms: 1400, keep: true }); WORLD.sig("soul-spark", flick, { ms: 620 }); }
  return { of, enter, spark, wear, ready, timing, families: Object.keys(SIG), set film(v){ film = v; }, get film(){ return film; }, get worn(){ return worn; } };
})();
