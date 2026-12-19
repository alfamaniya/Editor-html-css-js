import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

async function setup() {
    let handler;
    let removed = false;
    const document = {
        addEventListener(type, callback, capture) {
            assert.equal(type, 'keydown');
            assert.equal(capture, true);
            handler = callback;
        },
        removeEventListener(type, callback, capture) {
            removed = type === 'keydown' && callback === handler && capture === true;
        }
    };
    const window = {};
    vm.runInNewContext(
        await readFile(new URL('../../../src/features/workspace/keyboard-shortcuts.js', import.meta.url), 'utf8'),
        vm.createContext({ window })
    );
    const calls = [];
    const modal = { hidden: true };
    const controller = window.EditorKeyboardShortcuts.create({
        document,
        nameModal: modal,
        getActiveTab: () => 'html',
        actions: {
            closeNameModal() { calls.push('close-modal'); },
            saveAs() { calls.push('save-as'); },
            save() { calls.push('save'); },
            find() { calls.push('find'); },
            undo() { calls.push('undo'); },
            redo() { calls.push('redo'); }
        }
    });
    return { handler, calls, modal, controller, get removed() { return removed; } };
}

function key(handler, key, extra = {}) {
    let prevented = false;
    handler({
        key, ctrlKey: true, metaKey: false, altKey: false, shiftKey: false,
        target: { tagName: 'DIV' },
        preventDefault() { prevented = true; },
        ...extra
    });
    return prevented;
}

test('routes save, save-as and find shortcuts', async () => {
    const ctx = await setup();
    assert.equal(key(ctx.handler, 's'), true);
    assert.equal(key(ctx.handler, 's', { shiftKey: true }), true);
    assert.equal(key(ctx.handler, 'f'), true);
    assert.deepEqual(ctx.calls, ['save', 'save-as', 'find']);
});

test('preserves undo/redo shortcuts and ignores editor inputs', async () => {
    const ctx = await setup();
    assert.equal(key(ctx.handler, 'z'), true);
    assert.equal(key(ctx.handler, 'y'), true);
    assert.equal(key(ctx.handler, 'z', { shiftKey: true }), true);
    assert.equal(key(ctx.handler, 'z', { target: { tagName: 'TEXTAREA' } }), false);
    assert.deepEqual(ctx.calls, ['undo', 'redo', 'redo']);
});

test('closes naming modal on Escape and removes listener on destroy', async () => {
    const ctx = await setup();
    ctx.modal.hidden = false;
    assert.equal(key(ctx.handler, 'Escape', { ctrlKey: false }), true);
    assert.deepEqual(ctx.calls, ['close-modal']);
    ctx.controller.destroy();
    assert.equal(ctx.removed, true);
});

test('does not run editor history shortcuts in libraries tab', async () => {
    const ctx = await setup();
    // The active tab is supplied by the host; this test uses a dedicated instance.
    const window = {};
    vm.runInNewContext(
        await readFile(new URL('../../../src/features/workspace/keyboard-shortcuts.js', import.meta.url), 'utf8'),
        vm.createContext({ window })
    );
    const calls = [];
    const document = { addEventListener(_type, fn) { this.handler = fn; }, removeEventListener() {} };
    window.EditorKeyboardShortcuts.create({
        document, nameModal: { hidden: true }, getActiveTab: () => 'libs',
        actions: { undo() { calls.push('undo'); }, redo() { calls.push('redo'); } }
    });
    key(document.handler, 'z');
    assert.deepEqual(calls, []);
});
