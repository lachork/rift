/* A stand-in League client match history for the tests: what /lol-match-history returns, with real-looking names that must never leave */
const ME = "puuid-me";
function game(gid, { champ = 103, map = 11, mode = "CLASSIC", type = "MATCHED_GAME", queue = 420, len = 1800, win = true, lane = "MIDDLE", role = "SOLO", t = 1765000000000 } = {}){
  const p = (id, team, champion, ln, rl, k = 2, dmg = 10000) => ({ participantId: id, teamId: team, championId: champion, timeline: { lane: ln, role: rl }, stats: { win: team === 100 ? win : !win, kills: k, deaths: 3, assists: 5, totalMinionsKilled: 180, neutralMinionsKilled: 12, visionScore: 22, totalDamageDealtToChampions: dmg, goldEarned: 12000, champLevel: 16, item0: 3100, item1: 6655, item2: 3020, item3: 3157, item4: 0, item5: 0, item6: 3340 } });
  const blue = [p(1, 100, champ, lane, role, 7, 25000), p(2, 100, 64, "JUNGLE", "NONE"), p(3, 100, 86, "TOP", "SOLO"), p(4, 100, 222, "BOTTOM", "CARRY"), p(5, 100, 412, "BOTTOM", "SUPPORT")];
  const red = [p(6, 200, 238, "MIDDLE", "SOLO"), p(7, 200, 254, "JUNGLE", "NONE"), p(8, 200, 122, "TOP", "SOLO"), p(9, 200, 51, "BOTTOM", "CARRY"), p(10, 200, 89, "BOTTOM", "SUPPORT")];
  return { gameId: gid, mapId: map, gameMode: mode, gameType: type, queueId: queue, gameDuration: len, gameCreation: t + gid, participants: [...blue, ...red],
    participantIdentities: [...blue, ...red].map((x, i) => ({ participantId: x.participantId, player: { puuid: i === 0 ? ME : "puuid-" + i, summonerName: "SecretName" + i, gameName: "Secret" + i, tagLine: "NA1", accountId: 1000 + i } })) };
}
const GAMES = { 1: game(1), 2: game(2, { mode: "SWIFTPLAY", queue: 480, win: false }), 3: game(3, { queue: 870 }), 4: game(4, { map: 12, mode: "ARAM", queue: 450 }), 5: game(5, { mode: "CHERRY", map: 30, queue: 1700 }), 6: game(6, { len: 200 }), 7: game(7, { type: "CUSTOM_GAME", queue: 0 }), 8: game(8, { champ: 222, lane: "BOTTOM", role: "CARRY" }) };
const LIST = { games: { games: Object.keys(GAMES).map(Number).concat(99).map(gameId => ({ gameId })) } }; /* 99 answers with garbage */
function route(url){
  if (url === "/lol-summoner/v1/current-summoner") return { puuid: ME, accountId: 1000, displayName: "SecretName0" };
  if (url.startsWith("/lol-match-history/v1/products/lol/current-summoner/matches")) return LIST;
  const m = url.match(/^\/lol-match-history\/v1\/games\/(\d+)$/); if (m) return m[1] === "99" ? "{not json" : GAMES[m[1]] || null;
  return null;
}
module.exports = { route, GAMES, ME };
