/* ===== Your stats on every device, with no account and no Rift server =====
   One small file, rift-stats.json: your games (rcs.log), mains (rcs.favs), swaps (rcs.swaps) and the games you deleted.
   Merging never overwrites: a game is the same game when it has the same match ID, or the same champion finishing within two minutes;
   mains and swaps are combined; a game deleted on any device stays deleted. A damaged or oversized file changes nothing.
   Desktop: choose a folder you already sync (OneDrive, Dropbox, iCloud Drive) and Rift writes the file there after every game and merges
   what your other computers wrote, on start and whenever the file changes. Any device: Save my stats to a file / Add stats from a file. */
const SYNC_MAX = 5e6;
let logDel = store.get("rcs.logdel", []); if (!Array.isArray(logDel)) logDel = []; logDel = logDel.filter(k => typeof k === "string" && k.length < 80).slice(-2000);
const gKey = g => g && g.st && Number(g.st.gid) > 0 ? "g" + Number(g.st.gid) : `${g.me}@${Math.round(Number(g.t) / 6e4)}`;
const sameGame = (a, b) => (a.st && b.st && a.st.gid && b.st.gid) ? Number(a.st.gid) === Number(b.st.gid) : a.me === b.me && Math.abs(Number(a.t) - Number(b.t)) < 12e4;
const gone = g => logDel.includes(gKey(g)) || logDel.includes(`${g.me}@${Math.round(Number(g.t) / 6e4)}`);
function statsFile(){ return { rift: 2, kind: "stats", saved: new Date().toISOString(), log: glog, favs: [...favs], swaps: mySwaps, deleted: logDel }; }
/* a game from a file, checked the same way saved games are checked when Rift starts */
function cleanGame(g){
  if (!g || typeof g !== "object" || typeof g.me !== "string" || !byId[g.me] || !Number.isFinite(Number(g.t))) return null;
  const o = { ...g, t: Number(g.t), win: !!g.win, foes: Array.isArray(g.foes) ? g.foes.filter(x => typeof x === "string" && byId[x]).slice(0, 5) : [], team: Array.isArray(g.team) ? g.team.filter(x => typeof x === "string" && byId[x]).slice(0, 4) : [] };
  for (const k of ["it", "ord"]) if (k in o) o[k] = Array.isArray(o[k]) ? o[k].filter(n => typeof n === "string" && A && A.itemMeta[n]).slice(0, 12) : [];
  if ("st" in o) { const s = stOf(o); if (s) { delete s.partial; o.st = s; } else delete o.st; }
  for (const k of Object.keys(o)) if (!["t", "me", "win", "foes", "team", "it", "ord", "at", "st", "pos", "opp", "bld", "bl", "bt", "auto", "imp", "pick", "p", "lk", "k", "ok", "sw", "t10", "bot"].includes(k)) delete o[k];
  return o;
}
/* merges a stats file into this device. Returns how many games were added, or null when the file isn't one Rift can use */
function mergeStats(txt){
  if (typeof txt !== "string" || txt.length > SYNC_MAX) return null; let j; try { j = JSON.parse(txt); } catch { return null; }
  if (!j || typeof j !== "object" || j.kind !== "stats" || !Array.isArray(j.log) || j.log.length > 5000) return null;
  const del = Array.isArray(j.deleted) ? j.deleted.filter(k => typeof k === "string" && k.length < 80).slice(-2000) : [];
  const before = { log: glog.length, del: logDel.length };
  logDel = [...new Set([...logDel, ...del])].slice(-2000);
  let added = 0; const next = glog.filter(g => !gone(g));
  for (const raw of j.log) { const g = cleanGame(raw); if (!g || gone(g)) continue; const have = next.find(x => sameGame(x, g)); if (have) { if (g.st && (!have.st || Object.keys(g.st).length > Object.keys(have.st).length)) have.st = { ...have.st, ...g.st }; continue; } next.push(g); added++; }
  next.sort((a, b) => b.t - a.t); const removed = glog.length - glog.filter(g => !gone(g)).length;
  const f2 = Array.isArray(j.favs) ? j.favs.filter(x => typeof x === "string" && byId[x]) : [], s2 = j.swaps && typeof j.swaps === "object" && !Array.isArray(j.swaps) ? j.swaps : {};
  const favAdd = f2.filter(x => !favs.has(x)).length; for (const x of f2) favs.add(x);
  for (const [id, m] of Object.entries(s2)) if (byId[id] && m && typeof m === "object" && !Array.isArray(m)) mySwaps[id] = { ...m, ...(mySwaps[id] || {}) };
  const keep = { log: store.get("rcs.log", []), favs: store.get("rcs.favs", []), swaps: store.get("rcs.swaps", {}), del: store.get("rcs.logdel", []) };
  glog = trimLog(next);
  if (!(store.set("rcs.log", glog) === true && store.set("rcs.favs", [...favs]) === true && store.set("rcs.swaps", mySwaps) === true && store.set("rcs.logdel", logDel) === true)) { /* a full device: put everything back */
    store.set("rcs.log", keep.log); store.set("rcs.favs", keep.favs); store.set("rcs.swaps", keep.swaps); store.set("rcs.logdel", keep.del); return null; }
  return { added, removed, favs: favAdd, changed: added || removed || favAdd || logDel.length !== before.del };
}
/* tell the sync folder (desktop) after anything that changes your games; a short pause so a burst of changes is one write */
let syncT = 0; const syncSoon = () => { if (!window.riftHost || !window.riftHost.syncWrite) return; clearTimeout(syncT); syncT = setTimeout(() => { try { window.riftHost.syncWrite(JSON.stringify(statsFile())); } catch {} }, 1500); };
{ const set0 = store.set.bind(store); store.set = (k, v) => { const r = set0(k, v); if (k === "rcs.log" || k === "rcs.favs" || k === "rcs.swaps" || k === "rcs.logdel") syncSoon(); return r; }; }
/* a game deleted from Stats is remembered as deleted, so another device's copy doesn't bring it back */
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-statdel]"); if (!b) return; const g = glog.find(x => String(x.t) === b.dataset.statdel); if (g) { logDel = [...logDel, gKey(g)].slice(-2000); store.set("rcs.logdel", logDel); } }, true);
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-statundo]"); if (!b || !statUndo) return; const k = gKey(statUndo.g); logDel = logDel.filter(x => x !== k); store.set("rcs.logdel", logDel); }, true);
function saveStatsFile(){
  const txt = JSON.stringify(statsFile()), name = `rift-stats.json`;
  if (typeof DL !== "undefined" && DL) { DL.save({ filename: name, data: new Blob([txt], { type: "application/json" }) }).then(() => toast("Saved. Open it on your other device with Add stats from a file."), () => {}); return; }
  try { const u = URL.createObjectURL(new Blob([txt], { type: "application/json" })), a = document.createElement("a"); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); toast("Saved rift-stats.json. Open it on your other device with Add stats from a file."); }
  catch { copyText(txt, "Your stats are copied. Paste them into a note to keep them."); }
}
/* Add stats from a file: a real file input with a label as its button, so every browser (iPhone Safari included) opens the picker */
const statIn = (() => { let i = document.getElementById("statfile"); if (!i) { i = document.createElement("input"); i.type = "file"; i.id = "statfile"; i.accept = ".json,application/json"; i.hidden = true; i.setAttribute("aria-hidden", "true"); document.body.append(i); } return i; })();
statIn.addEventListener("change", async () => { const f = statIn.files && statIn.files[0]; statIn.value = ""; if (!f) return; const r = f.size <= SYNC_MAX ? mergeStats(await f.text()) : null;
  if (!r) { toast(f.size > SYNC_MAX ? "That file is too big to be a Rift stats file" : "That isn't a Rift stats file. Nothing was changed."); return; }
  renderAll(); if (infoOpen) renderInfo(); toast(r.added ? `Added ${r.added} game${r.added === 1 ? "" : "s"} from the file${r.favs ? ` and ${r.favs} main${r.favs === 1 ? "" : "s"}` : ""}.` : "Everything in that file was already here."); });
function addStatsFile(){ statIn.click(); }
document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.closest && e.target.closest("label[for=statfile]")) { e.preventDefault(); addStatsFile(); } });
/* caught first (capture), while the tap still counts as yours: browsers only open a file picker from a fresh tap */
document.addEventListener("click", e => { const t = s => e.target.closest && e.target.closest(s);
  if (t("[data-statsave]")) { e.preventDefault(); saveStatsFile(); } }, true);
