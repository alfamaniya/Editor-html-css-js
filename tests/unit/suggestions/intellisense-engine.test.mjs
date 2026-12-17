import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

function createElement(tagName) {
    return {
        tagName,
        style: {},
        hidden: false,
        listeners: {},
        classList: { toggle() {} },
        addEventListener(type, callback) { (this.listeners[type] ||= []).push(callback); },
        getContext() { return { measureText: () => ({ width: 8 }) }; },
        querySelectorAll() { return []; },
        querySelector() { return null; },
        appendChild() {},
        contains() { return false; }
    };
}

function createHarness() {
    const documentListeners = {};
    const document = {
        activeElement: null,
        body: { appendChild() {} },
        createElement: (tagName) => createElement(tagName),
        addEventListener(type, callback) { (documentListeners[type] ||= []).push(callback); }
    };
    const windowListeners = {};
    const window = {
        document,
        innerWidth: 1024,
        innerHeight: 768,
        getComputedStyle: () => ({ fontSize: '14px', fontFamily: 'monospace' }),
        addEventListener(type, callback) { (windowListeners[type] ||= []).push(callback); },
        setTimeout,
        clearTimeout,
        EDITOR_INTELLISENSE_DATA: {}
    };
    const context = vm.createContext({ window, document });
    return { context, documentListeners, windowListeners, document, window };
}

async function loadEngine(harness) {
    const source = await readFile(new URL('../../../src/features/suggestions/intellisense-engine.js', import.meta.url), 'utf8');
    vm.runInContext(source, harness.context);
    return harness.window.EditorIntelliSenseEngine.create({
        document: harness.document,
        window: harness.window,
        getComputedStyle: harness.window.getComputedStyle,
        escapeHtml: (value) => String(value),
        insertText: () => {},
        languages: ['html', 'css', 'js'],
        editors: {}
    });
}

test('IntelliSense engine exposes the existing editor API and initializes its listeners', async () => {
    const harness = createHarness();
    const engine = await loadEngine(harness);

    assert.equal(typeof engine.onInput, 'function');
    assert.equal(typeof engine.onKeyDown, 'function');
    assert.equal(typeof engine.hide, 'function');
    assert.equal(engine.isOpen(), false);
    assert.equal(engine.onKeyDown({ key: 'ArrowDown', preventDefault() {} }), false);
    assert.equal(harness.documentListeners.pointerdown.length, 1);
    assert.equal(harness.windowListeners.resize.length, 1);

    engine.hide();
    assert.equal(engine.isOpen(), false);
});
