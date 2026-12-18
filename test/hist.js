/* A pretend League client match history, shaped like /lol-match-history/v1 (summary list and one full game), for the tests.
   Names are included on purpose, so the tests can check Rift drops them. */
const CH = { Jinx: 222, Caitlyn: 51, Thresh: 412, Garen: 86, LeeSin: 64, Ahri: 103, Malphite: 54, Vi: 254, Orianna: 61, Lulu: 117 };
const MINE = [["Malphite", "TOP", "SOLO"], ["Vi", "JUNGLE", "NONE"], ["Orianna", "MIDDLE", "SOLO"], ["Lulu", "BOTTOM", "DUO_SUPPORT"]];
const THEIRS = [["Garen", "TOP", "SOLO"], ["LeeSin", "JUNGLE", "NONE"], ["Ahri", "MIDDLE", "SOLO"], ["Caitlyn", "BOTTOM", "DUO_CARRY"], ["Thresh", "BOTTOM", "DUO_SUPPORT"]];
const stats = (o = {}) => ({ win: false, kills: 2, deaths: 3, assists: 4, totalMinionsKilled: 150, neutralMinionsKilled: 10, visionScore: 20, champLevel: 15, goldEarned: 11000, totalDamageDealtToChampions: 15000, physicalDamageDealtToChampions: 14000, magicDamageDealtToChampions: 1000, totalDamageTaken: 20000, damageSelfMitigated: 8000, totalHeal: 3000, timeCCingOthers: 10, damageDealtToObjectives: 5000, largestMultiKill: 1, firstBloodKill: false, turretKills: 1, item0: 0, item1: 0, item2: 0, item3: 0, item4: 0, item5: 0, item6: 3340, ...o });
/* one full game: you're participant 4 (Jinx bot) unless told otherwise */
function game({ id = 7001, when = Date.UTC(2026, 11, 10, 18), len = 1800, mapId = 11, queueId = 420, gameMode = "CLASSIC", gameType = "MATCHED_GAME", me = "Jinx", win = true, k = 9, d = 2, a = 7, items = [3031, 3006, 6672, 1055] } = {}) {
  const P = [], I = []; let pid = 1;
  for (const [n, lane, role] of MINE) { P.push({ participantId: pid, teamId: 100, championId: CH[n], timeline: { lane, role }, stats: stats({ win, kills: 3 }) }); I.push({ participantId: pid, player: { gameName: "Ally" + pid, summonerName: "Ally" + pid, puuid: "p" + pid } }); pid++; }
  P.splice(3, 0, { participantId: 99, teamId: 100, championId: CH[me], timeline: { lane: "BOTTOM", role: "DUO_CARRY" }, stats: stats({ win, kills: k, deaths: d, assists: a, totalDamageDealtToChampions: 30000, ...Object.fromEntries(items.map((x, i) => ["item" + i, x])) }) });
  I.push({ participantId: 99, player: { gameName: "MyName", summonerName: "MyName", puuid: "me" } });
  for (const [n, lane, role] of THEIRS) { P.push({ participantId: pid, teamId: 200, championId: CH[n], timeline: { lane, role }, stats: stats({ win: !win }) }); I.push({ participantId: pid, player: { gameName: "Foe" + pid, summonerName: "Foe" + pid, puuid: "q" + pid } }); pid++; }
  return { gameId: id, gameCreation: when, gameDuration: len, mapId, queueId, gameMode, gameType, participants: P, participantIdentities: I, teams: [{ teamId: 100, win: win ? "Win" : "Fail" }, { teamId: 200, win: win ? "Fail" : "Win" }] };
}
/* the summary list: only your own participant, like the client */
const list = games => ({ games: { games: games.map(g => ({ ...g, participants: g.participants.filter(p => p.participantId === 99), participantIdentities: g.participantIdentities.filter(p => p.participantId === 99) })) } });
module.exports = { game, list, CH };
