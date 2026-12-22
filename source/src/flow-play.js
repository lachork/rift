/* ===== Flow: play and pause (the combo replay's player) =====
   One mark for everything the player can do: two pieces of light that are a triangle (play), two cut bars (pause), a cross (close) or a small triangle inside a returning line (again).
   They change into each other point by point on springs, so a second press turns them round from wherever they are.
   The line under the picture and the keys in the combo row are worked out from the film's own time, like the picture is: play, half speed, a finger on the line or a tap on a step all move
   the same three things together, and nothing has to be kept in step by hand. combo.js calls PLAY.draw whenever the time changes. */
const PLAY = (() => {
  const lv = () => FX.lv(), cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, rect = FX.rect, esc1 = s => String(s).replace(/[&<>"]/g, "");
  const scale = e => { const r = e && e.getBoundingClientRect(); return r && e.offsetWidth ? r.width / e.offsetWidth || 1 : 1; }; /* big screens are zoomed: screen pixels per page pixel */

  /* ----- the mark ----- */
  /* left piece then right piece, four corners each, clockwise from the top left. As a triangle the two overlap by a hair, so no seam shows */
  const TRI = [8, 5.2, 13.8, 8.785, 13.8, 15.215, 8, 18.8, 13.2, 8.414, 19, 12, 19, 12, 13.2, 15.586];
  const POSE = { play: TRI, pause: [6.7, 6.5, 10.6, 4.76, 10.6, 17.5, 6.7, 19.24, 13.4, 6.5, 17.3, 4.76, 17.3, 17.5, 13.4, 19.24], close: [5.65, 6.95, 6.95, 5.65, 18.35, 17.05, 17.05, 18.35, 17.05, 5.65, 18.35, 6.95, 6.95, 18.35, 5.65, 17.05], again: TRI.map((v, i) => i % 2 ? 12 + (v - 12) * .5 : 12.3 + (v - 11.9) * .5) };
  const D = p => { const n = i => p[i].toFixed(2); return `M${n(0)} ${n(1)}L${n(2)} ${n(3)}L${n(4)} ${n(5)}L${n(6)} ${n(7)}ZM${n(8)} ${n(9)}L${n(10)} ${n(11)}L${n(12)} ${n(13)}L${n(14)} ${n(15)}Z`; };
  const mark = m => `<svg class="pm" data-m="${m}" viewBox="0 0 24 24" aria-hidden="true"><path class="pm-l" pathLength="100" d="M15.6 4.590 12 2.500 3.800 7.250v9.500L12 21.500l8.200-4.750V11"/><path class="pm-h" d="M17.500 13.300 20.200 10.600l2.700 2.700"/><path class="pm-s" d="${D(POSE[m])}"/></svg>`;
  const held = new WeakMap();
  function paintMark(S){ S.s.setAttribute("d", D(S.p)); const a = cl(S.a); S.l.style.strokeDashoffset = (100 - 100 * a).toFixed(2); S.l.style.opacity = a > .01 ? 1 : 0; S.h.style.opacity = cl((a - .82) / .18).toFixed(3); }
  /* turn a mark into another one. from: what it was, for a button that has just been drawn afresh. wait: when the "again" line may start to draw */
  function face(svg, m, o = {}){
    if (!svg) return; let S = held.get(svg); if (!S) { const was = o.from || svg.dataset.m; held.set(svg, S = { s: svg.querySelector(".pm-s"), l: svg.querySelector(".pm-l"), h: svg.querySelector(".pm-h"), p: [...POSE[was]], v: new Array(16).fill(0), a: was === "again" ? 1 : 0, av: 0, run: null, m: was }); if (o.from) paintMark(S); }
    if (S.m === m && svg.dataset.m === m) return; S.m = svg.dataset.m = m; const to = POSE[m], L = lv();
    if (L < 2) { S.p = [...to]; S.v.fill(0); S.a = m === "again" ? 1 : 0; S.av = 0; paintMark(S); if (L) FLOW.go(svg, [{ opacity: .25 }, { opacity: 1 }], "snap"); return; }
    S.wait = (o.wait || 0) / 1000; if (S.run) return; let last = FLOW.now();
    S.run = FLOW.job(t => { if (!svg.isConnected) { S.run = null; return false; } const d = Math.min(.034, Math.max(.001, (t - last) / 1000)), to = POSE[S.m], A = S.m === "again" ? 1 : 0; last = t; let busy = false; S.wait = Math.max(0, S.wait - d);
      for (let n = Math.ceil(d / .004), h = d / n; n--;) { for (let i = 0; i < 16; i++) { const w = 6.283 / (i < 8 ? .31 : .37), z = .8; S.v[i] += (-w * w * (S.p[i] - to[i]) - 2 * z * w * S.v[i]) * h; S.p[i] += S.v[i] * h; } /* the right piece follows the left one */
        if (!A || !S.wait) { const w = 6.283 / (A ? .42 : .13); S.av += (-w * w * (S.a - A) - 2 * w * S.av) * h; S.a += S.av * h; } }
      for (let i = 0; i < 16; i++) if (Math.abs(S.p[i] - to[i]) > .01 || Math.abs(S.v[i]) > .3) busy = true; if (Math.abs(S.a - A) > .002) busy = true;
      if (!busy) { S.p = [...to]; S.v.fill(0); S.a = A; S.av = 0; } paintMark(S); if (!busy) { S.run = null; return false; } });
  }
  /* a ring of light leaves the mark: a whole hexagon that opens into its six sides as it goes */
  function ring(r, size, col = "", host = null){ if (lv() < 2 || !r || !FX.seen(r)) return; /* in a button it goes along when the page scrolls; anywhere else it lives in the layer above the page */ let e; const kf = [{ transform: "scale(.62)", opacity: 0 }, { transform: "scale(.86)", opacity: 1, offset: .14 }, { transform: "scale(1.62)", opacity: .75, offset: .62 }, { transform: "scale(1.9)", opacity: 0 }], o = { duration: 460, easing: "cubic-bezier(.2,.7,.3,1)", fill: "both" }, svg = `<svg viewBox="0 0 24 24"><path pathLength="60" d="${FLOW.HEXP}"/></svg>`;
    if (host) { const q = rect(host), z = scale(host); e = document.createElement("i"); e.className = "pm-ring in"; e.setAttribute("aria-hidden", "true"); e.style.cssText = `left:${(r.x - q.left - host.clientLeft * z) / z - size / 2}px;top:${(r.y - q.top - host.clientTop * z) / z - size / 2}px;width:${size}px;height:${size}px${col ? `;color:${col}` : ""}`; e.innerHTML = svg; host.append(e); const f = () => e.remove(); FX.run(e, kf, o).finished.then(f, f); }
    else e = FX.spawn("pm-ring", `left:${r.x - size / 2}px;top:${r.y - size / 2}px;width:${size}px;height:${size}px`, kf, o, svg);
    FX.run(e.querySelector("path"), [{ strokeDasharray: "10 0", strokeDashoffset: 0 }, { strokeDasharray: "10 0", strokeDashoffset: 0, offset: .3 }, { strokeDasharray: "3.600 6.400", strokeDashoffset: -3.2 }], { duration: 460, fill: "both", easing: "ease-out" }); }
  /* it gives the moment you touch it, and springs back when you let go */
  { const Q = "[data-cvp],[data-skcv],.cv-b"; let down = null; const part = b => b.querySelector(".pm") || b, up = () => { if (!down) return; const e = down; down = null; if (e.isConnected) FLOW.on(e, "pop").to({ s: 1 }); };
    addEventListener("pointerdown", e => { const b = e.button === 0 && e.target.closest && e.target.closest(Q); if (!b || b.disabled) return; up(); down = part(b); if (lv() === 2) FLOW.on(down, "snap").to({ s: down === b ? .92 : .8 }); }, true); for (const n of ["pointerup", "pointercancel", "blur"]) addEventListener(n, up, true); }

  /* ----- the line: one piece for each key, in that ability's colour, with the key itself sitting exactly where it is pressed ----- */
  const HEXC = '<i class="hx"></i>';
  /* the film's time to a place on the line and back. Quick presses would sit on top of each other, so every piece gets a little room of its own first and shares the rest by time */
  const place = (a, b, v) => { let i = 0; while (i < a.length - 2 && v >= a[i + 1]) i++; const d = a[i + 1] - a[i]; return b[i] + (d ? cl((v - a[i]) / d) : 0) * (b[i + 1] - b[i]); };
  function lay(P){
    if (P.U && P.U.F === P.F && !P.sized) return P.U; P.sized = false; /* sizes are only read after something changed size, never on every frame */ const el = P.el, tl = el.querySelector(".cv-tl"), W = tl ? tl.clientWidth : 0, F = P.F; if (!W || !F) return null; if (P.U && P.U.F === F && P.U.W === W) { measure(P.U); return P.U; }
    const old = P.U, G = []; for (const a of F.acts) { const g = G[G.length - 1]; if (g && g.i === a.i && g.k === a.k) { g.ts.push(a.t); continue; } G.push({ i: a.i, k: a.k, t: a.t, ts: [a.t], cap: a.cap || "", first: !g || g.i !== a.i }); }
    const n = G.length, b = Math.max(15, Math.min(26, Math.floor((W - 22) / n) - 4)), air = cl((W / n - b) / 2.5, 3, 16), min = [b / 2 + 2 + air, ...G.map((_, i) => i === n - 1 ? b / 2 + 4 + air : b + air)], rest = Math.max(0, W - min.reduce((x, y) => x + y, 0)), T = [0, ...G.map(g => g.t), F.dur], X = [0]; for (let i = 0; i <= n; i++) X.push(X[i] + min[i] + rest * (T[i + 1] - T[i]) / F.dur);
    const col = k => { let c = k === "AA" ? [233, 210, 155] : k === "Flash" ? [255, 226, 122] : CFX.look(F, k).a; const m = Math.max(...c); if (m < 190) c = c.map(v => Math.round(v * 190 / m)); return c.join(" "); }, C = G.map(g => col(g.k)), ln = tl.querySelector(".cv-ln"), S = [];
    for (let i = 0; i <= n; i++) { const x0 = X[i] + (i ? b / 2 + 2 : 0), x1 = X[i + 1] - (i < n ? b / 2 + 2 : 0); S.push([x0, Math.max(1, x1 - x0)]); }
    ln.style.setProperty("--b", b + "px"); ln.innerHTML = `<div class="sg0">${S.map(([x, w], i) => `<u style="left:${x.toFixed(1)}px;width:${w.toFixed(1)}px${i ? `;--c:${C[i - 1]}` : ""}"><i></i></u>`).join("")}</div><s></s>${G.map((g, i) => `<b style="left:${X[i + 1].toFixed(1)}px;--c:${C[i]}">${HEXC}<em>${esc1(g.cap || "•")}</em></b>`).join("")}`;
    const U = P.U = { F, W, T, X, S, G, C, b, fill: [...ln.querySelectorAll("u i")], bad: [...ln.querySelectorAll("b")], ph: ln.querySelector("s"), sg: ln.querySelector(".sg0"), off: old && old.F !== F ? 0 : old ? old.off : 0, last: old ? old.last : null, fv: [], bv: [] };
    keys(P, U); return U;
  }

  /* ----- the real keys in the combo row, and the light that runs from one to the next ----- */
  function keys(P, U){
    const row = P.el.parentElement && P.el.parentElement.querySelector(".combo"), st = row ? [...row.querySelectorAll(".cstep")] : []; U.row = row; U.keys = []; U.hops = []; if (!st.length) return; const by = new Map(); let prev = null, run = {};
    for (const g of U.G) { const s = st[g.i]; if (!s) continue; const l = [...s.querySelectorAll(".cico,.keycap")]; if (g.first) run = { n: 0 }; const real = /^([QWERqwer]\d?|AA|Flash)$/.test(g.k), e = l.length ? l[Math.min(l.length - 1, real ? run.n++ : run.n)] : s.querySelector(".ctxt"); if (!e) continue; e.style.setProperty("--c", U.C[U.G.indexOf(g)]);
      if (!by.has(e)) { by.set(e, { e, t: [], v: "" }); } by.get(e).t.push(...g.ts); if (prev && prev.e !== e) U.hops.push({ a: prev.e, b: e, t1: g.t, t0: Math.max(prev.t + 90, g.t - 330) }); prev = { e, t: g.ts[g.ts.length - 1] }; }
    U.keys = [...by.values()]; const c = row.querySelector(".cb-lt"); if (c) c.remove(); if (!U.hops.length) return; const i = document.createElement("i"); i.className = "cb-lt"; i.setAttribute("aria-hidden", "true"); row.append(i); U.lt = i; measure(U);
  }
  function measure(U){ if (!U.row || !U.row.isConnected) return; const z = scale(U.row), o = U.row.getBoundingClientRect(), ar = [...U.row.querySelectorAll(".carrow")].map(e => ({ e, r: e.getBoundingClientRect() })); 
    for (const h of U.hops) { const a = h.a.getBoundingClientRect(), b = h.b.getBoundingClientRect(), q = ar.find(x => x.r.left >= a.right - 4 && Math.abs(x.r.top - a.top) < a.height); h.y0 = (a.top + a.height / 2 - o.top) / z; h.y1 = (b.top + b.height / 2 - o.top) / z; h.x0 = (a.right - o.left) / z + 1; h.x1 = (b.left - o.left) / z - 1; h.same = Math.abs(h.y1 - h.y0) < 12 && h.x1 > h.x0; h.ar = q ? q.e : null; } }

  /* how far down a key is, dt ms after its press: it goes down just before the cast, stays while it's held, and springs back a little too far */
  const press = dt => dt < -70 || dt > 700 ? 0 : dt < 0 ? 1 - (dt / 70) ** 2 : dt < 90 ? 1 : 1 - FLOW.at(FLOW.SPR.pop, (dt - 90) / 1000), glow = dt => dt < -10 || dt > 300 ? 0 : dt < 0 ? .9 + dt * .09 : .9 * (1 - dt / 300) ** 2;
  const bump = dt => dt < -60 || dt > 620 ? 1 : dt < 0 ? 1 - .1 * ((dt + 60) / 60) ** 2 : 1 + Math.exp(-dt / 105) * (-.1 * Math.cos(dt / 52) + .4 * Math.sin(dt / 52));

  function draw(P){
    const U = lay(P); if (!U) return; const L = lv(), t = P.t;
    /* the film may jump (again, a tap on a step). The line doesn't: it runs back or ahead to where the film is now */
    if (L === 2 && U.last != null && !P.drag && Math.abs(t - U.last) > 160) { U.off = cl(U.last + U.off, 0, U.F.dur) - t; if (!U.job) { let q = FLOW.now(); U.job = FLOW.job(n => { const d = Math.min(64, n - q); q = n; U.off *= Math.exp(-d / 62); if (Math.abs(U.off) < 6 || !P.el.isConnected) { U.off = 0; U.job = null; } if (P.U === U) line(P, U); return U.job ? undefined : false; }); } } if (L < 2) U.off = 0; U.last = t;
    line(P, U); if (U.row && !U.row.isConnected) keys(P, U); if (U.row) row(P, U, L, t);
  }
  function line(P, U){
    const L = lv(), v = cl(P.t + U.off, 0, U.F.dur), x = place(U.T, U.X, v), end = v >= U.F.dur - 1; U.x = x;
    U.S.forEach(([a, w], i) => { const k = +cl((x - a) / w).toFixed(4); if (U.fv[i] !== k) { U.fv[i] = k; U.fill[i].style.transform = `scaleX(${k})`; } });
    U.G.forEach((g, i) => { const dt = v - g.t, on = dt >= 0 && v > 0, near = L === 2 ? g.ts.reduce((a, q) => v >= q - 60 ? v - q : a, dt) : 1e4, s = bump(near).toFixed(3), k = `${on}|${s}|${glow(near).toFixed(2)}`; if (U.bv[i] === k) return; U.bv[i] = k; const e = U.bad[i]; e.classList.toggle("on", on); e.style.transform = s === "1.000" ? "" : `scale(${s})`; e.firstChild.style.opacity = glow(near).toFixed(2); });
    U.ph.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`; const o = v <= 0 && !P.on && !P.drag || end && !P.drag ? 0 : 1; if (U.po !== o) { U.po = o; U.ph.style.opacity = o; }
    if (U.bub) U.bub.set(x);
  }
  function row(P, U, L, t){
    const lit = L === 2 && t > 0 && t < U.F.dur;     for (const q of U.keys) { const n = lit ? q.t.reduce((a, c) => t >= c - 70 ? t - c : a, 1e4) : 1e4, v = `${press(n).toFixed(3)}|${glow(n).toFixed(2)}`; if (q.v === v) continue; q.v = v; const [p, g] = v.split("|"); if (+p || +g) { q.e.style.setProperty("--p", p); q.e.style.setProperty("--g", g); } else { q.e.style.removeProperty("--p"); q.e.style.removeProperty("--g"); } }
    const h = lit ? U.hops.find(q => t >= q.t0 && t < q.t1) : null, e = U.lt; if (!e) return; if (U.ar && (!h || U.ar !== h.ar)) { U.ar.classList.remove("lt"); U.ar = null; } if (!h || h.y0 == null) { if (U.lo) { U.lo = 0; e.style.opacity = 0; } return; }
    const k = (t - h.t0) / Math.max(1, h.t1 - h.t0), s = k * k * (3 - 2 * k), w = 20; let x, y = h.y0, o = 1, sx; if (h.same) { x = h.x0 + (h.x1 - h.x0) * s; o = Math.min(1, k * 6, (1 - k) * 9 + .2); } else if (k < .5) { x = h.x0 + 20 * k * 2; o = Math.min(1, k * 8, (1 - k * 2) * 2); } else { x = h.x1 - 16 * (1 - k) * 2; y = h.y1; o = Math.min(1, (k - .5) * 5); }
    sx = .3 + .9 * Math.sin(Math.PI * cl(h.same ? k : k * 2 % 1)); e.style.transform = `translate3d(${(x - w).toFixed(1)}px,${(y - 1).toFixed(1)}px,0) scaleX(${sx.toFixed(3)})`; e.style.opacity = o.toFixed(2); U.lo = 1; if (h.ar && k > .3 && !U.ar) { U.ar = h.ar; h.ar.classList.add("lt"); }
  }

  /* ----- your finger on the line. The film follows it live; let go and it carries on if it was playing ----- */
  function attach(P, A){
    const el = P.el, tl = el.querySelector(".cv-tl"), tm = el.querySelector(".cv-tm"), rng = A.rng, tag = tm.firstChild; let to = 0, job = null, was = false, vx = 0, px = 0;
    const at = e => { const r = tl.getBoundingClientRect(), U = lay(P); return U ? cl(place(U.X, U.T, (e.clientX - r.left) / r.width * U.W), 0, U.F.dur) : 0; }, say = t => { const s = (t / 1000).toFixed(1) + " s"; if (tag.textContent !== s) tag.textContent = s; };
    const show = () => { P.paint(); A.sync(); }, bub = { set(x){ const U = P.U, m = 26, q = cl(x, m, U.W - m); tm.style.transform = `translate3d(${q.toFixed(1)}px,0,0)`; } };
    const follow = () => { if (lv() < 2) { P.t = to; show(); say(P.t); return; } if (job) return; let last = FLOW.now(); job = FLOW.job(n => { if (!P.drag || !el.isConnected) { job = null; return false; } const d = Math.min(64, n - last); last = n; const g = to - P.t; if (Math.abs(g) > .5) { P.t = Math.abs(g) < 5 ? to : P.t + g * (1 - Math.exp(-d / 26)); show(); say(P.t); } const x = P.U ? P.U.x : 0, sp = (x - px) / Math.max(1, d); px = x; vx += (sp - vx) * Math.min(1, d / 50); FLOW.on(tag, "snap").to({ r: cl(-vx * 14, -13, 13), s: 1, o: 1 }); if (Math.abs(to - P.t) < .5 && Math.abs(vx) < .01) { FLOW.on(tag).to({ r: 0 }); job = null; return false; } }); };
    const grab = on => { tl.classList.toggle("held", on); if (P.U) FLOW.on(P.U.sg, on ? "snap" : "pop").to({ sy: on ? 2 : 1 }); if (on) { FLOW.on(tag, "pop"); if (!FLOW.on(tag, "pop").busy) FLOW.on(tag, "pop").set({ s: .3, o: 0, r: 0 }); FLOW.on(tag, "pop").to({ s: 1, o: 1 }); } else FLOW.on(tag, "snap").to({ s: .3, o: 0, r: 0 }); };
    tl.addEventListener("pointerdown", e => { e.stopPropagation(); /* not the swipe between tabs */ if (e.button !== 0 || P.drag || P.rec || !P.F) return; e.preventDefault(); rng.focus({ preventScroll: true }); try { tl.setPointerCapture(e.pointerId); } catch {} was = P.on || P.t >= P.F.dur - 5; P.drag = { id: e.pointerId }; P.hold(); const U = lay(P); if (U) { U.bub = bub; px = U.x || 0; } vx = 0; to = at(e); say(to); grab(true); follow(); if (U) bub.set(U.x); });
    tl.addEventListener("pointermove", e => { if (!P.drag || e.pointerId !== P.drag.id) return; to = at(e); follow(); });
    const drop = e => { if (!P.drag || e.pointerId !== P.drag.id) return; P.drag = null; if (P.U) { P.U.bub = null; } P.t = to; if (P.U) P.U.last = to; grab(false); show(); if (was && to < P.F.dur - 5) P.play(to); else P.stop(); }; for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) tl.addEventListener(n, drop);
    /* keys: space plays and pauses, the arrows go from one ability to the next */
    el.addEventListener("keydown", e => { if (e.ctrlKey || e.metaKey || e.altKey || e.target !== rng) return; if (e.key === " ") { e.preventDefault(); e.stopPropagation(); if (!e.repeat) A.flip(true); return; } const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); const M = P.F.marks, i = M.filter(m => P.t >= m.t0 - 61).length - 1 + d; if (i < 0 || i >= M.length) { P.hold(); P.t = i < 0 ? 0 : P.F.dur; P.stop(); show(); return; } if (P.on) P.play(Math.max(0, M[i].t0 - 60)); else { P.t = A.still(M[i]); show(); P.stop(); } });
    (P.lo = new ResizeObserver(() => { P.sized = true; if (el.isConnected && P.F && !el.querySelector(".cv-bar").hidden) draw(P); })).observe(tl); const rw = el.parentElement && el.parentElement.querySelector(".combo"); if (rw) P.lo.observe(rw);
  }

  /* ----- the end: the light turns round at the end of the line and runs home to the button, waking each key as it passes, and the button becomes "again" when it arrives ----- */
  const HOME = 340;
  function finish(P){ const U = P.U; if (!U || lv() < 2 || !P.el.isConnected || P.rec) return; const ln = P.el.querySelector(".cv-ln"), e = document.createElement("i"); e.className = "cv-hm"; ln.append(e); const b = P.el.querySelector(".cv-bar [data-cvp]");
    FX.run(e, [{ transform: `translateX(${U.W}px) scaleX(.2)`, opacity: 1 }, { transform: `translateX(${U.W * .5}px) scaleX(1.3)`, opacity: 1, offset: .5 }, { transform: "translateX(-14px) scaleX(.3)", opacity: 1 }], { duration: HOME, easing: "cubic-bezier(.45,0,.55,1)", fill: "both" }).finished.catch(() => {}).then(() => { e.remove(); if (b.isConnected && !P.on && P.t >= P.F.dur - 5) ring(rect(b.querySelector(".pm")), 40, "#E9D29B", b); });
    U.bad.forEach((q, i) => { const x = 1 - U.X[i + 1] / U.W, k = Math.acos(1 - 2 * x) / Math.PI; FX.run(q, [{ transform: "none" }, { transform: "translateY(-3px) scale(1.16)", offset: .35 }, { transform: "none" }], { duration: 300, delay: k * HOME - 40, easing: "ease-out" }); FX.run(q.firstChild, [{ opacity: 0 }, { opacity: .8, offset: .3 }, { opacity: 0 }], { duration: 300, delay: k * HOME - 40 }); }); }

  /* ----- everything under a thing that has just grown or gone slides to its new place instead of jumping ----- */
  const below = e => { const l = []; for (let a = e; a && a.id !== "panel" && a !== document.body; a = a.parentElement) for (let s = a.nextElementSibling; s; s = s.nextElementSibling) { const r = rect(s); if (r) l.push([s, r.top]); } return l; };
  const slide = (l, o = {}) => { const z = scale(document.getElementById("panel")); for (const [e, y] of l) { if (!e.isConnected) continue; const r = rect(e); if (!r) continue; const d = y - r.top; if (Math.abs(d) < 2 || Math.min(y, r.top) > innerHeight) continue; FLOW.go(e, [{ transform: `translateY(${(d / z).toFixed(1)}px)` }, { transform: "none" }], "soft", o); } };
  /* the keys painted into the picture come down onto the line */
  function deal(P, delay = 0, near = false){ const U = lay(P); if (!U || lv() < 2) return; const cv = rect(P.el.querySelector("canvas")), ln = rect(P.el.querySelector(".cv-ln")), z = scale(P.el), F = P.F; if (!cv) return; const u = cv.width / F.V, px = z / u, n = F.L.length, ks = Math.min(38 * px, (F.V - 20 * px) / n - 6 * px), x0 = (F.V - n * ks - (n - 1) * 6 * px) / 2, y = (cv.top + cv.height - (10 * px + ks / 2) * u - ln.top - ln.height / 2) / z;
    FLOW.go(U.ph, [{ opacity: 0 }, { opacity: 1 }], "snap", { delay: delay + 200 }); U.bad.forEach((b, i) => { if (near) { FLOW.go(b, [{ transform: "translateY(-20px) scale(.5)", opacity: 0 }, { transform: "none", opacity: 1 }], "pop", { delay: delay + i * 32 }); return; } const x = (cv.left + (x0 + U.G[i].i * (ks + 6 * px) + ks / 2) * u - ln.left) / z - U.X[i + 1]; FLOW.go(b, [{ transform: `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(ks * u / z / U.b).toFixed(2)})`, opacity: U.G[i].first ? 1 : 0 }, { transform: "none", opacity: 1 }], "glide", { delay: delay + i * 26 }); });
    U.sg.querySelectorAll("u").forEach((s, i) => FLOW.go(s, [{ transform: "scaleX(0)" }, { transform: "none" }], "soft", { delay: delay + 70 + i * 26 })); }
  /* the first play: the big hexagon in the picture shrinks into its place in the bar and is a pause mark by the time it lands */
  function open(P, change){ const el = P.el, svg = el.querySelector(".cv-big .pm"), L = lv(), r0 = L ? rect(svg) : null, l = L ? below(el.querySelector(".cv-bar")) : []; change(); const b = el.querySelector(".cv-bar [data-cvp]"); if (!L || !r0) return; slide(l); FLOW.go(el.querySelector(".cv-st"), [{ opacity: 1 }, { opacity: 0 }], "snap", { pseudoElement: "::after" }); const r = rect(b); if (L < 2 || !r) return; ring(r0, r0.width * 1.05); const z = scale(b), k = r0.width / r.width;
    FLOW.go(b, [{ transform: `translate(${(r0.x - r.x) / z}px,${(r0.y - r.y) / z}px) scale(${k})` }, { transform: "none" }], "glide"); FLOW.go(b, [{ opacity: 1 }, { opacity: 1, offset: .35 }, { opacity: 0 }], "glide", { pseudoElement: "::after", easing: "linear" }); FLOW.go(b, [{ color: "#0A1428" }, { color: "#0A1428", offset: .3 }, { color: "#E9FFFC", offset: .7 }, { color: "#E9FFFC" }], "glide", { easing: "linear" });
    el.querySelectorAll(".cv-bar > .cv-b:not([data-cvp]),.cv-cap").forEach((e, i) => FLOW.go(e, [{ transform: "translateY(-8px)", opacity: 0 }, { transform: "none", opacity: 1 }], "glide", { delay: 170 + i * 30 })); deal(P, 30); }

  /* ----- "Watch it" grows into the replay where you pressed it, and Close folds it back into the button ----- */
  const pill = (r0, r1) => { const s = r0.width / r1.width, v = Math.max(0, (r1.height - r0.height / s) / 2), z = r1.z || 1; return { transform: `translate(${((r0.x - r1.x) / z).toFixed(1)}px,${((r0.y - r1.y) / z).toFixed(1)}px) scale(${s.toFixed(4)})`, clipPath: `inset(${(v / z).toFixed(1)}px 0px round ${(r0.height / 2 / s / z).toFixed(1)}px)` }; };
  let turn = 0; const btn = id => document.querySelector(`.skc [data-skcv="${CSS.escape(id)}"]`), find = id => document.querySelector(`.skc .cv[data-cv="${CSS.escape(id)}"]`);
  function grow(b, id, change){
    const me = ++turn, L = lv(), sec = b.closest(".skc"), r0 = rect(b), l = L && sec ? below(sec) : []; change(); COMBO.scan(); const nb = btn(id); if (nb) face(nb.querySelector(".pm"), "close", { from: "play" });
    let n = 0; const go = () => { const el = find(id), P = el && el.P; if (!el || me !== turn) return; if (!P) { if (++n < 60) setTimeout(go, 50); return; } const see = () => el.isConnected && el.scrollIntoView({ block: "nearest", behavior: FX.level ? "smooth" : "auto" });
      if (!FX.level || !lv()) { see(); return; } P.cue(); slide(l); see(); const st = el.querySelector(".cv-st"), r1 = rect(st); if (L < 2 || !r0 || !r1) { FLOW.go(el, [{ opacity: 0 }, { opacity: 1 }], "snap"); P.play(0); return; }
      const z = scale(st); if (nb) ring(rect(nb.querySelector(".pm")), 26, "", nb); r1.z = z; FLOW.go(st, [{ ...pill(r0, r1), zIndex: 3 }, { transform: "none", clipPath: "inset(0px 0px round 12px)", zIndex: 3 }], "soft"); el.querySelectorAll(".cv-bar > *,.cv-cap,.cv-vs").forEach((e, i) => e.matches(".cv-tl") || FLOW.go(e, [{ transform: "translateY(-14px)", opacity: 0 }, { transform: "none", opacity: 1 }], "glide", { delay: 150 + i * 30 })); deal(P, 190, true);
      const t0 = P.t; let k = 0, y0 = null, mine = true; for (const n of ["wheel", "touchmove", "keydown"]) addEventListener(n, () => { mine = false; }, { once: true, passive: true }); /* you scrolled: the page is yours */ const start = () => { if (me !== turn || !el.isConnected || P.drag) return; const y = rect(el).top, h = st.offsetHeight * z, up = (Math.min(innerHeight, y + h) - Math.max(0, y)) / h; /* it starts once the page has brought it into view */
        if (y === y0 && rect(el).top + rect(el).height > innerHeight + 2 && k < 20 && mine) see(); /* a redraw stops the page halfway: carry on */ const still = y === y0; y0 = y; if (!P.on && P.t === t0 && up > .5) P.play(t0); if (++k < 25 && !(still && P.on)) setTimeout(start, 80); }; see(); setTimeout(start, 380); }; go();
  }
  function fold(b, id, change){
    turn++; const L = lv(), el = find(id), st = el && el.querySelector(".cv-st"), r1 = L === 2 ? rect(st) : null, sec = b.closest(".skc"), l = L && sec ? below(sec) : []; let g = null; if (el && el.P && el.P.F) el.P.stop();
    if (r1 && FX.seen(r1)) { const c = el.querySelector("canvas"); g = FX.spawn("cv-gh", `left:${r1.left}px;top:${r1.top}px;width:${r1.width}px;height:${r1.height}px`); try { const q = document.createElement("canvas"); q.width = Math.min(640, c.width); q.height = Math.round(q.width * c.height / c.width); q.getContext("2d", { alpha: false }).drawImage(c, 0, 0, q.width, q.height); g.append(q); } catch {} }
    change(); const nb = btn(id), r0 = rect(nb); if (nb) face(nb.querySelector(".pm"), "play", { from: "close" }); slide(l, { duration: 340 }); if (!g) return; if (!r0) { g.remove(); return; } const p = pill(r0, r1);
    FX.run(g, [{ transform: "none", clipPath: "inset(0px 0px round 12px)", opacity: 1 }, { opacity: 1, offset: .62 }, { ...p, opacity: 0 }], { duration: 300, easing: "cubic-bezier(.4,0,.15,1)", fill: "both" }).finished.catch(() => {}).then(() => { g.remove(); if (nb && nb.isConnected && lv() === 2) FLOW.on(nb, "pop").push({ s: 1.6 }); });
  }
  /* a tap on the picture itself: the ring leaves from under your finger */
  const tap = (e, st) => ring({ ...rect(st), x: e.clientX, y: e.clientY }, 54 * scale(st));
  return { mark, face, ring, draw, attach, finish, open, grow, fold, tap, lay, HOME };
})();
