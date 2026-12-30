import path from 'node:path';

const APP_FOLDER_NAME = 'Navegador-Rolemar';

export function resolveUserDataDir({ platform, env }) {
    if (platform === 'win32') {
        const localAppData = env.LOCALAPPDATA;
        if (!localAppData) {
            throw new Error(
                'Variável de ambiente LOCALAPPDATA não definida no Windows.',
            );
        }
        return path.win32.join(localAppData, APP_FOLDER_NAME);
    }

    if (platform === 'linux') {
        const xdgDataHome = env.XDG_DATA_HOME;
        if (xdgDataHome) {
            return path.posix.join(xdgDataHome, APP_FOLDER_NAME);
        }

        const home = env.HOME;
        if (!home) {
            throw new Error(
                'Nenhuma das variáveis de ambiente XDG_DATA_HOME ou HOME está definida no Linux.',
            );
        }
        return path.posix.join(home, '.local', 'share', APP_FOLDER_NAME);
    }

    throw new Error(`Plataforma não suportada: ${platform}`);
}
