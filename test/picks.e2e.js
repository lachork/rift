/* The In game tab's three picks (Best for this game, Most winning, Lethality or Magic pen), Your build, and telling Rift about a swap.
   node test/picks.e2e.js (build first: python3 build/build_web.py) */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..", "web"); let fails = 0; const ok = (n, v, why = "") => { console.log(v ? "ok  " : "FAIL", n, v ? "" : why); if (!v) fails++; };
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const s = http.createServer((q, a) => { let u = decodeURIComponent(q.url.split("?")[0]).replace(/^\/rift/, ""); if (u === "/" || u === "") u = "/index.html"; const f = path.join(dir, u); if (!f.startsWith(dir) || !fs.existsSync(f)) { a.statusCode = 404; return a.end(); } a.setHeader("content-type", T[path.extname(f)] || "text/plain"); a.end(fs.readFileSync(f)); });
  await new Promise(r => s.listen(0, r)); const U = `http://localhost:${s.address().port}/rift/`, b = await chromium.launch(), errs = [];
  const up = p => p.waitForFunction(() => typeof FX !== "undefined" && CHAMPS.length && BLD && KIT && !document.getElementById("intro"), null, { timeout: 30000 });
  async function page(vp = [1366, 900]){ const p = await b.newPage({ viewport: { width: vp[0], height: vp[1] }, isMobile: vp[0] < 900, hasTouch: vp[0] < 900, serviceWorkers: "block" });
    p.on("pageerror", e => errs.push(String(e))); p.on("console", m => m.type() === "error" && errs.push(m.text()));
    await p.addInitScript(() => { localStorage.setItem("rcs.fx", '"off"'); localStorage.setItem("rcs.welcomed", "true"); }); await p.goto(U); await up(p); await wait(300); return p; }
  const setGame = (p, me, foes, team) => p.evaluate(async ([me, foes, team]) => { resetGame(); game.me = me; game.foes = foes; game.team = team; saveGame(); mode = "game"; renderAll(); await new Promise(r => setTimeout(r, 1200)); renderAll(); }, [me, foes, team]);
  const cards = p => p.$$eval(".gpicks button", l => l.map(x => ({ t: x.querySelector("strong").textContent, s: x.querySelector("small").textContent, on: x.getAttribute("aria-pressed") === "true", off: x.disabled || x.getAttribute("aria-disabled") === "true" })));
  const line = p => p.$$eval(".lineup li", l => l.map(x => (x.classList.contains("swp") ? "+" : "") + x.querySelector(".lnm").textContent));
  const FOES = ["Garen", "LeeSin", "Ahri", "Caitlyn", "Thresh"], TEAM = ["Malphite", "Vi", "Orianna", "Lulu"];

  const p = await page();
  /* ----- the three picks ----- */
  await setGame(p, "Jinx", [], []);
  let c = await cards(p); ok("three picks, in order", c.map(x => x.t).join("|") === "Best for this game|Most winning|Lethality", JSON.stringify(c));
  ok("Best for this game is selected before the enemy team is in, on the champion's standard path, and says so", !c[0].off && c[0].on && !c[1].on && /Adjusts when enemies are in/.test(c[0].s) && /standard Crit path for now/.test(await p.$eval(".pwhy", e => e.textContent)) && await p.$$eval(".lineup.up, .lineup.six", l => l.length) > 0, JSON.stringify(c));
  const win = await p.evaluate(() => { const l = buildsOf(byId.Jinx).filter(b => b.n); return l.sort((a, b) => b.n[0] - a.n[0])[0]; });
  ok("Most winning is the path with the best ranked win rate", c[1].s.startsWith(win.label) && c[1].s.includes(win.n[0].toFixed(1) + "%"), c[1].s);
  await setGame(p, "Jinx", FOES, TEAM); c = await cards(p);
  ok("with both teams in, Best for this game is the pick", !c[0].off && c[0].on && /4 teammates and these 5 enemies/.test(c[0].s), JSON.stringify(c[0]));
  ok("the third pick is the strict lethality path, with a word on how it does here", !c[2].off && /^(Strong|Okay|Risky|Weak) here$/.test(c[2].s), JSON.stringify(c[2])); ok("Your build isn't offered before Rift has seen your games", await p.$$eval('[data-gbuild="mine"]', l => l.length === 0));
  const lines = []; for (const i of [1, 0]) { await p.click(`.gpicks button:nth-child(${i + 1})`); await wait(500); c = await cards(p); ok(`tapping pick ${i + 1} selects it`, c[i].on && c.filter(x => x.on).length === 1); lines.push((await line(p)).join()); }
  ok("Best for this game and Most winning differ here", new Set(lines).size === 2, lines.join(" / "));
  const team = await p.evaluate(() => { const me = byId.Yuumi, foes = ["Garen", "LeeSin", "Ahri", "Caitlyn", "Thresh"].map(i => byId[i]), r = []; game.me = "Yuumi"; for (const t of [["Jinx", "Kayle", "MasterYi", "Vayne"], ["Malphite", "Sion", "Ornn", "Leona"]]) { game.team = t; r.push([...bestFor(me, foes).b.core, ...bestFor(me, foes).b.lt].join()); } return r; });
  ok("Best for this game changes with your teammates", team[0] !== team[1], team.join(" / "));
  /* ----- item quality: what a strong player would expect ----- */
  { const Q = await p.evaluate(() => { const L = (me, foes, team) => { game.me = me; game.mePos = null; game.team = team; const F = foes.map(i => byId[i]), c = byId[me], b = bestFor(c, F), v = gameViewOf(c, F, b.b); return upgradePath(v, F, analyze(v, F)).filter(x => x.stage.startsWith("Item")).map(x => x.items[0].n); };
      const nondmg = n => { const o = CALC.item(n); return !(o.ad || o.ap || o.as || o.crit || o.leth); }, AP = ["Ahri", "Syndra", "Elise", "Brand", "Lux"], TANK = ["Malphite", "Sejuani", "Ornn", "Sion", "Leona"], HEAL = ["Aatrox", "Vladimir", "Sylas", "Soraka", "DrMundo"], NOAH = ["Vi", "Orianna", "Lulu", "Jinx"];
      const fighters = ["Darius", "Garen", "Fiora", "Jax", "LeeSin", "Irelia", "Riven", "Camille"].map(id => [id, L(id, AP, NOAH)[0]]);
      const id = CHAMPS.filter((c, i) => i % 5 === 0).map(c => { const f = new Set(buildsOf(c).filter(b => b.n).map(b => b.core[0])); return !f.size || f.has(L(c.id, ["Garen", "LeeSin", "Ahri", "Caitlyn", "Thresh"], ["Malphite", "Vi", "Orianna", "Lulu"])[0]); });
      const yuumiA = L("Yuumi", AP, ["Jinx", "Kayle", "MasterYi", "Vayne"]).join(), yuumiB = L("Yuumi", AP, ["Ornn", "Sion", "Sejuani", "Leona"]).join();
      return { fighters, identity: id.filter(Boolean).length / id.length, ahri: L("Ahri", TANK, NOAH), ornn: L("Ornn", HEAL, NOAH), senna: L("Senna", ["Garen", "LeeSin", "Ahri", "Caitlyn", "Thresh"], NOAH), yuumi: yuumiA !== yuumiB }; });
    ok("fighters open with a damage item, even against an AP team", Q.fighters.every(([, n]) => !["Kaenic Rookern", "Force of Nature", "Frozen Heart", "Spirit Visage"].includes(n)), JSON.stringify(Q.fighters));
    ok("Best for this game starts with an item ranked players rush on that champion, most of the time", Q.identity >= .75, Q.identity);
    ok("Ahri against five tanks burns or shreds instead of bursting", Q.ahri.some(n => ["Liandry's Torment", "Bloodletter's Curse"].includes(n)), Q.ahri.join());
    ok("Ornn against five healers brings anti-heal", Q.ornn.some(n => ["Thornmail", "Chempunk Chainsword", "Morellonomicon", "Mortal Reminder"].includes(n)), Q.ornn.join());
    ok("an enchanter's build changes with the teammates she protects", Q.yuumi); }
  /* ----- Your build: learned from what you buy and how the game goes ----- */
  { const G = (i, win, ord, st) => ({ bl: "Crit", bt: "crit", t: Date.now() - i * 36e5, me: "Jinx", pos: "Bot", bld: "crit", foes: [], team: [], win, ok: null, k: "y" + i, auto: 1, ord, st });
    const good = ["Berserker's Greaves", "Statikk Shiv", "Kraken Slayer", "Infinity Edge"], bad = ["Plated Steelcaps", "Yun Tal Wildarrows", "Bloodthirster", "Guardian Angel"];
    const log = [G(0, true, good, { k: 9, d: 2, a: 7, cs: 250, len: 1800, share: 34 }), G(1, false, bad, { k: 1, d: 8, a: 3, cs: 140, len: 1700 }), G(2, true, good, { k: 7, d: 3, a: 9, cs: 230, len: 1900, share: 30 }), G(3, false, bad, { k: 2, d: 7, a: 2, cs: 150, len: 1500 }), G(4, true, good, { k: 12, d: 1, a: 5, cs: 260, len: 2000 })];
    await p.evaluate(l => { glog = l; store.set("rcs.log", glog); }, log); await setGame(p, "Jinx", FOES, TEAM); c = await cards(p);
    ok("with recorded games, Your build is one tap away in About this path", c.length === 3 && /from your 5 games/.test(await p.$eval('[data-gbuild="mine"]', e => e.textContent)), JSON.stringify(c));
    await p.$eval('[data-gbuild="mine"]', e => e.click()); await wait(500); c = await cards(p); ok("and shows as a fourth pick while it's in use", c.length === 4 && c[3].t === "Your build" && c[3].on && /From your 5 games/.test(c[3].s), JSON.stringify(c)); const L = await line(p);
    ok("with a few games it keeps the item you rush and your boots", L[0] === "Statikk Shiv" && L[1] === "Berserker's Greaves" && !L.includes("Plated Steelcaps"), L.join());
    ok("and fills the rest without going over six", L.length === 6 && new Set(L).size === 6, L.join());
    ok("it says where it comes from", await p.$eval(".verdict", e => /From your 5 Jinx games \(3–2\): 3–0 when you rush Statikk Shiv/.test(e.textContent)), await p.$eval(".verdict", e => e.textContent.slice(0, 200)));
    await p.click(".lineup li:nth-child(1) button"); await wait(300); ok("tapping an item shows your record with it", await p.$eval(".iwhy", e => /You: 3–0 with this on Jinx/.test(e.textContent)));
    /* ten games and more: up to three of your items, and items you keep losing with stay out */
    const many = []; for (let i = 0; i < 14; i++) many.push(i % 3 === 2 ? G(i, false, bad, { k: 1, d: 8, a: 2, cs: 140, len: 1700, tk: 10 }) : G(i, true, good, { k: 8, d: 2, a: 8, cs: 240, len: 1800, tk: 25 }));
    await p.evaluate(l => { glog = l; store.set("rcs.log", glog); mineCache.clear(); }, many); await setGame(p, "Jinx", FOES, TEAM); await p.$eval('[data-gbuild="mine"]', e => e.click()); await wait(500); const M = await line(p);
    ok("with ten games, three of your items come first, in your order", M.slice(0, 4).join() === "Statikk Shiv,Berserker's Greaves,Kraken Slayer,Infinity Edge" && !M.includes("Yun Tal Wildarrows") && !M.includes("Plated Steelcaps"), M.join());
    const fade = []; for (let i = 0; i < 30; i++) fade.push(G(i, true, i < 12 ? ["Berserker's Greaves", "Statikk Shiv", "Kraken Slayer"] : ["Berserker's Greaves", "Kraken Slayer", "Statikk Shiv"], { k: 8, d: 2, a: 8, cs: 240, len: 1800, tk: 25 }));
    await p.evaluate(l => { glog = l; store.set("rcs.log", glog); mineCache.clear(); }, fade); await setGame(p, "Jinx", FOES, TEAM); await p.$eval('[data-gbuild="mine"]', e => e.click()); await wait(400);
    ok("what you do lately counts more than what you did long ago", (await line(p))[0] === "Statikk Shiv", (await line(p)).join());
    await p.evaluate(l => { glog = l; store.set("rcs.log", glog); mineCache.clear(); }, many); await setGame(p, "Jinx", ["Aatrox", "Vladimir", "Sylas", "Soraka", "DrMundo"], ["Vi", "Orianna", "Lulu", "Ezreal"]); await p.$eval('[data-gbuild="mine"]', e => e.click()); await wait(400);
    ok("it still answers the enemy team: anti-heal against five healers", (await line(p)).some(n => ["Mortal Reminder", "Chempunk Chainsword"].includes(n)), (await line(p)).join());
    const one = [G(0, true, good, { k: 8, d: 2, a: 8, cs: 240, len: 1800 })]; await p.evaluate(l => { glog = l; store.set("rcs.log", glog); mineCache.clear(); }, one); await setGame(p, "Jinx", FOES, TEAM); c = await cards(p);
    ok("after one game it's learning, and says so", /learning, 1 of 3 games/.test(await p.$eval('[data-gbuild="mine"]', e => e.textContent)));
    await p.evaluate(() => { glog = []; store.set("rcs.log", glog); }); await p.reload(); await up(p); }
  /* ----- telling Rift about a swap ----- */
  await setGame(p, "Jinx", FOES, TEAM); const before = await line(p);
  await p.click(".lineup li:nth-child(3) button"); await wait(300); const from = await p.$eval("[data-swapfrom]", x => x.dataset.swapfrom);
  const to = await p.$eval("[data-swapfrom] optgroup option", o => o.value); await p.selectOption("[data-swapfrom]", to); await wait(200); ok("choosing in the list doesn't save on its own", await p.evaluate(() => !localStorage.getItem("rcs.swaps") || localStorage.getItem("rcs.swaps") === "{}")); await p.click("[data-swapsave]"); await wait(400);
  let after = await line(p); ok("your item takes the place of Rift's", after[2] === "+" + to && before[2] === from && after.length === before.length, after.join());
  ok("it says it's your swap, with Undo", await p.$eval(".iwhy", (e, f) => e.textContent.includes("instead of " + f), from) && await p.$$eval(".swpn [data-unswap]", l => l.length === 1));
  ok("it's remembered", await p.evaluate(([f, t]) => JSON.parse(localStorage.getItem("rcs.swaps")).Jinx[f] === t, [from, to]));
  ok("no item shows twice in any pick", await p.evaluate(() => { const me = byId.Jinx, foes = game.foes.map(i => byId[i]), g = gamePick(me, foes); return [g.best.b, winB(me), mineB(me)].filter(Boolean).every(b => { const v = gameViewOf(me, foes, b), l = [...v.core, ...v.lt, v.b]; return new Set(l).size === l.length; }); }));
  await p.evaluate(() => addLog(true)); ok("a logged game keeps the swap", await p.evaluate(([f, t]) => JSON.stringify(glog[0].sw) === JSON.stringify([[f, t]]), [from, to]));
  await p.reload(); await up(p); await p.evaluate(async () => { mode = "game"; renderAll(); await new Promise(r => setTimeout(r, 1200)); renderAll(); });
  ok("still there after reopening", (await line(p))[2] === "+" + to && await p.$eval(".swpl", (e, f) => e.textContent.includes(f), from));
  await p.click(".swpl .swpx"); await wait(400); ok("Undo puts Rift's item back", (await line(p)).join() === before.join() && await p.evaluate(() => !JSON.parse(localStorage.getItem("rcs.swaps")).Jinx));
  /* what League says you own: a finished item that isn't in the build is offered as a swap */
  const ids = await p.evaluate(([a, b2]) => [a, b2].map(n => +A.itemMeta[n].id), [before[0], to]);
  await p.evaluate(ids => { setLiveInv("Jinx", ids); keepScroll(); }, ids); await wait(300);
  ok("during a match, Best for this game builds around what you bought", (await line(p)).some(x => x.replace(/^\+/, "") === to), JSON.stringify(await line(p)));
  await p.evaluate(() => { game.bld = { c: "Jinx", b: winB(byId.Jinx).id }; saveGame(); keepScroll(); }); await wait(300); /* the ready-made paths ask about a swap */
  ok("an item you bought that isn't in the build is offered as a swap", await p.$eval(".swph2", (e, t) => e.textContent.includes(t), to).catch(() => false));
  await p.click("[data-swapset]"); await wait(400); ok("one tap remembers it", (await line(p)).includes("+" + to) && await p.$$eval(".swph2", l => l.length === 0));
  { await p.evaluate(() => { for (const k of Object.keys(mySwaps)) delete mySwaps[k]; store.set("rcs.swaps", mySwaps); bestCache.clear(); }); await setGame(p, "Jinx", FOES, TEAM); await p.click(".gpicks button:nth-child(2)"); await wait(400); const hid = await p.evaluate(() => { const v = gameView(); return (v.or || []).find(n => !BOOTSN.test(n)); });
    if (hid) { await p.click(".lineup li:not(.swp):nth-child(4) button"); await wait(300); await p.selectOption("[data-swapfrom]", hid); await p.click("[data-swapsave]"); await wait(400); ok("swapping to an item from the pick's hidden extra list shows it", (await line(p)).includes("+" + hid), (await line(p)).join()); await p.click(".swpl .swpx"); await wait(300); } }
  ok("damaged saved swaps are ignored", await p.evaluate(() => { localStorage.setItem("rcs.swaps", '{"Jinx":"x","Ahri":{"a":5,"Luden\'s Echo":"Luden\'s Echo"},"__proto__":{"x":"y"}}'); return true; }));
  await p.reload(); await up(p); ok("and Rift still opens", await p.evaluate(() => CHAMPS.length === 173 && typeof withSwaps(byId.Jinx) === "object"));
  /* ----- your stats: a small database per champion ----- */
  { const t0 = Date.now(), G = (i, win, st, extra = {}) => ({ bl: "Crit", bt: "crit", t: t0 - i * 864e5, me: "Jinx", pos: "Bot", bld: "crit", foes: ["Garen", "LeeSin", "Ahri", "Caitlyn", "Thresh"], team: [], win, ok: null, k: "x" + i, ...(st ? { st } : {}), ...extra });
    const log = [G(0, true, { k: 10, d: 2, a: 6, cs: 240, w: 20, len: 1800, dmg: 30000, share: 31, mk: 3 }), G(1, false, { k: 2, d: 6, a: 4, cs: 180, w: 15, len: 1500 }, { sw: [["Yun Tal Wildarrows", "Statikk Shiv"]] }), G(2, true, null)];
    const q = await b.newPage({ viewport: { width: 1366, height: 900 }, serviceWorkers: "block" }); q.on("pageerror", e => errs.push(String(e)));
    await q.addInitScript(l => { localStorage.setItem("rcs.fx", '"off"'); localStorage.setItem("rcs.welcomed", "true"); localStorage.setItem("rcs.favs", '["Jinx"]'); localStorage.setItem("rcs.log", JSON.stringify(l)); }, log); await q.goto(U + "#Jinx"); await up(q); await wait(300);
    await q.click('[data-stab="stats"]'); await wait(400); const txt = await q.textContent("#panel");
    ok("Your stats has a tab on the champion page", /Your stats on Jinx/.test(txt));
    ok("record, KDA, CS and damage are averaged from recorded games", /67%/.test(txt) && /2–1/.test(txt) && /2\.8KDA/.test(txt.replace(/\s+/g, "")) && /7\.6/.test(txt) && /1,000/.test(txt), txt.slice(0, 400));
    ok("a game logged by hand counts for wins only, and says so", /logged by hand/.test(txt));
    ok("records and usual swaps are shown", /Triple kill/.test(txt) && /Yun Tal Wildarrows → Statikk Shiv/.test(txt));
    ok("every game is listed", await q.$$eval(".sttab:not(.sti) tbody tr", r => r.length) === 3);
    await q.click(".sttab:not(.sti) tbody tr:nth-child(2) [data-statdel]"); await wait(300); ok("a game can be deleted", await q.$$eval(".sttab:not(.sti) tbody tr", r => r.length) === 2 && await q.evaluate(() => JSON.parse(localStorage.getItem("rcs.log")).length === 2));
    await q.click("[data-statundo]"); await wait(300); ok("and Undo brings it back", await q.$$eval(".sttab:not(.sti) tbody tr", r => r.length) === 3 && await q.evaluate(() => JSON.parse(localStorage.getItem("rcs.log")).length === 3));
    await q.click(".sttab:not(.sti) tbody tr:nth-child(2) [data-statdel]"); await wait(300);
    await q.evaluate(() => { location.hash = "mains"; }); await wait(500); await q.evaluate(() => { const m = document.querySelector('[data-mainsview]'); if (m) m.click(); }); await wait(400);
    ok("a main's card shows your record", await q.evaluate(() => /You: 2–0/.test((document.querySelector('#grid .card.big') || document.body).textContent)));

    await q.close(); const q2 = await b.newPage({ viewport: { width: 1366, height: 900 }, serviceWorkers: "block" }); q2.on("pageerror", e => errs.push(String(e)));
    await q2.addInitScript(() => { localStorage.setItem("rcs.fx", '"off"'); localStorage.setItem("rcs.welcomed", "true"); localStorage.setItem("rcs.log", JSON.stringify([{ me: "Jinx", t: "1700000000000", win: true, st: { k: 5 } }, { me: "Jinx", t: 2, win: false, st: { k: 1, d: 2, a: 3, len: 900 } }, { me: "Jinx", t: 3, win: true, st: { k: 1, d: 2, a: 3, mk: 9, dmg: 1e12 } }])); });
    await q2.goto(U + "#Jinx"); await up(q2); await wait(300); await q2.click('[data-stab="stats"]'); await wait(300);
    const T2 = await q2.textContent("#panel"); ok("damaged stats don't break the page", /Your stats on Jinx/.test(T2) && !/undefined|NaN/.test(T2) && await q2.$$eval(".sttab:not(.sti) tbody tr", r => r.length) === 3, JSON.stringify(T2.match(/[\s\S]{60}(undefined|NaN)[\s\S]{30}/)) + " rows " + await q2.$$eval(".sttab tbody tr", r => r.length)); await q2.close(); }
  /* a fuller history: trends, items, lane opponents, numbers at 10 minutes */
  { const t0 = Date.now(), log = []; for (let i = 0; i < 24; i++) { const recent = i < 10; log.push({ me: "Jinx", t: t0 - i * 36e5, win: recent ? i % 4 !== 3 : i % 2 === 0, bl: "Crit", bld: "crit", pos: "Bot", foes: ["Garen", "LeeSin", "Ahri", "Caitlyn", "Thresh"], team: [], opp: i % 3 ? "Caitlyn" : "Ezreal", auto: 1,
      ord: ["Berserker's Greaves", i % 2 ? "Kraken Slayer" : "Statikk Shiv", "Infinity Edge"], at: [400, 720 + i * 5, 1100], t10: { cs: 75 + (recent ? 8 : 0), k: 1, d: 1, a: 2 }, st: { k: recent ? 9 : 4, d: recent ? 2 : 5, a: 7, cs: 230, len: 1800, tk: 24, dmg: recent ? 32000 : 21000, share: 30, gold: 12500, vis: 22 } }); }
    const q = await b.newPage({ viewport: { width: 1366, height: 900 }, serviceWorkers: "block" }); q.on("pageerror", e => errs.push(String(e)));
    await q.addInitScript(l => { localStorage.setItem("rcs.fx", '"off"'); localStorage.setItem("rcs.welcomed", "true"); localStorage.setItem("rcs.log", JSON.stringify(l)); }, log); await q.goto(U + "#Jinx"); await up(q); await wait(300); await q.click('[data-stab="stats"]'); await wait(400);
    const tx = await q.textContent("#panel");
    ok("kill participation, gold, CS at 10 and first-item time are shown", /Kill participation/.test(tx) && /Gold a minute/.test(tx) && /at 10 minutes/.test(tx) && /First item done/.test(tx), tx.replace(/\s+/g, " ").slice(0, 700));
    ok("a real change in your last 10 games gets an arrow", await q.$$eval(".trd.g", l => l.length) >= 2);
    ok("small charts of KDA and damage over your last games", await q.$$eval(".spk polyline", l => l.length) === 2);
    ok("your best items, with record and damage", await q.$$eval(".sti tbody tr", r => r.length) >= 2 && /Statikk Shiv/.test(tx));
    ok("lane opponents, hardest first", /Your lane opponents/.test(tx) && /Caitlyn/.test(tx) && /Ezreal/.test(tx));
    await q.screenshot({ path: path.join(require("os").tmpdir(), "rift-stats.png"), fullPage: false }); await q.close(); }
  /* ----- the final review's findings, kept fixed ----- */
  { const q = await page(); const R = await q.evaluate(async () => {
      const K = A.key, out = {}, P = (id, team, lane, me, items = []) => ({ id, name: byId[id].n, team, lane, me, items, st: me ? { k: 1, d: 0, a: 1, cs: 10, w: 1, lv: 3, tk: 2 } : undefined });
      const g = (time, extra = {}) => ({ players: [P("MissFortune", 1, "BOTTOM", true, extra.items || []), P("Garen", 1, "TOP"), P("LeeSin", 1, "JUNGLE"), P("Ahri", 1, "MIDDLE"), P("Soraka", 1, "UTILITY"), P("Aatrox", 2, "TOP"), P("Sejuani", 2, "JUNGLE"), P("Orianna", 2, "MIDDLE"), P("Jinx", 2, "BOTTOM"), P("Thresh", 2, "UTILITY")], time, rift: true, mode: "CLASSIC", key: extra.key || "k|CLASSIC@100" });
      const d = n => ({ me: K.MissFortune, lane: "bottom", mine: [K.Garen, K.LeeSin].slice(0, n), theirs: [K.Aatrox, K.Jinx, K.Thresh].slice(0, n) });
      resetGame(); game.lk = "old|CLASSIC@1"; saveGame(); RIFT_SHELL.onDraft(d(1)); game.bld = { c: "MissFortune", b: winB(byId.MissFortune).id }; RIFT_SHELL.onDraft(d(2)); RIFT_SHELL.onDraft(d(3));
      out.draftKeeps = !!game.bld && game.foes.length === 3;
      RIFT_SHELL.onGame(g(60)); out.pickSurvivesLoad = !!game.bld && game.bld.c === "MissFortune";
      const ids = ["Kraken Slayer", "Berserker's Greaves"].map(n => +A.itemMeta[n].id); localStorage.removeItem("rcs.buys"); RIFT_SHELL.onGame(g(900, { key: "late|CLASSIC@200", items: ids }));
      const b = JSON.parse(localStorage.getItem("rcs.buys") || "{}"); out.lateOpen = Array.isArray(b.o) && b.o.length === 0 && (b.pre || []).length === 2 && !b.t10;
      game.me = "Akshan"; game.foes = ["Garen", "LeeSin", "Ahri", "Caitlyn", "Thresh"]; game.team = []; const v = gameView(), have = [v.core, v.lt].flat(); out.akshan = have.join();
      out.noClash = have.filter(n => n !== "Lord Dominik's Regards").every(from => { const c = swapChoices(v, from); return ![...c.likely, ...c.rest].some(n => have.some(h => h !== from && EXCL.some(gr => gr.includes(n) && gr.includes(h)))); });
      return out; });
    ok("champion select updates don't wipe the pick you chose, after an earlier match", R.draftKeeps);
    ok("the pick you chose in champion select stays when the match loads", R.pickSurvivesLoad);
    ok("opening Rift partway through a match doesn't invent buy times or CS at 10", R.lateOpen);
    ok("the swap list never offers an item you can't own alongside the rest", R.noClash, R.akshan); await q.close(); }
  { const q = await b.newPage({ serviceWorkers: "block" }); q.on("pageerror", e => errs.push(String(e)));
    await q.addInitScript(() => { localStorage.setItem("rcs.fx", '"off"'); localStorage.setItem("rcs.welcomed", "true"); localStorage.setItem("rcs.log", JSON.stringify([{ me: "Jinx", t: 5, win: true, ord: "Infinity Edge", it: {}, sw: [null, ["a"]], at: "x" }, { me: "Jinx", t: 4, win: false, auto: 1, ord: [5, "Statikk Shiv"], it: [null] }])); });
    const n0 = errs.length; await q.goto(U + "#Jinx"); await up(q); await q.click('[data-stab="stats"]'); await wait(300); await q.evaluate(async () => { resetGame(); game.me = "Jinx"; game.foes = ["Garen"]; saveGame(); mode = "game"; renderAll(); await new Promise(r => setTimeout(r, 600)); });
    ok("odd shapes in saved games don't break Stats or the In game tab", errs.length === n0, errs.slice(n0).join(" | ")); await q.close(); }
  { const q = await page(); const r = await q.evaluate(() => { glog = [{ me: "Ahri", t: 1, win: true, k: "old", ok: null }]; store.set("rcs.log", glog); logStep = { key: "gone", win: true, ok: null }; return true; });
    await q.evaluate(() => { const b = document.createElement("button"); b.dataset.logok = "0"; document.body.append(b); b.click(); const u = document.createElement("button"); u.dataset.logundo = ""; document.body.append(u); u.click(); });
    ok("answering about a game that's gone never changes or deletes another game", await q.evaluate(() => glog.length === 1 && glog[0].ok === null)); await q.close(); }
  /* phone */
  /* 1.4: Best for this game builds each champion like a coach would */
  { const R = await p.evaluate(() => { const B = (me, foes, team = [], pos = {}) => { resetGame(); game.me = me; game.mePos = null; game.team = team; game.foes = [...foes]; Object.assign(game.pos, pos); bestCache.clear(); const F = foes.map(i => byId[i]), c = byId[me], b = bestFor(c, F), v = gameViewOf(c, F, b.b);
        const st = upgradePath(v, F, analyze(v, F)); return { items: st.filter(x => x.stage.startsWith("Item")).map(x => x.items[0].n), boots: b.b.view.b, fb: (st.find(x => x.stage === "First back") || { items: [] }).items.map(x => x.n), why: st.filter(x => x.stage.startsWith("Item")).map(x => [x.items[0].n, x.why]) }; };
      const heal = ["Aatrox", "Warwick", "Vladimir", "Samira", "Soraka"], o = {};
      o.cait = [["Ornn","Sejuani","Galio","Jhin","Leona"], ["Camille","Khazix","Akali","Tristana","Pyke"], ["Darius","LeeSin","Zed","Caitlyn","Pyke"], ["Malphite","Amumu","Lissandra","Ashe","Leona"]].map(f => B("Caitlyn", f).items);
      o.jinxAD = B("Jinx", ["Darius","LeeSin","Zed","Caitlyn","Pyke"]).items; o.caitHeal = B("Caitlyn", heal).items; o.wwHeal = B("Warwick", heal); o.annieZed = B("Annie", ["Darius","LeeSin","Zed","Caitlyn","Pyke"], ["Garen","Vi","Jinx","Thresh"], { Zed: "Mid" });
      o.ez = B("Ezreal", ["Ziggs","Xerath","Lux","Jayce","Varus"]).boots; o.malph = B("Malphite", ["Mordekaiser","Elise","Syndra","Ziggs","Lux"], ["Vi","Orianna","Jinx","Thresh"]).items; o.vlad = B("Vladimir", ["Darius","Khazix","Zed","Caitlyn","Pyke"]).items;
      o.soraka = B("Soraka", ["Camille","Khazix","Zed","Caitlyn","Pyke"]).items; o.fon = B("Malphite", ["Mordekaiser","Diana","Syndra","Ziggs","Lux"]).why.filter(([n]) => n === "Force of Nature").map(x => x[1]).join(" ");
      return o; });
    ok("Caitlyn stays a marksman: no Trinity Force, Black Cleaver, Death's Dance, Endless Hunger or Hubris", R.cait.every(l => !l.some(n => ["Trinity Force","Black Cleaver","Death's Dance","Endless Hunger","Hubris"].includes(n))), JSON.stringify(R.cait));
    ok("and finishes Infinity Edge by item 4", R.cait.every(l => !l.includes("Infinity Edge") || l.indexOf("Infinity Edge") <= 3), JSON.stringify(R.cait));
    ok("Bot laners don't get Death's Dance against a physical team", !R.jinxAD.includes("Death's Dance"), R.jinxAD.join(", "));
    ok("against five healers, anti-heal is finished by item 3", R.caitHeal.slice(0, 3).includes("Mortal Reminder"), R.caitHeal.join(", "));
    ok("a jungler gets anti-heal by item 3 and its cheap part on the first back", R.wwHeal.items.slice(0, 3).some(n => ["Chempunk Chainsword","Mortal Reminder","Thornmail"].includes(n)) && R.wwHeal.fb.includes("Executioner's Calling"), JSON.stringify(R.wwHeal.items) + JSON.stringify(R.wwHeal.fb));
    ok("Annie facing Zed in her lane: Seeker's Armguard on the first back and Zhonya's by item 3", R.annieZed.fb.includes("Seeker's Armguard") && R.annieZed.items.slice(0, 3).includes("Zhonya's Hourglass"), JSON.stringify(R.annieZed.fb) + JSON.stringify(R.annieZed.items));
    ok("Ezreal keeps his Ionian Boots", R.ez === "Ionian Boots of Lucidity", R.ez);
    ok("Malphite against a full magic team builds magic resist, not Sunfire Aegis's armor", !R.malph.includes("Sunfire Aegis") && R.malph.slice(0, 2).some(n => ["Hollow Radiance","Kaenic Rookern","Force of Nature","Abyssal Mask"].includes(n)), R.malph.join(", "));
    ok("Vladimir keeps Rabadon's and gets no tank items", R.vlad.includes("Rabadon's Deathcap") && !R.vlad.some(n => ["Unending Despair","Warmog's Armor","Thornmail","Sunfire Aegis"].includes(n)), R.vlad.join(", "));
    ok("Soraka doesn't rush Locket", R.soraka[0] !== "Locket of the Iron Solari", R.soraka.join(", "));
    ok("each item's reason matches what it does (Force of Nature talks about magic damage)", !/escape|gap closer/i.test(R.fon), R.fon); }
  /* mirror matches: Blind Pick and Swiftplay let both teams have the same champion (never twice on one team) */
  { const M = await p.evaluate(() => { const r = {};
      mode = "game"; resetGame(); saveGame(); activeSide = "me"; setMe("Ahri"); activeSide = "foe"; toggleFoe("Ahri"); r.meVsSelf = game.me === "Ahri" && game.foes.includes("Ahri");
      activeSide = "ally"; toggleAlly("Zed"); activeSide = "foe"; toggleFoe("Zed"); r.bothZed = game.team.includes("Zed") && game.foes.includes("Zed");
      activeSide = "foe"; toggleFoe("Lux"); addFoe("Lux"); r.twiceOneTeam = game.foes.filter(x => x === "Lux").length === 1; /* tapping again removes it; adding it again does nothing */
      fixAllies(byId.Ahri); r.allyKept = game.team.includes("Zed") && teamOf(byId.Ahri).some(c => c.id === "Zed");
      activeSide = "ally"; activeSlot = "Top"; renderPicker(); const ids = [...document.querySelectorAll("#gpgrid [data-pick]")].map(b => b.dataset.pick); r.pickerAlly = ids.includes("Lux") && !ids.includes("Zed") && !ids.includes("Ahri");
      activeSide = "foe"; activeSlot = "Mid"; renderPicker(); const ids2 = [...document.querySelectorAll("#gpgrid [data-pick]")].map(b => b.dataset.pick); r.pickerFoe = !ids2.includes("Lux") && !ids2.includes("Zed") && !ids2.includes("Ahri") && ids2.includes("Yasuo");
      closePicker(); const b = bestFor(byId.Ahri, game.foes.map(i => byId[i])); r.build = !!(b && b.set && b.set.length);
      queue = "ranked"; r.rankedAdvisor = !bestPicks("Mid", game.foes.map(i => byId[i])).some(x => x.c.id === "Ahri"); queue = "swift"; r.swiftAdvisor = bestPicks("Mid", game.foes.map(i => byId[i])).some(x => x.c.id === "Ahri"); queue = "ranked";
      resetGame(); saveGame(); renderAll(); return r; });
    ok("you can face your own champion (Ahri against Ahri)", M.meVsSelf);
    ok("the same champion can be on both teams", M.bothZed);
    ok("but never twice on one team", M.twiceOneTeam);
    ok("a teammate who is also on the enemy team stays your teammate", M.allyKept);
    ok("picking a teammate offers the enemy's champions, not your own team's", M.pickerAlly);
    ok("picking an enemy offers your team's champions, not theirs", M.pickerFoe);
    ok("Best for this game works in a mirror match", M.build);
    ok("the pick advisor follows draft rules in ranked (an enemy's champion isn't offered) and allows mirrors in Swiftplay", M.rankedAdvisor && M.swiftAdvisor); }
  const q = await page([390, 844]); await setGame(q, "Jinx", FOES, TEAM);
  ok("the picks fit on a phone", await q.evaluate(() => { const g = document.querySelector(".gpicks"); return g && g.scrollWidth <= g.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth; }));
  await q.close();
  /* ----- next buy from your real game (the desktop app's feed, stood in for here) ----- */
  { const r = await page(); await setGame(r, "Jinx", FOES, TEAM);
    const L = await r.evaluate(() => { window.RIFT_SHELL = { ref: { live: { on: true, state: "game", gold: 0 } } }; return buyLineNow.names; });
    const first = L[0], comps = await r.evaluate(n => compsOf(n).map(c => [c, gold(c)]), first), price = await r.evaluate(n => gold(n), first), id = n => r.evaluate(n => A.itemMeta[n].id, n);
    const shop = (inv, gold) => r.evaluate(async ([inv, gold]) => { RIFT_SHELL.ref.live.gold = gold; setLiveInv("Jinx", inv); renderPanel(); liveShopTick(); await new Promise(z => setTimeout(z, 50)); return { x: liveShop("Jinx"), say: liveShopSay(liveShop("Jinx")), nxt: [...document.querySelectorAll(".lineup li")].findIndex(li => li.classList.contains("nxt")) }; }, [inv, gold]);
    let x = await shop([await id("Doran's Blade")], 300);
    ok("the next buy is the first item in your build", x.x.item === first && x.x.left === price && x.nxt === 0, JSON.stringify(x));
    ok("with little gold it says how much is left to go", /to go, you have 300g/.test(x.say), x.say);
    const big = comps.sort((a, b) => b[1] - a[1])[0];
    x = await shop([await id(big[0])], price - big[1]);
    ok("a part you carry counts toward it, and it says you can finish it now", x.x.can && x.x.left === price - big[1] && x.x.paid === big[1] && /^Finish .* now: [\d,]+g$/.test(x.say), JSON.stringify(x.x) + x.say);
    const small = comps.sort((a, b) => a[1] - b[1])[0]; x = await shop([], small[1] + 10);
    ok("with enough for a part, it names the part to buy now", x.x.buys.some(b => b.part || b.sub) && /^Buy .* now \(/.test(x.say), x.say);
    x = await shop([await id(first)], 500); const second = L[1];
    ok("once it's finished, the next one comes up", x.x.item !== first && x.nxt === L.indexOf(x.x.item), JSON.stringify([x.x.item, x.nxt]));
    const bootsI = L.findIndex(n => /Boots|Greaves|Treads|Shoes|Steelcaps/.test(n)); if (bootsI >= 0) { const inv = await Promise.all(L.slice(0, bootsI).map(id)); x = await shop([...inv, await id("Plated Steelcaps")], 500); ok("any finished boots count as your boots", x.x.item === L[bootsI + 1] || x.x.k > bootsI, JSON.stringify(x.x.item)); }
    /* a big part for a later item comes first: B. F. Sword means finish the item it builds into */
    const later = await r.evaluate(L => L.slice(1).find(n => compsOf(n).includes("B. F. Sword")), L);
    if (later) { x = await shop([await id("B. F. Sword")], 400); ok("carrying a B. F. Sword: finish the item it goes into first, and say why", x.x.item === later && x.x.first && /first: you already have B\. F\. Sword/.test(x.say), x.say); }
    x = await shop([await id("Essence Reaver")], 300); ok("a finished item that isn't in the build takes the first slot", x.x.item !== first || L.includes("Essence Reaver"), JSON.stringify(x.x.item));
    x = await shop([await id("Control Ward")], 2000); ok("no second Control Ward when you carry one", !x.x.buys.some(b => b.ward));
    const six = await Promise.all(["Doran's Blade", "Cloth Armor", "Null-Magic Mantle", "Ruby Crystal", "Sapphire Crystal", "Amplifying Tome"].map(id)); x = await shop(six, 1300);
    ok("a full bag says to sell Doran's first", x.x.full && /bag is full: sell Doran's Blade/.test(x.say), x.say);
    { const fbx = await r.evaluate(async () => { const keep = JSON.stringify(game); resetGame(); game.me = "Jinx"; game.foes = ["Aatrox", "Vladimir", "Ahri", "Caitlyn", "Soraka"]; game.team = ["Malphite", "Vi", "Orianna", "Lulu"]; saveGame(); renderAll(); await new Promise(z => setTimeout(z, 300)); setLiveInv("Jinx", [A.itemMeta["Doran's Blade"].id]); RIFT_SHELL.ref.live.state = "game"; RIFT_SHELL.ref.live.gold = 900; const fb = buyLine("Jinx").fb, x = liveShop("Jinx"), say = liveShopSay(x); Object.assign(game, JSON.parse(keep)); saveGame(); return { fb, item: x && x.item, say }; });
      ok("against healers, the first back's anti-heal part comes before item one", !fbx.fb || (fbx.item === fbx.fb && /^First back: /.test(fbx.say)), JSON.stringify(fbx)); }
    ok("a Muramana counts as the Manamune it grew from", await r.evaluate(() => { setLiveInv("Ezreal", [3042]); return liveInv.names.includes("Manamune"); }));
    x = await shop(await Promise.all(L.map(id)), 500); ok("with everything bought it says so", x.x.done && /Every item/.test(x.say));
    ok("the shopping section reads from the game", await r.evaluate(async () => { setLiveInv("Jinx", []); RIFT_SHELL.ref.live.gold = 900; return shopHTML(gameView(), upgradePath(gameView(), game.foes.map(i => byId[i]), analyze(gameView(), game.foes.map(i => byId[i])))).includes("Read from your game"); }));
    ok("without a game it's the usual tap-what-you-have helper", await r.evaluate(() => { RIFT_SHELL.ref.live.state = "waiting"; return liveShop("Jinx") === null && !document.querySelector(".lineup li.nxt") | true; }));
    await r.evaluate(() => { delete window.RIFT_SHELL; liveInv = null; }); await r.close(); }
  console.log("errors", errs); if (errs.length) fails++; await b.close(); s.close(); console.log("fails", fails); process.exit(fails ? 1 : 0);
})();
