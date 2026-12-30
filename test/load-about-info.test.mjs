import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadAboutInfo } from '../src/load-about-info.mjs';

test('loadAboutInfo retorna o resultado de getAboutInfoFn quando funciona', async () => {
    const info = {
        windowTitle: 'Navegador Rolemar',
        version: '1.0.0',
        repositoryUrl: 'https://github.com/pedro-carlo-rolemar/navegador-rolemar/',
    };

    const result = await loadAboutInfo(async () => info);

    assert.deepEqual(result, info);
});

test('loadAboutInfo retorna null e não lança quando getAboutInfoFn falha', async () => {
    const getAboutInfoFn = async () => {
        throw new Error('canal IPC falhou');
    };

    await assert.doesNotReject(() => loadAboutInfo(getAboutInfoFn));
    assert.equal(await loadAboutInfo(getAboutInfoFn), null);
});
