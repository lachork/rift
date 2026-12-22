# ---- layout (Dec 18 review), run by build_page.py just before it writes the page.
# The header gets you around; the filters sit right on top of the list; patch/update status and Settings sit top right. (find.py, run last, puts search in the header.)
GEAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" width="20" height="20"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>'

# the header: logo, the five places (same order as the phone's bottom tabs), then status and Settings at the far right
g = re.search(r'<button class="patch" type="button" id="patch"[^>]*>PATCH</button><button class="icon-btn help" type="button" data-info[^>]*>.*?</button>', h, re.S)
if not g: sys.exit('EDIT FAILED: header patch/settings buttons')
h = h.replace(g.group(0), '')
rep('''      <button type="button" data-mode="counter" aria-pressed="false">Counter</button>
      <button type="button" data-mode="duo" aria-pressed="false">Duos</button>
      <button type="button" data-mode="game" aria-pressed="false">In game</button>''', '''      <button type="button" data-mode="game" aria-pressed="false">In game</button>
      <button type="button" data-mode="counter" aria-pressed="false">Counter</button>
      <button type="button" data-mode="duo" aria-pressed="false">Duos</button>''')
g = re.search(r'    <label class="search">.*?</label>\n    <div class="roles" id="roles" role="group" aria-label="Filter by role"></div>\n', h, re.S)
if not g: sys.exit('EDIT FAILED: header search')
search = g.group(0)
h = h.replace(search, '    <div class="bar-end"><button class="patch" type="button" id="patch" data-info title="Patch and updates"><span class="pt">PATCH</span></button>'
              '<button class="icon-btn gear" type="button" data-info title="Settings" aria-label="Settings">' + GEAR + '<i class="dot" aria-hidden="true"></i></button></div>\n')

# the toolbar right on top of the champions: search, lanes, Easy to learn. It stays under the header while you scroll the list
g = re.search(r'\n      <button class="ezmode" id="ezmode"[^\n]*</button>', h)
if not g: sys.exit('EDIT FAILED: easy mode button')
ez = g.group(0); h = h.replace(ez, '')
ez = ez.strip().replace('Easy mode<span class="sw" aria-hidden="true"><i></i></span>', 'Easy to learn').replace('title="Easy mode: only show', 'title="Easy to learn: only show')
tools = search.replace('<div class="roles" id="roles" role="group" aria-label="Filter by role"></div>', '<div class="ltchips"><div class="roles" id="roles" role="group" aria-label="Filter by role"></div>' + ez + '</div>')
rep('    <div class="list-top"><p class="count" id="count"></p>', '    <div class="list-tools" id="tools">\n' + tools + '    </div>\n    <div class="list-top"><p class="count" id="count"></p>')

# the count row: sorting and Random sit with the count, like a table's header
rep('<button class="icon-btn" id="random" type="button" title="Open a random champion in this role">',
    '<button class="sortbtn" type="button" data-sortwr aria-pressed="false">Sort</button><button class="icon-btn" id="random" type="button" title="Random champion" aria-label="Random champion">')
rep('<circle cx="9" cy="15" r="1.2" fill="currentColor"/></svg>Random</button>', '<circle cx="9" cy="15" r="1.2" fill="currentColor"/></svg></button>')
rep('+ `<button class="role-btn wrs" type="button" data-sortwr aria-pressed="${sortWR}" title="Put the champions winning the most ranked games this patch first">${ICON.trophy}Winning most</button>`;', ';')
rep('  const ws = document.querySelector("[data-sortwr]"); if (ws) ws.hidden = mode !== "champ";',
    '  const ws = document.querySelector("[data-sortwr]"); if (ws) { ws.hidden = mode !== "champ"; ws.setAttribute("aria-pressed", String(sortWR)); '
    'ws.innerHTML = `<span>Sort:</span> ${sortWR ? "Win rate" : mainsView() ? "Lane" : "Name"}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" width="14" height="14"><path d="M8 9l4-4 4 4M8 15l4 4 4-4"/></svg>`; '
    'ws.title = sortWR ? "Sorted by win rate this patch. Click to sort by name" : "Sorted by name. Click to put the champions winning the most first"; }')
rep('${easyOnly && mode === "champ" && !mainsView() ? " · easy mode" : ""}${sortWR && mode === "champ" ? " · highest win rate first" : ""}`;',
    '${easyOnly && mode === "champ" && !mainsView() ? " · easy to learn" : ""}`;')
# the big green "Easy mode is on" banner is gone: the lit chip and the count already say it
rep('  eb.hidden = !ezOn;', '  eb.hidden = true;')
# searching on My mains looks through every champion (a name you haven't starred used to give "0 champions")
rep('(!mainsView() || favs.has(c.id))', '(!mainsView() || favs.has(c.id) || q)')
# In game: the same box takes a whole enemy team, and it now sits under the teams
rep('Or type a whole enemy team in the search box at the top, like', 'Or type a whole enemy team in the search box below, like')
# Random always opens on the Build tab
rep('if (mode === "champ") FX.open(c.id); else go(', 'if (mode === "champ") { sheetTab = "build"; FX.open(c.id); } else go(')

i0 = h.index('</style>', h.index('<style data-rift-css>')); h = h[:i0] + rd('layout.css') + h[i0:]
h = h.replace('\n/* Hash routes: #Ahri opens', '\n' + rd('layout.js') + '\n/* Hash routes: #Ahri opens', 1)
rep('document.getElementById("q").placeholder = mode === "game" ? "Search, or type a team" : "Search champions";', 'document.getElementById("q").placeholder = mode === "game" ? "Or type the enemy team: zed, ahri, jinx… then Enter" : "Search champions";')
# ---- motion polish (Dec 18 review)
h = h[:h.index('</style>', h.index('<style data-rift-css>'))] + rd('polish.css') + h[h.index('</style>', h.index('<style data-rift-css>')):]
# the toast leaves the way it came in (a small drop and fade), not a plain fade
rep('const a = FX.run(FX.lv() ? t : null, [{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: "both" });', 'const a = FX.run(FX.lv() ? t : null, [{ opacity: 1, transform: "translate(-50%,0)" }, { opacity: 0, transform: "translate(-50%,6px)" }], { duration: 150, easing: "cubic-bezier(.4,0,1,1)", fill: "both" });')
# the list's first deal-in waits until the opening scene is gone (it used to play unseen underneath and make the opening stutter)
rep('if (!booted && list.length) { booted = true;', 'if (!booted && list.length && document.getElementById("intro")) booted = true; if (!booted && list.length) { booted = true;')
# the welcome card names things where they now are
rep('data-welcome="easy">Easy mode</button> for forgiving champions.', 'data-welcome="easy">Easy to learn</button> above the list for forgiving champions.')
rep('Open this again from the settings button next to the logo.', 'Open this again from Settings (the gear, top right).')
rep('<strong>Easy mode is on.</strong>', '<strong>Easy to learn is on.</strong>')
# ---- 1.3 cleanup: Rift is dark only, so the last light-mode rules go
h = re.sub(r':root\[data-cb\]\[data-rift="light"\]\{[^}]*\}', '', h); h = re.sub(r':root\[data-rift="light"\]\{[^}]*\}', '', h)
h = h.replace(':root,:root[data-theme="light"],:root[data-theme="dark"]{', ':root{')
if 'data-rift="light"' in h or 'data-theme="light"' in h: sys.exit('EDIT FAILED: light-mode rules left')
# the draft advisor steps aside once champion select is filling your teams and you have your champion (or both teams are in)
rep('sec.classList.toggle("done", !!me && (!!game.lk || game.foes.length >= 5 && (game.team || []).length >= 4));', 'sec.classList.toggle("done", !!me && (!!game.lk || (!!game.dk && (game.foes.length + (game.team || []).length) > 0) || (game.foes.length >= 5 && (game.team || []).length >= 4)));')
