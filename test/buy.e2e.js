/* Smarter next buy: gold still needed once the parts you own count, and what to buy right now. node test/buy.e2e.js (build first) */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..", "web"); let fails = 0; const ok = (n, v, why = "") => { console.log(v ? "ok  " : "FAIL", n, v ? "" : why); if (!v) fails++; };
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
(async () => {
  const s = http.createServer((q, a) => { let u = decodeURIComponent(q.url.split("?")[0]).replace(/^\/rift/, ""); if (u === "/" || u === "") u = "/index.html"; const f = path.join(dir, u); if (!f.startsWith(dir) || !fs.existsSync(f)) { a.statusCode = 404; return a.end(); } a.setHeader("content-type", T[path.extname(f)] || "text/plain"); a.end(fs.readFileSync(f)); });
  await new Promise(r => s.listen(0, r)); const b = await chromium.launch(), p = await b.newPage({ serviceWorkers: "block" }), errs = []; p.on("pageerror", e => errs.push(String(e)));
  await p.addInitScript(() => { localStorage.setItem("rcs.welcomed", "true"); localStorage.setItem("rcs.fx", '"off"'); }); await p.goto(`http://localhost:${s.address().port}/rift/`); await p.waitForFunction(() => typeof FX !== "undefined" && CHAMPS.length && A && KIT && BLD && !document.getElementById("intro"));
  const plan = (n, own, g) => p.evaluate(([n, own, g]) => { const r = buyPlan(n, own, g); return r && { ...r, text: nextBuyText(r) }; }, [n, own, g]);
  let r = await plan("Infinity Edge", [], 0); ok("no parts owned: the full price to go", r.toGo === 3500 && r.text === "Infinity Edge: 3,500g to go", r.text);
  r = await plan("Infinity Edge", ["B. F. Sword"], 0); ok("a part you own comes off the price, and is named", r.toGo === 2200 && /2,200g to go \(you have B\. F\. Sword\)/.test(r.text), r.text);
  r = await plan("Infinity Edge", ["B. F. Sword", "Pickaxe"], 1325); ok("enough gold: finish it now", r.can && r.text === "You can finish Infinity Edge now", r.text);
  r = await plan("Infinity Edge", ["B. F. Sword"], 1000); ok("not enough to finish: the biggest part you can afford", !r.can && r.part && r.part.n === "Pickaxe" && /Buy Pickaxe now, 875g/.test(r.text), r.text);
  r = await plan("Infinity Edge", [], 200); ok("too little for any part: just what's left", !r.can && !r.part && /3,500g to go/.test(r.text), r.text);
  r = await plan("Zhonya's Hourglass", ["Amplifying Tome"], 0); ok("parts of parts count too", r.toGo === 3250 - 400 && r.have.includes("Amplifying Tome"), JSON.stringify(r));
  r = await plan("Zhonya's Hourglass", ["Seeker's Armguard"], 500); ok("a finished part counts whole", r.toGo === 1650, JSON.stringify(r));
  r = await plan("Rabadon's Deathcap", ["Needlessly Large Rod"], 0); ok("one owned copy covers one of two identical parts", r.toGo === 2300, JSON.stringify(r));
  r = await plan("Berserker's Greaves", ["Boots"], 900); ok("boots: Boots owned, finish with the rest", r.toGo === 800 && r.can, JSON.stringify(r));
  console.log("errors", errs); await b.close(); s.close(); console.log("fails", fails); process.exit(fails || errs.length ? 1 : 0);
})().catch(e => { console.log("STOP", String(e).slice(0, 700)); process.exit(1); });
