/* ===== Your build: learned from the games you play =====
   The third pick on the In game tab. The desktop app records the items you finish, in the order you finish them (glog e.ord, or e.it for
   older games), and how each game went.
   - Every game gets a score from 0 to 1: half is the win, half is how you played against what's normal for your role (KDA, deaths,
     kill participation, CS a minute, vision), compared with your own average once you have 10 games on the champion.
   - Newer games count more (half as much after 20 games), games from an older patch a bit less, and games against an enemy team like
     this one more, so the build answers the team in front of you.
   - Trust grows with games: under 3 it's Rift's pick while it learns; from 3 it keeps the item you rush and your boots; from 10, up to
     three of your items. Rift fills the rest for this game, so anti-heal against healers and the like still happen.
   - If your items would leave it clearly weaker than Best for this game, only your first item is kept. */
const MINE_MIN = 1, MINE_TRUST = 3, MINE_FULL = 10;
/* games that teach something: recorded by the desktop app, long enough, not against bots, not AFK */
function mineGames(c){
  return glog.filter(g => g.me === c.id && g.auto && !g.bot && (Array.isArray(g.ord) && g.ord.length || Array.isArray(g.it) && g.it.length) && (() => { const s = stOf(g); if (!s || !s.len) return true; return s.len >= 300 && (/Support/.test(g.pos || "") || s.cs / (s.len / 60) >= 1); })());
}
/* what's normal for each role: KDA, deaths in 10 minutes, kill participation, CS a minute, vision a minute (mean, spread) */
const ROLE_BASE = { Top: [[2.6, 1.6], [2.4, 1.2], [.45, .15], [7, 1.2], [.5, .25]], Jungle: [[3, 1.8], [2.2, 1.1], [.6, .15], [5.5, 1.1], [.7, .3]], Mid: [[3, 1.8], [2.2, 1.1], [.55, .15], [7.2, 1.2], [.55, .25]], Bot: [[3, 1.8], [2, 1], [.55, .15], [7.6, 1.2], [.5, .25]], Support: [[3, 1.6], [2.4, 1.1], [.6, .15], [1.2, .6], [1.8, .6]] };
const PLAY_W = { Support: [.3, -.2, .2, 0, .35], other: [.3, -.2, .2, .2, .1] };
function playVec(g){ const s = stOf(g); if (!s || s.partial || !s.len) return null; const m = s.len / 60; return [stKda(s), s.d / m * 10, s.tk ? (s.k + s.a) / Math.max(1, s.tk) : null, s.cs / m, (s.vis || s.w || 0) / m]; }
/* one game, 0 (went badly) to 1 (went very well) */
function gameScore(g, own){
  const v = playVec(g), role = /Support/.test(g.pos || "") ? "Support" : Object.prototype.hasOwnProperty.call(ROLE_BASE, g.pos) ? g.pos : "Mid", B = own || ROLE_BASE[role], W = PLAY_W[role === "Support" ? "Support" : "other"];
  if (!v) return g.win ? .75 : .25;
  let z = 0, wt = 0; v.forEach((x, i) => { if (x == null || !Number.isFinite(x) || !W[i]) return; z += W[i] * Math.max(-2.5, Math.min(2.5, (x - B[i][0]) / B[i][1])); wt += Math.abs(W[i]); });
  return .5 * (g.win ? 1 : 0) + .5 / (1 + Math.exp(-(wt ? z / wt * 1.6 : 0)));
}
/* your own normal on this champion, once you have 10 games: mean and spread of each number */
function ownBase(l){
  const V = l.map(playVec).filter(Boolean); if (V.length < MINE_FULL) return null;
  return [0, 1, 2, 3, 4].map(i => { const x = V.map(v => v[i]).filter(Number.isFinite); if (x.length < 5) return null; const m = x.reduce((t, y) => t + y, 0) / x.length, sd = Math.sqrt(x.reduce((t, y) => t + (y - m) ** 2, 0) / x.length) || 1; return [m, Math.max(sd, .1)]; }).map((b, i) => b || ROLE_BASE.Mid[i]);
}
/* what an enemy team is like: tanks, magic damage, divers, healers, burst */
const teamFacts = ids => { const F = ids.map(i => byId[i]).filter(Boolean), n = Math.max(1, F.length), has = (c, t) => (c.f || []).includes(t); return [F.filter(c => has(c, "tank")).length / n, F.filter(c => c.dt === "AP").length / n, F.filter(c => has(c, "dive")).length / n, F.filter(c => has(c, "heal")).length / n, F.filter(c => has(c, "burst")).length / n]; };
/* your record with one item on this champion, from recorded games */
function itemRec(cid, n){ const l = glog.filter(g => g.me === cid && g.auto && !g.bot && (g.ord || g.it || []).includes(n)); return { n: l.length, w: l.filter(g => g.win).length }; }
const mineCache = new Map();
function mineB(c){
  const l = mineGames(c); if (l.length < MINE_MIN) return null;
  const foes = c.id === game.me ? game.foes.map(i => byId[i]).filter(Boolean) : [], best = foes.length ? bestFor(c, foes) : null, me = inSeat(c);
  const key = c.id + "|" + l.length + "|" + l[0].t + "|" + (best ? bestKey(me, foes) : "") + "|" + myPos(c) + "|" + META.patch; if (mineCache.has(key)) return mineCache.get(key);
  const own = ownBase(l), now = foes.length ? teamFacts(foes.map(f => f.id)) : null, P = l.map(g => gameScore(g, own)), mean = P.reduce((t, x) => t + x, 0) / P.length;
  const item = {}, boots = {}, rush = {};
  l.slice(0, 60).forEach((g, i) => {
    const sim = now && (g.foes || []).length ? Math.max(.25, Math.exp(-teamFacts(g.foes).reduce((t, x, j) => t + (x - now[j]) ** 2, 0) / .5)) : 1;
    const w = Math.pow(.5, i / 20) * (g.p && g.p !== META.patch ? .7 : 1) * sim, p = P[i], list = (Array.isArray(g.ord) && g.ord.length ? g.ord : g.it).filter(n => typeof n === "string" && A.itemMeta[n] && finished(n));
    list.forEach((n, pos) => { const B = BOOTSN.test(n) ? boots : item, x = B[n] || (B[n] = { w: 0, s: 0, n: 0, pos: 0 }); x.w += w; x.s += w * p; x.n++; x.pos += w * pos; });
    const r0 = list.find(n => !BOOTSN.test(n)); if (r0 && Array.isArray(g.ord) && g.ord.length) { const x = rush[r0] || (rush[r0] = { w: 0, s: 0, n: 0, win: 0 }); x.w += w; x.s += w * p; x.n++; if (g.win) x.win++; }
  });
  const known = new Set(best ? [...best.b.core, ...best.b.lt] : [...winB(c).core, ...winB(c).lt]), K = 4;
  const est = (x, n) => (x.s + K * (mean + (known.has(n) ? .05 : 0))) / (x.w + K), se = x => .25 / Math.sqrt(x.w + 1);
  /* boots: the ones you buy most in games that go well */
  const bt = Object.entries(boots).sort((a, b) => est(b[1], b[0]) * b[1].w - est(a[1], a[0]) * a[1].w)[0], src = winB(c);
  const b0 = l.length >= MINE_TRUST && bt ? bt[0] : best ? best.b.b : src.b, room = itemRoom(myPos(c) || c.r, !!b0);
  /* what's locked in from your games */
  let lock = [];
  if (l.length >= MINE_TRUST) {
    const rw = Object.values(rush).reduce((t, x) => t + x.w, 0) || 1, rk = x => est(x, null) + .1 * x.w / rw; /* how well it goes, then how much of your recent play it is */
    const r = Object.entries(rush).filter(([n, x]) => x.n >= 2 && est(x, n) >= mean - .05).sort((a, b) => rk(b[1]) - rk(a[1]))[0];
    if (r) lock.push(r[0]);
    if (l.length >= MINE_FULL) for (const [n] of Object.entries(item).filter(([n, x]) => x.n >= 3 && est(x, n) - se(x) >= mean - .05).sort((a, b) => a[1].pos / a[1].w - b[1].pos / b[1].w)) { if (lock.length >= 3) break; if (!lock.includes(n) && !lock.some(h => EXCL.some(gp => gp.includes(n) && gp.includes(h)))) lock.push(n); }
  }
  { const own = (mineNow(me) || []).filter(n => !BOOTSN.test(n)); lock = GATE.check(me, [...own, ...lock.filter(n => !own.includes(n))], { keep: own }).list; } /* what you've bought this game leads */ /* your habits still go through the item gate: what fails it isn't recommended back to you */
  /* Rift fills the rest for this game, around your items */
  let chosen = [...lock];
  const poor = n => item[n] && item[n].n >= 2 && est(item[n], n) < mean - .15; /* you keep losing with it: not even as filler */
  try {
    if (foes.length) { const X = CALC.ctx({ ...me, core: [...lock, ...me.core], b: b0 }, foes, { team: teamOf(me) }), ban = Object.keys(item).filter(poor), R = CALC.solve(X, { keep: lock, boots: b0 || undefined, ban });
      if (R) { const sc = set => CALC.score(X, [...set, b0].filter(Boolean), 2), bestSet = [...best.b.core, ...best.b.lt].filter(n => !BOOTSN.test(n)); let set = R.set;
        if (lock.length > 1 && sc(bestSet) - sc(set) > .12) { const R1 = CALC.solve(X, { keep: lock.slice(0, 1), boots: b0 || undefined, ban }); if (R1) { set = R1.set; lock = lock.slice(0, 1); } } /* your items would leave it clearly weaker: keep only your first */
        const o = CALC.order(X, set, b0); chosen = [...lock, ...o.filter(n => !lock.includes(n))]; } }
  } catch (e) {}
  const fill = best ? [...best.b.core, ...best.b.lt] : [...src.core, ...src.lt];
  for (const n of fill) { if (chosen.length >= room) break; if (!chosen.includes(n) && !BOOTSN.test(n) && !poor(n) && GATE.ok(me, chosen, n)) chosen.push(n); }
  chosen = GATE.check(me, chosen).list.slice(0, room);
  /* one honest line about why */
  const wins = l.filter(g => g.win).length, r0 = lock[0] && rush[lock[0]], same = best && chosen.every(n => [...best.b.core, ...best.b.lt].includes(n)) && b0 === best.b.b;
  const why = l.length < MINE_TRUST ? `Learning your build: ${l.length} of ${MINE_TRUST} games. Until then it's Rift's pick for this game.`
    : same ? `Rift's pick fits your style: it matches what you win with in your ${l.length} ${esc(c.n)} games (${wins}–${l.length - wins}).`
    : `From your ${l.length} ${esc(c.n)} games (${wins}–${l.length - wins})${r0 ? `: ${r0.win}–${r0.n - r0.win} when you rush ${lock[0]}` : ""}.${lock.length > 1 ? ` ${lock.slice(1).join(" and ")} ${lock.length > 2 ? "are" : "is"} yours too.` : ""} Rift picks the rest for this game.`;
  const b = { ...src, id: "mine", label: "Your build", type: typeOfSet(c, chosen), own: 1, n: undefined, pure: undefined, fun: undefined, off: undefined, view: undefined, room: null,
    core: chosen.slice(0, 3), lt: chosen.slice(3), or: [], b: b0 || "", learned: lock.length, games: l.length, learning: l.length < MINE_TRUST,
    pro: why, con: "It follows what you buy and how those games go, so it keeps changing as you play.", when: "You want to play it your way." };
  const v = { ...seatView(me, viewOf(c, { ...b, id: "mine-" + key })), bid: "mine", blabel: b.label, btype: b.type, bown: true, fixed: chosen.slice(1), mine: lock.length };
  b.view = v; if (mineCache.size > 30) mineCache.clear(); mineCache.set(key, b); return b;
}
