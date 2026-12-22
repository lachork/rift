# ---- One search in the top bar, a shorter first run, and small things that tripped newcomers (Dec 21 UX review). Run by build_page.py last (exec, so rep() and h are build_page.py's).
MAG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>'
# ----- search moves from the list's toolbar into the top bar, with its matches under it
g = re.search(r'    <label class="search">.*?</label>\n', h, re.S)
if not g: sys.exit('EDIT FAILED: search box')
box = g.group(0).strip(); h = h.replace(g.group(0), '')
box = box.replace('<input id="q" type="search" placeholder="Search champions" autocomplete="off">', '<input id="q" type="search" placeholder="Search champions, items, words" aria-label="Search champions, items and words" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" role="combobox" aria-expanded="false" aria-controls="qlist" aria-autocomplete="list">')
if 'role="combobox"' not in box: sys.exit('EDIT FAILED: search input')
rep('<div class="bar-end"><button class="patch"', '<div class="bar-end">' + box + '<button class="patch"')
rep('''  </div>
</header>''', '''  </div>
  <div id="qres" hidden><div class="qbox"><p id="qsay"></p><div id="qlist" role="listbox" aria-label="Matches"></div></div></div>
</header>''')
rep('mode === "game" ? "Or type the enemy team: zed, ahri, jinx… then Enter" : "Search champions";', 'mode === "counter" ? "Search an enemy, item or word" : "Search champions, items, words";')
# matching: the best match first (typing "vi" used to put Anivia ahead of Vi), and close spellings count; a search looks through everyone, whatever filter is on
rep('''  const q = query.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
  const al = q && ALIAS[q];
  return CHAMPS.filter(''', '''  const q = query.trim(), hit = q ? new Map(seek(q).map((c, i) => [c.id, i])) : null;
  return CHAMPS.filter(''')
rep('(!(easyOnly && mode === "champ" && !mainsView()) || EASY.has(c.n))', '(!(easyOnly && mode === "champ" && !mainsView()) || EASY.has(c.n) || q)')
rep('(!q || c.n === al || c.n.toLowerCase().replace(/[^a-z0-9]/g, "").includes(q)))\n    .sort((a, b) => ', '(!q || hit.has(c.id)))\n    .sort((a, b) => q ? hit.get(a.id) - hit.get(b.id) : ')
rep('${easyOnly && mode === "champ" && !mainsView() ? " · easy to learn" : ""}`;', '${easyOnly && mode === "champ" && !mainsView() && !query.trim() ? " · easy to learn" : ""}`;')
rep('`No champion matches “${esc(query)}”.`', '`Nothing matches “${esc(query)}”. Try the first few letters.`')
rep('CHAMPS.find(c => norm(c.n).includes(k)) || null;', 'CHAMPS.find(c => norm(c.n).includes(k)) || seek(t, false)[0] || null;')
rep('  const k = norm(pq), al = k && ALIAS[k];\n', '')
rep('const list = CHAMPS.filter(c => !taken.has(c.id) && (!k || c.n === al || norm(c.n).includes(k)));', 'const list = seek(pq, false).filter(c => !taken.has(c.id));')
# Enter opens the best match; the enemy team has its own box now
g = re.search(r'  if \(e\.key !== "Enter"\) return;\n  /\* B\. In game:.*?\n(    const got = \[\].*?)    return;\n  \}\n  const f = .*?\n  if \(mode === "game"\) \{.*?\n', h, re.S)
if not g: sys.exit('EDIT FAILED: search Enter')
team = g.group(1)
h = h.replace(g.group(0), '  if (e.key !== "Enter" || FIND.drops()) return;\n  if (!query.trim()) return; /* Enter in an empty box used to open the first champion on the list */\n  const f = [seek(query)[0], ...pickList()].find(c => c && pickList().includes(c)); if (!f) return;\n')
# picking the champion that's already open goes nowhere new, so the box is emptied here (the list stayed cut down to that one name)
rep('location.hash = hash; else route(); }', 'location.hash = hash; else { FIND.clear(); route(); } }')
for a, b in [('for (const t of qEl.value.split(/[,;]/)) { if (!t.trim()) continue; const c', 'for (const t of names) { const c'), ('    qEl.value = ""; query = ""; gameRole', '    gameRole')]:
    if team.count(a) != 1: sys.exit('EDIT FAILED: enemy team list ' + a)
    team = team.replace(a, b)
rep('const qEl = document.getElementById("q");\n', '/* In game: "zed, ahri, malph, jinx, thresh" adds the whole enemy team at once */\nfunction addEnemies(names){\n' + team.replace('\n    ', '\n  ').replace('    const got', '  const got', 1) + '}\nconst qEl = qBox;\n')
rep('  if (e.key === "/" && !SC.open && document.activeElement !== qEl && !e.metaKey && !e.ctrlKey) { e.preventDefault(); qEl.focus(); qEl.select(); }\n', '')
# a new place starts with an empty search box, and opening a champion means you've found your way in
rep('  syncModes(); renderRoles();\n  renderAll();\n  if (matchMedia("(max-width:899.98px)").matches || current', '  FIND.moved(was); syncModes(); renderRoles();\n  renderAll();\n  if (matchMedia("(max-width:899.98px)").matches || current')
rep('markSeen(byId[h]); noteRecent(h); }', 'markSeen(byId[h]); noteRecent(h); if (!store.get("rcs.welcomed", false)) store.set("rcs.welcomed", true); }')
h = h.replace('\n/* Hash routes: #Ahri opens', '\nconst qBox = document.getElementById("q");\n' + rd('find.js') + '\n/* Hash routes: #Ahri opens', 1)
# the champion's page on a phone fills the screen, so search is one of its round buttons
rep('<div class="hero-actions"><button class="round" type="button" data-share', '<div class="hero-actions"><button class="round" type="button" data-find title="Search champions" aria-label="Search champions">' + MAG + '</button><button class="round" type="button" data-share')
# ...and on a computer the bar stays in reach above it, for the keyboard too
rep('for (const el of behind()) el.inert = on; };', 'for (const el of behind()) el.inert = on && (innerWidth < 900 ? !(el.matches(".bar") && document.body.classList.contains("finding")) : !el.matches(".bar")); };')

# ----- first run: one short card on the champion list (it filled a phone's whole screen, on three tabs, before any champion or the search box)
g = re.search(r'<section class="welcome" id="welcome".*?</section>', h, re.S); steps = g and re.search(r'<ol class="wel-steps">.*?</ol>\s*<p class="note">.*?</p>', g.group(0), re.S)
if not steps: sys.exit('EDIT FAILED: welcome card')
h = h.replace(g.group(0), '''<section class="welcome" id="welcome" hidden aria-labelledby="wel-h">
      <button class="wel-x" type="button" data-welcome="close" aria-label="Close this card" title="Close">×</button>
      <h2 id="wel-h">Welcome to Rift</h2>
      <p>Your helper for League of Legends: what to buy, how to play and who to pick.</p>
      <div class="wel-go"><button class="icon-btn" type="button" data-welcome="find">Find my champion</button><button class="icon-btn" type="button" data-welcome="game">I'm in a game</button><button class="icon-btn" type="button" data-welcome="easy">New to League</button></div>
      <details class="wel-more" id="welmore"><summary>How it works</summary>''' + steps.group(0) + '''</details>
    </section>''')
rep('(!store.get("rcs.welcomed", false) && mode !== "game")', '(!store.get("rcs.welcomed", false) && mode === "champ")')
rep('welcomeOpen = true; current = null;', 'welcomeOpen = true; document.getElementById("welmore").open = true; current = null;')
rep('    renderAll(); return; }\n  if (e.target.closest("[data-sortwr]"))', '    renderAll(); if (v === "find") FIND.open(); if (v === "game") go("game"); if (v === "easy") toast("Showing champions that are easy to learn"); return; }\n  if (e.target.closest("[data-sortwr]"))')
# mains: the empty box and the filter for them wait for the first star
rep('  document.getElementById("favs").innerHTML = list.length\n', '  document.getElementById("favsec").classList.toggle("none", !list.length); document.querySelector(".mainschip").classList.toggle("none", !list.length && !mainsView());\n  document.getElementById("favs").innerHTML = list.length\n')
rep('</svg>My mains <span class="mcount" id="mcount">', '</svg><span class="mtxt">My mains </span><span class="mcount" id="mcount">')
rep('const show = !game.me || activeSide === "me"; document', 'const show = (!game.me || activeSide === "me") && favList.length > 0; document')
rep('<strong>No mains yet</strong><span>Open a champion you play and tap ☆.', '<strong>No mains yet</strong><span>Mains are the champions you play most. Open one and tap ☆.')

# ----- In game: the enemy team's own box, under their squares, until all five are in
rep('''      <div class="picker" id="gpick" hidden>''', '''      <div class="gqbox" id="gqbox"><label class="search"><span class="sr">Type the enemy team</span>''' + MAG + '''<input id="gq" type="text" placeholder="Or type them: zed, ahri, jinx" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"></label><div class="gsug" id="gsug" hidden></div></div>
      <div class="picker" id="gpick" hidden>''')
rep('const favList = [...favs].map(id => byId[id]).filter(Boolean).sort((a, b) => a.n.localeCompare(b.n));\n  document.getElementById("gmains")', 'const favList = [...favs].map(id => byId[id]).filter(Boolean).sort((a, b) => a.n.localeCompare(b.n));\n  document.getElementById("gqbox").hidden = game.foes.length >= 5;\n  document.getElementById("gmains")')

# the plain-words explanations of the three paths were written but had lost their "?" buttons
rep('<span class="h3t">Items in order</span>', '<span class="h3t">Items in order${q("path")}</span>', 2)
rep('<h3><span class="h3t">About this build</span></h3>', '<h3><span class="h3t">About this build${q("builds")}</span></h3>')
# all five enemies are in and you have your champion: the draft is over, even when nobody typed in your teammates
rep('(game.foes.length >= 5 && (game.team || []).length >= 4)));', 'game.foes.length >= 5));')

# ----- Counters and Duos: the name other companions use, one short line each, and on a phone Duos opens on "pick your champion" like Counters does
if h.count('>Counter</button>') != 2 or h.count('</svg>Counter</button>') != 1: sys.exit('EDIT FAILED: Counter tab names')
h = h.replace('>Counter</button>', '>Counters</button>')
rep('Pick the enemy you\'re facing. You\'ll get the champions that beat them, with your mains first."', 'Pick an enemy to see which champions beat them, your mains first."')
rep('"Real ranked results for champions played on the same team. Pick anyone to see who they win most with in each lane."', '"See who they win the most games with, lane by lane."')
rep('Pick any champion on the left for its own best partners.', 'Pick any champion to see its own best partners.')
rep('    <div class="list-tools" id="tools">\n', '    <button class="icon-btn duobest" type="button" data-duobest>Best duos overall</button>\n    <div class="list-tools" id="tools">\n')
rep('  else if (h === "duo") { mode = "duo"; duoId = null; }', '  else if (h === "duo") { mode = "duo"; duoId = null; if (innerWidth < 900) duoSheet = false; }\n  else if (h === "duo-best") { mode = "duo"; duoId = null; duoSheet = true; }')
rep('if (want === "duo") { duoSheet = true; go(', 'if (want === "duo") { duoSheet = innerWidth >= 900 || !!duoId; go(')
rep('''if (e.target.closest('[data-mode="duo-home"]')) { go("duo"); return; }''', '''if (e.target.closest('[data-mode="duo-home"],[data-duobest]')) { duoSheet = true; go(innerWidth < 900 ? "duo-best" : "duo"); return; }''')
rep('} else { duoSheet = false; renderPanel(); } return; } if (mode === "counter")', '} else if (location.hash === "#duo-best") { if (cameIn()) history.back(); else { history.replaceState(history.state, "", "#duo"); route(); } } else { duoSheet = false; renderPanel(); } return; } if (mode === "counter")')

# ----- small conveniences: after an enemy goes in a lane you tapped, the picker moves on to the next empty lane (it used to close after every one)
rep('''    /* the picker closes once a champion is chosen */
    activeSlot = null;''', '''    const at = SLOTS.indexOf(activeSlot), next = [...SLOTS.slice(at + 1), ...SLOTS.slice(0, Math.max(0, at))]; /* the lane you tapped, then the empty ones after it; × or Escape stops */
    activeSlot = at < 0 || game.foes.length >= 5 ? null : next.find(r => !game.foes.some(f => game.pos[f] === r)) || null;''')

i0 = h.index('</style>', h.index('<style data-rift-css>')); h = h[:i0] + rd('find.css') + h[i0:]
