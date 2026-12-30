import { app } from 'electron';

// Fonte única das propriedades do app: nome de janela, nome do executável
// final, versão (lida do package.json via Electron) e URLs usadas pelo
// mecanismo de auto-update (verificação de versão nova e download/publicação).
export const appConfig = {
    windowTitle: 'Navegador Rolemar',
    executableName: 'navegador-rolemar',
    get version() {
        return app.getVersion();
    },
    favoritosRemoteUrl: 'https://raw.githubusercontent.com/pedro-carlo-rolemar/navegador-rolemar/refs/heads/main/resources/favoritos.json',
    repositoryUrl: 'https://github.com/pedro-carlo-rolemar/navegador-rolemar/',
};
