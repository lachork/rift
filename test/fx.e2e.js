/* Champion entrances and moving around: the cinematic plays on every deliberate pick and never gets stuck. node test/fx.e2e.js
   Serves web/ like GitHub Pages does, so build first (python3 build/build_web.py). */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..", "web"); let fails = 0; const ok = (n, v, why = "") => { console.log(v ? "ok  " : "FAIL", n, v ? "" : why); if (!v) fails++; };
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const s = http.createServer((q, a) => { let u = decodeURIComponent(q.url.split("?")[0]).replace(/^\/rift/, ""); if (u === "/" || u === "") u = "/index.html"; const f = path.join(dir, u); if (!f.startsWith(dir) || !fs.existsSync(f)) { a.statusCode = 404; return a.end(); } a.setHeader("content-type", T[path.extname(f)] || "text/plain"); a.end(fs.readFileSync(f)); });
  await new Promise(r => s.listen(0, r)); const U = `http://localhost:${s.address().port}/rift/`;
  const b = await chromium.launch(), errs = [];

  async function page(opts, level = "full"){
    const c = await b.newContext({ serviceWorkers: "block", ...opts }), p = await c.newPage();
    p.on("pageerror", e => errs.push(String(e))); p.on("console", m => m.type() === "error" && errs.push(m.text()));
    await p.addInitScript(l => { try { localStorage.setItem("rcs.fx", JSON.stringify(l)); localStorage.setItem("rcs.welcomed", "true"); } catch {} }, level);
    await p.goto(U); await up(p);
    /* count every cinematic entrance the page shows from now on */
    await p.evaluate(() => { window.__cine = []; new MutationObserver(m => m.forEach(r => r.addedNodes.forEach(n => n.classList && n.classList.contains("cx-in") && window.__cine.push(current || n.textContent)))).observe(document.getElementById("fx"), { childList: true }); });
    return p;
  }
  const up = p => p.waitForFunction(() => !document.getElementById("intro") && typeof CHAMPS !== "undefined" && CHAMPS.length && BLD && KIT && typeof FX !== "undefined");
  const cine = p => p.evaluate(() => window.__cine.length);
  /* nothing left over: no scene, no stray motion layers, the champion page fully visible and showing who the address says */
  const settled = async (p, want) => { await p.waitForFunction(() => !document.querySelector("#fx .cx") && !(document.getElementById("panelWrap").getAnimations().some(a => a.playState === "running")), null, { timeout: 6000 }).catch(() => {});
    return p.evaluate(w => { const wrap = document.getElementById("panelWrap"), h = decodeURIComponent(location.hash.slice(1)), name = document.querySelector("#panel .hero h2,#panel .hero strong,#panel .hero .nm");
      const visible = getComputedStyle(wrap).opacity === "1" || wrap.dataset.open === "false";
      return { cur: current, hash: h, scene: !!document.querySelector("#fx .cx"), visible, shows: w ? wrap.dataset.open === "true" && document.getElementById("panel").textContent.includes(byId[w].n) : true, good: (w || null) === current && (w || "") === h && !document.querySelector("#fx .cx") && visible }; }, want || null); };
  const pick = (p, id) => p.click(`#grid [data-pick="${id}"]`);
  const back = p => p.click("#back");
  const show = r => JSON.stringify(r);

  /* ----- desktop ----- */
  let p = await page({ viewport: { width: 1366, height: 768 } });
  await pick(p, "Ahri"); await wait(2200); let r = await settled(p, "Ahri"); ok("opening a champion plays the entrance", await cine(p) === 1 && r.good && r.shows, show(r));
  await back(p); await wait(700); r = await settled(p, null); ok("back to the list", r.good, show(r));
  await pick(p, "Ahri"); await wait(2200); r = await settled(p, "Ahri"); ok("opening the same champion again plays it again", await cine(p) === 2 && r.good, `entrances ${await cine(p)} ${show(r)}`);
  await back(p); await wait(700); await pick(p, "Zed"); await wait(2200); r = await settled(p, "Zed"); ok("a different champion plays it too", await cine(p) === 3 && r.good, show(r));
  await back(p); await wait(700); await pick(p, "Ahri"); await wait(2200); r = await settled(p, "Ahri"); ok("coming back to one you saw before plays it", await cine(p) === 4 && r.good, show(r));
  let n = await cine(p); for (const t of ["runes", "play", "lane", "build"]) { const tb = await p.$(`#panel [data-stab="${t}"]`); if (tb) { await tb.click(); await wait(500); } }
  r = await settled(p, "Ahri"); ok("switching champion tabs doesn't replay it", await cine(p) === n && r.good, show(r));
  await p.evaluate(() => renderAll()); await wait(400); ok("an ordinary redraw doesn't replay it", await cine(p) === n);
  await p.click(".role-btn[data-role=\"Mid\"]").catch(() => {}); await wait(600); r = await settled(p, "Ahri"); ok("changing a filter doesn't replay it", await cine(p) === n && r.good, show(r));
  await p.evaluate(() => go("Ahri")); await wait(600); ok("going to the champion already open doesn't replay it", await cine(p) === n);
  /* a related link inside the sheet */
  const rl = p.locator('#panel button[data-open]:not([data-open^="vs-"]):visible'); if (!await rl.count()) { const mt = await p.$('#panel [data-stab="lane"]'); if (mt) { await mt.click(); await wait(500); } }
  const rel = await rl.count() ? rl.first() : null; if (rel) { const id = await rel.getAttribute("data-open"); await rel.click(); await wait(2200); r = await settled(p, id); ok("a related link plays the entrance for the new champion", await cine(p) === n + 1 && r.good, show(r)); } else ok("a related link is there to test", false);
  /* the browser's back and forward buttons retrace your steps quietly */
  n = await cine(p); const before = await p.evaluate(() => current);
  await p.goBack(); await wait(1200); r = await settled(p, "Ahri"); ok("browser back goes to the previous champion", r.good && r.shows, show(r)); ok("browser back doesn't replay the entrance", await cine(p) === n);
  await p.goForward(); await wait(1200); r = await settled(p, before); ok("browser forward goes to the next one", r.good && r.shows, show(r));
  /* search: typing a name and pressing Enter is a pick too */
  await p.evaluate(() => { history.replaceState(null, "", location.pathname); route(); }); await wait(500); /* from the list: the search box is behind a full-screen champion */
  n = await cine(p); await p.fill("#q", "Jinx"); await p.press("#q", "Enter"); await wait(2200); r = await settled(p, "Jinx"); ok("search + Enter plays the entrance", await cine(p) === n + 1 && r.good, show(r)); await p.fill("#q", "").catch(() => {});
  /* refreshing an address */
  await p.goto(U + "#Jinx"); await up(p); await p.evaluate(() => { window.__cine = []; }); await wait(1500); r = await settled(p, "Jinx"); ok("refreshing a champion address opens that champion", r.good && r.shows, show(r));
  /* leaving while it plays */
  await p.goto(U); await up(p); await p.evaluate(() => { window.__cine = []; new MutationObserver(m => m.forEach(r => r.addedNodes.forEach(n => n.classList && n.classList.contains("cx-in") && window.__cine.push(1)))).observe(document.getElementById("fx"), { childList: true }); });
  /* two list entries in the history, so back always lands on the list whether or not the champion's address was written yet */
  for (const ms of [60, 200, 500, 900]) { await p.evaluate(() => { location.hash = "list-a"; }); await wait(150); await p.evaluate(() => { location.hash = "list-b"; }); await wait(400);
    await pick(p, "Ahri"); await wait(ms); await p.evaluate(() => history.back()); await wait(1800); r = await settled(p, null);
    ok(`browser back ${ms}ms into the entrance stays on the list`, r.cur === null && !r.scene && r.visible, show(r)); }
  await p.evaluate(() => { history.replaceState(null, "", location.pathname); route(); }); await wait(400);
  for (const ms of [80, 400]) { await pick(p, "Zed"); await wait(ms); await p.keyboard.press("Escape"); await wait(1200); r = await settled(p, "Zed"); ok(`skipping ${ms}ms in lands on the champion`, r.good && r.shows, show(r)); await back(p); await wait(700); }
  /* tapping several champions fast, where your finger actually lands */
  const at = async id => { const bx = await p.locator(`#grid [data-pick="${id}"]`).boundingBox(); return [bx.x + bx.width / 2, bx.y + bx.height / 2]; };
  const spots = [await at("Garen"), await at("Lux"), await at("Yasuo")]; for (const [x, y] of spots) { await p.mouse.click(x, y); await wait(70); }
  await wait(2500); r = await settled(p, await p.evaluate(() => current)); ok("rapid taps settle on one champion with nothing stuck", r.good && ["Garen", "Lux", "Yasuo"].includes(r.cur) && r.shows, show(r));
  ok("no motion layers left behind", await p.evaluate(() => document.getElementById("fx").children.length) === 0);
  /* art that won't load */
  await back(p); await wait(700); await p.route("**/assets/cine/Annie.webp", rt => rt.abort());
  n = await cine(p); await pick(p, "Annie"); await wait(1500); r = await settled(p, "Annie"); ok("missing art still opens the champion", r.good && r.shows, show(r));
  await back(p); await wait(700); const k0 = await p.evaluate(() => document.getElementById("fx").childElementCount); await pick(p, "Annie"); await wait(1200); r = await settled(p, "Annie"); ok("missing art doesn't flash an empty scene again", await cine(p) - n <= 1 && r.good, `entrances ${await cine(p) - n}`);
  await p.close();

  /* ----- animations off, and the system's reduced-motion setting ----- */
  for (const [name, opts, lvl] of [["animations off", {}, "off"], ["reduced motion", { reducedMotion: "reduce" }, "auto"]]) {
    p = await page({ viewport: { width: 1366, height: 768 }, ...opts }, lvl); await pick(p, "Ahri"); await wait(500); r = await settled(p, "Ahri"); ok(`${name}: opens at once, no entrance`, await cine(p) === 0 && r.good && r.shows, show(r)); await back(p); await wait(300); await pick(p, "Zed"); await wait(300); r = await settled(p, "Zed"); ok(`${name}: next one too`, await cine(p) === 0 && r.good, show(r)); await p.close(); }

  /* ----- phone ----- */
  p = await page({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await p.tap('#grid [data-pick="Ahri"]'); await wait(2200); r = await settled(p, "Ahri"); ok("phone: opening plays the entrance", await cine(p) === 1 && r.good && r.shows, show(r));
  await p.tap("#back"); await wait(700); r = await settled(p, null); ok("phone: back to the list", r.good, show(r));
  await p.tap('#grid [data-pick="Ahri"]'); await wait(2200); r = await settled(p, "Ahri"); ok("phone: same champion again plays it again", await cine(p) === 2 && r.good, show(r));
  ok("phone: nothing wider than the screen", await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await p.close();

  const bad = errs.filter(e => !/Annie\.webp|ERR_FAILED|Failed to load resource/.test(e)); console.log("errors", bad); if (bad.length) fails++;
  await b.close(); s.close(); console.log("fails", fails); process.exit(fails ? 1 : 0);
})().catch(e => { console.log("STOP", String(e).slice(0, 900)); process.exit(1); });
