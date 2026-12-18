/* Rift's small in-game window. It only shows what the main Rift window sends it (desktop/main.js passes it along): the game clock,
   your next buy, your build and the enemy to watch. It works nothing out itself, reads nothing, and can't reach anything but its own window. */
(() => {
  const M = window.riftMini, $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const pic = (style, cls) => { const s = el("span", cls); if (typeof style === "string" && style.length < 400 && /^width:\d+px;height:\d+px;background-image:url\(assets\/[\w.-]+\);[\w\s:;.\-%]*$/.test(style)) s.style.cssText = style; return s; };
  const mmss = t => { t = Math.max(0, Math.floor(Number(t) || 0)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`; };
  let last = null, clockAt = 0, clock = null;
  function draw(s) {
    last = s; const body = $("b"); body.replaceChildren();
    if (!s || s.state !== "game") { $("clk").textContent = ""; body.append(el("p", "wait", !s || s.state === "off" ? "Turn on Auto-record games in Rift and this fills in when your match starts." : s.state === "waiting" ? "Waiting for your next match." : s.state === "other" ? "This mode isn't tracked (ARAM, Arena, practice)." : "Rift is looking for your match.")); return; }
    clock = Number(s.clock) || 0; clockAt = Date.now(); tick();
    if (s.next) { const n = el("section", "nx"); n.append(pic(s.next.ico, "ic big")); const t = el("div"); t.append(el("small", "", s.next.done ? "Your build" : "Next buy"), el("strong", "", s.next.n || ""), el("span", "say", s.next.say || "")); n.append(t); body.append(n); }
    if (Array.isArray(s.items) && s.items.length) { const r = el("div", "row"); for (const it of s.items.slice(0, 7)) { const w = el("span", "it" + (it.own ? " own" : "") + (it.next ? " next" : "")); w.title = it.n || ""; w.append(pic(it.ico, "ic")); r.append(w); } body.append(r); }
    if (Array.isArray(s.watch) && s.watch.length) { const w = s.watch[0], x = el("section", "wt"); x.append(pic(w.pic, "ic face")); const t = el("div"); t.append(el("small", "", "Watch out for"), el("strong", "", w.n || ""), el("span", "say", w.why || "")); x.append(t); body.append(x); }
    if (Number.isFinite(s.gold)) body.append(el("p", "gold", `${Math.floor(s.gold).toLocaleString()} gold`));
  }
  function tick() { if (!last || last.state !== "game") return; $("clk").textContent = mmss(clock + (Date.now() - clockAt) / 1000); }
  setInterval(tick, 1000);
  $("x").addEventListener("click", () => M.close()); $("open").addEventListener("click", () => M.main());
  M.onState(s => { if (s && typeof s === "object") draw(s); }); M.ready(); draw(null);
})();
