/* ===== Switches, ticks and locks (Flow) =====
   One idea for all of them: the light belongs to the control, not to the element. Each control has springs kept here under its name (its id or data attribute) that write
   CSS variables on whatever element carries that name right now. A redraw half way swaps the element and the light simply goes on; press again and it turns round with the
   speed it has. With nothing moving there are no variables at all: flow-switch.css draws both ends of every control by itself.
   .hsw   a switch: a six-sided knob in a six-sided slot. Its two ends run on different springs, so it stretches the way it travels. You can drag it.
   .hxb   a tick box: the hexagon tilts and swells, gold grows from the middle, the tick draws itself.
   .lok   a lock: the shackle swings over, drops, and the body takes the knock. */
const SWITCHES = (() => {
  const lv = FLOW.lv, all = q => document.querySelectorAll(q), cl = (v, a, b) => Math.min(b, Math.max(a, v)), HEX = "M12 2.500 20.200 7.250v9.500L12 21.500 3.800 16.750v-9.500z";
  const BOX = `<svg class="hxb" viewBox="0 0 24 24" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><g><path class="b" d="${HEX}"/><path class="f" d="${HEX}"/><path class="t" d="m7.800 12.300 3 3 5.600-6.200" pathLength="1"/></g></svg>`;
  const lok = (key, st) => `<svg class="lok" data-lok="${key}" data-s="${st}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path class="k" d="M7.800 11.500V6.600L12 3.800l4.200 2.800v4.900"/><g class="d"><path class="y" d="M4.800 11.500h14.400v5.800L12 21.500l-7.200-4.200z"/><path class="h" d="m11.200 17 1.600-3"/></g></svg>`;
  const SW = '<b class="hsw" aria-hidden="true"><u></u></b>', WAVES = '<u></u><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"><path d="m19.500 7-2.800 5 2.800 5"/><path d="m13.500 7-2.800 5 2.800 5"/><path d="m7.500 7-2.800 5 2.800 5"/></svg>';
  /* the two reading settings show what they do: the green and red marks take their other colours and one turns into a diamond, and the letter grows */
  const LOOK = { cb: '<svg class="lkg" viewBox="0 0 24 24" aria-hidden="true"><path class="g" d="M7.500 6.500 12 9.200v5.600L7.500 17.500 3 14.800V9.200z"/><g class="r"><path class="r1" d="M17 6.500 21.500 9.200v5.600L17 17.500l-4.500-2.700V9.200z"/><path class="r2" d="M17 5.800 22 12l-5 6.200L12 12z"/></g></svg>', big: '<svg class="lkg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="A" d="M5 20 12 4l7 16M7.900 14h8.200"/></svg>' };

  /* ----- springs kept by name. c: { x, v, to, time, bounce, wait: [when, target], kick: [when, speed] } ----- */
  const KEEP = new Map();
  function part(q, find = () => all(q)){ let P = KEEP.get(q); if (P) return P; const V = {}; let run = null, last = 0, had = [];
    const paint = () => { const l = [...find()]; for (const e of had) if (!l.includes(e)) for (const n in V) e.style.removeProperty("--" + n); for (const e of had = l) for (const n in V) e.style.setProperty("--" + n, V[n].x.toFixed(4)); return l.length; };
    const rest = () => { for (const e of had) { for (const n in V) e.style.removeProperty("--" + n); if (!e.getAttribute("style")) e.removeAttribute("style"); } had = []; for (const n in V) delete V[n]; };
    const tick = t => { const d = cl((t - last) / 1000, .001, .1) /* a slow frame is caught up with, so it never plays in slow motion */, n = Math.ceil(d / .004), h = d / n; last = t; let busy = !!P.held;
      for (const q in V) { const c = V[q]; if (c.wait && t >= c.wait[0]) { c.to = c.wait[1]; c.wait = null; } if (c.kick && t >= c.kick[0]) { c.v += c.kick[1]; c.kick = null; } const w = 2 * Math.PI / c.time, z = 1 - c.bounce; for (let i = n; i--;) { c.v += (-w * w * (c.x - c.to) - 2 * z * w * c.v) * h; c.x += c.v * h; } if (c.wait || c.kick || Math.abs(c.x - c.to) > c.e || Math.abs(c.v) > c.e * 24) busy = true; else { c.x = c.to; c.v = 0; } }
      if (lv() && paint() && busy) return; run = null; rest(); if (KEEP.size > 80) KEEP.clear(); return false; };
    const go = () => { if (!run) { last = FLOW.now(); run = FLOW.job(tick); } };
    /* from: where it rests when nothing is moving. Light motion: the same change, short and without the bounce */
    P = { V, on: null, held: null, get busy(){ return !!run; }, x: (n, from) => V[n] ? V[n].x : from, v: n => V[n] ? V[n].v : 0,
      to(n, x, from, time, bounce = 0, wait = 0){ const L = lv(); if (!L) return P; if (L === 1) { time = .15; bounce = 0; wait = 0; } const c = V[n] = V[n] || { x: from, v: 0, to: from }; c.time = time; c.bounce = bounce; c.e = n === "a" ? .1 : .004; c.kick = null; if (wait) c.wait = [FLOW.now() + wait, x]; else { c.to = x; c.wait = null; } go(); return P; },
      kick(n, v, time, bounce, wait = 0){ if (lv() < 2) return P; P.to(n, 0, 0, time, bounce); V[n].kick = [FLOW.now() + wait, v]; return P; }, set(n, x, from = 0){ if (lv() === 2 && V[n]) V[n].x = x; return P; }, paint };
    KEEP.set(q, P); return P; }
  addEventListener("visibilitychange", () => { if (document.hidden) for (const P of KEEP.values()) for (const n in P.V) { const c = P.V[n]; c.x = c.wait ? c.wait[1] : c.to; c.v = 0; c.wait = c.kick = null; } }, true);

  /* ----- the switch ----- */
  const HOST_Q = "#livecta,[data-look]", nameOf = b => b.id ? "#" + b.id : `[data-look="${b.dataset.look}"]`, isOn = b => b.getAttribute(b.hasAttribute("aria-checked") ? "aria-checked" : "aria-pressed") === "true", TRAVEL = 20.5, WIDE = 46;
  const known = b => { const P = part(nameOf(b)); if (P.on == null) P.on = isOn(b); return P; };
  /* the end in front leaves first and lands first; the one behind is pulled after it and arrives with a small bounce */
  function flick(P, on, r = on ? 1 : 0){ const f = 1 - r, [lead, tail] = on ? ["r", "l"] : ["l", "r"]; P.to(lead, r, f, .24, .1); P.to(tail, r, f, .37, .2, P.busy && P.V[tail] && Math.abs(P.V[tail].v) > 1 ? 0 : 28); }
  function settle(b){ const P = part(nameOf(b)), now = isOn(b); if (P.on === now) return; const first = P.on == null; P.on = now; if (first) return; flick(P, now); P.paint(); }
  /* pressed: the knob leans the way it will go */
  const lean = (P, on) => { P.to(on ? "l" : "r", on ? .8 : .2, on ? 1 : 0, .2, 0); P.to(on ? "r" : "l", on ? 1 : 0, on ? 1 : 0, .2, 0); }, home = P => { const r = P.on ? 1 : 0; P.to("l", r, r, .26, .15); P.to("r", r, r, .26, .15); };

  /* waves: while Rift is following a match, three lit marks run out from the knob, one after another; they go out faster, the far one first */
  let heard = null; function waves(b){ const now = b.dataset.state === "game" && isOn(b); if (heard === now) return; const first = heard == null; heard = now; if (first && !now) return; const P = known(b); for (let i = 0; i < 3; i++) P.to("w" + i, now ? 1 : 0, now ? 0 : 1, now ? .34 : .16, now ? .3 : 0, now ? 170 + i * 95 : (2 - i) * 45); P.paint(); }
  /* Auto-record can change by itself (the menu, the match ending), so its state is watched, not the press */
  new MutationObserver(l => { for (const m of l) if (m.target.id === "livecta") { const b = m.target, P = part("#livecta"); if (P.on == null && m.attributeName === "aria-checked" && m.oldValue) P.on = m.oldValue === "true"; settle(b); waves(b); } }).observe(document.getElementById("gamesec") || document.body, { subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ["aria-checked", "data-state"] });

  /* ----- by hand: press, or take the knob with you and let go ----- */
  let D = null, eat = null;
  addEventListener("pointerdown", e => { eat = null; const t = e.target.closest && e.target.closest("button"); if (!t || e.button || t.disabled) return;
    if (t.matches(HOST_Q)) { const s = t.querySelector(".hsw"), P = known(t); if (!s) return; const r = s.getBoundingClientRect(), pad = 16; lean(P, P.on); D = { id: e.pointerId, b: t, P, x0: e.clientX, k: r.width / WIDE * TRAVEL, p0: P.on ? 1 : 0, grab: e.clientX > r.left - pad && e.clientX < r.right + pad, moved: false, p: P.on ? 1 : 0, v: 0, t: e.timeStamp }; return; }
    const B = boxOf(t); if (B) { B.to("z", -.09, 0, .16, 0); D = { id: e.pointerId, box: B }; } }, true);
  addEventListener("pointermove", e => { if (!D || !D.grab || e.pointerId !== D.id) return; const dx = e.clientX - D.x0; if (!D.moved) { if (Math.abs(dx) < 4) return; D.moved = true; D.P.held = D; try { D.b.setPointerCapture(e.pointerId); } catch {} }
    const raw = D.p0 + dx / D.k, p = raw < 0 ? -.05 * (1 - 1 / (1 - raw)) : raw > 1 ? 1 + .05 * (1 - 1 / raw) : raw, dt = Math.max(1, e.timeStamp - D.t) / 1000; D.v = .6 * D.v + .4 * (p - D.p) / dt; D.t = e.timeStamp; const fwd = p >= D.p; D.p = p; D.P.to(fwd ? "r" : "l", p, D.p0, .07, 0); D.P.to(fwd ? "l" : "r", p, D.p0, .15, 0); });
  const letGo = e => { if (!D || e.pointerId !== D.id) return; const d = D; D = null; if (d.box) { d.box.to("z", 0, 0, .3, .3); return; } d.P.held = null; if (!d.moved || e.type === "pointercancel") { home(d.P); return; }
    const want = d.p + cl((e.timeStamp - d.t < 60 ? d.v : 0) * .08, -.5, .5) > .5; eat = d.b; if (want !== d.P.on && d.b.isConnected) { d.b.click(); const n = document.querySelector(nameOf(d.b)); if (n) settle(n); if (d.P.on !== want) home(d.P); } else home(d.P); };
  addEventListener("pointerup", letGo, true); addEventListener("pointercancel", letGo, true);

  /* ----- tick boxes: goals in the practice plan, lessons you know, items you've bought ----- */
  const BOXES = [["data-plan"], ["data-havebuy"], ["data-learn", b => (b.closest("li") || b).querySelector(".hxb")]];
  function boxOf(b){ for (const [a, f] of BOXES) if (b.hasAttribute(a)) { const k = CSS.escape(b.getAttribute(a)), q = `[${a}="${k}"]`; /* by name: a redraw may turn this very button into the next one's */ return part("box" + q, () => [...all(q)].map(f || (x => x.querySelector(".hxb"))).concat(...all(`.hxfly[data-fly="${k}"] .hxb`)).filter(Boolean)); } return null; }
  function tickBox(P, on){ if (on) { P.to("f", 1, 0, .3, .28, 25); P.to("k", 1, 0, .34, 0, 105); P.to("h", 0, 1, .5, 0, 90); P.set("h", 1); P.kick("a", -420, .34, .32); P.kick("z", 5.200, .36, .35); }
    else { P.to("k", 0, 1, .16, 0); P.to("f", 0, 1, .24, 0, 45); P.kick("a", 260, .3, .3); P.kick("z", -2.200, .3, .3); } P.paint(); }

  /* a list that closed up: each row goes on from where it was. Only a move up or down, so the words keep their size */
  const rowsOf = b => { const s = b.closest(".plan,.lsl"); return s ? [...s.querySelectorAll("li")] : []; }, rowKey = e => { const x = e.querySelector("[data-learn],[data-plan]"); return x ? x.dataset.learn || x.dataset.plan : (e.querySelector("strong") || e).textContent; }, topOf = (e, q) => { const x = q ? e.querySelector(q) : e; if (!x) return null; const r = x.getBoundingClientRect(); return { x: r.left, y: r.top, h: r.height }; };
  const under = b => { const s = b.closest(".sec,.plan"), l = []; for (let n = s && s.nextElementSibling; n && l.length < 4; n = n.nextElementSibling) l.push(n); return l; };
  const zoom = () => parseFloat(getComputedStyle(document.body).zoom) || 1;
  const mid = e => { const r = e && e.getBoundingClientRect(); return r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width } : null; };
  const listOf = b => b.closest(".plan,.lsl"), scroller = e => { for (let n = e.parentElement; n && n !== document.body; n = n.parentElement) if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return n; return document.scrollingElement; };
  function was(b){ const s = listOf(b), r = s && s.getBoundingClientRect(); return { box: mid(b.querySelector(".hxb") || (b.closest("li") || b).querySelector(".hxb")), list: s && s.className, top: r ? r.top : 0, end: r ? r.bottom : 0, rows: new Map(s ? rowsOf(b).map(e => [rowKey(e), topOf(e)]) : []) }; }
  const slide = (e, dy) => { if (Math.abs(dy) > 1) FLOW.go(e, [{ transform: `translateY(${dy}px)` }, { transform: "none" }], "glide"); };
  /* the mark on its way: a copy above the page that goes from where you pressed to where it lives now, sideways first. With nowhere to go it is ticked where you pressed, then steps aside */
  function carry(key, on, a, real){ const b = mid(real), far = b && FX.seen({ left: b.x, top: b.y, width: 1, height: 1 }), e = FX.spawn("hxfly" + (on ? " on" : ""), `left:${a.x - a.w / 2}px;top:${a.y - a.w / 2}px;width:${a.w}px;height:${a.w}px`, null, null, `<span>${BOX}</span>`), gone = () => e.remove(); e.dataset.fly = key;
    if (!far) { FLOW.go(e, [{ opacity: 1 }, { opacity: 1, offset: .7 }, { opacity: 0 }], "soft", { fill: "both", easing: "linear", duration: 520 }).finished.then(gone, gone); return; }
    const k = FLOW.curve("glide").duration; FLOW.go(real, [{ visibility: "hidden" }, { visibility: "hidden" }], "glide", { duration: k }); FLOW.go(e.firstChild, [{ transform: "none" }, { transform: `translateX(${b.x - a.x}px) scale(${b.w / a.w})` }], "snap", { fill: "both" }); FLOW.go(e, [{ transform: "none" }, { transform: `translateY(${b.y - a.y}px)` }], "glide", { fill: "both" }).finished.then(gone, gone); }
  function closeUp(n, w, key, on){ if (lv() < 2) return; const s = listOf(n), z = zoom(), H = innerHeight; if (!s) return; /* the list keeps its place on the screen, whatever the browser did with the scroll */ const d = s.getBoundingClientRect().top - w.top; if (Math.abs(d) > 1) scroller(s).scrollTop += d / z; /* at the very end of the page it can't: then everything above moves down together */ const T = w.top - s.getBoundingClientRect().top, sec = s.closest(".sec") || s;
    const moves = [], learn = n.hasAttribute("data-learn"); for (const e of rowsOf(n)) { const k = rowKey(e), a = w.rows.get(k), q = topOf(e); if (!a || Math.min(a.y, q.y) > H || Math.max(a.y + a.h, q.y + q.h) < 0) continue; moves.push([e, cl(a.y - q.y - T, -H, H) / z, learn && k === key]); }
    const above = Math.abs(T) > 1 ? [...sec.parentElement.children].filter(x => !(sec.compareDocumentPosition(x) & 4) && FX.seen(FX.rect(x)) && getComputedStyle(x).position !== "sticky") : [];
    const end = w.end - s.getBoundingClientRect().bottom, below = under(n).filter(x => x.getBoundingClientRect().top < H && end); if (learn && w.box) carry(key, on, w.box, n.closest("li").querySelector(".hxb"));
    /* a lesson goes to the other end of the list: it opens up there instead of crossing the ones you're reading */
    for (const [e, dy, me] of moves) if (me) FLOW.go(e, [{ opacity: 0, transform: `translateY(${on ? 10 : -10}px)` }, { opacity: 1, transform: "none" }], "glide", { delay: 100 }); else slide(e, dy); for (const e of below) slide(e, end / z); for (const e of above) slide(e, T / z); }

  /* ----- Ranked and Swiftplay: the gold stretches across, front end first ----- */
  const spot = e => ({ l: e.offsetLeft, r: e.offsetLeft + e.offsetWidth });
  function mode(i, a){ const s = all(".qsw")[i], b = s && s.querySelector('[aria-pressed="true"]'); if (!b || !b.offsetWidth) return; const n = spot(b), P = part("qsw" + i, () => { const e = all(".qsw")[i]; return e ? [e] : []; }), fwd = n.l > a.l, z = s.offsetWidth; if (lv() < 2 || Math.abs(n.l - a.l) < 1) return; P.to(fwd ? "R" : "L", (fwd ? n.r : n.l) / z, (fwd ? a.r : a.l) / z, .25, .1); P.to(fwd ? "L" : "R", (fwd ? n.l : n.r) / z, (fwd ? a.l : a.r) / z, .38, .14, 24); P.paint(); }

  /* ----- locks: on the build you choose for this match, and on your team's picks in champion select (open while someone is only showing a champion, shut when it's locked in) ----- */
  const lp = q => part(`[data-lok="${q}"]`);
  function latch(q, st){ const P = lp(q), a = P.on; P.on = st; if (a === st || a == null && st === "") return;
    if (st === "shut") { if (!a) P.to("v", 1, 0, .2, 0); /* it arrives open, then shuts */ const d = a ? 0 : 70; P.to("o", 0, 1, .3, .16, d); P.to("u", 0, 1, .2, .3, d + 95); P.kick("n", 17, .26, .3, d + 165); P.kick("h", 34, .5, 0, d + 165); P.to("g", 1, 0, .2, 0, d + 165); }
    else if (st === "open") { if (!a) P.to("v", 1, 0, .22, 0); P.to("u", 1, a ? 0 : 1, .22, .25); P.to("o", 1, a ? 0 : 1, .34, .25, 45); P.to("g", 0, a ? 1 : 0, .2, 0); }
    else { P.to("u", 1, a === "shut" ? 0 : 1, .18, .2); P.to("o", 1, a === "shut" ? 0 : 1, .26, .15, 25); P.to("g", 0, a === "shut" ? 1 : 0, .15, 0); P.to("v", 0, 1, .2, 0, 130); }
    P.paint(); }
  const draftOf = () => { try { return window.RIFT_SHELL ? RIFT_SHELL.draft : null; } catch { return null; } };
  const seatSt = id => { const d = draftOf(); if (!d) return ""; return d.picks.mine.some(x => x.id === id) ? "shut" : d.hovers.some(x => x.id === id) ? "open" : ""; };
  const seat = id => lok("seat-" + id, seatSt(id)), build = (key, on) => key === "best" ? "" : lok("build-" + key, on ? "shut" : "");
  /* read what the page says now; only a real change moves */
  const locks = (quiet, sel = "") => { const s = new Set(); for (const e of all(`.lok${sel}`)) { const q = e.dataset.lok; if (q.startsWith("seat-")) { const st = seatSt(q.slice(5)); if (e.dataset.s !== st) e.dataset.s = st; } if (s.has(q)) continue; s.add(q); if (quiet) { const P = lp(q); if (!P.busy) P.on = e.dataset.s; } else latch(q, e.dataset.s); } };
  document.addEventListener("rift:draft", () => requestAnimationFrame(() => locks(false, '[data-lok^="seat-"]')));

  /* ----- presses ----- */
  addEventListener("click", e => { const b = e.target.closest && e.target.closest("button"); if (!b) return; if (eat === b && e.isTrusted) { eat = null; e.preventDefault(); e.stopImmediatePropagation(); return; } if (!lv()) return;
    if (b.matches("[data-look]")) { known(b); const q = nameOf(b); requestAnimationFrame(() => { const n = document.querySelector(q); if (n) settle(n); }); }
    else if (b.dataset.gbuild) { locks(true, '[data-lok^="build-"]'); requestAnimationFrame(() => locks(false, '[data-lok^="build-"]')); }
    else if (b.dataset.queue) { const g = b.closest(".qsw"), i = [...all(".qsw")].indexOf(g), c = g && g.querySelector('[aria-pressed="true"]'); if (c) { const a = spot(c); requestAnimationFrame(() => mode(i, a)); } }
    else { const P = boxOf(b); if (!P) return; const on = b.getAttribute("aria-pressed") === "true", w = was(b), a = BOXES.find(([a]) => b.hasAttribute(a))[0], key = b.getAttribute(a), q = `[${a}="${CSS.escape(key)}"]`; requestAnimationFrame(() => { const l = [...all(q)].filter(x => x.offsetWidth), n = l[0], now = n ? n.getAttribute("aria-pressed") === "true" : !on; if (now === on) return; if (w.list) { if (n) closeUp(n, w, key, now); } else if (now && w.box && lv() === 2 && !l.some(x => { const m = mid(x.querySelector(".hxb")); return m && Math.hypot(m.x - w.box.x, m.y - w.box.y) < 40; })) carry(key, true, w.box, null); /* the button already moved on to your next item */ tickBox(P, now); }); } }, true);

  /* ----- the mark beside Motion: six short lines that rearrange themselves into what each setting does. Automatic: a level that adapts. Cinematic: six blades turning. Light: one
     quiet hexagon. Off: a flat line. It shows the one you point at, plays for a few seconds, then rests ----- */
  const PT = i => { const a = (i * 60 - 90) * Math.PI / 180; return [Math.cos(a), Math.sin(a)]; };
  const SHAPE = {
    auto: (i, t) => { const h = [3, 6, 8.500, 6.500, 4.500, 2.500][i] * (1 + .32 * Math.sin(t * 3.400 - i * .9)), x = 4.500 + i * 3; return [x, 12 - h, x, 12 + h, .55 + .45 * Math.max(0, Math.sin(t * 3.400 - i * .9))]; },
    full: (i, t) => { const w = t * 2.600, c = Math.cos(w), s = Math.sin(w), p = PT(i), q = PT(i + 1), f = (x, y) => [12 + x * c - y * s, 12 + x * s + y * c], a = f(p[0] * 10.200, p[1] * 10.200), m = f((p[0] * .3 + q[0] * .7) * 6.200, (p[1] * .3 + q[1] * .7) * 6.200); return [...a, ...m, .35 + .65 * Math.pow(.5 + .5 * Math.cos(t * 5.200 - i * 1.047), 2)]; },
    lite: (i, t) => { const p = PT(i), q = PT(i + 1); return [12 + p[0] * 8, 12 + p[1] * 8, 12 + q[0] * 8, 12 + q[1] * 8, .55 + .45 * Math.pow(Math.max(0, Math.cos(t * 2 - i * 1.047)), 3)]; },
    off: i => [2.500 + i * 3.250, 12, 5.250 + i * 3.250, 12, .5]
  };
  const M = { x: null, v: null, look: null, t: 0, stop: null }, wantMood = () => M.look || FX.pref || "auto", mood = () => `<svg class="mmk" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" aria-hidden="true">${"<line/>".repeat(6)}</svg>`;
  function drawMood(el, dt){ const k = wantMood(), L = [...el.children], w = 2 * Math.PI / .42, z = .8, idle = cl((M.t - 3.200) / 1.200, 0, 1), rate = M.t < 3.200 ? 1 : 1 - idle; M.t += dt; M.u = (M.u || 0) + dt * rate; const fresh = !M.x || lv() < 2; if (fresh) { M.x = []; M.v = []; }
    L.forEach((e, i) => { const T = SHAPE[k](i, M.u), X = M.x[i] = M.x[i] || [...T], V = M.v[i] = M.v[i] || [0, 0, 0, 0, 0]; for (let n = 0; n < 5; n++) { if (dt) for (let s = 4, h = dt / 4; s--;) { V[n] += (-w * w * (X[n] - T[n]) - 2 * z * w * V[n]) * h; X[n] += V[n] * h; } } ["x1", "y1", "x2", "y2"].forEach((a, n) => e.setAttribute(a, X[n].toFixed(2))); e.style.opacity = cl(X[4], .2, 1).toFixed(2); });
    if (idle >= 1 && M.stop) { const s = M.stop; M.stop = null; s(); } }
  function playMood(){ const el = document.querySelector("#info .mmk"); if (!el) return; if (M.stop) M.stop(); M.stop = null; M.t = 0; const s = FLOW.loop(el, (t, dt) => drawMood(el, dt)); M.stop = s; if (lv() === 1) FLOW.go(el, [{ opacity: .2 }, { opacity: 1 }], "glide"); }
  { const draw = renderInfo; let pref = null; renderInfo = function () { draw(); const el = document.querySelector("#info .mmk"); if (!el) { if (!infoOpen) { M.x = null; pref = null; } return; } if (pref !== FX.pref) M.t = 0; pref = FX.pref; M.look = null; const t = M.t; playMood(); M.t = t; }; }
  addEventListener("pointerover", e => { if (e.pointerType !== "mouse" || !infoOpen) return; const b = e.target.closest && e.target.closest("[data-fxset]"), k = b ? b.dataset.fxset : null; if (k === M.look || lv() < 2) return; if (!k && !M.look) return; M.look = k; playMood(); });
  return { BOX, SW, WAVES, LOOK, lok, seat, build, mood, part, locks };
})();
