/* Installing a new version Rift already downloaded and checked (see update.js prepare).
   Windows: the release's own installer, run silently; it replaces Rift for this user and, after Restart, opens it again.
   Mac: the release's zipped app is unpacked next to the old one; after Rift quits, a small script swaps the two and, after Restart, opens it.
   Paths reach the shell only as arguments, never inside the script text. */
const { spawn, execFile } = require("child_process"), fs = require("fs"), path = require("path"), run = (f, a, o = {}) => new Promise((ok, no) => execFile(f, a, { timeout: 300000, ...o }, (e, out) => e ? no(e) : ok(String(out))));
/* the Rift.app this copy runs from, if Rift can replace it by itself (not run from the disk image, not moved by macOS into a temporary place, folder writable) */
function macBundle(exe) {
  const b = path.resolve(exe, "..", "..", ".."); if (!b.endsWith(".app") || b.startsWith("/Volumes/") || b.includes("/AppTranslocation/")) return null;
  try { fs.accessSync(path.dirname(b), fs.constants.W_OK); fs.accessSync(b, fs.constants.W_OK); } catch { return null; } return b;
}
/* Mac: unpack and check the new app in the background now, so a broken download is found before Rift quits (and the window never freezes). Returns the unpacked Rift.app */
async function unpackMac(p) {
  const dir = path.join(path.dirname(p.file), "new"), app = path.join(dir, "Rift.app"); await fs.promises.rm(dir, { recursive: true, force: true }); await fs.promises.mkdir(dir, { recursive: true });
  await run("/usr/bin/ditto", ["-x", "-k", p.file, dir]); const v = (await run("/usr/bin/plutil", ["-extract", "CFBundleShortVersionString", "raw", "-o", "-", path.join(app, "Contents", "Info.plist")])).trim();
  if (v !== p.v) throw new Error(`the downloaded app says ${v}, expected ${p.v}`); return app;
}
const MAC = `pid="$1"; old="$2"; new="$3"; again="$4"; rest="$5"
i=0; while kill -0 "$pid" 2>/dev/null && [ $i -lt 300 ]; do sleep 0.2; i=$((i+1)); done
rm -rf "$old.previous"
if mv "$old" "$old.previous"; then
  if mv "$new" "$old"; then rm -rf "$old.previous"; else mv "$old.previous" "$old"; fi
fi
xattr -dr com.apple.quarantine "$old" 2>/dev/null
rm -rf "$rest"
[ "$again" = 1 ] && open "$old"
exit 0`;
/* can this copy install updates by itself? */
function canAuto(plat, exe) { return plat === "win32" || (plat === "darwin" && !!macBundle(exe)); }
/* start the install; the caller quits Rift right after. again: open Rift once it's done */
function apply(p, { plat = process.platform, exe = process.execPath, again = false } = {}) {
  if (plat === "win32") { spawn(p.file, ["/S", ...(again ? ["--force-run"] : [])], { detached: true, stdio: "ignore", windowsHide: true }).unref(); return true; }
  if (plat === "darwin") { const b = macBundle(exe); if (!b) return false; const app = p.app; if (!app || !fs.existsSync(app)) return false;
    spawn("/bin/sh", ["-c", MAC, "rift-update", String(process.pid), b, app, again ? "1" : "0", path.dirname(p.file)], { detached: true, stdio: "ignore" }).unref(); return true; }
  return false;
}
module.exports = { apply, canAuto, unpackMac, macBundle, MAC };
