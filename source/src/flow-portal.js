/* ===== Portals: how one place becomes another =====
   A champion's page and the five main tabs open through one shader, flow-portal's gate. The gate is a sheet of light that covers the screen, lets the page change behind it and burns away. What
   makes each one itself is only the shape of its front (a number, uM): 0 a champion: the hexagons round your press light one after another and each turns into a piece of the picture, which later burns away
   from the portrait outwards; 1 Champions: the logo's cut, tiled; 2 Counters: shards; 3 Duos: two lights that meet; 4 In game: an iris; 5 Stats: rising banners.
   fx.js asks for one (PORTAL.scene, PORTAL.tab) where it used to slide a panel across. Without a graphics chip both return null and the panel slides as before, so nothing depends on this.
   A front is drawn from the page's own clock, so the page is only rebuilt while the gate covers everything and stands still. */
const PORTAL = (() => {
  const FRAG = GLX.LIB + `uniform sampler2D uTex;uniform vec2 uR,uO,uX,uTS;uniform float uM,uIn,uOut,uT,uL,uD,uG;uniform vec3 uA,uB;
vec3 pic(vec2 uv){float a=uR.x/uR.y,b=uTS.x/uTS.y;vec2 s=a>b?vec2(1.,b/a):vec2(a/b,1.);vec2 o=(1.-s)*vec2(.5,.25);vec2 t=vec2(uv.x,1.-uv.y)*s+o;return texture2D(uTex,clamp(t,.001,.999)).rgb;}
float front(vec2 uv,vec2 p,vec2 o,float dir,float leave){
 float n=fbm(p*3.2+uT*.25);
 if(uM<.5)return length(p-o)*.62+(n-.5)*.42;
 if(uM<1.5){vec4 h=hexa(p*9.);vec2 c=hexc(h.zw)/9.;float x=(c.x/(uR.x/uR.y)*dir+.5);return (x+c.y*.32*dir)*.72+.12+h1(h.zw)*.13+hexd(h.xy)*.10;}
 if(uM<2.5){float x=uv.x*dir+(dir<0.?1.:0.);float y6=(uv.y+uv.x*.35)*6.,k=floor(y6),g6=fract(y6)-.5,s=abs(g6);return x*.62+mix(h1(vec2(k,3.)),h1(vec2(k+sign(g6),3.)),.5*sst(.3,.5,s))*.26+s*.30+(n-.5)*.05;}
 if(uM<3.5){float x=leave>.5?abs(uv.x-.5)*2.:1.-abs(uv.x-.5)*2.;return x*.80+(n-.5)*.34+.10*sin(uv.y*9.+uT*3.)*.5+.05;}
 if(uM<4.5){vec2 q=p-o*(1.-leave);float d=hexd(q);return (leave>.5?d*.95:max(0.,.98-d*.95))+(n-.5)*.025;}
 float c=floor(uv.x*(uR.x>uR.y?12.:6.)),y=leave>.5?uv.y:uv.y;return y*.66+h1(vec2(c,1.))*.24+abs(fract(uv.x*(uR.x>uR.y?12.:6.))-.5)*.07;}
void main(){
 vec2 uv=gl_FragCoord.xy/uR;float asp=uR.x/uR.y;vec2 p=(uv-.5)*vec2(asp,1.),o=(uO-.5)*vec2(asp,1.),x=(uX-.5)*vec2(asp,1.);
 if(uM>5.5&&uM<6.5){ /* the versus screen: two currents, yours from below and theirs from above, grinding against each other along one line of lightning. uIn is how hard they meet */
  float n1=fbm(p*vec2(1.8,2.6)+vec2(uT*.5,uT*.22)),n9=fbm(p*vec2(5.,3.)+vec2(-uT*1.1,uT*.4)),j=(n1-.5)*.20+(n9-.5)*.07,s=p.y+j*(.35+.65*uIn),b=step(s,0.);float m=fbm(p*2.2+n1*2.+vec2(uT*.3,b>0.?-uT*.5:uT*.5));vec3 side=mix(uB,uA,b),c=mix(vec3(.020,.010,.028),vec3(.006,.026,.050),b);
  c+=side*sst(.34,.9,m)*.30+side*pow(1.-abs(2.*m-1.),16.)*.42;vec4 h=hexa(p*8.);c+=side*sst(.465,.5,hexd(h.xy))*.12;float l=abs(s),pw=.35+.65*uIn;c+=side*exp(-l*9.)*.55*pw+mix(side,vec3(1.),.8)*exp(-l*(110.-50.*uIn))*1.3*pw;
  float arc=pow(1.-abs(2.*fbm(vec2(p.x*4.+uT*2.,p.y*7.-uT*1.7))-1.),26.)*exp(-l*7.);c+=mix(side,vec3(1.),.6)*arc*1.1*uIn;c*=1.-.45*sst(.5,1.2,length(p*vec2(1./asp*1.5,1.)));
  float k=1.;if(uOut>0.){k=sst(uOut*.9-.02,uOut*.9+.02,l);c+=side*exp(-max(l-uOut*.9,0.)*20.);k*=1.-sst(.9,1.,uOut);}k*=sst(0.,.12,uIn+.12);c=min(c,vec3(1.));gl_FragColor=vec4(c*k,k);return;}
 if(uOut>0.){float d0=uM<.5?front(uv,p,x,1.,1.):front(uv,p,x,uD,1.);if(d0-(uOut*(uM<.5?1.62:1.30)-.10)<-.25){gl_FragColor=vec4(0.);return;}} /* nothing of it left here: the cheapest pixel is the one not worked out */
 else if(uM>.5){if(uIn*1.26-front(uv,p,o,uD,0.)<-.25){gl_FragColor=vec4(0.);return;}}
 else{vec4 h0=hexa(p*uL);if(length(hexc(h0.zw)/uL-o)/length(vec2(asp*.5+abs(o.x),.5+abs(o.y)))*.74+h1(h0.zw*.71)*.10-uIn>.2){gl_FragColor=vec4(0.);return;}}
 vec3 col;float a=1.;float n2=fbm(p*2.+vec2(uT*.2,-uT*.16)+fbm(p*1.4-uT*.1)*1.5);vec3 A=uM>2.5&&uM<3.5?mix(uA,uB,sst(.44,.56,uv.x)):uA,hot=mix(A,vec3(1.),.72); /* Duos: each light has its own colour */
 if(uM<.5){
  float sc=uL;vec4 h=hexa(p*sc);vec2 c=hexc(h.zw)/sc;float far=length(vec2(asp*.5+abs(o.x),.5+abs(o.y)));float at=length(c-o)/far*.74+h1(h.zw*.71)*.10;
  float k=clamp((uIn-at)/.16,0.,1.);k=k*k*(3.-2.*k);float e=hexd(h.xy)*2.;
  vec2 lens=h.xy/sc*(1.-k)*.55;float seen=sst(e-.05,e+.05,k*1.12);
  float sp=.0035*(1.-k)+.0008;vec2 zu=uv-lens*vec2(1./asp,1.);
  vec3 mid=pic(zu),im=vec3(pic(zu+vec2(sp,0.)).r,mid.g,pic(zu-vec2(sp,0.)).b);vec2 px=1.1/uTS;vec3 soft=(pic(zu+px)+pic(zu-px)+pic(zu+vec2(px.x,-px.y))+pic(zu-vec2(px.x,-px.y)))*.25;im=max(im+(mid-soft)*.85,0.); /* the art is 1280 wide at most: its edges are drawn crisper on bigger screens */
  if(uG!=0.){float an=atan(p.y,p.x),l=length(p);vec2 dn=p/(l+1e-3);float ray=pow(.5+.5*sin(an*(uG>0.?11.:5.)+uT*.35+fbm(dn*1.7+uT*.12)*6.),3.);
   if(uG>0.){im=im*.80+uA*ray*exp(-l*1.5)*.62*uIn*sst(.03,.24,l)+uA*exp(-l*4.5)*.38;vec2 gm=p*13.;gm.y-=uT*1.1;gm.x+=sin(uT*.8+floor(gm.y)*2.)*.35;vec2 gc=floor(gm),gf=fract(gm)-.5;float gk=h1(gc+2.);im+=step(.66,gk)*mix(uA,vec3(1.),.45)*sst(.055+.05*gk,0.,length(gf-(vec2(h1(gc+3.),h1(gc+5.))-.5)*.6))*(.5+.5*sin(uT*3.+gk*40.));}
   else{float g=dot(im,vec3(.3,.55,.15));im=mix(vec3(g),im,.32)*vec3(.82,.70,.76);im+=uA*pow(1.-abs(2.*fbm(p*3.1+fbm(p*2.-uT*.08))-1.),22.)*.75*sst(.12,.7,l);im*=1.-.35*sst(.3,1.,l);}}
  im*=1.-.42*sst(.5,1.,dot(im,vec3(.2126,.7152,.0722))); /* white art would hit like a flash in a dark app */
  float vg=sst(.45,1.15,length((uv-vec2(.5,.62))*vec2(1.15,1.35)))*.72;im=mix(im,vec3(.008,.027,.063),vg);im=mix(im,vec3(.008,.027,.063),sst(.5,.03,uv.y)*.86);
  float vein=pow(1.-abs(2.*n2-1.),14.);im+=(uA*vein*.40+uB*pow(1.-abs(2.*fbm(p*2.6-uT*.18)-1.),18.)*.30)*sst(.30,.95,length(p*vec2(1./asp*1.6,1.5)));
  float rim=sst(.10,0.,abs(e-k*1.12))*(1.-k)*step(.001,k);float edge=sst(.90,1.,e)*(1.-sst(.75,1.,uIn-at*.2))*step(.001,k);
  float flash=(1.-k)*sst(0.,.25,k);
  col=mix(vec3(.006,.022,.055),im,seen);col+=uA*flash*.75*seen+hot*rim*1.15+uA*edge*.8*(1.-k*.8);
  float ahead=sst(.20,0.,at-uIn)*step(uIn,at);
  a=max(k>0.?max(seen,.90*k):0.,ahead*.5);if(k<=0.)col=uA*sst(.86,1.,e)*ahead*.9+vec3(.004,.016,.04)*ahead;a=mix(a,1.,sst(.97,1.,uIn));if(uIn>=.999)col=im;
 }else{
  float d=front(uv,p,o,uD,0.);float w=uIn*1.26-d;a=sst(0.,.012,w);
  vec4 h=hexa(p*7.+vec2(uT*.15,0.));float e=hexd(h.xy),ln=sst(.465,.5,e);
  vec3 base=mix(vec3(.018,.050,.115),vec3(.010,.028,.070),uv.y);float r1=sst(.35,.8,n2);
  col=base+A*r1*.13+uB*(1.-r1)*.06+A*pow(1.-abs(2.*n2-1.),16.)*.34+mix(uB,A,uv.x)*ln*.13;
  float g=exp(-max(w,0.)*17.),core=exp(-max(w,0.)*90.);col+=A*g*.62+hot*core*1.05;
  float halo=exp(-max(-w,0.)*26.)*(1.-a);col=mix(col,A,1.-a);a=max(a,halo*.55*step(.001,uIn));if(uIn>=.999)a=1.;
 }
 if(uOut>0.){
  float d=uM<.5?front(uv,p,x,1.,1.):front(uv,p,x,-uD>0.?1.:-1.,1.);if(uM>.5&&uM<2.5)d=front(uv,p,x,uD,1.);
  float w=d-(uOut*(uM<.5?1.62:1.30)-.10);float live=sst(0.,.010,w);
  float g=exp(-max(w,0.)*(uM<.5?20.:15.)),core=exp(-max(w,0.)*85.);
  if(uM<.5){col=mix(col,col*vec3(.25,.22,.3),g*.7);}
  col+=A*g*.95+hot*core*1.25;
  vec2 ap=p*46.+vec2(uOut*3.,-uOut*9.)+(n2-.5)*5.,ac=floor(ap),af=fract(ap)-.5;float cell=h1(ac+2.3);float ash=step(.80,cell)*sst(.10+.16*(cell-.8)*5.,0.,length(af-(vec2(h1(ac+5.),h1(ac+9.))-.5)*.5))*sst(-.15,-.005,w)*(1.-live);
  float halo=exp(-max(-w,0.)*24.)*.45;float al=max(live,max(halo,ash*.9));col=mix(mix(A,hot,min(1.,ash*1.6)),col,live);a*=al;a*=1.-sst(.93,1.,uOut);
 }
 col=min(col,vec3(1.));gl_FragColor=vec4(col*a,a);
}`;
  let fin = null, cv = null, K = null, failed = false, job = null, owner = 0, clock = 0; const st = { in: 0, out: 0 };
  function kit(){ if (failed) return null; if (K) return K; /* asking K.dead here would wait for the shader */ cv = document.createElement("canvas"); cv.className = "pt-cv"; cv.setAttribute("aria-hidden", "true"); K = GLX.make(cv, FRAG, { alpha: true }); if (!K) failed = true; else { K.onback = () => { tex = null; }; } return K; }
  let tex = null, blank = null;
  const cap = () => Math.min(dpr(), Math.sqrt([6e5, 11e5, 84e5][GLX.tier()] / (innerWidth * innerHeight))), dpr = () => Math.min(2, devicePixelRatio || 1);
  function fit(k = 1){ const s = cap() * k; K.size(Math.max(2, Math.round(innerWidth * s)), Math.max(2, Math.round(innerHeight * s))); }
  function load(img, id){ const gl = K.gl; if (tex && tex.id === id) { gl.bindTexture(gl.TEXTURE_2D, tex.t); return true; } let t = null; try { if (tex) gl.deleteTexture(tex.t); tex = null; t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); tex = { id, t }; return true; } catch { if (t) gl.deleteTexture(t); tex = null; return false; } }
  const ez = { out: k => 1 - (1 - k) ** 1.6, io: k => k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2, lin: k => k };
  /* one gate at a time: whoever opened the last one owns the canvas, and an older one that is still running lets go */
  function gate(host, m, from, a, b, dir, glory = 0){
    const me = ++owner, u = r => r ? [r.x / innerWidth, 1 - r.y / innerHeight] : [.5, .5], mine = () => me === owner && cv.isConnected && !K.dead; st.in = st.out = 0; if (job) job(); if (fin) fin(); let to = from, run = null, last = FLOW.now(), was = last; host.append(cv); cv.style.pointerEvents = "none";
    K.set("uR", cv.width, cv.height); K.set("uM", m); K.set("uD", dir || 1); K.set("uG", glory); K.set("uA", ...a); K.set("uB", ...b); K.set("uTS", tex ? tex.w || 16 : 16, tex ? tex.h || 9 : 9); K.set("uL", innerWidth < 900 ? 9 : 7.5);
    const paint = () => { K.set("uO", ...u(from)); K.set("uX", ...u(to)); K.set("uIn", st.in); K.set("uOut", st.out); K.set("uT", clock % 600); K.draw(); };
    job = FLOW.job(t => { if (!mine()) { if (run) { const f = run.done; run = null; f(); } return false; } clock += Math.min(50, t - last) / 1000; last = t; const d = t - was; was = t; if (run) { run.at += run.t0 ? Math.min(d, 40) : 0; if (!run.t0) run.t0 = t; const k = t - run.t0 > run.ms * 2.2 ? 1 : Math.min(1, run.at / run.ms); st[run.k] = run.e(k); if (k >= 1) { const f = run.done; run = null; paint(); f(); return; } } paint(); });
    fin = () => { if (run) { const f = run.done; run = null; f(); } }; /* a gate that is replaced still reports that it is over, so whoever waits for it can clean up */
    /* the first frame after a long pause (the page being built) must not swallow the start of a movement, so each starts from its own first frame, and one late frame counts as a short one (never more than about twice the time in all) */
    const go = (k, ms, e) => new Promise(done => { if (!mine()) { done(); return; } if (run) run.done(); run = { k, ms, e, t0: 0, at: 0, done }; }); paint();
    return { in: ms => go("in", ms, ez.out), out: (ms, at) => { if (at) to = at; return go("out", ms, ez.io); }, full(){ if (!mine()) return; if (run && run.k === "in") { const f = run.done; run = null; f(); } st.in = 1; paint(); }, get alive(){ return mine(); }, drop(){ if (me === owner) { owner++; if (cv.isConnected && cv.parentNode === host) cv.remove(); } } };
  }
  /* may the gate open now? Only at full motion, on a graphics chip, and once its shader is ready (it is compiled while Rift is idle, never at the press) */
  let gone = Date.now() - store.get("rcs.nogate", 0) < 7 * 864e5; const can = () => !gone && FLOW.lv() === 2 && GLX.able() && kit() && K.ready() && !K.dead;
  /* a champion: the picture comes through the lattice from where you pressed */
  function scene(host, img, id, from, cols, glory){ const iw = img && (img.naturalWidth || img.width), ih = img && (img.naturalHeight || img.height); if (!can() || !iw) return null; fit(); if (!load(img, id)) return null; tex.w = iw; tex.h = ih; return gate(host, 0, from || { x: innerWidth / 2, y: innerHeight / 2 }, ...cols, 1, glory); }
  /* the versus screen's backdrop. in() is the clash itself */
  function clash(host, a, b){ if (!can()) return null; fit(.8); return gate(host, 6, null, GLX.rgb(a), GLX.rgb(b), 1); }
  const FACE = { champ: [1, "#12DCCB", "#D9B972"], counter: [2, "#FF5C78", "#7C3BD8"], duo: [3, "#2BE3D2", "#FF7FB0"], game: [4, "#E3BE72", "#12A8DC"], games: [5, "#5B93FF", "#9C7BFF"] };
  /* a main tab: its own front, its own two colours */
  function tab(want, dir, from){ if (!can()) return null; const F = FACE[want]; if (!F) return null; const e = document.createElement("div"); e.className = "pt-tab"; e.dataset.to = want; document.getElementById("fx").append(e); fit(GLX.tier() === 2 ? 1 : .7); const g = gate(e, F[0], from || { x: innerWidth / 2, y: innerHeight / 2 }, GLX.rgb(F[1]), GLX.rgb(F[2]), dir); g.el = e; return g; }
  /* a computer that couldn't keep up with them gets the sliding panels for a week. False if they weren't in use */
  function tire(){ if (gone || !K) return false; gone = true; store.set("rcs.nogate", Date.now()); return true; }
  /* the picture, unpacked away from the page's own work, so handing it to the graphics chip takes no time when the gate opens */
  function ready(m){ if (m.bmp || !window.createImageBitmap || FLOW.lv() !== 2 || !GLX.able()) return; fetch(m.i.src).then(r => r.blob()).then(b => createImageBitmap(b, { premultiplyAlpha: "none", colorSpaceConversion: "none" })).then(b => { m.bmp = b; }, () => {}); }
  /* made ready while nothing is happening, after the world itself */
  const warm = () => { if (FLOW.lv() === 2 && GLX.able()) ("requestIdleCallback" in window ? requestIdleCallback : setTimeout)(() => { if (!kit()) return; let n = 0; const go = () => { if (K.ready()) { if (!K.dead && !cv.isConnected) { K.size(2, 2); K.draw(); } } else if (n++ < 80) setTimeout(go, 80); }; go(); }, { timeout: 3000 }); }; setTimeout(warm, 2600);
  return { scene, tab, tire, ready, clash, can, get canvas(){ return cv; } };
})();
