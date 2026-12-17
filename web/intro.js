
{ /* Intro (off when motion is off): plays once per browser tab (and again from the logo), skips on any tap or key, never plays for reduced-motion viewers */
  const el = document.getElementById("intro"); let seen = false;
  try { seen = sessionStorage.getItem("rift.intro") === "1"; sessionStorage.setItem("rift.intro", "1"); } catch {}
  let fx = null; try { fx = JSON.parse(localStorage.getItem("rcs.fx")); } catch {}
  if (seen || fx === "off" || (fx !== "full" && matchMedia("(prefers-reduced-motion: reduce)").matches)) el.remove();
  else {
    /* embers drifting up across the whole screen */
    let sd = 11; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 16; i++) { const e = document.createElement("i"), z = 5 + rnd() * 7; e.className = "in-em"; e.style.cssText = `left:${rnd() * 100}%;top:${20 + rnd() * 85}%;width:${z}px;height:${z}px;animation-duration:${1.3 + rnd() * 1.1}s;animation-delay:${.2 + rnd() * 1.1}s`; el.insertBefore(e, el.querySelector(".in-crack")); }
    const open = () => dispatchEvent(new Event("rift:open")), done = () => el.remove(), t = setTimeout(done, 2980), t2 = setTimeout(open, 2300);
    const skip = () => { clearTimeout(t); clearTimeout(t2); open(); el.classList.add("skip"); setTimeout(done, 380); };
    el.addEventListener("pointerdown", skip, { once: true }); addEventListener("keydown", skip, { once: true });
  }
}
