/* ===== Your swaps: "I bought something else" =====
   On the In game tab you can tell Rift you bought a different item than the one it showed. Rift remembers it for that champion (rcs.swaps,
   { champion: { item it showed: item you bought } }), puts your item in its place in every pick, and keeps the rest of the order.
   A pick that already has your item is left alone, so nothing appears twice. Undo puts Rift's item back. */
let mySwaps = store.get("rcs.swaps", {}); if (!mySwaps || typeof mySwaps !== "object" || Array.isArray(mySwaps)) mySwaps = {};
for (const [c, m] of Object.entries(mySwaps)) { if (!m || typeof m !== "object" || Array.isArray(m)) { delete mySwaps[c]; continue; } for (const [f, t] of Object.entries(m)) if (typeof t !== "string" || t === f) delete m[f]; }
const BOOTSN = /Boots|Greaves|Treads|Shoes|Steelcaps/;
const mySwapsOf = id => Object.prototype.hasOwnProperty.call(mySwaps, id) ? mySwaps[id] : {};
/* a view with your mySwaps laid over it. sw: the items you swapped in, and what each replaced */
function withSwaps(v){
  if (!v || !A || !A.itemMeta) return v; const s = mySwapsOf(v.id), all = [...(v.core || []), ...(v.lt || []), v.b].filter(Boolean); /* what the pick shows; its hidden "also good" list doesn't count */
  /* an old swap never hides what this game's enemies call for: an item that is here because of what they bought stays, unless you swapped it in this very game. The strict path takes no swaps */
  if (v.strict) return v; const now = Array.isArray(game.swn) && game.me === v.id ? game.swn : [], live = new Set((v.react || []).filter(c => c.k === "in").map(c => c.n));
  const M = {}, sw = {}; for (const [f, t] of Object.entries(s)) { if (live.has(f) && !now.includes(f)) continue; if (!all.includes(f) || all.includes(t) || !GATE.available(t) || GATE.unique(all.filter(h => h !== f), t)) continue; M[f] = t; sw[t] = f; } /* a path that already has your item, or one it can't be owned with, is left as it is */
  if (!Object.keys(M).length) return v; const m = n => M[n] || n, L = l => Array.isArray(l) ? l.map(m) : l;
  return { ...v, core: L(v.core), lt: L(v.lt), or: (v.or || []).filter(n => !Object.values(M).includes(n)), fixed: L(v.fixed), b: v.b ? m(v.b) : v.b, sit: (v.sit || []).filter(([, n]) => !Object.values(M).includes(n)), sw };
}
/* the items you might have bought instead: likely ones first (this champion's other paths and situational items), then everything */
function swapChoices(me, from){
  const boots = BOOTSN.test(from), have = new Set([...(me.core || []), ...(me.lt || []), me.b].filter(Boolean)), c = byId[me.id];
  const clash = n => GATE.unique([...have].filter(h => h !== from), n), fits = n => GATE.available(n) && !have.has(n) && n !== from && !clash(n) && (boots ? BOOTSN.test(n) && gold(n) >= 900 && gold(n) <= 1600 : !BOOTSN.test(n) && gold(n) >= 2100);
  /* what kind of item it is: crit, attack speed, lethality, ability power, attack damage or defence */
  const kind = n => { const o = CALC.item(n); return o.crit ? "crit" : o.as && !o.ap ? "as" : o.leth ? "leth" : o.ap ? "ap" : o.ad ? "ad" : "def"; }, k0 = kind(from);
  const sup = (myPos(c || me) || me.r) === "Support", ap = me.dt === "AP", ad = me.dt === "AD";
  /* items that make sense for this champion at all: no support items off support, no ability power on an attack-damage champion and the reverse */
  const sane = n => { const o = CALC.item(n); if (!sup && ["Locket of the Iron Solari","Knight's Vow","Zeke's Convergence","Bandlepipes","Redemption","Mikael's Blessing","Moonstone Renewer","Echoes of Helia","Dawncore","Ardent Censer","Staff of Flowing Water","Shurelya's Battlesong","Whispering Circlet","Imperial Mandate"].includes(n)) return false; if (ad && o.ap && !o.ad && !o.as) return false; if (ap && (o.crit || o.leth || (o.ad && !o.ap && !o.hp))) return false; return true; };
  const before = c ? [...new Set(glog.filter(g => g.me === c.id).flatMap(g => g.ord || g.it || []))] : []; /* what you've bought on this champion before */
  /* the picks for this game first (Best for this game, Most winning, the strict path, Your build), then the champion's other paths */
  const foes = c ? (game.foes || []).map(id => byId[id]).filter(Boolean) : [], three = c ? [(() => { try { const x = bestFor(c, foes); return x && x.b; } catch { return null; } })(), winB(c), strictB(c), mineB(c)] : [];
  const pool = c ? [...three, ...buildsOf(c)].filter(Boolean).flatMap(b => [...(b.core || []), ...(b.lt || []), ...(b.or || []), b.b]).filter(Boolean) : [];
  const likely = [...new Set([...before, ...pool.filter(n => kind(n) === k0), ...(me.sit || []).map(x => x[1]), ...pool])].filter(n => fits(n) && (boots || sane(n))).slice(0, 10);
  const rest = Object.keys(A.itemMeta).filter(n => fits(n) && !likely.includes(n) && (boots || sane(n))).sort((a, b) => (kind(a) === k0 ? 0 : 1) - (kind(b) === k0 ? 0 : 1) || a.localeCompare(b));
  return { likely, rest };
}
/* under the item you tapped: say it's your swap (with Undo), or offer to tell Rift what you bought */
function swapUI(me, n, stage){
  if (!A || !A.itemMeta || !n || !(stage.startsWith("Item") || stage === "Boots")) return "";
  const from = me.sw && me.sw[n];
  if (from) return `<p class="swpn">${itemIco(from, 20)}<span>You bought this instead of <b>${esc(from)}</b>. Rift remembers it for ${esc(me.n)}.</span><button type="button" class="linkbtn" data-unswap="${esc(from)}">Undo</button></p>`;
  const { likely, rest } = swapChoices(me, n), o = l => l.map(x => `<option value="${esc(x)}">${esc(x)}</option>`).join("");
  return `<label class="swpq"><span>Bought something else?</span><select data-swapfrom="${esc(n)}" aria-label="Instead of ${esc(n)}, I bought"><option value="">Pick the item you bought</option>${likely.length ? `<optgroup label="Likely">${o(likely)}</optgroup>` : ""}<optgroup label="${likely.length ? "All other items" : "All items"}">${o(rest)}</optgroup></select><button type="button" class="linkbtn" data-swapsave>Save</button></label>`;
}
/* every swap you've told Rift about for this champion, with a way to remove each */
function swapList(me){
  const s = Object.entries(mySwapsOf(me.id)).filter(([f, t]) => A.itemMeta[f] && A.itemMeta[t]); if (!s.length) return "";
  return `<div class="swpl"><span class="swph">Your swaps for ${esc(me.n)}</span>${s.map(([f, t]) => `<span class="swpi">${itemIco(f, 20)}<s>${esc(f)}</s><span aria-hidden="true">→</span>${itemIco(t, 20)}<b>${esc(t)}</b><button type="button" class="swpx" data-unswap="${esc(f)}" aria-label="Remove the swap of ${esc(f)} for ${esc(t)}">${ICON.x || "×"}</button></span>`).join("")}</div>`;
}
function setSwap(id, from, to){
  const m = { ...mySwapsOf(id) };
  for (const k of Object.keys(m)) if (m[k] === to) delete m[k]; /* one item replaces one item */
  const shown = gameView(), back = shown && shown.sw && shown.sw[from]; if (back) m[back] = to; else m[from] = to; /* you swapped your swap (it's shown as yours here): Rift's item is still the one replaced */
  bestCache.clear(); game.swn = [...new Set([...(Array.isArray(game.swn) ? game.swn : []), from, back].filter(Boolean))].slice(-12); saveGame();
  mySwaps[id] = m; store.set("rcs.swaps", mySwaps);
  toast(`Got it: ${to} instead of ${from}. Rift will show that for ${byId[id].n} from now on.`); keepScroll();
  const b = document.querySelector(".swpn [data-unswap]"); if (b) b.focus();
}
/* in the desktop app, League's feed says what you own. A finished item that isn't in your build is probably a swap: Rift asks once */
let liveInv = null;
const finished = n => A.itemMeta[n] && (BOOTSN.test(n) ? gold(n) >= 900 && gold(n) <= 1600 : gold(n) >= 2100);
/* items League turns into another once their quest is done: counted as the item they came from (one Manamune, not two) */
/* the last six are the boots a finished mid-lane quest turns yours into: still Berserker's, Mercury's, Plated Steelcaps and so on for every rule here */
const GROWN = { 3042: "3004", 3040: "3003", 3121: "3119", 3170: "3009", 3171: "3158", 3172: "3006", 3173: "3111", 3174: "3047", 3175: "3020" }, TRINKETS = new Set([3340, 3363, 3364, 3330, 3513]);
/* Swiftplay's starters aren't in Rift's item data, but one of them still fills a slot you'll want back later */
const GUARD = { 3184: "Guardian's Hammer", 3177: "Guardian's Blade", 3112: "Guardian's Orb", 2051: "Guardian's Horn" };
function setLiveInv(c, ids){
  if (!A || !A.itemMeta) return false; const byNum = {}; for (const n of Object.keys(A.itemMeta)) byNum[A.itemMeta[n].id] = n;
  const list = (Array.isArray(ids) ? ids : []).map(Number).filter(i => Number.isInteger(i) && i > 0), names = list.map(i => byNum[GROWN[i] || String(i)]).filter(Boolean), slots = list.filter(i => !TRINKETS.has(i)).length;
  const k = c + ":" + names.join() + ":" + slots; if (liveInv && liveInv.k === k) return false; liveInv = { c, names, slots, k, guard: list.map(i => GUARD[i]).find(Boolean) || null }; return true;
}
/* ===== Next buy, from your real game (desktop app) =====
   The desktop app sees what you own and how much gold you have. The next item is the first one in your build you haven't finished; the parts
   you already carry count toward it (a B. F. Sword toward Infinity Edge), so what's left is the real price. Then: finish it now, or which part to
   buy with the gold you have. Boots count as done once you own any finished boots. */
/* the build's buy order for the game you're in, worked out again whenever the teams, your pick, your swaps, your items or theirs change */
let buyLineNow = { id: null, key: "", names: [], watch: [], says: {} };
const buyKey = () => [(liveFoes && liveFoes.k) || JSON.stringify(game.fb || ""), (liveInv && liveInv.k) || (game.have || []).join(), game.me, ...game.foes, "|", ...(game.team || []), "|", game.bld ? game.bld.c + game.bld.b : "", JSON.stringify(mySwapsOf(game.me))].join();
/* the enemies most dangerous to you, with what to do about it: one short line each */
const shortWhy = t => { const s = String(t || "").split(/(?<=[.;])\s/)[0].replace(/[;.]$/, ""); return s.length > 90 ? s.slice(0, 87).replace(/\s+\S*$/, "") + "…" : s; };
/* the one biggest danger, used by the headline, the top of Who to watch, How to win and the small window */
const topDanger = steps => steps.big ? steps.big.f : ((steps.danger || [])[0] || {}).f || null;
const watchOf = steps => steps.big ? [{ id: steps.big.f.id, n: steps.big.f.n, why: steps.big.text }] : (steps.danger || []).slice(0, 2).map(d => { const an = (steps.answers || []).find(x => x.f === d.f); return { id: d.f.id, n: d.f.n, why: shortWhy((an && an.note) || d.f.vs || "") }; });
/* this game's first back, when the plan has one for this enemy team (the cheap anti-heal part, Seeker's Armguard against a lane assassin) */
const saysOf = steps => Object.fromEntries((steps || []).filter(x => x.say).map(x => [x.items[0].n, x.say]));
const firstBackOf = steps => { const s = (steps || []).find(x => x.stage === "First back"), it = s && s.items.find(x => x.game); return it && A.itemMeta[it.n] ? it.n : null; };
function buyLine(id){
  if (buyLineNow.id === id && buyLineNow.key === buyKey()) return buyLineNow;
  const v = gameView(); if (!v || v.id !== id) return { id, names: [], watch: [] };
  const foes = game.foes.map(i => byId[i]).filter(Boolean); let names, watch = [], says = {};
  let fb = null;
  if (foes.length) { const steps = upgradePath(v, foes, analyze(v, foes)); names = steps.filter(x => x.stage.startsWith("Item") || x.stage === "Boots").map(x => x.items[0].n); steps.big = REACT.threatLine(byId[id], foes, v); watch = watchOf(steps); fb = firstBackOf(steps); says = saysOf(steps); } else names = [v.core[0], v.b, ...v.core.slice(1), ...v.lt].filter(Boolean);
  return (buyLineNow = { id, key: buyKey(), names, watch, fb, says });
}
const liveR = () => window.RIFT_SHELL && RIFT_SHELL.ref && RIFT_SHELL.ref.live;
function liveShop(id){
  const R = liveR(); if (!R || R.state !== "game" || !liveInv || liveInv.c !== id || !A || !A.itemMeta) return null;
  const op = openLine(id); if (op) return op; /* your first shop: the starter comes before any part (before.js) */
  const line = buyLine(id).names; if (!line.length) return null;
  const owned = liveInv.names, fin = owned.filter(finished), bootsDone = owned.some(n => BOOTSN.test(n) && finished(n)), money = Math.max(0, Math.floor(Number(R.gold) || 0));
  /* a finished item that isn't in the build still takes a slot: it stands in for the earliest item you haven't built */
  let extra = fin.filter(n => !BOOTSN.test(n) && !line.includes(n)).length;
  const todo = line.filter(n => n && A.itemMeta[n] && !(BOOTSN.test(n) ? bootsDone : fin.includes(n))).filter(n => BOOTSN.test(n) || extra-- <= 0);
  if (!todo.length) { const F = FINAL.last(byId[id], foesNow()), sw = F && F.swaps[0]; return { done: true, money, best: !!F, swap: sw || null, left: sw ? sw.cost : 0 }; } /* every item finished: the best six against what they own now */
  const comps = owned.filter(n => !finished(n)), paidOf = n => bkParts(n, comps).reduce((t, p) => t + p.paid, 0);
  /* a big part you already carry (B. F. Sword) means finishing that item comes first */
  let item = todo[0]; const fb = buyLine(id).fb;
  /* before your first item is done, this game's first back comes first if you don't have it yet (or what it builds into) */
  const early = !fin.some(n => !BOOTSN.test(n)), hasFb = fb && (owned.includes(fb) || owned.some(n => compsOf(n).includes(fb)));
  if (early && fb && !hasFb && paidOf(item) < 1000) return liveShopFor(fb, { k: line.indexOf(item), n: line.length, owned, comps, money, first: true, fbWhy: true }); const most = todo.map(n => [n, paidOf(n)]).sort((x, y) => y[1] - x[1])[0]; if (most[0] !== item && most[1] > paidOf(item) && (most[1] >= 1000 || most[1] >= .4 * gold(most[0]))) item = most[0];
  const needBoots = !owned.some(n => BOOTSN.test(n) || n === "Boots") && line.some(n => BOOTSN.test(n)) && !BOOTSN.test(item) && line.indexOf(item) > 0;
  return liveShopFor(item, { k: line.indexOf(item), n: line.length, owned, comps, money, needBoots, first: item !== todo[0] });
}
/* the part the reason on screen asks for: cutting healing starts with the item's anti-heal part (nothing else in it touches healing), armor or magic pen with its pen part */
function leadOf(item, comps, why){
  const c = compsOf(item), t = String(why || ""); if (CALC.ANTIHEAL.includes(item) && /heal/i.test(t)) { const p = c.find(n => CALC.AH_ALL.includes(n)); return p && !comps.some(n => CALC.AH_ALL.includes(n)) ? { lead: p, strict: true } : {}; }
  const p = /armor pen|magic pen|cuts? through/i.test(t) && c.find(n => /Penetration/.test((A.itemMeta[n] || {}).s || "")); return p && !comps.includes(p) ? { lead: p } : {};
}
/* what to buy toward one item, with what you carry, the slots you have left and the gold you have */
function liveShopFor(item, { k, n, owned, comps, money, needBoots = false, first = false, fbWhy = false }){
  const why = (buyLine(liveInv.c).says || {})[item] || "", L = fbWhy ? {} : leadOf(item, comps, why), slots = liveInv.slots || 0, res = bkShop(money, item, comps, needBoots, owned.includes("Control Ward"), { room: Math.max(0, (slots > 6 ? 7 : 6) - slots), ...L });
  const parts = bkParts(item, comps), paid = parts.reduce((t, p) => t + p.paid, 0), main = res.buys.filter(b => b.part || b.sub), cost = main.reduce((t, b) => t + b.cost, 0);
  /* what can make way when a slot is missing: the starter, or the cheapest part this item can't use */
  const used = new Set(parts.flatMap(p => p.have ? [p.n] : p.subs)), start = owned.find(x => /^Doran's /.test(x)) || liveInv.guard || comps.filter(x => !used.has(x) && !/World Atlas|Runic Compass|Bounty of Worlds/.test(x) && Object.values(A.itemMeta).some(m => (m.c || []).includes(x))).sort((a, b) => gold(a) - gold(b))[0] || null;
  const block = GATE.blocker(comps, item), full = !!block || !res.can && !main.length && !!res.more; /* the gold is there, a slot isn't; or a part you carry keeps the shop from selling it */
  return { item, k, n, money, left: res.finish, paid, parts, buys: res.buys, can: res.can, cost, after: res.finish - cost, main: main.map(b => b.n), sub: main.length && main.every(b => b.sub) ? main[0].sub : null, goal: res.goal, goalLeft: Math.max(0, res.goalLeft - (res.goal === item ? money : money)), lead: L.strict && !fbWhy && !res.can ? L.lead : null, first, fb: fbWhy, full, block, sell: block || (full ? start : null), more: !full && res.more && start ? { n: res.more, sell: start } : null };
}
/* the reason that goes with the buy. When the anti-heal part comes first, the sentence is about that part. Under a part, a number is said to be the finished item's */
function liveShopWhy(x, why){ const t = String(why || "").replace(/ (comes|stays) (first|second|third|fourth|fifth|sixth|seventh|last)\b/, " comes now"); /* it's what you're buying, wherever it stood in the row */ return x && x.item && !x.can && !x.lead ? t.replace(/^Adds (?=\d+% damage)/, "The finished item adds ").replace(/^You live (?=\d+% longer)/, "With the finished item you live ") : x && x.lead ? t.replace(/, so cutting that healing [^.]*\.?$/, `: ${x.lead} cuts that healing right away.`) : t; }
/* in words: one line for the auto-record switch, more for the shopping section; head/sub for the small window */
const gG = n => Math.max(0, Math.round(n)).toLocaleString() + "g";
function liveShopParts(x){
  if (x && x.swap) return x.money >= x.left ? { label: "Upgrade now", head: `Sell ${x.swap.out}, buy ${x.swap.n}`, sub: `About ${gG(x.left)} after selling` } : { label: "Next upgrade", head: x.swap.n, sub: `${gG(x.left - x.money)} to go, then sell ${x.swap.out}` };
  if (x && x.done && x.best) return { label: "Best final build", head: "Elixir and Control Wards", sub: "Your six are the best against what they own" };
  if (!x || x.done) return { label: "Build done", head: "Elixir and Control Wards", sub: "Before Baron and Dragon fights" };
  if (x.open) return { label: "Buy first", head: x.open.first.join(" + "), sub: x.open.then.length ? `Then ${x.open.then.join(" + ")}` : "Before you leave base" };
  if (x.block) return { label: "Sell first", head: `Sell ${x.block}`, sub: `The shop won't sell you ${x.item} while you carry it` };
  if (x.full) return { label: "Bag full", head: x.sell ? `Sell ${x.sell}` : x.money >= x.left ? x.item : `Save for ${x.item}`, sub: x.sell ? `Then buy toward ${x.item}` : x.money >= x.left ? "You have the gold. Free a slot first" : `${gG(x.left - x.money)} to go` };
  if (x.fb) return { label: "First trip back", head: x.item, sub: x.can ? `${gG(x.left)}, for this enemy team` : `${gG(x.left - x.money)} to go, for this enemy team` };
  if (x.can) return { label: "Buy next", head: `${x.paid ? "Finish " : ""}${x.item}`, sub: gG(x.left) };
  if (x.main.length) return { label: "Buy next", head: x.main.join(" + "), sub: `Then ${gG(x.after)} more finishes ${x.item}${x.more ? `. If you sell ${x.more.sell}, ${x.more.n} fits too` : ""}` };
  return { label: "Save up", head: x.goal, sub: `${gG(x.goalLeft)} to go${x.goal === x.item ? "" : `, toward ${x.item}`}` };
}
/* the picture: what you look for in the shop, so the part, not the finished item */
const liveShopPic = x => x.swap ? x.swap.n : x.full && x.sell && A.itemMeta[x.sell] ? x.sell : x.can || x.fb ? x.item : x.main[0] || x.goal || x.item;
function liveShopSay(x, short){
  if (!x) return ""; if (x.swap) return x.money >= x.left ? `Sell ${x.swap.out} and buy ${x.swap.n}: about ${gG(x.left)} after selling` : `Save for ${x.swap.n}: ${gG(x.left - x.money)} to go, then sell ${x.swap.out}`; if (x.done) return "Every item in your build is done";
  if (x.open) return `Start with ${[...x.open.first, ...x.open.then].join(" + ")}`;
  const lead = x.fb ? `First back: ${x.item}, for this enemy team. ` : x.first && x.paid ? `Finish ${x.item} first: you already have ${x.parts.filter(p => p.have || p.subs.length).map(p => p.have ? p.n : p.subs.join(" and ")).join(" and ")}. ` : "";
  if (x.block) return `Sell ${x.block} first: the shop won't sell you ${x.item} while you carry it`;
  if (x.full) return `Your bag is full: ${x.sell ? `sell ${x.sell}, then build toward ${x.item}` : x.money >= x.left ? `you have the gold for ${x.item}, so free a slot first` : `save up for ${x.item}, ${gG(x.left - x.money)} to go`}`;
  if (x.can) return `${lead}${x.paid ? "Finish" : "Buy"} ${x.item} now: ${gG(x.left)}`;
  if (x.fb) return `${lead}${gG(x.left - x.money)} to go${short ? "" : `, you have ${gG(x.money)}`}`;
  if (x.main.length) return `${lead}Buy ${x.main.join(" + ")} now (${gG(x.cost)}). Then ${gG(x.after)} more finishes ${x.item}${x.more && !short ? `. If you sell ${x.more.sell}, ${x.more.n} fits too` : ""}`;
  return `${lead}Save up for ${x.goal}: ${gG(x.goalLeft)} to go${short ? "" : `, you have ${gG(x.money)}`}`;
}
function liveShopHTML(id){
  const x = liveShop(id); if (!x) return "";
  if (x.swap) return `<p class="bk-say"><b>${esc(liveShopSay(x))}</b>.</p>`;
  if (x.done) return `<p class="bk-live-l">${ICON.check}<span>Every item in your build is done. Spend on Control Wards and an Elixir before fights.</span></p>`;
  if (x.open) return `<p class="bk-say"><b>${esc(liveShopSay(x))}</b>.</p>`;
  const extra = x.full ? [] : x.buys.filter(b => b.boots || b.ward).map(b => b.n);
  return `<div class="bk-live-l"><div class="bk-it">${itemIco(x.item, 40)}<div><small>Building now, from your game</small><strong>${esc(x.item)}</strong><span>${x.paid ? `${gp(x.left)} left (your parts paid ${gp(x.paid)})` : gp(x.left)}</span></div></div>
    <p class="bk-say"><b>${esc(liveShopSay(x))}</b>.</p>${x.parts.length ? `<div class="bk-parts">${x.parts.map(p => `<span class="bk-part${p.have ? " on" : ""}">${itemIco(p.n, 22)}${esc(p.n)}<small>${p.have ? "you have it" : p.paid ? `${gp(gold(p.n) - p.paid)} left` : gp(gold(p.n))}</small></span>`).join("")}</div>` : ""}
    ${extra.length ? `<p class="note">With what's left: ${esc(nameList(extra))}.</p>` : ""}</div>`;
}
/* gold changes every second: only the small live parts are redrawn, not the whole page */
function liveShopTick(){ const id = game.me; document.querySelectorAll("[data-bklive]").forEach(el => { const h = liveShopHTML(id); if (el._h !== h) { el._h = h; el.innerHTML = h; el.hidden = !h; } }); document.querySelectorAll(".lineup li").forEach(li => li.classList.remove("nxt")); const x = liveShop(id); if (x && !x.done && x.k >= 0) { const li = document.querySelectorAll(".lineup li")[x.k]; if (li) li.classList.add("nxt"); } nowTick(); FINAL.tick(); }
/* the enemies' real items during a match (desktop). m: champion id -> finished items and boots; p: the parts they carry. Every pick answers these (react.js) */
let liveFoes = null;
/* the scoreboard, in steps coarse enough that one minion or one assist changes nothing. s: enemy -> [gold ahead or behind that isn't in items yet (kills, levels), times they've killed
   you]; me: 1 while you're clearly ahead, -1 while you're clearly behind, 0 otherwise. Ahead or behind lasts until it has clearly passed */
function liveScore(sc){
  if (!sc || !sc.foes) return null; const F = Object.entries(sc.foes).filter(([, x]) => x), av = F.reduce((t, [, x]) => t + (x.lv || 1), 0) / (F.length || 1), s = {};
  for (const [id, x] of F) { const b = Math.max(-3, Math.min(3, Math.round((150 * ((x.k || 0) - (x.d || 0)) + 250 * ((x.lv || 1) - av)) / 500))) * 500, kb = Math.min(9, x.kb || 0); if (b || kb > 1) s[id] = [b, kb > 1 ? kb : 0]; }
  const m = sc.me || {}, v = (m.k || 0) + (m.a || 0) / 3 - (m.d || 0), was = (liveFoes && liveFoes.me) || 0, me = v >= (was > 0 ? 2 : 4) ? 1 : v <= (was < 0 ? -1.5 : -3) ? -1 : 0;
  return Object.keys(s).length || me ? { s, me } : null;
}
function setLiveFoes(map, sc){
  if (!A || !A.itemMeta || !map) return false; const byNum = setLiveFoes.m || (setLiveFoes.m = Object.fromEntries(Object.keys(A.itemMeta).map(n => [A.itemMeta[n].id, n]))), out = {}, parts = {};
  for (const [c, ids] of Object.entries(map)) { if (!byId[c] || !Array.isArray(ids)) continue; const l = ids.map(i => byNum[GROWN[i] || String(i)]).filter(Boolean).slice(0, 9), f = [...new Set(l.filter(finished))], p = l.filter(n => !finished(n) && gold(n) >= 300 && !/^(Doran's|Control Ward|World Atlas|Bounty of Worlds)/.test(n)); if (f.length) out[c] = f.sort(); if (p.length) parts[c] = p.sort(); }
  /* a part counts from the first back: a Chain Vest at 5 minutes says as much as a Randuin's Omen at 15 */
  const Z = liveScore(sc), k = JSON.stringify(Z ? [out, parts, Z] : [out, parts]), was = foeFeed; foeFeed = true; if (game.fb) { game.fb = null; saveGame(); } if (was && (liveFoes ? liveFoes.k : "[{},{}]") === k) return false; liveFoes = k !== "[{},{}]" ? { m: out, p: parts, k, s: Z ? Z.s : {}, me: Z ? Z.me : 0 } : null; return true;
}
function swapHint(me, names){
  if (!liveInv || liveInv.c !== me.id) return ""; const own = new Set(liveInv.names), used = new Set(), out = [];
  for (const n of liveInv.names) { if (!finished(n) || names.includes(n) || used.has(n)) continue; const from = names.find(x => !own.has(x) && !used.has(x) && BOOTSN.test(x) === BOOTSN.test(n) && !GATE.unique(names.filter(h => h !== x), n)); if (from) { used.add(from); used.add(n); out.push([from, n]); } }
  return out.map(([f, t]) => `<p class="swph2">${itemIco(t, 24)}<span>You bought <b>${esc(t)}</b>, which isn't in this build. Was it instead of <b>${esc(f)}</b>?</span><button type="button" class="linkbtn" data-swapset="${esc(f)}" data-swapto="${esc(t)}">Yes, remember it</button></p>`).join("");
}
/* choosing in the list doesn't save (arrow keys change it on Windows); Save does */
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("[data-swapsave]"); if (!b) return; e.preventDefault(); const s = b.parentElement.querySelector("[data-swapfrom]");
  if (!s || !s.value || !game.me || !A.itemMeta[s.value]) { if (s) s.focus(); toast("Pick the item you bought first."); return; } setSwap(game.me, s.dataset.swapfrom, s.value);
});
document.addEventListener("click", e => {
  const x = e.target.closest && e.target.closest("[data-swapset]"); if (!x || !game.me || !A.itemMeta[x.dataset.swapto]) return; e.preventDefault(); setSwap(game.me, x.dataset.swapset, x.dataset.swapto);
});
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("[data-unswap]"); if (!b || !game.me) return; e.preventDefault();
  const id = game.me, f = b.dataset.unswap, m = { ...mySwapsOf(id) }, t = m[f]; delete m[f]; if (Object.keys(m).length) mySwaps[id] = m; else delete mySwaps[id]; store.set("rcs.swaps", mySwaps); bestCache.clear();
  toast(`${f} is back in the build${t ? ` instead of ${t}` : ""}.`); keepScroll(); const q = document.querySelector(".lineup li.on button"); if (q) q.focus();
});
