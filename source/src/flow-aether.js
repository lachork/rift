/* ===== The Aether: what joins the page to the world behind it =====
   The world itself (its places, its weather, who is in it) is flow-world.js. This file keeps what the rest of Rift has always asked for: a champion's two colours (theme), a ripple (wave), and the moment an
   open page and the world change places (rise, lower), so a page lies over its own world and never over the list. Nothing may depend on it: without a graphics chip the still painting stays (flow-world.css).
   GLX is the small shared kit: is there a graphics chip, how much can it take, and GLX.make(canvas, fragment, {alpha}) for a picture of one shader. */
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
  /* pieces of shader that are shared: noise and slow smoke. sq and sst stand in for pow(x,2.) and smoothstep, which graphics chips may answer with nonsense for a negative x or for edges given from high to low */
  const LIB = `precision highp float;
float sq(float x){return x*x;}
float sst(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
`;
  /* how much this machine can take, going by its graphics chip's name: 2 a card of its own (or an Apple M chip), 1 one built into the processor, 0 a phone, or software in the tests. Everything drawn starts at
     the sharpest its tier allows, up to the screen's own pixels, and steps down by itself if frames come late (keep() below) */
  const tier = () => { if (!able() || force === "1" && soft) return 0; if (/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) || innerWidth < 700) return 0; return /nvidia|geforce|rtx|gtx|quadro|radeon (rx|pro|vii)|\brx \d|arc\(tm\) [ab]\d|apple m\d/i.test(chip) ? 2 : 1; };
  const rgb = c => Array.isArray(c) ? c.map(v => v / 255) : [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255);
  return { able, make, LIB, rgb, tier, get chip(){ return chip; }, get forced(){ return force === "1"; } };
})();

const AETHER = (() => {
  const R = document.documentElement, wrap = document.getElementById("panelWrap"); let up = false;
  /* a champion's own two colours (the ones its combo replay uses), kept rich enough to glow and dark enough to read over */
  const theme = id => { const T = typeof CFX !== "undefined" && CFX.THEMES[id]; if (!T) return null; const sat = v => (Math.max(...v) - Math.min(...v)) / Math.max(.01, ...v), P = [T.a, T.b].map(c => { const v = c.map(x => x / 255), hi = Math.max(...v), lo = Math.min(...v), g = (hi + lo) / 2; return v.map(x => Math.max(0, Math.min(1, (g + (x - g) * 1.35) / Math.max(.72, hi) * .86))); });
    /* a nearly white or grey colour makes smoke, not light: it borrows from its partner */ return P.map((v, i) => { const o = P[1 - i]; return sat(v) < .3 && sat(o) > sat(v) ? v.map((x, k) => x * .35 + o[k] * .55) : v; }); };
  let was = "", was0 = false, moodT = 0; function mood(){ const id = mode === "champ" ? current : mode === "duo" ? duoId : null, k = mode + "|" + (id || ""); if (k === was) return; was = k; const M = { counter: ["#FF7A45", "#5FA8FF"], duo: ["#8FA8FF", "#FF9CC4"], game: ["#E3BE72", "#12A8DC"], games: ["#7FA2FF", "#9C7BFF"] }[mode] || ["#12DCCB", "#D9B972"], T = id && theme(id) || M.map(GLX.rgb), css = v => `rgb(${v.map(x => Math.round(x * 255)).join(" ")})`; clearTimeout(moodT); moodT = setTimeout(() => { const S = document.getElementById("panelWrap").style; S.setProperty("--ae-a", css(T[0])); S.setProperty("--ae-b", css(T[1])); }, was0 ? 900 : 0); was0 = true; } /* after the journey, and only on the champion page, which is what wears them: on the root they would restyle every element */
  const wave = (x, y, power = 1, col) => { if (typeof WORLD !== "undefined") WORLD.pulse(x, y, power, up && T1(current) || (/^#[0-9a-f]{6}$/i.test(col || "") ? col : "#7FF5EA")); }, T1 = id => id && (theme(id) || [])[0];

  /* ----- a champion's page lies over the list. Once it has arrived, the world comes forward to just under it and its own dark sheet fades out; the moment it starts to leave, the sheet is back.
     flow-aether.css does the looks from :root.ae (alive) and :root.ae-up (under the open page) ----- */
  let on = false, riseT = 0; const open = () => on && FLOW.lv() === 2 && wrap.dataset.open === "true" && (s => s.position === "fixed" && s.display !== "none")(getComputedStyle(wrap)) && !wrap.classList.contains("pg-go") && !wrap.classList.contains("pg-hold"), busy = () => document.querySelector("#fx .cx,#fx .pt-tab") || wrap.getAnimations().some(a => a.playState === "running" && a.timeline === document.timeline), again = ms => { clearTimeout(riseT); riseT = setTimeout(() => { riseT = 0; look(); }, ms); };
  function lower(){ clearTimeout(riseT); riseT = 0; if (up) { up = false; R.classList.remove("ae-up", "ae-now"); } }
  function look(){ mood(); if (typeof WORLD !== "undefined" && on) WORLD.follow(false); if (!open()) { lower(); return; } if (up) return; if (busy()) { again(120); return; } come(false); }
  function come(now){ if (!open() || up) return up; clearTimeout(riseT); riseT = 0; up = true; R.classList.toggle("ae-now", now); R.classList.add("ae-up"); return true; }
  /* at once: an entrance that covers the screen calls this just before it lets go, so the page it uncovers already lies over its own world */
  const rise = () => come(true);
  /* the world says when it is there and when it is gone */
  function alive(v){ on = v; if (v) { look(); see(); } else lower(); }
  document.addEventListener("visibilitychange", () => { if (!document.hidden && on) setTimeout(look, 50); }); addEventListener("resize", () => { if (on) { look(); see(); } });
  /* the filter row only needs its dark band while cards slide under it (flow-aether.css) */
  const T = document.getElementById("tools"), bar = document.querySelector(".bar"); let q = 0, had = false; function see(){ q = 0; if (!on || !T) return; const a = FX.rect(T), b = FX.rect(bar), s = !!(a && b && scrollY > 4 && a.top <= b.top + b.height + 1); if (s !== had) T.classList.toggle("over", had = s); } if (T) addEventListener("scroll", () => { if (on && !q) q = requestAnimationFrame(see); }, { passive: true });
  new MutationObserver(look).observe(wrap, { attributes: true, attributeFilter: ["class", "data-open"] }); new MutationObserver(look).observe(document.body, { attributes: true, attributeFilter: ["data-view", "data-tab"] }); setTimeout(mood);
  const w = () => typeof WORLD !== "undefined" ? WORLD : null;
  return { wave, lower, rise, look, theme, mood, alive, wake: () => w() && w().wake(), get on(){ return on; }, get up(){ return up; }, get canvas(){ return w() && w().canvas; }, get step(){ return w() ? w().step : 0; } };
})();
