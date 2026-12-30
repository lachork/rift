/* ===== The normal build, what changed on it, and the last six =====
   Three things you can see at a glance during a match:
     normal   the build as it was planned from the ten champions, before anyone bought anything
     changes  what this game's build has that the normal one doesn't, what it replaced, why, and at what time in the match that happened
     last     once every item is finished: the best six against what the enemies own right now, and which of yours to sell for it, the biggest gain first
   The last six are judged as a finished build (CALC.score at the last stage, the set rules, and what their items call for: REACT.asks), not as something you still have to grow into. */
const FINAL = (() => {
  const boot = n => BOOTSN.test(n), foesOf = () => foesNow(), keyOf = (me, foes) => [teamKey(inSeat(me), foes), tapped(me) || "best", JSON.stringify(mySwapsOf(me.id)), game.lk || ""].join("|");
  const namesOf = (v, foes) => upgradePath(v, foes, analyze(v, foes)).filter(x => x.stage.startsWith("Item") || x.stage === "Boots").map(x => x.items[0].n);

  /* ----- the normal build ----- */
  const base = new Map();
  function normal(me, foes){
    const k = keyOf(me, foes); if (base.has(k)) return base.get(k); let l = [];
    const was = [liveInv, liveFoes, foeFeed, game.have]; try { liveInv = null; liveFoes = null; foeFeed = true; game.have = []; REACT.aside(() => { l = namesOf(gameView(), foes); }); } catch {} finally { [liveInv, liveFoes, foeFeed, game.have] = was; }
    if (base.size > 20) base.clear(); base.set(k, l); return l;
  }

  /* ----- what changed on it. names: the build as it is now ----- */
  const seen = new Map(), clockNow = () => { const R = liveR(), t = R && R.state === "game" ? Number(R.time) : NaN; return Number.isFinite(t) ? t : null; };
  function changes(me, foes, v, names){
    if (!foes.length || !v || v.std || !names.length || me.id !== game.me) return null; const was = normal(byId[me.id], foes); if (!was.length) return null;
    const own = mineNow(me) || [], add = names.filter(n => !was.includes(n)), gone = was.filter(n => !names.includes(n)), list = [];
    for (const n of add) { const r = (v.react || []).find(c => c.n === n && c.out && gone.includes(c.out)), i = r ? gone.indexOf(r.out) : gone.findIndex(g => boot(g) === boot(n)); list.push({ n, out: i < 0 ? null : gone.splice(i, 1)[0], own: own.includes(n), why: (v.because || {})[n] || "" }); }
    /* the same item, but bought sooner than the normal build says */
    for (const c of v.react || []) if (c.k === "up" && !own.includes(c.n) && was.includes(c.n) && names.indexOf(c.n) < was.indexOf(c.n) && !list.some(x => x.n === c.n)) list.push({ n: c.n, sooner: names.indexOf(c.n) + 1, own: false, why: c.why });
    list.sort((p, q) => p.own - q.own); const k = keyOf(me, foes), sig = list.map(x => x.n + (x.sooner ? "^" : "")).sort().join(), S = seen.get(k), t = clockNow(); let at = S ? S.at : null, fresh = S ? S.fresh : [];
    if (!S || S.sig !== sig) { const old = S ? S.sig.split(",") : []; at = list.length && t != null ? t : null; fresh = S ? list.filter(x => !x.own && !old.includes(x.n + (x.sooner ? "^" : ""))).map(x => x.n) : []; if (seen.size > 20) seen.clear(); seen.set(k, { sig, at, fresh }); }
    return { was, list, at, fresh };
  }

  /* ----- the last six ----- */
  const memo = new Map(), kept = new Map(), GAIN = .03, TOTAL = .04, SELL = .7; /* League gives back 70% of what a finished item cost */
  function last(me, foes){
    const own = (mineNow(me) || []).filter(n => !boot(n)), bt = (mineNow(me) || []).find(boot) || "", N = foes.length ? REACT.now(foes) : null; if (own.length < 5 || !N || !KIT || !A.base || foes.some(f => !A.base[f.id])) return null;
    const k0 = keyOf(me, foes), k = k0 + "|" + N.k + "|" + own.join() + bt; if (memo.has(k)) return memo.get(k); let out = null;
    try {
      const c = inSeat(byId[me.id]), X = nowCtx(byId[me.id], foes), X0 = (bestFor(byId[me.id], foes) || {}).X || X, E = CALC.kitOf(c).k === "E", R = CALC.rules(X), song = liveInv && liveInv.c === me.id && liveInv.names.includes("Bloodsong") ? ["Bloodsong"] : [];
      const on = REACT.asks(X, X0, c, N, own, 0).filter(a => a.s >= .35), J = l => (E ? .35 * l.reduce((t, n) => t + (CALC.AURA[n] ? CALC.AURA[n](X) : 0), 0) + .25 * CALC.score(X, [...l, bt].filter(Boolean), 2) : CALC.score(X, [...l, bt].filter(Boolean), 2) - R.rulePen(l)) + REACT.W * on.reduce((t, a) => t + (a.neg ? 0 : a.s * Math.max(0, ...l.map(a.ans))), 0);
      const sig = new Set(REACT.ranked(c).sig), pool = CALC.pool(c, null, false, X).filter(n => GATE.available(n) && !boot(n)), fits = (l, n) => !l.includes(n) && CALC.legal(l, n) && !GATE.unique([...l, ...song], n) && GATE.ok(c, l, n);
      const okSet = (l, was) => !GATE.setFits(c, l, was) && (R.defOK(l) || !R.defOK(was));
      /* one swap at a time, the biggest gain first; then the whole search's own answer, when that is clearly better still */
      const climb = to => { let cur = [...own], u = J(cur); const s = [];
        for (let i = 0; i < own.length; i++) { let b = null, bu = u + GAIN; for (const o of cur) { if (sig.has(o) || s.some(x => x.n === o)) continue; const rest = cur.filter(x => x !== o); for (const n of to || pool) { if (s.some(x => x.out === n) || !fits(rest, n)) continue; const l = cur.map(x => x === o ? n : x), v = J(l); if (v > bu && okSet(l, cur)) { bu = v; b = { l, out: o, n, gain: v - u }; } } } if (!b) break; cur = b.l; u = bu; s.push(b); }
        return { l: cur, u, s }; };
      const u0 = J(own); let T = climb(); const S = CALC.solve(X, { flat: 1, boots: bt || undefined, room: own.length, keep: own.filter(n => sig.has(n)), beam: 8 }), G = S && gateR(c, X, S); if (G && G.order.length === own.length) { const P = climb(G.order); if (P.u > T.u + .02) T = P; }
      /* what it said a moment ago stays unless this is clearly better */
      const old = kept.get(k0); if (old && old.length === own.length && old.join() !== T.l.join() && old.every(n => own.includes(n) || pool.includes(n))) { const P = climb(old); if (P.s.length && P.u > T.u - .025) T = P; }
      if (T.u - u0 < TOTAL) T = { l: own, u: u0, s: [] }; kept.set(k0, T.l); if (kept.size > 20) kept.clear();
      let cur = own; const swaps = T.s.map(x => { const r = l => CALC.rate(X, [...l, bt].filter(Boolean)), a = r(x.l), b = r(cur), d = pctMore(a.kill, b.kill), s = pctMore(a.live, b.live), ask = on.filter(q => !q.neg && q.ans(x.n) >= .5 && !cur.some(o => q.ans(o) >= .5)).sort((p, q) => q.s - p.s)[0], head = ask ? ask.say(0, x.n).split(/, so |, and this |: this /)[0] : ""; cur = x.l;
        const num = d >= 2 && d >= s ? `This does ${d}% more damage than ${x.out}` : s >= 2 ? `With this you live ${s}% longer than with ${x.out}` : `This does more here than ${x.out}`; return { out: x.out, n: x.n, cost: Math.max(0, gold(x.n) - Math.round(gold(x.out) * SELL)), why: `${head ? head + ". " : ""}${num}${head ? "" : " against what they own now"}.` }; });
      out = { own, boots: bt, list: T.l, swaps };
    } catch (e) { console.warn("final", e); }
    if (memo.size > 30) memo.clear(); memo.set(k, out); if (out && out.swaps.length) half.set(k0, { own, ...out.swaps[0] }); return out;
  }
  /* you've sold the old item and not bought the new one yet: the new one keeps its place in the build, so Rift doesn't send you back to what you just sold */
  const half = new Map();
  function hold(me, foes, v){
    if (!v || me.id !== game.me || !half.size || !foes.length) return v; const h = half.get(keyOf(me, foes)); if (!h) return v; const own = (mineNow(me) || []).filter(n => !boot(n)), l = [...v.core, ...v.lt];
    if (own.includes(h.out) || own.includes(h.n) || own.length !== h.own.length - 1 || !own.every(n => h.own.includes(n)) || l.includes(h.n)) return v; const i = l.findIndex(n => !own.includes(n)); if (i < 0) return v; const o = [...l]; o[i] = h.n;
    return { ...v, core: o.slice(0, 3), lt: o.slice(3), ...(v.fixed ? { fixed: o.slice(1) } : {}), because: { ...(v.because || {}), [h.n]: h.why }, sit: (v.sit || []).filter(([, n]) => !o.includes(n)) };
  }

  /* ----- on the page -----
     The normal build keeps the look it always had. The build for the end of this game, once it's a different one, stands under it on gold:
       changed   the row Rift follows (with everything on it that moves) is the gold one, and the normal build is drawn above it. In the page's order it comes second, so whatever
                 looks for "the row" (liveShopTick, flow-bag.js) finds the one that counts
       finished  the row is your own six, and the best six against what they own now stand under it on gold */
  const mm = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
  const still = (l, own, cls, mark = () => "") => `<ol class="lineup six${l.length === 7 ? " seven" : ""} ${cls}">${l.map((n, i) => `<li class="${own.includes(n) ? "own" : mark(n) ? "isnew" : ""}" data-gx="${esc(itemTip(n))}"><div class="lq"><span class="ln">${i + 1}</span>${itemIco(n, 42)}<span class="lnm">${esc(n)}</span>${mark(n) ? `<span class="swpt">${mark(n)}</span>` : ""}</div></li>`).join("")}</ol>`;
  const mode0 = (C, L) => L ? L.swaps.length ? "last" : "best" : C && C.list.some(x => !x.own) ? "changed" : "";
  const chk = foes => clockNow() != null && REACT.now(foes) ? `<span class="fz-t">Checked against their items at <span data-chk>${mm(clockNow())}</span></span>` : "";
  const why = l => l.length ? `<div class="fz-w">${l.slice(0, 2).map(([h, t]) => `<p class="fz-c"><b>${h}</b>${t ? ` <small>${esc(t)}</small>` : ""}</p>`).join("")}${l.length > 2 ? `<p class="fz-c"><small>And ${l.length - 2} more.</small></p>` : ""}</div>` : "";
  /* row: the row Rift follows, as the page draws it */
  function html(me, foes, C, L, row){
    const m = mode0(C, L), own = mineNow(me) || [];
    if (m === "changed") return `<div class="fz" role="group" aria-label="End-game build"><div class="fz-h"><strong>End-game build${C.at != null ? `, changed at ${mm(C.at)}` : ""}</strong>${chk(foes)}</div>${row}${why(C.list.filter(x => !x.own).map(x => [x.sooner ? `${esc(x.n)} sooner.` : x.out ? `${esc(x.n)} instead of ${esc(x.out)}.` : `${esc(x.n)} added.`, x.why]))}</div>${still(C.was, own, "was")}`;
    if (m === "last") { const l = [...L.list]; if (L.boots) l.splice(1, 0, L.boots); return `${row}<div class="fz last" role="group" aria-label="Best end-game build"><div class="fz-h"><strong>Best end-game build against them</strong>${chk(foes)}</div>${still(l, own, "best", n => own.includes(n) ? "" : "Buy")}${why(L.swaps.map(x => [`Sell ${esc(x.out)}, buy ${esc(x.n)}.`, x.why]))}</div>`; }
    if (m === "best") return `<div class="fz" role="group" aria-label="Best end-game build"><div class="fz-h"><strong>This is the best end-game build against them</strong>${chk(foes)}</div>${row}</div>`;
    const t = chk(foes); return row + (t ? `<div class="fz-ok">${t}</div>` : "");
  }
  const tick = () => { const e = document.querySelector("#panel [data-chk]"), t = clockNow(); if (e && t != null) e.textContent = mm(t); };
  /* for the small window: the newest change, or the next swap */
  function brief(me){
    const foes = foesOf(), v = gameView(); if (!v || !foes.length) return null; const C = changes(me, foes, v, buyLine(me.id).names), x = C && C.list.find(c => !c.own && C.fresh.includes(c.n)) || C && C.list.find(c => !c.own); if (!x) return null;
    return { n: x.n, out: x.out, sooner: !!x.sooner, why: x.why, at: C.at, more: C.list.filter(c => !c.own).length - 1 };
  }
  return { normal, changes, last, hold, html, tick, brief, mm, reset: () => { base.clear(); seen.clear(); memo.clear(); kept.clear(); half.clear(); } };
})();
