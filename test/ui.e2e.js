/* Layout, accessibility and keyboard: every screen at phone and desktop sizes. node test/ui.e2e.js (build first: python3 build/build_web.py) */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..", "web"), AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8"); let fails = 0; const ok = (n, v, why = "") => { console.log(v ? "ok  " : "FAIL", n, v ? "" : why); if (!v) fails++; };
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
/* every main screen, reached the way the app itself gets there */
const SCREENS = [["list", null], ["champion: build", "go('Ahri')"], ["champion: runes", "document.querySelector('[data-stab=runes]').click()"], ["champion: play", "document.querySelector('[data-stab=play]').click()"], ["champion: matchups", "document.querySelector('[data-stab=lane]').click()"], ["champion: learn", "document.querySelector('[data-stab=learn]').click()"],
  ["counter", "go('vs-Yasuo')"], ["duos", "go('duo-Jinx')"], ["in game", "go('game'); game.me = 'Ahri'; game.foes = ['Zed', 'LeeSin', 'Darius', 'Jinx', 'Thresh']; saveGame(); gameSheet = true; gameTab = 'build'; renderAll()"], ["in game, an item open", "document.querySelector('[data-gitem=\"2\"]').click()"], ["in game, Swiftplay", "gItem = null; queue = 'swift'; renderAll()"], ["in game, next buy", "toggleBought(gameView().core[0]); document.getElementById('toast').hidden = true"], ["champion: build, replay open", "toggleBought(gameView().core[0]); queue = 'ranked'; document.getElementById('toast').hidden = true; sheetTab = 'build'; go('Ahri'); setTimeout(() => document.querySelector('[data-skcv]').click(), 60)"], ["duos, pick a champion", "go('duo')"], ["search on a champion's page", "go('Ahri'); FIND.open(); qBox.value = 'jin'; qBox.dispatchEvent(new Event('input'))"], ["in game, typing the enemies", "FIND.shut(); go('game'); game.foes = ['Zed']; gameSheet = false; renderAll(); { const g = document.getElementById('gq'); g.value = 'lee, c'; g.dispatchEvent(new Event('input')); }"], ["settings", "go(''); infoOpen = true; renderInfo()"], ["scan", "infoOpen = false; renderInfo(); document.querySelector('[data-scan]').click()"]];

(async () => {
  const s = http.createServer((q, a) => { let u = decodeURIComponent(q.url.split("?")[0]).replace(/^\/rift/, ""); if (u === "/" || u === "") u = "/index.html"; const f = path.join(dir, u); if (!f.startsWith(dir) || !fs.existsSync(f)) { a.statusCode = 404; return a.end(); } a.setHeader("content-type", T[path.extname(f)] || "text/plain"); a.end(fs.readFileSync(f)); });
  await new Promise(r => s.listen(0, r)); const U = `http://localhost:${s.address().port}/rift/`, b = await chromium.launch(), errs = [];
  async function page(vp, init = {}, extra = {}){ const p = await b.newPage({ viewport: { width: vp[0], height: vp[1] }, isMobile: vp[0] < 900, hasTouch: vp[0] < 900, serviceWorkers: "block", ...extra });
    p.on("pageerror", e => errs.push(String(e))); p.on("console", m => m.type() === "error" && errs.push(m.text()));
    await p.addInitScript(o => { for (const [k, v] of Object.entries(o)) localStorage.setItem(k, JSON.stringify(v)); }, { "rcs.fx": "off", ...init });
    await p.goto(U); await p.waitForFunction(() => typeof FX !== "undefined" && CHAMPS.length && !document.getElementById("intro")); return p; }

  /* ----- accessibility rules on every screen ----- */
  for (const [vp, theme] of [[[1366, 768], "dark"], [[390, 844], "dark"]]) {
    const p = await page(vp, { "rcs.favs": ["Ahri"], ...(theme === "light" ? { "rcs.theme": "light" } : {}) }, { bypassCSP: true }); await p.addScriptTag({ content: AXE }); const found = [];
    for (const [k, js] of SCREENS) { if (js) await p.evaluate(js); await p.waitForTimeout(350);
      for (const v of await p.evaluate(async () => (await axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "best-practice"], resultTypes: ["violations"] })).violations.map(v => `${v.id} (${v.nodes.length}): ${v.nodes[0].target.join(" ")}`))) found.push(`${k}: ${v}`); }
    ok(`accessibility rules pass on all ${SCREENS.length} screens, ${theme}, ${vp.join("x")}`, !found.length, "\n   " + found.join("\n   ")); await p.close(); }

  /* ----- nothing wider than the screen ----- */
  for (const vp of [[390, 844], [430, 932], [768, 1024], [1366, 768], [1440, 900], [1920, 1080]]) {
    const p = await page(vp, { "rcs.favs": ["Ahri", "Jinx"] }), wide = [];
    for (const [k, js] of SCREENS) { if (js) await p.evaluate(js); await p.waitForTimeout(250); if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) wide.push(k); }
    ok(`no sideways scrolling at ${vp.join("x")}`, !wide.length, wide.join(", ")); await p.close(); }

  /* ----- formatting that once went wrong: crooked cards, a shine in the wrong corner, a title with nothing under it, names over each other ----- */
  { const p = await page([390, 844], { "rcs.welcomed": true, "rcs.favs": ["Jinx"] }); const F = await p.evaluate(async () => { const box = e => e.getBoundingClientRect(), out = {};
      resetGame(); game.me = "AurelionSol"; game.foes = ["Garen", "LeeSin", "TwistedFate", "Jinx", "Renata"]; game.team = []; autoSlots(); saveGame(); gameTab = "build"; mode = "game"; gameSheet = true; renderAll(); await new Promise(r => setTimeout(r, 300));
      out.tops = new Set([...document.querySelectorAll(".gpicks button")].map(e => Math.round(box(e).top))).size; const m = box(document.querySelector(".vs-mid small")), t = [...document.querySelectorAll(".vs-side h2")].map(box); out.names = t.every(x => x.top >= m.bottom - 1 || x.right <= m.left || x.left >= m.right);
      gameSheet = false; renderAll(); await new Promise(r => setTimeout(r, 200)); out.shine = getComputedStyle(document.getElementById("gshow")).position === "relative"; out.show = box(document.getElementById("gshow")).left >= 0 && box(document.getElementById("gshow")).right <= innerWidth && document.getElementById("gshow").offsetHeight >= 44; out.title = document.getElementById("list-h").offsetParent === null; return out; });
    ok("the three picks line up, long names keep clear of the win rate", F.tops === 1 && F.names, JSON.stringify(F)); ok("phone, In game: Show my build stays in place with its shine inside, no title without a list", F.shine && F.show && F.title, JSON.stringify(F));
    await p.close(); }

  /* ----- the Back button never covers the champion's portrait ----- */
  { const bad = []; for (const vp of [[900, 700], [1100, 800], [1366, 768], [1440, 900], [1920, 1080]]) { const p = await page(vp); await p.evaluate(() => go("Ahri")); await p.waitForTimeout(300);
      const r = await p.evaluate(() => { const a = document.getElementById("back").getBoundingClientRect(), c = [...document.querySelectorAll("#panel .hero .pic")].find(e => e.getBoundingClientRect().width > 20).getBoundingClientRect(); return { back: a.right, pic: c.left, clash: a.width > 0 && c.left < a.right + 8 && c.top < a.bottom }; });
      if (r.clash) bad.push(`${vp.join("x")} back ends at ${Math.round(r.back)}, portrait starts at ${Math.round(r.pic)}`); await p.close(); }
    ok("the Back button never covers the portrait", !bad.length, bad.join("; ")); }

  /* ----- a new enemy or duo partner opens at the top of the side panel, even if the last one was scrolled down ----- */
  { const p = await page([1366, 768], { "rcs.welcomed": true }), top = () => p.evaluate(() => { const r = document.querySelector("#panel .hero").getBoundingClientRect(); return document.getElementById("panelWrap").scrollTop === 0 && r.bottom > 0; });
    await p.evaluate(() => go("vs-Yasuo")); await p.waitForTimeout(300); await p.evaluate(() => { document.getElementById("panelWrap").scrollTop = 500; }); await p.click('#grid [data-pick="Zed"]'); await p.waitForTimeout(400); ok("a new enemy opens at the top of the panel", await top());
    await p.evaluate(() => go("duo-Jinx")); await p.waitForTimeout(300); await p.evaluate(() => { document.getElementById("panelWrap").scrollTop = 500; }); await p.click('#grid [data-pick="Thresh"]'); await p.waitForTimeout(400); ok("a new duo partner opens at the top of the panel", await top()); await p.close(); }

  /* ----- recently viewed ----- */
  { const p = await page([1366, 768], { "rcs.welcomed": true, "rcs.favs": ["Ahri"] }); const row = () => p.evaluate(() => document.getElementById("recentsec").hidden ? null : [...document.querySelectorAll("#recent [data-pick]")].map(e => e.dataset.pick));
    ok("nothing recent on a fresh start", await row() === null);
    for (const id of ["Zed", "Ahri", "Lux", "Garen", "Jinx", "Thresh", "Yasuo", "Darius"]) { await p.evaluate(i => go(i), id); await p.waitForTimeout(120); await p.evaluate(() => closePanel()); await p.waitForTimeout(200); } /* list, champion, Back, as people do */
    const r = await row(); ok("recently viewed lists the last six, newest first, without your mains", JSON.stringify(r) === JSON.stringify(["Darius", "Yasuo", "Thresh", "Jinx", "Garen", "Lux"]), JSON.stringify(r));
    await p.click('#recent [data-pick="Lux"]'); await p.waitForTimeout(300); ok("tapping one opens it", await p.evaluate(() => current) === "Lux"); await p.evaluate(() => closePanel()); await p.waitForTimeout(300);
    await p.evaluate(() => go("counter")); await p.waitForTimeout(200); ok("it stays off the counter finder", await row() === null); await p.evaluate(() => go("")); await p.waitForTimeout(200);
    ok("it's in your backup file", await p.evaluate(() => "rcs.recent" in backupData().data));
    await p.click("[data-rvclear]"); await p.waitForTimeout(200); ok("Clear empties it", await row() === null && await p.evaluate(() => localStorage.getItem("rcs.recent")) === "[]"); await p.close(); }

  /* ----- finding a champion: one search at the top of every tab and of a champion's page, never covered or scrolled away ----- */
  for (const vp of [[390, 844], [1366, 768], [900, 600]]) { const phone = vp[0] < 900, p = await page(vp, { "rcs.welcomed": true }), bad = [];
    const top = sel => p.evaluate(s => { const e = document.querySelector(s); if (!e) return "missing"; const r = e.getBoundingClientRect(); if (!r.width) return "hidden"; if (r.top < 0 || r.bottom > 80 || r.left < 0 || r.right > innerWidth) return `at ${Math.round(r.left)},${Math.round(r.top)}`; const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return h && (e.contains(h) || h.closest(".search")) ? "" : "covered by " + (h && (h.id || h.className)); }, sel);
    const act = () => p.evaluate(() => document.activeElement.id);
    for (const t of ["champ", "counter", "duo", "game", "games"]) { await p.click(`[data-mode="${t}"]:visible`); await p.waitForTimeout(250); let w = await top("#q"); if (w) bad.push(`${t}: ${w}`);
      await p.evaluate(() => scrollTo(0, 900)); await p.waitForTimeout(250); w = await top("#q"); if (w) bad.push(`${t}, scrolled: ${w}`);
      for (const k of ["/", "Control+k"]) { await p.evaluate(() => { document.activeElement.blur(); FIND.shut(); }); await p.keyboard.press(k); await p.waitForTimeout(80); if (await act() !== "q") bad.push(`${t}: ${k} doesn't reach the search`); }
      await p.keyboard.press("Escape"); await p.evaluate(() => { document.activeElement.blur(); FIND.shut(); scrollTo(0, 0); }); await p.waitForTimeout(120); }
    await p.evaluate(() => go("Ahri")); await p.waitForTimeout(400); const w = await top(phone ? "#panel [data-find]" : "#q"); if (w) bad.push("champion page: " + w);
    await p.keyboard.press("Control+k"); await p.waitForTimeout(150); if (await act() !== "q" || await top("#q")) bad.push("champion page: Ctrl+K");
    await p.keyboard.type("caitlin"); await p.waitForTimeout(150); await p.keyboard.press("Enter"); await p.waitForTimeout(500); if (await p.evaluate(() => current) !== "Caitlyn") bad.push("champion page: Enter didn't open Caitlyn");
    if (await p.evaluate(() => qBox.value !== "" || !document.getElementById("qres").hidden)) bad.push("the search stays open or filled after picking");
    ok(`search sits at the top of every tab and a champion's page, ${vp.join("x")}`, !bad.length, bad.join("; ")); await p.close(); }
  { const p = await page([1366, 768], { "rcs.welcomed": true }), first = t => p.evaluate(x => { const l = seek(x); return l.length ? l[0].n : null; }, t), want = { "miss fortune": "Miss Fortune", "miss fortun": "Miss Fortune", misfortune: "Miss Fortune", mf: "Miss Fortune", kaisa: "Kai'Sa", "kai sa": "Kai'Sa", j4: "Jarvan IV", jarven: "Jarvan IV", yasou: "Yasuo", caitlin: "Caitlyn", vi: "Vi", "monkey king": "Wukong", zzzz: null }, wrong = [];
    for (const [t, n] of Object.entries(want)) { const g = await first(t); if (g !== n) wrong.push(`${t} → ${g}`); } ok("search understands nicknames, missing marks and small slips, best match first", !wrong.length, wrong.join("; "));
    ok("typing a lane lists that lane", await p.evaluate(() => seek("bot").length > 15 && seek("adc").every(c => c.r === "Bot")));
    await p.fill("#q", "vi"); await p.press("#q", "Enter"); await p.waitForTimeout(400); ok("Enter opens the best match (Vi, not Anivia)", await p.evaluate(() => current) === "Vi"); await p.evaluate(() => closePanel()); await p.waitForTimeout(300);
    ok("back on the list, every champion is there again", await p.evaluate(() => qBox.value === "" && document.querySelectorAll("#grid .card").length === 173));
    await p.click('[data-mode="counter"]:visible'); await p.waitForTimeout(200); await p.fill("#q", "cait"); await p.waitForTimeout(150); await p.click('[data-mode="champ"]:visible'); await p.waitForTimeout(250); ok("a name typed on one tab doesn't hide the champions on the next", await p.evaluate(() => qBox.value === "" && document.querySelectorAll("#grid .card").length === 173));
    await p.evaluate(() => { easyOnly = true; renderRoles(); renderGrid(); }); await p.fill("#q", "zed"); await p.waitForTimeout(150); ok("a search looks past the Easy to learn filter", await p.evaluate(() => (document.querySelector("#grid [data-pick]") || {}).dataset?.pick) === "Zed");
    await p.press("#q", "Escape"); ok("Escape empties the box", await p.evaluate(() => qBox.value === "" && query === "")); await p.evaluate(() => { easyOnly = false; renderGrid(); go("Ahri"); }); await p.waitForTimeout(300);
    await p.keyboard.press("/"); await p.waitForTimeout(100); await p.keyboard.type("lux"); await p.waitForTimeout(100); await p.keyboard.press("Escape"); await p.keyboard.press("Escape"); await p.waitForTimeout(150); ok("Escape in the search leaves the champion's page open", await p.evaluate(() => current === "Ahri" && document.getElementById("qres").hidden)); await p.close(); }

  /* ----- first visit ----- */
  { const p = await page([390, 844]); const r = await p.evaluate(() => { const see = e => { const b = e.getBoundingClientRect(); return b.width > 0 && b.top >= 0 && b.bottom <= innerHeight - 58; }; return { card: !document.getElementById("welcome").hidden, h: document.getElementById("welcome").offsetHeight, search: see(qBox), lane: see(document.querySelector('[data-role="Bot"]')), champs: [...document.querySelectorAll("#grid .card")].filter(see).length }; });
    ok("phone, first visit: a short welcome, the search, the lanes and champions all on the first screen", r.card && r.h < 260 && r.search && r.lane && r.champs >= 8 /* the cards are paintings now, four across instead of five icons: two whole rows */, JSON.stringify(r));
    await p.tap('[data-mode="counter"]:visible'); await p.waitForTimeout(250); ok("the welcome stays on the champion list", await p.evaluate(() => document.getElementById("welcome").hidden)); await p.tap('[data-mode="champ"]:visible'); await p.waitForTimeout(250);
    await p.tap('[data-welcome="find"]'); await p.waitForTimeout(200); ok("Find my champion goes to the search", await p.evaluate(() => document.activeElement.id) === "q"); await p.close();
    const q = await page([390, 844]); await q.tap('#grid [data-pick="Ashe"]'); await q.waitForTimeout(400); await q.evaluate(() => closePanel()); await q.waitForTimeout(300); ok("opening a champion puts the welcome away", await q.evaluate(() => document.getElementById("welcome").hidden && store.get("rcs.welcomed", false) === true));
    await q.evaluate(() => { infoOpen = true; renderInfo(); }); await q.tap('#info [data-welcome="open"]'); await q.waitForTimeout(300); ok("Settings still opens it, with how it works unfolded", await q.evaluate(() => !document.getElementById("welcome").hidden && document.getElementById("welmore").open)); await q.close(); }

  /* ----- the lanes fit on a phone, down to Bot, with and without mains ----- */
  { const out = []; for (const favs of [[], ["Jinx", "Ashe"]]) { const p = await page([390, 844], { "rcs.welcomed": true, "rcs.favs": favs }); const r = await p.evaluate(() => Math.round(document.querySelector('[data-role="Bot"]').getBoundingClientRect().right)); if (r > 374) out.push(`${favs.length} mains: Bot ends at ${r}`); await p.close(); } ok("phone: every lane down to Bot shows without swiping", !out.length, out.join("; ")); }

  /* ----- Duos on a phone starts with your champion ----- */
  { const p = await page([390, 844], { "rcs.welcomed": true }); await p.tap('[data-mode="duo"]:visible'); await p.waitForTimeout(300); const seeGrid = () => p.evaluate(() => { const r = document.querySelector("#grid .card").getBoundingClientRect(), e = document.elementFromPoint(r.left + 20, r.top + 20); return r.top < innerHeight && !!e && !!e.closest("#grid"); });
    ok("phone, Duos: you can pick a champion straight away", await seeGrid()); await p.tap("[data-duobest]"); await p.waitForTimeout(300); ok("the best duos overall are one tap away", await p.evaluate(() => !!document.querySelector("#panel [data-board]") && document.getElementById("panelWrap").dataset.open === "true"));
    await p.goBack(); await p.waitForTimeout(300); ok("and the phone's Back returns to picking", await seeGrid()); await p.close(); }

  /* ----- In game: typing the enemies, the reason card, and Back beside the tabs ----- */
  for (const vp of [[390, 844], [1366, 768]]) { const phone = vp[0] < 900, p = await page(vp, { "rcs.welcomed": true }); await p.evaluate(() => { resetGame(); go("game"); }); await p.waitForTimeout(250);
    await p.fill("#gq", "zed, garn, cait"); await p.waitForTimeout(100); const sug = await p.evaluate(() => [...document.querySelectorAll("#gsug [data-gadd]")].map(e => e.dataset.gadd).join()); await p.press("#gq", "Enter"); await p.waitForTimeout(200); const f3 = await p.evaluate(() => game.foes.join());
    await p.fill("#gq", "le"); await p.waitForTimeout(100); await p.click('#gsug [data-gadd="Leona"]'); await p.waitForTimeout(150); await p.fill("#gq", "j4"); await p.press("#gq", "Enter"); await p.waitForTimeout(250);
    ok(`typing the enemy team works with slips, taps and commas, ${vp.join("x")}`, sug === "Caitlyn" && f3 === "Zed,Garen,Caitlyn" && await p.evaluate(() => game.foes.length === 5 && game.foes.includes("Leona") && game.foes.includes("JarvanIV") && document.getElementById("gqbox").hidden), sug + " / " + f3);
    await p.evaluate(() => { game.me = "Jinx"; saveGame(); gameSheet = true; gameTab = "build"; renderAll(); }); await p.waitForTimeout(400); await p.click('[data-gitem="0"]'); await p.waitForTimeout(250);
    const c = await p.evaluate(() => { const card = document.querySelector(".buy .iwhy:not(:has(> .ico))"), r = card.getBoundingClientRect(), t = card.querySelector("p").getBoundingClientRect(); return { share: t.width / r.width, out: Math.max(...[...card.querySelectorAll("*")].map(e => e.getBoundingClientRect().right)) - r.right }; });
    ok(`the reason for an item reads across its card, ${vp.join("x")}`, c.share > .8 && c.out <= 1, JSON.stringify(c));
    if (phone) { await p.evaluate(() => { document.getElementById("panelWrap").scrollTop = 520; }); await p.waitForTimeout(250); await p.evaluate(() => document.querySelector('[aria-label*="Garen. Say what"]').click()); await p.waitForTimeout(400);
      const b = await p.evaluate(() => { const a = document.getElementById("back").getBoundingClientRect(), t = document.querySelector("#panel .gtabs button").getBoundingClientRect(); return [Math.round(a.right), Math.round(t.left), Math.round(t.top)]; }); ok("phone, In game: Back doesn't cover the Build tab after a redraw", b[2] > 60 || b[1] >= b[0] - 1, b.join()); }
    await p.close(); }

  /* ----- an address that isn't a champion but is a name every object has can't break the list ----- */
  { const p = await page([1366, 768], { "rcs.welcomed": true }); for (const h of ["constructor", "__proto__", "toString"]) { await p.evaluate(x => { location.hash = x; }, h); await p.waitForTimeout(200); }
    await p.goto(U); await p.waitForFunction(() => typeof FX !== "undefined" && CHAMPS.length && !document.getElementById("intro")); await p.waitForTimeout(300);
    ok("odd addresses never stop the champion list drawing", await p.evaluate(() => document.querySelectorAll("#grid .card").length) === 173); await p.close(); }
  { const p = await page([1366, 768], { "rcs.welcomed": true, "rcs.recent": ["constructor", 7, null, "Ahri"] }); await p.waitForTimeout(300);
    ok("a damaged recently viewed list is ignored, not fatal", await p.evaluate(() => document.querySelectorAll("#grid .card").length === 173 && [...document.querySelectorAll("#recent [data-pick]")].map(e => e.dataset.pick).join() === "Ahri")); await p.close(); }

  /* ----- skipping the intro plays its own quick exit, not the skip link's style ----- */
  { const p = await b.newPage({ viewport: { width: 1366, height: 768 }, serviceWorkers: "block" }); p.on("pageerror", e => errs.push(String(e))); await p.addInitScript(() => localStorage.setItem("rcs.fx", '"full"')); await p.goto(U); await p.waitForTimeout(400);
    await p.keyboard.press("Space"); await p.waitForTimeout(60); const st = await p.evaluate(() => { const e = document.getElementById("intro"); if (!e) return null; const cs = getComputedStyle(e); return { bg: cs.backgroundColor, tf: cs.transform, pos: cs.position }; });
    ok("skipping the intro keeps it in place with no gold flash", !st || (st.tf === "none" && !/200, 170, 110|233, 210, 155|201, 170/.test(st.bg) && st.pos !== "absolute"), JSON.stringify(st)); await p.close(); }

  /* ----- your saved build says when this patch changed one of its items (found from the data, so this keeps working as patches change) ----- */
  { const p = await page([1366, 768], { "rcs.welcomed": true }); await p.waitForFunction(() => CHG);
    const t = await p.evaluate(() => { const pt = CHG.patches.find(x => pnum(x.p) === curP()), changed = new Set(Object.keys((pt && pt.items) || {})); for (const c of CHAMPS) for (const b of buildsOf(c)) { const v = viewOf(c, b), its = [...(v.st || []), v.b, ...(v.core || []), ...(v.lt || [])]; const hit = its.find(n => changed.has(n)); if (hit) { const other = buildsOf(c).find(o => { const w = viewOf(c, o); return ![...(w.st || []), w.b, ...(w.core || []), ...(w.lt || [])].some(n => changed.has(n)); }); return { c: c.id, b: b.id, item: hit, other: other && other.id }; } } return null; });
    if (!t) ok("this patch changed no item in any build, so there is nothing to flag (skipped)", true);
    else { await p.evaluate(x => go(x.c), t); await p.waitForTimeout(300);
      await p.evaluate(x => { const btn = document.querySelector(`[data-bt="${x.c}:${x.b}"]`); if (btn) btn.click(); }, t); await p.waitForTimeout(200); if (!await p.$(`[data-pinb="${t.c}:${t.b}"][aria-pressed="true"]`)) { await p.click(`[data-pinb="${t.c}:${t.b}"]`); await p.waitForTimeout(300); }
      const note = await p.evaluate(() => (document.querySelector(".bnews") || {}).textContent || ""); ok(`saved build flags the changed item (${t.c}, ${t.item})`, note.includes(t.item), note);
      if (t.other) { await p.evaluate(x => { const btn = document.querySelector(`[data-bt="${x.c}:${x.other}"]`); if (btn) btn.click(); }, t); await p.waitForTimeout(200); ok("a path you didn't save shows no note", !await p.$(".bnews")); } }
    await p.close(); }

  /* ----- keyboard ----- */
  { const p = await page([1366, 768], { "rcs.fx": "full", "rcs.welcomed": true }); const focus = () => p.evaluate(() => { const e = document.activeElement; return { tag: e.tagName, text: e.textContent.trim().slice(0, 40), pick: e.dataset && e.dataset.pick }; });
    const seen = async () => { await p.waitForFunction(() => current && !document.querySelector("#fx .cx"), null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(500); }; /* the first key while a champion makes their entrance only skips it: wait until the page itself is there */
    const home = async () => { await p.waitForFunction(() => !current, null, { timeout: 6000 }).catch(() => {}); await p.waitForTimeout(400); }; /* the flight home takes longer on a busy machine: wait for it, not for the clock */
    await p.keyboard.press("Tab"); let f = await focus(); ok("the first Tab offers a skip to the champions", /Skip to the champions/.test(f.text), JSON.stringify(f));
    await p.keyboard.press("Enter"); await p.waitForTimeout(200); f = await focus(); ok("the skip lands on a champion", !!f.pick, JSON.stringify(f));
    await p.focus('#grid [data-pick="Ahri"]'); await p.keyboard.press("Enter"); await seen(); f = await focus(); ok("opening a champion with Enter moves focus onto its page", f.tag === "H2" && f.text === "Ahri", JSON.stringify(f));
    await p.keyboard.press("Escape"); await home(); f = await focus(); ok("Escape closes it and puts focus back on its card", f.pick === "Ahri", JSON.stringify(f));
    await p.focus('#grid [data-pick="Zed"]'); await p.keyboard.press("Enter"); await seen(); await p.focus("#back"); await p.keyboard.press("Enter"); await home(); f = await focus(); ok("the Back button puts focus back on the card", f.pick === "Zed", JSON.stringify(f));
    await p.click('#grid [data-pick="Lux"]'); await seen(); f = await focus(); ok("a mouse click doesn't move focus around", f.tag !== "H2", JSON.stringify(f));
    await p.evaluate(() => closePanel()); await p.waitForTimeout(600); await p.focus('#recent [data-pick="Zed"]'); await p.keyboard.press("Enter"); await seen(); await p.keyboard.press("Escape"); await home();
    ok("closing one opened from Recently viewed puts focus back on that chip", await p.evaluate(() => { const e = document.activeElement; return e.dataset.pick === "Zed" && !!e.closest("#recent"); })); await p.close(); }

  /* the button that says an update is ready: dark words need its gold background (a leftover style made it see-through) */
  for (const [w, h] of [[1366, 768], [390, 844]]) { const p = await b.newPage({ viewport: { width: w, height: h }, serviceWorkers: "block" }); await p.addInitScript(() => { localStorage.setItem("rcs.welcomed", "true"); localStorage.setItem("rcs.fx", '"off"'); }); await p.goto(U); await p.waitForFunction(() => typeof FX !== "undefined" && CHAMPS.length && window.RIFT_SHELL); await p.evaluate(() => RIFT_SHELL.took({ ready: "9.9.9" })); await p.waitForTimeout(400);
    ok(`the update button in the top bar is gold and readable at ${w} px`, await p.evaluate(() => { const e = document.getElementById("patch"), c = getComputedStyle(e), r = e.getBoundingClientRect(); return r.width > 40 && +getComputedStyle(e.querySelector(".g-u")).opacity > .9 && /isGold/.test(getComputedStyle(e.querySelector(".g-u")).fill) && c.color === "rgb(26, 18, 5)" && r.right <= innerWidth; })); await p.close(); }

  const bad = errs; console.log("errors", bad); if (bad.length) fails++;
  await b.close(); s.close(); console.log("fails", fails); process.exit(fails ? 1 : 0);
})().catch(e => { console.log("STOP", String(e).slice(0, 900)); process.exit(1); });
