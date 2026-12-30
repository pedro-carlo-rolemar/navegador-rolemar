import { WebContentsView } from 'electron';
import { randomUUID } from 'node:crypto';
import {
    applyFavoriteCookies,
    createFavoritePartitionName,
} from './favorite-session.mjs';
import { buildFavoriteUserAgent } from './favorite-user-agent.mjs';
import { moveTab } from './tab-order.mjs';

const TAB_BAR_HEIGHT_PX = 28;
const FAVORITOS_TAB_ID = 'favoritos';

export class TabManager {
    constructor({ browserWindow, chromeView, appConfig }) {
        this.browserWindow = browserWindow;
        this.chromeView = chromeView;
        this.appConfig = appConfig;
        this.tabs = new Map();
        this.tabOrder = [];
        this.activeTabId = FAVORITOS_TAB_ID;
    }

    layoutViews() {
        const { width, height } = this.browserWindow.getContentBounds();
        this.chromeView.setBounds({ x: 0, y: 0, width, height });

        const activeTab = this.tabs.get(this.activeTabId);
        if (activeTab) {
            activeTab.view.setBounds({
                x: 0,
                y: TAB_BAR_HEIGHT_PX,
                width,
                height: height - TAB_BAR_HEIGHT_PX,
            });
        }
    }

    async openFavorito(favorito) {
        const view = new WebContentsView({
            webPreferences: {
                partition: createFavoritePartitionName(),
            },
        });

        // Algumas páginas (ex.: Sankhya) detectam "Electron" no User-Agent
        // padrão e assumem que estão rodando dentro do cliente de desktop
        // oficial, que tem Node liberado — e tentam usar require(), o que
        // falha aqui. Identificar a aba como um Chrome comum evita isso sem
        // precisar dar nenhum acesso novo à página.
        view.webContents.setUserAgent(
            buildFavoriteUserAgent(view.webContents.getUserAgent(), {
                appIdentifiers: [this.appConfig.executableName],
            }),
        );

        let favoriteOrigin;
        try {
            favoriteOrigin = new URL(favorito.url).origin;
        } catch {
            favoriteOrigin = undefined;
        }

        // A aba não pode navegar nem abrir popup pra fora do site que a
        // abriu — só o próprio domínio do favorito é permitido.
        view.webContents.on('will-navigate', (event, url) => {
            if (!favoriteOrigin || new URL(url).origin !== favoriteOrigin) {
                event.preventDefault();
            }
        });
        view.webContents.setWindowOpenHandler(({ url }) => {
            try {
                return favoriteOrigin && new URL(url).origin === favoriteOrigin
                    ? { action: 'allow' }
                    : { action: 'deny' };
            } catch {
                return { action: 'deny' };
            }
        });

        // A URL muda conforme a navegação dentro da página (inclusive rotas
        // de SPA via pushState); a barra de abas precisa saber disso pra
        // mostrar a URL atual no tooltip da aba.
        view.webContents.on('did-navigate', () => this.notifyTabsChanged());
        view.webContents.on('did-navigate-in-page', () =>
            this.notifyTabsChanged(),
        );

        try {
            await applyFavoriteCookies({
                cookiesApi: view.webContents.session.cookies,
                favorite: favorito,
            });
        } catch (error) {
            console.error(
                `Falha ao aplicar cookies do favorito "${favorito.nome}":`,
                error,
            );
        }

        view.webContents.loadURL(favorito.url).catch((error) => {
            console.error(
                `Falha ao carregar a URL do favorito "${favorito.nome}":`,
                error,
            );
        });

        const id = randomUUID();
        this.tabs.set(id, { view, favorito, title: favorito.nome });
        this.tabOrder.push(id);
        this.activateTab(id);

        return id;
    }

    activateTab(tabId) {
        const previousTab = this.tabs.get(this.activeTabId);
        if (previousTab) {
            previousTab.view.setVisible(false);
        }

        if (tabId !== FAVORITOS_TAB_ID) {
            const tab = this.tabs.get(tabId);
            if (!tab) {
                return;
            }
            this.browserWindow.contentView.addChildView(tab.view);
            tab.view.setVisible(true);
        }

        this.activeTabId = tabId;
        this.layoutViews();
        this.notifyTabsChanged();
    }

    closeTab(tabId) {
        const tab = this.tabs.get(tabId);
        if (!tab) {
            return;
        }
        this.browserWindow.contentView.removeChildView(tab.view);
        this.tabs.delete(tabId);
        this.tabOrder = this.tabOrder.filter((id) => id !== tabId);
        tab.view.webContents.close();

        if (this.activeTabId === tabId) {
            this.activateTab(FAVORITOS_TAB_ID);
        } else {
            this.notifyTabsChanged();
        }
    }

    reloadTab(tabId) {
        if (tabId === FAVORITOS_TAB_ID) {
            return;
        }
        const tab = this.tabs.get(tabId);
        if (tab) {
            tab.view.webContents.reload();
        }
    }

    reorderTabs({ draggedId, targetId, position }) {
        this.tabOrder = moveTab(this.tabOrder, {
            draggedId,
            targetId,
            position,
        });
        this.notifyTabsChanged();
    }

    notifyTabsChanged() {
        const tabs = [
            {
                id: FAVORITOS_TAB_ID,
                title: 'Home',
                isFavoritos: true,
                isActive: this.activeTabId === FAVORITOS_TAB_ID,
            },
            ...this.tabOrder.map((id) => {
                const tab = this.tabs.get(id);
                return {
                    id,
                    title: tab.title,
                    url: tab.view.webContents.getURL() || tab.favorito.url,
                    isFavoritos: false,
                    isActive: id === this.activeTabId,
                };
            }),
        ];
        this.chromeView.webContents.send('tabs:changed', tabs);
    }
}
