/* ===== The hall: where the champions live =====
   The Champions tab is a gallery. One champion stands on the stage at the top, as large as the screen allows, and everybody else hangs in the roster below as a painting in a metal frame. Rest on a frame
   and that champion steps onto the stage; press it and the face lifts out of the painting and becomes the page (flow-page.js). That flight is exact because FACES knows where each portrait was cut from its
   painting, so the portrait lands on the very face it came from.
   With the living world on (WORLD), the world paints the champion and this only says where; without it, the same paintings are drawn here in CSS, with soft edges.
   HALL.feature(id) puts a champion on the stage. HALL.art(id) and HALL.at(id) give the picture and the place of its face, for the page's hero. */
const HALL = (() => {
  const R = document.documentElement, B = document.body, $ = q => document.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), full = () => FLOW.lv() === 2, wide = () => innerWidth >= 900;
  /* id: the portrait's corner and size in the 1280 x 720 painting, then the 3:4 cut that stands in for a missing card, then where the face is in the card itself (source/tools/hall_faces.py) */
  const FACES = /*FACES*/{}, MID = [545, 120, 200, 465, 55, 360], faceOf = id => FACES[id] || MID, pc = v => (v * 100).toFixed(2) + "%";
  const cine = id => `assets/cine/${encodeURIComponent(id)}.webp`, has = id => !!(A && A.splashSet && A.splashSet.has(id)) && !OFF;
  /* the light a champion brings: SOUL's two colours when it is there, else the ones the world uses */
  const tint = id => { try { const s = typeof SOUL !== "undefined" && SOUL.of && SOUL.of(id); if (s && s.a) return [s.a, s.b].map(c => Array.isArray(c) ? `rgb(${c.map(v => Math.round(v <= 1 ? v * 255 : v)).join(" ")})` : c); } catch {} const t = AETHER.theme(id); return t ? t.map(v => `rgb(${v.map(x => Math.round(x * 255)).join(" ")})`) : ["#12DCCB", "#7C5CFF"]; };

  /* ----- the big picture, for the stage and for a champion's page. The box says where the face should be (--tx, --ty) and CSS does the rest, so a new window size needs no script. --k evens the faces out:
     a portrait painted from far away comes closer, one painted close stands back ----- */
  const at = id => { const [x, y, w] = faceOf(id), t = tint(id); return `--fx:${((x + w / 2) / 1280).toFixed(4)};--fy:${((y + w / 2) / 720).toFixed(4)};--k:${clamp(Math.sqrt(.165 * 1280 / w), .74, 1.22).toFixed(3)};--ha:${t[0]};--hb:${t[1]}`; };
  const art = (id, seat = "") => has(id) ? `<div class="ha" aria-hidden="true"><img src="${cine(id)}" alt="" decoding="async">${seat}</div>` : "";
  /* the portrait itself, cut from the same painting, so it is the same face at every size and stays sharp when it grows */
  const face = (c, d) => { if (!has(c.id)) return champPic(c, d); const [x, y, w] = faceOf(c.id); return `<span class="pic" style="width:${d}px;height:${d}px;border-radius:${Math.round(d * .18)}px;background:#0A1322 url('${cine(c.id)}') ${pc(x / (1280 - w))} ${pc(y / (720 - w))}/${pc(1280 / w)} auto no-repeat" aria-hidden="true"></span>`; };

  /* ----- a card: a painting in a frame. The portrait (.pic) is an empty square lying exactly over the painted face: it's what the flight measures ----- */
  function plate(c){
    const [x, y, w, cx, cy, cw, l, u, z] = faceOf(c.id), cut = [(x - cx) / cw, (y - cy) / (cw * 4 / 3), w / cw], [fl, ft, fw] = z ? [l, u, z] : cut, ch = cw * 4 / 3, off = `--ix:${(-cx / cw * 100).toFixed(2)}%;--iy:${(-cy / ch * 100).toFixed(2)}%;--iw:${(1280 / cw * 100).toFixed(2)}%`;
    return `<span class="hc-f"><i class="hc-e"></i></span><span class="hc-a">${has(c.id) ? `<span class="hc-m"><img src="assets/world/card/${encodeURIComponent(c.id)}.webp" alt="" loading="lazy" decoding="async" data-hc="${c.id}" style="${off}"><span class="pic hc-p" aria-hidden="true" style="left:${pc(fl)};top:${pc(ft)};--pw:${pc(fw)}" data-cut="${cut.map(pc).join()}"></span></span>` : `<span class="hc-m bare">${champPic(c, 72)}</span>`}<i class="hc-l"></i></span>`;
  }
  const card0 = card; card = (c, fav) => { const s = card0(c, fav); if (mode === "game") return s; const a = s.indexOf(">", s.indexOf("aria-current=")) + 1, b = s.indexOf('<span class="nm">'), z = s.indexOf("</button>"), badge = (s.slice(a, b).match(/<span class="pbadge[^>]*>[^<]*<\/span>/) || [""])[0];
    return s.slice(0, a).replace('class="card', 'class="card hc') + `<span class="hc-in">${plate(c)}<span class="hc-t">${s.slice(b, z)}</span>${badge}</span>` + s.slice(z); };
  /* a card's own cut isn't there (an older copy, or offline before it was saved): the same cut out of the big painting */
  addEventListener("error", e => { const t = e.target; if (!t || t.tagName !== "IMG" || !t.dataset.hc || t.classList.contains("cut")) return; e.stopImmediatePropagation(); t.classList.add("cut"); t.style.visibility = ""; const p = t.nextElementSibling; if (p) { const [l, u, w] = p.dataset.cut.split(","); p.style.left = l; p.style.top = u; p.style.setProperty("--pw", w); } t.src = cine(t.dataset.hc); }, true);

  /* ----- who is on the stage ----- */
  const hall = document.getElementById("hall"), hs = document.getElementById("hs"); let cur = null, why = "", shown = false, near = true, from = null, hold = 0;
  /* the main you opened last, then your first main, then the last champion you opened, then somebody easy to begin with */
  function first(){ const seenLast = store.get("rcs.hall", ""); if (favs.has(seenLast) && byId[seenLast]) return [seenLast, "main"]; const m = CHAMPS.filter(c => favs.has(c.id)).sort(laneSort)[0]; if (m) return [m.id, "main"]; const r = typeof recent !== "undefined" && recent.find(id => byId[id]); if (r) return [r, "last"]; const e = CHAMPS.filter(c => EASY.has(c.n) && c.wr).sort((a, b) => wrAdj(b) - wrAdj(a))[0] || CHAMPS[0]; return e ? [e.id, "easy"] : []; }
  /* what Rift knows that helps right now: the next thing to practise on a main, a lesson for everybody else */
  function tell(c){ if (favs.has(c.id)) { const s = planSteps(c), n = s.find(x => !x.done); if (n) return ["Practice next", n.t]; return ["Practice plan", "Finished. Nice work"]; } if (why === "easy") return ["New to League?", `${c.n} is easy to learn`]; const L = lsnOf(c), k = L && ["e", "m", "l"].find(k => L[k] && !learned[c.id + ":" + k]); return k ? [{ e: "Early on", m: "Mid game", l: "Late game" }[k], L[k][0]] : null; }
  const tags = c => { const bn = banPick(c), rec = statLine(c); return `<span class="tg ln" data-r="${esc(c.r)}">${ROLE_SVG[c.r]}${esc(c.r)}</span>${c.wr ? `<span class="tg ${wrCls(c.wr[0])}" title="${c.wr[4].toLocaleString()} ranked games, Emerald and above, patch ${esc(pfix(c.wr[5]))}"><b>${c.wr[0].toFixed(1)}%</b> wins<i></i>${esc(c.wr[3])} tier</span>` : ""}${bn ? `<span class="tg ban" title="The worst lane ${esc(c.n)} meets often">Ban <b>${esc(bn.o.n)}</b></span>` : ""}${rec ? `<span class="tg you">You <b>${esc(rec)}</b></span>` : ""}`; };
  function build(){ hs.innerHTML = `<div class="hs-w" aria-hidden="true"></div><div class="hs-in"><div class="hs-tx"><h2 class="hs-n"></h2><p class="hs-tt"></p><div class="hs-tg"></div><p class="hs-do"></p><div class="hs-go"><button type="button" class="hs-open"><span class="hs-o"></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></button></div></div></div>`; }
  /* a champion walks on: the old picture leaves under the new one, the words change line by line. Quick, so walking along the roster never has to wait for it */
  function feature(id, how = "auto"){
    const c = byId[id]; if (!c || !has(id)) return; if (id === cur && hs.firstElementChild) { if (how === "words") words(c); return; } if (!hs.firstElementChild) build();
    cur = id; const w = hs.firstElementChild, old = $$(".hs-p", w), n = document.createElement("div"), move = full() && shown && how !== "cut"; n.className = "hs-p"; n.style.cssText = at(id); n.innerHTML = art(id, `<span class="pic hs-seat" style="--fw:${(faceOf(id)[2] / 1280).toFixed(4)}"></span>`); hs.style.cssText = at(id); w.append(n); hs.querySelector(".hs-open").dataset.pick = id; words(c);
    const img = n.querySelector("img"), go = () => { if (move) { FX.run(n, [{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: "ease-out" }); FX.run(img, [{ transform: "scale(1.05) translateX(14px)" }, { transform: "none" }], { duration: 900 }); setTimeout(() => old.forEach(e => e.remove()), 430); $$(".hs-tx > *", hs).forEach((e, i) => FX.run(e, [{ transform: `translateY(${i ? 10 : 22}px)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 380, delay: i * 34 })); } else old.forEach(e => e.remove()); };
    if (move && img && !img.complete) { n.style.visibility = "hidden"; const f = () => { n.style.visibility = ""; if (cur === id) go(); else n.remove(); }; img.decode().then(f, f); } else go(); world(how === "cut" ? "cut" : how === "auto" ? "fade" : "travel");
  }
  function words(c){ const q = s => hs.querySelector(s), ab = abilities(c), t = tell(c); q(".hs-n").textContent = c.n; q(".hs-n").style.setProperty("--n", c.n.length); q(".hs-tt").textContent = ab ? ab.title : c.r; q(".hs-tg").innerHTML = tags(c); q(".hs-do").innerHTML = t ? `<b>${esc(t[0])}</b>${esc(t[1])}` : ""; q(".hs-o").textContent = `Open ${c.n}`; }

  /* ----- when it shows. It folds away while you filter or search, so the matches are what you see; a lane kept from last time doesn't count, only one you pick now ----- */
  let was = null, touched = false;
  function sync(){
    const k = role + "|" + easyOnly; if (was != null && was !== k && mode === "champ") touched = true; was = k; if (role === "All" && !easyOnly) touched = false;
    const on = mode === "champ" && CHAMPS.length && A && !mainsView(), open = on && !query.trim() && !touched, y0 = shown && !open && scrollY > 4 ? hall.offsetHeight : 0; B.dataset.hall = open ? "open" : "fold"; if (mode === "game") delete B.dataset.wall; else B.dataset.wall = mainsView() ? "big" : "all"; hs.hidden = !open; const change = open !== shown; shown = !!open;
    /* folding while you're further down: the row you were looking at stays where it was */
    if (y0 && change) { const d = y0 - hall.offsetHeight; if (d > 0) scrollTo(0, Math.max(0, scrollY - d)); }
    if (open && (!cur || !byId[cur])) { const f = first(); why = f[1]; feature(f[0], "auto"); } else if (open) feature(cur, "words"); if (change) world("fade");
  }
  const grid0 = renderGrid; renderGrid = () => { sync(); grid0(); }; const favs0 = renderFavs; renderFavs = () => { favs0(); if (shown && cur) words(byId[cur]); };
  /* the champion you have open is the one waiting on the stage when you come back */
  const panel0 = renderPanel; renderPanel = () => { panel0(); if (mode === "champ" && current) { why = ""; if (favs.has(current)) store.set("rcs.hall", current); if (current !== cur && A) feature(current, "cut"); page(); } else if (paged) unpage(); };

  /* ----- browsing. Rest on a card, with the mouse or the keyboard, and its champion takes the stage; only while you can see the stage ----- */
  if ("IntersectionObserver" in window) new IntersectionObserver(l => { near = l[l.length - 1].intersectionRatio > .3; }, { threshold: [0, .3, .6] }).observe(hs);
  let restT = 0, over = null; const linger = (b, ms) => { clearTimeout(restT); if (!b) return; const id = b.dataset.pick; if (id === cur) return; const c = byId[id]; if (c && has(id)) { const i = new Image(); i.src = cine(id); } restT = setTimeout(() => { if (shown && near && !current && !B.classList.contains("finding") && performance.now() > hold) { why = ""; feature(id, "walk"); } }, ms); };
  addEventListener("pointerover", e => { if (e.pointerType !== "mouse" || mode !== "champ") return; const b = e.target.closest && e.target.closest(".hc > .card-btn,#recent [data-pick]"); if (b === over) return; over = b; linger(b, 190); }, { passive: true });
  addEventListener("focusin", e => { const b = e.target; if (b.matches && b.matches(".hc > .card-btn:focus-visible") && mode === "champ") linger(b, 260); });
  addEventListener("pointerdown", () => clearTimeout(restT), true);
  /* the whole picture opens its champion, not only the button */
  hs.addEventListener("click", e => { if (e.target.closest("button,a")) return; const b = hs.querySelector(".hs-open"); if (b) b.click(); });

  /* ----- the frames are things: the one under your cursor turns towards it, the painting sits deeper than its frame, and a lamp in your hand slides over the canvas and along the metal. One live spring
     for each card that is moving, measured once when you arrive on it; its neighbours give way a little ----- */
  const live = new Map(); let lead = null, job = null, last = 0, moved = []; const cell = b => b && b.isConnected && b.parentElement;
  function touch(b){ let L = live.get(b); if (!L) { const i = b.querySelector(".hc-in"); if (!i) return null; L = { b, i, m: i.querySelector(".hc-m"), l: i.querySelector(".hc-l"), e: i.querySelector(".hc-e"), v: { rx: [0, 0, 0], ry: [0, 0, 0], z: [0, 0, 0] }, x: 0, y: 0 }; live.set(b, L); b.classList.add("live"); } const r = b.getBoundingClientRect(); L.zm = r.width / (b.offsetWidth || 1) || 1; L.r = { x: r.left, y: r.top, w: r.width, h: r.height }; return L; }
  function yieldTo(b){ for (const e of moved) e.style.translate = ""; moved = []; const c = cell(b); if (!c) return; const all = [...c.parentElement.children], i = all.indexOf(c), n = Math.max(1, Math.round(c.parentElement.clientWidth / (c.offsetWidth + 6))), col = i % n; for (const [d, x, y] of [[-1, -5, 0], [1, 5, 0], [-n, 0, -5], [n, 0, 5], [-n - 1, -3, -3], [-n + 1, 3, -3], [n - 1, -3, 3], [n + 1, 3, 3]]) { const e = all[i + d], k = (i + d) % n; if (!e || !e.classList.contains("hc") || Math.abs(k - col) > 1) continue; e.style.translate = `${x}px ${y}px`; moved.push(e); } }
  function leave(){ if (!lead) return; const L = live.get(lead); lead.classList.remove("lit"); const c = cell(lead); if (c) c.classList.remove("hot"); lead = null; yieldTo(null); if (L) { L.v.rx[2] = L.v.ry[2] = L.v.z[2] = 0; spin(); } }
  function spin(){ if (!job) { last = FLOW.now(); job = FLOW.job(tick); } }
  FLOW.follow(p => { const b = full() && p.in && p.el && p.el.isConnected && p.el.closest ? p.el.closest(".hc > .card-btn") : null; if (b !== lead) { leave(); if (b) { const L = touch(b); if (!L) return; lead = b; b.classList.add("lit"); b.parentElement.classList.add("hot"); yieldTo(b); } } if (!lead) return; const L = live.get(lead), x = (p.x - L.r.x) / L.r.w, y = (p.y - L.r.y) / L.r.h; L.x = p.x - L.r.x; L.y = p.y - L.r.y; L.v.ry[2] = clamp(x - .5, -.6, .6) * 17; L.v.rx[2] = -clamp(y - .5, -.6, .6) * 13; L.v.z[2] = 1; spin(); });
  function tick(t){ const d = clamp((t - last) / 1000, .001, .034); last = t; const w = 2 * Math.PI / .36, c = 2 * .72 * w; let any = false;
    for (const [b, L] of live) { if (!b.isConnected) { live.delete(b); continue; } let busy = false; for (const k in L.v) { const q = L.v[k]; for (let n = Math.ceil(d / .004), h = d / n; n--;) { q[1] += (-w * w * (q[0] - q[2]) - c * q[1]) * h; q[0] += q[1] * h; } if (Math.abs(q[0] - q[2]) > .004 || Math.abs(q[1]) > .05) busy = true; else { q[0] = q[2]; q[1] = 0; } }
      const { rx, ry, z: u } = L.v; if (!busy && !u[2]) { live.delete(b); b.classList.remove("live"); L.i.style.transform = L.m.style.transform = ""; continue; }
      L.i.style.transform = `perspective(640px) translate3d(0,${(-7 * u[0]).toFixed(2)}px,${(10 * u[0]).toFixed(2)}px) rotateX(${rx[0].toFixed(2)}deg) rotateY(${ry[0].toFixed(2)}deg)`; L.m.style.transform = `translate(${(-ry[0] * .55).toFixed(2)}px,${(rx[0] * .5).toFixed(2)}px) scale(${(1 + .07 * u[0]).toFixed(4)})`; const at = `translate(${(L.x / L.zm).toFixed(1)}px,${(L.y / L.zm).toFixed(1)}px)`; if (L.l) L.l.style.transform = at; if (L.e) L.e.style.transform = at; if (busy) any = true; }
    if (any) return; job = null; return false; }
  addEventListener("scroll", leave, { passive: true, capture: true }); addEventListener("blur", leave); addEventListener("resize", leave);

  /* ----- the portrait leaves its painting and comes back to it. While it's away the frame stands dark ----- */
  const lift0 = PAGEFLOW.lift; PAGEFLOW.lift = (s, c, r) => { const up = lift0(s, c, r), fl = up && s.el.querySelector(".pg-up"); if (fl) fl.innerHTML = face(c, Math.round(r.width)); if (up && r) { const p = $$(`.hc [data-pick="${c.id}"] .pic,.hs-seat`).find(e => { const q = FX.rect(e); return q && Math.abs(q.x - r.x) < 14 && Math.abs(q.y - r.y) < 16; }), h = p && p.closest(".hc"); if (h) { h.classList.add("away"); setTimeout(() => h.classList.remove("away"), 1100); } } return up; };
  /* pressed on the stage: it comes from the face in the big picture, and goes back there */
  addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-pick],[data-open]"); if (!b) return; from = b.classList.contains("hs-open") ? b.dataset.pick : null; const s = from && hs.querySelector(".hs-p:last-child .hs-seat"); if (s && FX.src) FX.src.pic = FX.rect(s); }, true);
  const seat = id => { if (!shown || id !== cur) return null; const e = hs.querySelector(".hs-p:last-child .hs-seat"), r = e && FX.rect(e); return r && FX.seen(r) && (from === id || !$$(`#favs [data-pick="${id}"] .pic,#grid [data-pick="${id}"] .pic`).some(p => { const q = FX.rect(p); return q && FX.seen(q) && q.top > 40; })) ? e : null; };
  /* it lands: the frame takes the weight and the metal rings */
  function land(h){ const i = h.querySelector(".hc-in"); if (i) { FLOW.go(i, [{ transform: "scale(1.06)" }, { transform: "none" }], "pop"); h.classList.add("rung"); setTimeout(() => h.classList.remove("rung"), 620); } }

  /* ----- the world behind (flow-world.js): it paints the champion, this says where their face stands and how far back the picture steps as you read on ----- */
  let paged = false, wq = 0; const W = () => typeof WORLD !== "undefined" && WORLD.on ? WORLD : null, wrap = document.getElementById("panelWrap");
  const spot = el => { const h = el && el.querySelector(".ha"), r = h && FX.rect(h); if (!r) return null; const s = getComputedStyle(h); return { x: r.left + r.width * +s.getPropertyValue("--tx"), y: r.top + r.height * +s.getPropertyValue("--ty"), h: r.height, top: r.top }; };
  function world(via){ const w = W(); R.classList.toggle("hall-w", !!w); if (!w || current || mode !== "champ") return; try { if (shown && cur) { w.champ(cur, { stage: "hall", via }); frame(); } else w.place("hall", { kind: "fade" }); } catch {} }
  let base = null; const mark = () => { base = null; };
  function frame(){ wq = 0; const w = W(); if (!w) return; const pg = paged && current && mode === "champ"; if (!pg && !(shown && !current)) return; const y = pg ? wrap.scrollTop : scrollY; if (!base || base.pg !== pg) { const s = spot(pg ? $("#panel .hero") : hs); if (!s) return; base = { ...s, y: s.y + y, pg }; } const p = clamp(y / (base.h * .9), 0, 1); try { w.frame({ shift: { x: base.x, y: base.y - y * (pg ? .45 : .8) }, dim: p * (pg ? .62 : .7), blur: p * .55, floor: { y: clamp((base.top + base.h - y * .8) / innerHeight, 0, 1), amt: pg ? .55 : .8 } }); } catch {} }
  const later = () => { if (!wq) wq = requestAnimationFrame(frame); }; addEventListener("scroll", later, { passive: true, capture: true }); addEventListener("resize", () => { mark(); later(); }); addEventListener("world:arrive", e => { const d = e.detail || {}; if (!current && shown && mode === "champ" && cur && !d.champ && d.place === "hall") world("fade"); else { mark(); later(); } }); addEventListener("world:ready", () => { world("fade"); mark(); later(); });
  function page(){ paged = true; if (wrap.scrollTop && wrap.scrollHeight - wrap.clientHeight < 3) wrap.scrollTop = 0; /* a short page after a long one starts at its top */ const t = tint(current); wrap.style.setProperty("--hla", t[0]); wrap.style.setProperty("--hlb", t[1]); mark(); later(); } function unpage(){ paged = false; mark(); world("fade"); }

  /* ----- the top bar: clear while the picture is behind it, ink as soon as something scrolls under it ----- */
  const bar = $(".bar"); let bq = 0; const tools = document.getElementById("tools"), see = () => { bq = 0; if (tools && mode !== "game" && !current) { const t = FX.rect(tools), b = FX.rect(bar); tools.classList.toggle("pin", !!(t && b && scrollY > 4 && t.top <= b.top + b.height + 1)); } bar.classList.toggle("solid", current && mode === "champ" && wide() ? wrap.scrollTop > 8 : scrollY > 8); }; const seeSoon = () => { if (!bq) bq = requestAnimationFrame(see); }; addEventListener("scroll", seeSoon, { passive: true, capture: true }); new MutationObserver(seeSoon).observe(B, { attributes: true, attributeFilter: ["data-view", "data-tab"] }); see();
  /* the seam under the open tab heals where it was: a last thread of light at the place it left */
  const row = $(".modes"), nav = $(".nav"); const heal = (box, b) => { if (!full() || !b || !b.offsetWidth) return; const i = document.createElement("i"); i.className = "seam-h"; i.style.cssText = `left:${b.offsetLeft}px;width:${b.offsetWidth}px`; box.append(i); const a = FX.run(i, [{ transform: "scaleX(.7) scaleY(1)", opacity: .9 }, { transform: "scaleX(.06) scaleY(.5)", opacity: 0 }], { duration: 520, easing: "cubic-bezier(.2,.7,.3,1)", fill: "both" }); a.finished.catch(() => {}).then(() => i.remove()); };
  for (const box of [row, nav]) if (box) new MutationObserver(l => { const m = l.find(x => x.oldValue === "true" && x.target.getAttribute("aria-pressed") === "false"); if (m) heal(box, m.target); }).observe(box, { subtree: true, attributes: true, attributeFilter: ["aria-pressed"], attributeOldValue: true });

  return { feature: id => { why = ""; feature(id, "walk"); }, art, at, face, seat, land, get id(){ return cur; }, get open(){ return shown; } };
})();
