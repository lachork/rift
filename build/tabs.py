# ---- 1.3 tabs: Champions (with a My mains filter) · Counter · Duos · In game · Games, in the order a game happens. Run by build_page.py after layout.py.
STAR = '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/></svg>'
CLOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 12a8.5 8.5 0 1 0 2.5-6"/><path d="M3 4v4h4"/><path d="M12 7.5V12l3 2"/></svg>'
# header
rep('''      <button type="button" data-mode="mains" aria-pressed="false">My mains <span class="mcount" id="mcount"></span></button>
      <button type="button" data-mode="game" aria-pressed="false">In game</button>
      <button type="button" data-mode="counter" aria-pressed="false">Counter</button>
      <button type="button" data-mode="duo" aria-pressed="false">Duos</button>''', '''      <button type="button" data-mode="counter" aria-pressed="false">Counter</button>
      <button type="button" data-mode="duo" aria-pressed="false">Duos</button>
      <button type="button" data-mode="game" aria-pressed="false">In game</button>
      <button type="button" data-mode="games" aria-pressed="false">Games</button>''')
# phone bottom tabs: the same five in the same order
g = re.search(r'<nav class="nav" aria-label="Main">\n(.*?)</nav>', h, re.S)
if not g: sys.exit('EDIT FAILED: phone nav')
btn = {m.group(1): m.group(0) for m in re.finditer(r'  <button type="button"(?: class="ng")? data-mode="(\w+)">.*?</button>\n', g.group(1), re.S)}
if sorted(btn) != ['champ', 'counter', 'duo', 'game', 'mains']: sys.exit('EDIT FAILED: phone nav buttons ' + str(sorted(btn)))
games = '  <button type="button" data-mode="games">' + CLOCK + 'Games</button>\n'
h = h.replace(g.group(0), '<nav class="nav" aria-label="Main">\n' + btn['champ'] + btn['counter'] + btn['duo'] + btn['game'] + games + '</nav>')
# My mains is a filter on Champions: a chip first in the toolbar, with how many you have
rep('<div class="ltchips"><div class="roles" id="roles"', '<div class="ltchips"><button type="button" class="mainschip" data-mainsview aria-pressed="false" title="Show only your mains">' + STAR + 'My mains<span class="mcount" id="mcount"></span></button><div class="roles" id="roles"')
rep('function syncModes(){ const on = mode === "counter" || mode === "game" || mode === "duo" ? mode : view === "mains" ? "mains" : "champ";',
    'function syncModes(){ const mc = document.querySelector("[data-mainsview]"); if (mc) mc.setAttribute("aria-pressed", String(mainsView())); const on = mode === "counter" || mode === "game" || mode === "duo" || mode === "games" ? mode : "champ";')
# the Games page
rep('  else if (h === "game") { mode = "game"; }', '  else if (h === "game") { mode = "game"; }\n  else if (h === "games") { mode = "games"; }')
rep('    if (want === "counter") {', '    if (want === "games") { if (mode !== "games") go("games"); return; }\n    if (want === "counter") {')
rep('    <div class="grid" id="grid"></div>\n', '    <div class="grid" id="grid"></div>\n    <section class="games" id="gamessec" hidden aria-label="Your games"></section>\n')
rep('function renderAll(){ renderFavs(); renderRecent(); renderGrid(); renderPanel(); }', 'function renderAll(){ renderFavs(); renderRecent(); renderGrid(); renderPanel(); renderGames(); }')
h = h.replace('\n/* Hash routes: #Ahri opens', '\n' + rd('games.js') + rd('sync.js') + rd('mini.js') + '\n/* Hash routes: #Ahri opens', 1)
# mains in lane order (Top, Jungle, Mid, Bot, Support), not alphabetical
rep('const list = [...favs].map(id => byId[id]).filter(Boolean).sort((a, b) => a.n.localeCompare(b.n));', 'const list = [...favs].map(id => byId[id]).filter(Boolean).sort(laneSort);')
rep('.sort((a, b) => sortWR && mode === "champ" ? wrAdj(b) - wrAdj(a) : 0);', '.sort((a, b) => sortWR && mode === "champ" ? wrAdj(b) - wrAdj(a) : mainsView() && !q ? laneSort(a, b) : 0);')
# HD art on the champion banner for wide screens (a <picture>, so phones never download it). Not in the offline single-file copy
rep('? `<img src="${OFF ? OFF.files[`splash/${id}.webp`] : `assets/splash/${encodeURIComponent(id)}.webp`}" alt="" decoding="async">` : "") : "";',
    '? (!OFF && typeof HDSET !== "undefined" && HDSET.has(id) ? `<picture><source media="(min-width:900px)" srcset="assets/hd/${encodeURIComponent(id)}.webp">` : "") + `<img src="${OFF ? OFF.files[`splash/${id}.webp`] : `assets/splash/${encodeURIComponent(id)}.webp`}" alt="" decoding="async">` + (!OFF && typeof HDSET !== "undefined" && HDSET.has(id) ? "</picture>" : "") : "") : "";')
