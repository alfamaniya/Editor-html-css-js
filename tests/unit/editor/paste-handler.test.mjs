import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

class FakeEvent {
    constructor(type, options) { this.type = type; this.bubbles = !!(options && options.bubbles); }
}

function createEditor(lang, value, start = value.length, end = start, failDispatch = false) {
    const ta = {
        value, selectionStart: start, selectionEnd: end, dispatched: [],
        setRangeText(text, from, to, mode) {
            this.value = this.value.slice(0, from) + text + this.value.slice(to);
            const caret = from + text.length;
            this.selectionStart = this.selectionEnd = mode === 'end' ? caret : from;
        },
        setSelectionRange(from, to) { this.selectionStart = from; this.selectionEnd = to; },
        dispatchEvent(event) { this.dispatched.push(event.type); if (failDispatch) throw new Error('simulated input failure'); return true; }
    };
    return { lang, ta, refresh() { this.refreshed = true; } };
}

async function loadPasteHandler(editors, toasts) {
    const window = { Event: FakeEvent };
    const context = vm.createContext({ window });
    const markupSource = await readFile(new URL('../../../src/shared/html/markup-tools.js', import.meta.url), 'utf8');
    const pasteSource = await readFile(new URL('../../../src/features/editor/paste-handler.js', import.meta.url), 'utf8');
    vm.runInContext(markupSource, context);
    vm.runInContext(pasteSource, context);
    const files = Object.fromEntries(['html', 'css', 'js'].map((lang) => [lang, { content: '' }]));
    const handler = window.EditorPasteHandler.create({
        editors,
        markupTools: window.EditorMarkupTools,
        projectPort: {
            getSnapshot: () => ({ files: Object.values(files).map((file) => ({ ...file })) }),
            getFileForLang: (lang) => ({ id: lang }),
            updateFileContent: (id, content) => { files[id].content = content; return true; },
            requestSave: () => true
        },
        showToast: (message, type) => toasts.push({ message, type }),
        Event: FakeEvent
    });
    return { handler, files };
}

test('Paste Handler extracts trailing CSS and JavaScript and updates all editors once', async () => {
    const editors = {
        html: createEditor('html', '<p>existing</p>'),
        css: createEditor('css', '.old { color: blue; }'),
        js: createEditor('js', 'console.log("old");')
    };
    const toasts = [];
    const { handler } = await loadPasteHandler(editors, toasts);
    const html = '<div class="new">Hello</div><style>.new { color: red; }</style>' +
        '<script>console.log("new");</script>';
    let prevented = false;
    handler.handleHtmlEditorPaste({
        clipboardData: { getData: (type) => type === 'text/html' ? html : '' },
        preventDefault() { prevented = true; }
    });

    assert.equal(prevented, true);
    assert.equal(editors.html.ta.value, '<p>existing</p><div class="new">Hello</div>');
    assert.match(editors.css.ta.value, /\.old/);
    assert.match(editors.css.ta.value, /\.new/);
    assert.match(editors.js.ta.value, /old/);
    assert.match(editors.js.ta.value, /new/);
    assert.deepEqual(editors.html.ta.dispatched, ['input']);
    assert.deepEqual(editors.css.ta.dispatched, ['input']);
    assert.deepEqual(editors.js.ta.dispatched, ['input']);
    assert.equal(toasts.at(-1).type, 'success');
});

test('Paste Handler leaves scripts in head and ignores unsupported script attributes', async () => {
    const editors = {
        html: createEditor('html', ''), css: createEditor('css', ''), js: createEditor('js', '')
    };
    const toasts = [];
    const { handler } = await loadPasteHandler(editors, toasts);
    const result = handler.extractPasteAssets('<html><head><style>.x{}</style>' +
        '<script src="app.js"></script><script>run()</script></head><body><p>x</p></body></html>');

    assert.ok(result);
    assert.deepEqual(Array.from(result.css), ['.x{}']);
    assert.deepEqual(Array.from(result.js), []);
    assert.match(result.html, /<script src="app.js"><\/script>/);
    assert.match(result.html, /<script>run\(\)<\/script>/);
});


test('Paste Handler rolls back every editor and project snapshot when an input event fails', async () => {
    const editors = {
        html: createEditor('html', '<p>before</p>'),
        css: createEditor('css', '.before { color: blue; }', undefined, undefined, true),
        js: createEditor('js', 'console.log("before");')
    };
    const toasts = [];
    const { handler, files } = await loadPasteHandler(editors, toasts);
    const html = '<div>new</div><style>.new{color:red}</style>';
    let prevented = false;
    handler.handleHtmlEditorPaste({
        clipboardData: { getData: (type) => type === 'text/html' ? html : '' },
        preventDefault() { prevented = true; }
    });

    assert.equal(prevented, true);
    assert.equal(editors.html.ta.value, '<p>before</p>');
    assert.equal(editors.css.ta.value, '.before { color: blue; }');
    assert.equal(editors.js.ta.value, 'console.log("before");');
    assert.ok(editors.html.refreshed && editors.css.refreshed && editors.js.refreshed);
    assert.equal(files.html.content, '<p>before</p>');
    assert.equal(files.css.content, '.before { color: blue; }');
    assert.equal(files.js.content, 'console.log("before");');
    assert.equal(toasts.at(-1).type, 'error');
});
