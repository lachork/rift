/* ===== The champion tabs stay at the top while you read a long page. Once they're stuck there they make room for the Back button beside them ===== */
{ let raf = 0;
  const look = () => { raf = 0; const t = document.querySelector("#panel .stabs"); if (!t || !t.offsetParent) return; const top = parseFloat(getComputedStyle(t).top) || 0, w = document.getElementById("panelWrap");
    t.classList.toggle("stuck", t.getBoundingClientRect().top <= top + 1 && ((w && w.scrollTop > 0) || scrollY > 0)); };
  const on = () => { if (!raf) raf = requestAnimationFrame(look); };
  addEventListener("scroll", on, { passive: true, capture: true }); addEventListener("resize", on);
  new MutationObserver(on).observe(document.getElementById("panel"), { childList: true }); }
/* a picture that can't load (offline before it was saved) disappears instead of showing the browser's broken-image icon */
addEventListener("error", e => { const t = e.target; if (t && t.tagName === "IMG") t.style.visibility = "hidden"; }, true);
