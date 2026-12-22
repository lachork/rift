/* HD champion art (1920x1080) for big screens: the intro scene and the champion banner use it when this screen is wide and sharp enough.
   Phones and small windows keep the small copies, so they never download it */
const HDSET = new Set(); fetch("assets/hd.json").then(r => r.ok ? r.json() : []).then(l => { if (Array.isArray(l)) l.forEach(x => typeof x === "string" && HDSET.add(x)); }).catch(() => {});
const bigScreen = () => innerWidth >= 900 && innerWidth * (devicePixelRatio || 1) >= 1700;
/* ===== Layout (Dec 18 review) =====
   The champion tabs fade at the right edge only when they don't all fit (Larger text, very narrow phones, or pinned beside Back),
   so a tab that's off the edge is never a surprise. */
{
  let q = 0; const ovf = () => { q = 0; for (const t of document.querySelectorAll("#panel .stabs")) t.classList.toggle("ovf", t.scrollWidth > t.clientWidth + 2 && t.scrollLeft + t.clientWidth < t.scrollWidth - 2); };
  const soon = () => { if (!q) q = requestAnimationFrame(ovf); };
  const pan = document.getElementById("panel"); if (pan) new MutationObserver(soon).observe(pan, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  addEventListener("resize", soon, { passive: true }); document.addEventListener("scroll", soon, { capture: true, passive: true });
}
/* the side panel's close button sits in its own row (see layout.css) */
{ const x = document.getElementById("pclose"); if (x && !x.parentElement.classList.contains("pc-row")) { const r = document.createElement("div"); r.className = "pc-row"; x.before(r); r.append(x);
  const w = document.getElementById("panelWrap"); if (w) w.addEventListener("scroll", () => r.classList.toggle("on", w.scrollTop > 90), { passive: true }); } }
/* champion banners: on a big screen, fetch the HD picture and swap it in only once it has fully loaded, so a missing or offline HD file never leaves a blank banner */
{ const up = img => { if (img._hd || !bigScreen()) return; img._hd = 1; const u = img.dataset.hd, im = new Image(); im.decoding = "async"; im.onload = () => { if (img.isConnected) img.src = u; }; im.src = u; };
  const look = n => { if (n.nodeType !== 1) return; if (n.matches("img[data-hd]")) up(n); else if (n.querySelector) n.querySelectorAll("img[data-hd]").forEach(up); };
  new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) look(n); }).observe(document.documentElement, { childList: true, subtree: true });
  addEventListener("resize", () => { if (bigScreen()) document.querySelectorAll("img[data-hd]").forEach(up); }, { passive: true }); }
