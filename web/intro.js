
{ /* Intro (off when motion is off): plays once per browser tab (and again from the logo), skips on any tap or key, never plays for reduced-motion viewers */
  const el = document.getElementById("intro"); let seen = false;
  try { seen = sessionStorage.getItem("rift.intro") === "1"; sessionStorage.setItem("rift.intro", "1"); } catch {}
  let fx = null; try { fx = JSON.parse(localStorage.getItem("rcs.fx")); } catch {}
  if (seen || fx === "off" || (fx !== "full" && matchMedia("(prefers-reduced-motion: reduce)").matches)) el.remove();
  else {
    /* embers drifting up across the whole screen */
    let sd = 11; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 16; i++) { const e = document.createElement("i"), z = 5 + rnd() * 7; e.className = "in-em"; e.style.cssText = `left:${rnd() * 100}%;top:${20 + rnd() * 85}%;width:${z}px;height:${z}px;animation-duration:${1.3 + rnd() * 1.1}s;animation-delay:${.2 + rnd() * 1.1}s`; el.insertBefore(e, el.querySelector(".in-crack")); }
    /* a graphics chip: the light, the lattice and the tear are drawn live. What this machine is only has to be asked once */
    let stage = null; const s0 = performance.now(); try { const L = localStorage, f = L.getItem("rift.gl"); let g = f || L.getItem("rift.gpu"); if (g == null) { const x = document.createElement("canvas").getContext("webgl", { failIfMajorPerformanceCaveat: true }), d = x && x.getExtension("WEBGL_debug_renderer_info"); g = x && !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(d ? x.getParameter(d.UNMASKED_RENDERER_WEBGL) : "") ? "1" : "0"; L.setItem("rift.gpu", g); L.setItem("rift.chip", d ? x.getParameter(d.UNMASKED_RENDERER_WEBGL) : ""); }
      if (g === "1" && fx !== "lite" && window.Worker && "transferControlToOffscreen" in HTMLCanvasElement.prototype) { const c = document.createElement("canvas"), k = Math.min(devicePixelRatio || 1, Math.sqrt((innerWidth < 700 ? 6e5 : /nvidia|geforce|radeon (rx|pro)|apple m/i.test(L.getItem("rift.chip") || "") ? 5e6 : 15e5) / (innerWidth * innerHeight))), w = Math.round(innerWidth * k), h = Math.round(innerHeight * k); c.className = "in-gl"; el.insertBefore(c, el.querySelector(".in-c")); stage = new Worker("stage.js"); const o = c.transferControlToOffscreen(), no = () => { c.remove(); el.classList.remove("gl"); }; stage.onmessage = e => { if (e.data === "up" && performance.now() - s0 < 1500) el.classList.add("gl"); else no(); /* too late to join in: the drawn opening carries on, and this one is ready for next time */ }; stage.onerror = no; stage.postMessage({ cv: o, w, h, t0: performance.timeOrigin + performance.now(), slow: window.RIFT_SLOW }, [o]); } } catch {}
    const open = () => dispatchEvent(new Event("rift:open")), done = () => { el.remove(); if (stage) stage.terminate(); }, t = setTimeout(done, 2980), t2 = setTimeout(open, 2300);
    const skip = () => { clearTimeout(t); clearTimeout(t2); if (stage) stage.postMessage("skip"); open(); el.classList.add("skip"); setTimeout(done, 380); };
    el.addEventListener("pointerdown", skip, { once: true }); addEventListener("keydown", skip, { once: true });
  }
}
