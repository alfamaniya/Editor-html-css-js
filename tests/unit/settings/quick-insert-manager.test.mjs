import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

test('exposes an isolated initializer and safely skips incomplete settings markup', async () => {
    const window = {};
    const document = { getElementById: () => null };
    const context = vm.createContext({ window, document });
    vm.runInContext(await readFile(new URL('../../../src/features/settings/quick-insert-manager.js', import.meta.url), 'utf8'), context);
    assert.equal(typeof window.EditorQuickInsertManager.init, 'function');
    assert.equal(window.EditorQuickInsertManager.init({ window, document, settingsScreen: {}, quickInsertStore: {} }), false);
});


class FakeElement {
    constructor(document, tagName = 'div') {
        this.ownerDocument = document;
        this.tagName = tagName.toUpperCase();
        this.children = [];
        this.parentNode = null;
        this.listeners = {};
        this.attributes = {};
        this.dataset = {};
        this.hidden = false;
        this.disabled = false;
        this.value = '';
        this.textContent = '';
        this.className = '';
        this.style = {};
        this.tabIndex = 0;
        this.classList = {
            add: (...names) => {
                const current = new Set(this.className.split(/\\s+/).filter(Boolean));
                names.forEach(name => current.add(name));
                this.className = [...current].join(' ');
            },
            toggle: (name, force) => {
                const current = new Set(this.className.split(/\\s+/).filter(Boolean));
                const shouldAdd = force === undefined ? !current.has(name) : Boolean(force);
                if (shouldAdd) current.add(name);
                else current.delete(name);
                this.className = [...current].join(' ');
                return shouldAdd;
            }
        };
    }

    addEventListener(type, callback) {
        this.listeners[type] = callback;
    }

    dispatch(type, event = {}) {
        const payload = Object.assign({ target: this, preventDefault() { this.defaultPrevented = true; } }, event);
        if (this.listeners[type]) this.listeners[type](payload);
        return payload;
    }

    append(...nodes) {
        nodes.forEach(node => this.appendChild(node));
    }

    appendChild(node) {
        if (node.parentNode) {
            const index = node.parentNode.children.indexOf(node);
            if (index >= 0) node.parentNode.children.splice(index, 1);
        }
        node.parentNode = this;
        this.children.push(node);
        return node;
    }

    replaceChildren(...nodes) {
        this.children.forEach(node => { node.parentNode = null; });
        this.children = [];
        this.append(...nodes);
    }

    setAttribute(name, value) {
        this.attributes[name] = String(value);
    }

    getAttribute(name) {
        return Object.prototype.hasOwnProperty.call(this.attributes, name) ? this.attributes[name] : null;
    }

    removeAttribute(name) {
        delete this.attributes[name];
    }

    focus() {
        this.ownerDocument.activeElement = this;
    }

    getClientRects() {
        return [1];
    }

    contains(target) {
        if (target === this) return true;
        return this.children.some(child => child.contains(target));
    }

    querySelector(selector) {
        if (selector === '.settings-card-header' && this.header) return this.header;
        return null;
    }

    querySelectorAll() {
        return this.focusableElements || [];
    }
}

async function setupWorkingManager() {
    const documentListeners = {};
    const windowListeners = {};
    const document = {
        activeElement: null,
        body: null,
        createElement(tagName) { return new FakeElement(this, tagName); },
        getElementById(id) { return elements[id] || null; },
        addEventListener(type, callback) { documentListeners[type] = callback; },
        removeEventListener(type) { delete documentListeners[type]; }
    };
    document.body = new FakeElement(document, 'body');

    const elements = {};
    const ids = [
        'quickInsertTab', 'quickInsertLabel', 'quickInsertCode',
        'btnQuickInsertAdd', 'btnQuickInsertCancel', 'quickInsertList',
        'quickInsertEmpty', 'quickInsertStatus', 'settingsQuickInsertCard'
    ];
    ids.forEach(id => { elements[id] = new FakeElement(document, id === 'quickInsertList' ? 'ul' : 'div'); });
    const tabSelect = elements.quickInsertTab;
    tabSelect.value = 'html';
    tabSelect.options = [{ text: 'HTML' }];
    tabSelect.selectedIndex = 0;
    const managerCard = elements.settingsQuickInsertCard;
    managerCard.header = new FakeElement(document, 'header');
    managerCard.appendChild(managerCard.header);
    const navButton = new FakeElement(document, 'button');
    navButton.dataset.settingsNav = 'settingsQuickInsertCard';
    const settingsScreen = {
        querySelector(selector) {
            return selector === '[data-settings-nav="settingsQuickInsertCard"]' ? navButton : null;
        }
    };
    const window = {
        document,
        confirm() { return true; },
        addEventListener(type, callback) { windowListeners[type] = callback; },
        dispatchEvent(event) {
            const callback = windowListeners[event.type];
            if (callback) callback(event);
            return true;
        }
    };
    const quickInsertStore = {
        readQuickInsertItems() { return { html: [], css: [], js: [] }; },
        readBuiltinSettings() { return { html: { deleted: [], overrides: {} }, css: { deleted: [], overrides: {} }, js: { deleted: [], overrides: {} } }; },
        saveBuiltinSettings() { return true; },
        getBuiltinItems() { return []; },
        getAllVisibleItems() { return []; },
        saveQuickInsertItems() { return true; }
    };
    const source = await readFile(new URL('../../../src/features/settings/quick-insert-manager.js', import.meta.url), 'utf8');
    const CustomEventStub = class {
        constructor(type, init = {}) { this.type = type; this.detail = init.detail; }
    };
    const context = vm.createContext({ window, CustomEvent: CustomEventStub });
    vm.runInContext(source, context);
    const initialized = window.EditorQuickInsertManager.init({
        window, document, settingsScreen, quickInsertStore
    });
    const modalOverlay = document.body.children[0];
    const closeButton = managerCard.header.children.find(node => node.className.includes('settings-quickinsert-modal-close'));
    managerCard.focusableElements = [closeButton, tabSelect, elements.quickInsertLabel, elements.quickInsertCode,
        elements.btnQuickInsertAdd, elements.btnQuickInsertCancel];
    return {
        initialized, window, document, documentListeners, windowListeners,
        managerCard, modalOverlay, closeButton, navButton, elements
    };
}

test('creates an accessible Quick Insert dialog and restores focus when closed', async () => {
    const ctx = await setupWorkingManager();
    assert.equal(ctx.initialized, true);
    assert.ok(ctx.modalOverlay);
    assert.equal(ctx.modalOverlay.className, 'settings-quickinsert-modal-overlay');
    assert.equal(ctx.modalOverlay.hidden, true);
    assert.equal(ctx.managerCard.getAttribute('role'), 'dialog');
    assert.equal(ctx.managerCard.getAttribute('aria-modal'), 'true');
    assert.equal(ctx.managerCard.className.includes('settings-quickinsert-modal-card'), true);
    assert.ok(ctx.closeButton);

    ctx.window.dispatchEvent({ type: 'editor-open-quick-insert-manager' });
    assert.equal(ctx.modalOverlay.hidden, false);
    assert.equal(ctx.document.activeElement, ctx.managerCard);

    ctx.closeButton.dispatch('click');
    assert.equal(ctx.modalOverlay.hidden, true);
    assert.equal(ctx.document.activeElement, ctx.navButton);
});

test('closes the Quick Insert dialog with Escape and resets editor state safely', async () => {
    const ctx = await setupWorkingManager();
    ctx.window.dispatchEvent({ type: 'editor-open-quick-insert-manager' });
    ctx.elements.quickInsertLabel.value = 'Unsaved item';
    ctx.elements.quickInsertCode.value = '<p>Draft</p>';
    let prevented = false;
    ctx.documentListeners.keydown({
        key: 'Escape',
        preventDefault() { prevented = true; }
    });
    assert.equal(prevented, true);
    assert.equal(ctx.modalOverlay.hidden, true);
    assert.equal(ctx.elements.quickInsertLabel.value, '');
    assert.equal(ctx.elements.quickInsertCode.value, '');
    assert.equal(ctx.document.activeElement, ctx.navButton);
});
