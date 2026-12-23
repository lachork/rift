/* ===== Rite: the moments you remember =====
   Runes that ignite, items that are forged, two sides that push against each other, two champions joined by a cord of light. One language for all of them:
   gold metal is the structure (CSS and one engraved line, always there), light is what is alive or chosen (drawn here), a seam of light is change.
   KIT  one hidden WebGL2 canvas with four small shaders, shared by every panel and made the first time one is on screen. It draws a panel's picture and copies it onto that panel's own canvas, so ten panels cost one context.
        Four things can be drawn: a ribbon (energy along a path), a burn (fire round a stone), a front (two lights pressing against each other) and sparks.
        The same four can be drawn as a still picture on a plain canvas. That is what Light, Off, reduced motion and a computer without a graphics chip get.
   A panel's canvas is always the last child of its box, behind the words, so a redraw of the page only takes the canvas away and sync() puts the same one back before anything is painted. */
const RITE = (() => {
  const R = document.documentElement, $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)], TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
  const lv = () => FLOW.lv(), full = () => lv() === 2, now = () => FLOW.now(), run = (e, k, o) => FX.run(e, k, o), W = () => typeof WORLD !== "undefined" ? WORLD : null;
  const GOLD = [1, .78, .42], HOT = [1, .96, .86], TEAL = [.10, .86, .80], ICE = [.52, .92, 1], RED = [1, .27, .33], EMBER = [1, .46, .20];
  const probe = document.createElement("i"); probe.style.display = "none"; const colOf = (el, v) => { try { el.append(probe); probe.style.color = v; const m = getComputedStyle(probe).color.match(/[\d.]+/g); probe.remove(); return m.slice(0, 3).map(x => x / 255); } catch { return GOLD; } };
  const css = (c, a = 1) => `rgba(${c.map(v => Math.round(clamp(v) * 255)).join()},${a.toFixed(3)})`, tone = (c, k) => c.map(v => clamp(v * k)), blend = (a, b, k) => a.map((v, i) => mix(v, b[i], k)), rich = (c, k = 1.6) => { const m = Math.max(...c), l = (c[0] + c[1] + c[2]) / 3; return c.map(v => clamp((l + (v - l) * k) * (1 / Math.max(m, l + (m - l) * k)))); };
  /* a clock for steps of a sequence: it follows FLOW's clock, so it can be held and stepped. cancel() drops what hasn't happened yet */
  function after(ms, f){ const t = now() + ms; let off = false; if (ms <= 0) { f(); return () => {}; } FLOW.job(() => { if (off) return false; if (now() < t) return; f(); return false; }); return () => { off = true; }; }

  /* ================= KIT ================= */
  const KIT = (() => {
    const LIB = `#version 300 es
precision highp float;
float sq(float x){return x*x;}
float sst(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
in vec4 v;in vec2 q,px;out vec4 o;uniform float T,I;uniform vec3 A,B;const vec3 HOT=vec3(1.,.965,.88);
void put(vec3 c){c=min(max(c,0.),1.);o=vec4(c,max(c.r,max(c.g,c.b)));}
`, VERT = `#version 300 es
in vec4 a;in vec2 n;uniform vec2 uR;uniform float W;out vec4 v;out vec2 q,px;
void main(){vec2 p=a.xy+n*W*a.w;px=p;q=n;v=vec4(a.z,a.w,a.xy);vec2 c=p/uR*2.-1.;gl_Position=vec4(c.x,-c.y,0.,1.);}`;
    const FRAG = {
      /* energy along a path. s: how far along (px), d: how far from its middle (px). H..K is the part that is lit, S0..S1 the part being traced */
      ribbon: `uniform float H,K,W,J,L,F,N,S0,S1,M,Q;
void main(){float s=v.x,d=v.y*W,t=T*F;float on=sst(K-9.,K+9.,s)*(1.-sst(H-5.,H+5.,s)),pin=sst(0.,26.,s)*(1.-sst(L-26.,L,s));
 float w1=(fbm(vec2(s*.011-t*.9,1.7+M))-.47)*2.,w2=(ns(vec2(s*.05-t*2.6,8.3+M))-.5)*2.,y=(w1*.8+w2*.22)*N*pin;
 float c=exp(-sq((d-y)/J)),y2=sin(s*.036-t*3.1+M)*N*.8*pin+w2*N*.35,y3=sin(s*.029+2.1-t*2.4)*N*1.05*pin-w1*N*.3;
 float st=exp(-sq((d-y2)/(J*.55)))*.6+exp(-sq((d-y3)/(J*.45)))*.42;
 float tx=fbm(vec2(s*.024-t*2.3,d*.085+3.+M)),sh=exp(-abs(d-y*.6)/(W*.17)),far=exp(-abs(d)/(W*.36));
 float pk=pow(.5+.5*sin(s*.0165-t*2.7+M),9.)+.6*pow(.5+.5*sin(s*.041-t*4.3),14.);
 float e=c*(1.05+.8*pk)+st*(.55+.8*pk)+sh*(.12+1.15*tx*tx)*(.8+.7*pk)+far*.10;
 vec3 col=mix(A,B,clamp(s/L,0.,1.)),x=col*e+HOT*c*c*c*(.34+.8*pk);
 float tr=S1>S0?mix(.34,1.5,sst(S0-14.,S0+14.,s)*(1.-sst(S1-14.,S1+14.,s))):1.;
 float hx=s-H,hd=exp(-sq(hx/(hx<0.?26.:7.)))*exp(-sq(d/5.))*1.5+exp(-sq(hx/(hx<0.?64.:16.)))*exp(-abs(d)/9.)*.7;
 put((x*on*tr+mix(col,HOT,.45)*hd*Q)*I*(1.-sst(.72,1.,abs(v.y))));}`,
      /* fire round a stone. The glow itself shimmers with heat; U: how high it burns, G: glow, Z.xy: a shock ring (radius, strength) */
      burn: `uniform vec2 C,Z;uniform float Rr,U,G;
void main(){vec2 p=(px-C)/Rr;p.y=-p.y;float l=length(p),t=T;vec2 h=vec2(ns(p*2.7+vec2(0.,-t*1.9)),ns(p*2.7+vec2(4.3,7.-t*1.7)))-.5;
 vec2 r=p+h*.34*min(U,1.)*sst(.9,1.7,l);float lr=length(r),up=.5+.5*r.y/max(lr,.01),ht=U*(.16+.78*up*up)+.02;
 float n=fbm(vec2(r.x*2.2,r.y*1.25-t*1.5)+h*.8),n2=ns(vec2(r.x*5.5,r.y*3.-t*3.1));float f=clamp((n*1.35+n2*.3)-(lr-1.)/ht*.62,0.,1.6);
 float fl=sst(.28,1.05,f)*step(.001,U);fl*=1.-sst(1.6,2.6,l);
 float rim=exp(-sq((l-1.075)/.045))*(.42+.75*n)+exp(-sq((l-1.075)/.013))*.55;
 float gl=exp(-max(lr-1.,0.)*2.1)*(.75+.35*n);
 vec3 fire=mix(B,A,sst(.15,.85,fl))*fl*1.2+HOT*pow(max(fl,0.),4.)*.55;
 vec3 x=fire+(A*rim+HOT*rim*rim*.3)+A*gl*G*.42;
 float k=l-Z.x;x+=(A+HOT*.5)*exp(-sq(k/.075))*Z.y+A*exp(-sq(k/.3))*Z.y*.3;
 float inn=sst(.95,1.04,l);put(x*inn*I*(1.-sst(2.9,3.6,l)));}`,
      /* two lights pressing against each other. The push runs along x (or y when V is 1); E holds where they meet, in up to eight lanes across it */
      front: `uniform vec4 X;uniform float V,E[8],En,U,Y,Cw;
void main(){vec2 p=(px-X.xy)/X.zw;float u=V>.5?p.y:p.x,c=V>.5?p.x:p.y,len=V>.5?X.w:X.z,wid=V>.5?X.z:X.w;
 float k=clamp(c*En-.5,0.,En-1.);int i=int(floor(k));float m=E[i],m2=E[min(i+1,int(En)-1)],fr=sst(0.,1.,fract(k));float at=mix(m,m2,fr)*len;
 float s=u*len,y=c*wid,t=T;float wob=(fbm(vec2(y*.028,t*.75))-.47)*2.;at+=(wob*13.+(ns(vec2(y*.13,t*3.))-.5)*7.)*U;
 float d=s-at,a=abs(d);bool lft=d<0.;vec3 col=lft?A:B;float dir=lft?1.:-1.;
 float st=fbm(vec2(s*.013*dir-t*1.1,y*.085+(lft?0.:9.))),st2=ns(vec2(s*.035*dir-t*2.6,y*.3));
 float bd=exp(-a/(len*.17))*(.12+1.25*st*st)+exp(-a/(len*.4))*.16+exp(-a/30.)*(.25+.55*st2*st);
 float cr=exp(-sq(d/Cw)),ha=exp(-a/9.)*(.6+.7*st2);
 float br=0.;for(int j=0;j<2;j++){float q0=float(j)*3.7;float bw=(fbm(vec2(y*.05+q0,t*1.3+q0))-.47)*52.*U;br+=exp(-sq((d-bw)/1.1))*(.5+.5*ns(vec2(y*.09+q0,t*2.)));}
 float ed=sst(0.,Y,c)*(1.-sst(1.-Y,1.,c))*sst(0.,.08,u)*(1.-sst(.92,1.,u));
 put((col*(bd*1.05+ha*.8)+mix(col,HOT,.75)*cr*1.25+mix(col,HOT,.4)*br*.55)*ed*I);}`,
      spark: `void main(){float e=exp(-(sq(v.x)*2.2+sq(v.y)*5.))-.11;put(mix(A,HOT,q.y)*max(e,0.)*1.5*q.x*I);}` };
    let gl = null, tried = false, dead = false, P = {}, cv = null, vb = null, uR = [1, 1];
    const can = () => !dead && typeof GLX !== "undefined" && GLX.able();
    function make(){ if (tried) return gl; tried = true; if (!can()) return null; cv = document.createElement("canvas"); try { gl = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power" }); } catch {} if (!gl) { dead = true; return null; }
      cv.addEventListener("webglcontextlost", e => { e.preventDefault(); gl = null; tried = false; P = {}; }); vb = gl.createBuffer(); return gl; }
    function prog(k){ if (k in P) return P[k]; const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, p = gl.createProgram(), a = sh(gl.VERTEX_SHADER, VERT), b = sh(gl.FRAGMENT_SHADER, LIB + FRAG[k]); gl.attachShader(p, a); gl.attachShader(p, b); gl.bindAttribLocation(p, 0, "a"); gl.bindAttribLocation(p, 1, "n"); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn("RITE", k, gl.getShaderInfoLog(a), gl.getShaderInfoLog(b), gl.getProgramInfoLog(p)); dead = true; return P[k] = null; } return P[k] = { p, at: {} }; }
    const set = (p, o) => { for (const n in o) { const v = o[n]; if (v == null) continue; const l = n in p.at ? p.at[n] : p.at[n] = gl.getUniformLocation(p.p, n === "E" ? "E[0]" : n); if (!l) continue; if (n === "E") gl.uniform1fv(l, v); else if (Array.isArray(v)) gl[`uniform${v.length}f`](l, ...v); else gl.uniform1f(l, v); } };
    function strip(k, data, u, mode, max){ const p = prog(k); if (!p) return; gl.useProgram(p.p); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 16); set(p, { uR, W: 0, I: 1, A: GOLD, B: GOLD, ...u }); gl.blendEquation(max ? gl.MAX : gl.FUNC_ADD); gl.blendFunc(gl.ONE, max ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA); gl.drawArrays(mode, 0, data.length / 6); }
    const quad = (x, y, w, h) => new Float32Array([x, y, 0, 0, 0, 0, x + w, y, 1, 0, 0, 0, x, y + h, 0, 1, 0, 0, x + w, y + h, 1, 1, 0, 0]);
    /* the live painter: layout pixels in, light out */
    const live = {
      gl: true, T: 0, begin(w, h, d){ const x = Math.ceil(w * d), y = Math.ceil(h * d); if (cv.width < x) cv.width = x; if (cv.height < y) cv.height = y; gl.viewport(0, cv.height - y, x, y); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, cv.height - y, x, y); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); uR = [w, h]; this.px = [x, y]; },
      end(g){ g.globalCompositeOperation = "copy"; g.drawImage(cv, 0, 0, this.px[0], this.px[1], 0, 0, this.px[0], this.px[1]); g.globalCompositeOperation = "source-over"; },
      ribbon(s, o){ if (s) strip("ribbon", s.buf, { T: this.T, H: s.L + 40, K: -40, W: 30, J: 2, L: s.L, F: 1, N: 6, S0: 0, S1: 0, M: 0, Q: 0, ...o }, gl.TRIANGLE_STRIP, true); },
      burn(x, y, r, o){ const e = r * 3.7; strip("burn", quad(x - e, y - e, e * 2, e * 2), { T: this.T, C: [x, y], Rr: r, U: 0, G: 1, Z: [0, 0], ...o }, gl.TRIANGLE_STRIP, true); },
      front(x, y, w, h, o){ const E = new Float32Array(8), l = Array.isArray(o.at) ? o.at : [o.at]; for (let i = 0; i < 8; i++) E[i] = l[Math.min(i, l.length - 1)]; strip("front", quad(x, y, w, h), { T: this.T, X: [x, y, w, h], V: o.v ? 1 : 0, E, En: l.length, U: 1, Y: .08, Cw: 1.6, A: TEAL, B: RED, ...o, at: null, v: null }, gl.TRIANGLE_STRIP, true); },
      sparks(l, col){ if (!l.length) return; const b = new Float32Array(l.length * 36); let i = 0; for (const p of l) { const k = p.l / p.m, sp = Math.hypot(p.vx, p.vy) || 1, dx = p.vx / sp, dy = p.vy / sp, r = p.r * (.5 + .5 * k), len = r + Math.min(16, sp * .028), V = [[-1, -1], [1, -1], [-1, 1], [1, -1], [-1, 1], [1, 1]]; for (const [u, w] of V) { b[i++] = p.x + dx * len * u - dy * r * w; b[i++] = p.y + dy * len * u + dx * r * w; b[i++] = u; b[i++] = w; b[i++] = Math.min(1, k * 1.6); b[i++] = k * k; } } strip("spark", b, { A: col }, gl.TRIANGLES, false); } };
    /* the still painter: the same picture without time, on a plain canvas */
    let g = null; const still = {
      gl: false, T: 0, begin(w, h, d, c){ g = c; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); g.globalCompositeOperation = "lighter"; g.lineCap = g.lineJoin = "round"; }, end(){ g.globalCompositeOperation = "source-over"; },
      ribbon(s, o){ if (!s) return; const f = g.createLinearGradient(s.P[0][0], s.P[0][1], s.P[s.P.length - 1][0], s.P[s.P.length - 1][1] + .01), I = (o.I == null ? 1 : o.I) * (o.dim || 1), grad = a => { const q = g.createLinearGradient(s.P[0][0], s.P[0][1], s.P[s.P.length - 1][0], s.P[s.P.length - 1][1] + .01); q.addColorStop(0, css(o.A, a)); q.addColorStop(1, css(o.B || o.A, a)); return q; }; for (const [w, a, c] of [[(o.W || 30) * .8, .07], [(o.J || 2) * 4, .22], [(o.J || 2) * 1.6, .85], [(o.J || 2) * .6, .8, HOT]]) { g.beginPath(); s.P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.lineWidth = w; g.strokeStyle = c ? css(c, a * I) : grad(a * I); g.stroke(); } },
      burn(x, y, r, o){ const I = o.I == null ? 1 : o.I, e = r * (1.35 + (o.U || 0) * .9), f = g.createRadialGradient(x, y, r * .98, x, y, e); f.addColorStop(0, css(o.A, .55 * I)); f.addColorStop(.35, css(o.B || o.A, .2 * I)); f.addColorStop(1, css(o.A, 0)); g.fillStyle = f; g.beginPath(); g.arc(x, y, e, 0, TAU); g.arc(x, y, r, 0, TAU, true); g.fill(); g.beginPath(); g.arc(x, y, r * 1.07, 0, TAU); g.lineWidth = 1.8; g.strokeStyle = css(blend(o.A, HOT, .3), .85 * I); g.stroke(); },
      front(x, y, w, h, o){ const l = Array.isArray(o.at) ? o.at : [o.at], I = o.I == null ? 1 : o.I, V = o.v, n = l.length; for (let i = 0; i < n; i++) { const a = l[i], cx = V ? x + w * i / n : x, cy = V ? y : y + h * i / n, cw = V ? w / n : w, ch = V ? h : h / n, f = V ? g.createLinearGradient(0, cy, 0, cy + ch) : g.createLinearGradient(cx, 0, cx + cw, 0), A = o.A || TEAL, B = o.B || RED, s = (k, c, q) => f.addColorStop(clamp(k), css(c, q * I)); s(a - .4, A, 0); s(a - .006, A, .42); s(a - .004, HOT, .9); s(a + .004, HOT, .9); s(a + .006, B, .42); s(a + .4, B, 0); g.fillStyle = f; g.fillRect(cx, cy, cw, ch); } },
      sparks(){} };
    return { get ok(){ return can(); }, live, still, make };
  })();

  /* ----- a path with a length: nodes joined by smooth bends. way "v" leaves and arrives up and down, "h" sideways ----- */
  function strand(nodes, way = "v", wf){ if (nodes.length < 2) return null; const P = [], at = [0]; let d = `M${nodes[0][0].toFixed(1)} ${nodes[0][1].toFixed(1)}`, L = 0, last = null; const S = [];
    const add = (x, y) => { if (last) { const e = Math.hypot(x - last[0], y - last[1]); if (e < .5) return; L += e; } last = [x, y]; P.push(last); S.push(L); };
    for (let i = 0; i < nodes.length - 1; i++) { const [x0, y0] = nodes[i], [x1, y1, w1] = nodes[i + 1], w = w1 || way, dx = x1 - x0, dy = y1 - y0; let a, b; if (w === "l") { a = [x0 + dx / 3, y0 + dy / 3]; b = [x0 + dx * 2 / 3, y0 + dy * 2 / 3]; } else if (w === "h") { a = [x0 + dx * .5, y0]; b = [x1 - dx * .5, y1]; } else if (w === "hv") { a = [x0 + dx * .75, y0]; b = [x1, y0 + dy * .35]; } else if (w === "vh") { a = [x0, y0 + dy * .8]; b = [x0 + dx * .3, y1]; } else if (w === "s") { const k = Math.max(46, Math.abs(dy) * .55); a = [x0 + k * 1.5, y0]; b = [x1 - k * 1.5, y1]; } else { a = [x0, y0 + dy * .55]; b = [x1, y1 - dy * .55]; }
      d += `C${[...a, ...b, x1, y1].map(v => v.toFixed(1)).join(" ")}`; const n = Math.max(6, Math.ceil((Math.abs(dx) + Math.abs(dy)) / 5)); for (let k = i ? 1 : 0; k <= n; k++) { const t = k / n, u = 1 - t, q = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; add(q[0] * x0 + q[1] * a[0] + q[2] * b[0] + q[3] * x1, q[0] * y0 + q[1] * a[1] + q[2] * b[1] + q[3] * y1); } at.push(L); }
    const n = P.length, buf = new Float32Array(n * 12); for (let i = 0; i < n; i++) { const p = P[Math.max(0, i - 1)], q = P[Math.min(n - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l; buf.set([P[i][0], P[i][1], S[i], -1, nx, ny, P[i][0], P[i][1], S[i], 1, nx, ny], i * 12); }
    return { P, S, L, at, buf, d, nodes }; }
  /* where something is inside its box, in layout pixels: movement and page zoom don't change it */
  function spot(el, host){ let x = 0, y = 0, e = el; while (e && e !== host) { x += e.offsetLeft; y += e.offsetTop; const p = e.offsetParent; if (!p) return null; if (p !== host && !host.contains(p)) { const a = el.getBoundingClientRect(), b = host.getBoundingClientRect(), z = b.width / host.offsetWidth || 1; return { x: (a.left - b.left) / z + el.offsetWidth / 2, y: (a.top - b.top) / z + el.offsetHeight / 2, w: el.offsetWidth, h: el.offsetHeight }; } e = p; } return { x: x + el.offsetWidth / 2, y: y + el.offsetHeight / 2, w: el.offsetWidth, h: el.offsetHeight }; }

  /* ----- sparks: small bright flecks with weight ----- */
  function sparks(){ const l = []; return { l, throw(x, y, n, o = {}){ if (!full()) return; for (let i = 0; i < n && l.length < 220; i++) { const a = o.a == null ? Math.random() * TAU : o.a + (Math.random() - .5) * (o.fan || 1), v = (o.v || 190) * (.3 + Math.random() * .9), m = (o.life || .6) * (.5 + Math.random() * .8); l.push({ x: x + (Math.random() - .5) * (o.box || 6), y: y + (Math.random() - .5) * (o.box || 6), vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.lift || 0), r: (o.r || 2) * (.6 + Math.random() * .8), l: m, m }); } }, step(dt, g = 420){ for (let i = l.length; i--;) { const p = l[i]; p.l -= dt; if (p.l <= 0) { l.splice(i, 1); continue; } const k = Math.exp(-2.6 * dt); p.vx *= k; p.vy = p.vy * k + g * dt; p.x += p.vx * dt; p.y += p.vy * dt; } } }; }

  /* ----- a panel: a canvas in a box. paint(K, t, dt, live) draws it with either painter ----- */
  const panels = new Set(); let scale = 1, slow = 0;
  function panel(cls, paint, o = {}){
    const c = document.createElement("canvas"), g = c.getContext("2d"), pad = o.pad == null ? 40 : o.pad; c.className = "rt-c " + cls; c.setAttribute("aria-hidden", "true"); let host = null, w = 0, h = 0, d = 1, hot = 0, last = 0, T = 0, ro = null;
    const P = { c, get host(){ return host; }, pad, get w(){ return w; }, get h(){ return h; },
      heat(ms){ hot = Math.max(hot, now() + ms); if (!c._flow && host && c.isConnected) FLOW.loop(c, tick, 60); else if (c._flow) c._flow.start(); if (!alive()) P.draw(0, 0); },
      fit(){ if (!host) return false; const x = host.offsetWidth + pad * 2, y = host.offsetHeight + pad * 2; if (x < 2 * pad + 8 || y < 2 * pad + 8) return false; const z = Math.min(window.devicePixelRatio || 1, 2), q = Math.min(z, Math.sqrt((o.max || 11e5) / (x * y))) * (alive() ? scale : 1); if (x !== w || y !== h || Math.abs(q - d) > .01) { w = x; h = y; d = q; c.width = Math.ceil(w * d); c.height = Math.ceil(h * d); c.style.cssText = `left:${-pad}px;top:${-pad}px;width:${w}px;height:${h}px`; } return true; },
      draw(t, dt){ if (!P.fit()) return; const L = alive() && KIT.make(), K = L ? KIT.live : KIT.still; K.T = t; K.begin(w, h, d, g); paint(K, t, dt, !!L); if (L) g.setTransform(1, 0, 0, 1, 0, 0); K.end(g); },
      into(b){ host = b; if (c.parentNode !== b) { b.append(c); if (ro) { ro.disconnect(); ro.observe(b); } else if (window.ResizeObserver) { ro = new ResizeObserver(() => { if (!host || !c.isConnected) return; if (o.moved) o.moved(); if (!c._flow || !c._flow.run) P.draw(T, 0); }); ro.observe(b); } } panels.add(P); if (!c._flow) { last = 0; FLOW.loop(c, tick, 60); } return P; },
      out(){ host = null; c.remove(); panels.delete(P); if (ro) ro.disconnect(), ro = null; } };
    /* quick while something happens, 30 pictures a second at rest. Late pictures make it coarser, for good */
    function tick(t, dt){ T = t; if (!alive()) { P.draw(0, 0); return false; } const n = now(), busy = n < hot; if (!busy && !FLOW.held && last && n - last < (o.rest || 31)) return; const gap = last ? n - last : 16; last = n; if (busy && gap > 42 && gap < 400) { if (++slow > 14 && scale > .5) { scale *= .75; slow = 0; } } else if (slow) slow -= .2; P.draw(t, Math.min(.05, gap / 1000)); if (!busy && o.sleep) return false; }
    return P; }
  const alive = () => full() && KIT.ok;
  new MutationObserver(() => { for (const p of panels) p.draw(0, 0); }).observe(R, { attributes: true, attributeFilter: ["data-fx"] });
  /* the engraved line under the light: two hairlines of gold with a dark groove between, as one small drawing */
  function engrave(host, id, paths){ let s = host.querySelector(":scope > ." + id); if (!s) { s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("class", "rt-en " + id); s.setAttribute("aria-hidden", "true"); } const html = paths.map(([d, k]) => `<g class="${k || ""}"><path class="e" d="${d}"/><path class="g" d="${d}"/></g>`).join(""); if (s._h !== html) { s.innerHTML = html; s._h = html; } return s; }
  const hit = (x, y, p, c) => { const w = W(); try { if (w && w.pulse) w.pulse(x, y, p, css(c)); else if (typeof AETHER !== "undefined") AETHER.wave(x, y, p, "#" + c.map(v => Math.round(clamp(v) * 255).toString(16).padStart(2, "0")).join("")); } catch {} };
  const flash = (c, p, ms) => { const w = W(); try { if (w && w.light) w.light(css(c), p, ms); } catch {} };

  /* ================= RUNES: the ritual =================
     The keystone strikes and burns. Its energy runs down the first tree through the runes you take, a thinner, cooler branch leaves it for the second tree, both end in the gold bar where the three small perks sit as set stones.
     Another build: light runs back to the last rune both pages share and lights only what is new */
  const RUNES = (() => {
    let host = null, cur = null, cancel = [], trace = null; const sp = sparks(), chosen = r => { const e = $(".rp-i.on", r); return e && { el: e, k: (e.dataset.gx || "").split(":").slice(0, e.closest(".perks") ? 2 : 1).join(":"), row: r }; };
    const P = panel("rt-runes", draw, { pad: 46, moved: () => { if (cur) { place(cur); lines(); } } });
    const FLY = 430, BR = 420;
    function read(w){ const T = $$(".rp-t", w), a = T.find(t => $(".ks", t)), b = T.find(t => t !== a && !t.classList.contains("perks")), c = T.find(t => t.classList.contains("perks")); if (!a || !b) return null; const rows = t => t ? $$(".rp-r", t).map(chosen).filter(Boolean) : [];
      return { w, a: rows(a), b: rows(b), c: rows(c), gate: $(".rp-h .ico", b), A: rich(colOf(a, "var(--tc)"), 1.9), B: rich(colOf(b, "var(--tc)"), 1.3) }; }
    /* where everything is, and the three paths through it */
    function place(X){ const pad = P.pad, pt = el => { const s = spot(el, X.w); return s && { x: s.x + pad, y: s.y + pad, r: s.w / 2 }; }; for (const l of [X.a, X.b, X.c]) for (const n of l) n.p = pt(n.el); const g = X.gate && pt(X.gate), xy = n => [n.p.x, n.p.y]; if ([...X.a, ...X.b, ...X.c].some(n => !n.p)) return false; X.g = g;
      const c1 = X.c[0], c3 = X.c[X.c.length - 1], k = X.a[0].p, end = c => c ? [[c.p.x, c.p.y - c.p.r]] : [];
      const far = g && g.x > k.x + 90, z = X.a[X.a.length - 1].p; X.far = far; X.s1 = strand([[k.x, k.y + k.r * .92], ...X.a.slice(1).map(xy), ...(far ? end(c1) : [])]); /* on a phone the trees stand under each other: the second one grows out of the end of the first */
      X.s2 = strand([...(g ? far ? [[k.x + k.r * .8, k.y + k.r * .62], [g.x, g.y, "h"]] : [[z.x, z.y + z.r * .9], [g.x, g.y]] : []), ...X.b.map(xy), ...end(far ? c3 : c1)]); X.s3 = X.c.length > 1 ? strand(X.c.map(xy), "l") : null; X.lead = g ? 1 : 0; return true; }
    function lines(){ const X = cur; if (!X || !X.w.isConnected) return; const o = P.pad, sh = s => s ? s.d : "", s = engrave(X.w, "rt-en-r", [[sh(X.s1), "p"], [sh(X.s2), "q"], [sh(X.s3), "p"]]); s.style.cssText = `left:${-o}px;top:${-o}px`; if (s.parentNode !== X.w) X.w.append(s); }
    /* one path's light: from..to in px between t0 and t0+ms. head() is where it is now */
    const lane = (s, from, to, t0, ms) => ({ s, from, to, t0, ms, head(n){ const k = clamp((n - t0) / ms); return mix(from, to, k); }, at: v => t0 + (to === from ? 0 : ms * clamp((v - from) / (to - from))) });
    const wait = n => { n.lit = Infinity; n.el.classList.add("rt-w"); };
    function light(n, t, col, big){ n.lit = t; cancel.push(after(t - now(), () => { if (!n.el.isConnected) return; n.el.classList.remove("rt-w"); strike(n, col, big); })); }
    function strike(n, col, big){ const el = n.el, ic = $(".ico", el), nm = $(".rp-n", n.row); if (!lv()) return;
      if (!full()) { run(ic, [{ opacity: .3 }, { opacity: 1 }], { duration: 140 }); return; }
      run(ic, big ? [{ transform: "scale(1.9)", filter: "brightness(3.4) blur(3px)", opacity: 0 }, { transform: "scale(.9)", filter: "brightness(2.6) blur(0px)", opacity: 1, offset: .34 }, { transform: "scale(1.05)", filter: "brightness(1.5)", offset: .62 }, { transform: "none", filter: "brightness(1)" }] : [{ transform: "scale(.72)", filter: "brightness(.5) grayscale(1)" }, { transform: "scale(1.2)", filter: "brightness(2.5) grayscale(0)", offset: .3 }, { transform: "none", filter: "brightness(1)" }], { duration: big ? 520 : 380, easing: "cubic-bezier(.3,.7,.3,1)" });
      if (nm) run(nm, [{ transform: `translateX(${big ? 0 : -8}px)`, opacity: .3 }, { transform: "none", opacity: 1 }], { duration: big ? 420 : 260, delay: big ? 90 : 40 });
      if (n.p) sp.throw(n.p.x, n.p.y, big ? 34 : 9, { v: big ? 330 : 150, life: big ? .8 : .45, box: n.p.r, r: big ? 2.4 : 1.7, lift: big ? 60 : 20 }); P.heat(900);
      if (big) { const r = FX.rect(el); if (FX.seen(r)) { hit(r.x, r.y, .8, col); flash(col, .35, 420); } } }
    /* light everything from the shared part on. keep: how many runes of each path were already the same */
    function ignite(X, ka, kb, kc, old){ for (const f of cancel) f(); cancel = []; const n = now(), quick = !!old, back = old ? 170 : 0; let t = n + (quick ? back : 90);
      const la = X.s1.at, all = X.a.length; X.old = null;
      if (old) { const o = { s1: old.s1, s2: old.s2, A: old.A, B: old.B, l1: null, l2: null }; if (ka < all) o.l1 = lane(old.s1, old.s1.L + 30, ka ? old.s1.at[ka - 1] : -20, n, back); if (kb < X.b.length || !ka) o.l2 = lane(old.s2, old.s2.L + 30, kb && ka ? old.s2.at[Math.min(kb - 1 + old.lead, old.s2.at.length - 1)] : -20, n, back); X.old = o; X.swap = n + back; }
      /* the first tree */
      if (!ka) { wait(X.a[0]); light(X.a[0], t, X.A, true); t += quick ? 120 : 190; }
      const from = ka ? la[ka - 1] : 0, ms = Math.max(120, FLY * (X.s1.L - from) / X.s1.L); X.l1 = ka >= all ? lane(X.s1, X.s1.L + 60, X.s1.L + 60, n, 1) : lane(X.s1, from, X.s1.L + 30, t, ms); X.a.forEach((r, i) => { if (!i) { if (ka) r.lit = n - 9e3; return; } if (i < ka) r.lit = n - 9e3; else { wait(r); light(r, X.l1.at(la[i]), X.A); } });
      /* the second leaves a little later */
      const lb = X.s2.at, kb2 = ka ? kb : 0, f2 = kb2 ? lb[kb2 - 1 + X.lead] : 0, go2 = ka >= all ? t : !X.far ? X.l1.t0 + X.l1.ms - 40 : t + (quick ? 90 : 240), ms2 = Math.max(120, BR * (X.s2.L - f2) / X.s2.L); X.l2 = kb2 >= X.b.length ? lane(X.s2, X.s2.L + 60, X.s2.L + 60, n, 1) : lane(X.s2, f2, X.s2.L + 30, go2, ms2); X.b.forEach((r, i) => { if (i < kb2) r.lit = n - 9e3; else { wait(r); light(r, X.l2.at(lb[i + X.lead]), X.B); } });
      /* the stones click into the bar */
      const end = Math.max(X.l1.t0 + X.l1.ms, X.l2.t0 + X.l2.ms) - 60, st = ka >= all && kb2 >= X.b.length ? n + 40 : quick ? end - 80 : end - 40; let i = 0; X.c.forEach((r, j) => { if (kc[j]) { r.lit = n - 9e3; return; } wait(r); light(r, st + i++ * 85, GOLD); }); X.l3 = quick ? lane(X.s3, 9e3, 9e3, n, 1) : lane(X.s3, 0, X.s3 ? X.s3.L + 30 : 1, end - 60, 260); P.heat(st - n + 900); }
    function sync(){ const w = $$("#panel .rp-w").find(e => e.offsetParent); if (!w) { if (host) { for (const f of cancel) f(); cancel = []; P.out(); host = null; cur = null; } return; }
      const X = read(w); if (!X) return; const key = [X.A, X.a.map(n => n.k), X.B, X.b.map(n => n.k), X.c.map(n => n.k)].join("|"); if (host === w && cur && cur.key === key && P.c.parentNode === w && cur.a.every((n, i) => n.el === X.a[i].el)) return;
      X.key = key; if (!place(X)) return; w.classList.add("rt-own"); const fresh = host !== w || !cur, old = cur; cur = X; host = w; lines(); P.into(w);
      if (!lv() || !full()) { const n = now() - 9e3; for (const l of [X.a, X.b, X.c]) for (const r of l) r.lit = n; X.l1 = lane(X.s1, 9e3, 9e3, n, 1); X.l2 = lane(X.s2, 9e3, 9e3, n, 1); X.l3 = lane(X.s3, 9e3, 9e3, n, 1); if (!fresh && old.key !== key) for (const l of ["a", "b", "c"]) X[l].forEach((r, i) => { if (!old[l][i] || old[l][i].k !== r.k) strike(r, X.A); }); P.heat(0); return; }
      if (fresh) { ignite(X, 0, 0, []); return; } if (old.key === key) { for (const l of ["a", "b", "c"]) X[l].forEach((r, i) => { r.lit = old[l][i].lit; if (r.lit > now()) light(r, r.lit, l === "b" ? X.B : X.A, l === "a" && !i); }); Object.assign(X, { l1: lane(X.s1, old.l1.from, old.l1.to, old.l1.t0, old.l1.ms), l2: lane(X.s2, old.l2.from, old.l2.to, old.l2.t0, old.l2.ms), l3: lane(X.s3, old.l3.from, old.l3.to, old.l3.t0, old.l3.ms) }); return; }
      const same = (p, q, ok = true) => { let i = 0; while (ok && i < q.length && p[i] && p[i].k === q[i].k) i++; return i; }; ignite(X, same(old.a, X.a, String(old.A) === String(X.A)), same(old.b, X.b, String(old.B) === String(X.B)), X.c.map((r, i) => old.c[i] && old.c[i].k === r.k), old); }
    /* pointing at a rune brightens the way to it; pointing at one you don't take shows where it would sit */
    const tr = { v: 0, a: 0, b: 0, w: 0 }; function point(el){ const X = cur, s = X && X.w.querySelector(".rt-en-r"); if (!s) return; let g = s.querySelector(".gh"); if (g) g.remove(); trace = null; if (el && X.w.contains(el)) { const f = (l, s, lead) => { const i = l.findIndex(n => n.el === el); return i < 0 ? null : { s, i, to: s.at[Math.min(i + lead, s.at.length - 1)] }; }, a = f(X.a, X.s1, 0), b = f(X.b, X.s2, X.lead), c = X.c.findIndex(n => n.el === el);
        if (a) trace = a.i ? { one: [0, a.to], two: null } : { one: [0, X.s1.L], two: [0, X.s2.L] }; else if (b) trace = { one: null, two: [0, b.to] }; else if (c === 0) trace = { one: [0, X.s1.L], two: null }; else if (c === X.c.length - 1) trace = { one: null, two: [0, X.s2.L] }; else if (c > 0) trace = { one: [0, X.s1.L], two: [0, X.s2.L] };
        else { const row = el.closest(".rp-r"), o = spot(el, X.w), find = l => l.findIndex(n => n.row === row), ia = find(X.a), ib = find(X.b); if (o && (ia > 0 || ib > -1)) { const pr = ia > 0 ? X.a[ia - 1].p : ib ? X.b[ib - 1].p : X.g; if (pr) { const q = strand([[pr.x, pr.y], [o.x + P.pad, o.y + P.pad]]); if (q) s.insertAdjacentHTML("beforeend", `<path class="gh" d="${q.d}"/>`); } } } } P.heat(300); if (!alive()) P.draw(0, 0); }
    document.addEventListener("pointerover", e => { if (e.pointerType === "touch" || !cur) return; const i = e.target.closest && e.target.closest(".rp-w .rp-i"); if (i !== point.el) { point.el = i; point(i); } });
    document.addEventListener("focusin", e => { if (cur && e.target.matches && e.target.matches(".rp-w .rp-i")) point(point.el = e.target); });
    let ta = 0, ma = 1, mb = 1; function draw(K, t, dt, live){ const X = cur; if (!X || !X.s1) return; const n = now(); if (live) sp.step(dt);
      const go = (v, to) => live ? v + (to - v) * (1 - Math.exp(-dt * 11)) : to; ma = go(ma, trace && !trace.one ? .4 : 1); mb = go(mb, trace && !trace.two ? .4 : 1);
      const S = (q, k) => trace && trace[k] ? { S0: trace[k][0] - 20, S1: trace[k][1] } : {}, A2 = blend(X.A, EMBER, .3), old = X.old && n < X.swap ? X.old : null; if (X.old && !old) X.old = null;
      const main = (s, l, A, B, m, o) => { if (s && l && (n >= l.t0 || l.from > 1)) K.ribbon(s, { A, B, W: 30, J: 2.1, F: .85, N: 5.5, H: live ? l.head(n) : s.L + 40, Q: n < l.t0 + l.ms ? 1 : 0, I: m, dim: m, ...o }); };
      if (old && old.l1) main(old.s1, old.l1, old.A, tone(old.A, .7), 1, {}); else main(X.s1, X.l1, X.A, A2, ma, S(X.s1, "one"));
      const thin = { W: 17, J: 1.15, F: .5, N: 3.2, M: 5 }, cool = blend(X.B, ICE, .28); if (old && old.l2) main(old.s2, old.l2, blend(old.B, ICE, .28), old.B, .7, thin); else main(X.s2, X.l2, cool, X.B, mb * .82, { ...thin, ...S(X.s2, "two") });
      if (X.s3) main(X.s3, X.l3, GOLD, GOLD, .5, { W: 12, J: 1, N: 1.2, F: .35, M: 9 });
      const ring = (r, A, B, U, I, G, big) => { if (!r.p || !(n >= r.lit)) { return; } const a = live ? (n - r.lit) / 1000 : 9, f = Math.exp(-a * (big ? 3.4 : 5)), z = Math.min(1, a * (big ? 2.1 : 3)); K.burn(r.p.x, r.p.y, r.p.r * (big ? 1.0 : 1.02), { A, B, U: U * (1 + f * (big ? 1.5 : 2.5)) + (big ? 0 : f * .5), I: I * (1 + f * .7), G: G * (1 + f), Z: [1 + z * (big ? 2.1 : 1.5), z < 1 ? (1 - z) * 1.1 : 0] }); };
      const hotA = blend(X.A, HOT, .12), emb = blend(X.A, EMBER, .78); X.a.forEach((r, i) => ring(r, i ? X.A : hotA, i ? X.A : emb, i ? .10 : .95, (i ? .62 : 1) * (.45 + .55 * ma), i ? .5 : 1, !i)); X.b.forEach(r => ring(r, cool, X.B, .0, .58 * (.45 + .55 * mb), .42)); X.c.forEach(r => ring(r, GOLD, GOLD, 0, .55, .35));
      if (live && X.a[0].p && n > X.a[0].lit + 500 && Math.random() < dt * 5) { const p = X.a[0].p, a = Math.random() * TAU; sp.l.push({ x: p.x + Math.cos(a) * p.r, y: p.y + Math.sin(a) * p.r * .6 - p.r * .5, vx: (Math.random() - .5) * 26, vy: -46 - Math.random() * 50, r: 1.2 + Math.random(), l: 1.1, m: 1.1 }); for (const q of sp.l) if (q.m === 1.1) q.vy -= 0; }
      K.sparks(sp.l, X.A); }
    return { sync, get cur(){ return cur; } };
  })();
/*FORGE*/
/*CLIMB*/
/*CLASH*/
/*TWINE*/
/*WAR*/
/*HALLS*/

  /* ================= when ================= */
  const parts = [];
  parts.push(RUNES.sync);
  /*PARTS*/
  let busy = false; function sync(){ if (busy) return; busy = true; try { for (const f of parts) f(); } finally { busy = false; seen.takeRecords(); } }
  const seen = new MutationObserver(sync); const main = document.querySelector("main") || document.body; seen.observe(main, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-on", "hidden", "data-open", "open"] });
  addEventListener("load", () => setTimeout(sync, 0)); setTimeout(sync, 0);
  return { sync, KIT, strand, panel, sparks, spot, css, has: li => !!(li.closest && li.closest(".rt-own")) };
})();
