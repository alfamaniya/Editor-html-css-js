import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

async function loadController(options = {}) {
    const listeners = {};
    let timerCallback = null;
    let timerDelay = null;
    const window = {
        addEventListener(type, callback) { (listeners[type] ||= []).push(callback); },
        setTimeout(callback, delay) { timerCallback = callback; timerDelay = delay; return 7; },
        clearTimeout() {}
    };
    const context = vm.createContext({ window });
    const source = await readFile(new URL('../../../src/features/preview/preview-controller.js', import.meta.url), 'utf8');
    vm.runInContext(source, context);
    const outputFrame = { contentWindow: {}, srcdoc: '' };
    const toasts = [];
    let saves = 0;
    const controller = window.EditorPreviewController.create({
        window,
        outputFrame,
        buildDocument: () => '<html>preview</html>',
        getAutoPreviewEnabled: () => options.enabled !== false,
        getDelay: () => options.delay || 150,
        showToast: (message, type) => toasts.push({ message, type }),
        saveCode: () => { saves++; }
    });
    return { controller, outputFrame, listeners, toasts, get saves() { return saves; }, runTimer: () => timerCallback && timerCallback(), get timerDelay() { return timerDelay; } };
}

test('Preview Controller schedules and updates the iframe only when auto-preview is enabled', async () => {
    const enabled = await loadController({ delay: 240 });
    enabled.controller.schedule();
    assert.equal(enabled.timerDelay, 240);
    enabled.runTimer();
    assert.equal(enabled.outputFrame.srcdoc, '<html>preview</html>');

    const disabled = await loadController({ enabled: false });
    disabled.controller.schedule();
    assert.equal(disabled.timerDelay, null);
    disabled.controller.updateNow();
    assert.equal(disabled.outputFrame.srcdoc, '<html>preview</html>');
});

test('Preview Controller accepts only messages from its iframe with the exact schema', async () => {
    const harness = await loadController();
    const receive = harness.listeners.message[0];
    receive({ source: {}, data: { version: 1, type: 'editor:save' } });
    receive({ source: harness.outputFrame.contentWindow, data: { version: 1, type: 'editor:save', extra: true } });
    assert.equal(harness.saves, 0);

    receive({ source: harness.outputFrame.contentWindow, data: { version: 1, type: 'editor:error', message: '  failed  ' } });
    receive({ source: harness.outputFrame.contentWindow, data: { version: 1, type: 'editor:save' } });
    assert.deepEqual(harness.toasts, [{ message: 'JS error: failed', type: 'error' }]);
    assert.equal(harness.saves, 1);
});
