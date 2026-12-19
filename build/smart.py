# ---- 1.6 Smart builds. Run by build_page.py after ingame.py (exec, so rep() and h are build_page.py's).
import re as _re
def sub_all(pat, new, want):
    """regex replace everywhere; stops the build if the count isn't what was expected"""
    global h
    h, k = _re.subn(pat, new, h)
    if k != want: sys.exit(f'SUB FAILED ({k} found, wanted {want}): {pat!r}')

# ===== Phase 1: mirror matches. Enemies are seats (team + slot), never the same object as your champion =====
sub_all(r'game\.foes\.map\((\w+) => byId\[\1\]\)\.filter\(Boolean\)', 'foesNow()', 14)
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
  steps.answers = pl.answers; steps.danger = pl.danger; steps.opp = pl.opp; steps.threat = me.threat || null;
  return steps;''')

# ===== Phase 5: a skill plan worked out for this game (skills.js) can hand levelGrid its own levels =====
rep('''  const rBasic = order.includes("R");
  const rLv''','''  const rBasic = order.includes("R");
  if (Array.isArray(c.lvx) && c.lvx.length === 18) return { lv: c.lvx, rBasic };
  const rLv''')

# ===== Phase 7: a new game forgets the items you marked as bought =====
rep('function resetGame(){ ', 'function resetGame(){ game.have = []; game.haveFor = null; ')
