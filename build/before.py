# ---- 1.7 before the match: lobby picks, the loading screen (source/src/before.js). Run by build_page.py after smart.py.
h = h.replace('\n/* Hash routes: #Ahri opens', '\n' + rd('before.js') + '\n/* Hash routes: #Ahri opens', 1)
# a square that isn't final yet says so, and the picks that aren't showing sit in one small row under your team
rep('''type="button" ${you ? "data-you"''', '''type="button"${isMaybe(c.id, you ? "me" : side) ? " data-maybe" : ""} ${you ? "data-you"''')
rep('''aria-label="${you ? `You are playing ${esc(c.n)}, ${r}. Change your champion or lane`''', '''aria-label="${isMaybe(c.id, you ? "me" : side) ? "Not final yet. " : ""}${you ? `You are playing ${esc(c.n)}, ${r}. Change your champion or lane`''')
rep('''  document.getElementById("gtcount").textContent =''', '''  { let al = document.getElementById("galts"); if (!al) { al = document.createElement("div"); al.id = "galts"; al.className = "alts"; document.getElementById("gteam").after(al); } const x = window.RIFT_SHELL && RIFT_SHELL.teamNote ? RIFT_SHELL.teamNote() : "", y = maybeHTML() || x; if (al._h !== y) { al._h = y; al.innerHTML = y; } al.hidden = !y; }
  document.getElementById("gtcount").textContent =''')
rep('''fresh = key !== pickKey;
  if (fresh) { pickKey = key; pq = ""; inp.value = ""; document.getElementById(activeSide === "foe" ? "gfoes" : "gteam").after(pk); }''', '''fresh = key !== pickKey;
  if (fresh) { pickKey = key; pq = ""; inp.value = ""; document.getElementById(activeSide === "foe" ? "gfoes" : "galts").after(pk); }''')
rep('''<span>Add the enemy team and this becomes a plan for that exact game.</span>''', '''<span>${liveR() && liveR().before ? "The enemy team fills in at the loading screen. Then this becomes a plan for that exact game." : "Add the enemy team and this becomes a plan for that exact game."}</span>''')
# the build search waits for the first picture (drawSoon); what it already knows is used at once
rep('''const k = bestKey(me, foes); if (bestCache.has(k)) return bestCache.get(k);
  let out = null;''', '''const k = bestKey(me, foes); if (bestCache.has(k)) return bestCache.get(k); if (bestHold) return null;
  let out = null;''')
rep(''': "Adjusts when enemies are in", "", false, "gbest")''', ''': foes.length && bestHold ? WAIT.mark("grid", 15) + "Working it out…" : liveR() && liveR().before ? "Adjusts at the loading screen" : "Adjusts when enemies are in", "", false, "gbest")''')
# a new game also forgets where its teams came from (planReset in react.js forgets what was in everyone's bag)
rep('delete game.lk; delete game.dk; saveGame(); }', 'for (const k of ["lk", "ls", "dk", "src", "lbk", "may", "auto"]) delete game[k]; saveGame(); }')
rep('BK_SKIP = ["rcs.game",', 'BK_SKIP = ["rcs.tlog", "rcs.game",')
# a win or loss you tap in by hand never saves a teammate who was only a possibility
rep('team: [...(game.team || [])], win: !!win', 'team: (game.team || []).filter(id => !isMaybe(id, "ally")), win: !!win')
# the start-of-match card is marked, so it can make way for the next buy on time (openerTick)
rep('<section class="sec nowc" aria-label="Start of the match">', '<section class="sec nowc" data-opener aria-label="Start of the match">')
