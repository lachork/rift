/* ===== Smarter next buy, and the mini in-game window =====
   Next buy: what's left to pay for your next item once the parts you already own count, and what you can buy right now
   ("Infinity Edge: 1,725g to go (you have B. F. Sword)", "You can finish Infinity Edge now", "Buy Pickaxe now, 875g").
   Mini window (desktop): a small always-on-top window for a second monitor with your next buy, your six items, the enemy to watch and the
   clock. It's this same page opened with ?mini=1: it only shows things, never saves or changes anything (the main window does that). */
const MINI = new URLSearchParams(location.search).get("mini") === "1";
/* the gold still needed for an item, given what you own (each owned part counts once, parts of parts too),
   and the parts you can buy right now with the gold you have: the biggest first, as many as fit */
function buyPlan(target, owned, money){
  if (!A || !A.itemMeta[target]) return null; const bag = [...(owned || [])];
  const take = n => { const i = bag.indexOf(n); if (i < 0) return false; bag.splice(i, 1); return true; };
  const have = [], open = []; /* parts you own, and parts still to buy (with what they'd cost on their own) */
  const walk = (n, top, up) => { if (!top && take(n)) { have.push(n); return 0; } const m = A.itemMeta[n] || {}, parts = Array.isArray(m.c) ? m.c.filter(x => A.itemMeta[x]) : [], combine = Math.max(0, gold(n) - parts.reduce((t, x) => t + gold(x), 0));
    const me = top ? null : { n, cost: 0, g: gold(n), leaf: !parts.length, up }; let cost = combine; for (const x of parts) cost += walk(x, false, me ? [...up, me] : up); if (me) { me.cost = cost; open.push(me); } return cost; };
  const toGo = walk(target, true, []), cash = Number.isFinite(Number(money)) ? Math.floor(Number(money)) : null;
  const can = cash != null && cash >= toGo, parts = [];
  if (cash != null && !can) { let left = cash; for (const x of open.filter(x => x.cost > 0).sort((a, b) => b.g - a.g || a.cost - b.cost)) { if (x.cost > left || parts.some(p => x.up.includes(p) || p.up.includes(x))) continue; parts.push(x); left -= x.cost; } }
  return { n: target, toGo, have, can, part: parts[0] || null, parts, cash };
}
/* this game's first back (the cheap anti-heal part, or Seeker's Armguard), from the same plan the In game tab shows */
const firstBackOf = (() => { let key = "", fb = null; return v => { const foes = game.foes.map(id => byId[id]).filter(Boolean), k = [v.bid, game.me, game.foes.join(), (game.team || []).join(), JSON.stringify(game.pos || {})].join("|");
  if (k !== key) { key = k; fb = null; try { if (foes.length) { const st = upgradePath(v, foes, analyze(v, foes)), s = st.find(x => x.stage === "First back"), it = s && s.items.find(x => x.game); fb = it ? it.n : null; } } catch { fb = null; } } return fb; }; })();
/* the next item in your build you don't own yet, and what to do about it */
function nextBuyInfo(money){
  const v = typeof gameView === "function" ? gameView() : null; if (!v || !liveInv || liveInv.c !== game.me) return null;
  const own = new Set(liveInv.names), line = [v.core[0], v.b, ...v.core.slice(1), ...v.lt].filter(Boolean);
  const boots = liveInv.names.some(x => BOOTSN.test(x) && finished(x) && x !== "Boots"); /* League sells one pair of finished boots: any pair you own counts */
  /* a finished item you bought that isn't in the build stands in for the next one you haven't bought (the main window asks which; the mini window can't) */
  let extra = liveInv.names.filter(x => finished(x) && !BOOTSN.test(x) && !line.includes(x) && gold(x) >= 2000).length, n = null;
  for (const x of line) { if (own.has(x) || boots && x === v.b) continue; if (x !== v.b && extra > 0) { extra--; continue; } n = x; break; }
  if (!n) return { done: true, line, own };
  /* before your first item is done: this game's first back comes first, if you don't have it yet */
  if (n === v.core[0]) { const fb = firstBackOf(v); if (fb && A.itemMeta[fb] && !own.has(fb) && !line.slice(1).some(x => own.has(x) && (A.itemMeta[x].c || []).includes(fb))) { const p = buyPlan(fb, liveInv.names.filter(x => !finished(x) || x === fb), money); if (p) return { ...p, line, own, early: 1 }; } }
  const p = buyPlan(n, liveInv.names.filter(x => !finished(x) || x === n), money); return p && { ...p, line, own };
}
/* "Boots and 2 Daggers" */
const partList = l => nameList([...new Set(l)].map(n => { const c = l.filter(x => x === n).length; return c > 1 ? `${c} ${n}${/s$/.test(n) ? "" : "s"}` : n; }));
function nextBuyText(i){
  if (!i) return ""; if (i.done) return "Full build";
  const g = x => Math.round(x).toLocaleString() + "g";
  if (i.can) return `You can ${i.early ? "buy" : "finish"} ${i.n} now`;
  if (i.parts && i.parts.length > 1) return `${i.n}: ${g(i.toGo)} to go. Buy ${partList(i.parts.map(p => p.n))} (${g(i.parts.reduce((t, p) => t + p.cost, 0))})`;
  if (i.part) return `${i.n}: ${g(i.toGo)} to go. Buy ${i.part.n} (${g(i.part.cost)})`;
  return `${i.n}: ${g(i.toGo)} to go${i.have.length ? ` (you have ${nameList(i.have)})` : ""}`;
}
/* the item lineup on the In game tab marks your next buy */
{ let q = 0; const mark = () => { q = 0; if (mode !== "game" || MINI) return; const i = nextBuyInfo(ref0().gold); for (const li of document.querySelectorAll("#panel .lineup li")) { const nm = li.querySelector(".lnm"), on = !!(i && !i.done && nm && nm.textContent.trim() === i.n); li.classList.toggle("nextb", on); if (on) li.dataset.nb = i.can ? "Can finish" : `${Math.round(i.toGo).toLocaleString()}g to go`; else delete li.dataset.nb; } };
  const pan = document.getElementById("panel"); if (pan) new MutationObserver(() => { if (!q) q = requestAnimationFrame(mark); }).observe(pan, { childList: true }); window.riftMarkNext = () => { if (!q) q = requestAnimationFrame(mark); }; }
/* the live gold, kept by the desktop shell (ref.live.gold); the page itself has none */
const ref0 = () => (window.RIFT_SHELL && window.RIFT_SHELL.ref && window.RIFT_SHELL.ref.live) || {};
/* ----- the mini window ----- */
let miniT = { at: 0, time: 0 }, miniState = "waiting";
function miniHTML(){
  const me = byId[game.me], v = me ? gameView() : null, foes = (game.foes || []).map(id => byId[id]).filter(Boolean);
  if (!me || !v) return `<div class="mn-wait"><svg class="sigil" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 2 28 9v14l-12 7L4 23V9z" fill="none" stroke="var(--gold)" stroke-width="2"/></svg><strong>${miniState === "game" ? "Reading your match…" : "Waiting for your match"}</strong><span>${miniState === "game" ? "Getting your items and gold…" : "With Auto-record games on, this fills in by itself when your match starts."}</span></div>`;
  const i = nextBuyInfo(ref0().gold), own = new Set(liveInv && liveInv.c === game.me ? liveInv.names : []);
  let watch = null; try { if (foes.length && KIT && A && A.base) { const a = analyze(v, foes), st = upgradePath(v, foes, a), top = st.danger && st.danger[0]; if (top) { const an = (st.answers || []).find(x => x.f === top.f) || {}; watch = { c: top.f, why: String(an.note || top.f.vs || "").split(/(?<=[.!?])\s/)[0] }; } } } catch {}
  const six = [v.core[0], v.b, ...v.core.slice(1), ...v.lt].filter(Boolean).slice(0, 6), mm = Math.floor(miniT.time / 60), ss = Math.floor(miniT.time % 60);
  return `<header class="mn-h">${champPic(me, 34)}<strong>${esc(me.n)}</strong><span class="mn-clock" aria-label="Game time">${miniState === "game" ? `${mm}:${String(ss).padStart(2, "0")}` : "–:––"}</span></header>
    <section class="mn-next${i && i.can ? " can" : ""}"><small>Next buy</small>${i && !i.done ? `<div class="mn-ni">${itemIco(i.can || !i.part ? i.n : i.part.n, 40)}<span><b>${esc(i.can ? `${i.early ? "Buy" : "Finish"} ${i.n}` : i.part ? `Buy ${partList(i.parts.map(p => p.n))} · ${Math.round(i.parts.reduce((t, p) => t + p.cost, 0)).toLocaleString()}g` : `Save for ${i.n}`)}</b><em>${esc(i.can ? "You have the gold. Back when it's safe" : `${i.n}: ${Math.round(i.toGo).toLocaleString()}g to go`)}</em></span></div>` : `<p>${i ? "Full build" : "Shows once your match starts"}</p>`}${Number.isFinite(Number(ref0().gold)) && miniState === "game" ? `<span class="mn-gold">${Math.floor(Number(ref0().gold)).toLocaleString()}g</span>` : ""}</section>
    <ol class="mn-items">${six.map(n => `<li class="${own.has(n) ? "got" : ""}${i && i.n === n ? " nx" : ""}" title="${esc(n)}${own.has(n) ? ": done" : ""}">${itemIco(n, 36)}${own.has(n) ? `<i aria-label="done">${ICON.check}</i>` : ""}</li>`).join("")}</ol>
    ${watch ? `<section class="mn-watch"><small>Watch out for</small><div>${champPic(watch.c, 30)}<span><b>${esc(watch.c.n)}</b>${watch.why ? `<em title="${esc(watch.why)}">${esc(watch.why)}</em>` : ""}</span></div></section>` : ""}`;
}
function renderMini(){ if (!MINI) return; let b = document.getElementById("minibox"); if (!b) { b = document.createElement("main"); b.id = "minibox"; b.setAttribute("aria-label", "Rift mini window"); document.body.append(b); } b.innerHTML = miniHTML(); }
if (MINI) {
  document.documentElement.dataset.mini = "1"; document.title = "Rift mini";
  /* the main window keeps the game; this window just follows it */
  addEventListener("storage", e => { if (e.key !== "rcs.game" && e.key !== "rcs.swaps") return; try { const g = JSON.parse(e.newValue);
    if (e.key === "rcs.game" && g && Array.isArray(g.foes)) game = g;
    if (e.key === "rcs.swaps" && g && typeof g === "object" && !Array.isArray(g)) { /* a swap you just told the main window about */
      for (const c of Object.keys(mySwaps)) delete mySwaps[c]; for (const [c, m] of Object.entries(g)) if (m && typeof m === "object" && !Array.isArray(m)) { const o = {}; for (const [f, t] of Object.entries(m)) if (typeof t === "string" && t !== f) o[f] = t; mySwaps[c] = o; }
      if (typeof bestCache !== "undefined") bestCache.clear(); } } catch {} renderMini(); });
  setInterval(() => { if (miniState === "game" && miniT.at) { miniT.time += (performance.now() - miniT.at) / 1000; miniT.at = performance.now(); const c = document.querySelector(".mn-clock"); if (c) c.textContent = `${Math.floor(miniT.time / 60)}:${String(Math.floor(miniT.time % 60)).padStart(2, "0")}`; } }, 1000);
  const w = setInterval(() => { if (CHAMPS.length && A && BLD && KIT) { clearInterval(w); renderMini(); } }, 150);
}
/* a match update from the desktop app, in the mini window */
function miniLive(m){
  if (!MINI || !m) return; if (m.state) miniState = m.state;
  const g = m.game; if (g && g.rift) { miniState = "game"; miniT = { at: performance.now(), time: Number(g.time) || 0 }; const p = g.players.find(x => x.me), c = p && (CHAMPS.find(x => x.id.toLowerCase() === String(p.id || "").toLowerCase()) || byName[p.name]); if (c) setLiveInv(c.id, p.items); if (Number.isFinite(g.gold)) { const r = ref0(); r.gold = g.gold; } }
  if (g && g.result) miniState = "waiting"; renderMini();
}
