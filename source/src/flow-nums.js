/* ===== Flow: numbers and bars =====
   One system for every figure and every bar in Rift.
   - A number that changes turns like a counter: each figure is a small wheel on its own spring, and only the figures that changed turn. Change it again half-way and the same wheel turns on from
     where it is. The real number is always the element's text; the figures passing by are drawn by CSS, so nothing (a test, a screen reader, a copy) ever reads a half-way number.
   - A number that arrives (a win rate, your stats) comes up like a departure board: each figure runs past two or three others, in teal light, and lands in its own colour.
   - Bars grow from their base on a spring with a white-hot tip; the two sides of a split run into each other and push until they stand at the real ratio; lines draw themselves behind a tip of light.
   A redraw with the same number never moves it, and carries on a roll that was under way. With League in front, numbers simply change: his game never pays for any of this.
   NUMS.roll(el, text, { from, quiet }), NUMS.arrive([els], { delay, step }), NUMS.bars(root, { delay }), NUMS.keep(redraw) */
const NUMS = (() => {
  const R = document.documentElement, lv = () => FLOW.lv(), seen = e => FX.seen(FX.rect(e)), front = () => FLOW.held || !document.hidden && !R.classList.contains("idle");
  const mk = (t, c) => { const e = document.createElement(t); if (c) e.className = c; e.setAttribute("aria-hidden", "true"); return e; };

  /* ----- the wheels ----- */
  const DIG = /\d/, NUM = /\d[\d,.]*\d|\d/g, HALF = Math.PI / 3, ROLL = { time: .42, bounce: .2 }, LAND = { time: .62, bounce: .2 }, HUSH = { time: .3, bounce: 0 }, live = new WeakMap(), on = new Set();
  /* the text an element really holds: its first piece of text, so a small arrow or question mark beside the number is left alone */
  const leaf = el => { const s = live.get(el); if (s && s.host.isConnected && s.host.parentNode === el) return s.host; for (const n of el.childNodes) if (n.nodeType === 3 && n.data.trim()) return n; return null; }, read = el => { const n = leaf(el); return n ? n.textContent : ""; };
  const parts = t => { const l = []; let i = 0; for (const m of t.matchAll(NUM)) { if (m.index > i) l.push({ s: t.slice(i, m.index) }); l.push({ s: m[0], n: true }); i = m.index + m[0].length; } if (i < t.length) l.push({ s: t.slice(i) }); return l; }, val = s => parseFloat(s.replace(/,/g, ""));
  function cell(real, at, x){ const box = document.createElement("nm-d"), r = document.createElement("nm-r"); r.textContent = real; box.append(r); return { box, r, x, v: 0, to: at, wait: 0, g: [{ e: r, at, o: -1 }] }; }
  const ghost = (c, t, at, lit) => { const e = mk("nm-g", lit ? "lit" : ""); e.dataset.o = t; c.box.prepend(e); c.g.push({ e, at, o: -1 }); };
  /* the wheel meets another figure: what it showed becomes a passing figure, the new one waits on the next side */
  function turn(c, t, dir){ ghost(c, c.r.textContent, c.to); c.to += dir; c.g[0].at = c.to; c.r.textContent = t; for (let i = c.g.length; --i;) if (Math.abs(c.g[i].at - c.x) > 1.6 || c.g[i].at === c.to) c.g.splice(i, 1)[0].e.remove(); }
  /* how a figure looks when it is d places from the window: round a wheel, thinner and fainter towards its edge, and drawn out a little while it moves fast */
  function show(c, k){ const st = 1 + Math.min(.16, Math.abs(c.v) * .011); for (const g of c.g) { const d = Math.max(-1.2, Math.min(1.2, g.at - c.x)), o = Math.max(0, 1 - Math.abs(d) ** 1.45 * 1.15); if (o === 0 && g.o === 0) continue; g.o = o; g.e.style.opacity = o.toFixed(3); g.e.style.transform = `translate3d(0,${(Math.sin(d * HALF) * k).toFixed(3)}em,0) scaleY(${(Math.cos(d * HALF) * st).toFixed(3)})`; } }
  function frame(t){ for (const s of [...on]) {
      if (!s.host.isConnected) { if (t - s.last > 400) drop(s); continue; } if (lv() < 2 || !front()) { end(s); continue; }
      const dt = Math.min(.064, Math.max(.001, (t - s.last) / 1000)), w = 2 * Math.PI / s.p.time, z = 1 - s.p.bounce; s.last = t; let busy = false;
      for (const c of s.cells) { if (c.wait > 0) { c.wait -= dt * 1000; busy = true; continue; } for (let n = Math.ceil(dt / .004), h = dt / n; n--;) { c.v += (-w * w * (c.x - c.to) - 2 * z * w * c.v) * h; c.x += c.v * h; } if (Math.abs(c.x - c.to) > .006 || Math.abs(c.v) > .12) busy = true; else { c.x = c.to; c.v = 0; } show(c, s.k); }
      if (!busy) end(s); }
    return on.size ? undefined : false; }
  const said = el => { const a = el.closest("[aria-live]"); return a && a.getAttribute("aria-live") !== "off" ? a : null; };
  function drop(s){ on.delete(s); if (live.get(s.el) === s) live.delete(s.el); if (s.said) s.said.removeAttribute("aria-busy"); }
  function end(s){ drop(s); if (s.host.isConnected) s.host.replaceWith(s.text); }
  function start(el, node, text, cells, kids, o){ const old = live.get(el), s = { el, text, cells, host: document.createElement("nm-w"), p: o.p, k: o.quiet ? .45 : .74, last: FLOW.now(), said: said(el) }; if (old) drop(old); s.host.append(...kids); node.replaceWith(s.host); if (s.said) s.said.setAttribute("aria-busy", "true"); /* read out once, when it has settled */ live.set(el, s); const idle = !on.size; on.add(s); if (idle) FLOW.job(frame); for (const c of cells) show(c, s.k); }
  /* a number turns from one value to another. from: what it said before, when the page has already been redrawn. up: which way, when it isn't simply bigger or smaller */
  function roll(el, to, o = {}){
    if (!el) return; const b = String(to), s = live.get(el), was = o.from != null ? String(o.from) : read(el), node = leaf(el); if (!node) { el.textContent = b; return; }
    if (s && s.text === b && node === s.host) return; const plain = () => { if (s) drop(s); if (node.nodeType !== 3 || node.data !== b) node.replaceWith(b); };
    if (was === b || !lv() || FX.soft && FX.src && performance.now() - FX.src.t < 1500 || !front() || !seen(el)) return plain(); if (lv() < 2) { plain(); if (!o.quiet) FX.run(el, [{ opacity: .3 }, { opacity: 1 }], { duration: 140 }); return; }
    const A = parts(was).filter(x => x.n), cells = [], kids = [], say = t => { if (typeof kids[kids.length - 1] === "string") kids[kids.length - 1] += t; else kids.push(t); }; let q = 0;
    for (const part of parts(b)) { const a = part.n && A[q], id = q; if (part.n) q++; if (!a) { say(part.s); continue; } const n = part.s.length, up = o.up != null ? o.up : val(part.s) >= val(a.s), dir = up ? 1 : -1; let k = 0;
      /* figures are matched from the right, so ones meet ones. The last figure leads, the bigger ones follow */
      const row = []; for (let i = n - 1; i >= 0; i--) { const r = n - 1 - i, t = part.s[i], p = a.s[a.s.length - 1 - r] || "", old = s && s.cells.find(c => c.id === id && c.r0 === r); if (!DIG.test(t) || !old && p === t) { row.unshift(t); continue; } let c = old; if (c) { if (c.r.textContent !== t) turn(c, t, dir); } else { c = cell(t, dir, 0); if (DIG.test(p)) ghost(c, p, 0); c.wait = o.quiet ? 0 : 26 * k; } k++; c.id = id; c.r0 = r; cells.push(c); row.unshift(c); }
      for (const x of row) if (typeof x === "string") say(x); else kids.push(x.box); }
    if (!cells.length) return plain(); start(el, node, b, cells, kids, { p: o.quiet ? HUSH : ROLL, quiet: o.quiet });
  }
  /* numbers that arrive: every figure runs past a few others and lands, left to right, one number after another */
  function arrive(els, o = {}){ const L = lv(); if (!L || !front()) return; let i = 0;
    for (const el of els) { if (!el || i > 11 || !seen(el)) continue; const node = leaf(el), t = node && node.textContent; if (!t || !DIG.test(t) || t.length > 14) continue; const d0 = (o.delay || 0) + i++ * (o.step == null ? 42 : o.step); if (L < 2) { FX.run(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 140 }); continue; }
      const cells = [...t].map((ch, k) => { const dig = DIG.test(ch), n = dig ? 2 + k % 2 : 1, c = cell(ch, n, 0); if (dig) for (let j = 1; j < n; j++) ghost(c, String((+ch + 20 - (n - j)) % 10), j, true); c.wait = d0 + k * 34; c.id = -1; return c; }); start(el, node, t, cells, cells.map(c => c.box), { p: LAND }); } }

  /* ----- a redraw: what the figures said before, and what they say after ----- */
  const WATCH = ["#panel .lanewr .lv", "#panel .nowc .nw-w small", "#panel .bk-live-l b", "#panel .cmpp-r b", "#panel .dmgkey span", "#panel .stt b"], bare = t => t.replace(NUM, "#");
  const snap = list => { const m = new Map(); for (const q of list) document.querySelectorAll(q).forEach((e, i) => { const t = read(e); if (DIG.test(t)) m.set(q + i, { t, s: live.get(e) }); }); return m; };
  /* the same wheels, put back into the redrawn element */
  const again = (e, s) => { const n = leaf(e); if (!n || n === s.host) return; if (live.get(s.el) === s) live.delete(s.el); s.el = e; live.set(e, s); n.replaceWith(s.host); };
  function keep(change, list = WATCH){ if (!lv() || !front()) return change(); const m = snap(list), r = change(); if (m.size) for (const q of list) document.querySelectorAll(q).forEach((e, i) => { const w = m.get(q + i); if (!w) return; const t = read(e), run = w.s && on.has(w.s); if (t === w.t) { if (run) again(e, w.s); return; } if (q !== "#count" && bare(t) !== bare(w.t)) return; if (run) again(e, w.s); roll(e, t, { from: w.t }); }); return r; }

  /* ----- bars ----- */
  const BARS = ".cmp-b i,.recb i,.wrb span,.rk-race i i,.rk-pr i", tips = [{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .55 }, { opacity: 0 }];
  function tipOf(x, ms, delay){ if (x.w < 14) return; const t = mk("nm-tip", x.right ? "r" : ""), k = x.right ? -1 : 1, off = x.right ? 0 : -14; x.b.parentNode.append(t); t.style.left = x.at + "px"; FLOW.go(t, [{ transform: `translateX(${off}px)` }, { transform: `translateX(${off + k * x.w}px)` }], "glide", { delay, fill: "both" }); FX.run(t, tips, { duration: ms + 160, delay, fill: "both", easing: "linear" }).finished.catch(() => {}).then(() => t.remove()); }
  /* everything that runs on its own clock: draw(p, seconds) with p from 0 to 1, over ms. It ends on the plain page whatever happens */
  const busy = new WeakSet(), play = (el, ms, delay, draw, end) => { const done = () => { busy.delete(el); end(); }; busy.add(el); const t0 = FLOW.now() + delay; draw(0, 0); FLOW.job(t => { const p = Math.max(0, Math.min(1, (t - t0) / ms)); if (p === 1 || lv() < 2 || !front() || !el.isConnected) { done(); return false; } draw(p, (t - t0) / 1000); }); };
  /* the two kinds of damage run in from their own ends, meet in the middle, and push until they stand at the real split */
  function clash(b, delay){ const l = b.querySelector(".ad"), r = b.querySelector(".ap"), v = parseFloat(l && l.style.width) / 100; if (!r || !Number.isFinite(v) || busy.has(b)) return; if (lv() < 2 || v < .02 || v > .98) { FLOW.go(b, [{ transform: "scaleX(.4)", opacity: 0 }, { transform: "none", opacity: 1 }], "glide", { delay }); return; }
    const sp = mk("nm-hit"), W = b.offsetWidth, IN = .19, SP = { time: .46, bounce: .42 }; play(b, 980, delay, (p, t) => { if (sp.parentNode !== b) b.append(sp); /* a redraw took it off */ let x = 0, y = 1, hot = 0; if (t > 0 && t < IN) { const k = (t / IN) ** 1.8; x = .5 * k; y = 1 - .5 * k; } else if (t >= IN) { x = y = .5 + (v - .5) * FLOW.at(SP, t - IN) + Math.sin((t - IN) * 24) * Math.exp((IN - t) * 9) * .03; hot = Math.max(0, 1 - (t - IN) / .62); } x = Math.max(.004, Math.min(.996, x)); y = Math.max(.004, Math.min(.996, y));
      l.style.transform = `scaleX(${(x / v).toFixed(4)})`; r.style.transform = `scaleX(${((1 - y) / (1 - v)).toFixed(4)})`; sp.style.transform = `translateX(${(x * W).toFixed(2)}px) scaleX(${(.35 + hot).toFixed(3)})`; sp.style.opacity = hot.toFixed(3); }, () => { l.style.transform = r.style.transform = ""; sp.remove(); }); }
  /* a line draws itself behind a tip of light, and the tip lands as the newest point */
  const SVG = (t, c, r) => { const e = document.createElementNS("http://www.w3.org/2000/svg", t); e.setAttribute("class", c); if (r) e.setAttribute("r", r); return e; };
  function draw(svg, delay){ const line = svg.querySelector("polyline"), dot = svg.querySelector("circle"); if (!line || busy.has(svg)) return; if (lv() < 2) { FX.run(svg, [{ opacity: 0 }, { opacity: 1 }], { duration: 140 }); return; }
    const n = line.getTotalLength(), hot = line.cloneNode(), tip = SVG("circle", "nm-pt", 1.9), halo = SVG("circle", "nm-ha", 5), T = 26; let landed = false; hot.setAttribute("class", "nm-hot"); svg.append(hot, halo, tip);
    play(svg, 820, delay, p => { const k = p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2, at = n * k, q = line.getPointAtLength(at), fade = p <= 0 ? 0 : p < .86 ? 1 : (1 - p) / .14; line.style.strokeDasharray = `${at.toFixed(1)} ${n + 1}`; line.style.opacity = p <= 0 ? 0 : 1; hot.style.strokeDasharray = `0 ${Math.max(0, at - T).toFixed(1)} ${Math.min(T, at).toFixed(1)} ${n + 1}`; hot.style.opacity = tip.style.opacity = fade; halo.style.opacity = fade * .5; for (const c of [tip, halo]) c.style.transform = `translate(${q.x}px,${q.y}px)`;
      if (dot) { dot.style.opacity = p < .86 ? 0 : 1; if (p >= .86 && !landed) { landed = true; dot.style.transformOrigin = `${dot.getAttribute("cx")}px ${dot.getAttribute("cy")}px`; FLOW.go(dot, [{ transform: "scale(.2)" }, { transform: "none" }], "pop"); } } }, () => { line.style.strokeDasharray = line.style.opacity = ""; if (dot) dot.style.opacity = ""; hot.remove(); tip.remove(); halo.remove(); }); }
  /* who's stronger when: time runs along the bar as a line of light, and every level and item lights up as it passes */
  function sweep(tl, delay){ const box = tl.querySelector(".tl-bars"), rows = [...tl.querySelectorAll(".tl-bar")]; if (!box || !rows.length || busy.has(box)) return; if (lv() < 2) { rows.forEach(r => FX.run(r, [{ opacity: 0 }, { opacity: 1 }], { duration: 140 })); return; }
    const ms = 760, W = box.offsetWidth, x0 = W - rows[0].offsetWidth, b = mk("nm-beam"); box.append(b); play(box, ms, delay, p => { const k = 1 - (1 - p) ** 1.9; for (const r of rows) r.style.clipPath = `inset(0 ${((1 - k) * 100).toFixed(2)}% 0 0)`; b.style.transform = `translateX(${(x0 + (W - x0) * k).toFixed(1)}px)`; b.style.opacity = p <= 0 ? 0 : p < .8 ? 1 : (1 - p) / .2; }, () => { for (const r of rows) r.style.clipPath = ""; b.remove(); });
    tl.querySelectorAll(".tl-m,.tl-i").forEach(m => { const at = Math.min(.97, parseFloat(m.style.left) / 100 || 0); FLOW.go(m, [{ transform: "translateX(-50%) scale(.4)", opacity: 0 }, { opacity: 1, offset: .3 }, { transform: "translateX(-50%) scale(1)", opacity: 1 }], "pop", { delay: delay + ms * (1 - (1 - at) ** (1 / 1.9)) }); }); tl.querySelectorAll(".tl-w").forEach(m => FX.run(m, [{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: delay + ms * .7 })); }
  function ring(svg, delay){ const c = svg.querySelectorAll("circle")[1], n = c && parseFloat(c.getAttribute("stroke-dasharray")); if (n > 0) FLOW.go(c, [{ strokeDasharray: "0 100" }, { strokeDasharray: `${n} 100` }], "soft", { delay }); }
  /* what is below the fold waits until you scroll to it */
  const later = new WeakMap(), io = "IntersectionObserver" in window ? new IntersectionObserver(l => { let i = 0; for (const x of l) if (x.isIntersecting) { io.unobserve(x.target); const f = later.get(x.target); later.delete(x.target); if (f && lv() && front()) f(40 + i++ * 60); } }) : null;
  const when = (e, delay, f) => { if (seen(e)) { if (later.delete(e)) io.unobserve(e); f(delay); } else if (io && lv() === 2) { later.set(e, f); io.observe(e); } };
  function bars(root, o = {}){
    if (!root || !lv() || !front()) return; const d = o.delay == null ? 140 : o.delay, ms = FLOW.curve("glide").duration, l = [...root.querySelectorAll(BARS)].filter(seen).slice(0, 24).map(b => { const sc = b.style.transform || "none", m = /scaleX\(([\d.]+)\)/.exec(sc), right = b.matches(".cmp-b.l i,.wrb .dn"), w = b.offsetWidth * (m ? +m[1] : 1); return { b, sc, right, w, at: b.offsetLeft + (right ? b.offsetWidth : 0) }; }); let i = -1, row = null;
    for (const x of l) { const r = x.b.closest(".cmp-r") || x.b; if (r !== row) { row = r; i++; } const delay = d + i * 32, og = { transformOrigin: x.right ? "100% 50%" : "0 50%" }; FLOW.go(x.b, [{ transform: "scaleX(0)", ...og }, { transform: x.sc, ...og }], "glide", { delay }); if (lv() === 2) tipOf(x, ms, delay); }
    root.querySelectorAll(".cmp-r").forEach(r => { if (!seen(r)) when(r, d, x => bars(r, { delay: x })); else if (later.delete(r)) io.unobserve(r); });
    root.querySelectorAll(".dmgbar").forEach(b => when(b, d, x => clash(b, x))); root.querySelectorAll(".spk").forEach((s, k) => when(s, d + 160 + k * 90, x => draw(s, x))); root.querySelectorAll(".tl").forEach(t => when(t, d, x => sweep(t, x))); root.querySelectorAll(".rk-ring").forEach((s, k) => when(s, d + k * 60, x => ring(s, x)));
    root.querySelectorAll(".tlv").forEach((t, k) => { if (seen(t)) [...t.querySelectorAll("i")].forEach((p, j) => FLOW.go(p, [{ transform: "scaleX(0)", transformOrigin: "0 50%" }, { transform: "none", transformOrigin: "0 50%" }], "snap", { delay: d + k * 30 + j * 70 })); }); stats(root, d);
  }

  /* ----- the stats pages: a departure board, once each time you come to them ----- */
  let met = ""; const here = () => mode + ":" + (mode === "games" ? "" : current), leave = () => { if (met && met !== here()) met = ""; };
  function stats(root, d = 60){ const l = [...root.querySelectorAll(".stts .stt b,.gm-sum .stt b")]; if (!l.length || met === here()) return; met = here(); arrive(l, { delay: d * .6 }); root.querySelectorAll(".stform span").forEach((e, i) => { if (seen(e)) FLOW.go(e, [{ transform: "perspective(120px) rotateX(-90deg)", opacity: 0 }, { transform: "none", opacity: 1 }], "pop", { delay: d + 180 + i * 30 }); }); }

  /* ----- where it's joined to the rest of the app ----- */
  { const f = FX.paint; FX.paint = function (p, html, key, sub){ const same = p.dataset.k === key; leave(); if (!same) return f.apply(FX, arguments); return keep(() => f.apply(FX, arguments), p.dataset.sub === (sub || "") ? WATCH : ["#panel .vs-wr"]); }; }
  { const f = renderGrid; renderGrid = function (){ return keep(() => f.apply(this, arguments), ["#count"]); }; }
  { const f = liveShopTick; liveShopTick = function (){ return keep(() => f.apply(this, arguments), ["#panel .nowc .nw-w small", "#panel .bk-live-l b"]); }; }
  /* the game clock and your timers: once a second, only the figure that changed, very quietly */
  { const f = tick, q = "#panel [data-clock],#panel [data-left]"; tick = function (){ if (mode !== "game" || lv() < 2 || !front()) return f(); const w = new Map([...document.querySelectorAll(q)].map(e => [e, read(e)])); f(); for (const [e, a] of w) { if (!e.isConnected) continue; const b = read(e); if (a !== b && DIG.test(a) && DIG.test(b) && bare(a) === bare(b)) roll(e, b, { from: a, quiet: true, up: e.hasAttribute("data-clock") }); } }; }
  const games = () => requestAnimationFrame(() => { const s = document.getElementById("gamessec"); if (s && mode === "games" && s.querySelector(".gm-sum")) stats(s, 60); });
  { const f = renderGames; renderGames = function (){ const r = keep(() => f.apply(this, arguments), ["#gamessec .gm-sum .stt b"]); leave(); if (mode === "games") games(); return r; }; }
  /* a fold you open: its bars grow as it unfolds */
  addEventListener("click", e => { const t = q => e.target.closest && e.target.closest(q), d = t("summary") && t("summary").parentNode; if (t("[data-rkview]")) games(); if (d && !d.open) requestAnimationFrame(() => { if (d.open && d.isConnected) bars(d, { delay: 40 }); }); });
  return { roll, arrive, bars, keep, read };
})();
