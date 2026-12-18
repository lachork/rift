/* ===== Rift outside Claude: the installed app and the website =====
   Loaded after the main script. Adds: the About box, what Rift can do on this computer, updates, clear messages when something is
   missing, and (desktop only) filling in your game from League's own feed. The main script never needs to know any of this exists. */
{
  const CFG = window.RIFT_CONFIG, HOST = window.riftHost || null; /* riftHost: the small, fixed list of things the desktop app offers (see desktop/preload.js) */
  const ref = { up: null, live: { on: false, state: "off" }, data: null }; let SWR = null, SWITCHING = false; /* the website's service worker registration; true while this tab is switching versions */
  /* the links and the version in one place */
  const issue = () => `https://github.com/${CFG.repo}/issues/new?title=${encodeURIComponent("Problem: ")}&body=${encodeURIComponent("What happened:\n\nWhat I expected:\n\n" + diag())}`;
  const diag = () => [`Rift ${CFG.version}${HOST ? ` desktop (${HOST.info.os})` : matchMedia("(display-mode: standalone)").matches ? " installed web app" : " website"}`, `Patch ${META.patch}, updated ${META.updated}${ref.data ? `, data ${ref.data}` : ""}`, `${CHAMPS.length} champions, ${BLD && BLD.c ? Object.keys(BLD.c).length : 0} with builds`, `Online: ${navigator.onLine ? "yes" : "no"}`, `Screen ${innerWidth}x${innerHeight} at ${devicePixelRatio}`, HOST ? `League feed: ${ref.live.state}` : navigator.userAgent].join("\n");

  /* ----- settings: what this is, what it may do, and what to do when it breaks ----- */
  const drawInfo = renderInfo;
  renderInfo = function () {
    drawInfo(); const box = document.querySelector("#info .sc-box"); if (!box || !infoOpen) return;
    box.querySelectorAll("h2.inf-s,h4").forEach(h => { if (h.textContent === "Use Rift offline") { let n = h; while (n) { const x = n.nextElementSibling; n.remove(); n = x; } } });
    box.querySelectorAll(".inf-d,.note").forEach(p => { p.innerHTML = p.innerHTML.replace("Rift checks for a new patch every Thursday evening.", "Rift looks for new patch data each time it starts.").replace(" and doesn't read your game client", ""); });
    const d = document.createElement("div"); d.className = "abt";
    const can = HOST ? ["Shows builds, runes and lessons that are stored inside the app. It works with no internet.", "Checks GitHub for new patch data and new versions. That's the only place it connects to.", "Opens a picture only when you choose one to scan. The picture stays on this computer.", ref.live.on ? "Reads League's game feed on this computer while you're in a match. You can turn this off below." : "Doesn't read your game. You can turn that on below.", "Never uses your camera, microphone, location, passwords or Riot account."]
      : ["Keeps a copy of itself on this device, so it works with no internet.", "Opens a picture only when you choose one to scan. The picture stays on this device.", "Has no account and sends nothing about you anywhere."];
    d.innerHTML = `<h2 class="inf-s">About Rift</h2><p class="inf-d">Version ${esc(CFG.version)}, patch ${esc(META.patch)}. An unofficial League of Legends companion made by a player.</p>
      ${ref.up ? `<p class="inf-d abt-up">${esc(ref.up.text)} <button type="button" class="icon-btn gold" data-abt="${ref.up.act}">${esc(ref.up.btn)}</button></p>` : ""}
      <details class="fold"><summary><span>What Rift can do on this ${HOST ? "computer" : "device"}</span><small></small></summary><div class="fold-b"><ul class="inf-l">${can.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div></details>
      ${HOST ? `<h2 class="inf-s">Your live game</h2><div class="seg" role="group" aria-label="Fill in my game from League"><button type="button" data-abt="liveon" aria-pressed="${ref.live.on}">On</button><button type="button" data-abt="liveoff" aria-pressed="${!ref.live.on}">Off</button></div><p class="note" style="margin:0 0 10px">${esc(LIVE_SAY[ref.live.on ? ref.live.state : "off"])}</p><p class="note" style="margin:0 0 18px"><button type="button" class="icon-btn" data-abt="hist">Add my recent games from League</button> Reads your last 20 matches from the League client, for games from before auto-record or from another computer. With auto-record on, Rift also does this once a day.</p>` : ""}
      ${HOST && HOST.mini ? `<h2 class="inf-s">Small window over your game</h2><div class="seg" role="group" aria-label="Open the small window when a match starts"><button type="button" data-abt="minion" aria-pressed="${miniAuto()}">Opens by itself</button><button type="button" data-abt="minioff" aria-pressed="${!miniAuto()}">Only when I ask</button></div><p class="note" style="margin:0 0 18px">A small window that stays on top of League: the game clock, your next buy, your build and the enemy to watch. Drag it by its top bar; it remembers where you put it. For it to show over the game, set League's Window Mode to Borderless. Also in the In game tab, and View, then Small In-Game Window (${HOST.info.os === "mac" ? "Cmd" : "Ctrl"}+Shift+M).</p>` : ""}
      ${syncHTML()}
      <div class="setrow"><button type="button" class="icon-btn" data-abt="issue">Report a problem</button><button type="button" class="icon-btn" data-abt="diag">Copy details for a report</button>${HOST ? `<button type="button" class="icon-btn" data-abt="web">Open Rift in your browser</button><button type="button" class="icon-btn" data-abt="check">Check for updates</button>` : ""}</div>
      <p class="note">Rift isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games and all associated properties are trademarks or registered trademarks of Riot Games, Inc.</p>`;
    box.append(d);
  };
  const LIVE_SAY = { off: "Turn this on and Rift fills in both teams when your match starts, then saves whether you won and which upgrades you bought. It reads the feed League runs on this computer, and nothing leaves it.", waiting: "On. Waiting for a match to start.", game: "On. Reading your match now.", spectating: "On. You're watching someone else's game, so nothing is filled in or saved.", other: "On. This match isn't tracked (ARAM, Arena, the Practice Tool or a rotating mode). Normal, ranked and Swiftplay games on Summoner's Rift are.", error: "League is running, but its game feed didn't answer. Rift will keep trying." };
  const open = u => HOST ? HOST.openLink(u) : window.open(u, "_blank", "noopener");
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("[data-abt]"); if (!b) return; const a = b.dataset.abt; e.stopPropagation();
    if (a === "issue") open(issue()); else if (a === "diag") copyText(diag(), "Copied. Paste it into your report."); else if (a === "web") open(CFG.site);
    else if (a === "check") { toast("Checking…"); HOST.checkNow().then(r => { took(r); if (!ref.up) toast(r && r.ok ? "You have the newest version" : "Couldn't reach GitHub. Rift still works without it."); }); }
    else if (a === "liveon" || a === "liveoff") setLive(a === "liveon"); else if (a === "reload") { const w = SWR && SWR.waiting; if (w) { SWITCHING = true; navigator.serviceWorker.addEventListener("controllerchange", () => location.reload(), { once: true }); w.postMessage("switch"); setTimeout(() => location.reload(), 3000); } else location.reload(); } else if (a === "getapp") open(`https://github.com/${CFG.repo}/releases/latest`);
    else if (a === "hist") importHist(true);
    else if (a === "minion" || a === "minioff") { store.set("rcs.miniAuto", a === "minion"); renderInfo(); }
    else if (a === "restart" && HOST && HOST.restartToUpdate) { say("Restarting to update…"); HOST.restartToUpdate(); }
    else if (a === "install" && HOST && HOST.install) { say("Downloading the update…"); HOST.install().then(r => { if (r && r.ok) { ref.up = null; say(r.os === "darwin" ? "The update is open: drag Rift into Applications, replace the old one, then open Rift again." : "Installing the update. Rift closes now and the installer finishes it."); } else say("The update didn't download. You can get it from GitHub instead.", "Get it", "getapp"); }); }
  }, true);

  /* the data can be newer than the app, so the patch and date come from the data itself */
  fetch("data-manifest.json").then(r => r.ok ? r.json() : null).then(m => { if (!m || !/^\d+\.\d+$/.test(m.patch)) return; ref.data = m.n; if (m.patch === META.patch && m.updated === META.updated) return; META.patch = m.patch; META.updated = m.updated; const p = document.getElementById("patch"); if (p) p.textContent = `Patch ${META.patch}`; }).catch(() => {});

  /* ----- what to say when something isn't there ----- */
  let bar = null; const say = (t, btn, act) => { if (!t) { if (bar) bar.remove(); bar = null; return; } if (!bar) { bar = document.createElement("div"); bar.className = "sh-bar"; bar.setAttribute("role", "status"); document.body.append(bar); } bar.innerHTML = `<span>${esc(t)}</span>${btn ? `<button type="button" data-abt="${act}">${esc(btn)}</button>` : ""}<button type="button" class="sh-x" aria-label="Close">×</button>`; bar.querySelector(".sh-x").onclick = () => say(); };
  addEventListener("offline", () => { say("You're offline. Everything in Rift still works."); setTimeout(() => ref.up ? say(ref.up.text, ref.up.btn, ref.up.act) : say(), 6000); }); /* the update offer comes back after the notice */
  setTimeout(() => { if (!CHAMPS.length) say("Rift's champion data didn't load.", "Try again", "reload"); }, 12000);
  /* Windows updates itself (desktop/main.js): say so, and offer Restart to update once the new version is downloaded */
  const tookAuto = a => { if (a.state === "on") { ref.auto = true; return; } ref.auto = true; ref.up = a.state === "ready" ? { text: `Rift ${a.v} is ready. It installs itself when you close Rift.`, btn: "Restart to update", act: "restart" } : { text: `Rift ${a.v} is downloading in the background.` }; if (infoOpen) renderInfo(); say(ref.up.text, ref.up.btn, ref.up.act); };
  const took = r => { if (!r) return; if (r.auto && typeof r.auto === "object") return tookAuto(r.auto); if (r.data) ref.data = r.data; if (r.app && ref.auto) return; /* Windows: the new version is already on its way */ if (r.app) ref.up = r.installable ? { text: `Rift ${r.app} is ready to install. You have ${CFG.version}.`, btn: "Update now", act: "install" } : { text: `Rift ${r.app} is out. You have ${CFG.version}.`, btn: "Get it", act: "getapp" }; else if (r.fresh) ref.up = { text: `New data for patch ${r.fresh} is ready.`, btn: "Use it now", act: "reload" }; else if (r.needsApp) ref.up = { text: `New patch data needs Rift ${r.needsApp} or newer.`, btn: "Get it", act: "getapp" }; else return; if (infoOpen) renderInfo(); say(ref.up.text, ref.up.btn, ref.up.act); };

  /* ----- the website keeps itself on the device and says when a newer one is ready ----- */
  if (!HOST && "serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.ready.then(r => setTimeout(() => r.active && r.active.postMessage("art"), 4000)); /* champion art, once the page has settled */
    /* a newer version waits until you say so, so this page never mixes its own code with the new version's files */
    const offer = () => { ref.up = { text: "A newer Rift is ready.", btn: "Use it now", act: "reload" }; say(ref.up.text, ref.up.btn, ref.up.act); };
    /* another tab (or an old version) switched to the new one: this tab still runs the old code, so it offers a reload too */
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (had && !SWITCHING) offer(); });
    navigator.serviceWorker.register("sw.js").then(r => { SWR = r; const look = w => w && w.addEventListener("statechange", () => { if (w.state === "installed" && had) offer(); }); if (r.waiting && had) offer(); look(r.installing); r.addEventListener("updatefound", () => look(r.installing)); }).catch(() => {});
  }

  /* ----- desktop: your match, read from League's own feed on this computer ----- */
  const LANE = { TOP: "Top", JUNGLE: "Jungle", MIDDLE: "Mid", BOTTOM: "Bot", UTILITY: "Support" };
  const champOf = p => { const k = String(p.id || "").toLowerCase(); return CHAMPS.find(c => c.id.toLowerCase() === k) || byName[p.name] || CHAMPS.find(c => c.n === p.name) || null; };
  let seen = null, done = store.get("rcs.lived", []); if (!Array.isArray(done)) done = [];
  function fill(g) {
    const all = g.players.map(p => ({ ...p, c: champOf(p), r: LANE[p.lane] || null })), me = all.find(p => p.me); if (!me || !me.c) return false;
    const keep = game.dk && game.bld && game.bld.c === me.c.id ? game.bld : null; /* the pick you chose in champion select stays */
    resetGame(); game.me = me.c.id; game.mePos = me.r; game.foes = []; game.team = []; if (keep) game.bld = keep;
    for (const p of all) { if (p === me || !p.c) continue; const mine = p.team === me.team, L = mine ? game.team : game.foes; if (L.includes(p.c.id) || L.length >= (mine ? 4 : 5) || (!mine && p.c.id === game.me)) continue; L.push(p.c.id); if (p.r) { (mine ? game.apos : game.pos)[p.c.id] = p.r; (mine ? game.apin : game.pin)[p.c.id] = 1; } }
    if (!all.every(p => p.r || p.team === me.team)) arrange(game.foes, game.pos, game.pin, SLOTS); fixAllies(me.c); game.lk = g.key; saveGame(); return true;
  }
  /* which of your paths did you actually build? the one that shares the most finished items with your inventory, when at least two match */
  function pathBuilt(c, names, pick, foeIds = game.foes) {
    const foes = foeIds.map(id => byId[id]).filter(Boolean), best = bestFor(c, foes); let top = null, n = 0;
    const L = [...(best ? [best.b] : []), ...buildsOf(c), ...(mineB(c) ? [mineB(c)] : [])], first = L.find(b => b.id === pick); /* a tie goes to the pick you had chosen, then to Best for this game */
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
    const pick = game.bld && game.bld.c === c.id ? game.bld.b : bestFor(c, game.foes.map(i => byId[i]).filter(Boolean)) ? "best" : winB(c).id, b = pathBuilt(c, items, pick);
    /* a game you already logged by hand in the last 15 minutes becomes this one, so it isn't counted twice */
    if (glog[0] && !glog[0].auto && glog[0].me === c.id && Date.now() - glog[0].t < 9e5) glog.shift();
    if (b) game.bld = { c: c.id, b: b.id }; addLog(g.result === "Win"); const e = glog[0];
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
    if (!g || !CHAMPS.length || !BLD || !KIT) return; const was = ref.live.state;
    if (Number.isFinite(g.gold)) ref.live.gold = g.gold; if (Number.isFinite(g.time)) ref.live.time = g.time; if (!g.rift) { ref.live.state = "other"; ref.live.mode = g.mode; if (infoOpen && was !== "other") renderInfo(); return; } /* ARAM, Arena, URF, practice: nothing to fill or save, and the button says so */ ref.live.state = "game";
    /* a new match fills in the teams. The same match coming back (a reconnect, a reload) leaves your choices alone */
    if (g.key !== seen) { seen = g.key; if (!done.some(k => sameMatch(k, g.key)) && !(game.lk && sameMatch(game.lk, g.key)) && fill(g)) { const c = byId[game.me]; toast(`${c.n} game found. Both teams are filled in.`); if (mode === "game") renderAll(); else go("game"); } }
    { const p = g.players.find(x => x.me), c = p && champOf(p); if (c && c.id === game.me) { noteBuys(g.key, p.items, g.time); if (g.time >= 600 && g.time < 660 && sameMatch(buys.k, g.key) && !buys.t10 && p.st) { buys.t10 = { cs: p.st.cs, k: p.st.k, d: p.st.d, a: p.st.a }; store.set("rcs.buys", buys); } /* your numbers at 10 minutes */ if (setLiveInv(c.id, p.items) && mode === "game") keepScroll(); } } /* what you own changed: the build can ask about a swap */
    if (g.result) finish(g);
  }
  /* champion select (from the League client, before the match loads): both teams fill in as they're picked */
  const LANE_D = { top: "Top", jungle: "Jungle", middle: "Mid", bottom: "Bot", utility: "Support" };
  function onDraft(d) {
    if (!d || typeof d !== "object" || !A || !A.key || ref.live.state === "game" || !CHAMPS.length) return;
    const byKey = onDraft.m || (onDraft.m = Object.fromEntries(Object.entries(A.key).map(([id, k]) => [k, id]))), id = n => byKey[n] && byId[byKey[n]] ? byKey[n] : null, list = l => (Array.isArray(l) ? l : []).map(id).filter(Boolean);
    const me = id(d.me), mine = list(d.mine).filter(x => x !== me).slice(0, 4), theirs = list(d.theirs).slice(0, 5), sig = JSON.stringify([me, mine, theirs, d.lane]); if (sig === game.dk) return;
    const fresh = !game.dk || !!game.lk; if (fresh) resetGame(); /* a new champion select after a match: start clean */
    if (me) game.me = me; if (LANE_D[d.lane]) game.mePos = LANE_D[d.lane]; game.team = mine; game.foes = theirs.filter(x => x !== game.me);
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
    if (goneLog.includes("g" + st.gid)) return 0; /* you deleted it */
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
      const r = await HOST.history(glog.map(g => g.st && g.st.gid).filter(Boolean).concat(goneLog.filter(x => x[0] === "g").map(x => +x.slice(1)))).catch(() => null);
      if (!r || !r.ok || !Array.isArray(r.games)) { if (byHand) toast("Open the League client and sign in, then try again. Rift reads your match history from it."); return null; }
      store.set("rcs.histAt", Date.now()); let add = 0, fixed = 0;
      for (const h of r.games.slice(0, 20)) { const x = takeHist(h); if (x === 1) add++; else if (x === 2) fixed++; }
      if (add || fixed) { glog.sort((a, b) => b.t - a.t); glog = trimLog(glog); store.set("rcs.log", glog); if (mode === "game" || mainsView() || (current && sheetTab === "stats")) keepScroll(); renderFavs(); }
      if (byHand || add) toast(add ? `${add} past game${add === 1 ? "" : "s"} added from your match history.` : fixed ? "Your saved games now have their damage numbers." : "You're up to date: Rift already has your recent games.");
      return { add, fixed };
    } finally { histBusy = false; }
  }
  /* once a day, while auto-record is on: the client may not be open yet, so it tries again every 10 minutes until it works */
  const histLater = () => { clearTimeout(histTry); histTry = setTimeout(async () => { if (!ref.live.on) return; const at = Number(store.get("rcs.histAt", 0)) || 0; if (Date.now() - at < HIST_DAY) return; const r = await importHist(false); if (!r) histLater(); }, histTry === null ? 20000 : 6e5); };
  function setLive(on) { ref.live.on = on; store.set("rcs.live", on); ref.live.state = on ? "waiting" : "off"; HOST.setLive(on); if (infoOpen) renderInfo(); cta(); if (on) histLater(); }
  /* the auto-record switch: a fixed name, its state in words, and a coloured dot (gold waiting, teal in a match, red error, grey not tracked) */
  const nextBuy = () => { const x = liveShop(game.me); return x ? " · " + liveShopSay(x, true) : ""; };
  const cta = () => { if (!HOST) return; let b = document.getElementById("livecta"); const at = document.querySelector("#gamesec .scan-cta"); if (!at) return; if (!b) { b = document.createElement("button"); b.type = "button"; b.id = "livecta"; b.className = "scan-cta live-cta"; b.setAttribute("role", "switch"); b.addEventListener("click", () => setLive(!ref.live.on)); at.before(b); }
    const st = ref.live.on ? ref.live.state : "off"; b.dataset.state = st; b.setAttribute("aria-checked", String(ref.live.on)); b.removeAttribute("aria-pressed");
    const say = { off: "Off. Switch it on and Rift fills in your teams and saves your stats", waiting: "On. Waiting for your next match", game: "On. Following your match" + nextBuy(), other: "On. This mode isn't tracked (ARAM, Arena, practice)", spectating: "On. You're watching someone else's game", error: "On, but League's game feed isn't answering. Rift keeps trying" }[st] || "On";
    const h = `<i aria-hidden="true"></i><span><strong>Auto-record games</strong><span>${esc(say)}</span></span><b class="sw" aria-hidden="true"></b>`; if (b._h !== h) { b._h = h; b.innerHTML = h; } miniBtn(); };
  /* ----- the small in-game window (desktop): it shows what this sends it, once a second during a match ----- */
  let miniOpen = false, miniSent = "", miniAutoKey = null, miniShutT = null;
  const spr = (kind, i, d) => { const f = A && A.sprites && A.sprites[kind] && A.sprites[kind].file; return i == null || !f || !/^[\w.-]+$/.test(f) ? "" : String(spriteStyle(kind, i, d) || "").replace(/background-image:[^;]+/, `background-image:url(assets/${f})`); }; /* the small window has its own page: the picture is named, not borrowed from this page's styles */
  function miniState() {
    const st = ref.live.on ? ref.live.state : "off", me = byId[game.me]; if (st !== "game" || !me || !A) return { v: 1, state: st === "game" ? "waiting" : st };
    const x = liveShop(me.id), v = buyLineNow.id === me.id ? null : gameView(), line = buyLineNow.id === me.id ? buyLineNow.names : v ? [v.core[0], v.b, ...v.core.slice(1), ...v.lt].filter(Boolean) : [];
    const own = new Set(liveInv && liveInv.c === me.id ? liveInv.names : []), bootsDone = [...own].some(n => BOOTSN.test(n) && finished(n)), m = n => A.itemMeta[n] || {};
    return { v: 1, state: "game", clock: Math.round(Number(ref.live.time) || 0), gold: Number.isFinite(Number(ref.live.gold)) ? Number(ref.live.gold) : null,
      next: !x ? null : x.done ? { n: me.n, done: true, say: "Every item in your build is done.", ico: spr("champ", A.idx[me.id], 32) } : { n: x.item, say: liveShopSay(x, true) + ".", ico: spr("item", m(x.item).i, 32) },
      items: line.slice(0, 7).map(n => ({ n, ico: spr("item", m(n).i, 32), own: BOOTSN.test(n) ? bootsDone : own.has(n), next: !!x && x.item === n })),
      watch: (buyLineNow.id === me.id ? buyLineNow.watch || [] : []).slice(0, 1).map(f => ({ n: f.n, why: f.why, pic: spr("champ", A.idx[f.id], 34) })) };
  }
  const miniPush = () => { if (!HOST || !HOST.mini || !miniOpen) return; const s = JSON.stringify(miniState()); if (s !== miniSent) { miniSent = s; HOST.mini("state", s); } };
  const miniAuto = () => store.get("rcs.miniAuto", true) !== false;
  const miniBtn = () => { const at = document.getElementById("livecta"); if (!HOST || !HOST.mini || !at) return; let b = document.getElementById("minibtn"); if (!b) { b = document.createElement("button"); b.type = "button"; b.id = "minibtn"; b.className = "icon-btn minibtn"; b.addEventListener("click", () => HOST.mini(miniOpen ? "close" : "open")); at.after(b); } const t = miniOpen ? "Close the small window" : "Small window over your game"; if (b.textContent !== t) b.textContent = t; b.setAttribute("aria-pressed", String(miniOpen)); };
  /* when a match starts (auto-record on), the small window opens by itself unless you turned that off; it closes again a minute and a half after the match */
  function miniFollow() {
    if (!HOST || !HOST.mini) return; clearTimeout(miniShutT);
    if (ref.live.on && ref.live.state === "game" && seen && seen !== miniAutoKey) { miniAutoKey = seen; if (miniAuto() && !miniOpen) { HOST.mini("open"); miniFollow.auto = true; } }
    if (ref.live.state !== "game" && miniOpen && miniFollow.auto) miniShutT = setTimeout(() => { if (ref.live.state !== "game" && miniFollow.auto) { miniFollow.auto = false; HOST.mini("close"); } }, 9e4);
  }
  window.RIFT_SHELL = { onGame, onDraft, finish, pathBuilt, took, diag, ref, importHist, takeHist, miniState }; /* for the tests */
  if (HOST) {
    document.documentElement.dataset.host = HOST.info.os; HOST.onLive(m => { if (m.state) { ref.live.state = m.state; cta(); if (infoOpen) renderInfo(); } if (m.game) { onGame(m.game); cta(); liveShopTick(); miniPush(); } if (m.state || m.game) miniFollow(); if (m.state) miniPush(); if (m.eog && typeof m.eog === "object" && typeof m.eog.key === "string") addEog(m.eog); if (m.draft) onDraft(m.draft); }); HOST.onUpdate(took); if (HOST.onMini) HOST.onMini(m => { if (m && typeof m.open === "boolean") { miniOpen = m.open; if (!m.open) { miniFollow.auto = false; miniSent = ""; } else miniPush(); miniBtn(); } });
    const t = setInterval(() => { if (!CHAMPS.length || !KIT || !BLD) return; clearInterval(t); const on = store.get("rcs.live", false) === true; ref.live.on = on; ref.live.state = on ? "waiting" : "off"; HOST.setLive(on); cta(); HOST.ready(); if (on) histLater(); }, 120);
    HOST.onMenu(m => { if (m === "about" || m === "settings") { infoOpen = true; renderInfo(); if (m === "about") document.querySelector("#info .abt").scrollIntoView(); } else if (m === "diag") copyText(diag(), "Copied. Paste it into your report."); else if (m === "issue") open(issue()); });
  }
}
