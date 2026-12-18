/* ===== The champion tabs stay at the top while you read a long page. Once they're stuck there they make room for the Back button beside them ===== */
{ let raf = 0;
  const look = () => { raf = 0; const w = document.getElementById("panelWrap");
    for (const t of document.querySelectorAll("#panel .stabs, #panel .gtabs")) { if (!t.offsetParent) continue; const top = parseFloat(getComputedStyle(t).top) || 0; t.classList.toggle("stuck", t.getBoundingClientRect().top <= top + 1 && ((w && w.scrollTop > 0) || scrollY > 0)); } };
  const on = () => { if (!raf) raf = requestAnimationFrame(look); };
  addEventListener("scroll", on, { passive: true, capture: true }); addEventListener("resize", on);
  new MutationObserver(on).observe(document.getElementById("panel"), { childList: true }); }
/* a picture that can't load (offline before it was saved) disappears instead of showing the browser's broken-image icon */
addEventListener("error", e => { const t = e.target; if (t && t.tagName === "IMG") t.style.visibility = "hidden"; }, true);
/* each step through Rift's addresses is numbered in the browser history (0 = the page you arrived on), so Back knows whether Rift made the step it would undo */
let histAt = -1;
function histDepth(){ const st = history.state; if (st && Number.isInteger(st.d)) histAt = st.d; else { histAt += 1; try { history.replaceState({ ...(st && typeof st === "object" ? st : {}), d: histAt }, ""); } catch {} } }
const cameIn = () => !!(history.state && history.state.d > 0);
