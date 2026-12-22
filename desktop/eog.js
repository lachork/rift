/* After a match: the damage numbers from the League client's end-of-game screen. The live game feed doesn't carry damage; the client does.
   Rules it keeps: only the League client on this computer (127.0.0.1), only reading, only the end-of-game numbers, only right after a match you
   played with Auto-record games on. The client's own lock file says which port and password it uses this time. */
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
/* champion select: who is picked, hovered and banned on both teams, your lane, and whether it's your turn. Champion numbers and lanes only (no names).
   me, lane, mine, theirs: what fills the In game tab. The rest is for ranked drafts:
   phase  "planning" | "ban" | "pick" | "final" | null     turn  "ban" | "pick" when League is waiting for you, otherwise null     q  the queue's number
   bans   { mine: [champion], theirs: [champion] }
   picks  { mine: [{ ch, lane, me }], theirs: [{ ch, lane }] }: locked in      hovers  [{ ch, lane, me }]: your team, shown but not locked in
   skip: League passes through here without showing a champion select (Swiftplay may)
   Everything is optional in League's answer. What League hides (their hovers, everything of theirs in a mode without a pick screen) is left out here too. */
const champ = v => { const n = Number(v); return Number.isInteger(n) && n > 0 && n < 10000 ? n : 0; }, laneIn = v => { const l = LANE[String(v || "").toUpperCase()]; return l || ""; }, arr = v => Array.isArray(v) ? v.filter(x => x && typeof x === "object") : [];
function draftOf(j){
  if (!j || typeof j !== "object" || !Array.isArray(j.myTeam)) return null;
  const M = arr(j.myTeam), T = j.skipChampionSelect === true ? [] : arr(j.theirTeam), me = M.find(p => p.cellId === j.localPlayerCellId) || {}, lane = String(me.assignedPosition || "").toLowerCase().slice(0, 10);
  const acts = (Array.isArray(j.actions) ? j.actions : []).flatMap(x => Array.isArray(x) ? arr(x) : arr([x])), pickOf = p => acts.filter(a => a.type === "pick" && a.actorCellId === p.cellId), locked = p => { const l = pickOf(p); return !l.length || l.some(a => a.completed === true); };
  const now = acts.filter(a => a.isInProgress === true && a.completed !== true), turn = (now.find(a => a.actorCellId === j.localPlayerCellId && (a.type === "ban" || a.type === "pick")) || {}).type || null;
  const ph = String((j.timer && j.timer.phase) || "").toUpperCase(), phase = ph === "PLANNING" ? "planning" : ph === "BAN_PICK" ? (now.some(a => a.type === "ban") ? "ban" : "pick") : ph === "FINALIZATION" || ph === "GAME_STARTING" ? "final" : null;
  const B = j.bans && typeof j.bans === "object" ? j.bans : {}, bans = (k, ally) => { const l = (Array.isArray(B[k]) ? B[k] : []).map(champ).filter(Boolean); return [...new Set(l.length ? l : acts.filter(a => a.type === "ban" && a.completed === true && (a.isAllyAction === true) === ally).map(a => champ(a.championId)).filter(Boolean))].slice(0, 5); };
  const one = (p, ch) => ({ ch, lane: laneIn(p.assignedPosition), ...(p === me ? { me: true } : {}) }), theirs = T.filter(locked).map(p => ({ ch: champ(p.championId), lane: laneIn(p.assignedPosition) })).filter(x => x.ch).slice(0, 5);
  return { me: champ(me.championId) || champ(me.championPickIntent), lane, mine: M.filter(p => p !== me).map(p => champ(p.championId)).filter(Boolean).slice(0, 4), theirs: theirs.map(x => x.ch),
    phase, turn, skip: j.skipChampionSelect === true, q: Math.max(0, Math.min(1e5, Math.round(Number(j.queueId) || 0))), bans: { mine: bans("myTeamBans", true), theirs: bans("theirTeamBans", false) },
    picks: { mine: M.filter(p => locked(p) && champ(p.championId)).map(p => one(p, champ(p.championId))).slice(0, 5), theirs }, hovers: M.filter(p => !(locked(p) && champ(p.championId))).map(p => one(p, champ(p.championId) || champ(p.championPickIntent))).filter(x => x.ch).slice(0, 5) };
}
/* Past matches from the client's match history (the last 20), for games played before auto-record was on or on another computer.
   Kept: Summoner's Rift games against players that lasted 5 minutes or more. Cut down to champion numbers, lanes, the result, your
   numbers and final items, and your share of your team's damage. No names, no accounts, nothing about other players but their champion and lane. */
const LANE = { TOP: "Top", JUNGLE: "Jungle", MIDDLE: "Mid", MID: "Mid", BOTTOM: "Bot", BOT: "Bot", UTILITY: "Support", SUPPORT: "Support" };
function laneOf(p){
  const pos = String(p.teamPosition || p.individualPosition || "").toUpperCase(); if (LANE[pos]) return LANE[pos];
  const t = p.timeline || {}, lane = String(t.lane || "").toUpperCase(), role = String(t.role || "").toUpperCase();
  if (lane === "BOTTOM" || lane === "BOT") return role === "DUO_SUPPORT" ? "Support" : "Bot";
  return LANE[lane] || "";
}
const okGame = g => g && typeof g === "object" && Number(g.mapId) === 11 && String(g.gameType || "MATCHED_GAME") === "MATCHED_GAME" && !(Number(g.queueId) >= 800 && Number(g.queueId) < 900) && !/^(TUTORIAL|PRACTICETOOL|URF|ARURF|ONEFORALL|ULTBOOK|DOOMBOTS|NEXUSBLITZ|ARAM|CHERRY|STRAWBERRY|KIWI|BRAWL)/i.test(String(g.gameMode || "")) && Number(g.gameDuration) >= 300 && Number(g.gameId) > 0;
function gameOf(full, myPid){
  if (!okGame(full) || !Array.isArray(full.participants)) return null;
  const num = (v, mx) => { const n = Number(v); return Number.isFinite(n) && n >= 0 && n <= mx ? Math.round(n * 10) / 10 : undefined; }, ch = v => { const n = Number(v); return Number.isInteger(n) && n > 0 && n < 10000 ? n : 0; };
  const P = full.participants.filter(p => p && typeof p === "object" && p.stats && typeof p.stats === "object"), me = P.find(p => Number(p.participantId) === Number(myPid)); if (!me || !ch(me.championId)) return null;
  const S = me.stats, mates = P.filter(p => p !== me && p.teamId === me.teamId), foes = P.filter(p => p.teamId !== me.teamId);
  const tk = [me, ...mates].reduce((t, p) => t + (Number(p.stats.kills) || 0), 0), td = [me, ...mates].reduce((t, p) => t + (Number(p.stats.totalDamageDealtToChampions) || 0), 0), dmg = Number(S.totalDamageDealtToChampions) || 0;
  const st = { gid: Number(full.gameId), k: num(S.kills, 99), d: num(S.deaths, 99), a: num(S.assists, 99), cs: num((Number(S.totalMinionsKilled) || 0) + (Number(S.neutralMinionsKilled) || 0), 2000), w: num(S.visionScore, 500), vis: num(S.visionScore, 500), lv: num(S.champLevel, 20), tk: num(tk, 300),
    fb: S.firstBloodKill ? 1 : 0, mk: num(S.largestMultiKill, 5), tw: num(S.turretKills, 11), dmg: num(dmg, 1e6), dmgP: num(S.physicalDamageDealtToChampions, 1e6), dmgM: num(S.magicDamageDealtToChampions, 1e6), dmgT: num(S.totalDamageTaken, 1e6), mit: num(S.damageSelfMitigated, 1e6), heal: num(S.totalHeal, 1e6), gold: num(S.goldEarned, 1e5), cc: num(S.timeCCingOthers, 1e4), obj: num(S.damageDealtToObjectives, 1e6), len: num(full.gameDuration, 7200) };
  if (td >= dmg && dmg > 0) st.share = Math.round(dmg / td * 100);
  for (const k of Object.keys(st)) if (st[k] === undefined) delete st[k];
  const items = [0, 1, 2, 3, 4, 5, 6].map(i => ch(S["item" + i])).filter(Boolean);
  const end = Number(full.gameCreation) + Number(full.gameDuration) * 1000;
  return { gid: Number(full.gameId), end: Number.isFinite(end) && end > 0 ? end : 0, len: Math.round(Number(full.gameDuration)), q: ch(full.queueId), win: !!S.win, me: { ch: ch(me.championId), lane: laneOf(me), items }, st,
    mine: mates.map(p => ({ ch: ch(p.championId), lane: laneOf(p) })).filter(x => x.ch).slice(0, 4), theirs: foes.map(p => ({ ch: ch(p.championId), lane: laneOf(p) })).filter(x => x.ch).slice(0, 5) };
}
/* skip: game numbers Rift already has, so only new ones are read in full */
async function history({ files = places(), skip = [], count = 20 } = {}){
  const l = lock(files); if (!l) return { ok: false, why: "client" };
  let list; try { const j = JSON.parse(await get(l, `/lol-match-history/v1/products/lol/current-summoner/matches?begIndex=0&endIndex=${Math.max(1, Math.min(20, count))}`)); list = j && j.games && Array.isArray(j.games.games) ? j.games.games : null; } catch { return { ok: false, why: "client" }; }
  if (!list) return { ok: false, why: "client" };
  const have = new Set((Array.isArray(skip) ? skip : []).map(Number)), out = [];
  for (const s of list.slice(0, 20)) {
    if (!okGame(s) || have.has(Number(s.gameId))) continue; const pid = s.participants && s.participants[0] && s.participants[0].participantId; if (!pid) continue;
    try { const g = gameOf(JSON.parse(await get(l, `/lol-match-history/v1/games/${Number(s.gameId)}`)), pid); if (g) out.push(g); } catch {}
  }
  return { ok: true, games: out, seen: list.length };
}
module.exports = { eog, pick, lock, places, get, champ, laneIn, arr, draftOf, history, gameOf, okGame, laneOf };
