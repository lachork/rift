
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
    let stage = null; const s0 = performance.now(); try { const L = localStorage, f = L.getItem("rift.gl"); let F = null; try { F = JSON.parse(L.getItem("rift.fit3")); } catch {} if (!F || F.v !== 3) F = { v: 3 }; /* what this device is, asked once and written down by 3.0 itself */
      if (F.gpu == null) { const x = document.createElement("canvas").getContext("webgl", { failIfMajorPerformanceCaveat: true }), d = x && x.getExtension("WEBGL_debug_renderer_info"); F.chip = d ? String(x.getParameter(d.UNMASKED_RENDERER_WEBGL)) : ""; F.gpu = x && !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(F.chip) ? 1 : 0; const e = x && x.getExtension("WEBGL_lose_context"); if (e) e.loseContext(); } const keep = () => { try { L.setItem("rift.fit3", JSON.stringify(F)); } catch {} }; keep();
      if ((f || String(F.gpu)) === "1" && fx !== "lite" && window.Worker && "transferControlToOffscreen" in HTMLCanvasElement.prototype) { const c = document.createElement("canvas"), dpr = Math.min(2, devicePixelRatio || 1), chip = F.chip || "", mac = /Mac/.test(navigator.platform || navigator.userAgent), card = /nvidia|geforce|radeon (rx|pro)|arc.{4} [ab][0-9]/i.test(chip);
        /* the most it may draw. Low first: a guess that is too high is a stutter, one that is too low is only a little soft */ const cap = (innerWidth < 700 ? 4e5 : card && !mac ? 37e5 : card ? 12e5 : /apple m[0-9]/i.test(chip) ? 15e5 : /apple/i.test(chip) ? 9e5 : 6e5);
        c.className = "in-gl"; el.insertBefore(c, el.querySelector(".in-c")); stage = new Worker("stage.js"); const o = c.transferControlToOffscreen(); let gone = false; const no = () => { window.RIFT_STAGE = "no"; if (gone) return; gone = true; el.classList.remove("gl"); setTimeout(() => c.remove(), 220); /* the drawn opening has been running underneath all along, so it is simply there */ if (stage) stage.terminate(); };
        stage.onmessage = e => { const m = e.data; if (m === "up") { if (performance.now() - s0 < (window.RIFT_DRAG ? 9e3 : 1500)) el.classList.add("gl"); else { gone = true; c.remove(); stage.terminate(); } /* too late to join in: this one is ready for next time */ } else if (m && m.px) { window.RIFT_STAGE = m; } else no(); };
        stage.onerror = no; stage.postMessage({ cv: o, w: Math.round(innerWidth * dpr), h: Math.round(innerHeight * dpr), t0: performance.timeOrigin + performance.now(), slow: window.RIFT_SLOW || 1, cap, drag: window.RIFT_DRAG || null, sure: f === "1" && !window.RIFT_DRAG }, [o]); } } catch {}
    const open = () => dispatchEvent(new Event("rift:open")), done = () => { el.remove(); if (stage) setTimeout(() => stage.terminate(), 400); dispatchEvent(new Event("rift:done")); /* only now may anything heavy start */ }, t = setTimeout(done, 2980), t2 = setTimeout(open, 2300);
    const skip = () => { clearTimeout(t); clearTimeout(t2); if (stage) stage.postMessage("skip"); open(); el.classList.add("skip"); setTimeout(done, 380); };
    el.addEventListener("pointerdown", skip, { once: true }); addEventListener("keydown", skip, { once: true });
  }
}
