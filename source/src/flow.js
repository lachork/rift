/* ===== Flow: one set of physics for every small movement =====
   Everything that moves in Rift moves like a real thing on a spring: it leaves at once, gives a little, and can be caught and turned round halfway. Two ways to use it:
   1. FLOW.go(el, frames, "snap") plays a movement on a spring curve. CSS can use the same curves: transition: transform var(--snap-t) var(--snap).
   2. FLOW.on(el) is a live spring for things that follow your hand. Give it a new target whenever you like: it keeps the speed it had.
   Four springs, named for what they are for: snap (a control answering you), glide (something travelling or changing shape), pop (a small mark landing, with bounce), soft (a large surface).
   Waiting and living pictures go through FLOW.loop, so they only run while you can see them and Rift is the window in front: a match in League never pays for them. */
const FLOW = (() => {
  const R = document.documentElement, lv = () => FX.lv(), LINEAR = !!(window.CSS && CSS.supports && CSS.supports("transition-timing-function", "linear(0, 0.5 40%, 1)"));
  /* time: seconds for one swing, bounce: 0 none .. 1 endless (the same two numbers Apple's springs use) */
  const SPR = { snap: { time: .26, bounce: .14 }, glide: { time: .38, bounce: .12 }, pop: { time: .36, bounce: .42 }, soft: { time: .5, bounce: 0 } };
  /* where a spring from 0 to 1 is at t seconds, starting with speed v */
  function at(p, t, v = 0){ const w = 2 * Math.PI / p.time, z = Math.max(.05, 1 - p.bounce); if (z < 1) { const d = w * Math.sqrt(1 - z * z), e = Math.exp(-z * w * t); return 1 - e * (Math.cos(d * t) + (z * w - v) / d * Math.sin(d * t)); } return 1 - Math.exp(-w * t) * (1 + (w - v) * t); }
  /* the same spring as an easing the browser can run by itself, away from the page's own work */
  const made = {};
  function curve(k){ if (made[k]) return made[k]; const p = SPR[k] || SPR.glide; let end = p.time; for (let t = .05; t < 3; t += .01) if (Math.abs(at(p, t) - 1) > .004) end = t + .01; const n = Math.max(18, Math.min(48, Math.round(end * 60))), l = []; for (let i = 0; i <= n; i++) l.push(+(i === n ? 1 : at(p, i / n * end)).toFixed(4)); return made[k] = { easing: LINEAR ? `linear(${l.join(",")})` : p.bounce > .2 ? "cubic-bezier(.3,1.5,.5,1)" : "cubic-bezier(.16,1,.3,1)", duration: Math.round(end * 1000) }; }
  for (const k of Object.keys(SPR)) { const c = curve(k); R.style.setProperty(`--${k}`, c.easing); R.style.setProperty(`--${k}-t`, c.duration + "ms"); }
  /* one movement on a spring. frames: from and to (or more, with offsets). Light motion plays it short and flat, Off not at all. Returns the animation, or null */
  function go(el, frames, k = "glide", o = {}){ const L = lv(); if (!el || !L) return null; const c = curve(k); return FX.run(el, frames, L === 2 ? { duration: c.duration, easing: c.easing, ...o } : { easing: "ease-out", ...o, duration: Math.min(140, o.duration || 140), delay: 0 }); }

  /* ----- the clock: everything drawn frame by frame shares it, so it can be stopped and stepped (for film strips and tests) ----- */
  let held = null; const now = () => held == null ? performance.now() : held, jobs = new Set(); let raf = 0;
  const wake = () => { if (!raf && held == null) raf = requestAnimationFrame(beat); };
  function beat(){ raf = 0; const t = now(); for (const j of [...jobs]) if (j(t) === false) jobs.delete(j); if (jobs.size) wake(); }
  const job = f => { jobs.add(f); wake(); return () => jobs.delete(f); };
  const hold = () => { held = performance.now(); if (raf) cancelAnimationFrame(raf); raf = 0; return held; }, step = ms => { for (let left = ms; left > 0; left -= 8) { held += Math.min(8, left); beat(); } }, free = () => { held = null; wake(); };

  /* ----- live springs: x, y (px), s (scale), sx, sy, r (deg), o (opacity), and any --name you like ----- */
  const live = new WeakMap(), REST = { s: 1, sx: 1, sy: 1, o: 1 }, rest = k => k in REST ? REST[k] : 0;
  function on(el, k = "glide"){
    let L = live.get(el); if (L) { if (k) L.k = k; return L; }
    const V = {}; let run = null, last = 0;
    const paint = () => { const g = n => n in V ? V[n].x : rest(n), tf = []; if ("x" in V || "y" in V) tf.push(`translate3d(${g("x").toFixed(2)}px,${g("y").toFixed(2)}px,0)`); if ("r" in V) tf.push(`rotate(${g("r").toFixed(2)}deg)`); if ("s" in V || "sx" in V || "sy" in V) tf.push(`scale(${(g("s") * g("sx")).toFixed(4)},${(g("s") * g("sy")).toFixed(4)})`); if (tf.length) el.style.transform = tf.join(" "); if ("o" in V) el.style.opacity = g("o").toFixed(3); for (const n in V) if (n.startsWith("--")) el.style.setProperty(n, V[n].x.toFixed(3)); };
    const tick = t => { if (!el.isConnected) { run = null; return false; } const p = SPR[L.k] || SPR.glide, w = 2 * Math.PI / p.time, z = 1 - p.bounce; let d = Math.min(.034, Math.max(.001, (t - last) / 1000)), busy = false; last = t;
      for (let n = Math.ceil(d / .004), h = d / n; n--;) for (const q in V) { const c = V[q]; c.v += (-w * w * (c.x - c.to) - 2 * z * w * c.v) * h; c.x += c.v * h; }
      for (const q in V) { const c = V[q], e = q === "x" || q === "y" || q === "r" ? .08 : .002; if (Math.abs(c.x - c.to) > e || Math.abs(c.v) > e * 20) busy = true; else { c.x = c.to; c.v = 0; } }
      paint(); if (busy) return; run = null; if (Object.keys(V).every(q => q.startsWith("--") || V[q].to === rest(q))) { el.style.transform = ""; el.style.opacity = ""; } if (L.done) { const f = L.done; L.done = null; f(); } return false; };
    L = { k, el, /* a new target; what isn't named keeps its own */ to(t, done){ if (done) L.done = done; const lvl = lv(); for (const q in t) { const c = V[q] = V[q] || { x: rest(q), v: 0, to: rest(q) }; c.to = t[q]; if (lvl < 2) { c.x = c.to; c.v = 0; } } if (lvl < 2) { paint(); if (L.done) { const f = L.done; L.done = null; f(); } return L; } if (!run) { last = now(); run = job(tick); } return L; },
      /* put it somewhere at once, with an optional speed (per second) to carry on with */ set(t, v = {}){ for (const q in t) V[q] = { x: t[q], v: v[q] || 0, to: V[q] ? V[q].to : rest(q) }; paint(); return L; }, push(v){ for (const q in v) { const c = V[q] = V[q] || { x: rest(q), v: 0, to: rest(q) }; if (lv() === 2) c.v += v[q]; } if (lv() === 2 && !run) { last = now(); run = job(tick); } return L; },
      get(q){ return q in V ? V[q].x : rest(q); }, get busy(){ return !!run; }, off(){ if (run) { run(); run = null; } live.delete(el); el.style.transform = ""; el.style.opacity = ""; } };
    live.set(el, L); return L;
  }

  /* ----- things that changed place: measure, change, then let each one travel from where it was ----- */
  function flip(list, change, k = "glide", o = {}){ const L = lv(), was = L ? new Map([...list].map(e => [o.key ? o.key(e) : e, FX.rect(e)])) : null; change(); if (!L) return; let i = 0; const z = parseFloat(getComputedStyle(document.body).zoom) || 1;
    for (const e of o.after ? o.after() : list) { const a = was.get(o.key ? o.key(e) : e), b = FX.rect(e); if (!b || !FX.seen(b)) continue; if (!a) { go(e, [{ transform: "scale(.86)", opacity: 0 }, { transform: "none", opacity: 1 }], k, { delay: (o.step || 0) * i++ }); continue; } if (Math.abs(a.left - b.left) < 1 && Math.abs(a.top - b.top) < 1 && Math.abs(a.width - b.width) < 1) continue; go(e, [{ transformOrigin: "0 0", transform: `translate(${(a.left - b.left) / z}px,${(a.top - b.top) / z}px) scale(${o.size === false ? 1 : a.width / b.width},${o.size === false ? 1 : a.height / b.height})` }, { transformOrigin: "0 0", transform: "none" }], k, { delay: (o.step || 0) * i++ }); } }

  /* ----- waiting marks and living pictures. draw(t, dt): seconds since it started and since the last frame. It runs only at full motion, while it's on screen and Rift is in front; otherwise it holds
     its last picture. fps: 60 for small marks, 30 is plenty for backgrounds. Returns stop()
     Living pictures are for Cinematic only (FX.alive). always: true is for a mark that says something is being waited for: a frozen one would say that Rift hangs ----- */
  const inView = "IntersectionObserver" in window ? new IntersectionObserver(l => { for (const e of l) if (e.target._flow) { e.target._flow.seen = e.isIntersecting; wakeAll(); } }) : null, loops = new Set();
  const may = S => held != null || lv() === 2 && (S.always || FX.alive) && !R.classList.contains("idle") && !document.hidden, wakeAll = () => { for (const l of loops) l.start(); };
  function loop(el, draw, fps = 60, always = false){ const S = { always, seen: !inView, run: null, t0: 0, last: 0 }; el._flow = S; if (inView) inView.observe(el);
    const f = t => { if (!el.isConnected) { stop(); return false; } if (!may(S) || !S.seen) { S.run = null; return false; } const d = t - S.last; if (d < 1000 / fps - 4 && S.last) return; S.last = t; S.t0 += Math.min(64, S.fresh ? 16 : d); S.fresh = false; if (draw(S.t0 / 1000, Math.min(64, d) / 1000) === false) { S.run = null; return false; } /* it has gone to sleep; wakeAll starts it again */ };
    S.start = () => { if (!S.run && may(S) && S.seen && el.isConnected) { S.fresh = true; S.run = job(f); } }; const stop = () => { if (S.run) S.run(); S.run = null; loops.delete(S); if (inView) inView.unobserve(el); if (el._flow === S) el._flow = null; }; loops.add(S); draw(0, 0); S.start(); return stop; }
  addEventListener("focus", () => setTimeout(wakeAll)); document.addEventListener("visibilitychange", () => setTimeout(wakeAll)); addEventListener("pointerdown", () => setTimeout(wakeAll), true); new MutationObserver(wakeAll).observe(R, { attributes: true, attributeFilter: ["data-fx", "data-soft", "class"] });

  /* ----- numbers that roll like a counter: only the figures that changed move. The element always holds the real text; the figure that leaves is drawn by CSS (flow.css), so nothing ever reads a half-way number ----- */
  function roll(el, text, o = {}){ if (!el) return; const b = String(text), a = o.from != null ? String(o.from) : el.textContent; if (a === b && o.from == null) return; if (lv() < 2 || FX.soft || !FX.seen(FX.rect(el)) || b.length > 24) { el.textContent = b; return; }
    const num = x => parseFloat(x.replace(/[^\d.-]/g, "")), up = o.up != null ? o.up : !(num(b) < num(a)), n = Math.max(a.length, b.length), A = a.padStart(n), B = b.padStart(n), box = document.createDocumentFragment(), c = curve(o.spring || "glide"); let i = 0;
    for (let q = 0; q < n; q++) { if (B[q] === A[q]) { if (B[q] !== " " || q >= n - b.length) box.append(B[q]); continue; } if (B[q] === " " && q < n - b.length) continue; const s = document.createElement("span"); s.className = "fl-d" + (up ? "" : " dn"); s.dataset.o = A[q].trim(); s.innerHTML = "<i></i>"; s.firstChild.textContent = B[q]; s.style.animationDelay = (o.step == null ? 24 : o.step) * (n - 1 - q) + "ms"; i++; box.append(s); }
    el.replaceChildren(box); const me = el._roll = {}; setTimeout(() => { if (el._roll === me && el.isConnected && el.textContent === b) el.textContent = b; }, c.duration + 24 * n + 60); }

  /* ----- a line of light that runs along a path and stays as a dim track (waiting), or draws itself once (done) ----- */
  const HEXP = "M12 2.500 20.200 7.250v9.500L12 21.500 3.800 16.750v-9.500z", TICKP = "m6.500 12.500 3.700 3.700L17.500 8.800";
  function draw(path, k = "glide", o = {}){ if (!path || !lv()) return null; let n = 0; try { n = path.getTotalLength(); } catch {} return n ? go(path, [{ strokeDasharray: n, strokeDashoffset: n, opacity: 0 }, { opacity: 1, offset: .1 }, { strokeDasharray: n, strokeDashoffset: 0, opacity: 1 }], k, o) : null; }

  /* ----- where your cursor is, for light that follows it. Only a mouse has one, and nothing runs while it stands still ----- */
  const ptr = { x: -1e4, y: -1e4, in: false }, subs = new Set(); let moved = false;
  const tell = () => { moved = false; for (const f of subs) f(ptr); return false; };
  addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; ptr.x = e.clientX; ptr.y = e.clientY; ptr.in = true; ptr.el = e.target; if (!moved && subs.size && lv() === 2) { moved = true; job(tell); } }, { passive: true }); document.addEventListener("pointerleave", () => { ptr.in = false; if (subs.size) job(tell); });
  const follow = f => { subs.add(f); return () => subs.delete(f); };

  return { lv, SPR, at, curve, go, on, flip, loop, roll, draw, follow, ptr, HEXP, TICKP, job, now, hold, step, free, get held(){ return held != null; } };
})();
