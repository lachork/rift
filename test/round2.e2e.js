/* What the five-tester review found, kept fixed: damaged saved data, odd addresses, Back, dialogs and the keyboard, memory, layout.
   node test/round2.e2e.js (build first: python3 build/build_web.py) */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..", "web"); let fails = 0; const ok = (n, v, why = "") => { console.log(v ? "ok  " : "FAIL", n, v ? "" : why); if (!v) fails++; };
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const s = http.createServer((q, a) => { let u = decodeURIComponent(q.url.split("?")[0]).replace(/^\/rift/, ""); if (u === "/" || u === "") u = "/index.html"; const f = path.join(dir, u); if (!f.startsWith(dir) || !fs.existsSync(f)) { a.statusCode = 404; return a.end(); } a.setHeader("content-type", T[path.extname(f)] || "text/plain"); a.end(fs.readFileSync(f)); });
  await new Promise(r => s.listen(0, r)); const U = `http://localhost:${s.address().port}/rift/`, b = await chromium.launch(), errs = [];
  const up = p => p.waitForFunction(() => typeof FX !== "undefined" && CHAMPS.length && !document.getElementById("intro"), null, { timeout: 20000 });
  async function page(vp = [1366, 768], raw = {}, hash = ""){ const p = await b.newPage({ viewport: { width: vp[0], height: vp[1] }, isMobile: vp[0] < 900, hasTouch: vp[0] < 900, serviceWorkers: "block" });
    p.on("pageerror", e => errs.push(String(e))); p.on("console", m => m.type() === "error" && errs.push(m.text()));
    await p.addInitScript(o => { localStorage.setItem("rcs.fx", '"off"'); localStorage.setItem("rcs.welcomed", "true"); for (const [k, v] of Object.entries(o)) localStorage.setItem(k, v); }, raw);
    await p.goto(U + hash); await up(p); await wait(300); return p; }
  const cards = p => p.evaluate(() => document.querySelectorAll("#grid .card").length);

  /* ----- damaged saved data never stops Rift opening ----- */
  for (const [k, v] of [["rcs.favs", "{}"], ["rcs.favs", "5"], ["rcs.favs", '["__proto__","constructor","Ahri"]'], ["rcs.log", "[null]"], ["rcs.log", '[{"me":"Ahri","t":"x"}]'], ["rcs.saved", "[null]"], ["rcs.timers", '{"x":null}'], ["rcs.recent", '["toString",null]'], ["rcs.bpin", "[]"], ["rcs.theme", "{}"]]) {
    const n0 = errs.length, p = await page([1366, 768], { [k]: v }); await p.evaluate(() => { const m = document.querySelector('[data-mainsview]'); if (m) m.click(); }); await wait(300);
    ok(`opens with ${k} = ${v}`, await p.evaluate(() => CHAMPS.length === 173) && errs.length === n0, errs.slice(n0).join(" | ")); await p.close(); }
  { const p = await page(); const r = await p.evaluate(() => { localStorage.setItem("rcs.theme", '"dark"'); const real = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === "rcs.favs") throw new DOMException("full", "QuotaExceededError"); return real.call(this, k, v); }; /* the device fills up at the second key */
      const got = loadBackup(JSON.stringify({ rift: 1, data: { "rcs.theme": '"light"', "rcs.favs": '["Zed"]', "rcs.sort": "true" } })); Storage.prototype.setItem = real; return { got, theme: localStorage.getItem("rcs.theme") }; });
    ok("a backup that runs out of space is rolled back and says so", r.got === -1 && r.theme === '"dark"', JSON.stringify(r)); await p.close(); }

  /* ----- addresses ----- */
  for (const h of ["#%", "#100%", "#%E0%A4%A"]) { const p = await page([1366, 768], {}, h); ok(`a broken address (${h}) still shows the list`, await cards(p) === 173); await p.close(); }
  { const p = await page([1366, 768], {}, "#ahri"); ok("a lowercase address opens the champion", await p.evaluate(() => current) === "Ahri"); await p.close(); }

  /* ----- Back goes back where you came from ----- */
  { const p = await page(); await p.evaluate(() => go("vs-Zed")); await wait(400); const o = await p.$eval("#panel button[data-open]:not([data-open^='vs-'])", x => x.dataset.open); await p.click(`#panel button[data-open="${o}"]`); await wait(500);
    await p.click("#back"); await wait(600); ok("Back from a champion opened in Counter returns to Counter", await p.evaluate(() => location.hash) === "#vs-Zed");
    await p.evaluate(() => go("Ahri")); await wait(400); await p.click("#back"); await wait(600); const h = await p.evaluate(() => location.hash); await p.goBack(); await wait(500);
    ok("after Back, the browser's Back doesn't reopen the champion", h === "#vs-Zed" && await p.evaluate(() => current) !== "Ahri", `${h} then ${await p.evaluate(() => location.hash)}`); await p.close(); }
  { const p = await page([1366, 768], {}, "#Ahri"); await p.click("#back"); await wait(600); ok("Back on a champion you arrived at directly closes it in place", await p.evaluate(() => current === null && location.hash === "")); await p.close(); }

  /* ----- dialogs and the keyboard ----- */
  { const p = await page(); await p.focus("#patch"); await p.keyboard.press("Enter"); await wait(400); ok("Settings keeps the page behind it from scrolling", await p.evaluate(() => getComputedStyle(document.body).overflow === "hidden"));
    await p.keyboard.press("Escape"); await wait(300); ok("closing Settings puts focus back on what opened it", await p.evaluate(() => document.activeElement.id) === "patch"); await p.close(); }
  { const p = await page([390, 844]); await p.evaluate(() => go("Ahri")); await wait(500); ok("a full-screen champion hides the page behind it from the keyboard", await p.evaluate(() => document.querySelector("header.bar").inert && document.querySelector(".wrap > .col").inert));
    await p.evaluate(() => closePanel()); await wait(600); ok("and gives it back when it closes", await p.evaluate(() => !document.querySelector("header.bar").inert)); await p.close(); }
  { const p = await page(); await p.evaluate(() => go("counter")); await wait(300); await p.evaluate(() => document.querySelector(".skiplink").click()); await wait(200); ok("the skip link stays in Counter", await p.evaluate(() => mode) === "counter"); await p.close(); }

  /* ----- search: Enter and odd text ----- */
  { const p = await page(); await p.focus("#q"); await p.keyboard.press("Enter"); await wait(300); ok("Enter in an empty search box opens nobody", await p.evaluate(() => current) === null); await p.fill("#q", "(?"); await wait(200); ok("only signs finds nobody, not everybody", await cards(p) === 0); await p.press("#q", "Enter"); await wait(300); ok("and Enter opens nobody", await p.evaluate(() => current) === null);
    await p.evaluate(() => go("vs-Zed")); await wait(300); await p.fill("#q", "zed"); await p.press("#q", "Enter"); await wait(300); ok("picking the enemy that's already open empties the box and shows the whole list again", await p.inputValue("#q") === "" && await cards(p) === 173); await p.close(); }

  /* ----- a logged game stays logged ----- */
  { const p = await page(); await p.evaluate(() => { go("game"); game.me = "Ahri"; game.foes = ["Zed", "LeeSin", "Darius", "Jinx", "Thresh"]; saveGame(); gameSheet = true; renderAll(); }); await wait(400);
    await p.evaluate(() => document.querySelector('[data-log="win"]').click()); await wait(300); await p.reload(); await up(p); await p.evaluate(() => { gameSheet = true; renderAll(); }); await wait(400);
    ok("after a reload the game is still logged, not offered again", await p.evaluate(() => !document.querySelector('[data-log="win"]') && glog.length === 1)); await p.close(); }

  /* ----- memory: opening and closing champions doesn't keep their pages ----- */
  { const p = await page([1366, 768], { "rcs.fx": '"full"' }), cdp = await p.context().newCDPSession(p); const nodes = async () => { await cdp.send("HeapProfiler.collectGarbage"); return (await cdp.send("Memory.getDOMCounters")).nodes; };
    await p.evaluate(() => go("Ahri")); await wait(400); await p.evaluate(() => closePanel()); await wait(400); const n0 = await nodes();
    for (const id of ["Zed", "Lux", "Garen", "Jinx", "Thresh", "Yasuo", "Darius", "LeeSin", "Ezreal", "Ashe", "Annie", "Sona"]) { await p.evaluate(i => go(i), id); await wait(350); await p.evaluate(() => closePanel()); await wait(350); }
    const n1 = await nodes(); ok("12 champions opened and closed leave the page about the same size", n1 < n0 * 1.5, `${n0} nodes before, ${n1} after`); await p.close(); }

  /* ----- layout ----- */
  for (const w of [320, 360, 390]) { const p = await page([w, 700]); ok(`at ${w} px the top bar stays on one row`, await p.evaluate(() => document.querySelector("header.bar").offsetHeight < 80 && document.documentElement.scrollWidth <= innerWidth)); await p.close(); }
  { const p = await page([375, 667]); await p.fill("#q", "zzzzqq"); await wait(300); ok("no results spans the whole row", await p.evaluate(() => document.querySelector("#grid .none").getBoundingClientRect().width > 300)); await p.close(); }
  { const p = await page([390, 844]); await p.evaluate(() => go("Ahri")); await wait(400); await p.evaluate(() => { document.getElementById("panelWrap").scrollTop = 900; }); await wait(300);
    const r = await p.evaluate(() => { const t = document.querySelector("#panel .stabs"), b = document.getElementById("back").getBoundingClientRect(), f = t.querySelector("button").getBoundingClientRect(); return { top: t.getBoundingClientRect().top, clear: f.left >= b.right }; });
    ok("champion tabs stay at the top while you scroll, clear of Back", r.top <= 1 && r.clear, JSON.stringify(r)); await p.close(); }

  console.log("errors", errs); if (errs.length) fails++;
  await b.close(); s.close(); console.log("fails", fails); process.exit(fails ? 1 : 0);
})().catch(e => { console.log("STOP", String(e).slice(0, 900)); process.exit(1); });
