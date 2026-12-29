/* Everything the page can ask the app to do. Nothing else is reachable: no files, no commands, no other programs. */
const { contextBridge, ipcRenderer } = require("electron");
const on = ch => f => { if (typeof f === "function") ipcRenderer.on(ch, (_e, m) => f(m)); };
contextBridge.exposeInMainWorld("riftHost", {
  info: { os: process.platform === "darwin" ? "mac" : process.platform === "win32" ? "windows" : "linux" },
  setLive: v => ipcRenderer.send("live", v === true), openLink: u => ipcRenderer.send("link", String(u)), checkNow: () => ipcRenderer.invoke("check"), install: () => ipcRenderer.invoke("install"), restartToUpdate: () => ipcRenderer.invoke("restart"), sync: (op, text) => ipcRenderer.invoke("sync", String(op), typeof text === "string" ? text : undefined), mini: (op, data) => ipcRenderer.invoke("mini", String(op), typeof data === "string" ? data : undefined), history: skip => ipcRenderer.invoke("history", Array.isArray(skip) ? skip.slice(0, 1000) : []), startup: v => ipcRenderer.invoke("startup", typeof v === "boolean" ? v : undefined), ready: () => ipcRenderer.send("ready"),
  onLive: on("live"), onUpdate: on("update"), onMenu: on("menu"), onSync: on("sync"), onMini: on("mini")
});
