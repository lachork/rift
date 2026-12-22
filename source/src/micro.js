/* ===== Small moments =====
   What a control does in the quarter second after you press it: a star fills, a label rolls to "Copied", a bought item drops into its place in the build.
   Rules: the press has already done its job before anything moves; nothing here ever waits, blocks a tap or shifts the page; only what you pressed (or what really
   changed) moves; one feel for all of them, gold for kept and teal for working. Light motion keeps the short ones, Off shows the new state with no movement.
   It listens to the whole page instead of to each button, so a redraw or new markup can't break it: a control that isn't there is simply skipped.
   Others may call: MICRO.done(button, "Copied"), MICRO.loading(button, "Checking") which returns stop(), MICRO.flip(el), MICRO.pop(el), MICRO.tick(el), MICRO.count(el, from, to) */
const MICRO = (() => {
  const run = FX.run, lv = FX.lv, rect = FX.rect, OUT = "cubic-bezier(.16,1,.3,1)", SET = "cubic-bezier(.3,1.45,.5,1)", GOLD = "#E9D29B", vis = e => !!e && FX.seen(rect(e));
  const TICK = '<svg class="mc-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>';
  /* the loading mark: the logo's hexagon and cut, with a spark of light running round the edge */
  const HEXP = "M12 2.500 20.200 7.250v9.500L12 21.500 3.800 16.750v-9.500z", MARK = `<svg class="mc-i mc-hex" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="${HEXP}" opacity=".28"/><path class="go" d="${HEXP}" pathLength="100"/><path d="M9 15 15 9" stroke="#E9D29B" stroke-linecap="round"/></svg>`;

  /* ----- the building blocks ----- */
  const pop = (el, k = 1) => el && lv() && run(el, lv() === 2 ? [{ transform: `scale(${1 - .1 * k})` }, { transform: `scale(${1 + .06 * k})`, offset: .5 }, { transform: "none" }] : [{ transform: "scale(.96)" }, { transform: "none" }], { duration: lv() === 2 ? 220 : 140, easing: "ease-out" });
  /* lines draw themselves, the way you'd tick a box */
  function tick(el, delay = 0){ if (!el || !lv()) return; el.querySelectorAll("path").forEach(p => { let n = 0; try { n = p.getTotalLength(); } catch {} if (n) run(p, [{ strokeDasharray: n, strokeDashoffset: n, opacity: 0 }, { opacity: 1, offset: .12 }, { strokeDasharray: n, strokeDashoffset: 0, opacity: 1 }], { duration: 230, delay, easing: "cubic-bezier(.5,0,.2,1)" }); }); }
  /* one thing changed: it turns over once, quietly */
  const flip = el => { if (!el || !lv() || !vis(el)) return; run(el, lv() === 2 ? [{ transform: "perspective(260px) rotateY(-88deg)", opacity: .2 }, { transform: "perspective(260px) rotateY(12deg)", opacity: 1, offset: .7 }, { transform: "none", opacity: 1 }] : [{ opacity: .2 }, { opacity: 1 }], { duration: lv() === 2 ? 320 : 180, easing: OUT }); };
  const turn = (el, deg, ms = 260) => el && lv() === 2 && run(el, [{ transform: `rotate(${deg}deg)` }, { transform: "none" }], { duration: ms, easing: OUT });
  const sparks = (r, n = 6) => { if (lv() !== 2 || !FX.seen(r)) return; for (let i = 0; i < n; i++) { const a = -.785 + i / n * 6.283, d = r.width * .62; FX.spawn("mc-sp", `left:${r.x}px;top:${r.y}px`, [{ transform: `rotate(${a}rad) translateX(${d * .55}px) scaleX(.3)`, opacity: 1 }, { transform: `rotate(${a}rad) translateX(${d * 1.15}px) scaleX(1)`, opacity: 1, offset: .5 }, { transform: `rotate(${a}rad) translateX(${d * 1.5}px) scaleX(.2)`, opacity: 0 }], { duration: 340, delay: 90 }); } };
  /* a whole number runs up to its new value. The real one is always what's left, whatever interrupts it */
  const nums = new WeakMap();
  function count(el, from, to, ms = 480){ if (!el) return; const me = {}, end = String(to); nums.set(el, me); el.textContent = end; if (lv() < 2 || !(Math.abs(to - from) > 0) || !vis(el)) return; let now = end; const t0 = performance.now(), mine = () => nums.get(el) === me && el.isConnected && el.textContent === now, set = v => { el.textContent = now = v; };
    const f = t => { if (!mine()) return; const k = Math.min(1, Math.max(0, (t - t0) / ms)); set(k < 1 ? String(Math.round(from + (to - from) * (1 - (1 - k) ** 3))) : end); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); setTimeout(() => { if (mine()) set(end); }, ms + 80); }

  /* ----- a button's other face: the label rolls away and "Copied" (or a loading mark) rolls in, then back. It is laid over the button, so the button keeps its size,
     its own text and what screen readers say; a redraw simply drops it ----- */
  const faces = new Map(), bare = t => { const i = document.createElement("i"); i.dataset.t = t; return i; };
  function clear(b){ const f = faces.get(b); if (!f) return; faces.delete(b); clearTimeout(f.t); f.o.remove(); b.classList.remove("mc-h"); }
  function face(b, icon, label){
    clear(b); for (const x of [...faces.keys()]) if (!x.isConnected) clear(x);
    const cs = getComputedStyle(b), o = document.createElement("span"), row = c => { const r = document.createElement("span"); r.className = "mc-r " + c; r.style.padding = cs.padding; r.style.gap = cs.columnGap === "normal" ? "6px" : cs.columnGap; o.append(r); return r; }; o.className = "mc-f"; o.setAttribute("aria-hidden", "true");
    /* solid, whatever the button is made of, or its own icon would show through */ o.style.background = `${cs.backgroundImage === "none" ? `linear-gradient(${cs.backgroundColor},${cs.backgroundColor})` : cs.backgroundImage},#0A1830`;
    const a = row("a"), z = row("z"); for (const n of b.childNodes) if (n.nodeType === 3) { if (n.data.trim()) a.append(bare(n.data.trim())); } else if (n.nodeType === 1) a.append(n.cloneNode(true));
    z.innerHTML = icon; if (label) z.append(bare(label)); if (cs.position === "static") b.classList.add("mc-h"); b.append(o); if (z.scrollWidth > o.clientWidth + 1) z.classList.add("slim"); /* no room for the word: the mark alone */
    const f = { o, a, z, t: 0 }; faces.set(b, f); roll(f, 1); return f;
  }
  function roll(f, dir){ const L = lv(); f.z.style.transform = dir > 0 ? "none" : ""; f.a.style.transform = dir > 0 ? "translateY(-100%)" : "none"; if (!L) return null; const q = { duration: L === 2 ? 220 : 120, easing: OUT }, up = L === 2 ? ["translateY(0)", "translateY(-100%)"] : ["none", "none"], dn = L === 2 ? ["translateY(100%)", "translateY(0)"] : ["none", "none"]; if (dir < 0) { up.reverse(); dn.reverse(); }
    run(f.a, [{ transform: up[0], opacity: dir > 0 ? 1 : 0 }, { transform: up[1], opacity: dir > 0 ? 0 : 1 }], q); return run(f.z, [{ transform: dn[0], opacity: dir > 0 ? 0 : 1 }, { transform: dn[1], opacity: dir > 0 ? 1 : 0 }], q); }
  function back(b, f){ if (faces.get(b) !== f) return; const a = roll(f, -1); if (!a) { clear(b); return; } a.finished.catch(() => {}).then(() => { if (faces.get(b) === f) clear(b); }); }
  function done(b, label = "Done", ms = 1300){ if (!b || !b.isConnected) return; const f = face(b, TICK, label); f.z.classList.add("ok"); tick(f.z, 90); f.t = setTimeout(() => back(b, f), ms); }
  /* while something is really being fetched. The mark runs only while the window is in view (micro.css) */
  function loading(b, label){ if (!b || !b.isConnected) return () => {}; const f = face(b, MARK, label); let over = false; return () => { if (over) return; over = true; back(b, f); }; }

  /* ----- which control does what. Each rule may look at the page before the press is handled; the second half runs just before the next frame is drawn ----- */
  const on = b => b.getAttribute("aria-pressed") === "true", icon = b => b.querySelector("svg"), picked = box => box && box.querySelector('[aria-pressed="true"]');
  const slot = n => [...document.querySelectorAll("#panel .lineup li")].find(li => vis(li) && (li.querySelector(".lnm") || {}).textContent === n);
  const RULES = [
    ["[data-star]", null, b => { const s = icon(b); if (!on(b)) { pop(s, 1.6); return; } if (lv() === 2) run(s, [{ transform: "scale(.3) rotate(-72deg)" }, { transform: "scale(1.28) rotate(9deg)", offset: .55 }, { transform: "none" }], { duration: 340, easing: "ease-out" }); else pop(s); sparks(rect(b)); }],
    /* the bookmark dips and fills */
    ["[data-pinb]", null, b => { const s = icon(b); if (!on(b) || lv() < 2) { pop(s); return; } run(s, [{ transform: "translateY(-5px)" }, { transform: "translateY(3px)", offset: .55 }, { transform: "none" }], { duration: 300, easing: "ease-out" }); s.querySelectorAll("path").forEach(p => run(p, [{ fillOpacity: 0 }, { fillOpacity: 1 }], { duration: 200, delay: 100 })); }],
    ["[data-savegame]", null, b => done(b, "Saved")],
    /* one of a few: the highlight reaches across to the new choice */
    [".seg button", b => ({ i: [...document.querySelectorAll(".seg")].indexOf(b.closest(".seg")), r: rect(picked(b.closest(".seg"))) }), (b, w) => { const e = picked(document.querySelectorAll(".seg")[w.i]); if (e) FX.pill(e, "::before", w.r); }],
    ["#roles [data-role],[data-easy]", null, b => pop(icon(b), 1.8)],
    ["[data-sortwr]", null, b => turn(icon(b), -180)],
    ["#random", null, b => lv() === 2 && run(icon(b), [{ transform: "none" }, { transform: "translateY(-6px) rotate(200deg)", offset: .45 }, { transform: "translateY(0) rotate(360deg)" }], { duration: 340, easing: "ease-out" })],
    ["[data-plan]", null, b => { if (on(b)) tick(icon(b)); pop(b); }],
    ["[data-timer]", null, b => pop(b, .4)], ["[data-bkgold],[data-bkstep],[data-clk]", null, b => pop(b, .5)],
    /* play and pause turn into each other */
    [".cv-b[data-cvp]", null, b => { const s = icon(b); if (lv() === 2) run(s, [{ transform: "scale(.55) rotate(-50deg)", opacity: .35 }, { transform: "none", opacity: 1 }], { duration: 180, easing: SET }); }],
    /* the switch: its knob stretches across, then settles */
    [".live-cta", b => ({ on: b.getAttribute("aria-checked") === "true" }), (b, w) => { const s = b.querySelector(".sw"), now = b.getAttribute("aria-checked") === "true"; if (!s || now === w.on || lv() < 2) return; const [x, y] = now ? [0, 18] : [18, 0]; run(s, [{ transform: `translateX(${x}px)` }, { transform: "translateX(9px) scaleX(1.55) scaleY(.92)", offset: .42 }, { transform: `translateX(${y}px)` }], { duration: 280, easing: "ease-out", pseudoElement: "::after" }); }],
    /* "I bought this": the item drops into its place in the build and is ticked off */
    ["[data-havebuy]", b => ({ n: b.dataset.havebuy, on: on(b), r: rect(b) }), (b, w) => { if (on(b) && !w.on) tick(icon(b)); const li = slot(w.n), ic = li && li.querySelector(".ico"), t = rect(ic); if (!t) return; if (w.on || !on(b) || lv() < 2 || !FX.seen(w.r)) { pop(ic); return; } drop(ic, w.r, t); }]
  ];
  function drop(ic, from, to){ const d = 340, k = ic.closest("li"), z = rect(k).width / (k.offsetWidth || 1), w = ic.offsetWidth * z, h = ic.offsetHeight * z, c = ic.cloneNode(true), e = FX.spawn("mc-drop", `left:${to.x - w / 2}px;top:${to.y - h / 2}px`, null, null, "<span></span>"), y = e.firstChild; c.style.zoom = z; y.append(c); run(ic, [{ opacity: 0 }, { opacity: 0 }], { duration: d });
    /* up and over, then a short fall into place: sideways and up-down run on different curves */
    run(e, [{ transform: `translateX(${from.x - to.x}px)` }, { transform: "none" }], { duration: d, easing: "cubic-bezier(.3,.5,.3,1)", fill: "both" }); run(y, [{ transform: `translateY(${from.y - to.y}px) scale(.45)`, opacity: 0 }, { opacity: 1, offset: .2 }, { transform: "translateY(-26px) scale(1.1)", opacity: 1, offset: .64, easing: "cubic-bezier(.5,0,.9,.5)" }, { transform: "none", opacity: 1 }], { duration: d, easing: "cubic-bezier(.3,.6,.4,1)", fill: "both" }).finished.then(() => { e.remove(); if (ic.isConnected) pop(ic, 1.3); }, () => e.remove()); }

  let last = null; const key = b => b.id ? "#" + CSS.escape(b.id) : (a => a ? `[${a.name}="${CSS.escape(a.value)}"]` : null)([...b.attributes].find(x => x.name.startsWith("data-")));
  /* the control you pressed, or the one that took its place when the page was redrawn */
  const again = x => { if (x.b.isConnected && rect(x.b)) return x.b; if (!x.k || !x.r) return null; let best = null, d = 1e6; for (const e of document.querySelectorAll((x.box ? "#" + x.box + " " : "") + x.k)) { const r = rect(e), q = r ? Math.hypot(r.x - x.r.x, r.y - x.r.y) : 1e9; if (q < d) { d = q; best = e; } } return best; };
  addEventListener("click", e => { const b = e.target.closest && e.target.closest("button"); if (!b) return; const x = last = { b, k: key(b), r: rect(b), box: (b.closest("#grid,#favs,#recent,#roles,#panel,#info,#gamessec") || {}).id, t: performance.now() }, R = RULES.filter(([q]) => b.matches(q)); if (!R.length || document.hidden) return;
    const was = R.map(r => r[1] ? r[1](b) : null); requestAnimationFrame(() => { const n = again(x); if (n) R.forEach((r, i) => { try { r[2](n, was[i]); } catch {} }); }); }, true);
  /* called by copyText once something is really on the clipboard */
  const copied = () => { if (!last || performance.now() - last.t > 1500) return; const b = again(last); if (b) done(b, "Copied"); };

  /* the games tab: when games are added while you look at it, the total runs up to its new value */
  { let saved = null; const draw = renderGames, box = () => { const s = [...document.querySelectorAll("#gamessec .gm-sum .stt")].find(e => (e.querySelector("span") || {}).textContent === "Games saved"); return s && s.querySelector("b"); };
    renderGames = function () { draw(); if (mode !== "games") { saved = null; return; } const b = box(), n = b ? +b.textContent : 0, was = saved; saved = n; if (b && was != null && n > was) { count(b, was, n); pop(b, .6); } }; }
  /* the very first load on a slow connection */
  setTimeout(() => { const c = document.getElementById("count"); if (c && !CHAMPS.length && /^Loading/.test(c.textContent)) c.insertAdjacentHTML("afterbegin", MARK); });
  return { done, loading, flip, pop, tick, count, copied, MARK };
})();
