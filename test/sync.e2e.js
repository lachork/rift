/* Your stats on every device: saving to a file on one device and adding it on another joins the games, keeps deletions, and
   drops anything in a file that isn't the right shape. node test/sync.e2e.js (build first: python3 build/build_web.py) */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), os = require("os"), path = require("path");
const dir = path.join(__dirname, "..", "web"); let fails = 0; const ok = (n, v, why = "") => { console.log(v ? "ok  " : "FAIL", n, v ? "" : why); if (!v) fails++; };
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const wait = ms => new Promise(r => setTimeout(r, ms)), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "rift-sync-"));

(async () => {
  const s = http.createServer((q, a) => { let u = decodeURIComponent(q.url.split("?")[0]).replace(/^\/rift/, ""); if (u === "/" || u === "") u = "/index.html"; const f = path.join(dir, u); if (!f.startsWith(dir) || !fs.existsSync(f)) { a.statusCode = 404; return a.end(); } a.setHeader("Content-Type", T[path.extname(f)] || "application/octet-stream"); fs.createReadStream(f).pipe(a); });
  await new Promise(r => s.listen(0, r)); const U = `http://localhost:${s.address().port}/rift/`, b = await chromium.launch(), errs = [];
  async function device(seed) { const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, serviceWorkers: "block", acceptDownloads: true }), p = await ctx.newPage();
    p.on("pageerror", e => errs.push(String(e))); p.on("console", m => m.type() === "error" && errs.push(m.text()));
    await p.addInitScript(seed => { if (localStorage.getItem("seeded")) return; localStorage.setItem("seeded", "1"); localStorage.setItem("rcs.fx", '"off"'); localStorage.setItem("rcs.welcomed", "true"); for (const [k, v] of Object.entries(seed)) localStorage.setItem(k, JSON.stringify(v)); }, seed);
    await p.goto(U); await p.waitForFunction(() => typeof FX !== "undefined" && CHAMPS.length && BLD && KIT && A && A.itemMeta && !document.getElementById("intro"), null, { timeout: 30000 }); await wait(300); return p; }
  const G = (t, gid, o = {}) => ({ t, me: "Jinx", pos: "Bot", foes: ["Garen", "Ahri"], team: ["Lulu"], win: true, ok: null, k: "Jinx,Garen,Ahri", auto: 1, it: ["Infinity Edge"], st: { gid, k: 5, d: 2, a: 7, cs: 200 }, ...o });
  const day = 864e5, now = Date.now();
  /* computer: games 1, 2 and 3, then deletes 3. Phone: games 3 and 4, and game 1 without its damage */
  const A1 = await device({ "rcs.log": [G(now - day, 101, { st: { gid: 101, k: 5, d: 2, a: 7, cs: 200, dmg: 25000 } }), G(now - 2 * day, 102), G(now - 3 * day, 103)], "rcs.favs": ["Jinx"], "rcs.favsAt": now - 5 * day });
  const B1 = await device({ "rcs.log": [G(now - 3 * day, 103), G(now - 4 * day, 104, { me: "Ahri", foes: ["Jinx"] }), G(now - day + 5000, 101)], "rcs.favs": ["Ahri", "Thresh"], "rcs.favsAt": now - day, "rcs.swaps": { Jinx: { "Infinity Edge": "Bloodthirster" } }, "rcs.swapsAt": now - day });
  await A1.evaluate(() => { const g = glog.find(x => x.st.gid === 103); forgetGame(g); glog = glog.filter(x => x !== g); store.set("rcs.log", glog); });
  const pack = p => p.evaluate(() => JSON.stringify(statsPack()));
  const r1 = await B1.evaluate(t => statsMerge(JSON.parse(t)), await pack(A1)), gidsB = await B1.evaluate(() => glog.map(g => g.st && g.st.gid).sort());
  ok("adding the computer's file on the phone joins the games", gidsB.join() === "101,102,104", gidsB.join());
  ok("a game deleted on the computer is deleted on the phone too", r1.removed === 1 && !(await B1.evaluate(() => glog.some(g => g.st.gid === 103))));
  ok("the same match from both devices is one game, with the damage the phone was missing", await B1.evaluate(() => { const l = glog.filter(g => g.st.gid === 101); return l.length === 1 && l[0].st.dmg === 25000; }));
  ok("mains follow the device that changed them last (the phone)", (await B1.evaluate(() => [...favs].sort().join())) === "Ahri,Thresh");
  const r2 = await A1.evaluate(t => statsMerge(JSON.parse(t)), await pack(B1));
  ok("and back on the computer: the phone's game, its mains and its swap", r2.added === 1 && (await A1.evaluate(() => [...favs].sort().join())) === "Ahri,Thresh" && await A1.evaluate(() => mySwapsOf("Jinx")["Infinity Edge"] === "Bloodthirster"));
  ok("now both devices agree exactly", await A1.evaluate(t => statsSame(JSON.parse(t)), await pack(B1)) && await B1.evaluate(t => statsSame(JSON.parse(t)), await pack(A1)));
  const r3 = await A1.evaluate(t => statsMerge(JSON.parse(t)), await pack(B1)); ok("adding the same file again changes nothing", r3 && !r3.changed);
  ok("starring a champion makes this device's mains the newest", await A1.evaluate(async () => { const was = favsAt; await new Promise(r => setTimeout(r, 5)); toggleFav("Garen"); return favsAt > was; }));
  /* a damaged or hostile file */
  const bad = { rift: "stats", v: 1, log: [{ t: now, me: "NotAChampion", win: true }, { t: "x", me: "Jinx" }, G(now - 10 * day, 999, { bl: "<img src=x onerror=alert(1)>".repeat(80), foes: ["Garen", "<b>", 5, "Ahri"], st: { gid: 999, dmg: 1e99, k: "5", evil: { a: 1 }, __proto__x: 1 }, extra: "dropped" }), null, 5, "x"], gone: ["g1", "<script>", 7], favs: ["Jinx", "nope"], favsAt: now + day, swaps: { Jinx: { "Infinity Edge": "Not an item" }, __proto__: { "Infinity Edge": "Bloodthirster" } }, swapsAt: now + day };
  const r4 = await A1.evaluate(o => statsMerge(o), bad), g999 = await A1.evaluate(() => glog.find(g => g.st && g.st.gid === 999));
  ok("from a damaged file only real games come in, cut to the fields Rift uses", r4.added === 1 && g999 && !("extra" in g999) && g999.bl.length === 200 && g999.foes.join() === "Garen,Ahri" && !("dmg" in g999.st) && g999.st.k === 5 && !("evil" in g999.st));
  ok("unknown mains and items are dropped", (await A1.evaluate(() => [...favs].join())) === "Jinx" && await A1.evaluate(() => Object.keys(mySwaps).length === 0 && !Object.prototype.hasOwnProperty.call(Object.prototype, "Infinity Edge")));
  ok("something that isn't a Rift stats file is refused", await A1.evaluate(() => statsMerge({ rift: "other" }) === null && statsMerge(null) === null && mergeSay(null) === "That isn't a Rift stats file."));
  /* the buttons in Settings: save downloads a file, and Add stats from a file reads one */
  await A1.evaluate(() => { infoOpen = true; renderInfo(); }); await wait(300);
  ok("Settings has Your stats on every device", await A1.evaluate(() => /Your stats on every device/.test(document.getElementById("info").textContent) && !!document.querySelector('[data-sync="save"]') && !!document.querySelector('input[data-syncfile]') && !document.querySelector('[data-sync="pick"]')));
  const [dl] = await Promise.all([A1.waitForEvent("download"), A1.click('[data-sync="save"]')]); const saved = path.join(tmp, dl.suggestedFilename()); await dl.saveAs(saved);
  ok("Save my stats to a file gives rift-stats-<date>.json", /^rift-stats-\d{4}-\d\d-\d\d\.json$/.test(dl.suggestedFilename()) && JSON.parse(fs.readFileSync(saved, "utf8")).rift === "stats");
  const C1 = await device({}); await C1.evaluate(() => { infoOpen = true; renderInfo(); }); await wait(300);
  const [fc] = await Promise.all([C1.waitForEvent("filechooser"), C1.click('label.sync-file')]); await fc.setFiles(saved); await wait(800);
  ok("Add stats from a file on a new device brings everything in", await C1.evaluate(() => glog.length) === await A1.evaluate(() => glog.length) && /games? added/.test(await C1.evaluate(() => (document.querySelector(".toast") || {}).textContent || "")));
  fs.writeFileSync(path.join(tmp, "junk.json"), "not json"); const [fc2] = await Promise.all([C1.waitForEvent("filechooser"), C1.click('label.sync-file')]); await fc2.setFiles(path.join(tmp, "junk.json")); await wait(600);
  ok("a file that isn't Rift's says so and changes nothing", /isn't a Rift stats file/.test(await C1.evaluate(() => (document.querySelector(".toast") || {}).textContent || "")));
  await b.close(); s.close();
  for (const e of [...new Set(errs)]) { console.log("FAIL page error", e); fails++; }
  console.log("fails", fails); process.exit(fails ? 1 : 0);
})();
