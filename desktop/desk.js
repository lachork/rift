/* What makes Rift behave like a program at home on your desktop: it steps back while you play, starts with Windows if you ask, and answers the mouse and the taskbar */
const os = require("os");

/* ----- a match gets your processor first: while one runs, Rift's helper processes ask Windows for less, and go back to normal after it. The two that read the match and work out your build keep their turn, so advice is never late (main.js picks them). Only Rift's processes are ever touched ----- */
function manners({ pids, set = os.setPriority, plat = process.platform }) {
  let low = false; const done = new Map(), P = os.constants.priority;
  const apply = () => { if (plat !== "win32") return; const want = low ? P.PRIORITY_BELOW_NORMAL : P.PRIORITY_NORMAL, now = new Set(pids());
    for (const id of done.keys()) if (!now.has(id)) done.delete(id);
    for (const id of now) { if ((done.get(id) ?? P.PRIORITY_NORMAL) === want) continue; try { set(id, want); done.set(id, want); } catch {} } }; /* a process that has just closed is no problem */
  return { /* what the match feed says: loading and game are a match, anything else named is not */ hear(m) { if (!m || typeof m.state !== "string") return; const v = m.state === "loading" || m.state === "game"; if (v !== low) { low = v; apply(); } }, refresh() { if (low) apply(); }, rest() { if (low) { low = false; apply(); } }, get low() { return low; } };
}

/* ----- start with Windows: off until you turn it on. It opens minimized, so it's ready when League is ----- */
const FLAG = "--startup";
function startup({ app, can }) {
  let real = can === true; const args = { args: [FLAG] };
  const get = () => real ? { can: true, on: !!app.getLoginItemSettings(args).openAtLogin } : { can: false, on: false };
  return { get, set(v) { if (real) app.setLoginItemSettings({ openAtLogin: v === true, ...args }); return get(); } };
}

/* what a start (or a press on the taskbar's list) asks for */
const asked = argv => ({ quiet: argv.includes(FLAG), live: argv.includes("--live-window"), settings: argv.includes("--settings") });
const tasks = exe => [["--live-window", "Live game window", "Open your live game in its own window"], ["--settings", "Settings", "Open Rift's settings"]].map(([a, title, description]) => ({ program: exe, arguments: a, iconPath: exe, iconIndex: 0, title, description }));

/* the right-click menu: only what fits where you clicked */
function rightClick(p) {
  const f = p.editFlags || {}, out = []; if (p.isEditable) out.push({ role: "undo", enabled: !!f.canUndo }, { type: "separator" }, { role: "cut", enabled: !!f.canCut }, { role: "copy", enabled: !!f.canCopy }, { role: "paste", enabled: !!f.canPaste }, { type: "separator" }, { role: "selectAll" });
  else if (String(p.selectionText || "").trim()) out.push({ role: "copy" }); return out;
}
/* the side buttons of a mouse */
function sideButton(cmd, h) { if (cmd === "browser-backward" && h.canGoBack()) h.goBack(); else if (cmd === "browser-forward" && h.canGoForward()) h.goForward(); }
module.exports = { manners, startup, asked, tasks, rightClick, sideButton, FLAG };
