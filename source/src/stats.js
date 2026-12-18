/* ===== Your stats: a small database for each champion you play =====
   Every game Rift saves (rcs.log) can carry st: what League's feed showed when the match ended (kills, deaths, assists, CS, vision, level,
   first blood, best multikill, dragons, towers, length) and, when the League client's end-of-game screen could be read, damage, gold and healing.
   The desktop app fills these in by itself; a game you log by hand keeps just the win or loss. Nothing leaves this computer. */
/* the game history: up to 1,000 games, but a champion's newest 150 are never pushed out by other champions' games */
function trimLog(l){ if (l.length <= 1000) return l; const per = {}; return l.filter((g, i) => { per[g.me] = (per[g.me] || 0) + 1; return i < 1000 || per[g.me] <= 150; }).slice(0, 1600); }
/* numbers read back from storage get the same limits they were saved with, so a damaged or imported game can't show NaN */
const ST_MAX = { k: 99, d: 99, a: 99, cs: 2000, w: 500, lv: 20, tk: 300, fb: 1, mk: 5, dr: 10, tw: 11, len: 7200, dmg: 1e6, dmgP: 1e6, dmgM: 1e6, dmgT: 1e6, mit: 1e6, heal: 1e6, gold: 1e5, vis: 500, cc: 1e4, obj: 1e6, share: 100 };
function stOf(g){ const o = g && g.st; if (!o || typeof o !== "object") return null; const r = {}; for (const [k, mx] of Object.entries(ST_MAX)) { const v = Number(o[k]); if (o[k] != null && Number.isFinite(v) && v >= 0 && v <= mx) r[k] = v; } return Number.isFinite(r.k) && Number.isFinite(r.d) && Number.isFinite(r.a) ? r : Object.keys(r).length ? { ...r, partial: 1 } : null; }
const stPer = (v, s) => s > 0 ? v / (s / 60) : 0;
const stAvg = (l, f) => { const v = l.map(f).filter(x => Number.isFinite(x)); return v.length ? v.reduce((t, x) => t + x, 0) / v.length : null; };
const stF1 = v => v == null ? "–" : v >= 100 ? Math.round(v).toLocaleString() : (Math.round(v * 10) / 10).toString();
const stKda = s => (s.k + s.a) / Math.max(1, s.d);
const stLen = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;
const STMK = ["", "", "Double kill", "Triple kill", "Quadra kill", "Penta kill"];
let STATS_SIDE = ""; /* the side column, worked out together with the main one */
function statsHTML(c){
  STATS_SIDE = "";
  const l = glog.filter(g => g.me === c.id).map(g => ({ ...g, st: stOf(g) })), mine = favs.has(c.id);
  const head = `<section class="sec"><h3><span class="h3t">Your stats on ${esc(c.n)}</span>${l.length ? `<span class="aside">${l.length} game${l.length > 1 ? "s" : ""}</span>` : ""}</h3>`;
  if (!l.length) return `${head}<p class="lead">${mine ? "No games yet." : `You haven't played ${esc(c.n)} with Rift yet.`} ${window.riftHost ? "With <b>Fill in my games automatically</b> on (In game tab), every match on Summoner's Rift is saved here by itself: the win or loss, your K/D/A, CS, vision, and the damage from the end-of-game screen." : "Log a game's result on the In game tab and it's saved here. The desktop app records your K/D/A, CS, vision and damage by itself."}</p></section>`;
  const w = l.filter(g => g.win).length, S = l.filter(g => g.st && !g.st.partial), D = S.filter(g => g.st.dmg > 0), L = S.filter(g => g.st.len > 0 && Number.isFinite(g.st.cs));
  const tile = (v, t, sub = "") => `<div class="stt"><b>${v}</b><span>${t}</span>${sub ? `<small>${sub}</small>` : ""}</div>`;
  const k = stAvg(S, g => g.st.k), d = stAvg(S, g => g.st.d), a = stAvg(S, g => g.st.a);
  const tiles = [tile(`${Math.round(w / l.length * 100)}%`, "Win rate", `${w}–${l.length - w}`)];
  if (S.length) tiles.push(tile(stF1(stAvg(S, g => stKda(g.st))), "KDA", `${stF1(k)} / ${stF1(d)} / ${stF1(a)}`));
  if (L.length) tiles.push(tile(stF1(stAvg(L, g => stPer(g.st.cs, g.st.len))), "CS a minute", `${stF1(stAvg(L, g => g.st.cs))} a game`));
  if (D.length) tiles.push(tile(stF1(stAvg(D.filter(g => g.st.len), g => stPer(g.st.dmg, g.st.len))), "Damage a minute", `${stF1(stAvg(D, g => g.st.dmg))} a game${stAvg(D.filter(g => g.st.share), g => g.st.share) != null ? `, ${Math.round(stAvg(D.filter(g => g.st.share), g => g.st.share))}% of your team's` : ""}`));
  if (S.length) tiles.push(tile(stF1(stAvg(S, g => g.st.vis || g.st.w)), "Vision score", "a game"));
  if (L.length) tiles.push(tile(stLen(stAvg(L, g => g.st.len)), "Game length", "on average"));
  /* the last ten, newest first */
  const form = `<div class="stform" aria-label="Your last ${Math.min(10, l.length)} games">${l.slice(0, 10).map(g => `<span class="${g.win ? "w" : "l"}" title="${g.win ? "Win" : "Loss"}">${g.win ? "W" : "L"}</span>`).join("")}</div>`;
  /* by pick, and who beat you */
  const by = [...new Set(l.map(g => g.bld).filter(x => typeof x === "string" && x))].map(id => ({ id, lab: String((l.find(g => g.bld === id) || {}).bl || id), r: myRec(c.id, id) })).filter(x => x.r.n).sort((p, q) => q.r.n - p.r.n);
  const vs = {}; for (const g of l) for (const f of g.foes || []) { const x = vs[f] || (vs[f] = { n: 0, w: 0 }); x.n++; if (g.win) x.w++; }
  const hard = Object.entries(vs).filter(([id, x]) => x.n >= 2 && byId[id]).sort((p, q) => p[1].w / p[1].n - q[1].w / q[1].n || q[1].n - p[1].n).slice(0, 3);
  const sw = {}; for (const g of l) for (const [f, t] of g.sw || []) { const key = f + "→" + t; sw[key] = (sw[key] || 0) + 1; }
  const best = { mk: Math.max(0, ...S.map(g => g.st.mk || 0)), k: Math.max(0, ...S.map(g => g.st.k)), dmg: Math.max(0, ...D.map(g => g.st.dmg)), fb: S.filter(g => g.st.fb).length };
  const recs = [best.k ? `Most kills: <b>${best.k}</b>` : "", best.mk >= 2 ? `Best: <b>${STMK[best.mk]}</b>` : "", best.dmg ? `Most damage: <b>${best.dmg.toLocaleString()}</b>` : "", best.fb ? `First blood <b>${best.fb}</b> time${best.fb > 1 ? "s" : ""}` : ""].filter(Boolean);
  const row = g => { const s = g.st || {}, has = !!g.st && !s.partial; return `<tr><td><span class="${g.win ? "w" : "l"}">${g.win ? "Win" : "Loss"}</span><small>${new Date(g.t).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</small></td>
    <td>${has ? `${s.k}/${s.d}/${s.a}` : "–"}</td><td>${has && s.len && Number.isFinite(s.cs) ? `${s.cs} <small>${stF1(stPer(s.cs, s.len))}/m</small>` : "–"}</td><td>${s.dmg ? `${Math.round(s.dmg / 100) / 10}k${s.share ? ` <small>${s.share}%</small>` : ""}` : "–"}</td>
    <td class="stb">${esc(g.bl || "")}${(g.sw || []).length ? ` <small>${g.sw.length} swap${g.sw.length > 1 ? "s" : ""}</small>` : ""}</td><td>${s.len ? stLen(s.len) : ""}</td><td><button type="button" class="swpx" data-statdel="${esc(String(g.t))}" aria-label="Delete this game from your stats">${ICON.x}</button></td></tr>`; };
  const main = `${head}<div class="stts">${tiles.join("")}</div>${form}${S.length < l.length ? `<p class="note">${l.length - S.length} of these ${l.length - S.length > 1 ? "were" : "was"} logged by hand, so ${l.length - S.length > 1 ? "they count" : "it counts"} for wins and losses only.</p>` : ""}${recs.length ? `<p class="strec">${recs.join(" · ")}</p>` : ""}</section>
    <section class="sec"><h3><span class="h3t">Every game</span></h3><div class="sttw"><table class="sttab"><thead><tr><th>Result</th><th>K/D/A</th><th>CS</th><th>Damage</th><th>Build</th><th>Length</th><th><span class="sr">Delete</span></th></tr></thead><tbody>${l.slice(0, 50).map(row).join("")}</tbody></table></div>${l.length > 50 ? `<p class="note">The 50 most recent of ${l.length}.</p>` : ""}<p class="note">Saved on this ${window.riftHost ? "computer" : "device"} only.</p></section>`;
  STATS_SIDE = `${by.length > 1 || by.length && by[0].r.n >= 3 ? `<section class="sec"><h3><span class="h3t">By build</span></h3>${by.map(x => `<div class="recr"><span>${esc(x.lab)}</span>${recBar(x.r)}</div>`).join("")}</section>` : ""}
${hard.length ? `<section class="sec"><h3><span class="h3t">Who gives you trouble</span><span class="aside">against them</span></h3>${hard.map(([id, x]) => `<div class="recr"><span>${champPic(byId[id], 22)} ${esc(byId[id].n)}</span>${recBar(x)}</div>`).join("")}</section>` : ""}
${Object.keys(sw).length ? `<section class="sec"><h3><span class="h3t">Your usual swaps</span></h3><p class="lead">${Object.entries(sw).sort((p, q) => q[1] - p[1]).slice(0, 4).map(([x, n]) => `${esc(x.replace("→", " → "))} <small>(${n})</small>`).join("<br>")}</p></section>` : ""}`;
  return main;
}
/* the little line on a main's card: record and KDA */
function statLine(c){
  const l = glog.filter(g => g.me === c.id).map(g => ({ ...g, st: stOf(g) })); if (!l.length) return ""; const w = l.filter(g => g.win).length, S = l.filter(g => g.st && !g.st.partial), k = stAvg(S, g => stKda(g.st));
  return `${w}–${l.length - w}${k != null ? ` · ${stF1(k)} KDA` : ""}`;
}
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("[data-statdel]"); if (!b) return; e.preventDefault();
  const g = glog.find(x => String(x.t) === b.dataset.statdel); if (!g) return; glog = glog.filter(x => x !== g); store.set("rcs.log", glog);
  toast(`Deleted that ${g.win ? "win" : "loss"} from your stats.`); keepScroll(); renderFavs();
});
