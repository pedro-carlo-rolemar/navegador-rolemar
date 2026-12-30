/**
 * This file will automatically be loaded by vite and run in the "renderer" context.
 * To learn more about the differences between the "main" and the "renderer" context in
 * Electron, visit:
 *
 * https://electronjs.org/docs/tutorial/process-model
 *
 * By default, Node.js integration in this file is disabled. When enabling Node.js integration
 * in a renderer process, please be aware of potential security implications. You can read
 * more about security risks here:
 *
 * https://electronjs.org/docs/tutorial/security
 */

import './index.css';
import { loadAboutInfo } from './load-about-info.mjs';

const tabBar = document.getElementById('tab-bar');
const favoritosList = document.getElementById('favoritos-list');
const aboutButton = document.getElementById('about-button');
const aboutModal = document.getElementById('about-modal');
const aboutCloseButton = document.getElementById('about-close-button');
const aboutBackdrop = aboutModal.querySelector('.modal__backdrop');
const aboutNameEl = document.getElementById('about-name');
const aboutVersionEl = document.getElementById('about-version');
const aboutRepoButton = document.getElementById('about-repo-button');

const FAVORITOS_ICON_SVG =
    '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">' +
    '<polygon points="12,3 21,11 19,11 19,20 14,20 14,14 10,14 10,20 5,20 5,11 3,11" ' +
    'fill="currentColor"/></svg>';

function renderTabs(tabs) {
    tabBar.innerHTML = '';
    for (const tab of tabs) {
        const tabElement = document.createElement('div');
        tabElement.className = tab.isFavoritos
            ? 'tab tab--icon-only'
            : 'tab';
        if (tab.isActive) {
            tabElement.classList.add('tab--active');
        }
        tabElement.title = tab.isFavoritos ? tab.title : (tab.url ?? tab.title);
        tabElement.addEventListener('click', () =>
            window.navegadorRolemar.activateTab(tab.id),
        );

        const label = document.createElement('span');
        label.className = 'tab__label';
        if (tab.isFavoritos) {
            label.innerHTML = FAVORITOS_ICON_SVG;
        } else {
            label.textContent = tab.title;
        }
        tabElement.append(label);

        if (!tab.isFavoritos) {
            const reloadButton = document.createElement('button');
            reloadButton.className = 'tab__action';
            reloadButton.textContent = '⟳';
            reloadButton.addEventListener('click', (event) => {
                event.stopPropagation();
                window.navegadorRolemar.reloadTab(tab.id);
            });

            const closeButton = document.createElement('button');
            closeButton.className = 'tab__action';
            closeButton.textContent = '×';
            closeButton.addEventListener('click', (event) => {
                event.stopPropagation();
                window.navegadorRolemar.closeTab(tab.id);
            });

            tabElement.append(reloadButton, closeButton);

            tabElement.draggable = true;
            tabElement.addEventListener('dragstart', (event) => {
                event.dataTransfer.setData('text/plain', tab.id);
            });
            tabElement.addEventListener('dragover', (event) => {
                event.preventDefault();
            });
            tabElement.addEventListener('drop', (event) => {
                event.preventDefault();
                const draggedId = event.dataTransfer.getData('text/plain');
                const rect = tabElement.getBoundingClientRect();
                const position =
                    event.clientX - rect.left < rect.width / 2
                        ? 'before'
                        : 'after';
                window.navegadorRolemar.reorderTabs({
                    draggedId,
                    targetId: tab.id,
                    position,
                });
            });
        }

        tabBar.append(tabElement);
    }
}

function renderFavoritos(favoritos) {
    favoritosList.innerHTML = '';
    favoritos.forEach((favorito, index) => {
        const item = document.createElement('li');
        const button = document.createElement('button');
        button.className = 'list-button';
        button.textContent = favorito.nome;
        button.addEventListener('click', () =>
            window.navegadorRolemar.openFavorito(index),
        );
        item.append(button);
        favoritosList.append(item);
    });
}

function setAboutModalVisible(visible) {
    aboutModal.classList.toggle('modal--hidden', !visible);
}

aboutButton.addEventListener('click', async () => {
    const info = await loadAboutInfo(window.navegadorRolemar.getAboutInfo);
    aboutNameEl.textContent = info?.windowTitle ?? '';
    aboutVersionEl.textContent = info?.version
        ? `Versão ${info.version}`
        : '';
    aboutRepoButton.textContent = info?.repositoryUrl ?? '';
    setAboutModalVisible(true);
});

aboutCloseButton.addEventListener('click', () =>
    setAboutModalVisible(false),
);
aboutBackdrop.addEventListener('click', () => setAboutModalVisible(false));
aboutRepoButton.addEventListener('click', () => {
    window.navegadorRolemar.openRepository();
});

window.navegadorRolemar.onTabsChanged(renderTabs);
window.navegadorRolemar.getFavoritos().then(renderFavoritos);
