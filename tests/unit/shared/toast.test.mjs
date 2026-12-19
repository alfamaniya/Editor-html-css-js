import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

async function createToast() {
    const listeners = new Map();
    const timers = [];
    const cleared = [];
    const toast = {
        children: [],
        className: 'toast',
        replaceChildren() { this.children = []; },
        appendChild(child) { this.children.push(child); }
    };
    const document = {
        createElement(tag) {
            return {
                tagName: tag.toUpperCase(),
                addEventListener(name, callback, options) {
                    listeners.set(this, { name, callback, options });
                }
            };
        }
    };
    const window = {};
    vm.runInNewContext(
        await readFile(new URL('../../../src/shared/ui/toast.js', import.meta.url), 'utf8'),
        vm.createContext({ window })
    );
    const api = window.EditorToast.create({
        element: toast,
        document,
        setTimeout(callback, delay) { timers.push({ callback, delay }); return timers.length; },
        clearTimeout(id) { cleared.push(id); }
    });
    return { api, toast, listeners, timers, cleared };
}

test('renders a toast message and clears its visual state after the normal timeout', async () => {
    const { api, toast, timers } = await createToast();
    assert.equal(api.show('Saved', 'success'), true);
    assert.equal(toast.children[0].textContent, 'Saved');
    assert.equal(toast.className, 'toast show success');
    assert.equal(timers[0].delay, 2500);
    timers[0].callback();
    assert.equal(toast.className, 'toast success');
});

test('runs an action once and gives actionable toasts a longer timeout', async () => {
    const { api, toast, listeners, timers, cleared } = await createToast();
    let calls = 0;
    api.show('Deleted', 'info', 'Undo', () => { calls++; });
    assert.equal(timers[0].delay, 6000);
    const action = toast.children[1];
    assert.equal(action.textContent, 'Undo');
    listeners.get(action).callback();
    assert.equal(calls, 1);
    assert.equal(toast.className, 'toast');
    assert.deepEqual(cleared, [null, 1]);
});

test('does not render when the toast host is unavailable', async () => {
    const window = {};
    vm.runInNewContext(
        await readFile(new URL('../../../src/shared/ui/toast.js', import.meta.url), 'utf8'),
        vm.createContext({ window })
    );
    const api = window.EditorToast.create({ element: null, document: {}, setTimeout: () => 1, clearTimeout: () => {} });
    assert.equal(api.show('Ignored', 'info'), false);
});
