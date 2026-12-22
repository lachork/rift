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
