import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
    isValidFavoritosJson,
    parseFavoritos,
    resolveSeedFavoritosPath,
    syncFavoritos,
} from '../src/main/favorites-store.mjs';

test('isValidFavoritosJson: true para array JSON válido', () => {
    assert.strictEqual(isValidFavoritosJson('[{"nome":"a","url":"b"}]'), true);
});

test('isValidFavoritosJson: false para JSON inválido', () => {
    assert.strictEqual(isValidFavoritosJson('<html>erro</html>'), false);
});

test('isValidFavoritosJson: false para JSON válido que não é array', () => {
    assert.strictEqual(isValidFavoritosJson('{"a":1}'), false);
});

test('parseFavoritos filtra registros sem nome ou url', () => {
    const result = parseFavoritos(
        JSON.stringify([
            { nome: 'Sankhya', url: 'https://x' },
            { nome: 'Sem url' },
            { url: 'https://sem-nome' },
        ]),
    );
    assert.deepStrictEqual(result, [{ nome: 'Sankhya', url: 'https://x' }]);
});

test('resolveSeedFavoritosPath empacotado usa resourcesPath', () => {
    const result = resolveSeedFavoritosPath({
        isPackaged: true,
        resourcesPath: '/opt/app/resources',
        projectRoot: '/home/dev/projeto',
    });
    assert.strictEqual(result, '/opt/app/resources/resources/favoritos.json');
});

test('resolveSeedFavoritosPath em dev usa projectRoot', () => {
    const result = resolveSeedFavoritosPath({
        isPackaged: false,
        resourcesPath: '/opt/app/resources',
        projectRoot: '/home/dev/projeto',
    });
    assert.strictEqual(result, '/home/dev/projeto/resources/favoritos.json');
});

test('syncFavoritos: remoto diferente do local sobrescreve o local', async () => {
    const remote = '[{"nome":"Novo","url":"https://novo"}]';
    const local = '[{"nome":"Velho","url":"https://velho"}]';
    const written = [];
    const result = await syncFavoritos({
        remoteUrl: 'https://remoto',
        localPath: '/dados/favoritos.json',
        seedPath: '/seed/favoritos.json',
        fetchFn: async () => remote,
        readFileFn: async () => local,
        writeFileFn: async (p, c) => written.push([p, c]),
    });
    assert.deepStrictEqual(result, [{ nome: 'Novo', url: 'https://novo' }]);
    assert.deepStrictEqual(written, [['/dados/favoritos.json', remote]]);
});

test('syncFavoritos: fetch falha, cai pro local existente', async () => {
    const local = '[{"nome":"Velho","url":"https://velho"}]';
    const result = await syncFavoritos({
        remoteUrl: 'https://remoto',
        localPath: '/dados/favoritos.json',
        seedPath: '/seed/favoritos.json',
        fetchFn: async () => {
            throw new Error('offline');
        },
        readFileFn: async () => local,
        writeFileFn: async () => {
            throw new Error('não deveria escrever');
        },
    });
    assert.deepStrictEqual(result, [{ nome: 'Velho', url: 'https://velho' }]);
});

test('syncFavoritos: fetch retorna JSON inválido, cai pro local existente', async () => {
    const local = '[{"nome":"Velho","url":"https://velho"}]';
    const result = await syncFavoritos({
        remoteUrl: 'https://remoto',
        localPath: '/dados/favoritos.json',
        seedPath: '/seed/favoritos.json',
        fetchFn: async () => '<html>rate limited</html>',
        readFileFn: async () => local,
        writeFileFn: async () => {
            throw new Error('não deveria escrever');
        },
    });
    assert.deepStrictEqual(result, [{ nome: 'Velho', url: 'https://velho' }]);
});

test('syncFavoritos: sem rede e sem local, usa o seed e grava local', async () => {
    const seed = '[{"nome":"Sankhya","url":"https://seed"}]';
    const written = [];
    const result = await syncFavoritos({
        remoteUrl: 'https://remoto',
        localPath: '/dados/favoritos.json',
        seedPath: '/seed/favoritos.json',
        fetchFn: async () => {
            throw new Error('offline');
        },
        readFileFn: async (p) => {
            if (p === '/dados/favoritos.json') {
                throw new Error('ENOENT');
            }
            return seed;
        },
        writeFileFn: async (p, c) => written.push([p, c]),
    });
    assert.deepStrictEqual(result, [{ nome: 'Sankhya', url: 'https://seed' }]);
    assert.deepStrictEqual(written, [['/dados/favoritos.json', seed]]);
});

test('syncFavoritos: falha ao gravar o remoto localmente não impede retornar o remoto', async () => {
    const remote = '[{"nome":"Novo","url":"https://novo"}]';
    const local = '[{"nome":"Velho","url":"https://velho"}]';
    const result = await syncFavoritos({
        remoteUrl: 'https://remoto',
        localPath: '/dados/favoritos.json',
        seedPath: '/seed/favoritos.json',
        fetchFn: async () => remote,
        readFileFn: async () => local,
        writeFileFn: async () => {
            throw new Error('disco cheio');
        },
    });
    assert.deepStrictEqual(result, [{ nome: 'Novo', url: 'https://novo' }]);
});

test('syncFavoritos: falha ao gravar o seed localmente não impede retornar o seed', async () => {
    const seed = '[{"nome":"Sankhya","url":"https://seed"}]';
    const result = await syncFavoritos({
        remoteUrl: 'https://remoto',
        localPath: '/dados/favoritos.json',
        seedPath: '/seed/favoritos.json',
        fetchFn: async () => {
            throw new Error('offline');
        },
        readFileFn: async (p) => {
            if (p === '/dados/favoritos.json') {
                throw new Error('ENOENT');
            }
            return seed;
        },
        writeFileFn: async () => {
            throw new Error('disco cheio');
        },
    });
    assert.deepStrictEqual(result, [{ nome: 'Sankhya', url: 'https://seed' }]);
});
