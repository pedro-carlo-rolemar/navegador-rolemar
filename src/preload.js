import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('navegadorRolemar', {
    getFavoritos: () => ipcRenderer.invoke('favoritos:list'),
    openFavorito: (favoritoIndex) =>
        ipcRenderer.invoke('tabs:open', favoritoIndex),
    activateTab: (tabId) => ipcRenderer.invoke('tabs:activate', tabId),
    closeTab: (tabId) => ipcRenderer.invoke('tabs:close', tabId),
    reloadTab: (tabId) => ipcRenderer.invoke('tabs:reload', tabId),
    reorderTabs: (payload) => ipcRenderer.invoke('tabs:reorder', payload),
    getAboutInfo: () => ipcRenderer.invoke('app:about'),
    openRepository: () => ipcRenderer.invoke('app:open-repository'),
    onTabsChanged: (callback) =>
        ipcRenderer.on('tabs:changed', (_event, tabs) => callback(tabs)),
});
