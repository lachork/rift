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
  const cover = () => { const on = wrapEl.dataset.open === "true" && (document.body.dataset.view === "sheet" || innerWidth < 900); for (const el of behind()) el.inert = on; };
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
