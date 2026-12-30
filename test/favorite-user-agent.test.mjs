import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildFavoriteUserAgent } from '../src/main/favorite-user-agent.mjs';

test('remove o token Electron/<versão> e o nome do app, deixando um User-Agent de Chrome comum', () => {
    const defaultUserAgent =
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
        '(KHTML, like Gecko) navegador-rolemar/0.1.1 Chrome/120.0.6099.109 ' +
        'Electron/28.1.0 Safari/537.36';

    const result = buildFavoriteUserAgent(defaultUserAgent, {
        appIdentifiers: ['navegador-rolemar'],
    });

    assert.equal(
        result,
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
            '(KHTML, like Gecko) Chrome/120.0.6099.109 Safari/537.36',
    );
});

test('não altera um User-Agent que já não tem Electron nem o nome do app', () => {
    const chromeUserAgent =
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
        '(KHTML, like Gecko) Chrome/120.0.6099.109 Safari/537.36';

    const result = buildFavoriteUserAgent(chromeUserAgent, {
        appIdentifiers: ['navegador-rolemar'],
    });

    assert.equal(result, chromeUserAgent);
});

test('ignora identificadores de app que não aparecem no User-Agent', () => {
    const defaultUserAgent =
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
        '(KHTML, like Gecko) Chrome/120.0.6099.109 Electron/28.1.0 Safari/537.36';

    const result = buildFavoriteUserAgent(defaultUserAgent, {
        appIdentifiers: ['navegador-rolemar'],
    });

    assert.equal(
        result,
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
            '(KHTML, like Gecko) Chrome/120.0.6099.109 Safari/537.36',
    );
});
