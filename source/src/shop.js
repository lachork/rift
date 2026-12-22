/* ===== Shopping list: the parts to buy with the gold you'll have, at every stage =====
   The finished items are the plan; this is what you actually buy when you back. For each item in the build it shows what to buy with 800g, 1,300g and
   2,100g (the usual early, mid and late backs). The parts come from bkShop (base.html), the same place the Buy next card asks, with the same reason in mind
   (leadOf), so the list and the card never disagree. Enough to finish the item: finish it, and gold left over goes to the next item's best part. */
const SHOP = (() => {
  const TIERS = [800, 1300, 2100];
  /* what to buy toward `item` for `money`, given the parts you own. why: the reason shown for the item, nextWhy: the one shown for the item after it */
  function buy(item, money, own, X, prev, st, next, why = "", room = 6, nextWhy = ""){
    const L = leadOf(item, own || [], why), r = bkShop(money, item, own || [], false, true, { room, ...L }), buys = r.buys.map(b => ({ ...b })), cost = buys.reduce((t, b) => t + b.cost, 0);
    if (r.can) { const out = { item, finish: true, buys, cost, left: money - cost };
      if (next && out.left >= 300) { const nx = buy(next, out.left, [], X, [...(prev || []), item], st, null, nextWhy); if (!nx.finish && nx.buys.length) { out.buys.push(...nx.buys.map(b => ({ ...b, next }))); out.cost += nx.cost; out.left -= nx.cost; } }
      return out; }
    return { item, finish: false, buys, cost, left: money - cost, toGo: r.finish - cost, goal: r.goal };
  }
  /* every finished item in buying order, with what to buy at each gold amount. live: { item, own, room } while a match is followed, so the item you're on counts what you carry */
  function plan(line, X, says = {}, live = null){
    const its = line.filter(n => n && gold(n) && compsOf(n).length);
    return its.map((n, i) => { const on = live && live.item === n; return { n, cost: gold(n), on, tiers: TIERS.map(g => ({ g, ...buy(n, g, on ? live.own : [], X, its.slice(0, i), 0, its[i + 1], says[n] || "", on ? live.room : 6, says[its[i + 1]] || "") })) }; });
  }
  return { TIERS, buy, plan };
})();
/* what one buy says, in a few words */
function shopCell(t){
  if (!t.buys.length) return `<span class="sh0">${t.goal && t.goal !== t.item ? `Save up for ${esc(t.goal)}` : "Not enough for a part"}</span>`;
  const now = t.buys.filter(b => !b.next), nx = t.buys.filter(b => b.next);
  const chip = b => `<span class="mi" data-gx="${esc(itemTip(b.n))}">${itemIco(b.n, 18)}${b.done ? `Finish ${esc(b.n)}` : esc(b.n)}</span>`;
  return now.map(chip).join('<span class="gt" aria-hidden="true">+</span>') + (nx.length ? `<span class="shn">then ${nx.map(chip).join(" + ")} toward ${esc(nx[0].next)}</span>` : "") + (!t.finish && t.toGo > 0 ? `<small class="shg">${gp(t.toGo)} to go</small>` : "");
}
function shopListHTML(me, names, X){
  /* the next three items you haven't bought: that's what your next backs are for, and a short list stays readable on a phone */
  const own = me && me.id === game.me ? mineNow(me) || [] : [], x = me && me.id === game.me ? liveShop(me.id) : null, live = x && !x.done && !x.open && !x.fb ? { item: x.item, own: liveInv.names.filter(n => !finished(n)), room: Math.max(0, 6 - (liveInv.slots || 0)) } : null, all = SHOP.plan(names, X, me && me.id === game.me ? buyLineNow.says || {} : {}, live), P = all.filter(r => !own.includes(r.n)).slice(0, 3); if (!P.length) return "";
  return `<section class="sec shl"><p class="note" style="margin-top:0">What to buy when you go back to base with about this much gold. The parts that change your next fight most come first. If you can finish an item, do that before starting the next.</p>
    <div class="shrows">${P.map(r => `<div class="shr"><div class="shi">${itemIco(r.n, 28)}<span><strong>${all.indexOf(r) + 1}. ${esc(r.n)}</strong><small>${gp(r.cost)}</small></span></div><dl class="sht">${r.tiers.map(t => `<div><dt>${gp(t.g)}</dt><dd>${shopCell(t)}</dd></div>`).join("")}</dl></div>`).join("")}</div>
    <p class="note pstamp-n">${all.length > P.length ? `Showing your next ${P.length} items; the rest work the same way. ` : ""}Patch ${esc(META.patch)} item costs.</p></section>`;
}
/* ===== Items you've bought (any device): lock them, and the rest of the path is worked out around them ===== */
function boughtBtn(me, n){
  if (!A || !A.itemMeta[n] || BOOTSN.test(n) && !finished(n)) return "";
  const on = boughtNow().includes(n);
  return `<button type="button" class="icon-btn bgt${on ? " on" : ""}" data-havebuy="${esc(n)}" aria-pressed="${on}">${SWITCHES.BOX}${on ? "Bought · tap to undo" : "I bought this"}</button>`;
}
function toggleBought(n){
  if (!game.me || !A.itemMeta[n]) return; if (game.haveFor !== game.me || !Array.isArray(game.have)) { game.have = []; game.haveFor = game.me; }
  const i = game.have.indexOf(n); if (i >= 0) game.have.splice(i, 1); else game.have.push(n);
  saveGame(); renderAll(); toast(i >= 0 ? `${n} unmarked. The path is back to normal.` : `${n} locked in. The rest of the path is built around it.`);
}
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-havebuy]"); if (!b) return; e.preventDefault(); toggleBought(b.dataset.havebuy); });
