import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

function target() {
    const listeners = {};
    const attrs = {};
    const classes = new Set();
    return {
        listeners, attrs, classes, hidden: false, title: '', offsetWidth: 1,
        classList: {
            add: name => classes.add(name), remove: name => classes.delete(name),
            toggle: (name, value) => value ? classes.add(name) : classes.delete(name),
            contains: name => classes.has(name)
        },
        addEventListener(type, callback) { (listeners[type] ||= []).push(callback); },
        removeEventListener(type, callback) { listeners[type] = (listeners[type] || []).filter(fn => fn !== callback); },
        setAttribute(name, value) { attrs[name] = String(value); },
        getAttribute(name) { return attrs[name] ?? null; },
        removeAttribute(name) { delete attrs[name]; },
        focus() { this.focused = true; },
        querySelectorAll() { return this.focusables || []; },
        contains(element) { return element === this || (this.focusables || []).includes(element); },
        dispatch(type, event = {}) { (listeners[type] || []).forEach(fn => fn(event)); }
    };
}

async function createDrawer() {
    const openButton = target(), closeButton = target(), panel = target(), backdrop = target(), body = target();
    const documentListeners = {};
    const document = {
        listeners: documentListeners,
        body, activeElement: null,
        addEventListener(type, callback) { (documentListeners[type] ||= []).push(callback); },
        removeEventListener(type, callback) { documentListeners[type] = (documentListeners[type] || []).filter(fn => fn !== callback); },
        dispatchEvent(event) { (documentListeners[event.type] || []).forEach(fn => fn(event)); }
    };
    const window = {
        document, CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init.detail; } },
        matchMedia: () => ({ matches: false }), setTimeout: callback => { callback(); return 1; }
    };
    const context = vm.createContext({ window });
    vm.runInContext(await readFile(new URL('../../../src/features/workspace/drawers/drawer-controller.js', import.meta.url), 'utf8'), context);
    const controller = window.EditorDrawerController.create({
        window, document, openButton, closeButton, panel, backdrop,
        panelClass: 'panel-open', bodyClass: 'body-open', eventValue: 'file-manager',
        openLabel: 'Open', closeLabel: 'Close'
    });
    return { controller, openButton, closeButton, panel, backdrop, body, document };
}

test('opens and closes the drawer with accessible state and focus restoration', async () => {
    const ui = await createDrawer();
    ui.openButton.dispatch('click');
    assert.equal(ui.controller.isOpen(), true);
    assert.equal(ui.panel.getAttribute('aria-modal'), 'true');
    assert.equal(ui.openButton.getAttribute('aria-expanded'), 'true');
    assert.equal(ui.closeButton.focused, true);
    ui.closeButton.dispatch('click');
    assert.equal(ui.controller.isOpen(), false);
    assert.equal(ui.panel.getAttribute('aria-hidden'), 'true');
    assert.equal(ui.openButton.focused, true);
    assert.equal(ui.backdrop.hidden, true);
});

test('closes when another workspace drawer opens or Escape is pressed', async () => {
    const ui = await createDrawer();
    ui.controller.setOpen(true);
    ui.document.dispatchEvent({ type: 'workspace-drawer-open', detail: 'other-drawer' });
    assert.equal(ui.controller.isOpen(), false);
    ui.controller.setOpen(true);
    let prevented = false;
    ui.document.dispatchEvent({ type: 'keydown', key: 'Escape', preventDefault() { prevented = true; } });
    assert.equal(prevented, true);
    assert.equal(ui.controller.isOpen(), false);
});

test('traps keyboard focus at the drawer boundaries and removes listeners on destroy', async () => {
    const ui = await createDrawer();
    const first = target(), last = target();
    first.getClientRects = () => [1]; last.getClientRects = () => [1];
    ui.panel.focusables = [first, last];
    ui.controller.setOpen(true);
    ui.document.activeElement = last;
    let prevented = false;
    ui.document.dispatchEvent({ type: 'keydown', key: 'Tab', shiftKey: false, preventDefault() { prevented = true; } });
    assert.equal(prevented, true);
    assert.equal(first.focused, true);
    ui.controller.destroy();
    assert.equal(ui.controller.isOpen(), false);
    assert.equal((ui.document.listeners['keydown'] || []).length, 0);
});
