/* ===== Veins: light that travels through what you chose =====
   The Aether is the world and the portals are its doors; this is the current that runs through the page itself, and only through what matters right now. Four pieces, all short, all drawn in a
   layer of their own (#veins, just under the motion layer) or on compositor-only CSS, so nothing on the page is laid out again:
   ring(rect)    light runs once round the edge of the choice you just made, in its own colour
   conduit(list) a build powers up: a spark leaves the first item and lights each one on its way to the last
   shine(el)     a champion's name catches the light once, when its page opens
   scan(dir)     a soft beam crosses the page when you move between its tabs, the way you moved
   The turning sigil behind the main rune tree is CSS (flow-veins.css); its drawing is made here once. */
const VEIN = (() => {
  const run = FX.run, rect = FX.rect, seen = FX.seen, full = () => FLOW.lv() === 2 && !FX.soft, GOLD = "#E9D29B", TEAL = "#7FF5EA", $ = q => document.querySelector(q), glass = document.createElement("div"), layer = () => glass; glass.id = "veins"; glass.setAttribute("aria-hidden", "true"); document.getElementById("fx").before(glass);

  /* ----- the sigil: Rift's own mark, rings, a hexagon and twelve small signs made from three strokes each ----- */
  { const P = (r, a) => [100 + r * Math.cos(a), 100 + r * Math.sin(a)].map(v => v.toFixed(1)).join(" "), T = Math.PI / 6, hex = (r, o = 0) => "M" + [0, 1, 2, 3, 4, 5].map(i => P(r, (i * 2 + o) * T)).join("L") + "Z", ring = r => `<circle cx="100" cy="100" r="${r}"/>`;
    const SIGN = ["M-4 6V-6L4 0M4-6V6", "M-5-5 5 5M-5 5 0 0V-7", "M0-7V7M-5-2 0-7 5-2", "M-5 6 0-6 5 6M-3 1H3", "M-5-6H5L-5 6H5", "M0-7 5 0 0 7-5 0Z"], signs = Array.from({ length: 12 }, (_, i) => `<path transform="translate(${P(80, i * T + T / 2)}) rotate(${i * 30 + 105})" d="${SIGN[i % 6]}"/>`).join(""), ticks = Array.from({ length: 48 }, (_, i) => `M${P(i % 4 ? 93 : 90, i * T / 4)}L${P(96, i * T / 4)}`).join("");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="#fff" stroke-width="1.3">${ring(97)}${ring(88)}${ring(71)}<path d="${ticks}"/>${signs}<path d="${hex(70)}"/><path d="${hex(70, 1)}" opacity=".55"/><path d="${hex(44)}M${[0, 1, 2, 3, 4, 5].map(i => P(44, i * 2 * T) + "L" + P(70, i * 2 * T)).join("M")}"/>${ring(26)}<path d="M112 79 88 121M100 74 122.5 87V113L100 126 77.5 113V87Z"/></svg>`; document.documentElement.style.setProperty("--sigil", `url("data:image/svg+xml,${encodeURIComponent(svg)}")`); }

  const add = (cls, css) => { const e = document.createElement("i"); e.className = "vn " + cls; e.style.cssText = css; layer().append(e); return e; }, box = (r, g = 0) => `left:${r.left - g}px;top:${r.top - g}px;width:${r.width + 2 * g}px;height:${r.height + 2 * g}px;`, over = (e, a) => { a ? a.finished.catch(() => {}).then(() => e.remove()) : e.remove(); };
  /* the page moved under it: what was drawn for the old place goes at once */
  addEventListener("scroll", () => { if (glass.firstChild) glass.textContent = ""; }, { passive: true, capture: true });

  function ring(r, o = {}){ if (!full() || !r || !seen(r)) return; const col = o.col || GOLD, e = add("vn-ring", box(r, 1) + `--c:${col};border-radius:${o.round || "10px"}`), n = document.createElement("b"), d = Math.hypot(r.width, r.height) + 8; n.style.cssText = `width:${d}px;height:${d}px;margin:${-d / 2}px`; e.append(n); const ms = o.ms || 760, a0 = o.from == null ? -90 : o.from;
    run(n, [{ transform: `rotate(${a0}deg)` }, { transform: `rotate(${a0 + 400}deg)` }], { duration: ms, easing: "cubic-bezier(.35,.1,.3,1)", fill: "both" }); over(e, run(e, [{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .62 }, { opacity: 0 }], { duration: ms, easing: "linear", fill: "both" })); }
  const flash = (r, col, at = 0) => { const e = add("vn-lit", box(r, 2) + `--c:${col}`); over(e, run(e, [{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 0 }], { duration: 460, delay: at, easing: "ease-out", fill: "both" })); };
  const spark = (x0, x1, y, col, at, ms) => { const w = Math.min(54, Math.abs(x1 - x0) * .8), e = add("vn-spark", `left:${x0}px;top:${y - 1.5}px;width:${w}px;--c:${col}`); over(e, run(e, [{ transform: `translateX(${-w * .6}px) scaleX(.3)`, opacity: 0 }, { opacity: 1, offset: .25 }, { opacity: 1, offset: .8 }, { transform: `translateX(${x1 - x0 - w * .7}px) scaleX(1)`, opacity: 0 }], { duration: ms, delay: at, easing: "cubic-bezier(.4,.1,.5,1)", fill: "both" })); };

  function conduit(l){ if (!full()) return; const R = [...l.querySelectorAll("li .ico")].map(rect); let at = 0; for (let i = 0; i < R.length; i++) { const a = R[i], b = R[i + 1]; if (!a || !seen(a)) continue; flash(a, i === R.length - 1 ? "#FFF1CC" : GOLD, at); if (b && Math.abs(a.y - b.y) < 6) { spark(a.left + a.width + 3, b.left - 3, a.y, GOLD, at + 60, 190); at += 175; } else at += 90; }
    const z = R[R.length - 1]; if (z && seen(z) && typeof AETHER !== "undefined") setTimeout(() => { if (l.isConnected && !document.hidden) AETHER.wave(z.x, z.y, .55, GOLD); }, at); }
  function shine(el){ if (!full() || !el || !seen(rect(el))) return; el.classList.add("vn-name"); const a = run(el, [{ backgroundPosition: "90% 0,0 0" }, { backgroundPosition: "14% 0,0 0" }], { duration: 1100, easing: "cubic-bezier(.35,.1,.45,1)", fill: "both" }), end = () => el.classList.remove("vn-name"); a ? a.finished.catch(() => {}).then(end) : end(); }
  function scan(dir, col){ if (!full()) return; const c = $("#panel .sheet-cols") || $("#panel"), r = rect(c); if (!r) return; const top = Math.max(0, r.top), h = innerHeight - top; if (h < 80) return; const e = add("vn-scan", `left:${r.left}px;top:${top}px;width:${r.width}px;height:${h}px;--c:${col || TEAL}`), b = document.createElement("b"); e.append(b); const x = r.width + 260; over(e, run(b, [{ transform: `translateX(${dir > 0 ? x : -260}px) skewX(-24deg)` }, { transform: `translateX(${dir > 0 ? -260 : x}px) skewX(-24deg)` }], { duration: 520, easing: "cubic-bezier(.4,.1,.3,1)", fill: "both" })); }

  /* ----- when they run. A page of a champion, or another build on it, has just been drawn ----- */
  let last = "", who = "", t = 0;
  function look(){ t = 0; if (!full()) return; if (document.querySelector("#fx .cx,#fx .pt-tab")) { t = setTimeout(look, 90); return; } const id = mode === "champ" ? current : null;
    if (id !== who) { who = id; glass.textContent = ""; if (id) { const h = $("#panel .hero:not(.versus) h2"), p = $("#panel .hero-in > .pic"); shine(h); if (p && seen(rect(p))) ring(rect(p), { round: getComputedStyle(p.querySelector(".pic") || p).borderRadius, col: getComputedStyle(document.documentElement).getPropertyValue("--ae-a").trim() || TEAL, ms: 980 }); } }
    const l = [...document.querySelectorAll("#panel .lineup.up:not(.fin)")].find(e => seen(rect(e))), k = l ? (id || mode) + [...l.querySelectorAll(".lnm")].map(e => e.textContent).join() : ""; if (k && k !== last) setTimeout(() => { if (l.isConnected && seen(rect(l))) conduit(l); }, 240); last = k || (id ? last : ""); }
  const soon = () => { if (!t) t = setTimeout(look, 60); }; new MutationObserver(soon).observe(document.getElementById("panel"), { childList: true, subtree: true }); new MutationObserver(soon).observe(document.getElementById("panelWrap"), { attributes: true, attributeFilter: ["data-open"] });

  /* one of a few: whatever has just become the chosen one gets its light. The main tabs have their portals and the page tabs their beam */
  const PICK = ".btabs button,#roles button,.mainschip,.ezmode,.seg button,.vd-alt button,.sum,.lvl button,[data-duotab],[data-look]", colour = b => b.matches("#roles button") && getComputedStyle(b).getPropertyValue("--rc").trim() || (b.matches(".ezmode,[data-look]") ? TEAL : GOLD);
  addEventListener("click", e => { if (!full()) return; const b = e.target.closest && e.target.closest("button"); if (b && b.matches(PICK) && b.getAttribute("aria-pressed") !== "true") { const k = MICRO.keyOf(b); requestAnimationFrame(() => requestAnimationFrame(() => { const n = MICRO.find(k); if (n && n.getAttribute("aria-pressed") === "true") ring(rect(n), { col: colour(n), round: getComputedStyle(n).borderRadius }); })); return; }
    const s = e.target.closest && e.target.closest("summary"); if (s && !s.parentElement.open) { const r = rect(s); if (r && seen(r)) spark(r.left, r.left + r.width, r.top + r.height, TEAL, 0, 420); } }, true);
  { const f = FX.tabIn; FX.tabIn = function (dir){ const r = f.apply(this, arguments); scan(Math.sign(dir) || 1); return r; }; }

  return { ring, conduit, shine, scan };
})();
