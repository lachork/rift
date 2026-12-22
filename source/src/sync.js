/* ===== Your stats on every device =====
   What Rift learns about you (your games, the games you deleted, saved builds, your mains and your swaps) lives on the device you use it on.
   This carries it to your other devices with no account and no server: a file you save here and open there (any device, phones included),
   or, in the desktop app, a folder you already sync (OneDrive, Dropbox, iCloud Drive, Google Drive) that every computer reads and writes.
   Games are joined, never replaced: the same match from two devices becomes one, and a game deleted anywhere stays deleted everywhere.
   Mains and swaps go with whichever device changed them last. Anything in a file that isn't the right shape is dropped. */
const SYNC_KEYS = new Set(["rcs.log", "rcs.gone", "rcs.saved", "rcs.favs", "rcs.swaps"]), SYNC_MAX = 5e6;
let favsAt = Number(store.get("rcs.favsAt", 0)) || 0, swapsAt = Number(store.get("rcs.swapsAt", 0)) || 0, syncQuiet = false;
const SG_STR = ["me", "pos", "bld", "bl", "bt", "k", "pick", "p", "lk", "opp"], SG_NUM = { auto: 1, imp: 1, bot: 1 }, SG_ST = 1e13, CHAMP_ID = /^[A-Za-z]{1,30}$/;
/* one game from a file, cut to the fields Rift uses; null if it isn't a game. loose: a champion this device doesn't know yet (newer patch
   data elsewhere) is kept as it is, so this device can pass it along without losing it */
function cleanGame(g, loose){
  const b = cleanLog([g])[0], known = x => byId[x] || (loose && CHAMP_ID.test(x)); if (!b || !known(b.me) || !(b.t > 0 && b.t < 4e12)) return null;
  const out = { t: Math.round(b.t), me: b.me, win: !!b.win, ok: b.ok === true || b.ok === false ? b.ok : null };
  for (const k of SG_STR) if (typeof b[k] === "string" && b[k]) out[k] = b[k].slice(0, 200);
  for (const k of Object.keys(SG_NUM)) if (b[k]) out[k] = 1;
  const champs = l => l.filter(known).slice(0, 5), items = l => l.filter(x => typeof x === "string" && x.length < 60).slice(0, 12);
  out.foes = champs(b.foes); out.team = champs(b.team).slice(0, 4); if (out.opp && !known(out.opp)) delete out.opp;
  if (b.it) out.it = items(b.it); if (b.ord) out.ord = items(b.ord); if (b.at) out.at = b.at.filter(n => n >= 0 && n < 7200).slice(0, 12).map(Math.round);
  if (b.sw && b.sw.length) out.sw = b.sw.filter(([f, t]) => f.length < 60 && t.length < 60).slice(0, 12);
  for (const k of ["st", "t10"]) if (b[k] && typeof b[k] === "object" && !Array.isArray(b[k])) { const o = {}; for (const [x, v] of Object.entries(b[k]).slice(0, 40)) { const n = Number(v); if (/^[a-zA-Z]{1,8}$/.test(x) && typeof v !== "boolean" && Number.isFinite(n) && n >= 0 && n <= SG_ST) o[x] = n; } out[k] = o; }
  return out;
}
/* the same match: the same match number, or saved at the same moment, or (when one copy has no match number) the same champion and
   result within 20 minutes with the same kills, deaths and assists */
const kdaOf = g => g.st && ["k", "d", "a"].every(k => Number.isFinite(g.st[k])) ? [g.st.k, g.st.d, g.st.a].join() : null;
function sameGame(a, b){ const ga = a.st && a.st.gid, gb = b.st && b.st.gid; if (ga && gb) return ga === gb; if (a.t === b.t) return true; if (a.me !== b.me || a.win !== b.win || Math.abs(a.t - b.t) >= 12e5) return false; const ka = kdaOf(a), kb = kdaOf(b); return !ka || !kb || ka === kb; }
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
const SAVED_KEYS = ["t", "c", "l", "b", "i", "f", "p"];
const cleanSavedSync = l => cleanSaved(l).filter(s => byId[s.c] && s.t > 0 && s.t < 4e12).map(s => { const o = {}; for (const k of SAVED_KEYS) if (s[k] !== undefined) o[k] = s[k]; o.i = o.i.filter(n => n.length < 60).slice(0, 8); o.f = (o.f || []).filter(x => byId[x]).slice(0, 5); for (const k of ["l", "b", "p"]) if (o[k] !== undefined) o[k] = String(o[k]).slice(0, 80); return o; });
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
function cleanSwaps(o){ const m = {}; if (!o || typeof o !== "object" || Array.isArray(o)) return m; for (const [c, s] of Object.entries(o).slice(0, 200)) { if (!has(byId, c) || !byId[c] || !s || typeof s !== "object" || Array.isArray(s)) continue; const k = {}; for (const [f, t] of Object.entries(s).slice(0, 12)) if (typeof t === "string" && t !== f && has(A.itemMeta, f) && has(A.itemMeta, t)) k[f] = t; if (Object.keys(k).length) m[c] = k; } return m; }
/* what this device keeps: everything that syncs, written the same way every time */
const stateNow = () => ({ log: glog, gone: goneLog, saved: savedB, favs: [...favs], favsAt, swaps: mySwaps, swapsAt });
const bodyOf = S => ({ log: [...S.log].sort(byNewest), gone: S.gone, saved: [...S.saved].sort((a, b) => b.t - a.t), favs: [...S.favs].sort(), favsAt: S.favsAt, swaps: S.swaps, swapsAt: S.swapsAt });
let syncForeign = []; /* games for champions this device doesn't know yet, read from the sync folder and passed back unchanged */
function statsBody(){ const b = bodyOf(stateNow()); if (syncForeign.length) b.log = [...b.log, ...syncForeign].sort(byNewest); return b; }
function statsPack(){ return { rift: "stats", kind: "stats", v: 1, app: (window.RIFT_CONFIG || {}).version || "", at: Date.now(), ...statsBody() }; }
/* joins file o into state S (a copy is returned). take: adopt the file's mains and swaps whatever their time (used to read a file on its own) */
function mergeInto(S0, o, take){
  const S = { log: [...S0.log], gone: { ...S0.gone }, saved: [...S0.saved], favs: [...S0.favs], favsAt: S0.favsAt, swaps: S0.swaps, swapsAt: S0.swapsAt }, out = { added: 0, updated: 0, removed: 0, foreign: [] };
  /* deletions and undos: for each game, the newer one wins */
  for (const [k, v] of Object.entries(cleanGone(o.gone))) if (!(k in S.gone) || Math.abs(v) > Math.abs(S.gone[k])) S.gone[k] = v; S.gone = cleanGone(S.gone);
  const gone = g => gameIds(g).some(x => S.gone[x] > 0);
  for (const raw of (Array.isArray(o.log) ? o.log : []).slice(0, 4000)) {
    const x = cleanGame(raw); if (!x) { const f = cleanGame(raw, true); if (f && !gone(f)) out.foreign.push(f); continue; } if (gone(x)) continue;
    const i = S.log.findIndex(g => sameGame(g, x)); if (i < 0) { S.log.push(x); out.added++; continue; }
    const j = joinGame(S.log[i], x); if (canon(j) !== canon(S.log[i])) { S.log[i] = j; out.updated++; }
  }
  const before = S.log.length, kept = S.log.filter(g => !gone(g)).sort(byNewest); out.removed = before - kept.length; S.log = trimLog(kept); out.dropped = kept.length - S.log.length; /* deleted by you, and old games past the most Rift keeps, are two different things to say */
  for (const s of cleanSavedSync(o.saved).slice(0, 200)) if (!(S.gone["s" + s.t] > 0) && !S.saved.some(x => x.t === s.t && x.c === s.c)) S.saved.push(s);
  S.saved = S.saved.filter(s => !(S.gone["s" + s.t] > 0)).sort((a, b) => b.t - a.t).slice(0, 60);
  /* mains and swaps: the device that changed them last; on a tie, the same choice on every device */
  if (Array.isArray(o.favs)) { const f = [...new Set(o.favs.filter(x => typeof x === "string" && has(byId, x) && byId[x]))].sort().slice(0, 173), at = Number(o.favsAt) || 0; if (take || at > S.favsAt || at === S.favsAt && canon(f) > canon([...S.favs].sort())) { S.favs = f; S.favsAt = at; } }
  if (o.swaps && typeof o.swaps === "object") { const m = cleanSwaps(o.swaps), at = Number(o.swapsAt) || 0; if (take || at > S.swapsAt || at === S.swapsAt && canon(m) > canon(S.swaps)) { S.swaps = m; S.swapsAt = at; } }
  return { S, ...out };
}
const isStats = o => !!o && typeof o === "object" && o.rift === "stats" && o.v === 1;
/* joins a stats file into this device. Returns what changed, or null if it isn't a Rift stats file */
function statsMerge(o){
  if (!isStats(o)) return null;
  const was = canon(statsBody()), n0 = glog.length, r = mergeInto(stateNow(), o), S = r.S;
  glog = S.log; goneLog = S.gone; savedB = S.saved; favs = new Set(S.favs); favsAt = S.favsAt; mySwaps = S.swaps; swapsAt = S.swapsAt;
  const changed = canon(statsBody()) !== was;
  if (changed) { syncQuiet = true; try { store.set("rcs.log", glog); store.set("rcs.gone", goneLog); store.set("rcs.saved", savedB); store.set("rcs.favs", [...favs]); store.set("rcs.favsAt", favsAt); store.set("rcs.swaps", mySwaps); store.set("rcs.swapsAt", swapsAt); } finally { syncQuiet = false; } bestCache.clear(); }
  let full = false; if (changed) try { full = localStorage.getItem("rcs.log") !== JSON.stringify(glog); } catch { full = true; } /* the browser had no room, so it would all be gone at the next start */
  return { added: r.added, updated: r.updated, removed: r.removed, dropped: r.dropped, full, changed, games: glog.length - n0, foreign: r.foreign };
}
/* does this device have anything the file doesn't? (the file as this device reads it, so data it can't read doesn't count) */
const fileBehind = o => { const F = mergeInto({ log: [], gone: {}, saved: [], favs: [], favsAt: 0, swaps: {}, swapsAt: 0 }, o, true).S; return canon(bodyOf(stateNow())) !== canon(bodyOf(F)); };
const statsSame = o => isStats(o) && !fileBehind(o);
/* what changed, in words */
const mergeSay = r => !r ? "That isn't a Rift stats file." : !r.changed ? "Nothing new: this device already has all of it." : r.full ? "There isn't enough space on this device to keep these games." : [r.added ? `${r.added} game${r.added === 1 ? "" : "s"} added` : "", r.updated ? `${r.updated} filled in` : "", r.removed ? `${r.removed} deleted on your other device` : "", r.dropped ? `the ${r.dropped} oldest left out to save space` : "", !r.added && !r.updated && !r.removed && !r.dropped ? "Mains and swaps updated" : ""].filter(Boolean).join(", ") + ".";
/* save to a file: the share sheet on phones (Save to Files, AirDrop), a save dialog in the desktop app, a download otherwise */
async function statsSave(){
  const text = JSON.stringify({ ...statsPack(), all: backupData().data }), name = `rift-stats-${new Date().toISOString().slice(0, 10)}.json`, H = window.riftHost;
  if (H && H.sync) { const r = await H.sync("saveAs", text).catch(() => ({ error: true })); if (r && r.ok) toast(`Saved ${r.name}. Open it in Rift on your other device.`); else if (r && r.error) toast("Rift couldn't write that file, so nothing was saved. Try another folder."); /* undefined: you closed the dialog */ return r && r.ok ? true : r && r.error ? false : undefined; }
  try { const f = new File([text], name, { type: "application/json" }); if (navigator.canShare && navigator.canShare({ files: [f] }) && matchMedia("(pointer:coarse)").matches) { await navigator.share({ files: [f], title: "Rift stats" }); return true; } } catch (e) { if (e && e.name === "AbortError") return; }
  const u = URL.createObjectURL(new Blob([text], { type: "application/json" })), a = document.createElement("a"); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
  toast("Saved. Open the file in Rift on your other device."); return true;
}
/* Add stats from a file: a real file box inside the button, so phones open their file picker too */
/* a file from Save to a file (or an older Rift's "Save my data" file) as stats this device can join */
function asStats(o){
  if (isStats(o)) return o;
  /* Rift 1.3.0's own stats file (kind "stats", deletions as "champion@time") */
  if (o && o.kind === "stats" && o.rift === 2 && Array.isArray(o.log)) { const gone = {}; for (const d of Array.isArray(o.deleted) ? o.deleted.slice(0, 3000) : []) { const m = /@(\d{1,14})$/.exec(String(d)); if (m) gone["t" + m[1]] = 1; } return { rift: "stats", v: 1, log: o.log, gone, saved: [], favs: Array.isArray(o.favs) ? o.favs : [], favsAt: 0, swaps: o.swaps || {}, swapsAt: 0 }; }
  if (o && o.rift === 1 && o.data && typeof o.data === "object") { const j = k => { try { return JSON.parse(o.data[k]); } catch { return undefined; } }; return { rift: "stats", v: 1, log: j("rcs.log") || [], gone: j("rcs.gone") || {}, saved: j("rcs.saved") || [], favs: j("rcs.favs") || [], favsAt: 0, swaps: j("rcs.swaps") || {}, swapsAt: 0 }; }
  return null;
}
function readFile(f, then){ if (!f) return; if (f.size > SYNC_MAX) { toast("That file is too big to be a Rift file."); return; } return f.text().then(t => { let o = null; try { o = JSON.parse(t); } catch {} then(o); }).catch(() => toast("Rift couldn't read that file.")); }
/* Add games from a file: joins it with what's here */
function statsOpen(f){ readFile(f, o => { if (o && o.rift === "stats" && o.v > 1) { toast("That file is from a newer Rift. Update Rift on this device, then add it again."); return; } const r = statsMerge(asStats(o)); toast(r ? mergeSay(r) : "That isn't a Rift file."); if (r && r.changed) { renderAll(); statsChanged(); if (infoOpen) renderInfo(); } }); }
/* Restore everything from a file: replaces this device's mains, builds, games and settings with the file's. The file is read first, then Settings
   asks with both numbers in front of you. What was here is kept in this window's own memory, so Undo restore works until Rift closes. A second restore keeps
   the first copy: Undo always goes back to what was here before the first one */
const UNDO_KEY = "rift.undo"; let restoreAsk = null; /* the file waiting for your answer: { data, n: its games, keep: is there room for an undo copy } */
const undoText = () => { try { return sessionStorage.getItem(UNDO_KEY); } catch { return null; } }, undoSet = t => { try { t == null ? sessionStorage.removeItem(UNDO_KEY) : sessionStorage.setItem(UNDO_KEY, t); return true; } catch { return false; } };
/* is there room to keep what's here now? Tried for real, then put back as it was */
const undoCopy = () => { try { const o = JSON.parse(undoText()); return o && o.data && typeof o.data === "object" ? o : null; } catch { return null; } };
const undoKeep = () => !!undoCopy() || undoSet(JSON.stringify({ ...backupData(), ...(store.full ? { disk: backupData(true).data } : {}) })); /* disk: what fits for sure, if the unsaved games don't */
const undoFits = () => { const was = undoText(), fits = undoKeep(); if (fits) undoSet(was); return fits; };
const showAsk = () => { infoOpen = true; renderInfo(); const b = document.querySelector('#info [data-sync="no"]'); if (b) { b.scrollIntoView({ block: "center" }); b.focus({ preventScroll: true }); } };
function statsRestore(f){ readFile(f, o => {
  const all = o && o.rift === "stats" && o.all && typeof o.all === "object" ? o.all : o && o.rift === 1 && o.data && typeof o.data === "object" ? o.data : null;
  if (!all || !Object.entries(all).some(([k, v]) => BK_KEY.test(k) && !BK_SKIP.includes(k) && typeof v === "string")) { toast("That file can't restore everything. Use Add games from a file instead."); return; }
  let l = []; try { l = cleanLog(JSON.parse(all["rcs.log"])); } catch {} restoreAsk = { data: all, n: l.length, keep: undoFits() }; showAsk(); }); }
const gamesN = n => n === 1 ? "1 game" : `${n} games`;
/* puts a file's data in place of what's here. exact: also removes everything the file doesn't have (used by Undo); otherwise only the games, mains, builds and swaps it lacks */
function putData(data, exact){
  const n = loadBackup(JSON.stringify({ rift: 1, data })); if (n < 1) return n;
  try { for (const k of Object.keys(localStorage)) if (!has(data, k) && (exact ? BK_KEY.test(k) && !BK_SKIP.includes(k) : SYNC_KEYS.has(k))) localStorage.removeItem(k); } catch {}
  /* what Rift has in memory follows at once, so a game saved before the page reloads joins the new data and never writes the old over it */
  const gone = goneLog; for (const f of Object.values(RELOAD)) f();
  /* games and builds deleted here that are back now: marked as brought back, or the sync folder would delete them again */
  const at = Date.now(); let back = false; for (const k of [...glog.flatMap(gameIds), ...savedB.map(s => "s" + s.t)]) if (gone[k] > 0) { goneLog[k] = -at; back = true; } if (back) store.set("rcs.gone", goneLog);
  return n;
}
/* a restore or its Undo turns the sync folder off, or the folder would change the data again as soon as Rift opens. True if it was on */
function syncDrop(){ if (!syncInfo.on) return false; syncInfo = { on: false }; clearTimeout(syncT); syncFine(); const H = window.riftHost; if (H && H.sync) H.sync("off").catch(() => {}); return true; }
const reopen = (say, off) => { toast(off ? `${say} Syncing with your folder is now off. You can turn it on again in Settings.` : `${say} Opening Rift with it.`, off); setTimeout(() => location.reload(), off ? 3500 : 900); }; /* longer when there is more to read */
function restoreYes(){
  const r = restoreAsk; if (!r) return; const was = undoText(), kept = undoKeep();
  if (!kept && r.keep) { r.keep = false; showAsk(); return; } /* the room went away since the question was asked: ask again, saying so */
  if (!kept) undoSet(null); const n = putData(r.data); restoreAsk = null;
  if (n < 1) { undoSet(was); toast(n === -1 ? "There isn't enough space on this device to load it. Nothing was changed." : "That file can't restore everything. Use Add games from a file instead."); renderInfo(); return; }
  reopen("Your file is restored.", syncDrop());
}
function restoreUndo(){
  const o = undoCopy(); let n = o ? putData(o.data, true) : 0; if (n === -1 && o.disk) n = putData(o.disk, true);
  if (n < 1) { toast(n === -1 ? "There isn't enough space on this device to put it back. Nothing was changed." : "Rift couldn't read the copy it kept. Nothing was changed."); return; }
  undoSet(null); reopen("Your old data is back.", syncDrop());
}
/* the question itself, or Undo restore after one, for the settings section */
const restoreHTML = () => restoreAsk ? `<div class="sync-ask" role="group" aria-labelledby="syncask"><p class="inf-d" id="syncask"><b>This file has ${gamesN(restoreAsk.n)}. This device has ${glog.length}. Replace them?</b> ${restoreAsk.keep ? "Your mains, saved builds and settings here are replaced too. You can undo it here in Settings until Rift closes." : "Your mains, saved builds and settings here are replaced too. There is no room to keep a copy of what is here now, so this can't be undone. Choose Save to a file first if you want to keep it."}${undoCopy() ? " Undo goes back to what was here before your first restore, without anything saved since." : ""}${syncInfo.on ? " Syncing with your folder is turned off." : ""}</p><div class="setrow"><button type="button" class="icon-btn gold" data-sync="yes">Replace</button><button type="button" class="icon-btn" data-sync="no" aria-describedby="syncask">Cancel</button></div></div>`
  : undoText() ? `<div class="sync-ask"><p class="inf-d">You restored this device from a file. What was here before is kept until Rift closes. Undo also drops anything saved since.</p><div class="setrow"><button type="button" class="icon-btn" data-sync="undo">Undo restore</button></div></div>` : "";
document.addEventListener("change", e => { const i = e.target; if (!i || !i.matches || !i.matches("input[data-syncfile]")) return; const f = i.files && i.files[0]; i.value = ""; if (i.dataset.syncfile === "all") statsRestore(f); else statsOpen(f); });
/* desktop: a folder you sync. Rift reads it when it starts, when another computer changes it, and writes it when your stats change */
let syncInfo = { on: false }, syncT = null, syncBusy = false, syncAgain = false, syncLast = 0, syncBad = false, syncRetry = null;
const SYNC_RETRY = 60e3;
/* the folder couldn't be read or written: say so once (and again if you press Sync now), show it in Settings, and try again in a minute */
function syncFail(byHand){ const first = !syncBad; syncBad = true; clearTimeout(syncRetry); syncRetry = setTimeout(() => syncNow(false), SYNC_RETRY); if (first || byHand) toast("Rift couldn't save to that folder. It tries again by itself."); if (infoOpen) renderInfo(); }
const syncFine = () => { syncBad = false; clearTimeout(syncRetry); };
async function syncNow(byHand){
  const H = window.riftHost; if (!H || !H.sync || !syncInfo.on || !CHAMPS.length || !A) return; if (syncBusy) { syncAgain = true; return; } syncBusy = true;
  try {
    const t = await H.sync("read").catch(() => ({ error: true })); if (!syncInfo.on) return; /* turned off while it was reading */
    /* locked, still downloading, or unreadable: leave the file alone and try again later */
    if (!t || t.error) { syncFail(byHand); return; }
    let o = null; if (typeof t === "string" && t.length <= SYNC_MAX) { try { o = JSON.parse(t); } catch {} }
    if (o && o.rift === "stats" && o.v !== 1) { if (byHand || !syncNow.newer) toast("Your sync folder was written by a newer Rift. Update Rift on this computer to keep syncing."); syncNow.newer = true; return; }
    if (o && o.kind === "stats" && o.rift === 2) o = asStats(o); /* written by Rift 1.3.0 on another computer: read it, then write the new kind */
    const r = isStats(o) ? statsMerge(o) : null; syncForeign = r ? r.foreign.slice(0, 2000) : []; if (r && r.changed) { renderAll(); if (r.added || r.removed) toast(mergeSay(r).replace(/\.$/, " from your sync folder.")); }
    if (!isStats(o) || fileBehind(o)) { const ok = await H.sync("write", JSON.stringify(statsPack())).catch(() => false); if (!syncInfo.on) return; if (!ok) { syncFail(byHand); return; } }
    syncFine(); syncLast = Date.now(); if (byHand) toast(r && r.changed ? mergeSay(r) : "Synced. Everything matches."); if (infoOpen) renderInfo();
  } finally { syncBusy = false; if (syncAgain) { syncAgain = false; syncSoon(); } }
}
const syncSoon = () => { clearTimeout(syncT); syncT = setTimeout(() => syncNow(false), 3000); };
/* after a merge from a file, the desktop folder gets the joined stats too */
const statsChanged = () => { if (syncInfo.on) syncSoon(); };
/* your first saved game or main: ask the browser not to clear Rift's data when the device runs low. Asked once each time Rift is open, and only if it hasn't agreed yet */
let keepAsked = false;
function keepData(){ if (keepAsked) return; keepAsked = true; try { const s = navigator.storage; if (s && s.persist) Promise.resolve(s.persisted ? s.persisted() : false).then(y => y || s.persist()).catch(() => {}); } catch {} }
/* the device ran out of room (store.full, set when a save fails): a line that stays on Stats until a game can be saved again */
const roomHTML = () => store.full ? `<div class="sync-ask room" role="status"><p class="inf-d"><b>This device has no room left for Rift, so new games and changes are not kept.</b> Save your games to a file first. Then free up space on this device, or delete some old games here.</p><div class="setrow"><button type="button" class="icon-btn" data-sync="save">Save to a file${ICON.send}</button></div></div>` : "";
store.hook = k => { if (k === "rcs.log") store.full = false; if (k === "rcs.log" && glog.length || k === "rcs.favs" && favs.size) keepData(); if (syncQuiet) return; if (k === "rcs.favs") { favsAt = Date.now(); syncQuiet = true; store.set("rcs.favsAt", favsAt); syncQuiet = false; } if (k === "rcs.swaps") { swapsAt = Date.now(); syncQuiet = true; store.set("rcs.swapsAt", swapsAt); syncQuiet = false; } if (SYNC_KEYS.has(k)) statsChanged(); };
async function syncPick(){ const H = window.riftHost; if (!H || !H.sync) return; const r = await H.sync("pick").catch(() => null); if (r) syncInfo = r; syncFine(); if (syncInfo.on) await syncNow(true); if (infoOpen) renderInfo(); }
async function syncOff(){ const H = window.riftHost; if (!H || !H.sync) return; syncInfo = (await H.sync("off").catch(() => null)) || { on: false }; syncFine(); toast("Rift stopped using the sync folder. Your stats stay on this computer and in the folder."); if (infoOpen) renderInfo(); }
/* the settings section: every device can save and open a file; the desktop app can also keep a sync folder */
function syncHTML(){
  const H = window.riftHost, ago = syncLast ? Math.round((Date.now() - syncLast) / 6e4) : null;
  return `<h2 class="inf-s">Your games on other devices</h2><p class="note" style="margin:0 0 10px">Your games, mains, saved builds and swaps are kept on this ${H ? "computer" : "device"} only. To have them on your phone or another computer too:</p>
    ${H && H.sync ? (syncInfo.on ? `<p class="inf-d sync-on">Syncing with the folder <b>${esc(syncInfo.name || "")}</b>${syncBad ? `. <b class="sync-bad">Rift couldn't save to that folder.</b> It tries again by itself. Check that the folder still exists and has room` : ago != null ? `, last synced ${ago < 1 ? "just now" : ago === 1 ? "a minute ago" : `${ago} minutes ago`}` : ""}.</p><div class="setrow"><button type="button" class="icon-btn" data-sync="now">Sync now</button><button type="button" class="icon-btn" data-sync="pick">Use another folder</button><button type="button" class="icon-btn" data-sync="off">Stop syncing</button></div>`
      : `<div class="setrow"><button type="button" class="icon-btn gold" data-sync="pick">Keep my games in a sync folder</button></div><p class="note" style="margin:0 0 10px">Choose a folder that OneDrive, Dropbox, iCloud Drive or Google Drive already syncs. Every computer with Rift pointed at that folder shares the same games, and new ones join in by themselves.</p>`) : ""}
    <div class="setrow"><button type="button" class="icon-btn" data-sync="save">Save to a file${ICON.send}</button><label class="icon-btn sync-file">Add games from a file<input type="file" accept="application/json,.json" data-syncfile></label><label class="icon-btn sync-file sync-all"><span>Restore everything from a file</span><input type="file" accept="application/json,.json" data-syncfile="all"></label></div>${restoreHTML()}
    <p class="note" style="margin:0 0 18px">Open the saved file in Rift on your other device. <b>Add games from a file</b> keeps what's there: games from both devices are kept and the same match counts once, a game you delete on one device is deleted on all of them, and mains and item swaps follow the device you changed them on last. <b>Restore everything</b> replaces that device's mains, builds, games and settings with the file's.</p>`;
}
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-sync]"); if (!b) return; e.preventDefault(); const a = b.dataset.sync;
  if (a === "save") statsSave(); else if (a === "pick") syncPick(); else if (a === "off") syncOff(); else if (a === "now") syncNow(true); else if (a === "yes") restoreYes(); else if (a === "no") { restoreAsk = null; renderInfo(); const x = document.querySelector("#info .sync-all input"); if (x) x.focus({ preventScroll: true }); } else if (a === "undo") restoreUndo(); });
/* Rift open in two tabs: when the other one saves, this one reads the change straight away (each list through its own clean function), so its next
   save doesn't write old data over it. Only reads here, never saves, so two tabs can't answer each other forever */
const RELOAD = {
  "rcs.log": () => { glog = cleanLog(store.get("rcs.log", [])); }, "rcs.gone": () => { goneLog = cleanGone(store.get("rcs.gone", {})); }, "rcs.saved": () => { savedB = cleanSaved(store.get("rcs.saved", [])); },
  "rcs.favs": () => { favs = new Set([].concat(store.get("rcs.favs", [])).filter(x => typeof x === "string" && (!CHAMPS.length || byId[x]))); }, "rcs.swaps": () => { mySwaps = CHAMPS.length && A && A.itemMeta ? cleanSwaps(store.get("rcs.swaps", {})) : store.get("rcs.swaps", {}); },
  "rcs.favsAt": () => { favsAt = Number(store.get("rcs.favsAt", 0)) || 0; }, "rcs.swapsAt": () => { swapsAt = Number(store.get("rcs.swapsAt", 0)) || 0; } };
let tabT = null;
addEventListener("storage", e => {
  if (e.storageArea && e.storageArea !== localStorage || e.key !== null && !has(RELOAD, e.key)) return; for (const k of e.key === null ? Object.keys(RELOAD) : [e.key]) RELOAD[k](); /* no key: everything was cleared */
  /* one redraw for everything that came in together, with the open champion kept at its place */
  clearTimeout(tabT); tabT = setTimeout(() => { if (!CHAMPS.length) return; bestCache.clear(); const w = document.getElementById("panelWrap"), y = w ? w.scrollTop : 0; renderAll(); if (w) w.scrollTop = y; if (infoOpen) renderInfo(); }, 60);
});
/* desktop: start syncing once the data is in, and again whenever another computer changes the file */
if (window.riftHost && window.riftHost.sync) {
  const H = window.riftHost; H.onSync && H.onSync(m => { if (m && m.changed) syncNow(false); });
  const t = setInterval(() => { if (!CHAMPS.length || !A || !A.itemMeta) return; clearInterval(t); H.sync("info").then(r => { if (r) syncInfo = r; if (syncInfo.on) syncNow(false); }).catch(() => {}); }, 150);
}
