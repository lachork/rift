/* ===== One-shot Q: an extra path in a slot of its own =====
   Logan asked for it for Teemo: the best chance to take someone down with one Q. It never feeds Best for this game or Most winning; it is a card beside them ("slot":1 in builds.json,
   with "pure":"shot").
   One burst is Q, the attack right after it, and what the two set off: Dark Harvest, Stormsurge, Luden's Echo, Lich Bane, and Shadowflame on a low target. The ultimate and the poison
   that follows aren't counted. The items come from a short list and are ordered for the enemies in the game: their health and magic resist, with what they've really bought. What you own leads.
   Numbers: the League wiki, read for patch 26.24. When a patch changes one of them, change it here. */
const SHOT = (() => {
  /* q: Q by rank, qap: its ability power share. aa: the attack's own magic damage by rank, aap: its share */
  const C = { Teemo: { q: [80, 125, 170, 215, 260], qap: .7, aa: [9, 23, 37, 51, 65], aap: .3 } };
  const LIST = ["Stormsurge", "Lich Bane", "Shadowflame", "Rabadon's Deathcap", "Void Staff", "Luden's Echo"], SIG = "Shadowflame";
  const SOULS = [3, 7, 12], RANK = [[4, 1], [5, 3], [5, 5]], FULL = 2; /* at levels 8, 12 and 17: Dark Harvest souls, then the ranks of Q and of the attack's ability */
  const WT = { T: .15, F: .5, B: .7, E: .8 }; /* a tank is nobody's one-shot */
  /* the share of one enemy's full health that one burst takes */
  function burst(X, names, i, e){
    const c = C[X.me.n], l = X.st[i].l, has = n => names.includes(n), O = names.map(CALC.item); let ap = 36, flat = 0, pct = 1; /* Doran's Ring and two adaptive perks */
    for (const o of O) { ap += o.ap || 0; flat += o.mpf || 0; if (o.mpen) pct *= 1 - o.mpen / 100; } if (has("Rabadon's Deathcap")) ap *= 1.3;
    const m = 100 / (100 + Math.max(0, e.MR * pct - flat)), hp = e.HP, [rq, ra] = RANK[i], ad = CALC.base(X.me, l).ad; let left = hp, dh = false;
    const hit = x => { left -= x * m * (has("Shadowflame") && left < hp * .4 ? 1.2 : 1); if (!dh && left < hp * .5) { dh = true; hit(30 + 11 * SOULS[i] + .05 * ap); } };
    hit(c.q[rq - 1] + c.qap * ap); if (has("Luden's Echo")) hit(150 + .1 * ap);
    left -= ad * 100 / (100 + e.AR); hit(c.aa[ra - 1] + c.aap * ap); if (has("Lich Bane")) hit(.75 * ad + .45 * ap);
    if (has("Stormsurge") && hp - left >= hp * .25) hit(125 + .1 * ap);
    return Math.min(1, (hp - left) / hp);
  }
  const team = (X, names, i) => { let s = 0, w = 0; for (const e of X.st[i].foes) { const k = (WT[e.k] || 1) * (e.ow || 1); w += k; s += k * burst(X, names, i, e); } return s / (w || 1); };
  /* the buying order: strong with one item, with two or three, and finished. Shadowflame is always one of the first three */
  function order(X, own, room, boots){
    const memo = new Map(), at = (l, i) => { const k = i + l.slice().sort().join(); if (!memo.has(k)) memo.set(k, team(X, [...l, boots].filter(Boolean), i)); return memo.get(k); };
    const pool = LIST.filter(n => !own.includes(n) && GATE.available(n)); let top = null, tv = -1;
    const go = l => { const left = pool.filter(n => !l.includes(n) && CALC.legal(l, n));
      if (l.length >= room || !left.length) { const s = l.indexOf(SIG); if (pool.includes(SIG) && own.length < 3 && (s < 0 || s > 2)) return; const v = .25 * at(l.slice(0, 1), 0) + .15 * at(l.slice(0, 2), 1) + .2 * at(l.slice(0, 3), 1) + .4 * at(l, FULL); if (v > tv + 1e-9) { tv = v; top = l; } return; }
      for (const n of left) go([...l, n]); };
    go(own.slice(0, room)); return top || own;
  }
  /* the path in a game. b: the build from builds.json, v: its view */
  function view(me, foes, b, v){
    if (!C[me.n]) return v; const all = me.id === game.me ? mineNow(me) || [] : [], own = all.filter(n => !BOOTSN.test(n)), bt = all.find(n => BOOTSN.test(n)) || b.b, l = order(nowCtx(me, foes), own, itemRoom(me.r, bt), bt);
    return { ...v, b: bt, core: l.slice(0, 3), lt: l.slice(3), or: [], sit: [], fixed: l.slice(1), pure: b.pure };
  }
  /* what one burst does with the finished build, to the enemy it hurts most */
  function say(me, foes, v){
    if (!v || !C[me.n] || !foes.length) return ""; const X = nowCtx(me, foes), l = [...v.core, ...v.lt, v.b].filter(Boolean), r = X.st[FULL].foes.map(e => [e.f.n, burst(X, l, FULL, e)]).sort((p, q) => q[1] - p[1])[0], p = Math.round(r[1] * 20) * 5;
    return p >= 100 ? `With the full build, one Q and the attack after it can take ${r[0]} from full health.` : `With the full build, one Q and the attack after it take about ${p}% of ${r[0]}'s health.`;
  }
  return { view, say, order, burst, has: n => !!C[n] };
})();
