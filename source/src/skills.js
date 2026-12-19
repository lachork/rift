/* ===== Skill order for this game =====
   Starts from the path's standard max order (ranked data, builds.json "s"), then adapts it to the game:
     - a dangerous lane (they win early trades, the matchup loses in ranked, or an assassin is in your lane): your escape or
       defensive ability comes at level 2 instead of 3
     - a lane partner who can all-in at level 2 (an engage support or carry): your crowd control comes at level 2 to follow up
     - a team that pokes from range: an ability that shields or heals you is maxed second instead of last
   It shows both: the max order and the level 1-6 points, each labelled Standard or Adapted, with a one-line reason.
   Ability roles come from Riot's ability descriptions (escape, defence, crowd control), so this needs no hand-made list. */
const SKILL = (() => {
  const MOB = /\b(dash(es)?|blinks?|leaps?|lunges?|untargetable|jumps?|teleports?|vaults?|rolls?|tumbles?)\b|knocks? (Caitlyn|her|him|them)(self)? back|recoil|(gains?|grants?|bonus|burst of)[^.]{0,30}Move Speed/i;
  const DEF = /(gains? (a )?shield|shield(s|ing)? (her|him|an ally|allies|friendly|itself|themselves)|protecting|Damage Reduction|heals? (her|him|them|it)self|restores? (her|his) Health|invulnerab|spell shield)/i;
  const CC = /(stun|root|immobiliz|knocks? (up|aside)|airborne|charm|fear|taunt|suppress|silence|binds?|snare|slow|pull|sleep|polymorph|ground)/i;
  function roles(c){
    const a = typeof A !== "undefined" && A && A.abil && A.abil[c.id]; if (!a) return null; const out = {};
    for (const x of a.a.slice(1, 4)) out[x.k] = { n: x.n, mob: MOB.test(x.d), def: DEF.test(x.d), cc: CC.test(x.d) };
    return out;
  }
  const maxOf = s => String(s || "").split(">").map(x => x.trim()[0]).filter(k => "QWER".includes(k));
  /* levels for a max order, with one ability pulled forward to level 2 (or the first basic point after level 1) */
  const lvOf = (c, s, early) => { const lv = levelPlan({ ...c, s, lvx: null }).lv.slice(); if (early) { const i = lv.indexOf(early), k = lv.findIndex((x, j) => j >= 1 && x !== "R"); if (k >= 0 && i > k) [lv[i], lv[k]] = [lv[k], lv[i]]; } return lv; };
  /* the plan for you in this game. me: the view (its s is the path's max order), foes: enemy seats */
  function plan(me, foes){
    const std = { s: me.s, lv: levelPlan(me).lv }, M = maxOf(me.s); if (M.length < 3 || M.includes("R")) return { std, adapted: null };
    const R = roles(me); if (!R) return { std, adapted: null };
    let max = M.slice(), early = null, why = [];
    const opp = foes.length ? realOpp(me, foes) : null, P = myPos(me);
    /* the poke rule: a shield or heal on yourself, maxed last, moves to second against a team that wears you down from range */
    const X = foes.length >= 3 ? (() => { try { return THREAT.of(gameCtx(inSeat(me), foes)); } catch (e) { return null; } })() : null;
    const last = M[2], second = M[1];
    if (X && X.poke >= .7 && R[last] && R[last].def && !(R[second] && R[second].def)) { max = [M[0], last, second]; why.push(`${nameList(X.src.poke.slice(0, 2).map(f => f.n))} poke${X.src.poke.length > 1 ? "" : "s"} from range: max ${R[last].n} second for its ${/heal/i.test(R[last].n + " ") ? "heal" : "protection"}`); }
    /* the danger rule: escape or defence at level 2 when your lane is dangerous */
    if (opp && P !== "Jungle") {
      const mu = muWR(me, opp), early0 = opp.pw && me.pw ? opp.pw.c[0] - me.pw.c[0] : 0, assassin = (opp.f || []).includes("burst") && ((opp.f || []).includes("dive") || (opp.f || []).includes("stealth"));
      const danger = (mu && mu.wr < 48.5) || early0 >= 1 || assassin, third = max[2], safe = R[third] && (R[third].mob || R[third].def);
      if (danger && safe) { early = third; why.push(`${opp.n} ${assassin ? "can burst you" : "wins early trades"}: ${R[third].n} at level 2 keeps you safe`); }
    }
    /* the duo rule: your lane partner can start a fight at level 2, so your crowd control comes at 2 */
    if (!early && (P === "Bot" || P === "Support")) {
      const ally = game.ally && byId[game.ally], third = max[2], eng = ally && (ally.f || []).includes("cc") && ((ally.f || []).includes("tank") || (ally.f || []).includes("dive"));
      if (eng && R[third] && R[third].cc && !R[third].mob) { early = third; why.push(`${ally.n} can all-in at level 2: take ${R[third].n} at 2 to follow up`); }
    }
    if (!why.length) return { std, adapted: null };
    const s = max.join(" > "), lv = lvOf(me, s, early);
    if (s === me.s && lv.slice(0, 6).join() === std.lv.slice(0, 6).join()) return { std, adapted: null };
    return { std, adapted: { s, lv, maxChanged: s !== me.s, earlyChanged: lv.slice(0, 6).join() !== std.lv.slice(0, 6).join(), why: why.join(". ") + "." } };
  }
  return { plan, roles };
})();
/* the skill section in a game: the adapted plan when this game calls for one, with the standard one beside it */
function skillGameHTML(me, foes){
  const P = SKILL.plan(me, foes), a = P.adapted;
  const six = lv => `<span class="sk6">${lv.slice(0, 6).map((k, i) => `<b class="${k === "R" ? "r" : ""}" title="Level ${i + 1}">${k}</b>`).join("")}</span>`;
  if (!a) return `<p class="skl"><span class="skt std">Standard</span>Max ${esc(me.s)} · levels 1–6 ${six(P.std.lv)}</p>${levelGrid(me, true)}`;
  return `<p class="skl"><span class="skt ad">Adapted</span>${a.maxChanged ? `Max ${esc(a.s)}` : `Max ${esc(me.s)} (unchanged)`} · levels 1–6 ${six(a.lv)}</p><p class="note skw">${esc(a.why)}</p>
    <p class="skl sko"><span class="skt std">Standard</span>Max ${esc(me.s)} · levels 1–6 ${six(P.std.lv)}</p>${levelGrid({ ...me, s: a.s, lvx: a.lv }, true)}`;
}
