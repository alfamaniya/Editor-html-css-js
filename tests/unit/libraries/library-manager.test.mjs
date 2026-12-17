import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

function createElement() {
    return {
        value: '', placeholder: '', textContent: '', innerHTML: '', dataset: {}, listeners: {},
        addEventListener(type, callback) { (this.listeners[type] ||= []).push(callback); },
        focus() {}
    };
}

function createHarness(initialLibraries = []) {
    const ids = ['libList', 'libCountBadge', 'libPresetsGrid', 'libPresetSearch',
        'libPresetTypeFilter', 'libPresetCount', 'libName', 'libType', 'libCode', 'libAddBtn'];
    const elements = Object.fromEntries(ids.map((id) => [id, createElement()]));
    elements.libPresetTypeFilter.value = 'all';
    const document = { getElementById: (id) => elements[id] };
    const store = new Map([['library-key', JSON.stringify(initialLibraries)]]);
    let previewUpdates = 0;
    const window = { document, fetch: async () => ({ ok: true, text: async () => '/* downloaded library source */' }),
        AbortController, setTimeout, clearTimeout };
    const context = vm.createContext({ window, document, Map, Set, Date, Math, JSON, String, Array, Object });
    return {
        context, elements, store,
        get previewUpdates() { return previewUpdates; },
        options: {
            document, storageGet: (key) => store.get(key) || null,
            storageSet: (key, value) => { store.set(key, value); return true; },
            storageKey: 'library-key',
            presets: [{ name: 'Sample CSS', type: 'css', desc: 'Sample preset', cdn: 'https://example.com/sample.css' }],
            showToast: () => {}, updatePreview: () => { previewUpdates++; },
            escapeHtml: (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;')
        }
    };
}

async function loadManager(harness) {
    const source = await readFile(new URL('../../../src/features/libraries/library-manager.js', import.meta.url), 'utf8');
    vm.runInContext(source, harness.context);
    return harness.context.window.EditorLibraryManager.create(harness.options);
}

test('library manager normalizes persisted records and returns isolated snapshots', async () => {
    const harness = createHarness([
        { id: 'same', name: '  Alpha  ', type: 'css', code: 'a{}', enabled: true },
        { id: 'same', name: 'Beta', type: 'js', code: 'console.log(1)', enabled: false },
        { id: 'bad', name: 'Invalid', type: 'html', code: 'ignored', enabled: true }, null
    ]);
    const manager = await loadManager(harness);
    manager.initialize();

    const libraries = manager.getAll();
    assert.equal(libraries.length, 2);
    assert.equal(libraries[0].name, 'Alpha');
    assert.equal(libraries[1].name, 'Beta');
    assert.notEqual(libraries[0].id, libraries[1].id);
    assert.equal(manager.getEnabled().length, 1);
    assert.equal(manager.getEnabled('css').length, 1);
    libraries[0].name = 'Mutated outside';
    assert.equal(manager.getAll()[0].name, 'Alpha');
    assert.match(harness.elements.libList.innerHTML, /Alpha/);
    assert.match(harness.elements.libPresetCount.textContent, /1 of 1/);
});

test('library manager adds, toggles, and deletes records with persistence and preview updates', async () => {
    const harness = createHarness([]);
    const manager = await loadManager(harness);
    manager.initialize();

    harness.elements.libName.value = 'New Library';
    harness.elements.libType.value = 'js';
    harness.elements.libCode.value = 'console.log("new");';
    harness.elements.libAddBtn.listeners.click[0]();

    assert.equal(manager.getAll().length, 1);
    assert.equal(manager.getEnabled().length, 1);
    assert.equal(harness.previewUpdates, 1);

    const id = manager.getAll()[0].id;
    const item = { dataset: { id } };
    const toggle = { checked: false, matches: (selector) => selector === '[data-action="toggle"]', closest: (selector) => selector === '.lib-item' ? item : null };
    harness.elements.libList.listeners.change[0]({ target: toggle });
    assert.equal(manager.getEnabled().length, 0);
    assert.equal(harness.previewUpdates, 2);

    const deleteButton = { matches: (selector) => selector === '[data-action="delete"]', closest: (selector) => selector === '.lib-item' ? item : null };
    harness.elements.libList.listeners.click[0]({ target: deleteButton });
    assert.equal(manager.getAll().length, 0);
    assert.equal(harness.previewUpdates, 3);
    assert.deepEqual(JSON.parse(harness.store.get('library-key')), []);
});
