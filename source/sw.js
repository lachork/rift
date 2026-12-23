/* Keeps Rift on the device. The main files are saved at install; champion art is saved in the background afterwards. A new version gets its own box and waits:
   pages already open keep the version they started with, and the new one takes over when you tap "Use it now", switch away from Rift, or next open it. If any file of the new
   version fails to download, its unfinished box is thrown away and the old copy keeps working. Once the new one takes over, the old box is deleted.
   The box's name (V) is a fingerprint of every main file, the champion art list and this file itself, so a new version never shares a name with the old one. */
const V = "rift-__V__", CORE = __CORE__, ART = __ART__ /* { "assets/splash/Ahri.webp": fingerprint } */, WORLD = __WORLD__ /* the same for the paintings of the world behind the app */, A = "rift-art";
/* versions from before the "waits for you" update can't offer a switch, so this one replaces them straight away, once. This marker says that's done */
const GEN = "riftgen-2";
self.addEventListener("install", e => e.waitUntil((async () => {
  const had = await caches.has(V);
  const fill = async () => (await caches.open(V)).addAll(CORE.map(u => new Request(u, { cache: "no-cache" }))); /* unchanged files come back as "not modified", not downloaded again */
  try { await fill(); }
  catch (err) { if (!had) await caches.delete(V); throw err; } /* only a box this install made is removed, never one in use */
  if (!(await caches.has(GEN))) self.skipWaiting();
})()));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("rift-") && x !== V && x !== A).map(x => caches.delete(x)))).then(() => caches.open(GEN)).then(() => self.clients.claim())));
self.addEventListener("message", e => { if (e.data === "art") e.waitUntil(art()); else if (e.data === "switch") self.skipWaiting(); });
/* champion art, tagged with its fingerprint: a picture that changed in a new patch is fetched again, pictures no longer used are removed,
   and pictures stored before tags existed are checked on the device instead of downloaded again. The world's paintings are never fetched ahead: each is kept when it is first shown */
const SCOPE = new URL(self.registration.scope).pathname, key = p => { try { return decodeURIComponent(p.slice(SCOPE.length)); } catch { return ""; } };
const tagged = (body, headers, v) => { const h = new Headers(headers); h.set("x-rift", v); return new Response(body, { status: 200, headers: h }); };
const hex12 = async b => [...new Uint8Array(await crypto.subtle.digest("SHA-256", b))].map(x => x.toString(16).padStart(2, "0")).join("").slice(0, 12);
async function art() { const c = await caches.open(A);
  for (const [u, v] of Object.entries(ART)) { const hit = await c.match(u);
    if (hit) { const t = hit.headers.get("x-rift"); if (t === v) continue; if (!t) { const b = await hit.arrayBuffer(); if (await hex12(b) === v) { await c.put(u, tagged(b, hit.headers, v)); continue; } } }
    try { const r = await fetch(u, { cache: "reload" }); if (r.ok) await c.put(u, tagged(await r.arrayBuffer(), r.headers, v)); } catch { return; } }
  for (const k of await c.keys()) { const u = key(new URL(k.url).pathname); if (!ART[u] && !(WORLD[u] && (await c.match(k)).headers.get("x-rift") === WORLD[u])) await c.delete(k); } }
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith((async () => {
    if (e.request.mode === "navigate" && u.pathname !== SCOPE && u.pathname !== SCOPE + "index.html") return Response.redirect(SCOPE + u.search, 302); /* /rift/anything/ goes to the app itself */
    const q = e.request.mode === "navigate" ? "./" : e.request, o = { ignoreSearch: true }, w = WORLD[key(u.pathname)]; let hit = await (await caches.open(V)).match(q, o) || await (await caches.open(A)).match(q, o); if (hit && !(w && hit.headers.get("x-rift") !== w)) return hit; /* a painting that changed is fetched again, and the old one is still there without a connection */
    let r; try { r = await fetch(e.request); } catch (x) { if (hit) return hit; throw x; } const v = ART[key(u.pathname)] || w;
    if (r.ok && v) { const copy = r.clone(); e.waitUntil(copy.arrayBuffer().then(async b => (await caches.open(A)).put(e.request, tagged(b, copy.headers, v))).catch(() => {})); } /* stored in the background; the picture is shown at once */
    return r;
  })());
});
