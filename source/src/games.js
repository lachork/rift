/* ===== Recent games: every game Rift has saved, newest first, across all your champions. The Stats tab's second page (its first is records.js) =====
   The same saved games as each champion's Stats tab (rcs.log, see stats.js), filled by auto-record, by hand (Won/Lost) and by importing
   your past games from the League client. Tap a game to open that champion on its Stats tab. */
let gamesShown = 25, gamesWho = "all"; /* how many rows, and which result: all, w, l */
const dec1 = v => Number.isFinite(v) ? v.toFixed(1) : "–"; /* one decimal every time, so 7.0 lines up with 5.9 in the list */
const LANE_N = { Top: 0, Jungle: 1, Mid: 2, Bot: 3, Support: 4 };
const laneSort = (a, b) => (LANE_N[a.r] ?? 9) - (LANE_N[b.r] ?? 9) || a.n.localeCompare(b.n);
/* no games yet: how to bring them in, in words and buttons (both pages of the Stats tab use it) */
function gamesStart(){
  const host = !!(window.riftHost && window.riftHost.history), live = host && window.RIFT_SHELL && RIFT_SHELL.ref.live.on;
  return { say: host ? `Bring in your last 20 games from the League client, ${live ? "and Auto-record saves every match from now on." : "or turn on Auto-record and Rift saves every match from now on."}` : "The desktop app saves your games by itself. On your computer, open Stats and tap Export my games, send yourself the file and add it here, or log a win or loss on the In game tab.",
    act: host ? `<button class="icon-btn gold" type="button" data-abt="hist">Import recent games</button>${live ? "" : `<button class="icon-btn" type="button" data-abt="liveon">Turn on Auto-record</button>`}<label class="icon-btn sync-file">Add games from a file<input type="file" accept="application/json,.json" data-syncfile></label>` : `<label class="icon-btn gold sync-file">Add games from a file<input type="file" accept="application/json,.json" data-syncfile></label>` };
}
/* your games on another device: one file out, one file in (sync.js does the work; Settings has the same, and a folder that syncs by itself) */
const gamesMove = () => `<section class="gm-move" aria-label="Your games on another device"><div><strong>See these stats on another device</strong><p>Export one file, email it to yourself, then add it in Rift there. The same match never counts twice.</p></div><div class="setrow"><button type="button" class="icon-btn" data-sync="save">Export my games${ICON.send}</button><label class="icon-btn sync-file">Add games from a file<input type="file" accept="application/json,.json" data-syncfile></label></div></section>`;
function gamesHTML(){
  const all = glog.filter(g => g && byId[g.me]).map(g => ({ ...g, st: stOf(g) })).sort((a, b) => (Number(b.t) || 0) - (Number(a.t) || 0));
  const host = !!(window.riftHost && window.riftHost.history), start = !all.length && gamesStart();
  if (start) return `<div class="gm-empty">${ICON.trophy}<strong>No games yet</strong><span>${start.say}</span>
    <div class="setrow">${start.act}</div></div>`;
  const l = all.filter(g => gamesWho === "all" || (gamesWho === "w") === !!g.win), last = all.slice(0, 20), w20 = last.filter(g => g.win).length, S = last.filter(g => g.st && !g.st.partial);
  const kda = S.length ? (S.reduce((t, g) => t + g.st.k + g.st.a, 0) / Math.max(1, S.reduce((t, g) => t + g.st.d, 0))) : null;
  const champs = {}; for (const g of all.slice(0, 50)) { const x = champs[g.me] || (champs[g.me] = { n: 0, w: 0 }); x.n++; if (g.win) x.w++; }
  const most = Object.entries(champs).sort((p, q) => q[1].n - p[1].n || q[1].w - p[1].w).slice(0, 5);
  const head = `<div class="gm-sum"><div class="stt"><b>${w20}–${last.length - w20}</b><span>Last ${last.length} game${last.length > 1 ? "s" : ""}</span><small>${Math.round(w20 / last.length * 100)}% wins</small></div>${kda != null ? `<div class="stt"><b>${stF1(kda)}</b><span>KDA</span><small>kills and assists for each death</small></div>` : ""}<div class="stt"><b>${all.length}</b><span>Games saved</span><small>on this ${window.riftHost ? "computer" : "device"}</small></div></div>
    <div class="stform gm-form" aria-label="Your last ${Math.min(10, all.length)} games, newest first">${all.slice(0, 10).map(g => `<span class="${g.win ? "w" : "l"}" title="${esc(byId[g.me].n)}: ${g.win ? "Win" : "Loss"}">${g.win ? "W" : "L"}</span>`).join("")}</div>
    ${most.length > 1 ? `<div class="gm-most"><span class="gm-ml">Most played</span>${most.map(([id, x]) => `<button type="button" class="gm-chip" data-gmchamp="${esc(id)}" title="Open ${esc(byId[id].n)}'s stats">${champPic(byId[id], 24)}<span>${esc(byId[id].n)}</span><small>${x.w}–${x.n - x.w}</small></button>`).join("")}</div>` : ""}`;
  const seg = `<div class="seg gm-seg" role="group" aria-label="Which games">${[["all", "All"], ["w", "Wins"], ["l", "Losses"]].map(([k, t]) => `<button type="button" data-gmwho="${k}" aria-pressed="${gamesWho === k}">${t}</button>`).join("")}</div>`;
  const row = g => { const c = byId[g.me], s = g.st || {}, has = !!g.st && !s.partial, items = (Array.isArray(g.ord) && g.ord.length ? g.ord : Array.isArray(g.it) ? g.it : []).filter(n => typeof n === "string" && A && A.itemMeta[n] && !BOOTSN.test(n)).slice(0, 6), d = new Date(Number(g.t));
    return `<li><button type="button" class="gm-row ${g.win ? "w" : "l"}" data-gmgame="${esc(c.id)}" aria-label="${esc(c.n)}, ${g.win ? "win" : "loss"}${has ? `, ${s.k} ${s.d} ${s.a}` : ""}, ${d.toLocaleDateString()}. Open ${esc(c.n)}'s stats">
      <span class="gm-res">${g.win ? "Win" : "Loss"}</span>${champPic(c, 40)}<span class="gm-who"><b>${esc(c.n)}</b><small>${esc(g.pos || c.r)}${g.opp && byId[g.opp] ? ` · vs ${esc(byId[g.opp].n)}` : ""}${g.imp ? " · imported" : ""}</small></span>
      <span class="gm-kda">${has ? `<b>${s.k}/${s.d}/${s.a}</b><small>${dec1(stKda(s))} KDA</small>` : `<small>Logged by hand</small>`}</span>
      <span class="gm-cs">${has && s.len && Number.isFinite(s.cs) ? `<b>${s.cs}</b><small>${dec1(stPer(s.cs, s.len))} CS/m</small>` : ""}</span>
      <span class="gm-it">${items.map(n => `<span title="${esc(n)}">${itemIco(n, 24)}</span>`).join("")}</span>
      <span class="gm-when"><b>${d.toLocaleDateString(undefined, { month: "short", day: "numeric" })}</b><small>${s.len ? `${Math.max(1, Math.round(s.len / 60))} min` : ""}</small></span></button></li>`; };
  return `${head}${gamesMove()}<div class="gm-bar"><h2 class="gm-h">Recent games</h2>${host ? `<button type="button" class="icon-btn gm-imp" data-abt="hist">Import recent games</button>` : ""}${seg}</div>${l.length ? `<ol class="gm-list">${l.slice(0, gamesShown).map(row).join("")}</ol>` : `<p class="note">No ${gamesWho === "w" ? "wins" : "losses"} saved yet.</p>`}${l.length > gamesShown ? `<button type="button" class="linkbtn gm-more" data-gmmore>Show ${Math.min(25, l.length - gamesShown)} more</button>` : ""}`;
}
function renderGames(){ const s = document.getElementById("gamessec"); if (!s) return; s.hidden = mode !== "games"; REC.page(s, s.hidden); } /* which page it shows, and drawing it, is in records.js */
document.addEventListener("click", e => {
  const t = s => e.target.closest && e.target.closest(s); let x;
  if ((x = t("[data-gmgame],[data-gmchamp]"))) { e.preventDefault(); sheetTab = "stats"; const id = x.dataset.gmgame || x.dataset.gmchamp; if (typeof FX !== "undefined" && FX.open) FX.open(id); else go(id); return; }
  if ((x = t("[data-gmwho]"))) { const O = ["all", "w", "l"], d = O.indexOf(x.dataset.gmwho) - O.indexOf(gamesWho); gamesWho = x.dataset.gmwho; gamesShown = 25; renderGames(); if (d) SLIDE.arrive(document.querySelectorAll("#gamessec .gm-list > *"), d); return; }
  if (t("[data-gmmore]")) { gamesShown += 25; renderGames(); return; }
  if ((x = t("[data-mainsview]"))) { e.preventDefault(); view = view === "mains" ? "all" : "mains"; store.set("rcs.view", view); if (mode !== "champ" || current) { current = null; history.replaceState(null, "", location.pathname + location.search); } scrollTo(0, 0); route(); return; }
});
