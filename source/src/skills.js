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
  const lvOf = (c, s, early) => { const lv = levelPlan({ ...c, s }).lv.slice(); if (early) { const i = lv.indexOf(early), k = lv.findIndex((x, j) => j >= 1 && x !== "R"); if (k >= 0 && i > k) [lv[i], lv[k]] = [lv[k], lv[i]]; } return lv; };
  /* the plan for you in this game. me: the view (its s is the path's max order), foes: enemy seats */
  function plan(me, foes){
    const std = { s: me.s, lv: levelPlan(me).lv }, M = maxOf(me.s); if (M.length < 3 || M.includes("R")) return { std, adapted: null };
    const R = roles(me); if (!R) return { std, adapted: null };
    let max = M.slice(), early = null, why = [];
    const opp = foes.length ? realOpp(me, foes) : null, P = myPos(me);
    /* the poke rule: a shield or heal on yourself, maxed last, moves to second against a team that wears you down from range */
    const X = foes.length >= 3 ? (() => { try { return THREAT.of(gameCtx(inSeat(me), foes)); } catch (e) { return null; } })() : null;
    const last = M[2], second = M[1];
    if (X && X.poke >= .7 && R[last] && R[last].def && !(R[second] && R[second].def)) { max = [M[0], last, second]; why.push(`${nameList(X.src.poke.slice(0, 2).map(f => f.n))} poke${X.src.poke.length > 1 ? "" : "s"} from range: max ${R[last].n} (${last}) second for its ${/heal/i.test(R[last].n + " ") ? "heal" : "protection"}`); }
    /* the danger rule: escape or defence at level 2 when your lane is dangerous */
    if (opp && P !== "Jungle" && !swift()) {
      const mu = muWR(me, opp), early0 = opp.pw && me.pw ? opp.pw.c[0] - me.pw.c[0] : 0, assassin = (opp.f || []).includes("burst") && ((opp.f || []).includes("dive") || (opp.f || []).includes("stealth"));
      const danger = (mu && mu.wr < 48.5) || early0 >= 1 || assassin, third = max[2], safe = std.lv.slice(0, 3).includes(third) && R[third] && (R[third].mob || R[third].def);
      if (danger && safe) { early = third; why.push(`${opp.n} ${assassin ? "can burst you" : "wins early trades"}: ${R[third].n} (${third}) at level 2 keeps you safe`); }
    }
    /* the duo rule: your lane partner can start a fight at level 2, so your crowd control comes at 2 */
    if (!early && !swift() && (P === "Bot" || P === "Support")) {
      const ally = game.ally && byId[game.ally], third = max[2], eng = ally && (ally.f || []).includes("cc") && ((ally.f || []).includes("tank") || (ally.f || []).includes("dive"));
      if (eng && std.lv.slice(0, 3).includes(third) && R[third] && R[third].cc && !R[third].mob) { early = third; why.push(`${ally.n} can all-in at level 2: take ${R[third].n} (${third}) at level 2 to follow up`); }
    }
    if (!why.length) return { std, adapted: null };
    const s = max.join(" > "), lv = lvOf(me, s, early);
    if (s === me.s && lv.slice(0, 6).join() === std.lv.slice(0, 6).join()) return { std, adapted: null };
    return { std, adapted: { s, lv, maxChanged: s !== me.s, earlyChanged: lv.slice(0, 6).join() !== std.lv.slice(0, 6).join(), why: why.join(". ") + "." } };
  }
  return { plan, roles };
})();
/* ===== Skill order and combo: the block right under the items =====
   The champion's Build tab and In game's Build tab both draw it from here, so they always agree. Each half is the same pattern: what to press, then one
   short sentence on why. Skill order: which ability to finish first and the key for each level, 1 to 18. Combo: the keys in order, and the replay opens
   right there. In a game the order is the adapted one (SKILL.plan) with its reason, and the desktop app marks the level you're on. */
let liveLv = null, skcOpen = null; /* your level in the match the desktop app follows; the champion whose replay is open in the block */
const nameOf = (c, k) => { const ab = abilities(c), n = ab ? ab.a["PQWER".indexOf(k)].n : ""; return !n || n.includes(" / ") ? k : `${n} (${k})`; }; /* an ability with two forms has two names, so it goes by its key */
function skillGameHTML(me, foes, inGame = true){
  const P = inGame ? SKILL.plan(me, foes) : { std: { s: me.s, lv: levelPlan(me).lv }, adapted: null }, a = P.adapted, use = a || P.std, lv = use.lv, std = P.std.lv;
  if (!lv.length) return `<h3><span class="h3t">Skill order${q("skill")}</span></h3><p class="skc-say">Take attack damage first: ${esc(me.n)}'s points go into stats, not abilities.</p>`;
  const o = use.s.split(">").map(x => x.trim()[0]), four = o.includes("R"), rank = k => k === "R" && !four ? "r" : `k${Math.min(2, o.indexOf(k) < 0 ? 2 : o.indexOf(k))}`, now = inGame && liveLv && liveLv.c === me.id ? Math.min(18, liveLv.lv) : 0;
  const ico = k => { const st = abilIco(me, k, 24), ab = abilities(me); return `<span class="o" title="${esc(ab ? ab.a["PQWER".indexOf(k)].n : k)}">${st ? `<span class="ico" style="${st}"></span>` : ""}${k}</span>`; };
  const was = `Standard order: ${P.std.s}, starting ${std.slice(0, 3).join(", ")}`, diff = i => a && std[i] !== lv[i] && i < 9, given = inGame && swift() ? 3 : 0;
  return `<h3><span class="h3t">Skill order${q("skill")}</span><span class="order" title="${a ? "Adapted for this game. " : ""}${esc(was)}">${o.slice(0, 3).map(ico).join('<span class="gt" aria-hidden="true">›</span>')}</span>${a ? `<span class="skt ad" title="${esc(was)}">Adapted</span>` : ""}</h3>
    <ol class="skc-lv" aria-label="Which ability to level up at each level">${lv.map((k, i) => `<li class="${rank(k)}${diff(i) ? " ch" : ""}${now === i + 1 ? " now" : now > i ? " done" : ""}${i < given ? " giv" : ""}"${diff(i) ? ` title="Usually ${std[i]}"` : i < given ? ' title="Swiftplay starts you at level 3 with these"' : ""}><small>${i + 1}</small><b>${k}</b></li>`).join("")}</ol>
    <p class="skc-say">${now ? `<b>Level ${now}: put your point in ${esc(nameOf(me, lv[now - 1]))}.</b>` : esc(a ? shortOf(a.why) : maxWhy(me, o[0]))}</p>`;
}
/* when to use the combo, in one short sentence: written by hand where it needs it (COMBO_WHEN), otherwise from what the first step does (moves.json).
   full adds the note about R, for the Play tab */
function comboWhen(c, full = false){
  const S = COMBO.steps(c), all = S.flatMap(s => s.acts), a = all[0]; if (!a) return "";
  const K = a.k[0].toUpperCase(), key = /^[QWER]$/.test(K) && a.k.length < 3, N = key ? nameOf(c, K) : "", w = a.mv.split("+").flatMap(p => p.split(" ")), shape = w[0].replace(/\d$/, "");
  const HARD = { stun: "stuns them", root: "holds them in place", up: "knocks them up", charm: "charms them", fear: "makes them run away", sleep: "puts them to sleep", taunt: "makes them attack you", push: "knocks them back", drag: "pulls them in", hook: "pulls them in", pull: "pulls them in", chain: "pulls you to them", silence: "silences them", blind: "blinds them", hold: "holds them down" }, cc = Object.keys(HARD).find(k => w.includes(k));
  const inn = ["dash", "leap", "chain", "past", "blink"].includes(shape), hasR = all.some(x => /^[Rr]$/.test(x.k)), firstR = K === "R" && key || a.k === "Flash" || a.k === "charge", free = (SKILL_X[c.n] || {}).free;
  const t = COMBO_WHEN[c.n] || (a.k === "AA" ? "Walk into attack range first, then start with a basic attack." : !key ? ""
    : inn && cc ? `Use ${N} when they're alone or their escape is down: it jumps you in and ${HARD[cc]}.` : inn ? `Go in with ${N} right after they've used their best ability, or when they're low.`
    : cc && shape === "hit" ? `Walk up and hit them with ${N}: it ${HARD[cc]}, so the rest lands.` : cc ? `Wait for a clear shot with ${N}: it ${HARD[cc]}, so the rest lands.` : w.includes("slow") ? `Start with ${N}: it slows them, so the rest is easier to land.`
    : ["buff", "hide", "ally", "shield"].includes(shape) ? `Press ${N} just before you fight, then go in.` : ["step", "side", "retreat"].includes(shape) ? `Use ${N} to get into range, then press the rest quickly.`
    : ["hit", "spin", "aura", "nova", "cone", "crack"].includes(shape) ? `Walk up close, then start with ${N}.` : `Open with ${N} from range, and follow up only if it lands.`);
  return !full || free || c.n === "Udyr" ? t : `${t}${firstR ? " It needs R, so it starts at level 6." : hasR ? " Before level 6, do the same without R." : ""}`;
}
const COMBO_WHEN = {
  "Aatrox": "The edge of each Q knocks them up, so press E during the swing to line it up.",
  "Annie": "Cast four spells to get your stun ready, then Flash in and press R: everyone it lands on is stunned.",
  "Anivia": "Press Q again as it reaches them: that's what stuns.",
  "Aphelios": "Look at which gun you're holding first: each one has its own Q.",
  "Azir": "Put a soldier (W) next to them first: your attacks and Q come from it.",
  "Bard": "Aim Q so there's a wall or another enemy behind them, or it won't stun.",
  "Brand": "Hit them with E first: Q stuns anyone who's burning.",
  "Briar": "Press W only when you can win the fight: she runs at the nearest enemy and you can't stop her.",
  "Caitlyn": "Put the trap (W) where they want to walk: a trapped enemy gives you a free Headshot.",
  "Camille": "Press Q once early: the second press hits much harder if you wait a moment.",
  "Cassiopeia": "Poison them with Q first, then keep pressing E: it hits harder while they're poisoned.",
  "Corki": "Turn on Gatling Gun (E) when they're in front of you, then press the rest while it shoots.",
  "Diana": "Land Q first: it lets E come straight back, so you can dash twice.",
  "Draven": "Spin an axe (Q) before you attack, and walk to where it lands to catch it.",
  "Evelynn": "Put W on them and wait until the mark is full: your next hit then charms them.",
  "Fiddlesticks": "Channel R where they can't see you, in the fog or a brush, and land on top of them.",
  "Fiora": "Aim Q at the lit edge around them (the vital): that's where it hurts most.",
  "Gangplank": "Put a barrel down early, then shoot it with Q when it's on its last bar of health.",
  "Gnar": "Hit three times as small Gnar, and save E, W and R for when you turn big.",
  "Heimerdinger": "Set your turrets up first, then fight right next to them.",
  "Illaoi": "Pull out their spirit with E, then hit it: the damage reaches them too.",
  "Irelia": "Place E twice so the line between them crosses your target: it stuns, and Q comes back on a marked enemy.",
  "Jarvan IV": "Throw the flag (E) just behind them, then Q to it: flying to the flag knocks them up.",
  "Jax": "Start E first, then jump in with Q: when E ends it stuns everyone next to you.",
  "Jayce": "Put the gate (E) down and shoot Q through it, then swap to hammer when they're close.",
  "Jhin": "Attack first or follow your support: W only roots someone your team just hit.",
  "Kalista": "Attack as often as you can, then pull all the spears out with E when it will finish them.",
  "Karma": "Press Mantra (R) right before Q: it makes your next ability stronger.",
  "Karthus": "Aim Q where they're about to walk: it hits a spot on the ground.",
  "Katarina": "Drop a dagger with Q, then E onto it once they've used their stuns.",
  "LeBlanc": "Q marks them and your next ability sets it off, so press it right after.",
  "Lee Sin": "Press Q again only if the first one hit and you want the fight: it flies you to them.",
  "Lissandra": "Send the claw out with E, then press E again to jump to it once they've used their escape.",
  "Lucian": "Attack after every ability: each one makes your next attack hit twice.",
  "Malphite": "R knocks up everyone it hits, so Flash first only when they're just out of reach.",
  "Miss Fortune": "Shoot a minion that's in front of them with Q: it bounces to whoever is behind.",
  "Nami": "Put E on your bot laner just before they attack: their hits then slow.",
  "Nidalee": "Throw the spear (Q) from far away: it hurts more the farther it flies.",
  "Orianna": "Move the ball onto them with Q first: everything else comes from the ball.",
  "Poppy": "Stand so there's a wall behind them: E into a wall stuns.",
  "Rengar": "Start from a brush, where your attack leaps at them.",
  "Ryze": "Press E first: it marks them, so W holds them in place instead of only slowing.",
  "Sett": "Walk in with Q: it makes you faster and your next two hits stronger.",
  "Shaco": "Q makes you invisible, so come out behind them: hits from the back hurt more.",
  "Shen": "Press Q to pull your sword through them, then taunt with E.",
  "Singed": "Turn the poison on (Q) and run past them, so they chase you through it.",
  "Sona": "Every third ability makes your next attack stronger, so use that attack on a champion.",
  "Soraka": "Hit an enemy with Q to heal yourself, then use that health to heal an ally with W.",
  "Sylas": "Press E once to dash and again to throw the chain, which pulls you to them.",
  "Syndra": "Put a ball down (Q), then push it into them with E: that stuns.",
  "Taliyah": "W throws them, so aim it to land them on your rocks (E).",
  "Teemo": "Blind them first (Q) so their attacks miss, then hit them while they can't fight back.",
  "Tristana": "E sticks a bomb on them and every attack makes it bigger, so hit them a few times.",
  "Twisted Fate": "Lock in the gold card (W), then attack to throw it: it stuns, so Q can't be dodged.",
  "Twitch": "Sneak up with Q, attack until the poison has built up, then press E.",
  "Varus": "Attack three times first, then hit them with an ability: it bursts the stacks.",
  "Vayne": "Stand so there's a wall behind them, using Q to get there: E into a wall stuns.",
  "Veigar": "Place the cage (E) so its edge is on them: only the wall stuns.",
  "Viktor": "Open with Q when you want to trade hits: it gives you a shield.",
  "Vladimir": "Hold E while you walk at them and let go up close, when your Q glows red.",
  "Volibear": "Run at them with Q when their escape is down: the hit stuns.",
  "Xayah": "Lay feathers behind them with attacks and Q, then call them back with E: three feathers root.",
  "Yasuo": "Save the third Q (the tornado): R only works on someone in the air.",
  "Yone": "Start E when you can land R or your third Q: it lets you fight, then snaps you back.",
  "Yorick": "Make graves with Q first, so your ghouls can run at whoever E hits.",
  "Yuumi": "Stay on your ally and steer Q into the enemy: it slows them for your partner.",
  "Zed": "Throw the shadow (W) toward them first: it copies E and Q, so you hit twice.",
  "Zeri": "Let your attack charge to full and hit them with it, then keep pressing Q.",
  "Zilean": "Stick one bomb on them, then a second one: two bombs stun."
};
/* the whole block. foes: null on the champion's page. The replay (.cv) sits beside the .combo row it lights up, across the full width */
function skillComboHTML(v, foes){
  const g = !!foes, open = skcOpen === v.id, L = g ? [laneOpp(v, foes), ...foes].filter(Boolean) : undefined;
  return `<section class="sec skc" data-skc="${v.id}"><div class="skc-in"><div class="skc-s"${g ? " data-skl" : ""}>${skillGameHTML(v, foes || [], g)}</div>
    <div class="skc-c"><h3><span class="h3t">Combo${q("combo")}</span><button type="button" class="pinb skc-w" data-skcv="${v.id}" aria-expanded="${open}">${open ? `${ICON.x}Close` : `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6L19 12z"/></svg>Watch it`}</button></h3>
      <div class="combo">${comboHTML(v, 36)}</div><p class="skc-say">${esc(comboWhen(v))}</p></div>${open ? COMBO.html(v, L) : ""}</div></section>`;
}
/* Watch it: the replay opens under the keys and starts by itself (with motion off it waits for you) */
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-skcv]"); if (!b) return;
  const id = b.dataset.skcv; skcOpen = skcOpen === id ? null : id; keepScroll(); if (!skcOpen) return;
  let n = 0; const go = () => { const el = document.querySelector(`.skc .cv[data-cv="${CSS.escape(id)}"]`); if (!el) return; if (!el.P) { if (++n < 40) setTimeout(go, 50); return; } el.scrollIntoView({ block: "nearest", behavior: FX.level ? "smooth" : "auto" }); if (FX.level) { el.P.play(0); setTimeout(() => el.isConnected && el.scrollIntoView({ block: "nearest", behavior: "smooth" }), 120); } }; go(); }); /* once it plays it has a caption, so it is taller: the second look brings that and the buttons into view on a phone */
/* the level you're on, from the same game feed that fills in your teams. Only the level line is redrawn, so a replay that's playing isn't disturbed */
function setLiveLv(c, lv){
  const was = liveLv; liveLv = c && lv >= 1 ? { c, lv: Math.min(18, Math.round(lv)) } : null; if ((was && was.lv) === (liveLv && liveLv.lv) && (was && was.c) === (liveLv && liveLv.c)) return;
  const el = document.querySelector(".skc-s[data-skl]"), me = el && mode === "game" && gameView(); if (me && el.closest(".skc").dataset.skc === me.id) el.innerHTML = skillGameHTML(me, foesNow());
}
if (window.riftHost && typeof riftHost.onLive === "function") riftHost.onLive(m => { try {
  if (m && m.state && m.state !== "game") return setLiveLv(null); const g = m && m.game; if (!g) return; if (g.result || !g.rift) return setLiveLv(null);
  const p = (g.players || []).find(x => x.me), c = game.me && byId[game.me]; if (!p || !p.st || !c || (String(p.id).toLowerCase() !== c.id.toLowerCase() && p.name !== c.n)) return setLiveLv(null); setLiveLv(c.id, Number(p.st.lv)); } catch (e) { /* a feed Rift can't read just means no level mark */ } });
