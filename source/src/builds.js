/* the sites count patches their own way (16.23); Rift shows the official number (26.23) everywhere */
const pfix = p => String(p == null ? "" : p).replace(/^16\./, "26.");
/* ===== Build library (builds.json) and ranked numbers (stats.json) =====
   builds.json: ranked builds first (b[0] is the default), then Rift's own paths (own:1), designed from the champion's kit and never given a number. stats.json: only numbers read from ranked data.
   Both load on their own, so either can be updated without touching this page. rcs.bpin keeps the build you saved as yours, per champion. */
let BLD = null, STAT = null;
let pinned = store.get("rcs.bpin", {}); if (!pinned || typeof pinned !== "object" || Array.isArray(pinned)) pinned = {};
const selB = {}, VIEWS = new Map();
const PERK_ROWS = [["Adaptive Force","Attack Speed","Ability Haste"],["Adaptive Force","Move Speed","Health Scaling"],["Health","Tenacity and Slow Resist","Health Scaling"]];
const PERK_SHORT = { "Tenacity and Slow Resist": "Tenacity", "Health Scaling": "Scaling health", "Health": "Flat health" };
const perkName = n => PERK_SHORT[n] || n;
const legacyB = c => ({ id: "std", label: "Standard", type: "std", core: c.core, lt: c.lt, k: c.k, p: c.p, t: c.t, sp: c.sp, sh: null, s: c.s, ss: c.ss, st: c.st, b: c.b, q: c.q });
/* ----- the six item slots, and what each lane's quest does to them -----
   Support: the support item keeps one slot for good, so boots and four items are left. Control Wards have a slot of their own.
   Everyone else: boots and five items, six in all. Rift never plans more than the slots you have.
   Every list in Rift is cut to this. Items that no longer fit stay on the build as b.or, shown as "Also good". */
const itemRoom = (r, boots) => r === "Support" ? (boots ? 4 : 5) : boots ? 5 : 6; /* six slots, five for a support (the support item keeps one) */
function fitB(b, r){
  if (b.room === r) return b; const n = itemRoom(r, b.b) - b.core.length, all = [...(b.lt || []), ...(b.or || [])];
  b.lt = all.slice(0, n); b.or = all.slice(n); b.room = r; return b;
}
const SLOT_NOTE = { Support: "Your support item keeps one of your six slots, so this is five. Control Wards have their own.", Mid: "Finish your lane quest and your boots upgrade for free." };
const buildsOf = c => { const l = (BLD && BLD.c && BLD.c[c.n] && BLD.c[c.n].b) || [c.leg || (c.leg = legacyB(c))]; for (const b of l) fitB(b, c.home || c.r); return l; };
const defB = c => { const l = buildsOf(c); return l.find(b => b.id === pinned[c.id]) || l[0]; };
const shownB = c => buildsOf(c).find(b => b.id === selB[c.id]) || defB(c);
/* a champion with one build's items, runes and skills laid over it; everything that plans a game reads this */
/* your saved build: if this patch changed one of its items, say what changed and what it means. It never calls the build outdated; you decide */
function savedNews(v){
  const p = CHG && Array.isArray(CHG.patches) && CHG.patches.find(x => pnum(x.p) === curP()); if (!p || !p.items) return "";
  const its = new Set([...(v.st || []), v.b, ...(v.core || []), ...(v.lt || [])].filter(Boolean)), hit = Object.entries(p.items).filter(([n]) => its.has(n)); if (!hit.length) return "";
  const word = t => ({ buff: "buffed", nerf: "nerfed", adjust: "changed", fix: "fixed" })[t] || "changed";
  return `<div class="bnews" role="note"><strong>Patch ${esc(p.p)} changed ${hit.length === 1 ? "an item" : `${hit.length} items`} in your build</strong>${hit.map(([n, x]) => `<p><b>${esc(n)}</b> was ${word(x.t)}: ${esc(x.what || "")} ${esc(x.means || "")}</p>`).join("")}</div>`;
}
function viewOf(c, b){
  if (b.view) return b.view;
  const k = c.id + ":" + b.id; let v = VIEWS.get(k);
  if (!v) { v = { ...c, pure: b.pure, core: b.core, lt: b.lt, or: b.or, k: b.k, p: b.p, t: b.t, sp: b.sp, sh: b.sh, s: b.s, ss: b.ss, st: b.st, b: b.b, q: b.q || c.q, bid: b.id, blabel: b.label, btype: b.type, bown: !!b.own }; if (A) { gateView(c, v); v.sit = sitFor(c, v); VIEWS.set(k, v); } }
  return v;
}
/* the item gate on a ready-made path: an item that fails (not in this patch, can't be owned with another, doesn't fit the champion)
   is taken out and the next "also good" item that passes takes its place, so the path keeps its slots */
function gateView(c, v){
  const n = v.core.length + v.lt.length, g = GATE.check(c, [...v.core, ...v.lt], { have: v.b ? [v.b] : [], anchor: v.core, pure: !!v.pure }); if (!g.dropped.length) return v;
  const l = g.list; for (const x of [...(v.or || []), ...((FILL || {})[kindOf(c)] || [])]) { if (l.length >= n) break; if (GATE.ok(c, [...l, v.b].filter(Boolean), x, { pure: !!v.pure })) l.push(x); }
  const k = Math.min(3, l.length); v.core = l.slice(0, k); v.lt = l.slice(k); v.or = (v.or || []).filter(x => !l.includes(x)); v.gated = g.dropped; return v;
}
const SIT_LABEL = { AP: "heavy magic damage", AD: "heavy physical damage", HEAL: "lots of healing", TANK: "tanks", BURST: "burst damage", CC: "lots of crowd control", DIVE: "divers", CRIT: "crit carries", AA: "auto-attackers" };
/* situational swaps: the champion's own list, or, for a build of a different kind, the swaps that kind of build uses */
function sitFor(c, v){
  if (v.pure) return [];
  const base = buildsOf(c)[0], kd = kindOf(v);
  const own = v.bid === base.id || kindOf({ ...c, core: base.core }) === kd ? c.sit.filter(([, n]) => !v.core.includes(n)) : [];
  const seen = new Set(own.map(x => x[1])), ts = new Set(own.map(([w]) => SIT_T[w.toLowerCase()]));
  for (const t of ["TANK", "HEAL", "AP", "BURST", "AD", "CC"]) { if (own.length >= 4) break; const n = (GEN[kd] || {})[t];
    if (!n || ts.has(t) || seen.has(n) || v.core.includes(n)) continue; own.push([SIT_LABEL[t], n]); seen.add(n); ts.add(t); }
  return own.filter(([, n]) => GATE.ok(v, [], n)).slice(0, 4); /* a swap replaces an item, so only its own checks apply */
}
const TYPE_ICO = { crit: "Infinity Edge", lethality: "Youmuu's Ghostblade", onhit: "Guinsoo's Rageblade", bruiser: "Black Cleaver", ap: "Rabadon's Deathcap", tank: "Sunfire Aegis", enchanter: "Moonstone Renewer" };
const bStat = b => b.n ? `<b class="${b.n[1] < 300 ? "few" : ""}">${b.n[0].toFixed(1)}%</b> wins` : b.fun ? "For fun" : b.pure ? "Damage only" : b.own ? (b.off ? "Experimental" : "Rift's own") : "Estimate";
/* the item that tells a path apart: the first one the other paths don't share */
const pathIco = (l, b) => { const o = new Set(l.filter(x => x !== b).flatMap(x => x.core)); return b.core.find(n => !o.has(n)) || TYPE_ICO[b.type] || b.core[0]; };
/* where a build's number comes from, in one honest line */
function bSource(b){
  if (b.pure === "shot") return `<span class="est">All damage</span> Items picked for one burst: Q, the attack right after it, and what they set off. Worked out by Rift, so there's no win rate.`;
  if (b.pure) return `<span class="est">Damage only</span> ${b.pure === "burst" ? "Ability power and magic pen. A few of these items bring mana or haste along, because only three have neither." : "Attack speed and damage, with no health, armor, healing or haste" + (b.pure === "apspeed" ? " beyond the little that Nashor's Tooth brings" : "") + "."} Worked out by Rift, so there's no win rate.`;
  if (b.own) return `<span class="est">${b.off ? "Experimental" : "Rift's own path"}</span> Built from how the abilities and items work together, not from what's popular, so there's no win rate${b.off ? ". It changes what this champion does, so try it in a normal game first" : ""}.`;
  if (!b.n) return `<span class="est">Estimate</span> There aren't enough ranked games to give this build a win rate, so it's Rift's own suggestion.`;
  const [w, g, pk, p, src] = b.n;
  return `<span class="real">Ranked data</span> ${w.toFixed(1)}% of ${g.toLocaleString()} games won ${src === "Mobalytics" ? "with this build" : "by players who finished these three items"}${pk ? `, the choice in ${pk.toFixed(pk < 10 ? 1 : 0)}% of games` : ""}. ${esc(src)}, patch ${esc(p)}${p !== META.patch ? " (older patch)" : ""}.${g < 300 ? " Very few games, so treat it as a hint." : ""}`;
}
function buildTabs(c, b, attr = "data-bt", note){
  const l = buildsOf(c); if (l.length < 2) return "";
  return `<div class="btabs n${l.length}" role="group" aria-label="Choose a build path">${l.map(x => { const [t, k] = note ? note(x) : [pinned[c.id] === x.id ? "Your build" : bStat(x), ""]; return `<button type="button" ${attr}="${attr === "data-bt" ? c.id + ":" : ""}${x.id}" aria-pressed="${x === b}" data-ty="${x.type}">${itemIco(pathIco(l, x), 34)}<span><strong>${esc(x.label)}</strong><small class="${k}">${t}</small></span></button>`; }).join("")}</div>`;
}
/* ----- a section that stays shut until you want it. What you open stays open (rcs.folds) ----- */
let folds = store.get("rcs.folds", {}); if (!folds || typeof folds !== "object" || Array.isArray(folds)) folds = {};
const fold = (id, title, sum, body, open = false) => body ? `<details class="fold" data-fold="${id}"${(id in folds ? folds[id] : open) ? " open" : ""}><summary><span>${esc(title)}</span><small>${sum ? esc(sum) : ""}</small></summary><div class="fold-b">${body}</div></details>` : "";
document.addEventListener("toggle", e => { const d = e.target; if (!d.dataset || !d.dataset.fold || !d.isConnected || folds[d.dataset.fold] === d.open) return; folds[d.dataset.fold] = d.open; store.set("rcs.folds", folds); const z = d.open && d.querySelector("[data-lazy]"); if (z && byId[current]) z.outerHTML = pathsHTML(byId[current]); }, true);
/* what six items add up to, read straight from the item data */
const STATS = [["Attack Damage", "attack damage"], ["Ability Power", "ability power"], ["Critical Strike Chance", "crit", "%"], ["Lethality", "lethality"], ["Armor Penetration", "armor pen", "%"], ["Magic Penetration", "magic pen", "*"], ["Attack Speed", "attack speed", "%"], ["Health", "health"], ["Armor", "armor"], ["Magic Resist", "magic resist"], ["Ability Haste", "ability haste"], ["Heal and Shield Power", "heal and shield power", "%"]];
const STAT_BY = { crit: ["Attack Damage", "Critical Strike Chance", "Armor Penetration", "Attack Speed", "Lethality"], lethality: ["Attack Damage", "Lethality", "Armor Penetration", "Critical Strike Chance", "Ability Haste"], onhit: ["Attack Damage", "Attack Speed", "Magic Resist", "Health", "Ability Power"], bruiser: ["Attack Damage", "Health", "Ability Haste", "Armor"], ap: ["Ability Power", "Magic Penetration", "Ability Haste", "Health"], tank: ["Health", "Armor", "Magic Resist", "Ability Haste"], enchanter: ["Heal and Shield Power", "Ability Power", "Ability Haste", "Health"] };
function pathStats(names, type){
  const T = {}, pen = {};
  for (const n of names) { const s = (A && A.itemMeta[n] && A.itemMeta[n].s) || ""; for (const m of s.matchAll(/(\d+)(%?) ((?:[A-Z][a-z]+)(?: (?:and )?[A-Z][a-z]+)*)/g)) { const k = m[3].trim(); if (k === "Magic Penetration") (pen[m[2] ? "pct" : "flat"] = (pen[m[2] ? "pct" : "flat"] || 0) + +m[1]); else if (!/^Base /.test(k)) T[k] = (T[k] || 0) + +m[1]; } if (n === "Yun Tal Wildarrows") T["Critical Strike Chance"] = (T["Critical Strike Chance"] || 0) + 25; }
  if (T["Critical Strike Chance"] > 100) T["Critical Strike Chance"] = 100;
  const out = (STAT_BY[type] || STAT_BY.bruiser).map(k => { const d = STATS.find(x => x[0] === k); if (k === "Magic Penetration") { const v = [pen.pct ? pen.pct + "%" : "", pen.flat || ""].filter(Boolean).join(" + "); return v && [v, d[1]]; } return T[k] ? [T[k] + (d[2] || ""), d[1]] : null; }).filter(Boolean).slice(0, 4);
  return out.length ? `<p class="pst">${out.map(([v, l]) => `<span><b>${v}</b> ${l}</span>`).join("")}</p>` : "";
}
/* ----- the full rune page, laid out like the client: every option is there, yours are lit ----- */
function runeRow(opts, on, kind = ""){
  return `<div class="rp-r ${kind}"><span class="rp-o">${opts.map(r => `<span class="rp-i${r === on ? " on" : ""}" data-gx="${esc(r + ": " + runeTip(r))}">${runeIco(r, kind === "ks" ? 38 : 30)}</span>`).join("")}</span><span class="rp-n">${esc(on || "")}</span></div>`;
}
function perkRows(v){
  if (!v.sh) return "";
  const st = STAT && STAT.c && STAT.c[v.n], src = st && st.sh;
  return `<div class="rp-t perks" style="--tc:var(--gold)"><div class="rp-h">Small perks${q("perks")}</div>
    ${PERK_ROWS.map((row, i) => `<div class="rp-r pk"><span class="rp-o">${row.map(n => { const pc = src && src[i] && (src[i].find(x => x[0] === n) || [])[1];
      return `<span class="rp-i${n === v.sh[i] ? " on" : ""}" data-gx="${esc(n + ": " + runeTip("perk:" + n) + (pc ? ` ${pc.toFixed(1)}% of players on this champion take it.` : ""))}">${runeIco("perk:" + n, 28)}</span>`; }).join("")}</span><span class="rp-n">${esc(perkName(v.sh[i]))}${(() => { const pc = src && src[i] && (src[i].find(x => x[0] === v.sh[i]) || [])[1]; return pc ? `<small>${pc >= 1 ? Math.round(pc) : "<1"}% take it</small>` : ""; })()}</span></div>`).join("")}
    <p class="rp-src">${st && st.shp ? `Perk pick rates: op.gg, patch ${esc(st.shp)}${st.shp !== META.patch ? ". The perk choices themselves haven't changed since" : ""}.` : ""}</p></div>`;
}
function runePage(v){
  const T = (A && A.trees) || null, tree = TREE_OF[v.k];
  if (!T) return `<p class="note">${esc(v.k)}, ${v.p.map(esc).join(", ")} + ${esc(v.t)}: ${v.sp.map(esc).join(", ")}${v.sh ? ` + ${v.sh.map(esc).join(", ")}` : ""}</p>`;
  const st = STAT && STAT.c && STAT.c[v.n], kr = st && (st.keys || []).find(k => k[0] === v.k && k[1] === v.t);
  return `<div class="rp">
    <div class="rp-t" style="--tc:var(${TREE_VAR[tree]})"><div class="rp-h">${runeIco(tree, 20)}${esc(tree)}</div>${runeRow(T[tree][0], v.k, "ks")}${[1, 2, 3].map(i => runeRow(T[tree][i], v.p[i - 1])).join("")}</div>
    <div class="rp-c"><div class="rp-t" style="--tc:var(${TREE_VAR[v.t]})"><div class="rp-h">${runeIco(v.t, 20)}${esc(v.t)}</div>${[1, 2, 3].map(i => { const on = v.sp.find(r => T[v.t][i].includes(r)); return on ? runeRow(T[v.t][i], on) : ""; }).join("")}</div>
    ${perkRows(v)}</div></div>
    <p class="note">${kr ? `${esc(v.k)} with ${esc(v.t)} is taken in ${Math.round(kr[2])}% of games and wins ${kr[4].toFixed(1)}% of ${kr[3].toLocaleString()} (op.gg, patch ${esc(st.kp || META.patch)}).` : "Ranked sites don't split runes by build, so this page is matched to the build by Rift."}</p>`;
}
const runesText = v => `${v.n} runes (${v.blabel})\n${TREE_OF[v.k]}: ${v.k}, ${v.p.join(", ")}\n${v.t}: ${v.sp.join(", ")}${v.sh ? `\nPerks: ${v.sh.join(", ")}` : ""}`;
const itemsText = v => `${v.n} items (${v.blabel}, patch ${META.patch})\nStart: ${openingBuy(v).items.join(", ")}${v.q ? `\nSupport item: ${v.q} (free)` : ""}\nBuild: ${[v.core[0], v.b, ...v.core.slice(1)].filter(Boolean).join(" > ")}\nThen: ${v.lt.join(", ")}\nSituational: ${v.sit.map(([w, i]) => `${w} → ${i}`).join("; ")}`;
function buildText(v){
  return [`${v.n} ${v.r} · ${v.blabel} · patch ${META.patch}`, itemsText(v).split("\n").slice(1).join("\n"), runesText(v).split("\n").slice(1).join("\n"), `Spells: ${v.ss.join(" + ")}`, `Skills: ${/>/.test(v.s) ? `max ${v.s}` : v.s}`, `Combo: ${COMBO.text(v)}`].join("\n");
}
/* an item set the League client can import: Collection > Items > Import item sets */
function itemSet(v, extra, back){
  const id = n => A && A.itemMeta[n] && A.itemMeta[n].id, blk = (type, l) => ({ hideIfSummonerSpell: "", showIfSummonerSpell: "", type, items: l.filter(id).map(n => ({ id: String(id(n)), count: 1 })) });
  return JSON.stringify({ title: `Rift: ${v.n} ${v.blabel}${extra ? " (this game)" : ""}`, type: "custom", map: "any", mode: "any", sortrank: 0, startedFrom: "blank", preferredItemSlots: [], associatedChampions: A && A.key ? [A.key[v.id]] : [], associatedMaps: [11],
    blocks: [blk(swift() ? `Start: ${openingBuy(v).first}, then` : "Start", openingBuy(v).items), blk("First back", back || firstBack(v).items), blk("Build in this order", extra || [v.core[0], v.b, ...v.core.slice(1)].filter(Boolean)), blk("Then finish with", extra ? [] : v.lt), blk("Situational", [...new Set([...v.sit.map(x => x[1]), ...(v.or || [])])])].filter(b => b.items.length) });
}
const copyRow = (v, g) => `<div class="copyrow"><span>Copy</span><button type="button" data-cp="items" data-cg="${g || ""}" data-cid="${v.id}:${v.bid}">Items</button><button type="button" data-cp="runes" data-cg="${g || ""}" data-cid="${v.id}:${v.bid}">Runes</button><button type="button" data-cp="all" data-cg="${g || ""}" data-cid="${v.id}:${v.bid}">Everything</button><button type="button" data-cp="set" data-cg="${g || ""}" data-cid="${v.id}:${v.bid}">Item set for League</button>${q("itemset")}</div>`;
function doCopy(kind, cid, g){
  const [c0, b0] = cid.split(":"), c = byId[c0]; if (!c) return; const v = g && gameView() || viewOf(c, b0 === "odd" && oddOf(c) || buildsOf(c).find(b => b.id === b0) || defB(c));
  let extra = null, back = null; /* in a match: the same first trip back as the card */
  if (g) { const foes = game.foes.map(id => byId[id]).filter(Boolean); if (foes.length) { const st = upgradePath(v, foes, analyze(v, foes)), f = st.find(x => x.stage === "First back"); back = f && f.items.map(x => x.n); extra = st.filter(x => x.stage.startsWith("Item") || x.stage === "Boots").map(x => x.items[0].n); } }
  if (kind === "runes") copyText(runesText(v), "Runes copied, perks included");
  else if (kind === "items") copyText(extra ? pathText(v, game.foes.map(id => byId[id]).filter(Boolean), upgradePath(v, game.foes.map(id => byId[id]).filter(Boolean), analyze(v, game.foes.map(id => byId[id]).filter(Boolean)))) : itemsText(v), "Items copied");
  else if (kind === "set") copyText(itemSet(v, extra, back), "Item set copied. In League: Collection, Items, Import item sets.");
  else copyText(buildText(v), "Build copied");
}
/* items as one clear strip: first item, boots, the rest of the core, then the finishers */
function itemStrip(v){
  const line = [v.core[0], ...(v.b ? [v.b] : []), ...v.core.slice(1)], or = (v.or || []).filter(n => !v.sit.some(x => x[1] === n)), tile = n => `<span class="mi" data-gx="${esc(itemTip(n))}">${A && A.itemMeta[n] ? itemIco(n, 20) : ""}${esc(n)}</span>`, g = line.reduce((t, n) => t + gold(n), 0);
  return `<ol class="lineup up">${line.map((n, i) => `<li class="${v.core.includes(n) ? "corei" : ""}" data-gx="${esc(itemTip(n))}"><span class="ln">${i + 1}</span>${itemIco(n, 48)}<span class="lnm">${esc(n)}</span></li>`).join("")}</ol>
    <div class="upl">Then finish with</div><ol class="lineup up fin">${v.lt.map(n => `<li data-gx="${esc(itemTip(n))}">${itemIco(n, 40)}<span class="lnm">${esc(n)}</span></li>`).join("")}</ol>
    ${v.q ? `<p class="strip-n slotn sqst" data-gx="${esc(itemTip(v.q))}">${itemIco(v.q, 22)}<span>Your support item turns into <b>${esc(v.q)}</b> for free when its quest is done. It keeps its own slot, so you buy five.</span></p>` : slotNote(v.r) ? `<p class="strip-n slotn">${slotNote(v.r)}</p>` : ""}
    <p class="strip-n">Start with ${openingBuy(v).items.map(tile).join(" ")} <span class="gold-t">${g.toLocaleString()}g for the first ${line.length}</span></p>${or.length ? `<p class="strip-n alsog">Also good ${or.map(tile).join(" ")}</p>` : ""}`;
}
const swapsOf = v => v.sit.filter(([, n]) => !v.core.includes(n) && !v.lt.includes(n)); /* never offer a swap for something already in the build */
const swapsHTML = v => swapsOf(v).length ? `<div class="swaps">${swapsOf(v).map(([w, n]) => `<div class="swap"><span class="w">If they have ${esc(w.charAt(0).toLowerCase() + w.slice(1))}</span><span class="ar" aria-hidden="true">→</span>${itemChip(n)}</div>`).join("")}</div>` : "";
const spellsHTML = v => `<div class="sums">${v.ss.map(s => `<span class="sum" data-gx="${esc(s + ": " + ((A && A.sumMeta[s] && A.sumMeta[s].d) || "") + (A && A.sumMeta[s] && A.sumMeta[s].cd ? ` Cooldown ${A.sumMeta[s].cd}s.` : ""))}">${sumIco(s, 32)}${esc(s)}</span>`).join("")}</div>`;
const proCon = b => b.pro ? `<div class="pcon"><p class="pc g"><b>Strong</b><span>${esc(b.pro)}</span></p><p class="pc b"><b>Weak</b><span>${esc(b.con)}</span></p><p class="pc w"><b>Pick it when</b><span>${esc(b.when)}</span></p></div>` : "";

/* ----- the three paths next to each other, from the calculator: your first path is the 100 mark ----- */
const CMP = { soft: ["Lux", "Caitlyn", "Zed"], tank: ["Ornn", "Sejuani", "Malphite"], all: ["Aatrox", "Sejuani", "Orianna", "Jinx", "Thresh"] };
const six = b => [...b.core, ...b.lt, b.b].filter(Boolean); /* the full build, already cut to the lane's slots */
function pathsHTML(c){
  if (!KIT || !A || !A.base || !KIT[c.n]) return ""; const L = buildsOf(c), by = n => CHAMPS.find(x => x.n === n), X = k => CALC.ctx(c, CMP[k].map(by).filter(f => f && f !== c));
  const E = KIT[c.n].k === "E"; let R; try { const a = X("soft"), t = X("tank"), m = X("all"); R = L.map(b => { const l = six(b); return { b, v: [CALC.rate(a, l).kill, CALC.rate(t, l).kill, CALC.rate(m, l).live, CALC.rate(m, l).aps] }; }); } catch (e) { return ""; }
  const on = shownB(c), M = [["Damage to squishy champions", 0], ["Damage to tanks", 1], ["How long you live", 2]];
  const rows = ([t, i]) => { const mx = Math.max(...R.map(x => x.v[i])), b0 = R[0].v[i]; return `<div><h5>${t}</h5>${R.map(x => `<div class="cmpp-r${x.b === on ? " on" : ""}"><span>${esc(x.b.label)}</span><span class="cmpp-b"><i style="transform:scaleX(${(x.v[i] / mx).toFixed(3)})"></i></span><b>${Math.round(x.v[i] / b0 * 100)}</b></div>`).join("")}</div>`; };
  const asp = L.some(b => b.pure && b.pure !== "burst") ? `<div><h5>Attacks a second</h5>${R.map(x => `<div class="cmpp-r${x.b === on ? " on" : ""}"><span>${esc(x.b.label)}</span><span class="cmpp-b"><i style="transform:scaleX(${(x.v[3] / 2.5).toFixed(3)})"></i></span><b>${x.v[3].toFixed(1)}</b></div>`).join("")}</div>` : "";
  return `<section class="sec"><div class="cmpp">${M.map(rows).join("")}${asp}</div><p class="note">Rift's estimate with a full build, where ${esc(L[0].label)} is 100.${E ? " It doesn't count what you do for teammates." : ""}${L.some(b => b.slot) ? ` This is a whole fight; ${esc(L.find(b => b.slot).label)} is made for the first two seconds.` : ""}</p></section>`;
}
/* one unusual build that the calculator rates at least as high as the usual one */
const oddOf = c => { const o = (BLD && BLD.c && BLD.c[c.n] && BLD.c[c.n].odd) || null; return o && fitB(o, c.home || c.r); };
const times = p => p >= 60 ? `${(1 + p / 100).toFixed(1)} times the` : null;
function oddHTML(c){
  const o = oddOf(c); if (!o) return ""; const v = viewOf(c, o), [d, l] = o.vs || [0, 0], g = [], x = [];
  (d >= 3 ? g : d <= -3 ? x : []).push(`${Math.abs(d)}% ${d > 0 ? "more" : "less"} damage`); (l >= 3 ? g : l <= -3 ? x : []).push(l >= 100 ? `live ${(1 + l / 100).toFixed(1)} times as long` : `${l > 0 ? "live" : "die"} ${Math.abs(l)}% ${l > 0 ? "longer" : "sooner"}`);
  return `<section class="sec odd"><strong>${esc(o.label)}</strong><ol class="lineup up fin">${six(o).map(n => `<li data-gx="${esc(itemTip(n))}">${itemIco(n, 40)}<span class="lnm">${esc(n)}</span></li>`).join("")}</ol><p>${esc(o.pro)}</p><p class="note">${esc(o.con)} Next to your usual build, Rift's math says ${[...g, ...x].join(", ") || "about the same"}. Nobody has a win rate for it, so try it in a normal game first.</p><p class="note">Runes: ${esc(o.k)}, ${o.p.map(esc).join(", ")}, then ${o.sp.map(esc).join(" and ")}.</p>${copyRow(v)}</section>`;
}
/* ----- the champion sheet. Phones show one tab at a time; big screens show every group in columns ----- */
const SHEET_TABS = [["build","Build"],["runes","Runes"],["play","Play"],["lane","Matchups"],["learn","Learn"],["stats","Stats"]];
let sheetTab = "build";
function renderChampion(c){
  const ab = abilities(c), b = shownB(c), v = viewOf(c, b), multi = buildsOf(c).length > 1, mine = pinned[c.id] === b.id;
  const duoL = (PARTNER_ORDER[c.r] || [])[0], duos = duoL ? partners(c, duoL).slice(0, 3) : [];
  return `
    <header class="hero">${splashImg(c.id)}
      <div class="hero-actions"><button class="round" type="button" data-share="${c.id}" title="Copy a link to this champion" aria-label="Copy a link to ${esc(c.n)}">${ICON.link}</button><button class="round" type="button" data-play="${c.id}" title="Play ${esc(c.n)} in the In game tab" aria-label="Play ${esc(c.n)} in the In game tab">${ICON.swords}</button>${starBtn(c, "round")}</div>
      <div class="hero-in">${champPic(c, 76)}<div><h2>${esc(c.n)}</h2>${ab ? `<div class="title">${esc(ab.title)}</div>` : ""}
        <div class="chips"><span class="chip" data-r="${esc(c.r)}">${ROLE_SVG[c.r]}${esc(c.r)}</span>${c.wr ? `<span class="chip wrc ${wrCls(c.wr[0])}" title="${c.wr[4].toLocaleString()} ranked games, Emerald and above, patch ${esc(pfix(c.wr[5]))}. Picked in ${c.wr[1]}% of games.">${c.wr[0].toFixed(1)}% wins · ${esc(c.wr[3])} tier${c.wr[4] < 3000 ? `<span class="fewg"> · few games</span>` : ""}</span>` : ""}${(() => { const bn = banPick(c); return bn ? `<span class="chip banc" title="${esc(c.n)} wins only ${bn.wr.toFixed(1)}% of ${fmtG(bn.g)} games into ${esc(bn.o.n)}, the worst lane it meets often.">${ICON.swords}Ban ${esc(bn.o.n)}</span>` : ""; })()}${EASY.has(c.n) ? `<span class="chip ez-chip">Easy to learn</span>` : ""}${(() => { const l = CHG ? champChanges(c, chgFrom(c)) : []; if (!l.length) return ""; const [t, k] = CHG_T[chgKind(l)]; return `<button type="button" class="chip chgc ${k}" data-chgjump>${t} this patch</button>`; })()}</div></div></div>
    </header>
    <div class="stabs" data-nm="${esc(c.n)}" role="group" aria-label="Champion sections">${SHEET_TABS.map(([k, l]) => `<button type="button" data-stab="${k}" aria-pressed="${k === sheetTab}">${l}</button>`).join("")}</div>
    <div class="sheet-cols" data-on="${sheetTab}">
    <div class="sg" data-g="build">
      <div><section class="sec bsec">${buildTabs(c, b)}${itemStrip(v)}</section>
      ${skillComboHTML(v, null)}</div>
      <div class="sg-side">
      <section class="sec bsec"><h3><span class="h3t">About this build</span></h3>${proCon(b)}<p class="bsrc">${bSource(b)}</p>
        <div class="gacts"><button type="button" class="icon-btn" data-pinb="${c.id}:${b.id}" aria-pressed="${mine}">${ICON.save}${mine ? "Your build" : "Make this my build"}</button></div>${mine ? savedNews(v) : ""}</section>
      ${swapsOf(v).length ? `<section class="sec"><h3><span class="h3t">Swap in when needed</span></h3>${swapsHTML(v)}</section>` : ""}
      ${multi ? fold("cmpp", "Compare the paths", "", folds.cmpp ? pathsHTML(c) : `<div data-lazy="cmpp"></div>`) : ""}
      ${oddOf(c) ? fold("odd", "Off the beaten path", oddOf(c).label, oddHTML(c)) : ""}
      ${fold("back", "When to go back to base", `toward ${v.core[0]}`, backHTML(v))}
      ${fold("shop", "Shopping list", "with 800g, 1,300g or 2,100g", shopListHTML(v, [v.core[0], v.b, ...v.core.slice(1), ...v.lt].filter(Boolean), null))}
      ${fold("copy", "Copy this build", "", copyRow(v))}</div>
    </div>
    <div class="sg" data-g="runes">
      <section class="sec rsec">${multi ? buildTabs(c, b) : ""}${runePage(v)}</section>
      <div class="sg-side"><section class="sec"><h3><span class="h3t">Summoner spells</span></h3>${spellsHTML(v)}</section>
      ${fold("copyr", "Copy these runes", "", copyRow(v), innerWidth >= 900)}</div>
    </div>
    <div class="sg" data-g="play">
      <div><p class="tip">${ICON.bulb}<span>${esc(c.tip)}</span></p>
      <section class="sec"><h3><span class="h3t">Main combo</span></h3>${COMBO.html(c)}<div class="combo">${comboHTML(c)}</div><p class="skc-say">${esc(comboWhen(c, true))}</p><p class="note cv-ft">An animation by Rift, not game footage. <a href="${esc(footage(c))}" target="_blank" rel="noopener">See real ${esc(c.n)} combos on YouTube</a></p></section></div>
      <div class="sg-side">${fold("power", "When you're strong", `${scaleTag(c)} game`, powerHTML(v), innerWidth >= 900)}
      ${ab ? fold("abil", "Abilities", "", `<section class="sec"><div class="abil">${ab.a.map((a, i) => {
        const st = spriteStyle("abil", A.idx[c.id] * 5 + i, 34);
        return `<details><summary>${st ? `<span class="ico" style="${st}"></span>` : ""}<span class="k${a.k === "R" ? " r" : ""}">${a.k}</span><span class="an">${esc(a.n)}</span>${a.cd && a.cd !== "0" ? `<span class="cd">${esc(a.cd)}s</span>` : ""}</summary><div class="ad">${esc(a.d)}</div></details>`;
      }).join("")}</div></section>`, innerWidth >= 900) : ""}</div>
    </div>
    <div class="sg" data-g="lane">
      <div><section class="sec"><h3><span class="h3t">Lane matchups</span></h3>${matchupHTML(c)}</section>
      ${duos.length ? `<section class="sec"><h3><span class="h3t">Best ${esc(duoL.toLowerCase())} partners</span></h3><div class="mu">${duos.map(x => `<button type="button" data-open-duo="${c.id}" title="${x.wr}% over ${x.g.toLocaleString()} games together">${champPic(x.c, 30)}${esc(x.c.n)} <span class="muv g">${x.wr.toFixed(1)}%</span></button>`).join("")}</div></section>` : ""}</div>
      <div class="sg-side">${laneLessonsHTML(c)}</div>
    </div>
    <div class="sg" data-g="stats"><div>${sheetTab === "stats" ? statsHTML(c) : ""}</div><div class="sg-side">${sheetTab === "stats" ? STATS_SIDE : ""}</div></div>
    <div class="sg" data-g="learn">
      <div>${planHTML(c)}
      ${changesHTML(c)}
</div>
      <div class="sg-side">${c.vs ? `<section class="sec"><h3><span class="h3t">If you're playing against ${esc(c.n)}</span></h3><p class="lead">${esc(c.vs)}</p>${(c.an || []).length ? `<ul class="anl">${c.an.map(a => `<li>${esc(a[2])}</li>`).join("")}</ul>` : ""}${c.wd ? `<p class="note">Relies on stealth or hidden traps: buy Control Wards and switch to Oracle Lens.</p>` : ""}</section>` : ""}
      ${lessonsHTML(c)}</div>
    </div>
    </div>`;
}
