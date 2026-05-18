const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  getSessions: () => ipcRenderer.invoke('get-sessions'),
  saveSession: (session) => ipcRenderer.invoke('save-session', session),
  clearSessions: () => ipcRenderer.invoke('clear-sessions'),
  showNotification: (options) => ipcRenderer.send('show-notification', options),
  onAutoStartFocus: (callback) => {
    const subscription = (_event, ...args) => callback(...args);
    ipcRenderer.on('auto-start-focus', subscription);
    return () => {
      ipcRenderer.removeListener('auto-start-focus', subscription);
    };
  },
  onWindowVisibilityChange: (callback) => {
    const subscription = (_event, ...args) => callback(...args);
    ipcRenderer.on('window-visibility-change', subscription);
    return () => {
      ipcRenderer.removeListener('window-visibility-change', subscription);
    };
  },
});
