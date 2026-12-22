/* ===== Clicks for builds, the game plan, results and saved builds ===== */
function buildClick(e){
  const t = s => e.target.closest(s); let x;
  if ((x = t("[data-bt]"))) { const [c, b] = x.dataset.bt.split(":"); selB[c] = b; FX.gl(keepScroll); return true; }
  if ((x = t("[data-stab]"))) { const ST = SHEET_TABS.map(t => t[0]), dr = Math.sign(ST.indexOf(x.dataset.stab) - ST.indexOf(sheetTab)); if (!dr) return true; sheetTab = x.dataset.stab; FX.gl(renderPanel); tabStart(".stabs"); FX.tabIn(dr); return true; }
  if (t("[data-chgjump]")) { sheetTab = "learn"; renderPanel(); const b = document.querySelector("#panel .pbox"); if (b) b.scrollIntoView({ block: "center" }); return true; }
  if ((x = t("[data-pinb]"))) { const [c, b] = x.dataset.pinb.split(":"), on = pinned[c] === b; if (on) delete pinned[c]; else pinned[c] = b; store.set("rcs.bpin", pinned); selB[c] = b; toast(on ? "Back to Rift's top pick" : "Saved. This is now your build for " + byId[c].n + "."); renderPanel(); return true; }
  if ((x = t("[data-cp]"))) { doCopy(x.dataset.cp, x.dataset.cid, x.dataset.cg); return true; }
  if (t("[data-fs]")) { document.getElementById("fsb").click(); infoOpen = false; renderInfo(); return true; }
  if (t("#info [data-welcome]")) { infoOpen = false; renderInfo(); }
  if ((x = t("[data-gitem]"))) { gItem = gItem === +x.dataset.gitem ? null : +x.dataset.gitem; /* tap again to close */ keepScroll(); return true; }
  if ((x = t("[data-gbuild]"))) { const me = byId[game.me]; if (!me) return true; /* your tap counts for this match (m): the next one opens on Best for this game */ game.bld = x.dataset.gbuild === "best" ? null : { c: me.id, b: x.dataset.gbuild, m: game.lk || "" }; gItem = null; bkReset(); saveGame(); FX.gl(keepScroll); return true; }
  if (t("[data-savegame]")) { saveGameBuild(); return true; }
  if ((x = t("[data-log]"))) { const win = x.dataset.log === "win", me = gameView(); addLog(win); keepScroll(); FX.result(win, me, me && me.blabel); return true; }
  if ((x = t("[data-logok]"))) { if (logStep && glog[0] && glog[0].k === logStep.key) { logStep.ok = glog[0].ok = x.dataset.logok === "1"; store.set("rcs.log", glog); } keepScroll(); return true; }
  if (t("[data-logundo]")) { if (logStep && glog[0] && glog[0].k === logStep.key) { forgetGame(glog[0]); glog.shift(); store.set("rcs.log", glog); logStep = null; } keepScroll(); return true; }
  if ((x = t("[data-logdel]"))) { glog.filter(g => String(g.t) === x.dataset.logdel).forEach(forgetGame); glog = glog.filter(g => String(g.t) !== x.dataset.logdel); store.set("rcs.log", glog); renderFavs(); return true; }
  if ((x = t("[data-svdel]"))) { if (/^\d{1,14}$/.test(x.dataset.svdel)) { goneLog["s" + x.dataset.svdel] = Date.now(); store.set("rcs.gone", goneLog); } savedB = savedB.filter(s => String(s.t) !== x.dataset.svdel); store.set("rcs.saved", savedB); renderFavs(); toast("Saved build deleted"); return true; }
  if ((x = t("[data-svcopy]"))) { const s = savedB.find(y => String(y.t) === x.dataset.svcopy); if (s) copyText(`${byId[s.c].n} ${s.l}${s.f && s.f.length ? ` vs ${s.f.map(id => (byId[id] || {}).n).filter(Boolean).join(", ")}` : ""} (patch ${s.p})\n${s.i.join(" > ")}`, "Build copied"); return true; }
  if ((x = t("[data-plan]"))) { const [c, k] = x.dataset.plan.split(":"), p = planDone[c] = planDone[c] || {}; if (p[k]) delete p[k]; else p[k] = 1; store.set("rcs.plan", planDone); keepScroll(); const b = document.querySelector(`[data-plan="${c}:${k}"]`); if (b) b.focus({ preventScroll: true }); const [d, n] = planCount(byId[c]); if (p[k] && d === n) toast(`${byId[c].n}'s plan is done. Nice work.`); return true; }
  if ((x = t("[data-planopen]"))) { sheetTab = "learn"; FX.open(x.dataset.planopen); return true; }
  if ((x = t("[data-oddopen]"))) { folds.odd = true; store.set("rcs.folds", folds); sheetTab = "build"; const id = x.dataset.oddopen, t0 = Date.now(), look = () => { const d = mode === "champ" && current === id && document.querySelector('[data-fold="odd"]'); if (d) d.scrollIntoView({ block: "nearest", behavior: FX.level ? "smooth" : "auto" }); else if (Date.now() - t0 < 2500) setTimeout(look, 150); }; /* the page is built behind the entrance, so wait for it */ FX.open(id); setTimeout(look, 450); return true; }
  if ((x = t("[data-svopen]"))) { const s = savedB.find(y => String(y.t) === x.dataset.svopen); if (s) { selB[s.c] = s.b; sheetTab = "build"; FX.open(s.c); } return true; }
  if ((x = t("[data-fxset]"))) { FX.set(x.dataset.fxset); FX.gl(renderInfo); toast(FX.level === 2 ? "Cinematic motion on" : FX.level ? "Light motion on" : "Motion off"); return true; }
  if (t("[data-smooth]")) { SMOOTH.run(); return true; }
  if (t("[data-info]")) { infoOpen = true; renderInfo(); document.querySelector("#info .pk-x").focus({ preventScroll: true }); return true; }
  if (t("[data-infoclose]") || e.target.id === "info") { infoOpen = false; renderInfo(); return true; }
  if ((x = t("[data-look]"))) { if (x.dataset.look === "cb") { cbOn = !cbOn; store.set("rcs.cb", cbOn); } else { bigOn = !bigOn; store.set("rcs.big", bigOn); } setLook(); renderInfo(); const b = document.querySelector(`#info [data-look="${x.dataset.look}"]`); if (b) b.focus({ preventScroll: true }); return true; }
  if (t("[data-offline]")) { saveOffline(); return true; }
  if (t("[data-bksave]")) { saveBackup(); return true; }
  if (t("[data-bkload]")) { pickBackup(); return true; }
  return false;
}
/* re-draw the panel without losing your place; the new content fades in so a change of build is easy to see */
function keepScroll(){ const w = document.getElementById("panelWrap"), y = w.scrollTop, a = document.activeElement, d = a && w.contains(a) && !a.id ? Object.entries(a.dataset)[0] : null; renderPanel(); w.scrollTop = y;
  /* the button you were on was replaced (its item changed): you're on the one that took its place */ if (d && !a.isConnected) { const n = [...w.querySelectorAll(`[data-${d[0].replace(/[A-Z]/g, x => "-" + x.toLowerCase())}]`)].find(e => e.dataset[d[0]] === d[1]); if (n) n.focus({ preventScroll: true }); } }

/* ===== Dark only ===== */
const theme = "dark";
function setTheme(){ document.documentElement.dataset.rift = "dark"; store.set("rcs.theme", "dark"); }

/* ===== Where everything comes from: patch, dates, coverage, what is an estimate, and the offline copy ===== */
let infoOpen = false, DL = null;
const OFF = window.RIFT_OFFLINE || null;
const daysOld = () => { const d = Date.parse(META.updated); return isNaN(d) ? null : Math.max(0, Math.floor((Date.now() - d) / 864e5)); };
function renderInfo(){
  const el = document.getElementById("info"); if (!infoOpen) { FX.shut(el, () => { if (!infoOpen) { el.hidden = true; el.innerHTML = ""; } }); return; } el.classList.toggle("still", !el.hidden); /* already open: this is a redraw, so it doesn't slide in again */ el.hidden = false;
  const cs = BLD && BLD.c ? Object.values(BLD.c) : [], all = cs.flatMap(x => x.b), real = all.filter(b => b.n), cur = real.filter(b => b.n[3] === META.patch), multi = cs.filter(x => x.b.length > 1).length;
  const wr = CHAMPS.filter(c => c.wr), games = wr.reduce((t, c) => t + c.wr[4], 0), st = STAT && STAT.c ? Object.values(STAT.c) : [], d = daysOld();
  const row = (b, s) => `<li><b>${b}</b><span>${s}</span></li>`;
  el.innerHTML = `<div class="sc-box" role="dialog" aria-modal="true" aria-labelledby="inf-h"><div class="sc-top"><strong id="inf-h">Patch ${esc(META.patch)}</strong><button class="pk-x" type="button" data-infoclose aria-label="Close">${ICON.x}</button></div>
    <p class="inf-d">Updated ${esc(META.updated)}${d != null ? `, ${d === 0 ? "today" : d === 1 ? "yesterday" : `${d} days ago`}` : ""}. ${OFF ? "This is your offline copy, so it stays on this patch. Save a new one from the live page after each patch." : d != null && d > 16 ? "That's older than usual, so a newer patch may be out." : "Rift checks for a new patch every Thursday evening."}</p>
    <ul class="inf-n">${row(CHAMPS.length, "champions")}${row(all.length, "builds")}${row(all.filter(b => b.own).length, "paths designed by Rift")}${row(games >= 1e6 ? (games / 1e6).toFixed(1) + "M" : fmtG(games), "ranked games behind the win rates")}</ul>
    <div class="setrow"><button class="icon-btn" type="button" data-welcome="open">How to use Rift</button>${document.documentElement.requestFullscreen && !document.getElementById("fsb").hidden ? `<button class="icon-btn" type="button" data-fs>Full screen</button>` : ""}</div>
    <h2 class="inf-s">Motion${SWITCHES.mood()}</h2><div class="seg" role="group" aria-label="Motion">${[["auto", "Automatic"], ["full", "Cinematic"], ["lite", "Light"], ["off", "Off"]].map(([k, l]) => `<button type="button" data-fxset="${k}" aria-pressed="${FX.pref === k}">${l}</button>`).join("")}</div><p class="note" style="margin:0 0 18px">${FX.pref === "off" ? "" : "Tap any big scene to skip it. "}${FX.pref === "auto" ? "Automatic" : "Rift"} uses ${FX.level === 2 ? "the full cinematic motion on this device" : FX.level ? (FX.pref === "auto" ? "light motion here, because this device was slowing down" : "light motion") : FX.pref === "auto" ? "no motion here, because your device asks for less movement" : "no motion"}. Nothing keeps moving while you're in your game.</p><button type="button" class="icon-btn" data-smooth style="margin:-6px 0 18px">Check smoothness on this device</button>
    <h2 class="inf-s">Reading</h2><div class="setrow looks"><button type="button" class="icon-btn" data-look="cb" aria-pressed="${cbOn}">${SWITCHES.LOOK.cb}Colorblind friendly${SWITCHES.SW}</button><button type="button" class="icon-btn" data-look="big" aria-pressed="${bigOn}">${SWITCHES.LOOK.big}Larger text${SWITCHES.SW}</button></div>
    <h2 class="inf-s">Your data</h2><p class="inf-d">Your mains, builds, notes and logged games live only on this device. Save a file here and load it on another one to bring them along.</p><div class="setrow"><button type="button" class="icon-btn" data-bksave>${ICON.save}Save my data</button><button type="button" class="icon-btn" data-bkload>Load my data</button></div>
    <h2 class="inf-s">What the numbers are</h2>
    <ul class="inf-l"><li><b>Champion and matchup win rates</b> are ranked games at Emerald and above, from lolalytics.</li>
    <li><b>Build win rates</b> come from op.gg${real.some(b => b.n[4] === "Mobalytics") ? " and, for a few, Mobalytics" : ""}. ${real.length} of the ${all.filter(b => !b.own).length} ranked builds have one, ${cur.length} of them from patch ${esc(META.patch)}; the rest show their own patch. They count players who finished all three items, who were often already ahead, so compare builds with each other, not with the champion's win rate.</li>
    <li><b>Rune and perk pick rates</b> cover ${st.filter(x => x.sh).length} of ${CHAMPS.length} champions, from op.gg.</li>
    <li><b>Rift's own paths</b> (${all.filter(b => b.own).length} of them) are designed from each champion's abilities and what items do, not from popularity. They never show a win rate, because nobody has measured one. That includes every Attack speed and Pure damage path.</li>
    <li><b>Best for this game</b> and every "Rift's estimate" come from a calculator that uses Riot's champion and item numbers plus Rift's own read of each ability. In a match the desktop app follows, it also answers what the enemies buy. It ignores popularity. It's a good guide to what fits a team, not a measured win chance.</li></ul>
    <p class="note">Items, runes, spells and art come from Riot's public Data Dragon. Rift isn't endorsed by Riot Games and doesn't read your game client.</p>
    ${OFF ? "" : `<h2 class="inf-s">Use Rift offline</h2><p class="inf-d">${DL ? "Save one file with every champion, build and icon in it. Open it in any browser with no internet." : "Once Rift is open it keeps working if your connection drops. To save a full offline copy, open Rift while signed in to Claude."}</p>${DL ? `<div class="gacts"><button type="button" class="icon-btn gold" data-offline>${ICON.save}Save an offline copy</button></div>` : ""}`}
  </div>`;
}
/* your data as one small file, so a new phone or computer can pick up where this one stopped */
const BK_KEY = /^rcs\.[a-zA-Z0-9]{1,20}$/, BK_SKIP = ["rcs.game", "rcs.clock", "rcs.timers", "rcs.histAt"];
/* when the device is full, your newest games are only in memory, so they are taken from there. disk: only what is really stored */
function backupData(disk){ const d = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (BK_KEY.test(k) && !BK_SKIP.includes(k)) d[k] = localStorage.getItem(k); }
  if (store.full && !disk) for (const [k, v] of Object.entries({ "rcs.log": glog, "rcs.gone": goneLog, "rcs.saved": savedB, "rcs.favs": [...favs], "rcs.favsAt": favsAt, "rcs.swaps": mySwaps, "rcs.swapsAt": swapsAt })) d[k] = JSON.stringify(v);
  return { rift: 1, saved: new Date().toISOString(), data: d }; }
async function saveBackup(){
  let txt; try { txt = JSON.stringify(backupData()); } catch { toast("This browser doesn't let Rift keep data"); return; }
  if (!DL) { copyText(txt, "Your data is copied. Paste it into a note to keep it."); return; }
  try { await DL.save({ filename: `Rift my data ${new Date().toLocaleDateString("en-CA")}.json`, data: new Blob([txt], { type: "application/json" }) }); toast("Saved. Load this file on your other device."); } catch (e) { if (!/cancel|declin|denied|not_granted/i.test((e && e.code) || "")) toast("Couldn't save the file here"); }
}
/* returns how many things were loaded, or 0 when the file isn't a Rift one. Nothing is changed unless all of it checks out */
function loadBackup(txt){
  let j; try { j = JSON.parse(txt); } catch { return 0; } if (!j || j.rift !== 1 || !j.data || typeof j.data !== "object") return 0;
  const ok = Object.entries(j.data).filter(([k, v]) => { if (!BK_KEY.test(k) || BK_SKIP.includes(k) || typeof v !== "string" || v.length > 3e6) return false; try { JSON.parse(v); return true; } catch { return false; } });
  const before = ok.map(([k]) => [k, localStorage.getItem(k)]); /* if the device fills up halfway, everything goes back as it was: the new values leave first, so the old ones always fit */
  try { for (const [k, v] of ok) localStorage.setItem(k, v); } catch { for (const [k] of before) localStorage.removeItem(k); for (const [k, v] of before) if (v != null) try { localStorage.setItem(k, v); } catch {} return -1; } return ok.length;
}
function pickBackup(){
  const i = document.createElement("input"); i.type = "file"; i.accept = ".json,application/json"; i.addEventListener("change", async () => { const f = i.files && i.files[0]; if (!f) return; const n = f.size < 4e6 ? loadBackup(await f.text()) : 0; if (n === -1) { toast("There isn't enough space on this device to load it"); return; } if (!n) { toast("That isn't a Rift data file"); return; } toast("Loaded. Opening Rift with your data."); setTimeout(() => location.reload(), 900); }); i.click();
}
/* builds a single file: this page's own source with the data and icons written into it */
async function saveOffline(){
  const btn = document.querySelector("[data-offline]"); if (!DL || !btn || btn.disabled) return; btn.disabled = true; const say = t => { btn.textContent = t; };
  try {
    say("Collecting champions…");
    const json = {}, files = {}, b64 = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
    for (const f of ["champions.json", "builds.json", "stats.json", "kits.json", "lessons.json", "changes.json", "moves.json", "reader.json", "assets/meta.json"]) json[f] = await fetch(f).then(r => { if (!r.ok) throw 0; return r.json(); });
    say("Collecting icons…");
    for (const s of Object.values(A.sprites)) files[s.file] = await fetch("assets/" + s.file).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b64);
    for (const id of favs) if (A.splashSet.has(id)) files[`splash/${id}.webp`] = await fetch(`assets/splash/${encodeURIComponent(id)}.webp`).then(r => r.blob()).then(b64).catch(() => undefined);
    say("Writing the file…");
    const head = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Rift (offline, patch ${META.patch})</title><style>body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>${PAGE.css}</head><body>${PAGE.body}<script>window.RIFT_OFFLINE=${JSON.stringify({ json, files }).replace(/</g, "\\u003c")}<\/script><script>${PAGE.js.replace(/<\/script/g, "<\\/script")}<\/script></body></html>`;
    await DL.save({ filename: `Rift offline ${META.patch}.html`, data: new Blob([head], { type: "text/html" }) }); toast("Saved. Open the file any time, no internet needed.");
  } catch (err) { if (!(err && /cancel|declin|denied|not_granted/i.test(err.code || ""))) toast("Couldn't save the offline copy here. Try again in a moment."); }
  renderInfo();
}

/* ===== Reminders while the game clock runs: the next dragon or Baron, and enemy Flashes coming back ===== */
const reminded = new Set();
function remind(){
  const x = objSoon(), t = gameSecs();
  if (x && x.s <= 60 && x.s > 5) { const k = x.l + Math.round((Date.now() / 1000 + x.s) / 45); if (!reminded.has(k) && !reminded.has(x.l + (Math.round((Date.now() / 1000 + x.s) / 45) - 1))) { reminded.add(k); toast(`${x.l} in about ${Math.round(x.s / 10) * 10 || 5} seconds. A ward nearby shows who is coming.`, true); buzz(); } }
  for (const [k, tm] of Object.entries(timers)) { const left = (tm.end - Date.now()) / 1000, id = k + tm.end; if (/:Flash$/.test(k) && left <= 0 && left > -20 && !reminded.has(id)) { reminded.add(id); toast(`${tm.label} is back up`, true); buzz(); } }
}
const buzz = () => { try { navigator.vibrate && navigator.vibrate(150); } catch {} };
