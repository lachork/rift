/* ===== Finding a champion, an item or a League word (Dec 21 review) =====
   One search box, in the top bar, on every tab and on a champion's page. Where a list of champions is on screen it filters that list (Champions, Counters, Duos).
   Anywhere else the matches drop down right under the box and open that champion. "/" or Ctrl+K jumps to it from anywhere. */
const LANE_WORD = { top: "Top", toplane: "Top", jungle: "Jungle", jungler: "Jungle", jg: "Jungle", mid: "Mid", middle: "Mid", midlane: "Mid", bot: "Bot", botlane: "Bot", adc: "Bot", support: "Support", supp: "Support", sup: "Support" };
/* how many letters apart two words are; two letters the wrong way round count as one slip */
function slips(a, b){
  let p2 = null, p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const r = [i]; for (let j = 1; j <= b.length; j++) { r[j] = Math.min(p[j] + 1, r[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (p2 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) r[j] = Math.min(r[j], p2[j - 2] + 1); } p2 = p; p = r; }
  return p[b.length];
}
/* the champions a few letters could mean, best first: the exact name or nickname, names that start with it, a later word that does, names with it inside,
   then a lane's name, then the nearest spelling ("yasou", "caitlin", "misfortune") */
function seek(text, lanes = true){
  const k = norm(text); if (!k) return text.trim() ? [] : CHAMPS.slice(); /* only signs or letters no name has: nobody, not everybody */
  const al = ALIAS[k], rank = c => { const n = norm(c.n); return c.n === al || n === k ? 0 : n.startsWith(k) ? 1 : c.n.split(/[^A-Za-z]+/).some(w => w && norm(w).startsWith(k)) ? 2 : n.includes(k) ? 3 : norm(c.id).startsWith(k) ? 4 : 9; };
  if (lanes && LANE_WORD[k] && !al) return CHAMPS.filter(c => c.r === LANE_WORD[k]);
  const hit = CHAMPS.map(c => [rank(c), c]).filter(x => x[0] < 9); if (hit.length) return hit.sort((x, y) => x[0] - y[0]).map(x => x[1]); /* the list is already A to Z, and sorting keeps that order */
  if (k.length < 4 || knownWord(k)) return []; /* "gank" and "poke" are League words, not Gangplank and Pyke spelled wrong */
  const max = k.length > 6 ? 2 : 1, near = CHAMPS.map(c => { const n = norm(c.n); return [Math.min(slips(k, n), ...[0, 1].map(d => n.length > k.length + d ? slips(k, n.slice(0, k.length + d)) : 99)), c]; }), best = Math.min(...near.map(x => x[0]));
  return best <= max ? near.filter(x => x[0] === best).map(x => x[1]) : [];
}
/* ----- items and League words, for the same box ----- */
/* what players call an item */
const ITEM_NICK = { ie: "Infinity Edge", bork: "Blade of The Ruined King", botrk: "Blade of The Ruined King", ldr: "Lord Dominik's Regards", mr: "Mortal Reminder", ga: "Guardian Angel", bt: "Bloodthirster", kraken: "Kraken Slayer", pd: "Phantom Dancer", rfc: "Rapid Firecannon", er: "Essence Reaver", bc: "Black Cleaver", qss: "Quicksilver Sash", dcap: "Rabadon's Deathcap", triforce: "Trinity Force", tabi: "Plated Steelcaps", tabis: "Plated Steelcaps", mercs: "Mercury's Treads", roa: "Rod of Ages", rageblade: "Guinsoo's Rageblade", pinkward: "Control Ward" };
/* the League words GLOSS (build_page.py) explains right now, each with the name on screen first, then other ways to type it. An entry is found by any of its names, so its key can be spelled
   any of these ways. Entries that only explain a part of a page (HELP) aren't words to look up; any other new entry is found by its key */
const WORD_NAMES = [["KDA", "kills deaths assists"], ["CS", "creep score", "last hit", "last hitting", "farm", "farming", "cs a minute"], ["Kill participation", "kp", "kill part"], ["Vision score", "vision", "vis", "ward", "wards", "warding"], ["Wave", "waves", "minions", "minion wave"], ["Trade", "trades", "trading"], ["Poke", "poking"], ["Engage", "engaging"], ["Dive", "diving", "tower dive"], ["Burst"], ["Kite", "kiting"], ["Roam", "roaming"], ["Gank", "ganking"], ["Lethality"], ["Armor pen", "armor penetration", "armour pen", "arpen"], ["On-hit"], ["Recall", "recalling"], ["Peel", "peeling"], ["Snowball", "snowballing"], ["Sudden Death"], ["First item", "first item done"], ["Runes", "keystone"], ["Summoner spells", "summoners", "flash", "ignite", "teleport", "smite"], ["Dragons and Baron", "objectives", "dragon", "drake", "drakes", "baron", "nashor", "elder dragon", "dragon soul", "soul", "infernal", "hextech dragon", "mountain dragon", "ocean dragon", "chemtech", "cloud dragon", "jungling", "white dragon", "purple dragon"], ["Swiftplay", "queue"], ["Cooldowns"], ["Crowd control", "cc", "stun", "stuns", "t:Lots of crowd control"]];
const HELP = new Set("builds perks itemset verdict compare threats log patch back shop lessons lanelessons combo abilities skill items start swaps matchups power duo vs counter avoid damage setup keys order path buy boots full clock spells plan lane advisor bans team jclear".split(" "));
const wordKey = l => { const s = new Set(l.map(norm)); return Object.keys(GLOSS).find(k => s.has(norm(k))); };
const wordList = () => { const l = WORD_NAMES.map(names => ({ id: wordKey(names), names })).filter(x => x.id), got = new Set(l.map(x => x.id)); return [...l, ...Object.keys(GLOSS).filter(k => !HELP.has(k) && !got.has(k)).map(k => ({ id: k, names: [k.replace(/^t:/, "")].map(n => n[0].toUpperCase() + n.slice(1).replace(/[-_]/g, " ")) }))]; };
/* what the smaller items are for (ITEM_WHY in best.js has the finished ones) */
const PART_WHY = { "Boots": "You walk faster. Upgrade them later into the pair that suits the game.", "Berserker's Greaves": "Boots for champions who win by attacking fast.", "Boots of Swiftness": "The fastest walking boots, and slows bother you less.", "Ionian Boots of Lucidity": "Boots that bring your abilities and summoner spells back sooner.", "Mercury's Treads": "Boots against magic damage. Stuns and slows on you end sooner.", "Plated Steelcaps": "Boots against basic attacks: armor, and each attack hurts less.", "Sorcerer's Shoes": "Boots for magic damage: your abilities go through some magic resist.", "Gluttonous Greaves": "Boots that heal you a little from the damage you deal.",
  "Control Ward": "A ward you place yourself. It lights up a spot, and hidden enemy wards near it stop working.", "Health Potion": "Drink it to get health back over a few seconds.", "Doran's Blade": "A starting item for attackers: damage, health and a little healing.", "Doran's Ring": "A starting item for mages: ability power and health.", "Doran's Shield": "A starting item for a hard lane: it helps you get health back.", "Doran's Bow": "A starting item for attackers who want attack speed.", "Doran's Helm": "A starting item for tanks: health, armor and magic resist.", "Tear of the Goddess": "Buy it early: your mana grows as you use abilities, and it turns into a bigger item.",
  "World Atlas": "The support starting item. It earns you gold and gives you wards.", "Mosstomper Seedling": "A jungle pet. It helps you clear camps.", "Gustwalker Hatchling": "A jungle pet. It helps you clear camps.", "Scorchclaw Pup": "A jungle pet. It helps you clear camps.", "Quicksilver Sash": "Press it to break out of crowd control.", "Executioner's Calling": "Cuts the healing of enemies you hit. Buy it early against champions who heal a lot.", "Oblivion Orb": "Your magic damage cuts healing. Buy it early against champions who heal a lot.", "Bramble Vest": "Cuts the healing of anyone who attacks you.", "Last Whisper": "Goes through part of the target's armor. Buy it when enemies start buying armor.", "Serrated Dirk": "Cheap lethality, so you hit squishy enemies hard early.", "Seeker's Armguard": "Ability power and armor. Press it once a game to become untouchable for a moment, then build it into Zhonya's Hourglass.", "Bounty of Worlds": "World Atlas turns into this as you earn gold with it. Then you choose a finished support item for free.", ...Object.fromEntries(["Bloodsong", "Celestial Opposition", "Dream Maker", "Solstice Sleigh", "Zaz'Zak's Realmspike"].map(n => [n, "A finished support item. You choose one for free once World Atlas is fully upgraded."])), "Sheen": "Extra damage on the attack after each ability.", "Tiamat": "Your hits also reach enemies close by, so waves die faster.", "Vampiric Scepter": "Your attacks heal you a little." };
const itemPlain = n => ITEM_WHY[n] || PART_WHY[n] || "A part for a bigger item. Buy it on the way when you can't afford the whole thing yet.";
/* "75 Attack Damage 25% Critical Strike Chance" as separate pieces */
const itemGives = n => [...((A.itemMeta[n] || {}).s || "").replace(/Per 10 Seconds/g, "every ten seconds").matchAll(/(\d+(?:\.\d+)?%?) (.+?)(?= \d|$)/g)].map(m => [m[1], m[2]]);
/* is this the start of an item or a League word? Then nobody is guessing at a champion's name */
const knownWord = k => !!ITEM_NICK[k] || !!A && !!A.itemMeta && Object.keys(A.itemMeta).some(n => norm(n).startsWith(k)) || wordList().some(w => w.names.some(n => norm(n).startsWith(k)));
/* items and words for a few letters, best first, in the same order champions use: the exact name or nickname, a name that starts with it, a later word, inside it, then the nearest spelling */
function seekMore(text){
  const k = norm(text); if (k.length < 2 || !A || !A.itemMeta) return []; const nick = ITEM_NICK[k];
  const all = [...Object.keys(A.itemMeta).filter(n => GATE.available(n)).map(n => ({ kind: "item", id: n, n, names: [n], big: gold(n) >= 2000 ? 0 : 1 })), ...wordList().map(w => ({ kind: "word", id: w.id, n: w.names[0], names: w.names, big: 0 }))];
  const one = x => { const n = norm(x); return n === k ? 0 : n.startsWith(k) ? 1 : x.split(/[^A-Za-z]+/).some(w => w.length > 1 && norm(w).startsWith(k)) ? 2 : k.length > 2 && n.includes(k) ? 3 : 9; };
  const rank = all.map(x => [x.id === nick ? 0 : Math.min(...x.names.map(one)), x]).filter(x => x[0] < 9); let out = rank.sort((x, y) => x[0] - y[0] || x[1].big - y[1].big).map(x => x[1]);
  if (!out.length && k.length > 3) { const max = k.length > 6 ? 2 : 1, near = all.map(x => [Math.min(...x.names.map(y => { const n = norm(y); return Math.min(slips(k, n), ...[0, 1].map(d => n.length > k.length + d ? slips(k, n.slice(0, k.length + d)) : 99)); })), x]), best = Math.min(...near.map(x => x[0])); if (best <= max) out = near.filter(x => x[0] === best).map(x => x[1]); }
  const w = out.filter(x => x.kind === "word").slice(0, 3), it = out.filter(x => x.kind === "item").slice(0, 4); return out.filter(x => w.includes(x) || it.includes(x));
}
/* a small card over the page for one item or one word. A real <dialog>, so the browser keeps the keyboard and screen readers inside it and gives the focus back */
const CARD = (() => {
  const d = document.createElement("dialog"); d.id = "wcard"; d.setAttribute("aria-labelledby", "wc-h"); document.body.append(d); let all = false;
  const users = n => { const s = c => { const l = buildsOf(c); return l.some(b => b.n && b.core.includes(n)) ? 3 : l.some(b => b.core.includes(n)) ? 2 : l.some(b => b.b === n || (b.lt || []).includes(n)) ? 1 : 0; }; return CHAMPS.map(c => [s(c) * 2 + (s(c) && favs.has(c.id) ? 1 : 0), c]).filter(x => x[0]).sort((x, y) => y[0] - x[0]).map(x => x[1]); }; /* a main item in a ranked build first, then in one of Rift's own, then a later buy; your mains ahead of the rest */
  const part = n => `<button type="button" class="wc-i" data-wcitem="${esc(n)}">${itemIco(n, 28)}<span>${esc(n)}</span><small>${gold(n)}g</small></button>`;
  function item(n){
    const from = compsOf(n).filter(x => A.itemMeta[x]), into = Object.keys(A.itemMeta).filter(x => GATE.available(x) && compsOf(x).includes(n)), u = users(n), few = all ? u : u.slice(0, 12), g = itemGives(n);
    return `<div class="wc-t">${itemIco(n, 52)}<div><h2 id="wc-h" tabindex="-1">${esc(n)}</h2><p class="wc-g">${gold(n)} gold</p></div><button type="button" class="pk-x" data-wcx aria-label="Close">${ICON.x}</button></div><p class="wc-w">${esc(itemPlain(n))}</p>${g.length ? `<ul class="wc-s" aria-label="What it gives">${g.map(([v, s]) => `<li><b>${esc(v)}</b> ${esc(s)}</li>`).join("")}</ul>` : ""}
      ${from.length ? `<h3>Built from</h3><div class="wc-l">${from.map(part).join("")}</div>` : ""}${!u.length && into.length ? `<h3>Builds into</h3><div class="wc-l">${into.map(part).join("")}</div>` : ""}
      ${u.length ? `<h3>Champions who build it</h3><div class="wc-c">${few.map(c => `<button type="button" data-wcopen="${esc(c.id)}">${champPic(c, 30)}<span>${esc(c.n)}</span></button>`).join("")}</div>${few.length < u.length ? `<button type="button" class="linkish" data-wcall>Show all ${u.length}</button>` : ""}` : ""}`;
  }
  const word = w => `<div class="wc-t"><div><h2 id="wc-h" tabindex="-1">${esc((wordList().find(x => x.id === w) || { names: [w] }).names[0])}</h2></div><button type="button" class="pk-x" data-wcx aria-label="Close">${ICON.x}</button></div>${w === "objectives" ? DRAKES.html(true) : `<p class="wc-w">${esc(GLOSS[w])}</p>`}`;
  let at = null; const draw = () => { d.innerHTML = `<div class="wc-in">${at.kind === "item" ? item(at.id) : word(at.id)}</div>`; d.scrollTop = 0; };
  function show(kind, id){ if (kind === "item" ? !A || !A.itemMeta[id] : !GLOSS[id]) return; at = { kind, id }; all = false; draw(); if (!d.open) d.showModal(); d.querySelector("#wc-h").focus({ preventScroll: true }); }
  d.addEventListener("click", e => { const t = q => e.target.closest(q); let x; e.stopPropagation(); if (e.target === d || t("[data-wcx]")) d.close(); else if ((x = t("[data-wcitem]"))) show("item", x.dataset.wcitem); else if (t("[data-wcall]")) { const y = d.scrollTop; all = true; draw(); d.scrollTop = y; const b = d.querySelectorAll("[data-wcopen]")[12]; if (b) b.focus({ preventScroll: true }); } else if ((x = t("[data-wcopen]"))) { d.close(); FX.open(x.dataset.wcopen); } });
  d.addEventListener("keydown", e => { if (e.key === "Escape") { e.preventDefault(); d.close(); } e.stopPropagation(); }); /* Escape closes the card, not the page under it */
  d.addEventListener("close", () => rescue()); /* the button that opened it is gone: put the keyboard somewhere useful */
  return { show, isOpen: () => d.open };
})();
const FIND = (() => {
  const box = document.getElementById("qres"), lst = document.getElementById("qlist"), say = document.getElementById("qsay"), bar = document.querySelector("header.bar"), lab = qBox.closest("label"), phone = () => innerWidth < 900;
  let at = 0, list = [], also = [], typedAt = -999, wentAt = 0;
  /* a champion's page, In game and Stats have no list to filter, so the matches drop down instead */
  const covered = () => phone() && document.getElementById("panelWrap").dataset.open === "true", drops = () => mode === "game" || mode === "games" || (mode === "champ" && !!byId[current]) || covered();
  const isOpen = () => !box.hidden;
  function shut(){ if (box.hidden && !document.body.classList.contains("finding")) return; FINDFX.fold(); box.hidden = true; document.body.classList.remove("finding"); qBox.setAttribute("aria-expanded", "false"); qBox.removeAttribute("aria-activedescendant"); if (covered()) bar.inert = true; }
  function mark(){ [...lst.children].forEach((b, i) => b.setAttribute("aria-selected", String(i === at))); if (list.length) qBox.setAttribute("aria-activedescendant", "qo" + at); else qBox.removeAttribute("aria-activedescendant"); FINDFX.mark(at); }
  const near = () => { const b = lst.children[at]; if (b) b.scrollIntoView({ block: "nearest" }); };
  lst.addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; const b = e.target.closest("button"), i = b ? [...lst.children].indexOf(b) : -1; if (i >= 0 && i !== at) { at = i; mark(); } }); /* one highlight: the mouse and the arrow keys move the same one */
  /* an item or a word in the matches */
  const moreBtn = (x, at = "") => `<button type="button" ${at} data-more="${x.kind}" data-id="${esc(x.id)}">${x.kind === "item" ? itemIco(x.id, 34) : `<span class="qw" aria-hidden="true">?</span>`}<b>${esc(x.n)}</b><span class="rl">${x.kind === "item" ? "Item" : "Word"}</span></button>`;
  /* Champions, Counters and Duos filter their list, so items and words sit under the champions that match */
  const more = document.createElement("div"); more.id = "qmore"; more.hidden = true; document.getElementById("grid").after(more);
  function under(){ also = query.trim() && !drops() ? seekMore(query) : []; const h = also.length ? `<h3>Items and words</h3>${also.map(x => moreBtn(x)).join("")}` : ""; if (more.dataset.h !== h) { more.innerHTML = h; more.dataset.h = h; if (also.length && window.announce && !seek(query).length) announce(`${also.length} item${also.length > 1 ? "s" : ""} or words match`); } more.hidden = !also.length; document.body.dataset.qx = also.length && !seek(query).length ? "1" : "0"; }
  { const g0 = renderGrid; renderGrid = (...a) => { const r = g0(...a); under(); return r; }; }
  const pick = x => { shut(); clear(); renderGrid(); qBox.blur(); CARD.show(x.kind, x.id); };
  document.addEventListener("click", e => { const b = e.target.closest("[data-more]"); if (b) { e.stopPropagation(); pick({ kind: b.dataset.more, id: b.dataset.id }); } }, true);
  function draw(){
    if (!drops() || !CHAMPS.length) { shut(); return; }
    const t = qBox.value.trim(); at = 0;
    list = t ? [...seek(t).slice(0, 7), ...seekMore(t)] : [...new Set([...favs, ...recent])].filter(id => isChamp(id) && id !== current).slice(0, 6).map(id => byId[id]);
    say.textContent = t ? (list.length ? "" : `Nothing matches “${t}”. Try the first few letters.`) : list.length ? "Your mains and the last champions you opened" : "Type a champion, an item or a word like “gank”"; say.hidden = !say.textContent;
    FINDFX.rows(list.map((c, i) => c.kind ? moreBtn(c, `role="option" tabindex="-1" id="qo${i}"`) : `<button type="button" role="option" tabindex="-1" id="qo${i}" data-open="${c.id}">${champPic(c, 34)}<b>${esc(c.n)}</b><span class="rl" data-r="${esc(c.r)}">${esc(c.r)}</span></button>`).join(""));
    document.body.classList.add("finding"); bar.inert = false; box.hidden = false; qBox.setAttribute("aria-expanded", "true");
    /* computers: right under the search box, lined up with its right edge */
    box.style.cssText = phone() ? "" : `right:${bar.offsetWidth - lab.offsetLeft - lab.offsetWidth}px;width:${Math.max(300, lab.offsetWidth)}px`;
    FINDFX.sheet(); mark();
  }
  function open(){ if (SC.open || infoOpen || CARD.isOpen()) return; if (drops()) { document.body.classList.add("finding"); bar.inert = false; } qBox.focus(); qBox.select(); }
  function clear(){ qBox.value = ""; if (query) query = ""; }
  /* going somewhere new empties the box, so a name typed on one tab never hides the champions on the next */
  function moved(was){ if (was.mode !== mode || (current && current !== was.current) || (enemy && enemy !== was.enemy) || (duoId && duoId !== was.duoId)) { if (typedAt < wentAt || performance.now() - typedAt > 400) clear(); /* the first letters typed right after changing tabs stay; a name typed before that goes */ shut(); } }
  { const went = () => { wentAt = performance.now(); }; document.addEventListener("click", went, true); document.addEventListener("keydown", e => { if (e.key.length > 1 && !/^(Shift|Backspace|Arrow|Dead|Process|Unidentified)/.test(e.key)) went(); }, true); addEventListener("popstate", went); } /* when you last asked to go somewhere */
  qBox.addEventListener("focus", draw); qBox.addEventListener("click", () => { if (!isOpen()) draw(); });
  qBox.addEventListener("input", () => { typedAt = performance.now(); if (drops()) draw(); else scrollTo(0, 0); }); /* the matches are at the top of the list */
  qBox.addEventListener("keydown", e => {
    if (e.key === "Escape") { e.stopPropagation(); e.preventDefault(); if (qBox.value) { clear(); if (drops()) draw(); else renderGrid(); } else { shut(); qBox.blur(); } return; } /* the first Escape empties the box, the next leaves it */
    if (e.key === "Tab") { shut(); return; }
    if (!isOpen()) { if (e.key === "Enter" && also.length && !seek(qBox.value).length) { e.preventDefault(); e.stopImmediatePropagation(); pick(also[0]); } return; } /* no champion matches: Enter opens the first item or word */
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (list.length) { at = (at + (e.key === "ArrowDown" ? 1 : list.length - 1)) % list.length; mark(); near(); } }
    else if (e.key === "Enter") { e.preventDefault(); e.stopImmediatePropagation(); const c = list[at]; if (c && c.kind) pick(c); else if (c && (qBox.value.trim() || at)) { shut(); clear(); qBox.blur(); FX.open(c.id); } }
  }, true);
  /* a click anywhere else closes it (on a phone that is the dimmed page behind it) */
  document.addEventListener("click", e => { if (e.target.closest("[data-find]")) { open(); return; } if (isOpen() && !e.target.closest("header .search") && (e.target === box || !e.target.closest("#qres") || e.target.closest("#qlist button"))) { if (e.target.closest("#qlist button")) clear(); shut(); qBox.blur(); } });
  document.addEventListener("keydown", e => {
    const a = document.activeElement, typing = a && a.matches("input,textarea,select,[contenteditable]"), k = (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k";
    if ((k || (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey)) && !SC.open && !infoOpen && !CARD.isOpen()) { e.preventDefault(); open(); }
  });
  return { open, shut, moved, drops, clear };
})();
/* In game: typing the enemy team. Matches for the name you're on show under the box; tap one, press Enter, or type all five with commas */
{
  const inp = document.getElementById("gq"), sug = document.getElementById("gsug");
  const last = () => inp.value.split(/[,;]/).pop().trim();
  const draw = () => { const t = last(), l = t ? seek(t, false).filter(c => !game.foes.includes(c.id)).slice(0, 4) : []; sug.hidden = !l.length; sug.innerHTML = l.map(c => `<button type="button" class="rv" data-gadd="${c.id}">${champPic(c, 32)}<span>${esc(c.n)}</span></button>`).join(""); };
  inp.addEventListener("input", draw);
  inp.addEventListener("keydown", e => { if (e.key === "Escape" && inp.value) { e.stopPropagation(); inp.value = ""; draw(); } if (e.key === "Enter") { e.preventDefault(); const names = inp.value.split(/[,;]/).filter(x => x.trim()); if (names.length) { inp.value = ""; addEnemies(names); draw(); } } });
  document.addEventListener("click", e => { const b = e.target.closest("[data-gadd]"); if (!b) return; const names = inp.value.split(/[,;]/).slice(0, -1).filter(x => x.trim()); inp.value = ""; addEnemies([...names, byId[b.dataset.gadd].n]); draw(); if (!inp.closest("[hidden]")) inp.focus({ preventScroll: true }); });
}
