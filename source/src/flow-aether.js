/* ===== The Aether: the world behind the glass =====
   One small WebGL picture behind the whole app: slow rivers of energy, a hextech lattice, drifting motes. It isn't wallpaper, it is a place, and it answers what you do:
   every hit in Rift (FX.burst) sends a wave through the lattice, the cells near your cursor wake up, and it takes the colours of where you are (a champion's own, red for Counters, gold in game).
   What it costs: up to the screen's own pixels at 60 frames a second on a graphics card, about a million at 30 on a chip built into the processor, a quarter of that on a phone; only at full motion, only with Rift in front, and it falls asleep when nobody touches anything. On a computer without a
   graphics chip, or one that can't keep up, it isn't there at all and the painted light in base.html stays, so nothing may ever depend on it.
   GLX is the shared kit (also used by flow-portal.js): GLX.make(canvas, fragment, {alpha}) returns { gl, set(name, ...values), draw() } or null. */
const GLX = (() => {
  const force = (() => { try { return localStorage.getItem("rift.gl"); } catch { return null; } })(); /* "1" even in software (tests, film strips), "0" never */
  let ok = null, soft = false, chip = "";
  /* a real graphics chip (and no high-contrast colours)? Browsers without one draw WebGL on the processor, and that belongs to the game */
  function able(){ if (ok != null) return ok; if (force === "0" || matchMedia("(forced-colors:active)").matches || document.documentElement.hasAttribute("data-mini")) return ok = false; try { const g = document.createElement("canvas").getContext("webgl", { failIfMajorPerformanceCaveat: force !== "1" }); if (!g) return ok = false;
    const d = g.getExtension("WEBGL_debug_renderer_info"), p = g.getShaderPrecisionFormat(g.FRAGMENT_SHADER, g.HIGH_FLOAT); chip = d ? String(g.getParameter(d.UNMASKED_RENDERER_WEBGL)) : ""; soft = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(chip); ok = (force === "1" || !soft) && !!p && p.precision > 0; const l = g.getExtension("WEBGL_lose_context"); if (l) l.loseContext(); } catch { ok = false; } return ok; }
  const VERT = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
  function make(canvas, frag, { alpha = false } = {}){
    if (!able()) return null; let gl; try { gl = canvas.getContext("webgl", { alpha, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power" }); } catch {} if (!gl) return null;
    let prog = null, at = {}, dead = false, checked = false; const K = { gl, get dead(){ return dead || !up(); }, onback: null };
    /* the two halves are compiled side by side by the driver; asking whether they worked waits for them, so that only happens at the first picture (or when ready() says it's free) */
    function build(){ const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }; prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, frag)); gl.bindAttribLocation(prog, 0, "a"); gl.linkProgram(prog); at = {}; checked = false; dead = false;
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); }
    const par = gl.getExtension("KHR_parallel_shader_compile"); K.ready = () => checked || !par || gl.getProgramParameter(prog, par.COMPLETION_STATUS_KHR);
    function up(){ if (checked) return !dead; checked = true; if (gl.isContextLost() || !gl.getProgramParameter(prog, gl.LINK_STATUS)) { dead = true; if (force === "1") console.warn("GLX", gl.getProgramInfoLog(prog), gl.getAttachedShaders(prog).map(s => gl.getShaderInfoLog(s)).join("\n")); return false; } gl.useProgram(prog); return true; }
    K.set = (n, ...v) => { if (!up()) return; const l = n in at ? at[n] : at[n] = gl.getUniformLocation(prog, n); if (!l) return; if (v[0] instanceof Float32Array) gl[`uniform${v[1]}fv`](l, v[0]); else gl[`uniform${v.length}f`](l, ...v); };
    K.size = (w, h) => { if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } gl.viewport(0, 0, w, h); };
    K.draw = () => { if (up()) gl.drawArrays(gl.TRIANGLES, 0, 3); };
    canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); dead = checked = true; if (K.onlost) K.onlost(); }); canvas.addEventListener("webglcontextrestored", () => { build(); if (K.onback) K.onback(); });
    build(); return K;
  }
  /* pieces of shader both pictures share: noise, slow smoke, and the hexagons of the lattice (hexa gives: xy the place inside the cell, zw which cell). sq and sst stand in for pow(x,2.) and smoothstep, which graphics chips may
     answer with nonsense for a negative x or for edges given from high to low */
  const LIB = `precision highp float;
float sq(float x){return x*x;}
float sst(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
float hexd(vec2 p){p=abs(p);return max(dot(p,vec2(.8660254,.5)),p.y);}
vec4 hexa(vec2 p){const vec2 s=vec2(1.7320508,1.);vec2 a=mod(p,s)-s*.5,b=mod(p-s*.5,s)-s*.5;vec2 g=dot(a,a)<dot(b,b)?a:b;return vec4(g,floor((p-g)/s*2.+.5));} /* the cell as two whole numbers; its middle is hexc(cell) */
vec2 hexc(vec2 k){return k*vec2(.8660254,.5);}
`;
  /* how much this machine can take, going by its graphics chip's name: 2 a card of its own (or an Apple M chip), 1 one built into the processor, 0 a phone, or software in the tests. Everything drawn starts at
     the sharpest its tier allows, up to the screen's own pixels, and steps down by itself if frames come late (keep() below) */
  const tier = () => { if (!able() || force === "1" && soft) return 0; if (/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) || innerWidth < 700) return 0; return /nvidia|geforce|rtx|gtx|quadro|radeon (rx|pro|vii)|\brx \d|arc\(tm\) [ab]\d|apple m\d/i.test(chip) ? 2 : 1; };
  const rgb = c => Array.isArray(c) ? c.map(v => v / 255) : [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255);
  return { able, make, LIB, rgb, tier, get chip(){ return chip; }, get forced(){ return force === "1"; } };
})();

const AETHER = (() => {
  const R = document.documentElement, W = 4, MOODS = { /* where you are: river, second river, how strong */
    champ: ["#12DCCB", "#7C5CFF", 1], counter: ["#FF4D6A", "#7C3BD8", .95], duo: ["#12DCCB", "#FF7FB0", .9], game: ["#F0A03A", "#12A8DC", .9], games: ["#4C8DFF", "#9C7BFF", 1] };
  const FRAG = GLX.LIB + `uniform vec2 uR,uP;uniform vec3 uA,uB;uniform float uT,uS,uL,uE,uC,uN;uniform vec4 uW[${W}];uniform vec3 uK[${W}];
float motes(vec2 p,float n,float sp,float r){p*=n;p.y-=uT*sp;p.x+=sin(uT*.13+floor(p.y)*2.4)*.35;vec2 c=floor(p),f=fract(p)-.5;float k=h1(c+n);if(k<.6)return 0.;vec2 o=vec2(h1(c+7.1),h1(c+3.7))-.5;o=o*.6+.12*vec2(sin(uT*.5+k*40.),cos(uT*.42+k*31.));float d=length(f-o);return sst(r,0.,d)*(.35+.65*pow(.5+.5*sin(uT*(.5+k)+k*50.),2.));}
void main(){
 vec2 uv=gl_FragCoord.xy/uR;float asp=uR.x/uR.y;vec2 p=(uv-.5)*vec2(asp,1.);vec2 m=(uP-.5)*vec2(asp,1.);vec2 par=m*.06;
 float lit=0.;vec3 wc=vec3(0.);vec2 push=vec2(0.);
 for(int i=0;i<${W};i++){vec4 w=uW[i];if(w.w<=0.)continue;vec2 d=p-(w.xy-.5)*vec2(asp,1.);float l=length(d),r=w.z*(1.15-w.z*.16),b=exp(-sq((l-r)*(9.-2.*min(w.z,2.))))*w.w*exp(-w.z*1.7);lit+=b;wc+=uK[i]*b;push-=d/(l+.02)*b*.05;}
 vec2 q=p+push;
 float edge=sst(.12,1.05,length((p-vec2(0.,-.06))*vec2(1.25/max(asp,.8),1.35)));
 float top=sst(.0,1.,uv.y);
 vec3 col=mix(vec3(.010,.032,.078),vec3(.022,.058,.120),top);
 float t=uT*.03;vec2 f=q*1.15+par*.7+vec2(0.,uS*.10);
 float n1=fbm(f+vec2(t,-t*.7)),n2=fbm(f*1.55+n1*1.9+vec2(-t*1.1,t*.8)),n3=fbm(f*.8-n1*1.2+vec2(t*.5,4.+t));
 float body=sst(.34,.86,n2),bod2=sst(.40,.86,n3);
 float right=sst(-.35,.75,q.x/asp*1.6+q.y*.9),left=sst(-.35,.8,-q.x/asp*1.6+q.y*.55);
 col+=uE*edge*(uA*body*(.05+.40*right)+uB*bod2*(.05+.36*left));
 float v1=pow(1.-abs(2.*n2-1.),16.),v2=pow(1.-abs(2.*n3-1.),20.);
 col+=uE*edge*(uA*v1*(.10+.40*right)*(.5+n1)+uB*v2*(.08+.30*left));
 col+=uC*vec3(.85,.72,.45)*.10*sst(.75,0.,length((p-vec2(0.,-.62))*vec2(.8,1.6)));
 float cw=uR.y/uL;vec4 h=hexa((p+par*.45+push*1.3)*cw+vec2(0.,uS*cw*.12));float e=hexd(h.xy),lw=max(.022,1.5/uL),line=sst(.5-lw,.5,e)*.9*sqrt(.026/max(lw,.026))+sst(.40,.5,e)*.16;
 float id=h1(h.zw*.37+.5),tw=pow(max(0.,sin(uT*(.16+id*.24)+id*40.)),24.);
 float near=exp(-dot(p-m,p-m)*26.)*step(0.,uP.x);
 float mask=.20+.80*edge;
 col+=line*(mix(uB,uA,top)*.085*mask+uA*tw*.38*mask+uA*near*uN+wc*1.5*(uN<.3?.42:.7));
 col+=(1.-sst(.0,.5,e))*(uA*tw*.05*mask+wc*.16+uA*near*.035);
 vec2 mp=q+par;float d1=motes(mp+par*1.2+vec2(0.,uS*.22),7.,.10,.062),d2=motes(mp*1.03+par*2.6+vec2(3.3,uS*.38),4.2,.085,.042);
 col+=mask*(uA*(d1*.5+d1*d1*.7)+mix(uA,uB,.4)*(d2*.6+d2*d2*.9))*(.5+.5*uE);
 col*=1.-.30*sst(.55,1.25,length(p*vec2(.9/max(asp,.8),1.)));
 col+=(h1(gl_FragCoord.xy+fract(uT)*61.)-.5)/200.;
 gl_FragColor=vec4(max(col,0.),1.);
}`;
  /* pixels and frames a second, best first */
  const STEPS = [[5.2e6, 60], [2.2e6, 60], [1.1e6, 30], [6e5, 30], [2.8e5, 30]]; let step = 4, tired = 0, cv = null, K = null, on = false;
  const cur = { a: GLX.rgb(MOODS.champ[0]), b: GLX.rgb(MOODS.champ[1]), e: 1, c: 1, p: [-1, .5], s: 0, up: 0 }, want = { a: [...cur.a], b: [...cur.b], e: 1, c: 1 }, waves = Array.from({ length: W }, () => ({ x: 0, y: 0, t: 0, p: 0, c: [0, 1, 1] })); let nw = 0;
  const wrap = document.getElementById("panelWrap"), bufW = new Float32Array(W * 4), bufK = new Float32Array(W * 3);
  /* a champion's own two colours (the ones its combo replay uses), kept rich enough to glow and dark enough to read over */
  const theme = id => { const T = typeof CFX !== "undefined" && CFX.THEMES[id]; if (!T) return null; const sat = v => (Math.max(...v) - Math.min(...v)) / Math.max(.01, ...v), P = [T.a, T.b].map(c => { const v = c.map(x => x / 255), hi = Math.max(...v), lo = Math.min(...v), g = (hi + lo) / 2; return v.map(x => Math.max(0, Math.min(1, (g + (x - g) * 1.35) / Math.max(.72, hi) * .86))); });
    /* a nearly white or grey colour makes smoke, not light: it borrows from its partner */ return P.map((v, i) => { const o = P[1 - i]; return sat(v) < .3 && sat(o) > sat(v) ? v.map((x, k) => x * .35 + o[k] * .55) : v; }); };
  let was = "";
  function mood(){ const id = mode === "champ" ? current : mode === "counter" ? enemy : mode === "duo" ? duoId : null, k = mode + "|" + (id || ""); if (k === was) return; was = k; const M = MOODS[mode] || MOODS.champ, T = id && mode !== "counter" && theme(id); want.a = T ? T[0] : GLX.rgb(M[0]); want.b = T ? T[1] : GLX.rgb(M[1]); want.e = T ? 1.1 : M[2]; want.c = T ? .35 : 1;
    const css = v => `rgb(${v.map(x => Math.round(x * 255)).join(" ")})`; R.style.setProperty("--ae-a", css(want.a)); R.style.setProperty("--ae-b", css(want.b)); }

  /* ----- asleep and awake: 40 seconds after you last touched anything (15 on a phone) the world slows to a stop, and one movement wakes it ----- */
  let touched = performance.now(), pace = 1; let asleep = false; const wake = () => { touched = performance.now(); if (asleep) { asleep = false; R.classList.remove("asleep"); } }; /* taking the class off starts the loops again (flow.js watches it) */ for (const e of ["pointermove", "pointerdown", "keydown", "wheel", "scroll", "touchmove"]) addEventListener(e, wake, { passive: true, capture: true });
  /* ----- keeping up: if frames come late while it runs, it draws fewer pixels, then goes away until Rift is opened again ----- */
  const fit = { n: 0, late: 0, last: 0 }; function keep(){ if (GLX.forced) return; const t = performance.now(), d = t - fit.last; fit.last = t; if (d > 400) return; fit.n++; if (d > (STEPS[step][1] === 60 ? 26 : 46)) fit.late++; if (fit.n < 90) return; const bad = fit.late / fit.n; fit.n = fit.late = 0; if (bad < .4) return; if (step < STEPS.length - 1) { step++; fresh(); restart(); } else if (++tired > 1) off(); else { off(); setTimeout(() => { if (FX.level === 2) resume(); }, 6e5); } } /* one busy spell (a game loading) only puts it away for ten minutes */

  const lerp = (a, b, k) => a + (b - a) * k;
  function size(){ const w = innerWidth, h = innerHeight, dpr = Math.min(2, devicePixelRatio || 1), k = Math.min(dpr, Math.sqrt(STEPS[step][0] / (w * h))); K.size(Math.max(2, Math.round(w * k)), Math.max(2, Math.round(h * k))); }
  function draw(t, dt){
    if (!on || K.dead) return; const now = performance.now(), sleepy = now - touched > (innerWidth < 900 ? 15e3 : 40e3) && FLOW.held === false; pace = lerp(pace, sleepy ? 0 : 1, 1 - Math.exp(-dt * (sleepy ? .9 : 6))); if (sleepy && pace < .012) { fit.last = 0; asleep = true; R.classList.add("asleep"); return false; } if (GLX.tier() < 2 && document.querySelector("#fx .pt-cv")) { fit.last = 0; return; } keep(); /* a small chip draws one picture at a time */
    mood(); const k = 1 - Math.exp(-dt * 2.6), kp = 1 - Math.exp(-dt * 7); for (let i = 0; i < 3; i++) { cur.a[i] = lerp(cur.a[i], want.a[i], k); cur.b[i] = lerp(cur.b[i], want.b[i], k); } cur.e = lerp(cur.e, want.e, k); cur.c = lerp(cur.c, want.c, k);
    const P = FLOW.ptr, px = P.in ? P.x / innerWidth : -1, py = P.in ? 1 - P.y / innerHeight : .5; if (px < 0) { cur.p[0] = -1; } else if (cur.p[0] < 0) cur.p = [px, py]; else { cur.p[0] = lerp(cur.p[0], px, kp); cur.p[1] = lerp(cur.p[1], py, kp); }
    const sy = (cur.up ? wrap.scrollTop : scrollY) / innerHeight; cur.s = Math.abs(cur.s - sy) > 3 ? sy : lerp(cur.s, sy, kp); clock += dt * pace;
    waves.forEach((w, i) => { if (w.p) { w.t += dt; if (w.t > 3) w.p = 0; } bufW.set([w.x, w.y, w.t, w.p], i * 4); bufK.set(w.c, i * 3); });
    K.set("uR", cv.width, cv.height); K.set("uT", clock); K.set("uP", cur.p[0], cur.p[1]); K.set("uA", ...cur.a); K.set("uB", ...cur.b); K.set("uE", cur.e); K.set("uC", cur.c); K.set("uN", cur.up ? .17 : .36); K.set("uS", cur.s); K.set("uL", cv.height * 58 / innerHeight); K.set("uW[0]", bufW, 4); K.set("uK[0]", bufK, 3); K.draw();
  }
  let clock = 20 + Math.random() * 60;
  /* a wave through the lattice from a place on the screen */
  function wave(x, y, power = 1, col){ if (!on || FLOW.lv() !== 2) return; const w = waves[nw = (nw + 1) % W]; w.x = x / innerWidth; w.y = 1 - y / innerHeight; w.t = 0; w.p = Math.min(1.5, power) * (cur.up ? .7 : 1); w.c = cur.up ? cur.a.map(v => v * .8 + .1) : GLX.rgb(/^#[0-9a-f]{6}$/i.test(col || "") ? col : "#7FF5EA"); wake(); }

  /* ----- a champion's page lies over the list. Once it has arrived, the world comes forward to just under it and its own dark sheet fades out; the moment it starts to leave, the sheet is back.
     flow-aether.css does the looks from :root.ae (alive) and :root.ae-up (under the open page) ----- */
  let riseT = 0; const open = () => on && FLOW.lv() === 2 && wrap.dataset.open === "true" && (s => s.position === "fixed" && s.display !== "none")(getComputedStyle(wrap)) && !wrap.classList.contains("pg-go") && !wrap.classList.contains("pg-hold"), busy = () => document.querySelector("#fx .cx,#fx .pt-tab") || wrap.getAnimations().some(a => a.playState === "running" && a.timeline === document.timeline), again = ms => { clearTimeout(riseT); riseT = setTimeout(() => { riseT = 0; look(); }, ms); };
  function lower(){ clearTimeout(riseT); riseT = 0; if (cur.up) { cur.up = 0; R.classList.remove("ae-up"); } }
  function look(){ if (!open()) { lower(); return; } if (cur.up) return; if (busy()) { again(120); return; } rise(); }
  /* at once: an entrance that covers the screen calls this just before it lets go, so the page it uncovers already lies over its own world */
  function rise(){ if (!open() || cur.up) return; clearTimeout(riseT); riseT = 0; cur.up = 1; R.classList.add("ae-up"); }

  function off(){ if (!on) return; lower(); on = false; R.classList.remove("ae"); if (cv) cv.remove(); if (stop) stop(); stop = null; }
  let stop = null, tried = false; const restart = () => { if (stop) stop(); stop = FLOW.loop(cv, draw, STEPS[step][1]); };
  function start(){ if (on || tried || FLOW.lv() !== 2 || !GLX.able()) return; tried = true; cv = document.createElement("canvas"); cv.id = "aether"; cv.setAttribute("aria-hidden", "true"); K = GLX.make(cv, FRAG); if (!K) return; K.onlost = off; K.onback = () => { if (FX.level === 2) resume(); }; let n = 0;
    const go = () => { if (!K.ready() && n++ < 100) { setTimeout(go, 60); return; } if (K.dead) return; on = true; step = [GLX.forced && innerWidth >= 900 ? 3 : 4, /uhd|hd graphics/i.test(GLX.chip) ? 3 : 2, /apple/i.test(GLX.chip) ? 1 : 0][GLX.tier()]; /* a MacBook runs on its battery */ size(); document.body.prepend(cv); restart(); R.classList.add("ae"); look(); see(); }; go(); }
  const resume = () => { if (on || !cv || !K || K.dead) return; on = true; size(); document.body.prepend(cv); restart(); R.classList.add("ae"); look(); see(); };
  document.addEventListener("visibilitychange", () => { if (document.hidden) return; if (!tried) setTimeout(start, 300); /* opened in a hidden tab */ else if (on) setTimeout(look, 50); });
  /* a new size wipes the picture, so it is drawn again at once, also while the loop rests */
  const fresh = () => { size(); if (FLOW.lv() !== 2) return; wake(); pace = 1; draw(0, 0); };
  addEventListener("resize", () => { if (on) { fresh(); look(); see(); } });
  /* the filter row only needs its dark band while cards slide under it (flow-aether.css) */
  const T = document.getElementById("tools"), bar = document.querySelector(".bar"); let q = 0, had = false; function see(){ q = 0; if (!on || !T) return; const a = FX.rect(T), b = FX.rect(bar), s = !!(a && b && scrollY > 4 && a.top <= b.top + b.height + 1); if (s !== had) T.classList.toggle("over", had = s); } if (T) addEventListener("scroll", () => { if (on && !q) q = requestAnimationFrame(see); }, { passive: true });
  new MutationObserver(look).observe(wrap, { attributes: true, attributeFilter: ["class", "data-open"] }); new MutationObserver(look).observe(document.body, { attributes: true, attributeFilter: ["data-view", "data-tab"] });
  /* motion turned down in Settings: the painted light comes back; turned up again: so does the world */
  new MutationObserver(() => { if (FX.level === 2) { if (cv && K) resume(); else start(); } else off(); }).observe(R, { attributes: true, attributeFilter: ["data-fx"] });
  /* after the first screen is up, so it never slows the opening */
  const soon = () => ("requestIdleCallback" in window ? requestIdleCallback : setTimeout)(start, { timeout: 1200 }); if (document.getElementById("intro")) addEventListener("rift:open", () => setTimeout(soon, 60), { once: true }); else setTimeout(soon, 120); setTimeout(soon, 6000);
  return { wave, lower, rise, look, theme, mood, wake, get on(){ return on; }, get up(){ return !!cur.up; }, get canvas(){ return cv; }, get step(){ return step; } };
})();
