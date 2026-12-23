/* ===== WORLD: the Fracture, a place behind the app =====
   One WebGL2 canvas. It takes a still painting (colour + depth + light mask) and stands you in it: the camera moves, fog drifts between the stones, water answers, weather falls at real depth, and a
   champion's own picture is melted into it. Without WebGL2, with motion on Light or Off, or in high contrast, flow-world.css shows the same painting still, so nothing may depend on this being on.

   ----- what other files use -----
   WORLD.on / .tier (2 a card of its own or Apple M, 1 a chip built in, 0 a phone) / .canvas / .at ({place, champ, stage} you are in or on the way to)
   WORLD.place(id, {from:{x,y}, kind:"travel"|"cut"|"fade", dir:1|-1}) -> Promise       from: a screen point in CSS px. dir is worked out from the tab order when left out
   WORLD.champ(id, {via:"signature"|"travel"|"fade"|"cut", at:{x,y}, stage:"page"|"hall", sig:"name", ms}) -> Promise      stage "page": their realm. "hall": they stand in the hall, the painting stays
   WORLD.preload(id)       the picture, the realm and the signature's programs, made ready while nothing happens
   WORLD.frame({x, y, zoom, dim, blur, shift, floor})     every one is optional, all move on springs, null puts one back to its default. place() and a new champ() reset it, so call it after them
       x, y -1..1 where the camera stands (0 the middle) · zoom 1 the champion's picture at its normal size · dim 0..1 · blur 0..1 · shift {x,y} the screen point (CSS px) their face sits on
       floor {y, amt} below this part of the screen (0 top .. 1 bottom) the picture sinks into dark ground, for reading · side {x, amt} the same from the left edge to x
   WORLD.pulse(x, y, power, color) · WORLD.light(color, power, ms) · WORLD.weather(kind|null, amount) null = the place's own · WORLD.mood({grade:{sat, gain, tint:[r,g,b]}})
       kinds: none dust embers snow rain petals leaves sand sparks stars spores mist motes bubbles
   events on window: "world:ready", "world:arrive" with detail {place, champ, stage}

   ----- signatures: WORLD.sig(name, fn, {ms}) -----
   fn(o) is called twice a frame while a champion arrives: once with o.layer "back" (after the realm, behind their picture) and once with "front" (over it). o is the same object every time, so don't keep it.
     o.gl, o.kit, o.layer, o.t 0..1 (how far along), o.sec (seconds since it began), o.ms, o.params (what SOUL gave)
     o.at [x, y] where it began, o.face [x, y] their face, both in p space (below); o.colors {a, b, hot} linear [r,g,b] triples; o.tex {art, noise, depth, map} WebGL textures
     o.art [x0, y0, x1, y1] the box their picture fills, in p space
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
   Budgets: at most 3 passes and 2 points calls a layer; loops up to 6. Try one alone: node test/sig.js Annie fire --file my-sig.js  (a film strip in one picture, see that file).

   Example:
   WORLD.sig("ring", o => {
     if (o.layer === "back") o.kit.pass("ring", `vec4 fx(vec2 p, vec2 uv){float d=abs(length(p-uFace)-uP*.9);return vec4(mix(uA,uHot,sst(.02,0.,d))*exp(-d*30.)*3.*(1.-uP),0.);}`);
     else o.kit.points("ringp", { n: 200, vert: `void pt(int i, vec4 r, vec4 r2, out vec2 pos, out vec2 size, out float rot, out vec4 col){float a=r.x*6.283;pos=uFace+vec2(cos(a),sin(a))*(.1+uP*r.y);size=vec2(.004+.006*r.z);rot=0.;col=vec4(uB*4.*(1.-uP),0.);}` });
   });

   WORLD.play(name, {at, face, a, b, params, ms}) -> Promise    runs a signature on its own over whatever is there (Victory, a rune, a test) */
const WORLD = null;
