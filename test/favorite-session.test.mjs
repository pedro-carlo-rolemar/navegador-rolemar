import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
    applyFavoriteCookies,
    createFavoritePartitionName,
} from '../src/main/favorite-session.mjs';

test('createFavoritePartitionName gera prefixo esperado e valores únicos', () => {
    const a = createFavoritePartitionName();
    const b = createFavoritePartitionName();
    assert.match(a, /^favorito-/);
    assert.notStrictEqual(a, b);
});

test('applyFavoriteCookies sem campo cookie não chama cookiesApi.set', async () => {
    const calls = [];
    await applyFavoriteCookies({
        cookiesApi: { set: async (d) => calls.push(d) },
        favorite: { url: 'https://x' },
    });
    assert.deepStrictEqual(calls, []);
});

test('applyFavoriteCookies com cookie vazio não chama cookiesApi.set', async () => {
    const calls = [];
    await applyFavoriteCookies({
        cookiesApi: { set: async (d) => calls.push(d) },
        favorite: { url: 'https://x', cookie: [] },
    });
    assert.deepStrictEqual(calls, []);
});

test('applyFavoriteCookies seta cada cookie com url, name e value corretos', async () => {
    const calls = [];
    await applyFavoriteCookies({
        cookiesApi: { set: async (d) => calls.push(d) },
        favorite: {
            url: 'https://rolemar.sankhyacloud.com.br/mge/',
            cookie: [
                { nome: 'X-OCI-LBS-Route-SkOm', valor: 'abc123' },
                { nome: 'Outro', valor: 'xyz789' },
            ],
        },
    });
    assert.deepStrictEqual(calls, [
        {
            url: 'https://rolemar.sankhyacloud.com.br/mge/',
            name: 'X-OCI-LBS-Route-SkOm',
            value: 'abc123',
            path: '/',
            secure: true,
        },
        {
            url: 'https://rolemar.sankhyacloud.com.br/mge/',
            name: 'Outro',
            value: 'xyz789',
            path: '/',
            secure: true,
        },
    ]);
});
