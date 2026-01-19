const { contextBridge, ipcRenderer } = require('electron');

// Expose API configuration to renderer
contextBridge.exposeInMainWorld('electron', {
    // API configuration
    env: {
        apiUrl: process.env.API_URL || 'http://localhost:7869',
        isDev: process.env.NODE_ENV === 'development'
    }
});

contextBridge.exposeInMainWorld('electronAPI', {
    // Window controls
    minimizeWindow: () => ipcRenderer.invoke('minimize-window'),
    maximizeWindow: () => ipcRenderer.invoke('maximize-window'),
    closeWindow: () => ipcRenderer.invoke('close-window'),
    
    // Menu actions
    onExportReport: (callback) => ipcRenderer.on('export-report', callback),
    
    // App utilities
    showNotification: (title, body) => ipcRenderer.send('show-notification', title, body),
    
    // Data operations
    saveData: (key, data) => ipcRenderer.send('save-data', key, data),
    loadData: (key) => ipcRenderer.invoke('load-data', key),
    
    // Main API call method - All backend requests go through this
    callApi: async (values) => {
        return ipcRenderer.invoke('call-api', values);
    },
});

console.log('✅ Preload script loaded');
console.log('🔗 API URL:', process.env.API_URL || 'http://localhost:7869');