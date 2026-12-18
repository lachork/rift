/* Your past games, from the match history the League client already keeps on this computer.
   Same rules as eog.js: only the League client on 127.0.0.1, only reading, using the port and password from its own lock file.
   What leaves this file for the page: for each of your recent Summoner's Rift games, your champion, lane, result, scoreboard, final items,
   length, both teams' champions, your lane opponent and your share of your team's damage. Other players' names and IDs never do. */
const { lock, places, get } = require("./eog");
const LANE = { TOP: "Top", JUNGLE: "Jungle", MIDDLE: "Mid", MID: "Mid", BOTTOM: "Bot", BOT: "Bot" };
/* Co-op vs AI and tutorial queues; and Summoner's Rift modes that aren't normal play */
const BOT_Q = new Set([31, 32, 33, 800, 810, 820, 830, 840, 850, 870, 880, 890, 2000, 2010, 2020]), SKIP_MODE = new Set(["ARAM", "CHERRY", "PRACTICETOOL", "TUTORIAL", "ULTBOOK", "URF", "ARURF", "ONEFORALL", "NEXUSBLITZ", "STRAWBERRY"]);
const OK_MODE = new Set(["CLASSIC", "SWIFTPLAY"]); /* normal, ranked and Swiftplay on Summoner's Rift; Doom Bots, All Random and other rotating modes are left out */
const num = (v, max) => { const n = Number(v); return Number.isFinite(n) && n >= 0 && n <= max ? Math.round(n) : null; };
/* one game's details, cut down to what Rift keeps. null when it isn't a game Rift counts, or it doesn't look like a real reply */
function cut(j, puuid, accountId){
  if (!j || typeof j !== "object" || !Array.isArray(j.participants) || !Array.isArray(j.participantIdentities)) return null;
  const gid = num(j.gameId, 1e13), len = num(j.gameDuration, 1e5), t = num(j.gameCreation, 1e14);
  if (!gid || !t || Number(j.mapId) !== 11 || SKIP_MODE.has(String(j.gameMode || "").toUpperCase()) || !OK_MODE.has(String(j.gameMode || "CLASSIC").toUpperCase()) || /CUSTOM|TUTORIAL/i.test(String(j.gameType || "")) || BOT_Q.has(Number(j.queueId))) return null;
  if (!len || len < 300) return null; /* a remake */
  const idn = j.participantIdentities.find(x => x && x.player && ((puuid && x.player.puuid === puuid) || (accountId && Number(x.player.accountId) === Number(accountId) && Number(accountId) > 0)));
  const me = idn && j.participants.find(p => p && p.participantId === idn.participantId); if (!me || !me.stats) return null;
  const S = me.stats, champ = num(me.championId, 1e4); if (!champ) return null;
  const lane = p => { const tl = p && p.timeline || {}, L = String(tl.lane || "").toUpperCase(), R = String(tl.role || "").toUpperCase(); if (L === "BOTTOM" || L === "BOT") return R.includes("SUPPORT") ? "Support" : "Bot"; return LANE[L] || null; };
  const mine = j.participants.filter(p => p && p.teamId === me.teamId && p !== me), theirs = j.participants.filter(p => p && p.teamId !== me.teamId);
  const pos = lane(me), opp = pos ? theirs.find(p => lane(p) === pos) : null, items = [0, 1, 2, 3, 4, 5].map(i => num(S["item" + i], 1e6)).filter(Boolean);
  const dmg = num(S.totalDamageDealtToChampions, 1e6), team = [me, ...mine].reduce((s, p) => s + (num(p.stats && p.stats.totalDamageDealtToChampions, 1e6) || 0), 0);
  const st = { gid, k: num(S.kills, 99), d: num(S.deaths, 99), a: num(S.assists, 99), cs: (num(S.totalMinionsKilled, 2000) || 0) + (num(S.neutralMinionsKilled, 2000) || 0), len, vis: num(S.visionScore, 500), dmg, gold: num(S.goldEarned, 1e5), lv: num(S.champLevel, 20) };
  if (dmg && team >= dmg) st.share = Math.round(dmg / team * 100);
  if (st.k == null || st.d == null || st.a == null) return null;
  return { gid, t, win: S.win === true, champ, pos, opp: opp ? num(opp.championId, 1e4) : null, team: mine.map(p => num(p.championId, 1e4)).filter(Boolean).slice(0, 4), foes: theirs.map(p => num(p.championId, 1e4)).filter(Boolean).slice(0, 5), items, st };
}
/* your recent games, newest first, skipping the ones Rift already has (known: game IDs). At most `max` details are read */
async function history({ files = places(), known = [], max = 50, getter = get } = {}){
  const l = lock(files); if (!l) return { ok: false, why: "client" };
  let me; try { me = JSON.parse(await getter(l, "/lol-summoner/v1/current-summoner")); } catch { return { ok: false, why: "client" }; }
  const puuid = me && typeof me.puuid === "string" ? me.puuid : null, accountId = me && me.accountId; if (!puuid && !accountId) return { ok: false, why: "client" };
  let list; try { list = JSON.parse(await getter(l, "/lol-match-history/v1/products/lol/current-summoner/matches?begIndex=0&endIndex=49")); } catch { return { ok: false, why: "history" }; }
  const games = list && list.games && Array.isArray(list.games.games) ? list.games.games.slice(0, 60) : [], have = new Set(known.map(Number)), out = []; let seen = 0, skipped = 0;
  for (const g of games) { const gid = num(g && g.gameId, 1e13); if (!gid) continue; seen++; if (have.has(gid)) { skipped++; continue; } if (out.length >= max) break;
    try { const x = cut(JSON.parse(await getter(l, "/lol-match-history/v1/games/" + gid)), puuid, accountId); if (x) out.push(x); } catch {} }
  return { ok: true, games: out, seen, skipped };
}
module.exports = { history, cut, BOT_Q };
