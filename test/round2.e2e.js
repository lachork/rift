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
    await wait(2500); /* a page just closed is let go within a second or two */ const n1 = await nodes(); ok("12 champions opened and closed leave the page about the same size", n1 < n0 * 1.5, `${n0} nodes before, ${n1} after`); await p.close(); }

  /* ----- layout ----- */
  for (const w of [320, 360, 390]) { const p = await page([w, 700]); ok(`at ${w} px the top bar stays on one row`, await p.evaluate(() => document.querySelector("header.bar").offsetHeight < 80 && document.documentElement.scrollWidth <= innerWidth)); await p.close(); }
  { const p = await page([375, 667]); await p.fill("#q", "zzzzqq"); await wait(300); ok("no results spans the whole row", await p.evaluate(() => document.querySelector("#grid .none").getBoundingClientRect().width > 300)); await p.close(); }
  { const p = await page([390, 844]); await p.evaluate(() => go("Ahri")); await wait(400); await p.evaluate(() => { document.getElementById("panelWrap").scrollTop = 900; }); await wait(300);
    const r = await p.evaluate(() => { const t = document.querySelector("#panel .stabs"), b = document.getElementById("back").getBoundingClientRect(), f = t.querySelector("button").getBoundingClientRect(); return { top: t.getBoundingClientRect().top, clear: f.left >= b.right }; });
    ok("champion tabs stay at the top while you scroll, clear of Back", r.top <= 1 && r.clear, JSON.stringify(r)); await p.close(); }

  /* ----- phones (Dec 21 review) ----- */
  const FULL = "go('game'); game.me = 'Ahri'; game.foes = ['Zed', 'LeeSin', 'Darius', 'Jinx', 'Thresh']; saveGame(); gameSheet = true; gameTab = 'lane'; renderAll(); 0", tapAt = async (p, q, dx) => { const r = await p.$eval(q, (e, dx) => { e.scrollIntoView({ block: "center" }); const r = e.querySelector(".pic").getBoundingClientRect(); return [r.right - dx, r.top + dx]; }, dx); await wait(150); await p.touchscreen.tap(...r); await wait(700); };
  for (const vp of [[390, 844], [360, 740]]) { const p = await page(vp, { "rcs.favs": '["Ahri"]' }), at = `${vp[0]} px: `;
    await p.evaluate(() => { sheetTab = "build"; go("Ahri"); }); await wait(400); const gaps = [];
    for (const t of ["runes", "play", "lane", "learn", "stats"]) { await p.evaluate(() => { sheetTab = "build"; renderPanel(); document.getElementById("panelWrap").scrollTop = 900; }); await wait(150); await p.evaluate(t => document.querySelector(`[data-stab="${t}"]`).click(), t); await wait(150); gaps.push(await p.evaluate(() => Math.round([...document.querySelectorAll("#panel .sg")].find(e => e.getClientRects().length).getBoundingClientRect().top - document.querySelector("#panel .stabs").getBoundingClientRect().bottom))); }
    ok(at + "a tab opened from far down starts at its first section", gaps.every(g => g >= -1 && g < 30), gaps.join());
    const hidden = q => p.evaluate(async q => { const w = document.getElementById("panelWrap"), bad = []; for (const y of [60, 80, 95, 100, 105, 110, 115, 120, 9999]) { w.scrollTop = y; await new Promise(r => setTimeout(r, 90)); const b = document.querySelector(q), r = b.getBoundingClientRect(); if (!b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))) bad.push(Math.round(w.scrollTop)); } return bad.join(); }, q);
    await p.evaluate(() => { sheetTab = "build"; renderPanel(); }); await wait(200);
    ok(at + "Back never covers the first tab of a champion's page", await hidden("[data-stab=build]") === "", await hidden("[data-stab=build]"));
    const q = await p.evaluate(() => { document.getElementById("panelWrap").scrollTop = 0; const b = [...document.querySelectorAll("#panel button.gq")].find(e => e.getClientRects().length), r = (b.scrollIntoView({ block: "center" }), b.getBoundingClientRect()), x = r.left + r.width / 2, y = r.top + r.height / 2; return [20, -20].every(d => b.contains(document.elementFromPoint(x + d, y)) && b.contains(document.elementFromPoint(x, y + d))); }); ok(at + "a ? answers a tap up to 20 px from its middle", q);
    await p.evaluate(FULL); await wait(400); ok(at + "Back never covers the first tab In game", await hidden("[data-gtab=build]") === "", await hidden("[data-gtab=build]"));
    ok(at + "a solid strip sits behind the In game tabs once they stick", await p.evaluate(() => { const g = document.querySelector("#panel .gtabs"); g.classList.add("stuck"); const s = getComputedStyle(g, "::before"); return s.content === '""' && s.backgroundColor === "rgb(11, 23, 42)" && parseFloat(s.top) <= -7; }));
    await p.evaluate(() => { gameSheet = false; game.me = null; game.foes = []; saveGame(); renderAll(); }); await wait(300); await p.click("#gfoes .foe"); await wait(300); await tapAt(p, '#gpgrid .card:has([data-pick="Ambessa"])', 6);
    ok(at + "a tap on a portrait's corner in the picker picks the champion", await p.evaluate(() => game.foes.join() === "Ambessa" && [...favs].join() === "Ahri"));
    await p.evaluate(() => { game.foes = []; saveGame(); go(""); }); await wait(400); await tapAt(p, '#grid .card:has([data-pick="Ahri"])', 4);
    const o = await p.evaluate(() => ({ c: current, f: favs.has("Ahri"), on: document.activeElement.textContent, star: document.querySelector('#panel .hero [data-star="Ahri"]').getBoundingClientRect().width })); ok(at + "the star on a main's portrait opens the champion and keeps the main", o.c === "Ahri" && o.f, JSON.stringify(o));
    ok(at + "the page that opened has the reader's focus, and a full-size star", o.on === "Ahri" && o.star >= 40, JSON.stringify(o));
    await p.tap('#panel .hero [data-star="Ahri"]'); await wait(200); ok(at + "the star on the page takes a main off", await p.evaluate(() => !favs.has("Ahri"))); await p.tap("#back"); await wait(600); ok(at + "Back returns to the same card", await p.evaluate(() => document.activeElement.dataset.pick) === "Ahri");
    for (const z of [130, 200]) { await p.evaluate(z => { document.documentElement.style.fontSize = z + "%"; scrollTo(0, 0); }, z); await wait(300); const n = await p.evaluate(() => { const c = [...document.querySelectorAll("#grid .card .nm")].slice(0, 60).map(e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); }); return c.filter((a, i) => a.right > innerWidth + 1 || c.some((b, j) => j > i && a.left < b.right - .5 && b.left < a.right - .5 && a.top < b.bottom - 1 && b.top < a.bottom - 1)).length; }); ok(at + `champion names keep apart with the phone's text at ${z}%`, n === 0, n + " touch"); }
    await p.close(); }
  { const p = await page([844, 390]); const y = await p.evaluate(() => document.querySelector("#grid .card").getBoundingClientRect().bottom); ok("a phone on its side shows a whole row of champions at once", y < 330, y); await p.close(); }
  for (const [h, w] of [["#wukong", "MonkeyKing"], ["#Miss%20Fortune", "MissFortune"], ["#vs-wukong", "MonkeyKing"]]) { const p = await page([390, 844], {}, h); ok(`an address with a champion's real name (${h}) opens it`, await p.evaluate(() => mode === "counter" ? enemy : current) === w); await p.close(); }
  { const p = await page([390, 844]); const v = await p.evaluate(() => { qBox.value = "z"; qBox.dispatchEvent(new Event("input", { bubbles: true })); FIND.moved({ mode: "counter" }); return qBox.value; }); await wait(500); ok("a letter typed right after changing tabs stays, an older search is emptied", v === "z" && await p.evaluate(() => { FIND.moved({ mode: "counter" }); return qBox.value; }) === ""); await p.close(); }

  console.log("errors", errs); if (errs.length) fails++;
  await b.close(); s.close(); console.log("fails", fails); process.exit(fails ? 1 : 0);
})().catch(e => { console.log("STOP", String(e).slice(0, 900)); process.exit(1); });
