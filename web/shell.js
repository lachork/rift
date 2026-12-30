if (document.documentElement.dataset.stamp !== "93cb384e6d7d") { let n = 9; try { n = Number(sessionStorage.getItem("rift.mixed")) || 0; } catch {} if (n < 6 || window.RIFT_MIXED) { if (!window.RIFT_MIXED) { window.RIFT_MIXED = true; try { sessionStorage.setItem("rift.mixed", n + 1); } catch {} setTimeout(() => location.reload(), 150 + n * 500); } throw new Error("Rift was updated while it was opening, so it opens again"); } }
/* ===== Rift outside Claude: the installed app and the website =====
   Loaded after the main script. Adds: the About box, what Rift can do on this computer, updates, clear messages when something is
   missing, and (desktop only) filling in your game from League's own feed. The main script never needs to know any of this exists. */
{
  const CFG = window.RIFT_CONFIG, HOST = window.riftHost || null; /* riftHost: the small, fixed list of things the desktop app offers (see desktop/preload.js) */
  const ref = { up: null, live: { on: false, state: "off" }, data: null, checked: 0 }; let SWR = null, SWITCHING = false, webCheck = null;
  /* has the person done anything yet? Until they have, a new version or new patch data can take over without interrupting anything */
  let touched = false; for (const ev of ["pointerdown", "keydown", "wheel", "touchstart"]) addEventListener(ev, () => { touched = true; }, { capture: true, once: true, passive: true });
  /* a match is starting or running: Rift never reloads its page then */
  const inMatch = () => ref.live.on && (ref.live.state === "loading" || ref.live.state === "game" && !ref.live.over || ["Matchmaking", "ReadyCheck", "ChampSelect", "GameStart", "InProgress"].includes(ref.live.phase));
  let reloadOnHide = false; document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && reloadOnHide && !SWR && !inMatch()) location.reload(); }); /* the website's service worker registration; true while this tab is switching versions */
  /* the links and the version in one place */
  const issue = () => `https://github.com/${CFG.repo}/issues/new?title=${encodeURIComponent("Problem: ")}&body=${encodeURIComponent("What happened:\n\nWhat I expected:\n\n" + diag())}`;
  const diag = () => [`Rift ${CFG.version}${HOST ? ` desktop (${HOST.info.os})` : matchMedia("(display-mode: standalone)").matches ? " installed web app" : " website"}`, `Patch ${META.patch}, updated ${META.updated}${ref.data ? `, data ${ref.data}` : ""}`, `${CHAMPS.length} champions, ${BLD && BLD.c ? Object.keys(BLD.c).length : 0} with builds`, `Online: ${navigator.onLine ? "yes" : "no"}`, `Screen ${innerWidth}x${innerHeight} at ${devicePixelRatio}`, HOST ? `League feed: ${ref.live.state}, client: ${ref.live.phase || "closed"}` : navigator.userAgent].join("\n");
  const report = () => diag() + (HOST && tlog.length ? "\n\nWhat happened when (this computer's clock, no names):\n" + tlog.join("\n") : "");

  /* ----- settings: what this is, what it may do, and what to do when it breaks ----- */
  /* start with Windows: only where the app says it can (the installed Windows app) */
  let boot = null; const tookBoot = r => { boot = r && r.can ? { on: !!r.on } : null; if (infoOpen) renderInfo(); }; if (HOST && HOST.startup) HOST.startup().then(tookBoot).catch(() => {});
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
    const can = HOST ? ["Shows builds, runes and lessons that are stored inside the app. It works with no internet.", "Checks GitHub for new patch data and new versions each time it opens, and installs them by itself. That's the only place it connects to.", "Opens a picture only when you choose one to scan. The picture stays on this computer.", ref.live.on ? "Reads the League client and game on this computer: your lobby picks, champion select, and your match. It only reads. You can turn this off above." : "Doesn't read your game. You can turn that on above.", "Never uses your camera, microphone, location, passwords or Riot account."]
      : ["Keeps a copy of itself on this device, so it works with no internet, and updates itself when a new version is out.", "Opens a picture only when you choose one to scan. The picture stays on this device.", "Has no account and sends nothing about you anywhere."];
    const d0 = daysOld(), age = d0 == null ? "" : d0 === 0 ? " (today)" : d0 === 1 ? " (yesterday)" : ` (${d0} days ago)`, u = ref.up;
    const upd = document.createElement("section"); upd.className = "upd" + (u || oldSay() ? " has" : ""); upd.setAttribute("aria-label", "Updates");
    upd.innerHTML = `<span class="ui" aria-hidden="true">${u && (!u.btn || u.act === "restart") ? ACT.dl(u) : u ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'}</span>
      <strong>${u ? esc(u.text) : oldSay() ? esc(oldSay()) : ref.checked ? "You have the newest version" : "Rift keeps itself up to date"}</strong>
      <small>Version ${esc(CFG.version)} · Patch ${esc(META.patch)} · data from ${esc(META.updated)}${age}${ref.checked && !u ? " · checked just now" : ""}</small>
      ${u && u.btn ? `<button type="button" class="icon-btn gold" data-abt="${u.act}">${esc(u.btn)}</button>` : u ? "" : `<button type="button" class="icon-btn" data-abt="check">Check for updates</button>`}`;
    const live = document.createElement("div");
    live.innerHTML = HOST ? `<h2 class="inf-s">Auto-record games</h2><div class="seg" role="group" aria-label="Auto-record games"><button type="button" data-abt="liveon" aria-pressed="${ref.live.on}">On</button><button type="button" data-abt="liveoff" aria-pressed="${!ref.live.on}">Off</button></div><p class="note" style="margin:0 0 10px">${esc(LIVE_SAY[ref.live.on ? ref.live.state : "off"])}</p><div class="setrow"><button type="button" class="icon-btn" data-abt="hist">Add my recent games from League</button></div><p class="note" style="margin:0 0 18px">Adds Summoner's Rift games from your last 20 matches in the League client. Rift also does this once a day while auto-record is on.</p>${boot ? `<h2 class="inf-s">Start with Windows</h2><div class="seg" role="group" aria-label="Start with Windows"><button type="button" data-abt="booton" aria-pressed="${boot.on}">On</button><button type="button" data-abt="bootoff" aria-pressed="${!boot.on}">Off</button></div><p class="note" style="margin:0 0 18px">Rift opens minimized when you sign in, so it's ready before your first match.</p>` : ""}` : "";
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
  const LIVE_SAY = { off: "Turn this on and Rift follows your game: your Swiftplay picks and your party's from the lobby, both teams from the loading screen, then whether you won and which upgrades you bought. It reads League on this computer, and nothing leaves it.", waiting: "On. Waiting for a match to start.", loading: "On. Your match is loading.", who: "On. You're in a match, but League isn't saying which player you are. Pick your champion on the In game tab.", game: "On. Reading your match now.", spectating: "On. You're watching someone else's game, so nothing is filled in or saved.", other: "On. This match isn't tracked (ARAM, Arena, the Practice Tool or a rotating mode). Normal, ranked and Swiftplay games on Summoner's Rift are.", error: "League is running, but its game feed didn't answer. Rift will keep trying." };
  const open = u => HOST ? HOST.openLink(u) : window.open(u, "_blank", "noopener");
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("[data-abt]"); if (!b) return; const a = b.dataset.abt; e.stopPropagation();
    if (a === "issue") open(issue()); else if (a === "diag") copyText(report(), "Copied. Paste it into your report."); else if (a === "web") open(CFG.site);
    else if (a === "check" && !HOST) { if (webCheck) { const t0 = ref.checked, stop = MICRO.loading(b, "Checking"); webCheck().finally(() => { stop(ref.checked !== t0 ? { ok: true, label: "Up to date" } : ref.up ? undefined : { bad: true }); if (ref.checked !== t0) MICRO.tick(document.querySelector("#info .upd .ui")); }); } else location.reload(); }
    else if (a === "check") { toast("Checking…"); const stop = MICRO.loading(b, "Checking"); HOST.checkNow().catch(() => null).then(r => { took(r); stop(ref.up ? undefined : r && r.ok ? { ok: true, label: "Up to date" } : { bad: true }); if (!ref.up) toast(r && r.ok && r.soon ? `Rift ${r.soon} isn't ready for this computer yet. It installs itself when it is.` : r && r.ok ? "You have the newest version" : "Couldn't reach GitHub. Rift still works without it."); }); }
    else if ((a === "booton" || a === "bootoff") && HOST && HOST.startup) HOST.startup(a === "booton").then(tookBoot).catch(() => toast("Windows didn't accept that change"));
    else if (a === "liveon" || a === "liveoff") setLive(a === "liveon"); else if (a === "reload") { const w = SWR && SWR.waiting; if (w) { SWITCHING = true; navigator.serviceWorker.addEventListener("controllerchange", () => location.reload(), { once: true }); w.postMessage("switch"); setTimeout(() => location.reload(), 3000); } else location.reload(); } else if (a === "getapp") open(`https://github.com/${CFG.repo}/releases/latest`);
    else if (a === "hist") { const stop = MICRO.loading(b, "Reading"); Promise.resolve(importHist(true)).then(r => stop(r && r.add ? { ok: true, label: `${r.add} added` } : r && r.fixed ? { ok: true, label: "Filled in" } : r ? { none: true } : { bad: true }), () => stop({ bad: true })); } else if (a === "league") useLeague();
    else if (a === "restart" && HOST && HOST.restartToUpdate) { say("Restarting to update…"); const stop = MICRO.loading(b, "Restarting"); Promise.resolve(HOST.restartToUpdate()).then(r => { if (r === false) stop({ bad: true }); }, () => stop({ bad: true })); }
    else if (a === "install" && HOST && HOST.install) { say("Downloading the update…"); HOST.install().then(r => { if (r && r.ok) { ref.up = null; say(r.os === "darwin" ? "The update is open: drag Rift into Applications, replace the old one, then open Rift again." : "Installing the update. Rift closes now and the installer finishes it."); } else say("The update didn't download. You can get it from GitHub instead.", "Get it", "getapp"); }); }
  }, true);

  /* the data can be newer than the app, so the patch and date come from the data itself */
  fetch("data-manifest.json").then(r => r.ok ? r.json() : null).then(m => { if (!m || !/^\d+\.\d+$/.test(m.patch)) return; ref.data = m.n; if (m.patch === META.patch && m.updated === META.updated) return; META.patch = m.patch; META.updated = m.updated; pill(); }).catch(() => {});

  /* ----- what to say when something isn't there ----- */
  /* the header pill: "Patch 26.24" with a green dot when all is well, gold "Update ready" when there's something to do; the gear gets a dot too */
  /* patches come every two weeks: past 16 days the builds are behind, and Rift says so instead of "up to date" */
  const oldSay = () => { const d = daysOld(); return d != null && d > 16 ? `Builds are from patch ${META.patch}, ${d} days ago.` : ""; }, OLD_DO = "Open Settings and press Check for updates.";
  const pill = () => { const g = document.querySelector(".bar .gear"), u = ref.up, old = u ? "" : oldSay(); ISLE.up(u, old, ref); if (g) { g.classList.toggle("up", !!u); g.classList.toggle("old", !!old); } }; /* the capsule (source/src/flow-isle.js) draws it */
  /* what stays until you've dealt with it. An update folds into the gold pill by itself after a while; everything else waits for its button or its cross */
  const say = (t, btn, act) => { pill(); ISLE.notice(t, btn, act, !!(t && ref.up && ref.up.text === t)); };
  pill();
  addEventListener("offline", () => { say("You're offline. Everything in Rift still works."); setTimeout(() => ref.up ? say(ref.up.text, ref.up.btn, ref.up.act) : say(), 6000); }); /* the update offer comes back after the notice */
  setTimeout(() => { if (!CHAMPS.length) say("Rift's champion data didn't load.", "Try again", "reload"); }, 12000);
  /* Windows updates itself (desktop/main.js): say so, and offer Restart to update once the new version is downloaded */
  const tookAuto = a => { if (a.pct != null) { ACT.got(a.pct); return; } if (a.state === "on") { ref.auto = true; return; } ref.auto = true; ref.up = a.state === "ready" ? { text: `Rift ${a.v} is ready. It installs itself when you close Rift.`, btn: "Restart to update", act: "restart" } : { text: `Rift ${a.v} is downloading in the background.` }; if (infoOpen) renderInfo(); say(ref.up.text, ref.up.btn, ref.up.act); };
  const took = r => { if (!r) return; if (r.auto && typeof r.auto === "object") return tookAuto(r.auto); if (r.data) ref.data = r.data;
    /* desktop: the newer version downloaded itself and installs when Rift closes */
    if (r.ready) { ref.up = { text: `Rift ${r.ready} is ready. It installs itself when you ${HOST && HOST.info.os === "mac" ? "quit" : "close"} Rift.`, btn: "Restart to update", act: "restart" }; if (infoOpen) renderInfo(); return say(ref.up.text, ref.up.btn, ref.up.act); }
    if (r.app && ref.auto) return; /* Windows: the new version is already on its way */
    if (r.app && r.self) { ref.up = { text: `Downloading Rift ${r.app}…`, btn: "", act: "" }; if (infoOpen) renderInfo(); return say(ref.up.text); }
    /* new patch data is used straight away when you haven't started doing anything, otherwise the next time you leave Rift */
    if (r.fresh && !r.app && !r.needsApp) { if (!touched && !inMatch()) return location.reload(); reloadOnHide = true; }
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
  const champOf = p => { const k = String(p.id || "").toLowerCase(); return k && CHAMPS.find(c => c.id.toLowerCase() === k) || byName[p.name] || CHAMPS.find(c => c.n === p.name) || null; };
  let seen = null, done = store.get("rcs.lived", []); if (!Array.isArray(done)) done = [];
  /* what happened when, for "Copy details for a report": clock times, phases, counts. No names, no ids. Kept on this computer, the last 60 lines */
  let tlog = store.get("rcs.tlog", []); if (!Array.isArray(tlog)) tlog = []; tlog = tlog.filter(x => typeof x === "string").slice(-60);
  const note = t => { const d = new Date(), l = `${d.toTimeString().slice(0, 8)}.${Math.floor(d.getMilliseconds() / 100)} ${t}`; tlog.push(l); if (tlog.length > 60) tlog.shift(); store.set("rcs.tlog", tlog); };
  const PRE = ["lobby", "draft", "seats"], QUEUE = ["Lobby", "Matchmaking", "ReadyCheck"], START = ["GameStart", "InProgress", "Reconnect"], J = JSON.stringify;
  const playing = () => ref.live.state === "game" && !ref.live.over, laneOk = l => SLOTS.includes(l) ? l : null, setQueue = q => { if (queue === q) return false; queue = q; store.set("rcs.queue", q); return true; };
  /* everyone in the match as Rift names them: { me: { id, lane }, team: [{ id, lane }], foes: [{ id, lane }] }. null while your own champion isn't known */
  function wantOf(g) {
    const all = g.players.map(p => ({ ...p, c: champOf(p), r: LANE[p.lane] || null })), me = all.find(p => p.me); if (!me || !me.c) return null;
    const side = mine => { const out = []; for (const p of all) if (p !== me && p.c && (p.team === me.team) === mine && !(mine && p.c === me.c) && !out.some(x => x.id === p.c.id)) out.push({ id: p.c.id, lane: p.r }); return out.slice(0, mine ? 4 : 5); }; /* a mirror match (your champion on the other team too) is kept */
    return { me: { id: me.c.id, lane: me.r }, team: side(true), foes: side(false) };
  }
  /* puts teams on the In game tab. w.foes null: leave the enemies as they are. fresh: a different match from the one showing, so its timers, purchases and
     choices go first; otherwise your chosen build, the item you're reading about and lanes League hasn't given stay. game.auto remembers what was put
     here, so what you change by hand afterwards can be told apart */
  function put(w, src, fresh) {
    const me = w.me && byId[w.me.id] ? w.me : null, same = !!me && game.me === me.id, keep = !fresh && same ? { bld: game.bld, it: gItem, lane: game.mePos } : null; if (fresh) resetGame();
    if (me) { game.me = me.id; game.mePos = me.lane || (keep && keep.lane) || null; } if (!same || fresh) { game.bld = null; gItem = null; } if (keep) { game.bld = keep.bld; gItem = keep.it; } /* the build you picked before the match is for this match */
    const lanes = (list, pos, pin) => { const used = new Set(); for (const id of Object.keys(pos)) if (!list.some(x => x.id === id)) { delete pos[id]; delete pin[id]; } for (const x of list) if (x.lane) { if (used.has(x.lane)) delete pin[x.id]; else { used.add(x.lane); pos[x.id] = x.lane; pin[x.id] = 1; } } for (const x of list) if (!x.lane && used.has(pos[x.id])) delete pin[x.id]; }; /* two people in one lane: the first keeps it, the other is placed where they fit */
    if (!game.pin || typeof game.pin !== "object") game.pin = {}; game.team = w.team.map(x => x.id).filter(id => id !== game.me).slice(0, 4); lanes(w.team, game.apos, game.apin);
    if (w.foes) { game.foes = w.foes.map(x => x.id).slice(0, 5); lanes(w.foes, game.pos, game.pin); } arrange(game.foes, game.pos, game.pin, SLOTS); if (byId[game.me]) fixAllies(byId[game.me]);
    if (src === "seats" || src === "live" || activeSlot && (activeSide === "foe" ? !slotFree(activeSlot) : game.team.some(id => game.apos[id] === activeSlot))) { activeSlot = null; activeSide = "foe"; gameRole = "All"; }
    if (src !== "lobby") delete game.may; if (src === "live" || src === "seats") { lobbySig = null; delete game.lbk; } /* the lobby after this match is a new one, even with the very same picks */ game.src = src; game.auto = { me: game.me, lane: game.mePos, team: w.team.filter(x => !x.hand).map(x => x.id), foes: (w.foes || []).filter(x => !x.hand).map(x => x.id) }; saveGame();
  }
  /* which match the tab shows; a build you picked before it began belongs to it */
  const keyed = k => { game.lk = k; if (game.bld) game.bld = { ...game.bld, m: k }; };
  /* League's list changed (was → next): your own changes to it (now) stay */
  const blend = (now, was, next, pos = {}, pin = {}) => [...next.filter(x => now.includes(x.id) || !was.includes(x.id)), ...now.filter(id => !was.includes(id) && !next.some(x => x.id === id)).map(id => ({ id, lane: pin[id] ? pos[id] : null, hand: true }))];
  const look = () => J([game.me, game.mePos, game.team, game.foes, game.pos, game.apos, game.may || 0, queue]);
  /* open: bring up the In game tab, at its top */
  function show(open) {
    if (mode !== "game" && !open) return; note(`tab ${mode === "game" ? "updated" : "opened"}: ${game.me ? "you" : "no champion"}, ${(game.team || []).length} with you, ${game.foes.length} against`);
    const top = () => { document.getElementById("panelWrap").scrollTop = 0; };
    drawSoon.then = () => { cta(); liveShopTick(); miniPush(); note("plan for this game drawn"); };
    drawSoon(() => { if (mode === "game") return drawGame(); if (location.hash.slice(1) !== "game") addEventListener("hashchange", top, { once: true }); go("game"); top(); });
    requestAnimationFrame(() => note("tab painted"));
  }
  function fill(g) { const w = wantOf(g); if (!w) return false; put(w, "live", true); keyed(g.key); game.ls = J(w); saveGame(); return true; }
  /* which of your paths did you actually build? the one that shares the most finished items with your inventory, when at least two match */
  function pathBuilt(c, names, pick, foeIds = game.foes) {
    /* Best for this game as it was before you bought anything: during a match it bends to your items, which would always "match" */
    const foes = foeIds.map(id => byId[id]).filter(Boolean), inv = typeof liveInv !== "undefined" ? liveInv : null; if (inv) liveInv = null; let best; try { best = bestFor(c, foes); } finally { if (inv) liveInv = inv; } let top = null, n = 0;
    const sx = strictB(c, foes), L = [...(best ? [best.b] : []), ...buildsOf(c), ...(sx ? [sx] : []), ...(mineB(c) ? [mineB(c)] : [])], first = L.find(b => b.id === pick); /* a tie goes to the pick you had chosen, then to Best for this game */
    for (const b of first ? [first, ...L.filter(x => x !== first)] : L) { const v = gameViewOf(c, foes, b), k = [...v.core, ...v.lt].filter(x => names.includes(x)).length; if (k > n) { n = k; top = b; } } return n >= 2 ? top : null;
  }
  /* the same match: the same mode and champions (or some of them, while League is still listing them), begun within a few minutes of each other */
  const who = k => String(k).split("@")[0].split("|")[0].split(",").filter(Boolean).sort(), kind = k => String(k).split("@")[0].split("|")[1] || "", at = k => +String(k).split("@")[1];
  const sameMatch = (a, b) => { if (!a || !b || kind(a) !== kind(b) || !(Math.abs(at(a) - at(b)) <= 5)) return false; const [x, y] = [who(a), who(b)].sort((p, q) => p.length - q.length); return x.length > 0 && x.every(i => y.includes(i)); };
  function finish(g) {
    if (done.some(k => sameMatch(k, g.key)) || g.time < 300 || !g.rift) return; /* under 5 minutes is a remake */
    if (glog.some(e => e.auto && e.lk && who(e.lk).join() === who(g.key).join() && kind(e.lk) === kind(g.key) && Date.now() - e.t < 12e5)) return; /* the same ten champions can't finish two matches in 20 minutes: Rift was restarted on the victory screen */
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
    toast(`${g.result === "Win" ? "Win" : "Loss"} saved: ${c.n}, ${b ? b.label : "your own mix of items"}. It's in ${c.n}'s Stats tab.`, true, { btn: "See it", fn(){ sheetTab = "stats"; FX.open(c.id); } }); /* League's end screen is still in front, so it stays longer */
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
  /* once a new plan is ready, the shopping list, the small window and the line at the top left follow it */
  const after = () => { for (const f of [liveShopTick, miniPush, cta]) try { f(); } catch (e) { note("problem: " + String(e && e.message).slice(0, 80)); console.error(e); } };
  function onGame(g) {
    if (!g || !CHAMPS.length || !BLD || !KIT) return; const was = ref.live.state, first = !ref.live.at || Date.now() - ref.live.at > 60000 || was !== "game"; ref.live.at = Date.now(); ref.live.over = !!g.result; ref.live.before = false;
    if (first) note(`match feed answered at ${Math.round(Number(g.time) || 0)}s: ${g.players.length} players, ${g.players.filter(p => p.lane).length} with a lane`);
    if (Number.isFinite(g.gold)) ref.live.gold = g.gold; if (Number.isFinite(g.time)) ref.live.time = g.time;
    /* the game clock and the mode come from the game itself: no Start clock, no Ranked/Swiftplay switch */
    const tick = () => { if (g.rift && Number.isFinite(g.time) && g.time > 0 && !g.result) { const st = Date.now() - g.time * 1000; if (!clock || Math.abs(clock.start - st) > 3000) { clock = { start: st }; store.set("rcs.clock", clock); } } }; tick();
    if (!g.rift) { ref.live.state = "other"; ref.live.mode = g.mode; if (infoOpen && was !== "other") renderInfo(); return; } /* ARAM, Arena, URF, practice: nothing to fill or save, and the button says so */
    let draw = typeof g.mode === "string" && setQueue(/SWIFT/i.test(g.mode) ? "swift" : "ranked"), open = false; ref.live.state = "game";
    const w = ref.live.want = wantOf(g), known = !!game.lk && sameMatch(game.lk, g.key), before = look(); { const p = g.players.find(x => x.me); ref.live.miss = w || !p ? "" : String(p.name || p.id || "a new champion"); }
    /* a new match fills in the teams (tried again at every look until it works). The same match coming back (a reconnect, a reload) leaves your choices alone;
       only what League itself changed since (a player who wasn't listed yet, a lane that came late) is put right */
    if (w && !done.some(k => sameMatch(k, g.key))) {
      if (!known && !(seen && sameMatch(seen, g.key))) {
        const early = PRE.includes(game.src) && !game.lk, right = early && game.me === w.me.id && [...game.foes].sort().join() === w.foes.map(x => x.id).sort().join() && [...game.team].sort().join() === w.team.map(x => x.id).sort().join();
        put(w, "live", !early); tick(); /* a match Rift joins late starts with its clock right, not with "First two minutes" */ keyed(g.key); game.ls = J(w); if (g.time < 90) gameSheet = true; saveGame(); open = true; draw = draw || mode !== "game" || look() !== before; if (!right) toast(`${byId[game.me].n} game found. ${w.foes.length >= 5 ? "Both teams are filled in." : "Filling in both teams."}`);
      } else if (known && game.ls !== J(w)) {
        let b = null; try { b = JSON.parse(game.ls); } catch {} if (b && b.me && Array.isArray(b.team) && Array.isArray(b.foes)) {
          const pin = (l, was, pos) => l.map(x => { const o = was.find(y => y.id === x.id); return o && o.lane === x.lane ? { id: x.id, lane: pos[x.id] || x.lane } : x; }), I = l => l.map(x => x.id);
          put({ me: game.me === b.me.id ? { id: w.me.id, lane: w.me.lane !== b.me.lane ? w.me.lane : game.mePos } : { id: game.me, lane: game.mePos }, team: blend(game.team, I(b.team), pin(w.team, b.team, game.apos), game.apos, game.apin), foes: blend(game.foes, I(b.foes), pin(w.foes, b.foes, game.pos), game.pos, game.pin) }, "live", false); draw = draw || look() !== before; }
        keyed(g.key); game.ls = J(w); saveGame();
      }
      seen = g.key;
    }
    else if (!w && ref.live.miss && game.lk && !known) { resetGame(); draw = true; } /* a new match with a champion Rift doesn't know: at least the last match's teams go */
    let bag = false;
    { const p = g.players.find(x => x.me), c = p && champOf(p); if (c && c.id === game.me) { noteBuys(g.key, p.items, g.time); if (g.time >= 600 && g.time < 660 && sameMatch(buys.k, g.key) && !buys.t10 && p.st) { buys.t10 = { cs: p.st.cs, k: p.st.k, d: p.st.d, a: p.st.a }; store.set("rcs.buys", buys); } /* your numbers at 10 minutes */ bag = setLiveInv(c.id, p.items); } } /* what you own changed: the build can ask about a swap */
    /* what the enemies have bought: the build for the rest of the game follows it */
    { const p = g.players.find(x => x.me); if (p && typeof setLiveFoes === "function") { const m = {}, sc = { me: p.st, foes: {} }; for (const q of g.players) if (q.team !== p.team) { const c = champOf(q); if (c && game.foes.includes(c.id)) { m[c.id] = q.items; sc.foes[c.id] = q.sc; } } bag = setLiveFoes(m, sc) && !g.result || bag; } }
    if (mode === "game" && (draw || !bag)) openerTick(); /* before anything is redrawn, so the strip leaves without moving the page */ if (draw) show(open); else if (bag) planSoon(after, miniPush); /* someone bought something */
    if (g.result) finish(g);
  }
  /* ----- before the match, from the League client (desktop/queue.js): the lobby, champion select, the loading screen ----- */
  const LANE_D = { top: "Top", jungle: "Jungle", middle: "Mid", bottom: "Bot", utility: "Support" };
  let lobbySig = null, went = false;
  const pickIn = s => ({ id: s && champKey(s.ch), lane: laneOk(s && s.lane) }), picksIn = (l, n) => (Array.isArray(l) ? l : []).map(pickIn).filter(p => p.id).slice(0, n);
  /* teams or a champion you put in yourself, with nothing from League behind them */
  const byHand = () => !game.src && !game.lk && !game.dk && !!(game.me || game.foes.length || (game.team || []).length);
  /* is this tab showing the match that's about to start? */
  const mark = () => { const ph = ref.live.phase, src = game.src; ref.live.before = ref.live.on && !playing() && (QUEUE.includes(ph) ? src === "lobby" : ph === "ChampSelect" ? PRE.includes(src) : START.includes(ph) && PRE.includes(src)); };
  /* a champion select that was left, a lobby that closed: what Rift put here goes, what you put here stays */
  function clearAuto() {
    const a = game.auto || {}, w = { me: null, team: (game.team || []).filter(id => !(a.team || []).includes(id)), foes: game.foes.filter(id => !(a.foes || []).includes(id)) }, mine = game.me && (game.me !== a.me) ? { me: game.me, lane: game.mePos, bld: game.bld } : null, pos = { ...game.pos }, apos = { ...game.apos };
    resetGame(); if (mine) { game.me = mine.me; game.mePos = mine.lane; game.bld = mine.bld; } game.team = w.team; game.foes = w.foes; for (const id of w.foes) if (pos[id]) game.pos[id] = pos[id]; for (const id of w.team) if (apos[id]) game.apos[id] = apos[id]; saveGame();
  }
  /* the lobby: your pick and your party's likely ones, from the moment you've chosen them. Applied when it changes, never again and again over what you changed.
     In the lobby it doesn't touch teams you put in yourself; once you search, this is your next game */
  function pre() {
    const ph = ref.live.phase, l = ref.live.lobby; if (!ref.live.on || !l || !CHAMPS.length || !A || !A.key || !QUEUE.includes(ph) || playing()) { mark(); return; }
    const search = ph !== "Lobby", me = picksIn(l.me, 2), party = (Array.isArray(l.party) ? l.party : []).slice(0, 4).map(p => picksIn(p, 2)).filter(p => p.length), sig = J([me, party]), was = look(); let draw = l.q || l.mode ? setQueue(l.q === 480 || /SWIFT/i.test(l.mode) ? "swift" : "ranked") : false;
    if (!me.length && !party.length) { lobbySig = null; if (game.src === "lobby") clearAuto(); }
    else if (sig !== (lobbySig || game.lbk) && (search || !byHand())) {
      const fresh = game.src !== "lobby", old = fresh ? null : mayNow(), a = game.auto || {}, like = (x, y) => J(x) === J(y), foes = fresh && byHand() && Date.now() - (game.t || 0) < 6e5 ? { ids: game.foes.slice(), pos: { ...game.pos }, pin: { ...game.pin } } : null; if (fresh) resetGame(); if (foes) { game.foes = foes.ids; game.pos = foes.pos; game.pin = foes.pin; } /* enemies you typed in the last ten minutes stay */
      const mineSame = !!old && like(old.me, me), mi = mineSame ? old.mi : 0, own = mineSame && game.me && (game.me !== a.me || game.mePos !== a.lane) ? { id: game.me, lane: game.mePos || byId[game.me].r } : me[mi] || null, want = party.map((p, i) => old && old.want && old.party[i] && like(old.party[i], p) && Number.isInteger(old.want[i]) ? old.want[i] : null);
      const pi = seatParty(own && { id: own.id, lane: own.lane || byId[own.id].r }, party, want), team = party.map((p, i) => p[pi[i]]).filter(Boolean);
      put({ me: own, team: fresh ? team : blend(game.team, a.team || [], team, game.apos, game.apin), foes: null }, "lobby", false); game.may = { me, mi, party, pi, want }; game.lbk = lobbySig = sig; saveGame(); mark();
      note(`lobby: ${me.length} of your picks, ${party.length} of ${Math.max(party.length, Number(l.size) || 0)} party members with picks, ${party.filter(p => p.length > 1).length} with two`);
    }
    mark(); const open = search && !went && game.src === "lobby" && !!game.me; if (search) went = went || open; if (mode === "game" ? draw || look() !== was || open : open) show(open);
  }
  /* one tap on a pick that isn't showing: yours, or a party member's */
  function swapPick(whose, k) {
    const m = mayNow(); if (!m || !(whose === "me" ? m.me[k] : m.party[whose] && m.party[whose][k])) return; const want = m.party.map((_, i) => Array.isArray(m.want) && Number.isInteger(m.want[i]) ? m.want[i] : null); if (whose !== "me") want[whose] = k;
    const own = whose === "me" ? m.me[k] : game.me ? { id: game.me, lane: game.mePos } : null, pi = seatParty(own && { id: own.id, lane: own.lane || byId[own.id].r }, m.party, want), p = whose === "me" ? null : m.party[whose][k];
    if (p && pi[whose] !== k) { toast(p.id === (own && own.id) ? `You're playing ${byId[p.id].n}.` : `${p.lane || byId[p.id].r} is your lane.`); return; }
    const a = game.auto || {}; put({ me: own, team: blend(game.team, a.team || [], m.party.map((l, i) => l[pi[i]]).filter(Boolean), game.apos, game.apin), foes: null }, "lobby", false); game.may = { ...m, mi: whose === "me" ? k : m.mi, pi, want }; saveGame(); mark(); show(false);
  }
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-alt]"); if (!b) return; const [x, k] = b.dataset.alt.split(":"); swapPick(x === "me" ? "me" : +x, +k); });
  /* where the client is: in a lobby, searching, choosing champions, loading… null: the client is closed */
  function onPhase(ph) {
    const was = ref.live.phase; ph = typeof ph === "string" ? ph : null; ref.live.phase = ph; note("client: " + (ph || "closed")); if (ph !== "ChampSelect") setDraft(null); if (!START.includes(ph) && !QUEUE.includes(ph)) ref.live.lobby = null; if (!QUEUE.includes(ph) || ph === "Lobby") went = false;
    /* it didn't become a match (a dodge, a declined ready check, the lobby closed): out goes what it put here */
    if (!playing() && !game.lk && (["draft", "seats"].includes(game.src) && [...QUEUE, "None"].includes(ph) || ["lobby", "draft"].includes(game.src) && (ph === null || ph === "None")) && CHAMPS.length) { clearAuto(); lobbySig = null; if (mode === "game") show(false); }
    pre(); if (START.includes(ph) && was !== ph && mode === "game") openerTick();
  }
  function onLobby(l) { ref.live.lobby = l && typeof l === "object" ? l : null; pre(); }
  /* the loading screen: League shows everyone both teams now, so Rift does too, well before the match feed starts */
  function onSeats(x) {
    if (!x || typeof x !== "object" || playing() || !["InProgress", "Reconnect"].includes(ref.live.phase) || !CHAMPS.length || !A || !A.key) return; const me = pickIn(x.me), w = { me, team: picksIn(x.mine, 4), foes: picksIn(x.theirs, 5) }; if (!me.id) return; if (!w.foes.length) w.foes = null;
    const q = setQueue(x.q === 480 || /SWIFT/i.test(x.mode) ? "swift" : "ranked"), was = look(), early = PRE.includes(game.src) && !game.lk; put(w, "seats", !early); mark(); note(`loading screen: ${w.team.length} with you, ${w.foes ? w.foes.length : 0} against, ${[...w.team, ...(w.foes || [])].filter(p => p.lane).length} with a lane`);
    if (w.foes && look() !== was) toast(`${byId[me.id].n} game found. ${w.foes.length >= 5 ? "Both teams are filled in." : "Filling in both teams."}`); if (q || look() !== was || mode !== "game") show(true);
  }
  /* champion select (ranked and draft): what League shows everyone in it, in Rift's champion ids. RIFT_SHELL.draft, or null outside champion select:
     { phase: "planning" | "ban" | "pick" | "final" | null, turn: "ban" | "pick" | null (League is waiting for you), lane: yours or null, q: the queue's number,
       bans: { mine: [id], theirs: [id] }, picks: { mine: [{ id, lane, me? }], theirs: [{ id, lane }] } (locked in), hovers: [{ id, lane, me? }] (your team, not locked in) }
     A "rift:draft" event on document says it changed. */
  let draftSig = "null";
  function setDraft(d) {
    const nums = l => (Array.isArray(l) ? l : []).map(champKey).filter(Boolean), seat = l => (Array.isArray(l) ? l : []).map(x => ({ ...pickIn(x), ...(x && x.me ? { me: true } : {}) })).filter(x => x.id), one = (v, l) => l.includes(v) ? v : null, o = v => v && typeof v === "object" ? v : {};
    const x = !d || d.skip ? null : { phase: one(d.phase, ["planning", "ban", "pick", "final"]), turn: one(d.turn, ["ban", "pick"]), lane: LANE_D[d.lane] || null, q: Number(d.q) || 0, bans: { mine: nums(o(d.bans).mine), theirs: nums(o(d.bans).theirs) }, picks: { mine: seat(o(d.picks).mine), theirs: seat(o(d.picks).theirs) }, hovers: seat(d.hovers) };
    const k = J(x); if (k === draftSig) return; draftSig = k; ref.live.draft = x; document.dispatchEvent(new CustomEvent("rift:draft", { detail: x }));
  }
  /* champion select (from the League client, before the match loads): both teams fill in as they're picked */
  function onDraft(d) {
    if (!d || typeof d !== "object" || !A || !A.key || playing() || !CHAMPS.length) return; setDraft(d); if (d.skip) note(`champion select skipped by League: ${d.me ? "your champion is in it" : "without your champion"}`);
    const id = champKey, list = l => (Array.isArray(l) ? l : []).map(id).filter(Boolean), o = d.picks && typeof d.picks === "object" ? d.picks : {}, lane = {}; for (const x of [...picksIn(d.hovers, 5), ...picksIn(o.mine, 5)]) lane[x.id] = x.lane;
    const me = id(d.me), mine = list(d.mine).filter(x => x !== me).slice(0, 4), theirs = [...new Set(list(d.theirs))].slice(0, 5), sig = J([me, mine, theirs, d.lane]); if (sig === game.dk || !me && !mine.length && !theirs.length) return;
    /* a new champion select: after a match, or after a dodged one (far fewer picks than a moment ago, for a client that doesn't say where it is). It starts clean, so nothing chosen for the last game is still on */
    let old = null; try { old = JSON.parse(game.dk || "null"); } catch {} const redo = Array.isArray(old) && mine.length + theirs.length < (old[1] || []).length + (old[2] || []).length - 1;
    const fresh = redo || game.src !== "draft" && !(d.skip && game.src === "lobby"); if (fresh) resetGame(); if (Number(d.q) > 0) setQueue(d.q === 480 ? "swift" : "ranked");
    const a = game.auto || {}, seat = l => l.map(x => ({ id: x, lane: lane[x] || null })), own = me && (me !== a.me || !game.me) ? me : game.me;
    put({ me: own ? { id: own, lane: LANE_D[d.lane] || null } : null, team: blend(game.team, a.team || [], seat(mine), game.apos, game.apin), foes: d.skip ? null : blend(game.foes, a.foes || [], theirs.map(x => ({ id: x, lane: null })), game.pos, game.pin) }, "draft", false); if (!own && LANE_D[d.lane]) game.mePos = LANE_D[d.lane]; game.dk = sig; saveGame(); mark();
    if (fresh) toast("Champion select: Rift is filling in both teams as they're picked."); show(fresh);
  }
  /* under your team, only when it's true: the teams here aren't the ones in the match you're in (you changed or cleared them), and one tap puts them back */
  const teamNote = () => { const w = ref.live.want; if (!w || !playing() || !seen) return ""; const s = (l, x) => [...l].sort().join() === x.map(p => p.id).sort().join(); return game.me === w.me.id && s(game.team || [], w.team) && s(game.foes, w.foes) ? "" : `<span class="alt-l">You changed these teams.</span><button type="button" class="linkbtn" data-abt="league">Use League's</button>`; };
  const useLeague = () => { const w = ref.live.want; if (!w || !playing()) return; put(w, "live", false); keyed(seen); game.ls = J(w); saveGame(); show(false); };
  /* ----- your past matches, from the League client's match history (the last 20) ----- */
  const HIST_DAY = 20 * 3600e3; let histBusy = false, histTry = null;
  const itemName = id => { const m = noteBuys.m || (noteBuys.m = Object.fromEntries(Object.keys(A.itemMeta).map(n => [A.itemMeta[n].id, n]))); return m[String(id)] || null; };
  const champKey = n => { if (!A || !A.key) return null; const m = onDraft.m || (onDraft.m = Object.fromEntries(Object.entries(A.key).map(([id, k]) => [k, id]))); return m[n] && byId[m[n]] ? m[n] : null; };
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
  function setLive(on) { ref.live.on = on; store.set("rcs.live", on); ref.live.state = on ? "waiting" : "off"; ref.live.phase = ref.live.lobby = null; ref.live.at = 0; HOST.setLive(on); mark(); if (infoOpen) renderInfo(); cta(); if (mode === "game") openerTick(); if (on) histLater(); }
  /* the auto-record switch: a fixed name, its state in words, and a coloured dot (gold waiting, teal in a match, red error, grey not tracked) */
  const nextBuy = () => { const x = liveShop(game.me); return x ? " · " + liveShopSay(x, true) : ""; };
  const cta = () => { if (!HOST) return; let b = document.getElementById("livecta"); const at = document.querySelector("#gamesec .scan-cta"); if (!at) return; if (!b) { b = document.createElement("button"); b.type = "button"; b.id = "livecta"; b.className = "scan-cta live-cta"; b.setAttribute("role", "switch"); b.addEventListener("click", () => setLive(!ref.live.on)); at.before(b); }
    const st = ref.live.on ? ref.live.state : "off"; b.dataset.state = st; b.setAttribute("aria-checked", String(ref.live.on)); b.removeAttribute("aria-pressed");
    /* in this order: a match, then where the client is. It says why nothing is filled in, and when League has gone quiet */
    const ph = ref.live.phase, quiet = Math.round((Date.now() - (ref.live.at || 0)) / 1000), foes = game.foes.length;
    const say = st === "off" ? "Off. Switch it on and Rift fills in your teams and saves your stats" : st === "game" && !(ref.live.over && ref.live.before) ? (ref.live.over ? "On. Match over" : ref.live.miss ? `On. You're playing ${ref.live.miss}, which this Rift doesn't know yet` : quiet > 15 && ref.live.at ? `On. Last heard from your match ${quiet}s ago. Rift keeps trying` : "On. Following your match" + nextBuy())
      : st === "other" ? "On. This mode isn't tracked (ARAM, Arena, practice)" : st === "spectating" ? "On. You're watching someone else's game" : st === "who" ? "On. League isn't saying which player you are. Pick your champion below" : st === "error" ? "On, but League's game feed isn't answering. Rift keeps trying"
      : START.includes(ph) || st === "loading" ? (foes >= 5 && game.src === "seats" ? "On. Both teams are in. Your match is loading" : "On. Your match is loading. Enemies fill in as League shows them") : ph === "ChampSelect" ? "On. Following champion select" : ref.live.before ? (ph === "Lobby" ? "On. Your picks are in. Enemies fill in at the loading screen" : "On. Finding a match. Enemies fill in at the loading screen") : "On. Waiting for your next match";
    const h = `${WAIT.live(ref.live, game)}<span><strong>Auto-record games</strong><span>${esc(say)}</span></span><b class="sw hsw" aria-hidden="true">${SWITCHES.WAVES}</b>`; if (b._h !== h) { b._h = h; b.innerHTML = h; } miniBtn(); };
  /* ----- the live game in its own window (desktop, for a second monitor): it shows what this sends it, once a second during a match ----- */
  let miniOpen = false, miniSent = "";
  const spr = (kind, i, d) => { const f = A && A.sprites && A.sprites[kind] && A.sprites[kind].file; return i == null || !f || !/^[\w.-]+$/.test(f) ? "" : String(spriteStyle(kind, i, d) || "").replace(/background-image:[^;]+/, `background-image:url(assets/${f})`); }; /* the small window has its own page: the picture is named, not borrowed from this page's styles */
  /* one quiet line of facts: your next skill point, from the Build tab's own plan, and the next objective: a first spawn, or a timer you started. at: the match time it's due */
  const miniSkill = me => { if (!liveLv || liveLv.c !== me.id) return null; const P = SKILL.plan(me, foesNow()), lv = (P.adapted || P.std).lv, at = Math.max(liveLv.lv, swift() ? 4 : 1), k = lv[at - 1], ab = abilities(me), n = k && ab ? ab.a["PQWER".indexOf(k)].n : ""; return k ? { lv: at, k, n: / \/ /.test(n) ? "" : n } : null; }; /* Swiftplay hands you the first three points */
  const miniObj = t => { const x = objSoon(Infinity, t); return x ? { n: x.l, at: Math.round(t + x.s) } : null; };
  function miniState() {
    const st = ref.live.on ? ref.live.state : "off", me = byId[game.me]; if (st !== "game" || !me || !A) return { v: 1, state: st === "game" ? "waiting" : st };
    const x = liveShop(me.id), BL = buyLine(me.id), line = BL.names;
    const own = new Set(liveInv && liveInv.c === me.id ? liveInv.names : []), bootsDone = [...own].some(n => BOOTSN.test(n) && finished(n)), m = n => A.itemMeta[n] || {};
    return { v: 1, state: "game", clock: Math.round(Number(ref.live.time) || 0), gold: Number.isFinite(Number(ref.live.gold)) ? Number(ref.live.gold) : null,
      next: !x ? null : { ...liveShopParts(x), why: x.swap ? x.swap.why : x.done || x.full ? "" : liveShopWhy(x, (BL.says || {})[x.item]), ico: x.done && !x.swap ? spr("champ", A.idx[me.id], 32) : spr("item", m(x.open ? x.item : liveShopPic(x)).i, 32) },
      items: line.slice(0, 7).map(n => ({ n, ico: spr("item", m(n).i, 32), own: BOOTSN.test(n) ? bootsDone : own.has(n), next: !!x && x.item === n })),
      change: (() => { const c = x && x.done ? null : FINAL.brief(me); return c && { ...c, ico: spr("item", m(c.n).i, 32), was: c.out ? spr("item", m(c.out).i, 32) : "" }; })(), fin: !!(x && x.done && x.best && !x.swap),
      skill: miniSkill(me), obj: miniObj(Number(ref.live.time) || 0),
      watch: (BL.watch || []).slice(0, 1).map(f => ({ n: f.n, why: f.why, pic: spr("champ", A.idx[f.id], 34) })) };
  }
  const miniPush = () => { if (!HOST || !HOST.mini || !miniOpen) return; const s = JSON.stringify(miniState()); if (s !== miniSent) { miniSent = s; HOST.mini("state", s); } };
  const miniBtn = () => { const at = document.getElementById("livecta"); if (!HOST || !HOST.mini || !at) return; let b = document.getElementById("minibtn"); if (!b) { b = document.createElement("button"); b.type = "button"; b.id = "minibtn"; b.className = "icon-btn minibtn"; b.addEventListener("click", () => HOST.mini(miniOpen ? "close" : "open")); at.after(b); } const t = miniOpen ? "Close the live game window" : "Open in its own window"; if (b.textContent !== t) b.textContent = t; b.setAttribute("aria-pressed", String(miniOpen)); b.title = "Your next buy, gold, build, skill point, objective and the enemy to watch in a separate window, for a second monitor"; };
  window.RIFT_SHELL = { onGame, onDraft, onPhase, onLobby, onSeats, teamNote, get draft() { return ref.live.draft || null; }, get times() { return tlog.slice(); }, finish, pathBuilt, took, diag, ref, importHist, takeHist, miniState }; /* for the tests */
  if (HOST) {
    document.documentElement.dataset.host = HOST.info.os; /* each part on its own: a problem in one never stops the others */
    const part = (f, x) => { try { f(x); } catch (e) { note("problem: " + String(e && e.message).slice(0, 80)); console.error(e); } };
    HOST.onLive(m => { if ("phase" in m) part(onPhase, m.phase); if (m.lobby !== undefined) part(onLobby, m.lobby); if (m.seats) part(onSeats, m.seats);
      if (m.state) { if (m.state !== ref.live.state) note("feed: " + m.state); ref.live.state = m.state; if (m.state !== "game") { ref.live.over = false; ref.live.want = null; mark(); } /* "game" alone changes nothing yet: the match itself comes right behind it */ if (infoOpen) renderInfo(); }
      if (m.game) part(onGame, m.game); const busy = !!planSoon.t; if (m.game && !busy) part(liveShopTick); if ((m.game || m.state) && !busy) part(miniPush); if (m.eog && typeof m.eog === "object" && typeof m.eog.key === "string") part(addEog, m.eog); if (m.draft) part(onDraft, m.draft); if (!busy) { part(openerTick); part(cta); } part(ISLE.live); });
    document.addEventListener("click", () => { if (playing() && mode === "game") setTimeout(() => { part(cta); part(miniPush); }, 0); }); /* another pick, a swap, an undo: the line at the top left and the small window say the same as the card at once, not at League's next answer */
    setInterval(() => { if (playing() && Date.now() - ref.live.at > 15000) cta(); }, 5000); /* the match went quiet: say so */
    HOST.onUpdate(took); if (HOST.mini) HOST.mini("info").then(r => { if (r && r.open) { miniOpen = true; miniPush(); miniBtn(); } }).catch(() => {}); if (HOST.onMini) HOST.onMini(m => { if (m && typeof m.open === "boolean") { miniOpen = m.open; if (!m.open) miniSent = ""; else miniPush(); miniBtn(); } });
    const t = setInterval(() => { if (!CHAMPS.length || !KIT || !BLD) return; clearInterval(t); const on = store.get("rcs.live", false) === true; ref.live.on = on; ref.live.state = on ? "waiting" : "off"; HOST.setLive(on); if (on) note("Rift started"); cta(); HOST.ready(); if (on) histLater(); }, 120);
    HOST.onMenu(m => { if (m === "about" || m === "settings") { infoOpen = true; renderInfo(); if (m === "about") document.querySelector("#info .abt").scrollIntoView(); } else if (m === "diag") copyText(report(), "Copied. Paste it into your report."); else if (m === "issue") open(issue()); });
  }
}

try { sessionStorage.removeItem("rift.mixed"); } catch {}
