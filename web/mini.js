/* Rift's live game in its own window (for a second monitor). It only shows what the main Rift window sends it (desktop/main.js passes it along): the game clock,
   your next buy, your next skill point, the next objective, your build and the enemy to watch. It works nothing out itself, reads nothing, and can't reach anything but its own window. */
(() => {
  const M = window.riftMini, $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const pic = (style, cls) => { const s = el("span", cls); if (typeof style === "string" && style.length < 400 && /^width:\d+px;height:\d+px;background-image:url\(assets\/[\w.-]+\);[\w\s:;.\-%]*$/.test(style)) s.style.cssText = style; return s; };
  const mmss = t => { t = Math.max(0, Math.floor(Number(t) || 0)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`; };
  let last = null, clockAt = 0, clock = null, obWas = "";
  /* figures that turn when they change (the same idea as Rift's flow-nums.js, in a few lines): only the ones that changed move, for a third of a second. While you play, this window is behind League, so the
     seconds and the slow trickle of gold simply change; only a real jump (a kill, a tower, something bought) turns. The text is always the real number: the figure that leaves is drawn by CSS */
  const still = matchMedia("(prefers-reduced-motion:reduce)"), calm = () => { try { return still.matches || /off|lite/.test(localStorage.getItem("rcs.fx") || ""); } catch { return still.matches; } }, num = t => Number(t.replace(/[^\d]/g, ""));
  function turn(e, was, now, down) {
    if (e._t === now) return; e._t = now; clearTimeout(e._q); if (!was || !/\d/.test(was) || !/\d/.test(now) || document.hidden || calm()) { e.textContent = now; return; }
    const n = now.length, a = was.padStart(n).slice(-n); let plain = "", k = 0; const out = []; for (let i = 0; i < n; i++) { if (a[i] === now[i] || !/\d/.test(now[i])) { plain += now[i]; continue; } if (plain) out.push(plain); plain = ""; const d = el("span", "d" + (down ? " dn" : "")); d.dataset.o = a[i].trim(); d.append(el("i", "", now[i])); out.push(d); k++; } if (plain) out.push(plain);
    if (!k) { e.textContent = now; return; } out.filter(x => x.style).reverse().forEach((x, i) => x.style.setProperty("--d", i * 24 + "ms")); e.replaceChildren(...out); e._q = setTimeout(() => { e.textContent = now; }, 420 + k * 24);
  }
  const awake = () => document.hasFocus();
  function draw(s) {
    last = s; const body = $("b"); body.replaceChildren();
    if (!s || s.state !== "game") { for (const e of [$("clk"), $("gold")]) turn(e, "", ""); obWas = ""; body.append(el("p", "wait", !s || s.state === "off" ? "Turn on Auto-record games in Rift and this fills in when your match starts." : s.state === "waiting" ? "Waiting for your next match." : s.state === "other" ? "This mode isn't tracked (ARAM, Arena, practice)." : "Rift is looking for your match.")); return; }
    clock = Number(s.clock) || 0; clockAt = Date.now(); tick(); { const g = $("gold"), a = g._t || "", b = Number.isFinite(s.gold) ? `${Math.floor(s.gold).toLocaleString()}g` : ""; turn(g, awake() || Math.abs(num(b) - num(a)) >= 100 ? a : "", b, num(b) < num(a)); }
    if (s.next) { const n = el("section", "nx"); n.append(pic(s.next.ico, "ic big")); const t = el("div"); t.append(el("small", "", s.next.label || ""), el("strong", "", s.next.head || ""), el("span", "say", s.next.sub || "")); if (s.next.why) t.append(el("span", "say", String(s.next.why).slice(0, 120))); n.append(t); body.append(n); }
    if (s.change && s.change.n) { const c = s.change, x = el("section", "chg"), t = el("div"), p = el("span", "pr"); if (c.was) { p.append(pic(c.was, "ic was"), el("i", "", "→")); } p.append(pic(c.ico, "ic")); x.append(p); t.append(el("small", "", `Build changed${Number.isFinite(c.at) ? ` at ${mmss(c.at)}` : ""}${c.more > 0 ? `, and ${c.more} more` : ""}`), el("strong", "", c.n), el("span", "say", c.sooner ? "sooner than in the normal build" : c.out ? `instead of ${c.out}` : "added to the normal build")); if (c.why) t.append(el("span", "say", String(c.why).slice(0, 120))); x.append(t); body.append(x); }
    if (s.skill || s.obj) { const r = el("p", "facts"); /* your next skill point and the next objective, on one line */
      if (s.skill) { const k = el("span", "sk"); k.append(`Level ${Number(s.skill.lv) || 1}: `, el("b", "", s.skill.k || ""), s.skill.n ? ` ${s.skill.n}` : ""); k.title = k.textContent; r.append(k); }
      if (s.obj) { const o = el("span", "ob"); o.append(`${s.obj.n || ""} `, el("b", "", "")); o.lastChild.id = "obt"; r.append(o); } body.append(r); tick(); }
    if (Array.isArray(s.items) && s.items.length) { const r = el("div", "row"); for (const it of s.items.slice(0, 7)) { const w = el("span", "it" + (it.own ? " own" : "") + (it.next ? " next" : "")); w.title = it.n || ""; w.append(pic(it.ico, "ic")); r.append(w); } body.append(r); }
    if (Array.isArray(s.watch) && s.watch.length) { const w = s.watch[0], x = el("section", "wt"); x.append(pic(w.pic, "ic face")); const t = el("div"); t.append(el("small", "", "Watch out for"), el("strong", "", w.n || ""), el("span", "say", w.why || "")); x.append(t); body.append(x); }
  }
  function tick() { if (!last || last.state !== "game") return; const t = clock + (Date.now() - clockAt) / 1000, o = $("obt"); const c = $("clk"), f = awake(); turn(c, f ? c._t : "", mmss(t)); if (o && last.obj) { const s = Math.ceil(Number(last.obj.at) - t); const b = s > 0 ? mmss(s) : "now"; turn(o, f ? o._t || obWas : "", b, true); obWas = b; } }
  setInterval(tick, 1000);
  M.onState(s => { if (s && typeof s === "object") draw(s); }); M.ready(); draw(null);
})();
