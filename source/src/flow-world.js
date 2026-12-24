/* ===== WORLD: the Fracture, a place behind the app =====
   One WebGL2 canvas. It takes a still painting (colour + depth + light mask) and stands you in it: the camera moves, fog drifts between the stones, water answers, weather falls at real depth, and a
   champion's own picture is melted into it. Without WebGL2, with motion on Light or Off, or in high contrast, flow-world.css shows the same painting still, so nothing may depend on this being on.

   ----- what other files use -----
   WORLD.on / .tier (2 a card of its own or Apple M, 1 a chip built in, 0 a phone) / .canvas / .at ({place, champ, stage} you are in or on the way to)
   WORLD.place(id, {from:{x,y}, kind:"travel"|"cut"|"fade", dir:1|-1}) -> Promise       from: a screen point in CSS px. dir is worked out from the tab order when left out
   WORLD.champ(id, {via:"signature"|"travel"|"fade"|"cut", at:{x,y}, stage:"page"|"hall", sig:"name", ms}) -> Promise      stage "page": their realm. "hall": they stand in the hall, the painting stays; it is a guest, so it is let be while a tab or a page is on its way or a page is open
   WORLD.preload(id)       the picture, the realm and the signature's programs, made ready while nothing happens
   WORLD.frame({x, y, zoom, dim, blur, shift, floor})     every one is optional, all move on springs, null puts one back to its default. place() and a new champ() reset it, so call it after them
       x, y -1..1 where the camera stands (0 the middle) · zoom 1 the champion's picture at its normal size · dim 0..1 · blur 0..1 · shift {x,y} the screen point (CSS px) their face sits on
       ground [{x, y, w, h, amt, soft}, ...] up to ten boxes (CSS px in the window as it is with the page at its top; they move with the scroll) where words are read. Inside, the light is held under what reading
         needs (from amt .5 up: WCAG AA for light text over any picture). All boxes become one shadow with a wide, torn rim, in the place's own dark colour; soft only makes it wider. The rest of the picture keeps its light. Left out on a
         champion's page, the world measures the page's own words; pass [] for none. WORLD.letters(el) gives the box round the letters in an element, which is what a box should be: a title's block is as wide
         as the page, and a picture behind the empty part of it would go dark for nothing
       floor {y, amt} below this part of the screen (0 top .. 1 bottom) the picture sinks into dark ground, for reading · side {x, amt} the same from the left edge to x
   WORLD.pulse(x, y, power, color) · WORLD.light(color, power, ms) · WORLD.weather(kind|null, amount) null = the place's own · WORLD.mood({grade:{sat, gain, tint:[r,g,b]}})
       kinds: none dust embers snow rain petals leaves sand sparks stars spores mist motes bubbles
   events on window: "world:ready", "world:arrive" with detail {place, champ, stage}

   ----- signatures: WORLD.sig(name, fn, {ms, keep}) -----
   fn(o) is called twice a frame while a champion arrives: once with o.layer "back" (after the realm, behind their picture) and once with "front" (over it). o is the same object every time, so don't keep it.
     o.gl, o.kit, o.layer, o.t 0..1 (how far along), o.sec (seconds since it began), o.ms, o.params (what SOUL gave)
     o.at [x, y] where it began, o.face [x, y] their face, both in p space (below); o.colors {a, b, hot} linear [r,g,b] triples; o.tex {art, noise, depth, map} WebGL textures
     o.art [x0, y0, x1, y1] the box their picture fills, in p space
   keep: true leaves a trace: after ms the promise resolves as usual, but fn goes on being called (o.t stays 1, o.sec counts on, o.kept is true) until place(), champ() or turning motion down clears it. One trace at a
   time; playing again for the same champion replaces it. It doesn't keep the world awake, and it is the first thing to go on a computer that can't keep up, so keep it cheap (one small boxed pass or one
   points call a layer) and never let anything depend on it.
   Everything is drawn into the scene itself (linear light, HDR): 1 is white paper, 2 to 8 glows and blooms by itself. Don't clear, don't bind framebuffers; leave blending to the kit.
   p space: the middle of the screen is 0,0; y goes up from -.5 to .5; x from -asp/2 to asp/2. One unit is the screen's height, so a circle is round on every screen.

   o.kit.pass(key, frag, uniforms, {blend, box})          one full-screen pass. key names the program (compiled once), so keep it the same and change only uniforms
       frag must define   vec4 fx(vec2 p, vec2 uv)        and returns light with premultiplied alpha
       blend "add" (default, alpha ignored) | "over" | "mul" (darkens: returns what to multiply by)      box [x0,y0,x1,y1] in p space: only that part is worked out. Use it, it's free speed
   o.kit.points(key, {n, vert, frag}, uniforms, {blend})  n quads on the graphics chip (n is cut down by itself on small chips). No state: say where number i is at time uP and it is there
       vert must define   void pt(int i, vec4 r, vec4 r2, out vec2 pos, out vec2 size, out float rot, out vec4 col)      r, r2: eight random numbers 0..1 that belong to i; pos and size in p space
       frag must define   vec4 dot4(vec2 q, vec4 col)     q runs -1..1 over the quad. Leave frag out for a soft round dot
   uniforms: { uName: number | [2,3 or 4 numbers] | {tex: WebGLTexture} }. Declare your own in frag/vert. Always there, never declare them:
       uP progress 0..1 · uS seconds since it began · uT the world's clock · uAsp · uAt · uFace · uArt (box) · uA uB uHot colours (vec3) · uN noise texture · uD the scene's map (r depth 1 near, g light)
       uRgb their picture: vec3 art(vec2 p) samples it where it stands on the screen, never warped
   shader library: sq(x) x*x · sst(a,b,x) smoothstep that never breaks · h1(vec2) h4(float) hashes · ns(p) fbm(p) noise worked out · nz(p) four ready noises in one look (r soft clouds, g finer clouds, b veins 0..1
       peaks thin, a cells), period 1, so nz(p*.3) is large · ridge(x,k) thin line where x is .5 · rot(a) mat2 · seg(p,a,b) distance to a line · seamx(y,t) the seam's bend · dep(p) the scene's depth under p
       ez(a,b,x) ramp 0..1 between a and b, eased · bump(a,b,c,x) up from a to b, down to c
   o.kit.k(a, b) the same ramp of o.t in JavaScript · o.kit.tier · o.kit.asp · o.kit.lerp(a,b,k)
   While a signature that isn't kept runs on a champion's page the dark ground for reading steps back by itself, and returns the moment the page can be read.
   Budgets: at most 3 passes and 2 points calls a layer; loops up to 6. Try one alone: node test/sig.js Annie fire --file my-sig.js  (a film strip in one picture, see that file).

   Example:
   WORLD.sig("ring", o => {
     if (o.layer === "back") o.kit.pass("ring", `vec4 fx(vec2 p, vec2 uv){float d=abs(length(p-uFace)-uP*.9);return vec4(mix(uA,uHot,sst(.02,0.,d))*exp(-d*30.)*3.*(1.-uP),0.);}`);
     else o.kit.points("ringp", { n: 200, vert: `void pt(int i, vec4 r, vec4 r2, out vec2 pos, out vec2 size, out float rot, out vec4 col){float a=r.x*6.283;pos=uFace+vec2(cos(a),sin(a))*(.1+uP*r.y);size=vec2(.004+.006*r.z);rot=0.;col=vec4(uB*4.*(1.-uP),0.);}` });
   });

   WORLD.play(name, {at, face, a, b, params, ms}) -> Promise    runs a signature on its own over whatever is there (Victory, a rune, a test) */
const WORLD = (() => {
  const R = document.documentElement, $ = q => document.querySelector(q), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
  const ls = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const TABS = { champ: "hall", counter: "counter", duo: "duo", game: "game", games: "stats" }, ORDER = ["hall", "counter", "duo", "game", "stats"];

  /* slice: the part a phone held upright looks at (0 left .. 1 right), when it isn't where the light is; world.json can say so too (phone).
     ----- what each place is made of besides its painting: fog (colour, how thick), the colour of its light, its weather, and a light touch of grading. Colours are linear light ----- */
  /* dk: the colour of shade there, when it isn't the fog's */
  const K = (fog, d, lc, w, amt, o = {}) => ({ fog, d, lc, w, amt, sat: 1, gain: 1, em: 1.2, ...o });
  const PLACES = { /* fog and light are measured from the paintings: the air far away, and the glow round the seam */
    hall: K([.012, .046, .068], .55, [.55, .96, 1], "motes", .5), counter: K([.052, .040, .058], .55, [1, .84, .80], "embers", .45, { slice: .5 }), duo: K([.085, .062, .098], .75, [1, .76, .84], "motes", .45, { slice: .5 }),
    game: K([.012, .046, .028], .45, [.62, 1, .82], "motes", .3), stats: K([.013, .016, .062], .35, [.70, .74, 1], "stars", .5),
    ember: K([.100, .026, .007], .55, [1, .56, .24], "embers", .8, { slice: .33 }), frost: K([.022, .058, .086], .55, [.66, .93, 1], "snow", .75, { slice: .32 }), storm: K([.050, .070, .118], .75, [.78, .87, 1], "rain", .8), grove: K([.030, .052, .020], .65, [.82, 1, .60], "spores", .6, { slice: .33 }),
    dune: K([.200, .092, .030], .55, [1, .74, .44], "sand", .7, { slice: .32 }), deep: K([.003, .060, .072], .75, [.40, .96, 1], "bubbles", .5, { slice: .33 }), mist: K([.050, .078, .068], 1, [.88, 1, .95], "mist", .8, { slice: .34, lean: .40 }), astral: K([.044, .034, .092], .40, [.88, .82, 1], "stars", .7, { slice: .30 }),
    shade: K([.052, .008, .044], .65, [1, .46, .88], "dust", .6, { slice: .31 }), forge: K([.078, .038, .014], .55, [1, .70, .40], "sparks", .6), bloom: K([.062, .036, .080], .50, [.98, .90, 1], "petals", .7, { slice: .40 }), dawn: K([.190, .165, .150], .40, [1, .91, .78], "motes", .55, { slice: .29, gain: .92, dk: [.30, .42, .85] }) };
  /* until SOUL says who somebody is, their combo replay's material picks a realm close to it */
  const MOT = { fire: "ember", blood: "shade", sword: "dawn", steel: "forge", ice: "frost", frost: "frost", storm: "storm", bolt: "storm", spark: "storm", thorn: "grove", leaf: "grove", sand: "dune", stone: "dune", water: "deep", tide: "deep", ghost: "mist", shadow: "shade", void: "astral", star: "astral", arcane: "astral", gear: "forge", tech: "forge", gun: "forge", petal: "bloom", heart: "bloom", light: "dawn", holy: "dawn" };
  const hueRealm = c => { const [r, g, b] = c, hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo; if (d < .18) return "mist"; const h = hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4; return h < .55 || h > 5.7 ? "ember" : h < 1.05 ? "dawn" : h < 2.4 ? "grove" : h < 3.15 ? "deep" : h < 3.7 ? "storm" : h < 4.7 ? "astral" : "bloom"; };
  const GOLDL = [.85, .63, .25];
  function who(id){ let s = null; try { s = typeof SOUL !== "undefined" && SOUL && SOUL.of ? SOUL.of(id) : null; } catch {} const T = (typeof AETHER !== "undefined" && AETHER.theme(id)) || [[.07, .86, .8], [.85, .72, .45]], M = typeof CFX !== "undefined" && CFX.THEMES[id], col = c => c == null ? null : Array.isArray(c) ? (Math.max(...c) > 1 ? c.map(v => v / 255) : c) : GLX.rgb(c);
    return { realm: s && PLACES[s.realm] ? s.realm : M && MOT[M.m] || hueRealm(T[0]), weather: s && s.weather, sig: s && s.sig, a: s && col(s.a) || T[0], b: s && col(s.b) || T[1], params: s && s.params || {} }; }

  /* ================================================================ shaders ================================================================
     Colours are kept as light: a picture's value squared (its own gamma, near enough, and an exact way there and back). s is the screen with y down, 0..1; q is a place in the painting, y down as well. */
  const HEAD = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
float sq(float x){return x*x;}
float sst(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
float ez(float a,float b,float x){return sst(a,b,x);}
float bump(float a,float b,float c,float x){return sst(a,b,x)*(1.-sst(b,c,x));}
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float h4(float n){uint x=uint(n)*1597334677u;x=(x^(x>>15))*3812015801u;x^=x>>14;return float(x&0xffffffu)/16777216.;}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float ridge(float x,float k){return pow(clamp(1.-abs(2.*x-1.),0.,1.),k);}
float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/max(dot(d,d),1e-6),0.,1.));}
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec3 sq3(vec3 c){return c*c;}
`, NZ = `uniform sampler2D uN;
vec4 nz(vec2 p){vec2 x=p*256.+.5,i=floor(x),f=x-i;f=f*f*(3.-2.*f);return textureLod(uN,(i+f-.5)/256.,0.);}
`;
  const NB = [10, 16, 16]; /* how many boxes of words a picture can be held dark behind */
  const VERT = `#version 300 es
precision highp float;layout(location=0) in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
  /* HDR scene light goes out as it is; on a chip that can only draw 8 bits it is folded so 0..4 fits and the darks keep their steps */
  const enc = h => h ? "vec3 enc(vec3 c){return min(max(c,0.),vec3(60.));}\nvec3 dec(vec3 c){return c;}\n" : "vec3 enc(vec3 c){return sqrt(clamp(c*.25,0.,1.));}\nvec3 dec(vec3 c){return c*c*4.;}\n";
  /* the seam: a thin tear, slightly bent. uSa: where (s space), half width, light · uSb: bend, tilt, half length, seed. Below 0 is inside. cover() says how much of the inside is open here, uSide which side this
     picture is on: 0 everywhere, 1 inside, -1 outside. uMelt instead lets one picture dissolve into the other through noise */
  const SEAM = `uniform vec4 uSa,uSb;uniform vec3 uMode;uniform float uAsp,uT; /* uMode: side, melt 0..1 (or -1), unused */
float seamx(float y,float t){return sin(y*2.3+uSb.w*6.)*.5+.55*sin(y*5.1-uSb.w*9.)*.35;}
float seamd(vec2 s){vec2 p=(s-uSa.xy)*vec2(uAsp,1.);p.x+=p.y*uSb.y;float len=max(uSb.z,1e-3),y=p.y/len;vec4 n=nz(vec2(p.y*.21+uSb.w,uT*.021)),m=nz(vec2(p.y*.93-uSb.w,p.x*.12+uT*.05));
 float x=p.x-uSb.x*seamx(p.y,uT)-(n.x-.5)*.10*min(1.,uSa.z*5.+.35)-(m.y-.5)*.034*min(1.,uSa.z*3.+.22);float w=uSa.z*max(0.,1.-y*y);return abs(x)-w+max(0.,abs(y)-1.)*len;}
float cover(vec2 s){if(uMode.y>=0.){float n=nz(vec2(s.x*uAsp,s.y)*.33+.17).x*.75+nz(vec2(s.x*uAsp,s.y)*1.3).y*.25;return sst(0.,.30,uMode.y*1.30-n);}return uSa.z<=0.?0.:1.-sst(-.007,0.,seamd(s));}
float side(vec2 s){return uMode.x==0.?1.:uMode.x>0.?cover(s):(cover(s)>.996?0.:1.);}
`;
  /* four noises that tile, worked out once on the graphics chip: r soft clouds, g finer clouds, b veins, a cells */
  const F_NOISE = `out vec4 o;
float hp(vec2 i,float per,float k){i=mod(i,per);return h1(i*1.013+k*7.31+.5);}
float vn(vec2 p,float per,float k){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hp(i,per,k),hp(i+vec2(1,0),per,k),f.x),mix(hp(i+vec2(0,1),per,k),hp(i+vec2(1,1),per,k),f.x),f.y);}
float f5(vec2 u,float per,float k){float a=.5,s=0.,w=0.;for(int i=0;i<4;i++){s+=a*vn(u*per,per,k+float(i));w+=a;per*=2.;a*=.52;}return s/w;}
void main(){vec2 u=gl_FragCoord.xy/256.;vec2 w=vec2(f5(u,4.,1.),f5(u,4.,9.));float a=f5(u+w*.18,4.,20.),b=f5(u-w*.10,8.,31.),v=0.,c=9.;v=1.-abs(2.*f5(u+w*.22,5.,44.)-1.);
 vec2 g=u*12.,i=floor(g),f=fract(g);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 d=vec2(x,y),r=vec2(hp(i+d,12.,3.),hp(i+d,12.,5.));c=min(c,length(d+r-f));}
 o=vec4(clamp((a-.5)*1.7+.5,0.,1.),clamp((b-.5)*1.7+.5,0.,1.),clamp(v,0.,1.),clamp(c,0.,1.));}`;
  /* once for every painting: the depth map is small and soft, so it is drawn again sharper, following the edges of the picture; which way each surface faces is worked out from it as well.
     out: r depth, g light, ba the slope */
  const F_PREP = `uniform sampler2D uPic,uRaw,uRawL;uniform vec2 uRes,uRt,uRg;uniform float uTwo;out vec4 o; /* uTwo: depth and light in a file each */
vec2 rw(vec2 q){q=clamp(q,uRt*.75,1.-uRt*.75);return vec2(uTwo>.5?q.x:q.x*.5,q.y);}
float dp(vec2 q){return clamp((textureLod(uRaw,rw(q),0.).r-uRg.x)*uRg.y,0.,1.);}
vec3 lc(vec2 q,float l){return sqrt(textureLod(uPic,q,l).rgb+.004);}
void main(){vec2 q=gl_FragCoord.xy/uRes;vec3 c=lc(q,0.);float lo=2.,hi=-1.,s=0.,w=0.;
 for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 v=vec2(x,y)*.8;float d=dp(q+v*uRt),k=exp(-dot(v,v)*.9);lo=min(lo,d);hi=max(hi,d);s+=d*k;w+=k;}
 float d=s/w; /* smooth ground: the average. Where near meets far a point is one or the other, never between: whichever side its colour belongs to */
 if(hi-lo>.07){float mid=(lo+hi)*.5;vec3 cn=vec3(0.),cf=vec3(0.),vn=vec3(0.),vf=vec3(0.);float wn=1e-4,wf=1e-4,dn=0.,df=0.;
  for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 v=vec2(x,y)*.95,t=q+v*uRt;float e=dp(t),k=exp(-dot(v,v)*.28)*sst(0.,.35,abs(e-mid)/(hi-lo)+.02);vec3 u=lc(t,1.);if(e>mid){cn+=u*k;vn+=u*u*k;dn+=e*k;wn+=k;}else{cf+=u*k;vf+=u*u*k;df+=e*k;wf+=k;}}
  cn/=wn;cf/=wf;vn=max(vn/wn-cn*cn,0.)+.0006;vf=max(vf/wf-cf*cf,0.)+.0006;vec3 a=c-cn,b=c-cf;float en=dot(a*a/vn,vec3(1.))*.5,ef=dot(b*b/vf,vec3(1.))*.5,pr=(dp(q)-mid)/(hi-lo);
  d=wn<.01?df/wf:wf<.01?dn/wn:(clamp(ef-en,-4.,4.)*.16+pr*2.2>0.?dn/wn:df/wf);}
 vec2 g=vec2(0.);for(int i=1;i<=3;i++){vec2 r=uRt*float(i*2);g+=vec2(dp(q+vec2(r.x,0.))-dp(q-vec2(r.x,0.)),dp(q+vec2(0.,r.y))-dp(q-vec2(0.,r.y)))/(2.*r);}g/=3.;
 float l=uTwo>.5?textureLod(uRawL,rw(q),0.).r:textureLod(uRaw,rw(q)+vec2(.5,0.),0.).r;o=vec4(d,l,clamp(.5+g*.125,0.,1.));}`;
  /* the near side owns its edge: the painting's own soft rim belongs to the stone, or it would stay behind in the air when the stone moves */
  const F_GROW = `uniform sampler2D uPic;uniform vec2 uRes;out vec4 o;
void main(){vec2 q=gl_FragCoord.xy/uRes,e=1.25/uRes;vec4 m=textureLod(uPic,q,0.);float d=m.r;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)d=max(d,textureLod(uPic,q+vec2(x,y)*e,0.).r);o=vec4(d,m.gba);}`;

  /* the painting as a place: the look goes from near to far through the depth map until it meets the picture (which is what makes the camera able to move), then water, sky, light and the far fog.
     uWin: middle and size of the window on the painting · uCam: how far the camera stands from its place, how far in it has gone, which depth stays still · uF: the point it goes towards */
  const F_SCENE = Q => `#define STEPS ${[7, 10, 16][Q]}
uniform sampler2D uPic,uMap;uniform vec2 uRes,uF,uL;uniform vec4 uWin,uCam,uWat,uCur,uFogK,uGr,uSwp;uniform vec3 uLc,uFog,uFl,uTint;uniform float uLod,uEm;out vec4 o;
vec2 lay(vec2 q,float l){return uF+(q-uF)/(1.+uCam.z*(.12+1.5*l*l))-uCam.xy*(l-uCam.w);}
void main(){vec2 s=gl_FragCoord.xy/uRes;s.y=1.-s.y;float cv=side(s);if(cv<.004)discard;
 vec2 q0=uWin.xy+(s-.5)*uWin.zw,q=q0,qa=lay(q0,1.);float l=0.,lp=1.,dpv=0.,hit=0.,ld0=uLod;
 for(int i=0;i<=STEPS;i++){float li=1.-float(i)/float(STEPS);vec2 qi=lay(q0,li);float d=textureLod(uMap,qi,0.).r;
  if(d>=li&&d<=lp+.03){float t;if(abs(d-dpv)<.12){float a=max(lp-dpv,0.),b=d-li;t=mix(lp,li,a/(a+b+1e-4));}else t=min(d,lp);
   /* found something: go to exactly its depth and look again. If it isn't there after all, the look passes beside its edge and goes on, so an edge is as fine as the map and never a stair */
   vec2 qt=lay(q0,t);float e=textureLod(uMap,qt,0.).r;if(abs(e-t)>.02){t=clamp(e,li,lp);qt=lay(q0,t);e=textureLod(uMap,qt,0.).r;}
   if(abs(e-t)<.05||i==0){l=t;q=qt;hit=1.;break;}}
  if(d<li){lp=li;dpv=d;qa=qi;}else lp=li;}
 /* behind the edge of something near the picture has nothing, so what is beside it is used, softly, a step clear of the edge and never from another near thing */
 if(hit<.5){l=dpv;vec2 aw=qa-lay(q0,0.);q=qa+aw/(length(aw)+1e-5)*min(length(aw)*2.,.0032);if(textureLod(uMap,q,0.).r>dpv+.04)q=qa;ld0+=1.5;}
 vec4 m=textureLod(uMap,q,0.);vec2 g=(m.ba-.5)*8.;float has=uFogK.w;
 /* water: only flat ground inside the band moves, the stones that stand in it don't */
 float wk=0.,wy=0.;if(uWat.z>0.){wy=clamp((q.y-uWat.x)/max(uWat.y-uWat.x,.01),0.,1.);wk=sst(uWat.x,uWat.x+.02,q.y)*(1.-sst(uWat.y-.02,uWat.y+.01,q.y))*sst(.10,.45,g.y)*(1.-sst(.8,2.6,abs(g.x)))*has;
  if(wk>.01){float z=1./(wy+.10);vec2 wp=vec2((q.x-.5)*z*.55,z*.30);vec4 a=nz(wp*.42+vec2(uT*.010,-uT*.030)),b=nz(wp*1.3+vec2(-uT*.022,-uT*.055));vec2 of=vec2(a.x-.5+(b.y-.5)*.5,(a.y-.5)*.8+(b.x-.5)*.4);q+=of*vec2(.0075,.013)*(.18+wy)*wk;}}
 /* far clouds slide a little and come back, two pictures taking turns, so the sky never stops and never runs away */
 float lit=max(textureLod(uMap,q,2.).g,textureLod(uMap,q,4.).g);float sky=(1.-sst(.02,.10,l))*(1.-sst(.05,.22,lit))*has; /* what shines stands still, only the clouds round it move */vec3 c;
 if(sky>.02){vec2 f=(vec2(nz(q*.35).x,nz(q*.35+.4).x)-.5)*vec2(.030,.012)+vec2(.011,.0);float p0=fract(uT*.020),p1=fract(p0+.5);vec2 qa2=q+f*(p0-.5)*sky,qb=q+f*(p1-.5)*sky;
  float da=textureLod(uMap,qa2,1.).r,db=textureLod(uMap,qb,1.).r;qa2=da>.14?q:qa2;qb=db>.14?q:qb;c=mix(textureLod(uPic,qa2,ld0).rgb,textureLod(uPic,qb,ld0).rgb,abs(2.*p0-1.));}
 else c=textureLod(uPic,q,ld0).rgb;
 c*=c;
 vec2 ld=(q-uL)*vec2(uWat.w,1.);float far=exp(-dot(ld,ld)*2.6);
 if(has<1.){float up=1.-q.y;vec3 n=vec3(0.);vec4 a=nz(q*vec2(.8,.5)+uT*.002);n=uFog*(.25+.9*up*a.x)+uLc*(.10*far+.30*exp(-abs(ld.x)*60.)*sst(.75,.2,abs(ld.y)))*(.6+.4*a.y);c=mix(n,c,has);}
 float lm=m.g*has,fl=nz(vec2(uT*.045,q.x*.31+q.y*.2)).x*.6+nz(vec2(uT*.16,q.x*.7)).y*.4;
 vec3 alb=c;float cl=lum(c);c*=mix(vec3(1.),.30+.70*c,.72*sst(.04,.40,textureLod(uMap,q,5.).g))*(1.+sst(.80,.97,cl)*lm*uEm*.45*(.72+.56*fl)); /* the glow round a light steps back a little and only its core burns, so its shape is the one that was painted */
 if(sky>.5&&lm<.6){float lo=lum(sq3(textureLod(uPic,q,uLod+4.).rgb)),st=sst(.02,.20,lum(c)-lo)*(1.-sst(.03,.10,lo));c*=mix(1.,.35+1.5*nz(q*6.3+vec2(uT*.031,uT*.017)).y,st*sky);} /* stars: small bright points in the far sky, each at its own pace */
 if(wk>.01){float z=1./(wy+.10);vec2 wp=vec2((q.x-.5)*z*1.5,z*2.1);float gl=nz(wp+vec2(uT*.016,-uT*.05)).z*nz(wp*vec2(1.3,1.9)-vec2(uT*.021,uT*.03)).x,path=exp(-sq((q.x-uL.x)*uWat.w*(6.-3.*wy)));gl=pow(clamp(gl*1.12,0.,1.),7.)*6.;float ml=max(lm,max(textureLod(uMap,q,3.).g,textureLod(uMap,q,5.).g*.8));c+=uLc*gl*wk*(.05*path+1.1*ml)*(.35+.65*path)*(1.-.5*wy);}
 /* the painting has a shape: a light near it rakes over the edges. gx, gy from the depth map, the grain of the stone from the picture itself */
 vec3 N=normalize(vec3(-g*.55,1.));
 if(uCur.z>.003){vec2 cd=(uCur.xy-s)*vec2(uAsp,1.);float r=dot(cd,cd),f=exp(-r*uCur.w)*uCur.z;if(f>.004){vec2 e=vec2(1.5/uRes.x,1.5/uRes.y)*uWin.zw;float y0=lum(textureLod(uPic,q,uLod).rgb);N=normalize(N+vec3((y0-lum(textureLod(uPic,q+vec2(e.x,0.),uLod).rgb))*5.,(y0-lum(textureLod(uPic,q+vec2(0.,e.y),uLod).rgb))*5.,0.));
  vec3 L=normalize(vec3(cd,.16+l*.10));float df=max(dot(N,L),0.);c+=(alb*2.6+.010)*uLc*(.35+.9*df+1.6*pow(df,14.))*f*(1.-sky);}}
 if(uSwp.w>.002){float b=(s.x*uAsp+s.y*.35-uSwp.x)*uSwp.y,bb=exp(-b*b);c+=(alb*3.+.006)*uLc*bb*uSwp.w*(.35+1.1*max(N.x*uSwp.z+.35,0.));}
 c+=(alb*1.6+.004)*uFl*(.35+.65*max(dot(N,normalize(vec3((uL-q)*2.,.5))),0.)+sky*.5);
 /* fog lies in sheets at three depths and only covers what is behind its sheet, so the stones stand in it */
 vec2 fs=vec2(q0.x*uWat.w,q0.y);
 for(int i=0;i<${Q ? 3 : 2};i++){float k=float(i),dk=.16+.24*k;vec2 fp=(fs-uF)/(1.+uCam.z*(.12+1.5*dk*dk))+uF-uCam.xy*dk*vec2(uWat.w,1.);vec4 n=nz(fp*(.42-.07*k)+vec2(uT*(.0032+.0022*k),uT*.0012)+k*.37);${Q ? "vec4 n2=nz(fp*(1.1-.2*k)+vec2(uT*(.0075+.003*k),-uT*.002)+k*.61);float d=n.x*.68+n2.y*.32;" : "float d=n.x;"}
  float low=sst(.28,.86,fs.y+(.5-k*.12)*.25),a=sst(.0,.16,dk-l)*sst(.30,.76,d)*uFogK.x*(.22+.80*low);a=min(a,.88)*(1.-.88*sst(.10,.6,lm));c=mix(c,uFog*(.55+.6*d)+uLc*far*(.055+.06*d),a);}
 float gy=lum(c);c=max(mix(vec3(gy),c,uGr.x),0.)*uGr.y*uTint;
 o=vec4(enc(c),cv);}`;

  /* a champion's own picture, whole and never bent: big, bright, and at the edges it turns to mist and lets the realm through */
  const V_ART = `#version 300 es
precision highp float;layout(location=0) in vec2 a;uniform vec4 uBox;uniform float uAsp;out vec2 c;void main(){c=vec2(a.x*.5+.5,.5-a.y*.5);vec2 p=mix(uBox.xy,uBox.zw,a*.5+.5);gl_Position=vec4(p.x*2./uAsp,p.y*2.,0.,1.);}`;
  const F_ART = Q => `uniform sampler2D uPic,uRoom;uniform vec4 uWin;uniform vec2 uRes,uTs,uFc;uniform vec4 uCur,uIn,uFe;uniform vec3 uLc,uFl,uFog,uA;in vec2 c;out vec4 o;
vec3 cat(vec2 u){${Q ? `vec2 p=u*uTs-.5,f=fract(p),b=(floor(p)+.5);vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,t0=(b-1.)/uTs,t3=(b+2.)/uTs,t1=(b+w2/w)/uTs;
 vec4 r=vec4(textureLod(uPic,vec2(t1.x,t0.y),0.).rgb,1.)*(w.x*w0.y)+vec4(textureLod(uPic,vec2(t0.x,t1.y),0.).rgb,1.)*(w0.x*w.y)+vec4(textureLod(uPic,t1,0.).rgb,1.)*(w.x*w.y)+vec4(textureLod(uPic,vec2(t3.x,t1.y),0.).rgb,1.)*(w3.x*w.y)+vec4(textureLod(uPic,vec2(t1.x,t3.y),0.).rgb,1.)*(w.x*w3.y);return clamp(r.rgb/max(r.a,.01),0.,1.);` : "return textureLod(uPic,u,0.).rgb;"}}
void main(){vec2 s=gl_FragCoord.xy/uRes;s.y=1.-s.y;float cv=side(s);if(cv<.004)discard;
 vec2 f=(c-uFc)*vec2(1.7,1.);vec4 n=nz(c*vec2(.62,.35)+vec2(uT*.004,-uT*.003)),n2=nz(c*vec2(1.9,1.07)-vec2(uT*.007,uT*.004));float w=n.x*.62+n2.y*.38-.5;
 /* no straight line anywhere: how far a point is from their face towards each side of the picture, bent by slow noise. uFe says how early each side starts to go (left, right, top, bottom) */
 vec2 bc=c+(vec2(n.x,n.y)-.5)*vec2(.26,.30)+(vec2(n2.y,n2.x)-.5)*.10,fc=vec2(uFc.x,mix(uFc.y,.5,.35)),dv=bc-fc;vec2 g=vec2(dv.x<0.?-dv.x/fc.x*uFe.x:dv.x/(1.-fc.x)*uFe.y,dv.y<0.?-dv.y/fc.y*uFe.z:dv.y/(1.-fc.y)*uFe.w);float rr=pow(pow(max(g.x,1e-4),2.3)+pow(max(g.y,1e-4),2.3),1./2.3)+w*.34,guard=sst(0.,.09,min(min(c.x,1.-c.x),min(c.y,1.-c.y))+(n2.x-.5)*.05);
 float edge=1.-sst(.46,1.04,rr),m=(1.-sst(.58,1.02,rr))*guard;m=max(m,sst(.26,.10,length(f))*guard); float d=uIn.x>=1.?1.:sst(0.,.22,uIn.x*1.22-(n.x*.45+n2.x*.15+length(f)*.42));m*=d;
 vec3 a=fwidth(c.x)*uTs.x>1.15?texture(uPic,c).rgb:cat(c);a*=a;vec3 k=a;
 float out_=1.-sst(.25,.95,edge);/* towards the edge the picture takes on the realm: its colours there, its light, and its fog drawn over the join */
 vec3 rm=textureLod(uRoom,uWin.xy+(s-.5)*uWin.zw,5.5).rgb;rm=rm*rm*1.2+uFog*.30;a=mix(a,mix(a*(.55+uLc*.65),rm,.55),out_*.80);
 a*=1.+uIn.y;a+=uA*uIn.w*(1.-d)*d*5.;
 if(uCur.z>.003){vec2 cd=(uCur.xy-s)*vec2(uAsp,1.);a+=k*uLc*exp(-dot(cd,cd)*uCur.w)*uCur.z*.55;}
 a+=k*uFl*.9;float fa=sst(0.,.45,edge)*(1.-sst(.55,1.,edge))*sst(.42,.78,n.x*.55+n2.x*.45)*.75*d*guard;vec3 fcol=uFog*(.7+.6*n2.y)+rm*.8+uLc*.012;float al=1.-(1.-m)*(1.-fa);a=(fcol*fa+a*m*(1.-fa))/max(al,1e-3);o=vec4(enc(a),al*cv*uIn.z);}`;

  /* weather. Number i has a place in a box of air; where it is now follows from the clock alone, so nothing is stored and nothing is lost with the chip. Near ones are large, soft and fast */
  const V_BIT = `#version 300 es
`+ HEAD.slice(16) + `layout(location=0) in vec2 a;uniform sampler2D uMap;uniform vec4 uWin,uCam,uVel,uSz,uZr,uCl;uniform vec2 uF,uRes;uniform vec3 uC1,uC2;uniform float uAsp,uT,uSeed,uAmt,uN0,uRush;out vec2 q;out vec4 col;out vec3 sh;
void main(){float i=float(gl_InstanceID)+uSeed;vec4 r=vec4(h4(i*4.+1.),h4(i*4.+2.),h4(i*4.+3.),h4(i*4.+4.)),r2=vec4(h4(i*4.+4001.),h4(i*4.+4002.),h4(i*4.+4003.),h4(i*4.+4004.));
 float z=.06+1.24*pow(r.z,uCl.w);gl_Position=vec4(3.,3.,0.,1.);q=a;col=vec4(0.);sh=vec3(0.);if(z<uZr.x||z>=uZr.y||(float(gl_InstanceID)+.5)/uN0>uAmt)return;
 float k=.35+.75*z,sp=(.7+.6*r2.x);vec2 v=uVel.xy*k*sp,ph=r.xy+v*uT/vec2(1.3,1.3);vec2 s=fract(ph)*1.3-.15;float life=1.;
 float w1=uT*(.3+.5*r2.y)*uVel.w+r.w*6.283,w2=uT*(.23+.4*r2.z)*uVel.w+r2.w*6.283;vec2 sw=vec2(sin(w1)+.5*sin(w2*1.7),cos(w2)*.6+.3*sin(w1*1.3));s+=sw*uVel.z*k;v+=vec2(cos(w1),-sin(w2))*uVel.z*uVel.w*.35;
 vec2 fs=.5+(uF-uWin.xy)/uWin.zw;float zm=1.+uCam.z*(.12+1.5*z*z);vec2 s0=s;s=fs+(s-fs)*zm+uCam.xy*(z-uCam.w)/uWin.zw*1.6;
 vec2 qd=uWin.xy+(s0-.5)*uWin.zw;float d=textureLod(uMap,qd,1.).r,vis=z>1.?1.:sst(-.07,.02,z-d);
 vis*=sst(-.15,-.08,s0.y)*(1.-sst(1.08,1.15,s0.y))*sst(-.15,-.08,s0.x)*(1.-sst(1.08,1.15,s0.x));if(vis<.01)return;
 v=(v+(s-fs)*uRush*(.12+1.5*z*z))*vec2(uAsp,1.);float sz=uSz.x*(.30+1.15*z*z)*(.55+.9*r2.x)*sqrt(max(zm,.2)),vl=length(v);
 float bl=sst(.95,1.3,z);sz*=1.+bl*1.6;vec2 dir=vl>1e-4?v/vl:vec2(0.,1.);float len=max(sz,min(vl*uSz.z,.5));
 float an=uSz.y>0.?r.w*6.283+uT*uSz.y*(r2.y-.5)*2.:0.;vec2 ax=uSz.z>0.||uRush>.02?dir:vec2(cos(an),sin(an)),ay=vec2(-ax.y,ax.x);if(uSz.z<=0.&&uRush>.02)len=max(sz,min(vl*.035,.5));
 float flip=uSz.w>0.?mix(1.,abs(cos(uT*(1.1+2.*r2.z)+r.x*6.)),uSz.w):1.;vec2 px=ax*a.x*len+ay*a.y*sz*max(flip,.12);
 vec2 g=vec2((s.x-.5)*2.,(.5-s.y)*2.)+vec2(px.x/uAsp,-px.y)*2.;gl_Position=vec4(g,0.,1.);
 float tw=mix(1.,.25+.75*sq(.5+.5*sin(uT*(.6+2.2*r2.y)+r.w*40.)),uCl.z),mn=min(1.,sz*uRes.y/1.1);col=vec4(mix(uC1,uC2,step(.55,r2.w))*uCl.y,uCl.x*vis*tw*(1.-bl*.72)*mn*mn*(1.-.5*min(1.,(len/sz-1.)*.05)));sh=vec3(bl,r2.y,an);}`;
  const F_BIT = `uniform int uKind;uniform float uAdd;in vec2 q;in vec4 col;in vec3 sh;out vec4 o;
void main(){float r=length(q),a=0.;vec3 c=col.rgb;
 if(uKind==0){a=sst(1.,.1+.5*(1.-sh.x),r);a*=a;} /* a round mote */
 else if(uKind==1){a=sq(sst(1.,0.,abs(q.y)))*sst(1.,.3,abs(q.x));} /* a streak: rain, sand */
 else if(uKind==2){a=sst(1.,.0,r);float co=sst(.45,.0,r);c=mix(c,vec3(max(max(c.r,c.g),c.b)),co*.6)*(1.+3.*co);a=a*a*.55+co;} /* a hot bit: spark, ember, star */
 else if(uKind==3){vec2 p=q*1.12;float w=.50*sqrt(max(0.,1.-p.x*p.x))*(1.+.35*p.x)-.10*sst(.7,1.,p.x)*sst(.25,.0,abs(p.y));float d=max(abs(p.y)-w,abs(p.x)-.97);a=sst(.10+sh.x*.30,-.10-sh.x*.45,d);c*=.60+.40*sst(-.7,.6,p.x); } /* a petal */
 else if(uKind==4){vec2 p=q;float w=.42*(1.-p.x*p.x)*(1.-.35*p.x);float d=abs(p.y+.12*p.x*p.x)-w;a=sst(.08+sh.x*.2,-.06-sh.x*.4,d)*sst(1.,.94,abs(p.x));c*=.72+.28*sst(-.35,.35,p.y);} /* a leaf */
 else if(uKind==5){a=exp(-r*r*3.4)*sst(1.,.55,r);} /* a wisp */
 else if(uKind==6){float e=abs(r-.72);float up=.25+.75*sq(.5+.5*dot(q/(r+1e-3),vec2(-.62,.78)));a=(sst(.26,.0,e)*.6*up+.10*sst(.9,.3,r))*(1.-.5*sh.x);} /* a bubble */
 else {vec2 p=q*rot(sh.z);p+=.09*vec2(sin(p.y*2.3+sh.y*19.),sin(p.x*2.9+sh.y*31.));p.x*=.95+.30*sh.y;float k=length(p);a=exp(-k*k*(3.4-1.1*sh.x))*sst(1.,.55,r)*(.85+.15*sin(p.x*1.7+p.y*1.3+sh.y*40.));} /* snow: a soft fleck out of focus, no two quite alike */
 a*=col.a;if(a<.002)discard;o=vec4(enc(c)*a,a*uAdd);}`;

  /* what is between you and everything else: near fog (it rushes past when you travel) and the painting's own foreground layer */
  const F_NEAR = `uniform vec2 uRes,uF,uL;uniform vec4 uWin,uCam,uNr;uniform vec3 uFog,uLc;out vec4 o;
void main(){vec2 s=gl_FragCoord.xy/uRes;s.y=1.-s.y;vec2 fs=.5+(uF-uWin.xy)/uWin.zw,p=(s-fs)*vec2(uAsp,1.);vec2 cm=uCam.xy/uWin.zw*vec2(uAsp,1.);float a=0.,b=0.;
 float low=sst(.55,1.12,s.y);vec4 n=nz((p-cm*1.0)*.34+vec2(uT*.0065,uT*.0010)),n2=nz((p-cm*1.3)*.85+vec2(uT*.013,-uT*.003));a=sst(.42,.95,n.x*.6+n2.y*.4)*low*uNr.x;
 if(uNr.y>.002){for(int i=0;i<3;i++){float k=fract(uNr.z+float(i)/3.),w=sin(k*3.14159);vec4 m=nz(p*(.55/(.10+k*1.4))*.5+float(i)*.31+uNr.w);b+=w*sst(.46,.86,m.x*.7+m.y*.3)*sst(.02,.5,length(p)*(.6+k));}b=min(1.,b*uNr.y);}
 float t=1.-(1.-a)*(1.-b);if(t<.003)discard;vec2 ld=(s-(.5+(uL-uWin.xy)/uWin.zw))*vec2(uAsp,1.);vec3 c=uFog*(.75+.5*n2.x)+uLc*(.03+.12*exp(-dot(ld,ld)*3.))*(.4+b);o=vec4(enc(c),t);}`;
  const F_FG = `uniform sampler2D uPic;uniform vec2 uRes,uF;uniform vec4 uWin,uCam;uniform vec3 uFl;uniform float uLod;out vec4 o;
void main(){vec2 s=gl_FragCoord.xy/uRes;s.y=1.-s.y;float cv=side(s);if(cv<.004)discard;vec2 q=uWin.xy+(s-.5)*uWin.zw;q=uF+(q-uF)/(1.+uCam.z*2.6)-uCam.xy*1.15;vec4 t=textureLod(uPic,q,uLod+.6);if(t.a<.004||q.x<0.||q.x>1.||q.y<0.||q.y>1.)discard;vec3 c=t.rgb*t.rgb;c+=c*uFl*.6;o=vec4(enc(c),t.a*cv*(1.-sst(.25,.7,uCam.z)));}`;
  /* the light of the tear itself, and the wisps it throws off. It is drawn into the scene, so it blooms with everything else */
  const F_RIM = `uniform vec2 uRes;uniform vec3 uA,uB;out vec4 o;
void main(){vec2 s=gl_FragCoord.xy/uRes;s.y=1.-s.y;float d=seamd(s),e=abs(d);if(e>.6)discard;vec2 p=(s-uSa.xy)*vec2(uAsp,1.);vec4 n=nz(p*.9+vec2(uT*.02,uT*.11)),m=nz(p*2.7+vec2(-uT*.05,uT*.23));
 float th=1./(1.+uSa.z*5.),core=exp(-e*260.)*(.35+.65*th),in_=exp(-e*30.)*(.25+.75*th),out_=exp(-e*7.),wisp=pow(clamp(n.z*.7+m.z*.3,0.,1.),4.)*exp(-e*9.);vec3 hot=mix(uA,vec3(1.),.75);
 vec3 c=hot*core*7.+uA*in_*(1.1+1.2*m.x)+mix(uA,uB,n.x)*(out_*.28+wisp*1.7);o=vec4(enc(c*uSa.w)*1.,0.);}`;
  const F_FLAT = `uniform sampler2D uPic;uniform vec2 uRes,uF;uniform float uZ;out vec4 o;
void main(){vec2 u=gl_FragCoord.xy/uRes,s=vec2(u.x,1.-u.y);float cv=side(s);if(cv<.004)discard;vec2 f=vec2(uF.x,1.-uF.y);o=vec4(textureLod(uPic,f+(u-f)/(1.+uZ),0.).rgb,cv);}`;
  /* bloom: the scene made small in steps and laid back over itself; the same small pictures are the blur behind text */
  const F_DOWN = `uniform sampler2D uPic;uniform vec2 uTx;uniform vec2 uRes;uniform float uK;out vec4 o;
void main(){vec2 u=gl_FragCoord.xy/uRes;vec3 c=dec(textureLod(uPic,u,0.).rgb)*4.;c+=dec(textureLod(uPic,u+uTx*vec2(-1.,-1.),0.).rgb)+dec(textureLod(uPic,u+uTx*vec2(1.,-1.),0.).rgb)+dec(textureLod(uPic,u+uTx*vec2(-1.,1.),0.).rgb)+dec(textureLod(uPic,u+uTx,0.).rgb);c*=.125;if(uK>0.){float m=max(max(c.r,c.g),c.b);c*=(m+.02)/(m+.12)/(1.+m*uK);}if(!(c.r+c.g+c.b<1e5))c=vec3(0.);o=vec4(enc(c),1.);}`; /* one broken pixel would grow into a black square otherwise */
  const F_UP = `uniform sampler2D uPic,uSm;uniform vec2 uTx,uRes;uniform float uK;out vec4 o;
void main(){vec2 u=gl_FragCoord.xy/uRes;vec3 c=dec(textureLod(uSm,u,0.).rgb)*4.;c+=2.*(dec(textureLod(uSm,u+vec2(uTx.x,0.),0.).rgb)+dec(textureLod(uSm,u-vec2(uTx.x,0.),0.).rgb)+dec(textureLod(uSm,u+vec2(0.,uTx.y),0.).rgb)+dec(textureLod(uSm,u-vec2(0.,uTx.y),0.).rgb));c+=dec(textureLod(uSm,u+uTx,0.).rgb)+dec(textureLod(uSm,u-uTx,0.).rgb)+dec(textureLod(uSm,u+vec2(uTx.x,-uTx.y),0.).rgb)+dec(textureLod(uSm,u+vec2(-uTx.x,uTx.y),0.).rgb);
 o=vec4(enc(mix(dec(textureLod(uPic,u,0.).rgb),c/16.,uK)),1.);}`;
  /* god rays: bright parts smeared away from the light. What stands in front of it is dark, so it casts its shadow into the air by itself */
  const F_RAYS = `uniform sampler2D uPic;uniform vec2 uRes,uL;uniform float uT;out vec4 o;
void main(){vec2 u=gl_FragCoord.xy/uRes,d=(u-uL)*.92/20.;float j=h1(gl_FragCoord.xy+.5);vec2 q=u-d*j;vec3 c=vec3(0.);float w=1.,t=0.;for(int i=0;i<20;i++){vec3 x=dec(textureLod(uPic,clamp(q,0.,1.),0.).rgb);float l=max(max(x.r,x.g),x.b);c+=x*sst(.6,1.9,l)*w;t+=w;w*=.93;q-=d;}
 o=vec4(enc(min(c/t,vec3(6.))*exp(-length(u-uL)*1.3)),1.);}`;
  /* the last pass: ripples bend it, the lens adds bloom and rays, the camera's speed smears it, then exposure, reading light and a grain too fine to see that keeps dark skies from banding */
  const F_POST = Q => `uniform sampler2D uPic,uBl,uRy,uWd;uniform vec4 uFc;uniform vec3 uDk;uniform float uGk;uniform vec2 uRes,uVc;uniform vec4 uK,uFlo,uSid,uW[4],uV,uBx[${NB[Q]}],uBs[${NB[Q]}];uniform vec3 uWc[4];uniform float uT,uAsp;out vec4 o;
void main(){vec2 u=gl_FragCoord.xy/uRes,p=(u-.5)*vec2(uAsp,1.),off=vec2(0.);vec3 ring=vec3(0.);
 for(int i=0;i<4;i++){vec4 w=uW[i];if(w.w<=0.)continue;vec2 d=p-w.xy;float l=length(d)+1e-4,r=w.z*(1.25-w.z*.22),x=(l-r)*(8.-2.*min(w.z,2.)),b=exp(-x*x)*w.w*exp(-w.z*2.1);off-=d/l*b*x*.045;ring+=uWc[i]*b*(.05+.10*exp(-abs(x)*5.));}
 vec2 q=clamp(u+off/vec2(uAsp,1.),.001,.999);vec3 c=dec(textureLod(uPic,q,0.).rgb);
 if(uV.x>.004){vec3 a=c;float w=1.,j=h1(gl_FragCoord.xy)*.8;for(int i=1;i<=${Q ? 7 : 4};i++){float k=(float(i)-j)/${Q ? "7." : "4."};a+=dec(textureLod(uPic,uVc+(q-uVc)*(1.-uV.x*k),0.).rgb);w+=1.;}c=a/w;}
 vec3 b=dec(textureLod(uBl,q,0.).rgb);c=mix(c,b,uK.w);float hl=1.-.9*sst(.10,.60,lum(c));c+=(b*uK.x+dec(textureLod(uRy,q,0.).rgb)*uK.y)*hl; /* glow falls on what is dark; what already shines keeps its own shape */
 c+=(b*4.+.02)*ring*1.6+ring*c*2.;
 float mx=max(max(c.r,c.g),c.b);c=mix(c,vec3(mx),sst(1.2,9.,mx)*.55);
 vec2 v=(u-vec2(.5,.52))*vec2(min(uAsp,1.6)*.72,1.);c*=1.-uV.y*sst(.32,.98,length(v));
 vec3 ink=vec3(.0004,.0016,.0060);float y=1.-u.y,k=1.-uK.z;k*=1.-uFlo.y*sst(uFlo.x-uFlo.z,uFlo.x+uFlo.z,y);k*=1.-uSid.y*(1.-sst(uSid.x-uSid.z,uSid.x+uSid.z,u.x));c=mix(ink,c,k*k);
 /* where words are read: a shadow in the scene, as wide as a hand and torn at the rim like its mist, in the place's own dark colour. It turns the light down (the picture and its contrast together) and only as
    far as reading needs, so a dark picture is hardly touched and a white one still shows through */
 float sm=0.,sw=0.,st=0.;for(int i=0;i<${NB[Q]};i++){vec4 x=uBx[i],z=uBs[i];if(z.x<=0.)continue;float rd=min(min(x.z,x.w),.05);vec2 e=abs(p-x.xy)-x.zw+rd;float d=clamp(length(max(e,0.))+min(max(e.x,e.y),0.)-rd,-.08,3.),w=exp(-d*16.);sm+=w;sw+=w*min(1.,z.x*2.6);st+=w*max(z.y,z.z);}
 if(sm>1e-9){float D=-log(sm)/16.,far=st/sm;vec2 np=vec2(p.x,p.y*1.25);float n=nz(np*.30+vec2(uT*.0022,.31)).x*.62+nz(np*.83-vec2(uT*.0031,0.)).y*.38-.5;D+=n*far*1.5*sst(-.01,far*.7,D); /* all boxes are one shape; its rim is torn by the same slow noise the fog is made of */
  float t=max(D,0.)/far,gm=exp(-t*t*1.7)*sw/sm*uGk;vec2 fd=(p-uFc.xy)/max(uFc.z,1e-3);gm*=1.-uFc.w*exp(-dot(fd,fd)*dot(fd,fd))*sst(.012,.10,D); /* never on a face, unless words really lie there */
  float Lw=dot(max(dec(textureLod(uWd,q,0.).rgb),0.),vec3(.2126,.7152,.0722)),cap=.030,rr=max(Lw,1e-4)/cap,f=1./sqrt(sqrt(1.+rr*rr*rr*rr)); /* how far the light round here has to come down for words. Where it is dark already: not at all */
  vec3 g=c*f*mix(vec3(1.),pow(clamp(c/max(Lw,.004),.05,1.6),vec3(.55)),1.-f);g*=mix(vec3(1.),uDk,.85*(1.-f)); /* the shadow keeps the picture's shapes and colours: they are pulled apart as they go down, or everything in it would turn the same grey */ float Lp=dot(g,vec3(.2126,.7152,.0722))/mix(.046,.066,sst(0.,.06,D));g*=1./sqrt(sqrt(1.+Lp*Lp*Lp*Lp));c=mix(c,g,gm);}
 vec3 ov=max(c-.80,0.);c=min(c,vec3(.80))+.22*ov/(ov+.22);c=sqrt(clamp(c,0.,1.));
 float g1=h1(gl_FragCoord.xy+fract(uT*7.13)*61.),g2=h1(gl_FragCoord.yx+fract(uT*5.71)*43.);c+=(g1+g2-1.)*(1./255.+.0022*(1.-c.g));o=vec4(clamp(c,0.,1.),1.);}`;

  /* ================================================================ the machine ================================================================ */
  const TIER = GLX.tier, soft = () => GLX.forced; let gl = null, cv = null, hdr = false, Q = 1, on = false, tried = false, gen = 0, P = null, ready0 = false;
  /* canvas pixels, the scene's share of them (each way), frames a second; best first. A computer that can't keep up walks down by itself */
  const STEPS = [[4.2e6, .92, 60], [2.7e6, .85, 60], [1.7e6, .82, 60], [1.2e6, .8, 30], [7e5, .8, 30], [2.8e5, 1, 30]]; let step = 5;
  const wantQ = () => ({ low: 0, mid: 1, high: 2 })[ls("rift.q")];
  /* a shader program: its uniforms are looked up once, and set by plain calls so a frame makes no garbage */
  function program(vs, fs){ const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, p = gl.createProgram(), v = sh(gl.VERTEX_SHADER, vs), f = sh(gl.FRAGMENT_SHADER, fs); gl.attachShader(p, v); gl.attachShader(p, f); gl.linkProgram(p); return { p, v, f, at: new Map(), state: 0, tick: 0 }; }
  let par = null; const done = g => g.state !== 0 || !par || gl.getProgramParameter(g.p, par.COMPLETION_STATUS_KHR);
  function good(g){ if (g.state) return g.state > 0; if (gl.isContextLost() || !gl.getProgramParameter(g.p, gl.LINK_STATUS)) { g.state = -1; if (GLX.forced && !gl.isContextLost()) console.warn("GLX", g.name || "", gl.getProgramInfoLog(g.p), gl.getShaderInfoLog(g.v), gl.getShaderInfoLog(g.f)); return false; } g.state = 1; gl.deleteShader(g.v); gl.deleteShader(g.f); return true; }
  let cur = null; const use = g => { if (cur !== g) { gl.useProgram(g.p); cur = g; } return g; }, loc = n => { let l = cur.at.get(n); if (l === undefined) { l = gl.getUniformLocation(cur.p, n); cur.at.set(n, l); } return l; };
  const u1 = (n, a) => gl.uniform1f(loc(n), a), u2 = (n, a, b) => gl.uniform2f(loc(n), a, b), u3 = (n, v) => gl.uniform3f(loc(n), v[0], v[1], v[2]), u4 = (n, a, b, c, d) => gl.uniform4f(loc(n), a, b, c, d), ui = (n, a) => gl.uniform1i(loc(n), a);
  const bind = (unit, t, n) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); if (n) ui(n, unit); };
  /* an empty picture to draw into */
  function target(w, h, kind, filter = 1){ const t = gl.createTexture(), f = gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); const F = kind === "f16" ? [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT] : kind === "f11" ? [gl.R11F_G11F_B10F, gl.RGB, gl.HALF_FLOAT] : [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE]; gl.texImage2D(gl.TEXTURE_2D, 0, F[0], w, h, 0, F[1], F[2], null); wrap(gl.CLAMP_TO_EDGE, filter ? gl.LINEAR : gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; return { t, f, w, h, ok }; }
  const wrap = (w, min, mag = gl.LINEAR) => { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mag); };
  const free = o => { if (o && gl) { gl.deleteTexture(o.t); if (o.f) gl.deleteFramebuffer(o.f); } }, into = o => { gl.bindFramebuffer(gl.FRAMEBUFFER, o ? o.f : null); gl.viewport(0, 0, o ? o.w : cv.width, o ? o.h : cv.height); };
  let vFull, vQuad, noise, blank, flatMap, fmt = "u8"; const full = () => { gl.bindVertexArray(vFull); gl.drawArrays(gl.TRIANGLES, 0, 3); }, quad = n => { gl.bindVertexArray(vQuad); if (n) gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); else gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  const mode2 = m => { if (!m) { gl.disable(gl.BLEND); return; } gl.enable(gl.BLEND); if (m === "sa") gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); else if (m === "add") gl.blendFunc(gl.ONE, gl.ONE); else if (m === "mul") gl.blendFunc(gl.ZERO, gl.SRC_COLOR); else gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); };

  function build(){
    gen++; cur = null; P = null; tex.clear(); rooms.clear(); own.clear(); tiny = null; pend.length = 0; RT = null; rtKey = ""; snap = null; ready0 = false; par = gl.getExtension("KHR_parallel_shader_compile");
    /* half floats can be drawn into with either of two extensions (older iPhones have only the second), and what a driver says it can do is still tried once */
    const cf = gl.getExtension("EXT_color_buffer_float"), ch = gl.getExtension("EXT_color_buffer_half_float"); gl.getExtension("OES_texture_float_linear"); fmt = "u8";
    for (const f of Q === 2 ? ["f16", "f11"] : ["f11", "f16"]) if (f === "f11" ? cf : cf || ch) { const t = target(4, 4, f); const ok = t.ok; gl.bindFramebuffer(gl.FRAMEBUFFER, null); free(t); if (ok) { fmt = f; break; } } if (ls("rift.hdr") === "0") fmt = "u8"; hdr = fmt !== "u8"; while (gl.getError()) if (gl.isContextLost()) return;
    const buf = (d, v) => { gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); return v; }; vFull = buf([-1, -1, 3, -1, -1, 3], gl.createVertexArray()); vQuad = buf([-1, -1, 1, -1, -1, 1, 1, 1], gl.createVertexArray()); gl.bindVertexArray(null);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.disable(gl.DEPTH_TEST); gl.disable(gl.DITHER); const px = (c, w) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(c)); wrap(gl.CLAMP_TO_EDGE, gl.LINEAR); return t; }; blank = px([0, 0, 0, 255]); flatMap = px([0, 0, 128, 128]);
    const E = enc(hdr), F = (s, sm) => HEAD + E + NZ + (sm ? SEAM : "uniform float uAsp,uT;\n") + s, N = (n, v, f) => { const g = program(v, f); g.name = n; return g; };
    P = { noise: N("noise", VERT, HEAD + F_NOISE), prep: N("prep", VERT, HEAD + F_PREP), grow: N("grow", VERT, HEAD + F_GROW), scene: N("scene", VERT, F(F_SCENE(Q), 1)), art: N("art", V_ART, F(F_ART(Q), 1)), bit: N("bit", V_BIT, HEAD + E + F_BIT), near: N("near", VERT, F(F_NEAR)), fg: N("fg", VERT, F(F_FG, 1)), rim: N("rim", VERT, F(F_RIM, 1)), flat: N("flat", VERT, F(F_FLAT, 1)), down: N("down", VERT, HEAD + E + F_DOWN), up: N("up", VERT, HEAD + E + F_UP), rays: N("rays", VERT, HEAD + E + F_RAYS), post: N("post", VERT, HEAD + E + NZ + F_POST(Q)) };
  }
  const allReady = () => { for (const k in P) if (!done(P[k])) return false; return true; }, allGood = () => { for (const k in P) if (!good(P[k])) return false; return true; };
  function first(){ const N = 256; noise = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, noise); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, N, N); wrap(gl.REPEAT, gl.LINEAR); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, noise, 0); gl.viewport(0, 0, N, N); mode2(""); use(P.noise); full(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); ready0 = true; }

  /* the pictures a frame passes through. Everything soft is small */
  let RT = null, rtKey = "", snap = null, W = 2, H = 2, vw = innerWidth, vh = innerHeight, asp = vw / vh;
  function size(){ vw = innerWidth; vh = innerHeight; asp = vw / Math.max(1, vh); const S = STEPS[step], dpr = Math.min(2, devicePixelRatio || 1), k = Math.min(dpr, Math.sqrt(S[0] / (vw * vh))); W = Math.max(2, Math.round(vw * k)); H = Math.max(2, Math.round(vh * k)); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } }
  function targets(){ const S = STEPS[step], w = Math.max(8, Math.round(W * S[1])), h = Math.max(8, Math.round(H * S[1])), key = w + "x" + h; if (key === rtKey) return; if (RT) { free(RT.hd); RT.d.forEach(free); RT.u.forEach(free); free(RT.ry); } if (snap) { free(snap); snap = null; } rtKey = key; const n = [3, 5, 6][Q], d = [], u = []; let a = w, b = h; for (let i = 0; i < n; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); d.push(target(a, b, fmt)); if (i < n - 1) u.push(target(a, b, fmt)); } RT = { w, h, hd: target(w, h, fmt), d, u, ry: Q ? target(Math.max(2, w >> 2), Math.max(2, h >> 2), fmt) : null }; into(null); }

  /* ----- pictures from disk: read, unpacked and shrunk away from the page's own work, handed to the graphics chip one a frame, and forgotten oldest first ----- */
  const tex = new Map(), rooms = new Map(), pend = [], own = new Map(); let hdMap = {}, files = null, WJ = { champs: {}, places: {} }, seq = 0;
  /* megabytes for all pictures together: a phone, a chip built in, a card. The oldest that isn't on the screen goes first */
  const BUDGET = [70, 170, 440], size4 = r => r && r.state === 3 ? r.w * r.h * (r.mip ? 5.34 : 4) / 1048576 : 0, roomMB = r => size4(r.pic) + size4(r.raw) + size4(r.rawL) + size4(r.fg) + (r.map ? r.map.w * r.map.h * 5.34 / 1048576 : 0); function memory(){ let n = 0; for (const r of tex.values()) if (!r.room) n += size4(r); for (const r of rooms.values()) n += roomMB(r); return n; }
  function pic(url, o){ let r = tex.get(url); if (r) { r.used = ++seq; if (r.state !== -1 || performance.now() - r.t < 6e4) return r; } r = { url, state: 1, t: performance.now(), used: ++seq, tex: null, w: 1, h: 1, mip: !!o.mip, wait: [] }; tex.set(url, r); const g = gen, bad = () => { r.state = -1; r.t = performance.now(); call(r); };
    fetch(url).then(a => a.ok ? a.blob() : Promise.reject(0)).then(async b => { const q = { premultiplyAlpha: "none", colorSpaceConversion: "none" }, w = o.max ? await wide(b) : 0, small = w > o.max; if (o.map) try { const n = await createImageBitmap(b, { ...q, resizeWidth: 96 * o.map, resizeHeight: 54, resizeQuality: "low" }); r.rg = range(n, o.map); n.close(); } catch {}
      return small ? createImageBitmap(b, { ...q, resizeWidth: o.max, resizeQuality: "high" }).catch(() => createImageBitmap(b, q)) : createImageBitmap(b, q); }).then(m => { if (g !== gen || tex.get(url) !== r) { m.close(); return; } r.bmp = m; r.w = m.width; r.h = m.height; r.state = 2; pend.push(r); poke(); }).catch(bad); return r; }
  /* the nearest and the farthest a map has, so every painting uses the whole depth however it was made. Read from a tiny copy */
  async function wide(b){ try { const d = new DataView(await b.slice(0, 32).arrayBuffer()), t = d.getUint32(12); return t === 0x56503858 ? 1 + (d.getUint32(24, true) & 0xffffff) : t === 0x5650384C ? 1 + (d.getUint32(21, true) & 0x3fff) : t === 0x56503820 ? d.getUint16(26, true) & 0x3fff : 1e9; } catch { return 1e9; } } /* how wide a WebP is, from its first bytes, so one that is small already is never blown up */
  function range(m, halves){ try { const c = document.createElement("canvas"), n = 96, h = 54, x = (c.width = n, c.height = h, c.getContext("2d", { willReadFrequently: true })); x.drawImage(m, 0, 0, m.width / halves, m.height, 0, 0, n, h); const d = x.getImageData(0, 0, n, h).data, v = []; for (let i = 0; i < d.length; i += 4) v.push(d[i]); v.sort((a, b) => a - b); const lo = v[Math.floor(v.length * .02)], hi = v[Math.floor(v.length * .99)]; let e = 0; for (let i = 4; i < d.length; i += 4) if (Math.abs(d[i] - d[i - 4]) > (hi - lo) * .3) e++; /* a painting full of hard edges is leaned into less */ return [lo / 255, hi / 255, lerp(1, .68, clamp(e / v.length / .05, 0, 1))]; } catch { return null; } }
  const call = r => { const l = r.wait; r.wait = []; for (const f of l) f(r); };
  function upload(){ const r = pend.shift(); if (!r) return false; if (tex.get(r.url) !== r) { r.bmp.close(); return true; } gl.activeTexture(gl.TEXTURE0); r.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, r.tex); let ok = true; try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, r.bmp); } catch { ok = false; } r.bmp.close(); r.bmp = null; if (r.mip && ok) gl.generateMipmap(gl.TEXTURE_2D); wrap(r.mip ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE, r.mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); r.state = ok ? 3 : -1; call(r); trim(); return true; }
  const kept = new Set(); /* what is on the screen now or next is never thrown away */
  function trim(){ let m = memory(); if (m <= BUDGET[Q]) return; const l = []; for (const r of tex.values()) if (r.state === 3 && !r.room && !kept.has(r)) l.push([r.used, 0, r]); for (const r of rooms.values()) if (r.ok && !live(r)) l.push([r.used, 1, r]); l.sort((a, b) => a[0] - b[0]); for (const [, k, r] of l) { if (m <= BUDGET[Q]) return; m -= k ? roomMB(r) : size4(r); if (k) drop(r); else { gl.deleteTexture(r.tex); tex.delete(r.url); } } }
  const has = f => !files || files.has(f), WP = "assets/world/p/";
  /* a place: its painting, and the depth and light worked out from its map. Missing files leave a place of fog and light instead (F_SCENE draws it from the colours alone) */
  function room(id){ let r = rooms.get(id); if (r) { r.used = ++seq; if (!r.gone || performance.now() - r.t < 6e4) return r; } r = { id, S: PLACES[id], J: WJ.places[id] || {}, used: ++seq, t: performance.now(), pic: null, raw: null, rawL: null, fg: null, map: null, ok: false, gone: false, inK: 0 }; rooms.set(id, r); if (!has(`p/${id}.webp`)) { r.gone = true; return r; } const mx = [asp < 1 ? 1920 : 1440, 1920, 0][Q]; /* a phone held upright sees a narrow slice, so it needs the finer one */ r.pic = pic(WP + id + ".webp", { mip: true, max: mx }); r.pic.room = r; const mm = [960, 1280, 0][Q]; if (files.has(`p/${id}-depth.webp`)) { r.raw = pic(WP + id + "-depth.webp", { map: 1, max: mm }); r.raw.room = r; if (files.has(`p/${id}-light.webp`)) { r.rawL = pic(WP + id + "-light.webp", { max: mm }); r.rawL.room = r; } } else if (has(`p/${id}-map.webp`)) { r.raw = pic(WP + id + "-map.webp", { map: 2, max: mm * 2 }); r.raw.room = r; } if (Q && has(`p/${id}-fg.webp`) && files) { r.fg = pic(WP + id + "-fg.webp", { mip: true, max: Q === 2 ? 1920 : 1280 }); r.fg.room = r; } return r; }
  const settled = p => !p || p.state === 3 || p.state === -1;
  function prep(r){ if (r.ok || r.gone || !r.pic || !settled(r.pic) || !settled(r.raw) || !settled(r.rawL)) return false; if (r.pic.state === -1) { r.gone = true; r.t = performance.now(); return false; } if (r.raw && r.raw.state === 3) { const w = [720, 1280, 1920][Q], h = Math.round(w * r.pic.h / r.pic.w), t = target(w, h, "u8"), t0 = target(w, h, "u8"); if (t.ok) { into(t0); mode2(""); use(P.prep); bind(0, r.pic.tex, "uPic"); bind(1, r.raw.tex, "uRaw"); const two = !!r.rawL, L = two && r.rawL.state === 3 ? r.rawL.tex : blank; bind(2, L, "uRawL"); u1("uTwo", two ? 1 : 0); u2("uRes", w, h); u2("uRt", (two ? 1 : 2) / r.raw.w, 1 / r.raw.h); const g = r.raw.rg || [0, 1]; u2("uRg", g[0], 1 / Math.max(.2, g[1] - g[0])); full(); const t1 = t0; into(t); use(P.grow); bind(0, t1.t, "uPic"); u2("uRes", w, h); full(); gl.bindTexture(gl.TEXTURE_2D, null); free(t1); r.lean = g[2] || 1; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t.t); gl.generateMipmap(gl.TEXTURE_2D); wrap(gl.MIRRORED_REPEAT, gl.LINEAR_MIPMAP_LINEAR); r.map = t; } into(null); for (const u of [gl.TEXTURE1, gl.TEXTURE2]) { gl.activeTexture(u); gl.bindTexture(gl.TEXTURE_2D, null); } for (const k of ["raw", "rawL"]) if (r[k]) { if (r[k].tex) gl.deleteTexture(r[k].tex); tex.delete(r[k].url); r[k] = null; } } r.ok = true; trim(); return true; }
  const live = r => A && A.room === r || B && B.room === r, drop = r => { for (const p of [r.pic, r.raw, r.rawL, r.fg]) if (p) { if (p.tex) gl.deleteTexture(p.tex); tex.delete(p.url); } if (r.map) free(r.map); rooms.delete(r.id); };
  const enter = r => { const u = encodeURIComponent(r); return { c: `assets/cine/${u}.webp`, h: hdMap[r] && typeof HDSET !== "undefined" && HDSET.has(r) && bigScreen() ? `assets/hd/${u}.webp` : null }; };

  /* ================================================================ where you are ================================================================
     A view is one side of the seam: a place, and maybe somebody in it. A is the one you are in; while you travel B is the one you are coming out in, T is the way there. A is drawn outside the seam and
     B inside it (closing a champion turns that round). Asked to go somewhere else half way, the picture as it is becomes a still (a view of its own) and the new way starts from there */
  let A = null, B = null, T = null, goal = { place: "hall", champ: null, stage: null }, clock = 20 + Math.random() * 90, warp = 0;
  /* a big screen shows the whole painting (assets/hd) instead of the cinematic one (assets/cine), which is framed closer. world.json has the face in the close one; hd.json says where that lies in the whole */
  const faceIn = (f, m) => m ? [clamp(m[1] + m[0] * f[0], .05, .95), clamp(m[3] + m[2] * f[1], .05, .9)] : f, only = l => l.h || l.c;
  function second(l){ if (l.h && l.h.state === -1) { const j = WJ.champs[l.id] || {}; l.h = null; l.f = Array.isArray(j.f) ? j.f : [.5, .30]; l.c = pic(enter(l.id).c, { mip: true }); } }
  const lay0 = (id, o = {}) => { const w = who(id), u = enter(id), j = WJ.champs[id] || {}; return { id, w, c: u.h ? null : pic(u.c, { mip: true }), h: u.h ? pic(u.h, { mip: true }) : null, f: faceIn(Array.isArray(j.f) ? j.f : [.5, .30], u.h && hdMap[id]), lum: j.lum, k: 0, to: 1, sp: o.sp || 1.7, stage: o.stage || "page" }; };
  const view = (place, ch, stage) => ({ place, room: room(place), ch, old: null, stage, still: null, z: 0, cx: 0, wk: 1 });
  const same = (a, b) => a.place === b.place && a.champ === b.champ && a.stage === b.stage;
  /* the frame: where the camera stands and what the picture does for the page. Every number runs after its goal on a soft spring */
  const FR = { x: 0, y: 0, zoom: 1, dim: 0, blur: 0, sx: 0, sy: 0, sk: 0, fy: 1.4, fa: 0, dx: -.4, da: 0 }, fr = { ...FR }, ft = { ...FR }, fv = {}; for (const k in FR) fv[k] = 0; let framed = false;
  let listY = 0, pageY = 0; const scrolled = () => { scrollAt = (goal.stage === "page" ? pageY : listY) / vh; }; /* told by the scroll events, never read: asking the page in the middle of a press makes it lay itself out at once */
  const base = () => { Object.assign(ft, FR); framed = false; gAuto = true; GB.length = 0; scrolled(); if (goal.champ && goal.stage === "page") wordsSoon(); /* the words are measured when the press is over: it can't afford a layout */ else { ft.dim = .16; ft.fy = .70; ft.fa = .25; } };
  const GB = []; let gAuto = true; const bufB = new Float32Array(64), bufS = new Float32Array(64);
  /* until the page says where its words are, they are measured: when a champion arrives and when the page changes, never while anything moves */
  /* the box round the words themselves in an element, not round the element: a title's block is as wide as the page, its letters are not */
  function letters(el){ if (!el) return null; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), g = document.createRange(); let l = 1e9, t = 1e9, r = -1e9, b = -1e9, n; for (let i = 0; i < 80 && (n = w.nextNode()); i++) { if (!n.data.trim()) continue; g.selectNodeContents(n); const q = g.getBoundingClientRect(); if (!q.width) continue; l = Math.min(l, q.left); t = Math.min(t, q.top); r = Math.max(r, q.right); b = Math.max(b, q.bottom); } return r > l ? { left: l, top: t, width: r - l, height: b - t } : null; }
  /* a tab's page: every line of words that has no ground of its own, joined with its neighbours until there are few enough boxes */
  const solid = (e, memo) => { if (!e || e === document.body) return false; if (memo.has(e)) return memo.get(e); const c = getComputedStyle(e), a = (/^rgba?\(([^)]+)\)/.exec(c.backgroundColor) || ["", "0,0,0,0"])[1].split(/[ ,/]+/), im = c.backgroundImage, al = im === "none" ? [] : im.match(/rgba?\([^)]+\)/g) || [], thin = al.some(x => { const v = x.slice(x.indexOf("(") + 1, -1).split(/[ ,/]+/); return v.length > 3 && +v[3] < .85; }), v = (a.length < 4 || +a[3] >= .85) || im !== "none" && al.length > 1 && !thin && !/text/.test(c.webkitBackgroundClip || "") || solid(e.parentElement, memo); memo.set(e, v); return v; };
  function around(){ const l = [], memo = new Map(), w = document.createTreeWalker($(".wrap"), NodeFilter.SHOW_TEXT), g = document.createRange(), far = vh * 3; let n, i = 0; while ((n = w.nextNode()) && i < 900 && l.length < 90) { i++; if (!n.data.trim()) continue; const e = n.parentElement; if (e.closest(".card,[data-pick],[hidden],script,style") || solid(e, memo)) continue; g.selectNodeContents(n); const q = g.getBoundingClientRect(); if (q.width < 3 || q.height < 5) continue; const y = q.top + scrollY; if (y > far) continue; l.push([q.left - 14, y - 9, q.right + 14, y + q.height + 9]); }
    const J = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])], A2 = a => (a[2] - a[0]) * (a[3] - a[1]); for (;;) { let best = null, m = 1e12; for (let a = 0; a < l.length; a++) for (let b = a + 1; b < l.length; b++) { const w = A2(J(l[a], l[b])) - A2(l[a]) - A2(l[b]); if (w < m) { m = w; best = [a, b]; } } if (!best || l.length <= NB[Q] && m > 1500) break; l[best[0]] = J(l[best[0]], l[best[1]]); l.splice(best[1], 1); }
    for (const b of l) GB.push({ x: b[0], y: b[1], w: b[2] - b[0], h: b[3] - b[1], soft: 10, amt: .8 }); }
  function words(){ if (!gAuto) return; GB.length = 0; if (goal.stage !== "page") { if (!goal.champ && !current && mode !== "champ") around(); return; } if (wrapEl.dataset.open !== "true") return; const y = wrapEl.scrollTop; for (const [q, soft, amt, f] of [["#panel .hero h2", 16, .8, letters], ["#panel .hero .title", 12, .8, letters], ["#panel .stabs", 12, .6, letters], ["#panel .sheet-cols", 26, .8, FX.rect]]) { const b = f($(q)); if (b) GB.push({ x: b.left - soft, y: b.top + y - soft, w: b.width + soft * 2, h: Math.min(b.height, vh * 3) + soft * 2, soft, amt }); } }
  function boxes(){ const y = scrollAt * vh; for (let i = 0; i < NB[Q]; i++) { const b = GB[i], j = i * 4; if (!b || !(b.w > 0) || !(b.h > 0)) { bufS[j] = 0; continue; } bufB[j] = ((b.x + b.w / 2) / vw - .5) * asp; bufB[j + 1] = .5 - (b.y - y + b.h / 2) / vh; bufB[j + 2] = b.w / 2 / vh; bufB[j + 3] = b.h / 2 / vh; const f = clamp(b.soft == null ? 30 : b.soft, 0, 400) / vh; bufS[j] = clamp(b.amt == null ? .8 : b.amt, 0, 1); bufS[j + 1] = f; bufS[j + 2] = (vw < 900 ? clamp(b.h * .8, 34, 90) : clamp(b.h * 1.1, vw * .075, vw * .135)) / vh; /* never a narrow rim: that is what reads as a box */ /* a thin line of words needs only a thin edge */ } }
  function frame(o = {}){ framed = true; if (o.ground !== undefined) { scrolled(); GB.length = 0; gAuto = !Array.isArray(o.ground); if (!gAuto) for (const b of o.ground) { if (b && GB.length < NB[Q]) GB.push(b); } else words(); } const D = { ...FR }, n = (k, v) => { if (v !== undefined) ft[k] = v == null || !isFinite(v) ? D[k] : v; }; n("x", o.x); n("y", o.y); n("zoom", o.zoom); n("dim", o.dim); n("blur", o.blur); if (o.shift !== undefined) { if (o.shift && isFinite(o.shift.x) && isFinite(o.shift.y)) { const x = (o.shift.x / vw - .5) * asp, y = .5 - o.shift.y / vh; if (ft.sk === 0 && fr.sk < .02) { fr.sx = x; fr.sy = y; } ft.sx = x; ft.sy = y; ft.sk = 1; } else ft.sk = 0; } if (o.floor !== undefined) { ft.fy = o.floor ? clamp(o.floor.y, -.5, 1.5) : FR.fy; ft.fa = o.floor ? clamp(o.floor.amt == null ? .8 : o.floor.amt, 0, 1) : 0; } if (o.side !== undefined) { ft.dx = o.side ? clamp(o.side.x, -.5, 1.5) : FR.dx; ft.da = o.side ? clamp(o.side.amt == null ? .6 : o.side.amt, 0, 1) : 0; } ft.dim = clamp(ft.dim, 0, 1); ft.blur = clamp(ft.blur, 0, 1); stir(); }
  function springs(dt){ const w = 9.5; for (const k in fr) { const x = fr[k] - ft[k]; if (x === 0 && fv[k] === 0) continue; const h = dt / 2; for (let i = 0; i < 2; i++) { fv[k] += (-w * w * (fr[k] - ft[k]) - 2 * w * fv[k]) * h; fr[k] += fv[k] * h; } if (Math.abs(fr[k] - ft[k]) < 1e-4 && Math.abs(fv[k]) < 1e-3) { fr[k] = ft[k]; fv[k] = 0; } } }

  /* ----- the way from one place to the next. Every kind is a list of numbers that follow from how far along it is (e, in ms), so it can be held, stepped and cut short -----
     travel: a breath back, a dive into the light, fog rushes past, the seam splits the picture on the side you are heading for, and light sweeps over the new place as you come out
     tear:   a champion. The seam strikes at the card you pressed and their realm floods out · swap: the same, quicker · heal: it draws shut on the card again */
  const KIND = { travel: 900, tear: 860, swap: 640, heal: 640, fade: 520 }, N0 = { za: 0, zb: 0, xa: 0, xb: 0, open: 0, len: 0, lit: 0, rush: 0, vel: 0, sweep: 0, swa: 0, melt: -1, bend: .05, tilt: 0, inv: false }, S = { ...N0 };
  const io = k => k * k * (3 - 2 * k), out3 = k => 1 - (1 - k) ** 3, out4 = k => 1 - (1 - k) ** 4, in2 = k => k * k, seg = (e, a, b) => clamp((e - a) / (b - a), 0, 1), hump = (e, a, b, c) => seg(e, a, b) * (1 - seg(e, b, c));
  function shape(t){ const e = t.e, d = t.dir, far = asp * .75 + .55; Object.assign(S, N0); S.inv = t.kind === "heal";
    if (t.kind === "travel") { const br = Math.sin(Math.PI * seg(e, 0, 150)); S.za = -.045 * br + 1.15 * in2(seg(e, 90, 600)); S.xa = d * .035 * in2(seg(e, 90, 560)); S.zb = -.24 * (1 - out4(seg(e, 250, 900))); S.xb = -d * .030 * (1 - out3(seg(e, 260, 900))); S.len = .02 + 1.1 * out3(seg(e, 190, 330)) + 3.6 * in2(seg(e, 330, 620)); S.open = .004 * seg(e, 200, 260) + far * 1.25 * in2(seg(e, 270, 700)) * (1 + .25 * seg(e, 500, 700)); S.lit = seg(e, 180, 300) * (1 - .92 * seg(e, 560, 760)) * (1 - seg(e, 760, 860)); S.rush = hump(e, 60, 330, 800); S.vel = .11 * hump(e, 110, 400, 760); S.tilt = d * .11; S.bend = .06; S.sweep = lerp(-.5, 1.6, out3(seg(e, 420, 900))); S.swa = .9 * hump(e, 420, 600, 900); }
    else if (t.kind === "tear" || t.kind === "swap") { const q = t.kind === "swap" ? 1.35 : 1, x = e * q; S.za = -.02 * Math.sin(Math.PI * seg(x, 0, 110)) + .16 * in2(seg(x, 80, 600)); S.zb = .30 * (1 - out4(seg(x, 130, 860))); S.len = .62 * out3(seg(x, 50, 190)) + 3.8 * in2(seg(x, 170, 560)); S.open = .004 * seg(x, 60, 150) + .018 * out3(seg(x, 120, 230)) + far * 1.9 * in2(seg(x, 200, 640)); S.lit = 1.25 * seg(x, 40, 120) * (1 - .9 * seg(x, 460, 700)) * (1 - seg(x, 700, 820)); S.rush = .5 * hump(x, 120, 300, 720); S.vel = .07 * hump(x, 120, 300, 620); S.bend = .035 + .05 * seg(x, 190, 600); S.tilt = .10 * (t.at[0] > .5 ? 1 : -1); S.sweep = lerp(-.3, 1.7, out3(seg(x, 360, 860))); S.swa = .6 * hump(x, 360, 520, 860); }
    else if (t.kind === "heal") { S.za = .10 * in2(seg(e, 0, 420)); S.zb = -.07 * (1 - out4(seg(e, 40, 640))); S.open = far * 1.9 * (1 - out3(seg(e, 0, 330))) * (1 - seg(e, 260, 400)) + .012 * (1 - seg(e, 360, 520)); S.len = lerp(3.8, .16, out3(seg(e, 90, 470))) * (1 - .9 * seg(e, 470, 620)); S.lit = 1.1 * seg(e, 0, 120) * (1 - seg(e, 470, 630)); S.bend = .05; S.tilt = .10 * (t.at[0] > .5 ? 1 : -1); S.rush = .3 * hump(e, 0, 140, 420); }
    else S.melt = io(seg(e, 0, t.ms)); }
  function finish(){ const t = T; T = null; if (t) { A = B; B = null; if (snap) { free(snap); snap = null; } A.z = 0; A.cx = 0; arrive(); for (const f of t.done) f(); } }
  const arrive = () => { dispatchEvent(new CustomEvent("world:arrive", { detail: { place: A ? A.place : goal.place, champ: goal.champ, stage: goal.stage } })); };
  /* the new way. v is where to; whoever waited for the old one is told it is over */
  function depart(v, kind, at, dir, ms){ return new Promise(res => { if (T) { const old = T; still(); T = null; for (const f of old.done) f(); } B = v; T = { kind, ms: ms || KIND[kind], e: 0, held: 0, at: at || [.5, .5], dir: dir || 1, seed: Math.random(), done: [res], hold: kind === "travel" ? 240 : kind === "heal" ? 0 : kind === "fade" ? 0 : 190 }; stir(); if (kind === "cut") finish(); }); }
  /* the picture as it is now, kept as a still, to leave from in the middle of a journey */
  function still(){ if (!RT || !gl || gl.isContextLost()) { A = B || A; return; } if (!snap) snap = target(RT.w, RT.h, fmt); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, RT.hd.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, snap.f); gl.blitFramebuffer(0, 0, RT.w, RT.h, 0, 0, RT.w, RT.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); into(null); A = { ...(B || A), still: snap, ch: null, old: null }; }
  const loaded = v => !v || (v.room.ok || v.room.gone) && (!v.ch || settled(only(v.ch)));

  const put = p => p && isFinite(p.x) && isFinite(p.y) ? [clamp(p.x / vw, -.1, 1.1), clamp(p.y / vh, -.1, 1.1)] : null;
  let led = 0, ledKey = ""; const lead = () => { led = performance.now() + 1500; ledKey = key(); }; /* somebody said where to go before the page got there: the world doesn't turn back meanwhile */
  function place(id, o = {}){ if (!PLACES[id]) return Promise.resolve(); lead(); const to = { place: id, champ: null, stage: null }; if (same(goal, to)) return T ? new Promise(r => T.done.push(r)) : Promise.resolve(); const was = goal; goal = to; clearSigs(); mark(); base(); weatherOf(); if (!on || !A) { if (A) { A = view(id, null, null); } setTimeout(arrive); return Promise.resolve(); }
    if (was.place === id && was.stage === "hall") { const v = B || A; if (v.ch) { v.ch.to = 0; v.old = v.ch; v.ch = null; } setTimeout(arrive); return Promise.resolve(); } /* the stage empties, the place stays */
    const at = put(o.from), kind = o.kind === "cut" ? "cut" : o.kind === "fade" ? "fade" : was.champ && was.stage === "page" && at ? "heal" : "travel", a = ORDER.indexOf(was.place), b = ORDER.indexOf(id), dir = o.dir || (was.champ && was.stage === "page" ? -1 : Math.sign(b - a) || 1); return depart(view(id, null, null), kind, kind === "travel" ? [.5 + dir * .16, .5] : at, dir); }
  /* who may move the world. Going somewhere (a tab, a champion's page) is deliberate, and the last one wins. A champion on the hall's stage is a guest: the hall changes them by itself (you rest on a card, the
     world arrives), so a guest never turns round a journey somebody asked for, and never takes the place of a page that is opening or open. The hall asks again when the world arrives there */
  const guest = at => { const led_ = ledKey && performance.now() < led && ledKey === key(); return !(goal.stage === "page" ? led_ || current === goal.champ : led_ && goal.place !== at); };
  function champ(id, o = {}){ if (typeof byId !== "undefined" && !byId[id]) return Promise.resolve(); if (o.stage === "hall") { if (!guest(PLACES[o.place] ? o.place : "hall")) return Promise.resolve(); } else lead(); const w = who(id), hall = o.stage === "hall", to = { place: hall ? PLACES[o.place] ? o.place : "hall" : PLACES[o.realm] ? o.realm : w.realm, champ: id, stage: hall ? "hall" : "page" }; if (same(goal, to)) { if (o.via === "signature") play(o.sig || w.sig, id, o); return T ? new Promise(r => T.done.push(r)) : Promise.resolve(); }
    const was = goal; goal = to; clearSigs(hall && was.stage === "hall"); if (!hall && was.champ !== id) pageY = 0; mark(); base(); weatherOf(); if (!on || !A) { if (A) A = view(to.place, lay0(id, { stage: to.stage }), to.stage); setTimeout(arrive); return Promise.resolve(); }
    const at = put(o.at), sig = o.via === "signature" && play(o.sig || w.sig, id, o); let p;
    if (hall && was.place === to.place && was.stage !== "page") { const v = B || A, l = lay0(id, { stage: "hall", sp: o.via === "cut" ? 99 : 2.2 }); if (v.ch) { v.ch.to = 0; v.ch.sp = 2.8; v.old = v.ch; } v.ch = l; p = T ? new Promise(r => T.done.push(r)) : new Promise(r => { l.land = r; }); stir(); }
    else { const v = view(to.place, lay0(id, { stage: to.stage, sp: o.via === "fade" ? 2.4 : 1.9 }), to.stage); p = depart(v, o.via === "cut" ? "cut" : o.via === "fade" ? "fade" : was.stage === "page" ? "swap" : "tear", at || [.5, .42], 1); if (o.via === "cut") v.ch.k = 1; else if (o.via !== "fade") flash(w.a, .9, 700, 130); }
    return sig ? Promise.all([p, sig]).then(() => {}) : p; }
  function preload(id){ if (!on || !id) return; if (PLACES[id]) { room(id); return; } const w = who(id), u = enter(id); pic(u.h || u.c, { mip: true }); room(w.realm); if (w.sig) warm(w.sig, id); }

  /* ----- light that comes and goes, ripples, weather, mood ----- */
  const FL = { c: [0, 0, 0], p: 0, t: 0, ms: 1, wait: 0 }, flash = (c, p = 1, ms = 500, wait = 0) => { FL.c = c.map(v => v * v); FL.p = p; FL.t = 0; FL.ms = Math.max(60, ms); FL.wait = wait; stir(); };
  const col = c => Array.isArray(c) ? Math.max(...c) > 1 ? c.map(v => v / 255) : c : /^#[0-9a-f]{6}$/i.test(c || "") ? GLX.rgb(c) : [.5, .96, .92];
  function light(c, p = 1, ms = 500){ if (on) flash(col(c), clamp(p, 0, 4), ms); }
  const waves = Array.from({ length: 4 }, () => ({ x: 0, y: 0, t: 0, p: 0, c: [0, 1, 1] })), bufW = new Float32Array(16), bufC = new Float32Array(12); let nw = 0;
  function pulse(x, y, power = 1, c){ if (!on || FLOW.lv() !== 2) return; const w = waves[nw = (nw + 1) % 4], k = col(c); w.x = (x / vw - .5) * asp; w.y = .5 - y / vh; w.t = 0; w.p = clamp(power, 0, 1.6) * (goal.stage === "page" ? .75 : 1); w.c = k.map(v => v * v); stir(); }
  /* kind: how many (on a big chip), size, spin, stretch, flip · velocity x, y, sway, its speed · shape, over instead of light · alpha, light, twinkle, how many are far · colours: 0 a, 1 b, or its own */
  const BITS = { dust: [420, .0030, 0, 0, 0, .006, -.004, .012, .8, 0, 0, .34, .9, .7, 1.1, [.9, .85, .75], [.7, .75, .9]], motes: [260, .0046, 0, 0, 0, .004, -.014, .020, 1, 0, 0, .55, 1.6, .9, 1.3, 0, 1], embers: [420, .0042, 0, .030, 0, .035, -.085, .030, 2.2, 2, 0, .85, 3.2, .8, 1.2, [1, .36, .08], [1, .62, .20]], sparks: [300, .0030, 0, .045, 0, .060, -.13, .035, 3, 2, 0, .9, 4, .6, 1.4, [1, .55, .16], 0],
    snow: [620, .0058, .3, 0, 0, .022, .070, .020, 1.2, 7, 1, .75, .85, 0, 1.1, [.80, .90, 1], [.95, .98, 1]], rain: [700, .0014, 0, .055, 0, -.09, 1.25, 0, 1, 1, 0, .34, .85, 0, 1, [.50, .66, .95], [.75, .85, 1]], petals: [170, .0130, .9, 0, 1, .070, .062, .040, 1.3, 3, 1, .95, .85, 0, .9, [.95, .42, .62], [1, .74, .84]], leaves: [120, .0125, .8, 0, 1, .085, .070, .050, 1.2, 4, 1, .95, .75, 0, .9, [.36, .52, .12], [.72, .46, .10]],
    sand: [620, .0017, 0, .070, 0, .34, .030, .030, 1.6, 1, 0, .32, .9, .3, .9, [1, .74, .42], [.85, .58, .30]], stars: [340, .0032, 0, 0, 0, .0016, -.0010, .002, .3, 2, 0, .9, 2.2, 1, 1.9, [.85, .90, 1], 0], spores: [220, .0058, 0, 0, 0, .008, -.020, .034, .9, 2, 0, .5, 1.4, .9, 1.1, 0, 1], mist: [34, .150, .06, 0, 0, .012, -.002, .030, .4, 5, 1, .13, .30, 0, .8, [.55, .72, .85], [.75, .82, .95]], bubbles: [150, .0062, 0, 0, 0, .004, -.050, .022, 1.7, 6, 0, .5, .8, 0, 1.1, [.45, .90, .95], [.80, 1, 1]] };
  const sky = [{ k: null, a: 0, to: 0, seed: 1 }, { k: null, a: 0, to: 0, seed: 7000 }]; let forced = undefined;
  function setSky(k, amt){ if (!BITS[k]) k = null; amt = clamp(amt == null ? 1 : amt, 0, 1); const c = sky.find(s => s.k === k && k); for (const s of sky) s.to = 0; if (!k || !amt) return; if (c) { c.to = amt; return; } const s = sky[0].a <= sky[1].a ? sky[0] : sky[1]; s.k = k; s.a = 0; s.to = amt; }
  function weatherOf(){ if (forced !== undefined) return; const w = goal.champ && goal.stage === "page" ? who(goal.champ) : null, S = PLACES[goal.place]; let k = S.w, a = S.amt; if (w && w.weather) { const x = w.weather; if (typeof x === "string") { k = x; a = .9; } else { k = x.kind || k; a = x.amount == null ? .9 : x.amount; } } setSky(k, a); }
  function weather(k, amt){ if (k == null) { forced = undefined; weatherOf(); } else { forced = k; setSky(k, amt); } stir(); }
  const GR = { sat: 1, gain: 1, tint: [1, 1, 1] }, gr = { sat: 1, gain: 1, tint: [1, 1, 1] }, mood = (o = {}) => { const g = o.grade || {}; GR.sat = g.sat == null ? 1 : g.sat; GR.gain = g.gain == null ? 1 : g.gain; GR.tint = Array.isArray(g.tint) ? g.tint : [1, 1, 1]; stir(); };
  /* the colours everything alive uses: the place's own light, or the champion's */
  const hue = { a: [.07, .8, .74], b: [.85, .63, .25] };
  let thOf = null, th = null; const theme = () => { if (thOf === goal) return th; thOf = goal; const w = goal.champ && who(goal.champ); return th = w ? [w.a, w.b] : [PLACES[goal.place].lc, GOLDL]; }; /* goal is a new object every time it changes */

  let tiny = null;
  /* ================================================================ signatures ================================================================ */
  const SG = new Map(), sigs = [];
  /* a signature that stays behind as a trace is kept: it is over for whoever waited, and counts for nothing but the picture. clearSigs(true) takes only the trace */
  let noTrace = false; const clearSigs = only => { for (let i = sigs.length - 1; i >= 0; i--) if (!only || sigs[i].kept) { sigs[i].done(); sigs.splice(i, 1); } }, playing = () => { let n = 0; for (const s of sigs) if (!s.kept) n++; return n; };
  const LIBU = "uniform float uP,uS,uT,uAsp;uniform vec2 uAt,uFace,uSRes;uniform vec4 uArt;uniform vec3 uA,uB,uHot;uniform sampler2D uD,uRgb;uniform vec4 uSWin;\n" + NZ + `float seamx(float y,float t){return sin(y*2.3+1.7)*.5+.55*sin(y*5.1-t*.4)*.35;}
vec3 art(vec2 p){vec2 c=vec2((p.x-uArt.x)/max(uArt.z-uArt.x,1e-4),(uArt.w-p.y)/max(uArt.w-uArt.y,1e-4));if(c.x<0.||c.y<0.||c.x>1.||c.y>1.)return vec3(0.);vec3 a=textureLod(uRgb,c,0.).rgb;return a*a;}
float dep(vec2 p){return textureLod(uD,uSWin.xy+vec2(p.x/uAsp,-p.y)*uSWin.zw,1.).r;}
`;
  const sig = (name, fn, o = {}) => { SG.set(name, { fn, ms: o.ms || 1400, keep: !!o.keep }); };
  const O = { gl: null, kit: null, layer: "back", t: 0, sec: 0, ms: 1, params: {}, kept: false, at: [0, 0], face: [0, 0], art: [0, 0, 0, 0], colors: { a: [1, 1, 1], b: [1, 1, 1], hot: [1, 1, 1] }, tex: { art: null, noise: null, depth: null, map: null } };
  let dry = false, rough = 0, lyr = null; /* dry: only have the programs made and used once, on four pixels nobody sees; rough: how many weren't ready yet */
  function sprog(k, points, frag, vert){ let g = own.get(k); if (!g) { g = program(points ? `#version 300 es\n${HEAD.slice(16)}layout(location=0) in vec2 a;out vec2 zq;out vec4 zc;uniform float uSeed;\n${LIBU}${vert}\nvoid main(){int i=gl_InstanceID;float n=float(i)*4.+uSeed;vec4 r=vec4(h4(n+1.),h4(n+2.),h4(n+3.),h4(n+4.)),r2=vec4(h4(n+40001.),h4(n+40002.),h4(n+40003.),h4(n+40004.));vec2 pos=vec2(0.),size=vec2(0.);float ro=0.;vec4 col=vec4(0.);pt(i,r,r2,pos,size,ro,col);vec2 m=a*size;float c=cos(ro),s=sin(ro);pos+=vec2(c*m.x-s*m.y,s*m.x+c*m.y);zq=a;zc=col;gl_Position=vec4(pos.x*2./uAsp,pos.y*2.,0.,1.);}` : VERT,
      HEAD + enc(hdr) + LIBU + (points ? `in vec2 zq;in vec4 zc;out vec4 zo;\n${frag || "vec4 dot4(vec2 q,vec4 col){float a=sst(1.,0.,length(q));return col*a*a;}"}\nvoid main(){vec4 c=dot4(zq,zc);if(!(abs(c.r)+abs(c.g)+abs(c.b)+abs(c.a)<1e4))discard;zo=vec4(enc(c.rgb),clamp(c.a,0.,1.));}` : `out vec4 zo;\n${frag}\nvoid main(){vec2 uv=gl_FragCoord.xy/uSRes;vec4 c=fx((uv-.5)*vec2(uAsp,1.),uv);if(!(abs(c.r)+abs(c.g)+abs(c.b)+abs(c.a)<1e4))discard;zo=vec4(enc(c.rgb),clamp(c.a,0.,1.));}`)); g.name = "sig " + k; own.set(k, g); }
    g.used = ++seq; if (!done(g)) { rough++; return null; } if (!good(g)) return null; return g; }
  function given(o, U){ const w = lyr; u1("uP", o.t); u1("uS", o.sec); u1("uT", clock); u1("uAsp", asp); u2("uAt", o.at[0], o.at[1]); u2("uFace", o.face[0], o.face[1]); u4("uArt", o.art[0], o.art[1], o.art[2], o.art[3]); u3("uA", o.colors.a); u3("uB", o.colors.b); u3("uHot", o.colors.hot); u2("uSRes", RT.w, RT.h); if (w) u4("uSWin", w.win[0], w.win[1], w.win[2], w.win[3]); bind(1, o.tex.map, "uD"); bind(2, noise, "uN"); bind(3, o.tex.art, "uRgb"); let n = 4;
    if (U) for (const k in U) { const v = U[k]; if (typeof v === "number") u1(k, v); else if (v && v.tex) bind(n++, v.tex, k); else if (v && v.length === 2) u2(k, v[0], v[1]); else if (v && v.length === 3) u3(k, v); else if (v) u4(k, v[0], v[1], v[2], v[3]); } }
  const small = () => { if (!tiny) tiny = target(4, 4, fmt); into(tiny); };
  const kit = { get tier(){ return Q; }, get asp(){ return asp; }, lerp, k: (a, b) => { const x = clamp((O.t - a) / (b - a || 1e-6), 0, 1); return x * x * (3 - 2 * x); },
    pass(k, frag, U, o = {}){ const g = sprog(k, false, frag); if (!g) return; if (dry) small(); use(g); mode2(o.blend === "over" ? "pm" : o.blend === "mul" ? "mul" : "add"); given(O, U); if (dry) { full(); return; } const b = o.box; if (b) { const x0 = clamp(Math.floor((b[0] / asp + .5) * RT.w), 0, RT.w), x1 = clamp(Math.ceil((b[2] / asp + .5) * RT.w), 0, RT.w), y0 = clamp(Math.floor((b[1] + .5) * RT.h), 0, RT.h), y1 = clamp(Math.ceil((b[3] + .5) * RT.h), 0, RT.h); if (x1 <= x0 || y1 <= y0) return; gl.enable(gl.SCISSOR_TEST); gl.scissor(x0, y0, x1 - x0, y1 - y0); } full(); if (b) gl.disable(gl.SCISSOR_TEST); },
    points(k, s, U, o = {}){ const g = sprog(k, true, s.frag, s.vert); if (!g) return; if (dry) small(); use(g); mode2(o.blend === "over" ? "pm" : "add"); given(O, U); if (dry) { u1("uSeed", 0); quad(1); return; } u1("uSeed", s.seed || 0); quad(Math.max(1, Math.round(Math.min(s.n, 4000) * [.35, .65, 1][Q]))); } };
  function run(s, layer){ O.gl = gl; O.kit = kit; O.layer = layer; O.t = s.kept ? 1 : clamp(s.e / s.ms, 0, 1); O.kept = !!s.kept; O.sec = s.e / 1000; O.ms = s.ms; O.params = s.params; O.at = s.at; O.colors = s.colors; const l = lyr && lyr.box, ch = B && B.ch || A && A.ch; if (s.face) O.face = s.face; else if (l) { O.face = lyr.face; } O.art = l || O.art; O.tex.art = ch && artTex(ch) ? artTex(ch).tex : blank; O.tex.noise = noise; O.tex.map = O.tex.depth = lyr && lyr.map || flatMap; O.id = s.id; try { s.fn(O); } catch (x) { s.e = s.ms; s.keep = s.kept = false; if (GLX.forced) console.warn("GLX sig", s.name, x); } cur = null; gl.disable(gl.SCISSOR_TEST); }
  function play(name, id, o = {}){ const d = SG.get(name); if (!d || !on) return null; const w = id ? who(id) : { a: hue.a, b: hue.b, params: {} }, a = col(o.a || w.a).map(v => v * v), b = col(o.b || w.b).map(v => v * v), at = put(o.at) || [.5, .42], fc = put(o.face); if (id && sigs.some(s => s.kept && s.id === id)) clearSigs(true); return new Promise(res => { sigs.push({ name, id, fn: d.fn, keep: d.keep && !noTrace, kept: false, e: 0, ms: o.ms || name === w.sig && w.params && w.params.ms || d.ms, /* a champion's own length is for their own entrance, not for everything played on them */ params: { ...(w.params || {}), ...(o.params || {}) }, at: [(at[0] - .5) * asp, .5 - at[1]], face: fc && [(fc[0] - .5) * asp, .5 - fc[1]], colors: { a, b, hot: a.map(v => lerp(Math.min(1, v * 1.6), 1, .7)) }, done: res }); if (playing() > 3) { const i = sigs.findIndex(s => !s.kept); sigs[i].done(); sigs.splice(i, 1); } stir(); }); }
  /* have a signature's programs made before anybody presses: it is run without drawing */
  function warm(name, id){ const d = SG.get(name); if (!d || d.warm === gen || !gl || !RT) return; dry = true; rough = 0; const w = who(id); for (const l of ["back", "front"]) for (const e of [.02, .5, .98, 1.3]) run({ name, id, fn: d.fn, e: d.ms * e, ms: d.ms, params: w.params || {}, at: [0, 0], colors: { a: w.a, b: w.b, hot: [1, 1, 1] } }, l); dry = false; if (rough) { d.warm = 0; const again = () => { if (!on) return; if (resting()) setTimeout(again, 800); else warm(name, id); }; setTimeout(again, 260); } /* still being made by the driver: once more in a moment */ else d.warm = gen; into(null); if (own.size > 72) { const l = [...own].sort((a, b) => a[1].used - b[1].used); for (const [k, g] of l.slice(0, own.size - 72)) { gl.deleteProgram(g.p); own.delete(k); } } }

  /* ================================================================ one frame ================================================================ */
  const eye = { x: 0, y: 0, s: 0, lx: .5, ly: .5, lk: 0 }, box = [0, 0, 0, 0], vbox = [0, 0, 0, 0], faceP = [0, 0]; let scrollAt = 0, up = false;
  /* the window a view has on its painting: as large as fits, with a little spare round it for the camera to lean into */
  function aim(v, z, x){ const r = v.room, p = r.pic && r.pic.state === 3 ? r.pic.w / r.pic.h : 16 / 9, sx = (asp > p ? 1 : asp / p) / 1.085, sy = (asp > p ? p / asp : 1) / 1.085, L = r.J.light || [.5, .36], w = v.win || (v.win = [0, 0, 1, 1]), nar = clamp((1.1 - asp) * 2, 0, 1); w[0] = clamp(lerp(.5, r.J.phone != null ? r.J.phone : r.S.slice != null ? r.S.slice : L[0], nar), sx / 2 + .035, 1 - sx / 2 - .035); w[1] = .5; w[2] = sx; w[3] = sy; if (sx > .92) w[0] = .5;
    v.L = L; v.F = v.F || [0, 0]; v.F[0] = lerp(w[0], L[0], .6); v.F[1] = lerp(.5, L[1], .6); const cam = v.cam || (v.cam = [0, 0, 0, 0]); const t = clock; const ln = Math.min(r.lean || 1, r.S.lean || 1); cam[0] = (eye.x * .0125 * ln + fr.x * .016 + .0040 * Math.sin(t * .11) + .0016 * Math.sin(t * .29 + 1)) * sx + x; cam[1] = (eye.y * .0085 * ln + fr.y * .014 + .0026 * Math.sin(t * .137 + 2) + clamp(eye.s, 0, 1.2) * .012) * sy; cam[2] = z + .012 * Math.sin(t * .071); cam[3] = .34; return w; }
  const setView = v => { u4("uWin", v.win[0], v.win[1], v.win[2], v.win[3]); u4("uCam", v.cam[0], v.cam[1], v.cam[2], v.cam[3]); u2("uF", v.F[0], v.F[1]); };
  const setSeam = side => { u1("uAsp", asp); u1("uT", clock); const t = T; if (t && side) { IN[1] = OUT[1] = S.melt; u4("uSa", t.at[0], t.at[1], t.kind === "fade" ? 0 : S.open, S.lit); u4("uSb", S.bend, S.tilt, S.len, t.seed); u3("uMode", side > 0 ? IN : OUT); } else u3("uMode", ALL); };
  const ALL = [0, -1, 0], IN = [1, -1, 0], OUT = [-1, -1, 0], flashNow = [0, 0, 0], tintNow = [1, 1, 1];
  const lod = (r, s) => Math.max(0, Math.log2(Math.max(1e-3, r.pic.w * s / RT.w))) + fr.blur * 2.6;

  function drawPlace(v, side, sweep){ const r = v.room, D = r.S; use(P.scene); bind(0, r.ok ? r.pic.tex : blank, "uPic"); bind(1, r.map ? r.map.t : flatMap, "uMap"); bind(2, noise, "uN"); u2("uRes", RT.w, RT.h); setSeam(side); setView(v); u2("uL", v.L[0], v.L[1]); const w = r.J.water; u4("uWat", w ? w[0] : 0, w ? w[1] : 0, w ? 1 : 0, r.pic && r.pic.state === 3 ? r.pic.w / r.pic.h : 16 / 9); u4("uCur", eye.lx, eye.ly, eye.lk * (v.ch && v.stage === "page" ? .5 : 1), 26); u4("uFogK", D.d * (1 + .5 * S.rush), 0, 0, r.inK); u1("uEm", D.em); u1("uLod", r.ok ? lod(r, v.win[2]) : 0); u4("uGr", D.sat * gr.sat, D.gain * gr.gain, 0, 0); tintNow[0] = gr.tint[0]; tintNow[1] = gr.tint[1]; tintNow[2] = gr.tint[2]; u3("uTint", tintNow); u3("uLc", D.lc); u3("uFog", D.fog); u3("uFl", flashNow); if (sweep) u4("uSwp", S.sweep * asp, 3.2, T ? T.dir : 1, S.swa); else u4("uSwp", 0, 1, 1, 0); full(); }
  /* where somebody's picture lies, in p space: big enough to matter, whole, and with their face on the spot the page wants it */
  function lieOf(l, ma){ const page = l.stage === "page", nar = vw < 900 || asp < 1.1, fx = l.f[0], fy = l.f[1]; let tx, ty, w; if (page) { tx = nar ? 0 : .185 * asp; ty = nar ? .5 - .235 : .5 - .335; w = nar ? Math.max(1.02, asp * 1.02) : .84 * asp; } else { tx = nar ? 0 : .20 * asp; ty = nar ? .16 : .10; w = nar ? Math.max(.92, asp) : .70 * asp; }
    tx = lerp(tx, fr.sx, fr.sk); ty = lerp(ty, fr.sy, fr.sk); let h = w / ma, k = 1; if (page) { if (h * fy < .60 - ty) k = Math.max(k, (.60 - ty) / Math.max(.05, h * fy)); if (!nar && w * (1 - fx) < asp / 2 + .02 - tx) k = Math.max(k, (asp / 2 + .02 - tx) / Math.max(.05, w * (1 - fx))); k = Math.min(k, 1.45); ty += clamp(.57 - ty - h * k * fy, 0, .12) * (1 - fr.sk); } const e = 1 - (1 - clamp(l.k, 0, 1)) ** 3; k *= fr.zoom * (1 + .010 * Math.sin(clock * .09 + 1)) * lerp(1.10, 1, e); w *= k; h *= k;
    const px = (eye.x * .010 + fr.x * .012 + .0030 * Math.sin(clock * .11)) * -1.0, py = (eye.y * .007 + fr.y * .010) + clamp(eye.s, 0, 1.2) * .05; vbox[0] = tx - fx * w - px * -1; vbox[2] = vbox[0] + w; vbox[3] = ty + fy * h + py; vbox[1] = vbox[3] - h; faceP[0] = vbox[0] + fx * w; faceP[1] = vbox[3] - fy * h; }
  const artTex = l => { second(l); const t = only(l); return t.state === 3 ? t : null; };
  function drawArt(v, l, side){ const t = artTex(l); if (!t || l.k <= 0 || l.dead) return; lieOf(l, t.w / t.h); const D = v.room.S, page = l.stage === "page"; use(P.art); mode2("sa"); bind(0, t.tex, "uPic"); bind(1, v.room.ok ? v.room.pic.tex : blank, "uRoom"); u4("uWin", v.win[0], v.win[1], v.win[2], v.win[3]); bind(2, noise, "uN"); u4("uBox", vbox[0], vbox[1], vbox[2], vbox[3]); u2("uRes", RT.w, RT.h); setSeam(side); u2("uTs", t.w, t.h); u2("uFc", l.f[0], l.f[1]); u4("uCur", eye.lx, eye.ly, eye.lk * .6, 20); u4("uIn", l.k, l.to ? .55 * (1 - clamp(l.k, 0, 1)) : 0, 1, l.to ? .6 : 1.2); if (page) u4("uFe", 1.04, vw < 900 ? 1.02 : .62, .72, .98); else u4("uFe", 1.05, 1.02, .98, 1.12); u3("uLc", D.lc); u3("uFl", flashNow); u3("uFog", D.fog); u3("uA", hue.a); quad(0); }
  function drawView(v, side, sweep){ if (v.still) { use(P.flat); mode2(side > 0 ? "sa" : ""); bind(0, v.still.t, "uPic"); bind(2, noise, "uN"); u2("uRes", RT.w, RT.h); setSeam(side); u2("uF", T ? T.at[0] : .5, T ? T.at[1] : .5); u1("uZ", side > 0 ? 0 : Math.max(0, S.za) * .5); full(); return; }
    mode2(side > 0 ? "sa" : ""); drawPlace(v, side, sweep); const mine = v === (B || A); if (mine) { const l = v.ch; lyr = v; v.map = v.room.map ? v.room.map.t : flatMap; v.box = null; if (l) { const t = artTex(l); lieOf(l, t ? t.w / t.h : 16 / 9); for (let i = 0; i < 4; i++) box[i] = vbox[i]; v.box = box; v.face = fc2; fc2[0] = faceP[0]; fc2[1] = faceP[1]; } for (const s of sigs) run(s, "back"); }
    if (v.old) drawArt(v, v.old, side); if (v.ch) drawArt(v, v.ch, side); if (mine) for (const s of sigs) run(s, "front");
    if (v.room.fg && v.room.fg.state === 3) { use(P.fg); mode2("sa"); bind(0, v.room.fg.tex, "uPic"); bind(2, noise, "uN"); u2("uRes", RT.w, RT.h); setSeam(side); setView(v); u3("uFl", flashNow); u1("uLod", Math.max(0, Math.log2(v.room.fg.w * v.win[2] / RT.w)) + fr.blur * 2.6); full(); } }
  const dark = [1, 1, 1], fc2 = [0, 0], WHITE = [1, 1, 1];
  const hueOf = (c, d) => c === 0 ? hue.a : c === 1 ? hue.b : c || d;
  function drawSky(v, z0, z1, amt){ for (const s of sky) { if (!s.k || s.a < .01) continue; const b = BITS[s.k], n = Math.max(1, Math.round(b[0] * [.30, .6, 1][Q])); use(P.bit); mode2("pm"); bind(1, v.room.map ? v.room.map.t : flatMap, "uMap"); setView(v); u4("uVel", b[5], b[6], b[7], b[8]); u4("uSz", b[1], b[2], b[3], b[4]); u4("uZr", z0, !Q && b[9] >= 3 && b[9] <= 4 ? Math.min(z1, .92) : z1, 0, 0); /* a small chip has too few pixels for the big soft petals right in front of you */ u4("uCl", b[11] * amt, b[12], b[13], b[14]); u3("uC1", hueOf(b[15], WHITE)); u3("uC2", hueOf(b[16], WHITE)); u2("uRes", RT.w, RT.h); u1("uAsp", asp); u1("uT", clock); u1("uSeed", s.seed); u1("uAmt", s.a); u1("uN0", n); u1("uRush", S.vel * 12); u1("uAdd", b[10]); ui("uKind", b[9]); quad(n); } }

  function paint(){
    const v = B || A, a = S.inv ? B : A, b = S.inv ? A : B; if (!A) return; targets(); aim(A, S.za, S.xa); if (B) aim(B, S.zb, S.xb);
    into(RT.hd); gl.disable(gl.SCISSOR_TEST); drawView(a, b ? -1 : 0, a === v); if (b) { drawView(b, 1, b === v); if (T.kind !== "fade" && S.lit > .004) { use(P.rim); mode2("pm"); bind(2, noise, "uN"); u2("uRes", RT.w, RT.h); setSeam(1); u3("uA", hue.a); u3("uB", goal.champ ? hue.b : hue.a); full(); } }
    /* somebody's picture stands at a depth of its own: what falls behind it was drawn into it already, so only what is nearer than it goes on top */
    const w = v.still ? A : v; if (v.win) { const ch = v.ch && v.ch.k > .5; drawSky(v, ch ? .62 : 0, 9, ch ? .9 : 1); }
    if (v.win) { use(P.near); mode2("sa"); bind(2, noise, "uN"); u2("uRes", RT.w, RT.h); u1("uAsp", asp); u1("uT", clock); setView(v); const D = v.room.S; u2("uL", v.L[0], v.L[1]); u4("uNr", D.d * (v.ch && v.stage === "page" ? .40 : .62), S.rush, warp, .13); u3("uFog", D.fog); u3("uLc", D.lc); full(); }
    /* small copies, then back up again */
    mode2(""); use(P.down); let s = RT.hd; for (let i = 0; i < RT.d.length; i++) { const t = RT.d[i]; into(t); bind(0, s.t, "uPic"); u2("uTx", 1 / s.w, 1 / s.h); u2("uRes", t.w, t.h); u1("uK", i ? 0 : .12); full(); s = t; }
    use(P.up); for (let i = RT.u.length - 1; i >= 0; i--) { const t = RT.u[i]; into(t); bind(0, RT.d[i].t, "uPic"); bind(1, s.t, "uSm"); u2("uTx", 1 / s.w, 1 / s.h); u2("uRes", t.w, t.h); u1("uK", .68); full(); s = t; }
    if (RT.ry) { into(RT.ry); use(P.rays); bind(0, RT.d[1].t, "uPic"); u2("uRes", RT.ry.w, RT.ry.h); let lx = .5, ly = .6; if (v.win) { const z = 1 + v.cam[2] * .12; lx = .5 + (v.F[0] + (v.L[0] - v.F[0]) * z - v.win[0]) / v.win[2]; ly = .5 - (v.F[1] + (v.L[1] - v.F[1]) * z - v.win[1]) / v.win[3]; } u2("uL", clamp(lx, -.3, 1.3), clamp(ly, -.3, 1.3)); full(); }
    into(null); use(P.post); bind(0, RT.hd.t, "uPic"); bind(1, s.t, "uBl"); bind(2, noise, "uN"); bind(3, RT.ry ? RT.ry.t : blank, "uRy"); bind(4, (RT.u[Math.min(2, RT.u.length - 1)] || RT.d[0]).t, "uWd"); { const D = v.room.S.dk || v.room.S.fog, m = Math.max(D[0], D[1], D[2], 1e-3), h = v.ch && v.box ? v.box[3] - v.box[1] : 0; dark[0] = .22 + 1.0 * D[0] / m; dark[1] = .22 + 1.0 * D[1] / m; dark[2] = .22 + 1.0 * D[2] / m; u3("uDk", dark); u1("uGk", ground); u4("uFc", v.ch ? fc2[0] : 9, v.ch ? fc2[1] : 9, Math.max(.05, h * .15), v.ch ? .94 : 0); } u2("uRes", W, H); u1("uAsp", asp); u1("uT", clock % 97); u4("uK", .065 + .06 * S.lit, RT.ry ? .20 : 0, fr.dim, fr.blur * .85); u4("uFlo", fr.fy, fr.fa * ground, .30, 0); u4("uSid", fr.dx, fr.da * ground, .26, 0); u4("uV", S.vel, .52, 0, 0); if (T) u2("uVc", T.at[0], 1 - T.at[1]); else u2("uVc", .5, .5); boxes(); gl.uniform4fv(loc("uBx[0]"), bufB); gl.uniform4fv(loc("uBs[0]"), bufS); gl.uniform4fv(loc("uW[0]"), bufW); gl.uniform3fv(loc("uWc[0]"), bufC); full();
    for (let i = 0; i < 5; i++) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, null); }
  }

  /* ----- while a champion makes their entrance the dark ground for reading steps back, so the realm fills the screen: to a fifth, until six tenths of the way, back by nine tenths. Only while there is nothing
     to read: the moment any of the page can be seen (it arrived, the entrance was skipped, somebody scrolled) the whole ground is there at once, and stays for the rest of that entrance ----- */
  let ground = 1; const unread = () => { if (R.classList.contains("w-go")) return true; return wrapEl.dataset.open === "true" && +getComputedStyle(wrapEl).opacity < .02; };
  function lift(dt){ let s = null; if (goal.champ && goal.stage === "page") for (const x of sigs) if (!x.kept && x.id === goal.champ) { s = x; break; } if (!s || s.read) { ground = 1; return; }
    if (!unread()) { ground = 1; if (wrapEl.dataset.open === "true") { s.read = true; for (const k of ["fy", "fa", "dx", "da", "dim"]) { fr[k] = ft[k]; fv[k] = 0; } } return; }
    s.hid = (s.hid || 0) + dt * 1000; const k = s.e / s.ms; ground = lerp(1, lerp(.2, 1, io(seg(k, .6, .9))), io(seg(s.hid, 0, 160))); }

  /* ----- every program is used once, on a few pixels, while nothing happens: Metal and Direct3D only finish making one at its first use, and that must not be the moment you press. One at a time, first the world's own,
     then one of each family of entrances ----- */
  const resting = () => asleep || document.hidden || R.classList.contains("idle"), idle = f => ("requestIdleCallback" in window ? requestIdleCallback(f, { timeout: 900 }) : setTimeout(f, 60));
  function rehearse(){ const g = gen, l = [["scene", ""], ["scene", "sa"], ["art", "sa"], ["bit", "pm"], ["near", "sa"], ["fg", "sa"], ["rim", "pm"], ["flat", ""], ["flat", "sa"]], fam = [], seenF = new Set(); if (Q) for (const c of typeof CHAMPS !== "undefined" ? CHAMPS : []) { const n = who(c.id).sig; if (n && SG.has(n) && !seenF.has(n)) { seenF.add(n); fam.push([n, c.id]); } }
    const next = () => { if (g !== gen || !on || gl.isContextLost()) return; if (T || playing() || resting() || pend.length) { setTimeout(next, 400); return; } if (l.length) { const [n, m] = l.shift(); if (!tiny) { tiny = target(4, 4, fmt); } into(tiny); use(P[n]); mode2(m); for (let i = 0; i < 4; i++) bind(i, i === 2 ? noise : blank); if (n === "bit" || n === "art") quad(n === "bit" ? 1 : 0); else full(); into(null); }
      else { const f = fam.shift(); if (!f) return; warm(f[0], f[1]); } setTimeout(() => idle(next), 90); }; setTimeout(() => idle(next), 700); }
  addEventListener("world:ready", rehearse);

  /* ----- asleep and awake: 40 seconds after you last touched anything (15 on a phone) the world slows to a stop, and one movement wakes it ----- */
  let touched = performance.now(), drawn = 0, pace = 1, asleep = false; const wake = () => { touched = performance.now(); if (asleep) { asleep = false; R.classList.remove("asleep"); } }; /* taking the class off starts the loops again (flow.js watches it) */
  for (const e of ["pointermove", "pointerdown", "keydown", "wheel", "scroll", "touchmove"]) addEventListener(e, wake, { passive: true, capture: true });
  /* the page asking for something (a picture placed, a flash, a signature) isn't a person touching it: it gets a few seconds of life, or a page that arranges itself would keep the world up for nobody */
  const patience = () => vw < 900 ? 15e3 : 40e3, stir = () => { touched = Math.max(touched, performance.now() - patience() + 4e3); if (asleep) { asleep = false; R.classList.remove("asleep"); } }, poke = () => { if (asleep) stir(); };
  /* ----- keeping up: if frames come late while it runs, it draws fewer pixels, then goes away until Rift is opened again ----- */
  const fit = { n: 0, late: 0, last: 0 }; let tired = 0; function keep(){ if (GLX.forced) return; const t = performance.now(), d = t - fit.last; fit.last = t; if (d > 400) return; fit.n++; if (d > (STEPS[step][2] === 60 ? 26 : 46)) fit.late++; if (fit.n < 90) return; const bad = fit.late / fit.n; fit.n = fit.late = 0; if (bad < .4) return; if (!noTrace && sigs.some(s => s.kept)) { noTrace = true; clearSigs(true); return; } /* traces go first; the pixels only if that wasn't enough */ if (step < STEPS.length - 1) { step++; size(); restart(); } else if (++tired > 1) off(); else { off(); setTimeout(() => { if (FX.level === 2) resume(); }, 6e5); } } /* one busy spell (a game loading) only puts it away for ten minutes */

  function draw(_, dt){
    if (!on || !ready0 || gl.isContextLost()) return; const now = performance.now(), sleepy = !T && !playing() && !pend.length && now - touched > patience() && FLOW.held === false; const real = clamp((now - drawn) / 1000, dt, 1); drawn = now; pace = lerp(pace, sleepy ? 0 : 1, 1 - Math.exp(-(sleepy ? real * .9 : dt * 6))); /* falling asleep goes by the clock on the wall: a slow computer draws few frames, and it is the one that needs to stop */ if (sleepy && pace < .012) { fit.last = 0; asleep = true; R.classList.add("asleep"); return false; } keep(); if (!on) return false;
    follow(false); clock += dt * pace; if (clock > 3600) clock -= 3600; if (!T || T.e + T.held > 200) { upload(); for (const r of rooms.values()) if (!r.ok && prep(r)) break; } /* a large picture handed over takes a moment, and never one of the first 200 ms after a press */ for (const r of rooms.values()) if (r.ok && r.inK < 1) r.inK = Math.min(1, r.inK + (live(r) ? dt * 2.2 : 1));
    const th = theme(), k = 1 - Math.exp(-dt * (T ? 9 : 3)); for (let i = 0; i < 3; i++) { hue.a[i] = lerp(hue.a[i], th[0][i], k); hue.b[i] = lerp(hue.b[i], th[1][i], k); gr.tint[i] = lerp(gr.tint[i], GR.tint[i], k); } gr.sat = lerp(gr.sat, GR.sat, k); gr.gain = lerp(gr.gain, GR.gain, k);
    const p = FLOW.ptr, kp = 1 - Math.exp(-dt * 4.5), inn = p.in; eye.x = lerp(eye.x, inn ? clamp(p.x / vw * 2 - 1, -1, 1) : 0, kp * .7); eye.y = lerp(eye.y, inn ? clamp(p.y / vh * 2 - 1, -1, 1) : 0, kp * .7); if (inn) { if (eye.lk < .02) { eye.lx = p.x / vw; eye.ly = p.y / vh; } const kl = 1 - Math.exp(-dt * 11); eye.lx = lerp(eye.lx, p.x / vw, kl); eye.ly = lerp(eye.ly, p.y / vh, kl); } eye.lk = lerp(eye.lk, inn ? .42 : 0, kp); eye.s = lerp(eye.s, scrollAt, kp * 1.4); springs(dt);
    for (const s of sky) { s.a += clamp(s.to - s.a, -dt * 1.1, dt * .9); if (s.a <= 0 && !s.to) s.k = null; }
    for (let i = 0; i < 4; i++) { const w = waves[i]; if (w.p) { w.t += dt; if (w.t > 2.6) w.p = 0; } const j = i * 4; bufW[j] = w.x; bufW[j + 1] = w.y; bufW[j + 2] = w.t; bufW[j + 3] = w.p; bufC[i * 3] = w.c[0]; bufC[i * 3 + 1] = w.c[1]; bufC[i * 3 + 2] = w.c[2]; }
    let f = 0; if (FL.p > 0) { if (FL.wait > 0) FL.wait -= dt * 1000; else { FL.t += dt * 1000; const x = FL.t / FL.ms; f = x >= 1 ? 0 : FL.p * Math.min(1, x * 12) * (1 - x) ** 2; if (x >= 1) FL.p = 0; } } for (let i = 0; i < 3; i++) flashNow[i] = f * FL.c[i];
    /* on the way: it waits a moment in the fog when the next place is still being unpacked, never longer than a glance */
    if (T) { const t = T, ms = dt * 1000; let g = ms; if (t.e + ms > t.hold && !loaded(B) && t.held < 900) { t.held += ms; g = Math.max(0, Math.min(ms, t.hold - t.e)); t.e += (ms - g) * .04; } t.e += g; warp += dt * (.35 + 2.4 * S.rush); if (warp > 64) warp -= 64; shape(t); if (t.e >= t.ms) finish(); } if (!T) Object.assign(S, N0);
    AB[0] = A; AB[1] = B; for (const v of AB) if (v) { const l = v.ch; if (l && (v === (B || A)) && l.k < 1 && (artTex(l) || only(l).state === -1) && (!T || T.e > (T.kind === "tear" ? 210 : 120))) { l.k = Math.min(1, l.k + dt * l.sp); if (l.k >= 1 && l.land) { l.land(); l.land = null; arrive(); } } const o = v.old; if (o) { o.k = Math.min(o.k, 1) - dt * o.sp; if (o.k <= 0) v.old = null; } }
    for (const s of sigs) s.e += dt * 1000; lift(dt); kept.clear(); for (const v of AB) if (v) v.room.used = ++seq; for (const v of AB) if (v && v.ch) { const t = only(v.ch); t.used = ++seq; kept.add(t); }
    paint(); for (let i = sigs.length - 1; i >= 0; i--) { const s = sigs[i]; if (s.kept || s.e < s.ms) continue; s.done(); if (s.keep && !noTrace) { clearSigs(true); s.kept = true; break; } sigs.splice(i, 1); }
    if (!seen) { seen = true; R.classList.add("w-on"); dispatchEvent(new Event("world:ready")); }
  }
  const AB = [null, null]; let seen = false;

  /* ================================================================ life ================================================================ */
  /* the world goes where the page goes by itself. Anyone who wants a certain way there says so first (place, champ), and then this finds it already on its way */
  const wrapEl = document.getElementById("panelWrap"), key = () => mode + "|" + (current || "") + "|" + (wrapEl.classList.contains("pg-go") ? 1 : 0); let ledAt = "";
  let fm = "", fc = null, fg = false; function follow(force){ const go_ = wrapEl.classList.contains("pg-go"); if (!force && ledAt && !ledKey && mode === fm && current === fc && go_ === fg) return; fm = mode; fc = current; fg = go_; const k = key(); if (!force && k === ledAt) return; if (!force && k === ledKey && performance.now() < led) return; ledAt = k; ledKey = ""; if (mode === "champ" && current && !wrapEl.classList.contains("pg-go")) { if (goal.champ !== current || goal.stage !== "page") champ(current, { via: on && A && goal.stage === "page" ? "travel" : "fade" }); ledKey = ""; return; } const h = TABS[mode] || "hall"; if (goal.place !== h || goal.stage === "page") place(h, { from: goal.stage === "page" ? home(goal.champ) : null, kind: "travel" }); ledKey = ""; }
  /* the card somebody came from, for the seam to close on */
  function home(id){ if (!on) return { x: vw / 2, y: vh * .5 }; /* the still painting has no seam, so nobody needs to know, and measuring costs a layout */ for (const e of document.querySelectorAll(`#favs [data-pick="${id}"] .pic,#grid [data-pick="${id}"] .pic`)) { const r = FX.rect(e); if (r && FX.seen(r)) return r; } return { x: vw / 2, y: vh * .5 }; }
  let wpRule = null; const wp = v => { try { if (!wpRule) { const s = new CSSStyleSheet(); s.insertRule("body::after,#panelWrap{}"); document.adoptedStyleSheets = [...document.adoptedStyleSheets, s]; wpRule = s.cssRules[0].style; } if (wpRule.getPropertyValue("--wp") !== v) wpRule.setProperty("--wp", v); } catch {} };
  const mark = () => { if (on) return; /* only the still painting reads these, and a change on the root restyles the whole page, which a press can't afford */ const p = goal.place; R.dataset.place = p; if (!files) return; const f = files.has(`s/${p}.webp`) ? "s/" : files.has(`p/${p}.webp`) ? "p/" : ""; wp(f ? `url("${new URL("assets/world/" + f + p + ".webp", document.baseURI)}")` : "none"); }; /* the still painting, for when the living one isn't there */
  let stop = null; const restart = () => { if (stop) stop(); stop = FLOW.loop(cv, draw, STEPS[step][2]); };
  const show = () => { on = true; size(); document.body.prepend(cv); if (!A) { const c = goal.champ; A = view(goal.place, c ? lay0(c, { stage: goal.stage }) : null, goal.stage); if (A.ch) A.ch.k = .4; weatherOf(); if (!framed) { base(); Object.assign(fr, ft); } } ledAt = ""; restart(); R.classList.add("ae"); if (typeof AETHER !== "undefined") AETHER.alive(true); };
  function off(){ if (!on) return; if (T) finish(); clearSigs(); if (typeof AETHER !== "undefined") AETHER.alive(false); on = false; seen = false; mark(); R.classList.remove("ae", "w-on"); if (stop) stop(); stop = null; if (cv) cv.remove(); }
  const context = () => cv.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false, failIfMajorPerformanceCaveat: !GLX.forced });
  function start(){ if (on || tried || FLOW.lv() !== 2 || !GLX.able()) return; tried = true; cv = document.createElement("canvas"); cv.id = "aether"; cv.className = "world"; cv.setAttribute("aria-hidden", "true"); try { gl = context(); } catch {} if (!gl) return; const t = TIER(), q = wantQ(); Q = q != null ? q : t === 2 ? 2 : t === 1 ? /uhd|hd graphics/i.test(GLX.chip) ? 0 : 1 : 0; step = q != null ? [5, 3, 0][q] : t === 2 ? /apple/i.test(GLX.chip) ? 1 : 0 : t === 1 ? Q ? 3 : 4 : soft() ? 5 : 4; /* a MacBook runs on its battery */
    cv.addEventListener("webglcontextlost", e => { e.preventDefault(); off(); A = B = T = null; }); cv.addEventListener("webglcontextrestored", () => { tried = true; build(); come(); }); index.then(() => { build(); come(); }); }
  /* programs are made side by side by the driver; asking about one waits for it, so nobody asks until they say they are done */
  function come(n = 0){ if (gl.isContextLost() || !P) return; if (!allReady() && n < 200) { setTimeout(come, 60, n + 1); return; } if (!par) { for (const k in P) if (!P[k].state) { if (!good(P[k])) return; setTimeout(come, 30, n + 1); return; } } if (!allGood()) return; if (!ready0) { size(); first(); } if (FX.level === 2 && !on) { A = null; show(); } }
  const resume = () => { if (on || !gl || !ready0 || gl.isContextLost()) return; for (const v of [A]) if (v && v.still) A = null; show(); follow(true); };
  /* what there is on disk: world.json (where the light is, the water, everybody's face) and the list of files the build wrote, so nothing that doesn't exist is ever asked for */
  const get = u => fetch(u).then(r => r.ok ? r.json() : null).catch(() => null), index = Promise.all([get("assets/world/world.json"), get("assets/world/files.json"), get("assets/world/hd.json")]).then(([w, f, h]) => { if (h && typeof h === "object") hdMap = h; if (w && typeof w === "object") WJ = { champs: w.champs || {}, places: w.places || {} }; files = new Set(Array.isArray(f) ? f : []); mark(); });
  addEventListener("resize", () => { if (!on) return; size(); if (!framed) base(); if (FLOW.lv() !== 2) return; wake(); pace = 1; draw(0, 0); }); /* a new size wipes the picture, so it is drawn again at once, also while the loop rests */
  addEventListener("scroll", e => { const t = e.target === document ? document.scrollingElement : e.target; if (t !== document.scrollingElement && t !== wrapEl) return; if (t === wrapEl) pageY = t.scrollTop; else listY = t.scrollTop; if ((t === wrapEl) !== !!(goal.stage === "page")) return; scrollAt = t.scrollTop / vh; for (const s of sigs) s.read = true; if (!framed && goal.stage === "page") { const k = clamp(scrollAt * 1.7, 0, 1); ft.dim = k * .62; ft.blur = k * .7; } }, { passive: true, capture: true });
  document.addEventListener("visibilitychange", () => { if (document.hidden) return; if (!tried) setTimeout(start, 300); }); /* opened in a hidden tab */
  /* motion turned down in Settings: the still painting comes back; turned up again: so does the world */
  new MutationObserver(() => { if (FX.level === 2) { if (gl && ready0) resume(); else start(); } else off(); }).observe(R, { attributes: true, attributeFilter: ["data-fx"] });
  const watchPage = new MutationObserver(() => { if (!on) follow(false); }); let wt = 0; const wordsSoon = () => { if (gAuto && on && !wt) wt = setTimeout(() => { wt = 0; words(); }, 140); }; new MutationObserver(wordsSoon).observe(document.getElementById("panel"), { childList: true, subtree: true }); new MutationObserver(wordsSoon).observe($(".wrap"), { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "aria-pressed"] }); addEventListener("world:arrive", wordsSoon); addEventListener("resize", wordsSoon); watchPage.observe(document.body, { attributes: true, attributeFilter: ["data-view", "data-tab"] }); watchPage.observe(wrapEl, { attributes: true, attributeFilter: ["data-open", "class"] });
  /* after the first screen is up, so it never slows the opening; the other tabs' places a while later, one at a time */
  const soon = () => ("requestIdleCallback" in window ? requestIdleCallback : setTimeout)(start, { timeout: 1200 }); if (document.getElementById("intro")) addEventListener("rift:done", () => setTimeout(soon, 30), { once: true }); else setTimeout(soon, 120); setTimeout(() => { if (!document.getElementById("intro")) soon(); }, 6000);
  addEventListener("world:ready", () => { let i = 0; const next = () => { if (!on || i >= ORDER.length || !Q) return; if (T || document.hidden) { setTimeout(next, 700); return; } if (memory() > BUDGET[Q] * .72) return; room(ORDER[i++]); setTimeout(next, 900); }; setTimeout(next, 1500); }, { once: true }); setTimeout(mark);

  return { letters, place, champ, preload, frame, pulse, light, weather, mood, sig, wake, start, follow, PLACES, who, play: (name, o = {}) => play(name, "id" in o ? o.id : goal.champ, o) || Promise.resolve(), get on(){ return on; }, get tier(){ return Q; }, get canvas(){ return cv; }, get at(){ return goal; }, get travelling(){ return T ? T.kind : null; }, get step(){ return step; }, get gl(){ return gl; }, set up(v){ up = v; }, get info(){ return { Q, fmt, step, W, H, scene: RT && [RT.w, RT.h], tex: tex.size, rooms: [...rooms.keys()], maps: Object.fromEntries([...rooms].filter(([, r]) => r.map).map(([k, r]) => [k, [r.map.w, r.map.h]])), own: own.size, mb: Math.round(memory()), budget: BUDGET[Q], ground, face: [fc2[0], fc2[1]], words: GB.length, sigs: sigs.map(s => [s.name, s.id, s.kept, s.e]), sky: sky.map(s => [s.k, +s.a.toFixed(2)]), e: T && T.e, held: T && T.held }; } };
})();
