import re,sys
import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R=ROOT+'/source/';S=ROOT+'/source/src/'
h=open(R+'base.html').read()
rd=lambda f:open(S+f).read().rstrip()+'\n'
def rep(a,b,n=1):
    global h
    c=h.count(a)
    if c!=n: sys.exit(f'EDIT FAILED ({c} found, wanted {n}): {a[:110]!r}')
    h=h.replace(a,b)
def cut(sig,new=''):
    """replace a whole top-level function that starts with sig and ends at the first line that is just }"""
    global h
    if h.count('\n'+sig)!=1: sys.exit('CUT FAILED '+sig)
    i=h.index('\n'+sig)+1; j=h.index('\n}\n',i)+3
    h=h[:i]+new+h[j:]
# ---- rendering
cut('function renderChampion(c){',rd('builds.js'))
cut('function setupHTML(me){'); cut('function setupBlock(me, open){'); cut('function buildText(c){')
rep('/* Loading-screen checklist: the setup you lock in before the game starts */\n','')
rep('const copyBuild = id => copyText(buildText(byId[id]), "Build copied");','const copyBuild = id => doCopy("all", `${id}:${defB(byId[id]).id}`);')
cut('function renderBuild(me, foes){',rd('engine.js'))
rep('${fav && mainsView() ? ` · ${esc(c.wr[3])} tier` : ""}</span>` : ""}</button>${starBtn(c)}</div>`;','${fav && mainsView() ? ` · ${esc(c.wr[3])} tier` : ""}</span>` : ""}${fav && mainsView() && mode === "champ" ? (t => t ? `<span class="cst">You: ${t}</span>` : "")(statLine(c)) : ""}</button>${starBtn(c)}</div>`;')
rep('/* Hash routes: #Ahri opens',rd('teams.js')+rd('calc.js')+rd('gate.js')+rd('best.js')+rd('threat.js')+rd('react.js')+rd('lethal.js')+rd('shot.js')+rd('skills.js')+rd('opening.js')+rd('shop.js')+rd('swap.js')+rd('final.js')+rd('stats.js')+rd('sync.js')+rd('mine.js')+rd('access.js')+rd('plan.js')+rd('scan.js')+rd('read.js')+rd('app.js')+rd('combofx.js')+rd('combo.js')+rd('fx.js')+rd('micro.js')+rd('smooth.js')+rd('recent.js')+rd('stick.js')+'\n/* Hash routes: #Ahri opens')
# ---- game
rep('''function renderGame(){
  const me = byId[game.me];
  if (!me) return''','''function renderGame(){
  const base = byId[game.me];
  if (!base) return''')
rep('''  const foes = game.foes.map(id => byId[id]).filter(Boolean);
  const plainHead''','''  const foes = game.foes.map(id => byId[id]).filter(Boolean), me = gameViewOf(base, foes, gamePick(base, foes).cur.b);
  const plainHead''')
rep('''[["build","Build"],["lane", myPos''','''[["build","Build"],["runes","Runes"],["lane", myPos''')
rep('gameTab === "timers" ? renderTimers(me, foes) : renderBuild(me, foes)','gameTab === "timers" ? renderTimers(me, foes) : gameTab === "runes" ? renderSetup(me, foes) : renderBuild(me, foes)')
rep('if (!["build","lane","timers"].includes(gameTab))','if (!["build","runes","lane","timers"].includes(gameTab))')
rep('const me = byId[game.me], txt = document.querySelectorAll("[data-tlnowtxt]");\n  if (!txt.length) return;','const txt = document.querySelectorAll("[data-tlnowtxt]");\n  if (!txt.length) return;\n  const me = gameView();')
rep('const EXCL = [["Lord Dominik\'s Regards","Mortal Reminder","Serylda\'s Grudge"],["Void Staff","Cryptbloom"]];',
 'const EXCL = [["Lord Dominik\'s Regards","Mortal Reminder","Serylda\'s Grudge","Black Cleaver","Terminus"],["Void Staff","Cryptbloom","Bloodletter\'s Curse","Terminus"],["Ravenous Hydra","Titanic Hydra","Profane Hydra","Stridebreaker"],["Trinity Force","Iceborn Gauntlet","Lich Bane","Essence Reaver","Dusk and Dawn"],["Sunfire Aegis","Hollow Radiance"]];')
rep('''function upgradePath(me, foes, a){
''','''function upgradePath(me, foes, a){
  /* tanks: the burning first item follows the damage type they face */
  const flip = foes.length >= 3 && ({ "Sunfire Aegis": a.apShare >= .6 && "Hollow Radiance", "Hollow Radiance": a.apShare <= .35 && "Sunfire Aegis" })[me.core[0]];
  const flipped = flip && gold(flip) && !me.core.includes(flip) ? me.core[0] : null;
  if (flipped) me = { ...me, core: [flip, ...me.core.slice(1)] };
''')
rep('items:[{ n: me.core[0], core:true }], why: `${me.n}\'s first power spike. Finish it before anything else.` });',
 'items:[{ n: me.core[0], core:true, game: !!flipped }], why: flipped ? `Instead of ${flipped}: ${flip === "Hollow Radiance" ? "most of their damage is magic, and this gives magic resist" : "most of their damage is physical, and this gives armor"} with the same burn.` : `${me.n}\'s first power spike. Finish it before anything else.` });')
rep('if (e.target.closest("[data-copypath]")) { const me = byId[game.me], foes','if (e.target.closest("[data-copypath]")) { const me = gameView(), foes')
a=h.index('  if (e.target.closest("[data-gclear]")) {'); b=h.index('\n',a); body=re.search(r'\{ (.*) renderAll\(\); return; \}$',h[a:b]).group(1)
h=h[:a]+'  if (e.target.closest("[data-gclear]")) { resetGame(); renderRoles(); renderAll(); return; }'+h[b:]
body=body.replace('renderRoles(); ','')
rep('function addFoe(id){','function resetGame(){ '+body+' game.bld = null; logStep = null; delete game.lk; delete game.dk; saveGame(); }\nfunction addFoe(id){')
rep('''game.mePos = pos && SLOTS.includes(pos) ? pos : null; justPlaced = id;''','''game.mePos = pos && SLOTS.includes(pos) ? pos : null; game.bld = null; justPlaced = id;''')
rep('game.me = gm.dataset.gme; game.mePos = null;','game.me = gm.dataset.gme; game.mePos = null; game.bld = null;')
rep('game.me = pl.dataset.play; game.mePos = null;','game.me = pl.dataset.play; game.mePos = null; { const b = shownB(byId[game.me]); game.bld = b === defB(byId[game.me]) ? null : { c: game.me, b: b.id }; }')
rep('''function tick(){
  if (mode !== "game") return;''','''function tick(){
  if (clock || Object.keys(timers).length) remind();
  if (mode !== "game") return;''')
rep('  if (e.target.closest("[data-more]")) { more = !more; store.set("rcs.more", more); renderPanel(); return; }\n','')
rep('let easyOnly = store.get("rcs.easy", false) === true, more = store.get("rcs.more", false) === true, welcomeOpen = false;','let easyOnly = store.get("rcs.easy", false) === true, welcomeOpen = false;')
rep('''  hideGloss();
  const wl = e''','''  hideGloss();
  if (scClick(e) || buildClick(e)) return;
  const wl = e''')
rep('if (e.target.classList && e.target.classList.contains("pchg")) pchgOpen = e.target.open;','if (e.target.classList && e.target.classList.contains("pchg")) pchgOpen = e.target.open; if (e.target.matches && e.target.matches("[data-why]")) whyOpen = e.target.open;')
# what changed uses every build
rep('const buildSet = c => new Set([...(c.st || []), c.b, c.q, ...(c.core || []), ...(c.lt || []), ...(c.sit || []).map(x => x[1])].filter(Boolean));',
 'const buildSet = c => new Set([...(c.sit || []).map(x => x[1]), c.q, ...buildsOf(c).flatMap(b => [...(b.st || []), b.b, ...(b.core || []), ...(b.lt || [])])].filter(Boolean));')
rep('rs = new Set([c.k, ...(c.p || []), ...(c.sp || [])]);','rs = new Set(buildsOf(c).flatMap(b => [b.k, ...(b.p || []), ...(b.sp || [])]));')
rep('    if (!best) break;','''    /* nothing left fits the rules: finish with a solid item of the same kind rather than leave a slot empty */
    if (!best) { const have2 = [me.core[0], ...picks.map(p => p.n)]; best = (FILL[kd] || []).find(n => gold(n) && n !== a.boots && !have2.includes(n) && !EXCL.some(g => g.includes(n) && have2.some(h => g.includes(h))) && !(LIFELINE.includes(n) && have2.some(h => LIFELINE.includes(h)))); if (!best) break; }''')
rep('const LIFELINE = [','''const FILL = { marksman:["Bloodthirster","Phantom Dancer","Guardian Angel","Blade of The Ruined King"], fighter:["Sterak's Gage","Death's Dance","Guardian Angel","Spirit Visage","Spear of Shojin"], assassin:["Edge of Night","Guardian Angel","Axiom Arc","Hubris"], mage:["Rabadon's Deathcap","Shadowflame","Zhonya's Hourglass","Stormsurge"], apfighter:["Zhonya's Hourglass","Rabadon's Deathcap","Riftmaker","Shadowflame"], tank:["Jak'Sho, The Protean","Spirit Visage","Dead Man's Plate","Warmog's Armor","Randuin's Omen"], enchanter:["Redemption","Mikael's Blessing","Ardent Censer","Staff of Flowing Water"] };
const LIFELINE = [''')
rep('"Core item from the sheet; nothing on their team calls for replacing it." : "Late-game item from the sheet."','"Core item in this build. Nothing on their team calls for replacing it." : "A strong finisher for this build."')
rep('["timers","Timers"]].map(([k, l]) => `<button type="button" data-gtab','["timers","Live"]].map(([k, l]) => `<button type="button" data-gtab')
rep('    ${renderPlan(me, t)}\n','    ${foes.length ? shopHTML(me, upgradePath(me, foes, analyze(me, foes))) : ""}\n    ${renderPlan(me, t)}\n')
rep('''    <section class="sec gacts"><button class="icon-btn" type="button" data-copytimers>${ICON.copy}Copy timers for chat</button></section>`;''','''    <section class="sec gacts"><button class="icon-btn" type="button" data-copytimers>${ICON.copy}Copy timers for chat</button></section>
    ${logCard(me, foes)}`;''')
rep('${an && an.note ? an.note : (top.f.vs || "")}','${an && an.note ? (fitNote(an.note, steps.map(s => s.items[0].n)) || top.f.vs || "") : (top.f.vs || "")}')
rep('Emerald+, patch ${esc(c.m.p || META.patch)}, lolalytics.','Emerald+, patch ${esc(String(c.m.p || META.patch).replace(/^16\\./, "26."))}, lolalytics.')
rep('document.getElementById("welcome").hidden = !(welcomeOpen || !store.get("rcs.welcomed", false));','document.getElementById("welcome").hidden = !(welcomeOpen || (!store.get("rcs.welcomed", false) && mode !== "game"));')
# ---- art through one place, so the offline copy can carry its own
rep('background-image:url(assets/${s.file});background-size:${s.cols * d}px','background-image:var(--s-${kind});background-size:${s.cols * d}px')
rep('background-image:url(assets/${sp.file});background-size:${sp.cols * 100}%','background-image:var(--s-champ);background-size:${sp.cols * 100}%')
rep('`<img src="assets/splash/${encodeURIComponent(id)}.webp" alt="" decoding="async">`','(!OFF || OFF.files[`splash/${id}.webp`]) ? `<img src="${OFF ? OFF.files[`splash/${id}.webp`] : `assets/splash/${encodeURIComponent(id)}.webp`}" alt="" decoding="async">` : ""')
rep('const splashImg = id => A && A.splashSet.has(id) ? (!OFF','const splashImg = id => A && A.splashSet.has(id) ? ((!OFF'); rep('decoding="async">` : "" : "";','decoding="async">` : "") : "";')
rep('A.splashSet = new Set(A.splash); }','A.splashSet = new Set(A.splash); VIEWS.clear(); for (const [k, s] of Object.entries(A.sprites)) document.documentElement.style.setProperty("--s-" + k, `url("${assetURL(s.file)}")`); }')
# ---- loading
rep('(async () => {\n  /* Champion data is small','''const assetURL = f => OFF ? OFF.files[f] : "assets/" + f;
const load = f => OFF ? Promise.resolve(OFF.json[f] || null) : fetch(f).then(r => r.ok ? r.json() : null).catch(() => null);
(async () => {
  /* Champion data is small''')
rep('const metaP = fetch("assets/meta.json").then(r => r.ok ? r.json() : null).catch(() => null).then(a','const metaP = load("assets/meta.json").then(a')
rep('  fetch("lessons.json").then(r => r.ok ? r.json() : null).catch(() => null).then(x','''  const bldP = Promise.all([load("builds.json"), load("stats.json"), load("kits.json"), load("moves.json")]).then(([b, s, kt, mv]) => { if (mv && mv.c) MOVES = mv; /* the combo tips on the Build tab read it too */ if (b && b.c) BLD = b; if (s && s.c) STAT = s; if (kt && kt.c) loadKits(kt); VIEWS.clear(); return true; });
  load("lessons.json").then(x''')
rep('const chgP = fetch("changes.json").then(r => r.ok ? r.json() : null).catch(() => null);','const chgP = load("changes.json");')
rep('const champs = await fetch("champions.json").then(r => r.ok ? r.json() : Promise.reject(r.status)).catch(() => null);','const champs = await load("champions.json");')
rep('await Promise.race([metaP, new Promise(r => setTimeout(r, 250))]);','await Promise.race([metaP, new Promise(r => setTimeout(r, 250))]);\n  const bldNow = await Promise.race([bldP, new Promise(r => setTimeout(() => r(false), 700))]); if (!bldNow) bldP.then(() => { if (CHAMPS.length) renderAll(); });')
rep('''  else { syncModes(); renderAll(); }
})();''','''  else { syncModes(); renderAll(); }
  /* optional extras that only exist when Rift is opened in Claude: reading a tricky screenshot, and saving a file */
  if (!OFF && window.claude && window.claude.use) {
    window.claude.use("sample").then(async s => { const l = s && await s.limits().catch(() => null); if (l && l.images) { SC.ai = s; if (SC.open) renderScan(); } }).catch(() => {});
    window.claude.use("downloads").then(d => { DL = d; if (infoOpen) renderInfo(); }).catch(() => {});
  }
})();''')
# scanner inputs
rep('window.addEventListener("hashchange", route);','''window.addEventListener("hashchange", route);
scInput().addEventListener("change", e => { const f = e.target.files[0]; if (f) scRun(f); });
document.addEventListener("input", e => { if (e.target.id === "scq") { SC.q = e.target.value; const p = e.target.selectionStart; renderScan(); const i = document.getElementById("scq"); i.focus(); try { i.setSelectionRange(p, p); } catch {} } });
addEventListener("paste", e => { const f = [...((e.clipboardData && e.clipboardData.files) || [])].find(x => /^image\\//.test(x.type)); if (f) { e.preventDefault(); if (mode !== "game") go("game"); scRun(f); } else if (SC.open && !/INPUT/.test(document.activeElement.tagName)) toast("No picture on your clipboard. Take a screenshot first."); });
{ const isFile = e => e.dataTransfer && [...e.dataTransfer.types].includes("Files"); let n = 0;
  addEventListener("dragenter", e => { if (isFile(e)) { n++; document.body.classList.add("dropping"); } }); addEventListener("dragleave", e => { if (isFile(e) && --n <= 0) { n = 0; document.body.classList.remove("dropping"); } });
  addEventListener("dragover", e => { if (isFile(e)) e.preventDefault(); }); addEventListener("drop", e => { if (!isFile(e)) return; e.preventDefault(); n = 0; document.body.classList.remove("dropping"); if (mode !== "game") go("game"); scRun(e.dataTransfer.files[0]); }); }''')
rep('''  if (e.key === "/" && document.activeElement !== qEl''','''  if (e.key === "Escape" && (SC.open || infoOpen)) { SC.open = infoOpen = false; renderScan(); renderInfo(); return; }
  if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(".sc-drop")) { e.preventDefault(); e.target.click(); return; }
  if (e.key === "/" && !SC.open && document.activeElement !== qEl''')
rep('document.getElementById("patch").textContent = "Patch " + META.patch;','ISLE.paint();\nsetTheme(theme, true);')
# my mains + profile
rep('renderGameSetup(); renderAdvisor(); renderPicker(); renderBans();','renderGameSetup(); renderAdvisor(); renderPicker(); renderBans();\n  const pf0 = document.getElementById("profsec"); pf0.hidden = !mainsView() || !CHAMPS.length; pf0.innerHTML = pf0.hidden ? "" : profileHTML();')
rep('''  <p class="foot" id="foot"></p>
</div>''','''  <p class="foot" id="foot"></p>
</div>
<nav class="nav" aria-label="Main">
  <button type="button" data-mode="champ"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/></svg>Champions</button>
  <button type="button" data-mode="mains"><svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/></svg>My mains</button>
  <button type="button" class="ng" data-mode="game"><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2M9.5 17.5 21 6V3h-3L6.5 14.5M11 19l-6-6M8 16l-4 4M5 21l-2-2"/></svg></i>In game</button>
  <button type="button" data-mode="counter"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>Counter</button>
  <button type="button" data-mode="duo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="8.5" cy="8" r="3.5"/><circle cx="16.5" cy="9.5" r="2.7"/><path d="M2.5 19.5c.4-3.7 2.8-5.7 6-5.7s5.600 2 6 5.700M16 14.800c3 0 5 1.700 5.500 4.700"/></svg>Duos</button>
</nav>
<div id="fx" aria-hidden="true"></div>
<div class="modal" id="scan" hidden></div>
<div class="modal" id="info" hidden></div>
<input type="file" id="scfile" accept="image/*" hidden>''')
rep('    <div class="grid" id="grid"></div>\n','    <div class="grid" id="grid"></div>\n    <section class="prof" id="profsec" hidden></section>\n')
rep('''      <p class="label" id="game-h">Your game</p>
''','''      <p class="label" id="game-h">Your game</p>
      <button type="button" class="scan-cta" data-scan><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8V5.500A1.500 1.500 0 0 1 5.500 4H8M16 4h2.500A1.500 1.500 0 0 1 20 5.500V8M20 16v2.500a1.500 1.500 0 0 1-1.500 1.500H16M8 20H5.500A1.500 1.500 0 0 1 4 18.500V16M4 12h16"/></svg><span><strong>Scan a screenshot</strong><span>Champion select or the Tab scoreboard fills in both teams</span></span></button>
''')
rep('<div class="gs-acts"><button class="icon-btn gs-show"','<div class="gs-acts"><button class="icon-btn gs-show"')
rep('<span class="patch" id="patch">PATCH</span>','<button class="patch" type="button" id="patch" data-info title="Patch, sources and offline copy">PATCH</button>')
# no light mode: Rift is dark only, so there is no theme button
# ---- words
i=h.index('<ol class="wel-steps">'); j=h.index('</ol>',i)+5
h=h[:i]+'''<ol class="wel-steps">
        <li><strong>In champion select, scan it.</strong> Open <button class="linkish" type="button" data-scan>In game</button>, then paste or drop a screenshot. Rift fills in both teams and works out the best build against those five, whatever is popular, in the order to buy it. You can also tap the champions in by hand.</li>
        <li><strong>Look up any champion.</strong> Every champion has two main paths and an Attack speed or Pure damage path, plus runes, combo, matchups and a practice plan. New to League? Turn on <button class="linkish" type="button" data-welcome="easy">Easy mode</button> for forgiving champions.</li>
        <li><strong>Make it yours.</strong> Star your mains, save the build you like on each one, and tap Won or Lost after a game. After three games with a build, In game shows your own record on it.</li>
      </ol>'''+h[j:]
rep('>New here? Three steps to get going<','>Three steps to get going<')
rep('Your mains, the lessons you\'ve marked as learned and your current game are saved in this browser only.','Your mains, builds, game results and settings are saved in this browser only. <button type="button" class="linkish" data-info>Sources and patch details</button>')
rep('Builds curated for League','Builds for League')
m=re.search(r'<meta name="claude:search" content="[^"]*">',h); s='''<meta name="claude:search" content="Rift is a League of Legends companion app styled like the game client, with dark hextech panels, gold trim and a light mode. Scan a champion select or scoreboard screenshot to fill in both teams and get the best build for that game, with reasons, buy order, threats and win conditions. Browse every champion's builds with ranked win rates, full rune pages with small perks, combos, matchups and lessons, find counters and duos, and run in-game timers. Also called a LoL build guide, champion cheat sheet or item build helper.">'''
assert len(s)<720; h=h.replace(m.group(0),s)
rep('<link rel="preload" href="changes.json" as="fetch" crossorigin>','<link rel="preload" href="builds.json" as="fetch" crossorigin>\n<link rel="preload" href="stats.json" as="fetch" crossorigin>\n<link rel="preload" href="kits.json" as="fetch" crossorigin>\n<link rel="preload" href="changes.json" as="fetch" crossorigin>')
# ---- icons and glossary
sv=lambda d,w='1.8':f"'<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"{w}\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\">{d}</svg>'"
ic={'send':"'<svg class=\"ak-send\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 20V4.500M6 10.500l6-6 6 6\"/></svg>'",'save':sv('<path d="M6.500 4h11v16L12 15.500 6.500 20z"/>'),'warn':sv('<path d="M12 4 2.800 19.500h18.400zM12 10v4.500M12 17v.1"/>'),'x':sv('<path d="m6 6 12 12M18 6 6 18"/>','2'),'flag':sv('<path d="M6 21V4M6 5c4-2.500 8 2.500 12 0v8.500c-4 2.500-8-2.500-12 0"/>'),
 'cam':sv('<path d="M4 8.500h3.500L9 6h6l1.500 2.500H20V19H4z"/><circle cx="12" cy="13.300" r="3.300"/>'),'play':sv('<path d="M8 5.500v13l10.500-6.500z"/>'),'eye':sv('<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>'),
 'sun':sv('<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300l1.800 1.800M16.900 16.900l1.800 1.800M18.700 5.300l-1.800 1.800M7.100 16.900l-1.800 1.800"/>'),'moon':sv('<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>')}
rep('const ICON = {\n','const ICON = {\n'+''.join(f'  {k}:{v},\n' for k,v in ic.items()))
gl={'builds':"Every way this champion is really built in ranked games right now. The first one is the strongest overall. The percentage is how often players who finished its three main items won. That number runs high for every build, because you usually finish three items in games that go well, so use it to compare builds with each other. Save the one you like and Rift opens it first.",
'perks':"Three small bonuses you pick under your runes. Adaptive Force gives attack damage or ability power, whichever your champion uses more. Each row lets you pick one of three. The lit one is the pick; tap any of them to see what it gives.",
'itemset':"Copies a list the League client can read. In League open Collection, then Items, then Import item sets, and paste it. The build then shows up in your in-game shop. Runes can't be imported this way, so set those by hand.",
'verdict':"Rift compares this champion's builds for the game you entered: how they do in ranked, how tanky, squishy or mobile the enemies are, what your team is missing, the build you saved and how you've done with it. Tap another build to switch everything to it. It's reasoned advice, not a measured win chance.",
'compare':"What each team's champions are naturally good at, added up from their kits. It isn't a win prediction. Use it to pick the kind of fight you want.",
'threats':"How dangerous each enemy is to you: their damage and threat to your champion, the real lane matchup, and how strong they are this patch. Next to each is the item or plan that answers them.",
'log':"Tap Won or Lost after the match. Rift keeps your record for each champion and build in this browser. After three games with a build, your results start to count when Rift picks a build."}
# ---- the words players use: each one opens from the "?" on a stats tile and from the lessons (GWORDS in base.html says how each is written there)
gl.update({'kda':"Kills, deaths and assists. The one number is kills plus assists, divided by deaths, so 3.0 means you helped with three kills for every time you died. Higher is better.",
'kp':"Kill participation: the share of your team's kills that you got or helped with. 60% means you were part of 6 out of every 10.",
'vision':"How much you helped your team see the map. It goes up when you place wards and clear enemy ones.",
'wave':"A group of minions walking down a lane together. A new one leaves each base every 30 seconds, and more often later in the game.",
'trade':"A short exchange of damage with your lane opponent. You win a trade when they lose more health than you do.",
'poke':"Hitting an enemy from far away, a little at a time, so they're low on health before the real fight starts.",
'engage':"Starting a fight, usually with a dash, a stun or a hook. An engage champion is one who's good at it.",
'dive':"Going deep to reach an enemy: under their tower, or past their front line to the champions at the back. It's risky, so know how you'll get out.",
'burst':"A lot of damage in a second or two, usually from landing all your abilities at once.",
'kite':"Attack, take a step back, attack again. You keep dealing damage while a slower or shorter-range enemy can't reach you.",
'roam':"Leaving your lane for a moment to help somewhere else on the map. Push your minions to the enemy tower first, so you lose less gold.",
'lethality':"A stat on assassin items that ignores a set amount of the enemy's Armor. It works best on squishy enemies, who don't have much Armor.",
'armorpen':"Armor penetration ignores a percentage of the enemy's Armor, so your physical damage hits harder. Buy it against tanks.",
'onhit':"An effect that happens each time a basic attack lands, like bonus damage. Attacking faster sets it off more often.",
'recall':"Press B and stand still for 8 seconds to go back to base, where you heal and spend gold. Taking damage stops it.",
'peel':"Keeping enemies off a teammate, usually your Bot carry, with stuns, slows, knockbacks or shields.",
'snowball':"Turning a small early lead into a bigger and bigger one: the first kill buys an item, and the item helps you get the next kill.",
'suddendeath':"In Swiftplay, towers and other defenses start losing health by themselves at 25:00, so games end sooner. Only the Nexus doesn't, so you still have to destroy it to win."})
rep('const GLOSS = {\n','const GLOSS = {\n'+''.join(f'  {k}:{__import__("json").dumps(v,ensure_ascii=False)},\n' for k,v in gl.items()))
g=re.search(r'\n  runes:"[^"]*",',h); h=h.replace(g.group(0),'\n  runes:"Bonuses you choose before the game. This is laid out like the rune page in League: your picks are lit, the rest are greyed out. The big one is your keystone. Then one rune from each row of the main tree, two from the second tree, and three small perks. Tap any rune to see what it does.",')
g=re.search(r'\n  swaps:"[^"]*",',h); h=h.replace(g.group(0),'\n  swaps:"If the enemy team has what\'s on the left, buy the item on the right in place of one of your later items.",')
# ---- calm: paths and fewer things on screen
cut('function renderLane(me, foes){',rd('calm.js')); 
i=h.index('\nfunction renderTimers(me, foes){\n  const t = gameSecs();\n  const clockHTML'); j=h.index('\n}\n',i)+3; h=h[:i+1]+h[j:]
rep('"Mikael\'s Blessing":{antiCC:1.2}, ','"Mikael\'s Blessing":{antiCC:1.2}, "Terminus":{apen:.9,mpen:.5}, "Blade of The Ruined King":{vsTank:.8}, ')
rep('const LIFELINE = ["Sterak\'s Gage","Maw of Malmortius","Immortal Shieldbow"];',"""/* what each path of attack-damage items may reach for when the enemy team asks for it, so a crit path stays crit and an armor pen path stays armor pen */
const PATH_POOL = { crit:["Mortal Reminder","Lord Dominik's Regards","Guardian Angel","Maw of Malmortius","Mercurial Scimitar","Immortal Shieldbow"],
  lethality:["Edge of Night","Serpent's Fang","Serylda's Grudge","Lord Dominik's Regards","Chempunk Chainsword","Guardian Angel","Maw of Malmortius"],
  onhit:["Wit's End","Terminus","Blade of The Ruined King","Guardian Angel","Mercurial Scimitar","Maw of Malmortius"] };
const PATH_FILL = { crit:["Bloodthirster","Phantom Dancer","Guardian Angel"], lethality:["Edge of Night","Axiom Arc","Youmuu's Ghostblade"], onhit:["Wit's End","Blade of The Ruined King","Kraken Slayer","Guardian Angel"] };
const poolFor = (me, kd) => ["marksman","fighter","assassin"].includes(kd) && PATH_POOL[me.btype] ? (kd === "marksman" ? PATH_POOL[me.btype] : [...PATH_POOL[me.btype], "Death's Dance", "Sterak's Gage"]) : POOL[kd] || [];
const fillFor = (me, kd) => ["marksman","fighter","assassin"].includes(kd) && PATH_FILL[me.btype] || FILL[kd] || [];
const LIFELINE = ["Sterak's Gage","Maw of Malmortius","Immortal Shieldbow","Protoplasm Harness"];""")
rep('["Sunfire Aegis","Hollow Radiance"]];\nconst OFFENSE','["Sunfire Aegis","Hollow Radiance"],["Banshee\'s Veil","Edge of Night"],["Archangel\'s Staff","Manamune","Winter\'s Approach"]];\nconst OFFENSE')
rep('...Object.keys(base), ...(POOL[kd] || [])])]','...Object.keys(base), ...poolFor(me, kd)])]')
rep('best = (FILL[kd] || []).find(','best = fillFor(me, kd).find(')
rep('  if (!hit.length) return `<p class="pchg none">${ICON.check}<span>None of your mains changed in patch ${esc(META.patch)}.</span></p>`;','  if (!hit.length) return "";')
rep('"The gold square is you. Tap any square to pick or change it." : "Tap your lane\'s square and pick your champion. Your first pick is you."','"" : "Tap your lane and pick your champion."')
rep('<span>The gold square is you. Tap any square to pick or change it.</span>','<span></span>')
rep('<span>Tap a square to pick. Tap a champion to remove it.</span>','<span></span>')
rep('<div class="gs-sub"><span>You\'re playing</span></div>','<div class="gs-sub" id="gmh"><span>You\'re playing</span></div>')
rep('  fixSlots();\n  const foes = game.foes.map','  { const show = !game.me || activeSide === "me"; document.getElementById("gmh").hidden = !show; document.getElementById("gmains").hidden = !show; }\n  fixSlots();\n  const foes = game.foes.map')
rep('let advManual = null, advOpen = matchMedia("(min-width:900px)").matches;','/* open while you still need a champion, folded once you have one; tapping Hide or Show decides it for this draft */\nlet advManual = null, advSet = null;\nconst advIsOpen = () => advSet != null ? advSet : !game.me && matchMedia("(min-width:900px)").matches;')
rep('const me = byId[game.me], lane = advLaneNow(me), A2','const advOpen = advIsOpen(), me = byId[game.me], lane = advLaneNow(me), A2')
rep('{ advOpen = !advOpen; renderAdvisor(); return; }','{ advSet = !advIsOpen(); renderAdvisor(); return; }')
rep('game.mePos = null; advManual = null; activeSide = "foe"; activeSlot = null; gameRole = "All"; timers = {}','game.mePos = null; advManual = null; advSet = null; gItem = null; activeSide = "foe"; activeSlot = null; gameRole = "All"; timers = {}')
rep('  document.body.dataset.tab = mode;','  document.body.dataset.tab = mode; document.body.dataset.q = query.trim() ? "1" : "0";')
rep("Enemy ${esc(game.pos[vo.id] || vo.r)} · ${foes.length}/5 picked","Enemy ${esc(game.pos[vo.id] || vo.r)}")
rep('Pick your champion to see your build: tap one in the Draft advisor, or tap a square in Your team.','Pick your champion to see your build.')
rep('mode === "game" ? gameSheet : mode === "duo"','mode === "game" ? gameSheet && !!byId[game.me] : mode === "duo"')
rep('Counter<span class="fnd">&nbsp;finder</span>','Counter')
g=re.search(r'<button class="icon-btn help" type="button" data-welcome="open"[^>]*>\?</button>',h); h=h.replace(g.group(0),'<button class="icon-btn help" type="button" data-info title="Settings, help and sources" aria-label="Settings, help and sources"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true" width="16" height="16"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/></svg></button>')
rep('const gs = document.getElementById("gshow");','document.querySelector(".gs-acts [data-gclear]").hidden = !game.me && !foes.length && !tm.length; const gs = document.getElementById("gshow");')
rep('if (CRIT_PEN.includes(n) && have.filter(','if (CRIT_PEN.includes(n) && !(base[n] >= 1) && have.filter(')
rep('(CRIT_PEN.includes(n) && (me.core.filter(x => CRIT_ITEMS','(CRIT_PEN.includes(n) && !me.core.includes(n) && (me.core.filter(x => CRIT_ITEMS')
# ---- best for this game: a fixed item order from the calculator runs through the same planner
rep('''    for (const n of pool) {
      if (picks.some(p => p.n === n)) continue;''','''    if (me.fixed) { best = me.fixed[idx] || null; if (!best) break; bt = me.pure ? 0 : threat(best); }
    else for (const n of pool) {
      if (picks.some(p => p.n === n)) continue;''')
rep('''    const seen = new Set(), top = who.filter''','''    if (me.fixed) for (let i = who.length - 1; i >= 0; i--) if (!who[i].specific && who[i].tag !== "antiheal" || who[i].tag === "armor" || who[i].tag === "mr") who.splice(i, 1);
    const seen = new Set(), top = who.filter''')
rep('''    if (forGame && best in base && base[best] >= 1) why =''','''    if (me.fixed && !forGame) why = calcWhy(byId[me.id], foes, best);
    if (!me.fixed && forGame && best in base && base[best] >= 1) why =''')
rep('''    picks.push({ n: best, game: forGame && !(best in base && base[best] >= 1),''','''    picks.push({ n: best, game: forGame && (!!me.fixed || !(best in base && base[best] >= 1)),''')
rep('''  const flip = foes.length >= 3 && ({''','''  if (me.fixed && me.b !== a.boots) a = { ...a, boots: me.b, bootsWhy: "" };
  const flip = !me.fixed && foes.length >= 3 && ({''')
rep('''`${me.n}'s first power spike. Finish it before anything else.` });''','''me.fixed ? `Your first buy. ${calcWhy(byId[me.id], foes, me.core[0])}` : `${me.n}'s first power spike. Finish it before anything else.` });''')
rep('''why: a.boots !== me.b ? a.bootsWhy : "Finish your boots after your first item." });''','''why: a.boots !== me.b ? a.bootsWhy : me.fixed && BOOT_WHY[me.b] ? BOOT_WHY[me.b] + " Finish them after your first item." : "Finish your boots after your first item." });''')
rep('''function upgradePath(me, foes, a){''','''const BOOT_WHY = { "Mercury's Treads": "They have a lot of crowd control or magic damage, and these cut both.", "Plated Steelcaps": "They rely on basic attacks and physical damage, and these block both.", "Berserker's Greaves": "Attack speed is worth the most to you.", "Sorcerer's Shoes": "Magic pen makes every spell hit harder.", "Ionian Boots of Lucidity": "Your abilities and summoner spells come back sooner.", "Boots of Swiftness": "Move speed helps you dodge and keep your distance.", "Gluttonous Greaves": "A little healing from everything you hit." };
function upgradePath(me, foes, a){''')

rep('const saveGame = () => { game.t = Date.now(); store.set("rcs.game", game); };','/* work out the best build in a quiet moment, so it is ready before you look */\nconst warmBest = () => { clearTimeout(warmBest.t); warmBest.t = setTimeout(() => { const me = byId[game.me], f = game.foes.map(id => byId[id]).filter(Boolean); if (me && f.length >= 3 && !document.hidden) bestFor(me, f); }, 260); };\nconst saveGame = () => { game.t = Date.now(); store.set("rcs.game", game); warmBest(); };')
rep("const slots = me.b ? 4 : 5;","const slots = itemRoom(me.r, me.b) - 1;")
rep('].filter((x, i, a) => a.indexOf(x) === i).slice(0, 2);','].filter((x, i, a) => a.indexOf(x) === i).slice(0, itemRoom(me.r, boots) - me.core.length);')
rep('why:"Your World Atlas upgrades into this by itself once you finish the support quest. Nothing to buy."','why:"Your World Atlas turns into this once you finish the support quest. It costs nothing and keeps one of your six slots for the whole game."')
# ---- offline capture: must be the first line of the main script
rep('<script>\nconst META = {','''<script>
/* this page's own source, kept before anything is drawn, for the offline copy */
const PAGE = { css: [...document.querySelectorAll("style[data-rift-css]")].map(s => s.outerHTML).join(""), body: [...document.querySelectorAll("header.bar,.wrap,.toast,.gpop,.nav,.modal,#fx,#scfile")].map(x => x.outerHTML).join(""), js: document.currentScript.textContent };
const META = {''')
rep('<style>\n/* VOICE','<style data-rift-css>\n/* VOICE')
k=h.index('</style>\n',h.index('data-rift-css')); h=h[:k]+rd('new.css')+rd('fx.css')+rd('calm.css')+rd('art.css')+rd('touch.css')+rd('motion.css')+rd('micro.css')+rd('smart.css')+h[k:]
# ---- motion hooks
rep('''  const h = decodeURIComponent(location.hash.slice(1));
  if (h.startsWith("vs-")''','''  hideGloss(); histDepth(); let h = ""; try { h = decodeURIComponent(location.hash.slice(1)); } catch {} /* a broken address (#%) is just the list */
  h = h.replace(/^(vs-|duo-)?(.+)$/, (_, pre, id) => (pre || "") + ((CHAMPS.find(c => c.id.toLowerCase() === id.toLowerCase()) || CHAMPS.find(c => norm(c.n) === norm(id)) || {}).id || id)); /* #ahri works too, and so do names as people write them (#wukong, #Miss Fortune) */
  const was = FX.snap();
  if (h.startsWith("vs-")''')
rep('document.getElementById("panelWrap").scrollTop = 0;\n}\nfunction closePanel(){','document.getElementById("panelWrap").scrollTop = 0;\n  FX.nav(was); keyFocus(was.current);\n}\nfunction closePanel(){')
rep('function closePanel(){ if (mode === "game") { gameSheet = false; renderPanel(); return; }','function closePanel(){ if (mode === "game") { FX.away(() => { gameSheet = false; renderPanel(); }); return; }')
rep('else { current = null; history.replaceState(null, "", location.pathname + location.search); renderAll(); } }','else if (cameIn()) history.back(); else { const was = current; FX.leave(() => { current = null; history.replaceState(null, "", location.pathname + location.search); renderAll(); keyFocus(was); }); } }')
# Back and × go back where you came from (Rift made that step, so the browser's own Back stays in step); otherwise they close in place as before
rep('if (mode === "duo") { if (duoId) go("duo"); else','if (mode === "duo") { if (duoId) { if (cameIn()) history.back(); else { history.replaceState(history.state, "", "#duo"); route(); } } else')
rep('if (mode === "counter") { enemy = null; go("counter"); }','if (mode === "counter") { if (cameIn()) history.back(); else { history.replaceState(history.state, "", "#counter"); route(); } }')
rep('wrap.dataset.open = "true"; p.innerHTML = renderChampion(byId[current]);','wrap.dataset.open = "true"; FX.paint(p, renderChampion(byId[current]), "c:" + current);')
rep('wrap.dataset.open = "true"; p.innerHTML = renderCounter(byId[enemy]);','wrap.dataset.open = "true"; FX.paint(p, renderCounter(byId[enemy]), "v:" + enemy);')
rep('wrap.dataset.open = String(open); p.innerHTML = renderGame();','wrap.dataset.open = String(open); FX.paint(p, renderGame(), "g:" + game.me, gameTab);')
rep('wrap.dataset.open = String(duoSheet); p.innerHTML = renderDuo();','wrap.dataset.open = String(duoSheet); FX.paint(p, renderDuo(), "d:" + duoId);')
rep('else { wrap.dataset.open = "false"; p.innerHTML = `<div class="empty-panel">','else { wrap.dataset.open = "false"; p.dataset.k = ""; p.innerHTML = `<div class="empty-panel">')
rep('gameTab = gt.dataset.gtab; store.set("rcs.gtab", gameTab); renderPanel(); return; }','const GT = ["build", "runes", "lane", "timers"], d = Math.sign(GT.indexOf(gt.dataset.gtab) - GT.indexOf(gameTab)); if (!d) return; gameTab = gt.dataset.gtab; store.set("rcs.gtab", gameTab); FX.gl(renderPanel); tabStart(".gtabs"); FX.tabIn(d); return; }')
rep('duoBoard = bd.dataset.board; renderPanel(); return; }','duoBoard = bd.dataset.board; FX.gl(renderPanel); FX.tabIn(1); return; }')
rep('role = r.dataset.role; store.set("rcs.role", role); renderRoles(); renderGrid(); return; }','role = r.dataset.role; store.set("rcs.role", role); FX.shuffle(() => { renderRoles(); renderGrid(); }); return; }')
rep('sortWR = !sortWR; store.set("rcs.sort", sortWR); renderRoles(); renderGrid(); return; }','sortWR = !sortWR; store.set("rcs.sort", sortWR); FX.shuffle(() => { renderRoles(); renderGrid(); }); return; }')
rep('easyOnly = !easyOnly; store.set("rcs.easy", easyOnly); renderRoles(); renderGrid(); return; }','easyOnly = !easyOnly; store.set("rcs.easy", easyOnly); FX.shuffle(() => { renderRoles(); renderGrid(); }); return; }')
rep('if (e.target.closest("[data-gclear]")) { resetGame(); renderRoles(); renderAll(); return; }','if (e.target.closest("[data-gclear]")) { FX.recall(() => { resetGame(); renderRoles(); renderAll(); }); return; }')
rep('document.getElementById("gshow").addEventListener("click", () => { gameSheet = true; renderPanel(); document.getElementById("panelWrap").scrollTop = 0; });','document.getElementById("gshow").addEventListener("click", () => FX.match(() => { gameSheet = true; renderPanel(); document.getElementById("panelWrap").scrollTop = 0; }));')
rep('activeSide = "foe"; activeSlot = null; gameRole = "All"; renderRoles(); saveGame(); renderAll();\n}','activeSide = "foe"; activeSlot = null; gameRole = "All"; renderRoles(); saveGame(); renderAll(); FX.placed(id, "me");\n}')
rep('    activeSlot = null; if (gameRole !== "All") { gameRole = "All"; renderRoles(); }\n  }\n  saveGame(); renderAll();\n}','    activeSlot = null; if (gameRole !== "All") { gameRole = "All"; renderRoles(); }\n  }\n  saveGame(); renderAll(); if (i < 0) FX.placed(id, "foe");\n}')
rep('if (activeSide === "me") activeSide = "foe"; saveGame(); renderAll(); return; }','if (activeSide === "me") activeSide = "foe"; saveGame(); renderAll(); FX.placed(game.me, "me"); return; }')
rep('/* Intro: plays once per browser tab','/* Intro (off when motion is off): plays once per browser tab')
rep('if (seen || matchMedia("(prefers-reduced-motion: reduce)").matches) el.remove();','let fx = null; try { fx = JSON.parse(localStorage.getItem("rcs.fx")); } catch {}\n  if (seen || fx === "off" || (fx !== "full" && matchMedia("(prefers-reduced-motion: reduce)").matches)) el.remove();')
rep('if (gameRole !== "All") { gameRole = "All"; renderRoles(); }\n  }\n  saveGame(); renderAll();\n}\n/* The picker under','if (gameRole !== "All") { gameRole = "All"; renderRoles(); }\n  }\n  saveGame(); renderAll(); if (i < 0) FX.placed(id, "ally");\n}\n/* The picker under')
rep('  /* optional extras that only exist when Rift','  FX.ready();\n  /* optional extras that only exist when Rift')
i=h.index('  const m = e.target.closest("[data-mode]");'); j=h.index('  if (m) {',i); e0=h.index('\n  }\n});',j)
h=h[:j]+'  if (m) FX.wipe(m.dataset.mode, () => {'+h[j+len('  if (m) {'):e0]+'\n  });\n});'+h[e0+len('\n  }\n});'):]
# ---- the champion list is only rebuilt when something in it really changed (it was most of the work in every screen change)
rep('  document.getElementById("grid").innerHTML = noMains\n','  const gridHTML = () => noMains\n')
rep('function renderGrid(){','''/* the cards that stay are the same cards: only new ones are made */
function fillGrid(g, html){ const l = html.split(/(?=<div class="card[ "]|<div class="grid-div)/), old = new Map(), out = [], make = []; for (const e of g.children) if (e._h) old.set(e._h, e);
  for (const h of l) { const e = old.get(h); if (e) { old.delete(h); out.push(e); } else { make.push(h); out.push(null); } }
  const t = document.createElement("template"); t.innerHTML = make.join(""); const n = [...t.content.children]; if (n.length !== make.length) { g.innerHTML = html; return; }
  let k = 0; out.forEach((e, i) => { if (!e) { out[i] = n[k]; n[k]._h = make[k]; k++; } }); const was = [...g.children], at = new Map(was.map((e, i) => [e, i])), keep = new Set(), tails = [], prev = []; const S = new Set(out); for (const e of was) if (!S.has(e)) e.remove();
  /* the longest run that is already in the right order stays where it is; only the others move */
  const seq = out.map(e => at.has(e) ? at.get(e) : -1); seq.forEach((v, i) => { if (v < 0) return; let a = 0, b = tails.length; while (a < b) { const m = a + b >> 1; if (seq[tails[m]] < v) a = m + 1; else b = m; } prev[i] = a ? tails[a - 1] : -1; tails[a] = i; }); for (let i = tails.length ? tails[tails.length - 1] : -1; i >= 0; i = prev[i]) keep.add(out[i]);
  let next = null; for (let i = out.length; i--;) { const e = out[i]; if (!keep.has(e)) { if (FX.building && e.classList.contains("card")) e.classList.add("far"); g.insertBefore(e, next); } next = e; } }
function renderGrid(){''')
i=h.index('  const gridHTML = () => noMains'); j=h.index('  /* first time the list appears',i)
h=h[:j]+'''  { const g = document.getElementById("grid"), k = [mode, view, curRole(), query, sortWR, easyOnly, [...favs].join(), !!A, !!CHG, CHAMPS.length].join("|");
    if (typeof FX !== "undefined" && FX.soft && mode === "game" && !query.trim() && g.firstElementChild) { /* In game shows this list only while you type: until then it stays as it was */ } else if (k !== renderGrid.k || !g.firstElementChild) { const html = gridHTML().replace(/ aria-current="true"/g, ' aria-current="false"'); renderGrid.k = k; if (html !== renderGrid.h) { renderGrid.h = html; if (typeof FX !== "undefined" && FX.soft) fillGrid(g, html); else g.innerHTML = html; } }
    const onNow = new Set(mode === "game" ? [...game.foes, ...(game.team || [])] : [mode === "duo" ? duoId : mode === "champ" ? current : enemy]);
    g.querySelectorAll('.card-btn[aria-current="true"]').forEach(b => { if (!onNow.has(b.dataset.pick)) b.setAttribute("aria-current", "false"); });
    onNow.forEach(id => { const b = id && g.querySelector(`.card-btn[data-pick="${id}"]`); if (b) b.setAttribute("aria-current", "true"); }); }
'''+h[j:]
rep('go(mode === "counter" ? "vs-" + pk.dataset.pick : mode === "duo" ? "duo-" + pk.dataset.pick : pk.dataset.pick); return; }','if (mode === "champ") FX.open(pk.dataset.pick); else go(mode === "counter" ? "vs-" + pk.dataset.pick : "duo-" + pk.dataset.pick); return; }')
rep('if (o) { go(o.dataset.open); return; }','if (o) { FX.open(o.dataset.open); return; }')
# search: Enter on a champion is a deliberate pick, so it gets the same entrance as tapping one
rep('go(mode === "counter" ? "vs-" + f.id : mode === "duo" ? "duo-" + f.id : f.id); qEl.blur();','if (mode === "champ") FX.open(f.id); else go(mode === "counter" ? "vs-" + f.id : "duo-" + f.id); qEl.blur();')
rep('const done = () => el.remove(), t = setTimeout(done, 2980);','const open = () => dispatchEvent(new Event("rift:open")), done = () => el.remove(), t = setTimeout(done, 2980), t2 = setTimeout(open, 2300);')
rep('const skip = () => { clearTimeout(t); el.classList.add("skip");','const skip = () => { clearTimeout(t); clearTimeout(t2); open(); el.classList.add("skip");')
rep('  FX.ready();\n','  FX.ready(); addEventListener("rift:open", () => FX.curtain());\n')
rep('document.documentElement.style.setProperty("--s-" + k, `url("${assetURL(s.file)}")`); }','{ document.documentElement.style.setProperty("--s-" + k, `url("${assetURL(s.file)}")`); } /* pictures come one after another, faces first: all at once, the faces waited for the big ability picture */ (async () => { for (const k of ["champ", "item", "sum", "rune", "abil"]) { const s = a.sprites[k]; if (!s) continue; const i = new Image(); i.src = assetURL(s.file); (useAssets.warm = useAssets.warm || []).push(i); await i.decode().catch(() => {}); } })(); }')
# ---- colours that can be switched for people who can't tell red from green, and no text under 12px
k0=h.index('<style data-rift-css>'); k1=h.index('</style>',k0); css=h[k0:k1]
for a,b in (('rgb(232 64 87','rgb(var(--rdA)'),('rgb(255 77 106','rgb(var(--rdB)'),('rgb(63 208 138','rgb(var(--gnA)'),('rgb(69 226 154','rgb(var(--gnB)')): css=css.replace(a,b)
def cbfix(m):
    if ':root' in m.group(1): return m.group(0)
    b=m.group(2)
    for x in ('#FF4D6A','#E84057','#FF5A6E','#FF6B7E','#FF8794','#FF8A99','#FF9AA6','#E2605E'): b=re.sub(x,'var(--foe)' if x in('#FF4D6A','#E84057','#FF5A6E') else 'var(--foe2)',b,flags=re.I)
    for x in ('#45E29A','#3FD08A','#7CF0B5'): b=re.sub(x,'var(--ally)',b,flags=re.I)
    return m.group(1)+'{'+b+'}'
css=re.sub(r'([^{}]+)\{([^{}]*)\}',cbfix,css)
css=re.sub(r'font-size:(0?\.\d+)rem',lambda m:'font-size:%srem'%(m.group(1) if float(m.group(1))>=.76 else '.76'),css)
css=re.sub(r'(font:[^;}]*?)(?<![\d.])(0?\.\d+)rem',lambda m:m.group(1)+('%srem'%(m.group(2) if float(m.group(2))>=.76 else '.76')),css)
css=re.sub(r'font-size:1[01](\.\d+)?px','font-size:12px',css)
css=css.replace('<style data-rift-css>','<style data-rift-css>\n:root{--rdA:232 64 87;--rdB:255 77 106;--gnA:63 208 138;--gnB:69 226 154;--foe2:#FF8794}:root[data-cb]{--foe2:#FFB36B}:root[data-rift="light"]{--foe2:#B3263C}:root[data-cb][data-rift="light"]{--foe2:#8F4300}',1)
h=h[:k0]+css+h[k1:]
rep('<article class="panel" id="panel" aria-live="polite">','<article class="panel" id="panel" aria-label="Details">')
for a,b in (("Open this again with the gold ? next to the logo.","Open this again from the settings button next to the logo."),
 ("Every way this champion is really built in ranked games right now. The first one is the strongest overall. The percentage is how often players who finished its three main items won. That number runs high for every build, because you usually finish three items in games that go well, so use it to compare builds with each other. Save the one you like and Rift opens it first.","Two main paths and one that is only about damage. The first is the strongest in ranked games, the second plays differently. A percentage is how often players who finished those three items won. It runs high for every build, because you usually finish three items in games that go well, so use it to compare builds with each other. Paths marked Rift's own or Damage only have no win rate. Save the one you like and Rift opens it first."),
 ("Step by step from the start of the game. Items are chosen for the specific champions on the enemy team: each one names who it's for and what it does against them. Your first item and any core items they don't threaten stay.","Step by step from the start of the game. Best for this game scores every sensible item against these exact enemies and picks the six that work best together, whatever is popular. The other paths keep their plan and swap an item or two for this team.")): rep(a,b)
rep('With a ${esc(x.l)} laner','${x.l === "Jungle" ? "With a jungler" : x.l === "Support" ? "With a support" : `With a ${esc(x.l.toLowerCase())} laner`}')
h=h.replace('&family=JetBrains+Mono:wght@600;700','') # numbers use the body font now
h=h.replace('<strong>Scan a screenshot</strong>','<strong>Scan your game</strong>')
h=h.replace('games together${favs.has','games${favs.has').replace('has your main','your main')
# ---- phones
h=h.replace('env(safe-area-inset-bottom,0px)','var(--sab)').replace('env(safe-area-inset-top,0px)','var(--sat)')
i0=h.index('</style>',h.index('<style data-rift-css>')); h=h[:i0]+rd('phone.css')+h[i0:]
h=h.replace('\n/* Hash routes: #Ahri opens','\n'+rd('phone.js')+'\n/* Hash routes: #Ahri opens',1)
# ---- a new champion, enemy or duo partner opens its panel at the top on every screen size, not only phones
rep('  if (matchMedia("(max-width:899.98px)").matches) document.getElementById("panelWrap").scrollTop = 0;\n  FX.nav(was);','  if (matchMedia("(max-width:899.98px)").matches || current !== was.current || enemy !== was.enemy || duoId !== was.duoId) if (!FX.soft || FX.pageY) document.getElementById("panelWrap").scrollTop = 0;\n  FX.nav(was);')
# ---- saved data: a stored value of the wrong kind (from a backup file, another page on this address, or damage) is ignored and the default used,
# so no setting can stop Rift opening. The default says the kind: list, object, true/false, text; null means anything goes
rep('  get(k, d){ try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },','  get(k, d){ try { const v = localStorage.getItem(k); if (v == null) return d; const x = JSON.parse(v), kind = y => Array.isArray(y) ? "list" : y === null ? "null" : typeof y; return d === null || kind(x) === kind(d) ? x : d; } catch { return d; } },')
rep('let favs = new Set(store.get("rcs.favs", []));','let favs = new Set([].concat(store.get("rcs.favs", [])).filter(x => typeof x === "string"));')
# ---- win rates name the patch they come from, in the official numbering, instead of saying "this patch"
rep('patch ${esc(w0[1])} → ${esc(c.wr[5])}, Emerald+','patch ${esc(pfix(w0[1]))} → ${esc(pfix(c.wr[5]))}, Emerald+')
rep('Win rate this patch: <strong class="${wrCls(c.wr[0])}">','Win rate, patch ${esc(pfix(c.wr[5]))}: <strong class="${wrCls(c.wr[0])}">')
# ---- the row of enemy spell buttons is gone: nobody has to tap timers in a fight
i=h.index('function spellRow(c, short){'); j=h.index('\n}\n',i)+3; h=h[:i]+h[j:]
# ---- timers: a screen reader hears whose spell it is and the time left as it changes (the fixed label hid both)
rep('''  return `<button class="tbtn ${timerState(key)}" type="button" data-timer="${esc(key)}" data-secs="${secs}" data-label="${esc(label)}" aria-label="${esc(label)} timer, ${fmt(secs)}"><span class="tl">${icon}${esc(label)}</span>''','''  const who = (byId[String(key).split(":")[0]] || {}).n; return `<button class="tbtn ${timerState(key)}" type="button" data-timer="${esc(key)}" data-secs="${secs}" data-label="${esc(label)}"><span class="tl">${who ? `<span class="sr">${esc(who)} </span>` : ""}${icon}${esc(label)}<span class="sr"> timer</span></span>''')
# ---- small things the testers found: Random says when nothing matches and plays the entrance like any pick; a name already in the game isn't silently removed by search
rep('document.getElementById("random").addEventListener("click", () => { const l = filtered(); if (!l.length) return; const c = l[Math.floor(Math.random() * l.length)]; go(mode === "counter" ? "vs-" + c.id : mode === "duo" ? "duo-" + c.id : c.id); });','document.getElementById("random").addEventListener("click", () => { const l = filtered(); if (!l.length) { toast("No champions match these filters"); return; } const c = l[Math.floor(Math.random() * l.length)]; if (mode === "champ") FX.open(c.id); else go(mode === "counter" ? "vs-" + c.id : "duo-" + c.id); });')
rep('  if (mode === "game") { pickGame(f.id); qEl.value = ""; query = ""; renderGrid(); return; }','  if (mode === "game") { if (game.me === f.id || game.foes.includes(f.id) || (game.team || []).includes(f.id)) toast(`${f.n} is already in this game`); else pickGame(f.id); qEl.value = ""; query = ""; renderGrid(); return; }')
rep('aria-label="Back to the champion list"','aria-label="Back"')
# ---- data the testers broke: champion lookups have no built-in object names; damaged timers are dropped; a full device says so once
rep('byId = Object.fromEntries(CHAMPS.map(c => [c.id, c]))','byId = Object.assign(Object.create(null), Object.fromEntries(CHAMPS.map(c => [c.id, c])))')
rep('byName = Object.fromEntries(CHAMPS.map(c => [c.n, c]))','byName = Object.assign(Object.create(null), Object.fromEntries(CHAMPS.map(c => [c.n, c])))')
rep('let timers = store.get("rcs.timers", {}); if (!timers || typeof timers !== "object") timers = {};','let timers = store.get("rcs.timers", {}); timers = Object.fromEntries(Object.entries(timers).filter(([k, v]) => k.startsWith("obj:") && v && typeof v === "object" && Number.isFinite(v.end))); /* dragons, Baron and buffs only: a spell timer from an older Rift is dropped */')
rep("When an enemy uses Flash, tap it: without Flash they can't escape, so it's a great moment to fight them.","When an enemy uses Flash, they can't use it again for about five minutes. Until then it's much harder for them to escape, so it's a great moment to fight.")
rep('  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }','  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); if (store.hook) store.hook(k); return true; } catch { if (!store.full) { store.full = true; setTimeout(() => { if (typeof toast === "function") toast("This device is out of space, so changes can\\\'t be kept"); if (typeof mode !== "undefined" && mode === "games") renderGames(); }, 0); } return false; } }')
# ---- recently viewed: a compact row under your mains
rep('''      <div id="favs"></div>
    </section>''','''      <div id="favs"></div>
    </section>
    <section class="recent" id="recentsec" hidden aria-labelledby="recent-h">
      <div class="rv-head"><p class="label" id="recent-h">Recently viewed</p><button type="button" class="rv-x" data-rvclear>Clear</button></div>
      <div class="rv-row" id="recent"></div>
    </section>''')
rep('function renderAll(){ renderFavs(); renderGrid(); renderPanel(); }','function renderAll(){ renderFavs(); renderRecent(); renderGrid(); renderPanel(); }')
rep('else if (byId[h]) { mode = "champ"; current = h; markSeen(byId[h]); }','else if (isChamp(h)) { mode = "champ"; current = h; markSeen(byId[h]); noteRecent(h); }')
# the address names a champion only if it is one (not "constructor", "toString" and other names every object has)
rep('if (h.startsWith("vs-") && byId[h.slice(3)])','if (h.startsWith("vs-") && isChamp(h.slice(3)))')
rep('else if (h.startsWith("duo-") && byId[h.slice(4)])','else if (h.startsWith("duo-") && isChamp(h.slice(4)))')
# ---- accessibility: one main landmark around the page, a named skill table that keyboards can scroll
rep('<div class="wrap">','<main class="wrap">')
rep('''  <p class="foot" id="foot"></p>
</div>''','''  <p class="foot" id="foot"></p>
</main>''')
# ---- light mode
# light mode was removed: Rift is dark only
exec(open(ROOT+'/build/layout.py').read())
exec(open(ROOT+'/build/tabs.py').read())
exec(open(ROOT+'/build/ingame.py').read())
exec(open(ROOT+'/build/smart.py').read())
exec(open(ROOT+'/build/before.py').read())
exec(open(ROOT+'/build/find.py').read())
exec(open(ROOT+'/build/flow.py').read())
exec(open(ROOT+'/build/hall.py').read())
open(R+'index.html','w').write(h)
k=h.index("<script>\n/* this page's own"); js=h[k+8:h.rindex('</script>')]
print('ok',len(h))
