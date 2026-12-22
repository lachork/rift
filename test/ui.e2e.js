/* Layout, accessibility and keyboard: every screen at phone and desktop sizes. node test/ui.e2e.js (build first: python3 build/build_web.py) */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..", "web"), AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8"); let fails = 0; const ok = (n, v, why = "") => { console.log(v ? "ok  " : "FAIL", n, v ? "" : why); if (!v) fails++; };
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
/* every main screen, reached the way the app itself gets there */
const SCREENS = [["list", null], ["champion: build", "go('Ahri')"], ["champion: runes", "document.querySelector('[data-stab=runes]').click()"], ["champion: play", "document.querySelector('[data-stab=play]').click()"], ["champion: matchups", "document.querySelector('[data-stab=lane]').click()"], ["champion: learn", "document.querySelector('[data-stab=learn]').click()"],
  ["counter", "go('vs-Yasuo')"], ["duos", "go('duo-Jinx')"], ["in game", "go('game'); game.me = 'Ahri'; game.foes = ['Zed', 'LeeSin', 'Darius', 'Jinx', 'Thresh']; saveGame(); gameSheet = true; gameTab = 'build'; renderAll()"], ["in game, an item open", "document.querySelector('[data-gitem=\"2\"]').click()"], ["in game, Swift Play", "gItem = null; queue = 'swift'; renderAll()"], ["in game, next buy", "toggleBought(gameView().core[0]); document.getElementById('toast').hidden = true"], ["champion: build, replay open", "toggleBought(gameView().core[0]); queue = 'ranked'; document.getElementById('toast').hidden = true; sheetTab = 'build'; go('Ahri'); setTimeout(() => document.querySelector('[data-skcv]').click(), 60)"], ["settings", "go(''); infoOpen = true; renderInfo()"], ["scan", "infoOpen = false; renderInfo(); document.querySelector('[data-scan]').click()"]];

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
    await p.keyboard.press("Tab"); let f = await focus(); ok("the first Tab offers a skip to the champions", /Skip to the champions/.test(f.text), JSON.stringify(f));
    await p.keyboard.press("Enter"); await p.waitForTimeout(200); f = await focus(); ok("the skip lands on a champion", !!f.pick, JSON.stringify(f));
    await p.focus('#grid [data-pick="Ahri"]'); await p.keyboard.press("Enter"); await p.waitForTimeout(2400); f = await focus(); ok("opening a champion with Enter moves focus onto its page", f.tag === "H2" && f.text === "Ahri", JSON.stringify(f));
    await p.keyboard.press("Escape"); await p.waitForTimeout(800); f = await focus(); ok("Escape closes it and puts focus back on its card", f.pick === "Ahri", JSON.stringify(f));
    await p.focus('#grid [data-pick="Zed"]'); await p.keyboard.press("Enter"); await p.waitForTimeout(2400); await p.focus("#back"); await p.keyboard.press("Enter"); await p.waitForTimeout(800); f = await focus(); ok("the Back button puts focus back on the card", f.pick === "Zed", JSON.stringify(f));
    await p.click('#grid [data-pick="Lux"]'); await p.waitForTimeout(2400); f = await focus(); ok("a mouse click doesn't move focus around", f.tag !== "H2", JSON.stringify(f));
    await p.evaluate(() => closePanel()); await p.waitForTimeout(600); await p.focus('#recent [data-pick="Zed"]'); await p.keyboard.press("Enter"); await p.waitForTimeout(2400); await p.keyboard.press("Escape"); await p.waitForTimeout(800);
    ok("closing one opened from Recently viewed puts focus back on that chip", await p.evaluate(() => { const e = document.activeElement; return e.dataset.pick === "Zed" && !!e.closest("#recent"); })); await p.close(); }

  const bad = errs; console.log("errors", bad); if (bad.length) fails++;
  await b.close(); s.close(); console.log("fails", fails); process.exit(fails ? 1 : 0);
})().catch(e => { console.log("STOP", String(e).slice(0, 900)); process.exit(1); });
