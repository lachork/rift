/* Rift for Mac and Windows. One window showing the files inside the app; no browser, no Claude, no sign-in. */
const { app, BrowserWindow, Menu, protocol, shell, ipcMain, session, nativeTheme, nativeImage, dialog, clipboard, screen } = require("electron");
const path = require("path"), fs = require("fs"), { watcher, ask } = require("./live"), { eog, places, history } = require("./eog"), { follower } = require("./queue"), { updater, newer } = require("./update"), { apply, canAuto, unpackMac } = require("./apply"), { fit, shown } = require("./fit"), desk = require("./desk"), cfg = require("../config.json");
const WEB = path.join(__dirname, "..", "web"), TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
for (const s of ["disable-component-update", "disable-background-networking", "disable-domain-reliability", "no-pings"]) app.commandLine.appendSwitch(s); /* Chromium's own background requests: none of them */
/* Windows: Chromium stops drawing a window it believes is covered, and slows its page down. With a full-screen game it can be wrong about a window on another monitor, or slow to notice it's back. VS Code turns the same guess off. A minimized Rift still rests, and its loops pause whenever it isn't the window you're using */
if (process.platform === "win32") app.commandLine.appendSwitch("disable-features", "CalculateNativeWinOcclusion");
app.setName(cfg.name); if (process.platform === "win32") app.setAppUserModelId("io.github.lachork.rift"); /* the same name as the installed shortcut, so Windows keeps one icon for both */ const T = k => app.isPackaged ? "" : process.env[k] || ""; /* test switches work only in a development copy, never in a released app */ if (T("RIFT_DATA")) app.setPath("userData", T("RIFT_DATA")); /* otherwise the system's own folder for whoever is signed in */
const DATA = () => path.join(app.getPath("userData"), "patch-data"), PEND = () => path.join(app.getPath("userData"), "next-version"), TRIES = () => path.join(app.getPath("userData"), "update-attempts.json"), prefsFile = () => path.join(app.getPath("userData"), "window.json");
const CSP = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self' blob: data:; media-src 'self' blob:; worker-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
protocol.registerSchemesAsPrivileged([{ scheme: "rift", privileges: { standard: true, secure: true, supportFetchAPI: true, codeCache: true } }]);
const LOCK = app.requestSingleInstanceLock(); if (!LOCK) app.quit(); /* a second copy only hands over to the first one: it never installs, checks or opens anything */
let win = null, up = null, live = null, client = null, lastErr = "";
let auto = null; /* Windows auto-update, when it runs */
const manners = desk.manners({ pids: () => app.getAppMetrics().filter(m => m.type !== "Browser" && m.type !== "Tab").map(m => m.pid) }); let ask1 = desk.asked(process.argv);
const send = (ch, m) => { if (ch === "live") manners.hear(m); if (win && !win.isDestroyed()) win.webContents.send(ch, m); };
/* rift://app/<file>: newer patch data first (only when it's newer than what's inside the app), then the app's own files */
/* which copy of the patch data the page reads: worked out at most every few seconds, not once per file. ownCopy: after a start that didn't finish, the copy inside the app */
let ownCopy = false, overAt = 0, overV = false;
const overNow = async () => { if (Date.now() - overAt > 3000) { overV = !!(await up.current().catch(() => ({}))).over; overAt = Date.now(); } return overV; };
async function serve(req) {
  const u = new URL(req.url); if (u.host !== "app") return new Response("", { status: 404 }); let f = decodeURIComponent(u.pathname).replace(/^\/+/, "") || "index.html"; if (f.includes("..") || f.includes("\\") || f.includes("\0")) return new Response("", { status: 400 });
  const ext = path.extname(f), tries = []; if ((ext === ".json" || ext === ".webp") && up && !ownCopy && (await overNow())) tries.push(path.join(DATA(), f)); tries.push(path.join(WEB, f));
  for (const p of tries) { try { const b = await fs.promises.readFile(p); return new Response(b, { headers: { "content-type": TYPES[ext] || "application/octet-stream", "cache-control": "no-cache", "x-content-type-options": "nosniff", ...(ext === ".html" ? { "content-security-policy": CSP } : {}) } }); } catch {} } return new Response("", { status: 404 });
}
/* without this, Chromium fetches a spelling dictionary from Google on Windows */
const quiet = s => { s.setSpellCheckerEnabled(false); if (process.platform !== "darwin") { s.setSpellCheckerLanguages([]); s.setSpellCheckerDictionaryDownloadURL("rift://none/"); } };
const safeLink = u => { try { const x = new URL(u); return x.protocol === "https:" && ["github.com", "www.youtube.com", new URL(cfg.site).host].includes(x.host); } catch { return false; } };
const link = u => { if (safeLink(u)) shell.openExternal(u); };
function place() { let p = {}; try { p = JSON.parse(fs.readFileSync(prefsFile(), "utf8")); } catch {} return fit(p, screen.getAllDisplays(), screen.getPrimaryDisplay()); }
/* a screen unplugged, a resolution or scaling change: pull any Rift window that's now partly off-screen back onto one, sized to fit */
function refit(w) { if (!w || w.isDestroyed() || w.isFullScreen()) return; const ds = screen.getAllDisplays(), b = w.isMaximized() ? null : w.getBounds(); if (b && shown(b, ds)) return; const f = fit(b || w.getNormalBounds(), ds, screen.getPrimaryDisplay(), ...(w.riftFit || [])); w.setMinimumSize(f.minWidth, f.minHeight); if (b) w.setBounds({ x: f.x, y: f.y, width: f.width, height: f.height }); }
function open() {
  const at = place(), { max, ...box } = at; win = new BrowserWindow({ ...box, show: false, title: cfg.name, backgroundColor: "#010A13", autoHideMenuBar: true, /* Windows: the menu shows when you press Alt */ icon: process.platform === "linux" ? path.join(__dirname, "icons", "mac-dark-512.png") : undefined, webPreferences: { preload: path.join(__dirname, "preload.js"), contextIsolation: true, sandbox: true, nodeIntegration: false, webviewTag: false, spellcheck: false } });
  const w = win, quietly = ask1.quiet; ask1 = { ...ask1, quiet: false };
  /* where the window stands is kept as you move it, so a crash or a shutdown doesn't lose it */
  const keep = () => { if (w.isDestroyed() || w.isMinimized() || w.isFullScreen()) return; try { fs.writeFileSync(prefsFile(), JSON.stringify({ ...w.getNormalBounds(), max: w.isMaximized() })); } catch {} }; let keepT = null; for (const ev of ["resize", "move", "maximize", "unmaximize"]) w.on(ev, () => { clearTimeout(keepT); keepT = setTimeout(keep, 800); });
  w.on("app-command", (_e, cmd) => desk.sideButton(cmd, w.webContents.navigationHistory));
  w.once("ready-to-show", () => { if (quietly) { if (max) w.once("restore", () => w.maximize()); w.minimize(); return; } if (max && !T("RIFT_TEST")) w.maximize(); T("RIFT_TEST") ? w.showInactive() : w.show(); }); w.on("close", () => { try { fs.writeFileSync(prefsFile(), JSON.stringify({ ...w.getNormalBounds(), max: w.isMaximized() })); } catch {} }); w.on("closed", () => { if (win === w) { win = null; live.set(false); client.set(false); manners.rest(); if (mini && !mini.isDestroyed()) mini.close(); } });
  const c = w.webContents; c.setWindowOpenHandler(({ url }) => { link(url); return { action: "deny" }; }); c.on("will-navigate", (e, u) => { if (!u.startsWith("rift://app/")) { e.preventDefault(); link(u); } }); c.on("will-attach-webview", e => e.preventDefault());
  c.on("context-menu", (_e, p) => { const l = desk.rightClick(p); if (l.length && !w.isDestroyed()) Menu.buildFromTemplate(l).popup({ window: w }); });
  c.on("did-fail-load", (_e, code, d, u, main) => { if (main && code !== -3) trouble(`Rift's page didn't open (${d}).`); }); c.on("render-process-gone", (_e, d) => { if (d.reason !== "clean-exit") trouble("Rift stopped unexpectedly (" + d.reason + ")."); }); w.on("unresponsive", () => trouble("Rift isn't responding."));
  c.on("did-start-loading", () => { pageReady = false; clearTimeout(heal); heal = setTimeout(() => stuck(w), 25000); });
  c.on("console-message", (...a) => { const e = a[0] && typeof a[0] === "object" && "message" in a[0] ? a[0] : { level: a[1], message: a[2] }; if (e.level === 3 || e.level === "error") pageErr = String(e.message || "").slice(0, 300); });
  w.loadURL("rift://app/index.html");
}
let pageReady = false, heal = null, pageErr = "";
/* the page didn't say it was ready within 25 seconds. A slow start (a busy or hidden window) isn't a failure: if its data is there, carry on.
   If it really didn't start with the downloaded patch data, reopen it once with the copy inside the app, without asking. Only if that fails too, ask */
async function stuck(w) {
  if (pageReady || !win || win !== w || w.isDestroyed()) return;
  const fine = await w.webContents.executeJavaScript('typeof CHAMPS !== "undefined" && CHAMPS.length > 0 && typeof BLD !== "undefined" && !!BLD && typeof KIT !== "undefined" && !!KIT', true).catch(() => false);
  if (fine) { pageReady = true; return; }
  if (!w.isVisible() || w.isMinimized()) { const again = () => { setTimeout(() => stuck(w), 8000); }; w.once("show", again); w.once("restore", again); return; } /* never interrupt you while Rift is in the background (during a match) */
  const over = !ownCopy && (await up.current().catch(() => ({}))).over;
  if (over) { ownCopy = true; lastErr = "patch data didn't load" + (pageErr ? ": " + pageErr : ""); w.loadURL("rift://app/index.html"); return; }
  trouble(ownCopy ? "Rift's downloaded patch data didn't load." : "Rift's page didn't finish loading.");
} /* the page says it's ready once its data has loaded; if it never does, the check above runs anyway */
let asking = false;
/* ----- the live game in its own window: an ordinary window (never on top of League), for a second monitor ----- */
let mini = null, miniLast = null;
const miniPrefs = () => path.join(app.getPath("userData"), "mini.json");
function openMini() {
  if (mini && !mini.isDestroyed()) { mini.show(); mini.focus(); return; }
  let p = null; try { p = JSON.parse(fs.readFileSync(miniPrefs(), "utf8")); } catch {}
  /* first time: on a second monitor if there is one (League runs on the main one), otherwise beside Rift's own window */
  const ds = screen.getAllDisplays(), prim = screen.getPrimaryDisplay(), other = ds.filter(d => d.id !== prim.id).sort((x, y) => y.workArea.width * y.workArea.height - x.workArea.width * x.workArea.height)[0];
  const want = { width: 360, height: 460 }, least = { width: 260, height: 200 }, wa = (other || (win && !win.isDestroyed() ? screen.getDisplayMatching(win.getBounds()) : prim)).workArea;
  const at = fit(p && Number.isFinite(p.x) ? p : { x: wa.x + 40, y: wa.y + 40, ...want }, ds, prim, want, least), { max, ...box } = at;
  const m = mini = new BrowserWindow({ ...box, resizable: true, fullscreenable: false, show: false, title: "Rift: your live game", backgroundColor: "#07101D", autoHideMenuBar: true, webPreferences: { preload: path.join(__dirname, "preload-mini.js"), contextIsolation: true, sandbox: true, nodeIntegration: false, webviewTag: false, spellcheck: false } });
  m.riftFit = [want, least]; m.setMenuBarVisibility(false);
  m.on("moved", () => setTimeout(() => refit(m), 200)); /* dragged partly off every screen: pulled back on */
  m.once("ready-to-show", () => m.show());
  m.on("close", () => { try { fs.writeFileSync(miniPrefs(), JSON.stringify(m.getBounds())); } catch {} }); m.on("closed", () => { if (mini === m) mini = null; send("mini", { open: false }); });
  const c = m.webContents; c.setWindowOpenHandler(() => ({ action: "deny" })); c.on("will-navigate", e => e.preventDefault()); c.on("will-attach-webview", e => e.preventDefault());
  m.loadURL("rift://app/mini.html"); send("mini", { open: true });
}
const fromMini = e => mini && !mini.isDestroyed() && e.sender === mini.webContents && e.senderFrame === mini.webContents.mainFrame && e.senderFrame.url.startsWith("rift://app/mini.html");
ipcMain.on("mini-ready", e => { if (fromMini(e) && miniLast) mini.webContents.send("state", miniLast); });
ipcMain.on("mini-close", e => { if (fromMini(e)) mini.close(); });
ipcMain.on("mini-main", e => { if (!fromMini(e)) return; if (!win) open(); else { if (win.isMinimized()) win.restore(); win.show(); win.focus(); } });
async function trouble(msg) { lastErr = msg; if (asking || T("RIFT_TEST")) return; asking = true; const r = await dialog.showMessageBox({ type: "error", message: msg, detail: "Your mains, builds and game history are safe. If opening it again doesn't help, remove the downloaded patch data and Rift will use the copy inside the app.", buttons: ["Open it again", "Remove patch data and reopen", "Copy details", "Quit"], defaultId: 0, cancelId: 3 }); asking = false; if (r.response === 2) clipboard.writeText(details()); if (r.response === 3) return app.quit(); if (r.response === 1) { fs.rmSync(DATA(), { recursive: true, force: true }); ownCopy = false; overAt = 0; } if (win) win.loadURL("rift://app/index.html"); else open(); }
const details = () => `Rift ${cfg.version}\n${process.platform} ${process.getSystemVersion()} ${process.arch}\nElectron ${process.versions.electron}\nLast problem: ${lastErr || "none"}${pageErr ? `\nPage error: ${pageErr}` : ""}\nUsing: ${ownCopy ? "the app's own patch data" : "downloaded patch data if newer"}`;
async function check() { const r = await up.check(); if (r.fresh) { ownCopy = false; overAt = 0; } /* new patch data: try it again */ r.self = !!(r.app && r.auto && autoOk() && tries(r.app) < 3); lastCheck = Date.now(); if (r.errors.length) lastErr = r.errors.join("; "); if (r.self) fetchNext(r.app); if (next) r.ready = next.v; return r; }
/* a newer version: downloaded and checked in the background, then installed when Rift quits (or right away with Restart now).
   Every install attempt is counted per version, outside the download folder; after three that didn't take, Rift stops trying by itself and offers Update now instead */
let next = null, lastCheck = 0, fetching = null, leaving = false;
const autoOk = () => !T("RIFT_TEST") && app.isPackaged && canAuto(process.platform, process.execPath);
const attempts = () => { try { const o = JSON.parse(fs.readFileSync(TRIES(), "utf8")); return o && typeof o === "object" ? o : {}; } catch { return {}; } };
const tries = v => Number(attempts()[v]) || 0, tried = v => { try { fs.writeFileSync(TRIES(), JSON.stringify({ [v]: tries(v) + 1 })); } catch {} };
const manual = v => send("update", { app: v, installable: true }); /* the page falls back to Update now */
function fetchNext(v) { if (!autoOk() || next || fetching) return; fetching = up.prepare(PEND()).then(async p => { if (!p) return; if (process.platform === "darwin") p.app = await unpackMac(p); next = p; send("update", { ready: p.v }); })
  .catch(e => { lastErr = "update: " + e.message; manual(v); }).finally(() => { fetching = null; }); }
function installNext(again) { if (!LOCK || !next || leaving) return false; leaving = true; tried(next.v); let ok = false; try { ok = apply(next, { again, onError: e => { lastErr = "update: " + e.message; } }); } catch (e) { lastErr = "update: " + e.message; } if (!ok) leaving = false; return ok; }
function menu() {
  const mac = process.platform === "darwin", say = m => () => { if (!win) open(); else { win.show(); send("menu", m); } };
  const about = { label: `About ${cfg.name}`, click: () => app.showAboutPanel() }, upd = { label: "Check for Updates…", click: async () => { const r = await check(); if (next) send("update", { ready: next.v }); else if (r.app || r.fresh || r.needsApp) send("update", r); else dialog.showMessageBox({ message: r.ok && r.soon ? `Rift ${r.soon} isn't ready for this computer yet. It installs itself when it is.` : r.ok ? "You have the newest version." : "Rift couldn't check for updates.", detail: r.ok ? `Rift ${cfg.version}` : "It works without a connection, so you can carry on and try again later.", buttons: ["OK"] }); } };
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    ...(mac ? [{ label: cfg.name, submenu: [about, upd, { type: "separator" }, { label: "Settings…", accelerator: "Cmd+,", click: say("settings") }, { type: "separator" }, { role: "hide" }, { role: "hideOthers" }, { role: "unhide" }, { type: "separator" }, { role: "quit" }] }] : [{ label: "File", submenu: [{ label: "Settings…", accelerator: "Ctrl+,", click: say("settings") }, { type: "separator" }, { role: "quit" }] }]),
    { role: "editMenu" }, { label: "View", submenu: [{ role: "reload" }, { type: "separator" }, { role: "resetZoom" }, { role: "zoomIn" }, { role: "zoomOut" }, { label: "Zoom In", accelerator: "CmdOrCtrl+=", visible: false, click: () => { if (win) win.webContents.zoomLevel += .5; } }, /* Ctrl and the + key without Shift */ { type: "separator" }, { role: "togglefullscreen" }, { type: "separator" }, { label: "Live Game in Its Own Window", accelerator: "CmdOrCtrl+Shift+M", click: () => { if (mini && !mini.isDestroyed()) mini.close(); else openMini(); } }] }, { role: "windowMenu" },
    { role: "help", submenu: [{ label: "Open Rift in Your Browser", click: () => link(cfg.site) }, { label: "Report a Problem…", click: say("issue") }, { label: "Copy Details for a Report", click: () => clipboard.writeText(details()) }, ...(mac ? [] : [{ type: "separator" }, upd, about])] }
  ]));
}
/* what the taskbar's list asked for: Rift is open and its page is ready */
const answer = a => { if (a.live) openMini(); if (a.settings) send("menu", "settings"); };
app.on("second-instance", (_e, argv) => { const a = desk.asked(argv || []); if (a.quiet) return; if (win && pageReady) answer(a); else ask1 = { ...a, quiet: false }; if (a.live && win && pageReady) return;  if (win) { if (win.isMinimized()) win.restore(); win.show(); win.focus(); } else if (app.isReady()) open(); });
app.whenReady().then(async () => { if (!LOCK) return;
  /* updates use their own connection, kept apart from the page's: the page can reach nothing outside, and this can reach only the Rift site and GitHub */
  if (T("RIFT_TEST_SITE")) cfg.site = T("RIFT_TEST_SITE");
  const line = session.fromPartition("updates"), OKHOST = [new URL(cfg.site).host, "api.github.com", "github.com", "objects.githubusercontent.com", "release-assets.githubusercontent.com"]; /* the last three serve a release's installer */ quiet(line); line.webRequest.onBeforeRequest((d, cb) => { let h = ""; try { h = new URL(d.url).host; } catch {} cb({ cancel: !OKHOST.includes(h) }); });
  const fix = () => setTimeout(() => BrowserWindow.getAllWindows().forEach(refit), 300); screen.on("display-removed", fix); screen.on("display-metrics-changed", fix); screen.on("display-added", fix);
  up = updater({ cfg, webDir: WEB, dataDir: DATA(), fetch: (u, o) => line.fetch(u, o) });
  /* when a match ends: the damage numbers from the client's end-of-game screen, added to that match in your stats */
  const onEnd = g => { if (!g.rift || g.time < 300) return; /* remakes have no end-of-game numbers worth reading */ eog({ len: g.time, kda: (g.players.find(p => p.me) || {}).st || null, ...(T("RIFT_TEST_LOCKFILE") ? { files: [T("RIFT_TEST_LOCKFILE")], every: 300, tries: 30 } : {}) }).then(s => { if (s && live.on) send("live", { eog: { key: g.key, ...s } }); }).catch(() => {}); };
  /* test switches: a match feed from a file or another port, and a pretend client's lock file */
  const files = T("RIFT_TEST_LOCKFILE") ? [T("RIFT_TEST_LOCKFILE")] : undefined, port = Number(T("RIFT_TEST_PORT"));
  live = watcher(m => send("live", m), T("RIFT_TEST_FEED") ? { every: 300, onEnd, get: () => fs.promises.readFile(T("RIFT_TEST_FEED"), "utf8").catch(() => { throw Object.assign(new Error(), { code: "ECONNREFUSED" }); }) } : { onEnd, ...(port ? { get: o => ask({ ...o, port }) } : {}) });
  /* from the lobby to the loading screen: your Swiftplay picks and your party's, champion select, then both teams (queue.js) */
  client = follower({ live, send: m => send("live", m), ...(files ? { files: () => files, ...(port ? {} : { every: 300, quick: 300 }) } : { files: places }) });
  const s = session.defaultSession; quiet(s); protocol.handle("rift", serve);
  /* the page may only load the app's own files. Asking for the camera, microphone, location or anything else is refused */
  s.webRequest.onBeforeRequest((d, cb) => cb({ cancel: !/^(rift:\/\/app\/|blob:rift:\/\/app\/|data:|devtools:)/.test(d.url) })); const may = p => p === "clipboard-sanitized-write" || p === "fullscreen"; s.setPermissionRequestHandler((_w, p, cb) => cb(may(p))); s.setPermissionCheckHandler((_w, p) => may(p));
  const mine = e => win && e.sender === win.webContents && e.senderFrame === win.webContents.mainFrame && e.senderFrame.url.startsWith("rift://app/");
  ipcMain.on("live", (e, v) => { if (mine(e)) { live.set(v === true); client.set(v === true); if (v !== true) manners.rest(); } }); ipcMain.on("link", (e, u) => { if (mine(e)) link(u); }); ipcMain.handle("check", e => mine(e) ? check() : null);
  /* Update now: the installer for this computer from the newest release, checked against its fingerprint, then opened. Windows: Rift closes so the installer can replace it */
  /* Windows: Rift updates itself. A new version downloads in the background from the GitHub release (checked against the fingerprint in the
     release's latest.yml), and installs when Rift closes, or straight away with Restart to update. Rift is installed just for you, so no admin prompt.
     Its connection can reach only GitHub. The Mac updates itself its own way (fetchNext/installNext above), because Squirrel only works for apps Apple has signed */
  if (process.platform === "win32" && app.isPackaged && !T("RIFT_TEST")) {
    const GH = ["github.com", "api.github.com", "objects.githubusercontent.com", "release-assets.githubusercontent.com"], us = session.fromPartition("electron-updater"); quiet(us);
    us.webRequest.onBeforeRequest((d, cb) => { let h = ""; try { h = new URL(d.url).host; } catch {} cb({ cancel: !GH.includes(h) }); });
    try {
      auto = require("electron-updater").autoUpdater; auto.logger = null; auto.autoDownload = true; auto.autoInstallOnAppQuit = true; auto.allowPrerelease = false; auto.allowDowngrade = false;
      auto.on("update-available", i => send("update", { auto: { state: "downloading", v: String(i.version).slice(0, 20) } }));
      let far = -1; auto.on("download-progress", p => { const n = Math.floor(p && p.percent); if (n >= far + 2 || n < far) { far = n; if (win && !win.isDestroyed()) win.setProgressBar(Math.min(1, n / 100)); send("update", { auto: { state: "downloading", pct: n } }); } }); /* for the ring that fills in the top bar */
      const barOff = () => { far = -1; if (win && !win.isDestroyed()) win.setProgressBar(-1); }; auto.on("update-downloaded", barOff); auto.on("error", barOff);
      auto.on("update-downloaded", i => send("update", { auto: { state: "ready", v: String(i.version).slice(0, 20) } }));
      auto.on("error", x => { lastErr = "auto-update: " + String(x && x.message || x).slice(0, 200); });
      const look = () => auto.checkForUpdates().catch(x => { lastErr = "auto-update: " + String(x && x.message || x).slice(0, 200); });
      setTimeout(look, 10000); setInterval(look, 20 * 60e3); /* every 20 minutes while it is open: a new version is ready by the time your game ends */
    } catch (x) { auto = null; lastErr = "auto-update: " + x.message; }
  }
  /* your stats in a folder you sync (OneDrive, Dropbox, iCloud Drive…): only one file, rift-stats.json, in the one folder you chose.
     The page can read it, write it, and be told when another computer changed it; nothing else on the computer */
  const syncPrefs = () => path.join(app.getPath("userData"), "sync.json"), SYNC = "rift-stats.json"; let syncDir = null, syncSeen = 0, syncWatch = null;
  try { const d = JSON.parse(fs.readFileSync(syncPrefs(), "utf8")).dir; if (typeof d === "string" && path.isAbsolute(d)) syncDir = d; } catch {}
  const syncPath = () => path.join(syncDir, SYNC), syncSay = () => syncDir ? { on: true, name: path.basename(syncDir) || syncDir } : { on: false };
  const watchSync = () => { if (syncWatch) { fs.unwatchFile(syncWatch); syncWatch = null; } if (!syncDir) return; syncWatch = syncPath(); fs.watchFile(syncWatch, { interval: T("RIFT_TEST") ? 500 : 15000 }, cur => { if (cur.mtimeMs && Math.abs(cur.mtimeMs - syncSeen) > 1) send("sync", { changed: true }); }); };
  const okStats = t => { if (typeof t !== "string" || t.length > 5e6) return false; try { const o = JSON.parse(t); return !!o && o.rift === "stats" && o.v === 1; } catch { return false; } };
  watchSync();
  ipcMain.handle("sync", async (e, op, text) => {
    if (!mine(e)) return null;
    if (op === "info") return syncSay();
    if (op === "pick") { const r = T("RIFT_TEST_SYNC") ? { canceled: false, filePaths: [T("RIFT_TEST_SYNC")] } : await dialog.showOpenDialog(win, { title: "Choose a folder you sync", buttonLabel: "Use this folder", properties: ["openDirectory", "createDirectory"] }); if (r.canceled || !r.filePaths[0]) return syncSay(); syncDir = r.filePaths[0]; try { fs.writeFileSync(syncPrefs(), JSON.stringify({ dir: syncDir })); } catch {} watchSync(); return syncSay(); }
    if (op === "off") { syncDir = null; try { fs.rmSync(syncPrefs(), { force: true }); } catch {} watchSync(); return syncSay(); }
    /* only a real file (not a link or anything else someone put there), at most 5 MB. Missing is not an error: the first computer writes it */
    if (op === "read") { if (!syncDir) return { error: true }; let st; try { st = fs.lstatSync(syncPath()); } catch (x) { return x && x.code === "ENOENT" ? { missing: true } : { error: true }; } if (!st.isFile() || st.size > 5e6) return { error: true }; try { const t = fs.readFileSync(syncPath(), "utf8"); syncSeen = st.mtimeMs; return t; } catch { return { error: true }; } }
    if (op === "write") { if (!syncDir || !okStats(text)) return false; let tmp = null; try { const cur = fs.lstatSync(syncPath(), { throwIfNoEntry: false }); if (cur && !cur.isFile()) return false; tmp = path.join(syncDir, `.rift-stats-${process.pid}-${Date.now().toString(36)}.tmp`); fs.writeFileSync(tmp, text, { flag: "wx" }); fs.renameSync(tmp, syncPath()); syncSeen = fs.statSync(syncPath()).mtimeMs; return true; } catch { if (tmp) try { fs.unlinkSync(tmp); } catch {} return false; } } /* a failed write leaves nothing behind in your folder */
    /* null: you closed the dialog. error: the file could not be written, and the page says so */
    if (op === "saveAs") { if (!okStats(text)) return { error: true }; const name = `rift-stats-${new Date().toISOString().slice(0, 10)}.json`; const r = T("RIFT_TEST_SYNC") ? { canceled: false, filePath: path.join(T("RIFT_TEST_SYNC"), "saved-" + name) } : await dialog.showSaveDialog(win, { title: "Save your Rift stats", defaultPath: path.join(app.getPath("documents"), name), filters: [{ name: "Rift stats", extensions: ["json"] }] }); if (r.canceled || !r.filePath) return null; try { fs.writeFileSync(r.filePath, text); return { ok: true, name: path.basename(r.filePath) }; } catch { return { error: true }; } }
    return null;
  });
  /* start with Windows, and the list on the taskbar icon */
  const boot = T("RIFT_TEST") ? (() => { let on = false; return { get: () => ({ can: true, on }), set(v) { on = v === true; return { can: true, on }; } }; })() : desk.startup({ app, can: process.platform === "win32" && app.isPackaged });
  ipcMain.handle("startup", (e, v) => mine(e) ? typeof v === "boolean" ? boot.set(v) : boot.get() : null);
  if (process.platform === "win32" && app.isPackaged) try { app.setUserTasks(desk.tasks(process.execPath)); } catch {}
  setInterval(() => manners.refresh(), 30e3).unref(); /* a window opened in the middle of a match steps back too */
  /* the small window: opened, closed and fed by the main page; what it shows is plain data, checked here */
  ipcMain.handle("mini", (e, op, data) => { if (!mine(e)) return null; if (op === "open") { openMini(); return true; } if (op === "close") { if (mini && !mini.isDestroyed()) mini.close(); return true; } if (op === "info") return { open: !!(mini && !mini.isDestroyed()) };
    if (op === "state") { if (typeof data !== "string" || data.length > 4e4) return false; let o; try { o = JSON.parse(data); } catch { return false; } if (!o || typeof o !== "object") return false; miniLast = o; if (mini && !mini.isDestroyed()) mini.webContents.send("state", o); return true; } return null; });
  /* past matches from the client's match history; one read at a time. skip: game numbers the page already has */
  let reading = null; ipcMain.handle("history", (e, skip) => { if (!mine(e)) return null; if (!reading) reading = history({ ...(files ? { files } : {}), skip: Array.isArray(skip) ? skip.slice(0, 1000).map(Number).filter(Number.isFinite) : [] }).finally(() => { reading = null; }); return reading; });
  /* Restart to update: Windows hands over to electron-updater; a Mac swaps in its downloaded copy, and Rift only closes once that has really started */
  ipcMain.handle("restart", e => { if (!mine(e)) return false; if (auto) { setImmediate(() => auto.quitAndInstall(true, true)); return true; }
    const v = next && next.v, c = installNext(true); if (!c) { if (v) manual(v); return false; } c.once("spawn", () => app.exit(0)); c.once("error", () => { leaving = false; if (v) manual(v); }); return true; });
  ipcMain.on("ready", e => { if (mine(e) && auto) send("update", { auto: { state: "on" } }); });
  ipcMain.handle("install", async e => { if (!mine(e)) return null; try { const f = await up.install(app.getPath("temp")); if (T("RIFT_TEST")) return { ok: true, os: process.platform, test: 1 }; const err = await shell.openPath(f); if (err) throw new Error(err); if (process.platform === "win32") setTimeout(() => app.quit(), 1500); return { ok: true, os: process.platform }; } catch (x) { lastErr = "update: " + x.message; return { ok: false }; } }); ipcMain.on("ready", e => { if (!mine(e)) return; pageReady = true; { const a = ask1; ask1 = desk.asked([]); answer(a); } manners.refresh(); if (auto) send("update", { auto: { state: "on" } }); setTimeout(async () => { const r = await check(); if (r.ready || r.fresh || r.needsApp || (r.app && !r.self)) send("update", r); }, 1500); });
  app.setAboutPanelOptions({ applicationName: cfg.name, applicationVersion: cfg.version, version: "", copyright: "An unofficial League of Legends companion. Rift isn't endorsed by Riot Games. Riot Games and all associated properties are trademarks or registered trademarks of Riot Games, Inc.", website: cfg.site, iconPath: path.join(__dirname, "icons", "mac-dark-512.png") });
  const dock = () => { if (app.dock) app.dock.setIcon(nativeImage.createFromPath(path.join(__dirname, "icons", `mac-${nativeTheme.shouldUseDarkColors ? "dark" : "light"}-512.png`))); }; dock(); nativeTheme.on("updated", dock);
  /* this version is installed: what was downloaded for it, and its attempt count, aren't needed any more. A newer download still waiting
     (Rift was force-quit, or the computer restarted) is checked again and installs the next time Rift quits. The window always opens first */
  { const p = await up.pending(PEND()).catch(() => null), a = attempts(); if (Object.keys(a).some(v => !newer(v, cfg.version))) try { fs.rmSync(TRIES(), { force: true }); } catch {}
    if (p && !newer(p.v, cfg.version)) fs.rmSync(PEND(), { recursive: true, force: true });
    else if (p && autoOk() && tries(p.v) < 3) (process.platform === "darwin" ? unpackMac(p).then(x => { p.app = x; }) : Promise.resolve()).then(() => { next = p; send("update", { ready: p.v }); }).catch(e => { lastErr = "update: " + e.message; }); }
  menu(); open(); app.on("activate", () => { if (!win) open(); });
  /* Rift left open for hours checks again when you come back to it */
  app.on("browser-window-focus", () => { if (pageReady && Date.now() - lastCheck > 6 * 3600e3) check().then(r => { if (r.ready || r.fresh || r.needsApp || (r.app && !r.self)) send("update", r); }).catch(() => {}); });
});
app.on("will-quit", () => { installNext(false); }); /* closing Rift installs the version it downloaded */
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
