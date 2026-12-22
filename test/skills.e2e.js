/* Skill order and combo for every champion, on the Build tab of the champion page and of In game: the level plan follows the game's own rules,
   the combo exists and uses real keys, each has one short sentence, and nothing is wider than its column at five screen sizes.
   Also the opening card (Ranked and Swift Play) and the live level. node test/skills.e2e.js (build first: python3 build/build_web.py) */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..", "web"); let fails = 0; const ok = (n, v, why = "") => { console.log(v ? "ok  " : "FAIL", n, v ? "" : why); if (!v) fails++; };
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
(async () => {
  const s = http.createServer((q, a) => { let u = decodeURIComponent(q.url.split("?")[0]).replace(/^\/rift/, ""); if (u === "/" || u === "") u = "/index.html"; const f = path.join(dir, u); if (!f.startsWith(dir) || !fs.existsSync(f)) { a.statusCode = 404; return a.end(); } a.setHeader("content-type", T[path.extname(f)] || "text/plain"); a.end(fs.readFileSync(f)); });
  await new Promise(r => s.listen(0, r)); const U = `http://localhost:${s.address().port}/rift/`, b = await chromium.launch(), errs = [];
  async function page(w, h){ const m = w < 900, p = await b.newPage({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m, serviceWorkers: "block" }); p.setDefaultTimeout(180000); p.on("pageerror", e => errs.push(`${w}: ${e}`)); p.on("console", x => x.type() === "error" && errs.push(x.text()));
    await p.addInitScript(() => { localStorage.setItem("rcs.fx", '"off"'); localStorage.setItem("rcs.welcomed", "true"); }); await p.goto(U); await p.waitForFunction(() => typeof FX !== "undefined" && CHAMPS.length && BLD && KIT && MOVES && !document.getElementById("intro")); return p; }

  /* ----- the rules, for every champion and every path they have ----- */
  const p = await page(1366, 768);
  const R = await p.evaluate(() => {
    const bad = [], combo = [], say = []; let n = 0;
    /* most points per ability; the ultimate (or none); free = ranked before the first point */
    const X = { Jayce: { max: { Q: 6, W: 6, E: 6, R: 0 }, ult: false }, Udyr: { max: { Q: 6, W: 6, E: 6, R: 6 }, ult: false }, Yuumi: { max: { Q: 6, W: 4, E: 5, R: 3 }, have: { W: 1 } }, Aphelios: { none: true } };
    for (const c of CHAMPS) {
      const x = X[c.n] || {}, max = x.max || { Q: 5, W: 5, E: 5, R: 3 };
      for (const bl of buildsOf(c)) { const v = viewOf(c, bl), lv = levelPlan(v).lv; n++;
        if (x.none) { if (lv.length) bad.push(`${c.n}: has a plan`); continue; }
        if (lv.length !== 18) { bad.push(`${c.n}: ${lv.length} points`); continue; }
        const pts = { Q: 0, W: 0, E: 0, R: 0, ...(x.have || {}) }, spent = { Q: 0, W: 0, E: 0, R: 0 };
        lv.forEach((k, i) => { pts[k]++; spent[k]++; const L = i + 1; if (x.ult === false || k !== "R") { if (pts[k] > Math.ceil(L / 2)) bad.push(`${c.n}: ${k} rank ${pts[k]} at level ${L}`); } });
        for (const k of "QWER") if (spent[k] > max[k]) bad.push(`${c.n}: ${spent[k]} points in ${k}`);
        if (x.ult !== false && [6, 11, 16].some(L => lv[L - 1] !== "R")) bad.push(`${c.n}: no ultimate at 6, 11 or 16`);
        const first = v.s.split(">")[0].trim()[0]; if (spent[first] !== max[first]) bad.push(`${c.n}: ${first} isn't finished`); }
      const S = COMBO.steps(c), keys = S.flatMap(z => z.acts.map(a => a.k)); if (S.length < 2 || !keys.length || S.some(z => !z.acts.length) || keys.some(k => !/^([QWERqwer][1-3]?|AA|Flash|jump|run|catch|charge)$/.test(k))) combo.push(`${c.n}: ${keys.join()}`);
      const d = document.createElement("div"); d.innerHTML = comboHTML(c); if (d.querySelectorAll(".cstep").length !== S.length) combo.push(`${c.n}: ${d.querySelectorAll(".cstep").length} pictures for ${S.length} steps`);
      for (const [w, t] of [["combo", comboWhen(c)], ["max", x.none ? "None needed." : maxWhy(c, "Q")]]) if (!/^[A-Z].{4,}[.!]$/.test(t) || t.length > 120 || /undefined|null|\.\s+[A-Z]/.test(t)) say.push(`${c.n} ${w}: ${t}`);
    }
    return { bad, combo, say, n, count: CHAMPS.length };
  });
  ok(`every level plan follows the game's rules (${R.n} paths, ${R.count} champions)`, !R.bad.length, [...new Set(R.bad)].slice(0, 12).join(" | "));
  ok("every combo has steps with real keys, one picture per step", !R.combo.length, R.combo.join(" | "));
  ok("the combo and the first ability each get one short sentence", !R.say.length, R.say.slice(0, 8).join(" | "));
  const known = await p.evaluate(() => ({ leona: levelPlan(byName.Leona).lv.join(""), azir: levelPlan(byName.Azir).lv[0], jayce: levelPlan(byName.Jayce).lv.join(""), ahri: levelPlan(byName.Ahri).lv.join("") }));
  ok("known orders come out right (Leona starts Q, E; Azir starts W; Jayce spends nothing on R)", known.leona.startsWith("QEWWWRW") && known.azir === "W" && !known.jayce.includes("R") && known.ahri === "QWEQQRQWQWRWWEEREE", JSON.stringify(known));

  /* ----- both build views draw it, with the same order ----- */
  const V = await p.evaluate(async () => { const out = []; for (const id of ["Jinx", "Ahri", "Garen", "Thresh", "Elise", "Udyr", "Aphelios", "Nunu", "AurelionSol", "Zed"]) { sheetTab = "build"; mode = "champ"; current = id; renderAll(); const a = document.querySelector('#panel .sg[data-g="build"] .skc'), one = a && [...a.querySelectorAll(".skc-lv b")].map(e => e.textContent).join("");
      resetGame(); game.me = id; game.foes = ["Garen", "LeeSin", "Ahri", "Sivir", "Soraka"]; game.team = []; autoSlots(); saveGame(); gameSheet = true; gameTab = "build"; mode = "game"; current = null; renderAll(); const g = document.querySelector("#panel .skc"), P = SKILL.plan(gameView(), foesNow()), two = g && [...g.querySelectorAll(".skc-lv b")].map(e => e.textContent).join("");
      const says = g ? [...g.querySelectorAll(".skc-say")].map(e => e.textContent) : [], ord = [...document.querySelectorAll("#panel > .sec")].map(e => ["verdict", "nowc", "buy", "skc"].find(k => e.classList.contains(k))).filter(Boolean).join();
      if (!a || !g || (id !== "Aphelios" && (one.length !== 18 || two !== (P.adapted || P.std).lv.join(""))) || !a.querySelector(".combo .cstep") || !g.querySelector(".combo .cstep") || says.length !== 2 || says.some(t => t.length < 10) || ord !== "verdict,nowc,buy,skc") out.push(`${id}: ${one}/${two}/${says.length}/${ord}`); } return out; });
  ok("both build views show the order, the combo and why, right after the items", !V.length, V.join(" | "));
  ok("they live in one place: no second skill order or combo on the Runes tab", await p.evaluate(() => { gameTab = "runes"; renderAll(); const r = !!document.querySelector("#panel .plainr") && !document.querySelector("#panel .skc,#panel .combo"); gameTab = "build"; renderAll(); return r; }));

  ok("the power timeline's item markers still explain themselves", await p.evaluate(() => { const d = document.createElement("div"); d.innerHTML = powerHTML(viewOf(byId.Jinx, buildsOf(byId.Jinx)[0])); const l = [...d.querySelectorAll(".tl-i")]; return l.length >= 2 && l.every(e => /\(.+\), about \d+:\d\d/.test(e.dataset.gx)); }));

  /* ----- the start of the match, by mode ----- */
  const O = await p.evaluate(async () => { const out = {}, view = (id, m) => { queue = m; resetGame(); game.me = id; game.foes = ["Garen", "LeeSin", "Ahri", "Caitlyn", "Thresh"]; game.team = []; autoSlots(); saveGame(); gameTab = "build"; mode = "game"; renderAll(); const e = document.querySelector("#panel .nowc"); return e ? e.textContent.replace(/\s+/g, " ") : ""; };
    out.r = view("Jinx", "ranked"); out.s = view("Jinx", "swift"); out.ap = view("Ahri", "swift"); out.jg = view("Vi", "swift"); out.sup = view("Lulu", "swift"); out.top = view("Malphite", "swift");
    const doran = []; for (const c of CHAMPS) { const v = viewOf(c, buildsOf(c)[0]); if (/Doran's/.test(openingBuy(v).items.join()) || /Doran's/.test(itemsText(v)) || /Doran's/.test(itemStrip(v))) doran.push(c.n); } out.doran = doran;
    out.noIcon = !document.querySelector("#panel .nowc .ico:not([style*=background])"); toggleBought(gameView().core[0]); out.next = document.querySelector("#panel .nowc").textContent; queue = "ranked"; store.set("rcs.queue", queue); renderAll(); return out; });
  ok("ranked: Doran's, levels 1 to 3 and the first trip back", /Doran's/.test(O.r) && /Levels 1 to 3/.test(O.r) && /First trip back/.test(O.r) && !/Guardian/.test(O.r), O.r);
  ok("Swift Play: a Guardian's starter, what the rest of the 1,400 gold buys, and three points at once", /Guardian's (Hammer|Blade)/.test(O.s) && /1,400 gold/.test(O.s) && /You start at level 3/.test(O.s) && !/Doran/.test(O.s), O.s);
  ok("Swift Play: Orb for magic damage, the pet for junglers, World Atlas for supports", /Guardian's Orb/.test(O.ap) && /(Hatchling|Seedling|Pup)/.test(O.jg) && /World Atlas/.test(O.sup) && ![O.ap, O.jg, O.sup, O.top].some(t => /Doran/.test(t)), JSON.stringify([O.ap, O.jg, O.sup]));
  ok("nothing says Doran's in Swift Play: champion page, copied items, start step (all champions)", !O.doran.length, O.doran.join());
  ok("no broken picture for an item Rift has no picture of", O.noIcon);
  ok("once you own your first item, the card says what to buy next", /Buy next/.test(O.next) && !/First two minutes/.test(O.next), O.next);

  /* ----- adapted, and the level from a live game ----- */
  const L = await p.evaluate(async () => { resetGame(); game.me = "Caitlyn"; game.foes = ["Garen", "LeeSin", "Ahri", "Draven", "Thresh"]; game.team = ["Malphite", "Vi", "Orianna", "Leona"]; autoSlots(); saveGame(); gameTab = "build"; mode = "game"; renderAll(); const q = s => document.querySelector("#panel .skc " + s), out = { tag: !!q(".skt.ad"), why: q(".skc-s .skc-say").textContent, ch: document.querySelectorAll("#panel .skc .ch").length };
    setLiveLv("Caitlyn", 7); out.now = q(".skc-lv .now b").textContent + "|" + q(".skc-s .skc-say").textContent; setLiveLv("Jinx", 9); out.other = !q(".now"); setLiveLv(null); out.off = !q(".now"); queue = "swift"; renderAll(); out.swift = !q(".skt.ad"); queue = "ranked"; renderAll(); return out; });
  ok("a dangerous lane shows Adapted, the reason and which levels changed", L.tag && /Draven/.test(L.why) && L.ch === 2, JSON.stringify(L));
  ok("in a live game it marks your level and says where the point goes", /^Q\|Level 7: put your point in .*\(Q\)/.test(L.now) && L.other && L.off, JSON.stringify(L));
  ok("Swift Play doesn't move an ability to level 2: you start with all three", L.swift, JSON.stringify(L));

  /* ----- Watch it opens the replay in place, and closes it again ----- */
  await p.evaluate(() => { sheetTab = "build"; go("Ahri"); }); await p.click("[data-skcv]"); await p.waitForSelector(".skc .cv canvas"); await p.waitForTimeout(700);
  ok("Watch it opens the replay under the combo, without leaving the tab", await p.evaluate(() => { const e = document.querySelector(".skc .cv"); return sheetTab === "build" && !!e.P && e.getBoundingClientRect().height > 100 && document.querySelector("[data-skcv]").getAttribute("aria-expanded") === "true"; }));
  await p.click("[data-skcv]"); await p.waitForTimeout(200); ok("and Close puts it away", await p.evaluate(() => !document.querySelector(".skc .cv"))); await p.close();

  /* ----- nothing wider than its column, every champion, five sizes ----- */
  for (const [w, h] of [[360, 740], [390, 844], [768, 1024], [1366, 768], [1920, 1080]]) { const q = await page(w, h);
    const o = await q.evaluate(async () => { const out = [], wide = (id, where) => { const k = document.querySelector("#panel .skc"); if (!k) { out.push(`${id} ${where}: missing`); return; } const r = k.getBoundingClientRect(), P = document.getElementById("panel"); if (P.scrollWidth > P.clientWidth + 1 || document.documentElement.scrollWidth > innerWidth + 1) out.push(`${id} ${where}: page ${P.scrollWidth}>${P.clientWidth}`);
        for (const e of k.querySelectorAll(".cstep,.skc-lv,.order,.skc-say,.skc-w,h3")) { const x = e.getBoundingClientRect(); if (x.right > r.right + 1 || x.left < r.left - 1) out.push(`${id} ${where}: ${e.className || e.tagName} ${Math.round(x.left - r.left)}..${Math.round(x.right - r.left)} of ${Math.round(r.width)}`); } };
      sheetTab = "build"; mode = "champ"; for (const c of CHAMPS) { current = c.id; renderAll(); wide(c.id, "page"); } current = null;
      for (const c of CHAMPS) { resetGame(); game.me = c.id; saveGame(); gameSheet = true; gameTab = "build"; mode = "game"; renderAll(); wide(c.id, "game"); }
      for (const id of ["Elise", "Zed", "Gnar", "Nunu", "AurelionSol", "Renata", "Camille", "Jayce"]) { resetGame(); game.me = id; game.foes = ["Mordekaiser", "Nunu", "TwistedFate", "Draven", "Renata"]; game.team = ["TahmKench", "JarvanIV", "MissFortune"].filter(x => x !== id); autoSlots(); saveGame(); renderAll(); wide(id, "full game"); }
      return out; });
    ok(`all 173 champions fit at ${w}x${h}, on both build views`, !o.length, `${o.length}: ${o.slice(0, 6).join(" | ")}`); await q.close(); }

  /* ----- the whole top of the build view in one screen ----- */
  for (const [w, h] of [[390, 844], [1366, 768]]) { const q = await page(w, h);
    const o = await q.evaluate(async H => { const out = []; for (const m of ["swift", "ranked"]) for (const id of ["Jinx", "Caitlyn", "Ashe", "MissFortune", "Ahri", "Garen", "Lux"]) { queue = m; resetGame(); game.me = id; game.foes = ["Garen", "LeeSin", "Zed", "Ezreal", "Thresh"]; game.team = ["Malphite", "Vi", "Orianna", "Lulu"]; autoSlots(); saveGame(); gameSheet = true; gameTab = "build"; mode = "game"; renderAll(); await new Promise(r => requestAnimationFrame(r)); const y = [...document.querySelectorAll("#panel .skc .cstep")].pop().getBoundingClientRect().bottom; if (y > H) out.push(`${m} ${id} ${Math.round(y - H)} px past`); } return out; }, h);
    ok(`picks, what to do now, items, skill order and combo all fit one screen at ${w}x${h}`, !o.length, o.join(" | ")); await q.close(); }
  console.log("errors", errs); if (errs.length) fails++; await b.close(); s.close(); console.log("fails", fails); process.exit(fails ? 1 : 0);
})().catch(e => { console.log("STOP", String(e).slice(0, 900)); process.exit(1); });
