/* ===== Seats: every champion in a game, keyed by team + slot =====
   Blind Pick and Swift Play allow the same champion on both teams (never twice on one team). So a champion in a game is a seat:
   its own copy of the champion with side ("me", "ally" or "foe"), slot (its lane) and key ("foe:Bot"). Your Caitlyn and their
   Caitlyn are two objects, and nothing worked out for one (lane, items, matchup, threat) can land on the other.
   game.foes / game.team still store champion ids per team (a team never has the same champion twice), with game.pos / game.apos
   giving each id its slot; the seat objects are made from those.
   RIFT_RULES.allowMirrorChampions (default true): false brings back the old rule, one copy of a champion per game, for manual picks.
   What the live feed or champion select reports is always shown as it is, because that is the real game. */
const RIFT_RULES = { allowMirrorChampions: true };
const seatCache = new Map();
function seatFor(side, id, slot){
  const c = byId[id]; if (!c) return null; slot = slot || c.r;
  const k = side + ":" + id + ":" + slot; let s = seatCache.get(k);
  if (!s || s.base !== c) { s = { ...c, side, slot, key: side + ":" + slot, base: c }; seatCache.set(k, s); if (seatCache.size > 120) seatCache.clear(); }
  return s;
}
const foeSeat = id => seatFor("foe", id, game.pos && game.pos[id]);
const allySeat = id => seatFor("ally", id, game.apos && game.apos[id]);
/* the enemy team as seats, in the order they were added */
const foesNow = () => (game.foes || []).map(foeSeat).filter(Boolean);
/* a stable key for any champion in this game: a seat's own key, or yours */
const seatKeyOf = c => c ? c.key || (c.id === game.me ? "me:" + (myPos(c) || c.r) : "ally:" + c.r) : "";
/* is this champion already on the other team, and does that stop it being picked here? */
const onOtherTeam = (id, side) => side === "foe" ? id === game.me || (game.team || []).includes(id) : (game.foes || []).includes(id);
const mirrorBlocked = (id, side) => !RIFT_RULES.allowMirrorChampions && onOtherTeam(id, side);
const mirrorNote = (c, side) => `${c.n} is on ${side === "foe" ? "your team" : "the enemy team"}, and mirror matches are off.`;
