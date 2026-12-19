/* ===== Shopping list: the parts to buy with the gold you'll have, at every stage =====
   The finished items are the plan; this is what you actually buy when you back. For each item in the build, Rift picks the parts
   to buy with 800g, 1,300g and 2,100g (the usual early, mid and late backs):
     - the parts that make you strongest right now, judged with the same maths as the build (CALC.score at that item's stage),
       plus a little for the gold they put toward the item, so they build toward the next spike and give stats today
     - a whole part beats the pieces of a bigger one only when it's worth more right now
     - enough to finish the item: finish it. Gold left over after finishing goes to the next item's best part (finishing a strong
       item always comes before starting an expensive new one)
   Without an enemy team there is no game to judge by, so parts are ranked by Rift's back table (BACK_PRI) and their size. */
const SHOP = (() => {
  const TIERS = [800, 1300, 2100];
  const stageOf = i => i < 1 ? 0 : i < 3 ? 1 : 2;
  function value(X, prev, n, st){
    if (X) { try { return CALC.score(X, [...prev, n], st) - CALC.score(X, prev, st) + gold(n) * .00006; } catch (e) {} }
    return bpri(n) * .05 + gold(n) * .0001;
  }
  /* the best parts toward `item` for `money`, given the parts you own and the items already finished (prev) */
  function buy(item, money, own, X, prev, st, next){
    const parts = bkParts(item, own || []), paid = parts.reduce((t, p) => t + p.paid, 0), finish = gold(item) - paid;
    if (money >= finish) { const left = money - finish, out = { item, finish: true, buys: [{ n: item, cost: finish, done: true }], cost: finish, left };
      if (next && left >= 300) { const nx = buy(next, left, [], X, [...prev, item], st, null); if (!nx.finish && nx.buys.length) { out.buys.push(...nx.buys.map(b => ({ ...b, next }))); out.cost += nx.cost; out.left -= nx.cost; } }
      return out; }
    /* each missing part: skip it, buy it whole, or buy some of its own parts */
    const opts = parts.filter(p => !p.have).map(p => { const subs = compsOf(p.n).filter(s => !p.subs.includes(s)), o = [[], [{ n: p.n, cost: gold(p.n) - p.paid }]];
      const k = subs.length; for (let m = 1; m < 1 << k; m++) o.push(subs.filter((_, i) => m >> i & 1).map(s => ({ n: s, cost: gold(s), sub: p.n }))); return o; });
    let best = { v: 0, buys: [], cost: 0 }; const vc = new Map(), V = n => { if (!vc.has(n)) vc.set(n, value(X, prev, n, st)); return vc.get(n); };
    const rec = (i, buys, cost, v) => { if (cost > money) return; if (v > best.v) best = { v, buys, cost }; if (i === opts.length) return; for (const o of opts[i]) { const c = o.reduce((t, b) => t + b.cost, 0); rec(i + 1, o.length ? [...buys, ...o] : buys, cost + c, v + o.reduce((t, b) => t + V(b.n), 0)); } };
    rec(0, [], 0, 0);
    return { item, finish: false, buys: best.buys, cost: best.cost, left: money - best.cost, toGo: finish - best.cost };
  }
  /* every finished item in buying order, with what to buy at each gold amount */
  function plan(line, X){
    const out = []; const its = line.filter(n => n && gold(n) && compsOf(n).length);
    its.forEach((n, i) => { const prev = its.slice(0, i), st = stageOf(i); out.push({ n, cost: gold(n), tiers: TIERS.map(g => ({ g, ...buy(n, g, [], X, prev, st, its[i + 1]) })) }); });
    return out;
  }
  return { TIERS, buy, plan };
})();
/* what one buy says, in a few words */
function shopCell(t){
  if (!t.buys.length) return `<span class="sh0">Not enough for a part</span>`;
  const now = t.buys.filter(b => !b.next), nx = t.buys.filter(b => b.next);
  const chip = b => `<span class="mi" data-gx="${esc(itemTip(b.n))}">${itemIco(b.n, 18)}${b.done ? `Finish ${esc(b.n)}` : esc(b.n)}</span>`;
  return now.map(chip).join('<span class="gt" aria-hidden="true">+</span>') + (nx.length ? `<span class="shn">then ${nx.map(chip).join(" + ")} toward ${esc(nx[0].next)}</span>` : "") + (!t.finish && t.toGo > 0 ? `<small class="shg">${gp(t.toGo)} to go</small>` : "");
}
function shopListHTML(me, names, X){
  /* the next three items you haven't bought: that's what your next backs are for, and a short list stays readable on a phone */
  const own = me && me.id === game.me ? boughtNow() : [], all = SHOP.plan(names, X), P = all.filter(r => !own.includes(r.n)).slice(0, 3); if (!P.length) return "";
  return `<section class="sec shl"><p class="note" style="margin-top:0">What to buy when you back with about this much gold. Parts that make you strongest now and build toward the next item come first; enough to finish means finish it before starting the next.</p>
    <div class="shrows">${P.map(r => `<div class="shr"><div class="shi">${itemIco(r.n, 28)}<span><strong>${all.indexOf(r) + 1}. ${esc(r.n)}</strong><small>${gp(r.cost)}</small></span></div><dl class="sht">${r.tiers.map(t => `<div><dt>${gp(t.g)}</dt><dd>${shopCell(t)}</dd></div>`).join("")}</dl></div>`).join("")}</div>
    <p class="note pstamp-n">${all.length > P.length ? `Showing your next ${P.length} items; the rest work the same way. ` : ""}Patch ${esc(META.patch)} item costs.</p></section>`;
}
/* ===== Items you've bought (any device): lock them, and the rest of the path is worked out around them ===== */
function boughtBtn(me, n){
  if (!A || !A.itemMeta[n] || BOOTSN.test(n) && !finished(n)) return "";
  const on = boughtNow().includes(n);
  return `<button type="button" class="icon-btn bgt${on ? " on" : ""}" data-havebuy="${esc(n)}" aria-pressed="${on}">${on ? `${ICON.check}Bought · tap to undo` : "I bought this"}</button>`;
}
function toggleBought(n){
  if (!game.me || !A.itemMeta[n]) return; if (game.haveFor !== game.me || !Array.isArray(game.have)) { game.have = []; game.haveFor = game.me; }
  const i = game.have.indexOf(n); if (i >= 0) game.have.splice(i, 1); else game.have.push(n);
  saveGame(); renderAll(); toast(i >= 0 ? `${n} unmarked. The path is back to normal.` : `${n} locked in. The rest of the path is built around it.`);
}
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-havebuy]"); if (!b) return; e.preventDefault(); toggleBought(b.dataset.havebuy); });
