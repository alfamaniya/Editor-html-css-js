import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const defaults = {
    theme: 'dark', accentColor: 'blue', density: 'normal', autoSaveSettings: 'on',
    fontSize: '15', lineNumbers: 'on', wrapLines: 'off', autocomplete: 'on',
    autoPreview: 'on', previewDelay: '600', splitRatio: '60', layout: 'side-by-side'
};
const allowedValues = {
    theme: ['dark', 'light', 'system'], accentColor: ['blue', 'green', 'red', 'yellow'],
    density: ['compact', 'normal', 'comfortable'], autoSaveSettings: ['on', 'off'],
    lineNumbers: ['on', 'off'], wrapLines: ['on', 'off'], autocomplete: ['on', 'off'],
    autoPreview: ['on', 'off'], previewDelay: ['300', '600', '1000'],
    layout: ['side-by-side', 'stacked']
};
const keys = {
    storageKey: 'html-editor-settings-v1', legacyAppearanceKey: 'html-editor-appearance-v1',
    splitStorageKey: 'html-editor-split-pos', fontStorageKey: 'html-editor-font'
};

async function createStore(initial = new Map(), overrides = {}) {
    const storage = {
        getItem(key) { return initial.has(key) ? initial.get(key) : null; },
        setItem(key, value) { initial.set(key, String(value)); },
        removeItem(key) { initial.delete(key); }
    };
    const window = { localStorage: storage };
    vm.runInContext(await readFile(new URL('../../../src/features/settings/settings-store.js', import.meta.url), 'utf8'),
        vm.createContext({ window }));
    return {
        store: window.EditorSettingsStore.create({ window, defaults, allowedValues, ...keys, ...overrides }),
        storage: initial
    };
}

test('loads valid saved settings and replaces invalid values with defaults', async () => {
    const saved = { ...defaults, theme: 'light', fontSize: '18', density: 'unknown', splitRatio: '90' };
    const { store } = await createStore(new Map([[keys.storageKey, JSON.stringify(saved)]]));
    const result = store.loadSettings();
    assert.equal(result.theme, 'light');
    assert.equal(result.fontSize, '18');
    assert.equal(result.density, defaults.density);
    assert.equal(result.splitRatio, defaults.splitRatio);
});

test('migrates legacy appearance, font and split keys without changing other defaults', async () => {
    const { store } = await createStore(new Map([
        [keys.legacyAppearanceKey, JSON.stringify({ theme: 'light', accentColor: 'green', density: 'compact' })],
        [keys.splitStorageKey, '72'], [keys.fontStorageKey, '19']
    ]));
    const result = store.loadSettings();
    assert.equal(result.theme, 'light');
    assert.equal(result.accentColor, 'green');
    assert.equal(result.density, 'compact');
    assert.equal(result.splitRatio, '72');
    assert.equal(result.fontSize, '19');
    assert.equal(result.layout, defaults.layout);
});

test('persists settings and the legacy appearance compatibility record', async () => {
    const { store, storage } = await createStore();
    const current = { ...defaults, theme: 'light', accentColor: 'red', density: 'compact' };
    assert.equal(store.persistSettings(current), true);
    assert.deepEqual(JSON.parse(storage.get(keys.storageKey)), current);
    assert.deepEqual(JSON.parse(storage.get(keys.legacyAppearanceKey)), {
        theme: 'light', accentColor: 'red', density: 'compact'
    });
});

test('reports primary storage failure and tolerates unavailable local storage', async () => {
    const { store } = await createStore();
    const current = { ...defaults };
    const original = store.storageSet;
    void original;
    const blockedWindow = {};
    Object.defineProperty(blockedWindow, 'localStorage', { get() { throw new Error('blocked'); } });
    const context = vm.createContext({ window: blockedWindow });
    vm.runInContext(await readFile(new URL('../../../src/features/settings/settings-store.js', import.meta.url), 'utf8'), context);
    const blocked = blockedWindow.EditorSettingsStore.create({ window: blockedWindow, defaults, allowedValues, ...keys });
    assert.equal(blocked.storageGet(keys.storageKey), null);
    assert.equal(blocked.storageSet(keys.storageKey, '{}'), false);
    assert.equal(blocked.persistSettings(current), false);
});
