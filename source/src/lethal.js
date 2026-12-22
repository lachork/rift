/* ===== The strict path: the third pick on the In game tab =====
   Champions who deal attack damage: every item (boots aside) has Lethality in this patch's item data. No Infinity Edge, no Serylda's, no Lord Dominik's: strict means strict.
   Champions who deal magic damage: lethality does nothing for them, so it's the same idea with magic penetration. Only three such items can be owned together
     (Void Staff and Cryptbloom share a rule), so the last slots are the strongest ability power items, and the card says so.
   Tanks and enchanters: neither makes sense. They get the magic pen card only when ranked players have a damage path on them, otherwise there is no third card.
   The list is fixed by the data; which of them, and in what order, is worked out for the game (Serpent's Fang against shields, Edge of Night against someone who
   starts on you with one spell). The class rules that keep lethality out of a crit build don't apply here, and nothing here reaches the other two picks. */
const LETHAL = (() => {
  const stat = w => Object.keys(A.itemMeta).filter(n => gold(n) >= 2100 && GATE.available(n) && !BOOTSN.test(n) && CALC.FXI[n] && A.itemMeta[n].s.includes(w));
  const listFor = (c, kind) => stat(kind === "leth" ? "Lethality" : "Magic Penetration").filter(n => !(A.base[c.id] && A.base[c.id][9] >= 350 && CALC.RANGED_NO.includes(n)) && !(A.base[c.id] && A.base[c.id][9] < 350 && CALC.MELEE_NO.includes(n)));
  /* which strict path suits a champion: "leth", "mpen" or none */
  function kind(c){
    if (!KIT || !A || !A.base || !A.base[c.id]) return null; needKit([c]); const k = KIT[c.n], ap = buildsOf(c).some(b => b.n && b.type === "ap");
    if (k.k === "T" || k.k === "E") return ap && c.dt !== "AD" ? "mpen" : null;
    if (c.dt === "AD") return "leth"; if (c.dt === "AP") return "mpen"; return k.t === "m" || ["B", "A", "G"].includes(k.k) ? "mpen" : "leth";
  }
  const STD = ["Garen", "LeeSin", "Ahri", "Caitlyn", "Thresh"], label = k => k === "leth" ? "Lethality" : "Magic pen";
  /* what this game asks of each item, on top of the maths */
  function nudges(X, me){
    const f = X.foes, has = (x, t) => (x.f || []).includes(t), tag = (x, t) => ((x.an || []).find(y => y[0] === t) || [0, 0])[1], w = x => (X.opt.fw || {})[x.id] || 1;
    const shields = X.tags.antiShield || 0, pick = f.reduce((t, x) => t + (tag(x, "spellshield") >= 1 ? .5 : 0) + (tag(x, "antiCC") >= 1.2 || tag(x, "qss") >= 1 ? .4 : 0) + (has(x, "burst") && x.dt === "AP" ? .3 : 0) * w(x), 0), lane = me.r === "Support" || me.r === "Jungle";
    return { "Serpent's Fang": shields >= 1.2 ? .05 * Math.min(3, shields) : -.08, "Edge of Night": pick >= 1 ? Math.min(.1, .035 * pick) : -.09, "Umbral Glaive": lane ? .03 : -.03, "The Collector": CALC.kitOf(me).c >= .35 || CALC.kitOf(me).k === "M" ? .05 : -.02, "Youmuu's Ghostblade": lane || CALC.kitOf(me).k === "S" ? .01 : -.01 };
  }
  function of(me, foes){
    const kd = kind(me); if (!kd) return null; me = inSeat(me); const real = foes.length ? foes : STD.map(i => byId[i]).filter(Boolean), N = foes.length ? REACT.now(foes) : null, k = bestKey(me, foes) + "|strict|" + (N ? N.k : ""); if (bestCache.has(k)) return bestCache.get(k);
    let out = null;
    try {
      needKit([me, ...real, ...teamOf(me)]); const base = buildsOf(byId[me.id]), src = base.find(b => b.n && b.type === (kd === "leth" ? "lethality" : "ap")) || base.find(b => !b.pure && b.type === (kd === "leth" ? "lethality" : "ap")) || winB(byId[me.id]);
      const own = (mineNow(me) || []).filter(n => !BOOTSN.test(n)), hb = (mineNow(me) || []).find(n => BOOTSN.test(n)), b0 = hb || (kd === "mpen" ? "Sorcerer's Shoes" : src.b), room = itemRoom(me.r, b0), L = listFor(me, kd);
      const X = { ...CALC.ctx({ ...me, b: b0 }, real, { team: teamOf(me), opp: foes.length ? realOpp(me, foes) : null, live: N ? N.m : undefined, fw: N ? N.fw : undefined }) }; X.nud = nudges(X, me);
      let R = CALC.solve(X, { items: L, strict: 1, wide: 1, keep: own, boots: b0 || undefined, room: Math.min(room, kd === "leth" ? L.length + own.length : own.length + 3) }), l = R ? R.order : [];
      if (own.length) l = [...own, ...l.filter(n => !own.includes(n))];
      /* magic pen runs out after three: the rest is ability power, best first */
      if (kd === "mpen" && l.length < room) { const ap = Object.keys(A.itemMeta).filter(n => !l.includes(n) && GATE.available(n) && gold(n) >= 2600 && CALC.item(n).ap && !CALC.item(n).ad && !CALC.SUP.includes(n) && CALC.FXI[n] && !CALC.MELEE_NO.includes(n)); const R2 = CALC.solve({ ...X, pure: 1 }, { items: [...new Set([...l, ...ap])], strict: 1, wide: 1, keep: l, boots: b0 || undefined, room }); if (R2) l = [...l, ...R2.order.filter(n => !l.includes(n))]; }
      if (l[0] !== own[0] && ["Serpent's Fang", "Edge of Night"].includes(l[0])) [l[0], l[1]] = [l[1], l[0]]; /* an answer to them, not a first item */
      l = l.slice(0, room); if (l.length < 3) throw 0;
      const nm = label(kd), b = { ...src, id: "lethal", label: nm, type: kd === "leth" ? "lethality" : "ap", core: l.slice(0, 3), lt: l.slice(3), or: [], b: b0 || "", pure: kd, own: 1, n: undefined, fun: undefined, off: undefined, view: undefined, room: null, kind: kd,
        pro: kd === "leth" ? "Every item has lethality: flat armor pen that hits soft targets hardest." : `Every magic pen item you can own together (${l.filter(n => L.includes(n)).length}), then ability power.`, con: "Nothing here keeps you alive for long.", when: kd === "leth" ? "They are soft and you're ahead." : "They haven't bought magic resist." };
      b.view = seatView(me, { ...viewOf(byId[me.id], { ...b, id: "lethal-" + k }), bid: "lethal", blabel: nm, btype: b.type, bown: true, pure: kd, core: b.core, lt: b.lt, or: [], sit: [], fixed: l.slice(1), b: b.b, strict: 1 }); VIEWS.delete(me.id + ":lethal-" + k);
      b.view = { ...b.view, core: b.core, lt: b.lt, or: [], fixed: l.slice(1) }; out = b;
    } catch (e) { out = null; }
    return keepBest(k, out);
  }
  /* an honest line on how it does here, from the calculator: its damage over the whole game (first item, first three, finished) and how it holds up, against Best for this game */
  function fit(me, foes){
    const b = of(me, foes), best = foes.length && bestFor(me, foes); if (!b || !best) return null; const c = inSeat(me), N = REACT.now(foes), k = bestKey(c, foes) + "|sfit|" + (N ? N.k : ""); if (bestCache.has(k)) return bestCache.get(k);
    const X = nowCtx(me, foes), bv = gameViewOf(me, foes, best.b), W = swift() ? [.28, .44, .28] : [.2, .35, .45], at = (v, i) => { const l = [...v.core, ...v.lt]; return CALC.score(X, [...l.slice(0, [1, 3, 9][i]), i ? v.b : ""].filter(Boolean), i, true); }, S = [0, 1, 2].map(i => [at(b, i), at(bv, i)]), avg = f => S.reduce((t, [p, q], i) => t + W[i] * f(p, q), 0),
      d = Math.round((Math.exp(avg((p, q) => Math.log(p.kill / q.kill))) - 1) * 100), dv = avg((p, q) => p.v - q.v), w = b.kind === "leth" ? "armor" : "magic resist", t = b.kind === "leth" ? "ar" : "mr";
    const st = N && N.L.filter(B => B[t] >= 45).sort((p, q) => q[t] - p[t]).slice(0, 2), as = b.kind === "leth" && CALC.kitOf(c).k === "M" && buildsOf(byId[me.id]).some(x => x.n && x.b === "Berserker's Greaves") && !buildsOf(byId[me.id]).some(x => x.n && x.type === "lethality"), why = st && st.length ? ` ${nameList(st.map(B => B.f.n))} ${st.length > 1 ? "are" : "is"} buying ${w}, which blunts it.` : as ? ` ${me.n} needs attack speed, and this has none.` : "";
    const lv = dv >= -.07 && d >= -12 ? 2 : d >= 3 || dv >= -.2 && d >= -25 ? 1 : 0, wd = lv === 2 ? "Strong here" : d >= 3 ? "Risky here" : lv ? "Okay here" : "Weak here"; return keepBest(k, { d, lv, word: wd, text: `${wd}: ${d >= 3 ? `${d}% more damage than` : d <= -3 ? `${-d}% less damage${!lv && d > -20 ? " and less safety" : ""} than` : "about the same damage as"} Best for this game${d >= -2 ? wd === "Risky here" ? ", but you die much sooner" : ", but nothing in it keeps you alive" : ""}.${d < -2 && lv < 2 ? why : ""}` });
  }
  return { kind, of, fit, listFor, label };
})();
const strictB = (me, foes = me && me.id === game.me ? foesNow() : []) => me && KIT && A && A.base ? LETHAL.of(me, foes) : null;
