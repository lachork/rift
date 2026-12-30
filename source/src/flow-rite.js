/* ===== Rite: the moments you remember =====
   Runes that ignite, items that are forged, two sides that push against each other, two champions joined by a cord of light. One language for all of them:
   gold metal is the structure (CSS and one engraved line, always there), light is what is alive or chosen (drawn here), a seam of light is change.
   KIT  one hidden WebGL2 canvas with four small shaders, shared by every panel and made the first time one is on screen. It draws a panel's picture and copies it onto that panel's own canvas, so ten panels cost one context.
        Four things can be drawn: a ribbon (energy along a path), a burn (fire round a stone), a front (two lights pressing against each other) and sparks.
        The same four can be drawn as a still picture on a plain canvas. That is what Light, Off, reduced motion and a computer without a graphics chip get.
   A panel's canvas is always the last child of its box, behind the words, so a redraw of the page only takes the canvas away and sync() puts the same one back before anything is painted. */
const RITE = (() => {
  const R = document.documentElement, $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)], TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
  const lv = () => FLOW.lv(), full = () => lv() === 2 && !FX.soft, now = () => FLOW.now(), run = (e, k, o) => FX.run(e, k, o), W = () => typeof WORLD !== "undefined" ? WORLD : null;
  const GOLD = [1, .78, .42], HOT = [1, .96, .86], TEAL = [.10, .86, .80], ICE = [.52, .92, 1], RED = [1, .27, .33], EMBER = [1, .46, .20];
  /* a colour from the page's own tokens, as three numbers from 0 to 1. Read through a canvas, so nothing is added to the page to find it out */
  const pen = document.createElement("canvas").getContext("2d"), colOf = (el, v) => { const m = /^var\((--[\w-]+)\)$/.exec(v), t = m ? getComputedStyle(el).getPropertyValue(m[1]).trim() : v; pen.fillStyle = "#C8AA6E"; pen.fillStyle = t; const c = pen.fillStyle; return c[0] === "#" ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255) : (c.match(/[\d.]+/g) || [200, 170, 110]).slice(0, 3).map(x => x / 255); };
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
      ribbon: `uniform float H,K,W,J,L,F,N,S0,S1,M,Q,Z0,Z1,Fd;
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
 x*=Z0>0.?(.66+.44*cos(s*Z0+Z1))*sst(0.,L*.14,s)*(1.-sst(L*.86,L,s)):1.;x*=mix(1.,sq(1.-clamp(s/L,0.,1.)),Fd); /* wound strands: bright in front, dim behind */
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
      front: `uniform vec4 X;uniform float V,E[8],En,U,Y,Cw,D;
void main(){vec2 p=(px-X.xy)/X.zw;float u=V>.5?p.y:p.x,c=V>.5?p.x:p.y,len=V>.5?X.w:X.z,wid=V>.5?X.z:X.w;
 float k=clamp(c*En-.5,0.,En-1.);int i=int(floor(k));float m=E[i],m2=E[min(i+1,int(En)-1)],fr=sst(0.,1.,fract(k));float at=mix(m,m2,fr)*len;
 float s=u*len,y=c*wid,t=T;float wob=(fbm(vec2(y*.028,t*.75))-.47)*2.;at+=(wob*13.+(ns(vec2(y*.13,t*3.))-.5)*7.)*U;
 float d=s-at,a=abs(d);bool lft=d<0.;vec3 col=lft?A:B;float dir=lft?1.:-1.;
 float st=fbm(vec2(s*.013*dir-t*1.1,y*.085+(lft?0.:9.))),st2=ns(vec2(s*.035*dir-t*2.6,y*.3));
 float bd=(exp(-a/(len*.15))*(.05+1.5*st*st)+exp(-a/(len*.36))*.12)*D+exp(-a/16.)*(.2+.7*st2*st);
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
      ribbon(s, o){ if (s) strip("ribbon", s.buf, { T: this.T, H: s.L + 40, K: -40, W: 30, J: 2, L: s.L, F: 1, N: 6, S0: 0, S1: 0, M: 0, Q: 0, Z0: 0, Z1: 0, Fd: 0, ...o }, gl.TRIANGLE_STRIP, true); },
      burn(x, y, r, o){ const e = r * 3.7; strip("burn", quad(x - e, y - e, e * 2, e * 2), { T: this.T, C: [x, y], Rr: r, U: 0, G: 1, Z: [0, 0], ...o }, gl.TRIANGLE_STRIP, true); },
      front(x, y, w, h, o){ const E = new Float32Array(8), l = Array.isArray(o.at) ? o.at : [o.at]; for (let i = 0; i < 8; i++) E[i] = l[Math.min(i, l.length - 1)]; strip("front", quad(x, y, w, h), { T: this.T, X: [x, y, w, h], V: o.v ? 1 : 0, E, En: l.length, U: 1, Y: .08, Cw: 1.6, D: 1, A: TEAL, B: RED, ...o, at: null, v: null }, gl.TRIANGLE_STRIP, true); },
      sparks(l, col){ if (!l.length) return; const b = new Float32Array(l.length * 36); let i = 0; for (const p of l) { const k = p.l / p.m, sp = Math.hypot(p.vx, p.vy) || 1, dx = p.vx / sp, dy = p.vy / sp, r = p.r * (.5 + .5 * k), len = r + Math.min(16, sp * .028), V = [[-1, -1], [1, -1], [-1, 1], [1, -1], [-1, 1], [1, 1]]; for (const [u, w] of V) { b[i++] = p.x + dx * len * u - dy * r * w; b[i++] = p.y + dy * len * u + dx * r * w; b[i++] = u; b[i++] = w; b[i++] = Math.min(1, k * 1.6); b[i++] = k * k; } } strip("spark", b, { A: col }, gl.TRIANGLES, false); } };
    /* the still painter: the same picture without time, on a plain canvas */
    let g = null; const still = {
      gl: false, T: 0, begin(w, h, d, c){ g = c; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); g.globalCompositeOperation = "lighter"; g.lineCap = g.lineJoin = "round"; }, end(){ g.globalCompositeOperation = "source-over"; },
      ribbon(s, o){ if (!s) return; const I = (o.I == null ? 1 : o.I) * (o.dim || 1), grad = a => { const q = g.createLinearGradient(s.P[0][0], s.P[0][1], s.P[s.P.length - 1][0], s.P[s.P.length - 1][1] + .01); q.addColorStop(0, css(o.A, a)); q.addColorStop(1, css(o.B || o.A, a)); return q; }; for (const [w, a, c] of [[(o.W || 30) * .8, .07], [(o.J || 2) * 4, .22], [(o.J || 2) * 1.6, .85], [(o.J || 2) * .6, .8, HOT]]) { g.beginPath(); const n = s.P.length - 1; g.moveTo(s.P[0][0], s.P[0][1]); const by = FX.soft ? 1 : 3; for (let i = by; i < n; i += by) g.lineTo(s.P[i][0], s.P[i][1]); g.lineTo(s.P[n][0], s.P[n][1]); g.lineWidth = w; g.strokeStyle = c ? css(c, a * I) : grad(a * I); g.stroke(); } },
      burn(x, y, r, o){ const I = o.I == null ? 1 : o.I, e = r * (1.35 + (o.U || 0) * .9), f = g.createRadialGradient(x, y, r * .98, x, y, e); f.addColorStop(0, css(o.A, .55 * I)); f.addColorStop(.35, css(o.B || o.A, .2 * I)); f.addColorStop(1, css(o.A, 0)); g.fillStyle = f; g.beginPath(); g.arc(x, y, e, 0, TAU); g.arc(x, y, r, 0, TAU, true); g.fill(); g.beginPath(); g.arc(x, y, r * 1.07, 0, TAU); g.lineWidth = 1.8; g.strokeStyle = css(blend(o.A, HOT, .3), .85 * I); g.stroke(); },
      front(x, y, w, h, o){ const l = Array.isArray(o.at) ? o.at : [o.at], I = o.I == null ? 1 : o.I, V = o.v, n = l.length, A = o.A || TEAL, B = o.B || RED, wide = V ? w : h, st = n > 1 ? 3 : wide; /* slice by slice, so the line bends from lane to lane as it does when it's alive */
        for (let p = 0; p < wide; p += st) { const q = clamp((p + st / 2) / wide * n - .5, 0, n - 1), i = Math.floor(q), a = mix(l[i], l[Math.min(i + 1, n - 1)], ease(q - i)), e = n > 1 ? ease(Math.min(p, wide - p) / (wide * .06)) * I : I, f = V ? g.createLinearGradient(0, y, 0, y + h) : g.createLinearGradient(x, 0, x + w, 0), s = (k, c, z) => f.addColorStop(clamp(k), css(c, z * e)), px = 1.2 / (V ? h : w); s(a - .34, A, 0); s(a - .12, A, .14); s(a - px * 2, A, .5); s(a - px, HOT, .9); s(a + px, HOT, .9); s(a + px * 2, B, .5); s(a + .12, B, .14); s(a + .34, B, 0); g.fillStyle = f; V ? g.fillRect(x + p, y, st, h) : g.fillRect(x, y + p, w, st); } },
      sparks(){} };
    /* the four programs are made while nobody presses anything, one at a time: making one stops the page for a moment */
    const idle = f => (window.requestIdleCallback || setTimeout)(f, { timeout: 4000 }); function warm(){ if (tried || FLOW.lv() !== 2 || !make()) return; const l = Object.keys(FRAG); const one = () => { if (!gl || dead || !l.length) return; prog(l.shift()); idle(one); }; idle(one); }
    addEventListener("load", () => setTimeout(() => idle(warm), 3500)); /* the table of who wins with whom, made before you open the first champion or Duos and not during it */ addEventListener("load", () => setTimeout(() => idle(() => { if (!PAIRS && CHAMPS.some(c => c.sy)) buildPairs(); }), 1500));
    return { get ok(){ return can(); }, live, still, make };
  })();

  /* ----- a path with a length: nodes joined by smooth bends. way "v" leaves and arrives up and down, "h" sideways ----- */
  function strand(nodes, way = "v", wf){ if (nodes.length < 2) return null; const P = [], at = [0]; let d = `M${nodes[0][0].toFixed(1)} ${nodes[0][1].toFixed(1)}`, L = 0, last = null; const S = [];
    const add = (x, y) => { if (last) { const e = Math.hypot(x - last[0], y - last[1]); if (e < .5) return; L += e; } last = [x, y]; P.push(last); S.push(L); };
    for (let i = 0; i < nodes.length - 1; i++) { const [x0, y0] = nodes[i], [x1, y1, w1] = nodes[i + 1], w = w1 || way, dx = x1 - x0, dy = y1 - y0; let a, b; if (w === "l") { a = [x0 + dx / 3, y0 + dy / 3]; b = [x0 + dx * 2 / 3, y0 + dy * 2 / 3]; } else if (w === "h") { a = [x0 + dx * .5, y0]; b = [x1 - dx * .5, y1]; } else if (w === "hv") { a = [x0 + dx * .75, y0]; b = [x1, y0 + dy * .35]; } else if (w === "vh") { a = [x0, y0 + dy * .8]; b = [x0 + dx * .3, y1]; } else if (w === "s") { const k = Math.max(46, Math.abs(dy) * .55); a = [x0 + k * 1.5, y0]; b = [x1 - k * 1.5, y1]; } else { a = [x0, y0 + dy * .55]; b = [x1, y1 - dy * .55]; }
      d += `C${[...a, ...b, x1, y1].map(v => v.toFixed(1)).join(" ")}`; const n = FX.soft && w === "l" ? 1 : Math.max(6, Math.ceil((Math.abs(dx) + Math.abs(dy)) / (FX.soft ? 14 : 5))); for (let k = i ? 1 : 0; k <= n; k++) { const t = k / n, u = 1 - t, q = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; add(q[0] * x0 + q[1] * a[0] + q[2] * b[0] + q[3] * x1, q[0] * y0 + q[1] * a[1] + q[2] * b[1] + q[3] * y1); } at.push(L); }
    const n = P.length, buf = new Float32Array(n * 12); for (let i = 0; i < n; i++) { const p = P[Math.max(0, i - 1)], q = P[Math.min(n - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l; buf.set([P[i][0], P[i][1], S[i], -1, nx, ny, P[i][0], P[i][1], S[i], 1, nx, ny], i * 12); }
    return { P, S, L, at, buf, d, nodes }; }
  /* where something is inside its box, in layout pixels: movement and page zoom don't change it */
  function spot(el, host){ let x = 0, y = 0, e = el; while (e && e !== host) { x += e.offsetLeft; y += e.offsetTop; const p = e.offsetParent; if (!p) return null; if (p !== host && !host.contains(p)) { const a = el.getBoundingClientRect(), b = host.getBoundingClientRect(), z = b.width / host.offsetWidth || 1; return { x: (a.left - b.left) / z + el.offsetWidth / 2, y: (a.top - b.top) / z + el.offsetHeight / 2, w: el.offsetWidth, h: el.offsetHeight }; } e = p; } return { x: x + el.offsetWidth / 2, y: y + el.offsetHeight / 2, w: el.offsetWidth, h: el.offsetHeight }; }

  /* ----- sparks: small bright flecks with weight ----- */
  function sparks(){ const l = []; return { l, throw(x, y, n, o = {}){ if (!full()) return; for (let i = 0; i < n && l.length < 220; i++) { const a = o.a == null ? Math.random() * TAU : o.a + (Math.random() - .5) * (o.fan || 1), v = (o.v || 190) * (.3 + Math.random() * .9), m = (o.life || .6) * (.5 + Math.random() * .8); l.push({ x: x + (Math.random() - .5) * (o.box || 6), y: y + (Math.random() - .5) * (o.box || 6), vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.lift || 0), r: (o.r || 2) * (.6 + Math.random() * .8), l: m, m }); } }, step(dt, g = 420){ for (let i = l.length; i--;) { const p = l[i]; p.l -= dt; if (p.l <= 0) { l.splice(i, 1); continue; } const k = Math.exp(-2.6 * dt); p.vx *= k; p.vy = p.vy * k + g * dt; p.x += p.vx * dt; p.y += p.vy * dt; } } }; }

  /* ----- a panel: a canvas in a box. paint(K, t, dt, live) draws it with either painter ----- */
  const panels = new Set(); let scale = 1, slow = 0;
  /* Automatic: a still picture is drawn once, one panel in a frame, and only after the page round it is up */
  const line = new Set(); let lq = 0; const inLine = P => { line.add(P); if (!lq) lq = requestAnimationFrame(next); }, next = () => { lq = 0; if (FX.pieces.busy) { lq = requestAnimationFrame(next); return; } const P = line.values().next().value; if (!P) return; line.delete(P); if (P.c.isConnected) { P.go = true; P.draw(0, 0); P.go = false; } if (line.size) lq = requestAnimationFrame(next); };
  function panel(cls, paint, o = {}){
    const c = document.createElement("canvas"), g = c.getContext("2d"), pad = o.pad == null ? 40 : o.pad; c.className = "rt-c " + cls; c.setAttribute("aria-hidden", "true"); let host = null, w = 0, h = 0, d = 1, hot = 0, last = 0, T = 0, ro = null, bw = 0, bh = 0, stale = true, due = 0, end = 0, st = 0;
    /* at rest a panel shows its last settled picture. That picture is made here, once, a moment after the last thing happened: whatever order the page was redrawn in and whichever steps of a sequence were dropped on the way, the canvas is put back in its box, measured again and drawn as it stands */
    const settle = () => { st = 0; if (!host || !host.isConnected) return; if (c._flow && c._flow.run) { arm(); return; } if (c.parentNode !== host) host.append(c); stale = true; P.draw(T, 0); }, arm = () => { clearTimeout(st); st = setTimeout(settle, Math.max(0, (c._flow && c._flow.run ? Math.max(end, hot) : end) - now()) + 120); };
    const P = { c, get host(){ return host; }, pad, get w(){ return w; }, get h(){ return h; },
      heat(ms){ hot = Math.max(hot, now() + ms); end = Math.max(end, now() + ms); arm(); if (!c._flow && host && c.isConnected) FLOW.loop(c, tick, 60); else if (c._flow) c._flow.start(); if (!alive() && !due) due = requestAnimationFrame(() => { due = 0; P.draw(0, 0); }); },
      still(){ hot = 0; },
      fit(){ if (!host) return false; /* the size is read when the box is new or the browser says it changed, not at every picture: a read in the middle of a frame works the page out twice */ if (stale || !ro) { bw = host.offsetWidth; bh = host.offsetHeight; stale = false; } const x = bw + pad * 2, y = bh + pad * 2; if (x < 2 * pad + 8 || y < 2 * pad + 8) return false; const z = Math.min(window.devicePixelRatio || 1, 2), q = Math.min(z, Math.sqrt((o.max || 11e5) / (x * y))) * (alive() ? scale : 1); if (x !== w || y !== h || Math.abs(q - d) > .01) { w = x; h = y; d = q; c.width = Math.ceil(w * d); c.height = Math.ceil(h * d); c.style.cssText = `left:${-pad}px;top:${-pad}px;width:${w}px;height:${h}px`; } return true; },
      draw(t, dt){ if (FX.soft && !P.go) { inLine(P); return; } P.go = false; if (!P.fit()) return; const L = alive() && KIT.make(), K = L ? KIT.live : KIT.still; K.T = t; K.begin(w, h, d, g); paint(K, t, dt, !!L); if (L) g.setTransform(1, 0, 0, 1, 0, 0); K.end(g); },
      back(){ if (!host || !host.isConnected) return; if (c.parentNode !== host) host.append(c); if (P.art && P.art.parentNode !== host) host.append(P.art); },
      into(b){ if (host !== b) { stale = true; hot = Math.max(hot, now() + 2600); } host = b; if (c.parentNode !== b) { b.append(c); if (ro) { ro.disconnect(); ro.observe(b); } else if (window.ResizeObserver) { ro = new ResizeObserver(() => { stale = true; if (!host || !c.isConnected) return; if (o.moved) o.moved(); if (!c._flow || !c._flow.run) P.draw(T, 0); }); ro.observe(b); } } panels.add(P); if (!c._flow) { last = 0; FLOW.loop(c, tick, 60); } P.heat(0); /* whoever takes a box gets one picture of it, also when nothing in it moves */ return P; },
      out(){ clearTimeout(st); st = 0; host = null; c.remove(); panels.delete(P); if (ro) ro.disconnect(), ro = null; } };
    /* it draws only while something happens (heat). Then it keeps its last picture and stops until the next event: nothing is drawn, and nothing copied, for a page that stands still. Late pictures make it coarser, for good */
    function tick(t, dt){ T = t; if (!alive()) { P.draw(0, 0); return false; } const n = now(), busy = n < hot; const gap = last ? n - last : 16; last = n; if (busy && gap > 42 && gap < 400) { if (++slow > 14 && scale > .5) { scale *= .75; slow = 0; } } else if (slow) slow -= .2; P.draw(t, Math.min(.05, gap / 1000)); if (!busy) return false; }
    return P; }
  const alive = () => full() && KIT.ok;
  new MutationObserver(() => { for (const p of panels) p.draw(0, 0); }).observe(R, { attributes: true, attributeFilter: ["data-fx"] });
  /* the engraved line under the light: two hairlines of gold with a dark groove between, as one small drawing */
  function engrave(host, id, paths){ let s = host.querySelector(":scope > ." + id); if (!s) { s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("class", "rt-en " + id); s.setAttribute("aria-hidden", "true"); } const html = paths.map(([d, k]) => `<g class="${k || ""}"><path class="e" d="${d}"/><path class="g" d="${d}"/></g>`).join(""); if (s._h !== html) { s.innerHTML = html; s._h = html; } return s; }
  const hit = (x, y, p, c) => { const w = W(); try { if (w && w.pulse) w.pulse(x, y, p, css(c)); else if (typeof AETHER !== "undefined") AETHER.wave(x, y, p, "#" + c.map(v => Math.round(clamp(v) * 255).toString(16).padStart(2, "0")).join("")); } catch {} };
  /* the open champion's own element answers the big choices on its page */
  const soul = (x, y, p) => { try { if (full() && mode === "champ" && typeof SOUL !== "undefined" && SOUL.spark) SOUL.spark(x, y, p); } catch {} };
  const flash = (c, p, ms) => { const w = W(); try { if (w && w.light) w.light(css(c), p, ms); } catch {} };

  /* ================= RUNES: the ritual =================
     The keystone strikes and burns. Its energy runs down the first tree through the runes you take, a thinner, cooler branch leaves it for the second tree, both end in the gold bar where the three small perks sit as set stones.
     Another build: light runs back to the last rune both pages share and lights only what is new */
  const RUNES = (() => {
    let host = null, cur = null, cancel = [], trace = null; const sp = sparks(), chosen = r => { const e = $(".rp-i.on", r); return e && { el: e, k: (e.dataset.gx || "").split(":").slice(0, e.closest(".perks") ? 2 : 1).join(":"), row: r }; };
    const P = panel("rt-runes", draw, { pad: 46, moved: () => { if (cur) { place(cur); lines(); } } });
    const FLY = 260, BR = 520;
    function read(w){ const T = $$(".rp-t", w), a = T.find(t => $(".ks", t)), b = T.find(t => t !== a && !t.classList.contains("perks")), c = T.find(t => t.classList.contains("perks")); if (!a || !b) return null; const rows = t => t ? $$(".rp-r", t).map(chosen).filter(Boolean) : [];
      return { w, a: rows(a), b: rows(b), c: rows(c), gate: $(".rp-h .ico", b), A: rich(colOf(a, "var(--tc)"), 1.9), B: rich(colOf(b, "var(--tc)"), 1.3) }; }
    /* where everything is, and the three paths through it */
    function place(X){ const pad = P.pad, pt = el => { const s = spot(el, X.w); return s && { x: s.x + pad, y: s.y + pad, r: s.w / 2 }; }; for (const l of [X.a, X.b, X.c]) for (const n of l) n.p = pt(n.el); const g = X.gate && pt(X.gate), xy = n => [n.p.x, n.p.y]; if ([...X.a, ...X.b, ...X.c].some(n => !n.p)) return false; X.g = g;
      const k = X.a[0].p, z = X.a[X.a.length - 1].p, far = g && g.x > k.x + 90, c1 = X.c[0]; X.far = far;
      /* the light only ever runs through what you take, under the rows and up the gap between the two columns, so no line crosses a word or a rune you don't take */
      X.s1 = strand([[k.x, k.y + k.r * .92], ...X.a.slice(1).map(xy)]); const yb = z.y + z.r + 9, gx = g ? g.x - 24 : 0, mid = X.b.map(xy), end = c1 ? [[c1.p.x, c1.p.y - c1.p.r]] : [];
      const go = !g ? [] : far ? [[z.x, z.y + z.r * .9], [z.x + 12, yb, "vh"], [gx - 14, yb, "l"], [gx, yb - 14, "hv"], [gx, g.y + 13, "l"], [g.x, g.y, "vh"]] : [[z.x, z.y + z.r * .9], [g.x, g.y]];
      X.s2 = strand([...go, ...mid, ...end]); X.lead = Math.max(0, go.length); X.s3 = X.c.length > 1 ? strand(X.c.map(xy), far ? "v" : "l") : null; return true; }
    function lines(){ const X = cur; if (!X || !X.w.isConnected) return; const o = P.pad, sh = s => s ? s.d : "", s = engrave(X.w, "rt-en-r", [[sh(X.s1), "p"], [sh(X.s2), "q"], [sh(X.s3), "p"]]); s.style.cssText = `left:${-o}px;top:${-o}px`; P.art = s; if (s.parentNode !== X.w) X.w.append(s); }
    /* one path's light: from..to in px between t0 and t0+ms. head() is where it is now */
    const lane = (s, from, to, t0, ms) => ({ s, from, to, t0, ms, head(n){ const k = clamp((n - t0) / ms); return mix(from, to, k); }, at: v => t0 + (to === from ? 0 : ms * clamp((v - from) / (to - from))) });
    const wait = n => { n.lit = Infinity; }; /* only its light waits: the rune and its name are there at once */
    function light(n, t, col, big){ n.lit = t; cancel.push(after(t - now(), () => { if (n.el.isConnected) strike(n, col, big); })); }
    function strike(n, col, big){ const el = n.el, ic = $(".ico", el); if (!lv()) return;
      if (!full()) { run(ic, [{ opacity: .7 }, { opacity: 1 }], { duration: 110 }); return; }
      run(ic, big ? [{ transform: "scale(1.16)", filter: "brightness(2.4)" }, { transform: "scale(.96)", filter: "brightness(1.6)", offset: .4 }, { transform: "none", filter: "brightness(1)" }] : [{ transform: "none", filter: "brightness(1)" }, { transform: "scale(1.16)", filter: "brightness(2.1)", offset: .3 }, { transform: "none", filter: "brightness(1)" }], { duration: big ? 460 : 340, easing: "cubic-bezier(.3,.7,.3,1)" });
      if (n.p) sp.throw(n.p.x, n.p.y, big ? 34 : 9, { v: big ? 330 : 150, life: big ? .8 : .45, box: n.p.r, r: big ? 2.4 : 1.7, lift: big ? 60 : 20 }); P.heat(900);
      if (big) { const r = FX.rect(el); if (FX.seen(r)) { hit(r.x, r.y, .8, col); flash(col, .35, 420); soul(r.x, r.y, .9); } } }
    /* light everything from the shared part on. keep: how many runes of each path were already the same */
    function ignite(X, ka, kb, kc, old){ for (const f of cancel) f(); cancel = []; const n = now(), quick = !!old, back = old ? 170 : 0; let t = n + (quick ? back : 90);
      const la = X.s1.at, all = X.a.length; X.old = null;
      if (old) { const o = { s1: old.s1, s2: old.s2, A: old.A, B: old.B, l1: null, l2: null }; if (ka < all) o.l1 = lane(old.s1, old.s1.L + 30, ka ? old.s1.at[ka - 1] : -20, n, back); if (kb < X.b.length || !ka) o.l2 = lane(old.s2, old.s2.L + 30, kb && ka ? old.s2.at[Math.min(kb - 1 + old.lead, old.s2.at.length - 1)] : -20, n, back); X.old = o; X.swap = n + back; }
      /* the first tree */
      if (!ka) { wait(X.a[0]); light(X.a[0], t, X.A, true); t += quick ? 120 : 190; }
      const from = ka ? la[ka - 1] : 0, ms = Math.max(120, FLY * (X.s1.L - from) / X.s1.L); X.l1 = ka >= all ? lane(X.s1, X.s1.L + 60, X.s1.L + 60, n, 1) : lane(X.s1, from, X.s1.L + 30, t, ms); /* the way under the rows is long, so it is quick */ X.a.forEach((r, i) => { if (!i) { if (ka) r.lit = n - 9e3; return; } if (i < ka) r.lit = n - 9e3; else { wait(r); light(r, X.l1.at(la[i]), X.A); } });
      /* the second leaves a little later */
      const lb = X.s2.at, kb2 = ka ? kb : 0, f2 = kb2 ? lb[kb2 - 1 + X.lead] : 0, go2 = ka >= all ? t : X.l1.t0 + X.l1.ms - 60, ms2 = Math.max(120, BR * (X.s2.L - f2) / X.s2.L); X.l2 = kb2 >= X.b.length ? lane(X.s2, X.s2.L + 60, X.s2.L + 60, n, 1) : lane(X.s2, f2, X.s2.L + 30, go2, ms2); X.b.forEach((r, i) => { if (i < kb2) r.lit = n - 9e3; else { wait(r); light(r, X.l2.at(lb[i + X.lead]), X.B); } });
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
      const ring = (r, A, B, U, I, G, big) => { if (!r.p || !live && r.lit > n + 9e3 || live && !(n >= r.lit) && r.lit - n > 2e3) return; const a = live && n >= r.lit ? (n - r.lit) / 1000 : 9, f = Math.exp(-a * (big ? 3.4 : 5)), z = Math.min(1, a * (big ? 2.1 : 3)); K.burn(r.p.x, r.p.y, r.p.r * (big ? 1.0 : 1.02), { A, B, U: U * (1 + f * (big ? 1.5 : 2.5)) + (big ? 0 : f * .5), I: I * (1 + f * .7), G: G * (1 + f), Z: [1 + z * (big ? 2.1 : 1.5), z < 1 ? (1 - z) * 1.1 : 0] }); };
      const hotA = blend(X.A, HOT, .12), emb = blend(X.A, EMBER, .78); X.a.forEach((r, i) => ring(r, i ? X.A : hotA, i ? X.A : emb, i ? .10 : .95, (i ? .62 : 1) * (.45 + .55 * ma), i ? .5 : 1, !i)); X.b.forEach(r => ring(r, cool, X.B, .0, .58 * (.45 + .55 * mb), .42)); X.c.forEach(r => ring(r, GOLD, GOLD, 0, .55, .35));
      if (live && X.a[0].p && n > X.a[0].lit + 500 && Math.random() < dt * 5) { const p = X.a[0].p, a = Math.random() * TAU; sp.l.push({ x: p.x + Math.cos(a) * p.r, y: p.y + Math.sin(a) * p.r * .6 - p.r * .5, vx: (Math.random() - .5) * 26, vy: -46 - Math.random() * 50, r: 1.2 + Math.random(), l: 1.1, m: 1.1 }); for (const q of sp.l) if (q.m === 1.1) q.vy -= 0; }
      K.sparks(sp.l, X.A); }
    const wave = () => { if (!cur) return; const n = now(); [...cur.a, ...cur.b, ...cur.c].forEach((r, i) => { if (r.lit < n) r.lit = n + i * 45; }); P.heat(1400); };
    return { sync, wave, get cur(){ return cur; } };
  })();
  /* ================= THE FORGE: a build is a current =================
     The items stand on an engraved track and light runs through them from the first to the last, in the colour of the path's kind. Another path turns the current: it draws back to the first item that changes, what
     stays glides to its new place, what goes breaks, and what comes is struck white-hot when the light reaches it */
  const FORGE = (() => {
    const KIND = { crit: [1, .62, .20], onhit: [.35, .86, 1], lethality: [1, .32, .34], bruiser: [1, .52, .28], ap: [.72, .48, 1], tank: [.42, .90, .58], enchanter: [.45, 1, .78] };
    let host = null, cur = null, cancel = [], over = -1, take = -1, bright = []; const sp = sparks(), P = panel("rt-forge-c", draw, { pad: 34, moved: () => { if (cur) { place(cur); lines(); } } });
    const nm = li => ($(".lnm", li) || {}).textContent || "";
    function read(b){ const six = b.matches(".six"), l = $$("li", b).map(li => ({ li, n: nm(li), ic: $(".bgs", li) || $(".ico", li) })).filter(x => x.ic), t = $('#panel .btabs [aria-pressed="true"]'); return { b, six, l, core: six ? l.length : $$(".lineup.up:not(.fin) li", b).length, col: rich(KIND[t && t.dataset.ty] || GOLD, 1.15), ty: t && t.dataset.ty }; }
    function place(X){ const o = P.pad; for (const i of X.l) { const s = spot(i.ic, X.b); if (!s) return false; i.x = s.x + o; i.y = s.y + o; i.r = s.w / 2; } const w = X.b.offsetWidth + 2 * o, N = X.l.length; if (!N) return false; const u = $(".upl", X.b), us = u && spot(u, X.b), nodes = [[X.l[0].x, X.l[0].y]], at = [0];
      for (let i = 1; i < N; i++) { const a = X.l[i - 1], c = X.l[i]; if (Math.abs(a.y - c.y) < 14) nodes.push([c.x, c.y, "l"]); else { const li = spot(a.li, X.b), g = us && us.y > a.y && us.y < c.y ? us.y + o - us.h / 2 - 5 : li.y + li.h / 2 + o + 3, e = X.six ? -5 : 6, r = w - o - e, l = o + e; nodes.push([r, (a.y + g) / 2, "hv"], [r - 26, g, "vh"], [l + 26, g, "l"], [l, (g + c.y) / 2, "hv"], [c.x, c.y, "vh"]); } at.push(nodes.length - 1); }
      if (N === 1) nodes.push([nodes[0][0] + 1, nodes[0][1], "l"]); X.s = strand(nodes, "l"); X.at = at.map(i => X.s.at[i]); return true; }
    function lines(){ const X = cur; if (!X || !X.b.isConnected) return; const s = engrave(X.b, "rt-en-f", [[X.s.d, "p"]]); s.style.cssText = `left:${-P.pad}px;top:${-P.pad}px`; P.art = s; if (s.parentNode !== X.b) X.b.append(s); }
    const drop = () => { for (const f of cancel) f(); cancel = []; };
    /* struck: the item is already there. A flash and a small jump run over it as the light arrives */
    function strike(x, i, quick){ x.lit = now(); if (!lv()) return; if (!full()) { run(x.ic, [{ opacity: .7 }, { opacity: 1 }], { duration: 110 }); return; }
      run(x.ic, [{ transform: "none", filter: "brightness(1)" }, { transform: "translateY(-5px) scale(1.09)", filter: "brightness(2.3)", offset: .28 }, { transform: "translateY(1px) scale(.985)", filter: "brightness(1.4)", offset: .6 }, { transform: "none", filter: "brightness(1)" }], { duration: 400, easing: "cubic-bezier(.35,.5,.3,1)" });
      cancel.push(after(60, () => { sp.throw(x.x, x.y + x.r * .8, quick ? 10 : 15, { v: 230, a: -Math.PI / 2, fan: 2.6, life: .55, box: x.r * 1.4, r: 2 }); P.heat(700); })); }
    /* what leaves cracks and flies out from behind the item that took its place, which is whole from the start */
    function shatter(o){ if (!full()) return; const cut = ["0 0,58% 0,44% 48%,0 62%", "58% 0,100% 0,100% 55%,44% 48%", "0 62%,44% 48%,52% 100%,0 100%", "44% 48%,100% 55%,100% 100%,52% 100%"], dir = [[-44, -34, -26], [46, -30, 24], [-40, 44, 20], [42, 48, -28]];
      cut.forEach((c, i) => { const e = document.createElement("i"); e.className = "rt-shard"; e.style.cssText = o.bg + `;left:${o.x - P.pad - o.r}px;top:${o.y - P.pad - o.r}px;clip-path:polygon(${c})`; cur.b.append(e); const a = run(e, [{ transform: "none", filter: "brightness(1)", opacity: 1 }, { transform: "scale(1.05)", filter: "brightness(3)", opacity: 1, offset: .12 }, { transform: `translate(${dir[i][0]}px,${dir[i][1]}px) rotate(${dir[i][2]}deg) scale(.8)`, filter: "brightness(.7)", opacity: 0 }], { duration: 340, easing: "cubic-bezier(.3,.1,.6,1)", fill: "both" }); a ? a.finished.catch(() => {}).then(() => e.remove()) : e.remove(); }); sp.throw(o.x, o.y, 12, { v: 170, life: .5, box: o.r }); }
    /* light from item k on. gone: what broke, stay: what only moves */
    function flow(X, k, old){ drop(); const n = now(), back = old && k < Math.max(X.l.length, old.l.length) ? 160 : 0, from = k ? X.at[Math.min(k, X.at.length) - 1] : 0, t = n + (old ? back + 110 : 120), ms = Math.max(160, 720 * (X.s.L - from) / X.s.L); X.t0 = t; X.from = from; X.ms = ms; X.swap = n + back; X.old = back ? { s: old.s, to: k ? old.at[Math.min(k, old.at.length) - 1] : 0, t0: n, col: old.col } : null;
      return i => t + ms * clamp((X.at[i] - from) / Math.max(1, X.s.L - from)); }
    const snap = X => X.l.map(i => ({ n: i.n, x: i.x, y: i.y, r: i.r, bg: (e => e ? e.style.cssText : "")(i.ic.matches(".ico") ? i.ic : $(".ico", i.ic)) }));
    function sync(){ const b = $$("#panel .rt-forge,#panel .buy .lineup.six").find(e => e.offsetParent); if (!b) { if (host) { drop(); P.out(); host = null; cur = null; } return; }
      const X = read(b); if (!X.l.length) return; const key = X.l.map(i => i.n + (i.li.matches(".own,.nxt") ? i.li.className : "")).join("|") + X.ty; if (host === b && cur && cur.key === key && P.c.parentNode === b && X.l[0].li === cur.l[0].li) return;
      X.key = key; if (!place(X)) return; const fresh = host !== b || !cur, old = fresh ? null : cur, was = old && old.snap; host = b; cur = X; X.snap = snap(X); b.classList.toggle("rt-own", !X.six); lines(); P.into(b); over = -1; bright = X.l.map(() => 0); const g = $(".gold-t", b.parentNode); if (g) { if (old && old.gold && old.gold !== g.textContent) FLOW.roll(g, g.textContent, { from: old.gold }); X.gold = g.textContent; }
      if (X.six) { /* in a game the light stops at what you are building now; everything past it is a faint track */ const nx = X.l.findIndex(i => i.li.classList.contains("nxt")); X.stop = nx < 0 ? 1e4 : X.at[nx]; X.t0 = 0; X.from = 0; X.ms = 1; X.l.forEach(i => i.lit = -1e4); P.heat(200); return; }
      X.stop = 1e4; const rest = () => { X.t0 = 0; X.from = 0; X.ms = 1; X.l.forEach(i => { i.lit = -1e4; }); };
      if (!full()) { rest(); if (old) X.l.forEach((i, k) => { if (!was.some(o => o.n === i.n)) strike(i, k); }); P.heat(0); return; }
      if (fresh) { const at = flow(X, 0); X.l.forEach((i, k) => { i.lit = 1e12; const t = at(k); cancel.push(after(t - now(), () => { if (i.li.isConnected) strike(i, k); })); }); P.heat(X.t0 + X.ms - now() + 900); return; }
      if (old.l.map(i => i.n).join() === X.l.map(i => i.n).join()) { rest(); return; }
      let k = 0; while (k < X.l.length && was[k] && was[k].n === X.l[k].n) k++; const at = flow(X, k, old), names = new Set(X.l.map(i => i.n)); for (const o of was) if (!names.has(o.n)) shatter(o);
      X.l.forEach((i, q) => { const o = was.find(v => v.n === i.n); if (o) { i.lit = -1e4; if (Math.abs(o.x - i.x) > 1 || Math.abs(o.y - i.y) > 1) { const f = [{ transform: `translate(${o.x - i.x}px,${o.y - i.y}px) scale(${o.r / i.r})` }, { transform: `translate(${(o.x - i.x) * .45}px,${(o.y - i.y) * .5 - 16}px) scale(1.06)`, offset: .42 }, { transform: "none" }]; run(i.ic, f, { duration: 300, easing: "cubic-bezier(.3,.3,.2,1)" });} return; } i.lit = 1e12; cancel.push(after(at(q) - now(), () => { if (i.li.isConnected) strike(i, q, true); })); });
      P.heat(X.t0 + X.ms - now() + 900); const last = X.l[X.l.length - 1]; cancel.push(after(X.t0 + X.ms - now(), () => { const r = FX.rect(last.ic); if (r && FX.seen(r)) hit(r.x, r.y, .4, X.col); })); }
    /* pointing: the current brightens as far as this item. A swap shows itself over the place it would take */
    function aim(i, sw){ const X = cur; over = i; if (X) for (const l of X.l) { const g = $(":scope > .rt-take", l.li); if (g) g.remove(); l.li.classList.remove("rt-to"); } take = -1; if (X && sw && X.l[+sw.dataset.slot]) { take = +sw.dataset.slot; const t = X.l[take], ico = $(".ico", sw), e = document.createElement("i"), d = t.r * 2; e.className = "rt-take"; e.style.cssText = ico.style.cssText; e.style.width = e.style.height = "32px"; e.style.left = `${t.ic.offsetLeft + t.r - 16}px`; e.style.top = `${t.ic.offsetTop + t.r - 16}px`; e.style.scale = d / 32; t.li.append(e); t.li.classList.add("rt-to"); run(e, [{ transform: "translateY(-14px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: full() ? 260 : 100 }); }
      P.heat(400); }
    const find = e => { const t = e.target, li = t.closest && t.closest("#panel li"); if (cur && li && cur.b.contains(li)) return [cur.l.findIndex(i => i.li === li), null]; const s = t.closest && t.closest("#panel .swap[data-slot]"); return s ? [-1, s] : [-1, null]; }; let lastEl = null;
    const point = e => { if (!cur) return; const [i, s] = find(e), k = s || (i < 0 ? null : cur.l[i].li); if (k === lastEl) return; lastEl = k; aim(i, s); }; document.addEventListener("pointerover", point); document.addEventListener("focusin", point);
    function draw(K, t, dt, live){ const X = cur; if (!X || !X.s) return; const n = now(); if (live) sp.step(dt, 700); const N = X.l.length, a = X.at, calm = X.six, ce = X.core < N ? a[X.core - 1] : X.s.L;
      const old = X.old && n < X.swap ? X.old : null; if (!old) X.old = null; const A = rich(GOLD, 1.5), tr = over >= 0 ? { S0: -20, S1: a[over] } : take >= 0 ? { S0: a[Math.max(0, take - 1)], S1: a[take] } : {}, base = { W: calm ? 16 : 25, J: calm ? 1.1 : 1.9, F: calm ? .55 : .95, N: calm ? 2.4 : 4.6, A, B: X.col, ...tr };
      if (old) K.ribbon(old.s, { ...base, B: old.col, S0: 0, S1: 0, H: mix(old.s.L + 20, old.to, ease((n - old.t0) / (X.swap - old.t0))), Q: 1 });
      else { const h = live ? X.ms === 1 ? X.s.L + 60 : mix(X.from, X.s.L + 40, clamp((n - X.t0) / X.ms)) : X.s.L + 60, H = Math.min(h, X.stop), Q = n < X.t0 + X.ms ? 1 : 0; if (n >= X.t0 || X.from > 0) { if (ce < X.s.L - 2 && !calm) { K.ribbon(X.s, { ...base, H: Math.min(H, ce), Q: H < ce ? Q : 0 }); if (H > ce) K.ribbon(X.s, { ...base, K: ce, H, Q, W: 18, J: 1.2, I: .72, dim: .7 }); } else K.ribbon(X.s, { ...base, H, Q, I: calm ? .8 : 1 }); } }
      X.l.forEach((i, k) => { const on = n >= i.lit, want = k === over || k === take ? 1 : 0; bright[k] = live ? (bright[k] || 0) + (want - (bright[k] || 0)) * (1 - Math.exp(-dt * 14)) : want; if (!on || calm && i.lit < 0 && a[k] > X.stop + 2) return; const f = live && i.lit > 0 ? Math.exp(-(n - i.lit) / 210) : 0, z = clamp((n - i.lit) / 420), core = k < X.core && !calm; if (calm && !bright[k]) return; K.burn(i.x, i.y, i.r * .98, { A: f > .02 ? blend(X.col, HOT, f * .6) : blend(A, X.col, k / Math.max(1, N - 1)), B: X.col, U: f * 1.5, I: (core ? .55 : .3) + f * .8 + bright[k] * .5, G: (core ? .9 : .7) + f * 1.6 + bright[k] * 1.1, Z: [1 + z * 1.3, i.lit > 0 && z < 1 ? (1 - z) * .9 : 0] }); });
      K.sparks(sp.l, X.col); }
    const wave = () => { if (!cur) return; const n = now(); cur.l.forEach((i, k) => { cancel.push(after(k * 70, () => { i.lit = now(); })); }); P.heat(1400); };
    return { sync, wave, get cur(){ return cur; } };
  })();
  /* ================= THE CLIMB: skill order as steps, the combo as a beat =================
     Eighteen steps of stone. Light climbs them once when they come into view and every step answers as it passes, the ultimates loudest. Then the keys of the combo are struck in time. Pointing at the row plays the beat again */
  const CLIMB = (() => {
    let host = null, cur = null, cancel = [], last = 0; const sp = sparks(), P = panel("rt-climb", draw, { pad: 20, moved: () => { if (cur) place(cur); } }), drop = () => { for (const f of cancel) f(); cancel = []; };
    function read(b){ return { b, st: $$(".skc-lv li", b).map(li => ({ li, el: $("b", li), r: li.classList.contains("r") })), ks: $$(".combo .cstep", b).map(e => ({ el: $(".ckeys", e) })).filter(k => k.el) }; }
    function place(X){ const o = P.pad; for (const s of X.st) { const p = spot(s.el, X.b); if (!p) return false; s.x = p.x + o; s.y = p.y + p.h / 2 + o + 3; s.w = p.w; } for (const k of X.ks) { const p = spot(k.el, X.b); if (!p) return false; k.x = p.x + o; k.y = p.y + o; k.w = p.w; k.r = p.h / 2; }
      const S = X.st, n = []; S.forEach((s, i) => { if (!i) n.push([s.x - s.w / 2, s.y]); n.push([s.x + s.w / 2 + 1, s.y, "l"]); if (S[i + 1]) n.push([S[i + 1].x - s.w / 2 - 1, S[i + 1].y, "l"]); }); X.s = n.length > 1 ? strand(n, "l") : null; const f = X.ks[0], z = X.ks[X.ks.length - 1]; X.row = X.ks.length > 1 && Math.abs(f.y - z.y) < 8; X.c = X.row ? strand([[f.x, f.y], [z.x, z.y]], "l") : null; return true; }
    function beat(X, t){ X.ks.forEach((k, i) => { const at = t + i * 190; k.hit = at; cancel.push(after(at - now(), () => { if (!k.el.isConnected || !full()) return; const key = $(":scope > :is(.cico,.keycap)", k.el), z = i === X.ks.length - 1; run(key, [{ transform: "none", filter: "brightness(1)" }, { transform: `translateY(4px) scale(${z ? .92 : .95})`, filter: "brightness(2.2)", offset: .25 }, { transform: `translateY(-3px) scale(${z ? 1.12 : 1.05})`, offset: .6 }, { transform: "none", filter: "brightness(1)" }], { duration: z ? 420 : 300, easing: "ease-out" }); if (z) sp.throw(k.x, k.y, 12, { v: 170, life: .5, box: 20 }); })); }); X.bt = t; X.end = t + X.ks.length * 190; P.heat(X.end - now() + 600); }
    function sync(){ const b = $$("#panel .skc").find(e => e.offsetParent && $(".skc-lv", e)); if (!b) { if (host) { drop(); P.out(); host = null; cur = null; } return; } if (host === b && cur && P.c.parentNode === b && cur.st[0] && cur.st[0].li.isConnected && cur.key === b.textContent) return;
      const X = read(b); if (!X.st.length || !place(X)) return; X.key = b.textContent; const fresh = host !== b || !cur || cur.key !== X.key; drop(); host = b; cur = X; P.into(b); X.t0 = -1e5; X.ks.forEach(k => k.hit = -1e5); X.bt = -1e5; X.end = -1e5; if (!full() || !fresh) { P.heat(0); return; }
      X.t0 = now() + (FORGE.cur && !FORGE.cur.six ? 620 : 260); X.st.forEach((s, i) => { cancel.push(after(X.t0 - now() + i * 34, () => { if (!s.el.isConnected) return; run(s.el, [{ transform: "none", filter: "brightness(1)" }, { transform: `translateY(${s.r ? -7 : -4}px)`, filter: `brightness(${s.r ? 2.4 : 1.8})`, offset: .3 }, { transform: "none", filter: "brightness(1)" }], { duration: s.r ? 520 : 340, easing: "ease-out" }); if (s.r) sp.throw(s.x, s.y - 26, 7, { v: 130, a: -Math.PI / 2, fan: 1.6, life: .5 }); })); }); beat(X, X.t0 + 18 * 34 + 60); }
    document.addEventListener("pointerover", e => { if (e.pointerType === "touch" || !cur || !full()) return; const c = e.target.closest && e.target.closest(".skc .combo"); if (c && c !== last && now() > cur.end + 200) { for (const k of cur.ks) k.hit = -1e5; beat(cur, now() + 40); } last = c; });
    function draw(K, t, dt, live){ const X = cur; if (!X) return; const n = now(); if (live) sp.step(dt); const A = rich(GOLD, 1.4); if (X.s) { const k = live ? (n - X.t0) / (18 * 34) : 2; if (k > 0) K.ribbon(X.s, { A: TEAL, B: A, W: 11, J: 1.1, N: 0, F: .8, H: k < 1 ? k * X.s.L : X.s.L + 40, Q: k < 1 ? 1 : 0, I: .8 }); if (live) for (const s of X.st) if (s.r) { const a = (n - X.t0 - X.st.indexOf(s) * 34) / 520; if (a > 0 && a < 1) K.burn(s.x, s.y - 16, 11, { A, B: A, U: 0, I: 1 - a, G: 1, Z: [1 + a * 2.2, 1 - a] }); } }
      if (X.c) { const k = live ? clamp((n - X.bt) / Math.max(1, X.end - 190 - X.bt)) : 1, on = n >= X.bt; if (on) K.ribbon(X.c, { A, B: A, W: 12, J: 1, N: 2.4, F: .8, H: k < 1 ? k * X.c.L : X.c.L + 40, Q: k < 1 ? 1 : 0, I: .55 }); if (live) for (const q of X.ks) { const a = (n - q.hit) / 460; if (a > 0 && a < 1) K.burn(q.x, q.y, 20, { A, B: A, U: .5 * (1 - a), I: (1 - a) * 1.2, G: 1, Z: [1 + a * 1.4, (1 - a) * .9] }); } }
      K.sparks(sp.l, A); }
    return { sync };
  })();
  /* ================= THE CLASH and THE CORD: two champions and the light between them =================
     Against each other (Counters): two lights press on a line, and the line stands where the real win rate puts it. 50% is the middle, every point past it moves the line the same distance.
     Together (Duos): two lights, one in each champion's colour, wound round each other. The higher the pair's win rate, the thicker, tighter and brighter the cord. Under 50% it frays and doesn't meet */
  const own = id => { const t = typeof CFX !== "undefined" && CFX.THEMES && CFX.THEMES[id]; const c = v => Array.isArray(v) ? v.map(x => x / 255) : colOf(document.body, /^\d/.test(v) && v.includes(",") ? `rgb(${v})` : v); return t ? [c(t.a), c(t.b)] : [TEAL, GOLD]; };
  /* the two winding lights. k: how strong (0..1), q: how far it has been tied (0..1) */
  function cord(K, x0, y0, x1, y1, h, k, q, A, B, t, live, big){ const L = Math.hypot(x1 - x0, y1 - y0); if (L < 12 || q < .03) return; const turns = Math.max(.8, L / (big ? 190 : 84) * (.7 + k * .8)), am = h * (big ? .22 : .2) * (1.25 - k * .4), n = Math.ceil(L / 7), gap = k < .02 ? .13 : 0;
    for (let s = 0; s < 2; s++) { const pts = []; for (let i = 0; i <= n; i++) { const u = i / n, w = Math.sin(Math.PI * clamp(u * 1.02)) ** .55, ph = u * turns * TAU + s * Math.PI - (live ? t * (big ? 1.1 : 1.6) : 0), y = Math.sin(ph) * am * w; pts.push([mix(x0, x1, u), mix(y0, y1, u) + y, "l"]); } const S = strand(pts, "l"); if (!S) continue; const o = { A: s ? B : A, B: s ? B : A, W: big ? 34 : 14, J: (big ? 1.4 : .8) + k * (big ? 2.1 : .9), N: big ? 4.5 : 1.2, F: .7, M: s * 7, I: .5 + k * .6, Z0: turns * TAU / S.L, Z1: s * Math.PI - (live ? t * (big ? 1.1 : 1.6) : 0) };
      const half = S.L * (.5 - gap) * q; if (q >= 1 && !gap) K.ribbon(S, o); else { K.ribbon(S, { ...o, H: half, Q: 1 }); K.ribbon(S, { ...o, K: S.L - half, H: S.L + 40 }); } } }
  const pull = wr => clamp((wr - 49.5) / 6), push = wr => clamp(.5 + (wr - 50) * .052, .12, .9);

  /* rows: every list with a win rate bar in it gets one canvas. It moves when the rows arrive and while you point at one, then it holds still */
  const ROWS = (() => { const lists = new Map();
    function make(b){ const S = { b, l: [], h: -1, t0: 0 }; S.P = panel("rt-rows", (K, t, dt, live) => { const n = now(); for (const [i, r] of S.l.entries()) { const a = live ? clamp((n - S.t0 - i * 65) / 420) : 1; if (a <= 0) continue; const e = live ? 1 + Math.exp(-6 * a) * Math.cos(a * 9) * -1 * (1 - a) : 1, want = i === S.h ? 1 : 0; r.w = live ? r.w + (want - r.w) * (1 - Math.exp(-dt * 12)) : want;
        if (r.duo) cord(K, r.x + r.pw * .04, r.y + r.ph / 2, r.x + r.pw * .52, r.y + r.ph / 2, r.ph, pull(r.wr), ease(a), r.A, r.B, t, live); else K.front(r.x, r.y, r.pw, r.ph, { at: mix(.04, push(r.wr) + r.w * .03, e), A: rich(TEAL, 1.2), B: RED, U: live ? .55 + r.w * .5 + (1 - a) * 1.2 : 0, I: (.8 + r.w * .4 + (1 - a) * .8), Y: .03, Cw: 1.1, D: .42 + (1 - a) * .8 }); } }, { pad: 0, rest: 24, sleep: true, moved: () => place(S) }); return S; }
    /* only reads: with a list of rows, every write between two reads would lay the page out once more */
    const place = S => { for (const r of S.l) { const p = spot(r.z, S.b); if (!p) continue; r.x = p.x - p.w / 2; r.y = p.y - p.h / 2; r.pw = p.w; r.ph = p.h; } };
    /* a list is taken up when it is on screen or nearly, one a picture. Whatever is further down waits until somebody scrolls there */
    const near = "IntersectionObserver" in window ? new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { near.unobserve(e.target); if (!queue.includes(e.target)) queue.push(e.target); } if (queue.length) next(); }, { rootMargin: "160px" }) : null, queue = [], asked = new WeakSet(); let job = 0;
    const next = () => { if (!job) job = requestAnimationFrame(() => setTimeout(() => { job = 0; const b = queue.shift(); if (b && b.isConnected) take(b); if (queue.length) next(); }, 0)); };
    const keyOf = b => $$("[data-wr]", b).map(e => (e.dataset.a || "") + (e.dataset.b || e.dataset.open) + e.dataset.wr).join() + (b.style.cssText || "");
    function take(b){ if (!b.offsetParent) { asked.delete(b); return; } let S = lists.get(b); const key = keyOf(b), fresh = !S || S.key !== key; if (!S) lists.set(b, S = make(b)); S.key = key;
      S.l = $$("[data-wr]", b).map(e => { const z = $(".wrb", e), d = !!e.dataset.b, c = d ? [own(e.dataset.a), own(e.dataset.b)] : 0; return { e, z, wr: +e.dataset.wr, duo: d, A: d && rich(c[0][0], 1.2), B: d && rich(String(c[0][0]) === String(c[1][0]) ? c[1][1] : c[1][0], 1.2), w: 0 }; }).filter(r => r.z && r.z.offsetWidth); place(S); if (fresh) S.t0 = now() + 60; S.P.into(b); if (fresh) S.P.heat(S.l.length * 65 + 900); }
    function sync(){ const want = mode === "counter" || mode === "duo" || mode === "champ" ? $$("#panel .rt-own:is(.cf-list,.drl,.mul)") : []; for (const [b, S] of lists) if (!want.includes(b)) { S.P.out(); lists.delete(b); asked.delete(b); }
      for (const b of want) { const S = lists.get(b); if (S) { if (S.key !== keyOf(b) || S.P.c.parentNode !== b || !S.l[0] || !S.l[0].z.isConnected) take(b); continue; } if (asked.has(b)) continue; asked.add(b); if (near) near.observe(b); else take(b); } }
    const point = e => { const r = e.target.closest && e.target.closest("[data-wr]"); for (const S of lists.values()) { const i = r ? S.l.findIndex(x => x.e === r) : -1; if (i !== S.h) { S.h = i; S.P.heat(700); } } if (r && r.dataset.b) LOOM.pair(r); }; document.addEventListener("pointerover", e => { if (e.pointerType !== "touch") point(e); }); document.addEventListener("focusin", point);
    return { sync }; })();

  /* the large picture above the list: the enemy leaning over it, or the pair and their cord */
  const LOOM = (() => { let host = null, S = null; const P = panel("rt-loom", draw, { pad: 0, max: 9e5, moved: () => { if (S) place(S); } });
    /* both faces stand in their own half at the same height, and the cord runs under the lower chin, so it never crosses a face. FACE_AT has every face in its painting */
    function place(X){ if (!X.pair) return; const p = X.pair, W0 = p.offsetWidth, H0 = p.offsetHeight; if (!W0) return; const small = W0 < 520, hw = W0 * .62; let chin = 0; for (const [q, id, tx] of [[".l", p.dataset.a, W0 * (small ? .19 : .21)], [".r", p.dataset.b, hw - W0 * (small ? .19 : .21)]]) { const [fx, fy, fs] = FACE_AT[id] || [640, 220, 250], want = (small ? 92 : 118) / fs, ty = small ? 104 : 92, s = Math.max(want, tx / fx, (hw - tx) / (1280 - fx), ty / fy, (H0 * .8 - ty) / (720 - fy)), im = $(`${q} img:last-of-type`, p); chin = Math.max(chin, ty + fs * s * .46); for (const e of $$(`${q} img`, p)) if (e === im) e.style.cssText = `width:${1280 * s}px;height:${720 * s}px;left:${tx - fx * s}px;top:${ty - fy * s}px`; } const y = Math.min(H0 * .60, chin + 30); X.ny = y; X.am = Math.max(0, Math.min(26, y - chin)); p.style.setProperty("--cy", y + "px"); }
    function sync(){ const b = mode === "counter" && $("#panel .rt-foe") || mode === "duo" && $("#panel .rt-duo"); if (!b || !b.offsetParent) { if (host) { P.out(); host = S = null; } return; } const foe = b.matches(".rt-foe"), pair = $(".rt-pair", b), key = foe ? "v" + enemy : pair ? "d" + pair.dataset.a + pair.dataset.b : ""; if (!foe && !pair) return; if (host === b && S && S.home === key && P.c.parentNode === b) return;
      const fresh = !S || S.key !== key; host = b; S = { b, key, home: key, foe, pair, t0: now(), arr: now() + (foe ? 260 : 300) }; if (pair) tie(S, pair.dataset); place(S); P.into(b); if (!fresh) return; P.heat(1500);
      if (foe && full()) { const im = $("img", b), c = rich(own(enemy)[0], 1.1); S.c = blend(c, RED, .55); run(im, [{ transform: "scale(1.5) translateY(-6%)", filter: "brightness(.15) blur(8px)", opacity: 0 }, { transform: "scale(1.1) translateY(0)", filter: "brightness(1.7) blur(0px)", opacity: 1, offset: .5 }, { transform: "scale(1.04)", filter: "brightness(1.05)" }], { duration: 760, easing: "cubic-bezier(.2,.7,.2,1)" }); cancel.push(after(330, () => { const r = FX.rect(b); if (r && FX.seen(r)) { hit(r.x, r.top + r.height, .9, RED); flash(RED, .5, 500); } })); } else if (foe) S.c = RED; }
    const cancel = []; const tie = (X, d) => { const a = own(d.a), c = own(d.b); X.A = rich(a[0], 1.25); X.B = rich(String(a[0]) === String(c[0]) ? c[1] : c[0], 1.25); X.wr = +d.wr; X.t0 = now(); };
    /* pointing at a pair in the list puts it in the picture: the face that changed turns over, the cord is tied again, the number rolls */
    function pair(r){ const X = S; if (!X || !X.pair || !X.pair.isConnected) return; const d = r.dataset, k = "d" + d.a + d.b; if (X.now === k || !X.now && X.home === k) return; const had = (X.now || X.home), p = X.pair; X.now = k; for (const [q, id, was] of [[".l", d.a, p.dataset.a], [".r", d.b, p.dataset.b]]) { if (id === was) continue; const s = $(q, p), im = new Image(), old = $("img:last-of-type", s); im.alt = ""; im.src = `assets/cine/${encodeURIComponent(id)}.webp`; const put = () => { if (!s.isConnected || p.dataset[q === ".l" ? "a" : "b"] !== id) return; s.append(im); place(X); const a = run(im, [{ opacity: 0, transform: `translateX(${q === ".l" ? -26 : 26}px) scale(1.06)`, filter: "brightness(2.2)" }, { opacity: 1, transform: "none", filter: "brightness(1)" }], { duration: full() ? 380 : 100 }); const end = () => { if (old) old.remove(); }; a ? a.finished.catch(() => {}).then(end) : end(); }; p.dataset[q === ".l" ? "a" : "b"] = id; im.decode ? im.decode().then(put, () => {}) : im.onload = put; }
      p.dataset.wr = d.wr; FLOW.roll($(".rt-num b", p), `${(+d.wr).toFixed(1)}%`); $(".rt-num small", p).textContent = `${byId[d.a].n} + ${byId[d.b].n}`; const g = $(".drt small, .mun small", r), m = g && g.textContent.match(/^[\d.,]+k?/); if (m) $(".rt-num em", p).textContent = `${m[0]} games`; tie(X, d); P.heat(1200); }
    function draw(K, t, dt, live){ const X = S; if (!X) return; const n = now(), w = P.w, h = P.h; if (X.foe) { const a = live ? clamp((n - X.arr) / 520) : 1; if (a <= 0) return; const e = live ? 1 - Math.exp(-6 * a) * Math.cos(a * 10) : 1; K.front(-20, h - 150, w + 40, 150, { v: 1, at: [.86, .80, .77, .80, .86].map((v, i) => mix(.2, v, e)), A: X.c || RED, B: rich(TEAL, 1.2), U: live ? .8 + (1 - a) * 1.6 : 0, I: .8 + (1 - a) * .9, Y: .02, Cw: 1.4, D: .5 + (1 - a) }); return; }
      const q = live ? ease((n - X.t0 - 60) / 620) : 1; cord(K, w * .16, X.ny || h * .5, w * .84, X.ny || h * .5, (X.am || 26) * 4, pull(X.wr), q, X.A, X.B, t, live, true); }
    return { sync, pair }; })();
  /* ================= THE WAR TABLE: two teams across a line of force =================
     Five lanes, your light above, theirs below. A lane with one champion in it is pushed by that side; a lane with both stands where the real win rate of that matchup puts it (50% is the middle), and the number is written there.
     Each pick lands in its seat and shoves the line. While a match is running the line is one still picture, so nothing moves beside your game */
  const WAR = (() => {
    let host = null, S = null, was = null; const sp = sparks(), live = () => { try { const r = typeof liveR === "function" && liveR(); return !!(r && r.state === "game"); } catch { return false; } };
    const P = panel("rt-war", draw, { pad: 10, max: 8e5 });
    const E = SLOTS.map(() => ({ x: .5, v: 0, to: .5 })), glow = { x: .25, to: .25 };
    function sync(){ const b = mode === "game" && $("#gamesec .vsbar"); if (!b || !b.offsetParent) { if (host) { P.out(); host = S = null; } return; }
      const seat = q => Object.fromEntries($$(`${q} > .foe.filled`).map(e => [e.dataset.r, e])), a = seat("#gteam"), f = seat("#gfoes"), id = e => e && Object.values(byId).find(c => c.n === e.dataset.n), key = SLOTS.map(r => (a[r] ? a[r].dataset.n : "") + "/" + (f[r] ? f[r].dataset.n : "")).join("|"); if (host === b && S && S.key === key && P.c.parentNode === b) return;
      const first = was == null, old = was || {}; was = {}; for (const [k, o] of [["a", a], ["f", f]]) for (const r of SLOTS) if (o[r]) was[k + r] = o[r].dataset.n; host = b; S = { key, b, A: rich(colOf(b, "var(--good)"), 1.1), B: rich(colOf(b, "var(--bad)"), 1.1) }; b.classList.add("rt-line"); P.into(b);
      let box = $(".rt-lanes", b); if (!box) { box = document.createElement("div"); box.className = "rt-lanes"; box.innerHTML = SLOTS.map(() => "<i></i>").join(""); b.append(box); } let known = 0; SLOTS.forEach((r, i) => { const x = id(a[r]), y = id(f[r]), m = x && y ? muWR(x, y) : null, n = box.children[i]; if (m) known++; E[i].to = m ? clamp(.5 + (m.wr - 50) * .036, .24, .76) : x && y ? .5 : x ? .63 : y ? .37 : .5; const t = m ? `${m.wr.toFixed(1)}%` : ""; if (n.textContent !== t) { n.textContent = t; if (t) run(n, [{ transform: "scale(1.18)" }, { transform: "none" }], { duration: 220 }); } n.className = m ? m.wr >= 50 ? "g" : "b" : ""; });
      b.classList.toggle("has", known > 0); glow.to = clamp(.22 + Object.keys(was).length * .075, .22, .95);
      /* a champion takes its seat */
      for (const k of ["a", "f"]) SLOTS.forEach((r, i) => { const e = (k === "a" ? a : f)[r], n = was[k + r]; if (!n || first || old[k + r] === n) return; const art = $(".rt-art", e), up = k === "a"; E[i].v += up ? 5.5 : -5.5; if (!full()) return; run(art, [{ transform: "scale(1.14)", filter: "brightness(2.2)" }, { transform: "none", filter: "brightness(1)" }], { duration: 320, easing: "cubic-bezier(.25,.7,.2,1)" });
        const p = spot(e, b.parentNode), q = spot(b, b.parentNode); if (p && q) { const x = p.x - (q.x - q.w / 2) + P.pad, y = up ? P.pad - 6 : q.h + P.pad + 6; cancel.push(after(150, () => { sp.throw(x, y, 14, { v: 190, a: up ? Math.PI / 2 : -Math.PI / 2, fan: 1.7, life: .4, box: e.offsetWidth * .7 }); /* the light stays between the teams: nothing here touches the world behind the words */ })); } });
      if (!full() || live()) for (const e of E) { e.x = e.to; e.v = 0; } P.heat(1600); if (live()) P.still(); } const cancel = [];
    function draw(K, t, dt, on){ if (!S) return; const w = P.w, h = P.h, calm = live(); if (calm) sp.l.length = 0; /* nothing in the air when the picture stops */ if (on) { sp.step(dt); for (const e of E) { const W0 = TAU / .62; for (let i = 0; i < 4; i++) { const d = dt / 4; e.v += (-W0 * W0 * (e.x - e.to) - 2 * .42 * W0 * e.v) * d; e.x = clamp(e.x + e.v * d, .08, .92); } } glow.x += (glow.to - glow.x) * (1 - Math.exp(-dt * 5)); } else { for (const e of E) e.x = e.to; glow.x = glow.to; }
      K.front(P.pad - 10, 0, w - 2 * P.pad + 20, h, { v: 1, at: E.map(e => e.x), A: S.A, B: S.B, U: on && !calm ? .7 : .25, I: .35 + glow.x * .75, D: .25 + glow.x * .5, Y: .05, Cw: 1.4 }); K.sparks(sp.l, GOLD); }
    return { sync }; })();
  /* ================= THE ARCHIVE: records as a hall =================
     Your signature champion stands full width beside a seam of light in its own two colours. Before the first game a ring of light columns waits on a dark floor, one for each of the twelve records */
  const HALLS = (() => { let host = null, S = null; const P = panel("rt-hall", draw, { pad: 0, max: 9e5 });
    function sync(){ const b = $(".rk .rk-hero"); if (!b || !b.offsetParent) { if (host) { P.out(); host = S = null; } return; } const none = b.matches(".none"), im = $("[data-rkart]", b), id = none ? "" : im ? im.dataset.rkart : "?"; if (host === b && S && S.id === id && P.c.parentNode === b) return; const c = id && id !== "?" ? own(id) : [TEAL, GOLD]; host = b; S = { id, none, A: rich(c[0], 1.2), B: rich(c[1], 1.2), t0: now() + 200 }; P.into(b); P.heat(1800); }
    function draw(K, t, dt, live){ const X = S; if (!X) return; const w = P.w, h = P.h, q = live ? ease((now() - X.t0) / 900) : 1; if (q <= 0) return; if (!X.none) { if (w < 720) { const s = strand([[0, h - 2], [w, h - 2]], "l"); K.ribbon(s, { A: X.A, B: X.B, W: 20, J: 1.2, N: 2, I: .8, H: s.L * q + 40 * (q >= 1), Q: q < 1 ? 1 : 0 }); return; } const x = w * .42, W0 = w * .58, s = strand([[x + W0 * .17 - 2, -6], [x - 2, h + 6]], "l"); K.ribbon(s, { A: X.A, B: X.B, W: 46, J: 2.4, N: 7, F: .7, I: 1, H: s.L * q + (q >= 1 ? 60 : 0), Q: q < 1 ? 1 : 0 }); return; }
      const wide = w >= 860, cx = wide ? w * .80 : w - 50, cy = wide ? h * .82 : 104, R0 = wide ? Math.min(230, w * .18) : 44; if (!wide) return; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + .26 + (live ? t * .035 : 0), z = Math.sin(a), k = .5 + .5 * z, x = cx + Math.cos(a) * R0 * (1 + z * .12), y = cy + z * 46, H = (h * .42 + h * .26 * k) * clamp(q * 1.6 - i * .05); if (H < 12) continue; const A = blend(TEAL, ICE, .45), f = 12 + 22 * k; K.ribbon(strand([[x, y], [x, y - H]], "l"), { A, B: blend(TEAL, GOLD, .3), W: 14 + 22 * k, J: 1 + 2.6 * k, N: 0, F: .35, M: i, I: .3 + .65 * k, Fd: .85 }); K.ribbon(strand([[x - f, y], [x + f, y]], "l"), { A, B: A, W: 9, J: 1 + k, N: 0, F: .2, M: i, I: .3 + .5 * k, Z0: .0001 }); } }
    return { sync }; })();

  /* ================= SMALL ANSWERS ================= the big pieces answer small presses too: copying sends one wave of light through what was copied, and starring a champion rings in the world behind the page */
  addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-cp],[data-star]"); if (!b || !full()) return; if (b.dataset.star) { const r = FX.rect(b); if (r && b.getAttribute("aria-pressed") !== "true") hit(r.x, r.y, .45, GOLD); return; } const k = b.dataset.cp; if (k !== "items" && k !== "set") RUNES.wave(); if (k !== "runes") FORGE.wave(); }, true);

  addEventListener("click", e => { const t = e.target.closest && e.target.closest("#panel .btabs button,#panel .skc .cstep .cico"); if (!t || t.getAttribute("aria-pressed") === "true") return; const r = FX.rect(t); if (r) soul(r.x, r.y, t.matches(".cico") ? .5 : .7); }, true);

  /* ================= when ================= */
  const parts = [];
  parts.push(RUNES.sync);
  parts.push(FORGE.sync);
  parts.push(CLIMB.sync);
  parts.push(ROWS.sync, LOOM.sync);
  parts.push(WAR.sync);
  parts.push(HALLS.sync);
  let busy = false; function sync(){ if (busy) return; busy = true; try { for (const f of parts) f(); } finally { busy = false; seen.takeRecords(); } }
  /* the page has changed. Before the next picture every canvas a redraw took out goes back where it was (writes only); what is new is measured right after that picture, when the page has been laid out and asking costs nothing */
  let due = 0; const soon = () => { if (!due) due = requestAnimationFrame(() => { due = 0; for (const p of panels) p.back(); setTimeout(() => { sync(); later(); }, 0); }); };
  /* a page can be redrawn, hidden for a moment and shown again in ways nobody announces (a class on the page, a style). So after the page has changed it is looked at twice more, half a second and two seconds later, and then left alone */
  let l1 = 0, l2 = 0; const later = () => { clearTimeout(l1); clearTimeout(l2); l1 = setTimeout(sync, 500); l2 = setTimeout(sync, 2000); };
  const seen = new MutationObserver(soon); const main = document.querySelector("main") || document.body; seen.observe(main, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-on", "hidden", "data-open", "open"] });
  for (const e of [document.getElementById("panelWrap"), document.body]) if (e) new MutationObserver(soon).observe(e, { attributes: true, attributeFilter: ["class", "data-view", "data-open", "data-tab"] });
  addEventListener("load", () => setTimeout(sync, 0)); setTimeout(sync, 0);
  return { sync, KIT, strand, panel, sparks, spot, css, has: li => !!(li.closest && li.closest(".rt-own,.rt-forge")) };
})();
