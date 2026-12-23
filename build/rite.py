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
rep('<button type="button" class="mur" data-open="${o.id}" title="${esc(c.n)} wins', '<button type="button" class="mur" data-open="${o.id}" data-wr="${wr}" style="--art:${artOf(c.id)};--foe-art:${artOf(o.id)}" title="${esc(c.n)} wins')
# a keystone's name stays on one line, however long it is
rep('<span class="rp-n">${esc(on || "")}</span>', '<span class="rp-n"${kind === "ks" ? ` style="--n:${(on || "").length}"` : ""}>${esc(on || "")}</span>')
