/* One thing for next game (focus.js) in its three places, and the practice plan's minions step from real games. node test/learn.e2e.js (build first: python3 build/build_web.py) */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..", "web"), SHOTS = process.env.SHOTS; let fails = 0; const ok = (n, v, why = "") => { console.log(v ? "ok  " : "FAIL", n, v ? "" : why); if (!v) fails++; };
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json", ".png": "image/png" };
const wait = ms => new Promise(r => setTimeout(r, ms)), NOW = Date.now(), FOES = ["Garen", "LeeSin", "Ahri", "Caitlyn", "Thresh"];
/* ago: days ago. A usual game: 30 minutes, 4 deaths, 180 minions, 15 of 30 kills, vision 20, first item at 11:00, all a little different */
const G = (ago, st = {}, o = {}) => ({ t: NOW - Math.round(ago * 864e5), me: "Jinx", pos: "Bot", foes: FOES, team: ["Vi"], win: true, ok: null, k: "Jinx," + FOES.join() + (ago || ""), auto: 1, opp: "Caitlyn", ord: ["Infinity Edge"], at: [660], st: st && { k: 7, d: 4, a: 8, cs: 180, tk: 30, vis: 20, len: 1800, gid: 1e9 + Math.round(ago * 100), ...st }, ...o });
const PAST = [[1, 3, 170, 18], [2, 5, 190, 22], [3, 4, 180, 20], [4, 4, 185, 19], [5, 3, 175, 21], [6, 5, 180, 20]].map(([a, d, cs, vis]) => G(a, { d, cs, vis }));
(async () => {
  const s = http.createServer((q, a) => { let u = decodeURIComponent(q.url.split("?")[0]).replace(/^\/rift/, ""); if (u === "/" || u === "") u = "/index.html"; const f = path.join(dir, u); if (!f.startsWith(dir) || !fs.existsSync(f)) { a.statusCode = 404; return a.end(); } a.setHeader("content-type", T[path.extname(f)] || "text/plain"); a.end(fs.readFileSync(f)); });
  await new Promise(r => s.listen(0, r)); const U = `http://localhost:${s.address().port}/rift/`, b = await chromium.launch(), errs = [];
  async function page(log, { vp = [1366, 768], at = "#games", init = {} } = {}){
    const p = await b.newPage({ viewport: { width: vp[0], height: vp[1] }, isMobile: vp[0] < 900, hasTouch: vp[0] < 900, serviceWorkers: "block" }); p.on("pageerror", e => errs.push(String(e))); p.on("console", m => m.type() === "error" && errs.push(m.text()));
    await p.addInitScript(o => { if (localStorage.getItem("seeded")) return; localStorage.setItem("seeded", "1"); for (const [k, v] of Object.entries(o)) localStorage.setItem(k, JSON.stringify(v)); }, { "rcs.fx": "off", "rcs.welcomed": true, "rcs.favs": ["Jinx"], "rcs.log": log, ...init });
    await p.goto(U + at, { timeout: 60000 }); await p.waitForFunction(() => typeof FOCUS !== "undefined" && CHAMPS.length && A && A.itemMeta && LSN && !document.getElementById("intro"), null, { timeout: 60000 }); await wait(300); return p; }
  const shot = async (p, n) => { if (SHOTS) await p.screenshot({ path: path.join(SHOTS, n + ".png") }); };
  const p = await page([G(0, { d: 11 }, { win: false }), ...PAST]);
  const of = (g, rest = PAST) => p.evaluate(([g, rest]) => { const was = glog; glog = cleanLog([g, ...rest]); const o = FOCUS.of(glog[0]); glog = was; return o; }, [g, rest]);
  /* ----- what it picks ----- */
  let o = await of(G(0, { d: 11 })); ok("a game with far more deaths than usual: deaths, with both numbers", o.kind === "work" && o.k === "d" && /You had 11 deaths/.test(o.why) && /usually have about 4/.test(o.why), JSON.stringify(o));
  o = await of(G(0, { cs: 110 })); ok("few minions: minions", o.k === "cs" && /110 minions/.test(o.why) && /about 180/.test(o.why), JSON.stringify(o));
  o = await of(G(0, { k: 1, a: 3 })); ok("few of the team's kills", o.k === "kp" && /13%/.test(o.why) && /50%/.test(o.why), JSON.stringify(o));
  o = await of(G(0, {}, { at: [960] })); ok("a late first item points to the build", o.k === "first" && o.to === "build" && /16:00/.test(o.why) && /11:00/.test(o.why), JSON.stringify(o));
  o = await of(G(0, { d: 1 })); ok("nothing worse: names what went best", o.kind === "best" && o.k === "d" && /You had 1 death\./.test(o.why), JSON.stringify(o));
  o = await of(G(0)); ok("a game like every other one is a steady game", o.kind === "steady", JSON.stringify(o));
  o = await of(G(0, { d: 5 })); ok("one death more than usual isn't worth a word", o.kind === "steady", JSON.stringify(o));
  o = await of(G(0, { d: 11 }), PAST.slice(0, 2)); ok("too few games: a gentle goal, and how many more make it personal", o.kind === "goal" && o.k === "d" && /After 2 more Bot games/.test(o.more), JSON.stringify(o));
  o = await of(G(0, { d: 2 }), PAST.slice(0, 4)); ok("one short of enough: it says the next game", o.kind === "goal" && o.k === "cs" && /From your next Bot game/.test(o.more), JSON.stringify(o));
  o = await of(G(0, { cs: 20, d: 2 }, { me: "Lulu", pos: "Support" }), []); ok("a support's first goal isn't about minions", o.kind === "goal" && o.k === "vis" && !/minion/.test(o.say + o.why), JSON.stringify(o));
  o = await of(G(0, { cs: 5 }, { me: "Lulu", pos: "Support" }), PAST.map(g => ({ ...g, me: "Lulu", pos: "Support" }))); ok("nor is a support's later advice", o.k !== "cs", JSON.stringify(o));
  o = await of(G(0, { d: 11 }), PAST.map(g => ({ ...g, pos: "Mid" }))); ok("games in another lane aren't your usual here", o.kind === "goal", JSON.stringify(o));
  ok("bots and remakes say nothing", await of(G(0, { d: 11 }, { bot: 1 })) === null && await of(G(0, { len: 200 })) === null);
  o = await of(G(0, null, { auto: 0 })); ok("a game logged by hand gets one of that champion's lessons, never a made-up number", o.kind === "lesson" && o.say.length > 5 && !/undefined|NaN/.test(o.say + o.why), JSON.stringify(o));
  o = await of(G(0, { cs: 0, vis: 0, tk: 0 }, { imp: 1, ord: undefined, at: undefined })); ok("an imported game with missing numbers isn't called worse for them", o.kind === "steady" || o.kind === "best", JSON.stringify(o));
  /* ----- Stats page: one row, put away per game ----- */
  ok("the Stats page starts with it", await p.evaluate(() => { const r = document.querySelector("#gamessec .rk > .fo.row"); return !!r && r === r.parentNode.firstElementChild && r.dataset.fok === "work:d"; })); await shot(p, "stats-1366");
  await p.click(".fo.row .fo-x"); await wait(200); ok("× puts it away", !await p.$("#gamessec .fo")); await p.reload(); await p.waitForFunction(() => typeof FOCUS !== "undefined" && CHAMPS.length && LSN && !document.getElementById("intro"), null, { timeout: 60000 }); await wait(400); ok("and it stays away after opening Rift again", !await p.$("#gamessec .fo") && !!await p.$("#gamessec .rk-hero"));
  await p.evaluate(g => { glog.unshift(...cleanLog([g])); store.set("rcs.log", glog); }, { ...G(0, { cs: 100, gid: 5 }), t: NOW + 1000 }); await wait(400); ok("the next game shows its own", await p.evaluate(() => (document.querySelector("#gamessec .fo.row") || { dataset: {} }).dataset.fok) === "work:cs");
  await p.click(".fo.row .fo-go"); await wait(900); ok("its link opens that champion's lessons, with the lane lessons on who you played", await p.evaluate(() => current === "Jinx" && sheetTab === "learn" && lsnVs.Jinx === "Caitlyn" && !!document.querySelector("#panel .lsec")));
  /* ----- the champion's Stats tab, and the card after a game ----- */
  await p.evaluate(() => { sheetTab = "stats"; renderPanel(); document.getElementById("panelWrap").scrollTop = 0; }); await wait(300); ok("the champion's Stats tab has it, without the ×", await p.evaluate(() => { const f = document.querySelector("#panel .fo"); return !!f && !f.querySelector(".fo-x"); })); await shot(p, "champion-1366"); await p.close();
  const now = { me: "Jinx", mePos: "Bot", foes: FOES, team: [], pos: {}, apos: {}, t: NOW };
  for (const vp of [[1366, 768], [390, 844]]) { const n = vp[0], q = await page([G(0, { d: 11 }, { win: false }), ...PAST], { vp });
    await shot(q, "stats-" + n); await q.evaluate(f => { resetGame(); game.me = "Jinx"; game.foes = f; autoSlots(); saveGame(); glog[0].k = gameKey(); store.set("rcs.log", glog); mode = "game"; go("game"); gameSheet = true; gameTab = "build"; renderAll(); }, FOES); await wait(500);
    ok(`${n}: the card after a game starts with it, before the question about the build`, await q.evaluate(() => { const c = document.querySelector("#panel .logc"); return !!c && c.firstElementChild.classList.contains("fo") && !!c.querySelector("[data-logok]"); })); await q.evaluate(() => document.querySelector("#panel .logc").scrollIntoView({ block: "center" })); await wait(200); await shot(q, "aftergame-" + n);
    await q.evaluate(() => { sheetTab = "stats"; go("Jinx"); }); await wait(500); await shot(q, "champ-" + n);
    ok(`${n}: nothing runs off the side`, await q.evaluate(() => [...document.querySelectorAll(".fo,.fo *")].every(e => { const r = e.getBoundingClientRect(); return r.right <= innerWidth + 1 && r.left >= -1; }))); await q.close(); }
  /* ----- the practice plan's minions step ----- */
  const plan = async log => { const q = await page(log, { at: "#Jinx" }); const r = await q.evaluate(() => { sheetTab = "learn"; renderPanel(); const l = [...document.querySelectorAll("#panel .plan li")].find(e => /minions by 10:00/.test(e.textContent)); return { t: l.textContent, done: l.classList.contains("done"), btn: !!l.querySelector("button.plk") }; }); if (SHOTS) { await q.evaluate(() => document.querySelector("#panel .plan").scrollIntoView({ block: "center" })); await shot(q, "plan"); } await q.close(); return r; };
  let r = await plan([G(1, {}, { t10: { cs: 62 } }), G(2, {}, { t10: { cs: 55 } }), G(3, {}, { t10: { cs: 90 }, bot: 1 })]); ok("the plan says your best at 10 minutes, bots aside", /best so far in a real game is 62/.test(r.t) && /Try for 67/.test(r.t) && !r.done && r.btn, JSON.stringify(r));
  r = await plan([G(1, {}, { t10: { cs: 74 } })]); ok("74 in a real game ticks it, and there's nothing to press", /74 in a real game/.test(r.t) && r.done && !r.btn, JSON.stringify(r));
  r = await plan([G(1, {}, { t10: { cs: "x" } })]); ok("no saved number: the Practice Tool, and Swiftplay counts too", /Practice Tool/.test(r.t) && /Swiftplay/.test(r.t) && !r.done, JSON.stringify(r));
  ok("no errors", !errs.length, errs.slice(0, 4).join(" | ")); await b.close(); s.close(); console.log(fails ? `${fails} failed` : "all good"); process.exit(fails ? 1 : 0);
})();
