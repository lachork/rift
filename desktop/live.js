/* The local part: reads League's Live Client Data feed, which the game itself runs on this computer (127.0.0.1:2999) during a match.
   Rules it keeps: only that address, only reading, only while you've switched it on, and only what the scoreboard already shows you.
   Other players' names are dropped here and never reach the rest of Rift. */
const https = require("https");
const agent = new https.Agent({ keepAlive: true, maxSockets: 1 });
/* League signs this feed with its own certificate, which no computer trusts by default. Skipping that check is safe only because the address is this computer. */
function once(opt) { const wait = (opt && opt.timeout) || 2500; return new Promise((ok, no) => { let up = false; const slow = () => Object.assign(new Error("slow"), { code: up ? "SLOW" : "ECONNREFUSED" }), /* never even connected: nothing is listening (some Windows versions take 2 s to say so) */ q = https.get({ host: "127.0.0.1", port: 2999, path: "/liveclientdata/allgamedata", rejectUnauthorized: false, agent, ...opt, timeout: wait }, r => { let n = 0; const l = []; r.on("data", d => { n += d.length; if (n > 4e6) { q.destroy(new Error("too big")); return; } l.push(d); }); r.on("end", () => r.statusCode === 200 ? ok(Buffer.concat(l).toString("utf8")) : no(Object.assign(new Error("status " + r.statusCode), { code: "HTTP" }))); r.on("error", no); }); q.on("socket", x => { if (x.connecting) x.once("connect", () => { up = true; }); else up = true; }); q.on("timeout", () => q.destroy(slow())); q.on("error", e => no(Object.assign(e, { reused: q.reusedSocket === true }))); const all = setTimeout(() => q.destroy(slow()), Math.round(wait * 2.4)); q.on("close", () => clearTimeout(all)); }); } /* 2.5 s without data, or 6 s in all, and it gives up (sooner while a match is starting: see the watcher) */
/* the connection is kept open between looks. If League closed it meanwhile, that isn't an answer: ask again at once on a new one */
const ask = opt => once(opt).catch(e => { if (e.reused && (e.code === "ECONNRESET" || e.code === "EPIPE")) return once(opt); throw e; });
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
  const full = x => typeof x === "string" ? x.normalize("NFC").replace(/[\s\p{C}]+/gu, "").toLowerCase() : "", /* spaces and invisible marks (right-to-left names carry them) don't count */ nm = x => full(x).split("#")[0];
  const players = P.map(p => ({ id: raw(p.rawChampionName), name: str(p.championName), team: p.team === "CHAOS" ? 2 : 1, lane: str(p.position, 10).toUpperCase(), me: false, bot: p.isBot === true, items: (Array.isArray(p.items) ? p.items : []).map(i => Number(i && i.itemID)).filter(n => n > 0).slice(0, 9) }));
  /* who you are: the full Riot ID (name#tag) first, then the name alone (League doesn't always spell it the same way in both places), then your abilities */
  const one = f => { const hit = P.map((p, i) => f(p) ? i : -1).filter(i => i >= 0); return hit.length === 1 ? hit[0] : -1; };
  const fid = full(a.riotId), names = [a.riotId, a.summonerName, a.riotIdGameName].map(nm).filter(Boolean);
  let i = fid && fid.includes("#") ? one(p => full(p.riotId) === fid) : -1;
  if (i < 0 && names.length) i = one(p => [p.riotId, p.summonerName, p.riotIdGameName].some(x => nm(x) && names.includes(nm(x))));
  if (i < 0) { /* your abilities are named after your champion (AhriOrbofDeception, YuumiQ); the longest match wins, so ViegoQ is Viego and not Vi */
    const ab = Object.values(a.abilities || {}).map(x => String((x && x.id) || "").toLowerCase()).filter(Boolean), len = p => p.id && ab.some(x => x.startsWith(p.id.toLowerCase())) ? p.id.length : 0;
    const L = players.map(len), top = Math.max(0, ...L), at = L.map((v, k) => v === top ? k : -1).filter(k => k >= 0); if (top && at.length === 1) i = at[0];
    else { /* a mirror match, or a champion whose spells have other names: your keystone and rune trees, if only one player has them */
      const rid = r => r && r.keystone && r.keystone.id ? [r.keystone, r.primaryRuneTree, r.secondaryRuneTree].map(x => (x && x.id) || 0).join() : "", mine = rid(a.fullRunes); if (mine) { const hit = (top ? at : P.map((_, k) => k)).filter(k => rid(P[k].runes) === mine); if (hit.length === 1) i = hit[0]; } }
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
  /* everyone else's line on the scoreboard (Tab shows the same), and how often each enemy has killed you: the build answers whoever is ahead. Numbers only */
  P.forEach((p, k) => { if (k === i) return; const s = p.scores || {}, who = [p.riotId, p.summonerName, p.riotIdGameName].map(nm).filter(Boolean); players[k].sc = { k: num(s.kills, 99), d: num(s.deaths, 99), a: num(s.assists, 99), lv: num(p.level, 20), kb: players[k].team === players[i].team ? 0 : ev.filter(e => e.EventName === "ChampionKill" && byMe(e.VictimName) && who.includes(nm(e.KillerName))).length }; });
  return { players, time, result, rift: true, mode, bots: players.filter(p => p.bot).length, gold: Math.max(0, Math.min(1e5, Math.round(Number(a.currentGold) || 0))) };
}
/* one match keeps one key: who is in it, and when it began. The start changes only when the clock goes back or the champions are different ones,
   so a pause, the victory screen, a reconnect, switching the feed off and on, or League listing the players a few at a time keeps the same match.
   How often it looks: once a second from the loading screen until both teams and lanes are in, and for the first two minutes (you're shopping);
   every 2 s after that; and at the idle pace while nothing runs (a refused connection to this computer, which costs next to nothing).
   pace(ms) sets the idle pace: the League client says when a match is about to start (queue.js) */
function watcher(send, { every = 2000, fast = Math.min(1000, every), now = Date.now, get = ask, onEnd = null } = {}) {
  let on = false, t = null, busy = false, key = null, kIds = [], kWho = "", kTime = 0, kMin = 0, over = false, last = "", gen = 0, sig = "", sigAt = 0, inGame = false, heard = 0, idle = every, patience = 0, trouble = 0; /* gen: each switch-on starts one loop; an older loop stops itself. onEnd: once per match, when its result appears */
  const tell = m => { try { send(m); } catch {} }, state = s => { if (s !== last) { last = s; tell({ state: s }); } }; /* a window that's closing can't stop the loop */
  const alike = (a, b) => { const [x, y] = a.length < b.length ? [a, b] : [b, a]; return x.length > 0 && x.filter(i => y.includes(i)).length >= x.length * .7; };
  function match(g) {
    const ids = g.players.filter(p => p.id).map(p => p.id + p.team).sort(), who = ids.join() + "|" + g.mode;
    if (!key || g.time < kTime - 60 || who !== kWho && !(kWho.endsWith("|" + g.mode) && alike(kIds, ids))) { kMin = Math.round((now() - g.time * 1000) / 60000); kTime = g.time; kWho = ""; over = false; }
    if (who !== kWho) { kWho = who; kIds = ids; key = who + "@" + kMin; }
    kTime = Math.max(kTime, g.time); inGame = true; heard = now(); trouble = 0; patience = 0; state("game");
    /* the page hears about the match when something in it changed, and at least every 10 s for its clock */
    const s = JSON.stringify({ ...g, time: 0 }); if (s !== sig || now() - sigAt > 10000 || g.result) { sig = s; sigAt = now(); tell({ game: { ...g, key } }); }
    if (g.result && !over) { over = true; if (onEnd) onEnd({ ...g, key }); }
    if (!g.rift) return every * 2.5; const whole = g.players.length >= 10 && g.players.every(p => p.id && p.lane);
    return g.time < 120 || !whole && g.time < 300 ? fast : every;
  }
  /* the game is there but has no match to show yet: look again soon. After five minutes of that, no need to hurry */
  const soon = s => { if (!trouble) trouble = now(); state(s); return now() - trouble > 300000 ? every : fast; };
  async function step(my) {
    let wait = idle; busy = true; t = null;
    try {
      /* while a match is starting a request that hangs is dropped after 1.2 s, then given longer each time: League may just be slow while it loads */
      const j = JSON.parse(await get(inGame ? {} : { timeout: Math.round(1200 * 1.6 ** patience) })); if (!on || my !== gen) return;
      const g = tidy(j), few = !g || g.time < 20;
      if (g && !g.rift && !g.spectate && !g.mode && !g.players.length) wait = soon("loading"); /* the map isn't known yet */
      else if (g && g.spectate && !few) { inGame = false; trouble = 0; state("spectating"); wait = every * 2.5; }
      else if (g && !g.spectate) wait = match(g);
      else wait = soon(!g && Array.isArray(j.allPlayers) && j.allPlayers.length > 1 && Number(j.gameData && j.gameData.gameTime) > 20 ? "who" : "loading"); /* who: a match is running, but nothing in the feed says which player is you */
    } catch (e) { if (!on || my !== gen) return;
      if (e.code === "ECONNREFUSED") { inGame = false; trouble = 0; patience = 0; state("waiting"); } /* no game is running */
      else if (!inGame || e.code === "HTTP") { inGame = false; /* the loading screen: 404, a dropped connection, a slow or half-written answer. Only an answer that never comes for three minutes is a problem */
        if (e.code === "SLOW") { patience = Math.min(2, patience + 1); wait = soon(trouble && now() - trouble > 180000 ? "error" : "loading"); if (wait === fast) wait = Math.min(fast, 250); } else { patience = 0; wait = soon("loading"); } }
      else { wait = fast; if (now() - heard > 60000) state("error"); if (now() - heard > 300000) wait = every * 2; } /* a match that stops answering: tried again quickly, reported after a minute */
    } finally { busy = false; if (on && my === gen) t = setTimeout(() => step(my), wait); }
  }
  const kick = () => { clearTimeout(t); t = null; step(++gen); };
  return {
    set(v) { if (v === on && !on) return; on = v; clearTimeout(t); t = null; last = ""; sig = ""; if (on) return kick(); inGame = false; gen++; }, /* switched on again (the page reloaded): it hears everything again, at once */
    pace(ms) { const sooner = ms < idle; idle = ms; if (sooner && on && t && !busy && !inGame) kick(); },
    get on() { return on; }, get playing() { return on && inGame && !over && now() - heard < 15000; }, get over() { return over; }, get idle() { return idle; }
  };
}
module.exports = { ask, tidy, watcher, SKIP };
