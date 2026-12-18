/* A made-up match in the shape League's feed uses. Your own line has a scoreboard that grows with the clock */
module.exports = ({ time = 30, result = null, map = 11, items = [], me = 3, mode = "CLASSIC", gold = 0, foeItems = {} } = {}) => { /* foeItems: player index -> item ids */
  const T = [["Garen", "Garen", "TOP"], ["LeeSin", "Lee Sin", "JUNGLE"], ["Ahri", "Ahri", "MIDDLE"], ["MissFortune", "Miss Fortune", "BOTTOM"], ["Soraka", "Soraka", "UTILITY"], ["Aatrox", "Aatrox", "TOP"], ["Sejuani", "Sejuani", "JUNGLE"], ["Orianna", "Orianna", "MIDDLE"], ["Jinx", "Jinx", "BOTTOM"], ["Thresh", "Thresh", "UTILITY"]];
  const m = Math.floor(time / 60), mine = `Secret${me}`;
  const scores = i => i === me ? { kills: Math.floor(m / 4), deaths: Math.floor(m / 8), assists: Math.floor(m / 3), creepScore: m * 7, wardScore: m * .9 } : { kills: 1, deaths: 1, assists: 1, creepScore: 10, wardScore: 1 };
  const ev = [{ EventID: 0, EventName: "GameStart", EventTime: 0 }];
  if (time > 300) ev.push({ EventID: 1, EventName: "FirstBlood", EventTime: 240, Recipient: mine }, { EventID: 2, EventName: "ChampionKill", EventTime: 240, KillerName: mine, VictimName: "Secret8", Assisters: [] });
  if (time > 900) ev.push({ EventID: 3, EventName: "Multikill", EventTime: 800, KillerName: mine, KillStreak: 2 }, { EventID: 4, EventName: "DragonKill", EventTime: 850, KillerName: mine, DragonType: "Fire", Stolen: "False" });
  if (result) ev.push({ EventID: 9, EventName: "GameEnd", EventTime: time, Result: result });
  return { activePlayer: { riotId: `${mine}#NA1`, summonerName: mine, currentGold: gold }, allPlayers: T.map(([id, n, pos], i) => ({ championName: n, rawChampionName: "game_character_displayname_" + id, position: pos, team: i < 5 ? "ORDER" : "CHAOS", riotId: `Secret${i}#NA1`, summonerName: `Secret${i}`, level: i === me ? Math.min(18, 1 + Math.floor(m / 2)) : 1, items: (i === me ? items : foeItems[i] || []).map((itemID, slot) => ({ itemID, slot, count: 1 })), scores: scores(i) })), events: { Events: ev }, gameData: { gameMode: mode, gameTime: time, mapNumber: map, mapName: "Map" + map } };
};
