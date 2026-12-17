/* Keeps Rift on the device. The main files are saved at install; champion art is saved in the background afterwards. A new version gets its own box and waits:
   the page you have open keeps the version it started with, and the new one takes over when you tap "Use it now" or next open Rift. If any file of the new
   version fails to download, it is thrown away and the old copy keeps working. Once the new one takes over, the old box is deleted. */
const V = "rift-__V__", CORE = __CORE__, ART = __ART__ /* { "assets/splash/Ahri.webp": fingerprint } */, A = "rift-art";
self.addEventListener("install", e => e.waitUntil(caches.open(V).then(c => c.addAll(CORE.map(u => new Request(u, { cache: "reload" })))).catch(err => caches.delete(V).then(() => { throw err; })))); /* a half-saved version is removed, never kept */
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("rift-") && x !== V && x !== A).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("message", e => { if (e.data === "art") e.waitUntil(art()); else if (e.data === "switch") self.skipWaiting(); });
/* champion art, tagged with its fingerprint: a picture that changed in a new patch is fetched again, and pictures no longer used are removed */
const SCOPE = new URL(self.registration.scope).pathname, tag = async (r, v) => { const h = new Headers(r.headers); h.set("x-rift", v); return new Response(await r.blob(), { status: r.status, headers: h }); };
async function art() { const c = await caches.open(A), keep = new Set();
  for (const [u, v] of Object.entries(ART)) { keep.add(SCOPE + u); const hit = await c.match(u); if (hit && hit.headers.get("x-rift") === v) continue; try { const r = await fetch(u, { cache: "reload" }); if (r.ok) await c.put(u, await tag(r, v)); } catch { return; } }
  for (const k of await c.keys()) if (!keep.has(new URL(k.url).pathname)) await c.delete(k); }
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const q = e.request.mode === "navigate" ? "./" : e.request, o = { ignoreSearch: true }, hit = await (await caches.open(V)).match(q, o) || await (await caches.open(A)).match(q, o); if (hit) return hit;
    const r = await fetch(e.request), v = ART[u.pathname.slice(SCOPE.length)]; if (r.ok && v) (await caches.open(A)).put(e.request, await tag(r.clone(), v)); return r;
  })());
});
