/* ===== Your stats on every device, with no account and no Rift server =====
   One small file, rift-stats.json: your games (rcs.log), mains (rcs.favs), swaps (rcs.swaps) and the games you deleted.
   Merging never overwrites: a game is the same game when it has the same match ID, or the same champion finishing within two minutes;
   for mains and swaps the newest add or remove wins; a game deleted on any device stays deleted. A damaged or oversized file changes nothing.
   Desktop: choose a folder you already sync (OneDrive, Dropbox, iCloud Drive) and Rift writes the file there after every game and merges
   what your other computers wrote, on start and whenever the file changes. Any device: Save my stats to a file / Add stats from a file. */
const SYNC_MAX = 5e6;
let logDel = store.get("rcs.logdel", []); if (!Array.isArray(logDel)) logDel = []; logDel = logDel.filter(k => typeof k === "string" && k.length < 80).slice(-2000);
const gKey = g => g && g.st && Number(g.st.gid) > 0 ? "g" + Number(g.st.gid) : `${g.me}@${Math.round(Number(g.t) / 6e4)}`;
const sameGame = (a, b) => (a.st && b.st && a.st.gid && b.st.gid) ? Number(a.st.gid) === Number(b.st.gid) : a.me === b.me && Math.abs(Number(a.t) - Number(b.t)) < 12e4;
const gone = g => logDel.includes(gKey(g)) || logDel.includes(`${g.me}@${Math.round(Number(g.t) / 6e4)}`);
/* when each main or swap was last added or removed, so removing one on any device sticks: the newest change wins */
const okStamp = v => Array.isArray(v) && v.length === 2 && (v[0] === null || typeof v[0] === "boolean" || (typeof v[0] === "string" && v[0].length < 60)) && Number.isFinite(v[1]);
const cleanStamps = o => { const r = {}; if (o && typeof o === "object" && !Array.isArray(o)) for (const [k, v] of Object.entries(o)) if (k.length < 100 && /^[fs]:/.test(k) && okStamp(v)) r[k] = [v[0], Number(v[1])]; const e = Object.entries(r); return e.length > 3000 ? Object.fromEntries(e.sort((a, b) => b[1][1] - a[1][1]).slice(0, 3000)) : r; };
let stamps = cleanStamps(store.get("rcs.stamps", {}));
/* the same content always gives the same text (keys sorted), so two computers that agree write identical files and stop */
const canon = v => Array.isArray(v) ? `[${v.map(canon).join(",")}]` : v && typeof v === "object" ? `{${Object.keys(v).sort().filter(k => v[k] !== undefined).map(k => JSON.stringify(k) + ":" + canon(v[k])).join(",")}}` : JSON.stringify(v === undefined ? null : v);
const statsBody = () => ({ rift: 2, kind: "stats", log: glog, favs: [...favs].sort(), swaps: mySwaps, deleted: [...logDel].sort(), stamps });
const statsText = () => canon({ ...statsBody(), saved: new Date().toISOString() });
function statsFile(){ return JSON.parse(statsText()); }
/* a game from a file, checked the same way saved games are checked when Rift starts */
function cleanGame(g){
  const o = tidyGame(g); if (!o || !byId[o.me]) return null;
  o.foes = o.foes.filter(x => byId[x]); o.team = o.team.filter(x => byId[x]); if (o.opp && !byId[o.opp]) delete o.opp;
  for (const k of ["it", "ord"]) if (k in o) o[k] = o[k].filter(n => A && Object.prototype.hasOwnProperty.call(A.itemMeta, n));
  if ("st" in o) { const s = stOf(o); if (s) { delete s.partial; o.st = s; } else delete o.st; }
  return o;
}
/* the same stats seen the same way on both sides, to tell whether this device knows something the file doesn't */
const swapVal = (o, c, f) => { const m = o && Object.prototype.hasOwnProperty.call(o, c) ? o[c] : null; const v = m && typeof m === "object" && !Array.isArray(m) && Object.prototype.hasOwnProperty.call(m, f) ? m[f] : null; return typeof v === "string" && v.length < 60 && v !== f ? v : null; };
const byT = (a, b) => b.t - a.t || (a.me < b.me ? -1 : a.me > b.me ? 1 : 0);
function statsNorm(b){ const sw = {}, s0 = b.swaps && typeof b.swaps === "object" && !Array.isArray(b.swaps) ? b.swaps : {};
  for (const c of Object.keys(s0)) if (byId[c] && s0[c] && typeof s0[c] === "object") for (const f of Object.keys(s0[c])) { const v = swapVal(s0, c, f); if (v) (sw[c] || (sw[c] = {}))[f] = v; }
  return canon({ favs: (Array.isArray(b.favs) ? b.favs.filter(x => typeof x === "string" && byId[x]) : []).sort(), swaps: sw,
    del: (Array.isArray(b.deleted) ? b.deleted.filter(k => typeof k === "string" && k.length < 80) : []).sort(), stamps: cleanStamps(b.stamps) }); }
/* true when merging this device into the file would change the file: a game it doesn't have (or has with fewer numbers), or different mains, swaps or deletions */
function statsAhead(j){
  if (statsNorm(statsBody()) !== statsNorm(j)) return true;
  const fl = (Array.isArray(j.log) ? j.log : []).map(cleanGame).filter(Boolean), byMe = new Map(); for (const x of fl) { if (!byMe.has(x.me)) byMe.set(x.me, []); byMe.get(x.me).push(x); }
  const gids = new Map(fl.filter(x => x.st && x.st.gid).map(x => [Number(x.st.gid), x]));
  for (const g0 of glog) { const g = cleanGame(g0); if (!g || gone(g)) continue; const h = (g.st && g.st.gid && gids.get(Number(g.st.gid))) || (byMe.get(g.me) || []).find(x => sameGame(x, g));
    if (!h || (g.st && (!h.st || Object.keys(g.st).length > Object.keys(h.st).length))) return true; }
  return false;
}
/* merges a stats file into this device. Returns what changed, or null when the file isn't one Rift can use */
let merging = false;
function mergeStats(txt){
  if (typeof txt !== "string" || txt.length > SYNC_MAX) return null; let j; try { j = JSON.parse(txt); } catch { return null; }
  if (!j || typeof j !== "object" || j.kind !== "stats" || !Array.isArray(j.log) || j.log.length > 5000) return null;
  const was = canon({ log: glog, favs: [...favs].sort(), swaps: mySwaps, del: [...logDel].sort(), stamps });
  const del = Array.isArray(j.deleted) ? j.deleted.filter(k => typeof k === "string" && k.length < 80).slice(-2000) : [];
  const rs = cleanStamps(j.stamps), when = (st, k) => st[k] ? st[k][1] : 0;
  const del0 = logDel.length; logDel = [...new Set([...logDel, ...del])].slice(-2000);
  let added = 0; const next = glog.filter(g => !gone(g)).map(g => ({ ...g }));
  for (const raw of j.log) { const g = cleanGame(raw); if (!g || gone(g)) continue; const have = next.find(x => sameGame(x, g)); if (have) { if (g.st && (!have.st || Object.keys(g.st).length > Object.keys(have.st).length)) have.st = { ...have.st, ...g.st }; continue; } next.push(g); added++; }
  next.sort(byT); const removed = glog.length - glog.filter(g => !gone(g)).length;
  /* mains: the newest add or remove wins; with no record on either side, keep it if either device has it */
  const R = new Set(Array.isArray(j.favs) ? j.favs.filter(x => typeof x === "string" && byId[x]) : []), F = new Set();
  for (const id of new Set([...favs, ...R])) { const tl = when(stamps, "f:" + id), tr = when(rs, "f:" + id); if (tr > tl ? R.has(id) : tl > tr ? favs.has(id) : favs.has(id) || R.has(id)) F.add(id); }
  const favAdd = [...F].filter(x => !favs.has(x)).length;
  /* swaps the same way, one remembered swap at a time */
  const s2 = j.swaps && typeof j.swaps === "object" && !Array.isArray(j.swaps) ? j.swaps : {}, S = {};
  const val = swapVal;
  for (const c of new Set([...Object.keys(mySwaps), ...Object.keys(s2)])) { if (!byId[c]) continue; const fs = new Set([...Object.keys(mySwaps[c] || {}), ...Object.keys(s2[c] && typeof s2[c] === "object" ? s2[c] : {})]);
    for (const f of fs) { if (f.length >= 60) continue; const k = `s:${c}:${f}`, tl = when(stamps, k), tr = when(rs, k), l = val(mySwaps, c, f), r = val(s2, c, f); const v = tr > tl ? r : tl > tr ? l : l || r; if (v) (S[c] || (S[c] = Object.create(null)))[f] = v; } }
  const st2 = { ...stamps }; for (const [k, v] of Object.entries(rs)) if (!st2[k] || v[1] > st2[k][1]) st2[k] = v;
  const now = canon({ log: trimLog(next), favs: [...F].sort(), swaps: S, del: [...logDel].sort(), stamps: cleanStamps(st2) });
  if (now === was) { if (statsAhead(j)) syncSoon(); return { added: 0, removed: 0, favs: 0, changed: false }; }
  const keep = { log: store.get("rcs.log", []), favs: store.get("rcs.favs", []), swaps: store.get("rcs.swaps", {}), del: store.get("rcs.logdel", []), st: store.get("rcs.stamps", {}) };
  const back = { glog, favs: [...favs], swaps: mySwaps, logDel: [...logDel], stamps };
  glog = trimLog(next); favs.clear(); for (const x of F) favs.add(x); for (const c of Object.keys(mySwaps)) delete mySwaps[c]; Object.assign(mySwaps, S); stamps = cleanStamps(st2);
  merging = true; let ok;
  try { ok = store.set("rcs.log", glog) === true && store.set("rcs.favs", [...favs]) === true && store.set("rcs.swaps", mySwaps) === true && store.set("rcs.logdel", logDel) === true && store.set("rcs.stamps", stamps) === true;
    if (!ok) { /* a full device: put everything back */ store.set("rcs.log", keep.log); store.set("rcs.favs", keep.favs); store.set("rcs.swaps", keep.swaps); store.set("rcs.logdel", keep.del); store.set("rcs.stamps", keep.st);
      glog = back.glog; favs.clear(); for (const x of back.favs) favs.add(x); for (const c of Object.keys(mySwaps)) delete mySwaps[c]; Object.assign(mySwaps, back.swaps); logDel = back.logDel; stamps = back.stamps; } }
  finally { merging = false; statsSnap(); }
  if (!ok) return null;
  if (typeof bestCache !== "undefined") bestCache.clear();
  if (statsAhead(j)) syncSoon(); /* this device had something the file didn't */
  return { added, removed, favs: favAdd, changed: true, del: logDel.length - del0 };
}
/* tell the sync folder (desktop) after anything that changes your games; a short pause so a burst of changes is one write */
let syncT = 0; const syncSoon = () => { if (!window.riftHost || !window.riftHost.syncWrite) return; clearTimeout(syncT); syncT = setTimeout(() => { try { window.riftHost.syncWrite(statsText()); } catch {} }, 1500); };
/* every change to games, mains and swaps is noticed here, whichever button made it: a removed game is remembered as deleted
   (and un-deleted by Undo), and a main or swap added or removed gets the time it happened */
let snapLog = new Map(), snapFav = new Set(), snapSw = {};
const idOf = g => `${g.me}@${g.t}`;
function statsSnap(){ snapLog = new Map(glog.map(g => [idOf(g), g])); snapFav = new Set(favs); snapSw = JSON.parse(JSON.stringify(mySwaps)); }
statsSnap();
{ const set0 = store.set.bind(store); store.set = (k, v) => {
    if (!merging && k === "rcs.log" && Array.isArray(v)) { const now = new Map(v.filter(g => g && g.me).map(g => [idOf(g), g])); let d = logDel.length, ch = false;
      const edge = v.length >= 1000 && v[999] ? Number(v[999].t) : -Infinity; for (const [id, g] of snapLog) if (!now.has(id) && Number(g.t) > edge) { logDel = [...logDel.filter(x => x !== gKey(g)), gKey(g)]; ch = true; }
      for (const [id, g] of now) if (!snapLog.has(id)) { const a = gKey(g), b = `${g.me}@${Math.round(Number(g.t) / 6e4)}`; if (logDel.includes(a) || logDel.includes(b)) { logDel = logDel.filter(x => x !== a && x !== b); ch = true; } }
      snapLog = now; if (ch) { logDel = logDel.slice(-2000); set0("rcs.logdel", logDel); } }
    if (!merging && k === "rcs.favs" && Array.isArray(v)) { const nv = new Set(v), t = Date.now(); let ch = false; for (const id of new Set([...snapFav, ...nv])) if (snapFav.has(id) !== nv.has(id)) { stamps["f:" + id] = [nv.has(id), t]; ch = true; } snapFav = nv; if (ch) { stamps = cleanStamps(stamps); set0("rcs.stamps", stamps); } }
    if (!merging && k === "rcs.swaps" && v && typeof v === "object") { const t = Date.now(); let ch = false; for (const c of new Set([...Object.keys(snapSw), ...Object.keys(v)])) { const a = snapSw[c] || {}, b = v[c] || {}; for (const f of new Set([...Object.keys(a), ...Object.keys(b)])) if ((a[f] || null) !== (b[f] || null)) { stamps[`s:${c}:${f}`] = [b[f] || null, t]; ch = true; } }
      snapSw = JSON.parse(JSON.stringify(v)); if (ch) { stamps = cleanStamps(stamps); set0("rcs.stamps", stamps); } }
    const r = set0(k, v); if (!merging && (k === "rcs.log" || k === "rcs.favs" || k === "rcs.swaps" || k === "rcs.logdel")) syncSoon(); return r; }; }
function saveStatsFile(){
  const txt = statsText(), name = `rift-stats.json`;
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
