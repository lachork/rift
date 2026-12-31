/* Smart builds (1.6): mirror seats, the item gate, stage order, threat swaps, skill order, shopping list, locks, and the build answering what the enemies buy
   (League's feed -> the painted build), the three picks and the one sentence for every item.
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
  /* Swiftplay is the default since 3.0; the plans checked here are written for the usual timings (level 1 start), so this test chooses Ranked */
  await p.addInitScript(() => { localStorage.setItem("rcs.queue", '"ranked"'); localStorage.setItem("rcs.fx", '"off"'); localStorage.setItem("rcs.welcomed", "true"); });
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
      const rf = buildsOf(byId[me]).filter(b => b.n).map(b => b.core[0]); /* a ranked first item is the champion's classic spike, whatever it is */
      if (!["T", "E"].includes(k) && DEF(o[0]) && !rf.includes(o[0])) out.firstDef.push(`${me}: ${o[0]}`);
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
  ok(`early game: the first item is a damage spike or the champion's classic ranked first item (${S3.n} builds)`, !S3.firstDef.length, S3.firstDef.join(" | "));
  ok("mid game: the first three items are the damage core, at most one defensive item among them", !S3.coreDef.length, S3.coreDef.join(" | "));
  ok("marksmen finish Infinity Edge by item four at the latest", !S3.ie.length, S3.ie.join());
  ok("the stage-aware search beats or matches the old late-game-only search on power at every stage", !S3.worse.length, S3.worse.join(" | "));
  ok("on average it is stronger early and mid game than the old search", S3.gainE >= 0 && S3.gainM >= 0, JSON.stringify([S3.gainE.toFixed(2), S3.gainM.toFixed(2)]));

  /* ===== Phase 4: threat model and situational order ===== */
  const TH = await p.evaluate(() => {
    const C = { heal: ["Aatrox", "Warwick", "Vladimir", "Samira", "Soraka"], tank: ["Ornn", "Sejuani", "Galio", "Jinx", "Braum"], dive: ["Zed", "Khazix", "Leblanc", "Rengar", "Pyke"], soft: ["Lux", "Xerath", "Ezreal", "Caitlyn", "Janna"] }, out = { lists: {}, why: [], first: [], steps: 0, meters: false, T: {} };
    const run = (me, f) => { resetGame(); game.me = me; game.foes = f; autoSlots(); saveGame(); bestCache.clear(); const v = gameView(), F = foesNow(); return { v, steps: upgradePath(v, F, analyze(v, F)) }; };
    for (const [k, f] of Object.entries(C)) { const { v, steps } = run("Caitlyn", f); out.lists[k] = [...v.core, ...v.lt]; out.T[k] = v.threat;
      for (const m of v.moved || []) { if (!/^Moved up (one place|\d places): .+\./.test(m.why)) out.why.push(m.why); if (m.to === 0 && (v.threat[m.t] || 0) < .95) out.first.push(`${k}: ${m.n}`); const st = steps.find(s => s.moved && s.moved.n === m.n); if (st && st.why.startsWith(m.why)) out.steps++; } }
    const ah = l => l.findIndex(n => ["Mortal Reminder", "Chempunk Chainsword", "Morellonomicon", "Thornmail"].includes(n)), ldr = l => l.findIndex(n => ["Lord Dominik's Regards", "Mortal Reminder", "Serylda's Grudge", "Black Cleaver"].includes(n));
    out.ahHeal = ah(out.lists.heal); out.ahSoft = ah(out.lists.soft); out.penTank = ldr(out.lists.tank); out.penSoft = ldr(out.lists.soft);
    out.differ = new Set(Object.values(out.lists).map(l => l.join())).size;
    run("Caitlyn", C.dive); gameTab = "build"; renderAll(); out.meters = document.querySelectorAll(".thr .thc").length === 5 || !!threatHTML(gameView().threat).includes("thc");
    out.Tv = out.T.heal && out.T.heal.heal >= .8 && out.T.tank.tank >= .8 && out.T.dive.dive >= .7 && out.T.soft.tank < .3;
    return out;
  });
  ok("the threat model scores healing, tankiness and dive where they really are", TH.Tv, JSON.stringify(TH.T));
  ok("paths change with the enemy team (4 teams, 4 different Caitlyn builds)", TH.differ === 4, JSON.stringify(TH.lists));
  ok("anti-heal comes earlier against a healing team", TH.ahHeal >= 0 && (TH.ahSoft < 0 || TH.ahHeal < TH.ahSoft) && TH.ahHeal <= 2, JSON.stringify([TH.ahHeal, TH.ahSoft, TH.lists.heal]));
  ok("armor penetration comes earlier against tanks", TH.penTank >= 0 && TH.penTank <= 2 && (TH.penSoft < 0 || TH.penTank <= TH.penSoft), JSON.stringify([TH.penTank, TH.penSoft, TH.lists.tank]));
  ok("the early spike only moves for an extreme threat", !TH.first.length, TH.first.join());
  ok("every swap has a one-line reason, shown on that item's step", !TH.why.length && TH.steps > 0, JSON.stringify([TH.why, TH.steps]));
  ok("their team's threats show as five meters", TH.meters);

  /* ===== Phase 5: skill order for this game ===== */
  const SK = await p.evaluate(() => {
    const go = (me, f, t) => { resetGame(); game.me = me; game.foes = f; game.team = t; autoSlots(); fixAllies(byId[me]); saveGame(); const v = gameView(); return { v, P: SKILL.plan(v, foesNow()), html: skillGameHTML(v, foesNow()) }; };
    const valid = lv => lv.length === 18 && ["Q", "W", "E"].every(k => lv.filter(x => x === k).length === 5) && lv.filter(x => x === "R").length === 3 && lv[5] === "R";
    const a = go("Caitlyn", ["Garen", "LeeSin", "Ahri", "Draven", "Thresh"], ["Malphite", "Vi", "Orianna", "Leona"]), b = go("Caitlyn", ["Garen", "LeeSin", "Ahri", "Sivir", "Soraka"], ["Malphite", "Vi", "Orianna", "Leona"]);
    const c = go("Lux", ["Jayce", "Nidalee", "Xerath", "Ezreal", "Karma"], []), d = go("Jinx", ["Garen", "LeeSin", "Ahri", "Ezreal", "Lux"], ["Malphite", "Vi", "Orianna", "Nautilus"]);
    return { danger: a.P.adapted && a.P.adapted.lv[1] === "E" && /Draven/.test(a.P.adapted.why) && !a.P.adapted.maxChanged, dangerHTML: /Adapted/.test(a.html) && /Standard/.test(a.html) && a.html.includes("Draven"),
      easy: !b.P.adapted && /Standard/.test(b.html) && !/Adapted/.test(b.html), poke: c.P.adapted && c.P.adapted.maxChanged && /poke/.test(c.P.adapted.why), duo: d.P.adapted && /Nautilus/.test(d.P.adapted.why) && d.P.adapted.lv[1] === "E",
      valid: [a, c, d].every(x => x.P.adapted && valid(x.P.adapted.lv)) && valid(b.P.std.lv), why: [a, c, d].map(x => x.P.adapted && x.P.adapted.why) };
  });
  ok("a dangerous lane brings the escape forward (Caitlyn's Net at level 2 against Draven), max order unchanged", SK.danger && SK.dangerHTML, JSON.stringify(SK));
  ok("an easy lane keeps the standard order, labelled Standard", SK.easy);
  ok("a poke team changes the max order (Lux maxes her shield second), with the reason", SK.poke, JSON.stringify(SK.why));
  ok("an engage lane partner brings crowd control to level 2 (Jinx with Nautilus)", SK.duo, JSON.stringify(SK.why));
  ok("every skill plan is a legal level-by-level order (5 points per ability, ultimate at 6/11/16)", SK.valid);

  /* ===== Phase 6: shopping list ===== */
  const SH = await p.evaluate(async () => {
    resetGame(); game.me = "Caitlyn"; game.foes = ["Garen", "LeeSin", "Ahri", "Draven", "Thresh"]; autoSlots(); saveGame(); mode = "game"; gameTab = "build"; renderAll(); await new Promise(r => setTimeout(r, 300));
    const v = gameView(), B = bestFor(byId.Caitlyn, foesNow()), names = [v.core[0], v.b, ...v.core.slice(1), ...v.lt], P = SHOP.plan(names, B.X), bad = [], fin = [];
    for (const r of P) { const parts = new Set([...compsOf(r.n), ...compsOf(r.n).flatMap(compsOf)]);
      for (const t of r.tiers) { if (t.cost > t.g) bad.push(`${r.n} ${t.g}: spends ${t.cost}`); if (!t.buys.length) bad.push(`${r.n} ${t.g}: nothing`);
        for (const b of t.buys) if (!b.done && !b.next && !parts.has(b.n)) bad.push(`${r.n} ${t.g}: ${b.n} isn't part of it`);
        if (t.g >= r.cost && !t.finish) fin.push(`${r.n} ${t.g}`); if (t.finish && t.buys[0].n !== r.n) fin.push(`${r.n} ${t.g}: finish isn't first`); } }
    const ie = SHOP.buy("Infinity Edge", 1300, [], B.X, ["The Collector"], 1, null), own = SHOP.buy("Infinity Edge", 2300, ["B. F. Sword", "Cloak of Agility"], B.X, [], 1, "Lord Dominik's Regards");
    const html = document.querySelector('[data-fold="g-shop"]'), page = shopListHTML(viewOf(byId.Jinx, buildsOf(byId.Jinx)[0]), ["Infinity Edge", "Berserker's Greaves"], null);
    return { rows: P.length, items: names.filter(n => compsOf(n).length).length, bad, fin, ie: ie.buys.map(b => b.n), own: own.buys.map(b => (b.done ? "finish " : "") + b.n + (b.next ? ">" : "")), html: !!html && /800g/.test(html.textContent) && /2,100g/.test(html.textContent), page: /B\. F\. Sword|Pickaxe|Cloak/.test(page) };
  });
  ok("a shopping list for every item in the path, at 800g, 1,300g and 2,100g (the next three shown)", SH.rows === SH.items && SH.html, JSON.stringify(SH));
  ok("every buy fits the gold and is a part of the item it builds", !SH.bad.length, SH.bad.join(" | "));
  ok("enough gold to finish means finish it first, then the next item's part", !SH.fin.length && SH.own[0] === "finish Infinity Edge" && SH.own.slice(1).every(x => x.endsWith(">")), JSON.stringify([SH.fin, SH.own]));
  ok("1,300g toward Infinity Edge buys B. F. Sword: stats now and the biggest step to the spike", SH.ie.join() === "B. F. Sword", SH.ie.join());
  ok("the champion page has the shopping list too (no game needed)", SH.page);

  /* ===== Phase 7: locks, reasons, patch stamp ===== */
  const L7 = await p.evaluate(async () => {
    resetGame(); game.me = "Caitlyn"; game.foes = ["Garen", "LeeSin", "Ahri", "Draven", "Thresh"]; game.team = ["Malphite", "Vi", "Orianna", "Leona"]; autoSlots(); saveGame(); mode = "game"; gameTab = "build"; renderAll(); await new Promise(r => setTimeout(r, 300));
    const line = () => { const v = gameView(); return [...v.core, ...v.lt]; }, before = line();
    toggleBought("Infinity Edge"); const after = line(), win = (() => { const c = byId.Caitlyn, F = foesNow(), v = gameViewOf(c, F, winB(c)); return [...v.core, ...v.lt]; })();
    const btn = !!document.querySelector('[data-havebuy="Infinity Edge"][aria-pressed="true"]') || !!document.querySelector(".lineup li.own"), stamp = (document.querySelector(".pstamp") || {}).textContent || "";
    toggleBought("Edge of Night"); const odd = line(); toggleBought("Edge of Night"); toggleBought("Infinity Edge"); const back = line();
    const v = gameView(), steps = upgradePath(v, foesNow(), analyze(v, foesNow())), noWhy = steps.filter(s => !String(s.why || "").trim()).map(s => s.stage);
    const txt = itemsText(viewOf(byId.Caitlyn, buildsOf(byId.Caitlyn)[0]));
    toggleBought("Infinity Edge"); resetGame(); game.me = "Caitlyn"; saveGame(); const fresh = boughtNow().length === 0;
    return { before, after, win, btn, stamp, odd, back, noWhy, txt, patch: META.patch, fresh };
  });
  ok("marking Infinity Edge as bought puts it first and re-plans the rest around it", L7.after[0] === "Infinity Edge" && L7.after.join() !== L7.before.join() && L7.after.filter(n => n === "Infinity Edge").length === 1, JSON.stringify([L7.before, L7.after]));
  ok("Most winning adapts to what you bought too", L7.win[0] === "Infinity Edge", JSON.stringify(L7.win));
  ok("a bought item that breaks the rules stays (it's yours), and nothing else breaks them", L7.odd.includes("Edge of Night") && L7.odd.filter(n => ["Youmuu's Ghostblade", "Serpent's Fang", "Opportunity", "Hubris", "Axiom Arc", "Umbral Glaive"].includes(n)).length === 0, JSON.stringify(L7.odd));
  ok("undo brings the original path back", L7.back.join() === L7.before.join(), JSON.stringify([L7.before, L7.back]));
  ok("the bought state shows on the item, and a new game starts with nothing bought", L7.btn && L7.fresh);
  ok("recommendations carry the patch number", L7.stamp.includes(L7.patch) && L7.txt.includes("patch " + L7.patch), JSON.stringify([L7.stamp, L7.txt.split("\n")[0]]));
  ok("every step of the path has a reason", !L7.noWhy.length, L7.noWhy.join());

  /* ===== Phase 8: what the enemies buy reaches the painted build. The real feed's shape (feed.js), through the desktop app's reader (live.js) and the shell, to what's on screen ===== */
  const feed = require("./feed"), { tidy } = require("../desktop/live"), ID = await p.evaluate(() => Object.fromEntries(Object.keys(A.itemMeta).map(n => [n, +A.itemMeta[n].id])));
  /* players 5 to 9 are the enemies: Aatrox, Sejuani, Orianna, Caitlyn, Thresh. key: which match */
  const tick = async (min, foe, { mine = [], me = ["Jinx", "Jinx"], swap = {}, key = "A", result = null } = {}) => { const g = tidy(feed({ time: min * 60, mode: "SWIFTPLAY", gold: 500, result, items: mine.map(n => ID[n]), foeItems: Object.fromEntries(foe.map((l, i) => [i + 5, l.map(n => ID[n])])), swap: { 3: me, 8: ["Caitlyn", "Caitlyn"], ...swap } }));
    return p.evaluate(async g => { RIFT_SHELL.onGame(g); await new Promise(r => setTimeout(r, 60)); for (let i = 0; planSoon.t && i < 200; i++) await new Promise(r => setTimeout(r, 25)); /* the new plan is worked out in short turns: slower on a busy computer */ return paint(); }, { ...g, key: key + "|SWIFTPLAY@" + key.charCodeAt(0) * 100 }); };
  await p.evaluate(() => { window.paint = () => ({ on: (document.querySelector('.gpicks [aria-pressed="true"] strong') || {}).textContent, line: [...document.querySelectorAll(".lineup.six:not(.was,.best) li .lnm")].map(x => x.textContent), say: [...document.querySelectorAll(".lineup.six li button")].map(x => x.title), one: (document.querySelector(".nowc p") || {}).textContent, next: (document.querySelector(".lineup.six li.nxt .lnm") || {}).textContent, fresh: [...document.querySelectorAll(".lineup.six li.isnew .lnm")].map(x => x.textContent), status: (document.querySelector(".pwhy") || {}).textContent }); mode = "game"; gameTab = "build"; });
  const none = [[], [], [], [], []], ch = (a, b) => a.line.join() !== b.line.join();
  const A0 = await tick(1, none), A1 = await tick(5, [["Boots"], ["Bami's Cinder"], ["Lost Chapter"], ["Long Sword"], ["Kindlegem"]]), A2 = await tick(8, [["Bramble Vest", "Chain Vest"], ["Bami's Cinder", "Chain Vest"], ["Lost Chapter"], ["B. F. Sword"], ["Kindlegem"]]);
  ok("a match that starts opens on Best for this game", A0.on === "Best for this game" && A0.line.length === 6, JSON.stringify(A0));
  ok("ordinary first buys change nothing", !ch(A0, A1), JSON.stringify([A0.line, A1.line]));
  ok("armor parts at 8 minutes already change the painted build: armor pen comes sooner", ch(A1, A2) && A2.line.indexOf("Lord Dominik's Regards") < A1.line.indexOf("Lord Dominik's Regards"), JSON.stringify([A1.line, A2.line]));
  const pn = A2.line.indexOf("Lord Dominik's Regards"); ok("the item itself says who bought what, and that it's new", /^New: .*(Aatrox|Sejuani).*(Chain Vest|Bramble Vest).*armor pen/.test(A2.say[pn]) && A2.fresh.includes("Lord Dominik's Regards") && /Updated for what they've bought/.test(A2.status), A2.say[pn] + " | " + A2.status);
  const T3 = [["Thornmail", "Plated Steelcaps", "Warden's Mail"], ["Sunfire Aegis", "Chain Vest"], ["Luden's Echo"], ["Yun Tal Wildarrows"], ["Locket of the Iron Solari"]], A3 = await tick(14, T3, { mine: A2.line.slice(0, 2) }), A4 = await tick(14.2, T3.map((l, i) => i ? l : [...l, "Control Ward", "Health Potion"]), { mine: A2.line.slice(0, 2) });
  ok("what you own stays first, the next item is the first one you don't own", A3.line.slice(0, 2).join() === A2.line.slice(0, 2).join() && A3.next === A3.line[2] && !!A3.one, JSON.stringify(A3));
  ok("a potion or a ward never moves the build", !ch(A3, A4));
  ok("the armor pen is still early, and names the finished item now", A3.line.indexOf("Lord Dominik's Regards") <= A2.line.indexOf("Lord Dominik's Regards") && A3.say.some(x => /Thornmail/.test(x)), JSON.stringify(A3.say));
  const A5 = await tick(20, [["Thornmail", "Bloodthirster"], ["Sunfire Aegis", "Warden's Mail"], ["Luden's Echo", "Riftmaker"], ["Yun Tal Wildarrows", "Bloodthirster"], ["Locket of the Iron Solari"]], { mine: A3.line.slice(0, 2) });
  ok("healing they buy turns the armor pen into Mortal Reminder, and says which part to start with or whose healing it cuts", A5.line.includes("Mortal Reminder") && !A5.line.includes("Lord Dominik's Regards") && A5.say.some(x => /Bloodthirster|Riftmaker/.test(x) && /heal/.test(x)), JSON.stringify([A5.line, A5.say]));
  /* the other picks adapt too, and keep what they are */
  const W = await p.evaluate(() => { const c = byId.Jinx, F = foesNow(), w = winB(c), at = v => [...v.core, ...v.lt]; const live = at(gameViewOf(c, F, w)), keep = [liveFoes, foeFeed]; liveFoes = null; REACT.reset(); const plain = at(gameViewOf(c, F, w)); [liveFoes, foeFeed] = keep; REACT.reset(); document.querySelector('[data-gbuild="' + w.id + '"]').click(); return { live, plain, core: w.core, txt: null }; });
  await wait(200); W.txt = (await p.evaluate(() => paint())).status;
  ok("Most winning adapts to the same purchases, stays the ranked path, and says what changed", W.live.join() !== W.plain.join() && W.core.filter(n => W.live.includes(n)).length >= 2 && /ranked games.*Changed for this game: /.test(W.txt), JSON.stringify(W));
  /* a pick you tap is for this match */
  const A6 = await tick(21, T3, { mine: A3.line.slice(0, 2) }); ok("the pick you tapped stays for the rest of the match", A6.on === "Most winning", A6.on);
  await tick(26, T3, { mine: A3.line.slice(0, 2), result: "Win" }); const B1 = await tick(1, none, { key: "B", swap: { 5: ["Garen", "Garen"] } });
  ok("the next match opens on Best for this game again, with nothing left from the last one", B1.on === "Best for this game" && !B1.fresh.length && await p.evaluate(() => !game.bld && !liveFoes), JSON.stringify([B1.on, B1.fresh]));
  ok("an old pick saved without its match doesn't come back either", await p.evaluate(() => { game.bld = { c: "Jinx", b: winB(byId.Jinx).id, m: "older|SWIFTPLAY@1" }; const x = gamePick(byId.Jinx, foesNow()).cur.b.id; game.bld = null; return x === "best"; }));

  /* ===== Phase 9: who can kill you, and boots ===== */
  const K = await p.evaluate(ID => { const run = (me, foes, team, map) => { resetGame(); game.me = me; game.foes = foes; game.team = team; autoSlots(); fixAllies(byId[me]); if (map) setLiveFoes(Object.fromEntries(Object.entries(map).map(([f, l]) => [f, l.map(n => ID[n])]))); const c = byId[me], F = foesNow(), v = gameViewOf(c, F, bestFor(c, F).b), t = REACT.threatLine(c, F, v), S = upgradePath(v, F, analyze(v, F)); return { l: [...v.core, ...v.lt], b: v.b, t: t && t.text, say: S.filter(x => x.say).map(x => x.say) }; };
    const T = ["Shen", "Vi", "Orianna", "Nami"], o = {};
    o.malz = run("Jinx", ["Garen", "Skarner", "Malzahar", "Caitlyn", "Lulu"], T); o.soft = run("Jinx", ["Teemo", "Graves", "Lux", "Caitlyn", "Lulu"], T); o.zed = run("Caitlyn", ["Garen", "Khazix", "Zed", "Jinx", "Pyke"], T, { Zed: ["Hubris", "Youmuu's Ghostblade", "Serrated Dirk"], Garen: ["Chain Vest"], Khazix: ["Long Sword"], Jinx: ["Pickaxe"], Pyke: ["Boots"] });
    o.synd = run("Caitlyn", ["Garen", "Elise", "Syndra", "Jinx", "Leona"], T, { Syndra: ["Luden's Echo", "Shadowflame", "Needlessly Large Rod"], Garen: ["Boots"], Elise: ["Lost Chapter"], Jinx: ["Pickaxe"], Leona: ["Kindlegem"] });
    o.ahri = run("Ahri", ["Ornn", "Sejuani", "Viktor", "Caitlyn", "Leona"], ["Shen", "Vi", "Jinx", "Nami"], { Ornn: ["Kaenic Rookern", "Mercury's Treads"], Sejuani: ["Spirit Visage", "Negatron Cloak"], Viktor: ["Luden's Echo"], Caitlyn: ["The Collector"], Leona: ["Negatron Cloak"] });
    o.ahri0 = run("Ahri", ["Ornn", "Sejuani", "Viktor", "Caitlyn", "Leona"], ["Shen", "Vi", "Jinx", "Nami"]);
    o.gar = run("Garen", ["Kennen", "Elise", "Syndra", "Jinx", "Leona"], ["Vi", "Ahri", "Caitlyn", "Nami"], { Syndra: ["Luden's Echo", "Shadowflame", "Sorcerer's Shoes"], Kennen: ["Zhonya's Hourglass"], Elise: ["Stormsurge"], Jinx: ["Pickaxe"], Leona: ["Kindlegem"] });
    o.ez = [3174, 3042]; setLiveFoes({ Jinx: o.ez }); o.grown = liveFoes.m.Jinx; return o; }, ID);
  ok("a marksman facing a suppression gets Mercurial Scimitar by item 4, and one line says why", K.malz.l.indexOf("Mercurial Scimitar") >= 1 && K.malz.l.indexOf("Mercurial Scimitar") <= 3 && /(Malzahar|Skarner) can hold you still: Mercurial Scimitar/.test(K.malz.t), JSON.stringify(K.malz));
  ok("the place it names is the number on screen (boots are second in the row)", (() => { const i = K.malz.l.indexOf("Mercurial Scimitar"), n = +/(\d)/.exec(["1first", "2second", "3third", "4fourth", "5fifth", "6sixth"].find(x => K.malz.t.includes(x.slice(1))) || "0")[1]; return n === i + 2; })(), JSON.stringify(K.malz));
  ok("damage first when nobody can really kill you", !K.soft.l.some(n => ["Mercurial Scimitar", "Guardian Angel", "Maw of Malmortius", "Wit's End"].includes(n)), K.soft.l.join());
  ok("an assassin who is ahead: an item against attack damage, named", K.zed.l.slice(0, 4).some(n => ["Guardian Angel", "Immortal Shieldbow"].includes(n)) && /Zed is ahead with Hubris/.test(K.zed.t), JSON.stringify(K.zed));
  ok("a mage who is ahead: an item against magic, named", K.synd.l.slice(0, 4).some(n => ["Maw of Malmortius", "Wit's End"].includes(n)) && K.synd.say.some(x => /Syndra is ahead/.test(x)), JSON.stringify(K.synd));
  ok("magic resist they stack brings magic pen forward for a mage", ["Void Staff", "Cryptbloom", "Bloodletter's Curse"].some(n => K.ahri.l.includes(n) && K.ahri.l.indexOf(n) <= 2) && K.ahri.say.some(x => /(Ornn|Sejuani).*(Kaenic|Spirit Visage|Negatron).*magic pen/.test(x)), JSON.stringify([K.ahri0.l, K.ahri]));
  ok("a fighter facing magic damage that is ahead wears Mercury's Treads or buys magic resist next", K.gar.b === "Mercury's Treads" || K.gar.l.slice(1, 3).some(n => ["Kaenic Rookern", "Force of Nature", "Spirit Visage", "Maw of Malmortius", "Wit's End"].includes(n)), JSON.stringify(K.gar));
  ok("upgraded boots and grown items count as what they came from", K.grown.join() === "Manamune,Plated Steelcaps", K.grown.join());

  /* ===== Phase 10: the three picks. The third is strict ===== */
  const P3 = await p.evaluate(() => { const out = { bad: [], tank: [], mpen: [], n: 0, leak: [] }, foes = ["Garen", "LeeSin", "Ahri", "Caitlyn", "Thresh"], LETH = Object.keys(A.itemMeta).filter(n => /Lethality/.test(A.itemMeta[n].s) && gold(n) >= 2100);
    for (const c of CHAMPS) { const kd = LETHAL.kind(c); resetGame(); game.me = c.id; game.foes = foes; autoSlots(); const F = foesNow(); if (!kd) { out.tank.push(c.n); if (strictB(c, F)) out.bad.push(c.n + " has a card"); continue; } if (kd === "leth") out.n++; if (kd !== "leth" && (out.k = (out.k || 0) + 1) % 5) continue;
      const b = strictB(c, F), v = b && gameViewOf(c, F, b), l = v ? [...v.core, ...v.lt] : []; if (!b || l.length !== itemRoom(v.r, v.b) || new Set(l).size !== l.length) { out.bad.push(`${c.n}: ${l}`); continue; }
      if (kd === "leth" && l.some(n => !LETH.includes(n))) out.bad.push(`${c.n}: ${l.filter(n => !LETH.includes(n))}`); if (kd === "mpen") { out.mpen.push(b.label); if (l.filter(n => /Magic Penetration/.test(A.itemMeta[n].s)).length !== 3) out.bad.push(`${c.n}: ${l}`); } }
    const cards = me => { resetGame(); game.me = me; game.foes = foes; autoSlots(); mode = "game"; renderAll(); return [...document.querySelectorAll(".gpicks strong")].map(x => x.textContent).join("|"); };
    out.ad = cards("Jinx"); out.ap = cards("Syndra"); out.tk = cards("Leona"); out.en = cards("Lulu"); out.mal = cards("Malphite");
    const S = f => { resetGame(); game.me = "MissFortune"; game.foes = f; autoSlots(); const v = gameViewOf(byId.MissFortune, foesNow(), strictB(byId.MissFortune, foesNow())); return [...v.core, ...v.lt]; }; out.sh = S(["Sett", "JarvanIV", "Lux", "Sivir", "Karma"]); out.no = S(["Teemo", "Khazix", "Veigar", "Caitlyn", "Pyke"]);
    resetGame(); game.me = "Caitlyn"; game.foes = foes; autoSlots(); strictB(byId.Caitlyn, foesNow()); for (const b of [bestFor(byId.Caitlyn, foesNow()).b, winB(byId.Caitlyn)]) { const v = gameViewOf(byId.Caitlyn, foesNow(), b); if ([...v.core, ...v.lt].includes("Edge of Night")) out.leak.push(b.id); }
    out.fit = LETHAL.fit(byId.Caitlyn, foesNow()); return out; });
  ok(`every item of the Lethality path has lethality in the patch data, for all ${P3.n} attack-damage champions`, !P3.bad.length && P3.n > 70, P3.bad.slice(0, 5).join(" | "));
  ok("three picks in order: Best for this game, Most winning, Lethality; Magic pen for magic damage", P3.ad === "Best for this game|Most winning|Lethality" && P3.ap === "Best for this game|Most winning|Magic pen" && P3.mal === "Best for this game|Most winning|Magic pen", JSON.stringify([P3.ad, P3.ap, P3.mal]));
  ok("tanks and enchanters without a damage path get two picks, not a forced third", P3.tk === "Best for this game|Most winning" && P3.en === "Best for this game|Most winning" && P3.tank.includes("Leona"), JSON.stringify([P3.tk, P3.en]));
  ok("the strict list still answers the game: Serpent's Fang against shields only", P3.sh.includes("Serpent's Fang") && !P3.no.includes("Serpent's Fang"), JSON.stringify([P3.sh, P3.no]));
  ok("it says honestly how it does here, and leaks nothing into the other two picks", /damage/.test(P3.fit.text) && P3.fit.text.length < 120 && !P3.leak.length, JSON.stringify([P3.fit, P3.leak]));

  /* ===== the extra slot: One-shot Q on Teemo. A card of its own, never the build a game opens on ===== */
  const Q1 = await p.evaluate(ID => { const out = {}, foes = ["Darius", "LeeSin", "Ahri", "Jinx", "Thresh"], c = byId.Teemo, six = b => { const v = gameViewOf(c, foesNow(), b); return [...v.core, ...v.lt]; }, set = (f = foes) => { resetGame(); game.me = "Teemo"; game.foes = f; autoSlots(); }, q = buildsOf(c).find(b => b.slot), three = () => JSON.stringify([bestFor(c, foesNow()).b, winB(c), strictB(c, foesNow())].map(b => { const v = gameViewOf(c, foesNow(), b); return [v.core, v.lt, v.b, v.k, v.p, v.s]; }));
    set(); out.opens = gamePick(c, foesNow()).cur.b.id; mode = "game"; renderAll(); out.cards = [...document.querySelectorAll(".gpicks strong")].map(x => x.textContent).join("|"); out.with = three();
    const l = BLD.c.Teemo.b; BLD.c.Teemo.b = l.filter(b => !b.slot); bestCache.clear(); GATE.clear(); out.without = three(); BLD.c.Teemo.b = l; bestCache.clear(); GATE.clear();
    out.l = six(q); const v = gameViewOf(c, foesNow(), q); out.k = v.k; out.s = v.s; out.say = SHOT.say(c, foesNow(), v);
    setLiveFoes({ Ahri: [ID["Force of Nature"], ID["Mercury's Treads"]], Jinx: [ID["Force of Nature"], ID["Mercury's Treads"]], LeeSin: [ID["Force of Nature"]], Thresh: [ID["Force of Nature"]] }); out.mr = six(q);
    set(); game.haveFor = "Teemo"; game.have = ["Liandry's Torment", "Boots of Swiftness"]; out.own = six(q); out.ownB = gameViewOf(c, foesNow(), q).b;
    set(); game.mePos = "Support"; out.sup = [myPos(c), six(q), itemRoom("Support", true)]; resetGame(); return out; }, ID);
  ok("One-shot Q is a fourth card, and the game still opens on Best for this game", Q1.opens === "best" && Q1.cards === "Best for this game|Most winning|Magic pen|One-shot Q", JSON.stringify([Q1.opens, Q1.cards]));
  ok("the extra slot changes nothing in the other three picks", Q1.with === Q1.without, Q1.with + " / " + Q1.without);
  ok("it maxes Q with Dark Harvest, five different items, Shadowflame among the first three, nothing for the ultimate", Q1.k === "Dark Harvest" && Q1.s === "Q > E > W" && new Set(Q1.l).size === 5 && Q1.l.indexOf("Shadowflame") >= 0 && Q1.l.indexOf("Shadowflame") < 3 && !Q1.l.includes("Malignance") && /about \d+% of|from full health/.test(Q1.say), JSON.stringify(Q1));
  ok("magic resist they really buy brings Void Staff into it", Q1.mr.includes("Void Staff") && !Q1.l.includes("Void Staff"), JSON.stringify([Q1.l, Q1.mr]));
  ok("what you own leads it, and a support Teemo gets four items", Q1.own[0] === "Liandry's Torment" && Q1.own.length === 5 && Q1.ownB === "Boots of Swiftness" && Q1.sup[0] === "Support" && Q1.sup[1].length === Q1.sup[2], JSON.stringify([Q1.own, Q1.ownB, Q1.sup]));

  /* ===== Phase 11: one short sentence for every item, marking by hand, swaps, Swiftplay ===== */
  const S11 = await p.evaluate(ID => { const bad = [], foes = ["Aatrox", "Sejuani", "Syndra", "Caitlyn", "Soraka"]; let n = 0;
    for (const me of ["Jinx", "Caitlyn", "Kaisa", "Vayne", "Ezreal", "Jhin", "MissFortune", "Ahri", "Zed", "Darius", "Ornn", "Lulu", "Leona", "Khazix", "Gwen"]) for (const live of [0, 1]) { resetGame(); game.me = me; game.foes = foes; autoSlots(); if (live) setLiveFoes({ Aatrox: [ID["Thornmail"]], Sejuani: [ID["Kaenic Rookern"]], Syndra: [ID["Luden's Echo"], ID["Shadowflame"]], Caitlyn: [ID["Bloodthirster"]], Soraka: [ID["Redemption"]] });
      const c = byId[me], F = foesNow(); for (const b of [bestFor(c, F).b, winB(c), strictB(c, F)].filter(Boolean)) { const v = gameViewOf(c, F, b); for (const s of upgradePath(v, F, analyze(v, F)).filter(x => /^(Item|Boots)/.test(x.stage))) { n++; if (!s.say || s.say.length > 100 || s.say.length < 15 || !/[.]$/.test(s.say) || /undefined|NaN|good item|strong finisher/i.test(s.say)) bad.push(`${me} ${s.items[0].n}: ${s.say}`); } } }
    return { n, bad }; }, ID);
  ok(`every item in all three picks has one short plain sentence (${S11.n} checked)`, S11.n > 300 && !S11.bad.length, S11.bad.slice(0, 5).join(" | "));
  await setGame("Jinx", ["Garen", "LeeSin", "Ahri", "Caitlyn", "Thresh"]); await p.evaluate(() => { gameTab = "build"; renderAll(); }); const M0 = await p.evaluate(() => paint());
  await p.click('[data-fbuy="Garen"]'); await p.click('[data-fmark="ar"]'); await p.click('[data-fbuy="LeeSin"]'); await p.click('[data-fmark="ar"]'); await wait(100); const M1 = await p.evaluate(() => paint());
  ok("without the feed: tap an enemy, tap Armor, and the build answers it", ch(M0, M1) && M1.say.some(x => /(Garen|Lee Sin).*building armor.*armor pen/.test(x)), JSON.stringify([M0.line, M1.line, M1.say]));
  const M2 = await p.evaluate(ID => { setLiveFoes({ Garen: [ID["Warmog's Armor"]] }); keepScroll(); const gone = !game.fb && !document.querySelector("[data-fbuy]"); game.fb = { Garen: ["ar"] }; resetGame(); return { gone, reset: !game.fb && !liveFoes && !foeFeed }; }, ID); ok("the real feed replaces what you marked, and a new game clears it", M2.gone && M2.reset, JSON.stringify(M2));
  /* two enemies about as dangerous, taking turns to buy: the answer doesn't change places with every purchase, and an item you're halfway through stays */
  const FL = await p.evaluate(ID => { const run = (steps, bag = []) => { queue = "swift"; resetGame(); bestCache.clear(); Object.assign(game, { me: "Draven", foes: ["TahmKench", "MonkeyKing", "Vex", "Tristana", "Thresh"], team: [] }); autoSlots(); const ids = l => l.map(n => ID[n] || +A.itemMeta[n].id); return steps.map(([a, b, c, d, e], i) => { setLiveInv("Draven", ids(["Bloodthirster", "Berserker's Greaves", ...(i ? bag : [])])); setLiveFoes({ TahmKench: ids(a), MonkeyKing: ids(b), Vex: ids(c), Tristana: ids(d), Thresh: ids(e) }); const v = gameView(); return [...v.core, ...v.lt].filter(n => /Shieldbow|Maw|Guardian Angel|Scimitar/.test(n)).join(); }); };
    const T = ["Plated Steelcaps", "Heartsteel"], T4 = [...T, "Unending Despair", "Thornmail"], W = ["Ionian Boots of Lucidity"], X = ["Sorcerer's Shoes"], V = [...X, "Luden's Echo"], B = ["Berserker's Greaves"], S = ["Boots of Swiftness"], L = [...S, "Locket of the Iron Solari"], first = [["Plated Steelcaps"], [], [], B, []], start = [T, W, X, B, S], vex = [T, W, [...V, "Shadowflame"], B, S], tris = [T, W, V, [...B, "Yun Tal Wildarrows", "Infinity Edge", "Kraken Slayer"], S], parts = compsOf("Maw of Malmortius").filter(n => gold(n) > 700);
    const o = { turns: run([first, start, [T4, W, V, B, L], [[...T4, "Randuin's Omen"], [...W, "Profane Hydra"], V, B, L]]), far: run([vex, tris]), half: run([vex, tris], parts), parts }; resetGame(); queue = "ranked"; return o; }, ID);
  ok("two dangers of about the same size don't swap the answer back and forth", new Set(FL.turns).size === 1 && FL.turns[0] === "Immortal Shieldbow", JSON.stringify(FL)); ok("someone far ahead does change it, unless its parts are already in your bag", FL.far[0] === "Maw of Malmortius" && FL.far[1] !== "Maw of Malmortius" && FL.half[1] === "Maw of Malmortius", JSON.stringify(FL));
  const SW = await p.evaluate(ID => { resetGame(); game.me = "Jinx"; game.foes = ["Aatrox", "Sejuani", "Vladimir", "Caitlyn", "Soraka"]; autoSlots(); mySwaps.Jinx = { "Mortal Reminder": "Rapid Firecannon" }; const c = byId.Jinx, F = foesNow(); setLiveFoes({ Aatrox: [ID["Ravenous Hydra"]], Caitlyn: [ID["Bloodthirster"]], Sejuani: [ID["Thornmail"]], Vladimir: [ID["Riftmaker"]] });
    const v = gameViewOf(c, F, bestFor(c, F).b), l = [...v.core, ...v.lt], put = (v.react || []).some(x => x.k === "in" && x.n === "Mortal Reminder"); delete mySwaps.Jinx; return { l, put }; }, ID);
  ok("a swap remembered from an old game doesn't hide an item their purchases call for", !SW.put || SW.l.includes("Mortal Reminder"), JSON.stringify(SW));
  const SP = await p.evaluate(() => { const q0 = queue, st = me => { resetGame(); game.me = me; game.foes = ["Garen", "LeeSin", "Ahri", "Caitlyn", "Thresh"]; autoSlots(); const v = gameView(); return upgradePath(v, foesNow(), analyze(v, foesNow()))[0]; }; queue = "swift"; const o = { j: st("Jinx"), s: st("Syndra"), l: st("LeeSin"), txt: itemsText(gameView()) }; queue = "ranked"; o.r = st("Jinx"); queue = q0; return o; });
  ok("Swiftplay starts with Guardian's items and 1,400 gold, never Doran's; ranked keeps Doran's", /^Guardian's (Hammer|Blade)$/.test(SP.j.items[0].n) && SP.s.items[0].n === "Guardian's Orb" && /1,400 gold/.test(SP.j.why) && ![SP.j, SP.s, SP.l].some(x => x.items.some(i => /Doran/.test(i.n))) && !/Doran/.test(SP.txt) && /Doran/.test(SP.r.items[0].n), JSON.stringify(SP));
  const BL2 = await p.evaluate(ID => { resetGame(); game.me = "Jinx"; game.foes = ["Aatrox", "Sejuani", "Orianna", "Caitlyn", "Thresh"]; autoSlots(); mode = "champ"; const a = buyLine("Jinx").names.join(); setLiveFoes({ Aatrox: [ID["Thornmail"], ID["Plated Steelcaps"]], Sejuani: [ID["Frozen Heart"]] }); const b = buyLine("Jinx"); mode = "game"; const t0 = performance.now(); for (let i = 0; i < 5; i++) { setLiveFoes({ Aatrox: [ID["Thornmail"], ID["Randuin's Omen"]].slice(0, 1 + i % 2), Sejuani: [ID["Frozen Heart"], ID["Chain Vest"], ID["Ruby Crystal"]].slice(0, 1 + i % 3) }); gameViewOf(byId.Jinx, foesNow(), bestFor(byId.Jinx, foesNow()).b); } return { a, b: b.names.join(), w: b.watch[0] && b.watch[0].why, say: Object.values(b.says).length, ms: (performance.now() - t0) / 5 }; }, ID);
  ok("the small live window follows too, even with another tab open", BL2.a !== BL2.b && BL2.say >= 5 && !!BL2.w, JSON.stringify(BL2));
  ok(`re-planning after a purchase is quick (${BL2.ms.toFixed(0)} ms)`, BL2.ms < 250);

  /* ===== One answer to "what do I buy next" =====
     Marksmen, supports and a tank walked through a match with every kind of gold and bag: what it names fits the gold and the free slots, matches the reason beside it, and is the same
     on the card, in the small window, in the line at the top left and in the shopping list */
  const ONE = await p.evaluate(ID => { const bad = [], heads = {}; let n = 0; queue = "swift"; mode = "game"; gameTab = "build"; const LV = RIFT_SHELL.ref.live, keep = { ...LV };
    for (const me of ["Jinx", "MissFortune", "Caitlyn", "Kaisa", "Leona", "Soraka", "Malphite"]) {
      resetGame(); game.me = me; game.foes = ["Aatrox", "Sejuani", "Vladimir", me === "Caitlyn" ? "Jinx" : "Caitlyn", "Thresh"]; game.team = ["Garen", "Vi", "Ahri", "Lulu"].slice(0, 4); autoSlots(); Object.assign(LV, { on: true, state: "game", time: 60, gold: 1400 });
      const sup = byId[me].r === "Support", st = sup ? [ID["World Atlas"]] : [3184], v0 = gameView(), line = [v0.core[0], v0.b, ...v0.core.slice(1), ...v0.lt].filter(x => x && ID[x]), plan = upgradePath(v0, foesNow(), analyze(v0, foesNow())).find(x => x.stage === "First back").items.map(x => x.n), core1 = plan.filter(x => x !== "Boots" && x !== "Control Ward");
      if (core1.reduce((t, x) => t + gold(x), 0) > 1300 + 400 || (() => { const ct = copyText; let c = ""; copyText = t => { c = t; }; try { doCopy("set", me + ":" + v0.bid, "1"); } finally { copyText = ct; } return !JSON.parse(c).blocks.find(b => b.type === "First back").items.some(x => x.id === String(ID[core1[0]])); })()) bad.push(me + ": first trip back " + plan);
      const see = (time, gold0, ids, foes) => { n++; Object.assign(LV, { time, gold: gold0 }); setLiveFoes(foes ? { Aatrox: [ID["Bloodthirster"], ID["Long Sword"]], Sejuani: [ID["Chain Vest"]] } : {}); setLiveInv(me, ids); renderPanel(); liveShopTick();
        const x = liveShop(me), L = liveShopParts(x), m = RIFT_SHELL.miniState().next, e = document.querySelector("#panel [data-nextbuy]"), why = e ? e.querySelector("p").textContent : m.why, at = `${me} ${time}s ${gold0}g ${liveInv.names}: ${L.label} ${L.head}`;
        if (m.head !== L.head || m.label !== L.label) bad.push(at + " | small window says " + m.head); if (e && e.querySelector(".nw-w b").textContent !== L.head) bad.push(at + " | card says " + e.querySelector(".nw-w b").textContent);
        if (e && m.why && m.why !== why && !x.fb) bad.push(at + " | reasons differ"); if (x.done || x.open || x.full) return x;
        const own = liveInv.names.filter(a => !finished(a)); let need = 0; for (const q of x.main) { const u = bkParts(x.item, own).find(a => a.n === q); need += 1 - (u ? u.subs.length : 0); }
        if (x.cost > gold0) bad.push(at + " | costs " + x.cost); if (need > 6 - liveInv.slots) bad.push(at + ` | needs ${need} slots`); if (/^Finish /.test(L.head) && !x.paid) bad.push(at + " | nothing to finish yet");
        if (!x.fb && !x.can && /heal/.test(why) && CALC.ANTIHEAL.includes(x.item) && !liveInv.names.some(a => CALC.AH_ALL.includes(a)) && !CALC.AH_ALL.some(a => L.head.includes(a))) bad.push(at + " | reason: " + why);
        if (!x.can && !x.fb) { const r = SHOP.buy(x.item, gold0, own, null, [], 0, null, buyLine(me).says[x.item], 6 - liveInv.slots).buys.map(b => b.n).join(); if (r !== x.main.join()) bad.push(at + " | shopping list says " + r); } return x; };
      const early = see(110, 1300, [...st, 1036]); heads[me] = [core1[0], early.main[0]]; const done = [];
      for (let i = 0; i < line.length && st.length + done.length < 6; i++) { const own = done.map(x => ID[x]), c = compsOf(line[i]), t = 200 + i * 220; for (const g of [100, 900, 1300, 1700, 2400]) see(t, g, [...st, ...own], i > 0); for (const p of c) see(t + 60, 1000, [...st, ...own, ID[p]], true); if (st.length + own.length < 5) see(t + 90, 2300, [...st, ...own, 1036], true); done.push(line[i]); }
      see(1200, 2300, [...st, ID[line[0]], ID[line[1]], ID[line[2]], 1036], true); }
    setLiveInv("Jinx", [3184]); game.me = "Jinx"; const one = bkShop(2300, "Infinity Edge", [], false, true, { room: 1 }), two = bkShop(2300, "Infinity Edge", [], false, true, { room: 2 }); Object.assign(LV, keep); planReset(); queue = "ranked";
    return { n, bad, heads, one: [one.buys.map(b => b.n).join(), one.more], two: two.buys.map(b => b.n).join() }; }, await p.evaluate(() => Object.fromEntries(Object.entries(A.itemMeta).map(([n, m]) => [n, +m.id]))));
  ok(`the next buy fits the gold, the slots and its reason, and is the same everywhere (${ONE.n} moments, 7 champions)`, ONE.n > 200 && !ONE.bad.length, ONE.bad.length + ": " + ONE.bad.slice(0, 6).join("\n     "));
  ok("one free slot: one part, and which one would fit too if a slot were free", ONE.one[0] === "B. F. Sword" && ONE.one[1] === "Pickaxe" && ONE.two === "B. F. Sword,Pickaxe", JSON.stringify([ONE.one, ONE.two]));
  /* a full bag with nothing to sell, a part that "fits too", what is left over after finishing an item, and the first minute: one part everywhere */
  const BAG = await p.evaluate(ID => { const LV = RIFT_SHELL.ref.live, keep = { ...LV }, out = {}; queue = "ranked"; mode = "game"; gameTab = "build"; resetGame(); game.me = "Jinx"; game.foes = ["Darius", "Sejuani", "Ahri", "Caitlyn", "Thresh"]; autoSlots(); setLiveFoes({}); Object.assign(LV, { on: true, state: "game", time: 1800, gold: 0 });
    const line = [...buyLine("Jinx").names]; for (const g of [2000, 6000]) { LV.gold = g; setLiveInv("Jinx", [...line.slice(0, 5).map(n => ID[n]), ID["Control Ward"]]); const x = liveShop("Jinx"), L = liveShopParts(x), m = RIFT_SHELL.miniState().next; out[g] = { full: x.full, sell: x.sell, item: x.item, left: x.left, head: L.head, sub: L.sub, mini: m.head + "|" + m.sub, say: liveShopSay(x) }; }
    queue = "swift"; resetGame(); game.me = "MissFortune"; game.foes = ["Aatrox", "Sejuani", "Orianna", "Jinx", "Thresh"]; game.team = ["Garen", "LeeSin", "Ahri", "Soraka"]; autoSlots(); LV.time = 60; LV.gold = 120; setLiveInv("MissFortune", [3184]); renderPanel(); out.first = [];
    for (const g of [120, 400, 900, 1000, 1300, 3000]) { LV.gold = g; liveShopTick(); const x = liveShop("MissFortune"), m = RIFT_SHELL.miniState().next, e = document.querySelector("#panel [data-opener] .nw li:last-child .nw-w b"); out.first.push([g, e && e.textContent, m.head.replace(/^Finish /, "").split(" + ")[0], liveShopSay(x, true)]); }
    LV.time = 400; LV.gold = 900; out.why = []; for (const c of ["MissFortune", "Jinx", "Caitlyn", "Ashe"]) { game.me = c; if (c === "Jinx") game.foes[3] = "Draven"; autoSlots(); for (let i = 0, l = [...buyLine(c).names]; i < 4; i++) { setLiveInv(c, l.slice(0, i).map(n => ID[n])); renderPanel(); const x = liveShop(c), e = document.querySelector("#panel [data-nextbuy] p"); out.why.push([x.can, liveShopParts(x).head, e && e.textContent, RIFT_SHELL.miniState().next.why]); } }
    setLiveInv("Jinx", []); Object.assign(LV, keep); planReset(); queue = "ranked"; out.n = 0; out.over = [];
    for (const it of Object.keys(ID).filter(n => finished(n) && compsOf(n).length)) for (let g = 300; g <= 3200; g += 50) for (let room = 0; room < 4; room++) { const r = bkShop(g, it, [], false, true, { room }), c = r.buys.reduce((t, b) => t + b.cost, 0); if (r.can || !r.more || r.more === it) continue; out.n++; if (c + gold(r.more) > g) out.over.push([it, g, room, r.buys.map(b => b.n).join("+"), r.more].join()); }
    const why = "Aatrox heals a lot, so cutting that healing comes third.", next = t => t.buys.filter(b => b.next).map(b => b.n).join(), IE = "Infinity Edge", MR = "Mortal Reminder";
    out.next = [500, 900].map(l => next(SHOP.buy(IE, gold(IE) + l, [], null, [], 0, MR, "", 6, why))); out.plain = next(SHOP.buy(IE, gold(IE) + 900, [], null, [], 0, MR));
    const P = SHOP.plan([IE, MR], null, { [MR]: why }, { item: IE, own: ["B. F. Sword", "Pickaxe", "Cloak of Agility"], room: 3 }); out.plan = P[0].tiers.map(next); out.row = P[1].tiers[0].buys.map(b => b.n).join(); return out; }, await p.evaluate(() => Object.fromEntries(Object.entries(A.itemMeta).map(([n, m]) => [n, +m.id]))));
  { const lo = BAG[2000], hi = BAG[6000], to = (lo.left - 2000).toLocaleString("en-US") + "g to go"; ok("a full bag with nothing to sell counts the gold you have", lo.full && hi.full && !lo.sell && !hi.sell && lo.sub === to && lo.say.endsWith(to) && hi.head === hi.item && /Free a slot/.test(hi.sub) && /free a slot/.test(hi.say) && !/to go/.test(hi.sub + hi.say) && [lo, hi].every(x => x.mini === x.head + "|" + x.sub), JSON.stringify([lo, hi])); }
  ok(`"fits too" only names a part you can still pay for (${BAG.n} cases)`, BAG.n > 100 && !BAG.over.length, BAG.over.length + ": " + BAG.over.slice(0, 5).join(" / "));
  ok("gold left after finishing an item goes to the part the next item's reason asks for", BAG.next[0] === "" && BAG.next[1] === "Executioner's Calling" && BAG.plain && BAG.plain !== BAG.next[1] && BAG.row === "Executioner's Calling" && BAG.plan.every(x => !x || x.startsWith(BAG.row)) && BAG.plan.some(x => x), JSON.stringify([BAG.next, BAG.plain, BAG.plan, BAG.row]));
  ok("in the first minute First trip back, the small window and the line at the top left name one part", BAG.first.every(([, card, mini, say]) => card && card === mini && say.includes(card)), JSON.stringify(BAG.first));
  ok("under a part, the damage number is said to be the finished item's", BAG.why.some(x => /^The finished item adds \d+% damage/.test(x[2])) && BAG.why.every(([can, , card, mini]) => can || !/^(Adds|You live) \d/.test(card + mini) && !/^(Adds|You live) \d/.test(mini)), JSON.stringify(BAG.why));
  const TOP = await p.evaluate(() => { const out = []; for (const [me, foes] of [["Jinx", ["Darius", "Sejuani", "Vladimir", "Caitlyn", "Thresh"]], ["Kaisa", ["Garen", "LeeSin", "Zed", "Draven", "Leona"]], ["Ashe", ["Malphite", "Vi", "Ahri", "Jinx", "Lulu"]], ["Leona", ["Aatrox", "Khazix", "Syndra", "Vayne", "Nami"]]]) { resetGame(); game.me = me; game.foes = foes; autoSlots(); buyLineNow = { id: null, key: "", names: [], watch: [] };
    const v = gameView(), F = foesNow(), a = analyze(v, F), s = upgradePath(v, F, a); s.big = REACT.threatLine(byId[me], F, v); const d = document.createElement("div"); d.innerHTML = threatsHTML(v, F, s); const first = d.querySelector(".eb"), key = winKeys(v, F, a, s).find(k => /^Biggest danger/.test(k.h)), w = buyLine(me).watch[0]; out.push({ me, list: first.querySelector("strong").textContent, lv: first.className, key: key && key.h, mini: w && w.n, big: s.big && s.big.text }); } return out; });
  ok("the headline, the top of Who to watch, How to win and the small window name one biggest danger", TOP.every(x => (!x.key || x.key === "Biggest danger: " + x.list) && x.mini === x.list && (!x.big || /lv3/.test(x.lv) && x.big.startsWith(x.list))), JSON.stringify(TOP));
  ok("nobody is told to save an escape they don't have", TOP.every(x => !/keep your escape/.test(x.big || "")) && TOP.filter(x => x.me === "Jinx").every(x => !/jump on you/.test(x.big || "") || /Chompers/.test(x.big)), JSON.stringify(TOP.map(x => x.big)));

  /* ===== Phase 9: only what the shop will sell you, and a plan that follows the whole match ===== */
  const SELL = await p.evaluate(() => { const bad = [], gone = Object.keys(A.itemMeta).filter(n => A.itemMeta[n].o === 0), F = ["Garen", "LeeSin", "Ahri", "Caitlyn", "Thresh"]; let n = 0;
    for (const c of CHAMPS) for (const v of buildsOf(c).map(b => viewOf(c, b))) for (const x of [...v.core, ...v.lt, ...(v.or || []), v.b, v.q, ...(v.sit || []).map(y => y[1])]) if (x && gone.includes(x)) bad.push(c.n + ": " + x);
    /* you bought something Rift didn't say: nothing it shows from then on may clash with it, on any pick */
    for (const me of ["Zed", "Yorick", "Samira", "Jax", "Zoe", "Galio", "Pyke", "Fiora", "Caitlyn", "Taric", "Anivia"]) for (const own of ["Sterak's Gage", "Black Cleaver", "Void Staff", "Lich Bane", "Stridebreaker", "Sunfire Aegis", "Edge of Night"]) { resetGame(); game.me = me; game.foes = F.filter(x => x !== me); autoSlots(); setLiveInv(me, [+A.itemMeta[own].id]); const c = byId[me], f = foesNow();
      for (const b of [bestFor(c, f).b, ...buildsOf(c), strictB(c, f)].filter(Boolean)) { const v = gameViewOf(c, f, b), l = [...v.core, ...v.lt]; n++; for (const x of l) if (x !== own && (GATE.unique([own], x) || !GATE.available(x))) bad.push(`${me} ${b.id} with ${own}: ${x}`); if (new Set(l).size !== l.length) bad.push(`${me} ${b.id} with ${own}: twice`); } }
    return { gone, n, bad: bad.slice(0, 12) }; });
  ok("no pick holds an item that left the shop, or one the shop refuses because of what you own", SELL.gone.includes("Opportunity") && SELL.n > 300 && !SELL.bad.length, JSON.stringify(SELL));
  const RULE = await p.evaluate(() => ({ arch: GATE.unique(["Archangel's Staff"], "Immortal Shieldbow"), song: GATE.unique(["Bloodsong"], "Trinity Force"), tear: GATE.unique(["Manamune"], "Whispering Circlet"), hex: GATE.blocker(["Hexdrinker"], "Immortal Shieldbow"), own: GATE.blocker(["Hexdrinker"], "Maw of Malmortius"), deep: GATE.blocker(["Tear of the Goddess"], "Seraph's Embrace") }));
  ok("the shop's own rules: Archangel's is a lifeline, Bloodsong a Spellblade, and a part blocks its group unless the item is built from it", RULE.arch && RULE.song && RULE.tear && RULE.hex === "Hexdrinker" && !RULE.own && !RULE.deep, JSON.stringify(RULE));
  const DIE = await p.evaluate(ID => { const run = (kb, k) => { resetGame(); game.me = "Jinx"; game.foes = ["Garen", "LeeSin", "Zed", "Caitlyn", "Thresh"]; autoSlots(); const foes = Object.fromEntries(game.foes.map(f => [f, { k: f === "Zed" ? k : 1, d: 2, a: 1, lv: f === "Zed" && k > 3 ? 12 : 9, kb: f === "Zed" ? kb : 0 }]));
      setLiveInv("Jinx", [ID["Yun Tal Wildarrows"]]); setLiveFoes({ Zed: [ID["Youmuu's Ghostblade"]], Garen: [ID["Stridebreaker"]], Caitlyn: [ID["The Collector"]] }, { me: { k: 1, d: kb + 1, a: 1 }, foes }); const c = byId.Jinx, F = foesNow(), v = gameViewOf(c, F, bestFor(c, F).b); return { l: [...v.core, ...v.lt], b: v.b, why: Object.values(v.because || {}).join(" "), danger: REACT.threatLine(c, F, v).text, me: liveFoes.me }; };
    const S = ["Guardian Angel", "Immortal Shieldbow"], at = r => Math.min(...S.map(n => r.l.indexOf(n)).map(i => i < 0 ? 9 : i)), a = run(0, 1), b = run(4, 7); return { a, b, at: [at(a), at(b)] }; }, ID);
  ok("the enemy who keeps killing you is the danger: said with the count, and the plan answers him", /Zed has killed you 4 times/.test(DIE.b.danger) && !/has killed you/.test(DIE.a.danger) && DIE.at[1] < 9 && DIE.at[1] <= DIE.at[0] && DIE.a.l.join() + DIE.a.b !== DIE.b.l.join() + DIE.b.b && /Zed/.test(DIE.b.why) && DIE.b.me === -1, JSON.stringify(DIE));
  /* a whole match, a look every three minutes: the plan moves with it, but one assist or one minion never moves it */
  const LONG = await p.evaluate(ID => { const M = { Ahri: ["Garen", "Sejuani", "Zed", "Caitlyn", "Soraka"], Jinx: ["Darius", "Sejuani", "Zed", "Caitlyn", "Soraka"], Darius: ["Ornn", "Sejuani", "Syndra", "Vayne", "Lulu"], Zed: ["Ornn", "Sejuani", "Syndra", "Vayne", "Lulu"] }, buy = [["Thornmail", "Randuin's Omen", "Kaenic Rookern"], ["Sunfire Aegis", "Force of Nature"], ["Zhonya's Hourglass", "Shadowflame"], ["Bloodthirster", "Infinity Edge"], ["Redemption", "Locket of the Iron Solari"]], out = {};
    for (const [me, foes] of Object.entries(M)) { resetGame(); game.me = me; game.foes = foes; autoSlots(); const c = byId[me], own = [], moves = []; let was = null, shake = 0;
      for (let t = 3; t <= 27; t += 3) { const map = {}, sc = { me: { k: t / 6 | 0, d: t / 5 | 0, a: 2 }, foes: {} }; foes.forEach((f, i) => { map[f] = buy[i].slice(0, t / 9 | 0).map(n => ID[n]); sc.foes[f] = { k: i === 2 ? t / 3 | 0 : 1, d: 1, a: 0, lv: 2 + t / 2 | 0, kb: i === 2 ? t / 7 | 0 : 0 }; });
        setLiveInv(me, own.map(n => ID[n])); setLiveFoes(map, sc); const l = () => { const F = foesNow(), v = gameViewOf(c, F, bestFor(c, F).b); return [...v.core, ...v.lt]; }, now = l(); if (was && now.filter(n => !own.includes(n)).join() !== was.filter(n => !own.includes(n)).join()) moves.push(t);
        sc.foes[foes[3]].a++; sc.me.a++; setLiveFoes(map, sc); if (l().join() !== now.join()) shake++; was = now; if (t % 9 === 0) { const n = now.find(x => !own.includes(x)); if (n) own.push(n); } }
      out[me] = { moves, shake, end: was }; } return out; }, ID);
  ok("the build keeps following the match for every kind of champion, and one assist never moves it", Object.values(LONG).every(x => x.moves.length >= 1 && !x.shake) && Object.values(LONG).reduce((t, x) => t + x.moves.length, 0) >= 6, JSON.stringify(LONG));

  /* ===== the lane on the first page of a game: when you are strongest and weakest against the one across from you ===== */
  await p.evaluate(() => { document.getElementById("panelWrap").dataset.x = ""; gameTab = "build"; gameSheet = true; });
  const lane = () => p.evaluate(() => { const l = [...document.querySelectorAll("#panel > .sec")].find(e => e.querySelector(".tl.dual")); return l && { head: l.querySelector(".h3t").textContent, sum: l.querySelector(".tl-sum").textContent, items: [...l.querySelectorAll(".tl-it:not(.under) .tl-i")].map(e => e.dataset.gx).join(" "), plan: [...document.querySelectorAll("#panel .lineup.six .lnm")].map(e => e.textContent) }; });
  await setGame("Kayle", ["Darius", "LeeSin", "Ahri", "Caitlyn", "Thresh"]); let ln = await lane(); ok("in game: when you're strongest and weakest against your lane opponent", ln && /against Darius/.test(ln.head) && /weakest: \d:/.test(ln.sum) && /strongest: from/.test(ln.sum), JSON.stringify(ln)); ok("with the plan's own items on it", ln && ln.items.includes(ln.plan[0]), JSON.stringify(ln));
  await setGame("Darius", ["Kayle", "LeeSin", "Ahri", "Caitlyn", "Thresh"]); ln = await lane(); ok("and the other way round", ln && /against Kayle/.test(ln.head) && /strongest: \d:/.test(ln.sum) && /weakest: from/.test(ln.sum), JSON.stringify(ln));
  await setGame("Darius", ["Ahri"]); ok("nobody known in your lane: nobody is named", await lane() == null || !/Ahri/.test((await lane()).head), JSON.stringify(await lane()));

  console.log("errors", errs); if (errs.length) fails++; await b.close(); s.close(); console.log("fails", fails); process.exit(fails ? 1 : 0);
})();
