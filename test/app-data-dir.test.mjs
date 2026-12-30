import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveUserDataDir } from '../src/main/app-data-dir.mjs';

test('win32 usa LOCALAPPDATA + Navegador-Rolemar', () => {
    const result = resolveUserDataDir({
        platform: 'win32',
        env: { LOCALAPPDATA: 'C:\\Users\\pedro\\AppData\\Local' },
    });
    assert.strictEqual(
        result,
        'C:\\Users\\pedro\\AppData\\Local\\Navegador-Rolemar',
    );
});

test('win32 sem LOCALAPPDATA lança erro', () => {
    assert.throws(() => resolveUserDataDir({ platform: 'win32', env: {} }));
});

test('linux usa XDG_DATA_HOME quando definido', () => {
    const result = resolveUserDataDir({
        platform: 'linux',
        env: { XDG_DATA_HOME: '/home/pedro/.data', HOME: '/home/pedro' },
    });
    assert.strictEqual(result, '/home/pedro/.data/Navegador-Rolemar');
});

test('linux sem XDG_DATA_HOME cai para ~/.local/share', () => {
    const result = resolveUserDataDir({
        platform: 'linux',
        env: { HOME: '/home/pedro' },
    });
    assert.strictEqual(
        result,
        '/home/pedro/.local/share/Navegador-Rolemar',
    );
});

test('linux sem XDG_DATA_HOME e sem HOME lança erro', () => {
    assert.throws(() => resolveUserDataDir({ platform: 'linux', env: {} }));
});

test('plataforma não suportada lança erro', () => {
    assert.throws(() =>
        resolveUserDataDir({ platform: 'darwin', env: { HOME: '/x' } }),
    );
});
