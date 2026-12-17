/* ===== Phones: how much room is really there =====
   1. some phones don't tell a page inside an app about the swipe-up bar, so keep a little space for it anyway;
   2. sometimes the app shows less of the page than the page thinks. The browser can tell which part of it is truly on screen, so measure that and lift everything up by the difference. */
const ROOM = (() => {
  const R = document.documentElement, touch = matchMedia("(pointer:coarse)"), ios = /iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1; let cut = 0;
  const env = () => { const p = document.createElement("i"); p.style.cssText = "position:fixed;visibility:hidden;height:env(safe-area-inset-bottom,0px)"; document.body.appendChild(p); const h = p.offsetHeight; p.remove(); return h; };
  const set = () => { const e = env(), base = !touch.matches || innerWidth >= 900 ? 0 : e > 8 ? e : ios ? 24 : 14; R.style.setProperty("--sab-min", Math.round(base + cut) + "px"); };
  const eye = document.createElement("i"); eye.setAttribute("aria-hidden", "true"); eye.style.cssText = "position:fixed;left:50%;top:0;bottom:0;width:1px;pointer-events:none;opacity:0"; document.body.appendChild(eye);
  if ("IntersectionObserver" in window) new IntersectionObserver(l => { const e = l[l.length - 1]; if (!e.isIntersecting || !e.intersectionRect.height) return; const hid = Math.round(e.boundingClientRect.bottom - e.intersectionRect.bottom), n = hid > 2 && hid < innerHeight * .4 ? hid : 0; if (Math.abs(n - cut) > 2) { cut = n; set(); } }, { threshold: Array.from({ length: 41 }, (_, i) => i / 40).concat(.98, .985, .99, .995, .998) }).observe(eye);
  addEventListener("resize", set); set();
  /* the tabs step aside while you scroll down and come back when you scroll up or stop at an end */
  let last = 0, acc = 0; addEventListener("scroll", () => { if (innerWidth >= 900) return; const y = Math.max(0, scrollY), d = y - last; last = y; acc = Math.sign(d) === Math.sign(acc) ? acc + d : d; const end = y + innerHeight > document.documentElement.scrollHeight - 40; if (y < 60 || end || acc < -24) document.body.classList.remove("nav-off"); else if (acc > 40) document.body.classList.add("nav-off"); }, { passive: true });
  const pan = document.getElementById("panelWrap"), sheet = () => { const on = innerWidth < 900 && pan.dataset.open === "true" && getComputedStyle(pan).position === "fixed" && getComputedStyle(pan).display !== "none" && !document.querySelector("#panel [data-board]"); document.body.classList.toggle("sheet-open", on); document.body.classList.remove("nav-off"); };
  new MutationObserver(sheet).observe(pan, { attributes: true, attributeFilter: ["data-open", "class", "style"] }); new MutationObserver(sheet).observe(document.body, { attributes: true, attributeFilter: ["data-view", "data-tab"] }); sheet();
  return { set, sheet, get cut(){ return cut; } };
})();
