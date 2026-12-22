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
  const bad = { rift: "stats", v: 1, log: [{ t: now, me: "NotAChampion", win: true }, { t: "x", me: "Jinx" }, G(now - 10 * day, 999, { bl: "<img src=x onerror=alert(1)>".repeat(80), foes: ["Garen", "<b>", 5, "Ahri"], st: { gid: 999, dmg: 1e99, k: "5", evil: { a: 1 }, __proto__x: 1 }, extra: "dropped" }), null, 5, "x"], gone: { g1: 5, "<script>": 7, t9: "x", __proto__: { g2: 1 } }, favs: ["Jinx", "nope"], favsAt: now + day, swaps: { Jinx: { "Infinity Edge": "Not an item" }, __proto__: { "Infinity Edge": "Bloodthirster" } }, swapsAt: now + day };
  const r4 = await A1.evaluate(o => statsMerge(o), bad), g999 = await A1.evaluate(() => glog.find(g => g.st && g.st.gid === 999));
  ok("from a damaged file only real games come in, cut to the fields Rift uses", r4.added === 1 && g999 && !("extra" in g999) && !("bl" in g999) && g999.foes.join() === "Garen,Ahri" && !("dmg" in g999.st) && g999.st.k === 5 && !("evil" in g999.st));
  ok("unknown mains and items are dropped", (await A1.evaluate(() => [...favs].join())) === "Jinx" && await A1.evaluate(() => Object.keys(mySwaps).length === 0 && !Object.prototype.hasOwnProperty.call(Object.prototype, "Infinity Edge")));
  ok("something that isn't a Rift stats file is refused", await A1.evaluate(() => statsMerge({ rift: "other" }) === null && statsMerge(null) === null && mergeSay(null) === "That isn't a Rift stats file."));
  /* the buttons in Settings: save downloads a file, and Add stats from a file reads one */
  await A1.evaluate(() => { infoOpen = true; renderInfo(); }); await wait(300);
  ok("Settings has Your stats on every device", await A1.evaluate(() => /Your games on other devices/.test(document.getElementById("info").textContent) && !!document.querySelector('[data-sync="save"]') && !!document.querySelector('input[data-syncfile]') && !document.querySelector('[data-sync="pick"]')));
  const [dl] = await Promise.all([A1.waitForEvent("download"), A1.click('[data-sync="save"]')]); const saved = path.join(tmp, dl.suggestedFilename()); await dl.saveAs(saved);
  ok("Save my stats to a file gives rift-stats-<date>.json", /^rift-stats-\d{4}-\d\d-\d\d\.json$/.test(dl.suggestedFilename()) && JSON.parse(fs.readFileSync(saved, "utf8")).rift === "stats");
  const C1 = await device({}); await C1.evaluate(() => { infoOpen = true; renderInfo(); }); await wait(300);
  const [fc] = await Promise.all([C1.waitForEvent("filechooser"), C1.click('label.sync-file:not(.sync-all)')]); await fc.setFiles(saved); await wait(800);
  ok("Add stats from a file on a new device brings everything in", await C1.evaluate(() => glog.length) === await A1.evaluate(() => glog.length) && /games? added/.test(await C1.evaluate(() => (document.querySelector(".toast") || {}).textContent || "")));
  fs.writeFileSync(path.join(tmp, "junk.json"), "not json"); const [fc2] = await Promise.all([C1.waitForEvent("filechooser"), C1.click('label.sync-file:not(.sync-all)')]); await fc2.setFiles(path.join(tmp, "junk.json")); await wait(600);
  ok("a file that isn't Rift's says so and changes nothing", /isn't a Rift (stats )?file/.test(await C1.evaluate(() => (document.querySelector(".toast") || {}).textContent || "")));
  /* more games than Rift keeps: the old ones are left out, and never called deleted. A file from a newer Rift says so */
  { const M = await device({}), many = { rift: "stats", v: 1, log: Array.from({ length: 2000 }, (_, i) => G(now - i * 36e5, 5000 + i)) }, r = await M.evaluate(o => { const r = statsMerge(o); return { ...r, say: mergeSay(r), n: glog.length }; }, many); ok("games past the most Rift keeps are left out, not called deleted", r.removed === 0 && r.dropped === 2000 - r.n && /oldest left out/.test(r.say) && !/deleted/.test(r.say), r.say);
    const q = await M.evaluate(o => { const real = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === "rcs.log") throw new DOMException("full", "QuotaExceededError"); return real.call(this, k, v); }; const r = statsMerge(o); Storage.prototype.setItem = real; return mergeSay(r); }, { rift: "stats", v: 1, log: [G(now + 1, 9999)] }); ok("a device with no room left says so", /enough space/.test(q), q);
    fs.writeFileSync(path.join(tmp, "v2.json"), JSON.stringify({ rift: "stats", v: 2, log: [] })); await M.evaluate(() => { infoOpen = true; renderInfo(); }); await wait(300); await M.setInputFiles("#info label.sync-file:not(.sync-all) input", path.join(tmp, "v2.json")); await wait(500); ok("a file from a newer Rift asks you to update", /newer Rift/.test(await M.textContent("#toast"))); }
  /* undo on one device wins over the deletion it undid, everywhere */
  { const P = await device({ "rcs.log": [G(now - day, 701)] }), Q = await device({});
    await Q.evaluate(t => statsMerge(JSON.parse(t)), await pack(P));
    await P.evaluate(() => { const g = glog[0]; forgetGame(g); glog = glog.filter(x => x !== g); store.set("rcs.log", glog); });
    await Q.evaluate(t => statsMerge(JSON.parse(t)), await pack(P)); ok("deleted on one device, deleted on the other", !(await Q.evaluate(() => glog.some(g => g.st.gid === 701))));
    await P.evaluate(() => { const g = { t: Date.now() - 864e5, st: { gid: 701 } }; }); await new Promise(r => setTimeout(r, 5));
    await P.evaluate(day => { const g = { t: Date.now() - day, me: "Jinx", pos: "Bot", foes: [], team: [], win: true, ok: null, k: "Jinx", auto: 1, st: { gid: 701, k: 1, d: 1, a: 1 } }; unforgetGame(g); glog.unshift(g); store.set("rcs.log", glog); }, day);
    await Q.evaluate(t => statsMerge(JSON.parse(t)), await pack(P)); ok("Undo on the first device brings it back on the other too", await Q.evaluate(() => glog.some(g => g.st.gid === 701)));
    const back = await P.evaluate(t => statsMerge(JSON.parse(t)), await pack(Q)); ok("and the first device doesn't delete it again", back && await P.evaluate(() => glog.some(g => g.st.gid === 701)));
    /* the same match saved live on one device (no match number) and imported from history on the other: one game */
    await P.evaluate(now => { glog.unshift({ t: now - 3 * 3600e3, me: "Ahri", pos: "Mid", foes: [], team: [], win: false, ok: null, k: "Ahri", auto: 1, st: { k: 2, d: 6, a: 4, cs: 140 } }); store.set("rcs.log", glog); }, now);
    await Q.evaluate(now => { glog.unshift({ t: now - 3 * 3600e3 + 400e3, me: "Ahri", pos: "Mid", foes: [], team: [], win: false, ok: null, k: "Ahri", auto: 1, imp: 1, st: { gid: 8801, k: 2, d: 6, a: 4, cs: 141, dmg: 12000 } }); store.set("rcs.log", glog); }, now);
    await Q.evaluate(t => statsMerge(JSON.parse(t)), await pack(P)); ok("the same match saved live here and imported there counts once", await Q.evaluate(() => glog.filter(g => g.me === "Ahri").length === 1 && glog.find(g => g.me === "Ahri").st.gid === 8801));
    /* two devices with different mains and no record of when they changed them: they settle on the same mains */
    await P.evaluate(() => { favs = new Set(["Jinx"]); favsAt = 0; syncQuiet = true; store.set("rcs.favs", ["Jinx"]); syncQuiet = false; }); await Q.evaluate(() => { favs = new Set(["Zed"]); favsAt = 0; syncQuiet = true; store.set("rcs.favs", ["Zed"]); syncQuiet = false; });
    await P.evaluate(t => statsMerge(JSON.parse(t)), await pack(Q)); await Q.evaluate(t => statsMerge(JSON.parse(t)), await pack(P));
    ok("mains with the same time settle the same way on both", (await P.evaluate(() => [...favs].join())) === (await Q.evaluate(() => [...favs].join())) && await P.evaluate(t => statsSame(JSON.parse(t)), await pack(Q)));
    /* a game for a champion this device doesn't know yet (newer patch data elsewhere) is passed along, not lost or fought over */
    const withNew = JSON.parse(await pack(P)); withNew.log.push({ t: now - 7 * day, me: "Brandnewchamp", pos: "Top", foes: ["Garen"], team: [], win: true, ok: null, k: "Brandnewchamp,Garen", auto: 1, st: { gid: 9901, k: 1, d: 1, a: 1 } });
    const rr = await P.evaluate(o => { const r = statsMerge(o); syncForeign = r.foreign; return { f: r.foreign.length, behind: fileBehind(o), packed: statsPack().log.some(g => g.me === "Brandnewchamp") }; }, withNew);
    ok("an unknown champion's game is kept aside and written back, and doesn't make the file look out of date", rr.f === 1 && !rr.behind && rr.packed, JSON.stringify(rr));
    /* hostile lanes and build types can't reach Object.prototype or the page */
    await P.evaluate(now => statsMerge({ rift: "stats", v: 1, log: [{ t: now - 9 * 864e5, me: "Jinx", pos: "__proto__", bt: "<img id=pwn src=x>", bld: "nope", win: true, foes: [], team: [] }], gone: {}, saved: [], favs: [], swaps: { Jinx: { constructor: "toString" } } }), now);
    await P.evaluate(() => { view = "mains"; mode = "champ"; renderAll(); }); await new Promise(r => setTimeout(r, 300));
    ok("a damaged file can't add markup or touch Object.prototype", await P.evaluate(() => !document.getElementById("pwn") && !("n" in {}) && !("w" in {}) && !Object.keys(mySwapsOf("Jinx")).includes("constructor")));
    /* a deleted saved build stays deleted */
    await P.evaluate(() => { savedB = [{ t: 1700000000000, c: "Jinx", l: "Crit", b: "crit", i: ["Infinity Edge"], f: [], p: "26.1" }]; store.set("rcs.saved", savedB); });
    const sv = await pack(P); await Q.evaluate(t => statsMerge(JSON.parse(t)), sv);
    await P.evaluate(() => { goneLog["s1700000000000"] = Date.now(); store.set("rcs.gone", goneLog); savedB = []; store.set("rcs.saved", savedB); });
    await P.evaluate(t => statsMerge(JSON.parse(t)), await pack(Q)); ok("a deleted saved build doesn't come back from the other device", await P.evaluate(() => savedB.length === 0));
    await Q.evaluate(t => statsMerge(JSON.parse(t)), await pack(P)); ok("and it's deleted there too", await Q.evaluate(() => savedB.length === 0));
    /* an older Rift's "Save my data" file can be added, and Restore everything replaces */
    const old = await P.evaluate(() => JSON.stringify({ rift: 1, saved: "x", data: { "rcs.log": JSON.stringify([{ t: 1600000000000, me: "Garen", pos: "Top", foes: [], team: [], win: true, ok: null, k: "Garen" }]), "rcs.favs": "[\"Garen\"]" } }));
    const ro = await Q.evaluate(o => { const r = statsMerge(asStats(JSON.parse(o))); return r && r.added; }, old); ok("an older Rift's data file adds its games", ro === 1);
    const v130 = { rift: 2, kind: "stats", log: [{ t: 1650000000000, me: "Lux", pos: "Mid", foes: [], team: [], win: true, auto: 1, st: { gid: 4242, k: 3, d: 1, a: 9 } }, { t: 1650000500000, me: "Lux", win: false, foes: [], team: [] }], favs: ["Lux"], swaps: {}, deleted: ["Lux@1650000500000"], stamps: {} };
    const r130 = await Q.evaluate(o => { const r = statsMerge(asStats(o)); return r && { added: r.added, has: glog.some(g => g.st && g.st.gid === 4242), gone: glog.some(g => g.t === 1650000500000) }; }, v130);
    ok("a stats file from Rift 1.3.0 is read, its deletions kept", r130 && r130.has && !r130.gone, JSON.stringify(r130));
    ok("and the file Rift writes now is still readable by 1.3.0 (kind: stats, a list of games)", await Q.evaluate(() => { const p = statsPack(); return p.kind === "stats" && Array.isArray(p.log); }));
    await P.close(); await Q.close(); }
  await b.close(); s.close();
  for (const e of [...new Set(errs)]) { console.log("FAIL page error", e); fails++; }
  console.log("fails", fails); process.exit(fails ? 1 : 0);
})();
