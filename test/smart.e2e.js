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

  console.log("errors", errs); if (errs.length) fails++; await b.close(); s.close(); console.log("fails", fails); process.exit(fails ? 1 : 0);
})();
