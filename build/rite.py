# ---- Rite (Dec 23): the big moments (source/src/flow-rite.js). These are the few places where the page itself is written differently: larger art, and boxes that hold a picture
# runes: one stage for the page and the sentence about it, the keystone large
rep('return `<div class="rp">\n', 'return `<div class="rp-w"><div class="rp">\n')
rep("so this page is matched to the build by Rift.\"}</p>`;", "so this page is matched to the build by Rift.\"}</p></div>`;")
rep('${runeIco(r, kind === "ks" ? 38 : 30)}', '${runeIco(r, kind === "ks" ? r === on ? 96 : 44 : r === on ? 44 : 34)}')
rep('${runeIco("perk:" + n, 28)}', '${runeIco("perk:" + n, n === v.sh[i] ? 40 : 28)}')
# what flow-rite.js plays itself, the older motion leaves alone
rep('function strike(li, k, r){ ', 'function strike(li, k, r){ if (typeof RITE !== "undefined" && RITE.has(li)) return; ')
rep('p.querySelectorAll(".rp-i.on").forEach(e => { if (r0 && r0.has(e.dataset.gx)) return;', 'p.querySelectorAll(".rp-i.on").forEach(e => { if (e.closest(".rp-w") || r0 && r0.has(e.dataset.gx)) return;')
# builds: the items and the finishers are one track, and every swap knows which of its places it would take
rep('return `<ol class="lineup up">${line.map(', 'return `<div class="rt-forge" style="--a:${line.length};--b:${v.lt.length}"><ol class="lineup up">${line.map(')
rep('<span class="ln">${i + 1}</span>${itemIco(n, 48)}', '<span class="ln">${i + 1}</span>${itemIco(n, 72)}')
rep('''<ol class="lineup up fin">${v.lt.map(n => `<li data-gx="${esc(itemTip(n))}">${itemIco(n, 40)}<span class="lnm">${esc(n)}</span></li>`).join("")}</ol>\n''', '''<ol class="lineup up fin">${v.lt.map(n => `<li data-gx="${esc(itemTip(n))}">${itemIco(n, 62)}<span class="lnm">${esc(n)}</span></li>`).join("")}</ol></div>\n''')
rep('const swapsHTML = v => ', '''/* the place a swap takes, only where Rift's own plan says so: in your game, as this champion, the plan has it in that place and has dropped the item this path keeps there. Otherwise nothing is marked */
const swapPlan = v => { const foes = v.id === game.me ? game.foes.map(id => byId[id]).filter(Boolean) : []; if (!foes.length) return null; try { return upgradePath(v, foes, analyze(v, foes)).filter(x => x.stage.startsWith("Item") || x.stage === "Boots").map(x => x.items[0].n); } catch { return null; } };
const swapSlot = (v, n, plan) => { const l = [v.core[0], v.b, ...v.core.slice(1), ...v.lt].filter(Boolean), k = plan && plan.length === l.length ? plan.indexOf(n) : -1; return k >= 0 && !plan.includes(l[k]) ? [k, l] : null; };
const swapsHTML = v => ''')
rep('swapsOf(v).length ? `<div class="swaps">${swapsOf(v).map(', '(plan => swapsOf(v).length ? `<div class="swaps">${swapsOf(v).map(')
rep('''.map(([w, n]) => `<div class="swap"><span class="w">If they have ${esc(w.charAt(0).toLowerCase() + w.slice(1))}</span><span class="ar" aria-hidden="true">→</span>${itemChip(n)}</div>`).join("")}</div>` : "";
const spellsHTML''', '''.map(([w, n]) => { const at = swapSlot(v, n, plan), [k, l] = at || []; return `<div class="swap"${at ? ` data-slot="${k}"` : ""}><span class="w">If they have ${esc(w.charAt(0).toLowerCase() + w.slice(1))}</span><span class="ar" aria-hidden="true">→</span>${itemChip(n)}${at ? `<span class="rt-pips" title="In your game it takes the place of ${esc(l[k])}">${l.map((_, i) => `<i${i === k ? ' class="on"' : ""}></i>`).join("")}<span class="sr">In your game it takes the place of ${esc(l[k])}</span></span>` : ""}</div>`; }).join("")}</div>` : "")(swapPlan(v));
const spellsHTML''')
# counters and duos: two faces and the light between them. --art is a champion's upright picture, or the wide one if it has none
# which cards exist and where every face is (x, y and size in the 1280 x 720 painting) is written into the page, so nothing that isn't there is ever asked for
import json as _j; _d = ROOT + '/source/data/assets/world/'; _W = _j.load(open(_d + 'world.json'))['champs'] if os.path.exists(_d + 'world.json') else {}; _H = _j.load(open(ROOT + '/build/hall_faces.json')) if os.path.exists(ROOT + '/build/hall_faces.json') else {}
_F = {k: [round(v['f'][0] * 1280), round(v['f'][1] * 720), round((_H.get(k) or [0, 0, 250])[2])] for k, v in _W.items()}; _C = sorted(f[:-5] for f in (os.listdir(_d + 'card') if os.path.isdir(_d + 'card') else []) if f.endswith('.webp')); _no = sorted(set(os.path.basename(f)[:-5] for f in os.listdir(ROOT + '/source/data/assets/cine')) - set(_C))
rep('function wrBar(wr){', 'const FACE_AT = ' + _j.dumps(_F, separators=(',', ':')) + ', NOCARD = new Set(' + _j.dumps(_no) + ');\n' + '''const artOf = id => `url(assets/${NOCARD.has(id) ? "cine" : "world/card"}/${encodeURIComponent(id)}.webp)`, cine = id => A && A.splashSet.has(id) ? `<img src="assets/cine/${encodeURIComponent(id)}.webp" alt="" decoding="async">` : "";
function wrBar(wr){''')
rep('<button class="cf-row${wr ? " haswr" : ""}" type="button" data-open="${c.id}"', '<button class="cf-row${wr ? " haswr" : ""}" type="button" data-open="${c.id}"${wr ? ` data-wr="${wr}"` : ""} style="--art:${artOf(c.id)}"')
rep('<div class="cf-list">${picks.map(row)', '<div class="cf-list" style="--foe-art:${artOf(e.id)}">${picks.map(row)')
rep('<header class="hero" style="min-height:190px">${splashImg(e.id)}', '<header class="hero rt-foe">${cine(e.id)}')
rep('<button class="dr" type="button" data-open-duo="${r.x.id}">', '<button class="dr" type="button" data-open-duo="${r.x.id}" data-a="${r.x.id}" data-b="${r.y.id}" data-wr="${r.wr}" style="--art:${artOf(r.x.id)};--foe-art:${artOf(r.y.id)}">')
rep('<button class="mur dpr${big ? " big" : ""}" type="button" data-open-duo="${x.c.id}"', '<button class="mur dpr${big ? " big" : ""}" type="button" data-open-duo="${x.c.id}" data-a="${c.id}" data-b="${x.c.id}" data-wr="${x.wr}" style="--art:${artOf(c.id)};--foe-art:${artOf(x.c.id)}"')
rep('''const PARTNER_ORDER = {''', '''/* the picture of a pair: both of them large, their number between them */
const pairArt = (a, b, wr, g) => `<div class="rt-pair" data-a="${a.id}" data-b="${b.id}" data-wr="${wr}"><span class="l">${cine(a.id)}</span><span class="r">${cine(b.id)}</span><span class="rt-num"><b>${wr.toFixed(1)}%</b><small>${esc(a.n)} + ${esc(b.n)}</small><em>${fmtG(g)} games</em></span></div>`;
const PARTNER_ORDER = {''')
rep('''<header class="hero duoh" style="min-height:120px">''', '''<header class="hero duoh rt-duo">${rows[0] ? pairArt((mine[0] || rows[0]).x, (mine[0] || rows[0]).y, (mine[0] || rows[0]).wr, (mine[0] || rows[0]).g) : ""}''')
rep('''<header class="hero" style="min-height:180px">${splashImg(c.id)}<div class="hero-in">${champPic(c, 64)}<div><div class="title" style="text-transform:none">Best partners for''', '''<header class="hero rt-duo">${main ? pairArt(c, main.rows[0].c, main.rows[0].wr, main.rows[0].g) : cine(c.id)}<div class="hero-in">${champPic(c, 64)}<div><div class="title" style="text-transform:none">Best partners for''')
# in game: a seat holds the champion's upright picture
rep('${fillPic(c)}<span class="fbadge"', '${fillPic(c)}<i class="rt-art" aria-hidden="true" style="background-image:${artOf(c.id)}"></i><span class="fbadge"')
# a champion's own matchups speak the same way as Counters
rep('<button type="button" class="mur" data-open="${o.id}" title="${esc(c.n)} wins', '<button type="button" class="mur" data-open="${o.id}" data-wr="${wr}" style="--art:${artOf(o.id)}" title="${esc(c.n)} wins')
# a keystone's name stays on one line, however long it is
rep('<span class="rp-n">${esc(on || "")}</span>', '<span class="rp-n"${kind === "ks" ? ` style="--n:${(on || "").length}"` : ""}>${esc(on || "")}</span>')

# Swiftplay unless you chose otherwise
rep('store.get("rcs.queue", "ranked") === "swift" ? "swift" : "ranked"', 'store.get("rcs.queue", "swift") === "ranked" ? "ranked" : "swift"')
# why the first one isn't the one with the highest number. Both sides of every comparison are real: games played, and how often a path or a page is taken
rep('const pairKey = (a, b)', '''const moreGames = (l, i, wr, g) => l.slice(i + 1).some(x => wr(x) > wr(l[i]) && g(l[i]) > g(x)) ? `<span class="rt-why">More games</span>` : "";
const pairKey = (a, b)''')
rep('<small>${fmtG(r.g)} games${favs.has(r.x.id) || favs.has(r.y.id) ? " · your main" : ""}</small>', '<small>${fmtG(r.g)} games${moreGames(l, i, x => x.wr, x => x.g)}${favs.has(r.x.id) || favs.has(r.y.id) ? " · your main" : ""}</small>')
rep('const row = (r, i) => `<button class="dr"', 'const row = (r, i, l) => `<button class="dr"')
rep('<small>${fmtG(x.g)} games</small></span>${wrBar(x.wr)}', '<small>${fmtG(x.g)} games${l ? moreGames(l, i, x => x.wr, x => x.g) : ""}</small></span>${wrBar(x.wr)}')
rep('const prow = (x, big) =>', 'const prow = (x, big, i, l) =>')
rep('main.rows.slice(0, 6).map(x => prow(x, true))', 'main.rows.slice(0, 6).map((x, i, l) => prow(x, true, i, l))')
rep('x.rows.slice(0, 4).map(r => prow(r, false))', 'x.rows.slice(0, 4).map((r, i, l) => prow(r, false, i, l))')
rep('picks = [...mine, ...top].map(p => ({ c: p.c, why: `${fmtG(p.x.g)} games`, wr: p.x.wr }));', 'picks = [...mine, ...top].map((p, i, l) => ({ c: p.c, why: `${fmtG(p.x.g)} games`, more: favs.has(p.c.id) ? "" : moreGames(l, i, x => x.x.wr, x => x.x.g), wr: p.x.wr }));')
rep('const row = ({ c, why, wr }) =>', 'const row = ({ c, why, wr, more }) =>')
rep('<span class="why">${esc(why)}</span></span>${favs.has(c.id)', '<span class="why">${esc(why)}${more || ""}</span></span>${favs.has(c.id)')
# plain words
rep('b.pure ? "Damage only" : b.own ? (b.off ? "Experimental" : "Rift\'s own")', 'b.pure ? "All damage" : b.own ? (b.off ? "Experimental" : "Made by Rift")')
rep('<span class="est">Damage only</span>', '<span class="est">All damage</span>')
rep('"Experimental" : "Rift\'s own path"', '"Experimental" : "Made by Rift"')
rep('const swapsOf = v =>', '''const WHEN = { "tanks": "If they have tanks", "tanky team": "If most of them are tanks", "tanky front line": "If they have tanks in front", "armor stackers": "If they build a lot of armor", "stacking armor": "If they build a lot of armor", "magic resist": "If they build magic resist", "lots of healing": "If they heal a lot", "heavy ap": "If most of their damage is magic", "heavy magic damage": "If most of their damage is magic", "heavy physical damage": "If most of their damage is physical", "burst damage": "If they can kill you in a second", "heavy burst": "If they can kill you in a second", "assassins on you": "If an assassin goes for you", "fed assassin": "If their assassin is ahead", "fed carry": "If their strongest damage dealer is ahead", "divers": "If they jump on you", "dashers": "If they dash a lot", "crit carries": "If they rely on critical hits", "auto-attackers": "If they rely on basic attacks", "hard cc on carry": "If they stun your main damage dealer", "lots of crowd control": "If they stun and slow a lot", "pick comps": "If they catch people alone", "long fights": "If fights last long", "kiting": "If they keep backing away from you", "kiting ranged": "If ranged champions keep backing away from you", "control wards on you": "If they keep finding you with Control Wards", "grievous wounds on you": "If they cut your healing" };
const whenSay = w => WHEN[w.toLowerCase()] || `If they have ${w.charAt(0).toLowerCase() + w.slice(1)}`;
const swapsOf = v =>''')
rep('<span class="w">If they have ${esc(w.charAt(0).toLowerCase() + w.slice(1))}</span>', '<span class="w">${esc(whenSay(w))}</span>')
rep('<span class="keycap" title="Basic attack">AA</span>', '<span class="keycap hit" title="Basic attack">Hit</span>')
rep('"Best for this game", best ? `For ', '"Best for this game", best ? `<span class="rt-fit">Fits their team</span><span class="sr">For ')
rep('`these ${foes.length} enemies`}` : foes.length && bestHold', '`these ${foes.length} enemies`}</span>` : foes.length && bestHold')
rep('<p class="note">${kr ? `${esc(v.k)} with', '<p class="note">${kr ? `${(st.keys || []).every(k => k[2] <= kr[2]) ? `<b>Most used.</b> ` : ""}${esc(v.k)} with')
rep('[pinned[c.id] === x.id ? "Your build" : bStat(x), ""]', '[pinned[c.id] === x.id ? "Your build" : bStat(x) + (x === l[0] && x.n && l.some(y => y.n && y.n[0] > x.n[0]) ? l.every(y => !y.n || (y.n[2] || 0) <= (x.n[2] || 0)) ? " · most used" : l.every(y => !y.n || y.n[1] <= x.n[1]) ? " · more games" : "" : ""), ""]')

# the lists that get light in their rows say so themselves, so nothing has to be marked (and laid out again) afterwards
rep('<div class="cf-list" style', '<div class="cf-list rt-own" style')
rep('<div class="drl">', '<div class="drl rt-own">', 2)
rep('return `<div class="mul">${rows.map(([n, wr, g])', 'return `<div class="mul rt-own">${rows.map(([n, wr, g])')
rep('<div class="mul">${main.rows', '<div class="mul rt-own">${main.rows', 2)
rep('<div class="mul">${x.rows', '<div class="mul rt-own">${x.rows')

# a champion's page builds only the tab you look at. The other five are made when you go there, so opening a page never waits for them
_s = h.index('<div class="sg" data-g="build">'); _e = h.index('    </div>`;\n}', _s); _t = h[_s:_e]
for _k, _n in (('build', 'runes'), ('runes', 'play'), ('play', 'lane'), ('lane', 'stats'), ('learn', None)):
    _o = '<div class="sg" data-g="%s">' % _k; _i = _t.index(_o) + len(_o); _j = _t.rindex('</div>', 0, _t.index('<div class="sg" data-g="%s">' % _n) if _n else len(_t)); _t = _t[:_i] + '${sheetTab === "%s" ? `' % _k + _t[_i:_j] + '` : ""}' + _t[_j:]
h = h[:_s] + _t + h[_e:]

# Guardian's items have no picture in Riot's data. Where the picture stands alone they get their name on a small plate, where the name stands beside it nothing, and never an empty square
rep('const itemIco = (n, d = 32) => ico("item", "itemMeta", n, d);', 'const itemIco = (n, d = 32) => A && !A.itemMeta[n] ? d < 34 ? `<span class="ico ico-0" aria-hidden="true"></span>` : `<span class="ico ico-t" style="min-width:${d}px;height:${d}px" aria-hidden="true">${esc(String(n).split(" ").pop())}</span>` : ico("item", "itemMeta", n, d);')
