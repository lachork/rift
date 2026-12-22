/* ===== Rift outside Claude: the installed app and the website =====
   Loaded after the main script. Adds: the About box, what Rift can do on this computer, updates, clear messages when something is
   missing, and (desktop only) filling in your game from League's own feed. The main script never needs to know any of this exists. */
{
  const CFG = window.RIFT_CONFIG, HOST = window.riftHost || null; /* riftHost: the small, fixed list of things the desktop app offers (see desktop/preload.js) */
  const ref = { up: null, live: { on: false, state: "off" }, data: null, checked: 0 }; let SWR = null, SWITCHING = false, webCheck = null;
  /* has the person done anything yet? Until they have, a new version or new patch data can take over without interrupting anything */
  let touched = false; for (const ev of ["pointerdown", "keydown", "wheel", "touchstart"]) addEventListener(ev, () => { touched = true; }, { capture: true, once: true, passive: true });
  let reloadOnHide = false; document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && reloadOnHide && !SWR) location.reload(); }); /* the website's service worker registration; true while this tab is switching versions */
  /* the links and the version in one place */
  const issue = () => `https://github.com/${CFG.repo}/issues/new?title=${encodeURIComponent("Problem: ")}&body=${encodeURIComponent("What happened:\n\nWhat I expected:\n\n" + diag())}`;
  const diag = () => [`Rift ${CFG.version}${HOST ? ` desktop (${HOST.info.os})` : matchMedia("(display-mode: standalone)").matches ? " installed web app" : " website"}`, `Patch ${META.patch}, updated ${META.updated}${ref.data ? `, data ${ref.data}` : ""}`, `${CHAMPS.length} champions, ${BLD && BLD.c ? Object.keys(BLD.c).length : 0} with builds`, `Online: ${navigator.onLine ? "yes" : "no"}`, `Screen ${innerWidth}x${innerHeight} at ${devicePixelRatio}`, HOST ? `League feed: ${ref.live.state}` : navigator.userAgent].join("\n");

  /* ----- settings: what this is, what it may do, and what to do when it breaks ----- */
  const drawInfo = renderInfo;
  renderInfo = function () {
    const y0 = (document.querySelector("#info .sc-box") || {}).scrollTop || 0; drawInfo(); const box = document.querySelector("#info .sc-box"); if (!box || !infoOpen) return;
    box.querySelectorAll("h2.inf-s").forEach(h => { if (h.textContent === "Your data") { for (let i = 0, n = h; i < 3 && n; i++) { const x = n.nextElementSibling; n.remove(); n = x; } } }); /* replaced by Your games on other devices below */
    box.querySelectorAll("h2.inf-s,h4").forEach(h => { if (h.textContent === "Use Rift offline") { let n = h; while (n) { const x = n.nextElementSibling; n.remove(); n = x; } } });
    box.querySelectorAll(".inf-d,.note").forEach(p => { p.innerHTML = p.innerHTML.replace("Rift checks for a new patch every Thursday evening.", "Rift looks for new patch data each time it starts.").replace(" and doesn't read your game client", ""); });
    /* the order people expect from a settings screen: Updates first, then how it looks, your game, your data, help, and the fine print folded away */
    const pick = name => { const h = [...box.querySelectorAll("h2.inf-s")].find(x => x.textContent === name); if (!h) return []; const out = [h]; let n = h.nextElementSibling; while (n && !n.matches("h2.inf-s")) { out.push(n); n = n.nextElementSibling; } return out; };
    const motion = pick("Motion"), reading = pick("Reading"), data = pick("Your data"), numbers = pick("What the numbers are");
    const intro = [...box.children].slice(1).filter(n => ![...motion, ...reading, ...data, ...numbers].includes(n)), help = intro.find(n => n.matches(".setrow"));
    box.querySelector("#inf-h").textContent = "Settings";
    const can = HOST ? ["Shows builds, runes and lessons that are stored inside the app. It works with no internet.", "Checks GitHub for new patch data and new versions each time it opens, and installs them by itself. That's the only place it connects to.", "Opens a picture only when you choose one to scan. The picture stays on this computer.", ref.live.on ? "Reads League's game feed on this computer while you're in a match. You can turn this off above." : "Doesn't read your game. You can turn that on above.", "Never uses your camera, microphone, location, passwords or Riot account."]
      : ["Keeps a copy of itself on this device, so it works with no internet, and updates itself when a new version is out.", "Opens a picture only when you choose one to scan. The picture stays on this device.", "Has no account and sends nothing about you anywhere."];
    const d0 = daysOld(), age = d0 == null ? "" : d0 === 0 ? " (today)" : d0 === 1 ? " (yesterday)" : ` (${d0} days ago)`, u = ref.up;
    const upd = document.createElement("section"); upd.className = "upd" + (u ? " has" : ""); upd.setAttribute("aria-label", "Updates");
    upd.innerHTML = `<span class="ui" aria-hidden="true">${u ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'}</span>
      <strong>${u ? esc(u.text) : ref.checked ? "You have the newest version" : "Rift keeps itself up to date"}</strong>
      <small>Version ${esc(CFG.version)} · Patch ${esc(META.patch)} · data from ${esc(META.updated)}${age}${ref.checked && !u ? " · checked just now" : ""}</small>
      ${u && u.btn ? `<button type="button" class="icon-btn gold" data-abt="${u.act}">${esc(u.btn)}</button>` : u ? "" : `<button type="button" class="icon-btn" data-abt="check">Check for updates</button>`}`;
    const live = document.createElement("div");
    live.innerHTML = HOST ? `<h2 class="inf-s">Auto-record games</h2><div class="seg" role="group" aria-label="Auto-record games"><button type="button" data-abt="liveon" aria-pressed="${ref.live.on}">On</button><button type="button" data-abt="liveoff" aria-pressed="${!ref.live.on}">Off</button></div><p class="note" style="margin:0 0 10px">${esc(LIVE_SAY[ref.live.on ? ref.live.state : "off"])}</p><div class="setrow"><button type="button" class="icon-btn" data-abt="hist">Add my recent games from League</button></div><p class="note" style="margin:0 0 18px">Adds Summoner's Rift games from your last 20 matches in the League client. Rift also does this once a day while auto-record is on.</p>` : "";
    const sync = document.createElement("div"); sync.innerHTML = syncHTML(); /* in place of the old Your data: Your games on other devices */
    const hh = document.createElement("h2"); hh.className = "inf-s"; hh.textContent = "Help";
    if (help) help.insertAdjacentHTML("beforeend", `<button type="button" class="icon-btn" data-abt="issue">Report a problem</button><button type="button" class="icon-btn" data-abt="diag">Copy details for a report</button>${HOST ? `<button type="button" class="icon-btn" data-abt="web">Open Rift in your browser</button>` : ""}`);
    const fold = document.createElement("details"); fold.className = "fold abt-more";
    fold.innerHTML = `<summary><span>About Rift and where the numbers come from</span><small></small></summary><div class="fold-b"><p class="inf-d">Version ${esc(CFG.version)}, patch ${esc(META.patch)}. An unofficial League of Legends companion made by a player.</p></div>`;
    const fb = fold.querySelector(".fold-b");
    for (const n of intro) if (n !== help) fb.append(n);
    for (const n of numbers) fb.append(n);
    fb.insertAdjacentHTML("beforeend", `<h2 class="inf-s">What Rift can do on this ${HOST ? "computer" : "device"}</h2><ul class="inf-l">${can.map(x => `<li>${esc(x)}</li>`).join("")}</ul><p class="note">Rift isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games and all associated properties are trademarks or registered trademarks of Riot Games, Inc.</p>`);
    const top = box.querySelector(".sc-top"); top.after(upd);
    upd.after(...motion, ...reading, ...[...live.childNodes], ...[...sync.childNodes], hh, ...(help ? [help] : []), fold);
    if (y0) box.scrollTop = y0; /* changing a setting keeps your place */
  };
  const LIVE_SAY = { off: "Turn this on and Rift fills in both teams when your match starts, then saves whether you won and which upgrades you bought. It reads the feed League runs on this computer, and nothing leaves it.", waiting: "On. Waiting for a match to start.", game: "On. Reading your match now.", spectating: "On. You're watching someone else's game, so nothing is filled in or saved.", other: "On. This match isn't tracked (ARAM, Arena, the Practice Tool or a rotating mode). Normal, ranked and Swiftplay games on Summoner's Rift are.", error: "League is running, but its game feed didn't answer. Rift will keep trying." };
  const open = u => HOST ? HOST.openLink(u) : window.open(u, "_blank", "noopener");
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("[data-abt]"); if (!b) return; const a = b.dataset.abt; e.stopPropagation();
    if (a === "issue") open(issue()); else if (a === "diag") copyText(diag(), "Copied. Paste it into your report."); else if (a === "web") open(CFG.site);
    else if (a === "check" && !HOST) { if (webCheck) { const t0 = ref.checked, stop = MICRO.loading(b, "Checking"); webCheck().finally(() => { stop(); if (ref.checked !== t0) MICRO.tick(document.querySelector("#info .upd .ui")); }); } else location.reload(); }
    else if (a === "check") { toast("Checking…"); const stop = MICRO.loading(b, "Checking"); HOST.checkNow().finally(stop).then(r => { took(r); if (!ref.up) toast(r && r.ok ? "You have the newest version" : "Couldn't reach GitHub. Rift still works without it."); }); }
    else if (a === "liveon" || a === "liveoff") setLive(a === "liveon"); else if (a === "reload") { const w = SWR && SWR.waiting; if (w) { SWITCHING = true; navigator.serviceWorker.addEventListener("controllerchange", () => location.reload(), { once: true }); w.postMessage("switch"); setTimeout(() => location.reload(), 3000); } else location.reload(); } else if (a === "getapp") open(`https://github.com/${CFG.repo}/releases/latest`);
    else if (a === "hist") { const stop = MICRO.loading(b, "Reading"); Promise.resolve(importHist(true)).finally(stop); }
    else if (a === "restart" && HOST && HOST.restartToUpdate) { say("Restarting to update…"); HOST.restartToUpdate(); }
    else if (a === "install" && HOST && HOST.install) { say("Downloading the update…"); HOST.install().then(r => { if (r && r.ok) { ref.up = null; say(r.os === "darwin" ? "The update is open: drag Rift into Applications, replace the old one, then open Rift again." : "Installing the update. Rift closes now and the installer finishes it."); } else say("The update didn't download. You can get it from GitHub instead.", "Get it", "getapp"); }); }
  }, true);

  /* the data can be newer than the app, so the patch and date come from the data itself */
  fetch("data-manifest.json").then(r => r.ok ? r.json() : null).then(m => { if (!m || !/^\d+\.\d+$/.test(m.patch)) return; ref.data = m.n; if (m.patch === META.patch && m.updated === META.updated) return; META.patch = m.patch; META.updated = m.updated; pill(); }).catch(() => {});

  /* ----- what to say when something isn't there ----- */
  /* the header pill: "Patch 26.24" with a green dot when all is well, gold "Update ready" when there's something to do; the gear gets a dot too */
  const pill = () => { const p = document.getElementById("patch"), g = document.querySelector(".bar .gear"), u = ref.up; if (!p) return;
    p.innerHTML = `<span class="pt">${esc(u ? (u.act === "restart" ? "Restart to update" : u.btn ? "Update ready" : "Updating…") : `Patch ${META.patch}`)}</span>`;
    p.classList.toggle("up", !!(u && u.btn)); p.classList.toggle("busy", !!(u && !u.btn)); p.title = u ? u.text : `Patch ${META.patch}. Rift is up to date. Open Settings and updates`; p.setAttribute("aria-label", u ? `${u.text} Open Settings` : `Patch ${META.patch}, up to date. Open Settings and updates`); if (g) g.classList.toggle("up", !!u); };
  let bar = null; const say = (t, btn, act) => { pill(); if (!t) { if (bar) { const b = bar; b.classList.add("bye"); setTimeout(() => b.remove(), 220); } bar = null; return; } if (!bar) { bar = document.createElement("div"); bar.className = "sh-bar"; bar.setAttribute("role", "status"); document.body.append(bar); } bar.innerHTML = `<span>${esc(t)}</span>${btn ? `<button type="button" data-abt="${act}">${esc(btn)}</button>` : ""}<button type="button" class="sh-x" aria-label="Close">×</button>`; bar.querySelector(".sh-x").onclick = () => say(); };
  pill();
  addEventListener("offline", () => { say("You're offline. Everything in Rift still works."); setTimeout(() => ref.up ? say(ref.up.text, ref.up.btn, ref.up.act) : say(), 6000); }); /* the update offer comes back after the notice */
  setTimeout(() => { if (!CHAMPS.length) say("Rift's champion data didn't load.", "Try again", "reload"); }, 12000);
  /* Windows updates itself (desktop/main.js): say so, and offer Restart to update once the new version is downloaded */
  const tookAuto = a => { if (a.state === "on") { ref.auto = true; return; } ref.auto = true; ref.up = a.state === "ready" ? { text: `Rift ${a.v} is ready. It installs itself when you close Rift.`, btn: "Restart to update", act: "restart" } : { text: `Rift ${a.v} is downloading in the background.` }; if (infoOpen) renderInfo(); say(ref.up.text, ref.up.btn, ref.up.act); };
  const took = r => { if (!r) return; if (r.auto && typeof r.auto === "object") return tookAuto(r.auto); if (r.data) ref.data = r.data;
    /* desktop: the newer version downloaded itself and installs when Rift closes */
    if (r.ready) { ref.up = { text: `Rift ${r.ready} is ready. It installs itself when you ${HOST && HOST.info.os === "mac" ? "quit" : "close"} Rift.`, btn: "Restart to update", act: "restart" }; if (infoOpen) renderInfo(); return say(ref.up.text, ref.up.btn, ref.up.act); }
    if (r.app && ref.auto) return; /* Windows: the new version is already on its way */
    if (r.app && r.self) { ref.up = { text: `Downloading Rift ${r.app}…`, btn: "", act: "" }; if (infoOpen) renderInfo(); return say(ref.up.text); }
    /* new patch data is used straight away when you haven't started doing anything, otherwise the next time you leave Rift */
    if (r.fresh && !r.app && !r.needsApp) { if (!touched) return location.reload(); reloadOnHide = true; }
    if (r.app) ref.up = r.installable ? { text: `Rift ${r.app} is ready to install. You have ${CFG.version}.`, btn: "Update now", act: "install" } : { text: `Rift ${r.app} is out. You have ${CFG.version}.`, btn: "Get it", act: "getapp" }; else if (r.fresh) ref.up = { text: `New data for patch ${r.fresh} is ready.`, btn: "Use it now", act: "reload" }; else if (r.needsApp) ref.up = { text: `New patch data needs Rift ${r.needsApp} or newer.`, btn: "Get it", act: "getapp" }; else return; if (infoOpen) renderInfo(); say(ref.up.text, ref.up.btn, ref.up.act); };

  /* ----- the website keeps itself on the device and says when a newer one is ready ----- */
  if (!HOST && "serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.ready.then(r => setTimeout(() => r.active && !r.waiting && !SWITCHING && r.active.postMessage("art"), 4000)); /* champion art, once the page has settled (not while a newer version is taking over) */
    /* a newer version waits until you say so, so this page never mixes its own code with the new version's files */
    const offer = () => { ref.up = { text: "A newer Rift is ready.", btn: "Use it now", act: "reload" }; say(ref.up.text, ref.up.btn, ref.up.act); };
    /* another tab (or an old version) switched to the new one: this tab still runs the old code, so it offers a reload too */
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (had && !SWITCHING) offer(); });
    /* ...but nobody should have to tap it. The new version also takes over by itself at the two moments nothing can be lost:
       when Rift opens and finds one already downloaded (before you've touched anything), and when you switch away from Rift.
       Either way the page reloads to the same address, so the champion you had open is still open. */
    const swap = () => { const w = SWR && SWR.waiting; if (!w || SWITCHING || Date.now() - picking < 120000) return false; SWITCHING = true; navigator.serviceWorker.addEventListener("controllerchange", () => { if (SWITCHING || document.visibilityState === "hidden") location.reload(); else offer(); }, { once: true });
      /* asked again while the old version finishes what it was doing; if it's still busy after a while, the offer shows and the next open or switch-away tries again */
      let n = 0; const ask = () => { const x = SWR.waiting; if (!x || !SWITCHING) return; if (n++ > 6) { SWITCHING = false; if (document.visibilityState === "visible") offer(); return; } x.postMessage("switch"); setTimeout(ask, 1200); }; ask(); return true; };
    /* choosing a screenshot to scan hides the page on phones: that's not leaving Rift, so no switch for a couple of minutes */
    let picking = 0; document.addEventListener("click", e => { if (e.target.closest && e.target.closest('input[type="file"],[data-scan],.scan')) picking = Date.now(); }, true); addEventListener("focus", () => { if (picking) picking = Date.now() - 110000; });
    /* an installed app on a phone is usually resumed, not reopened, so coming back to it also asks for a newer version (at most every 30 minutes) */
    let asked = Date.now(); document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") swap(); else if (SWR && Date.now() - asked > 30 * 60e3) { asked = Date.now(); SWR.update().catch(() => {}); } });
    /* Check for updates on the website: ask for the newest version, wait for it to download, and switch to it straight away */
    webCheck = async () => { toast("Checking…"); let ok = !!SWR; try { if (SWR) { await SWR.update(); for (let i = 0; i < 120 && SWR.installing; i++) await new Promise(r => setTimeout(r, 250)); } } catch { ok = false; }
      if (!ok) { toast(navigator.onLine ? "Couldn't check right now. Rift will try again next time it opens." : "You're offline. Rift will check when you're back online."); return; }
      if (SWR && SWR.waiting) { ref.up = { text: "Installing the newest Rift…", btn: "", act: "" }; pill(); if (!swap()) offer(); return; }
      ref.checked = Date.now(); toast(navigator.onLine ? "You have the newest version" : "You're offline. Rift will check when you're back online."); if (infoOpen) renderInfo(); };
    navigator.serviceWorker.register("sw.js").then(r => { SWR = r; const look = w => w && w.addEventListener("statechange", () => { if (w.state === "installed" && had) offer(); }); if (r.waiting && had && !(!touched && swap())) offer(); look(r.installing); r.addEventListener("updatefound", () => look(r.installing)); }).catch(() => {});
  }

  /* ----- desktop: your match, read from League's own feed on this computer ----- */
  const LANE = { TOP: "Top", JUNGLE: "Jungle", MIDDLE: "Mid", BOTTOM: "Bot", UTILITY: "Support" };
  const champOf = p => { const k = String(p.id || "").toLowerCase(); return CHAMPS.find(c => c.id.toLowerCase() === k) || byName[p.name] || CHAMPS.find(c => c.n === p.name) || null; };
  let seen = null, done = store.get("rcs.lived", []); if (!Array.isArray(done)) done = [];
  function fill(g) {
    const all = g.players.map(p => ({ ...p, c: champOf(p), r: LANE[p.lane] || null })), me = all.find(p => p.me); if (!me || !me.c) return false;
    const keep = game.dk && game.bld && game.bld.c === me.c.id ? game.bld : null; /* the pick you chose in champion select stays */
    resetGame(); game.me = me.c.id; game.mePos = me.r; game.foes = []; game.team = []; if (keep) game.bld = { ...keep, m: g.key }; /* that pick was for this match */
    for (const p of all) { if (p === me || !p.c) continue; const mine = p.team === me.team, L = mine ? game.team : game.foes; if (L.includes(p.c.id) || L.length >= (mine ? 4 : 5) || (mine && p.c.id === game.me)) continue; /* a mirror match (the same champion on the other team) is kept */ L.push(p.c.id); if (p.r) { (mine ? game.apos : game.pos)[p.c.id] = p.r; (mine ? game.apin : game.pin)[p.c.id] = 1; } }
    if (!all.every(p => p.r || p.team === me.team)) arrange(game.foes, game.pos, game.pin, SLOTS); fixAllies(me.c); game.lk = g.key; saveGame(); return true;
  }
  /* which of your paths did you actually build? the one that shares the most finished items with your inventory, when at least two match */
  function pathBuilt(c, names, pick, foeIds = game.foes) {
    /* Best for this game as it was before you bought anything: during a match it bends to your items, which would always "match" */
    const foes = foeIds.map(id => byId[id]).filter(Boolean), inv = typeof liveInv !== "undefined" ? liveInv : null; if (inv) liveInv = null; let best; try { best = bestFor(c, foes); } finally { if (inv) liveInv = inv; } let top = null, n = 0;
    const sx = strictB(c, foes), L = [...(best ? [best.b] : []), ...buildsOf(c), ...(sx ? [sx] : []), ...(mineB(c) ? [mineB(c)] : [])], first = L.find(b => b.id === pick); /* a tie goes to the pick you had chosen, then to Best for this game */
    for (const b of first ? [first, ...L.filter(x => x !== first)] : L) { const v = gameViewOf(c, foes, b), k = [...v.core, ...v.lt].filter(x => names.includes(x)).length; if (k > n) { n = k; top = b; } } return n >= 2 ? top : null;
  }
  /* the same match: same champions, ended within a few minutes of each other */
  const sameMatch = (a, b) => { const [wa, ma] = String(a).split("@"), [wb, mb] = String(b).split("@"); return wa === wb && Math.abs(+ma - +mb) <= 5; };
  function finish(g) {
    if (done.some(k => sameMatch(k, g.key)) || g.time < 300 || !g.rift) return; /* under 5 minutes is a remake */
    const who = String(g.key).split("@")[0]; if (glog.some(e => e.auto && String(e.lk || "").split("@")[0] === who && Date.now() - e.t < 12e5)) return; /* the same ten champions can't finish two matches in 20 minutes: Rift was restarted on the victory screen */
    const me = g.players.find(p => p.me), c = me && champOf(me); if (!c) return;
    if (game.me !== c.id && !fill(g)) return;
    const byNum = noteBuys.m || (noteBuys.m = Object.fromEntries(Object.keys(A.itemMeta).map(n => [A.itemMeta[n].id, n]))), items = me.items.map(id => byNum[String(id)]).filter(n => n && finished(n));
    const pick = game.bld && game.bld.c === c.id ? game.bld.b : bestFor(c, foesNow()) ? "best" : winB(c).id, b = pathBuilt(c, items, pick);
    /* a game you already logged by hand in the last 15 minutes becomes this one, so it isn't counted twice */
    if (glog[0] && !glog[0].auto && glog[0].me === c.id && Date.now() - glog[0].t < 9e5) { forgetGame(glog[0]); glog.shift(); }
    const tap = game.bld; if (b) game.bld = { c: c.id, b: b.id }; addLog(g.result === "Win"); const e = glog[0]; game.bld = null; if (tap) saveGame(); /* the match is over: the next one opens on Best for this game, whatever you used here */
    /* the teams as League saw them, not as the In game tab shows them */
    const LN = { TOP: "Top", JUNGLE: "Jungle", MIDDLE: "Mid", BOTTOM: "Bot", UTILITY: "Support" }, ids = (t, x) => g.players.filter(p => !p.me && (p.team === me.team) === t).map(champOf).filter(Boolean).map(x => x.id);
    e.foes = ids(false); e.team = ids(true); if (LN[me.lane]) e.pos = LN[me.lane]; { const o = g.players.find(p => p.team !== me.team && p.lane && p.lane === me.lane), oc = o && champOf(o); if (oc) e.opp = oc.id; } /* your lane opponent */
    e.it = items; e.auto = 1; e.pick = pick; e.p = String(META.patch).slice(0, 10); e.lk = String(g.key).slice(0, 200); if (g.bots) e.bot = 1;
    if (sameMatch(buys.k, g.key) && buys.o.length) { const keep = buys.o.map((n, i) => (buys.ls[i] || 0) - buys.at[i] >= 15 || items.includes(n)); e.ord = buys.o.filter((n, i) => keep[i]).slice(0, 12); e.at = buys.at.filter((n, i) => keep[i]).slice(0, 12); } if (sameMatch(buys.k, g.key) && buys.t10) e.t10 = cleanSt(buys.t10); /* bought and sold within 15 seconds: an undo, not a purchase */
    if (items.filter(n => !BOOTSN.test(n)).length >= 2) e.bt = typeOfSet(c, items.filter(n => !BOOTSN.test(n)));
    e.sw = (e.sw || []).filter(([, t]) => items.includes(t)); if (!e.sw.length) delete e.sw; /* a swap counts only if you really bought that item */
    if (me.st && typeof me.st === "object") e.st = { ...cleanSt(me.st), len: Math.round(g.time) };
    if (!b) { e.bld = "own"; e.bl = "Your own mix"; } store.set("rcs.log", glog); if (pendEog && pendEog.key === g.key) addEog(pendEog);
    done = [g.key, ...done].slice(0, 20); store.set("rcs.lived", done); if (mode === "game" || mainsView()) renderAll();
    toast(`${g.result === "Win" ? "Win" : "Loss"} saved: ${c.n}, ${b ? b.label : "your own mix of items"}. It's in ${c.n}'s Your stats.`);
  }
  /* numbers from the desktop app, kept only if they look like numbers */
  const ST_OK = { gid: 1e13, k: 99, d: 99, a: 99, cs: 2000, w: 500, lv: 20, tk: 300, fb: 1, mk: 5, dr: 10, tw: 11, len: 7200, dmg: 1e6, dmgP: 1e6, dmgM: 1e6, dmgT: 1e6, mit: 1e6, heal: 1e6, gold: 1e5, vis: 500, cc: 1e4, obj: 1e6, share: 100 };
  const cleanSt = o => { const r = {}; for (const [k, mx] of Object.entries(ST_OK)) { const v = Number(o && o[k]); if (Number.isFinite(v) && v >= 0 && v <= mx) r[k] = Math.round(v * 10) / 10; } return r; };
  /* the end-of-game screen's damage: added to the match it belongs to. It can arrive before or after Rift saves the match */
  let pendEog = null;
  function addEog(x) { if (x.gid && glog.some(g => g.st && g.st.gid === x.gid)) return; /* that end-of-game screen is already on another game */ const e = glog.find(g => g.lk === x.key); if (!e) { pendEog = x; return; } pendEog = null; e.st = { ...(e.st || {}), ...cleanSt(x), len: (e.st && e.st.len) || cleanSt(x).len }; store.set("rcs.log", glog); if (current === e.me && sheetTab === "stats") keepScroll(); toast(`Damage added to your last ${byId[e.me] ? byId[e.me].n : ""} game: ${Math.round(e.st.dmg || 0).toLocaleString()}.`); }
  /* the order you finished your items in, from what you own at each look (kept through a reload of the page) */
  let buys = store.get("rcs.buys", null); if (!buys || typeof buys !== "object" || typeof buys.k !== "string" || !Array.isArray(buys.o) || !Array.isArray(buys.at)) buys = { k: "", o: [], at: [], ls: [] }; if (!Array.isArray(buys.ls)) buys.ls = buys.at.slice();
  function noteBuys(key, ids, time) {
    if (!A || !A.itemMeta) return; const byNum = noteBuys.m || (noteBuys.m = Object.fromEntries(Object.keys(A.itemMeta).map(n => [A.itemMeta[n].id, n]))); let ch = false; if (!sameMatch(buys.k, key)) { buys = { k: String(key).slice(0, 200), o: [], at: [], ls: [], pre: [] }; ch = true; if (time > 90) { buys.pre = ids.map(i => (noteBuys.m || {})[String(i)]).filter(Boolean); } } /* opened partway through a match: what you already own has no buy time */
    if (!Array.isArray(buys.pre)) buys.pre = [];
    for (const i of ids) { const n = byNum[String(i)]; if (!n || !finished(n)) continue; if (buys.pre.includes(n)) continue; const k = buys.o.indexOf(n); if (k < 0) { buys.o.push(n); buys.at.push(Math.round(time)); buys.ls.push(Math.round(time)); ch = true; } else if (time - buys.ls[k] >= 5) { buys.ls[k] = Math.round(time); ch = true; } }
    if (ch) store.set("rcs.buys", buys);
  }
  function onGame(g) {
    if (!g || !CHAMPS.length || !BLD || !KIT) return; const was = ref.live.state; let redraw = false;
    if (Number.isFinite(g.gold)) ref.live.gold = g.gold; if (Number.isFinite(g.time)) ref.live.time = g.time;
    /* the game clock and the mode come from the game itself: no Start clock, no Ranked/Swift Play switch */
    if (g.rift && Number.isFinite(g.time) && g.time > 0 && !g.result) { const st = Date.now() - g.time * 1000; if (!clock || Math.abs(clock.start - st) > 3000) { clock = { start: st }; store.set("rcs.clock", clock); } }
    if (g.rift && typeof g.mode === "string") { const qm = /SWIFT/i.test(g.mode) ? "swift" : "ranked"; if (queue !== qm) { queue = qm; store.set("rcs.queue", queue); } } if (!g.rift) { ref.live.state = "other"; ref.live.mode = g.mode; if (infoOpen && was !== "other") renderInfo(); return; } /* ARAM, Arena, URF, practice: nothing to fill or save, and the button says so */ ref.live.state = "game";
    /* a new match fills in the teams. The same match coming back (a reconnect, a reload) leaves your choices alone */
    if (g.key !== seen) { seen = g.key; if (!done.some(k => sameMatch(k, g.key)) && !(game.lk && sameMatch(game.lk, g.key)) && fill(g)) { const c = byId[game.me]; toast(`${c.n} game found. Both teams are filled in.`); if (mode === "game") renderAll(); else go("game"); } }
    { const p = g.players.find(x => x.me), c = p && champOf(p); if (c && c.id === game.me) { noteBuys(g.key, p.items, g.time); if (g.time >= 600 && g.time < 660 && sameMatch(buys.k, g.key) && !buys.t10 && p.st) { buys.t10 = { cs: p.st.cs, k: p.st.k, d: p.st.d, a: p.st.a }; store.set("rcs.buys", buys); } /* your numbers at 10 minutes */ if (setLiveInv(c.id, p.items)) redraw = true; } } /* what you own changed: the build can ask about a swap */
    /* what the enemies have bought, parts included: the build for the rest of the game follows it */
    { const p = g.players.find(x => x.me); if (p && typeof setLiveFoes === "function") { const m = {}; for (const q of g.players) if (q.team !== p.team) { const c = champOf(q); if (c && game.foes.includes(c.id)) m[c.id] = q.items; } if (setLiveFoes(m)) redraw = true; } }
    if (redraw && mode === "game" && !g.result) keepScroll();
    if (g.result) finish(g);
  }
  /* champion select (from the League client, before the match loads): both teams fill in as they're picked */
  const LANE_D = { top: "Top", jungle: "Jungle", middle: "Mid", bottom: "Bot", utility: "Support" };
  function onDraft(d) {
    if (!d || typeof d !== "object" || !A || !A.key || ref.live.state === "game" || !CHAMPS.length) return;
    const byKey = onDraft.m || (onDraft.m = Object.fromEntries(Object.entries(A.key).map(([id, k]) => [k, id]))), id = n => byKey[n] && byId[byKey[n]] ? byKey[n] : null, list = l => (Array.isArray(l) ? l : []).map(id).filter(Boolean);
    const me = id(d.me), mine = list(d.mine).filter(x => x !== me).slice(0, 4), theirs = list(d.theirs).slice(0, 5), sig = JSON.stringify([me, mine, theirs, d.lane]); if (sig === game.dk) return;
    /* a new champion select: after a match, or after a dodged one (far fewer picks than a moment ago). It starts clean, so nothing chosen for the last game is still on */
    let old = null; try { old = JSON.parse(game.dk || "null"); } catch {} const redo = Array.isArray(old) && mine.length + theirs.length < (old[1] || []).length + (old[2] || []).length - 1;
    const fresh = !game.dk || !!game.lk || redo; if (fresh) resetGame();
    if (me) game.me = me; if (LANE_D[d.lane]) game.mePos = LANE_D[d.lane]; game.team = mine; game.foes = [...new Set(theirs)];
    arrange(game.foes, game.pos, game.pin, SLOTS); if (byId[game.me]) fixAllies(byId[game.me]); game.dk = sig; saveGame();
    if (fresh) { toast("Champion select: Rift is filling in both teams as they're picked."); if (mode !== "game") go("game"); else renderAll(); } else if (mode === "game") renderAll();
  }
  /* ----- your past matches, from the League client's match history (the last 20) ----- */
  const HIST_DAY = 20 * 3600e3; let histBusy = false, histTry = null;
  const itemName = id => { const m = noteBuys.m || (noteBuys.m = Object.fromEntries(Object.keys(A.itemMeta).map(n => [A.itemMeta[n].id, n]))); return m[String(id)] || null; };
  const champKey = n => { const m = onDraft.m || (onDraft.m = Object.fromEntries(Object.entries(A.key).map(([id, k]) => [k, id]))); return m[n] && byId[m[n]] ? m[n] : null; };
  /* one match from the history: added as a game, or (if Rift already saved it live) used to fill in what that game is missing */
  function takeHist(h) {
    if (!h || typeof h !== "object" || !h.me || !Number.isFinite(Number(h.gid)) || !Number.isFinite(Number(h.end))) return 0;
    const cid = champKey(h.me.ch); if (!cid) return 0; const c = byId[cid], st = cleanSt(h.st || {}); st.gid = Number(h.gid);
    if (glog.some(e => e.st && e.st.gid === st.gid)) return 0;
    if (goneLog["g" + st.gid] > 0) return 0; /* you deleted it */
    if (Object.keys(goneLog).some(k => k[0] === "t" && goneLog[k] > 0 && Math.abs(+k.slice(1) - h.end) < 12e5)) return 0; /* you deleted a game Rift saved live from this match */
    /* saved live already: same champion, ended within 20 minutes, same kills, deaths and assists */
    const twin = glog.find(e => e.me === cid && !(e.st && e.st.gid) && Math.abs(e.t - h.end) < 12e5 && (!e.st || !["k", "d", "a"].every(k => k in e.st) || ["k", "d", "a"].every(k => e.st[k] === st[k])));
    if (twin) { twin.st = { ...st, ...(twin.st || {}), gid: st.gid }; for (const k of ["dmg", "dmgP", "dmgM", "dmgT", "mit", "heal", "gold", "vis", "cc", "obj", "share"]) if (!(k in twin.st) && k in st) twin.st[k] = st[k]; return 2; }
    const lanes = l => (Array.isArray(l) ? l : []).map(x => ({ id: champKey(x && x.ch), lane: x && x.lane })).filter(x => x.id && x.id !== cid);
    const foes = lanes(h.theirs).slice(0, 5), team = lanes(h.mine).slice(0, 4), items = (Array.isArray(h.me.items) ? h.me.items : []).map(itemName).filter(n => n && finished(n)).slice(0, 7);
    const pos = SLOTS.includes(h.me.lane) ? h.me.lane : myPos(c) || c.r, b = pathBuilt(c, items, null, foes.map(x => x.id));
    const e = { t: Number(h.end), me: cid, pos, foes: foes.map(x => x.id), team: team.map(x => x.id), win: !!h.win, ok: null, k: [cid, ...foes.map(x => x.id)].join(), it: items, auto: 1, imp: 1, st: { ...st, len: st.len || Math.round(Number(h.len) || 0) } };
    const opp = foes.find(x => x.lane && x.lane === pos); if (opp) e.opp = opp.id;
    if (b) { e.bld = b.id; e.bl = b.label; e.bt = b.type; } else { e.bld = "own"; e.bl = "Your own mix"; }
    if (items.filter(n => !BOOTSN.test(n)).length >= 2) e.bt = typeOfSet(c, items.filter(n => !BOOTSN.test(n)));
    { const up = Date.parse(META.updated); if (Number.isFinite(up)) e.p = h.end >= up ? String(META.patch).slice(0, 10) : "earlier"; }
    glog.push(e); return 1;
  }
  async function importHist(byHand) {
    if (!HOST || !HOST.history || !A || !A.key || !A.itemMeta || !CHAMPS.length || histBusy) return null; histBusy = true;
    try {
      const r = await HOST.history(glog.map(g => g.st && g.st.gid).filter(Boolean).concat(Object.keys(goneLog).filter(x => x[0] === "g" && goneLog[x] > 0).map(x => +x.slice(1)))).catch(() => null);
      if (!r || !r.ok || !Array.isArray(r.games)) { if (byHand) toast("Open the League client and sign in, then try again. Rift reads your match history from it."); return null; }
      store.set("rcs.histAt", Date.now()); let add = 0, fixed = 0;
      for (const h of r.games.slice(0, 20)) { const x = takeHist(h); if (x === 1) add++; else if (x === 2) fixed++; }
      if (add || fixed) { glog.sort((a, b) => b.t - a.t); glog = trimLog(glog); store.set("rcs.log", glog); if (mode === "game" || mainsView() || (current && sheetTab === "stats")) keepScroll(); renderFavs(); }
      if (byHand || add) toast(add ? `${add} past game${add === 1 ? "" : "s"} added from your match history.` : fixed ? "Your saved games now have their damage numbers." : "No new Summoner's Rift games in your last 20 matches.");
      return { add, fixed };
    } finally { histBusy = false; }
  }
  /* once a day, while auto-record is on: the client may not be open yet, so it tries again every 10 minutes until it works */
  const histLater = (ms = 20000) => { clearTimeout(histTry); histTry = setTimeout(async () => { if (!ref.live.on) return; const at = Number(store.get("rcs.histAt", 0)) || 0; if (Date.now() - at < HIST_DAY) return histLater(Math.min(HIST_DAY, HIST_DAY - (Date.now() - at)) + 1000); const r = await importHist(false); histLater(r ? HIST_DAY : 6e5); }, ms); };
  function setLive(on) { ref.live.on = on; store.set("rcs.live", on); ref.live.state = on ? "waiting" : "off"; HOST.setLive(on); if (infoOpen) renderInfo(); cta(); if (on) histLater(); }
  /* the auto-record switch: a fixed name, its state in words, and a coloured dot (gold waiting, teal in a match, red error, grey not tracked) */
  const nextBuy = () => { const x = liveShop(game.me); return x ? " · " + liveShopSay(x, true) : ""; };
  const cta = () => { if (!HOST) return; let b = document.getElementById("livecta"); const at = document.querySelector("#gamesec .scan-cta"); if (!at) return; if (!b) { b = document.createElement("button"); b.type = "button"; b.id = "livecta"; b.className = "scan-cta live-cta"; b.setAttribute("role", "switch"); b.addEventListener("click", () => setLive(!ref.live.on)); at.before(b); }
    const st = ref.live.on ? ref.live.state : "off"; b.dataset.state = st; b.setAttribute("aria-checked", String(ref.live.on)); b.removeAttribute("aria-pressed");
    const say = { off: "Off. Switch it on and Rift fills in your teams and saves your stats", waiting: "On. Waiting for your next match", game: "On. Following your match" + nextBuy(), other: "On. This mode isn't tracked (ARAM, Arena, practice)", spectating: "On. You're watching someone else's game", error: "On, but League's game feed isn't answering. Rift keeps trying" }[st] || "On";
    const h = `<i aria-hidden="true"></i><span><strong>Auto-record games</strong><span>${esc(say)}</span></span><b class="sw" aria-hidden="true"></b>`; if (b._h !== h) { b._h = h; b.innerHTML = h; } miniBtn(); };
  /* ----- the live game in its own window (desktop, for a second monitor): it shows what this sends it, once a second during a match ----- */
  let miniOpen = false, miniSent = "";
  const spr = (kind, i, d) => { const f = A && A.sprites && A.sprites[kind] && A.sprites[kind].file; return i == null || !f || !/^[\w.-]+$/.test(f) ? "" : String(spriteStyle(kind, i, d) || "").replace(/background-image:[^;]+/, `background-image:url(assets/${f})`); }; /* the small window has its own page: the picture is named, not borrowed from this page's styles */
  function miniState() {
    const st = ref.live.on ? ref.live.state : "off", me = byId[game.me]; if (st !== "game" || !me || !A) return { v: 1, state: st === "game" ? "waiting" : st };
    const x = liveShop(me.id), BL = buyLine(me.id), line = BL.names;
    const own = new Set(liveInv && liveInv.c === me.id ? liveInv.names : []), bootsDone = [...own].some(n => BOOTSN.test(n) && finished(n)), m = n => A.itemMeta[n] || {};
    return { v: 1, state: "game", clock: Math.round(Number(ref.live.time) || 0), gold: Number.isFinite(Number(ref.live.gold)) ? Number(ref.live.gold) : null,
      next: !x ? null : { ...liveShopParts(x), why: x.done || x.full ? "" : (BL.says || {})[x.item] || "", ico: x.done ? spr("champ", A.idx[me.id], 32) : spr("item", m(x.full && x.sell ? x.sell : x.can ? x.item : (x.main[0] || x.item)).i, 32) },
      items: line.slice(0, 7).map(n => ({ n, ico: spr("item", m(n).i, 32), own: BOOTSN.test(n) ? bootsDone : own.has(n), next: !!x && x.item === n })),
      watch: (BL.watch || []).slice(0, 1).map(f => ({ n: f.n, why: f.why, pic: spr("champ", A.idx[f.id], 34) })) };
  }
  const miniPush = () => { if (!HOST || !HOST.mini || !miniOpen) return; const s = JSON.stringify(miniState()); if (s !== miniSent) { miniSent = s; HOST.mini("state", s); } };
  const miniBtn = () => { const at = document.getElementById("livecta"); if (!HOST || !HOST.mini || !at) return; let b = document.getElementById("minibtn"); if (!b) { b = document.createElement("button"); b.type = "button"; b.id = "minibtn"; b.className = "icon-btn minibtn"; b.addEventListener("click", () => HOST.mini(miniOpen ? "close" : "open")); at.after(b); } const t = miniOpen ? "Close the live game window" : "Open in its own window"; if (b.textContent !== t) b.textContent = t; b.setAttribute("aria-pressed", String(miniOpen)); b.title = "Your next buy, gold, build and the enemy to watch in a separate window, for a second monitor"; };
  window.RIFT_SHELL = { onGame, onDraft, finish, pathBuilt, took, diag, ref, importHist, takeHist, miniState }; /* for the tests */
  if (HOST) {
    document.documentElement.dataset.host = HOST.info.os; HOST.onLive(m => { if (m.state) { ref.live.state = m.state; cta(); if (infoOpen) renderInfo(); } if (m.game) { onGame(m.game); cta(); liveShopTick(); miniPush(); } if (m.state) miniPush(); if (m.eog && typeof m.eog === "object" && typeof m.eog.key === "string") addEog(m.eog); if (m.draft) onDraft(m.draft); }); HOST.onUpdate(took); if (HOST.mini) HOST.mini("info").then(r => { if (r && r.open) { miniOpen = true; miniPush(); miniBtn(); } }).catch(() => {}); if (HOST.onMini) HOST.onMini(m => { if (m && typeof m.open === "boolean") { miniOpen = m.open; if (!m.open) miniSent = ""; else miniPush(); miniBtn(); } });
    const t = setInterval(() => { if (!CHAMPS.length || !KIT || !BLD) return; clearInterval(t); const on = store.get("rcs.live", false) === true; ref.live.on = on; ref.live.state = on ? "waiting" : "off"; HOST.setLive(on); cta(); HOST.ready(); if (on) histLater(); }, 120);
    HOST.onMenu(m => { if (m === "about" || m === "settings") { infoOpen = true; renderInfo(); if (m === "about") document.querySelector("#info .abt").scrollIntoView(); } else if (m === "diag") copyText(diag(), "Copied. Paste it into your report."); else if (m === "issue") open(issue()); });
  }
}
