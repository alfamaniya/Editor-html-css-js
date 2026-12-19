import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

async function createStore({ data, saved = null } = {}) {
    const storage = new Map();
    if (saved !== null) storage.set('html-editor-suggestion-manager-v1', JSON.stringify(saved));
    const localStorage = {
        getItem(key) { return storage.has(key) ? storage.get(key) : null; },
        setItem(key, value) { storage.set(key, String(value)); }
    };
    const window = { localStorage };
    vm.runInContext(await readFile(new URL('../../../src/features/suggestions/manager/suggestion-manager-store.js', import.meta.url), 'utf8'),
        vm.createContext({ window, console }));
    let customBanks = [];
    let categoryLabels = {};
    const store = window.EditorSuggestionManagerStore.create({
        data, storage: localStorage, storageKey: 'html-editor-suggestion-manager-v1',
        getCustomBanks: () => customBanks, setCustomBanks: value => { customBanks = value; },
        getCategoryLabels: () => categoryLabels, setCategoryLabels: value => { categoryLabels = value; }
    });
    return { store, storage, getBanks: () => customBanks, getLabels: () => categoryLabels,
        setBanks: value => { customBanks = value; }, setLabels: value => { categoryLabels = value; } };
}

test('loads saved banks and synchronizes active custom words into live suggestion data', async () => {
    const data = { htmlTags: [{ label: 'div', insert: 'div' }], cssProperties: [], jsWords: [], snippets: { html: [] } };
    const saved = {
        version: 1, data: { htmlTags: [{ label: 'div', insert: 'div' }], cssProperties: [], jsWords: [], snippets: { html: [] } },
        customBanks: [{ id: 'bank-a', lang: 'html', name: 'Custom HTML', target: 'htmlTags', words: [
            { id: 'word-a', label: 'Custom tag', insert: '<custom>', active: true },
            { id: 'word-b', label: 'Disabled', insert: '<off>', active: false }
        ] }], categoryLabels: { htmlTags: 'Tags' }
    };
    const { store, getBanks, getLabels } = await createStore({ data, saved });
    const baseline = store.loadSaved();
    assert.equal(getBanks().length, 1);
    assert.equal(getLabels().htmlTags, 'Tags');
    assert.equal(data.htmlTags.length, 2);
    assert.equal(data.htmlTags[1].__suggestionManagerBankId, 'bank-a');
    assert.equal(JSON.stringify(store.getSnapshot()).includes('__suggestionManagerBankId'), false);
    assert.equal(typeof baseline, 'string');
});

test('validates bank targets and safely creates supported nested target lists', async () => {
    const data = { htmlTags: [], cssProperties: [], jsWords: [], snippets: {} };
    const { store } = await createStore({ data });
    assert.equal(store.isSafeBankTarget('htmlAttrsByTag.div', 'html'), true);
    assert.equal(store.isSafeBankTarget('cssValues.color', 'css'), true);
    assert.equal(store.isSafeBankTarget('jsMembers.Array', 'js'), true);
    assert.equal(store.isSafeBankTarget('__proto__', 'js'), false);
    assert.equal(store.isSafeBankTarget('cssValues.constructor', 'css'), false);
    assert.ok(Array.isArray(store.targetList('snippets.html', 'html')));
    assert.ok(Array.isArray(store.targetList('cssValues.color', 'css')));
});

test('lists and updates language-specific nested suggestion categories', async () => {
    const data = { htmlTags: [], cssProperties: [], jsWords: [], snippets: { html: [] }, cssValues: {} };
    const { store } = await createStore({ data });
    store.setList('snippets.html', [{ label: 'Example' }]);
    store.setList('cssValues.color', [{ label: 'red' }]);
    assert.equal(store.listForKey('snippets.html')[0].label, 'Example');
    assert.equal(store.listForKey('cssValues.color')[0].label, 'red');
    assert.equal(JSON.stringify(store.arraysFor('html').map(x => x.key)), JSON.stringify(['htmlTags', 'snippets.html']));
});

test('normalizes missing and duplicate custom bank and word identifiers', async () => {
    const data = { htmlTags: [], cssProperties: [], jsWords: [] };
    const { store, getBanks } = await createStore({ data, saved: {
        version: 1, data, customBanks: [
            { id: 'same', lang: 'html', name: 'A', words: [{ id: 'word', label: 'A', insert: 'a' }, { id: 'word', label: 'B', insert: 'b' }] },
            { id: 'same', lang: 'html', name: 'B', words: [{ label: 'C', insert: 'c' }] }
        ], categoryLabels: {}
    }});
    store.loadSaved();
    const banks = getBanks();
    assert.notEqual(banks[0].id, banks[1].id);
    assert.notEqual(banks[0].words[0].id, banks[0].words[1].id);
    assert.ok(banks[1].words[0].id);
});


test('persists and restores the complete manager baseline', async () => {
    const data = { htmlTags: [{ label: 'original' }], cssProperties: [], jsWords: [] };
    const { store, getBanks, getLabels, setBanks, setLabels } = await createStore({ data });
    setBanks([{ id: 'bank-1', lang: 'html', name: 'Original bank', words: [] }]);
    setLabels({ htmlTags: 'Original label' });
    const baseline = store.save();
    data.htmlTags.push({ label: 'temporary' });
    setBanks([]);
    setLabels({});
    store.restoreBaseline(baseline);
    assert.equal(data.htmlTags.length, 1);
    assert.equal(data.htmlTags[0].label, 'original');
    assert.equal(getBanks()[0].name, 'Original bank');
    assert.equal(getLabels().htmlTags, 'Original label');
});
