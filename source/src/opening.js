/* ===== What to do right now: the top of the In game build view =====
   One pattern everywhere: what to do, then one short sentence on why. At the start of a match: what to buy first, where your first points go and what
   to buy on the first trip back. Once you own a part: the next item. Everything longer sits in a fold or on another tab. */

/* ----- what to buy first, by mode. Swiftplay starts you at level 3 with 1,400 gold and has Guardian's items where ranked has Doran's
   (support.riotgames.com, Swiftplay, checked Dec 21, 2026). Rift's item data has no picture or price for Guardian's items, so only the name shows.
   Everything that says "start with" reads this: the In game view, the champion page, copied builds and the item set. ----- */
const PET_RE = /(Hatchling|Seedling|Pup)$/;
/* what the gold left over after the starter buys: the biggest basic part of an item that costs 450g or less */
const leftoverPart = n => [...new Set(compsOf(n).flatMap(c => [c, ...compsOf(c)]))].filter(p => gold(p) >= 250 && gold(p) <= 450).sort((a, b) => gold(b) - gold(a))[0] || null;
/* { items: what to buy with your opening gold, first: the one that matters most } */
function openingBuy(v){
  const st = v.st || []; if (!swift()) return { items: st, first: st[0] };
  /* the item side of Rift may bring its own Swiftplay starters (startOf in best.js): then those are used, so there is only ever one answer */
  if (typeof startOf === "function") { const l = startOf(v); return { items: l, first: l[0] }; }
  /* Orb for magic damage, Hammer if you fight with basic attacks (it heals you on hit) or stand in front, Blade if you fight with abilities */
  const guard = v.dt === "AP" || st.includes("Doran's Ring") ? "Guardian's Orb" : (v.f || []).includes("aa") || ["crit", "onhit", "tank"].includes(v.btype) ? "Guardian's Hammer" : "Guardian's Blade";
  const first = st.find(n => PET_RE.test(n) || n === "World Atlas") || guard;
  return { items: [first, leftoverPart(v.core[0])].filter(Boolean), first };
}
const START_WHY = { "Doran's Blade": "Damage and health, so you win early trades.", "Doran's Bow": "Damage and attack speed for early trades.", "Doran's Helm": "Health, armor and magic resist, so early trades hurt less.",
  "Doran's Ring": "Ability power and health for your first trades.", "Doran's Shield": "It heals back some of what they hit you for in lane.", "World Atlas": "It earns you gold without taking your bot laner's minions.", "Long Sword": "Cheap damage that turns into part of a later item." };
const startWhy = v => { const s = openingBuy(v); return swift() ? "1,400 gold: the rest goes toward your first item." : START_WHY[s.first] || (PET_RE.test(s.first || "") ? "Your jungle pet makes your camps faster and safer." : "Buy these before leaving base."); };
/* the quest notes: Swiftplay has no role quests, so boots don't upgrade by themselves and Control Wards have no slot of their own */
const slotNote = r => swift() ? r === "Support" ? "Your support item keeps one of your six slots, so this is five." : "" : SLOT_NOTE[r] || "";

/* ----- one short sentence for an item. If the build data gives a step its own sentence (step.say) that is used as it is;
   until then it's the first sentence of today's reason that says something about the item. ----- */
function whyItem(step){
  if (!step) return ""; if (step.say) return step.say;
  const t = oneWhy(step.why || "").replace(/^Moved up (one place|\d places): /, "").split(/(?<=[.!?])\s+(?=[A-Z])/).filter(s => s && !/^(Your first buy|Buy these)/.test(s))[0] || oneWhy(step.why || "");
  return t.charAt(0).toUpperCase() + t.slice(1);
}
/* ----- one short sentence for the ability to finish first ----- */
const MAX_WHY = { Lulu: "it's your main shield", Janna: "it's your main shield", Ivern: "it's your main shield", Milio: "it's your main shield", Yuumi: "it's your main shield", "Renata Glasc": "it shields your team and hurts theirs", Nami: "it heals your team and hurts theirs",
  Soraka: "it's your main heal", Taric: "it's your main heal", Senna: "it heals your team and hurts theirs", Blitzcrank: "it's how you catch people, and it comes back sooner with every point", Thresh: "it's how you catch people, and it comes back sooner with every point", Nautilus: "it's how you catch people, and it comes back sooner with every point",
  Pyke: "it's how you catch people, and it comes back sooner with every point", Morgana: "it's how you catch people, and it holds them longer with every point", Alistar: "it knocks them up, and it comes back sooner with every point", Rakan: "it knocks them up, and it comes back sooner with every point", Rell: "it's how you jump on people and knock them up", Leona: "it keeps you alive while you fight up close",
  Braum: "it slows them and starts your stun", Bard: "it's how you slow and stun people", Fizz: "it's your escape, and it comes back sooner with every point", "Kog'Maw": "it makes every attack hit harder and from farther away", Jinx: "it makes all your attacks stronger", Draven: "it makes your attacks hit much harder", Briar: "it's how she runs people down",
  Teemo: "it makes every attack burn them", Twitch: "it's your big hit once the poison has built up", Rammus: "it's how you reach people, and it comes back sooner with every point", Zac: "it's how you jump on people, and it comes back sooner with every point", "Nunu & Willump": "it clears camps and heals you", Fiddlesticks: "it hurts everyone around you and heals you",
  Azir: "it moves your soldiers and is most of your damage", Shaco: "your boxes hit harder", Urgot: "with every point you can shoot sooner again, until it never stops", Shyvana: "it shields you and hurts everyone close", Gangplank: "it hits from range and earns you gold" };
/* the reasons above are for the champion's usual first ability; a path that starts with another one gets the plain reason */
const maxWhy = (c, k) => `Max ${k} first: ${((byId[c.id] || c).s || "").trim()[0] === k && MAX_WHY[c.n] || "it's most of your damage"}.`;

/* ----- the card at the top ----- */
/* past the opening: you own a part that isn't a starter, you marked something as bought, or the match is four minutes in */
function pastOpening(me){
  const t = gameSecs(), live = typeof liveInv !== "undefined" && liveInv && liveInv.c === me.id; if (boughtNow().length && me.id === game.me) return true; if (t != null && t > 240) return true;
  if (t != null && t < 100) return false; /* the first shop trip buys parts too, so the clock decides in the first minutes */
  return !!live && liveInv.names.some(n => !/^(Doran's|Guardian's|Health Potion|Refillable|World Atlas|Control Ward|Stealth Ward|Oracle|Farsight|Long Sword$)/.test(n) && !PET_RE.test(n));
}
const chipOf = n => `<span class="nw-i" data-gx="${esc(itemTip(n))}">${A && A.itemMeta[n] ? itemIco(n, 26) : ""}<b>${esc(n)}</b></span>`;
const nwPlus = l => chipOf(l[0]) + (l.length > 1 ? `<span class="nw-m">+ ${l.slice(1).map(n => esc(n)).join(", ")}</span>` : ""); /* the one that matters with its picture, the rest in words */
function nowHTML(me, foes, steps, line){
  const row = (k, what, why) => `<li><span class="nw-k">${k}</span><div class="nw-w">${what}</div><p>${esc(why)}</p></li>`;
  if (!steps || !line || !pastOpening(me)) {
    /* in a match this row follows your gold, like the small window; before it, it's the plan for about 1,300g (firstBack, base.html) */
    nowDraw = { id: me.id, html: () => nowHTML(me, foes, steps, line), last: "" }; const lx = me.id === game.me ? liveShop(me.id) : null, buyNow = lx && !lx.open && !lx.done && !lx.full && !lx.fb, own = startLeft(me);
    const fbS = steps && steps.find(x => x.stage === "First back"), fb = buyNow ? lx.can ? [lx.item] : lx.main.length ? lx.main : [lx.goal] : fbS ? fbS.items.map(x => x.n) : firstBack(me).items, fbGame = fbS && fbS.items.some(x => x.game), start = steps ? steps.find(x => x.stage === "Start").items.map(x => x.n) : openingBuy(me).items;
    const P = SKILL.plan(me, foes), lv = (P.adapted || P.std).lv, three = lv.slice(0, 3), keys = three.map(k => { const st = abilIco(me, k, 26); return `<span class="nw-i">${st ? `<span class="ico" style="${st}"></span>` : ""}<b>${k}</b></span>`; }).join(swift() ? "" : `<span class="gt" aria-hidden="true">›</span>`);
    const lvWhy = !lv.length ? "" : swift() ? `You start at level 3 with these. At 4, take ${lv[3]}.` : P.adapted && P.adapted.earlyChanged ? shortOf(P.adapted.why) : "One in each, so every ability is ready by level 3.";
    return `<section class="sec nowc" aria-label="Start of the match"><div class="nw-h"><h3><span class="h3t">First two minutes</span></h3>${queueSwitch() ? `<div class="nw-q">${queueSwitch()}</div>` : `<span class="aside">${QNAME()}</span>`}</div>
      <ol class="nw">${own && !own.length ? "" : row("Buy first", swift() ? start.map(chipOf).join(`<span class="gt" aria-hidden="true">+</span>`) : nwPlus(start), steps ? whyItem({ why: steps.find(x => x.stage === "Start").why }) : startWhy(me))}
      ${lv.length ? row(swift() ? "Your 3 points" : "Levels 1 to 3", keys, lvWhy) : row("Levels 1 to 3", `<span class="nw-i"><b>Attack damage</b></span>`, "His points go into stats, and attack damage helps every gun.")}
      ${fb.length ? row("First trip back", nwPlus(fb), buyNow ? lx.can || lx.main.length ? "What your gold buys right now." : `Save up for this first: ${gG(lx.goalLeft)} to go.` : fbGame ? whyItem(fbS) : `With about 1,300g: the best start on ${me.core[0]}.`) : ""}</ol></section>`;
  }
  /* the next buy: what the live game says, or the first item you haven't marked as bought */
  nowDraw = { id: me.id, html: () => nowHTML(me, foes, steps, line), last: "" }; /* a first back item (Executioner's Calling) isn't in the row: it is still the next buy */
  const x = me.id === game.me ? liveShop(me.id) : null, own = mineNow(me) || [], s = x && !x.done ? line.find(l => l.items[0].n === x.item) || { items: [{ n: x.item }] } : line.find(l => l.items[0].cls !== "quest" && !own.includes(l.items[0].n) && !(BOOTSN.test(l.items[0].n) && own.some(n => BOOTSN.test(n))));
  if (x && x.swap) { const L = liveShopParts(x); return `<section class="sec nowc" data-nextbuy aria-label="Next upgrade"><ol class="nw one"><li><span class="nw-k">${esc(L.label)}</span><div class="nw-w">${itemIco(x.swap.n, 40)}<span><b>${esc(L.head)}</b><small>${esc(L.sub)}</small></span></div><p>${esc(x.swap.why)}</p></li></ol></section>`; }
  if (x && x.done || !s) return `<section class="sec nowc"><ol class="nw one"><li><span class="nw-k">Buy next</span><div class="nw-w"><b>Elixir and Control Wards</b></div><p>${x && x.best ? "Your six are the best against what they own now, so spend gold before every Baron and Dragon fight." : "Your build is done, so spend gold before every Baron and Dragon fight."}</p></li></ol></section>`;
  const n = s.items[0].n, L = x && liveShopParts(x), live = !!(typeof liveInv !== "undefined" && liveInv && liveInv.c === me.id);
  return `<section class="sec nowc" data-nextbuy aria-label="Next buy"><ol class="nw one"><li><span class="nw-k">${L ? esc(L.label) : "Buy next"}</span><div class="nw-w">${itemIco(x && !x.open ? liveShopPic(x) : n, 40)}<span><b>${esc(L ? L.head : n)}</b><small>${esc(L ? L.sub : `${gold(n).toLocaleString()}g`)}</small></span>${live ? "" : boughtBtn(me, n)}</div><p>${esc(x && x.fb ? whyItem(steps.find(l => l.stage === "First back")) || "This part helps against this enemy team right away." : liveShopWhy(x, whyItem(s)))}</p></li></ol></section>`;
}
/* gold grows every second and the page is redrawn only when someone buys something: the card follows the gold by itself (liveShopTick, swap.js) */
let nowDraw = null;
function nowTick(){ const e = document.querySelector("#panel [data-nextbuy],#panel [data-opener]"), N = nowDraw, kind = e && e.hasAttribute("data-opener") ? "data-opener" : "data-nextbuy"; if (!e || !N || N.id !== game.me || !liveShop(game.me)) return; const h = N.html(), old = N.last; if (nowDraw !== N) nowDraw = { ...N, last: h }; if (h === old || !h.includes(kind)) return; e.outerHTML = h; }
/* the first sentence of a longer reason */
const shortOf = t => String(t || "").split(/(?<=[.!?])\s+(?=[A-Z])/)[0];
