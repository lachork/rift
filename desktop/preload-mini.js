/* The small in-game window can only: be told what to show, say it's ready, close itself, and bring the main Rift window forward. */
const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("riftMini", {
  onState: f => { if (typeof f === "function") ipcRenderer.on("state", (_e, s) => f(s)); },
  ready: () => ipcRenderer.send("mini-ready"), close: () => ipcRenderer.send("mini-close"), main: () => ipcRenderer.send("mini-main")
});
