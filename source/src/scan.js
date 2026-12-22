/* ===== Scanner: the window around the reader in read.js =====
   Rift reads the picture on this device first. If that isn't enough (loading screens, skins, very poor photos) it asks the viewer's own Claude, once they've allowed it. */
const SC = { open: false, busy: false, res: null, url: null, file: null, ai: null, aiBusy: false, err: "", pick: null, me: null };
function scIntegral(d, w, h){
  const W = w + 1, I = new Float64Array(W * (h + 1) * 3);
  for (let y = 0; y < h; y++) { let r = 0, g = 0, b = 0; for (let x = 0; x < w; x++) { const p = (y * w + x) * 4; r += d[p]; g += d[p + 1]; b += d[p + 2]; const o = ((y + 1) * W + x + 1) * 3, u = o - W * 3; I[o] = I[u] + r; I[o + 1] = I[u + 1] + g; I[o + 2] = I[u + 2] + b; } }
  return I;
}
/* lanes: each champion's usual roles decide; the order on screen (top to support) only breaks ties, because flex picks are common */
function scRoles(list){
  const ids = list.map(x => x && x.id), free = ids.map((id, i) => [id, i]).filter(([id]) => id), out = {}; let best = null, bs = -1, alt = -1;
  const fit = (id, r) => { const c = byId[id]; if (!c) return 0; if (c.r === r) return 3; const i = (c.r2 || []).indexOf(r); return i < 0 ? 0 : 2.1 - i * .3; };
  const rec = (k, used, acc, s) => { if (k === free.length) { if (s > bs) { alt = bs; bs = s; best = acc.slice(); } else if (s > alt) alt = s; return; } const [id, i] = free[k]; SLOTS.forEach((r, ri) => { if (used & (1 << ri)) return; acc.push(r); rec(k + 1, used | (1 << ri), acc, s + fit(id, r) + (ri === i ? .75 : 0)); acc.pop(); }); };
  rec(0, 0, [], 0); if (best) free.forEach(([id], k) => { out[id] = best[k]; });
  return out;
}
/* phones hand over pictures of 12 to 48 megapixels; a sensible size keeps reading quick and works within every phone's limits */
async function scOpen(file){
  const u = URL.createObjectURL(file), i = new Image(); i.src = u; await i.decode(); const m = Math.max(i.naturalWidth, i.naturalHeight), k = Math.min(1, 2800 / m), c = document.createElement("canvas"); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k); const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(i, 0, 0, c.width, c.height); return { u, c };
}
async function scRun(file){
  if (!file || (file.type && !/^image\//.test(file.type))) { SC.err = "That isn't a picture. Use a photo or a screenshot."; SC.open = true; renderScan(); return; }
  if (!A || !A.idx) { toast("Still loading champion art. Try again in a second."); return; }
  if (SC.url) URL.revokeObjectURL(SC.url);
  Object.assign(SC, { open: true, busy: true, err: "", res: null, file, url: null, pic: null, p: 0, pick: null, me: null, by: "", tip: "" }); renderScan();
  let pic; try { pic = await scOpen(file); } catch { SC.busy = false; SC.err = "This phone can't open that kind of picture here. Take a screenshot of it and use that instead."; renderScan(); return; }
  if (SC.file !== file) return; SC.url = pic.u; SC.pic = pic.c; renderScan(); let t = null;
  try { t = await scRead(pic.c, p => { if (SC.file !== file) return; SC.p = p; const b = document.getElementById("scbar"); if (b) b.style.width = Math.round(p * 100) + "%"; WAIT.to(document.querySelector("#scan .sc-top"), null, (p * 6).toFixed(2)); }); } catch (e) { console.warn("reader", e); }
  if (SC.file !== file || !SC.open) return; if (t && t.sure < 4) { const keep = l => l.map(x => x && x.sure === 2 ? x : null); t.L = keep(t.L); t.R = keep(t.R); t.all = t.sure; } /* mostly guesses means there are no teams in the picture: keep only what is certain */
  const n = t ? t.all : 0;
  /* at least seven players: show them. Fewer: let Claude have a look as well, if this viewer can use it */
  if (n < 7 && SC.ai) { SC.busy = false; SC.part = n >= 2 ? t : null; if (await scAskClaude(true)) return; if (SC.file !== file) return; }
  if (n >= 2) { if (FX.lv()) { SC.busy = true; renderScan(); await scReveal(t); if (SC.file !== file) return; } scSet(t.L, t.R); SC.by = "match"; SC.fly = t; SC.err = ""; }
  else { scSet([], []); SC.err = SC.err || "Rift couldn't find the champions in that one. Tap the squares to fill them in, or try another picture: closer, less glare, with all ten champions in it."; }
  SC.busy = false; renderScan(); if (SC.fly) scFly();
}
/* the moment it finds them: brackets snap onto each portrait in your picture, then the portraits fly out into two teams */
async function scReveal(t){
  const box = document.querySelector("#scan .sc-img"); if (!box) return; box.classList.remove("busy"); box.classList.add("found"); const ln = box.querySelector(".sc-line"); if (ln) ln.remove(); const im = box.querySelector("img"); if (!box.querySelector(".sc-shot")) { const w = document.createElement("span"); w.className = "sc-shot"; im.replaceWith(w); w.appendChild(im); }
  const shot = box.querySelector(".sc-shot"), h = document.getElementById("sc-h"); if (h) h.textContent = "Got them"; WAIT.to(document.querySelector("#scan .sc-top"), "tick"); const all = [...t.L.map(a => [a, "us"]), ...t.R.map(a => [a, "them"])].filter(x => x[0]), ar = im.naturalWidth / im.naturalHeight;
  SC.pos = {}; all.forEach(([a, side], i) => { const s = a.s * 1.35, x = a.x * 100 - a.s * .175 * 100 / ar, y = (a.y - a.s * .175) * 100, b = document.createElement("i"); b.className = "sc-b " + side; b.style.cssText = `left:${x}%;top:${y}%;width:${s * 100 / ar}%;height:${s * 100}%`; shot.appendChild(b); FX.run(b, [{ transform: "scale(3) rotate(45deg)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 300, delay: 60 + i * 55 }); SC.pos[a.id] = b; });
  await new Promise(r => setTimeout(r, 480 + all.length * 55)); for (const id in SC.pos) SC.pos[id] = FX.rect(SC.pos[id]);
}
function scFly(){ SC.fly = null; const p = SC.pos || {}; document.querySelectorAll("#scan .sct").forEach((e, i) => { const [s, k] = e.dataset.scpick.split(":"), x = SC.res[s][+k], pic = e.querySelector(".pic"); FX.run(e, [{ transform: "translateY(14px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 300, delay: i * 26 }); if (x && x.id && p[x.id] && pic) setTimeout(() => { const to = FX.rect(pic); if (FX.seen(to)) { const d = FX.fly(byId[x.id], p[x.id], to, { solo: 1 }); FX.run(pic, [{ opacity: 0 }, { opacity: 0 }], { duration: d }); } }, i * 26); }); SC.pos = null; }
function scSet(L, R){
  const pad = l => { const o = l.slice(0, 5); while (o.length < 5) o.push(null); return o; }, mk = l0 => { const l = pad(l0), r = scRoles(l); return l.map(a => a ? { id: a.id, sure: a.sure, role: a.role && SLOTS.includes(a.role) ? a.role : r[a.id] } : { id: null, sure: 0, role: null }); };
  const fill = l => { const used = new Set(l.map(x => x.role).filter(Boolean)); for (const x of l) if (!x.role) { x.role = SLOTS.find(s => !used.has(s)); used.add(x.role); } const by = {}; l.forEach(x => { if (by[x.role]) { x.role = SLOTS.find(s => !l.some(y => y.role === s)) || x.role; } by[x.role] = x; }); return l.sort((a, b) => SLOTS.indexOf(a.role) - SLOTS.indexOf(b.role)); };
  SC.res = { us: fill(mk(L)), them: fill(mk(R)) }; scGuessMe();
}
/* you: the champion already picked in this game, otherwise your only starred main on that side */
function scGuessMe(){ const us = SC.res.us.filter(x => x.id), m = us.find(x => x.id === game.me) || (us.filter(x => favs.has(x.id)).length === 1 ? us.find(x => favs.has(x.id)) : null) || us.find(x => x.id === SC.you); SC.me = m ? m.id : null; }
function scTile(x, side, i){
  const c = x.id && byId[x.id], me = side === "us" && SC.me && x.id === SC.me, on = SC.pick && SC.pick[0] === side && SC.pick[1] === i;
  return `<button type="button" class="sct${c ? "" : " none"}${me ? " me" : ""}${on ? " on" : ""}${c && x.sure < 2 ? " unsure" : ""}" data-scpick="${side}:${i}" aria-label="${c ? `${esc(c.n)}, ${x.role}. Tap to change` : `${x.role}: not found. Tap to choose`}">${c ? champPic(c, 54) : `<span class="scq">?</span>`}<strong>${c ? esc(c.n) : "Choose"}</strong><small data-r="${x.role}">${x.role}</small>${c && x.sure < 2 ? `<em>${x.sure ? "check" : "unsure"}</em>` : ""}</button>`;
}
function renderScan(){
  const el = document.getElementById("scan"); if (!el) return; document.body.classList.toggle("scanning", SC.open); if (!SC.open) { FX.shut(el, () => { if (!SC.open) { el.hidden = true; el.innerHTML = ""; } }); return; } el.classList.toggle("still", !el.hidden); /* already open: this is a redraw, so it doesn't slide in again */ el.hidden = false;
  const r = SC.res, n = r ? [...r.us, ...r.them].filter(x => x.id).length : 0, low = r ? [...r.us, ...r.them].filter(x => !x.id || x.sure < 2).length : 10;
  const ai = SC.ai ? `<button type="button" class="icon-btn" data-scai${SC.aiBusy ? " disabled" : ""}>${ICON.eye}${SC.aiBusy ? "Claude is reading it…" : "Ask Claude to read it"}</button>` : "";
  el.innerHTML = `<div class="sc-box" role="dialog" aria-modal="true" aria-labelledby="sc-h"><div class="sc-top">${WAIT.scan(SC)}<strong id="sc-h">${r ? (n === 10 ? "All ten found" : `Found ${n} of 10`) : SC.busy || SC.aiBusy ? "Reading your picture" : "Scan your game"}</strong><button class="pk-x" type="button" data-scclose aria-label="Close the scanner">${ICON.x}</button></div>
    ${SC.url ? `<div class="sc-img${SC.busy || SC.aiBusy && !r ? " busy" : r ? " done" : ""}"><img src="${SC.url}" alt="Your screenshot">${SC.busy || SC.aiBusy && !r ? `<span class="sc-line"></span>` : ""}</div>` : ""}
    ${SC.busy ? `<div class="sc-bar"><i id="scbar" style="width:${Math.round((SC.p || 0) * 100)}%"></i></div><p class="note">Rift is looking for all ten champions. The picture stays on this device.</p>` : SC.aiBusy && !r ? `<div class="sc-bar wait"><i></i></div><p class="note">This one is hard to read, so Claude is taking a closer look. It can take up to a minute.</p>` : ""}
    ${SC.err ? `<p class="sc-err">${ICON.warn}<span>${esc(SC.err)}</span></p>` : ""}
    ${r ? `<div class="sc-side us"><h4>Your team <button type="button" class="linkish" data-scswap>Swap teams</button></h4><div class="sc-row">${r.us.map((x, i) => scTile(x, "us", i)).join("")}</div></div>
      <div class="sc-side them"><h4>Enemy team</h4><div class="sc-row">${r.them.map((x, i) => scTile(x, "them", i)).join("")}</div></div>
      ${SC.pick ? scPicker() : ""}
      <div class="sc-you"><span>${SC.me ? "You're playing" : "Which one is you?"}</span>${r.us.filter(x => x.id).map(x => `<button type="button" data-scme="${x.id}" aria-pressed="${x.id === SC.me}">${champPic(byId[x.id], 30)}${esc(byId[x.id].n)}</button>`).join("")}</div>
      ${low ? `<p class="note">${n < 10 || low > 2 ? "Some spots need a look. " : ""}Tap any champion to change it or its lane.</p>` : ""}
      <div class="gacts"><button type="button" class="icon-btn gold" data-scuse${n && (SC.me || r.us.filter(x => x.id).length < 5) ? "" : " disabled"}>${SC.me ? "Show my build" : r.us.filter(x => x.id).length < 5 ? "Use these teams" : "Tap your champion first"}</button>${low ? ai : ""}<button type="button" class="icon-btn" data-scfile>${ICON.cam}Another picture</button></div>`
    : SC.busy || SC.aiBusy ? "" : `<div class="sc-drop" data-scfile role="button" tabindex="0">${ICON.cam}<strong>${matchMedia("(hover:hover)").matches ? "Choose a picture" : "Take or choose a photo"}</strong><span>${matchMedia("(hover:hover)").matches ? "or drop it here, or press Ctrl+V to paste one" : "Photos of your monitor work"}</span></div>
      <p class="note" style="margin-top:12px">Works on champion select, the Tab scoreboard and the end-of-game screen${SC.ai ? ", and on loading screens with Claude's help" : ""}. Get all ten champions in the picture. A little tilt or glare is fine.</p>${matchMedia("(hover:hover)").matches ? `<ul class="sc-tips"><li><b>Champion select:</b> press Win + Shift + S, drag around the League window, then press Ctrl+V here.</li><li><b>In game:</b> hold Tab and press Print Screen, then press Ctrl+V here.</li></ul>` : ""}<p class="note">Rift reads it on this device.${SC.ai ? " Only if that isn't enough, it asks your Claude, and then the picture is sent to Claude." : ""}</p>`}
  </div>`;
}
function scPicker(){
  const [side, i] = SC.pick, x = SC.res[side][i], k = norm(SC.q || ""), al = k && ALIAS[k], used = new Set([...SC.res.us, ...SC.res.them].map(y => y.id));
  const l = CHAMPS.filter(c => !used.has(c.id) && (!k || c.n === al || norm(c.n).includes(k))).sort((a, b) => (inRole(b, x.role) - inRole(a, x.role)) || ((b.r === x.role) - (a.r === x.role))).slice(0, k ? 12 : 16);
  return `<div class="sc-pk"><div class="sc-lanes"><span>Lane</span>${SLOTS.map(r => `<button type="button" data-sclane="${r}" data-r="${r}" aria-pressed="${r === x.role}">${ROLE_SVG[r]}<span>${r}</span></button>`).join("")}</div><input id="scq" type="search" placeholder="Type a champion name" autocomplete="off" value="${esc(SC.q || "")}" aria-label="Type a champion name"><div class="sc-opts">${l.map(c => `<button type="button" data-scset="${c.id}">${champPic(c, 40)}<span>${esc(c.n)}</span></button>`).join("") || `<p class="note">No champion matches.</p>`}</div></div>`;
}
function scUse(){
  const r = SC.res; if (!r) return; const us = r.us.filter(x => x.id), them = r.them.filter(x => x.id), me = us.find(x => x.id === SC.me);
  resetGame(); game.me = me ? me.id : null; game.mePos = me ? me.role : null;
  game.foes = them.map(x => x.id); them.forEach(x => { game.pos[x.id] = x.role; game.pin[x.id] = 1; });
  game.team = us.filter(x => x !== me).map(x => x.id).slice(0, me ? 4 : 5); us.forEach(x => { if (x !== me) { game.apos[x.id] = x.role; game.apin[x.id] = 1; } });
  if (!me && game.team.length > 4) { SC.need = true; toast("Tap which champion is you first."); renderScan(); return; }
  saveGame(); SC.open = false; renderScan(); gameTab = "build"; store.set("rcs.gtab", gameTab); gameSheet = !!me; go("game"); if (mode === "game") { renderRoles(); renderAll(); } document.getElementById("panelWrap").scrollTop = 0; if (me) FX.match(() => {});
  toast(me ? `${byId[me.id].n} against ${them.length} ${them.length === 1 ? "enemy" : "enemies"}. Your plan is ready.` : "Teams added. Tap your lane to pick your champion.");
}
/* the viewer's own Claude reads the picture. It also copes with loading screens and skins. Claude asks for permission the first time.
   It gets the whole picture and close-ups of it, because small portraits are lost when a big photo is shrunk */
async function scParts(c, most){
  const out = [], cut = (x, y, w, h) => new Promise(ok => { const k = Math.min(2, 1500 / Math.max(w, h)), d = document.createElement("canvas"); d.width = Math.round(w * k); d.height = Math.round(h * k); const g = d.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(c, x, y, w, h, 0, 0, d.width, d.height); d.toBlob(ok, "image/jpeg", .88); }); let x0 = 0, y0 = 0, W = c.width, H = c.height;
  const p = SC.part; if (p) { const l = [...p.L, ...p.R].filter(Boolean); if (l.length >= 4) { const xs = l.map(a => a.x * W), ys = l.map(a => a.y * H), s = Math.max(...l.map(a => a.s * H)) * 5; x0 = Math.max(0, Math.min(...xs) - s); y0 = Math.max(0, Math.min(...ys) - s); W = Math.min(c.width, Math.max(...xs) + s) - x0; H = Math.min(c.height, Math.max(...ys) + s) - y0; } }
  out.push(await cut(0, 0, c.width, c.height)); if (most >= 5) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) out.push(await cut(x0 + a * W * .45, y0 + b * H * .45, W * .55, H * .55)); else if (most >= 3) for (const a of [0, 1]) out.push(await cut(x0 + a * W * .45, y0, W * .55, H)); return out.filter(Boolean);
}
async function scAskClaude(auto){
  if (!SC.ai || !SC.file || SC.aiBusy) return false; SC.aiBusy = true; SC.err = ""; const file = SC.file; renderScan(); let ok = false;
  try {
    const lim = await SC.ai.limits().catch(() => null), most = lim && lim.images && lim.images.maxCount || 1, pics = SC.pic ? await scParts(SC.pic, most) : [SC.file], sure = SC.part ? [...SC.part.L, ...SC.part.R].filter(a => a && a.sure === 2).map(a => byId[a.id].n) : [];
    const d = await SC.ai.json(`This is a League of Legends screenshot or a phone photo of one (champion select, loading screen, Tab scoreboard or end-of-game screen).${pics.length > 1 ? " The first picture is all of it; the others are close-ups of parts of the same picture, so the same player can appear in two." : ""} Identify the champions on both teams. Read any champion names written on screen, and recognize champions in skins. In champion select the player's own team is on the left. Ignore banned champions and the grid of champions to pick from.${sure.length ? ` An image reader is already certain that these are in the game: ${sure.join(", ")}.` : ""}
Reply with only JSON: {"left":[{"name":"Champion","role":"Top|Jungle|Mid|Bot|Support","sure":true}],"right":[...],"you":"Champion name or null"}
List up to 5 per team in on-screen order, top to bottom (or left to right). If one team is above the other, "left" is the upper team. Use official English champion names. If you can't identify a champion, leave it out; never guess. "you" is the local player's champion only if the screen marks it clearly, for example in gold.`, { images: pics, modelTier: "default" });
    if (SC.file !== file) return true; const rd = l => { const out = (Array.isArray(l) ? l : []).slice(0, 5).map(x => { const c = findChamp(String((x && x.name) || "")); return c ? { id: c.id, sure: x.sure === false ? 1 : 2, role: SLOTS.includes(x.role) ? x.role : null } : null; }); while (out.length < 5) out.push(null); return out; };
    const L = rd(d && d.left), R = rd(d && d.right), n = [...L, ...R].filter(Boolean).length; if (!n || SC.part && n < SC.part.all) throw { code: "none" };
    SC.you = (findChamp(String((d && d.you) || "")) || {}).id; scSet(L, R); SC.by = "claude"; ok = true;
  } catch (e) { const code = e && e.code, off = code === "not_granted" || code === "sampling_disabled" || code === "images_unavailable"; if (off) SC.ai = null; if (!auto) SC.err = off ? "Claude can't read pictures here. You can still fix the champions by hand." : code === "rate_limited" ? "Claude is busy or your usage limit is reached. Try again later." : code === "none" ? "Claude couldn't make out more than this." : "That didn't work. Try again, or fix the champions by hand."; }
  SC.aiBusy = false; if (ok) SC.busy = false; renderScan(); return ok;
}
const scInput = () => document.getElementById("scfile");
function openScan(){ SC.open = true; SC.err = ""; renderScan(); document.querySelector("#scan .pk-x").focus({ preventScroll: true }); }
function scClick(e){
  if (e.target.closest("[data-scan]")) { if (mode !== "game") go("game"); openScan(); return true; }
  if (e.target.id === "scan" || e.target.closest("[data-scclose]")) { SC.open = false; renderScan(); return true; }
  if (e.target.closest("[data-scfile]")) { scInput().value = ""; scInput().click(); return true; }
  if (e.target.closest("[data-scai]")) { scAskClaude(); return true; }
  if (e.target.closest("[data-scswap]")) { [SC.res.us, SC.res.them] = [SC.res.them, SC.res.us]; SC.pick = null; scGuessMe(); renderScan(); return true; }
  const p = e.target.closest("[data-scpick]"); if (p) { const [s, i] = p.dataset.scpick.split(":"), same = SC.pick && SC.pick[0] === s && SC.pick[1] === +i; SC.pick = same ? null : [s, +i]; SC.q = ""; renderScan(); const pk = document.querySelector(".sc-pk"); if (pk) pk.scrollIntoView({ block: "nearest" }); return true; }
  const m = e.target.closest("[data-scme]"); if (m) { SC.me = SC.me === m.dataset.scme ? null : m.dataset.scme; renderScan(); return true; }
  const st = e.target.closest("[data-scset]"); if (st && SC.pick) { const x = SC.res[SC.pick[0]][SC.pick[1]]; if (x.id === SC.me) SC.me = null; x.id = st.dataset.scset; x.sure = 2; SC.pick = null; if (!SC.me) scGuessMe(); renderScan(); return true; }
  const ln = e.target.closest("[data-sclane]"); if (ln && SC.pick) { const l = SC.res[SC.pick[0]], x = l[SC.pick[1]], o = l.find(y => y.role === ln.dataset.sclane); if (o && o !== x) { o.role = x.role; x.role = ln.dataset.sclane; l.sort((a, b) => SLOTS.indexOf(a.role) - SLOTS.indexOf(b.role)); SC.pick[1] = l.indexOf(x); } renderScan(); return true; }
  if (e.target.closest("[data-scuse]")) { scUse(); return true; }
  return false;
}
