# ---- 1.6 Smart builds. Run by build_page.py after ingame.py (exec, so rep() and h are build_page.py's).
import re as _re
def sub_all(pat, new, want):
    """regex replace everywhere; stops the build if the count isn't what was expected"""
    global h
    h, k = _re.subn(pat, new, h)
    if k != want: sys.exit(f'SUB FAILED ({k} found, wanted {want}): {pat!r}')

# ===== Phase 1: mirror matches. Enemies are seats (team + slot), never the same object as your champion =====
sub_all(r'game\.foes\.map\((\w+) => byId\[\1\]\)\.filter\(Boolean\)', 'foesNow()', 13)
sub_all(r'game\.foes\.map\((\w+) => byId\[\1\]\)\.find\(', 'foesNow().find(', 2)
rep('''const teamOf = me => (game.team || []).map(id => byId[id]).filter(c => c && c !== me).slice(0, 4);''',
    '''const teamOf = me => (game.team || []).filter(id => !me || id !== me.id).map(allySeat).filter(Boolean).slice(0, 4);''')
# allowMirrorChampions: the picker, adding by tap, by typing and by list, and the pick advisor all follow it
rep('''  const taken = new Set(activeSide === "foe" ? game.foes : [...(game.team || []), ...(game.me ? [game.me] : [])]);''',
    '''  const taken = new Set(activeSide === "foe" && RIFT_RULES.allowMirrorChampions ? game.foes : activeSide !== "foe" && RIFT_RULES.allowMirrorChampions ? [...(game.team || []), ...(game.me ? [game.me] : [])] : [...game.foes, ...(game.team || []), ...(game.me ? [game.me] : [])]);''')
rep('''  return CHAMPS.filter(c => c.r === role && (queue === "swift" || !game.foes.includes(c.id))).map(c => {''',
    '''  return CHAMPS.filter(c => c.r === role && (queue === "swift" && RIFT_RULES.allowMirrorChampions || !game.foes.includes(c.id))).map(c => {''')
rep('''  const taken = new Set([...(queue === "swift" ? [] : game.foes), ...al.map(c => c.id)]);''',
    '''  const taken = new Set([...(queue === "swift" && RIFT_RULES.allowMirrorChampions ? [] : game.foes), ...al.map(c => c.id)]);''')
rep('''  const c = byId[id]; if (!c || game.foes.includes(id) || game.foes.length >= 5) return;
  placeFoe(id);''','''  const c = byId[id]; if (!c || game.foes.includes(id) || game.foes.length >= 5) return;
  if (mirrorBlocked(id, "foe")) { toast(mirrorNote(c, "foe")); return; }
  placeFoe(id);''')
rep('''function setMe(id, pos){
  const c = byId[id]; if (!c) return;''','''function setMe(id, pos){
  const c = byId[id]; if (!c) return; if (mirrorBlocked(id, "ally")) { toast(mirrorNote(c, "ally")); return; }''')
rep('''  else if (id === game.me) { toast("That's the champion you're playing."); return; }''',
    '''  else if (id === game.me) { toast("That's the champion you're playing."); return; }
  else if (mirrorBlocked(id, "ally")) { toast(mirrorNote(byId[id], "ally")); return; }''')
rep('''if (toAlly ? game.team.includes(c.id) || c.id === game.me : game.foes.includes(c.id)) { had.push(c.n); continue; }''',
    '''if (toAlly ? game.team.includes(c.id) || c.id === game.me : game.foes.includes(c.id)) { had.push(c.n); continue; } if (mirrorBlocked(c.id, toAlly ? "ally" : "foe")) { had.push(c.n); continue; }''')

# ===== Phase 2: the item gate in the game-specific planner (used when a view isn't already a fixed, gated order) =====
rep('''.filter(n => n !== me.core[0] && n !== a.boots && n !== me.b && (!A || A.itemMeta[n]))''',
    '''.filter(n => n !== me.core[0] && n !== a.boots && n !== me.b && (!A || A.itemMeta[n]) && GATE.ok(me, [], n, { pure: !!me.pure }))''')
rep('''best = fillFor(me, kd).find(n => gold(n) && n !== a.boots && !have2.includes(n) &&''',
    '''best = fillFor(me, kd).find(n => gold(n) && n !== a.boots && !have2.includes(n) && GATE.ok(me, [...have2, a.boots].filter(Boolean), n, { pure: !!me.pure }) &&''')

# ===== Phase 4: an item moved up for the enemy team's threats says why, and counts as picked for this game =====
rep('''  steps.answers = pl.answers; steps.danger = pl.danger; steps.opp = pl.opp;
  return steps;''','''  if (me.moved) for (const s of steps) { const m = /^Item/.test(s.stage) && s.items[0] && me.moved.find(x => x.n === s.items[0].n); if (m) { s.why = m.why + " " + s.why; s.items[0].game = true; s.moved = m; } }
  /* and an item that is here because of what they bought says who bought what, then what it does */
  if (me.because) for (const s of steps) { const x = /^(Item|Boots)/.test(s.stage) && s.items[0], r = x && me.because[x.n]; if (r) { s.why = r + (ITEM_WHY[x.n] ? " " + ITEM_WHY[x.n] : ""); x.game = true; s.live = true; } }
  /* say: the one short sentence for each item, the only one the page shows. isNew: here since the enemies' last purchase that mattered */
  { const fr = REACT.fresh(me, foes), l = [...me.core, ...me.lt]; for (const s of steps) { const x = /^(Item|Boots)/.test(s.stage) && s.items[0]; if (!x) continue; s.isNew = fr.includes(x.n); try { s.say = REACT.say(me, foes, x.n, l.indexOf(x.n), s.stage === "Boots", fr); } catch (e) { s.say = ITEM_WHY[x.n] || ""; } } }
  steps.answers = pl.answers; steps.danger = pl.danger; steps.opp = pl.opp; steps.threat = me.threat || null;
  return steps;''')

# ===== the help text for the three picks =====
rep("Step by step from the start of the game. Best for this game scores every sensible item against these exact enemies and picks the six that work best together, whatever is popular. The other paths keep their plan and swap an item or two for this team.",
    "Best for this game is worked out for these exact teams, and follows what the enemies buy. Most winning is the ranked path, with an item or two changed for this game. The third one is all lethality (flat armor pen), or magic pen for magic damage. You choose; each match opens on the first.")

# ===== Phase 7: a new game forgets the items you marked as bought, what the enemies bought or you said they're building, and the swaps of that game =====
rep('function resetGame(){ ', 'function resetGame(){ game.have = []; game.haveFor = null; game.fb = null; game.swn = []; planReset(); ')
