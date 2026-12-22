/* ===== Threat model: what the enemy team throws at you, scored 0 to 1 =====
   tank   armor and tankiness (magic resist when you deal magic damage): their tanks and fighters, and the armor they'll have late
   magic  magic damage and ability-power burst: their share of magic damage, plus burst mages and assassins
   heal   healing and shielding: champions who heal or shield, plus healing items they've actually bought (desktop)
   dive   dive, engage and assassins: who jumps on you, and who starts fights with crowd control
   poke   poke and siege: long-range damage that wears you down before a fight
   The scores reorder the middle and late part of a build (THREAT.apply): the item that answers a big threat moves up to item 2 or 3.
   Your first item, the early spike, stays unless a threat is extreme. Every move carries a one-line reason. */
const THREAT = (() => {
  const POKE = new Set(["Xerath","Ziggs","Jayce","Ezreal","Varus","Caitlyn","Lux","Zoe","Vel'Koz","Hwei","Nidalee","Jhin","Kog'Maw","Senna","Karma","Zyra","Brand","Corki","Mel","Smolder","Syndra","Viktor","Orianna","Anivia","Seraphine","Heimerdinger","Azir","Lissandra","Taliyah"]);
  const has = (f, t) => (f.f || []).includes(t), cl = x => Math.max(0, Math.min(1, x)), r2 = x => Math.round(x * 100) / 100;
  const KEYS = ["tank", "magic", "heal", "dive", "poke"];
  const LABEL = { tank: "Tanky", magic: "Magic burst", heal: "Healing", dive: "Dive", poke: "Poke" };
  function of(X){
    const foes = X.foes, late = X.st[2].foes, live = (X.opt && X.opt.live) || {}, ap = X.me.dt === "AP", S = { tank: [], magic: [], heal: [], dive: [], poke: [] }, sum = { tank: 0, magic: 0, heal: 0, dive: 0, poke: 0 };
    const add = (t, f, w) => { if (w <= 0) return; sum[t] += w; S[t].push([f, w]); };
    foes.forEach((f, i) => { const s = late[i] || {}, kd = kindOf(f);
      /* a real tank counts in full, a fighter a little; armor counts from what a soft champion has anyway late in the game */
      add("tank", f, (has(f, "tank") ? 1 : kd === "fighter" || kd === "apfighter" ? .3 : 0) + cl(((ap ? s.MR - 75 : s.AR - 130)) / 150) * .5);
      add("magic", f, (f.dt === "AP" ? .7 : f.dt === "Mix" ? .35 : 0) + (f.dt !== "AD" && has(f, "burst") ? .45 : 0));
      const an = ((f.an || []).find(x => x[0] === "antiheal") || [0, 0])[1], items = Math.min(2.4, (live[f.id] || []).reduce((t, n) => t + CALC.healOf(n, f), 0));
      add("heal", f, (has(f, "heal") ? .8 : 0) + an * .4 + (has(f, "shield") ? .35 : 0) + items * .4);
      add("dive", f, (has(f, "dive") ? .8 : 0) + (has(f, "burst") && has(f, "stealth") ? .7 : 0) + (has(f, "cc") && (has(f, "tank") || has(f, "dive")) ? .25 : 0));
      add("poke", f, (POKE.has(f.n) ? .9 : 0) + (has(f, "ranged") && !has(f, "dive") && ["G", "A"].includes((KIT && KIT[f.n] || {}).k) ? .3 : 0)); });
    const T = { tank: cl(sum.tank / 3), magic: cl((sum.magic - .6) / 2.2), heal: cl(sum.heal / 2.4), dive: cl(sum.dive / 2.6), poke: cl(sum.poke / 2.2) };
    for (const k of KEYS) { T[k] = r2(T[k]); S[k] = S[k].filter(x => x[1] >= .4).sort((a, b) => b[1] - a[1]).map(x => x[0]); } /* only the ones that really bring it are named */
    return { ...T, src: S };
  }
  /* how well an item answers each threat, 0 to 1 */
  function answers(n, me){
    const o = CALC.item(n), x = (typeof ITEMX !== "undefined" && ITEMX[n]) || {}, ap = me.dt === "AP";
    return {
      tank: Math.max(ap ? (x.mpen || 0) / 1.2 : (x.apen || 0) / 1.2, (x.vsTank || 0), o.cur || o.burn ? .7 : 0, n === "Black Cleaver" || n === "Bloodletter's Curse" ? .8 : 0),
      magic: Math.max((x.mr || 0) / 1.1, x.spellshield ? .7 : 0),
      heal: Math.max((x.antiheal || 0) / 1.2, (x.antiShield || 0) * .6),
      dive: Math.max((x.stasis || 0) / 1.2, (x.antiDive || 0)),
      poke: Math.max(o.ls ? .6 : 0, ["Bloodthirster","Spirit Visage","Maw of Malmortius","Warmog's Armor","Dead Man's Plate","Sterak's Gage","Death's Dance","Riftmaker","Kaenic Rookern"].includes(n) ? .7 : 0, (x.antiKite || 0) * .6)
    };
  }
  const why = (t, T, n, from, to, ap) => { const who = nameList(T.src[t].slice(0, 3).map(f => f.n)); const what = { tank: `${who} ${T.src[t].length > 1 ? "are" : "is"} tanky, so cutting through ${ap ? "magic resist" : "armor"} matters sooner`, magic: `${who} deal${T.src[t].length > 1 ? "" : "s"} heavy magic damage`, heal: `${who} heal${T.src[t].length > 1 ? "" : "s"} or shield${T.src[t].length > 1 ? "" : "s"} a lot, so anti-heal comes early`, dive: `${who} will jump on you, so you need to survive the dive sooner`, poke: `${who} poke${T.src[t].length > 1 ? "" : "s"} from range, so sustain matters sooner` }[t];
    return `Moved up ${from - to > 1 ? `${from - to} places` : "one place"}: ${what}.`; };
  /* how much each threat matters to you: a dive hurts a carry most, a tank barely notices it; poke hurts melee more */
  const FEEL = { tank: { T: 0, E: 0 }, heal: { E: .4 }, dive: { F: .6, B: .6, T: .3, E: .8 }, poke: { M: .7, G: .7, A: .7 } };
  /* reorder a build for the threats. lock: how many items at the front are already bought and stay put */
  function apply(X, me, order, lock = 0){
    const T = of(X), o = [...order], moved = [], kk = (X.me && CALC.kitOf(X.me).k) || "", feel = t => T[t] * ((FEEL[t] || {})[kk] ?? 1);
    const big = KEYS.filter(t => feel(t) >= .5).sort((a, b) => feel(b) - feel(a));
    for (const t of big) {
      if (moved.length >= 2) break;
      /* extreme: even the first item; big: item 2; otherwise item 3. Armor pen is weak on two items, so it takes a real front line to go second, and a
         marksman finishes a damage core before an item that only keeps them alive */
      const f = feel(t), late = t === "dive" && kk === "M" ? 9 : t === "tank" ? .95 : t === "magic" && kk === "M" ? 9 : .7, to = Math.max(lock, f >= .95 && t !== "dive" && t !== "magic" ? 0 : f >= late ? 1 : 2);
      let best = -1, bv = .45; o.forEach((n, j) => { if (j <= to || j < lock || moved.some(m => m.n === n)) return; const v = answers(n, me)[t]; if (v > bv) { bv = v; best = j; } });
      if (best < 0) continue;
      /* already answered in time: something earlier covers it */
      if (o.slice(0, to + 1).some(n => answers(n, me)[t] >= .6)) continue;
      /* the first slot is the early spike: only an item that is fine as a first buy can take it, and then only for an extreme threat */
      let at = to; const n = o[best]; if (at === 0 && CALC.posAdj(X, n, 0) < -.15) at = Math.max(lock, 1); if (best <= at) continue;
      o.splice(best, 1); o.splice(at, 0, n); moved.push({ n, t, from: best, to: at, why: why(t, T, n, best, at, me.dt === "AP") });
    }
    return { order: CALC.tidyOrder(X, o, lock), moved, T };
  }
  return { of, answers, apply, KEYS, LABEL };
})();
/* a game view with its later items reordered for the enemy team's threats */
function threatView(me, foes, v){
  if (!v || !foes.length || !v.fixed || v.pure || !KIT || !A || !A.base) return v;
  const k = bestKey(me, foes) + "|th|" + v.bid + "|" + v.core.join() + v.lt.join(); if (bestCache.has(k)) return bestCache.get(k);
  let out = v;
  try { const X = (bestFor(me, foes) || {}).X || gameCtx(inSeat(me), foes), own = mineNow(me) || [], o = [...v.core, ...v.lt], lock = o.findIndex(n => !own.includes(n)), R = THREAT.apply(X, v, o, lock < 0 ? o.length : lock);
    out = { ...v, core: R.order.slice(0, 3), lt: R.order.slice(3), fixed: R.order.slice(1), moved: R.moved.filter(m => R.order.indexOf(m.n) === m.to), threat: R.T }; } catch (e) { out = v; }
  return keepBest(k, out);
}
/* five small meters: what their team brings */
function threatHTML(T){
  if (!T) return ""; const dots = x => { const n = Math.round(x * 5); return `<span class="thd" aria-hidden="true">${[0, 1, 2, 3, 4].map(i => `<i class="${i < n ? "on" : ""}"></i>`).join("")}</span>`; };
  return `<div class="thr" role="list" aria-label="Their team's threats">${THREAT.KEYS.map(t => `<span class="thc${T[t] >= .55 ? " hi" : ""}" role="listitem" aria-label="${THREAT.LABEL[t]}: ${Math.round(T[t] * 5)} of 5"${T.src[t].length ? ` title="${esc(nameList(T.src[t].slice(0, 3).map(f => f.n)))}"` : ""}><span class="thl">${THREAT.LABEL[t]}</span>${dots(T[t])}</span>`).join("")}</div>`;
}
