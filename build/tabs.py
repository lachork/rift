# ---- 1.3 tabs: Champions (with a My mains filter) · Counter · Duos · In game · Stats (called "games" in the code and in addresses), in the order a game happens. Run by build_page.py after layout.py.
STAR = '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/></svg>'
PODIUM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 20V8.500h6V20M3 20v-7h6M15 11h6v9M2 20h20"/><path d="M10.500 4.800 12 3.500V6"/></svg>'
# header
rep('''      <button type="button" data-mode="mains" aria-pressed="false">My mains <span class="mcount" id="mcount"></span></button>
      <button type="button" data-mode="game" aria-pressed="false">In game</button>
      <button type="button" data-mode="counter" aria-pressed="false">Counter</button>
      <button type="button" data-mode="duo" aria-pressed="false">Duos</button>''', '''      <button type="button" data-mode="counter" aria-pressed="false">Counter</button>
      <button type="button" data-mode="duo" aria-pressed="false">Duos</button>
      <button type="button" data-mode="game" aria-pressed="false">In game</button>
      <button type="button" data-mode="games" aria-pressed="false">Stats</button>''')
# phone bottom tabs: the same five in the same order
g = re.search(r'<nav class="nav" aria-label="Main">\n(.*?)</nav>', h, re.S)
if not g: sys.exit('EDIT FAILED: phone nav')
btn = {m.group(1): m.group(0) for m in re.finditer(r'  <button type="button"(?: class="ng")? data-mode="(\w+)">.*?</button>\n', g.group(1), re.S)}
if sorted(btn) != ['champ', 'counter', 'duo', 'game', 'mains']: sys.exit('EDIT FAILED: phone nav buttons ' + str(sorted(btn)))
games = '  <button type="button" data-mode="games">' + PODIUM + 'Stats</button>\n'
h = h.replace(g.group(0), '<nav class="nav" aria-label="Main">\n' + btn['champ'] + btn['counter'] + btn['duo'] + btn['game'] + games + '</nav>')
# My mains is a filter on Champions: a chip first in the toolbar, with how many you have
rep('<div class="ltchips"><div class="roles" id="roles"', '<div class="ltchips"><button type="button" class="mainschip" data-mainsview aria-pressed="false" title="Show only your mains">' + STAR + 'My mains <span class="mcount" id="mcount"></span></button><div class="roles" id="roles"')
rep('function syncModes(){ const on = mode === "counter" || mode === "game" || mode === "duo" ? mode : view === "mains" ? "mains" : "champ";',
    'function syncModes(){ const mc = document.querySelector("[data-mainsview]"); if (mc) mc.setAttribute("aria-pressed", String(mainsView())); const on = mode === "counter" || mode === "game" || mode === "duo" || mode === "games" ? mode : "champ";')
# the Stats page
rep('  else if (h === "game") { mode = "game"; }', '  else if (h === "game") { mode = "game"; }\n  else if (h === "games") { mode = "games"; }')
rep('    if (want === "counter") {', '    if (want === "games") { if (mode !== "games") go("games"); return; }\n    if (want === "counter") {')
rep('    <div class="grid" id="grid"></div>\n', '    <div class="grid" id="grid"></div>\n    <section class="games" id="gamessec" hidden aria-label="Your stats"></section>\n')
rep('function renderAll(){ renderFavs(); renderRecent(); renderGrid(); renderPanel(); }', 'function renderAll(){ renderFavs(); renderRecent(); renderGrid(); renderPanel(); renderGames(); }')
h = h.replace('\n/* Hash routes: #Ahri opens', '\n' + rd('games.js') + rd('focus.js') + rd('records.js') + '\n/* Hash routes: #Ahri opens', 1)
# mains in lane order (Top, Jungle, Mid, Bot, Support), not alphabetical
rep('const list = [...favs].map(id => byId[id]).filter(Boolean).sort((a, b) => a.n.localeCompare(b.n));', 'const list = [...favs].map(id => byId[id]).filter(Boolean).sort(laneSort);')
rep('.sort((a, b) => sortWR && mode === "champ" ? wrAdj(b) - wrAdj(a) : 0);', '.sort((a, b) => sortWR && mode === "champ" ? wrAdj(b) - wrAdj(a) : mainsView() && !q ? laneSort(a, b) : 0);')
# HD art on the champion banner for wide screens: the small picture first, swapped for the HD one only once it has loaded (offline or missing, the small one stays). Not in the offline single-file copy
rep('? `<img src="${OFF ? OFF.files[`splash/${id}.webp`] : `assets/splash/${encodeURIComponent(id)}.webp`}" alt="" decoding="async">` : "") : "";',
    '? `<img src="${OFF ? OFF.files[`splash/${id}.webp`] : `assets/splash/${encodeURIComponent(id)}.webp`}"${!OFF && typeof HDSET !== "undefined" && HDSET.has(id) ? ` data-hd="assets/hd/${encodeURIComponent(id)}.webp"` : ""} alt="" decoding="async">` : "") : "";')
# ---- 1.3 UX review
rep('      <p class="label" id="fav-h">Your mains</p>', '      <p class="label" id="fav-h">My mains</p>')
rep('<strong>No mains yet</strong><span>Go to Champions and tap the star on the champions you play. They\'ll show up here.</span><button class="icon-btn" type="button" data-mode="champ">Browse champions</button>',
    '<strong>No mains yet</strong><span>Open a champion you play and tap ☆. They\'ll show here, sorted by lane.</span><button class="icon-btn" type="button" data-mainsview>Show all champions</button>')
rep('${g.rows.length ? "Ban one of" : "No ban needed"}', '${g.rows.length ? "Ban one" : "No ban needed"}')
rep('const list = inGame ? [me] : [...favs].map(id => byId[id]).filter(Boolean);', 'const list = inGame ? [me] : [...favs].map(id => byId[id]).filter(Boolean).sort(laneSort);')
rep('Your mains, builds, game results and settings are saved in this browser only.', 'Your mains, builds and games are saved on this device.')
# ---- 1.7 Stats tab: the records wall's styles come last (records.css), and the link that opened the Games tab says where it goes now
h = h[:h.index('</style>', h.index('<style data-rift-css>'))] + rd('records.css') + rd('focus.css') + h[h.index('</style>', h.index('<style data-rift-css>')):]
rep('data-mode="games">See Games →</button>', 'data-mode="games">See your stats →</button>')
