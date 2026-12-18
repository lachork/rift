/* After a match: the damage numbers from the League client's end-of-game screen. The live game feed doesn't carry damage; the client does.
   Rules it keeps: only the League client on this computer (127.0.0.1), only reading, only the end-of-game numbers, only right after a match you
   played with "Fill in my games automatically" on. The client's own lock file says which port and password it uses this time. */
const https = require("https"), fs = require("fs");
/* where League keeps its lock file while the client is open */
function places(){
  const home = require("os").homedir();
  if (process.platform === "darwin") return ["/Applications/League of Legends.app/Contents/LoL/lockfile", home + "/Applications/League of Legends.app/Contents/LoL/lockfile"];
  if (process.platform !== "win32") return [];
  const out = [];
  /* where the Riot Client says League is installed (a custom folder included) */
  try { const y = fs.readFileSync("C:/ProgramData/Riot Games/Metadata/league_of_legends.live/league_of_legends.live.product_settings.yaml", "utf8"), m = y.match(/product_install_full_path:\s*"?([^"\r\n]+)"?/); if (m) out.push(m[1].trim().replace(/[\\/]+$/, "") + "/lockfile"); } catch {}
  for (const d of "CDEFG") for (const p of ["Riot Games/League of Legends", "Program Files/Riot Games/League of Legends", "Program Files (x86)/Riot Games/League of Legends", "Games/Riot Games/League of Legends", "Games/League of Legends"]) out.push(`${d}:/${p}/lockfile`);
  return out;
}
/* LeagueClient:pid:port:password:https */
function lock(list){
  for (const f of list) { try { const [, , port, pw, proto] = fs.readFileSync(f, "utf8").trim().split(":"); if (+port > 0 && +port < 65536 && pw && proto === "https") return { port: +port, pw }; } catch {} }
  return null;
}
function get(l, p){
  return new Promise((ok, no) => {
    const q = https.get({ host: "127.0.0.1", port: l.port, path: p, auth: "riot:" + l.pw, rejectUnauthorized: false, timeout: 3000, headers: { accept: "application/json" } }, r => { let n = 0; const b = []; r.on("data", d => { n += d.length; if (n > 2e6) { q.destroy(new Error("too big")); return; } b.push(d); }); r.on("end", () => r.statusCode === 200 ? ok(Buffer.concat(b).toString("utf8")) : no(new Error("status " + r.statusCode))); r.on("error", no); });
    q.on("timeout", () => q.destroy(new Error("slow"))); q.on("error", no);
  });
}
/* the end-of-game block, cut down to your own numbers and your share of your team's damage. null if it isn't this match */
function pick(j, len, kda){
  const L = j && j.localPlayer, S = L && L.stats; if (!S || typeof S !== "object") return null;
  const gl = Number(j.gameLength) || 0; if (len && gl && Math.abs(gl - len) > 150) return null; /* an older match's screen */
  /* the screen has to show the same kills, deaths and assists as the match that just ended */
  if (kda && ["CHAMPIONS_KILLED", "NUM_DEATHS", "ASSISTS"].every(k => k in S) && (Number(S.CHAMPIONS_KILLED) !== kda.k || Number(S.NUM_DEATHS) !== kda.d || Number(S.ASSISTS) !== kda.a)) return null;
  const n = k => { const v = Number(S[k]); return Number.isFinite(v) && v >= 0 ? Math.round(Math.min(v, 1e7)) : 0; };
  const out = { dmg: n("TOTAL_DAMAGE_DEALT_TO_CHAMPIONS"), dmgP: n("PHYSICAL_DAMAGE_DEALT_TO_CHAMPIONS"), dmgM: n("MAGIC_DAMAGE_DEALT_TO_CHAMPIONS"), dmgT: n("TOTAL_DAMAGE_TAKEN"), mit: n("TOTAL_DAMAGE_SELF_MITIGATED"), heal: n("TOTAL_HEAL"), gold: n("GOLD_EARNED"), vis: n("VISION_SCORE"), cc: n("TIME_CCING_OTHERS"), obj: n("TOTAL_DAMAGE_DEALT_TO_OBJECTIVES"), len: Math.round(gl) };
  if (!out.dmg && !out.gold) return null; const gid = Number(j.gameId); if (Number.isFinite(gid) && gid > 0) out.gid = gid;
  const team = (Array.isArray(j.teams) ? j.teams : []).find(t => t && t.isPlayerTeam), sum = team && Array.isArray(team.players) ? team.players.reduce((t, p) => t + (Number(p && p.stats && p.stats.TOTAL_DAMAGE_DEALT_TO_CHAMPIONS) || 0), 0) : 0;
  if (sum >= out.dmg && out.dmg) out.share = Math.round(out.dmg / sum * 100);
  return out;
}
/* keeps looking: the screen appears once the game window closes */
const used = new Set(); /* an end-of-game screen belongs to one match */
async function eog({ len = 0, kda = null, files = places(), tries = 120, every = 5000 } = {}){ /* about 10 minutes: staying on the victory screen still gets its numbers */
  for (let i = 0; i < tries; i++) {
    const l = lock(files);
    if (l) { try { const s = pick(JSON.parse(await get(l, "/lol-end-of-game/v1/eog-stats-block")), len, kda); if (s && !(s.gid && used.has(s.gid))) { if (s.gid) used.add(s.gid); return s; } } catch {} }
    await new Promise(r => setTimeout(r, every));
  }
  return null;
}
/* champion select: both teams' champion numbers and your lane, read from the client while you pick. Nothing else (no names) */
function draftOf(j){
  if (!j || typeof j !== "object" || !Array.isArray(j.myTeam)) return null; const num = v => { const n = Number(v); return Number.isInteger(n) && n > 0 && n < 10000 ? n : 0; };
  const me = j.myTeam.find(p => p && p.cellId === j.localPlayerCellId) || {}, lane = String(me.assignedPosition || "").toLowerCase().slice(0, 10);
  return { me: num(me.championId) || num(me.championPickIntent), lane, mine: j.myTeam.filter(p => p && p !== me).map(p => num(p.championId)).filter(Boolean).slice(0, 4), theirs: (Array.isArray(j.theirTeam) ? j.theirTeam : []).map(p => num(p && p.championId)).filter(Boolean).slice(0, 5) };
}
async function draft(files = places()){ const l = lock(files); if (!l) return null; try { return draftOf(JSON.parse(await get(l, "/lol-champ-select/v1/session"))); } catch { return null; } }
module.exports = { eog, pick, lock, places, draft, draftOf, get };
