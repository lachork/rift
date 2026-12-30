/* ===== Smoothness check: plays the real transitions on this device, times every frame, and picks the motion level that suits it ===== */
const SMOOTH = (() => {
  let busy = false;
  const wait = ms => new Promise(r => setTimeout(r, ms)), vis = q => [...document.querySelectorAll(q)].find(e => e.offsetParent && !e.disabled), tapOn = q => { const b = vis(q); if (b) b.click(); return !!b; };
  const med = a => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1] || 16.7; };
  function meter(){ const d = []; let on = true, last = 0; const f = t => { if (last) d.push(t - last); last = t; if (on) requestAnimationFrame(f); }; requestAnimationFrame(f); return () => { on = false; return d; }; }
  async function run(rounds = 3){
    if (busy) return; busy = true; const out = {}, keep = { hash: location.hash, sheetTab, gameTab, gameSheet, game: JSON.stringify(game), role, scroll: scrollY }, ids = CHAMPS.filter(c => c.id !== current && A && A.splashSet.has(c.id)).map(c => c.id).sort(() => Math.random() - .5);
    infoOpen = false; renderInfo(); const tag = document.createElement("div"); tag.className = "sm-tag"; tag.setAttribute("role", "status"); document.body.appendChild(tag); let stop = false; const esc1 = e => { if (e.key === "Escape") stop = true; }; addEventListener("keydown", esc1);
    const nav = m => tapOn(`.modes [data-mode="${m}"],.nav [data-mode="${m}"]`); let n = 0, base = 16.7, all = rounds * 10;
    const step = async (name, fn, ms) => { if (stop || document.hidden) return; tag.textContent = `Checking smoothness: ${name.toLowerCase()} (${Math.min(all, ++n)} of ${all})`; await wait(120); const end = meter(); fn(); await wait(ms); const d = end().slice(1); (out[name] = out[name] || []).push(d); };
    try {
      await wait(500); { const end = meter(); await wait(500); base = Math.max(2, med(end())); /* 2 ms is 500 Hz: a floor of 6 used to read every faster screen as 167 */ }
      const G = { me: "MissFortune", foes: ["Malphite", "LeeSin", "Ahri", "Jinx", "Thresh"] };
      for (let r = 0; r < rounds; r++) {
        go("home"); await wait(500);
        await step("Main tabs", () => { nav("counter"); setTimeout(() => nav("duo"), 900); setTimeout(() => nav("champ"), 1800); }, 2800);
        await step("Filters", () => { const b = document.querySelectorAll("#roles [data-role]"); b[2] && b[2].click(); setTimeout(() => b[4] && b[4].click(), 650); setTimeout(() => b[0] && b[0].click(), 1300); }, 2000);
        await step("Opening a champion", () => FX.open(ids[r]), 2300);
        await step("Champion tabs", () => { ["runes", "play", "lane", "learn", "build"].forEach((t, i) => setTimeout(() => tapOn(`[data-stab="${t}"]`), i * 560)); }, 3000);
        tapOn('[data-stab="play"]'); for (let i = 0; i < 20 && !(document.querySelector("#panel .cv") || {}).P; i++) await wait(50);
        await step("Combo replay", () => { const b = vis("#panel .cv-big"); if (b) { b.scrollIntoView({ block: "center" }); b.click(); } }, 3600);
        await step("Scrolling", () => { const w = document.getElementById("panelWrap"), el = w.scrollHeight > w.clientHeight + 40 ? w : document.scrollingElement, t0 = performance.now(); const f = t => { const k = Math.min(1, (t - t0) / 1300); el.scrollTop = Math.sin(k * Math.PI) * Math.min(1400, el.scrollHeight); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }, 1400);
        await step("Back to the list", () => { if (!tapOn("#back")) go("home"); }, 1000);
        await step("Opening In game", () => nav("game"), 1300);
        Object.assign(game, { me: G.me, foes: [...G.foes], bld: null, mePos: null }); gameSheet = false; renderAll(); await wait(500);
        await step("In game tabs", () => { gameSheet = true; gameTab = "build"; renderAll(); ["runes", "lane", "timers", "build"].forEach((t, i) => setTimeout(() => tapOn(`[data-gtab="${t}"]`), 700 + i * 600)); }, 3500);
        await step("Build choices", () => { const b = document.querySelectorAll("#panel .btabs button"); [0, 1, 2].forEach(i => setTimeout(() => { const x = document.querySelectorAll("#panel .btabs button")[i]; x && x.click(); }, i * 600)); }, 2000);
        gameSheet = false; Object.assign(game, JSON.parse(keep.game)); await wait(100);
      }
    } finally {
      for (const k of Object.keys(game)) delete game[k]; Object.assign(game, JSON.parse(keep.game)); saveGame(); sheetTab = keep.sheetTab; gameTab = keep.gameTab; gameSheet = keep.gameSheet; role = keep.role; store.set("rcs.gtab", gameTab); store.set("rcs.role", role); go(keep.hash.slice(1) || "home"); renderRoles(); renderAll(); tag.remove(); removeEventListener("keydown", esc1); busy = false;
    }
    const rows = Object.entries(out).map(([k, runs]) => { const d = runs.flat(), t = d.reduce((a, b) => a + b, 0), lost = d.reduce((a, x) => a + Math.max(0, Math.round(x / base) - 1), 0); return { k, fps: Math.round(1000 * d.length / t), drop: lost / (d.length + lost) * 100, worst: Math.round(Math.max(...d)), runs: runs.length }; });
    show(rows, Math.round(1000 / base), stop); return rows;
  }
  function show(rows, hz, stopped){
    if (!rows.length) return; const avg = rows.reduce((a, r) => a + r.drop, 0) / rows.length, was = FX.level; let msg = avg < 4 ? "Smooth on this device." : avg < 12 ? "Mostly smooth on this device." : "This device is struggling with the motion."; if (avg >= 12 && FX.pref === "auto" && was === 2 && !stopped) { FX.calm(); msg += " Rift switched to light motion here."; }
    const m = document.createElement("div"); m.className = "modal"; m.id = "smooth"; m.innerHTML = `<div class="sc-box sm-box" role="dialog" aria-modal="true" aria-label="Smoothness check"><div class="sc-top"><strong>Smoothness check</strong><button type="button" class="pk-x" aria-label="Close">${ICON.x}</button></div><div class="sm-b"><p class="lead"><strong>${msg}</strong></p><table class="sm-t"><thead><tr><th>What moved</th><th>Frames a second</th><th>Skipped</th><th>Longest pause</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r.k}</td><td>${r.fps}</td><td>${r.drop.toFixed(1)}%</td><td>${r.worst} ms</td></tr>`).join("")}</tbody></table><p class="note">Each one was played ${rows[0].runs} times. Screen ${innerWidth} × ${innerHeight} at ${(+devicePixelRatio.toFixed(2))}x, about ${hz} frames a second when idle. Rift ${esc((window.RIFT_CONFIG || {}).version || "")}, motion: ${({ auto: "Automatic", full: "Cinematic", lite: "Light", off: "Off" })[FX.pref] || FX.pref}.</p></div></div>`;
    document.body.appendChild(m); const shut = () => { m.remove(); removeEventListener("keydown", k); }, k = e => { if (e.key === "Escape") shut(); }; addEventListener("keydown", k); m.addEventListener("click", e => { if (e.target === m || e.target.closest(".pk-x")) shut(); }); m.querySelector(".pk-x").focus({ preventScroll: true });
  }
  return { run, get busy(){ return busy; } };
})();
