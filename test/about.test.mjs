import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildAboutInfo, openRepository } from '../src/main/about.mjs';

test('buildAboutInfo retorna nome, versão e url do repositório a partir do appConfig', () => {
    const appConfig = {
        windowTitle: 'Navegador Rolemar',
        version: '1.2.3',
        repositoryUrl:
            'https://github.com/pedro-carlo-rolemar/navegador-rolemar/',
    };

    assert.deepEqual(buildAboutInfo(appConfig), {
        windowTitle: 'Navegador Rolemar',
        version: '1.2.3',
        repositoryUrl:
            'https://github.com/pedro-carlo-rolemar/navegador-rolemar/',
    });
});

test('openRepository chama openExternalFn com a url do repositório', async () => {
    const chamadas = [];
    const openExternalFn = async (url) => {
        chamadas.push(url);
    };
    const appConfig = {
        repositoryUrl:
            'https://github.com/pedro-carlo-rolemar/navegador-rolemar/',
    };

    await openRepository({ openExternalFn, appConfig });

    assert.deepEqual(chamadas, [
        'https://github.com/pedro-carlo-rolemar/navegador-rolemar/',
    ]);
});

test('openRepository não lança quando openExternalFn falha', async () => {
    const openExternalFn = async () => {
        throw new Error('sem navegador padrão');
    };
    const appConfig = {
        repositoryUrl:
            'https://github.com/pedro-carlo-rolemar/navegador-rolemar/',
    };

    await assert.doesNotReject(() =>
        openRepository({ openExternalFn, appConfig }),
    );
});
