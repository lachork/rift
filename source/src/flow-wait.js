/* ===== Waiting: one light, six things it can mean =====
   Rift never shows a wheel. A small light says what it is waiting for, and it is always the same light, so it can turn from one meaning into the next and into the answer:
     orbit     two lights circling: watching for League or a match          ring    a wave round twelve points: searching for a match
     steps     six edges filling up: something with parts (v = 0 to 6)      trace   one light running round: one thing being fetched
     grid      nine cells waking in turn: reading many games                pendulum  a swing: counting down
     live      a calm beating core: following a match                       rest, ask, error: nothing to do, your turn, trying again
     tick, kept   the light gathers and snaps into a tick (kept: in gold)   none    the light goes out
   WAIT.mark(kind, size, { v, key }) returns markup that comes alive by itself, wherever it is put and however it is redrawn. Change its kind attribute (or call WAIT.to(el, kind)) and it turns into that.
   Give it a key when its surroundings are rebuilt with innerHTML: the new one carries on from exactly where the old one was.
   Every mark is 24 beads of light. A kind only says where each bead is, so any kind can become any other. It draws into a few pixels of its own, through FLOW.loop: never off screen, never while you're in a match. */
const WAIT = (() => {
  const N = 24, F = 6, TAU = Math.PI * 2, Q = Math.sqrt(3) / 2, HX = [[0, -1], [Q, -.5], [Q, .5], [0, 1], [-Q, .5], [-Q, -.5]], clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, k) => a + (b - a) * k, ease = x => x * x * (3 - 2 * x);
  const TINT = { teal: ["#0FB9AC", "#4FEBDD", "#F2FFFD"], gold: ["#B8924F", "#E9D29B", "#FFF8E4"], grey: ["#5B6B82", "#8FA0B8", "#C9D4E2"], red: ["#B3364F", "#FF6B82", "#FFE3E8"] }, rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  /* nine shades from the tail's colour to the white-hot tip */
  const shade = t => { const c = TINT[t].map(rgb), o = []; for (let i = 0; i < 9; i++) { const k = i / 8, [a, b, q] = k < .5 ? [c[0], c[1], k * 2] : [c[1], c[2], k * 2 - 1]; o.push(a.map((x, n) => mix(x, b[n], q))); } return o; }, PAL = {}; for (const t in TINT) PAL[t] = shade(t);
  const P = [0, 0], hexAt = u => { u = (u % 1 + 1) % 1 * 6; const e = u | 0, k = u - e, a = HX[e], b = HX[(e + 1) % 6]; P[0] = mix(a[0], b[0], k); P[1] = mix(a[1], b[1], k); }, lap = u => u - .0125 * Math.sin(u * 6 * TAU); /* the light brakes a little for each corner and shoots out of it */
  /* the tick, as one line with a bend in it; past its end it carries straight on, so it can overshoot */
  const T0 = [-.56, .06], T1 = [-.17, .45], T2 = [.6, -.36], TL = .33, tickAt = q => { const [a, b, k] = q < TL ? [T0, T1, q / TL] : [T1, T2, (q - TL) / (1 - TL)]; P[0] = mix(a[0], b[0], k); P[1] = mix(a[1], b[1], k); };
  const put = (B, i, x, y, a, w, h, l) => { i *= F; B[i] = x; B[i + 1] = y; B[i + 2] = a; B[i + 3] = w; B[i + 4] = h; B[i + 5] = l; };
  /* a light on the hexagon with its tail: beads a to b, the last one is the tip */
  const comet = (B, a, b, u, len, al, tip, hot = 1) => { for (let i = a; i <= b; i++) { const k = (i - a) / (b - a); hexAt(lap(u - len * (1 - k))); put(B, i, P[0], P[1], al * k ** 1.5, mix(.55, 1, k) + (k > .93 ? tip : 0), hot * clamp((k - .45) / .55) ** 1.6, i > a ? 1 : 0); } };
  const core = (B, a, w, al, h) => { for (let i = a; i < N; i++) put(B, i, 0, 0, i === N - 1 ? al : 0, w, h, 0); };
  const tickKind = (tint, track, fill) => ({ tint, track, fill, snap: 1, f: B => { for (let i = 0; i < N; i++) { tickAt(i / (N - 1)); put(B, i, P[0], P[1], 1, 1.12, .5, i ? 1 : 0); } } });
  const KIND = {
    trace: { track: .24, run: 60, turn: 1, f: (B, t) => comet(B, 0, N - 1, t / 1.45, .34 + .07 * Math.sin(t / 1.45 * TAU), 1, .35) },
    orbit: { track: .22, run: 60, turn: 1, f: (B, t) => { const u = t / 2.1; comet(B, 0, 14, u, .15, 1, 1.25); comet(B, 15, N - 1, u + .5, .07, .55, .75, .35); } },
    ring: { track: 0, run: 60, turn: 1, f: (B, t) => { for (let i = 0; i < N; i++) { const n = i % 12, d = ((t / 1.5 - n / 12) % 1 + 1) % 1, w = clamp(1 - d / .42) ** 1.4 * clamp(d / .03); hexAt(n / 12); put(B, i, P[0], P[1], i < 12 ? .36 + .64 * w : 0, .95 + 1.05 * w, w, 0); } } },
    steps: { track: 0, run: 60, turn: 1, f: (B, t, S) => { const u = t / 1.9; for (let i = 0; i < N; i++) { const e = i >> 2, k = (i & 3) / 3, q = (e + mix(.17, .83, k)) / 6, on = clamp(S.x - e), d = ((u - q) % 1 + 1) % 1, w = clamp(1 - d / .3) ** 1.5 * clamp(d / .025), flash = 4 * on * (1 - on); hexAt(q); put(B, i, P[0], P[1], clamp(.26 + .7 * on + w * (on ? .3 : .55)), 1 + .7 * flash + .12 * on + .1 * w, clamp(.3 * on + w * (on ? .55 : .5) + flash), i & 3 ? 1 : 0); } } },
    grid: { track: 0, run: 60, f: (B, t) => { for (let i = 0; i < N; i++) { const n = i % 9, r = n / 3 | 0, c = n % 3, w = .5 + .5 * Math.cos(TAU * (t / 1.35 - (c + r) * .16)); put(B, i, (c - 1) * .66 + (r === 1 ? .165 : -.165), (r - 1) * .62, i < 9 ? .24 + .76 * w * w : 0, 1.35 + .95 * w, w ** 3 * .9, 0); } } },
    pendulum: { track: 0, run: 60, f: (B, t) => { const sw = x => .7 * Math.sin(x * TAU / 1.9), L = 1.45; for (let i = 0; i < 14; i++) { const k = i / 13, a = sw(t - (1 - k) * .13); put(B, i, Math.sin(a) * L, -.82 + Math.cos(a) * L, i === 13 ? 1 : .4 * k * k, i === 13 ? 2.3 : mix(.5, 1.5, k), i === 13 ? .9 : .3 * k, i && i < 13 ? 1 : 0); } const a = sw(t); for (let i = 14; i < N; i++) { const k = 1 - (i - 14) / 9; put(B, i, Math.sin(a) * L * k, -.82 + Math.cos(a) * L * k, i === N - 1 ? .9 : .5, i === N - 1 ? 1.1 : .55, i === N - 1 ? .5 : .25, i > 14 ? 1 : 0); } } },
    live: { track: .5, run: 30, turn: 1, f: (B, t) => { const b = .5 + .5 * Math.sin(t / 3.2 * TAU); comet(B, 0, 17, t / 5.2, .3, .9, .2, .8); core(B, 18, 2.5 + .7 * b, .8 + .2 * b, .45 + .35 * b); } },
    rest: { tint: "grey", track: .55, f: B => { for (let i = 0; i < N; i++) put(B, i, 0, 0, i === N - 1 ? .75 : 0, 1.7, .3, 0); } },
    ask: { tint: "gold", track: .75, f: B => { for (let i = 0; i < N; i++) put(B, i, 0, 0, i === N - 1 ? 1 : 0, 2.6, .5, 0); } },
    error: { tint: "red", track: .4, run: 60, turn: 1, f: (B, t) => comet(B, 0, N - 1, t / 2.6, .3, 1, .5) },
    none: { track: 0, f: B => { for (let i = 0; i < N; i++) put(B, i, 0, 0, 0, .6, 1, 0); } },
    tick: tickKind("teal", .34, 0), kept: tickKind("gold", .8, .13)
  };
  const G = 130, END = 900, SPAN = 620; /* ms: gathering, a tick settled, one kind turned into another */
  let T = .55, lastT = 0; const clock = () => { const n = FLOW.now(); if (n !== lastT) { T += Math.min(48, Math.max(0, n - lastT)) / 1000; lastT = n; } return n; }; /* one clock for all marks, so a redraw never makes one jump back to the start */
  const Bt = new Float32Array(N * F), Bf = new Float32Array(N * F), kept = new Map(); let runs = 0;
  const still = () => FLOW.lv() < 2 || !FLOW.held && (document.hidden || document.documentElement.classList.contains("idle"));
  const fresh = (kind, v) => ({ kind, v, x: v, m0: -1e9, from: null, snap: null, sr: 0, tr: KIND[kind].track, tr0: 0, t0: null, B: new Float32Array(N * F), at: 0, busy: false });

  /* where every bead is now */
  function pose(S, now){
    const K = KIND[S.kind], B = S.B, age = now - S.m0, dt = Math.min(64, now - S.at) / 1000; S.at = now; S.x = still() || Math.abs(S.v - S.x) < .01 ? S.v : S.v + (S.x - S.v) * Math.exp(-dt * 11);
    K.f(Bt, T, S); S.a1 = K.track; S.fill = K.fill || 0; S.tk = 1; S.pop = 1; S.flash = -1;
    if (age >= (K.snap ? END : SPAN) || !(S.from || S.snap)) { B.set(Bt); S.from = S.snap = null; S.busy = false; S.tr = S.a1; return; }
    S.busy = true; let A = S.snap; if (!A) { KIND[S.from].f(Bf, T, S); A = Bf; } const out = S.kind === "none";
    if (K.snap || out) { /* the light rushes together, then shoots out along the tick */
      const go = (age - G) / 1000, c = out ? [0, 0] : T0, p = go > 0 ? Math.min(1.12, FLOW.at({ time: .3, bounce: .3 }, go)) : 0;
      for (let i = 0; i < N; i++) { const j = i * F, wait = (N - 1 - i) * 1.6, g = clamp((age - wait) / (G - wait)), e = g * g * (1.6 - .6 * g), r = 1.9 * e, x = (A[j] - c[0]) * (1 - e), y = (A[j + 1] - c[1]) * (1 - e), co = Math.cos(r), si = Math.sin(r);
        if (go <= 0 || out) put(B, i, c[0] + x * co - y * si, c[1] + x * si + y * co, out ? A[j + 2] * (1 - e) : mix(A[j + 2], Math.max(A[j + 2], .9 * e), e), mix(A[j + 3], out ? .4 : 1.5, e), mix(A[j + 4], 1, e), g < 1 ? A[j + 5] : 0);
        else { tickAt(i / (N - 1) * p); const hot = clamp(1 - (go - .16) / .5); put(B, i, P[0], P[1], 1, mix(1.12, 1.7, clamp(1 - go / .22)), mix(.5, 1, ease(hot)), i ? 1 : 0); } }
      S.tk = clamp(age / 220); if (!out && go > 0) { S.pop = 1 + .2 * Math.exp(-go * 9) * Math.sin(Math.min(go * 15, TAU)); S.flash = go / .36; S.fill *= clamp(go / .2); } else S.fill = 0;
    } else { /* every bead travels to its new place, the last ones a moment later: round the hexagon when both kinds live on it, straight otherwise */
      const round = K.turn && (S.snap ? S.sr : KIND[S.from].turn);
      for (let i = 0; i < N; i++) { const j = i * F, q = (age - (N - 1 - i) * 5) / 1000, e = q > 0 ? FLOW.at({ time: .36, bounce: .14 }, q) : 0, u = clamp(q / .3), x0 = A[j], y0 = A[j + 1], x1 = Bt[j], y1 = Bt[j + 1]; let x, y;
        if (round) { const r0 = Math.hypot(x0, y0), r1 = Math.hypot(x1, y1); let a0 = Math.atan2(y0, x0), a1 = Math.atan2(y1, x1); if (r0 < .05) a0 = a1; if (r1 < .05) a1 = a0; let d = (a1 - a0) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; const a = a0 + d * e, r = mix(r0, r1, e); x = Math.cos(a) * r; y = Math.sin(a) * r; } else { x = mix(x0, x1, e); y = mix(y0, y1, e); }
        const mid = 4 * u * (1 - u); put(B, i, x, y, clamp(mix(A[j + 2], Bt[j + 2], u) + .16 * mid), Math.max(.3, mix(A[j + 3], Bt[j + 3], clamp(e, 0, 1.2))), clamp(mix(A[j + 4], Bt[j + 4], u) + .35 * mid), u < .34 ? A[j + 5] * (1 - 3 * u) ** 2 : Bt[j + 5] * clamp(2 * u - 1) ** 2); }
      S.tk = clamp(age / 300); }
    S.a1 = S.tr = mix(S.tr0, K.track, ease(S.tk));
  }
  const tone = (S, i) => { const b = PAL[KIND[S.kind].tint || "teal"][i], k = S.tk, a = k < 1 && S.t0 ? PAL[S.t0][i] : b; return `rgb(${mix(a[0], b[0], k) | 0},${mix(a[1], b[1], k) | 0},${mix(a[2], b[2], k) | 0})`; };
  const hexPath = (c, r) => { c.beginPath(); for (const h of HX) c.lineTo(h[0] * r, h[1] * r); c.closePath(); };
  const done = {}, tones = S => { const all = () => Array.from({ length: 9 }, (_, i) => tone(S, i)), t = KIND[S.kind].tint || "teal"; return S.tk < 1 && S.t0 && S.t0 !== t ? all() : done[t] || (done[t] = all()); }; /* the colours are only mixed while one turns into another */
  function paint(cv, S, size, k){
    const c = cv.getContext("2d"), B = S.B, R = size * .43, lw = clamp(1 + size * .036, 1.45, 2.5), col = tones(S);
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, cv.width, cv.height); c.setTransform(k * S.pop, 0, 0, k * S.pop, cv.width / 2, cv.height / 2); c.lineJoin = "round";
    if (S.fill > .005) { hexPath(c, R); c.globalAlpha = S.fill; c.fillStyle = col[4]; c.fill(); }
    if (S.a1 > .01) { hexPath(c, R); c.globalAlpha = S.a1; c.strokeStyle = col[KIND[S.kind].tint ? 4 : 1]; c.lineWidth = lw * .82; c.stroke(); }
    if (S.flash >= 0 && S.flash < 1) { hexPath(c, R * (1 + .42 * (1 - (1 - S.flash) ** 3))); c.globalAlpha = (1 - S.flash) ** 1.6 * .62; c.strokeStyle = col[6]; c.lineWidth = lw * mix(.85, .35, S.flash); c.stroke(); }
    const dot = (x, y, r, a, h) => { c.globalAlpha = clamp(a); c.fillStyle = col[Math.round(clamp(h) * 8)]; c.beginPath(); if (r > 2.2) for (const q of HX) c.lineTo(x + q[0] * r * 1.08, y + q[1] * r * 1.08); else c.arc(x, y, r, 0, TAU); c.fill(); };
    for (let i = 0; i < N; i++) { const j = i * F, x = B[j] * R, y = B[j + 1] * R, a = B[j + 2], r = B[j + 3] * lw / 2, h = B[j + 4], l = B[j + 5] * (i ? clamp((.55 - Math.hypot(B[j] - B[j - F], B[j + 1] - B[j - F + 1])) / .25) : 0); /* beads that are far apart let go of each other */ if (a < .01) continue;
      if (h > .55 && a > .3) { const g = (h - .55) / .45 * a * (i ? clamp(Math.hypot(x - B[j - F] * R, y - B[j - F + 1] * R) / r, .1, 1) : 1); /* beads that sit on top of each other share one glow */ c.fillStyle = col[4]; c.globalAlpha = .05 * g; c.beginPath(); c.arc(x, y, r * 3.6, 0, TAU); c.fill(); c.globalAlpha = .08 * g; c.beginPath(); c.arc(x, y, r * 2.2, 0, TAU); c.fill(); }
      /* a brush: many small prints, each as faint as it must be for the line to come out as bright as it should */
      if (l > .01 && i) { const q = j - F, x0 = B[q] * R, y0 = B[q + 1] * R, a0 = B[q + 2], r0 = B[q + 3] * lw / 2, h0 = B[q + 4], d = Math.hypot(x - x0, y - y0), n = Math.max(1, Math.ceil(d / Math.max(.4, r * .55)));
        for (let m = 1; m <= n; m++) { const z = m / n, al = mix(a0, a, z) * l, rr = mix(r0, r, z); c.globalAlpha = 1 - (1 - clamp(al, 0, .995)) ** Math.min(1, d / n / (rr * 1.5) + .08); c.fillStyle = col[Math.round(clamp(mix(h0, h, z)) * 8)]; c.beginPath(); c.arc(mix(x0, x, z), mix(y0, y, z), rr, 0, TAU); c.fill(); } }
      if (l < .99 || i === N - 1) dot(x, y, r, a * (l < .99 ? 1 - l * .6 : 1), h); }
    c.globalAlpha = 1;
  }

  class Mark extends HTMLElement {
    static get observedAttributes(){ return ["kind", "v", "size"]; }
    connectedCallback(){ const k = this.getAttribute("key"), kind = this.kind(), v = +this.getAttribute("v") || 0, old = this.S || k && kept.get(k), now = clock();
      if (!this.cv) { this.cv = document.createElement("canvas"); this.cv.style.cssText = "position:absolute;left:-25%;top:-25%;width:150%;height:150%;pointer-events:none"; this.attachShadow({ mode: "open" }).append(this.cv); }
      this.S = old && (old.on ? !old.on.isConnected : now - old.off < 500) ? old : fresh(kind, v); /* the one it replaces may not have heard yet that it is gone */ this.S.on = this; if (k) kept.set(k, this.S); if (this.S.kind !== kind) this.turn(kind); this.S.v = v; this.fit(); this.start(); }
    disconnectedCallback(){ if (this.stop) this.stop(); this.stop = null; clearTimeout(this.tm); const S = this.S; if (S && S.on === this) { S.on = null; S.off = FLOW.now(); } }
    attributeChangedCallback(n, a, b){ if (!this.S || a === b || !this.isConnected) return; if (n === "kind") this.turn(this.kind()); else if (n === "v") this.S.v = +b || 0; else this.fit(); this.start(); }
    kind(){ const k = this.getAttribute("kind"); return Object.hasOwn(KIND, k) ? k : "trace"; }
    fit(){ this.sz = +this.getAttribute("size") || 18; const z = parseFloat(getComputedStyle(document.body).zoom) || 1; this.k = Math.max(1, devicePixelRatio || 1) * z; const w = Math.round(this.sz * 1.5 * this.k); if (this.cv.width !== w) this.cv.width = this.cv.height = w; }
    /* becomes another kind, from wherever its light is at this moment */
    turn(kind){ const S = this.S, now = clock(); if (S.kind === kind) return; S.t0 = KIND[S.kind].tint || "teal"; if (S.busy) { S.snap = S.B.slice(); S.sr = KIND[S.kind].turn; S.from = null; } else { S.from = S.kind; S.snap = null; } S.tr0 = S.tr; S.kind = kind; S.m0 = now; S.busy = !still();
      if (!S.busy) { S.from = S.snap = null; if (FLOW.lv() === 1) FLOW.go(this.cv, [{ opacity: .25 }, { opacity: 1 }], "soft"); } }
    look(){ pose(this.S, clock()); paint(this.cv, this.S, this.sz, this.k); }
    /* runs while there is something to say. A change always ends on its new picture, even if you look away halfway */
    start(){ const S = this.S; if (still()) S.from = S.snap = null; this.look(); const K = KIND[S.kind];
      clearTimeout(this.tm); if (S.busy || S.x !== S.v) { const end = () => { if (!this.isConnected) return; if (FLOW.held) { this.tm = setTimeout(end, 500); return; } S.from = S.snap = null; S.x = S.v; this.start(); }; this.tm = setTimeout(end, END + 120); }
      const go = K.run || S.busy || S.x !== S.v, fps = K.run && !S.busy ? K.run : 60; if (this.stop && go && this.fps === fps) return; if (this.stop) this.stop(); this.stop = null; if (!go) return; this.fps = fps;
      this.stop = FLOW.loop(this, (t, dt) => { if (!this.isConnected) return; if (dt) { runs++; this.live = performance.now(); } const was = S.busy; this.look(); if (was && !S.busy) setTimeout(() => this.isConnected && this.start()); }, fps, true); }
  }
  if (!customElements.get("rift-wait")) customElements.define("rift-wait", Mark);

  const mark = (kind = "trace", size = 18, o = {}) => `<rift-wait class="wt${o.cls ? " " + o.cls : ""}" kind="${kind}" size="${size}" style="--wt:${size}px"${o.v != null ? ` v="${o.v}"` : ""}${o.key ? ` key="${o.key}"` : ""} aria-hidden="true"></rift-wait>`;
  const to = (el, kind, v) => { const e = el && (el.matches("rift-wait") ? el : el.querySelector("rift-wait")); if (!e) return; if (v != null) e.setAttribute("v", v); if (kind) e.setAttribute("kind", kind); };

  /* ----- what the Auto-record card shows: where League is, at a glance. steps: you and the five enemies ----- */
  const START = ["GameStart", "InProgress", "Reconnect"];
  function liveKind(L){ const st = L.on ? L.state : "off", ph = L.phase; return st === "off" || st === "other" || st === "spectating" ? "rest" : st === "error" ? "error" : st === "who" || st === "game" && L.miss ? "ask" : st === "game" && L.over && !L.before ? "kept" : st === "game" && !L.over ? (L.at && Date.now() - L.at > 15500 ? "orbit" : "live") : START.includes(ph) || st === "loading" || ph === "ChampSelect" ? "steps" : ph === "Matchmaking" ? "ring" : ph === "ReadyCheck" ? "pendulum" : "orbit"; }
  const live = (L, g, size = 26) => mark(liveKind(L), size, { v: (g.me ? 1 : 0) + Math.min(5, g.foes.length), key: "live" });
  /* the notice at the bottom of the window: a trace while an update downloads, and the same light becomes its tick when it is ready */
  const bar = (t, act) => /^Downloading |is downloading /.test(t) ? mark("trace", 20, { key: "bar" }) : act === "restart" ? mark("tick", 20, { key: "bar" }) : "";
  /* the scanner: the six edges fill as the picture is read, then turn into the tick once teams are found */
  const scan = s => s.busy ? mark("steps", 22, { v: ((s.p || 0) * 6).toFixed(2), key: "scan" }) : s.aiBusy && !s.res ? mark("trace", 22, { key: "scan" }) : s.res && !s.err ? mark("tick", 22, { key: "scan" }) : "";

  /* ----- timers: a pendulum while one runs, and it snaps into its tick when it is up ----- */
  { const t0 = tick; tick = function () { t0.apply(this, arguments); document.querySelectorAll(".tbtn > .wt").forEach(e => { const c = e.parentNode.classList; to(e, c.contains("up") ? "tick" : c.contains("run") ? "pendulum" : "none"); }); }; }

  /* ----- a champion's picture that is slow to come: a very quiet trace where it will be, then the picture itself. Only for pictures you can see ----- */
  if ("IntersectionObserver" in window) { const slow = i => { if (i.complete || !i.isConnected || i.parentNode.querySelector(":scope > .wt-art")) return; i.insertAdjacentHTML("beforebegin", mark("trace", 24, { cls: "wt-art" })); const w = i.previousSibling, end = () => { if (w.isConnected) { to(w, "none"); setTimeout(() => w.remove(), 260); } if (i.naturalWidth) FLOW.go(i, [{ opacity: 0 }, { opacity: 1 }], "soft"); }; i.addEventListener("load", end, { once: true }); i.addEventListener("error", end, { once: true }); };
    const eye = new IntersectionObserver(l => { for (const x of l) if (x.isIntersecting) { eye.unobserve(x.target); if (!x.target.complete) setTimeout(slow, 180, x.target); } }), draw = renderGames;
    renderGames = function () { draw.apply(this, arguments); document.querySelectorAll("#gamessec img.rk-img").forEach(i => { if (!i.complete && !i._wt) { i._wt = true; eye.observe(i); } }); }; }
  return { mark, to, live, liveKind, bar, scan, KINDS: Object.keys(KIND), /* how many marks are moving right now, for tests */ get running(){ return [...document.querySelectorAll("rift-wait")].filter(e => e.live && performance.now() - e.live < 150).length; } };
})();
