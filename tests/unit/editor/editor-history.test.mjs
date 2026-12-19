import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

async function loadHistory() {
    const window = {};
    vm.runInNewContext(
        await readFile(new URL('../../../src/features/editor/editor-history.js', import.meta.url), 'utf8'),
        vm.createContext({ window })
    );
    return window.EditorHistory;
}

test('undo and redo use native textarea commands and refresh editor state', async () => {
    const commands = [];
    const timers = [];
    const calls = [];
    const editor = {
        ta: { focus() { calls.push('focus'); } },
        refresh() { calls.push('refresh'); }
    };
    const History = await loadHistory();
    const history = History.create({
        document: { execCommand(command) { commands.push(command); } },
        Event,
        setTimeout(callback, delay) { timers.push({ callback, delay }); },
        getActiveTab: () => 'html',
        editors: { html: editor },
        setDirty(value) { calls.push(['dirty', value]); },
        schedulePreview() { calls.push('preview'); }
    });

    history.undo();
    history.redo();
    assert.deepEqual(commands, ['undo', 'redo']);
    assert.deepEqual(timers.map(timer => timer.delay), [0, 0]);
    timers.forEach(timer => timer.callback());
    assert.deepEqual(calls, [
        'focus', 'focus',
        'refresh', ['dirty', true], 'preview',
        'refresh', ['dirty', true], 'preview'
    ]);
});

test('insertText uses the native command when available', async () => {
    const calls = [];
    const History = await loadHistory();
    const history = History.create({
        document: { execCommand(command, _ui, text) { calls.push([command, text]); return true; } },
        Event,
        setTimeout,
        getActiveTab: () => 'html',
        editors: {},
        setDirty() {},
        schedulePreview() {}
    });
    const textarea = { focus() { calls.push(['focus']); } };
    history.insertText(textarea, 'hello');
    assert.deepEqual(calls, [['focus'], ['insertText', 'hello']]);
});

test('insertText falls back to range replacement and dispatches input', async () => {
    const calls = [];
    const History = await loadHistory();
    const history = History.create({
        document: { execCommand() { return false; } },
        Event,
        setTimeout,
        getActiveTab: () => 'html',
        editors: {},
        setDirty() {},
        schedulePreview() {}
    });
    const textarea = {
        selectionStart: 2,
        selectionEnd: 4,
        focus() { calls.push('focus'); },
        setRangeText(text, start, end, mode) { calls.push(['range', text, start, end, mode]); },
        dispatchEvent(event) { calls.push(['event', event.type, event.bubbles]); }
    };
    history.insertText(textarea, 'XY');
    assert.deepEqual(calls, [
        'focus',
        ['range', 'XY', 2, 4, 'end'],
        ['event', 'input', true]
    ]);
});

test('history commands safely ignore a missing active editor', async () => {
    const History = await loadHistory();
    const history = History.create({
        document: { execCommand() { throw new Error('must not run'); } },
        Event,
        setTimeout() { throw new Error('must not schedule'); },
        getActiveTab: () => 'css',
        editors: {},
        setDirty() {},
        schedulePreview() {}
    });
    assert.doesNotThrow(() => history.undo());
    assert.doesNotThrow(() => history.redo());
});
