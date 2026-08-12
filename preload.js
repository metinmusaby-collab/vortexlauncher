const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('vortex', {
  getServers: () => ipcRenderer.invoke('get-servers'),
  getMods: () => ipcRenderer.invoke('get-mods'),
  getSettings: () => ipcRenderer.invoke('get-settings'),
  saveSettings: (settings) => ipcRenderer.invoke('save-settings', settings),

  login: () => ipcRenderer.invoke('auth-login'),
  logout: () => ipcRenderer.invoke('auth-logout'),

  launchGame: () => ipcRenderer.invoke('launch-game'),
  onLaunchLog: (cb) => ipcRenderer.on('launch-log', (_e, msg) => cb(msg)),
  onLaunchProgress: (cb) => ipcRenderer.on('launch-progress', (_e, data) => cb(data)),
  onLaunchClosed: (cb) => ipcRenderer.on('launch-closed', (_e, code) => cb(code)),

  openExternal: (url) => ipcRenderer.invoke('open-external', url)
});
