/* The local part: reads League's Live Client Data feed, which the game itself runs on this computer (127.0.0.1:2999) during a match.
   Rules it keeps: only that address, only reading, only while you've switched it on, and only what the scoreboard already shows you.
   Other players' names are dropped here and never reach the rest of Rift. */
const https = require("https");
const agent = new https.Agent({ keepAlive: true, maxSockets: 1 });
/* League signs this feed with its own certificate, which no computer trusts by default. Skipping that check is safe only because the address is this computer. */
function ask(opt) { return new Promise((ok, no) => { const q = https.get({ host: "127.0.0.1", port: 2999, path: "/liveclientdata/allgamedata", rejectUnauthorized: false, agent, timeout: 2500, ...opt }, r => { let n = 0; const l = []; r.on("data", d => { n += d.length; if (n > 4e6) { q.destroy(new Error("too big")); return; } l.push(d); }); r.on("end", () => r.statusCode === 200 ? ok(Buffer.concat(l).toString("utf8")) : no(Object.assign(new Error("status " + r.statusCode), { code: "HTTP" }))); r.on("error", no); }); q.on("timeout", () => q.destroy(Object.assign(new Error("slow"), { code: "SLOW" }))); q.on("error", no); const all = setTimeout(() => q.destroy(Object.assign(new Error("slow"), { code: "SLOW" })), 6000); q.on("close", () => clearTimeout(all)); }); } /* 2.5 s without data, or 6 s in all, and it gives up */
const SKIP = /^(TUTORIAL|PRACTICETOOL|URF|ARURF|ONEFORALL|ULTBOOK|DOOMBOTS|NEXUSBLITZ|ARAM|CHERRY|STRAWBERRY|KIWI|BRAWL)/i;
const str = (v, n = 40) => typeof v === "string" ? v.slice(0, n) : "";
/* the feed, cut down to what Rift uses. Returns null when it isn't a match yet, { spectate } while you watch someone else's */
const raw = v => str(str(v, 120).replace(/^.*_/, ""), 40); /* game_character_displayname_Fiddlesticks: the prefix goes before the length cap */
function tidy(j) {
  if (!j || typeof j !== "object" || !j.gameData) return null;
  const time = Number(j.gameData.gameTime) || 0, mode = str(j.gameData.gameMode, 20), rift = Number(j.gameData.mapNumber) === 11 && !SKIP.test(mode);
  const ev = (j.events && Array.isArray(j.events.Events) ? j.events.Events : []).filter(e => e && typeof e === "object"), end = ev.find(e => e.EventName === "GameEnd");
  const result = end && (end.Result === "Win" || end.Result === "Lose") ? end.Result : null;
  /* Summoner's Rift games: normal, ranked and Swiftplay (SWIFTPLAY), and any new 5v5 Rift queue. Not ARAM, Arena (16 players), the tutorial, the Practice Tool or the silly modes: those are reported as such, nothing more */
  if (!rift) return { players: [], time, result, rift: false, mode };
  const a = j.activePlayer || {}; if (a.errorCode || (!a.riotId && !a.summonerName && !a.riotIdGameName && !a.abilities)) return { spectate: 1, time, mode };
  const P = Array.isArray(j.allPlayers) ? j.allPlayers.slice(0, 10) : []; if (P.length < 1) return null; /* the Practice Tool has just you */
  const full = x => typeof x === "string" ? x.normalize("NFC").replace(/\s+/g, "").toLowerCase() : "", nm = x => full(x).split("#")[0];
  const players = P.map(p => ({ id: raw(p.rawChampionName), name: str(p.championName), team: p.team === "CHAOS" ? 2 : 1, lane: str(p.position, 10).toUpperCase(), me: false, bot: p.isBot === true, items: (Array.isArray(p.items) ? p.items : []).map(i => Number(i && i.itemID)).filter(n => n > 0).slice(0, 9) }));
  /* who you are: the full Riot ID (name#tag) first, then the name alone (League doesn't always spell it the same way in both places), then your abilities */
  const one = f => { const hit = P.map((p, i) => f(p) ? i : -1).filter(i => i >= 0); return hit.length === 1 ? hit[0] : -1; };
  const fid = full(a.riotId), names = [a.riotId, a.summonerName, a.riotIdGameName].map(nm).filter(Boolean);
  let i = fid && fid.includes("#") ? one(p => full(p.riotId) === fid) : -1;
  if (i < 0 && names.length) i = one(p => [p.riotId, p.summonerName, p.riotIdGameName].some(x => nm(x) && names.includes(nm(x))));
  if (i < 0) { /* your abilities are named after your champion (AhriOrbofDeception, YuumiQ); the longest match wins, so ViegoQ is Viego and not Vi */
    const ab = Object.values(a.abilities || {}).map(x => String((x && x.id) || "").toLowerCase()).filter(Boolean), len = p => p.id && ab.some(x => x.startsWith(p.id.toLowerCase())) ? p.id.length : 0;
    const L = players.map(len), top = Math.max(0, ...L); if (top) { const at = L.map((v, k) => v === top ? k : -1).filter(k => k >= 0); if (at.length === 1) i = at[0]; }
  }
  if (i < 0) return null; /* not loaded yet, or Rift can't tell which player is you */
  players[i].me = true;
  /* your own numbers from the scoreboard, for your stats. Kill events name players; they're compared here and the names go no further */
  const sc = (P[i] && P[i].scores) || {}, num = (v, mx = 1e6) => Math.max(0, Math.min(mx, Math.round(Number(v) || 0)));
  const meName = [P[i].riotId, P[i].summonerName, P[i].riotIdGameName].map(nm).filter(Boolean), byMe = n => meName.includes(nm(n));
  const tk = P.reduce((t, p, k) => t + (players[k].team === players[i].team ? num(p.scores && p.scores.kills, 99) : 0), 0);
  players[i].st = { k: num(sc.kills, 99), d: num(sc.deaths, 99), a: num(sc.assists, 99), cs: num(sc.creepScore, 2000), w: Math.round((Number(sc.wardScore) || 0) * 10) / 10, lv: num(P[i].level, 20), tk,
    fb: ev.some(e => e.EventName === "FirstBlood" && byMe(e.Recipient)) ? 1 : 0, mk: ev.filter(e => e.EventName === "Multikill" && byMe(e.KillerName)).reduce((m, e) => Math.max(m, num(e.KillStreak, 5)), 0),
    dr: ev.filter(e => e.EventName === "DragonKill" && byMe(e.KillerName)).length, tw: ev.filter(e => e.EventName === "TurretKilled" && byMe(e.KillerName)).length };
  return { players, time, result, rift: true, mode, bots: players.filter(p => p.bot).length, gold: Math.max(0, Math.min(1e5, Math.round(Number(a.currentGold) || 0))) };
}
/* one match keeps one key: who is in it, and when it began. The key changes only when the champions change or the clock goes back,
   so a pause, the victory screen, a reconnect or switching the feed off and on keeps the same match */
function watcher(send, { every = 2500, now = Date.now, get = () => ask(), onEnd = null } = {}) {
  let on = false, t = null, key = null, kWho = "", kTime = 0, last = "", misses = 0, gen = 0, sig = "", sigAt = 0, inGame = false; const ended = new Set(); /* gen: each switch-on starts one loop; an older loop stops itself. onEnd: once per match, when its result appears */
  const state = s => { if (s !== last) { last = s; send({ state: s }); } };
  async function step(my) {
    let wait = every * 2;
    try {
      const g = tidy(JSON.parse(await get())); misses = 0; if (!on || my !== gen) return;
      if (g && g.spectate) { state("spectating"); inGame = false; }
      else if (g) {
        const who = g.players.map(p => p.id + p.team).join() + "|" + g.mode;
        if (!key || who !== kWho || g.time < kTime - 60) { kWho = who; kTime = g.time; key = who + "@" + Math.round((now() - g.time * 1000) / 60000); }
        kTime = Math.max(kTime, g.time); inGame = true; state("game");
        /* the page hears about the match when something in it changed, and at least every 10 s for its clock */
        const s = JSON.stringify({ ...g, time: 0 }); if (s !== sig || now() - sigAt > 10000 || g.result) { sig = s; sigAt = now(); send({ game: { ...g, key } }); }
        if (g.result && onEnd && !ended.has(key)) { ended.add(key); if (ended.size > 20) ended.delete(ended.values().next().value); onEnd({ ...g, key }); }
        wait = every;
      }
      else state("waiting");
    } catch (e) { if (!on || my !== gen) return;
      /* nothing listening, or the loading screen (404): normal. Only a match that stops answering for a minute is a problem */
      if (e.code === "ECONNREFUSED" || e.code === "ECONNRESET" || e.code === "HTTP" && !inGame) { misses = 0; state("waiting"); } else if (++misses >= Math.ceil(60000 / (every * 2)) && inGame) state("error"); else if (!inGame) state("waiting"); }
    if (on && my === gen) t = setTimeout(() => step(my), wait);
  }
  return { set(v) { if (v === on) { if (on) { last = ""; sig = ""; } return; } on = v; clearTimeout(t); last = ""; sig = ""; inGame = false; gen++; if (on) step(gen); }, get on() { return on; } };
}
module.exports = { ask, tidy, watcher };
