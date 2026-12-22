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
