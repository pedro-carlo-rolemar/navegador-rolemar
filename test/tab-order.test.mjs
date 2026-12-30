import { test } from 'node:test';
import assert from 'node:assert/strict';
import { moveTab } from '../src/main/tab-order.mjs';

test('moveTab move a aba arrastada para antes do alvo', () => {
    const result = moveTab(['a', 'b', 'c'], {
        draggedId: 'c',
        targetId: 'a',
        position: 'before',
    });
    assert.deepStrictEqual(result, ['c', 'a', 'b']);
});

test('moveTab move a aba arrastada para depois do alvo', () => {
    const result = moveTab(['a', 'b', 'c'], {
        draggedId: 'a',
        targetId: 'c',
        position: 'after',
    });
    assert.deepStrictEqual(result, ['b', 'c', 'a']);
});

test('moveTab não faz nada quando arrastada e alvo são a mesma aba', () => {
    const result = moveTab(['a', 'b', 'c'], {
        draggedId: 'b',
        targetId: 'b',
        position: 'before',
    });
    assert.deepStrictEqual(result, ['a', 'b', 'c']);
});

test('moveTab não faz nada quando a aba arrastada não existe na ordem', () => {
    const result = moveTab(['a', 'b', 'c'], {
        draggedId: 'z',
        targetId: 'a',
        position: 'before',
    });
    assert.deepStrictEqual(result, ['a', 'b', 'c']);
});

test('moveTab não faz nada quando o alvo não existe na ordem', () => {
    const result = moveTab(['a', 'b', 'c'], {
        draggedId: 'a',
        targetId: 'z',
        position: 'before',
    });
    assert.deepStrictEqual(result, ['a', 'b', 'c']);
});
