/* ===== The capsule =====
   One living shape where the patch pill is, and the only place Rift speaks from. At rest it's the pill itself (#patch): the patch, "Finding a match", "Champion select", or in a match your next buy and the
   next objective. When Rift has something to say, that same shape grows out of the pill (#toast), says it, and folds back into it. Its edge is the clock: the light that runs out along it when it opens
   draws back while the message stands, and when it's home the capsule folds. The ends are always cut at 24 degrees, like the logo.
   Two at once: an answer to your tap buds off below the one you're reading; two reminders take turns.
   ISLE.say(text, important, { btn, fn, ms }) is what toast() does. ISLE.notice(text, button, action) is the update notice. ISLE.up(update, old) and ISLE.live() tell the pill what's true. */
const ISLE = (() => {
  const R = document.documentElement, $ = q => document.querySelector(q), T = document.getElementById("toast"), pillEl = () => document.getElementById("patch"), lv = () => FLOW.lv(), phone = () => innerWidth < 900;
  const Z = () => parseFloat(getComputedStyle(document.body).zoom) || 1, sat = () => parseFloat(getComputedStyle(R).getPropertyValue("--sat")) || 0, cl = (x, a, b) => Math.min(b, Math.max(a, x));
  /* where something is, in the page's own units (big screens are zoomed) */
  const box = (e, z = Z()) => { const r = e && FX.rect(e); return r ? { r: (r.left + r.width) / z, y: r.top / z, w: r.width / z, h: r.height / z } : null; };
  const pillBox = () => { const p = pillEl(); if (!p || p.closest("[inert]")) return null; const b = box(p); return b && b.y > -b.h && b.y * Z() < innerHeight && b.r > 0 ? b : null; };

  /* ----- the shape: a glass bar whose ends are cut at 24 degrees, with every corner a little soft. Two halves run from where the light starts (the pill's side, or the top on phones) to the far end ----- */
  const half = (P, r) => { let d = `M${P[0]}`; for (let i = 1; i < P.length - 1; i++) { const [a, b, c] = [P[i - 1], P[i], P[i + 1]], la = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, lc = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, q = Math.min(r, la / 2, lc / 2), u = (p, l) => [(b[0] + (p[0] - b[0]) / l * q).toFixed(2), (b[1] + (p[1] - b[1]) / l * q).toFixed(2)]; d += `L${u(a, la)}Q${b[0].toFixed(2)} ${b[1].toFixed(2)} ${u(c, lc)}`; } return d + `L${P[P.length - 1]}`; };
  function shape(w, h, top){ const i = .75, x0 = i, y0 = i, x1 = Math.max(12, w - i), y1 = Math.max(8, h - i), m = (y0 + y1) / 2, ch = Math.min((y1 - y0 - 5) / 2, 17), cx = Math.max(0, ch * .4452), f = n => +n.toFixed(2);
    const A = top ? [[(x0 + x1) / 2, y0], [x1 - cx, y0], [x1, y0 + ch], [x1, y1 - ch], [x1 - cx, y1], [(x0 + x1) / 2, y1]] : [[x1, m], [x1, y0 + ch], [x1 - cx, y0], [x0 + cx, y0], [x0, y0 + ch], [x0, m]];
    const B = top ? A.map(([x, y]) => [x0 + x1 - x, y]) : A.map(([x, y]) => [x, y0 + y1 - y]), g = l => l.map(p => p.map(f)); const a = half(g(A), 5), b = half(g(B), 5); return { a, b, full: a + half(g(B).reverse(), 5).replace(/^M/, "L") + "Z" }; }
  const GLASS = '<svg class="is-g" aria-hidden="true"><path class="g-f"/><path class="g-u"/><path class="g-h"/><g class="g-l"><path pathLength="100"/><path pathLength="100"/></g><g class="g-s"><path pathLength="100"/><path pathLength="100"/></g><path class="g-r" pathLength="100"/><path class="g-t" pathLength="100"/></svg>';
  document.body.insertAdjacentHTML("beforeend", '<svg class="is-defs" aria-hidden="true" width="0" height="0"><defs><linearGradient id="isGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B3560"/><stop offset=".5" stop-color="#0E1F3D"/><stop offset="1" stop-color="#091630"/></linearGradient><linearGradient id="isGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F1DCA4"/><stop offset=".55" stop-color="#D9B972"/><stop offset="1" stop-color="#B8924F"/></linearGradient></defs></svg>');
  const paintGlass = (g, w, h, top) => { const k = `${w.toFixed(1)},${h.toFixed(1)},${top ? 1 : 0}`; if (g._k === k) return; g._k = k; const s = shape(w, h, top), p = g._p || (g._p = [...g.querySelectorAll("path")]); for (const i of [0, 1, 2, 7, 8]) p[i].setAttribute("d", s.full); p[3].setAttribute("d", s.a); p[4].setAttribute("d", s.b); p[5].setAttribute("d", s.a); p[6].setAttribute("d", s.b); };
  /* how much of the edge is lit (0 to 1, from where it started), and where the two sparks at its tips are */
  const light = (g, l, s) => { const p = g._p; if (!p) return; const d = `${(l * 100).toFixed(1)} 300`; p[3].style.strokeDasharray = p[4].style.strokeDasharray = d; const on = s != null && s < 1; g.classList.toggle("spark", on); if (on) p[5].style.strokeDashoffset = p[6].style.strokeDashoffset = (12 - s * 112).toFixed(1); };
  /* one light running all the way round */
  const lap = (g, f) => { const p = g._p; if (p) { p[7].style.strokeDashoffset = (-f * 100).toFixed(1); p[8].style.strokeDashoffset = (-f * 100 - 13).toFixed(1); } };

  /* ----- a capsule that floats above the page: right edge, top, width and height each on their own spring, so it can be turned round at any moment ----- */
  const OPEN = { r: [.38, .24], w: [.38, .24], y: [.36, .16], h: [.44, .2] }, FOLD = { r: [.3, .06], w: [.3, .06], y: [.32, .06], h: [.27, .06] };
  function make(el){
    el.classList.add("isle"); el.innerHTML = GLASS + '<div class="is-v"><div class="is-in"></div></div>';
    const g = el.firstChild, view = el.lastChild, V = {}; for (const k of "rywh") V[k] = { x: 0, v: 0, to: 0 }; let run = null, last = 0, S = OPEN, done = null, ign = -1, stopDrain = null;
    const C = { el, g, view, V, top: false, get in(){ return view.querySelector(".is-in:not(.is-old)"); },
      draw(){ const w = Math.max(16, V.w.x), sq = lv() === 2 ? cl(Math.abs(V.w.v) / 9000, 0, .1) : 0, h = Math.max(12, V.h.x * (1 - sq)); el.style.width = w.toFixed(1) + "px"; el.style.height = h.toFixed(1) + "px"; el.style.transform = `translate3d(${(V.r.x - w).toFixed(2)}px,${(V.y.x + (V.h.x - h) / 2).toFixed(2)}px,0)`; paintGlass(g, w, h, C.top); },
      set(b){ for (const k in b) if (V[k]) { V[k].x = V[k].to = b[k]; V[k].v = 0; } C.draw(); },
      to(b, s, f){ S = s; done = f || null; for (const k in b) if (V[k]) V[k].to = b[k]; /* home() also says "gone", which is no spring */ if (lv() < 2) { C.set(b); const d = done; done = null; if (d) d(); return; } if (!run) { last = FLOW.now(); run = FLOW.job(tick); } },
      /* the light leaves the pill's side and runs both ways round, meeting at the far end */
      ignite(){ C.still(); if (lv() < 2) { light(g, 1); return; } ign = FLOW.now(); light(g, 0, 0); if (!run) { last = FLOW.now(); run = FLOW.job(tick); } },
      still(keep){ if (stopDrain) stopDrain(); stopDrain = null; g.classList.remove("run"); if (!keep) { ign = -1; g.classList.remove("spark"); } },
      /* what's left of a message's time is what's left of its light */
      drain(f){ C.still(true); stopDrain = FLOW.loop(g, () => { if (ign < 0) light(g, f()); }, 30); }, run(){ C.still(true); g.classList.add("run"); stopDrain = FLOW.loop(g, t => lap(g, t / 1.9 % 1), 60); } };
    const tick = t => { const dt = Math.min(.064, Math.max(.001, (t - last) / 1000)); last = t; let busy = false; for (let n = Math.ceil(dt / .004), h = dt / n; n--;) for (const k in V) { const c = V[k], w = 2 * Math.PI / S[k][0], z = 1 - S[k][1]; c.v += (-w * w * (c.x - c.to) - 2 * z * w * c.v) * h; c.x += c.v * h; }
      for (const k in V) { const c = V[k]; if (Math.abs(c.x - c.to) > .15 || Math.abs(c.v) > 6) busy = true; else { c.x = c.to; c.v = 0; } } C.draw();
      if (ign >= 0) { const p = cl((t - ign - 40) / 520, 0, 1), e = p < 1 ? 1 - Math.pow(1 - p, 2.2) : 1; light(g, e, e); if (p < 1) busy = true; else ign = -1; }
      if (done && Math.abs(V.w.x - V.w.to) < 1.2 && Math.abs(V.h.x - V.h.to) < 1 && Math.abs(V.y.x - V.y.to) < 1) { const f = done; done = null; f(); }
      if (!busy) { run = null; return false; } };
    return C;
  }
  const MAIN = make(T), SIDE = make(document.body.appendChild(Object.assign(document.createElement("div"), { hidden: true, id: "isle2" })));

  /* ----- what a message is about: its picture, or a mark ----- */
  const BAD = /couldn't|can't|isn't|didn't|doesn't|offline|out of space|too big|n't enough|is full|newer version|newer Rift|No champions match|first\.$/i, OKAY = /^(copied|saved|added|got it|synced|you have the newest|item done)|copied|saved\b|added (to|from)|is back\b|ready\.$|filled in\.$/i, WORK = /…$/;
  const HEX = FLOW.HEXP, mark = k => `<span class="is-m ${k}" aria-hidden="true"><svg viewBox="0 0 24 24"><path class="x" d="${HEX}"/>${k === "ok" ? `<path class="y" d="${FLOW.TICKP}"/>` : k === "bad" ? '<path class="y" d="M12 7v6.200M12 16.400v.2"/>' : k === "clk" ? '<path class="y" d="M12 7.300V12l3.200 2"/>' : k === "work" ? `<path class="y" d="${HEX}" pathLength="100"/>` : ""}</svg></span>`;
  /* the first champion or item named in it */
  function named(m){ let best = null; const at = (n, f) => { let i = -1; while ((i = m.indexOf(n, i + 1)) >= 0) if (!/[\w']/.test(m[i - 1] || "") && !/\w/.test(m[i + n.length] || "")) { if (!best || i < best.i || i === best.i && n.length > best.n) best = { i, n: n.length, f }; return; } };
    try { for (const c of CHAMPS) at(c.n, () => champPic(c, 26)); if (A && A.itemMeta) for (const n of Object.keys(A.itemMeta)) at(n, () => itemIco(n, 26)); } catch {} return best ? `<span class="is-p">${best.f()}</span>` : ""; }
  const markOf = it => { const m = it.m; return WORK.test(m) ? mark("work") : /^(Dragon|Baron|Rift Herald|Elder Dragon) in about/.test(m) ? mark("clk") : BAD.test(m) ? mark("bad") : named(m) || (it.notice ? "" : OKAY.test(m) ? mark("ok") : ""); };

  /* ----- one message inside a capsule: the old words leave upwards, the new ones follow from below, and nothing moves once you're reading ----- */
  function fill(C, it){
    const old = C.in, was = !C.el.hidden && old.textContent && lv() ? old : null, n = document.createElement("div"); n.className = "is-in" + (it.notice ? " sh-bar" : "") + (it.peek ? " pk" : "");
    if (it.peek) n.innerHTML = it.html(); else n.innerHTML = `${markOf(it)}<span class="is-t">${esc(it.m)}</span>${it.btn ? `<button type="button" class="is-b"${it.act ? ` data-abt="${esc(it.act)}"` : ""}>${esc(it.btn)}</button>` : ""}${it.notice ? '<button type="button" class="sh-x" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg></button>' : ""}`;
    for (const o of C.view.querySelectorAll(".is-old")) if (!was || o !== was) o.remove(); C.view.append(n); C.el.dataset.tone = it.tone || ""; C.top = phone();
    if (was) { was.classList.add("is-old"); was.setAttribute("aria-hidden", "true"); was.inert = true; const a = FLOW.go(was, [{ transform: "none", opacity: 1 }, { transform: "translateY(-14px)", opacity: 0 }], "snap", { duration: 110, easing: "ease-in", fill: "forwards" }); a ? a.finished.catch(() => {}).then(() => was.remove()) : was.remove(); } else if (old) old.remove();
    return n;
  }
  /* its size: one line if it's short; otherwise the narrowest box that holds it in two even lines */
  function size(n, max, one){
    n.style.width = "max-content"; n.classList.remove("two", "tall"); const tx = n.querySelector(".is-t"); let w = Math.ceil(n.getBoundingClientRect().width / Z()) + 1; if (!tx) { n.classList.toggle("two", w > max); w = Math.min(w, max); n.style.width = w + "px"; return { w, h: n.offsetHeight }; }
    if (w > Math.min(one, max)) { const t = tx.offsetWidth, rest = w - t, tall = !!n.querySelector(".is-b") && rest + 190 > max; n.classList.add("two"); if (tall) n.classList.add("tall"); const bt = tall ? n.querySelector(".is-b").offsetWidth + 12 : 0; w = cl(Math.ceil(t * .54 + rest - bt), 230, max); n.style.width = w + "px"; while (tx.offsetHeight > 46 && w < max) { w = Math.min(max, w + 18); n.style.width = w + "px"; }
      const r = document.createRange(); r.selectNodeContents(tx); const z = Z(), lines = Math.max(...[...r.getClientRects()].map(q => q.width / z), 0), spare = tx.getBoundingClientRect().width / z - lines; if (spare > 6 && lines) { const h = n.offsetHeight; n.style.width = w - spare + 2 + "px"; if (n.offsetHeight > h) n.style.width = w + "px"; else w = w - spare + 2; } }
    else n.style.width = w + "px"; return { w: Math.ceil(w), h: n.offsetHeight }; }
  /* where it stands. Computers: its right end stays on the pill and it grows left and down. Phones: at the top, under the notch, in the middle. While you type it leaves your words in sight */
  function place(n){
    const z = Z(), W = innerWidth / z, p = pillBox(), q = document.activeElement === document.getElementById("q") && box($(".bar .search"), z);
    if (phone()) { const s = size(n, W - 24, W - 24), y = q ? (box($(".bar"), z) || { y: 0, h: 50 }).h + 6 + sat() : sat() + 7; return { r: W / 2 + s.w / 2, y, w: s.w, h: s.h }; }
    const g = p || box($(".bar .gear"), z), r = p ? p.r : g && g.y > 0 ? g.r - g.w - 6 : W - 16, max = q ? cl(r - q.r + q.w * .5, 230, 440) : Math.min(440, r - 16), s = size(n, max, Math.min(350, max)); return { r, y: p || g && g.y > 0 ? Math.max(5, (p || g).y + (p || g).h / 2 - 21) : sat() + 10, w: s.w, h: s.h };
  }
  /* where it comes from and goes back to: the pill, or just above the top edge when the pill isn't there */
  const home = () => { const p = pillBox(); if (p) return p; const W = innerWidth / Z(), g = !phone() && box($(".bar .gear")); return phone() ? { r: W / 2 + 42, y: -29, w: 84, h: 30 } : g && g.y > 0 ? { r: g.r - 4, y: g.y + 5, w: 30, h: 30, gone: true } : { r: W - 16, y: -33, w: 100, h: 34 }; };

  /* ----- who's speaking ----- */
  let cur = null, sub = null, folding = false, ph = null; const wait = [];
  const layer = C => { const d = document.querySelector("dialog[open]"), el = C.el; try { if (el.popover !== undefined && el.showPopover) { if (d && !el.hasAttribute("popover")) { el.setAttribute("popover", "manual"); } if (el.hasAttribute("popover")) { if (el.matches(":popover-open")) el.hidePopover(); if (d) el.showPopover(); else el.removeAttribute("popover"); } } } catch {} }; /* a dialog sits in a layer above everything; a message shown meanwhile joins it there */
  const away = on => { const p = pillEl(); if (p) p.classList.toggle("is-away", on); };
  const dim = (C, on) => { const a = C.fade; C.fade = null; if (on) C.fade = FLOW.go(C.el, [{ opacity: 1 }, { opacity: 0 }], "snap", { duration: 140, delay: 70, fill: "both", easing: "ease-in" }); if (a) a.cancel(); };
  function open(it){
    const first = T.hidden, from = first && home(), back = folding; cur = it; folding = false; it.born = Date.now(); T.hidden = false; dim(MAIN); layer(MAIN);
    if (first) { MAIN.set({ r: from.r, y: from.y, w: from.w, h: from.h }); if (pillBox()) { ghost("out"); away(true); if (ph && ph.classList.contains("up")) FLOW.go(MAIN.g._p[1], [{ opacity: 1 }, { opacity: 0 }], "snap", { duration: 170, easing: "ease-out" }); } if (from.gone) FLOW.go(T, [{ opacity: 0 }, { opacity: 1 }], "snap", { duration: 90 }); } else if (back) { MAIN.in.textContent = ""; ghost("out"); }
    const n = fill(MAIN, it); if (first) MAIN.view.querySelectorAll(".is-old").forEach(o => o.remove()); const to = place(n); T.classList.toggle("mid", phone()); T.classList.toggle("ann", !!it.ann); if (phone()) n.style.marginLeft = -to.w / 2 + "px"; if (phone() && first && !pillBox()) MAIN.set({ r: to.r - to.w / 2 + 42 });
    MAIN.to(to, OPEN); if (sub) SIDE.to({ y: to.y + to.h + 7 }, OPEN); if (it.peek) { MAIN.still(); light(MAIN.g, 0); } else MAIN.ignite();
    if (lv()) { FLOW.go(n, [{ transform: "translateY(16px)", opacity: 0 }, { transform: "none", opacity: 1 }], "glide", { delay: first ? 70 : 45 }); inside(n); }
    clearTimeout(it.t); if (it.ms) { it.end = Date.now() + it.ms; it.left = 0; ends(it); MAIN.drain(() => it.left ? it.left / it.ms : cl((it.end - Date.now()) / it.ms, 0, 1)); } else if (it.run) MAIN.run();
  }
  /* the small helpers arrive just behind the words: the mark lands, the tick draws itself */
  const inside = n => { const m = n.querySelector(".is-m,.is-p"), y = n.querySelector(".is-m.ok .y,.is-m.bad .y,.is-m.clk .y"), w = n.querySelector(".is-m.work"); if (m) FLOW.go(m, [{ transform: "scale(.4) rotate(-24deg)" }, { transform: "none" }], "pop", { delay: 110 }); if (y) FLOW.draw(y, "glide", { delay: 190 }); n.querySelectorAll(".is-b,.sh-x").forEach((b, i) => FLOW.go(b, [{ transform: "scale(.7)", opacity: 0 }, { transform: "none", opacity: 1 }], "snap", { delay: 130 + 35 * i })); if (w) FLOW.loop(w, t => { const p = w.querySelector(".y"); p.style.strokeDashoffset = (-t / 1.3 % 1 * 100).toFixed(1); }, 60); };
  const ends = it => { clearTimeout(it.t); it.t = setTimeout(() => over(it), Math.max(0, it.end - Date.now())); };
  const over = it => { if (it === sub) return subOff(); if (it === cur) next(); };
  /* the pill's own words, inside the capsule while it grows or folds: they leave upwards and come back the same way */
  function ghost(dir){ const was = ph && getComputedStyle(ph), o0 = was ? was.opacity : 1, t0 = was ? was.transform : "none"; if (ph) ph.remove(); ph = null; const p = pillEl(), c = p && (dir === "out" && p.querySelector(".is-c.is-old") || p.querySelector(".is-c")); if (!c || !lv() || !pillBox()) return; const h = box(p); ph = document.createElement("div"); ph.className = "is-ph" + (p.classList.contains("up") && !c.classList.contains("is-old") ? " up" : ""); ph.setAttribute("aria-hidden", "true"); ph.style.cssText = `width:${h.w}px;height:${h.h}px`; const k = c.cloneNode(true); k.className = "is-c"; k.querySelectorAll("[id]").forEach(e => e.removeAttribute("id")); ph.append(k); MAIN.view.append(ph); const me = ph, out = dir === "out";
    const a = FLOW.go(me, out ? [{ transform: t0, opacity: o0 }, { transform: "translateY(-14px)", opacity: 0 }] : [{ transform: "translateY(-14px)", opacity: 0 }, { transform: "none", opacity: 1 }], "glide", out ? { duration: 110, easing: "ease-in", fill: "forwards" } : { delay: 60 }); if (out) { if (a) a.finished.catch(() => {}).then(() => { me.remove(); if (ph === me) ph = null; }); else me.remove(); } }
  function next(){ if (cur) clearTimeout(cur.t); const n = wait.shift(); if (n) return open(n); fold(); }
  function fold(){
    if (!cur && !folding && T.hidden) return; const was = cur, mine = T.contains(document.activeElement); cur = null; folding = true; MAIN.still(); light(MAIN.g, 0); const n = MAIN.in, h = home(), p = pillBox(); T.dataset.tone = p && pillEl().classList.contains("up") ? "up" : "";
    const end = () => { if (!folding) return; folding = false; if (T.contains(document.activeElement)) mineBack(); T.hidden = true; dim(MAIN); away(false); if (ph) ph.remove(); ph = null; MAIN.view.querySelectorAll(".is-old").forEach(o => o.remove()); const c = MAIN.in; if (was && was.notice || c.classList.contains("sh-bar") || c.classList.contains("pk")) c.replaceChildren(), c.classList.remove("sh-bar", "pk"); layer(MAIN); paint(); }, mineBack = () => { const b = pillEl(); if (b && pillBox()) b.focus({ preventScroll: true }); };
    if (mine) mineBack(); if (!lv()) { return end(); } if (lv() === 1) { const a = FLOW.go(T, [{ opacity: 1 }, { opacity: 0 }], "snap", {}); return a ? void a.finished.catch(() => {}).then(end) : end(); }
    FLOW.go(n, [{ transform: "none", opacity: 1 }, { transform: "translateY(12px)", opacity: 0 }], "snap", { duration: 120, easing: "ease-in", fill: "forwards" }); if (p) ghost("in"); else dim(MAIN, true); MAIN.to(h, FOLD, end);
  }
  /* the second capsule: an answer to what you just did, while the first one is still being read. It drops out from behind it */
  function bud(it){
    const again = !SIDE.el.hidden && !SIDE.leaving; SIDE.leaving = false; if (sub) clearTimeout(sub.t); sub = it; it.born = Date.now(); SIDE.el.hidden = false; dim(SIDE); layer(SIDE); const n = fill(SIDE, it), a = { r: MAIN.V.r.to, y: MAIN.V.y.to, w: MAIN.V.w.to, h: MAIN.V.h.to }, W = innerWidth / Z(), s = size(n, phone() ? W - 24 : 420, 380), to = { r: phone() ? W / 2 + s.w / 2 : a.r, y: a.y + a.h + 7, w: s.w, h: s.h }; SIDE.el.classList.toggle("mid", phone()); if (phone()) n.style.marginLeft = -s.w / 2 + "px";
    if (!again) { SIDE.set({ r: phone() ? W / 2 + 40 : a.r - 6, y: a.y + a.h - 34, w: 80, h: 30 }); } SIDE.to(to, OPEN); SIDE.ignite(); FLOW.go(n, [{ transform: "translateY(12px)", opacity: 0 }, { transform: "none", opacity: 1 }], "glide", { delay: 60 }); if (lv()) inside(n); it.end = Date.now() + it.ms; ends(it); SIDE.drain(() => cl((it.end - Date.now()) / it.ms, 0, 1));
  }
  function subOff(){ if (!sub) return; clearTimeout(sub.t); sub = null; SIDE.still(); light(SIDE.g, 0); SIDE.leaving = true; const end = () => { if (!SIDE.leaving) return; SIDE.leaving = false; SIDE.el.hidden = true; dim(SIDE); layer(SIDE); }; if (lv() < 2) return end(); const o = { r: SIDE.V.r.to - (phone() ? SIDE.V.w.to / 2 - 40 : 6), y: MAIN.V.y.to + Math.max(0, MAIN.V.h.to - 34), w: 80, h: 30 }; FLOW.go(SIDE.in, [{ opacity: 1 }, { opacity: 0 }], "snap", { duration: 90, fill: "forwards" }); dim(SIDE, true); SIDE.to(o, FOLD, end); }

  /* how long it stays: what toast() always gave it, and longer when there's more to read or something went wrong */
  const life = (m, ann) => { const read = 1000 + m.length * 52; return ann ? cl(read, 4600, 7000) : cl(Math.max(read, BAD.test(m) ? 3000 : 0), 1900, 6000); };
  function say(m, ann, o = {}){
    m = String(m == null ? "" : m); if (!m) return; const it = { m, ann: !!ann, btn: o.btn, fn: o.fn, act: o.act, ms: o.ms || life(m, ann) + (o.btn ? 1600 : 0), tone: /^Win saved|to your mains/.test(m) ? "gold" : BAD.test(m) ? "bad" : "" };
    if (!cur || cur.peek) return open(it);
    if (cur.m === m && !cur.notice) { it.btn = it.btn || cur.btn; clearTimeout(cur.t); return open(it); }
    if (!ann) return cur.ann || cur.notice ? bud(it) : (clearTimeout(cur.t), open(it));
    if (wait.some(x => x.m === m)) return; const age = Date.now() - cur.born;
    if (cur.notice) { const c = cur; clearTimeout(c.t); if (!c.fold) wait.push(c); return open(it); } /* the notice comes back afterwards, or is already the gold pill */
    wait.push(it); if (wait.length > 4) wait.shift(); cur.end = Math.min(cur.end, Date.now() + Math.max(0, (cur.ann ? 3200 : 1200) - age)); if (!cur.left) ends(cur);
  }
  /* the update notice and other things that stay until you've dealt with them. fold: it becomes the gold pill by itself after a while */
  function notice(m, btn, act, f){
    const old = cur && cur.notice ? cur : null, q = wait.findIndex(x => x.notice); if (q >= 0) wait.splice(q, 1); if (!m) { if (old) next(); return; }
    const it = { m, btn, act, notice: true, fold: !!f, ms: f ? (btn ? 9000 : 5000) : 0, run: !btn && !f && WORK.test(m), tone: btn ? "gold" : BAD.test(m) ? "bad" : "" }; if (window.announce && !(old && old.m === m)) announce(m);
    if (old && old.m === m && old.btn === btn) return; if (cur && !old && !cur.peek) { wait.push(it); return; } if (old) clearTimeout(old.t); open(it);
  }

  /* reading takes as long as it takes: the clock stands still while the mouse is on it or a button in it has focus. A tap folds it away */
  const hold = (C, on) => { const it = C === MAIN ? cur : sub; if (!it || !it.ms) return; if (on && !it.left) { it.left = Math.max(1, it.end - Date.now()); clearTimeout(it.t); } else if (!on && it.left) { it.end = Date.now() + Math.max(900, it.left); it.left = 0; ends(it); } };
  for (const C of [MAIN, SIDE]) { const el = C.el; el.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") hold(C, true); }); el.addEventListener("pointerleave", e => { if (e.pointerType === "mouse" && !el.contains(document.activeElement)) hold(C, false); }); el.addEventListener("focusin", () => hold(C, true)); el.addEventListener("focusout", e => { if (!el.contains(e.relatedTarget)) hold(C, false); });
    el.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); C === MAIN ? next() : subOff(); } });
    el.addEventListener("click", e => { const it = C === MAIN ? cur : sub; if (!it) return; const b = e.target.closest(".is-b,.sh-x"); if (b && b.classList.contains("is-b")) { if (it.fn) { C === MAIN ? next() : subOff(); it.fn(); } return; } /* the update's own buttons are handled where the update is */ if (b) return next(); if (it.peek) { go2game(); return; } if (it.notice && !it.fold) return;
      const x = e.clientX, y = e.clientY; C === MAIN ? next() : subOff(); const pe = T.style.pointerEvents; T.style.pointerEvents = "none"; const under = document.elementFromPoint(x, y); T.style.pointerEvents = pe; const s = under && under.closest(".bar .search"); if (s) { const i = s.querySelector("input"); if (i) i.focus(); } }); } /* you were after the search box behind it */

  /* ----- the pill at rest ----- */
  let U = null, OLD = "", ref = null, tick = 0, kind = "", stopLap = null; const mmss = s => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  const LIVE = ["find", "found", "pick", "load", "live"], isPlay = l => l.state === "game" && !l.over;
  function now(){ const l = ref && ref.live, p = l && l.on ? l.phase : null; if (l && l.on && isPlay(l) && game.me) return "live"; if (l && l.on) { if (["GameStart", "InProgress", "Reconnect"].includes(p) && ["waiting", "loading"].includes(l.state) || l.state === "loading") return "load"; if (p === "ChampSelect") return "pick"; if (p === "ReadyCheck") return "found"; if (p === "Matchmaking") return "find"; } if (U) return U.btn ? "up" : "busy"; if (!navigator.onLine) return "off"; return "rest"; }
  /* your next buy in a few characters, and in two lines */
  function buy(){ let x = null; try { x = liveShop(game.me); } catch {} if (!x) return null; const P = liveShopParts(x), n = x.done ? null : x.open ? x.open.first && x.open.first[0] || x.item : liveShopPic(x), left = x.fb && !x.can ? x.left - x.money : x.goalLeft, can = x.open || x.can || x.full && x.sell || !x.fb && x.main && x.main.length; return { n, P, s: x.done ? "Done" : x.open ? "Start" : x.full && x.sell ? "Sell" : can ? "Buy" : gG(left), can: !!can }; }
  const obj = () => { try { const x = objSoon(Infinity); return x && x.s > 0 ? x : null; } catch { return null; } };
  const WORDS = { find: "Finding a match", found: "Match found", pick: "Champion select", load: "Loading in", off: "Offline" };
  const itemOf = n => { try { return n ? itemIco(n, 20) : ""; } catch { return ""; } };
  function html(k){ if (k === "live") { const b = buy(), o = obj(); return { k: `live|${b ? b.n : ""}|${b && b.can ? 1 : 0}|${o ? o.l : ""}`, h: `<span class="pt lv${b && b.can ? " can" : ""}">${b ? `${itemOf(b.n)}<b class="gl">${esc(b.s)}</b>` : `<i class="is-d"></i><b>In game</b>`}${o ? `<i class="sp"></i><span class="ob"><svg viewBox="0 0 24 24"><path d="${HEX}"/><path class="y" d="${HEX}" pathLength="100"/></svg><b class="ot"></b></span>` : ""}</span>` }; }
    const w = WORDS[k] || (k === "up" ? U.act === "restart" ? "Restart to update" : "Update ready" : k === "busy" ? "Updating…" : `Patch ${META.patch}`), m = k === "busy" || k === "up" && U.act === "restart" ? ACT.dl(U) /* the ring that fills while it downloads */ : k === "find" ? mark("work") : k === "found" ? mark("ok") : k === "up" ? '<svg class="dn" viewBox="0 0 24 24"><path d="M12 4v11M7 10.500l5 5 5-5M5 20h14"/></svg>' : '<i class="is-d"></i>'; return { k: k + "|" + w, h: `${m}<span class="pt">${esc(w)}</span>` }; }
  /* the figures that change by themselves */
  function figures(){ const p = pillEl(); if (kind !== "live" || !p) return; const o = obj(), b = buy(), g = p.querySelector(".gl"), t = p.querySelector(".ot"), c = `${b ? b.n : ""}|${b && b.can ? 1 : 0}|${o ? o.l : ""}`; if (p._h && p._h !== "live|" + c) return paint(); if (g && b && g.textContent !== b.s) FLOW.roll(g, b.s);
    if (t && o) { const s = mmss(o.s); if (t.textContent !== s) t.textContent = s; const y = p.querySelector(".ob .y"); y.style.strokeDashoffset = (100 - cl(o.s / 300, 0, 1) * 100).toFixed(1); p.querySelector(".ob").classList.toggle("near", o.s <= 60); }
    if (cur && cur.peek) { const h = peekHTML(), n = MAIN.in; if (n._h !== h) { n._h = h; const w = n.style.width; n.innerHTML = h; n.style.width = w; } } }
  function paint(){
    const p = pillEl(); if (!p || typeof META === "undefined" || !META) return; const k = now(), was = kind, d = html(k); kind = k; if (!p._g || p._g.parentNode !== p) { p._h = null; p.classList.add("isle-p"); p.innerHTML = GLASS + `<span class="is-c"></span>`; p._g = p.firstChild; if (!p._ro) p._ro = new ResizeObserver(() => { if (p.offsetWidth) paintGlass(p._g, p.offsetWidth, p.offsetHeight, false); }).observe(p); } /* the shape follows the button's real size */
    const c = p.querySelector(".is-c"); if (p._h !== d.k) { const first = !p._h, w0 = p.offsetWidth, swap = !first && w0 && lv() === 2 && !p.classList.contains("is-away"), old = swap && was !== k ? c.cloneNode(true) : null; p._h = d.k; c.innerHTML = d.h; figures();
      if (swap) { p.style.width = ""; const w1 = p.offsetWidth; if (Math.abs(w1 - w0) > 1) grow(p, w0, w1); if (old) { old.className = "is-c is-old"; old.setAttribute("aria-hidden", "true"); p.append(old); const a = FLOW.go(old, [{ transform: "none", opacity: 1 }, { transform: "translateY(-14px)", opacity: 0 }], "snap", { duration: 110, easing: "ease-in", fill: "forwards" }); a ? a.finished.catch(() => {}).then(() => old.remove()) : old.remove(); FLOW.go(c, [{ transform: "translateY(14px)", opacity: 0 }, { transform: "none", opacity: 1 }], "glide", { delay: 40 }); } }
      const w = c.querySelector(".is-m.work"); if (w && lv() === 2) FLOW.loop(w, t => { w.querySelector(".y").style.strokeDashoffset = (-t / 1.5 % 1 * 100).toFixed(1); }, 60); const y = c.querySelector(".is-m.ok .y"); if (y && swap) FLOW.draw(y, "glide", { delay: 160 }); }
    else figures();
    p.classList.toggle("up", k === "up"); p.classList.toggle("busy", k === "busy"); p.classList.toggle("old", !!OLD && k === "rest"); p.classList.toggle("lit", LIVE.includes(k)); p.dataset.kind = k;
    const b = k === "live" && buy(), o = k === "live" && obj(), say = k === "up" ? `${U.text} Show the update` : k === "busy" ? `${U.text} Open Settings` : k === "live" ? `${b ? `${b.P.label}: ${b.P.head}. ` : ""}${o ? `${o.l} is the next objective. ` : ""}Open the In game tab` : LIVE.includes(k) ? `${WORDS[k]}. Open the In game tab` : k === "off" ? "You're offline. Everything in Rift still works. Open Settings" : OLD ? `${OLD} Open Settings and press Check for updates.` : `Patch ${META.patch}, up to date. Open Settings and updates`;
    if (p.getAttribute("aria-label") !== say) p.setAttribute("aria-label", say); const tt = k === "live" ? "" : k === "rest" && !OLD ? `Patch ${META.patch}. Rift is up to date. Open Settings and updates` : say; if (p.title !== tt) p.title = tt;
    /* the light goes round the edge while a match is coming or on: once round, then a rest */
    const lit = ["pick", "load", "live"].includes(k); if (lit && !stopLap) { let hid = false; p._g.classList.add("run"); stopLap = FLOW.loop(p._g, t => { const q = t % (kind === "live" ? 9 : 4.2) / 2.2, off = q > 1; if (off && hid) return; hid = off; p._g.classList.toggle("hush", off); lap(p._g, off ? 0 : q < .5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2); }, 60); } else if (!lit && stopLap) { stopLap(); stopLap = null; p._g.classList.remove("run"); }
    if (k === "live" && !tick) tick = setInterval(() => { if (!document.hidden) figures(); }, 1000); else if (k !== "live" && tick) { clearInterval(tick); tick = 0; if (cur && cur.peek) next(); }
  }
  /* the pill changes width on a spring too: only its own box, for a third of a second */
  let growing = null; function grow(p, a, b){ const was = growing; let x = was ? was.x : a, v = was ? was.v : 0; if (was) was.stop(); let last = FLOW.now(); const me = growing = {}; p.style.width = x.toFixed(1) + "px"; me.stop = FLOW.job(t => { const dt = cl((t - last) / 1000, .001, .034), w = 2 * Math.PI / .36; last = t; for (let n = Math.ceil(dt / .004), h = dt / n; n--;) { v += (-w * w * (x - b) - 1.6 * w * v) * h; x += v * h; } me.x = x; me.v = v; if (Math.abs(x - b) < .3 && Math.abs(v) < 8 || lv() < 2) { p.style.width = ""; if (growing === me) growing = null; return false; } p.style.width = x.toFixed(1) + "px"; }); }

  /* ----- in a match: rest the mouse on it (or press and hold) for two lines, tap it for the In game tab ----- */
  const peekHTML = () => { const b = buy(), o = obj(); let pic = ""; try { pic = b && b.n ? itemIco(b.n, 34) : b ? champPic(byId[game.me], 34) : ""; } catch {} return `${pic}<span class="pk-l"><span class="l1">${b ? `<b>${esc(b.P.head)}</b> <small>${esc(b.P.sub)}</small>` : `<b>Following your match</b>`}</span>${o ? `<span class="l2">${esc(o.l)} in <b>${mmss(o.s)}</b></span>` : `<span class="l2">No objective timer running</span>`}</span>`; };
  let peekT = 0, noPeek = false; const peek = touch => { clearTimeout(peekT); if (kind !== "live" || cur || noPeek || !pillBox()) return; open({ peek: true, m: "", html: peekHTML }); if (touch) peekT = setTimeout(() => { if (cur && cur.peek) next(); }, 4500); };
  const go2game = () => { noPeek = true; clearTimeout(peekT); if (mode !== "game") { go("game"); document.getElementById("panelWrap").scrollTop = 0; } if (cur && cur.peek) next(); };
  document.addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; const p = pillEl(), on = !!p && p.contains(e.target); if (cur && cur.peek) { if (!T.contains(e.target) && !on) next(); return; } if (!on) { noPeek = false; clearTimeout(peekT); peekT = 0; } else if (kind === "live" && !cur && !noPeek && !peekT && (e.movementX || e.movementY)) peekT = setTimeout(() => { peekT = 0; peek(); }, 160); }, { passive: true });
  document.addEventListener("pointerleave", () => { if (cur && cur.peek) next(); });
  let held = 0, long = false; document.addEventListener("pointerdown", e => { const p = pillEl(); long = false; if (cur && cur.peek && !T.contains(e.target)) next(); if (e.pointerType === "mouse" || !p || !p.contains(e.target) || kind !== "live") return; held = setTimeout(() => { long = true; peek(true); }, 380); }, { passive: true }); for (const ev of ["pointerup", "pointercancel"]) document.addEventListener(ev, () => clearTimeout(held), { passive: true });
  document.addEventListener("contextmenu", e => { if (kind === "live" && e.target.closest && e.target.closest("#patch")) e.preventDefault(); });
  document.addEventListener("focusin", e => { if (e.target.id === "patch" && kind === "live" && e.target.matches(":focus-visible")) peek(); }); document.addEventListener("focusout", e => { if (e.target.id === "patch" && cur && cur.peek) next(); });
  document.addEventListener("click", e => { const p = e.target.closest && e.target.closest("#patch"); if (!p) return; if (LIVE.includes(kind)) { e.preventDefault(); e.stopImmediatePropagation(); if (!long) go2game(); } else if (kind === "up") { e.preventDefault(); e.stopImmediatePropagation(); const key = p.matches(":focus-visible"); notice(U.text, U.btn, U.act, true); if (key) { const b = MAIN.in.querySelector(".is-b"); if (b) b.focus({ preventScroll: true }); } } long = false; }, true);

  let rz = 0; const again = () => { if (!cur) { if (folding) MAIN.set(home()); return; } const n = MAIN.in, to = place(n); T.classList.toggle("mid", phone()); n.style.marginLeft = phone() ? -to.w / 2 + "px" : ""; MAIN.top = phone(); MAIN.set(to); if (sub) { clearTimeout(sub.t); subOff(); } }; addEventListener("resize", () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(again); });
  addEventListener("online", paint); addEventListener("offline", paint);
  { const m = T.hidden ? "" : T.textContent; T.hidden = true; if (m) setTimeout(() => say(m), 0); }
  toast = (m, ann, o) => { if (window.announce) announce(m); say(m, ann, o); }; paint();
  return { say, notice, paint, up(u, old, r){ U = u || null; OLD = old || ""; ref = r || ref; paint(); }, live(){ paint(); }, get now(){ return cur ? cur.m || "peek" : ""; }, get kind(){ return kind; }, MAIN, SIDE, fold: next };
})();
