# ---- 1.4 In game: "Best for this game" reasons and first back. Run by build_page.py after tabs.py.
# reasons for a calculated build: only from what the item is really for (its strongest tags), so Force of Nature talks about magic damage, not about chasing Ziggs
rep('''    if (me.fixed) for (let i = who.length - 1; i >= 0; i--) if (!who[i].specific && who[i].tag !== "antiheal" || who[i].tag === "armor" || who[i].tag === "mr") who.splice(i, 1);''',
'''    if (me.fixed) { const big = Object.entries(x).sort((p, q2) => q2[1] - p[1])[0]; for (let i = who.length - 1; i >= 0; i--) { const t = who[i].tag, xv = x[t] || 0; if (xv < .8 || (t === "armor" || t === "mr") && !(big && big[0] === t) || !who[i].specific && t !== "antiheal" && t !== "armor" && t !== "mr") who.splice(i, 1); } }''')
# Guardian Angel isn't a stasis: it gets the lifeline line, not Zhonya's tip
rep('''if (w.specific && w.tag === "stasis" && !["Zhonya's Hourglass","Guardian Angel"].includes(best))''','''if (w.specific && w.tag === "stasis" && best !== "Zhonya's Hourglass")''')
# first back: anti-heal's cheap part when two or more of them heal, whichever lane they're in (junglers too), or when your lane opponent heals
rep('''  if (ah && opp && me.r !== "Jungle" && (opp.f || []).includes("heal")) { fb = compsOf(ah.n).find(c => c === "Executioner's Calling" || c === "Oblivion Orb") || null; if (fb) fbWhy = `${opp.n} heals in lane, so early anti-heal hurts them most.`; }''',
'''  const healers = foes.filter(f => (f.f || []).includes("heal")), laneHeal = opp && me.r !== "Jungle" && (opp.f || []).includes("heal");
  if (ah && (laneHeal || healers.length >= 2)) { fb = compsOf(ah.n).find(c => c === "Executioner's Calling" || c === "Oblivion Orb" || c === "Bramble Vest") || null; if (fb) fbWhy = laneHeal ? `${opp.n} heals in lane, so early anti-heal hurts them most.` : `${healers.slice(0, 3).map(f => f.n).join(", ")} all heal: this cuts their healing from your first back.`; }
  /* a mage laning against a physical assassin: Seeker's Armguard early, and it turns into Zhonya's later */
  const seek = !fb && opp && me.r !== "Jungle" && a.kd === "mage" && opp.dt === "AD" && (opp.f || []).includes("burst") && gold("Seeker's Armguard") && [me.core[0], ...pl.picks.map(p => p.n)].slice(0, 3).includes("Zhonya's Hourglass");
  if (seek) { fb = "Seeker's Armguard"; fbWhy = `${opp.n} can kill you in one combo: Seeker's Armguard gives armor now and becomes Zhonya's later.`; }''')
