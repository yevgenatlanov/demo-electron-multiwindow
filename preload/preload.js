const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  createWindow: () => ipcRenderer.invoke("create-window"),
  createChartWindow: () => ipcRenderer.invoke("create-chart-window"),
  navigateTo: (path) => ipcRenderer.invoke("navigate-to", path),
  navigateMainWindow: (path) =>
    ipcRenderer.invoke("navigate-main-window", path),
});
