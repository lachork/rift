/* Everything the page can ask the app to do. Nothing else is reachable: no files, no commands, no other programs. */
const { contextBridge, ipcRenderer } = require("electron");
const on = ch => f => { if (typeof f === "function") ipcRenderer.on(ch, (_e, m) => f(m)); };
contextBridge.exposeInMainWorld("riftHost", {
  info: { os: process.platform === "darwin" ? "mac" : process.platform === "win32" ? "windows" : "linux" },
  setLive: v => ipcRenderer.send("live", v === true), openLink: u => ipcRenderer.send("link", String(u)), checkNow: () => ipcRenderer.invoke("check"), install: () => ipcRenderer.invoke("install"), restartToUpdate: () => ipcRenderer.invoke("restart"), syncWrite: txt => ipcRenderer.send("syncwrite", String(txt).slice(0, 5e6)), syncChoose: () => ipcRenderer.invoke("syncchoose"), syncInfo: () => ipcRenderer.invoke("syncinfo"), syncOff: () => ipcRenderer.invoke("syncoff"), openMini: () => ipcRenderer.send("mini"), importGames: known => ipcRenderer.invoke("history", Array.isArray(known) ? known.slice(0, 3000) : []), ready: () => ipcRenderer.send("ready"),
  onLive: on("live"), onUpdate: on("update"), onMenu: on("menu"), onSync: on("sync")
});
