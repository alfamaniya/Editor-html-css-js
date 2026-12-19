import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

async function setup() {
    const listeners = {};
    const document = {
        addEventListener(type, callback) { listeners[type] = callback; },
        removeEventListener(type) { delete listeners[type]; },
        getElementById(id) { return id === 'menu-one' ? menu : null; }
    };
    const menu = { hidden: true };
    const detailsMenu = { open: false };
    const trigger = {
        expanded: 'false',
        getAttribute(name) { return name === 'aria-controls' ? 'menu-one' : this.expanded; },
        setAttribute(_name, value) { this.expanded = value; }
    };
    const barListeners = {};
    const bar = {
        addEventListener(type, callback) { barListeners[type] = callback; },
        removeEventListener(type) { delete barListeners[type]; },
        querySelectorAll(selector) {
            if (selector === '.app-menu-dropdown') return [menu];
            if (selector === '.app-menu-trigger') return [trigger];
            if (selector === '.workspace-menu-dropdown[open]') return [detailsMenu];
            return [];
        },
        contains(target) { return target === trigger || target === item; }
    };
    const item = { dataset: { menuAction: 'save' } };
    const window = {};
    vm.runInNewContext(
        await readFile(new URL('../../../src/features/workspace/app-menu/app-menu-controller.js', import.meta.url), 'utf8'),
        vm.createContext({ window })
    );
    return { EditorAppMenu: window.EditorAppMenu, document, listeners, bar, barListeners, menu, detailsMenu, trigger, item };
}

test('opens and closes menu triggers with aria state', async () => {
    const ctx = await setup();
    ctx.EditorAppMenu.create({ element: ctx.bar, document: ctx.document, actions: {} });
    ctx.barListeners.click({ target: { closest(selector) { return selector === '.app-menu-trigger' ? ctx.trigger : null; } } });
    assert.equal(ctx.menu.hidden, false);
    assert.equal(ctx.trigger.expanded, 'true');
    ctx.listeners.keydown({ key: 'Escape' });
    assert.equal(ctx.menu.hidden, true);
    assert.equal(ctx.trigger.expanded, 'false');
});

test('dispatches menu actions after closing menus', async () => {
    const ctx = await setup();
    let called = 0;
    ctx.EditorAppMenu.create({ element: ctx.bar, document: ctx.document, actions: { save() { called++; } } });
    ctx.menu.hidden = false;
    ctx.trigger.expanded = 'true';
    ctx.detailsMenu.open = true;
    ctx.barListeners.click({ target: { closest(selector) { return selector === '[data-menu-action]' ? ctx.item : null; } } });
    assert.equal(called, 1);
    assert.equal(ctx.menu.hidden, true);
    assert.equal(ctx.trigger.expanded, 'false');
    assert.equal(ctx.detailsMenu.open, false);
});

test('closes menus when clicking outside and removes listeners on destroy', async () => {
    const ctx = await setup();
    const controller = ctx.EditorAppMenu.create({ element: ctx.bar, document: ctx.document, actions: {} });
    ctx.menu.hidden = false;
    ctx.trigger.expanded = 'true';
    ctx.listeners.click({ target: {} });
    assert.equal(ctx.menu.hidden, true);
    ctx.menu.hidden = false;
    controller.destroy();
    assert.equal(ctx.menu.hidden, true);
    assert.equal(ctx.barListeners.click, undefined);
    assert.equal(ctx.listeners.click, undefined);
});
