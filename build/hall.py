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
