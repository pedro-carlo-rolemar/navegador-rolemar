export function buildAboutInfo(appConfig) {
    return {
        windowTitle: appConfig.windowTitle,
        version: appConfig.version,
        repositoryUrl: appConfig.repositoryUrl,
    };
}

export async function openRepository({ openExternalFn, appConfig }) {
    try {
        await openExternalFn(appConfig.repositoryUrl);
    } catch (error) {
        console.error('Falha ao abrir o repositório no navegador:', error);
    }
}
