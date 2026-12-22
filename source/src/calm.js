/* ===== Lane and Live: the few things you need mid-game on top, the rest folded ===== */
function renderLane(me, foes){
  const J = myPos(me) === "Jungle";
  if (!foes.length) return (J ? jungleHTML(me, foes) : "") + `<section class="sec"><p class="lead">${J ? "Add the enemy team to see which lanes to gank and how their jungler plays." : "Add the enemy team to see your lane."}</p></section>`;
  const o = laneOpp(me, foes), mx = muWR(me, o);
  const tough = mx ? mx.wr < 48.5 : (me.w.includes(o.n) || o.g.includes(me.n)), good = mx ? mx.wr > 51.5 : (me.g.includes(o.n) || o.w.includes(me.n));
  const say = tough && !good ? (J ? "Hard for you. Only fight them with a laner close by." : "Hard lane. Play safe, farm and wait for help or your first item.") : good && !tough ? (J ? "Good for you. Look for fights in the river." : "Good lane for you. Trade when their key ability is down.") : J ? "Even. Whoever has a laner nearby wins." : "Even lane. Trade around cooldowns.";
  const ab = abilities(o);
  const cds = ab ? ab.a.filter(a => a.k !== "P").map((a, i) => { const st = spriteStyle("abil", A.idx[o.id] * 5 + i + 1, 30); return `<div class="cdr">${st ? `<span class="ico" style="${st}"></span>` : ""}<span class="k${a.k === "R" ? " r" : ""}">${a.k}</span><span class="an">${esc(a.n)}</span><span class="cdv">${a.cd && a.cd !== "0" ? esc(a.cd) + "s" : "—"}</span></div>`; }).join("") : "";
  return `<section class="sec lane-top"><div class="lpick" role="group" aria-label="${J ? "Their jungler" : "Who you're laning against"}">${foes.map(c => `<button type="button" data-lane="${c.id}" aria-pressed="${c.id === o.id}" title="${esc(c.n)}" aria-label="${esc(c.n)}">${champPic(c, 40)}</button>`).join("")}</div>
      <p class="lead"><strong>${J ? "Against" : "Lane against"} ${esc(o.n)}.</strong> ${say}${mx ? ` <small>You win ${mx.wr.toFixed(1)}% of ${fmtG(mx.g)} ranked games.</small>` : ""}</p>${J ? enemyJunglerHTML(me, o) : ""}</section>
    ${vsLessonsCard(me, o, "")}
    ${J ? fold("l-gank", "Which lanes to gank", "", jungleHTML(me, foes), true) : ""}
    ${fold("l-when", "Who's stronger when", "", laneCurveHTML(me, o))}
    ${fold("l-cd", `${o.n}'s cooldowns`, "first to last rank", `<section class="sec"><div class="abil cdt">${cds}</div></section>`)}
    ${fold("l-how", `How ${o.n} fights`, "", `<section class="sec">${COMBO.html(o, [me], true)}<div class="combo">${comboHTML(o)}</div><p class="lead" style="margin-top:12px">${esc(o.vs || o.tip)}</p><div class="gacts" style="margin-top:12px"><button class="icon-btn" type="button" data-open="${o.id}">${ICON.swords}Open ${esc(o.n)}'s page</button></div></section>`)}`;
}
function renderTimers(me, foes){
  const t = gameSecs(), run = Object.values(timers).some(x => x.end > Date.now());
  const clockHTML = clock
    ? `<div class="clock"><span class="ctime" data-clock aria-live="off">${fmt(t)}</span><div class="cbtns"><button class="icon-btn" type="button" data-clk="-60">−1m</button><button class="icon-btn" type="button" data-clk="-10">−10s</button><button class="icon-btn" type="button" data-clk="10">+10s</button><button class="icon-btn" type="button" data-clk="60">+1m</button><button class="icon-btn" type="button" data-clk="stop">Stop</button></div></div><p class="note" data-csgoal>${esc(csGoal(me, t))}</p>`
    : `<div class="clock"><button class="icon-btn start" type="button" data-clk="start">Start clock</button><span class="note">Tap when the game timer hits 0:00.</span></div>`;
  const ss = c => (c.ss || []).filter(s => s !== "Smite" && sumCd(s));
  const live = foes.length && liveShop(me.id); /* in a match the desktop app is following: what to buy comes first, open */
  return `${live ? fold("t-shoplive", "What to buy now", "", shopHTML(me, upgradePath(me, foes, analyze(me, foes))), true) : ""}<section class="sec">${clockHTML}${live ? "" : backAlertHTML()}</section>
    <section class="sec" aria-live="off"><h3><span class="h3t">Enemy spells</span>${run ? `<button type="button" class="pinb" data-copytimers>${ICON.copy}Copy for chat</button>` : `<span class="aside">tap when used</span>`}</h3>
      ${foes.length ? `<div class="sgrid">${foes.map(c => `<div class="sgr">${champPic(c, 38)}${ss(c).map(s => timerBtn(`${c.id}:${s}`, s, sumCd(s), sumIco(s, 20))).join("") || `<span class="note">Only Smite</span>`}</div>`).join("")}</div>` : `<p class="note" style="margin:0">Add the enemy team to track their Flashes.</p>`}</section>
    <section class="sec" aria-live="off"><h3><span class="h3t">Objectives</span><span class="aside">tap when it dies</span></h3><div class="tgrid three">${OBJECTIVES.slice(0, 3).map(([k, l, s]) => timerBtn("obj:" + k, l, s)).join("")}</div></section>
    ${fold("t-drake", "Dragons and Baron", "what each one gives you", `<section class="sec">${DRAKES.html()}</section>`)}
    ${fold("t-buff", "Buffs and spawn times", "", `<section class="sec"><div class="tgrid">${OBJECTIVES.slice(3).map(([k, l, s]) => timerBtn("obj:" + k, l, s)).join("")}</div>${queueSwitch()}<p class="note">${swift() ? "Swiftplay: no Grubs or Rift Herald · at most two dragons, both needed for Dragon Soul · Baron 12:00 · Elder Dragon 15:00, then every 6 minutes · Sudden Death 25:00." : "First spawns this season: buffs 0:55 · Scuttle 2:55 · Dragon 5:00 · Rift Herald 15:00 (once) · Baron 20:00."}</p></section>`)}
    ${foes.length && !live ? fold("t-shop", "What can I buy right now?", "", shopHTML(me, upgradePath(me, foes, analyze(me, foes)))) : ""}
    ${fold("t-plan", "Game plan", "early, mid, late", renderPlan(me, t))}
    ${logCard(me, foes)}`;
}
