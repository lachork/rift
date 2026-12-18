/* ===== Your stats on every device =====
   What Rift learns about you (your games, the games you deleted, saved builds, your mains and your swaps) lives on the device you use it on.
   This carries it to your other devices with no account and no server: a file you save here and open there (any device, phones included),
   or, in the desktop app, a folder you already sync (OneDrive, Dropbox, iCloud Drive, Google Drive) that every computer reads and writes.
   Games are joined, never replaced: the same match from two devices becomes one, and a game deleted anywhere stays deleted everywhere.
   Mains and swaps go with whichever device changed them last. Anything in a file that isn't the right shape is dropped. */
const SYNC_KEYS = new Set(["rcs.log", "rcs.gone", "rcs.saved", "rcs.favs", "rcs.swaps"]), SYNC_MAX = 5e6;
let favsAt = Number(store.get("rcs.favsAt", 0)) || 0, swapsAt = Number(store.get("rcs.swapsAt", 0)) || 0, syncQuiet = false;
const SG_STR = ["me", "pos", "bld", "bl", "bt", "k", "pick", "p", "lk", "opp"], SG_NUM = { auto: 1, imp: 1, bot: 1 }, SG_ST = 1e13;
/* one game from a file, cut to the fields Rift uses; null if it isn't a game */
function cleanGame(g){
  const b = cleanLog([g])[0]; if (!b || !byId[b.me] || !(b.t > 0 && b.t < 4e12)) return null;
  const out = { t: Math.round(b.t), me: b.me, win: !!b.win, ok: b.ok === true || b.ok === false ? b.ok : null };
  for (const k of SG_STR) if (typeof b[k] === "string" && b[k]) out[k] = b[k].slice(0, 200);
  for (const k of Object.keys(SG_NUM)) if (b[k]) out[k] = 1;
  const champs = l => l.filter(x => byId[x]).slice(0, 5), items = l => l.filter(x => typeof x === "string" && x.length < 60).slice(0, 12);
  out.foes = champs(b.foes); out.team = champs(b.team).slice(0, 4);
  if (b.it) out.it = items(b.it); if (b.ord) out.ord = items(b.ord); if (b.at) out.at = b.at.filter(n => n >= 0 && n < 7200).slice(0, 12).map(Math.round);
  if (b.sw && b.sw.length) out.sw = b.sw.filter(([f, t]) => f.length < 60 && t.length < 60).slice(0, 12);
  for (const k of ["st", "t10"]) if (b[k] && typeof b[k] === "object" && !Array.isArray(b[k])) { const o = {}; for (const [x, v] of Object.entries(b[k]).slice(0, 40)) { const n = Number(v); if (/^[a-zA-Z]{1,8}$/.test(x) && typeof v !== "boolean" && Number.isFinite(n) && n >= 0 && n <= SG_ST) o[x] = n; } out[k] = o; }
  return out;
}
const sameGame = (a, b) => (a.st && b.st && a.st.gid && a.st.gid === b.st.gid) || a.t === b.t;
/* the same match from two devices: the copy with more in it leads and the other fills its gaps. Either device joining the
   other's copy gets the same result, so two devices (or two computers sharing a folder) always end up agreeing */
const gameWeight = g => Object.keys(g.st || {}).length * 2 + (g.ord ? 3 : 0) + (g.it ? 2 : 0) + (g.ok != null ? 1 : 0) + (g.sw ? 1 : 0);
function joinGame(a, b){
  const [p, q] = gameWeight(a) !== gameWeight(b) ? (gameWeight(a) > gameWeight(b) ? [a, b] : [b, a]) : canon(a) <= canon(b) ? [a, b] : [b, a];
  const o = { ...q, ...p, t: Math.min(a.t, b.t) }; if (p.st || q.st) o.st = { ...(q.st || {}), ...(p.st || {}) }; if (o.ok == null && q.ok != null) o.ok = q.ok;
  for (const k of ["it", "ord", "sw", "t10", "opp", "lk"]) if (p[k] === undefined && q[k] !== undefined) o[k] = q[k]; if (p.ord === undefined && q.ord !== undefined && q.at) o.at = q.at;
  return o;
}
/* the same thing written the same way, so two devices can tell whether they already agree */
const canon = v => Array.isArray(v) ? `[${v.map(canon).join(",")}]` : v && typeof v === "object" ? `{${Object.keys(v).sort().filter(k => v[k] !== undefined).map(k => JSON.stringify(k) + ":" + canon(v[k])).join(",")}}` : JSON.stringify(v === undefined ? null : v);
const byNewest = (a, b) => b.t - a.t || ((a.st && a.st.gid) || 0) - ((b.st && b.st.gid) || 0);
function statsBody(){ return { log: [...glog].sort(byNewest), gone: [...goneLog].sort(), saved: [...savedB].sort((a, b) => b.t - a.t), favs: [...favs].sort(), favsAt, swaps: mySwaps, swapsAt }; }
function statsPack(){ return { rift: "stats", v: 1, app: (window.RIFT_CONFIG || {}).version || "", at: Date.now(), ...statsBody() }; }
const statsSame = o => !!o && canon(statsBody()) === canon({ log: o.log, gone: o.gone, saved: o.saved, favs: o.favs, favsAt: o.favsAt, swaps: o.swaps, swapsAt: o.swapsAt });
/* joins a stats file into this device. Returns what changed, or null if it isn't a Rift stats file */
function statsMerge(o){
  if (!o || typeof o !== "object" || o.rift !== "stats" || o.v !== 1) return null;
  const was = canon(statsBody()), n0 = glog.length;
  const gone = (Array.isArray(o.gone) ? o.gone : []).filter(x => typeof x === "string" && /^[gt]\d{1,14}$/.test(x)).slice(0, 2000);
  goneLog = [...new Set([...goneLog, ...gone])].slice(0, 2000);
  let added = 0, updated = 0;
  for (const raw of (Array.isArray(o.log) ? o.log : []).slice(0, 4000)) {
    const x = cleanGame(raw); if (!x || isGone(x)) continue;
    const i = glog.findIndex(g => sameGame(g, x)); if (i < 0) { glog.push(x); added++; continue; }
    const j = joinGame(glog[i], x); if (canon(j) !== canon(glog[i])) { glog[i] = j; updated++; }
  }
  const before = glog.length; glog = glog.filter(g => !isGone(g)); const removed = before - glog.length;
  glog.sort(byNewest); glog = trimLog(glog);
  for (const s of cleanSaved(o.saved).slice(0, 200)) if (byId[s.c] && !savedB.some(x => x.t === s.t && x.c === s.c)) savedB.push(s);
  if (Number(o.favsAt) > favsAt && Array.isArray(o.favs)) { favs = new Set(o.favs.filter(x => typeof x === "string" && byId[x]).slice(0, 173)); favsAt = Number(o.favsAt); }
  if (Number(o.swapsAt) > swapsAt && o.swaps && typeof o.swaps === "object" && !Array.isArray(o.swaps)) {
    const m = {}; for (const [c, s] of Object.entries(o.swaps).slice(0, 173)) { if (!byId[c] || !s || typeof s !== "object" || Array.isArray(s)) continue; const k = {}; for (const [f, t] of Object.entries(s).slice(0, 12)) if (typeof t === "string" && t !== f && A.itemMeta[f] && A.itemMeta[t]) k[f] = t; if (Object.keys(k).length) m[c] = k; }
    mySwaps = m; swapsAt = Number(o.swapsAt);
  }
  const changed = canon(statsBody()) !== was;
  if (changed) { syncQuiet = true; try { store.set("rcs.log", glog); store.set("rcs.gone", goneLog); store.set("rcs.saved", savedB); store.set("rcs.favs", [...favs]); store.set("rcs.favsAt", favsAt); store.set("rcs.swaps", mySwaps); store.set("rcs.swapsAt", swapsAt); } finally { syncQuiet = false; } bestCache.clear(); }
  return { added, updated, removed, changed, games: glog.length - n0 };
}
/* what changed, in words */
const mergeSay = r => !r ? "That isn't a Rift stats file." : !r.changed ? "Nothing new: this device already has all of it." : [r.added ? `${r.added} game${r.added === 1 ? "" : "s"} added` : "", r.updated ? `${r.updated} filled in` : "", r.removed ? `${r.removed} deleted on your other device` : "", !r.added && !r.updated && !r.removed ? "Mains and swaps updated" : ""].filter(Boolean).join(", ") + ".";
/* save to a file: the share sheet on phones (Save to Files, AirDrop), a save dialog in the desktop app, a download otherwise */
async function statsSave(){
  const text = JSON.stringify(statsPack()), name = `rift-stats-${new Date().toISOString().slice(0, 10)}.json`, H = window.riftHost;
  if (H && H.sync) { const r = await H.sync("saveAs", text).catch(() => null); if (r && r.ok) toast(`Saved ${r.name}. Open it in Rift on your other device.`); return; }
  try { const f = new File([text], name, { type: "application/json" }); if (navigator.canShare && navigator.canShare({ files: [f] }) && matchMedia("(pointer:coarse)").matches) { await navigator.share({ files: [f], title: "Rift stats" }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
  const u = URL.createObjectURL(new Blob([text], { type: "application/json" })), a = document.createElement("a"); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
  toast("Saved. Open the file in Rift on your other device.");
}
/* Add stats from a file: a real file box inside the button, so phones open their file picker too */
function statsOpen(f){
  if (!f) return; if (f.size > SYNC_MAX) { toast("That file is too big to be a Rift stats file."); return; }
  f.text().then(t => { let o = null; try { o = JSON.parse(t); } catch {} const r = statsMerge(o); toast(mergeSay(r)); if (r && r.changed) { renderAll(); statsChanged(); if (infoOpen) renderInfo(); } }).catch(() => toast("Rift couldn't read that file."));
}
document.addEventListener("change", e => { const i = e.target; if (!i || !i.matches || !i.matches("input[data-syncfile]")) return; const f = i.files && i.files[0]; i.value = ""; statsOpen(f); });
/* desktop: a folder you sync. Rift reads it when it starts, when another computer changes it, and writes it when your stats change */
let syncInfo = { on: false }, syncT = null, syncBusy = false, syncAgain = false, syncLast = 0;
async function syncNow(byHand){
  const H = window.riftHost; if (!H || !H.sync || !syncInfo.on || !CHAMPS.length || !A) return; if (syncBusy) { syncAgain = true; return; } syncBusy = true;
  try {
    const t = await H.sync("read").catch(() => null); let o = null; if (typeof t === "string" && t.length <= SYNC_MAX) { try { o = JSON.parse(t); } catch {} }
    const r = o ? statsMerge(o) : null; if (r && r.changed) { renderAll(); if (r.added || r.removed) toast(mergeSay(r).replace(/\.$/, " from your sync folder.")); }
    if (!o || !statsSame(o)) { const ok = await H.sync("write", JSON.stringify(statsPack())).catch(() => false); if (!ok && byHand) toast("Rift couldn't write to your sync folder."); }
    syncLast = Date.now(); if (byHand) toast(r && r.changed ? mergeSay(r) : "Synced. Everything matches."); if (infoOpen) renderInfo();
  } finally { syncBusy = false; if (syncAgain) { syncAgain = false; syncSoon(); } }
}
const syncSoon = () => { clearTimeout(syncT); syncT = setTimeout(() => syncNow(false), 3000); };
/* after a merge from a file, the desktop folder gets the joined stats too */
const statsChanged = () => { if (syncInfo.on) syncSoon(); };
store.hook = k => { if (syncQuiet) return; if (k === "rcs.favs") { favsAt = Date.now(); syncQuiet = true; store.set("rcs.favsAt", favsAt); syncQuiet = false; } if (k === "rcs.swaps") { swapsAt = Date.now(); syncQuiet = true; store.set("rcs.swapsAt", swapsAt); syncQuiet = false; } if (SYNC_KEYS.has(k)) statsChanged(); };
async function syncPick(){ const H = window.riftHost; if (!H || !H.sync) return; const r = await H.sync("pick").catch(() => null); if (r) syncInfo = r; if (syncInfo.on) await syncNow(true); if (infoOpen) renderInfo(); }
async function syncOff(){ const H = window.riftHost; if (!H || !H.sync) return; syncInfo = (await H.sync("off").catch(() => null)) || { on: false }; toast("Rift stopped using the sync folder. Your stats stay on this computer and in the folder."); if (infoOpen) renderInfo(); }
/* the settings section: every device can save and open a file; the desktop app can also keep a sync folder */
function syncHTML(){
  const H = window.riftHost, ago = syncLast ? Math.round((Date.now() - syncLast) / 6e4) : null;
  return `<h2 class="inf-s">Your stats on every device</h2><p class="note" style="margin:0 0 10px">Your games, mains and swaps are kept on this ${H ? "computer" : "device"} only. To have them on your phone or another computer too:</p>
    ${H && H.sync ? (syncInfo.on ? `<p class="inf-d sync-on">Syncing with the folder <b>${esc(syncInfo.name || "")}</b>${ago != null ? `, last synced ${ago < 1 ? "just now" : ago === 1 ? "a minute ago" : `${ago} minutes ago`}` : ""}.</p><div class="setrow"><button type="button" class="icon-btn" data-sync="now">Sync now</button><button type="button" class="icon-btn" data-sync="pick">Use another folder</button><button type="button" class="icon-btn" data-sync="off">Stop syncing</button></div>`
      : `<div class="setrow"><button type="button" class="icon-btn gold" data-sync="pick">Keep my stats in a sync folder</button></div><p class="note" style="margin:0 0 10px">Choose a folder that OneDrive, Dropbox, iCloud Drive or Google Drive already syncs. Every computer with Rift pointed at that folder shares the same stats, and new games join in by themselves.</p>`) : ""}
    <div class="setrow"><button type="button" class="icon-btn" data-sync="save">Save my stats to a file</button><label class="icon-btn sync-file">Add stats from a file<input type="file" accept="application/json,.json" data-syncfile></label></div>
    <p class="note" style="margin:0 0 18px">Open the saved file in Rift on your other device (Settings, then Add stats from a file). Nothing is replaced: the same game from two devices becomes one, and a game you deleted stays deleted.</p>`;
}
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-sync]"); if (!b) return; e.preventDefault(); const a = b.dataset.sync;
  if (a === "save") statsSave(); else if (a === "pick") syncPick(); else if (a === "off") syncOff(); else if (a === "now") syncNow(true); });
/* desktop: start syncing once the data is in, and again whenever another computer changes the file */
if (window.riftHost && window.riftHost.sync) {
  const H = window.riftHost; H.onSync && H.onSync(m => { if (m && m.changed) syncNow(false); });
  const t = setInterval(() => { if (!CHAMPS.length || !A || !A.itemMeta) return; clearInterval(t); H.sync("info").then(r => { if (r) syncInfo = r; if (syncInfo.on) syncNow(false); }).catch(() => {}); }, 150);
}
