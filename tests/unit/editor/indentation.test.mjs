import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

async function loadIndentation() {
    const context = vm.createContext({ window: {} });
    const source = await readFile(new URL('../../../src/features/editor/indentation.js', import.meta.url), 'utf8');
    vm.runInContext(source, context);
    const insertText = (ta, text) => {
        const start = ta.selectionStart;
        const end = ta.selectionEnd;
        ta.value = ta.value.slice(0, start) + text + ta.value.slice(end);
        const caret = start + text.length;
        ta.setSelectionRange(caret, caret);
    };
    return context.window.EditorIndentation.create({ insertText });
}

function createTextArea(value, start, end = start) {
    return {
        value, selectionStart: start, selectionEnd: end,
        setSelectionRange(a, b) { this.selectionStart = a; this.selectionEnd = b; }
    };
}

test('indentSelection indents and outdents every selected line while preserving selection', async () => {
    const indentation = await loadIndentation();
    const indented = createTextArea('one\\ntwo', 0, 7);
    indentation.indentSelection(indented, false);
    assert.equal(indented.value, '    one\\n    two');
    assert.equal(indented.selectionStart, 0);
    assert.equal(indented.selectionEnd, 15);

    const outdented = createTextArea('    one\\n\\ttwo', 0, 12);
    indentation.indentSelection(outdented, true);
    assert.equal(outdented.value, 'one\\ntwo');
});

test('handleEnter creates paired inner lines for braces and HTML tags', async () => {
    const indentation = await loadIndentation();
    const css = createTextArea('{}', 1);
    let prevented = false;
    indentation.handleEnter({ preventDefault() { prevented = true; } }, css, 'css');
    assert.equal(prevented, true);
    assert.equal(css.value, '{\\n    \\n}');
    assert.equal(css.selectionStart, 6);

    const html = createTextArea('<div></div>', 5);
    indentation.handleEnter({ preventDefault() {} }, html, 'html');
    assert.equal(html.value, '<div>\\n    \\n</div>');
    assert.equal(html.selectionStart, 10);
});
