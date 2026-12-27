/* ===== The item gate =====
   Every item Rift recommends passes the same five checks, whichever list it lands in (Best for this game, Most winning, the
   champion page, swaps, the next buy):
     1. it exists in this patch's item data (assets/meta.json, read from Riot's Data Dragon for the patch Rift shows)
     2. it can be bought on Summoner's Rift this patch (meta o:0 marks an item Riot removed or took out of the store)
     3. it's a real upgrade on what is already chosen: not owned, not the same item grown (Muramana is Manamune), and, when the game
        is known, it adds damage, survival or a counter you need
     4. it doesn't break a uniqueness rule (one Last Whisper item, one Blight, one Hydra, one Spellblade, one Lifeline, one spell
        shield, one pair of boots...)
     5. it fits the champion's damage profile and role. Extreme mismatches are hard no's: ability power on an attack-damage
        champion and the reverse, ranged-only items on melee champions, support items off support, tank items with no damage on
        a carry, crit or lethality on a tank or enchanter, and lethality on a crit build (Edge of Night on a standard crit
        Caitlyn). The champion's own ranked builds are proof an item fits, so those are always allowed. The damage-only path
        (Logan's third path) is damage on purpose, so the class rules don't apply to it; damage type and range still do.
   Each check answers with a reason in plain words, or "" when the item passes. */
const GATE = (() => {
  const meta = n => (typeof A !== "undefined" && A && A.itemMeta && A.itemMeta[n]) || null;
  const exists = n => !!meta(n);
  const available = n => { const m = meta(n); return !!m && m.g > 0 && m.o !== 0; };
  const GROWN = { "Muramana": "Manamune", "Seraph's Embrace": "Archangel's Staff", "Fimbulwinter": "Winter's Approach" };
  const root = n => GROWN[n] || n, isBoots = n => /Boots|Greaves|Treads|Shoes|Steelcaps/.test(n);
  /* Riot's unique groups (EXCL holds the build engine's list; the rest are the wiki's Item group page): the shop refuses a second item from the same one.
     Archangel's Staff is a lifeline too, and the support item Bloodsong is a Spellblade */
  const groups = () => [...EXCL, ["Bloodsong","Trinity Force","Iceborn Gauntlet","Lich Bane","Essence Reaver","Dusk and Dawn"], [...LIFELINE, "Archangel's Staff"], ["Banshee's Veil","Edge of Night"], ["Mercurial Scimitar","Quicksilver Sash"], ["Archangel's Staff","Manamune","Winter's Approach","Whispering Circlet"]];
  /* the parts follow the same rule: with a Hexdrinker in your bag the shop won't sell you an Immortal Shieldbow. Returns the part that is in the way, unless the item is built from it */
  const PARTS = [["Hexdrinker", "Sterak's Gage"], ["Last Whisper", "Black Cleaver"], ["Blighting Jewel", "Void Staff"], ["Verdant Barrier", "Banshee's Veil"], ["Tiamat", "Titanic Hydra"], ["Sheen", "Trinity Force"], ["Bami's Cinder", "Sunfire Aegis"], ["Tear of the Goddess", "Manamune"], ["Quicksilver Sash", "Mercurial Scimitar"]];
  const blocker = (parts, n) => { const r = root(n), uses = x => { const c = (meta(x) || {}).c || []; return [...c, ...c.flatMap(uses)]; }, u = uses(r); for (const [p, like] of PARTS) if (p !== r && parts.includes(p) && !u.includes(p) && groups().some(g => g.includes(like) && g.includes(r))) return p; return ""; };
  function unique(have, n){
    const r = root(n); if (have.some(h => root(h) === r)) return `${n} is already in the build`;
    if (isBoots(n) && have.some(h => h !== n && isBoots(h))) return "only one pair of boots";
    for (const g of groups()) if (g.includes(r)) { const h = have.find(x => root(x) !== r && g.includes(root(x))); if (h) return `can't be owned with ${h}`; }
    return "";
  }
  const st = n => CALC.item(n), crit = n => !!st(n).crit, lethOnly = n => { const o = st(n); return (o.leth || 0) >= 10 && !o.crit; };
  const dmg = o => !!(o.ad || o.ap || o.as || o.crit || o.leth);
  /* what ranked players build on this champion (any path with a ranked number), and which lethality items they mix into crit */
  const rk = new Map();
  function rankedOf(me){
    const c = byId[me.id] || me, k = c.n + "|" + (BLD ? BLD.p : ""); let x = rk.get(k); if (x) return x;
    const l = typeof buildsOf === "function" ? buildsOf(c).filter(b => b.n) : [], all = new Set(), mix = new Set();
    for (const b of l) { const s = [...b.core, ...(b.lt || [])]; s.forEach(n => all.add(n)); if (s.filter(crit).length >= 2) s.filter(lethOnly).forEach(n => mix.add(n)); }
    const paths = new Set(typeof buildsOf === "function" ? buildsOf(c).flatMap(b => [...b.core, ...(b.lt || [])]) : []); /* Rift's own paths too: a tanky Graves is a plan, not a mistake */
    x = { all, mix, paths }; rk.set(k, x); return x;
  }
  const kitK = me => { try { return CALC.kitOf(me).k; } catch (e) { return ({ marksman: "M", mage: "G", assassin: "S", fighter: "F", apfighter: "B", tank: "T", enchanter: "E" })[kindOf(me)] || "F"; } };
  const isMix = me => me.dt === "Mix" || me.n === "Katarina" || (KIT && KIT[me.n] && KIT[me.n].t === "x");
  const melee = me => !!(A && A.base && A.base[me.id] && A.base[me.id][9] < 350);
  /* check 5, one item on its own */
  /* only the real game rules on range: Runaan's bolts are ranged-only, and Hexoptics does nothing up close */
  const MELEE_HARD = ["Runaan's Hurricane","Hexoptics C44"], RANGED_HARD = [];
  function fits(me, n, opt = {}){
    if (isBoots(n)) return "";
    const o = st(n), R = rankedOf(me), k = kitK(me), sup = (me.r === "Support");
    if (R.all.has(n)) return ""; /* ranked players build it on this champion: it fits */
    if (!sup && CALC.SUP.includes(n) && !(n === "Imperial Mandate" && me.dt === "AP")) return `${n} is a support item`;
    if (melee(me) && MELEE_HARD.includes(n)) return `${n} only works for ranged champions`;
    if (!melee(me) && RANGED_HARD.includes(n)) return `${n} only works for melee champions`;
    if (!isMix(me) && me.dt === "AP" && !o.ap && (o.ad || o.crit || o.leth)) return `${n} is attack damage, and ${me.n} deals magic damage`;
    if (!isMix(me) && me.dt === "AD" && o.ap && !(o.ad && o.as)) return `${n} is ability power, and ${me.n} deals physical damage`;
    if (opt.pure) return ""; /* the damage-only path is damage on purpose, whoever plays it */
    if (["M","G","S","A"].includes(k) && !dmg(o) && !CALC.AURA[n] && !R.paths.has(n)) return `${n} is a tank item, and ${me.n} is a damage dealer`;
    if ((k === "T" || k === "E") && (o.crit || lethOnly(n)) && !(me.core || []).includes(n)) return `${n} is a carry item, and ${me.n} is a ${k === "T" ? "tank" : "support"}`;
    return "";
  }

  /* check 5, the whole set: a crit build keeps to crit. Lethality only joins it when ranked players mix it in on this champion */
  function setFits(me, set, anchor = []){
    const R = rankedOf(me), L = set.filter(lethOnly), anc = new Set(anchor), free = n => !anc.has(n) && !R.all.has(n);
    /* a lethality path (its first items are lethality) stays lethality: no crit stack on top of it */
    if (anchor.some(lethOnly) && anchor.filter(crit).length < 2 || L.length >= 2 && set.filter(crit).length < 2) { const C = set.filter(n => crit(n) && !(st(n).leth >= 10)); const bad = C.length >= 2 && C.find(free); return bad ? `${bad} is crit, and this is a lethality build` : ""; }
    /* a crit build keeps to crit: lethality only joins when ranked players mix it in on this champion */
    if (set.filter(crit).length >= 2) { const bad = L.find(n => !anc.has(n) && !R.mix.has(n)); return bad ? `${bad} is lethality, and this is a crit build` : ""; }
    /* a marksman with one stray lethality item */
    if (kitK(me) === "M" && L.length === 1 && free(L[0])) return `${L[0]} is lethality on a marksman build that isn't built around lethality`;
    return "";
  }

  /* checks 1-4 for one item against what's already chosen; check 5 for the item */
  function why(me, have, n, opt = {}){
    if (!exists(n)) return `${n} isn't in patch ${META.patch}'s items`;
    if (!available(n)) return `${n} can't be bought on Summoner's Rift in patch ${META.patch}`;
    return unique(have, n) || fits(me, n, opt);
  }
  const ok = (me, have, n, opt) => !why(me, have, n, opt);
  /* the whole list, in order. keep: items that stay whatever (you own them). X: the game, for the "adds something" check.
     Returns the list that passes and what was taken out, each with its reason */
  function check(me, list, opt = {}){
    const keep = new Set(opt.keep || []), out = [], dropped = [], have = [...(opt.have || [])].filter(Boolean);
    for (const n of list) { if (!n) continue; const w = keep.has(n) ? (exists(n) ? "" : why(me, [], n)) : why(me, [...have, ...out], n, opt); if (w) dropped.push({ n, why: w }); else out.push(n); }
    let bad = setFits(me, out, [...keep, ...(opt.anchor || [])]); while (bad) { const n = out.slice().reverse().find(x => !keep.has(x) && bad.startsWith(x)); if (!n) break; out.splice(out.indexOf(n), 1); dropped.push({ n, why: bad }); bad = setFits(me, out, [...keep, ...(opt.anchor || [])]); }
    if (opt.X && out.length >= 3) for (const n of out.slice()) { if (keep.has(n) || isBoots(n) || CALC.AURA[n] || st(n).ut.length) continue; const w = CALC.worth(opt.X, out, opt.boots || "", n); if (w.dmg <= 0 && w.live <= 0) { out.splice(out.indexOf(n), 1); dropped.push({ n, why: `${n} adds nothing to this build in this game` }); } }
    return { list: out, dropped };
  }
  return { exists, available, blocker, unique, fits, setFits, why, ok, check, root, rankedOf, clear: () => rk.clear() };
})();
