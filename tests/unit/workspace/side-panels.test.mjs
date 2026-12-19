import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
function button() {
    const listeners = {}, attrs = {}, classes = new Set();
    return {
        listeners, attrs, classes, clicks: 0,
        classList: {
            toggle(name, value) { if (value) classes.add(name); else classes.delete(name); },
            contains(name) { return classes.has(name); }
        },
        addEventListener(type, fn) { (listeners[type] ||= []).push(fn); },
        removeEventListener(type, fn) { listeners[type] = (listeners[type] || []).filter(item => item !== fn); },
        setAttribute(name, value) { attrs[name] = String(value); },
        getAttribute(name) { return attrs[name] ?? null; },
        click() { this.clicks++; },
        dispatch(type, event = {}) { (listeners[type] || []).forEach(fn => fn(event)); }
    };
}
async function setup() {
    const explorer = button(), searchRail = button(), searchToggle = button();
    const searchPanel = { hidden: true }, tools = button(), inspector = button(), inspectorPanel = { hidden: true }, listeners = {};
    const document = {
        readyState: 'loading',
        getElementById(id) {
            return ({ fileManagerOpenButton: explorer, searchExpandButton: searchToggle,
                searchPanel, toolbarSidebarOpen: tools, elementInspectorToggle: inspector,
                elementInspectorPanel: inspectorPanel })[id] || null;
        },
        querySelector(selector) { return selector === '[data-workspace-rail-action="search"]' ? searchRail : null; },
        addEventListener(type, fn) { (listeners[type] ||= []).push(fn); },
        removeEventListener(type, fn) { listeners[type] = (listeners[type] || []).filter(item => item !== fn); },
        dispatch(type, event = {}) { (listeners[type] || []).forEach(fn => fn(event)); }
    };
    const observers = [];
    class MockMutationObserver {
        constructor(callback) { this.callback = callback; this.disconnected = false; observers.push(this); }
        observe() {}
        disconnect() { this.disconnected = true; }
        trigger() { this.callback([]); }
    }
    const window = { document, MutationObserver: MockMutationObserver };
    vm.runInNewContext(await readFile(new URL('../../../src/features/workspace/side-panels/side-panels.js', import.meta.url), 'utf8'), vm.createContext({ window }));
    return { window, document, listeners, observers, explorer, searchRail, searchToggle, searchPanel, tools, inspector, inspectorPanel };
}
test('activity rail search delegates to the existing search control', async () => {
    const ui = await setup();
    ui.window.EditorWorkspaceSidePanels.create({ document: ui.document });
    ui.searchRail.dispatch('click');
    assert.equal(ui.searchToggle.clicks, 1);
});
test('activity rails mirror panel state and clean up listeners', async () => {
    const ui = await setup();
    const controller = ui.window.EditorWorkspaceSidePanels.create({ document: ui.document });
    ui.explorer.setAttribute('aria-expanded', 'true');
    ui.searchPanel.hidden = false;
    ui.tools.setAttribute('aria-expanded', 'true');
    ui.inspector.setAttribute('aria-pressed', 'false');
    ui.inspectorPanel.hidden = false;
    ui.document.dispatch('click');
    for (const item of [ui.explorer, ui.searchRail, ui.tools, ui.inspector]) assert.equal(item.classList.contains('is-active'), true);
    assert.equal(ui.inspector.getAttribute('aria-pressed'), 'false');
    controller.destroy();
    assert.equal((ui.listeners.click || []).length, 0);
    assert.equal((ui.listeners.keydown || []).length, 0);
});

test('reflects inspector panel visibility changes originating inside the preview iframe', async () => {
    const ui = await setup();
    const controller = ui.window.EditorWorkspaceSidePanels.create({ document: ui.document });
    ui.inspector.setAttribute('aria-pressed', 'false');
    ui.inspectorPanel.hidden = false;
    ui.observers[0].trigger();
    assert.equal(ui.inspector.classList.contains('is-active'), true);
    assert.equal(ui.inspector.getAttribute('aria-pressed'), 'false');
    controller.destroy();
    assert.equal(ui.observers[0].disconnected, true);
});
