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
rep('const swapsHTML = v => ', '''/* the place a swap would take: the item it can't be owned with, your boots if it is a pair of boots, or else the last one you'd buy */
const swapSlot = (v, n) => { const l = [v.core[0], v.b, ...v.core.slice(1), ...v.lt].filter(Boolean); if (v.b && A && A.itemMeta[n] && (A.itemMeta[n].c || []).includes("Boots")) return [l.indexOf(v.b), l]; for (let i = l.length - 1; i > 0; i--) if (l[i] !== v.b && CALC.legal(l.filter((_, k) => k !== i), n)) return [i, l]; return [l.length - 1, l]; };
const swapsHTML = v => ''')
rep('''.map(([w, n]) => `<div class="swap"><span class="w">If they have ${esc(w.charAt(0).toLowerCase() + w.slice(1))}</span><span class="ar" aria-hidden="true">→</span>${itemChip(n)}</div>`).join("")}</div>` : "";
const spellsHTML''', '''.map(([w, n]) => { const [k, l] = swapSlot(v, n); return `<div class="swap" data-slot="${k}"><span class="w">If they have ${esc(w.charAt(0).toLowerCase() + w.slice(1))}</span><span class="ar" aria-hidden="true">→</span>${itemChip(n)}<span class="rt-pips" title="Takes the place of ${esc(l[k])}">${l.map((_, i) => `<i${i === k ? ' class="on"' : ""}></i>`).join("")}<span class="sr">Takes the place of ${esc(l[k])}</span></span></div>`; }).join("")}</div>` : "";
const spellsHTML''')
# counters and duos: two faces and the light between them. --art is a champion's upright picture, with the wide one under it until that has loaded
rep('function wrBar(wr){', '''const artOf = id => `url(assets/world/card/${encodeURIComponent(id)}.webp),url(assets/cine/${encodeURIComponent(id)}.webp)`, cine = id => A && A.splashSet.has(id) ? `<img src="assets/cine/${encodeURIComponent(id)}.webp" alt="" decoding="async">` : "";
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
