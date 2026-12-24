# ---- The hall (Rift 3.0): the Champions tab's stage, its art cards, the champion page's hero, the top bar and the type. Runs after flow.py, so its styles come last
import json
FACES = json.load(open(ROOT + '/build/hall_faces.json')) # where each portrait sits in its painting, found by source/tools/hall_faces.py: [x, y, size, card's x, card's y, card's width], pixels of a 1280 x 720 picture
rep('/* Hash routes: #Ahri opens', rd('flow-hall.js').replace('/*FACES*/{}', json.dumps(FACES, separators=(',', ':'))) + '/* Hash routes: #Ahri opens')
k = h.index('</style>\n', h.index('data-rift-css')); h = h[:k] + rd('flow-hall.css') + h[k:]
# the stage goes above My mains and holds them; the patch note about your mains moves out from between the two
rep('    <section class="favs" id="favsec" aria-labelledby="fav-h">', '    <div class="hall" id="hall">\n    <section class="hs" id="hs" aria-label="Champion on show" hidden></section>\n    <section class="favs" id="favsec" aria-labelledby="fav-h">')
rep('      <div class="pchg-slot" id="pchgF"></div>\n      <div id="favs"></div>\n    </section>', '      <div id="favs"></div>\n    </section>\n    </div>\n    <div class="pchg-slot" id="pchgF"></div>')
# a champion's page: the whole painting behind the name (the small strip was cut from its middle), a bigger portrait, and the length of the name so long ones still fit on a line
rep('<header class="hero">${splashImg(c.id)}\n      <div class="hero-actions">', '<header class="hero hh" style="${HALL.at(c.id)}">${HALL.art(c.id)}\n      <div class="hero-actions">')
rep('<div class="hero-in">${champPic(c, 76)}<div><h2>${esc(c.n)}</h2>', '<div class="hero-in">${HALL.face(c, 104)}<div><h2 style="--n:${c.n.length}">${esc(c.n)}</h2>')
# art cards carry their own light, so the lamp leaves them alone; and the portrait flies to and from the face in the painting
rep('const LIT = ".card-btn,', 'const LIT = ".card:not(.hc) > .card-btn,')
rep('const cardOf = id => { const l =', 'const cardOf = id => { const st = typeof HALL !== "undefined" && HALL.seat(id); if (st) return st; const l =')
rep('FLOW.go(el, [{ transform: "scale(1.09)" }, { transform: "none" }], "pop"); glint(el, 0, 520);', 'const hc = el.closest(".hc,.hs"); if (hc) HALL.land(hc); else { FLOW.go(el, [{ transform: "scale(1.09)" }, { transform: "none" }], "pop"); glint(el, 0, 520); }')
# the page now starts at the top of the window, behind the bar, so the name has that much less way to go before the tabs pin
rep('s.setProperty("--nm-h", px(H.offsetHeight));', 's.setProperty("--nm-h", px(H.offsetHeight - (parseFloat(getComputedStyle(t).top) || 0)));')
rep('rad = parseFloat(getComputedStyle(el).borderRadius) || 11', 'rad = el.closest(".hc,.hs") ? card.width * .18 : parseFloat(getComputedStyle(el).borderRadius) || 11')
# the page used to be cut to a smaller and smaller window round its portrait; now all but the portrait dissolves, and the portrait's own path is untouched
k0 = h.index(", clipPath: `inset(${k(T - oy)}"); k1 = h.index("})` }); G.push(", k0) + len("})`"); h = h[:k0] + h[k1:]
rep('wrap.classList.add("pg-go"); if (hand)', 'wrap.classList.add("pg-go"); HALL.melt(ms); if (hand)')
rep('[{ opacity: hand ? hand.dim : .8 }, { opacity: 0 }], { duration: ms, easing: "ease-in", fill: "both" }', '[{ opacity: hand ? hand.dim : .92 }, { opacity: 0 }], { duration: ms, easing: "ease-in-out", fill: "both" }')
# a :has() on the body or on the wall is worked out again after every change inside it, and with paintings in 173 cards that is the whole page. The same rules ask for a class instead (set in flow-hall.js)
i0 = h.index("data-rift-css"); i1 = h.rfind("</style>", 0, h.index("<script>\n/* this page's own"))
css = h[i0:i1]
for a, b in [(':not(:has(.card.big))', ':not(.bigs.bigs)'), ('.grid:has(.card.big)', '.grid.bigs.bigs'), ('body[data-view="sheet"]:has(.stabs.stuck)', 'body.pinned.pinned[data-view="sheet"]'), ('body:has(.stabs.stuck)', 'body.pinned.pinned'), ('body:has(#info:not([hidden]) [role="dialog"]),body:has(#scan:not([hidden]) [role="dialog"])', 'body.dlg.dlg.dlg'), ('.card-btn:has(> .soul-halo)', '.card-btn')]:
    if a not in css: sys.exit('EDIT FAILED: ' + a)
    css = css.replace(a, b)
if 'body:has(' in css: sys.exit('EDIT FAILED: a :has() on the body')
h = h[:i0] + css + h[i1:]
rep('t.classList.toggle("stuck", (y - off <= top + 1 || y < b) && ((w && w.scrollTop > 0) || scrollY > 0)); } };', 't.classList.toggle("stuck", (y - off <= top + 1 || y < b) && ((w && w.scrollTop > 0) || scrollY > 0)); } document.body.classList.toggle("pinned", !!document.querySelector("#panel .stabs.stuck")); };')
# stepping back from one champion to another: the new page takes the old one's place, without the list showing through for a moment
rep('if (wide() || lv() === 1) run(wrap, [{ opacity: 0 }, { opacity: 1 }], { duration: 180 }); else run(wrap,', 'if (was.current) {} else if (wide() || lv() === 1) run(wrap, [{ opacity: 0 }, { opacity: 1 }], { duration: 180 }); else run(wrap,')
# a rune is a picture with an explanation: its name, the part before the colon, is what a screen reader says
rep('if (n) e.setAttribute("aria-label", n); }', 'const m = n || (e.dataset.gx || "").split(":")[0]; if (m) e.setAttribute("aria-label", m); }')
# cards round a landing place make room, but never the card it lands in: a face high in a tall card is far enough from its middle to have counted as a neighbour, and the card slid away from under the portrait
rep('.map(([e, q]) => ({ e, dx: q.x - r.x, dy: q.y - r.y }))', '.filter(([, q]) => Math.abs(q.x - r.x) > q.width / 2 || Math.abs(q.y - r.y) > q.height / 2).map(([e, q]) => ({ e, dx: q.x - r.x, dy: q.y - r.y }))')
# the first champion you opened and closed was still written down as the step before the next one, so the second never flew home: closing it turns that step into the list
rep('const was = current; current = null; history.replaceState(null, "", location.pathname + location.search); renderAll(); keyFocus(was); }, hand)', 'const was = current; current = null; steps[histAt] = ""; history.replaceState(null, "", location.pathname + location.search); renderAll(); keyFocus(was); }, hand)')

# ----- reads before writes, so a press never works the page out twice -----
# the world: where the page stands is read before the new place is written on the root (ENGINE may do this in its own file, then there is nothing to change)
h = h.replace('mark(); base(); weatherOf();', 'base(); mark(); weatherOf();')
# the champion's name, measured in one go
rep('fs = parseFloat(getComputedStyle(h).fontSize), s = wrap.style; s.setProperty("--nm-x", px(x - 134)); s.setProperty("--nm-y", px(y + h.offsetHeight / 2 - H.offsetHeight - t.offsetHeight / 2)); s.setProperty("--nm-s", (fs / 21).toFixed(3)); s.setProperty("--nm-h", px(H.offsetHeight - (parseFloat(getComputedStyle(t).top) || 0)));', 'fs = parseFloat(getComputedStyle(h).fontSize), s = wrap.style, V = { "--nm-x": px(x - 134), "--nm-y": px(y + h.offsetHeight / 2 - H.offsetHeight - t.offsetHeight / 2), "--nm-s": (fs / 21).toFixed(3), "--nm-h": px(H.offsetHeight - (parseFloat(getComputedStyle(t).top) || 0)) }; for (const k in V) if (s.getPropertyValue(k) !== V[k]) s.setProperty(k, V[k]);')
# opening a page puts it at its top before the page is told it is a page; route() does it for a new champion anyway
rep('{ document.body.dataset.view = v; if (v === "sheet") wrap.scrollTop = 0; }', '{ document.body.dataset.view = v; }')
# the root's colours, realm picture and place come from three systems within one press. Every write there makes the browser work the whole page out again, so they are written together, once, as soon as the press has run: in the same picture as the page itself, not in the one after it
rep('const norm = t => String(t).toLowerCase()', """const ROOTS = (() => { let q = null; const go = () => { const l = q; q = null; const R = document.documentElement; for (const [k, v] of l) { if (k === "place") { if (R.dataset.place !== v) R.dataset.place = v; } else if (v == null) R.style.removeProperty(k); else if (R.style.getPropertyValue(k) !== v) R.style.setProperty(k, v); } }, put = (k, v) => { if (!q) { q = new Map(); queueMicrotask(go); } q.set(k, v); }; return { setProperty: (k, v) => put(k, String(v)), removeProperty: k => put(k, null), place: p => put("place", p) }; })();
const norm = t => String(t).toLowerCase()""")
for a, b in [('worn = s ? id : null; const S = R.style;', 'worn = s ? id : null; const S = ROOTS;'), ('R.dataset.place = p; if (!files)', 'ROOTS.place(p); if (!files)')]:
    if a not in h: print('hall.py: not found, left as it is:', a)
    h = h.replace(a, b)

# a closed page was kept in memory until the browser had an idle moment, which never comes while you open one champion after another: the idle job now runs within a second, sees its page is gone and lets go
rep('if (j < 30) requestIdleCallback(f); }; requestIdleCallback(f); };', 'if (j < 30) requestIdleCallback(f, { timeout: 700 }); }; requestIdleCallback(f, { timeout: 700 }); };')

# ----- lane icons of Rift's own, all cut from the seam: one 2 px line, square ends, no frame. Top is a ridge, Jungle a crack that branches, Mid the bolt itself, Bot two waves going down (two play there), Support an open hold round a shard -----
_i = lambda d: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="miter" stroke-linecap="square" aria-hidden="true"><path d="' + d + '"/></svg>'
_a = h.index("const ROLE_SVG = {"); _b = h.index("};", _a)
h = h[:_a] + "const ROLE_SVG = {\n" + ",\n".join("  %s:'%s'" % (k, _i(d)) for k, d in [
  ("All", "M12 3.500 20.500 12 12 20.500 3.500 12z"),
  ("Top", "M3 18.500 9.500 6l4 7.500L16 10l5 8.500"),
  ("Jungle", "M12 21v-7L5.500 7.500V4M12 14l6.500-6.500V4M12 9V4"),
  ("Mid", "M15 3 7.500 12.500h9L9 21"),
  ("Bot", "M4 5l8 7 8-7M4 12.500l8 7 8-7"),
  ("Support", "M4 10.500c0 5.500 3.500 9 8 9s8-3.500 8-9M12 3.500l3.500 4.500-3.500 4.500L8.500 8z")]) + "\n" + h[_b:]
# ----- the hexagon stays in the logo only: rings are a shard, marks and boxes are a tile with one cut corner, like the plates -----
rep('<polygon points="50,3 91,26.500 91,73.500 50,97 9,73.500 9,26.500" fill="none" stroke="currentColor" stroke-width="3.500"/>', '<polygon points="50,4 96,50 50,96 4,50" fill="none" stroke="currentColor" stroke-width="3"/>')
_hx = "M12 2.500 20.200 7.250v9.500L12 21.500 3.800 16.750v-9.500z"
if not h.count(_hx): sys.exit('EDIT FAILED: hexagon paths %d' % h.count(_hx))
h = h.replace(_hx, "M4 4h16v11.500L15.500 20H4z")
import re as _re
h = _re.sub(r'(\.rkb-e\{[^{}]*?)?clip-path:polygon\(50% 0,(?:9[46]|100)% 25%,(?:9[46]|100)% 75%,50% 100%,[046]%? 75%,[046]%? 25%\)', lambda m: m.group(0) if m.group(1) else 'clip-path:polygon(0 0,100% 0,100% 70%,70% 100%,0 100%)', h)
# pills belong to nobody: chips and buttons are square cut like every plate. Meters and sliding tracks keep their round ends
h = _re.sub(r'(\n[^{}\n]*\{[^{}]*?)border-radius:999px', lambda m: m.group(0) if 'dmgbar' in m.group(1) or '.sw{' in m.group(1) else m.group(1) + 'border-radius:3px', h)
# an item explained: name and price, a line for each stat, then why it is in the build
rep('pop.textContent = t; pop.dataset.for = key;', 'pop.innerHTML = itemPop(t, btn) || esc(t); pop.dataset.for = key;')
rep('function showGloss(btn){', """function itemPop(t, e){ const n = t.split(" · ")[0], m = A && A.itemMeta[n], base = m && itemTip(n); if (!m || !t.startsWith(base)) return ""; const rest = t.slice(base.length).replace(/^[ ·.]+/, ""), st = m.s ? m.s.split(/,\\s*|\\s+(?=\\d+(?:\\.\\d+)?%?\\s+[A-Z])/).filter(Boolean) : [], why = e.closest("#panel") && e.closest(".lineup,.plan,.strip,.sit,.rt-forge,.odd") && ITEM_WHY[n];
  return `<span class="ip-h">${itemIco(n, 34)}<strong>${esc(n)}</strong><b>${m.g ? m.g.toLocaleString() + "g" : "free"}</b></span>${st.length ? `<span class="ip-s">${st.map(x => { const k = x.match(/^(\\S*\\d\\S*)\\s+(.*)$/); return k ? `<span><b>${esc(k[1])}</b> ${esc(k[2])}</span>` : `<span>${esc(x)}</span>`; }).join("")}</span>` : m.t ? `<span class="ip-w">${esc(m.t)}</span>` : ""}${rest ? `<span class="ip-w">${esc(rest)}</span>` : ""}${why ? `<span class="ip-w"><em>Why it's in this build</em>${esc(why)}</span>` : ""}`; }
function showGloss(btn){""")
# the name keeps its left edge while it shrinks into the tab row: it only moves up. The tabs step aside for it
rep('to{transform:none}}@keyframes pgon', 'to{transform:translateX(var(--nm-x,0px))}}@keyframes pgon')

# the patch button and the messages that grow out of it: the same plate with one cut corner, not a stretched hexagon
rep('const A = top ? [[(x0 + x1) / 2, y0], [x1 - cx, y0], [x1, y0 + ch], [x1, y1 - ch], [x1 - cx, y1], [(x0 + x1) / 2, y1]] : [[x1, m], [x1, y0 + ch], [x1 - cx, y0], [x0 + cx, y0], [x0, y0 + ch], [x0, m]];\n    const B = top ? A.map(([x, y]) => [x0 + x1 - x, y]) : A.map(([x, y]) => [x, y0 + y1 - y]), g = l => l.map(p => p.map(f)); const a = half(g(A), 5), b = half(g(B), 5); ', 'const c = Math.min(9, (y1 - y0) / 3), A = top ? [[(x0 + x1) / 2, y0], [x1, y0], [x1, y1 - c], [x1 - c, y1], [(x0 + x1) / 2, y1]] : [[x1, m], [x1, y0], [x0, y0], [x0, m]], B = top ? [[(x0 + x1) / 2, y0], [x0, y0], [x0, y1], [(x0 + x1) / 2, y1]] : [[x1, m], [x1, y1 - c], [x1 - c, y1], [x0, y1], [x0, m]], g = l => l.map(p => p.map(f)); const a = half(g(A), 3), b = half(g(B), 3); ')

# ----- a rule that starts at the body and ends at a bare tag ("body[data-view] .hero img") makes the browser work out every img, span, svg and button on the page again whenever the body's mark changes, so at every press.
# The same marks also stand on the panel and on the team section, and those rules start there: the same weight, only their own elements -----
rep('document.body.dataset.tab = mode; document.body.dataset.q =', 'document.body.dataset.tab = mode; for (const e of [document.getElementById("panelWrap"), document.getElementById("gamesec")]) if (e && e.dataset.pt !== mode) e.dataset.pt = mode; document.body.dataset.q =')
rep('if (document.body.dataset.view !== v) { document.body.dataset.view = v; }', 'for (const e of [document.getElementById("panelWrap"), document.getElementById("gamesec")]) if (e && e.dataset.pv !== v) e.dataset.pv = v; if (document.body.dataset.view !== v) { document.body.dataset.view = v; }')
_near = 0
def _scope(m):
    global _near
    s = m.group(0); sel = s[:-1]; tail = _re.sub(r':(?:not|has)\((?:[^()]|\([^()]*\))*\)', '', sel).rstrip()
    if not _re.search(r'(?:^|[\s>+~(,])(?:img|h2|h3|svg|span|button)(?:::?[\w-]+(?:\([^()]*\))?|\)|,[\w ]+)*$', tail): return s
    n = _re.sub(r'body\[data-view="(sheet|split)"\](?= (?:#panel|\.hero|\.sheet-cols|\.panel)\b)', r'div[data-pv="\1"]', sel)
    n = _re.sub(r'body\[data-tab="game"\](?= #panel\b)', 'div[data-pt="game"]', n)
    n = n.replace('body[data-tab="game"][data-view="list"] #gamesec', 'section#gamesec[data-pt="game"][data-pv="list"]')
    _near += n != sel; return n + s[-1]
_a, _b = h.index('<style'), h.rindex('</style>')
h = h[:_a] + _re.sub(r'(?:[^{},()]|\((?:[^(){}]|\((?:[^(){}]|\([^(){}]*\))*\))*\))*body\[data-(?:view|tab)(?:[^{},()]|\((?:[^(){}]|\((?:[^(){}]|\([^(){}]*\))*\))*\))*[{,]', _scope, h[_a:_b]) + h[_b:]
if _near < 14: sys.exit('EDIT FAILED: rules moved from the body to the panel: %d' % _near)
