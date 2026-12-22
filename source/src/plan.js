/* ===== Practice plan: five small goals for a champion you want to learn =====
   Ticks live in this browser (rcs.plan). "Log three games" ticks itself from your own results. */
let planDone = store.get("rcs.plan", {}); if (!planDone || typeof planDone !== "object" || Array.isArray(planDone)) planDone = {};
/* minions at 10 minutes, from the games the desktop app recorded (t10.cs), best one first; games against bots don't count. The same goal fits Swiftplay: its
   minions also start at 0:30 (Riot's "A Swifter Swiftplay"), and saved games don't say which mode they were */
const CS10 = 70;
const best10 = id => glog.reduce((m, g) => { const v = g && g.me === id && !g.bot && g.t10 && typeof g.t10 === "object" ? Number(g.t10.cs) : NaN; return v > m && v <= 250 ? Math.round(v) : m; }, 0);
function farmed(c){
  const b = best10(c.id); return b >= CS10 ? { b: `You did it: ${b} in a real game. Every minion is gold toward your next item.`, auto: true }
    : { b: b ? `Your best so far in a real game is ${b}. Try for ${Math.min(CS10, b + 5)} next time.` : "Try it in the Practice Tool with nobody else there. If 70 is far off, aim for 50 first and add five each try. The same goal works in Swiftplay." };
}
function planSteps(c){
  const done = planDone[c.id] || {}, J = c.r === "Jungle", S = c.r === "Support", bn = banPick(c), foe = bn ? bn.o : byName[(c.w || [])[0]], L = foe && lsnOf(foe), tip = L && L.vs && L.vs[0], n = myRec(c.id).n, out = [];
  out.push({ k: "combo", t: "Learn the combo by feel", b: `In the Practice Tool, play ${COMBO.text(c)} until you land it five times in a row without looking at your keys.` });
  out.push(J ? { k: "farm", t: "Clear every camp in one go", b: "In the Practice Tool, take all your camps once without going back to base. Then try to beat your own time." }
    : S ? { k: "farm", t: "Always have a Control Ward out", b: "Buy one every time you go back, and put it where the next dragon or Baron fight will be." }
    : { k: "farm", t: `Get ${CS10} minions by 10:00`, ...farmed(c) });
  if (foe) out.push({ k: "lane", t: `Know your hardest lane: ${foe.n}`, b: tip ? `${tip[0]}. ${tip[1]}` : (foe.vs || "Play safe and wait for help.") });
  if (c.pw && c.pw.s) out.push({ k: "power", t: "Know when you're strong", b: c.pw.s });
  out.push({ k: "games", t: "Play three games and log them", b: n >= 3 ? `You've logged ${n}. In game shows your own record on each build after three games with it.` : `Tap Won or Lost in the In game tab after each one. ${n ? `${n} of 3 so far.` : "Then In game can show how you do with each build."}`, auto: n >= 3 });
  return out.map(s => ({ ...s, done: s.auto || (s.k !== "games" && !!done[s.k]) }));
}
const planCount = c => { const s = planSteps(c); return [s.filter(x => x.done).length, s.length]; };
function planHTML(c){
  const s = planSteps(c), d = s.filter(x => x.done).length;
  return `<section class="sec plan"><h3><span class="h3t">Practice plan</span><span class="aside">${d === s.length ? "All done" : `${d} of ${s.length} done`}</span></h3><ul>${s.map(x => `<li class="${x.done ? "done" : ""}">${x.k === "games" || x.auto ? `<span class="plk" aria-hidden="true">${x.done ? ICON.check : ""}</span>` : `<button type="button" class="plk" data-plan="${c.id}:${x.k}" aria-pressed="${x.done}" aria-label="${x.done ? "Mark as not done" : "Mark as done"}: ${esc(x.t)}">${x.done ? ICON.check : ""}</button>`}<div><strong>${esc(x.t)}</strong><p>${esc(x.b)}</p></div></li>`).join("")}</ul></section>`;
}
/* My mains: the next thing to practice on each one */
function plansHTML(){
  const l = CHAMPS.filter(c => favs.has(c.id)); if (!l.length) return "";
  return `<p class="label">Practice next</p><div class="plm">${l.slice(0, 6).map(c => { const s = planSteps(c), n = s.find(x => !x.done), d = s.filter(x => x.done).length; return `<button type="button" data-planopen="${c.id}">${champPic(c, 40)}<span><strong>${esc(n ? n.t : "Plan finished")}</strong><small>${esc(c.n)} · ${d} of ${s.length}</small></span><span class="plb" aria-hidden="true"><i style="transform:scaleX(${(d / s.length).toFixed(2)})"></i></span></button>`; }).join("")}</div>`;
}
