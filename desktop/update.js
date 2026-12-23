/* Updates. Two kinds, kept apart on purpose:
   1. Patch data (champions, builds, pictures): downloaded from the Rift site, each file checked against its fingerprint, used straight away.
   2. New versions of the app: every time Rift opens it asks GitHub for the newest published release. If it's newer, this computer's package
      (Windows: the installer; Mac: the zipped app) is downloaded in the background and checked against the fingerprint GitHub publishes for it.
      It is installed when you close Rift (or tap Restart), by the main process only: the page can never ask for code to be run. */
const fs = require("fs"), fsp = fs.promises, path = require("path"), crypto = require("crypto");
const OKNAME = /^(?:[a-z]+\.json|assets\/[a-z]+\.(?:json|webp)|assets\/(?:splash|cine)\/[A-Za-z0-9]{2,30}\.webp)$/, MAX = 6e6, TOTAL = 4e7;
const sha = b => crypto.createHash("sha256").update(b).digest("hex");
const newer = (a, b) => { const x = String(a).split(".").map(Number), y = String(b).split(".").map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
function checkManifest(m) {
  if (!m || !Number.isInteger(m.n) || !/^\d+\.\d+$/.test(m.patch || "") || typeof m.updated !== "string" || m.updated.length > 30 || typeof m.files !== "object") throw new Error("bad manifest"); let t = 0;
  for (const [k, f] of Object.entries(m.files)) { if (!OKNAME.test(k) || !f || !/^[0-9a-f]{64}$/.test(f.sha256 || "") || !(f.size > 0 && f.size < MAX)) throw new Error("bad entry " + k); t += f.size; } if (t > TOTAL) throw new Error("too much"); return m;
}
const readJSON = async f => { try { return JSON.parse(await fsp.readFile(f, "utf8")); } catch { return null; } };
function updater({ cfg, webDir, dataDir, fetch, plat = process.platform }) {
  const get = async (u, ms = 20000, extra = {}) => { const r = await fetch(u, { signal: AbortSignal.timeout(ms), redirect: "follow", headers: { "User-Agent": "Rift/" + cfg.version, ...extra } }); if (!r.ok) throw Object.assign(new Error("status " + r.status), { status: r.status }); return Buffer.from(await r.arrayBuffer()); };
  const current = async () => { const a = await readJSON(path.join(webDir, "data-manifest.json")), b = await readJSON(path.join(dataDir, "data-manifest.json")); return b && a && b.n > a.n ? { m: b, over: true } : { m: a, over: false }; };
  async function data() {
    const m = checkManifest(JSON.parse(await get(new URL("data-manifest.json", cfg.site).href))), { m: have } = await current();
    if (!have || m.n <= have.n) return null; if (newer(m.minApp, cfg.version)) return { needsApp: m.minApp };
    const tmp = dataDir + ".new"; await fsp.rm(tmp, { recursive: true, force: true }); await fsp.mkdir(tmp, { recursive: true }); try {
    const todo = Object.entries(m.files), bundled = (await readJSON(path.join(webDir, "data-manifest.json"))).files;
    for (const [k, f] of todo) {
      if (bundled[k] && bundled[k].sha256 === f.sha256) continue; /* already inside the app */
      const to = path.join(tmp, k); await fsp.mkdir(path.dirname(to), { recursive: true }); let b = null; try { b = await fsp.readFile(path.join(dataDir, k)); if (sha(b) !== f.sha256) b = null; } catch {}
      if (!b) b = await get(new URL(k, cfg.site).href); if (b.length !== f.size || sha(b) !== f.sha256) throw new Error("fingerprint doesn't match: " + k); if (k.endsWith(".json")) JSON.parse(b); await fsp.writeFile(to, b);
    }
    await fsp.writeFile(path.join(tmp, "data-manifest.json"), JSON.stringify(m)); } catch (e) { await fsp.rm(tmp, { recursive: true, force: true }).catch(() => {}); throw e; } /* a failed download leaves nothing behind */
    await fsp.rm(dataDir, { recursive: true, force: true }); await fsp.rename(tmp, dataDir); return { fresh: m.patch };
  }
  /* the newest published release, and this computer's installer in it (with the fingerprint GitHub lists for it) */
  /* the installer you open by hand (Update now), and the package Rift installs by itself */
  const PLAT = plat === "win32" ? /^Rift-\d+\.\d+\.\d+-win\.exe$/ : plat === "darwin" ? /^Rift-\d+\.\d+\.\d+-mac\.dmg$/ : null, AUTO = plat === "win32" ? PLAT : plat === "darwin" ? /^Rift-\d+\.\d+\.\d+-mac\.zip$/ : null; let rel = null;
  const asset = (list, re, v) => { const a = list.find(x => x && re && re.test(String(x.name))); return a && Number.isInteger(a.id) && /^sha256:[0-9a-f]{64}$/.test(a.digest || "") && a.size > 1e6 && a.size < 6e8 ? { v, id: a.id, name: a.name, sha: a.digest.slice(7), size: a.size } : null; };
  /* a release can be out before this computer's package is in it (2.2.2 had no Mac app): then the newest one that has it counts, and if there is none
     Rift waits for it instead of sending anyone to GitHub for a file that isn't there. soon: that newer version */
  let soon = null; const verOf = r => { const v = String(r && r.tag_name || "").replace(/^v/, ""); return /^\d+\.\d+\.\d+$/.test(v) && newer(v, cfg.version) ? v : null; };
  const packOf = r => { const v = verOf(r), l = Array.isArray(r && r.assets) ? r.assets : []; return v && { v, ...(asset(l, PLAT, v) || {}), auto: asset(l, AUTO, v) }; };
  async function app() { rel = soon = null; const p = packOf(JSON.parse(await get(`https://api.github.com/repos/${cfg.repo}/releases/latest`))); if (!p) return null;
    if (!PLAT || p.id || p.auto) { rel = p; return p.v; }
    soon = p.v; const all = JSON.parse(await get(`https://api.github.com/repos/${cfg.repo}/releases?per_page=20`));
    for (const r of Array.isArray(all) ? all : []) { if (!r || r.draft || r.prerelease) continue; const q = packOf(r); if (q && (q.id || q.auto) && (!rel || newer(q.v, rel.v))) rel = q; }
    return rel && rel.v; }
  const fetchAsset = async (a, dir) => { const b = await get(`https://api.github.com/repos/${cfg.repo}/releases/assets/${a.id}`, 900000, { accept: "application/octet-stream" });
    if (b.length !== a.size || sha(b) !== a.sha) throw new Error("the download doesn't match the release"); await fsp.mkdir(dir, { recursive: true }); const f = path.join(dir, a.name.replace(/[^\w.\-]/g, "")); await fsp.writeFile(f, b); return f; };
  /* Update now: download the installer, check its size and fingerprint, save it to dir. Returns the file */
  async function install(dir) { if (!rel || !rel.id) throw new Error("no installer for this computer in the release"); return fetchAsset(rel, dir); }
  /* in the background: this computer's package for the newest version, checked, saved in dir with a note of what it is. Returns { v, file } or null */
  async function prepare(dir) {
    if (!rel || !rel.auto) return null; const note = path.join(dir, "pending.json"), had = await readJSON(note);
    if (had && had.v === rel.auto.v && had.sha === rel.auto.sha) { try { const b = await fsp.readFile(had.file); if (sha(b) === had.sha) return had; } catch {} } /* already downloaded on an earlier open */
    await fsp.rm(dir, { recursive: true, force: true }); const file = await fetchAsset(rel.auto, dir), p = { v: rel.auto.v, sha: rel.auto.sha, file }; await fsp.writeFile(note, JSON.stringify(p)); return p;
  }
  const pending = async dir => { const p = await readJSON(path.join(dir, "pending.json")); return p && typeof p.v === "string" && /^\d+\.\d+\.\d+$/.test(p.v) && typeof p.file === "string" && path.resolve(path.dirname(p.file)) === path.resolve(dir) ? p : null; };
  /* one check at a time: a second request while one is running gets the same answer instead of racing it for the same folder */
  let running = null; const check = () => running || (running = run().finally(() => { running = null; }));
  async function run() {
    const out = { ok: false, errors: [] };
    try { const d = await data(); out.ok = true; if (d && d.fresh) out.fresh = d.fresh; if (d && d.needsApp) out.needsApp = d.needsApp; } catch (e) { out.errors.push("data: " + e.message); }
    try { const v = await app(); out.ok = true; if (v) { out.app = v; out.installable = !!(rel && rel.id); out.auto = !!(rel && rel.auto); } else if (soon) out.soon = soon; } catch (e) { if (e.status === 404) out.errors.push("app: nothing published yet"); else out.errors.push("app: " + e.message); }
    const c = await current(); out.data = c.m && c.m.n; return out;
  }
  return { check, current, install, prepare, pending };
}
module.exports = { updater, checkManifest, newer, OKNAME };
