/* ===== Best for this game =====
   A build worked out by CALC for the champion you play and the five you face. It ignores what's popular. It behaves like any other build
   (viewOf, upgradePath, copy, save, log), under the id "best". Runes come from the champion's closest ready-made path. */
/* one plain sentence on what each item is for */
const ITEM_WHY = {
  "Blade of The Ruined King": "Every hit takes a share of their current health, and heals you.", "Kraken Slayer": "Every third hit lands extra damage, and you attack fast enough to trigger it often.", "Guinsoo's Rageblade": "You attack faster the longer you keep hitting, and your bonus hit effects trigger more.", "Terminus": "Each hit makes you tougher and cuts into their armor and magic resist.", "Wit's End": "Attack speed and magic damage on every hit, with magic resist for their casters.", "Nashor's Tooth": "Attack speed for a champion who uses ability power, plus magic damage on every hit.",
  "Statikk Shiv": "Your hits jump to nearby enemies, so you clear waves fast and hurt groups.", "Stormrazor": "A strong first hit, with attack damage, speed and crit together.", "Rapid Firecannon": "Lets you start a fight from farther away.", "Runaan's Hurricane": "Your attacks hit two more enemies, which adds up when they stand together.", "Yun Tal Wildarrows": "A big burst of attack speed in fights, and crit that grows as you attack.", "Hexoptics C44": "Hits harder the farther away you stand.", "Navori Flickerblade": "Each attack brings your abilities back sooner.", "Phantom Dancer": "The most attack speed of any crit item, and you can walk through minions.", "Fiendhunter Bolts": "Your ultimate makes your next three attacks crit.",
  "Infinity Edge": "Makes every crit hit much harder, once you have crit from other items.", "The Collector": "Finishes off anyone left on low health.", "Bloodthirster": "Heals you as you attack and adds a shield when you're full.", "Immortal Shieldbow": "A big shield the moment you drop low.", "Essence Reaver": "Extra damage on the attack after each ability, and you never run out of mana.", "Trinity Force": "Extra damage on the attack after each ability, with speed and health.", "Iceborn Gauntlet": "Slows people when you hit them after an ability.", "Lich Bane": "A heavy magic hit on the attack after each ability.", "Dusk and Dawn": "Your attack after each ability hits twice and heals you.",
  "Black Cleaver": "Your hits shred armor, which helps every teammate who deals physical damage.", "Eclipse": "Two quick hits give you a shield.", "Spear of Shojin": "Your abilities come back sooner and hit harder the longer you fight.", "Sundered Sky": "Your first hit on each enemy crits and heals you.", "Death's Dance": "Spreads the damage you take over time, so a burst doesn't kill you.", "Sterak's Gage": "A big shield when you drop low, and more damage from your own health.", "Maw of Malmortius": "A shield against magic when you drop low.", "Guardian Angel": "Brings you back once if they manage to kill you.", "Overlord's Bloodmail": "Turns your health into attack damage.", "Endless Hunger": "Turns your attack damage into ability haste, and healing when you take someone down.",
  "Titanic Hydra": "Your hits deal more the more health you have.", "Ravenous Hydra": "Heals you from everything you hit and clears waves.", "Profane Hydra": "A slash around you that finishes combos on low targets.", "Stridebreaker": "A slow when you jump in, so they can't walk away.", "Hullbreaker": "Takes towers fast when you push alone.", "Experimental Hexplate": "Speeds you up for a few seconds after your ultimate.", "Manamune": "Grows with your mana into extra damage on every hit and ability.", "Voltaic Cyclosword": "Charges up a hit that takes a share of their health.", "Opportunity": "Armor pen for the start of a fight.", "Hubris": "Grows stronger with every kill you get.", "Axiom Arc": "Brings your ultimate back sooner after each kill.", "Bastionbreaker": "Adds true damage to your abilities, which no armor can block.", "Umbral Glaive": "Extra true damage when they can't see you coming, and it clears wards.", "Edge of Night": "Blocks one ability, so they can't start on you.", "Serylda's Grudge": "Cuts through armor, and slows anyone who is already low.", "Chempunk Chainsword": "Cuts their healing while you fight.", "Mercurial Scimitar": "Press it to break out of crowd control.", "Mortal Reminder": "Cuts through armor and cuts their healing.",
  "Rabadon's Deathcap": "Multiplies all the ability power you already have.", "Shadowflame": "Your magic damage crits enemies who are low on health.", "Stormsurge": "Extra lightning damage when you burst someone quickly.", "Luden's Echo": "A burst of extra damage on your first ability, and mana for lane.", "Blackfire Torch": "A burn on every ability, stronger the more enemies you hit.", "Liandry's Torment": "Burns a share of their health, so it stays strong on tanks.", "Malignance": "Your ultimate comes back sooner and burns the ground.", "Horizon Focus": "Shows you where they are when you hit from far away.", "Cosmic Drive": "Haste and move speed, so you cast more and stay out of reach.", "Riftmaker": "You deal more and heal more the longer you fight.", "Actualizer": "Spend more mana for stronger, faster spells.", "Void Staff": "Goes through a big part of their magic resist.", "Cryptbloom": "Goes through magic resist, and heals your team after a kill.", "Bloodletter's Curse": "Each spell shreds magic resist, which helps your team's other casters too.", "Archangel's Staff": "Grows into a lot of ability power, plus a shield when you're low.", "Rod of Ages": "Grows stronger for ten minutes and keeps healing you.", "Zhonya's Hourglass": "Press it to become untouchable for a moment.", "Banshee's Veil": "Blocks one ability, so they can't start on you.", "Rylai's Crystal Scepter": "Your abilities slow, so they can't get to you or away from you.", "Morellonomicon": "Cuts their healing with every ability.", "Hextech Gunblade": "A burst of magic damage and a slow you can press.", "Hextech Rocketbelt": "A short dash to land your combo or escape.", "Imperial Mandate": "Marks the people you slow or stun so your team hits them harder.",
  "Sunfire Aegis": "Burns everyone standing near you.", "Hollow Radiance": "Magic resist, and a burn for everyone near you.", "Unending Despair": "Drains everyone near you, so you heal while you stand in the fight.", "Heartsteel": "Gives you more health for good each time it charges up.", "Warmog's Armor": "A huge health bar that refills when you step out.", "Jak'Sho, The Protean": "Your armor and magic resist grow the longer you fight.", "Spirit Visage": "Magic resist, and all your healing gets stronger.", "Kaenic Rookern": "A large magic shield at the start of every fight.", "Force of Nature": "The best magic resist against repeated spells.", "Frozen Heart": "Slows the attack speed of everyone near you.", "Randuin's Omen": "Takes 30% off every crit, and can slow everyone near you.", "Thornmail": "Cuts the healing of anyone who attacks you.", "Dead Man's Plate": "Gets you to the fight faster.", "Abyssal Mask": "Enemies near you take more magic damage from your whole team.", "Winter's Approach": "Grows with your mana into health and a shield.", "Protoplasm Harness": "Extra health and healing when you drop low.",
  "Serpent's Fang": "Cuts the shields they rely on.", "Youmuu's Ghostblade": "Speed to reach someone before they can react.", "Lord Dominik's Regards": "Cuts through armor, and hits harder the more health they have.",
  "Locket of the Iron Solari": "A shield for your whole team when the burst comes.", "Knight's Vow": "Takes some of your carry's damage onto you and heals you for what they deal.", "Zeke's Convergence": "A slowing storm around you after your ultimate.", "Bandlepipes": "Your crowd control gives your teammates attack speed.", "Ardent Censer": "Your heals and shields give a carry attack speed.", "Staff of Flowing Water": "Your heals and shields give casters ability power and haste.", "Moonstone Renewer": "Your heals and shields bounce to a second teammate.", "Echoes of Helia": "Damage you deal comes back as healing for your team.", "Redemption": "A large heal you can drop on a fight, even from far away.", "Dawncore": "Makes every heal and shield bigger.", "Mikael's Blessing": "Press it to free a teammate from crowd control.", "Shurelya's Battlesong": "Speeds up your whole team to start or leave a fight.", "Whispering Circlet": "More mana turns into stronger heals and shields."
};
const bestCache = new Map();
/* a brand-new champion without a profile yet gets a plain one for its class, so the maths still works on patch day */
const KIT_DEF = { marksman: ["M",.8,[170,120,0],"p",8,0,[220,90,0],20,[0,0,0],0,0,0], mage: ["G",.1,[440,0,200],"m",7,0,[350,0,90],0,[0,0,0],0,0,0], assassin: ["S",.45,[400,250,0],"p",6,0,[280,150,0],10,[0,0,0],1,0,0], fighter: ["F",.65,[300,250,0],"p",8,0,[250,90,0],15,[0,0,0],1,0,.5], apfighter: ["B",.3,[400,0,170],"m",7,0,[300,0,80],0,[0,0,0],0,0,.5], tank: ["T",.4,[320,0,130],"m",9,2,[300,0,70],0,[0,0,0],0,0,0], enchanter: ["E",.15,[300,0,140],"m",8,0,[0,0,0],0,[0,0,0],0,0,0] };
function needKit(l){ for (const c of l) if (KIT && !KIT[c.n]) { const x = KIT_DEF[kindOf(c)] || KIT_DEF.fighter; KIT[c.n] = { k: x[0], u: x[1], r: x[2], t: x[3], cd: x[4], hp: x[5], ul: x[6], as: x[7], oh: x[8], n: x[9], c: x[10], h: x[11] }; } }
/* the enemy in your lane, only when Rift knows it (their lane is set, or it's their usual lane); a jungler has none */
function realOpp(me, foes){ const P = myPos(me); if (P === "Jungle") return null; if (game.lane && byId[game.lane] && foes.some(f => f.id === game.lane)) return foes.find(f => f.id === game.lane);
  return foes.find(f => game.pos[f.id] === P) || foes.find(f => !game.pos[f.id] && f.r === P && !foes.some(g => g !== f && game.pos[g.id] === P)) || null; }
/* two pictures of the same game. gameCtx: the teams only, what you'd plan in the loading screen. nowCtx: the same, with what the enemies have really bought and
   who is ahead (react.js). Every pick is planned on the first, which only changes with the teams and your own items, and then answers the second */
const gameCtx = (me, foes) => CALC.ctx(me, foes, { team: teamOf(me), opp: realOpp(me, foes) });
const nowCtx = (me, foes) => { const N = REACT.now(foes); if (!N) return (bestFor(me, foes) || {}).X || gameCtx(inSeat(me), foes); me = inSeat(me); const k = bestKey(me, foes) + "|now|" + N.k; if (!bestCache.has(k)) keepBest(k, CALC.ctx(me, foes, { team: teamOf(me), opp: realOpp(me, foes), live: N.m, fw: N.fw, lean: N.lean })); return bestCache.get(k); };
const keepBest = (k, v) => { if (bestCache.size > 120) bestCache.clear(); bestCache.set(k, v); return v; };
const bestKey = (me, foes) => teamKey(me, foes) + "|" + (mineNow(me) || []).join();
const teamKey = (me, foes) => { const o = realOpp(me, foes); return (swift() ? "s|" : "") + me.id + me.r + "|" + foes.map(f => f.id).join() + "|" + teamOf(me).map(f => f.id).sort().join() + "|" + (o ? o.id : ""); };
/* you bought something the plan didn't have: keep the rest of the plan as it was and leave out what your item makes least useful, so one odd buy doesn't shuffle everything */
function stickFill(me, X, have, order, boots, room){
  let l = [...have]; for (const n of order) if (!l.includes(n) && CALC.legal(l, n) && !GATE.unique(l, n)) l.push(n); const J = o => CALC.staged(X, o, boots) - CALC.rules(X).rulePen(o);
  while (l.length > room) { let b = null, bv = -1e9; for (let i = have.length; i < l.length; i++) { const o = l.filter((_, j) => j !== i), v = J(o); if (v > bv) { bv = v; b = o; } } if (!b) { break; } l = b; }
  return l.length === room ? { l, v: J(l), J } : null;
}
/* during a match (desktop): the finished items you already own stay in the build, and the rest is picked around them */
/* or, on any device, the items you've marked as bought in this game (game.have, kept with the game until it's cleared) */
const boughtNow = () => game.me && game.haveFor === game.me && Array.isArray(game.have) ? game.have.filter(n => typeof n === "string" && A && A.itemMeta[n]) : [];
const mineNow = me => typeof liveInv !== "undefined" && liveInv && liveInv.c === me.id ? liveInv.names.filter((n, i, l) => finished(n) && A.itemMeta[n] && l.indexOf(n) === i) : me && me.id === game.me && boughtNow().length ? boughtNow() : null;
/* what you start with. Swiftplay gives 1,400 gold and has Guardian's Orb, Blade and Hammer where ranked has Doran's items (they aren't in Riot's Summoner's Rift item list, so
   Rift names them without a price); what's left goes toward the first part of item one. Jungle pets and the support item stay */
const startOf = v => { const st = v.st || []; if (!swift()) return st; const c0 = v.core && v.core[0], part = c0 && [...new Set(compsOf(c0).flatMap(c => [c, ...compsOf(c)]))].filter(n => gold(n) >= 250 && gold(n) <= 450).sort((a, b) => gold(b) - gold(a))[0], keep = st.find(n => /Hatchling|Seedling|Pup|World Atlas/.test(n));
  return [keep || guardOf(v), part].filter(Boolean); };
const guardOf = v => { const st = v.st || [], k = KIT && KIT[v.n]; return v.dt === "AP" || st.includes("Doran's Ring") ? "Guardian's Orb" : st.some(n => /Doran's (Shield|Helm|Bow)/.test(n)) || !k || k.u >= .65 ? "Guardian's Hammer" : "Guardian's Blade"; };
/* ----- playing a champion away from their usual lane: the lane decides the slots, the starting items and the spells ----- */
const seats = new Map(), SUPQ = { tank: "Celestial Opposition", enchanter: "Dream Maker", mage: "Zaz'Zak's Realmspike", apfighter: "Zaz'Zak's Realmspike" };
function inSeat(c){
  if (!c || c.home || game.me !== c.id) return c; const p = myPos(c); if (p === c.r) return c;
  const k = c.id + p; if (!seats.has(k)) seats.set(k, { ...c, r: p, home: c.r, q: p === "Support" ? c.q || SUPQ[kindOf(c)] || "Bloodsong" : null }); return seats.get(k);
}
function seatView(c, v){
  if (!c.home) return v; const r = c.r, kd = kindOf(c), n = itemRoom(r, v.b) - v.core.length, all = [...v.lt, ...(v.or || [])], ap = c.dt === "AP", ml = !(c.f || []).includes("ranged");
  const lane = kd === "tank" ? "Doran's Shield" : ap ? "Doran's Ring" : "Doran's Blade";
  const st = r === "Support" ? ["World Atlas", "Health Potion"] : r === "Jungle" ? [kd === "tank" ? "Mosstomper Seedling" : ap || kd === "assassin" ? "Scorchclaw Pup" : "Gustwalker Hatchling", "Health Potion"] : c.home === "Support" || c.home === "Jungle" ? [lane, "Health Potion"] : v.st;
  const other = (v.ss || []).find(s => s !== "Flash" && s !== "Smite" && !(r === "Support" && s === "Teleport")), ss = r === "Jungle" ? ["Flash", "Smite"] : (v.ss || []).includes("Smite") || !other || ((r === "Top" || r === "Mid") && other === "Heal") ? ["Flash", r === "Support" ? (ml ? "Ignite" : "Exhaust") : r === "Bot" ? "Heal" : kd === "assassin" ? "Ignite" : "Teleport"] : v.ss;
  const lt = all.slice(0, n); return { ...v, r, home: c.home, q: c.q, st, ss, lt, or: all.slice(n), ...(v.fixed ? { fixed: [...v.core.slice(1), ...lt] } : {}) };
}
function typeOfSet(me, set){
  const c = { crit: 0, lethality: 0, onhit: 0, bruiser: 0, ap: 0, tank: 0, enchanter: 0 };
  for (const n of set) { const o = CALC.item(n); if (o.crit) c.crit++; if (o.leth) c.lethality++; if (["Blade of The Ruined King","Guinsoo's Rageblade","Terminus","Kraken Slayer","Wit's End"].includes(n)) c.onhit++; if (o.ad && o.hp) c.bruiser++; if (o.ap) c.ap++; if (!o.ad && !o.ap && !o.as && o.hp) c.tank++; if (o.hsp) c.enchanter += 1.2; }
  return Object.entries(c).sort((a, b) => b[1] - a[1])[0][0];
}
/* the item gate on a finished pick: anything that fails is taken out and the slot is filled again by the same search, without it */
function gateR(me, X, R, keep = []){
  for (let i = 0; i < 3 && R; i++) {
    const g = GATE.check(me, R.order, { keep, X, boots: R.boots }); if (!g.dropped.length) return { ...R, dropped: [...(R.dropped || [])] };
    const ban = [...new Set([...(R.ban || []), ...g.dropped.map(d => d.n)])], Rn = CALC.solve(X, { keep: g.list, ban, boots: R.boots || undefined });
    const dropped = [...(R.dropped || []), ...g.dropped];
    if (!Rn) return { ...R, set: g.list, order: g.list, ban, dropped };
    R = { ...Rn, order: [...g.list, ...CALC.order(X, Rn.set, Rn.boots).filter(n => !g.list.includes(n))], ban, dropped };
  }
  return R;
}
function bestFor(me, foes){
  if (!KIT || !A || !A.base || !foes.length || [me, ...foes].some(c => !A.base[c.id])) return null; me = inSeat(me); needKit([me, ...foes, ...teamOf(me)]);
  const k = bestKey(me, foes); if (bestCache.has(k)) return bestCache.get(k);
  let out = null;
  try {
    const X = gameCtx(me, foes); let R = CALC.solve(X);
    /* the search can miss a set the champion's own paths already have, so those get a say too */
    /* compared on power at every stage (CALC.staged), in the order each would be bought */
    if (R && CALC.kitOf(me).k !== "E") { let top = CALC.staged(X, R.order, R.boots); for (const b of buildsOf(me)) { if (b.slot) continue; const set = [...b.core, ...b.lt].slice(0, R.set.length); if (set.length < R.set.length || set.some(n => !GATE.ok(me, set.filter(x => x !== n), n))) continue; const o = CALC.order(X, set, b.b, false, set.slice(0, 3)), v = CALC.staged(X, o, b.b); if (v > top + .02) { top = v; R = { set, boots: b.b, order: o }; } } }
    /* the champion's own first item: what ranked players rush on this champion gets first claim on slot one, unless another item is clearly better here */
    const E = CALC.kitOf(me).k === "E";
    if (R) { const firsts = [...new Set(buildsOf(me).filter(b => b.n).map(b => b.core[0]))].filter(f => A.itemMeta[f]);
      if (firsts.length && !firsts.includes(R.order[0])) { const sc = r => E ? r.v : CALC.staged(X, r.order, r.boots), top = sc(R); let alt = null, av = -1e9, af = null;
        for (const f of firsts) { const Ra0 = R.set.includes(f) && !E ? R : CALC.solve(X, { keep: [f] }); if (!Ra0) continue; const Ra = { ...Ra0, order: [f, ...Ra0.order.filter(n => n !== f)] }, v = sc(Ra); if (v > av) { av = v; alt = Ra; af = f; } }
        if (alt && top - av < .15) R = { ...alt, order: [af, ...CALC.order(X, alt.set, alt.boots).filter(n => n !== af)] }; } }
    if (R && !E) {
      /* a few champions are built around one item whatever the game: it stays. So does Rabadon's for a mage whose ranked build has it early */
      const rab = CALC.kitOf(me).k === "G" && buildsOf(me).some(b => b.n && b.core.slice(0, 3).includes("Rabadon's Deathcap")) ? ["Rabadon's Deathcap"] : [];
      const sig = [...(({ Ezreal: ["Manamune"], Kassadin: ["Rod of Ages"] })[me.n] || []), ...rab], miss = sig.filter(n => A.itemMeta[n] && !R.set.includes(n));
      if (miss.length) { const f0 = R.order[0], Rs = CALC.solve(X, { keep: [...new Set([f0, ...sig])] }); if (Rs) R = { ...Rs, order: [f0, ...CALC.order(X, Rs.set, Rs.boots).filter(n => n !== f0)] }; }
      /* Sunfire Aegis and Hollow Radiance are the same burn: armor against a physical team, magic resist against a magic one */
      const inc = CALC.incoming ? CALC.incoming(X.st[1].foes) : null, sw = { "Sunfire Aegis": "Hollow Radiance", "Hollow Radiance": "Sunfire Aegis" };
      if (inc) for (const [a, b] of Object.entries(sw)) { const i = R.order.indexOf(a); if (i < 0 || R.set.includes(b) || !A.itemMeta[b]) continue; if (a === "Sunfire Aegis" ? inc.M >= .6 : inc.P >= .65) { R = { ...R, set: R.set.map(n => n === a ? b : n), order: R.order.map(n => n === a ? b : n) }; break; } } }
    /* the plan passes the item gate on its own first. Then what you own leads: buying what the plan said to buy never changes the rest of it */
    if (R) R = gateR(me, X, R);
    if (R) { const own = mineNow(me) || [], have = own.filter(n => !BOOTSN.test(n)), hb = own.find(n => BOOTSN.test(n)), odd = have.some(n => !R.set.includes(n));
      if (odd) { const Rk = CALC.solve(X, { keep: have, ...(hb ? { boots: hb } : {}) }); if (Rk) { const Ro = { ...Rk, order: [...have, ...CALC.order(X, Rk.set, Rk.boots).filter(n => !have.includes(n))] }, st = E ? null : stickFill(me, X, have, R.order, hb || R.boots, Rk.set.length); R = st && st.v > st.J(Ro.order) - .04 ? { ...R, set: st.l, order: st.l, boots: hb || R.boots } : Ro; R = gateR(me, X, R, own); } }
      else if (have.length) R = { ...R, order: [...have, ...R.order.filter(n => !have.includes(n))] };
      if (hb) R = { ...R, boots: hb }; R = { ...R, order: CALC.tidyOrder(X, R.order, R.order.filter(n => own.includes(n)).length) }; }
    if (R) {
      const l = buildsOf(me), ty = CALC.kitOf(me).k === "E" ? "enchanter" : typeOfSet(me, R.set), near = l.filter(b => !b.pure || b.pure === "burst").map(b => ({ b, s: [...b.core, ...b.lt].filter(n => R.set.includes(n)).length + (b.type === ty ? 1.6 : 0) + (b.n ? .3 : 0) })).sort((p, q) => q.s - p.s)[0].b;
      const b = { ...near, id: "best", label: "Best for this game", type: ty, core: R.order.slice(0, 3), lt: R.order.slice(3), or: [], b: R.boots || "", calc: 1, from: near.label, own: 0, n: undefined, pure: undefined, fun: undefined };
      const v = { ...me, core: b.core, lt: b.lt, or: [], k: b.k, p: b.p, t: b.t, sp: b.sp, sh: b.sh, s: b.s, ss: b.ss, st: b.st, b: b.b, q: b.q || me.q, bid: "best", blabel: b.label, btype: ty, bown: false, fixed: R.order.slice(1) };
      v.sit = sitFor(me, { ...v, bid: near.id }).filter(([, n]) => !R.set.includes(n)); b.view = seatView(me, v); out = { b, X, set: R.set, boots: R.boots };
    }
  } catch (e) { out = null; }
  return keepBest(k, out);
}
/* the damage-only path, re-picked for this enemy team from its own short list of items */
function pureView(me, foes, b){
  me = inSeat(me);
  const N = b.pure === "shot" ? REACT.now(foes) : null, k = bestKey(me, foes) + "|" + b.id + (N ? "|" + N.k : ""); if (bestCache.has(k)) return bestCache.get(k);
  let v = viewOf(byId[me.id], b);
  if (b.pure === "shot") try { v = SHOT.view(me, foes, b, v); } catch (e) { v = { ...v, fixed: [...b.core.slice(1), ...b.lt] }; }
  else if (b.keep) v = { ...v, fixed: [...b.core.slice(1), ...b.lt], sit: [], pure: b.pure }; /* items and order chosen by hand stay as they are */
  else try { const R = CALC.pure(foes, me, b.pure, 12, teamOf(me)); if (R) v = { ...v, b: R.boots || v.b, core: R.order.slice(0, 3), lt: R.order.slice(3), or: [], fixed: R.order.slice(1), sit: [], pure: b.pure }; } catch (e) {}
  v = seatView(me, v); bestCache.set(k, v); return v;
}
const gameViewOf = (me, foes, b) => canBuy(me, foes, FINAL.hold(me, foes, withSwaps(reactView(me, foes, threatView(me, foes, gameViewRaw(me, foes, b)))))); /* threat.js: later items reordered for what their team brings. react.js: then for what they've really bought */
/* a ready-made path in a real game: its first three items stay (they are what the path is), and Rift picks the rest for who you play with and against. What you buy
   leads; as long as it's on the path, nothing else on it moves */
function tailorView(me, foes, b){
  me = inSeat(me); const k = bestKey(me, foes) + "|t|" + b.id; if (bestCache.has(k)) return bestCache.get(k); let v = tailorBase(me, foes, b);
  try {
    /* items you own lead. From the live feed: the ones this path has, or that Rift told you to buy on it; anything else goes through the swap question */
    const has = [...v.core, ...v.lt], feed = liveInv && liveInv.c === me.id, all = me.id === game.me ? (feed ? mineNow(me) || [] : boughtNow()) : [], own = all.filter(n => !BOOTSN.test(n) && (!feed || has.includes(n) || REACT.told(me.id, foes, b.id).has(n))), hb = all.find(n => BOOTSN.test(n)), bt = hb || v.b;
    if (own.length || hb) { const X = (bestFor(me, foes) || {}).X || gameCtx(me, foes); let o = own.every(n => has.includes(n)) ? [...own, ...has.filter(n => !own.includes(n))] : (stickFill(me, X, own, has, bt, Math.max(has.length, own.length)) || { l: [...own, ...has.filter(n => !own.includes(n))].slice(0, has.length) }).l;
      o = GATE.check(me, o, { keep: [...own, ...has], X, boots: bt }).list; if (o.length < has.length) for (const n of [...v.or || [], ...((FILL || {})[kindOf(me)] || [])]) if (o.length < has.length && GATE.ok(me, o, n)) o.push(n);
      v = { ...v, core: o.slice(0, 3), lt: o.slice(3), fixed: o.slice(1), b: bt, sit: (v.sit || []).filter(([, n]) => !o.includes(n)) }; }
  } catch (e) {}
  return keepBest(k, v);
}
function tailorBase(me, foes, b){
  const k = teamKey(me, foes) + "|t|" + b.id; if (bestCache.has(k)) return bestCache.get(k); let v = seatView(me, viewOf(byId[me.id], b));
  try {
    const keep = v.core.slice(0, 3).filter((n, i, l) => GATE.ok(me, l.slice(0, i), n)), X = CALC.ctx({ ...me, core: v.core, lt: v.lt, b: v.b }, foes, { team: teamOf(me) }), ban = b.type === "onhit" ? Object.keys(A.itemMeta).filter(n => CALC.item(n).crit && ![...b.core, ...(b.lt || []), ...(b.or || [])].includes(n)) : undefined, R = CALC.solve(X, { keep, boots: v.b || undefined, ban }); /* an on-hit path stays on-hit */
    if (R && R.set.length > keep.length) { let o = [...keep, ...CALC.order(X, R.set, R.boots).filter(n => !keep.includes(n))]; const was = new Set([...v.core, ...v.lt]);
      { const Rg = gateR(me, X, { ...R, order: o }, keep); o = [...keep, ...Rg.order.filter(n => !keep.includes(n))]; }
      v = { ...v, core: o.slice(0, 3), lt: o.slice(3), or: [...v.lt, ...(v.or || [])].filter(n => !o.includes(n)).slice(0, 3), b: R.boots || v.b, fixed: o.slice(1), sit: (v.sit || []).filter(([, n]) => !o.includes(n)), tailored: o.filter(n => !was.has(n)) }; }
  } catch (e) {}
  return keepBest(k, v);
}
const gameViewRaw = (me, foes, b) => b.view || (b.pure && foes.length && KIT && A && A.base ? pureView(me, foes, b) : foes.length && KIT && A && A.base && !b.fun ? tailorView(me, foes, b) : seatView(inSeat(me), viewOf(byId[me.id], b)));
/* every path scored against this team with the same math */
function pathScores(me, foes){
  me = inSeat(me);
  const N = REACT.now(foes), k = bestKey(me, foes) + "|scores|" + (N ? N.k : ""); if (bestCache.has(k)) return bestCache.get(k);
  const best = bestFor(me, foes); if (!best) return null; const X = nowCtx(me, foes);
  const names = b => upgradePath(gameViewOf(me, foes, b), foes, analyze(gameViewOf(me, foes, b), foes)).filter(x => x.stage.startsWith("Item") || x.stage === "Boots").map(x => x.items[0].n);
  const S = [best.b, ...buildsOf(me), ...(mineB(me) ? [mineB(me)] : [])].map(b => { const l = names(b); return { b, names: l, v: CALC.score(X, l, 2), r: CALC.rate(X, l) }; });
  bestCache.set(k, S); return S;
}
const pctMore = (a, b) => Math.round((a / b - 1) * 100);
/* what one item adds in this game, in a few words */
function addsText(me, foes, names, n){
  const best = bestFor(me, foes); if (!best || !FXOK(n)) return ""; const set = names.filter(x => !/Boots|Greaves|Treads|Shoes|Steelcaps/.test(x)), bt = names.find(x => !set.includes(x));
  if (n === bt) return ""; const w = CALC.worth(nowCtx(me, foes), set, bt, n), o = [];
  if (w.dmg >= 3) o.push(`+${w.dmg}% damage`); if (w.live >= 3) o.push(`you live ${w.live}% longer`); return o.join(", ");
}
const FXOK = n => !!CALC.FXI[n];
/* the plain reason for an item nobody on their team forces */
function calcWhy(me, foes, n, names){
  const best = bestFor(me, foes), x = ITEMX[n] || {}; if (!best) return "A strong finisher for this build.";
  const tanks = foes.filter(f => (f.f || []).includes("tank")).length, o = CALC.item(n), K = CALC.kitOf(me);
  if (o.apen || n === "Black Cleaver") return tanks ? `Cuts through armor, and ${tanks > 1 ? `${tanks} of them are tanky` : "they have a tank"}.` : "Even squishy champions build some armor by now. This goes through it.";
  if (o.mpen || n === "Bloodletter's Curse") return tanks ? "Cuts through the magic resist their front line buys." : "Goes through the magic resist they buy against you.";
  if (K.k === "T" || K.k === "E" || !tanks || !(o.cur || o.burn)) { if (ITEM_WHY[n]) return ITEM_WHY[n]; }
  return o.cur || o.burn ? "Deals damage based on their health, so it stays strong on tanks." : "The strongest use of this slot against their team.";
}
/* one short line under the tabs. In a match: whether what they bought changed anything. Before that: what this build gains over the usual one */
function bestLine(me, foes){ const t = bestLine0(me, foes), N = REACT.now(foes), m = N && !N.man ? N.m : null, n = m ? foes.filter(f => m[f.id]).length : 0; if (!t || !n) return t; const v = gameViewOf(me, foes, bestFor(me, foes).b), own = mineNow(me) || [], ch = (v.react || []).some(c => !own.includes(c.n));
  { const x = me.id === game.me ? liveShop(me.id) : null; if (x && x.swap) return `<span class="live-upd">Your build is finished. These swaps make it stronger against what they own now.</span>`; }
  return ch ? `<span class="live-upd">Updated for what ${n === 1 ? `${esc(foes.find(f => m[f.id]).n)} has` : "they've"} bought.</span>` : `<span class="live-upd">Checked against what ${n === 1 ? `${esc(foes.find(f => m[f.id]).n)} has` : "they've"} bought: no change needed.</span>`; }
function bestLine0(me, foes){
  const S = pathScores(me, foes); if (!S) return ""; const a = S[0], u = S.find(x => x.b === winB(byId[me.id])) || S[1], K = CALC.kitOf(me).k;
  if (K === "E") return `Picked for who you're protecting and who they have.`;
  const d = pctMore(a.r.kill, u.r.kill), l = pctMore(a.r.live, u.r.live), p = [], less = [];
  if (d >= 3) p.push(`<b>${d}% more damage</b>`); if (l >= 3) p.push(l >= 90 ? `you <b>live ${(1 + l / 100).toFixed(1)} times as long</b>` : `you <b>live ${l}% longer</b>`); if (d <= -3) less.push(`deal ${-d}% less damage`); if (l <= -3) less.push(`die ${-l}% sooner`);
  if (!p.length) return `About as strong as Most winning here, so either one is a good choice.`;
  return `Rift's estimate against Most winning: ${p.join(" and ")}${less.length ? `, but you ${less.join(" and ")}` : ""}.`;
}
