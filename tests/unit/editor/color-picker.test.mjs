import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

function createElement(tagName) {
    const children = new Map();
    const element = {
        tagName, style: {}, hidden: false, value: 'hex', listeners: {},
        addEventListener(type, callback) { (this.listeners[type] ||= []).push(callback); },
        removeEventListener() {},
        querySelector(selector) {
            if (!children.has(selector)) children.set(selector, createElement(selector));
            return children.get(selector);
        },
        getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
        setPointerCapture() {},
        remove() {},
        contains() { return false; }
    };
    return element;
}

function createHarness() {
    const documentListeners = {};
    const document = {
        body: { appendChild() {} },
        createElement: (tagName) => createElement(tagName),
        addEventListener(type, callback) { (documentListeners[type] ||= []).push(callback); },
        createRange() { return {}; },
        createTreeWalker() { return { nextNode: () => false }; }
    };
    const windowListeners = {};
    const window = {
        document,
        innerWidth: 1024,
        innerHeight: 768,
        NodeFilter: { SHOW_TEXT: 4 },
        getComputedStyle: () => ({ color: 'rgb(0, 0, 0)' }),
        addEventListener(type, callback) { (windowListeners[type] ||= []).push(callback); },
        setTimeout: () => 1,
        clearTimeout() {}
    };
    return { context: vm.createContext({ window, document }), document, window, documentListeners, windowListeners };
}

async function loadPicker(harness) {
    const source = await readFile(new URL('../../../src/features/editor/color-picker.js', import.meta.url), 'utf8');
    vm.runInContext(source, harness.context);
    return harness.window.EditorColorPicker.create({
        document: harness.document,
        window: harness.window,
        getComputedStyle: harness.window.getComputedStyle,
        NodeFilter: harness.window.NodeFilter,
        insertText: () => {},
        closeIntelliSense: () => {}
    });
}

test('Color Picker exposes its existing API and registers global dismissal handlers', async () => {
    const harness = createHarness();
    const picker = await loadPicker(harness);

    assert.equal(typeof picker.onInput, 'function');
    assert.equal(typeof picker.onSelection, 'function');
    assert.equal(typeof picker.close, 'function');
    assert.equal(typeof picker.closeIfOpen, 'function');
    assert.equal(harness.documentListeners.pointerdown.length, 1);
    assert.equal(harness.documentListeners.keydown.length, 1);
    assert.equal(harness.windowListeners.resize.length, 1);

    picker.close();
    picker.closeIfOpen();
});
