import path from 'node:path';

export function isValidFavoritosJson(text) {
    try {
        return Array.isArray(JSON.parse(text));
    } catch {
        return false;
    }
}

export function parseFavoritos(text) {
    if (!isValidFavoritosJson(text)) {
        return [];
    }
    return JSON.parse(text).filter(
        (entry) =>
            typeof entry?.nome === 'string' &&
            entry.nome.length > 0 &&
            typeof entry?.url === 'string' &&
            entry.url.length > 0,
    );
}

export function resolveSeedFavoritosPath({
    isPackaged,
    resourcesPath,
    projectRoot,
}) {
    const baseDir = isPackaged ? resourcesPath : projectRoot;
    return path.join(baseDir, 'resources', 'favoritos.json');
}

export async function syncFavoritos({
    remoteUrl,
    localPath,
    seedPath,
    fetchFn,
    readFileFn,
    writeFileFn,
}) {
    let remoteText;
    try {
        const text = await fetchFn(remoteUrl);
        if (isValidFavoritosJson(text)) {
            remoteText = text;
        }
    } catch {
        // sem rede ou URL indisponível: segue para o fallback local/seed
    }

    let localText;
    try {
        const text = await readFileFn(localPath);
        if (isValidFavoritosJson(text)) {
            localText = text;
        }
    } catch {
        // arquivo local ainda não existe ou está ilegível
    }

    if (remoteText !== undefined && remoteText !== localText) {
        try {
            await writeFileFn(localPath, remoteText);
        } catch {
            // Falha ao gravar o cache local não deve impedir usar o remoto
            // já obtido nesta execução.
        }
        return parseFavoritos(remoteText);
    }

    if (localText !== undefined) {
        return parseFavoritos(localText);
    }

    const seedText = await readFileFn(seedPath);
    try {
        await writeFileFn(localPath, seedText);
    } catch {
        // Idem: segue usando o seed já lido mesmo que a gravação falhe.
    }
    return parseFavoritos(seedText);
}
