/* ===== Finding a champion (Dec 21 review) =====
   One search box, in the top bar, on every tab and on a champion's page. Where a list of champions is on screen it filters that list (Champions, Counters, Duos).
   Anywhere else the matches drop down right under the box and open that champion. "/" or Ctrl+K jumps to it from anywhere. */
const LANE_WORD = { top: "Top", toplane: "Top", jungle: "Jungle", jungler: "Jungle", jg: "Jungle", mid: "Mid", middle: "Mid", midlane: "Mid", bot: "Bot", botlane: "Bot", adc: "Bot", support: "Support", supp: "Support", sup: "Support" };
/* how many letters apart two words are; two letters the wrong way round count as one slip */
function slips(a, b){
  let p2 = null, p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const r = [i]; for (let j = 1; j <= b.length; j++) { r[j] = Math.min(p[j] + 1, r[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (p2 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) r[j] = Math.min(r[j], p2[j - 2] + 1); } p2 = p; p = r; }
  return p[b.length];
}
/* the champions a few letters could mean, best first: the exact name or nickname, names that start with it, a later word that does, names with it inside,
   then a lane's name, then the nearest spelling ("yasou", "caitlin", "misfortune") */
function seek(text, lanes = true){
  const k = norm(text); if (!k) return text.trim() ? [] : CHAMPS.slice(); /* only signs or letters no name has: nobody, not everybody */
  const al = ALIAS[k], rank = c => { const n = norm(c.n); return c.n === al || n === k ? 0 : n.startsWith(k) ? 1 : c.n.split(/[^A-Za-z]+/).some(w => w && norm(w).startsWith(k)) ? 2 : n.includes(k) ? 3 : norm(c.id).startsWith(k) ? 4 : 9; };
  if (lanes && LANE_WORD[k] && !al) return CHAMPS.filter(c => c.r === LANE_WORD[k]);
  const hit = CHAMPS.map(c => [rank(c), c]).filter(x => x[0] < 9); if (hit.length) return hit.sort((x, y) => x[0] - y[0]).map(x => x[1]); /* the list is already A to Z, and sorting keeps that order */
  if (k.length < 4) return [];
  const max = k.length > 6 ? 2 : 1, near = CHAMPS.map(c => { const n = norm(c.n); return [Math.min(slips(k, n), ...[0, 1].map(d => n.length > k.length + d ? slips(k, n.slice(0, k.length + d)) : 99)), c]; }), best = Math.min(...near.map(x => x[0]));
  return best <= max ? near.filter(x => x[0] === best).map(x => x[1]) : [];
}
const FIND = (() => {
  const box = document.getElementById("qres"), lst = document.getElementById("qlist"), say = document.getElementById("qsay"), bar = document.querySelector("header.bar"), lab = qBox.closest("label"), phone = () => innerWidth < 900;
  let at = 0, list = [], typedAt = -999;
  /* a champion's page, In game and Stats have no list to filter, so the matches drop down instead */
  const covered = () => phone() && document.getElementById("panelWrap").dataset.open === "true", drops = () => mode === "game" || mode === "games" || (mode === "champ" && !!byId[current]) || covered();
  const isOpen = () => !box.hidden;
  function shut(){ if (box.hidden && !document.body.classList.contains("finding")) return; box.hidden = true; document.body.classList.remove("finding"); qBox.setAttribute("aria-expanded", "false"); qBox.removeAttribute("aria-activedescendant"); if (covered()) bar.inert = true; }
  function mark(){ [...lst.children].forEach((b, i) => b.setAttribute("aria-selected", String(i === at))); if (list.length) qBox.setAttribute("aria-activedescendant", "qo" + at); else qBox.removeAttribute("aria-activedescendant"); }
  function draw(){
    if (!drops() || !CHAMPS.length) { shut(); return; }
    const t = qBox.value.trim(); at = 0;
    list = t ? seek(t).slice(0, 7) : [...new Set([...favs, ...recent])].filter(id => isChamp(id) && id !== current).slice(0, 6).map(id => byId[id]);
    say.textContent = t ? (list.length ? "" : `No champion matches “${t}”. Try the first few letters.`) : list.length ? "Your mains and the last champions you opened" : "Type a champion's name"; say.hidden = !say.textContent;
    lst.innerHTML = list.map((c, i) => `<button type="button" role="option" tabindex="-1" id="qo${i}" data-open="${c.id}">${champPic(c, 34)}<b>${esc(c.n)}</b><span class="rl" data-r="${esc(c.r)}">${esc(c.r)}</span></button>`).join(""); lst.hidden = !list.length;
    document.body.classList.add("finding"); bar.inert = false; box.hidden = false; qBox.setAttribute("aria-expanded", "true"); mark();
    /* computers: right under the search box, lined up with its right edge */
    box.style.cssText = phone() ? "" : `right:${bar.offsetWidth - lab.offsetLeft - lab.offsetWidth}px;width:${Math.max(300, lab.offsetWidth)}px`;
  }
  function open(){ if (SC.open || infoOpen) return; if (drops()) { document.body.classList.add("finding"); bar.inert = false; } qBox.focus(); qBox.select(); }
  function clear(){ qBox.value = ""; if (query) query = ""; }
  /* going somewhere new empties the box, so a name typed on one tab never hides the champions on the next */
  function moved(was){ if (was.mode !== mode || (current && current !== was.current) || (enemy && enemy !== was.enemy) || (duoId && duoId !== was.duoId)) { if (performance.now() - typedAt > 400) clear(); /* the first letters typed right after changing tabs stay */ shut(); } }
  qBox.addEventListener("focus", draw); qBox.addEventListener("click", () => { if (!isOpen()) draw(); });
  qBox.addEventListener("input", () => { typedAt = performance.now(); if (drops()) draw(); else scrollTo(0, 0); }); /* the matches are at the top of the list */
  qBox.addEventListener("keydown", e => {
    if (e.key === "Escape") { e.stopPropagation(); e.preventDefault(); if (qBox.value) { clear(); if (drops()) draw(); else renderGrid(); } else { shut(); qBox.blur(); } return; } /* the first Escape empties the box, the next leaves it */
    if (e.key === "Tab") { shut(); return; }
    if (!isOpen()) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (list.length) { at = (at + (e.key === "ArrowDown" ? 1 : list.length - 1)) % list.length; mark(); } }
    else if (e.key === "Enter") { e.preventDefault(); e.stopImmediatePropagation(); const c = list[at]; if (c && (qBox.value.trim() || at)) { shut(); clear(); qBox.blur(); FX.open(c.id); } }
  }, true);
  /* a click anywhere else closes it (on a phone that is the dimmed page behind it) */
  document.addEventListener("click", e => { if (e.target.closest("[data-find]")) { open(); return; } if (isOpen() && !e.target.closest("header .search") && (e.target === box || !e.target.closest("#qres") || e.target.closest("#qlist button"))) { if (e.target.closest("#qlist button")) clear(); shut(); qBox.blur(); } });
  document.addEventListener("keydown", e => {
    const a = document.activeElement, typing = a && a.matches("input,textarea,select,[contenteditable]"), k = (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k";
    if ((k || (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey)) && !SC.open && !infoOpen) { e.preventDefault(); open(); }
  });
  return { open, shut, moved, drops, clear };
})();
/* In game: typing the enemy team. Matches for the name you're on show under the box; tap one, press Enter, or type all five with commas */
{
  const inp = document.getElementById("gq"), sug = document.getElementById("gsug");
  const last = () => inp.value.split(/[,;]/).pop().trim();
  const draw = () => { const t = last(), l = t ? seek(t, false).filter(c => !game.foes.includes(c.id)).slice(0, 4) : []; sug.hidden = !l.length; sug.innerHTML = l.map(c => `<button type="button" class="rv" data-gadd="${c.id}">${champPic(c, 32)}<span>${esc(c.n)}</span></button>`).join(""); };
  inp.addEventListener("input", draw);
  inp.addEventListener("keydown", e => { if (e.key === "Escape" && inp.value) { e.stopPropagation(); inp.value = ""; draw(); } if (e.key === "Enter") { e.preventDefault(); const names = inp.value.split(/[,;]/).filter(x => x.trim()); if (names.length) { inp.value = ""; addEnemies(names); draw(); } } });
  document.addEventListener("click", e => { const b = e.target.closest("[data-gadd]"); if (!b) return; const names = inp.value.split(/[,;]/).slice(0, -1).filter(x => x.trim()); inp.value = ""; addEnemies([...names, byId[b.dataset.gadd].n]); draw(); if (!inp.closest("[hidden]")) inp.focus({ preventScroll: true }); });
}
