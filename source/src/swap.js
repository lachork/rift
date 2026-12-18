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
  const M = {}, sw = {}; for (const [f, t] of Object.entries(s)) { if (!all.includes(f) || all.includes(t) || !A.itemMeta[t] || all.some(h => h !== f && EXCL.some(g => g.includes(t) && g.includes(h)))) continue; M[f] = t; sw[t] = f; } /* a path that already has your item, or one it can't be owned with, is left as it is */
  if (!Object.keys(M).length) return v; const m = n => M[n] || n, L = l => Array.isArray(l) ? l.map(m) : l;
  return { ...v, core: L(v.core), lt: L(v.lt), or: (v.or || []).filter(n => !Object.values(M).includes(n)), fixed: L(v.fixed), b: v.b ? m(v.b) : v.b, sit: (v.sit || []).filter(([, n]) => !Object.values(M).includes(n)), sw };
}
/* the items you might have bought instead: likely ones first (this champion's other paths and situational items), then everything */
function swapChoices(me, from){
  const boots = BOOTSN.test(from), have = new Set([...(me.core || []), ...(me.lt || []), me.b].filter(Boolean)), c = byId[me.id];
  const clash = n => [...have].some(h => h !== from && EXCL.some(g => g.includes(n) && g.includes(h))), fits = n => A.itemMeta[n] && !have.has(n) && n !== from && !clash(n) && (boots ? BOOTSN.test(n) && gold(n) >= 900 && gold(n) <= 1600 : !BOOTSN.test(n) && gold(n) >= 2100);
  /* what kind of item it is: crit, attack speed, lethality, ability power, attack damage or defence */
  const kind = n => { const o = CALC.item(n); return o.crit ? "crit" : o.as && !o.ap ? "as" : o.leth ? "leth" : o.ap ? "ap" : o.ad ? "ad" : "def"; }, k0 = kind(from);
  const sup = (myPos(c || me) || me.r) === "Support", ap = me.dt === "AP", ad = me.dt === "AD";
  /* items that make sense for this champion at all: no support items off support, no ability power on an attack-damage champion and the reverse */
  const sane = n => { const o = CALC.item(n); if (!sup && ["Locket of the Iron Solari","Knight's Vow","Zeke's Convergence","Bandlepipes","Redemption","Mikael's Blessing","Moonstone Renewer","Echoes of Helia","Dawncore","Ardent Censer","Staff of Flowing Water","Shurelya's Battlesong","Whispering Circlet","Imperial Mandate"].includes(n)) return false; if (ad && o.ap && !o.ad && !o.as) return false; if (ap && (o.crit || o.leth || (o.ad && !o.ap && !o.hp))) return false; return true; };
  const before = c ? [...new Set(glog.filter(g => g.me === c.id).flatMap(g => g.ord || g.it || []))] : []; /* what you've bought on this champion before */
  /* the three picks for this game first (Best for this game, Most winning, Your build), then the champion's other paths */
  const foes = c ? (game.foes || []).map(id => byId[id]).filter(Boolean) : [], three = c ? [(() => { try { const x = bestFor(c, foes); return x && x.b; } catch { return null; } })(), winB(c), mineB(c)] : [];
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
  bestCache.clear();
  mySwaps[id] = m; store.set("rcs.swaps", mySwaps);
  toast(`Got it: ${to} instead of ${from}. Rift will show that for ${byId[id].n} from now on.`); keepScroll();
  const b = document.querySelector(".swpn [data-unswap]"); if (b) b.focus();
}
/* in the desktop app, League's feed says what you own. A finished item that isn't in your build is probably a swap: Rift asks once */
let liveInv = null;
const finished = n => A.itemMeta[n] && (BOOTSN.test(n) ? gold(n) >= 900 && gold(n) <= 1600 : gold(n) >= 2100);
function setLiveInv(c, ids){
  if (!A || !A.itemMeta) return false; const byNum = {}; for (const n of Object.keys(A.itemMeta)) byNum[A.itemMeta[n].id] = n;
  const names = ids.map(i => byNum[String(i)]).filter(Boolean), k = c + ":" + names.join(); if (liveInv && liveInv.k === k) return false; liveInv = { c, names, k }; return true;
}
function swapHint(me, names){
  if (!liveInv || liveInv.c !== me.id) return ""; const own = new Set(liveInv.names), used = new Set(), out = [];
  for (const n of liveInv.names) { if (!finished(n) || names.includes(n) || used.has(n)) continue; const from = names.find(x => !own.has(x) && !used.has(x) && BOOTSN.test(x) === BOOTSN.test(n) && !names.some(h => h !== x && EXCL.some(g => g.includes(n) && g.includes(h)))); if (from) { used.add(from); used.add(n); out.push([from, n]); } }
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
