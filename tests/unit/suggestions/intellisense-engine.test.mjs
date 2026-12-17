import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

function createElement(tagName) {
    const suggestionNodes = [0, 1].map(() => ({
        classList: { selected: false, toggle(name, selected) { this.selected = selected; } },
        scrollIntoView() {}
    }));
    let html = '';
    return {
        tagName,
        style: {},
        hidden: false,
        listeners: {},
        className: '',
        offsetWidth: 220,
        offsetHeight: 80,
        addEventListener(type, callback) { (this.listeners[type] ||= []).push(callback); },
        getContext() { return { measureText: () => ({ width: 8 }) }; },
        querySelectorAll(selector) { return selector === '.intellisense-item' ? suggestionNodes : []; },
        querySelector(selector) {
            return selector === '.intellisense-item.selected'
                ? suggestionNodes.find((node) => node.classList.selected) || null : null;
        },
        appendChild() {},
        contains() { return false; },
        get innerHTML() { return html; },
        set innerHTML(value) { html = value; }
    };
}

function createHarness(data) {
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
        getComputedStyle: () => ({
            fontSize: '14px', fontFamily: 'monospace', lineHeight: '21px',
            paddingLeft: '0px', paddingTop: '0px'
        }),
        addEventListener(type, callback) { (windowListeners[type] ||= []).push(callback); },
        setTimeout: () => 1,
        clearTimeout() {},
        EDITOR_INTELLISENSE_DATA: data
    };
    const context = vm.createContext({ window, document });
    return { context, documentListeners, windowListeners, document, window };
}

function createTextArea(value, document) {
    return {
        value,
        selectionStart: value.length,
        selectionEnd: value.length,
        scrollLeft: 0,
        scrollTop: 0,
        getBoundingClientRect: () => ({ left: 10, top: 10, width: 300, height: 120 }),
        focus() { document.activeElement = this; },
        setSelectionRange(start, end) { this.selectionStart = start; this.selectionEnd = end; }
    };
}

async function loadEngine(harness, editors, insertText) {
    const source = await readFile(new URL('../../../src/features/suggestions/intellisense-engine.js', import.meta.url), 'utf8');
    vm.runInContext(source, harness.context);
    return harness.window.EditorIntelliSenseEngine.create({
        document: harness.document,
        window: harness.window,
        getComputedStyle: harness.window.getComputedStyle,
        escapeHtml: (value) => String(value),
        insertText,
        languages: ['html', 'css', 'js'],
        editors
    });
}

test('IntelliSense engine exposes its existing API and initializes listeners', async () => {
    const harness = createHarness({});
    const engine = await loadEngine(harness, {}, () => {});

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

test('IntelliSense preserves HTML, CSS, and JavaScript suggestion acceptance', async (t) => {
    const scenarios = [
        { lang: 'html', value: '<di', data: { htmlTags: ['div', 'dialog'] }, expected: 'dialog' },
        { lang: 'css', value: '.box {\n  col', data: { cssProperties: ['color', 'column-gap'] }, expected: 'column-gap' },
        { lang: 'js', value: 'con', data: { jsWords: ['console', 'const'] }, expected: 'const' }
    ];

    for (const scenario of scenarios) {
        await t.test(scenario.lang, async () => {
            const harness = createHarness(scenario.data);
            const ta = createTextArea(scenario.value, harness.document);
            const inserted = [];
            const editors = { [scenario.lang]: { ta } };
            const engine = await loadEngine(harness, editors, (_target, value) => inserted.push(value));

            engine.onInput(ta, scenario.lang, { isComposing: false });
            assert.equal(engine.isOpen(), true, 'matching suggestions should open');
            assert.equal(engine.onKeyDown({ key: 'ArrowDown', preventDefault() {} }), true);
            assert.equal(engine.onKeyDown({ key: 'Enter', preventDefault() {} }), true);
            assert.deepEqual(inserted, [scenario.expected]);
            assert.equal(engine.isOpen(), false, 'accepting a suggestion should close the list');
        });
    }
});
