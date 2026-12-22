/* ===== Recently viewed: the last champions you opened, kept on this device only (and in your backup file). Mains are left out, they have their own row ===== */
const isChamp = id => typeof id === "string" && Object.prototype.hasOwnProperty.call(byId, id) && !!byId[id]; /* not "constructor" and other names every object has */
let recent = store.get("rcs.recent", []); if (!Array.isArray(recent)) recent = [];
function noteRecent(id){ if (!isChamp(id)) return; recent = [id, ...recent.filter(x => x !== id)].slice(0, 8); store.set("rcs.recent", recent); }
function renderRecent(){
  const sec = document.getElementById("recentsec"); if (!sec) return; try {
  const list = recent.filter(id => isChamp(id) && !favs.has(id)).slice(0, 6);
  sec.hidden = !list.length || mode !== "champ" || mainsView(); if (sec.hidden) return;
  document.getElementById("recent").innerHTML = list.map(id => { const c = byId[id]; return `<button type="button" class="rv" data-pick="${c.id}" aria-current="${current === c.id}">${champPic(c, 32)}<span>${esc(c.n)}</span></button>`; }).join("");
  } catch { sec.hidden = true; }
}
document.addEventListener("click", e => { if (!e.target.closest || !e.target.closest("[data-rvclear]")) return; const was = recent; recent = []; store.set("rcs.recent", []); renderRecent(); toast("Recently viewed cleared", false, { btn: "Undo", fn(){ recent = [...recent, ...was.filter(id => !recent.includes(id))]; store.set("rcs.recent", recent); renderRecent(); } }); if (e.detail === 0) { const c = document.querySelector("#favs [data-pick],#grid [data-pick]"); if (c) c.focus(); } }); /* Clear disappears with the row: the keyboard moves on to the first champion */
