/* Stats on every computer, through a folder you already sync (OneDrive, Dropbox, iCloud Drive). You choose the folder once.
   Rift only ever touches one file in it, rift-stats.json: it writes your stats there after every game (write to a temporary file, then swap,
   so another computer never reads half a file) and reads it on start and whenever it changes. A file that's damaged or over 5 MB is ignored. */
const fs = require("fs"), fsp = fs.promises, path = require("path");
const NAME = "rift-stats.json", MAX = 5e6;
const valid = txt => { if (typeof txt !== "string" || txt.length > MAX) return false; try { const j = JSON.parse(txt); return !!j && j.kind === "stats" && Array.isArray(j.log); } catch { return false; } };
/* the file without its "saved" time: two files that say the same thing aren't written or merged again */
const same = (a, b) => { const k = t => { try { const j = JSON.parse(t); if (j && typeof j === "object") delete j.saved; return JSON.stringify(j); } catch { return t; } }; return a === b || (!!a && !!b && k(a) === k(b)); };
function syncer({ prefsFile, onChange, every = 15000 }){
  let dir = null, last = "", seen = 0, t = null;
  try { const p = JSON.parse(fs.readFileSync(prefsFile, "utf8")); if (p && typeof p.dir === "string" && path.isAbsolute(p.dir)) dir = p.dir; } catch {}
  const file = () => dir ? path.join(dir, NAME) : null;
  async function read(){ const f = file(); if (!f) return null; try { const s = await fsp.stat(f); if (!s.isFile() || s.size > MAX) return null; seen = s.mtimeMs; const txt = await fsp.readFile(f, "utf8"); return valid(txt) ? txt : null; } catch { return null; } }
  async function write(txt){ const f = file(); if (!f || !valid(txt) || same(txt, last)) return false; const tmp = f + ".tmp-" + process.pid;
    try { await fsp.writeFile(tmp, txt); await fsp.rename(tmp, f); last = txt; try { seen = (await fsp.stat(f)).mtimeMs; } catch {} return true; } catch { await fsp.rm(tmp, { force: true }).catch(() => {}); return false; } }
  async function look(){ const f = file(); if (!f) return; try { const s = await fsp.stat(f); if (s.mtimeMs === seen) return; } catch { return; } const txt = await read(); if (txt && !same(txt, last)) { last = txt; onChange(txt); } else if (txt) last = txt; }
  const start = () => { clearInterval(t); if (dir) t = setInterval(look, every); };
  async function set(d){ dir = d && path.isAbsolute(d) ? d : null; last = ""; seen = 0; try { fs.writeFileSync(prefsFile, JSON.stringify({ dir })); } catch {} start(); return dir; }
  start();
  return { get dir(){ return dir; }, read, write, set, look, stop(){ clearInterval(t); } };
}
module.exports = { syncer, valid, same, NAME };
