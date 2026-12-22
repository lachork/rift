/* Before the match: what the League client on this computer already knows, from the lobby to the loading screen, so the In game tab is ready
   before the clock starts. In Swiftplay there is no champion select: your two picks are chosen in the lobby, and the next thing anyone sees is
   the loading screen, so this is the only way to have your starting items up in time.
   Rules it keeps: only while Auto-record games is on, only this computer (127.0.0.1), only reading. Names, account ids and puuids stay in this file
   and are used for one thing, finding which player is you; the page gets champion numbers and lanes. The enemy team is passed on only once the
   loading screen is up, where everyone can see it.
   Everything Rift reads from the client is a GET (here and in eog.js); it changes nothing there. Riot doesn't promise the client's API stays as it is.
   Every field is optional: when League's answer looks different, this says nothing and Rift waits for the match feed as before (live.js).
   Shapes: github.com/dysolix/hasagi-types (made from the client's own /help); teamOne/teamTwo from github.com/real-web-world/hh-lol-prophet. */
const https = require("https"), crypto = require("crypto"), { lock, places, get, champ, laneIn, arr, draftOf } = require("./eog"), { SKIP } = require("./live");
const PHASE = "/lol-gameflow/v1/gameflow-phase", LOBBY = "/lol-lobby/v2/lobby", PICK = "/lol-champ-select/v1/session", FLOW = "/lol-gameflow/v1/session", SELF = "/lol-summoner/v1/current-summoner";
const obj = v => v && typeof v === "object" && !Array.isArray(v) ? v : {}, onRift = (map, mode) => Number(map) === 11 && !SKIP.test(String(mode || "")), word = (v, n = 20) => typeof v === "string" ? v.slice(0, n).replace(/[^\w-]/g, "") : "", num = v => Math.max(0, Math.min(1e5, Math.round(Number(v) || 0)));
/* who you are, for finding you in a list of players. Never sent anywhere */
const idOf = m => { const p = obj(m), id = { puuid: typeof p.puuid === "string" && p.puuid.length > 10 ? p.puuid : null, sid: Number(p.summonerId) > 0 ? Number(p.summonerId) : null }; return id.puuid || id.sid ? id : null; };
const isMe = (p, who) => !!who && (who.puuid && typeof p.puuid === "string" && p.puuid ? p.puuid === who.puuid : !!who.sid && Number(p.summonerId) === who.sid);
/* the lobby: { mode, q, me: [{ ch, lane }], party: [[{ ch, lane }], …], size }. me: your picks, first choice first (two in Swiftplay).
   party: one list per other person in your party who has picked, at most two each. Empty lists in a mode that picks later (ranked, draft).
   size: how many other people are in the party, picked or not. q 480 is Swiftplay */
function lobbyOf(j) {
  const c = obj(obj(j).gameConfig); if (!onRift(c.mapId, c.gameMode)) return null; const self = obj(j.localMember), who = idOf(self);
  const slots = m => { const out = []; if (c.showQuickPlaySlotSelection !== false) arr(obj(m).playerSlots).slice(0, 2).forEach((s, i) => { const ch = champ(s.championId); if (ch && !out.some(x => x.ch === ch)) out.push({ ch, lane: laneIn(s.positionPreference) || laneIn(i ? m.secondPositionPreference : m.firstPositionPreference) }); }); return out; };
  const others = arr(j.members).filter(m => m !== self && !isMe(m, who) && m.isSpectator !== true), mine = slots(self);
  return { mode: word(c.gameMode), q: num(c.queueId), me: mine.length ? mine : slots(arr(j.members).find(m => isMe(m, who))), party: others.map(slots).filter(l => l.length).slice(0, 4), size: Math.min(4, others.length) };
}
/* the loading screen: { mode, q, me: { ch, lane }, mine: [{ ch, lane }], theirs: [{ ch, lane }] }. null when you aren't in it or it names no champions */
function seatsOf(j, who) {
  const d = obj(obj(j).gameData), q = obj(d.queue), map = obj(j && j.map); if (!onRift(map.id || q.mapId, q.gameMode || map.gameMode)) return null;
  const one = arr(d.teamOne), two = arr(d.teamTwo), side = one.some(p => isMe(p, who)) ? one : two.some(p => isMe(p, who)) ? two : null; if (!side) return null;
  const sel = arr(d.playerChampionSelections), pickOf = p => champ(p.championId) || champ((sel.find(s => s.puuid && s.puuid === p.puuid || s.summonerInternalName && s.summonerInternalName === p.summonerInternalName) || {}).championId);
  const seat = p => ({ ch: pickOf(p), lane: laneIn(p.selectedPosition) || laneIn(String(p.selectedRole || "").split(".")[0]) }), me = seat(side.find(p => isMe(p, who))); if (!me.ch) return null;
  return { mode: word(q.gameMode || map.gameMode), q: num(q.id), me, mine: side.filter(p => !isMe(p, who)).map(seat).filter(x => x.ch).slice(0, 4), theirs: (side === one ? two : one).map(seat).filter(x => x.ch).slice(0, 5) };
}
const START = ["GameStart", "InProgress", "Reconnect"], PHASES = ["None", "Lobby", "Matchmaking", "CheckedIntoTournament", "ReadyCheck", "ChampSelect", ...START, "FailedToLaunch", "WaitingForStats", "PreEndOfGame", "EndOfGame", "TerminatedInError"];
/* the client can also say when something changed (a websocket on the same address), so Rift looks at once instead of at the next round. It's only a
   nudge: what the message says isn't used, and without it the rounds below do the same job a few seconds later */
const NEWS = ["lol-gameflow_v1_gameflow-phase", "lol-gameflow_v1_session", "lol-lobby_v2_lobby", "lol-champ-select_v1_session"].map(x => "OnJsonApiEvent_" + x);
function listen(l, nudge) {
  let sock = null, dead = false, buf = Buffer.alloc(0); const end = () => { dead = true; if (sock) sock.destroy(); q.destroy(); };
  const say = (op, text) => { const d = Buffer.from(text), m = crypto.randomBytes(4); if (d.length > 125) return; for (let i = 0; i < d.length; i++) d[i] ^= m[i & 3]; sock.write(Buffer.concat([Buffer.from([128 | op, 128 | d.length]), m, d])); };
  const take = d => { buf = buf.length ? Buffer.concat([buf, d]) : d; if (buf.length > 8e6) return end();
    while (buf.length > 1) { const op = buf[0] & 15; let n = buf[1] & 127, at = 2; if (buf[1] & 128) return end(); if (n > 125) { at = n === 126 ? 4 : 10; if (buf.length < at) return; n = n === 126 ? buf.readUInt16BE(2) : Number(buf.readBigUInt64BE(2)); } if (n > 6e6) return end(); if (buf.length < at + n) return;
      if (op === 8) return end(); if (op === 9) say(10, buf.subarray(at, at + n)); else if (op < 3 && n) nudge(); buf = buf.subarray(at + n); } };
  const q = https.get({ host: "127.0.0.1", port: l.port, path: "/", auth: "riot:" + l.pw, rejectUnauthorized: false, agent: false, timeout: 3000, headers: { Connection: "Upgrade", Upgrade: "websocket", "Sec-WebSocket-Version": "13", "Sec-WebSocket-Key": crypto.randomBytes(16).toString("base64"), "Sec-WebSocket-Protocol": "wamp" } }, r => { r.resume(); end(); });
  q.on("error", end); q.on("timeout", end); q.on("upgrade", (_r, s, head) => { if (dead) return s.destroy(); sock = s; s.setTimeout(0); s.on("error", end); s.on("close", end); s.on("data", take); for (const e of NEWS) say(1, JSON.stringify([5, e])); if (head.length) take(head); });
  return { end, get dead() { return dead; }, get open() { return !!sock && !dead; } };
}
/* follows the client's phase: every 5 s while nothing is happening, every 2 s in the queue, every second from the ready check until the match feed
   takes over. send: { phase }, { lobby }, { draft }, { seats }, each only when it changed. live: the match watcher, told when to hurry */
function follower({ send, live, files = places, every = 5000, quick = 1000, now = Date.now, read = (l, p) => get(l, p).then(JSON.parse), hear = listen }) {
  let on = false, t = null, gen = 0, last = {}, who = null, phase, bad = 0, hot = 0, full = false, ws = null, wsAt = 0, busy = false, again = false, ran = 0, soon = null;
  const tell = (k, v) => { const s = JSON.stringify(v); if (last[k] === s) return; last[k] = s; try { send({ [k]: v }); } catch {} };
  /* something changed in the client: look now, at most four times a second */
  const nudge = () => { if (!on || soon || live.playing) return; soon = setTimeout(() => { soon = null; if (!on) return; if (busy) again = true; else kick(); }, Math.max(30, 250 - (now() - ran))); };
  const hang = () => { clearTimeout(soon); soon = null; if (ws) ws.end(); ws = null; };
  async function step(my) {
    let wait = every; t = null; busy = true; again = false; ran = now(); const mine = () => on && my === gen;
    try {
      if (live.playing) return; /* the match feed has it from here */
      const l = lock(files()), ask = p => read(l, p).catch(() => null); let ph = null;
      if (l) { ph = await ask(PHASE); if (!mine()) return;
        if (!PHASES.includes(ph)) { /* no phase: a dropped connection, or a client that doesn't have it. Champion select on its own still works */
          const d = draftOf(await ask(PICK)); if (!mine()) return; if (d) ph = "ChampSelect"; else { if (++bad < 3) { wait = quick; return; } ph = null; } } else bad = 0; }
      if (!ph && START.includes(phase) && now() - hot < 600000) ph = phase; /* League can be set to close its client during a match: the match is still starting */
      if (START.includes(ph)) { if (!START.includes(phase)) { hot = now(); full = false; } } else hot = 0;
      phase = ph; tell("phase", ph); if (!["Lobby", "Matchmaking", "ReadyCheck"].includes(ph)) delete last.lobby; if (!START.includes(ph)) delete last.seats; /* the next lobby or loading screen is told again, even when it's the same as the last one: the page has moved on since */ live.pace(ph === "ReadyCheck" || hot && now() - hot < 600000 ? quick : l && ph ? every : Math.min(every, quick * 2));
      if (!l) return hang(); if (hear && (!ws || ws.dead) && now() - wsAt > every * 3) { wsAt = now(); ws = hear(l, nudge); }
      if (ph === "Lobby" || ph === "Matchmaking" || ph === "ReadyCheck") { const j = await ask(LOBBY); if (!mine()) return; if (j) { who = idOf(obj(j).localMember) || who; tell("lobby", lobbyOf(j)); } wait = ph === "Lobby" ? every : ph === "Matchmaking" ? Math.min(every, quick * 2) : quick; }
      else if (ph === "ChampSelect") { const d = draftOf(await ask(PICK)); if (!mine()) return; if (d) tell("draft", d); wait = quick; }
      else if (hot && now() - hot < 600000) { wait = quick; if (ph !== "GameStart" && !full) { if (!who) who = idOf(obj(await ask(LOBBY)).localMember) || idOf(await ask(SELF)); const s = seatsOf(await ask(FLOW), who); if (!mine()) return; if (s) { tell("seats", s); full = s.mine.length === 4 && s.theirs.length === 5; } } }
    } catch {} finally { busy = false; if (mine()) t = setTimeout(() => step(my), again ? 30 : wait); }
  }
  const kick = () => { clearTimeout(t); t = null; step(++gen); };
  return { set(v) { on = v; clearTimeout(t); t = null; last = {}; bad = 0; full = false; if (on) kick(); else { gen++; phase = undefined; wsAt = 0; hang(); } }, get phase() { return phase; } }; /* set(true) again: the page reloaded, so it hears everything again */
}
module.exports = { follower, listen, lobbyOf, seatsOf, idOf };
