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
