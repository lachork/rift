/* Keeps Rift on the device. The main files are saved at install; champion art is saved in the background afterwards. A new version gets its own box, and the old one is deleted. */
const V = "rift-__V__", CORE = __CORE__, ART = __ART__, A = "rift-art";
self.addEventListener("install", e => e.waitUntil(caches.open(V).then(c => c.addAll(CORE.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("rift-") && x !== V && x !== A).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("message", e => { if (e.data === "art") e.waitUntil(art()); });
async function art() { const c = await caches.open(A); for (const u of ART) { if (await c.match(u)) continue; try { const r = await fetch(u); if (r.ok) await c.put(u, r); } catch { return; } } }
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const q = e.request.mode === "navigate" ? "./" : e.request, o = { ignoreSearch: true }, hit = await (await caches.open(V)).match(q, o) || await (await caches.open(A)).match(q, o); if (hit) return hit;
    const r = await fetch(e.request); if (r.ok && /\/assets\/(splash|cine)\//.test(u.pathname)) (await caches.open(A)).put(e.request, r.clone()); return r;
  })());
});
