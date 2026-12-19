/* Smart builds (1.6): mirror seats, the item gate, stage order, threat swaps, skill order, shopping list, locks.
   node test/smart.e2e.js (build first: python3 build/build_web.py) */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..", "web"); let fails = 0; const ok = (n, v, why = "") => { console.log(v ? "ok  " : "FAIL", n, v ? "" : why); if (!v) fails++; };
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const s = http.createServer((q, a) => { let u = decodeURIComponent(q.url.split("?")[0]).replace(/^\/rift/, ""); if (u === "/" || u === "") u = "/index.html"; const f = path.join(dir, u); if (!f.startsWith(dir) || !fs.existsSync(f)) { a.statusCode = 404; return a.end(); } a.setHeader("content-type", T[path.extname(f)] || "text/plain"); a.end(fs.readFileSync(f)); });
  await new Promise(r => s.listen(0, r)); const U = `http://localhost:${s.address().port}/rift/`, b = await chromium.launch(), errs = [];
  const p = await b.newPage({ viewport: { width: 1366, height: 900 }, serviceWorkers: "block" });
  p.on("pageerror", e => errs.push(String(e))); p.on("console", m => m.type() === "error" && errs.push(m.text()));
  await p.addInitScript(() => { localStorage.setItem("rcs.fx", '"off"'); localStorage.setItem("rcs.welcomed", "true"); });
  await p.goto(U); await p.waitForFunction(() => typeof FX !== "undefined" && CHAMPS.length && BLD && KIT && !document.getElementById("intro"), null, { timeout: 30000 }); await wait(300);
  const setGame = (me, foes, team = []) => p.evaluate(async ([me, foes, team]) => { resetGame(); game.me = me; game.foes = foes; game.team = team; autoSlots(); saveGame(); mode = "game"; renderAll(); await new Promise(r => setTimeout(r, 600)); renderAll(); }, [me, foes, team]);

  /* ===== Phase 1: mirror matches ===== */
  await setGame("Caitlyn", ["Darius", "LeeSin", "Ahri", "Caitlyn", "Thresh"], ["Garen", "Vi", "Lux", "Lulu"]);
  const M = await p.evaluate(() => {
    const me = byId[game.me], foes = foesNow(), them = foes.find(f => f.id === "Caitlyn"), opp = realOpp(me, foes), al = teamOf(me);
    them.probe = 1; const leak = !!me.probe || !!byId.Caitlyn.probe; delete them.probe;
    const best = bestFor(me, foes), steps = upgradePath(gameView(), foes, analyze(gameView(), foes));
    return { distinct: them !== me && them !== byId.Caitlyn, key: them.key, opp: opp && opp.key, oppIsMe: opp === me, leak, allyKeys: al.map(c => c.key), meKey: seatKeyOf(me), stable: foesNow()[3] === them, best: !!best, steps: steps.length, oppStep: steps.opp && steps.opp.key };
  });
  ok("each enemy is its own seat, not your champion object", M.distinct && M.key === "foe:Bot", JSON.stringify(M));
  ok("your lane opponent in a mirror is the enemy seat, not you", M.opp === "foe:Bot" && !M.oppIsMe && M.oppStep === "foe:Bot", JSON.stringify(M));
  ok("changing the enemy copy never touches yours", !M.leak);
  ok("seats are keyed by team + slot and stay the same object between calls", M.stable && M.meKey === "me:Bot" && M.allyKeys.every(k => /^ally:/.test(k)), JSON.stringify(M));
  ok("builds, path and matchup all work in a mirror", M.best && M.steps >= 6);
  ok("the enemy Caitlyn shows on the enemy team", await p.evaluate(() => [...document.querySelectorAll("#gfoes [data-cid], #gfoes img, #gfoes .tile")].length > 0 || document.getElementById("gfoes").innerHTML.includes("Caitlyn")));
  const F = await p.evaluate(() => {
    const out = {}; resetGame(); game.me = "Jinx"; saveGame();
    RIFT_RULES.allowMirrorChampions = false; addFoe("Jinx"); out.offBlocked = !game.foes.includes("Jinx");
    addFoe("Thresh"); toggleAlly("Thresh"); out.offAlly = !game.team.includes("Thresh");
    RIFT_RULES.allowMirrorChampions = true; addFoe("Jinx"); out.onAllowed = game.foes.includes("Jinx");
    toggleAlly("Thresh"); out.onAlly = game.team.includes("Thresh");
    addFoe("Jinx"); out.neverTwice = game.foes.filter(x => x === "Jinx").length === 1;
    return out;
  });
  ok("allowMirrorChampions off: a champion on one team can't be added to the other", F.offBlocked && F.offAlly, JSON.stringify(F));
  ok("allowMirrorChampions on (default): mirrors are allowed, never twice on one team", F.onAllowed && F.onAlly && F.neverTwice, JSON.stringify(F));

  /* ===== Phase 2: every recommended item passes the item gate ===== */
  const COMPS = [["Zed", "Khazix", "Leblanc", "Rengar", "Pyke"], ["Malphite", "LeeSin", "Ahri", "Jinx", "Thresh"], ["Darius", "Kayn", "Syndra", "Draven", "Leona"], ["Ornn", "Sejuani", "Orianna", "Ezreal", "Soraka"]];
  const G = await p.evaluate(async COMPS => {
    const out = { cait: [], bad: [], mism: [], uniq: [], n: 0, t: Date.now() };
    const lists = (me, foes) => { const c = byId[me]; game.me = me; game.foes = foes; game.team = []; autoSlots(); const F = foesNow(), L = [];
      const B = bestFor(c, F); if (B) L.push(["best", [...B.b.view.core, ...B.b.view.lt], B.b.view.b, []]);
      for (const b of buildsOf(c)) { const v = gameViewOf(c, F, b); L.push([b.id, [...v.core, ...v.lt], v.b, b.core, !!b.pure]); const v0 = viewOf(c, b); L.push(["page:" + b.id, [...v0.core, ...v0.lt], v0.b, b.core, !!b.pure]); }
      const m = mineB(c); if (m) L.push(["mine", [...m.core, ...m.lt], m.b, []]); return L; };
    const ids = ["Caitlyn", "Jinx", "Ashe", "Ezreal", "Ahri", "Lux", "Syndra", "Zed", "Talon", "Darius", "Garen", "Malphite", "Ornn", "Thresh", "Lulu", "Soraka", "Yasuo", "Vayne", "Kaisa", "Jhin", "Annie", "Leona", "Sett", "Kayle", "Teemo"];
    const dmgAD = n => { const o = CALC.item(n); return !o.ap && (o.ad || o.crit || o.leth); }, dmgAP = n => { const o = CALC.item(n); return o.ap && !(o.ad && o.as) && !o.ad; };
    for (const me of ids) for (const f of COMPS) { if (!byId[me]) continue; for (const [w, l, bt, anchor, pure] of lists(me, f.map(x => byId[x] ? x : null).filter(Boolean))) { out.n++;
      const c = byId[me], g = GATE.check(c, l, { have: bt ? [bt] : [], anchor, pure }); /* a path's own core is its profile */ if (g.dropped.length) out.bad.push(`${me} ${w}: ${g.dropped.map(d => d.why).join("; ")}`);
      if (me === "Caitlyn" && l.includes("Edge of Night")) out.cait.push(w);
      if (c.dt === "AP" && l.some(n => dmgAD(n) && !GATE.rankedOf(c).all.has(n))) out.mism.push(`${me} ${w} ${l.filter(dmgAD)}`);
      if (c.dt === "AD" && l.some(n => dmgAP(n) && !GATE.rankedOf(c).all.has(n))) out.mism.push(`${me} ${w} ${l.filter(dmgAP)}`);
      if (new Set(l.map(GATE.root)).size !== l.length || EXCL.some(gp => l.filter(n => gp.includes(n)).length > 1)) out.uniq.push(`${me} ${w}`); } }
    out.ms = Date.now() - out.t;
    /* an item taken out of the patch is never recommended again */
    const ie = A.itemMeta["Infinity Edge"]; ie.o = 0; bestCache.clear(); VIEWS.clear(); CALC.clear();
    game.me = "Caitlyn"; game.foes = COMPS[1]; autoSlots(); const B = bestFor(byId.Caitlyn, foesNow()), page = viewOf(byId.Caitlyn, buildsOf(byId.Caitlyn)[0]);
    out.goneBest = B ? [...B.b.view.core, ...B.b.view.lt] : null; out.gonePage = [...page.core, ...page.lt]; out.goneWhy = (page.gated || []).map(d => d.why);
    delete ie.o; bestCache.clear(); VIEWS.clear();
    out.why = GATE.why(byId.Caitlyn, ["The Collector", "Infinity Edge"], "Edge of Night") || GATE.setFits(byId.Caitlyn, ["The Collector", "Infinity Edge", "Yun Tal Wildarrows", "Edge of Night"]);
    out.mfOk = !GATE.setFits(byId.MissFortune, ["Hubris", "The Collector", "Infinity Edge", "Edge of Night"]);
    out.uniqWhy = GATE.unique(["Lord Dominik's Regards"], "Mortal Reminder"); out.bootsWhy = GATE.unique(["Berserker's Greaves"], "Plated Steelcaps"); out.grown = GATE.unique(["Muramana"], "Manamune");
    out.melee = GATE.fits(byId.Darius, "Hexoptics C44"); out.sup = GATE.fits(byId.Caitlyn, "Locket of the Iron Solari"); out.ap = GATE.fits(byId.Lux, "Infinity Edge"); out.tank = GATE.fits(byId.Caitlyn, "Thornmail");
    return out;
  }, COMPS);
  ok(`Caitlyn never gets Edge of Night (${G.n} lists checked in ${G.ms} ms)`, !G.cait.length, G.cait.join());
  ok("every list Rift recommends passes the item gate", !G.bad.length, G.bad.slice(0, 6).join(" | "));
  ok("no ability power on attack-damage champions or the reverse", !G.mism.length, G.mism.slice(0, 5).join(" | "));
  ok("no list breaks a uniqueness rule or repeats an item", !G.uniq.length, G.uniq.join());
  ok("an item removed from the patch disappears from Best and the champion page", G.goneBest && !G.goneBest.includes("Infinity Edge") && !G.gonePage.includes("Infinity Edge") && G.gonePage.length === 5 && /Summoner's Rift/.test(G.goneWhy.join()), JSON.stringify([G.goneBest, G.gonePage, G.goneWhy]));
  ok("the gate explains itself: Edge of Night is lethality on a crit build", /lethality/.test(G.why), G.why);
  ok("lethality crit hybrids ranked players build (Miss Fortune) are allowed", G.mfOk);
  ok("uniqueness reasons: Last Whisper, boots, grown items", /Lord Dominik/.test(G.uniqWhy) && /boots/.test(G.bootsWhy) && /already/.test(G.grown), JSON.stringify([G.uniqWhy, G.bootsWhy, G.grown]));
  ok("profile reasons: ranged-only, support, AP vs AD, tank on a carry", /ranged/.test(G.melee) && /support/.test(G.sup) && /attack damage/.test(G.ap) && /tank/.test(G.tank), JSON.stringify([G.melee, G.sup, G.ap, G.tank]));

  /* ===== Phase 3: stage-aware order ===== */
  const S3 = await p.evaluate(COMPS => {
    const out = { firstDef: [], coreDef: [], ie: [], worse: [], n: 0, gainE: 0, gainM: 0 };
    const DEF = n => { const o = CALC.item(n); return !(o.ad || o.ap || o.as || o.crit || o.leth) || ["Immortal Shieldbow","Guardian Angel","Zhonya's Hourglass","Banshee's Veil","Edge of Night","Maw of Malmortius","Death's Dance","Sterak's Gage","Mercurial Scimitar"].includes(n); };
    for (const me of ["Caitlyn", "Jinx", "Vayne", "Ahri", "Syndra", "Lux", "Zed", "Talon", "Darius", "Garen", "Yasuo", "Kaisa", "Ezreal", "Jhin", "Akali"]) for (const f of COMPS) { if (!byId[me]) continue;
      game.me = me; game.foes = f; game.team = []; autoSlots(); const F = foesNow(); bestCache.clear(); const B = bestFor(byId[me], F); if (!B) continue; out.n++;
      const o = [...B.b.view.core, ...B.b.view.lt], k = CALC.kitOf(byId[me]).k, X = B.X;
      if (!["T", "E"].includes(k) && DEF(o[0])) out.firstDef.push(`${me}: ${o[0]}`);
      if (!["T", "E", "F", "B"].includes(k) && o.slice(0, 3).filter(DEF).length > 1) out.coreDef.push(`${me}: ${o.slice(0, 3)}`);
      if (k === "M" && o.includes("Infinity Edge") && o.indexOf("Infinity Edge") > 3) out.ie.push(me);
      /* the search itself, against the old one that judged only the finished build */
      const St = CALC.solve(X), Fl = CALC.solve(X, { flat: 1 }); if (St && Fl) { const a = St.judge(St.order, St.boots), b = St.judge(Fl.order, Fl.boots); if (a < b - .005) out.worse.push(`${me} vs ${f[0]} ${a.toFixed(3)} < ${b.toFixed(3)}`);
        const e0 = o2 => CALC.score(X, o2.slice(0, 1), 0) - Math.max(0, gold(o2[0]) - 3000) / 6000; /* early power counts the wait for an expensive first item */
        out.gainE += e0(St.order) - e0(Fl.order); out.gainM += CALC.score(X, [...St.order.slice(0, 3), St.boots], 1) - CALC.score(X, [...Fl.order.slice(0, 3), Fl.boots], 1); }
      /* Best's first item: the search's pick, or the champion's classic first item from ranked */
      const firsts = buildsOf(byId[me]).filter(b => b.n).map(b => b.core[0]); if (St && o[0] !== St.order[0] && !firsts.includes(o[0]) && !(mineNow(byId[me]) || []).includes(o[0])) out.firstDef.push(`${me}: ${o[0]} is neither the search's first nor a ranked first item`); }
    return out;
  }, COMPS);
  ok(`early game: the first item is a damage spike, never pure defence (${S3.n} builds)`, !S3.firstDef.length, S3.firstDef.join(" | "));
  ok("mid game: the first three items are the damage core, at most one defensive item among them", !S3.coreDef.length, S3.coreDef.join(" | "));
  ok("marksmen finish Infinity Edge by item four at the latest", !S3.ie.length, S3.ie.join());
  ok("the stage-aware search beats or matches the old late-game-only search on power at every stage", !S3.worse.length, S3.worse.join(" | "));
  ok("on average it is stronger early and mid game than the old search", S3.gainE >= 0 && S3.gainM >= 0, JSON.stringify([S3.gainE.toFixed(2), S3.gainM.toFixed(2)]));

  console.log("errors", errs); if (errs.length) fails++; await b.close(); s.close(); console.log("fails", fails); process.exit(fails ? 1 : 0);
})();
