function escapeRegExp(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Por padrão o Electron inclui "Electron/<versão>" e, quando o app tem nome
// próprio, "<nome>/<versão>" no User-Agent. Algumas páginas (como o Sankhya)
// detectam isso pra assumir que estão rodando dentro do cliente de desktop
// oficial — que roda com Node liberado — e tentam usar require(), o que
// falha no navegador comum que esta aba é. Removendo esses tokens, a aba se
// identifica como um Chrome comum e a página deixa de tentar esse caminho.
export function buildFavoriteUserAgent(defaultUserAgent, { appIdentifiers = [] } = {}) {
    let result = defaultUserAgent;
    for (const identifier of appIdentifiers) {
        result = result.replace(
            new RegExp(`\\s*${escapeRegExp(identifier)}/\\S+`, 'gi'),
            '',
        );
    }
    result = result.replace(/\s*Electron\/\S+/gi, '');
    return result.replace(/\s{2,}/g, ' ').trim();
}
