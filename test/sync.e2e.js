/* Stats on every device: merging rift-stats.json files between devices. node test/sync.e2e.js (build first) */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..", "web"); let fails = 0; const ok = (n, v, why = "") => { console.log(v ? "ok  " : "FAIL", n, v ? "" : why); if (!v) fails++; };
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const G = (me, t, win, extra = {}) => ({ t, me, win, auto: 1, foes: [], team: [], ...extra });
(async () => {
  const s = http.createServer((q, a) => { let u = decodeURIComponent(q.url.split("?")[0]).replace(/^\/rift/, ""); if (u === "/" || u === "") u = "/index.html"; const f = path.join(dir, u); if (!f.startsWith(dir) || !fs.existsSync(f)) { a.statusCode = 404; return a.end(); } a.setHeader("content-type", T[path.extname(f)] || "text/plain"); a.end(fs.readFileSync(f)); });
  await new Promise(r => s.listen(0, r)); const U = `http://localhost:${s.address().port}/rift/`, b = await chromium.launch(), errs = [];
  const dev = async init => { const p = await b.newPage({ serviceWorkers: "block" }); p.on("pageerror", e => errs.push(String(e))); await p.addInitScript(o => { for (const [k, v] of Object.entries(o)) localStorage.setItem(k, JSON.stringify(v)); }, { "rcs.fx": "off", "rcs.welcomed": true, ...init }); await p.goto(U); await p.waitForFunction(() => typeof FX !== "undefined" && CHAMPS.length && A && !document.getElementById("intro")); return p; };
  const t0 = 1765000000000;
  /* PC 1 and PC 2 each played games; one match is on both (the same game ID); one game was saved live on one and imported on the other */
  const pc1 = await dev({ "rcs.log": [G("Ahri", t0, true, { st: { gid: 11, k: 5, d: 2, a: 7 } }), G("Jinx", t0 - 9e6, false), G("Garen", t0 - 2e7, true)], "rcs.favs": ["Ahri"] });
  const pc2 = await dev({ "rcs.log": [G("Ahri", t0 + 3e4, true, { st: { gid: 11, k: 5, d: 2, a: 7, dmg: 21000 } }), G("Jinx", t0 - 9e6 + 6e4, false), G("Lux", t0 - 5e6, true)], "rcs.favs": ["Lux"], "rcs.swaps": { Lux: { "Luden's Echo": "Malignance" } } });
  const f2 = await pc2.evaluate(() => JSON.stringify(statsFile()));
  const r = await pc1.evaluate(t => mergeStats(t), f2);
  ok("merging adds only the games this device doesn't have", r && r.added === 1 && await pc1.evaluate(() => glog.length === 4 && glog.some(g => g.me === "Lux")), JSON.stringify(r));
  ok("the same match from both devices is one game, and keeps the extra numbers", await pc1.evaluate(() => glog.filter(g => g.st && g.st.gid === 11).length === 1 && glog.find(g => g.st && g.st.gid === 11).st.dmg === 21000));
  ok("a game saved within a minute or two on the other device is the same game", await pc1.evaluate(() => glog.filter(g => g.me === "Jinx").length === 1));
  ok("mains and swaps are combined", await pc1.evaluate(() => favs.has("Ahri") && favs.has("Lux") && mySwaps.Lux && mySwaps.Lux["Luden's Echo"] === "Malignance"));
  ok("merging the same file again changes nothing", await pc1.evaluate(t => { const r = mergeStats(t); return r && r.added === 0 && glog.length === 4; }, f2));
  /* a deleted game stays deleted: PC 1 deletes Garen; when PC 2 merges PC 1's file, its own copy doesn't bring it back the other way */
  await pc2.evaluate(t => mergeStats(t), await pc1.evaluate(() => JSON.stringify(statsFile())));
  ok("the other device now has every game", await pc2.evaluate(() => glog.length === 4));
  await pc1.evaluate(() => { go("Garen"); }); await pc1.waitForTimeout(600); await pc1.evaluate(() => { sheetTab = "stats"; renderPanel(); }); await pc1.waitForTimeout(300); await pc1.click("#panel [data-statdel]");
  ok("deleting a game removes it here", await pc1.evaluate(() => !glog.some(g => g.me === "Garen")));
  const rr = await pc2.evaluate(t => mergeStats(t), await pc1.evaluate(() => JSON.stringify(statsFile())));
  ok("and on the other device once it merges", rr && await pc2.evaluate(() => !glog.some(g => g.me === "Garen")));
  await pc1.evaluate(t => mergeStats(t), await pc2.evaluate(() => JSON.stringify(statsFile())));
  ok("and it doesn't come back from the other device", await pc1.evaluate(() => !glog.some(g => g.me === "Garen")));
  /* files that aren't right change nothing */
  const n = await pc1.evaluate(() => glog.length);
  for (const [name, txt] of [["not JSON", "{nope"], ["someone else's file", JSON.stringify({ hello: 1 })], ["a backup file", JSON.stringify({ rift: 1, data: {} })], ["too big", "x".repeat(5e6 + 10)], ["a game list that isn't a list", JSON.stringify({ kind: "stats", log: "x" })]])
    ok(`a damaged file (${name}) is refused and nothing changes`, await pc1.evaluate(([t, n]) => mergeStats(t) === null && glog.length === n, [txt, n]));
  ok("games with made-up champions or broken numbers are dropped, not saved", await pc1.evaluate(t => { const r = mergeStats(t); return r && r.added === 1 && glog.some(g => g.me === "Zed" && !("evil" in g)) && !glog.some(g => g.me === "Nobody"); }, JSON.stringify({ kind: "stats", log: [G("Nobody", t0, true), G("Zed", t0 - 3e7, true, { evil: "<img src=x onerror=alert(1)>", st: { k: "NaN", d: -4 } }), { me: "Ahri" }] })));
  /* the phone: Add stats from a file */
  const ph = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "block" }); await ph.addInitScript(() => { localStorage.setItem("rcs.welcomed", "true"); localStorage.setItem("rcs.fx", '"off"'); }); await ph.goto(U); await ph.waitForFunction(() => typeof FX !== "undefined" && CHAMPS.length && A && !document.getElementById("intro"));
  fs.writeFileSync("/tmp/rift-stats.json", await pc1.evaluate(() => JSON.stringify(statsFile())));
  await ph.evaluate(() => { infoOpen = true; renderInfo(); }); await ph.waitForTimeout(300);
  ok("Add stats from a file is a label for the file input, so the picker opens in every browser", await ph.evaluate(() => { const l = document.querySelector("#info [data-statadd]"); return !!l && l.tagName === "LABEL" && l.htmlFor === "statfile" && document.getElementById("statfile").type === "file"; }));
  await ph.setInputFiles("#statfile", "/tmp/rift-stats.json"); await ph.waitForTimeout(600);
  ok("a phone adds your stats from the file", await ph.evaluate(() => glog.length >= 4 && favs.has("Lux")));
  ok("and says how many games it added", /Added \d+ game/.test(await ph.textContent("#toast")));
  ok("Settings has Save and Add stats buttons", !!await ph.$("#info [data-statsave]") && !!await ph.$("#info [data-statadd]"));
  console.log("errors", errs); await b.close(); s.close(); console.log("fails", fails); process.exit(fails || errs.length ? 1 : 0);
})().catch(e => { console.log("STOP", String(e).slice(0, 700)); process.exit(1); });
