import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

async function setup() {
    const listeners = {};
    const document = {
        addEventListener(type, callback) { listeners[type] = callback; },
        removeEventListener(type) { delete listeners[type]; }
    };
    const detailsMenu = { open: false };
    const item = { dataset: { menuAction: 'save' } };
    const barListeners = {};
    const bar = {
        addEventListener(type, callback) { barListeners[type] = callback; },
        removeEventListener(type) { delete barListeners[type]; },
        querySelectorAll(selector) {
            return selector === '.workspace-menu-dropdown[open]' && detailsMenu.open ? [detailsMenu] : [];
        },
        contains(target) { return target === item; }
    };
    const window = {};
    vm.runInNewContext(
        await readFile(new URL('../../../src/features/workspace/app-menu/app-menu-controller.js', import.meta.url), 'utf8'),
        vm.createContext({ window })
    );
    return { EditorAppMenu: window.EditorAppMenu, document, listeners, bar, barListeners, detailsMenu, item };
}

test('closes native workspace dropdowns on Escape', async () => {
    const ctx = await setup();
    ctx.EditorAppMenu.create({ element: ctx.bar, document: ctx.document, actions: {} });
    ctx.detailsMenu.open = true;
    ctx.listeners.keydown({ key: 'Escape' });
    assert.equal(ctx.detailsMenu.open, false);
});

test('dispatches menu actions after closing native dropdowns', async () => {
    const ctx = await setup();
    let called = 0;
    ctx.EditorAppMenu.create({ element: ctx.bar, document: ctx.document, actions: { save() { called++; } } });
    ctx.detailsMenu.open = true;
    ctx.barListeners.click({ target: { closest(selector) { return selector === '[data-menu-action]' ? ctx.item : null; } } });
    assert.equal(called, 1);
    assert.equal(ctx.detailsMenu.open, false);
});

test('closes dropdowns outside the menu and removes listeners on destroy', async () => {
    const ctx = await setup();
    const controller = ctx.EditorAppMenu.create({ element: ctx.bar, document: ctx.document, actions: {} });
    ctx.detailsMenu.open = true;
    ctx.listeners.click({ target: {} });
    assert.equal(ctx.detailsMenu.open, false);
    ctx.detailsMenu.open = true;
    controller.destroy();
    assert.equal(ctx.detailsMenu.open, false);
    assert.equal(ctx.barListeners.click, undefined);
    assert.equal(ctx.listeners.click, undefined);
});
