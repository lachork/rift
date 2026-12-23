/* Champion entrances and moving around: the cinematic plays on every deliberate pick and never gets stuck. node test/fx.e2e.js
   Serves web/ like GitHub Pages does, so build first (python3 build/build_web.py). */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..", "web"); let fails = 0; const ok = (n, v, why = "") => { console.log(v ? "ok  " : "FAIL", n, v ? "" : why); if (!v) fails++; };
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const s = http.createServer((q, a) => { let u = decodeURIComponent(q.url.split("?")[0]).replace(/^\/rift/, ""); if (u === "/" || u === "") u = "/index.html"; const f = path.join(dir, u); if (!f.startsWith(dir) || !fs.existsSync(f)) { a.statusCode = 404; return a.end(); } a.setHeader("content-type", T[path.extname(f)] || "text/plain"); a.end(fs.readFileSync(f)); });
  await new Promise(r => s.listen(0, r)); const U = `http://localhost:${s.address().port}/rift/`;
  const b = await chromium.launch(), errs = [];

  async function page(opts, level = "full", pre){
    const c = await b.newContext({ serviceWorkers: "block", ...opts }), p = await c.newPage();
    p.on("pageerror", e => errs.push(String(e))); p.on("console", m => m.type() === "error" && errs.push(m.text()));
    await p.addInitScript(l => { try { localStorage.setItem("rcs.fx", JSON.stringify(l)); localStorage.setItem("rcs.welcomed", "true"); } catch {} }, level); if (pre) await p.addInitScript(pre);
    await p.goto(U); await up(p);
    /* count every cinematic entrance the page shows from now on */
    await p.evaluate(() => { window.__cine = []; new MutationObserver(m => m.forEach(r => r.addedNodes.forEach(n => n.classList && n.classList.contains("cx-in") && window.__cine.push(current || n.textContent)))).observe(document.getElementById("fx"), { childList: true }); });
    return p;
  }
  const up = p => p.waitForFunction(() => !document.getElementById("intro") && typeof CHAMPS !== "undefined" && CHAMPS.length && BLD && KIT && typeof FX !== "undefined");
  const cine = p => p.evaluate(() => window.__cine.length);
  /* nothing left over: no scene, no stray motion layers, the champion page fully visible and showing who the address says */
  const settled = async (p, want) => { await p.waitForFunction(() => !document.querySelector("#fx .cx") && !(document.getElementById("panelWrap").getAnimations().some(a => a.playState === "running")), null, { timeout: 6000 }).catch(() => {});
    return p.evaluate(w => { const wrap = document.getElementById("panelWrap"), h = decodeURIComponent(location.hash.slice(1)), name = document.querySelector("#panel .hero h2,#panel .hero strong,#panel .hero .nm");
      const visible = getComputedStyle(wrap).opacity === "1" || wrap.dataset.open === "false";
      return { cur: current, hash: h, scene: !!document.querySelector("#fx .cx"), visible, shows: w ? wrap.dataset.open === "true" && document.getElementById("panel").textContent.includes(byId[w].n) : true, good: (w || null) === current && (w || "") === h && !document.querySelector("#fx .cx") && visible }; }, want || null); };
  const pick = (p, id) => p.click(`#grid [data-pick="${id}"]`);
  const back = p => p.click("#back");
  const show = r => JSON.stringify(r);

  /* ----- desktop ----- */
  let p = await page({ viewport: { width: 1366, height: 768 } });
  await pick(p, "Ahri"); await wait(2200); let r = await settled(p, "Ahri"); ok("opening a champion plays the entrance", await cine(p) === 1 && r.good && r.shows, show(r));
  await back(p); await wait(700); r = await settled(p, null); ok("back to the list", r.good, show(r));
  await pick(p, "Ahri"); await wait(2200); r = await settled(p, "Ahri"); ok("opening the same champion again plays it again", await cine(p) === 2 && r.good, `entrances ${await cine(p)} ${show(r)}`);
  await back(p); await wait(700); await pick(p, "Zed"); await wait(2200); r = await settled(p, "Zed"); ok("a different champion plays it too", await cine(p) === 3 && r.good, show(r));
  await back(p); await wait(700); await pick(p, "Ahri"); await wait(2200); r = await settled(p, "Ahri"); ok("coming back to one you saw before plays it", await cine(p) === 4 && r.good, show(r));
  let n = await cine(p); for (const t of ["runes", "play", "lane", "build"]) { const tb = await p.$(`#panel [data-stab="${t}"]`); if (tb) { await tb.click(); await wait(500); } }
  r = await settled(p, "Ahri"); ok("switching champion tabs doesn't replay it", await cine(p) === n && r.good, show(r));
  await p.evaluate(() => renderAll()); await wait(400); ok("an ordinary redraw doesn't replay it", await cine(p) === n);
  await p.click(".role-btn[data-role=\"Mid\"]").catch(() => {}); await wait(600); r = await settled(p, "Ahri"); ok("changing a filter doesn't replay it", await cine(p) === n && r.good, show(r));
  await p.evaluate(() => go("Ahri")); await wait(600); ok("going to the champion already open doesn't replay it", await cine(p) === n);
  /* a related link inside the sheet */
  const rl = p.locator('#panel button[data-open]:not([data-open^="vs-"]):visible'); if (!await rl.count()) { const mt = await p.$('#panel [data-stab="lane"]'); if (mt) { await mt.click(); await wait(500); } }
  const rel = await rl.count() ? rl.first() : null; if (rel) { const id = await rel.getAttribute("data-open"); await rel.click(); await wait(2200); r = await settled(p, id); ok("a related link plays the entrance for the new champion", await cine(p) === n + 1 && r.good, show(r)); } else ok("a related link is there to test", false);
  /* the browser's back and forward buttons retrace your steps quietly */
  n = await cine(p); const before = await p.evaluate(() => current);
  await p.goBack(); await wait(1200); r = await settled(p, "Ahri"); ok("browser back goes to the previous champion", r.good && r.shows, show(r)); ok("browser back doesn't replay the entrance", await cine(p) === n);
  await p.goForward(); await wait(1200); r = await settled(p, before); ok("browser forward goes to the next one", r.good && r.shows, show(r));
  /* search: typing a name and pressing Enter is a pick too */
  await p.evaluate(() => { history.replaceState(null, "", location.pathname); route(); }); await wait(500); /* from the list: the search box is behind a full-screen champion */
  n = await cine(p); await p.fill("#q", "Jinx"); await p.press("#q", "Enter"); await wait(2200); r = await settled(p, "Jinx"); ok("search + Enter plays the entrance", await cine(p) === n + 1 && r.good, show(r)); await p.fill("#q", "").catch(() => {});
  /* refreshing an address */
  await p.goto(U + "#Jinx"); await up(p); await p.evaluate(() => { window.__cine = []; }); await wait(1500); r = await settled(p, "Jinx"); ok("refreshing a champion address opens that champion", r.good && r.shows, show(r));
  /* leaving while it plays */
  await p.goto(U); await up(p); await p.evaluate(() => { window.__cine = []; new MutationObserver(m => m.forEach(r => r.addedNodes.forEach(n => n.classList && n.classList.contains("cx-in") && window.__cine.push(1)))).observe(document.getElementById("fx"), { childList: true }); });
  /* two list entries in the history, so back always lands on the list whether or not the champion's address was written yet */
  for (const ms of [60, 200, 500, 900]) { await p.evaluate(() => { location.hash = "list-a"; }); await wait(150); await p.evaluate(() => { location.hash = "list-b"; }); await wait(400);
    await pick(p, "Ahri"); await wait(ms); await p.evaluate(() => history.back()); await wait(1800); r = await settled(p, null);
    ok(`browser back ${ms}ms into the entrance stays on the list`, r.cur === null && !r.scene && r.visible, show(r)); }
  await p.evaluate(() => { history.replaceState(null, "", location.pathname); route(); }); await wait(400);
  for (const ms of [80, 400]) { await pick(p, "Zed"); await wait(ms); await p.keyboard.press("Escape"); await wait(1200); r = await settled(p, "Zed"); ok(`skipping ${ms}ms in lands on the champion`, r.good && r.shows, show(r)); await back(p); await wait(700); }
  /* tapping several champions fast, where your finger actually lands */
  const at = async id => { const bx = await p.locator(`#grid [data-pick="${id}"]`).boundingBox(); return [bx.x + bx.width / 2, bx.y + bx.height / 2]; };
  const spots = [await at("Garen"), await at("Lux"), await at("Yasuo")]; for (const [x, y] of spots) { await p.mouse.click(x, y); await wait(70); }
  await wait(2500); r = await settled(p, await p.evaluate(() => current)); ok("rapid taps settle on one champion with nothing stuck", r.good && ["Garen", "Lux", "Yasuo"].includes(r.cur) && r.shows, show(r));
  ok("no motion layers left behind", await p.evaluate(() => document.getElementById("fx").children.length) === 0);
  /* art that won't load */
  await back(p); await wait(700); await p.route("**/assets/cine/Annie.webp", rt => rt.abort());
  n = await cine(p); await pick(p, "Annie"); await wait(1500); r = await settled(p, "Annie"); ok("missing art still opens the champion", r.good && r.shows, show(r));
  await back(p); await wait(700); const k0 = await p.evaluate(() => document.getElementById("fx").childElementCount); await pick(p, "Annie"); await wait(1200); r = await settled(p, "Annie"); ok("missing art doesn't flash an empty scene again", await cine(p) - n <= 1 && r.good, `entrances ${await cine(p) - n}`);
  await p.close();

  /* ----- animations off, and the system's reduced-motion setting ----- */
  for (const [name, opts, lvl] of [["animations off", {}, "off"], ["reduced motion", { reducedMotion: "reduce" }, "auto"]]) {
    p = await page({ viewport: { width: 1366, height: 768 }, ...opts }, lvl); await pick(p, "Ahri"); await wait(500); r = await settled(p, "Ahri"); ok(`${name}: opens at once, no entrance`, await cine(p) === 0 && r.good && r.shows, show(r)); await back(p); await wait(300); await pick(p, "Zed"); await wait(300); r = await settled(p, "Zed"); ok(`${name}: next one too`, await cine(p) === 0 && r.good, show(r)); await p.close(); }

  /* ----- phone ----- */
  p = await page({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await p.tap('#grid [data-pick="Ahri"]'); await wait(2200); r = await settled(p, "Ahri"); ok("phone: opening plays the entrance", await cine(p) === 1 && r.good && r.shows, show(r));
  await p.tap("#back"); await wait(700); r = await settled(p, null); ok("phone: back to the list", r.good, show(r));
  await p.tap('#grid [data-pick="Ahri"]'); await wait(2200); r = await settled(p, "Ahri"); ok("phone: same champion again plays it again", await cine(p) === 2 && r.good, show(r));
  ok("phone: nothing wider than the screen", await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await p.close();

  /* ----- the same champion twice in a row (Dec 21). Real mouse and touch, and what is really on screen in every frame: the splash loaded, solid and in place ----- */
  const film = p => p.evaluate(() => { const op = e => { let o = 1; for (let n = e; n && n.nodeType === 1; n = n.parentElement) o *= +getComputedStyle(n).opacity; return o; }; window.__film = { ms: {}, fly: 0, ring: 0, on: true }; const F = window.__film; let last = 0;
    const f = t => { if (!F.on || window.__film !== F) return; const s = document.querySelector("#fx .cx-in"), i = s && s.querySelector(".cx-h img"); if (i && i.complete && i.naturalWidth && i.style.visibility !== "hidden" && op(i) > .85 && Math.abs(s.querySelector(".cx-cam").getBoundingClientRect().left) < innerWidth * .15) { const n = s.querySelector(".cx-t strong").textContent; F.ms[n] = (F.ms[n] || 0) + (last ? t - last : 0); }
      F.fly += document.querySelector("#fx .fx-fly") ? 1 : 0; F.ring += document.querySelector("#fx .fx-lock,#fx .pg-up") ? 1 : 0; last = t; requestAnimationFrame(f); }; requestAnimationFrame(f); });
  const cut = p => p.evaluate(() => { window.__film.on = false; return window.__film; });
  const mid = async (p, sel) => { const l = p.locator(sel).locator("visible=true").first(); await l.scrollIntoViewIfNeeded(); await wait(150); const bx = await l.boundingBox(); return [bx.x + bx.width / 2, bx.y + bx.height / 2]; };
  const whole = p => p.evaluate(() => { const o = s => { const e = document.querySelector(s); return !e || +getComputedStyle(e).opacity > .95; }, i = document.querySelector("#panel .hero img"); return o("#panel .hero .pic") && o("#panel .hero img") && !!(i && i.complete && i.naturalWidth) && document.getElementById("fx").children.length === 0; });
  const top = async p => { await p.evaluate(() => { history.replaceState(null, "", location.pathname); mode = "champ"; current = null; sheetTab = "build"; route(); scrollTo(0, 0); }); await wait(800); };
  p = await page({ viewport: { width: 1920, height: 1080 } }); await wait(900);
  for (const [i, gap] of [40, 80, 120, 200, 300, 450].entries()) { const id = ["Ahri", "Ashe", "Annie", "Akali", "Amumu", "Anivia"][i], q = await mid(p, `#grid [data-pick="${id}"]`); await film(p); await p.mouse.click(...q); await wait(gap); await p.mouse.click(...q); await wait(2600); const m = await cut(p); r = await settled(p, id); ok(`double-click (${gap}ms apart) shows the champion`, m.ms[id] > 400 && r.good && r.shows && await whole(p), JSON.stringify(m.ms) + show(r)); await top(p); }
  { let q = await mid(p, '#grid [data-pick="Zed"]'); await p.mouse.click(...q); await p.waitForFunction(() => { const o = q => { const e = document.querySelector("#fx .cx-in " + q); return e && +getComputedStyle(e).opacity === 1; }; return o(".cx-cam") && o(".cx-t") && o(".cx-t strong"); }); await wait(120); await p.mouse.click(...q); await wait(60); /* inert: it is on its way out because of the tap, not because it had finished */ const gone = await p.evaluate(() => { const s = document.querySelector("#fx .cx"); return !s || s.inert; }); await wait(1300); ok("a later tap still skips it", gone && await p.evaluate(() => !document.querySelector("#fx .cx") && current === "Zed")); await top(p);
    q = await mid(p, '#grid [data-pick="Ahri"]'); const q2 = await mid(p, '#grid [data-pick="Annie"]'); await film(p); await p.mouse.click(...q); await wait(110); await p.mouse.click(...q2); await wait(2800); let m = await cut(p); r = await settled(p, "Annie"); ok("another champion tapped straight after wins", m.ms.Annie > 400 && r.good && r.shows, JSON.stringify(m.ms) + show(r)); await top(p);
    await film(p); await p.fill("#q", "Jinx"); await p.press("#q", "Enter"); await wait(120); await p.keyboard.press("Enter"); await wait(2600); m = await cut(p); r = await settled(p, "Jinx"); ok("Enter pressed twice in the search shows the champion", m.ms.Jinx > 400 && r.good, JSON.stringify(m.ms)); await top(p); await p.fill("#q", ""); await wait(300);
    await film(p); await p.focus('#grid [data-pick="Ahri"]'); for (let i = 0; i < 8; i++) { await p.keyboard.down("Enter"); await wait(90); } await p.keyboard.up("Enter"); await wait(2400); m = await cut(p); r = await settled(p, "Ahri"); ok("Enter held down shows the champion", m.ms.Ahri > 400 && r.good, JSON.stringify(m.ms)); await top(p);
    /* the same page again from another tab: Rift used to think it was still open and skipped the entrance */
    await p.evaluate(() => { glog = [{ t: Date.now(), me: "Lux", win: true, foes: [], k: "x" }]; go("games"); }); await wait(900); await p.click('[data-rkview="games"]'); await wait(600); for (const turn of ["first", "second"]) { await film(p); await p.mouse.click(...await mid(p, '[data-gmgame="Lux"]')); await wait(2600); m = await cut(p); r = await settled(p, "Lux"); ok(`from Games, the ${turn} time`, m.ms.Lux > 400 && r.good, JSON.stringify(m.ms) + show(r)); await p.click("#back"); await wait(900); }
    await p.evaluate(() => { glog = []; go("vs-Ahri"); }); await wait(1300); for (const turn of ["first", "second"]) { await film(p); await p.mouse.click(...await mid(p, '#panel [data-open="Ahri"]')); await wait(2600); m = await cut(p); r = await settled(p, "Ahri"); ok(`from Counter, the ${turn} time`, m.ms.Ahri > 400 && r.good, JSON.stringify(m.ms) + show(r)); await p.click("#back"); await wait(900); }
    /* the enemy that is already up, clicked again: the portrait flies in again */
    q = await mid(p, '#grid [data-pick="Ahri"]'); await film(p); await p.mouse.click(...q); await wait(2600); m = await cut(p); ok("the same enemy clicked again in Counter plays again", m.fly > 0 && await whole(p) && await p.evaluate(() => mode === "counter" && enemy === "Ahri"), JSON.stringify(m)); await top(p);
    /* the champion whose page is already open: it plays again over the same page */
    await p.mouse.click(...await mid(p, '#grid [data-pick="Ahri"]')); await wait(2600); await p.click('#panel [data-stab="learn"]'); await wait(700); await p.evaluate(() => { document.getElementById("panelWrap").scrollTop = 120; window.__at = document.getElementById("panelWrap").scrollTop; window.__node = document.querySelector("#panel .hero"); }); await film(p); await p.evaluate(() => FX.open("Ahri")); await wait(2600); m = await cut(p); r = await settled(p, "Ahri");
    ok("picking the open champion plays it again and keeps the tab and the scroll", m.ms.Ahri > 400 && r.good && await p.evaluate(() => sheetTab === "learn" && document.getElementById("panelWrap").scrollTop === window.__at && document.querySelector("#panel .hero") === window.__node) && (await p.evaluate(() => { document.getElementById("panelWrap").scrollTop = 0; }), await wait(200), await whole(p)) /* the hero is tall enough to scroll now, and its portrait fades as you read on, so it is looked at from the top */, JSON.stringify(m.ms) + show(r)); await top(p);
    /* My mains: a practice goal or a saved build opens a champion too */
    await p.evaluate(() => { favs = new Set(["Ahri"]); planDone = { Ahri: { x: 1 } }; savedB = [{ t: 5, c: "Zed", b: defB(byId.Zed).id, l: "Test", i: [], f: [], p: META.patch }]; view = "mains"; route(); }); await wait(900); if (await p.locator("[data-svopen]").count()) { await film(p); await p.mouse.click(...await mid(p, "[data-svopen]")); await wait(2600); m = await cut(p); r = await settled(p, "Zed"); ok("a saved build opens with the entrance", m.ms.Zed > 400 && r.good, JSON.stringify(m.ms) + show(r)); } else ok("a saved build is there to test", false); await p.evaluate(() => { view = "all"; }); await top(p);
    /* Back pressed twice: the logo is right under it, and pressing that starts Rift again */
    await p.click('#roles [data-role="Mid"]'); await wait(600); await p.mouse.click(...await mid(p, '#grid [data-pick="Ahri"]')); await wait(2600); await p.evaluate(() => { window.__same = true; }); q = await mid(p, "#back"); await p.mouse.click(...q); await wait(230); await p.mouse.click(...q); await wait(1500); ok("double-clicking Back only goes back", await p.evaluate(() => window.__same === true && current === null && role === "Mid").catch(() => false)); await p.close(); }
  /* art that is still loading: the tapped portrait is locked on to straight away. Art that takes too long: the page opens with the portrait flying in */
  p = await page({ viewport: { width: 1366, height: 768 } }); await wait(900); let lag = 320; await p.route(/assets\/(cine|hd)\/.*webp/, async rt => { await wait(lag); rt.continue().catch(() => {}); });
  { let q = await mid(p, '#grid [data-pick="Ahri"]'); await film(p); await p.mouse.click(...q); await wait(90); await p.mouse.click(...q); await wait(3000); let m = await cut(p); r = await settled(p, "Ahri"); ok("slow art: the tap is answered, then the champion shows", m.ring > 0 && m.ms.Ahri > 400 && r.good, JSON.stringify(m)); await top(p);
    lag = 2500; q = await mid(p, '#grid [data-pick="Zed"]'); await film(p); await p.mouse.click(...q); await wait(2200); m = await cut(p); r = await settled(p, "Zed"); ok("very slow art: the page doesn't wait, and the portrait flies in", m.fly > 0 && r.good && r.shows, JSON.stringify(m) + show(r)); await p.close(); }
  /* touch */
  p = await page({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await wait(900);
  for (const gap of [60, 150, 300]) { const q = await mid(p, '#grid [data-pick="Annie"]'); await film(p); const c0 = await cine(p); await p.touchscreen.tap(...q); await wait(gap); await p.touchscreen.tap(...q); await wait(2700); const m = await cut(p); r = await settled(p, "Annie"); ok(`phone: double-tap (${gap}ms apart) shows the champion, once`, m.ms.Annie > 400 && await cine(p) === c0 + 1 && r.good && await whole(p), `${JSON.stringify(m.ms)} entrances ${await cine(p) - c0} ${show(r)}`); await top(p); }
  { await p.touchscreen.tap(...await mid(p, '#grid [data-pick="Ahri"]')); await wait(2600); const q = await p.evaluate(() => { const b = document.querySelector('#panel [data-stab="runes"]').getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }); await top(p); for (const ms of [750, 1040]) { await p.touchscreen.tap(...await mid(p, '#grid [data-pick="Ahri"]')); await wait(ms); await p.touchscreen.tap(...q); await wait(1400); r = await settled(p, "Ahri"); ok(`phone: a tap that skips (${ms}ms) doesn't press the button hidden underneath`, r.good && await p.evaluate(() => sheetTab === "build"), show(r)); await top(p); } }
  await p.close();
  /* light and off: no scene to catch the second click, so it must not press whatever the page has there */
  for (const lvl of ["lite", "off"]) { p = await page({ viewport: { width: 1366, height: 768 } }, lvl); await wait(900); const t = await p.evaluate(async () => { go("Ahri"); await new Promise(r => setTimeout(r, 900)); const b = [...document.querySelectorAll("#panel [data-bt]")].find(e => e.getAttribute("aria-pressed") !== "true").getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2; history.replaceState(null, "", location.pathname); current = null; route(); await new Promise(r => setTimeout(r, 700)); for (let s = 0; s < 3000; s += 4) { scrollTo(0, s); const c = document.elementFromPoint(x, y).closest("[data-pick]"); if (c) { window.__b = JSON.stringify(selB); return [x, y, c.dataset.pick]; } } }); await wait(500); await p.mouse.click(t[0], t[1]); await wait(130); await p.mouse.click(t[0], t[1]); await wait(900); r = await settled(p, t[2]); ok(`${lvl}: a double-click opens the champion and changes nothing on its page`, r.good && r.shows && await p.evaluate(() => window.__b === JSON.stringify(selB)), show(r)); await p.close(); }

  /* ----- the other big scenes, and the small things that can be interrupted ----- */
  p = await page({ viewport: { width: 1366, height: 900 } }); await wait(900);
  { const team = f => p.evaluate(f => { Object.assign(game, { me: "MissFortune", foes: f, bld: null, mePos: null, team: [], apos: {} }); saveGame(); gameSheet = false; if (mode !== "game") go("game"); else renderAll(); }, f), T1 = ["Malphite", "LeeSin", "Ahri", "Jinx", "Thresh"], scene = c => p.evaluate(c => !!document.querySelector("#fx ." + c), c);
    await team(T1); await wait(1200); let q = await mid(p, "#gshow"); await p.mouse.click(...q); await wait(110); await p.mouse.click(...q); await wait(800); ok("double-clicking Show my build still plays the loading screen", await scene("cx-mx") && await p.evaluate(() => [...document.querySelectorAll("#fx .mx-c")].filter(e => +getComputedStyle(e).opacity > .9 && e.getBoundingClientRect().bottom > 0 && e.getBoundingClientRect().top < innerHeight).length === 6)); await wait(2300);
    await p.click("#pclose"); await wait(600); await p.mouse.click(...await mid(p, "#gshow")); await wait(500); ok("once per game", !await scene("cx-mx") && await p.evaluate(() => gameSheet)); await wait(900); await p.click("#pclose"); await wait(600); await p.click("[data-gclear]"); await wait(900); await team(T1); await wait(900); await p.mouse.click(...await mid(p, "#gshow")); await wait(700); ok("a new game with the same teams gets its own", await scene("cx-mx")); await wait(2600);
    await p.evaluate(() => { gameTab = "timers"; gameSheet = true; renderPanel(); }); await wait(900); q = await mid(p, '[data-log="win"]'); await p.mouse.click(...q); await wait(110); await p.mouse.click(...q); await wait(800); ok("double-clicking Won still shows Victory, and logs one game", await scene("cx-rz") && await p.evaluate(() => glog.length === 1)); await wait(2600);
    /* numbers: the real one always wins */
    const n = await p.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), txt = () => (document.querySelector("#panel .vs-wr") || {}).textContent, lane = id => { game.lane = id; renderPanel(); return txt(); }; game.me = "Ahri"; game.foes = ["Zed", "Yasuo"]; gameTab = "build"; renderAll(); const z = lane("Zed"), y = lane("Yasuo"); lane("Zed"); FX.plan(); await w(200); lane("Yasuo"); await w(900); const a = txt(); lane("Zed"); FX.plan(); await w(200); FX.plan(); await w(1100); return { z, y, a, b: txt() }; }); ok("a win rate that is counting up never ends on the wrong number", n.z !== n.y && n.a === n.y && n.b === n.z, JSON.stringify(n));
    await p.evaluate(() => toast("Again")); await wait(1970); await p.evaluate(() => toast("Again")); await wait(500); ok("the same message twice stays up the second time", await p.evaluate(() => { const t = document.getElementById("toast"); return !t.hidden && +getComputedStyle(t).opacity === 1; }));
    await top(p); q = await mid(p, ".bar .gear"); await p.mouse.click(...q); await wait(120); await p.mouse.click(...q); await wait(600); ok("double-clicking the gear opens Settings and leaves it open", await p.evaluate(() => !document.getElementById("info").hidden)); await p.keyboard.press("Escape"); await wait(500);
    await p.mouse.click(...await mid(p, '#grid [data-pick="Ahri"]')); await wait(2600); await p.click('#panel [data-stab="play"]'); await p.waitForFunction(() => { const e = document.querySelector("#panel .cv"); return e && e.P && e.P.ready; }); await wait(300); q = await mid(p, "#panel .cv-big"); await p.mouse.click(...q); await wait(120); await p.mouse.click(...q); await wait(500); ok("double-clicking the combo plays it", await p.evaluate(() => document.querySelector("#panel .cv").P.on)); await wait(300); await p.click("#panel .cv-bar [data-cvp]"); await wait(150); ok("and pause still pauses", await p.evaluate(() => !document.querySelector("#panel .cv").P.on)); await p.close(); }
  /* automatic motion: one hiccup is one bad run, and leaving the window isn't a slow device */
  { p = await page({ viewport: { width: 1366, height: 768 } }, "auto", () => { Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 16 }); Object.defineProperty(navigator, "deviceMemory", { get: () => 8 }); }); await wait(900); await p.evaluate(() => { game.me = "Ahri"; game.foes = ["Zed"]; gameSheet = true; saveGame(); go("game"); window.__stall = ms => { const t = performance.now(); while (performance.now() - t < ms); }; window.__stallAt = (k, away) => { let n = 0; const f = () => { if (++n < k) return requestAnimationFrame(f); if (away) dispatchEvent(new Event("blur")); __stall(600); if (away) dispatchEvent(new Event("focus")); }; requestAnimationFrame(f); }; }); await wait(1500); const L0 = await p.evaluate(() => FX.level);
    await p.evaluate(() => { FX.sheetIn(); FX.plan(); FX.plan(); __stallAt(11); }); await wait(2200); ok("one long pause doesn't switch the entrances off for a week", L0 === 2 && await p.evaluate(() => FX.level) === 2);
    await p.evaluate(() => FX.set("auto")); for (let i = 0; i < 3; i++) { await p.evaluate(() => { FX.plan(); __stallAt(11, true); }); await wait(2200); } ok("switching to your game mid-animation doesn't either", await p.evaluate(() => FX.level) === 2);
    for (let i = 0; i < 3; i++) { await p.evaluate(() => { FX.plan(); __stallAt(11); }); await wait(2200); } ok("a device that really is slow, three times running, still gets light motion", await p.evaluate(() => FX.level) === 1);
    await p.evaluate(() => { FX.set("full"); window.__stop = MICRO.loading([...document.querySelectorAll("button.icon-btn")].find(b => b.offsetWidth > 60), "Checking"); }); await wait(500); const loops = () => p.evaluate(() => document.getAnimations().filter(a => a.effect.getComputedTiming().iterations === Infinity && a.playState === "running").length), l1 = await loops(); await p.evaluate(() => document.documentElement.classList.add("idle")); await wait(200); ok("nothing keeps moving once you leave the window, not even a waiting light", l1 > 0 && await loops() === 0); await p.close(); }

  const bad = errs.filter(e => !/Annie\.webp|ERR_FAILED|Failed to load resource/.test(e)); console.log("errors", bad); if (bad.length) fails++;
  await b.close(); s.close(); console.log("fails", fails); process.exit(fails ? 1 : 0);
})().catch(e => { console.log("STOP", String(e).slice(0, 900)); process.exit(1); });
