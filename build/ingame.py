# ---- 1.4 In game: "Best for this game" reasons and first back. Run by build_page.py after tabs.py.
# reasons for a calculated build: only from what the item is really for (its strongest tags), so Force of Nature talks about magic damage, not about chasing Ziggs
rep('''    if (me.fixed) for (let i = who.length - 1; i >= 0; i--) if (!who[i].specific && who[i].tag !== "antiheal" || who[i].tag === "armor" || who[i].tag === "mr") who.splice(i, 1);''',
'''    if (me.fixed) { const big = Object.entries(x).sort((p, q2) => q2[1] - p[1])[0]; for (let i = who.length - 1; i >= 0; i--) { const t = who[i].tag, xv = x[t] || 0; if (xv < .8 || (t === "armor" || t === "mr") && !(big && big[0] === t) || !who[i].specific && t !== "antiheal" && t !== "armor" && t !== "mr") who.splice(i, 1); } }''')
# Guardian Angel isn't a stasis: it gets the lifeline line, not Zhonya's tip
rep('''if (w.specific && w.tag === "stasis" && !["Zhonya's Hourglass","Guardian Angel"].includes(best))''','''if (w.specific && w.tag === "stasis" && best !== "Zhonya's Hourglass")''')
# first back: anti-heal's cheap part when two or more of them heal, whichever lane they're in (junglers too), or when your lane opponent heals
rep('''  if (ah && opp && me.r !== "Jungle" && (opp.f || []).includes("heal")) { fb = compsOf(ah.n).find(c => c === "Executioner's Calling" || c === "Oblivion Orb") || null; if (fb) fbWhy = `${opp.n} heals in lane, so early anti-heal hurts them most.`; }''',
'''  const healers = foes.filter(f => (f.f || []).includes("heal")), laneHeal = opp && me.r !== "Jungle" && (opp.f || []).includes("heal");
  const buysHeal = (me.asks || []).some(x => x.t === "heal" && x.s >= .5); /* they've bought healing themselves (react.js) */
  if (ah && (laneHeal || healers.length >= 2 || buysHeal)) { fb = compsOf(ah.n).find(c => c === "Executioner's Calling" || c === "Oblivion Orb" || c === "Bramble Vest") || null; if (fb) fbWhy = laneHeal ? `${opp.n} heals in lane, so early anti-heal hurts them most.` : healers.length < 2 ? "They've bought items that heal them: this cuts that healing early." : `${nameList(healers.slice(0, 3).map(f => f.n))} ${healers.length > 2 ? "all " : ""}heal: this cuts their healing from your first back.`; }
  /* a mage laning against a physical assassin: Seeker's Armguard early, and it turns into Zhonya's later */
  const seek = !fb && opp && me.r !== "Jungle" && a.kd === "mage" && opp.dt === "AD" && (opp.f || []).includes("burst") && gold("Seeker's Armguard") && [me.core[0], ...pl.picks.map(p => p.n)].slice(0, 3).includes("Zhonya's Hourglass");
  if (seek) { fb = "Seeker's Armguard"; fbWhy = `${opp.n} can kill you in one combo: Seeker's Armguard gives armor now and becomes Zhonya's later.`; }''')
# ---- the same champion on both teams (Blind Pick and Swiftplay allow mirror matches; only one team can't have it twice)
rep('''  const taken = new Set([...game.foes, ...(game.team || []), ...(game.me ? [game.me] : [])]);
  const list = CHAMPS.filter(c => !taken.has(c.id)''','''  const taken = new Set(activeSide === "foe" ? game.foes : [...(game.team || []), ...(game.me ? [game.me] : [])]); /* only the team you're picking for: the other team can have the same champion */
  const list = CHAMPS.filter(c => !taken.has(c.id)''')
rep('''/* The picker under a team row: that lane's champions first, then everyone else A to Z; champions already in the game are left out */''','''/* The picker under a team row: that lane's champions first, then everyone else A to Z; champions already on that team are left out */''')
rep('''  if (game.foes.includes(id)) { toast(`${c.n} is on the enemy team.`); return; }
  game.me = id;''','''  game.me = id;''')
rep('''  game.team = [...new Set(game.team || [])].filter(id => byId[id] && id !== game.me && !game.foes.includes(id)).slice(0, 4);''','''  game.team = [...new Set(game.team || [])].filter(id => byId[id] && id !== game.me).slice(0, 4);''')
rep('''  else if (game.foes.includes(id)) { toast(`${byId[id].n} is on the enemy team.`); return; }
  else if (game.team.length >= 4)''','''  else if (game.team.length >= 4)''')
rep('''  else if ((game.team || []).includes(id)) { toast(`${byId[id].n} is on your team.`); return; }
  else if (game.foes.length >= 5)''','''  else if (game.foes.length >= 5)''')
rep('''const teamOf = me => (game.team || []).map(id => byId[id]).filter(c => c && c !== me && !game.foes.includes(c.id)).slice(0, 4);''','''const teamOf = me => (game.team || []).map(id => byId[id]).filter(c => c && c !== me).slice(0, 4);''')
rep('''if (game.foes.includes(c.id) || game.team.includes(c.id) || (toAlly && c.id === game.me)) { had.push(c.n); continue; }''','''if (toAlly ? game.team.includes(c.id) || c.id === game.me : game.foes.includes(c.id)) { had.push(c.n); continue; }''')
rep('''if (game.me === f.id || game.foes.includes(f.id) || (game.team || []).includes(f.id)) toast(`${f.n} is already in this game`); else pickGame(f.id);''','''if (activeSide === "foe" ? game.foes.includes(f.id) : game.me === f.id || (game.team || []).includes(f.id)) toast(`${f.n} is already on ${activeSide === "foe" ? "the enemy team" : "your team"}`); else pickGame(f.id);''')
# the pick advisor: in ranked draft each champion can only be picked once per game, so an enemy's champion isn't offered; in Swiftplay it can be
rep('''  return CHAMPS.filter(c => c.r === role && !game.foes.includes(c.id)).map(c => {''','''  return CHAMPS.filter(c => c.r === role && (queue === "swift" || !game.foes.includes(c.id))).map(c => {''')
rep('''  const taken = new Set([...game.foes, ...al.map(c => c.id)]);''','''  const taken = new Set([...(queue === "swift" ? [] : game.foes), ...al.map(c => c.id)]);''')
# the "just placed" pop plays only on the team it was placed on
rep('''let pq = "", pickKey = "", justPlaced = null;''','''let pq = "", pickKey = "", justPlaced = null, justSide = null;''')
rep('''${c.id === justPlaced ? " lock" : ""}''','''${c.id === justPlaced && (side === "foe") === (justSide === "foe") ? " lock" : ""}''')
rep('''? pos : null; game.bld = null; justPlaced = id;''','''? pos : null; game.bld = null; justPlaced = id; justSide = "ally";''')
rep('''    game.team.push(id); justPlaced = id;''','''    game.team.push(id); justPlaced = id; justSide = "ally";''')
rep('''  game.foes.push(id); justPlaced = id;''','''  game.foes.push(id); justPlaced = id; justSide = "foe";''')
