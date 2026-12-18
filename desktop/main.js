/* Rift for Mac and Windows. One window showing the files inside the app; no browser, no Claude, no sign-in. */
const { app, BrowserWindow, Menu, protocol, shell, ipcMain, session, nativeTheme, nativeImage, dialog, clipboard, screen } = require("electron");
const path = require("path"), fs = require("fs"), { watcher } = require("./live"), { eog, draft } = require("./eog"), { history } = require("./history"), { syncer } = require("./sync"), { updater, newer } = require("./update"), { apply, canAuto, unpackMac } = require("./apply"), cfg = require("../config.json");
const WEB = path.join(__dirname, "..", "web"), TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
for (const s of ["disable-component-update", "disable-background-networking", "disable-domain-reliability", "no-pings"]) app.commandLine.appendSwitch(s); /* Chromium's own background requests: none of them */
app.setName(cfg.name); const T = k => app.isPackaged ? "" : process.env[k] || ""; /* test switches work only in a development copy, never in a released app */ if (T("RIFT_DATA")) app.setPath("userData", T("RIFT_DATA")); /* otherwise the system's own folder for whoever is signed in */
const DATA = () => path.join(app.getPath("userData"), "patch-data"), PEND = () => path.join(app.getPath("userData"), "next-version"), TRIES = () => path.join(app.getPath("userData"), "update-attempts.json"), prefsFile = () => path.join(app.getPath("userData"), "window.json");
const CSP = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self' blob: data:; media-src 'self' blob:; worker-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
protocol.registerSchemesAsPrivileged([{ scheme: "rift", privileges: { standard: true, secure: true, supportFetchAPI: true, codeCache: true } }]);
const LOCK = app.requestSingleInstanceLock(); if (!LOCK) app.quit(); /* a second copy only hands over to the first one: it never installs, checks or opens anything */
let win = null, up = null, live = null, lastErr = "";
let auto = null; /* Windows auto-update, when it runs */
let mini = null; /* the small always-on-top window (openMini) */
const send = (ch, m) => { if (win && !win.isDestroyed()) win.webContents.send(ch, m); if (ch === "live" && mini && !mini.isDestroyed()) mini.webContents.send(ch, m); };
/* rift://app/<file>: newer patch data first (only when it's newer than what's inside the app), then the app's own files */
async function serve(req) {
  const u = new URL(req.url); if (u.host !== "app") return new Response("", { status: 404 }); let f = decodeURIComponent(u.pathname).replace(/^\/+/, "") || "index.html"; if (f.includes("..") || f.includes("\\") || f.includes("\0")) return new Response("", { status: 400 });
  const ext = path.extname(f), tries = []; if ((ext === ".json" || ext === ".webp") && up && (await up.current()).over) tries.push(path.join(DATA(), f)); tries.push(path.join(WEB, f));
  for (const p of tries) { try { const b = await fs.promises.readFile(p); return new Response(b, { headers: { "content-type": TYPES[ext] || "application/octet-stream", "cache-control": "no-cache", "x-content-type-options": "nosniff", ...(ext === ".html" ? { "content-security-policy": CSP } : {}) } }); } catch {} } return new Response("", { status: 404 });
}
/* without this, Chromium fetches a spelling dictionary from Google on Windows */
const quiet = s => { s.setSpellCheckerEnabled(false); if (process.platform !== "darwin") { s.setSpellCheckerLanguages([]); s.setSpellCheckerDictionaryDownloadURL("rift://none/"); } };
const safeLink = u => { try { const x = new URL(u); return x.protocol === "https:" && ["github.com", "www.youtube.com", new URL(cfg.site).host].includes(x.host); } catch { return false; } };
const link = u => { if (safeLink(u)) shell.openExternal(u); };
/* where the window opens: where you left it, but always whole on one screen. A screen that's gone, smaller, or set to a bigger scale
   (Windows 125%/150%) can't leave part of Rift off the edge: the size is cut to fit that screen and the window is moved fully onto it */
function place() { let p = {}; try { p = JSON.parse(fs.readFileSync(prefsFile(), "utf8")); } catch {}
  const n = v => Number.isFinite(v) ? Math.round(v) : null, want = { x: n(p.x), y: n(p.y), width: n(p.width) || 1320, height: n(p.height) || 880 };
  const d = want.x != null && want.y != null ? screen.getDisplayMatching({ x: want.x, y: want.y, width: want.width, height: want.height }) : screen.getPrimaryDisplay(), a = d.workArea;
  const width = Math.max(Math.min(390, a.width), Math.min(want.width, a.width)), height = Math.max(Math.min(560, a.height), Math.min(want.height, a.height));
  if (want.x == null || want.y == null) return { width, height, x: Math.round(a.x + (a.width - width) / 2), y: Math.round(a.y + (a.height - height) / 2) };
  return { width, height, x: Math.min(Math.max(want.x, a.x), a.x + a.width - width), y: Math.min(Math.max(want.y, a.y), a.y + a.height - height), max: p.max === true }; }
/* the mini window: same app, same rules (no outside pages, no permissions), shown on top of League. It remembers its size and spot */
const miniFile = () => path.join(app.getPath("userData"), "mini.json");
function openMini() {
  if (mini && !mini.isDestroyed()) { if (mini.isMinimized()) mini.restore(); mini.show(); return; }
  let p = {}; try { p = JSON.parse(fs.readFileSync(miniFile(), "utf8")); } catch {}
  const W = n => Number.isFinite(n) ? Math.round(n) : null, want = { x: W(p.x), y: W(p.y), width: Math.min(500, Math.max(300, W(p.width) || 340)), height: Math.max(300, W(p.height) || 440) };
  const d = want.x != null ? screen.getDisplayMatching({ ...want, x: want.x, y: want.y }) : screen.getPrimaryDisplay(), a = d.workArea, width = Math.min(want.width, a.width), height = Math.min(want.height, a.height);
  const x = want.x == null ? a.x + a.width - width - 24 : Math.min(Math.max(want.x, a.x), a.x + a.width - width), y = want.y == null ? a.y + 24 : Math.min(Math.max(want.y, a.y), a.y + a.height - height);
  mini = new BrowserWindow({ x, y, width, height, minWidth: 300, maxWidth: 500, minHeight: 300, alwaysOnTop: true, fullscreenable: false, show: false, title: "Rift mini", backgroundColor: "#010A13", webPreferences: { preload: path.join(__dirname, "preload.js"), contextIsolation: true, sandbox: true, nodeIntegration: false, webviewTag: false, spellcheck: false } });
  mini.setAlwaysOnTop(true, "screen-saver"); mini.setVisibleOnAllWorkspaces && mini.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true, skipTransformProcessType: true });
  const m = mini, c = m.webContents; c.setWindowOpenHandler(() => ({ action: "deny" })); c.on("will-navigate", e => e.preventDefault()); c.on("will-attach-webview", e => e.preventDefault());
  m.once("ready-to-show", () => T("RIFT_TEST") ? m.showInactive() : m.show()); m.on("close", () => { try { fs.writeFileSync(miniFile(), JSON.stringify(m.getNormalBounds())); } catch {} }); m.on("closed", () => { if (mini === m) mini = null; });
  m.loadURL("rift://app/index.html?mini=1");
}
/* the same check whenever a screen is unplugged, added or rescaled while Rift is open */
function refit() { if (!win || win.isDestroyed() || win.isMaximized() || win.isFullScreen()) return; const b = win.getBounds(), a = screen.getDisplayMatching(b).workArea;
  const width = Math.min(b.width, a.width), height = Math.min(b.height, a.height), x = Math.min(Math.max(b.x, a.x), a.x + a.width - width), y = Math.min(Math.max(b.y, a.y), a.y + a.height - height);
  if (x !== b.x || y !== b.y || width !== b.width || height !== b.height) win.setBounds({ x, y, width, height }); }
function open() {
  const at = place(); win = new BrowserWindow({ x: at.x, y: at.y, width: at.width, height: at.height, minWidth: 390, minHeight: 560, show: false, title: cfg.name, backgroundColor: "#010A13", icon: process.platform === "linux" ? path.join(__dirname, "icons", "mac-dark-512.png") : undefined, webPreferences: { preload: path.join(__dirname, "preload.js"), contextIsolation: true, sandbox: true, nodeIntegration: false, webviewTag: false, spellcheck: false } });
  const w = win; w.once("ready-to-show", () => { if (at.max && !T("RIFT_TEST")) w.maximize(); T("RIFT_TEST") ? w.showInactive() : w.show(); }); w.on("close", () => { try { fs.writeFileSync(prefsFile(), JSON.stringify({ ...w.getNormalBounds(), max: w.isMaximized() })); } catch {} }); w.on("closed", () => { if (win === w) { win = null; live.set(false); if (mini && !mini.isDestroyed()) mini.close(); } }); /* the mini window only works beside the main one */
  const c = w.webContents; c.setWindowOpenHandler(({ url }) => { link(url); return { action: "deny" }; }); c.on("will-navigate", (e, u) => { if (!u.startsWith("rift://app/")) { e.preventDefault(); link(u); } }); c.on("will-attach-webview", e => e.preventDefault());
  c.on("did-fail-load", (_e, code, d, u, main) => { if (main && code !== -3) trouble(`Rift's page didn't open (${d}).`); }); c.on("render-process-gone", (_e, d) => { if (d.reason !== "clean-exit") trouble("Rift stopped unexpectedly (" + d.reason + ")."); }); w.on("unresponsive", () => trouble("Rift isn't responding."));
  c.on("did-start-loading", () => { pageReady = false; clearTimeout(heal); heal = setTimeout(async () => { if (pageReady) return; await check().catch(() => {}); const h = await up.current().catch(() => ({})); if (!pageReady && h.over) trouble("Rift's downloaded patch data didn't load."); }, 25000); });
  w.loadURL("rift://app/index.html");
}
let pageReady = false, heal = null; /* the page says it's ready once its data has loaded; if it never does, the check above runs anyway */
let asking = false;
async function trouble(msg) { lastErr = msg; if (asking || T("RIFT_TEST")) return; asking = true; const r = await dialog.showMessageBox({ type: "error", message: msg, detail: "Your mains, builds and game history are safe. If opening it again doesn't help, remove the downloaded patch data and Rift will use the copy inside the app.", buttons: ["Open it again", "Remove patch data and reopen", "Copy details", "Quit"], defaultId: 0, cancelId: 3 }); asking = false; if (r.response === 2) clipboard.writeText(details()); if (r.response === 3) return app.quit(); if (r.response === 1) fs.rmSync(DATA(), { recursive: true, force: true }); if (win) win.loadURL("rift://app/index.html"); else open(); }
const details = () => `Rift ${cfg.version}\n${process.platform} ${process.getSystemVersion()} ${process.arch}\nElectron ${process.versions.electron}\nLast problem: ${lastErr || "none"}`;
async function check() { const r = await up.check(); r.self = !!(r.app && r.auto && autoOk() && tries(r.app) < 3); lastCheck = Date.now(); if (r.errors.length) lastErr = r.errors.join("; "); if (r.self) fetchNext(r.app); if (next) r.ready = next.v; return r; }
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
  const about = { label: `About ${cfg.name}`, click: () => app.showAboutPanel() }, upd = { label: "Check for Updates…", click: async () => { const r = await check(); if (next) send("update", { ready: next.v }); else if (r.app || r.fresh || r.needsApp) send("update", r); else dialog.showMessageBox({ message: r.ok ? "You have the newest version." : "Rift couldn't check for updates.", detail: r.ok ? `Rift ${cfg.version}` : "It works without a connection, so you can carry on and try again later.", buttons: ["OK"] }); } };
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    ...(mac ? [{ label: cfg.name, submenu: [about, upd, { type: "separator" }, { label: "Settings…", accelerator: "Cmd+,", click: say("settings") }, { type: "separator" }, { role: "hide" }, { role: "hideOthers" }, { role: "unhide" }, { type: "separator" }, { role: "quit" }] }] : [{ label: "File", submenu: [{ label: "Settings…", accelerator: "Ctrl+,", click: say("settings") }, { type: "separator" }, { role: "quit" }] }]),
    { role: "editMenu" }, { label: "View", submenu: [{ role: "reload" }, { type: "separator" }, { role: "resetZoom" }, { role: "zoomIn" }, { role: "zoomOut" }, { type: "separator" }, { role: "togglefullscreen" }] }, { role: "windowMenu" },
    { role: "help", submenu: [{ label: "Open Rift in Your Browser", click: () => link(cfg.site) }, { label: "Report a Problem…", click: say("issue") }, { label: "Copy Details for a Report", click: () => clipboard.writeText(details()) }, ...(mac ? [] : [{ type: "separator" }, upd, about])] }
  ]));
}
app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.show(); win.focus(); } else if (app.isReady()) open(); });
app.whenReady().then(async () => { if (!LOCK) return;
  /* updates use their own connection, kept apart from the page's: the page can reach nothing outside, and this can reach only the Rift site and GitHub */
  if (T("RIFT_TEST_SITE")) cfg.site = T("RIFT_TEST_SITE");
  const line = session.fromPartition("updates"), OKHOST = [new URL(cfg.site).host, "api.github.com", "github.com", "objects.githubusercontent.com", "release-assets.githubusercontent.com"]; /* the last three serve a release's installer */ quiet(line); line.webRequest.onBeforeRequest((d, cb) => { let h = ""; try { h = new URL(d.url).host; } catch {} cb({ cancel: !OKHOST.includes(h) }); });
  up = updater({ cfg, webDir: WEB, dataDir: DATA(), fetch: (u, o) => line.fetch(u, o) });
  /* when a match ends: the damage numbers from the client's end-of-game screen, added to that match in your stats */
  const onEnd = g => { if (!g.rift || g.time < 300) return; /* remakes have no end-of-game numbers worth reading */ eog({ len: g.time, kda: (g.players.find(p => p.me) || {}).st || null, ...(T("RIFT_TEST_LOCKFILE") ? { files: [T("RIFT_TEST_LOCKFILE")], every: 300, tries: 30 } : {}) }).then(s => { if (s && live.on) send("live", { eog: { key: g.key, ...s } }); }).catch(() => {}); };
  /* champion select: while no match is running, both teams are read from the client as they're picked (every 3 s, only while auto-record is on) */
  let liveState = "", lastDraft = "", draftT = null; const files = T("RIFT_TEST_LOCKFILE") ? [T("RIFT_TEST_LOCKFILE")] : undefined;
  const draftLoop = async () => { clearTimeout(draftT); if (!live || !live.on) return; if (liveState !== "game") { const d = await draft(files).catch(() => null), k = d ? JSON.stringify(d) : ""; if (k !== lastDraft) { lastDraft = k; if (d && (d.me || d.theirs.length || d.mine.length)) send("live", { draft: d }); } } draftT = setTimeout(draftLoop, T("RIFT_TEST_LOCKFILE") ? 300 : 3000); };
  live = watcher(m => { if (m.state) liveState = m.state; send("live", m); }, T("RIFT_TEST_FEED") ? { every: 300, onEnd, get: () => fs.promises.readFile(T("RIFT_TEST_FEED"), "utf8").catch(() => { throw Object.assign(new Error(), { code: "ECONNREFUSED" }); }) } : { onEnd });
  const s = session.defaultSession; quiet(s); protocol.handle("rift", serve);
  /* the page may only load the app's own files. Asking for the camera, microphone, location or anything else is refused */
  s.webRequest.onBeforeRequest((d, cb) => cb({ cancel: !/^(rift:\/\/app\/|blob:rift:\/\/app\/|data:|devtools:)/.test(d.url) })); const may = p => p === "clipboard-sanitized-write" || p === "fullscreen"; s.setPermissionRequestHandler((_w, p, cb) => cb(may(p))); s.setPermissionCheckHandler((_w, p) => may(p));
  const mine = e => win && e.sender === win.webContents && e.senderFrame === win.webContents.mainFrame && e.senderFrame.url.startsWith("rift://app/");
  /* your past games from the League client (desktop/history.js). The page says which game IDs it already has; one import at a time */
  let importing = null; ipcMain.handle("history", async (e, known) => { if (!mine(e)) return null; const k = Array.isArray(known) ? known.map(Number).filter(n => Number.isInteger(n) && n > 0).slice(0, 3000) : [];
    if (!importing) importing = history({ known: k, ...(T("RIFT_TEST_LOCKFILE") ? { files: [T("RIFT_TEST_LOCKFILE")] } : {}) }).catch(() => ({ ok: false, why: "client" })).finally(() => { importing = null; }); return importing; });
/* stats on every computer: one file in a folder you choose (desktop/sync.js) */
  const sy = syncer({ prefsFile: path.join(app.getPath("userData"), "sync.json"), onChange: txt => send("sync", { txt }), ...(T("RIFT_TEST") ? { every: 300 } : {}) });
  ipcMain.on("syncwrite", (e, txt) => { if (mine(e)) sy.write(String(txt)).catch(() => {}); });
  ipcMain.handle("syncinfo", e => mine(e) ? { dir: sy.dir } : null);
  ipcMain.handle("syncchoose", async e => { if (!mine(e)) return null; const pick = T("RIFT_TEST_SYNCDIR") ? { canceled: false, filePaths: [T("RIFT_TEST_SYNCDIR")] } : await dialog.showOpenDialog(win, { title: "Choose a folder you sync, like OneDrive", properties: ["openDirectory", "createDirectory"] });
    if (pick.canceled || !pick.filePaths[0]) return { dir: sy.dir }; await sy.set(pick.filePaths[0]); const txt = await sy.read(); if (txt) send("sync", { txt }); return { dir: sy.dir }; });
  ipcMain.handle("syncoff", async e => { if (!mine(e)) return null; await sy.set(null); return { dir: null }; });
  ipcMain.on("mini", e => { if (mine(e)) openMini(); });
  ipcMain.on("live", (e, v) => { if (mine(e)) { live.set(v === true); lastDraft = ""; draftLoop(); } }); ipcMain.on("link", (e, u) => { if (mine(e)) link(u); }); ipcMain.handle("check", e => mine(e) ? check() : null);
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
      auto.on("update-downloaded", i => send("update", { auto: { state: "ready", v: String(i.version).slice(0, 20) } }));
      auto.on("error", x => { lastErr = "auto-update: " + String(x && x.message || x).slice(0, 200); });
      const look = () => auto.checkForUpdates().catch(x => { lastErr = "auto-update: " + String(x && x.message || x).slice(0, 200); });
      setTimeout(look, 10000); setInterval(look, 4 * 3600e3);
    } catch (x) { auto = null; lastErr = "auto-update: " + x.message; }
  }
  /* Restart to update: Windows hands over to electron-updater; a Mac swaps in its downloaded copy, and Rift only closes once that has really started */
  ipcMain.handle("restart", e => { if (!mine(e)) return false; if (auto) { setImmediate(() => auto.quitAndInstall(true, true)); return true; }
    const v = next && next.v, c = installNext(true); if (!c) { if (v) manual(v); return false; } c.once("spawn", () => app.exit(0)); c.once("error", () => { leaving = false; if (v) manual(v); }); return true; });
  ipcMain.handle("install", async e => { if (!mine(e)) return null; try { const f = await up.install(app.getPath("temp")); if (T("RIFT_TEST")) return { ok: true, os: process.platform, test: 1 }; const err = await shell.openPath(f); if (err) throw new Error(err); if (process.platform === "win32") setTimeout(() => app.quit(), 1500); return { ok: true, os: process.platform }; } catch (x) { lastErr = "update: " + x.message; return { ok: false }; } }); ipcMain.on("ready", e => { if (!mine(e)) return; pageReady = true; sy.read().then(txt => { if (txt) send("sync", { txt }); }); if (auto) send("update", { auto: { state: "on" } }); setTimeout(async () => { const r = await check(); if (r.ready || r.fresh || r.needsApp || (r.app && !r.self)) send("update", r); }, 1500); });
  app.setAboutPanelOptions({ applicationName: cfg.name, applicationVersion: cfg.version, version: "", copyright: "An unofficial League of Legends companion. Rift isn't endorsed by Riot Games. Riot Games and all associated properties are trademarks or registered trademarks of Riot Games, Inc.", website: cfg.site, iconPath: path.join(__dirname, "icons", "mac-dark-512.png") });
  const dock = () => { if (app.dock) app.dock.setIcon(nativeImage.createFromPath(path.join(__dirname, "icons", `mac-${nativeTheme.shouldUseDarkColors ? "dark" : "light"}-512.png`))); }; dock(); nativeTheme.on("updated", dock);
  /* this version is installed: what was downloaded for it, and its attempt count, aren't needed any more. A newer download still waiting
     (Rift was force-quit, or the computer restarted) is checked again and installs the next time Rift quits. The window always opens first */
  { const p = await up.pending(PEND()).catch(() => null), a = attempts(); if (Object.keys(a).some(v => !newer(v, cfg.version))) try { fs.rmSync(TRIES(), { force: true }); } catch {}
    if (p && !newer(p.v, cfg.version)) fs.rmSync(PEND(), { recursive: true, force: true });
    else if (p && autoOk() && tries(p.v) < 3) (process.platform === "darwin" ? unpackMac(p).then(x => { p.app = x; }) : Promise.resolve()).then(() => { next = p; send("update", { ready: p.v }); }).catch(e => { lastErr = "update: " + e.message; }); }
  menu(); open(); app.on("activate", () => { if (!win) open(); });
  for (const ev of ["display-removed", "display-added", "display-metrics-changed"]) screen.on(ev, () => setTimeout(refit, 300));
  /* Rift left open for hours checks again when you come back to it */
  app.on("browser-window-focus", () => { if (pageReady && Date.now() - lastCheck > 6 * 3600e3) check().then(r => { if (r.ready || r.fresh || r.needsApp || (r.app && !r.self)) send("update", r); }).catch(() => {}); });
});
app.on("will-quit", () => { installNext(false); }); /* closing Rift installs the version it downloaded */
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
