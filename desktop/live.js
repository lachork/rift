/* The local part: reads League's Live Client Data feed, which the game itself runs on this computer (127.0.0.1:2999) during a match.
   Rules it keeps: only that address, only reading, only while you've switched it on, and only what the scoreboard already shows you.
   Other players' names are dropped here and never reach the rest of Rift. */
const https = require("https");
const agent = new https.Agent({ keepAlive: true, maxSockets: 1 });
/* League signs this feed with its own certificate, which no computer trusts by default. Skipping that check is safe only because the address is this computer. */
function ask(opt) { return new Promise((ok, no) => { const q = https.get({ host: "127.0.0.1", port: 2999, path: "/liveclientdata/allgamedata", rejectUnauthorized: false, agent, timeout: 2500, ...opt }, r => { let n = 0; const l = []; r.on("data", d => { n += d.length; if (n > 4e6) { q.destroy(new Error("too big")); return; } l.push(d); }); r.on("end", () => r.statusCode === 200 ? ok(Buffer.concat(l).toString("utf8")) : no(Object.assign(new Error("status " + r.statusCode), { code: "HTTP" }))); r.on("error", no); }); q.on("timeout", () => q.destroy(Object.assign(new Error("slow"), { code: "SLOW" }))); q.on("error", no); const all = setTimeout(() => q.destroy(Object.assign(new Error("slow"), { code: "SLOW" })), 6000); q.on("close", () => clearTimeout(all)); }); } /* 2.5 s without data, or 6 s in all, and it gives up */
const SKIP = /^(TUTORIAL|PRACTICETOOL|URF|ARURF|ONEFORALL|ULTBOOK|DOOMBOTS|NEXUSBLITZ|ARAM|CHERRY|STRAWBERRY|KIWI|BRAWL)/i;
const str = (v, n = 40) => typeof v === "string" ? v.slice(0, n) : "";
/* the feed, cut down to what Rift uses. Returns null when it isn't a match yet */
function tidy(j) {
  const P = Array.isArray(j && j.allPlayers) ? j.allPlayers.slice(0, 10) : []; if (P.length < 1 || !j.gameData) return null; /* the Practice Tool has just you */
  const a = j.activePlayer || {}, nm = x => typeof x === "string" ? x.normalize("NFC").split("#")[0].replace(/\s+/g, "").toLowerCase() : "", mine = [a.riotId, a.summonerName, a.riotIdGameName].map(nm).filter(Boolean), isMe = p => mine.length > 0 && [p.riotId, p.summonerName, p.riotIdGameName].some(x => nm(x) && mine.includes(nm(x)));
  /* names are compared without their #tag, spaces or capitals, because League doesn't always spell them the same way in both places */
  const time = Number(j.gameData.gameTime) || 0, players = P.map(p => ({ id: str(p.rawChampionName).replace(/^.*_/, ""), name: str(p.championName), team: p.team === "CHAOS" ? 2 : 1, lane: str(p.position, 10).toUpperCase(), me: isMe(p), items: (Array.isArray(p.items) ? p.items : []).map(i => Number(i && i.itemID)).filter(n => n > 0).slice(0, 9) }));
  if (players.filter(p => p.me).length !== 1) { /* names didn't settle it: your abilities are named after your champion (AhriOrbofDeception, YuumiQ) */
    const ab = Object.values(a.abilities || {}).map(x => String((x && x.id) || "").toLowerCase()).filter(Boolean), hit = players.filter(p => p.id && ab.some(x => x.startsWith(p.id.toLowerCase())));
    if (!a.abilities || hit.length !== 1 || players.filter(p => p.id === hit[0].id).length !== 1) return null; /* watching someone else's game, or not loaded yet */
    for (const p of players) p.me = p === hit[0];
  }
  const ev = (j.events && Array.isArray(j.events.Events) ? j.events.Events : []).filter(e => e && typeof e === "object"), end = ev.find(e => e.EventName === "GameEnd"), mode = str(j.gameData.gameMode, 20);
  /* your own numbers from the scoreboard, for your stats. Kill events name players; they're compared here and the names go no further */
  const i = players.findIndex(p => p.me), sc = (P[i] && P[i].scores) || {}, num = (v, mx = 1e6) => Math.max(0, Math.min(mx, Math.round(Number(v) || 0)));
  const meName = [P[i].riotId, P[i].summonerName, P[i].riotIdGameName].map(nm).filter(Boolean), byMe = n => meName.includes(nm(n));
  players[i].st = { k: num(sc.kills, 99), d: num(sc.deaths, 99), a: num(sc.assists, 99), cs: num(sc.creepScore, 2000), w: Math.round((Number(sc.wardScore) || 0) * 10) / 10, lv: num(P[i].level, 18),
    fb: ev.some(e => e.EventName === "FirstBlood" && byMe(e.Recipient)) ? 1 : 0, mk: ev.filter(e => e.EventName === "Multikill" && byMe(e.KillerName)).reduce((m, e) => Math.max(m, num(e.KillStreak, 5)), 0),
    dr: ev.filter(e => e.EventName === "DragonKill" && byMe(e.KillerName)).length, tw: ev.filter(e => e.EventName === "TurretKilled" && byMe(e.KillerName)).length };
  return { players, time, result: end && (end.Result === "Win" || end.Result === "Lose") ? end.Result : null, rift: Number(j.gameData.mapNumber) === 11 && !SKIP.test(mode), mode }; /* Summoner's Rift games: normal, ranked and Swiftplay (gameMode SWIFTPLAY), and any new 5v5 Rift queue. Not ARAM, Arena, the tutorial, the Practice Tool or the silly modes */
}
/* one match keeps one key: who is in it, and when it began (worked out from its clock, to the nearest few minutes) */
function watcher(send, { every = 2500, now = Date.now, get = () => ask(), onEnd = null } = {}) {
  let on = false, t = null, key = null, started = 0, last = "", misses = 0, gen = 0; const ended = new Set(); /* onEnd: once per match, when its result appears */ /* gen: each switch-on starts one loop; an older loop stops itself */
  const state = s => { if (s !== last) { last = s; send({ state: s }); } };
  async function step(my) {
    let wait = every * 2;
    try {
      const g = tidy(JSON.parse(await get())); misses = 0; if (!on || my !== gen) return;
      if (g) { const st = now() - g.time * 1000, who = g.players.map(p => p.id + p.team).join(); if (!key || !key.startsWith(who) || Math.abs(st - started) > 240000) { started = st; key = who + "@" + Math.round(st / 60000); } state("game"); send({ game: { ...g, key } }); if (g.result && onEnd && !ended.has(key)) { ended.add(key); if (ended.size > 20) ended.delete(ended.values().next().value); onEnd({ ...g, key }); } wait = g.time > 800 ? Math.min(1000, every) : every; }
      else state("waiting");
    } catch (e) { if (!on || my !== gen) return; /* nothing listening is normal: no match is running */ if (e.code === "ECONNREFUSED" || e.code === "ECONNRESET") { misses = 0; state("waiting"); } else if (++misses >= 4) state("error"); }
    if (on && my === gen) t = setTimeout(() => step(my), wait);
  }
  return { set(v) { if (v === on) return; on = v; clearTimeout(t); last = ""; key = null; gen++; if (on) step(gen); }, get on() { return on; } };
}
module.exports = { ask, tidy, watcher };
