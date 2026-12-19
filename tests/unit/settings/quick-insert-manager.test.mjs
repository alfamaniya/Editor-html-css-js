import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

test('exposes an isolated initializer and safely skips incomplete settings markup', async () => {
    const window = {};
    const document = { getElementById: () => null };
    const context = vm.createContext({ window, document });
    vm.runInContext(await readFile(new URL('../../../src/features/settings/quick-insert-manager.js', import.meta.url), 'utf8'), context);
    assert.equal(typeof window.EditorQuickInsertManager.init, 'function');
    assert.equal(window.EditorQuickInsertManager.init({ window, document, settingsScreen: {}, quickInsertStore: {} }), false);
});
