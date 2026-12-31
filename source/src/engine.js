/* ===== Which build fits this game =====
   Every build starts from its ranked results, then gains or loses points for what is actually in the game: how tanky, squishy, mobile or
   magic-heavy the enemy is, what your own team is missing, the build you saved as yours and how you've done with it.
   FIT says how much each kind of build cares about each fact; a build can carry its own extra weights (b.fit in builds.json). */
const FIT = {
  crit: { tank: .25, squish: .1, front: .35, dive: -.3, healy: .1 },
  lethality: { squish: .5, tank: -.8, front: 0, allAD: -.3 },
  onhit: { tank: .75, squish: -.15, front: .15 },
  bruiser: { dive: .3, burst: .35, noFront: .6, kite: -.35, tank: .1 },
  ap: { needAP: 1.7, allAP: -1.4, squish: .15, enemyArmor: .4 },
  tank: { noFront: 1.6, twoFront: -.8, burst: .2, kite: -.2 },
  enchanter: { carry: .8 }
};
const isSquishy = f => !(f.f || []).includes("tank") && ["marksman", "mage", "enchanter", "assassin"].includes(kindOf(f));
function gameFacts(me, foes){
  const al = teamOf(me), has = (c, t) => (c.f || []).includes(t), nm = l => nameList(l.slice(0, 3).map(c => c.n));
  const tanks = foes.filter(f => has(f, "tank")), sq = foes.filter(isSquishy), dv = foes.filter(f => has(f, "dive")), bu = foes.filter(f => has(f, "burst")), rg = foes.filter(f => has(f, "ranged")), hl = foes.filter(f => has(f, "heal"));
  const front = al.filter(c => has(c, "tank")), apA = al.length ? al.reduce((t, c) => t + (c.dt === "AP" ? 1 : c.dt === "AD" ? 0 : .5), 0) / al.length : .5;
  const apE = foes.length ? foes.reduce((t, c) => t + (c.dt === "AP" ? 1 : c.dt === "AD" ? 0 : .5), 0) / foes.length : .5;
  const k = foes.length / 5, F = {};
  const put = (id, v, txt) => { if (v) F[id] = { v, txt }; };
  if (foes.length >= 2) {
    put("tank", (tanks.length - 1) * (tanks.length ? 1 : k), tanks.length ? `${nm(tanks)} ${tanks.length > 1 ? "are" : "is"} tanky` : "They have no real tank");
    put("squish", (sq.length - 3) * (sq.length > 3 ? 1 : k), sq.length >= 3 ? `${nm(sq)} are squishy` : `Only ${sq.length || "none"} of them ${sq.length === 1 ? "is" : "are"} squishy`);
    if (dv.length >= 2) put("dive", dv.length - 1, `${nm(dv)} will dive you`);
    if (bu.length >= 2) put("burst", 1, `${nm(bu)} can burst you`);
    if (rg.length >= 4) put("kite", rg.length - 3, "Most of them fight from range");
    if (hl.length >= 2) put("healy", 1, `${nm(hl)} heal a lot`);
    if (foes.length >= 3 && apE >= .6) put("enemyAP", 1, "Their team is mostly magic damage");
    if (foes.length >= 3 && apE <= .35) put("enemyAD", 1, "Their team is mostly physical damage");
    if (tanks.length >= 2 || (foes.length >= 3 && foes.filter(f => kindOf(f) === "fighter" || kindOf(f) === "tank").length >= 3)) put("enemyArmor", 1, "Their front line will build armor");
    const ml = foes.filter(f => !has(f, "ranged")); if (ml.length >= 3) put("melee", ml.length - 2, `${nm(ml)} have to walk up to you`);
  }
  if (al.length >= 2) {
    if (apA <= .25) put("needAP", 1, "Your team has almost no magic damage");
    if (apA >= .75) put("allAP", 1, "Your team is already nearly all magic damage");
    if (apA <= .1) put("allAD", 1, "Your team is already all physical damage");
    if (!front.length && al.length >= 3) put("noFront", 1, "Nobody on your team can take the hits");
    if (front.length) put("front", 1, `${nm(front)} can stand in front of you`);
    if (front.length >= 2) put("twoFront", 1, `You already have ${nm(front)} up front`);
    const carry = al.find(c => c.r === "Bot" || has(c, "crit")); if (carry) put("carry", 1, `${carry.n} is worth protecting`);
  }
  return { F, al, tanks, sq, dv, bu, apA, apE };
}
const FIT_SAY = {
  tank: { onhit: ["on-hit damage cuts through them", "on-hit is wasted without them"], crit: ["crit with armor penetration handles them", ""], lethality: ["armor pen items barely scratch them", "armor pen items hit at full strength"], bruiser: ["you'll need lasting damage", ""], ap: ["", ""] },
  squish: { lethality: ["armor pen items delete them", "armor pen items have few good targets"], ap: ["burst can kill them outright", ""], crit: ["they die to a few crits", ""], onhit: ["they die before on-hit damage stacks up", "fights last long enough for on-hit damage"] },
  dive: { bruiser: "you need to survive the jump", crit: "you'd be an easy target", tank: "you can take it" }, burst: { bruiser: "the extra health keeps you alive", tank: "you can soak it" },
  kite: { bruiser: "you'd struggle to reach them", tank: "you'd struggle to reach them" }, needAP: { ap: "they can't just stack armor" }, allAP: { ap: "one magic resist item would blunt everyone" },
  noFront: { tank: "you'd give the team a front line", bruiser: "you'd give the team some durability" }, twoFront: { tank: "more damage is worth more than another tank" },
  front: { crit: "you can attack from safety", onhit: "you can keep attacking" }, allAD: { lethality: "expect them to stack armor" }, enemyArmor: { ap: "magic damage goes around it" },
  enemyAP: { tank: "magic resist pays off" }, enemyAD: { tank: "armor pays off" }, melee: {}, healy: { crit: "Mortal Reminder fits this build" }, carry: { enchanter: "shields multiply their damage" }
};
const myRec = (cid, bid) => { const l = glog.filter(g => g.me === cid && (!bid || g.bld === bid)); return { n: l.length, w: l.filter(g => g.win).length }; };
function rankBuilds(me, foes){
  const bs = buildsOf(me), { F } = gameFacts(me, foes), st = bs.filter(b => b.n), mean = st.length ? st.reduce((t, b) => t + b.n[0], 0) / st.length : 0;
  return bs.map((b, i) => {
    const why = []; let s = i === 0 ? .25 : 0;
    if (b.n && st.length > 1) { const d = Math.max(-3, Math.min(3, (b.n[0] - mean) * b.n[1] / (b.n[1] + 1500))) * .45; s += d; if (Math.abs(d) >= .3) why.push({ v: d, t: `${b.n[0].toFixed(1)}% of ranked games with these items were won, ${d > 0 ? "better" : "worse"} than ${me.n}'s other ranked build` }); }
    if (!b.n) s -= b.own ? .5 : .3; if (b.off) s -= 1.3; if (b.slot) s -= 3; /* an extra path is chosen by hand, never suggested */
    const fit = { ...(FIT[b.type] || {}) }; for (const [k, w] of Object.entries(b.fit || {})) fit[k] = (fit[k] || 0) + w;
    for (const [k, w] of Object.entries(fit)) { const f = F[k]; if (!f || !w) continue; const d = w * f.v; s += d; if (Math.abs(d) < .2) continue;
      let say = (FIT_SAY[k] || {})[b.type]; if (Array.isArray(say)) say = say[f.v > 0 ? 0 : 1]; if (b.say && b.say[k]) say = b.say[k];
      why.push({ v: d, t: f.txt + (say ? `, ${d > 0 && /wasted|barely|few good|struggle|easy target|stack armor$|blunt|worth more/.test(say) ? "so" : "so"} ${say}` : "") }); }
    if (pinned[me.id] === b.id) { s += .9; why.push({ v: .9, t: "It's the build you saved as yours" }); }
    const r = myRec(me.id, b.id); if (r.n >= 3) { const d = Math.max(-.8, Math.min(.8, (r.w / r.n - .5) * 2)); s += d; if (Math.abs(d) >= .2) why.push({ v: d, t: `You've won ${r.w} of your ${r.n} logged games with it` }); }
    return { b, s, why: why.sort((x, y) => Math.abs(y.v) - Math.abs(x.v)) };
  }).sort((x, y) => y.s - x.s);
}
/* ===== The three picks on the In game tab =====
   1 Best for this game: worked out for your teammates and the enemy team (bestFor), then re-planned from what the enemies buy (react.js). Every match opens on it.
   2 Most winning: the path with the best ranked win rate. 3 The strict path: every item has lethality, or magic pen for magic damage (lethal.js).
   Your build, learned from what you buy (mine.js), is one tap away under the picks and shows as a fourth card while you use it.
   A pick you tap counts for this match only (game.bld, with the match it was tapped in): the next one opens on Best for this game again. */
/* Most winning: the best win rate among paths with plenty of games (at least 1,000, and a tenth of this champion's games), pulled toward the
   champion's average so a small sample can't win on luck */
const winB = c => { const l = buildsOf(c), r = l.filter(b => b.n), tot = r.reduce((t, b) => t + b.n[1], 0), avg = tot ? r.reduce((t, b) => t + b.n[0] * b.n[1], 0) / tot : 50, sm = b => (b.n[0] * b.n[1] + avg * 1500) / (b.n[1] + 1500), solid = r.filter(b => b.n[1] >= Math.max(1000, tot * .1));
  return (solid.length ? solid : r).sort((a, b) => sm(b) - sm(a))[0] || l[0]; };
/* Best for this game before the enemy team is in: the champion's standard path, said as such. It turns into the real thing with the first enemy */
const stdBs = new Map();
function stdB(me){ const w = winB(me), k = me.id + w.id + myPos(me); if (!stdBs.has(k)) { if (stdBs.size > 40) stdBs.clear(); const v = seatView(inSeat(me), viewOf(byId[me.id], w)); stdBs.set(k, { ...w, id: "best", label: "Best for this game", n: undefined, std: 1, from: w.label, view: { ...v, bid: "best", blabel: "Best for this game", std: 1 } }); } return stdBs.get(k); }
/* the pick you tapped, if it was in this match */
const tapped = me => { const b = game.bld; return b && b.c === me.id && (b.m == null || b.m === (game.lk || "")) ? b.b : null; };
/* the build used everywhere in a game: the one you tapped in this match, or Best for this game */
function gamePick(me, foes){
  const R = rankBuilds(me, foes), best = bestFor(me, foes), top = { b: best ? best.b : stdB(me), s: 99, why: [] };
  const id = tapped(me), xb = id === "mine" ? mineB(me) : id === "lethal" ? strictB(me, foes) : null, lock = id && id !== "best" && (R.find(x => x.b.id === id) || (xb && { b: xb, s: 0, why: [] }));
  return { R, best, cur: lock || top, locked: !!lock };
}
const gameView = () => { const me = byId[game.me], foes = game.foes.map(id => byId[id]).filter(Boolean); return me ? gameViewOf(me, foes, gamePick(me, foes).cur.b) : null; };
/* how well each path suits this game, in one short word: the calculator decides, and falls back to the fit rules without it */
function pathNote(me, foes, R){
  const S = pathScores(me, foes), top = R[0];
  return b => { const rec = myRec(me.id, b.id); if (rec.n >= 3) return [`You're ${rec.w}–${rec.n - rec.w} on it`, rec.w * 2 > rec.n ? "g" : rec.w * 2 < rec.n ? "b" : ""]; if (b.fun) return ["For fun", ""]; const y = S && S.find(x => x.b === b);
    if (y && CALC.kitOf(inSeat(me)).k !== "E") { const d = S[0].v - y.v; return d < .07 ? ["Within 7% of Best", "g"] : d < .16 ? ["Close to Best", ""] : d < .34 ? ["Okay here", ""] : ["Poor fit", "b"]; }
    const x = R.find(z => z.b === b), d = top.s - (x ? x.s : -9); return d <= 0 ? ["Best of these", "g"] : d < .6 ? ["Close", ""] : d < 1.6 ? ["Okay here", ""] : ["Poor fit", "b"]; };
}
/* the three picks side by side. A path that isn't one of them (yours, or one chosen on the champion's page) shows as a fourth while it's in use */
function gameTabs(me, foes, R, best, cur){
  const w = winB(me), sx = strictB(me, foes), fit = sx && foes.length ? LETHAL.fit(me, foes) : null, team = teamOf(me).length, note = foes.length ? pathNote(me, foes, R) : null, l = buildsOf(me), b1 = best ? best.b : stdB(me);
  const card = (key, on, ico, title, sub, k = "", off = false, cls = "") => `<button type="button" class="${cls}" data-gbuild="${key}" aria-pressed="${on}"${off ? ' aria-disabled="true"' : ""}>${ico}<span><strong>${title}</strong><small class="${k}">${sub}</small></span>${SWITCHES.build(key, on && tapped(me) === key)}</button>`;
  const [wn, wk] = note ? note(w) : ["", ""];
  const cards = [
    card("best", cur === b1, itemIco(b1.view.core[0], 34), "Best for this game", best ? `For ${team ? `your ${team} teammate${team > 1 ? "s" : ""} and ` : ""}${foes.length === 1 ? "this enemy" : `these ${foes.length} enemies`}` : "Adjusts when enemies are in", "", false, "gbest"),
    card(w.id, cur === w, itemIco(pathIco(l, w), 34), "Most winning", `${esc(w.label)}${w.n ? `, <b class="${w.n[1] < 300 ? "few" : ""}">${w.n[0].toFixed(1)}%</b> wins` : ""}${wn && /You're/.test(wn) ? `<br>You ${wn.replace(/^You're | on it$/g, "")}` : ""}`, /You're/.test(wn) ? wk : ""),
    ...(sx ? [card("lethal", cur === sx, itemIco(sx.core[0], 34), esc(sx.label), fit ? fit.word : sx.kind === "leth" ? "Every item has lethality" : "All the magic pen there is", fit ? ["b", "", "g"][fit.lv] : "")] : []),
    ...l.filter(b => b.slot).map(b => card(b.id, cur === b, itemIco(b.core[0], 34), esc(b.label), "Biggest Q burst"))
  ];
  if (![b1, w, sx, ...l.filter(b => b.slot)].filter(Boolean).includes(cur)) cards.push(cur.id === "mine" ? card("mine", true, itemIco(cur.core[0], 34), "Your build", cur.learning ? `Learning: ${cur.games} of ${MINE_TRUST} games` : `From your ${cur.games} games`, "", false, "gmine") : card(cur.id, true, itemIco(pathIco(l, cur) || cur.core[0], 34), esc(cur.label), "Chosen on the champion page"));
  return `<div class="btabs gpicks n${cards.length}" role="group" aria-label="Choose your build for this game">${cards.join("")}</div>`;
}
/* Best for this game, next to Most winning, in one short sentence (the same numbers as bestLine in best.js). Once they buy things it says whether that changed the build */
function pathWhy(me, foes){
  const S = pathScores(me, foes), t = bestLine(me, foes); if (!S) return ""; if (/live-upd/.test(t)) return t; const a = S[0], u = S.find(x => x.b === winB(byId[me.id])) || S[1];
  const d = u ? pctMore(a.r.kill, u.r.kill) : 0, l = u ? pctMore(a.r.live, u.r.live) : 0, p = []; if (d >= 3) p.push(`<b>${d}% more damage</b>`); if (l >= 3) p.push(l >= 90 ? `<b>${(1 + l / 100).toFixed(1)} times the survival</b>` : `<b>${l}% more survival</b>`);
  return CALC.kitOf(me).k === "E" ? "Picked for who you're protecting and who they have." : p.length ? `${p.join(" and ")} ${l >= 90 && p.length === 1 ? "of" : "than"} Most winning.` : "As strong as Most winning here, so either is right.";
}
/* the build learned from your own games: a link in About this path, not a card, until you use it */
const mineLink = (me, cur) => { const m = cur.id === "mine" ? null : mineB(me); return m ? `<p class="note"><button type="button" class="linkbtn" data-gbuild="mine">Use your build (${m.learning ? `learning, ${m.games} of ${MINE_TRUST} games` : `from your ${m.games} games`})</button></p>` : ""; };
function verdictHTML(me, foes){
  const { R, cur, best } = gamePick(me, foes), b = cur.b;
  if (b.std) return `<section class="sec verdict">${gameTabs(me, foes, R, best, b)}<p class="pwhy">${esc(me.n)}'s standard ${esc(b.from)} path for now. It adjusts when enemies are in, and again as they buy items.</p></section>`;
  if (b.id === "lethal") { const f = foes.length ? LETHAL.fit(me, foes) : null; return `<section class="sec verdict">${gameTabs(me, foes, R, best, b)}<p class="pwhy">${esc(f ? f.text : b.pro)}</p></section>`; }
  if (!foes.length) return `<section class="sec verdict">${gameTabs(me, foes, R, best, b)}<p class="pwhy">${esc(b.pro || b.when || "")}</p></section>`;
  if (best && b === best.b) return `<section class="sec verdict">${gameTabs(me, foes, R, best, b)}<p class="pwhy">${pathWhy(me, foes)}</p></section>`;
  if (b.pure === "shot") return `<section class="sec verdict">${gameTabs(me, foes, R, best, b)}<p class="pwhy">${esc(SHOT.say(me, foes, gameViewOf(me, foes, b)) || b.pro)}</p></section>`;
  /* a ready-made path: what it is in one line, and what was changed on it for this game */
  const v = gameViewOf(me, foes, b), src = new Set([...b.core, ...(b.lt || []), ...(b.or || [])]), ch = [...new Set([...(v.react || []).map(c => c.n), ...[...v.core, ...v.lt].filter(n => !src.has(n))])].slice(0, 2), is = b.id === "mine" ? b.pro : b.n ? `Wins ${b.n[0].toFixed(1)}% of ${fmtG(b.n[1])} ranked games.` : b.pro || b.when || "";
  return `<section class="sec verdict">${gameTabs(me, foes, R, best, b)}<p class="pwhy">${esc(is)}${ch.length && b.id !== "mine" ? ` Changed for this game: ${esc(nameList(ch))}.` : ""}</p></section>`;
}
/* ----- two teams side by side ----- */
const COMP = [
  ["Front line", "Champions who can take hits for the team", c => ((c.f || []).includes("tank") ? 1 : kindOf(c) === "fighter" ? .35 : 0), 2],
  ["Starting fights", "Crowd control on someone who can walk or dash in", c => ((c.f || []).includes("cc") && ((c.f || []).includes("tank") || (c.f || []).includes("dive")) ? 1 : (c.f || []).includes("cc") ? .3 : 0), 2.2],
  ["Burst", "Killing one target before it can react", c => ((c.f || []).includes("burst") ? 1 : 0), 3],
  ["Long fights", "Steady damage and healing over time", c => ((c.f || []).includes("aa") ? .8 : 0) + ((c.f || []).includes("heal") ? .5 : 0) + (kindOf(c) === "fighter" ? .3 : 0), 3],
  ["Range", "Hitting first from a safe distance", c => ((c.f || []).includes("ranged") ? 1 : 0), 4],
  ["Late game", "How strong the team gets after 25 minutes", c => ((c.pw && c.pw.c[2]) || 2) - 1.4, 5]
];
function compareHTML(me, foes){
  const al = teamOf(me); if (al.length < 2 || foes.length < 3) return "";
  const team = [me, ...al], sc = (l, f, mx) => Math.max(.04, Math.min(1, l.reduce((t, c) => t + f(c), 0) / mx * (5 / l.length) ** .5));
  const rows = COMP.map(([n, d, f, mx]) => ({ n, d, a: sc(team, f, mx), b: sc(foes, f, mx) }));
  const best = [...rows].sort((x, y) => (y.a - y.b) - (x.a - x.b))[0], worst = [...rows].sort((x, y) => (x.a - x.b) - (y.a - y.b))[0];
  const HOW = { "Front line": ["Walk forward together and let your tanks take the first hits.", "Don't stand and trade blows. Hit and step back."], "Starting fights": ["You choose when fights happen, so start one when a key enemy is alone or their ultimates are down.", "Give them nothing to start on: stay spread out and keep river warded."],
    "Burst": ["Look for one caught target, then take the objective five against four.", "Never walk alone. One catch decides the fight."], "Long fights": ["Drag fights out. Back off from the first burst, then turn around.", "End fights fast or leave. You lose the long ones."],
    "Range": ["Poke before every objective and only fight when they're low.", "Fight in tight spaces like the river and dragon pit, where range matters less."], "Late game": ["Time is on your side. Trade objectives and don't rush.", "Take towers and dragons early and look to finish before 30 minutes."] };
  return `<section class="sec cmp"><h3><span class="h3t">Team against team${q("compare")}</span></h3><div class="cmp-h"><span>Your team</span><span>Their team</span></div>
    ${rows.map(r => `<div class="cmp-r" title="${esc(r.d)}"><span class="cmp-b l"><i style="width:${(r.a * 100).toFixed(0)}%"></i></span><span class="cmp-n">${r.n}</span><span class="cmp-b r"><i style="width:${(r.b * 100).toFixed(0)}%"></i></span></div>`).join("")}
    <ol class="kl plain" style="margin-top:12px">${best.a - best.b > .08 ? `<li class="g"><strong>How you win: ${best.n.toLowerCase()}</strong><span>${HOW[best.n][0]}</span></li>` : `<li><strong>Evenly matched</strong><span>Neither team has a clear edge, so vision and objectives decide it.</span></li>`}${worst.b - worst.a > .08 ? `<li class="b"><strong>Their edge: ${worst.n.toLowerCase()}</strong><span>${HOW[worst.n][1]}</span></li>` : ""}</ol></section>`;
}
/* a note can name an item this build never buys (Randuin's Omen on a marksman): keep the warning, drop the shopping tip */
function fitNote(n, own){
  if (!n || !A) return n || ""; const bad = t => Object.keys(A.itemMeta).some(k => k.length > 5 && t.includes(k) && !own.includes(k));
  return bad(n) ? n.split(/(?<=[.;:])\s+/).filter(t => !bad(t)).join(" ").replace(/[;:]$/, ".").trim() : n;
}
/* ----- threats: every enemy ranked by how dangerous they are to you, with your answer ----- */
function threatsHTML(me, foes, steps){
  const mx = Math.max(...steps.danger.map(x => x.w), .1), big = steps.big, topF = topDanger(steps), isTop = x => !!topF && x.f.id === topF.id;
  const rows = steps.danger.map((x, i) => {
    const an = steps.answers.find(a => a.f === x.f) || {}, mu = muWR(me, x.f);
    const heat = x.w / mx * .75 + (x.f.wr && x.f.wr[0] >= 52 ? .12 : 0) + (mu && mu.wr < 48 ? .18 : mu && mu.wr > 52 ? -.15 : 0) + (an.lane ? .08 : 0);
    return { ...x, an, mu, heat };
  }).sort((a, b) => isTop(b) - isTop(a) || b.heat - a.heat).map((x, i) => ({ ...x, lv: isTop(x) && (big || x.heat > .55) || x.heat >= .82 ? 3 : x.heat >= .5 ? 2 : 1 }));
  return `<section class="sec"><h3><span class="h3t">Who to watch${q("threats")}</span><span class="aside">most dangerous first</span></h3>${big ? `<p class="bigt">${ICON.warn}<span>${esc(big.text)}</span></p>` : ""}<div class="ebe">${rows.map(x => `<div class="eb lv${x.lv}"><button type="button" class="ebf" data-open="${x.f.id}" title="Open ${esc(x.f.n)}'s page">${champPic(x.f, 42)}<span><strong>${esc(x.f.n)}</strong><small data-r="${esc(game.pos[x.f.id] || x.f.r)}">${esc(game.pos[x.f.id] || x.f.r)}${x.an.lane ? " · your lane" : ""}</small><span class="tlv" aria-label="${["", "Low", "Medium", "High"][x.lv]} threat"><i></i><i></i><i></i><em>${["", "Low", "Medium", "High"][x.lv]}</em></span></span></button><div class="eba">${x.an.item ? `<span class="ebi" data-gx="${esc(itemTip(x.an.item))}">${itemIco(x.an.item, 26)}${esc(x.an.item)}</span>` : `<span class="ebi none">No special item needed</span>`}<p>${esc(fitNote(x.an.note, steps.map(s => s.items[0].n)) || x.f.vs || "")}${x.f.wd ? " Keep a Control Ward or Oracle Lens ready for their stealth." : ""}</p>${foeItemsHTML(x.f)}</div></div>`).join("")}</div></section>`;
}
/* the runes tab: everything to set before the game loads */
function renderSetup(me, foes){
  const c = byId[me.id], { R, cur, best } = gamePick(c, foes), sw = foes.length ? swapAdvice(me, foes, analyze(me, foes), laneOpp(me, foes)) : "";
  return `<section class="sec verdict"><p class="rfor">Runes: <strong>${esc(cur.b.label)}</strong><button type="button" data-gtab="build">Change build</button></p>${sw ? `<p class="pwhy"><strong>For this enemy team:</strong> ${esc(sw)}</p>` : ""}</section>
    <section class="sec plainr">${runePage(me)}</section>
    <section class="sec row-sec"><h3><span class="h3t">Summoner spells</span></h3>${spellsHTML(me)}</section>
    ${fold("g-copyr", "Copy runes or the whole build", "", `<section class="sec">${copyRow(me, foes.length ? "1" : "")}</section>`)}`;
}
/* the strongest reason for an item, without the second and third */
const oneWhy = t => { const s = String(t).replace(/^Core item that also fits this game\. /, "").split(/ (?=Against [A-Z][^:.]{1,22}: |Also helps against )/)[0]; const tail = x => x.split("; ").slice(1).join("; "), seen = new Set(); return s.replace(/^Against ([^:]+): (?=\1)/, "").split(/(?<=\.) (?=[A-Z])/).filter(x => { const t = tail(x); if (!t) return true; if (seen.has(t)) return false; seen.add(t); return true; }).join(" "); };
/* In game, Build. From the top: your path and why, what to do now, the items in order, skill order and combo. The rest is folded */
/* the lane, on the first page of a game: when you are the stronger one against whoever stands across from you, and when they are. The Lane tab has the rest */
/* the same items as the plan above it, so the two never tell different stories */
const planOf = (me, names) => { const it = names.filter(n => n !== me.b && gold(n) >= 1600).slice(0, 3); return it.length === 3 ? { ...me, core: it } : me; };
function laneNowHTML(me, foes, names){ const o = foes.length ? laneOpp(me, foes) : null, P = myPos(me), at = o && (game.pos[o.id] || o.r); /* nobody known in your lane yet: say nothing rather than name somebody else */ return o && (game.lane === o.id || at === P || o.r === P || at === "Bot" && P === "Support" || at === "Support" && P === "Bot") ? laneCurveHTML(planOf(me, names), o, true) : ""; }
function renderBuild(me, foes){
  const c = byId[me.id], quiet = b => `<div class="lq">${b}</div>`;
  if (!foes.length) { const l = [me.core[0], me.b, ...me.core.slice(1), ...(me.lt || [])].filter(Boolean);
    return `${verdictHTML(c, foes)}${nowHTML(me, foes)}<section class="sec buy"><h3><span class="h3t">Items in order</span></h3><ol class="lineup six${l.length === 7 ? " seven" : ""}">${l.map((n, i) => `<li data-gx="${esc(itemTip(n))}">${quiet(`<span class="ln">${i + 1}</span>${itemIco(n, 42)}<span class="lnm">${esc(n)}</span>`)}</li>`).join("")}</ol></section>${skillComboHTML(me, foes)}<p class="tip">${ICON.bulb}<span>Add the enemy team and this becomes a plan for that exact game.</span></p>${fold("g-back", "When to go back to base", "", backHTML(me))}${fold("g-copy", "Copy this build", "", `<section class="sec">${copyRow(me)}</section>`)}`; }
  const a = analyze(me, foes), ap = Math.round(a.apShare * 100), steps = upgradePath(me, foes, a); steps.big = REACT.threatLine(c, foes, me); const keys = winKeys(me, foes, a, steps); /* the danger first: How to win names the same one */
  const st = steps.find(x => x.stage === "Start"), fb = steps.find(x => x.stage === "First back");
  const buys = steps.filter(x => x.stage.startsWith("Item") || x.stage === "Boots"), names = buys.map(x => x.items[0].n), line = buys, quest = steps.find(x => x.stage === "Support quest");
  const mini = x => `<span class="mi${x.game ? " game" : ""}" data-gx="${esc(itemTip(x.n))}">${A && A.itemMeta[x.n] ? itemIco(x.n, 24) : ""}${esc(x.n)}</span>`;
  const spare = me.sit.filter(([, n]) => !names.includes(n)), hot = steps.danger.slice(0, 2).map(x => x.f.n);
  const on = gItem == null || !line[gItem] ? -1 : gItem, sel = line[on]; /* tap an item and its reason opens under the row; nothing is open until you do */
  if (me.id === game.me) buyLineNow = { id: me.id, key: buyKey(), names, watch: watchOf(steps), fb: firstBackOf(steps), says: saysOf(steps) };
  const nxt = me.id === game.me ? liveShop(me.id) : null, opened = !pastOpening(me);
  const chg = me.id === game.me ? FINAL.changes(me, foes, me, names) : null, fin = nxt && nxt.done && nxt.best ? FINAL.last(c, foes) : null; /* final.js */
  /* a match Rift followed is over: how it went and the one thing for next time come first, and there is nothing left to buy */
  const lc = logCard(me, foes), ended = !!(window.RIFT_SHELL && RIFT_SHELL.ref.live.over && logStep && logStep.key === gameKey());
  const row = `<ol class="lineup six${line.length === 7 ? " seven" : ""}">${line.map((x, i) => { const it = x.items[0]; return `<li class="${it.game && !(me.sw && me.sw[it.n]) ? "game" : ""}${i === on ? " on" : ""}${nxt && nxt.item === it.n ? " nxt" : ""}${it.cls === "quest" ? " qst" : ""}${me.sw && me.sw[it.n] ? " swp" : ""}${(mineNow(me) || []).includes(it.n) ? " own" : ""}${x.isNew ? " isnew" : ""}"><button type="button" data-gitem="${i}" aria-pressed="${i === on}" aria-label="${i + 1}: ${esc(it.n)}${x.isNew ? ", new" : ""}. Show why" title="${esc(x.say || "")}">${it.cls === "quest" ? "" : `<span class="ln">${i + 1}</span>`}${BAG.sq(it.n, names)}<span class="lnm">${esc(it.n)}</span>${me.sw && me.sw[it.n] ? `<span class="swpt">Your swap</span>` : x.isNew ? `<span class="swpt">New</span>` : ""}</button></li>`; }).join("")}</ol>`;
  return `${ended ? lc : ""}${verdictHTML(c, foes)}${ended ? "" : nowHTML(me, foes, steps, line)}
    <section class="sec buy">${swapHint(me, names)}<h3><span class="h3t">Items in order</span><span class="aside">tap one for why</span></h3>
      ${ended ? row : FINAL.html(me, foes, chg, fin, row)}
      ${sel ? `<div class="iwhy"><strong>${esc(sel.items[0].n)}</strong><span>${sel.items[0].cls === "quest" ? "free" : gold(sel.items[0].n).toLocaleString() + "g"}</span>${me.sw && me.sw[sel.items[0].n] ? `<em>Your pick</em>` : sel.items[0].game ? `<em>For this enemy team</em>` : ""}<p>${esc(whyItem(sel))}</p>${sel.items[0].cls === "quest" || (typeof liveInv !== "undefined" && liveInv && liveInv.c === me.id) ? "" : boughtBtn(me, sel.items[0].n)}${(() => { const t = sel.items[0].cls === "quest" ? "" : addsText(c, foes, names, sel.items[0].n); return t ? `<small class="adds">${esc(t)}</small>` : ""; })()}${(() => { const r = sel.items[0].cls === "quest" ? null : itemRec(me.id, sel.items[0].n); return r && r.n ? `<small class="adds youi">You: ${r.w}–${r.n - r.w} with this on ${esc(me.n)}</small>` : ""; })()}${swapUI(me, sel.items[0].n, sel.stage)}</div>` : ""}
      ${swapList(me)}</section>
    ${skillComboHTML(me, foes)}
    ${ended ? "" : laneNowHTML(me, foes, names)}
    ${foeMarksHTML(foes)}
    ${opened ? "" : fold("g-start", "Start and first trip back", `${st.items[0].n}, then ${fb.items[0].n}`, `<section class="sec"><div class="early"><span class="el">Start</span>${st.items.map(mini).join("")}</div><div class="early"><span class="el">First back</span>${fb.items.map(mini).join("")}</div><p class="note">${esc(fb.why)}</p></section>`)}
    ${fold("g-path", "About this path", `patch ${META.patch}`, `<section class="sec">${mineLink(c, { id: me.bid })}${pathStats(names, me.btype)}
      ${quest ? `<p class="note slotn sqst">${itemIco(quest.items[0].n, 22)}<span>Your support item turns into <b>${esc(quest.items[0].n)}</b> by itself when its quest is done. It keeps its own slot, so you buy five.</span></p>` : slotNote(me.r) ? `<p class="note slotn">${slotNote(me.r)}</p>` : ""}
      <p class="note pstamp">Recommended for patch ${esc(META.patch)}${boughtNow().length ? ` · built around what you've bought: ${esc(boughtNow().join(", "))}` : ""}. The damage and survival numbers are Rift's estimates from item stats; Most winning is what wins in real ranked games.</p></section>`)}
    ${fold("g-shop", "Shopping list", "with 800g, 1,300g or 2,100g", shopListHTML(me, names, bestFor(c, foes) ? nowCtx(c, foes) : null))}
    ${fold("g-watch", "Who to watch", steps.big ? steps.big.text : nameList(hot), threatsHTML(me, foes, steps))}
    ${fold("g-win", "How to win", ((keys.find(k => /how you win/i.test(k.h)) || {}).t || "").split(/(?<=[.!?])\s/)[0], `<section class="sec"><ol class="kl">${keys.map(k => `<li class="${k.cls}"><strong>${esc(k.h)}</strong><span>${esc(k.t)}</span></li>`).join("")}</ol>
      <div class="dmgbar" role="img" aria-label="Their damage: ${100 - ap}% physical, ${ap}% magic"><span class="ad" style="width:${100 - ap}%"></span><span class="ap" style="width:${ap}%"></span></div>
      <div class="dmgkey"><span><i class="ad"></i>Physical ${100 - ap}%</span><span><i class="ap"></i>Magic ${ap}%</span></div></section>${teamOf(me).length ? compareHTML(me, foes) + teamHTML(me, foes, a) : ""}`)}
    ${spare.length ? fold("g-swap", "If the game changes", `${spare.length} option${spare.length > 1 ? "s" : ""}`, `<section class="sec"><div class="swaps">${spare.map(([w, n]) => `<div class="swap"><span class="w">Against ${esc(w.charAt(0).toLowerCase() + w.slice(1))}</span><span class="ar" aria-hidden="true">→</span>${itemChip(n)}</div>`).join("")}</div></section>`) : ""}
    ${fold("g-copy", "Copy or save", "", `<section class="sec gacts"><button class="icon-btn" type="button" data-cp="items" data-cg="1" data-cid="${me.id}:${me.bid}">${ICON.copy}Copy items</button><button class="icon-btn" type="button" data-cp="set" data-cg="1" data-cid="${me.id}:${me.bid}">${ICON.copy}Item set for League</button><button class="icon-btn" type="button" data-savegame>${ICON.save}Save this build</button><button class="icon-btn" type="button" data-open="${me.id}">${ICON.swords}${esc(me.n)}'s page</button></section>`)}
    ${ended ? "" : lc}`;
}
let gItem = null; /* which item in the row is open; null = none */

/* ===== After the game: your own results (rcs.log), saved builds (rcs.saved) and how you like to play =====
   Nothing leaves this browser. Three logged games with a build start to count in rankBuilds. */
/* entries that aren't the right shape (a hand-edited or damaged backup) are dropped instead of breaking My mains */
const ids = a => Array.isArray(a) ? a.filter(x => typeof x === "string") : [];
/* every saved or shared game goes through here: only known fields, each with its expected type, so a hand-edited or hostile file can't put markup on the page */
const G_STR = { bl: 120, bld: 60, pick: 60, p: 60, k: 400, lk: 400, opp: 40 };
function tidyGame(g){
  if (!g || typeof g !== "object" || Array.isArray(g) || typeof g.me !== "string" || g.me.length > 40 || !Number.isFinite(Number(g.t))) return null;
  const o = { t: Number(g.t), me: g.me, win: !!g.win, foes: ids(g.foes).slice(0, 5), team: ids(g.team).slice(0, 4) };
  for (const k of ["it", "ord"]) if (k in g) o[k] = ids(g[k]).filter(n => n.length < 60 && !/[<>]/.test(n)).slice(0, 12);
  if ("at" in g) o.at = Array.isArray(g.at) ? g.at.map(Number).filter(Number.isFinite).slice(0, 12) : [];
  if ("sw" in g) o.sw = Array.isArray(g.sw) ? g.sw.filter(x => Array.isArray(x) && x.length === 2 && x.every(y => typeof y === "string" && y.length < 60 && !/[<>]/.test(y))).slice(0, 12) : [];
  for (const [k, mx] of Object.entries(G_STR)) if (typeof g[k] === "string" && g[k].length <= mx && !/[<>]/.test(g[k])) o[k] = g[k];
  if (typeof g.bt === "string" && /^[a-z]{1,12}$/.test(g.bt)) o.bt = g.bt;
  if (typeof g.pos === "string" && /^[A-Za-z]{1,10}$/.test(g.pos)) o.pos = g.pos;
  if ("ok" in g) o.ok = g.ok == null ? null : !!g.ok;
  for (const k of ["auto", "imp", "bot"]) if (g[k]) o[k] = 1;
  if (g.st && typeof g.st === "object" && !Array.isArray(g.st)) { const s = {}; for (const [k, v] of Object.entries(g.st)) if (k.length < 12 && (typeof v === "number" || typeof v === "boolean" || (typeof v === "string" && /^\d{1,20}$/.test(v)))) s[k] = v; o.st = s; }
  if (g.t10 && typeof g.t10 === "object" && !Array.isArray(g.t10)) { const s = {}; for (const [k, v] of Object.entries(g.t10)) if (k.length < 12 && Number.isFinite(Number(v))) s[k] = Number(v); o.t10 = s; }
  return o;
}
/* the same for a list of games; lanes and build types must also be the plain words Rift uses (see sync.js for files from other devices) */
const cleanLog = l => (Array.isArray(l) ? l : []).map(tidyGame).filter(Boolean).map(g => { if (g.pos !== undefined && !SLOTS.includes(g.pos)) delete g.pos; return g; });
let glog = cleanLog(store.get("rcs.log", []));
const cleanSaved = l => (Array.isArray(l) ? l : []).filter(s => s && typeof s === "object" && typeof s.c === "string" && Number.isFinite(s.t) && Array.isArray(s.i)).map(s => ({ ...s, f: ids(s.f), i: s.i.filter(x => typeof x === "string") }));
let savedB = cleanSaved(store.get("rcs.saved", []));
let logStep = null, savedOpen = null;
const gameKey = () => [game.me, ...game.foes].join();
function logCard(me, foes){
  if (window.RIFT_SHELL && RIFT_SHELL.ref.live.on && !(logStep && logStep.key === gameKey())) return `<section class="sec logc"><p class="lvh">${ICON.check}<span>Rift saves this game by itself when it ends: the win or loss, your K/D/A, CS, vision, damage and the items you bought. It's all in ${esc(me.n)}'s <b>Stats</b> tab.</span></p></section>`;
  if (!(logStep && logStep.key === gameKey()) && glog[0] && glog[0].k === gameKey()) logStep = { key: glog[0].k, win: !!glog[0].win, ok: glog[0].ok == null ? null : !!glog[0].ok }; /* a reload remembers this game was logged */
  const done = logStep && logStep.key === gameKey() ? logStep : null;
  const fo = done ? FOCUS.html(glog.find(g => g.k === done.key && g.me === me.id)) : ""; /* one thing for next game comes first (focus.js) */
  return `<section class="sec logc${fo ? " over" : ""}">${fo}${!done ? `<div class="log-q"><span>Game over?</span><button type="button" class="lg g" data-log="win">${ICON.trophy}Won</button><button type="button" class="lg b" data-log="loss">${ICON.flag}Lost</button></div>`
    : done.ok == null ? `<p class="lvh">Saved as a ${done.win ? "win" : "loss"}. Was ${esc(me.blabel)} the right build?</p><div class="log-q"><button type="button" class="lg g" data-logok="1">${ICON.thumb}Good fit</button><button type="button" class="lg b" data-logok="0">${ICON.thumbd}Wrong build</button></div>`
    : `<p class="lvh"><span class="kp-th ${done.ok ? "g" : "b"}">${done.ok ? ICON.thumb : ICON.thumbd}</span><span>Got it, thanks. ${(() => { const r = myRec(me.id); return `You're ${r.w}–${r.n - r.w} on ${esc(me.n)}.`; })()}</span></p><div class="gacts"><button class="icon-btn" type="button" data-gclear>Start the next game</button><button class="icon-btn" type="button" data-logundo>Undo</button></div>`}</section>`;
}
function addLog(win){
  const me = gameView(); if (!me) return; const e = { bl: me.blabel, bt: me.btype, t: Date.now(), me: me.id, pos: myPos(me), bld: me.bid, foes: [...game.foes], team: [...(game.team || [])], win: !!win, ok: null, k: gameKey(), ...(me.sw ? { sw: Object.entries(me.sw).map(([t, f]) => [f, t]) } : {}) };
  glog.unshift(e); glog = trimLog(glog); store.set("rcs.log", glog); logStep = { key: gameKey(), win: !!win, ok: null };
}
function logFor(c){
  const l = glog.filter(g => g.me === c.id); if (!l.length) return "";
  const w = l.filter(g => g.win).length, by = [...buildsOf(c), ...(mineB(c) ? [mineB(c)] : [])].concat({ id: "best", label: "Best for this game" }, ...(LETHAL.kind(c) ? [{ id: "lethal", label: LETHAL.label(LETHAL.kind(c)) }] : [])).map(b => ({ b, r: myRec(c.id, b.id) })).filter(x => x.r.n);
  return `<section class="sec"><h3><span class="h3t">Your games on ${esc(c.n)}</span><span class="aside">${w}–${l.length - w}</span></h3>${by.map(x => `<div class="recr"><span>${esc(x.b.label)}</span>${recBar(x.r)}</div>`).join("")}<p class="note">From the games you logged in this browser.</p></section>`;
}
const recBar = r => `<span class="recb"><i style="width:${(r.w / r.n * 100).toFixed(0)}%"></i></span><b>${r.w}–${r.n - r.w}</b>`;
/* My mains: your record, the builds you lean toward, recent games and saved builds */
function profileHTML(){
  const n = glog.length, w = glog.filter(g => g.win).length, per = Object.create(null), ty = Object.create(null);
  for (const g of glog) { const c = byId[g.me]; if (!c) continue; (per[g.me] = per[g.me] || { n: 0, w: 0 }).n++; if (g.win) per[g.me].w++; const b = buildsOf(c).find(x => x.id === g.bld) || (g.bt && { type: g.bt }); if (b) { const t = ty[b.type] = ty[b.type] || { n: 0, w: 0 }; t.n++; if (g.win) t.w++; } }
  const champs = Object.entries(per).sort((a, b) => b[1].n - a[1].n).slice(0, 6), styles = Object.entries(ty).sort((a, b) => b[1].n - a[1].n).slice(0, 4), rated = glog.filter(g => g.ok != null);
  const STY = { crit: "Crit", lethality: "Armor pen", onhit: "On-hit", bruiser: "Bruiser", ap: "AP", tank: "Tank", enchanter: "Enchanter", std: "Standard" };
  const games = !n ? `<div class="pf-e">${ICON.trophy}<span><strong>No games yet</strong>Your record for each champion and build shows here once you have games. <button type="button" class="linkish" data-mode="games">See Games →</button></span></div>`
    : `<div class="pf-g"><div class="pf-c"><h4>Your record</h4><p class="pf-big">${w}–${n - w}<small>${Math.round(w / n * 100)}% of ${n} logged game${n === 1 ? "" : "s"}</small></p>${champs.map(([id, r]) => `<button type="button" class="recr" data-open="${id}">${champPic(byId[id], 28)}<span>${esc(byId[id].n)}</span>${recBar(r)}</button>`).join("")}</div>
      <div class="pf-c"><h4>How you like to play</h4>${styles.map(([t, r]) => `<div class="recr">${itemIco(TYPE_ICO[t] || "Boots", 26)}<span>${esc(STY[t] || t)}</span>${recBar(r)}</div>`).join("")}${rated.length >= 3 ? `<p class="note">You rated Rift's build a good fit in ${rated.filter(g => g.ok).length} of ${rated.length} games.</p>` : `<p class="note">Rate the build after each game to see how often Rift gets it right for you.</p>`}</div>
      <div class="pf-c"><h4>Last games</h4>${glog.slice(0, 5).map((g, i) => { const c = byId[g.me]; if (!c) return ""; const b = buildsOf(c).find(x => x.id === g.bld); return `<div class="lgr ${g.win ? "g" : "b"}">${champPic(c, 30)}<span><strong>${g.win ? "Won" : "Lost"}</strong><small>${esc(b ? b.label : g.bl || "")} · ${new Date(g.t).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</small></span><span class="lgf">${g.foes.map(id => byId[id] ? champPic(byId[id], 20) : "").join("")}</span><button type="button" data-logdel="${esc(String(g.t))}" aria-label="Delete this game" title="Delete">${ICON.x}</button></div>`; }).join("")}</div></div>`;
  const sv = savedB.length ? `<p class="label" style="margin-top:24px">Saved builds</p><div class="svl">${savedB.map(s => { const c = byId[s.c]; if (!c) return ""; return `<article class="sv"><header>${champPic(c, 38)}<div><strong>${esc(c.n)} ${esc(s.l)}</strong><small>${s.f && s.f.length ? `vs ${esc(nameList(s.f.slice(0, 3).map(id => (byId[id] || {}).n || "")))}` : "any game"} · patch ${esc(s.p)}</small></div></header><div class="svi">${s.i.map(n => `<span data-gx="${esc(itemTip(n))}">${itemIco(n, 30)}</span>`).join("")}</div><div class="svb"><button type="button" data-svopen="${esc(String(s.t))}">Open</button><button type="button" data-svcopy="${esc(String(s.t))}">Copy</button><button type="button" data-svdel="${esc(String(s.t))}">Delete</button></div></article>`; }).join("")}</div>` : "";
  const od = CHAMPS.filter(oddOf).sort((x, y) => favs.has(y.id) - favs.has(x.id) || (oddOf(y).vs || [0, 0, 0])[2] - (oddOf(x).vs || [0, 0, 0])[2]);
  const odd = od.length ? `<div class="oddl">${fold("oddl", "Off the beaten path", `${od.length} unusual builds to try`, `<p class="note">Builds almost nobody plays that Rift's math rates at least as high as the usual one. Nobody has a win rate for them, so try them in a normal game first.</p><div class="oddg">${od.map(c => { const o = oddOf(c); return `<button type="button" data-oddopen="${c.id}">${champPic(c, 40)}<span><strong>${esc(c.n)}</strong><small>${esc(o.label)}</small></span><span class="oddi">${o.core.map(n => itemIco(n, 24)).join("")}</span></button>`; }).join("")}</div>`)}</div>` : "";
  return `${plansHTML()}<p class="label">Your games</p>${games}${sv}${odd}`;
}
function saveGameBuild(){
  const me = gameView(); if (!me) return; const foes = game.foes.map(id => byId[id]).filter(Boolean);
  const items = foes.length ? upgradePath(me, foes, analyze(me, foes)).filter(x => x.stage.startsWith("Item") || x.stage === "Boots").map(x => x.items[0].n) : [me.core[0], me.b, ...me.core.slice(1), ...me.lt].filter(Boolean);
  savedB.unshift({ t: Date.now(), c: me.id, l: me.blabel, b: me.bid, i: items, f: [...game.foes], p: META.patch }); savedB = savedB.slice(0, 30); store.set("rcs.saved", savedB); toast("Saved. Find it under My mains.");
}
