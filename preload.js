const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    // Window controls
    minimizeWindow: () => ipcRenderer.invoke('minimize-window'),
    maximizeWindow: () => ipcRenderer.invoke('maximize-window'),
    closeWindow: () => ipcRenderer.invoke('close-window'),
    
    // Menu actions
    onExportReport: (callback) => ipcRenderer.on('export-report', callback),
    
    // App utilities
    showNotification: (title, body) => ipcRenderer.send('show-notification', title, body),
    
    // Data operations (you can expand these)
    saveData: (key, data) => ipcRenderer.send('save-data', key, data),
    loadData: (key) => ipcRenderer.invoke('load-data', key),
    callApi: async (values) => {
        return ipcRenderer.invoke('call-api', values);
    },
});