/* Everything fits on every screen: phones, tablets, laptops with display scaling, big and ultrawide monitors.
   No page scrolls sideways, nothing sits past an edge, fixed and sticky parts stay inside the window, and dialogs fit.
   node test/fit.e2e.js (build first: python3 build/build_web.py)   FIT_QUICK=1 checks five sizes only */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..", "web"); let fails = 0, checks = 0; const bad = [];
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const wait = ms => new Promise(r => setTimeout(r, ms));
/* width × height in CSS pixels; the odd ones are what Windows laptops give a page at 125% and 150% scaling */
const SIZES = [[360, 640], [390, 844], [430, 932], [600, 960], [768, 1024], [820, 1180], [1024, 600], [1024, 768], [853, 440], [1093, 574], [1280, 600], [1280, 720], [1366, 768], [1440, 900], [1536, 864], [1600, 900], [1920, 1080], [2560, 1080], [2560, 1440], [3440, 1440], [3840, 2160]];
const QUICK = [[390, 844], [853, 440], [1093, 574], [1366, 768], [3440, 1440]];

/* runs in the page: every visible thing that pokes past the window's left/right edge (unless a scrolling or clipping box around it hides
   the overflow on purpose), every fixed or sticky part that sits past the top or bottom, and whether the page scrolls sideways */
function measure() {
  const W = innerWidth, H = innerHeight, out = [], de = document.documentElement;
  if (de.scrollWidth > W + 1) out.push(`page scrolls sideways (${de.scrollWidth} > ${W})`);
  const clipped = el => { for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) { const s = getComputedStyle(a); if (/(auto|scroll|hidden|clip)/.test(s.overflowX) || s.position === "fixed") return a; } return null; };
  const name = el => el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + (el.classList.length ? "." + [...el.classList].slice(0, 2).join(".") : "");
  for (const el of document.body.querySelectorAll("*")) {
    if (el.closest("#intro,svg,[hidden],[aria-hidden='true'] .sr-only,.sr-only")) continue;
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
    const s = getComputedStyle(el); if (s.visibility === "hidden" || +s.opacity === 0) continue;
    const box = clipped(el);
    if (box) { /* inside a box: it may scroll inside it, but the box itself must be on screen (checked when the box is visited) */
      const b = box.getBoundingClientRect(), bs = getComputedStyle(box);
      if (s.position === "fixed" || s.position === "sticky") { if (r.right > W + 1 || r.left < -1) out.push(`${name(el)} sticks out sideways (${Math.round(r.left)}..${Math.round(r.right)} of ${W})`); }
      /* text or a control cut off by a box that hides overflow (art and backgrounds placed absolutely are allowed to bleed) */
      if (/(hidden|clip)/.test(bs.overflowX) && s.position !== "absolute" && !el.closest("[data-bleed],.hero-art,.splash") && (el.children.length === 0 || /^(BUTTON|A|INPUT|SELECT|IMG)$/.test(el.tagName)) && (r.right > b.right + 2 || r.left < b.left - 2) && getComputedStyle(el).textOverflow !== "ellipsis") out.push(`${name(el)} cut off by ${name(box)} (${Math.round(r.left)}..${Math.round(r.right)} in ${Math.round(b.left)}..${Math.round(b.right)})`);
      continue; }
    if (r.right > W + 1 || r.left < -1) out.push(`${name(el)} past the ${r.left < -1 ? "left" : "right"} edge (${Math.round(r.left)}..${Math.round(r.right)} of ${W})`);
    if (s.position === "fixed" && el.getAttribute("role") !== "status" && !el.classList.contains("skiplink") && (r.bottom > H + 1 || r.top < -1) && r.height <= H) out.push(`${name(el)} fixed but past the ${r.top < -1 ? "top" : "bottom"} (${Math.round(r.top)}..${Math.round(r.bottom)} of ${H})`);
  }
  /* the desktop side panel scrolls inside itself and must end inside the window */
  const pw = document.getElementById("panelWrap"); if (pw && innerWidth >= 900) { const s = getComputedStyle(pw), r = pw.getBoundingClientRect(); if (s.display !== "none" && s.position === "sticky" && r.top < H && r.bottom > H + 1) out.push(`side panel runs past the bottom (${Math.round(r.top)}..${Math.round(r.bottom)} of ${H})`); }
  /* dialogs: the box fits the window */
  for (const m of document.querySelectorAll(".modal:not([hidden]) .sc-box")) { const r = m.getBoundingClientRect(); if (r.width > W + 1 || r.height > H + 1 || r.left < -1 || r.right > W + 1) out.push(`dialog ${m.parentElement.id || ""} doesn't fit (${Math.round(r.width)}×${Math.round(r.height)} in ${W}×${H})`); }
  return [...new Set(out)].slice(0, 12);
}

(async () => {
  const s = http.createServer((q, a) => { let u = decodeURIComponent(q.url.split("?")[0]).replace(/^\/rift/, ""); if (u === "/" || u === "") u = "/index.html"; const f = path.join(dir, u); if (!f.startsWith(dir) || !fs.existsSync(f)) { a.statusCode = 404; return a.end(); } a.setHeader("Content-Type", T[path.extname(f)] || "application/octet-stream"); fs.createReadStream(f).pipe(a); });
  await new Promise(r => s.listen(0, r)); const U = `http://localhost:${s.address().port}/rift/`, b = await chromium.launch(), errs = [];
  const sizes = process.env.FIT_QUICK ? QUICK : SIZES;
  for (const [w, h] of sizes) {
    const phone = w < 900, ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: phone, hasTouch: phone, serviceWorkers: "block" }), p = await ctx.newPage();
    p.on("pageerror", e => errs.push(`${w}x${h} ${e}`));
    await p.addInitScript(() => { localStorage.setItem("rcs.fx", '"off"'); localStorage.setItem("rcs.welcomed", "true"); localStorage.setItem("rcs.favs", '["Jinx","Ahri","Thresh"]'); });
    await p.goto(U); await p.waitForFunction(() => typeof FX !== "undefined" && CHAMPS.length && BLD && KIT && !document.getElementById("intro"), null, { timeout: 30000 }); await wait(250);
    const look = async (what, fn) => { if (fn) { await p.evaluate(fn); await wait(350); } const o = await p.evaluate(measure); checks++; if (o.length) { fails++; bad.push(`${w}x${h} ${what}: ${o.join("; ")}`); } };
    await look("champion list");
    await look("My mains", () => { const m = document.querySelector("[data-mainsview]"); if (m) m.click(); });
    await look("Stats, records", () => { glog.unshift({ t: Date.now() - 3600e3, me: "Jinx", pos: "Bot", foes: ["Garen"], team: [], win: true, ok: null, k: "Jinx,Garen", auto: 1, it: ["Infinity Edge", "Berserker's Greaves"], st: { k: 7, d: 2, a: 9, cs: 210, len: 1800 } }); go("games"); });
    await look("Stats, a record's window", () => document.querySelector("#gamessec [data-rkrec]").click());
    await look("Stats, recent games", () => { document.querySelector("#rkdlg [data-rkclose]").click(); document.querySelector('[data-rkview="games"]').click(); });
    await look("Champions again", () => { const m = document.querySelector("[data-mainsview]"); if (m && m.getAttribute("aria-pressed") === "true") m.click(); go("home"); });
    for (const t of ["build", "runes", "play", "lane", "learn", "stats"]) await look(`Jinx sheet, ${t}`, `(() => { go("Jinx"); sheetTab = ${JSON.stringify(t)}; renderAll(); })()`);
    await look("Counter finder vs Ahri", () => go("vs-Ahri"));
    await look("Duos, Jinx", () => go("duo-Jinx"));
    for (const t of ["build", "lane", "timers"]) await look(`In game, ${t}`, `(() => { resetGame(); game.me = "Jinx"; game.foes = ["Garen","LeeSin","Ahri","Caitlyn","Thresh"]; game.team = ["Malphite","Vi","Orianna","Lulu"]; saveGame(); gameSheet = true; gameTab = ${JSON.stringify(t)}; go("game"); renderAll(); })()`);
    await look("In game, swap list open", () => { const x = document.querySelector("[data-swap],.lineup li button"); if (x) x.click(); });
    await look("Patch info dialog", () => { go("home"); infoOpen = true; renderInfo(); });
    await look("Screenshot scan dialog", () => { infoOpen = false; renderInfo(); openScan(); });
    console.log(`${w}x${h}`, bad.filter(x => x.startsWith(`${w}x${h} `)).length ? "FAIL" : "ok");
    await ctx.close();
  }
  await b.close(); s.close();
  for (const x of bad) console.log("FAIL", x);
  for (const e of [...new Set(errs)].slice(0, 10)) { console.log("FAIL page error", e); fails++; }
  console.log(`\n${checks} screens checked, ${fails} failed`); process.exit(fails ? 1 : 0);
})();
