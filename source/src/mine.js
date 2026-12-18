/* ===== Your build: learned from the games you play =====
   The third pick on the In game tab. The desktop app records the items you finish, in the order you finish them (glog e.ord, or e.it for
   older games), and how the game went. Each game gets a score from 0 to 1: the win counts most, then KDA, your share of the team's damage
   (or CS a minute when there's no damage number) and how rarely you died. Newer games count more. Items you buy in games that go well rise;
   items from games that go badly sink. Rift keeps the items you really buy, in the order you buy them, and fills any slot it can't learn yet
   from Best for this game. Two recorded games are enough to start; it keeps changing as you play. */
const MINE_MIN = 2;
function mineGames(c){ return glog.filter(g => g.me === c.id && g.auto && (Array.isArray(g.ord) && g.ord.length || Array.isArray(g.it) && g.it.length)); }
/* one game, 0 (went badly) to 1 (went very well) */
function gameScore(g){
  const s = g.st || {}, kda = Number.isFinite(s.k) ? (s.k + s.a) / Math.max(1, s.d) : null, sh = Number(s.share), cs = s.len > 0 ? s.cs / (s.len / 60) : null;
  let v = g.win ? .62 : .18, n = .8;
  if (kda != null) { v += .1 * Math.min(1, kda / 6); n += .1; }
  if (sh > 0) { v += .06 * Math.min(1, sh / 32); n += .06; } else if (cs != null && !/Support/.test(g.pos || "")) { v += .06 * Math.min(1, cs / 8.5); n += .06; }
  if (Number.isFinite(s.d)) { v += .04 * Math.max(0, 1 - s.d / 9); n += .04; }
  return Math.max(0, Math.min(1, v / n));
}
const mineCache = new Map();
function mineB(c){
  const l = mineGames(c); if (l.length < MINE_MIN) return null;
  const foes = c.id === game.me ? game.foes.map(i => byId[i]).filter(Boolean) : [], best = foes.length ? bestFor(c, foes) : null;
  const key = c.id + "|" + l.length + "|" + l[0].t + "|" + (best ? bestKey(c, foes) : "") + "|" + myPos(c); if (mineCache.has(key)) return mineCache.get(key);
  const item = {}, boots = {};
  l.slice(0, 30).forEach((g, i) => {
    const w = Math.pow(.88, i), p = gameScore(g), list = (Array.isArray(g.ord) && g.ord.length ? g.ord : g.it).filter(n => typeof n === "string" && A.itemMeta[n] && finished(n));
    list.forEach((n, pos) => { const B = BOOTSN.test(n) ? boots : item, x = B[n] || (B[n] = { w: 0, s: 0, n: 0, pos: 0 }); x.w += w; x.s += w * p; x.n++; x.pos += w * pos; });
  });
  const prior = .5, k = 1.2, rate = x => (x.s + prior * k) / (x.w + k);
  /* items you keep buying in games that go well. Items from games that keep going badly drop out; one game is enough only if it went very well */
  const picks = Object.entries(item).filter(([, x]) => x.n >= 2 && rate(x) >= .45 || x.n >= 4 && rate(x) >= .38 || rate(x) >= .62).sort((a, b) => rate(b[1]) * Math.min(1, b[1].n / 2) - rate(a[1]) * Math.min(1, a[1].n / 2) || b[1].n - a[1].n);
  const bt = Object.entries(boots).sort((a, b) => rate(b[1]) * b[1].w - rate(a[1]) * a[1].w)[0], src = winB(c), b0 = bt ? bt[0] : best ? best.b.b : src.b, room = itemRoom(myPos(c) || c.r, !!b0);
  const chosen = []; for (const [n] of picks) { if (chosen.length >= room) break; if (!chosen.some(h => EXCL.some(gp => gp.includes(n) && gp.includes(h)))) chosen.push(n); }
  const learned = chosen.length; chosen.sort((a, b) => item[a].pos / item[a].w - item[b].pos / item[b].w); /* in the order you usually finish them */
  const fill = best ? [...best.b.core, ...best.b.lt] : (winB(c).core || []).concat(winB(c).lt || []);
  const poor = n => item[n] && item[n].n >= 2 && rate(item[n]) < .4; /* you keep losing with it: not even as filler */
  for (const n of fill) { if (chosen.length >= room) break; if (!chosen.includes(n) && !BOOTSN.test(n) && !poor(n) && !EXCL.some(gp => gp.includes(n) && chosen.some(h => gp.includes(h)))) chosen.push(n); }
  const wins = l.filter(g => g.win).length, top = chosen.slice(0, learned)[0];
  const b = { ...src, id: "mine", label: "Your build", type: typeOfSet(c, chosen), own: 1, n: undefined, pure: undefined, fun: undefined, off: undefined, view: undefined, room: null,
    core: chosen.slice(0, 3), lt: chosen.slice(3), or: [], b: b0 || "", learned, games: l.length,
    pro: `Built from your ${l.length} recorded ${esc(c.n)} games (${wins}–${l.length - wins}).${top ? ` You do best when you finish ${top} early.` : ""}${learned < chosen.length ? ` The last ${chosen.length - learned === 1 ? "slot comes" : `${chosen.length - learned} slots come`} from Best for this game until Rift has seen more.` : ""}`,
    con: "It follows what you buy, so it only gets better as you play more games.", when: "You want to play it your way." };
  const v = { ...seatView(inSeat(c), viewOf(c, { ...b, id: "mine-" + key })), bid: "mine", blabel: b.label, btype: b.type, bown: true, fixed: chosen.slice(1), mine: learned };
  b.view = v; if (mineCache.size > 30) mineCache.clear(); mineCache.set(key, b); return b;
}
