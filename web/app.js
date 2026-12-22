if (document.documentElement.dataset.stamp !== "4d18fa936977") { let n = 9; try { n = Number(sessionStorage.getItem("rift.mixed")) || 0; } catch {} if (n < 6 || window.RIFT_MIXED) { if (!window.RIFT_MIXED) { window.RIFT_MIXED = true; try { sessionStorage.setItem("rift.mixed", n + 1); } catch {} setTimeout(() => location.reload(), 150 + n * 500); } throw new Error("Rift was updated while it was opening, so it opens again"); } }
/* this page's own source, kept before anything is drawn, for the offline copy */
const PAGE = { css: [...document.querySelectorAll("style[data-rift-css]")].map(s => s.outerHTML).join(""), body: [...document.querySelectorAll("header.bar,.wrap,.toast,.gpop,.nav,.modal,#fx,#scfile")].map(x => x.outerHTML).join(""), js: document.currentScript.textContent };
const META = {"patch":"26.24","updated":"Dec 10, 2026","keystones":{"Precision":["Press the Attack","Lethal Tempo","Fleet Footwork","Conqueror"],"Domination":["Electrocute","Dark Harvest","Hail of Blades"],"Sorcery":["Summon Aery","Arcane Comet","Stormraider's Surge","Deathfire Touch"],"Resolve":["Grasp of the Undying","Aftershock","Guardian"],"Inspiration":["Glacial Augment","Unsealed Spellbook","First Strike"]}};
let CHAMPS = [], byId = {}, byName = {}, A = null;
const ICON = {
  save:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.500 4h11v16L12 15.500 6.500 20z"/></svg>',
  warn:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4 2.800 19.500h18.400zM12 10v4.500M12 17v.1"/></svg>',
  x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>',
  flag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 21V4M6 5c4-2.500 8 2.500 12 0v8.500c-4 2.500-8-2.500-12 0"/></svg>',
  cam:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8.500h3.500L9 6h6l1.500 2.500H20V19H4z"/><circle cx="12" cy="13.300" r="3.300"/></svg>',
  play:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 5.500v13l10.500-6.500z"/></svg>',
  eye:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/></svg>',
  sun:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300l1.800 1.800M16.900 16.900l1.800 1.800M18.700 5.300l-1.800 1.800M7.100 16.900l-1.800 1.800"/></svg>',
  moon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/></svg>',
  star:'<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/></svg>',
  link:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
  trophy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4c0 3 1.5 4.5 3.5 5M17 6h3c0 3-1.5 4.5-3.5 5M12 14v4M8.5 20h7"/></svg>',
  leaf:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15"/><path d="M5 19l7-7"/></svg>',
  copy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
  bulb:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/></svg>',
  check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  patch:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/></svg>',
  clock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/></svg>',
  swords:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2M9.5 17.5 21 6V3h-3L6.5 14.5M11 19l-6-6M8 16l-4 4M5 21l-2-2"/></svg>'
};
const ROLE_SVG = {
  All:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z"/></svg>',
  Top:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20V4h16"/><path d="M9 15V9h6" opacity=".55"/></svg>',
  Jungle:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c3 4 5 7 5 11a5 5 0 0 1-10 0c0-4 2-7 5-11z"/><path d="M12 21v-8"/></svg>',
  Mid:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2" opacity=".45"/><path d="M7 17 17 7"/></svg>',
  Bot:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 4v16H4"/><path d="M15 9v6H9" opacity=".55"/></svg>',
  Support:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 4 7v5c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V7z"/><path d="M12 9v6M9 12h6"/></svg>'
};
const ROLES = ["All","Top","Jungle","Mid","Bot","Support"];
/* c.r is the role a champion is played most: the one it is listed under and the one its build is for.
   c.r2 (other lanes it is sometimes played in) is only used to guess which lane an enemy or teammate is in. */
const inRole = (c, r) => c.r === r || (c.r2 || []).includes(r);
const roleTag = c => c.r;
/* Forgiving picks for someone new to League: simple kits, clear jobs, hard to misplay */
const EASY = new Set(["Garen","Darius","Malphite","Nasus","Sett","Mordekaiser","Amumu","Master Yi","Warwick","Volibear","Annie","Lux","Veigar","Malzahar","Ashe","Miss Fortune","Caitlyn","Sivir","Sona","Soraka","Leona","Morgana","Janna","Brand"]);
const SHARE_URL = "https://lachork.github.io/rift/";
const GLOSS = {
  builds:"Two main paths and one that is only about damage. The first is the strongest in ranked games, the second plays differently. A percentage is how often players who finished those three items won. It runs high for every build, because you usually finish three items in games that go well, so use it to compare builds with each other. Paths marked Rift's own or Damage only have no win rate. Save the one you like and Rift opens it first.",
  perks:"Three small bonuses you pick under your runes. Adaptive Force gives attack damage or ability power, whichever your champion uses more. Each row lets you pick one of three. The lit one is the pick; tap any of them to see what it gives.",
  itemset:"Copies a list the League client can read. In League open Collection, then Items, then Import item sets, and paste it. The build then shows up in your in-game shop. Runes can't be imported this way, so set those by hand.",
  verdict:"Rift compares this champion's builds for the game you entered: how they do in ranked, how tanky, squishy or mobile the enemies are, what your team is missing, the build you saved and how you've done with it. Tap another build to switch everything to it. It's reasoned advice, not a measured win chance.",
  compare:"What each team's champions are naturally good at, added up from their kits. It isn't a win prediction. Use it to pick the kind of fight you want.",
  threats:"How dangerous each enemy is to you: their damage and threat to your champion, the real lane matchup, and how strong they are this patch. Next to each is the item or plan that answers them.",
  log:"Tap Won or Lost after the match. Rift keeps your record for each champion and build in this browser. After three games with a build, your results start to count when Rift picks a build.",
  kda:"Kills, deaths and assists. The one number is kills plus assists, divided by deaths, so 3.0 means you helped with three kills for every time you died. Higher is better.",
  kp:"Kill participation: the share of your team's kills that you got or helped with. 60% means you were part of 6 out of every 10.",
  vision:"How much you helped your team see the map. It goes up when you place wards and clear enemy ones.",
  wave:"A group of minions walking down a lane together. A new one leaves each base every 30 seconds, and more often later in the game.",
  trade:"A short exchange of damage with your lane opponent. You win a trade when they lose more health than you do.",
  poke:"Hitting an enemy from far away, a little at a time, so they're low on health before the real fight starts.",
  engage:"Starting a fight, usually with a dash, a stun or a hook. An engage champion is one who's good at it.",
  dive:"Going deep to reach an enemy: under their tower, or past their front line to the champions at the back. It's risky, so know how you'll get out.",
  burst:"A lot of damage in a second or two, usually from landing all your abilities at once.",
  kite:"Attack, take a step back, attack again. You keep dealing damage while a slower or shorter-range enemy can't reach you.",
  roam:"Leaving your lane for a moment to help somewhere else on the map. Push your minions to the enemy tower first, so you lose less gold.",
  lethality:"A stat on assassin items that ignores a set amount of the enemy's Armor. It works best on squishy enemies, who don't have much Armor.",
  armorpen:"Armor penetration ignores a percentage of the enemy's Armor, so your physical damage hits harder. Buy it against tanks.",
  onhit:"An effect that happens each time a basic attack lands, like bonus damage. Attacking faster sets it off more often.",
  recall:"Press B and stand still for 8 seconds to go back to base, where you heal and spend gold. Taking damage stops it.",
  peel:"Keeping enemies off a teammate, usually your Bot carry, with stuns, slows, knockbacks or shields.",
  snowball:"Turning a small early lead into a bigger and bigger one: the first kill buys an item, and the item helps you get the next kill.",
  suddendeath:"In Swiftplay, towers and other defenses start losing health by themselves at 25:00, so games end sooner. Only the Nexus doesn't, so you still have to destroy it to win.",
  patch:"Riot updates League every two weeks with a patch that makes some champions, items and runes stronger (a buff) or weaker (a nerf). This box lists what changed for this champion since you last opened its sheet, and what that means when you play it.",
  queue:"Ranked and normal games run on the usual timings. Swiftplay is faster: you start at level 3 with 1,400 gold, Baron comes at 12:00 and Elder at 15:00, and Sudden Death starts at 25:00. The switch changes the back timings, the power spike timeline and the objective reminders everywhere on the page, and Rift remembers your choice.",
  back:"Recalling (B) takes you to base to spend gold. Go back when you can afford something that matters, like a big piece of your first item, not when you'd buy only a small part. Amounts include a 75g Control Ward.",
  shop:"Open the scoreboard (Tab) to see your gold, then tap the closest amount. Rift tells you what to buy right now toward the item you're building, following your buy order for this enemy team. Tap I bought these afterward so it remembers.",
  lessons:"Three short lessons for playing this champion well: one for the early game, one for the mid game and one for the late game. Tap Got it when you know one and it folds away (saved in this browser). In Easy mode you see one at a time.",
  lanelessons:"Three lessons for laning against that champion: what to watch out for, when to trade and what to avoid. Pick an opponent to switch. They also show up in the In game tab once you've added the enemy in your lane.",
  combo:"The order to press your abilities for the most damage. Q, W, E and R are your ability keys; AA means a basic attack (right-click the enemy).",
  abilities:"What each of the champion's abilities does. P is the passive, which works on its own. The number on the right is the cooldown in seconds at each rank.",
  skill:"Which ability to put points into. You get one point every level: always take your ultimate (R) at 6, 11 and 16, and otherwise level the first ability in this list until it's maxed, then the next.",
  items:"The big items to build, left to right: your first item, your boots, then the rest of your core. After that, finish with the late-game items. Tap any item for its cost and stats.",
  start:"What to buy at the very start of the game, before leaving base.",
  swaps:"If the enemy team has what's on the left, buy the item on the right in place of one of your later items.",
  runes:"Bonuses you choose before the game. This is laid out like the rune page in League: your picks are lit, the rest are greyed out. The big one is your keystone. Then one rune from each row of the main tree, two from the second tree, and three small perks. Tap any rune to see what it does.",
  summoners:"Two extra spells you pick before the game (keys D and F). Flash, a short teleport, is taken on almost every champion.",
  matchups:"Real ranked results: how often this champion wins against its most common lane opponents (Emerald rank and above, from lolalytics). Above 50% is a good lane; the bar shows how far from even. Click a champion to open its sheet.",
  power:"When this champion is strong (gold), even (grey) or weak (dark) over a typical game. Numbers under the bar are levels; item icons above it are your first, second and third core items. Tap any marker for why it matters. Fight in your strong stretches; play safe in your weak ones. Times are typical for the role, worked out from item costs and usual gold income, not your real game.",
  duo:"How often two champions win when they're on the same team, from ranked Emerald+ games on op.gg. A good duo covers each other's weaknesses, like a carry who needs protecting with a support who protects.",
  vs:"What to watch out for when this champion is on the enemy team, and how to play against it.",
  counter:"Champions in the same lane that win most often against this enemy in ranked games. Your starred mains that beat it are listed first.",
  avoid:"Champions this enemy usually beats, so avoid picking them into it.",
  damage:"How much of the enemy team's damage is physical (AD, blocked by Armor) versus magic (AP, blocked by Magic Resist). Defensive items work best against the bigger side.",
  setup:"Your runes, summoner spells and which ability to level first. Set these in champion select before the game loads. Tap any rune or spell to see what it does.",
  keys:"The few things that decide this game for you: your lane matchup and when you're stronger, the enemy most dangerous to you, how your champion wins against their team, and vision if they have stealth.",
  order:"Exactly what to buy, top to bottom. Items glowing teal were chosen because of the champions on this enemy team; the line under each says who it's for.",
  path:"Best for this game is worked out for these exact teams, and follows what the enemies buy. Most winning is the ranked path, with an item or two changed for this game. The third one is all lethality (flat armor pen), or magic pen for magic damage. You choose; each match opens on the first.",
  buy:"Each enemy champion, the item in your buy order that answers them, and exactly what it does against their kit. The enemy in your lane counts extra.",
  boots:"Boots give movement speed. Mercury's Treads give Magic Resist and shorten stuns; Plated Steelcaps give Armor and reduce basic-attack damage.",
  full:"Your six item slots for this game: boots, your three core items, then the items picked for this enemy team.",
  clock:"Start this when the in-game timer starts and nudge it to match. Then every timer shows the game time things come back, which you can paste into chat.",
  spells:"Summoner spells have long cooldowns. When an enemy uses Flash, tap it: without Flash they can't escape, so it's a great moment to fight them.",
  objectives:"Dragons, Baron and jungle buffs come back a set time after they die. Tap one when it dies to see when it's back.",
  plan:"What to focus on at each stage of the game. The current stage lights up once the game clock is running.",
  lane:"Pick the enemy you're facing in your lane to see their cooldowns, combo and spells.",
  cooldowns:"How many seconds before they can use each ability again, from rank 1 to max rank. When they've just used a big one, it's your chance to trade.",
  advisor:"The strongest picks for the lane you choose, re-ranked as the draft fills in. It counts how each champion is doing this patch, its real win rate against the enemy already in that lane, how well it pairs with the teammates you've added, and what your team is missing (magic or physical damage, a front line, someone to start fights). Your mains get a small boost, because a champion you know beats a counter you don't.",
  bans:"Enemies in your role that beat your starred champions most often in ranked games, counting how often each one is actually picked. A ban removes that champion from the game for both teams.",
  team:"What your five champions do together: the kind of damage you deal, who starts fights, who needs protecting and when your team is strongest. Worked out from each champion's kit, not from statistics.",
  jclear:"Your first route through the jungle camps. A full clear is all six camps; a three-camp clear is quicker and gets you to a lane at level 3.",
  gank:"A gank is walking into a lane to help your teammate kill their opponent. The list in the In game tab ranks lanes by how easy the enemy is to catch and whether your teammate can hold them in place.",
  cs:"CS (creep score) is how many minions you've last-hit. Each gives gold, so more CS means items sooner. Check it on the Tab scoreboard.",
  "t:Heavy magic damage":"Most of their damage is magic. Magic Resist items and Mercury's Treads reduce it.",
  "t:Heavy physical damage":"Most of their damage is physical. Armor items and Plated Steelcaps reduce it.",
  "t:Lots of healing":"They heal a lot. Anti-heal items (Grievous Wounds) cut their healing by 40% or more.",
  "t:Tanky front line":"Tanks build lots of Armor and Magic Resist. Penetration items like Void Staff or Lord Dominik's cut through it.",
  "t:Burst damage":"Enemies who can kill you in one quick combo. Defensive items like Zhonya's Hourglass or Guardian Angel buy you time.",
  "t:Lots of crowd control":"Crowd control (CC) means stuns, roots and slows that stop you acting. Mercury's Treads and cleansing items shorten it.",
  "t:Divers":"Champions that dash or jump onto your back line. Stay near your team and keep defensive items ready.",
  "t:Crit carries":"Champions whose basic attacks critically strike for big damage. Randuin's Omen reduces critical hits.",
  "t:Auto-attackers":"Champions who deal most of their damage with basic attacks. Frozen Heart and Armor slow them down.",
  "t:Ranged team that kites":"They fight from range and walk away as you approach (kiting). Movement speed items help you reach them.",
  "t:Shields":"They shield their teammates. Serpent's Fang weakens shields."
};
const q = (k, n) => `<button class="gq" type="button" data-gl="${k}" aria-label="${n ? n + ": w" : "W"}hat does this mean?">?</button>`;
const TREE_VAR = {Precision:"--t-precision",Domination:"--t-domination",Sorcery:"--t-sorcery",Resolve:"--t-resolve",Inspiration:"--t-inspiration"};
const TREE_OF = {}; for (const [t, ks] of Object.entries(META.keystones)) ks.forEach(k => TREE_OF[k] = t);
/* Champions whose skill points break the usual pattern (5 ranks for Q, W and E, 3 for the ultimate):
   max = most points an ability can take, have = ranked for free at the start, first = what goes in at levels 1 to 3 (Azir has to start with W;
   Leona's W does nothing alone). free = the ultimate already works at level 1. Checked against the League wiki, Dec 2026. */
const SKILL_X = {
  Jayce: { max: { Q: 6, W: 6, E: 6, R: 0 }, free: 1 }, Udyr: { max: { Q: 6, W: 6, E: 6, R: 6 } }, Yuumi: { max: { Q: 6 }, have: { W: 1 } },
  Elise: { free: 1 }, Nidalee: { free: 1 }, Karma: { free: 1 }, Azir: { first: "WQE" }, Leona: { first: "QEW" }
};

const store = {
  get(k, d){ try { const v = localStorage.getItem(k); if (v == null) return d; const x = JSON.parse(v), kind = y => Array.isArray(y) ? "list" : y === null ? "null" : typeof y; return d === null || kind(x) === kind(d) ? x : d; } catch { return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); if (store.hook) store.hook(k); return true; } catch { if (!store.full) { store.full = true; setTimeout(() => { if (typeof toast === "function") toast("This device is out of space, so changes can\'t be kept"); if (typeof mode !== "undefined" && mode === "games") renderGames(); }, 0); } return false; } }
};
let favs = new Set([].concat(store.get("rcs.favs", [])).filter(x => typeof x === "string"));
let sortWR = store.get("rcs.sort", false) === true;
/* Win rate pulled toward 50% when few games were played, so tiny samples do not top the list */
const wrAdj = c => c.wr ? 50 + (c.wr[0] - 50) * c.wr[4] / (c.wr[4] + 2000) : 0;
const wrCls = v => v >= 51.5 ? "good" : v < 49 ? "bad" : "mid";
let easyOnly = store.get("rcs.easy", false) === true, welcomeOpen = false;
let role = store.get("rcs.role", "All"); if (role === "ADC") role = "Bot"; if (!ROLES.includes(role)) role = "All";
let mode = "champ", query = "", current = null, enemy = null;
let view = store.get("rcs.view", "all") === "mains" ? "mains" : "all";
const mainsView = () => mode === "champ" && view === "mains";
function syncModes(){ const mc = document.querySelector("[data-mainsview]"); if (mc) mc.setAttribute("aria-pressed", String(mainsView())); const on = mode === "counter" || mode === "game" || mode === "duo" || mode === "games" ? mode : "champ"; document.querySelectorAll("[data-mode]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.mode === on))); }

const esc = s => String(s).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
function hue(name){ let h = 0; for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; }
function initials(n){ const w = n.replace(/[^A-Za-z &.]/g, "").split(/[\s&.]+/).filter(Boolean); return (w.length > 1 ? w[0][0] + w[1][0] : n.replace(/[^A-Za-z]/g, "").slice(0, 2)).toUpperCase(); }

/* Every picture comes from sprite sheets published beside this page, so nothing loads from outside hosts. */
function spriteStyle(kind, index, d){
  const s = A && A.sprites[kind]; if (!s || index == null || index < 0) return null;
  const col = index % s.cols, row = Math.floor(index / s.cols);
  return `width:${d}px;height:${d}px;background-image:var(--s-${kind});background-size:${s.cols * d}px ${s.rows * d}px;background-position:-${col * d}px -${row * d}px`;
}
function champPic(c, d){
  const r = Math.round(d * .18);
  const st = spriteStyle("champ", A ? A.idx[c.id] : null, d);
  if (st) return `<span class="pic" style="${st};border-radius:${r}px" aria-hidden="true"></span>`;
  const h = hue(c.n);
  return `<span class="pic fallback" style="width:${d}px;height:${d}px;font-size:${Math.round(d * .32)}px;border-radius:${r}px;background:linear-gradient(145deg,hsl(${h} 45% 42%),hsl(${(h + 40) % 360} 50% 28%))" aria-hidden="true">${esc(initials(c.n))}</span>`;
}
function ico(kind, map, key, d){
  const m = A && A[map] && A[map][key];
  const st = m ? spriteStyle(kind, m.i, d) : null;
  return `<span class="ico" style="${st || `width:${d}px;height:${d}px`}" aria-hidden="true"></span>`;
}
const itemIco = (n, d = 32) => ico("item", "itemMeta", n, d);
const runeIco = (n, d = 28) => ico("rune", "runeMeta", n, d);
const sumIco = (n, d = 30) => ico("sum", "sumMeta", n, d);
const abilities = c => (A && A.abil[c.id]) || null;
function abilIco(c, k, d){ if (!A || A.idx[c.id] == null) return null; return spriteStyle("abil", A.idx[c.id] * 5 + "PQWER".indexOf(k), d); }
const gold = n => (A && A.itemMeta[n] && A.itemMeta[n].g) || 0;
const itemTip = n => { const m = A && A.itemMeta[n]; return m ? `${n} · ${m.g}g · ${m.s || m.t}` : n; };
const runeTip = n => (A && A.runeMeta[n] && A.runeMeta[n].d) || "";

/* ===== What changed this patch (changes.json, written by the weekly refresh) =====
   rcs.seen keeps, per champion, [patch you last opened its sheet in, the patch its "What changed" box counts from].
   Opening a sheet clears that champion's badge; the box itself stays for the rest of the patch. */
let CHG = null;
const pnum = p => { const [a, b] = String(p || "").split(".").map(Number); return (a || 0) * 100 + (b || 0); };
const curP = () => pnum(META.patch);
let seen = store.get("rcs.seen", {}); if (!seen || typeof seen !== "object" || Array.isArray(seen)) seen = {};
const CHG_T = { buff:["Buffed","buff"], nerf:["Nerfed","nerf"], adjust:["Adjusted","adj"], fix:["Bug fix","adj"], build:["Build changed","bld"], item:["Items changed","itm"] };
const buildSet = c => new Set([...(c.sit || []).map(x => x[1]), c.q, ...buildsOf(c).flatMap(b => [...(b.st || []), b.b, ...(b.core || []), ...(b.lt || [])])].filter(Boolean));
function champChanges(c, from){
  if (!CHG || !Array.isArray(CHG.patches)) return [];
  const its = buildSet(c), rs = new Set(buildsOf(c).flatMap(b => [b.k, ...(b.p || []), ...(b.sp || [])]));
  return CHG.patches.filter(p => pnum(p.p) > from && pnum(p.p) <= curP()).sort((x, y) => pnum(y.p) - pnum(x.p)).map(p => {
    const d = p.champs && p.champs[c.n];
    const items = Object.entries(p.items || {}).filter(([n]) => its.has(n)).map(([n, x]) => ({ n, ...x }));
    const runes = Object.entries(p.runes || {}).filter(([n]) => rs.has(n)).map(([n, x]) => ({ n, ...x }));
    const build = p.builds && p.builds[c.n], wr0 = p.wr0 && p.wr0[c.n];
    return d || items.length || runes.length || build ? { p: p.p, date: p.date, d, items, runes, build, wr0 } : null;
  }).filter(Boolean);
}
/* the patch a champion's box counts from: since you last opened it, or just this patch if you never have */
function chgFrom(c){ const s = seen[c.id]; return Array.isArray(s) ? (s[0] === curP() ? s[1] : s[0]) : curP() - 1; }
const chgUnseen = c => !(Array.isArray(seen[c.id]) && seen[c.id][0] === curP());
function markSeen(c){ if (!c || !CHG || !chgUnseen(c)) return; seen[c.id] = [curP(), chgFrom(c)]; store.set("rcs.seen", seen); }
function chgKind(list){
  const d = list.find(x => x.d); if (d) return CHG_T[d.d.t] ? d.d.t : "adjust";
  if (list.some(x => x.build)) return "build";
  return "item";
}
function chgBadge(c, cls = ""){
  if (!CHG || !chgUnseen(c)) return "";
  const list = champChanges(c, chgFrom(c)); if (!list.length) return "";
  const [label, k] = CHG_T[chgKind(list)];
  return `<span class="pbadge ${k} ${cls}" title="Changed since you last opened ${esc(c.n)}. Open the sheet to see what changed.">${label}</span>`;
}
/* one plain line for a list row: the newest direct change, or the build item that changed */
function chgOneLine(list){
  const x = list[0];
  if (x.d && x.d.ch && x.d.ch[0]) return x.d.ch[0][1];
  if (x.build) return `Recommended core changed to ${x.build.to.join(", ")}.`;
  if (x.items.length) return `${x.items[0].n} (in your build): ${x.items[0].what}`;
  if (x.runes.length) return `${x.runes[0].n} (in your runes): ${x.runes[0].what}`;
  return "";
}
function abilChip(c, k){
  if (k === "Base") return `<span class="pck base" title="Base stats">Stats</span>`;
  const st = abilIco(c, k, 30), ab = abilities(c), nm = ab ? ab.a["PQWER".indexOf(k)].n : k;
  return `<span class="pck" title="${esc(nm)}">${st ? `<span class="ico" style="${st}"></span>` : ""}<span class="kb${k === "R" ? " r" : ""}">${esc(k)}</span></span>`;
}
function chgRowsHTML(c, x){
  const rows = [];
  if (x.d) (x.d.ch || []).forEach(([k, what, means]) => rows.push(`<li>${abilChip(c, k)}<div><span class="pw1">${esc(what)}</span>${means ? `<span class="pw2">${esc(means)}</span>` : ""}</div></li>`));
  if (x.build) rows.push(`<li><span class="pck base">Build</span><div><span class="pw1">Recommended core changed: ${esc(x.build.from.join(" › "))} → <strong>${esc(x.build.to.join(" › "))}</strong>.</span><span class="pw2">The item list on this sheet is already updated. Follow the new order next game.</span></div></li>`);
  x.items.forEach(it => rows.push(`<li><span class="pck" data-gx="${esc(itemTip(it.n))}">${itemIco(it.n, 30)}</span><div><span class="pw1"><strong>${esc(it.n)}</strong> (in this build) ${it.t === "buff" ? "was buffed" : it.t === "nerf" ? "was nerfed" : "changed"}: ${esc(it.what)}</span>${it.means ? `<span class="pw2">${esc(it.means)}</span>` : ""}</div></li>`));
  x.runes.forEach(r => rows.push(`<li><span class="pck">${runeIco(r.n, 30)}</span><div><span class="pw1"><strong>${esc(r.n)}</strong> (in these runes) ${r.t === "buff" ? "was buffed" : r.t === "nerf" ? "was nerfed" : "changed"}: ${esc(r.what)}</span>${r.means ? `<span class="pw2">${esc(r.means)}</span>` : ""}</div></li>`));
  return `<ul class="pchl">${rows.join("")}</ul>${x.d && x.d.ctx && x.d.t !== "fix" ? `<p class="pctx">Riot's reason: ${esc(x.d.ctx)}</p>` : ""}`;
}
function changesHTML(c){
  if (!CHG) return "";
  const list = champChanges(c, chgFrom(c));
  const older = champChanges(c, 0).filter(x => !list.some(y => y.p === x.p) && x.d);
  const olderHTML = older.length ? `<details class="pold"><summary>${list.length ? "Earlier changes" : `Last changed in patch ${esc(older[0].p)}`}<span class="aside">${older.map(x => esc(x.p)).join(" · ")}</span></summary>${older.map(x => `<div class="pbp"><span class="pbadge ${CHG_T[x.d.t] ? CHG_T[x.d.t][1] : "adj"}">${CHG_T[x.d.t] ? CHG_T[x.d.t][0] : "Adjusted"}</span>Patch ${esc(x.p)}${x.date ? ` · ${esc(x.date)}` : ""}</div>${chgRowsHTML(c, x)}`).join("")}</details>` : "";
  if (!list.length) return olderHTML ? `<div class="pbox quiet">${olderHTML}</div>` : "";
  const [label, k] = CHG_T[chgKind(list)];
  const w0 = list.map(x => x.wr0).find(Boolean);
  const wrLine = c.wr ? (w0 ? `<p class="pwr">Win rate ${w0[0].toFixed(1)}% <span aria-hidden="true">→</span> <strong class="${wrCls(c.wr[0])}">${c.wr[0].toFixed(1)}%</strong> <small>patch ${esc(pfix(w0[1]))} → ${esc(pfix(c.wr[5]))}, Emerald+</small></p>` : `<p class="pwr">Win rate, patch ${esc(pfix(c.wr[5]))}: <strong class="${wrCls(c.wr[0])}">${c.wr[0].toFixed(1)}%</strong> <small>${fmtG(c.wr[4])} ranked games, Emerald+. The before-and-after appears once next patch's numbers are in.</small></p>`) : "";
  const many = list.length > 1;
  return `<section class="pbox ${k}" aria-labelledby="pbox-h">
    <div class="pbox-h"><span class="pbadge ${k}">${label}</span><strong id="pbox-h">What changed${many ? " since you last looked" : ""}</strong>${q("patch")}<span class="aside">${many ? `patches ${esc(list[list.length - 1].p)}–${esc(list[0].p)}` : `patch ${esc(list[0].p)}`}</span></div>
    ${list.map(x => (many ? `<div class="pbp">${x.d ? `<span class="pbadge ${CHG_T[x.d.t] ? CHG_T[x.d.t][1] : "adj"}">${CHG_T[x.d.t] ? CHG_T[x.d.t][0] : "Adjusted"}</span>` : ""}Patch ${esc(x.p)}${x.date ? ` · ${esc(x.date)}` : ""}</div>` : "") + chgRowsHTML(c, x)).join("")}
    ${wrLine}${olderHTML}
  </section>`;
}
/* "3 of your 5 mains changed in 26.24", with a list that opens each sheet */
function mainsChangeHTML(){
  if (!CHG || !favs.size) return "";
  const mains = [...favs].map(id => byId[id]).filter(Boolean);
  const hit = mains.map(c => ({ c, l: champChanges(c, chgFrom(c)) })).filter(x => x.l.length).sort((a, b) => (chgUnseen(b.c) - chgUnseen(a.c)) || a.c.n.localeCompare(b.c.n));
  if (!hit.length) return "";
  const older = hit.some(x => x.l.some(y => pnum(y.p) < curP())), fresh = hit.filter(x => chgUnseen(x.c)).length;
  return `<details class="pchg"${pchgOpen ? " open" : ""}><summary data-pchg><span class="pchg-ic" aria-hidden="true">${ICON.patch}</span><span class="pchg-t"><strong>${hit.length} of your ${mains.length} main${mains.length === 1 ? "" : "s"} changed ${older ? "since you last looked" : `in patch ${esc(META.patch)}`}</strong><small>${fresh ? `${fresh} you haven't opened yet` : "You've opened all of them"}</small></span><span class="pchg-bs">${hit.slice(0, 4).map(x => { const [l, k] = CHG_T[chgKind(x.l)]; return `<span class="pbadge ${k}">${l}</span>`; }).join("")}</span><span class="pchg-chev" aria-hidden="true">›</span></summary>
    <div class="pchg-l">${hit.map(x => { const [l, k] = CHG_T[chgKind(x.l)]; return `<button type="button" class="pchg-r" data-open="${x.c.id}">${champPic(x.c, 40)}<span class="pchg-n"><strong>${esc(x.c.n)}</strong><span class="pbadge ${k}">${l}</span>${chgUnseen(x.c) ? `<span class="pnew">New</span>` : ""}<small>${esc(chgOneLine(x.l))}</small></span><span class="pchg-go" aria-hidden="true">›</span></button>`; }).join("")}</div></details>`;
}
let pchgOpen = false;

/* ===== Lessons (lessons.json): three for playing each champion (early, mid, late) and three for laning against it =====
   "Got it" folds a lesson away; rcs.learned remembers which ones, in this browser only. */
let LSN = null, lsnMore = false;
const lsnVs = {};
let learned = store.get("rcs.learned", {}); if (!learned || typeof learned !== "object" || Array.isArray(learned)) learned = {};
const LPH = { e: "Early", m: "Mid", l: "Late" };
const lsnOf = c => (LSN && LSN.c && c && LSN.c[c.n]) || null;
/* The words in a lesson that new players may not know: GLOSS key, then every way the word is written. The first time one comes up in a lesson it's a button that opens
   the same popup as "?". Whole words only (not disengage or wave-clear). A capital in the middle of a sentence is an ability's name (Sonic Wave, Burst Fire), so it stays plain. */
const GWORDS = [["kda", "kda"], ["cs", "cs"], ["kp", "kill participation"], ["vision", "vision score"], ["wave", "waves?"], ["trade", "trad(?:es?|ing)"], ["poke", "pok(?:es?|ing)"], ["engage", "engag(?:es?|ing)"], ["dive", "div(?:es?|ers?|ing)"], ["burst", "burst(?:s|ing)?"], ["kite", "kit(?:es?|ing)"], ["roam", "roam(?:s|ing)?"], ["lethality", "lethality"], ["armorpen", "armor pen(?:etration)?"], ["onhit", "on-hit"], ["recall", "recall(?:s|ing)?"], ["peel", "peel(?:s|ing)?"], ["snowball", "snowball(?:s|ing)?"], ["suddendeath", "sudden death"], ["gank", "gank(?:s|ing)?"], ["cooldowns", "cooldowns?"], ["t:Lots of crowd control", "crowd control|cc"]];
const GWRE = new RegExp(`(^|[^\\w-])(?:${GWORDS.map(x => `(${x[1]})`).join("|")})(?![\\w-])`, "gi");
/* raw text in, safe HTML out. seen: the words this lesson has already explained */
function glossText(s, seen){
  s = String(s); let out = "", at = 0;
  for (const m of s.matchAll(GWRE)) { const i = m.slice(2).findIndex(Boolean), k = GWORDS[i][0], w = m[i + 2], from = m.index + m[1].length, to = from + w.length;
    if (seen.has(k) || !GLOSS[k] || (/^[A-Z][a-z]/.test(w) && (/[\w'’,] $/.test(s.slice(0, from)) || /^ [A-Z][a-z]/.test(s.slice(to))))) continue;
    seen.add(k); out += `${esc(s.slice(at, from))}<button type="button" class="gw" data-gl="${esc(k)}" aria-label="${esc(w)}: what does this mean?">${esc(w)}</button>`; at = to; }
  return out + esc(s.slice(at));
}
function lessonLi(x){
  const done = !!learned[x.key], seen = new Set();
  return `<li class="lsn${done ? " done" : ""}">${x.tag || ""}<strong class="lru">${glossText(x.rule, seen)}</strong>${done ? "" : `<span class="lbd">${glossText(x.body, seen)}</span>`}<button type="button" class="lgot" data-learn="${esc(x.key)}" aria-pressed="${done}" aria-label="${done ? "Show this lesson again" : "Got it: fold this lesson away"}" title="${done ? "Show this lesson again" : "I know this one: fold it away"}">${done ? "Show" : `${ICON.check}<span>Got it</span>`}</button></li>`;
}
/* lessons you haven't marked come first; in Easy mode only the first one shows until you ask for more */
function lessonList(items){
  const open = items.filter(x => !learned[x.key]), done = items.filter(x => learned[x.key]);
  const cut = easyOnly && open.length > 1 && !lsnMore, shown = cut ? open.slice(0, 1) : open;
  return `<ol class="lsl">${[...shown, ...done].map(lessonLi).join("")}</ol>${cut ? `<button type="button" class="linkish lmore" data-lsnmore>Show ${open.length - 1} more lesson${open.length > 2 ? "s" : ""}</button>` : ""}${items.length && !open.length ? `<p class="note">All learned. Tap Show on any of them to read it again.</p>` : ""}`;
}
function lessonsHTML(c){
  const L = lsnOf(c); if (!L) return "";
  const items = ["e", "m", "l"].filter(k => L[k]).map(k => ({ key: `${c.id}:${k}`, rule: L[k][0], body: L[k][1], tag: `<span class="lph ${k}">${LPH[k]}</span>` }));
  return `<section class="sec lsec"><h3><span class="h3t">Lessons${q("lessons")}</span><span class="aside">early · mid · late</span></h3>${lessonList(items)}</section>`;
}
const vsItems = o => { const L = lsnOf(o); return L && L.vs ? L.vs.map((x, i) => ({ key: `vs:${o.id}:${i}`, rule: x[0], body: x[1], tag: `<span class="lph vs">${i + 1}</span>` })) : []; };
/* the sheet's lane lessons: pick one of this champion's most common lane opponents, read three lessons on beating it */
function laneLessonsHTML(c){
  if (!LSN) return "";
  const common = muRows(c).slice().sort((a, b) => b[2] - a[2]).map(r => byName[r[0]]).filter(o => o && o !== c && lsnOf(o)).slice(0, 8);
  const list = common.length ? common : [...new Set([...(c.w || []), ...(c.g || [])].map(n => byName[n]).filter(o => o && lsnOf(o)))].slice(0, 6);
  if (!list.length) return "";
  const sel = list.find(o => o.id === lsnVs[c.id]) || list[0], mx = muWR(c, sel);
  return `<section class="sec lsec"><h3><span class="h3t">Lane lessons${q("lanelessons")}</span></h3>
    <div class="lvp" role="group" aria-label="Pick a lane opponent">${list.map(o => { const x = muWR(c, o); return `<button type="button" data-lvs="${c.id}:${o.id}" aria-pressed="${o === sel}" title="${x ? `${esc(c.n)} wins ${x.wr.toFixed(1)}% of ${x.g.toLocaleString()} games vs ${esc(o.n)}` : esc(o.n)}">${champPic(o, 24)}<span>${esc(o.n)}</span>${x ? `<small class="${x.wr >= 50 ? "g" : "b"}">${Math.round(x.wr)}%</small>` : ""}</button>`; }).join("")}</div>
    <p class="lvh">Vs ${esc(sel.n)}: 3 lessons${mx ? `<small>you win ${mx.wr.toFixed(1)}% of ${fmtG(mx.g)} games</small>` : ""}</p>
    ${lessonList(vsItems(sel))}</section>`;
}
/* ===== When to back: a gold ladder built from each champion's own first item, and an In game shopping helper =====
   Costs come from this patch's item data (meta.json). BACK_PRI ranks components by how much they change your lane; the text is the callout. */
const BACK_PRI = {
  "Sheen":[6,"Sheen is a spike on its own: your next attack after a spell hits much harder. Back the moment you can afford it."],
  "Lost Chapter":[5,"Lost Chapter fixes your mana and adds ability haste, so it's worth backing for early."],
  "Catalyst of Aeons":[5,"Catalyst of Aeons gives health, mana and starts your Rod of Ages. Buy it first."],
  "Bami's Cinder":[5,"Bami's Cinder burns enemies around you and speeds up your wave clear. A great first buy."],
  "Tiamat":[5,"Tiamat lets you clear waves and camps much faster. Back for it."],
  "Serrated Dirk":[5,"Serrated Dirk gives lethality, so your burst jumps the moment you buy it."],
  "The Brutalizer":[5,"The Brutalizer gives lethality and haste, a big early jump in damage."],
  "B. F. Sword":[4,"B. F. Sword is a big damage jump, but it costs 1,300g; don't back early with only 1,100."],
  "Hearthbound Axe":[4,"Hearthbound Axe makes your trades noticeably stronger."],
  "Haunting Guise":[4,"Haunting Guise adds health and magic penetration, a solid first back."],
  "Tunneler":[4,"Tunneler gives damage and health for the early fights."],
  "Kindlegem":[3,"Kindlegem gives health and ability haste, so your spells come back faster."],
  "Caulfield's Warhammer":[3,"Caulfield's Warhammer gives damage and ability haste."],
  "Bandleglass Mirror":[3,"Bandleglass Mirror gives ability power, haste and mana regeneration."],
  "Zeal":[3,"Zeal gives attack speed and movement speed."],
  "Phage":[2],"Hextech Alternator":[2],"Blasting Wand":[2],"Pickaxe":[2],"Aether Wisp":[2],"Fiendish Codex":[2],"Vampiric Scepter":[2],"Recurve Bow":[2],"Rectrix":[2],"Scout's Slingshot":[2],"Forbidden Idol":[2],"Spectre's Cowl":[2],"Giant's Belt":[2],"Bramble Vest":[2],"Chain Vest":[1],"Crystalline Bracer":[1]
};
const TEAR_TIP = "Pick up Tear of the Goddess (400g) on an early back: it stacks mana over time, so the sooner the better.";
const bpri = n => (BACK_PRI[n] || [0])[0];
const byBackValue = (a, b) => (bpri(b) - bpri(a)) || (gold(b) - gold(a));
/* the three rungs for building `item`: a great back, a fine back, and the amount below which backing buys nothing useful */
function backLadder(item){
  const cs = compsOf(item).filter(gold); if (!cs.length) return null;
  const great = cs.filter(c => gold(c) <= 1400).sort(byBackValue)[0] || cs.sort((a, b) => gold(a) - gold(b))[0];
  const pool = [...cs.filter(c => c !== great), ...cs.flatMap(c => compsOf(c))].filter(c => gold(c) >= 300 && gold(c) < gold(great));
  const fine = pool.sort((a, b) => gold(b) - gold(a))[0] || null;
  const rest = cs.filter(c => c !== great).sort(byBackValue), combine = gold(item) - cs.reduce((t, c) => t + gold(c), 0);
  return { item, great, fine, path: [great, ...rest], combine, tip: (BACK_PRI[great] || [])[1] || "", tear: cs.includes("Tear of the Goddess") };
}
const BACK_ROLE = {
  Top: "Push your wave into their tower first, then back, so you don't lose minions while you shop.",
  Mid: "Push your wave into their tower first, then back. You lose fewer minions and their jungler has less time to catch you.",
  Bot: "Back together with your support so neither of you is left two against one.",
  Support: "Back with your bot laner, and buy a Control Ward every single time.",
  Jungle: "Back after your first full clear, unless a gank or Scuttle Crab is ready right then. Your camps respawn while you shop."
};
const gp = n => n.toLocaleString() + "g";
function backHTML(c){
  const L = backLadder(c.core[0]); if (!L) return "";
  const g1 = gold(L.great) + 75, f1 = L.fine ? gold(L.fine) + 75 : null;
  const rung = (cls, amt, label, body) => `<li class="${cls}"><span class="bkg">${amt}</span><div><strong>${label}</strong>${body}</div></li>`;
  const opener = swift() ? rung("start", "1,400g", "Opening buy", `<small>${c.r === "Jungle" ? "Swiftplay starts you with 1,400g. Buy your jungle pet, then put the rest toward the parts below." : c.r === "Support" ? "Swiftplay starts you with 1,400g. Buy World Atlas, then put the rest toward the parts below." : `Swiftplay starts you with 1,400g at level 3. Buy ${esc(openingBuy(c).first)} (it replaces Doran's items), then put what's left toward ${esc(openingBuy(c).items[1] || L.fine || L.great)}.`}</small>`) : "";
  return `<section class="sec"><h3><span class="h3t">When to back${q("back")}</span><span class="aside">toward ${esc(L.item)}</span></h3>
    ${queueSwitch()}
    <ol class="bkl">${opener}
      ${rung("great", `${gp(g1)}+`, "Great back", `<span class="bkb">${itemChip(L.great)}<span class="bkp">+ Control Ward</span></span>${L.tip ? `<small>${esc(L.tip)}</small>` : ""}`)}
      ${L.fine ? rung("fine", `${gp(f1)}–${gp(g1 - 1)}`, "Fine back", `<span class="bkb">${itemChip(L.fine)}<span class="bkp">+ Control Ward${c.b ? ", or Boots (300g)" : ""}</span></span>`) : ""}
      ${rung("avoid", `under ${gp(f1 || g1)}`, "Avoid", `<small>That buys nothing that helps you. Stay in lane unless you're low on health or the wave is about to crash into your tower.</small>`)}
    </ol>
    <div class="bkpath"><span class="bkl2">Path to ${esc(L.item)}</span>${L.path.map(n => `<span class="mi" data-gx="${esc(itemTip(n))}">${itemIco(n, 20)}${esc(n)}</span>`).join('<span class="gt" aria-hidden="true">›</span>')}${L.combine > 0 ? `<span class="gt" aria-hidden="true">›</span><span class="mi fin">+${gp(L.combine)} to finish</span>` : ""}</div>
    ${L.tear || c.st.includes("Tear of the Goddess") || c.core.concat(c.lt).some(n => compsOf(n).includes("Tear of the Goddess")) ? `<p class="note">${esc(TEAR_TIP)}</p>` : ""}
    <p class="note">${esc(BACK_ROLE[c.r] || "")}${swift() ? " " + SWIFT_GOLD : ""}</p></section>`;
}
const SWIFT_GOLD = "In Swiftplay gold comes faster: a cannon minion arrives every wave after the third, and kills give Minion Frenzy. The amounts are the same, but you'll reach each one sooner, and Sudden Death starts at 25:00, so don't sit on gold.";

/* In game shopping helper. rcs.buy keeps, for the current game: which item you're building (k), the parts you already bought (own) and whether you have Boots. */
let bk = store.get("rcs.buy", null); if (!bk || typeof bk !== "object" || !Array.isArray(bk.own)) bk = { me: null, k: 0, item: null, own: [], boots: false };
let bkGold = null, bkLine = [], bkLast = null;
const saveBk = () => store.set("rcs.buy", bk);
const bkReset = () => { bk = { me: null, k: 0, item: null, own: [], boots: false }; bkGold = null; saveBk(); };
/* keep the shopping helper on the same item when the enemy team (and so the buy order) changes */
function bkSync(me, line){
  bkLine = line;
  if (bk.me !== me.id) bk = { me: me.id, k: 0, item: line[0], own: [], boots: false };
  if (line[bk.k] !== bk.item) { const i = line.indexOf(bk.item); if (i >= 0) bk.k = i; else { bk.k = Math.min(bk.k, line.length - 1); bk.item = line[bk.k]; bk.own = []; } }
  saveBk();
}
/* what you already own toward `item`: whole components, or the sub-components of one you haven't finished */
function bkParts(item, own){
  const left = [...own], take = n => { const i = left.indexOf(n); if (i < 0) return false; left.splice(i, 1); return true; };
  return compsOf(item).map(c => {
    if (take(c)) return { n: c, have: true, paid: gold(c), subs: [] };
    const subs = compsOf(c).filter(s => take(s));
    return { n: c, have: false, paid: subs.reduce((t, s) => t + gold(s), 0), subs };
  });
}
/* The one answer to "what do I buy next". The Buy next card, First trip back, the line at the top left, the small window, the shopping list and copied builds all ask here,
   so they can't name different parts. It tries every set of parts the gold and the free slots allow and keeps the best: a whole part counts for its price, more when it
   changes your lane (BACK_PRI), pieces of a part count for less, and every slot it fills costs a little. room: free slots. lead: the part the reason on screen asks for
   (swap.js leadOf). strict: nothing comes before that part, so with too little gold for it you save up. */
function bkShop(money, item, own, needBoots, hasWard, { room = 6, lead = null, strict = false } = {}){
  const parts = bkParts(item, own), used = parts.reduce((t, p) => t + (p.have ? 1 : p.subs.length), 0), paid = parts.reduce((t, p) => t + p.paid, 0), finish = gold(item) - paid, buys = [];
  const AH = ["Executioner's Calling", "Oblivion Orb", "Bramble Vest"], wt = p => p === lead ? 2 : AH.includes(p) ? .7 : 1 + bpri(p) * .1;
  const opts = parts.filter(p => !p.have).sort((a, b) => (b.n === lead) - (a.n === lead) || byBackValue(a.n, b.n)).map(p => {
    const o = [[], [{ n: p.n, cost: gold(p.n) - p.paid, part: true, sl: 1 - p.subs.length, v: (gold(p.n) - p.paid) * wt(p.n) }]], subs = [...compsOf(p.n)]; p.subs.forEach(s => subs.splice(subs.indexOf(s), 1));
    for (let m = 1; m < 1 << subs.length; m++) o.push(subs.filter((_, i) => m >> i & 1).map(s => ({ n: s, cost: gold(s), sub: p.n, sl: 1, v: gold(s) * (p.n === lead ? 1 : .8) }))); return o; });
  const best = (g, rm) => { let top = { v: 0, l: [] }; const rec = (i, l, cost, sl, v) => { if (cost > g || sl > rm) return; if (v > top.v + .01) top = { v, l }; if (i === opts.length) return;
      for (const o of opts[i]) { const l2 = [...l, ...o], s = l2.filter(b => b.sub).length; if (l2.length > 3 || s > (l2.length > s ? 1 : 2)) continue; rec(i + 1, l2, cost + o.reduce((t, b) => t + b.cost, 0), sl + o.reduce((t, b) => t + b.sl, 0), v + o.reduce((t, b) => t + b.v - 60 * b.sl, 0)); } };
    rec(0, [], 0, 0, 0); const l = [...top.l].sort((a, b) => (b.n === lead) - (a.n === lead) || !!a.sub - !!b.sub || byBackValue(a.n, b.n) || a.cost - b.cost); return lead && strict && !l.some(b => b.n === lead) ? [] : l; };
  const fits = room + used >= 1, can = money >= finish; let g = money;
  if (can && fits) { buys.push({ n: item, cost: finish, done: true }); g -= finish; }
  else if (!can) for (const b of best(g, room)) { buys.push(b); g -= b.cost; }
  const main = buys.filter(b => !b.done), goal = strict && lead || (main[0] || best(Math.max(1300, ...opts.map(o => o[1][0].cost)), 9)[0] || { n: item }).n;
  /* what one more slot would let you buy as well, with the gold that's left */
  const wide = !(can && fits) && (can ? [{ n: item }] : best(money, room + 1)), more = wide && wide.reduce((t, b) => t + (b.cost || 0), 0) > main.reduce((t, b) => t + b.cost, 0) + 300 ? wide.find(b => !b.sub && !main.some(x => x.n === b.n) && b.cost <= money - main.reduce((t, x) => t + x.cost, 0)) : can && !fits ? { n: item } : null;
  if (needBoots && g >= 300 && room > main.reduce((t, b) => t + b.sl, 0)) { buys.push({ n: "Boots", cost: 300, boots: true }); g -= 300; }
  if (g >= 75 && !hasWard) { buys.push({ n: "Control Ward", cost: 75, ward: true }); g -= 75; }
  return { buys, left: g, finish, can: can && fits, goal, goalLeft: goal === item ? finish : Math.max(0, gold(goal) - ((parts.find(p => p.n === goal) || {}).paid || 0)), more: more ? more.n : null };
}
/* the first trip back, with about 1,300g: the same answer, given what you start the match with */
function firstBack(v, budget = 1300, lead = null){
  const c0 = v.core[0]; if (!A || !compsOf(c0).length) return { items: ["Control Ward"], main: [] }; const own = openingBuy(v).items.filter(n => A && A.itemMeta[n] && !/^Doran's|Potion|World Atlas/.test(n)), res = bkShop(budget, c0, own, !!v.b, false, { room: 4 });
  return { items: res.buys.map(b => b.n), main: res.buys.filter(b => b.part || b.sub || b.done).map(b => b.n) };
}
/* the next objective coming up, from the Timers tab: a running timer, or a first spawn from the game clock */
const FIRST_SPAWN_RANKED = [["Dragon", 300], ["Rift Herald", 900], ["Baron", 1200]];
const FIRST_SPAWN_SWIFT = [["Dragon", 300], ["Baron", 720], ["Elder Dragon", 900]];
/* max: how far ahead to look, in seconds. The small live window looks as far as it can, everything else two minutes */
function objSoon(max = 120, t = gameSecs()){
  const now = Date.now(), list = [];
  for (const [k, l] of [["dragon", "Dragon"], ["baron", "Baron"], ["elder", "Elder Dragon"]]) { const tm = timers["obj:" + k]; if (tm && tm.end > now) list.push({ l, s: (tm.end - now) / 1000 }); }
  if (t != null) for (const [l, at] of (swift() ? FIRST_SPAWN_SWIFT : FIRST_SPAWN_RANKED)) if (t < at && !list.some(x => x.l === l)) list.push({ l, s: at - t });
  return list.filter(x => x.s <= max).sort((a, b) => a.s - b.s)[0] || null;
}
function backAlertText(){
  const x = objSoon(); if (!x) return "";
  return x.s > 45 ? `${x.l} in ${fmt(x.s)}. Time to shop first, if you want to: going back now gets you there for the start.` : `${x.l} in ${fmt(x.s)}. A trip to base takes longer than that, so shopping now means missing the start.`;
}
const backAlertHTML = () => { const t = backAlertText(); return `<p class="bkalert"${t ? "" : " hidden"} data-bkalert>${ICON.clock}<span>${esc(t)}</span></p>`; };
function shopHTML(me, steps){
  const line = steps.filter(x => x.stage.startsWith("Item") || x.stage === "Boots").map(x => x.items[0].n);
  if (!line.length) return "";
  bkSync(me, line);
  const item = line[bk.k], isBoots = item === steps.find(x => x.stage === "Boots")?.items[0].n;
  const own = isBoots && bk.boots && !bk.own.includes("Boots") ? [...bk.own, "Boots"] : bk.own;
  const parts = bkParts(item, own), L = backLadder(line[0]);
  const needBoots = !bk.boots && !!me.b && bk.k === 0;
  const res = bkGold != null ? bkShop(bkGold, item, own, needBoots) : null; bkLast = res;
  const lv = liveShop(me.id); if (lv) return `<section class="sec shop"><h3><span class="h3t">What to buy${q("shop")}</span><span class="aside">${lv.done ? "all done" : `${lv.k + 1} of ${lv.n}`}</span></h3>
    ${backAlertHTML()}<div class="bk-live" data-bklive>${liveShopHTML(me.id)}</div>
    <p class="note">Read from your game: what you own and your gold, updated as you play.</p></section>`;
  return `<section class="sec shop"><h3><span class="h3t">When to back${q("shop")}</span><span class="aside">${bk.k + 1} of ${line.length}</span></h3>
    ${queueSwitch()}${backAlertHTML()}
    <div class="bk-now"><button type="button" class="icon-btn" data-bkstep="-1" aria-label="Previous item"${bk.k ? "" : " disabled"}>‹</button>
      <div class="bk-it">${itemIco(item, 40)}<div><small>Building now</small><strong>${esc(item)}</strong><span>${gp(gold(item))}</span></div></div>
      <button type="button" class="icon-btn" data-bkstep="1" aria-label="Next item"${bk.k < line.length - 1 ? "" : " disabled"}>›</button></div>
    ${parts.length ? `<div class="bk-parts"><span class="bkl2">Tap what you already have</span>${parts.map(p => `<button type="button" class="bk-part${p.have ? " on" : ""}" data-bkown="${esc(p.n)}" aria-pressed="${p.have}">${itemIco(p.n, 22)}${esc(p.n)}<small>${p.have ? "have it" : p.paid ? `${gp(gold(p.n) - p.paid)} left` : gp(gold(p.n))}</small></button>`).join("")}</div>` : ""}
    <div class="bk-gold" role="group" aria-label="How much gold you have"><span class="bkl2">I have about</span>${(swift() && bk.k === 0 && !bk.own.length ? [500, 800, 1100, 1300, 1600, 2000] : [500, 800, 1100, 1300, 1600]).map(v => `<button type="button" data-bkgold="${v}" aria-pressed="${bkGold === v}">${v.toLocaleString()}</button>`).join("")}<span class="bkl2">gold</span></div>
    ${res ? `<div class="bk-res">${res.buys.length ? `<div class="bk-buys">${res.buys.map(b => `<span class="mi${b.done ? " game" : ""}" data-gx="${esc(itemTip(b.n))}">${itemIco(b.n, 22)}${b.done ? "Finish " : ""}${esc(b.n)}<small>${gp(b.cost)}</small></span>`).join('<span class="gt" aria-hidden="true">+</span>')}</div>
      <p class="note" style="margin-top:6px">${res.buys.some(b => b.done) ? `That completes ${esc(item)}.` : res.buys.some(b => b.sub) ? `Not enough for a full part yet; these go toward ${esc(res.buys.find(b => b.sub).sub)}.` : `${gp(res.finish - res.buys.filter(b => b.part).reduce((t, b) => t + b.cost, 0))} more finishes ${esc(item)}.`} ${res.left ? `${gp(res.left)} left over.` : ""}${bkGold < (L && L.fine ? gold(L.fine) + 75 : 475) && bk.k === 0 && !bk.own.length ? " Not much for a trip back; stay unless you're low on health." : ""}</p>
      <button type="button" class="icon-btn" data-bkbuy>${ICON.check}I bought these</button>` : `<p class="note">Nothing to buy with that. Stay in lane and farm a little longer.</p>`}</div>` : `<p class="note">Tap how much gold you have on the scoreboard (Tab) and Rift tells you what to buy right now.</p>`}
    <p class="note">${esc(BACK_ROLE[myPos(me)] || "")}${L && L.tip && bk.k === 0 ? " " + esc(L.tip) : ""}${swift() && !(liveR() && liveR().state === "game") ? " " + SWIFT_GOLD : ""}</p></section>`;
}

/* In game: the three lessons for the enemy in your lane */
function vsLessonsCard(me, o, aside){
  const items = o ? vsItems(o) : []; if (!items.length) return "";
  return `<section class="sec lsec vsl"><h3><span class="h3t">Vs ${esc(o.n)}: 3 lessons${q("lanelessons")}</span><span class="aside">${esc(aside)}</span></h3>${lessonList(items)}</section>`;
}

let justStarred = null, booted = false;
function starBtn(c, cls = "star"){
  const on = favs.has(c.id);
  return `<button class="${cls}${c.id === justStarred ? " pop" : ""}" type="button" data-star="${c.id}" aria-pressed="${on}" aria-label="${on ? "Remove" : "Add"} ${esc(c.n)} ${on ? "from" : "to"} your mains" title="${on ? "Remove from your mains" : "Add to your mains"}">${ICON.star}</button>`;
}
function card(c, fav){
  const sel = mode === "game" ? (game.foes.includes(c.id) || (game.team || []).includes(c.id)) : mode === "duo" ? duoId === c.id : mode === "champ" ? current === c.id : enemy === c.id;
  return `<div class="card${fav ? " fav" : ""}${fav && mainsView() ? " big" : ""}" data-r="${esc(c.r)}"><button class="card-btn" type="button" data-pick="${c.id}" aria-current="${sel}">${(() => { const pic = champPic(c, fav && mainsView() ? 92 : fav ? 72 : 60), b = fav ? chgBadge(c, "on-card") : ""; return b ? `<span class="picw">${pic}${b}</span>` : pic; })()}<span class="nm">${esc(c.n)}<span class="rl" data-r="${esc(c.r)}">${esc(roleTag(c))}${EASY.has(c.n) ? `<span class="ez" title="Easy to learn" aria-label="Easy to learn">${ICON.leaf}</span>` : ""}</span></span>${(sortWR || (fav && mainsView())) && mode === "champ" && c.wr ? `<span class="cwr ${wrCls(c.wr[0])}">${c.wr[0].toFixed(1)}%${fav && mainsView() ? ` · ${esc(c.wr[3])} tier` : ""}</span>` : ""}${fav && mainsView() && mode === "champ" ? (t => t ? `<span class="cst">You: ${t}</span>` : "")(statLine(c)) : ""}</button>${starBtn(c)}</div>`;
}

function renderRoles(){
  document.getElementById("roles").innerHTML = ROLES.map(r => `<button class="role-btn" type="button" data-role="${r}" aria-pressed="${r === curRole()}">${ROLE_SVG[r]}${r}</button>`).join("") ;
}
function renderFavs(){
  document.getElementById("welcome").hidden = !(welcomeOpen || (!store.get("rcs.welcomed", false) && mode === "champ"));
  document.getElementById("mcount").textContent = favs.size ? favs.size : "";
  document.getElementById("favsec").hidden = mainsView() || mode === "game";
  renderGameSetup(); renderAdvisor(); renderPicker(); renderBans();
  const pf0 = document.getElementById("profsec"); pf0.hidden = !mainsView() || !CHAMPS.length; pf0.innerHTML = pf0.hidden ? "" : profileHTML();
  const pc = mainsChangeHTML(), pf = document.getElementById("pchgF"), pm = document.getElementById("pchgM");
  pf.innerHTML = mainsView() ? "" : pc; pm.innerHTML = mainsView() ? pc : ""; pm.hidden = !mainsView() || !pc;
  const list = [...favs].map(id => byId[id]).filter(Boolean).sort(laneSort);
  document.getElementById("favsec").classList.toggle("none", !list.length); document.querySelector(".mainschip").classList.toggle("none", !list.length && !mainsView());
  document.getElementById("favs").innerHTML = list.length
    ? `<div class="fav-row">${list.map(c => card(c, true)).join("")}</div>`
    : `<div class="fav-empty">${ICON.star}<span>Tap the star on any champion to pin your mains here. They also jump to the top of the counter finder.</span></div>`;
}
/* Nicknames players actually type; anything else matches by part of the name */
const ALIAS = {mf:"Miss Fortune",tf:"Twisted Fate",j4:"Jarvan IV",asol:"Aurelion Sol",lb:"LeBlanc",ww:"Warwick",gp:"Gangplank",tk:"Tahm Kench",k6:"Kha'Zix",ks:"K'Sante",donger:"Heimerdinger",monkey:"Wukong",mundo:"Dr. Mundo",yi:"Master Yi",cait:"Caitlyn",ez:"Ezreal",naut:"Nautilus",morde:"Mordekaiser",kog:"Kog'Maw",fid:"Fiddlesticks",fiddle:"Fiddlesticks",sej:"Sejuani",voli:"Volibear",blitz:"Blitzcrank",ori:"Orianna",raka:"Soraka",trynd:"Tryndamere",heimer:"Heimerdinger",vlad:"Vladimir",lux:"Lux",sol:"Aurelion Sol",xin:"Xin Zhao",lee:"Lee Sin",kai:"Kai'Sa",rek:"Rek'Sai",cho:"Cho'Gath",bel:"Bel'Veth",vel:"Vel'Koz",renata:"Renata Glasc",nunu:"Nunu & Willump"};
const norm = t => String(t).toLowerCase().replace(/[^a-z0-9]/g, "");
function findChamp(t){
  const k = norm(t); if (!k) return null;
  if (ALIAS[k]) return byName[ALIAS[k]];
  return CHAMPS.find(c => norm(c.n) === k) || CHAMPS.find(c => norm(c.n).startsWith(k)) || CHAMPS.find(c => norm(c.n).includes(k)) || seek(t, false)[0] || null;
}
function filtered(anyRole = false){
  const q = query.trim(), hit = q ? new Map(seek(q).map((c, i) => [c.id, i])) : null;
  return CHAMPS.filter(c => (!(easyOnly && mode === "champ" && !mainsView()) || EASY.has(c.n) || q) && (!mainsView() || favs.has(c.id) || q) && (anyRole || curRole() === "All" || c.r === curRole() || (mode === "game" && q)) && (!q || hit.has(c.id)))
    .sort((a, b) => q ? hit.get(a.id) - hit.get(b.id) : sortWR && mode === "champ" ? wrAdj(b) - wrAdj(a) : mainsView() && !q ? laneSort(a, b) : 0);
}
/* With a role picked, everyone else is still listed underneath: Swiftplay and off-role picks put champions in any lane. */
function offRole(){
  if (curRole() === "All") return [];
  const inRole = new Set(filtered().map(c => c.id));
  return filtered(true).filter(c => !inRole.has(c.id));
}
const pickList = () => [...filtered(), ...offRole()];
/* With a role picked: champions whose main role it is come first, then the ones that are also played there */
function cardsHTML(l){
  const R = curRole(), cards = x => x.map(c => card(c, mainsView())).join("");
  const i = R === "All" || (sortWR && mode === "champ") ? -1 : l.findIndex(c => c.r !== R);
  return i <= 0 ? cards(l) : cards(l.slice(0, i)) + `<div class="grid-div" role="separator"><span>Also played ${esc(R)}</span><small>These are played ${esc(R)} too. Their sheet shows the build for their main role.</small></div>` + cards(l.slice(i));
}
function renderGrid(){
  /* named "tab", not "mode": the tab buttons use data-mode, and a click anywhere must not be mistaken for one */
  document.body.dataset.tab = mode; document.body.dataset.q = query.trim() ? "1" : "0";
  document.getElementById("q").placeholder = mode === "counter" ? "Search an enemy, item or word" : "Search champions, items, words";
  const list = filtered();
  document.getElementById("count").textContent = `${list.length} champion${list.length === 1 ? "" : "s"}${curRole() !== "All" ? " · " + curRole() : ""}${easyOnly && mode === "champ" && !mainsView() && !query.trim() ? " · easy to learn" : ""}`;
  const ez = document.getElementById("ezmode"); if (ez) { ez.hidden = mode !== "champ" || mainsView(); ez.setAttribute("aria-pressed", String(easyOnly)); }
  const ws = document.querySelector("[data-sortwr]"); if (ws) { ws.hidden = mode !== "champ"; ws.setAttribute("aria-pressed", String(sortWR)); ws.innerHTML = `<span>Sort:</span> ${sortWR ? "Win rate" : mainsView() ? "Lane" : "Name"}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" width="14" height="14"><path d="M8 9l4-4 4 4M8 15l4 4 4-4"/></svg>`; ws.title = sortWR ? "Sorted by win rate this patch. Click to sort by name" : "Sorted by name. Click to put the champions winning the most first"; }
  /* A filter that hides champions must say so: with "Easy to learn" on, most of each lane is missing */
  const eb = document.getElementById("easybar"), ezOn = easyOnly && mode === "champ" && !mainsView();
  eb.hidden = true;
  if (ezOn) { const all = CHAMPS.filter(c => curRole() === "All" || c.r === curRole()).length; eb.innerHTML = `<span>${ICON.leaf}<span><strong>Easy to learn is on.</strong> Showing ${list.length} of ${all} ${curRole() === "All" ? "" : esc(curRole()) + " "}champions.</span></span><button class="icon-btn" type="button" data-easy>Show all champions</button>`; }
  const noMains = mainsView() && !favs.size;
  const gridHTML = () => noMains
    ? `<div class="mains-empty" style="grid-column:1/-1">${ICON.star}<strong>No mains yet</strong><span>Mains are the champions you play most. Open one and tap ☆. They'll show here, sorted by lane.</span><button class="icon-btn" type="button" data-mainsview>Show all champions</button></div>`
    : (list.length || offRole().length) ? cardsHTML(list) + (() => {
        const rest = offRole(); if (!rest.length) return "";
        return (mainsView()
          ? `<div class="grid-div" role="separator"><span>Your other mains</span><small>Starred champions from other roles.</small></div>`
          : `<div class="grid-div" role="separator"><span>Other champions</span><small>Swiftplay or an off-role pick? Everyone else can still go ${esc(curRole())}.</small></div>`) + rest.map(c => card(c, mainsView())).join("");
      })()
    : `<p class="none">${mainsView() ? "None of your mains match this filter." : `Nothing matches “${esc(query)}”. Try the first few letters.`}</p>`;
  { const g = document.getElementById("grid"), k = [mode, view, curRole(), query, sortWR, easyOnly, [...favs].join(), !!A, !!CHG, CHAMPS.length].join("|");
    if (k !== renderGrid.k || !g.firstElementChild) { const html = gridHTML().replace(/ aria-current="true"/g, ' aria-current="false"'); renderGrid.k = k; if (html !== renderGrid.h) { renderGrid.h = html; g.innerHTML = html; } }
    const onNow = new Set(mode === "game" ? [...game.foes, ...(game.team || [])] : [mode === "duo" ? duoId : mode === "champ" ? current : enemy]);
    g.querySelectorAll('.card-btn[aria-current="true"]').forEach(b => { if (!onNow.has(b.dataset.pick)) b.setAttribute("aria-current", "false"); });
    onNow.forEach(id => { const b = id && g.querySelector(`.card-btn[data-pick="${id}"]`); if (b) b.setAttribute("aria-current", "true"); }); }
  /* first time the list appears, the cards deal in one after another */
  if (!booted && list.length && document.getElementById("intro")) booted = true; if (!booted && list.length) { booted = true; const g = document.getElementById("grid"); [...g.children].slice(0, 70).forEach((el, i) => el.style.setProperty("--i", i)); g.classList.add("boot"); setTimeout(() => g.classList.remove("boot"), 1400); }
  const nOff = noMains ? 0 : offRole().length;
  if (nOff && list.length) document.getElementById("count").textContent += ` · ${nOff} more below`;
  else if (nOff) document.getElementById("count").textContent = `No ${curRole()} champion matches · ${nOff} in other roles`;
  if (noMains) document.getElementById("count").textContent = "";
  document.getElementById("list-h").textContent = mode === "game" ? (activeSide === "me" ? "Pick your champion" : activeSide === "ally" ? `Pick your ${activeSlot || "teammates"}` : `Pick the enemy ${activeSlot || "team"}`) : mode === "duo" ? "Pick a champion to find its best partners" : mode === "counter" ? "Who are you up against?" : mainsView() ? "My mains" : "All champions";
  const hint = document.getElementById("hint"); hint.hidden = mode !== "counter" && mode !== "game" && mode !== "duo";
  hint.textContent = mode === "game" ? (activeSide === "me" ? "Tap the champion you're playing, or tap an empty square in Your team to move yourself to that lane." : "Tap a square in either team and the champions for that lane open right under it. Or type a whole enemy team in the search box below, like “zed, ahri, malph, jinx, thresh”, and press Enter.") : mode === "duo" ? "See who they win the most games with, lane by lane." : "Pick an enemy to see which champions beat them, your mains first.";
  document.getElementById("random").hidden = mode === "game";
}

/* Skill points by level, worked out from the max order and the game's own rules: one point in each ability first, the ultimate at 6, 11 and 16,
   and no ability above half your level, rounded up (so its 3rd point waits for level 5, the 4th for 7 and the 5th for 9) */
function levelPlan(c){
  const order = String(c.s || "").split(">").map(s => s.trim()[0]).filter(k => "QWER".includes(k)), rBasic = order.includes("R");
  if (order.length < 3) return { lv: [], rBasic }; /* Aphelios: his points go into stats */
  const x = SKILL_X[c.n] || {}, max = { Q: 5, W: 5, E: 5, R: 3, ...x.max }, pts = { Q: 0, W: 0, E: 0, R: 0, ...x.have }, lv = [];
  const pri = [...order, ...["Q", "W", "E", "R"].filter(k => !order.includes(k) && (k !== "R" || rBasic))], first = x.first ? [...x.first] : pri;
  for (let L = 1; L <= 18; L++) {
    const fits = k => pts[k] < max[k] && pts[k] < Math.ceil(L / 2);
    const k = !rBasic && max.R && [6, 11, 16].includes(L) ? "R" : first.find(k => !pts[k] && fits(k)) || pri.find(fits) || pri.find(k => pts[k] < max[k]);
    pts[k]++; lv.push(k);
  }
  return { lv, rBasic };
}

/* The combo as a row of keys. It reads the same steps as the animated replay (COMBO.steps in combo.js), so the two can't disagree.
   One .cstep per step: the replay lights them up by number. */
const FORM_SAY = { Human: "human form", Spider: "spider form", Ranged: "cannon form", Hammer: "hammer form", Mini: "small Gnar", Mega: "big Gnar", Attached: "riding an ally", Burrowed: "underground" };
function comboHTML(c, d = 40){ /* d: how big the pictures are */
  const ab = abilities(c), nth = ["", "1st", "2nd", "3rd"];
  const key = k => {
    if (k === "AA") return `<span class="keycap" title="Basic attack">AA</span>`;
    if (k === "Flash") return `<span class="cico" title="Flash">${sumIco("Flash", d)}</span>`;
    const K = k[0].toUpperCase(), st = abilIco(c, K, d), nm = ab ? ab.a["PQWER".indexOf(K)].n : "";
    return st ? `<span class="cico" title="${esc(nm)}"><span class="ico" style="${st}"></span><span class="kb${K === "R" ? " r" : ""}">${K}</span></span>` : `<span class="keycap">${K}</span>`;
  };
  return COMBO.steps(c).map(s => {
    const runs = []; for (const a of s.acts) { const l = runs[runs.length - 1]; if (l && l.k === a.k) l.n++; else runs.push({ k: a.k, n: 1 }); }
    const real = runs.filter(r => /^([QWERqwer]\d?|AA|Flash)$/.test(r.k)), word = s.main.replace(/\b(Human|Spider|Ranged|Hammer|Mini|Mega|Attached|Burrowed):?/g, (_, f) => FORM_SAY[f] + ",");
    if (!real.length || /barrel/i.test(s.main)) return `<span class="cstep"><span class="ctxt">${esc(s.main)}</span>${s.note ? `<span class="ct">${esc(s.note)}</span>` : ""}</span>`;
    /* what's left once the keys are drawn: "E (charm)" leaves charm, "AA x3 (stun)" leaves stun */
    const rest = word.replace(/\bAA spears x N\b/, "stack spears").replace(/\b(?:[QWER][1-3]?|AA|Flash)\b(?:\s*x\s?\d\b)?/g, " ").replace(/\(\s*\)/g, " ").replace(/\s+/g, " ").replace(/ ,/g, ",").replace(/^[\s,+]+|[\s,+]+$/g, "");
    const nums = [...new Set(real.map(r => +r.k[1] || 0).filter(Boolean))], note = /^[QWER](\s*x\s?\d)?$/.test(s.note) ? "" : s.note;
    const label = [rest, nums.length === 1 && !real.some(r => r.k === "AA") ? nth[nums[0]] : "", note].filter(Boolean).join(", ") || (real.every(r => r.k === "AA") ? "attack" : "");
    return `<span class="cstep"><span class="ckeys">${real.map(r => key(r.k) + (r.n > 1 ? `<span class="cx">×${r.n}</span>` : "")).join('<span class="cp">+</span>')}</span>${label ? `<span class="ct">${esc(label)}</span>` : ""}</span>`;
  }).join('<span class="carrow" aria-hidden="true">›</span>');
}
function itemChip(n, cls = ""){
  const g = gold(n);
  const cs = compsOf(n);
  return `<span class="item ${cls}" title="${esc(itemTip(n))}" data-gx="${esc(itemTip(n) + (cs.length ? ` · Built from ${cs.join(" + ")}` : ""))}">${itemIco(n)}<span class="in">${esc(n)}${g ? `<span class="ig">${g.toLocaleString()}g</span>` : ""}</span></span>`;
}
function muBtn(n){ const o = byName[n]; return o ? `<button type="button" data-open="${o.id}">${champPic(o, 30)}${esc(n)}</button>` : ""; }
const splashImg = id => A && A.splashSet.has(id) ? ((!OFF || OFF.files[`splash/${id}.webp`]) ? `<img src="${OFF ? OFF.files[`splash/${id}.webp`] : `assets/splash/${encodeURIComponent(id)}.webp`}"${!OFF && typeof HDSET !== "undefined" && HDSET.has(id) ? ` data-hd="assets/hd/${encodeURIComponent(id)}.webp"` : ""} alt="" decoding="async">` : "") : "";


/* Lane matchup data: each champion's most-played lane opponents with its win rate and games (lolalytics, Emerald+). */
const muRows = c => (c && c.m && c.m.r) || [];
function muWR(a, b){
  let r = muRows(a).find(x => x[0] === b.n); if (r) return { wr: r[1], g: r[2] };
  r = muRows(b).find(x => x[0] === a.n); if (r) return { wr: Math.round((100 - r[1]) * 10) / 10, g: r[2] };
  return null;
}
const sameLane = (a, b) => a.r === b.r || (["Bot","Support"].includes(a.r) && ["Bot","Support"].includes(b.r));
const fmtG = g => g >= 1000 ? (g / 1000).toFixed(g >= 10000 ? 0 : 1) + "k" : String(g);
function wrBar(wr){
  const d = Math.max(-1, Math.min(1, (wr - 50) / 8)), w = Math.abs(d) * 50;
  return `<span class="wrb" aria-hidden="true"><span class="${d >= 0 ? "up" : "dn"}" style="${d >= 0 ? `left:50%;width:${w}%` : `right:50%;width:${w}%`}"></span></span>`;
}
function muList(c, rows){
  return `<div class="mul">${rows.map(([n, wr, g]) => { const o = byName[n]; if (!o) return ""; return `<button type="button" class="mur" data-open="${o.id}" title="${esc(c.n)} wins ${wr}% of ${g.toLocaleString()} games vs ${esc(n)}">${champPic(o, 30)}<span class="mun">${esc(n)}</span>${wrBar(wr)}<span class="muv ${wr >= 50 ? "g" : "b"}">${wr.toFixed(1)}%</span></button>`; }).join("")}</div>`;
}
/* Ban suggestion: the lane this champion loses that it also meets the most */
function banPick(c){
  const bad = muRows(c).filter(r => r[1] < 49.5).sort((x, y) => (50 - y[1]) * Math.sqrt(y[2]) - (50 - x[1]) * Math.sqrt(x[2]))[0];
  return bad && byName[bad[0]] ? { o: byName[bad[0]], wr: bad[1], g: bad[2] } : null;
}
function matchupHTML(c){
  const rows = muRows(c);
  if (rows.length < 6) return `<div class="two">
      <div><div class="mu-h g">Strong against</div><div class="mu">${c.g.map(muBtn).join("")}</div></div>
      <div><div class="mu-h b">Struggles against</div><div class="mu">${c.w.map(muBtn).join("")}</div></div>
    </div><p class="note">Not enough ranked games on this patch yet for win rates; these are general picks.</p>`;
  const k = Math.min(5, Math.floor(rows.length / 2)), asc = [...rows].sort((a, b) => a[1] - b[1]);
  return `<div class="two">
      <div><div class="mu-h g">Easiest lanes</div>${muList(c, asc.slice(-k).reverse())}</div>
      <div><div class="mu-h b">Hardest lanes</div>${muList(c, asc.slice(0, k))}</div>
    </div><p class="note">Win rate vs its ${rows.length} most common lane opponents. Emerald+, patch ${esc(String(c.m.p || META.patch).replace(/^16\./, "26."))}, lolalytics.</p>`;
}

/* Power curve: how strong a champion is early, mid and late, and the levels where it spikes (guide knowledge, not stats) */
const PH = ["Early","Mid","Late"];
const pips = v => `<span class="pips" aria-label="${["weak","average","strong"][v - 1] || "unknown"}">${[1,2,3].map(i => `<i class="${i <= v ? "on s" + v : ""}"></i>`).join("")}</span>`;
/* ===== Power spike timeline =====
   A 0–35 minute bar per champion. Strength comes from its early/mid/late rating (pw.c) plus short boosts at its spike levels (pw.lv)
   and its first item. Level and item times are typical for the role: item times come from this patch's item costs and a usual gold income. */
/* Ranked (and normal draft) vs Swiftplay. Swiftplay (Riot's /dev "A Swifter Swiftplay"): start at level 3 with 1,400 gold, Guardian starters
   instead of Doran's, a cannon minion every wave after the third, no Grubs or Herald, at most two dragons, Baron at 12:00, Elder at 15:00
   then every 6 minutes, Sudden Death at 25:00. Riot gives no income or XP rates, so the Swiftplay level and item times are estimates. */
let queue = store.get("rcs.queue", "ranked") === "swift" ? "swift" : "ranked";
const swift = () => queue === "swift";
const QM = () => swift()
  ? { max: 25, ph: [8, 15], start: 900, lv: { Top:[0,0,4,10,16], Mid:[0,0,4,10,16], Jungle:[0,0,4.5,11,17], Bot:[0,0,5,11.5,17.5], Support:[0,0,5.5,12.5,19] }, inc: { Top:[300,18], Mid:[300,18], Jungle:[285,17], Bot:[295,18], Support:[185,9] } }
  : { max: 35, ph: [14, 25], start: 0, lv: { Top:[1.8,2.9,6.5,15,25], Mid:[1.8,2.9,6.5,15,25], Jungle:[2.1,3.1,7,16,27], Bot:[2,3.3,8,17,28], Support:[2.1,3.5,8.5,18,30] }, inc: { Top:[250,12], Mid:[250,12], Jungle:[235,11], Bot:[245,12], Support:[150,6] } };
const QNAME = () => swift() ? "Swiftplay" : "Ranked";
function queueSwitch(){
  if (typeof liveR === "function" && liveR() && liveR().state === "game") return ""; /* in a match the desktop app knows the mode */
  return `<div class="qsw" role="group" aria-label="Game mode for gold and timings">${[["ranked", "Ranked"], ["swift", "Swiftplay"]].map(([k, l]) => `<button type="button" data-queue="${k}" aria-pressed="${queue === k}">${l}</button>`).join("")}</div>${q("queue")}`;
}
let TL_MAX = 35;
const tForGold = (r, g) => { const Q = QM(), [a, b] = Q.inc[r] || Q.inc.Mid, need = Math.max(0, g - Q.start); return 1 + (-a + Math.sqrt(a * a + 2 * b * need)) / b; };
const mmss = m => fmt(Math.round(m * 60));
function spikeModel(c, role){
  const Q = QM(); TL_MAX = Q.max;
  const r = Q.inc[role] ? role : c.r, lvT = Q.lv[r] || Q.lv.Mid, pw = c.pw || { c: [2, 2, 2], lv: [] }, [p1, p2] = Q.ph;
  let cum = 0; const items = [];
  [c.core[0], c.b, c.core[1], c.core[2]].filter(Boolean).forEach(n => { cum += gold(n) || 0; if (c.core.includes(n)) items.push({ n, t: tForGold(r, cum), k: items.length + 1 }); });
  const lv = [[2, lvT[0]], [3, lvT[1]], [6, lvT[2]], [11, lvT[3]], [16, lvT[4]]];
  const spikeLv = new Set(pw.lv || []);
  const boosts = [...lv.filter(([L]) => spikeLv.has(L)).map(([, t]) => t), ...(items[0] ? [items[0].t] : [])];
  const base = t => { const [e, m, l] = pw.c; return t < p1 - 1.5 ? e : t < p1 + 1.5 ? e + (m - e) * (t - p1 + 1.5) / 3 : t < p2 - 1.5 ? m : t < p2 + 1.5 ? m + (l - m) * (t - p2 + 1.5) / 3 : l; };
  const val = t => boosts.reduce((v, b) => v + (t >= b && t < b + 4 ? .6 * (1 - (t - b) / 4) : 0), base(t));
  const lvAt = t => { const pts = [[0, swift() ? 3 : 1], ...lv.filter(([, x]) => x > 0).map(([L, x]) => [x, L]), [lvT[4] + 6, 18]]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) return Math.floor(pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * (t - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])); return 18; };
  return { c, r, lv, items, val, lvAt, spikeLv };
}
const tlCls = v => v >= 2.45 ? "s" : v <= 1.55 ? "w" : "e";
function tlBar(M){
  const segs = []; for (let t = 0; t < TL_MAX; t += .5) { const k = tlCls(M.val(t + .25)); if (segs.length && segs[segs.length - 1][0] === k) segs[segs.length - 1][1] += .5; else segs.push([k, .5]); }
  return `<div class="tl-bar">${segs.map(([k, w]) => `<i class="${k}" style="width:${(w / TL_MAX * 100).toFixed(3)}%"></i>`).join("")}</div>`;
}
function lvWhy(M, L){
  const c = M.c, ab = abilities(c), R = ab ? ab.a[4].n : "Your ultimate", spike = M.spikeLv.has(L) || (L === 2 && M.spikeLv.has(3)) || (L === 3 && M.spikeLv.has(2));
  const big = spike ? ` One of ${c.n}'s spikes: look for a fight here.` : "";
  if (L === 2 && swift()) return `Swiftplay starts you at level 3 with all three basic abilities, so the first fight can happen right away.${big}`;
  if (L === 2) return `Levels 2–3, about ${mmss(M.lv[0][1])}–${mmss(M.lv[1][1])}: your second and third abilities. ${M.r === "Jungle" ? "Enough for a first skirmish or invade." : "Reaching level 2 first wins early trades, so push the first wave and a half."}${big}`;
  if (L === 6) return `Level 6, about ${mmss(M.lv[2][1])}: ${R} unlocks.${spike ? ` One of ${c.n}'s biggest spikes: look for all-ins and ganks, especially when their Flash is down.` : " A step up, but your bigger spike comes later."}`;
  return `Level ${L}, about ${mmss(M.lv[L === 11 ? 3 : 4][1])}: ${R} goes up a rank, stronger and back sooner.${big}`;
}
function itemWhy(M, x){
  const n = ["First item", "Two items", "Three items"][x.k - 1];
  const tail = x.k === 1 ? " Your first item is your first big jump in power. Fight more once it's done." : x.k === 2 ? (M.c.pw && M.c.pw.c[2] >= 3 ? " This is where you start to take over." : " Most of your damage is online now.") : " You're close to full power.";
  return `${n} (${x.n}), about ${mmss(x.t)} in a typical ${QNAME()} game${swift() ? " (an estimate: Riot doesn't publish Swiftplay gold rates)" : ""}.${tail}`;
}
/* one timeline; `dual` draws a second champion's bar underneath with your windows highlighted */
function timelineHTML(M, O){
  const pos = t => `${Math.min(97, t / TL_MAX * 100).toFixed(2)}%`;
  const marks = [[2, M.lv[0][1]], [6, M.lv[2][1]], [11, M.lv[3][1]], [16, M.lv[4][1]]];
  const lvRow = X => `<div class="tl-lv">${marks.map(([L]) => { const t = X.lv.find(x => x[0] === L)[1], sp = X.spikeLv.has(L) || (L === 2 && (X.spikeLv.has(2) || X.spikeLv.has(3))); return `<span class="tl-m${sp ? " sp" : ""}" style="left:${pos(t)}" data-gx="${esc(lvWhy(X, L))}">${L === 2 ? (swift() ? "3" : "2–3") : L}</span>`; }).join("")}</div>`;
  const itRow = X => `<div class="tl-it">${X.items.map(x => `<span class="tl-i" style="left:${pos(x.t)}" data-gx="${esc(itemWhy(X, x))}">${itemIco(x.n, 22)}<b>${x.k}</b></span>`).join("")}</div>`;
  let win = "", winTxt = "";
  if (O) {
    const ranges = []; let cur = null;
    for (let t = 0; t < TL_MAX; t += .5) { const d = M.val(t + .25) - O.val(t + .25), k = d >= .5 ? "g" : d <= -.5 ? "b" : null;
      if (cur && cur.k === k) cur.to = t + .5; else { if (cur && cur.k) ranges.push(cur); cur = { k, from: t, to: t + .5 }; } }
    if (cur && cur.k) ranges.push(cur);
    /* ignore blips under 1.5 minutes: they come from small differences in item timing, not real windows */
    for (let i = ranges.length - 1; i >= 0; i--) if (ranges[i].to - ranges[i].from < 1.5 && ranges[i].to < TL_MAX) ranges.splice(i, 1);
    win = ranges.map(x => `<i class="tl-w ${x.k}" style="left:${pos(x.from)};width:${((x.to - x.from) / TL_MAX * 100).toFixed(3)}%"></i>`).join("");
    const say = k => ranges.filter(x => x.k === k).map(x => x.to >= TL_MAX ? `${mmss(x.from)}+` : `${mmss(x.from)}–${mmss(x.to)}`);
    const g = say("g"), b = say("b");
    winTxt = `<p class="tl-sum">${g.length ? `<span class="g">Your window: ${g.join(", ")}</span>` : b.length ? `<span>No clear window for you. Farm safely and fight with your jungler's help.</span>` : `<span>You're about even all game. Trade when their key cooldown is down.</span>`}${b.length ? `<span class="b">${esc(O.c.n)}'s window: ${b.join(", ")}</span>` : ""}</p>`;
  }
  const row = (X, who) => `<div class="tl-row">${who ? `<span class="tl-who">${champPic(X.c, 22)}${esc(who)}</span>` : ""}${tlBar(X)}</div>`;
  return `<div class="tl${O ? " dual" : ""}">
    ${itRow(M)}
    <div class="tl-bars">${win}${row(M, O ? "You" : "")}${O ? row(O, O.c.n) : ""}<i class="tl-now" data-tlnow hidden></i></div>
    ${lvRow(M)}
    <div class="tl-ax"><span style="left:0">0:00</span>${QM().ph.map(m => `<span style="left:${pos(m)}">${m}:00</span>`).join("")}<span class="r">${swift() ? "25:00" : "35:00+"}</span></div>
    ${O ? `<div class="tl-it under">${itRow(O).replace('<div class="tl-it">', "").replace(/<\/div>$/, "")}</div>` : ""}
  </div>${winTxt}`;
}
const scaleTag = c => { const [e, m, l] = (c.pw || {}).c || [2, 2, 2]; return l > e && l >= m ? "Late" : e > l && e >= m ? "Early" : "Mid"; };
function powerHTML(c){
  const p = c.pw; if (!p) return "";
  const M = spikeModel(c), tag = scaleTag(c);
  return `<section class="sec"><h3><span class="h3t">Power spikes${q("power")}</span><span class="aside">${tag} game champion</span></h3>
    ${queueSwitch()}${timelineHTML(M)}
    <div class="tl-key"><span><i class="s"></i>Strong</span><span><i class="e"></i>Even</span><span><i class="w"></i>Weak</span>${swift() ? `<span>Sudden Death at 25:00</span>` : ""}<span class="tl-tap">Tap a marker for why it matters</span></div>
    <p class="note" style="margin-top:8px">${esc(p.s)}</p></section>`;
}
function laneCurveHTML(me, o){
  if (!me.pw || !o.pw) return "";
  const M = spikeModel(me, myPos(me)), O = spikeModel(o, game.pos[o.id] || o.r);
  const lv = (o.pw.lv || []).length ? `${esc(o.n)} spikes at level${o.pw.lv.length > 1 ? "s" : ""} ${nameList(o.pw.lv.map(String))}. Respect those moments.` : "";
  return `<section class="sec"><h3><span class="h3t">Who's stronger when${q("power")}</span><span class="aside">you · them</span></h3>${queueSwitch()}${timelineHTML(M, O)}<p class="note" data-tlnowtxt hidden></p>${lv ? `<p class="note">${lv}</p>` : ""}</section>`;
}
/* the live "you're probably here" line, moved by the game clock */
function tlNowUpdate(){
  const t = gameSecs(), els = document.querySelectorAll("[data-tlnow]");
  els.forEach(el => { el.hidden = t == null; if (t != null) el.style.left = `${Math.min(100, t / 60 / QM().max * 100).toFixed(2)}%`; });
  const txt = document.querySelectorAll("[data-tlnowtxt]");
  if (!txt.length) return;
  const me = gameView();
  if (t == null || !me || mode !== "game") { txt.forEach(el => el.hidden = true); return; }
  const M = spikeModel(me, myPos(me)), m = t / 60, next = M.items.find(x => x.t > m);
  const s = `Right now (${fmt(t)}) you're probably about level ${M.lvAt(m)}${next ? `, working toward ${next.n}` : ", with three items or more"}. The white line marks it; a typical game, not your actual stats.`;
  txt.forEach(el => { el.hidden = false; el.textContent = s; });
}
/* the sites count patches their own way (16.23); Rift shows the official number (26.23) everywhere */
const pfix = p => String(p == null ? "" : p).replace(/^16\./, "26.");
/* ===== Build library (builds.json) and ranked numbers (stats.json) =====
   builds.json: ranked builds first (b[0] is the default), then Rift's own paths (own:1), designed from the champion's kit and never given a number. stats.json: only numbers read from ranked data.
   Both load on their own, so either can be updated without touching this page. rcs.bpin keeps the build you saved as yours, per champion. */
let BLD = null, STAT = null;
let pinned = store.get("rcs.bpin", {}); if (!pinned || typeof pinned !== "object" || Array.isArray(pinned)) pinned = {};
const selB = {}, VIEWS = new Map();
const PERK_ROWS = [["Adaptive Force","Attack Speed","Ability Haste"],["Adaptive Force","Move Speed","Health Scaling"],["Health","Tenacity and Slow Resist","Health Scaling"]];
const PERK_SHORT = { "Tenacity and Slow Resist": "Tenacity", "Health Scaling": "Scaling health", "Health": "Flat health" };
const perkName = n => PERK_SHORT[n] || n;
const legacyB = c => ({ id: "std", label: "Standard", type: "std", core: c.core, lt: c.lt, k: c.k, p: c.p, t: c.t, sp: c.sp, sh: null, s: c.s, ss: c.ss, st: c.st, b: c.b, q: c.q });
/* ----- the six item slots, and what each lane's quest does to them -----
   Support: the support item keeps one slot for good, so boots and four items are left. Control Wards have a slot of their own.
   Everyone else: boots and five items, six in all. Rift never plans more than the slots you have.
   Every list in Rift is cut to this. Items that no longer fit stay on the build as b.or, shown as "Also good". */
const itemRoom = (r, boots) => r === "Support" ? (boots ? 4 : 5) : boots ? 5 : 6; /* six slots, five for a support (the support item keeps one) */
function fitB(b, r){
  if (b.room === r) return b; const n = itemRoom(r, b.b) - b.core.length, all = [...(b.lt || []), ...(b.or || [])];
  b.lt = all.slice(0, n); b.or = all.slice(n); b.room = r; return b;
}
const SLOT_NOTE = { Support: "Your support item keeps one of your six slots, so this is five. Control Wards have their own.", Mid: "Finish your lane quest and your boots upgrade for free." };
const buildsOf = c => { const l = (BLD && BLD.c && BLD.c[c.n] && BLD.c[c.n].b) || [c.leg || (c.leg = legacyB(c))]; for (const b of l) fitB(b, c.home || c.r); return l; };
const defB = c => { const l = buildsOf(c); return l.find(b => b.id === pinned[c.id]) || l[0]; };
const shownB = c => buildsOf(c).find(b => b.id === selB[c.id]) || defB(c);
/* a champion with one build's items, runes and skills laid over it; everything that plans a game reads this */
/* your saved build: if this patch changed one of its items, say what changed and what it means. It never calls the build outdated; you decide */
function savedNews(v){
  const p = CHG && Array.isArray(CHG.patches) && CHG.patches.find(x => pnum(x.p) === curP()); if (!p || !p.items) return "";
  const its = new Set([...(v.st || []), v.b, ...(v.core || []), ...(v.lt || [])].filter(Boolean)), hit = Object.entries(p.items).filter(([n]) => its.has(n)); if (!hit.length) return "";
  const word = t => ({ buff: "buffed", nerf: "nerfed", adjust: "changed", fix: "fixed" })[t] || "changed";
  return `<div class="bnews" role="note"><strong>Patch ${esc(p.p)} changed ${hit.length === 1 ? "an item" : `${hit.length} items`} in your build</strong>${hit.map(([n, x]) => `<p><b>${esc(n)}</b> was ${word(x.t)}: ${esc(x.what || "")} ${esc(x.means || "")}</p>`).join("")}</div>`;
}
function viewOf(c, b){
  if (b.view) return b.view;
  const k = c.id + ":" + b.id; let v = VIEWS.get(k);
  if (!v) { v = { ...c, pure: b.pure, core: b.core, lt: b.lt, or: b.or, k: b.k, p: b.p, t: b.t, sp: b.sp, sh: b.sh, s: b.s, ss: b.ss, st: b.st, b: b.b, q: b.q || c.q, bid: b.id, blabel: b.label, btype: b.type, bown: !!b.own }; if (A) { gateView(c, v); v.sit = sitFor(c, v); VIEWS.set(k, v); } }
  return v;
}
/* the item gate on a ready-made path: an item that fails (not in this patch, can't be owned with another, doesn't fit the champion)
   is taken out and the next "also good" item that passes takes its place, so the path keeps its slots */
function gateView(c, v){
  const n = v.core.length + v.lt.length, g = GATE.check(c, [...v.core, ...v.lt], { have: v.b ? [v.b] : [], anchor: v.core, pure: !!v.pure }); if (!g.dropped.length) return v;
  const l = g.list; for (const x of [...(v.or || []), ...((FILL || {})[kindOf(c)] || [])]) { if (l.length >= n) break; if (GATE.ok(c, [...l, v.b].filter(Boolean), x, { pure: !!v.pure })) l.push(x); }
  const k = Math.min(3, l.length); v.core = l.slice(0, k); v.lt = l.slice(k); v.or = (v.or || []).filter(x => !l.includes(x)); v.gated = g.dropped; return v;
}
const SIT_LABEL = { AP: "heavy magic damage", AD: "heavy physical damage", HEAL: "lots of healing", TANK: "tanks", BURST: "burst damage", CC: "lots of crowd control", DIVE: "divers", CRIT: "crit carries", AA: "auto-attackers" };
/* situational swaps: the champion's own list, or, for a build of a different kind, the swaps that kind of build uses */
function sitFor(c, v){
  if (v.pure) return [];
  const base = buildsOf(c)[0], kd = kindOf(v);
  const own = v.bid === base.id || kindOf({ ...c, core: base.core }) === kd ? c.sit.filter(([, n]) => !v.core.includes(n)) : [];
  const seen = new Set(own.map(x => x[1])), ts = new Set(own.map(([w]) => SIT_T[w.toLowerCase()]));
  for (const t of ["TANK", "HEAL", "AP", "BURST", "AD", "CC"]) { if (own.length >= 4) break; const n = (GEN[kd] || {})[t];
    if (!n || ts.has(t) || seen.has(n) || v.core.includes(n)) continue; own.push([SIT_LABEL[t], n]); seen.add(n); ts.add(t); }
  return own.filter(([, n]) => GATE.ok(v, [], n)).slice(0, 4); /* a swap replaces an item, so only its own checks apply */
}
const TYPE_ICO = { crit: "Infinity Edge", lethality: "Youmuu's Ghostblade", onhit: "Guinsoo's Rageblade", bruiser: "Black Cleaver", ap: "Rabadon's Deathcap", tank: "Sunfire Aegis", enchanter: "Moonstone Renewer" };
const bStat = b => b.n ? `<b class="${b.n[1] < 300 ? "few" : ""}">${b.n[0].toFixed(1)}%</b> wins` : b.fun ? "For fun" : b.pure ? "Damage only" : b.own ? (b.off ? "Experimental" : "Rift's own") : "Estimate";
/* the item that tells a path apart: the first one the other paths don't share */
const pathIco = (l, b) => { const o = new Set(l.filter(x => x !== b).flatMap(x => x.core)); return b.core.find(n => !o.has(n)) || TYPE_ICO[b.type] || b.core[0]; };
/* where a build's number comes from, in one honest line */
function bSource(b){
  if (b.pure) return `<span class="est">Damage only</span> ${b.pure === "burst" ? "Ability power and magic pen. A few of these items bring mana or haste along, because only three have neither." : "Attack speed and damage, with no health, armor, healing or haste" + (b.pure === "apspeed" ? " beyond the little that Nashor's Tooth brings" : "") + "."} Worked out by Rift, so there's no win rate.`;
  if (b.own) return `<span class="est">${b.off ? "Experimental" : "Rift's own path"}</span> Built from how the abilities and items work together, not from what's popular, so there's no win rate${b.off ? ". It changes what this champion does, so try it in a normal game first" : ""}.`;
  if (!b.n) return `<span class="est">Estimate</span> There aren't enough ranked games to give this build a win rate, so it's Rift's own suggestion.`;
  const [w, g, pk, p, src] = b.n;
  return `<span class="real">Ranked data</span> ${w.toFixed(1)}% of ${g.toLocaleString()} games won ${src === "Mobalytics" ? "with this build" : "by players who finished these three items"}${pk ? `, the choice in ${pk.toFixed(pk < 10 ? 1 : 0)}% of games` : ""}. ${esc(src)}, patch ${esc(p)}${p !== META.patch ? " (older patch)" : ""}.${g < 300 ? " Very few games, so treat it as a hint." : ""}`;
}
function buildTabs(c, b, attr = "data-bt", note){
  const l = buildsOf(c); if (l.length < 2) return "";
  return `<div class="btabs n${l.length}" role="group" aria-label="Choose a build path">${l.map(x => { const [t, k] = note ? note(x) : [pinned[c.id] === x.id ? "Your build" : bStat(x), ""]; return `<button type="button" ${attr}="${attr === "data-bt" ? c.id + ":" : ""}${x.id}" aria-pressed="${x === b}" data-ty="${x.type}">${itemIco(pathIco(l, x), 34)}<span><strong>${esc(x.label)}</strong><small class="${k}">${t}</small></span></button>`; }).join("")}</div>`;
}
/* ----- a section that stays shut until you want it. What you open stays open (rcs.folds) ----- */
let folds = store.get("rcs.folds", {}); if (!folds || typeof folds !== "object" || Array.isArray(folds)) folds = {};
const fold = (id, title, sum, body, open = false) => body ? `<details class="fold" data-fold="${id}"${(id in folds ? folds[id] : open) ? " open" : ""}><summary><span>${esc(title)}</span><small>${sum ? esc(sum) : ""}</small></summary><div class="fold-b">${body}</div></details>` : "";
document.addEventListener("toggle", e => { const d = e.target; if (!d.dataset || !d.dataset.fold || !d.isConnected || folds[d.dataset.fold] === d.open) return; folds[d.dataset.fold] = d.open; store.set("rcs.folds", folds); const z = d.open && d.querySelector("[data-lazy]"); if (z && byId[current]) z.outerHTML = pathsHTML(byId[current]); }, true);
/* what six items add up to, read straight from the item data */
const STATS = [["Attack Damage", "attack damage"], ["Ability Power", "ability power"], ["Critical Strike Chance", "crit", "%"], ["Lethality", "lethality"], ["Armor Penetration", "armor pen", "%"], ["Magic Penetration", "magic pen", "*"], ["Attack Speed", "attack speed", "%"], ["Health", "health"], ["Armor", "armor"], ["Magic Resist", "magic resist"], ["Ability Haste", "ability haste"], ["Heal and Shield Power", "heal and shield power", "%"]];
const STAT_BY = { crit: ["Attack Damage", "Critical Strike Chance", "Armor Penetration", "Attack Speed", "Lethality"], lethality: ["Attack Damage", "Lethality", "Armor Penetration", "Critical Strike Chance", "Ability Haste"], onhit: ["Attack Damage", "Attack Speed", "Magic Resist", "Health", "Ability Power"], bruiser: ["Attack Damage", "Health", "Ability Haste", "Armor"], ap: ["Ability Power", "Magic Penetration", "Ability Haste", "Health"], tank: ["Health", "Armor", "Magic Resist", "Ability Haste"], enchanter: ["Heal and Shield Power", "Ability Power", "Ability Haste", "Health"] };
function pathStats(names, type){
  const T = {}, pen = {};
  for (const n of names) { const s = (A && A.itemMeta[n] && A.itemMeta[n].s) || ""; for (const m of s.matchAll(/(\d+)(%?) ((?:[A-Z][a-z]+)(?: (?:and )?[A-Z][a-z]+)*)/g)) { const k = m[3].trim(); if (k === "Magic Penetration") (pen[m[2] ? "pct" : "flat"] = (pen[m[2] ? "pct" : "flat"] || 0) + +m[1]); else if (!/^Base /.test(k)) T[k] = (T[k] || 0) + +m[1]; } if (n === "Yun Tal Wildarrows") T["Critical Strike Chance"] = (T["Critical Strike Chance"] || 0) + 25; }
  if (T["Critical Strike Chance"] > 100) T["Critical Strike Chance"] = 100;
  const out = (STAT_BY[type] || STAT_BY.bruiser).map(k => { const d = STATS.find(x => x[0] === k); if (k === "Magic Penetration") { const v = [pen.pct ? pen.pct + "%" : "", pen.flat || ""].filter(Boolean).join(" + "); return v && [v, d[1]]; } return T[k] ? [T[k] + (d[2] || ""), d[1]] : null; }).filter(Boolean).slice(0, 4);
  return out.length ? `<p class="pst">${out.map(([v, l]) => `<span><b>${v}</b> ${l}</span>`).join("")}</p>` : "";
}
/* ----- the full rune page, laid out like the client: every option is there, yours are lit ----- */
function runeRow(opts, on, kind = ""){
  return `<div class="rp-r ${kind}"><span class="rp-o">${opts.map(r => `<span class="rp-i${r === on ? " on" : ""}" data-gx="${esc(r + ": " + runeTip(r))}">${runeIco(r, kind === "ks" ? 38 : 30)}</span>`).join("")}</span><span class="rp-n">${esc(on || "")}</span></div>`;
}
function perkRows(v){
  if (!v.sh) return "";
  const st = STAT && STAT.c && STAT.c[v.n], src = st && st.sh;
  return `<div class="rp-t perks" style="--tc:var(--gold)"><div class="rp-h">Small perks${q("perks")}</div>
    ${PERK_ROWS.map((row, i) => `<div class="rp-r pk"><span class="rp-o">${row.map(n => { const pc = src && src[i] && (src[i].find(x => x[0] === n) || [])[1];
      return `<span class="rp-i${n === v.sh[i] ? " on" : ""}" data-gx="${esc(n + ": " + runeTip("perk:" + n) + (pc ? ` ${pc.toFixed(1)}% of players on this champion take it.` : ""))}">${runeIco("perk:" + n, 28)}</span>`; }).join("")}</span><span class="rp-n">${esc(perkName(v.sh[i]))}${(() => { const pc = src && src[i] && (src[i].find(x => x[0] === v.sh[i]) || [])[1]; return pc ? `<small>${pc >= 1 ? Math.round(pc) : "<1"}% take it</small>` : ""; })()}</span></div>`).join("")}
    <p class="rp-src">${st && st.shp ? `Perk pick rates: op.gg, patch ${esc(st.shp)}${st.shp !== META.patch ? ". The perk choices themselves haven't changed since" : ""}.` : ""}</p></div>`;
}
function runePage(v){
  const T = (A && A.trees) || null, tree = TREE_OF[v.k];
  if (!T) return `<p class="note">${esc(v.k)}, ${v.p.map(esc).join(", ")} + ${esc(v.t)}: ${v.sp.map(esc).join(", ")}${v.sh ? ` + ${v.sh.map(esc).join(", ")}` : ""}</p>`;
  const st = STAT && STAT.c && STAT.c[v.n], kr = st && (st.keys || []).find(k => k[0] === v.k && k[1] === v.t);
  return `<div class="rp">
    <div class="rp-t" style="--tc:var(${TREE_VAR[tree]})"><div class="rp-h">${runeIco(tree, 20)}${esc(tree)}</div>${runeRow(T[tree][0], v.k, "ks")}${[1, 2, 3].map(i => runeRow(T[tree][i], v.p[i - 1])).join("")}</div>
    <div class="rp-c"><div class="rp-t" style="--tc:var(${TREE_VAR[v.t]})"><div class="rp-h">${runeIco(v.t, 20)}${esc(v.t)}</div>${[1, 2, 3].map(i => { const on = v.sp.find(r => T[v.t][i].includes(r)); return on ? runeRow(T[v.t][i], on) : ""; }).join("")}</div>
    ${perkRows(v)}</div></div>
    <p class="note">${kr ? `${esc(v.k)} with ${esc(v.t)} is taken in ${Math.round(kr[2])}% of games and wins ${kr[4].toFixed(1)}% of ${kr[3].toLocaleString()} (op.gg, patch ${esc(st.kp || META.patch)}).` : "Ranked sites don't split runes by build, so this page is matched to the build by Rift."}</p>`;
}
const runesText = v => `${v.n} runes (${v.blabel})\n${TREE_OF[v.k]}: ${v.k}, ${v.p.join(", ")}\n${v.t}: ${v.sp.join(", ")}${v.sh ? `\nPerks: ${v.sh.join(", ")}` : ""}`;
const itemsText = v => `${v.n} items (${v.blabel}, patch ${META.patch})\nStart: ${openingBuy(v).items.join(", ")}${v.q ? `\nSupport item: ${v.q} (free)` : ""}\nBuild: ${[v.core[0], v.b, ...v.core.slice(1)].filter(Boolean).join(" > ")}\nThen: ${v.lt.join(", ")}\nSituational: ${v.sit.map(([w, i]) => `${w} → ${i}`).join("; ")}`;
function buildText(v){
  return [`${v.n} ${v.r} · ${v.blabel} · patch ${META.patch}`, itemsText(v).split("\n").slice(1).join("\n"), runesText(v).split("\n").slice(1).join("\n"), `Spells: ${v.ss.join(" + ")}`, `Skills: ${/>/.test(v.s) ? `max ${v.s}` : v.s}`, `Combo: ${COMBO.text(v)}`].join("\n");
}
/* an item set the League client can import: Collection > Items > Import item sets */
function itemSet(v, extra, back){
  const id = n => A && A.itemMeta[n] && A.itemMeta[n].id, blk = (type, l) => ({ hideIfSummonerSpell: "", showIfSummonerSpell: "", type, items: l.filter(id).map(n => ({ id: String(id(n)), count: 1 })) });
  return JSON.stringify({ title: `Rift: ${v.n} ${v.blabel}${extra ? " (this game)" : ""}`, type: "custom", map: "any", mode: "any", sortrank: 0, startedFrom: "blank", preferredItemSlots: [], associatedChampions: A && A.key ? [A.key[v.id]] : [], associatedMaps: [11],
    blocks: [blk(swift() ? `Start: ${openingBuy(v).first}, then` : "Start", openingBuy(v).items), blk("First back", back || firstBack(v).items), blk("Build in this order", extra || [v.core[0], v.b, ...v.core.slice(1)].filter(Boolean)), blk("Then finish with", extra ? [] : v.lt), blk("Situational", [...new Set([...v.sit.map(x => x[1]), ...(v.or || [])])])].filter(b => b.items.length) });
}
const copyRow = (v, g) => `<div class="copyrow"><span>Copy</span><button type="button" data-cp="items" data-cg="${g || ""}" data-cid="${v.id}:${v.bid}">Items</button><button type="button" data-cp="runes" data-cg="${g || ""}" data-cid="${v.id}:${v.bid}">Runes</button><button type="button" data-cp="all" data-cg="${g || ""}" data-cid="${v.id}:${v.bid}">Everything</button><button type="button" data-cp="set" data-cg="${g || ""}" data-cid="${v.id}:${v.bid}">Item set for League</button>${q("itemset")}</div>`;
function doCopy(kind, cid, g){
  const [c0, b0] = cid.split(":"), c = byId[c0]; if (!c) return; const v = g && gameView() || viewOf(c, b0 === "odd" && oddOf(c) || buildsOf(c).find(b => b.id === b0) || defB(c));
  let extra = null, back = null; /* in a match: the same first trip back as the card */
  if (g) { const foes = foesNow(); if (foes.length) { const st = upgradePath(v, foes, analyze(v, foes)), f = st.find(x => x.stage === "First back"); back = f && f.items.map(x => x.n); extra = st.filter(x => x.stage.startsWith("Item") || x.stage === "Boots").map(x => x.items[0].n); } }
  if (kind === "runes") copyText(runesText(v), "Runes copied, perks included");
  else if (kind === "items") copyText(extra ? pathText(v, foesNow(), upgradePath(v, foesNow(), analyze(v, foesNow()))) : itemsText(v), "Items copied");
  else if (kind === "set") copyText(itemSet(v, extra, back), "Item set copied. In League: Collection, Items, Import item sets.");
  else copyText(buildText(v), "Build copied");
}
/* items as one clear strip: first item, boots, the rest of the core, then the finishers */
function itemStrip(v){
  const line = [v.core[0], ...(v.b ? [v.b] : []), ...v.core.slice(1)], or = (v.or || []).filter(n => !v.sit.some(x => x[1] === n)), tile = n => `<span class="mi" data-gx="${esc(itemTip(n))}">${A && A.itemMeta[n] ? itemIco(n, 20) : ""}${esc(n)}</span>`, g = line.reduce((t, n) => t + gold(n), 0);
  return `<ol class="lineup up">${line.map((n, i) => `<li class="${v.core.includes(n) ? "corei" : ""}" data-gx="${esc(itemTip(n))}"><span class="ln">${i + 1}</span>${itemIco(n, 48)}<span class="lnm">${esc(n)}</span></li>`).join("")}</ol>
    <div class="upl">Then finish with</div><ol class="lineup up fin">${v.lt.map(n => `<li data-gx="${esc(itemTip(n))}">${itemIco(n, 40)}<span class="lnm">${esc(n)}</span></li>`).join("")}</ol>
    ${v.q ? `<p class="strip-n slotn sqst" data-gx="${esc(itemTip(v.q))}">${itemIco(v.q, 22)}<span>Your support item turns into <b>${esc(v.q)}</b> for free when its quest is done. It keeps its own slot, so you buy five.</span></p>` : slotNote(v.r) ? `<p class="strip-n slotn">${slotNote(v.r)}</p>` : ""}
    <p class="strip-n">Start with ${openingBuy(v).items.map(tile).join(" ")} <span class="gold-t">${g.toLocaleString()}g for the first ${line.length}</span></p>${or.length ? `<p class="strip-n alsog">Also good ${or.map(tile).join(" ")}</p>` : ""}`;
}
const swapsOf = v => v.sit.filter(([, n]) => !v.core.includes(n) && !v.lt.includes(n)); /* never offer a swap for something already in the build */
const swapsHTML = v => swapsOf(v).length ? `<div class="swaps">${swapsOf(v).map(([w, n]) => `<div class="swap"><span class="w">If they have ${esc(w.charAt(0).toLowerCase() + w.slice(1))}</span><span class="ar" aria-hidden="true">→</span>${itemChip(n)}</div>`).join("")}</div>` : "";
const spellsHTML = v => `<div class="sums">${v.ss.map(s => `<span class="sum" data-gx="${esc(s + ": " + ((A && A.sumMeta[s] && A.sumMeta[s].d) || "") + (A && A.sumMeta[s] && A.sumMeta[s].cd ? ` Cooldown ${A.sumMeta[s].cd}s.` : ""))}">${sumIco(s, 32)}${esc(s)}</span>`).join("")}</div>`;
const proCon = b => b.pro ? `<div class="pcon"><p class="pc g"><b>Strong</b><span>${esc(b.pro)}</span></p><p class="pc b"><b>Weak</b><span>${esc(b.con)}</span></p><p class="pc w"><b>Pick it when</b><span>${esc(b.when)}</span></p></div>` : "";

/* ----- the three paths next to each other, from the calculator: your first path is the 100 mark ----- */
const CMP = { soft: ["Lux", "Caitlyn", "Zed"], tank: ["Ornn", "Sejuani", "Malphite"], all: ["Aatrox", "Sejuani", "Orianna", "Jinx", "Thresh"] };
const six = b => [...b.core, ...b.lt, b.b].filter(Boolean); /* the full build, already cut to the lane's slots */
function pathsHTML(c){
  if (!KIT || !A || !A.base || !KIT[c.n]) return ""; const L = buildsOf(c), by = n => CHAMPS.find(x => x.n === n), X = k => CALC.ctx(c, CMP[k].map(by).filter(f => f && f !== c));
  const E = KIT[c.n].k === "E"; let R; try { const a = X("soft"), t = X("tank"), m = X("all"); R = L.map(b => { const l = six(b); return { b, v: [CALC.rate(a, l).kill, CALC.rate(t, l).kill, CALC.rate(m, l).live, CALC.rate(m, l).aps] }; }); } catch (e) { return ""; }
  const on = shownB(c), M = [["Damage to squishy champions", 0], ["Damage to tanks", 1], ["How long you live", 2]];
  const rows = ([t, i]) => { const mx = Math.max(...R.map(x => x.v[i])), b0 = R[0].v[i]; return `<div><h5>${t}</h5>${R.map(x => `<div class="cmpp-r${x.b === on ? " on" : ""}"><span>${esc(x.b.label)}</span><span class="cmpp-b"><i style="transform:scaleX(${(x.v[i] / mx).toFixed(3)})"></i></span><b>${Math.round(x.v[i] / b0 * 100)}</b></div>`).join("")}</div>`; };
  const asp = L.some(b => b.pure && b.pure !== "burst") ? `<div><h5>Attacks a second</h5>${R.map(x => `<div class="cmpp-r${x.b === on ? " on" : ""}"><span>${esc(x.b.label)}</span><span class="cmpp-b"><i style="transform:scaleX(${(x.v[3] / 2.5).toFixed(3)})"></i></span><b>${x.v[3].toFixed(1)}</b></div>`).join("")}</div>` : "";
  return `<section class="sec"><div class="cmpp">${M.map(rows).join("")}${asp}</div><p class="note">Rift's estimate with a full build, where ${esc(L[0].label)} is 100.${E ? " It doesn't count what you do for teammates." : ""}</p></section>`;
}
/* one unusual build that the calculator rates at least as high as the usual one */
const oddOf = c => { const o = (BLD && BLD.c && BLD.c[c.n] && BLD.c[c.n].odd) || null; return o && fitB(o, c.home || c.r); };
const times = p => p >= 60 ? `${(1 + p / 100).toFixed(1)} times the` : null;
function oddHTML(c){
  const o = oddOf(c); if (!o) return ""; const v = viewOf(c, o), [d, l] = o.vs || [0, 0], g = [], x = [];
  (d >= 3 ? g : d <= -3 ? x : []).push(`${Math.abs(d)}% ${d > 0 ? "more" : "less"} damage`); (l >= 3 ? g : l <= -3 ? x : []).push(l >= 100 ? `live ${(1 + l / 100).toFixed(1)} times as long` : `${l > 0 ? "live" : "die"} ${Math.abs(l)}% ${l > 0 ? "longer" : "sooner"}`);
  return `<section class="sec odd"><strong>${esc(o.label)}</strong><ol class="lineup up fin">${six(o).map(n => `<li data-gx="${esc(itemTip(n))}">${itemIco(n, 40)}<span class="lnm">${esc(n)}</span></li>`).join("")}</ol><p>${esc(o.pro)}</p><p class="note">${esc(o.con)} Next to your usual build, Rift's math says ${[...g, ...x].join(", ") || "about the same"}. Nobody has a win rate for it, so try it in a normal game first.</p><p class="note">Runes: ${esc(o.k)}, ${o.p.map(esc).join(", ")}, then ${o.sp.map(esc).join(" and ")}.</p>${copyRow(v)}</section>`;
}
/* ----- the champion sheet. Phones show one tab at a time; big screens show every group in columns ----- */
const SHEET_TABS = [["build","Build"],["runes","Runes"],["play","Play"],["lane","Matchups"],["learn","Learn"],["stats","Stats"]];
let sheetTab = "build";
function renderChampion(c){
  const ab = abilities(c), b = shownB(c), v = viewOf(c, b), multi = buildsOf(c).length > 1, mine = pinned[c.id] === b.id;
  const duoL = (PARTNER_ORDER[c.r] || [])[0], duos = duoL ? partners(c, duoL).slice(0, 3) : [];
  return `
    <header class="hero">${splashImg(c.id)}
      <div class="hero-actions"><button class="round" type="button" data-find title="Search champions" aria-label="Search champions"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></button><button class="round" type="button" data-share="${c.id}" title="Copy a link to this champion" aria-label="Copy a link to ${esc(c.n)}">${ICON.link}</button><button class="round" type="button" data-play="${c.id}" title="Play ${esc(c.n)} in the In game tab" aria-label="Play ${esc(c.n)} in the In game tab">${ICON.swords}</button>${starBtn(c, "round")}</div>
      <div class="hero-in">${champPic(c, 76)}<div><h2>${esc(c.n)}</h2>${ab ? `<div class="title">${esc(ab.title)}</div>` : ""}
        <div class="chips"><span class="chip" data-r="${esc(c.r)}">${ROLE_SVG[c.r]}${esc(c.r)}</span>${c.wr ? `<span class="chip wrc ${wrCls(c.wr[0])}" title="${c.wr[4].toLocaleString()} ranked games, Emerald and above, patch ${esc(pfix(c.wr[5]))}. Picked in ${c.wr[1]}% of games.">${c.wr[0].toFixed(1)}% wins · ${esc(c.wr[3])} tier${c.wr[4] < 3000 ? `<span class="fewg"> · few games</span>` : ""}</span>` : ""}${(() => { const bn = banPick(c); return bn ? `<span class="chip banc" title="${esc(c.n)} wins only ${bn.wr.toFixed(1)}% of ${fmtG(bn.g)} games into ${esc(bn.o.n)}, the worst lane it meets often.">${ICON.swords}Ban ${esc(bn.o.n)}</span>` : ""; })()}${EASY.has(c.n) ? `<span class="chip ez-chip">Easy to learn</span>` : ""}${(() => { const l = CHG ? champChanges(c, chgFrom(c)) : []; if (!l.length) return ""; const [t, k] = CHG_T[chgKind(l)]; return `<button type="button" class="chip chgc ${k}" data-chgjump>${t} this patch</button>`; })()}</div></div></div>
    </header>
    <div class="stabs" role="group" aria-label="Champion sections">${SHEET_TABS.map(([k, l]) => `<button type="button" data-stab="${k}" aria-pressed="${k === sheetTab}">${l}</button>`).join("")}</div>
    <div class="sheet-cols" data-on="${sheetTab}">
    <div class="sg" data-g="build">
      <div><section class="sec bsec">${buildTabs(c, b)}${itemStrip(v)}</section>
      ${skillComboHTML(v, null)}</div>
      <div class="sg-side">
      <section class="sec bsec"><h3><span class="h3t">About this build${q("builds")}</span></h3>${proCon(b)}<p class="bsrc">${bSource(b)}</p>
        <div class="gacts"><button type="button" class="icon-btn" data-pinb="${c.id}:${b.id}" aria-pressed="${mine}">${ICON.save}${mine ? "Your build" : "Make this my build"}</button></div>${mine ? savedNews(v) : ""}</section>
      ${swapsOf(v).length ? `<section class="sec"><h3><span class="h3t">Swap in when needed</span></h3>${swapsHTML(v)}</section>` : ""}
      ${multi ? fold("cmpp", "Compare the paths", "", folds.cmpp ? pathsHTML(c) : `<div data-lazy="cmpp"></div>`) : ""}
      ${oddOf(c) ? fold("odd", "Off the beaten path", oddOf(c).label, oddHTML(c)) : ""}
      ${fold("back", "When to go back to base", `toward ${v.core[0]}`, backHTML(v))}
      ${fold("shop", "Shopping list", "with 800g, 1,300g or 2,100g", shopListHTML(v, [v.core[0], v.b, ...v.core.slice(1), ...v.lt].filter(Boolean), null))}
      ${fold("copy", "Copy this build", "", copyRow(v))}</div>
    </div>
    <div class="sg" data-g="runes">
      <section class="sec rsec">${multi ? buildTabs(c, b) : ""}${runePage(v)}</section>
      <div class="sg-side"><section class="sec"><h3><span class="h3t">Summoner spells</span></h3>${spellsHTML(v)}</section>
      ${fold("copyr", "Copy these runes", "", copyRow(v), innerWidth >= 900)}</div>
    </div>
    <div class="sg" data-g="play">
      <div><p class="tip">${ICON.bulb}<span>${esc(c.tip)}</span></p>
      <section class="sec"><h3><span class="h3t">Main combo</span></h3>${COMBO.html(c)}<div class="combo">${comboHTML(c)}</div><p class="skc-say">${esc(comboWhen(c, true))}</p><p class="note cv-ft">An animation by Rift, not game footage. <a href="${esc(footage(c))}" target="_blank" rel="noopener">See real ${esc(c.n)} combos on YouTube</a></p></section></div>
      <div class="sg-side">${fold("power", "When you're strong", `${scaleTag(c)} game`, powerHTML(v), innerWidth >= 900)}
      ${ab ? fold("abil", "Abilities", "", `<section class="sec"><div class="abil">${ab.a.map((a, i) => {
        const st = spriteStyle("abil", A.idx[c.id] * 5 + i, 34);
        return `<details><summary>${st ? `<span class="ico" style="${st}"></span>` : ""}<span class="k${a.k === "R" ? " r" : ""}">${a.k}</span><span class="an">${esc(a.n)}</span>${a.cd && a.cd !== "0" ? `<span class="cd">${esc(a.cd)}s</span>` : ""}</summary><div class="ad">${esc(a.d)}</div></details>`;
      }).join("")}</div></section>`, innerWidth >= 900) : ""}</div>
    </div>
    <div class="sg" data-g="lane">
      <div><section class="sec"><h3><span class="h3t">Lane matchups</span></h3>${matchupHTML(c)}</section>
      ${duos.length ? `<section class="sec"><h3><span class="h3t">Best ${esc(duoL.toLowerCase())} partners</span></h3><div class="mu">${duos.map(x => `<button type="button" data-open-duo="${c.id}" title="${x.wr}% over ${x.g.toLocaleString()} games together">${champPic(x.c, 30)}${esc(x.c.n)} <span class="muv g">${x.wr.toFixed(1)}%</span></button>`).join("")}</div></section>` : ""}</div>
      <div class="sg-side">${laneLessonsHTML(c)}</div>
    </div>
    <div class="sg" data-g="stats"><div>${sheetTab === "stats" ? statsHTML(c) : ""}</div><div class="sg-side">${sheetTab === "stats" ? STATS_SIDE : ""}</div></div>
    <div class="sg" data-g="learn">
      <div>${planHTML(c)}
      ${changesHTML(c)}
</div>
      <div class="sg-side">${c.vs ? `<section class="sec"><h3><span class="h3t">If you're playing against ${esc(c.n)}</span></h3><p class="lead">${esc(c.vs)}</p>${(c.an || []).length ? `<ul class="anl">${c.an.map(a => `<li>${esc(a[2])}</li>`).join("")}</ul>` : ""}${c.wd ? `<p class="note">Relies on stealth or hidden traps: buy Control Wards and switch to Oracle Lens.</p>` : ""}</section>` : ""}
      ${lessonsHTML(c)}</div>
    </div>
    </div>`;
}

function renderCounter(e){
  const scored = CHAMPS.filter(c => c !== e && sameLane(c, e)).map(c => ({ c, x: muWR(c, e) })).filter(p => p.x);
  let picks, avoid;
  if (scored.length >= 6) {
    /* Rank by win rate pulled toward 50% for small samples, so a few hundred lucky games don't outrank thousands */
    const adj = x => (x.wr * x.g + 50 * 1500) / (x.g + 1500);
    const best = scored.filter(p => p.x.wr > 50).sort((a, b) => adj(b.x) - adj(a.x));
    const mine = best.filter(p => favs.has(p.c.id)), top = best.filter(p => !favs.has(p.c.id)).slice(0, 8);
    picks = [...mine, ...top].map(p => ({ c: p.c, why: `${fmtG(p.x.g)} games`, wr: p.x.wr }));
    avoid = scored.filter(p => p.x.wr < 50).sort((a, b) => adj(a.x) - adj(b.x)).slice(0, 5).map(p => p.c);
  } else {
    picks = CHAMPS.filter(c => c.g.includes(e.n)).map(c => ({ c, why: `Strong against ${e.n}` }));
    for (const n of e.w) { const c = byName[n]; if (c && !picks.some(b => b.c === c)) picks.push({ c, why: `${e.n} struggles against them` }); }
    picks.sort((a, b) => (favs.has(b.c.id) - favs.has(a.c.id)) || ((b.c.r === e.r) - (a.c.r === e.r)) || a.c.n.localeCompare(b.c.n));
    avoid = e.g.map(n => byName[n]).filter(Boolean);
  }
  const row = ({ c, why, wr }) => `<button class="cf-row${wr ? " haswr" : ""}" type="button" data-open="${c.id}"${wr ? ` title="${esc(c.n)} wins ${wr.toFixed(1)}% against ${esc(e.n)}"` : ""}>${champPic(c, 44)}<span><strong>${esc(c.n)}</strong> <span class="why">· ${esc(c.r)}</span><br><span class="why">${esc(why)}</span></span>${favs.has(c.id) ? `<span class="fav-tag">Your main</span>` : ""}${wr ? `${wrBar(wr)}<span class="muv g"><span class="sr">Wins </span>${wr.toFixed(1)}%</span>` : ""}</button>`;
  return `
    <header class="hero" style="min-height:190px">${splashImg(e.id)}<div class="hero-in">${champPic(e, 64)}<div><div class="title t-foe">Counter picks against</div><h2>${esc(e.n)}</h2><div class="chips"><span class="chip">${ROLE_SVG[e.r]}${esc(e.r)}</span></div></div></div></header>
    ${e.vs ? `<p class="tip vs">${ICON.swords}<span><strong>How to beat ${esc(e.n)}:</strong> ${esc(e.vs)}</span></p>` : ""}
    <section class="sec"><h3><span class="h3t">Pick one of these${q("counter")}</span> <span class="aside">${picks.length} found</span></h3>${picks.length ? `<div class="cf-list">${picks.map(row).join("")}</div>` : `<p class="hint">No counters listed for ${esc(e.n)} yet.</p>`}</section>
    ${avoid.length ? `<section class="sec"><h3><span class="h3t">Avoid picking${q("avoid")}</span></h3><div class="mu">${avoid.map(c => muBtn(c.n)).join("")}</div></section>` : ""}
    <section class="sec"><button class="icon-btn" type="button" data-open="${e.id}">${ICON.swords}Open ${esc(e.n)}'s page</button></section>`;
}


/* ===== Duos: who wins together (op.gg Emerald+ teammate data, merged from both champions' pages) ===== */
let duoId = null, duoSheet = true, duoBoard = "Bot+Support", PAIRS = null;
const pairKey = (a, b) => a < b ? a + "|" + b : b + "|" + a;
function buildPairs(){
  PAIRS = new Map();
  for (const c of CHAMPS) for (const [lane, rows] of Object.entries(c.sy || {})) { if (lane === "p") continue; for (const [n, wr, g] of rows) { const k = pairKey(c.n, n), o = PAIRS.get(k); if (!o || g > o.g) PAIRS.set(k, { wr, g, a: c.n, b: n, la: c.r, lb: lane }); } }
}
const adjWR = (wr, g, k = 500) => (wr * g + 50 * k) / (g + k);
/* partners of c who play `lane`, best first */
function partners(c, lane){
  if (!PAIRS) buildPairs();
  const out = new Map();
  for (const [n, wr, g] of ((c.sy || {})[lane] || [])) if (byName[n]) out.set(n, { c: byName[n], wr, g });
  for (const p2 of CHAMPS) { if (p2 === c || p2.r !== lane) continue; const r = ((p2.sy || {})[c.r] || []).find(x => x[0] === c.n); if (r && (!out.has(p2.n) || r[2] > out.get(p2.n).g)) out.set(p2.n, { c: p2, wr: r[1], g: r[2] }); }
  return [...out.values()].filter(x => x.g >= 60).sort((x, y) => adjWR(y.wr, y.g) - adjWR(x.wr, x.g));
}
function duoBoardRows(a, b){
  if (!PAIRS) buildPairs();
  const rows = [];
  for (const v of PAIRS.values()) { const A1 = byName[v.a], B1 = byName[v.b]; if (!A1 || !B1 || v.g < 300) continue; if ((A1.r === a && B1.r === b) || (A1.r === b && B1.r === a)) rows.push(A1.r === a ? { x: A1, y: B1, wr: v.wr, g: v.g } : { x: B1, y: A1, wr: v.wr, g: v.g }); }
  return rows.sort((p1, p2) => adjWR(p2.wr, p2.g, 1500) - adjWR(p1.wr, p1.g, 1500));
}
const PARTNER_ORDER = { Bot:["Support","Jungle","Mid","Top"], Support:["Bot","Jungle","Mid","Top"], Mid:["Jungle","Support","Top","Bot"], Jungle:["Mid","Top","Support","Bot"], Top:["Jungle","Mid","Support","Bot"] };
function renderDuo(){
  const c = byId[duoId];
  if (!c) {
    const [a, b] = duoBoard.split("+"), rows = duoBoardRows(a, b), mine = rows.filter(r => favs.has(r.x.id) || favs.has(r.y.id)).slice(0, 5), top = rows.slice(0, 14);
    const row = (r, i) => `<button class="dr" type="button" data-open-duo="${r.x.id}"><span class="drn">${i + 1}</span><span class="drp">${champPic(r.x, 38)}${champPic(r.y, 38)}</span><span class="drt"><strong>${esc(r.x.n)} + ${esc(r.y.n)}</strong><small>${fmtG(r.g)} games${favs.has(r.x.id) || favs.has(r.y.id) ? " · your main" : ""}</small></span>${wrBar(r.wr)}<span class="muv ${r.wr >= 50 ? "g" : "b"}">${r.wr.toFixed(1)}%</span></button>`;
    return `<header class="hero duoh" style="min-height:120px"><div class="hero-in"><div><div class="title" style="text-transform:none">Champions that win together</div><h2>Best duos</h2></div></div></header>
      <div class="gtabs" role="group" aria-label="Which pair of roles">${["Bot+Support","Mid+Jungle","Top+Jungle"].map(k => `<button type="button" data-board="${k}" aria-pressed="${k === duoBoard}">${k.replace("+", " + ")}</button>`).join("")}</div>
      ${mine.length ? `<section class="sec"><h3><span class="h3t">With your mains</span></h3><div class="drl">${mine.map(row).join("")}</div></section>` : ""}
      <section class="sec"><h3><span class="h3t">Top ${esc(a)} + ${esc(b)} pairs${q("duo")}</span><span class="aside">${rows.length} pairs ranked</span></h3><div class="drl">${top.map(row).join("")}</div>
      <p class="note">Win rate when both are on the same team, ranked Emerald+ (op.gg). Pairs need 300+ games, and small samples are pulled toward 50% so flukes don't rank first. Pick any champion to see its own best partners.</p></section>`;
  }
  const order = PARTNER_ORDER[c.r] || [];
  const lanes = order.map(l => ({ l, rows: partners(c, l) })).filter(x => x.rows.length);
  const main = lanes[0];
  const prow = (x, big) => `<button class="mur dpr${big ? " big" : ""}" type="button" data-open-duo="${x.c.id}" title="${esc(c.n)} + ${esc(x.c.n)}: ${x.wr}% over ${x.g.toLocaleString()} games">${champPic(x.c, big ? 38 : 30)}<span class="mun"><span class="mun-n">${esc(x.c.n)}${favs.has(x.c.id) ? `<span class="fav-tag">Your main</span>` : ""}</span><small>${fmtG(x.g)} games</small></span>${wrBar(x.wr)}<span class="muv ${x.wr >= 50 ? "g" : "b"}">${x.wr.toFixed(1)}%</span></button>`;
  return `<header class="hero" style="min-height:180px">${splashImg(c.id)}<div class="hero-in">${champPic(c, 64)}<div><div class="title" style="text-transform:none">Best partners for</div><h2>${esc(c.n)}</h2><div class="chips"><span class="chip" data-r="${esc(c.r)}">${ROLE_SVG[c.r]}${esc(c.r)}</span></div></div></div></header>
    ${main ? `<section class="sec keys"><h3><span class="h3t">Best ${esc(main.l.toLowerCase())} partners${q("duo")}</span><span class="aside">${main.rows.length} ranked</span></h3><div class="mul">${main.rows.slice(0, 6).map(x => prow(x, true)).join("")}</div>
      ${main.rows.length > 8 ? `<div class="upl" style="margin-top:12px">Avoid pairing with</div><div class="mul">${main.rows.slice(-3).reverse().map(x => prow(x, false)).join("")}</div>` : ""}</section>` : `<section class="sec"><p class="note" style="margin:0">Not enough games yet for ${esc(c.n)}'s partners.</p></section>`}
    ${lanes.slice(1).map(x => `<section class="sec"><h3><span class="h3t">${x.l === "Jungle" ? "With a jungler" : x.l === "Support" ? "With a support" : `With a ${esc(x.l.toLowerCase())} laner`}</span></h3><div class="mul">${x.rows.slice(0, 4).map(r => prow(r, false)).join("")}</div></section>`).join("")}
    <section class="sec"><p class="note" style="margin:0 0 10px">Win rate when both are on the same team, ranked Emerald+ (op.gg, patch ${esc(pfix((c.sy || {}).p || ""))}). Small samples are pulled toward 50%.</p><div class="gacts"><button class="icon-btn" type="button" data-open="${c.id}">${ICON.swords}Open ${esc(c.n)}'s page</button><button class="icon-btn" type="button" data-mode="duo-home">All best duos</button></div></section>`;
}

/* ===== Ban helper: enemies in the same role that beat your champions most, weighted by how often they are picked ===== */
function banRows(mains){
  const out = [];
  for (const e of CHAMPS) {
    if (mains.includes(e)) continue;
    const hits = [];
    for (const m of mains) { if (m.r !== e.r) continue; const x = muWR(m, e); if (!x || x.g < 100) continue; const d = 50 - adjWR(x.wr, x.g, 400); if (d > .5) hits.push({ m, wr: x.wr, d }); }
    if (!hits.length) continue;
    const pick = e.wr ? e.wr[1] : 2;
    hits.sort((p, q2) => q2.d - p.d);
    out.push({ e, hits, score: hits.reduce((t, h) => t + h.d, 0) * Math.sqrt(Math.max(pick, .5)) });
  }
  return out.sort((a, b) => b.score - a.score);
}
function renderBans(){
  const sec = document.getElementById("bansec"), me = byId[game.me];
  const inGame = mode === "game" && !!me && !game.foes.length;
  const list = inGame ? [me] : [...favs].map(id => byId[id]).filter(Boolean).sort(laneSort);
  sec.hidden = !(inGame || (mainsView() && list.length > 0));
  if (sec.hidden) return;
  sec.classList.toggle("narrow", inGame);
  /* My mains: the champions come first and the bans sit under them. Ban phase in a game: bans stay above the champion list. */
  if (inGame) document.getElementById("list-h").before(sec); else document.getElementById("grid").after(sec);
  sec.classList.toggle("below", !inGame);
  document.getElementById("ban-h").innerHTML = (inGame ? `Ban phase: best bans for ${esc(me.n)}` : "Best bans for your mains") + q("bans");
  /* an enemy that beats several of your mains is worth more as a ban */
  const all = banRows(list), many = new Map(all.filter(r => r.hits.length > 1).map(r => [r.e.id, r.hits.length]));
  const groups = list.slice().sort((x, y) => x.n.localeCompare(y.n)).map(m => ({ m, rows: banRows([m]).slice(0, 3) }));
  const row = r => { const h = r.hits[0], multi = !inGame && many.get(r.e.id);
    return `<button type="button" class="mur" data-open="vs-${r.e.id}" title="${esc(h.m.n)} wins only ${h.wr.toFixed(1)}% against ${esc(r.e.n)}${r.e.wr ? `, who is picked in ${r.e.wr[1]}% of games` : ""}. Tap to see how to play against it.">${champPic(r.e, 34)}<span class="mun">${esc(r.e.n)}${multi ? ` <span class="fav-tag">beats ${multi} mains</span>` : ""}</span>${wrBar(h.wr)}<span class="muv b">${h.wr.toFixed(1)}%</span></button>`; };
  document.getElementById("bans").innerHTML = `<div class="banb">${groups.map(g => `<article class="bancard" data-r="${esc(g.m.r)}">
      <header>${champPic(g.m, 46)}<div><strong>${esc(g.m.n)}</strong><small>${esc(g.m.r)}</small></div><span class="banlbl">${g.rows.length ? "Ban one" : "No ban needed"}</span></header>
      ${g.rows.length ? `<div class="mul">${g.rows.map(row).join("")}</div>` : `<p class="bannone">Nobody in this lane beats ${esc(g.m.n)} by much. Ban whoever you find hardest to play against.</p>`}
    </article>`).join("")}</div><p class="note">The percentage is your champion's win rate against that enemy in ranked games; the worst and most-picked come first. ${inGame ? "Bans come before picks, so this shows until you add the first enemy. " : ""}Tap an enemy to see how to play against it.</p>`;
}

/* ===== Your team: how your five champions want to fight, read from their kits (damage type, threat tags, power curves) ===== */
function teamHTML(me, foes, a){
  const al = teamOf(me);
  if (!al.length) return `<section class="sec"><p class="note" style="margin:0">Add your teammates in the Your team squares to see how your team wants to fight.</p></section>`;
  const team = [me, ...al], has = (c, t) => (c.f || []).includes(t), nm = l => nameList(l.map(c => c.n)), out = [];
  const ap = team.reduce((t, c) => t + (c.dt === "AP" ? 1 : c.dt === "AD" ? 0 : .5), 0) / team.length;
  const adMe = ["marksman","fighter","assassin"].includes(a.kd), apMe = ["mage","apfighter"].includes(a.kd);
  if (team.length >= 3 && ap <= .2) out.push({ h: "Your team is nearly all physical damage", t: "The enemy will stack armor. " + (adMe ? "Armor penetration matters more than usual for you this game." : apMe ? "Your magic damage is the part they can't block, so staying alive to deal it matters most." : "Fights get harder the longer the game goes, so press your early leads."), cls: "b" });
  else if (team.length >= 3 && ap >= .8) out.push({ h: "Your team is nearly all magic damage", t: "The enemy will stack magic resist. " + (apMe ? "Magic penetration matters more than usual for you this game." : adMe ? "Your physical damage is the part they can't block, so staying alive to deal it matters most." : "Fights get harder the longer the game goes, so press your early leads."), cls: "b" });
  const starters = team.filter(c => has(c, "cc") && (has(c, "tank") || has(c, "dive"))), tanks = team.filter(c => has(c, "tank"));
  if (starters.includes(me)) out.push({ h: "You start the fights", t: `Your team is waiting on your engage${starters.length > 1 ? ` (${nm(starters.filter(c => c !== me))} can start one too)` : ""}. Go in when their carry is in reach and your team is close enough to follow.`, cls: "" });
  else if (starters.length) out.push({ h: `${nm(starters)} start${starters.length > 1 ? "" : "s"} the fights`, t: "Stay close enough to follow the moment they go in. A fight they start without you is usually lost.", cls: "" });
  else if (team.length >= 3) out.push({ h: "Nobody on your team starts fights", t: "Don't chase or force a five-on-five. Poke, keep vision, and fight when the enemy walks into you or you catch one of them alone.", cls: "b" });
  if (!tanks.length && team.length >= 3) out.push({ h: "No front line", t: "Nobody on your team can soak damage, so long fights go badly. Kill one target quickly and back off.", cls: "b" });
  const carry = team.filter(c => c.r === "Bot" || has(c, "crit") || (has(c, "aa") && has(c, "ranged"))).sort((x, y) => ((y.pw && y.pw.c[2]) || 2) - ((x.pw && x.pw.c[2]) || 2))[0];
  const divers = foes.filter(f => has(f, "dive")), front = tanks.filter(c => c !== me);
  if (carry && carry !== me && (a.kd === "tank" || a.kd === "enchanter" || me.r === "Support")) out.push({ h: `Protect ${carry.n}`, t: `${carry.n} is your team's main damage in fights. ${divers.length ? `Save your crowd control or shield for when ${nameList(divers.slice(0, 2).map(f => f.n))} jump${divers.length > 1 ? "" : "s"} on them.` : "Stay near them and stop whoever walks up."}`, cls: "" });
  else if (["marksman","mage"].includes(a.kd) && front.length) out.push({ h: "Where to stand", t: `Stay behind ${nm(front)} and hit the closest enemy you can reach safely.`, cls: "" });
  if (team.length >= 3 && foes.length >= 3) {
    const avg = (l, i) => l.reduce((t, c) => t + ((c.pw && c.pw.c[i]) || 2), 0) / l.length, d = [0, 1, 2].map(i => avg(team, i) - avg(foes, i));
    const hi = d.indexOf(Math.max(...d)), lo = d.indexOf(Math.min(...d));
    if (d[hi] - d[lo] >= .4 && d[hi] > 0) out.push({ h: `Your team is strongest in the ${PH[hi].toLowerCase()} game`, t: hi === 0 ? "Fight for the first dragons and towers, and try to finish before their team catches up." : hi === 2 ? "Skip risky early fights and give up an objective if you have to. Every minute that passes favors your team." : "Group once first items are done and force fights at dragons and Rift Herald.", cls: "g" });
  }
  if (!PAIRS) buildPairs();
  const duo = al.filter(c => c.id !== game.ally).map(c => ({ c, p: PAIRS.get(pairKey(me.n, c.n)) })).filter(x => x.p && x.p.g >= 100 && x.p.wr >= 52).sort((x, y) => y.p.wr - x.p.wr)[0];
  if (duo) out.push({ h: `You + ${duo.c.n}`, t: `${duo.p.wr.toFixed(1)}% win rate together over ${duo.p.g.toLocaleString()} ranked games. Play around each other.`, cls: "g" });
  if (!out.length) out.push({ h: "A balanced team", t: "Nothing unusual about this team. Add more teammates for more specific advice.", cls: "" });
  return `<section class="sec"><h3><span class="h3t">Your team${q("team")}</span><span class="aside">${al.length}/4 teammates</span></h3><ol class="kl plain">${out.slice(0, 5).map(k => `<li class="${k.cls}"><strong>${esc(k.h)}</strong><span>${esc(k.t)}</span></li>`).join("")}</ol></section>`;
}

/* ===== Jungle: first clear, which lanes to gank against this enemy team, and how their jungler plays ===== */
/* Champions with no dash, blink or stealth to get out of a gank */
const NO_ESCAPE = new Set(["Anivia","Annie","Aphelios","Ashe","Blitzcrank","Brand","Cassiopeia","Cho'Gath","Darius","Dr. Mundo","Draven","Garen","Heimerdinger","Hwei","Illaoi","Janna","Jhin","Jinx","Karma","Karthus","Kayle","Kog'Maw","Lulu","Lux","Malzahar","Mel","Milio","Miss Fortune","Mordekaiser","Morgana","Nami","Nasus","Olaf","Orianna","Renata Glasc","Ryze","Senna","Seraphine","Singed","Sivir","Sona","Soraka","Swain","Syndra","Taric","Trundle","Twisted Fate","Varus","Veigar","Vel'Koz","Viktor","Volibear","Xerath","Yorick","Zilean","Zyra"]);
const capFirst = t => t.charAt(0).toUpperCase() + t.slice(1);
function jungleHTML(me, foes){
  const has = (c, t) => (c.f || []).includes(t), al = teamOf(me), p = me.pw && me.pw.c, lv = (me.pw && me.pw.lv) || [];
  const clear = [];
  if (p && p[0] === 3) clear.push("You're strong early. Clear three camps toward the lane you want, then gank or invade at level 3 instead of farming through your best minutes.");
  else if (p && p[0] === 1) clear.push("You're weak early. Take all six camps before you look for a fight, and let scuttle go if their jungler contests it.");
  else clear.push("Take all six camps, then look at scuttle (2:55) and the nearest lane.");
  clear.push("Start on the side of the map opposite the lane you want to gank, so your clear finishes next to it.");
  if (lv.includes(6) && !lv.includes(3)) clear.push("Your ganks get much stronger at level 6. Until then, gank only lanes that are already set up for you.");
  const rows = [["Top",["Top"]],["Mid",["Mid"]],["Bot",["Bot","Support"]]].map(([l, rs]) => {
    const es = foes.filter(f => rs.includes(game.pos[f.id])), as = al.filter(c => rs.includes(game.apos[c.id] || c.r)); if (!es.length) return null;
    let s = 0; const why = [];
    const stuck = es.filter(e => NO_ESCAPE.has(e.n));
    if (stuck.length) { s += 1; why.push(`${nameList(stuck.map(e => e.n))} ${stuck.length > 1 ? "have" : "has"} no dash to get away`); }
    else if (es.some(e => has(e, "dive") || has(e, "stealth"))) s -= .5;
    const cc = as.filter(c => has(c, "cc"));
    if (cc.length) { s += 1.2; why.push(`your ${nameList(cc.map(c => c.n))} ${cc.length > 1 ? "have" : "has"} crowd control to hold them`); }
    const tk = es.filter(e => has(e, "tank"));
    if (tk.length) { s -= .6; why.push(`${nameList(tk.map(e => e.n))} ${tk.length > 1 ? "are" : "is"} hard to kill`); }
    for (const c of as) { const e = es.find(x => game.pos[x.id] === (game.apos[c.id] || c.r)), x = e && muWR(c, e); if (!x) continue;
      if (x.wr >= 52) { s += .4; why.push(`your ${c.n} usually wins this lane`); } else if (x.wr <= 47.5) { s -= .2; why.push(`your ${c.n} is in a losing lane and may not be able to follow`); } break; }
    return { l, es, s, why };
  }).filter(Boolean).sort((x, y) => y.s - x.s);
  return `<section class="sec"><h3><span class="h3t">Your first clear${q("jclear")}</span></h3><ul class="anl" style="margin-top:0">${clear.map(t => `<li>${esc(t)}</li>`).join("")}</ul></section>
    ${rows.length ? `<section class="sec"><h3><span class="h3t">Where to gank${q("gank")}</span><span class="aside">best first</span></h3><ol class="kl">${rows.map((r, i) => `<li class="${i === 0 && r.s >= 1 ? "g" : r.s < 0 ? "b" : ""}"><strong>${esc(r.l)}: ${esc(nameList(r.es.map(e => e.n)))}</strong><span>${esc(r.why.length ? capFirst(r.why.join("; ")) + "." : "Nothing here makes this lane especially easy or hard to gank.")}</span></li>`).join("")}</ol>${al.length ? "" : `<p class="note">Add your teammates in the Your team squares and this will also count who can help hold the enemy in place.</p>`}</section>` : ""}`;
}
function enemyJunglerHTML(me, o){
  const has = t => (o.f || []).includes(t), op = o.pw && o.pw.c, p = me.pw && me.pw.c, t = [];
  if (op && op[0] === 3) t.push(`${o.n} is strong early: expect a gank or an invade around level 3, about three minutes in. Ward the entrance to your second buff.`);
  else if (op && op[0] === 1) t.push(p && p[0] > 1 ? `${o.n} is weak early and wants to farm. You win the early fight, so contest scuttle and take camps on their far side.` : `${o.n} is weak early and wants to farm, so expect few ganks before level 6.`);
  else if (op) t.push(`${o.n} is average early. Whoever has a laner close by wins the fight over scuttle.`);
  if (o.pw && (o.pw.lv || []).includes(6)) t.push("Their ganks get much more dangerous at level 6. Tell your laners when they reach it.");
  t.push("The first time they show on the map, note which side. Junglers clear from one side to the other, so their next gank comes from where that clear ends.");
  if (o.wd || has("stealth")) t.push(`${o.n} uses stealth: keep a Control Ward in the river.`);
  return `<ul class="anl">${t.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
}
function renderPanel(){
  const p = document.getElementById("panel"), wrap = document.getElementById("panelWrap");
  /* Champions tab: a full-width grid ("list") until a champion is picked, then that champion fills the page ("sheet"). Other tabs keep the side panel ("split"). */
  const open = mode === "champ" ? !!byId[current] : mode === "counter" ? !!byId[enemy] : mode === "game" ? gameSheet && !!byId[game.me] : mode === "duo" ? duoSheet : false;
  const v = mode === "champ" ? (open ? "sheet" : "list") : open ? "split" : "list";
  if (document.body.dataset.view !== v) { document.body.dataset.view = v; if (v === "sheet") wrap.scrollTop = 0; }
  if (mode === "champ" && byId[current]) { wrap.dataset.open = "true"; FX.paint(p, renderChampion(byId[current]), "c:" + current); }
  else if (mode === "counter" && byId[enemy]) { wrap.dataset.open = "true"; FX.paint(p, renderCounter(byId[enemy]), "v:" + enemy); }
  else if (mode === "game") { wrap.dataset.open = String(gameSheet); FX.paint(p, renderGame(), "g:" + game.me, gameTab); }
  else if (mode === "duo") { wrap.dataset.open = String(duoSheet); FX.paint(p, renderDuo(), "d:" + duoId); }
  else { wrap.dataset.open = "false"; p.dataset.k = ""; p.innerHTML = `<div class="empty-panel">${mode === "counter" ? "Pick the enemy champion to see who beats them." : "Pick a champion to see their combo, build and runes."}</div>`; }
  tlNowUpdate();
}
function renderAll(){ renderFavs(); renderRecent(); renderGrid(); renderPanel(); renderGames(); }

/* In-game mode: you tap the enemy team, the page reads their damage mix and threats and adjusts your swaps. */
let game = store.get("rcs.game", null); if (!game || !Array.isArray(game.foes)) game = { me: null, foes: [] };
/* Clean slate: a saved draft only comes back if it was touched in the last 90 minutes (a reload mid-game). Older ones, and any saved before this rule existed, start empty. */
if (!game.t || Date.now() - game.t > 90 * 60000) game = { me: null, foes: [] };
/* Enemy slots are by position. game.pos maps an enemy's id to the slot it fills, so off-role picks land in the right lane. */
const SLOTS = ["Top","Jungle","Mid","Bot","Support"];
if (!game.pos || typeof game.pos !== "object") game.pos = {};
if (!Array.isArray(game.team)) game.team = [];
if (!game.apos || typeof game.apos !== "object") game.apos = {};
if (!game.apin || typeof game.apin !== "object") game.apin = {};
if (game.ally && !game.team.includes(game.ally)) game.team.push(game.ally);
/* Your teammates this game (not counting you). game.apos maps each one to the lane square it sits in. */
const teamOf = me => (game.team || []).filter(id => !me || id !== me.id).map(allySeat).filter(Boolean).slice(0, 4);
/* which team the next tapped champion goes to */
let activeSide = "foe";
let gameRole = "All", activeSlot = null;
const curRole = () => mode === "game" ? gameRole : role;
const slotOf = id => game.pos[id];
const slotFree = r => !game.foes.some(id => game.pos[id] === r);
const nextFree = after => { const i = SLOTS.indexOf(after); for (let k = 1; k <= 5; k++) { const r = SLOTS[(i + k) % 5]; if (slotFree(r)) return r; } return null; };
function fixSlots(){
  for (const id of Object.keys(game.pos)) if (!game.foes.includes(id)) delete game.pos[id];
  for (const id of game.foes) if (!SLOTS.includes(game.pos[id]) || game.foes.some(o => o !== id && game.pos[o] === game.pos[id])) {
    delete game.pos[id]; const c = byId[id]; game.pos[id] = (c && slotFree(c.r)) ? c.r : SLOTS.find(slotFree);
  }
}
function pickSlot(r){ activeSlot = r; gameRole = r; renderRoles(); renderAll(); }
let gameSheet = matchMedia("(min-width:900px)").matches;
/* work out the best build in a quiet moment, so it is ready before you look */
const warmBest = () => { clearTimeout(warmBest.t); warmBest.t = setTimeout(() => { const me = byId[game.me], f = foesNow(); if (me && f.length >= 3 && !document.hidden) bestFor(me, f); }, 260); };
const saveGame = () => { game.t = Date.now(); store.set("rcs.game", game); warmBest(); };
const SIT_T = {"heavy ap":"AP","lots of healing":"HEAL","burst damage":"BURST","heavy burst":"BURST","assassins on you":"BURST","fed assassin":"BURST","tanks":"TANK","tanky team":"TANK","tanky front line":"TANK","magic resist":"TANK","armor stackers":"TANK","stacking armor":"TANK","pick comps":"CC","hard cc on carry":"CC","divers":"DIVE","dashers":"DIVE","crit carries":"CRIT","auto-attackers":"AA","long fights":"AA","kiting":"RANGED","kiting ranged":"RANGED"};
const GEN = {
  mage:{AP:"Banshee's Veil",AD:"Zhonya's Hourglass",HEAL:"Morellonomicon",TANK:"Void Staff",BURST:"Zhonya's Hourglass",CC:"Banshee's Veil",DIVE:"Zhonya's Hourglass",CRIT:"Zhonya's Hourglass",AA:"Zhonya's Hourglass"},
  apfighter:{AP:"Force of Nature",AD:"Zhonya's Hourglass",HEAL:"Morellonomicon",TANK:"Void Staff",BURST:"Zhonya's Hourglass",CRIT:"Zhonya's Hourglass"},
  marksman:{AP:"Maw of Malmortius",AD:"Guardian Angel",HEAL:"Mortal Reminder",TANK:"Lord Dominik's Regards",BURST:"Guardian Angel",CC:"Mercurial Scimitar",DIVE:"Immortal Shieldbow"},
  fighter:{AP:"Maw of Malmortius",AD:"Death's Dance",HEAL:"Chempunk Chainsword",TANK:"Serylda's Grudge",BURST:"Death's Dance",DIVE:"Sterak's Gage",RANGED:"Dead Man's Plate",SHIELD:"Serpent's Fang"},
  assassin:{AP:"Maw of Malmortius",HEAL:"Chempunk Chainsword",TANK:"Serylda's Grudge",BURST:"Edge of Night",CC:"Edge of Night",SHIELD:"Serpent's Fang"},
  tank:{AP:"Kaenic Rookern",AD:"Frozen Heart",HEAL:"Thornmail",CRIT:"Randuin's Omen",AA:"Frozen Heart",RANGED:"Dead Man's Plate"},
  enchanter:{AP:"Locket of the Iron Solari",AD:"Locket of the Iron Solari",CC:"Mikael's Blessing",BURST:"Locket of the Iron Solari",DIVE:"Locket of the Iron Solari"}
};
const KIND_LABEL = {mage:"mage",apfighter:"AP fighter",marksman:"marksman",fighter:"fighter",assassin:"assassin",tank:"tank",enchanter:"enchanter"};
/* What kind of build a champion runs, read from the stats of its core items */
function kindOf(c){
  const st = c.core.map(n => (A && A.itemMeta[n] && A.itemMeta[n].s) || "");
  const has = w => st.filter(s => s.includes(w)).length;
  const ap = has("Ability Power"), ad = has("Attack Damage"), hp = has("Health");
  const hsp = has("Heal and Shield Power");
  if (hsp >= 2 || (c.r === "Support" && (hsp >= 1 || (ap === 1 && ad === 0)))) return "enchanter";
  if (ap <= 1 && ad === 0) return "tank";
  if (ap >= 2) return (hp >= 2 && (c.r === "Top" || c.r === "Jungle")) ? "apfighter" : "mage";
  if (has("Critical") >= 2 || (c.r === "Bot" && ad >= 2)) return "marksman";
  if (has("Lethality") >= 2) return "assassin";
  return "fighter";
}
const nameList = l => l.length <= 2 ? l.join(" and ") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1];
function analyze(me, foes){
  const n = foes.length, kd = kindOf(me);
  const fl = f => foes.filter(c => (c.f || []).includes(f)).map(c => c.n);
  const apShare = n ? foes.reduce((s, c) => s + (c.dt === "AP" ? 1 : c.dt === "AD" ? 0 : .5), 0) / n : 0;
  const squishy = ["mage","marksman","enchanter"].includes(kd), melee = ["tank","fighter","assassin","apfighter"].includes(kd);
  const T = [];
  if (n >= 2 && apShare >= .6) T.push({ t:"AP", sev: apShare + .2, label:"Heavy magic damage", why:`About ${Math.round(apShare * 100)}% of their damage is magic.` });
  if (n >= 2 && apShare <= .35) T.push({ t:"AD", sev: 1.2 - apShare, label:"Heavy physical damage", why:`About ${Math.round((1 - apShare) * 100)}% of their damage is physical.` });
  const heal = fl("heal"); if (heal.length) T.push({ t:"HEAL", sev: .7 + .3 * heal.length, label:"Lots of healing", why:`${nameList(heal)} heal${heal.length > 1 ? "" : "s"} a lot. Anti-heal cuts it by 40% or more.` });
  const tank = fl("tank"); if (tank.length >= 2) T.push({ t:"TANK", sev: .5 + .25 * tank.length, label:"Tanky front line", why:`${nameList(tank)} will build armor and magic resist.` });
  const burst = fl("burst"); if (burst.length >= 2 || (burst.length && squishy)) T.push({ t:"BURST", sev: .5 + .3 * burst.length + (squishy ? .2 : 0), label:"Burst damage", why:`${nameList(burst)} can kill you in one combo.` });
  const cc = fl("cc"); if (cc.length >= 2) T.push({ t:"CC", sev: .4 + .2 * cc.length + (squishy ? .1 : 0), label:"Lots of crowd control", why:`${nameList(cc)} can lock you down.` });
  const dive = fl("dive"); if (dive.length >= 2) T.push({ t:"DIVE", sev: .4 + .2 * dive.length, label:"Divers", why:`${nameList(dive)} will jump onto your backline.` });
  const crit = fl("crit"); if (crit.length >= 2 || (crit.length && (kd === "tank" || kd === "fighter"))) T.push({ t:"CRIT", sev: .4 + .25 * crit.length, label:"Crit carries", why:`${nameList(crit)} build critical strike.` });
  const aa = fl("aa"); if (aa.length >= 2) T.push({ t:"AA", sev: .4 + .2 * aa.length, label:"Auto-attackers", why:`${nameList(aa)} deal most of their damage with basic attacks.` });
  const rng = fl("ranged"); if (rng.length >= 3 && melee) T.push({ t:"RANGED", sev: .3 + .15 * rng.length, label:"Ranged team that kites", why:`${rng.length} of them fight from range, so you need to close the gap.` });
  const sh = fl("shield"); if (sh.length >= 2 && (kd === "assassin" || kd === "fighter")) T.push({ t:"SHIELD", sev: .3 + .15 * sh.length, label:"Shields", why:`${nameList(sh)} shield their team.` });
  T.sort((a, b) => b.sev - a.sev);
  const picks = [], used = new Set();
  for (const th of T) {
    const mine = me.sit.find(([w]) => SIT_T[w.toLowerCase()] === th.t);
    const item = mine ? mine[1] : (GEN[kd] || {})[th.t];
    if (!item || used.has(item)) continue;
    used.add(item); picks.push({ item, th, sheet: !!mine, inCore: me.core.includes(item) });
    if (picks.length === 3) break;
  }
  /* Boots: switch to Mercury's or Steelcaps only when the team leans hard one way */
  let boots = me.b, bootsWhy = "";
  const strong = melee, aaN = new Set([...aa, ...crit]).size;
  if (me.b && me.b !== "Mercury's Treads" && kd !== "marksman" && n >= 3 && (strong ? (cc.length >= 3 || apShare >= .7) : cc.length >= 4)) { boots = "Mercury's Treads"; bootsWhy = cc.length >= 3 ? `${nameList(cc)} all have hard crowd control; Mercury's Treads shorten every stun and root.` : `${nameList(foes.filter(c => c.dt === "AP").map(c => c.n))} deal magic damage, most of their team's total.`; }
  else if (me.b && me.b !== "Plated Steelcaps" && n >= 3 && apShare <= .3 && aaN >= 2 && (strong || apShare <= .2)) { boots = "Plated Steelcaps"; bootsWhy = `${nameList([...new Set([...aa, ...crit])])} hit you with basic attacks, and their team is mostly physical damage.`; }
  if (boots === "Plated Steelcaps" && n >= 3 && apShare >= .55 && aaN < 3) { boots = "Mercury's Treads"; bootsWhy = `Most of their damage is magic (${nameList(foes.filter(c => c.dt === "AP").map(c => c.n))}), so the armor on Plated Steelcaps would be wasted.`; }
  const fill = [...picks.map(p => p.item).filter(i => !me.core.includes(i)), ...me.lt].filter((x, i, a) => a.indexOf(x) === i).slice(0, itemRoom(me.r, boots) - me.core.length);
  const final = [...(boots ? [boots] : []), ...me.core, ...fill];
  return { kd, apShare, T, picks, boots, bootsWhy, final, stealth: fl("stealth"), tough: foes.filter(c => { const x = muWR(me, c); return x ? x.wr < 48.5 : me.w.includes(c.n); }).map(c => c.n), easy: foes.filter(c => { const x = muWR(me, c); return x ? x.wr > 51.5 : me.g.includes(c.n); }).map(c => c.n) };
}
/* nobody is picked for you: your square stays empty until you choose a champion yourself */
function defaultMe(){ return (game.me && byId[game.me]) ? game.me : null; }
function renderGameSetup(){
  const sec = document.getElementById("gamesec"); sec.hidden = mode !== "game"; if (mode !== "game") return;
  game.me = defaultMe();
  const favList = [...favs].map(id => byId[id]).filter(Boolean).sort((a, b) => a.n.localeCompare(b.n));
  document.getElementById("gqbox").hidden = game.foes.length >= 5;
  document.getElementById("gmains").innerHTML = favList.length
    ? favList.map(c => {
        /* During champ select: this main's real win rate against the enemy already in its lane */
        const opp = foesNow().find(f => f && game.pos[f.id] === c.r);
        const x = opp && muWR(c, opp);
        return `<button class="gm" type="button" data-gme="${c.id}" aria-pressed="${c.id === game.me}"${x ? ` title="${esc(c.n)} wins ${x.wr}% of ${x.g.toLocaleString()} games vs ${esc(opp.n)}"` : ""}>${champPic(c, 36)}<span class="gmn">${esc(c.n)}${x ? `<span class="gmw ${x.wr >= 50 ? "g" : "b"}">${x.wr.toFixed(1)}% vs ${esc(opp.n)}</span>` : ""}</span></button>`;
      }).join("")
    : `<span class="gm-empty">${ICON.star}Star your mains on the Champions tab for one-tap picking here. For now, tap a square in Your team and pick your champion.</span>`;
  { const show = (!game.me || activeSide === "me") && favList.length > 0; document.getElementById("gmh").hidden = !show; document.getElementById("gmains").hidden = !show; }
  fixSlots();
  const foes = foesNow();
  const meC = byId[game.me];
  fixAllies(meC);
  const tm = teamOf(meC);
  const emptyT = (r, side) => { const on = activeSlot === r && activeSide === side; return `<button class="foe empty ${side === "ally" ? "mine" : "theirs"}${on ? " on" : ""}" type="button" data-slot="${r}" data-side="${side}" aria-pressed="${on}" aria-label="Pick ${side === "ally" ? "your" : "the enemy"} ${r}: show ${r} champions first"><span class="fr" data-r="${r}">${ROLE_SVG[r]}${r}</span><span class="fadd">${on ? "Picking" : "+ Pick"}</span></button>`; };
  const fullT = (c, r, side, you) => `<button class="foe filled ${side === "ally" ? "mine" : "theirs"}${you ? " you" + (activeSide === "me" ? " on" : "") : ""}${c.id === justPlaced && (side === "foe") === (justSide === "foe") ? " lock" : ""}" type="button"${isMaybe(c.id, you ? "me" : side) ? " data-maybe" : ""} ${you ? "data-you" : side === "ally" ? `data-unally="${c.id}"` : `data-unfoe="${c.id}"`} data-r="${r}" data-n="${esc(c.n)}" title="${esc(c.n)} · ${r}${you ? " · you · tap to change your champion or lane" : " · tap to remove"}" aria-label="${isMaybe(c.id, you ? "me" : side) ? "Not final yet. " : ""}${you ? `You are playing ${esc(c.n)}, ${r}. Change your champion or lane` : `Remove ${esc(c.n)}, ${side === "ally" ? "your" : "enemy"} ${r}`}">${fillPic(c)}<span class="fbadge" aria-hidden="true">${ROLE_SVG[r]}</span></button>`;
  document.getElementById("gfoes").innerHTML = SLOTS.map(r => { const c = foes.find(f => game.pos[f.id] === r); return c ? fullT(c, r, "foe") : emptyT(r, "foe"); }).join("");
  document.getElementById("gcount").textContent = `${foes.length}/5`;
  document.getElementById("gteam").innerHTML = SLOTS.map(r => { if (meC && r === myPos(meC)) return fullT(meC, r, "ally", true); const c = tm.find(a => game.apos[a.id] === r); return c ? fullT(c, r, "ally") : emptyT(r, "ally"); }).join("");
  { let al = document.getElementById("galts"); if (!al) { al = document.createElement("div"); al.id = "galts"; al.className = "alts"; document.getElementById("gteam").after(al); } const x = window.RIFT_SHELL && RIFT_SHELL.teamNote ? RIFT_SHELL.teamNote() : "", y = maybeHTML() || x; if (al._h !== y) { al._h = y; al.innerHTML = y; } al.hidden = !y; }
  document.getElementById("gtcount").textContent = `${tm.length + (meC ? 1 : 0)}/5`;
  document.getElementById("gtcount").parentElement.nextElementSibling.textContent = meC ? "" : "Tap your lane and pick your champion.";
  if (justPlaced) { const j = justPlaced; setTimeout(() => { if (justPlaced === j) justPlaced = null; }, 80); }
  document.querySelector(".gs-acts [data-gclear]").hidden = !game.me && !foes.length && !tm.length; const gs = document.getElementById("gshow"); gs.disabled = !game.me; gs.textContent = game.me ? `Show my build · ${foes.length}/5` : "Choose your champion first";
}
function bestPicks(role, foes){
  const lane = r => foes.find(f => game.pos[f.id] === r);
  return CHAMPS.filter(c => c.r === role && (queue === "swift" && RIFT_RULES.allowMirrorChampions || !game.foes.includes(c.id))).map(c => {
    const opp = lane(role) || (role === "Bot" ? lane("Support") : role === "Support" ? lane("Bot") : null);
    const x = opp && muWR(c, opp);
    const base = c.wr ? wrAdj(c) : 50;
    const score = base + (x ? adjWR(x.wr, x.g, 400) - 50 : 0) * 1.5 + (favs.has(c.id) ? 1 : 0);
    return { c, opp: x ? opp : null, show: x ? x.wr : (c.wr ? c.wr[0] : 50), score };
  }).sort((a, b) => b.score - a.score);
}
function resetGame(){ game.have = []; game.haveFor = null; game.fb = null; game.swn = []; planReset(); game.me = null; game.foes = []; game.pos = {}; game.pin = {}; game.lane = null; game.ally = null; game.team = []; game.apos = {}; game.apin = {}; game.mePos = null; advManual = null; advSet = null; gItem = null; activeSide = "foe"; activeSlot = null; gameRole = "All"; timers = {}; clock = null; bkReset(); saveGame(); saveTimers(); store.set("rcs.clock", null); game.bld = null; logStep = null; for (const k of ["lk", "ls", "dk", "src", "lbk", "may", "auto"]) delete game[k]; saveGame(); }
function addFoe(id){
  const c = byId[id]; if (!c || game.foes.includes(id) || game.foes.length >= 5) return;
  if (mirrorBlocked(id, "foe")) { toast(mirrorNote(c, "foe")); return; }
  placeFoe(id);
}
/* Put the enemy team in lanes. A champion dropped on a slot you picked stays there; everyone else is arranged so as many as
   possible sit in a lane they actually play (main role first, then their other roles). */
function arrange(ids, pos, pin, slots){
  const fixed = ids.filter(id => pin[id] && slots.includes(pos[id])), free = ids.filter(id => !fixed.includes(id));
  const open = slots.filter(r => !fixed.some(id => pos[id] === r));
  const fit = (id, r) => { const c = byId[id]; if (!c) return 0; if (c.r === r) return 3; const i = (c.r2 || []).indexOf(r); return i < 0 ? 0 : 2 - i * .25; };
  let best = null, bs = -1;
  const rec = (i, used, acc, sc) => {
    if (i === free.length) { if (sc > bs) { bs = sc; best = acc.slice(); } return; }
    for (const r of open) if (!used.has(r)) { used.add(r); acc.push(r); rec(i + 1, used, acc, sc + fit(free[i], r) + (pos[free[i]] === r ? .1 : 0)); acc.pop(); used.delete(r); }
  };
  rec(0, new Set(), [], 0);
  if (best) free.forEach((id, i) => { pos[id] = best[i]; });
}
function autoSlots(){
  if (!game.pin || typeof game.pin !== "object") game.pin = {};
  arrange(game.foes, game.pos, game.pin, SLOTS);
}
/* Your team: you take the square for your champion's lane; teammates fill the other four */
const myPos = me => me ? (SLOTS.includes(game.mePos) ? game.mePos : me.r) : null;
const allySlots = me => SLOTS.filter(r => !me || r !== myPos(me));
/* Choose (or change) the champion you are playing; pos is the lane square it was dropped on, if any */
function setMe(id, pos){
  const c = byId[id]; if (!c) return; if (mirrorBlocked(id, "ally")) { toast(mirrorNote(c, "ally")); return; }
  game.me = id; game.mePos = pos && SLOTS.includes(pos) ? pos : null; game.bld = null; justPlaced = id; justSide = "ally";
  game.team = (game.team || []).filter(x => x !== id);
  advManual = null; activeSide = "foe"; activeSlot = null; gameRole = "All"; renderRoles(); saveGame(); renderAll(); FX.placed(id, "me");
}
function fixAllies(me){
  if (!game.apos || typeof game.apos !== "object") game.apos = {};
  if (!game.apin || typeof game.apin !== "object") game.apin = {};
  game.team = [...new Set(game.team || [])].filter(id => byId[id] && id !== game.me).slice(0, 4);
  for (const id of Object.keys(game.apos)) if (!game.team.includes(id)) { delete game.apos[id]; delete game.apin[id]; }
  const sl = allySlots(me);
  for (const id of game.team) if (!sl.includes(game.apos[id]) || game.team.some(o => o !== id && game.apos[o] === game.apos[id])) { delete game.apos[id]; delete game.apin[id]; }
  if (game.team.some(id => !game.apos[id])) arrange(game.team, game.apos, game.apin, sl);
  /* lane partner for the duo win rate: whoever shares bot lane with you */
  const P = myPos(me), want = P === "Bot" ? "Support" : P === "Support" ? "Bot" : null;
  game.ally = want ? (game.team.find(id => game.apos[id] === want) || null) : null;
}
function toggleAlly(id){
  const me = byId[game.me], i = game.team.indexOf(id);
  const free = r => allySlots(me).includes(r) && !game.team.some(o => game.apos[o] === r);
  if (!me) { setMe(id, activeSide === "ally" ? activeSlot : null); return; }
  if (i >= 0) { game.team.splice(i, 1); delete game.apos[id]; delete game.apin[id]; }
  else if (id === game.me) { toast("That's the champion you're playing."); return; }
  else if (mirrorBlocked(id, "ally")) { toast(mirrorNote(byId[id], "ally")); return; }
  else if (game.team.length >= 4) { toast("Your team is full. Tap a teammate to remove one."); return; }
  else {
    const explicit = activeSide === "ally" && activeSlot && free(activeSlot) ? activeSlot : null;
    game.team.push(id); justPlaced = id; justSide = "ally";
    if (explicit) { game.apos[id] = explicit; game.apin[id] = 1; } else arrange(game.team, game.apos, game.apin, allySlots(me));
    activeSlot = null; activeSide = "foe"; if (gameRole !== "All") { gameRole = "All"; renderRoles(); }
  }
  saveGame(); renderAll(); if (i < 0) FX.placed(id, "ally");
}
/* The picker under a team row: that lane's champions first, then everyone else A to Z; champions already on that team are left out */
let pq = "", pickKey = "", justPlaced = null, justSide = null;
function renderPicker(){
  const pk = document.getElementById("gpick"); if (!pk) return;
  const me = byId[game.me], open = mode === "game" && (activeSide === "me" || !!activeSlot);
  pk.hidden = !open; document.body.dataset.picking = open ? "1" : "0";
  if (!open) { pickKey = ""; return; }
  const key = activeSide + ":" + (activeSlot || ""), inp = document.getElementById("gpq");
  const R = activeSide === "me" ? myPos(me) : activeSlot;
  const fresh = key !== pickKey;
  if (fresh) { pickKey = key; pq = ""; inp.value = ""; document.getElementById(activeSide === "foe" ? "gfoes" : "galts").after(pk); }
  pk.classList.toggle("mine", activeSide !== "foe"); pk.classList.toggle("theirs", activeSide === "foe");
  document.getElementById("gpick-h").textContent = activeSide === "me" ? "Pick your champion" : activeSide === "ally" ? `Pick your ${R}` : `Pick the enemy ${R}`;
  const taken = new Set(activeSide === "foe" && RIFT_RULES.allowMirrorChampions ? game.foes : activeSide !== "foe" && RIFT_RULES.allowMirrorChampions ? [...(game.team || []), ...(game.me ? [game.me] : [])] : [...game.foes, ...(game.team || []), ...(game.me ? [game.me] : [])]); /* only the team you're picking for: the other team can have the same champion */
  const list = seek(pq, false).filter(c => !taken.has(c.id));
  const a = R ? list.filter(c => c.r === R) : list, rest = R ? list.filter(c => c.r !== R) : [];
  document.getElementById("gpgrid").innerHTML = list.length
    ? a.map(c => card(c, false)).join("") + (a.length && rest.length ? `<div class="grid-div" role="separator"><span>Other champions</span><small>Not usually played ${esc(R)}, A to Z.</small></div>` : "") + rest.map(c => card(c, false)).join("")
    : `<p class="none" style="grid-column:1/-1">No champion matches “${esc(pq)}”.</p>`;
  if (fresh) { document.getElementById("gpgrid").scrollTop = 0; if (matchMedia("(hover:hover)").matches) inp.focus({ preventScroll: true }); /* the page stays exactly where it is: no automatic scrolling */ }
}
function closePicker(){ activeSide = "foe"; activeSlot = null; gameRole = "All"; renderRoles(); renderAll(); }
/* ===== Draft advisor: best picks for any lane, re-ranked as enemies and teammates are added ===== */
/* open while you still need a champion, folded once you have one; tapping Hide or Show decides it for this draft */
let advManual = null, advSet = null;
const advIsOpen = () => advSet != null ? advSet : !game.me && matchMedia("(min-width:900px)").matches;
/* lanes a teammate already holds: nothing to suggest there, so the advisor crosses them out */
const advTaken = me => new Map(teamOf(me).filter(c => SLOTS.includes(game.apos[c.id])).map(c => [game.apos[c.id], c]));
function advLaneNow(me){
  const taken = advTaken(me);
  if (advManual && taken.has(advManual)) advManual = null;
  const want = advManual || myPos(me) || (activeSide === "ally" && activeSlot) || (role !== "All" ? role : null) || ([...favs].map(id => byId[id]).filter(Boolean)[0] || {}).r || "Mid";
  return taken.has(want) ? (SLOTS.find(r => !taken.has(r)) || want) : want;
}
function advise(lane, me){
  if (!PAIRS) buildPairs();
  const has = (c, t) => (c.f || []).includes(t), laneOf = c => game.apos[c.id] || c.r;
  const foes = foesNow(), al = teamOf(me).filter(c => laneOf(c) !== lane);
  const opp = foes.find(f => game.pos[f.id] === lane) || null;
  /* pairing only counts with the lanes you actually play around: your lane partner or jungler first, the next closest lane at half weight */
  const near = (PARTNER_ORDER[lane] || []).slice(0, 2), duo = al.filter(c => near.includes(laneOf(c)));
  const taken = new Set([...(queue === "swift" && RIFT_RULES.allowMirrorChampions ? [] : game.foes), ...al.map(c => c.id)]);
  const apShare = al.length ? al.reduce((t, c) => t + (c.dt === "AP" ? 1 : c.dt === "AD" ? 0 : .5), 0) / al.length : .5;
  const needAP = al.length >= 2 && apShare <= .25, needAD = al.length >= 2 && apShare >= .75;
  const needTank = al.length >= 3 && !al.some(c => has(c, "tank")), needEngage = al.length >= 3 && !al.some(c => has(c, "cc") && (has(c, "tank") || has(c, "dive")));
  const rows = CHAMPS.filter(c => !taken.has(c.id) && (c.r === lane || (favs.has(c.id) && inRole(c, lane)))).map(c => {
    const why = []; let score = c.wr ? wrAdj(c) : 49.5;
    const mu = opp ? muWR(c, opp) : null;
    if (mu) score += (adjWR(mu.wr, mu.g, 400) - 50) * 1.5;
    let syn = null;
    for (const a of duo) { const pr = PAIRS.get(pairKey(c.n, a.n)); if (!pr || pr.g < 300) continue; const v = (adjWR(pr.wr, pr.g, 500) - 50) * (laneOf(a) === near[0] ? 1 : .5); if (!syn || v > syn.v) syn = { a, pr, v }; }
    if (syn) score += syn.v * .8;
    const main = favs.has(c.id); if (main) { score += 1.5; why.push({ t: "Your main", k: "gold" }); }
    if (syn && Math.abs(syn.pr.wr - 50) >= 1) why.push({ t: `${syn.pr.wr.toFixed(1)}% with ${syn.a.n}`, k: syn.pr.wr >= 50 ? "g" : "b" });
    if (needAP && c.dt === "AP") { score += 1; why.push({ t: "Adds magic damage", k: "n" }); }
    if (needAD && c.dt === "AD") { score += 1; why.push({ t: "Adds physical damage", k: "n" }); }
    if (needTank && has(c, "tank")) { score += .8; why.push({ t: "Gives you a front line", k: "n" }); }
    else if (needEngage && has(c, "cc") && (has(c, "tank") || has(c, "dive"))) { score += .6; why.push({ t: "Can start fights", k: "n" }); }
    if (c.wr) why.push({ t: `${c.wr[3]} tier`, k: "" });
    if (EASY.has(c.n)) why.push({ t: "Easy", k: "g" });
    return { c, score, mu, syn, why, main };
  }).sort((a, b) => b.score - a.score);
  return { rows, opp, al, duo, needs: [needAP && "magic damage", needAD && "physical damage", needTank && "a front line", !needTank && needEngage && "someone to start fights"].filter(Boolean) };
}
function renderAdvisor(){
  const sec = document.getElementById("gadv"); if (!sec || mode !== "game") return;
  const advOpen = advIsOpen(), me = byId[game.me], lane = advLaneNow(me), A2 = advise(lane, me), top = A2.rows.slice(0, 6);
  sec.classList.toggle("shut", !advOpen); sec.classList.toggle("done", !!me && (!!game.lk || (!!game.dk && (game.foes.length + (game.team || []).length) > 0) || game.foes.length >= 5)); /* both teams are in, or the match has started: the draft is over */
  document.getElementById("gadv-t").innerHTML = `${ICON.trophy}<span>Draft advisor</span>${q("advisor")}`;
  const parts = [A2.opp ? `your lane against ${A2.opp.n}` : null, A2.duo.length ? `how each pick pairs with ${nameList(A2.duo.map(c => c.n))}` : null, A2.needs.length ? `your team needing ${nameList(A2.needs)}` : null].filter(Boolean);
  document.getElementById("gadv-ctx").textContent = !advOpen ? (top[0] ? `Best ${lane} pick right now: ${top[0].c.n}` : "") : parts.length ? `Best ${lane} picks, counting ${parts.join("; ")}.` : `Best ${lane} picks this patch. Add enemies and teammates and the ranking adapts to the draft.`;
  const takenL = advTaken(me);
  document.getElementById("gadv-lanes").innerHTML = SLOTS.map(r => { const t = takenL.get(r); return `<button type="button" class="adv-lane${t ? " gone" : ""}" data-advlane="${r}" data-r="${r}" aria-pressed="${r === lane}"${t ? " disabled" : ""} title="${t ? `${esc(t.n)} is already playing ${r} on your team` : `Best ${r} picks`}">${ROLE_SVG[r]}<span>${r}</span></button>`; }).join("");
  const x = document.getElementById("gadv-x"); x.textContent = advOpen ? "Hide" : "Show picks"; x.setAttribute("aria-expanded", String(advOpen));
  document.getElementById("gadv-l").innerHTML = top.length ? top.map((p, i) => {
    const c = p.c, big = p.mu ? `<span class="adv-big ${p.mu.wr >= 51 ? "g" : p.mu.wr < 49 ? "b" : ""}">${p.mu.wr.toFixed(1)}%<small>vs ${esc(A2.opp.n)} · ${fmtG(p.mu.g)} games</small></span>` : c.wr ? `<span class="adv-big ${c.wr[0] >= 51 ? "g" : c.wr[0] < 49 ? "b" : ""}">${c.wr[0].toFixed(1)}%<small>win rate this patch</small></span>` : `<span class="adv-big">New<small>not enough games yet</small></span>`;
    return `<button class="adv-c${i === 0 ? " top" : ""}${c.id === game.me ? " cur" : ""}" type="button" data-adv="${c.id}" data-r="${esc(c.r)}" title="Play ${esc(c.n)} ${lane}">${i === 0 ? `<span class="adv-rib">Best pick</span>` : ""}<span class="adv-rank">${i + 1}</span>${champPic(c, 64)}<span class="adv-nm">${esc(c.n)}${c.id === game.me ? ` <em>you</em>` : ""}</span>${big}<span class="adv-chips">${p.why.slice(0, 3).map(w => `<i class="${w.k}">${esc(w.t)}</i>`).join("")}</span></button>`;
  }).join("") : `<p class="adv-n" style="grid-column:1/-1;margin:0">Every ${esc(lane)} champion is already in this game.</p>`;
  document.getElementById("gadv-n").textContent = "Tap a pick to play it. Win rates are ranked games, Emerald and above.";
}
const pickGame = id => activeSide === "me" ? setMe(id) : activeSide === "ally" ? toggleAlly(id) : toggleFoe(id);
/* a champion portrait that fills its square edge to edge */
function fillPic(c){
  const sp = A && A.sprites.champ, i = A ? A.idx[c.id] : null;
  if (!sp || i == null) { const h = hue(c.n); return `<span class="fpic fallback" style="background:linear-gradient(145deg,hsl(${h} 45% 42%),hsl(${(h + 40) % 360} 50% 28%))" aria-hidden="true">${esc(initials(c.n))}</span>`; }
  const col = i % sp.cols, row = Math.floor(i / sp.cols);
  return `<span class="fpic" style="background-image:var(--s-champ);background-size:${sp.cols * 100}% ${sp.rows * 100}%;background-position:${sp.cols > 1 ? col / (sp.cols - 1) * 100 : 0}% ${sp.rows > 1 ? row / (sp.rows - 1) * 100 : 0}%" aria-hidden="true"></span>`;
}
function placeFoe(id){
  const explicit = activeSide === "foe" && activeSlot && slotFree(activeSlot) ? activeSlot : null;
  if (!game.pin || typeof game.pin !== "object") game.pin = {};
  game.foes.push(id); justPlaced = id; justSide = "foe";
  if (explicit) { game.pos[id] = explicit; game.pin[id] = 1; } else { delete game.pos[id]; autoSlots(); }
  return game.pos[id];
}
function toggleFoe(id){
  const i = game.foes.indexOf(id);
  if (i >= 0) { game.foes.splice(i, 1); delete game.pos[id]; if (game.pin) delete game.pin[id]; if (game.lane === id) game.lane = null; }
  else if (game.foes.length >= 5) { toast("Enemy team is full. Tap a champion in it to remove one."); return; }
  else {
    placeFoe(id);
    const at = SLOTS.indexOf(activeSlot), next = [...SLOTS.slice(at + 1), ...SLOTS.slice(0, Math.max(0, at))]; /* the lane you tapped, then the empty ones after it; × or Escape stops */
    activeSlot = at < 0 || game.foes.length >= 5 ? null : next.find(r => !game.foes.some(f => game.pos[f] === r)) || null; if (gameRole !== "All") { gameRole = "All"; renderRoles(); }
  }
  saveGame(); renderAll(); if (i < 0) FX.placed(id, "foe");
}
function renderGame(){
  const base = byId[game.me];
  if (!base) return `<div class="empty-panel">Pick your champion to see your build.</div>`;
  const foes = foesNow(), me = gameViewOf(base, foes, gamePick(base, foes).cur.b);
  const plainHead = `<header class="hero" style="min-height:180px">${splashImg(me.id)}<div class="hero-in">${champPic(me, 64)}<div><div class="title" style="text-transform:none">Your game</div><h2>${esc(me.n)}</h2><div class="chips"><span class="chip" data-r="${esc(myPos(me))}">${ROLE_SVG[myPos(me)]}${esc(myPos(me))}</span>${foes.length ? `<span class="chip">vs ${foes.length} enem${foes.length === 1 ? "y" : "ies"}</span>` : ""}</div></div></div></header>`;
  /* with a lane opponent known, the banner becomes a face-off: you, your win rate against them, and them */
  const vo = foes.length ? laneOpp(me, foes) : null, vx = vo && muWR(me, vo);
  const head = vo && A && A.splashSet.has(me.id) && A.splashSet.has(vo.id) ? `<header class="hero versus">
      <div class="vs-half vs-me">${splashImg(me.id)}</div><div class="vs-half vs-op">${splashImg(vo.id)}</div>
      <svg class="vs-slash" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line x1="56" y1="0" x2="44" y2="100" vector-effect="non-scaling-stroke"/></svg>
      <div class="vs-mid"><span class="vs-wr ${vx ? (vx.wr >= 51.5 ? "g" : vx.wr < 48.5 ? "b" : "") : ""}">${vx ? vx.wr.toFixed(1) + "%" : "VS"}</span><small>${vx ? `ranked win rate<span class="vs-more"> in this matchup</span>` : "no data yet"}</small></div>
      <div class="hero-in vs-in"><div class="vs-side">${champPic(me, 56)}<div><div class="title">You · ${esc(myPos(me))}</div><h2>${esc(me.n)}</h2></div></div>
        <div class="vs-side r"><div><div class="title">Enemy ${esc(game.pos[vo.id] || vo.r)}</div><h2>${esc(vo.n)}</h2></div>${champPic(vo, 56)}</div></div></header>` : plainHead;
  const active = Object.values(timers).filter(t => t.end > Date.now()).length;
  const tabs = `<div class="gtabs" role="group" aria-label="Game panel">${[["build","Build"],["runes","Runes"],["lane", myPos(me) === "Jungle" ? "Jungle" : "Lane"],["timers","Live"]].map(([k, l]) => `<button type="button" data-gtab="${k}" aria-pressed="${gameTab === k}">${l}${k === "timers" && active ? `<span class="mcount">${active}</span>` : ""}</button>`).join("")}</div>`;
  return head + tabs + (gameTab === "lane" ? renderLane(me, foes) : gameTab === "timers" ? renderTimers(me, foes) : gameTab === "runes" ? renderSetup(me, foes) : renderBuild(me, foes));
}

/* Game-specific upgrade path: start items, a first back chosen for your lane opponent, then items in buy order with this team's answers slotted in. */
const AH_COMP = ["Executioner's Calling","Oblivion Orb","Bramble Vest"];
const compsOf = n => (A && A.itemMeta[n] && A.itemMeta[n].c) || [];
function bigComp(item, budget = 1300){ return compsOf(item).filter(c => gold(c) && gold(c) <= budget).sort((x, y) => gold(y) - gold(x))[0] || null; }

/* ===== Game-specific build engine =====
   Every enemy brings needs (from its own "an" answers, its threat tags and damage type). Items are scored by how much of
   those needs they cover, on top of the champion's own core, and picked one at a time so the same need isn't bought twice. */
const ITEMX = {
  "Zhonya's Hourglass":{armor:1,stasis:1.2,antiDive:.8}, "Banshee's Veil":{mr:1,spellshield:1.2,antiCC:.4}, "Morellonomicon":{antiheal:1.2},
  "Void Staff":{mpen:1.2}, "Cryptbloom":{mpen:.9}, "Liandry's Torment":{vsTank:1,mpen:.3}, "Rylai's Crystal Scepter":{antiDive:.6,antiKite:.5},
  "Mortal Reminder":{antiheal:1.2,apen:.8}, "Lord Dominik's Regards":{apen:1.2,vsTank:.8}, "Guardian Angel":{armor:.6,stasis:1,antiDive:.6},
  "Maw of Malmortius":{mr:1,stasis:.6}, "Wit's End":{mr:.9}, "Mercurial Scimitar":{mr:.6,antiCC:1.2,qss:1.5}, "Immortal Shieldbow":{stasis:.7,antiDive:.9},
  "Chempunk Chainsword":{antiheal:1.2}, "Serylda's Grudge":{apen:1.1,antiKite:.4}, "Black Cleaver":{apen:1,vsTank:.4}, "Death's Dance":{armor:1,stasis:.6},
  "Sterak's Gage":{stasis:.8,antiDive:.6}, "Spirit Visage":{mr:.8}, "Force of Nature":{mr:1.1,antiKite:.3}, "Kaenic Rookern":{mr:1.1}, "Abyssal Mask":{mr:1},
  "Dead Man's Plate":{armor:.6,antiKite:1}, "Randuin's Omen":{armor:1,anticrit:1.3,antiAA:.5}, "Frozen Heart":{armor:1,antiAA:1.1}, "Thornmail":{armor:.8,antiheal:1.1},
  "Edge of Night":{spellshield:1.1,antiCC:.4}, "Serpent's Fang":{antiShield:1.3}, "Locket of the Iron Solari":{stasis:.8,mr:.4,armor:.4,antiDive:.5},
  "Mikael's Blessing":{antiCC:1.2}, "Terminus":{apen:.9,mpen:.5}, "Blade of The Ruined King":{vsTank:.8}, "Knight's Vow":{antiDive:.6,armor:.3}, "Jak'Sho, The Protean":{armor:.5,mr:.5}
};
const POOL = {
  mage:["Zhonya's Hourglass","Banshee's Veil","Morellonomicon","Void Staff","Cryptbloom","Liandry's Torment","Rylai's Crystal Scepter"],
  apfighter:["Zhonya's Hourglass","Morellonomicon","Void Staff","Liandry's Torment","Force of Nature","Spirit Visage","Kaenic Rookern","Abyssal Mask","Rylai's Crystal Scepter"],
  marksman:["Mortal Reminder","Lord Dominik's Regards","Guardian Angel","Maw of Malmortius","Wit's End","Mercurial Scimitar","Immortal Shieldbow"],
  fighter:["Chempunk Chainsword","Serylda's Grudge","Black Cleaver","Maw of Malmortius","Death's Dance","Sterak's Gage","Spirit Visage","Force of Nature","Kaenic Rookern","Dead Man's Plate","Randuin's Omen","Frozen Heart","Thornmail","Guardian Angel"],
  assassin:["Edge of Night","Serpent's Fang","Serylda's Grudge","Chempunk Chainsword","Maw of Malmortius","Guardian Angel","Death's Dance"],
  tank:["Thornmail","Randuin's Omen","Frozen Heart","Kaenic Rookern","Force of Nature","Abyssal Mask","Spirit Visage","Dead Man's Plate","Jak'Sho, The Protean"],
  enchanter:["Locket of the Iron Solari","Mikael's Blessing","Knight's Vow","Redemption"]
};
const FILL = { marksman:["Bloodthirster","Phantom Dancer","Guardian Angel","Blade of The Ruined King"], fighter:["Sterak's Gage","Death's Dance","Guardian Angel","Spirit Visage","Spear of Shojin"], assassin:["Edge of Night","Guardian Angel","Axiom Arc","Hubris"], mage:["Rabadon's Deathcap","Shadowflame","Zhonya's Hourglass","Stormsurge"], apfighter:["Zhonya's Hourglass","Rabadon's Deathcap","Riftmaker","Shadowflame"], tank:["Jak'Sho, The Protean","Spirit Visage","Dead Man's Plate","Warmog's Armor","Randuin's Omen"], enchanter:["Redemption","Mikael's Blessing","Ardent Censer","Staff of Flowing Water"] };
/* what each path of attack-damage items may reach for when the enemy team asks for it, so a crit path stays crit and an armor pen path stays armor pen */
const PATH_POOL = { crit:["Mortal Reminder","Lord Dominik's Regards","Guardian Angel","Maw of Malmortius","Mercurial Scimitar","Immortal Shieldbow"],
  lethality:["Edge of Night","Serpent's Fang","Serylda's Grudge","Lord Dominik's Regards","Chempunk Chainsword","Guardian Angel","Maw of Malmortius"],
  onhit:["Wit's End","Terminus","Blade of The Ruined King","Guardian Angel","Mercurial Scimitar","Maw of Malmortius"] };
const PATH_FILL = { crit:["Bloodthirster","Phantom Dancer","Guardian Angel"], lethality:["Edge of Night","Opportunity","Axiom Arc","Youmuu's Ghostblade"], onhit:["Wit's End","Blade of The Ruined King","Kraken Slayer","Guardian Angel"] };
const poolFor = (me, kd) => ["marksman","fighter","assassin"].includes(kd) && PATH_POOL[me.btype] ? (kd === "marksman" ? PATH_POOL[me.btype] : [...PATH_POOL[me.btype], "Death's Dance", "Sterak's Gage"]) : POOL[kd] || [];
const fillFor = (me, kd) => ["marksman","fighter","assassin"].includes(kd) && PATH_FILL[me.btype] || FILL[kd] || [];
const LIFELINE = ["Sterak's Gage","Maw of Malmortius","Immortal Shieldbow","Protoplasm Harness"];
const CRIT_PEN = ["Lord Dominik's Regards","Mortal Reminder"];
const CRIT_ITEMS = ["Infinity Edge","Yun Tal Wildarrows","Phantom Dancer","Runaan's Hurricane","Rapid Firecannon","Navori Flickerblade","Essence Reaver","The Collector","Immortal Shieldbow","Bloodthirster","Lord Dominik's Regards","Mortal Reminder"];
/* items that cannot be owned together, or that do the same job */
const EXCL = [["Lord Dominik's Regards","Mortal Reminder","Serylda's Grudge","Black Cleaver","Terminus"],["Void Staff","Cryptbloom","Bloodletter's Curse","Terminus"],["Ravenous Hydra","Titanic Hydra","Profane Hydra","Stridebreaker"],["Trinity Force","Iceborn Gauntlet","Lich Bane","Essence Reaver","Dusk and Dawn"],["Sunfire Aegis","Hollow Radiance"],["Banshee's Veil","Edge of Night"],["Archangel's Staff","Manamune","Winter's Approach"]];
const OFFENSE_TAGS = ["antiheal","apen","mpen","vsTank","antiShield"];
const GEN_NOTE = {
  antiheal:n => `${n} heals a lot; Grievous Wounds cuts that healing.`, apen:n => `${n} stacks armor; armor penetration cuts through it.`, mpen:n => `${n} stacks magic resist; magic penetration cuts through it.`,
  vsTank:n => `${n} has a huge health pool; percent-health damage melts it.`, stasis:n => `${n} can burst you in one combo; this keeps you alive through it.`,
  antiCC:n => `${n} has long crowd control; this frees you or shortens it.`, anticrit:n => `${n} builds crit; this reduces critical hits.`, antiAA:n => `${n} relies on basic attacks; this cuts the damage of every hit.`,
  antiShield:n => `${n} shields allies; this breaks shields.`, antiDive:n => `${n} dives your backline; this lets you survive the jump.`, antiKite:n => `${n} kites from range; the speed helps you reach them.`,
  armor:n => `${n} deals physical damage.`, mr:n => `${n} deals magic damage.`, spellshield:n => `${n} relies on one key spell; a spell shield blocks it.`, qss:n => `${n} has a suppression only a cleanse item removes.`
};
function enemyNeeds(me, foes, kd){
  const adMe = ["marksman","fighter","assassin"].includes(kd), apMe = ["mage","apfighter"].includes(kd), melee = ["tank","fighter","assassin","apfighter"].includes(kd);
  const opp = laneOpp(me, foes), need = {}, perFoe = new Map();
  const add = (f, tag, w, note, specific) => {
    if (tag === "apen" && !adMe) return; if (tag === "mpen" && !apMe) return; if (tag === "vsTank" && !(adMe || apMe)) return; if (tag === "antiKite" && !melee) return;
    const k = w * (f === opp ? 1.4 : 1);
    (need[tag] = need[tag] || { w: 0, src: [] }).w += k; need[tag].src.push({ f, w: k, note, specific });
    perFoe.get(f).push({ tag, w: k, note, specific });
  };
  for (const f of foes) {
    perFoe.set(f, []);
    const an = f.an || [], has = t => an.some(a => a[0] === t), fl = f.f || [];
    for (const [tag, w, note] of an) add(f, tag, w, note, true);
    const gen = (flag, tag, w) => { if (fl.includes(flag) && !has(tag)) add(f, tag, w, GEN_NOTE[tag](f.n), false); };
    gen("heal","antiheal",.7); gen("burst","stasis",.5); gen("cc","antiCC",.4); gen("crit","anticrit",.6); gen("aa","antiAA",.5); gen("shield","antiShield",.4); gen("dive","antiDive",.4); gen("ranged","antiKite",.3);
    if (fl.includes("tank")) { const t = adMe ? "apen" : "mpen"; if (!has(t)) add(f, t, .8, GEN_NOTE[t](f.n), false); if (!has("vsTank")) add(f, "vsTank", .4, GEN_NOTE.vsTank(f.n), false); }
    if (!has("armor") && !has("mr")) { if (f.dt === "AD") add(f, "armor", .35, GEN_NOTE.armor(f.n), false); else if (f.dt === "AP") add(f, "mr", .35, GEN_NOTE.mr(f.n), false); else { add(f, "armor", .2, GEN_NOTE.armor(f.n), false); add(f, "mr", .2, GEN_NOTE.mr(f.n), false); } }
  }
  return { need, perFoe, opp };
}
function planBuild(me, foes, a){
  const kd = a.kd, { need, perFoe, opp } = enemyNeeds(me, foes, kd);
  const left = Object.fromEntries(Object.entries(need).map(([t, v]) => [t, v.w]));
  const base = {}; me.core.slice(1).forEach((n, i) => base[n] = [1.25, 1.05][i] || 1); me.lt.forEach((n, i) => { if (!(n in base)) base[n] = .45 - i * .05; }); me.sit.forEach(([, n]) => { if (!(n in base)) base[n] = .15; });
  const apN0 = foes.reduce((t, f) => t + (f.dt === "AP" ? 1 : f.dt === "AD" ? 0 : .5), 0), adN0 = foes.length - apN0;
  /* a tank's later core items give way when the enemy team has almost none of the damage they block */
  if (kd === "tank" && foes.length >= 3) me.core.slice(1).forEach(n => { const x = ITEMX[n]; if (!x) return;
    if ((x.armor >= .8 && !x.mr && adN0 < 1.5) || (x.mr >= .8 && !x.armor && apN0 < 1.5) || (n === "Thornmail" && (!need.antiheal || adN0 < 2))) base[n] = .1; });
  const pool = [...new Set([...Object.keys(base), ...poolFor(me, kd)])].filter(n => n !== me.core[0] && n !== a.boots && n !== me.b && (!A || A.itemMeta[n]) && GATE.ok(me, [], n, { pure: !!me.pure }))
    /* supports play on little gold: no expensive resist items unless they are that champion's own core */
    .filter(n => !(me.r === "Support" && (kd === "tank" || kd === "enchanter") && !!ITEMX[n] && gold(n) >= 2800 && !((base[n] || 0) >= 1)))
    /* class locks: armor anti-heal and mana tank items only on real tanks, team shields only on true enchanters */
    .filter(n => (base[n] || 0) >= .3 || !(
      (n === "Thornmail" && (kd !== "tank" || me.r === "Support")) || (n === "Frozen Heart" && kd !== "tank") ||
      (n === "Locket of the Iron Solari" && /Ability Power/.test((A && A.itemMeta[me.core[0]] && A.itemMeta[me.core[0]].s) || "") && !/Heal and Shield/.test((A && A.itemMeta[me.core[0]] && A.itemMeta[me.core[0]].s) || "")) ||
      (CRIT_PEN.includes(n) && !me.core.includes(n) && (me.core.filter(x => CRIT_ITEMS.includes(x)).length < 2 || me.core.includes("Guinsoo's Rageblade")))));
  /* how many real magic / physical damage threats; supports deal about half a carry's damage */
  const dmgW = f => game.pos[f.id] === "Support" || (!game.pos[f.id] && f.r === "Support") ? .5 : 1;
  const apN = foes.reduce((t, f) => t + (f.dt === "AP" ? 1 : f.dt === "AD" ? 0 : .5) * dmgW(f), 0), adN = foes.reduce((t, f) => t + (f.dt === "AD" ? 1 : f.dt === "AP" ? 0 : .5) * dmgW(f), 0);
  const firstDef = kd === "marksman" || kd === "assassin" ? 2 : kd === "mage" ? 1 : 0;
  const defLike = n => { const x = ITEMX[n]; return !!x && !Object.keys(x).some(t => OFFENSE_TAGS.includes(t)); };
  const carry = ["marksman","mage","assassin"].includes(kd);
  const threat = n => { const x = ITEMX[n]; if (!x) return 0; let s = 0; for (const t in x) if (left[t] > 0) s += x[t] * Math.min(left[t], 2.2) * .55; return s; };
  const isDef = n => { const x = ITEMX[n]; return !!x && !(n in base && base[n] >= 1) && !Object.keys(x).some(t => OFFENSE_TAGS.includes(t)); };
  const defCap = kd === "tank" || kd === "enchanter" ? 9 : kd === "fighter" || kd === "apfighter" ? 3 : kd === "marksman" && !need.qss ? 1 : 2;
  /* the first item is fixed, so its coverage counts before anything else is chosen */
  const consume = n => { const x = ITEMX[n]; if (x) for (const t in x) if (left[t] != null) left[t] = Math.max(0, left[t] - x[t] * 1.3); };
  consume(me.core[0]);
  if (a.boots === "Mercury's Treads") { if (left.antiCC != null) left.antiCC = Math.max(0, left.antiCC - .8); if (left.mr != null) left.mr = Math.max(0, left.mr - .4); }
  if (a.boots === "Plated Steelcaps") { if (left.antiAA != null) left.antiAA = Math.max(0, left.antiAA - .6); if (left.armor != null) left.armor = Math.max(0, left.armor - .4); }
  const picks = []; let defs = 0;
  const slots = itemRoom(me.r, me.b) - 1;
  while (picks.length < slots) {
    let best = null, bs = -1, bt = 0;
    /* Power spikes first: both remaining core items are bought by Item 4, so at most one game-specific item jumps ahead of them */
    const idx = picks.length, coreRest = me.core.slice(1).filter(n => pool.includes(n) && base[n] >= 1 && !picks.some(p => p.n === n));
    const mustCore = idx <= 2 && coreRest.length >= 3 - idx;
    const have = [me.core[0], ...picks.map(p => p.n)];
    if (me.fixed) { best = me.fixed[idx] || null; if (!best) break; bt = me.pure ? 0 : threat(best); }
    else for (const n of pool) {
      if (picks.some(p => p.n === n)) continue;
      if (mustCore && !coreRest.includes(n)) continue;
      if (isDef(n) && defs >= defCap) continue;
      if (isDef(n) && idx < firstDef) continue;
      const ix = ITEMX[n] || {};
      if (isDef(n) && ix.mr >= .8 && (apN < 1 || (idx < 2 && apN < (opp && opp.dt === "AP" ? 2 : 2.5)) || have.filter(h => (ITEMX[h] || {}).mr >= .8).length >= 2)) continue;
      if (isDef(n) && ix.armor >= .8 && (adN < 1 || (idx < 2 && adN < (opp && opp.dt === "AD" ? 2 : 2.5)))) continue;
      if (carry && idx < 2 && defLike(n) && picks.some(p => defLike(p.n))) continue;
      if (n === "Thornmail" && !(n in base && base[n] >= 1) && (!need.antiheal || adN < 2)) continue;
      if (ix.antiheal && idx < 2 && ((need.antiheal && need.antiheal.w) || 0) < 2 && !(n in base && base[n] >= 1)) continue;
      if (EXCL.some(g => g.includes(n) && have.some(h => g.includes(h)))) continue;
      if (CRIT_PEN.includes(n) && !(base[n] >= 1) && have.filter(h => CRIT_ITEMS.includes(h) && !CRIT_PEN.includes(h)).length < 2) continue;
      if (LIFELINE.includes(n) && (have.some(h => LIFELINE.includes(h)) || (coreRest.some(h => LIFELINE.includes(h)) && !coreRest.includes(n)))) continue;
      const th = threat(n), sc = (base[n] || 0) + th;
      if (!(n in base) && th < .4) continue;
      if (sc > bs) { bs = sc; best = n; bt = th; }
    }
    /* nothing left fits the rules: finish with a solid item of the same kind rather than leave a slot empty */
    if (!best) { const have2 = [me.core[0], ...picks.map(p => p.n)]; best = fillFor(me, kd).find(n => gold(n) && n !== a.boots && !have2.includes(n) && GATE.ok(me, [...have2, a.boots].filter(Boolean), n, { pure: !!me.pure }) && !EXCL.some(g => g.includes(n) && have2.some(h => g.includes(h))) && !(LIFELINE.includes(n) && have2.some(h => LIFELINE.includes(h)))); if (!best) break; }
    /* who this item is for: the enemies whose needs it covers most */
    const x = ITEMX[best] || {}, who = [];
    for (const t in x) for (const sr of (need[t] ? need[t].src : [])) if (left[t] > 0) who.push({ ...sr, tag: t, k: sr.w * x[t] });
    const fit = w => {
      let note = w.note;
      if (w.specific && w.tag === "stasis" && best !== "Zhonya's Hourglass") note = `${w.f.n} can burst you in one combo; this shield or lifeline keeps you alive through it.`;
      if (w.specific && w.tag === "antiCC" && ITEMX[best] && !ITEMX[best].qss && best !== "Mikael's Blessing") note = `${w.f.n}'s crowd control starts their kills; this blocks or blunts it.`;
      if (w.tag === "vsTank" && !/Liandry/.test(best)) note = (ITEMX[best] || {}).apen ? GEN_NOTE.apen(w.f.n) : (ITEMX[best] || {}).mpen ? GEN_NOTE.mpen(w.f.n) : `${w.f.n} is very tanky; this helps you get through them.`;
      if (best !== "Banshee's Veil") note = note.replace(/Banshee's Veil/g, "a spell shield");
      return { ...w, note };
    };
    for (let i = 0; i < who.length; i++) who[i] = fit(who[i]);
    who.sort((p, q2) => (q2.k - p.k) || (q2.specific - p.specific));
    if (me.fixed) { const big = Object.entries(x).sort((p, q2) => q2[1] - p[1])[0]; for (let i = who.length - 1; i >= 0; i--) { const t = who[i].tag, xv = x[t] || 0; if (xv < .8 || (t === "armor" || t === "mr") && !(big && big[0] === t) || !who[i].specific && t !== "antiheal" && t !== "armor" && t !== "mr") who.splice(i, 1); } }
    const seen = new Set(), top = who.filter(w => !seen.has(w.f.id) && seen.add(w.f.id)).slice(0, 3);
    const forGame = bt >= .4 && top.length > 0;
    let why;
    if (forGame) why = top.slice(0, 2).map(w => `${w.specific ? `Against ${w.f.n}: ` : ""}${w.note}`).join(" ") + (top.length > 2 ? ` Also helps against ${top[2].f.n}.` : "");
    else why = best in base && base[best] >= 1 ? "Core item in this build. Nothing on their team calls for replacing it." : "A strong finisher for this build.";
    if (me.fixed && !forGame) why = calcWhy(byId[me.id], foes, best);
    if (!me.fixed && forGame && best in base && base[best] >= 1) why = "Core item that also fits this game. " + why;
    picks.push({ n: best, game: forGame && (!!me.fixed || !(best in base && base[best] >= 1)), core: best in base && base[best] >= 1, why, who: forGame ? top.map(w => w.f) : [] });
    if (isDef(best)) defs++;
    consume(best);
  }
  /* enemy by enemy: the item in the plan that answers each one's biggest need */
  const plan = [me.core[0], ...(a.boots ? [a.boots] : []), ...picks.map(p => p.n)];
  const bootsTags = a.boots === "Mercury's Treads" ? { antiCC: .8, mr: .4 } : a.boots === "Plated Steelcaps" ? { antiAA: .6, armor: .5 } : {};
  const covers = (n, tag) => (n === a.boots ? bootsTags[tag] : (ITEMX[n] || {})[tag]) || 0;
  const answers = foes.map(f => {
    const ns = [...perFoe.get(f)].sort((p, q2) => (q2.specific - p.specific) || (q2.w - p.w));
    for (const nd of ns) {
      const it = plan.filter(n => covers(n, nd.tag) > 0).sort((x, y) => covers(y, nd.tag) - covers(x, nd.tag))[0]; if (!it) continue;
      let note = nd.note;
      if (nd.specific && nd.tag === "stasis" && !["Zhonya's Hourglass","Guardian Angel"].includes(it)) note = `${f.n} can burst you in one combo; this shield or lifeline keeps you alive through it.`;
      if (nd.specific && nd.tag === "antiCC" && it !== a.boots && ITEMX[it] && !ITEMX[it].qss && it !== "Mikael's Blessing") note = `${f.n}'s crowd control starts their kills; this blocks or blunts it.`;
      if (nd.specific && nd.tag === "antiCC" && it === a.boots) note = `${f.n} locks you down with crowd control; Mercury's Treads shorten it.`;
      if (it !== "Banshee's Veil") note = note.replace(/Banshee's Veil/g, "a spell shield");
      if (nd.tag === "vsTank" && !/Liandry/.test(it)) note = (ITEMX[it] || {}).apen ? GEN_NOTE.apen(f.n) : (ITEMX[it] || {}).mpen ? GEN_NOTE.mpen(f.n) : `${f.n} is very tanky; this helps you get through them.`;
      return { f, item: it, note, lane: f === opp, cov: covers(it, nd.tag) };
    }
    return { f, item: null, note: ns.length && ns[0].specific ? ns[0].note : (f.vs || ""), lane: f === opp };
  });
  const danger = foes.map(f => ({ f, w: perFoe.get(f).reduce((t, x) => t + x.w, 0) })).sort((x, y) => y.w - x.w);
  return { picks, answers, opp, danger };
}
const BOOT_WHY = { "Mercury's Treads": "They have a lot of crowd control or magic damage, and these cut both.", "Plated Steelcaps": "They rely on basic attacks and physical damage, and these block both.", "Berserker's Greaves": "Attack speed is worth the most to you.", "Sorcerer's Shoes": "Magic pen makes every spell hit harder.", "Ionian Boots of Lucidity": "Your abilities and summoner spells come back sooner.", "Boots of Swiftness": "Move speed helps you dodge and keep your distance.", "Gluttonous Greaves": "A little healing from everything you hit." };
function upgradePath(me, foes, a){
  /* tanks: the burning first item follows the damage type they face */
  if (me.fixed && me.b !== a.boots) a = { ...a, boots: me.b, bootsWhy: "" };
  const flip = !me.fixed && foes.length >= 3 && ({ "Sunfire Aegis": a.apShare >= .6 && "Hollow Radiance", "Hollow Radiance": a.apShare <= .35 && "Sunfire Aegis" })[me.core[0]];
  const flipped = flip && gold(flip) && !me.core.includes(flip) ? me.core[0] : null;
  if (flipped) me = { ...me, core: [flip, ...me.core.slice(1)] };
  const pl = planBuild(me, foes, a), opp = pl.opp, steps = [];
  const meleeLane = ["tank","fighter","assassin","apfighter"].includes(a.kd) && (me.r === "Top" || me.r === "Mid");
  const shieldStart = !swift() && meleeLane && opp && (opp.f || []).includes("ranged") && me.st.includes("Doran's Blade") && gold("Doran's Shield");
  steps.push({ stage:"Start", items: openingBuy(me).items.map(n => shieldStart && n === "Doran's Blade" ? { n: "Doran's Shield", game: true } : { n }), why: shieldStart ? `Doran's Shield instead of Doran's Blade: ${opp.n} will poke you from range all lane and the shield heals it back.` : startWhy(me) });
  let fb = null, fbWhy = "";
  const ah = pl.picks.find(p => (ITEMX[p.n] || {}).antiheal);
  const healers = foes.filter(f => (f.f || []).includes("heal")), laneHeal = opp && me.r !== "Jungle" && (opp.f || []).includes("heal");
  const buysHeal = (me.asks || []).some(x => x.t === "heal" && x.s >= .5); /* they've bought healing themselves (react.js) */
  if (ah && (laneHeal || healers.length >= 2 || buysHeal)) { fb = compsOf(ah.n).find(c => c === "Executioner's Calling" || c === "Oblivion Orb" || c === "Bramble Vest") || null; if (fb) fbWhy = laneHeal ? `${opp.n} heals in lane, so early anti-heal hurts them most.` : healers.length < 2 ? "They've bought items that heal them: this cuts that healing early." : `${nameList(healers.slice(0, 3).map(f => f.n))} ${healers.length > 2 ? "all " : ""}heal: this cuts their healing from your first back.`; }
  /* a mage laning against a physical assassin: Seeker's Armguard early, and it turns into Zhonya's later */
  const seek = !fb && opp && me.r !== "Jungle" && a.kd === "mage" && opp.dt === "AD" && (opp.f || []).includes("burst") && gold("Seeker's Armguard") && [me.core[0], ...pl.picks.map(p => p.n)].slice(0, 3).includes("Zhonya's Hourglass");
  if (seek) { fb = "Seeker's Armguard"; fbWhy = `${opp.n} can kill you in one combo: Seeker's Armguard gives armor now and becomes Zhonya's later.`; }
  /* the parts toward your first item come from the same place as the Buy next card (firstBack), so the plan and the live match agree */
  const fbL = fb ? [fb, me.b ? "Boots" : null, "Control Ward"].filter(Boolean) : firstBack(me).items; if (!fb) fbWhy = `With about 1,300g, this is the best start on ${me.core[0]}.`;
  steps.push({ stage:"First back", note:"about 1,300g", items: fbL.map(n => ({ n, game: n === fb })), why: fbWhy + (fb && me.b ? " Add Boots if you have 300g left." : "") + (fbL.includes("Control Ward") ? "" : " Add a Control Ward when you can.") });
  if (me.q) steps.push({ stage:"Support quest", items:[{ n: me.q, cls:"quest" }], why:"Your World Atlas turns into this once you finish the support quest. It costs nothing and keeps one of your six slots for the whole game." });
  steps.push({ stage:"Item 1", items:[{ n: me.core[0], core:true, game: !!flipped }], why: flipped ? `Instead of ${flipped}: ${flip === "Hollow Radiance" ? "most of their damage is magic, and this gives magic resist" : "most of their damage is physical, and this gives armor"} with the same burn.` : me.fixed ? `Your first buy. ${calcWhy(byId[me.id], foes, me.core[0])}` : `${me.n}'s first power spike. Finish it before anything else.` });
  if (a.boots) steps.push({ stage:"Boots", items:[{ n: a.boots, game: a.boots !== me.b }], why: a.boots !== me.b ? a.bootsWhy : me.fixed && BOOT_WHY[me.b] ? BOOT_WHY[me.b] + " Finish them after your first item." : "Finish your boots after your first item." });
  pl.picks.forEach((x, i) => steps.push({ stage:`Item ${i + 2}`, items:[x], why: x.why }));
  if (me.moved) for (const s of steps) { const m = /^Item/.test(s.stage) && s.items[0] && me.moved.find(x => x.n === s.items[0].n); if (m) { s.why = m.why + " " + s.why; s.items[0].game = true; s.moved = m; } }
  /* and an item that is here because of what they bought says who bought what, then what it does */
  if (me.because) for (const s of steps) { const x = /^(Item|Boots)/.test(s.stage) && s.items[0], r = x && me.because[x.n]; if (r) { s.why = r + (ITEM_WHY[x.n] ? " " + ITEM_WHY[x.n] : ""); x.game = true; s.live = true; } }
  /* say: the one short sentence for each item, the only one the page shows. isNew: here since the enemies' last purchase that mattered */
  { const fr = REACT.fresh(me, foes), l = [...me.core, ...me.lt]; for (const s of steps) { const x = /^(Item|Boots)/.test(s.stage) && s.items[0]; if (!x) continue; s.isNew = fr.includes(x.n); try { s.say = REACT.say(me, foes, x.n, l.indexOf(x.n), s.stage === "Boots", fr); } catch (e) { s.say = ITEM_WHY[x.n] || ""; } } }
  steps.answers = pl.answers; steps.danger = pl.danger; steps.opp = pl.opp; steps.threat = me.threat || null;
  return steps;
}
function pathText(me, foes, steps){
  return `${me.n} vs ${foes.map(f => f.n).join(", ")} (patch ${META.patch})\n` + steps.map(s => `${s.stage}: ${s.items.map(x => x.n).join(" + ")}`).join("\n");
}
/* The three or four things that decide this game, worked out from the lane matchup, the power curves and who threatens you most */
/* Summoner spell and rune changes worth making for this enemy team, before the game starts */
function swapAdvice(me, foes, a, opp){
  const out = [], fl = (f, t) => (f.f || []).includes(t), anW = (f, t) => ((f.an || []).find(x => x[0] === t) || [0, 0])[1];
  const other = me.ss.find(x => x !== "Flash") || me.ss[0];
  const ccs = foes.filter(f => anW(f, "antiCC") >= 1 || (fl(f, "cc") && fl(f, "tank"))), sup = foes.filter(f => anW(f, "qss") >= 1);
  const killers = foes.filter(f => fl(f, "burst") && (fl(f, "dive") || fl(f, "stealth") || anW(f, "stasis") >= 1)), healers = foes.filter(f => anW(f, "antiheal") >= 1.2);
  if (["marksman","mage"].includes(a.kd) && ccs.length >= 3 && !me.ss.includes("Cleanse")) out.push(`Take Cleanse instead of ${other}: ${nameList(ccs.slice(0, 3).map(f => f.n))} can chain crowd control on you.${sup.length ? ` It won't remove ${sup[0].n}'s suppression.` : ""}`);
  else if (me.r === "Support" && killers.length >= 2 && !me.ss.includes("Exhaust")) out.push(`Take Exhaust instead of ${other}: use it on ${nameList(killers.slice(0, 2).map(f => f.n))} the moment they jump your carry.`);
  else if (me.r === "Bot" && killers.length >= 2 && !me.ss.includes("Exhaust")) out.push(`Ask your support to take Exhaust for ${nameList(killers.slice(0, 2).map(f => f.n))}, or take it yourself instead of ${other}.`);
  else if (healers.length >= 2 && !me.ss.includes("Ignite") && ["Support","Mid","Top"].includes(me.r) && other !== "Teleport") out.push(`Take Ignite instead of ${other}: it cuts healing from ${nameList(healers.slice(0, 2).map(f => f.n))} before you can afford anti-heal.`);
  const runes = [...me.p, ...me.sp], tanks = foes.filter(f => fl(f, "tank"));
  if (opp && runes.includes("Bone Plating") && fl(opp, "ranged") && !fl(opp, "burst")) out.push(`Swap Bone Plating for Second Wind: ${opp.n} hits you from range all lane, and Second Wind heals that back.`);
  else if (opp && runes.includes("Second Wind") && !fl(opp, "ranged") && (fl(opp, "burst") || fl(opp, "dive"))) out.push(`Swap Second Wind for Bone Plating: ${opp.n} trades in short bursts.`);
  return out.slice(0, 2).join(" ");
}
/* from 15:00 the lanes are over and the advice is about team fights. With auto-record on, the match's own clock decides, so an old game's clock never counts */
function lateGame(){ const L = window.RIFT_SHELL && RIFT_SHELL.ref.live, t = L && L.on ? (L.state === "game" && !L.over ? L.time : null) : gameSecs(); return t >= 900 && t < 4500; }
let lateDrawn = null; /* which advice is on the page now, so the clock can swap it once at 15:00 */
/* team fights, by what your champion does: what to do, then why */
function fightTip(me, a){
  const far = (me.f || []).includes("ranged");
  if (a.kd === "tank") return "Stand in front of your damage dealers. You can take hits that they can't.";
  if (a.kd === "enchanter") return "Stay next to your strongest teammate. Your shields and heals only count while they're alive.";
  if (a.kd === "assassin") return "Wait for the fight to start, then go for a damage dealer from the side. They have fewer spells left to stop you.";
  if (a.kd === "marksman" || me.r === "Bot" && far) return "Stay behind your front line and hit the closest enemy you can reach safely. Staying alive adds more damage than reaching their back line.";
  if (far) return "Stay behind your front line and use your spells on whoever steps up. You're an easy target when you stand alone.";
  return "Go in with your team, not before them. Alone you take every spell at once.";
}
function winKeys(me, foes, a, steps){
  const keys = [], opp = steps.opp, late = lateDrawn = lateGame(), sp = swift();
  if (late) keys.push({ h: "Team fights", t: fightTip(me, a), cls: "" });
  else if (opp) {
    const mx = muWR(me, opp), mp = me.pw && me.pw.c, op = opp.pw && opp.pw.c;
    let t = mx ? `${mx.wr.toFixed(1)}% win rate for you. ` : "";
    if (mp && op) {
      const d = mp[0] - op[0], later = [1, 2].find(i => mp[i] > op[i]);
      const R = me.r, tk = later ? `; you take over in the ${PH[later].toLowerCase()} game` : "";
      if (d > 0) t += R === "Jungle" ? `You're stronger early: invade and fight ${opp.n} for scuttle and camps before they catch up.` : R === "Support" ? (a.kd === "enchanter" ? `You're stronger early: poke and trade whenever ${opp.n}'s key ability is on cooldown.` : `You're stronger early: look for trades and engages before ${opp.n} catches up.`) : (["tank","fighter","assassin","apfighter"].includes(a.kd) && (opp.f || []).includes("ranged")) ? `You win the all-in, but ${opp.n} outranges you: soak the poke, then commit at level 6 or when your jungler comes.` : `You're stronger early: trade hard and build a lead before ${opp.n} catches up.`;
      else if (d < 0) t += R === "Jungle" ? `${opp.n} is stronger early: avoid duels, path away from them and ward your camps${tk}.` : R === "Support" ? `${opp.n} is stronger early: stay back, protect your carry and don't take long trades${tk}.` : `${opp.n} is stronger early: farm safely and don't take long trades${tk}.`;
      else t += R === "Jungle" ? `Even early: fight ${opp.n} only with a lane nearby to help.` : `Even early: trade only when ${opp.n}'s key cooldown is down.`;
      if ((opp.pw.lv || []).length) t += ` Respect level${opp.pw.lv.length > 1 ? "s" : ""} ${nameList(opp.pw.lv.map(String))}.`;
    }
    keys.push({ h: `${me.r === "Jungle" ? "Jungle" : "Lane"} vs ${opp.n}`, t, cls: mx ? (mx.wr >= 51.5 ? "g" : mx.wr < 48.5 ? "b" : "") : "" });
  }
  const topF = topDanger(steps), top = steps.danger.find(x => x.f.id === (topF || {}).id); /* the same enemy as the headline and the small window */
  if (top && (steps.big || top.w > .6)) {
    const an = steps.answers.find(x => x.f === top.f);
    keys.push({ h: `Biggest danger: ${top.f.n}`, t: `${an && an.note ? (fitNote(an.note, steps.map(s => s.items[0].n)) || top.f.vs || "") : (top.f.vs || "")}${(() => { if (!(an && an.item && an.cov >= .8)) return ""; const at = steps.findIndex(x => x.items.some(i => i.n === an.item)), late = at >= 0 && /Item [45]/.test(steps[at].stage); return late ? ` ${an.item} answers it, but only as your ${steps[at].stage.toLowerCase()}: until then, play around it.` : ` Your answer: ${an.item}.`; })()}`, cls: "b" });
  }
  if (me.pw) {
    const avg = i => foes.reduce((t, f) => t + ((f.pw && f.pw.c[i]) || 2), 0) / foes.length, m = me.pw.c;
    let t;
    if (m[2] - avg(2) >= .5) t = late ? (sp ? "Stay with your team for Baron and Elder Dragon. You get stronger than them later, so a full team fight suits you." : "Stay with your team for Baron and dragons. You get stronger than them later, so a full team fight suits you.") : "Skip even fights early and farm. You get stronger than them later, so you take over once you have two items.";
    else if (avg(2) - m[2] >= .5) t = late ? (sp ? "Catch an enemy who's alone, then take Baron or a tower. They get stronger than you later, and Sudden Death starts at 25:00." : "Catch an enemy who's alone, then take Baron or a tower. They get stronger than you later, so every minute helps them.") : sp ? "Fight for both early dragons and the towers. They get stronger than you later, and a team that takes both dragons gets the soul." : "Fight for early dragons and towers. They get stronger than you later, so a long game helps them.";
    else if (late) t = sp ? "Be at Baron and Elder Dragon with your team. One won fight there can end the game, and Sudden Death starts at 25:00." : "Be at Baron and every dragon with your team. One won fight there can decide the game.";
    else if (m[1] === 3) t = "Group for dragons once your first item is done. The mid game is when you're strongest.";
    else if (m[0] === 3) t = "Win your lane, then help other lanes. You're strongest early, and that evens out later.";
    else t = sp ? "Be at both dragons with your team. Scaling is even, and a team that takes both gets the soul." : "Be at every dragon with your team. Scaling is even, so objectives decide it.";
    keys.push({ h: "How you win", t, cls: "" });
  }
  const sw = swapAdvice(me, foes, a, opp);
  if (sw) keys.push({ h: "Change in champ select", t: sw, cls: "" });
  const ally = byId[game.ally];
  if (ally && ally !== me && (me.r === "Bot" || me.r === "Support")) {
    if (!PAIRS) buildPairs();
    const pr = PAIRS.get(pairKey(me.n, ally.n));
    keys.push(pr ? { h: `Your duo: ${me.n} + ${ally.n}`, t: `${pr.wr.toFixed(1)}% win rate together over ${pr.g.toLocaleString()} ranked games.${pr.wr < 48.5 ? " A weak pairing: play the lane safely and look for help from your jungler." : pr.wr >= 52 ? (me.pw && me.pw.c[0] === 1 ? " A strong pairing: stay together and it carries fights once your items come in." : " A strong pairing: look for fights together early.") : ""}`, cls: pr.wr >= 51.5 ? "g" : pr.wr < 48.5 ? "b" : "" } : { h: `Your duo: ${me.n} + ${ally.n}`, t: "Not enough ranked games together to say how this pairing does.", cls: "" });
  }
  const st = foes.filter(f => f.wd || (f.f || []).includes("stealth")).map(f => f.n);
  if (st.length) keys.push({ h: "Vision", t: `${nameList(st)} ${st.length > 1 ? "use" : "uses"} stealth. Buy a Control Ward every time you back and take Oracle Lens later.`, cls: "" });
  return keys.slice(0, 6);
}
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
    if (!b.n) s -= b.own ? .5 : .3; if (b.off) s -= 1.3;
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
const gameView = () => { const me = byId[game.me], foes = foesNow(); return me ? gameViewOf(me, foes, gamePick(me, foes).cur.b) : null; };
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
  const card = (key, on, ico, title, sub, k = "", off = false, cls = "") => `<button type="button" class="${cls}" data-gbuild="${key}" aria-pressed="${on}"${off ? ' aria-disabled="true"' : ""}>${ico}<span><strong>${title}</strong><small class="${k}">${sub}</small></span></button>`;
  const [wn, wk] = note ? note(w) : ["", ""];
  const cards = [
    card("best", cur === b1, itemIco(b1.view.core[0], 34), "Best for this game", best ? `For ${team ? `your ${team} teammate${team > 1 ? "s" : ""} and ` : ""}${foes.length === 1 ? "this enemy" : `these ${foes.length} enemies`}` : foes.length && bestHold ? "Working it out…" : liveR() && liveR().before ? "Adjusts at the loading screen" : "Adjusts when enemies are in", "", false, "gbest"),
    card(w.id, cur === w, itemIco(pathIco(l, w), 34), "Most winning", `${esc(w.label)}${w.n ? `, <b class="${w.n[1] < 300 ? "few" : ""}">${w.n[0].toFixed(1)}%</b> wins` : ""}${wn && /You're/.test(wn) ? `<br>You ${wn.replace(/^You're | on it$/g, "")}` : ""}`, /You're/.test(wn) ? wk : ""),
    ...(sx ? [card("lethal", cur === sx, itemIco(sx.core[0], 34), esc(sx.label), fit ? fit.word : sx.kind === "leth" ? "Every item has lethality" : "All the magic pen there is", fit ? ["b", "", "g"][fit.lv] : "")] : [])
  ];
  if (![b1, w, sx].filter(Boolean).includes(cur)) cards.push(cur.id === "mine" ? card("mine", true, itemIco(cur.core[0], 34), "Your build", cur.learning ? `Learning: ${cur.games} of ${MINE_TRUST} games` : `From your ${cur.games} games`, "", false, "gmine") : card(cur.id, true, itemIco(pathIco(l, cur) || cur.core[0], 34), esc(cur.label), "Chosen on the champion page"));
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
function renderBuild(me, foes){
  const c = byId[me.id], quiet = b => `<div class="lq">${b}</div>`;
  if (!foes.length) { const l = [me.core[0], me.b, ...me.core.slice(1), ...(me.lt || [])].filter(Boolean);
    return `${verdictHTML(c, foes)}${nowHTML(me, foes)}<section class="sec buy"><h3><span class="h3t">Items in order${q("path")}</span></h3><ol class="lineup six${l.length === 7 ? " seven" : ""}">${l.map((n, i) => `<li data-gx="${esc(itemTip(n))}">${quiet(`<span class="ln">${i + 1}</span>${itemIco(n, 42)}<span class="lnm">${esc(n)}</span>`)}</li>`).join("")}</ol></section>${skillComboHTML(me, foes)}<p class="tip">${ICON.bulb}<span>${liveR() && liveR().before ? "The enemy team fills in at the loading screen. Then this becomes a plan for that exact game." : "Add the enemy team and this becomes a plan for that exact game."}</span></p>${fold("g-back", "When to go back to base", "", backHTML(me))}${fold("g-copy", "Copy this build", "", `<section class="sec">${copyRow(me)}</section>`)}`; }
  const a = analyze(me, foes), ap = Math.round(a.apShare * 100), steps = upgradePath(me, foes, a); steps.big = REACT.threatLine(c, foes, me); const keys = winKeys(me, foes, a, steps); /* the danger first: How to win names the same one */
  const st = steps.find(x => x.stage === "Start"), fb = steps.find(x => x.stage === "First back");
  const buys = steps.filter(x => x.stage.startsWith("Item") || x.stage === "Boots"), names = buys.map(x => x.items[0].n), line = buys, quest = steps.find(x => x.stage === "Support quest");
  const mini = x => `<span class="mi${x.game ? " game" : ""}" data-gx="${esc(itemTip(x.n))}">${A && A.itemMeta[x.n] ? itemIco(x.n, 24) : ""}${esc(x.n)}</span>`;
  const spare = me.sit.filter(([, n]) => !names.includes(n)), hot = steps.danger.slice(0, 2).map(x => x.f.n);
  const on = gItem == null || !line[gItem] ? -1 : gItem, sel = line[on]; /* tap an item and its reason opens under the row; nothing is open until you do */
  if (me.id === game.me) buyLineNow = { id: me.id, key: buyKey(), names, watch: watchOf(steps), fb: firstBackOf(steps), says: saysOf(steps) };
  const nxt = me.id === game.me ? liveShop(me.id) : null, opened = !pastOpening(me);
  /* a match Rift followed is over: how it went and the one thing for next time come first, and there is nothing left to buy */
  const lc = logCard(me, foes), ended = !!(window.RIFT_SHELL && RIFT_SHELL.ref.live.over && logStep && logStep.key === gameKey());
  return `${ended ? lc : ""}${verdictHTML(c, foes)}${ended ? "" : nowHTML(me, foes, steps, line)}
    <section class="sec buy">${swapHint(me, names)}<h3><span class="h3t">Items in order${q("path")}</span><span class="aside">tap one for why</span></h3>
      <ol class="lineup six${line.length === 7 ? " seven" : ""}">${line.map((x, i) => { const it = x.items[0]; return `<li class="${it.game && !(me.sw && me.sw[it.n]) ? "game" : ""}${i === on ? " on" : ""}${nxt && nxt.item === it.n ? " nxt" : ""}${it.cls === "quest" ? " qst" : ""}${me.sw && me.sw[it.n] ? " swp" : ""}${(mineNow(me) || []).includes(it.n) ? " own" : ""}${x.isNew ? " isnew" : ""}"><button type="button" data-gitem="${i}" aria-pressed="${i === on}" aria-label="${i + 1}: ${esc(it.n)}${x.isNew ? ", new" : ""}. Show why" title="${esc(x.say || "")}">${it.cls === "quest" ? "" : `<span class="ln">${i + 1}</span>`}${itemIco(it.n, 42)}<span class="lnm">${esc(it.n)}</span>${me.sw && me.sw[it.n] ? `<span class="swpt">Your swap</span>` : x.isNew ? `<span class="swpt">New</span>` : ""}</button></li>`; }).join("")}</ol>
      ${sel ? `<div class="iwhy"><strong>${esc(sel.items[0].n)}</strong><span>${sel.items[0].cls === "quest" ? "free" : gold(sel.items[0].n).toLocaleString() + "g"}</span>${me.sw && me.sw[sel.items[0].n] ? `<em>Your pick</em>` : sel.items[0].game ? `<em>For this enemy team</em>` : ""}<p>${esc(whyItem(sel))}</p>${sel.items[0].cls === "quest" || (typeof liveInv !== "undefined" && liveInv && liveInv.c === me.id) ? "" : boughtBtn(me, sel.items[0].n)}${(() => { const t = sel.items[0].cls === "quest" ? "" : addsText(c, foes, names, sel.items[0].n); return t ? `<small class="adds">${esc(t)}</small>` : ""; })()}${(() => { const r = sel.items[0].cls === "quest" ? null : itemRec(me.id, sel.items[0].n); return r && r.n ? `<small class="adds youi">You: ${r.w}–${r.n - r.w} with this on ${esc(me.n)}</small>` : ""; })()}${swapUI(me, sel.items[0].n, sel.stage)}</div>` : ""}
      ${swapList(me)}</section>
    ${skillComboHTML(me, foes)}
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
    : done.ok == null ? `<p class="lvh">Saved as a ${done.win ? "win" : "loss"}. Was ${esc(me.blabel)} the right build?</p><div class="log-q"><button type="button" class="lg g" data-logok="1">${ICON.check}Good fit</button><button type="button" class="lg b" data-logok="0">${ICON.x}Wrong build</button></div>`
    : `<p class="lvh">Got it, thanks. ${(() => { const r = myRec(me.id); return `You're ${r.w}–${r.n - r.w} on ${esc(me.n)}.`; })()}</p><div class="gacts"><button class="icon-btn" type="button" data-gclear>Start the next game</button><button class="icon-btn" type="button" data-logundo>Undo</button></div>`}</section>`;
}
function addLog(win){
  const me = gameView(); if (!me) return; const e = { bl: me.blabel, bt: me.btype, t: Date.now(), me: me.id, pos: myPos(me), bld: me.bid, foes: [...game.foes], team: (game.team || []).filter(id => !isMaybe(id, "ally")), win: !!win, ok: null, k: gameKey(), ...(me.sw ? { sw: Object.entries(me.sw).map(([t, f]) => [f, t]) } : {}) };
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
  const games = !n ? `<div class="pf-e">${ICON.trophy}<span><strong>No games yet</strong>Your record for each champion and build shows here once you have games. <button type="button" class="linkish" data-mode="games">See your stats →</button></span></div>`
    : `<div class="pf-g"><div class="pf-c"><h4>Your record</h4><p class="pf-big">${w}–${n - w}<small>${Math.round(w / n * 100)}% of ${n} logged game${n === 1 ? "" : "s"}</small></p>${champs.map(([id, r]) => `<button type="button" class="recr" data-open="${id}">${champPic(byId[id], 28)}<span>${esc(byId[id].n)}</span>${recBar(r)}</button>`).join("")}</div>
      <div class="pf-c"><h4>How you like to play</h4>${styles.map(([t, r]) => `<div class="recr">${itemIco(TYPE_ICO[t] || "Boots", 26)}<span>${esc(STY[t] || t)}</span>${recBar(r)}</div>`).join("")}${rated.length >= 3 ? `<p class="note">You rated Rift's build a good fit in ${rated.filter(g => g.ok).length} of ${rated.length} games.</p>` : `<p class="note">Rate the build after each game to see how often Rift gets it right for you.</p>`}</div>
      <div class="pf-c"><h4>Last games</h4>${glog.slice(0, 5).map((g, i) => { const c = byId[g.me]; if (!c) return ""; const b = buildsOf(c).find(x => x.id === g.bld); return `<div class="lgr ${g.win ? "g" : "b"}">${champPic(c, 30)}<span><strong>${g.win ? "Won" : "Lost"}</strong><small>${esc(b ? b.label : g.bl || "")} · ${new Date(g.t).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</small></span><span class="lgf">${g.foes.map(id => byId[id] ? champPic(byId[id], 20) : "").join("")}</span><button type="button" data-logdel="${esc(String(g.t))}" aria-label="Delete this game" title="Delete">${ICON.x}</button></div>`; }).join("")}</div></div>`;
  const sv = savedB.length ? `<p class="label" style="margin-top:24px">Saved builds</p><div class="svl">${savedB.map(s => { const c = byId[s.c]; if (!c) return ""; return `<article class="sv"><header>${champPic(c, 38)}<div><strong>${esc(c.n)} ${esc(s.l)}</strong><small>${s.f && s.f.length ? `vs ${esc(nameList(s.f.slice(0, 3).map(id => (byId[id] || {}).n || "")))}` : "any game"} · patch ${esc(s.p)}</small></div></header><div class="svi">${s.i.map(n => `<span data-gx="${esc(itemTip(n))}">${itemIco(n, 30)}</span>`).join("")}</div><div class="svb"><button type="button" data-svopen="${esc(String(s.t))}">Open</button><button type="button" data-svcopy="${esc(String(s.t))}">Copy</button><button type="button" data-svdel="${esc(String(s.t))}">Delete</button></div></article>`; }).join("")}</div>` : "";
  const od = CHAMPS.filter(oddOf).sort((x, y) => favs.has(y.id) - favs.has(x.id) || (oddOf(y).vs || [0, 0, 0])[2] - (oddOf(x).vs || [0, 0, 0])[2]);
  const odd = od.length ? `<div class="oddl">${fold("oddl", "Off the beaten path", `${od.length} unusual builds to try`, `<p class="note">Builds almost nobody plays that Rift's math rates at least as high as the usual one. Nobody has a win rate for them, so try them in a normal game first.</p><div class="oddg">${od.map(c => { const o = oddOf(c); return `<button type="button" data-oddopen="${c.id}">${champPic(c, 40)}<span><strong>${esc(c.n)}</strong><small>${esc(o.label)}</small></span><span class="oddi">${o.core.map(n => itemIco(n, 24)).join("")}</span></button>`; }).join("")}</div>`)}</div>` : "";
  return `${plansHTML()}<p class="label">Your games</p>${games}${sv}${odd}`;
}
function saveGameBuild(){
  const me = gameView(); if (!me) return; const foes = foesNow();
  const items = foes.length ? upgradePath(me, foes, analyze(me, foes)).filter(x => x.stage.startsWith("Item") || x.stage === "Boots").map(x => x.items[0].n) : [me.core[0], me.b, ...me.core.slice(1), ...me.lt].filter(Boolean);
  savedB.unshift({ t: Date.now(), c: me.id, l: me.blabel, b: me.bid, i: items, f: [...game.foes], p: META.patch }); savedB = savedB.slice(0, 30); store.set("rcs.saved", savedB); toast("Saved. Find it under My mains.");
}


/* Game clock and timers. Everything is stored as wall-clock timestamps, so timers keep counting if you close the page. */
let clock = store.get("rcs.clock", null); if (!clock || typeof clock.start !== "number") clock = null;
let timers = store.get("rcs.timers", {}); timers = Object.fromEntries(Object.entries(timers).filter(([, v]) => v && typeof v === "object" && Number.isFinite(v.end)));
let gameTab = store.get("rcs.gtab", "build"); if (!["build","runes","lane","timers"].includes(gameTab)) gameTab = "build";
const saveTimers = () => store.set("rcs.timers", timers);
const gameSecs = () => clock ? Math.max(0, Math.floor((Date.now() - clock.start) / 1000)) : null;
const fmt = s => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const OBJECTIVES = [["dragon","Dragon",300],["baron","Baron",360],["elder","Elder Dragon",360],["blue","Their Blue buff",300],["red","Their Red buff",300],["oblue","Our Blue buff",300],["ored","Our Red buff",300]];
const sumCd = s => +((A && A.sumMeta[s] && A.sumMeta[s].cd) || 0);
function leftText(key, secs){
  const tm = timers[key]; if (!tm) return fmt(secs);
  const rem = (tm.end - Date.now()) / 1000;
  if (rem <= 0) return "Up now";
  return fmt(rem) + (clock ? ` · back ${fmt((tm.end - clock.start) / 1000)}` : "");
}
function timerState(key){ const tm = timers[key]; return !tm ? "idle" : tm.end <= Date.now() ? "up" : "run"; }
function timerBtn(key, label, secs, icon = ""){
  const who = (byId[String(key).split(":")[0]] || {}).n; return `<button class="tbtn ${timerState(key)}" type="button" data-timer="${esc(key)}" data-secs="${secs}" data-label="${esc(label)}"><span class="tl">${who ? `<span class="sr">${esc(who)} </span>` : ""}${icon}${esc(label)}<span class="sr"> timer</span></span><span class="tleft" data-left="${esc(key)}" data-secs="${secs}">${esc(leftText(key, secs))}</span></button>`;
}
function csGoal(me, t){
  if (t == null || me.r === "Support" || me.r === "Jungle") return "";
  if (t < 60) return "CS goal: minions spawn at 0:30 and are in lane about a minute in.";
  return `CS goal right now: about ${Math.round((t - 60) / 60 * 8)} (8 a minute is solid; 70 by 10:00).`;
}
function spellRow(c, short){
  const ss = (c.ss || []).filter(s => s !== "Smite" && sumCd(s));
  return `<div class="srow">${champPic(c, short ? 36 : 40)}<div><div class="sname">${esc(c.n)}<span class="snote">likely spells</span></div><div class="sbtns">${ss.map(s => timerBtn(`${c.id}:${s}`, s, sumCd(s), sumIco(s, 20))).join("")}${ss.length ? "" : `<span class="note">Only Smite</span>`}</div></div></div>`;
}
const PLAN = {
  Top: [["Farm and trade when their key cooldowns are down.","Keep Teleport for dragon fights or to get straight back to lane.","Ward your river bush by 2:00 so you see their jungler coming (camps spawn at 0:55 now, so ganks come early)."],["Push a side lane when no objective is up.","Teleport into dragon fights and the Rift Herald fight (15:00, one time only).","Don't overextend when their jungler isn't shown on the map."],["Group for Baron, or split-push with Teleport ready.","Hold your defensive item or Flash for their engage.","Don't get caught alone before Baron spawns."]],
  Jungle: [["Do a full clear, then gank a lane that has crowd control.","Track their jungler: note which side they started on.","Be at the first dragon (5:00) 30 seconds early."],["Set up vision around the next objective a minute before it spawns.","Invade their jungle when their laners are pushed out.","Save Smite for the objective, not the fight."],["Ward Baron and Elder with your support.","Look for picks before objectives, not after.","Stay alive: your death costs the next objective."]],
  Mid: [["Push your wave first, then roam to river or side lanes.","Help your jungler fight for river scuttle (first one at 2:55).","Ward both side bushes against roams."],["Rotate to dragons with your bot lane.","Take mid towers to open up the map.","Keep your lane pushed before every objective."],["Stay with your team; one pick decides fights now.","Hold Zhonya's or Flash until their engage.","Fight around Baron and Elder, not random skirmishes."]],
  Bot: [["Last-hit every minion you can.","Trade when their support's crowd control is on cooldown.","Back with gold for a full component, not leftovers."],["Take tower plates early when you're ahead: plate gold starts shrinking at 11:00.","Move to mid after bot tower falls.","Group for dragons with your support and jungler."],["Stay behind your front line.","Hit whoever is closest and safe to hit.","Don't face-check bushes; let your support ward first."]],
  Support: [["Ward river around 1:15 and again before scuttle spawns at 2:55.","Zone their bot lane off minions when your crowd control is up.","Finish your support item quest early."],["Sweep and ward the next objective a minute before it spawns.","Roam mid with your jungler when bot is pushed.","Buy a Control Ward every back."],["Keep vision on Baron and Elder.","Peel for your carry before you engage.","Use Oracle Lens to clear their wards before objectives."]]
};
/* the plan's lines are written for Ranked; Swiftplay has no Herald and an early Baron */
function swiftPlan(g){
  return g.replace(/Teleport into dragon fights and the Rift Herald fight \(15:00, one time only\)\./, "Teleport into dragon fights; Baron spawns at 12:00 in Swiftplay.")
    .replace(/plate gold starts shrinking at 11:00/, "games are short, so take every plate you can")
    .replace(/Don't get caught alone before Baron spawns\./, "Don't get caught alone before Baron (12:00) or Elder (15:00).");
}
function renderPlan(me, t){
  const P = PLAN[me.r]; if (!P) return "";
  const [p1, p2] = QM().ph, now = t == null ? -1 : t < p1 * 60 ? 0 : t < p2 * 60 ? 1 : 2;
  const firstGold = gold(me.core[0]);
  return `<section class="sec"><h3><span class="h3t">Game plan${q("plan")}</span> <span class="aside">${esc(me.r)}</span></h3>
    ${firstGold ? `<p class="note" style="margin:0 0 10px">First item: <strong>${esc(me.core[0])}</strong> (${firstGold.toLocaleString()}g). Back when you can buy a full component of it plus a Control Ward.</p>` : ""}
    <div class="plan">${[`Early · 0–${p1} min`, `Mid · ${p1}–${p2} min`, `Late · ${p2} min+`].map((h, i) => `<div class="phase${i === now ? " now" : ""}"${i === now ? ' data-phase-now' : ""}><div class="ph">${h}${i === now ? "<span>now</span>" : ""}</div>${(() => { const L = lsnOf(me), x = L && L["eml"[i]]; return x ? `<p class="plsn"><strong>${esc(me.n)}: ${esc(x[0])}.</strong> ${esc(x[1])}</p>` : ""; })()}<ul>${P[i].map(g => `<li>${esc(swift() ? swiftPlan(g) : g)}</li>`).join("")}</ul></div>`).join("")}</div></section>`;
}
function laneOpp(me, foes){
  if (game.lane && game.foes.includes(game.lane) && byId[game.lane]) return byId[game.lane];
  const P = myPos(me);
  return foes.find(f => game.pos[f.id] === P) || (P === "Support" ? foes.find(f => game.pos[f.id] === "Bot") : P === "Bot" ? foes.find(f => game.pos[f.id] === "Support") : null) || foes.find(f => f.r === P) || foes[0];
}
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
    ${fold("t-buff", "Buffs and spawn times", "", `<section class="sec"><div class="tgrid">${OBJECTIVES.slice(3).map(([k, l, s]) => timerBtn("obj:" + k, l, s)).join("")}</div>${queueSwitch()}<p class="note">${swift() ? "Swiftplay: no Grubs or Rift Herald · at most two dragons, both needed for Dragon Soul · Baron 12:00 · Elder Dragon 15:00, then every 6 minutes · Sudden Death 25:00." : "First spawns this season: buffs 0:55 · Scuttle 2:55 · Dragon 5:00 · Rift Herald 15:00 (once) · Baron 20:00."}</p></section>`)}
    ${foes.length && !live ? fold("t-shop", "What can I buy right now?", "", shopHTML(me, upgradePath(me, foes, analyze(me, foes)))) : ""}
    ${fold("t-plan", "Game plan", "early, mid, late", renderPlan(me, t))}
    ${logCard(me, foes)}`;
}
function timersText(){
  const out = [];
  for (const [k, tm] of Object.entries(timers)) {
    const rem = (tm.end - Date.now()) / 1000; if (rem <= 0) continue;
    out.push(`${tm.label.toLowerCase()} ${clock ? fmt((tm.end - clock.start) / 1000) : fmt(rem) + " left"}`);
  }
  return out.join(" | ");
}
function tick(){
  if (clock || Object.keys(timers).length) remind();
  if (mode !== "game") return;
  const t = gameSecs();
  const [q1, q2] = QM().ph, ph = t == null ? -1 : t < q1 * 60 ? 0 : t < q2 * 60 ? 1 : 2;
  if (tick.ph !== undefined && tick.ph !== ph && gameTab === "timers") renderPanel();
  tick.ph = ph;
  document.querySelectorAll("[data-clock]").forEach(el => el.textContent = fmt(t));
  const me = byId[game.me]; document.querySelectorAll("[data-csgoal]").forEach(el => el.textContent = me ? csGoal(me, t) : "");
  tlNowUpdate();
  const bt = backAlertText(); document.querySelectorAll("[data-bkalert]").forEach(el => { el.hidden = !bt; el.lastElementChild.textContent = bt; });
  if (mode === "game" && lateDrawn !== null && lateDrawn !== lateGame()) { lateDrawn = null; keepScroll(); } /* 15:00: lane advice makes way for team fights, once */
  let changed = false;
  for (const [k, tm] of Object.entries(timers)) if (Date.now() - tm.end > 90000) { delete timers[k]; changed = true; }
  if (changed) saveTimers();
  document.querySelectorAll("[data-left]").forEach(el => {
    const k = el.dataset.left, st = timerState(k), btn = el.closest(".tbtn");
    if (btn && !btn.classList.contains(st)) { if (st === "up" && btn.classList.contains("run")) { try { navigator.vibrate && navigator.vibrate(150); } catch {} } btn.classList.remove("idle", "run", "up"); btn.classList.add(st); }
    el.textContent = leftText(k, +el.dataset.secs);
  });
}
setInterval(() => { tick(); if (mode !== "game") tlNowUpdate(); }, 1000);

/* ===== Seats: every champion in a game, keyed by team + slot =====
   Blind Pick and Swiftplay allow the same champion on both teams (never twice on one team). So a champion in a game is a seat:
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
/* ===== Rift's calculator =====
   Scores item sets for one champion against the five champions actually in the game. Nothing here looks at popularity or win rates.
   Base stats per level (A.base) and item stats (A.itemMeta) come from Riot's data files. What an item's effect is worth (FXI) and how a champion
   deals damage (KIT, kits.json) are Rift's own numbers, written from the ability and item descriptions, so every result is an estimate. */
let KIT = null, FIX = null;
const CALC = (() => {
  const SK = { "Attack Damage": "ad", "Ability Power": "ap", "Critical Strike Chance": "crit", "Critical Strike Damage": "cd", "Attack Speed": "as", "Health": "hp", "Armor": "ar", "Magic Resist": "mr", "Ability Haste": "ah", "Lethality": "leth", "Mana": "mana", "Life Steal": "ls", "Omnivamp": "ov", "Move Speed": "ms", "Tenacity": "ten", "Heal and Shield Power": "hsp" };
  /* oh on-hit magic, ohap on-hit % AP, ohp on-hit physical, cur % of current health on-hit, k3 every third hit, sb spellblade [% base AD, % AP, magic?], burn % max health a second,
     pr magic damage per rotation [flat, % AP], pa physical per rotation [flat, % AD], tr true per rotation, once [flat, % AP, % AD] once a fight, amp all damage, aba ability damage, aaa attack damage,
     sh shield or heal once, heal a second, ehp tougher overall, ep/em tougher against physical/magic, sa armor shred, sm magic resist shred, asx extra attack speed, uh ultimate haste, aoe hits more than one */
  const FXI = {
    "Blade of The Ruined King": { cur: 8 }, "Kraken Slayer": { k3: 210 }, "Guinsoo's Rageblade": { oh: 30, asx: 28, ohx: 1.3 }, "Terminus": { oh: 30, apen: 17, mpen: 17, ar: 13, mr: 13 }, "Wit's End": { oh: 45 }, "Nashor's Tooth": { oh: 15, ohap: 15 },
    "Statikk Shiv": { oh: 20, ohap: 4, aoe: .06 }, "Stormrazor": { oh: 16 }, "Rapid Firecannon": { oh: 7, rng: 1 }, "Runaan's Hurricane": { aoe: .1 }, "Yun Tal Wildarrows": { asx: 15, crit: 25 }, "Hexoptics C44": { aaa: .07 }, "Navori Flickerblade": { cdr: .18 }, "Fiendhunter Bolts": { uh: 30, asx: 12 },
    "Infinity Edge": {}, "The Collector": { amp: .035 }, "Lord Dominik's Regards": { giant: .15 }, "Bloodthirster": { sh: 250 }, "Immortal Shieldbow": { sh: 520 }, "Essence Reaver": { sb: [130, 0, 0] }, "Trinity Force": { sb: [200, 0, 0] }, "Iceborn Gauntlet": { sb: [110, 0, 0], ehp: .03 }, "Lich Bane": { sb: [75, 45, 1] }, "Dusk and Dawn": { sb: [90, 10, 1], heal: 14, sbhit: 1 },
    "Black Cleaver": { sa: 24 }, "Eclipse": { sh: 420 }, "Spear of Shojin": { ah: 22, aba: .09 }, "Sundered Sky": { sh: 420, pa: [60, 40] }, "Death's Dance": { ep: .16, em: .06, sh: 120 }, "Sterak's Gage": { adb: 45, shp: .6, ls0: 1 }, "Maw of Malmortius": { shm: 520 }, "Guardian Angel": { ehp: .2 }, "Overlord's Bloodmail": { hpad: 2.5, adx: .05 }, "Endless Hunger": { ahad: .12 },
    "Titanic Hydra": { ohhp: 1.1, oncehp: 6 }, "Ravenous Hydra": { pa: [0, 55], aoe: .05 }, "Profane Hydra": { pa: [0, 70], aoe: .04 }, "Stridebreaker": { pa: [0, 55], aoe: .05 }, "Hullbreaker": { ohbase: 22 }, "Experimental Hexplate": { asx: 12, uh: 30 }, "Manamune": { ad: 24, ohp: 18, pa: [45, 4] }, "Voltaic Cyclosword": { cur1: 10, leth: 6 }, "Opportunity": { leth: 6 }, "Hubris": { ad: 14 }, "Axiom Arc": { uh: 25 }, "Bastionbreaker": { tr: 60 }, "Umbral Glaive": { once: [80, 0, 0] }, "Youmuu's Ghostblade": {}, "Edge of Night": { ehp: .06 }, "Serylda's Grudge": {}, "Serpent's Fang": {}, "Chempunk Chainsword": {}, "Mercurial Scimitar": { ehp: .03 }, "Mortal Reminder": {}, "Phantom Dancer": {},
    "Rabadon's Deathcap": { apx: .3 }, "Shadowflame": { ama: .08 }, "Stormsurge": { once: [150, 15, 0] }, "Luden's Echo": { once: [185, 14, 0], aoe: .05 }, "Blackfire Torch": { burnf: [19, 2.6], apx: .055, aoe: .04 }, "Liandry's Torment": { burn: 1.8, aba: .04, aoe: .04 }, "Malignance": { uh: 24, onceu: [200, 17, 0], sm0: 8, aoe: .03 }, "Horizon Focus": { aba: .01 }, "Cosmic Drive": {}, "Riftmaker": { amp: .06, hpap: 2, ov: 6 }, "Actualizer": { aba: .08, ah: 12 }, "Void Staff": {}, "Cryptbloom": {}, "Bloodletter's Curse": { sm: 24 }, "Archangel's Staff": { ap: 16, sh: 230 }, "Rod of Ages": { hp: 100, ap: 30, heal: 8 }, "Zhonya's Hourglass": { ehp: .14 }, "Banshee's Veil": { ehp: .06 }, "Rylai's Crystal Scepter": { aba: .03, ehp: .03 }, "Morellonomicon": {}, "Hextech Gunblade": { once: [215, 30, 0] }, "Hextech Rocketbelt": { once: [125, 10, 0], ehp: .02 }, "Imperial Mandate": { amp: .02 },
    "Sunfire Aegis": { im: [22, 1] }, "Hollow Radiance": { im: [20, 1] }, "Unending Despair": { im: [8, .35], heal: 16 }, "Heartsteel": { hp: 260, oncehp: 7, o70: 1 }, "Warmog's Armor": { hpx: .12 }, "Jak'Sho, The Protean": { res: .22 }, "Spirit Visage": { healx: .25 }, "Kaenic Rookern": { shmp: .16 }, "Force of Nature": { mr: 40 }, "Frozen Heart": { aaRed: .2 }, "Randuin's Omen": { critRed: .3, ehp: .02 }, "Thornmail": { thorns: 1 }, "Dead Man's Plate": { oh0: 1, ms: 6 }, "Abyssal Mask": { mamp: .12 }, "Winter's Approach": { hp: 130, sh: 220 }, "Protoplasm Harness": { sh: 520 }, "Locket of the Iron Solari": { sh: 330 }, "Knight's Vow": { heal: 10 }, "Zeke's Convergence": {}, "Bandlepipes": {}
  };
  const BOOTS = { "Berserker's Greaves": { as: 25 }, "Sorcerer's Shoes": { mpf: 12 }, "Plated Steelcaps": { ar: 25, aaRed: .1 }, "Mercury's Treads": { mr: 20, ten: 30 }, "Ionian Boots of Lucidity": { ah: 10 }, "Boots of Swiftness": { ms: 8 }, "Gluttonous Greaves": { ov: 4 } };
  const UT = ["antiheal","stasis","spellshield","antiCC","qss","antiShield","antiDive","antiKite"];
  const cache = new Map(); let sd = 7; const rnd = () => (sd = sd * 48271 % 2147483647) / 2147483647;
  /* one item as plain numbers: the stat line plus its effect */
  function item(n){
    let o = cache.get(n); if (o) return o; o = { n };
    if (BOOTS[n]) Object.assign(o, BOOTS[n]);
    else {
      for (const m of ((A.itemMeta[n] && A.itemMeta[n].s) || "").matchAll(/(\d+)(%?) ((?:Base )?[A-Z][a-z]+(?: (?:and )?[A-Z][a-z]+)*)/g)) {
        const k = m[3]; if (k === "Armor Penetration") o.apen = (o.apen || 0) + +m[1]; else if (k === "Magic Penetration") { if (m[2]) o.mpen = (o.mpen || 0) + +m[1]; else o.mpf = (o.mpf || 0) + +m[1]; } else if (SK[k]) o[SK[k]] = (o[SK[k]] || 0) + +m[1];
      }
      const f = FXI[n] || {}; for (const k in f) o[k] = typeof f[k] === "number" && typeof o[k] === "number" ? o[k] + f[k] : f[k];
    }
    o.add = ["ad","ap","crit","cd","as","hp","ar","mr","ah","leth","mpf","ls","ov","ms","ten","hsp","mana","asx","uh","aoe","heal","sh","shm","sa","sm","aaRed","critRed","cdr"].filter(q => o[q]); o.mul = ["ehp","ep","em","amp","aba","aaa","ama","apx"].filter(q => o[q]);
    o.grow = !!(o.hpad || o.hpap || o.ahad || o.shp); o.hits = ["oh","ohap","ohp","cur","k3","ohhp","ohbase","sb","burn","burnf","im","pa","mh","tr","cur1","once","onceu","oncehp"].some(q => o[q]);
    const x = (typeof ITEMX !== "undefined" && ITEMX[n]) || {}; o.ut = UT.map((t, i) => x[t] ? [i, x[t]] : 0).filter(Boolean); o.ah1 = !!x.antiheal; o.nudge = (FIX && FIX[n] || 0) * .018;
    o.stick = n === "Stridebreaker" || n === "Iceborn Gauntlet" || n === "Serylda's Grudge"; o.notDmg = !(o.ad || o.ap || o.as || o.crit); o.panic = n === "Zhonya's Hourglass" || n === "Banshee's Veil" || n === "Guardian Angel"; o.gp = n === "Lord Dominik's Regards" || n === "Mortal Reminder";
    o.id = Math.floor(rnd() * 2 ** 24) * 2 ** 25 + Math.floor(rnd() * 2 ** 25); /* a set of items is told apart by the sum of these, which is far quicker than joining names */
    cache.set(n, o); return o;
  }
  const ADG = { M: 2.9, A: 2.8, S: 3.6, F: 4.1, T: 3.5, G: 2.8, B: 3, E: 2.9 }, grow = l => (l - 1) * (.7025 + .0175 * (l - 1));
  const base = (c, l) => { const b = A.base[c.id], k = KIT[c.n], g = grow(l); return { hp: b[0] + b[1] * g, ar: b[2] + b[3] * g, mr: b[4] + b[5] * g, ad: b[6] + (ADG[k.k] || 3) * g, as: b[7], asg: b[8] * g, rng: b[9] }; };
  /* totals for a champion wearing these items */
  function totals(c, l, items){
    const b = base(c, l), k = KIT[c.n], s = { ad: 0, ap: 0, crit: 0, cd: 0, as: 0, hp: 0, ar: 0, mr: 0, ah: 0, leth: 0, apen: 0, mpen: 0, mpf: 0, ls: 0, ov: 0, ms: 0, ten: 0, hsp: 0, mana: 0, asx: 0, uh: 0, aoe: 0, heal: 0, sh: 0, shm: 0, ehp: 1, ep: 1, em: 1, amp: 1, aba: 1, aaa: 1, ama: 1, sa: 0, sm: 0, apx: 1, aaRed: 0, critRed: 0, healx: 1, cdr: 0, hpx: 0, res: 0, shmp: 0, m3: 0, m5: 0, stick: false, rngx: false, big: false, grow: false, HP: 0, AR: 0, MR: 0, AD: 0, AS: 0, bad: 0, over: 0, critMul: 0, baseAD: 0, rng: 0, melee: false, fx: [] };
    let pA = 1, pM = 1;
    for (const n of items) { const o = item(n); s.fx.push(o);
      for (const q of o.add) s[q] += o[q]; if (o.mana >= 300) { s.m3++; if (o.mana >= 500) s.m5++; } if (o.stick) s.stick = true; if (o.rng) s.rngx = true; if (o.giant) s.big = true; if (o.grow) s.grow = true;
      if (o.apen) pA *= 1 - o.apen / 100; if (o.mpen) pM *= 1 - o.mpen / 100;
      for (const q of o.mul) s[q] *= 1 + o[q];
      if (o.healx) s.healx += o.healx; if (o.adb) s.ad += b.ad * o.adb / 100; if (o.hpx) s.hpx = o.hpx; if (o.res) s.res = o.res; if (o.shmp) s.shmp = o.shmp; }
    if (s.hpx) s.hp *= 1 + s.hpx;
    if (s.grow) for (const o of s.fx) { if (!o.grow) continue; if (o.hpad) s.ad += s.hp * o.hpad / 100; if (o.hpap) s.ap += s.hp * o.hpap / 100; if (o.ahad) s.ah += s.ad * o.ahad; if (o.shp) s.sh += s.hp * o.shp * .8; }
    s.bad = s.ad; s.ap *= s.apx; s.apen = 1 - pA; s.mpen = 1 - pM; s.HP = b.hp + s.hp;
    s.AR = b.ar + s.ar; s.MR = b.mr + s.mr; if (s.res) { s.AR += s.ar * s.res; s.MR += s.mr * s.res; }
    s.AD = b.ad + s.ad; if (c.n === "Yasuo" || c.n === "Yone") s.crit *= 2; if (c.n === "Tryndamere") s.crit += 30; if (c.n === "Senna") s.crit += 30;
    s.over = Math.max(0, s.crit - 100); s.crit = Math.min(100, s.crit); if (c.n === "Yasuo" || c.n === "Yone") s.AD += s.over * .4;
    s.critMul = (c.n === "Yasuo" || c.n === "Yone" ? 1.6 : 1.75) + s.cd / 100; s.baseAD = b.ad; s.rng = b.rng; s.melee = b.rng < 350;
    s.AS = Math.min(2.5, b.as * (1 + (b.asg + s.as + s.asx + k.as * .7 + (k.u > .6 ? 15 : 5)) / 100)); if (c.n === "Jhin") { s.AD *= 1 + .004 * s.crit + .0025 * s.as; s.AS = .7; }
    return s;
  }
  const WIN = { S: 4.5, G: 6, B: 9, A: 9, M: 9, F: 9, T: 10, E: 8 };
  const cut = r => r >= 0 ? 100 / (100 + r) : 1;
  /* damage over a normal fight. Most of it is the same against everyone, so that half is worked out once per set of items (hitter) and each enemy only adds their health and resists (damage) */
  function hitter(c, s, l, up = 1){
    const k = KIT[c.n], T = WIN[k.k], lv = Math.max(0, Math.min(1, (l - 3) / 13)), bs = .45 + .55 * lv;
    const hits = s.AS * T * Math.min(1, k.u * up), rot = 1 + T * .8 / (k.cd * (1 - s.cdr) * 100 / (100 + s.ah)), casts = rot * 2.6, ult = l < 6 ? 0 : 1 + s.uh / 400;
    const cm = 1 + s.crit / 100 * (s.critMul - 1);
    let aa = hits * s.AD * cm * s.aaa, ohp = 0, ohm = hits * (k.oh[0] * bs + k.oh[1] / 100 * s.ap), per = k.oh[2] / 100, ab = (k.r[0] * bs + k.r[1] / 100 * s.AD + k.r[2] / 100 * s.ap) * rot, hpd = k.hp / 100 * bs * rot;
    const uB = (k.ul[0] * bs + k.ul[1] / 100 * s.AD + k.ul[2] / 100 * s.ap) * ult;
    if (k.c) ab *= 1 + (cm - 1) * k.c;
    const abHits = k.n * rot; let on = hits + abHits, mag = 0, phy = 0, tru = 0, ohx = 1, phyH = 0, burn0 = 0, burnH = 0; for (const o of s.fx) if (o.ohx) ohx = o.ohx;
    const rg = s.melee ? 1 : .68; let sbDone = false;
    for (const o of s.fx) { if (!o.hits) continue;
      if (o.oh) mag += o.oh * on * ohx; if (o.ohap) mag += o.ohap / 100 * s.ap * on * ohx; if (o.ohp) phy += o.ohp * on; if (o.cur) phyH += o.cur / 100 * (s.melee ? 1.1 : .75) * .55 * on * ohx;
      if (o.k3) phy += o.k3 * bs * (s.melee ? 1.15 : .92) * on / 3 * 1.2; if (o.ohhp) phy += o.ohhp / 100 * (s.melee ? 1 : .5) * s.HP * on; if (o.ohbase) phy += o.ohbase / 100 * s.baseAD * on;
      if (o.sb && !sbDone) { sbDone = true; const n = Math.min(rot * 2, hits * .7, T / 1.9), v = o.sb[0] / 100 * s.baseAD + o.sb[1] / 100 * s.ap; if (o.sb[2]) mag += v * n; else phy += v * n; if (o.sbhit) ohm += n * (k.oh[0] * bs + k.oh[1] / 100 * s.ap); }
      if (o.burn) burnH += o.burn / 100 * Math.min(T, 8); if (o.burnf) burn0 += (o.burnf[0] + o.burnf[1] / 100 * s.ap) * Math.min(T, 8); if (o.im) mag += (o.im[0] + o.im[1] / 100 * s.hp) * T * .8 * 1.25;
      if (o.pa) phy += (o.pa[0] + o.pa[1] / 100 * s.AD) * Math.max(1, T / 8) * (s.melee ? 1 : .6); if (o.mh) phyH += o.mh / 100 * rg * T / 6; if (o.tr) tru += o.tr * bs * rot; if (o.cur1) phyH += o.cur1 / 100 * rg * .6 * T / 5;
      if (o.once) { mag += o.once[0] * bs + o.once[1] / 100 * s.ap; } if (o.onceu && l >= 6) mag += o.onceu[0] * bs + o.onceu[1] / 100 * s.ap; if (o.oncehp) phy += o.oncehp / 100 * s.HP * (o.o70 ? .55 : 1);
    }
    ohp += per * (1 + s.ap / 1500) * on; /* kits that hit for a share of health */
    ab *= s.aba;
    const ty = k.t, split = (x) => ty === "p" ? [x, 0, 0] : ty === "m" ? [0, x, 0] : ty === "t" ? [x * .5, 0, x * .5] : [x * .55, x * .45, 0];
    const [a1, a2, a3] = split(ab + uB * s.aba), [h1, h2, h3] = split(hpd);
    return { s, T, aa, ohp, ohm, mag, phy, tru, phyH, burn0, burnH, a1, a2, a3, h1, h2, h3, ad: ty === "p" || ty === "x", trueOn: c.n === "Vayne" || c.n === "Fiora" || c.n === "Camille", giant: s.big };
  }
  function damage(h, e){
    const s = h.s, { T, aa, ohm, tru, trueOn } = h, last = Math.max(.6, Math.min(1.3, e.HP / 3300)); /* a burn needs a target that lives long enough to feel it */
    const mag = h.mag + (h.burn0 + h.burnH * e.HP) * last, phy = h.phy + h.phyH * e.HP, p1 = h.a1 + h.h1 * e.HP, m1 = h.a2 + h.h2 * e.HP, t1 = h.a3 + h.h3 * e.HP, hpT = h.ohp * e.HP;
    const armor = Math.max(0, e.AR * (1 - s.sa / 100) * (1 - s.apen) - s.leth), mres = Math.max(0, e.MR * (1 - s.sm / 100) * (1 - s.mpen) - s.mpf);
    const P = cut(armor), M = cut(mres), giant = 1 + (h.giant ? .15 * Math.min(1, e.bhp / 1500) : 0);
    const dP = (aa + phy + p1 + (trueOn || !h.ad ? 0 : hpT)) * P, dM = (ohm + mag + m1 + (trueOn || h.ad ? 0 : hpT)) * M * s.ama, dT = tru + t1 + (trueOn ? hpT : 0);
    return { all: (dP + dM + dT) * s.amp * giant, aa: aa * P, T };
  }
  /* one enemy as this game will see them: their usual items, their health, armor, magic resist and the kind of damage they deal */
  function foeAt(f, l, n, real){
    /* their real items (during a match) come first, parts included; their usual items fill the gold they haven't spent yet at this stage */
    let its = [...f.core, ...f.lt].slice(0, n), bt = f.b, own = [];
    if (real && real.length) { own = real.filter(x => !BOOTS[x] && A.itemMeta[x]); its = [...own]; let left = n * 2900 - own.reduce((t, x) => t + gold(x), 0); for (const x of [...f.core, ...f.lt]) { if (left < 1700) break; if (own.includes(x)) continue; its.push(x); left -= gold(x); } bt = real.find(x => BOOTS[x]) || bt; }
    const s = totals(f, l, bt && n ? [...its, bt] : its), k = KIT[f.n];
    const dummy = { HP: 2600, AR: 90, MR: 60, bhp: 800 }, aad = k.u * s.AS * s.AD * 8, d = damage(hitter(f, s, l), dummy).all;
    let mg = f.dt === "AP" ? .88 : f.dt === "Mix" ? .5 : .1;
    if (own.length >= 2) { const g = t => own.reduce((v, x) => v + (t(item(x)) ? gold(x) : 0), 0), ap = g(o => o.ap), ad = g(o => o.ad || o.crit || o.leth); if (ap >= 2500 && ap > ad * 2) mg = Math.max(mg, .8); else if (ad >= 2500 && ad > ap * 2) mg = Math.min(mg, .15); } /* an AP Varus or an AD Kai'Sa shows in what they spend on */
    return { f, HP: s.HP + s.sh * .5, AR: s.AR, MR: s.MR, bhp: s.hp, dps: d / WIN[k.k], mg, aaS: Math.min(.85, aad / Math.max(1, d)), crit: s.crit, rng: s.rng, pen: s.leth * .6 + s.apen * 70, mpen: s.mpf + s.mpen * 60, k: k.k };
  }
  const STAGE = [[8, 1, 1], [12, 3, 2], [17, 5, 4]]; /* level, your items, their items: early, mid, late */
  const utm = new Float64Array(UT.length);
  const KW = { M: .8, S: .86, G: .86, A: .78, B: .56, F: .5, T: .22, E: .5 };
  /* how much healing an item brings, read from its stat line (life steal, omnivamp, heal power) plus the ones that heal by effect. 1 = a Bloodthirster. Starter items don't count */
  const HEALFX = { "Sundered Sky": .7, "Spirit Visage": .6, "Moonstone Renewer": .9, "Echoes of Helia": .8, "Redemption": .3, "Death's Dance": .3, "Unending Despair": .4, "Dusk and Dawn": .3, "Endless Hunger": .2 }, SHIELDFX = { "Locket of the Iron Solari": 1, "Sterak's Gage": .8, "Immortal Shieldbow": .8, "Maw of Malmortius": .5, "Kaenic Rookern": .4, "Eclipse": .5, "Archangel's Staff": .5, "Protoplasm Harness": .2, "Bloodthirster": .3, "Whispering Circlet": .3 };
  const healOf = (n, f) => { const o = item(n); if (BOOTS[n] || gold(n) < 600) return 0; return (o.ls || 0) / 15 + (o.ov || 0) / 9 + (f && !(f.f || []).includes("heal") && !HEALFX[n] ? 0 : (o.hsp || 0) / 14) + (HEALFX[n] || 0); };
  const shieldOf = (n, f) => (SHIELDFX[n] || 0) + (f && (f.f || []).includes("shield") ? (item(n).hsp || 0) / 14 : 0);
  /* items that cut healing, finished or as the cheap part */
  const AH_ALL = ["Chempunk Chainsword","Morellonomicon","Thornmail","Mortal Reminder","Executioner's Calling","Oblivion Orb","Bramble Vest"];
  function ctx(me, foes, opt = {}){
    const tags = {}, live = opt.live || {}, ahThem = foes.length ? foes.filter(f => (live[f.id] || []).some(n => AH_ALL.includes(n))).length / foes.length : 0; /* how many of them cut your healing */
    /* healing they've actually bought counts toward anti-heal, on top of what their champions do */
    for (const f of foes) { let h = 0, sh = 0; for (const x of live[f.id] || []) { h += healOf(x, f); sh += shieldOf(x, f); } if (h) tags.antiheal = (tags.antiheal || 0) + .6 * Math.min(2.4, h); if (sh) tags.antiShield = (tags.antiShield || 0) + .6 * Math.min(2, sh); } for (const f of foes) { const seen = new Set(); for (const [t, w] of f.an || []) { tags[t] = (tags[t] || 0) + w; seen.add(t); } if ((f.f || []).includes("heal") && !seen.has("antiheal")) tags.antiheal = (tags.antiheal || 0) + .7; if ((f.f || []).includes("shield") && !seen.has("antiShield")) tags.antiShield = (tags.antiShield || 0) + .4; if ((f.f || []).includes("cc") && !seen.has("antiCC")) tags.antiCC = (tags.antiCC || 0) + .4; }
    const dive = foes.filter(f => (f.f || []).includes("dive") || ((f.f || []).includes("burst") && (f.f || []).includes("stealth"))).length;
    const al = opt.team || [], gap = 4 - al.length, /* teammates you haven't added yet: assume the usual carry and one caster */
      need = { pro: al.some(c => KIT[c.n] && (KIT[c.n].k === "M")) || (gap > 0 && me.r !== "Bot" && !al.some(c => c.r === "Bot")), apA: al.filter(c => KIT[c.n] && ["G","B","S","A"].includes(KIT[c.n].k) && c.dt === "AP").length + (gap > 1 ? 1 : 0), carry: al.find(c => KIT[c.n] && KIT[c.n].k === "M") };
    const front = al.some(c => (c.f || []).includes("tank")), peel = al.filter(c => KIT[c.n] && KIT[c.n].k === "E").length, apT = al.filter(c => c.dt === "AP").length;
    /* a teammate who usually buys anti-heal covers some of it for you */
    const teamAH = al.some(c => { const b = c.r !== "Support" && typeof BLD !== "undefined" && BLD && BLD.c && BLD.c[c.n] && BLD.c[c.n].b[0]; return b && [...b.core, ...(b.lt || [])].slice(0, 3).some(n => ANTIHEAL.includes(n)); });
    if (teamAH && tags.antiheal) tags.antiheal *= .75;
    /* your lane opponent is the one you fight most before the first big fights: they count double early and half again more mid-game */
    const opp = opt.opp && foes.includes(opt.opp) ? opt.opp : null, OW = [2, 1.5, 1];
    return { me, foes, tags, ahThem, dive, adA: al.filter(c => c.dt === "AD").length, front, peel, apT, teamAH, team: al, need, opt, opp, st: STAGE.map(([l, n, e], i) => ({ l, n, foes: foes.map(f => ({ ...foeAt(f, l, e, live[f.id]), ow: (f === opp ? OW[i] : 1) * ((opt.fw || {})[f.id] || 1) })) })) }; /* fw: an enemy who is ahead (more gold in items) weighs more, one who is behind less */
  }
  /* what their team throws at you, the same for every build: worked out once per stage */
  function incoming(foes){
    let P = 0, M = 0, aaP = 0, cr = 0, pen = 0, mp = 0, tot = 0; for (const e of foes) { const x = e.dps * (e.ow || 1); tot += x; M += x * e.mg; P += x * (1 - e.mg); aaP += x * e.aaS; cr += x * (e.crit / 100) * e.aaS * .45; pen += x * e.pen; mp += x * e.mpen; }
    tot = tot || 1; return { P: P / tot, M: M / tot, aaP: aaP / tot, cr: cr / tot, pen: pen / tot, mp: mp / tot };
  }
  function score(X, names, stage, detail){
    const { me } = X, k = kitOf(me), S = X.st[stage], s = totals(me, S.l, names), n = S.foes.length || 1;
    if (X.pure && !detail) { let g = 0; const h = hitter(me, s, S.l, 1); for (const e of S.foes) g += Math.log(damage(h, e).all / e.HP + .02); return g / n + Math.log(1 + s.aoe * Math.min(1, n / 4)) + (names.filter(x => item(x).crit).length === 1 ? -.06 : 0); } /* damage paths look at damage and nothing else */
    let w = KW[k.k] - (["M","G","S","A"].includes(k.k) ? Math.min(.14, .045 * Math.max(0, X.dive - 1)) - (X.front ? .03 : 0) : 0) + (k.k === "T" && me.r !== "Support" ? .08 : 0);
    /* your team: nobody up front means a fighter or tank has to last longer; someone protecting you means you can lean into damage */
    if (X.team && X.team.length) { if ((k.k === "F" || k.k === "T") && !X.front) w -= .06; if (["M","G","S","A","B"].includes(k.k) && X.peel) w += .05; }
    const burst = k.k === "S" || k.k === "G", rgd = S.rgd != null ? S.rgd : (S.rgd = S.foes.filter(e => e.rng >= 400).length), up = s.melee ? 1 - .055 * rgd + Math.min(.12, s.ms * .011) + (s.stick ? .05 : 0) : 1; let sum = 0, log = 0, dTot = 0, aaS = 0;
    const h = hitter(me, s, S.l, up); let W = 0; for (const e of S.foes) { const d = damage(h, e), f = d.all / e.HP, tanky = e.k === "T", ow = e.ow || 1; W += ow; dTot += d.all; aaS += d.aa; const wt = burst ? (tanky ? .3 : 1) : 1; sum += ow * wt * Math.min(f, burst ? 1.6 : 9); log += ow * Math.log(f + .02); }
    W = W || 1; const multi = 1 + s.aoe * Math.min(1, n / 4), kill = (burst ? sum / W : Math.exp(log / W)) * multi, T = WIN[k.k];
    /* staying alive against what this team deals */
    const { P, M, aaP, cr, pen, mp } = S.in || (S.in = incoming(S.foes));
    const red = (1 - s.aaRed * aaP) * (1 - s.critRed * cr);
    const dealt = dTot / n, own = (s.ls / 100 * aaS / n + s.ov / 100 * dealt * .8 + k.h * .13 * dealt * (1 + s.hsp / 100)) * s.healx * (k.k === "M" || k.k === "A" ? .8 : 1), heal = s.heal * T * s.healx + own;
    const shm = s.shm + (s.shmp || 0) * s.HP, taken = P * cut(Math.max(0, s.AR - pen)) / s.ep + M * cut(Math.max(0, s.MR - mp)) / s.em;
    const pool = s.HP + (s.sh * (.5 + .5 * S.l / 18)) * s.healx + heal * (1 - .4 * (X.ahThem || 0)) + shm * M, live = pool / (taken * red) * s.ehp;
    const uw = X.uw || (X.uw = UT.map(t => X.tags[t] ? Math.min(X.tags[t], 2.4) * (t === "antiheal" ? .036 * Math.max(0, 1 - .5 / X.tags[t]) : t === "qss" ? .08 : .02) : 0));
    let u = 0, ahs = 0; utm.fill(0); for (const o of s.fx) { if (o.ah1) ahs++; for (const [i, v] of o.ut) if (v > utm[i]) utm[i] = v; } for (let i = 0; i < uw.length; i++) if (uw[i]) u += utm[i] * uw[i];
    if (X.tags.antiheal && ahs > 1) u -= .05;
    u += Math.min(s.ah, 110) * (k.k === "T" || k.k === "E" ? .0018 : .0006) + Math.min(s.ms, 18) * (k.k === "M" ? .0015 : .0026) + (s.ten ? Math.min(1, s.ten / 30) * Math.min(X.tags.antiCC || 0, 3) * .012 : 0);
    if (s.rngx && k.k === "M") u += .02;
    if (s.sa && X.adA) u += .018 * Math.min(3, X.adA); /* armor shred helps every teammate who deals physical damage */
    if (X.peel && (k.k === "M" || k.k === "F")) u += .012 * Math.min(3, names.filter(x => item(x).as).length); /* an enchanter on your team makes attack speed worth more */
    if (X.apT >= 2) for (const o of s.fx) if (o.mamp) u += .03; /* magic shred helps the casters on your team */
    { const tanks = S.foes.filter(e => e.k === "T").length; if (tanks >= 2 && (k.k === "G" || k.k === "B" || k.k === "S")) { for (const x of names) { if (x === "Stormsurge" || x === "Shadowflame") u -= .035 * tanks; if (x === "Liandry's Torment" || x === "Bloodletter's Curse") u += .035 * tanks; } } } /* burst items fall off against tanks; burn and shred don't */
    for (const o of s.fx) u += o.nudge + (X.nud && X.nud[o.n] || 0); /* a small nudge from real results: items that win more, or less, than their stats explain */
    if (A.base[me.id][10] && (k.k === "G" || k.k === "B") && S.n > 1 && !s.m3) u -= .16;
    if (k.k === "G" && s.m5 > 1) u -= .05; /* one mana item is enough */
    if (k.k === "T" || k.k === "E") { for (const o of s.fx) { if (o.mamp) u += .036 * Math.min(3, X.need.apA + (me.dt === "AP" ? 1 : 0)); if (o.n === "Locket of the Iron Solari") u += .07; if (o.n === "Knight's Vow" && X.need.pro) u += .07; if (o.n === "Zeke's Convergence") u += me.r === "Support" ? .08 : .02; if (o.n === "Bandlepipes") u += me.r === "Support" && (me.f || []).includes("cc") ? .08 : 0; if (o.thorns && aaP > .35) u += .02 + .03 * aaP; } }
    const v = w * Math.log(kill + .001) + (1 - w) * Math.log(live / 3000) + u;
    return detail ? { v, kill, live, s, dps: dTot / n / T, aps: s.AS } : v;
  }
  /* what support players buy to make other people stronger: scored on their own scale */
  const AURA = { "Ardent Censer": X => X.need.pro ? .34 : .08, "Staff of Flowing Water": X => .08 + .1 * Math.min(3, X.need.apA), "Moonstone Renewer": X => .2, "Echoes of Helia": X => .18, "Redemption": X => .15 + .015 * X.foes.filter(f => (f.f || []).includes("ranged")).length, "Dawncore": X => .17, "Mikael's Blessing": X => .06 + .075 * Math.min(4, X.tags.antiCC || 0), "Locket of the Iron Solari": X => Math.min(.3, .14 + .05 * Math.min(4, X.tags.stasis || 0) + .02 * X.dive), "Knight's Vow": X => (X.need.pro ? .12 : .04) + .035 * X.dive, "Shurelya's Battlesong": X => .14 + .03 * Math.min(3, X.tags.antiKite || 0) + .02 * X.dive, "Imperial Mandate": X => (X.me.f || []).includes("cc") ? .16 : .04, "Whispering Circlet": X => .15, "Zeke's Convergence": X => .08, "Bandlepipes": X => (X.me.f || []).includes("cc") ? .12 : .02 };
  /* an enchanter outside the support role has nobody to shield all game, so they're judged as the mage they are there */
  const asMage = new Map(), kitOf = me => { const k = KIT[me.n]; if (k.k !== "E" || !me.home || me.r === "Support") return k; if (!asMage.has(me.n)) asMage.set(me.n, { ...k, k: "G" }); return asMage.get(me.n); };
  const ONHIT = ["Statikk Shiv","Kraken Slayer","Guinsoo's Rageblade","Runaan's Hurricane","Wit's End","Blade of The Ruined King","Terminus"], LIFE = { M: ["Immortal Shieldbow","Guardian Angel","Bloodthirster","Maw of Malmortius","Mercurial Scimitar"], G: ["Zhonya's Hourglass","Banshee's Veil","Rod of Ages","Seraph's Embrace"] };
  const ANTIHEAL = ["Chempunk Chainsword","Morellonomicon","Thornmail","Mortal Reminder"];
  const legal = (set, n) => !set.includes(n) && !GATE.unique(set, n) && !EXCL.some(g => g.includes(n) && set.some(h => g.includes(h))) && !(LIFELINE.includes(n) && set.some(h => LIFELINE.includes(h)));
  const RANGED_NO = ["Stridebreaker","Titanic Hydra","Ravenous Hydra","Sundered Sky","Heartsteel","Profane Hydra","Iceborn Gauntlet"], MELEE_NO = ["Runaan's Hurricane","Hexoptics C44","Horizon Focus"];
  const SUP = ["Locket of the Iron Solari","Knight's Vow","Zeke's Convergence","Bandlepipes","Redemption","Mikael's Blessing","Moonstone Renewer","Echoes of Helia","Dawncore","Ardent Censer","Staff of Flowing Water","Shurelya's Battlesong","Whispering Circlet","Imperial Mandate"];
  const M_SAFE = ["Guardian Angel","Immortal Shieldbow","Bloodthirster","Maw of Malmortius","Mercurial Scimitar"]; /* no Edge of Night: it is lethality, an assassin's defence, not a marksman's */
  const SITU = ["Winter's Approach","Actualizer","Serpent's Fang","Umbral Glaive","Protoplasm Harness","Youmuu's Ghostblade"];
  /* a marksman whose ranked paths are never crit (Kai'Sa, Kog'Maw, Varus, Ezreal): crit stacking isn't their build, whatever the sheet says */
  const noCrit = me => { if (kitOf(me).k !== "M" || typeof buildsOf !== "function" || !byId[me.id]) return false; const l = buildsOf(byId[me.id]).filter(b => b.n); return !!l.length && !l.some(b => { const s = [...b.core, ...(b.lt || [])]; return s.includes("Infinity Edge") || s.filter(n => item(n).crit).length >= 3; }); };
  function pool(me, style, wide, X){
    if (wide) return Object.keys(A.itemMeta).filter(n => { const ml = A.base[me.id][9] < 350; return !BOOTS[n] && GATE.available(n) && !GATE.fits(me, n, { pure: 1 }) && FXI[n] && gold(n) >= 2350 && !SUP.includes(n) && !["Winter's Approach","Serpent's Fang","Youmuu's Ghostblade"].includes(n) && !(ml ? MELEE_NO : RANGED_NO).includes(n) && style(n, item(n)); });
    const k = kitOf(me), sup = me.r === "Support" && (k.k === "T" || k.k === "E"), melee = A.base[me.id][9] < 350;
    /* on-hit and attack-speed items only for champions who live on their basic attacks, unless ranked players build them on this champion anyway */
    const nc = noCrit(me), lowAA = (k.as || 0) < 15 && k.u < .85 || k.u < .5, ranked = typeof buildsOf === "function" && byId[me.id] ? new Set(buildsOf(byId[me.id]).filter(b => b.n).flatMap(b => [...b.core, ...(b.lt || [])])) : new Set();
    return Object.keys(A.itemMeta).filter(n => { const g = gold(n), o = item(n); if (g < (sup ? 2100 : 2350) || BOOTS[n] || !GATE.available(n) || GATE.fits(me, n)) return false; if (lowAA && ONHIT.includes(n) && !ranked.has(n)) return false; if (sup && (g > 2800 || ![...SUP, "Frozen Heart","Thornmail","Randuin's Omen","Abyssal Mask","Hollow Radiance","Sunfire Aegis","Unending Despair","Iceborn Gauntlet"].includes(n))) return false;
      const magesup = me.r === "Support" && !sup && n === "Imperial Mandate" && me.dt === "AP"; /* a mage support can still help the team with its marks */
      if (!sup && SUP.includes(n) && !magesup) return false; if (SITU.includes(n) && !me.core.includes(n) && !(n === "Serpent's Fang" && X && (X.tags.antiShield || 0) >= 2.5 && me.core.some(x => item(x).leth))) return false; if (!melee && RANGED_NO.includes(n)) return false; if (melee && MELEE_NO.includes(n)) return false;
      if (!FXI[n] && !AURA[n]) return false; if (n === "Riftmaker" && k.k === "G" && !me.core.includes(n) && !me.lt.includes(n)) return false; if (me.r === "Support" && !sup && g > 3300) return false;
      const mix = me.dt === "Mix" || k.t === "x" || (me.n === "Katarina"), apUser = me.dt === "AP", critUser = k.k === "M" || k.c >= .35;
      if (!mix && apUser && !o.ap && (o.ad || o.crit || o.leth || o.ls)) return false; if (!mix && !apUser && o.ap && !(o.ad && o.as)) return false;
      if (o.crit && !critUser && !me.core.some(x => item(x).crit)) return false;
      if (k.k === "G" && (o.ad || o.as) && !me.core.some(x => item(x).ad || item(x).as)) return false;
      if (k.k === "T" && n === "Sterak's Gage" && !me.core.includes(n)) return false;
      if (nc && o.crit && !ranked.has(n) && n !== "Immortal Shieldbow" && !(n === "Mortal Reminder" && X && (X.tags.antiheal || 0) >= 1.6)) return false; /* their pen is Terminus or Serylda's; Mortal Reminder only for its anti-heal */
      /* each class keeps to its own kind of item, unless ranked players build it on this champion anyway */
      if (k.k === "M" && !(o.crit || o.as && !o.hp || ONHIT.includes(n) || M_SAFE.includes(n) || ranked.has(n) || (o.ap && (mix || apUser)))) return false; /* marksmen: crit, attack speed and their own lifelines */
      if ((k.k === "G" || k.k === "B") && !o.ap && !ranked.has(n)) return false; /* casters: ability power, not tank items */
      if (k.k === "F" && ["Edge of Night","Banshee's Veil"].includes(n) && !ranked.has(n)) return false; /* fighters: no assassin or caster defence */
      if (k.k === "T" && (o.ad || (o.ap && !o.hp)) && !me.core.some(x => item(x).ad && o.ad) && !(o.ap && me.core.some(x => item(x).ap))) return false;
      if (k.k === "E" && ["Zeke's Convergence","Bandlepipes","Unending Despair","Abyssal Mask","Hollow Radiance","Sunfire Aegis","Frozen Heart","Thornmail","Randuin's Omen","Iceborn Gauntlet"].includes(n) && !me.core.includes(n)) return false;
      const apC = o.ap || 0, adC = (o.ad || 0) + (o.crit || 0) + (o.leth || 0) + (o.as || 0), kAP = k.r[2] + k.ul[2] * .5 + k.oh[1], kAD = k.r[1] + k.u * 160 + k.ul[1] * .3;
      if (apC && !adC && kAP < 60) return false; if (adC && !apC && kAD < 70) return false;
      return style ? style(n, o) : true; });
  }
  /* power at each stage of the game, for a list in buying order: your first item at level 8 against their first items, your first
     three at level 12, everything at level 17. A first item that costs a lot comes late, so its early score pays for the wait, and
     so does a heavy first three. Weights: early .2, mid .35, late .45 (the late game still decides most fights, but a build that
     is weak until item four loses the games it should win) */
  const STW = [.2, .35, .45], STW_SWIFT = [.28, .44, .28]; /* Swiftplay is faster and ends around 25 minutes: the first three items are most of the game */
  function staged(X, ord, boots){
    const g3 = ord.slice(0, 3).reduce((t, n) => t + gold(n), 0);
    const s0 = score(X, ord.slice(0, 1), 0) - Math.max(0, gold(ord[0]) - 3000) / 6000;
    const s1 = score(X, [...ord.slice(0, 3), boots].filter(Boolean), 1) - Math.max(0, g3 - 9000) / 15000;
    let adj = 0; for (let i = 0; i < Math.min(3, ord.length); i++) adj += posAdj(X, ord[i], i); /* the slot rules: damage spike first, defence and penetration later */
    const W = typeof swift === "function" && swift() ? STW_SWIFT : STW; return W[0] * s0 + W[1] * s1 + W[2] * score(X, [...ord, boots].filter(Boolean), 2) + .5 * adj;
  }
  /* the set rules: what a finished build of this champion needs, whatever the numbers say */
  function rules(X, wide){
    const k = kitOf(X.me);
    const defOK = set => { if (wide) return true; let d = 0; for (const n of set) { const o = item(n); if (o.notDmg || o.panic) d++; } return k.k === "T" || k.k === "E" ? true : k.k === "F" || k.k === "B" ? d <= 3 : d <= 1; };
    const lethOK = set => { const q = set.filter(n => item(n).leth >= 10).length; return q !== 1 || set.some(n => ["Profane Hydra","Serylda's Grudge","Voltaic Cyclosword"].includes(n)) || k.k === "F"; };
    const nc = noCrit(X.me), penOK = set => { if (nc) return true; const pen = set.filter(n => ["Lord Dominik's Regards","Mortal Reminder"].includes(n)); return !pen.length || set.filter(n => item(n).crit && !pen.includes(n)).length >= 2; };
    const critOK = set => { const c = set.filter(n => item(n).crit).length; return !set.includes("Infinity Edge") || c >= 2 || set.length < 3; };
    /* a team built on healing needs anti-heal from someone: if no teammate brings it, a finished set without it loses out */
    const ahNeed = !wide && (X.tags.antiheal || 0) >= 2.5 && !X.teamAH, ahOK = set => !ahNeed || set.some(n => ANTIHEAL.includes(n));
    /* three or more divers or assassins: a carry keeps one item that keeps them alive */
    const life = !wide && X.dive >= 3 && LIFE[k.k], lifeOK = set => !life || set.some(n => life.includes(n));
    /* no magic resist against a team with almost no magic damage, and no armor against one with almost no physical */
    /* the set rules, as one penalty on a finished set (also used to compare finalists) */
    const rulePen = set => (penOK(set) ? 0 : .25) + (critOK(set) ? 0 : .25) + (lethOK(set) ? 0 : .22) + (ahOK(set) ? 0 : .25) + (lifeOK(set) ? 0 : .2);
    return { defOK, lethOK, penOK, critOK, ahOK, lifeOK, rulePen };
  }
  /* search: grow the best builds one item at a time, in buying order, each judged at the stage it is bought in (staged) */
  function solve(X, opt = {}){
    const { me } = X, k = kitOf(me), P = opt.items || pool(me, opt.style, opt.wide, X), slots = opt.room || itemRoom(me.r, me.b || me.b === undefined), sup = me.r === "Support" && k.k === "E", stage = 2;
    const boots = opt.boots ? [opt.boots] : me.b === "" ? [""] : bootsFor(X);
    const poor = me.r === "Support" && !sup && !opt.wide;
    const val = (set, b) => { const nm = b ? [...set, b] : set; let v = score(X, nm, stage); if (poor) for (const n of set) v -= Math.max(0, gold(n) - 2500) / 6000; if (sup) { v *= .25; for (const n of set) if (AURA[n]) v += AURA[n](X); const s = totals(me, 14, set); v += Math.min(s.hsp, 60) * .004 + Math.min(s.ah, 90) * .0022; } return v; };
    const { defOK, lethOK, penOK, critOK, ahOK, lifeOK, rulePen } = rules(X, opt.wide);
    const inc = incoming(X.st[2].foes), waste = n => { const o = item(n); if (o.ad || o.ap || o.as || o.crit || o.leth) return false; return o.mr && !o.ar && inc.M < .2 || o.ar && !o.mr && inc.P < .2; };
    /* boots barely change which items win, so search with the likeliest pair and try the others on the finished sets */
    let best = null; const all = [], tr = boots.length > 1 ? boots.map(b => ({ b, v: val(me.core.filter(n => P.includes(n)), b) })).sort((p, q) => q.v - p.v).map(x => x.b) : boots;
    for (const b of tr.slice(0, 1)) {
      const keep = (opt.keep || []).filter(n => A.itemMeta[n] && !BOOTS[n]).slice(0, slots); let beam = [{ set: keep, v: 0 }]; /* keep: items the set must start with */
      for (let i = keep.length; i < slots; i++) {
        const next = new Map();
        for (const x of beam) for (const n of P) { if (!legal(x.set, n) || opt.ban && opt.ban.includes(n) || !opt.wide && waste(n)) continue; const set = [...x.set, n]; if (!defOK(set) || !opt.strict && GATE.setFits(me, set, keep)) continue; /* the kept items (a path's core, what you own) set the profile */
          const key = set[0] + "|" + set.slice(1, 3).sort().join() + "|" + set.slice(3).sort().join(); /* order matters for the first three items, not after */
          const v = (sup || opt.flat ? val(set, b) : staged(X, set, b) + (poor ? val(set, b) - score(X, [...set, b].filter(Boolean), 2) : 0)) - (i >= 3 ? (penOK(set) ? 0 : .25) + (critOK(set) ? 0 : .25) : 0) - (i === slots - 1 && !lethOK(set) ? .22 : 0) - (i === slots - 1 && !ahOK(set) ? .25 : 0) - (i === slots - 1 && !lifeOK(set) ? .2 : 0); const o = next.get(key); if (!o || o.v < v) next.set(key, { set, v }); }
        beam = [...next.values()].sort((p, q) => q.v - p.v).slice(0, opt.beam || 11);
      }
      for (const x of beam) { const v0 = tr.length > 1 ? val(x.set, b) : 0; for (const b2 of tr) all.push(b2 === b ? { ...x, boots: b } : { set: x.set, v: x.v - v0 + val(x.set, b2), boots: b2 }); } /* boots: judged late, where they matter */
    }
    all.sort((p, q) => q.v - p.v); best = all[0]; if (!best) return null;
    if (!sup && !opt.flat && !opt.wide) {
      /* the step-by-step search can commit to a first item too soon: the old whole-build search gets a say, and each finalist is
         tried with every first item and every second and third, keeping the order with the most power across the stages */
      const flat = solve(X, { ...opt, flat: 1, beam: 6 }), kk = Math.min(3, (opt.keep || []).length), fin = [...all.slice(0, 4), ...(flat ? flat.all.slice(0, 3) : [])];
      let top = null;
      for (const x of fin) { const head = x.set.slice(0, kk), rest = x.set.slice(kk), P2 = rulePen(x.set);
        const tries = kk >= 3 ? [x.set] : []; if (kk < 3) for (const a of rest) for (const b2 of rest) for (const c of rest) { if (a === b2 || a === c || b2 === c) continue; const h = [...head, a, b2, c].slice(0, 3); tries.push([...h, ...x.set.filter(n => !h.includes(n))]); }
        for (const t of tries) { const v = staged(X, t, x.boots) - P2; if (!top || v > top.v) top = { set: t, boots: x.boots, v }; } }
      if (top) best = { ...best, set: top.set, boots: top.boots, v: top.v };
    }
    /* the first three stay in the order the search found best for early and mid game; the finishers are ordered for the late game */
    best.judge = (o, b) => staged(X, o, b) - rulePen(o); /* power across the stages, minus the set rules: how finalists are compared */
    return { ...best, order: sup || opt.flat ? order(X, best.set, best.boots, sup) : order(X, best.set, best.boots, sup, best.set.slice(0, Math.max(3, (opt.keep || []).length))), all };
  }
  /* the third path: attack speed and damage, or for spell champions ability power and magic pen. Nothing that makes you tougher */
  const PURE = { speed: ["Guinsoo's Rageblade","Kraken Slayer","Stormrazor","Yun Tal Wildarrows","Statikk Shiv","Runaan's Hurricane","Phantom Dancer","Rapid Firecannon","Navori Flickerblade","Fiendhunter Bolts","Infinity Edge","Lord Dominik's Regards","The Collector","Hexoptics C44"],
    apspeed: ["Nashor's Tooth","Guinsoo's Rageblade","Statikk Shiv","Rabadon's Deathcap","Shadowflame","Void Staff"], burst: ["Rabadon's Deathcap","Shadowflame","Void Staff","Stormsurge","Luden's Echo","Horizon Focus","Lich Bane","Malignance"] };
  const isAS = n => item(n).as > 0;
  function pure(foes, me, kind, beam = 12, team){
    const X = ctx(me, foes, team ? { team } : undefined); X.pure = 1; const L = PURE[kind], need = kind === "speed" ? 3 : kind === "apspeed" ? 2 : 0;
    const R = solve(X, { wide: 1, style: n => L.includes(n), boots: kind === "burst" ? "Sorcerer's Shoes" : "Berserker's Greaves", beam }); if (!R) return null;
    const ok = R.all.find(x => x.set.filter(isAS).length >= need) || R.all[0]; let o = order(X, ok.set, ok.boots);
    if (need) { const i = o.findIndex(isAS); if (i > 0) o = [o[i], ...o.slice(0, i), ...o.slice(i + 1)]; } /* speed comes first */
    return { X, set: ok.set, boots: ok.boots, order: o };
  }
  function bootsFor(X){
    const { me } = X, k = kitOf(me), o = new Set(me.b ? [me.b] : []), def = new Set();
    if (!["M","G"].includes(k.k) && !(k.k === "S" && k.t === "m") || (X.tags.antiCC || 0) >= (k.k === "M" ? 4 : 3.2) && (k.k !== "M" || incoming(X.st[1].foes).M >= .55)) { def.add("Mercury's Treads"); if (k.k !== "M" && k.k !== "G") def.add("Plated Steelcaps"); }
    if (k.k === "E") { def.delete("Plated Steelcaps"); if ((X.tags.antiCC || 0) < 3) def.delete("Mercury's Treads"); }
    /* when ranked players agree on this champion's boots (Ezreal's Ionian, Teemo's Swiftness), those stay, and only the defensive pair this game calls for can replace them */
    const rb = typeof buildsOf === "function" && byId[me.id] ? buildsOf(byId[me.id]).filter(b => b.n && b.b).map(b => b.b) : [], top = rb.length ? [...new Set(rb)].map(b => [b, rb.filter(x => x === b).length]).sort((p, q) => q[1] - p[1])[0] : null;
    if (top && top[1] / rb.length >= .6 && A.itemMeta[top[0]]) return [top[0], ...[...def].filter(n => n !== top[0])].filter(n => A.itemMeta[n]);
    if (rb.length) return [...new Set([...rb, ...def])].filter(n => A.itemMeta[n]); /* ranked players split between two pairs: those two, plus the defensive pair */
    if (k.k === "M" || k.k === "A") o.add("Berserker's Greaves"); if (k.k === "G" || k.k === "B" || (k.k === "S" && k.t === "m")) o.add("Sorcerer's Shoes"); for (const n of def) o.add(n); if (["E","T","G","S"].includes(k.k)) o.add("Ionian Boots of Lucidity");
    return [...o].filter(n => A.itemMeta[n]);
  }
  /* buying order: the item that helps most right now comes first. Defence waits unless you are the front line */
  /* the slot rules: what a slot in the buying order wants, on top of the raw numbers. Used by order() and by the staged search */
  const manaUser = me => [...GATE.rankedOf(me).all].some(n => A.itemMeta[n] && (item(n).mana || 0) >= 300);
  function posAdj(X, n, i, sup){
    const o = item(n), k = kitOf(X.me); let v = 0;
    /* against a team built on healing, anti-heal is finished as your second or third item, not your fifth */
    const ahNow = (X.tags.antiheal || 0) >= 2 && ANTIHEAL.includes(n) && (i === 1 || i === 2); if (ahNow) v += .15;
    const pen = o.apen || o.mpen || n === "Black Cleaver"; if (pen && i < 1 && n !== "Black Cleaver" && n !== "Terminus") v -= .25; else if (pen && i < 3 && n !== "Black Cleaver" && n !== "Terminus" && !ahNow) v -= .09; if (["Infinity Edge","Rabadon's Deathcap","Lord Dominik's Regards","Mortal Reminder"].includes(n) && i < 1) v -= .3; if (["Guardian Angel","Zhonya's Hourglass","Banshee's Veil","Mercurial Scimitar"].includes(n) && i < 2) v -= .2; if (["Edge of Night","Immortal Shieldbow","Maw of Malmortius","Death's Dance"].includes(n) && i < 1) v -= k.k === "F" ? .12 : .15; if ((o.mana || 0) >= 300 && i < 1 && manaUser(X.me)) v += .2; /* a mana item first, for champions whose ranked builds rush one (Ezreal's Manamune) */
    /* your first item is a damage item unless you're the tank or the enchanter: pure defence and anti-heal wait (anti-heal's cheap part comes at the first back) */
    if (k.k !== "T" && k.k !== "E" && !sup) { const dmg = o.ad || o.ap || o.as || o.crit || o.leth; if (!dmg || ANTIHEAL.includes(n) || ["Frozen Heart","Kaenic Rookern","Force of Nature","Heartsteel","Warmog's Armor","Randuin's Omen","Spirit Visage"].includes(n)) v -= i < 1 ? .35 : i < 2 && !ahNow ? .12 : 0; }
    /* the early spike is a damage item: a first item that only keeps you alive waits until the core is online */
    if (i < 1 && k.k !== "T" && k.k !== "E" && !sup && (o.notDmg || o.panic || ["Immortal Shieldbow","Guardian Angel","Zhonya's Hourglass","Banshee's Veil","Edge of Night","Maw of Malmortius","Death's Dance","Sterak's Gage"].includes(n))) v -= .2;
    return v;
  }
  function order(X, set, boots, sup, head = []){
    const out = head.filter(n => set.includes(n)), left = set.filter(n => !out.includes(n)), k = kitOf(X.me);
    while (left.length) {
      const i = out.length, stage = i < 1 ? 0 : i < 3 ? 1 : 2; let best = null, bs = -1e9;
      for (const n of left) { const o = item(n); let v = sup && AURA[n] ? AURA[n](X) * (n === "Moonstone Renewer" || n === "Echoes of Helia" ? 1.4 : 1) : score(X, i ? [...out, n, boots].filter(Boolean) : [n], stage) * (3000 / gold(n)) ** .0; v -= (gold(n) - 2900) / 9000;
        v += posAdj(X, n, i, sup);
        if (v > bs) { bs = v; best = n; } }
      out.push(best); left.splice(left.indexOf(best), 1);
    }
    return tidyOrder(X, out);
  }
  /* a marksman finishes Infinity Edge by item 3 (item 4 when anti-heal had to come first): crit is what makes every later item work */
  function tidyOrder(X, list, lock = 0){ /* lock: how many items at the front are already bought and stay put */
    const out = [...list], ie = out.indexOf("Infinity Edge");
    /* damage before safety: with anti-heal already in the first three, Infinity Edge goes ahead of an item that only keeps you alive, unless the danger can't wait (X.rush) */
    if (kitOf(X.me).k === "M" && ie === 3 && lock < 3 && !X.rush && M_SAFE.includes(out[2]) && !item(out[2]).crit && out[2] !== "Bloodthirster") { [out[2], out[3]] = [out[3], out[2]]; return out; }
    /* armor pen third, or a danger that can't wait: Infinity Edge goes second, not fourth */
    if (kitOf(X.me).k === "M" && ie === 3 && lock < 2 && (["Lord Dominik's Regards","Mortal Reminder"].includes(out[2]) || X.rush && M_SAFE.includes(out[2]))) { [out[1], out[3]] = [out[3], out[1]]; return out; }
    if (kitOf(X.me).k === "M" && ie > 2) { const want = Math.max(lock, out.slice(0, 3).some(n => ANTIHEAL.includes(n)) ? 3 : 2); if (ie > want) { out.splice(ie, 1); out.splice(want, 0, "Infinity Edge"); } }
    return out;
  }
  /* what one item adds to the finished build, in plain numbers */
  function worth(X, set, boots, n){
    const a = score(X, [...set, boots].filter(Boolean), 2, true), b = score(X, [...set.filter(x => x !== n), boots].filter(Boolean), 2, true);
    return { dmg: Math.round((a.kill / b.kill - 1) * 100), live: Math.round((a.live / b.live - 1) * 100) };
  }
  /* side-by-side numbers for any list of items */
  const rate = (X, names) => score(X, names.filter(n => A.itemMeta[n] || BOOTS[n]), 2, true);
  return { rules, legal, bootsFor, healOf, shieldOf, ANTIHEAL, AH_ALL, STAGE, WIN, posAdj, staged, STW, MELEE_NO, RANGED_NO, SUP, AURA, kitOf, ctx, pure, PURE, isAS, solve, score, rate, worth, order, tidyOrder, item, totals, damage, foeAt, pool, base, FXI, incoming, clear: () => cache.clear() };
})();
function loadKits(j){ FIX = j.it || null; KIT = {}; for (const n in j.c) { const x = j.c[n]; KIT[n] = { k: x[0], u: x[1], r: x[2], t: x[3], cd: x[4], hp: x[5], ul: x[6], as: x[7], oh: x[8], n: x[9], c: x[10], h: x[11] }; } }
/* ===== The item gate =====
   Every item Rift recommends passes the same five checks, whichever list it lands in (Best for this game, Most winning, the
   champion page, swaps, the next buy):
     1. it exists in this patch's item data (assets/meta.json, read from Riot's Data Dragon for the patch Rift shows)
     2. it can be bought on Summoner's Rift this patch (meta o:0 marks an item Riot removed or took out of the store)
     3. it's a real upgrade on what is already chosen: not owned, not the same item grown (Muramana is Manamune), and, when the game
        is known, it adds damage, survival or a counter you need
     4. it doesn't break a uniqueness rule (one Last Whisper item, one Blight, one Hydra, one Spellblade, one Lifeline, one spell
        shield, one pair of boots...)
     5. it fits the champion's damage profile and role. Extreme mismatches are hard no's: ability power on an attack-damage
        champion and the reverse, ranged-only items on melee champions, support items off support, tank items with no damage on
        a carry, crit or lethality on a tank or enchanter, and lethality on a crit build (Edge of Night on a standard crit
        Caitlyn). The champion's own ranked builds are proof an item fits, so those are always allowed. The damage-only path
        (Logan's third path) is damage on purpose, so the class rules don't apply to it; damage type and range still do.
   Each check answers with a reason in plain words, or "" when the item passes. */
const GATE = (() => {
  const meta = n => (typeof A !== "undefined" && A && A.itemMeta && A.itemMeta[n]) || null;
  const exists = n => !!meta(n);
  const available = n => { const m = meta(n); return !!m && m.g > 0 && m.o !== 0; };
  const GROWN = { "Muramana": "Manamune", "Seraph's Embrace": "Archangel's Staff", "Fimbulwinter": "Winter's Approach" };
  const root = n => GROWN[n] || n, isBoots = n => /Boots|Greaves|Treads|Shoes|Steelcaps/.test(n);
  /* Riot's unique groups (EXCL holds the build engine's list), plus lifelines and the spell shields */
  const groups = () => [...EXCL, LIFELINE, ["Banshee's Veil","Edge of Night"], ["Mercurial Scimitar","Quicksilver Sash"], ["Archangel's Staff","Manamune","Winter's Approach"]];
  function unique(have, n){
    const r = root(n); if (have.some(h => root(h) === r)) return `${n} is already in the build`;
    if (isBoots(n) && have.some(h => h !== n && isBoots(h))) return "only one pair of boots";
    for (const g of groups()) if (g.includes(r)) { const h = have.find(x => root(x) !== r && g.includes(root(x))); if (h) return `can't be owned with ${h}`; }
    return "";
  }
  const st = n => CALC.item(n), crit = n => !!st(n).crit, lethOnly = n => { const o = st(n); return (o.leth || 0) >= 10 && !o.crit; };
  const dmg = o => !!(o.ad || o.ap || o.as || o.crit || o.leth);
  /* what ranked players build on this champion (any path with a ranked number), and which lethality items they mix into crit */
  const rk = new Map();
  function rankedOf(me){
    const c = byId[me.id] || me, k = c.n + "|" + (BLD ? BLD.p : ""); let x = rk.get(k); if (x) return x;
    const l = typeof buildsOf === "function" ? buildsOf(c).filter(b => b.n) : [], all = new Set(), mix = new Set();
    for (const b of l) { const s = [...b.core, ...(b.lt || [])]; s.forEach(n => all.add(n)); if (s.filter(crit).length >= 2) s.filter(lethOnly).forEach(n => mix.add(n)); }
    const paths = new Set(typeof buildsOf === "function" ? buildsOf(c).flatMap(b => [...b.core, ...(b.lt || [])]) : []); /* Rift's own paths too: a tanky Graves is a plan, not a mistake */
    x = { all, mix, paths }; rk.set(k, x); return x;
  }
  const kitK = me => { try { return CALC.kitOf(me).k; } catch (e) { return ({ marksman: "M", mage: "G", assassin: "S", fighter: "F", apfighter: "B", tank: "T", enchanter: "E" })[kindOf(me)] || "F"; } };
  const isMix = me => me.dt === "Mix" || me.n === "Katarina" || (KIT && KIT[me.n] && KIT[me.n].t === "x");
  const melee = me => !!(A && A.base && A.base[me.id] && A.base[me.id][9] < 350);
  /* check 5, one item on its own */
  /* only the real game rules on range: Runaan's bolts are ranged-only, and Hexoptics does nothing up close */
  const MELEE_HARD = ["Runaan's Hurricane","Hexoptics C44"], RANGED_HARD = [];
  function fits(me, n, opt = {}){
    if (isBoots(n)) return "";
    const o = st(n), R = rankedOf(me), k = kitK(me), sup = (me.r === "Support");
    if (R.all.has(n)) return ""; /* ranked players build it on this champion: it fits */
    if (!sup && CALC.SUP.includes(n) && !(n === "Imperial Mandate" && me.dt === "AP")) return `${n} is a support item`;
    if (melee(me) && MELEE_HARD.includes(n)) return `${n} only works for ranged champions`;
    if (!melee(me) && RANGED_HARD.includes(n)) return `${n} only works for melee champions`;
    if (!isMix(me) && me.dt === "AP" && !o.ap && (o.ad || o.crit || o.leth)) return `${n} is attack damage, and ${me.n} deals magic damage`;
    if (!isMix(me) && me.dt === "AD" && o.ap && !(o.ad && o.as)) return `${n} is ability power, and ${me.n} deals physical damage`;
    if (opt.pure) return ""; /* the damage-only path is damage on purpose, whoever plays it */
    if (["M","G","S","A"].includes(k) && !dmg(o) && !CALC.AURA[n] && !R.paths.has(n)) return `${n} is a tank item, and ${me.n} is a damage dealer`;
    if ((k === "T" || k === "E") && (o.crit || lethOnly(n)) && !(me.core || []).includes(n)) return `${n} is a carry item, and ${me.n} is a ${k === "T" ? "tank" : "support"}`;
    return "";
  }

  /* check 5, the whole set: a crit build keeps to crit. Lethality only joins it when ranked players mix it in on this champion */
  function setFits(me, set, anchor = []){
    const R = rankedOf(me), L = set.filter(lethOnly), anc = new Set(anchor), free = n => !anc.has(n) && !R.all.has(n);
    /* a lethality path (its first items are lethality) stays lethality: no crit stack on top of it */
    if (anchor.some(lethOnly) && anchor.filter(crit).length < 2 || L.length >= 2 && set.filter(crit).length < 2) { const C = set.filter(n => crit(n) && !(st(n).leth >= 10)); const bad = C.length >= 2 && C.find(free); return bad ? `${bad} is crit, and this is a lethality build` : ""; }
    /* a crit build keeps to crit: lethality only joins when ranked players mix it in on this champion */
    if (set.filter(crit).length >= 2) { const bad = L.find(n => !anc.has(n) && !R.mix.has(n)); return bad ? `${bad} is lethality, and this is a crit build` : ""; }
    /* a marksman with one stray lethality item */
    if (kitK(me) === "M" && L.length === 1 && free(L[0])) return `${L[0]} is lethality on a marksman build that isn't built around lethality`;
    return "";
  }

  /* checks 1-4 for one item against what's already chosen; check 5 for the item */
  function why(me, have, n, opt = {}){
    if (!exists(n)) return `${n} isn't in patch ${META.patch}'s items`;
    if (!available(n)) return `${n} can't be bought on Summoner's Rift in patch ${META.patch}`;
    return unique(have, n) || fits(me, n, opt);
  }
  const ok = (me, have, n, opt) => !why(me, have, n, opt);
  /* the whole list, in order. keep: items that stay whatever (you own them). X: the game, for the "adds something" check.
     Returns the list that passes and what was taken out, each with its reason */
  function check(me, list, opt = {}){
    const keep = new Set(opt.keep || []), out = [], dropped = [], have = [...(opt.have || [])].filter(Boolean);
    for (const n of list) { if (!n) continue; const w = keep.has(n) ? (exists(n) ? "" : why(me, [], n)) : why(me, [...have, ...out], n, opt); if (w) dropped.push({ n, why: w }); else out.push(n); }
    let bad = setFits(me, out, [...keep, ...(opt.anchor || [])]); while (bad) { const n = out.slice().reverse().find(x => !keep.has(x) && bad.startsWith(x)); if (!n) break; out.splice(out.indexOf(n), 1); dropped.push({ n, why: bad }); bad = setFits(me, out, [...keep, ...(opt.anchor || [])]); }
    if (opt.X && out.length >= 3) for (const n of out.slice()) { if (keep.has(n) || isBoots(n) || CALC.AURA[n] || st(n).ut.length) continue; const w = CALC.worth(opt.X, out, opt.boots || "", n); if (w.dmg <= 0 && w.live <= 0) { out.splice(out.indexOf(n), 1); dropped.push({ n, why: `${n} adds nothing to this build in this game` }); } }
    return { list: out, dropped };
  }
  return { exists, available, unique, fits, setFits, why, ok, check, root, rankedOf, clear: () => rk.clear() };
})();
/* ===== Best for this game =====
   A build worked out by CALC for the champion you play and the five you face. It ignores what's popular. It behaves like any other build
   (viewOf, upgradePath, copy, save, log), under the id "best". Runes come from the champion's closest ready-made path. */
/* one plain sentence on what each item is for */
const ITEM_WHY = {
  "Blade of The Ruined King": "Every hit takes a share of their current health, and heals you.", "Kraken Slayer": "Every third hit lands extra damage, and you attack fast enough to trigger it often.", "Guinsoo's Rageblade": "You attack faster the longer you keep hitting, and your bonus hit effects trigger more.", "Terminus": "Each hit makes you tougher and cuts into their armor and magic resist.", "Wit's End": "Attack speed and magic damage on every hit, with magic resist for their casters.", "Nashor's Tooth": "Attack speed for a champion who uses ability power, plus magic damage on every hit.",
  "Statikk Shiv": "Your hits jump to nearby enemies, so you clear waves fast and hurt groups.", "Stormrazor": "A strong first hit, with attack damage, speed and crit together.", "Rapid Firecannon": "Lets you start a fight from farther away.", "Runaan's Hurricane": "Your attacks hit two more enemies, which adds up when they stand together.", "Yun Tal Wildarrows": "A big burst of attack speed in fights, and crit that grows as you attack.", "Hexoptics C44": "Hits harder the farther away you stand.", "Navori Flickerblade": "Each attack brings your abilities back sooner.", "Phantom Dancer": "The most attack speed of any crit item, and you can walk through minions.", "Fiendhunter Bolts": "Your ultimate makes your next three attacks crit.",
  "Infinity Edge": "Makes every crit hit much harder, once you have crit from other items.", "The Collector": "Finishes off anyone left on low health.", "Bloodthirster": "Heals you as you attack and adds a shield when you're full.", "Immortal Shieldbow": "A big shield the moment you drop low.", "Essence Reaver": "Extra damage on the attack after each ability, and you never run out of mana.", "Trinity Force": "Extra damage on the attack after each ability, with speed and health.", "Iceborn Gauntlet": "Slows people when you hit them after an ability.", "Lich Bane": "A heavy magic hit on the attack after each ability.", "Dusk and Dawn": "Your attack after each ability hits twice and heals you.",
  "Black Cleaver": "Your hits shred armor, which helps every teammate who deals physical damage.", "Eclipse": "Two quick hits give you a shield.", "Spear of Shojin": "Your abilities come back sooner and hit harder the longer you fight.", "Sundered Sky": "Your first hit on each enemy crits and heals you.", "Death's Dance": "Spreads the damage you take over time, so a burst doesn't kill you.", "Sterak's Gage": "A big shield when you drop low, and more damage from your own health.", "Maw of Malmortius": "A shield against magic when you drop low.", "Guardian Angel": "Brings you back once if they manage to kill you.", "Overlord's Bloodmail": "Turns your health into attack damage.", "Endless Hunger": "Turns your attack damage into ability haste, and healing when you take someone down.",
  "Titanic Hydra": "Your hits deal more the more health you have.", "Ravenous Hydra": "Heals you from everything you hit and clears waves.", "Profane Hydra": "A slash around you that finishes combos on low targets.", "Stridebreaker": "A slow when you jump in, so they can't walk away.", "Hullbreaker": "Takes towers fast when you push alone.", "Experimental Hexplate": "Speeds you up for a few seconds after your ultimate.", "Manamune": "Grows with your mana into extra damage on every hit and ability.", "Voltaic Cyclosword": "Charges up a hit that takes a share of their health.", "Opportunity": "Armor pen for the start of a fight.", "Hubris": "Grows stronger with every kill you get.", "Axiom Arc": "Brings your ultimate back sooner after each kill.", "Bastionbreaker": "Adds true damage to your abilities, which no armor can block.", "Umbral Glaive": "Extra true damage when they can't see you coming, and it clears wards.", "Edge of Night": "Blocks one ability, so they can't start on you.", "Serylda's Grudge": "Cuts through armor, and slows anyone who is already low.", "Chempunk Chainsword": "Cuts their healing while you fight.", "Mercurial Scimitar": "Press it to break out of crowd control.", "Mortal Reminder": "Cuts through armor and cuts their healing.",
  "Rabadon's Deathcap": "Multiplies all the ability power you already have.", "Shadowflame": "Your magic damage crits enemies who are low on health.", "Stormsurge": "Extra lightning damage when you burst someone quickly.", "Luden's Echo": "A burst of extra damage on your first ability, and mana for lane.", "Blackfire Torch": "A burn on every ability, stronger the more enemies you hit.", "Liandry's Torment": "Burns a share of their health, so it stays strong on tanks.", "Malignance": "Your ultimate comes back sooner and burns the ground.", "Horizon Focus": "Shows you where they are when you hit from far away.", "Cosmic Drive": "Haste and move speed, so you cast more and stay out of reach.", "Riftmaker": "You deal more and heal more the longer you fight.", "Actualizer": "Spend more mana for stronger, faster spells.", "Void Staff": "Goes through a big part of their magic resist.", "Cryptbloom": "Goes through magic resist, and heals your team after a kill.", "Bloodletter's Curse": "Each spell shreds magic resist, which helps your team's other casters too.", "Archangel's Staff": "Grows into a lot of ability power, plus a shield when you're low.", "Rod of Ages": "Grows stronger for ten minutes and keeps healing you.", "Zhonya's Hourglass": "Press it to become untouchable for a moment.", "Banshee's Veil": "Blocks one ability, so they can't start on you.", "Rylai's Crystal Scepter": "Your abilities slow, so they can't get to you or away from you.", "Morellonomicon": "Cuts their healing with every ability.", "Hextech Gunblade": "A burst of magic damage and a slow you can press.", "Hextech Rocketbelt": "A short dash to land your combo or escape.", "Imperial Mandate": "Marks the people you slow or stun so your team hits them harder.",
  "Sunfire Aegis": "Burns everyone standing near you.", "Hollow Radiance": "Magic resist, and a burn for everyone near you.", "Unending Despair": "Drains everyone near you, so you heal while you stand in the fight.", "Heartsteel": "Gives you more health for good each time it charges up.", "Warmog's Armor": "A huge health bar that refills when you step out.", "Jak'Sho, The Protean": "Your armor and magic resist grow the longer you fight.", "Spirit Visage": "Magic resist, and all your healing gets stronger.", "Kaenic Rookern": "A large magic shield at the start of every fight.", "Force of Nature": "The best magic resist against repeated spells.", "Frozen Heart": "Slows the attack speed of everyone near you.", "Randuin's Omen": "Takes 30% off every crit, and can slow everyone near you.", "Thornmail": "Cuts the healing of anyone who attacks you.", "Dead Man's Plate": "Gets you to the fight faster.", "Abyssal Mask": "Enemies near you take more magic damage from your whole team.", "Winter's Approach": "Grows with your mana into health and a shield.", "Protoplasm Harness": "Extra health and healing when you drop low.",
  "Serpent's Fang": "Cuts the shields they rely on.", "Youmuu's Ghostblade": "Speed to reach someone before they can react.", "Lord Dominik's Regards": "Cuts through armor, and hits harder the more health they have.",
  "Locket of the Iron Solari": "A shield for your whole team when the burst comes.", "Knight's Vow": "Takes some of your carry's damage onto you and heals you for what they deal.", "Zeke's Convergence": "A slowing storm around you after your ultimate.", "Bandlepipes": "Your crowd control gives your teammates attack speed.", "Ardent Censer": "Your heals and shields give a carry attack speed.", "Staff of Flowing Water": "Your heals and shields give casters ability power and haste.", "Moonstone Renewer": "Your heals and shields bounce to a second teammate.", "Echoes of Helia": "Damage you deal comes back as healing for your team.", "Redemption": "A large heal you can drop on a fight, even from far away.", "Dawncore": "Makes every heal and shield bigger.", "Mikael's Blessing": "Press it to free a teammate from crowd control.", "Shurelya's Battlesong": "Speeds up your whole team to start or leave a fight.", "Whispering Circlet": "More mana turns into stronger heals and shields."
};
const bestCache = new Map();
/* a brand-new champion without a profile yet gets a plain one for its class, so the maths still works on patch day */
const KIT_DEF = { marksman: ["M",.8,[170,120,0],"p",8,0,[220,90,0],20,[0,0,0],0,0,0], mage: ["G",.1,[440,0,200],"m",7,0,[350,0,90],0,[0,0,0],0,0,0], assassin: ["S",.45,[400,250,0],"p",6,0,[280,150,0],10,[0,0,0],1,0,0], fighter: ["F",.65,[300,250,0],"p",8,0,[250,90,0],15,[0,0,0],1,0,.5], apfighter: ["B",.3,[400,0,170],"m",7,0,[300,0,80],0,[0,0,0],0,0,.5], tank: ["T",.4,[320,0,130],"m",9,2,[300,0,70],0,[0,0,0],0,0,0], enchanter: ["E",.15,[300,0,140],"m",8,0,[0,0,0],0,[0,0,0],0,0,0] };
function needKit(l){ for (const c of l) if (KIT && !KIT[c.n]) { const x = KIT_DEF[kindOf(c)] || KIT_DEF.fighter; KIT[c.n] = { k: x[0], u: x[1], r: x[2], t: x[3], cd: x[4], hp: x[5], ul: x[6], as: x[7], oh: x[8], n: x[9], c: x[10], h: x[11] }; } }
/* the enemy in your lane, only when Rift knows it (their lane is set, or it's their usual lane); a jungler has none */
function realOpp(me, foes){ const P = myPos(me); if (P === "Jungle") return null; if (game.lane && byId[game.lane] && foes.some(f => f.id === game.lane)) return foes.find(f => f.id === game.lane);
  return foes.find(f => game.pos[f.id] === P) || foes.find(f => !game.pos[f.id] && f.r === P && !foes.some(g => g !== f && game.pos[g.id] === P)) || null; }
/* two pictures of the same game. gameCtx: the teams only, what you'd plan in the loading screen. nowCtx: the same, with what the enemies have really bought and
   who is ahead (react.js). Every pick is planned on the first, which only changes with the teams and your own items, and then answers the second */
const gameCtx = (me, foes) => CALC.ctx(me, foes, { team: teamOf(me), opp: realOpp(me, foes) });
const nowCtx = (me, foes) => { const N = REACT.now(foes); if (!N) return (bestFor(me, foes) || {}).X || gameCtx(inSeat(me), foes); me = inSeat(me); const k = bestKey(me, foes) + "|now|" + N.k; if (!bestCache.has(k)) keepBest(k, CALC.ctx(me, foes, { team: teamOf(me), opp: realOpp(me, foes), live: N.m, fw: N.fw })); return bestCache.get(k); };
const keepBest = (k, v) => { if (bestCache.size > 120) bestCache.clear(); bestCache.set(k, v); return v; };
const bestKey = (me, foes) => teamKey(me, foes) + "|" + (mineNow(me) || []).join();
const teamKey = (me, foes) => { const o = realOpp(me, foes); return (swift() ? "s|" : "") + me.id + me.r + "|" + foes.map(f => f.id).join() + "|" + teamOf(me).map(f => f.id).sort().join() + "|" + (o ? o.id : ""); };
/* you bought something the plan didn't have: keep the rest of the plan as it was and leave out what your item makes least useful, so one odd buy doesn't shuffle everything */
function stickFill(me, X, have, order, boots, room){
  let l = [...have]; for (const n of order) if (!l.includes(n) && CALC.legal(l, n) && !GATE.unique(l, n)) l.push(n); const J = o => CALC.staged(X, o, boots) - CALC.rules(X).rulePen(o);
  while (l.length > room) { let b = null, bv = -1e9; for (let i = have.length; i < l.length; i++) { const o = l.filter((_, j) => j !== i), v = J(o); if (v > bv) { bv = v; b = o; } } if (!b) { break; } l = b; }
  return l.length === room ? { l, v: J(l), J } : null;
}
/* during a match (desktop): the finished items you already own stay in the build, and the rest is picked around them */
/* or, on any device, the items you've marked as bought in this game (game.have, kept with the game until it's cleared) */
const boughtNow = () => game.me && game.haveFor === game.me && Array.isArray(game.have) ? game.have.filter(n => typeof n === "string" && A && A.itemMeta[n]) : [];
const mineNow = me => typeof liveInv !== "undefined" && liveInv && liveInv.c === me.id ? liveInv.names.filter((n, i, l) => finished(n) && A.itemMeta[n] && l.indexOf(n) === i) : me && me.id === game.me && boughtNow().length ? boughtNow() : null;
/* what you start with. Swiftplay gives 1,400 gold and has Guardian's Orb, Blade and Hammer where ranked has Doran's items (they aren't in Riot's Summoner's Rift item list, so
   Rift names them without a price); what's left goes toward the first part of item one. Jungle pets and the support item stay */
const startOf = v => { const st = v.st || []; if (!swift()) return st; const c0 = v.core && v.core[0], part = c0 && [...new Set(compsOf(c0).flatMap(c => [c, ...compsOf(c)]))].filter(n => gold(n) >= 250 && gold(n) <= 450).sort((a, b) => gold(b) - gold(a))[0], keep = st.find(n => /Hatchling|Seedling|Pup|World Atlas/.test(n));
  return [keep || guardOf(v), part].filter(Boolean); };
const guardOf = v => { const st = v.st || [], k = KIT && KIT[v.n]; return v.dt === "AP" || st.includes("Doran's Ring") ? "Guardian's Orb" : st.some(n => /Doran's (Shield|Helm|Bow)/.test(n)) || !k || k.u >= .65 ? "Guardian's Hammer" : "Guardian's Blade"; };
/* ----- playing a champion away from their usual lane: the lane decides the slots, the starting items and the spells ----- */
const seats = new Map(), SUPQ = { tank: "Celestial Opposition", enchanter: "Dream Maker", mage: "Zaz'Zak's Realmspike", apfighter: "Zaz'Zak's Realmspike" };
function inSeat(c){
  if (!c || c.home || game.me !== c.id) return c; const p = myPos(c); if (p === c.r) return c;
  const k = c.id + p; if (!seats.has(k)) seats.set(k, { ...c, r: p, home: c.r, q: p === "Support" ? c.q || SUPQ[kindOf(c)] || "Bloodsong" : null }); return seats.get(k);
}
function seatView(c, v){
  if (!c.home) return v; const r = c.r, kd = kindOf(c), n = itemRoom(r, v.b) - v.core.length, all = [...v.lt, ...(v.or || [])], ap = c.dt === "AP", ml = !(c.f || []).includes("ranged");
  const lane = kd === "tank" ? "Doran's Shield" : ap ? "Doran's Ring" : "Doran's Blade";
  const st = r === "Support" ? ["World Atlas", "Health Potion"] : r === "Jungle" ? [kd === "tank" ? "Mosstomper Seedling" : ap || kd === "assassin" ? "Scorchclaw Pup" : "Gustwalker Hatchling", "Health Potion"] : c.home === "Support" || c.home === "Jungle" ? [lane, "Health Potion"] : v.st;
  const other = (v.ss || []).find(s => s !== "Flash" && s !== "Smite" && !(r === "Support" && s === "Teleport")), ss = r === "Jungle" ? ["Flash", "Smite"] : (v.ss || []).includes("Smite") || !other || ((r === "Top" || r === "Mid") && other === "Heal") ? ["Flash", r === "Support" ? (ml ? "Ignite" : "Exhaust") : r === "Bot" ? "Heal" : kd === "assassin" ? "Ignite" : "Teleport"] : v.ss;
  const lt = all.slice(0, n); return { ...v, r, home: c.home, q: c.q, st, ss, lt, or: all.slice(n), ...(v.fixed ? { fixed: [...v.core.slice(1), ...lt] } : {}) };
}
function typeOfSet(me, set){
  const c = { crit: 0, lethality: 0, onhit: 0, bruiser: 0, ap: 0, tank: 0, enchanter: 0 };
  for (const n of set) { const o = CALC.item(n); if (o.crit) c.crit++; if (o.leth) c.lethality++; if (["Blade of The Ruined King","Guinsoo's Rageblade","Terminus","Kraken Slayer","Wit's End"].includes(n)) c.onhit++; if (o.ad && o.hp) c.bruiser++; if (o.ap) c.ap++; if (!o.ad && !o.ap && !o.as && o.hp) c.tank++; if (o.hsp) c.enchanter += 1.2; }
  return Object.entries(c).sort((a, b) => b[1] - a[1])[0][0];
}
/* the item gate on a finished pick: anything that fails is taken out and the slot is filled again by the same search, without it */
function gateR(me, X, R, keep = []){
  for (let i = 0; i < 3 && R; i++) {
    const g = GATE.check(me, R.order, { keep, X, boots: R.boots }); if (!g.dropped.length) return { ...R, dropped: [...(R.dropped || [])] };
    const ban = [...new Set([...(R.ban || []), ...g.dropped.map(d => d.n)])], Rn = CALC.solve(X, { keep: g.list, ban, boots: R.boots || undefined });
    const dropped = [...(R.dropped || []), ...g.dropped];
    if (!Rn) return { ...R, set: g.list, order: g.list, ban, dropped };
    R = { ...Rn, order: [...g.list, ...CALC.order(X, Rn.set, Rn.boots).filter(n => !g.list.includes(n))], ban, dropped };
  }
  return R;
}
function bestFor(me, foes){
  if (!KIT || !A || !A.base || !foes.length || [me, ...foes].some(c => !A.base[c.id])) return null; me = inSeat(me); needKit([me, ...foes, ...teamOf(me)]);
  const k = bestKey(me, foes); if (bestCache.has(k)) return bestCache.get(k); if (bestHold) return null;
  let out = null;
  try {
    const X = gameCtx(me, foes); let R = CALC.solve(X);
    /* the search can miss a set the champion's own paths already have, so those get a say too */
    /* compared on power at every stage (CALC.staged), in the order each would be bought */
    if (R && CALC.kitOf(me).k !== "E") { let top = CALC.staged(X, R.order, R.boots); for (const b of buildsOf(me)) { const set = [...b.core, ...b.lt].slice(0, R.set.length); if (set.length < R.set.length || set.some(n => !GATE.ok(me, set.filter(x => x !== n), n))) continue; const o = CALC.order(X, set, b.b, false, set.slice(0, 3)), v = CALC.staged(X, o, b.b); if (v > top + .02) { top = v; R = { set, boots: b.b, order: o }; } } }
    /* the champion's own first item: what ranked players rush on this champion gets first claim on slot one, unless another item is clearly better here */
    const E = CALC.kitOf(me).k === "E";
    if (R) { const firsts = [...new Set(buildsOf(me).filter(b => b.n).map(b => b.core[0]))].filter(f => A.itemMeta[f]);
      if (firsts.length && !firsts.includes(R.order[0])) { const sc = r => E ? r.v : CALC.staged(X, r.order, r.boots), top = sc(R); let alt = null, av = -1e9, af = null;
        for (const f of firsts) { const Ra0 = R.set.includes(f) && !E ? R : CALC.solve(X, { keep: [f] }); if (!Ra0) continue; const Ra = { ...Ra0, order: [f, ...Ra0.order.filter(n => n !== f)] }, v = sc(Ra); if (v > av) { av = v; alt = Ra; af = f; } }
        if (alt && top - av < .15) R = { ...alt, order: [af, ...CALC.order(X, alt.set, alt.boots).filter(n => n !== af)] }; } }
    if (R && !E) {
      /* a few champions are built around one item whatever the game: it stays. So does Rabadon's for a mage whose ranked build has it early */
      const rab = CALC.kitOf(me).k === "G" && buildsOf(me).some(b => b.n && b.core.slice(0, 3).includes("Rabadon's Deathcap")) ? ["Rabadon's Deathcap"] : [];
      const sig = [...(({ Ezreal: ["Manamune"], Kassadin: ["Rod of Ages"] })[me.n] || []), ...rab], miss = sig.filter(n => A.itemMeta[n] && !R.set.includes(n));
      if (miss.length) { const f0 = R.order[0], Rs = CALC.solve(X, { keep: [...new Set([f0, ...sig])] }); if (Rs) R = { ...Rs, order: [f0, ...CALC.order(X, Rs.set, Rs.boots).filter(n => n !== f0)] }; }
      /* Sunfire Aegis and Hollow Radiance are the same burn: armor against a physical team, magic resist against a magic one */
      const inc = CALC.incoming ? CALC.incoming(X.st[1].foes) : null, sw = { "Sunfire Aegis": "Hollow Radiance", "Hollow Radiance": "Sunfire Aegis" };
      if (inc) for (const [a, b] of Object.entries(sw)) { const i = R.order.indexOf(a); if (i < 0 || R.set.includes(b) || !A.itemMeta[b]) continue; if (a === "Sunfire Aegis" ? inc.M >= .6 : inc.P >= .65) { R = { ...R, set: R.set.map(n => n === a ? b : n), order: R.order.map(n => n === a ? b : n) }; break; } } }
    /* the plan passes the item gate on its own first. Then what you own leads: buying what the plan said to buy never changes the rest of it */
    if (R) R = gateR(me, X, R);
    if (R) { const own = mineNow(me) || [], have = own.filter(n => !BOOTSN.test(n)), hb = own.find(n => BOOTSN.test(n)), odd = have.some(n => !R.set.includes(n));
      if (odd) { const Rk = CALC.solve(X, { keep: have, ...(hb ? { boots: hb } : {}) }); if (Rk) { const Ro = { ...Rk, order: [...have, ...CALC.order(X, Rk.set, Rk.boots).filter(n => !have.includes(n))] }, st = E ? null : stickFill(me, X, have, R.order, hb || R.boots, Rk.set.length); R = st && st.v > st.J(Ro.order) - .04 ? { ...R, set: st.l, order: st.l, boots: hb || R.boots } : Ro; R = gateR(me, X, R, own); } }
      else if (have.length) R = { ...R, order: [...have, ...R.order.filter(n => !have.includes(n))] };
      if (hb) R = { ...R, boots: hb }; R = { ...R, order: CALC.tidyOrder(X, R.order, R.order.filter(n => own.includes(n)).length) }; }
    if (R) {
      const l = buildsOf(me), ty = CALC.kitOf(me).k === "E" ? "enchanter" : typeOfSet(me, R.set), near = l.filter(b => !b.pure || b.pure === "burst").map(b => ({ b, s: [...b.core, ...b.lt].filter(n => R.set.includes(n)).length + (b.type === ty ? 1.6 : 0) + (b.n ? .3 : 0) })).sort((p, q) => q.s - p.s)[0].b;
      const b = { ...near, id: "best", label: "Best for this game", type: ty, core: R.order.slice(0, 3), lt: R.order.slice(3), or: [], b: R.boots || "", calc: 1, from: near.label, own: 0, n: undefined, pure: undefined, fun: undefined };
      const v = { ...me, core: b.core, lt: b.lt, or: [], k: b.k, p: b.p, t: b.t, sp: b.sp, sh: b.sh, s: b.s, ss: b.ss, st: b.st, b: b.b, q: b.q || me.q, bid: "best", blabel: b.label, btype: ty, bown: false, fixed: R.order.slice(1) };
      v.sit = sitFor(me, { ...v, bid: near.id }).filter(([, n]) => !R.set.includes(n)); b.view = seatView(me, v); out = { b, X, set: R.set, boots: R.boots };
    }
  } catch (e) { out = null; }
  return keepBest(k, out);
}
/* the damage-only path, re-picked for this enemy team from its own short list of items */
function pureView(me, foes, b){
  me = inSeat(me);
  const k = bestKey(me, foes) + "|" + b.id; if (bestCache.has(k)) return bestCache.get(k);
  let v = viewOf(byId[me.id], b);
  if (b.keep) v = { ...v, fixed: [...b.core.slice(1), ...b.lt], sit: [], pure: b.pure }; /* items and order chosen by hand stay as they are */
  else try { const R = CALC.pure(foes, me, b.pure, 12, teamOf(me)); if (R) v = { ...v, b: R.boots || v.b, core: R.order.slice(0, 3), lt: R.order.slice(3), or: [], fixed: R.order.slice(1), sit: [], pure: b.pure }; } catch (e) {}
  v = seatView(me, v); bestCache.set(k, v); return v;
}
const gameViewOf = (me, foes, b) => withSwaps(reactView(me, foes, threatView(me, foes, gameViewRaw(me, foes, b)))); /* threat.js: later items reordered for what their team brings. react.js: then for what they've really bought */
/* a ready-made path in a real game: its first three items stay (they are what the path is), and Rift picks the rest for who you play with and against. What you buy
   leads; as long as it's on the path, nothing else on it moves */
function tailorView(me, foes, b){
  me = inSeat(me); const k = bestKey(me, foes) + "|t|" + b.id; if (bestCache.has(k)) return bestCache.get(k); let v = tailorBase(me, foes, b);
  try {
    /* items you own lead. From the live feed: the ones this path has, or that Rift told you to buy on it; anything else goes through the swap question */
    const has = [...v.core, ...v.lt], feed = liveInv && liveInv.c === me.id, all = me.id === game.me ? (feed ? mineNow(me) || [] : boughtNow()) : [], own = all.filter(n => !BOOTSN.test(n) && (!feed || has.includes(n) || REACT.told(me.id, foes, b.id).has(n))), hb = all.find(n => BOOTSN.test(n)), bt = hb || v.b;
    if (own.length || hb) { const X = (bestFor(me, foes) || {}).X || gameCtx(me, foes); let o = own.every(n => has.includes(n)) ? [...own, ...has.filter(n => !own.includes(n))] : (stickFill(me, X, own, has, bt, Math.max(has.length, own.length)) || { l: [...own, ...has.filter(n => !own.includes(n))].slice(0, has.length) }).l;
      o = GATE.check(me, o, { keep: [...own, ...has], X, boots: bt }).list; if (o.length < has.length) for (const n of [...v.or || [], ...((FILL || {})[kindOf(me)] || [])]) if (o.length < has.length && GATE.ok(me, o, n)) o.push(n);
      v = { ...v, core: o.slice(0, 3), lt: o.slice(3), fixed: o.slice(1), b: bt, sit: (v.sit || []).filter(([, n]) => !o.includes(n)) }; }
  } catch (e) {}
  return keepBest(k, v);
}
function tailorBase(me, foes, b){
  const k = teamKey(me, foes) + "|t|" + b.id; if (bestCache.has(k)) return bestCache.get(k); let v = seatView(me, viewOf(byId[me.id], b));
  try {
    const keep = v.core.slice(0, 3).filter((n, i, l) => GATE.ok(me, l.slice(0, i), n)), X = CALC.ctx({ ...me, core: v.core, lt: v.lt, b: v.b }, foes, { team: teamOf(me) }), ban = b.type === "onhit" ? Object.keys(A.itemMeta).filter(n => CALC.item(n).crit && ![...b.core, ...(b.lt || []), ...(b.or || [])].includes(n)) : undefined, R = CALC.solve(X, { keep, boots: v.b || undefined, ban }); /* an on-hit path stays on-hit */
    if (R && R.set.length > keep.length) { let o = [...keep, ...CALC.order(X, R.set, R.boots).filter(n => !keep.includes(n))]; const was = new Set([...v.core, ...v.lt]);
      { const Rg = gateR(me, X, { ...R, order: o }, keep); o = [...keep, ...Rg.order.filter(n => !keep.includes(n))]; }
      v = { ...v, core: o.slice(0, 3), lt: o.slice(3), or: [...v.lt, ...(v.or || [])].filter(n => !o.includes(n)).slice(0, 3), b: R.boots || v.b, fixed: o.slice(1), sit: (v.sit || []).filter(([, n]) => !o.includes(n)), tailored: o.filter(n => !was.has(n)) }; }
  } catch (e) {}
  return keepBest(k, v);
}
const gameViewRaw = (me, foes, b) => b.view || (b.pure && foes.length && KIT && A && A.base ? pureView(me, foes, b) : foes.length && KIT && A && A.base && !b.fun ? tailorView(me, foes, b) : seatView(inSeat(me), viewOf(byId[me.id], b)));
/* every path scored against this team with the same math */
function pathScores(me, foes){
  me = inSeat(me);
  const N = REACT.now(foes), k = bestKey(me, foes) + "|scores|" + (N ? N.k : ""); if (bestCache.has(k)) return bestCache.get(k);
  const best = bestFor(me, foes); if (!best) return null; const X = nowCtx(me, foes);
  const names = b => upgradePath(gameViewOf(me, foes, b), foes, analyze(gameViewOf(me, foes, b), foes)).filter(x => x.stage.startsWith("Item") || x.stage === "Boots").map(x => x.items[0].n);
  const S = [best.b, ...buildsOf(me), ...(mineB(me) ? [mineB(me)] : [])].map(b => { const l = names(b); return { b, names: l, v: CALC.score(X, l, 2), r: CALC.rate(X, l) }; });
  bestCache.set(k, S); return S;
}
const pctMore = (a, b) => Math.round((a / b - 1) * 100);
/* what one item adds in this game, in a few words */
function addsText(me, foes, names, n){
  const best = bestFor(me, foes); if (!best || !FXOK(n)) return ""; const set = names.filter(x => !/Boots|Greaves|Treads|Shoes|Steelcaps/.test(x)), bt = names.find(x => !set.includes(x));
  if (n === bt) return ""; const w = CALC.worth(nowCtx(me, foes), set, bt, n), o = [];
  if (w.dmg >= 3) o.push(`+${w.dmg}% damage`); if (w.live >= 3) o.push(`you live ${w.live}% longer`); return o.join(", ");
}
const FXOK = n => !!CALC.FXI[n];
/* the plain reason for an item nobody on their team forces */
function calcWhy(me, foes, n, names){
  const best = bestFor(me, foes), x = ITEMX[n] || {}; if (!best) return "A strong finisher for this build.";
  const tanks = foes.filter(f => (f.f || []).includes("tank")).length, o = CALC.item(n), K = CALC.kitOf(me);
  if (o.apen || n === "Black Cleaver") return tanks ? `Cuts through armor, and ${tanks > 1 ? `${tanks} of them are tanky` : "they have a tank"}.` : "Even squishy champions build some armor by now. This goes through it.";
  if (o.mpen || n === "Bloodletter's Curse") return tanks ? "Cuts through the magic resist their front line buys." : "Goes through the magic resist they buy against you.";
  if (K.k === "T" || K.k === "E" || !tanks || !(o.cur || o.burn)) { if (ITEM_WHY[n]) return ITEM_WHY[n]; }
  return o.cur || o.burn ? "Deals damage based on their health, so it stays strong on tanks." : "The strongest use of this slot against their team.";
}
/* one short line under the tabs. In a match: whether what they bought changed anything. Before that: what this build gains over the usual one */
function bestLine(me, foes){ const t = bestLine0(me, foes), N = REACT.now(foes), m = N && !N.man ? N.m : null, n = m ? foes.filter(f => m[f.id]).length : 0; if (!t || !n) return t; const v = gameViewOf(me, foes, bestFor(me, foes).b), own = mineNow(me) || [], ch = (v.react || []).some(c => !own.includes(c.n));
  return ch ? `<span class="live-upd">Updated for what ${n === 1 ? `${esc(foes.find(f => m[f.id]).n)} has` : "they've"} bought.</span>` : `<span class="live-upd">Checked against what ${n === 1 ? `${esc(foes.find(f => m[f.id]).n)} has` : "they've"} bought: no change needed.</span>`; }
function bestLine0(me, foes){
  const S = pathScores(me, foes); if (!S) return ""; const a = S[0], u = S.find(x => x.b === winB(byId[me.id])) || S[1], K = CALC.kitOf(me).k;
  if (K === "E") return `Picked for who you're protecting and who they have.`;
  const d = pctMore(a.r.kill, u.r.kill), l = pctMore(a.r.live, u.r.live), p = [], less = [];
  if (d >= 3) p.push(`<b>${d}% more damage</b>`); if (l >= 3) p.push(l >= 90 ? `you <b>live ${(1 + l / 100).toFixed(1)} times as long</b>` : `you <b>live ${l}% longer</b>`); if (d <= -3) less.push(`deal ${-d}% less damage`); if (l <= -3) less.push(`die ${-l}% sooner`);
  if (!p.length) return `About as strong as Most winning here, so either one is a good choice.`;
  return `Rift's estimate against Most winning: ${p.join(" and ")}${less.length ? `, but you ${less.join(" and ")}` : ""}.`;
}
/* ===== Threat model: what the enemy team throws at you, scored 0 to 1 =====
   tank   armor and tankiness (magic resist when you deal magic damage): their tanks and fighters, and the armor they'll have late
   magic  magic damage and ability-power burst: their share of magic damage, plus burst mages and assassins
   heal   healing and shielding: champions who heal or shield, plus healing items they've actually bought (desktop)
   dive   dive, engage and assassins: who jumps on you, and who starts fights with crowd control
   poke   poke and siege: long-range damage that wears you down before a fight
   The scores reorder the middle and late part of a build (THREAT.apply): the item that answers a big threat moves up to item 2 or 3.
   Your first item, the early spike, stays unless a threat is extreme. Every move carries a one-line reason. */
const THREAT = (() => {
  const POKE = new Set(["Xerath","Ziggs","Jayce","Ezreal","Varus","Caitlyn","Lux","Zoe","Vel'Koz","Hwei","Nidalee","Jhin","Kog'Maw","Senna","Karma","Zyra","Brand","Corki","Mel","Smolder","Syndra","Viktor","Orianna","Anivia","Seraphine","Heimerdinger","Azir","Lissandra","Taliyah"]);
  const has = (f, t) => (f.f || []).includes(t), cl = x => Math.max(0, Math.min(1, x)), r2 = x => Math.round(x * 100) / 100;
  const KEYS = ["tank", "magic", "heal", "dive", "poke"];
  const LABEL = { tank: "Tanky", magic: "Magic burst", heal: "Healing", dive: "Dive", poke: "Poke" };
  function of(X){
    const foes = X.foes, late = X.st[2].foes, live = (X.opt && X.opt.live) || {}, ap = X.me.dt === "AP", S = { tank: [], magic: [], heal: [], dive: [], poke: [] }, sum = { tank: 0, magic: 0, heal: 0, dive: 0, poke: 0 };
    const add = (t, f, w) => { if (w <= 0) return; sum[t] += w; S[t].push([f, w]); };
    foes.forEach((f, i) => { const s = late[i] || {}, kd = kindOf(f);
      /* a real tank counts in full, a fighter a little; armor counts from what a soft champion has anyway late in the game */
      add("tank", f, (has(f, "tank") ? 1 : kd === "fighter" || kd === "apfighter" ? .3 : 0) + cl(((ap ? s.MR - 75 : s.AR - 130)) / 150) * .5);
      add("magic", f, (f.dt === "AP" ? .7 : f.dt === "Mix" ? .35 : 0) + (f.dt !== "AD" && has(f, "burst") ? .45 : 0));
      const an = ((f.an || []).find(x => x[0] === "antiheal") || [0, 0])[1], items = Math.min(2.4, (live[f.id] || []).reduce((t, n) => t + CALC.healOf(n, f), 0));
      add("heal", f, (has(f, "heal") ? .8 : 0) + an * .4 + (has(f, "shield") ? .35 : 0) + items * .4);
      add("dive", f, (has(f, "dive") ? .8 : 0) + (has(f, "burst") && has(f, "stealth") ? .7 : 0) + (has(f, "cc") && (has(f, "tank") || has(f, "dive")) ? .25 : 0));
      add("poke", f, (POKE.has(f.n) ? .9 : 0) + (has(f, "ranged") && !has(f, "dive") && ["G", "A"].includes((KIT && KIT[f.n] || {}).k) ? .3 : 0)); });
    const T = { tank: cl(sum.tank / 3), magic: cl((sum.magic - .6) / 2.2), heal: cl(sum.heal / 2.4), dive: cl(sum.dive / 2.6), poke: cl(sum.poke / 2.2) };
    for (const k of KEYS) { T[k] = r2(T[k]); S[k] = S[k].filter(x => x[1] >= .4).sort((a, b) => b[1] - a[1]).map(x => x[0]); } /* only the ones that really bring it are named */
    return { ...T, src: S };
  }
  /* how well an item answers each threat, 0 to 1 */
  function answers(n, me){
    const o = CALC.item(n), x = (typeof ITEMX !== "undefined" && ITEMX[n]) || {}, ap = me.dt === "AP";
    return {
      tank: Math.max(ap ? (x.mpen || 0) / 1.2 : (x.apen || 0) / 1.2, (x.vsTank || 0), o.cur || o.burn ? .7 : 0, n === "Black Cleaver" || n === "Bloodletter's Curse" ? .8 : 0),
      magic: Math.max((x.mr || 0) / 1.1, x.spellshield ? .7 : 0),
      heal: Math.max((x.antiheal || 0) / 1.2, (x.antiShield || 0) * .6),
      dive: Math.max((x.stasis || 0) / 1.2, (x.antiDive || 0)),
      poke: Math.max(o.ls ? .6 : 0, ["Bloodthirster","Spirit Visage","Maw of Malmortius","Warmog's Armor","Dead Man's Plate","Sterak's Gage","Death's Dance","Riftmaker","Kaenic Rookern"].includes(n) ? .7 : 0, (x.antiKite || 0) * .6)
    };
  }
  const why = (t, T, n, from, to, ap) => { const who = nameList(T.src[t].slice(0, 3).map(f => f.n)); const what = { tank: `${who} ${T.src[t].length > 1 ? "are" : "is"} tanky, so cutting through ${ap ? "magic resist" : "armor"} matters sooner`, magic: `${who} deal${T.src[t].length > 1 ? "" : "s"} heavy magic damage`, heal: `${who} heal${T.src[t].length > 1 ? "" : "s"} or shield${T.src[t].length > 1 ? "" : "s"} a lot, so anti-heal comes early`, dive: `${who} will jump on you, so you need to survive the dive sooner`, poke: `${who} poke${T.src[t].length > 1 ? "" : "s"} from range, so sustain matters sooner` }[t];
    return `Moved up ${from - to > 1 ? `${from - to} places` : "one place"}: ${what}.`; };
  /* how much each threat matters to you: a dive hurts a carry most, a tank barely notices it; poke hurts melee more */
  const FEEL = { tank: { T: 0, E: 0 }, heal: { E: .4 }, dive: { F: .6, B: .6, T: .3, E: .8 }, poke: { M: .7, G: .7, A: .7 } };
  /* reorder a build for the threats. lock: how many items at the front are already bought and stay put */
  function apply(X, me, order, lock = 0){
    const T = of(X), o = [...order], moved = [], kk = (X.me && CALC.kitOf(X.me).k) || "", feel = t => T[t] * ((FEEL[t] || {})[kk] ?? 1);
    const big = KEYS.filter(t => feel(t) >= .5).sort((a, b) => feel(b) - feel(a));
    for (const t of big) {
      if (moved.length >= 2) break;
      /* extreme: even the first item; big: item 2; otherwise item 3. Armor pen is weak on two items, so it takes a real front line to go second, and a
         marksman finishes a damage core before an item that only keeps them alive */
      const f = feel(t), late = t === "dive" && kk === "M" ? 9 : t === "tank" ? .95 : t === "magic" && kk === "M" ? 9 : .7, to = Math.max(lock, f >= .95 && t !== "dive" && t !== "magic" ? 0 : f >= late ? 1 : 2);
      let best = -1, bv = .45; o.forEach((n, j) => { if (j <= to || j < lock || moved.some(m => m.n === n)) return; const v = answers(n, me)[t]; if (v > bv) { bv = v; best = j; } });
      if (best < 0) continue;
      /* already answered in time: something earlier covers it */
      if (o.slice(0, to + 1).some(n => answers(n, me)[t] >= .6)) continue;
      /* the first slot is the early spike: only an item that is fine as a first buy can take it, and then only for an extreme threat */
      let at = to; const n = o[best]; if (at === 0 && CALC.posAdj(X, n, 0) < -.15) at = Math.max(lock, 1); if (best <= at) continue;
      o.splice(best, 1); o.splice(at, 0, n); moved.push({ n, t, from: best, to: at, why: why(t, T, n, best, at, me.dt === "AP") });
    }
    return { order: CALC.tidyOrder(X, o, lock), moved, T };
  }
  return { of, answers, apply, KEYS, LABEL };
})();
/* a game view with its later items reordered for the enemy team's threats */
function threatView(me, foes, v){
  if (!v || !foes.length || !v.fixed || v.pure || !KIT || !A || !A.base) return v;
  const k = bestKey(me, foes) + "|th|" + v.bid + "|" + v.core.join() + v.lt.join(); if (bestCache.has(k)) return bestCache.get(k);
  let out = v;
  try { const X = (bestFor(me, foes) || {}).X || gameCtx(inSeat(me), foes), own = mineNow(me) || [], o = [...v.core, ...v.lt], lock = o.findIndex(n => !own.includes(n)), R = THREAT.apply(X, v, o, lock < 0 ? o.length : lock);
    out = { ...v, core: R.order.slice(0, 3), lt: R.order.slice(3), fixed: R.order.slice(1), moved: R.moved.filter(m => R.order.indexOf(m.n) === m.to), threat: R.T }; } catch (e) { out = v; }
  return keepBest(k, out);
}
/* five small meters: what their team brings */
function threatHTML(T){
  if (!T) return ""; const dots = x => { const n = Math.round(x * 5); return `<span class="thd" aria-hidden="true">${[0, 1, 2, 3, 4].map(i => `<i class="${i < n ? "on" : ""}"></i>`).join("")}</span>`; };
  return `<div class="thr" role="list" aria-label="Their team's threats">${THREAT.KEYS.map(t => `<span class="thc${T[t] >= .55 ? " hi" : ""}" role="listitem" aria-label="${THREAT.LABEL[t]}: ${Math.round(T[t] * 5)} of 5"${T.src[t].length ? ` title="${esc(nameList(T.src[t].slice(0, 3).map(f => f.n)))}"` : ""}><span class="thl">${THREAT.LABEL[t]}</span>${dots(T[t])}</span>`).join("")}</div>`;
}
/* ===== Answering what they buy =====
   Best for this game and Most winning are planned from the two teams. This file changes that plan for what the enemies have actually bought:
     1. look    each enemy's items, finished ones and parts, added up from Riot's stat lines: armor, magic resist, health, healing, shields, crit, damage
     2. asks    what that calls for, each with a strength from 0 to about 1.2: armor pen, magic pen, damage off their health, anti-heal, staying alive...
                Everything is measured against what's normal at this point of the game (the gold they have in items), so three early Chain Vests count
     3. plan    a small search over the items you haven't bought: swap one in, or move one up. Each change is judged with the same maths as the build (CALC, with
                their real items) plus the asks, and has to be clearly better. An ask names who bought what, so every change comes with its reason
   Every item, changed or not, gets one short plain sentence (REACT.say): who bought what and what the item does about it, or what it does for your champion.
   What stays: items you own, your first item, the item the champion is built around. The changed plan depends on the two teams and their items, not on the
   order things were bought in, and an ask that is on stays on until it has clearly faded, so the path doesn't flip back and forth.
   On a device without League's feed you can say what an enemy is building (game.fb, two taps). It takes the same road as the real items, and the feed replaces it. */
let foeFeed = false; /* League's feed has reported the enemies' items in this match: what you marked by hand no longer counts */
const REACT = (() => {
  const cl = (x, a = 0, b = 1.2) => Math.max(a, Math.min(b, x)), has = (f, t) => (f.f || []).includes(t), tag = (f, t) => ((f.an || []).find(x => x[0] === t) || [0, 0])[1], own1 = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  /* what you can tell Rift about an enemy, and the items that stand in for it in the maths */
  const MARKS = { ar: ["Armor", "armor"], mr: ["Magic resist", "magic resist"], hp: ["Health", "a big health bar"], heal: ["Healing", "healing"], sh: ["Shields", "shields"], fed: ["Ahead", ""] };
  const STAND = { ar: () => ["Frozen Heart", "Plated Steelcaps"], mr: () => ["Force of Nature", "Mercury's Treads"], hp: () => ["Warmog's Armor", "Giant's Belt"], heal: f => [f.dt === "AP" ? (f.r === "Support" ? "Moonstone Renewer" : "Riftmaker") : "Bloodthirster"], sh: () => ["Locket of the Iron Solari"], fed: f => [...f.core, ...f.lt].slice(0, 3) };
  const marksOf = id => { const m = game.fb && typeof game.fb === "object" && !Array.isArray(game.fb) && own1(game.fb, id) ? game.fb[id] : null; return Array.isArray(m) ? m.filter(t => own1(MARKS, t)) : []; };

  /* ----- 1. each enemy's items added up. by: which item brought what, so a reason can name it ----- */
  function look(f, names, marks){
    const B = { f, names, g: 0, ar: 0, mr: 0, hp: 0, heal: 0, sh: 0, crit: 0, as: 0, leth: 0, ah: 0, off: 0, fed: 0, by: {}, marks }, put = (t, n, v) => { if (v > 0) { B[t] += v; (B.by[t] = B.by[t] || []).push([n, v]); } };
    for (const n of names) { const o = CALC.item(n), g = gold(n); B.g += g;
      for (const t of ["ar", "mr", "hp", "crit", "as", "leth"]) put(t, n, o[t] || 0); put("heal", n, CALC.healOf(n, f)); put("sh", n, CALC.shieldOf(n, f)); if (CALC.AH_ALL.includes(n)) put("ah", n, 1);
      if (!BOOTSN.test(n) && (o.ad || o.ap || o.crit || o.leth || o.as)) put("off", n, g * (o.hp || o.ar || o.mr ? .6 : 1)); }
    for (const t in B.by) B.by[t].sort((p, q) => (gold(q[0]) >= 2100) - (gold(p[0]) >= 2100) || q[1] - p[1]);
    return B;
  }
  const memo = new Map();
  /* the enemies as they are now: { k: a key for caches, m: champion -> items, fw: champion -> weight, L: look() per enemy, avg: gold in items, man: marked by hand }. null when nothing is known */
  function now(foes){
    if (!A || !A.itemMeta || !foes.length || !foes.every(f => (game.foes || []).includes(f.id))) return null;
    const man = !foeFeed, m = {}; if (!man && !liveFoes) return null;
    for (const f of foes) { const l = man ? [...new Set(marksOf(f.id).flatMap(x => STAND[x](f)))].filter(n => A.itemMeta[n]) : [...(liveFoes.m[f.id] || []), ...((liveFoes.p || {})[f.id] || [])]; if (l.length) m[f.id] = l; }
    if (!Object.keys(m).length) return null; const k = (man ? "man" : "") + foes.map(f => f.id + ":" + (man ? marksOf(f.id).join("+") : (m[f.id] || []).join("+"))).join(";"); if (memo.has(k)) return memo.get(k);
    /* by hand we only know what you said: everyone counts as a mid-game enemy, and Ahead as one with much more */
    const L = foes.map(f => { const B = look(f, m[f.id] || [], man ? marksOf(f.id) : null); if (man) B.g = B.marks.includes("fed") ? 7600 : 4000; return B; }), avg = L.reduce((t, B) => t + B.g, 0) / L.length, fw = {};
    /* ahead: clearly more gold in items than the rest of the team */
    for (const B of L) { const o = L.filter(x => x !== B), oa = o.length ? o.reduce((t, x) => t + x.g, 0) / o.length : B.g; B.lead = (B.g + 1200) / (oa + 1200); B.fed = B.g - oa >= 1500 ? cl((B.lead - 1.3) / .7, 0, 1) : 0; fw[B.f.id] = Math.round(cl(B.lead, .7, 1.6) * 20) / 20; }
    const N = { k, m, fw, L, avg, man }; if (memo.size > 60) memo.clear(); memo.set(k, N); return N;
  }
  /* before anyone has bought anything: the champions alone, so the slot that keeps you alive can still be picked for who is there */
  const blank = foes => ({ k: "", m: {}, fw: {}, L: foes.map(f => look(f, [], [])), avg: 0, man: false, none: true });

  /* ----- words: short and plain. A reason names one enemy and one item, a second one only when it fits ----- */
  let stay = false; /* the item was already in this place: say it stays next, not that it "comes now" */ let row = true; /* boots are second in the row on screen, so later items count one further: the words match the numbers you see */
  const MAX = 96, label = n => n.replace(/^The /, "the "), top1 = (B, t) => (B.by[t] || [[""]])[0][0], nth = i => ["first", "second", "third", "fourth", "fifth", "sixth", "seventh"][i + (i > 0 && row ? 1 : 0)] || "last", when = (i, lock) => i <= lock ? stay ? "is still next" : "comes now" : `${stay ? "stays" : "comes"} ${nth(i)}`;
  const fit = (...l) => l.find(x => x && x.length <= MAX) || l[l.length - 1];
  /* "Darius bought Thornmail and Sejuani Frozen Heart", or "Darius is building armor" when you marked it */
  function who(N, rows, t, word, two){
    const R = rows.filter(x => x[1] > 0).sort((p, q) => q[1] - p[1]), top = R.filter(x => x[1] >= R[0][1] * .5).slice(0, 2); if (!top.length) return "They changed their items";
    if (N.man) return `${nameList(top.map(x => x[0].f.n))} ${top.length > 1 ? "are" : "is"} ${t === "off" ? "ahead" : `building ${word}`}`;
    const a = top1(top[0][0], t), b = two && top[1] ? top1(top[1][0], t) : ""; return a === b ? `${top[0][0].f.n} and ${top[1][0].f.n} bought ${label(a)}` : `${top[0][0].f.n} bought ${label(a)}${b ? ` and ${top[1][0].f.n} ${label(b)}` : ""}`;
  }
  const ahead = (N, B) => { const n = top1(B, "off") || top1(B, "ar"); return N.man || !n ? `${B.f.n} is ahead` : `${B.f.n} is ahead with ${label(n)}`; };
  /* what an item that keeps you alive does, in plain words */
  const DOES = { "Mercurial Scimitar": "breaks you free", "Maw of Malmortius": "shields you from magic", "Wit's End": "adds magic resist to a damage item", "Guardian Angel": "brings you back once", "Immortal Shieldbow": "shields you when you're low", "Zhonya's Hourglass": "makes you untouchable for a moment", "Banshee's Veil": "blocks one ability", "Edge of Night": "blocks one ability", "Death's Dance": "spreads a burst out over time", "Locket of the Iron Solari": "shields your whole team", "Mikael's Blessing": "frees a teammate", "Serpent's Fang": "breaks shields", "Randuin's Omen": "takes 30% off every crit", "Frozen Heart": "slows their attacks" };

  /* ----- who can kill you: hold you still (an ultimate or a long stun), burst you with magic, or burst and dive you with attack damage -----
     A marksman or a mage gets one slot for staying alive, and it answers the one that is really the danger. How far ahead they are counts most */
  function killers(X, me, N){
    const L = N.L.map(B => { const f = B.f, w = N.fw[f.id] || 1, sup = has(f, "tank") || kindOf(f) === "enchanter" ? .4 : (game.pos[f.id] || f.r) === "Support" ? .6 : 1, jump = has(f, "burst") || has(f, "dive"), e = X.st[1].foes.find(x => x.f.id === f.id) || { mg: .5 };
      const lock = tag(f, "qss") >= 1 ? 1 : 0, long = tag(f, "antiCC") >= 1.2 ? 1 : 0;
      const hold = lock ? .58 + .3 * B.fed + .1 * (w - 1) : long ? .15 * w + .3 * B.fed : 0, hit = jump ? (.16 * w + .5 * B.fed + (tag(f, "stasis") >= 1.2 ? .08 : 0) + Math.min(.18, B.leth / 200)) * sup : .3 * B.fed * sup;
      return { B, f, lock, long, hold, hit, mg: e.mg }; });
    const S = { hold: 0, ap: 0, ad: 0 }; for (const x of L) { S.hold += x.hold; S.ap += x.hit * x.mg; S.ad += x.hit * (1 - x.mg); }
    const top = t => [...L].sort((p, q) => t === "hold" ? q.hold - p.hold : q.hit * (t === "ap" ? q.mg : 1 - q.mg) - p.hit * (t === "ap" ? p.mg : 1 - p.mg))[0], t = Object.keys(S).sort((p, q) => S[q] - S[p])[0], o = Object.values(S).sort((p, q) => q - p);
    return { S, t, s: cl(o[0] + .2 * o[1]), top: top(t), L, topOf: top };
  }
  const killSay = (N, x, t) => `${x.B.fed >= .3 ? `${ahead(N, x.B)} and` : x.f.n} can ${t === "hold" ? (x.lock ? "hold you still" : "stun you for a long time") : t === "ap" ? "burst you with magic" : has(x.f, "dive") ? "jump on you" : "kill you in one combo"}`;
  /* "Malzahar can hold you still: this breaks you free" */
  const safeSay = (N, x, t, n) => { const d = DOES[n] || "keeps you alive"; return fit(`${killSay(N, x, t)}: this ${d}`, `${x.f.n} is ahead and dangerous: this ${d}`); };
  /* what keeps each class alive against each kind of killer. Every one is checked against this patch's items by the gate before it's used */
  const SAFE = {
    M: { hold: { "Mercurial Scimitar": 1 }, ap: { "Maw of Malmortius": 1, "Wit's End": .95, "Mercurial Scimitar": .6 }, ad: { "Guardian Angel": .95, "Immortal Shieldbow": .95 } },
    G: { hold: { "Banshee's Veil": 1, "Zhonya's Hourglass": .5 }, ap: { "Banshee's Veil": 1, "Zhonya's Hourglass": .5 }, ad: { "Zhonya's Hourglass": 1 } },
    S: { hold: { "Edge of Night": 1, "Mercurial Scimitar": .8, "Banshee's Veil": 1 }, ap: { "Maw of Malmortius": 1, "Banshee's Veil": 1, "Edge of Night": .6 }, ad: { "Guardian Angel": 1, "Death's Dance": .9, "Zhonya's Hourglass": 1 } },
    E: { hold: { "Mikael's Blessing": 1 }, ap: { "Locket of the Iron Solari": 1 }, ad: { "Locket of the Iron Solari": 1 } } }; SAFE.A = SAFE.G;

  /* ----- 2. what their items call for ----- */
  const PEN = { "Lord Dominik's Regards": 1, "Serylda's Grudge": 1, "Mortal Reminder": .9, "Black Cleaver": .9, "Terminus": .7 }, MPEN = { "Void Staff": 1, "Cryptbloom": .85, "Bloodletter's Curse": .8 }, res = (o, t) => (o[t] || 0) >= 30;
  const isFront = me => { const k = CALC.kitOf(me).k; return k === "T" || k === "F" || (k === "B" || k === "A") && A.base[me.id][9] < 350; };
  function asks(X, X0, me, N, list, lock, was = new Set()){ /* was: the asks that were on a moment ago. They need a little less to stay on */
    const ease = t => was.has(t) ? .7 : 1;
    const k = CALC.kitOf(me).k, L = N.L, foes = X.foes, out = [], it = list.map(CALC.item), nAP = it.filter(o => o.ap).length, nAD = it.filter(o => o.ad || o.crit || o.leth || o.as).length, phys = me.dt === "AD" ? true : me.dt === "AP" ? false : nAD >= nAP, dealer = (phys ? nAD : nAP) >= 2 && k !== "E", front = isFront(me);
    const sum = f => L.reduce((t, B) => t + f(B), 0), rows = f => L.map(B => [B, f(B)]), inc = CALC.incoming(X.st[1].foes), inc0 = CALC.incoming(X0.st[1].foes), add = a => { if (a.s >= .2) out.push(a); };
    /* staying alive: one slot, for the enemy who can really kill you */
    if (!front && SAFE[k] && !(k === "E" && N.none)) { const K = /* an enchanter's plan already weighs who dives and who bursts */ killers(X, me, N), held = ["hold", "ap", "ad"].find(t => was.has("safe" + t)); if (held && held !== K.t && K.S[K.t] < K.S[held] * 1.25) { K.t = held; K.top = K.topOf(held); } /* two dangers about as big: the answer already in the plan stays, instead of changing places every time one of them buys something */ const T = SAFE[k][K.t], x = K.top; add({ t: "safe", kind: K.t, s: K.s, at: Math.max(lock, k === "M" ? (K.s >= (swift() ? .6 : .8) ? 2 : 3) : K.s >= .6 ? 1 : 2), lo: 1, say: (i, n) => safeSay(N, x, K.t, n), ans: n => T[n] || 0 }); }
    /* an enemy who is ahead and can hold a fighter down */
    if (front && k !== "T") { const x = killers(X, me, N).L.filter(y => y.lock && y.B.fed >= .3)[0]; if (x) add({ t: "safe", kind: "hold", s: .6 + .4 * x.B.fed, at: Math.max(lock, 2), lo: 1, say: (i, n) => safeSay(N, x, "hold", n), ans: n => n === "Mercurial Scimitar" ? 1 : 0 }); }
    if (N.none) return out;
    /* armor and magic resist against your damage. An assassin kills the soft ones, so their armor matters most */
    if (dealer) { const t = phys ? "ar" : "mr", wt = B => k === "S" ? (has(B.f, "tank") ? .5 : 1.15) : 1, v = B => Math.min(phys ? 160 : 130, B[t]) * wt(B), S = sum(v), norm = phys ? 60 + .045 * N.avg : 45 + .034 * N.avg, s = S / norm - .1, stack = Math.max(...L.map(B => B[t])) >= cl(18 + N.avg * .011, 28, phys ? 60 : 50) * ease("pen"), word = phys ? "armor" : "magic resist";
      if (stack && S >= (phys ? 60 : 45) * ease("pen")) add({ t: "pen", s: cl(s), at: Math.max(lock, s >= 1 ? 1 : 2), lo: 1, say: i => { const w = phys ? "armor" : "magic", a = two => who(N, rows(v), t, word, two); return fit(`${a(1)}, so ${w} pen ${when(i, lock)} to cut through it`, `${a(1)}, so ${w} pen ${when(i, lock)}`, `${a(0)}, so ${w} pen ${when(i, lock)} to cut through it`, `${a(0)}, so ${w} pen ${when(i, lock)}`); }, ans: n => (phys ? PEN : MPEN)[n] || 0 });
      /* and nobody buying it: pen can wait, damage first */
      if (!N.man && N.avg >= 3000 && S / norm < .35 && !L.some(B => has(B.f, "tank") && B.g > N.avg * .7)) out.push({ t: "nopen", neg: 1, s: .8, at: 2, lo: 0, say: () => `None of them has bought much ${word} yet, so more damage comes before this`, ans: n => n !== "Black Cleaver" && n !== "Terminus" && n !== "Bloodletter's Curse" ? (phys ? PEN : MPEN)[n] || 0 : 0 }); }
    /* big health bars: damage that takes a share of them */
    { const bar = cl(170 + N.avg * .14, 450, 900) * ease("hp"), big = L.some(B => B.hp >= bar) ? L.filter(B => B.hp >= bar * .65) : [], critM = k === "M" && it.filter(o => o.crit).length >= 2, norm = 350 + .2 * N.avg, S = big.reduce((t, B) => t + Math.min(1900, B.hp), 0);
      if (dealer && big.length) add({ t: "hp", s: cl((S - norm) / norm, 0, 1), at: Math.max(lock, critM ? 2 : 1), lo: 0, say: (i, n) => `${who(N, rows(B => big.includes(B) ? B.hp : 0), "hp", "a big health bar")}, and this hurts big health bars most`, ans: n => { const o = CALC.item(n); return critM ? n === "Lord Dominik's Regards" ? 1 : o.cur ? .4 : 0 : o.burn || o.cur ? 1 : n === "Lord Dominik's Regards" ? .6 : 0; } }); } /* a crit marksman answers health with Lord Dominik's, not by leaving crit */
    /* healing they've bought, on top of the champions who heal by themselves */
    { const v = B => Math.min(2.2, B.heal) * cl(N.fw[B.f.id] || 1, .8, 1.4), H = sum(v), C = foes.reduce((t, f) => t + (tag(f, "antiheal") || (has(f, "heal") ? .7 : 0)), 0), s = (.55 * H + .4 * C - .75) * (X.teamAH ? .8 : 1);
      if (H >= .4 && k !== "E") add({ t: "heal", s: cl(s), at: Math.max(lock, s >= .7 ? 1 : 2), lo: 1, say: (i, n) => { const a = who(N, rows(v), "heal", "healing"); return `${a}, so cutting that healing ${when(i, lock)}`; }, /* which part to start with is the shop's to say (liveShopWhy, swap.js) */
        ans: n => CALC.ANTIHEAL.includes(n) ? (n === "Thornmail" && k !== "T" ? .6 : 1) : 0 }); }
    /* for the ones who take the hits: resist for the damage really coming at you, by who is ahead and how the balance moved from what the teams alone suggest */
    const RA = ranked(me).all, pure = n => { const o = CALC.item(n); return !o.ad && !o.ap && !o.as; }, soft = k === "F" && ![...RA].some(n => pure(n) && (CALC.item(n).ar || CALC.item(n).mr)) ? .65 : 1;
    if (front) for (const [t, i, sh, sh0] of [["ar", 0, inc.P, inc0.P], ["mr", 1, inc.M, inc0.M]]) {
      const mg = B => { const e = X.st[1].foes.find(x => x.f.id === B.f.id) || { mg: .5 }; return i ? e.mg : 1 - e.mg; }, v = B => B.off * mg(B) * (.6 + B.fed), F = L.filter(B => B.fed > 0 && mg(B) > .55).sort((p, q) => q.fed - p.fed)[0], fed = F ? F.fed : 0; let s = cl((sh - .5) / .3, 0, 1) * .5 + cl((sh - sh0) / .12, 0, 1) * .4 + .55 * fed; if (N.avg < 900 && !fed) s *= .5;
      add({ t: t + "Def", s: cl(s), at: Math.max(lock, 1), lo: 1, want: sh >= .6 ? 2 : 1, say: (j, n) => { const r = i ? "magic resist" : "armor", d = DOES[n]; return F ? fit(d && `${ahead(N, F)}: this ${d}`, `${ahead(N, F)}, so ${r} ${when(j, lock)}`) : `${Math.round(sh * 100)}% of the damage on you is ${i ? "magic" : "physical"}, so ${r} ${when(j, lock)}`; },
        ans: n => { const o = CALC.item(n), x = ITEMX[n] || {}; return n === "Maw of Malmortius" && i ? 1 : n === "Locket of the Iron Solari" ? .7 : res(o, t) ? (res(o, i ? "ar" : "mr") ? .6 : 1) * (pure(n) ? soft : 1) : (x[i ? "mr" : "armor"] || 0) >= .9 ? .9 : 0; } });
      /* resist against damage that never came */
      if (!N.man && N.avg >= 2500 && sh < .24) out.push({ t: "no" + t, neg: 1, s: .9, at: 9, lo: 0, say: () => `Only ${Math.round(sh * 100)}% of the damage on you is ${i ? "magic" : "physical"}, so this beats more ${i ? "magic resist" : "armor"}`, ans: n => { const o = CALC.item(n); return res(o, t) && !res(o, i ? "ar" : "mr") && !o.ad && !o.ap ? 1 : 0; } }); }
    /* crit and attack speed, for those who can blunt them */
    if (front && inc.P >= .4 && soft === 1) { const c = B => Math.min(100, B.crit) * (N.fw[B.f.id] || 1), a = B => B.as * (N.fw[B.f.id] || 1);
      add({ t: "crit", s: cl((sum(c) - 25) / 60, 0, 1) * (k === "T" ? 1 : .75), at: Math.max(lock, 1), lo: 1, say: (i, n) => `${who(N, rows(c), "crit", "crit")}: this ${DOES[n]}`, ans: n => n === "Randuin's Omen" ? 1 : 0 });
      add({ t: "as", s: cl((sum(a) - 50) / 110, 0, .9) * (k === "T" ? 1 : .4), at: Math.max(lock, 1), lo: 1, say: (i, n) => `${who(N, rows(a), "as", "attack speed")}: this ${DOES[n]}`, ans: n => n === "Frozen Heart" ? 1 : 0 }); }
    /* shields: only a lethality build has the item for them */
    if (it.filter(o => o.leth >= 10).length >= 2) { const v = B => B.sh, S = sum(v), C = foes.filter(f => has(f, "shield")).length; if (S >= .8) add({ t: "sh", s: cl((S + .35 * C - .8) / 1.6), at: Math.max(lock, 2), lo: 1, say: (i, n) => `${who(N, rows(v), "sh", "shields")}: this ${DOES[n]}`, ans: n => n === "Serpent's Fang" ? 1 : 0 }); }
    /* they've bought anti-heal: an item that mostly heals you loses part of its worth */
    { const l = L.filter(B => B.ah); if (l.length >= 2 && !N.man && k !== "E") out.push({ t: "noheal", neg: 1, s: .3 * l.length, at: 9, lo: 0, say: () => `${nameList(l.slice(0, 2).map(B => B.f.n))} cut your healing, so this beats an item that heals you`, ans: n => ["Bloodthirster", "Spirit Visage", "Ravenous Hydra", "Riftmaker"].includes(n) ? 1 : 0 }); }
    return out;
  }

  /* ----- 3. the answer ----- */
  const W = .17, MARGIN = .02, pos = (j, at) => j <= at ? 1 : j === at + 1 ? .6 : j === at + 2 ? .35 : .2;
  /* how well a list meets one ask */
  function meets(a, l, lock){
    if (a.neg) { let v = 0; l.forEach((n, j) => { if (j >= lock && j <= a.at) v -= a.ans(n) * (a.t === "nopen" ? (3 - j) / 3 : 1); }); return v * a.s * .5; }
    const v = l.map((n, j) => a.ans(n) * pos(j, a.at)).filter(x => x > 0).sort((p, q) => q - p); return a.s * ((v[0] || 0) + (a.want > 1 ? (v[1] || 0) * .5 : 0));
  }
  /* the item gate and the build rules on a changed list: nothing you don't own already may break them */
  const KEEPS = Object.keys({ ...SAFE.M.hold, ...SAFE.M.ap, ...SAFE.M.ad }), keepN = l => l.filter(n => KEEPS.includes(n)).length;
  function okSet(me, l, before, own, R){
    if (CALC.kitOf(me).k === "M" && keepN(l) > Math.max(1, keepN(before))) return false; /* one item to stay alive, the rest is damage: a new answer replaces the old one */
    if (new Set(l).size !== l.length || GATE.setFits(me, l, before) || !R.defOK(l) && R.defOK(before)) return false;
    return !l.some((n, i) => !own.includes(n) && !before.includes(n) && GATE.why(me, l.filter((_, j) => j !== i), n));
  }
  /* what ranked players agree on for this champion: the items in their cores, everything they build, and the ones the champion is built around */
  const SIG = ["Guinsoo's Rageblade", "Infinity Edge", "Manamune", "Rod of Ages", "Rabadon's Deathcap", "Trinity Force", "Heartsteel"];
  function ranked(me){ const l = buildsOf(byId[me.id] || me).filter(b => b.n); return { core: new Set(l.flatMap(b => b.core)), all: new Set(l.flatMap(b => [...b.core, ...(b.lt || [])])), sig: SIG.filter(n => l.length && l.every(b => b.core.includes(n))) }; }
  /* boots: Mercury's Treads or Plated Steelcaps by the damage and crowd control really coming at you. A marksman or a mage gives up offensive boots only when the danger is real */
  function boots(X, X0, me, N, b, opt){
    const k = CALC.kitOf(me).k, S = X.st[1].foes, inc = CALC.incoming(S), i0 = CALC.incoming(X0.st[1].foes), MT = "Mercury's Treads", PS = "Plated Steelcaps", tough = isFront(me); if (k === "E" || !b || !A.itemMeta[MT] || !A.itemMeta[PS]) return null;
    const mgOf = B => (S.find(e => e.f.id === B.f.id) || { mg: .5 }).mg, cc = X.foes.reduce((t, f) => t + (tag(f, "qss") >= 1 ? 1.3 : tag(f, "antiCC") >= 1.2 ? 1 : has(f, "cc") ? .5 : 0) * (N.fw[f.id] || 1), 0), jump = B => has(B.f, "dive") || has(B.f, "burst"), F = N.L.filter(B => B.fed >= .35).sort((p, q) => q.fed - p.fed)[0]; let to = null;
    if (tough) { const made = !!opt.core && !opt.keepBoots; if (!made && (N.none || N.avg < 500)) return null; /* Best picked its boots for the two teams already, so only a shift counts there; a ready-made path hasn't */ const mer = i => i.M + .07 * Math.min(4, cc), ste = i => i.P * (.6 + .6 * i.aaP), d = mer(inc) - ste(inc), d0 = mer(i0) - ste(i0), def = b === MT || b === PS;
      if (b !== MT && d >= (made ? .3 : def ? .15 : .35) && (made || d - d0 >= .06)) to = MT; if (b !== PS && d <= (made ? -.3 : def ? -.1 : -.3) && (made && def || !made && d - d0 <= -.05)) to = PS; if (opt.keepBoots && !F) to = null; }
    else { const m = F ? mgOf(F) : .5; if (cc >= (N.none ? 4 : 3.4) && inc.M >= .42 || F && m >= .7 && jump(F) && cc >= 1.8 && inc.M >= .45) to = MT; else if (inc.P >= .7 && (F && m <= .3 && F.fed >= .5 && (jump(F) || k === "M" && has(F.f, "aa")) || !N.none && N.avg >= 1500 && N.L.filter(B => jump(B) && mgOf(B) <= .3 && (N.fw[B.f.id] || 1) >= 1).length >= 2)) to = PS; else if (opt.was && opt.was.has(PS) && inc.P >= .65 && N.L.some(B => jump(B) && mgOf(B) <= .3)) to = PS; else if (opt.was && opt.was.has(MT) && inc.M >= .4 && cc >= 1.8) to = MT; /* boots already advised stay until the danger has clearly faded */ }
    if (!to || to === b) return null;
    const mg = to === MT, f = F && (mgOf(F) >= .5) === mg ? F : null, ccs = X.foes.filter(x => tag(x, "qss") >= 1 || tag(x, "antiCC") >= 1.2 || has(x, "cc")).sort((p, q) => (tag(q, "qss") + tag(q, "antiCC")) - (tag(p, "qss") + tag(p, "antiCC"))).slice(0, 3).map(x => x.n);
    const head = f ? ahead(N, f) : mg && cc >= 3 ? `${nameList(ccs.slice(0, 2))} can stun you` : N.man ? "What you marked shifts their damage" : `${Math.round((mg ? inc.M : inc.P) * 100)}% of the damage on you is ${mg ? "magic" : "physical"}`;
    return { n: to, why: `${head}: ${mg ? "these shorten stuns and cut magic damage" : "these cut the damage of every attack"}.` };
  }
  const shown = new Map(); /* the list last worked out for each plan */
  const live = new Map(); /* which asks are on, per plan: they come on at .35 and stay until they drop under .25 */
  function plan(X, X0, me, v, N, opt){
    row = !!v.b; const own = opt.own, start = [...v.core, ...v.lt], lock = opt.lock, room = start.length, k = CALC.kitOf(me).k, E = k === "E", b0 = v.b || "";
    const mem = live.get(opt.key) || new Set(), on = asks(X, X0, me, N, start, lock, mem).filter(a => a.s >= (mem.has(a.t) ? .25 : .35)); if (live.size > 60) live.clear(); const kept = new Set(on.flatMap(a => a.kind ? [a.t, a.t + a.kind] : [a.t])); live.set(opt.key, kept);
    const out = { list: start, b: b0, why: {}, ch: [], asks: on };
    if (b0 && !opt.boots) { const B = boots(X, X0, me, N, b0, { ...opt, was: mem }); if (B) { kept.add(B.n); out.b = B.n; out.why[B.n] = B.why; out.ch.push({ k: "in", n: B.n, out: b0, why: B.why, boots: 1 }); } } /* boots first: the cheapest answer, unless you already own a pair */
    if (lock >= room) return out; if (!on.length) { shown.set(opt.key, start); return out; }
    X = { ...X, rush: on.some(a => a.t === "safe" && a.at <= Math.max(2, lock)) }; /* the danger is ahead: staying alive may come before the third damage item */
    const sw = swift(), penA = on.find(a => a.t === "pen"), R = CALC.rules(X), RK = ranked(me), st = i => i < 1 ? 0 : i < 3 ? 1 : 2, sc = (l, i, s) => CALC.score(X, [...l.slice(0, i), out.b].filter(Boolean), s);
    /* power from here on: with your next item, the one after, and the finished build */
    const J = l => { if (E) return l.reduce((t, n, j) => t + (CALC.AURA[n] ? CALC.AURA[n](X) : 0) * (1 - .04 * j), 0) * .35; let p = 0; for (let j = lock; j < Math.min(3, l.length); j++) p += CALC.posAdj(X, l[j], j) + (j > 0 && penA && penA.ans(l[j]) ? .09 * Math.min(1, penA.s) : 0); /* the maths holds pen back in the first three; not against armor they really own */
      return (sw ? .4 : .3) * sc(l, lock + 1, st(lock)) + (sw ? .32 : .25) * sc(l, Math.min(lock + 2, room), st(lock + 1)) + (sw ? .28 : .45) * sc(l, room, 2) + .5 * p - .6 * R.rulePen(l) + l.reduce((t, n) => t + (RK.core.has(n) ? .03 : RK.all.has(n) ? .015 : 0), 0); };
    const U = l => J(l) + W * on.reduce((t, a) => t + meets(a, l, lock), 0), need = on.filter(a => !a.neg), neg = on.filter(a => a.neg), swaps = neg.some(a => a.t !== "nopen");
    const fixed = new Set([...own, ...(opt.keep || []), ...RK.sig]); if (!lock) fixed.add(start[0]); /* the first item is the champion's: it stays */
    const from = Math.max(lock, 1), pool = CALC.pool(me, null, false, X).concat(k === "M" && start.some(n => ["Guinsoo's Rageblade", "Kraken Slayer", "Blade of The Ruined King", "Terminus"].includes(n)) ? ["Wit's End"] : []), onhit = v.btype === "onhit" && opt.core, cand = [...new Set(pool)].filter(n => !(onhit && CALC.item(n).crit && n !== "Mortal Reminder") && !start.includes(n) && A.itemMeta[n] && (swaps || need.some(a => a.ans(n) >= .5)) && !(n === "Wit's End" && k === "M" && start.filter(x => CALC.item(x).crit).length >= 2));
    let cur = start, cu = U(cur); const put = (l, n, j) => { const o = [...l]; o.splice(j, 0, n); return o; };
    for (let step = 0; step < 3; step++) {
      let best = null, bu = cu + MARGIN;
      const tryIt = (l0, c) => { const l = CALC.tidyOrder(X, l0, lock), gains = on.map(x => [x, W * (meets(x, l, lock) - meets(x, cur, lock))]).sort((p, q) => q[1] - p[1])[0]; if (gains[1] < .012) return; /* it has to be for something they have, not a shuffle */
        const u = U(l); if (u <= bu || !okSet(me, l, cur, own, R)) return; bu = u; best = { l, a: gains[0], ...c }; };
      for (let i = from; i < room; i++) { const n = cur[i], rest = cur.filter((_, j) => j !== i); if (own.includes(n)) continue;
        if (need.some(a => a.ans(n) >= .5)) for (let j = from; j < i; j++) tryIt(put(rest, n, j), { n }); /* sooner */
        if (neg.some(a => a.ans(n) > 0)) for (let j = i + 1; j < room; j++) tryIt(put(rest, n, j), { n }); /* later */
        if (fixed.has(n)) continue;
        for (const m of cand) { if (cur.includes(m) || !CALC.legal(rest, m) || GATE.unique(rest, m)) continue; const good = need.filter(a => a.ans(m) >= .5);
          if (opt.core && opt.core.includes(n) && !good.some(a => a.s >= .75 || CALC.item(n).apen && CALC.item(m).apen)) continue; /* a ranked path's own core gives way only to something serious */
          for (const at of new Set([i, ...good.map(a => Math.min(Math.max(from, a.at), room - 1))])) tryIt(put(rest, m, at), { n: m, out: n }); } }
      if (!best) { break; } cur = best.l; cu = bu;
    }
    /* the plan you're already following stays unless the new one is clearly better: no flipping back and forth as their items tick in. Taking an answer back out needs
       more than putting one in, because an enemy who was ahead a minute ago is still a danger */
    const met = l => on.reduce((t, a) => t + meets(a, l, lock), 0);
    { const l0 = shown.get(opt.key), l = l0 && [...start.slice(0, lock), ...l0.filter(n => !start.slice(0, lock).includes(n))].slice(0, room); if (l && l.length === room && l.join() !== cur.join() && l.every(n => start.includes(n) || cand.includes(n)) && okSet(me, l, start, own, R) && U(l) > cu - (met(cur) > met(l) + .05 ? .02 : .07)) cur = l; }
    /* an item you're halfway through stays in the plan: its parts are in your bag, and nothing else here can use them */
    { const l0 = shown.get(opt.key), paid = opt.paid || (() => 0), half = l0 && l0.find(n => !cur.includes(n) && !own.includes(n) && (paid(n) >= 1000 || paid(n) >= .4 * gold(n)) && !cur.some(m => !own.includes(m) && paid(m) >= paid(n) - 400)); if (half) { const l = [...start.slice(0, lock), ...l0.filter(n => !start.slice(0, lock).includes(n))].slice(0, room); if (l.length === room && l.includes(half) && okSet(me, l, l, own, R)) cur = l; } }
    if (shown.size > 60) shown.clear(); shown.set(opt.key, cur); out.list = cur;
    /* what changed, start to finish, each with its sentence, written for the place the item ended up in */
    const gone = start.filter(n => !cur.includes(n)), say = (a, n) => a.say(cur.indexOf(n), n) + ".", pick = (l, n) => l.filter(a => a.ans(n) >= .5).sort((p, q) => q.s * q.ans(n) - p.s * p.ans(n))[0];
    cur.forEach((n, i) => { if (i < lock) return; const was = start.indexOf(n), a = pick(need, n); if (was === i && !a) return;
      const up = was < 0 || i < was, x = up ? a || (was < 0 ? neg.find(y => y.t !== "nopen") : null) : was < i ? pick(neg, n) || a : a; if (!x) return;
      if (!x.neg && i > x.at + 1 && was === i) return; stay = was === i; out.why[n] = say(x, n); stay = false; if (was !== i && (up || x.neg)) out.ch.push({ k: was < 0 ? "in" : up ? "up" : "down", n, out: was < 0 ? gone.shift() || null : null, from: was, to: i, why: out.why[n], t: x.t }); });
    return out;
  }
  /* what your own champion can do when someone jumps on them. Only real dashes, knockbacks and holds, by hand for bot laners; anyone else gets the line that is always true */
  const JUMP = { Jinx: ["E", "drop {} at your feet"], Caitlyn: ["E", "save {} to jump back"], Ashe: ["W", "slow them with {} and step back"], MissFortune: ["E", "slow them with {} and step back"], Jhin: ["E", "leave {} at your feet"], Draven: ["E", "save {} to knock them aside"], Ezreal: ["E", "save {} to get away"], Vayne: ["E", "save {} to push them away"], Tristana: ["W", "save {} to get away"], Lucian: ["E", "save {} to get away"],
    Kaisa: ["E", "save {} to run"], Sivir: ["E", "save {} to block it"], KogMaw: ["E", "slow them with {} and step back"], Varus: ["E", "slow them with {} and step back"], Zeri: ["E", "save {} to get away"], Senna: ["W", "save {} to hold them in place"], Ziggs: ["W", "save {} to knock them away"], Xayah: ["R", "save {}: nothing can hit you in it"], Smolder: ["E", "save {} to fly away"] };
  const jumpSay = c => { const j = JUMP[c.id]; return j ? j[1].replace("{}", nameOf(c, j[0])) : (game.pos[c.id] || c.r) === "Support" || isFront(c) ? "stay close to your team" : myPos(c) === "Bot" ? "stand behind your support and save Flash" : "stay close to your team and save Flash"; };
  /* the biggest danger to you right now and what the build does about it, in one line */
  function threatLine(me, foes, v){
    const c = inSeat(me), N = now(foes) || blank(foes), X = nowCtx(me, foes); row = !!v.b; if (!X || !foes.length || !A.base[c.id]) return null;
    const K = killers(X, c, N), k = CALC.kitOf(c).k, sc = x => Math.max(x.hold * (k === "T" ? .4 : 1), x.hit), x = [...K.L].sort((p, q) => sc(q) - sc(p))[0]; if (!x || sc(x) < .1) return null;
    const t = x.hold >= x.hit ? "hold" : x.mg >= .5 ? "ap" : "ad", l = [...v.core, ...v.lt], own = mineNow(me) || [], ans = n => { const o = CALC.item(n); return isFront(c) ? t === "hold" ? (n === "Mercurial Scimitar" || o.ten ? 1 : 0) : res(o, t === "ap" ? "mr" : "ar") ? 1 : 0 : (((SAFE[k] || {})[t] || {})[n] || 0) + (t === "hold" && o.ten ? .3 : 0); };
    const it = l.filter(n => ans(n) >= .5).sort((p, q) => ans(q) - ans(p) || l.indexOf(p) - l.indexOf(q))[0], bt = v.b && (t !== "ad" ? v.b === "Mercury's Treads" : v.b === "Plated Steelcaps") ? v.b : null;
    const does = it ? own.includes(it) ? `your ${label(it)} answers it` : `${label(it)} ${nth(l.indexOf(it))}` : bt ? `${bt}${t === "hold" ? " shorten it" : ""}` : t === "hold" ? "stay behind your team in fights" : has(x.f, "dive") ? jumpSay(c) : "don't walk up alone";
    return { f: x.f, t, it, text: `${killSay(N, x, t)}: ${does}.` };
  }
  /* which items are new in this plan since the enemies' last purchase that mattered: at most two. It stays "new" until the plan changes again or you buy it */
  const fresh0 = new Map();
  function fresh(me, foes){
    const N = now(foes), key = me.id + "|" + foes.map(f => f.id).join() + "|" + me.bid, l = [...me.core, ...me.lt, me.b].filter(Boolean), own = mineNow(me) || []; let G = fresh0.get(key); if (!G) { if (fresh0.size > 40) fresh0.clear(); fresh0.set(key, G = { k: null, l, on: [] }); }
    const k = N && !N.man ? N.k : null; if (k !== G.k) { const ch = l.filter((n, i) => (me.because || {})[n] && !own.includes(n) && (me.react || []).some(c => c.n === n) && (!G.l.includes(n) || i < G.l.indexOf(n))); if (k && ch.length) G.on = ch.slice(0, 2); G.k = k; } G.l = l;
    return G.on.filter(n => l.includes(n) && !own.includes(n));
  }
  /* one short sentence for every item in a path: the enemy it answers, or what it does for your champion. The page shows one of these at a time */
  function say(me, foes, n, i, boots, fr){
    const w = (me.because || {})[n]; if (w) return fr && fr.includes(n) ? fit(`New: ${w}`, w) : w;
    const c = inSeat(byId[me.id]), o = CALC.item(n), k = CALC.kitOf(c).k, what = (ITEM_WHY[n] || "").replace(/\.$/, ""), low = what && what[0].toLowerCase() + what.slice(1), has1 = t => foes.filter(f => has(f, t)).map(f => f.n), two = l => nameList(l.slice(0, 2)), v = l => l.length > 1 ? "" : "s", l = [...me.core, ...me.lt];
    if (boots) return n === "Berserker's Greaves" ? `${me.n} attacks a lot, so attack speed is worth the most.` : n === "Sorcerer's Shoes" ? "These cut through magic resist, so every spell hits harder." : BOOT_WHY[n] || "Boots help you dodge and keep your distance."; if (!foes.length || !KIT || !A.base[c.id]) return what + ".";
    const N = now(foes) || blank(foes), X = nowCtx(me, foes), m = (me.moved || []).find(x => x.n === n), heal = has1("heal"), tanks = has1("tank");
    if (CALC.ANTIHEAL.includes(n) && heal.length) return `${two(heal)} heal${v(heal)} a lot, and this cuts their healing.`;
    if ((PEN[n] || MPEN[n]) && tanks.length && k !== "E") return fit(`${two(tanks)} will buy ${o.ap ? "magic resist" : "armor"}, and ${n === "Terminus" ? "every hit of this" : "this"} cuts through it.`, `Cuts through the ${o.ap ? "magic resist" : "armor"} their front line buys.`);
    if ((o.cur || o.burn) && tanks.length) return `${two(tanks)} ${tanks.length > 1 ? "have" : "has"} a lot of health, and this takes a share of it.`;
    if (n === "Serpent's Fang") { const s = has1("shield"); if (s.length) return `${two(s)} shield${v(s)} a lot, and this breaks shields.`; }
    { const K = killers(X, c, N), T = ((SAFE[isFront(c) ? "S" : k] || {})[K.t] || {})[n]; if (T >= .7 && K.s >= .3) return safeSay(N, K.top, K.t, n) + "."; }
    if (isFront(c) && !o.ad && !o.ap) for (const [t, d, word] of [["mr", "AP", "magic"], ["ar", "AD", "physical"]]) if (res(o, t) && !res(o, t === "mr" ? "ar" : "mr")) { const f = foes.filter(x => x.dt === d).sort((p, q) => (N.fw[q.id] || 1) - (N.fw[p.id] || 1)).map(x => x.n); if (f.length) return fit(DOES[n] && `${two(f)} deal${v(f)} ${word} damage, and this ${DOES[n]}.`, `${two(f)} deal${v(f)} ${word} damage, and this blocks a big part of it.`); }
    if (m && m.t === "poke") return `${two((me.threat && me.threat.src.poke || foes).map(f => f.n))} hit from range, and this heals it back.`;
    if (i === 0 && buildsOf(byId[me.id]).some(b => b.n && b.core[0] === n)) return fit(`Ranked ${me.n} players start with it: ${low}.`, what + ".");
    if (!CALC.FXI[n] || !what) return (what || "The strongest use of this slot against their team") + ".";
    const w2 = CALC.worth(X, l, me.b, n); const hits = w2.dmg >= 4 && w2.dmg >= w2.live && !DOES[n]; /* an item that is there to keep you alive isn't sold by its damage */ return fit(hits && `Adds ${w2.dmg}% damage for ${me.n}: ${low}.`, hits && `Adds ${w2.dmg}% damage: ${low}.`, w2.live >= 4 && /heal|shield|health|armor|resist|block|break|slow|untouch|burst/.test(low) && !o.burn && !o.cur && `You live ${w2.live}% longer: ${low}.`, what + ".");
  }
  /* the items these reasons put into a plan in this match: once you buy one, it's part of that plan */
  const said = new Map(), told = (me, foes, bid) => { const k = me + "|" + foes.map(f => f.id).join() + "|" + bid; if (!said.has(k)) { if (said.size > 60) said.clear(); said.set(k, new Set()); } return said.get(k); };
  return { told, say, fresh, MARKS, marksOf, look, now, blank, asks, killers, plan, threatLine, live, memo, W, reset: () => { live.clear(); memo.clear(); said.clear(); shown.clear(); fresh0.clear(); } };
})();
/* a plan after what the enemies have bought. react: the changes ({ n, out, why }), because: item -> its reason */
function reactView(me, foes, v){
  if (!v || !foes.length || !v.fixed || v.pure || v.std || !KIT || !A || !A.base || foes.some(f => !A.base[f.id])) return v; const src = buildsOf(byId[me.id] || me).find(x => x.id === v.bid); if (src && src.fun) return v;
  const N = REACT.now(foes), c = inSeat(me), k = bestKey(c, foes) + "|" + v.bid + "|re|" + v.core.join() + v.lt.join() + v.b + "|" + (N ? N.k : ""); if (bestCache.has(k)) return bestCache.get(k);
  let out = v;
  try { needKit([c, ...foes]); const X0 = (bestFor(me, foes) || {}).X || gameCtx(c, foes), X = N ? nowCtx(me, foes) : X0, own = mineNow(me) || [], o = [...v.core, ...v.lt], lk = o.findIndex(n => !own.includes(n)), best = v.bid === "best";
    const P = REACT.plan(X, X0, c, v, N || REACT.blank(foes), { key: me.id + "|" + foes.map(f => f.id).join() + "|" + v.bid, own, paid: n => liveInv && liveInv.c === me.id ? bkParts(n, liveInv.names.filter(x => !finished(x))).reduce((t, p) => t + p.paid, 0) : 0, lock: lk < 0 ? o.length : lk, boots: own.some(n => BOOTSN.test(n)), keep: v.mine ? o.slice(0, v.mine) : [], core: best ? null : v.core.slice(0, 3), keepBoots: v.bid === "mine" });
    const l = P.list; for (const x of P.ch) if (x.k === "in" && x.t !== "boots") REACT.told(me.id, foes, v.bid).add(x.n); out = { ...v, core: l.slice(0, 3), lt: l.slice(3), fixed: l.slice(1), b: P.b, moved: (v.moved || []).filter(m => l.includes(m.n) && l.indexOf(m.n) < m.from && !P.why[m.n]), react: P.ch, because: P.why, asks: P.asks.map(a => ({ t: a.t, s: a.s })), sit: (v.sit || []).filter(([, n]) => !l.includes(n)) }; } catch (e) { out = v; }
  return keepBest(k, out);
}
/* ----- without League's feed: tap an enemy, then what they're building ----- */
let foeOpen = null;
function foeMarksHTML(foes){
  if (foeFeed || !foes.length) return ""; const on = foes.find(f => f.id === foeOpen), M = REACT.MARKS;
  return `<section class="sec fbuy" aria-label="What the enemies are building"><span class="fbuy-h">What are they building? Tap an enemy and the build follows.</span><div class="fbuy-r">${foes.map(f => { const m = REACT.marksOf(f.id); return `<button type="button" data-fbuy="${esc(f.id)}" aria-expanded="${f === on}" aria-label="${esc(f.n)}${m.length ? `: ${esc(m.map(t => M[t][0]).join(", "))}` : ""}. Say what they're building">${champPic(f, 36)}${m.length ? `<small>${m.length === 1 ? esc(M[m[0]][0]) : `${m.length} things`}</small>` : ""}</button>`; }).join("")}</div>
    ${on ? `<div class="fbuy-c" role="group" aria-label="What ${esc(on.n)} is building">${Object.entries(M).map(([t, [w]]) => `<button type="button" class="chip" data-fmark="${t}" aria-pressed="${REACT.marksOf(on.id).includes(t)}">${w}</button>`).join("")}</div>` : ""}</section>`;
}
/* what an enemy has bought, as small pictures (in Who to watch) */
const foeItemsHTML = f => { const N = foeFeed ? REACT.now(foesNow()) : null, B = N && N.L.find(x => x.f.id === f.id); return B && B.names.length ? `<span class="ebx" role="img" aria-label="${esc(f.n)} has ${esc(nameList(B.names))}">${B.names.filter(n => gold(n) >= 300).sort((a, b) => gold(b) - gold(a)).slice(0, 7).map(n => `<span title="${esc(n)}">${itemIco(n, 20)}</span>`).join("")}</span>` : ""; };
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("[data-fbuy],[data-fmark]"); if (!b) return; e.preventDefault();
  if (b.dataset.fbuy) foeOpen = foeOpen === b.dataset.fbuy ? null : b.dataset.fbuy;
  else if (foeOpen && (game.foes || []).includes(foeOpen)) { const m = REACT.marksOf(foeOpen), t = b.dataset.fmark, n = m.includes(t) ? m.filter(x => x !== t) : [...m, t]; if (!game.fb || typeof game.fb !== "object" || Array.isArray(game.fb)) game.fb = {}; if (n.length) game.fb[foeOpen] = n; else delete game.fb[foeOpen]; saveGame(); }
  keepScroll(); const q = document.querySelector(b.dataset.fbuy ? `[data-fbuy="${CSS.escape(b.dataset.fbuy)}"]` : `[data-fmark="${CSS.escape(b.dataset.fmark)}"]`); if (q) q.focus({ preventScroll: true });
});
/* a new game: nothing the enemies bought, you bought or you marked carries over */
function planReset(){ liveFoes = null; foeFeed = false; liveInv = null; REACT.reset(); foeOpen = null; }
/* ===== The strict path: the third pick on the In game tab =====
   Champions who deal attack damage: every item (boots aside) has Lethality in this patch's item data. No Infinity Edge, no Serylda's, no Lord Dominik's: strict means strict.
   Champions who deal magic damage: lethality does nothing for them, so it's the same idea with magic penetration. Only three such items can be owned together
     (Void Staff and Cryptbloom share a rule), so the last slots are the strongest ability power items, and the card says so.
   Tanks and enchanters: neither makes sense. They get the magic pen card only when ranked players have a damage path on them, otherwise there is no third card.
   The list is fixed by the data; which of them, and in what order, is worked out for the game (Serpent's Fang against shields, Edge of Night against someone who
   starts on you with one spell). The class rules that keep lethality out of a crit build don't apply here, and nothing here reaches the other two picks. */
const LETHAL = (() => {
  const stat = w => Object.keys(A.itemMeta).filter(n => gold(n) >= 2100 && GATE.available(n) && !BOOTSN.test(n) && CALC.FXI[n] && A.itemMeta[n].s.includes(w));
  const listFor = (c, kind) => stat(kind === "leth" ? "Lethality" : "Magic Penetration").filter(n => !(A.base[c.id] && A.base[c.id][9] >= 350 && CALC.RANGED_NO.includes(n)) && !(A.base[c.id] && A.base[c.id][9] < 350 && CALC.MELEE_NO.includes(n)));
  /* which strict path suits a champion: "leth", "mpen" or none */
  function kind(c){
    if (!KIT || !A || !A.base || !A.base[c.id]) return null; needKit([c]); const k = KIT[c.n], ap = buildsOf(c).some(b => b.n && b.type === "ap");
    if (k.k === "T" || k.k === "E") return ap && c.dt !== "AD" ? "mpen" : null;
    if (c.dt === "AD") return "leth"; if (c.dt === "AP") return "mpen"; return k.t === "m" || ["B", "A", "G"].includes(k.k) ? "mpen" : "leth";
  }
  const STD = ["Garen", "LeeSin", "Ahri", "Caitlyn", "Thresh"], label = k => k === "leth" ? "Lethality" : "Magic pen";
  /* what this game asks of each item, on top of the maths */
  function nudges(X, me){
    const f = X.foes, has = (x, t) => (x.f || []).includes(t), tag = (x, t) => ((x.an || []).find(y => y[0] === t) || [0, 0])[1], w = x => (X.opt.fw || {})[x.id] || 1;
    const shields = X.tags.antiShield || 0, pick = f.reduce((t, x) => t + (tag(x, "spellshield") >= 1 ? .5 : 0) + (tag(x, "antiCC") >= 1.2 || tag(x, "qss") >= 1 ? .4 : 0) + (has(x, "burst") && x.dt === "AP" ? .3 : 0) * w(x), 0), lane = me.r === "Support" || me.r === "Jungle";
    return { "Serpent's Fang": shields >= 1.2 ? .05 * Math.min(3, shields) : -.08, "Edge of Night": pick >= 1 ? Math.min(.1, .035 * pick) : -.09, "Umbral Glaive": lane ? .03 : -.03, "The Collector": CALC.kitOf(me).c >= .35 || CALC.kitOf(me).k === "M" ? .05 : -.02, "Youmuu's Ghostblade": lane || CALC.kitOf(me).k === "S" ? .01 : -.01 };
  }
  function of(me, foes){
    const kd = kind(me); if (!kd) return null; me = inSeat(me); const real = foes.length ? foes : STD.map(i => byId[i]).filter(Boolean), N = foes.length ? REACT.now(foes) : null, k = bestKey(me, foes) + "|strict|" + (N ? N.k : ""); if (bestCache.has(k)) return bestCache.get(k);
    let out = null;
    try {
      needKit([me, ...real, ...teamOf(me)]); const base = buildsOf(byId[me.id]), src = base.find(b => b.n && b.type === (kd === "leth" ? "lethality" : "ap")) || base.find(b => !b.pure && b.type === (kd === "leth" ? "lethality" : "ap")) || winB(byId[me.id]);
      const own = (mineNow(me) || []).filter(n => !BOOTSN.test(n)), hb = (mineNow(me) || []).find(n => BOOTSN.test(n)), b0 = hb || (kd === "mpen" ? "Sorcerer's Shoes" : src.b), room = itemRoom(me.r, b0), L = listFor(me, kd);
      const X = { ...CALC.ctx({ ...me, b: b0 }, real, { team: teamOf(me), opp: foes.length ? realOpp(me, foes) : null, live: N ? N.m : undefined, fw: N ? N.fw : undefined }) }; X.nud = nudges(X, me);
      let R = CALC.solve(X, { items: L, strict: 1, wide: 1, keep: own, boots: b0 || undefined, room: Math.min(room, kd === "leth" ? L.length + own.length : own.length + 3) }), l = R ? R.order : [];
      if (own.length) l = [...own, ...l.filter(n => !own.includes(n))];
      /* magic pen runs out after three: the rest is ability power, best first */
      if (kd === "mpen" && l.length < room) { const ap = Object.keys(A.itemMeta).filter(n => !l.includes(n) && GATE.available(n) && gold(n) >= 2600 && CALC.item(n).ap && !CALC.item(n).ad && !CALC.SUP.includes(n) && CALC.FXI[n] && !CALC.MELEE_NO.includes(n)); const R2 = CALC.solve({ ...X, pure: 1 }, { items: [...new Set([...l, ...ap])], strict: 1, wide: 1, keep: l, boots: b0 || undefined, room }); if (R2) l = [...l, ...R2.order.filter(n => !l.includes(n))]; }
      if (l[0] !== own[0] && ["Serpent's Fang", "Edge of Night"].includes(l[0])) [l[0], l[1]] = [l[1], l[0]]; /* an answer to them, not a first item */
      l = l.slice(0, room); if (l.length < 3) throw 0;
      const nm = label(kd), b = { ...src, id: "lethal", label: nm, type: kd === "leth" ? "lethality" : "ap", core: l.slice(0, 3), lt: l.slice(3), or: [], b: b0 || "", pure: kd, own: 1, n: undefined, fun: undefined, off: undefined, view: undefined, room: null, kind: kd,
        pro: kd === "leth" ? "Every item has lethality: flat armor pen that hits soft targets hardest." : `Every magic pen item you can own together (${l.filter(n => L.includes(n)).length}), then ability power.`, con: "Nothing here keeps you alive for long.", when: kd === "leth" ? "They are soft and you're ahead." : "They haven't bought magic resist." };
      b.view = seatView(me, { ...viewOf(byId[me.id], { ...b, id: "lethal-" + k }), bid: "lethal", blabel: nm, btype: b.type, bown: true, pure: kd, core: b.core, lt: b.lt, or: [], sit: [], fixed: l.slice(1), b: b.b, strict: 1 }); VIEWS.delete(me.id + ":lethal-" + k);
      b.view = { ...b.view, core: b.core, lt: b.lt, or: [], fixed: l.slice(1) }; out = b;
    } catch (e) { out = null; }
    return keepBest(k, out);
  }
  /* an honest line on how it does here, from the calculator: its damage over the whole game (first item, first three, finished) and how it holds up, against Best for this game */
  function fit(me, foes){
    const b = of(me, foes), best = foes.length && bestFor(me, foes); if (!b || !best) return null; const c = inSeat(me), N = REACT.now(foes), k = bestKey(c, foes) + "|sfit|" + (N ? N.k : ""); if (bestCache.has(k)) return bestCache.get(k);
    const X = nowCtx(me, foes), bv = gameViewOf(me, foes, best.b), W = swift() ? [.28, .44, .28] : [.2, .35, .45], at = (v, i) => { const l = [...v.core, ...v.lt]; return CALC.score(X, [...l.slice(0, [1, 3, 9][i]), i ? v.b : ""].filter(Boolean), i, true); }, S = [0, 1, 2].map(i => [at(b, i), at(bv, i)]), avg = f => S.reduce((t, [p, q], i) => t + W[i] * f(p, q), 0),
      d = Math.round((Math.exp(avg((p, q) => Math.log(p.kill / q.kill))) - 1) * 100), dv = avg((p, q) => p.v - q.v), w = b.kind === "leth" ? "armor" : "magic resist", t = b.kind === "leth" ? "ar" : "mr";
    const st = N && N.L.filter(B => B[t] >= 45).sort((p, q) => q[t] - p[t]).slice(0, 2), as = b.kind === "leth" && CALC.kitOf(c).k === "M" && buildsOf(byId[me.id]).some(x => x.n && x.b === "Berserker's Greaves") && !buildsOf(byId[me.id]).some(x => x.n && x.type === "lethality"), why = st && st.length ? ` ${nameList(st.map(B => B.f.n))} ${st.length > 1 ? "are" : "is"} buying ${w}, which blunts it.` : as ? ` ${me.n} needs attack speed, and this has none.` : "";
    const lv = dv >= -.07 && d >= -12 ? 2 : d >= 3 || dv >= -.2 && d >= -25 ? 1 : 0, wd = lv === 2 ? "Strong here" : d >= 3 ? "Risky here" : lv ? "Okay here" : "Weak here"; return keepBest(k, { d, lv, word: wd, text: `${wd}: ${d >= 3 ? `${d}% more damage than` : d <= -3 ? `${-d}% less damage${!lv && d > -20 ? " and less safety" : ""} than` : "about the same damage as"} Best for this game${d >= -2 ? wd === "Risky here" ? ", but you die much sooner" : ", but nothing in it keeps you alive" : ""}.${d < -2 && lv < 2 ? why : ""}` });
  }
  return { kind, of, fit, listFor, label };
})();
const strictB = (me, foes = me && me.id === game.me ? foesNow() : []) => me && KIT && A && A.base ? LETHAL.of(me, foes) : null;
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
const maxWhy = (c, k) => `Max ${k} first: ${MAX_WHY[c.n] || "it's most of your damage"}.`;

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
    return `<section class="sec nowc" data-opener aria-label="Start of the match"><div class="nw-h"><h3><span class="h3t">First two minutes</span></h3>${queueSwitch() ? `<div class="nw-q">${queueSwitch()}</div>` : `<span class="aside">${QNAME()}</span>`}</div>
      <ol class="nw">${own && !own.length ? "" : row("Buy first", swift() ? start.map(chipOf).join(`<span class="gt" aria-hidden="true">+</span>`) : nwPlus(start), steps ? whyItem({ why: steps.find(x => x.stage === "Start").why }) : startWhy(me))}
      ${lv.length ? row(swift() ? "Your 3 points" : "Levels 1 to 3", keys, lvWhy) : row("Levels 1 to 3", `<span class="nw-i"><b>Attack damage</b></span>`, "His points go into stats, and attack damage helps every gun.")}
      ${fb.length ? row("First trip back", nwPlus(fb), buyNow ? lx.can || lx.main.length ? "What your gold buys right now." : `Save up for this first: ${gG(lx.goalLeft)} to go.` : fbGame ? whyItem(fbS) : `With about 1,300g: the best start on ${me.core[0]}.`) : ""}</ol></section>`;
  }
  /* the next buy: what the live game says, or the first item you haven't marked as bought */
  nowDraw = { id: me.id, html: () => nowHTML(me, foes, steps, line), last: "" }; /* a first back item (Executioner's Calling) isn't in the row: it is still the next buy */
  const x = me.id === game.me ? liveShop(me.id) : null, own = mineNow(me) || [], s = x && !x.done ? line.find(l => l.items[0].n === x.item) || { items: [{ n: x.item }] } : line.find(l => l.items[0].cls !== "quest" && !own.includes(l.items[0].n) && !(BOOTSN.test(l.items[0].n) && own.some(n => BOOTSN.test(n))));
  if (x && x.done || !s) return `<section class="sec nowc"><ol class="nw one"><li><span class="nw-k">Buy next</span><div class="nw-w"><b>Elixir and Control Wards</b></div><p>Your build is done, so spend gold before every Baron and Dragon fight.</p></li></ol></section>`;
  const n = s.items[0].n, L = x && liveShopParts(x), live = !!(typeof liveInv !== "undefined" && liveInv && liveInv.c === me.id);
  return `<section class="sec nowc" data-nextbuy aria-label="Next buy"><ol class="nw one"><li><span class="nw-k">${L ? esc(L.label) : "Buy next"}</span><div class="nw-w">${itemIco(x && !x.open ? liveShopPic(x) : n, 40)}<span><b>${esc(L ? L.head : n)}</b><small>${esc(L ? L.sub : `${gold(n).toLocaleString()}g`)}</small></span>${live ? "" : boughtBtn(me, n)}</div><p>${esc(x && x.fb ? whyItem(steps.find(l => l.stage === "First back")) || "This part helps against this enemy team right away." : liveShopWhy(x, whyItem(s)))}</p></li></ol></section>`;
}
/* gold grows every second and the page is redrawn only when someone buys something: the card follows the gold by itself (liveShopTick, swap.js) */
let nowDraw = null;
function nowTick(){ const e = document.querySelector("#panel [data-nextbuy],#panel [data-opener]"), N = nowDraw, kind = e && e.hasAttribute("data-opener") ? "data-opener" : "data-nextbuy"; if (!e || !N || N.id !== game.me || !liveShop(game.me)) return; const h = N.html(), old = N.last; if (nowDraw !== N) nowDraw = { ...N, last: h }; if (h === old || !h.includes(kind)) return; e.outerHTML = h; }
/* the first sentence of a longer reason */
const shortOf = t => String(t || "").split(/(?<=[.!?])\s+(?=[A-Z])/)[0];
/* ===== Shopping list: the parts to buy with the gold you'll have, at every stage =====
   The finished items are the plan; this is what you actually buy when you back. For each item in the build it shows what to buy with 800g, 1,300g and
   2,100g (the usual early, mid and late backs). The parts come from bkShop (base.html), the same place the Buy next card asks, with the same reason in mind
   (leadOf), so the list and the card never disagree. Enough to finish the item: finish it, and gold left over goes to the next item's best part. */
const SHOP = (() => {
  const TIERS = [800, 1300, 2100];
  /* what to buy toward `item` for `money`, given the parts you own. why: the reason shown for the item, nextWhy: the one shown for the item after it */
  function buy(item, money, own, X, prev, st, next, why = "", room = 6, nextWhy = ""){
    const L = leadOf(item, own || [], why), r = bkShop(money, item, own || [], false, true, { room, ...L }), buys = r.buys.map(b => ({ ...b })), cost = buys.reduce((t, b) => t + b.cost, 0);
    if (r.can) { const out = { item, finish: true, buys, cost, left: money - cost };
      if (next && out.left >= 300) { const nx = buy(next, out.left, [], X, [...(prev || []), item], st, null, nextWhy); if (!nx.finish && nx.buys.length) { out.buys.push(...nx.buys.map(b => ({ ...b, next }))); out.cost += nx.cost; out.left -= nx.cost; } }
      return out; }
    return { item, finish: false, buys, cost, left: money - cost, toGo: r.finish - cost, goal: r.goal };
  }
  /* every finished item in buying order, with what to buy at each gold amount. live: { item, own, room } while a match is followed, so the item you're on counts what you carry */
  function plan(line, X, says = {}, live = null){
    const its = line.filter(n => n && gold(n) && compsOf(n).length);
    return its.map((n, i) => { const on = live && live.item === n; return { n, cost: gold(n), on, tiers: TIERS.map(g => ({ g, ...buy(n, g, on ? live.own : [], X, its.slice(0, i), 0, its[i + 1], says[n] || "", on ? live.room : 6, says[its[i + 1]] || "") })) }; });
  }
  return { TIERS, buy, plan };
})();
/* what one buy says, in a few words */
function shopCell(t){
  if (!t.buys.length) return `<span class="sh0">${t.goal && t.goal !== t.item ? `Save up for ${esc(t.goal)}` : "Not enough for a part"}</span>`;
  const now = t.buys.filter(b => !b.next), nx = t.buys.filter(b => b.next);
  const chip = b => `<span class="mi" data-gx="${esc(itemTip(b.n))}">${itemIco(b.n, 18)}${b.done ? `Finish ${esc(b.n)}` : esc(b.n)}</span>`;
  return now.map(chip).join('<span class="gt" aria-hidden="true">+</span>') + (nx.length ? `<span class="shn">then ${nx.map(chip).join(" + ")} toward ${esc(nx[0].next)}</span>` : "") + (!t.finish && t.toGo > 0 ? `<small class="shg">${gp(t.toGo)} to go</small>` : "");
}
function shopListHTML(me, names, X){
  /* the next three items you haven't bought: that's what your next backs are for, and a short list stays readable on a phone */
  const own = me && me.id === game.me ? mineNow(me) || [] : [], x = me && me.id === game.me ? liveShop(me.id) : null, live = x && !x.done && !x.open && !x.fb ? { item: x.item, own: liveInv.names.filter(n => !finished(n)), room: Math.max(0, 6 - (liveInv.slots || 0)) } : null, all = SHOP.plan(names, X, me && me.id === game.me ? buyLineNow.says || {} : {}, live), P = all.filter(r => !own.includes(r.n)).slice(0, 3); if (!P.length) return "";
  return `<section class="sec shl"><p class="note" style="margin-top:0">What to buy when you go back to base with about this much gold. The parts that change your next fight most come first. If you can finish an item, do that before starting the next.</p>
    <div class="shrows">${P.map(r => `<div class="shr"><div class="shi">${itemIco(r.n, 28)}<span><strong>${all.indexOf(r) + 1}. ${esc(r.n)}</strong><small>${gp(r.cost)}</small></span></div><dl class="sht">${r.tiers.map(t => `<div><dt>${gp(t.g)}</dt><dd>${shopCell(t)}</dd></div>`).join("")}</dl></div>`).join("")}</div>
    <p class="note pstamp-n">${all.length > P.length ? `Showing your next ${P.length} items; the rest work the same way. ` : ""}Patch ${esc(META.patch)} item costs.</p></section>`;
}
/* ===== Items you've bought (any device): lock them, and the rest of the path is worked out around them ===== */
function boughtBtn(me, n){
  if (!A || !A.itemMeta[n] || BOOTSN.test(n) && !finished(n)) return "";
  const on = boughtNow().includes(n);
  return `<button type="button" class="icon-btn bgt${on ? " on" : ""}" data-havebuy="${esc(n)}" aria-pressed="${on}">${on ? `${ICON.check}Bought · tap to undo` : "I bought this"}</button>`;
}
function toggleBought(n){
  if (!game.me || !A.itemMeta[n]) return; if (game.haveFor !== game.me || !Array.isArray(game.have)) { game.have = []; game.haveFor = game.me; }
  const i = game.have.indexOf(n); if (i >= 0) game.have.splice(i, 1); else game.have.push(n);
  saveGame(); renderAll(); toast(i >= 0 ? `${n} unmarked. The path is back to normal.` : `${n} locked in. The rest of the path is built around it.`);
}
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-havebuy]"); if (!b) return; e.preventDefault(); toggleBought(b.dataset.havebuy); });
/* ===== Your swaps: "I bought something else" =====
   On the In game tab you can tell Rift you bought a different item than the one it showed. Rift remembers it for that champion (rcs.swaps,
   { champion: { item it showed: item you bought } }), puts your item in its place in every pick, and keeps the rest of the order.
   A pick that already has your item is left alone, so nothing appears twice. Undo puts Rift's item back. */
let mySwaps = store.get("rcs.swaps", {}); if (!mySwaps || typeof mySwaps !== "object" || Array.isArray(mySwaps)) mySwaps = {};
for (const [c, m] of Object.entries(mySwaps)) { if (!m || typeof m !== "object" || Array.isArray(m)) { delete mySwaps[c]; continue; } for (const [f, t] of Object.entries(m)) if (typeof t !== "string" || t === f) delete m[f]; }
const BOOTSN = /Boots|Greaves|Treads|Shoes|Steelcaps/;
const mySwapsOf = id => Object.prototype.hasOwnProperty.call(mySwaps, id) ? mySwaps[id] : {};
/* a view with your mySwaps laid over it. sw: the items you swapped in, and what each replaced */
function withSwaps(v){
  if (!v || !A || !A.itemMeta) return v; const s = mySwapsOf(v.id), all = [...(v.core || []), ...(v.lt || []), v.b].filter(Boolean); /* what the pick shows; its hidden "also good" list doesn't count */
  /* an old swap never hides what this game's enemies call for: an item that is here because of what they bought stays, unless you swapped it in this very game. The strict path takes no swaps */
  if (v.strict) return v; const now = Array.isArray(game.swn) && game.me === v.id ? game.swn : [], live = new Set((v.react || []).filter(c => c.k === "in").map(c => c.n));
  const M = {}, sw = {}; for (const [f, t] of Object.entries(s)) { if (live.has(f) && !now.includes(f)) continue; if (!all.includes(f) || all.includes(t) || !A.itemMeta[t] || all.some(h => h !== f && EXCL.some(g => g.includes(t) && g.includes(h)))) continue; M[f] = t; sw[t] = f; } /* a path that already has your item, or one it can't be owned with, is left as it is */
  if (!Object.keys(M).length) return v; const m = n => M[n] || n, L = l => Array.isArray(l) ? l.map(m) : l;
  return { ...v, core: L(v.core), lt: L(v.lt), or: (v.or || []).filter(n => !Object.values(M).includes(n)), fixed: L(v.fixed), b: v.b ? m(v.b) : v.b, sit: (v.sit || []).filter(([, n]) => !Object.values(M).includes(n)), sw };
}
/* the items you might have bought instead: likely ones first (this champion's other paths and situational items), then everything */
function swapChoices(me, from){
  const boots = BOOTSN.test(from), have = new Set([...(me.core || []), ...(me.lt || []), me.b].filter(Boolean)), c = byId[me.id];
  const clash = n => [...have].some(h => h !== from && EXCL.some(g => g.includes(n) && g.includes(h))), fits = n => A.itemMeta[n] && !have.has(n) && n !== from && !clash(n) && (boots ? BOOTSN.test(n) && gold(n) >= 900 && gold(n) <= 1600 : !BOOTSN.test(n) && gold(n) >= 2100);
  /* what kind of item it is: crit, attack speed, lethality, ability power, attack damage or defence */
  const kind = n => { const o = CALC.item(n); return o.crit ? "crit" : o.as && !o.ap ? "as" : o.leth ? "leth" : o.ap ? "ap" : o.ad ? "ad" : "def"; }, k0 = kind(from);
  const sup = (myPos(c || me) || me.r) === "Support", ap = me.dt === "AP", ad = me.dt === "AD";
  /* items that make sense for this champion at all: no support items off support, no ability power on an attack-damage champion and the reverse */
  const sane = n => { const o = CALC.item(n); if (!sup && ["Locket of the Iron Solari","Knight's Vow","Zeke's Convergence","Bandlepipes","Redemption","Mikael's Blessing","Moonstone Renewer","Echoes of Helia","Dawncore","Ardent Censer","Staff of Flowing Water","Shurelya's Battlesong","Whispering Circlet","Imperial Mandate"].includes(n)) return false; if (ad && o.ap && !o.ad && !o.as) return false; if (ap && (o.crit || o.leth || (o.ad && !o.ap && !o.hp))) return false; return true; };
  const before = c ? [...new Set(glog.filter(g => g.me === c.id).flatMap(g => g.ord || g.it || []))] : []; /* what you've bought on this champion before */
  /* the picks for this game first (Best for this game, Most winning, the strict path, Your build), then the champion's other paths */
  const foes = c ? (game.foes || []).map(id => byId[id]).filter(Boolean) : [], three = c ? [(() => { try { const x = bestFor(c, foes); return x && x.b; } catch { return null; } })(), winB(c), strictB(c), mineB(c)] : [];
  const pool = c ? [...three, ...buildsOf(c)].filter(Boolean).flatMap(b => [...(b.core || []), ...(b.lt || []), ...(b.or || []), b.b]).filter(Boolean) : [];
  const likely = [...new Set([...before, ...pool.filter(n => kind(n) === k0), ...(me.sit || []).map(x => x[1]), ...pool])].filter(n => fits(n) && (boots || sane(n))).slice(0, 10);
  const rest = Object.keys(A.itemMeta).filter(n => fits(n) && !likely.includes(n) && (boots || sane(n))).sort((a, b) => (kind(a) === k0 ? 0 : 1) - (kind(b) === k0 ? 0 : 1) || a.localeCompare(b));
  return { likely, rest };
}
/* under the item you tapped: say it's your swap (with Undo), or offer to tell Rift what you bought */
function swapUI(me, n, stage){
  if (!A || !A.itemMeta || !n || !(stage.startsWith("Item") || stage === "Boots")) return "";
  const from = me.sw && me.sw[n];
  if (from) return `<p class="swpn">${itemIco(from, 20)}<span>You bought this instead of <b>${esc(from)}</b>. Rift remembers it for ${esc(me.n)}.</span><button type="button" class="linkbtn" data-unswap="${esc(from)}">Undo</button></p>`;
  const { likely, rest } = swapChoices(me, n), o = l => l.map(x => `<option value="${esc(x)}">${esc(x)}</option>`).join("");
  return `<label class="swpq"><span>Bought something else?</span><select data-swapfrom="${esc(n)}" aria-label="Instead of ${esc(n)}, I bought"><option value="">Pick the item you bought</option>${likely.length ? `<optgroup label="Likely">${o(likely)}</optgroup>` : ""}<optgroup label="${likely.length ? "All other items" : "All items"}">${o(rest)}</optgroup></select><button type="button" class="linkbtn" data-swapsave>Save</button></label>`;
}
/* every swap you've told Rift about for this champion, with a way to remove each */
function swapList(me){
  const s = Object.entries(mySwapsOf(me.id)).filter(([f, t]) => A.itemMeta[f] && A.itemMeta[t]); if (!s.length) return "";
  return `<div class="swpl"><span class="swph">Your swaps for ${esc(me.n)}</span>${s.map(([f, t]) => `<span class="swpi">${itemIco(f, 20)}<s>${esc(f)}</s><span aria-hidden="true">→</span>${itemIco(t, 20)}<b>${esc(t)}</b><button type="button" class="swpx" data-unswap="${esc(f)}" aria-label="Remove the swap of ${esc(f)} for ${esc(t)}">${ICON.x || "×"}</button></span>`).join("")}</div>`;
}
function setSwap(id, from, to){
  const m = { ...mySwapsOf(id) };
  for (const k of Object.keys(m)) if (m[k] === to) delete m[k]; /* one item replaces one item */
  const shown = gameView(), back = shown && shown.sw && shown.sw[from]; if (back) m[back] = to; else m[from] = to; /* you swapped your swap (it's shown as yours here): Rift's item is still the one replaced */
  bestCache.clear(); game.swn = [...new Set([...(Array.isArray(game.swn) ? game.swn : []), from, back].filter(Boolean))].slice(-12); saveGame();
  mySwaps[id] = m; store.set("rcs.swaps", mySwaps);
  toast(`Got it: ${to} instead of ${from}. Rift will show that for ${byId[id].n} from now on.`); keepScroll();
  const b = document.querySelector(".swpn [data-unswap]"); if (b) b.focus();
}
/* in the desktop app, League's feed says what you own. A finished item that isn't in your build is probably a swap: Rift asks once */
let liveInv = null;
const finished = n => A.itemMeta[n] && (BOOTSN.test(n) ? gold(n) >= 900 && gold(n) <= 1600 : gold(n) >= 2100);
/* items League turns into another once their quest is done: counted as the item they came from (one Manamune, not two) */
/* the last six are the boots a finished mid-lane quest turns yours into: still Berserker's, Mercury's, Plated Steelcaps and so on for every rule here */
const GROWN = { 3042: "3004", 3040: "3003", 3121: "3119", 3170: "3009", 3171: "3158", 3172: "3006", 3173: "3111", 3174: "3047", 3175: "3020" }, TRINKETS = new Set([3340, 3363, 3364, 3330, 3513]);
/* Swiftplay's starters aren't in Rift's item data, but one of them still fills a slot you'll want back later */
const GUARD = { 3184: "Guardian's Hammer", 3177: "Guardian's Blade", 3112: "Guardian's Orb", 2051: "Guardian's Horn" };
function setLiveInv(c, ids){
  if (!A || !A.itemMeta) return false; const byNum = {}; for (const n of Object.keys(A.itemMeta)) byNum[A.itemMeta[n].id] = n;
  const list = (Array.isArray(ids) ? ids : []).map(Number).filter(i => Number.isInteger(i) && i > 0), names = list.map(i => byNum[GROWN[i] || String(i)]).filter(Boolean), slots = list.filter(i => !TRINKETS.has(i)).length;
  const k = c + ":" + names.join() + ":" + slots; if (liveInv && liveInv.k === k) return false; liveInv = { c, names, slots, k, guard: list.map(i => GUARD[i]).find(Boolean) || null }; return true;
}
/* ===== Next buy, from your real game (desktop app) =====
   The desktop app sees what you own and how much gold you have. The next item is the first one in your build you haven't finished; the parts
   you already carry count toward it (a B. F. Sword toward Infinity Edge), so what's left is the real price. Then: finish it now, or which part to
   buy with the gold you have. Boots count as done once you own any finished boots. */
/* the build's buy order for the game you're in, worked out again whenever the teams, your pick, your swaps, your items or theirs change */
let buyLineNow = { id: null, key: "", names: [], watch: [], says: {} };
const buyKey = () => [(liveFoes && liveFoes.k) || JSON.stringify(game.fb || ""), (liveInv && liveInv.k) || (game.have || []).join(), game.me, ...game.foes, "|", ...(game.team || []), "|", game.bld ? game.bld.c + game.bld.b : "", JSON.stringify(mySwapsOf(game.me))].join();
/* the enemies most dangerous to you, with what to do about it: one short line each */
const shortWhy = t => { const s = String(t || "").split(/(?<=[.;])\s/)[0].replace(/[;.]$/, ""); return s.length > 90 ? s.slice(0, 87).replace(/\s+\S*$/, "") + "…" : s; };
/* the one biggest danger, used by the headline, the top of Who to watch, How to win and the small window */
const topDanger = steps => steps.big ? steps.big.f : ((steps.danger || [])[0] || {}).f || null;
const watchOf = steps => steps.big ? [{ id: steps.big.f.id, n: steps.big.f.n, why: steps.big.text }] : (steps.danger || []).slice(0, 2).map(d => { const an = (steps.answers || []).find(x => x.f === d.f); return { id: d.f.id, n: d.f.n, why: shortWhy((an && an.note) || d.f.vs || "") }; });
/* this game's first back, when the plan has one for this enemy team (the cheap anti-heal part, Seeker's Armguard against a lane assassin) */
const saysOf = steps => Object.fromEntries((steps || []).filter(x => x.say).map(x => [x.items[0].n, x.say]));
const firstBackOf = steps => { const s = (steps || []).find(x => x.stage === "First back"), it = s && s.items.find(x => x.game); return it && A.itemMeta[it.n] ? it.n : null; };
function buyLine(id){
  if (buyLineNow.id === id && buyLineNow.key === buyKey()) return buyLineNow;
  const v = gameView(); if (!v || v.id !== id) return { id, names: [], watch: [] };
  const foes = foesNow(); let names, watch = [], says = {};
  let fb = null;
  if (foes.length) { const steps = upgradePath(v, foes, analyze(v, foes)); names = steps.filter(x => x.stage.startsWith("Item") || x.stage === "Boots").map(x => x.items[0].n); steps.big = REACT.threatLine(byId[id], foes, v); watch = watchOf(steps); fb = firstBackOf(steps); says = saysOf(steps); } else names = [v.core[0], v.b, ...v.core.slice(1), ...v.lt].filter(Boolean);
  return (buyLineNow = { id, key: buyKey(), names, watch, fb, says });
}
const liveR = () => window.RIFT_SHELL && RIFT_SHELL.ref && RIFT_SHELL.ref.live;
function liveShop(id){
  const R = liveR(); if (!R || R.state !== "game" || !liveInv || liveInv.c !== id || !A || !A.itemMeta) return null;
  const op = openLine(id); if (op) return op; /* your first shop: the starter comes before any part (before.js) */
  const line = buyLine(id).names; if (!line.length) return null;
  const owned = liveInv.names, fin = owned.filter(finished), bootsDone = owned.some(n => BOOTSN.test(n) && finished(n)), money = Math.max(0, Math.floor(Number(R.gold) || 0));
  /* a finished item that isn't in the build still takes a slot: it stands in for the earliest item you haven't built */
  let extra = fin.filter(n => !BOOTSN.test(n) && !line.includes(n)).length;
  const todo = line.filter(n => n && A.itemMeta[n] && !(BOOTSN.test(n) ? bootsDone : fin.includes(n))).filter(n => BOOTSN.test(n) || extra-- <= 0);
  if (!todo.length) return { done: true, money };
  const comps = owned.filter(n => !finished(n)), paidOf = n => bkParts(n, comps).reduce((t, p) => t + p.paid, 0);
  /* a big part you already carry (B. F. Sword) means finishing that item comes first */
  let item = todo[0]; const fb = buyLine(id).fb;
  /* before your first item is done, this game's first back comes first if you don't have it yet (or what it builds into) */
  const early = !fin.some(n => !BOOTSN.test(n)), hasFb = fb && (owned.includes(fb) || owned.some(n => compsOf(n).includes(fb)));
  if (early && fb && !hasFb && paidOf(item) < 1000) return liveShopFor(fb, { k: line.indexOf(item), n: line.length, owned, comps, money, first: true, fbWhy: true }); const most = todo.map(n => [n, paidOf(n)]).sort((x, y) => y[1] - x[1])[0]; if (most[0] !== item && most[1] > paidOf(item) && (most[1] >= 1000 || most[1] >= .4 * gold(most[0]))) item = most[0];
  const needBoots = !owned.some(n => BOOTSN.test(n) || n === "Boots") && line.some(n => BOOTSN.test(n)) && !BOOTSN.test(item) && line.indexOf(item) > 0;
  return liveShopFor(item, { k: line.indexOf(item), n: line.length, owned, comps, money, needBoots, first: item !== todo[0] });
}
/* the part the reason on screen asks for: cutting healing starts with the item's anti-heal part (nothing else in it touches healing), armor or magic pen with its pen part */
function leadOf(item, comps, why){
  const c = compsOf(item), t = String(why || ""); if (CALC.ANTIHEAL.includes(item) && /heal/i.test(t)) { const p = c.find(n => CALC.AH_ALL.includes(n)); return p && !comps.some(n => CALC.AH_ALL.includes(n)) ? { lead: p, strict: true } : {}; }
  const p = /armor pen|magic pen|cuts? through/i.test(t) && c.find(n => /Penetration/.test((A.itemMeta[n] || {}).s || "")); return p && !comps.includes(p) ? { lead: p } : {};
}
/* what to buy toward one item, with what you carry, the slots you have left and the gold you have */
function liveShopFor(item, { k, n, owned, comps, money, needBoots = false, first = false, fbWhy = false }){
  const why = (buyLine(liveInv.c).says || {})[item] || "", L = fbWhy ? {} : leadOf(item, comps, why), slots = liveInv.slots || 0, res = bkShop(money, item, comps, needBoots, owned.includes("Control Ward"), { room: Math.max(0, (slots > 6 ? 7 : 6) - slots), ...L });
  const parts = bkParts(item, comps), paid = parts.reduce((t, p) => t + p.paid, 0), main = res.buys.filter(b => b.part || b.sub), cost = main.reduce((t, b) => t + b.cost, 0);
  /* what can make way when a slot is missing: the starter, or the cheapest part this item can't use */
  const used = new Set(parts.flatMap(p => p.have ? [p.n] : p.subs)), start = owned.find(x => /^Doran's /.test(x)) || liveInv.guard || comps.filter(x => !used.has(x) && !/World Atlas|Runic Compass|Bounty of Worlds/.test(x) && Object.values(A.itemMeta).some(m => (m.c || []).includes(x))).sort((a, b) => gold(a) - gold(b))[0] || null;
  const full = !res.can && !main.length && !!res.more; /* the gold is there, a slot isn't */
  return { item, k, n, money, left: res.finish, paid, parts, buys: res.buys, can: res.can, cost, after: res.finish - cost, main: main.map(b => b.n), sub: main.length && main.every(b => b.sub) ? main[0].sub : null, goal: res.goal, goalLeft: Math.max(0, res.goalLeft - (res.goal === item ? money : money)), lead: L.strict && !fbWhy && !res.can ? L.lead : null, first, fb: fbWhy, full, sell: full ? start : null, more: !full && res.more && start ? { n: res.more, sell: start } : null };
}
/* the reason that goes with the buy. When the anti-heal part comes first, the sentence is about that part. Under a part, a number is said to be the finished item's */
function liveShopWhy(x, why){ const t = String(why || "").replace(/ (comes|stays) (first|second|third|fourth|fifth|sixth|seventh|last)\b/, " comes now"); /* it's what you're buying, wherever it stood in the row */ return x && x.item && !x.can && !x.lead ? t.replace(/^Adds (?=\d+% damage)/, "The finished item adds ").replace(/^You live (?=\d+% longer)/, "With the finished item you live ") : x && x.lead ? t.replace(/, so cutting that healing [^.]*\.?$/, `: ${x.lead} cuts that healing right away.`) : t; }
/* in words: one line for the auto-record switch, more for the shopping section; head/sub for the small window */
const gG = n => Math.max(0, Math.round(n)).toLocaleString() + "g";
function liveShopParts(x){
  if (!x || x.done) return { label: "Build done", head: "Elixir and Control Wards", sub: "Before Baron and Dragon fights" };
  if (x.open) return { label: "Buy first", head: x.open.first.join(" + "), sub: x.open.then.length ? `Then ${x.open.then.join(" + ")}` : "Before you leave base" };
  if (x.full) return { label: "Bag full", head: x.sell ? `Sell ${x.sell}` : x.money >= x.left ? x.item : `Save for ${x.item}`, sub: x.sell ? `Then buy toward ${x.item}` : x.money >= x.left ? "You have the gold. Free a slot first" : `${gG(x.left - x.money)} to go` };
  if (x.fb) return { label: "First trip back", head: x.item, sub: x.can ? `${gG(x.left)}, for this enemy team` : `${gG(x.left - x.money)} to go, for this enemy team` };
  if (x.can) return { label: "Buy next", head: `${x.paid ? "Finish " : ""}${x.item}`, sub: gG(x.left) };
  if (x.main.length) return { label: "Buy next", head: x.main.join(" + "), sub: `Then ${gG(x.after)} more finishes ${x.item}${x.more ? `. If you sell ${x.more.sell}, ${x.more.n} fits too` : ""}` };
  return { label: "Save up", head: x.goal, sub: `${gG(x.goalLeft)} to go${x.goal === x.item ? "" : `, toward ${x.item}`}` };
}
/* the picture: what you look for in the shop, so the part, not the finished item */
const liveShopPic = x => x.full && x.sell && A.itemMeta[x.sell] ? x.sell : x.can || x.fb ? x.item : x.main[0] || x.goal || x.item;
function liveShopSay(x, short){
  if (!x) return ""; if (x.done) return "Every item in your build is done";
  if (x.open) return `Start with ${[...x.open.first, ...x.open.then].join(" + ")}`;
  const lead = x.fb ? `First back: ${x.item}, for this enemy team. ` : x.first && x.paid ? `Finish ${x.item} first: you already have ${x.parts.filter(p => p.have || p.subs.length).map(p => p.have ? p.n : p.subs.join(" and ")).join(" and ")}. ` : "";
  if (x.full) return `Your bag is full: ${x.sell ? `sell ${x.sell}, then build toward ${x.item}` : x.money >= x.left ? `you have the gold for ${x.item}, so free a slot first` : `save up for ${x.item}, ${gG(x.left - x.money)} to go`}`;
  if (x.can) return `${lead}${x.paid ? "Finish" : "Buy"} ${x.item} now: ${gG(x.left)}`;
  if (x.fb) return `${lead}${gG(x.left - x.money)} to go${short ? "" : `, you have ${gG(x.money)}`}`;
  if (x.main.length) return `${lead}Buy ${x.main.join(" + ")} now (${gG(x.cost)}). Then ${gG(x.after)} more finishes ${x.item}${x.more && !short ? `. If you sell ${x.more.sell}, ${x.more.n} fits too` : ""}`;
  return `${lead}Save up for ${x.goal}: ${gG(x.goalLeft)} to go${short ? "" : `, you have ${gG(x.money)}`}`;
}
function liveShopHTML(id){
  const x = liveShop(id); if (!x) return "";
  if (x.done) return `<p class="bk-live-l">${ICON.check}<span>Every item in your build is done. Spend on Control Wards and an Elixir before fights.</span></p>`;
  if (x.open) return `<p class="bk-say"><b>${esc(liveShopSay(x))}</b>.</p>`;
  const extra = x.full ? [] : x.buys.filter(b => b.boots || b.ward).map(b => b.n);
  return `<div class="bk-live-l"><div class="bk-it">${itemIco(x.item, 40)}<div><small>Building now, from your game</small><strong>${esc(x.item)}</strong><span>${x.paid ? `${gp(x.left)} left (your parts paid ${gp(x.paid)})` : gp(x.left)}</span></div></div>
    <p class="bk-say"><b>${esc(liveShopSay(x))}</b>.</p>${x.parts.length ? `<div class="bk-parts">${x.parts.map(p => `<span class="bk-part${p.have ? " on" : ""}">${itemIco(p.n, 22)}${esc(p.n)}<small>${p.have ? "you have it" : p.paid ? `${gp(gold(p.n) - p.paid)} left` : gp(gold(p.n))}</small></span>`).join("")}</div>` : ""}
    ${extra.length ? `<p class="note">With what's left: ${esc(nameList(extra))}.</p>` : ""}</div>`;
}
/* gold changes every second: only the small live parts are redrawn, not the whole page */
function liveShopTick(){ const id = game.me; document.querySelectorAll("[data-bklive]").forEach(el => { const h = liveShopHTML(id); if (el._h !== h) { el._h = h; el.innerHTML = h; el.hidden = !h; } }); document.querySelectorAll(".lineup li").forEach(li => li.classList.remove("nxt")); const x = liveShop(id); if (x && !x.done && x.k >= 0) { const li = document.querySelectorAll(".lineup li")[x.k]; if (li) li.classList.add("nxt"); } nowTick(); }
/* the enemies' real items during a match (desktop). m: champion id -> finished items and boots; p: the parts they carry. Every pick answers these (react.js) */
let liveFoes = null;
function setLiveFoes(map){
  if (!A || !A.itemMeta || !map) return false; const byNum = setLiveFoes.m || (setLiveFoes.m = Object.fromEntries(Object.keys(A.itemMeta).map(n => [A.itemMeta[n].id, n]))), out = {}, parts = {};
  for (const [c, ids] of Object.entries(map)) { if (!byId[c] || !Array.isArray(ids)) continue; const l = ids.map(i => byNum[GROWN[i] || String(i)]).filter(Boolean).slice(0, 9), f = [...new Set(l.filter(finished))], p = l.filter(n => !finished(n) && gold(n) >= 300 && !/^(Doran's|Control Ward|World Atlas|Bounty of Worlds)/.test(n)); if (f.length) out[c] = f.sort(); if (p.length) parts[c] = p.sort(); }
  /* a part counts from the first back: a Chain Vest at 5 minutes says as much as a Randuin's Omen at 15 */
  const k = JSON.stringify([out, parts]), was = foeFeed; foeFeed = true; if (game.fb) { game.fb = null; saveGame(); } if (was && (liveFoes ? liveFoes.k : "[{},{}]") === k) return false; liveFoes = k !== "[{},{}]" ? { m: out, p: parts, k } : null; return true;
}
function swapHint(me, names){
  if (!liveInv || liveInv.c !== me.id) return ""; const own = new Set(liveInv.names), used = new Set(), out = [];
  for (const n of liveInv.names) { if (!finished(n) || names.includes(n) || used.has(n)) continue; const from = names.find(x => !own.has(x) && !used.has(x) && BOOTSN.test(x) === BOOTSN.test(n) && !names.some(h => h !== x && EXCL.some(g => g.includes(n) && g.includes(h)))); if (from) { used.add(from); used.add(n); out.push([from, n]); } }
  return out.map(([f, t]) => `<p class="swph2">${itemIco(t, 24)}<span>You bought <b>${esc(t)}</b>, which isn't in this build. Was it instead of <b>${esc(f)}</b>?</span><button type="button" class="linkbtn" data-swapset="${esc(f)}" data-swapto="${esc(t)}">Yes, remember it</button></p>`).join("");
}
/* choosing in the list doesn't save (arrow keys change it on Windows); Save does */
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("[data-swapsave]"); if (!b) return; e.preventDefault(); const s = b.parentElement.querySelector("[data-swapfrom]");
  if (!s || !s.value || !game.me || !A.itemMeta[s.value]) { if (s) s.focus(); toast("Pick the item you bought first."); return; } setSwap(game.me, s.dataset.swapfrom, s.value);
});
document.addEventListener("click", e => {
  const x = e.target.closest && e.target.closest("[data-swapset]"); if (!x || !game.me || !A.itemMeta[x.dataset.swapto]) return; e.preventDefault(); setSwap(game.me, x.dataset.swapset, x.dataset.swapto);
});
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("[data-unswap]"); if (!b || !game.me) return; e.preventDefault();
  const id = game.me, f = b.dataset.unswap, m = { ...mySwapsOf(id) }, t = m[f]; delete m[f]; if (Object.keys(m).length) mySwaps[id] = m; else delete mySwaps[id]; store.set("rcs.swaps", mySwaps); bestCache.clear();
  toast(`${f} is back in the build${t ? ` instead of ${t}` : ""}.`); keepScroll(); const q = document.querySelector(".lineup li.on button"); if (q) q.focus();
});
/* ===== Your stats: a small database for each champion you play =====
   Every game Rift saves (rcs.log) can carry st: what League's feed showed when the match ended (kills, deaths, assists, CS, vision, level,
   first blood, best multikill, dragons, towers, length) and, when the League client's end-of-game screen could be read, damage, gold and healing.
   The desktop app fills these in by itself; a game you log by hand keeps just the win or loss. Nothing leaves this computer. */
/* the game history: up to 1,000 games, but a champion's newest 150 are never pushed out by other champions' games */
/* games (and saved builds) you deleted: remembered by match number or by when they were saved, with when you deleted them, so importing
   your match history or adding stats from another device doesn't bring them back. Undo writes when you brought it back; on every device
   the newer of the two wins. { id: time } with a positive time for deleted, negative for brought back. */
const GONE_ID = /^[gts]\d{1,14}$/;
const cleanGone = o => { const r = {}; if (!o || typeof o !== "object" || Array.isArray(o)) return r; for (const [k, v] of Object.entries(o)) { const n = Number(v); if (GONE_ID.test(k) && Number.isFinite(n) && n !== 0 && Math.abs(n) < 4e12) r[k] = n; } const keys = Object.keys(r); if (keys.length > 3000) keys.sort((a, b) => Math.abs(r[a]) - Math.abs(r[b])).slice(0, keys.length - 3000).forEach(k => delete r[k]); return r; };
let goneLog = cleanGone(store.get("rcs.gone", {}));
{ const old = store.get("rcs.logdel", []); if (Array.isArray(old) && old.length) { for (const d of old.slice(-3000)) { const m = /@(\d{1,14})$/.exec(String(d)); if (m && !(("t" + m[1]) in goneLog)) goneLog["t" + m[1]] = 1; } goneLog = cleanGone(goneLog); store.set("rcs.gone", goneLog); try { localStorage.removeItem("rcs.logdel"); } catch {} } } /* deletions saved by Rift 1.3.0 */
const gameIds = g => [g && g.st && g.st.gid ? "g" + g.st.gid : null, g && Number.isFinite(Number(g.t)) ? "t" + Number(g.t) : null].filter(Boolean);
const isGone = g => gameIds(g).some(x => goneLog[x] > 0);
function forgetGame(g){ const now = Date.now(); for (const k of gameIds(g)) goneLog[k] = now; goneLog = cleanGone(goneLog); store.set("rcs.gone", goneLog); }
function unforgetGame(g){ const now = Date.now(); for (const k of gameIds(g)) goneLog[k] = -now; store.set("rcs.gone", goneLog); }
function trimLog(l){ if (l.length <= 1000) return l; const per = {}; return l.filter((g, i) => { per[g.me] = (per[g.me] || 0) + 1; return i < 1000 || per[g.me] <= 150; }).slice(0, 1600); }
/* numbers read back from storage get the same limits they were saved with, so a damaged or imported game can't show NaN */
const ST_MAX = { gid: 1e13, k: 99, d: 99, a: 99, cs: 2000, w: 500, lv: 20, tk: 300, fb: 1, mk: 5, dr: 10, tw: 11, len: 7200, dmg: 1e6, dmgP: 1e6, dmgM: 1e6, dmgT: 1e6, mit: 1e6, heal: 1e6, gold: 1e5, vis: 500, cc: 1e4, obj: 1e6, share: 100 };
function stOf(g){ const o = g && g.st; if (!o || typeof o !== "object") return null; const r = {}; for (const [k, mx] of Object.entries(ST_MAX)) { const v = Number(o[k]); if (o[k] != null && Number.isFinite(v) && v >= 0 && v <= mx) r[k] = v; } return Number.isFinite(r.k) && Number.isFinite(r.d) && Number.isFinite(r.a) ? r : Object.keys(r).length ? { ...r, partial: 1 } : null; }
const stPer = (v, s) => s > 0 ? v / (s / 60) : 0;
const stAvg = (l, f) => { const v = l.map(f).filter(x => Number.isFinite(x)); return v.length ? v.reduce((t, x) => t + x, 0) / v.length : null; };
const stF1 = v => v == null ? "–" : v >= 100 ? Math.round(v).toLocaleString() : (Math.round(v * 10) / 10).toString();
const stKda = s => (s.k + s.a) / Math.max(1, s.d);
const stLen = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;
const STMK = ["", "", "Double kill", "Triple kill", "Quadra kill", "Penta kill"];
/* a game's numbers that matter, per minute where that's fairer: null when the game didn't record it */
function stNums(g){
  const s = g.st, m = s && s.len ? s.len / 60 : 0, t10 = g.t10 && typeof g.t10 === "object" ? g.t10 : null, at = Array.isArray(g.at) ? g.at : [], ord = Array.isArray(g.ord) ? g.ord : [];
  const fi = ord.findIndex(n => typeof n === "string" && !BOOTSN.test(n)), first = fi >= 0 && Number.isFinite(Number(at[fi])) ? Number(at[fi]) : null;
  return { kda: s && !s.partial ? stKda(s) : null, d10: s && !s.partial && m ? s.d / m * 10 : null, cs: s && m && Number.isFinite(s.cs) ? s.cs / m : null, cs10: t10 && Number.isFinite(Number(t10.cs)) ? Number(t10.cs) : null,
    kp: s && s.tk ? Math.min(1, (s.k + s.a) / s.tk) : null, dmg: s && s.dmg && m ? s.dmg / m : null, share: s && s.share ? s.share : null, gold: s && s.gold && m ? s.gold / m : null, vis: s ? (s.vis || s.w || null) : null, first, len: s && s.len ? s.len : null };
}
/* a little line of the last 20 games, oldest on the left */
function spark(vals, lab){ /* the newest value is written at the right end */
  const v = vals.filter(Number.isFinite); if (v.length < 3) return ""; const lo = Math.min(...v), hi = Math.max(...v), W = 120, H = 28, x = i => (i / (v.length - 1) * (W - 4) + 2).toFixed(1), y = n => (H - 3 - (hi === lo ? .5 : (n - lo) / (hi - lo)) * (H - 6)).toFixed(1);
  return `<svg class="spk" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(lab)} over your last ${v.length} games, from ${stF1(v[0])} to ${stF1(v[v.length - 1])}"><polyline points="${v.map((n, i) => `${x(i)},${y(n)}`).join(" ")}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${x(v.length - 1)}" cy="${y(v[v.length - 1])}" r="2.4" fill="currentColor"/></svg><b class="spv">${stF1(v[v.length - 1])}</b>`;
}
let statAll = false; /* Every game shows 10 until you ask for all */
let statUndo = null; /* the game you just deleted, until you undo it or do something else */
function statsHTML(c){
  STATS_SIDE = "";
  const l = glog.filter(g => g.me === c.id).map(g => ({ ...g, st: stOf(g) })), mine = favs.has(c.id);
  const head = `<section class="sec"><h3><span class="h3t">Your stats on ${esc(c.n)}</span>${l.length ? `<span class="aside">${l.length} game${l.length > 1 ? "s" : ""}</span>` : ""}</h3>${roomHTML()}`;
  const undo = statUndo && statUndo.g.me === c.id ? `<p class="stundo" role="status">Deleted a ${statUndo.g.win ? "win" : "loss"} from ${new Date(statUndo.g.t).toLocaleDateString(undefined, { month: "short", day: "numeric" })}. <button type="button" class="linkbtn" data-statundo>Undo</button></p>` : "";
  const hist = window.riftHost && window.riftHost.history ? `<p class="sthist"><button type="button" class="icon-btn" data-abt="hist">Add my recent games from League</button><span>Reads your last 20 matches from the League client: games from before auto-record, or from another computer.</span></p>` : "";
  if (!l.length) return `${head}${undo}${hist}<p class="lead">${mine ? "No games yet." : `You haven't played ${esc(c.n)} with Rift yet.`} ${window.riftHost ? "With <b>Fill in my games automatically</b> on (In game tab), every match on Summoner's Rift is saved here by itself: the win or loss, your K/D/A, CS, vision, the items you bought and the damage from the end-of-game screen." : "The desktop app records your games here by itself: the win or loss, K/D/A, CS, vision, items and damage. On this device you can log a result on the In game tab."}</p></section>`;
  const N = l.map(stNums), w = l.filter(g => g.win).length, S = l.filter(g => g.st && !g.st.partial);
  const avgOf = (k, from = 0, to = l.length) => stAvg(N.slice(from, to), x => x[k]);
  /* last 10 against all of them: an arrow only when it's a real change (more than half the usual spread) */
  const trend = (k, up) => { if (l.length < 12) return ""; const all = N.map(x => x[k]).filter(Number.isFinite); if (all.length < 12) return ""; const m = all.reduce((t, x) => t + x, 0) / all.length, sd = Math.sqrt(all.reduce((t, x) => t + (x - m) ** 2, 0) / all.length); const r = avgOf(k, 0, 10); if (r == null || !(sd > 1e-6) || Math.abs(r - m) < sd * .5 || Math.abs(r - m) < Math.abs(m) * .03) return ""; const better = (r > m) === up; return ` <i class="trd ${better ? "g" : "b"}" title="Your last 10 games: ${stF1(r)}, against ${stF1(m)} overall">${r > m ? "▲" : "▼"}</i>`; };
  const tile = (v, t, sub = "", tr = "") => `<div class="stt"><b>${v}${tr}</b><span>${t}</span>${sub ? `<small>${sub}</small>` : ""}</div>`;
  const tiles = [tile(`${Math.round(w / l.length * 100)}%`, "Win rate", `${w}–${l.length - w}`)];
  if (S.length) tiles.push(tile(stF1(S.reduce((t, g) => t + g.st.k + g.st.a, 0) / Math.max(1, S.reduce((t, g) => t + g.st.d, 0))), `KDA${q("kda", "KDA")}`, `${stF1(stAvg(S, g => g.st.k))} / ${stF1(stAvg(S, g => g.st.d))} / ${stF1(stAvg(S, g => g.st.a))}${avgOf("d10") != null ? `, ${stF1(avgOf("d10"))} deaths per 10 min` : ""}`, trend("kda", true)));
  if (avgOf("cs") != null) tiles.push(tile(stF1(avgOf("cs")), `CS a minute${q("cs", "CS")}`, avgOf("cs10") != null ? `${Math.round(avgOf("cs10"))} at 10 minutes` : "", trend("cs", true)));
  if (avgOf("kp") != null) tiles.push(tile(`${Math.round(avgOf("kp") * 100)}%`, `Kill participation${q("kp", "Kill participation")}`, "", trend("kp", true)));
  if (avgOf("dmg") != null) tiles.push(tile(stF1(avgOf("dmg")), "Damage a minute", avgOf("share") != null ? `${Math.round(avgOf("share"))}% of your team's` : "", trend("dmg", true)));
  if (avgOf("gold") != null) tiles.push(tile(stF1(avgOf("gold")), "Gold a minute", "", trend("gold", true)));
  if (avgOf("vis") != null) tiles.push(tile(stF1(avgOf("vis")), `Vision score${q("vision", "Vision score")}`, "a game", trend("vis", true)));
  if (avgOf("first") != null) tiles.push(tile(stLen(avgOf("first")), "First item done", "on average", trend("first", false)));
  
  const form = `<div class="stform" aria-label="Your last ${Math.min(10, l.length)} games, newest first">${l.slice(0, 10).map(g => `<span class="${g.win ? "w" : "l"}" title="${g.win ? "Win" : "Loss"}">${g.win ? "W" : "L"}</span>`).join("")}</div>`;
  const last = N.slice(0, 20).reverse(), sk = [spark(last.map(x => x.kda), "KDA"), spark(last.map(x => x.dmg), "Damage a minute")];
  const sparks = sk.some(Boolean) ? `<div class="spks">${sk[0] ? `<div><span>KDA</span>${sk[0]}</div>` : ""}${sk[1] ? `<div><span>Damage a minute</span>${sk[1]}</div>` : ""}<small class="spn">older → newer</small></div>` : "";
  const D = S.filter(g => g.st.dmg > 0), best = { mk: Math.max(0, ...S.map(g => g.st.mk || 0)), k: Math.max(0, ...S.map(g => g.st.k)), dmg: Math.max(0, ...D.map(g => g.st.dmg)), fb: S.filter(g => g.st.fb).length };
  const recs = [avgOf("len") != null ? `Average game: <b>${stLen(avgOf("len"))}</b>` : "", best.k ? `Most kills: <b>${best.k}</b>` : "", best.mk >= 2 ? `Best: <b>${STMK[Math.min(5, best.mk)]}</b>` : "", best.dmg ? `Most damage: <b>${best.dmg.toLocaleString()}</b>` : "", best.fb ? `First blood <b>${best.fb}</b> time${best.fb > 1 ? "s" : ""}` : ""].filter(Boolean);
  /* the side column: builds, items, lane opponents, lanes, swaps */
  const by = [...new Set(l.map(g => g.bld).filter(x => typeof x === "string" && x))].map(id => ({ id, lab: String((l.find(g => g.bld === id) || {}).bl || id), r: myRec(c.id, id) })).filter(x => x.r.n).sort((p, q) => q.r.n - p.r.n);
  const it = Object.create(null); l.forEach((g, i) => { for (const n of new Set((g.ord || g.it || []).filter(x => typeof x === "string" && A.itemMeta[x] && finished(x) && !BOOTSN.test(x)))) { const x = it[n] || (it[n] = { n: 0, w: 0, d: [] }); x.n++; if (g.win) x.w++; if (N[i].dmg != null) x.d.push(N[i].dmg); } });
  const items = Object.entries(it).filter(([, x]) => x.n >= 2).sort((p, q) => q[1].w / q[1].n - p[1].w / p[1].n || q[1].n - p[1].n).slice(0, 8);
  const opp = Object.create(null); for (const g of l) if (g.opp && byId[g.opp]) { const x = opp[g.opp] || (opp[g.opp] = { n: 0, w: 0 }); x.n++; if (g.win) x.w++; }
  const opps = Object.entries(opp).sort((p, q) => p[1].w / p[1].n - q[1].w / q[1].n || q[1].n - p[1].n).slice(0, 6);
  const lanes = Object.create(null); for (const g of l) if (SLOTS.includes(g.pos)) { const x = lanes[g.pos] || (lanes[g.pos] = { n: 0, w: 0 }); x.n++; if (g.win) x.w++; }
  const sw = {}; for (const g of l) for (const [f, t] of Array.isArray(g.sw) ? g.sw : []) { const key = f + " → " + t; sw[key] = (sw[key] || 0) + 1; }
  STATS_SIDE = `${items.length ? `<section class="sec"><h3><span class="h3t">Your items</span><span class="aside">best first, 2+ games</span></h3><table class="sttab sti"><thead><tr><th>Item</th><th>Games</th><th>Record</th><th>Dmg/min</th></tr></thead><tbody>${items.map(([n, x]) => `<tr><td>${itemIco(n, 20)} ${esc(n)}</td><td>${x.n}</td><td>${x.w}–${x.n - x.w}</td><td>${x.d.length ? stF1(x.d.reduce((t, v) => t + v, 0) / x.d.length) : "–"}</td></tr>`).join("")}</tbody></table></section>` : ""}
    ${opps.length ? `<section class="sec"><h3><span class="h3t">Your lane opponents</span><span class="aside">hardest first</span></h3>${opps.map(([id, x]) => `<div class="recr"><span>${champPic(byId[id], 22)} ${esc(byId[id].n)}</span>${recBar(x)}</div>`).join("")}</section>` : ""}
    ${Object.values(lanes).filter(x => x.n >= 3).length > 1 ? `<section class="sec"><h3><span class="h3t">By lane</span></h3>${Object.entries(lanes).filter(([, x]) => x.n >= 3).map(([p, x]) => `<div class="recr"><span>${esc(p)}</span>${recBar(x)}</div>`).join("")}</section>` : ""}
    ${by.length > 1 || by.length && by[0].r.n >= 3 ? `<section class="sec"><h3><span class="h3t">By build</span></h3>${by.map(x => `<div class="recr"><span>${esc(x.lab)}</span>${recBar(x.r)}</div>`).join("")}</section>` : ""}
    ${Object.keys(sw).length ? `<section class="sec"><h3><span class="h3t">Your usual swaps</span></h3><p class="lead">${Object.entries(sw).sort((p, q) => q[1] - p[1]).slice(0, 4).map(([x, n]) => `${esc(x)} <small>(${n})</small>`).join("<br>")}</p></section>` : ""}`;
  const row = g => { const s = g.st || {}, has = !!g.st && !s.partial; return `<tr><td><span class="${g.win ? "w" : "l"}">${g.win ? "Win" : "Loss"}</span><small>${new Date(g.t).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</small></td>
    <td>${has ? `${s.k}/${s.d}/${s.a}` : "–"}</td><td>${has && s.len && Number.isFinite(s.cs) ? `${s.cs} <small>${stF1(stPer(s.cs, s.len))}/m</small>` : "–"}</td><td>${s.dmg ? `${Math.round(s.dmg / 100) / 10}k${s.share ? ` <small>${s.share}%</small>` : ""}` : "–"}</td>
    <td class="stb">${(Array.isArray(g.ord) && g.ord.length ? g.ord : Array.isArray(g.it) ? g.it : []).filter(n => typeof n === "string" && A.itemMeta[n] && !BOOTSN.test(n)).slice(0, 3).map(n => `<span title="${esc(n)}">${itemIco(n, 20)}</span>`).join("") || esc(g.bl || "")}${g.opp && byId[g.opp] ? ` <small>vs ${esc(byId[g.opp].n)}</small>` : ""}${(g.sw || []).length ? ` <small>${g.sw.length} swap${g.sw.length > 1 ? "s" : ""}</small>` : ""}</td><td class="stl">${s.len ? stLen(s.len) : ""}</td><td><button type="button" class="swpx stdel" data-statdel="${esc(String(g.t))}" aria-label="Delete this ${g.win ? "win" : "loss"} from your stats">${ICON.x}</button></td></tr>`; };
  const hand = l.length - S.length;
  return `${head}${undo}${FOCUS.html(FOCUS.newest(c.id))}${REC.note(c)}<div class="stts">${tiles.join("")}</div>${form}${sparks}${hand ? `<p class="note">${hand} of these ${hand > 1 ? "were" : "was"} logged by hand, so ${hand > 1 ? "they count" : "it counts"} for wins and losses only.</p>` : ""}${recs.length ? `<p class="strec">${recs.join(" · ")}</p>` : ""}${hist}</section>
    <section class="sec"><h3><span class="h3t">Every game</span></h3><div class="sttw"><table class="sttab"><thead><tr><th>Result</th><th>K/D/A</th><th>CS</th><th>Damage</th><th class="stb">Items</th><th class="stl">Length</th><th><span class="sr">Delete</span></th></tr></thead><tbody>${l.slice(0, statAll ? 50 : 10).map(row).join("")}</tbody></table></div>${!statAll && l.length > 10 ? `<button type="button" class="linkbtn stall" data-statall>Show all ${Math.min(50, l.length)}</button>` : ""}${statAll && l.length > 50 ? `<p class="note">The 50 most recent of ${l.length}.</p>` : ""}<p class="note">Saved on this ${window.riftHost ? "computer" : "device"} only. Numbers only: Rift never records video.</p></section>`;
}
/* the little line on a main's card: record and KDA */
function statLine(c){
  const l = glog.filter(g => g.me === c.id).map(g => ({ ...g, st: stOf(g) })); if (!l.length) return ""; const w = l.filter(g => g.win).length, S = l.filter(g => g.st && !g.st.partial), k = stAvg(S, g => stKda(g.st));
  return `${w}–${l.length - w}${k != null ? ` · ${stF1(k)} KDA` : ""}`;
}
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("[data-statdel]"); if (!b) return; e.preventDefault();
  const i = glog.findIndex(x => String(x.t) === b.dataset.statdel); if (i < 0) return; const g = glog[i]; glog = glog.filter(x => x !== g); store.set("rcs.log", glog); forgetGame(g);
  statUndo = { g, i }; if (logStep && logStep.key === g.k) logStep = null; keepScroll(); renderFavs(); const u = document.querySelector("[data-statundo]"); if (u) u.focus();
});
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("[data-statundo]"); if (!b || !statUndo) return; e.preventDefault();
  glog.splice(Math.min(statUndo.i, glog.length), 0, statUndo.g); store.set("rcs.log", glog); unforgetGame(statUndo.g); statUndo = null; toast("The game is back."); keepScroll(); renderFavs();
});
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-statall]"); if (!b) return; e.preventDefault(); statAll = true; keepScroll(); });
/* ===== Your stats on every device =====
   What Rift learns about you (your games, the games you deleted, saved builds, your mains and your swaps) lives on the device you use it on.
   This carries it to your other devices with no account and no server: a file you save here and open there (any device, phones included),
   or, in the desktop app, a folder you already sync (OneDrive, Dropbox, iCloud Drive, Google Drive) that every computer reads and writes.
   Games are joined, never replaced: the same match from two devices becomes one, and a game deleted anywhere stays deleted everywhere.
   Mains and swaps go with whichever device changed them last. Anything in a file that isn't the right shape is dropped. */
const SYNC_KEYS = new Set(["rcs.log", "rcs.gone", "rcs.saved", "rcs.favs", "rcs.swaps"]), SYNC_MAX = 5e6;
let favsAt = Number(store.get("rcs.favsAt", 0)) || 0, swapsAt = Number(store.get("rcs.swapsAt", 0)) || 0, syncQuiet = false;
const SG_STR = ["me", "pos", "bld", "bl", "bt", "k", "pick", "p", "lk", "opp"], SG_NUM = { auto: 1, imp: 1, bot: 1 }, SG_ST = 1e13, CHAMP_ID = /^[A-Za-z]{1,30}$/;
/* one game from a file, cut to the fields Rift uses; null if it isn't a game. loose: a champion this device doesn't know yet (newer patch
   data elsewhere) is kept as it is, so this device can pass it along without losing it */
function cleanGame(g, loose){
  const b = cleanLog([g])[0], known = x => byId[x] || (loose && CHAMP_ID.test(x)); if (!b || !known(b.me) || !(b.t > 0 && b.t < 4e12)) return null;
  const out = { t: Math.round(b.t), me: b.me, win: !!b.win, ok: b.ok === true || b.ok === false ? b.ok : null };
  for (const k of SG_STR) if (typeof b[k] === "string" && b[k]) out[k] = b[k].slice(0, 200);
  for (const k of Object.keys(SG_NUM)) if (b[k]) out[k] = 1;
  const champs = l => l.filter(known).slice(0, 5), items = l => l.filter(x => typeof x === "string" && x.length < 60).slice(0, 12);
  out.foes = champs(b.foes); out.team = champs(b.team).slice(0, 4); if (out.opp && !known(out.opp)) delete out.opp;
  if (b.it) out.it = items(b.it); if (b.ord) out.ord = items(b.ord); if (b.at) out.at = b.at.filter(n => n >= 0 && n < 7200).slice(0, 12).map(Math.round);
  if (b.sw && b.sw.length) out.sw = b.sw.filter(([f, t]) => f.length < 60 && t.length < 60).slice(0, 12);
  for (const k of ["st", "t10"]) if (b[k] && typeof b[k] === "object" && !Array.isArray(b[k])) { const o = {}; for (const [x, v] of Object.entries(b[k]).slice(0, 40)) { const n = Number(v); if (/^[a-zA-Z]{1,8}$/.test(x) && typeof v !== "boolean" && Number.isFinite(n) && n >= 0 && n <= SG_ST) o[x] = n; } out[k] = o; }
  return out;
}
/* the same match: the same match number, or saved at the same moment, or (when one copy has no match number) the same champion and
   result within 20 minutes with the same kills, deaths and assists */
const kdaOf = g => g.st && ["k", "d", "a"].every(k => Number.isFinite(g.st[k])) ? [g.st.k, g.st.d, g.st.a].join() : null;
function sameGame(a, b){ const ga = a.st && a.st.gid, gb = b.st && b.st.gid; if (ga && gb) return ga === gb; if (a.t === b.t) return true; if (a.me !== b.me || a.win !== b.win || Math.abs(a.t - b.t) >= 12e5) return false; const ka = kdaOf(a), kb = kdaOf(b); return !ka || !kb || ka === kb; }
/* the same match from two devices: the copy with more in it leads and the other fills its gaps. Either device joining the
   other's copy gets the same result, so two devices (or two computers sharing a folder) always end up agreeing */
const gameWeight = g => Object.keys(g.st || {}).length * 2 + (g.ord ? 3 : 0) + (g.it ? 2 : 0) + (g.ok != null ? 1 : 0) + (g.sw ? 1 : 0);
function joinGame(a, b){
  const [p, q] = gameWeight(a) !== gameWeight(b) ? (gameWeight(a) > gameWeight(b) ? [a, b] : [b, a]) : canon(a) <= canon(b) ? [a, b] : [b, a];
  const o = { ...q, ...p, t: Math.min(a.t, b.t) }; if (p.st || q.st) o.st = { ...(q.st || {}), ...(p.st || {}) }; if (o.ok == null && q.ok != null) o.ok = q.ok;
  for (const k of ["it", "ord", "sw", "t10", "opp", "lk"]) if (p[k] === undefined && q[k] !== undefined) o[k] = q[k]; if (p.ord === undefined && q.ord !== undefined && q.at) o.at = q.at;
  return o;
}
/* the same thing written the same way, so two devices can tell whether they already agree */
const canon = v => Array.isArray(v) ? `[${v.map(canon).join(",")}]` : v && typeof v === "object" ? `{${Object.keys(v).sort().filter(k => v[k] !== undefined).map(k => JSON.stringify(k) + ":" + canon(v[k])).join(",")}}` : JSON.stringify(v === undefined ? null : v);
const byNewest = (a, b) => b.t - a.t || ((a.st && a.st.gid) || 0) - ((b.st && b.st.gid) || 0);
const SAVED_KEYS = ["t", "c", "l", "b", "i", "f", "p"];
const cleanSavedSync = l => cleanSaved(l).filter(s => byId[s.c] && s.t > 0 && s.t < 4e12).map(s => { const o = {}; for (const k of SAVED_KEYS) if (s[k] !== undefined) o[k] = s[k]; o.i = o.i.filter(n => n.length < 60).slice(0, 8); o.f = (o.f || []).filter(x => byId[x]).slice(0, 5); for (const k of ["l", "b", "p"]) if (o[k] !== undefined) o[k] = String(o[k]).slice(0, 80); return o; });
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
function cleanSwaps(o){ const m = {}; if (!o || typeof o !== "object" || Array.isArray(o)) return m; for (const [c, s] of Object.entries(o).slice(0, 200)) { if (!has(byId, c) || !byId[c] || !s || typeof s !== "object" || Array.isArray(s)) continue; const k = {}; for (const [f, t] of Object.entries(s).slice(0, 12)) if (typeof t === "string" && t !== f && has(A.itemMeta, f) && has(A.itemMeta, t)) k[f] = t; if (Object.keys(k).length) m[c] = k; } return m; }
/* what this device keeps: everything that syncs, written the same way every time */
const stateNow = () => ({ log: glog, gone: goneLog, saved: savedB, favs: [...favs], favsAt, swaps: mySwaps, swapsAt });
const bodyOf = S => ({ log: [...S.log].sort(byNewest), gone: S.gone, saved: [...S.saved].sort((a, b) => b.t - a.t), favs: [...S.favs].sort(), favsAt: S.favsAt, swaps: S.swaps, swapsAt: S.swapsAt });
let syncForeign = []; /* games for champions this device doesn't know yet, read from the sync folder and passed back unchanged */
function statsBody(){ const b = bodyOf(stateNow()); if (syncForeign.length) b.log = [...b.log, ...syncForeign].sort(byNewest); return b; }
function statsPack(){ return { rift: "stats", kind: "stats", v: 1, app: (window.RIFT_CONFIG || {}).version || "", at: Date.now(), ...statsBody() }; }
/* joins file o into state S (a copy is returned). take: adopt the file's mains and swaps whatever their time (used to read a file on its own) */
function mergeInto(S0, o, take){
  const S = { log: [...S0.log], gone: { ...S0.gone }, saved: [...S0.saved], favs: [...S0.favs], favsAt: S0.favsAt, swaps: S0.swaps, swapsAt: S0.swapsAt }, out = { added: 0, updated: 0, removed: 0, foreign: [] };
  /* deletions and undos: for each game, the newer one wins */
  for (const [k, v] of Object.entries(cleanGone(o.gone))) if (!(k in S.gone) || Math.abs(v) > Math.abs(S.gone[k])) S.gone[k] = v; S.gone = cleanGone(S.gone);
  const gone = g => gameIds(g).some(x => S.gone[x] > 0);
  for (const raw of (Array.isArray(o.log) ? o.log : []).slice(0, 4000)) {
    const x = cleanGame(raw); if (!x) { const f = cleanGame(raw, true); if (f && !gone(f)) out.foreign.push(f); continue; } if (gone(x)) continue;
    const i = S.log.findIndex(g => sameGame(g, x)); if (i < 0) { S.log.push(x); out.added++; continue; }
    const j = joinGame(S.log[i], x); if (canon(j) !== canon(S.log[i])) { S.log[i] = j; out.updated++; }
  }
  const before = S.log.length, kept = S.log.filter(g => !gone(g)).sort(byNewest); out.removed = before - kept.length; S.log = trimLog(kept); out.dropped = kept.length - S.log.length; /* deleted by you, and old games past the most Rift keeps, are two different things to say */
  for (const s of cleanSavedSync(o.saved).slice(0, 200)) if (!(S.gone["s" + s.t] > 0) && !S.saved.some(x => x.t === s.t && x.c === s.c)) S.saved.push(s);
  S.saved = S.saved.filter(s => !(S.gone["s" + s.t] > 0)).sort((a, b) => b.t - a.t).slice(0, 60);
  /* mains and swaps: the device that changed them last; on a tie, the same choice on every device */
  if (Array.isArray(o.favs)) { const f = [...new Set(o.favs.filter(x => typeof x === "string" && has(byId, x) && byId[x]))].sort().slice(0, 173), at = Number(o.favsAt) || 0; if (take || at > S.favsAt || at === S.favsAt && canon(f) > canon([...S.favs].sort())) { S.favs = f; S.favsAt = at; } }
  if (o.swaps && typeof o.swaps === "object") { const m = cleanSwaps(o.swaps), at = Number(o.swapsAt) || 0; if (take || at > S.swapsAt || at === S.swapsAt && canon(m) > canon(S.swaps)) { S.swaps = m; S.swapsAt = at; } }
  return { S, ...out };
}
const isStats = o => !!o && typeof o === "object" && o.rift === "stats" && o.v === 1;
/* joins a stats file into this device. Returns what changed, or null if it isn't a Rift stats file */
function statsMerge(o){
  if (!isStats(o)) return null;
  const was = canon(statsBody()), n0 = glog.length, r = mergeInto(stateNow(), o), S = r.S;
  glog = S.log; goneLog = S.gone; savedB = S.saved; favs = new Set(S.favs); favsAt = S.favsAt; mySwaps = S.swaps; swapsAt = S.swapsAt;
  const changed = canon(statsBody()) !== was;
  if (changed) { syncQuiet = true; try { store.set("rcs.log", glog); store.set("rcs.gone", goneLog); store.set("rcs.saved", savedB); store.set("rcs.favs", [...favs]); store.set("rcs.favsAt", favsAt); store.set("rcs.swaps", mySwaps); store.set("rcs.swapsAt", swapsAt); } finally { syncQuiet = false; } bestCache.clear(); }
  let full = false; if (changed) try { full = localStorage.getItem("rcs.log") !== JSON.stringify(glog); } catch { full = true; } /* the browser had no room, so it would all be gone at the next start */
  return { added: r.added, updated: r.updated, removed: r.removed, dropped: r.dropped, full, changed, games: glog.length - n0, foreign: r.foreign };
}
/* does this device have anything the file doesn't? (the file as this device reads it, so data it can't read doesn't count) */
const fileBehind = o => { const F = mergeInto({ log: [], gone: {}, saved: [], favs: [], favsAt: 0, swaps: {}, swapsAt: 0 }, o, true).S; return canon(bodyOf(stateNow())) !== canon(bodyOf(F)); };
const statsSame = o => isStats(o) && !fileBehind(o);
/* what changed, in words */
const mergeSay = r => !r ? "That isn't a Rift stats file." : !r.changed ? "Nothing new: this device already has all of it." : r.full ? "There isn't enough space on this device to keep these games." : [r.added ? `${r.added} game${r.added === 1 ? "" : "s"} added` : "", r.updated ? `${r.updated} filled in` : "", r.removed ? `${r.removed} deleted on your other device` : "", r.dropped ? `the ${r.dropped} oldest left out to save space` : "", !r.added && !r.updated && !r.removed && !r.dropped ? "Mains and swaps updated" : ""].filter(Boolean).join(", ") + ".";
/* save to a file: the share sheet on phones (Save to Files, AirDrop), a save dialog in the desktop app, a download otherwise */
async function statsSave(){
  const text = JSON.stringify({ ...statsPack(), all: backupData().data }), name = `rift-stats-${new Date().toISOString().slice(0, 10)}.json`, H = window.riftHost;
  if (H && H.sync) { const r = await H.sync("saveAs", text).catch(() => ({ error: true })); if (r && r.ok) toast(`Saved ${r.name}. Open it in Rift on your other device.`); else if (r && r.error) toast("Rift couldn't write that file, so nothing was saved. Try another folder."); return; }
  try { const f = new File([text], name, { type: "application/json" }); if (navigator.canShare && navigator.canShare({ files: [f] }) && matchMedia("(pointer:coarse)").matches) { await navigator.share({ files: [f], title: "Rift stats" }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
  const u = URL.createObjectURL(new Blob([text], { type: "application/json" })), a = document.createElement("a"); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
  toast("Saved. Open the file in Rift on your other device.");
}
/* Add stats from a file: a real file box inside the button, so phones open their file picker too */
/* a file from Save to a file (or an older Rift's "Save my data" file) as stats this device can join */
function asStats(o){
  if (isStats(o)) return o;
  /* Rift 1.3.0's own stats file (kind "stats", deletions as "champion@time") */
  if (o && o.kind === "stats" && o.rift === 2 && Array.isArray(o.log)) { const gone = {}; for (const d of Array.isArray(o.deleted) ? o.deleted.slice(0, 3000) : []) { const m = /@(\d{1,14})$/.exec(String(d)); if (m) gone["t" + m[1]] = 1; } return { rift: "stats", v: 1, log: o.log, gone, saved: [], favs: Array.isArray(o.favs) ? o.favs : [], favsAt: 0, swaps: o.swaps || {}, swapsAt: 0 }; }
  if (o && o.rift === 1 && o.data && typeof o.data === "object") { const j = k => { try { return JSON.parse(o.data[k]); } catch { return undefined; } }; return { rift: "stats", v: 1, log: j("rcs.log") || [], gone: j("rcs.gone") || {}, saved: j("rcs.saved") || [], favs: j("rcs.favs") || [], favsAt: 0, swaps: j("rcs.swaps") || {}, swapsAt: 0 }; }
  return null;
}
function readFile(f, then){ if (!f) return; if (f.size > SYNC_MAX) { toast("That file is too big to be a Rift file."); return; } f.text().then(t => { let o = null; try { o = JSON.parse(t); } catch {} then(o); }).catch(() => toast("Rift couldn't read that file.")); }
/* Add games from a file: joins it with what's here */
function statsOpen(f){ readFile(f, o => { if (o && o.rift === "stats" && o.v > 1) { toast("That file is from a newer Rift. Update Rift on this device, then add it again."); return; } const r = statsMerge(asStats(o)); toast(r ? mergeSay(r) : "That isn't a Rift file."); if (r && r.changed) { renderAll(); statsChanged(); if (infoOpen) renderInfo(); } }); }
/* Restore everything from a file: replaces this device's mains, builds, games and settings with the file's. The file is read first, then Settings
   asks with both numbers in front of you. What was here is kept in this window's own memory, so Undo restore works until Rift closes. A second restore keeps
   the first copy: Undo always goes back to what was here before the first one */
const UNDO_KEY = "rift.undo"; let restoreAsk = null; /* the file waiting for your answer: { data, n: its games, keep: is there room for an undo copy } */
const undoText = () => { try { return sessionStorage.getItem(UNDO_KEY); } catch { return null; } }, undoSet = t => { try { t == null ? sessionStorage.removeItem(UNDO_KEY) : sessionStorage.setItem(UNDO_KEY, t); return true; } catch { return false; } };
/* is there room to keep what's here now? Tried for real, then put back as it was */
const undoCopy = () => { try { const o = JSON.parse(undoText()); return o && o.data && typeof o.data === "object" ? o : null; } catch { return null; } };
const undoKeep = () => !!undoCopy() || undoSet(JSON.stringify({ ...backupData(), ...(store.full ? { disk: backupData(true).data } : {}) })); /* disk: what fits for sure, if the unsaved games don't */
const undoFits = () => { const was = undoText(), fits = undoKeep(); if (fits) undoSet(was); return fits; };
const showAsk = () => { infoOpen = true; renderInfo(); const b = document.querySelector('#info [data-sync="no"]'); if (b) { b.scrollIntoView({ block: "center" }); b.focus({ preventScroll: true }); } };
function statsRestore(f){ readFile(f, o => {
  const all = o && o.rift === "stats" && o.all && typeof o.all === "object" ? o.all : o && o.rift === 1 && o.data && typeof o.data === "object" ? o.data : null;
  if (!all || !Object.entries(all).some(([k, v]) => BK_KEY.test(k) && !BK_SKIP.includes(k) && typeof v === "string")) { toast("That file can't restore everything. Use Add games from a file instead."); return; }
  let l = []; try { l = cleanLog(JSON.parse(all["rcs.log"])); } catch {} restoreAsk = { data: all, n: l.length, keep: undoFits() }; showAsk(); }); }
const gamesN = n => n === 1 ? "1 game" : `${n} games`;
/* puts a file's data in place of what's here. exact: also removes everything the file doesn't have (used by Undo); otherwise only the games, mains, builds and swaps it lacks */
function putData(data, exact){
  const n = loadBackup(JSON.stringify({ rift: 1, data })); if (n < 1) return n;
  try { for (const k of Object.keys(localStorage)) if (!has(data, k) && (exact ? BK_KEY.test(k) && !BK_SKIP.includes(k) : SYNC_KEYS.has(k))) localStorage.removeItem(k); } catch {}
  /* what Rift has in memory follows at once, so a game saved before the page reloads joins the new data and never writes the old over it */
  const gone = goneLog; for (const f of Object.values(RELOAD)) f();
  /* games and builds deleted here that are back now: marked as brought back, or the sync folder would delete them again */
  const at = Date.now(); let back = false; for (const k of [...glog.flatMap(gameIds), ...savedB.map(s => "s" + s.t)]) if (gone[k] > 0) { goneLog[k] = -at; back = true; } if (back) store.set("rcs.gone", goneLog);
  return n;
}
/* a restore or its Undo turns the sync folder off, or the folder would change the data again as soon as Rift opens. True if it was on */
function syncDrop(){ if (!syncInfo.on) return false; syncInfo = { on: false }; clearTimeout(syncT); syncFine(); const H = window.riftHost; if (H && H.sync) H.sync("off").catch(() => {}); return true; }
const reopen = (say, off) => { toast(off ? `${say} Syncing with your folder is now off. You can turn it on again in Settings.` : `${say} Opening Rift with it.`, off); setTimeout(() => location.reload(), off ? 3500 : 900); }; /* longer when there is more to read */
function restoreYes(){
  const r = restoreAsk; if (!r) return; const was = undoText(), kept = undoKeep();
  if (!kept && r.keep) { r.keep = false; showAsk(); return; } /* the room went away since the question was asked: ask again, saying so */
  if (!kept) undoSet(null); const n = putData(r.data); restoreAsk = null;
  if (n < 1) { undoSet(was); toast(n === -1 ? "There isn't enough space on this device to load it. Nothing was changed." : "That file can't restore everything. Use Add games from a file instead."); renderInfo(); return; }
  reopen("Your file is restored.", syncDrop());
}
function restoreUndo(){
  const o = undoCopy(); let n = o ? putData(o.data, true) : 0; if (n === -1 && o.disk) n = putData(o.disk, true);
  if (n < 1) { toast(n === -1 ? "There isn't enough space on this device to put it back. Nothing was changed." : "Rift couldn't read the copy it kept. Nothing was changed."); return; }
  undoSet(null); reopen("Your old data is back.", syncDrop());
}
/* the question itself, or Undo restore after one, for the settings section */
const restoreHTML = () => restoreAsk ? `<div class="sync-ask" role="group" aria-labelledby="syncask"><p class="inf-d" id="syncask"><b>This file has ${gamesN(restoreAsk.n)}. This device has ${glog.length}. Replace them?</b> ${restoreAsk.keep ? "Your mains, saved builds and settings here are replaced too. You can undo it here in Settings until Rift closes." : "Your mains, saved builds and settings here are replaced too. There is no room to keep a copy of what is here now, so this can't be undone. Choose Save to a file first if you want to keep it."}${undoCopy() ? " Undo goes back to what was here before your first restore, without anything saved since." : ""}${syncInfo.on ? " Syncing with your folder is turned off." : ""}</p><div class="setrow"><button type="button" class="icon-btn gold" data-sync="yes">Replace</button><button type="button" class="icon-btn" data-sync="no" aria-describedby="syncask">Cancel</button></div></div>`
  : undoText() ? `<div class="sync-ask"><p class="inf-d">You restored this device from a file. What was here before is kept until Rift closes. Undo also drops anything saved since.</p><div class="setrow"><button type="button" class="icon-btn" data-sync="undo">Undo restore</button></div></div>` : "";
document.addEventListener("change", e => { const i = e.target; if (!i || !i.matches || !i.matches("input[data-syncfile]")) return; const f = i.files && i.files[0]; i.value = ""; if (i.dataset.syncfile === "all") statsRestore(f); else statsOpen(f); });
/* desktop: a folder you sync. Rift reads it when it starts, when another computer changes it, and writes it when your stats change */
let syncInfo = { on: false }, syncT = null, syncBusy = false, syncAgain = false, syncLast = 0, syncBad = false, syncRetry = null;
const SYNC_RETRY = 60e3;
/* the folder couldn't be read or written: say so once (and again if you press Sync now), show it in Settings, and try again in a minute */
function syncFail(byHand){ const first = !syncBad; syncBad = true; clearTimeout(syncRetry); syncRetry = setTimeout(() => syncNow(false), SYNC_RETRY); if (first || byHand) toast("Rift couldn't save to that folder. It tries again by itself."); if (infoOpen) renderInfo(); }
const syncFine = () => { syncBad = false; clearTimeout(syncRetry); };
async function syncNow(byHand){
  const H = window.riftHost; if (!H || !H.sync || !syncInfo.on || !CHAMPS.length || !A) return; if (syncBusy) { syncAgain = true; return; } syncBusy = true;
  try {
    const t = await H.sync("read").catch(() => ({ error: true })); if (!syncInfo.on) return; /* turned off while it was reading */
    /* locked, still downloading, or unreadable: leave the file alone and try again later */
    if (!t || t.error) { syncFail(byHand); return; }
    let o = null; if (typeof t === "string" && t.length <= SYNC_MAX) { try { o = JSON.parse(t); } catch {} }
    if (o && o.rift === "stats" && o.v !== 1) { if (byHand || !syncNow.newer) toast("Your sync folder was written by a newer Rift. Update Rift on this computer to keep syncing."); syncNow.newer = true; return; }
    if (o && o.kind === "stats" && o.rift === 2) o = asStats(o); /* written by Rift 1.3.0 on another computer: read it, then write the new kind */
    const r = isStats(o) ? statsMerge(o) : null; syncForeign = r ? r.foreign.slice(0, 2000) : []; if (r && r.changed) { renderAll(); if (r.added || r.removed) toast(mergeSay(r).replace(/\.$/, " from your sync folder.")); }
    if (!isStats(o) || fileBehind(o)) { const ok = await H.sync("write", JSON.stringify(statsPack())).catch(() => false); if (!syncInfo.on) return; if (!ok) { syncFail(byHand); return; } }
    syncFine(); syncLast = Date.now(); if (byHand) toast(r && r.changed ? mergeSay(r) : "Synced. Everything matches."); if (infoOpen) renderInfo();
  } finally { syncBusy = false; if (syncAgain) { syncAgain = false; syncSoon(); } }
}
const syncSoon = () => { clearTimeout(syncT); syncT = setTimeout(() => syncNow(false), 3000); };
/* after a merge from a file, the desktop folder gets the joined stats too */
const statsChanged = () => { if (syncInfo.on) syncSoon(); };
/* your first saved game or main: ask the browser not to clear Rift's data when the device runs low. Asked once each time Rift is open, and only if it hasn't agreed yet */
let keepAsked = false;
function keepData(){ if (keepAsked) return; keepAsked = true; try { const s = navigator.storage; if (s && s.persist) Promise.resolve(s.persisted ? s.persisted() : false).then(y => y || s.persist()).catch(() => {}); } catch {} }
/* the device ran out of room (store.full, set when a save fails): a line that stays on Stats until a game can be saved again */
const roomHTML = () => store.full ? `<div class="sync-ask room" role="status"><p class="inf-d"><b>This device has no room left for Rift, so new games and changes are not kept.</b> Save your games to a file first. Then free up space on this device, or delete some old games here.</p><div class="setrow"><button type="button" class="icon-btn" data-sync="save">Save to a file</button></div></div>` : "";
store.hook = k => { if (k === "rcs.log") store.full = false; if (k === "rcs.log" && glog.length || k === "rcs.favs" && favs.size) keepData(); if (syncQuiet) return; if (k === "rcs.favs") { favsAt = Date.now(); syncQuiet = true; store.set("rcs.favsAt", favsAt); syncQuiet = false; } if (k === "rcs.swaps") { swapsAt = Date.now(); syncQuiet = true; store.set("rcs.swapsAt", swapsAt); syncQuiet = false; } if (SYNC_KEYS.has(k)) statsChanged(); };
async function syncPick(){ const H = window.riftHost; if (!H || !H.sync) return; const r = await H.sync("pick").catch(() => null); if (r) syncInfo = r; syncFine(); if (syncInfo.on) await syncNow(true); if (infoOpen) renderInfo(); }
async function syncOff(){ const H = window.riftHost; if (!H || !H.sync) return; syncInfo = (await H.sync("off").catch(() => null)) || { on: false }; syncFine(); toast("Rift stopped using the sync folder. Your stats stay on this computer and in the folder."); if (infoOpen) renderInfo(); }
/* the settings section: every device can save and open a file; the desktop app can also keep a sync folder */
function syncHTML(){
  const H = window.riftHost, ago = syncLast ? Math.round((Date.now() - syncLast) / 6e4) : null;
  return `<h2 class="inf-s">Your games on other devices</h2><p class="note" style="margin:0 0 10px">Your games, mains, saved builds and swaps are kept on this ${H ? "computer" : "device"} only. To have them on your phone or another computer too:</p>
    ${H && H.sync ? (syncInfo.on ? `<p class="inf-d sync-on">Syncing with the folder <b>${esc(syncInfo.name || "")}</b>${syncBad ? `. <b class="sync-bad">Rift couldn't save to that folder.</b> It tries again by itself. Check that the folder still exists and has room` : ago != null ? `, last synced ${ago < 1 ? "just now" : ago === 1 ? "a minute ago" : `${ago} minutes ago`}` : ""}.</p><div class="setrow"><button type="button" class="icon-btn" data-sync="now">Sync now</button><button type="button" class="icon-btn" data-sync="pick">Use another folder</button><button type="button" class="icon-btn" data-sync="off">Stop syncing</button></div>`
      : `<div class="setrow"><button type="button" class="icon-btn gold" data-sync="pick">Keep my games in a sync folder</button></div><p class="note" style="margin:0 0 10px">Choose a folder that OneDrive, Dropbox, iCloud Drive or Google Drive already syncs. Every computer with Rift pointed at that folder shares the same games, and new ones join in by themselves.</p>`) : ""}
    <div class="setrow"><button type="button" class="icon-btn" data-sync="save">Save to a file</button><label class="icon-btn sync-file">Add games from a file<input type="file" accept="application/json,.json" data-syncfile></label><label class="icon-btn sync-file sync-all"><span>Restore everything from a file</span><input type="file" accept="application/json,.json" data-syncfile="all"></label></div>${restoreHTML()}
    <p class="note" style="margin:0 0 18px">Open the saved file in Rift on your other device. <b>Add games from a file</b> keeps what's there: games from both devices are kept and the same match counts once, a game you delete on one device is deleted on all of them, and mains and item swaps follow the device you changed them on last. <b>Restore everything</b> replaces that device's mains, builds, games and settings with the file's.</p>`;
}
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-sync]"); if (!b) return; e.preventDefault(); const a = b.dataset.sync;
  if (a === "save") statsSave(); else if (a === "pick") syncPick(); else if (a === "off") syncOff(); else if (a === "now") syncNow(true); else if (a === "yes") restoreYes(); else if (a === "no") { restoreAsk = null; renderInfo(); const x = document.querySelector("#info .sync-all input"); if (x) x.focus({ preventScroll: true }); } else if (a === "undo") restoreUndo(); });
/* Rift open in two tabs: when the other one saves, this one reads the change straight away (each list through its own clean function), so its next
   save doesn't write old data over it. Only reads here, never saves, so two tabs can't answer each other forever */
const RELOAD = {
  "rcs.log": () => { glog = cleanLog(store.get("rcs.log", [])); }, "rcs.gone": () => { goneLog = cleanGone(store.get("rcs.gone", {})); }, "rcs.saved": () => { savedB = cleanSaved(store.get("rcs.saved", [])); },
  "rcs.favs": () => { favs = new Set([].concat(store.get("rcs.favs", [])).filter(x => typeof x === "string" && (!CHAMPS.length || byId[x]))); }, "rcs.swaps": () => { mySwaps = CHAMPS.length && A && A.itemMeta ? cleanSwaps(store.get("rcs.swaps", {})) : store.get("rcs.swaps", {}); },
  "rcs.favsAt": () => { favsAt = Number(store.get("rcs.favsAt", 0)) || 0; }, "rcs.swapsAt": () => { swapsAt = Number(store.get("rcs.swapsAt", 0)) || 0; } };
let tabT = null;
addEventListener("storage", e => {
  if (e.storageArea && e.storageArea !== localStorage || e.key !== null && !has(RELOAD, e.key)) return; for (const k of e.key === null ? Object.keys(RELOAD) : [e.key]) RELOAD[k](); /* no key: everything was cleared */
  /* one redraw for everything that came in together, with the open champion kept at its place */
  clearTimeout(tabT); tabT = setTimeout(() => { if (!CHAMPS.length) return; bestCache.clear(); const w = document.getElementById("panelWrap"), y = w ? w.scrollTop : 0; renderAll(); if (w) w.scrollTop = y; if (infoOpen) renderInfo(); }, 60);
});
/* desktop: start syncing once the data is in, and again whenever another computer changes the file */
if (window.riftHost && window.riftHost.sync) {
  const H = window.riftHost; H.onSync && H.onSync(m => { if (m && m.changed) syncNow(false); });
  const t = setInterval(() => { if (!CHAMPS.length || !A || !A.itemMeta) return; clearInterval(t); H.sync("info").then(r => { if (r) syncInfo = r; if (syncInfo.on) syncNow(false); }).catch(() => {}); }, 150);
}
/* ===== Your build: learned from the games you play =====
   The third pick on the In game tab. The desktop app records the items you finish, in the order you finish them (glog e.ord, or e.it for
   older games), and how each game went.
   - Every game gets a score from 0 to 1: half is the win, half is how you played against what's normal for your role (KDA, deaths,
     kill participation, CS a minute, vision), compared with your own average once you have 10 games on the champion.
   - Newer games count more (half as much after 20 games), games from an older patch a bit less, and games against an enemy team like
     this one more, so the build answers the team in front of you.
   - Trust grows with games: under 3 it's Rift's pick while it learns; from 3 it keeps the item you rush and your boots; from 10, up to
     three of your items. Rift fills the rest for this game, so anti-heal against healers and the like still happen.
   - If your items would leave it clearly weaker than Best for this game, only your first item is kept. */
const MINE_MIN = 1, MINE_TRUST = 3, MINE_FULL = 10;
/* games that teach something: recorded by the desktop app, long enough, not against bots, not AFK */
function mineGames(c){
  return glog.filter(g => g.me === c.id && g.auto && !g.bot && (Array.isArray(g.ord) && g.ord.length || Array.isArray(g.it) && g.it.length) && (() => { const s = stOf(g); if (!s || !s.len) return true; return s.len >= 300 && (/Support/.test(g.pos || "") || s.cs / (s.len / 60) >= 1); })());
}
/* what's normal for each role: KDA, deaths in 10 minutes, kill participation, CS a minute, vision a minute (mean, spread) */
const ROLE_BASE = { Top: [[2.6, 1.6], [2.4, 1.2], [.45, .15], [7, 1.2], [.5, .25]], Jungle: [[3, 1.8], [2.2, 1.1], [.6, .15], [5.5, 1.1], [.7, .3]], Mid: [[3, 1.8], [2.2, 1.1], [.55, .15], [7.2, 1.2], [.55, .25]], Bot: [[3, 1.8], [2, 1], [.55, .15], [7.6, 1.2], [.5, .25]], Support: [[3, 1.6], [2.4, 1.1], [.6, .15], [1.2, .6], [1.8, .6]] };
const PLAY_W = { Support: [.3, -.2, .2, 0, .35], other: [.3, -.2, .2, .2, .1] };
function playVec(g){ const s = stOf(g); if (!s || s.partial || !s.len) return null; const m = s.len / 60; return [stKda(s), s.d / m * 10, s.tk ? (s.k + s.a) / Math.max(1, s.tk) : null, s.cs / m, (s.vis || s.w || 0) / m]; }
/* one game, 0 (went badly) to 1 (went very well) */
function gameScore(g, own){
  const v = playVec(g), role = /Support/.test(g.pos || "") ? "Support" : Object.prototype.hasOwnProperty.call(ROLE_BASE, g.pos) ? g.pos : "Mid", B = own || ROLE_BASE[role], W = PLAY_W[role === "Support" ? "Support" : "other"];
  if (!v) return g.win ? .75 : .25;
  let z = 0, wt = 0; v.forEach((x, i) => { if (x == null || !Number.isFinite(x) || !W[i]) return; z += W[i] * Math.max(-2.5, Math.min(2.5, (x - B[i][0]) / B[i][1])); wt += Math.abs(W[i]); });
  return .5 * (g.win ? 1 : 0) + .5 / (1 + Math.exp(-(wt ? z / wt * 1.6 : 0)));
}
/* your own normal on this champion, once you have 10 games: mean and spread of each number */
function ownBase(l){
  const V = l.map(playVec).filter(Boolean); if (V.length < MINE_FULL) return null;
  return [0, 1, 2, 3, 4].map(i => { const x = V.map(v => v[i]).filter(Number.isFinite); if (x.length < 5) return null; const m = x.reduce((t, y) => t + y, 0) / x.length, sd = Math.sqrt(x.reduce((t, y) => t + (y - m) ** 2, 0) / x.length) || 1; return [m, Math.max(sd, .1)]; }).map((b, i) => b || ROLE_BASE.Mid[i]);
}
/* what an enemy team is like: tanks, magic damage, divers, healers, burst */
const teamFacts = ids => { const F = ids.map(i => byId[i]).filter(Boolean), n = Math.max(1, F.length), has = (c, t) => (c.f || []).includes(t); return [F.filter(c => has(c, "tank")).length / n, F.filter(c => c.dt === "AP").length / n, F.filter(c => has(c, "dive")).length / n, F.filter(c => has(c, "heal")).length / n, F.filter(c => has(c, "burst")).length / n]; };
/* your record with one item on this champion, from recorded games */
function itemRec(cid, n){ const l = glog.filter(g => g.me === cid && g.auto && !g.bot && (g.ord || g.it || []).includes(n)); return { n: l.length, w: l.filter(g => g.win).length }; }
const mineCache = new Map();
function mineB(c){
  const l = mineGames(c); if (l.length < MINE_MIN) return null;
  const foes = c.id === game.me ? foesNow() : [], best = foes.length ? bestFor(c, foes) : null, me = inSeat(c);
  const key = c.id + "|" + l.length + "|" + l[0].t + "|" + (best ? bestKey(me, foes) : "") + "|" + myPos(c) + "|" + META.patch; if (mineCache.has(key)) return mineCache.get(key);
  const own = ownBase(l), now = foes.length ? teamFacts(foes.map(f => f.id)) : null, P = l.map(g => gameScore(g, own)), mean = P.reduce((t, x) => t + x, 0) / P.length;
  const item = {}, boots = {}, rush = {};
  l.slice(0, 60).forEach((g, i) => {
    const sim = now && (g.foes || []).length ? Math.max(.25, Math.exp(-teamFacts(g.foes).reduce((t, x, j) => t + (x - now[j]) ** 2, 0) / .5)) : 1;
    const w = Math.pow(.5, i / 20) * (g.p && g.p !== META.patch ? .7 : 1) * sim, p = P[i], list = (Array.isArray(g.ord) && g.ord.length ? g.ord : g.it).filter(n => typeof n === "string" && A.itemMeta[n] && finished(n));
    list.forEach((n, pos) => { const B = BOOTSN.test(n) ? boots : item, x = B[n] || (B[n] = { w: 0, s: 0, n: 0, pos: 0 }); x.w += w; x.s += w * p; x.n++; x.pos += w * pos; });
    const r0 = list.find(n => !BOOTSN.test(n)); if (r0 && Array.isArray(g.ord) && g.ord.length) { const x = rush[r0] || (rush[r0] = { w: 0, s: 0, n: 0, win: 0 }); x.w += w; x.s += w * p; x.n++; if (g.win) x.win++; }
  });
  const known = new Set(best ? [...best.b.core, ...best.b.lt] : [...winB(c).core, ...winB(c).lt]), K = 4;
  const est = (x, n) => (x.s + K * (mean + (known.has(n) ? .05 : 0))) / (x.w + K), se = x => .25 / Math.sqrt(x.w + 1);
  /* boots: the ones you buy most in games that go well */
  const bt = Object.entries(boots).sort((a, b) => est(b[1], b[0]) * b[1].w - est(a[1], a[0]) * a[1].w)[0], src = winB(c);
  const b0 = l.length >= MINE_TRUST && bt ? bt[0] : best ? best.b.b : src.b, room = itemRoom(myPos(c) || c.r, !!b0);
  /* what's locked in from your games */
  let lock = [];
  if (l.length >= MINE_TRUST) {
    const rw = Object.values(rush).reduce((t, x) => t + x.w, 0) || 1, rk = x => est(x, null) + .1 * x.w / rw; /* how well it goes, then how much of your recent play it is */
    const r = Object.entries(rush).filter(([n, x]) => x.n >= 2 && est(x, n) >= mean - .05).sort((a, b) => rk(b[1]) - rk(a[1]))[0];
    if (r) lock.push(r[0]);
    if (l.length >= MINE_FULL) for (const [n] of Object.entries(item).filter(([n, x]) => x.n >= 3 && est(x, n) - se(x) >= mean - .05).sort((a, b) => a[1].pos / a[1].w - b[1].pos / b[1].w)) { if (lock.length >= 3) break; if (!lock.includes(n) && !lock.some(h => EXCL.some(gp => gp.includes(n) && gp.includes(h)))) lock.push(n); }
  }
  { const own = (mineNow(me) || []).filter(n => !BOOTSN.test(n)); lock = GATE.check(me, [...own, ...lock.filter(n => !own.includes(n))], { keep: own }).list; } /* what you've bought this game leads */ /* your habits still go through the item gate: what fails it isn't recommended back to you */
  /* Rift fills the rest for this game, around your items */
  let chosen = [...lock];
  const poor = n => item[n] && item[n].n >= 2 && est(item[n], n) < mean - .15; /* you keep losing with it: not even as filler */
  try {
    if (foes.length) { const X = CALC.ctx({ ...me, core: [...lock, ...me.core], b: b0 }, foes, { team: teamOf(me) }), ban = Object.keys(item).filter(poor), R = CALC.solve(X, { keep: lock, boots: b0 || undefined, ban });
      if (R) { const sc = set => CALC.score(X, [...set, b0].filter(Boolean), 2), bestSet = [...best.b.core, ...best.b.lt].filter(n => !BOOTSN.test(n)); let set = R.set;
        if (lock.length > 1 && sc(bestSet) - sc(set) > .12) { const R1 = CALC.solve(X, { keep: lock.slice(0, 1), boots: b0 || undefined, ban }); if (R1) { set = R1.set; lock = lock.slice(0, 1); } } /* your items would leave it clearly weaker: keep only your first */
        const o = CALC.order(X, set, b0); chosen = [...lock, ...o.filter(n => !lock.includes(n))]; } }
  } catch (e) {}
  const fill = best ? [...best.b.core, ...best.b.lt] : [...src.core, ...src.lt];
  for (const n of fill) { if (chosen.length >= room) break; if (!chosen.includes(n) && !BOOTSN.test(n) && !poor(n) && GATE.ok(me, chosen, n)) chosen.push(n); }
  chosen = GATE.check(me, chosen).list.slice(0, room);
  /* one honest line about why */
  const wins = l.filter(g => g.win).length, r0 = lock[0] && rush[lock[0]], same = best && chosen.every(n => [...best.b.core, ...best.b.lt].includes(n)) && b0 === best.b.b;
  const why = l.length < MINE_TRUST ? `Learning your build: ${l.length} of ${MINE_TRUST} games. Until then it's Rift's pick for this game.`
    : same ? `Rift's pick fits your style: it matches what you win with in your ${l.length} ${esc(c.n)} games (${wins}–${l.length - wins}).`
    : `From your ${l.length} ${esc(c.n)} games (${wins}–${l.length - wins})${r0 ? `: ${r0.win}–${r0.n - r0.win} when you rush ${lock[0]}` : ""}.${lock.length > 1 ? ` ${lock.slice(1).join(" and ")} ${lock.length > 2 ? "are" : "is"} yours too.` : ""} Rift picks the rest for this game.`;
  const b = { ...src, id: "mine", label: "Your build", type: typeOfSet(c, chosen), own: 1, n: undefined, pure: undefined, fun: undefined, off: undefined, view: undefined, room: null,
    core: chosen.slice(0, 3), lt: chosen.slice(3), or: [], b: b0 || "", learned: lock.length, games: l.length, learning: l.length < MINE_TRUST,
    pro: why, con: "It follows what you buy and how those games go, so it keeps changing as you play.", when: "You want to play it your way." };
  const v = { ...seatView(me, viewOf(c, { ...b, id: "mine-" + key })), bid: "mine", blabel: b.label, btype: b.type, bown: true, fixed: chosen.slice(1), mine: lock.length };
  b.view = v; if (mineCache.size > 30) mineCache.clear(); mineCache.set(key, b); return b;
}
/* ===== Reading and controls: colours, text size, keyboard ===== */
let cbOn = store.get("rcs.cb", false) === true, bigOn = store.get("rcs.big", false) === true;
function setLook(){ const r = document.documentElement; r.toggleAttribute("data-cb", cbOn); r.toggleAttribute("data-big", bigOn); }
setLook();
/* arrow keys move along any row of tabs or choices; Home and End jump to the ends */
document.addEventListener("keydown", e => {
  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key) || e.altKey || e.ctrlKey || e.metaKey) return; const b = e.target.closest && e.target.closest("button"); if (!b) return;
  const row = b.closest(".btabs,.gtabs,.stabs,.lineup.six,.seg,.roles,.modes,.lpick,.lvp"); if (!row) return; const l = [...row.querySelectorAll("button")].filter(x => x.offsetParent && !x.disabled), i = l.indexOf(b); if (i < 0 || l.length < 2) return;
  const n = e.key === "Home" ? 0 : e.key === "End" ? l.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + l.length) % l.length; e.preventDefault(); l[n].focus();
});
/* an open dialog keeps the Tab key inside it, and closing it puts you back where you were */
let dlgFrom = null;
document.addEventListener("keydown", e => {
  if (e.key !== "Tab") return; const d = [...document.querySelectorAll("#info,#scan,#picker")].find(x => !x.hidden && x.querySelector('[role="dialog"]')); if (!d) return;
  const l = [...d.querySelectorAll('button,a[href],input,summary,[tabindex="0"]')].filter(x => x.offsetParent && !x.disabled); if (!l.length) return; const f = l[0], z = l[l.length - 1];
  if (!d.contains(document.activeElement)) { e.preventDefault(); f.focus(); } else if (e.shiftKey && document.activeElement === f) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); f.focus(); }
});
/* the control focused before a dialog opened, remembered by something that survives a redraw (its id or its first data- attribute) */
const keyOf = el => { if (!el || el === document.body) return null; if (el.id) return "#" + CSS.escape(el.id); const a = [...el.attributes].find(x => x.name.startsWith("data-")); return a ? `[${a.name}="${CSS.escape(a.value)}"]` : null; };
const DLGS = () => [...document.querySelectorAll("#info,#scan,#picker")], inDlg = el => DLGS().some(d => d.contains(el));
document.addEventListener("focusin", e => { if (!inDlg(e.target)) dlgFrom = keyOf(e.target); });
new MutationObserver(ms => { for (const m of ms) if (m.target.hidden && m.oldValue === null && DLGS().includes(m.target)) { const a = document.activeElement; if (a && a !== document.body && a.isConnected && !m.target.contains(a)) continue;
    setTimeout(() => { const b = dlgFrom && [...document.querySelectorAll(dlgFrom)].find(x => x.offsetParent && !inDlg(x)); if (b) b.focus({ preventScroll: true }); else if (Date.now() - lastKey < 3000) landing(); }, 30); } })
  .observe(document.body, { subtree: true, attributes: true, attributeFilter: ["hidden"], attributeOldValue: true });
/* after a redraw, keep the keyboard on the control that was just used */
const KEEP_FOCUS = ["data-gitem", "data-gbuild", "data-bt", "data-gtab", "data-stab", "data-lane", "data-lvs", "data-timer", "data-clk", "data-lsn", "data-pinb", "data-role", "data-sortwr", "data-star", "data-fxset", "data-themeset", "data-log", "data-logok", "data-bkstep", "data-bkgold", "data-queue", "data-scpick"];
let lastKey = 0; document.addEventListener("keydown", () => { lastKey = Date.now(); }, true); document.addEventListener("pointerdown", () => { lastKey = 0; }, true);
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("button"); if (!b || Date.now() - lastKey > 800) return; const a = KEEP_FOCUS.find(k => b.hasAttribute(k)); if (!a) return; const q = `[${a}="${CSS.escape(b.getAttribute(a))}"]`;
  setTimeout(() => { if (lost(document.activeElement)) { const n = document.querySelector("#panel " + q) || document.querySelector(q) || kbFirst(`#panel [${a}]`) || kbFirst(`[${a}]`); if (n) n.focus({ preventScroll: true }); /* a control that changed (Start became Stop): the same kind of control */ } }, 60); }, true);
/* and when the control used is gone (a choice that closes its picker, Remove, Clear, Got it), the keyboard lands somewhere sensible, never on the page itself */
const kbVisible = e => e.getClientRects().length > 0 && !e.closest("[inert],[hidden]"), kbFirst = q => [...document.querySelectorAll(q)].find(kbVisible);
const landing = () => { const d = [...document.querySelectorAll("#info,#scan,#picker")].find(x => !x.hidden && x.querySelector('[role="dialog"]'));
  const t = d ? kbFirst('#info [role="dialog"] :is(button,input),#scan [role="dialog"] :is(button,input),#picker [role="dialog"] :is(button,input)') : document.getElementById("panelWrap").dataset.open === "true" && kbFirst("#panel h2, #panel h3") || kbFirst(".game h2, .game h3, #favs [data-pick], #grid [data-pick], .wrap > .col h2, .wrap > .col button");
  if (t) { if (!t.matches("button,input,a,[tabindex]")) t.tabIndex = -1; t.focus({ preventScroll: true }); } };
/* lost = on the page itself, on something removed, hidden, or now behind a full-screen page */
const lost = a => !a || a === document.body || !a.isConnected || !!a.closest("[inert]") || a.getClientRects().length === 0;
const rescue = () => setTimeout(() => { if (lost(document.activeElement)) landing(); }, 160);
document.addEventListener("click", () => { if (Date.now() - lastKey <= 800) rescue(); }, true);
document.addEventListener("keydown", e => { if (["Enter", "Escape", " "].includes(e.key)) rescue(); }, true);
/* keyboard, and every phone (the list behind is switched off there, so a screen reader would lose its place): opening a champion moves you onto its page, and leaving it puts you back on its card, so you never land on something hidden */
let keyFrom = null, keyRow = null; /* the row (#recent, #favs or #grid) the keyboard opened a champion from, noted when the key is pressed, before the list redraws */
document.addEventListener("keydown", () => { const a = document.activeElement, r = a && a.closest && a.closest("#recent,#favs,#grid"); keyRow = r ? r.id : null; }, true);
function keyFocus(prev){ if (innerWidth >= 900 && Date.now() - lastKey > 1500) return; const row = keyRow; setTimeout(() => {
  if (mode === "champ" && current && current !== prev) { keyFrom = row; const h = document.querySelector("#panel .hero h2"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  else if (prev && !current && mode === "champ") { const q = `[data-pick="${CSS.escape(prev)}"]`, rows = [keyFrom, "favs", "grid"].filter(Boolean), c = rows.map(r => document.querySelector(`#${r} ${q}`)).find(e => e && e.offsetParent); if (c) c.focus({ preventScroll: true }); } }, 80); }
/* the first Tab offers a jump past the header and filters, straight to the champions */
{ const k = document.createElement("button"); k.type = "button"; k.className = "skiplink"; k.textContent = "Skip to the champions";
  k.addEventListener("click", () => { const open = document.getElementById("panelWrap").dataset.open === "true", h = open && document.querySelector("#panel .hero h2, #panel h2, #panel h3");
    if (h && (document.body.dataset.view === "sheet" || innerWidth < 900)) { h.tabIndex = -1; h.focus(); return; } /* a page is open on top: go to it */
    const c = ["#favs [data-pick]", "#grid [data-pick]", ".wrap > .col:not(.panel-wrap) button"].map(q => [...document.querySelectorAll(q)].find(e => e.offsetParent)).find(Boolean); if (c) c.focus(); }); /* champions first, then the mode's own controls */
  document.body.prepend(k); }

/* a full-screen page (a champion, or any panel on a phone) hides what's behind it from the keyboard and screen readers too */
{ const wrapEl = document.getElementById("panelWrap"), behind = () => [document.querySelector("header.bar"), ...document.querySelectorAll(".wrap > .col:not(.panel-wrap)"), document.getElementById("foot")].filter(Boolean);
  const cover = () => { const on = wrapEl.dataset.open === "true" && (document.body.dataset.view === "sheet" || innerWidth < 900); for (const el of behind()) el.inert = on && (innerWidth < 900 ? !(el.matches(".bar") && document.body.classList.contains("finding")) : !el.matches(".bar")); };
  new MutationObserver(cover).observe(wrapEl, { attributes: true, attributeFilter: ["data-open"] }); new MutationObserver(cover).observe(document.body, { attributes: true, attributeFilter: ["data-view"] }); addEventListener("resize", cover); cover(); }
/* screen readers: one region that's always there announces messages and result counts (a toast appears and fills in one step, which readers often miss) */
{ const live = document.createElement("div"); live.className = "sr"; live.setAttribute("aria-live", "polite"); document.body.append(live);
  const say = m => { live.textContent = ""; setTimeout(() => { live.textContent = m; }, 80); }; window.announce = say;
  const t0 = toast; toast = (m, ...a) => { say(m); return t0(m, ...a); }; const t = document.getElementById("toast"); if (t) t.removeAttribute("role");
  const n = document.getElementById("count"); if (n) n.setAttribute("aria-live", "polite"); const k = document.querySelector(".search kbd"); if (k) k.setAttribute("aria-hidden", "true"); }
/* explanation hotspots (items, runes, spells, power spikes) open with Enter or Space too, not only a tap */
{ const fix = () => { for (const e of document.querySelectorAll("[data-gx]:not(button):not(a):not([tabindex])")) { e.tabIndex = 0; if (e.tagName !== "LI") e.setAttribute("role", "button"); /* a list item stays a list item */ if (!e.textContent.trim() && !e.getAttribute("aria-label")) { const i = e.querySelector("[aria-label],img[alt],[title]"); const n = i && (i.getAttribute("aria-label") || i.getAttribute("alt") || i.getAttribute("title")); if (n) e.setAttribute("aria-label", n); } } };
  let q = 0; new MutationObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; fix(); }); }).observe(document.body, { childList: true, subtree: true }); fix();
  document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("[data-gx]:not(button):not(a)")) { e.preventDefault(); e.target.click(); } }); }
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
/* ===== Scanner: the window around the reader in read.js =====
   Rift reads the picture on this device first. If that isn't enough (loading screens, skins, very poor photos) it asks the viewer's own Claude, once they've allowed it. */
const SC = { open: false, busy: false, res: null, url: null, file: null, ai: null, aiBusy: false, err: "", pick: null, me: null };
function scIntegral(d, w, h){
  const W = w + 1, I = new Float64Array(W * (h + 1) * 3);
  for (let y = 0; y < h; y++) { let r = 0, g = 0, b = 0; for (let x = 0; x < w; x++) { const p = (y * w + x) * 4; r += d[p]; g += d[p + 1]; b += d[p + 2]; const o = ((y + 1) * W + x + 1) * 3, u = o - W * 3; I[o] = I[u] + r; I[o + 1] = I[u + 1] + g; I[o + 2] = I[u + 2] + b; } }
  return I;
}
/* lanes: each champion's usual roles decide; the order on screen (top to support) only breaks ties, because flex picks are common */
function scRoles(list){
  const ids = list.map(x => x && x.id), free = ids.map((id, i) => [id, i]).filter(([id]) => id), out = {}; let best = null, bs = -1, alt = -1;
  const fit = (id, r) => { const c = byId[id]; if (!c) return 0; if (c.r === r) return 3; const i = (c.r2 || []).indexOf(r); return i < 0 ? 0 : 2.1 - i * .3; };
  const rec = (k, used, acc, s) => { if (k === free.length) { if (s > bs) { alt = bs; bs = s; best = acc.slice(); } else if (s > alt) alt = s; return; } const [id, i] = free[k]; SLOTS.forEach((r, ri) => { if (used & (1 << ri)) return; acc.push(r); rec(k + 1, used | (1 << ri), acc, s + fit(id, r) + (ri === i ? .75 : 0)); acc.pop(); }); };
  rec(0, 0, [], 0); if (best) free.forEach(([id], k) => { out[id] = best[k]; });
  return out;
}
/* phones hand over pictures of 12 to 48 megapixels; a sensible size keeps reading quick and works within every phone's limits */
async function scOpen(file){
  const u = URL.createObjectURL(file), i = new Image(); i.src = u; await i.decode(); const m = Math.max(i.naturalWidth, i.naturalHeight), k = Math.min(1, 2800 / m), c = document.createElement("canvas"); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k); const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(i, 0, 0, c.width, c.height); return { u, c };
}
async function scRun(file){
  if (!file || (file.type && !/^image\//.test(file.type))) { SC.err = "That isn't a picture. Use a photo or a screenshot."; SC.open = true; renderScan(); return; }
  if (!A || !A.idx) { toast("Still loading champion art. Try again in a second."); return; }
  if (SC.url) URL.revokeObjectURL(SC.url);
  Object.assign(SC, { open: true, busy: true, err: "", res: null, file, url: null, pic: null, p: 0, pick: null, me: null, by: "", tip: "" }); renderScan();
  let pic; try { pic = await scOpen(file); } catch { SC.busy = false; SC.err = "This phone can't open that kind of picture here. Take a screenshot of it and use that instead."; renderScan(); return; }
  if (SC.file !== file) return; SC.url = pic.u; SC.pic = pic.c; renderScan(); let t = null;
  try { t = await scRead(pic.c, p => { if (SC.file !== file) return; SC.p = p; const b = document.getElementById("scbar"); if (b) b.style.width = Math.round(p * 100) + "%"; }); } catch (e) { console.warn("reader", e); }
  if (SC.file !== file || !SC.open) return; if (t && t.sure < 4) { const keep = l => l.map(x => x && x.sure === 2 ? x : null); t.L = keep(t.L); t.R = keep(t.R); t.all = t.sure; } /* mostly guesses means there are no teams in the picture: keep only what is certain */
  const n = t ? t.all : 0;
  /* at least seven players: show them. Fewer: let Claude have a look as well, if this viewer can use it */
  if (n < 7 && SC.ai) { SC.busy = false; SC.part = n >= 2 ? t : null; if (await scAskClaude(true)) return; if (SC.file !== file) return; }
  if (n >= 2) { if (FX.lv()) { SC.busy = true; renderScan(); await scReveal(t); if (SC.file !== file) return; } scSet(t.L, t.R); SC.by = "match"; SC.fly = t; SC.err = ""; }
  else { scSet([], []); SC.err = SC.err || "Rift couldn't find the champions in that one. Tap the squares to fill them in, or try another picture: closer, less glare, with all ten champions in it."; }
  SC.busy = false; renderScan(); if (SC.fly) scFly();
}
/* the moment it finds them: brackets snap onto each portrait in your picture, then the portraits fly out into two teams */
async function scReveal(t){
  const box = document.querySelector("#scan .sc-img"); if (!box) return; box.classList.remove("busy"); box.classList.add("found"); const ln = box.querySelector(".sc-line"); if (ln) ln.remove(); const im = box.querySelector("img"); if (!box.querySelector(".sc-shot")) { const w = document.createElement("span"); w.className = "sc-shot"; im.replaceWith(w); w.appendChild(im); }
  const shot = box.querySelector(".sc-shot"), h = document.getElementById("sc-h"); if (h) h.textContent = "Got them"; const all = [...t.L.map(a => [a, "us"]), ...t.R.map(a => [a, "them"])].filter(x => x[0]), ar = im.naturalWidth / im.naturalHeight;
  SC.pos = {}; all.forEach(([a, side], i) => { const s = a.s * 1.35, x = a.x * 100 - a.s * .175 * 100 / ar, y = (a.y - a.s * .175) * 100, b = document.createElement("i"); b.className = "sc-b " + side; b.style.cssText = `left:${x}%;top:${y}%;width:${s * 100 / ar}%;height:${s * 100}%`; shot.appendChild(b); FX.run(b, [{ transform: "scale(3) rotate(45deg)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 300, delay: 60 + i * 55 }); SC.pos[a.id] = b; });
  await new Promise(r => setTimeout(r, 480 + all.length * 55)); for (const id in SC.pos) SC.pos[id] = FX.rect(SC.pos[id]);
}
function scFly(){ SC.fly = null; const p = SC.pos || {}; document.querySelectorAll("#scan .sct").forEach((e, i) => { const [s, k] = e.dataset.scpick.split(":"), x = SC.res[s][+k], pic = e.querySelector(".pic"); FX.run(e, [{ transform: "translateY(14px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 300, delay: i * 26 }); if (x && x.id && p[x.id] && pic) setTimeout(() => { const to = FX.rect(pic); if (FX.seen(to)) { const d = FX.fly(byId[x.id], p[x.id], to, { solo: 1 }); FX.run(pic, [{ opacity: 0 }, { opacity: 0 }], { duration: d }); } }, i * 26); }); SC.pos = null; }
function scSet(L, R){
  const pad = l => { const o = l.slice(0, 5); while (o.length < 5) o.push(null); return o; }, mk = l0 => { const l = pad(l0), r = scRoles(l); return l.map(a => a ? { id: a.id, sure: a.sure, role: a.role && SLOTS.includes(a.role) ? a.role : r[a.id] } : { id: null, sure: 0, role: null }); };
  const fill = l => { const used = new Set(l.map(x => x.role).filter(Boolean)); for (const x of l) if (!x.role) { x.role = SLOTS.find(s => !used.has(s)); used.add(x.role); } const by = {}; l.forEach(x => { if (by[x.role]) { x.role = SLOTS.find(s => !l.some(y => y.role === s)) || x.role; } by[x.role] = x; }); return l.sort((a, b) => SLOTS.indexOf(a.role) - SLOTS.indexOf(b.role)); };
  SC.res = { us: fill(mk(L)), them: fill(mk(R)) }; scGuessMe();
}
/* you: the champion already picked in this game, otherwise your only starred main on that side */
function scGuessMe(){ const us = SC.res.us.filter(x => x.id), m = us.find(x => x.id === game.me) || (us.filter(x => favs.has(x.id)).length === 1 ? us.find(x => favs.has(x.id)) : null) || us.find(x => x.id === SC.you); SC.me = m ? m.id : null; }
function scTile(x, side, i){
  const c = x.id && byId[x.id], me = side === "us" && SC.me && x.id === SC.me, on = SC.pick && SC.pick[0] === side && SC.pick[1] === i;
  return `<button type="button" class="sct${c ? "" : " none"}${me ? " me" : ""}${on ? " on" : ""}${c && x.sure < 2 ? " unsure" : ""}" data-scpick="${side}:${i}" aria-label="${c ? `${esc(c.n)}, ${x.role}. Tap to change` : `${x.role}: not found. Tap to choose`}">${c ? champPic(c, 54) : `<span class="scq">?</span>`}<strong>${c ? esc(c.n) : "Choose"}</strong><small data-r="${x.role}">${x.role}</small>${c && x.sure < 2 ? `<em>${x.sure ? "check" : "unsure"}</em>` : ""}</button>`;
}
function renderScan(){
  const el = document.getElementById("scan"); if (!el) return; document.body.classList.toggle("scanning", SC.open); if (!SC.open) { FX.shut(el, () => { if (!SC.open) { el.hidden = true; el.innerHTML = ""; } }); return; } el.classList.toggle("still", !el.hidden); /* already open: this is a redraw, so it doesn't slide in again */ el.hidden = false;
  const r = SC.res, n = r ? [...r.us, ...r.them].filter(x => x.id).length : 0, low = r ? [...r.us, ...r.them].filter(x => !x.id || x.sure < 2).length : 10;
  const ai = SC.ai ? `<button type="button" class="icon-btn" data-scai${SC.aiBusy ? " disabled" : ""}>${ICON.eye}${SC.aiBusy ? "Claude is reading it…" : "Ask Claude to read it"}</button>` : "";
  el.innerHTML = `<div class="sc-box" role="dialog" aria-modal="true" aria-labelledby="sc-h"><div class="sc-top"><strong id="sc-h">${r ? (n === 10 ? "All ten found" : `Found ${n} of 10`) : SC.busy || SC.aiBusy ? "Reading your picture" : "Scan your game"}</strong><button class="pk-x" type="button" data-scclose aria-label="Close the scanner">${ICON.x}</button></div>
    ${SC.url ? `<div class="sc-img${SC.busy || SC.aiBusy && !r ? " busy" : r ? " done" : ""}"><img src="${SC.url}" alt="Your screenshot">${SC.busy || SC.aiBusy && !r ? `<span class="sc-line"></span>` : ""}</div>` : ""}
    ${SC.busy ? `<div class="sc-bar"><i id="scbar" style="width:${Math.round((SC.p || 0) * 100)}%"></i></div><p class="note">Rift is looking for all ten champions. The picture stays on this device.</p>` : SC.aiBusy && !r ? `<div class="sc-bar wait"><i></i></div><p class="note">This one is hard to read, so Claude is taking a closer look. It can take up to a minute.</p>` : ""}
    ${SC.err ? `<p class="sc-err">${ICON.warn}<span>${esc(SC.err)}</span></p>` : ""}
    ${r ? `<div class="sc-side us"><h4>Your team <button type="button" class="linkish" data-scswap>Swap teams</button></h4><div class="sc-row">${r.us.map((x, i) => scTile(x, "us", i)).join("")}</div></div>
      <div class="sc-side them"><h4>Enemy team</h4><div class="sc-row">${r.them.map((x, i) => scTile(x, "them", i)).join("")}</div></div>
      ${SC.pick ? scPicker() : ""}
      <div class="sc-you"><span>${SC.me ? "You're playing" : "Which one is you?"}</span>${r.us.filter(x => x.id).map(x => `<button type="button" data-scme="${x.id}" aria-pressed="${x.id === SC.me}">${champPic(byId[x.id], 30)}${esc(byId[x.id].n)}</button>`).join("")}</div>
      ${low ? `<p class="note">${n < 10 || low > 2 ? "Some spots need a look. " : ""}Tap any champion to change it or its lane.</p>` : ""}
      <div class="gacts"><button type="button" class="icon-btn gold" data-scuse${n && (SC.me || r.us.filter(x => x.id).length < 5) ? "" : " disabled"}>${SC.me ? "Show my build" : r.us.filter(x => x.id).length < 5 ? "Use these teams" : "Tap your champion first"}</button>${low ? ai : ""}<button type="button" class="icon-btn" data-scfile>${ICON.cam}Another picture</button></div>`
    : SC.busy || SC.aiBusy ? "" : `<div class="sc-drop" data-scfile role="button" tabindex="0">${ICON.cam}<strong>${matchMedia("(hover:hover)").matches ? "Choose a picture" : "Take or choose a photo"}</strong><span>${matchMedia("(hover:hover)").matches ? "or drop it here, or press Ctrl+V to paste one" : "Photos of your monitor work"}</span></div>
      <p class="note" style="margin-top:12px">Works on champion select, the Tab scoreboard and the end-of-game screen${SC.ai ? ", and on loading screens with Claude's help" : ""}. Get all ten champions in the picture. A little tilt or glare is fine.</p>${matchMedia("(hover:hover)").matches ? `<ul class="sc-tips"><li><b>Champion select:</b> press Win + Shift + S, drag around the League window, then press Ctrl+V here.</li><li><b>In game:</b> hold Tab and press Print Screen, then press Ctrl+V here.</li></ul>` : ""}<p class="note">Rift reads it on this device.${SC.ai ? " Only if that isn't enough, it asks your Claude, and then the picture is sent to Claude." : ""}</p>`}
  </div>`;
}
function scPicker(){
  const [side, i] = SC.pick, x = SC.res[side][i], k = norm(SC.q || ""), al = k && ALIAS[k], used = new Set([...SC.res.us, ...SC.res.them].map(y => y.id));
  const l = CHAMPS.filter(c => !used.has(c.id) && (!k || c.n === al || norm(c.n).includes(k))).sort((a, b) => (inRole(b, x.role) - inRole(a, x.role)) || ((b.r === x.role) - (a.r === x.role))).slice(0, k ? 12 : 16);
  return `<div class="sc-pk"><div class="sc-lanes"><span>Lane</span>${SLOTS.map(r => `<button type="button" data-sclane="${r}" data-r="${r}" aria-pressed="${r === x.role}">${ROLE_SVG[r]}<span>${r}</span></button>`).join("")}</div><input id="scq" type="search" placeholder="Type a champion name" autocomplete="off" value="${esc(SC.q || "")}" aria-label="Type a champion name"><div class="sc-opts">${l.map(c => `<button type="button" data-scset="${c.id}">${champPic(c, 40)}<span>${esc(c.n)}</span></button>`).join("") || `<p class="note">No champion matches.</p>`}</div></div>`;
}
function scUse(){
  const r = SC.res; if (!r) return; const us = r.us.filter(x => x.id), them = r.them.filter(x => x.id), me = us.find(x => x.id === SC.me);
  resetGame(); game.me = me ? me.id : null; game.mePos = me ? me.role : null;
  game.foes = them.map(x => x.id); them.forEach(x => { game.pos[x.id] = x.role; game.pin[x.id] = 1; });
  game.team = us.filter(x => x !== me).map(x => x.id).slice(0, me ? 4 : 5); us.forEach(x => { if (x !== me) { game.apos[x.id] = x.role; game.apin[x.id] = 1; } });
  if (!me && game.team.length > 4) { SC.need = true; toast("Tap which champion is you first."); renderScan(); return; }
  saveGame(); SC.open = false; renderScan(); gameTab = "build"; store.set("rcs.gtab", gameTab); gameSheet = !!me; go("game"); if (mode === "game") { renderRoles(); renderAll(); } document.getElementById("panelWrap").scrollTop = 0; if (me) FX.match(() => {});
  toast(me ? `${byId[me.id].n} against ${them.length} ${them.length === 1 ? "enemy" : "enemies"}. Your plan is ready.` : "Teams added. Tap your lane to pick your champion.");
}
/* the viewer's own Claude reads the picture. It also copes with loading screens and skins. Claude asks for permission the first time.
   It gets the whole picture and close-ups of it, because small portraits are lost when a big photo is shrunk */
async function scParts(c, most){
  const out = [], cut = (x, y, w, h) => new Promise(ok => { const k = Math.min(2, 1500 / Math.max(w, h)), d = document.createElement("canvas"); d.width = Math.round(w * k); d.height = Math.round(h * k); const g = d.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(c, x, y, w, h, 0, 0, d.width, d.height); d.toBlob(ok, "image/jpeg", .88); }); let x0 = 0, y0 = 0, W = c.width, H = c.height;
  const p = SC.part; if (p) { const l = [...p.L, ...p.R].filter(Boolean); if (l.length >= 4) { const xs = l.map(a => a.x * W), ys = l.map(a => a.y * H), s = Math.max(...l.map(a => a.s * H)) * 5; x0 = Math.max(0, Math.min(...xs) - s); y0 = Math.max(0, Math.min(...ys) - s); W = Math.min(c.width, Math.max(...xs) + s) - x0; H = Math.min(c.height, Math.max(...ys) + s) - y0; } }
  out.push(await cut(0, 0, c.width, c.height)); if (most >= 5) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) out.push(await cut(x0 + a * W * .45, y0 + b * H * .45, W * .55, H * .55)); else if (most >= 3) for (const a of [0, 1]) out.push(await cut(x0 + a * W * .45, y0, W * .55, H)); return out.filter(Boolean);
}
async function scAskClaude(auto){
  if (!SC.ai || !SC.file || SC.aiBusy) return false; SC.aiBusy = true; SC.err = ""; const file = SC.file; renderScan(); let ok = false;
  try {
    const lim = await SC.ai.limits().catch(() => null), most = lim && lim.images && lim.images.maxCount || 1, pics = SC.pic ? await scParts(SC.pic, most) : [SC.file], sure = SC.part ? [...SC.part.L, ...SC.part.R].filter(a => a && a.sure === 2).map(a => byId[a.id].n) : [];
    const d = await SC.ai.json(`This is a League of Legends screenshot or a phone photo of one (champion select, loading screen, Tab scoreboard or end-of-game screen).${pics.length > 1 ? " The first picture is all of it; the others are close-ups of parts of the same picture, so the same player can appear in two." : ""} Identify the champions on both teams. Read any champion names written on screen, and recognize champions in skins. In champion select the player's own team is on the left. Ignore banned champions and the grid of champions to pick from.${sure.length ? ` An image reader is already certain that these are in the game: ${sure.join(", ")}.` : ""}
Reply with only JSON: {"left":[{"name":"Champion","role":"Top|Jungle|Mid|Bot|Support","sure":true}],"right":[...],"you":"Champion name or null"}
List up to 5 per team in on-screen order, top to bottom (or left to right). If one team is above the other, "left" is the upper team. Use official English champion names. If you can't identify a champion, leave it out; never guess. "you" is the local player's champion only if the screen marks it clearly, for example in gold.`, { images: pics, modelTier: "default" });
    if (SC.file !== file) return true; const rd = l => { const out = (Array.isArray(l) ? l : []).slice(0, 5).map(x => { const c = findChamp(String((x && x.name) || "")); return c ? { id: c.id, sure: x.sure === false ? 1 : 2, role: SLOTS.includes(x.role) ? x.role : null } : null; }); while (out.length < 5) out.push(null); return out; };
    const L = rd(d && d.left), R = rd(d && d.right), n = [...L, ...R].filter(Boolean).length; if (!n || SC.part && n < SC.part.all) throw { code: "none" };
    SC.you = (findChamp(String((d && d.you) || "")) || {}).id; scSet(L, R); SC.by = "claude"; ok = true;
  } catch (e) { const code = e && e.code, off = code === "not_granted" || code === "sampling_disabled" || code === "images_unavailable"; if (off) SC.ai = null; if (!auto) SC.err = off ? "Claude can't read pictures here. You can still fix the champions by hand." : code === "rate_limited" ? "Claude is busy or your usage limit is reached. Try again later." : code === "none" ? "Claude couldn't make out more than this." : "That didn't work. Try again, or fix the champions by hand."; }
  SC.aiBusy = false; if (ok) SC.busy = false; renderScan(); return ok;
}
const scInput = () => document.getElementById("scfile");
function openScan(){ SC.open = true; SC.err = ""; renderScan(); document.querySelector("#scan .pk-x").focus({ preventScroll: true }); }
function scClick(e){
  if (e.target.closest("[data-scan]")) { if (mode !== "game") go("game"); openScan(); return true; }
  if (e.target.id === "scan" || e.target.closest("[data-scclose]")) { SC.open = false; renderScan(); return true; }
  if (e.target.closest("[data-scfile]")) { scInput().value = ""; scInput().click(); return true; }
  if (e.target.closest("[data-scai]")) { scAskClaude(); return true; }
  if (e.target.closest("[data-scswap]")) { [SC.res.us, SC.res.them] = [SC.res.them, SC.res.us]; SC.pick = null; scGuessMe(); renderScan(); return true; }
  const p = e.target.closest("[data-scpick]"); if (p) { const [s, i] = p.dataset.scpick.split(":"), same = SC.pick && SC.pick[0] === s && SC.pick[1] === +i; SC.pick = same ? null : [s, +i]; SC.q = ""; renderScan(); const pk = document.querySelector(".sc-pk"); if (pk) pk.scrollIntoView({ block: "nearest" }); return true; }
  const m = e.target.closest("[data-scme]"); if (m) { SC.me = SC.me === m.dataset.scme ? null : m.dataset.scme; renderScan(); return true; }
  const st = e.target.closest("[data-scset]"); if (st && SC.pick) { const x = SC.res[SC.pick[0]][SC.pick[1]]; if (x.id === SC.me) SC.me = null; x.id = st.dataset.scset; x.sure = 2; SC.pick = null; if (!SC.me) scGuessMe(); renderScan(); return true; }
  const ln = e.target.closest("[data-sclane]"); if (ln && SC.pick) { const l = SC.res[SC.pick[0]], x = l[SC.pick[1]], o = l.find(y => y.role === ln.dataset.sclane); if (o && o !== x) { o.role = x.role; x.role = ln.dataset.sclane; l.sort((a, b) => SLOTS.indexOf(a.role) - SLOTS.indexOf(b.role)); SC.pick[1] = l.indexOf(x); } renderScan(); return true; }
  if (e.target.closest("[data-scuse]")) { scUse(); return true; }
  return false;
}
/* ===== Reading a picture: made for phone photos as well as screenshots =====
   Two small neural networks, trained by Rift on the portraits with tilt, blur, glare, frames and badges added, run inside this page.
   1. the spotter looks for anything that could be a champion portrait, and the reader says who it is;
   2. find rows of five evenly spaced spots at any tilt, not only perfectly straight ones;
   3. go back to the full-size picture and read every expected spot again, straightened and enlarged;
   4. look for the other team where League puts it: beside the first one, or further along the same line. */
/* ----- the portrait reader: a small neural network (reader.json) that turns a 24 x 24 spot into 64 numbers; the closest portrait wins ----- */
const NET = { m: null, p: null };
async function netLoad(){
  if (NET.m) return NET.m; if (!NET.p) NET.p = load("reader.json"); const j = await NET.p; if (!j || !j.l) { NET.p = null; throw new Error("reader"); }
  const L = j.l.map(l => { const b = atob(l.w), n = b.length, w = new Float32Array(n), per = n / l.o; for (let i = 0; i < n; i++) { const v = b.charCodeAt(i); w[i] = (v > 127 ? v - 256 : v) * l.z[(i / per) | 0]; } return { ...l, w, b: Float32Array.from(l.b) }; });
  const F = j.find.map(l => { const b = atob(l.w), n = b.length, w = new Float32Array(n), per = n / l.o; for (let i = 0; i < n; i++) { const v = b.charCodeAt(i); w[i] = (v > 127 ? v - 256 : v) * l.z[(i / per) | 0]; } return { ...l, w, b: Float32Array.from(l.b) }; });
  const M = { L, F, none: j.none, s: j.s, N: 24 }; let n = 24; for (const l of L) if (!l.fc) { const o = l.s === 2 ? n / 2 : n; l.n = n; l.m = o; l.pad = new Float32Array(l.i * (n + 2) * (n + 2)); l.out = new Float32Array(l.o * o * o); n = o; }
  /* every champion portrait and every item icon, read once; items are there so an item is never mistaken for a champion */
  const sheet = async (f, sp, count, want) => { const im = new Image(); im.src = assetURL(f); await im.decode(); const cw = im.naturalWidth / sp.cols, c = document.createElement("canvas"); c.width = c.height = 24; const x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; const E = new Float32Array(count * 64); for (let i = 0; i < count; i++) { x.drawImage(im, (i % sp.cols) * cw, Math.floor(i / sp.cols) * cw, cw, cw, 0, 0, 24, 24); const d = x.getImageData(0, 0, 24, 24).data, v = new Float32Array(1728); for (let k = 0; k < 576; k++) for (let q = 0; q < 3; q++) v[q * 576 + k] = d[k * 4 + q]; E.set(netRun(M, v), i * 64); if (i % 60 === 59) await rdPause(); } return E; };
  M.C = await sheet(A.sprites.champ.file, A.sprites.champ, A.ids.length); M.nI = Object.keys(A.itemMeta).length; M.I = await sheet(A.sprites.item.file, A.sprites.item, M.nI); return NET.m = M;
}
/* one output plane of a 3 x 3 convolution. Two input planes go through together, which halves the trips to memory */
function conv(P, w, p, ni, W, WW, st, out, ob, ow, oh){
  let c = 0; for (; c + 1 < ni; c += 2, p += 18) { const a0 = w[p], a1 = w[p + 1], a2 = w[p + 2], a3 = w[p + 3], a4 = w[p + 4], a5 = w[p + 5], a6 = w[p + 6], a7 = w[p + 7], a8 = w[p + 8], b0 = w[p + 9], b1 = w[p + 10], b2 = w[p + 11], b3 = w[p + 12], b4 = w[p + 13], b5 = w[p + 14], b6 = w[p + 15], b7 = w[p + 16], b8 = w[p + 17], q0 = c * WW;
    for (let y = 0; y < oh; y++) { let q = q0 + y * st * W, t = ob + y * ow; const e = t + ow; for (; t < e; t++, q += st) { const r = q + W, u = r + W, Q = q + WW, R = r + WW, U = u + WW; out[t] += a0 * P[q] + a1 * P[q + 1] + a2 * P[q + 2] + a3 * P[r] + a4 * P[r + 1] + a5 * P[r + 2] + a6 * P[u] + a7 * P[u + 1] + a8 * P[u + 2] + b0 * P[Q] + b1 * P[Q + 1] + b2 * P[Q + 2] + b3 * P[R] + b4 * P[R + 1] + b5 * P[R + 2] + b6 * P[U] + b7 * P[U + 1] + b8 * P[U + 2]; } } }
  if (c < ni) { const a0 = w[p], a1 = w[p + 1], a2 = w[p + 2], a3 = w[p + 3], a4 = w[p + 4], a5 = w[p + 5], a6 = w[p + 6], a7 = w[p + 7], a8 = w[p + 8], q0 = c * WW; for (let y = 0; y < oh; y++) { let q = q0 + y * st * W, t = ob + y * ow; const e = t + ow; for (; t < e; t++, q += st) { const r = q + W, u = r + W; out[t] += a0 * P[q] + a1 * P[q + 1] + a2 * P[q + 2] + a3 * P[r] + a4 * P[r + 1] + a5 * P[r + 2] + a6 * P[u] + a7 * P[u + 1] + a8 * P[u + 2]; } } }
}
/* v: red, green and blue planes of one spot, 0 to 255 */
function netRun(M, v){
  let m = 0, s = 0; for (let i = 0; i < 1728; i++) m += v[i]; m /= 1728; for (let i = 0; i < 1728; i++) s += (v[i] - m) ** 2; s = 1 / (Math.sqrt(s / 1728) + 6); let x = v; for (let i = 0; i < 1728; i++) x[i] = (x[i] - m) * s;
  for (const l of M.L) { const { w, b } = l; if (l.fc) { const o = new Float32Array(l.o); let z = 0; for (let j = 0; j < l.o; j++) { let a = b[j]; const p = j * l.i; for (let i = 0; i < l.i; i++) a += w[p + i] * x[i]; o[j] = a; z += a * a; } z = 1 / (Math.sqrt(z) || 1); for (let j = 0; j < l.o; j++) o[j] *= z; return o; }
    const n = l.n, W = n + 2, o = l.m, st = l.s, P = l.pad, out = l.out, nn = n * n, WW = W * W; for (let c = 0; c < l.i; c++) for (let y = 0; y < n; y++) { const a = c * nn + y * n, q = c * WW + (y + 1) * W + 1; for (let i = 0; i < n; i++) P[q + i] = x[a + i]; }
    out.fill(0); for (let k = 0; k < l.o; k++) { const ob = k * o * o; conv(P, w, k * l.i * 9, l.i, W, WW, st, out, ob, o, o); const B = b[k]; for (let t = ob; t < ob + o * o; t++) { const z = out[t] + B; out[t] = z > 0 ? z : 0; } } x = out; }
}
/* the spotter: answers "is there a portrait about 16 pixels wide here?" for every 4 x 4 block of a picture */
async function findRun(L, x, w, h){
  for (const l of L) { const W = w + 2, HH = h + 2, st = l.s, ow = Math.ceil(w / st), oh = Math.ceil(h / st), P = new Float32Array(l.i * W * HH), out = new Float32Array(l.o * ow * oh), { w: K, b } = l; for (let c = 0; c < l.i; c++) for (let y = 0; y < h; y++) P.set(x.subarray((c * h + y) * w, (c * h + y + 1) * w), (c * HH + y + 1) * W + 1);
    for (let k = 0; k < l.o; k++) { if (k % 6 === 5 && ow * oh > 12000) await rdPause(); const ob = k * ow * oh; conv(P, K, k * l.i * 9, l.i, W, W * HH, st, out, ob, ow, oh); const B = b[k]; if (l.last) for (let t = ob; t < ob + ow * oh; t++) out[t] += B; else for (let t = ob; t < ob + ow * oh; t++) { const v = out[t] + B; out[t] = v > 0 ? v : 0; } }
    x = out; w = ow; h = oh; await rdPause(); } return { x, w, h };
}
/* who is it: the best champion, how sure (0 to 1, after allowing for "an item" and "nothing"), and the next guesses */
function netWho(M, e, n = A.ids.length){ let b = -2, bi = 0, b2 = -2; const S = new Float32Array(n); for (let t = 0; t < n; t++) { let d = 0; const p = t * 64; for (let i = 0; i < 64; i++) d += e[i] * M.C[p + i]; S[t] = d; if (d > b) { b2 = b; b = d; bi = t; } else if (d > b2) b2 = d; } let it = -2; for (let t = 0; t < M.nI; t++) { let d = 0; const p = t * 64; for (let i = 0; i < 64; i++) d += e[i] * M.I[p + i]; if (d > it) it = d; } const rest = Math.max(it, M.none); let z = Math.exp((rest - b) * M.s); for (let t = 0; t < n; t++) z += Math.exp((S[t] - b) * M.s); return { t: bi, v: b, m: b - Math.max(b2, rest), p: 1 / z, S }; }
const rdPause = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
/* one expected spot, read from the original picture: straightened by the tilt of its row, then tried at a few sizes and positions */
function rdSpot(img, M, cx, cy, px, ang, wide = .16){
  const P = 48, out = 96, k = P / px, cv = rdSpot.c = rdSpot.c || document.createElement("canvas"); if (cv.width !== out) cv.width = cv.height = out; const x = cv.getContext("2d", { willReadFrequently: true }); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = "#000"; x.fillRect(0, 0, out, out); x.imageSmoothingQuality = "high"; x.translate(out / 2, out / 2); x.rotate(-ang); x.scale(k, k); const h = out / k * .75, sx = Math.max(0, cx - h), sy = Math.max(0, cy - h), ex = Math.min(img.W, cx + h), ey = Math.min(img.H, cy + h); if (ex - sx < 4 || ey - sy < 4) return null; x.drawImage(img.im, sx * img.f, sy * img.f, (ex - sx) * img.f, (ey - sy) * img.f, sx - cx, sy - cy, ex - sx, ey - sy);
  const I = scIntegral(x.getImageData(0, 0, out, out).data, out, out), tried = new Map(), see = (dx, dy, z) => { const s = Math.round(P * z), x0 = Math.round(out / 2 + dx - s / 2), y0 = Math.round(out / 2 + dy - s / 2), key = x0 + "," + y0 + "," + s; if (tried.has(key)) return tried.get(key); if (x0 < 0 || y0 < 0 || x0 + s > out || y0 + s > out) return null; const e = netRun(M, rdPlanes(I, out, x0, y0, s)), r = { ...netWho(M, e), e, dx, dy, z }; tried.set(key, r); return r; };
  let a = null; const put = r => { if (r && (!a || r.p * .6 + r.v * .4 > a.p * .6 + a.v * .4)) a = r; }; const w = P * wide; for (const [dx, dy] of [[0, 0], [w, 0], [-w, 0], [0, w], [0, -w]]) put(see(dx, dy, 1)); if (!a) return null; put(see(a.dx, a.dy, 1.16)); put(see(a.dx, a.dy, .87)); for (const st of a.p < .97 ? [w * .5, w * .25] : [w * .5]) { const c = a; for (const [dx, dy] of [[st, 0], [-st, 0], [0, st], [0, -st]]) put(see(c.dx + dx, c.dy + dy, c.z)); }
  /* the few best looks vote, so one lucky reading can't decide */
  const top = [...tried.values()].filter(Boolean).sort((p, q) => q.v - p.v).slice(0, 4), E = new Float32Array(64); for (const r of top) for (let q = 0; q < 64; q++) E[q] += r.e[q]; let n = 0; for (let q = 0; q < 64; q++) n += E[q] * E[q]; n = Math.sqrt(n) || 1; for (let q = 0; q < 64; q++) E[q] /= n; const r = netWho(M, E), c = Math.cos(ang), s = Math.sin(ang), ox = a.dx / k, oy = a.dy / k;
  return { t: r.t, id: A.ids[r.t], v: r.v, m: r.m, p: Math.min(1, r.p), S: r.S, cx: cx + ox * c - oy * s, cy: cy + ox * s + oy * c, px: px * a.z };
}
function rdPlanes(I, w, x0, y0, s){ const v = new Float32Array(1728), W = w + 1, st = s / 24; for (let j = 0; j < 24; j++) { const ya = Math.round(y0 + j * st), yb = Math.max(ya + 1, Math.round(y0 + (j + 1) * st)); for (let i = 0; i < 24; i++) { const xa = Math.round(x0 + i * st), xb = Math.max(xa + 1, Math.round(x0 + (i + 1) * st)), a = 1 / ((yb - ya) * (xb - xa)), p = (yb * W + xb) * 3, q1 = (ya * W + xb) * 3, r = (yb * W + xa) * 3, t = (ya * W + xa) * 3, o = j * 24 + i; v[o] = (I[p] - I[q1] - I[r] + I[t]) * a; v[576 + o] = (I[p + 1] - I[q1 + 1] - I[r + 1] + I[t + 1]) * a; v[1152 + o] = (I[p + 2] - I[q1 + 2] - I[r + 2] + I[t + 2]) * a; } } return v; }
const rdQ = a => a ? a.p : 0;
const rdSure = a => a.p >= .9 && a.v >= .72 ? 2 : a.p >= .35 ? 1 : 0;
async function scRead(im, say){
  const M = await netLoad(), iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, f = Math.max(.5, Math.sqrt(iw * ih / 1.5e6)), w = Math.round(iw / f), h = Math.round(ih / f), img = { im, f, W: w, H: h };
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const x = cv.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; x.drawImage(im, 0, 0, w, h); const I = scIntegral(x.getImageData(0, 0, w, h).data, w, h);
  /* show the picture to the spotter at shrinking sizes, so small and large portraits all pass through the size it knows */
  const all = []; let hits = [], best = null; const every = []; for (let s = 14.5; s < Math.min(w, h * 1.3) * .17; s *= 1.3) every.push(s);
  for (const part of [0, 1]) { const sizes = part ? every.slice(0, 2) : every.slice(2); hits = []; const work = sizes.map(s => 1 / s ** 2), sumW = work.reduce((a, b) => a + b, 0); let did = 0;
  for (let k = 0; k < sizes.length; k++) { const z = 16 / sizes[k], W = Math.round(w * z / 4) * 4, H = Math.round(h * z / 4) * 4, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high"; g.drawImage(im, 0, 0, W, H); const d = g.getImageData(0, 0, W, H).data, n = W * H, v = new Float32Array(n * 3); for (let i = 0; i < n; i++) { v[i] = (d[i * 4] - 64) / 64; v[n + i] = (d[i * 4 + 1] - 64) / 64; v[2 * n + i] = (d[i * 4 + 2] - 64) / 64; }
    const o = await findRun(M.F, v, W, H), at = (i, j) => i < 0 || j < 0 || i >= o.w || j >= o.h ? -9 : o.x[j * o.w + i]; for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) { const p = at(i, j); if (p < -2) continue; let top = true, sx = 0, sy = 0, sw = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const q = at(i + a, j + b); if (q > p || q === p && (b < 0 || b === 0 && a < 0)) top = false; const e = 1 / (1 + Math.exp(-q)); sx += a * e; sy += b * e; sw += e; } if (top) hits.push({ v: p, cx: (i * 4 + 2 + sx / sw * 4) * w / W, cy: (j * 4 + 2 + sy / sw * 4) * h / H, s: sizes[k] }); } did += work[k]; say && say(part * .5 + did / sumW * .25); }
  hits.sort((a, b) => b.v - a.v); { const o = []; for (const a of hits) { if (!o.some(b => Math.hypot(a.cx - b.cx, a.cy - b.cy) < Math.min(a.s, b.s) * .3 && a.s / b.s < 1.2 && b.s / a.s < 1.2)) o.push(a); if (o.length >= 260) break; } hits = o; }
  const look = (cx, cy, s) => { const x0 = Math.round(cx - s / 2), y0 = Math.round(cy - s / 2), z = Math.round(s); return x0 < 0 || y0 < 0 || x0 + z > w || y0 + z > h ? null : netWho(M, netRun(M, rdPlanes(I, w, x0, y0, z))); }, got = [];
  for (let i = 0; i < hits.length; i++) { let a = hits[i], r = look(a.cx, a.cy, a.s); if (r && r.v > .4) { let b = { ...a, ...r }; const d = a.s * .11; if (b.p > .02 && b.v < .9 && b.v > .48) for (const [dx, dy, dz] of [[d, 0, 1], [-d, 0, 1], [0, d, 1], [0, -d, 1], [0, 0, 1.14], [0, 0, .88]]) { const q = look(a.cx + dx, a.cy + dy, a.s * dz); if (q && q.v > b.v) b = { s: a.s * dz, cx: a.cx + dx, cy: a.cy + dy, ...q }; } if (b.p > .12) got.push({ ...b, q: b.p }); } if (i % 24 === 23) { say && say(part * .5 + .25 + i / hits.length * .15); await rdPause(); } }
  got.sort((a, b) => b.v - a.v); for (const a of got) if (!all.some(b => Math.abs(a.cx - b.cx) < Math.max(a.s, b.s) * .5 && Math.abs(a.cy - b.cy) < Math.max(a.s, b.s) * .5)) all.push(a); hits = all.slice();
  /* the champion grid in champion select: portraits with neighbors both beside and above or below. Teams never look like that, so set the grid aside */
  { const ok = hits.filter(a => a.p > .6 && a.v > .6), side = (a, v) => ok.some(b => b !== a && b.s > a.s * .72 && b.s < a.s * 1.4 && Math.abs(v ? b.cx - a.cx : b.cy - a.cy) < a.s * .34 && Math.abs(v ? b.cy - a.cy : b.cx - a.cx) < a.s * 2.3), g = new Set(ok.filter(a => side(a, 0) && side(a, 1))); if (g.size >= 8) { const s0 = [...g].map(a => a.s).sort((a, b) => a - b)[g.size >> 1]; hits = hits.filter(a => !g.has(a) && !(side(a, 0) && a.s > s0 * .75 && a.s < s0 * 1.35)); } }
  /* rows of five at any tilt up to 15 degrees */
  const lines = [], top = hits.filter(a => a.p > .2), G = Math.max(24, w / 30), map = new Map(); for (const z of top) { const k = Math.floor(z.cx / G) + "," + Math.floor(z.cy / G); (map.get(k) || map.set(k, []).get(k)).push(z); }
  const near = (X, Y, tol, px, ok) => { let c = null; const gx = Math.floor(X / G), gy = Math.floor(Y / G); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const l = map.get((gx + i) + "," + (gy + j)); if (l) for (const z of l) if (Math.abs(z.cx - X) <= tol && Math.abs(z.cy - Y) <= tol && z.s > px * .7 && z.s < px * 1.42 && (!c || z.q > c.q) && (!ok || ok(z))) c = z; } return c; };
  const row = (x, y, ux, uy, px, g) => { const l = []; let s = 0, c = 0; const ids = new Set(); for (let k = 0; k < 5; k++) { const z = near(x + ux * k, y + uy * k, Math.min(px * .36, g * .22), px); if (z && !ids.has(z.t)) { ids.add(z.t); s += z.q + .06; c++; l.push(z); } else l.push(null); } let skip = 0; if (c >= 2) for (let k = 0; k < 4; k++) for (const f of g > px * 2.7 ? [.5, .334, .667] : [.5]) { const z = near(x + ux * (k + f), y + uy * (k + f), Math.min(px * .3, g * .16), px); if (z && z.p > .7 && z.v > .62) skip++; } return { s: s - skip * .75, c, l }; };
  for (const a of top) for (const b of top) { if (a === b) continue; const r = b.s / a.s; if (r < .74 || r > 1.35) continue; const px = (a.s + b.s) / 2, dx = b.cx - a.cx, dy = b.cy - a.cy, vert = Math.abs(dy) > Math.abs(dx); if (vert ? dy <= 0 || Math.abs(dx) > dy * .27 : dx <= 0 || Math.abs(dy) > dx * .27) continue; const D = Math.hypot(dx, dy);
    for (let n = 1; n <= 4; n++) { const g = D / n; if (g < px * .98 || g > px * 3.8) continue; const ux = dx / n, uy = dy / n; for (let k0 = n - 4; k0 <= 0; k0++) { const x = a.cx + ux * k0, y = a.cy + uy * k0; if (x < 0 || y < 0 || x + 4 * ux > w || y + 4 * uy > h || x + 4 * ux < 0) continue; const o = row(x, y, ux, uy, px, g); if (o.c >= 2 && o.s > .6) lines.push({ s: o.s, c: o.c, hit: o.l, px, vert, x, y, ux, uy, g }); } } }
  lines.sort((a, b) => b.s - a.s); const L2 = []; for (const l of lines) { if (L2.some(m => m.vert === l.vert && Math.hypot(m.x - l.x, m.y - l.y) < l.px * .6 && Math.hypot(m.x + 4 * m.ux - l.x - 4 * l.ux, m.y + 4 * m.uy - l.y - 4 * l.uy) < l.px * .7)) continue; L2.push(l); if (L2.length >= 70) break; }
  /* the other team: further along the same line (end of game), or beside it on the same rows. Both teams together decide, because item icons and bans never fill ten spots */
  const pairs = []; for (const l of L2) { const add = (x, y, b) => { const o = row(x, y, l.ux, l.uy, l.px, l.g); pairs.push({ a: l, b: { ...l, x, y, hit: o.l, s: o.s, c: o.c }, s: l.s + o.s + b }); };
    if (l.vert) for (let t = 5.85; t <= 6.6; t += .15) for (const e of [1, -1]) { const x = l.x + l.ux * t * e, y = l.y + l.uy * t * e; if (y > -l.px && y + 4 * l.uy < h + l.px) add(x, y, 0); }
    const N = [l.uy / l.g, -l.ux / l.g], vote = new Map(), wd = l.px * .5; for (const z of top) { if (z.s < l.px * .72 || z.s > l.px * 1.4) continue; const rx = z.cx - l.x, ry = z.cy - l.y, u = rx * N[0] + ry * N[1], k = (rx * l.ux + ry * l.uy) / l.g / l.g, kr = Math.round(k); if (Math.abs(u) < l.px * 1.6 || kr < 0 || kr > 4 || Math.abs(k - kr) > .3) continue; for (const o of [0, 1]) { const b = Math.floor(u / wd + o * .5) * 2 + o; const v = vote.get(b) || vote.set(b, { n: 0, u: 0, k: 0, rows: {} }).get(b); if (!(v.rows[kr] >= z.q)) { v.n += z.q - (v.rows[kr] || 0); v.rows[kr] = z.q; v.u += u * z.q; v.k += (k - kr) * z.q; v.w = (v.w || 0) + z.q; } } }
    [...vote.values()].filter(v => v.w > 0).sort((a, b) => b.n - a.n).slice(0, 3).forEach(v => { const u = v.u / v.w, d = v.k / v.w; add(l.x + N[0] * u + l.ux * d, l.y + N[1] * u + l.uy * d, .1); }); pairs.push({ a: l, b: null, s: l.s * 1.15 }); }
  pairs.sort((a, b) => b.s - a.s); const P2 = []; const same = (a, b) => a && b ? Math.hypot(a.x - b.x, a.y - b.y) < a.px * .6 && Math.hypot(a.x + 4 * a.ux - b.x - 4 * b.ux, a.y + 4 * a.uy - b.y - 4 * b.uy) < a.px * .7 : a === b; for (const p of pairs) { if (P2.some(q => same(p.a, q.a) && same(p.b, q.b) || p.b && q.b && same(p.a, q.b) && same(p.b, q.a))) continue; P2.push(p); if (P2.length >= 9) break; }
  /* read a whole row again from the original picture; the good spots correct where the others should be */
  const memo = new Map(), read = l => { const key = [l.x, l.y, l.x + 4 * l.ux, l.y + 4 * l.uy].map(v => Math.round(v / l.px * 3)).join(); if (memo.has(key)) return memo.get(key); const ang = l.vert ? -Math.atan2(l.ux, l.uy) : Math.atan2(l.uy, l.ux); let S = [0, 1, 2, 3, 4].map(i => { const z = l.hit && l.hit[i]; return rdSpot(img, M, z ? z.cx : l.x + l.ux * i, z ? z.cy : l.y + l.uy * i, z ? (z.s + l.px) / 2 : l.px, ang, z ? .1 : .2); });
    const good = S.map((a, i) => [a, i]).filter(([a]) => a && rdQ(a) > .55); if (good.length >= 2 && good.length < 5) { const fit = k => { let n = 0, si = 0, s2 = 0, sv = 0, sx = 0; for (const [a, i] of good) { const W = rdQ(a); n += W; si += W * i; s2 += W * i * i; sv += W * a[k]; sx += W * i * a[k]; } const d = n * s2 - si * si || 1, b = (n * sx - si * sv) / d; return [(sv - b * si) / n, b]; }, X = fit("cx"), Y = fit("cy"), pz = good.map(([a]) => a.px).sort((a, b) => a - b)[good.length >> 1]; if (Math.hypot(X[1], Y[1]) > l.g * .85 && Math.hypot(X[1], Y[1]) < l.g * 1.15) { S = S.map((a, i) => { if (a && rdQ(a) > .55) return a; const b = rdSpot(img, M, X[0] + X[1] * i, Y[0] + Y[1] * i, pz, ang, .13); return b && (!a || Math.hypot(a.cx - X[0] - X[1] * i, a.cy - Y[0] - Y[1] * i) > pz * .3 || rdQ(b) > rdQ(a)) ? b : a; }); l = { ...l, x: X[0], y: Y[0], ux: X[1], uy: Y[1], g: Math.hypot(X[1], Y[1]), px: pz }; } }
    const seen = {}; S.forEach((a, i) => { if (!a) return; const o = seen[a.id]; if (o == null) seen[a.id] = i; else if (rdQ(S[o]) >= rdQ(a)) S[i] = { ...a, dup: 1 }; else { S[o] = { ...S[o], dup: 1 }; seen[a.id] = i; } }); const sc = S.reduce((t, a) => t + (a && !a.dup ? rdQ(a) : 0), 0), r = { ...l, S, sc, ang }; memo.set(key, r); return r; };
  /* a grid of champions to pick from has neighbors on every side; a team stands alone */
  const grid = r => r.S.filter(a => a && hits.some(b => b.p > .6 && Math.abs(r.vert ? b.cy - a.cy : b.cx - a.cx) < a.px * .4 && Math.abs(r.vert ? b.cx - a.cx : b.cy - a.cy) > a.px * .8 && Math.abs(r.vert ? b.cx - a.cx : b.cy - a.cy) < a.px * 2)).length >= 3;
  let one = null, B = null, bs = -1; for (let i = 0; i < P2.length; i++) { const a = read(P2[i].a), b = P2[i].b && read(P2[i].b), ids = b ? a.S.filter(x => x && rdQ(x) > .5 && b.S.some(y => y && rdQ(y) > .5 && y.id === x.id)).length : 0, sc = a.sc + (b ? b.sc : 0) - ids * 1.2 - (grid(a) ? .4 : 0) - (b && grid(b) ? .4 : 0); if (sc > bs) { bs = sc; one = a; B = b; } say && say(part * .5 + .4 + i / P2.length * .1); await rdPause(); if (bs > 8.8) break; }
  if (one && (!best || bs > best.bs)) best = { one, B, bs }; if (best && best.bs > 8.4) break; }
  if (!best) return null; let { one, B, bs } = best;
  if (!one || bs < .9) return null; if (B && B.sc > one.sc) [one, B] = [B, one]; if (B && B.sc < .7) B = null;
  const slide = r => { for (let n = 0; n < 2; n++) for (const e of [-1, 1]) { const i = e < 0 ? -1 : 5, drop = e < 0 ? 4 : 0, o = r.S[drop], b = rdSpot(img, M, r.x + r.ux * i, r.y + r.uy * i, r.px, r.ang, .14); if (b && rdQ(b) > .7 && rdQ(b) > rdQ(o && !o.dup ? o : null) + .3 && !r.S.some((a, k) => a && k !== drop && a.id === b.id && rdQ(a) >= rdQ(b))) { r.S = e < 0 ? [b, ...r.S.slice(0, 4)] : [...r.S.slice(1), b]; r.x += r.ux * e; r.y += r.uy * e; } } return r; };
  one = slide(one);
  if (B) B = slide(B); const pack = r => r ? r.S.map(a => a && !a.dup && a.p > .08 ? { id: a.id, v: a.v, m: a.m, sure: rdSure(a), cx: a.cx, cy: a.cy, px: a.px, x: (a.cx - a.px * .5) / w, y: (a.cy - a.px * .5) / h, s: a.px / h } : null) : [null, null, null, null, null];
  /* nobody is on both teams */
  let L = pack(one), Z = pack(B); L.forEach((a, i) => { const j = a ? Z.findIndex(b => b && b.id === a.id) : -1; if (j >= 0) { if (a.v >= Z[j].v) Z[j] = null; else L[i] = null; } });
  const mid = l => { const g = l.filter(Boolean); return g.reduce((t, a) => [t[0] + a.cx / g.length, t[1] + a.cy / g.length], [0, 0]); }; if (Z.some(Boolean)) { const a = mid(L), b = mid(Z), side = Math.abs(a[0] - b[0]) > Math.abs(a[1] - b[1]); if (side ? a[0] > b[0] : a[1] > b[1]) [L, Z] = [Z, L]; } say && say(1);
  return { L, R: Z, vert: one.vert, all: [...L, ...Z].filter(Boolean).length, sure: [...L, ...Z].filter(a => a && a.sure === 2).length, w, h };
}
/* ===== Clicks for builds, the game plan, results and saved builds ===== */
function buildClick(e){
  const t = s => e.target.closest(s); let x;
  if ((x = t("[data-bt]"))) { const [c, b] = x.dataset.bt.split(":"); selB[c] = b; FX.gl(keepScroll); return true; }
  if ((x = t("[data-stab]"))) { const ST = SHEET_TABS.map(t => t[0]), dr = Math.sign(ST.indexOf(x.dataset.stab) - ST.indexOf(sheetTab)); if (!dr) return true; sheetTab = x.dataset.stab; FX.gl(renderPanel); tabStart(".stabs"); FX.tabIn(dr); return true; }
  if (t("[data-chgjump]")) { sheetTab = "learn"; renderPanel(); const b = document.querySelector("#panel .pbox"); if (b) b.scrollIntoView({ block: "center" }); return true; }
  if ((x = t("[data-pinb]"))) { const [c, b] = x.dataset.pinb.split(":"), on = pinned[c] === b; if (on) delete pinned[c]; else pinned[c] = b; store.set("rcs.bpin", pinned); selB[c] = b; toast(on ? "Back to Rift's top pick" : "Saved. This is now your build for " + byId[c].n + "."); renderPanel(); return true; }
  if ((x = t("[data-cp]"))) { doCopy(x.dataset.cp, x.dataset.cid, x.dataset.cg); return true; }
  if (t("[data-fs]")) { document.getElementById("fsb").click(); infoOpen = false; renderInfo(); return true; }
  if (t("#info [data-welcome]")) { infoOpen = false; renderInfo(); }
  if ((x = t("[data-gitem]"))) { gItem = gItem === +x.dataset.gitem ? null : +x.dataset.gitem; /* tap again to close */ keepScroll(); return true; }
  if ((x = t("[data-gbuild]"))) { const me = byId[game.me]; if (!me) return true; /* your tap counts for this match (m): the next one opens on Best for this game */ game.bld = x.dataset.gbuild === "best" ? null : { c: me.id, b: x.dataset.gbuild, m: game.lk || "" }; gItem = null; bkReset(); saveGame(); FX.gl(keepScroll); return true; }
  if (t("[data-savegame]")) { saveGameBuild(); return true; }
  if ((x = t("[data-log]"))) { const win = x.dataset.log === "win", me = gameView(); addLog(win); keepScroll(); FX.result(win, me, me && me.blabel); return true; }
  if ((x = t("[data-logok]"))) { if (logStep && glog[0] && glog[0].k === logStep.key) { logStep.ok = glog[0].ok = x.dataset.logok === "1"; store.set("rcs.log", glog); } keepScroll(); return true; }
  if (t("[data-logundo]")) { if (logStep && glog[0] && glog[0].k === logStep.key) { forgetGame(glog[0]); glog.shift(); store.set("rcs.log", glog); logStep = null; } keepScroll(); return true; }
  if ((x = t("[data-logdel]"))) { glog.filter(g => String(g.t) === x.dataset.logdel).forEach(forgetGame); glog = glog.filter(g => String(g.t) !== x.dataset.logdel); store.set("rcs.log", glog); renderFavs(); return true; }
  if ((x = t("[data-svdel]"))) { if (/^\d{1,14}$/.test(x.dataset.svdel)) { goneLog["s" + x.dataset.svdel] = Date.now(); store.set("rcs.gone", goneLog); } savedB = savedB.filter(s => String(s.t) !== x.dataset.svdel); store.set("rcs.saved", savedB); renderFavs(); toast("Saved build deleted"); return true; }
  if ((x = t("[data-svcopy]"))) { const s = savedB.find(y => String(y.t) === x.dataset.svcopy); if (s) copyText(`${byId[s.c].n} ${s.l}${s.f && s.f.length ? ` vs ${s.f.map(id => (byId[id] || {}).n).filter(Boolean).join(", ")}` : ""} (patch ${s.p})\n${s.i.join(" > ")}`, "Build copied"); return true; }
  if ((x = t("[data-plan]"))) { const [c, k] = x.dataset.plan.split(":"), p = planDone[c] = planDone[c] || {}; if (p[k]) delete p[k]; else p[k] = 1; store.set("rcs.plan", planDone); keepScroll(); const b = document.querySelector(`[data-plan="${c}:${k}"]`); if (b) b.focus({ preventScroll: true }); const [d, n] = planCount(byId[c]); if (p[k] && d === n) toast(`${byId[c].n}'s plan is done. Nice work.`); return true; }
  if ((x = t("[data-planopen]"))) { sheetTab = "learn"; FX.open(x.dataset.planopen); return true; }
  if ((x = t("[data-oddopen]"))) { folds.odd = true; store.set("rcs.folds", folds); sheetTab = "build"; const id = x.dataset.oddopen, t0 = Date.now(), look = () => { const d = mode === "champ" && current === id && document.querySelector('[data-fold="odd"]'); if (d) d.scrollIntoView({ block: "nearest", behavior: FX.level ? "smooth" : "auto" }); else if (Date.now() - t0 < 2500) setTimeout(look, 150); }; /* the page is built behind the entrance, so wait for it */ FX.open(id); setTimeout(look, 450); return true; }
  if ((x = t("[data-svopen]"))) { const s = savedB.find(y => String(y.t) === x.dataset.svopen); if (s) { selB[s.c] = s.b; sheetTab = "build"; FX.open(s.c); } return true; }
  if ((x = t("[data-fxset]"))) { FX.set(x.dataset.fxset); FX.gl(renderInfo); toast(FX.level === 2 ? "Cinematic motion on" : FX.level ? "Light motion on" : "Motion off"); return true; }
  if (t("[data-smooth]")) { SMOOTH.run(); return true; }
  if (t("[data-info]")) { infoOpen = true; renderInfo(); document.querySelector("#info .pk-x").focus({ preventScroll: true }); return true; }
  if (t("[data-infoclose]") || e.target.id === "info") { infoOpen = false; renderInfo(); return true; }
  if ((x = t("[data-look]"))) { if (x.dataset.look === "cb") { cbOn = !cbOn; store.set("rcs.cb", cbOn); } else { bigOn = !bigOn; store.set("rcs.big", bigOn); } setLook(); renderInfo(); const b = document.querySelector(`#info [data-look="${x.dataset.look}"]`); if (b) b.focus({ preventScroll: true }); return true; }
  if (t("[data-offline]")) { saveOffline(); return true; }
  if (t("[data-bksave]")) { saveBackup(); return true; }
  if (t("[data-bkload]")) { pickBackup(); return true; }
  return false;
}
/* re-draw the panel without losing your place; the new content fades in so a change of build is easy to see */
function keepScroll(){ const w = document.getElementById("panelWrap"), y = w.scrollTop, a = document.activeElement, d = a && w.contains(a) && !a.id ? Object.entries(a.dataset)[0] : null; renderPanel(); w.scrollTop = y;
  /* the button you were on was replaced (its item changed): you're on the one that took its place */ if (d && !a.isConnected) { const n = [...w.querySelectorAll(`[data-${d[0].replace(/[A-Z]/g, x => "-" + x.toLowerCase())}]`)].find(e => e.dataset[d[0]] === d[1]); if (n) n.focus({ preventScroll: true }); } }

/* ===== Dark only ===== */
const theme = "dark";
function setTheme(){ document.documentElement.dataset.rift = "dark"; store.set("rcs.theme", "dark"); }

/* ===== Where everything comes from: patch, dates, coverage, what is an estimate, and the offline copy ===== */
let infoOpen = false, DL = null;
const OFF = window.RIFT_OFFLINE || null;
const daysOld = () => { const d = Date.parse(META.updated); return isNaN(d) ? null : Math.max(0, Math.floor((Date.now() - d) / 864e5)); };
function renderInfo(){
  const el = document.getElementById("info"); if (!infoOpen) { FX.shut(el, () => { if (!infoOpen) { el.hidden = true; el.innerHTML = ""; } }); return; } el.classList.toggle("still", !el.hidden); /* already open: this is a redraw, so it doesn't slide in again */ el.hidden = false;
  const cs = BLD && BLD.c ? Object.values(BLD.c) : [], all = cs.flatMap(x => x.b), real = all.filter(b => b.n), cur = real.filter(b => b.n[3] === META.patch), multi = cs.filter(x => x.b.length > 1).length;
  const wr = CHAMPS.filter(c => c.wr), games = wr.reduce((t, c) => t + c.wr[4], 0), st = STAT && STAT.c ? Object.values(STAT.c) : [], d = daysOld();
  const row = (b, s) => `<li><b>${b}</b><span>${s}</span></li>`;
  el.innerHTML = `<div class="sc-box" role="dialog" aria-modal="true" aria-labelledby="inf-h"><div class="sc-top"><strong id="inf-h">Patch ${esc(META.patch)}</strong><button class="pk-x" type="button" data-infoclose aria-label="Close">${ICON.x}</button></div>
    <p class="inf-d">Updated ${esc(META.updated)}${d != null ? `, ${d === 0 ? "today" : d === 1 ? "yesterday" : `${d} days ago`}` : ""}. ${OFF ? "This is your offline copy, so it stays on this patch. Save a new one from the live page after each patch." : d != null && d > 16 ? "That's older than usual, so a newer patch may be out." : "Rift checks for a new patch every Thursday evening."}</p>
    <ul class="inf-n">${row(CHAMPS.length, "champions")}${row(all.length, "builds")}${row(all.filter(b => b.own).length, "paths designed by Rift")}${row(games >= 1e6 ? (games / 1e6).toFixed(1) + "M" : fmtG(games), "ranked games behind the win rates")}</ul>
    <div class="setrow"><button class="icon-btn" type="button" data-welcome="open">How to use Rift</button>${document.documentElement.requestFullscreen && !document.getElementById("fsb").hidden ? `<button class="icon-btn" type="button" data-fs>Full screen</button>` : ""}</div>
    <h2 class="inf-s">Motion</h2><div class="seg" role="group" aria-label="Motion">${[["auto", "Automatic"], ["full", "Cinematic"], ["lite", "Light"], ["off", "Off"]].map(([k, l]) => `<button type="button" data-fxset="${k}" aria-pressed="${FX.pref === k}">${l}</button>`).join("")}</div><p class="note" style="margin:0 0 18px">${FX.pref === "off" ? "" : "Tap any big scene to skip it. "}${FX.pref === "auto" ? "Automatic" : "Rift"} uses ${FX.level === 2 ? "the full cinematic motion on this device" : FX.level ? (FX.pref === "auto" ? "light motion here, because this device was slowing down" : "light motion") : FX.pref === "auto" ? "no motion here, because your device asks for less movement" : "no motion"}. Nothing keeps moving while you're in your game.</p><button type="button" class="icon-btn" data-smooth style="margin:-6px 0 18px">Check smoothness on this device</button>
    <h2 class="inf-s">Reading</h2><div class="setrow looks"><button type="button" class="icon-btn" data-look="cb" aria-pressed="${cbOn}">${cbOn ? ICON.check : ""}Colorblind friendly</button><button type="button" class="icon-btn" data-look="big" aria-pressed="${bigOn}">${bigOn ? ICON.check : ""}Larger text</button></div>
    <h2 class="inf-s">Your data</h2><p class="inf-d">Your mains, builds, notes and logged games live only on this device. Save a file here and load it on another one to bring them along.</p><div class="setrow"><button type="button" class="icon-btn" data-bksave>${ICON.save}Save my data</button><button type="button" class="icon-btn" data-bkload>Load my data</button></div>
    <h2 class="inf-s">What the numbers are</h2>
    <ul class="inf-l"><li><b>Champion and matchup win rates</b> are ranked games at Emerald and above, from lolalytics.</li>
    <li><b>Build win rates</b> come from op.gg${real.some(b => b.n[4] === "Mobalytics") ? " and, for a few, Mobalytics" : ""}. ${real.length} of the ${all.filter(b => !b.own).length} ranked builds have one, ${cur.length} of them from patch ${esc(META.patch)}; the rest show their own patch. They count players who finished all three items, who were often already ahead, so compare builds with each other, not with the champion's win rate.</li>
    <li><b>Rune and perk pick rates</b> cover ${st.filter(x => x.sh).length} of ${CHAMPS.length} champions, from op.gg.</li>
    <li><b>Rift's own paths</b> (${all.filter(b => b.own).length} of them) are designed from each champion's abilities and what items do, not from popularity. They never show a win rate, because nobody has measured one. That includes every Attack speed and Pure damage path.</li>
    <li><b>Best for this game</b> and every "Rift's estimate" come from a calculator that uses Riot's champion and item numbers plus Rift's own read of each ability. In a match the desktop app follows, it also answers what the enemies buy. It ignores popularity. It's a good guide to what fits a team, not a measured win chance.</li></ul>
    <p class="note">Items, runes, spells and art come from Riot's public Data Dragon. Rift isn't endorsed by Riot Games and doesn't read your game client.</p>
    ${OFF ? "" : `<h2 class="inf-s">Use Rift offline</h2><p class="inf-d">${DL ? "Save one file with every champion, build and icon in it. Open it in any browser with no internet." : "Once Rift is open it keeps working if your connection drops. To save a full offline copy, open Rift while signed in to Claude."}</p>${DL ? `<div class="gacts"><button type="button" class="icon-btn gold" data-offline>${ICON.save}Save an offline copy</button></div>` : ""}`}
  </div>`;
}
/* your data as one small file, so a new phone or computer can pick up where this one stopped */
const BK_KEY = /^rcs\.[a-zA-Z0-9]{1,20}$/, BK_SKIP = ["rcs.tlog", "rcs.game", "rcs.clock", "rcs.timers", "rcs.histAt"];
/* when the device is full, your newest games are only in memory, so they are taken from there. disk: only what is really stored */
function backupData(disk){ const d = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (BK_KEY.test(k) && !BK_SKIP.includes(k)) d[k] = localStorage.getItem(k); }
  if (store.full && !disk) for (const [k, v] of Object.entries({ "rcs.log": glog, "rcs.gone": goneLog, "rcs.saved": savedB, "rcs.favs": [...favs], "rcs.favsAt": favsAt, "rcs.swaps": mySwaps, "rcs.swapsAt": swapsAt })) d[k] = JSON.stringify(v);
  return { rift: 1, saved: new Date().toISOString(), data: d }; }
async function saveBackup(){
  let txt; try { txt = JSON.stringify(backupData()); } catch { toast("This browser doesn't let Rift keep data"); return; }
  if (!DL) { copyText(txt, "Your data is copied. Paste it into a note to keep it."); return; }
  try { await DL.save({ filename: `Rift my data ${new Date().toLocaleDateString("en-CA")}.json`, data: new Blob([txt], { type: "application/json" }) }); toast("Saved. Load this file on your other device."); } catch (e) { if (!/cancel|declin|denied|not_granted/i.test((e && e.code) || "")) toast("Couldn't save the file here"); }
}
/* returns how many things were loaded, or 0 when the file isn't a Rift one. Nothing is changed unless all of it checks out */
function loadBackup(txt){
  let j; try { j = JSON.parse(txt); } catch { return 0; } if (!j || j.rift !== 1 || !j.data || typeof j.data !== "object") return 0;
  const ok = Object.entries(j.data).filter(([k, v]) => { if (!BK_KEY.test(k) || BK_SKIP.includes(k) || typeof v !== "string" || v.length > 3e6) return false; try { JSON.parse(v); return true; } catch { return false; } });
  const before = ok.map(([k]) => [k, localStorage.getItem(k)]); /* if the device fills up halfway, everything goes back as it was: the new values leave first, so the old ones always fit */
  try { for (const [k, v] of ok) localStorage.setItem(k, v); } catch { for (const [k] of before) localStorage.removeItem(k); for (const [k, v] of before) if (v != null) try { localStorage.setItem(k, v); } catch {} return -1; } return ok.length;
}
function pickBackup(){
  const i = document.createElement("input"); i.type = "file"; i.accept = ".json,application/json"; i.addEventListener("change", async () => { const f = i.files && i.files[0]; if (!f) return; const n = f.size < 4e6 ? loadBackup(await f.text()) : 0; if (n === -1) { toast("There isn't enough space on this device to load it"); return; } if (!n) { toast("That isn't a Rift data file"); return; } toast("Loaded. Opening Rift with your data."); setTimeout(() => location.reload(), 900); }); i.click();
}
/* builds a single file: this page's own source with the data and icons written into it */
async function saveOffline(){
  const btn = document.querySelector("[data-offline]"); if (!DL || !btn || btn.disabled) return; btn.disabled = true; const say = t => { btn.textContent = t; };
  try {
    say("Collecting champions…");
    const json = {}, files = {}, b64 = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
    for (const f of ["champions.json", "builds.json", "stats.json", "kits.json", "lessons.json", "changes.json", "moves.json", "reader.json", "assets/meta.json"]) json[f] = await fetch(f).then(r => { if (!r.ok) throw 0; return r.json(); });
    say("Collecting icons…");
    for (const s of Object.values(A.sprites)) files[s.file] = await fetch("assets/" + s.file).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b64);
    for (const id of favs) if (A.splashSet.has(id)) files[`splash/${id}.webp`] = await fetch(`assets/splash/${encodeURIComponent(id)}.webp`).then(r => r.blob()).then(b64).catch(() => undefined);
    say("Writing the file…");
    const head = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Rift (offline, patch ${META.patch})</title><style>body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>${PAGE.css}</head><body>${PAGE.body}<script>window.RIFT_OFFLINE=${JSON.stringify({ json, files }).replace(/</g, "\\u003c")}<\/script><script>${PAGE.js.replace(/<\/script/g, "<\\/script")}<\/script></body></html>`;
    await DL.save({ filename: `Rift offline ${META.patch}.html`, data: new Blob([head], { type: "text/html" }) }); toast("Saved. Open the file any time, no internet needed.");
  } catch (err) { if (!(err && /cancel|declin|denied|not_granted/i.test(err.code || ""))) toast("Couldn't save the offline copy here. Try again in a moment."); }
  renderInfo();
}

/* ===== Reminders while the game clock runs: the next dragon or Baron, and enemy Flashes coming back ===== */
const reminded = new Set();
function remind(){
  const x = objSoon(), t = gameSecs();
  if (x && x.s <= 60 && x.s > 5) { const k = x.l + Math.round((Date.now() / 1000 + x.s) / 45); if (!reminded.has(k) && !reminded.has(x.l + (Math.round((Date.now() / 1000 + x.s) / 45) - 1))) { reminded.add(k); toast(`${x.l} in about ${Math.round(x.s / 10) * 10 || 5} seconds. A ward nearby shows who is coming.`, true); buzz(); } }
  for (const [k, tm] of Object.entries(timers)) { const left = (tm.end - Date.now()) / 1000, id = k + tm.end; if (/:Flash$/.test(k) && left <= 0 && left > -20 && !reminded.has(id)) { reminded.add(id); toast(`${tm.label} is back up`, true); buzz(); } }
}
const buzz = () => { try { navigator.vibrate && navigator.vibrate(150); } catch {} };
/* ===== The look of the combo replay =====
   combo.js decides who moves where and when, and this file paints it. Everything here is Rift's own drawing: 88 small shapes, 30 materials (how a trail, a burst
   and a mark on the ground behave) and one line per champion that picks its colors, its material and what each key throws. An ability's animation is its shape
   (bolt, beam, zone, dash...) dressed in its champion's theme, so a new champion needs only a line in THEMES.
   Nothing remembers the last frame: draw(t) works every particle out from the time and a fixed seed, so dragging the slider backwards looks right. */
const CFX = (() => {
  const TAU = Math.PI * 2, cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, k) => a + (b - a) * k, outC = k => 1 - (1 - k) ** 3, inC = k => k * k * k, io = k => k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2, over = k => { const q = k - 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; }, rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const hex = s => [0, 2, 4].map(i => parseInt(s.slice(i, i + 2), 16)), mix = (a, b, k) => [0, 1, 2].map(i => Math.round(lerp(a[i], b[i], k))), rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`, WH = [255, 255, 255], DK = [3, 8, 18], GOLD = [233, 210, 155], TEAL = [127, 245, 234];

  /* ----- shapes: drawn in a 100-unit box, pointing right. [outline, inner lines, flags: u stays upright, r spins, h see-through, s lines only] ----- */
  const GL = {
    orb: ["M34 0A34 34 0 1 1-34 0A34 34 0 1 1 34 0Z", "M-20 8C-10 26 22 22 22-2C22-20-6-22-8-6C-9 4 8 8 8-3", "r"], comet: ["M50 0C34-15 14-17-4-11L-32-24L-18-6L-50 0L-18 6L-32 24L-4 11C14 17 34 15 50 0Z", "M34 0C20-6 6-6-8 0C6 6 20 6 34 0Z"],
    flame: ["M46 0C30-22 8-26-8-22C-2-14-14-10-46-20C-34-10-40-6-48 0C-40 6-34 10-46 20C-14 10-2 14-8 22C8 26 30 22 46 0Z", "M28 0C14-9 2-9-10 0C2 9 14 9 28 0Z"], tongue: ["M0 48C-30 40-28 8-12-6C-10 4-4 4-4-4C-6-22 4-36 12-48C12-28 30-14 28 14C28 36 16 48 0 48Z", "M2 42C-12 34-8 18 2 8C4 16 16 20 12 34Z", "u"],
    heart: ["M0 36C-46 6-42-30-18-32C-6-32 0-22 0-16C0-22 6-32 18-32C42-30 46 6 0 36Z", "M-26-10C-27-20-20-24-14-23", "u"], arrow: ["M50 0L20-13L26-4L-30-3L-44-14L-38-2L-48 0L-38 2L-44 14L-30 3L26 4L20 13Z", "M42 0H-34"],
    bullet: ["M48 0C38-10 20-12 0-11L-40-4L-48 0L-40 4L0 11C20 12 38 10 48 0Z", "M34 0H-20"], rocket: ["M48 0C38-15 22-18 4-17L-22-16L-40-32L-33-9L-42 0L-33 9L-40 32L-22 16L4 17C22 18 38 15 48 0Z", "M8-17V17M18-7L28 3M28-7L18 3M-22-16V16"], shell: ["M36 0A32 23 0 0 1 4 21L-28 19V-19L4-21A32 23 0 0 1 36 0Z", "M-14-19V19M4-20V20"],
    shard: ["M50 0L14-18L-30-10L-48 0L-30 10L14 18Z", "M50 0L-10-2L14-18M-10-2L-48 0M-10-2L14 18"], crystal: ["M-14 46L-22-8L0-50L20-12L15 46Z", "M0-50L3 46M-22-8L2 2L20-12", "u"], pillar: ["M-22 46L-26-18L-8-46L16-38L26-12L20 46Z", "M-8-46L-2-10L-26-18M-2-10L26-12M-2-10L-6 46", "u"], bramble: ["M-10 48C-24 10-8-14 10-50C12-20 22 12 12 48Z", "M-10 12L-26 2M13 2L28-10M-6-12L-18-22M0 44C-4 14 2-8 9-34", "u"],
    dagger: ["M50 0L-2-10L-6-20L-13-20L-13-5L-44-4V4L-13 5V20L-6 20L-2 10Z", "M42 0H-4"], sword: ["M50 0L38-11L-12-10L-14-24L-23-24L-23-5L-48-5V5L-23 5V24L-14 24L-12 10L38 11Z", "M42 0H-10"], needle: ["M50 0L4-5L-40-4L-48 0L-40 4L4 5Z", "M40 0H-30"], spear: ["M50 0L20-14L10-3L-48-2.5V2.5L10 3L20 14Z", "M44 0H14"], staff: ["M44-6H-44C-50-6-50 6-44 6H44C50 6 50-6 44-6Z", "M34-6V6M28-6V6M-34-6V6M-28-6V6"],
    axe: ["M-48-4L6-4L2-34C26-38 46-20 46 0C46 20 26 38 2 34L6 4L-48 4Z", "M38-15C43-5 43 5 38 15M6-4V4"], cleaver: ["M-48-5H-8V-28H40C47-10 47 10 40 28H-8V5H-48Z", "M36-20C40-6 40 6 36 20M2-18a4 4 0 1 0 .1 0", "r"], hammer: ["M-48-4H4V-30H42V30H4V4H-48Z", "M14-30V30M32-30V30"], scythe: ["M-46 38L14-24C-8-30-26-24-36-10C-28-40 12-52 46-26L37-17L23-21L-38 46Z", "M-28-20C-8-36 18-38 38-24", "r"],
    glaive: ["M0-48C11-30 11-16 8-8C16-11 30-11 48 0C30 11 16 11 8 8C11 16 11 30 0 48C-11 30-11 16-8 8C-16 11-30 11-48 0C-30-11-16-11-8-8C-11-16-11-30 0-48Z", "M7 0A7 7 0 1 1-7 0A7 7 0 1 1 7 0", "r"], boomer: ["M42-34C10-30-22-16-44 0C-22 16 10 30 42 34C22 20 6 8 2 0C6-8 22-20 42-34Z", "M20-24C-4-16-22-8-34 0C-22 8-4 16 20 24", "r"], shuriken: ["M6-8C2-30 16-42 34-44C22-32 22-18 16-4C36-4 44 16 36 36C32 20 22 8 8 10C-8 26-34 22-44 6C-26 8-12 4-8-6Z", "M4 0A4 4 0 1 1-4 0A4 4 0 1 1 4 0", "r"],
    feather: ["M50 0C30-17-6-19-34-6L-48 0L-34 6C-6 19 30 17 50 0Z", "M44 0H-46M12 0L-2-12M-6 0L-20-9M12 0L-2 12M-6 0L-20 9"], card: ["M-24-34H24V34H-24Z", "M0-18L13 0L0 18L-13 0ZM-17-27V-19M17 27V19", "r"], note: ["M-6-38L28-30V-16L4-22V18A15 12 0 1 1-6 9Z", "", "u"], star: ["M0-46L12-14L46-12L19 10L28 44L0 24L-28 44L-19 10L-46-12L-12-14Z", "", "r"], spark: ["M0-48L8-8L48 0L8 8L0 48L-8 8L-48 0L-8-8Z", "", "r"],
    crescent: ["M-2-50C54-28 54 28-2 50C26 20 26-20-2-50Z", "M28-20C35-7 35 7 28 20"], moon: ["M14-44A44 44 0 1 0 14 44A36 36 0 1 1 14-44Z", "M-24-24C-34-8-34 8-24 24", "r"], fist: ["M-46-16H-16L-8-26H28C41-26 47-17 47-6V8C47 21 38 27 26 27H-6L-16 16H-46Z", "M10-26V0M27-26V0M-8-2H47M-34-16V16"], claw: ["M48-22C20-34-14-31-46-14C-14-20 16-18 48-22ZM52 2C22-10-14-10-50 2C-14 4 20 6 52 2ZM48 26C20 12-12 12-42 22C-12 24 18 28 48 26Z", ""], fang: ["M-20-44C8-32 24-4 18 46C-4 24-24-4-20-44Z", "M-8-28C4-14 10 8 10 26", "u"],
    shark: ["M48 8C36-6 22-10 8-12C4-26-8-36-20-38C-14-26-16-16-20-10C-30-8-36-14-46-22C-42-8-42 2-46 16C-36 10-30 8-22 10C0 21 30 21 48 8Z", "M32 1a2 2 0 1 0 .1 0M14 17L22 8L28 14L34 8"], harpoon: ["M50 0L22-18L28-5L-46-4V4L28 5L22 18Z", "M10-5L-2-16M10 5L-2 16"], trident: ["M50-18L20-15L18-4L-48-3V3L18 4L20 15L50 18L30 8L50 0L30-8Z", "M12 0H-40"], hook: ["M-48-4H8C2-26 18-40 34-32C52-22 50 8 32 18C22 23 12 18 8 10L18 4C26 10 36 0 34-12C32-22 18-22 20 4H-48Z", ""], anchor: ["M-46-5H14V-36C32-31 47-16 49 0C47 16 32 31 14 36V5H-46Z", "M24-20C33-12 35 12 24 20M-34-14V14"],
    zap: ["M50-4L8-18L14-5L-20-18L-10-2L-50 5L-4 16L-10 5L26 16L16 2Z", ""], bubble: ["M38 0A38 38 0 1 1-38 0A38 38 0 1 1 38 0Z", "M-24-12A28 28 0 0 1-6-27M20 18a4 4 0 1 0 .1 0", "hr"], drop: ["M-50 0C-24-6-4-25 18-25A25 25 0 0 1 18 25C-4 25-24 6-50 0Z", "M28-12C36-6 36 4 30 11"], wave: ["M-48 42C-42 0-10-44 32-36C14-30 14-14 30-6C10-8 6 16 44 42Z", "M-30 32C-22 4-6-16 12-24M-8 34C-6 16 0 4 8-4", "u"], rock: ["M40-10L24-34L-10-38L-38-18L-42 14L-18 36L18 34L42 12Z", "M24-34L6-8L40-10M6-8L-38-18M6-8L-2 36", "r"],
    barrel: ["M-20-38C-6-42 6-42 20-38C32-14 32 14 20 38C6 42-6 42-20 38C-32 14-32-14-20-38Z", "M-27-18C-8-14 8-14 27-18M-27 18C-8 22 8 22 27 18M0-40V40", "u"], bomb: ["M-4-24H12V-16C30-8 36 10 28 26C16 46-16 46-30 28C-42 8-28-12-4-16Z", "M4-24C6-38 18-36 22-46M-18 8C-18-2-12-6-6-6", "u"], net: ["M-34-38L34-38L46 0L34 38L-34 38L-46 0Z", "M-41-13H41M-41 13H41M-13-38V38M13-38V38", "hr"], web: ["M0-44L38-22V22L0 44L-38 22V-22Z", "M0-44V44M-38-22L38 22M-38 22L38-22M0-24L21-12V12L0 24L-21 12V-12Z", "hr"], trap: ["M-46 8L-36-18L-26 2L-14-24L-4 2L6-24L16 2L28-20L34 2L46-10V22H-46Z", "M-42 12H42", "u"],
    flower: ["M0-12C-18-46 18-46 0-12C28-38 46-10 11-4C44 8 26 38 7 10C16 44-16 44-7 10C-26 38-44 8-11-4C-46-10-28-38 0-12Z", "M6 0A6 6 0 1 1-6 0A6 6 0 1 1 6 0", "r"], leaf: ["M48 0C26-28-18-28-48 0C-18 28 26 28 48 0Z", "M40 0H-46M12 0L-4-15M12 0L-4 15"], petal: ["M44 0C30-26-14-24-44 0C-20 12 24 16 44 0Z", "M30-3C10-11-10-9-28-1"], ball: ["M36 0A36 36 0 1 1-36 0A36 36 0 1 1 36 0Z", "M-36 0H36M0-36C18-16 18 16 0 36C-18 16-18-16 0-36M-26-24C-10-16 10-16 26-24M-26 24C-10 16 10 16 26 24", "r"], rune: ["M0-46L40-23V23L0 46L-40 23V-23Z", "M0-26L22 13H-22ZM0 26L-22-13H22Z", "hr"], eye: ["M48 0C26-32-26-32-48 0C-26 32 26 32 48 0Z", "M16 0A16 16 0 1 1-16 0A16 16 0 1 1 16 0M0-11V11"],
    hole: ["M40 0A40 40 0 1 1-40 0A40 40 0 1 1 40 0Z", "M26 0A26 26 0 0 1-10 24M-26 0A26 26 0 0 1 10-24M14 0A14 14 0 1 1-14 0A14 14 0 1 1 14 0", "hr"], soul: ["M46-2C44-26 14-34-4-23C-18-14-30-20-50-30C-36-14-42-6-52 2C-34 0-30 8-44 24C-22 14-8 23 8 23C32 23 46 15 46-2Z", "M27-9a4 5 0 1 0 .1 0M11-9a4 5 0 1 0 .1 0"], raven: ["M50 0C38-9 24-9 14-7C4-28-14-42-38-44C-26-26-22-14-18-4L-48-8L-34 3L-48 14L-16 8C-6 21 8 27 22 25C16 17 18 10 24 6C36 9 44 6 50 0Z", "M6-6C-2-18-12-28-24-34"], wings: ["M0 12C-12-8-30-24-52-22C-42-10-40 4-44 18C-32 10-24 12-18 24C-10 19-4 20 0 38C4 20 10 19 18 24C24 12 32 10 44 18C40 4 42-10 52-22C30-24 12-8 0 12Z", "M-4 14C-16 0-28-10-42-14M4 14C16 0 28-10 42-14", "u"], bug: ["M44 0C34-12 14-14 0-10C-10-36-38-38-36-20C-34-10-22-4-14-2L-46 0L-14 2C-22 4-34 10-36 20C-38 38-10 36 0 10C14 14 34 12 44 0Z", "M34 0H0"], spider: ["M0-18A15 18 0 1 1 0 18A15 18 0 1 1 0-18Z", "M-11-9L-30-28L-42-10M11-9L30-28L42-10M-13 0L-34-6L-46 12M13 0L34-6L46 12M-11 9L-28 20L-34 40M11 9L28 20L34 40", "u"],
    lantern: ["M-16-26L-8-40H8L16-26L24 20L10 36H-10L-24 20Z", "M-9-18V22M9-18V22M0-14C-8 0 8 6 0 18", "u"], box: ["M-28-10H28V34H-28ZM-34-22H34V-10H-34Z", "M0-22V34M-14 12L0 0L14 12M0-22C-6-40-24-34-12-22M0-22C6-40 24-34 12-22", "u"], shroom: ["M-40 4C-40-42 40-42 40 4ZM-12 4H12L17 36H-17Z", "M-18-12a6 5 0 1 0 .1 0M12-20a7 6 0 1 0 .1 0M24-4a4 3 0 1 0 .1 0", "u"], turret: ["M-26 36L-16 4H-28V-18H10V-12H46V0H10V6L24 36Z", "M-8 4V36M-20-8H4M38-12V0", "u"], guard: ["M-13 46L-17 2L-8-8L-12-28L0-46L12-28L8-8L17 2L13 46Z", "M26-46V46M-8-8H8M-6-26H6M-17 2H17", "u"], chomper: ["M36-24A42 38 0 1 0 36 24L26 8L18 16L10 4L0 0L10-4L18-16L26-8Z", "M-8-18a5 5 0 1 0 .1 0", "u"], bear: ["M-32-20A13 13 0 1 1-13-36C-4-39 4-39 13-36A13 13 0 1 1 32-20C44 12 28 42 0 42C-28 42-44 12-32-20Z", "M-14-6L-8-2M14-6L8-2M-10 14C-4 20 4 20 10 14M0 8V17", "u"], flag: ["M-6 50V-48H1L42-32L1-14V50Z", "M6-40V-20M20-34V-26", "u"],
    shield: ["M0-46L38-31C38 10 23 35 0 48C-23 35-38 10-38-31Z", "M0-32V34M-27-10H27", "u"], horn: ["M50-24C44 10 6 32-46 24C-10 14 16 0 24-32Z", "M38-14C28 8 6 20-20 22"], paw: ["M0 4C20 4 30 22 21 34C12 43-12 43-21 34C-30 22-20 4 0 4ZM-26-14A9 13 0 1 1-26 12A9 13 0 1 1-26-14ZM26-14A9 13 0 1 1 26 12A9 13 0 1 1 26-14ZM-10-38A9 13 0 1 1-10-12A9 13 0 1 1-10-38ZM10-38A9 13 0 1 1 10-12A9 13 0 1 1 10-38Z", "", "u"], bone: ["M-34-12C-48-22-52-3-43 0C-52 3-48 22-34 12L34 12C48 22 52 3 43 0C52-3 48-22 34-12Z", "M-24 0H24", "r"], link: ["M-26-16H26A16 16 0 0 1 26 16H-26A16 16 0 0 1-26-16ZM-24-6H24A6 6 0 0 1 24 6H-24A6 6 0 0 1-24-6Z", ""], scissors: ["M50-9L4-3L-14-20A13 13 0 1 0-28-7L-10 0L-28 7A13 13 0 1 0-14 20L4 3L50 9L12 0Z", "M-1 0a2 2 0 1 0 .1 0"], blot: ["M40 4C46-20 22-22 16-34C4-46-16-36-20-24C-40-24-48-4-34 6C-44 22-24 38-10 28C2 44 26 38 26 24C34 22 40 14 40 4Z", "M-14-12C-4-20 10-14 14-6", "r"], page: ["M-30-38H16L30-24V38H-30Z", "M-18-16H16M-18 0H18M-18 16H6M16-38V-24H30", "r"], chime: ["M-26 24C-22 14-22 8-20-6C-18-24-8-32 0-32C8-32 18-24 20-6C22 8 22 14 26 24Z", "M-8 32A8 6 0 0 0 8 32M0-32V-42M-14 12H14", "u"], crown: ["M-40 28L-46-22L-20 2L0-38L20 2L46-22L40 28Z", "M-34 18H34", "u"],
    smoke: ["M-34 20C-52 10-44-14-26-12C-24-32 4-36 10-20C28-30 44-10 34 2C46 14 32 30 18 24C8 36-14 34-18 24C-24 28-30 26-34 20Z", "M-14-4C-8-12 4-10 4 0", "u"], tentacle: ["M-12 48C-32 20-20-10 4-20C22-28 14-44-4-40C18-58 44-34 27-11C14 5 4 16 16 48Z", "M-2 40C-14 18-4 2 12-10M-14 20a3 3 0 1 0 .1 0M-10 4a3 3 0 1 0 .1 0", "u"], tornado: ["M-44-42H44C34-28 24-30 28-20C32-10 12-8 16 4C20 14 4 16 6 26C8 34 0 40-4 48C-8 34-16 32-14 20C-12 8-26 8-24-6C-22-18-36-20-44-42Z", "M-32-30C-10-24 14-24 34-30M-24-8C-10-4 8-4 22-10M-14 18C-6 21 2 21 10 16", "u"], clock: ["M42 0A42 42 0 1 1-42 0A42 42 0 1 1 42 0Z", "M0-26V0L18 10M0-38V-33M38 0H33M0 38V33M-38 0H-33", "h"], sun: ["M20 0A20 20 0 1 1-20 0A20 20 0 1 1 20 0ZM0-50L6-27H-6ZM0 50L6 27H-6ZM50 0L27-6V6ZM-50 0L-27-6V6ZM35-35L23-15L15-23ZM-35-35L-15-23L-23-15ZM35 35L15 23L23 15ZM-35 35L-23 15L-15 23Z", "M10 0A10 10 0 1 1-10 0A10 10 0 1 1 10 0", "r"], snow: ["M0-48V48M-42-24L42 24M-42 24L42-24M-12-40L0-28L12-40M-12 40L0 28L12 40M-42-8L-24-14L-28-32M42 8L24 14L28 32M-42 8L-24 14L-28 32M42-8L24-14L28-32", "", "sr"], gear: ["M-8-46H8L11-33L20-29L32-36L43-25L36-13L40-4V4L36 13L43 25L32 36L20 29L11 33L8 46H-8L-11 33L-20 29L-32 36L-43 25L-36 13L-40 4V-4L-36-13L-43-25L-32-36L-20-29L-11-33Z", "M15 0A15 15 0 1 1-15 0A15 15 0 1 1 15 0", "r"], band: ["M36 0A36 36 0 1 1-36 0A36 36 0 1 1 36 0Z", "M26-6C16-28-20-26-24 0C-26 20 10 26 16 4C18-10-6-14-10 0M-34 14L-50 26M-28 22L-40 38", "r"]
  };
  const flag = (n, f) => ((GL[n] || [])[2] || "").includes(f);

  /* ----- pictures made once and reused ----- */
  const box = new Map(); /* kept small, the oldest goes first, so looking at every champion doesn't fill the memory */
  const made = (key, w, f) => { let c = box.get(key); if (c) return c; c = document.createElement("canvas"); c.width = c.height = w; f(c.getContext("2d"), w); box.set(key, c); if (box.size > 110) box.delete(box.keys().next().value); return c; };
  const glow = c => made("g" + c, 64, x => { const r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, rgb(mix(c, WH, .75), 1)); r.addColorStop(.2, rgb(mix(c, WH, .3), .75)); r.addColorStop(.5, rgb(c, .26)); r.addColorStop(1, rgb(c, 0)); x.fillStyle = r; x.fillRect(0, 0, 64, 64); });
  const smoke = c => made("s" + c, 96, x => { for (let i = 0; i < 9; i++) { const a = i * .7, d = i ? 16 + rnd(i) * 8 : 0, q = 20 + rnd(i + 5) * 9, X = 48 + Math.cos(a) * d, Y = 48 + Math.sin(a) * d, r = x.createRadialGradient(X - 4, Y - 5, 0, X, Y, q); r.addColorStop(0, rgb(mix(c, WH, .12), .4)); r.addColorStop(.6, rgb(c, .22)); r.addColorStop(1, rgb(c, 0)); x.fillStyle = r; x.fillRect(0, 0, 96, 96); } });
  /* one shape in two colors: a dark body with a soft light around it, a lit top edge and bright lines inside */
  const glyph = (n, a, b, w = 168) => made(n + w + a + b, w, x => { const G = GL[n] || GL.spark, f = G[2] || "", S = new Path2D(G[0]), k = w / 128; x.translate(w / 2, w / 2); x.scale(k, k); x.lineJoin = x.lineCap = "round"; x.shadowColor = rgb(a, .95); x.shadowBlur = 13 * k;
    if (f.includes("s")) { x.strokeStyle = rgb(a); x.lineWidth = 8; x.stroke(S); x.shadowBlur = 0; x.strokeStyle = rgb(mix(a, WH, .8)); x.lineWidth = 3.4; x.stroke(S); return; }
    const hol = f.includes("h"), l = x.createLinearGradient(-26, -42, 26, 42); x.fillStyle = rgb(mix(a, DK, .55), hol ? .4 : 1); x.fill(S, "evenodd"); x.shadowBlur = 0; l.addColorStop(0, rgb(mix(a, WH, .72))); l.addColorStop(.36, rgb(a)); l.addColorStop(1, rgb(mix(b, DK, .3))); x.globalAlpha = hol ? .38 : 1; x.fillStyle = l; x.fill(S, "evenodd"); x.globalAlpha = 1; x.strokeStyle = rgb(mix(a, WH, .82)); x.lineWidth = w < 80 ? 4 : 2.8; x.stroke(S); if (G[1]) { x.strokeStyle = rgb(mix(b, WH, .62), .95); x.lineWidth = w < 80 ? 4 : 3; x.stroke(new Path2D(G[1])); } });

  /* marks on the ground, seen from above and tipped over when drawn */
  const ngon = (x, n, r, a = 0) => { x.beginPath(); for (let i = 0; i <= n; i++) { const q = a + i / n * TAU; x[i ? "lineTo" : "moveTo"](Math.cos(q) * r, Math.sin(q) * r); } }, ray = (x, a, r0, r1) => { x.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); x.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); };
  const FLOOR = {
    rune(x){ ngon(x, 48, 118); x.stroke(); ngon(x, 48, 104); x.stroke(); ngon(x, 3, 104, .3); x.stroke(); ngon(x, 3, 104, .3 + Math.PI); x.stroke(); ngon(x, 48, 40); x.stroke(); x.beginPath(); for (let i = 0; i < 24; i++) ray(x, i / 24 * TAU, 104, i % 2 ? 110 : 118); x.stroke(); },
    hex(x){ ngon(x, 6, 118); x.stroke(); ngon(x, 6, 98); x.stroke(); ngon(x, 6, 52, .52); x.stroke(); x.beginPath(); for (let i = 0; i < 6; i++) { ray(x, i / 6 * TAU, 98, 118); ray(x, i / 6 * TAU + .52, 52, 85); } x.stroke(); for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(Math.cos(i / 6 * TAU) * 74, Math.sin(i / 6 * TAU) * 74, 5, 0, 7); x.fill(); } },
    sun(x){ ngon(x, 48, 118); x.stroke(); ngon(x, 48, 58); x.stroke(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = i % 2 ? 90 : 112; x.beginPath(); x.moveTo(Math.cos(a - .1) * 62, Math.sin(a - .1) * 62); x.lineTo(Math.cos(a) * r, Math.sin(a) * r); x.lineTo(Math.cos(a + .1) * 62, Math.sin(a + .1) * 62); x.fill(); } ngon(x, 48, 34); x.stroke(); },
    snow(x){ ngon(x, 12, 118); x.stroke(); x.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; ray(x, a, 0, 112); for (const d of [44, 72, 94]) for (const s of [-1, 1]) { x.moveTo(Math.cos(a) * d, Math.sin(a) * d); x.lineTo(Math.cos(a + s * .28) * (d + 20), Math.sin(a + s * .28) * (d + 20)); } } x.stroke(); ngon(x, 6, 30); x.stroke(); },
    crack(x){ x.beginPath(); for (let i = 0; i < 11; i++) { let a = i / 11 * TAU + rnd(i) * .3, r = 10; x.moveTo(Math.cos(a) * r, Math.sin(a) * r); for (let j = 0; j < 5; j++) { a += (rnd(i * 7 + j) - .5) * .42; r += 14 + rnd(i * 3 + j) * 12; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); if (j === 2) { x.lineTo(Math.cos(a + .28) * (r + 18), Math.sin(a + .28) * (r + 18)); x.moveTo(Math.cos(a) * r, Math.sin(a) * r); } } } x.stroke(); },
    scorch(x){ x.globalAlpha = .8; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, r = 70 + rnd(i) * 48; x.beginPath(); x.moveTo(Math.cos(a - .12) * 40, Math.sin(a - .12) * 40); x.lineTo(Math.cos(a) * r, Math.sin(a) * r); x.lineTo(Math.cos(a + .12) * 40, Math.sin(a + .12) * 40); x.fill(); } x.globalAlpha = 1; ngon(x, 48, 116); x.stroke(); },
    pool(x){ for (const [r, a] of [[112, .28], [84, .34], [48, .4]]) { x.globalAlpha = a; x.beginPath(); for (let i = 0; i <= 40; i++) { const q = i / 40 * TAU, d = r * (1 + Math.sin(q * 5 + r) * .06 + Math.sin(q * 3) * .05); x[i ? "lineTo" : "moveTo"](Math.cos(q) * d, Math.sin(q) * d); } x.fill(); x.globalAlpha = 1; x.stroke(); } },
    vine(x){ ngon(x, 48, 116); x.stroke(); for (let i = 0; i < 6; i++) { x.save(); x.rotate(i / 6 * TAU); x.beginPath(); x.moveTo(10, 0); x.bezierCurveTo(40, -40, 70, 34, 108, -6); x.stroke(); for (const [a, b] of [[40, -10], [66, 8], [90, -4]]) { x.beginPath(); x.ellipse(a, b, 13, 6, a, 0, 7); x.fill(); } x.restore(); } },
    shade(x){ for (let i = 0; i < 9; i++) { x.save(); x.rotate(i / 9 * TAU); x.beginPath(); x.moveTo(30, 0); x.quadraticCurveTo(84, 14, 116, -34); x.quadraticCurveTo(80, -10, 34, -20); x.fill(); x.restore(); } ngon(x, 48, 30); x.stroke(); },
    clock(x){ ngon(x, 48, 118); x.stroke(); ngon(x, 48, 92); x.stroke(); x.beginPath(); for (let i = 0; i < 60; i++) ray(x, i / 60 * TAU, i % 5 ? 110 : 96, 118); x.stroke(); x.beginPath(); ray(x, -1.2, -16, 70); ray(x, .5, -10, 46); x.stroke(); ngon(x, 24, 10); x.fill(); },
    gear(x){ x.beginPath(); for (let i = 0; i <= 48; i++) { const r = i % 4 < 2 ? 118 : 100, a = i / 48 * TAU; x[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } x.stroke(); ngon(x, 48, 78); x.stroke(); x.beginPath(); for (let i = 0; i < 6; i++) ray(x, i / 6 * TAU, 26, 78); x.stroke(); ngon(x, 48, 26); x.stroke(); },
    star(x){ ngon(x, 48, 116); x.stroke(); x.beginPath(); for (let i = 0; i <= 8; i++) { const a = i * 3 / 8 * TAU; x[i ? "lineTo" : "moveTo"](Math.cos(a) * 112, Math.sin(a) * 112); } x.stroke(); for (let i = 0; i < 18; i++) { const a = rnd(i) * TAU, d = 20 + rnd(i + 9) * 84; x.beginPath(); x.arc(Math.cos(a) * d, Math.sin(a) * d, 1.5 + rnd(i + 4) * 3.5, 0, 7); x.fill(); } },
    sound(x){ for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(0, 0, 28 + j * 22, i / 4 * TAU + j * .35, i / 4 * TAU + j * .35 + 1.05); x.stroke(); } },
    wind(x){ for (let i = 0; i < 5; i++) { x.beginPath(); for (let j = 0; j <= 20; j++) { const k = j / 20, a = i / 5 * TAU + k * 2.4, r = 16 + k * 102; x[j ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } x.stroke(); } },
    web(x){ for (let j = 1; j < 5; j++) { ngon(x, 8, j * 29); x.stroke(); } x.beginPath(); for (let i = 0; i < 8; i++) ray(x, i / 8 * TAU, 0, 118); x.stroke(); },
    bloom(x){ for (const [n, r, w] of [[8, 74, 40], [6, 40, 24]]) for (let i = 0; i < n; i++) { x.save(); x.rotate(i / n * TAU + r); x.beginPath(); x.ellipse(r, 0, w, w * .42, 0, 0, 7); x.stroke(); x.globalAlpha = .3; x.fill(); x.globalAlpha = 1; x.restore(); } ngon(x, 48, 12); x.fill(); },
    void(x){ ngon(x, 48, 116); x.stroke(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; x.beginPath(); x.moveTo(Math.cos(a - .16) * 114, Math.sin(a - .16) * 114); x.quadraticCurveTo(Math.cos(a) * 80, Math.sin(a) * 80, Math.cos(a + .22) * 62, Math.sin(a + .22) * 62); x.quadraticCurveTo(Math.cos(a + .1) * 90, Math.sin(a + .1) * 90, Math.cos(a + .16) * 114, Math.sin(a + .16) * 114); x.fill(); } x.beginPath(); x.ellipse(0, 0, 44, 24, 0, 0, 7); x.stroke(); ngon(x, 24, 13); x.fill(); },
    ink(x){ for (let i = 0; i < 16; i++) { const a = rnd(i) * TAU, d = rnd(i + 3) * 78, r = 10 + rnd(i + 6) * 30; x.globalAlpha = .4; x.beginPath(); x.arc(Math.cos(a) * d, Math.sin(a) * d, r, 0, 7); x.fill(); } x.globalAlpha = 1; x.lineWidth = 7; x.beginPath(); x.arc(0, 0, 104, .4, 5.7); x.stroke(); }
  };
  const flat = (n, c) => made("f" + n + c, 256, x => { x.translate(128, 128); x.strokeStyle = x.fillStyle = rgb(mix(c, WH, .28)); x.lineWidth = 3; x.lineCap = x.lineJoin = "round"; x.shadowColor = rgb(c); x.shadowBlur = 8; (FLOOR[n] || FLOOR.rune)(x); });

  /* ----- materials: [small bit, trail, burst, mark on the ground, how bits fall (+ down, - up), what stands up out of the ground] ----- */
  const MATS = { frost: ["shard", "crumb", "spike", "snow", .5, "crystal"], fire: ["tongue", "wisp", "fire", "scorch", -.7, "tongue"], spirit: ["flame", "braid", "swirl", "rune", -.4, "tongue"], light: ["spark", "silk", "ray", "sun", -.15, "crystal"], void: ["shard", "tend", "spike", "void", -.2, "tentacle"], water: ["drop", "flow", "splash", "pool", 1.1, "wave"], shadow: ["smoke", "smoke", "cut", "shade", -.2, "bramble"], blood: ["drop", "flow", "splash", "pool", 1, "bramble"], thorn: ["leaf", "vine", "spike", "vine", .4, "bramble"], petal: ["petal", "bits", "whirl", "bloom", .15, "bramble"], plume: ["feather", "bits", "whirl", "shade", .2, "feather"], wind: ["crescent", "helix", "swirl", "wind", -.1, "tornado"], steel: ["needle", "silk", "cut", "crack", .5, "pillar"], gun: ["bullet", "tracer", "boom", "scorch", .7, "tongue"], bomb: ["rock", "smoke", "boom", "scorch", .8, "tongue"], volt: ["zap", "zap", "arc", "hex", 0, "crystal"], sound: ["note", "staff", "ring", "sound", -.35, "note"], tech: ["gear", "crumb", "cog", "gear", .3, "pillar"], sand: ["rock", "smoke", "dust", "sun", .6, "pillar"], stone: ["rock", "smoke", "dust", "crack", 1, "pillar"], arcane: ["rune", "braid", "stars", "rune", -.1, "crystal"], poison: ["bubble", "flow", "splash", "pool", -.3, "bramble"], soul: ["soul", "wisp", "swirl", "shade", -.55, "tongue"], star: ["star", "stars", "stars", "star", 0, "crystal"], time: ["clock", "crumb", "dial", "clock", 0, "pillar"], ink: ["blot", "ink", "ink", "ink", .5, "tentacle"], beast: ["fang", "silk", "claw", "crack", .5, "fang"], pixie: ["spark", "bits", "whirl", "bloom", -.25, "flower"], chain: ["link", "chain", "cut", "crack", .7, "pillar"], web: ["spider", "silk", "ring", "web", .2, "bramble"] };

  /* ----- champions: main color, second color, material, then what each key looks like (shape, and its own material or color when it differs). A is the basic attack ----- */
  const THEMES = {}; `Aatrox E5364B FF9A5C blood|A sword|Q sword steel|W hook chain|E horn|R wings
Ahri 6FC3FF FF7EC4 spirit|A flame|Q orb|W flame|E heart petal FF7EC4|R flame B58CFF
Akali 3FE0A0 8FF0D0 shadow|A scythe|Q dagger|W smoke|E shuriken|R scythe
Akshan F2C14E 5FD0C0 gun|A bullet|Q boomer light|W smoke shadow|E hook|R bullet
Alistar B77BFF E9D29B stone|A fist|Q fist|W horn|E fist|R horn
Ambessa E8533F FFC46B steel|A axe|Q axe|W shield|E axe|R sword blood
Amumu 9BE08A F2D98A chain|A fist|Q band|W drop water 7FC8FF|E fist|R band
Anivia 7FDBFF E8FBFF frost|A shard|Q orb|W crystal|E shard|R snow
Annie FF7A2E FFD25A fire|A flame|Q flame|W flame|E shield|R bear
Aphelios A9B8FF FF6FB0 star|A bullet light|Q moon|W moon|E moon|R moon
Ashe 7FDCFF DDF6FF frost|A arrow|Q arrow|W arrow|E raven wind|R arrow
AurelionSol 7A8FFF F3B7FF star|A star|Q star|W wings|E hole void|R star
Aurora 9FE3FF C79BFF spirit|A spark|Q rune|W paw|E spark|R rune
Azir F4CE62 5FC8E8 sand|A spear|Q guard|W guard|E guard|R guard
Bard F6D365 5FE0D0 arcane|A chime|Q spark light|W chime|E rune|R sun light
Belveth B45DFF FF6FCB void|A claw|Q shark|W tentacle|E claw|R eye
Blitzcrank F2C340 6FDCFF volt|A fist|Q fist|W gear|E fist|R zap
Brand FF6A1F FFD04A fire|A flame|Q flame|W tongue|E flame|R flame
Braum 8FD8FF E8C27A frost|A fist|Q shard|W shield|E shield|R crystal
Briar F0405E FFB0B8 blood|A claw|Q fang|W fang|E crescent sound|R rune
Caitlyn 6FB4FF F2CF7A gun|A bullet|Q bullet|W trap tech F2CF7A|E net|R bullet FF7A5C
Camille 7FE0FF D8E6F2 steel|A dagger|Q dagger|W crescent|E hook|R rune tech
Cassiopeia 9BE04A C9A2FF poison|A fang|Q bubble|W drop|E fang|R eye stone
Chogath C45CFF 8FE86A void|A claw|Q bramble|W crescent sound|E bramble|R fang
Corki FFB03A 6FD0FF bomb|A bullet gun|Q shell|W rocket|E bullet gun|R rocket
Darius E8413A F0B25A blood|A axe|Q axe|W axe|E axe|R axe
Diana B9D4FF 9FA8FF star|A crescent light|Q moon|W orb|E moon|R moon
DrMundo A86BE8 9BE84A poison|A cleaver|Q cleaver|W zap volt|E cleaver|R bubble 9BE84A
Draven E8483A F0C46A steel|A axe|Q axe|W smoke|E axe|R axe
Ekko 4FE8D8 F0F08A time|A gear|Q gear|W clock|E clock|R clock
Elise D8406A 9BE05A web|A spider|Q fang poison|W spider bomb|E web|R spider|q fang|w spider|e web
Evelynn E05CC0 9F6BFF shadow|A claw|Q needle|W heart petal|E claw|R crescent
Ezreal 5FE3FF FFE06A arcane|A spark|Q comet|W rune FFE06A|E spark light FFE06A|R crescent light FFE06A
Fiddlesticks C0E850 E8904A shadow|A scythe|Q eye|W soul soul|E scythe|R raven plume
Fiora 7FD8FF F7A8C4 steel|A needle|Q needle|W needle|E needle|R rune petal F7A8C4
Fizz 3FD8E0 FFC05A water|A trident|Q trident|W trident|E wave|R shark
Galio F0B04A 8FD0F0 stone|A fist|Q tornado wind|W shield light|E fist|R wings light
Gangplank FF8A3A E8D29B gun|A bullet|Q bullet|W orb petal|E barrel bomb|R shell bomb
Garen 7FB4FF F2D27A steel|A sword|Q sword|W shield|E sword|R sword light F2D27A
Gnar F0A24A 6FD0E8 beast|A boomer|Q boomer|W paw|E paw|R fist stone|q rock stone|w fist stone|e paw stone|r fist stone
Gragas E8A03A F0D9A0 water|A barrel|Q barrel|W drop|E barrel stone|R barrel bomb
Graves E8603A F0C46A gun|A shell|Q shell|W smoke bomb 9AA4B8|E smoke|R shell bomb
Gwen 7FE8E0 F4F7FF spirit|A scissors|Q scissors steel|W smoke wind|E scissors|R needle steel
Hecarim 4FE0B8 9FF0FF soul|A axe|Q axe|W soul|E horn|R soul
Heimerdinger 5FD0FF F0C04A tech|A gear|Q turret|W rocket bomb|E shell volt|R gear
Hwei E86FB8 6FD0F0 ink|A blot|Q blot FF8A4A|W blot 7FE8B0|E eye 9F7BFF|R blot
Illaoi 4FE0A0 E8C25A water|A orb|Q tentacle|W tentacle|E soul soul|R tentacle
Irelia 6FB8FF F07A9A steel|A dagger|Q dagger|W dagger|E dagger|R dagger
Ivern 9BD84A F0D27A thorn|A leaf|Q leaf|W leaf|E flower petal|R flower
Janna A8E8FF F4FBFF wind|A crescent|Q tornado|W raven|E shield|R tornado
JarvanIV F0C050 E0564A steel|A spear|Q spear|W shield|E flag light|R spear stone
Jax C08AF0 F0B04A steel|A lantern|Q lantern|W lantern fire F0B04A|E lantern|R lantern
Jayce 6FC8FF F0C86A volt|A comet|Q comet|W zap|E rune tech|R hammer|q hammer|w zap|e hammer
Jhin F05A7A E8C46A petal|A bullet|Q shell|W bullet|E flower|R bullet E8C46A
Jinx FF5FA8 5FD8FF bomb|A rocket|Q rocket|W zap volt 5FD8FF|E chomper|R rocket
KSante F0883A 6FC0E8 stone|A hammer|Q hammer|W hammer|E shield|R fist
Kaisa B86CFF 6FB8FF void|A needle|Q comet|W comet|E smoke shadow|R shield
Kalista 4FE8C0 C8FFF0 soul|A spear|Q spear|W soul|E spear|R spear
Karma 5FE0B0 F07AC0 spirit|A flower|Q flame|W link|E shield|R flower petal F07AC0
Karthus 6FE08A D0FFE0 soul|A soul|Q soul|W bone|E soul|R scythe
Kassadin 8F6BFF 5FC8FF void|A dagger|Q orb|W dagger|E crescent|R eye
Katarina F0485A F0B8A0 steel|A dagger|Q dagger|W dagger|E dagger|R dagger
Kayle FFC65A FFF3C8 light|A sword fire|Q sword|W wings|E sword fire|R sword
Kayn E84A5A 6FB8FF shadow|A scythe|Q scythe|W scythe|E smoke|R scythe
Kennen B08AFF FFE86A volt|A shuriken|Q shuriken|W zap|E zap|R zap
Khazix A86BFF 5FD0E8 void|A claw|Q claw|W bramble|E bug|R smoke shadow
Kindred 9FC8FF E8ECFF spirit|A arrow|Q arrow|W fang beast|E arrow|R rune
Kled E8803A F0D28A beast|A axe|Q trap|W axe|E horn|R horn
KogMaw 9BE04A C48AFF poison|A drop|Q drop|W fang|E drop|R drop bomb
Leblanc E8C05A C86CF0 arcane|A spark|Q rune|W smoke shadow|E link chain|R rune
LeeSin F0A03A 6FD0F8 spirit|A fist|Q comet|W shield|E fist stone|R fist fire
Leona FFC23A FFF0B0 light|A shield|Q shield|W sun|E sword|R sun
Lillia F0A0D8 9BE0B0 petal|A flower|Q petal|W flower|E orb|R flower B79BFF
Lissandra 5FC0FF C8E8FF frost|A crystal|Q shard|W crystal|E claw|R crystal
Locke F0955A DDE6EE fire|A needle steel DDE6EE|Q needle steel DDE6EE|W flame|E smoke|R rune chain
Lucian F5EFC0 6FD0FF light|A bullet|Q bullet|W spark|E smoke 6FD0FF|R bullet
Lulu C77BFF 8FE86A pixie|A spark|Q spark|W paw|E shield|R star
Lux FFE58A F0A8F0 light|A spark|Q orb|W spark|E orb|R spark
Malphite C8A878 F08A4A stone|A rock|Q rock|W rock|E rock|R rock
Malzahar B45DF0 5FE0D0 void|A orb|Q eye|W bug|E eye|R hole
Maokai 6FD89A C8A060 thorn|A leaf|Q bramble|W bramble|E leaf|R bramble
MasterYi F0D24A 9BE86A steel|A sword|Q sword|W rune light|E sword|R sword
Mel FFD27A FFF4D6 light|A spark|Q spark|W shield|E sun|R sun
Milio FF9A4A 9BE86A fire|A flame|Q ball|W tongue|E shield|R flame
MissFortune F0604A F0C46A gun|A bullet|Q bullet|W smoke|E bullet|R bullet
MonkeyKing F0B83A E8705A wind|A staff|Q staff|W smoke|E staff|R staff
Mordekaiser 5FE08A 9FC8B8 soul|A hammer|Q hammer|W shield|E claw|R crown
Morgana A86BF0 F08AE0 shadow|A orb|Q orb chain|W tentacle|E shield|R link chain
Naafiri E84A4A F0A05A beast|A fang|Q dagger|W paw|E fang|R fang
Nami 4FD0F0 8FF0D8 water|A drop|Q bubble|W drop|E drop|R wave
Nasus 9F7BF0 F0C45A sand|A axe|Q axe|W soul soul|E sun fire|R sun
Nautilus 4FC0D0 E8B04A water|A anchor|Q anchor|W shield|E wave|R anchor bomb
Neeko F06AB0 7FE06A petal|A flower|Q flower|W leaf|E flower thorn|R flower
Nidalee C8E05A F0A84A beast|A spear|Q spear|W trap|E leaf thorn|R paw|q claw|w paw|e claw
Nilah 5FB8F0 F0E07A water|A crescent|Q crescent|W wave|E drop|R wave
Nocturne 6F7BF0 A8B8FF shadow|A scythe|Q scythe|W shield|E eye soul|R eye
Nunu 8FD8FF F4FAFF frost|A fist|Q fang beast|W snow|E snow|R snow
Olaf 6FC8E8 E8603A steel|A axe|Q axe|W axe|E axe|R horn
Orianna 6FC8F0 E8C878 tech|A ball|Q ball|W ball|E ball|R ball
Ornn F0803A F0D06A fire|A hammer|Q pillar stone|W flame|E horn stone|R horn
Pantheon F0A04A F0E0B0 light|A spear|Q spear|W shield|E spear|R spear fire
Poppy F0C04A 7FB4F0 steel|A hammer|Q hammer|W shield|E shield|R hammer stone
Pyke 3FD0B8 E8584A water|A dagger|Q harpoon|W smoke shadow|E soul soul|R dagger E8584A
Qiyana 5FD8C0 F0C84A wind|A glaive|Q glaive|W wave water|E glaive|R rock stone
Quinn 6FB0E8 F0C46A plume|A arrow|Q raven|W raven|E raven|R raven
Rakan F0B84A F06A8A plume|A feather|Q feather|W feather|E feather|R feather F06A8A
Rammus E8C45A 9BC86A sand|A ball|Q ball|W bramble|E claw|R ball stone
RekSai B86CF0 F08A4A void|A claw|Q claw|W fang|E rock stone|R fang
Rell A8B8D0 E8606A steel|A spear|Q spear|W shield|E link chain|R horn
Renata E86AAA 5FE0B8 poison|A orb|Q fist tech|W bubble|E rocket|R bubble
Renekton 8FD84A E8A83A beast|A axe|Q axe|W axe|E axe|R sun sand
Rengar F0A03A E8E0D0 beast|A claw|Q dagger|W fang sound|E net|R eye
Riven 7FE89A D8F8E0 steel|A sword|Q sword|W rune|E shield|R crescent wind
Rumble F0703A 6FD8C0 fire|A fist|Q flame|W shield|E harpoon volt 6FD8C0|R rocket bomb
Ryze 6F95FF B87BFF arcane|A rune|Q comet|W rune|E rune|R rune
Samira E8553A F0C85A gun|A bullet|Q bullet|W crescent steel|E sword steel|R bullet
Sejuani 6FC8F0 E8F0F8 frost|A hammer|Q horn|W hammer|E crystal|R crystal
Senna 7FE8D0 E8F8F0 soul|A bullet light|Q bullet light|W soul|E smoke|R sun light
Seraphine F07AD0 7FE0F0 sound|A note|Q note|W note|E note|R note
Sett F0A04A E86A5A stone|A fist|Q fist|W fist|E fist|R fist
Shaco E8584A 9F6BE8 shadow|A dagger|Q smoke|W box|E dagger|R smoke
Shen 9F8BF8 5FD0E8 spirit|A sword|Q sword|W rune|E sword|R rune
Shyvana F0703A C86AE8 fire|A claw|Q fang|W flame|E flame|R wings
Singed 9BE04A C8E86A poison|A fist|Q bubble|W bubble|E fist|R bubble
Sion E0583F 9FB0B8 stone|A axe|Q axe|W shield soul|E rock|R horn
Sivir F0C050 5FB8E0 wind|A glaive|Q glaive|W glaive|E shield|R glaive
Skarner E8A04A 9F7BE8 stone|A claw|Q rock|W crystal|E horn|R bramble
Smolder F08A3A A88BF0 fire|A flame|Q flame|W flame bomb|E flame|R wings
Sona 5FC8F0 F0D86A sound|A note|Q note|W note 8FF0A0|E note C08AF8|R note F0D86A
Soraka B0F0A0 F0E88A star|A star|Q star|W spark light|E rune arcane|R star light
Swain E8485A 9FE8B0 plume|A raven|Q zap volt|W eye shadow|E claw shadow|R raven
Sylas 6FB8F8 C8D8E8 chain|A link|Q link|W fist|E link|R link
Syndra A568F8 E8D0FF arcane|A orb|Q orb void|W orb void|E orb|R orb void
TahmKench 5FC0B0 C8E07A water|A fist|Q drop|W wave|E shield|R fang
Taliyah E0B070 5FD0D0 stone|A rock|Q rock|W pillar|E rock|R pillar
Talon 8FA8D8 E8606A steel|A dagger|Q dagger|W dagger|E smoke shadow|R dagger shadow
Taric F0A8E0 8FE8F0 light|A crystal|Q crystal|W shield|E crystal|R star star
Teemo 9BD84A E8703A poison|A needle|Q needle|W smoke wind|E needle|R shroom
Thresh 4FE08A A8F0B8 soul|A link chain|Q hook chain|W lantern|E link chain|R crystal
Tristana F08A4A 6FC8E8 bomb|A shell|Q shell|W rocket|E bomb|R shell
Trundle 6FC8E8 C88AE0 frost|A fang beast|Q fang beast|W snow|E crystal|R soul soul
Tryndamere F0583A F0C08A steel|A sword|Q sword blood|W horn sound|E sword|R flame blood
TwistedFate 6FA8F8 F0C84A arcane|A card|Q card|W card F0C84A light|E card|R eye
Twitch 9BE04A D8F07A poison|A arrow|Q smoke shadow|W barrel|E bubble|R arrow
Udyr F0A04A 6FD8E8 beast|A claw|Q claw|W shield|E paw|R snow frost 6FD8E8
Urgot 9BE86A E8703A gun|A shell|Q shell bomb|W bullet|E fist stone|R gear chain
Varus A86BF0 F07AC0 void|A arrow|Q arrow|W eye|E arrow|R arrow thorn F07AC0
Vayne C8D0E8 F0607A steel|A arrow|Q smoke shadow|W rune light|E arrow|R raven shadow
Veigar A868F8 F0C85A arcane|A spark|Q orb|W rock void|E crystal|R orb void
Velkoz E06CF8 6FB0FF void|A eye|Q orb|W eye|E eye|R eye
Vex 9F8BD8 E86AC8 shadow|A soul|Q crescent|W eye|E soul|R soul
Vi F05AA0 6FC8F0 volt|A fist|Q fist|W fist|E fist|R fist
Viego 4FE0C8 BFF8F0 soul|A sword|Q sword|W soul|E smoke|R crown
Viktor B88AF0 F0C05A tech|A spark|Q orb|W gear|E zap volt F0A05A|R eye volt
Vladimir E8304A F07A8A blood|A drop|Q drop|W drop|E drop|R drop
Volibear 7FC0FF E8F4FF volt|A claw|Q fist|W fang beast|E zap|R paw
Warwick 6FE08A E8604A beast|A claw|Q fang blood|W paw|E fang sound|R claw blood
Xayah E85AC8 A07CF0 plume|A feather|Q feather|W feather|E feather|R feather
Xerath 5FB0FF E8F4FF volt|A zap|Q zap|W zap|E orb|R comet
XinZhao F0B04A 7FB4F0 steel|A spear|Q spear|W spear|E spear|R spear wind
Yasuo 8FD8F0 F0F8FF wind|A sword|Q sword|Q3 tornado|W tornado|E sword|R sword
Yone F0586F 7FC0F8 wind|A sword|Q sword|W crescent|E soul soul|R sword
Yorick 5FE0A8 9FC0C0 soul|A hammer|Q hammer|W pillar stone|E soul|R soul
Yunara F0D8A0 A8A4F8 light|A orb|Q orb|W orb|E spark|R sun
Yuumi 7FC8F8 F0B8E8 pixie|A paw|Q spark|W paw|E paw|R page
Zaahen F0C050 E8505A light|A axe steel|Q axe steel|W spear blood|E axe steel|R spear
Zac 7FE05A C8F08A poison|A fist|Q fist|W bubble|E bubble|R bubble
Zed E84558 C8D0E0 shadow|A dagger|Q shuriken|W smoke|E crescent|R shuriken
Zeri 5FF08A F0F05A volt|A zap|Q zap|W comet|E zap|R zap
Ziggs F09A3A 8FD0E8 bomb|A bomb|Q bomb|W bomb|E bomb|R bomb
Zilean 5FC0F0 F0D070 time|A clock|Q bomb|W clock|E clock|R clock
Zoe F0A0E8 8FD8F0 pixie|A star|Q star|W spark|E bubble|R rune star
Zyra 8FD84A F0607A thorn|A bramble|Q bramble|W leaf|E bramble|R bramble`.split("\n").forEach(l => { const [h, ...k] = l.split("|"), [id, a, b, m] = h.split(" "); THEMES[id] = { a: hex(a), b: hex(b), m, k: Object.fromEntries(k.map(x => { const [n, ...r] = x.split(" "); return [n, r]; })) }; });
  /* what one key of one champion looks like. A champion without a line yet still gets a look of its own, from its name */
  const look = (F, k) => { const L = F.looks || (F.looks = {}), key = k || "A"; if (L[key]) return L[key]; let T = THEMES[F.c.id];
    if (!T) { const n = [...F.c.id].reduce((s, x) => s * 31 + x.charCodeAt(0) >>> 0, 7), ms = ["arcane", "steel", "light", "spirit"]; T = { a: [TEAL, GOLD, [184, 124, 255], [255, 140, 120]][n % 4], b: GOLD, m: ms[n % 4], k: {} }; }
    const r = T.k[key] || T.k[/^[QWERqwer]\d?$/.test(key) ? key[0] : "A"] || T.k[key[0].toUpperCase()] || [], g0 = GL[r[0]] ? r[0] : "", mn = r.slice(1).find(x => MATS[x]) || T.m, c = r.find(x => /^[0-9A-F]{6}$/.test(x)), M = MATS[mn]; return L[key] = { a: c ? hex(c) : T.a, b: c && hex(c).join() === T.b.join() ? T.a : T.b, w: mix(c ? hex(c) : T.a, WH, .78), g: g0 || M[0], mn, bit: M[0], tr: M[1], bu: M[2], fl: M[3], grav: M[4], up: M[5] }; };
  /* ----- the stage: a paved lane at night, lit in the champion's colors. Drawn once for each size and champion ----- */
  const HYof = V => V < 700 ? .875 : .84, HZ = .00082, stages = new Map();
  function stage(V, H, s, c){ const F = { c }, L = look(F, "Q"), key = [V, s.toFixed(2), L.a, L.b].join(); if (stages.has(key)) return stages.get(key); const cv = drawStage(V, H, s, L); stages.set(key, cv); if (stages.size > 3) stages.delete(stages.keys().next().value); return cv; }
  function drawStage(V, H, s, L){ const cv = document.createElement("canvas"); cv.width = V * s; cv.height = H * s; const g = cv.getContext("2d"), HY = HYof(V), sy = z => H * HY - z * H * HZ, a = L.a, b = L.b; g.scale(s, s); let r = g.createLinearGradient(0, 0, 0, H); r.addColorStop(0, "#050B1A"); r.addColorStop(.3, rgb(mix([13, 32, 52], a, .13))); r.addColorStop(.42, rgb(mix([24, 58, 72], a, .16))); r.addColorStop(1, "#071421"); g.fillStyle = r; g.fillRect(0, 0, V, H);
    const G = (c, x, y, q, k) => { g.globalAlpha = k; g.drawImage(glow(c), x - q, y - q * .6, q * 2, q * 1.2); g.globalAlpha = 1; }; g.globalCompositeOperation = "lighter"; G(a, V * .74, H * .34, V * .42, .34); G(b, V * .16, H * .36, V * .3, .16); g.globalCompositeOperation = "source-over";
    /* far trees, then a turret for each side */ for (let k = 0; k < 2; k++) { g.fillStyle = k ? "#071522" : "#0B2233"; for (let i = 0; i < 24; i++) { const x = (i + rnd(i + k * 40)) / 23 * V, h = (k ? 40 : 66) + rnd(i + 3 + k * 9) * 46, w = 13 + rnd(i + 8 + k) * 15, y = H * .43; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * .5, y - h * .5, x + (rnd(i) - .5) * 8, y - h); g.quadraticCurveTo(x + w * .5, y - h * .5, x + w, y); g.fill(); } }
    for (const [x, c, q] of [[V * .035, TEAL, 1], [V * .965, [255, 100, 116], -1]]) { const y = H * .45; g.save(); g.translate(x, y); g.scale(q, 1); g.fillStyle = "#0A1B2C"; g.beginPath(); for (const [X, Y] of [[-26, 6], [-17, -52], [-24, -66], [-14, -84], [-6, -72], [6, -72], [14, -84], [24, -66], [17, -52], [26, 6]]) g.lineTo(X, Y); g.fill(); g.strokeStyle = rgb(GOLD, .35); g.lineWidth = 1.5; g.stroke(); g.restore(); g.globalCompositeOperation = "lighter"; G(c, x, y - 82, 44, .75); g.globalCompositeOperation = "source-over"; g.fillStyle = rgb(mix(c, WH, .4)); g.beginPath(); g.moveTo(x, y - 98); g.lineTo(x + 6, y - 84); g.lineTo(x, y - 70); g.lineTo(x - 6, y - 84); g.fill(); }
    /* the floor: six-sided stones, lighter along the lane, with a gold line down each side of it */ const lane = x => H * (HY - .13 - .215 * x / V), half = H * .165, q = 58, dz = q * 1.5; g.save(); g.beginPath(); g.rect(0, H * .43, V, H); g.clip(); r = g.createLinearGradient(0, H * .42, 0, H); r.addColorStop(0, rgb(mix([17, 44, 58], a, .08))); r.addColorStop(1, "#06111D"); g.fillStyle = r; g.fillRect(0, H * .42, V, H);
    for (let j = -4; j < 9; j++) for (let i = -1; i < V / (q * 1.732) + 1; i++) { const x = (i + (j & 1) / 2) * q * 1.732, z = j * dz, y = sy(z), d = Math.abs(y - lane(x)) / half, on = d < 1, n = rnd(i * 13 + j * 7), li = on ? .42 - d * .16 + n * .16 : .06 + n * .1; g.beginPath(); for (let e = 0; e < 6; e++) { const A = e / 6 * TAU + TAU / 12; g.lineTo(x + Math.cos(A) * (q - 2), sy(z + Math.sin(A) * (q - 2))); } g.closePath(); g.fillStyle = rgb(mix(on ? [44, 104, 122] : [24, 70, 86], a, .16), li + .06); g.fill(); g.strokeStyle = rgb(mix([150, 226, 238], a, .3), on ? .26 : .08); g.lineWidth = 1.2; g.stroke(); if (on && n > .86) { g.strokeStyle = rgb(mix(a, GOLD, .4), .3); g.beginPath(); for (let e = 0; e < 7; e++) { const A = e / 6 * TAU + TAU / 12; g.lineTo(x + Math.cos(A) * q * .5, sy(z + Math.sin(A) * q * .5)); } g.stroke(); } }
    for (const d of [-1, 1]) { g.strokeStyle = "rgba(2,8,16,.55)"; g.lineWidth = 7; g.beginPath(); g.moveTo(0, lane(0) + d * half); g.lineTo(V, lane(V) + d * half); g.stroke(); g.strokeStyle = rgb(GOLD, .5); g.lineWidth = 1.6; g.stroke(); for (let i = 0; i < 9; i++) { const x = V * (i + .5) / 9, y = lane(x) + d * half; g.fillStyle = rgb(GOLD, .7); g.beginPath(); g.moveTo(x - 7, y); g.lineTo(x, y - 3.4); g.lineTo(x + 7, y); g.lineTo(x, y + 3.4); g.fill(); } } g.restore();
    /* mist where the floor meets the trees, a pool of light, dark corners, grass up close */ r = g.createLinearGradient(0, H * .34, 0, H * .52); r.addColorStop(0, rgb(mix([60, 120, 140], a, .3), 0)); r.addColorStop(.5, rgb(mix([60, 120, 140], a, .3), .22)); r.addColorStop(1, rgb(a, 0)); g.fillStyle = r; g.fillRect(0, H * .34, V, H * .18); g.globalCompositeOperation = "lighter"; G(mix(a, [60, 150, 190], .55), V * .5, H * .62, V * .46, .2); g.globalCompositeOperation = "source-over";
    r = g.createRadialGradient(V / 2, H * .55, H * .35, V / 2, H * .55, V * .64); r.addColorStop(0, "rgba(2,7,16,0)"); r.addColorStop(1, "rgba(2,7,16,.82)"); g.fillStyle = r; g.fillRect(0, 0, V, H); for (let i = 0; i < 40; i++) { const e = i % 2, x = e ? V - rnd(i) * V * .2 : rnd(i) * V * .17, y = H + 4, h = 24 + rnd(i + 5) * 44; g.strokeStyle = i % 3 ? "#04101A" : rgb(mix([10, 40, 48], a, .2)); g.lineWidth = 4.5; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 3, y - h * .6, x + (rnd(i + 2) - .4) * 26, y - h); g.stroke(); } return cv; }

  /* ----- brushes. They draw into whatever picture draw() is working on ----- */
  let g, u, R, t, rich, sy;
  const lit = f => { g.globalCompositeOperation = "lighter"; f(); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; };
  const puff = (c, x, y, r, a) => { if (a <= .01 || r <= .5) return; g.globalAlpha = Math.min(1, a); g.drawImage(glow(c), x - r, y - r, r * 2, r * 2); }, fume = (c, x, y, r, a) => { if (a <= .01) return; g.globalAlpha = Math.min(1, a); g.drawImage(smoke(c), x - r, y - r, r * 2, r * 2); };
  /* a shape: s is half its size. small ones use a small picture */
  const put = (n, L, x, y, s, rot = 0, a = 1, o = {}) => { if (a <= .02 || s < 1) return; const im = glyph(n, o.a || L.a, o.b || L.b, s < 15 * u ? 56 : 168), k = s * 1.28, up = flag(n, "u"); g.globalAlpha = Math.min(1, a); g.save(); g.translate(x, y); const spin = flag(n, "r") && !o.still; g.rotate(up ? (o.tilt || 0) : spin ? rot + t * .012 * (o.dir || 1) : rot); if (!up && !spin && Math.cos(rot) < 0) g.scale(1, -1); /* flying left, it stays the right way up */ g.drawImage(im, -k * (o.sx || 1), -k, k * 2 * (o.sx || 1), k * 2); g.restore(); };
  /* something standing on the ground: it grows up from its base */
  const stand = (n, L, x, y, h, k, a, tilt = 0) => { if (k <= .02 || a <= .02) return; const im = glyph(n, L.a, L.b, 168), w = h * .62 * 1.28; g.globalAlpha = Math.min(1, a); g.save(); g.translate(x, y + 3); g.rotate(tilt); g.scale(1, k); if (flag(n, "u")) g.drawImage(im, -w, -h * 1.13, w * 2, h * 1.28); else { g.translate(0, -h * .45); g.rotate(-Math.PI / 2); g.drawImage(im, -h * .6, -h * .6, h * 1.2, h * 1.2); } g.restore(); };
  const mark = (n, c, x, y, r, rot, a) => { if (a <= .02 || r < 2) return; g.globalAlpha = Math.min(1, a); g.save(); g.translate(x, y); g.scale(1, .46); g.rotate(rot); g.drawImage(flat(n, c), -r * 1.08, -r * 1.08, r * 2.16, r * 2.16); g.restore(); };
  const ell = (x, y, r, st, lw, fill) => { g.beginPath(); g.ellipse(x, y, r, r * .46, 0, 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (st) { g.strokeStyle = st; g.lineWidth = lw; g.stroke(); } };
  const six = (x, y, r, rot, c, a, lw, sq = 1) => { if (a <= .02) return; g.globalAlpha = 1; g.strokeStyle = rgb(c, Math.min(1, a)); g.lineWidth = lw; g.lineJoin = "miter"; g.beginPath(); for (let i = 0; i < 7; i++) { const q = rot + i / 6 * TAU; g[i ? "lineTo" : "moveTo"](x + Math.cos(q) * r, y + Math.sin(q) * r * sq); } g.stroke(); };
  /* a ribbon through points, thin at the tail (or at both ends): a soft wide layer, the color, a hot core */
  const rib = (P, w, c, a = 1, o = {}) => { const n = P.length; if (n < 2 || a <= .02) return; const N = P.map((_, i) => { const p = P[Math.max(0, i - 1)], q = P[Math.min(n - 1, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, k = i / (n - 1), e = o.lens ? Math.sin(k * Math.PI) ** .8 : o.even ? 1 : Math.pow(k, .85) * (k > .9 ? 1 - (k - .9) * 5 : 1); return [-dy / l * e, dx / l * e]; }); g.globalAlpha = 1;
    for (const [m, al, col] of o.flat ? [[1, 1, c]] : [[2.5, .15, c], [1.2, .55, c], [.46, o.hot ?? .95, mix(c, WH, .8)]]) { if (m > 2 && w < 6.5 * u || !al) continue; /* the soft layer can't be seen on a thin one */ g.fillStyle = rgb(col, al * a); g.beginPath(); for (let i = 0; i < n; i++) g.lineTo(P[i][0] + N[i][0] * w * m, P[i][1] + N[i][1] * w * m); for (let i = n - 1; i >= 0; i--) g.lineTo(P[i][0] - N[i][0] * w * m, P[i][1] - N[i][1] * w * m); g.fill(); } };
  const line = (x1, y1, x2, y2, c, a, w) => { if (a <= .02) return; g.globalAlpha = 1; g.strokeStyle = rgb(c, Math.min(1, a)); g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
  const fork = (x1, y1, x2, y2, amp, c, a, w, seed) => { const n = 7, s = Math.floor(t / 45) * 3 + seed, P = [], dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1; for (let i = 0; i <= n; i++) { const k = i / n, o = i && i < n ? (rnd(s + i * 7) - .5) * amp * 2 : 0; P.push([x1 + dx * k - dy / l * o, y1 + dy * k + dx / l * o]); } for (const [m, al, col] of [[3.2, .22, c], [1, .95, mix(c, WH, .75)]]) { g.globalAlpha = 1; g.strokeStyle = rgb(col, al * a); g.lineWidth = w * m; g.lineJoin = "round"; g.beginPath(); P.forEach((p, i) => g[i ? "lineTo" : "moveTo"](p[0], p[1])); g.stroke(); } };

  /* what flies leaves this behind it. at(q) is where it was at q; p is now, len how far back the trail goes */
  function trail(L, at, p, len, w, a, seed = 0, n0 = 11){
    if (a <= .02) return; const n = rich ? n0 : 7, Q = Array.from({ length: n }, (_, i) => Math.max(0, p - len * (1 - i / (n - 1)))), P = Q.map(at), e = P[n - 1], s = P[0], dx = e[0] - s[0], dy = e[1] - s[1], l = Math.hypot(dx, dy); if (l < 3) return; const nx = -dy / l, ny = dx / l, off = f => P.map((q, i) => { const o = f(1 - i / (n - 1), i); return [q[0] + nx * o, q[1] + ny * o]; }), T = t * .001, many = rich ? 1 : 0;
    /* bits dropped along the way, each living from the moment it was passed */ const drop = (m, sz, gr, spin, kind) => { m = rich ? m : Math.ceil(m / 3); const st = len * 1.5 / m, j0 = Math.floor(p / st); for (let i = 0; i < m; i++) { const j = j0 - i, q = j * st; if (q < 0) break; const age = (p - q) / (st * m), b = at(q), r1 = rnd(j * 3 + seed), r2 = rnd(j * 5 + seed + 1); if (age > 1) continue; put(kind || L.bit, L, b[0] + nx * (r1 - .5) * w * 3.4 * (.4 + age), b[1] + ny * (r1 - .5) * w * 3.4 * (.4 + age) + gr * age * age * 34 * u, sz * (.55 + r2 * .7) * (1 - age * .5), r1 * TAU + age * spin, a * (1 - age) ** .8, { still: 1, tilt: (r1 - .5) * 1.6 }); } };
    switch (L.tr) {
      case "braid": lit(() => { rib(P, w * .8, L.a, a * .55, { hot: .5 }); for (const s of [1, -1]) rib(off(k => Math.sin(k * 9 - T * 22) * w * 1.15 * s * (.35 + k * .8)), w * .42, s > 0 ? L.a : L.b, a); }); drop(5, 6 * u, L.grav, 2, "spark"); break;
      case "wisp": lit(() => { for (let i = -1; i <= 1; i++) rib(off(k => Math.sin(k * 7 - T * 26 + i * 2) * w * (.25 + k * 1.1) + i * w * .5 * k), w * (i ? .55 : .95), i > 0 ? L.b : L.a, a * (i ? .6 : .9), { hot: i ? .35 : .95 }); }); drop(7, 8 * u, L.grav, 1); break;
      case "zap": lit(() => { const J = off((k, i) => i && i < n - 1 ? (rnd(Math.floor(t / 42) * 7 + i + seed) - .5) * w * 3.6 * (.3 + k) : 0); rib(J, w * .55, L.a, a); if (many) rib(off((k, i) => (rnd(Math.floor(t / 42) * 5 + i * 3 + seed + 50) - .5) * w * 6 * (.25 + k)), w * .24, L.b, a * .75); }); break;
      case "smoke": for (let i = 0; i < n; i++) { const k = 1 - i / (n - 1); fume(mix(L.a, [120, 130, 150], L.mn === "shadow" ? .1 : .55), P[i][0] + (rnd(i + seed) - .5) * w * k * 2, P[i][1] - k * k * 16 * u, w * (.9 + k * 1.5), a * (1 - k) * .75); } lit(() => rib(P.slice(-Math.ceil(n * .6)), w * .7, L.b, a * .9)); drop(4, 5 * u, L.grav, 4); break;
      case "tracer": lit(() => { rib(P, w * .5, L.a, a * .85); line(s[0], s[1], e[0], e[1], L.b, a * .28, w * 1.4); }); drop(3, 4 * u, .8, 5, "spark"); break;
      case "flow": lit(() => { rib(off(k => Math.sin(k * 8 - T * 18) * w * .4 * k), w * .95, L.a, a * .85, { hot: .6 }); rib(off(k => Math.sin(k * 6 - T * 14 + 2) * w * .9 * k + w * .3), w * .28, L.b, a * .8); }); drop(8, 7 * u, L.grav, 0, L.bit); break;
      case "vine": rib(off(k => Math.sin(k * 11 - 1) * w * .8 * k), w * .5, mix(L.a, [20, 50, 24], .45), a, { flat: 1 }); lit(() => rib(off(k => Math.sin(k * 11 - 1) * w * .8 * k), w * .3, L.a, a * .8, { hot: .5 })); drop(7, 10 * u, .2, 2, "leaf"); break;
      case "staff": lit(() => { for (let i = -2; i <= 2; i++) rib(off(k => i * w * .42 + Math.sin(k * 7 - T * 16) * w * .55 * (.3 + k)), w * .16, i % 2 ? L.b : L.a, a * .9, { hot: .6 }); }); drop(5, 9 * u, -.4, 0, "note"); break;
      case "crumb": lit(() => rib(P, w * .7, L.a, a * .7)); drop(9, 7 * u, L.grav, 4); break;
      case "ink": for (const [c, m, o] of [[mix(L.a, DK, .5), 1.5, .5], [L.a, 1, 0], [L.b, .5, -.7]]) rib(off(k => Math.sin(k * 5 + seed) * w * .5 * k + o * w * .7), w * m * .8, c, a, { flat: 1 }); drop(6, 8 * u, .7, 1, "blot"); break;
      case "stars": lit(() => rib(P, w * .38, L.a, a * .8)); drop(9, 9 * u, 0, 1); break;
      case "bits": lit(() => rib(P, w * .42, L.a, a * .7)); drop(9, 9 * u, L.grav, 3); break;
      case "helix": lit(() => { for (let i = 0; i < 3; i++) rib(off(k => Math.sin(k * 10 - T * 24 + i * 2.1) * w * 1.25 * (.3 + k * .8)), w * .24, i ? L.a : L.b, a * .85, { hot: .7 }); }); break;
      case "tend": rib(off(k => Math.sin(k * 6 - T * 14) * w * .5 * k), w * 1.05, mix(L.a, DK, .72), a * .9, { flat: 1 }); lit(() => { for (const s of [1, -1]) rib(off(k => Math.sin(k * 8 - T * 18 + s) * w * .9 * k + s * w * .6), w * .3, s > 0 ? L.a : L.b, a); }); drop(5, 6 * u, L.grav, 3); break;
      case "chain": chainTo(L, s[0], s[1], e[0], e[1], w * .8, a, 0); break;
      default: lit(() => rib(P, w * .75, L.a, a)); drop(4, 5 * u, L.grav, 2, L.bit === "needle" ? "spark" : L.bit); } }
  /* a line of links, a vine, a tongue or a beam of light between two people */
  function chainTo(L, x1, y1, x2, y2, w, a, slack){ const d = Math.hypot(x2 - x1, y2 - y1), P = [], n = 12; if (d < 4) return; for (let i = 0; i <= n; i++) { const k = i / n; P.push([lerp(x1, x2, k), lerp(y1, y2, k) + Math.sin(k * Math.PI) * slack + (slack ? Math.sin(k * 14 + t * .03) * slack * .12 : 0)]); }
    if (["chain", "soul", "steel", "tech", "volt", "beast", "blood", "shadow", "water"].includes(L.mn)) { lit(() => rib(P, w * .5, L.a, a * .5, { even: 1, hot: 0 })); const m = Math.min(26, Math.floor(d / (w * 1.75))); for (let i = 0; i < m; i++) { const k = (i + .5) / m, f = k * n, j = Math.min(n - 1, Math.floor(f)), q = P[j], r = P[j + 1]; put("link", L, lerp(q[0], r[0], f - j), lerp(q[1], r[1], f - j), w * (i % 2 ? 1.05 : .82), Math.atan2(r[1] - q[1], r[0] - q[0]), a, { still: 1 }); } }
    else if (L.mn === "thorn") { rib(P, w * .7, mix(L.a, [30, 60, 20], .5), a, { flat: 1, even: 1 }); for (let i = 1; i < 11; i++) put("leaf", L, P[i][0], P[i][1] + (i % 2 ? -1 : 1) * w * .6, w * .9, (i % 2 ? -1 : 1) * .9, a); }
    else lit(() => { rib(P.map((p, i) => [p[0], p[1] + Math.sin(i * 1.3 - t * .02) * w * .5]), w * .4, L.b, a, { even: 1 }); rib(P, w * .7, L.a, a, { even: 1 }); }); }

  /* what happens where something lands. lay 0 goes behind the target, lay 1 in front, and the ones in front start at its edge so its face stays clear */
  function burst(L, x, y, gy, p, r, seed, lay){
    if (p < 0 || p >= 1) return; const e = outC(p), f = 1 - p, n = rich ? 1 : .5, N = k => Math.max(3, Math.round(k * n)), kind = L.bu;
    /* bits thrown outwards, turning, falling or drifting up */ const fly = (m, d, sz, o = {}) => { for (let i = 0; i < m; i++) { const q = i / m * TAU + rnd(i + seed) * .8 + (o.sw || 0) * e, v = (.55 + rnd(i + seed + 9) * .7) * d, dd = R * .7 + v * e, X = x + Math.cos(q) * dd, Y = y + Math.sin(q) * dd * (o.fl || .8) + (o.gr ?? L.grav) * p * p * 90 * u; put(o.k || L.bit, L, X, Y, sz * (.6 + rnd(i + seed + 4) * .7) * (1 - p * .55), o.face === 0 ? rnd(i) * TAU + p * 5 : q, Math.min(1, f * 1.7), { still: 1, tilt: Math.cos(q) * .9, dir: i % 2 ? 1 : -1 }); } };
    const ground = () => { mark(L.fl, L.a, x, gy, r * (.55 + .45 * outC(cl(p * 3))), seed, f * .95); };
    const spikes = (gl, m, h, sprd) => { const k = over(cl(p * 5)) * (p > .7 ? 1 - (p - .7) / .3 : 1); for (let i = 0; i < m; i++) { const q = i / m * TAU + .3 + rnd(i + seed) * .3, back = Math.sin(q) < 0; if (back !== !lay) continue; const d = r * (sprd || .62) * (.8 + rnd(i + seed) * .35); stand(gl, L, x + Math.cos(q) * d, gy + Math.sin(q) * d * .46, h * (.6 + rnd(i + 2 + seed) * .55) * (back ? 1 : .62), k, Math.min(1, f * 3), Math.cos(q) * .5); } };
    if (!lay) { lit(() => { puff(L.a, x, y, r * 1.35 * (1 + p * .3), f * f * .8); ground(); }); six(x, y, R * (1 + e * r / R * .95), .52, L.a, f * .85, 6 * u * f + 1); }
    switch (kind) {
      case "spike": spikes(L.up, N(10), r * .85); if (lay) fly(N(9), r * 1.1, 10 * u); break;
      case "fire": spikes("tongue", N(9), r * (.8 + Math.sin(t * .03) * .1)); if (lay) { fly(N(9), r, 8 * u, { gr: -1 }); fly(N(5), r * 1.2, 7 * u, { k: "spark", gr: -.6 }); } else fume([70, 50, 60], x, y - e * r * .7, r * (.7 + e * .6), f * .5); break;
      case "swirl": lit(() => { for (let i = 0; i < 3; i++) { const a0 = i / 3 * TAU + seed + e * 2.6, P = []; for (let j = 0; j < 9; j++) { const k = j / 8, q = a0 + k * 1.7, d = R * .85 + k * r * .9 * e; P.push([x + Math.cos(q) * d, y + Math.sin(q) * d * .62]); } if (i % 2 === lay || !rich) rib(P, 7 * u, i ? L.a : L.b, f, { lens: 1 }); } }); if (lay) fly(N(8), r, 10 * u, { sw: 1.4 }); break;
      case "ray": if (!lay) lit(() => { for (let i = 0; i < N(14); i++) { const q = i / N(14) * TAU + seed + p * .5, d = r * (.7 + rnd(i + seed) * .9) * e; rib([[x + Math.cos(q) * d * 1.3, y + Math.sin(q) * d * 1.1], [x + Math.cos(q) * d * .6, y + Math.sin(q) * d * .5], [x, y]], 7 * u, i % 3 ? L.a : L.b, f, { hot: .8 }); } }); else fly(N(9), r * 1.15, 9 * u, { k: "spark" }); break;
      case "splash": if (!lay) lit(() => { for (let i = 0; i < 2; i++) ell(x, gy, r * outC(cl(p * 1.4 - i * .2)), rgb(L.a, f * .9), 5 * u * f + 1); }); spikes(L.up === "wave" ? "drop" : L.bit, N(8), r * .5, .55); if (lay) fly(N(13), r * 1.1, 10 * u, { gr: L.grav > 0 ? 1.3 : -.5, face: 0 }); break;
      case "cut": lit(() => { for (let i = 0; i < 2; i++) { if (lay) continue; const q = -.6 + i * 1.9 + (rnd(seed) - .5) * .5, d = r * (1 + e * .5), P = [-1, -.5, 0, .5, 1].map(k => [x + Math.cos(q) * d * k, y + Math.sin(q) * d * k + (1 - k * k) * 10 * u]); rib(P, 9 * u * f + 1, i ? L.a : L.b, f, { lens: 1 }); } if (lay) for (let i = 0; i < N(12); i++) { const q = rnd(i + seed) * TAU, d = R + e * r * (.4 + rnd(i + seed + 2) * 1.1); line(x + Math.cos(q) * d, y + Math.sin(q) * d * .85 + p * p * 40 * u, x + Math.cos(q) * (d + 15 * u * f), y + Math.sin(q) * (d + 15 * u * f) * .85 + p * p * 40 * u, i % 3 ? mix(L.b, [255, 214, 140], .5) : WH, f, 2.4 * u); } }); if (!lay && L.mn === "shadow") for (let i = 0; i < N(7); i++) { const q = i + seed; fume(mix(L.a, DK, .5), x + Math.cos(q) * r * e, y + Math.sin(q) * r * .6 * e, r * .5, f * .8); } break;
      case "whirl": if (lay) { fly(N(15), r * 1.2, 11 * u, { sw: 2.2, face: 0, gr: L.grav }); fly(N(6), r * .8, 6 * u, { k: "spark", gr: 0 }); } break;
      case "boom": if (!lay) { for (let i = 0; i < N(11); i++) { const q = i / N(11) * TAU + seed, d = r * .85 * e; fume(p < .22 ? L.b : mix(mix(L.a, [90, 80, 92], .3 + p * .6), DK, p * .3), x + Math.cos(q) * d, y + Math.sin(q) * d * .7 - p * 26 * u, r * (.42 + p * .25), f * .95); } lit(() => { puff(L.b, x, y, r * 1.5 * e, (1 - cl(p * 2.6)) * 1.2); mark("scorch", L.a, x, gy, r * .9, seed, f * .7); }); } else { fly(N(9), r * 1.35, 7 * u, { k: "rock", gr: 1, face: 0 }); lit(() => { for (let i = 0; i < N(10); i++) { const q = i / 10 * TAU + rnd(i + seed), d = R + e * r * (.5 + rnd(i) * .9); line(x + Math.cos(q) * d, y + Math.sin(q) * d * .85, x + Math.cos(q) * (d + 20 * u * f), y + Math.sin(q) * (d + 20 * u * f) * .85, i % 2 ? L.b : L.a, f, 3 * u); } }); } break;
      case "arc": lit(() => { for (let i = 0; i < N(7); i++) { if (i % 2 !== lay) continue; const q = i / 7 * TAU + seed; fork(x + Math.cos(q) * R * .8, y + Math.sin(q) * R * .8, x + Math.cos(q) * (R + r * .85 * e), y + Math.sin(q) * (R + r * .85 * e) * .8, 12 * u, i % 3 ? L.a : L.b, f, 2.6 * u, i * 11 + seed); } }); if (lay) fly(N(5), r, 6 * u, { k: "spark" }); break;
      case "ring": if (!lay) lit(() => { for (let i = 0; i < 3; i++) { const q = cl(p * 1.5 - i * .18); if (q > 0 && q < 1) { ell(x, y, 0); g.beginPath(); g.ellipse(x, y, R + r * outC(q), (R + r * outC(q)) * .8, 0, 0, TAU); g.strokeStyle = rgb(i % 2 ? L.b : L.a, 1 - q); g.lineWidth = 6 * u * (1 - q) + 1; g.stroke(); } } }); else fly(N(7), r, 12 * u, { gr: -.6 }); break;
      case "cog": if (!lay) lit(() => { mark("gear", L.b, x, gy, r * .9 * e, p * 2.4, f); }); if (lay) { fly(N(7), r * 1.1, 10 * u, { face: 0 }); fly(N(7), r * .9, 7 * u, { k: "rune" }); } break;
      case "dust": spikes(L.up, N(7), r * .6); for (let i = 0; i < N(12); i++) { const q = i / N(12) * TAU, back = Math.sin(q) < 0; if (back !== !lay) continue; fume(mix(L.a, [130, 120, 108], .55), x + Math.cos(q) * r * (.45 + e * .6), gy + Math.sin(q) * r * .46 * (.45 + e * .6) - p * 12 * u, r * (.24 + p * .22), f * .7); } if (lay) fly(N(9), r, 10 * u, { gr: 1.4, face: 0 }); break;
      case "ink": if (!lay) for (let i = 0; i < N(8); i++) { const q = rnd(i + seed) * TAU, d = rnd(i + seed + 3) * r * .8 * outC(cl(p * 3)); put("blot", i % 2 ? { a: L.b, b: L.a } : L, x + Math.cos(q) * d, y + Math.sin(q) * d * .7, r * (.18 + rnd(i + 6) * .26), q, f * 1.4, { still: 1 }); } else fly(N(9), r * 1.1, 9 * u, { gr: .9, face: 0 }); break;
      case "stars": if (!lay) lit(() => { const P = Array.from({ length: 8 }, (_, i) => { const q = i * 3 / 8 * TAU + seed + p * .6, d = R + r * .75 * e; return [x + Math.cos(q) * d, y + Math.sin(q) * d * .75]; }); P.forEach((q, i) => line(q[0], q[1], P[(i + 1) % 8][0], P[(i + 1) % 8][1], L.b, f * .7, 2 * u)); }); else fly(N(9), r, 11 * u, { sw: .6, k: L.bit === "rune" ? "spark" : "star" }); break;
      case "dial": if (!lay) lit(() => { g.beginPath(); g.arc(x, y, R * 1.15 + r * .4 * e, -Math.PI / 2, -Math.PI / 2 + TAU * cl(p * 1.8)); g.strokeStyle = rgb(L.b, f); g.lineWidth = 5 * u; g.stroke(); for (let i = 0; i < 12; i++) { const q = i / 12 * TAU, d = R * 1.15 + r * .4 * e; line(x + Math.cos(q) * d, y + Math.sin(q) * d, x + Math.cos(q) * (d + 12 * u), y + Math.sin(q) * (d + 12 * u), L.a, f, 3 * u); } }); else fly(N(6), r, 10 * u, { gr: 0, sw: -1.6 }); break;
      case "claw": lit(() => { if (lay) return; for (let i = -1; i <= 1; i++) { const d = r * (.9 + e * .3), P = [-1, -.4, .3, 1].map(k => [x + i * 24 * u + k * d * .7, y + i * 4 * u - k * d * .8 - (1 - k * k) * 14 * u]); rib(P, 10 * u * f + 1, i ? L.a : L.b, f, { lens: 1 }); } }); if (lay) { fly(N(7), r, 8 * u); fly(N(7), r * 1.2, 5 * u, { k: "spark", gr: 1 }); } break;
    } }

  /* ----- words beside the key: what kind of cast it is, and for an enemy's combo how to get out of the way ----- */
  const HOW = { bolt: ["Skillshot: aim it", "Skillshot: step sideways"], beam: ["Skillshot: aim the line", "Step out of the line"], boom: ["Skillshot: hits out and back", "Dodge it twice: out and back"], crack: ["Aim the line", "Step out of the line"], spot: ["Place it under them", "Walk out of the circle"], sky: ["Place it, it lands late", "Walk out of the circle"], rain: ["Drop the area on them", "Leave the area"], ring: ["Place the ring around them", "Don't touch the edge"], nova: ["Hits around you: get close", "Stay out of the ring"], aura: ["Stays on around you: stick to them", "Back away"], spin: ["Hits around you: get close", "Back away"], cone: ["Aim the cone", "Step out to the side"], spray: ["Keep them inside the cone", "Get out of the cone"], fan: ["Aim the spread", "Step sideways"], home: ["Click the target", "Can't be dodged: stay out of range"], hit: ["Up close: click the target", "Keep your distance"], aa: ["Click the target", "Keep your distance"], dash: ["Dash into them", "Watch for the dash"], chain: ["Skillshot: it pulls you to them", "Skillshot: step sideways"], hook: ["Skillshot: hook them", "Stand behind minions"], leap: ["Jump in", "Move as they jump"], blink: ["Teleport in", "They appear next to you"], past: ["Dash through them", "Watch for the dash"], retreat: ["Jump back to safety", "They back off"], step: ["Reposition", "They reposition"], side: ["Sidestep", "They sidestep"], shield: ["Shields you", "Wait for the shield to end"], buff: ["Powers you up", "Back off while it lasts"], hide: ["Hard to see or hit for a moment", "Expect them to reappear"], wall: ["Place the wall", "Go around it"], trap: ["Set it on their path", "Don't step on it"], pull: ["Drags them to you", "Stay out of reach"], ally: ["Cast it on your ally", "They help their ally"], recall: ["Calls everything back through them", "Get off the line"], fling: ["Throws them behind you", "Stay out of reach"], swallow: ["Swallows them", "Stay out of reach"], flash: ["Summoner spell: jump closer", "They Flash at you"], jump: ["Attack from the brush to leap", "Stay away from brush"], run: ["Run past so they chase you", "Don't chase"], catch: ["Walk over it to pick it up", "Step onto the axe's landing spot"], charge: ["Get this ready first", "They're ready to stun"] };
  const HINT = { "Kaisa.Q": "It finds targets near you: catch them alone", "Kaisa.E": "Faster, and hidden once it's upgraded", "Kaisa.R": "Fly to someone you've marked", "Ahri.W": "The flames find a target near you", "Ahri.R": "Dash: bolts find targets near you", "Aphelios.Q": "Changes with the gun in your hand", "Aphelios.W": "Swaps your two guns", "Lucian.E": "Short dash", "Mel.Q": "Place it under them", "Smolder.E": "Fly over walls while you shoot", "Kindred.Q": "Hop: arrows fly at everyone near", "Sona.Q": "Hits the two closest enemies", "Sona.E": "Speeds up you and your team", "Sivir.W": "Your next attacks bounce", "Kayle.E": "Your next attack hits much harder", "Twitch.E": "Sets off the poison on everyone near", "Kalista.E": "Rips out every spear in range", "Akshan.E": "Swing around a wall while you shoot", "Akshan.R": "Locks onto one target", "Xayah.R": "Nothing can hit you in the air", "TwistedFate.W": "Stop on the gold card, then attack", "Zeri.Q": "Skillshot: this is your basic attack", "Ezreal.W": "Skillshot: sticks until you hit them again", "Draven.Q": "Your next attack throws a spinning axe", "Jhin.R": "Four long shots: aim each one", "Ashe.Q": "Rapid fire for a few seconds", "Vayne.R": "Stronger, and hidden after each tumble", "KogMaw.W": "More range and damage for a few seconds", "MissFortune.R": "Stand still and keep them in the cone", "Thresh.E": "Sweep them toward you or away", "Yunara.Q": "Your attacks spread for a few seconds", "Zed.W": "Send your shadow ahead: it copies you", "Zed.W2": "Swap places with your shadow", "Azir.W": "Place a soldier: it attacks for you", "Shaco.R": "A copy that fights beside you", "Zyra.W": "Plant a seed for your next ability", "Gangplank.E": "Place a barrel to blow up", "Heimerdinger.Q": "Set up a turret", "Orianna.Q": "Send the ball to them", "JarvanIV.E": "Plant the flag to dash to", "Garen.Q": "Your next attack silences", "Jinx.E": "Throw it where they're walking" }; `Akali.E Throw a shuriken as you flip back|Akali.R2 Dash through them: hits harder the lower they are|Ambessa.R Aim the line: you appear on them|Azir.E Dash to your soldier|Azir.R A wall of soldiers pushes them back|Bard.E Opens a path through a wall|Briar.R Skillshot: long range, and you fly to them|Camille.E Hook onto a wall|Camille.E2 Jump off the wall at them|Darius.R Click the target: it finishes low ones|Ekko.R Back to where you just were, and heals you|Evelynn.W Click the target, then wait for the heart|Fiddlesticks.R Channel out of sight, then appear on them|Fiora.W Blocks everything, then stabs forward|Galio.W Hold it, then it taunts everyone near|Galio.R Cast it on an ally: you land there|Garen.R Click the target: it finishes low ones|Illaoi.E Skillshot: pulls out their spirit|Irelia.E Place the first blade|Irelia.E2 Place the second: it stuns between the two|Ivern.R Calls Daisy to fight for you|Jax.E Dodges attacks for a moment|Jax.E2 Press again: stuns everyone near|Jayce.E Place the gate, then shoot through it|Karma.R Makes your next ability stronger|Heimerdinger.R Makes your next ability stronger|KSante.W Charge up, then dash into them|Kayn.R Vanish inside the target|Kindred.W Wolf hunts inside the circle|Kindred.R Nobody inside can die for a moment|LeeSin.W Jump to a ward or an ally|Lissandra.E2 Teleport to where the claw is|Locke.E Teleport, then dash at your target|Lillia.R Puts everyone you've just hit to sleep|Malzahar.Q Place it across them|Malzahar.W Voidlings attack for you|Malzahar.R Click the target: holds them still|Maokai.W Click the target: you dash to them|Maokai.R A wave of roots rolls forward|MasterYi.Q Click the target: nothing can hit you|Mordekaiser.R Click the target: takes them away to fight you alone|Nami.R Skillshot: a wave rolls forward|Nautilus.R Click the target: it chases them|Nocturne.R Click the target: fly to them|Orianna.W Bursts around the ball|Orianna.R Pulls in everyone near the ball|Ornn.R A fire ram charges down the line|Pantheon.W Click the target: you jump to them|Pyke.R Place the X on them|Qiyana.W Dash and pick up an element|Qiyana.E Click the target: you dash to them|Qiyana.R Aim it at a wall: that stuns|Quinn.E Click the target: you bounce off them|Rakan.R Run into them to charm them|Rakan.E Dash to your ally|Rammus.Q Roll into them|RekSai.E Tunnel toward them|RekSai.W Come up right under them|Renata.Q2 Throw them|Renata.R A wave that turns them on each other|Shaco.Q Teleport, hidden for a moment|Shen.Q Calls your sword through them|Shen.R Works on an ally anywhere on the map|Sion.R Charge a long way: steer it|Skarner.E Charge: push them into a wall|Sylas.R Takes their ultimate for you|Syndra.W Pick up a ball and throw it|Taliyah.W Place it, then choose which way it throws them|Taliyah.R Ride the wall|TwistedFate.R Teleport a long way across the map|Thresh.R Walls go up around you|Trundle.E Place the pillar right behind them|Tryndamere.R You can't die for 5 seconds|Vi.R Click the target: nothing can stop you|Viego.R Place it on them: you land there|Warwick.Q Click the target: hold it to follow them|Warwick.R Skillshot: leap onto them|MonkeyKing.W Leaves a copy of you behind|Xerath.R Long range: aim each shot|Yasuo.Q Aim the line: two hits ready a tornado|Yasuo.Q3 Skillshot: the tornado throws them up|Yasuo.R Only works on someone in the air|Yone.E Leaves your body behind to come back to|Yone.E2 Snaps you back to your body|Yone.R Aim the line: you land behind them|Yorick.W Place the walls around them|Yorick.R Calls the maiden to fight for you|Zaahen.R Rise up, then stab down|Ziggs.W Blows them away from it|Zilean.W Your other abilities come back at once|Zoe.Q Throw the star behind you first|Zoe.R Blink there and back|Aurora.Q2 Pulls the bolts back through them|Talon.W2 The blades come back through them`.split("|").forEach(x => { const i = x.indexOf(" "); HINT[x.slice(0, i)] = x.slice(i + 1); }); /* where the shape alone would say too little, or the wrong thing */
  const how = (a, vs, id) => { const h = HOW[a.sh] || HOW.buff, m = a.mods || []; if (vs) return h[1]; const hk = a.cap && (HINT[`${id}.${a.k}`] || a.k[1] === "1" && HINT[`${id}.${a.k[0]}`]); if (hk) return hk; if (m.includes("map")) return ["sky", "rain", "ally"].includes(a.sh) ? "Works anywhere on the map" : "Skillshot: crosses the whole map"; if (m.includes("charge")) return "Hold to charge, then let go"; if (m.includes("around")) return "Hits all around you: get close"; if (m.includes("pop")) return a.sh === "aa" ? "Click the target: sets off your mark" : h[0].replace(/:.*$/, "") + ": sets off your marks"; if (m.includes("bounce")) return "Click the target: it bounces on"; if (m.includes("pierce")) return "Skillshot: goes through everyone"; return h[0]; };

  /* where to aim, drawn on the ground before the cast: a lane for skillshots, a slice for cones, a circle for areas, brackets on a target you click */
  const LANE = new Set(["bolt", "beam", "crack", "hook", "chain", "boom"]), SLICE = new Set(["cone", "spray", "fan", "pull"]), DISC = new Set(["spot", "sky", "rain", "ring"]), ROUND = new Set(["nova", "aura", "spin"]), CLICK = new Set(["home", "hit", "swallow", "fling"]);
  function aim(L, f, m, T, dest, a, H){
    if (a <= .02) return; const o = m, dx = T.x - o.x, dz = T.z - o.z, d = Math.hypot(dx, dz) || 1, X = dx / d, Z = dz / d, c = mix(L.a, WH, .25), run = (t * .0016) % 1;
    if (LANE.has(f.sh)) { const w = (f.mods.includes("map") || f.sh === "beam" || f.big ? 34 : 25) * u, len = f.mods.includes("map") || f.mods.includes("pierce") || f.sh === "beam" ? d * 1.6 : d * 1.16, q = (k, s) => [o.x + X * k - Z * w * s, sy(o.z + Z * k + X * w * s)], s0 = R * .7, A = q(s0, -1), B = q(len, -1), C = q(len + w, 0), D = q(len, 1), E = q(s0, 1); const r = g.createLinearGradient(A[0], A[1], C[0], C[1]); r.addColorStop(0, rgb(c, .1 * a)); r.addColorStop(.75, rgb(c, .34 * a)); r.addColorStop(1, rgb(c, .1 * a)); g.fillStyle = r; g.beginPath(); for (const p of [A, B, C, D, E]) g.lineTo(p[0], p[1]); g.fill(); line(A[0], A[1], B[0], B[1], c, .85 * a, 1.8); line(E[0], E[1], D[0], D[1], c, .85 * a, 1.8); line(B[0], B[1], C[0], C[1], c, .85 * a, 1.8); line(D[0], D[1], C[0], C[1], c, .85 * a, 1.8);
      for (let i = 0; i < 6; i++) { const k = s0 + ((i + run) / 6) * (len - s0 - w), e = Math.sin((i + run) / 6 * Math.PI), p1 = q(k, -.5), p2 = q(k + w * .6, 0), p3 = q(k, .5); g.strokeStyle = rgb(WH, .75 * a * e); g.lineWidth = 2.4; g.beginPath(); g.moveTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.lineTo(p3[0], p3[1]); g.stroke(); } }
    else if (SLICE.has(f.sh)) { const w = f.sh === "spray" ? .27 : f.sh === "fan" ? .36 : .5, a0 = Math.atan2(Z, X), len = Math.max(d + 60 * u, 190 * u); if (f.mods.includes("around")) return ell(o.x, sy(o.z), 175 * u, rgb(c, .85 * a), 2, rgb(c, .14 * a)); g.beginPath(); g.moveTo(o.x, sy(o.z)); for (let i = 0; i <= 14; i++) { const q = a0 - w + w * 2 * i / 14; g.lineTo(o.x + Math.cos(q) * len, sy(o.z + Math.sin(q) * len)); } g.closePath(); g.fillStyle = rgb(c, .16 * a); g.fill(); g.strokeStyle = rgb(c, .85 * a); g.lineWidth = 1.8; g.stroke(); g.beginPath(); for (let i = 0; i <= 14; i++) { const q = a0 - w + w * 2 * i / 14; g.lineTo(o.x + Math.cos(q) * len * run, sy(o.z + Math.sin(q) * len * run)); } g.strokeStyle = rgb(WH, .5 * a * (1 - run)); g.stroke(); }
    else if (DISC.has(f.sh)) { const r = (f.big ? 100 : 78) * u, x = T.x, y = sy(T.z); g.setLineDash([9 * u, 8 * u]); g.lineDashOffset = -t * .02; g.beginPath(); g.ellipse(o.x, sy(o.z), d * 1.12, d * 1.12 * .36, 0, -.95, .3); g.strokeStyle = rgb(c, .4 * a); g.lineWidth = 1.8; g.stroke(); g.setLineDash([]); ell(x, y, r, rgb(c, .9 * a), 2.2, rgb(c, .16 * a)); ell(x, y, r * (1.35 - .35 * outC(run)), rgb(WH, .5 * a * run), 1.6); for (let i = 0; i < 4; i++) { const q = i * Math.PI / 2; line(x + Math.cos(q) * r * .86, y + Math.sin(q) * r * .4, x + Math.cos(q) * r * 1.14, y + Math.sin(q) * r * .52, WH, .8 * a, 2.4); } }
    else if (ROUND.has(f.sh)) { const r = (f.big ? 210 : 165) * u; ell(o.x, sy(o.z), r, rgb(c, .85 * a), 2, rgb(c, .1 * a)); ell(o.x, sy(o.z), r * run, rgb(WH, .4 * a * (1 - run)), 1.6); }
    else if (CLICK.has(f.sh)) { const y = sy(T.z) - R * .9 - (T.y || 0), r = R * (1.5 - .22 * outC(cl((t - f.t0) / 200))); for (let i = 0; i < 4; i++) { const sx = i % 2 ? 1 : -1, sz = i < 2 ? -1 : 1, X1 = T.x + sx * r, Y1 = y + sz * r; g.strokeStyle = rgb(mix(c, WH, .4), .95 * a); g.lineWidth = 3; g.beginPath(); g.moveTo(X1 - sx * 15 * u, Y1); g.lineTo(X1, Y1); g.lineTo(X1, Y1 - sz * 15 * u); g.stroke(); } }
    else if (dest) { const ex = dest.x - o.x, ez = dest.z - o.z, l = Math.hypot(ex, ez); if (l < 20) return; const vx = ex / l, vz = ez / l, w = 13 * u, q = (k, s) => [o.x + vx * k - vz * w * s, sy(o.z + vz * k + vx * w * s)]; for (let i = 0; i < 5; i++) { const k = R * .8 + (i + run) / 5 * Math.max(10, l - R * .9), p1 = q(k - w, -1), p2 = q(k, 0), p3 = q(k - w, 1); g.strokeStyle = rgb(c, .9 * a * Math.sin((i + run) / 5 * Math.PI)); g.lineWidth = 3.4 * u; g.beginPath(); g.moveTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.lineTo(p3[0], p3[1]); g.stroke(); } ell(dest.x, sy(dest.z), R * .75, rgb(c, .8 * a), 2, rgb(c, .16 * a)); }
  }

  /* what has happened to the target, readable at a glance: each one has its own picture as well as its word */
  const CC = { stun: "FFD94A", root: "8FE05A", up: "BFEFFF", push: "FFC27A", slow: "7FC8FF", fear: "B07CFF", silence: "C8B4FF", charm: "FF86C0", sleep: "A9B6FF", taunt: "FF6A5A", hold: "FF9A4A", blind: "B8C4D0", drag: "FFD27A", poly: "F0A0FF", berserk: "FF5A5A" };
  function state(L, e, p, T, m){ const c = hex(CC[e] || "FFE08A"), a = Math.min(1, p * 9, (1 - p) * 5), x = T.x, y = sy(T.z) - R * .9 - (T.y || 0), gy = sy(T.z), K = { a: c, b: WH }; if (a <= .02) return; switch (e) {
    case "stun": for (let i = 0; i < 4; i++) { const q = t * .006 + i / 4 * TAU; put("star", K, x + Math.cos(q) * R * .95, y - R * .92 + Math.sin(q) * R * .26, 10 * u * (1 + Math.sin(q) * .25), t * .004, a); } g.strokeStyle = rgb(c, .5 * a); g.lineWidth = 2; g.beginPath(); g.ellipse(x, y - R * .92, R * .95, R * .26, 0, 0, TAU); g.stroke(); break;
    case "root": case "hold": { const q = over(cl(p * 7)), up = ["crystal", "bramble", "tentacle", "flower"].includes(L.up) || L.mn === "stone" ? L.up : ["tech", "gun", "bomb", "steel", "beast"].includes(L.mn) ? "trap" : "bramble"; ell(x, gy, R * 1.12, rgb(c, .9 * a), 3, rgb(c, .16 * a)); if (e === "hold") for (const s of [-1, 1]) for (let i = 0; i < 4; i++) put("link", K, x + s * R * (1.28 - i * .02), y - R * .7 + i * R * .47, 12 * u, 1.57 + s * .2, a * q, { still: 1 }); else if (up === "trap") stand(up, { a: mix(L.a, c, .35), b: L.b }, x, gy + 17 * u, R * 1.15, q, a); else for (let i = 0; i < 6; i++) { const A = .25 + i / 5 * 2.64; stand(up, { a: mix(L.a, c, .35), b: L.b }, x + Math.cos(A) * R * 1.08, gy + Math.sin(A) * R * .4 + 3, R * .78 * (.8 + rnd(i) * .4), q, a, -Math.cos(A) * .55); } break; }
    case "slow": ell(x, gy, R * 1.05, rgb(c, .8 * a), 2.5, rgb(c, .2 * a)); for (let i = 0; i < 4; i++) { const k = (p * 2.4 + i / 4) % 1, X = x + (i - 1.5) * R * .62, Y = gy - R * .5 + k * R * .55; g.strokeStyle = rgb(c, a * Math.sin(k * Math.PI)); g.lineWidth = 4 * u; g.lineCap = "round"; g.beginPath(); g.moveTo(X - 7 * u, Y - 5 * u); g.lineTo(X, Y + 2 * u); g.lineTo(X + 7 * u, Y - 5 * u); g.stroke(); } break;
    case "up": lit(() => { for (let i = 0; i < 6; i++) { const X = x + (i - 2.5) * R * .42, k = (p * 2 + rnd(i)) % 1, h = R * (.5 + rnd(i + 2) * .7); line(X, gy - k * R * .9, X, gy - k * R * .9 - h * (1 - k), c, a * (1 - k), 4 * u); } }); break;
    case "push": case "drag": { const s = Math.sign(m.x - T.x) || -1, w = e === "push" ? s : -s; for (let i = 0; i < 3; i++) line(x + w * R * (1.15 + i * .12), y + (i - 1) * R * .5, x + w * R * (1.6 + rnd(i) * .8), y + (i - 1) * R * .5, c, a * .85, 4 * u); break; }
    case "charm": for (let i = 0; i < 5; i++) { const k = (p * 1.7 + i / 5) % 1; put("heart", K, x + Math.sin(i * 2.4 + k * 4) * R * .95, y - R * .4 - k * R * 1.05, (9 + i % 3 * 3) * u * (1 - k * .3), 0, a * Math.sin(k * Math.PI)); } g.strokeStyle = rgb(c, .75 * a); g.lineWidth = 4 * u; g.beginPath(); g.arc(x, y, R * 1.13, 0, TAU); g.stroke(); break;
    case "sleep": g.textAlign = "center"; for (let i = 0; i < 3; i++) { const k = (p * 1.3 + i / 3) % 1; g.globalAlpha = a * Math.sin(k * Math.PI); g.font = `800 ${(15 + k * 15) * u}px sans-serif`; g.lineWidth = 4; g.strokeStyle = "rgba(1,8,16,.8)"; g.strokeText("Z", x + R * (.55 + k * .5), y - R * (.4 + k)); g.fillStyle = rgb(mix(c, WH, .4)); g.fillText("Z", x + R * (.55 + k * .5), y - R * (.4 + k)); } g.globalAlpha = 1; break;
    case "fear": for (let i = 0; i < 5; i++) { const q = i / 5 * TAU + t * .002, k = (p * 2 + i / 5) % 1; fume(mix(c, DK, .35), x + Math.cos(q) * R, y + Math.sin(q) * R * .5 - R * .5 - k * R * .4, R * .42, a * .85); } put("soul", K, x - R * .75, y - R * .95 + Math.sin(t * .01) * 4, 17 * u, -.3, a); put("soul", K, x + R * .75, y - R * 1.05 - Math.sin(t * .01) * 4, 14 * u, -2.8, a); break;
    case "taunt": case "berserk": { const k = 1 + Math.sin(t * .02) * .08; for (let i = 0; i < 3; i++) { const q = -2.5 + i * .62; line(x + Math.cos(q) * R * 1.18 * k, y + Math.sin(q) * R * 1.18 * k, x + Math.cos(q) * R * 1.5 * k, y + Math.sin(q) * R * 1.5 * k, c, a, 5 * u); } g.strokeStyle = rgb(c, .85 * a); g.lineWidth = 4 * u; g.beginPath(); g.arc(x, y, R * 1.12 * k, 0, TAU); g.stroke(); break; }
    case "silence": { const X = x + R * .85, Y = y - R * .85, r = 14 * u; g.globalAlpha = a; g.fillStyle = "rgba(6,14,30,.92)"; g.strokeStyle = rgb(c); g.lineWidth = 2.6; g.beginPath(); g.arc(X, Y, r, 0, TAU); g.fill(); g.stroke(); line(X - r * .5, Y, X + r * .5, Y, WH, a, 3 * u); line(X - r * .72, Y + r * .72, X + r * .72, Y - r * .72, [255, 90, 90], a, 3 * u); break; }
    case "blind": for (let i = 0; i < 4; i++) fume(mix(c, DK, .3), x + (i - 1.5) * R * .45, y - R * .2 + Math.sin(t * .004 + i) * 4, R * .42, a * .8); break;
    case "poly": lit(() => { for (let i = 0; i < 6; i++) { const q = i / 6 * TAU + t * .003; put("spark", K, x + Math.cos(q) * R * 1.15, y + Math.sin(q) * R * 1.15, 11 * u, 0, a); } }); put("paw", K, x + R * .8, y - R * .85, 16 * u, 0, a); break;
  } }

  /* the see-through shell of a shield, with six-sided panes */
  const dome = c => made("d" + c, 200, x => { x.translate(100, 100); const r = x.createRadialGradient(0, -14, 20, 0, 0, 94); r.addColorStop(0, rgb(c, .02)); r.addColorStop(.7, rgb(c, .16)); r.addColorStop(1, rgb(c, .62)); x.fillStyle = r; x.beginPath(); x.arc(0, 0, 92, 0, 7); x.fill(); x.save(); x.clip(); x.strokeStyle = rgb(mix(c, WH, .5), .36); x.lineWidth = 2; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { x.beginPath(); for (let e = 0; e < 7; e++) { const A = e / 6 * TAU + TAU / 12; x.lineTo((i + (j & 1) / 2) * 38 + Math.cos(A) * 22, j * 33 + Math.sin(A) * 22); } x.stroke(); } x.restore(); x.strokeStyle = rgb(mix(c, WH, .6), .95); x.lineWidth = 4; x.shadowColor = rgb(c); x.shadowBlur = 8; x.beginPath(); x.arc(0, 0, 92, 0, 7); x.stroke(); });
  const bubble = (L, x, y, r, p, a) => { const k = over(cl(p * 6)); g.globalAlpha = a; g.drawImage(dome(L.a), x - r * k * 1.08, y - r * k * 1.08, r * k * 2.16, r * k * 2.16); g.strokeStyle = rgb(WH, .85 * a); g.lineWidth = 4 * u; g.lineCap = "round"; g.beginPath(); g.arc(x, y, r * k * .88, -2.7 + p * 2.4, -2 + p * 2.4); g.stroke(); g.globalAlpha = 1; };

  const THRUST = new Set(["sword", "spear", "needle", "dagger", "crescent", "staff", "trident", "scissors", "horn", "glaive", "link"]), SLAM = new Set(["axe", "hammer", "fist", "cleaver", "anchor", "shield"]), FLOAT = new Set(["spirit", "soul", "void", "pixie", "star", "petal", "arcane"]), TAIL = { bolt: 220, home: 220, shard: 160, boom: 140, beam: 240, slash: 60, cast: 0 };

  function draw(g0, F, now, S){
    g = g0; u = F.u; R = F.R; rich = S.rich; t = now; const { V, H, L: ST } = F, lk = f => look(F, f.k), dep = z => 1.08 - z * .0004; { const y0 = H * HYof(V); sy = z => y0 - z * H * HZ; }
    /* a big hit holds everyone still for a blink, then they catch up. Sparks keep flying, so it feels heavy, not stuck */
    let T0 = now; if (rich) for (const h of F.hits) if (h.big && h.w && now >= h.t) { const d = now - h.t; if (d < 70) T0 = h.t; else if (d < 200) T0 = h.t + (d - 70) / 130 * 200; }
    const where = (w, at) => { const p = F.start[w], o = { x: p.x, z: p.z, y: 0, v: 0, gone: 0 }; for (const s of F.seg[w]) { if (at < s.t0) break; const k = cl((at - s.t0) / Math.max(1, s.t1 - s.t0)), e = s.ease === "out" ? outC(k) : s.ease === "in" ? k * k * (3 - 2 * k) * .4 + k * .6 : s.walk ? k : io(k); o.x = lerp(s.a.x, s.b.x, e); o.z = lerp(s.a.z, s.b.z, e); o.y = s.arc && k < 1 ? Math.sin(k * Math.PI) * s.arc : 0; o.v = s.dash && k < 1 ? 1 : 0; o.gone = s.gone && at < s.t1 + s.gone ? 1 : 0; o.walk = s.walk && k < 1; } return o; };
    const m = where("m", T0), T = where("t", T0), P = f => cl((T0 - f.t0) / (f.t1 - f.t0)), raw = f => (T0 - f.t0) / (f.t1 - f.t0), on = F.fx.filter(f => T0 >= f.t0 && T0 < f.t1 + (f.hold || 0) + (TAIL[f.type] || 0)), body = p => sy(p.z) - R * .9 - (p.y || 0), dead = F.f >= 1 && now > F.last + 60, mb = body(m), tb = body(T);
    /* the camera leans in, kicks a little away from a big hit, and closes in on the last one */
    g.setTransform(S.k, 0, 0, S.k, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; let sx = 0, syy = 0, zm = 1; const fin = F.last ? now - F.last : -1;
    if (rich && !S.steady) { for (const h of F.hits) if (h.big && h.w && now >= h.t && now < h.t + 280) { const d = now - h.t, q = (1 - d / 280) ** 2 * 10 * u, s = Math.sign(h.x - m.x) || 1; sx += Math.cos(d * .055) * q * s; syy += Math.sin(d * .075) * q * .55; } zm = 1.02 + .045 * io(cl((now - 300) / (F.end - 300))) + (fin > 0 && fin < 700 ? .035 * Math.sin(cl(fin / 700) * Math.PI) : 0); }
    const cx = lerp(V / 2, (m.x + T.x) / 2, rich && !S.steady ? .35 : 0), cy = H * .56, lo = Math.min(m.x, T.x, F.al ? F.al.x : V) - R * 1.25, hi = Math.max(m.x, T.x) + R * 1.25; zm = Math.max(1, Math.min(zm, (V - cx) / Math.max(1, hi - cx), cx / Math.max(1, cx - lo))); /* nobody is pushed out of the picture */ const seen = [cx - (cx + sx) / zm, cx + (V - cx - sx) / zm]; g.translate(cx + sx, cy + syy); g.scale(zm, zm); g.translate(-cx, -cy); g.drawImage(S.bg, 0, 0, V, H);
    const th = look(F, "Q"); if (rich) lit(() => { for (let i = 0; i < 12; i++) { const k = (now * .00005 * (.6 + rnd(i)) + rnd(i + 3)) % 1; puff(i % 3 ? th.a : GOLD, (rnd(i) * V + Math.sin(now * .0006 + i) * 22), H * (.95 - k * .75), (2.5 + rnd(i + 7) * 3.5) * u, .75 * Math.sin(k * Math.PI)); } });
    /* light on the floor from whoever has just cast or been hit */ lit(() => { for (const h of F.hits) { const q = (now - h.t) / 420; if (h.w && q >= 0 && q < 1 && !h.aa) { const L = look(F, h.k), r = (h.big ? 250 : 170) * u; g.globalAlpha = (1 - q) * .5; g.drawImage(glow(L.a), h.x - r, sy(h.z) - r * .4, r * 2, r * .8); } } });

    /* ---- burns, frost and cracks left behind, then where to aim */
    const goes = f => { const s = F.seg.m.find(q => q.t0 >= f.t0 && q.t0 < f.t1 + 260 && !q.walk); return s ? s.b : null; };
    lit(() => { for (const h of F.hits) { const q = (now - h.t) / 1300; if (h.w && !h.aa && q >= 0 && q < 1 && (h.big || h.first)) { const L = look(F, h.k); mark(L.fl, L.a, h.x, sy(h.z), (h.big ? 96 : 66) * u, h.t, .5 * (1 - q) ** 1.5); } } });
    const lc = S.still && F.fx.filter(f => f.type === "cast" && now >= f.t0).pop(); /* with motion off the pictures stand still, so the aim line stays in them */
    for (const f of F.fx) if (f.type === "cast") { const rel = f.t1 + 90, a = S.still ? (f === lc ? .8 : 0) : now < f.t0 ? 0 : now < rel ? cl((now - f.t0) / 110) : 1 - (now - rel) / 170; if (a > 0) aim(lk(f), f, S.still || now > f.t1 ? f.from : m, S.still || now > f.t1 ? f.to : T, goes(f), a, H); }

    /* ---- on the ground */
    for (const f of on) { const p = P(f), L = lk(f), A = Math.min(1, p * 7, (1 - p) * 5); switch (f.type) {
      case "ring": { const r = (f.big ? 100 : 78) * u, x = f.to.x, y = sy(f.to.z); lit(() => { mark(L.fl, L.a, x, y, r * (f.stay ? 1 : .5 + .5 * outC(p)), now * .0012, f.stay ? A : .4 + p * .6); }); ell(x, y, r, rgb(L.a, .9 * (f.stay ? A : 1)), 2.5, rgb(L.a, .13 * (f.stay ? A : 1))); if (!f.stay) ell(x, y, r * outC(p), rgb(WH, .5), 1.5, rgb(L.a, .16)); break; }
      case "nova": { const e = outC(p), r = (f.big ? 225 : 178) * u * e, x = f.at.x, y = sy(f.at.z), q = 1 - p; lit(() => { mark(L.fl, L.a, x, y, r, p * .8, q * .95); ell(x, y, r, rgb(L.a, q), 11 * u * q + 1.5, rgb(L.a, .16 * q)); ell(x, y, r * .82, rgb(L.b, q * .8), 4 * u * q + 1); }); six(x, y, r * 1.06, .52, WH, q * .7, 2.4, .46); break; }
      case "aura": { const r = (f.big ? 185 : 152) * u, y = sy(m.z), q = (p * 3) % 1; lit(() => { mark(L.fl, L.a, m.x, y, r, now * .0016, A * .85); ell(m.x, y, r, rgb(L.a, .85 * A), 3); ell(m.x, y, r * q, rgb(L.b, .7 * A * (1 - q)), 5 * u * (1 - q) + 1); }); break; }
      case "wall": { const X = f.to.x + f.d.x * 30 * u, Z = f.to.z + f.d.z * 30 * u; lit(() => line(X + f.d.z * 150 * u, sy(Z - f.d.x * 170 * u), X - f.d.z * 150 * u, sy(Z + f.d.x * 170 * u), L.a, A * .8, 9 * u)); break; }
      case "trap": { const y = sy(f.at.z), q = (now * .0014) % 1; ell(f.at.x, y, 34 * u, rgb(L.a, .95 * A), 2.2, `rgba(4,12,22,${.6 * A})`); lit(() => { mark(L.fl, L.a, f.at.x, y, 33 * u, now * .001, A * .9); ell(f.at.x, y, 34 * u * (1 + q * .7), rgb(L.a, .6 * A * (1 - q)), 1.8); }); break; }
      case "cage": lit(() => mark(L.fl, L.a, f.to.x, sy(f.to.z), 106 * u, now * .0008, A * .9)); ell(f.to.x, sy(f.to.z), 104 * u, rgb(L.a, .8 * A), 3, rgb(L.a, .1 * A)); break;
      case "cone": case "spray": { if (f.around) break; const b = f.type === "spray" ? m : f.from, dx = f.to.x - b.x, dz = f.to.z - b.z, d = Math.hypot(dx, dz) || 1, a0 = Math.atan2(dz, dx), len = Math.max(d + 60 * u, 190 * u), w = f.type === "spray" ? .27 : .5, k = f.type === "spray" ? 1 : outC(cl(p * 2)), r = g.createRadialGradient(b.x, sy(b.z), 0, b.x, sy(b.z), len); r.addColorStop(0, rgb(L.a, .5 * (f.type === "spray" ? A * .6 : 1 - p))); r.addColorStop(1, rgb(L.a, 0)); g.fillStyle = r; g.beginPath(); g.moveTo(b.x, sy(b.z)); for (let i = 0; i <= 12; i++) { const q = a0 - w + w * 2 * i / 12; g.lineTo(b.x + Math.cos(q) * len * k, sy(b.z + Math.sin(q) * len * k)); } g.fill(); break; }
      case "buff": lit(() => { mark(L.fl, L.a, m.x, sy(m.z), R * (1.05 + .6 * outC(p)), now * .003, (1 - p) * .95); }); break;
      case "ally": if (F.al && p > .4) lit(() => mark(L.fl, L.a, F.al.x, sy(F.al.z), R * 1.5, now * .002, Math.min(1, (1 - p) * 3) * .9)); break; } }

    /* ---- behind the people: beams, blasts and whatever breaks out of the floor */
    const path = (a, b) => { const x1 = a.x, y1 = sy(a.z) - R * .9, x2 = b.x, y2 = sy(b.z) - R * .9, d = Math.hypot(x2 - x1, y2 - y1) || 1, c = (x2 - x1) / d, s = (y2 - y1) / d, s0 = R * .95, s1 = Math.max(s0 + 8, d - R * .85); return { c, s, d, s0, s1, ang: Math.atan2(s, c), x1, y1, x2, y2, at: (k, o = 0) => { const q = s0 + (s1 - s0) * k; return [x1 + c * q - s * o, y1 + s * q + c * o]; } }; };
    for (const f of on) { const p = P(f), L = lk(f); switch (f.type) {
      case "beam": { const long = f.t1 - f.t0 > 600, q = raw(f), a = q < 1 ? 1 : 1 - (now - f.t1) / 240, op = q < 1 ? over(cl(p * (long ? 14 : 5))) : 1, s = path(m, f.to), w = (f.big ? 25 : 14) * u * op * (.92 + Math.sin(now * .05) * .08) * (q < 1 ? 1 : a * a), e = (V * 1.25 - s.x1) / Math.max(.2, Math.abs(s.c)), n = 11, P1 = Array.from({ length: n }, (_, i) => { const k = R * .8 + (e - R * .8) * i / (n - 1); return [s.x1 + s.c * k, s.y1 + s.s * k]; }); if (a <= 0) break;
        lit(() => { rib(P1.map(z => [z[0], z[1] + R * .9]), w * 1.7, L.a, .35 * a, { hot: 0, even: 1 }); rib(P1, w, L.a, a, { even: 1 }); for (const z of [1, -1]) { const m2 = rich ? 26 : 12, PP = Array.from({ length: m2 }, (_, i) => { const k = R * .8 + (e - R * .8) * i / (m2 - 1), o = L.tr === "zap" ? (rnd(Math.floor(now / 42) * 5 + i * z) - .5) * w * 5 : Math.sin(i * .9 * z - now * .03) * w * 1.7; return [s.x1 + s.c * k - s.s * o, s.y1 + s.s * k + s.c * o]; }); rib(PP, w * .22, z > 0 ? L.b : L.a, a * .9, { even: 1 }); } });
        for (let i = 0; i < (rich ? 14 : 5); i++) { const k = (now * .0011 + rnd(i)) % 1, d = R + k * (e - R), o = (rnd(i + 4) - .5) * w * 4.4; put(L.bit, L, s.x1 + s.c * d - s.s * o, s.y1 + s.s * d + s.c * o, (7 + rnd(i) * 5) * u, s.ang, a * Math.sin(k * Math.PI)); } break; }
      case "crack": { const dx = f.to.x - f.from.x, dz = f.to.z - f.from.z, sl = SLAM.has(L.g), th2 = THRUST.has(L.g), n = 9; if (th2) { const s = path(f.from, f.to), k = outC(cl(p * 3)), a = cl((1 - p) * 1.8), l = s.d + R * .9, A2 = [0, .25, .5, .75, 1].map(q => [s.x1 + s.c * (R * .7 + (l - R * .7) * k * q), s.y1 + s.s * (R * .7 + (l - R * .7) * k * q) + R * .22]); lit(() => { rib(A2, (f.big ? 20 : 14) * u * (1 - p * .6), L.a, a, { lens: 1 }); for (const z of [-1, 1]) rib(A2.map((q, i) => [q[0], q[1] + z * Math.sin(i / 4 * Math.PI) * 24 * u * k]), 5 * u, L.b, a * .85, { lens: 1 }); }); const d = R * 1.1 + (s.d - R * .1) * k; put(L.g, L, s.x1 + s.c * d, s.y1 + s.s * d + R * .22, 40 * u, s.ang, cl((.75 - p) * 5), { still: 1 }); }
        else lit(() => line(f.from.x, sy(f.from.z), lerp(f.from.x, f.from.x + dx * 1.12, outC(cl(p * 2.4))), sy(f.from.z + dz * 1.12 * outC(cl(p * 2.4))), L.a, (1 - p) * .9, 8 * u * (1 - p) + 1.5));
        if (!th2) for (let i = 1; i <= n; i++) { const q = i / n * 1.12, v = cl((p * 2.6 - q) * 3), fd = cl(1.5 - (p * 2.6 - q) * 1.05); if (v <= 0 || fd <= 0) continue; const x = f.from.x + dx * q + (rnd(i) - .5) * 14 * u, y = sy(f.from.z + dz * q), gl = sl ? "pillar" : GL[L.g] && flag(L.g, "u") && L.g !== "smoke" ? L.g : L.up; if (q < .22) continue; stand(gl, L, x, y + (i % 2 ? 7 : -5) * u, (f.big ? 92 : 64) * u * (.7 + rnd(i + 3) * .5) * (.75 + q * .3), over(v) * fd, 1, (rnd(i + 8) - .5) * .5 + (dx > 0 ? .16 : -.16)); if (sl || L.bu === "dust") fume(mix(L.a, [120, 116, 110], .6), x, y - v * 18 * u, 24 * u * (1 + v * .5), fd * .6); } if (sl && p < .5) { const k = outC(cl(p * 5)); put(L.g, L, f.from.x + dx * .3, sy(f.from.z + dz * .3) - R * (2.3 - 1.6 * k), 40 * u, -.9 + 1.9 * k, cl((.5 - p) * 5)); } break; }
      case "wall": { const a = Math.min(1, p * 9, (1 - p) * 5), px = -f.d.z, pz = f.d.x, l = []; for (let i = -4; i <= 4; i++) l.push([f.to.x + f.d.x * 34 * u + px * i * 36 * u, f.to.z + f.d.z * 34 * u + pz * i * 42 * u, i]); l.sort((q, r) => r[1] - q[1]); const gl = flag(L.g, "u") || THRUST.has(L.g) || L.g === "feather" ? L.g : L.up; for (const [x, z, i] of l) stand(gl, L, x, sy(z), (f.big ? 118 : 90) * u * (.85 + rnd(i + 9) * .3), over(cl(p * 8 - Math.abs(i) * .14)) * cl((1 - p) * 6), a, L.up === "tornado" ? Math.sin(now * .01 + i) * .1 : 0); break; }
      case "blast": { const r = (f.small ? 58 : f.big ? 142 : 100) * u, e = outC(p), x = f.to.x, y = sy(f.to.z); lit(() => ell(x, y, r * e, rgb(L.a, 1 - p), 9 * u * (1 - p) + 1.5, rgb(L.a, .2 * (1 - p)))); six(x, y, r * e * .8, .52, L.b, (1 - p) * .9, 3 * u, .46); if (!f.low || rich) burst(L, x, y - R * .35, y, p, r * .95, f.t0, 0); break; }
      case "slash": if (f.thru) { const e = outC(cl(p * 1.5)), a = cl((1 - p) * 2.2), sz = (f.big ? 40 : 30) * u, sd = f.t0; const q0b = -.35 + rnd(sd) * .2, l = R * 2.3, PP = [-1, -.5, 0, .5, 1].map(k => [T.x + Math.cos(q0b) * l * (k * .5 + e - .5) , tb + Math.sin(q0b) * l * (k * .5 + e - .5) + R * .15]); lit(() => { rib(PP, 12 * u * a + 1, L.a, a, { lens: 1 }); rib(PP.map(z => [z[0], z[1] + 13 * u]), 5 * u, L.b, a * .8, { lens: 1 }); }); put(L.g, L, PP[4][0], PP[4][1], sz, q0b, a, { still: 1 }); } break;
      case "cage": { const a = Math.min(1, p * 6, (1 - p) * 4); for (let i = 0; i < 11; i++) { const q = i / 11 * TAU + .2; if (Math.sin(q) >= 0) continue; stand(flag(L.g, "u") ? L.g : "crystal", L, f.to.x + Math.cos(q) * 104 * u, sy(f.to.z) + Math.sin(q) * 104 * .46 * u, 74 * u, over(cl(p * 8 - i * .1)), a); } break; }
      case "buff": { const k = over(cl(p * 5)); if (L.g !== "smoke") put(L.g, L, m.x, mb - R * .15, R * (f.big ? 1.95 : 1.6) * k * (1 + p * .15), flag(L.g, "r") ? 0 : -Math.PI / 2, (1 - p) * .85, { still: 0 }); lit(() => { for (let i = 0; i < 3; i++) { const PP = []; for (let j = 0; j < 9; j++) { const z = j / 8, A = i / 3 * TAU + z * 3.4 + p * 5; PP.push([m.x + Math.cos(A) * R * 1.25, sy(m.z) - z * R * 2.3 * outC(cl(p * 2)) + Math.sin(A) * R * .4]); } rib(PP, 5 * u, i ? L.a : L.b, (1 - p), { lens: 1 }); } }); break; }
      case "shield": lit(() => puff(L.a, m.x, mb, R * 2, .5 * (1 - p))); break; } }
    /* hits: the half of each burst that belongs behind the target */
    for (const h of F.hits) { const p = (now - h.t) / (h.aa ? 320 : 560); if (!h.w || p < 0 || p >= 1) continue; const L = look(F, h.k), y = sy(h.z) - R * .9; if (h.aa || h.w < .3) { lit(() => { puff(L.a, h.x, y, R * 1.7, (1 - p) ** 2 * .8); }); six(h.x, y, R * (1.02 + outC(p) * .4), .52, L.a, (1 - p) * .8, 4 * u * (1 - p) + 1); } else burst(L, h.x, y, sy(h.z), p, (h.big ? 122 : 82) * u, h.t, 0); }

    /* whatever flies. lay 0 is behind the people: things that pass through someone go behind them, so the target's face is never hidden */
    const flying = lay => { for (const f of on) { const p = P(f), L = lk(f), q0 = raw(f), D = f.t1 - f.t0, sd = f.t0 + (f.j || 0) * 9; switch (f.type) {
      case "bolt": { const s = path(f.from, f.to), sz = (f.big ? 52 : f.small ? 23 : 40) * u * (f.map ? 1 + p * .25 : 1), n = f.burst ? 5 : 1, end = f.pierce ? 1.5 : 1, wob = FLOAT.has(L.mn) && !f.small ? 9 * u : 0, at = k => s.at(k, Math.sin(k * 7 + sd) * wob * Math.sin(cl(k) * Math.PI)); if ((q0 > 1 && n < 2) !== !lay) break; const bk = 1 - cl((now - f.t0) / 150); if (bk > 0 && bk < 1) { const q = s.at(-.02); lit(() => { puff(L.a, q[0], q[1], 34 * u * (2 - bk), bk); for (let i = -2; i <= 2; i++) line(q[0], q[1], q[0] + Math.cos(s.ang + i * .34) * 34 * u * (1.5 - bk), q[1] + Math.sin(s.ang + i * .34) * 34 * u * (1.5 - bk), L.b, bk, 3 * u); }); if (L.bu === "boom") fume([120, 116, 126], q[0], q[1], 24 * u * (2 - bk), bk * .7); }
        if (f.map && rich) lit(() => { for (let i = 0; i < 14; i++) { const k = (rnd(i) + now * .0022) % 1, o = (rnd(i + 5) - .5) * 260 * u, X = V * (1 - k) * 1.2 - V * .1; line(X, s.y1 + o + s.s * (X - s.x1), X - 90 * u * s.c, s.y1 + o + s.s * (X - 90 * u - s.x1), i % 2 ? L.a : WH, .34 * Math.min(1, p * 6), 2 * u); } });
        for (let j = 0; j < n; j++) { const q1 = q0 - j * .2; if (q1 < 0) continue; const q = Math.min(q1, end), a = (q1 <= end ? 1 : 1 - (q1 - end) * D / 220) * (q > 1 ? 1 - (q - 1) / .5 * .8 : 1); if (a <= 0) continue; trail(L, at, q, f.map ? .75 : f.small ? .34 : .5, sz * (f.small ? .34 : .42), a, sd + j * 5); if (q1 <= end) { const z = at(q); lit(() => puff(L.a, z[0], z[1], sz * 1.5, .6 * a)); put(L.g, L, z[0], z[1], sz * (n > 1 ? .7 : 1), s.ang, a); } } break; }
      case "home": { const s = path(f.from, f.to), sz = (f.big ? 46 : f.n > 3 ? 23 : f.n > 1 ? 27 : 35) * u, bend = ((f.j || 0) % 2 ? 1 : -1) * (34 + Math.floor((f.j || 0) / 2) * 26) * u * (f.bounce ? .35 : 1), at = k => k <= 1 ? s.at(k, Math.sin(k * Math.PI) * bend) : [s.x2 + R * .8 * s.c + (k - 1) * 260 * u, s.y2 + (k - 1) * 150 * u - Math.sin((k - 1) * 2 * Math.PI) * 26 * u], end = f.bounce ? 1.5 : 1, q = Math.min(q0, end), a = (q0 <= end ? 1 : 1 - (q0 - end) * D / 220) * (q > 1 ? 1 - (q - 1) * 1.4 : 1); if (a <= 0 || (f.bounce && q0 > 1) !== !lay) break; trail(L, at, q, .5, sz * .42, a, sd); if (q0 <= end) { const z = at(q), y = at(Math.max(0, q - .03)); lit(() => puff(L.a, z[0], z[1], sz * 1.5, .6 * a)); put(L.g, L, z[0], z[1], sz, Math.atan2(z[1] - y[1], z[0] - y[0]), a); } break; }
      case "shard": { if (!!f.back !== !lay) break; const a0 = Math.atan2(f.to.z - f.from.z, f.to.x - f.from.x) + f.ang, dd = Math.hypot(f.to.x - f.from.x, f.to.z - f.from.z), far = f.over ? dd * 1.14 : f.back ? dd : dd - R * .6, at = k => { const d = R * .8 + (far - R * .8) * (f.back ? k * k : outC(cl(k))) , w = f.back ? 1 - k : 1; return [f.from.x + Math.cos(a0) * d, sy(f.from.z + Math.sin(a0) * d) - R * .85]; }, q = Math.min(1, q0), a = (q0 <= 1 ? 1 : 1 - (q0 - 1) * D / 160) * (f.over ? 1 - q * .75 : 1); if (a <= 0) break; const z = at(q), y = at(Math.max(0, q - .06)); trail(L, at, q, .55, 9 * u, a, sd, 8); if (q0 <= 1) put(L.g, L, z[0], z[1], 23 * u, Math.atan2(z[1] - y[1], z[0] - y[0] || .01), a); break; }
      case "boom": { const dx = f.to.x - f.from.x, dz = f.to.z - f.from.z, at = k => { const out = k < .5, e = out ? outC(k * 2) : 1 - io(cl((k - .5) * 2)), b = out ? f.from : m, bow = Math.sin((out ? k * 2 : 2 - k * 2) * Math.PI) * (out ? 46 : -54) * u; return [lerp(b.x, f.to.x + dx * .24, e), sy(lerp(b.z, f.to.z + dz * .24, e) + bow) - R * .9]; }, q = cl(q0), a = q0 <= 1 ? 1 : 1 - (q0 - 1) * D / 140, sz = (f.big ? 48 : 38) * u, z = at(q); if (a <= 0 || (Math.hypot(z[0] - T.x, z[1] - tb) < R * 1.4) !== !lay) break; trail(L, at, q, .2, sz * .42, a, sd, 13); if (q0 <= 1) { lit(() => { puff(L.a, z[0], z[1], sz * 1.7, .8); g.strokeStyle = rgb(L.b, .9); g.lineWidth = 3 * u; g.beginPath(); g.arc(z[0], z[1], sz * .95, now * .02, now * .02 + 2.4); g.stroke(); g.beginPath(); g.arc(z[0], z[1], sz * .95, now * .02 + 3.14, now * .02 + 5.5); g.stroke(); }); put(L.g, L, z[0], z[1], sz, 0, a); } break; }
      case "spin": { const a = Math.min(1, p * 7, (1 - p) * 5), r = (f.big ? 148 : 122) * u, y = sy(m.z) - R * .62, q = p * 15, n = 2; for (let i = 0; i < n; i++) { const A0 = q + i * Math.PI, PP = []; if ((Math.sin(A0) < 0) !== !lay) continue; for (let j = 0; j < 12; j++) { const z = A0 - (1 - j / 11) * 2.1; PP.push([m.x + Math.cos(z) * r, y + Math.sin(z) * r * .48]); } lit(() => { rib(PP, 13 * u, i ? L.b : L.a, a); rib(PP.map(z => [z[0], z[1] + 13 * u]), 5 * u, L.b, a * .7); }); put(L.g, L, m.x + Math.cos(A0) * r, y + Math.sin(A0) * r * .48, 30 * u, Math.atan2(Math.sin(A0) * .48, Math.cos(A0)), a, { still: 1 }); } break; }
      case "spray": { if (lay) break; const dx = f.to.x - m.x, dz = f.to.z - m.z, d = Math.hypot(dx, dz) + 70 * u, a0 = Math.atan2(dz, dx), n = rich ? 30 : 13, fire = L.mn === "fire", gun = L.mn === "gun" || L.mn === "light" || L.mn === "bomb", a1 = path(m, f.to); lit(() => { for (let i = 0; i < n; i++) { const q = p * 5.6 - i * (5.6 / n) * .62; if (q < 0 || f.t1 - T0 < 170 && q % 1 < .4) continue; const k = q % 1, w = Math.floor(q), aim0 = i % 3 === 0, r1 = rnd(i * 3 + w * 7), A = f.around ? (aim0 ? a0 : r1 * TAU) : a0 + (aim0 ? (r1 - .5) * .1 : (r1 - .5) * .48), dd = f.around ? (aim0 ? d - 100 * u : 190 * u) : d * (aim0 ? .84 : 1), l = R * .8 + (dd - R * .8) * k, X = m.x + Math.cos(A) * l, Y = sy(m.z + Math.sin(A) * l) - R * .8, B = Math.atan2(-Math.sin(A) * H * HZ, Math.cos(A)), ln = 46 * u; if (fire) puff(k < .45 ? L.b : L.a, X, Y, (13 + 30 * k) * u, .75 * (1 - k)); else rib([[X - Math.cos(B) * ln, Y - Math.sin(B) * ln], [X - Math.cos(B) * ln * .5, Y - Math.sin(B) * ln * .5], [X, Y]], 5.5 * u, i % 2 ? L.a : L.b, 1 - k * .5); if ((fire ? i % 3 === 0 : !gun || i % 4 === 0)) put(fire ? "tongue" : L.g, L, X, Y, (fire ? 13 + 13 * k : 15) * u, B, 1 - k * .6); } const fz = .7 + Math.abs(Math.sin(now * .05)) * .6; if (!f.around) { puff(L.a, a1.x1 + a1.c * R * 1.1, a1.y1 + a1.s * R * 1.1, 38 * u * fz, .95); if (gun) put("spark", L, a1.x1 + a1.c * R * 1.15, a1.y1 + a1.s * R * 1.15, 25 * u * fz, 0, .95); } else six(m.x, mb, R * 1.35, now * .012, L.a, .9, 4 * u); }); if (gun) for (let i = 0; i < (rich ? 6 : 2); i++) { const k = (p * 4 + i / 6) % 1; put("shell", { a: GOLD, b: GOLD }, m.x - k * 34 * u - 8, mb - R * .3 + (k * k * 130 - 60 * k) * u, 6.5 * u, k * 9, 1 - k, { still: 1 }); } break; }
      case "cone": { if (lay) break; const b = f.from, dx = f.to.x - b.x, dz = f.to.z - b.z, d = Math.hypot(dx, dz) || 1, a0 = Math.atan2(dz, dx), len = Math.max(d + 50 * u, 185 * u), W = .5; for (let j = 0; j < 3; j++) { let k = cl(p * 1.7 - j * .2); if (k <= 0 || k >= 1) continue; const f1 = 1 - k; if (f.rev) k = 1 - k; const PP = []; for (let i = 0; i < 9; i++) { const q = a0 + (i / 8 * 2 - 1) * W, l = R * .7 + (len - R * .7) * outC(k); PP.push([b.x + Math.cos(q) * l, sy(b.z + Math.sin(q) * l) - R * .55]); } lit(() => rib(PP, (15 - j * 3) * u, j % 2 ? L.b : L.a, f1 * .95, { lens: 1 })); } const n = rich ? 16 : 6; for (let i = 0; i < n; i++) { let k = cl(p * 1.6 - rnd(i) * .35); if (k <= 0 || k >= 1) continue; const f1 = Math.sin(k * Math.PI); if (f.rev) k = 1 - k; const q = a0 + (rnd(i + sd) * 2 - 1) * W * .9, l = R * .8 + (len - R * .8) * outC(k), X = b.x + Math.cos(q) * l, Y = sy(b.z + Math.sin(q) * l) - R * .55; put(L.bit, L, X, Y, 14 * u, Math.atan2(Math.sin(q) * .36, Math.cos(q)), f1); if (L.mn === "fire" && i % 2) lit(() => puff(L.a, X, Y, 30 * u, f1 * .6)); } if (THRUST.has(L.g) || SLAM.has(L.g) || L.g === "scythe" || L.g === "claw") { const k = outC(cl(p * 2.6)), q = Math.atan2(sy(f.to.z) - sy(b.z), dx) - 1.1 + 2.2 * k; put(L.g, L, b.x + Math.cos(q) * R * 1.6, sy(b.z) - R * .9 + Math.sin(q) * R * 1.3, 40 * u, q, cl((.75 - p) * 4), { still: 1 }); } else if (L.g !== L.bit && p < .6) { const k = outC(cl(p * 1.8)), l = R + (d - R * 1.9) * (f.rev ? 1 - k : k); put(L.g, L, b.x + Math.cos(a0) * l, sy(b.z + Math.sin(a0) * l) - R * .85, 36 * u, Math.atan2(sy(f.to.z) - sy(b.z), dx), cl((.6 - p) * 4)); } break; } } } };
    flying(0);

    /* ---- people, the far one first */
    const tok = (p, c, o) => { if (o.alpha <= .01) return; const s = dep(p.z), r = R * s * (o.sc || 1), x = p.x + (o.dx || 0), y = sy(p.z) - R * .9 - (p.y || 0) + (o.dy || 0) + (p.walk ? Math.abs(Math.sin(now * .018)) * -5 : 0), hi = 1 - Math.min(.45, (p.y || 0) / 260); if (!o.bare) { g.globalAlpha = .55 * o.alpha; g.fillStyle = "#01060C"; g.beginPath(); g.ellipse(x, sy(p.z) + 3, r * hi, r * .36 * hi, 0, 0, TAU); g.fill(); } g.globalAlpha = o.alpha; g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); if (o.sq) g.scale(1 + o.sq, 1 - o.sq); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = "#0A1730"; g.fill(); g.save(); g.clip(); const im = c && S.pic("champ"), sp = A && A.sprites.champ; if (im && A.idx[c.id] != null) { const n = A.idx[c.id], w = im.width / sp.cols; g.drawImage(im, n % sp.cols * w + 2, Math.floor(n / sp.cols) * w + 2, w - 4, w - 4, -r, -r, r * 2, r * 2); } else dummy(r); if (o.wash) { g.fillStyle = o.wash; g.fillRect(-r, -r, r * 2, r * 2); } if (o.flash) { g.fillStyle = `rgba(255,255,255,${o.flash})`; g.fillRect(-r, -r, r * 2, r * 2); } if (o.grey) { g.fillStyle = `rgba(8,14,26,${o.grey})`; g.fillRect(-r, -r, r * 2, r * 2); } g.restore(); g.lineWidth = 5 * u + 1.5; g.strokeStyle = "rgba(1,8,16,.9)"; g.beginPath(); g.arc(0, 0, r + 1, 0, TAU); g.stroke(); g.lineWidth = 3.4 * u + 1; g.strokeStyle = o.ring; g.stroke(); if (!o.bare) { g.fillStyle = o.ring; for (let i = 0; i < 4; i++) { const q = i * Math.PI / 2, X = Math.cos(q) * (r + 2), Y = Math.sin(q) * (r + 2), z = 5.5 * u; g.beginPath(); g.moveTo(X, Y - z); g.lineTo(X + z, Y); g.lineTo(X, Y + z); g.lineTo(X - z, Y); g.fill(); } } g.restore(); g.globalAlpha = 1; };
    let mAl = m.gone ? 0 : 1, mdx = 0, mdy = 0, msq = m.v ? .1 : 0; const face = Math.atan2(tb - mb, T.x - m.x); for (const f of on) { if (f.type === "hide") mAl = Math.min(mAl, .3 + .7 * cl((P(f) - .8) * 5)); if (f.type === "lunge") { const q = Math.sin(P(f) * Math.PI) * 26 * u; mdx += f.d.x * q; mdy -= f.d.z * q * .5; } if (f.type === "cast" && f.k !== "AA") { const q = Math.sin(P(f) * Math.PI * .5) * 7 * u; mdx -= Math.cos(face) * q; mdy -= Math.sin(face) * q; msq -= .035 * P(f); } }
    let fl = 0, tdx = 0, tsc = 1, tal = 1, dy = 0, gr = 0; for (const h of F.hits) if (h.w && now >= h.t && now < h.t + 150) { const q = 1 - (now - h.t) / 150; fl = Math.max(fl, q * .3); tdx = Math.sin(now * .09) * 5 * q * u; } for (const f of on) if (f.type === "gulp") { const q = P(f); tal = q < .12 || q > .88 ? .5 : 0; } if (dead) { const q = cl((now - F.last - 60) / 420); tsc = 1 - .12 * q; tal *= 1 - .4 * q; dy = R * .3 * q; gr = .6 * q; } const ccOn = on.filter(f => f.type === "cc"); if (ccOn.some(f => f.e === "fear")) tdx += Math.sin(now * .06) * 3 * u; const wash = ccOn.find(f => ["charm", "fear", "poly", "sleep"].includes(f.e));
    const drawT = () => tok(T, F.foe, { ring: F.vs ? "#E9D29B" : F.foe ? "#FF5A6E" : "#C9A355", alpha: tal, flash: fl, dx: tdx, dy, sc: tsc, grey: gr, wash: wash && rgb(hex(CC[wash.e]), .26 * Math.min(1, (1 - P(wash)) * 4)), rot: T.y > 4 ? Math.sin(T.y * .03) * .22 : 0 }), drawM = () => tok(m, F.c, { ring: F.vs ? "#FF5A6E" : "#E9D29B", alpha: mAl, dx: mdx, dy: mdy, sq: msq });
    /* a dash leaves copies of you and a streak behind */
    for (const f of on) if (f.type === "trail") { const L = lk(f), D = f.t1 - f.t0, a = 1 - P(f), at = k => { const q = where("m", f.t0 + k * D); return [q.x, body(q)]; }; if (rich) for (let i = 3; i > 0; i--) { const q = where("m", T0 - i * 44); if (Math.hypot(q.x - m.x, q.z - m.z) > 12) tok(q, F.c, { ring: rgb(L.a), alpha: .34 * a * (1 - i * .2), wash: rgb(L.a, .55), bare: 1, sc: 1 - i * .05 }); } trail(L, at, P(f), .85, R * .34, Math.min(1, a * 1.5), f.t0, 13); if (rich) lit(() => { const w = where("m", f.t0), w2 = m; for (let i = 0; i < 6; i++) { const o = (i - 2.5) * R * .32, k = rnd(i + f.t0) * .4; if (Math.hypot(w2.x - w.x, w2.z - w.z) > 40) line(lerp(w.x, w2.x, k), lerp(body(w), body(w2), k) + o, lerp(w.x, w2.x, k + .45), lerp(body(w), body(w2), k + .45) + o, i % 2 ? L.b : L.a, a * .5, 2.2 * u); } }); }
    if (F.al) tok({ ...F.al, y: 0 }, F.mate, { ring: "#45E29A", alpha: .97, sc: .86 });
    const ghost = () => { for (const f of on) if (f.type === "ghost") { const k = outC(P(f)), L = lk(f), q = { x: lerp(f.from.x, f.to.x, k), z: lerp(f.from.z, f.to.z, k), y: 0 }; lit(() => { chainTo(L, T.x, tb, q.x, body(q), 9 * u, .7, 0); puff(L.a, q.x, body(q), R * 1.7, .5); }); tok(q, F.foe, { ring: rgb(L.a), alpha: .7, wash: rgb(L.a, .45) }); } };
    if (T.z >= m.z) { drawT(); ghost(); drawM(); } else { drawM(); drawT(); ghost(); }

    /* ---- in front of the people */
    flying(1);
    for (const f of on) { const p = P(f), L = lk(f), q0 = raw(f), D = f.t1 - f.t0, sd = f.t0 + (f.j || 0) * 9; switch (f.type) {
      case "cast": { if (f.k === "AA" || q0 >= 1) break; const s = path(m, T), e = p * p, big = f.big ? 1.3 : 1, air = LANE.has(f.sh) || SLICE.has(f.sh) || f.sh === "home", X = air ? s.x1 + s.c * R * 1.15 : m.x, Y = air ? s.y1 + s.s * R * 1.15 : mb; six(m.x + mdx, mb + mdy, R * (1.75 - .55 * outC(p)), .52 + p * .5, L.a, p * .9, 3 * u); lit(() => { puff(L.a, X, Y, (16 + 34 * e) * u * big, .3 + e * .6); for (let i = 0; i < (rich ? 9 : 4); i++) { const k = cl(p * 1.5 - rnd(i + sd) * .5), q = rnd(i) * TAU, d = (1 - k) * (air ? 52 : R * 1.9) * u + (air ? 3 : R * .9), x = X + Math.cos(q) * d, y = Y + Math.sin(q) * d; if (k > 0 && k < 1) line(x, y, x + Math.cos(q) * 16 * u * (1 - k), y + Math.sin(q) * 16 * u * (1 - k), i % 3 ? L.a : L.b, k, 2.6 * u); } }); if (air && f.sh !== "beam" && f.sh !== "spray" && !["cone", "pull", "crack"].includes(f.sh)) put(L.g, L, X, Y, (f.big ? 36 : 26) * u * over(cl(p * 1.4)), s.ang, p); if (f.mods.includes("charge")) lit(() => { g.strokeStyle = rgb(L.b, .95); g.lineWidth = 5 * u; g.beginPath(); g.arc(m.x, mb, R * 1.24, -Math.PI / 2, -Math.PI / 2 + TAU * p); g.stroke(); }); break; }
      case "beam": { const a = q0 < 1 ? 1 : 1 - (now - f.t1) / 240; if (a <= 0) break; const s = path(m, f.to), r = R * (f.big ? .75 : .55); lit(() => { puff(L.a, s.x1 + s.c * R, s.y1 + s.s * R, r * 2.2, a); }); g.save(); g.translate(s.x1 + s.c * R * 1.1, s.y1 + s.s * R * 1.1); g.rotate(s.ang); g.scale(.45, 1); g.translate(-(s.x1 + s.c * R * 1.1), -(s.y1 + s.s * R * 1.1)); six(s.x1 + s.c * R * 1.1, s.y1 + s.s * R * 1.1, r * 1.35, now * .006, L.b, a, 4 * u); six(s.x1 + s.c * R * 1.1, s.y1 + s.s * R * 1.1, r * .9, -now * .008, WH, a * .8, 2.5 * u); g.restore(); break; }
      case "fall": { const x = f.to.x, y = sy(f.to.z), k = p * p, h = H * .85 * (1 - k), sz = (f.thin ? 24 : 54) * u, X = x - 60 * u * (1 - k); lit(() => { if (!f.thin) { const r = g.createLinearGradient(0, y - H * .8, 0, y); r.addColorStop(0, rgb(L.a, 0)); r.addColorStop(1, rgb(L.a, .3 * p)); g.fillStyle = r; g.fillRect(x - 46 * u, y - H * .8, 92 * u, H * .8); } rib([[X - 60 * u, y - h - 190 * u], [X - 30 * u, y - h - 95 * u], [X, y - h]], sz * .55, L.a, 1); puff(L.a, X, y - h, sz * 1.5, .9); }); put(L.g, L, X, y - h - sz * .3, sz, 1.25, 1); break; }
      case "blast": burst(L, f.to.x, sy(f.to.z) - R * .35, sy(f.to.z), p, (f.small ? 58 : f.big ? 142 : 100) * .95 * u, f.t0, 1); break;
      case "nova": { const r = (f.big ? 225 : 178) * u * outC(p), x = f.at.x, y = sy(f.at.z), n = rich ? 14 : 6, st = ["frost", "stone", "thorn", "void", "fire", "water", "sound"].includes(L.mn); for (let i = 0; i < n; i++) { const q = i / n * TAU + sd, X = x + Math.cos(q) * r, Y = y + Math.sin(q) * r * .46; if (st) stand(L.up, L, X, Y, 48 * u * (.7 + rnd(i) * .6), Math.sin(cl(p * 1.1) * Math.PI) ** .6, 1 - p, Math.cos(q) * .5); else put(L.bit, L, X, Y - 14 * u * (1 - p), 14 * u, q, 1 - p, { tilt: Math.cos(q) * .8 }); } if (p < .5) put(L.g, L, x, sy(f.at.z) - R * .9, R * (1.1 + p * 1.6), L.g === "horn" ? -1.57 : 0, (.5 - p) * 1.3, { still: 1 }); break; }
      case "aura": { const A = Math.min(1, p * 5, (1 - p) * 5), r = (f.big ? 185 : 152) * u, n = rich ? 12 : 5; for (let i = 0; i < n; i++) { const k = (p * 2.2 + rnd(i)) % 1, q = rnd(i + 3) * TAU + p * 2, d = r * (.55 + rnd(i + 7) * .45); put(i % 4 ? L.bit : L.g, L, m.x + Math.cos(q) * d, sy(m.z) + Math.sin(q) * d * .46 - k * 46 * u, 13 * u, q, A * Math.sin(k * Math.PI)); } if (L.tr === "zap") lit(() => { for (let i = 0; i < 4; i++) { const q = rnd(Math.floor(now / 90) + i * 7) * TAU; fork(m.x, mb, m.x + Math.cos(q) * r, sy(m.z) + Math.sin(q) * r * .46, 16 * u, L.a, A, 2.6 * u, i * 5); } }); break; }
      case "rope": { const q = cl(q0), ov = q0 >= 1, hx1 = ov ? T.x : lerp(f.from.x, f.to.x, q), hy = ov ? tb : lerp(sy(f.from.z), sy(f.to.z), q) - R * .9, s = path(m, ov ? T : f.to), ex = hx1 - s.c * R * (ov ? .8 : .2), ey = hy - s.s * R * (ov ? .8 : .2); chainTo(L, m.x + s.c * R * .9, mb + s.s * R * .9, ex, ey, 11 * u, 1, ov ? 0 : (1 - q) * 30 * u); lit(() => puff(L.a, ex, ey, 46 * u, .7)); put(L.g === "link" ? "hook" : L.g, L, ex, ey, 34 * u, s.ang, 1, { still: 1 }); break; }
      case "puff": case "flash": { const K = f.type === "flash" ? { a: [255, 224, 110], b: [255, 250, 210], bit: "spark", g: "zap", mn: "light" } : L, y = sy(f.at.z) - R * .9, e = outC(p), a = 1 - p; if (K.tr === "smoke" || K.g === "smoke" || K.mn === "shadow") for (let i = 0; i < (rich ? 9 : 5); i++) { const q = i * .7 + sd, d = R * (.3 + e * .9); fume(mix(K.a, DK, .4), f.at.x + Math.cos(q) * d, y + Math.sin(q) * d * .8 - p * 20 * u, R * (.62 + p * .3), a * .95); } lit(() => { puff(K.a, f.at.x, y, R * (1.2 + e), a); for (let i = 0; i < 3; i++) line(f.at.x + (i - 1) * 24 * u, y + R * (1.1 - e * .3), f.at.x + (i - 1) * 24 * u, y - R * (1.1 + e * 1.2), K.b, a * .9, 4 * u * a + 1); }); six(f.at.x, y, R * (.7 + e * 1.1), .52 + p, K.a, a, 5 * u * a + 1); for (let i = 0; i < (rich ? 9 : 4); i++) { const q = i / 9 * TAU + rnd(i), d = R * (.5 + e * 1.3); put(K.bit, K, f.at.x + Math.cos(q) * d, y + Math.sin(q) * d * .85, 11 * u, q, a, { tilt: Math.cos(q) }); } break; }
      case "slash": { if (f.thru) break; const e = outC(cl(p * 1.5)), a = cl((1 - p) * 2.2), x = m.x + mdx, y = mb, sz = (f.big ? 38 : 28) * u; const A1 = Math.atan2(tb - y, T.x - x), r = R * 1.42, dir = f.i % 2 ? -1 : 1, q = A1 + dir * (-1.5 + 2.5 * e), PP = []; for (let j = 0; j < 11; j++) { const z = q - dir * (1 - j / 10) * 1.9 * Math.min(1, e * 1.6); PP.push([x + Math.cos(z) * r, y + Math.sin(z) * r * .92]); } lit(() => { rib(PP, (f.big ? 16 : 10) * u, L.a, a); rib(PP.map(z => [lerp(x, z[0], .84), lerp(y, z[1], .84)]), (f.big ? 6 : 4) * u, L.b, a * .8); }); put(L.g === "smoke" ? L.bit : L.g, L, x + Math.cos(q) * r, y + Math.sin(q) * r * .92, sz, q + dir * .5, a, { still: 1, tilt: Math.sin(q) }); break; }
      case "shield": bubble(L, m.x, mb, R * 1.42, p, Math.min(1, p * 8, (1 - p) * 4)); break;
      case "buff": { const n = rich ? 10 : 4; for (let i = 0; i < n; i++) { const q = (p * 1.4 + rnd(i)) % 1; put(L.bit, L, m.x + (rnd(i + 3) - .5) * R * 2.6, sy(m.z) - q * R * 2.5, 9 * u, 0, (1 - q) * (1 - p) * 1.4); } break; }
      case "heal": { const c = [90, 240, 160]; lit(() => puff(c, m.x, mb, R * 1.7, (1 - p) * .55)); for (let i = 0; i < 5; i++) { const q = cl(p * 1.4 - i * .08), x = m.x + (i - 2) * 19 * u, y = mb - q * 52 * u - (i % 2) * 10 * u, s = (i % 2 ? 7 : 10) * u, a = q > 0 ? 1 - q : 0; line(x - s, y, x + s, y, c, a, 5 * u); line(x, y - s, x, y + s, c, a, 5 * u); } break; }
      case "ally": { if (!F.al) break; const b = F.al, y2 = sy(b.z) - R * .85, k = cl(p * 2.6), K = f.heal ? { ...L, a: mix(L.a, [90, 240, 160], .5) } : L, at = q => [lerp(m.x, b.x, q), lerp(mb, y2, q) - Math.sin(q * Math.PI) * 40 * u]; if (k < 1) { const z = at(outC(k)); trail(L, at, outC(k), .5, 13 * u, 1, sd); put(L.g, L, z[0], z[1], 25 * u, 0, 1); } else { const q = cl((p - .385) / .615), a = Math.min(1, (1 - q) * 3); bubble(K, b.x, y2, R * 1.16, q, a); if (f.heal) for (let i = 0; i < 4; i++) { const z = cl(q * 1.6 - i * .1), x = b.x + (i - 1.5) * 18 * u, y = y2 - z * 44 * u; line(x - 7 * u, y, x + 7 * u, y, [90, 240, 160], z > 0 ? 1 - z : 0, 4 * u); line(x, y - 7 * u, x, y + 7 * u, [90, 240, 160], z > 0 ? 1 - z : 0, 4 * u); } } break; }
      case "toss": { const at = k => [lerp(f.from.x, f.to.x, k), lerp(sy(f.from.z) - R * .9, sy(f.to.z), k) - Math.sin(k * Math.PI) * 84 * u], z = at(p); trail(L, at, p, .5, 9 * u, 1, sd, 8); put(L.g, L, z[0], z[1], 26 * u, p * 9, 1, { still: 1, tilt: p * 6.28 }); break; }
      case "trap": { const A = Math.min(1, p * 9, (1 - p) * 4); if (L.g === "smoke") { tok({ ...f.at, y: 0 }, F.c, { ring: rgb(L.a), alpha: A * .85, wash: rgb(mix(L.a, DK, .55), .72), sc: .8 * over(cl(p * 9)) }); break; } stand(L.g, L, f.at.x, sy(f.at.z), 58 * u, over(cl(p * 9)) * (1 + Math.sin(now * .008) * .04), A); break; }
      case "cage": { const a = Math.min(1, p * 6, (1 - p) * 4); for (let i = 0; i < 11; i++) { const q = i / 11 * TAU + .2; if (Math.sin(q) < 0) continue; stand(flag(L.g, "u") ? L.g : "crystal", L, f.to.x + Math.cos(q) * 104 * u, sy(f.to.z) + Math.sin(q) * 104 * .46 * u, 56 * u, over(cl(p * 8 - i * .1)), a * .92); } break; }
      case "hide": for (let i = 0; i < (rich ? 7 : 3); i++) { const q = i * .9 + now * .002, a = Math.min(1, p * 5, (1 - p) * 4); fume(mix(L.a, DK, .45), m.x + Math.cos(q) * R * .85, mb + Math.sin(q) * R * .6 + 8 * u, R * .6, a * .6); } break;
      case "mark": { const a = Math.min(1, (now - f.t0) / 120, (f.t1 - now) / 120), k = 1 + (1 - cl((now - f.t0) / 200)) * .9, solo = f.of < 2, q = now * .0028; if (solo) put(L.g, L, T.x + Math.cos(q) * R * 1.2, tb + Math.sin(q) * R * .5 + R * .35, 17 * u * k, flag(L.g, "r") ? 0 : -.5, a); else put(L.g, L, T.x + (f.n - (f.of - 1) / 2) * 25 * u, sy(T.z) + 14 * u, 14 * u * k, -.7, a, { still: 1 }); break; } } }
    /* the half of each burst that belongs in front, then sparks of basic attacks */
    for (const h of F.hits) { const p = (now - h.t) / (h.aa ? 320 : 560); if (!h.w || p < 0 || p >= 1) continue; const L = look(F, h.k), y = sy(h.z) - R * .9; if (h.aa || h.w < .3) lit(() => { const n = rich ? 8 : 4; for (let i = 0; i < n; i++) { const q = i / n * TAU + rnd(h.t + i), d = R * (1 + outC(p) * .75) * (.85 + rnd(i + h.t) * .35), l = 15 * u * (1 - p); line(h.x + Math.cos(q) * d, y + Math.sin(q) * d, h.x + Math.cos(q) * (d + l), y + Math.sin(q) * (d + l), i % 2 ? L.b : L.a, 1 - p, 3.4 * u); } }); else burst(L, h.x, y, sy(h.z), p, (h.big ? 122 : 82) * u, h.t, 1); }
    ccOn.forEach(f => state(look(F, f.k), f.e, P(f), { ...T, x: T.x + tdx }, m));
    /* the last hit: Rift's cut across the whole picture, one big ring and gold rising */
    if (fin >= 0 && fin < 900) { const h = F.hits.filter(q => q.w).pop(), x = h.x, y = sy(h.z) - R * .9, p = fin / 900, e = outC(cl(fin / 260)), a = cl(1 - (fin - 120) / 420); if (rich) { g.fillStyle = `rgba(2,7,16,${.26 * cl(1 - fin / 420)})`; g.globalAlpha = 1; g.beginPath(); g.rect(-60, -60, V + 120, H + 120); g.arc(x, y, R * 1.9 + e * 60 * u, 0, TAU, true); g.fill(); } lit(() => { const l = V * .52 * e, c = Math.cos(-.5), s = Math.sin(-.5); for (const [w, o, C] of [[5.5, 0, TEAL], [2.4, 19, GOLD], [1.8, -15, WH]]) { const seg = (q0, q1) => rib([0, .25, .5, .75, 1].map(k => { const q = lerp(q0, q1, k); return [x + c * q - s * o * u, y + s * q + c * o * u]; }), w * u, C, a, { lens: 1 }); seg(-l, -R * 1.05); seg(R * 1.05, l); } }); six(x, y, R * 1.1 + outC(p) * 190 * u, .52, GOLD, (1 - p) * .95, 7 * u * (1 - p) + 1); six(x, y, R * 1.1 + outC(cl(p * 1.4)) * 120 * u, 0, TEAL, (1 - cl(p * 1.4)) * .8, 3 * u); for (let i = 0; i < (rich ? 16 : 6); i++) { const q = rnd(i) * TAU, d = R * (.9 + rnd(i + 5) * 1.1); six(x + Math.cos(q) * d, y + Math.sin(q) * d * .6 - p * (60 + rnd(i + 2) * 90) * u, (3 + rnd(i + 8) * 5) * u, q, dead ? th.a : GOLD, Math.sin(p * Math.PI), 2); } }

    /* ---- health bars, names and numbers. Sizes are in real pixels so a phone can read them */
    const px = 1 / S.css, f12 = 12.5 * px, bar = (p, o, w, frac, ghostf, colr, name) => { const s = dep(p.z), y = sy(p.z) - R * .9 - (p.y || 0) - R * s - 15 * px, h = 7 * px, x = p.x - w / 2; g.globalAlpha = o; g.fillStyle = "rgba(1,8,16,.9)"; g.beginPath(); g.moveTo(x - 5 * px, y - 1.5 * px); g.lineTo(x + w + 2 * px, y - 1.5 * px); g.lineTo(x + w + 5 * px, y + h + 1.5 * px); g.lineTo(x - 2 * px, y + h + 1.5 * px); g.fill(); if (ghostf > frac) { g.fillStyle = "#FFF1C9"; g.fillRect(x, y, w * ghostf, h); } g.fillStyle = colr; g.fillRect(x, y, w * frac, h); g.fillStyle = "rgba(255,255,255,.28)"; g.fillRect(x, y, w * frac, h * .35); g.fillStyle = "rgba(1,8,16,.55)"; for (let i = 1; i < 8; i++) g.fillRect(x + w * i / 8, y, px, h * .6); if (name) { g.font = `700 ${f12}px ${S.font}`; g.textAlign = "center"; g.lineWidth = 3.5 * px; g.strokeStyle = "rgba(1,8,16,.9)"; g.lineJoin = "round"; g.strokeText(name, p.x, y - 6 * px); g.fillStyle = "#F6EEDC"; g.fillText(name, p.x, y - 6 * px); } g.globalAlpha = 1; return y - 6 * px; };
    const sumAt = q => { let s = 0; for (const h of F.hits) { if (h.t > q) break; s = h.sum; } return 1 - F.f * s; }, hp = sumAt(now), hg = sumAt(now - 420), bw = Math.max(74 * px, R * 2.1);
    bar(m, mAl, bw, 1, 1, F.vs ? "#F0455E" : "#3FD08A", F.vs ? F.c.n : "You"); bar(T, Math.max(.25, tal), bw, Math.max(0, hp), hg, F.vs ? "#3FD08A" : "#F0455E", F.vs ? "You" : F.foe ? F.foe.n : "Dummy");
    ccOn.forEach((f, k) => { const p = P(f), a = Math.min(1, p * 8, (1 - p) * 4), y = sy(T.z) + (24 + k * 19) * px + 6 * u, z = 1 + .35 * (1 - cl(p * 7)); g.globalAlpha = a; g.font = `800 ${15.5 * px * z}px ${S.font}`; g.textAlign = "center"; g.lineJoin = "round"; g.lineWidth = 4.5 * px; g.strokeStyle = "rgba(1,8,16,.94)"; const wd = g.measureText(f.txt).width / 2 + 5 * px, X = cl(T.x, seen[0] + wd, seen[1] - wd); g.strokeText(f.txt, X, y); g.fillStyle = `#${CC[f.e] || "FFE08A"}`; g.fillText(f.txt, X, y); g.globalAlpha = 1; });
    /* damage: lands big, settles, floats off on the side away from you. The numbers share out the same estimate as the health bar */
    if (F.nums) { const side = m.x > T.x ? -1 : 1; F.hits.forEach((h, i) => { const d = now - h.t; if (!h.dmg || d < 0 || d > 950) return; const k = d / 950, pop = d < 90 ? 1.75 - .75 * (d / 90) : 1, w = cl(h.dmg / F.max), sz = (14 + 11 * w ** .7) * px * pop, n = h.dmg.toLocaleString(), lane = i % 3, a = cl((1 - k) * 2.6); g.font = `800 ${sz}px ${S.font}`; const wd = g.measureText(n).width / 2, at = Math.abs(T.x - h.x) < 220 * u ? (side > 0 ? Math.max(h.x, T.x) : Math.min(h.x, T.x)) : h.x, x = cl(at + side * (R * 1.16 + wd + (lane * 9 + k * 16) * px), seen[0] + wd + 6 * px, seen[1] - wd - 6 * px), tight = side > 0 ? at + R * 1.16 + wd * 2 > seen[1] : at - R * 1.16 - wd * 2 < seen[0], y = Math.max(cy - (cy + syy) / zm + sz, (tight ? sy(T.z) - R * 2.35 - 30 * px : sy(h.z) - R * .55) - lane * R * .42 - outC(k) * (tight ? 12 : 34) * px); /* no room beside them: it goes above the name, never over the face */ g.globalAlpha = a; g.textAlign = "center"; g.lineJoin = "round"; g.lineWidth = sz * .24; g.strokeStyle = "rgba(1,8,16,.92)"; g.strokeText(n, x, y); g.fillStyle = h.aa ? "#FFE9C2" : rgb(mix(look(F, h.k).a, WH, .5)); g.fillText(n, x, y); if (h.big) { g.lineWidth = sz * .035; g.strokeStyle = "#fff"; g.strokeText(n, x, y); } g.globalAlpha = 1; }); }
    hud(F, now, S, px);
    if (rich && now < 420) { g.setTransform(S.k, 0, 0, S.k, 0, 0); g.fillStyle = `rgba(2,7,16,${1 - now / 420})`; g.fillRect(0, 0, V, H); }
  }
  function dummy(r){ g.fillStyle = "#B98B52"; g.fillRect(-r, -r, r * 2, r * 2); [["#F4E7CC", .78], ["#C33B4E", .56], ["#F4E7CC", .34], ["#C33B4E", .15]].forEach(([c, k]) => { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r * k, 0, TAU); g.fill(); }); }

  /* ----- the key to press now, big and in the same corner every time, and the whole order along the bottom. Drawn last, so no effect ever covers them,
     and drawn into the picture, so a saved video has them too ----- */
  function hud(F, now, S, px){
    const { V, H } = F, im = S.pic("abil"), sp = A && A.sprites.abil; g.setTransform(S.k, 0, 0, S.k, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; const act = (F.acts || []).filter(q => now >= q.t - 40).pop(), end = now >= F.end - 60, wide = S.css * V > 520;
    if (act || end) { const s = end && F.nums ? null : act, L = s ? look(F, s.k) : look(F, "Q"), c = (wide ? 50 : 43) * px, x = 11 * px, y = 11 * px, d = s ? now - s.t : now - F.end + 60, name = s ? s.name : F.f >= 1 ? F.vs ? "Enough to kill you" : "Enough to kill" : "Combo done", sub = s ? how(s, F.vs, F.c.id) : `About ${F.total.toLocaleString()} damage. Rift's estimate`, cap = s ? s.cap : ""; g.textAlign = "left"; let z = 16.5 * px; g.font = `700 ${z}px ${S.font}`; const room = V - x * 2 - (cap ? c : 0) - 34 * px; let w1 = g.measureText(name).width; if (w1 > room) { z *= room / w1; g.font = `700 ${z}px ${S.font}`; w1 = room; } let z2 = 13 * px; g.font = `500 ${z2}px ${S.font}`; let w2 = g.measureText(sub).width; if (w2 > room) { z2 *= room / w2; w2 = room; } if (s && s.of > 1) w1 += s.of * 11 * px + 8 * px; const w = Math.max(w1, w2) + (cap ? c : 0) + 30 * px, sl = 12 * px;
      g.fillStyle = "rgba(3,11,23,.8)"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w + sl, y); g.lineTo(x + w, y + c); g.lineTo(x, y + c); g.fill(); g.strokeStyle = rgb(L.a, .85); g.lineWidth = 2 * px; g.beginPath(); g.moveTo(x, y + c); g.lineTo(x + w * outC(cl(d / 260)), y + c); g.stroke(); let tx = x + 10 * px;
      if (cap) { const dn = d < 0 ? 0 : d < 70 ? d / 70 : 1 - cl((d - 130) / 120), lip = 5 * px, ky = y + dn * lip * .8, wd = cap.length > 1; g.fillStyle = rgb(mix(L.a, DK, .72)); rr(x, y, c, c, 8 * px); g.fill(); const r = g.createLinearGradient(0, ky, 0, ky + c - lip); r.addColorStop(0, rgb(mix(L.a, WH, .72))); r.addColorStop(1, rgb(mix(L.a, WH, .2))); g.fillStyle = r; rr(x + 2 * px, ky + 1 * px, c - 4 * px, c - lip - 2 * px, 7 * px); g.fill(); g.fillStyle = "#06101E"; g.textAlign = "center"; g.font = `800 ${(wd ? c * .36 : c * .62)}px ${S.font}`; g.textBaseline = "middle"; g.fillText(cap, x + c / 2, ky + (c - lip) / 2 + 1 * px); g.textBaseline = "alphabetic"; g.textAlign = "left"; if (d >= 0 && d < 360) { const q = d / 360, o = outC(q) * 12 * px; g.strokeStyle = rgb(L.a, 1 - q); g.lineWidth = 3 * px * (1 - q) + .5; rr(x - o, y - o, c + o * 2, c + o * 2, 9 * px + o * .5); g.stroke(); } tx = x + c + 11 * px; }
      g.fillStyle = "#FBF4E2"; g.font = `700 ${z}px ${S.font}`; g.fillText(name, tx, y + c * .44); g.fillStyle = "#BFD6DE"; g.font = `500 ${z2}px ${S.font}`; g.fillText(sub, tx, y + c * .81); if (s && s.of > 1) { for (let i = 0; i < s.of; i++) { const X = x + w - (s.of - i) * 11 * px, Y = y + 9 * px, q = 3.6 * px; g.fillStyle = i <= s.n ? rgb(L.a) : "rgba(190,210,220,.35)"; g.beginPath(); g.moveTo(X, Y - q); g.lineTo(X + q, Y); g.lineTo(X, Y + q); g.lineTo(X - q, Y); g.fill(); } } }
    /* the order */
    const at = F.marks.filter(q => now >= q.t0 - 40).pop(), n = F.L.length, ks = Math.min(38 * px, (V - 20 * px) / n - 6 * px), gap = 6 * px, tw = n * ks + (n - 1) * gap, x0 = (V - tw) / 2, y0 = H - ks - 10 * px; g.fillStyle = "rgba(3,11,23,.78)"; g.beginPath(); g.moveTo(x0 - 6 * px, y0 - 6 * px); g.lineTo(x0 + tw + 16 * px, y0 - 6 * px); g.lineTo(x0 + tw + 6 * px, y0 + ks + 6 * px); g.lineTo(x0 - 16 * px, y0 + ks + 6 * px); g.fill();
    F.L.forEach((s, i) => { const on1 = at && at.i === i && now < at.t1 + 120, done = at && i < at.i || at && at.i === i && !on1, a = (on1 && act && act.i === i && /^[QWERqwer]\d?$/.test(act.k) ? act : null) || s.acts.find(q => /^[QWERqwer]\d?$/.test(q.k)) || (s.acts[0] && s.acts[0].k === "charge" ? { k: "P" } : null), key = a ? a.k[0].toUpperCase() : "", pr = on1 ? Math.max(0, 1 - Math.abs(now - at.t0 - 60) / 110) : 0, x = x0 + i * (ks + gap), y = y0 + pr * 4 * px - (on1 ? 3 * px : 0), e = ks * (1 - pr * .1), xx = x + (ks - e) / 2; g.globalAlpha = on1 ? 1 : done ? .95 : .55; g.fillStyle = "#12264A"; g.fillRect(xx, y, e, e);
      if (a && im && A.idx[F.c.id] != null) { const q = A.idx[F.c.id] * 5 + "PQWER".indexOf(key), w = im.width / sp.cols; g.drawImage(im, q % sp.cols * w, Math.floor(q / sp.cols) * w, w, w, xx, y, e, e); g.fillStyle = "rgba(1,8,18,.8)"; g.fillRect(xx, y + e * .56, e * .44, e * .44); } g.font = `800 ${e * .38}px ${S.font}`; g.textAlign = "center"; g.fillStyle = "#fff"; if (a) g.fillText(key, xx + e * .22, y + e * .91); else { g.font = `800 ${e * .4}px ${S.font}`; const fl0 = s.acts.some(q => q.k === "Flash"), aa = s.acts.some(q => q.k === "AA"); if (fl0) { const si = S.pic("sum"), sm = A && A.sprites.sum, mi = A && A.sumMeta.Flash; if (si && mi) { const w = si.width / sm.cols; g.drawImage(si, mi.i % sm.cols * w, Math.floor(mi.i / sm.cols) * w, w, w, xx, y, e, e); } else g.fillText("F", xx + e / 2, y + e * .64); } else { const wd = aa || s.acts.some(q => q.k === "jump") ? "AA" : s.acts.some(q => q.k === "run") ? "Run" : s.acts.some(q => q.k === "catch") ? "Grab" : "•"; if (wd.length > 2) g.font = `800 ${e * .3}px ${S.font}`; g.fillText(wd, xx + e / 2, y + e * .62); } }
      if (done && !on1) { g.fillStyle = "rgba(1,8,18,.45)"; g.fillRect(xx, y, e, e); } g.strokeStyle = on1 ? "#FFE9A8" : done ? "#C9A355" : "rgba(201,163,85,.45)"; g.lineWidth = (on1 ? 3 : 1.5) * px; g.strokeRect(xx, y, e, e); g.globalAlpha = 1; });
  }
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };

  /* ----- why this step comes now. Written by hand where the reason is particular to the champion, otherwise worked out from what the step does and what follows it ----- */
  const WHY = {
    Ahri: { E: "Charm lands, so the rest can't miss.", Q: "The orb hits again on its way back, and that second hit ignores magic resist." , R: "Each dash fires more bolts, and lets you dodge or chase." },
    Ashe: { W: "Slowed by the volley, they can't walk away from your attacks.", Q: "Your attacks charge it up, so it comes after them.", R: "From any distance. The farther it flies, the longer the stun." }, Aphelios: { W: "The other weapon has its own ability ready, so swapping gives you a second one.", R: "Aim it at a group: it bursts on the first champion it hits." },
    Caitlyn: { W: "A trap under them sets up a headshot from extra far away.", AA: "Trapped or netted targets take a headshot, your hardest hit.", E: "The net slows them, throws you back to safety and readies another headshot.", Q: "They're slowed, so the long shot is easy to land." },
    Corki: { E: "Turn it on first: it shreds their armor and magic resist while you do the rest.", Q: "Magic damage they've just lost resistance to.", W: "Keep it to get out, or to chase." }, Draven: { Q: "The spinning axe makes your next attack hit far harder.", catch: "Catch the axe and the next attack is just as strong, for free.", E: "Knocks them aside and slows them so they can't run.", R: "It hits on the way out and again on the way back." },
    Ezreal: { Q: "Every Q that lands shortens all your cooldowns.", W: "It sticks to them and does nothing yet: the next hit sets it off.", E: "Last, so you still have a way out if it goes wrong." }, Jhin: { W: "It only roots someone you or a teammate has just hit.", AA: "The fourth shot always crits and hits low targets hardest.", Q: "It fills the time while you reload.", R: "From far away, when they're low and running." },
    Jinx: { W: "The slow makes them easy to trap.", E: "Placed where they're walking, the chompers hold them still.", AA: "Rockets hit hard while they can't move.", R: "It does more the lower they are, so it comes last." }, Kaisa: { E: "Invisible for a moment and faster, so you choose the range.", Q: "On someone standing alone, every missile hits the same target.", W: "It adds plasma, so your passive bursts sooner.", R: "It only works on a marked target, so W comes first." },
    Kalista: { AA: "Every attack leaves a spear in them.", E: "Rips out every spear at once: more spears, more damage.", R: "Keep it to save your support, or to start the next fight." }, KogMaw: { W: "On first: extra range and damage on every attack while it lasts.", AA: "This is where your damage is, so keep attacking.", E: "The slow keeps them in your range.", R: "It does more to low targets, so finish from far away." },
    Lucian: { E: "Closes the gap, and like every ability it gives you a double shot.", AA: "Your passive fires twice after each ability, so always attack in between.", Q: "Straight through them, then another double shot.", W: "Marks them, so your attacks speed you up." }, MissFortune: { Q: "Hits harder on a bounce, so use a minion in front if there is one.", E: "The slow keeps them inside your R.", R: "Last, because you stand still for it: they should already be slowed." },
    Nilah: { E: "Dashes you into whip range.", Q: "Your attacks reach farther after it hits.", W: "Basic attacks can't touch you while you're in the mist.", R: "Pulls everyone back in when they try to leave." }, Samira: { E: "Gets you through them, and speeds up your attacks.", AA: "Mix attacks and abilities: repeating yourself doesn't raise your style.", Q: "A different move each time builds your style grade.", W: "Destroys shots coming at you while it damages them.", R: "Only ready at S grade, and it shreds everyone around you." },
    Sivir: { Q: "It hits going out and coming back, so throw it first.", W: "Resets your attack, so you hit again right away.", R: "Speed for the whole team, to chase or to leave.", E: "Time it to block one ability." }, Smolder: { Q: "Every Q on a champion makes your abilities stronger for good.", W: "The slow makes the rest easier to land.", E: "Fly over walls to reach them, or to leave.", R: "The middle of the fire hits hardest and slows." },
    Tristana: { E: "The bomb goes on first, because every attack makes it bigger.", AA: "Each attack adds to the bomb.", W: "The landing counts toward the bomb too, and it resets when the bomb is full.", R: "Pushes them away, and hits harder if they're low." }, Twitch: { Q: "Hidden, you pick where the fight starts.", W: "Poisons and slows them, so they can't leave.", AA: "Each attack adds poison, up to six.", E: "Sets off all the poison at once, so wait for the stacks.", R: "More range and shots that go through everyone." },
    Varus: { AA: "Three attacks put three marks on them.", Q: "Any ability sets off the marks for a burst.", E: "The slow keeps them close.", R: "The root spreads to anyone nearby." }, Vayne: { Q: "Tumble first: the next attack hits harder.", AA: "Every third hit deals a share of their full health.", E: "Push them into a wall and they're stunned.", R: "On, each tumble hides you for a second." },
    Xayah: { AA: "Your attacks leave feathers on the ground behind them.", Q: "Two more feathers past the target.", W: "Faster attacks, so more feathers.", E: "All the feathers fly back at once. Three or more root them.", R: "Nothing can hit you in the air, and it leaves more feathers to call back." }, Yunara: { Q: "Your attacks spread to everyone nearby while it's on.", W: "The slow keeps them in reach of your attacks.", R: "Now your other abilities are upgraded too.", E: "During R it's a real dash." }, Zeri: { AA: "The charged one slows and hits hardest, so open with it.", Q: "This is your real attack: aim it and keep firing.", E: "Jumps over walls, and your shots go through targets after it.", R: "Every hit after it makes you faster." },
    Blitzcrank: { Q: "Everything starts with the hook: one hit and they're next to you.", E: "They've just landed beside you, so the knock-up can't miss.", R: "Silenced, they can't answer or run." }, Thresh: { Q: "Hook them first, and everyone else has time to follow.", Q2: "Fly in while they still can't move.", E: "Sweep them back toward your team.", R: "The walls slow anyone who tries to leave." }, Leona: { E: "Gets you on top of them and holds them still.", Q: "They're right there, so the stun can't miss.", R: "One more stun while your team arrives." }, Nautilus: { Q: "The hook pulls both of you together.", AA: "Your first attack on each target roots them." }, Lux: { Q: "Rooted, they can't step out of the rest.", E: "It lands on a target that can't move.", AA: "Attacks set off the light your spells leave on them.", R: "Down the same line, while they're still stuck." }, Morgana: { Q: "The longest root in the game: everything after it is free." },
    Lulu: { Q: "The slow gives your bot laner time to hit." }, Nami: { E: "On your bot laner first, so their next hits slow.", Q: "A slowed target is much easier to bubble." }, Pyke: { Q: "The hook drags them out of position.", E: "Your ghost comes back through them and stuns.", R: "Kills outright under its line, and you can use it again." }, Senna: { Q: "It heals your team and hurts theirs in one shot.", W: "The root spreads to anyone standing near." }, Brand: { E: "Sets them on fire first.", Q: "It only stuns someone who's already burning.", W: "Burning targets take more from it.", R: "It bounces between people who are close together." }, Karma: { R: "On first: it makes the next ability much stronger." }, Seraphine: { E: "It slows, or roots and stuns if they're slowed already." },
    Yasuo: { E: "Gets you close, and through them.", Q: "The third one is a tornado that throws them up.", R: "It only works on someone in the air, so the tornado comes first." }, Yone: { E: "You come back to this spot at the end, so you can go all in.", R: "Pulls everyone in the line together.", Q3: "Still in the air: the knock-up keeps them there." }, Zed: { W: "The shadow copies your other abilities, so everything hits twice.", E: "Two slashes on one target slow them more.", R: "Marks them: when it ends, it repeats part of all the damage you did." }, LeeSin: { Q: "The mark tells you it's safe to fly in.", Q2: "It hits harder the more health they've lost.", R: "Kick them back into your team." }, Syndra: { Q: "The ball stays on the ground, ready for E.", E: "Pushes the ball through them, and that stuns.", R: "Throws every ball you have, so it comes last." }, Veigar: { E: "Anyone who touches the edge is stunned, so place it around them.", Q: "They have nowhere to go.", W: "It lands late, so it needs a target that's stuck.", R: "It does more the lower they are, so it comes last." }, Orianna: { Q: "Everything comes from the ball, so put it on them first.", R: "Pulls everyone near the ball together." }, Vi: { Q: "Charge it out of sight, then let go.", R: "Nothing can stop you on the way in." }, Malphite: { R: "Nothing can stop it, so everyone near is in the air before they can react." }, Darius: { E: "Pulls them back into the edge of your Q.", Q: "Only the outer edge heals you and bleeds them.", R: "Full damage at five bleeds, and it resets on a kill." }, Garen: { Q: "Silenced, they can't answer.", R: "True damage that grows with the health they've lost, so it comes last." }, Riven: { E: "The shield covers you on the way in.", AA: "An attack between abilities uses up your passive, and cancels the wait.", Q3: "The third one knocks them up." }, Katarina: { Q: "The dagger lands behind them.", E: "Pick the dagger up and it slashes everyone near." }, Zoe: { E: "Asleep, they can't dodge, and the first hit does extra.", Q: "Throw it back first: it does more the farther it flies." }, Xerath: { E: "Stunned, they'll take the middle of the next two." }, Evelynn: { W: "Wait for the heart to fill and it charms them.", R: "Under 30% health it does far more, and you vanish." }, Mel: { Q: "Every hit adds a stack.", R: "Hits everyone with stacks, wherever they are." }
  };
  const TIED = { stun: "stunned", root: "rooted", up: "in the air", charm: "charmed", sleep: "asleep", taunt: "taunted", hold: "held", drag: "right next to you", poly: "harmless" }, words = s => s.acts.flatMap(a => (a.mv || "").split(/[ +]/)).map(x => x.replace(/\d$/, "")), keyOf = s => { const a = s.acts.find(q => /^[QWERqwer]\d?$/.test(q.k)); return a ? a.k : s.acts[0] ? s.acts[0].k : ""; };
  function why(c, L, i){ const s = L[i]; if (!s) return ""; const k = keyOf(s), K = k.toUpperCase(), W = WHY[c.id] || {}, prev = L.slice(0, i).some(x => keyOf(x)[0] === k[0]), w = words(s), next = L.slice(i + 1), low = s.note.toLowerCase(); if (W[K] || W[k]) { if (!prev || K[1] || k === "AA") return W[K] || W[k]; } if (K[1] === "1" && W[K[0]]) return W[K[0]];
    const tricky = next.filter(x => words(x).some(q => ["bolt", "beam", "boom", "crack", "spot", "sky", "rain", "cone", "spray", "fan", "hook", "chain"].includes(q))).map(x => keyOf(x)[0].toUpperCase()).filter((x, n, l) => /[QWER]/.test(x) && l.indexOf(x) === n), list = tricky.slice(0, 2).join(" and "), cc = w.find(x => TIED[x]), when = /wall| if |stacks|late|full/.test(` ${low}`) ? "Once" : "While";
    if (/execute|under \d/.test(low)) return "Saved for last: it finishes them when they're low."; if (cc && list) return `${when} they're ${TIED[cc]}, ${list} ${tricky.length > 1 ? "are" : "is"} very hard to dodge.`; if (cc && next.length) return `${when} they're ${TIED[cc]}, your next hits are free.`; if (cc) return `They're ${TIED[cc]} at the end, so your team can finish the job.`; if (w.includes("fear")) return "They run instead of fighting back."; if (w.includes("silence")) return "Silenced, they can't answer with abilities.";
    if (k === "Flash") return "You're on them before they can react."; if (k === "charge") return "With this ready, the next ability stuns."; if (k === "AA") return i ? "A free hit while your abilities come back." : "Your attack starts the fight."; if (w.includes("slow") && list) return `The slow makes ${list} easier to land.`; if (w.includes("slow")) return "The slow keeps them from walking away."; const sh = w[0]; if (["dash", "leap", "blink", "past", "step"].includes(sh) && next.length) return i ? "Stay on top of them for what comes next." : "It gets you close enough for the rest."; if (sh === "side" && next.length) return "It moves you to a better spot for what comes next."; if (sh === "buff" && next.length) return "On first, so everything after it is stronger."; if (sh === "shield") return "You're close now, so take less of what comes back."; if (sh === "hide") return "They lose sight of you for a moment."; if (sh === "ally") return "It keeps your ally in the fight."; if (sh === "trap") return "Put it where they want to run."; if (sh === "retreat" && !next.length) return "You're out before they can answer."; if (K === "R" && !next.length && !["buff", "wall", "recall"].includes(sh)) return "Your biggest hit goes last, when they can't get away."; const was = L.slice(Math.max(0, i - 2), i).flatMap(words), held = was.find(x => TIED[x] && x !== "drag"); if (held) return `They're still ${TIED[held]}, so this is hard to miss.`; if (was.includes("slow")) return "They're slowed, so this is easier to land."; return ""; }

  return { draw, stage, look, how, why, THEMES, GL, MATS, FLOOR, size: () => box.size + stages.size };
})();
/* ===== The combo replay =====
   A short film of a champion's main combo on a target you pick, drawn by Rift in a canvas: portraits and ability icons are Riot's, the movement is Rift's own
   simplified version (moves.json), so it teaches the order, the distance and what each step does, not exact speeds or ranges.
   The whole film is a list of things with start and end times, and draw(t) (in combofx.js, which holds the whole look) paints any moment of it. That is what makes
   the slider, half speed, step by step and saving a video possible. It only runs while it is on screen and playing. */
let MOVES = null;
const COMBO = (() => {
  const W2 = { stun: "Stunned", root: "Rooted", up: "Knocked up", push: "Knocked back", slow: "Slowed", fear: "Feared", silence: "Silenced", charm: "Charmed", sleep: "Asleep", taunt: "Taunted", hold: "Held", blind: "Blinded", drag: "Pulled in", poly: "Polymorphed", berserk: "Berserk" };
  const SAY = { stun: "stuns", root: "roots", up: "knocks them up", push: "knocks them back", slow: "slows", fear: "fears", silence: "silences", charm: "charms", sleep: "puts them to sleep", taunt: "taunts", hold: "holds them in place", blind: "blinds", drag: "pulls them in", poly: "turns them harmless", berserk: "makes them attack each other", heal: "heals you" };
  const NODMG = new Set(["shield", "buff", "hide", "ally", "retreat", "side", "step", "trap", "wall"]);
  const FREE = [[/shroom/i, ["R"]], [/barrel/i, ["E"]], [/gold card/i, ["W"]], [/^W swap/i, ["W2"]], [/^swap/i, ["W"]], [/brush leap/i, ["jump"]], [/run past/i, ["run"]], [/catch/i, ["catch"]], [/stun up/i, ["charge"]]];
  const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  /* ----- reading the combo text ----- */
  /* one string per step. A second form starts after a full stop ("> R. Spider: Q"), which is a step like any other, and Jayce presses R to get his hammer.
     Twisted Fate's gold card only stuns once the attack that throws it lands, so his Q comes after that attack */
  const FIX = { "Twisted Fate": "W (gold card) > AA (stun) > Q", Jayce: "Ranged: E (gate) > Q (through it) > R (swap to hammer) > Hammer: Q (leap) > W > E (knock back)", Gangplank: "E (place barrel) > Q (shoot barrel) > E (chain barrels) > R in fights" };
  const parts = c => (FIX[c.n] || c.c).replace(/\.\s+(?=[A-Z])/g, " > ").split(">").map(s => s.trim()).filter(Boolean);
  function steps(c){
    let form = false; const mv = (MOVES && MOVES.c[c.n]) || {};
    return parts(c).map(raw => {
      const m = raw.match(/^(.*?)(\s*\(.*\))?$/), main = m[1], note = m[2] ? m[2].trim().replace(/^\(|\)$/g, "") : ""; let acts = [];
      const read = s => { const re = /(Spider|Hammer|Mega|Human|Ranged|Mini)|\b(?:([QWER])([1-3])?|(AA)|(Flash))\b(?:\s*x\s?(\d|N))?/g; let x; while ((x = re.exec(s))) { if (x[1]) { form = /Spider|Hammer|Mega/.test(x[1]); continue; } const n = x[6] === "N" ? 3 : Math.min(4, +x[6] || 1); for (let i = 0; i < n; i++) acts.push(x[4] ? "AA" : x[5] ? "Flash" : (form ? x[2].toLowerCase() : x[2]) + (x[3] || "")); } };
      const fr = FREE.find(f => f[0].test(main)); if (fr) acts = [...fr[1]]; else { read(main); if (!acts.length && note) read(note); if (/^AA (spam|stacks)/.test(main)) acts = ["AA", "AA", "AA"]; }
      if (c.n === "Nidalee" && /^R\b/.test(main)) form = true; if (/stacked/.test(note) && mv.Q3) acts = acts.map(k => k === "Q" ? "Q3" : k); if (/recast|return/i.test(main)) acts = acts.map(k => mv[k + "2"] ? k + "2" : k); /* a third Q, a recast or a return is a different thing to look at */
      return { raw, main, note, acts: acts.map(k => ({ k, mv: mv[k] || mv[k[0]] || mv[k[0].toUpperCase()] || "" })) };
    });
  }

  /* ----- how much of the target's health it takes: Rift's estimate at level 11 with three items each, abilities and basic attacks only ----- */
  function power(c, foe, list){
    if (!KIT || !KIT[c.n] || !A || !A.base) return null; try {
      const l = 11, k = KIT[c.n], s = CALC.totals(c, l, [...c.core].slice(0, 3)), e = foe ? CALC.foeAt(foe, l, 3) : { HP: 3000, AR: 80, MR: 60 }, bs = .45 + .55 * .62, mvs = (MOVES && MOVES.c[c.n]) || {}, hurts = v => v && v.split("+").some(p => { const w = p.split(" "); return !NODMG.has(w[0].replace(/\d/, "")) && !w.includes("none"); });
      const kinds = ["Q", "W", "E"].filter(x => hurts(mvs[x])), n = Math.max(1, kinds.length), acts = list.flatMap(x => x.acts), used = {}; let share = 0, aa = 0, ult = 0;
      for (const a of acts) { const b = a.k[0].toUpperCase(); if (a.k === "AA" || a.k === "jump") { aa++; continue; } if (a.k === "Flash" || a.k.length > 2) continue; if (b === "R") { if (hurts(a.mv)) ult = 1; continue; } if (!hurts(a.mv)) { if (/^buff/.test(a.mv)) aa += .3; continue; } used[b] = (used[b] || 0) + 1; share += used[b] === 1 ? 1 / n : a.k[1] ? 0 : .45 / n; }
      const armor = Math.max(0, e.AR * (1 - s.apen) - s.leth), mres = Math.max(0, e.MR * (1 - s.mpen) - s.mpf), cut = r => 100 / (100 + Math.max(0, r)), P = cut(armor), M = cut(mres), cm = 1 + s.crit / 100 * (s.critMul - 1);
      const raw = x => x[0] * bs + x[1] / 100 * s.AD + x[2] / 100 * s.ap, mul = k.t === "p" ? P : k.t === "m" ? M : k.t === "t" ? (P + 1) / 2 : .55 * P + .45 * M;
      const ab = (raw(k.r) + k.hp / 100 * bs * e.HP) * Math.min(1.5, share) * mul * s.aba + raw(k.ul) * ult * mul * s.aba, at = aa * (s.AD * cm * P + (k.oh[0] * bs + k.oh[1] / 100 * s.ap) * M);
      const ul = raw(k.ul) * ult * mul * s.aba; return { dmg: ab + at, hp: e.HP, f: (ab + at) / e.HP, parts: { aa: at, r: ul, ab: ab - ul } };
    } catch { return null; }
  }

  /* ----- the film: who moves where and when, what flies, what hits ----- */
  function film(c, foe, small){
    const L = steps(c), V = small ? 600 : 820, H = small ? 420 : 430, melee = !A || !A.base || !A.base[c.id] || A.base[c.id][9] < 350, R = small ? 47 : 56, near = R * 2.35, u = small ? .74 : 1;
    /* ground: x goes right, z goes away from you (half as tall on screen) */
    const thru = L.filter(s => s.acts.some(a => a.k === "run" || /past|fling/.test(a.mv))).length, back = thru ? .1 : 0; /* leave room on the right when someone runs past */
    const M = { x: V * (melee ? .29 - back : small ? .17 : .19), z: 210 }, T = { x: V * (melee ? .7 - back * 1.5 : (small ? .74 : .77) - back), z: 360 };
    const seg = { m: [], t: [] }, fx = [], hits = [], marks = [], acts = [], names = abilities(c); let t = 650, ck = ""; const hasAlly = L.some(s => s.acts.some(a => /ally/.test(a.mv)));
    const move = (w, p, t0, d, o = {}) => { const q = w === "m" ? M : T; p = { x: cl(p.x, R * 1.45, V - R * 1.45), z: cl(p.z, 60, 500) }; seg[w].push({ t0, t1: t0 + d, a: { ...q }, b: p, ...o }); q.x = p.x; q.z = p.z; };
    const dir = () => { const dx = T.x - M.x, dz = T.z - M.z, d = Math.hypot(dx, dz) || 1; return { x: dx / d, z: dz / d, d }; };
    const beside = (g = near) => { const d = dir(), s = d.x < 0 ? -1 : 1, x = T.x - d.x * g; return Math.abs(T.x - x) < g * .82 ? { x: T.x - s * g * .9, z: T.z - Math.sign(d.z) * g * .4 } : { x, z: T.z - d.z * g }; }; /* depth is drawn squashed, so standing right in front of someone would hide them */
    const add = (type, t0, d, o = {}) => { fx.push({ type, k: ck, t0, t1: t0 + d, ...o }); return t0 + d; }; /* k: the key it belongs to, so it is painted in that ability's look */
    const reach = (max, t0) => { const d = dir().d; if (d <= max + 6 && Math.hypot(T.x - M.x, (T.z - M.z) * H * .00082) > R * 1.85) return t0; const ms = Math.min(420, 130 + (d - max) * .9); move("m", beside(max), t0, ms, { walk: 1 }); return t0 + ms; };
    const hit = (at, w, ef, i, o = {}) => { hits.push({ t: at, k: ck, w: ef.includes("none") ? 0 : w, i, x: T.x, z: T.z, ...o }); const cc = ef.filter(e => W2[e]); if (cc.length && !o.quiet) cc.forEach((e, n) => { const old = fx.find(f => f.type === "cc" && f.e === e && at < f.t1 + 100); if (old) old.t1 = at + 900; else add("cc", at + n * 60, 900, { txt: W2[e], e }); });
      if (ef.includes("heal")) add("heal", at, 700); if (ef.includes("up")) move("t", T, at, 620, { arc: 78 * u }); const d = dir();
      if (ef.includes("push")) move("t", { x: T.x + d.x * 120 * u, z: T.z + d.z * 120 * u }, at, 300, { ease: "out" }); if (ef.includes("drag") && !o.pulled) { const g = Math.max(near, d.d - 100 * u); move("t", { x: M.x + d.x * g, z: M.z + d.z * g }, at, 320, { ease: "out" }); }
      if (ef.includes("fear")) move("t", { x: T.x + d.x * 60 * u, z: T.z + d.z * 60 * u }, at + 80, 520); if (ef.includes("charm") || ef.includes("taunt")) { const g = Math.max(near, d.d - 110 * u); move("t", { x: M.x + d.x * g, z: M.z + d.z * g }, at + 80, 520); } };
    function act(word, ef, i, t0){
      const num = +(word.match(/\d$/) || [0])[0], sh = word.replace(/\d$/, ""), f = { ...M }, d0 = dir(), big = L[i].acts.some(a => /^[Rr]\d?$/.test(a.k)); let e = t0;
      const at = () => ({ from: { ...M }, to: { ...T } });
      switch (sh) {
        case "bolt": { const map = ef.includes("map"), D = map ? 760 : 170 + d0.d * .34, n = ef.includes("burst") ? 5 : 1; e = add("bolt", t0 + 90, D, { ...at(), i, big: big || ef.includes("big"), map, burst: n > 1, pierce: ef.includes("pierce") }); for (let j = 0; j < n; j++) hit(e + j * D * .2, 1 / n, j ? [] : ef, i, { big: big && !j }); return e + (n > 1 ? D * .8 : 0) + 120; }
        case "home": { const n = num || 1; for (let j = 0; j < n; j++) { e = add("home", t0 + 70 + j * 85, 190 + d0.d * .34, { ...at(), i, j, n, big: big && n === 1, bounce: ef.includes("bounce") }); hit(e, 1 / n, j === n - 1 ? ef : ef.filter(x => x === "none"), i, { big: big && j === n - 1 }); } return e + 110; }
        case "fan": { const a = at(); for (let j = -2; j <= 2; j++) add("shard", t0 + 80, 420, { ...a, i, ang: j * .16, over: j !== 0 }); e = t0 + 80 + 330; hit(e, 1, ef, i, { big }); return e + 140; }
        case "boom": add("boom", t0 + 80, 900, { ...at(), i, big }); e = t0 + 900; hit(t0 + 80 + 270, .5, ef, i, { big }); hit(t0 + 80 + 610, .5, ef.filter(x => x === "none"), i, { big }); return e + 60;
        case "beam": { const n = num || 1; add("aim", t0, 260, { ...at(), i }); e = add("beam", t0 + 230, n > 1 ? 1100 : 320, { ...at(), i, big }); for (let j = 0; j < n; j++) hit(t0 + 260 + j * 330, 1 / n, j ? [] : ef, i, { big: big && j === n - 1 }); return e; }
        case "crack": e = add("crack", t0 + 100, 620, { ...at(), i, big }); hit(t0 + 100 + 220, 1, ef, i, { big }); return t0 + 520;
        case "spot": add("ring", t0 + 40, 420, { ...at(), i, big }); e = t0 + 460; add("blast", e, 480, { to: { ...T }, i, big }); hit(e, 1, ef, i, { big }); return e + 240;
        case "sky": add("ring", t0 + 40, 440, { ...at(), i, big: 1 }); add("fall", t0 + 260, 220, { to: { ...T }, i }); e = t0 + 480; add("blast", e, 560, { to: { ...T }, i, big: 1 }); hit(e, 1, ef, i, { big: 1 }); return e + 280;
        case "rain": add("ring", t0 + 40, 1150, { ...at(), i, big: 1, stay: 1 }); for (let j = 0; j < 4; j++) { const p = { x: T.x + (rnd(i * 9 + j) - .5) * 90 * u, z: T.z + (rnd(i * 5 + j) - .5) * 110 * u }; add("fall", t0 + 160 + j * 230, 170, { to: p, i, thin: 1 }); add("blast", t0 + 330 + j * 230, 320, { to: p, i, small: 1 }); hit(t0 + 330 + j * 230, .25, j ? [] : ef, i, { x: p.x, z: p.z }); } return t0 + 1200;
        case "nova": t0 = reach(150 * u, t0); add("nova", t0 + 120, 520, { at: { ...M }, i, big }); e = t0 + 240; hit(e, 1, ef, i, { big }); return e + 220;
        case "aura": t0 = reach(150 * u, t0); add("aura", t0, 1000, { i, big }); for (let j = 0; j < 3; j++) hit(t0 + 220 + j * 270, 1 / 3, j ? [] : ef, i); return t0 + 860;
        case "spin": t0 = reach(near, t0); e = add("spin", t0 + 40, 700, { i, big }); hit(t0 + 200, .5, ef, i, { big }); hit(t0 + 480, .5, ef.filter(x => x === "none"), i); return e;
        case "cone": t0 = reach(200 * u, t0); add("cone", t0 + 80, 420, { ...at(), i, big }); e = t0 + 260; hit(e, 1, ef, i, { big }); return e + 200;
        case "spray": { t0 = reach(melee ? 190 * u : 9999, t0); e = add("spray", t0 + 80, 1250, { ...at(), i, big, around: ef.includes("around") }); const n = num || 5; for (let j = 0; j < n; j++) hit(t0 + 330 + j * (900 / n), 1 / n, j ? [] : ef, i); return e; }
        case "dash": add("trail", t0 + 60, 420, { i }); { const ms = Math.min(300, 120 + d0.d * .35); move("m", beside(), t0 + 60, ms, { ease: "in", dash: 1 }); e = t0 + 60 + ms; } hit(e, 1, ef, i, { big }); return e + 200;
        case "chain": e = add("rope", t0 + 70, 220 + d0.d * .2, { ...at(), i, hold: 260 }); hit(e, 1, ef, i, { big }); add("trail", e + 80, 400, { i }); move("m", beside(), e + 80, 240, { ease: "in", dash: 1 }); return e + 380;
        case "hook": { t0 = reach(330 * u, t0); e = add("rope", t0 + 100, 240 + dir().d * .25, { ...at(), i, hold: 320, pull: 1 }); hit(e, 1, ef.includes("ghost") ? [] : [...ef, "drag"], i, { big, pulled: 1 }); if (ef.includes("ghost")) add("ghost", e + 40, 620, { from: { ...T }, to: { x: M.x + dir().x * near, z: M.z + dir().z * near }, i }); else move("t", { x: M.x + dir().x * near, z: M.z + dir().z * near }, e + 50, 280, { ease: "in" }); return e + 420; }
        case "leap": { const ms = 340 + d0.d * .2; move("m", beside(), t0 + 60, ms, { arc: (110 + d0.d * .15) * u, dash: 1 }); e = t0 + 60 + ms; add("blast", e, 460, { to: { ...M }, i, big, low: 1 }); hit(e + 20, 1, ef, i, { big }); return e + 260; }
        case "blink": add("puff", t0 + 40, 360, { at: { ...M }, i }); { const d = d0; move("m", { x: T.x + d.x * near * .9, z: T.z - d.z * near * .9 }, t0 + 110, 1, { gone: 90 }); } add("puff", t0 + 130, 360, { at: { ...M }, i }); e = t0 + 300; if (!ef.includes("none")) { add("slash", e - 40, 260, { i, big, thru: 1 }); hit(e, 1, ef, i, { big }); } return e + 180;
        case "past": t0 = reach(230 * u, t0); { const d = dir(), g = near * 1.15; add("trail", t0 + 50, 420, { i }); add("slash", t0 + 130, 340, { i, big, thru: 1 }); move("m", { x: T.x + d.x * g, z: T.z + d.z * g }, t0 + 50, 230, { ease: "in", dash: 1 }); e = t0 + 190; hit(e, 1, ef, i, { big }); return e + 260; }
        case "retreat": { const d = d0; add("trail", t0 + 40, 380, { i }); move("m", { x: M.x - d.x * 130 * u, z: M.z - d.z * 130 * u }, t0 + 40, 260, { ease: "out", arc: 26 * u, dash: 1 }); return t0 + 360; }
        case "step": { const g = Math.max(near, d0.d - (melee ? 170 : 110) * u), far = d0.d - g > 30; add("trail", t0 + 40, 380, { i }); move("m", far ? beside(g) : { x: M.x - d0.z * 70 * u, z: M.z + d0.x * 70 * u }, t0 + 40, 230, { ease: "out", dash: 1 }); return t0 + 340; }
        case "side": { const s = M.z > 300 ? -1 : 1; add("trail", t0 + 40, 380, { i }); move("m", { x: M.x + 30 * u, z: M.z + 130 * s }, t0 + 40, 250, { ease: "out", dash: 1 }); return t0 + 360; }
        case "hit": case "aa": { const aa = sh === "aa", ms = aa ? 70 : 110; if (melee) { t0 = reach(near, t0); const d = dir(); add("lunge", t0, 260, { d }); add("slash", t0 + ms, aa ? 200 : 280, { i, big: !aa, plain: aa }); e = t0 + ms + 50; } else e = add("bolt", t0 + 50, 130 + d0.d * .26, { ...at(), i, small: aa, plain: aa, big: !aa }); hit(e, 1, ef, i, { aa, big: !aa && big }); return e + (aa ? 130 : 210); }
        case "shield": add("shield", t0 + 40, 1000, { i }); return t0 + 380;
        case "buff": add("buff", t0 + 40, 800, { i, big }); return t0 + (big ? 560 : 380);
        case "hide": add("puff", t0 + 40, 500, { at: { ...M }, i }); add("hide", t0 + 60, 700, {}); return t0 + 480;
        case "wall": add("wall", t0 + 100, 1100, { to: { ...T }, d: d0, i, big }); e = t0 + 300; hit(e, ef.length ? 1 : 0, ef, i, { big: ef.length && big, soft: !ef.length }); return e + 280;
        case "trap": { const p = { x: T.x - d0.x * 92 * u, z: T.z - d0.z * 92 * u - 34 }; add("toss", t0 + 40, 260, { from: f, to: p, i }); add("trap", t0 + 300, 1300, { at: p, i }); e = t0 + 520; hit(e, .6, ef, i, { big: 0 }); add("blast", e, 360, { to: p, i, small: 1 }); return e + 220; }
        case "pull": t0 = reach(230 * u, t0); add("cone", t0 + 60, 460, { ...at(), i, rev: 1 }); e = t0 + 240; hit(e, 1, [...ef, "drag"], i, { big, pulled: 1 }); { const d = dir(); if (d.d > near) move("t", { x: M.x + d.x * near, z: M.z + d.z * near }, e, 260, { ease: "out" }); } return e + 320;
        case "ally": add("ally", t0 + 60, 900, { i, big, heal: ef.includes("heal") }); return t0 + 480;
        case "recall": for (let j = 0; j < 5; j++) add("shard", t0 + 60 + j * 25, 460, { from: { x: T.x + d0.x * 150 * u, z: T.z + d0.z * 150 * u + (j - 2) * 60 }, to: f, i, ang: 0, back: 1 }); e = t0 + 250; hit(e, 1, ef, i, { big: 1 }); return e + 300;
        case "ring": add("ring", t0 + 40, 360, { ...at(), i, big: 1 }); add("cage", t0 + 380, 1100, { to: { ...T }, i }); e = t0 + 440; hit(e, 1, ef, i); return e + 260;
        case "fling": t0 = reach(near, t0); { const d = dir(); e = t0 + 140; hit(e, 1, ["push"].filter(() => 0).concat(ef), i, { big }); add("slash", t0 + 60, 260, { i, big: 1 }); move("t", { x: M.x - d.x * near, z: M.z - d.z * near }, e, 420, { arc: 120 * u }); } return e + 480;
        case "swallow": t0 = reach(near, t0); e = t0 + 160; add("slash", t0 + 80, 240, { i, big: 1 }); hit(e, 1, ["hold"], i, { big: 1 }); add("gulp", e, 760, {}); return e + 820;
        default: return t0 + 200;
      }
    }
    /* the wind-up: the key goes down, the aim line shows and the ability gathers before it is let go. Someone who has to be close walks in first */
    const NEAR = { crack: melee ? 260 * u : 9999, nova: 150 * u, aura: 150 * u, spin: near, cone: 200 * u, hook: 330 * u, past: 230 * u, pull: 230 * u, fling: near, swallow: near, hit: melee ? near : 9999, spray: melee ? 190 * u : 9999 }, FORM = { q: 1, w: 1, e: 1, r: 1 };
    const press = (a, s, i, j, e) => { const ps = (a.mv || "buff").split("+"), sh = a.k === "AA" ? "aa" : a.k.length > 2 ? a.k.toLowerCase() : ps[0].split(" ")[0].replace(/\d$/, ""), mods = (a.mv || "").split(/[ +]/).slice(1).filter(x => x !== "pop" || open.length), ab = names && /^[QWERqwer]\d?$/.test(a.k) ? names.a.find(q => q.k === a.k[0].toUpperCase()) : null, nm = ab ? c.n === "Fizz" ? [ab.n] : ab.n.split(/ \/ | \| /) : [""], said = nm.find(x => s.raw.toLowerCase().includes(x.toLowerCase().split(" ")[0])); if (c.n === "Jayce") nm.reverse(); /* its hammer names come first */ if (NEAR[sh]) e = reach(NEAR[sh], e);
      acts.push({ t: e, k: a.k, sh, mods, i, n: j, of: s.acts.length, cap: ab ? a.k[0].toUpperCase() : a.k === "Flash" ? "F" : a.k === "AA" || a.k === "jump" ? "AA" : "", name: ab ? said || nm[Math.min(nm.length - 1, FORM[a.k[0]] || (+a.k[1] || 1) - 1)] : { AA: "Basic attack", Flash: "Flash", jump: "Brush leap", run: "Run past them", catch: "Catch the axe", charge: "Ready the stun" }[a.k] || s.main });
      if (!ab) return e; const w = mods.includes("charge") ? 640 : j ? 180 : 300; add("cast", e, w, { from: { ...M }, to: { ...T }, i, sh, mods, big: /^[Rr]/.test(a.k) }); return e + w; };
    /* marks stay on the target until something sets them off */
    let open = []; const left = (a, i, h0) => { const nh = hits.slice(h0), w = (a.mv || "").split(/[ +]/); if (!nh.length) return; nh[0].first = 1; const at = nh[nh.length - 1].t; if (w.includes("pop") && open.length) { open.forEach(f => { f.t1 = nh[0].t + 30; f.of = open.length; }); add("blast", nh[0].t + 30, 520, { to: open[0].at || { x: nh[0].x, z: nh[0].z }, i, k: open[0].k }); open = []; } if (w.includes("mark")) { const tr = fx.filter(f => f.type === "trap" && f.k === a.k).pop(); if (tr) { tr.t1 = 1e6; open.push(tr); return; } /* a barrel waits where it was put */ add("mark", at + 40, 1e6, { i, n: open.length, of: 1 }); open.push(fx[fx.length - 1]); open.forEach(f => { f.of = open.length; }); } };
    L.forEach((s, i) => { const t0 = t; let e = t;
      s.acts.forEach((a, j) => { if (j) e += a.k === "AA" ? 30 : 70; ck = a.k; e = press(a, s, i, j, e); a.t = e; const h0 = hits.length;
        if (a.k === "AA") e = act("aa", (a.mv || "").split(" ").slice(1), i, e); else if (a.k === "Flash") { add("flash", e, 420, { at: { ...M } }); const d = dir(), g = Math.max(near * 1.3, d.d - 240 * u); move("m", beside(g), e + 90, 1, { gone: 60 }); add("flash", e + 100, 420, { at: { ...M } }); e += 420; }
        else if (a.k === "jump") e = act("leap", [], i, e); else if (a.k === "run") { const d = dir(); move("m", { x: T.x + d.x * near, z: T.z + d.z * near + 60 }, e, 620, { walk: 1 }); for (let q = 0; q < 3; q++) hits.push({ t: e + 260 + q * 170, w: .33, i, x: T.x, z: T.z }); e += 700; }
        else if (a.k === "catch") { add("buff", e, 500, { i }); e += 380; } else if (a.k === "charge") { add("buff", e, 700, { i, big: 1 }); e += 560; }
        else { const ps = (a.mv || "buff").split("+"); let end = e; ps.forEach((p, n) => { const w = p.split(" "); end = act(w[0], w.slice(1), i, n ? end - 60 : e); }); e = end; } left(a, i, h0); });
      if (!s.acts.length) { ck = "P"; acts.push({ t: e, k: "P", sh: "buff", mods: [], i, n: 0, of: 1, cap: "", name: s.main }); add("buff", e, 500, { i }); e += 420; }
      marks.push({ t0, t1: e, i }); t = e + 190; });
    open.forEach(f => { f.t1 = t + 900; }); hits.sort((a, b) => a.t - b.t); const last = hits.filter(h => h.w > 0).pop(), dur = t + 1250; for (const w of ["m", "t"]) seg[w].sort((a, b) => a.t0 - b.t0);
    /* a teammate stands wherever nobody else is going to be */
    const p0 = seg.m[0] ? seg.m[0].a : M, busy = [p0, seg.t[0] ? seg.t[0].a : T, ...seg.m.map(s => s.b), ...seg.t.map(s => s.b)], room = q => Math.min(...busy.map(b => Math.hypot(b.x - q.x, (b.z - q.z) * H * .00082))), al = [{ x: p0.x + V * .17, z: 490 }, { x: R * 1.35, z: 470 }, { x: V * .36, z: 500 }, { x: p0.x - V * .165, z: 350 }].filter(q => q.x > R).reduce((a, q) => room(a) > R * 2.1 || room(a) >= room(q) ? a : q);
    return { c, foe, L, V, H, R, u, seg, fx, hits, marks, acts, dur, end: t, last: last ? last.t : 0, start: { m: seg.m[0] ? seg.m[0].a : { ...M }, t: seg.t[0] ? seg.t[0].a : { ...T } }, al: hasAlly ? al : null, melee };
  }
  /* health lost by a moment, and the number on each hit. The estimate is made of basic attacks, the ultimate and the other abilities, and each part is shared out
     among its own hits (big ones get more), so the numbers always add up to the estimate */
  function weigh(F, p){ const of = h => h.aa || h.k === "jump" ? "aa" : /^[Rr]\d?$/.test(h.k) ? "r" : "ab", R = F.hits.map(h => h.w * (h.big ? 1.3 : 1)), S = { aa: 0, r: 0, ab: 0 }; F.hits.forEach((h, i) => { S[of(h)] += R[i]; }); const all = S.aa + S.r + S.ab || 1, V = p ? { ...p.parts } : { aa: S.aa * .55, r: S.r * 1.7, ab: S.ab }; let spare = 0; for (const k in V) if (!S[k]) { spare += V[k]; V[k] = 0; }
    const dm = F.hits.map((h, i) => { const k = of(h); return S[k] ? V[k] * R[i] / S[k] + spare * R[i] / all : 0; }), sum = dm.reduce((a, b) => a + b, 0) || 1; let k = 0; F.f = p ? Math.min(1, p.f) : .6; F.nums = !!p; F.total = p ? Math.round(p.dmg / 50) * 50 : 0; F.hits.forEach((h, i) => { k += dm[i] / sum; h.sum = k; h.dmg = p && dm[i] > 0 ? Math.max(5, Math.round(dm[i] / 5) * 5) : 0; }); F.max = Math.max(1, ...F.hits.map(h => h.dmg)); }

  /* the art is unpacked in the background, so the first frame never has to wait for it */
  const img = {}, pic = k => { const s = A && A.sprites[k]; if (!s) return null; if (!img[k]) { const m = img[k] = {}, url = assetURL(s.file), got = b => { m.b = b; players.forEach(p => p.S && !p.on && p.paint()); }; (window.createImageBitmap ? fetch(url).then(r => r.ok ? r.blob() : Promise.reject()).then(b => createImageBitmap(b)) : Promise.reject()).catch(() => { const i = new Image(); i.src = url; return i.decode().then(() => i); }).then(got).catch(() => {}); } return img[k].b || null; }, players = new Set();

  /* ----- the player ----- */
  let low = store.get("rcs.cvlow", false) === true;
  const picked = {}; /* the target chosen for each champion this visit */
  const foesFor = (c, first) => { const l = []; const add = x => { if (x && x.id !== c.id && !l.includes(x)) l.push(x); }; (first || []).forEach(add); (c.m ? c.m.r : []).slice(0, 8).forEach(r => add(CHAMPS.find(x => x.n === r[0]))); return l.slice(0, 4); };
  /* html for one player; me is who presses the keys, foes are suggested targets, hers: true when it is an enemy's combo against you */
  function html(c, foes, vs){
    const l = foesFor(c, foes), sel = !vs && picked[c.id] || (l[0] && l[0].id) || "dummy"; if (sel !== "dummy" && byId[sel] && !l.some(x => x.id === sel)) l.unshift(byId[sel]);
    return `<div class="cv" data-cv="${c.id}" data-foe="${sel}"${vs ? " data-vs" : ""}><div class="cv-st"><canvas role="img" aria-label="Animated replay of ${esc(c.n)}'s main combo"></canvas><button type="button" class="cv-big" data-cvp aria-label="Play ${esc(c.n)}'s combo"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6L19 12z"/></svg><span>${vs ? "Watch what to dodge" : "Watch the combo"}</span></button></div>
      <div class="cv-bar" hidden><button type="button" class="cv-b" data-cvp aria-label="Play"></button><input type="range" min="0" max="1000" value="0" step="1" aria-label="Position in the replay"><button type="button" class="cv-b cv-sp" data-cvs aria-pressed="false" title="Half speed">½×</button><button type="button" class="cv-b" data-cvd hidden aria-label="Save as a video" title="Save as a video"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11m0 0 4-4m-4 4-4-4M5 20h14"/></svg></button></div>
      <p class="cv-cap" aria-live="polite"></p>
      ${vs ? "" : `<div class="cv-vs" role="group" aria-label="Target"><span>On</span>${l.slice(0, 4).map(x => `<button type="button" data-cvf="${x.id}" aria-pressed="${sel === x.id}" aria-label="${esc(x.n)}" title="${esc(x.n)}">${champPic(x, 34)}</button>`).join("")}<button type="button" class="cv-dm" data-cvf="dummy" aria-pressed="${sel === "dummy"}" aria-label="Practice dummy" title="Practice dummy"><i></i></button></div>`}</div>`;
  }
  function mount(el){
    const c = byId[el.dataset.cv]; if (!c || el.P || !MOVES || !A || !KIT) return; if (!MOVES.c[c.n]) { const f = el.parentElement.querySelector(".cv-ft"); el.remove(); if (f) f.remove(); return; } /* a champion newer than the move list keeps its plain combo row */ pic("champ"); pic("abil"); const cv = el.querySelector("canvas"), st = el.querySelector(".cv-st"), bar = el.querySelector(".cv-bar"), rng = el.querySelector("input"), cap = el.querySelector(".cv-cap"), big = el.querySelector(".cv-big"), g = cv.getContext("2d", { alpha: false });
    const chips = () => { const x = el.parentElement.querySelector(".combo"); return x ? [...x.querySelectorAll(".cstep")] : []; };
    const P = el.P = { el, low, t: 0, on: false, half: false, F: null, S: null, raf: 0, step: -2 }; let pow = null, seen2 = true, stopAt = 0;
    const foe = () => byId[el.dataset.foe] || null;
    P.size = () => { const w = st.clientWidth; if (!w) return false; const small = w < 560, V = small ? 600 : 820, H = small ? 420 : 430, h = Math.round(w * H / V), d = Math.min(P.low ? 1.25 : w < 560 ? 2 : 1.75, devicePixelRatio || 1); if (P.S && P.S.w === w && P.S.d === d) return true; cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.height = h + "px"; st.style.aspectRatio = "auto"; const k = cv.width / V; P.S = { w, d, k, css: w / V, bg: CFX.stage(V, H, Math.min(k, 1.6), c), pic, still: FX.level === 0, font: getComputedStyle(document.body).fontFamily, rich: FX.level === 2 && !P.low, V }; if (!P.F || P.F.V !== V) P.make(); return true; };
    P.make = () => { P.F = film(c, foe(), P.S.V === 600); P.F.vs = el.hasAttribute("data-vs"); pow = power(c, foe(), P.F.L); weigh(P.F, pow); P.F.cover = Math.max(480, (P.F.hits.find(h => h.w) || { t: 900 }).t - 110); if (P.F.al) { const l = (PARTNER_ORDER[c.r] || [])[0], d = l ? partners(c, l)[0] : null; P.F.mate = d ? d.c : byId.Jinx; } };
    P.paint = () => { if (!el.isConnected) { P.stop(); players.delete(P); return; } if (!P.size()) return; P.S.rich = FX.level === 2 && !P.low; P.S.still = FX.level === 0 && !P.rec; CFX.draw(g, P.F, !P.t && !P.on && bar.hidden ? P.F.cover : P.t, P.S); }; /* before the first play it shows the moment just before the first hit, not a dark frame */
    const line = () => { const F = P.F, total = F.L.length, m = F.marks.filter(q => P.t >= q.t0 - 40).pop(), i = P.t <= 0 ? -1 : P.t >= F.end ? total : m ? m.i : -1; if (i === P.step) return; P.step = i; chips().forEach((e, j) => { e.classList.toggle("cs-on", j === i); e.classList.toggle("cs-dim", i >= 0 && i < total && j > i); });
      if (i < 0) { cap.textContent = ""; return; } if (i >= total) { cap.innerHTML = result(); return; } const s = F.L[i], a = s.acts.find(q => /^[QWERqwer]\d?$/.test(q.k)), ab = abilities(c), nm = a && ab ? (ab.a.find(q => q.k === a.k[0].toUpperCase()) || {}).n : "", ef = [...new Set(s.acts.flatMap(q => (q.mv || "").split(/[ +]/)).filter(q => SAY[q]))].map(q => SAY[q]), low = s.note.toLowerCase(), wy = el.hasAttribute("data-vs") ? "" : CFX.why(c, F.L, i);
      cap.innerHTML = `<strong>${i + 1} of ${total}: ${esc(a ? a.k.toUpperCase() : s.acts.some(q => q.k === "AA") ? "Basic attack" : s.main)}</strong>${nm ? ` ${esc(nm)}` : ""}${s.note && !(wy && `${nm} ${wy}`.toLowerCase().includes(low.split(/[ ,]/)[0])) ? `, ${esc(s.note)}` : ""}${wy ? `${/[!?]$/.test(nm) && !s.note ? "" : "."} ${esc(wy)}` : ef.length && !ef.some(q => low.includes(q.split(" ")[0].replace(/s$/, ""))) ? `. It ${ef.slice(0, 2).join(" and ")}${/ with | if | on |late|when/.test(low) || /stun on|when/.test(low) ? " when the setup is right" : ""}.` : ""}`; };
    const result = () => { const f = foe(); if (!pow) return "That's the full combo."; if (!f) return `<strong>About ${(Math.round(pow.dmg / 50) * 50).toLocaleString()} damage</strong> to a practice dummy at level 11 with three items. Rift's estimate.`; const q = Math.round(pow.f * 20) * 5; return q >= 100 ? `<strong>Enough to take ${esc(f.n)} from full health to zero</strong> if everything lands, at level 11 with three items each. Rift's estimate.` : `<strong>About ${Math.max(5, q)}% of ${esc(f.n)}'s health</strong> if everything lands, at level 11 with three items each. Rift's estimate.`; };
    const icon = () => { const b = bar.querySelector("[data-cvp]"), end = P.t >= P.F.dur; b.setAttribute("aria-label", P.on ? "Pause" : end ? "Play again" : "Play"); b.innerHTML = P.on ? '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>' : end ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12a7 7 0 1 0 2.2-5.1M5 4v4h4"/></svg>' : '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6L19 12z"/></svg>'; };
    const sync = () => { rng.value = Math.round(P.t / P.F.dur * 1000); rng.setAttribute("aria-valuetext", `${(P.t / 1000).toFixed(1)} of ${(P.F.dur / 1000).toFixed(1)} seconds`); line(); };
    P.stop = () => { P.on = false; cancelAnimationFrame(P.raf); if (P.F) icon(); };
    P.play = (from, to) => { if (!P.size()) return; big.hidden = true; bar.hidden = false; players.forEach(q => q !== P && q.stop()); if (from != null) P.t = from; else if (P.t >= P.F.dur - 5) P.t = 0; stopAt = to || 0;
      if (FX.level === 0 && !P.rec) { /* motion off: one step at a time, as still pictures */ const m = P.F.marks, i = m.findIndex(q => q.t1 > P.t + 1 && stillAt(q) > P.t + 1); P.t = from != null && to ? stillAt(m.find(q => q.t0 >= from - 60) || m[0]) : i < 0 ? P.F.dur : stillAt(m[i]); P.paint(); sync(); icon(); return; }
      P.on = true; P.at = performance.now(); icon(); let last = 0, n = 0, sum = 0; cancelAnimationFrame(P.raf); const f = now => { if (!P.on) return; if (!el.isConnected) return P.stop(); if (last) { /* a device that can't keep up gets a lighter picture after half a second */ if (!P.low && !P.rec) { sum += Math.min(100, now - last); if (++n === 24) { if (sum / n > 21) { P.low = low = true; store.set("rcs.cvlow", true); } n = sum = 0; } } let dt = Math.min(50, now - last) * (P.half ? .5 : 1); if (P.S.rich && P.F.last && P.t > P.F.last - 140 && P.t < P.F.last + 170) dt *= .42; P.t += dt; } last = now; const end = stopAt || P.F.dur; if (P.t >= end) { P.t = end; P.paint(); sync(); P.stop(); if (P.done) P.done(); return; } P.paint(); sync(); P.raf = requestAnimationFrame(f); }; P.raf = requestAnimationFrame(f); };
    const stillAt = q => { const h = P.F.hits.find(x => x.i === q.i && x.w); return Math.min(q.t1, h ? h.t + 60 : q.t0 + 180); };
    P.jump = i => { const m = P.F.marks[i]; if (m) P.play(Math.max(0, m.t0 - 60), m.t1 + 160); };
    /* the second half of a double-click on play isn't a pause */ const flip = () => { if (!P.on) P.play(); else if (performance.now() - P.at > 400) P.stop(); };
    el.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) { if (e.target === cv && !bar.hidden) flip(); return; } if (b.matches("[data-cvp]")) flip(); else if (b.matches("[data-cvs]")) { P.half = !P.half; b.setAttribute("aria-pressed", P.half); if (!P.on) P.play(); } else if (b.matches("[data-cvf]")) { picked[c.id] = el.dataset.foe = b.dataset.cvf; el.querySelectorAll("[data-cvf]").forEach(x => x.setAttribute("aria-pressed", x === b)); P.stop(); if (P.S) P.make(); P.t = 0; P.step = -2; if (bar.hidden) P.paint(); else P.play(0); } else if (b.matches("[data-cvd]")) save(P, c, foe(), b); });
    rng.addEventListener("input", () => { P.stop(); P.t = rng.value / 1000 * P.F.dur; P.paint(); line(); icon(); });
    chips().forEach((e, i) => { e.classList.add("cs-tap"); e.tabIndex = 0; e.setAttribute("role", "button"); e.setAttribute("aria-label", `Show step ${i + 1}: ${e.textContent.trim()}`); const go = () => { if (P.size()) P.jump(i); }; e.addEventListener("click", go); e.addEventListener("keydown", k => { if (k.key === "Enter" || k.key === " ") { k.preventDefault(); go(); } }); });
    for (const q of players) if (!q.el.isConnected) { q.stop(); if (q.ro) q.ro.disconnect(); if (q.io) q.io.disconnect(); clearTimeout(q.soon); players.delete(q); } /* players from pages that are gone let go of everything */
    players.add(P); (P.ro = new ResizeObserver(() => { if (P.ready && st.clientWidth && (!P.S || P.S.w !== st.clientWidth)) P.paint(); })).observe(st); (P.io = new IntersectionObserver(l => { seen2 = l[l.length - 1].isIntersecting; if (!seen2 && P.on && !P.rec) P.stop(); })).observe(cv); /* the picture is set up after the page has finished sliding in, so it never holds a tab change up */ /* then, in spare moments, every shape the film needs is drawn once into a tiny picture, so the first play doesn't stutter while they are made */
    const warm = () => { if (!window.requestIdleCallback || FX.level !== 2) return; const g2 = document.createElement("canvas").getContext("2d"); let j = 0; const f = d => { if (!el.isConnected || P.on || !P.S) return; while (j < 30 && d.timeRemaining() > 5) CFX.draw(g2, P.F, P.F.dur * j++ / 30, { ...P.S, k: .08 }); if (j < 30) requestIdleCallback(f); }; requestIdleCallback(f); };
    P.soon = setTimeout(() => { P.ready = true; const go = () => { P.paint(); warm(); }; window.requestIdleCallback ? requestIdleCallback(go, { timeout: 500 }) : go(); }, FX.level ? 420 : 0); if (canRec() && DL) bar.querySelector("[data-cvd]").hidden = false;
  }
  addEventListener("visibilitychange", () => { if (document.hidden) players.forEach(p => p.stop()); });

  /* ----- saving: the same film recorded from the canvas into a real video file ----- */
  const TYPES = ["video/mp4;codecs=avc1.42E01E", "video/mp4", "video/webm;codecs=vp9", "video/webm"], canRec = () => typeof MediaRecorder !== "undefined" && HTMLCanvasElement.prototype.captureStream && TYPES.find(x => MediaRecorder.isTypeSupported(x));
  async function save(P, c, foe, btn){
    const type = canRec(); if (!type || !DL || P.rec) return; btn.disabled = true; toast("Recording. This takes as long as the combo."); P.stop(); const cv = P.el.querySelector("canvas"), rec = new MediaRecorder(cv.captureStream(60), { mimeType: type, videoBitsPerSecond: 9e6 }), parts = []; rec.ondataavailable = e => e.data.size && parts.push(e.data); const half = P.half; P.half = false; P.rec = true;
    const done = () => { P.rec = false; P.half = half; P.done = null; btn.disabled = false; };
    rec.onstop = async () => { const ok = P.t >= P.F.dur - 5; done(); if (!ok) { toast("Recording stopped"); return; } const ext = type.includes("mp4") ? "mp4" : "webm"; try { await DL.save({ filename: `${c.n.replace(/[^A-Za-z ]/g, "")} combo.${ext}`, data: new Blob(parts, { type: type.split(";")[0] }) }); toast("Video saved"); } catch (e) { if (e && e.code !== "declined") toast("The video couldn't be saved here"); } };
    rec.onerror = done; rec.start(); P.done = () => setTimeout(() => rec.state !== "inactive" && rec.stop(), 120); const st0 = P.stop; P.play(0); const iv = setInterval(() => { if (!P.rec) return clearInterval(iv); if (!P.on && P.t < P.F.dur - 5) { clearInterval(iv); rec.state !== "inactive" && rec.stop(); } }, 400);
  }

  /* players appear wherever their html does */
  let asked = false, q = 0; const scan = () => { q = 0; const l = document.querySelectorAll(".cv"); if (!l.length) return; if (!MOVES) { if (!asked) { asked = true; load("moves.json").then(j => { if (j && j.c) { MOVES = j; scan(); } else asked = false; }).catch(() => { asked = false; }); } return; } l.forEach(mount); };
  new MutationObserver(() => { if (!q) q = requestAnimationFrame(scan); }).observe(document.body, { childList: true, subtree: true });
  return { html, steps, text: c => parts(c).join(" > "), film, power, weigh, scan, setMoves(m){ MOVES = m; } };
})();
const footage = c => `https://www.youtube.com/results?search_query=${encodeURIComponent(c.n + " combo guide league of legends")}`;
/* ===== Motion =====
   One film language for the whole app: the logo's diagonal teal cut. Things fly to where they belong, land with a hit, and big moments tear open along the cut.
   Rules that keep it smooth everywhere: only transform and opacity move, layers are few and removed the moment they finish, the page underneath has
   already changed (motion never makes you wait), any tap skips a scene once you've seen it, and nothing loops while you're not looking at Rift, so it never costs your game frames.
   Levels: 2 cinematic, 1 light, 0 off. rcs.fx holds the choice (auto/full/lite/off); on auto, reduced-motion turns it off and a slow device drops to light by itself. */
const FX = (() => {
  const OUT = "cubic-bezier(.16,1,.3,1)", IO = "cubic-bezier(.65,0,.2,1)", IN = "cubic-bezier(.6,0,.9,.3)", HIT = "cubic-bezier(.2,1.5,.4,1)", TEAL = "#7FF5EA", GOLD = "#E9D29B";
  const RM = matchMedia("(prefers-reduced-motion: reduce)"), R = document.documentElement, $ = s => document.querySelector(s), wide = () => innerWidth >= 900;
  let pref = store.get("rcs.fx", "auto"); if (!["auto", "full", "lite", "off"].includes(pref)) pref = "auto";
  let slow = (v => v === true || (typeof v === "number" && Date.now() - v < 7 * 864e5))(store.get("rcs.fxslow2", null)) && store.get("rcs.fxslowv", "") === ((window.RIFT_CONFIG || {}).version || ""), strikes = 0;
  const nv = navigator, weak = (nv.deviceMemory && nv.deviceMemory <= 2) || (nv.hardwareConcurrency && nv.hardwareConcurrency <= 2) || !!(nv.connection && nv.connection.saveData) || !Element.prototype.animate;
  const pick = () => !Element.prototype.animate || pref === "off" ? 0 : pref === "full" ? 2 : pref === "lite" ? 1 : RM.matches ? 0 : slow || weak ? 1 : 2;
  const lv = () => document.hidden ? 0 : pick();
  const mark = () => { R.dataset.fx = pick(); }; mark(); try { RM.addEventListener("change", mark); } catch {}
  let left = -1; const idle = () => { left = performance.now(); R.classList.toggle("idle", document.hidden || !document.hasFocus()); }; addEventListener("blur", idle); addEventListener("focus", idle); document.addEventListener("visibilitychange", idle); addEventListener("pointerdown", () => R.classList.remove("idle"), true);

  /* ----- small tools ----- */
  const live = new Set(), layer = () => document.getElementById("fx");
  function run(el, kf, o){ if (!el) return null; const a = el.animate(kf, { duration: 300, easing: OUT, fill: "backwards", ...o }); live.add(a); a.finished.catch(() => {}).then(() => live.delete(a)); return a; }
  const rect = el => { if (!el) return null; const r = el.getBoundingClientRect(); return r.width ? { left: r.left, top: r.top, width: r.width, height: r.height, x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; };
  const seen = r => r && r.top < innerHeight && r.top + r.height > 0 && r.left < innerWidth && r.left + r.width > 0;
  const zoom = () => innerWidth < 1800 && !R.hasAttribute("data-big") ? 1 : parseFloat(getComputedStyle(document.body).zoom) || 1;
  /* a short-lived element in the motion layer; it removes itself when its animation ends */
  function spawn(cls, css, kf, o, html = ""){ const e = document.createElement("div"); e.className = cls; e.style.cssText = css; e.innerHTML = html; layer().appendChild(e); if (kf) { const a = run(e, kf, { fill: "both", ...o }); a.finished.catch(() => {}).then(() => e.remove()); } return e; }
  /* stop everything now. A scene that hasn't opened its page yet is dropped, so it can't pull you back to a champion you just left */
  function kill(){ if (cur) { cur.dropped = true; cur.end(); } for (const a of [...live]) a.cancel(); live.clear(); const l = layer(); if (l) l.textContent = ""; }
  /* watch the frame rate while something plays; three poor runs in a row and Rift switches itself to light. One run at a time (several things starting together
     used to count one hiccup three times), and a run where you left the window doesn't count: your game had the graphics card, or nothing was drawn at all */
  let watching = false;
  function watch(ms = 600){ if (pref !== "auto" || pick() !== 2 || watching || !document.hasFocus()) return; watching = true; const from = performance.now(); let n = 0, bad = 0, t0 = 0, last = 0, worst = 0; const f = t => { if (last) { n++; worst = Math.max(worst, t - last); if (t - last > 34) bad++; } else t0 = t; last = t; if (t - t0 < ms) { requestAnimationFrame(f); return; } watching = false; if (document.hidden || left > from || n < 8) return; if (bad / n > .3 || worst > 420) { if (++strikes >= 3) { slow = true; store.set("rcs.fxslow2", Date.now()); store.set("rcs.fxslowv", (window.RIFT_CONFIG || {}).version || ""); mark(); } } else strikes = 0; }; requestAnimationFrame(f); }
  const roleCol = c => ({ Top: "#FFB13D", Jungle: "#45DB7C", Mid: "#B58CFF", Bot: "#FF6B84", Support: "#12DCCB" })[c && c.r] || GOLD;
  const HEX = '<svg viewBox="0 0 100 100"><polygon points="50,3 91,26.500 91,73.500 50,97 9,73.500 9,26.500" fill="none" stroke="currentColor" stroke-width="3.500"/></svg>';

  /* ----- a hit: hexagon shockwave and a few sparks ----- */
  function burst(x, y, size, col = TEAL, power = 1){
    const L = lv(); if (!L) return; const s = size * 1.25, pos = `left:${x - s / 2}px;top:${y - s / 2}px;width:${s}px;height:${s}px;color:${col}`;
    spawn("fx-hex", pos, [{ transform: "scale(.55) rotate(-12deg)", opacity: 1 }, { transform: `scale(${1.55 + .5 * power}) rotate(8deg)`, opacity: 0 }], { duration: 480 + 120 * power }, HEX);
    if (L < 2) return;
    spawn("fx-hex", pos, [{ transform: "scale(.4)", opacity: .8 }, { transform: `scale(${2.3 + .8 * power})`, opacity: 0 }], { duration: 700, delay: 70 }, HEX);
    for (let i = 0, n = Math.round(7 + 5 * power); i < n; i++) { const a = i / n * 6.283 + Math.random() * .5, d = size * (.75 + Math.random() * .75 * power), l = 8 + Math.random() * 14;
      spawn("fx-sp", `left:${x}px;top:${y}px;width:${l}px;background:${i % 3 ? col : "#FFF6DC"}`, [{ transform: `rotate(${a}rad) translateX(${size * .35}px) scaleX(.4)`, opacity: 1 }, { transform: `rotate(${a}rad) translateX(${d}px) scaleX(1)`, opacity: 0 }], { duration: 380 + Math.random() * 260 }); }
  }
  /* the cut: a blade of light along the logo's diagonal, over the whole screen or inside one box */
  function blade(dir = 1, box, col){
    if (lv() < 2) return; const r = box || { left: 0, top: 0, width: innerWidth, height: innerHeight }, w = Math.max(90, r.width * .2), far = r.width + r.height * .5 + w;
    const c = spawn("fx-clip", `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`); const b = document.createElement("i"); b.className = "fx-blade"; b.style.cssText = `width:${w}px;left:${-w}px${col ? `;--bc:${col}` : ""}`; c.appendChild(b);
    const a = dir > 0 ? `translateX(${-r.height * .25}px) skewX(-24deg)` : `translateX(${far}px) skewX(-24deg)`, z = dir > 0 ? `translateX(${far}px) skewX(-24deg)` : `translateX(${-r.height * .25}px) skewX(-24deg)`;
    run(b, [{ transform: a }, { transform: z }], { duration: box ? 620 : 520, easing: "cubic-bezier(.5,.1,.3,1)" }).finished.catch(() => {}).then(() => c.remove());
  }
  /* a portrait travels in an arc from one place to another: sideways and up-down run on different curves */
  function fly(c, from, to, o = {}){
    if (!from || !to) { o.land && o.land(); return; } const L = lv(), d = o.ms || Math.max(300, Math.min(520, 250 + Math.hypot(from.x - to.x, from.y - to.y) * .28)), dx = from.x - to.x, dy = from.y - to.y, s0 = from.width / to.width, s1 = o.to || 1;
    for (let i = 0, n = L === 2 && !o.solo ? 3 : 1; i < n; i++) {
      const e = spawn("fx-fly", `left:${to.left}px;top:${to.top}px;width:${to.width}px;height:${to.width}px;z-index:${9 - i}`, null, null, `<div>${champPic(c, Math.round(to.width))}</div>`), op = i ? .38 - i * .1 : 1;
      run(e, [{ transform: `translateX(${dx}px)`, opacity: op }, { transform: "none", opacity: op }], { duration: d, delay: i * 34, easing: "cubic-bezier(.3,.6,.2,1)", fill: "both" });
      run(e.firstChild, [{ transform: `translateY(${dy}px) scale(${s0})` }, { transform: `translateY(${dy * .4 - Math.min(46, Math.abs(dx) * .12)}px) scale(${Math.max(s0, s1) * 1.12})`, offset: .5 }, { transform: `scale(${s1})` }], { duration: d, delay: i * 34, easing: "cubic-bezier(.45,.1,.25,1)", fill: "both" }).finished.catch(() => {}).then(() => e.remove());
    }
    /* the hit lands as the portrait visually arrives, a touch before its curve has fully settled */
    if (o.land && !o.off) setTimeout(o.land, d * .84);
    return d;
  }
  const hide = (el, ms) => run(el, [{ opacity: 0 }, { opacity: 0 }], { duration: ms });
  /* everything on screen in a list arrives one after another */
  function deal(els, o = {}){
    const L = lv(); if (!L) return; let n = 0; const max = L === 2 ? o.max || 28 : Math.min(8, o.max || 8), rs = [...els].map(e => [e, rect(e)]);
    for (const [e, r] of rs) { if (!seen(r)) continue; if (n >= max) break; const dl = o.from ? Math.min(220, Math.hypot(r.x - o.from.x, r.y - o.from.y) * .2) : n * (o.step || 34);
      run(e, [{ transform: `translate(${o.x || 0}px,${o.y == null ? 18 : o.y}px) scale(${o.s || 1})`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: o.ms || 420, delay: (o.delay || 0) + (L === 2 ? dl : dl * .4) }); n++; }
  }
  /* a number counts up to its value. told() puts the real number back at once: before the page is redrawn and before another count starts, so a half-way
     number is never taken for the real one, and an old count never writes over a new number */
  let num = null; const told = () => { if (num) { num.el.textContent = num.txt; num = null; } };
  function count(el, ms = 620){ told(); if (!el || lv() < 2) return; const m = el.textContent.match(/^(\d+\.\d)%$/); if (!m) return; const v = +m[1], t0 = performance.now(), from = v > 50 ? v - 9 : v + 9, me = num = { el, txt: m[0] }; const f = t => { if (num !== me) return; const k = Math.min(1, (t - t0) / ms), q = 1 - (1 - k) ** 4; if (k === 1 || !el.isConnected) { told(); return; } el.textContent = (from + (v - from) * q).toFixed(1) + "%"; requestAnimationFrame(f); }; requestAnimationFrame(f); }
  const bars = root => { if (lv()) root.querySelectorAll(".cmp-b i,.dmgbar,.recb i,.tlv i,.tl-bar").forEach((b, i) => { if (seen(rect(b))) run(b, [{ transform: "scaleX(0)" }, { transform: "none" }], { duration: 560, delay: 160 + Math.min(i, 14) * 24 }); }); };

  /* ----- highlights that glide from the old choice to the new one ----- */
  const GL = [[".modes", "::before"], [".nav", "::before"], [".gtabs", "::before"], [".stabs", "::before"], [".btabs", "::after"], [".vd-alt", "::after"]];
  const on = box => box.querySelector('[aria-pressed="true"]');
  const snapG = () => GL.map(([s]) => [...document.querySelectorAll(s)].map(b => rect(on(b))));
  function glide(was){ if (!lv() || !was) return; GL.forEach(([s, ps], i) => document.querySelectorAll(s).forEach((b, j) => { const e = on(b), r = rect(e), o = was[i] && was[i][j]; if (!r || !o || (Math.abs(r.left - o.left) < 2 && Math.abs(r.top - o.top) < 2)) return;
    pill(e, ps, o); })); }
  /* it reaches for the new choice, covers both for a moment, then lets go of the old one */
  function pill(e, ps, o){ const r = rect(e), z = zoom(); if (!lv() || !r || !o || (Math.abs(r.left - o.left) < 2 && Math.abs(r.top - o.top) < 2)) return; const at = q => ({ transform: `translate(${(q.left - r.left) / z}px,${(q.top - r.top) / z}px) scale(${q.width / r.width},${q.height / r.height})` }), l = Math.min(o.left, r.left), both = Math.abs(r.top - o.top) < 4 && lv() === 2 ? [{ ...at({ left: l, top: r.top, width: Math.max(o.left + o.width, r.left + r.width) - l, height: r.height }), offset: .42, easing: "cubic-bezier(.2,.8,.2,1)" }] : [];
    try { run(e, [{ ...at(o), easing: "cubic-bezier(.4,0,.4,1)" }, ...both, { transform: "none" }], { duration: 270, easing: "linear", pseudoElement: ps }); } catch {} }

  /* ----- updating in place: what didn't change stays on screen, so bars slide, art never blinks and you keep your spot ----- */
  const sig = n => n.nodeType === 1 ? n.nodeName + "|" + (n.getAttribute("class") || "").split(" ")[0] + "|" + (n.dataset && n.dataset.g || "") : n.nodeType;
  function morph(a, b){
    if (a.isEqualNode(b)) return; if (a.nodeType === 1 && (a.P && a.dataset.cv === b.dataset.cv && a.dataset.foe === b.dataset.foe || a.className === "combo" && b.className === "combo" && a.textContent === b.textContent)) return; /* a combo replay that is open keeps playing */ if (a.P) { a.replaceWith(b); return; } if (sig(a) !== sig(b)) { a.replaceWith(b); return; } if (a.nodeType !== 1) { if (a.data !== b.data) a.data = b.data; return; }
    for (const t of [...a.attributes]) if (!b.hasAttribute(t.name) && !(t.name === "open" && a.nodeName === "DETAILS" && !b.dataset.fold)) a.removeAttribute(t.name);
    for (const t of b.attributes) if (a.getAttribute(t.name) !== t.value) a.setAttribute(t.name, t.value);
    kids(a, b);
  }
  function kids(a, b){ const x = [...a.childNodes], y = [...b.childNodes]; y.forEach((n, i) => { if (x[i]) morph(x[i], n); else a.appendChild(n); }); for (let i = y.length; i < x.length; i++) x[i].remove(); }
  const names = p => [...p.querySelectorAll(".lineup li .lnm")].map(e => e.textContent), lit = p => new Set([...p.querySelectorAll(".rp-i.on")].map(e => e.dataset.gx));
  function paint(p, html, key, sub = ""){
    told();
    const same = p.dataset.k === key, n0 = same && names(p), r0 = same && lit(p), sub0 = p.dataset.sub; p.dataset.k = key; p.dataset.sub = sub;
    if (!same) { p.innerHTML = html; return; }
    const t = document.createElement("template"); t.innerHTML = html;
    if (sub0 === sub) kids(p, t.content);
    else { /* another tab of the same game: the banner and tab bar stay, the rest is replaced */
      const top = (r, q) => [...r.children].find(e => e.matches(q)); /* a template has no :scope, so look through its children */
      for (const q of ["header", ".gtabs"]) { const a = top(p, q), b = top(t.content, q); if (a && b) { morph(a, b); b.remove(); } }
      const g = p.querySelector(":scope > .gtabs"); if (!g) { p.innerHTML = html; return; } while (g.nextSibling) g.nextSibling.remove(); for (const n of [...t.content.childNodes]) if (n.nodeType !== 3 || n.data.trim()) p.appendChild(n); return; }
    forge(p, n0, r0);
  }
  /* new items are struck into place and new runes ignite, only the ones that changed */
  function forge(p, n0, r0){
    if (!lv()) return; let k = 0; const calm = !src || performance.now() - src.t > 1500 || !!src.el.dataset.havebuy; /* the game changed this (or an item you bought moved the rest along): only an item that wasn't there before turns over, quietly */
    p.querySelectorAll(".lineup li").forEach((li, i) => { if (n0 && n0[i] === li.querySelector(".lnm").textContent) return; const r = rect(li); if (!seen(r)) return; if (calm) { if (n0 && !n0.includes(li.querySelector(".lnm").textContent)) MICRO.flip(li.querySelector(".ico")); } else strike(li, k++, r); });
    ignite(p, r0, k * 30);
  }
  function strike(li, k, r){ const ic = li.querySelector(".ico"), d = k * 46, f = "perspective(340px) ";
    run(ic, lv() === 2 ? [{ transform: f + "rotateY(-100deg) scale(.8)", opacity: 0 }, { transform: f + "rotateY(16deg) scale(1.1)", opacity: 1, offset: .62 }, { transform: f + "rotateY(0) scale(1)", opacity: 1 }] : [{ transform: "scale(.8)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 460, delay: d, easing: "cubic-bezier(.3,.7,.3,1)" });
    run(li.querySelector(".lnm"), [{ transform: "translateY(6px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 260, delay: d + 160 });
    if (lv() === 2) { const q = rect(ic); if (q) setTimeout(() => { if (li.isConnected) { const n = rect(ic) || q; spawn("fx-hex", `left:${n.x - 34}px;top:${n.y - 34}px;width:68px;height:68px;color:${GOLD}`, [{ transform: "scale(.6)", opacity: .9 }, { transform: "scale(1.35)", opacity: 0 }], { duration: 360 }, HEX); } }, d + 250); } }
  function ignite(p, r0, d0 = 0, quick = false){ if (!lv()) return; let k = 0; p.querySelectorAll(".rp-i.on").forEach(e => { if (r0 && r0.has(e.dataset.gx)) return; const r = rect(e); if (!seen(r)) return; const d = d0 + (quick ? Math.min(150, k++ * 18) : k++ * 70), key = e.closest(".ks");
    run(e, [{ transform: "scale(.45) rotate(-30deg)", opacity: 0 }, { transform: "scale(1.28) rotate(4deg)", opacity: 1, offset: .55 }, { transform: "none", opacity: 1 }], { duration: quick ? (key ? 360 : 300) : key ? 520 : 400, delay: d, easing: "cubic-bezier(.3,.7,.3,1)" });
    if (key) setTimeout(() => { const n = rect(e); if (n && e.isConnected) burst(n.x, n.y, n.width, getComputedStyle(e).getPropertyValue("--tc") || GOLD, .5); }, d + 250); }); }

  /* ----- scenes: full-screen moments. Any tap or key skips to the end, but not in the first half second or before the picture is up: that is the second half of
     a double-click (or Enter held down), which lands on the scene its first half started and used to end it before the champion was ever seen. Escape always skips ----- */
  const GRACE = 500; let cur = null; const art = new Map();
  /* art that failed is remembered as bad for a minute, so taps open the page straight away instead of flashing an empty scene, then it's tried again */
  function load(id){ if (OFF) return null; let m = art.get(id); if (!m && A && A.splashSet.has(id)) { const i = new Image(); i.decoding = "async"; i.src = artURL(id); m = { i, ok: false, bad: false }; m.p = i.decode().then(() => { m.ok = true; return true; }, () => { m.bad = true; setTimeout(() => { if (art.get(id) === m) art.delete(id); }, 60000); return false; }); art.set(id, m); if (art.size > 24) art.delete(art.keys().next().value); } return m; }
  const artURL = id => typeof HDSET !== "undefined" && HDSET.has(id) && bigScreen() ? `assets/hd/${encodeURIComponent(id)}.webp` : `assets/cine/${encodeURIComponent(id)}.webp`, within = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(false), ms))]);
  function scene(cls, html, reveal){
    const el = spawn("cx " + cls, "", null, null, html), T = [], flat = cls.startsWith("cx-mx"); let shown = false, over = false; const show = fast => { if (!shown) { shown = true; reveal && reveal(fast); } };
    const s = { el, flat, taps: performance.now() + GRACE, up(){ s.taps = Math.max(s.taps, performance.now() + 360); }, $: q => el.querySelector(q), $$: q => [...el.querySelectorAll(q)], at: (ms, f) => T.push(setTimeout(() => over || f(), ms)), show, end(fast){ if (over) return; over = true; T.forEach(clearTimeout); removeEventListener("keydown", key, true); if (cur === s) cur = null; show(true); if (fast) { el.inert = true; el.style.pointerEvents = "none"; run(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 170, fill: "both" }).finished.catch(() => {}).then(() => el.remove()); } else el.remove(); } };
    const key = e => { if (["Shift", "Control", "Alt", "Meta"].includes(e.key)) return; if (e.key === "Escape" || e.key === " " || e.key === "Enter") { e.preventDefault(); e.stopPropagation(); } if (e.key !== "Escape" && (e.repeat || performance.now() < s.taps)) return; s.end(true); };
    el.addEventListener("pointerdown", e => { e.preventDefault(); if (performance.now() >= s.taps) s.end(true); else if (s.early) s.early(e); }); addEventListener("keydown", key, true); cur = s; return s;
  }
  /* a press that lands on a scene (or on the panel that covers a tab change) ends there. On a phone the rest of the tap used to go on to whatever button was underneath */
  let caught = false; addEventListener("pointerdown", e => { caught = !!(e.target.closest && e.target.closest("#fx")); }, true);
  addEventListener("click", e => { if (!caught || !e.detail) return; caught = false; e.preventDefault(); e.stopImmediatePropagation(); }, true);
  const embers = (n, col) => Array.from({ length: n }, () => `<i class="cx-em" style="left:${(Math.random() * 100).toFixed(1)}%;top:${(45 + Math.random() * 60).toFixed(1)}%;--s:${(3 + Math.random() * 6).toFixed(1)}px;color:${col}"></i>`).join("");
  const drift = s => s.$$(".cx-em").forEach(e => run(e, [{ transform: "translate(0,0) scale(.4)", opacity: 0 }, { opacity: 1, offset: .2 }, { transform: `translate(${(Math.random() - .4) * 120}px,${-160 - Math.random() * 320}px) scale(1)`, opacity: 0 }], { duration: 1100 + Math.random() * 1100, delay: Math.random() * 500, easing: "linear", fill: "both" }));
  const tap = p => { try { if (innerWidth < 900 && navigator.vibrate) navigator.vibrate(p); } catch {} };
  const shake = (el, p = 7) => lv() === 2 && run(el, [{ transform: "none" }, { transform: `translate(${p}px,${-p * .6}px)` }, { transform: `translate(${-p * .7}px,${p * .5}px)` }, { transform: `translate(${p * .35}px,${p * .2}px)` }, { transform: "none" }], { duration: 260, easing: "linear" });
  const letterbox = s => { run(s.$(".cx-bar.t"), [{ transform: "translateY(-100%)" }, { transform: "none" }], { duration: 300, fill: "both" }); run(s.$(".cx-bar.b"), [{ transform: "translateY(100%)" }, { transform: "none" }], { duration: 300, fill: "both" }); };
  /* how a scene leaves: the finished picture slides off behind its slanted gold edge (loading screen: the two sides part). One or two whole layers move,
     and nothing has to be redrawn, masked or re-cut while they do */
  const slabW = () => Math.round(innerHeight * .25) + 60;
  const slab = inner => `<div class="cx-cam slab" style="--sw:${slabW()}px"><i class="cx-w a"></i><div class="cx-h">${inner}</div><i class="cx-w b"></i></div>`;
  function slabIn(s, ms = 300){ const x = innerWidth + slabW(); return run(s.$(".cx-cam"), [{ transform: `translateX(${x}px)` }, { transform: "none" }], { duration: ms, easing: "cubic-bezier(.3,.7,.2,1)", fill: "both" }); }
  function tear(s, ms = 380){
    s.$$(".rz-rays,.rz-crk,.mx-s,.cx-em,.cx-bar").forEach(e => run(e, [{ opacity: getComputedStyle(e).opacity }, { opacity: 0 }], { duration: 120, fill: "forwards" })); s.$$(".cx-t,.cx-vs").forEach(e => run(e, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: s.flat ? "scale(1.1)" : "translateX(-60px)" }], { duration: 160, fill: "forwards" }));
    s.show(); /* the page goes in while it is still fully covered, then the picture leaves two frames later */
    requestAnimationFrame(() => requestAnimationFrame(() => { if (cur !== s) return; s.el.style.pointerEvents = "none"; s.$$(s.flat ? ".cx-h" : ".cx-cam").forEach(e => { e.style.pointerEvents = "auto"; }); /* taps go to the page as soon as the picture is off it, never to a button still hidden under it */ const q = { duration: ms, easing: "cubic-bezier(.6,0,.2,1)", fill: "both" }; let a;
      if (s.flat) { const bg = s.$(".cx-bg"); if (bg) bg.remove(); run(s.$(".cx-h.a"), [{ transform: "none" }, { transform: "translateY(-104%)" }], q); a = run(s.$(".cx-h.b"), [{ transform: "none" }, { transform: "translateY(104%)" }], q); }
      else a = run(s.$(".cx-cam"), [{ transform: "none" }, { transform: `translateX(${-innerWidth - slabW()}px)` }], q);
      a.finished.catch(() => {}).then(() => s.end()); }));
  }
  const LB = `<i class="cx-bar t"></i><i class="cx-bar b"></i>`;

  /* ----- a champion's entrance: lock-in, splash, name, tear. It plays every time you pick a champion (a card, a main, a search, a link to another
     champion). Retracing your steps with the browser's back and forward, reopening an address, switching tabs and redraws get the quick flight ----- */
  let last = 0;
  const heroPic = () => $("#panel .hero .pic");
  function settle(c, from, col, delay = 0){
    const to = rect(heroPic()), wrap = $("#panelWrap"), hero = $("#panel .hero"), b = hero && hero.querySelector(".hero-in > div:not(.vs-side)");
    if (from && seen(to)) { const d = fly(c, from, to, { land: () => { burst(to.x, to.y, to.width, col, .7); } }); hide(heroPic(), d); }
    const img = hero && hero.querySelector("img"); if (img) run(img, [{ transform: "scale(1.08)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 480, delay });
    if (b) [...b.children].forEach((e, i) => run(e, [{ transform: "translateX(26px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 440, delay: delay + 120 + i * 60 }));
    deal(panelBits(), { delay: delay + 60, step: 36, y: 20, ms: 380, max: 7 }); bars(wrap);
  }
  const panelBits = () => [...document.querySelectorAll("#panel > .stabs,#panel > .gtabs,#panel > .sec,#panel > .tip,#panel > .pbox")].concat([...document.querySelectorAll("#panel .sheet-cols .sg > *")]);
  /* the scene starts first and the page is built behind it, so even a slow phone answers a tap at once. Picking the champion whose page is already open plays it
     again over the same page: nothing is rebuilt, so its tab and its scroll stay where they are */
  function open(id){
    const c = byId[id], here = mode === "champ" && current === id, m = c && lv() === 2 && !cur && !document.hidden && load(id); if (!(here ? c && lv() && !cur : m && !m.bad)) { go(id); return; }
    kill(); enter(c, srcFor(id), here ? () => {} : () => go(id));
  }
  async function enter(c, from, later){
    const wrap = $("#panelWrap"), col = roleCol(c), L = lv(), quick = () => { if (wide() || L === 1) run(wrap, [{ opacity: 0 }, { opacity: 1 }], { duration: 180 }); else run(wrap, [{ transform: "translateY(5%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 300 }); settle(c, from, col); watch(); };
    if (L < 2 || !A) return quick();
    const m = load(c.id); if (!m || m.bad) return quick();
    const box = Math.min(150, innerWidth * .3), mid = { width: box, height: box, left: innerWidth / 2 - box / 2, top: innerHeight / 2 - box / 2, x: innerWidth / 2, y: innerHeight / 2 }, ab = abilities(c);
    let veil = null, here = false; const cover = () => { veil = run(wrap, [{ opacity: 0 }, { opacity: 0 }], { duration: 6000 }); }; /* the page is built behind the scene once it covers the screen (later) */
    const s = scene("cx-in", slab(`<img src="${artURL(c.id)}" alt="">`) + LB + `<div class="cx-t"><small>${esc(ab ? ab.title : c.r)}</small><strong>${esc(c.n)}</strong></div>`, fast => { if (!here) { here = true; if (!s.dropped) later(); } if (veil) veil.cancel(); if (fast) run(wrap, [{ opacity: .3 }, { opacity: 1 }], { duration: 160 }); else settle(c, null, col, 60); });
    s.want = c.id;
    /* another champion tapped while the list is still in view: the last pick wins */
    s.early = e => { const b = !here && mode === "champ" && !current && document.elementsFromPoint(e.clientX, e.clientY).map(n => n.closest("[data-pick]")).find(Boolean); if (b && b.dataset.pick !== c.id) { s.dropped = true; s.end(); open(b.dataset.pick); } };
    s.el.style.setProperty("--rc", col); const cam = s.$(".cx-cam"), hold = [cam, s.$(".cx-t"), ...s.$$(".cx-bar")].map(e => run(e, [{ opacity: 0 }, { opacity: 0 }], { duration: 4000 })); watch(1300);
    /* the picture is still on its way: the portrait you tapped is locked on to, so the tap is seen to have worked */
    let ring = null; s.at(90, () => { if (!m.ok && seen(from)) ring = lock(from, col, 900); });
    const ok = await within(m.p, 450); if (ring) ring.remove(); if (cur !== s) return; if (!ok) { s.show(); s.end(true); return; } s.up();
    hold.forEach(a => a.cancel()); letterbox(s); slabIn(s);
    run(s.$(".cx-h img"), [{ transform: "scale(1.12)" }, { transform: "none" }], { duration: 1250, easing: "cubic-bezier(.2,.7,.3,1)", fill: "both" });
    run(s.$(".cx-t strong"), [{ transform: "scale(1.5)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 320, delay: 230 }); run(s.$(".cx-t small"), [{ transform: "translateX(60px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 360, delay: 300 });
    /* the page is built behind the picture once it covers the screen: the slide above runs on the graphics chip, so this work can't make it stutter */
    s.at(330, () => { if (!here) { here = true; cover(); later(); } burst(mid.x, mid.y, box, col, .6); }); s.at(1000, () => tear(s));
  }
  /* back to the list: the portrait goes home to its card */
  let leaving = false;
  function leave(done){
    const L = lv(), c = byId[current]; if (!L || !c || leaving) { if (!leaving) done(); return; } if (cur) { cur.dropped = true; cur.end(); } leaving = true;
    const hp = rect(heroPic()), w = $("#panelWrap"), t0 = performance.now(), el = cardPic(c.id), r = rect(el); let d = 0;
    if (seen(r) && hp && seen(hp)) { d = fly(c, hp, r, { land: () => burst(r.x, r.y, r.width, roleCol(c), .4) }); hide(el, d); hide(heroPic(), d); }
    run(w, wide() ? [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.985)" }] : [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(4%)" }], { duration: 150, easing: "ease-out", fill: "both" }).finished.catch(() => {}).then(() => { leaving = false; done(); for (const a of w.getAnimations()) a.cancel(); const n = cardPic(c.id); if (d && n !== el) hide(n, Math.max(0, d - (performance.now() - t0))); });
  }
  function home(c, hp){ const el = cardPic(c.id), r = rect(el); if (seen(r) && hp && seen(hp)) { const d = fly(c, hp, r, { land: () => burst(r.x, r.y, r.width, roleCol(c), .4) }); hide(el, d); } }
  const cardPic = id => { const c = [...document.querySelectorAll(`#favs [data-pick="${id}"] .pic,#grid [data-pick="${id}"] .pic`)]; return c.find(e => seen(rect(e))) || c[0]; };
  /* phones: the game and duo panels slide away */
  function away(done){ if (!lv() || wide()) { done(); return; } const w = $("#panelWrap"); run(w, [{ transform: "none", opacity: 1 }, { transform: "translateX(9%)", opacity: 0 }], { duration: 160, easing: "ease-out", fill: "both" }).finished.catch(() => {}).then(() => { done(); for (const a of w.getAnimations()) a.cancel(); }); }
  function sheetIn(){ if (!lv()) return; const w = $("#panelWrap"); if (!wide()) run(w, [{ transform: "translateX(12%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 320 }); else run(w, [{ transform: "translateX(40px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 380 }); plan(60); }
  function plan(d = 0){ deal(panelBits(), { delay: d, step: 36, y: 18, ms: 360, max: 7 }); bars($("#panel")); const p = $("#panel"); setTimeout(() => { let k = 0; p.querySelectorAll(".lineup li").forEach(li => { const r = rect(li); if (seen(r) && k < 12) strike(li, k++, r); }); ignite(p, null, 120); }, d + 60); count($("#panel .vs-wr")); watch(); }

  /* ----- moving between screens ----- */
  let src = null, pre = null, booted = false;
  const snap = () => ({ mode, view, current, enemy, duoId, hero: current && rect(heroPic()), g: snapG() });
  /* the second half of a double-click never presses something that has only just appeared under the pointer. After Back, that something is the logo, which starts Rift again */
  let hit = null; const tagOf = b => b ? b.id + JSON.stringify(b.dataset) : "";
  addEventListener("click", e => { if (!e.detail) return; const b = e.target.closest && e.target.closest("button"), now = performance.now(), h = hit; if (h && now - h.t < GRACE && Math.hypot(e.clientX - h.x, e.clientY - h.y) < 8 && tagOf(b) !== h.k) { e.preventDefault(); e.stopImmediatePropagation(); return; } hit = b && { t: now, x: e.clientX, y: e.clientY, k: tagOf(b) }; }, true);
  addEventListener("click", e => { const b = e.target.closest && e.target.closest("button"); pre = { t: performance.now(), s: snap() }; if (!b) { src = null; return; } const p = b.querySelector(".pic,.fpic"), d = b.dataset; src = { t: performance.now(), el: b, x: e.clientX || (rect(b) || {}).x || innerWidth / 2, y: e.clientY || (rect(b) || {}).y || innerHeight / 2, pic: rect(p), id: d.pick || d.open || d.adv || d.gme || d.openDuo || d.scme || d.play || d.scset || null };
    if (lv() === 2 && b.matches(".gold,.scan-cta:not(.live-cta),.ng,.gs-show")) { spawn("fx-hex", `left:${src.x - 40}px;top:${src.y - 40}px;width:80px;height:80px;color:${GOLD}`, [{ transform: "scale(.3)", opacity: .9 }, { transform: "scale(1.5)", opacity: 0 }], { duration: 420 }, HEX); } }, true);
  addEventListener("pointerdown", e => { const b = e.target.closest && e.target.closest("[data-pick],[data-open],[data-gmgame],[data-gmchamp],[data-planopen],[data-oddopen]"), d = b && b.dataset; if (b && (mode !== "game" || d.open) && lv() === 2) load(d.pick || d.open || d.gmgame || d.gmchamp || d.planopen || d.oddopen); }, true);
  const srcFor = id => src && performance.now() - src.t < 900 && src.pic && seen(src.pic) && (src.id === id || !src.id) ? src.pic : (r => seen(r) ? r : null)(rect(cardPic(id)));
  const ORDER = ["champ", "counter", "duo", "game", "games"], tab = s => s.mode;
  function nav(was){
    if (pre && performance.now() - pre.t < 700) was = pre.s; pre = null; if (!booted || !lv()) return;
    /* the enemy or partner that is already up, picked again: a double-click leaves the first entrance alone, a later click plays it again */
    const id = mode === "counter" ? enemy : mode === "duo" ? duoId : null, again = id && was.mode === mode && id === (mode === "counter" ? was.enemy : was.duoId) && src && src.id === id && src.el.dataset.pick && performance.now() - src.t < 300; if (again && performance.now() - last < GRACE) return;
    const now = performance.now(), fast = now - last < 320; last = now; if (cur && cur.want && cur.want === current && mode === "champ") { glide(was.g); return; } kill(); glide(was.g);
    /* a champion reached without a pick (back, forward, an address): the quick flight, never the full entrance */
    if (mode === "champ" && current && current !== was.current) { const c = byId[current]; if (fast) return settle(c, null, roleCol(c)); const from = was.current ? null : srcFor(current), wrap = $("#panelWrap");
      if (wide() || lv() === 1) run(wrap, [{ opacity: 0 }, { opacity: 1 }], { duration: 180 }); else run(wrap, [{ transform: "translateY(5%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 300 }); settle(c, from, roleCol(c)); watch(); return; }
    if (mode === "counter" && enemy && (enemy !== was.enemy || again)) return target(byId[enemy], "#FF5A6E", was);
    if (mode === "duo" && duoId && (duoId !== was.duoId || again)) return target(byId[duoId], TEAL, was);
    if (was.current && !current && mode === was.mode && view === was.view) return home(byId[was.current], was.hero);
    if (wiping && tab(was) !== tab({ mode, view })) return;
    if (tab(was) !== tab({ mode, view })) return swap(Math.sign(ORDER.indexOf(tab({ mode, view })) - ORDER.indexOf(tab(was))) || 1, fast);
    if (was.enemy && !enemy || was.duoId && !duoId) plan(0);
  }
  /* counter finder and duos: the pick flies into the banner and gets locked on */
  function target(c, col, was){
    const w = $("#panelWrap"), from = srcFor(c.id); if (!wide()) run(w, [{ transform: "translateY(5%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 300 }); settle(c, from, col);
    const r = rect(heroPic()); if (lv() === 2 && seen(r)) setTimeout(() => { const q = rect(heroPic()); if (q) lock(q, col); }, 360);
    /* counters strike the enemy; duo partners link to each other */
    if (lv() === 2) setTimeout(() => { const h = rect(heroPic()); if (!seen(h) || (mode !== "counter" && mode !== "duo")) return; [...document.querySelectorAll(mode === "counter" ? "#panel .cf-row .pic" : "#panel .mur .pic")].slice(0, 3).forEach((e, i) => { const p = rect(e); if (!seen(p)) return; setTimeout(() => { if (mode === "counter") beam(p, h, "#FFB0BA", "#FF5A6E"); else beam(h, p, "#D8FFFA", TEAL); }, i * 130); }); }, 820); watch();
  }
  function beam(a, b, hot, col){ const d = Math.hypot(b.x - a.x, b.y - a.y), g = Math.atan2(b.y - a.y, b.x - a.x); spawn("fx-beam", `left:${a.x}px;top:${a.y}px;width:${d}px;background:linear-gradient(90deg,transparent,${col} 55%,${hot} 96%);box-shadow:0 0 12px ${col}`, [{ transform: `rotate(${g}rad) scaleX(0)`, opacity: 1 }, { transform: `rotate(${g}rad) scaleX(1)`, opacity: 1, offset: .42 }, { transform: `rotate(${g}rad) scaleX(1)`, opacity: 0 }], { duration: 420, easing: "cubic-bezier(.4,0,.2,1)" }); setTimeout(() => burst(b.x, b.y, b.width * .8, col, .35), 170); }
  function lock(r, col, ms = 620){ const p = 9; return spawn("fx-lock", `left:${r.left - p}px;top:${r.top - p}px;width:${r.width + 2 * p}px;height:${r.height + 2 * p}px;color:${col}`, [{ transform: "scale(1.9) rotate(45deg)", opacity: 0 }, { transform: "none", opacity: 1, offset: .45 }, { transform: "none", opacity: 1, offset: .8 }, { transform: "scale(.96)", opacity: 0 }], { duration: ms }, "<i></i><i></i><i></i><i></i>"); }
  /* a main tab: a slanted navy panel with a gold edge sweeps across. The page changes while it is covered, so the work is never seen, and only that one
     panel ever moves. Taps still go through while it leaves */
  let wiping = 0;
  function wipe(want, fn){
    const a = ORDER.indexOf(tab({ mode, view })), b = ORDER.indexOf(want === "duo-home" ? "duo" : want), dir = Math.sign(b - a), now = performance.now();
    if (lv() < 2 || !dir || wiping || now - last < 320 || cur) { fn(); return; }
    kill(); wiping = 1; last = now; const X = innerWidth + slabW(), e = spawn("fx-slab", `--sw:${slabW()}px`, null, null, `<i class="cx-w a"></i><b>${HEX}</b><i class="cx-w b"></i>`); e.style.pointerEvents = "auto"; watch(900);
    const go = run(e, [{ transform: `translateX(${dir * X}px)` }, { transform: "none" }], { duration: 190, easing: "cubic-bezier(.4,.2,.3,1)", fill: "both" }); let did = false;
    const swapNow = () => { if (did) return; did = true; pre = null; fn(); if (location.hash && mode === "game") gameIn(); else if (mode === "champ" && view === "mains") roster(90);
      requestAnimationFrame(() => requestAnimationFrame(() => { e.style.pointerEvents = "none"; wiping = 0; const o = run(e, [{ transform: "none" }, { transform: `translateX(${-dir * X}px)` }], { duration: 300, easing: "cubic-bezier(.5,0,.2,1)", fill: "both" }); o.finished.catch(() => {}).then(() => e.remove()); })); };
    go.finished.catch(() => {}).then(swapNow); setTimeout(swapNow, 420);
  }
  const gameIn = () => draft(60);
  /* a main tab, simpler: whip-pan. The blade crosses, the new screen ripples in from where you tapped */
  function swap(dir, fast){
    const L = lv(), x = dir * (L === 2 ? 46 : 18); 
    const bits = [...document.querySelectorAll(".wrap > .col:first-child > *:not(.grid),.game > *:not(.picker)")].filter(e => !e.hidden && e.id !== "gamesec"), from = 0;
    if (fast) { deal(bits, { x: x / 2, y: 0, ms: 220, step: 0 }); return; }
    if (mode === "game" && L === 2) { draft(); } else deal(bits, { x, y: 0, step: 24, ms: 400 });
    const cards = [...document.querySelectorAll("#grid .card,#favs .card")]; if (mode !== "game" && cards.length) run($("#grid"), [{ transform: "translateY(16px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 300 });
    if ($("#panelWrap").dataset.open === "true") { run($("#panelWrap"), [{ transform: `translateX(${wide() ? 60 : 12 * dir}px)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 440, delay: 60 }); plan(140); } watch();
  }
  /* the draft board: your side from the left, theirs from the right, and they meet at VS */
  function draft(d0 = 0){
    const a = document.querySelectorAll("#gteam > *"), b = document.querySelectorAll("#gfoes > *"), W = Math.min(innerWidth * .5, 420);
    deal(document.querySelectorAll(".game > *:not(#gteam):not(#gfoes):not(.vsbar):not(.picker)"), { y: 20, step: 40, ms: 420, delay: d0 * .4 });
    [[a, -1], [b, 1]].forEach(([l, d]) => l.forEach((e, i) => run(e, [{ transform: `translateX(${d * W}px) scale(.8)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 560, delay: d0 + 80 + (d < 0 ? 4 - i : i) * 46 })));
    const v = $(".vsbar span"); run(v, [{ transform: "scale(4)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 340, delay: d0 + 430, easing: IO }); setTimeout(() => { const r = rect(v); if (seen(r) && mode === "game") burst(r.x, r.y, 70, TEAL, 1); }, d0 + 740);
  }
  /* filters: cards that stay slide to their new seat, new ones pop in */
  function shuffle(fn){
    const L = lv(); if (!L) { fn(); return; } const was = new Map(); document.querySelectorAll("#grid .card").forEach(e => { const r = rect(e); if (seen(r)) was.set(e.firstElementChild.dataset.pick, r); }); fn(); const z = zoom(); let n = 0, k = 0;
    const l = [...document.querySelectorAll("#grid .card")].map(e => [e, rect(e)]).filter(x => seen(x[1])).slice(0, L === 2 ? 80 : 30);
    for (const [e, r] of l) { const o = was.get(e.firstElementChild.dataset.pick); if (o) { if (Math.abs(o.left - r.left) + Math.abs(o.top - r.top) > 2) run(e, [{ transform: `translate(${(o.left - r.left) / z}px,${(o.top - r.top) / z}px)` }, { transform: "none" }], { duration: 440, easing: "cubic-bezier(.3,1,.3,1)" }); } else run(e, [{ transform: "scale(.6)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 340, delay: Math.min(260, k++ * 12) }); }
    watch(450);
  }
  /* inner tabs: the page slides the way you moved */
  function tabIn(dir){ if (!lv()) return; deal(panelBits().filter(e => !e.matches(".stabs,.gtabs")), { x: dir * 26, y: 0, step: 30, ms: 300, max: 6 }); bars($("#panel")); ignite($("#panel"), null, 60, true); const c = $("#panel .lanewr .lv"); count(c); levels($("#panel"), true); }
  const gl = fn => { const w = snapG(); fn(); glide(w); };

  /* phones: swipe between tabs. The page follows your finger, then finishes the move or springs back */
  { let g = null; const tabs = () => mode === "champ" && current ? [...document.querySelectorAll("#panel .stabs button")] : mode === "game" && gameSheet ? [...document.querySelectorAll("#panel .gtabs button")] : [];
    const bits = () => mode === "champ" ? [...document.querySelectorAll("#panel .sheet-cols .sg")].filter(e => e.offsetParent) : [...document.querySelectorAll("#panel > .gtabs ~ *")].slice(0, 12);
    const move = (dx, w) => g.bits.forEach(e => { e.style.transform = dx ? `translateX(${dx}px)` : ""; e.style.opacity = dx ? String(1 - Math.min(.55, Math.abs(dx) / w * .7)) : ""; });
    const pan = document.getElementById("panelWrap");
    pan.addEventListener("pointerdown", e => { g = null; if (e.pointerType === "mouse" || innerWidth >= 900 || e.target.closest(".btabs,.lvl,.stabs,.gtabs,.hero,input,.tl")) return; const t = tabs(); if (t.length) g = { x: e.clientX, y: e.clientY, t: performance.now(), tabs: t, id: e.pointerId, on: false }; }, { passive: true });
    pan.addEventListener("pointermove", e => { if (!g || e.pointerId !== g.id) return; const dx = e.clientX - g.x, dy = e.clientY - g.y; if (!g.on) { if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) { g = null; return; } if (Math.abs(dx) < 14 || Math.abs(dx) < Math.abs(dy) * 1.5) return; g.on = true; g.bits = bits(); g.i = g.tabs.findIndex(b => b.getAttribute("aria-pressed") === "true"); try { pan.setPointerCapture(g.id); } catch {} } const edge = (dx > 0 && g.i === 0 && mode === "game") || (dx < 0 && g.i === g.tabs.length - 1); g.dx = edge ? dx * .22 : dx; move(g.dx, innerWidth); }, { passive: true });
    const end = e => { if (!g || e.pointerId !== g.id) { return; } if (!g.on) { g = null; return; } const s = g, dx = s.dx || 0, v = dx / Math.max(1, performance.now() - s.t), n = s.i + (dx < 0 ? 1 : -1), go = e.type === "pointerup" && (Math.abs(dx) > innerWidth * .24 || Math.abs(v) > .45); s.bits.forEach(b => { b.style.transform = b.style.opacity = ""; });
      g = null; if (go && s.tabs[n]) { s.tabs[n].click(); return; } if (go && n < 0 && mode === "champ") { closePanel(); return; } if (lv()) s.bits.forEach(b => run(b, [{ transform: `translateX(${dx}px)` }, { transform: "none" }], { duration: 320, easing: HIT })); };
    pan.addEventListener("pointerup", end); pan.addEventListener("pointercancel", end); }

  /* ----- draft: the pick flies to its square and locks in ----- */
  let placedAt = 0;
  function placed(id, side){
    const L = lv(); if (!L || performance.now() - placedAt < 60) return; placedAt = performance.now();
    const el = document.querySelector(side === "me" ? "#gteam [data-you]" : side === "ally" ? `#gteam [data-unally="${id}"]` : `#gfoes [data-unfoe="${id}"]`), r = rect(el), c = byId[id]; if (!seen(r)) return; const col = side === "foe" ? "#FF5A6E" : side === "me" ? GOLD : "#45E29A", from = src && src.id === id && src.pic && performance.now() - src.t < 500 ? src.pic : null;
    const hit = () => { tap(side === "me" ? 22 : 12); burst(r.x, r.y, r.width, col, side === "me" ? 1.4 : .8); spawn("fx-fl", `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`, [{ opacity: .85 }, { opacity: 0 }], { duration: 320 }); if (el.isConnected) run(el, [{ transform: "scale(1.14)" }, { transform: "scale(.96)", offset: .5 }, { transform: "none" }], { duration: 340, easing: "ease-out" }); };
    if (from) { const d = fly(c, from, r, { land: hit }); hide(el.querySelector(".fpic"), d); } else { run(el, [{ transform: "scale(.7)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 260 }); setTimeout(hit, 140); }
    if (side === "me" && $("#panelWrap").dataset.open === "true") plan(120);
  }
  /* new game: everyone recalls, rising away in a column of light */
  function recall(fn){ shown.clear(); const L = lv(); if (!L) { fn(); return; } const g = [...document.querySelectorAll("#gteam .filled,#gfoes .filled")].map(e => [rect(e), e.querySelector(".fpic")]).filter(x => seen(x[0])); const gh = g.map(([r, p], i) => { const e = spawn("fx-gh", `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`, [{ transform: "none", opacity: 1 }, { transform: "translateY(-70px) scaleX(.3) scaleY(1.5)", opacity: 0 }], { duration: 480, delay: i * 30, easing: "cubic-bezier(.5,0,.8,.6)" }); if (p) e.appendChild(p.cloneNode(true)); if (L === 2) spawn("fx-col", `left:${r.x - r.width * .4}px;top:${r.top - 160}px;width:${r.width * .8}px;height:${r.height + 160}px`, [{ transform: "scaleX(.1)", opacity: 0 }, { transform: "none", opacity: .9, offset: .4 }, { transform: "scaleX(0)", opacity: 0 }], { duration: 560, delay: i * 30 }); }); fn(); }

  /* ----- the loading screen: ten champions, VS, and the cut that opens onto your plan. Once per game ----- */
  const shown = new Set();
  async function match(reveal){
    const me = byId[game.me], foes = SLOTS.map(r => foesNow().find(c => c && game.pos[c.id] === r)).filter(Boolean), key = game.me + "|" + [...game.foes].sort().join(); const L = lv();
    if (!L || !me || foes.length < 3 || shown.has(key) || !A) { reveal(); sheetIn(); return; } shown.add(key);
    const al = teamOf(me), ally = SLOTS.map(r => r === myPos(me) ? me : al.find(c => game.apos[c.id] === r)).filter(Boolean); if (!ally.includes(me)) ally.unshift(me);
    const cardH = (c, s) => `<div class="mx-c${c === me ? " you" : ""}" style="--rc:${roleCol({ r: s === "f" ? game.pos[c.id] : c === me ? myPos(me) : game.apos[c.id] })}">${A.splashSet.has(c.id) && !OFF ? `<img src="assets/splash/${encodeURIComponent(c.id)}.webp" alt="">` : fillPic(c)}<span>${c === me ? "<b>You</b>" : ""}${esc(c.n)}</span></div>`;
    const s = scene("cx-mx", `<i class="cx-bg"></i><div class="cx-cam"><div class="cx-h a"><div class="mx-r f">${foes.map(c => cardH(c, "f")).join("")}</div></div><div class="cx-h b"><div class="mx-r y">${ally.map(c => cardH(c, "a")).join("")}</div></div></div><i class="cx-cut"></i>${LB}<div class="cx-vs"><strong>VS</strong></div><span class="mx-s">Tap to skip</span>`, () => { reveal(); sheetIn(); });
    run(s.$(".cx-bg"), [{ opacity: 0 }, { opacity: 1 }], { duration: 170, fill: "both" }); letterbox(s); watch(1800); const F = s.$$(".mx-r.f .mx-c"), Y = s.$$(".mx-r.y .mx-c"), vs = s.$(".cx-vs"), hold = [...F, ...Y, vs].map(e => run(e, [{ opacity: 0 }, { opacity: 0 }], { duration: 5000 }));
    await within(Promise.all(s.$$("img").map(i => i.decode().catch(() => {}))), 500); if (cur !== s) return; s.up(); hold.forEach(a => a.cancel());
    const h = innerHeight * .62; if (L === 2) { F.forEach((e, i) => run(e, [{ transform: `translateY(${-h}px) rotate(${(i - 2) * 5}deg)` }, { transform: "none" }], { duration: 620, delay: 60 + Math.abs(i - 2) * 70 })); Y.forEach((e, i) => run(e, [{ transform: `translateY(${h}px) rotate(${(2 - i) * 5}deg)` }, { transform: "none" }], { duration: 620, delay: 170 + Math.abs(i - 2) * 70 })); } else { run(s.$(".mx-r.f"), [{ transform: `translateY(${-h}px)` }, { transform: "none" }], { duration: 460 }); run(s.$(".mx-r.y"), [{ transform: `translateY(${h}px)` }, { transform: "none" }], { duration: 460, delay: 80 }); }
    const hit = L === 2 ? 760 : 420; run(vs, [{ transform: "scale(5)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 280, delay: hit - 200, easing: IN });
    s.at(hit + 70, () => { tap([18, 30, 40]); burst(innerWidth / 2, innerHeight / 2, 130, TEAL, 2); spawn("fx-flash", "", [{ opacity: .6 }, { opacity: 0 }], { duration: 240 }); shake(s.$(".cx-cam"), 10); const p = L === 2 ? 14 : 6, k = { duration: 420, easing: OUT }; run(s.$(".mx-r.f"), [{ transform: `translateY(${-p}px)` }, { transform: "none" }], k); run(s.$(".mx-r.y"), [{ transform: `translateY(${p}px)` }, { transform: "none" }], k); const y = s.$(".mx-c.you"); if (y && L === 2) setTimeout(() => { if (y.isConnected) lock(rect(y), GOLD, 700); }, 180); });
    s.at(hit + (L === 2 ? 1000 : 560), () => tear(s, 420));
  }

  /* skill points light up level by level */
  function levels(root, quick = false){ if (!lv()) return; root.querySelectorAll(".lvl").forEach(t => { if (!seen(rect(t))) return; const on = [...t.querySelectorAll("td.on")].sort((a, b) => a.cellIndex - b.cellIndex); on.forEach((td, i) => run(td, [{ transform: "scale(.2)", opacity: 0 }, { transform: "scale(1.22)", opacity: 1, offset: .6 }, { transform: "none", opacity: 1 }], { duration: quick ? 240 : 300, delay: quick ? 60 + Math.min(150, i * 10) : 160 + i * 34 })); }); }
  /* the opening: when the logo tears apart, the bar drops, your mains step forward and the champions ripple out from the middle */
  function curtain(){ if (!lv() || !CHAMPS.length) return; if (mode !== "champ" || current) { if (mode === "game") draft(); else plan(0); return; } run($(".bar-in"), [{ transform: "translateY(-30px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 560, delay: 60 }); roster(120); deal(document.querySelectorAll("#favsec > .label,.welcome,.pchg-slot,#list-h,.list-top"), { y: 18, step: 50, delay: 90 }); run($("#grid"), [{ transform: "translateY(40px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 560, delay: 200 }); }
  function roster(d = 0){ const big = [...document.querySelectorAll("#favs .card,#grid .card.big")].filter(e => seen(rect(e))).slice(0, 12); if (!lv()) return; big.forEach((e, i) => { run(e, lv() === 2 ? [{ transform: "perspective(700px) translateY(60px) rotateX(38deg) scale(.86)", opacity: 0 }, { transform: "perspective(700px) translateY(0) rotateX(0) scale(1)", opacity: 1 }] : [{ transform: "translateY(20px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 520, delay: d + i * 55 }); }); }

  /* ----- after the game ----- */
  const WING = [0, 1, 2, 3, 4].map(i => `<path d="M0 ${i * 13} L${-120 + i * 17} ${-38 + i * 15} L${-98 + i * 15} ${-14 + i * 14} L-8 ${i * 13 + 15}Z" opacity="${1 - i * .13}"/>`).join("");
  function result(win, c, label){
    if (!lv() || !c) return; const L = lv(), col = win ? GOLD : "#FF5A6E", hasArt = !OFF && A && A.splashSet.has(c.id); if (hasArt) load(c.id);
    const pic = hasArt ? `<img src="${artURL(c.id)}" alt="">` : "";
    const s = scene("cx-rz " + (win ? "win" : "loss"), slab(pic) + (win ? `<svg class="rz-rays" viewBox="-100 -100 200 200">${Array.from({ length: 12 }, (_, i) => `<path d="M0 0L-7 -100L7 -100Z" transform="rotate(${i * 30})"/>`).join("")}</svg>` : `<svg class="rz-crk" viewBox="0 0 100 100" preserveAspectRatio="none">${["M50 46 38 30 41 18 28 0", "M50 46 64 34 70 20 88 8", "M50 46 34 52 22 48 0 60", "M50 46 62 60 60 76 74 100", "M50 46 72 50 84 44 100 52", "M50 46 44 66 30 80 26 100"].map(d => `<path d="${d}" vector-effect="non-scaling-stroke"/>`).join("")}</svg>`) + (L === 2 ? embers(win ? 10 : 5, col) : "") + LB + `<div class="cx-t"><div class="rz-c">${win ? `<svg viewBox="-150 -60 300 130"><g class="wl" transform="translate(-16 0)"><g>${WING}</g></g><g class="wr" transform="translate(16 0) scale(-1 1)"><g>${WING}</g></g><polygon class="rz-g" points="0,-52 28,-18 18,40 0,62 -18,40 -28,-18"/><polygon class="rz-i" points="0,-34 15,-13 10,26 0,40 -10,26 -15,-13"/></svg>` : ""}</div><strong>${win ? "Victory" : "Defeat"}</strong><small>${win ? `${esc(c.n)}, ${esc(label)}` : "Shake it off. The next one is yours."}</small></div>`);
    s.el.style.setProperty("--rc", col); slabIn(s, 260); letterbox(s); drift(s); watch(1500);
    s.$$(".cx-h img").forEach(i => run(i, [{ transform: win ? "scale(1.22)" : "scale(1.02)" }, { transform: win ? "scale(1.04)" : "scale(1.1)" }], { duration: 2600, easing: "cubic-bezier(.1,.7,.3,1)", fill: "both" }));
    if (win) { run(s.$(".rz-rays"), [{ transform: "translate(-50%,-50%) rotate(-24deg) scale(1.4)", opacity: 0 }, { transform: "translate(-50%,-50%) rotate(0deg) scale(3)", opacity: .9, offset: .35 }, { transform: "translate(-50%,-50%) rotate(26deg) scale(3.2)", opacity: .7 }], { duration: 2400, easing: "linear", fill: "both" }); s.$$(".wl > g,.wr > g").forEach(g => run(g, [{ transform: "rotate(-58deg) scale(.3)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 620, delay: 200, easing: HIT, fill: "both" })); run(s.$(".rz-c"), [{ transform: "translateY(40px) scale(.6)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 480, delay: 120 }); }
    else s.$$(".rz-crk path").forEach((p, i) => run(p, [{ opacity: 0 }, { opacity: 0, offset: .99 }, { opacity: 1 }], { duration: 330 + i * 26, fill: "both" }));
    run(s.$(".cx-t strong"), win ? [{ transform: "scale(2.1)", opacity: 0 }, { transform: "none", opacity: 1 }] : [{ transform: "translateY(-46vh)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 330, easing: IN, fill: "both" }); run(s.$(".cx-t small"), [{ transform: "translateY(14px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 420, delay: 520, fill: "both" });
    s.at(330, () => { tap(win ? [20, 40, 20, 40, 60] : 70); burst(innerWidth / 2, innerHeight / 2, 190, col, 2); spawn("fx-flash" + (win ? "" : " red"), "", [{ opacity: win ? .7 : .35 }, { opacity: 0 }], { duration: 300 }); shake(s.$(".cx-cam"), win ? 9 : 14); }); s.at(win ? 1950 : 1500, () => tear(s, 420));
  }

  /* ----- smaller beats ----- */
  function star(id, from){ if (!lv() || !from) return; const t = [...document.querySelectorAll('[data-mainsview],[data-mode="champ"]')].find(e => seen(rect(e))); const to = rect(t); if (!to) return; const e = spawn("fx-star", `left:${to.x - 12}px;top:${to.y - 12}px`, null, null, `<div>${ICON.star}</div>`), dx = from.x - to.x, dy = from.y - to.y;
    run(e, [{ transform: `translateX(${dx}px)` }, { transform: "none" }], { duration: 560, easing: "cubic-bezier(.5,.2,.4,1)", fill: "both" }); run(e.firstChild, [{ transform: `translateY(${dy}px) scale(1) rotate(0)` }, { transform: `translateY(${dy * .55 - 60}px) scale(1.7) rotate(150deg)`, offset: .4 }, { transform: "scale(.7) rotate(360deg)" }], { duration: 560, easing: "cubic-bezier(.5,.1,.5,1)", fill: "both" }).finished.catch(() => {}).then(() => { e.remove(); burst(to.x, to.y, 40, GOLD, .5); run(t, [{ transform: "scale(1.14)" }, { transform: "none" }], { duration: 300 }); }); }
  /* windows close the way they opened */
  function shut(el, done){ if (!lv() || el.hidden) { done(); return; } if (el.classList.contains("out")) return; el.classList.add("out"); const b = el.firstElementChild; run(b, wide() ? [{ transform: "none", opacity: 1 }, { transform: "translateY(8px) scale(.98)", opacity: 0 }] : [{ transform: "none" }, { transform: "translateY(100%)" }], { duration: wide() ? 150 : 220, easing: "cubic-bezier(.4,0,1,1)", fill: "both" }); run(el, [{ opacity: 1 }, { opacity: 0 }], { duration: wide() ? 170 : 230, fill: "both" }).finished.catch(() => {}).then(() => { el.classList.remove("out"); done(); for (const a of el.getAnimations()) a.cancel(); }); }
  /* day and night: the new light spreads from the button */
  let dawning = false;
  function dawn(btn, flip, light){ const L = lv(), r = rect(btn); if (!L || !r) { flip(); return; } const far = Math.hypot(Math.max(r.x, innerWidth - r.x), Math.max(r.y, innerHeight - r.y));
    if (cur) cur.end(); if (wiping || dawning) { flip(); return; } dawning = true; if (L === 2) burst(r.x, r.y, 44, light ? "#E0A93B" : TEAL, .8);
    const d = 60, e = spawn("fx-sun", `left:${r.x - d / 2}px;top:${r.y - d / 2}px;width:${d}px;height:${d}px;--c:${light ? "#E9EDF4" : "#030A1A"};--e:${light ? "#FFD98A" : "#12DCCB"}`); run(e, [{ transform: "scale(0)" }, { transform: `scale(${far * 2 / d + .4})` }], { duration: 380, easing: "cubic-bezier(.5,.1,.3,1)", fill: "both" }).finished.catch(() => {}).then(() => { dawning = false; flip(); run(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 320, fill: "both" }).finished.catch(() => {}).then(() => e.remove()); }); }
  function set(v){ pref = v; store.set("rcs.fx", v); if (v === "auto" || v === "full") { slow = false; strikes = 0; store.set("rcs.fxslow2", false); } kill(); mark(); shown.clear(); }
  return { ready(){ booted = true; }, lv, rect, run, spawn, burst, blade, fly, deal, kill, snap, nav, paint, wipe, open, leave, away, sheetIn, plan, shuffle, tabIn, gl, curtain, placed, recall, match, result, star, shut, dawn, lock, set, seen, pill, calm(){ slow = true; store.set("rcs.fxslow2", true); mark(); }, get pref(){ return pref; }, get level(){ return pick(); }, get auto(){ return pref === "auto" && (slow || weak || RM.matches); }, get src(){ return src; } };
})();
/* ===== Small moments =====
   What a control does in the quarter second after you press it: a star fills, a label rolls to "Copied", a bought item drops into its place in the build.
   Rules: the press has already done its job before anything moves; nothing here ever waits, blocks a tap or shifts the page; only what you pressed (or what really
   changed) moves; one feel for all of them, gold for kept and teal for working. Light motion keeps the short ones, Off shows the new state with no movement.
   It listens to the whole page instead of to each button, so a redraw or new markup can't break it: a control that isn't there is simply skipped.
   Others may call: MICRO.done(button, "Copied"), MICRO.loading(button, "Checking") which returns stop(), MICRO.flip(el), MICRO.pop(el), MICRO.tick(el), MICRO.count(el, from, to) */
const MICRO = (() => {
  const run = FX.run, lv = FX.lv, rect = FX.rect, OUT = "cubic-bezier(.16,1,.3,1)", SET = "cubic-bezier(.3,1.45,.5,1)", GOLD = "#E9D29B", vis = e => !!e && FX.seen(rect(e));
  const TICK = '<svg class="mc-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>';
  /* the loading mark: the logo's hexagon and cut, with a spark of light running round the edge */
  const HEXP = "M12 2.500 20.200 7.250v9.500L12 21.500 3.800 16.750v-9.500z", MARK = `<svg class="mc-i mc-hex" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="${HEXP}" opacity=".28"/><path class="go" d="${HEXP}" pathLength="100"/><path d="M9 15 15 9" stroke="#E9D29B" stroke-linecap="round"/></svg>`;

  /* ----- the building blocks ----- */
  const pop = (el, k = 1) => el && lv() && run(el, lv() === 2 ? [{ transform: `scale(${1 - .1 * k})` }, { transform: `scale(${1 + .06 * k})`, offset: .5 }, { transform: "none" }] : [{ transform: "scale(.96)" }, { transform: "none" }], { duration: lv() === 2 ? 220 : 140, easing: "ease-out" });
  /* lines draw themselves, the way you'd tick a box */
  function tick(el, delay = 0){ if (!el || !lv()) return; el.querySelectorAll("path").forEach(p => { let n = 0; try { n = p.getTotalLength(); } catch {} if (n) run(p, [{ strokeDasharray: n, strokeDashoffset: n, opacity: 0 }, { opacity: 1, offset: .12 }, { strokeDasharray: n, strokeDashoffset: 0, opacity: 1 }], { duration: 230, delay, easing: "cubic-bezier(.5,0,.2,1)" }); }); }
  /* one thing changed: it turns over once, quietly */
  const flip = el => { if (!el || !lv() || !vis(el)) return; run(el, lv() === 2 ? [{ transform: "perspective(260px) rotateY(-88deg)", opacity: .2 }, { transform: "perspective(260px) rotateY(12deg)", opacity: 1, offset: .7 }, { transform: "none", opacity: 1 }] : [{ opacity: .2 }, { opacity: 1 }], { duration: lv() === 2 ? 320 : 180, easing: OUT }); };
  const turn = (el, deg, ms = 260) => el && lv() === 2 && run(el, [{ transform: `rotate(${deg}deg)` }, { transform: "none" }], { duration: ms, easing: OUT });
  const sparks = (r, n = 6) => { if (lv() !== 2 || !FX.seen(r)) return; for (let i = 0; i < n; i++) { const a = -.785 + i / n * 6.283, d = r.width * .62; FX.spawn("mc-sp", `left:${r.x}px;top:${r.y}px`, [{ transform: `rotate(${a}rad) translateX(${d * .55}px) scaleX(.3)`, opacity: 1 }, { transform: `rotate(${a}rad) translateX(${d * 1.15}px) scaleX(1)`, opacity: 1, offset: .5 }, { transform: `rotate(${a}rad) translateX(${d * 1.5}px) scaleX(.2)`, opacity: 0 }], { duration: 340, delay: 90 }); } };
  /* a whole number runs up to its new value. The real one is always what's left, whatever interrupts it */
  const nums = new WeakMap();
  function count(el, from, to, ms = 480){ if (!el) return; const me = {}, end = String(to); nums.set(el, me); el.textContent = end; if (lv() < 2 || !(Math.abs(to - from) > 0) || !vis(el)) return; let now = end; const t0 = performance.now(), mine = () => nums.get(el) === me && el.isConnected && el.textContent === now, set = v => { el.textContent = now = v; };
    const f = t => { if (!mine()) return; const k = Math.min(1, Math.max(0, (t - t0) / ms)); set(k < 1 ? String(Math.round(from + (to - from) * (1 - (1 - k) ** 3))) : end); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); setTimeout(() => { if (mine()) set(end); }, ms + 80); }

  /* ----- a button's other face: the label rolls away and "Copied" (or a loading mark) rolls in, then back. It is laid over the button, so the button keeps its size,
     its own text and what screen readers say; a redraw simply drops it ----- */
  const faces = new Map(), bare = t => { const i = document.createElement("i"); i.dataset.t = t; return i; };
  function clear(b){ const f = faces.get(b); if (!f) return; faces.delete(b); clearTimeout(f.t); f.o.remove(); b.classList.remove("mc-h"); }
  function face(b, icon, label){
    clear(b); for (const x of [...faces.keys()]) if (!x.isConnected) clear(x);
    const cs = getComputedStyle(b), o = document.createElement("span"), row = c => { const r = document.createElement("span"); r.className = "mc-r " + c; r.style.padding = cs.padding; r.style.gap = cs.columnGap === "normal" ? "6px" : cs.columnGap; o.append(r); return r; }; o.className = "mc-f"; o.setAttribute("aria-hidden", "true");
    /* solid, whatever the button is made of, or its own icon would show through */ o.style.background = `${cs.backgroundImage === "none" ? `linear-gradient(${cs.backgroundColor},${cs.backgroundColor})` : cs.backgroundImage},#0A1830`;
    const a = row("a"), z = row("z"); for (const n of b.childNodes) if (n.nodeType === 3) { if (n.data.trim()) a.append(bare(n.data.trim())); } else if (n.nodeType === 1) a.append(n.cloneNode(true));
    z.innerHTML = icon; if (label) z.append(bare(label)); if (cs.position === "static") b.classList.add("mc-h"); b.append(o); if (z.scrollWidth > o.clientWidth + 1) z.classList.add("slim"); /* no room for the word: the mark alone */
    const f = { o, a, z, t: 0 }; faces.set(b, f); roll(f, 1); return f;
  }
  function roll(f, dir){ const L = lv(); f.z.style.transform = dir > 0 ? "none" : ""; f.a.style.transform = dir > 0 ? "translateY(-100%)" : "none"; if (!L) return null; const q = { duration: L === 2 ? 220 : 120, easing: OUT }, up = L === 2 ? ["translateY(0)", "translateY(-100%)"] : ["none", "none"], dn = L === 2 ? ["translateY(100%)", "translateY(0)"] : ["none", "none"]; if (dir < 0) { up.reverse(); dn.reverse(); }
    run(f.a, [{ transform: up[0], opacity: dir > 0 ? 1 : 0 }, { transform: up[1], opacity: dir > 0 ? 0 : 1 }], q); return run(f.z, [{ transform: dn[0], opacity: dir > 0 ? 0 : 1 }, { transform: dn[1], opacity: dir > 0 ? 1 : 0 }], q); }
  function back(b, f){ if (faces.get(b) !== f) return; const a = roll(f, -1); if (!a) { clear(b); return; } a.finished.catch(() => {}).then(() => { if (faces.get(b) === f) clear(b); }); }
  function done(b, label = "Done", ms = 1300){ if (!b || !b.isConnected) return; const f = face(b, TICK, label); f.z.classList.add("ok"); tick(f.z, 90); f.t = setTimeout(() => back(b, f), ms); }
  /* while something is really being fetched. The mark runs only while the window is in view (micro.css) */
  function loading(b, label){ if (!b || !b.isConnected) return () => {}; const f = face(b, MARK, label); let over = false; return () => { if (over) return; over = true; back(b, f); }; }

  /* ----- which control does what. Each rule may look at the page before the press is handled; the second half runs just before the next frame is drawn ----- */
  const on = b => b.getAttribute("aria-pressed") === "true", icon = b => b.querySelector("svg"), picked = box => box && box.querySelector('[aria-pressed="true"]');
  const slot = n => [...document.querySelectorAll("#panel .lineup li")].find(li => vis(li) && (li.querySelector(".lnm") || {}).textContent === n);
  const RULES = [
    ["[data-star]", null, b => { const s = icon(b); if (!on(b)) { pop(s, 1.6); return; } if (lv() === 2) run(s, [{ transform: "scale(.3) rotate(-72deg)" }, { transform: "scale(1.28) rotate(9deg)", offset: .55 }, { transform: "none" }], { duration: 340, easing: "ease-out" }); else pop(s); sparks(rect(b)); }],
    /* the bookmark dips and fills */
    ["[data-pinb]", null, b => { const s = icon(b); if (!on(b) || lv() < 2) { pop(s); return; } run(s, [{ transform: "translateY(-5px)" }, { transform: "translateY(3px)", offset: .55 }, { transform: "none" }], { duration: 300, easing: "ease-out" }); s.querySelectorAll("path").forEach(p => run(p, [{ fillOpacity: 0 }, { fillOpacity: 1 }], { duration: 200, delay: 100 })); }],
    ["[data-savegame]", null, b => done(b, "Saved")],
    /* one of a few: the highlight reaches across to the new choice */
    [".seg button", b => ({ i: [...document.querySelectorAll(".seg")].indexOf(b.closest(".seg")), r: rect(picked(b.closest(".seg"))) }), (b, w) => { const e = picked(document.querySelectorAll(".seg")[w.i]); if (e) FX.pill(e, "::before", w.r); }],
    ["#roles [data-role],[data-easy]", null, b => pop(icon(b), 1.8)],
    ["[data-sortwr]", null, b => turn(icon(b), -180)],
    ["#random", null, b => lv() === 2 && run(icon(b), [{ transform: "none" }, { transform: "translateY(-6px) rotate(200deg)", offset: .45 }, { transform: "translateY(0) rotate(360deg)" }], { duration: 340, easing: "ease-out" })],
    ["[data-plan]", null, b => { if (on(b)) tick(icon(b)); pop(b); }],
    ["[data-timer]", null, b => pop(b, .4)], ["[data-bkgold],[data-bkstep],[data-clk]", null, b => pop(b, .5)],
    /* play and pause turn into each other */
    [".cv-b[data-cvp]", null, b => { const s = icon(b); if (lv() === 2) run(s, [{ transform: "scale(.55) rotate(-50deg)", opacity: .35 }, { transform: "none", opacity: 1 }], { duration: 180, easing: SET }); }],
    /* the switch: its knob stretches across, then settles */
    [".live-cta", b => ({ on: b.getAttribute("aria-checked") === "true" }), (b, w) => { const s = b.querySelector(".sw"), now = b.getAttribute("aria-checked") === "true"; if (!s || now === w.on || lv() < 2) return; const [x, y] = now ? [0, 18] : [18, 0]; run(s, [{ transform: `translateX(${x}px)` }, { transform: "translateX(9px) scaleX(1.55) scaleY(.92)", offset: .42 }, { transform: `translateX(${y}px)` }], { duration: 280, easing: "ease-out", pseudoElement: "::after" }); }],
    /* "I bought this": the item drops into its place in the build and is ticked off */
    ["[data-havebuy]", b => ({ n: b.dataset.havebuy, on: on(b), r: rect(b) }), (b, w) => { if (on(b) && !w.on) tick(icon(b)); const li = slot(w.n), ic = li && li.querySelector(".ico"), t = rect(ic); if (!t) return; if (w.on || !on(b) || lv() < 2 || !FX.seen(w.r)) { pop(ic); return; } drop(ic, w.r, t); }]
  ];
  function drop(ic, from, to){ const d = 340, k = ic.closest("li"), z = rect(k).width / (k.offsetWidth || 1), w = ic.offsetWidth * z, h = ic.offsetHeight * z, c = ic.cloneNode(true), e = FX.spawn("mc-drop", `left:${to.x - w / 2}px;top:${to.y - h / 2}px`, null, null, "<span></span>"), y = e.firstChild; c.style.zoom = z; y.append(c); run(ic, [{ opacity: 0 }, { opacity: 0 }], { duration: d });
    /* up and over, then a short fall into place: sideways and up-down run on different curves */
    run(e, [{ transform: `translateX(${from.x - to.x}px)` }, { transform: "none" }], { duration: d, easing: "cubic-bezier(.3,.5,.3,1)", fill: "both" }); run(y, [{ transform: `translateY(${from.y - to.y}px) scale(.45)`, opacity: 0 }, { opacity: 1, offset: .2 }, { transform: "translateY(-26px) scale(1.1)", opacity: 1, offset: .64, easing: "cubic-bezier(.5,0,.9,.5)" }, { transform: "none", opacity: 1 }], { duration: d, easing: "cubic-bezier(.3,.6,.4,1)", fill: "both" }).finished.then(() => { e.remove(); if (ic.isConnected) pop(ic, 1.3); }, () => e.remove()); }

  let last = null; const key = b => b.id ? "#" + CSS.escape(b.id) : (a => a ? `[${a.name}="${CSS.escape(a.value)}"]` : null)([...b.attributes].find(x => x.name.startsWith("data-")));
  /* the control you pressed, or the one that took its place when the page was redrawn */
  const again = x => { if (x.b.isConnected && rect(x.b)) return x.b; if (!x.k || !x.r) return null; let best = null, d = 1e6; for (const e of document.querySelectorAll((x.box ? "#" + x.box + " " : "") + x.k)) { const r = rect(e), q = r ? Math.hypot(r.x - x.r.x, r.y - x.r.y) : 1e9; if (q < d) { d = q; best = e; } } return best; };
  addEventListener("click", e => { const b = e.target.closest && e.target.closest("button"); if (!b) return; const x = last = { b, k: key(b), r: rect(b), box: (b.closest("#grid,#favs,#recent,#roles,#panel,#info,#gamessec") || {}).id, t: performance.now() }, R = RULES.filter(([q]) => b.matches(q)); if (!R.length || document.hidden) return;
    const was = R.map(r => r[1] ? r[1](b) : null); requestAnimationFrame(() => { const n = again(x); if (n) R.forEach((r, i) => { try { r[2](n, was[i]); } catch {} }); }); }, true);
  /* called by copyText once something is really on the clipboard */
  const copied = () => { if (!last || performance.now() - last.t > 1500) return; const b = again(last); if (b) done(b, "Copied"); };

  /* the games tab: when games are added while you look at it, the total runs up to its new value */
  { let saved = null; const draw = renderGames, box = () => { const s = [...document.querySelectorAll("#gamessec .gm-sum .stt")].find(e => (e.querySelector("span") || {}).textContent === "Games saved"); return s && s.querySelector("b"); };
    renderGames = function () { draw(); if (mode !== "games") { saved = null; return; } const b = box(), n = b ? +b.textContent : 0, was = saved; saved = n; if (b && was != null && n > was) { count(b, was, n); pop(b, .6); } }; }
  /* the very first load on a slow connection */
  setTimeout(() => { const c = document.getElementById("count"); if (c && !CHAMPS.length && /^Loading/.test(c.textContent)) c.insertAdjacentHTML("afterbegin", MARK); });
  return { done, loading, flip, pop, tick, count, copied, MARK };
})();
/* ===== Smoothness check: plays the real transitions on this device, times every frame, and picks the motion level that suits it ===== */
const SMOOTH = (() => {
  let busy = false;
  const wait = ms => new Promise(r => setTimeout(r, ms)), vis = q => [...document.querySelectorAll(q)].find(e => e.offsetParent && !e.disabled), tapOn = q => { const b = vis(q); if (b) b.click(); return !!b; };
  const med = a => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1] || 16.7; };
  function meter(){ const d = []; let on = true, last = 0; const f = t => { if (last) d.push(t - last); last = t; if (on) requestAnimationFrame(f); }; requestAnimationFrame(f); return () => { on = false; return d; }; }
  async function run(rounds = 3){
    if (busy) return; busy = true; const out = {}, keep = { hash: location.hash, sheetTab, gameTab, gameSheet, game: JSON.stringify(game), role, scroll: scrollY }, ids = CHAMPS.filter(c => c.id !== current && A && A.splashSet.has(c.id)).map(c => c.id).sort(() => Math.random() - .5);
    infoOpen = false; renderInfo(); const tag = document.createElement("div"); tag.className = "sm-tag"; tag.setAttribute("role", "status"); document.body.appendChild(tag); let stop = false; const esc1 = e => { if (e.key === "Escape") stop = true; }; addEventListener("keydown", esc1);
    const nav = m => tapOn(`.modes [data-mode="${m}"],.nav [data-mode="${m}"]`); let n = 0, base = 16.7, all = rounds * 10;
    const step = async (name, fn, ms) => { if (stop || document.hidden) return; tag.textContent = `Checking smoothness: ${name.toLowerCase()} (${Math.min(all, ++n)} of ${all})`; await wait(120); const end = meter(); fn(); await wait(ms); const d = end().slice(1); (out[name] = out[name] || []).push(d); };
    try {
      await wait(500); { const end = meter(); await wait(500); base = Math.max(6, med(end())); }
      const G = { me: "MissFortune", foes: ["Malphite", "LeeSin", "Ahri", "Jinx", "Thresh"] };
      for (let r = 0; r < rounds; r++) {
        go("home"); await wait(500);
        await step("Main tabs", () => { nav("counter"); setTimeout(() => nav("duo"), 900); setTimeout(() => nav("champ"), 1800); }, 2800);
        await step("Filters", () => { const b = document.querySelectorAll("#roles [data-role]"); b[2] && b[2].click(); setTimeout(() => b[4] && b[4].click(), 650); setTimeout(() => b[0] && b[0].click(), 1300); }, 2000);
        await step("Opening a champion", () => FX.open(ids[r]), 2300);
        await step("Champion tabs", () => { ["runes", "play", "lane", "learn", "build"].forEach((t, i) => setTimeout(() => tapOn(`[data-stab="${t}"]`), i * 560)); }, 3000);
        tapOn('[data-stab="play"]'); for (let i = 0; i < 20 && !(document.querySelector("#panel .cv") || {}).P; i++) await wait(50);
        await step("Combo replay", () => { const b = vis("#panel .cv-big"); if (b) { b.scrollIntoView({ block: "center" }); b.click(); } }, 3600);
        await step("Scrolling", () => { const w = document.getElementById("panelWrap"), el = w.scrollHeight > w.clientHeight + 40 ? w : document.scrollingElement, t0 = performance.now(); const f = t => { const k = Math.min(1, (t - t0) / 1300); el.scrollTop = Math.sin(k * Math.PI) * Math.min(1400, el.scrollHeight); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }, 1400);
        await step("Back to the list", () => { if (!tapOn("#back")) go("home"); }, 1000);
        await step("Opening In game", () => nav("game"), 1300);
        Object.assign(game, { me: G.me, foes: [...G.foes], bld: null, mePos: null }); gameSheet = false; renderAll(); await wait(500);
        await step("In game tabs", () => { gameSheet = true; gameTab = "build"; renderAll(); ["runes", "lane", "timers", "build"].forEach((t, i) => setTimeout(() => tapOn(`[data-gtab="${t}"]`), 700 + i * 600)); }, 3500);
        await step("Build choices", () => { const b = document.querySelectorAll("#panel .btabs button"); [0, 1, 2].forEach(i => setTimeout(() => { const x = document.querySelectorAll("#panel .btabs button")[i]; x && x.click(); }, i * 600)); }, 2000);
        gameSheet = false; Object.assign(game, JSON.parse(keep.game)); await wait(100);
      }
    } finally {
      for (const k of Object.keys(game)) delete game[k]; Object.assign(game, JSON.parse(keep.game)); saveGame(); sheetTab = keep.sheetTab; gameTab = keep.gameTab; gameSheet = keep.gameSheet; role = keep.role; store.set("rcs.gtab", gameTab); store.set("rcs.role", role); go(keep.hash.slice(1) || "home"); renderRoles(); renderAll(); tag.remove(); removeEventListener("keydown", esc1); busy = false;
    }
    const rows = Object.entries(out).map(([k, runs]) => { const d = runs.flat(), t = d.reduce((a, b) => a + b, 0), lost = d.reduce((a, x) => a + Math.max(0, Math.round(x / base) - 1), 0); return { k, fps: Math.round(1000 * d.length / t), drop: lost / (d.length + lost) * 100, worst: Math.round(Math.max(...d)), runs: runs.length }; });
    show(rows, Math.round(1000 / base), stop); return rows;
  }
  function show(rows, hz, stopped){
    if (!rows.length) return; const avg = rows.reduce((a, r) => a + r.drop, 0) / rows.length, was = FX.level; let msg = avg < 4 ? "Smooth on this device." : avg < 12 ? "Mostly smooth on this device." : "This device is struggling with the motion."; if (avg >= 12 && FX.pref === "auto" && was === 2 && !stopped) { FX.calm(); msg += " Rift switched to light motion here."; }
    const m = document.createElement("div"); m.className = "modal"; m.id = "smooth"; m.innerHTML = `<div class="sc-box sm-box" role="dialog" aria-modal="true" aria-label="Smoothness check"><div class="sc-top"><strong>Smoothness check</strong><button type="button" class="pk-x" aria-label="Close">${ICON.x}</button></div><div class="sm-b"><p class="lead"><strong>${msg}</strong></p><table class="sm-t"><thead><tr><th>What moved</th><th>Frames a second</th><th>Skipped</th><th>Longest pause</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r.k}</td><td>${r.fps}</td><td>${r.drop.toFixed(1)}%</td><td>${r.worst} ms</td></tr>`).join("")}</tbody></table><p class="note">Each one was played ${rows[0].runs} times. Screen ${innerWidth} × ${innerHeight} at ${(+devicePixelRatio.toFixed(2))}x, about ${hz} frames a second when idle.</p></div></div>`;
    document.body.appendChild(m); const shut = () => { m.remove(); removeEventListener("keydown", k); }, k = e => { if (e.key === "Escape") shut(); }; addEventListener("keydown", k); m.addEventListener("click", e => { if (e.target === m || e.target.closest(".pk-x")) shut(); }); m.querySelector(".pk-x").focus({ preventScroll: true });
  }
  return { run, get busy(){ return busy; } };
})();
/* ===== Recently viewed: the last champions you opened, kept on this device only (and in your backup file). Mains are left out, they have their own row ===== */
const isChamp = id => typeof id === "string" && Object.prototype.hasOwnProperty.call(byId, id) && !!byId[id]; /* not "constructor" and other names every object has */
let recent = store.get("rcs.recent", []); if (!Array.isArray(recent)) recent = [];
function noteRecent(id){ if (!isChamp(id)) return; recent = [id, ...recent.filter(x => x !== id)].slice(0, 8); store.set("rcs.recent", recent); }
function renderRecent(){
  const sec = document.getElementById("recentsec"); if (!sec) return; try {
  const list = recent.filter(id => isChamp(id) && !favs.has(id)).slice(0, 6);
  sec.hidden = !list.length || mode !== "champ" || mainsView(); if (sec.hidden) return;
  document.getElementById("recent").innerHTML = list.map(id => { const c = byId[id]; return `<button type="button" class="rv" data-pick="${c.id}" aria-current="${current === c.id}">${champPic(c, 32)}<span>${esc(c.n)}</span></button>`; }).join("");
  } catch { sec.hidden = true; }
}
document.addEventListener("click", e => { if (!e.target.closest || !e.target.closest("[data-rvclear]")) return; recent = []; store.set("rcs.recent", []); renderRecent(); toast("Recently viewed cleared"); if (e.detail === 0) { const c = document.querySelector("#favs [data-pick],#grid [data-pick]"); if (c) c.focus(); } }); /* Clear disappears with the row: the keyboard moves on to the first champion */
/* ===== The champion tabs stay at the top while you read a long page. Once they're stuck there they make room for the Back button beside them ===== */
{ let raf = 0;
  const look = () => { raf = 0; const w = document.getElementById("panelWrap"), off = w && getComputedStyle(w).position === "fixed" ? w.getBoundingClientRect().top : 0; /* a champion's page starts under the top bar on a computer */
    for (const t of document.querySelectorAll("#panel .stabs, #panel .gtabs")) { if (!t.offsetParent) continue; const top = parseFloat(getComputedStyle(t).top) || 0; const y = t.getBoundingClientRect().top, b = innerWidth < 900 ? document.getElementById("back").getBoundingClientRect().bottom : 0; /* phones: as soon as Back would touch the row, not only once it is stuck */
      t.classList.toggle("stuck", (y - off <= top + 1 || y < b) && ((w && w.scrollTop > 0) || scrollY > 0)); } };
  const on = () => { if (!raf) raf = requestAnimationFrame(look); };
  addEventListener("scroll", on, { passive: true, capture: true }); addEventListener("resize", on);
  /* a tab row wider than the screen scrolls so the open tab is in view (Stats sits at the end on a phone) */
  const centre = () => { for (const t of document.querySelectorAll("#panel .stabs")) { const b = t.querySelector('[aria-pressed="true"]'); if (!b || t.scrollWidth <= t.clientWidth) continue; const pad = parseFloat(getComputedStyle(t).paddingLeft) || 0, l = b.offsetLeft - t.offsetLeft, r = l + b.offsetWidth; if (l - pad < t.scrollLeft || r > t.scrollLeft + t.clientWidth) t.scrollLeft = Math.max(0, l - pad - 12); } };
  new MutationObserver(() => { on(); requestAnimationFrame(centre); }).observe(document.getElementById("panel"), { childList: true }); /* a redraw of the same page writes the tab row's classes again, and Back then covered the first tab */ new MutationObserver(on).observe(document.getElementById("panel"), { attributes: true, subtree: true, attributeFilter: ["class"] }); addEventListener("click", e => { if (e.target.closest && e.target.closest("[data-stab]")) requestAnimationFrame(() => requestAnimationFrame(centre)); }, true); }
/* a picture that can't load (offline before it was saved) disappears instead of showing the browser's broken-image icon */
addEventListener("error", e => { const t = e.target; if (t && t.tagName === "IMG") t.style.visibility = "hidden"; }, true);
/* each step through Rift's addresses is numbered in the browser history (0 = the page you arrived on), so Back knows whether Rift made the step it would undo */
let histAt = -1;
function histDepth(){ const st = history.state; if (st && Number.isInteger(st.d)) histAt = st.d; else { histAt += 1; try { history.replaceState({ ...(st && typeof st === "object" ? st : {}), d: histAt }, ""); } catch {} } }
const cameIn = () => !!(history.state && history.state.d > 0);
/* a tab opens at its start: when you were further down, the page goes back to where the tab row first sticks. A stuck row says where it is now, not where it belongs, so it is measured unstuck */
function tabStart(q){ const w = document.getElementById("panelWrap"), t = document.querySelector("#panel " + q); if (!w || !t) return; const top = parseFloat(getComputedStyle(t).top) || 0; t.style.position = "static"; let y = -top; for (let e = t; e && e !== w; e = e.offsetParent) y += e.offsetTop; t.style.position = ""; if (w.scrollTop > y) w.scrollTop = Math.max(0, y); }

/* ===== Phones: how much room is really there =====
   1. some phones don't tell a page inside an app about the swipe-up bar, so keep a little space for it anyway;
   2. sometimes the app shows less of the page than the page thinks. The browser can tell which part of it is truly on screen, so measure that and lift everything up by the difference. */
const ROOM = (() => {
  const R = document.documentElement, touch = matchMedia("(pointer:coarse)"), ios = /iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1; let cut = 0;
  const env = () => { const p = document.createElement("i"); p.style.cssText = "position:fixed;visibility:hidden;height:env(safe-area-inset-bottom,0px)"; document.body.appendChild(p); const h = p.offsetHeight; p.remove(); return h; };
  const set = () => { const e = env(), base = !touch.matches || innerWidth >= 900 ? 0 : e > 8 ? e : ios ? 24 : 14; R.style.setProperty("--sab-min", Math.round(base + cut) + "px"); };
  const eye = document.createElement("i"); eye.setAttribute("aria-hidden", "true"); eye.style.cssText = "position:fixed;left:50%;top:0;bottom:0;width:1px;pointer-events:none;opacity:0"; document.body.appendChild(eye);
  if ("IntersectionObserver" in window) new IntersectionObserver(l => { const e = l[l.length - 1]; if (!e.isIntersecting || !e.intersectionRect.height) return; const hid = Math.round(e.boundingClientRect.bottom - e.intersectionRect.bottom), n = hid > 2 && hid < innerHeight * .4 ? hid : 0; if (Math.abs(n - cut) > 2) { cut = n; set(); } }, { threshold: Array.from({ length: 41 }, (_, i) => i / 40).concat(.98, .985, .99, .995, .998) }).observe(eye);
  addEventListener("resize", set); set();
  /* the tabs step aside while you scroll down and come back when you scroll up or stop at an end */
  let last = 0, acc = 0; addEventListener("scroll", () => { if (innerWidth >= 900) return; const y = Math.max(0, scrollY), d = y - last; last = y; acc = Math.sign(d) === Math.sign(acc) ? acc + d : d; const end = y + innerHeight > document.documentElement.scrollHeight - 40; if (y < 60 || end || acc < -24) document.body.classList.remove("nav-off"); else if (acc > 40) document.body.classList.add("nav-off"); }, { passive: true });
  const pan = document.getElementById("panelWrap"), sheet = () => { const on = innerWidth < 900 && pan.dataset.open === "true" && getComputedStyle(pan).position === "fixed" && getComputedStyle(pan).display !== "none" && !document.querySelector("#panel [data-board]"); document.body.classList.toggle("sheet-open", on); document.body.classList.remove("nav-off"); };
  new MutationObserver(sheet).observe(pan, { attributes: true, attributeFilter: ["data-open", "class", "style"] }); new MutationObserver(sheet).observe(document.body, { attributes: true, attributeFilter: ["data-view", "data-tab"] }); sheet();
  return { set, sheet, get cut(){ return cut; } };
})();

/* HD champion art (1920x1080) for big screens: the intro scene and the champion banner use it when this screen is wide and sharp enough.
   Phones and small windows keep the small copies, so they never download it */
const HDSET = new Set(); fetch("assets/hd.json").then(r => r.ok ? r.json() : []).then(l => { if (Array.isArray(l)) l.forEach(x => typeof x === "string" && HDSET.add(x)); }).catch(() => {});
const bigScreen = () => innerWidth >= 900 && innerWidth * (devicePixelRatio || 1) >= 1700;
/* ===== Layout (Dec 18 review) =====
   The champion tabs fade at the right edge only when they don't all fit (Larger text, very narrow phones, or pinned beside Back),
   so a tab that's off the edge is never a surprise. */
{
  let q = 0; const ovf = () => { q = 0; for (const t of document.querySelectorAll("#panel .stabs")) t.classList.toggle("ovf", t.scrollWidth > t.clientWidth + 2 && t.scrollLeft + t.clientWidth < t.scrollWidth - 2); };
  const soon = () => { if (!q) q = requestAnimationFrame(ovf); };
  const pan = document.getElementById("panel"); if (pan) new MutationObserver(soon).observe(pan, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  addEventListener("resize", soon, { passive: true }); document.addEventListener("scroll", soon, { capture: true, passive: true });
}
/* the side panel's close button sits in its own row (see layout.css) */
{ const x = document.getElementById("pclose"); if (x && !x.parentElement.classList.contains("pc-row")) { const r = document.createElement("div"); r.className = "pc-row"; x.before(r); r.append(x);
  const w = document.getElementById("panelWrap"); if (w) w.addEventListener("scroll", () => r.classList.toggle("on", w.scrollTop > 90), { passive: true }); } }
/* champion banners: on a big screen, fetch the HD picture and swap it in only once it has fully loaded, so a missing or offline HD file never leaves a blank banner */
{ const up = img => { if (img._hd || !bigScreen()) return; img._hd = 1; const u = img.dataset.hd, im = new Image(); im.decoding = "async"; im.onload = () => { if (img.isConnected) img.src = u; }; im.src = u; };
  const look = n => { if (n.nodeType !== 1) return; if (n.matches("img[data-hd]")) up(n); else if (n.querySelector) n.querySelectorAll("img[data-hd]").forEach(up); };
  new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) look(n); }).observe(document.documentElement, { childList: true, subtree: true });
  addEventListener("resize", () => { if (bigScreen()) document.querySelectorAll("img[data-hd]").forEach(up); }, { passive: true }); }

/* ===== Recent games: every game Rift has saved, newest first, across all your champions. The Stats tab's second page (its first is records.js) =====
   The same saved games as each champion's Stats tab (rcs.log, see stats.js), filled by auto-record, by hand (Won/Lost) and by importing
   your past games from the League client. Tap a game to open that champion on its Stats tab. */
let gamesShown = 25, gamesWho = "all"; /* how many rows, and which result: all, w, l */
const dec1 = v => Number.isFinite(v) ? v.toFixed(1) : "–"; /* one decimal every time, so 7.0 lines up with 5.9 in the list */
const LANE_N = { Top: 0, Jungle: 1, Mid: 2, Bot: 3, Support: 4 };
const laneSort = (a, b) => (LANE_N[a.r] ?? 9) - (LANE_N[b.r] ?? 9) || a.n.localeCompare(b.n);
/* no games yet: how to bring them in, in words and buttons (both pages of the Stats tab use it) */
function gamesStart(){
  const host = !!(window.riftHost && window.riftHost.history), live = host && window.RIFT_SHELL && RIFT_SHELL.ref.live.on;
  return { say: host ? `Bring in your last 20 games from the League client, ${live ? "and Auto-record saves every match from now on." : "or turn on Auto-record and Rift saves every match from now on."}` : "The desktop app saves your games by itself. On your computer, open Stats and tap Export my games, send yourself the file and add it here, or log a win or loss on the In game tab.",
    act: host ? `<button class="icon-btn gold" type="button" data-abt="hist">Import recent games</button>${live ? "" : `<button class="icon-btn" type="button" data-abt="liveon">Turn on Auto-record</button>`}<label class="icon-btn sync-file">Add games from a file<input type="file" accept="application/json,.json" data-syncfile></label>` : `<label class="icon-btn gold sync-file">Add games from a file<input type="file" accept="application/json,.json" data-syncfile></label>` };
}
/* your games on another device: one file out, one file in (sync.js does the work; Settings has the same, and a folder that syncs by itself) */
const gamesMove = () => `<section class="gm-move" aria-label="Your games on another device"><div><strong>See these stats on another device</strong><p>Export one file, email it to yourself, then add it in Rift there. The same match never counts twice.</p></div><div class="setrow"><button type="button" class="icon-btn" data-sync="save">Export my games</button><label class="icon-btn sync-file">Add games from a file<input type="file" accept="application/json,.json" data-syncfile></label></div></section>`;
function gamesHTML(){
  const all = glog.filter(g => g && byId[g.me]).map(g => ({ ...g, st: stOf(g) })).sort((a, b) => (Number(b.t) || 0) - (Number(a.t) || 0));
  const host = !!(window.riftHost && window.riftHost.history), start = !all.length && gamesStart();
  if (start) return `<div class="gm-empty">${ICON.trophy}<strong>No games yet</strong><span>${start.say}</span>
    <div class="setrow">${start.act}</div></div>`;
  const l = all.filter(g => gamesWho === "all" || (gamesWho === "w") === !!g.win), last = all.slice(0, 20), w20 = last.filter(g => g.win).length, S = last.filter(g => g.st && !g.st.partial);
  const kda = S.length ? (S.reduce((t, g) => t + g.st.k + g.st.a, 0) / Math.max(1, S.reduce((t, g) => t + g.st.d, 0))) : null;
  const champs = {}; for (const g of all.slice(0, 50)) { const x = champs[g.me] || (champs[g.me] = { n: 0, w: 0 }); x.n++; if (g.win) x.w++; }
  const most = Object.entries(champs).sort((p, q) => q[1].n - p[1].n || q[1].w - p[1].w).slice(0, 5);
  const head = `<div class="gm-sum"><div class="stt"><b>${w20}–${last.length - w20}</b><span>Last ${last.length} game${last.length > 1 ? "s" : ""}</span><small>${Math.round(w20 / last.length * 100)}% wins</small></div>${kda != null ? `<div class="stt"><b>${stF1(kda)}</b><span>KDA</span><small>kills and assists for each death</small></div>` : ""}<div class="stt"><b>${all.length}</b><span>Games saved</span><small>on this ${window.riftHost ? "computer" : "device"}</small></div></div>
    <div class="stform gm-form" aria-label="Your last ${Math.min(10, all.length)} games, newest first">${all.slice(0, 10).map(g => `<span class="${g.win ? "w" : "l"}" title="${esc(byId[g.me].n)}: ${g.win ? "Win" : "Loss"}">${g.win ? "W" : "L"}</span>`).join("")}</div>
    ${most.length > 1 ? `<div class="gm-most"><span class="gm-ml">Most played</span>${most.map(([id, x]) => `<button type="button" class="gm-chip" data-gmchamp="${esc(id)}" title="Open ${esc(byId[id].n)}'s stats">${champPic(byId[id], 24)}<span>${esc(byId[id].n)}</span><small>${x.w}–${x.n - x.w}</small></button>`).join("")}</div>` : ""}`;
  const seg = `<div class="seg gm-seg" role="group" aria-label="Which games">${[["all", "All"], ["w", "Wins"], ["l", "Losses"]].map(([k, t]) => `<button type="button" data-gmwho="${k}" aria-pressed="${gamesWho === k}">${t}</button>`).join("")}</div>`;
  const row = g => { const c = byId[g.me], s = g.st || {}, has = !!g.st && !s.partial, items = (Array.isArray(g.ord) && g.ord.length ? g.ord : Array.isArray(g.it) ? g.it : []).filter(n => typeof n === "string" && A && A.itemMeta[n] && !BOOTSN.test(n)).slice(0, 6), d = new Date(Number(g.t));
    return `<li><button type="button" class="gm-row ${g.win ? "w" : "l"}" data-gmgame="${esc(c.id)}" aria-label="${esc(c.n)}, ${g.win ? "win" : "loss"}${has ? `, ${s.k} ${s.d} ${s.a}` : ""}, ${d.toLocaleDateString()}. Open ${esc(c.n)}'s stats">
      <span class="gm-res">${g.win ? "Win" : "Loss"}</span>${champPic(c, 40)}<span class="gm-who"><b>${esc(c.n)}</b><small>${esc(g.pos || c.r)}${g.opp && byId[g.opp] ? ` · vs ${esc(byId[g.opp].n)}` : ""}${g.imp ? " · imported" : ""}</small></span>
      <span class="gm-kda">${has ? `<b>${s.k}/${s.d}/${s.a}</b><small>${dec1(stKda(s))} KDA</small>` : `<small>Logged by hand</small>`}</span>
      <span class="gm-cs">${has && s.len && Number.isFinite(s.cs) ? `<b>${s.cs}</b><small>${dec1(stPer(s.cs, s.len))} CS/m</small>` : ""}</span>
      <span class="gm-it">${items.map(n => `<span title="${esc(n)}">${itemIco(n, 24)}</span>`).join("")}</span>
      <span class="gm-when"><b>${d.toLocaleDateString(undefined, { month: "short", day: "numeric" })}</b><small>${s.len ? `${Math.max(1, Math.round(s.len / 60))} min` : ""}</small></span></button></li>`; };
  return `${head}${gamesMove()}<div class="gm-bar"><h2 class="gm-h">Recent games</h2>${host ? `<button type="button" class="icon-btn gm-imp" data-abt="hist">Import recent games</button>` : ""}${seg}</div>${l.length ? `<ol class="gm-list">${l.slice(0, gamesShown).map(row).join("")}</ol>` : `<p class="note">No ${gamesWho === "w" ? "wins" : "losses"} saved yet.</p>`}${l.length > gamesShown ? `<button type="button" class="linkbtn gm-more" data-gmmore>Show ${Math.min(25, l.length - gamesShown)} more</button>` : ""}`;
}
function renderGames(){ const s = document.getElementById("gamessec"); if (!s) return; s.hidden = mode !== "games"; REC.page(s, s.hidden); } /* which page it shows, and drawing it, is in records.js */
document.addEventListener("click", e => {
  const t = s => e.target.closest && e.target.closest(s); let x;
  if ((x = t("[data-gmgame],[data-gmchamp]"))) { e.preventDefault(); sheetTab = "stats"; const id = x.dataset.gmgame || x.dataset.gmchamp; if (typeof FX !== "undefined" && FX.open) FX.open(id); else go(id); return; }
  if ((x = t("[data-gmwho]"))) { gamesWho = x.dataset.gmwho; gamesShown = 25; renderGames(); return; }
  if (t("[data-gmmore]")) { gamesShown += 25; renderGames(); return; }
  if ((x = t("[data-mainsview]"))) { e.preventDefault(); view = view === "mains" ? "all" : "mains"; store.set("rcs.view", view); if (mode !== "champ" || current) { current = null; history.replaceState(null, "", location.pathname + location.search); } scrollTo(0, 0); route(); return; }
});
/* ===== One thing for next game =====
   After a game, one thing to try, never a list, a score or a rank. Your newest real game is held up against your own usual: your last 20 games in the
   same lane before it, five at least. The number furthest below your usual is the one to work on. When nothing was, it names what went best instead.
   Before there are five games it gives a gentle first goal and says how many more games make it personal; a game logged by hand has no numbers, so it
   gets one of that champion's lessons. Games against bots and games under 5 minutes (remakes) are left out, a number a game didn't save is never
   counted as 0, and supports are never told to take minions. */
const FOCUS = (() => {
  const NEED = 5, LAST = 20, SHORT = 300, KEY = "rcs.fodone";
  const ICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 21V4M6 5c4-2.500 8 2.500 12 0v8.500c-4 2.500-8-2.500-12 0"/></svg>';
  const real = g => { if (!g || g.bot || !byId[g.me]) return false; const s = stOf(g); return !(s && s.len != null && s.len < SHORT); }, laneOf = g => SLOTS.includes(g.pos) ? g.pos : byId[g.me].r, tOf = g => Number(g.t) || 0;
  const n0 = v => Math.round(v).toLocaleString(), pc = v => `${Math.round(v * 100)}%`, some = (n, w) => `${n0(n)} ${w}${Math.round(n) === 1 ? "" : "s"}`;
  /* the numbers of one game that can be compared, made fair for its length. League gives 0 for a number that's missing, so 0 minions or 0 vision is no number */
  function nums(g){
    const s = stOf(g), r = { m: s && s.len ? s.len / 60 : 0 }; if (!s) return r; const ok = !s.partial && r.m > 0, N = stNums({ ...g, st: s }), v = s.vis || s.w;
    if (ok) r.d = s.d / r.m * 10; if (r.m && s.cs) r.cs = s.cs / r.m; if (r.m && v) r.vis = v / r.m;
    if (ok && s.tk >= 5) r.kp = Math.min(1, (s.k + s.a) / s.tk); if (N.first >= 60 && N.first <= 5400) r.first = N.first;
    return r;
  }
  const count = (k, v, m) => k === "d" ? v * m / 10 : k === "cs" || k === "vis" ? v * m : v; /* back to what you saw on the scoreboard, for a game this long */
  /* most important first, which also settles a tie. low: less is better. fl: the smallest usual spread. gap: a smaller difference on the scoreboard isn't worth a word */
  const DEF = {
    d: { low: 1, fl: .6, gap: 2, to: "learn", say: "When two or more enemies are missing from the map, step back toward your tower.", why: (v, u) => `You had ${some(v, "death")}. In a game this long you usually have about ${n0(u)}.`, up: "You stayed alive better than usual." },
    cs: { fl: .6, gap: 10, to: "learn", say: "Wait until a minion is almost dead, then hit it once.", jg: "Take the camps next to you before you walk to a fight.", why: (v, u, l) => `You took ${n0(v)} ${l === "Jungle" ? "minions and monsters" : "minions"}. In a game this long you usually take about ${n0(u)}, and each one pays gold.`, up: "You farmed better than usual." },
    kp: { fl: .08, gap: .1, to: "learn", say: "When a teammate near you starts a fight, land one hit or slow in it.", why: (v, u) => `You helped with ${pc(v)} of your team's kills, and you usually help with about ${pc(u)}.`, up: "You helped your team more than usual." },
    first: { low: 1, fl: 45, gap: 60, to: "build", say: "Take the minions at your tower before you walk to a fight.", jg: "Take the camps next to you before you walk to a fight.", why: (v, u) => `Your first item was done at ${stLen(v)}, and it's usually done by ${stLen(u)}. Steady gold brings it sooner.`, up: "Your first item was done sooner than usual." },
    vis: { fl: .15, gap: 4, to: "learn", say: "Place your free ward every time it's ready.", why: (v, u) => `Your vision score was ${n0(v)}, and in a game this long it's usually about ${n0(u)}. Wards show you who's coming.`, up: "You showed your team more of the map than usual." } };
  /* a gentle first goal, from this game alone */
  function first(g, N, lane, left){
    const s = stOf(g), on = lane === "Jungle" ? "jungle" : lane, more = left > 0 ? `After ${left} more ${on} game${left > 1 ? "s" : ""}, this compares you with your own usual.` : `From your next ${on} game, this compares you with your own usual.`;
    const o = N.d != null && s.d >= 6 ? { k: "d", say: "Try for one death fewer next game.", why: `You had ${some(s.d, "death")}. Every one you save is more time to earn gold.` }
      : lane === "Support" ? { k: "vis", say: "Buy a Control Ward every time you go back to base.", why: "It shows your team who's coming before the fight starts." }
      : lane === "Jungle" ? { k: "cs", say: DEF.cs.jg, why: "Camps always pay gold, and a fight only might." }
      : { k: "cs", say: "Try for ten more minions next game.", why: `${s && s.cs ? `You took ${n0(s.cs)}, and every` : "Every"} one is gold toward your next item.` };
    return { kind: "goal", to: "learn", more, ...o };
  }
  /* no numbers (logged by hand): the next lesson for this champion that isn't marked as learned */
  function lesson(g){ const c = byId[g.me], L = lsnOf(c), p = L && ["e", "m", "l"].find(k => Array.isArray(L[k]) && !learned[`${c.id}:${k}`]); return p ? { kind: "lesson", k: "lesson", to: "learn", say: /[.!?]$/.test(L[p][0]) ? L[p][0] : L[p][0] + ".", why: String(L[p][1]).split(/(?<=[.!?])\s/)[0] } : null; }
  /* Swiftplay starts with more gold and levels, so its games are compared with Swiftplay games only (a match's key ends in |MODE@time) */
  const modeIn = g => String(g.lk || "").split("@")[0].split("|")[1] || "";
  /* the one thing for this game: { kind: work | best | steady | goal | lesson, k, say, why, more, to }, or null when the game doesn't count */
  function of(g){
    if (!real(g)) return null; const lane = laneOf(g), N = nums(g), has = o => Object.keys(DEF).some(k => Number.isFinite(o[k]));
    if (!has(N)) return lesson(g);
    const past = glog.filter(x => x !== g && tOf(x) < tOf(g) && real(x) && laneOf(x) === lane && (!modeIn(x) || !modeIn(g) || modeIn(x) === modeIn(g))).sort((a, b) => tOf(b) - tOf(a)).map(nums).filter(has).slice(0, LAST); if (past.length < NEED) return first(g, N, lane, NEED - past.length - 1);
    let bad = null, good = null;
    for (const [k, d] of Object.entries(DEF)) {
      if ((k === "cs" || k === "first") && lane === "Support" || !Number.isFinite(N[k])) continue; /* supports leave the minions and buy their items later */ const v = past.map(x => x[k]).filter(Number.isFinite); if (v.length < NEED) continue;
      const u = v.reduce((t, x) => t + x, 0) / v.length, sd = Math.sqrt(v.reduce((t, x) => t + (x - u) ** 2, 0) / v.length), z = (N[k] - u) / Math.max(sd, u * .15, d.fl) * (d.low ? 1 : -1), a = count(k, N[k], N.m), b = count(k, u, N.m), far = Math.abs(a - b) >= d.gap, x = { k, a, b, z: Math.abs(z) };
      if (z >= .5 && far && (k !== "d" || a >= 4)) { if (!bad || x.z > bad.z + .1) bad = x; } else if (z < 0 && far && (!good || x.z > good.z + .1)) good = x; } /* within a tenth is a tie, and the more important one stays */
    if (bad) { const d = DEF[bad.k]; return { kind: "work", k: bad.k, to: d.to, say: lane === "Jungle" && d.jg || d.say, why: d.why(bad.a, bad.b, lane) }; }
    if (good) { const d = DEF[good.k]; return { kind: "best", k: good.k, say: d.up, why: d.why(good.a, good.b, lane) }; }
    return { kind: "steady", k: "steady", say: "A steady game, right around your usual.", why: "Nothing was far from your usual, so play the next one the same way." };
  }
  const newest = id => glog.filter(g => real(g) && (!id || g.me === id)).sort((a, b) => tOf(b) - tOf(a))[0] || null, idOf = g => gameIds(g)[0] || "", done = () => store.get(KEY, []).filter(x => typeof x === "string");
  /* one look in all three places: what to do, then why. row: the slim one on the Stats page, which can be put away until the next game */
  function html(g, kind = ""){
    const o = g && of(g); if (!o) return ""; const c = byId[g.me], good = o.kind === "best" || o.kind === "steady", head = o.kind === "best" ? "What went best" : o.kind === "steady" ? "Your last game" : o.kind === "goal" ? "A first goal" : "One thing for next game";
    return `<section class="fo${good ? " good" : ""}${kind ? " " + kind : ""}" aria-label="${head}" data-fok="${o.kind}:${o.k}"><span class="fo-i" aria-hidden="true">${good ? ICON.check : ICO}</span><div class="fo-t"><small>${head}${kind === "row" ? ` <span>${esc(c.n)}, ${g.win ? "win" : "loss"}</span>` : ""}</small><b>${esc(o.say)}</b><p>${esc(o.why)}${o.more ? ` <span>${esc(o.more)}</span>` : ""}</p>${o.to ? `<button type="button" class="fo-go" data-fogo="${o.to}" data-foc="${esc(c.id)}" data-foo="${esc(g.opp && byId[g.opp] ? g.opp : "")}">${esc(c.n)}'s ${o.to === "build" ? "build" : "lessons"}<i aria-hidden="true"></i></button>` : ""}</div>${kind === "row" ? `<button type="button" class="fo-x" data-fox="${esc(idOf(g))}" aria-label="Hide this until your next game" title="Hide until your next game">${ICON.x}</button>` : ""}</section>`;
  }
  const row = () => { const g = newest(); return g && !done().includes(idOf(g)) ? html(g, "row") : ""; };
  document.addEventListener("click", e => {
    const t = q => e.target.closest && e.target.closest(q); let x;
    if ((x = t("[data-fox]"))) { store.set(KEY, [x.dataset.fox, ...done()].slice(0, 10)); const s = x.closest(".fo"); if (s) s.remove(); renderGames(); const n = document.querySelector('[data-rkview="records"]'); if (n) n.focus({ preventScroll: true }); return; }
    if (!(x = t("[data-fogo]")) || !byId[x.dataset.foc]) return; const id = x.dataset.foc, to = x.dataset.fogo; sheetTab = to; if (to === "learn" && byId[x.dataset.foo]) lsnVs[id] = x.dataset.foo; /* the lane lessons open on who you just played */
    if (mode === "champ" && current === id) { renderPanel(); FX.tabIn(1); } else FX.open(id);
    const t0 = Date.now(), look = () => { const d = mode === "champ" && current === id && document.querySelector(to === "learn" ? "#panel .lsec" : "#panel .stabs"); if (d) d.scrollIntoView({ block: to === "learn" ? "center" : "nearest" }); else if (Date.now() - t0 < 2500) setTimeout(look, 150); }; setTimeout(look, 450); /* the page is built behind the entrance, so wait for it */
  });
  return { of, html, row, newest };
})();
/* ===== Records: the Stats tab's first page =====
   One idea: your champions race each other. Twelve banners hang on a wall, each one a record ("Heavy Hitter: most damage dealt"), and each
   is held by the one champion of yours that leads it, with the closest chaser written underneath. The same wall has three boards: everything
   added up, the best single game, and a usual game. The second page inside the tab is the list of recent games (games.js).
   Rules that keep it fair:
   - only numbers a game really saved count. A game that lacks a number is left out of that record, never counted as 0;
   - games against bots and games under 5 minutes (remakes) don't count at all. Games logged by hand count for wins only;
   - Per game needs 3 games with that number on a champion (5 for wins), so one lucky game can't lead it;
   - on a tie, the champion that got there first keeps the banner until it's beaten.
   Everything is worked out on this device from the saved games (rcs.log), once, and kept until those games change. */
const REC = (() => {
  const MIN = 3, MINW = 5, SHORT = 300, KEY = "rcs.rk";
  const sv = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const CROWN = sv('<path d="M3.500 8.500 8 12l4-7 4 7 4.500-3.500L19 18.500H5z"/>'), FLAG = ICON.flag;

  /* ----- the records. c: the banner's cloth. u: what the number is on each board. of: the number from one game's saved stats, null when the game didn't save it (League's end
     screen gives 0 for a number that's missing, so a 0 that can't be real, like no damage or no gold, counts as missing too) ----- */
  const DEF = {
    dmg: { n: "Heavy Hitter", c: "#6B1426", ic: sv('<path d="m12 2.500 2.200 5.300L19.500 5.500l-2.300 5.300 4.300 2.200-4.600 2 1.600 5-4.500-2.200L12 21.500l-2-3.700L5.500 20l1.600-5-4.600-2 4.300-2.200L4.500 5.500l5.300 2.300z"/>'), u: ["damage dealt", "damage in one game", "damage a game"], of: s => s.dmg || null,
      what: "Damage you did to enemy champions. Hitting minions, monsters and towers doesn't count here.", how: "Keep attacking. In a team fight, hit the closest enemy you can reach safely instead of chasing the one at the back." },
    k: { n: "Finisher", c: "#4A1A4F", ic: sv('<path d="M5 11a7 7 0 0 1 14 0c0 2.300-1 3.900-2.500 5v3.500h-9V16C6 14.900 5 13.300 5 11z"/><circle cx="9.300" cy="11.300" r="1.300"/><circle cx="14.700" cy="11.300" r="1.300"/><path d="M10.500 19.500V17M13.500 19.500V17"/>'), u: ["kills", "kills in one game", "kills a game"], of: s => s.k,
      what: "Kills: you landed the last hit on an enemy champion.", how: "Save one ability for the end of the fight. Enemies running away with a little health left are the easiest kills there are." },
    cs: { n: "Minion Menace", c: "#38461A", ic: sv('<path d="M12 2.800c-4.200 0-7 3.600-7 8.200v2.500h14V11c0-4.600-2.800-8.200-7-8.200z"/><path d="M8.500 13.500V10a3.500 3.500 0 0 1 7 0v3.500M7 13.500V19h10v-5.500M9.500 19v2.200M14.500 19v2.200"/>'), u: ["minions taken", "minions in one game", "minions a game"], of: s => s.cs,
      what: "Minions and monsters you got the last hit on. Players call it CS. Each one pays you gold.", how: "Wait until a minion is almost dead, then hit it once. The Practice Tool is a calm place to get the timing." },
    gold: { n: "Moneybags", c: "#5A3E0C", ic: sv('<ellipse cx="12" cy="6.500" rx="7" ry="3"/><path d="M5 6.500V12c0 1.700 3.100 3 7 3s7-1.300 7-3V6.500M5 12v5.500c0 1.700 3.100 3 7 3s7-1.300 7-3V12"/>'), u: ["gold earned", "gold in one game", "gold a game"], of: s => s.gold || null,
      what: "Gold you earned from minions, kills, towers and simply being in the game.", how: "Take the minions at your tower before you walk to a fight. They pay every time, and a fight only might." },
    a: { n: "Wingman", c: "#1B3D78", ic: sv('<path d="M3 5c6.500 0 12 1.500 18-.500-.700 3.300-2.800 5.300-6 5.800 1 .400 2 .400 3 .200-1 2.600-3.300 4-6 4 .700.500 1.400.700 2.200.700C12.800 17.800 10 19 7.500 18.300 4.300 17.400 3 12 3 5z"/>'), u: ["assists", "assists in one game", "assists a game"], of: s => s.a,
      what: "Assists: a teammate got the kill and you helped.", how: "Hit or slow the enemy your teammate is fighting, even once. If they go down soon after, you get an assist." },
    heal: { n: "Field Medic", c: "#0F5242", ic: sv('<path d="M9 3.500h6V9h5.500v6H15v5.500H9V15H3.500V9H9z"/>'), u: ["healing done", "healing in one game", "healing a game"], of: s => s.heal,
      what: "Health you gave back, to yourself and to your team. Life steal counts too.", how: "Life steal and healing abilities add up with every hit, so keep attacking whenever it's safe." },
    mit: { n: "Brick Wall", c: "#5A2E1E", ic: sv('<path d="M3.500 5h17v14h-17zM3.500 9.700h17M3.500 14.300h17M9 5v4.700M15 5v4.700M6.500 9.700v4.600M12 9.700v4.600M17.500 9.700v4.600M9 14.300V19M15 14.300V19"/>'), u: ["damage blocked", "blocked in one game", "blocked a game"], of: s => s.mit || null,
      what: "Damage your armor, magic resist and shields kept off you.", how: "Armor stops attack damage and magic resist stops magic damage. Buy the one their strongest champion makes you need." },
    vis: { n: "Night Light", c: "#4C4714", ic: sv('<path d="M9 17.500h6M9.800 20.800h4.400M12 3a6 6 0 0 0-3.700 10.700c.600.500.900 1.200.900 2v1.800h5.600v-1.800c0-.800.300-1.500.900-2A6 6 0 0 0 12 3z"/>'), u: ["vision score", "vision in one game", "vision score a game"], of: s => s.vis > 0 ? s.vis : s.w > 0 ? s.w : s.vis ?? s.w,
      what: "Vision score: it goes up for wards you place and enemy wards you clear.", how: "Place your free ward whenever it's ready, and buy a Control Ward when you go back to base." },
    unt: { n: "Untouchable", c: "#0D4A5C", ic: sv('<path d="M12 20.500S3.500 15.300 3.500 9.300A4.600 4.600 0 0 1 12 6.800a4.600 4.600 0 0 1 8.500 2.500c0 6-8.500 11.200-8.500 11.200z"/><path d="m8.800 11.500 2.300 2.300 4.200-4.300"/>'), u: ["games without dying", "kills and assists, no deaths", "deaths a game"],
      what: ["Games you finished without dying once.", "Your biggest game without dying once: kills and assists together.", "How often you die in a usual game. Lower is better, so the lowest number leads."], how: "Count the enemies you can see on the map. If two or more are missing, step back toward your tower." },
    wins: { n: "Lucky Charm", c: "#17512F", ic: sv('<circle cx="8.600" cy="7.800" r="3.300"/><circle cx="15.400" cy="7.800" r="3.300"/><circle cx="8.600" cy="14.500" r="3.300"/><circle cx="15.400" cy="14.500" r="3.300"/><path d="M12 11.200c.300 4.300 1.300 7.300 3.800 10"/>'), u: ["games won", "wins in a row", "of games won"],
      what: ["Games you won.", "Most wins in a row on one champion. Games on your other champions don't break the run.", "How many of your games on a champion you won."], how: "Pick one or two champions and stay with them. Knowing what yours can do wins more fights than a new pick every game." },
    dr: { n: "Dragon Slayer", c: "#6E2A0A", ic: sv('<path d="M12 21.500c-4 0-6.500-2.600-6.500-6.200 0-3 2-4.600 3.200-6.800.800 1 1.300 2 1.500 3 1.300-2 2.300-5.500 1.300-9 4 2 7 6.500 7 11.800 0 4.600-2.700 7.200-6.500 7.200z"/>'), u: ["dragons taken", "dragons in one game", "dragons a game"], of: s => s.dr,
      what: "Dragons you landed the last hit on.", how: "After you win a fight on the bottom half of the map, take the dragon together before anyone goes back to base.", miss: "Land the last hit on a dragon" },
    cc: { n: "Freeze Tag", c: "#175274", ic: sv('<path d="M12 2.500v19M3.800 7.200l16.400 9.600M20.200 7.200 3.800 16.800M9.500 4 12 6.500 14.500 4M9.500 20l2.500-2.500 2.500 2.500"/>'), u: ["holding enemies still", "holding enemies still", "holding enemies a game"], of: s => s.cc,
      what: "Time enemies spent stunned, rooted, slowed or knocked up because of you.", how: "Use your stun or slow on whoever is running at you first. It counts, and it keeps you alive." },
    mk: { n: "Chain Reaction", c: "#40287A", ic: sv('<path d="M13 2.500 5 13.500h6l-1 8 8-11h-6z"/>'), u: ["", "in one quick streak", ""], of: s => s.mk == null ? null : Math.floor(s.mk),
      what: "Kills right after each other. Two is a double kill, three a triple, four a quadra and five a penta.", how: "After your first kill in a fight, turn to the next closest enemy straight away while your team is still there.", miss: "Get a double kill" },
    obj: { n: "Wrecking Ball", c: "#3D4250", ic: sv('<path d="M7 21V10.500h10V21M5.500 10.500V5h3v2h2V5h3v2h2V5h3v5.500zM10.500 21v-4.500h3V21"/>'), u: ["to towers and dragons", "to towers and dragons", "to towers and dragons"], of: s => s.obj,
      what: "Damage to towers, dragons, Baron Nashor and the other big targets on the map.", how: "When you win a fight, hit the nearest tower with your team instead of chasing whoever got away." },
    share: { n: "Backpack", c: "#64234A", ic: sv('<path d="M6 20.500V11a6 6 0 0 1 12 0v9.500zM9.500 5.500V4a2.500 2.500 0 0 1 5 0v1.500M8.500 20.500V15h7v5.500M8.500 17.500h7M10 10.500h4"/>'), u: ["", "of your team's damage", "of your team's damage"], of: s => s.share || null,
      what: "Your part of all the damage your team did to champions: who carried the team on their back. An even split is 20% each.", how: "Stay alive in team fights. The longer you stand, the bigger your part gets." },
  };
  const NUM = Object.keys(DEF).filter(k => DEF[k].of);
  /* the three boards, twelve banners each: 12 fills every row at 2, 3, 4 and 6 across */
  const BOARDS = ["all", "best", "avg"], BN = { all: "All-time", best: "Best game", avg: "Per game" };
  const SAY = { all: "Every game you've played, added up.", best: "The most in one single game.", avg: `What a usual game looks like. A champion needs ${MIN} games to count.` };
  const SHOW = { all: ["dmg", "k", "cs", "gold", "unt", "wins", "a", "heal", "vis", "mit", "dr", "cc"], best: ["dmg", "k", "mk", "cs", "gold", "unt", "wins", "a", "heal", "vis", "obj", "mit"], avg: ["dmg", "k", "share", "cs", "gold", "unt", "wins", "a", "heal", "vis", "obj", "mit"] };
  const bi = b => BOARDS.indexOf(b), what = (k, b) => Array.isArray(DEF[k].what) ? DEF[k].what[bi(b)] : DEF[k].what, need = k => k === "wins" ? MINW : MIN;

  /* ----- numbers, written the same way everywhere ----- */
  const full = v => Math.round(v).toLocaleString(), one = v => (Math.round(v * 10) / 10).toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const big = v => v < 1e6 ? full(v) : `${(Math.round(v / (v < 1e7 ? 1e4 : 1e5)) / (v < 1e7 ? 100 : 10)).toLocaleString(undefined, { minimumFractionDigits: v < 1e7 ? 2 : 1 })}M`;
  const secs = v => { v = Math.round(v); return v < 60 ? `${v}s` : v < 3600 ? `${Math.floor(v / 60)}m ${String(v % 60).padStart(2, "0")}s` : `${Math.floor(v / 3600)}h ${String(Math.floor(v % 3600 / 60)).padStart(2, "0")}m`; };
  const kindOf = (k, b) => k === "mk" ? "mk" : k === "share" || k === "wins" && b === "avg" ? "pct" : k === "cc" ? "sec" : b === "avg" ? "avg" : "int";
  const SHOWN = { mk: v => v >= 2 ? STMK[Math.min(5, v)] : full(v), pct: v => `${Math.round(v)}%`, sec: secs, avg: v => v < 100 ? one(v) : big(v), int: big };
  const fmt = (k, b, v) => SHOWN[kindOf(k, b)](v);
  /* the words after the number: "1 game without dying", "2 games without dying" */
  const single = (v, w) => v === 1 ? w.replace(/^(kill|assist|minion|dragon|game|win)s(?! and)/, "$1") : w, unit = (k, b, v) => kindOf(k, b) === "int" ? single(v, DEF[k].u[bi(b)]) : DEF[k].u[bi(b)];
  /* the value as it's shown, so "12.4 against 12.4" is a tie on screen too and differences always add up */
  const seenV = (k, b, v) => kindOf(k, b) === "avg" && v < 100 ? Math.round(v * 10) / 10 : Math.round(v);
  const many = (n, w) => `${full(n)} ${w}${n === 1 ? "" : "s"}`, day = t => new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric", ...(new Date(t).getFullYear() === new Date().getFullYear() ? {} : { year: "numeric" }) });
  const kda = s => `${s.k}/${s.d}/${s.a}`;

  /* ----- everything about the saved games, in one pass, oldest first. Kept until the saved games change. check() compares a quick fingerprint
     of them; everything that can be the first to run (drawing, a tap, the champion page) calls it once, and the rest just uses what's there ----- */
  const mark = () => { let h = CHAMPS.length * 131 + glog.length; for (const g of glog) { if (!g) continue; let x = (Number(g.t) || 0) + (g.win ? 1 : 0) + (g.bot ? 2 : 0) + String(g.me).length * 7; const s = g.st; if (s) for (const k in s) x = x * 1.0009765625 + (Number(s[k]) || 0); h = (h * 31 + x) % 4398046511093; } return h; };
  let M = null, Mk = NaN, builds = 0;
  const model = () => M || check();
  function check(){
    const k = mark(); if (M && Object.is(k, Mk)) return M; Mk = k; builds++;
    const P = Object.create(null), m = { P, n: 0, w: 0, bots: 0, short: 0, hand: 0, last: 0, sum: Object.create(null), clean: 0, mk: 0, ranks: Object.create(null) };
    const L = glog.filter(g => g && typeof g.me === "string" && byId[g.me]).map(g => ({ g, s: stOf(g), t: Number(g.t) || 0 })).sort((a, b) => a.t - b.t);
    for (const { g, s, t } of L) {
      if (g.bot) { m.bots++; continue; } if (s && s.len != null && s.len < SHORT) { m.short++; continue; }
      const p = P[g.me] || (P[g.me] = { id: g.me, n: 0, w: 0, len: 0, last: 0, sum: Object.create(null), cnt: Object.create(null), at: Object.create(null), best: Object.create(null), clean: 0, run: 0 });
      p.n++; m.n++; p.last = m.last = t; if (g.win) { p.w++; m.w++; p.wAt = t; p.run++; if (!p.runB || p.run > p.runB.v) p.runB = { v: p.run, g, t }; } else p.run = 0;
      if (!s) { m.hand++; continue; }
      if (s.len) p.len += s.len;
      for (const k of NUM) {
        if (s.partial && (k === "k" || k === "a")) continue; const v = DEF[k].of(s); if (v == null) continue;
        p.sum[k] = (p.sum[k] || 0) + v; p.cnt[k] = (p.cnt[k] || 0) + 1; m.sum[k] = (m.sum[k] || 0) + v; if (v > 0) { p.at[k] = t; if (!p.best[k] || v > p.best[k].v) p.best[k] = { v, g, t, s }; }
      }
      if (!s.partial) { p.sum.d = (p.sum.d || 0) + s.d; p.cnt.d = (p.cnt.d || 0) + 1; if (s.mk > m.mk) m.mk = Math.floor(s.mk);
        if (s.d === 0) { p.clean++; m.clean++; p.cleanAt = t; const v = s.k + s.a; if (v > 0 && (!p.cleanB || v > p.cleanB.v)) p.cleanB = { v, g, t, s }; } }
    }
    m.ids = Object.keys(P);
    return M = m;
  }
  /* one record on one board: every champion that has it, best first. { id, v, t (when it got there), n (games it's based on), g (the game) } */
  function rank(k, b){
    const m = model(), key = b + k; if (m.ranks[key]) return m.ranks[key]; const l = [];
    for (const id of m.ids) { const p = m.P[id]; let x = null;
      if (k === "unt") x = b === "all" ? p.clean && { v: p.clean, t: p.cleanAt, n: p.cnt.d } : b === "best" ? p.cleanB && { ...p.cleanB, n: 1 } : p.cnt.d >= MIN && { v: p.sum.d / p.cnt.d, t: p.last, n: p.cnt.d };
      else if (k === "wins") x = b === "all" ? p.w && { v: p.w, t: p.wAt, n: p.n } : b === "best" ? p.runB && p.runB.v > 1 && { v: p.runB.v, t: p.runB.t, n: p.runB.v } : p.n >= MINW && p.w && { v: p.w / p.n * 100, t: p.last, n: p.n };
      else if (b === "best") x = p.best[k] && (k !== "mk" || p.best[k].v > 1) && { ...p.best[k], n: 1 };
      else if (p.sum[k] > 0 && (b === "all" || p.cnt[k] >= MIN)) x = { v: b === "all" ? p.sum[k] : p.sum[k] / p.cnt[k], t: p.at[k], n: p.cnt[k] };
      if (x) l.push({ id, ...x }); }
    const low = k === "unt" && b === "avg" ? 1 : -1; /* deaths a game: the lowest leads */
    l.sort((x, y) => low * (x.v - y.v) || (b === "avg" ? y.n - x.n : x.t - y.t) || byId[x.id].n.localeCompare(byId[y.id].n));
    return m.ranks[key] = l;
  }
  const lead = (k, b) => rank(k, b)[0] || null;
  /* how many banners each champion holds: { id: { all, best, avg, sum } } */
  function held(){ const m = model(); if (m.held) return m.held; const h = Object.create(null); for (const id of m.ids) h[id] = { all: [], best: [], avg: [], sum: 0 }; for (const b of BOARDS) for (const k of SHOW[b]) { const x = lead(k, b); if (x) { h[x.id][b].push(k); h[x.id].sum++; } } return m.held = h; }
  /* your signature champion: holds the most banners, counting all three boards; on a tie, the one you play more, then the one you played last */
  const byHeld = l => { const h = held(), P = model().P; return [...l].sort((x, y) => h[y].sum - h[x].sum || P[y].n - P[x].n || P[y].last - P[x].last); };
  /* the chaser line under a banner, and how close it is (0 to 1): from .9 the line lights up */
  function chase(k, b){
    const [a, z] = rank(k, b); if (!a) return { say: "", at: 0 }; if (!z) return { say: "No challenger yet", at: 0 };
    const n = byId[z.id].n, va = seenV(k, b, a.v), vz = seenV(k, b, z.v), kd = kindOf(k, b), low = k === "unt" && b === "avg", at = low ? (z.v ? a.v / z.v : 1) : z.v / a.v;
    return { at, say: va === vz ? (a.v === z.v ? `Tied with ${n}` : `Neck and neck with ${n}`) : kd === "mk" ? `${n} has a ${STMK[z.v].toLowerCase()}` : kd === "pct" ? `${n} has ${fmt(k, b, z.v)}` : `${n} is ${kd === "avg" ? (Math.abs(va - vz) < 100 ? (va < 100 ? one(Math.abs(va - vz)) : full(Math.abs(va - vz))) : big(Math.abs(va - vz))) : fmt(k, b, Math.abs(va - vz))} behind` };
  }
  /* the all-time record this champion could take soonest, at the pace of its own usual game */
  function reach(id){
    const p = model().P[id]; let r = null; if (!p) return null;
    for (const k of SHOW.all) { const a = lead(k, "all"); if (!a || a.id === id) continue; const mine = k === "unt" ? p.clean : k === "wins" ? p.w : p.sum[k] || 0, n = k === "unt" ? p.cnt.d : k === "wins" ? p.n : p.cnt[k], pace = n ? mine / n : 0; if (!(pace > 0)) continue;
      const gap = a.v - mine, games = Math.max(1, Math.ceil((gap + (kindOf(k, "all") === "int" ? 1 : .5)) / pace)); if (!r || games < r.games) r = { k, gap, games, to: a.id, at: mine / a.v }; }
    return r;
  }
  const GAP = { dmg: "damage", k: "kills", cs: "minions", gold: "gold", unt: "games without dying", wins: "wins", a: "assists", heal: "healing", vis: "vision score", mit: "blocked damage", dr: "dragons", cc: "" };
  const reachSay = r => `${r.gap > 0 ? `${fmt(r.k, "all", r.gap)} ${single(r.gap, GAP[r.k])}`.trim() + ` behind ${byId[r.to].n}` : `Level with ${byId[r.to].n}`}. ${r.games > 60 ? "A long race, but every game counts." : `About ${many(r.games, "more game")} like your usual one.`}`;

  /* ----- milestones: one ladder for all your champions together ----- */
  const MS = [["games", "Games played", FLAG, [1, 3, 10, 25, 50, 100, 250, 500, 1000], m => m.n], ["wins", "Games won", DEF.wins.ic, [1, 5, 10, 25, 50, 100, 250, 500], m => m.w], ["champs", "Champions played", sv('<rect x="4" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1.500"/>'), [2, 3, 5, 10, 20, 40, 80, 150], m => m.ids.length],
    ["dmg", "Damage dealt", DEF.dmg.ic, [5e4, 1e5, 2.5e5, 5e5, 1e6, 2.5e6, 5e6, 1e7, 2.5e7, 5e7], m => m.sum.dmg || 0], ["take", "Kills and assists", DEF.k.ic, [10, 50, 100, 250, 500, 1000, 2500, 5000, 1e4, 2.5e4], m => (m.sum.k || 0) + (m.sum.a || 0)],
    ["cs", "Minions taken", DEF.cs.ic, [100, 500, 1000, 2500, 5000, 1e4, 2.5e4, 5e4, 1e5, 2.5e5], m => m.sum.cs || 0], ["clean", "Games without dying", DEF.unt.ic, [1, 3, 5, 10, 25, 50, 100], m => m.clean], ["mk", "Biggest multikill", DEF.mk.ic, [2, 3, 4, 5], m => m.mk]];
  const step = v => v >= 1e6 ? `${v / 1e6} million` : full(v);
  function miles(){ const m = model(); return m.miles || (m.miles = MS.map(([k, n, ic, T, f]) => { const v = f(m), got = T.filter(t => v >= t).length, to = T[got]; return { k, n, ic, v, got, to, top: T[got - 1], at: to ? v / to : 1,
    say: k === "mk" ? (to ? (v > 1 ? `${STMK[v]} so far. Next: ${STMK[to].toLowerCase()}` : "Next: double kill") : "Penta kill done") : to ? `${v >= 1e6 ? big(v) : full(v)} of ${step(to)}` : `${big(v)}, every step done` }; })); }
  const nextUp = () => miles().filter(x => x.to).map((x, i) => ({ ...x, i })).sort((a, b) => b.at - a.at || a.i - b.i).slice(0, 3);

  /* ----- since last time: what changed since you last looked at this page ----- */
  const snap = () => { const o = { v: 1, n: model().n, t: model().last, r: {}, m: {} }; for (const b of BOARDS) { const x = o.r[b] = {}; for (const k of SHOW[b]) { const a = lead(k, b); if (a) x[k] = [a.id, Math.round(a.v * 100) / 100]; } } for (const x of miles()) o.m[x.k] = x.got; return o; };
  function changed(){
    const was = store.get(KEY, null), m = model(); if (!was || typeof was !== "object" || was.v !== 1 || !was.r || typeof was.r !== "object" || !(Number(was.n) > 0) || m.n <= was.n && !(m.last > Number(was.t))) return []; /* games deleted, or nothing new. A full log keeps its length, so a newer game counts too */
    const out = [], own = (o, k) => o && typeof o === "object" && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined;
    for (const b of BOARDS) for (const k of SHOW[b]) { const a = lead(k, b), o = own(own(was.r, b), k); if (!a) continue; const id = Array.isArray(o) && typeof o[0] === "string" && has(byId, o[0]) ? o[0] : null;
      if (id && id !== a.id) out.push({ p: b === "avg" ? 3 : 0, b, k, id: a.id, from: id }); else if (!id && b !== "avg") out.push({ p: 2, b, k, id: a.id });
      else if (id && b === "best" && Number(o[1]) > 0 && a.v > Number(o[1]) + .01) out.push({ p: 1, b, k, id: a.id, old: Number(o[1]) }); }
    for (const x of miles()) if (x.top && x.got > (Number(own(was.m, x.k)) || 0)) out.push({ p: 2.5, ms: x });
    return out.sort((a, b) => a.p - b.p);
  }
  const newsSay = x => x.ms ? `Milestone: <b>${esc(x.ms.k === "mk" ? STMK[x.ms.top].toLowerCase() : `${step(x.ms.top)} ${x.ms.n.toLowerCase()}`)}</b>` : x.from ? `<b>${esc(byId[x.id].n)}</b> took ${DEF[x.k].n} from ${esc(byId[x.from].n)}` : x.old ? `New best for <b>${esc(byId[x.id].n)}</b>: ${esc(fmt(x.k, x.b, lead(x.k, x.b).v))} ${esc(x.k === "mk" ? "" : DEF[x.k].u[1])}` : `<b>${esc(byId[x.id].n)}</b> is the first to hold ${DEF[x.k].n}`;

  /* ===== what's on the page ===== */
  let view = "records", board = "all", allCh = false, allMs = false, news = [], newsAt = NaN;
  /* champion art: the same wide picture the champion's entrance uses, loaded only when it's about to be seen. If it can't load, the portrait takes its place */
  const artAt = id => !(A && A.splashSet && A.splashSet.has(id)) ? "" : OFF ? OFF.files[`cine/${id}.webp`] || OFF.files[`splash/${id}.webp`] || "" : `assets/cine/${encodeURIComponent(id)}.webp`;
  const art = (id, lazy = true) => artAt(id) ? `<img class="rk-img" src="${artAt(id)}" alt="" decoding="async"${lazy ? ' loading="lazy"' : ""} data-rkart="${esc(id)}">` : `<span class="rk-noart">${champPic(byId[id], 84)}</span>`;
  const roleC = id => `var(--r-${byId[id].r})`;
  const num = (k, b, v) => `<b class="rkb-v" data-rkn="${v}" data-rkk="${k}" data-rkb="${b}">${esc(fmt(k, b, v))}</b>`;
  /* a banner that's held. A champion that holds several is framed differently each time (mirrored, closer), so the wall never looks like copies */
  function banner(k, b, again){
    const a = lead(k, b), c = byId[a.id], ch = chase(k, b), d = DEF[k], u = unit(k, b, a.v), nw = news.find(x => x.k === k && x.b === b && !x.ms);
    return `<li class="rkb${nw ? " new" : ""}" data-rk="${k}" style="--rc:${roleC(a.id)};--ck:${d.c}"><div class="rkb-w"><button type="button" class="rkb-c" data-rkrec="${k}" aria-label="${esc(`${d.n}: ${c.n}, ${fmt(k, b, a.v)} ${u}. ${ch.say}. See the race`)}"><span class="rkb-l"><span class="rkb-i v${[0, 3, 1, 2][again % 4]}">${art(a.id)}<span class="rkb-e">${d.ic}</span>${nw ? `<em>New</em>` : ""}<span class="rkb-x"><span class="rkb-t">${d.n}</span>${num(k, b, a.v)}<span class="rkb-u">${esc(u)}</span></span></span></span></button></div>
      <button type="button" class="rkb-who" data-gmchamp="${esc(a.id)}" title="Open ${esc(c.n)}'s stats"><span>${esc(c.n)}</span><i aria-hidden="true"></i><span class="sr">: open stats</span></button>${model().ids.length > 1 ? `<p class="rkb-r${ch.at >= .9 ? " hot" : ""}">${esc(ch.say)}</p>` : ""}</li>`;
  }
  /* a banner nobody has taken yet: the blank cloth, its name and what takes it */
  const missSay = (k, b) => b === "avg" ? `Needs ${need(k)} games on one champion` : k === "unt" ? "Finish a game without dying" : k === "wins" ? (b === "best" ? "Win two in a row on one champion" : "Win a game") : DEF[k].miss || "Fills in from your next recorded game";
  const blank = (k, b) => `<li class="rkb no" data-rk="${k}" style="--ck:${DEF[k].c}"><div class="rkb-w"><button type="button" class="rkb-c" data-rkrec="${k}" aria-label="${esc(`${DEF[k].n}, ${what(k, b)} Nobody holds it yet. ${missSay(k, b)}`)}"><span class="rkb-l"><span class="rkb-i"><span class="rkb-e">${DEF[k].ic}</span><span class="rkb-x"><span class="rkb-t">${DEF[k].n}</span><span class="rkb-u">${esc(DEF[k].u[bi(b)])}</span></span></span></span></button></div>${model().n ? `<p class="rkb-r">${esc(missSay(k, b))}</p>` : ""}</li>`;
  function wall(b){
    const m = model(), on = SHOW[b].filter(k => lead(k, b)), off = SHOW[b].filter(k => !lead(k, b)); let top = "", rest = ""; const times = Object.create(null), again = id => (times[id] = (times[id] ?? -1) + 1);
    if (b === "avg" && m.n && !on.length) { const l = m.ids.map(id => m.P[id]).sort((x, y) => (y.cnt.d || 0) - (x.cnt.d || 0) || y.n - x.n)[0], n = l.cnt.d || 0; /* nobody has enough games for a usual game yet */
      top = n ? `<div class="rk-soon">${champPic(byId[l.id], 44)}<span><b>${many(MIN - n, "more game")} on ${esc(byId[l.id].n)} ${MIN - n === 1 ? "opens" : "open"} this board</b><span class="rk-pr" aria-hidden="true"><i style="transform:scaleX(${(n / MIN).toFixed(3)})"></i></span></span></div>` : `<div class="rk-soon">${FLAG}<span><b>This board opens after ${MIN} recorded games on one champion</b></span></div>`; }
    /* a few blanks hang with the rest; many (games logged by hand carry no numbers) fold into one line, so the wall never looks broken */
    if (on.length && off.length > 4) rest = `<div class="rk-wait"><p><b>${off.length} banners are still waiting.</b> ${b === "avg" ? `They need ${MIN} games with full numbers on one champion.` : "They fill in from games the desktop app records, because those save every number."}</p><ul>${off.map(k => `<li><button type="button" data-rkrec="${k}">${DEF[k].ic}<span>${DEF[k].n}</span></button></li>`).join("")}</ul></div>`;
    return `${top}<ol class="rk-wall${on.length ? "" : " bare"}"${rest && on.length < 4 ? ` style="grid-template-columns:repeat(${on.length},minmax(0,190px));justify-content:center"` : ""}>${on.map(k => banner(k, b, again(lead(k, b).id))).join("")}${rest ? "" : off.map(k => blank(k, b)).join("")}</ol>${rest}`;
  }
  const boardHTML = () => `<p class="rk-say">${SAY[board]}${store.get("rcs.rktap", false) ? "" : " Tap a banner to see what it means."}</p>${wall(board)}`;
  /* the headline: your signature champion */
  function hero(){
    const m = model(), id = byHeld(m.ids)[0], c = byId[id], p = m.P[id], h = held()[id].sum, cell = (v, t) => `<span><b data-rkn="${v}" data-rkk="n">${full(v)}</b> ${t}</span>`;
    return `<section class="rk-hero" style="--rc:${roleC(id)}"><button type="button" data-rkchamp="${esc(id)}" aria-label="${esc(`Your signature champion: ${c.n}. ${many(h, "record")} held, ${many(p.n, "game")}, ${many(p.w, "win")}. See ${c.n}'s card`)}"><span class="rk-ha">${art(id, false)}</span><span class="rk-hx"><small>Your signature champion</small><strong>${esc(c.n)}</strong><span class="rk-h3">${cell(h, h === 1 ? "record held" : "records held")}${cell(p.n, p.n === 1 ? "game" : "games")}${cell(p.w, p.w === 1 ? "win" : "wins")}</span></span></button></section>`;
  }
  /* one clear next step: what a new wall needs, then the banner that could change hands soonest */
  function nextStep(){
    const m = model(), most = m.ids.map(id => m.P[id]).sort((x, y) => (y.cnt.d || 0) - (x.cnt.d || 0) || y.n - x.n)[0], n = most.cnt.d || 0, left = MIN - n, one = byId[m.ids[0]].n;
    if (m.ids.length === 1) return `<p class="rk-next">${FLAG}<span><b>Next up</b> Play a second champion. ${esc(one)} holds everything so far, and a rival makes it a race.</span></p>`;
    if (n && left > 0) return `<p class="rk-next">${FLAG}<span><b>Next up</b> ${many(left, "more game")} on ${esc(byId[most.id].n)} ${left === 1 ? "opens" : "open"} the Per game board.</span></p>`;
    const r = m.ids.map(id => ({ id, ...reach(id) })).filter(x => x.k && x.games <= 10).sort((x, y) => x.games - y.games || y.at - x.at || m.P[y.id].last - m.P[x.id].last)[0];
    return r ? `<button type="button" class="rk-next" data-rkrec="${r.k}" data-rkon="all">${FLAG}<span><b>Next up</b> ${esc(byId[r.id].n)} can take ${DEF[r.k].n} from ${esc(byId[r.to].n)}, about ${many(r.games, "game")} away.</span><i aria-hidden="true"></i></button>` : "";
  }
  const newsHTML = () => { const l = news.slice(0, 3); return l.length ? `<section class="rk-news" aria-label="Since last time"><h3>Since last time</h3><ul>${l.map(x => `<li>${x.ms ? `<span class="rk-nw">${x.ms.ic}<span>${newsSay(x)}</span></span>` : `<button type="button" class="rk-nw" data-rkrec="${x.k}" data-rkon="${x.b}">${champPic(byId[x.id], 34)}<span>${newsSay(x)}${x.b === "all" ? "" : ` <small>${BN[x.b]}</small>`}</span></button>`}</li>`).join("")}</ul></section>` : ""; };
  function roster(){
    const m = model(), h = held(), l = byHeld(m.ids), n = allCh ? l.length : 8; if (l.length < 2) return "";
    return `<section class="rk-sec"><h3>Your champions<small>and how many records each one holds</small></h3><ul class="rk-ros">${l.slice(0, n).map(id => `<li><button type="button" data-rkchamp="${esc(id)}" aria-label="${esc(`${byId[id].n}: ${many(h[id].sum, "record")}, ${many(m.P[id].n, "game")}. See its card`)}">${champPic(byId[id], 56)}<b>${esc(byId[id].n)}</b><small${h[id].sum ? ` class="on"` : ""}>${h[id].sum ? CROWN + h[id].sum : many(m.P[id].n, "game")}</small></button></li>`).join("")}</ul>${l.length > n ? `<button type="button" class="linkbtn rk-all" data-rkall="ch">Show all ${l.length}</button>` : ""}</section>`;
  }
  const ring = x => `<svg class="rk-ring" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19.500"/><circle cx="22" cy="22" r="19.500" pathLength="100" stroke-dasharray="${Math.max(0, Math.min(100, x.at * 100)).toFixed(1)} 100" transform="rotate(-90 22 22)"${x.at > 0 ? "" : ' style="display:none"'}/></svg>`;
  function goals(){
    const all = miles(), got = all.reduce((t, x) => t + x.got, 0), l = allMs ? all : nextUp(); if (!l.length) return "";
    return `<section class="rk-sec"><h3>${allMs ? "Milestones" : "Next milestones"}${got ? `<small>${got} reached</small>` : ""}</h3><ul class="rk-ms${allMs ? " all" : ""}">${l.map(x => `<li${x.to ? "" : ' class="done"'}><span class="rk-mi">${ring(x)}${x.ic}</span><span><b>${x.n}</b><small>${esc(x.say)}</small></span></li>`).join("")}</ul><button type="button" class="linkbtn rk-all" data-rkall="ms" aria-expanded="${allMs}">${allMs ? "Show the next three" : "Show all milestones"}</button></section>`;
  }
  const foot = () => { const m = model(), out = [m.bots ? `${many(m.bots, "game")} against bots` : "", m.short ? `${many(m.short, "game")} under 5 minutes` : ""].filter(Boolean); return `<p class="note rk-foot">From ${many(m.n, "game")} saved on this ${window.riftHost ? "computer" : "device"}.${out.length ? ` ${out.join(" and ")} ${m.bots + m.short === 1 ? "isn't" : "aren't"} counted.` : ""}${m.hand ? ` ${m.hand === 1 ? "One was" : `${full(m.hand)} were`} logged by hand, so ${m.hand === 1 ? "it counts" : "they count"} for wins only.` : ""}</p>`; };
  /* no games yet: the wall is already there, blank, and every banner can be tapped to learn what it means */
  function empty(){ const m = model(), s = gamesStart();
    return `<section class="rk-hero none"><div class="rk-hx"><small>Your record wall</small><strong>Twelve banners, all yours to take</strong><span class="rk-hp">Your first game claims most of them. After that your champions fight over who keeps which.</span>${m.bots ? `<span class="rk-hp">Your ${many(m.bots, "game")} against bots ${m.bots === 1 ? "is" : "are"} safe in Recent games. Records start with your first game against players.</span>` : ""}<span class="rk-hp dim">${s.say}</span><div class="setrow">${s.act}</div></div></section>
      <section class="rk-sec"><h3>What's up for grabs</h3><p class="rk-say">Tap one to see what it means and how to get it.</p><ol class="rk-wall bare">${SHOW.all.map(k => blank(k, "all")).join("")}</ol></section>${goals()}`; }
  const recordsHTML = () => !model().n ? empty() : `${FOCUS.row()}${hero()}${newsHTML()}${nextStep()}<section class="rk-sec rk-main" aria-label="Your records"><div class="seg rk-seg" role="group" aria-label="Which records">${BOARDS.map(b => `<button type="button" data-rkboard="${b}" aria-pressed="${b === board}">${BN[b]}</button>`).join("")}</div><div id="rkwall">${boardHTML()}</div></section>${roster()}${goals()}${gamesMove()}<div class="rk-end">${foot()}<button type="button" class="icon-btn" data-rkpic>${ICON.cam}Save as a picture</button></div>`;
  const tabs = () => `<div class="rk-top"><h2 class="sr">Stats</h2><div class="seg rk-tabs" role="group" aria-label="Stats pages">${[["records", "Records"], ["games", "Recent games"]].map(([k, t]) => `<button type="button" data-rkview="${k}" aria-pressed="${view === k}">${t}</button>`).join("")}</div></div>`;

  /* ----- the window that opens from a banner or a champion. A real dialog, so the keyboard and screen readers stay inside it ----- */
  let dl = null;
  function box(){ if (dl) return dl; dl = document.createElement("dialog"); dl.className = "rk-dlg"; dl.id = "rkdlg"; dl.setAttribute("aria-labelledby", "rkdt"); document.body.append(dl);
    dl.addEventListener("cancel", e => { e.preventDefault(); shut(); }); dl.addEventListener("click", e => { if (e.target === dl || e.target.closest("[data-rkclose]")) { e.stopPropagation(); shut(); } else if (e.target.closest("[data-gmchamp]")) shut(true); }); return dl; }
  function shut(now){ if (!dl || !dl.open || dl.dataset.out) return; const done = () => { delete dl.dataset.out; if (dl.open) dl.close(); dl.innerHTML = ""; }; const a = now ? null : FX.lv() && FX.run(dl, innerWidth < 900 ? [{ transform: "none" }, { transform: "translateY(100%)" }] : [{ opacity: 1 }, { opacity: 0, transform: "translateY(8px)" }], { duration: 170, easing: "cubic-bezier(.4,0,1,1)", fill: "both" }); if (!a) return done(); dl.dataset.out = 1; a.finished.catch(() => {}).then(() => { done(); a.cancel(); }); }
  function pop(html){ const d = box(), was = d.open; d.innerHTML = html; if (!was) d.showModal(); d.scrollTop = 0; const h = d.querySelector("#rkdt"); if (h) h.focus({ preventScroll: true }); if (FX.lv()) d.querySelectorAll(".rk-race i i").forEach((e, n) => FX.run(e, [{ transform: "scaleX(0)" }, { transform: e.style.transform }], { duration: 420, delay: 60 + n * 40 })); }
  const top = (id, ic, h, sub, ck) => `<div class="rk-dh${id ? "" : " no"}" style="${id ? `--rc:${roleC(id)};` : ""}${ck ? `--ck:${ck}` : ""}">${id ? art(id, false) : ""}<button type="button" class="pk-x" data-rkclose aria-label="Close">${ICON.x}</button><div>${ic ? `<span class="rkb-e">${ic}</span>` : ""}<span><h2 id="rkdt" tabindex="-1">${esc(h)}</h2><p>${sub}</p></span></div></div>`;
  const items = g => (Array.isArray(g.ord) && g.ord.length ? g.ord : Array.isArray(g.it) ? g.it : []).filter(n => typeof n === "string" && A && has(A.itemMeta, n)).slice(0, 6);
  /* the number in other words, worked out from Rift's own champion and item numbers. Level 18 health is the champion's own, with no items */
  const hp18 = id => { const b = A && A.base && A.base[id]; return Array.isArray(b) && b[0] > 0 ? b[0] + (b[1] || 0) * 17 : 0; };
  const tank = () => tank.id || (tank.id = CHAMPS.reduce((x, c) => hp18(c.id) > hp18(x) ? c.id : x, CHAMPS[0].id));
  function likeSay(k, b, a){
    if (b === "avg") return ""; const n = (v, w) => v >= 2 ? w(full(Math.floor(v))) : "", t = byId[tank()], c = byId[a.id];
    if (k === "dmg" && hp18(t.id)) return n(a.v / hp18(t.id), x => `It would empty a level 18 ${esc(t.n)}'s health bar ${x} times, and no champion has more health before items.`);
    if (k === "heal" && hp18(a.id)) return n(a.v / hp18(a.id), x => `It would fill a level 18 ${esc(c.n)} up from nothing ${x} times.`);
    if (k === "mit" && hp18(a.id)) return n(a.v / hp18(a.id), x => `Like ${x} spare health bars for a level 18 ${esc(c.n)}.`);
    if (k === "gold" && gold("Infinity Edge")) return n(a.v / gold("Infinity Edge"), x => `Enough to buy ${x} Infinity Edges.`);
    return "";
  }
  function openRec(k, b){
    const d = DEF[k]; if (!d) return; check(); if (!store.get("rcs.rktap", false)) store.set("rcs.rktap", true); const l = rank(k, b), a = l[0], u = a ? unit(k, b, a.v) : "", sub = `${esc(b === "best" && k !== "wins" ? "Best single game" : b === "avg" ? "A usual game" : b === "best" ? "Best run" : "All-time")}`;
    const small = x => b === "best" ? (k === "wins" ? `up to ${day(x.t)}` : `${x.g.win ? "Win" : "Loss"}, ${day(x.t)}`) : b === "avg" ? `over ${many(x.n, "game")}` : many(x.n, "game");
    const low = k === "unt" && b === "avg", row = (x, i) => `<li><button type="button" data-gmchamp="${esc(x.id)}" aria-label="${esc(`${i + 1}. ${byId[x.id].n}, ${fmt(k, b, x.v)}, ${small(x)}. Open stats`)}">${champPic(byId[x.id], 38)}<span><b>${esc(byId[x.id].n)}</b><small>${esc(small(x))}</small></span><strong>${esc(fmt(k, b, x.v))}</strong><i><i style="transform:scaleX(${(low ? (x.v ? a.v / x.v : 1) : x.v / a.v).toFixed(3)})"></i></i></button></li>`;
    const g = a && b === "best" && k !== "wins" && a.g, it = g ? items(g) : [], s = g && a.s;
    const game = g ? `<div class="rk-game ${g.win ? "w" : "l"}"><h3>The game</h3><p><b>${g.win ? "Win" : "Loss"}</b> on ${esc(new Date(a.t).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" }))}${g.opp && has(byId, g.opp) ? ` against ${esc(byId[g.opp].n)}` : ""}${s && !s.partial ? `<br>${kda(s)} (kills / deaths / assists)` : ""}${s && s.len ? `, ${stLen(s.len)} long` : ""}</p>${it.length ? `<span class="rk-it">${it.map(n => `<span title="${esc(n)}">${itemIco(n, 30)}</span>`).join("")}</span>` : ""}</div>` : "";
    const like = a ? likeSay(k, b, a) : "", more = b === "all" && l[1] ? reach(l[1].id) : null;
    pop(`${top(a && a.id, d.ic, d.n, sub, d.c)}<div class="rk-db">${a ? `<p class="rk-dn"><b>${esc(k === "mk" ? fmt(k, b, a.v) : kindOf(k, b) === "int" ? full(a.v) : fmt(k, b, a.v))}</b> ${esc(u)}</p>` : ""}<p class="rk-what">${esc(what(k, b))}${like ? ` ${like}` : ""}</p>${game}
      ${l.length ? `<h3>${l.length > 1 ? "The race" : "The holder"}</h3><ol class="rk-race">${l.slice(0, 5).map(row).join("")}</ol>${more && more.k === k && more.games <= 60 ? `<p class="note">${esc(byId[l[1].id].n)} can take it in about ${many(more.games, "game")} like its usual one.</p>` : l.length > 1 && l[0].v === l[1].v ? `<p class="note">On a tie, the champion that got there first keeps it.</p>` : l.length < 2 ? `<p class="note">No challenger yet. ${b === "avg" ? `Play ${need(k)} games on another champion to start one.` : "Play another champion to start a race."}</p>` : ""}` : `<p class="rk-tip"><b>Nobody holds it yet.</b> ${esc(missSay(k, b))}.</p>`}
      <p class="rk-tip"><b>How to raise it</b> ${esc(d.how)}</p>${a ? `<button type="button" class="icon-btn gold rk-go" data-gmchamp="${esc(a.id)}">Open ${esc(byId[a.id].n)}'s stats</button>` : ""}</div>`);
  }
  function openChamp(id){
    if (!has(byId, id)) return; const p = check().P[id], c = byId[id]; if (!p) return; const h = held()[id], r = reach(id), sum = (k, t) => p.cnt[k] && p.sum[k] > 0 ? `<div><b>${esc(fmt(k, "all", p.sum[k]))}</b><span>${t}</span></div>` : "";
    const tot = [sum("dmg", "damage"), sum("k", "kills"), sum("a", "assists"), sum("cs", "minions"), sum("gold", "gold"), sum("heal", "healing")].filter(Boolean);
    pop(`${top(id, "", c.n, `${many(p.n, "game")}, ${many(p.w, "win")}${p.len >= 60 ? `, ${secs(p.len).replace(/ \d+s$/, "")} played` : ""}`)}<div class="rk-db">${tot.length ? `<div class="rk-tot">${tot.join("")}</div>` : `<p class="rk-what">Only wins and losses are saved for ${esc(c.n)} so far. Games recorded by the desktop app fill in the rest.</p>`}
      ${r ? `<h3>Next record within reach</h3><button type="button" class="rk-reach" data-rkrec="${r.k}" data-rkon="all" style="--ck:${DEF[r.k].c}"><span class="rkb-e">${DEF[r.k].ic}</span><span><b>${DEF[r.k].n}</b><small>${esc(reachSay(r))}</small><span class="rk-pr" aria-hidden="true"><i style="transform:scaleX(${Math.min(1, r.at).toFixed(3)})"></i></span></span></button>` : h.all.length ? `<p class="rk-tip"><b>Nothing left to chase.</b> ${esc(c.n)} already leads every all-time record it can.</p>` : ""}
      ${h.sum ? `<h3>${CROWN}Holds ${many(h.sum, "record")}</h3>${BOARDS.filter(b => h[b].length).map(b => `<div class="rk-hold"><span>${BN[b]}</span><ul>${h[b].map(k => `<li><button type="button" data-rkrec="${k}" data-rkon="${b}">${DEF[k].ic}<span>${DEF[k].n}</span></button></li>`).join("")}</ul></div>`).join("")}` : ""}
      <button type="button" class="icon-btn gold rk-go" data-gmchamp="${esc(id)}">Open ${esc(c.n)}'s full stats</button></div>`);
  }
  /* on the champion's own Stats tab: what it holds, or what it could take next */
  function note(c){
    const p = check().P[c.id]; if (!p) return ""; const h = held()[c.id], r = reach(c.id), l = [...new Set([...h.all, ...h.best, ...h.avg])].map(k => DEF[k].n);
    const t = h.sum ? `<b>Holds ${many(h.sum, "record")}</b>${h.sum > 2 ? `, like ${l.slice(0, 2).join(" and ")}` : `: ${l.slice(0, 2).join(" and ")}`}` : r ? `<b>Next record: ${DEF[r.k].n}.</b> ${r.games > 60 ? "A long race" : `About ${many(r.games, "game")} away`}` : ""; return t ? `<button type="button" class="rk-note" data-rkchamp="${esc(c.id)}">${CROWN}<span>${t}</span><i aria-hidden="true"></i></button>` : "";
  }

  /* ----- motion. Banners drop from their rods the first time you open the page and when you change board; a record that changed hands
     lands with a hit, once. Reduced motion or motion off: nothing moves ----- */
  let drew = "", shown = false, opened = false, wasBare = false, ios = [], backY = 0;
  const onScreen = e => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
  function roll(el, ms = 760, delay = 0){ const v = Number(el.dataset.rkn), k = el.dataset.rkk; if (FX.lv() < 2 || !(v > 0) || k === "mk") return; const say = x => k === "n" ? full(x) : fmt(k, el.dataset.rkb, x), end = say(v), t0 = performance.now() + delay; el.textContent = say(0);
    const f = t => { if (!el.isConnected) return; const q = Math.max(0, Math.min(1, (t - t0) / ms)); el.textContent = q < 1 ? say(v * (1 - (1 - q) ** 4)) : end; if (q < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
  function drop(li, delay = 0, ms = 640){ const L = FX.lv(), c = li.querySelector(".rkb-c"); if (!L || !c) return; if (L < 2) { FX.run(c, [{ opacity: 0 }, { opacity: 1 }], { duration: 200 }); return; }
    FX.run(c, [{ transform: "translateY(-101%)" }, { transform: "none" }], { duration: ms, delay, easing: "cubic-bezier(.22,1.12,.36,1)" }); const n = li.querySelector(".rkb-v"); if (n) roll(n, ms, delay + 120); }
  /* a banner below the fold waits until you scroll to it */
  const later = (l, fn, at = 0) => { if (!l.length || !("IntersectionObserver" in window)) return; const o = new IntersectionObserver(es => { let j = 0; for (const e of es) if (e.isIntersecting) { o.unobserve(e.target); fn(e.target, j++); } }, { threshold: at }); l.forEach(e => o.observe(e)); ios.push(o); }, calm = () => { ios.forEach(o => o.disconnect()); ios = []; };
  function hang(quick){ calm(); if (!FX.lv()) return; const l = [...document.querySelectorAll("#gamessec .rkb")], on = l.filter(onScreen); on.forEach((li, i) => drop(li, (quick ? 0 : 140) + i * (quick ? 22 : 55), quick ? 420 : 640)); if (!quick) later(l.filter(x => !on.includes(x)), (li, j) => drop(li, j * 55)); }
  /* a banner that changed hands drops in again and lands with a hit. Only once: next time you open the page it simply hangs there */
  const land = (li, d) => { drop(li, d, 560); setTimeout(() => { const r = li.isConnected && FX.rect(li.querySelector(".rkb-w")); if (r) FX.burst(r.x, r.y + r.height * .1, r.width * .55, "#E9D29B", .8); }, d + 260); };
  function crownIt(){ if (FX.lv() < 2) return; FX.deal(document.querySelectorAll("#gamessec .rk-news li"), { x: -24, y: 0, step: 90, ms: 420, delay: 160 }); const l = [...document.querySelectorAll("#gamessec .rkb.new")], on = l.filter(onScreen); on.forEach((li, i) => land(li, 320 + i * 240)); later(l.filter(x => !on.includes(x)), (li, j) => land(li, j * 200), .3); }
  /* ----- drawing ----- */
  const whole = () => tabs() + roomHTML() + (view === "games" ? `<div class="rk-old">${gamesHTML()}</div>` : `<div class="rk">${recordsHTML()}</div>`);
  function page(s, gone){
    if (gone) { if (s.firstChild) s.innerHTML = ""; drew = ""; if (shown) { shown = false; news = []; calm(); shut(true); } return; }
    if (!CHAMPS.length) return; if (!check().n) wasBare = true; else if (wasBare) { wasBare = false; opened = false; } /* the first game unrolls the wall */ const came = !shown; shown = true; let hit = false;
    if (view === "records" && model().n) { if (!Object.is(newsAt, Mk) || came) { const n = changed(); newsAt = Mk; if (n.length) { news = n; hit = true; if (came && n[0].b) board = n[0].b; } store.set(KEY, snap()); } }
    const html = whole(); if (html === drew) return;
    const f = document.activeElement && s.contains(document.activeElement) ? keyOf(document.activeElement) : null; drew = html; s.innerHTML = html; if (f) { const e = s.querySelector(f); if (e) e.focus({ preventScroll: true }); }
    if (view !== "records") return; calm(); const first = !opened && !document.hidden; if (first) opened = true;
    /* one frame later, still before anything is painted: moving to this tab stops whatever was playing, and that comes after this */
    if (first || hit) requestAnimationFrame(() => { if (!shown || view !== "records") return; if (first) { hang(); s.querySelectorAll(".rk-h3 b").forEach(e => roll(e, 900, 120)); } if (hit) crownIt(); });
    if (came && backY) { const y = backY; backY = 0; requestAnimationFrame(() => scrollTo(0, y)); }
  }
  const redraw = () => { const s = document.getElementById("gamessec"); if (s && mode === "games") page(s, false); };
  function setBoard(b){ check(); board = b; document.querySelectorAll("[data-rkboard]").forEach(e => e.setAttribute("aria-pressed", String(e.dataset.rkboard === b))); const w = document.getElementById("rkwall"); if (!w) return; w.innerHTML = boardHTML(); drew = whole(); hang(true); }
  /* the tab itself always opens on Records; Back from a champion returns to where you were on the page */
  document.addEventListener("click", e => { const t = q => e.target.closest && e.target.closest(q); if (t('[data-mode="games"]')) { const same = mode === "games"; view = "records"; backY = 0; if (same) { redraw(); scrollTo({ top: 0, behavior: FX.lv() ? "smooth" : "auto" }); } } else if (mode === "games" && t("#gamessec [data-gmchamp],#gamessec [data-gmgame],#rkdlg [data-gmchamp]")) backY = scrollY; }, true);
  document.addEventListener("click", e => {
    const t = q => e.target.closest && e.target.closest(q); let x;
    if ((x = t("[data-rkview]"))) { if (view === x.dataset.rkview) return; view = x.dataset.rkview; redraw(); if (view === "games") FX.deal(document.querySelectorAll("#gamessec .rk-old > *"), { y: 12, step: 24, ms: 260, max: 8 }); else FX.deal(document.querySelectorAll("#gamessec .rk > *"), { y: 12, step: 24, ms: 260, max: 6 }); return; }
    if ((x = t("[data-rkboard]"))) { if (x.dataset.rkboard !== board) setBoard(x.dataset.rkboard); return; }
    if ((x = t("[data-rkrec]"))) { openRec(x.dataset.rkrec, x.dataset.rkon || board); return; }
    if ((x = t("[data-rkchamp]"))) { openChamp(x.dataset.rkchamp); return; }
    if ((x = t("[data-rkall]"))) { if (x.dataset.rkall === "ch") allCh = true; else allMs = !allMs; redraw(); return; }
    if ((x = t("[data-rkpic]"))) { x.disabled = true; picture().finally(() => { x.disabled = false; }); }
  });
  document.addEventListener("error", e => { const i = e.target; if (!i || !i.dataset || !i.dataset.rkart || !has(byId, i.dataset.rkart)) return; const s = document.createElement("span"); s.className = "rk-noart"; s.innerHTML = champPic(byId[i.dataset.rkart], 84); i.replaceWith(s); }, true);
  addEventListener("hashchange", () => shut(true)); /* Back closes the window with the page it was on */
  /* a game that's saved while this page is open (a match ending, an import, a sync) shows up by itself */
  { const was = store.hook; let q = 0; store.hook = k => { if (was) was(k); if (k === "rcs.log" && !q) q = setTimeout(() => { q = 0; redraw(); }, 0); }; }

  /* ----- a picture to keep or share, drawn on this device. No names, no accounts, nothing uploaded ----- */
  async function picture(){
    const W = 1080, H = 1350, m = check(); if (!m.n) return; const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d"), id = byHeld(m.ids)[0], F = (w, s, f = "Barlow") => { g.font = `${w} ${s}px ${f}, sans-serif`; };
    const fit = (t, w, wt, s, f) => { do F(wt, s, f); while (g.measureText(t).width > w && --s > 20); }, pic = async i => { try { const im = new Image(); im.src = `assets/cine/${encodeURIComponent(i)}.webp`; await im.decode(); return im; } catch { return null; } };
    try { await Promise.all([document.fonts.load("800 90px Cinzel"), document.fonts.load("700 40px Barlow"), document.fonts.load("500 30px Barlow")]); } catch {}
    g.fillStyle = "#060F1F"; g.fillRect(0, 0, W, H); const cover = (im, x, y, w, h, fy = .2) => { const s = Math.max(w / im.width, h / im.height), sw = w / s, sh = h / s; g.drawImage(im, (im.width - sw) / 2, (im.height - sh) * fy, sw, sh, x, y, w, h); }, hi = OFF ? null : await pic(id); if (hi) cover(hi, 0, 0, W, 700);
    let q = g.createLinearGradient(0, 220, 0, 700); q.addColorStop(0, "rgba(6,15,31,0)"); q.addColorStop(1, "#060F1F"); g.fillStyle = q; g.fillRect(0, 0, W, 701);
    g.textAlign = "center"; g.fillStyle = "#D9B972"; F(700, 32); g.fillText("My signature champion", W / 2, 505); g.fillStyle = "#fff"; fit(byId[id].n, 960, 800, 110, "Cinzel"); g.fillText(byId[id].n, W / 2, 610);
    g.fillStyle = "#C9D2DE"; F(500, 34); g.fillText(`${many(held()[id].sum, "record")} held, ${many(m.P[id].n, "game")}, ${many(m.P[id].w, "win")}`, W / 2, 668);
    const all = SHOW.all.filter(k => lead(k, "all")), own = all.filter(k => lead(k, "all").id === id), L = [...own.slice(0, 3), ...all.filter(k => !own.includes(k)), ...own.slice(3)].slice(0, 6), bw = 300, bh = 270; for (let i = 0; i < L.length; i++) { const k = L[i], a = lead(k, "all"), x = 60 + (i % 3) * 330, y = 725 + Math.floor(i / 3) * 285, im = OFF ? null : await pic(a.id);
      g.save(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + bw, y); g.lineTo(x + bw, y + bh - 34); g.lineTo(x + bw / 2, y + bh); g.lineTo(x, y + bh - 34); g.closePath(); g.save(); g.clip(); g.fillStyle = DEF[k].c; g.fillRect(x, y, bw, bh); if (im) cover(im, x, y, bw, bh * .75); q = g.createLinearGradient(0, y + 30, 0, y + bh * .6); q.addColorStop(0, DEF[k].c + "00"); q.addColorStop(1, DEF[k].c); g.fillStyle = q; g.fillRect(x, y, bw, bh); g.fillStyle = "rgba(6,15,31,.28)"; g.fillRect(x, y, bw, bh); g.restore(); g.strokeStyle = "#C8A85F"; g.lineWidth = 3; g.stroke(); g.restore();
      g.fillStyle = "#E9D29B"; fit(DEF[k].n, bw - 30, 700, 29, "Cinzel"); g.fillText(DEF[k].n, x + bw / 2, y + 128); g.fillStyle = "#fff"; F(700, 48); g.fillText(fmt(k, "all", a.v), x + bw / 2, y + 178); g.fillStyle = "#C9D2DE"; fit(`${byId[a.id].n}, ${DEF[k].u[0]}`, bw - 30, 500, 25); g.fillText(`${byId[a.id].n}, ${DEF[k].u[0]}`, x + bw / 2, y + 212); }
    g.fillStyle = "#8FA0B5"; F(500, 24); g.fillText("Made with Rift, an unofficial companion. Not endorsed by Riot Games.", W / 2, H - 26);
    const b = await new Promise(r => cv.toBlob(r, "image/png")); if (!b) { toast("Rift couldn't make the picture here."); return; } const name = "rift-records.png";
    try { const f = new File([b], name, { type: "image/png" }); if (navigator.canShare && navigator.canShare({ files: [f] }) && matchMedia("(pointer:coarse)").matches) { await navigator.share({ files: [f] }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
    const u = URL.createObjectURL(b), a = document.createElement("a"); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); toast("Picture saved.");
  }
  const from = f => (...a) => { check(); return f(...a); };
  return { page, note, rank: from(rank), lead: from(lead), held: from(held), reach: from(reach), model: check, fmt, SHOW, BOARDS, DEF, openRec, openChamp, get builds(){ return builds; }, get news(){ return news; }, get view(){ return view; }, get board(){ return board; } };
})();

/* ===== Before the match =====
   In Swiftplay everyone picks two champions (each with a lane) before searching, and nobody sees a champion select. So from the lobby on, the
   desktop app shows your first pick and your party's likely ones (game.may), marked as not final, until League says who got what.
   Nothing here is saved to your stats: a saved game only uses the real match (shell.js finish). */

/* who sits where while it isn't final. me: { id, lane }, always kept. party: one list of picks per person, first choice first. want: which pick you
   tapped for a person, if any. No champion twice, no lane twice; then as many people seated as possible, then as many first choices.
   Returns which pick each person shows, or -1 for a person whose picks both clash (their square stays empty rather than guess) */
function seatParty(me, party, want = []) {
  let best = party.map(() => -1), top = -1;
  const rec = (i, at, ids, lanes, sc) => {
    if (i === party.length) { if (sc > top) { top = sc; best = at; } return; }
    party[i].forEach((p, k) => { if (ids.includes(p.id) || p.lane && lanes.includes(p.lane)) return; rec(i + 1, [...at, k], [...ids, p.id], p.lane ? [...lanes, p.lane] : lanes, sc + 100 + (want[i] === k ? 1000 : 0) + (k ? 0 : 10 + (party.length - i) / 10)); });
    rec(i + 1, [...at, -1], ids, lanes, sc);
  };
  rec(0, [], me ? [me.id] : [], me && me.lane ? [me.lane] : [], 0); return best;
}
/* game.may: { me: [your picks], mi: which one shows, party: [[…]], pi: which one shows for each person }. Damaged or old data counts as none */
const okPicks = l => Array.isArray(l) && l.every(p => p && byId[p.id] && (!p.lane || SLOTS.includes(p.lane)));
const mayNow = () => { const m = game.may; return m && typeof m === "object" && okPicks(m.me) && Array.isArray(m.party) && m.party.every(okPicks) && Array.isArray(m.pi) ? m : null; };
/* is this square one of those? */
const isMaybe = (id, side) => { const m = mayNow(); return !!m && (side === "me" ? m.me.some(p => p.id === id) : side === "ally" && m.party.some((l, i) => l[m.pi[i]] && l[m.pi[i]].id === id)); };
/* the picks that aren't showing, one small button each: "You: Jinx Bot", "Or Lux Support" */
function maybeHTML() {
  const m = mayNow(); if (!m) return ""; const chip = (p, who, k) => `<button type="button" class="alt" data-alt="${who}:${k}" title="${who === "me" ? `Show ${esc(byId[p.id].n)} instead` : `Your teammate could get ${esc(byId[p.id].n)} instead. Tap to show that`}">${champPic(byId[p.id], 24)}<span>${esc(byId[p.id].n)}${p.lane ? ` <small>${esc(p.lane)}</small>` : ""}</span></button>`;
  const mine = m.me.map((p, k) => k === m.mi || p.id === game.me ? "" : chip(p, "me", k)).join(""), theirs = m.party.map((l, i) => l.map((p, k) => k === m.pi[i] ? "" : chip(p, i, k)).join("")).join("");
  return !mine && !theirs ? "" : `${mine ? `<span class="alt-l">You could also get</span>${mine}` : ""}${theirs ? `<span class="alt-l">${mine ? "Your party" : "Your party could also get"}</span>${theirs}` : ""}`;
}

/* ----- the first shop -----
   The card at the top of the build (opening.js) says what to buy first. The line at the top left and the small window say the same thing until you've
   bought something or the first 90 seconds are over */
function openLine(id) {
  const R = liveR(), v = R && R.state === "game" && Number.isFinite(R.time) && R.time < 90 && liveInv && liveInv.c === id && !liveInv.slots ? gameView() : null, l = v && v.id === id ? openingBuy(v).items : null;
  return l && l.length ? { open: { first: l.slice(0, 1), then: l.slice(1) }, item: l[0], k: -1, n: 0, money: Math.max(0, Math.floor(Number(R.gold) || 0)), left: 0, paid: 0, parts: [], buys: [], can: false, cost: 0, after: 0, main: l.slice(0, 1), first: false, full: false, sell: null } : null;
}
/* what's still missing of the first shop, in a match: the "Buy first" row goes once you own your starter. null: no live match to look at */
function startLeft(v) { const live = liveInv && liveInv.c === v.id && liveR() && liveR().state === "game" ? liveInv : null; return !live ? null : live.slots ? [] : openingBuy(v).items; }
/* the start-of-match card makes way for the next buy when it's over, even if nothing else changed, without moving what you're reading */
function openerTick() {
  const c = byId[game.me]; if (mode !== "game" || bestHold || !c) { openerTick.k = null; return; } const k = c.id + pastOpening(c); if (openerTick.k === k) return; const was = openerTick.k; openerTick.k = k; if (!was || !was.startsWith(c.id)) return;
  const w = document.getElementById("panelWrap"), y = w.scrollTop, H = () => { const e = document.querySelector("#panel .nowc"); return e ? e.getBoundingClientRect().height : 0; }, h = H(); renderPanel(); w.scrollTop = y > 0 ? Math.max(0, y + H() - h) : 0;
}

/* ----- both teams first, the build search a moment later -----
   Working out "Best for this game" is the slow part of a new match (longer still while League is loading on the same processor). So when teams arrive,
   the squares, your starting items and the usual path are drawn at once, and the build made for this game replaces the path right after */
let bestHold = false;
function drawSoon(draw) {
  bestHold = true; buyLineNow = { id: null, key: "", names: [], watch: [] };
  try { draw(); } catch (e) { bestHold = false; throw e; }
  let n = 0; clearTimeout(drawSoon.t);
  const free = () => { if (!bestHold) return; if (mode !== "game" && n++ < 15) { drawSoon.t = setTimeout(free, 20); return; } bestHold = false; buyLineNow = { id: null, key: "", names: [], watch: [] }; if (mode === "game") keepScroll(); if (drawSoon.then) drawSoon.then(); };
  requestAnimationFrame(() => setTimeout(free, 0)); drawSoon.t = setTimeout(free, 250); /* a covered or minimized window draws no frames */
}
/* someone bought something: the new plan is worked out in short turns while the old one stays on screen, so Rift doesn't freeze in the middle of a fight. Every answer is
   remembered (bestCache), so the redraw at the end is quick. Another purchase meanwhile starts it over with what everyone has now */
function planSoon(then) {
  clearTimeout(planSoon.t); planSoon.t = null; planSoon.then = then; if (bestCache.size > 80) bestCache.clear(); /* room for every answer of this round */ const me = byId[game.me], foes = game.foes.map(id => byId[id]).filter(Boolean), end = () => { planSoon.t = null; const f = planSoon.then; planSoon.then = null; if (mode === "game" && !bestHold) { openerTick(); keepScroll(); } if (f) f(); };
  const steps = !me || !foes.length ? [] : [() => bestFor(me, foes), () => gameView(), () => strictB(me, foes), () => LETHAL.fit(me, foes), ...buildsOf(me).map(b => () => gameViewOf(me, foes, b)), () => pathScores(me, foes)];
  /* a minimized window's timers run about once a second, and nobody can see it freeze: there it's all done at once, so the small live window isn't kept waiting */
  const run = () => { let s; while ((s = steps.shift())) { const t0 = performance.now(); try { s(); } catch {} if (!document.hidden) { planSoon.t = setTimeout(run, performance.now() - t0 > 4 ? 12 : 0); return; } } end(); };
  if (document.hidden) run(); else planSoon.t = setTimeout(run, 0);
}
/* redraws the In game tab without losing your place: the panel's scroll, and the square or button you're on */
function drawGame() {
  const w = document.getElementById("panelWrap"), y = w.scrollTop, a = document.activeElement, sec = document.getElementById("gamesec"), d = a && a !== document.body && (sec.contains(a) || w.contains(a)) && !a.id ? Object.entries(a.dataset).find(([k]) => !["maybe", "r", "n"].includes(k)) : null;
  renderRoles(); renderAll(); w.scrollTop = y;
  if (d && !a.isConnected) { const n = [...document.querySelectorAll(`[data-${d[0].replace(/[A-Z]/g, x => "-" + x.toLowerCase())}]`)].find(e => e.dataset[d[0]] === d[1]); if (n) n.focus({ preventScroll: true }); }
}

const qBox = document.getElementById("q");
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
const WORD_NAMES = [["KDA", "kills deaths assists"], ["CS", "creep score", "last hit", "last hitting", "farm", "farming", "cs a minute"], ["Kill participation", "kp", "kill part"], ["Vision score", "vision", "vis", "ward", "wards", "warding"], ["Wave", "waves", "minions", "minion wave"], ["Trade", "trades", "trading"], ["Poke", "poking"], ["Engage", "engaging"], ["Dive", "diving", "tower dive"], ["Burst"], ["Kite", "kiting"], ["Roam", "roaming"], ["Gank", "ganking"], ["Lethality"], ["Armor pen", "armor penetration", "armour pen", "arpen"], ["On-hit"], ["Recall", "recalling"], ["Peel", "peeling"], ["Snowball", "snowballing"], ["Sudden Death"], ["First item", "first item done"], ["Runes", "keystone"], ["Summoner spells", "summoners", "flash", "ignite", "teleport", "smite"], ["Objectives", "dragon", "baron"], ["Swiftplay", "queue"], ["Cooldowns"], ["Crowd control", "cc", "stun", "stuns", "t:Lots of crowd control"]];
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
    return `<div class="wc-t">${itemIco(n, 52)}<div><h2 id="wc-h" tabindex="-1">${esc(n)}</h2><p class="wc-g">${gold(n)} gold</p></div><button type="button" class="pk-x" data-wcx aria-label="Close">×</button></div><p class="wc-w">${esc(itemPlain(n))}</p>${g.length ? `<ul class="wc-s" aria-label="What it gives">${g.map(([v, s]) => `<li><b>${esc(v)}</b> ${esc(s)}</li>`).join("")}</ul>` : ""}
      ${from.length ? `<h3>Built from</h3><div class="wc-l">${from.map(part).join("")}</div>` : ""}${!u.length && into.length ? `<h3>Builds into</h3><div class="wc-l">${into.map(part).join("")}</div>` : ""}
      ${u.length ? `<h3>Champions who build it</h3><div class="wc-c">${few.map(c => `<button type="button" data-wcopen="${esc(c.id)}">${champPic(c, 30)}<span>${esc(c.n)}</span></button>`).join("")}</div>${few.length < u.length ? `<button type="button" class="linkish" data-wcall>Show all ${u.length}</button>` : ""}` : ""}`;
  }
  const word = w => `<div class="wc-t"><div><h2 id="wc-h" tabindex="-1">${esc((wordList().find(x => x.id === w) || { names: [w] }).names[0])}</h2></div><button type="button" class="pk-x" data-wcx aria-label="Close">×</button></div><p class="wc-w">${esc(GLOSS[w])}</p>`;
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
  function shut(){ if (box.hidden && !document.body.classList.contains("finding")) return; box.hidden = true; document.body.classList.remove("finding"); qBox.setAttribute("aria-expanded", "false"); qBox.removeAttribute("aria-activedescendant"); if (covered()) bar.inert = true; }
  function mark(){ [...lst.children].forEach((b, i) => b.setAttribute("aria-selected", String(i === at))); if (list.length) qBox.setAttribute("aria-activedescendant", "qo" + at); else qBox.removeAttribute("aria-activedescendant"); }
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
    lst.innerHTML = list.map((c, i) => c.kind ? moreBtn(c, `role="option" tabindex="-1" id="qo${i}"`) : `<button type="button" role="option" tabindex="-1" id="qo${i}" data-open="${c.id}">${champPic(c, 34)}<b>${esc(c.n)}</b><span class="rl" data-r="${esc(c.r)}">${esc(c.r)}</span></button>`).join(""); lst.hidden = !list.length;
    document.body.classList.add("finding"); bar.inert = false; box.hidden = false; qBox.setAttribute("aria-expanded", "true"); mark();
    /* computers: right under the search box, lined up with its right edge */
    box.style.cssText = phone() ? "" : `right:${bar.offsetWidth - lab.offsetLeft - lab.offsetWidth}px;width:${Math.max(300, lab.offsetWidth)}px`;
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
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (list.length) { at = (at + (e.key === "ArrowDown" ? 1 : list.length - 1)) % list.length; mark(); } }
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

/* Hash routes: #Ahri opens a champion, #vs-Ahri opens the counter finder for Ahri, #counter opens the empty finder */
function go(hash){ if (location.hash.slice(1) !== hash) location.hash = hash; else { FIND.clear(); route(); } }
function route(){
  hideGloss(); histDepth(); let h = ""; try { h = decodeURIComponent(location.hash.slice(1)); } catch {} /* a broken address (#%) is just the list */
  h = h.replace(/^(vs-|duo-)?(.+)$/, (_, pre, id) => (pre || "") + ((CHAMPS.find(c => c.id.toLowerCase() === id.toLowerCase()) || CHAMPS.find(c => norm(c.n) === norm(id)) || {}).id || id)); /* #ahri works too, and so do names as people write them (#wukong, #Miss Fortune) */
  const was = FX.snap();
  if (h.startsWith("vs-") && isChamp(h.slice(3))) { mode = "counter"; enemy = h.slice(3); }
  else if (isChamp(h)) { mode = "champ"; current = h; markSeen(byId[h]); noteRecent(h); if (!store.get("rcs.welcomed", false)) store.set("rcs.welcomed", true); }
  else if (h === "counter") { mode = "counter"; enemy = null; }
  else if (h === "game") { mode = "game"; }
  else if (h === "games") { mode = "games"; }
  else if (h === "duo") { mode = "duo"; duoId = null; if (innerWidth < 900) duoSheet = false; }
  else if (h === "duo-best") { mode = "duo"; duoId = null; duoSheet = true; }
  else if (h.startsWith("duo-") && isChamp(h.slice(4))) { mode = "duo"; duoId = h.slice(4); duoSheet = true; }
  else { mode = "champ"; current = null; }
  if (mode !== "champ") current = null; /* on another tab no champion page is open, so opening the same one again is a fresh pick, with its entrance */
  FIND.moved(was); syncModes(); renderRoles();
  renderAll();
  if (matchMedia("(max-width:899.98px)").matches || current !== was.current || enemy !== was.enemy || duoId !== was.duoId) document.getElementById("panelWrap").scrollTop = 0;
  FX.nav(was); keyFocus(was.current);
}
function closePanel(){ if (mode === "game") { FX.away(() => { gameSheet = false; renderPanel(); }); return; }
  if (mode === "duo") { if (duoId) { if (cameIn()) history.back(); else { history.replaceState(history.state, "", "#duo"); route(); } } else if (location.hash === "#duo-best") { if (cameIn()) history.back(); else { history.replaceState(history.state, "", "#duo"); route(); } } else { duoSheet = false; renderPanel(); } return; } if (mode === "counter") { if (cameIn()) history.back(); else { history.replaceState(history.state, "", "#counter"); route(); } } else if (cameIn()) history.back(); else { const was = current; FX.leave(() => { current = null; history.replaceState(null, "", location.pathname + location.search); renderAll(); keyFocus(was); }); } }
function toggleFav(id){
  const add = !favs.has(id); add ? favs.add(id) : favs.delete(id); store.set("rcs.favs", [...favs]);
  const sr = FX.src && FX.src.el.dataset.star === id && FX.rect(FX.src.el); justStarred = add ? id : null; renderAll(); justStarred = null; if (add) FX.star(id, sr);
  if (byId[id]) toast(add ? `${byId[id].n} added to your mains` : `${byId[id].n} removed from your mains`);
}
function toast(msg, ann){ const t = document.getElementById("toast"); t.hidden = true; void t.offsetWidth; t.textContent = msg; t.classList.toggle("ann", !!ann); t.hidden = false; clearTimeout(toast.t); if (toast.a) { const o = toast.a; toast.a = null; o.cancel(); } /* a message that was just fading out makes way for this one */
  toast.t = setTimeout(() => { const a = FX.run(FX.lv() ? t : null, [{ opacity: 1, transform: "translate(-50%,0)" }, { opacity: 0, transform: "translate(-50%,6px)" }], { duration: 150, easing: "cubic-bezier(.4,0,1,1)", fill: "both" }); if (!a) { t.hidden = true; return; } toast.a = a; a.finished.catch(() => {}).then(() => { if (toast.a !== a) return; toast.a = null; t.hidden = true; a.cancel(); }); }, ann ? 4600 : 1900); }
async function copyText(text, msg){
  try { await navigator.clipboard.writeText(text); toast(msg); MICRO.copied(); }
  catch { const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); toast(msg); MICRO.copied(); } catch { toast("Couldn't copy here"); } ta.remove(); }
}
const copyBuild = id => doCopy("all", `${id}:${defB(byId[id]).id}`);

function showGloss(btn){
  const key = btn.dataset.gl || btn.dataset.gx, pop = document.getElementById("gpop"), t = btn.dataset.gl ? GLOSS[btn.dataset.gl] : btn.dataset.gx; if (!t) return;
  if (!pop.hidden && pop.dataset.for === key) { hideGloss(); return; }
  pop.textContent = t; pop.dataset.for = key; pop.hidden = false; showGloss.at = Date.now(); if (window.announce) announce(t);
  /* on 2K screens the page is zoomed, so screen positions are converted back to page units */
  const z = parseFloat(getComputedStyle(document.body).zoom) || 1, r0 = btn.getBoundingClientRect();
  const r = { left: r0.left / z, top: r0.top / z, bottom: r0.bottom / z }, vw = innerWidth / z, vh = innerHeight / z, w = Math.min(320, vw - 24);
  pop.style.width = w + "px";
  pop.style.left = Math.max(12, Math.min(r.left - 12, vw - w - 12)) + "px";
  const below = r.bottom + 8, h = pop.offsetHeight;
  pop.style.top = (below + h > vh - 8 ? Math.max(8, r.top - h - 8) : below) + "px";
}
function hideGloss(){ const pop = document.getElementById("gpop"); if (pop) pop.hidden = true; }
document.addEventListener("scroll", () => { if (Date.now() - (showGloss.at || 0) > 400) hideGloss(); }, true);
document.addEventListener("click", e => {
  const gl = e.target.closest("[data-gl]"); if (gl) { showGloss(gl); return; }
  const gx = e.target.closest("[data-gx]"); if (gx && !e.target.closest("button,a")) { showGloss(gx); return; }
  hideGloss();
  if (scClick(e) || buildClick(e)) return;
  const wl = e.target.closest("[data-welcome]"); if (wl) { const v = wl.dataset.welcome;
    if (v === "open") { /* from any tab or champion sheet: back to the champion list with the card showing at the top */
      welcomeOpen = true; document.getElementById("welmore").open = true; current = null; history.replaceState(null, "", location.pathname + location.search); route(); scrollTo(0, 0); return; }
    welcomeOpen = false; store.set("rcs.welcomed", true);
    if (v === "easy") { easyOnly = true; store.set("rcs.easy", true); renderRoles(); }
    renderAll(); if (v === "find") FIND.open(); if (v === "game") go("game"); if (v === "easy") toast("Showing champions that are easy to learn"); return; }
  if (e.target.closest("[data-sortwr]")) { sortWR = !sortWR; store.set("rcs.sort", sortWR); FX.shuffle(() => { renderRoles(); renderGrid(); }); return; }
  if (e.target.closest("[data-easy]")) { easyOnly = !easyOnly; store.set("rcs.easy", easyOnly); FX.shuffle(() => { renderRoles(); renderGrid(); }); return; }
  const lr = e.target.closest("[data-learn]"); if (lr) { const k = lr.dataset.learn; if (learned[k]) delete learned[k]; else learned[k] = 1; store.set("rcs.learned", learned); if (learned[k]) toast("Folded away. Tap Show to read it again."); renderPanel(); return; }
  if (e.target.closest("[data-lsnmore]")) { lsnMore = true; renderPanel(); return; }
  const qs = e.target.closest("[data-queue]"); if (qs) { queue = qs.dataset.queue === "swift" ? "swift" : "ranked"; store.set("rcs.queue", queue); toast(queue === "swift" ? "Gold and timings now for Swiftplay" : "Gold and timings now for Ranked"); renderPanel(); return; }
  const bg = e.target.closest("[data-bkgold]"); if (bg) { const v = +bg.dataset.bkgold; bkGold = bkGold === v ? null : v; renderPanel(); return; }
  const bs = e.target.closest("[data-bkstep]"); if (bs) { bk.k = Math.max(0, Math.min(bkLine.length - 1, bk.k + (+bs.dataset.bkstep))); bk.item = bkLine[bk.k]; bk.own = []; bkGold = null; saveBk(); renderPanel(); return; }
  const bo = e.target.closest("[data-bkown]"); if (bo) { const n = bo.dataset.bkown, i = bk.own.indexOf(n);
    if (n === "Boots") bk.boots = i < 0 && !bk.boots;
    if (i >= 0) bk.own.splice(i, 1); else { compsOf(n).forEach(s => { const j = bk.own.indexOf(s); if (j >= 0) bk.own.splice(j, 1); }); bk.own.push(n); }
    saveBk(); renderPanel(); return; }
  if (e.target.closest("[data-bkbuy]")) { const r = bkLast; if (r) { for (const b of r.buys) {
      if (b.done) { bk.k = Math.min(bkLine.length - 1, bk.k + 1); bk.item = bkLine[bk.k]; bk.own = []; }
      else if (b.boots) bk.boots = true; else if (!b.ward) { if (b.part) compsOf(b.n).forEach(s => { const j = bk.own.indexOf(s); if (j >= 0) bk.own.splice(j, 1); }); bk.own.push(b.n); } }
    toast(r.buys.some(b => b.done) ? "Item done. On to the next one." : "Saved. Tap your gold again next time you back."); }
    bkGold = null; saveBk(); renderPanel(); return; }
  const lv = e.target.closest("[data-lvs]"); if (lv) { const [cid, oid] = lv.dataset.lvs.split(":"); lsnVs[cid] = oid; renderPanel(); return; }
  const sh = e.target.closest("[data-share]"); if (sh) { const c = byId[sh.dataset.share]; copyText(`${c.n} build (patch ${META.patch}): ${SHARE_URL}#${c.id}`, "Link copied"); return; }
  const s = e.target.closest("[data-star]"); if (s) { toggleFav(s.dataset.star); return; }
  const cp = e.target.closest("[data-copy]"); if (cp) { copyBuild(cp.dataset.copy); return; }
  const od = e.target.closest("[data-open-duo]"); if (od) { go("duo-" + od.dataset.openDuo); return; }
  const bd = e.target.closest("[data-board]"); if (bd) { duoBoard = bd.dataset.board; FX.gl(renderPanel); FX.tabIn(1); return; }
  if (e.target.closest('[data-mode="duo-home"],[data-duobest]')) { duoSheet = true; go(innerWidth < 900 ? "duo-best" : "duo"); return; }
  const gt = e.target.closest("[data-gtab]"); if (gt) { const GT = ["build", "runes", "lane", "timers"], d = Math.sign(GT.indexOf(gt.dataset.gtab) - GT.indexOf(gameTab)); if (!d) return; gameTab = gt.dataset.gtab; store.set("rcs.gtab", gameTab); FX.gl(renderPanel); tabStart(".gtabs"); FX.tabIn(d); return; }
  const tb = e.target.closest("[data-timer]"); if (tb) { const k = tb.dataset.timer; if (timers[k]) delete timers[k]; else timers[k] = { end: Date.now() + (+tb.dataset.secs) * 1000, label: !k.startsWith("obj:") && byId[k.split(":")[0]] ? byId[k.split(":")[0]].n + " " + tb.dataset.label : tb.dataset.label }; saveTimers(); renderPanel(); return; }
  const ck = e.target.closest("[data-clk]"); if (ck) { const v = ck.dataset.clk; if (v === "start") clock = { start: Date.now() }; else if (v === "stop") clock = null; else if (clock) clock.start = Math.min(Date.now(), clock.start - (+v) * 1000); store.set("rcs.clock", clock); renderPanel(); return; }
  const ln = e.target.closest("[data-lane]"); if (ln) { game.lane = ln.dataset.lane; saveGame(); renderPanel(); return; }
  if (e.target.closest("[data-copypath]")) { const me = gameView(), foes = foesNow(); if (me && foes.length) copyText(pathText(me, foes, upgradePath(me, foes, analyze(me, foes))), "Buy order copied"); return; }
  if (e.target.closest("[data-copytimers]")) { const t = timersText(); if (t) copyText(t, "Timers copied"); else toast("No timers running"); return; }
  const pl = e.target.closest("[data-play]"); if (pl) { game.me = pl.dataset.play; game.mePos = null; { const b = shownB(byId[game.me]); game.bld = b === defB(byId[game.me]) ? null : { c: game.me, b: b.id }; } saveGame(); gameSheet = true; go("game"); return; }
  const ua = e.target.closest("[data-unally]"); if (ua) { const id = ua.dataset.unally; game.team = (game.team || []).filter(x => x !== id); delete game.apos[id]; delete game.apin[id]; saveGame(); renderAll(); return; }
  const gm = e.target.closest("[data-gme]"); if (gm) { game.me = gm.dataset.gme; game.mePos = null; game.bld = null; advManual = null; if (activeSide === "me") activeSide = "foe"; saveGame(); renderAll(); FX.placed(game.me, "me"); return; }
  const uf = e.target.closest("[data-unfoe]"); if (uf) { toggleFoe(uf.dataset.unfoe); return; }
  if (e.target.closest("[data-gclear]")) { FX.recall(() => { resetGame(); renderRoles(); renderAll(); }); return; }
  const pk = e.target.closest("[data-pick]"); if (pk) { if (mode === "game") { pickGame(pk.dataset.pick); return; } if (mode === "champ") FX.open(pk.dataset.pick); else go(mode === "counter" ? "vs-" + pk.dataset.pick : "duo-" + pk.dataset.pick); return; }
  const o = e.target.closest("button[data-open]"); if (o) { FX.open(o.dataset.open); return; }
  if (e.target.closest("[data-pkclose]")) { closePicker(); return; }
  const avl = e.target.closest("[data-advlane]"); if (avl) { advManual = avl.dataset.advlane; renderAdvisor(); return; }
  if (e.target.closest("[data-advtoggle]")) { advSet = !advIsOpen(); renderAdvisor(); return; }
  const avp = e.target.closest("[data-adv]"); if (avp) { const ln = advLaneNow(byId[game.me]); setMe(avp.dataset.adv, ln); gameSheet = gameSheet || matchMedia("(min-width:900px)").matches; return; }
  const you = e.target.closest("[data-you]"); if (you) { activeSide = activeSide === "me" ? "foe" : "me"; activeSlot = null; gameRole = "All"; renderRoles(); renderAll(); return; }
  const sl = e.target.closest("[data-slot]"); if (sl && activeSide === "me" && sl.dataset.side === "ally" && byId[game.me]) { game.mePos = sl.dataset.slot; activeSide = "foe"; saveGame(); renderAll(); return; }
  if (sl) { const side = sl.dataset.side || "foe", same = activeSlot === sl.dataset.slot && activeSide === side; activeSide = same ? "foe" : side; pickSlot(same ? null : sl.dataset.slot); if (!activeSlot) { gameRole = "All"; renderRoles(); renderAll(); } return; }
  const r = e.target.closest("[data-role]"); if (r && mode === "game") { activeSide = "foe"; gameRole = r.dataset.role; activeSlot = gameRole !== "All" && slotFree(gameRole) ? gameRole : null; renderRoles(); renderAll(); return; }
  if (r) { role = r.dataset.role; store.set("rcs.role", role); FX.shuffle(() => { renderRoles(); renderGrid(); }); return; }
  const m = e.target.closest("[data-mode]");
  if (m) FX.wipe(m.dataset.mode, () => {
    /* a tab always opens at the top of its page */
    if (m.dataset.mode !== mode && !(m.dataset.mode === "mains" && mainsView())) scrollTo(0, 0);
    const want = m.dataset.mode;
    if (want === "game") { if (mode !== "game") go("game"); else { gameSheet = true; renderPanel(); } return; }
    if (want === "duo") { duoSheet = innerWidth >= 900 || !!duoId; go(duoId && mode !== "duo" ? "duo-" + duoId : "duo"); return; }
    if (want === "games") { if (mode !== "games") go("games"); return; }
    if (want === "counter") { if (mode !== "counter") go(enemy ? "vs-" + enemy : "counter"); return; }
    view = want === "mains" ? "mains" : "all"; store.set("rcs.view", view);
    current = null;
    if (current) go(current); else { history.replaceState(null, "", location.pathname + location.search); route(); }
  });
});
document.getElementById("random").addEventListener("click", () => { const l = filtered(); if (!l.length) { toast("No champions match these filters"); return; } const c = l[Math.floor(Math.random() * l.length)]; if (mode === "champ") { sheetTab = "build"; FX.open(c.id); } else go(mode === "counter" ? "vs-" + c.id : "duo-" + c.id); });
/* In game: "zed, ahri, malph, jinx, thresh" adds the whole enemy team at once */
function addEnemies(names){
  const got = [], miss = [], had = [], full = [], toAlly = activeSide === "ally";
  for (const t of names) { const c = findChamp(t); if (!c) { miss.push(t.trim()); continue; } if (toAlly ? game.team.includes(c.id) || c.id === game.me : game.foes.includes(c.id)) { had.push(c.n); continue; } if (mirrorBlocked(c.id, toAlly ? "ally" : "foe")) { had.push(c.n); continue; } if (toAlly ? game.team.length >= 4 : game.foes.length >= 5) { full.push(c.n); continue; } activeSlot = null; if (toAlly) { game.team.push(c.id); arrange(game.team, game.apos, game.apin, allySlots(byId[game.me])); } else addFoe(c.id); got.push(c.n); }
  gameRole = "All"; activeSlot = null; activeSide = "foe"; renderRoles(); saveGame(); renderAll();
  toast([got.length ? `Added ${got.join(", ")}` : "", had.length ? `${had.join(", ")} already in` : "", full.length ? `team full, skipped ${full.join(", ")}` : "", miss.length ? `didn't find ${miss.join(", ")}` : ""].filter(Boolean).join(" · ") || "Nothing to add");
}
const qEl = qBox;
qEl.addEventListener("input", e => { query = e.target.value; renderGrid(); });
qEl.addEventListener("keydown", e => {
  if (e.key !== "Enter" || FIND.drops()) return;
  if (!query.trim()) return; /* Enter in an empty box used to open the first champion on the list */
  const f = [seek(query)[0], ...pickList()].find(c => c && pickList().includes(c)); if (!f) return;
  if (mode === "champ") FX.open(f.id); else go(mode === "counter" ? "vs-" + f.id : "duo-" + f.id); qEl.blur();
});
document.getElementById("back").addEventListener("click", closePanel);
/* Logo = home, like a website: clear search and filters, close anything open, and reload from the top. Mains and the current game are kept. */
document.getElementById("home").addEventListener("click", () => {
  store.set("rcs.role", "All"); store.set("rcs.view", "all"); store.set("rcs.easy", false); store.set("rcs.sort", false);
  try { sessionStorage.removeItem("rift.intro"); } catch {}
  try { history.replaceState(null, "", location.pathname + location.search); } catch {}
  scrollTo(0, 0); location.reload();
});
/* The × on the side panel (In game, Counter finder, Duos): close it so the list takes the full width */
document.getElementById("gpq").addEventListener("input", e => { pq = e.target.value; renderPicker(); });
document.getElementById("gpq").addEventListener("keydown", e => {
  if (e.key === "Escape") { e.stopPropagation(); closePicker(); }
  else if (e.key === "Enter") { const f = document.querySelector("#gpgrid [data-pick]"); if (f) pickGame(f.dataset.pick); }
  else if (e.key === "/") e.stopPropagation();
});
document.getElementById("pclose").addEventListener("click", () => { if (mode === "duo") { duoSheet = false; renderPanel(); } else closePanel(); });
document.getElementById("gshow").addEventListener("click", () => FX.match(() => { gameSheet = true; renderPanel(); document.getElementById("panelWrap").scrollTop = 0; }));
/* Full screen like an app. Browsers only allow it after a tap or key press, so the first one switches it on
   (unless it was turned off with the button, which is remembered under rcs.fs). */
(() => {
  const root = document.documentElement, btn = document.getElementById("fsb");
  const req = root.requestFullscreen || root.webkitRequestFullscreen, exit = document.exitFullscreen || document.webkitExitFullscreen;
  const can = !!req && (document.fullscreenEnabled || document.webkitFullscreenEnabled);
  if (!can) return;
  const isFs = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const enter = () => { try { const r = req.call(root, { navigationUI: "hide" }); if (r && r.catch) r.catch(() => {}); } catch {} };
  btn.hidden = false;
  const sync = () => { btn.setAttribute("aria-pressed", isFs()); btn.title = isFs() ? "Leave full screen" : "Full screen"; btn.setAttribute("aria-label", btn.title); };
  document.addEventListener("fullscreenchange", sync); document.addEventListener("webkitfullscreenchange", sync);
  btn.addEventListener("click", e => { e.stopPropagation(); if (isFs()) { store.set("rcs.fs", false); exit.call(document); } else { store.set("rcs.fs", true); enter(); } });
  /* only on phones and tablets: a computer's window (and the desktop app) stays the size you made it */
  if (store.get("rcs.fs", true) !== false && !window.riftHost && matchMedia("(pointer:coarse)").matches) {
    const first = e => { if (e.target.closest && e.target.closest("#fsb,label,input,select,textarea")) return; /* a file box needs the tap for itself */ if (e.type === "keydown" && e.key === "Escape") return; removeEventListener("pointerup", first, true); removeEventListener("keydown", first, true); if (!isFs()) enter(); };
    addEventListener("pointerup", first, true); addEventListener("keydown", first, true);
  }
})();
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && (SC.open || infoOpen)) { SC.open = infoOpen = false; renderScan(); renderInfo(); return; }
  if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(".sc-drop")) { e.preventDefault(); e.target.click(); return; }
  if (e.key === "Escape" && !document.getElementById("gpop").hidden) { hideGloss(); return; }
  if (e.key === "Escape" && document.getElementById("panelWrap").dataset.open === "true" && (matchMedia("(max-width:899.98px)").matches || document.body.dataset.view === "sheet")) closePanel();
});
window.addEventListener("hashchange", route);
scInput().addEventListener("change", e => { const f = e.target.files[0]; if (f) scRun(f); });
document.addEventListener("input", e => { if (e.target.id === "scq") { SC.q = e.target.value; const p = e.target.selectionStart; renderScan(); const i = document.getElementById("scq"); i.focus(); try { i.setSelectionRange(p, p); } catch {} } });
addEventListener("paste", e => { const f = [...((e.clipboardData && e.clipboardData.files) || [])].find(x => /^image\//.test(x.type)); if (f) { e.preventDefault(); if (mode !== "game") go("game"); scRun(f); } else if (SC.open && !/INPUT/.test(document.activeElement.tagName)) toast("No picture on your clipboard. Take a screenshot first."); });
{ const isFile = e => e.dataTransfer && [...e.dataTransfer.types].includes("Files"); let n = 0;
  addEventListener("dragenter", e => { if (isFile(e)) { n++; document.body.classList.add("dropping"); } }); addEventListener("dragleave", e => { if (isFile(e) && --n <= 0) { n = 0; document.body.classList.remove("dropping"); } });
  addEventListener("dragover", e => { if (isFile(e)) e.preventDefault(); }); addEventListener("drop", e => { if (!isFile(e)) return; e.preventDefault(); n = 0; document.body.classList.remove("dropping"); if (mode !== "game") go("game"); scRun(e.dataTransfer.files[0]); }); }
document.addEventListener("toggle", e => { if (e.target.classList && e.target.classList.contains("pchg")) pchgOpen = e.target.open; if (e.target.matches && e.target.matches("[data-why]")) whyOpen = e.target.open; }, true);

{ /* tell the layout how tall the top bar is, so the side panel and picker sit right under it */
  const bar = document.querySelector(".bar"), setH = () => document.documentElement.style.setProperty("--bar-h", bar.offsetHeight + "px");
  setH(); try { new ResizeObserver(setH).observe(bar); } catch { addEventListener("resize", setH); }
}
document.getElementById("patch").textContent = "Patch " + META.patch;
setTheme(theme, true);
document.getElementById("foot").innerHTML = `<strong>Know the matchup.</strong>Builds for League of Legends patch ${META.patch} on Summoner's Rift. Last updated ${META.updated}. Your mains, builds and games are saved on this device. <button type="button" class="linkish" data-info>Sources and patch details</button> Champion, item and rune art © Riot Games via Data Dragon; this page isn't affiliated with Riot Games.`;
renderRoles();
document.getElementById("count").textContent = "Loading champions…";
const assetURL = f => OFF ? OFF.files[f] : "assets/" + f;
const load = f => OFF ? Promise.resolve(OFF.json[f] || null) : fetch(f).then(r => r.ok ? r.json() : null).catch(() => null);
(async () => {
  /* Champion data is small and shows the list; the art/ability file is bigger, so the page draws as soon as the list arrives and fills in pictures when the rest lands. */
  let assets = null, assetsDone = false;
  const metaP = load("assets/meta.json").then(a => { assets = a; assetsDone = true; return a; });
  const bldP = Promise.all([load("builds.json"), load("stats.json"), load("kits.json"), load("moves.json")]).then(([b, s, kt, mv]) => { if (mv && mv.c) MOVES = mv; /* the combo tips on the Build tab read it too */ if (b && b.c) BLD = b; if (s && s.c) STAT = s; if (kt && kt.c) loadKits(kt); VIEWS.clear(); return true; });
  load("lessons.json").then(x => { if (x && x.c) { LSN = x; if (CHAMPS.length) renderPanel(); } });
  const chgP = load("changes.json");
  const champs = await load("champions.json");
  CHG = await Promise.race([chgP, new Promise(r => setTimeout(() => r(null), 1500))]);
  if (CHG && !Array.isArray(CHG.patches)) CHG = null;
  if (!CHG) chgP.then(x => { if (x && Array.isArray(x.patches) && !CHG) { CHG = x; if (CHAMPS.length) renderAll(); } });
  if (!champs) { document.getElementById("count").textContent = "Couldn't load the champion list. Reload the page to try again."; return; }
  await Promise.race([metaP, new Promise(r => setTimeout(r, 250))]);
  const bldNow = await Promise.race([bldP, new Promise(r => setTimeout(() => r(false), 700))]); if (!bldNow) bldP.then(() => { if (CHAMPS.length) renderAll(); });
  const useAssets = a => { A = a; if (A) { A.idx = Object.fromEntries(A.ids.map((id, i) => [id, i])); A.splashSet = new Set(A.splash); VIEWS.clear(); for (const [k, s] of Object.entries(A.sprites)) { document.documentElement.style.setProperty("--s-" + k, `url("${assetURL(s.file)}")`); } /* pictures come one after another, faces first: all at once, the faces waited for the big ability picture */ (async () => { for (const k of ["champ", "item", "sum", "rune", "abil"]) { const s = a.sprites[k]; if (!s) continue; const i = new Image(); i.src = assetURL(s.file); (useAssets.warm = useAssets.warm || []).push(i); await i.decode().catch(() => {}); } })(); } };
  CHAMPS = champs; useAssets(assets);
  if (!assetsDone) metaP.then(a => { if (a) { useAssets(a); renderAll(); } });
  byId = Object.assign(Object.create(null), Object.fromEntries(CHAMPS.map(c => [c.id, c])));
  byName = Object.assign(Object.create(null), Object.fromEntries(CHAMPS.map(c => [c.n, c])));
  favs = new Set([...favs].filter(id => byId[id]));
  if (location.hash.length > 1) route();
  else { syncModes(); renderAll(); }
  FX.ready(); addEventListener("rift:open", () => FX.curtain());
  /* optional extras that only exist when Rift is opened in Claude: reading a tricky screenshot, and saving a file */
  if (!OFF && window.claude && window.claude.use) {
    window.claude.use("sample").then(async s => { const l = s && await s.limits().catch(() => null); if (l && l.images) { SC.ai = s; if (SC.open) renderScan(); } }).catch(() => {});
    window.claude.use("downloads").then(d => { DL = d; if (infoOpen) renderInfo(); }).catch(() => {});
  }
})();
