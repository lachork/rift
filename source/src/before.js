/* ===== Before the match =====
   In Swiftplay everyone picks two champions (each with a lane) before searching, and nobody sees a champion select. So from the lobby on, the
   desktop app shows your first pick and your party's likely ones (game.may), marked as not final, until League says who got what.
   Nothing here is saved to your stats: a saved game only uses the real match (shell.js finish). */

/* who sits where while it isn't final. me: { id, lane }, always kept. party: one list of picks per person, first choice first. want: which pick you
   tapped for a person, if any. No champion twice, no lane twice; then as many people seated as possible, then as many first choices.
   Returns which pick each person shows, or -1 for a person whose picks both clash (their square stays empty rather than guess) */
function seatParty(me, party, want = []) {
  let best = party.map(() => -1), top = -1;
  const rec = (i, at, ids, lanes, sc) => {
    if (i === party.length) { if (sc > top) { top = sc; best = at; } return; }
    party[i].forEach((p, k) => { if (ids.includes(p.id) || p.lane && lanes.includes(p.lane)) return; rec(i + 1, [...at, k], [...ids, p.id], p.lane ? [...lanes, p.lane] : lanes, sc + 100 + (want[i] === k ? 1000 : 0) + (k ? 0 : 10 + (party.length - i) / 10)); });
    rec(i + 1, [...at, -1], ids, lanes, sc);
  };
  rec(0, [], me ? [me.id] : [], me && me.lane ? [me.lane] : [], 0); return best;
}
/* game.may: { me: [your picks], mi: which one shows, party: [[…]], pi: which one shows for each person }. Damaged or old data counts as none */
const okPicks = l => Array.isArray(l) && l.every(p => p && byId[p.id] && (!p.lane || SLOTS.includes(p.lane)));
const mayNow = () => { const m = game.may; return m && typeof m === "object" && okPicks(m.me) && Array.isArray(m.party) && m.party.every(okPicks) && Array.isArray(m.pi) ? m : null; };
/* is this square one of those? */
const isMaybe = (id, side) => { const m = mayNow(); return !!m && (side === "me" ? m.me.some(p => p.id === id) : side === "ally" && m.party.some((l, i) => l[m.pi[i]] && l[m.pi[i]].id === id)); };
/* the picks that aren't showing, one small button each: "You: Jinx Bot", "Or Lux Support" */
function maybeHTML() {
  const m = mayNow(); if (!m) return ""; const chip = (p, who, k) => `<button type="button" class="alt" data-alt="${who}:${k}" title="${who === "me" ? `Show ${esc(byId[p.id].n)} instead` : `Your teammate could get ${esc(byId[p.id].n)} instead. Tap to show that`}">${champPic(byId[p.id], 24)}<span>${esc(byId[p.id].n)}${p.lane ? ` <small>${esc(p.lane)}</small>` : ""}</span></button>`;
  const mine = m.me.map((p, k) => k === m.mi || p.id === game.me ? "" : chip(p, "me", k)).join(""), theirs = m.party.map((l, i) => l.map((p, k) => k === m.pi[i] ? "" : chip(p, i, k)).join("")).join("");
  return !mine && !theirs ? "" : `${mine ? `<span class="alt-l">You could also get</span>${mine}` : ""}${theirs ? `<span class="alt-l">${mine ? "Your party" : "Your party could also get"}</span>${theirs}` : ""}`;
}

/* ----- the first shop -----
   The card at the top of the build (opening.js) says what to buy first. The line at the top left and the small window say the same thing until you've
   bought something or the first 90 seconds are over */
function openLine(id) {
  const R = liveR(), v = R && R.state === "game" && Number.isFinite(R.time) && R.time < 90 && liveInv && liveInv.c === id && !liveInv.slots ? gameView() : null, l = v && v.id === id ? openingBuy(v).items : null;
  return l && l.length ? { open: { first: l.slice(0, 1), then: l.slice(1) }, item: l[0], k: -1, n: 0, money: Math.max(0, Math.floor(Number(R.gold) || 0)), left: 0, paid: 0, parts: [], buys: [], can: false, cost: 0, after: 0, main: l.slice(0, 1), first: false, full: false, sell: null } : null;
}
/* what's still missing of the first shop, in a match: the "Buy first" row goes once you own your starter. null: no live match to look at */
function startLeft(v) { const live = liveInv && liveInv.c === v.id && liveR() && liveR().state === "game" ? liveInv : null; return !live ? null : live.slots ? [] : openingBuy(v).items; }
/* the start-of-match card makes way for the next buy when it's over, even if nothing else changed, without moving what you're reading */
function openerTick() {
  const c = byId[game.me]; if (mode !== "game" || bestHold || !c) { openerTick.k = null; return; } const k = c.id + pastOpening(c); if (openerTick.k === k) return; const was = openerTick.k; openerTick.k = k; if (!was || !was.startsWith(c.id)) return;
  const w = document.getElementById("panelWrap"), y = w.scrollTop, H = () => { const e = document.querySelector("#panel .nowc"); return e ? e.getBoundingClientRect().height : 0; }, h = H(); renderPanel(); w.scrollTop = y > 0 ? Math.max(0, y + H() - h) : 0;
}

/* ----- both teams first, the build search a moment later -----
   Working out "Best for this game" is the slow part of a new match (longer still while League is loading on the same processor). So when teams arrive,
   the squares, your starting items and the usual path are drawn at once, and the build made for this game replaces the path right after */
let bestHold = false;
function drawSoon(draw) {
  bestHold = true; buyLineNow = { id: null, key: "", names: [], watch: [] };
  try { draw(); } catch (e) { bestHold = false; throw e; }
  let n = 0; clearTimeout(drawSoon.t);
  const free = () => { if (!bestHold) return; if (mode !== "game" && n++ < 15) { drawSoon.t = setTimeout(free, 20); return; } bestHold = false; buyLineNow = { id: null, key: "", names: [], watch: [] }; if (mode === "game") keepScroll(); if (drawSoon.then) drawSoon.then(); };
  requestAnimationFrame(() => setTimeout(free, 0)); drawSoon.t = setTimeout(free, 250); /* a covered or minimized window draws no frames */
}
/* someone bought something: the new plan is worked out in short turns while the old one stays on screen, so Rift doesn't freeze in the middle of a fight. Every answer is
   remembered (bestCache), so the redraw at the end is quick. Another purchase meanwhile starts it over with what everyone has now, but
   never for longer than about a second: in a busy fight someone's items or score change at every look, and the build has to follow anyway. early: runs as soon as your own next buy is known */
function planSoon(then, early) {
  if (!planSoon.t) planSoon.since = performance.now(); clearTimeout(planSoon.t); planSoon.t = null; planSoon.then = then; if (bestCache.size > 80) bestCache.clear(); /* room for every answer of this round */ const me = byId[game.me], foes = game.foes.map(id => byId[id]).filter(Boolean), end = () => { planSoon.t = null; const f = planSoon.then; planSoon.then = null; if (mode === "game" && !bestHold) { openerTick(); keepScroll(); } if (f) f(); };
  const steps = !me || !foes.length ? [] : [() => bestFor(me, foes), () => { gameView(); if (early) early(); }, () => FINAL.normal(me, foes), () => { const x = liveShop(me.id); if (x && x.done) FINAL.last(me, foes); }, () => strictB(me, foes), () => LETHAL.fit(me, foes), ...buildsOf(me).map(b => () => gameViewOf(me, foes, b)), () => pathScores(me, foes)];
  /* a minimized window's timers run about once a second, and nobody can see it freeze: there it's all done at once, so the small live window isn't kept waiting */
  const run = () => { let s; while ((s = steps.shift())) { const t0 = performance.now(); try { s(); } catch {} if (!document.hidden && performance.now() - planSoon.since < 1200) { planSoon.t = setTimeout(run, performance.now() - t0 > 4 ? 12 : 0); return; } } end(); };
  if (document.hidden) run(); else planSoon.t = setTimeout(run, 0);
}
/* redraws the In game tab without losing your place: the panel's scroll, and the square or button you're on */
function drawGame() {
  const w = document.getElementById("panelWrap"), y = w.scrollTop, a = document.activeElement, sec = document.getElementById("gamesec"), d = a && a !== document.body && (sec.contains(a) || w.contains(a)) && !a.id ? Object.entries(a.dataset).find(([k]) => !["maybe", "r", "n"].includes(k)) : null;
  renderRoles(); renderAll(); w.scrollTop = y;
  if (d && !a.isConnected) { const n = [...document.querySelectorAll(`[data-${d[0].replace(/[A-Z]/g, x => "-" + x.toLowerCase())}]`)].find(e => e.dataset[d[0]] === d[1]); if (n) n.focus({ preventScroll: true }); }
}
