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
