/* ===== Your stats: a small database for each champion you play =====
   Every game Rift saves (rcs.log) can carry st: what League's feed showed when the match ended (kills, deaths, assists, CS, vision, level,
   first blood, best multikill, dragons, towers, length) and, when the League client's end-of-game screen could be read, damage, gold and healing.
   The desktop app fills these in by itself; a game you log by hand keeps just the win or loss. Nothing leaves this computer. */
/* the game history: up to 1,000 games, but a champion's newest 150 are never pushed out by other champions' games */
/* games (and saved builds) you deleted: remembered by match number or by when they were saved, with when you deleted them, so importing
   your match history or adding stats from another device doesn't bring them back. Undo writes when you brought it back; on every device
   the newer of the two wins. { id: time } with a positive time for deleted, negative for brought back. */
const GONE_ID = /^[gts]\d{1,14}$/;
const cleanGone = o => { const r = {}; if (!o || typeof o !== "object" || Array.isArray(o)) return r; for (const [k, v] of Object.entries(o)) { const n = Number(v); if (GONE_ID.test(k) && Number.isFinite(n) && n !== 0 && Math.abs(n) < 4e12) r[k] = n; } const keys = Object.keys(r); if (keys.length > 3000) keys.sort((a, b) => Math.abs(r[a]) - Math.abs(r[b])).slice(0, keys.length - 3000).forEach(k => delete r[k]); return r; };
let goneLog = cleanGone(store.get("rcs.gone", {}));
{ const old = store.get("rcs.logdel", []); if (Array.isArray(old) && old.length) { for (const d of old.slice(-3000)) { const m = /@(\d{1,14})$/.exec(String(d)); if (m && !(("t" + m[1]) in goneLog)) goneLog["t" + m[1]] = 1; } goneLog = cleanGone(goneLog); store.set("rcs.gone", goneLog); try { localStorage.removeItem("rcs.logdel"); } catch {} } } /* deletions saved by Rift 1.3.0 */
const gameIds = g => [g && g.st && g.st.gid ? "g" + g.st.gid : null, g && Number.isFinite(Number(g.t)) ? "t" + Number(g.t) : null].filter(Boolean);
const isGone = g => gameIds(g).some(x => goneLog[x] > 0);
function forgetGame(g){ const now = Date.now(); for (const k of gameIds(g)) goneLog[k] = now; goneLog = cleanGone(goneLog); store.set("rcs.gone", goneLog); }
function unforgetGame(g){ const now = Date.now(); for (const k of gameIds(g)) goneLog[k] = -now; store.set("rcs.gone", goneLog); }
function trimLog(l){ if (l.length <= 1000) return l; const per = {}; return l.filter((g, i) => { per[g.me] = (per[g.me] || 0) + 1; return i < 1000 || per[g.me] <= 150; }).slice(0, 1600); }
/* numbers read back from storage get the same limits they were saved with, so a damaged or imported game can't show NaN */
const ST_MAX = { gid: 1e13, k: 99, d: 99, a: 99, cs: 2000, w: 500, lv: 20, tk: 300, fb: 1, mk: 5, dr: 10, tw: 11, len: 7200, dmg: 1e6, dmgP: 1e6, dmgM: 1e6, dmgT: 1e6, mit: 1e6, heal: 1e6, gold: 1e5, vis: 500, cc: 1e4, obj: 1e6, share: 100 };
function stOf(g){ const o = g && g.st; if (!o || typeof o !== "object") return null; const r = {}; for (const [k, mx] of Object.entries(ST_MAX)) { const v = Number(o[k]); if (o[k] != null && Number.isFinite(v) && v >= 0 && v <= mx) r[k] = v; } return Number.isFinite(r.k) && Number.isFinite(r.d) && Number.isFinite(r.a) ? r : Object.keys(r).length ? { ...r, partial: 1 } : null; }
const stPer = (v, s) => s > 0 ? v / (s / 60) : 0;
const stAvg = (l, f) => { const v = l.map(f).filter(x => Number.isFinite(x)); return v.length ? v.reduce((t, x) => t + x, 0) / v.length : null; };
const stF1 = v => v == null ? "–" : v >= 100 ? Math.round(v).toLocaleString() : (Math.round(v * 10) / 10).toString();
const stKda = s => (s.k + s.a) / Math.max(1, s.d);
const stLen = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;
const STMK = ["", "", "Double kill", "Triple kill", "Quadra kill", "Penta kill"];
/* a game's numbers that matter, per minute where that's fairer: null when the game didn't record it */
function stNums(g){
  const s = g.st, m = s && s.len ? s.len / 60 : 0, t10 = g.t10 && typeof g.t10 === "object" ? g.t10 : null, at = Array.isArray(g.at) ? g.at : [], ord = Array.isArray(g.ord) ? g.ord : [];
  const fi = ord.findIndex(n => typeof n === "string" && !BOOTSN.test(n)), first = fi >= 0 && Number.isFinite(Number(at[fi])) ? Number(at[fi]) : null;
  return { kda: s && !s.partial ? stKda(s) : null, d10: s && !s.partial && m ? s.d / m * 10 : null, cs: s && m && Number.isFinite(s.cs) ? s.cs / m : null, cs10: t10 && Number.isFinite(Number(t10.cs)) ? Number(t10.cs) : null,
    kp: s && s.tk ? Math.min(1, (s.k + s.a) / s.tk) : null, dmg: s && s.dmg && m ? s.dmg / m : null, share: s && s.share ? s.share : null, gold: s && s.gold && m ? s.gold / m : null, vis: s ? (s.vis || s.w || null) : null, first, len: s && s.len ? s.len : null };
}
/* a little line of the last 20 games, oldest on the left */
function spark(vals, lab){ /* the newest value is written at the right end */
  const v = vals.filter(Number.isFinite); if (v.length < 3) return ""; const lo = Math.min(...v), hi = Math.max(...v), W = 120, H = 28, x = i => (i / (v.length - 1) * (W - 4) + 2).toFixed(1), y = n => (H - 3 - (hi === lo ? .5 : (n - lo) / (hi - lo)) * (H - 6)).toFixed(1);
  return `<svg class="spk" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(lab)} over your last ${v.length} games, from ${stF1(v[0])} to ${stF1(v[v.length - 1])}"><polyline points="${v.map((n, i) => `${x(i)},${y(n)}`).join(" ")}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${x(v.length - 1)}" cy="${y(v[v.length - 1])}" r="2.4" fill="currentColor"/></svg><b class="spv">${stF1(v[v.length - 1])}</b>`;
}
let statAll = false; /* Every game shows 10 until you ask for all */
let statUndo = null; /* the game you just deleted, until you undo it or do something else */
function statsHTML(c){
  STATS_SIDE = "";
  const l = glog.filter(g => g.me === c.id).map(g => ({ ...g, st: stOf(g) })), mine = favs.has(c.id);
  const head = `<section class="sec"><h3><span class="h3t">Your stats on ${esc(c.n)}</span>${l.length ? `<span class="aside">${l.length} game${l.length > 1 ? "s" : ""}</span>` : ""}</h3>${roomHTML()}`;
  const undo = statUndo && statUndo.g.me === c.id ? `<p class="stundo" role="status">Deleted a ${statUndo.g.win ? "win" : "loss"} from ${new Date(statUndo.g.t).toLocaleDateString(undefined, { month: "short", day: "numeric" })}. <button type="button" class="linkbtn" data-statundo>Undo</button></p>` : "";
  const hist = window.riftHost && window.riftHost.history ? `<p class="sthist"><button type="button" class="icon-btn" data-abt="hist">Add my recent games from League</button><span>Reads your last 20 matches from the League client: games from before auto-record, or from another computer.</span></p>` : "";
  if (!l.length) return `${head}${undo}${hist}<p class="lead">${mine ? "No games yet." : `You haven't played ${esc(c.n)} with Rift yet.`} ${window.riftHost ? "With <b>Fill in my games automatically</b> on (In game tab), every match on Summoner's Rift is saved here by itself: the win or loss, your K/D/A, CS, vision, the items you bought and the damage from the end-of-game screen." : "The desktop app records your games here by itself: the win or loss, K/D/A, CS, vision, items and damage. On this device you can log a result on the In game tab."}</p></section>`;
  const N = l.map(stNums), w = l.filter(g => g.win).length, S = l.filter(g => g.st && !g.st.partial);
  const avgOf = (k, from = 0, to = l.length) => stAvg(N.slice(from, to), x => x[k]);
  /* last 10 against all of them: an arrow only when it's a real change (more than half the usual spread) */
  const trend = (k, up) => { if (l.length < 12) return ""; const all = N.map(x => x[k]).filter(Number.isFinite); if (all.length < 12) return ""; const m = all.reduce((t, x) => t + x, 0) / all.length, sd = Math.sqrt(all.reduce((t, x) => t + (x - m) ** 2, 0) / all.length); const r = avgOf(k, 0, 10); if (r == null || !(sd > 1e-6) || Math.abs(r - m) < sd * .5 || Math.abs(r - m) < Math.abs(m) * .03) return ""; const better = (r > m) === up; return ` <i class="trd ${better ? "g" : "b"}" title="Your last 10 games: ${stF1(r)}, against ${stF1(m)} overall">${r > m ? "▲" : "▼"}</i>`; };
  const tile = (v, t, sub = "", tr = "") => `<div class="stt"><b>${v}${tr}</b><span>${t}</span>${sub ? `<small>${sub}</small>` : ""}</div>`;
  const tiles = [tile(`${Math.round(w / l.length * 100)}%`, "Win rate", `${w}–${l.length - w}`)];
  if (S.length) tiles.push(tile(stF1(S.reduce((t, g) => t + g.st.k + g.st.a, 0) / Math.max(1, S.reduce((t, g) => t + g.st.d, 0))), `KDA${q("kda", "KDA")}`, `${stF1(stAvg(S, g => g.st.k))} / ${stF1(stAvg(S, g => g.st.d))} / ${stF1(stAvg(S, g => g.st.a))}${avgOf("d10") != null ? `, ${stF1(avgOf("d10"))} deaths per 10 min` : ""}`, trend("kda", true)));
  if (avgOf("cs") != null) tiles.push(tile(stF1(avgOf("cs")), `CS a minute${q("cs", "CS")}`, avgOf("cs10") != null ? `${Math.round(avgOf("cs10"))} at 10 minutes` : "", trend("cs", true)));
  if (avgOf("kp") != null) tiles.push(tile(`${Math.round(avgOf("kp") * 100)}%`, `Kill participation${q("kp", "Kill participation")}`, "", trend("kp", true)));
  if (avgOf("dmg") != null) tiles.push(tile(stF1(avgOf("dmg")), "Damage a minute", avgOf("share") != null ? `${Math.round(avgOf("share"))}% of your team's` : "", trend("dmg", true)));
  if (avgOf("gold") != null) tiles.push(tile(stF1(avgOf("gold")), "Gold a minute", "", trend("gold", true)));
  if (avgOf("vis") != null) tiles.push(tile(stF1(avgOf("vis")), `Vision score${q("vision", "Vision score")}`, "a game", trend("vis", true)));
  if (avgOf("first") != null) tiles.push(tile(stLen(avgOf("first")), "First item done", "on average", trend("first", false)));
  
  const form = `<div class="stform" aria-label="Your last ${Math.min(10, l.length)} games, newest first">${l.slice(0, 10).map(g => `<span class="${g.win ? "w" : "l"}" title="${g.win ? "Win" : "Loss"}">${g.win ? "W" : "L"}</span>`).join("")}</div>`;
  const last = N.slice(0, 20).reverse(), sk = [spark(last.map(x => x.kda), "KDA"), spark(last.map(x => x.dmg), "Damage a minute")];
  const sparks = sk.some(Boolean) ? `<div class="spks">${sk[0] ? `<div><span>KDA</span>${sk[0]}</div>` : ""}${sk[1] ? `<div><span>Damage a minute</span>${sk[1]}</div>` : ""}<small class="spn">older → newer</small></div>` : "";
  const D = S.filter(g => g.st.dmg > 0), best = { mk: Math.max(0, ...S.map(g => g.st.mk || 0)), k: Math.max(0, ...S.map(g => g.st.k)), dmg: Math.max(0, ...D.map(g => g.st.dmg)), fb: S.filter(g => g.st.fb).length };
  const recs = [avgOf("len") != null ? `Average game: <b>${stLen(avgOf("len"))}</b>` : "", best.k ? `Most kills: <b>${best.k}</b>` : "", best.mk >= 2 ? `Best: <b>${STMK[Math.min(5, best.mk)]}</b>` : "", best.dmg ? `Most damage: <b>${best.dmg.toLocaleString()}</b>` : "", best.fb ? `First blood <b>${best.fb}</b> time${best.fb > 1 ? "s" : ""}` : ""].filter(Boolean);
  /* the side column: builds, items, lane opponents, lanes, swaps */
  const by = [...new Set(l.map(g => g.bld).filter(x => typeof x === "string" && x))].map(id => ({ id, lab: String((l.find(g => g.bld === id) || {}).bl || id), r: myRec(c.id, id) })).filter(x => x.r.n).sort((p, q) => q.r.n - p.r.n);
  const it = Object.create(null); l.forEach((g, i) => { for (const n of new Set((g.ord || g.it || []).filter(x => typeof x === "string" && A.itemMeta[x] && finished(x) && !BOOTSN.test(x)))) { const x = it[n] || (it[n] = { n: 0, w: 0, d: [] }); x.n++; if (g.win) x.w++; if (N[i].dmg != null) x.d.push(N[i].dmg); } });
  const items = Object.entries(it).filter(([, x]) => x.n >= 2).sort((p, q) => q[1].w / q[1].n - p[1].w / p[1].n || q[1].n - p[1].n).slice(0, 8);
  const opp = Object.create(null); for (const g of l) if (g.opp && byId[g.opp]) { const x = opp[g.opp] || (opp[g.opp] = { n: 0, w: 0 }); x.n++; if (g.win) x.w++; }
  const opps = Object.entries(opp).sort((p, q) => p[1].w / p[1].n - q[1].w / q[1].n || q[1].n - p[1].n).slice(0, 6);
  const lanes = Object.create(null); for (const g of l) if (SLOTS.includes(g.pos)) { const x = lanes[g.pos] || (lanes[g.pos] = { n: 0, w: 0 }); x.n++; if (g.win) x.w++; }
  const sw = {}; for (const g of l) for (const [f, t] of Array.isArray(g.sw) ? g.sw : []) { const key = f + " → " + t; sw[key] = (sw[key] || 0) + 1; }
  STATS_SIDE = `${items.length ? `<section class="sec"><h3><span class="h3t">Your items</span><span class="aside">best first, 2+ games</span></h3><table class="sttab sti"><thead><tr><th>Item</th><th>Games</th><th>Record</th><th>Dmg/min</th></tr></thead><tbody>${items.map(([n, x]) => `<tr><td>${itemIco(n, 20)} ${esc(n)}</td><td>${x.n}</td><td>${x.w}–${x.n - x.w}</td><td>${x.d.length ? stF1(x.d.reduce((t, v) => t + v, 0) / x.d.length) : "–"}</td></tr>`).join("")}</tbody></table></section>` : ""}
    ${opps.length ? `<section class="sec"><h3><span class="h3t">Your lane opponents</span><span class="aside">hardest first</span></h3>${opps.map(([id, x]) => `<div class="recr"><span>${champPic(byId[id], 22)} ${esc(byId[id].n)}</span>${recBar(x)}</div>`).join("")}</section>` : ""}
    ${Object.values(lanes).filter(x => x.n >= 3).length > 1 ? `<section class="sec"><h3><span class="h3t">By lane</span></h3>${Object.entries(lanes).filter(([, x]) => x.n >= 3).map(([p, x]) => `<div class="recr"><span>${esc(p)}</span>${recBar(x)}</div>`).join("")}</section>` : ""}
    ${by.length > 1 || by.length && by[0].r.n >= 3 ? `<section class="sec"><h3><span class="h3t">By build</span></h3>${by.map(x => `<div class="recr"><span>${esc(x.lab)}</span>${recBar(x.r)}</div>`).join("")}</section>` : ""}
    ${Object.keys(sw).length ? `<section class="sec"><h3><span class="h3t">Your usual swaps</span></h3><p class="lead">${Object.entries(sw).sort((p, q) => q[1] - p[1]).slice(0, 4).map(([x, n]) => `${esc(x)} <small>(${n})</small>`).join("<br>")}</p></section>` : ""}`;
  const row = g => { const s = g.st || {}, has = !!g.st && !s.partial; return `<tr><td><span class="${g.win ? "w" : "l"}">${g.win ? "Win" : "Loss"}</span><small>${new Date(g.t).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</small></td>
    <td>${has ? `${s.k}/${s.d}/${s.a}` : "–"}</td><td>${has && s.len && Number.isFinite(s.cs) ? `${s.cs} <small>${stF1(stPer(s.cs, s.len))}/m</small>` : "–"}</td><td>${s.dmg ? `${Math.round(s.dmg / 100) / 10}k${s.share ? ` <small>${s.share}%</small>` : ""}` : "–"}</td>
    <td class="stb">${(Array.isArray(g.ord) && g.ord.length ? g.ord : Array.isArray(g.it) ? g.it : []).filter(n => typeof n === "string" && A.itemMeta[n] && !BOOTSN.test(n)).slice(0, 3).map(n => `<span title="${esc(n)}">${itemIco(n, 20)}</span>`).join("") || esc(g.bl || "")}${g.opp && byId[g.opp] ? ` <small>vs ${esc(byId[g.opp].n)}</small>` : ""}${(g.sw || []).length ? ` <small>${g.sw.length} swap${g.sw.length > 1 ? "s" : ""}</small>` : ""}</td><td class="stl">${s.len ? stLen(s.len) : ""}</td><td><button type="button" class="swpx stdel" data-statdel="${esc(String(g.t))}" aria-label="Delete this ${g.win ? "win" : "loss"} from your stats">${ICON.x}</button></td></tr>`; };
  const hand = l.length - S.length;
  return `${head}${undo}${FOCUS.html(FOCUS.newest(c.id))}${REC.note(c)}<div class="stts">${tiles.join("")}</div>${form}${sparks}${hand ? `<p class="note">${hand} of these ${hand > 1 ? "were" : "was"} logged by hand, so ${hand > 1 ? "they count" : "it counts"} for wins and losses only.</p>` : ""}${recs.length ? `<p class="strec">${recs.join(" · ")}</p>` : ""}${hist}</section>
    <section class="sec"><h3><span class="h3t">Every game</span></h3><div class="sttw"><table class="sttab"><thead><tr><th>Result</th><th>K/D/A</th><th>CS</th><th>Damage</th><th class="stb">Items</th><th class="stl">Length</th><th><span class="sr">Delete</span></th></tr></thead><tbody>${l.slice(0, statAll ? 50 : 10).map(row).join("")}</tbody></table></div>${!statAll && l.length > 10 ? `<button type="button" class="linkbtn stall" data-statall>Show all ${Math.min(50, l.length)}</button>` : ""}${statAll && l.length > 50 ? `<p class="note">The 50 most recent of ${l.length}.</p>` : ""}<p class="note">Saved on this ${window.riftHost ? "computer" : "device"} only. Numbers only: Rift never records video.</p></section>`;
}
/* the little line on a main's card: record and KDA */
function statLine(c){
  const l = glog.filter(g => g.me === c.id).map(g => ({ ...g, st: stOf(g) })); if (!l.length) return ""; const w = l.filter(g => g.win).length, S = l.filter(g => g.st && !g.st.partial), k = stAvg(S, g => stKda(g.st));
  return `${w}–${l.length - w}${k != null ? ` · ${stF1(k)} KDA` : ""}`;
}
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("[data-statdel]"); if (!b) return; e.preventDefault();
  const i = glog.findIndex(x => String(x.t) === b.dataset.statdel); if (i < 0) return; const g = glog[i]; glog = glog.filter(x => x !== g); store.set("rcs.log", glog); forgetGame(g);
  statUndo = { g, i }; if (logStep && logStep.key === g.k) logStep = null; keepScroll(); renderFavs(); const u = document.querySelector("[data-statundo]"); if (u) u.focus();
});
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("[data-statundo]"); if (!b || !statUndo) return; e.preventDefault();
  glog.splice(Math.min(statUndo.i, glog.length), 0, statUndo.g); store.set("rcs.log", glog); unforgetGame(statUndo.g); statUndo = null; toast("The game is back."); keepScroll(); renderFavs();
});
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-statall]"); if (!b) return; e.preventDefault(); statAll = true; keepScroll(); });
