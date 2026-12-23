# ---- Rite (Dec 23): the big moments (source/src/flow-rite.js). These are the few places where the page itself is written differently: larger art, and boxes that hold a picture
# runes: one stage for the page and the sentence about it, the keystone large
rep('return `<div class="rp">\n', 'return `<div class="rp-w"><div class="rp">\n')
rep("so this page is matched to the build by Rift.\"}</p>`;", "so this page is matched to the build by Rift.\"}</p></div>`;")
rep('${runeIco(r, kind === "ks" ? 38 : 30)}', '${runeIco(r, kind === "ks" ? r === on ? 96 : 44 : r === on ? 44 : 34)}')
rep('${runeIco("perk:" + n, 28)}', '${runeIco("perk:" + n, n === v.sh[i] ? 40 : 28)}')
# what flow-rite.js plays itself, the older motion leaves alone
rep('function strike(li, k, r){ ', 'function strike(li, k, r){ if (typeof RITE !== "undefined" && RITE.has(li)) return; ')
rep('p.querySelectorAll(".rp-i.on").forEach(e => { if (r0 && r0.has(e.dataset.gx)) return;', 'p.querySelectorAll(".rp-i.on").forEach(e => { if (e.closest(".rp-w") || r0 && r0.has(e.dataset.gx)) return;')
