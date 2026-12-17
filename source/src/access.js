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
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-info],[data-scan]"); if (b) dlgFrom = b.matches("[data-info]") ? "[data-info]" : "[data-scan]"; }, true);
/* after a redraw, keep the keyboard on the control that was just used */
const KEEP_FOCUS = ["data-gitem", "data-gbuild", "data-bt", "data-gtab", "data-stab", "data-lane", "data-lvs", "data-timer", "data-clk", "data-lsn", "data-pinb"];
let lastKey = 0; document.addEventListener("keydown", () => { lastKey = Date.now(); }, true); document.addEventListener("pointerdown", () => { lastKey = 0; }, true);
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("button"); if (!b || Date.now() - lastKey > 800) return; const a = KEEP_FOCUS.find(k => b.hasAttribute(k)); if (!a) return; const q = `[${a}="${CSS.escape(b.getAttribute(a))}"]`;
  setTimeout(() => { if (!document.activeElement || document.activeElement === document.body) { const n = document.querySelector("#panel " + q) || document.querySelector(q); if (n) n.focus({ preventScroll: true }); } }, 60); }, true);
/* keyboard only: opening a champion moves you onto its page, and leaving it puts you back on its card, so you never land on something hidden */
let keyFrom = null, keyRow = null; /* the row (#recent, #favs or #grid) the keyboard opened a champion from, noted when the key is pressed, before the list redraws */
document.addEventListener("keydown", () => { const a = document.activeElement, r = a && a.closest && a.closest("#recent,#favs,#grid"); keyRow = r ? r.id : null; }, true);
function keyFocus(prev){ if (Date.now() - lastKey > 1500) return; const row = keyRow; setTimeout(() => {
  if (mode === "champ" && current && current !== prev) { keyFrom = row; const h = document.querySelector("#panel .hero h2"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  else if (prev && !current && mode === "champ") { const q = `[data-pick="${CSS.escape(prev)}"]`, rows = [keyFrom, "favs", "grid"].filter(Boolean), c = rows.map(r => document.querySelector(`#${r} ${q}`)).find(e => e && e.offsetParent); if (c) c.focus(); } }, 80); }
/* the first Tab offers a jump past the header and filters, straight to the champions */
{ const k = document.createElement("button"); k.type = "button"; k.className = "skiplink"; k.textContent = "Skip to the champions";
  k.addEventListener("click", () => { if (mode !== "champ" || current) go(""); setTimeout(() => { const c = [...document.querySelectorAll("#favs [data-pick],#grid [data-pick]")].find(e => e.offsetParent); if (c) c.focus(); }, 60); });
  document.body.prepend(k); }
