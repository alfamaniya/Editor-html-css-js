import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

async function load() {
    const window = {};
    vm.runInNewContext(
        await readFile(new URL('../../../src/features/workspace/layout-controller.js', import.meta.url), 'utf8'),
        vm.createContext({ window })
    );
    return window.EditorLayoutController;
}

function fixture() {
    const listeners = {};
    const styles = {};
    const root = { dataset: {}, style: { setProperty(k, v) { styles[k] = v; } } };
    const divider = {
        classList: { add() {}, remove() {} },
        addEventListener(k, fn) { listeners[k] = fn; },
        removeEventListener(k) { delete listeners[k]; },
        setPointerCapture() {}, releasePointerCapture() {}
    };
    const body = { style: {} };
    const writes = [];
    const events = [];
    const storage = new Map([['font', '15'], ['split', '60']]);
    const window = { matchMedia: () => ({ matches: false }) };
    const document = { body };
    return { listeners, styles, root, divider, body, writes, events, storage, window, document };
}

test('clamps font size, persists and notifies, and syncs active editor', async () => {
    const f = fixture();
    let synced = 0;
    const Layout = await load();
    const controller = Layout.create({
        ...f, container: { getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 200 }) },
        storageGet: key => f.storage.get(key), storageSet: (key, value) => { f.writes.push([key, value]); },
        fontKey: 'font', splitKey: 'split', initialFontSize: 15, initialSplitRatio: 60,
        isAutoSaveEnabled: () => true, getActiveEditor: () => ({ syncScroll() { synced++; } }),
        dispatch: (name, value) => f.events.push([name, value])
    });
    controller.setFontSize(99);
    assert.equal(controller.getFontSize(), 30);
    assert.equal(f.styles['--editor-font'], '30px');
    assert.deepEqual(f.writes[0], ['font', 30]);
    assert.equal(synced, 1);
    assert.equal(f.events[0][0], 'editor-font-size-change');
});

test('clamps split ratio and handles pointer drag with persistence on release', async () => {
    const f = fixture();
    const Layout = await load();
    const controller = Layout.create({
        ...f, container: { getBoundingClientRect: () => ({ left: 10, top: 20, width: 200, height: 400 }) },
        storageGet: key => f.storage.get(key), storageSet: (key, value) => { f.writes.push([key, value]); },
        fontKey: 'font', splitKey: 'split', initialFontSize: 15, initialSplitRatio: 60,
        isAutoSaveEnabled: () => true, getActiveEditor: () => null,
        dispatch: (name, value) => f.events.push([name, value])
    });
    f.listeners.pointerdown({ preventDefault() {}, pointerId: 1 });
    f.listeners.pointermove({ clientX: 110, clientY: 20 });
    assert.equal(controller.getSplitRatio(), 50);
    f.listeners.pointerup({ pointerId: 1 });
    assert.deepEqual(f.writes.at(-1), ['split', 50]);
    assert.deepEqual(f.events.at(-1), ['editor-split-ratio-change', 50]);
});

test('uses stacked layout for vertical split and supports cleanup', async () => {
    const f = fixture();
    f.root.dataset.layout = 'stacked';
    const Layout = await load();
    const controller = Layout.create({
        ...f, container: { getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 200 }) },
        storageGet: () => null, storageSet() {}, fontKey: 'font', splitKey: 'split',
        initialFontSize: 15, initialSplitRatio: 60, isAutoSaveEnabled: () => false,
        getActiveEditor: () => null, dispatch() {}
    });
    assert.equal(controller.isVerticalSplit(), true);
    controller.destroy();
    assert.equal(f.listeners.pointerdown, undefined);
});
