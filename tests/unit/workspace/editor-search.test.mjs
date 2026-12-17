import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

function createElement() {
    return {
        value: '', textContent: '', innerHTML: '', hidden: false, listeners: {},
        classList: { toggle() {} },
        addEventListener(type, callback) { (this.listeners[type] ||= []).push(callback); },
        querySelectorAll() { return []; },
        querySelector() { return null; },
        focus() { this.focused = true; },
        select() { this.selected = true; }
    };
}

async function loadSearch() {
    const elements = Object.fromEntries([
        'searchInput', 'searchCount', 'searchResults', 'searchPrev', 'searchNext', 'searchClear'
    ].map((id) => [id, createElement()]));
    const document = { getElementById: (id) => elements[id] };
    let scheduled = null;
    const window = {
        document,
        NodeFilter: { SHOW_TEXT: 4 },
        setTimeout(callback) { scheduled = callback; return 1; },
        clearTimeout() {}
    };
    const context = vm.createContext({ window, document });
    const source = await readFile(new URL('../../../src/features/workspace/search/editor-search.js', import.meta.url), 'utf8');
    vm.runInContext(source, context);
    const editor = {
        ta: { value: 'Alpha beta alpha\\nalpha', focus() { this.focused = true; } },
        refresh() {},
        scrollToPosition() {}
    };
    const search = window.EditorSearch.create({
        document,
        NodeFilter: window.NodeFilter,
        languages: ['html', 'css', 'js'],
        editors: { js: editor },
        getActiveTab: () => 'js',
        setTimeout: (callback) => { scheduled = callback; return 1; },
        clearTimeout() {}
    });
    return { search, elements, editor, runScheduled: () => scheduled && scheduled() };
}

test('Editor Search counts matches, renders result lines, and clears the query', async () => {
    const { search, elements, editor, runScheduled } = await loadSearch();
    elements.searchInput.value = 'alpha';
    elements.searchInput.listeners.input[0]();
    runScheduled();

    assert.equal(elements.searchCount.textContent, 3);
    assert.equal(elements.searchResults.hidden, false);
    assert.match(elements.searchResults.innerHTML, /data-idx=/);
    assert.equal(search.getQuery(), 'alpha');

    elements.searchClear.listeners.click[0]();
    assert.equal(search.getQuery(), '');
    assert.equal(elements.searchResults.hidden, true);
    assert.equal(editor.ta.focused, true);
});
