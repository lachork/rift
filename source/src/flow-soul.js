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
/* nothing in front may cross their eyes: there it fades out as if it went round them. And their head and shoulders, roughly: whatever plays behind them fades out here, so the picture stays whole and the light seems to pass at their back */
float body(vec2 p){p-=vec2(0.,-.05);float w=p.y<0.?1.-.35*sst(0.,-.5,p.y):1.;p.y*=p.y<0.?.62:1.;return sst(.12,.33,length(p*vec2(w,1.)));}
vec3 vor(vec2 p,out vec2 id){vec2 n=floor(p),f=fract(p),mr=vec2(0.),mg=vec2(0.);float md=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),r=g+.12+.76*h2(n+g+kSeed)-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}
 md=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=mg+vec2(i,j),r=g+.12+.76*h2(n+g+kSeed)-f;vec2 df=r-mr;float q=dot(df,df);if(q>1e-5)md=min(md,dot(.5*(mr+r),df/sqrt(q)));}id=n+mg;return vec3(md,mr);}
`;
  /* the family's two halves, one over the other: what passes in front of them, and what plays at their back. The world counts in light (a colour times itself), so it is handed over that way, with the
     hottest parts above white: those bloom by themselves */
  const MAIN = `
vec4 fx(vec2 p0,vec2 uv){float k=clamp(uAsp,.62,1.);vec2 p=(p0-uFace)/k;float m=body(p);vec4 f=vec4(0.);if(kFr>.0){kLay=1.;f=sig(p,uv)*kFr;f.rgb*=1.-.55*(1.-m);f*=sst(.075,.15,length(p*vec2(1.,.92)));}
 if(m>.003){kLay=0.;vec4 b=sig(p,uv);b*=mix(1.,sst(.86,.56,abs(p.x))*sst(-.62,-.38,p.y),sst(kE,kE+.9,T));b.a=max(b.a,.50*sst(0.,kS*.8,T)*(1.-sst(kS+.05,kS+.55,T)));/* on bright pictures and skies light would vanish, so the bright parts step back until it is over */b.a=max(b.a,.56*sst(.12,.70,max(lum(art(p0)),textureLod(uD,uSWin.xy+vec2(p0.x/uAsp,-p0.y)*uSWin.zw,1.).g*.55))*sst(0.,kS*.8,T)*(1.-sst(mix(kS,kE,.45),kE,T)));b*=m;f=vec4(f.rgb+b.rgb*(1.-clamp(f.a,0.,1.)),1.-(1.-clamp(f.a,0.,1.))*(1.-clamp(b.a,0.,1.)));}
 f.rgb=max(f.rgb,0.);float x=max(f.r,max(f.g,f.b)),l=1.-exp(-x*1.45);vec3 c=mix(f.rgb/max(x,1e-4),vec3(1.),.55*sst(1.1,3.2,x))*l;return vec4(c*c*(mix(1.7,1.2,f.a)+2.8*l*l*l*l*(1.-.8*f.a)),clamp(f.a,0.,.96));}`;

  /* ----- the eighteen families. Each returns light in rgb and, in a, how much of what lies behind it hides (matter, smoke, the dark inside a cut) ----- */
  const SIG = {
    /* quick cuts, one after another, each opening for a moment into a dark gash, then silence */
    cuts: `vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.;float gap=mix(.17,.085,RHY)*(1.+WGT*.9),slow=mix(.10,.26,WGT);
 for(int i=0;i<5;i++){if(float(i)>=CNT)break;float f=float(i),last=step(CNT-1.5,f);bool fr=mod(CNT-1.-f,2.)<.5;if(fr!=FRONT&&last<.5||last>.5&&!FRONT&&T<E-.2&&H-f*gap<0.)continue;if(last<.5&&fr!=FRONT)continue;
  float h=H-f*gap;if(h<-.16)continue;float odd=mod(f,2.),an=DIR+(h1(vec2(f,kSeed))-.5)*.7+odd*mix(.7,2.2,h1(vec2(f+3.,kSeed)))*(1.-last*.5);
  vec2 o=(h2(vec2(f+7.,kSeed))-.5)*vec2(.62,.40)*(1.-.7*last)+vec2(0.,-.05);vec2 q=rot(an)*(p-o),fq=rot(an)*(-o);if(abs(fq.y)<.20)q.y+=(fq.y<0.?-1.:1.)*(.20-abs(fq.y));/* laid beside or below the face, never through it */float len=mix(.62,1.05,h1(vec2(f+1.,kSeed+2.)))*mix(1.,1.25,last),x=q.x/len;if(abs(x)>1.25)continue;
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
 if(!FRONT&&T>E-.4){float s=sst(E-.4,E+.5,T);vec2 q=rot(DIR)*(p-vec2(.02,-.04));q.y+=(cos(DIR)<0.?-1.:1.)*.20;float x=q.x/.95,cv=mix(.45,.02,ANG)+SPN*.3,d=q.y-cv*(q.x*q.x-.10),tp=max(0.,1.-x*x),g=fract(kT*.13)*5.-2.;c+=ln(d,.0012*tp+.0002,kA)*tp*s*(.16+.9*exp(-sq((x-g)*5.)));}
 return vec4(c,a);}`,
    /* straight, fast lines: shots that cross the whole screen, with rings where they broke through the air */
    volley: `vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,sp=mix(5.5,10.,SPD)*(1.-.35*WGT),grp=CNT<4.?1.:RHY>.6?1.:RHY<.35?CNT:2.;
 for(int i=0;i<9;i++){float f=float(i);if(f>=CNT)break;bool fr=mod(f+CNT,2.)>.5;if(CNT<1.5)fr=true;if(fr!=FRONT)continue;
  float m=f-(CNT-1.)*.5,gp=min(.17,.66/max(CNT,1.)),j=h1(vec2(f,kSeed)),off=m*gp+(j-.5)*gp*.7*(1.-ANG*.6),h=H-floor(f/grp)*mix(.16,.075,RHY)-j*.035;if(h<-.1)continue;
  float an=DIR+m*mix(.10,.0,ANG)+SPN*.05*m;vec2 q=rot(an)*(p-vec2(0.,-.06));float v=q.y-off,u=q.x,hd=-.95+max(h,0.)*sp;
  float th=mix(.0030,.0100,WGT)*mix(1.,.62,min(1.,CNT/9.))*(.75+.5*j)*(CNT<3.5?2.1:CNT<5.5?1.6:1.),tl=mix(.6,1.2,WGT),uh=mix(.46,.27,sst(.25,.9,sin(an)))+(j-.5)*.12,ih=h-(uh+.95)/sp;float h0=hd;hd=min(hd,uh);float af=ih>0.?exp(-ih*7.):1.,b=hd-u,on=sst(-.004,.006,b);
  if(h<0.){c+=kA*exp(-sq(v/.0013))*.20*sst(-.1,0.,h);continue;}
  float t=on*exp(-b/tl*2.2)*af;c+=ln(v,th*(.35+.65*sst(0.,.5,b)*exp(-b*.8)),mix(kA,kB,j*.6))*t*1.5;
  c+=(hot(kA,.72)*exp(-sq(length(vec2(b*.32,v))/(th*3.)))*1.6+kA*exp(-length(vec2(b*.45,v))*mix(28.,15.,WGT))*.8)*af;c+=mix(kA,kB,.3)*exp(-sq(v/(th*3.+.012*b)))*on*exp(-b/tl*1.5)*.50*(ih>0.?exp(-ih*3.4):1.);
  if(ih>0.){vec2 g=vec2(u-uh,v);float r=length(g),an2=atan(g.y,g.x),pw=mix(.75,1.5,WGT)*(CNT<5.5?1.25:.85),ry=pow(ns(vec2(an2*5.5+j*20.,f)),2.5)*(.45+.55*sst(.9,-.6,cos(an2))),L=(.05+.24*eo(ih*1.3))*pw;c+=hot(kA,.45)*ry*sst(L,L*.15,r)*exp(-ih*8.)*1.9+hot(kA,.85)*exp(-sq(r/(.022*pw)))*exp(-ih*13.)*2.6+kA*exp(-r*9./pw)*exp(-ih*7.)*.75;float R=.17*pw*eo(ih*1.1);c+=ln(r-R,.0019,kB)*exp(-ih*7.)*.9;}
  float cone=abs(v)-max(b,0.)*mix(.10,.21,WGT);c+=kB*exp(-sq(cone/(.0035+.02*max(b,0.))))*exp(-max(b,0.)*4.2)*on*.42;
  float age=max(0.,(h0-u)/sp),wob=(fb3(vec2(u*4.-kT*.3,f*7.+age*2.))-.5)*.05*age*3.,wd=th*1.4+age*.022;float tr=on*exp(-sq((v-wob)/wd))*exp(-age*(CNT<3.5?2.:3.3));c+=mix(kA,kB,.5)*tr*.42*(.4+.6*ns(vec2(u*16.,v*140.)));
  for(int r=0;r<2;r++){float ur=(float(r)-.5)*.72+(j-.5)*.3,ag=(h0-ur)/sp;if(ur>uh-.05||ag<0.||ag>.5)continue;float R=mix(.035,.13,WGT)*(.5+.9*eo(ag*2.4))*(.7+j*.6);vec2 g=vec2((u-ur-ag*.10)/.34,v);float l=length(g),e=abs(l-R);c+=ln(e*mix(.4,1.,abs(g.y)/max(l,1e-3)),.0016,kB)*exp(-ag*9.)*(.45+.55*WGT);}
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
    blaze: `vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,t=kT*(.85+.6*SPD),lean=cos(DIR),y0=p.y-max(-kO.y/clamp(uAsp,.62,1.),-.60),y=y0,x=p.x-lean*y*.8;
 float gr=H<0.?.14*sst(0.,kS,T):mix(.14,1.,eo(H/mix(.34,.60,WGT)))*(1.-.92*sst(.24+.14*WGT,E-kS+.10,H)),q=sst(E-.35,E+.3,T);gr=mix(gr,.09,q);
 float side=sst(.10,.80,abs(p.x+.12*lean)),lob=(FRONT?.10+.46*side:.62+.55*side)+.15*cos(p.x*CNT*1.7+SPN*4.+kSeed)*(FRONT?.6:1.),up=max(gr*lob*(1.2-.2*WGT),.01),h=max(y,0.)/up;
 /* the air turns more the higher it gets, so the body stands and the tips curl and tear */
 vec2 w=vec2(fb3(vec2(x*2.3+kSeed+kLay*5.,y*1.6-t*.85)),fb3(vec2(x*2.3+9.,y*1.6-t*1.1+kSeed)))-.45;vec2 g=vec2(x,y)+w*vec2(.34,.30)*(.25+min(h,1.5)*.75);vec2 w2=vec2(fb3(g*vec2(7.,3.6)+vec2(3.,-t*2.2)),fb3(g*vec2(7.,3.6)+vec2(17.,-t*2.5)))-.45;g+=w2*vec2(.085,.12)*(.2+min(h,1.6));
 float tong=fbm(vec2(g.x*4.6+kLay*9.,g.y*1.7-t*1.7)),fil=rdg(fb3(vec2(g.x*13.+tong*2.,g.y*3.-t*3.)),2.2),lick=rdg(fb3(vec2(g.x*5.,g.y*1.3-t*1.5+4.)),1.5);
 float den=(tong*.95+lick*.50)-mix(.24,.96,pow(clamp(h,0.,1.7),.85)),sf=mix(.55,.30,ANG)*(1.+.7*min(h,1.4)),k=clamp(den/sf,0.,1.);k=k*k*(1.6-.6*k);
 float heat=k*mix(.95,.40,clamp(h*1.15,0.,1.))*(.30+.62*fil+.42*lick*tong),br=mix(1.,.42,q)*(H<0.?.7:1.);vec3 hc=mix(kB,hot(kA,.55),sst(-.05,.22,kB.b-kB.g)); /* a cold second colour would put out the fire's heart */
 vec3 dk=pow(kA,vec3(1.7));c=dk*kA*sst(.0,.30,k)*.16+dk*sst(.05,.34,heat)*.36+mix(kA,hc,.45)*sst(.24,.62,heat)*.42+hot(hc,.18)*sst(.50,.95,heat)*.75;c*=br;a=sst(.02,.55,k)*mix(.55,.34,heat)*(FRONT?.6:1.)*mix(1.,.6,q);
 /* pieces that tear off the tips and go out */
 vec2 e=vec2(x*17.+w.x*6.,y*8.-t*5.5),ec=floor(e),ef=fract(e)-.5;float eh=h1(ec+kLay*7.),el=step(.80,eh)*exp(-dot((ef-(h2(ec)-.5)*.5)*vec2(1.,.55),(ef-(h2(ec)-.5)*.5)*vec2(1.,.55))*mix(170.,60.,fract(eh*37.)))*sst(.55,.95,h)*sst(2.3,1.1,h)*(1.-q);c+=(kA*1.1+hc*.8)*el*br;
 den=0.;float sm=fbm(vec2(x*2.4+w.x*2.,y*1.7-t*.6)),sk=sst(.44,.80,sm)*sst(.7,1.15,h)*sst(2.2,1.2,h)*(1.-k)*(1.-q)*step(0.,H);a=max(a,sk*.42);
 c+=mix(kA*kA,kA,.4)*exp(-max(y,0.)/max(gr*.62,.05))*.30*br*(1.-kLay)*(1.-k*.7);{float lo=sst(-.14,.14,y0);c*=lo;a*=lo;}if(H>0.&&!FRONT)c+=kA*exp(-dot(p,p)*3.)*exp(-H*7.)*.35;return vec4(c,a);}`,
    /* water that comes in, stands up, breaks, and drains to a low shining line */
    tide: `vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,cs=cos(DIR),s=cs<-.05?-1.:1.,mid=1.-sst(.25,.6,abs(cs)),t=kT,q=sst(E-.35,E+.45,T),n=clamp(ceil(CNT*.5),1.,3.),bot=max(-kO.y/clamp(uAsp,.62,1.),-.60),sg=SPN<0.?-1.:1.;
 for(int i=0;i<3;i++){float f=float(i);if(f>=n)break;float dl=f*.09+(FRONT?.08:0.),h=H-dl;
  float go=clamp((h+.12)/mix(.62,.95,WGT),0.,1.5),xc=mix(-1.45+3.*(1.-exp(-go*2.1))/.9+f*.22,(f-1.)*.24*mid,mid),ri=pu(h+.10,mix(.24,.38,WGT),E-kS+.05),hi=(FRONT?.24:.72)*(.72+.28*DEN)*(1.-.24*f);
  float ly=p.y-bot,x=p.x*s-.75*(1.-mid)*sq(max(ly-.10,0.))*ri,wd=mix(.30,.50,WGT),z=(x-xc)/wd;
  /* one long back and a short steep face, the way a wave stands up before it goes over */
  float hump=mix(z<0.?exp(-z*z*.42):exp(-z*z*2.6),exp(-z*z*1.3),mid),lvl=(FRONT?.040:.085)*(1.+f*.6)*sst(-.15,.15,h)*mix(1.,.75,q)+ri*hi*hump;
  float k1=5.+2.2*f,ph=x*k1-t*(1.7+.5*f)*(.6+SPD)*sg+f*2.1+kSeed,rp=(.020+.016*ANG)*sin(ph+.5*sin(ph))*(1.-.5*hump*ri)+.007*sin(x*k1*2.7+t*2.3+f*4.);
  float d=lvl+rp-ly;if(d<-.24)continue;float in_=sst(0.,.004,d),dp=exp(-max(d,0.)*4.6),thin=exp(-max(d,0.)*mix(24.,8.5,ri*hump));
  /* light comes through where the water is thin, right under the crest, and gets lost further down */
  vec2 cp=vec2(x*2.1-t*.25,ly*3.1+t*.12);float w=fb3(cp+f*5.),ca=rdg(fb3(cp*1.5+w*1.3+vec2(t*.22,-t*.18)),5.);
  vec3 body=mix(kA*kA*.05,kA*kA*.42,dp)+mix(kA,kB,.35)*thin*(.20+.62*ri*hump)+mix(kA,kB,.5)*ca*dp*.16;
  float flow=ns(vec2(z*2.4+d*5.-t*.8,d*34.));body+=kB*pow(flow,3.)*.30*ri*hump*exp(-max(d,0.)*9.);
  float br=mix(1.,.55,q)*(FRONT?.95:1.-.16*f),op=in_*mix(.66,.42,thin)*(FRONT?.72:.95)*mix(1.,.5,q);c=mix(c,c*.35+body*br,in_*.9);a=max(a,op);
  /* glints that run along the edge, and the torn white where it breaks */
  float gl=pow(.5+.5*sin(x*7.-t*5.5*s+f*2.),5.),lip=sst(-1.3,-.1,z)*sst(.75,.10,z)*ri*(1.-.5*mid);c+=(kB*exp(-sq(d/.0042))*(.32+.55*gl+1.0*lip)+hot(kB,.7)*exp(-sq(d/.0022))*(.12+.55*gl+.9*lip))*br;
  float fm=fb3(vec2(x*20.-t*2.,ly*20.+t*3.)),mist=exp(-max(-d,0.)*mix(30.,13.,lip))*(1.-in_);c+=hot(kB,.45)*lip*(in_*exp(-max(d,0.)*30.)*sst(.38,.66,fm)*.85+mist*(.10+.55*sq(fm)));}
 {float lo=sst(-.20,.02,p.y-bot);c*=lo;a*=lo;}if(!FRONT&&H>0.)c+=kA*exp(-dot(p,p)*4.)*exp(-H*5.)*.22;return vec4(c,a);}`,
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
 for(int i=0;i<8;i++){float f=float(i),n=CNT+1.;if(f>=n)break;float j=h1(vec2(f,kSeed)),j2=h1(vec2(f+4.,kSeed)),h=H-f*mix(.05,.03,SPD)+.06;if(h<=0.)continue;float u,v,dp=1.,tip=1.;
  if(wh>.5){vec2 g=p-vec2(.03*sin(kT*2.+f),mix(-.42,.34,(f+.5)/n));float ti=.24+.06*j,R=mix(.40,.20,(f+.5)/n)*(1.+.5*j)*(1.+.35*WGT)*mix(1.5,1.,eo(h*.5));g=rot((j-.5)*.35)*g;bool lo=g.y<0.;if(lo!=FRONT)continue;g.y/=ti;float r=length(g),an=atan(g.y,g.x)*sg;v=(r-R)/length(vec2(g.x/r,g.y/r/ti));u=mod(an-f*2.1,TAU)/TAU;dp=.55+.45*(FRONT?1.:.6);
   float w0=1.;float sweep=h*mix(1.5,2.4,SPD),ph=fract(u-kT*.05*sg);float hd=min(sweep,1.);float bl=sst(0.,.35,u/max(hd,.01))*sst(hd,hd-.05,u);if(sweep<1.)w0=bl;else w0=.35+.65*pow(.5+.5*cos((u-sweep)*TAU),2.);u*=R*6.;dp*=w0;}
  else{if((mod(f,2.)>.5)!=FRONT)continue;vec2 g=rot(DIR)*(p-vec2(0.,-.05));u=g.x;float am=mix(.10,.035,ANG)*(1.-vib*.6);v=g.y-(f-(n-1.)*.5)*(.60/n)-(j-.5)*.05-am*sin(u*mix(2.6,4.,j)+j2*6.-kT*(1.2+2.*SPD));
   if(vib>.01)v-=vib*.034*sin(u*(9.+2.*f)+f)*sin(kT*(17.+3.*f))*exp(-max(h-.2,0.)*2.2)*exp(-u*u*1.5);
   v-=sg*abs(SPN)*.5*u*u*(f/n-.5);float hd=-1.15+h*mix(4.6,8.,SPD)*(1.-.3*WGT),b=hd-u,tl=mix(1.5,2.8,WGT+vib);tip=mix(.06,1.,sst(0.,.55,b));/* a stroke starts as a point */dp=sst(0.,.05,b)*exp(-max(b,0.)/tl);if(vib>.01)dp=max(dp,sst(0.,.05,b)*.55*vib);}
  float w=mix(.012,.050,j*j)*(1.+1.1*WGT)*(1.-vib*.75)*mix(1.45*tip,1.,wh),x=v/w;if(abs(x)>5.)continue;
  float fi=ns(vec2(u*2.2-kT*3.,x*4.5+f*11.)),f2=ns(vec2(u*5.-kT*5.,x*13.+f*3.)),env=exp(-x*x*1.1),fade=(1.-sst(E*.55-kS*.5,E-kS+.1,h))*dp;vec3 col=mix(kA,kB,clamp(j2+.25*x,0.,1.));
  c+=col*env*(.10+.62*pow(fi,1.8)+.35*pow(f2,3.))*fade*mix(1.75,1.15,wh);c+=ln(v-w*.85,.0013+.0014*WGT,kB)*fade*mix(1.3,1.,wh)*(.45+.55*fi);c+=hot(kB,.5)*exp(-sq((v+w*.35)/(w*.10)))*pow(fi,3.)*fade*.6;a=max(a,env*.16*fade*(1.-j));
  float idl=q*exp(-x*x)*(.045+.10*pow(fi,2.5))*dp*(FRONT?.45:1.);c+=col*idl;if(vib>.5)c+=ln(v,.0010,col)*q*.16*exp(-u*u*1.4);}
 if(!FRONT&&H>0.)c+=kA*exp(-dot(p,p)*5.)*exp(-H*5.5)*.32;return vec4(c,a);}`,
    /* lightning that hits, flickers, hits again */
    thunder: `float gv=9.;float jg(float u,float s){float o=0.,a=1.,f=5.;for(int i=0;i<4;i++){float x=u*f+s*13.7,k=floor(x);o+=a*(mix(h1(vec2(k,s)),h1(vec2(k+1.,s)),x-k)-.5);a*=.52;f*=2.17;}return o;}
float bo(vec2 p,vec2 a,vec2 b,float s,float am,out float u){vec2 d=b-a;float L=length(d);d/=L;vec2 q=p-a;u=dot(q,d)/L;gv=9.;if(u<-.05||u>1.05)return 9.;float v=dot(q,vec2(-d.y,d.x)),e=sst(0.,.12,u)*(.35+.65*sst(1.,.85,u)),o=jg(u*L*1.4,s)*am*e,o2=jg((u+.012/L)*L*1.4,s)*am*e;gv=abs(v-o*.35);return abs(v-o)/sqrt(1.+sq((o2-o)/.012));}
vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,sum=0.;vec2 dv=vec2(cos(DIR),sin(DIR)),nv=vec2(-dv.y,dv.x);float am=mix(.10,.30,ANG)*(1.+.3*WGT);
 for(int i=0;i<6;i++){float f=float(i);if(f>=CNT)break;float j=h1(vec2(f,kSeed)),mn=f>CNT-1.5?1.:0.,h=H-f*min(mix(.15,.07,RHY)*(1.+.4*WGT),.26/max(CNT-1.,1.));if(h<-.08)continue;bool fr=mod(f+CNT,2.)>.5;
  float re=step(.11,h)+step(.21+.05*j,h)*step(.5,j),h0=h<.11?h:h<.21+.05*j||j<.5?h-.11:h-.21-.05*j,env=h<0.?0.:(exp(-h0*mix(17.,10.,WGT))*(re>.5?.72:1.)+.10*exp(-h*4.))*(1.-sst(E-.3,E,T))*mix(.42,1.45,mn);sum+=env*mix(.6,1.5,mn);if(fr!=FRONT)continue;
  float m=(f-(CNT-1.)*.5)/max(CNT-1.,1.);vec2 e=nv*m*1.15+dv*(.18+.25*j)+vec2(0.,-.08),s=e-dv*1.65+nv*(j-.5)*.8;if(CNT>3.5&&FRONT)e+=nv*sign(m+.01)*.18;if(mn>.5){e=vec2(-.40,-.40);s=vec2(e.x-dv.x*.35+.10,.66);}float sd=f*3.1+kSeed+re*7.;
  float u,d=bo(p,s,e,sd,mn>.5?min(am,.15):am,u),gr=h<.05?h/.05:1.,lit=sst(gr+.01,gr-.03,u);float w=mix(.0018,.0065,WGT)*(1.-.40*u)*(.6+env)*mix(.6,1.7,mn);
  if(h<0.){c+=kA*exp(-length(p-e)*26.)*sst(-.08,0.,h)*.6;continue;}
  c+=(ln(d,w,kA)*1.7*lit+kA*(exp(-gv*9.)*.38+mn*exp(-gv*3.2)*.30)*sst(1.05,.9,u)*sst(gr+.30,gr-.20,u))*env;
  for(int b=0;b<4;b++){float fb=float(b),ub=.20+.19*fb+.12*h1(vec2(sd,fb)),sg=mod(fb+f,2.)<.5?1.:-1.;vec2 L=e-s,dn=normalize(L),bn=vec2(-dn.y,dn.x),o=s+L*ub+bn*jg(ub*length(L)*1.4,sd)*am,x=rot(-sg*(.45+.4*h1(vec2(fb,sd))))*dn;float u2,d2=bo(p,o,o+x*(.20+.26*h1(vec2(fb+2.,sd)))*mix(1.,1.45,mn),sd+fb+20.,am*.7,u2);c+=ln(d2,w*.55*(1.-.8*clamp(u2,0.,1.)),mix(kA,kB,.4))*env*step(ub,gr)*(1.-.7*clamp(u2,0.,1.))*.85;}
  float r=length((p-e)*vec2(1.,2.6)),R=.30*eo(h*1.2);c+=ln((r-R)*.6,.0018,kB)*exp(-h*8.)*.7+hot(kA,.6)*exp(-length(p-e)*20.)*env*1.1+mn*kA*exp(-r*2.6)*env*.42;}
 if(!FRONT){float cl=fbm(p*2.1+vec2(kT*.12,kSeed)),b=rdg(fb3(p*3.3+cl*2.),3.);c+=mix(kA,kB,cl)*min(sum,1.4)*(.10+.75*sst(.42,.8,cl)*(.35+.65*b))*sst(-.45,.5,p.y+.25)*.62;a=.32*sst(.45,.75,cl)*sst(-.1,.12,T)*(1.-sst(E*.55,E,T));
  if(T>E-.2){float s=sst(E-.2,E+.6,T);for(int i=0;i<2;i++){float f=float(i),cy=4.3+f*2.6,k=floor(kT/cy+f*.5),x=fract(kT/cy+f*.5)*cy,en=(exp(-x*9.)+.6*exp(-max(x-.16,0.)*11.)*step(.16,x));if(en<.02)continue;float sx=h1(vec2(k,f))-.5,u;vec2 o=vec2(sx*1.7,.52);float d=bo(p,o,o+vec2((h1(vec2(k,f+3.))-.5)*.9,-.45),k+f*9.,am*.8,u);c+=(ln(d,.0014,kA)*.55+kA*exp(-gv*9.)*.12)*en*s*(1.-.8*clamp(u,0.,1.));c+=kB*sst(.45,.8,cl)*en*s*.05;}}}
 return vec4(c,a);}`,
    /* bodies on tilted rings that swing in from far out, pass behind them and in front of them, and slow down */
    orbit: `vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,sg=SPN<0.?-1.:1.,q=sst(E-.4,E+.5,T),vis=sst(0.,.10,T);p-=vec2(0.,-.10);
 for(int i=0;i<6;i++){float f=float(i);if(f>=CNT)break;float j=h1(vec2(f,kSeed)),ti=DIR*.5+(f-(CNT-1.)*.5)*mix(.55,.95,j)*step(1.5,CNT),sqz=mix(.20,.36,j),big=CNT<2.5?2.1:CNT<3.5?1.45:1.15;float in_=eo(T/(kS+.30)),R=(.30+.075*mod(f*2.,CNT)*(CNT<2.5?1.6:1.))*(1.+1.5*(1.-in_))*(1.+.05*q),ph=j*TAU+f*2.4+sg*((8.5+5.*SPD)*(1.-exp(-T*2.3))/2.3*1.15+kT*.16);
  vec2 g=rot(ti)*p;g.y/=sqz;float r=length(g),an=atan(g.y,g.x),gl=length(vec2(g.x,g.y/sqz))/max(r,1e-3),d=abs(r-R)/max(gl,1e-3);bool lo=g.y<0.;float da=mod((ph-an)*sg,TAU),v=exp(-T*2.3);
  float tr=exp(-da*mix(2.6,.55,v))*(.25+1.1*v+.10*q),per=lo?1.:.62;vec3 col=mix(kA,kB,j*.9);
  if(lo==FRONT){float lv=vis*mix(1.,.50,q)*per;c+=ln(d,(.0012+.0052*tr*big)*per,col)*(tr*1.25+.05)*lv;c+=col*exp(-sq(d/(.006+.030*tr*big)))*exp(-da*mix(1.3,.38,v))*(.10+.62*v)*lv;}
  vec2 b=vec2(cos(ph),sin(ph)*sqz)*R;b=b*rot(ti);bool bl=sin(ph)<0.;if(bl==FRONT){float dep=1.-.35*sin(ph),rb=(.013+.015*DEN+.012*WGT)*big*dep*(1.+.5*exp(-sq(H*9.)));vec2 l=(p-b)/rb;float m=ANG>.6?abs(l.x)*1.25+abs(l.y)*.78:length(l),k=sst(1.,.86,m);
   vec2 ln2=normalize(-b+1e-4);float z=sqrt(max(0.,1.-dot(l,l))),li=ANG>.6?(l.x*ln2.x>0.?.9:.32)+(l.y>0.?.25:0.):.16+1.0*max(0.,dot(vec3(l,z),normalize(vec3(ln2,.55))));float dim=mix(1.,.62,q)*vis;
   c=mix(c,(ANG>.6?col*(.15+1.2*li)+hot(col,.7)*pow(clamp(li,0.,1.),8.)*.5:col*(.35+.9*z*z)+hot(col,.85)*pow(z,3.5)*1.1+mix(kB,kA,j)*exp(-sq((m-.86)*7.))*.5)*dim*1.15,k);a=max(a,k*.95*vis);c+=col*exp(-max(m-1.,0.)*1.35)*(1.-k)*.42*dim*(1.+2.2*exp(-sq(H*7.)));}
 }
 if(H>0.){float r=length(p*vec2(1.,2.2)),R=1.15*eo(H*.5);if((p.y<0.)==FRONT)c+=ln((r-R)*.6,.0024,kA)*exp(-H*4.2)*1.1+kB*exp(-max(R-r,0.)*8.)*step(r,R)*exp(-H*6.)*.35;if(!FRONT){c+=mix(kA,kB,.4)*exp(-dot(p,p)*6.)*exp(-H*4.2)*.85;float ry=pow(ns(vec2(atan(p.y,p.x)*7.+kSeed,2.)),3.);c+=hot(kA,.35)*ry*exp(-length(p)*2.4)*exp(-H*6.)*1.5;}}
 return vec4(c,a);}`,
    /* taut ribbons of light that close round an empty place beside them, strain, and snap into threads that drift off */
    bind: `vec4 sig(vec2 p,vec2 uv){if(FRONT)return vec4(0.);vec3 c=vec3(0.);float a=0.,q=sst(E-.35,E+.5,T);vec2 ctr=uAsp>1.1?vec2(-.60,-.09):vec2(0.,-.50);p-=ctr;
 float pull=1.-pow(1.-clamp(T/(kS+.10),0.,1.),2.6),hold=clamp((T-kS-.08)/(.13+.05*WGT),0.,1.),sn=T-kS-.21-.05*WGT,br=step(0.,sn);
 for(int i=0;i<6;i++){float f=float(i);if(f>=CNT+1.)break;float j=h1(vec2(f,kSeed)),j2=h1(vec2(f+3.,kSeed)),h=max(0.,sn-f*.022),ti=sin(DIR)*.55+(j-.5)*mix(.35,.75,ANG),sq2=mix(.20,.34,j2),off=(f-CNT*.5)*mix(.105,.066,CNT/6.)*mix(1.8,1.,pull);/* bands, one above the other, round a hollow */
  float fly=1.-exp(-h*3.4),R=mix(.80,mix(.17,.24,j2)-.05*abs(off)*4.,pull)*(1.-.13*hold*hold)+fly*(.17+.22*j),wd=mix(.0130,.0260,WGT)*(.75+.5*j)*mix(1.,.62,hold)*(1.-.75*fly);
  vec2 g=rot(ti+SPN*(1.-pull)*1.5+fly*(j-.5)*1.1)*(p-vec2(-sin(ti)*off,cos(ti)*off)-vec2((j-.5)*.30,.16*(j2-.35))*fly);g.y/=sq2;float r=length(g),an=atan(g.y,g.x),gl=max(length(vec2(g.x,g.y/sq2))/max(r,1e-3),1e-3);
  /* the strain shows as a fast shiver; once it has gone, the slack takes slow curves */
  float wv=.0035*hold*hold*(1.-br)*sin(an*13.+T*95.+f)+fly*(.034*sin(an*2.+f*2.+T*1.7)+.016*sin(an*5.-T*2.3+j*6.)),d=(r-R-wv)/gl;
  float a0=j*TAU-3.14159,da=an-a0;da-=TAU*floor(da/TAU+.5);float gap=br*(.10+1.75*fly),on=sst(gap,gap+.35+.3*fly,abs(da));
  float tw=.34+.66*abs(cos(an*.5+f*1.3+T*.6)),w=wd*tw,x=d/max(w,.0006),dep=g.y<0.?1.:.55,live=(1.-sst(E*.60,E,T))*sst(0.,.10,T-f*.015);vec3 col=mix(kA,kB,clamp(j*.8+.2*sin(an+f),0.,1.));
  float fib=.55+.45*ns(vec2(an*3.+T*2.,x*3.+f*9.)),rb=exp(-x*x*.9),ed=exp(-sq((abs(x)-1.05)*3.2));float e=live*on*dep*(.62+.75*hold*(1.-br)+.55*exp(-h*9.)*br);
  c+=(col*rb*fib*.62+hot(col,.55)*ed*.55+col*exp(-abs(d)*mix(46.,30.,hold))*.17)*e;a=max(a,rb*.34*live*on*(1.-fly));
  /* the free ends run off the screen, pulled straight */
  float sd=mod(f,2.)<.5?1.:-1.,ex=g.x*sd,dl=(g.y-R*(mod(f,3.)<1.5?1.:-1.))*sq2-wv*.6,run=sst(0.,.05,ex)*sst(1.7*fly,1.7*fly+.12,ex+(1.-br))*(1.-fly);float xl=dl/max(wd*.62,.0006);c+=(col*exp(-xl*xl)*.60+hot(col,.6)*exp(-xl*xl*9.)*.45+col*exp(-abs(dl)*50.)*.12)*run*live*(.55+.9*hold)*exp(-max(ex,0.)*.55);
  if(q>0.)c+=ln(d,.0010,col)*on*q*.11;}
 float r=length(p);if(sn<0.)c+=mix(kA,kB,.4)*exp(-r*r*46.)*hold*hold*.18+kA*exp(-r*r*7.)*hold*.16;else{float R=.95*eo(sn*.5),ry=pow(ns(vec2(atan(p.y,p.x)*6.+kSeed,1.)),3.);c+=ln(r-R,.0020,kA)*exp(-sn*5.5)*.85+hot(kA,.5)*exp(-r*r*70.)*exp(-sn*12.)*1.5+(kA*exp(-r*r*7.)*.45+hot(kB,.2)*ry*exp(-r*3.2)*1.2)*exp(-sn*6.);}
 return vec4(c,a);}`,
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
    ink: `vec3 puf(vec2 p,float t){vec2 n=floor(p),f=fract(p),b=vec2(0.);float w=0.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),o=h2(n+g+kSeed),r=g+.5+.34*sin(t+6.28*o)-f;float e=exp(-dot(r,r)*(4.6+2.6*o.x));w+=e;b+=r*e;}/* soft sums, so one puff flows into the next with no crease */return vec3(-b/w*1.15,clamp(1.+log(w)*.42,0.,1.));}
vec4 sig(vec2 p,vec2 uv){if(FRONT)return vec4(0.);vec3 c=vec3(0.);float a=0.,q=sst(E-.30,E+.5,T);vec2 dv=normalize(vec2(cos(DIR),sin(DIR)*.7)),nv=vec2(-dv.y,dv.x);
 /* one dense body pours in from the side they come from and wells up from below. Its front is drawn out into slow plumes and it is made of rolling puffs, each lit from the champion's side */
 float h=H+.08,g=h<0.?0.:1.-exp(-h*mix(2.6,4.2,SPD)),bot=max(-kO.y/clamp(uAsp,.62,1.),-.60);vec2 pw=p+.075*vec2(sin(p.y*4.6+T*1.1+kSeed*4.),cos(p.x*4.2-T*.9+kSeed));pw+=.034*vec2(sin(pw.y*11.-T*2.1),cos(pw.x*10.+T*1.7+kSeed));pw+=.013*vec2(sin(pw.y*25.+T*2.6+1.),cos(pw.x*23.-T*2.3));
 float s1=dot(pw,dv)+1.10,s2=pw.y-bot+.05,v=dot(pw,nv),fr=mix(2.,3.6,CNT/9.);
 float pl=ns(vec2(v*fr+kSeed*3.,s1*.7-T*.9)),pl2=ns(vec2(pw.x*fr+kSeed*5.,s2*.8-T*.9)),f1=1.12*mix(.86,1.08,DEN)*g-s1+(pl-.5)*.62*g,f2=.27*g-s2+(pl2-.42)*.50*g,k0=clamp(.5+(f1-f2)*3.,0.,1.),b0=mix(f2,f1,k0)+k0*(1.-k0)*.16;
 vec2 pc=pw-dv*g*.55-vec2(0.,T*.09);pc+=.10*vec2(sin(pc.y*6.+T*1.6),cos(pc.x*5.-T*1.3+kSeed));vec2 pl3=vec2(dot(pc,dv)*.52,dot(pc,nv));/* drawn out along the way it flows */vec3 q1=puf(pl3*mix(3.8,5.,CNT/9.),T*1.3),q2=puf(pl3*7.4+q1.xy*1.3,T*1.7),q3=puf(pl3*17.+q2.xy*1.2,T*2.);q1.xy=q1.x*dv*.7+q1.y*nv;q2.xy=q2.x*dv*.7+q2.y*nv;q3.xy=q3.x*dv*.7+q3.y*nv;
 float fd=b0+(q1.z-.52)*.16+(q2.z-.55)*.055+(q3.z-.55)*.010;vec3 nm=normalize(q1*vec3(1.,1.,.42)+q2*vec3(.48,.48,.24)+q3*vec3(.12,.12,.06));
 float go=sst(.40+.16*WGT,E-kS,H),br=1.-sst(E-.42,E+.04,T),m=sst(-.002,mix(.016,.26,go),fd),dn=m*(1.-.6*go);
 vec2 lv=normalize(mix(dv,-p/(length(p)+.05),.6)+vec2(0.,.35));float lt=max(0.,dot(nm,normalize(vec3(lv,.35)))),cr=.25+.75*(q1.z*.55+q2.z*.35+q3.z*.10),near=exp(-max(b0+.10,0.)*3.6);vec3 pg=mix(kA,kB,sst(.35,.75,pl*.5+q1.z*.4)*.6);
 vec3 body=pg*pg*(.014+.045*cr*cr)+pg*lt*lt*cr*(.08+.80*near);c=body*dn;a=dn*.98;
 float rim=exp(-sq((fd-.006)/.0075))*sst(.15,.75,lt)*(1.-go);c+=mix(kA,hot(kA,.45),sst(.5,1.,lt))*rim*1.05;c+=kA*exp(-max(-fd,0.)*10.)*(1.-m)*(1.-go)*.10*step(.01,g);c*=br;a*=br;if(g<=0.){c=vec3(0.);a=0.;}
 if(q>0.){float n=fbm(p*1.7+vec2(kT*.03,-kT*.02)),r=length(p*vec2(.8,1.));c+=mix(kA,kB,.4)*sst(.50,.78,n)*q*.075*sst(.16,.45,r)*sst(1.05,.45,r);}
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
    veil: `vec4 sig(vec2 p,vec2 uv){vec3 c=vec3(0.);float a=0.,q=sst(E-.45,E+.6,T);vec2 g=rot(DIR-1.5708)*p;float t=kT*(.30+.45*SPD),y=g.y,n=.75+CNT*.17;
 for(int z=0;z<2;z++){float Z=float(z),s=(g.x+.06*sin(y*2.1+t+Z*1.3)*(.4+SPD)-.02)*mix(1.,1.45,sq(cos(DIR))),sd=s<0.?-1.:1.,x=abs(s);
  float o=H<0.?mix(1.15,.13+.17*Z,eo(T/max(kS,.05)*.36)):mix(.13+.17*Z,(FRONT?1.30:.80)+.30*Z,1.-exp(-max(H-Z*.05,0.)*mix(5.4,3.0,WGT))),tr=(fb3(vec2(y*mix(.9,2.8,ANG)+sd*3.,t*.7+Z*4.))-.5)*mix(.26,.40,ANG),d=x-o-tr*.45-sd*SPN*.10*y;if(d<-.16)continue;
  /* a few broad folds, each its own width: the cloth is measured along itself, not across the screen, and the measure is uneven */
  float X=max(x-o,-.1)*.8+d*.2,wa=ns(vec2(X*2.6+sd*5.+kSeed,Z*7.+y*.35)),wb=ns(vec2(X*5.3-sd*3.,Z*3.+y*.5-t*.25)),ph=TAU*n*(X+.46*(wa-.5)+.12*(wb-.5))-t*.55+Z*2.2+sd,fo=.5+.5*sin(ph+.55*sin(ph)),w=fb3(vec2(x*1.1+sd*7.,y*.6-t*.5+Z*3.));
  float sh=fo*fo*(3.-2.*fo),amp=.30+.95*wa*wa,fi=.82+.36*ns(vec2(X*46.+wa*6.,y*1.3-t)),vg=.30+.70*sst(-.62,.30,y),out_=1.-sst(E*.48,E-.02,T),k=sst(-.05,.09,d)*out_;vec3 col=mix(kA,kB,clamp(w*1.25-.25+Z*.25,0.,1.));
  vec3 bd=col*col*.055+col*sh*amp*vg*fi*.46+hot(col,.25)*pow(sh,5.)*amp*vg*.20;float hem=exp(-sq((d-.020)/.034));bd+=col*hem*.22*(.6+.8*wb);
  c=mix(c,bd,k*.94);a=max(a,k*mix(.93,.66,sh*amp)*(FRONT?.80:.92));c+=col*exp(-max(-d,0.)*13.)*(1.-sst(-.05,.09,d))*out_*.13;
  if(!FRONT&&Z<.5&&q>0.)c+=col*sh*amp*q*.055*vg*sst(.32,.70,x);}
 if(!FRONT&&H>0.){float r=length(p);c+=mix(kA,kB,.5)*exp(-r*r*5.)*exp(-H*4.5)*.42;}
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
 if(!FRONT){float n=ANG>.55?(CNT<5.?5.:6.):CNT<5.5?5.:7.;/* never three or four: turned over each other those make signs */for(int k=0;k<3;k++){float f=float(k),h=H-f*.05+.05;if(h<0.)continue;float op=spr(h,mix(16.,9.,WGT)),R=(.115+.095*f)*op,ro=(mod(f,2.)<.5?1.:-1.)*(f*.52+SPN*.5+.9*exp(-h*4.)+kT*.03);vec2 z=rot(ro)*g;float d=pol(z,n,R),m=sst(.002,-.002,d);vec3 col=mix(kA,kB,f*.5);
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
     burst: [where they start (0 middle, 1 along the floor, 2 a ring, 3 along the stroke, 4 a flock, 5 the place beside them), speed, spread, gravity, drag, what they are, size, life, how many]
     idle: [what they are, rise, drift, wobble, size, how many] */
  const SH = { mote: 0, streak: 1, petal: 2, shard: 3, leaf: 4, ash: 5, grain: 6, bubble: 7, glint: 8, fleck: 9 };
  const PTS = {
    cuts: { burst: [3, 1.5, .5, -.5, 4, SH.streak, .5, .55, 46], idle: [SH.mote, .01, .02, .5, .45, 8] }, volley: { burst: [3, 1.9, .35, -.35, 3.4, SH.streak, .5, .6, 50], idle: [SH.mote, .012, .03, .4, .45, 9] },
    shatter: { burst: [0, 1.7, 1, -.75, 2.6, SH.shard, 1.15, 1.1, 74], idle: [SH.shard, -.018, .008, .5, .7, 11] }, blaze: { burst: [1, 2.1, .4, .5, 2., SH.mote, .58, 1.05, 170], idle: [SH.mote, .085, .02, 1, .5, 20] },
    tide: { burst: [1, 1.5, .8, -2., 1.2, SH.mote, .50, .85, 150], idle: [SH.bubble, .05, .012, 1, .7, 13] }, bloom: { burst: [2, .95, 1, -.13, 2.4, SH.petal, 1.2, 1.35, 44], idle: [SH.petal, -.045, .03, 1.2, 1.05, 13] },
    gale: { burst: [2, 1.2, .5, .06, 2, SH.leaf, .72, 1.1, 40], idle: [SH.streak, .012, .12, .8, .4, 12] }, thunder: { burst: [0, 1.9, 1, -.9, 3, SH.streak, .55, .5, 70], idle: [SH.glint, .02, .015, .4, .55, 9] },
    orbit: { burst: [2, .7, 1, 0, 3, SH.glint, .8, .9, 34], idle: [SH.mote, .012, .012, .6, .55, 13] }, bind: { burst: [5, .85, 1, -.12, 2.6, SH.streak, .40, .85, 46], idle: [SH.mote, .010, .014, 1, .5, 10] },
    clock: { burst: [2, 1.2, 1, -.35, 3, SH.streak, .42, .55, 46], idle: [SH.glint, .008, .01, .3, .5, 10] }, ink: { burst: [0, 1.05, 1, -.28, 2.3, SH.mote, .60, 1.05, 34], idle: [SH.mote, -.02, .012, 1, .8, 10] },
    stars: { burst: [2, .55, 1, 0, 2.6, SH.glint, 1, 1.1, 38], idle: [SH.glint, .004, .005, .3, .72, 16] }, quake: { burst: [1, 1.75, .65, -2.5, 1, SH.shard, 1.25, 1.05, 70], idle: [SH.ash, .025, .012, .8, .55, 11] },
    roots: { burst: [2, .8, 1, -.18, 2.4, SH.leaf, 1.1, 1.3, 38], idle: [SH.leaf, -.035, .03, 1.1, .9, 10] }, veil: { burst: [0, .6, 1, .05, 2.2, SH.ash, .8, 1.2, 40], idle: [SH.mote, .014, .02, 1.2, .7, 14] },
    prism: { burst: [0, 1.4, .8, 0, 3, SH.glint, .9, .85, 40], idle: [SH.glint, .01, .008, .4, .6, 12] }, swarm: { burst: [4, 1, 1, 0, 1, SH.fleck, 1, 1, 420], idle: [SH.fleck, .01, .05, 1, .8, 26] } };
  /* a champion's weather decides what drifts about afterwards, so two of one family still leave different things in the air */
  const DRIFT = { petals: SH.petal, leaves: SH.leaf, stars: SH.glint, glints: SH.glint, bubbles: SH.bubble, shards: SH.shard, ash: SH.ash, snow: SH.mote, embers: SH.mote, sand: SH.grain };
  const PV = `#define TAU 6.2831853
uniform vec2 kO;uniform float kT,kS,kE,kSeed,kMode;uniform vec4 kP,kQ,kU,kV,kW;uniform vec2 kX;
float hn(float n){n=fract(n*.1031);n*=n+33.33;n*=n+n;return fract(n);}
mat2 R2(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec2 fly(float i,float t,out float lf){float a=hn(i+1.3),b=hn(i*1.7+4.1),c=hn(i*2.3+7.7),sp=kU.y*(.25+1.05*b*b)*(.7+.5*kP.z),k=kV.x,e=(1.-exp(-k*t))/k,bot=max(-kO.y/clamp(uAsp,.62,1.),-.60);vec2 o,v;float w=kU.x;lf=1.;
 if(w>4.5){float an=a*TAU;o=(uAsp>1.1?vec2(-.60,-.09):vec2(0.,-.50))+vec2(cos(an),sin(an))*.17;v=vec2(cos(an),sin(an))*sp;}
 else if(w<.5){float an=a*TAU;o=w<-.5?vec2(cos(an),sin(an))*.012:vec2(0.,-.05)+vec2(cos(an),sin(an))*.05;v=vec2(cos(an),sin(an))*sp;v=mix(v,vec2(cos(kP.x),sin(kP.x))*sp*(1.+(a-.5)*.4)+v*.45,1.-kU.z);}
 else if(w<1.5){float x=(a-.5)*2.;x=x*abs(x);o=vec2(x*1.1,bot+.10+.06*c);v=vec2(x*.8+(c-.5)*.5+cos(kP.x)*.4,1.)*sp*vec2(kU.z*1.3,.95)*(1.15-.45*abs(x));}
 else if(w<2.5){float an=a*TAU;o=vec2(cos(an)*1.1,sin(an)*.8)*(.16+.20*c);v=vec2(cos(an),sin(an))*sp;v=R2(kQ.z*1.3)*v;}
 else{vec2 d=vec2(cos(kP.x),sin(kP.x));o=d*(a-.5)*1.3+vec2(-d.y,d.x)*(c-.5)*.24+vec2(0.,-.05);v=d*sp*(.55+.6*b)+vec2(-d.y,d.x)*(hn(i+9.)-.5)*sp*kU.z*1.5;}
 vec2 p=o+v*e+vec2(0.,kU.w)*t*t*.5;p=R2(kQ.z*.5*(1.-exp(-t*1.5)))*p;p+=.012*vec2(sin(t*5.+a*30.),cos(t*4.+c*30.))*t;return p;}
/* a flock: everything comes in along spirals, closes round the middle at the strike, bursts, and thins out into a loose ring */
vec2 flock(float i,float T,out float lf){float a=hn(i+1.3),b=hn(i*1.7+4.1),c=hn(i*2.3+7.7),sg=kQ.z<0.?-1.:1.,g=floor(a*kP.y),H=T-kS-.05-.06*c;float th=kP.x+g/kP.y*TAU+(b-.5)*.9,in_=clamp(T/(kS+.05),0.,1.),r;
 float r0=1.45+.5*c,r1=.20+.13*b;r=mix(r0,r1,1.-pow(1.-in_,2.4));if(H>0.)r=r1+(.95+.6*kP.z)*(.15+b*b)*(1.-exp(-H*4.6))-.05*H;float w=sg*(2.6*in_*in_*(1.+.6*c)+max(H,0.)*(1.3+1.4*c)*exp(-H*.8));th+=w+.18*sin(T*7.+b*40.);
 vec2 p=vec2(cos(th)*1.18,sin(th)*.86)*r+vec2(0.,-.05);p+=.028*vec2(sin(T*9.+i),cos(T*8.+i*1.7))*(.4+kP.w);lf=sst(0.,.08,T-.05*c)*(1.-sst(.30+.55*b,.62+.55*b,H/(kE-kS)));return p;}
void pt(int n,vec4 r0,vec4 r1,out vec2 pos,out vec2 size,out float rt,out vec4 col){pos=vec2(9.);size=vec2(0.);rt=0.;col=vec4(0.);float i=float(n)+kSeed*37.,z=hn(i*3.1+2.),fr=step(.60,z); float k=clamp(uAsp,.62,1.),al=0.,sz=0.,sh,st=1.;vec2 p,d=vec2(0.,1.);float c=hn(i*5.3+1.);float vK=c,vF=0.;
 if(kMode<.5){sh=kV.y;float t=kT-kS-(kU.x>4.5?.24:0.)-(kU.x<-.5?.02:.10)*hn(i*7.7)*(kU.x>.5?1.6:1.),lf;
  if(kU.x>3.5&&kU.x<4.5){if(kT>kE+.1)return;p=flock(i,kT,lf);vec2 p2=flock(i,kT-.014,lf);d=p-p2;al=lf;sz=.0105*(.55+.9*c);st=1.+min(3.4,length(d)*62.);}
  else{if(t<=0.)return;p=fly(i,t,lf);vec2 p2=fly(i,max(0.,t-.012),lf);d=p-p2;float L=kV.w*(.45+.75*hn(i*9.1));if(t>L)return;al=sst(0.,.03,t)*(1.-sst(L*.45,L,t));sz=.0105*(.45+1.1*c*c);if(sh>.5&&sh<1.5)st=1.+min(14.,length(d)*420.);}
  sz*=kV.z*(1.+.35*kQ.y);}
 else{sh=kW.x;float L=7.+6.*c,ph=kT/L+hn(i*4.7)*9.,cy=floor(ph),t=(ph-cy);float a=hn(i+cy*17.3),b=hn(i*1.9+cy*5.1);vec2 fl=vec2(kW.z*cos(kP.x)+kQ.z*.008,kW.y);p=vec2((a-.5)*2.1,(b-.5)*1.1)+fl*L*(t-.5)*1.+kW.w*.018*vec2(sin(kT*.5+i),cos(kT*.41+i*2.));d=vec2(-.3+.6*c,1.);if(sh>.5&&sh<1.5){d=vec2(cos(kP.x),sin(kP.x));st=9.;}
  if(sh>8.5){float th=i*2.4+kT*.22*(kQ.z<0.?-1.:1.)*(.6+c),r=.30+.26*b;vec2 e=vec2(cos(th)*1.2,sin(th)*.8);p=e*r+.02*vec2(sin(kT+i),cos(kT*1.2+i));d=vec2(-sin(th)*1.2,cos(th)*.8)*(kQ.z<0.?-1.:1.);st=1.7;}
  al=sst(0.,.22,t)*(1.-sst(.72,1.,t))*sst(kE-.5,kE+.8,kT)*(.35+.4*hn(i*8.1));sz=.0072*(.45+c*c)*kX.x;}
 float nr=fr*sst(.60,1.,z);float big=sst(.90,1.,z)*fr*step(-.5,kU.x);sz*=mix(.75,1.25,nr)*(1.+1.6*big);al*=mix(1.,.40,big);vF=big;
 vec2 bp=p-vec2(0.,-.05);bp.y*=bp.y<0.?.62:1.;if(!(kMode<.5&&kU.x<-.5))al*=mix(sst(.10,.30,length(bp)),mix(.25,1.,sst(.07,.20,length(p))),fr);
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
 else{float an=atan(p.y,p.x),q=length(vec2(p.x*.92+.10,p.y*1.45)),ro=.40+.09*sin(an*2.+vK*40.)+.06*sin(an*3.-vK*90.)+.03*sin(an*5.+vK*17.),e=ro-q,tl=exp(-p.y*p.y*30.)*sst(-.98,.1,p.x)*sst(.45,.0,p.x);m=sst(0.,mix(.20,.45,bl),e);c=(mix(vC*.62,h,sst(.04,.36,e)))*m*1.05+vC*tl*.42+vC*exp(-r*r*5.)*.16;c*=sst(1.,.8,r);a=m*.40;}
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
    const w = DRIFT[s.air], k = w == null || sig === "swarm" ? i[0] : w, fall = /snow|petals|leaves|ash/.test(s.air), P = { ...U, kU: q.slice(0, 4), kV: q.slice(4, 8), kW: [k, k !== i[0] && fall ? -.045 : i[1], i[2], i[3]], kX: [i[4] * (k === SH.leaf || k === SH.petal ? 1.15 : 1), 0] };
    if (T < tm.end + .5) o.kit.points("soul-bits", { n: Math.round(q[8] * (.55 + .75 * den) * few), vert: PV, frag: PF }, { ...P, kMode: 0 }, { blend: "over" });
    if (T > tm.end - .5) o.kit.points("soul-bits", { n: Math.round(i[5] * (.7 + .6 * den) * few), vert: PV, frag: PF }, { ...P, kMode: 1 }, { blend: "over" }); }
  /* a small answer in the champion's own matter, for a press inside their page: over in a third of a second, no larger than a thumb. Its shape follows the way their name arrives (NAMES): 0 a nick, 1 a dash,
     2 a knock, 3 something opening, 4 a breath of smoke, 5 a glint */
  const SPARK = `uniform vec3 kA,kB;uniform vec4 kP,kQ;uniform float kT,kPow,kN,kTurn;
vec4 fx(vec2 p0,vec2 uv){vec2 p=(p0-uFace)/(.62+.38*kPow);float t=kT/(.30+.08*kQ.y),r=length(p),o=1.-exp2(-8.*t),fd=sq(max(0.,1.-t)),ag=kP.x+kTurn*2.4;vec3 c=vec3(0.),ht=mix(kA,vec3(1.,.99,.96),.72);
 c+=kA*exp(-r*r*mix(1500.,520.,o))*fd*.55+ht*exp(-r*r*5200.)*exp(-t*7.)*1.3;
 if(kN<.5){for(int i=0;i<2;i++){float f=float(i),k=clamp(t*2.4-f*.45,0.,1.);if(k<=0.)continue;vec2 q=rot(ag+f*1.25)*p;float L=.056-.018*f,x=q.x/L,y=q.y-(.10-.2*f)*x*x*.06,hd=-1.+2.2*(1.-exp2(-7.*k)),w=(.0011+.0022*exp(-k*3.))*max(0.,1.-x*x);c+=(ht*exp(-sq(y/max(w,.0004)))*1.2+kA*exp(-abs(y)*190.)*.32*max(0.,1.-x*x))*sst(hd+.02,hd-.25,x)*step(abs(x),1.)*fd*1.25;}}
 else if(kN<1.5){for(int i=0;i<3;i++){float f=float(i)-1.;vec2 q=rot(kP.x+f*.30)*p;float hd=.012+(.060-.014*abs(f))*o,b=hd-q.x,w=.0020-.0006*abs(f);c+=(ht*exp(-sq(q.y/w))+kA*exp(-abs(q.y)*210.)*.35)*sst(0.,.002,b)*exp(-b*mix(42.,85.,t))*step(0.,q.x)*fd*1.35;}}
 else if(kN<2.5){float R=.010+.038*o,w=mix(.0052,.0010,o);c+=(ht*exp(-sq((r-R)/w))*.8+kA*exp(-max(R-r,0.)*90.)*step(r,R)*.30+kB*exp(-abs(r-R)*150.)*.35)*fd;float a=atan(p.y,p.x)+kTurn,k=floor(a*1.2732)+.5,la=a-k/1.2732,R2=.016+.046*o;c+=ht*exp(-sq(r*sin(la)/.0013))*sst(R2,R2-.004,r)*sst(R2-.018*(1.-t),R2-.004,r)*fd;}
 else if(kN<3.5){for(int j=0;j<2;j++){float f=float(j),n=5.,a=atan(p.y,p.x)-kTurn*.7-f*.628-t*.35,la=a-6.2831853/n*floor(a*n/6.2831853+.5),L=(.030+.020*f)*(1.-exp2(-6.*max(0.,t*1.15-f*.10))),x=r*cos(la)/max(L,1e-3),w=L*.30*pow(max(0.,sin(3.14159*clamp(pow(max(x,0.),.8),0.,1.))),.9),e=w-abs(r*sin(la));vec3 k=mix(kA,kB,f*.7);c+=(k*sst(0.,.002,e)*(.18+.60*x)+mix(k,vec3(1.),.55)*exp(-sq(e/.0012))*.95)*step(x,1.)*step(.02,x)*fd*1.1;}}
 else if(kN<4.5){vec2 q=p*rot(sst(.0,.06,r)*1.6*t)-vec2(0.,.014*t);float l=length(q),n=ns(q*62.+kTurn*3.+vec2(0.,-t*2.2))*.6+ns(q*130.-t*3.)*.4,R=.010+.034*o,d=(l-R+(n-.5)*.030);c+=mix(kA,kB,n)*(exp(-sq(d/mix(.006,.013,t)))*.80*sst(.22,.70,n)+exp(-l*l*900.)*.20)*fd*1.35;}
 else{float g=sst(0.,.22,t)*fd;vec2 q=rot(.4*t+kTurn*.5)*p,b=abs(q);float s1=.020+.030*o;c+=(ht*(exp(-b.y*560.-b.x/s1*2.6)+exp(-b.x*560.-b.y/s1*2.6))*1.5+kB*(exp(-abs(q.x+q.y)*520.-r/s1*4.5)+exp(-abs(q.x-q.y)*520.-r/s1*4.5))*.8)*g*1.6;c+=kA*exp(-sq((r-.044*o)/.0011))*fd*.55;}
 return vec4(c*c*1.9,0.);}`, WAYS = ["cut", "drive", "press", "open", "smoke", "lit"];
  function flick(o){ if (o.layer !== "front") return; const s = of(o.id); if (!s) return; const pw = o.params.power || 1, T = film != null ? film : o.sec, U = uni(s, o.id, o, T, { strike: 0, end: .6 }), q = PTS[s.sig].burst, [x, y] = o.face, r = .075 * pw + .05;
    o.kit.pass("soul-spark", SPARK, { ...U, kPow: pw, kN: WAYS.indexOf(s.name), kTurn: (o.params.turn || 0) * 1.7 % 6.28 }, { blend: "over", box: [x - r, y - r, x + r, y + r] });
    o.kit.points("soul-bits", { n: Math.round(9 * pw + 5), vert: PV, frag: PF }, { ...U, kSeed: U.kSeed + (o.params.turn || 0), kU: [-1, .42 * pw, 1, Math.max(-.5, Math.min(.2, q[3] * .3))], kV: [6.5, q[0] === 4 ? SH.fleck : q[5], q[6] * .42 + .16, .46], kW: [0, 0, 0, 0], kX: [1, 0], kMode: 0 }, { blend: "over" }); }
  let turn = 0;
  function spark(x, y, power = 1){ const s = worn && of(worn); if (!s || !full() || !isFinite(x) || !isFinite(y)) return; const pw = Math.max(.3, Math.min(1.6, power)); if (!lit()) { FX.burst(x, y, 40 * pw, s.a, .5 * pw); return; } turn = (turn + 1) % 97; WORLD.play("soul-spark", { id: s.id, at: { x, y }, face: { x, y }, ms: 620, params: { power: pw, turn } }); }

  /* ----- who is who ----- */
  let DB = {}, worn = null; const memo = new Map();
  /* the world's own weather is one of its fourteen kinds; what an identity calls it decides what drifts close by (DRIFT) */
  const SKY = { ash: "dust", sleet: "snow", smoke: "mist", glints: "stars", shards: "dust" };
  /* how a name arrives, by family: cut in, driven in straight, pressed like metal, opened, come out of smoke, or lit */
  const NAMES = { cuts: "cut", volley: "drive", shatter: "press", blaze: "smoke", tide: "open", bloom: "open", gale: "drive", thunder: "cut", orbit: "lit", bind: "drive", clock: "press", ink: "smoke", stars: "lit", quake: "press", roots: "open", veil: "smoke", prism: "lit", swarm: "smoke" };
  /* a colour light enough to read on Rift's dark ground (7 to 1), still theirs */
  const lum = c => { const [r, g, b] = c.map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const ink = h => { let c = rgb(h), n = 0; while ((lum(c) + .05) / .0575 < 7 && n++ < 24) c = c.map(v => v + (1 - v) * .08); return "#" + c.map(v => Math.round(v * 255).toString(16).padStart(2, "0")).join(""); };
  function of(id){ let s = memo.get(id); if (s) return s; const d = DB[id]; if (!d) return null; const ms = timing(d.p[5]).end * 1000; s = { id, realm: d.realm, air: d.weather[0], weather: { kind: SKY[d.weather[0]] || d.weather[0], amount: d.weather[1] }, sig: d.sig, p: d.p, weight: d.p[5], a: d.a, b: d.b, ink: ink(d.a), mood: d.mood, name: NAMES[d.sig], params: { ms } }; memo.set(id, s); return s; }

  /* ----- the page wears them: three colours and a realm on :root while a champion is open ----- */
  const PW = document.getElementById("panelWrap"); function wear(id = mode === "champ" && current || null){ const s = id && of(id); if (worn === (s ? id : null)) return; worn = s ? id : null; const S = R.style; if (!s) { for (const k of ["a", "b", "ink"]) S.removeProperty("--soul-" + k); PW.style.removeProperty("--sink"); delete R.dataset.realm; delete R.dataset.soul; return; } S.setProperty("--soul-a", s.a); S.setProperty("--soul-b", s.b); S.setProperty("--soul-ink", s.ink); PW.style.setProperty("--sink", s.ink); /* what the page itself wears stands on the panel, so only the panel is worked out again */ R.dataset.realm = s.realm; R.dataset.soul = s.sig; }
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
