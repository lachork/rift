/* The local part: reads League's Live Client Data feed, which the game itself runs on this computer (127.0.0.1:2999) during a match.
   Rules it keeps: only that address, only reading, only while you've switched it on, and only what the scoreboard already shows you.
   Other players' names are dropped here and never reach the rest of Rift. */
const https = require("https");
const agent = new https.Agent({ keepAlive: true, maxSockets: 1 });
/* League signs this feed with its own certificate, which no computer trusts by default. Skipping that check is safe only because the address is this computer. */
function ask(opt) { return new Promise((ok, no) => { const q = https.get({ host: "127.0.0.1", port: 2999, path: "/liveclientdata/allgamedata", rejectUnauthorized: false, agent, timeout: 2500, ...opt }, r => { let n = 0; const l = []; r.on("data", d => { n += d.length; if (n > 4e6) { q.destroy(new Error("too big")); return; } l.push(d); }); r.on("end", () => r.statusCode === 200 ? ok(Buffer.concat(l).toString("utf8")) : no(Object.assign(new Error("status " + r.statusCode), { code: "HTTP" }))); r.on("error", no); }); q.on("timeout", () => q.destroy(Object.assign(new Error("slow"), { code: "SLOW" }))); q.on("error", no); }); }
const str = (v, n = 40) => typeof v === "string" ? v.slice(0, n) : "";
/* the feed, cut down to what Rift uses. Returns null when it isn't a match yet */
function tidy(j) {
  const P = Array.isArray(j && j.allPlayers) ? j.allPlayers.slice(0, 10) : []; if (P.length < 2 || !j.gameData) return null;
  const a = j.activePlayer || {}, mine = [a.riotId, a.summonerName, a.riotIdGameName].filter(Boolean), isMe = p => mine.length > 0 && [p.riotId, p.summonerName, p.riotIdGameName].some(x => x && mine.includes(x));
  const time = Number(j.gameData.gameTime) || 0, players = P.map(p => ({ id: str(p.rawChampionName).replace(/^.*_/, ""), name: str(p.championName), team: p.team === "CHAOS" ? 2 : 1, lane: str(p.position, 10).toUpperCase(), me: isMe(p), items: (Array.isArray(p.items) ? p.items : []).map(i => Number(i && i.itemID)).filter(n => n > 0).slice(0, 9) }));
  if (players.filter(p => p.me).length !== 1) return null; /* watching someone else's game, or not loaded yet */
  const end = ((j.events && j.events.Events) || []).find(e => e && e.EventName === "GameEnd"), mode = str(j.gameData.gameMode, 20);
  return { players, time, result: end && (end.Result === "Win" || end.Result === "Lose") ? end.Result : null, rift: Number(j.gameData.mapNumber) === 11 && !/TUTORIAL|PRACTICETOOL/i.test(mode), mode };
}
/* one match keeps one key: who is in it, and when it began (worked out from its clock, to the nearest few minutes) */
function watcher(send, { every = 2500, now = Date.now, get = () => ask() } = {}) {
  let on = false, t = null, key = null, started = 0, last = "", misses = 0;
  const state = s => { if (s !== last) { last = s; send({ state: s }); } };
  async function step() {
    let wait = every * 2;
    try {
      const g = tidy(JSON.parse(await get())); misses = 0; if (!on) return;
      if (g) { const st = now() - g.time * 1000, who = g.players.map(p => p.id + p.team).join(); if (!key || !key.startsWith(who) || Math.abs(st - started) > 240000) { started = st; key = who + "@" + Math.round(st / 60000); } state("game"); send({ game: { ...g, key } }); wait = g.time > 800 ? 1000 : every; }
      else state("waiting");
    } catch (e) { if (!on) return; /* nothing listening is normal: no match is running */ if (e.code === "ECONNREFUSED" || e.code === "ECONNRESET") { misses = 0; state("waiting"); } else if (++misses >= 4) state("error"); }
    if (on) t = setTimeout(step, wait);
  }
  return { set(v) { if (v === on) return; on = v; clearTimeout(t); last = ""; key = null; if (on) step(); }, get on() { return on; } };
}
module.exports = { ask, tidy, watcher };
