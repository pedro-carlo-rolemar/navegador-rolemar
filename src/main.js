import {
    app,
    BrowserWindow,
    ipcMain,
    Menu,
    net,
    shell,
    WebContentsView,
} from 'electron';
import path from 'node:path';
import fs from 'node:fs/promises';
import started from 'electron-squirrel-startup';
import { appConfig } from './config/app-config.js';
import { buildAboutInfo, openRepository } from './main/about.mjs';
import { resolveUserDataDir } from './main/app-data-dir.mjs';
import {
    resolveSeedFavoritosPath,
    syncFavoritos,
} from './main/favorites-store.mjs';
import { TabManager } from './main/tab-manager.js';

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (started) {
    app.quit();
}

app.setPath(
    'userData',
    resolveUserDataDir({ platform: process.platform, env: process.env }),
);

// Sem menu padrão (File/Edit/View/Window) — o app não é um navegador de
// uso geral, a barra de abas já cobre tudo que o usuário precisa.
Menu.setApplicationMenu(null);

let currentFavoritos = [];

const createWindow = () => {
    const iconPath = path.join(
        app.isPackaged ? process.resourcesPath : process.cwd(),
        'resources',
        'icon',
        'icon.png',
    );

    // Create the browser window.
    const browserWindow = new BrowserWindow({
        title: appConfig.windowTitle,
        icon: iconPath,
        width: 1200,
        height: 800,
    });

    // The "chrome" view renders the tab bar and the Favoritos page; it
    // always spans the whole window, underneath whichever tab is active.
    const chromeView = new WebContentsView({
        webPreferences: {
            preload: path.join(__dirname, 'preload.cjs'),
        },
    });
    browserWindow.contentView.addChildView(chromeView);

    // A view "chrome" nunca deve navegar para fora da própria página.
    chromeView.webContents.on('will-navigate', (event) => event.preventDefault());
    chromeView.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));

    if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
        chromeView.webContents.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
    } else {
        chromeView.webContents.loadFile(
            path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
        );
    }

    const tabManager = new TabManager({ browserWindow, chromeView, appConfig });
    tabManager.layoutViews();
    browserWindow.on('resize', () => tabManager.layoutViews());

    // A barra de abas só aparece de verdade depois que o chrome termina de
    // carregar a própria página; antes disso um evento 'tabs:changed'
    // enviado via webContents.send() se perderia.
    chromeView.webContents.on('did-finish-load', () => {
        tabManager.notifyTabsChanged();
    });

    ipcMain.handle('favoritos:list', () => currentFavoritos);
    ipcMain.handle('tabs:open', (event, favoritoIndex) => {
        const favorito = currentFavoritos[favoritoIndex];
        if (!favorito) {
            return undefined;
        }
        return tabManager.openFavorito(favorito);
    });
    ipcMain.handle('tabs:activate', (event, tabId) =>
        tabManager.activateTab(tabId),
    );
    ipcMain.handle('tabs:close', (event, tabId) => tabManager.closeTab(tabId));
    ipcMain.handle('tabs:reload', (event, tabId) =>
        tabManager.reloadTab(tabId),
    );
    ipcMain.handle('tabs:reorder', (event, payload) =>
        tabManager.reorderTabs(payload),
    );
    ipcMain.handle('app:about', () => buildAboutInfo(appConfig));
    ipcMain.handle('app:open-repository', () =>
        openRepository({ openExternalFn: shell.openExternal, appConfig }),
    );
};

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(async () => {
    const localFavoritosPath = path.join(
        app.getPath('userData'),
        'favoritos.json',
    );
    const seedFavoritosPath = resolveSeedFavoritosPath({
        isPackaged: app.isPackaged,
        resourcesPath: process.resourcesPath,
        projectRoot: process.cwd(),
    });

    currentFavoritos = await syncFavoritos({
        remoteUrl: appConfig.favoritosRemoteUrl,
        localPath: localFavoritosPath,
        seedPath: seedFavoritosPath,
        fetchFn: async (url) => {
            // net.fetch (em vez do fetch global do Node) usa a pilha de rede
            // do Chromium, respeitando proxy e certificados do sistema.
            const response = await net.fetch(url, {
                signal: AbortSignal.timeout(5000),
            });
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            return response.text();
        },
        readFileFn: (filePath) => fs.readFile(filePath, 'utf-8'),
        writeFileFn: async (filePath, content) => {
            await fs.mkdir(path.dirname(filePath), { recursive: true });
            await fs.writeFile(filePath, content, 'utf-8');
        },
    }).catch((error) => {
        console.error('Falha ao sincronizar favoritos:', error);
        return [];
    });

    createWindow();

    // On OS X it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and import them here.
