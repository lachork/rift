/* ===== Motion =====
   One film language for the whole app: the logo's diagonal teal cut. Things fly to where they belong, land with a hit, and big moments tear open along the cut.
   Rules that keep it smooth everywhere: only transform and opacity move, layers are few and removed the moment they finish, the page underneath has
   already changed (motion never makes you wait), any tap skips a scene once you've seen it, and nothing loops while you're not looking at Rift, so it never costs your game frames.
   Levels: 2 cinematic, 1 light, 0 off. rcs.fx holds the choice (auto/full/lite/off); on auto, reduced-motion turns it off and a slow device drops to light by itself. */
const FX = (() => {
  const OUT = "cubic-bezier(.16,1,.3,1)", IO = "cubic-bezier(.65,0,.2,1)", IN = "cubic-bezier(.6,0,.9,.3)", HIT = "cubic-bezier(.2,1.5,.4,1)", TEAL = "#7FF5EA", GOLD = "#E9D29B";
  const RM = matchMedia("(prefers-reduced-motion: reduce)"), R = document.documentElement, $ = s => document.querySelector(s), wide = () => innerWidth >= 900;
  let pref = store.get("rcs.fx", "auto"); if (!["auto", "full", "lite", "off"].includes(pref)) pref = "auto";
  let slow = (v => v === true || (typeof v === "number" && Date.now() - v < 7 * 864e5))(store.get("rcs.fxslow2", null)) && store.get("rcs.fxslowv", "") === ((window.RIFT_CONFIG || {}).version || ""), strikes = 0;
  const nv = navigator, weak = (nv.deviceMemory && nv.deviceMemory <= 2) || (nv.hardwareConcurrency && nv.hardwareConcurrency <= 2) || !!(nv.connection && nv.connection.saveData) || !Element.prototype.animate;
  const pick = () => !Element.prototype.animate || pref === "off" ? 0 : pref === "full" ? 2 : pref === "lite" ? 1 : RM.matches ? 0 : slow || weak ? 1 : 2;
  const lv = () => document.hidden ? 0 : pick();
  /* Automatic moves simply: whatever changes fades and rises as one sheet, after it has been built, so no work is ever done while something is moving. The films (seams, title cards, flights) belong to Cinematic, which is asked for */
  const soft = () => pref === "auto" && pick() === 2;
  /* a living picture (the world, the crystal, lights that go round) is drawn again and again for as long as you look at it, on the same graphics chip as League. Only Cinematic, which is asked for, has them. Automatic shows the same paintings still, so at rest it draws nothing at all */
  const alive = () => lv() === 2 && !soft();
  const mark = () => { R.dataset.fx = pick(); R.toggleAttribute("data-soft", soft()); }; mark(); try { RM.addEventListener("change", mark); } catch {}
  let left = -1; const idle = () => { left = performance.now(); R.classList.toggle("idle", document.hidden || !document.hasFocus()); }; addEventListener("blur", idle); addEventListener("focus", idle); document.addEventListener("visibilitychange", idle); addEventListener("pointerdown", () => R.classList.remove("idle"), true); idle(); left = -1; /* opened behind a game: at rest from the start */

  /* ----- small tools ----- */
  const live = new Set(), layer = () => document.getElementById("fx");
  function run(el, kf, o){ if (!el) return null; const a = el.animate(kf, { duration: 300, easing: OUT, fill: "backwards", ...o }); live.add(a); a.finished.catch(() => {}).then(() => live.delete(a)); return a; }
  /* ----- in pieces -----
     A screen refreshed 180 times a second gives a page 5.5 ms for everything it does between two pictures. Building a tab in one go takes 30. So in Automatic whatever is new comes in asleep (.zz, not there at all
     for the browser), and is woken a few blocks at a time, never more than a part of one frame, while the sheet that holds it can't be seen yet. When the last one is up, the sheet comes in. A quick computer is done
     in a few frames, a slow one takes a few more, and neither misses one. Somebody on the keyboard gets the page at once: what is asleep can't take focus */
  const PIECES = (() => {
    let q = [], rest = [], done = null, raf = 0, last = 0, from = 0, every = 8, room = 60, ends = [], keyAt = -1e9; const gaps = []; addEventListener("keydown", () => { keyAt = performance.now(); if (q.length || rest.length || document.querySelector(".zz") && !current) free(); }, true);
    const can = () => soft() && !document.hidden && performance.now() - keyAt > 1500, size = e => e.getElementsByTagName("*").length + 1;
    /* the blocks a page is made of: small enough for one frame, never so small that there are hundreds */
    function cut(root, max = 46, out = []){ for (const e of root.children) { if (e.id === "grid" || /^(SCRIPT|STYLE|TEMPLATE|LINK)$/.test(e.nodeName)) continue; if (e.childElementCount && e.nodeName !== "BUTTON" && e.nodeName !== "svg" && !e.matches(".cv,.stabs,.gtabs") && size(e) > max) cut(e, max, out); else if (e.nodeName !== "CANVAS") out.push(e); } return out; }
    const sleep = l => { for (const e of l) e.classList.add("zz"); return l; }, up = e => { e.classList.remove("zz"); e.classList.remove("far"); };
    function finish(){ const l = ends; ends = []; for (const f of l) f(); }
    function all(){ const l = [...q, ...rest]; q = []; rest = []; for (const e of l) up(e); finish(); }
    /* how long the whole frame took, painting too: a message sent from inside it arrives once it is done. room is how many elements fit, and it is learned */
    let t0 = 0; const after = new MessageChannel(); after.port1.onmessage = () => { const ms = performance.now() - t0; room = ms > every * .8 ? Math.max(30, room * .7) : ms < every * .5 ? Math.min(420, room * 1.35) : room; };
    function beat(t){ raf = 0; if (last && t - last > 2) { gaps.push(t - last); if (gaps.length > 24) gaps.shift(); every = Math.max(3, Math.min(17, [...gaps].sort((a, b) => a - b)[gaps.length >> 2])); } last = t; t0 = performance.now();
      if (document.hidden) all(); else if (q.length && t - from > 420) { rest = [...q, ...rest]; q = []; finish(); } /* long enough: what is up is shown, and the rest comes in under it */ if (!q.length && !rest.length) { last = 0; finish(); if (done) { const f = done; done = null; f(); } return; }
      let n = 0; const l = q.length ? q : rest; while (l.length) { const e = l[0], k = e.isConnected ? size(e) : 0; if (n && n + k > (e.parentNode && e.parentNode.id === "grid" ? l === q ? Math.max(room, 170) : 800 : room)) break; /* a change in the grid lays the grid out, however small the change: so a few rows at once. Those out of sight cost next to nothing each: the browser leaves out what is in them by itself */ up(l.shift()); n += k; } after.port2.postMessage(0); if (l === q && !q.length) finish(); raf = requestAnimationFrame(beat); }
    /* the frame that takes in the change itself has enough to do: the first piece comes in the one after */ const go = () => { if (!raf) { last = 0; raf = requestAnimationFrame(() => { raf = requestAnimationFrame(beat); }); } };
    /* wake these, in this order, starting with the next frame. late: what can't be seen, after everything else, and nothing waits for it */
    function wake(l, first = false){ const has = new Set(q); l = [...l].filter(e => e.isConnected && !has.has(e)); if (!l.length) return; if (!q.length) from = performance.now(); q = first ? [...l, ...q] : [...q, ...l]; go(); }
    function late(l, f){ rest = [...l]; done = f || done; go(); }
    /* everything there is, now */ function free(){ all(); for (const e of document.querySelectorAll(".zz,#grid > .far")) up(e); if (done) { const f = done; done = null; f(); } }
    return { free, can, cut, sleep, wake, late, all, get busy(){ return q.length > 0; }, then(f){ if (q.length) ends.push(f); else f(); } };
  })();
  let building = false; /* a page is being made that nobody can see yet: what it puts in comes in asleep */
  /* one sheet comes in. It is held at its first picture, unseen, until the browser has laid out and drawn what is new (two frames), and only then moves, so the first and heaviest frame is never part of the movement */
  function ease(el, x = 0, y = 10, ms = 240){ if (!el) return null; for (const a of [...live]) if (a.soft && a.effect && a.effect.target === el) a.cancel(); const flat = !x && !y, a = run(el, flat ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: `translate3d(${x}px,${y}px,0)` }, { opacity: 1, transform: "translate3d(0,0,0)" }], { duration: ms, easing: "cubic-bezier(.22,.8,.3,1)" }); a.soft = true; a.pause(); let n = 0; const go = () => { if (a.playState !== "paused") return; if ((++n < 3 || PIECES.busy && n < 90) && !document.hidden) requestAnimationFrame(go); else { a.play(); watch(); /* from here on it counts: building the page before it isn't seen */ } }; requestAnimationFrame(go); setTimeout(() => { if (a.playState === "paused") a.play(); }, 700); return a; }
  const rect = el => { if (!el) return null; const r = el.getBoundingClientRect(); return r.width ? { left: r.left, top: r.top, width: r.width, height: r.height, x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; };
  const seen = r => r && r.top < innerHeight && r.top + r.height > 0 && r.left < innerWidth && r.left + r.width > 0;
  const zoom = () => innerWidth < 1800 && !R.hasAttribute("data-big") ? 1 : parseFloat(getComputedStyle(document.body).zoom) || 1;
  /* a short-lived element in the motion layer; it removes itself when its animation ends */
  function spawn(cls, css, kf, o, html = ""){ const e = document.createElement("div"); e.className = cls; e.style.cssText = css; e.innerHTML = html; layer().appendChild(e); if (kf) { const a = run(e, kf, { fill: "both", ...o }); a.finished.catch(() => {}).then(() => e.remove()); } return e; }
  /* stop everything now. A scene that hasn't opened its page yet is dropped, so it can't pull you back to a champion you just left */
  function kill(){ if (cur) { cur.dropped = true; cur.end(); } for (const a of [...live]) a.cancel(); live.clear(); const l = layer(); if (l) l.textContent = ""; }
  /* watch the frame rate while something plays; three poor runs in a row and Rift switches itself to light. One run at a time (several things starting together
     used to count one hiccup three times), and a run where you left the window doesn't count: your game had the graphics card, or nothing was drawn at all */
  let watching = false;
  function watch(ms = 600){ if (pref !== "auto" || pick() !== 2 || watching || !document.hasFocus()) return; watching = true; const from = performance.now(); let n = 0, bad = 0, t0 = 0, last = 0, worst = 0; const f = t => { if (last) { n++; worst = Math.max(worst, t - last); if (t - last > 34) bad++; } else t0 = t; last = t; if (t - t0 < ms) { requestAnimationFrame(f); return; } watching = false; if (document.hidden || left > from || n < 8) return; if (bad / n > .3 || worst > 420) { if (++strikes >= 3 && typeof PORTAL !== "undefined" && PORTAL.tire()) strikes = 0; /* the gates go first; the rest of the motion only if that wasn't enough */ else if (strikes >= 3) { slow = true; store.set("rcs.fxslow2", Date.now()); store.set("rcs.fxslowv", (window.RIFT_CONFIG || {}).version || ""); mark(); } } else strikes = 0; }; requestAnimationFrame(f); }
  const roleCol = c => ({ Top: "#FFB13D", Jungle: "#45DB7C", Mid: "#B58CFF", Bot: "#FF6B84", Support: "#12DCCB" })[c && c.r] || GOLD;
  const HEX = '<svg viewBox="0 0 100 100"><polygon points="50,3 91,26.500 91,73.500 50,97 9,73.500 9,26.500" fill="none" stroke="currentColor" stroke-width="3.500"/></svg>';
  const RENT = '<svg viewBox="0 0 100 100"><path d="M52 2C58 26 45 45 49 62 52 76 46 88 50 98 40 84 47 72 43 60 38 42 50 24 52 2Z" fill="currentColor"/></svg>'; /* the seam, small: a short upright tear. It opens where something lands and draws shut */

  /* ----- a hit: a short tear opens and heals, and a few sparks ----- */
  function burst(x, y, size, col = TEAL, power = 1){
    const L = soft() ? Math.min(1, lv()) : lv(); if (!L) return; if (L === 2 && power >= .2 && typeof AETHER !== "undefined") AETHER.wave(x, y, .35 + power * .75, col); const s = size * 1.25, pos = `left:${x - s / 2}px;top:${y - s / 2}px;width:${s}px;height:${s}px;color:${col}`;
    spawn("fx-hex", pos, [{ transform: "scale(.5,.35)", opacity: 1 }, { transform: `scale(${1.1 + .5 * power},${1.5 + .4 * power})`, opacity: 1, offset: .3 }, { transform: `scale(.12,${1.7 + .4 * power})`, opacity: 0 }], { duration: 420 + 100 * power }, RENT);
    if (L < 2) return;
    for (let i = 0, n = Math.round(7 + 5 * power); i < n; i++) { const a = i / n * 6.283 + Math.random() * .5, d = size * (.75 + Math.random() * .75 * power), l = 8 + Math.random() * 14;
      spawn("fx-sp", `left:${x}px;top:${y}px;width:${l}px;background:${i % 3 ? col : "#FFF6DC"}`, [{ transform: `rotate(${a}rad) translateX(${size * .35}px) scaleX(.4)`, opacity: 1 }, { transform: `rotate(${a}rad) translateX(${d}px) scaleX(1)`, opacity: 0 }], { duration: 380 + Math.random() * 260 }); }
  }
  /* the cut: a blade of light along the logo's diagonal, over the whole screen or inside one box */
  function blade(dir = 1, box, col){
    if (lv() < 2) return; const r = box || { left: 0, top: 0, width: innerWidth, height: innerHeight }, w = Math.max(90, r.width * .2), far = r.width + r.height * .5 + w;
    const c = spawn("fx-clip", `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`); const b = document.createElement("i"); b.className = "fx-blade"; b.style.cssText = `width:${w}px;left:${-w}px${col ? `;--bc:${col}` : ""}`; c.appendChild(b);
    const a = dir > 0 ? `translateX(${-r.height * .25}px) skewX(-24deg)` : `translateX(${far}px) skewX(-24deg)`, z = dir > 0 ? `translateX(${far}px) skewX(-24deg)` : `translateX(${-r.height * .25}px) skewX(-24deg)`;
    run(b, [{ transform: a }, { transform: z }], { duration: box ? 620 : 520, easing: "cubic-bezier(.5,.1,.3,1)" }).finished.catch(() => {}).then(() => c.remove());
  }
  /* a portrait travels in an arc from one place to another: sideways and up-down run on different curves */
  function fly(c, from, to, o = {}){
    if (!from || !to) { o.land && o.land(); return; } const L = lv(), d = o.ms || Math.max(300, Math.min(520, 250 + Math.hypot(from.x - to.x, from.y - to.y) * .28)), dx = from.x - to.x, dy = from.y - to.y, s0 = from.width / to.width, s1 = o.to || 1;
    for (let i = 0, n = L === 2 && !o.solo ? 3 : 1; i < n; i++) {
      const e = spawn("fx-fly", `left:${to.left}px;top:${to.top}px;width:${to.width}px;height:${to.width}px;z-index:${9 - i}`, null, null, `<div>${champPic(c, Math.round(to.width))}</div>`), op = i ? .38 - i * .1 : 1;
      run(e, [{ transform: `translateX(${dx}px)`, opacity: op }, { transform: "none", opacity: op }], { duration: d, delay: i * 34, easing: "cubic-bezier(.3,.6,.2,1)", fill: "both" });
      run(e.firstChild, [{ transform: `translateY(${dy}px) scale(${s0})` }, { transform: `translateY(${dy * .4 - Math.min(46, Math.abs(dx) * .12)}px) scale(${Math.max(s0, s1) * 1.12})`, offset: .5 }, { transform: `scale(${s1})` }], { duration: d, delay: i * 34, easing: "cubic-bezier(.45,.1,.25,1)", fill: "both" }).finished.catch(() => {}).then(() => e.remove());
    }
    /* the hit lands as the portrait visually arrives, a touch before its curve has fully settled */
    if (o.land && !o.off) setTimeout(o.land, d * .84);
    return d;
  }
  const hide = (el, ms) => run(el, [{ opacity: 0 }, { opacity: 0 }], { duration: ms });
  /* everything on screen in a list arrives one after another. solid: it moves into place but can be read from the first picture on */
  function deal(els, o = {}){
    const L = lv(); if (!L) return; let n = 0; const max = L === 2 ? o.max || 28 : Math.min(8, o.max || 8), rs = [...els].map(e => [e, rect(e)]);
    for (const [e, r] of rs) { if (!seen(r) || e.querySelector(".rt-forge,.rp-w,.btabs")) continue; /* the build and the runes are what somebody came for: they never wait */ if (n >= max) break; const dl = o.solid ? 0 : o.from ? Math.min(220, Math.hypot(r.x - o.from.x, r.y - o.from.y) * .2) : n * (o.step || 34);
      run(e, [{ transform: `translate(${o.x || 0}px,${o.y == null ? 18 : o.y}px) scale(${o.s || 1})`, opacity: o.solid ? 1 : 0 }, { transform: "none", opacity: 1 }], { duration: o.ms || 420, delay: (o.delay || 0) + (L === 2 ? dl : dl * .4) }); n++; }
  }
  /* numbers that arrive and bars that grow: flow-nums.js */
  const count = el => NUMS.arrive([el], { delay: 200 }), bars = root => NUMS.bars(root);

  /* the highlight that slides from the old choice to the new one is in flow-slide.js */

  /* ----- updating in place: what didn't change stays on screen, so bars slide, art never blinks and you keep your spot ----- */
  const sig = n => n.nodeType === 1 ? n.nodeName + "|" + (n.getAttribute("class") || "").split(" ")[0] + "|" + (n.dataset && n.dataset.g || "") : n.nodeType;
  function morph(a, b){
    if (a.isEqualNode(b)) return; if (a.nodeType === 1 && (a.P && a.dataset.cv === b.dataset.cv && a.dataset.foe === b.dataset.foe || a.className === "combo" && b.className === "combo" && a.textContent === b.textContent)) return; /* a combo replay that is open keeps playing */ if (a.P) { a.replaceWith(b); return; } if (sig(a) !== sig(b)) { a.replaceWith(b); return; } if (a.nodeType !== 1) { if (a.data !== b.data) a.data = b.data; return; }
    for (const t of [...a.attributes]) if (!b.hasAttribute(t.name) && !(t.name === "open" && a.nodeName === "DETAILS" && !b.dataset.fold)) a.removeAttribute(t.name);
    for (const t of b.attributes) if (a.getAttribute(t.name) !== t.value) a.setAttribute(t.name, t.value);
    kids(a, b);
  }
  function kids(a, b){ const x = [...a.childNodes], y = [...b.childNodes]; y.forEach((n, i) => { if (x[i]) morph(x[i], n); else a.appendChild(n); }); for (let i = y.length; i < x.length; i++) x[i].remove(); }
  const names = p => [...p.querySelectorAll(".lineup li .lnm")].map(e => e.textContent), lit = p => new Set([...p.querySelectorAll(".rp-i.on")].map(e => e.dataset.gx));
  const tabOf = p => { const e = p.querySelector(".sheet-cols"); return e ? e.dataset.on : undefined; };
  function paint(p, html, key, sub = ""){
    const same = p.dataset.k === key, n0 = same && names(p), r0 = same && lit(p), sub0 = p.dataset.sub; p.dataset.k = key; p.dataset.sub = sub; const open = p.parentNode.dataset.open !== "false" || !!p.closest("[data-open=true]"), came = open && p._shown === false; p._shown = open;
    const fresh = PIECES.can() && open && (!same || came || sub0 !== sub || tabOf(p) !== (/<div class="sheet-cols" data-on="(\w+)"/.exec(html) || [])[1]);
    if (!same && !fresh) { p.innerHTML = html; return; }
    const t = document.createElement("template"); t.innerHTML = html; if (fresh) PIECES.sleep(PIECES.cut(same && t.content.querySelector(`.sheet-cols > [data-g="${CSS.escape((t.content.querySelector(".sheet-cols") || p).dataset.on || "")}"]`) || t.content).filter(e => !e.matches(".hero,.stabs,.gtabs")));
    if (fresh) queueMicrotask(() => PIECES.wake([...p.querySelectorAll(".zz")], true));
    if (!same || came && fresh) { p.replaceChildren(t.content); if (came && !building) ease(p); return; }
    if (sub0 === sub) kids(p, t.content);
    else { /* another tab of the same game: the banner and tab bar stay, the rest is replaced */
      const top = (r, q) => [...r.children].find(e => e.matches(q)); /* a template has no :scope, so look through its children */
      for (const q of ["header", ".gtabs"]) { const a = top(p, q), b = top(t.content, q); if (a && b) { morph(a, b); b.remove(); } }
      const g = p.querySelector(":scope > .gtabs"); if (!g) { p.innerHTML = html; return; } while (g.nextSibling) g.nextSibling.remove(); for (const n of [...t.content.childNodes]) if (n.nodeType !== 3 || n.data.trim()) p.appendChild(n); return; }
    if (soft()) fresh1(p, n0, r0); else forge(p, n0, r0);
  }
  /* Automatic: what changed fades in where it stands. Nothing is measured, so the choice costs no more than the choice */
  function fresh1(p, n0, r0){ if (!lv()) return; const o = { duration: 200, easing: "ease-out" }, f = [{ opacity: 0 }, { opacity: 1 }]; p.querySelectorAll(".lineup li").forEach((li, i) => { const n = li.querySelector(".lnm"); if (!n0 || n0[i] === n.textContent) return; run(li.querySelector(".ico"), f, o); run(n, f, o); }); p.querySelectorAll(".rp-i.on").forEach(e => { if (r0 && !r0.has(e.dataset.gx)) run(e, f, o); }); }
  /* new items are struck into place and new runes ignite, only the ones that changed */
  function forge(p, n0, r0){
    if (!lv()) return; let k = 0; const calm = !src || performance.now() - src.t > 1500 || !!src.el.dataset.havebuy; /* the game changed this (or an item you bought moved the rest along): only an item that wasn't there before turns over, quietly */
    p.querySelectorAll(".lineup li").forEach((li, i) => { if (n0 && n0[i] === li.querySelector(".lnm").textContent) return; const r = rect(li); if (!seen(r)) return; if (calm) { if (n0 && !n0.includes(li.querySelector(".lnm").textContent)) BAG.turned(li); } else strike(li, k++, r); });
    ignite(p, r0, k * 30);
  }
  function strike(li, k, r){ const ic = li.querySelector(".ico"), d = k * 46, f = "perspective(340px) ";
    run(ic, lv() === 2 ? [{ transform: f + "rotateY(-100deg) scale(.8)", opacity: 0 }, { transform: f + "rotateY(16deg) scale(1.1)", opacity: 1, offset: .62 }, { transform: f + "rotateY(0) scale(1)", opacity: 1 }] : [{ transform: "scale(.8)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 460, delay: d, easing: "cubic-bezier(.3,.7,.3,1)" });
    run(li.querySelector(".lnm"), [{ transform: "translateY(6px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 260, delay: d + 160 });
    if (lv() === 2) { const q = rect(ic); if (q) setTimeout(() => { if (li.isConnected) { const n = rect(ic) || q; spawn("fx-hex", `left:${n.x - 34}px;top:${n.y - 34}px;width:68px;height:68px;color:${GOLD}`, [{ transform: "scale(.6)", opacity: .9 }, { transform: "scale(1.35)", opacity: 0 }], { duration: 360 }, HEX); } }, d + 250); } }
  function ignite(p, r0, d0 = 0, quick = false){ if (!lv()) return; let k = 0; p.querySelectorAll(".rp-i.on").forEach(e => { if (r0 && r0.has(e.dataset.gx)) return; const r = rect(e); if (!seen(r)) return; const d = d0 + (quick ? Math.min(150, k++ * 18) : k++ * 70), key = e.closest(".ks");
    run(e, [{ transform: "scale(.45) rotate(-30deg)", opacity: 0 }, { transform: "scale(1.28) rotate(4deg)", opacity: 1, offset: .55 }, { transform: "none", opacity: 1 }], { duration: quick ? (key ? 360 : 300) : key ? 520 : 400, delay: d, easing: "cubic-bezier(.3,.7,.3,1)" });
    if (key) setTimeout(() => { const n = rect(e); if (n && e.isConnected) burst(n.x, n.y, n.width, getComputedStyle(e).getPropertyValue("--tc") || GOLD, .5); }, d + 250); }); }

  /* ----- scenes: full-screen moments. Any tap or key skips to the end, but not in the first half second or before the picture is up: that is the second half of
     a double-click (or Enter held down), which lands on the scene its first half started and used to end it before the champion was ever seen. Escape always skips ----- */
  const GRACE = 500; let cur = null; const art = new Map();
  /* art that failed is remembered as bad for a minute, so taps open the page straight away instead of flashing an empty scene, then it's tried again */
  function load(id){ if (OFF) return null; let m = art.get(id); if (!m && A && A.splashSet.has(id)) { const i = new Image(); i.decoding = "async"; i.src = artURL(id); if (/\/hd\//.test(i.src)) new Image().src = `assets/cine/${encodeURIComponent(id)}.webp`; /* the portrait that flies is cut from this one */ m = { i, ok: false, bad: false }; m.p = i.decode().then(() => { m.ok = true; if (typeof PORTAL !== "undefined") PORTAL.ready(m, id); return true; }, () => { m.bad = true; setTimeout(() => { if (art.get(id) === m) art.delete(id); }, 60000); return false; }); art.set(id, m); if (art.size > 24) { const k = art.keys().next().value, o = art.get(k); if (o.bmp) o.bmp.close(); art.delete(k); } } return m; }
  const artURL = id => typeof HDSET !== "undefined" && HDSET.has(id) && bigScreen() ? `assets/hd/${encodeURIComponent(id)}.webp` : `assets/cine/${encodeURIComponent(id)}.webp`, within = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(false), ms))]);
  function scene(cls, html, reveal){
    const el = spawn("cx " + cls, "", null, null, html), T = [], flat = cls.startsWith("cx-mx"); let shown = false, over = false; const show = fast => { if (!shown) { shown = true; reveal && reveal(fast); } };
    const s = { el, flat, taps: performance.now() + GRACE, up(){ s.taps = Math.max(s.taps, performance.now() + 360); }, $: q => el.querySelector(q), $$: q => [...el.querySelectorAll(q)], at: (ms, f) => T.push(setTimeout(() => over || f(), ms)), show, end(fast){ if (over) return; over = true; T.forEach(clearTimeout); removeEventListener("keydown", key, true); if (cur === s) cur = null; show(true); if (fast) { el.inert = true; el.style.pointerEvents = "none"; run(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 170, fill: "both" }).finished.catch(() => {}).then(() => el.remove()); } else el.remove(); } };
    const key = e => { if (["Shift", "Control", "Alt", "Meta"].includes(e.key)) return; if (e.key === "Escape" || e.key === " " || e.key === "Enter") { e.preventDefault(); e.stopPropagation(); } if (e.key !== "Escape" && (e.repeat || performance.now() < s.taps)) return; s.end(true); };
    el.addEventListener("pointerdown", e => { e.preventDefault(); if (performance.now() >= s.taps) s.end(true); else if (s.early) s.early(e); }); addEventListener("keydown", key, true); cur = s; return s;
  }
  /* a press that lands on a scene (or on the panel that covers a tab change) ends there. On a phone the rest of the tap used to go on to whatever button was underneath */
  let caught = false; addEventListener("pointerdown", e => { caught = !!(e.target.closest && e.target.closest("#fx")); }, true);
  addEventListener("click", e => { if (!caught || !e.detail) return; caught = false; e.preventDefault(); e.stopImmediatePropagation(); }, true);
  const embers = (n, col) => Array.from({ length: n }, () => `<i class="cx-em" style="left:${(Math.random() * 100).toFixed(1)}%;top:${(45 + Math.random() * 60).toFixed(1)}%;--s:${(3 + Math.random() * 6).toFixed(1)}px;color:${col}"></i>`).join("");
  const drift = s => s.$$(".cx-em").forEach(e => run(e, [{ transform: "translate(0,0) scale(.4)", opacity: 0 }, { opacity: 1, offset: .2 }, { transform: `translate(${(Math.random() - .4) * 120}px,${-160 - Math.random() * 320}px) scale(1)`, opacity: 0 }], { duration: 1100 + Math.random() * 1100, delay: Math.random() * 500, easing: "linear", fill: "both" }));
  const tap = p => { try { if (innerWidth < 900 && navigator.vibrate) navigator.vibrate(p); } catch {} };
  const shake = (el, p = 7) => lv() === 2 && run(el, [{ transform: "none" }, { transform: `translate(${p}px,${-p * .6}px)` }, { transform: `translate(${-p * .7}px,${p * .5}px)` }, { transform: `translate(${p * .35}px,${p * .2}px)` }, { transform: "none" }], { duration: 260, easing: "linear" });
  const letterbox = s => { run(s.$(".cx-bar.t"), [{ transform: "translateY(-100%)" }, { transform: "none" }], { duration: 300, fill: "both" }); run(s.$(".cx-bar.b"), [{ transform: "translateY(100%)" }, { transform: "none" }], { duration: 300, fill: "both" }); };
  /* how a scene leaves: the finished picture slides off behind its slanted gold edge (loading screen: the two sides part). One or two whole layers move,
     and nothing has to be redrawn, masked or re-cut while they do */
  const slabW = () => Math.round(innerHeight * .25) + 60;
  const slab = inner => `<div class="cx-cam slab" style="--sw:${slabW()}px"><i class="cx-w a"></i><div class="cx-h">${inner}</div><i class="cx-w b"></i></div>`;
  function slabIn(s, ms = 300){ const x = innerWidth + slabW(); return run(s.$(".cx-cam"), [{ transform: `translateX(${x}px)` }, { transform: "none" }], { duration: ms, easing: "cubic-bezier(.3,.7,.2,1)", fill: "both" }); }
  function tear(s, ms = 380){
    s.$$(".rz-rays,.rz-crk,.mx-s,.cx-em,.cx-bar").forEach(e => run(e, [{ opacity: getComputedStyle(e).opacity }, { opacity: 0 }], { duration: 120, fill: "forwards" })); s.$$(".cx-t,.cx-vs").forEach(e => run(e, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: s.flat ? "scale(1.1)" : "translateX(-60px)" }], { duration: 160, fill: "forwards" }));
    s.show(); if (typeof AETHER !== "undefined") AETHER.rise(); /* the page goes in while it is still fully covered, then the picture leaves two frames later */
    requestAnimationFrame(() => requestAnimationFrame(() => { if (cur !== s) return; s.el.style.pointerEvents = "none"; s.$$(s.flat ? ".cx-h" : ".cx-cam").forEach(e => { e.style.pointerEvents = "auto"; }); /* taps go to the page as soon as the picture is off it, never to a button still hidden under it */ const q = { duration: ms, easing: "cubic-bezier(.6,0,.2,1)", fill: "both" }; let a;
      if (s.pt && s.pt.alive) { /* their realm stays and the page comes in over it; presses go through once it is there */ s.el.style.pointerEvents = "auto"; setTimeout(() => { s.el.style.pointerEvents = "none"; }, s.quick ? 60 : 160); const h = rect(heroPic()); s.pt.out(s.out || 620, seen(h) ? h : null).then(() => s.end()); if (h) setTimeout(() => { if (cur === s && typeof AETHER !== "undefined") AETHER.wave(h.x, h.y, 1.1, GOLD); }, 120); return; }
      if (s.flat) { const bg = s.$(".cx-bg"); if (bg && s.war) s.war.out(ms + 160); else if (bg) bg.remove(); run(s.$(".cx-h.a"), [{ transform: "none" }, { transform: "translateY(-104%)" }], q); a = run(s.$(".cx-h.b"), [{ transform: "none" }, { transform: "translateY(104%)" }], q); }
      else a = run(s.$(".cx-cam"), [{ transform: "none" }, { transform: `translateX(${-innerWidth - slabW()}px)` }], q);
      a.finished.catch(() => {}).then(() => s.end()); }));
  }
  const LB = `<i class="cx-bar t"></i><i class="cx-bar b"></i>`;

  /* ----- a champion's entrance: lock-in, splash, name, tear. It plays every time you pick a champion (a card, a main, a search, a link to another
     champion). Retracing your steps with the browser's back and forward, reopening an address, switching tabs and redraws get the quick flight ----- */
  let last = 0;
  const heroPic = () => $("#panel .hero .pic");
  /* q: the short entrance and the page of a long one. Every word is there within about 200 ms; what still moves after that is light round it */
  function settle(c, from, col, delay = 0, q = false){
    const to = rect(heroPic()), wrap = $("#panelWrap"), hero = $("#panel .hero"), b = hero && hero.querySelector(".hero-in > div:not(.vs-side)");
    if (from && seen(to)) { const d = fly(c, from, to, { land: () => { burst(to.x, to.y, to.width, col, .7); } }); hide(heroPic(), d); }
    const img = hero && hero.querySelector("img"); if (img) run(img, [{ transform: "scale(1.08)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: q ? 220 : 480, delay });
    if (b) [...b.children].forEach((e, i) => run(e, q ? [{ transform: "translateX(14px)" }, { transform: "none" }] : [{ transform: "translateX(26px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: q ? 170 : 440, delay: delay + (q ? 0 : 120 + i * 60) }));
    deal(panelBits(), q ? { delay, step: 0, y: 12, ms: 170, max: 7, solid: true } : { delay: delay + 60, step: 36, y: 20, ms: 380, max: 7 }); bars(wrap);
  }
  const panelBits = () => [...document.querySelectorAll("#panel > .stabs,#panel > .gtabs,#panel > .sec,#panel > .tip,#panel > .pbox")].concat([...document.querySelectorAll("#panel .sheet-cols .sg > *")]);
  /* the scene starts first and the page is built behind it, so even a slow phone answers a tap at once. Picking the champion whose page is already open plays it
     again over the same page: nothing is rebuilt, so its tab and its scroll stay where they are */
  function open(id){
    if (soft() && lv()) { if (mode === "champ" && current === id) { if (!cur) ease($("#panel")); } else go(id); return; }
    const c = byId[id], here = mode === "champ" && current === id, m = c && lv() === 2 && !cur && !document.hidden && load(id); if (!(here ? c && lv() && !cur : m && !m.bad)) { go(id); return; }
    kill(); enter(c, srcFor(id), here ? () => {} : () => go(id));
  }
  /* the title card belongs to the first time you open somebody from the Champions tab in a session. Everywhere else, and the second time, the page is what you came for */
  const met = (() => { try { return new Set(JSON.parse(sessionStorage.getItem("rift.met")) || []); } catch { return new Set(); } })(), firstTime = id => { const e = src && performance.now() - src.t < 900 && src.el, yes = !met.has(id) && mode === "champ" && !current && !!(e && e.closest && e.closest("#grid,#favs,#hs")); met.add(id); try { sessionStorage.setItem("rift.met", JSON.stringify([...met])); } catch {} return yes; };
  /* for a moment after a page has come in by itself, Escape still means "skip": the short entrance is over before a hand that wants to skip it reaches Escape, and that Escape used to close the page it had just opened */
  let entered = -1e9, hush = null; addEventListener("keydown", e => { if (e.key === "Escape" && !cur && current && performance.now() - entered < 400) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  async function enter(c, from, later){
    const wrap = $("#panelWrap"), col = roleCol(c), L = lv(), quick = () => { if (wide() || L === 1) run(wrap, [{ opacity: 0 }, { opacity: 1 }], { duration: 180 }); else run(wrap, [{ transform: "translateY(5%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 300 }); settle(c, from, col); watch(); };
    if (L < 2 || !A) return quick();
    const m = load(c.id); if (!m || m.bad) return quick();
    const box = Math.min(150, innerWidth * .3), mid = { width: box, height: box, left: innerWidth / 2 - box / 2, top: innerHeight * .42 - box / 2, x: innerWidth / 2, y: innerHeight * .42 }, ab = abilities(c);
    const long = firstTime(c.id), AT = long ? { build: 160, show: 400, out: 560, rate: 1.2 } : { build: 20, show: 150, out: 210, rate: 2.1 }; /* ms after the press: the page is built (unseen), then shown */
    const list = mode === "champ" && !current; let veil = null, here = false, seenPage = false; const spots = src && performance.now() - src.t < 900 ? stood : []; const cover = () => { veil = run(wrap, [{ opacity: 0 }, { opacity: 0 }], { duration: 6000 }); }; /* the page is built behind the scene once it covers the screen (later) */
    const s = scene("cx-in", slab(`<img src="${artURL(c.id)}" alt="">`) + (long ? LB + `<div class="cx-t"><small>${esc(ab ? ab.title : c.r)}</small><strong>${esc(c.n)}</strong></div>` : ""), fast => { seenPage = true; if (!fast && !s.dropped) entered = performance.now(); /* not after a skip: a second Escape then means close */ if (!here) { here = true; if (!s.dropped) later(); } if (hush) { hush.cancel(); hush = null; } if (veil) veil.cancel(); if (fast) run(wrap, [{ opacity: .3 }, { opacity: 1 }], { duration: 160 }); else if (!s.dropped) settle(c, null, col, 0, true); });
    s.quick = !long; s.out = AT.out; s.want = c.id;
    /* another champion tapped before the page is in view, even if it is built already: the last pick wins, and the first one's page stays unseen */
    s.early = e => { const b = list && !seenPage && mode === "champ" && (!current || current === c.id) && (here ? (spots.find(([, q]) => Math.abs(e.clientX - q.x) < q.width / 2 && Math.abs(e.clientY - q.y) < q.height / 2) || [])[0] : (n => n && n.dataset.pick)(document.elementsFromPoint(e.clientX, e.clientY).map(n => n.closest("[data-pick]")).find(Boolean))); if (b && b !== c.id) { const built = here; s.dropped = true; s.end(); if (hush) hush.cancel(); hush = built ? run(wrap, [{ opacity: 0 }, { opacity: 0 }], { duration: 1500 }) : null; open(b); if (cur && built) cur.instead = c.id; /* its address may still be on the way, and must not end the new entrance */ } };
    s.el.style.setProperty("--rc", col); const up = typeof PAGEFLOW !== "undefined" && PAGEFLOW.lift(s, c, from); /* the portrait you pressed, on its way to the middle */ const cam = s.$(".cx-cam"), hold = [cam, s.$(".cx-t"), ...s.$$(".cx-bar")].filter(Boolean).map(e => run(e, [{ opacity: 0 }, { opacity: 0 }], { duration: 4000 })); watch(1300);
    /* the picture is still on its way: the portrait you tapped is locked on to, so the tap is seen to have worked */
    let ring = null; s.at(90, () => { if (!m.ok && !up && seen(from)) ring = lock(from, col, 900); });
    const live = typeof PORTAL !== "undefined" && PORTAL.can(); if (!live) { const ok = await within(m.p, long ? 220 : 60); if (ring) ring.remove(); if (cur !== s) return; if (!ok) { s.show(); s.end(true); return; } } else { await new Promise(r => requestAnimationFrame(r)); if (cur !== s) return; } /* the world has the small picture at hand and waits for nothing */ s.up(); const t0 = performance.now();
    if (long) { hold.forEach(a => a.cancel()); letterbox(s); } else hold[0].cancel(); if (up) up.go(box, !long);
    /* with a graphics chip the seam tears open where you pressed and their realm comes through (flow-portal.js, flow-world.js), otherwise the picture slides in */
    const pt = typeof PORTAL !== "undefined" && PORTAL.scene(s.el, m.i, c.id, from, AETHER.theme(c.id) || [GLX.rgb(col), GLX.rgb(TEAL)], 0, AT.rate); if (pt) { s.pt = pt; s.el.classList.add("pt"); } else slabIn(s, long ? 260 : 130);
    run(s.$(".cx-h img"), [{ transform: "scale(1.12)" }, { transform: "none" }], { duration: 1250, easing: "cubic-bezier(.2,.7,.3,1)", fill: "both" });
    if (long) { run(s.$(".cx-t strong"), [{ transform: "scale(1.35)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 190, delay: 50 }); run(s.$(".cx-t small"), [{ transform: "translateX(40px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 190, delay: 90 }); }
    /* the page is built behind the picture once it covers the screen: the slide above runs on the graphics chip, so this work can't make it stutter */
    const full = () => { if (cur !== s || s.full) return; s.full = true; if (!here) { here = true; cover(); later(); } if (long) burst(mid.x, mid.y, box, col, .6); if (up) up.melt(!long); }; const since = performance.now() - t0; if (pt) pt.in(AT.build); s.at(Math.max(0, AT.build - since), full); s.at(Math.max(40, AT.show - since), () => { full(); tear(s, long ? 260 : 150); });
  }
  /* back to the list: the portrait goes home to its card */
  let leaving = false;
  function leave(done){
    const L = lv(), c = byId[current]; if (!L || !c || leaving || soft()) { if (!leaving) done(); return; } if (typeof AETHER !== "undefined") AETHER.lower(); if (cur) { cur.dropped = true; cur.end(); } leaving = true;
    const hp = rect(heroPic()), w = $("#panelWrap"), t0 = performance.now(), el = cardPic(c.id), r = rect(el); let d = 0;
    if (seen(r) && hp && seen(hp)) { d = fly(c, hp, r, { land: () => burst(r.x, r.y, r.width, roleCol(c), .4) }); hide(el, d); hide(heroPic(), d); }
    run(w, wide() ? [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.985)" }] : [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(4%)" }], { duration: 150, easing: "ease-out", fill: "both" }).finished.catch(() => {}).then(() => { leaving = false; done(); for (const a of w.getAnimations()) a.cancel(); const n = cardPic(c.id); if (d && n !== el) hide(n, Math.max(0, d - (performance.now() - t0))); });
  }
  function home(c, hp){ const el = cardPic(c.id), r = rect(el); if (seen(r) && hp && seen(hp)) { const d = fly(c, hp, r, { land: () => burst(r.x, r.y, r.width, roleCol(c), .4) }); hide(el, d); } }
  const cardPic = id => { const c = [...document.querySelectorAll(`#favs [data-pick="${id}"] .pic,#grid [data-pick="${id}"] .pic`)]; return c.find(e => seen(rect(e))) || c[0]; };
  /* phones: the game and duo panels slide away */
  function away(done){ if (!lv() || wide()) { done(); return; } if (typeof AETHER !== "undefined") AETHER.lower(); const w = $("#panelWrap"); run(w, [{ transform: "none", opacity: 1 }, { transform: "translateX(9%)", opacity: 0 }], { duration: 160, easing: "ease-out", fill: "both" }).finished.catch(() => {}).then(() => { done(); for (const a of w.getAnimations()) a.cancel(); }); }
  function sheetIn(){ if (!lv()) return; const w = $("#panelWrap"); if (soft()) { ease(w); return; } if (!wide()) run(w, [{ transform: "translateX(12%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 320 }); else run(w, [{ transform: "translateX(40px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 380 }); plan(60); }
  function plan(d = 0){ if (soft()) { if (lv()) ease($("#panel")); return; } deal(panelBits(), { delay: d, step: 36, y: 18, ms: 360, max: 7 }); bars($("#panel")); const p = $("#panel"); setTimeout(() => { let k = 0; p.querySelectorAll(".lineup li").forEach(li => { const r = rect(li); if (seen(r) && k < 12) strike(li, k++, r); }); ignite(p, null, 120); }, d + 60);  watch(); }

  /* ----- moving between screens ----- */
  /* the cards in view round the pressed one. A card out of sight is asleep, and measuring it wakes it, so this stops at the first one it meets on either side */
  const near = b => { const all = [...b.closest("#grid,#favs").querySelectorAll("[data-pick]")], i = all.indexOf(b), out = []; for (const d of [-1, 1]) for (let k = d < 0 ? i : i + 1; all[k]; k += d) { const q = rect(all[k]); if (!seen(q)) break; out.push([all[k].dataset.pick, q]); } return out; };
  let src = null, pre = null, booted = false, stood = []; /* stood: where the cards were at the press, for a tap that comes just after they are gone. Read then, because once the page is being built it costs a whole new layout */
  const snap = () => ({ mode, view, current, enemy, duoId, hero: current && !soft() && rect(heroPic()) });
  /* the second half of a double-click never presses something that has only just appeared under the pointer. After Back, that something is the logo, which starts Rift again */
  let hit = null; const tagOf = b => b ? b.id + JSON.stringify(b.dataset) : "";
  addEventListener("click", e => { if (!e.detail) return; const b = e.target.closest && e.target.closest("button"), now = performance.now(), h = hit; if (h && now - h.t < GRACE && Math.hypot(e.clientX - h.x, e.clientY - h.y) < 8 && tagOf(b) !== h.k) { e.preventDefault(); e.stopImmediatePropagation(); return; } hit = b && { t: now, x: e.clientX, y: e.clientY, k: tagOf(b) }; }, true);
  addEventListener("click", e => { const b = e.target.closest && e.target.closest("button"); pre = { t: performance.now(), s: snap() }; if (!b) { src = null; return; } const p = b.querySelector(".pic,.fpic"), d = b.dataset; src = { t: performance.now(), el: b, x: e.clientX || (rect(b) || {}).x || innerWidth / 2, y: e.clientY || (rect(b) || {}).y || innerHeight / 2, pic: rect(p), id: d.pick || d.open || d.adv || d.gme || d.openDuo || d.scme || d.play || d.scset || null }; stood = d.pick && mode === "champ" && !current && b.closest("#grid,#favs") ? near(b) : [];
    if (lv() === 2 && b.matches(".gold,.scan-cta:not(.live-cta),.ng,.gs-show")) { spawn("fx-hex", `left:${src.x - 40}px;top:${src.y - 40}px;width:80px;height:80px;color:${GOLD}`, [{ transform: "scale(.3)", opacity: .9 }, { transform: "scale(1.5)", opacity: 0 }], { duration: 420 }, HEX); } }, true);
  addEventListener("pointerdown", e => { const b = e.target.closest && e.target.closest("[data-pick],[data-open],[data-gmgame],[data-gmchamp],[data-planopen],[data-oddopen]"), d = b && b.dataset; if (b && (mode !== "game" || d.open) && lv() === 2) load(d.pick || d.open || d.gmgame || d.gmchamp || d.planopen || d.oddopen); }, true);
  const srcFor = id => src && performance.now() - src.t < 900 && src.pic && seen(src.pic) && (src.id === id || !src.id) ? src.pic : (r => seen(r) ? r : null)(rect(cardPic(id)));
  const ORDER = ["champ", "counter", "duo", "game", "games"], tab = s => s.mode;
  function nav(was){
    if (pre && performance.now() - pre.t < 700) was = pre.s; pre = null; if (!booted || !lv()) return;
    /* the enemy or partner that is already up, picked again: a double-click leaves the first entrance alone, a later click plays it again */
    const id = mode === "counter" ? enemy : mode === "duo" ? duoId : null, again = id && was.mode === mode && id === (mode === "counter" ? was.enemy : was.duoId) && src && src.id === id && src.el.dataset.pick && performance.now() - src.t < 300; if (again && performance.now() - last < GRACE) return;
    const now = performance.now(), fast = now - last < 320; last = now; if (cur && cur.want && (cur.want === current || cur.instead === current) && mode === "champ") return; if (!(wiping && tab(was) !== tab({ mode, view }))) kill(); /* the change happens under a gate that is still open: it finishes by itself */
    if (soft()) { const t = tab(was) !== tab({ mode, view }); if (t && wiping) return; if (t) ease(sheetOf(), 0, 0); if (mode === "champ" && current ? listGone === false && !(was.mode === "champ" && was.current) : false) tuck(top()); else if (!current && untuck()) return; if (t) return; if (current !== was.current && !current) return; else if (current !== was.current || enemy !== was.enemy || duoId !== was.duoId) ease($("#panelWrap")); return; }
    /* a champion reached without a pick (back, forward, an address): the quick flight, never the full entrance */
    if (mode === "champ" && current && current !== was.current) { const c = byId[current]; if (fast) return settle(c, null, roleCol(c)); const from = was.current ? null : srcFor(current), wrap = $("#panelWrap");
      if (wide() || lv() === 1) run(wrap, [{ opacity: 0 }, { opacity: 1 }], { duration: 180 }); else run(wrap, [{ transform: "translateY(5%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 300 }); settle(c, from, roleCol(c)); watch(); return; }
    if (mode === "counter" && enemy && (enemy !== was.enemy || again)) return target(byId[enemy], "#FF5A6E", was);
    if (mode === "duo" && duoId && (duoId !== was.duoId || again)) return target(byId[duoId], TEAL, was);
    if (was.current && !current && mode === was.mode && view === was.view) return PAGEFLOW.gone() ? undefined : home(byId[was.current], was.hero);
    if (wiping && tab(was) !== tab({ mode, view })) return;
    if (tab(was) !== tab({ mode, view })) return swap(Math.sign(ORDER.indexOf(tab({ mode, view })) - ORDER.indexOf(tab(was))) || 1, fast);
    if (was.enemy && !enemy || was.duoId && !duoId) plan(0);
  }
  /* counter finder and duos: the pick flies into the banner and gets locked on */
  function target(c, col, was){
    const w = $("#panelWrap"), from = srcFor(c.id); if (!wide()) run(w, [{ transform: "translateY(5%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 300 }); settle(c, from, col);
    const r = rect(heroPic()); if (lv() === 2 && seen(r)) setTimeout(() => { const q = rect(heroPic()); if (q) lock(q, col); }, 360);
    /* counters strike the enemy; duo partners link to each other */
    if (lv() === 2) setTimeout(() => { const h = rect(heroPic()); if (!seen(h) || (mode !== "counter" && mode !== "duo")) return; [...document.querySelectorAll(mode === "counter" ? "#panel .cf-row .pic" : "#panel .mur .pic")].slice(0, 3).forEach((e, i) => { const p = rect(e); if (!seen(p)) return; setTimeout(() => { if (mode === "counter") beam(p, h, "#FFB0BA", "#FF5A6E"); else beam(h, p, "#D8FFFA", TEAL); }, i * 130); }); }, 820); watch();
  }
  function beam(a, b, hot, col){ const d = Math.hypot(b.x - a.x, b.y - a.y), g = Math.atan2(b.y - a.y, b.x - a.x); spawn("fx-beam", `left:${a.x}px;top:${a.y}px;width:${d}px;background:linear-gradient(90deg,transparent,${col} 55%,${hot} 96%);box-shadow:0 0 12px ${col}`, [{ transform: `rotate(${g}rad) scaleX(0)`, opacity: 1 }, { transform: `rotate(${g}rad) scaleX(1)`, opacity: 1, offset: .42 }, { transform: `rotate(${g}rad) scaleX(1)`, opacity: 0 }], { duration: 420, easing: "cubic-bezier(.4,0,.2,1)" }); setTimeout(() => burst(b.x, b.y, b.width * .8, col, .35), 170); }
  function lock(r, col, ms = 620){ const p = 9; return spawn("fx-lock", `left:${r.left - p}px;top:${r.top - p}px;width:${r.width + 2 * p}px;height:${r.height + 2 * p}px;color:${col}`, [{ transform: "scale(1.9) rotate(45deg)", opacity: 0 }, { transform: "none", opacity: 1, offset: .45 }, { transform: "none", opacity: 1, offset: .8 }, { transform: "scale(.96)", opacity: 0 }], { duration: ms }, "<i></i><i></i><i></i><i></i>"); }
  /* a main tab: a slanted navy panel with a gold edge sweeps across. The page changes while it is covered, so the work is never seen, and only that one
     panel ever moves. Taps still go through while it leaves */
  let wiping = 0;
  const sheetOf = () => document.querySelector(".wrap");
  /* Automatic: the old page fades quickly, the new one is built while nothing is seen, then it comes in as one sheet. The place behind follows once the page is there, so the two never ask for the same frame */
  function turn(want, fn, dir){ const w = sheetOf(), pw = $("#panelWrap"), over = () => !wide() && pw.dataset.open === "true"; wiping = 1; last = performance.now(); nextWipe = null; const a = run(w, [{ opacity: 1 }, { opacity: 0 }], { duration: 90, easing: "ease-in", fill: "both" }); let did = false;
    const land = () => { if (did) return; did = true; pre = null; const hold = PIECES.can() && !over(), y = top(); if (hold) { if (y > 0) w.style.minHeight = y + innerHeight + "px"; building = true; } else if (document.querySelector(".zz")) PIECES.free(); try { (nextWipe || fn)(); } finally { nextWipe = null; wiping = 0; a.cancel(); if (hold) { building = false; PIECES.sleep(PIECES.cut(w)); if (mode !== "game" && mode !== "games") for (const e of document.getElementById("grid").children) e.classList.add("far"); PIECES.wake([...w.querySelectorAll(".zz")].filter(e => e.parentNode.id !== "grid")); PIECES.wake(nearby(y)); below(); } ease(w, over() ? 0 : dir * 14, 0); } }; a.finished.catch(() => {}).then(() => setTimeout(land)); setTimeout(land, 260); }
  /* the cards that can be on the screen: the ones below are woken later, unseen (flow-hall.js) */
  const nearby = (y = 0) => { const g = document.getElementById("grid"), n = Math.ceil(innerWidth / (innerWidth < 900 ? 84 : 130)) * Math.ceil((innerHeight + y) / 130); return [...g.children].slice(0, n).filter(e => e.classList.contains("far")); };
  const below = () => setTimeout(() => { if (listGone === false) PIECES.late(document.querySelectorAll("#grid > .far"), () => { if (listGone === false) { sheetOf().style.minHeight = ""; document.documentElement.style.overflowAnchor = ""; } }); }, 1500);
  /* a champion's page covers the list. While it is up the list isn't there for the browser: nothing in it is styled, laid out or painted again. It comes back in pieces, where you left it */
  let listGone = false; const top = () => atY; let atY = 0; addEventListener("scroll", e => { if (e.target === document && listGone === false) atY = scrollY; }, { passive: true, capture: true });
  let pageY = 0; document.getElementById("panelWrap").addEventListener("scroll", e => { pageY = e.currentTarget.scrollTop; }, { passive: true });
  const listOf = () => document.querySelector(".wrap > .col:first-child"), tuck = y => { const l = listOf(); if (!l || !PIECES.can()) return; if (y > 0) sheetOf().style.minHeight = y + innerHeight * 1.5 + "px"; listGone = y; document.documentElement.style.overflowAnchor = "none"; /* what comes back above must not push you down */ PIECES.sleep(PIECES.cut(l)); for (const e of document.getElementById("grid").children) e.classList.add("far"); },
    untuck = () => { if (listGone === false) return false; const y = listGone; listGone = false; if (!PIECES.can()) { PIECES.free(); sheetOf().style.minHeight = document.documentElement.style.overflowAnchor = ""; if (y > 0) scrollTo(0, y); return true; } PIECES.wake([...listOf().querySelectorAll(".zz")].filter(e => e.parentNode.id !== "grid")); PIECES.wake(nearby(y)); if (y > 0) PIECES.then(() => { if (listGone === false && Math.abs(scrollY - y) > 1) scrollTo(0, y); }); below(); ease(listOf(), 0, 6, 180); return true; };
  let nextWipe = null; /* another tab pressed while the blade is still crossing: the last one pressed is where it lands */
  function wipe(want, fn){
    if (wiping && lv() === 2) { nextWipe = fn; return; }
    const a = ORDER.indexOf(tab({ mode, view })), b = ORDER.indexOf(want === "duo-home" ? "duo" : want), dir = Math.sign(b - a), now = performance.now();
    if (lv() < 2 || !dir || wiping || now - last < 320 || cur) { fn(); return; }
    if (soft()) { turn(want, fn, dir); return; }
    kill(); wiping = 1; last = now; const X = innerWidth + slabW(), P = typeof PORTAL !== "undefined" && PORTAL.tab(ORDER[b], dir, src && now - src.t < 500 ? { x: src.x, y: src.y } : null), e = P ? P.el : spawn("fx-slab", `--sw:${slabW()}px`, null, null, `<i class="cx-w a"></i><b>${HEX}</b><i class="cx-w b"></i>`); e.style.pointerEvents = "auto"; nextWipe = null; e.addEventListener("pointerdown", x => { const b = document.elementsFromPoint(x.clientX, x.clientY).map(n => n.closest("[data-mode]")).find(Boolean); if (b) b.click(); }); watch(900);
    const go = P ? { finished: P.in(230) } : run(e, [{ transform: `translateX(${dir * X}px)` }, { transform: "none" }], { duration: 190, easing: "cubic-bezier(.4,.2,.3,1)", fill: "both" }); let did = false;
    const swapNow = () => { if (did) return; did = true; if (P) P.full(); /* closed, however slow this computer is */ pre = null; (nextWipe || fn)(); nextWipe = null; if (location.hash && mode === "game") gameIn(); else if (mode === "champ" && view === "mains") roster(90);
      requestAnimationFrame(() => requestAnimationFrame(() => { e.style.pointerEvents = "none"; wiping = 0; if (nextWipe) { const f = nextWipe; nextWipe = null; f(); } const o = P ? { finished: P.out(420) } : run(e, [{ transform: "none" }, { transform: `translateX(${-dir * X}px)` }], { duration: 300, easing: "cubic-bezier(.5,0,.2,1)", fill: "both" }); o.finished.catch(() => {}).then(() => e.remove()); })); };
    go.finished.catch(() => {}).then(swapNow); setTimeout(swapNow, 420);
  }
  const gameIn = () => draft(60);
  /* a main tab, simpler: whip-pan. The blade crosses, the new screen ripples in from where you tapped */
  function swap(dir, fast){
    const L = lv(), x = dir * (L === 2 ? 46 : 18); 
    const bits = [...document.querySelectorAll(".wrap > .col:first-child > *:not(.grid),.game > *:not(.picker)")].filter(e => !e.hidden && e.id !== "gamesec"), from = 0;
    if (fast) { deal(bits, { x: x / 2, y: 0, ms: 220, step: 0 }); return; }
    if (mode === "game" && L === 2) { draft(); } else deal(bits, { x, y: 0, step: 24, ms: 400 });
    const cards = [...document.querySelectorAll("#grid .card,#favs .card")]; if (mode !== "game" && cards.length) run($("#grid"), [{ transform: "translateY(16px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 300 });
    if ($("#panelWrap").dataset.open === "true") { run($("#panelWrap"), [{ transform: `translateX(${wide() ? 60 : 12 * dir}px)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 440, delay: 60 }); plan(140); } watch();
  }
  /* the draft board: your side from the left, theirs from the right, and they meet at VS */
  function draft(d0 = 0){
    const a = document.querySelectorAll("#gteam > *"), b = document.querySelectorAll("#gfoes > *"), W = Math.min(innerWidth * .5, 420);
    deal(document.querySelectorAll(".game > *:not(#gteam):not(#gfoes):not(.vsbar):not(.picker)"), { y: 20, step: 40, ms: 420, delay: d0 * .4 });
    [[a, -1], [b, 1]].forEach(([l, d]) => l.forEach((e, i) => run(e, [{ transform: `translateX(${d * W}px) scale(.8)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 560, delay: d0 + 80 + (d < 0 ? 4 - i : i) * 46 })));
    const v = $(".vsbar span"); run(v, [{ transform: "scale(4)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 340, delay: d0 + 430, easing: IO }); setTimeout(() => { const r = rect(v); if (seen(r) && mode === "game") burst(r.x, r.y, 70, TEAL, 1); }, d0 + 740);
  }
  /* filters: cards that stay slide to their new seat, new ones pop in */
  function shuffle(fn){
    const L = lv(); if (!L) { fn(); return; } if (soft()) { const h = PIECES.can(); const y = top(); building = h; try { fn(); } finally { building = false; } if (h) { PIECES.wake(nearby(y)); below(); } ease($("#grid"), 0, 6, 180); return; } const was = new Map(); document.querySelectorAll("#grid .card").forEach(e => { const r = rect(e); if (seen(r)) was.set(e.firstElementChild.dataset.pick, r); }); fn(); const z = zoom(); let n = 0, k = 0;
    const l = [...document.querySelectorAll("#grid .card")].map(e => [e, rect(e)]).filter(x => seen(x[1])).slice(0, L === 2 ? 80 : 30);
    for (const [e, r] of l) { const o = was.get(e.firstElementChild.dataset.pick); if (o) { if (Math.abs(o.left - r.left) + Math.abs(o.top - r.top) > 2) run(e, [{ transform: `translate(${(o.left - r.left) / z}px,${(o.top - r.top) / z}px)` }, { transform: "none" }], { duration: 440, easing: "cubic-bezier(.3,1,.3,1)" }); } else run(e, [{ transform: "scale(.6)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 340, delay: Math.min(260, k++ * 12) }); }
    watch(450);
  }
  /* inner tabs: the page slides the way you moved */
  function tabIn(dir){ if (!lv()) return; if (soft()) { for (const e of panelBits()) if (!e.matches(".stabs,.gtabs") && seen(rect(e))) ease(e, Math.sign(dir) * 10, 0, 180); return; } SLIDE.arrive(panelBits().filter(e => !e.matches(".stabs,.gtabs")), dir); bars($("#panel")); ignite($("#panel"), null, 60, true); const c = $("#panel .lanewr .lv"); count(c); levels($("#panel"), true); }
  /* a new page under the tabs: a copy of the old one leaves while it arrives (flow-slide.js) */ const gl = fn => { if (fn === renderPanel && !soft()) SLIDE.keep(panelBits().filter(e => !e.matches(".stabs,.gtabs"))); fn(); };

  /* phones: swipe between tabs. The page follows your finger, then finishes the move or springs back */
  { let g = null; const tabs = () => mode === "champ" && current ? [...document.querySelectorAll("#panel .stabs button")] : mode === "game" && gameSheet ? [...document.querySelectorAll("#panel .gtabs button")] : [];
    const bits = () => mode === "champ" ? [...document.querySelectorAll("#panel .sheet-cols .sg")].filter(e => e.offsetParent) : [...document.querySelectorAll("#panel > .gtabs ~ *")].slice(0, 12);
    const move = (dx, w) => { SLIDE.drift(mode === "champ" ? "#panel .stabs" : "#panel .gtabs", -dx / w); return g.bits.forEach(e => { e.style.transform = dx ? `translateX(${dx}px)` : ""; e.style.opacity = dx ? String(1 - Math.min(.55, Math.abs(dx) / w * .7)) : ""; }); };
    const pan = document.getElementById("panelWrap");
    pan.addEventListener("pointerdown", e => { g = null; if (e.pointerType === "mouse" || innerWidth >= 900 || e.target.closest(".btabs,.lvl,.stabs,.gtabs,.hero,input,.tl")) return; const t = tabs(); if (t.length) g = { x: e.clientX, y: e.clientY, t: performance.now(), tabs: t, id: e.pointerId, on: false }; }, { passive: true });
    pan.addEventListener("pointermove", e => { if (!g || e.pointerId !== g.id) return; const dx = e.clientX - g.x, dy = e.clientY - g.y; if (!g.on) { if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) { g = null; return; } if (Math.abs(dx) < 14 || Math.abs(dx) < Math.abs(dy) * 1.5) return; g.on = true; g.bits = bits(); g.i = g.tabs.findIndex(b => b.getAttribute("aria-pressed") === "true"); try { pan.setPointerCapture(g.id); } catch {} } const edge = (dx > 0 && g.i === 0 && mode === "game") || (dx < 0 && g.i === g.tabs.length - 1); g.dx = edge ? dx * .22 : dx; move(g.dx, innerWidth); }, { passive: true });
    const end = e => { if (!g || e.pointerId !== g.id) { return; } if (!g.on) { g = null; return; } const s = g, dx = s.dx || 0, v = dx / Math.max(1, performance.now() - s.t), n = s.i + (dx < 0 ? 1 : -1), go = e.type === "pointerup" && (Math.abs(dx) > innerWidth * .24 || Math.abs(v) > .45); s.bits.forEach(b => { b.style.transform = b.style.opacity = ""; }); SLIDE.drift(mode === "champ" ? "#panel .stabs" : "#panel .gtabs", null, go ? dx : 0);
      g = null; if (go && s.tabs[n]) { s.tabs[n].click(); return; } if (go && n < 0 && mode === "champ") { closePanel(); return; } if (lv()) s.bits.forEach(b => run(b, [{ transform: `translateX(${dx}px)` }, { transform: "none" }], { duration: 320, easing: HIT })); };
    pan.addEventListener("pointerup", end); pan.addEventListener("pointercancel", end); }

  /* ----- draft: the pick flies to its square and locks in ----- */
  let placedAt = 0;
  function placed(id, side){
    const L = lv(); if (!L || performance.now() - placedAt < 60) return; placedAt = performance.now();
    const el = document.querySelector(side === "me" ? "#gteam [data-you]" : side === "ally" ? `#gteam [data-unally="${id}"]` : `#gfoes [data-unfoe="${id}"]`), r = rect(el), c = byId[id]; if (!seen(r)) return; const col = side === "foe" ? "#FF5A6E" : side === "me" ? GOLD : "#45E29A", from = src && src.id === id && src.pic && performance.now() - src.t < 500 ? src.pic : null;
    const hit = () => { tap(side === "me" ? 22 : 12); burst(r.x, r.y, r.width, col, side === "me" ? 1.4 : .8); spawn("fx-fl", `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`, [{ opacity: .85 }, { opacity: 0 }], { duration: 320 }); if (el.isConnected) run(el, [{ transform: "scale(1.14)" }, { transform: "scale(.96)", offset: .5 }, { transform: "none" }], { duration: 340, easing: "ease-out" }); };
    if (from) { const d = fly(c, from, r, { land: hit }); hide(el.querySelector(".fpic"), d); } else { run(el, [{ transform: "scale(.7)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 260 }); setTimeout(hit, 140); }
    if (side === "me" && $("#panelWrap").dataset.open === "true") plan(120);
  }
  /* new game: everyone recalls, rising away in a column of light */
  function recall(fn){ shown.clear(); const L = lv(); if (!L) { fn(); return; } const g = [...document.querySelectorAll("#gteam .filled,#gfoes .filled")].map(e => [rect(e), e.querySelector(".fpic")]).filter(x => seen(x[0])); const gh = g.map(([r, p], i) => { const e = spawn("fx-gh", `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`, [{ transform: "none", opacity: 1 }, { transform: "translateY(-70px) scaleX(.3) scaleY(1.5)", opacity: 0 }], { duration: 480, delay: i * 30, easing: "cubic-bezier(.5,0,.8,.6)" }); if (p) e.appendChild(p.cloneNode(true)); if (L === 2) spawn("fx-col", `left:${r.x - r.width * .4}px;top:${r.top - 160}px;width:${r.width * .8}px;height:${r.height + 160}px`, [{ transform: "scaleX(.1)", opacity: 0 }, { transform: "none", opacity: .9, offset: .4 }, { transform: "scaleX(0)", opacity: 0 }], { duration: 560, delay: i * 30 }); }); fn(); }

  /* ----- the loading screen: ten champions, VS, and the cut that opens onto your plan. Once per game ----- */
  const shown = new Set();
  async function match(reveal){
    const me = byId[game.me], foes = SLOTS.map(r => game.foes.map(id => byId[id]).find(c => c && game.pos[c.id] === r)).filter(Boolean), key = game.me + "|" + [...game.foes].sort().join(); const L = lv();
    if (!L || !me || foes.length < 3 || shown.has(key) || !A || soft()) { reveal(); sheetIn(); return; } shown.add(key);
    const al = teamOf(me), ally = SLOTS.map(r => r === myPos(me) ? me : al.find(c => game.apos[c.id] === r)).filter(Boolean); if (!ally.includes(me)) ally.unshift(me);
    const cardH = (c, s) => `<div class="mx-c${c === me ? " you" : ""}" style="--rc:${roleCol({ r: s === "f" ? game.pos[c.id] : c === me ? myPos(me) : game.apos[c.id] })}">${A.splashSet.has(c.id) && !OFF ? `<img src="assets/splash/${encodeURIComponent(c.id)}.webp" alt="">` : fillPic(c)}<span>${c === me ? "<b>You</b>" : ""}${esc(c.n)}</span></div>`;
    const s = scene("cx-mx", `<i class="cx-bg"></i><div class="cx-cam"><div class="cx-h a"><div class="mx-r f">${foes.map(c => cardH(c, "f")).join("")}</div></div><div class="cx-h b"><div class="mx-r y">${ally.map(c => cardH(c, "a")).join("")}</div></div></div><i class="cx-cut"></i>${LB}<div class="cx-vs"><strong>VS</strong></div><span class="mx-s">Tap to skip</span>`, () => { reveal(); sheetIn(); });
    const vsBg = s.$(".cx-bg"); run(vsBg, [{ opacity: 0 }, { opacity: 1 }], { duration: 170, fill: "both" }); const war = L === 2 && typeof PORTAL !== "undefined" && PORTAL.clash(vsBg, "#2BE3D2", "#FF4D6A"); if (war) { s.war = war; s.el.classList.add("war"); } letterbox(s); watch(1800); const F = s.$$(".mx-r.f .mx-c"), Y = s.$$(".mx-r.y .mx-c"), vs = s.$(".cx-vs"), hold = [...F, ...Y, vs].map(e => run(e, [{ opacity: 0 }, { opacity: 0 }], { duration: 5000 }));
    await within(Promise.all(s.$$("img").map(i => i.decode().catch(() => {}))), 500); if (cur !== s) return; s.up(); hold.forEach(a => a.cancel());
    const h = innerHeight * .62; if (L === 2) { F.forEach((e, i) => run(e, [{ transform: `translateY(${-h}px) rotate(${(i - 2) * 5}deg)` }, { transform: "none" }], { duration: 620, delay: 60 + Math.abs(i - 2) * 70 })); Y.forEach((e, i) => run(e, [{ transform: `translateY(${h}px) rotate(${(2 - i) * 5}deg)` }, { transform: "none" }], { duration: 620, delay: 170 + Math.abs(i - 2) * 70 })); } else { run(s.$(".mx-r.f"), [{ transform: `translateY(${-h}px)` }, { transform: "none" }], { duration: 460 }); run(s.$(".mx-r.y"), [{ transform: `translateY(${h}px)` }, { transform: "none" }], { duration: 460, delay: 80 }); }
    const hit = L === 2 ? 760 : 420; run(vs, [{ transform: "scale(5)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 280, delay: hit - 200, easing: IN });
    s.at(hit + 70, () => { if (war) war.in(260); tap([18, 30, 40]); burst(innerWidth / 2, innerHeight / 2, 130, TEAL, 2); spawn("fx-flash", "", [{ opacity: .6 }, { opacity: 0 }], { duration: 240 }); shake(s.$(".cx-cam"), 10); const p = L === 2 ? 14 : 6, k = { duration: 420, easing: OUT }; run(s.$(".mx-r.f"), [{ transform: `translateY(${-p}px)` }, { transform: "none" }], k); run(s.$(".mx-r.y"), [{ transform: `translateY(${p}px)` }, { transform: "none" }], k); const y = s.$(".mx-c.you"); if (y && L === 2) setTimeout(() => { if (y.isConnected) lock(rect(y), GOLD, 700); }, 180); });
    s.at(hit + (L === 2 ? 1000 : 560), () => tear(s, 420));
  }

  /* skill points light up level by level */
  function levels(root, quick = false){ if (!lv()) return; root.querySelectorAll(".lvl").forEach(t => { if (!seen(rect(t))) return; const on = [...t.querySelectorAll("td.on")].sort((a, b) => a.cellIndex - b.cellIndex); on.forEach((td, i) => run(td, [{ transform: "scale(.2)", opacity: 0 }, { transform: "scale(1.22)", opacity: 1, offset: .6 }, { transform: "none", opacity: 1 }], { duration: quick ? 240 : 300, delay: quick ? 60 + Math.min(150, i * 10) : 160 + i * 34 })); }); }
  /* the opening: when the logo tears apart, the bar drops, your mains step forward and the champions ripple out from the middle */
  function curtain(){ if (!lv() || !CHAMPS.length) return; if (soft()) { ease(sheetOf(), 0, 0, 320); return; } if (mode !== "champ" || current) { if (mode === "game") draft(); else plan(0); return; } run($(".bar-in"), [{ transform: "translateY(-30px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 560, delay: 60 }); roster(120); deal(document.querySelectorAll("#favsec > .label,.welcome,.pchg-slot,#list-h,.list-top"), { y: 18, step: 50, delay: 90 }); run($("#grid"), [{ transform: "translateY(40px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 560, delay: 200 }); }
  function roster(d = 0){ const big = [...document.querySelectorAll("#favs .card,#grid .card.big")].filter(e => seen(rect(e))).slice(0, 12); if (!lv()) return; big.forEach((e, i) => { run(e, lv() === 2 ? [{ transform: "perspective(700px) translateY(60px) rotateX(38deg) scale(.86)", opacity: 0 }, { transform: "perspective(700px) translateY(0) rotateX(0) scale(1)", opacity: 1 }] : [{ transform: "translateY(20px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 520, delay: d + i * 55 }); }); }

  /* ----- after the game ----- */
  const WING = [0, 1, 2, 3, 4].map(i => `<path d="M0 ${i * 13} L${-120 + i * 17} ${-38 + i * 15} L${-98 + i * 15} ${-14 + i * 14} L-8 ${i * 13 + 15}Z" opacity="${1 - i * .13}"/>`).join("");
  function result(win, c, label){
    if (!lv() || !c) return; const L = lv(), col = win ? GOLD : "#FF5A6E", hasArt = !OFF && A && A.splashSet.has(c.id); if (hasArt) load(c.id);
    const pic = hasArt ? `<img src="${artURL(c.id)}" alt="">` : "";
    const s = scene("cx-rz " + (win ? "win" : "loss"), slab(pic) + (win ? `<svg class="rz-rays" viewBox="-100 -100 200 200">${Array.from({ length: 12 }, (_, i) => `<path d="M0 0L-7 -100L7 -100Z" transform="rotate(${i * 30})"/>`).join("")}</svg>` : `<svg class="rz-crk" viewBox="0 0 100 100" preserveAspectRatio="none">${["M50 46 38 30 41 18 28 0", "M50 46 64 34 70 20 88 8", "M50 46 34 52 22 48 0 60", "M50 46 62 60 60 76 74 100", "M50 46 72 50 84 44 100 52", "M50 46 44 66 30 80 26 100"].map(d => `<path d="${d}" vector-effect="non-scaling-stroke"/>`).join("")}</svg>`) + (L === 2 ? embers(win ? 10 : 5, col) : "") + LB + `<div class="cx-t"><div class="rz-c">${win ? `<svg viewBox="-150 -60 300 130"><g class="wl" transform="translate(-16 0)"><g>${WING}</g></g><g class="wr" transform="translate(16 0) scale(-1 1)"><g>${WING}</g></g><polygon class="rz-g" points="0,-52 28,-18 18,40 0,62 -18,40 -28,-18"/><polygon class="rz-i" points="0,-34 15,-13 10,26 0,40 -10,26 -15,-13"/></svg>` : ""}</div><strong>${win ? "Victory" : "Defeat"}</strong><small>${win ? `${esc(c.n)}, ${esc(label)}` : "Shake it off. The next one is yours."}</small></div>`);
    s.el.style.setProperty("--rc", col); const im = art.get(c.id), pt = hasArt && im && !im.bad && typeof PORTAL !== "undefined" && PORTAL.scene(s.el, im.i, c.id, null, win ? [[.96, .78, .42], [.28, .86, .80]] : [[1, .24, .36], [.42, .20, .62]], win ? 1 : -1); if (pt) { s.pt = pt; s.el.classList.add("pt"); pt.in(330); } else slabIn(s, 260); letterbox(s); drift(s); watch(1500);
    s.$$(".cx-h img").forEach(i => run(i, [{ transform: win ? "scale(1.22)" : "scale(1.02)" }, { transform: win ? "scale(1.04)" : "scale(1.1)" }], { duration: 2600, easing: "cubic-bezier(.1,.7,.3,1)", fill: "both" }));
    if (win) { run(s.$(".rz-rays"), [{ transform: "translate(-50%,-50%) rotate(-24deg) scale(1.4)", opacity: 0 }, { transform: "translate(-50%,-50%) rotate(0deg) scale(3)", opacity: .9, offset: .35 }, { transform: "translate(-50%,-50%) rotate(26deg) scale(3.2)", opacity: .7 }], { duration: 2400, easing: "linear", fill: "both" }); s.$$(".wl > g,.wr > g").forEach(g => run(g, [{ transform: "rotate(-58deg) scale(.3)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 620, delay: 200, easing: HIT, fill: "both" })); run(s.$(".rz-c"), [{ transform: "translateY(40px) scale(.6)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 480, delay: 120 }); }
    else s.$$(".rz-crk path").forEach((p, i) => run(p, [{ opacity: 0 }, { opacity: 0, offset: .99 }, { opacity: 1 }], { duration: 330 + i * 26, fill: "both" }));
    run(s.$(".cx-t strong"), win ? [{ transform: "scale(2.1)", opacity: 0 }, { transform: "none", opacity: 1 }] : [{ transform: "translateY(-46vh)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 330, easing: IN, fill: "both" }); run(s.$(".cx-t small"), [{ transform: "translateY(14px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 420, delay: 520, fill: "both" });
    s.at(330, () => { tap(win ? [20, 40, 20, 40, 60] : 70); burst(innerWidth / 2, innerHeight / 2, 190, col, 2); spawn("fx-flash" + (win ? "" : " red"), "", [{ opacity: win ? .7 : .35 }, { opacity: 0 }], { duration: 300 }); shake(s.pt ? s.$(".cx-t") : s.$(".cx-cam"), win ? 9 : 14); }); s.at(win ? 1950 : 1500, () => tear(s, 420));
  }

  /* ----- smaller beats ----- */
  /* windows close the way they opened */
  function shut(el, done){ if (!lv() || el.hidden) { done(); return; } if (el.classList.contains("out")) return; el.classList.add("out"); const b = el.firstElementChild; run(b, wide() ? [{ transform: "none", opacity: 1 }, { transform: "translateY(8px) scale(.98)", opacity: 0 }] : [{ transform: "none" }, { transform: "translateY(100%)" }], { duration: wide() ? 150 : 220, easing: "cubic-bezier(.4,0,1,1)", fill: "both" }); run(el, [{ opacity: 1 }, { opacity: 0 }], { duration: wide() ? 170 : 230, fill: "both" }).finished.catch(() => {}).then(() => { el.classList.remove("out"); done(); for (const a of el.getAnimations()) a.cancel(); }); }
  /* day and night: the new light spreads from the button */
  let dawning = false;
  function dawn(btn, flip, light){ const L = lv(), r = rect(btn); if (!L || !r) { flip(); return; } const far = Math.hypot(Math.max(r.x, innerWidth - r.x), Math.max(r.y, innerHeight - r.y));
    if (cur) cur.end(); if (wiping || dawning) { flip(); return; } dawning = true; if (L === 2) burst(r.x, r.y, 44, light ? "#E0A93B" : TEAL, .8);
    const d = 60, e = spawn("fx-sun", `left:${r.x - d / 2}px;top:${r.y - d / 2}px;width:${d}px;height:${d}px;--c:${light ? "#E9EDF4" : "#030A1A"};--e:${light ? "#FFD98A" : "#12DCCB"}`); run(e, [{ transform: "scale(0)" }, { transform: `scale(${far * 2 / d + .4})` }], { duration: 380, easing: "cubic-bezier(.5,.1,.3,1)", fill: "both" }).finished.catch(() => {}).then(() => { dawning = false; flip(); run(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 320, fill: "both" }).finished.catch(() => {}).then(() => e.remove()); }); }
  function set(v){ pref = v; store.set("rcs.fx", v); if (v === "auto" || v === "full") { slow = false; strikes = 0; store.set("rcs.fxslow2", false); } kill(); if (listGone !== false || document.querySelector(".zz")) { listGone = false; PIECES.free(); } sheetOf().style.minHeight = ""; mark(); shown.clear(); }
  return { ready(){ booted = true; }, lv, rect, run, spawn, burst, blade, fly, deal, kill, snap, nav, paint, wipe, open, leave, away, sheetIn, plan, shuffle, tabIn, gl, curtain, placed, recall, match, result, shut, dawn, lock, set, seen, calm(){ slow = true; store.set("rcs.fxslow2", true); mark(); }, get pref(){ return pref; }, get level(){ return pick(); }, get alive(){ return alive(); }, get wants(){ return pick() === 2 && !soft(); }, /* the simple, fluid way of moving (Automatic) */ get soft(){ return soft(); }, get moving(){ return soft() && (!!wiping || [...live].some(a => a.soft && a.playState !== "finished")); }, ease, get auto(){ return pref === "auto" && (slow || weak || RM.matches); }, pieces: PIECES, get building(){ return building; }, /* how far a champion's page was scrolled, known without asking (asking lays the page out) */ get pageY(){ return pageY; }, get tucked(){ return listGone !== false; }, get src(){ return src; } };
})();
