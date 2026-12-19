import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

async function createStore(initial = new Map(), symbols = {}) {
    const storage = {
        getItem(key) { return initial.has(key) ? initial.get(key) : null; },
        setItem(key, value) { initial.set(key, String(value)); }
    };
    const window = { localStorage: storage, EDITOR_INTELLISENSE_DATA: { symbols } };
    const context = vm.createContext({ window });
    const storageSource = await readFile(new URL('../../../src/features/settings/settings-store.js', import.meta.url), 'utf8');
    const quickSource = await readFile(new URL('../../../src/features/settings/quick-insert-store.js', import.meta.url), 'utf8');
    vm.runInContext(storageSource, context);
    const settingsStore = window.EditorSettingsStore.create({
        window, defaults: {}, allowedValues: {}, storageKey: 'settings',
        legacyAppearanceKey: 'appearance', splitStorageKey: 'split', fontStorageKey: 'font'
    });
    vm.runInContext(quickSource, context);
    const store = window.EditorQuickInsertStore.create({
        window, storageGet: settingsStore.storageGet, storageSet: settingsStore.storageSet,
        readObject: settingsStore.readObject,
        quickInsertStorageKey: 'quick', builtinStorageKey: 'builtins'
    });
    return { store, storage: initial };
}

test('normalizes custom items by language and limits each list to 100 valid records', async () => {
    const items = Array.from({ length: 105 }, (_, i) => ({
        id: 'item-' + i, label: 'Item ' + i, prefix: 'code' + i, suffix: ''
    }));
    items.push({ id: 'invalid', label: 'Bad', prefix: 3, suffix: '' });
    const { store } = await createStore(new Map([['quick', JSON.stringify({ html: items, css: 'bad', js: [] })]]));
    const result = store.readQuickInsertItems();
    assert.equal(result.html.length, 100);
    assert.equal(result.css.length, 0);
    assert.equal(result.js.length, 0);
});

test('applies built-in overrides and hides deleted built-in entries', async () => {
    const config = { html: { deleted: ['builtin-html-1'], overrides: {
        'builtin-html-0': { label: 'Custom label', prefix: '<custom>', suffix: '', description: 'Changed' }
    } } };
    const { store } = await createStore(new Map([['builtins', JSON.stringify(config)]]), {
        html: [{ label: 'Original', prefix: '<original>', suffix: '', description: 'Base' },
            { label: 'Removed', prefix: '<removed>', suffix: '', description: 'Base' }]
    });
    const result = store.getBuiltinItems('html');
    assert.equal(result.length, 1);
    assert.equal(result[0].label, 'Custom label');
    assert.equal(result[0].prefix, '<custom>');
});

test('combines built-in and custom items and persists both data sets', async () => {
    const { store, storage } = await createStore(new Map([['quick', JSON.stringify({
        html: [{ id: 'custom-1', label: 'Custom', prefix: '<x>', suffix: '' }], css: [], js: []
    })]]), { html: [{ label: 'Built in', prefix: '<b>', suffix: '' }] });
    const visible = store.getAllVisibleItems('html');
    assert.equal(visible.length, 2);
    assert.equal(visible[0].type, 'builtin');
    assert.equal(visible[1].type, 'custom');
    assert.equal(store.saveQuickInsertItems({ html: [], css: [], js: [] }), true);
    assert.deepEqual(JSON.parse(storage.get('quick')), { html: [], css: [], js: [] });
    assert.equal(store.saveBuiltinSettings({ html: { deleted: [], overrides: {} } }), true);
    assert.equal(JSON.parse(storage.get('builtins')).html.deleted.length, 0);
});

test('returns empty custom and built-in state for malformed stored JSON', async () => {
    const { store } = await createStore(new Map([['quick', '{'], ['builtins', '{']]));
    assert.equal(JSON.stringify(store.readQuickInsertItems()), JSON.stringify({ html: [], css: [], js: [] }));
    const builtins = store.readBuiltinSettings();
    assert.equal(builtins.html.deleted.length, 0);
    assert.equal(JSON.stringify(builtins.html.overrides), '{}');
});
