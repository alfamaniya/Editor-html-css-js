#!/usr/bin/env node
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync('src/features/word-tree/word-tree.js', 'utf8');
const toolbarSource = readFileSync('src/features/workspace/toolbar/toolbar-sidebar.js', 'utf8');
const sidebarKeydownStart = toolbarSource.indexOf("document.addEventListener('keydown'");
const activeModalGuard = toolbarSource.indexOf('const hasActiveModal', sidebarKeydownStart);
const sidebarEscapeHandler = toolbarSource.indexOf("if (event.key === 'Escape')", sidebarKeydownStart);
assert.ok(sidebarKeydownStart >= 0 && activeModalGuard > sidebarKeydownStart &&
    sidebarEscapeHandler > activeModalGuard &&
    toolbarSource.slice(activeModalGuard, sidebarEscapeHandler).includes('if (hasActiveModal) return;'),
    'The toolbar sidebar must defer keyboard handling to an active modal dialog.');

assert.match(source, /button, summary, iframe/,
    'Native details summary controls must be included in the focus sequence.');
const helperStart = source.indexOf('    function getFocusableElements(container) {');
const listenerStart = source.indexOf("    document.addEventListener('keydown', function (event) {", helperStart);
const listenerEnd = source.lastIndexOf('\n    });\n})();') + '\n    });'.length;
assert.ok(helperStart >= 0 && listenerStart > helperStart && listenerEnd > listenerStart,
    'Could not locate Word Tree focus helper and keyboard handler.');
const helperSource = source.slice(helperStart, listenerStart);
const listenerSource = source.slice(listenerStart, listenerEnd);

const documentMock = {
    activeElement: null,
    handler: null,
    addEventListener(type, callback) {
        assert.equal(type, 'keydown');
        this.handler = callback;
    }
};
function control(name, options = {}) {
    return {
        name,
        disabled: !!options.disabled,
        tabIndex: options.tabIndex === undefined ? 0 : options.tabIndex,
        getAttribute(attribute) {
            if (attribute === 'aria-hidden') return options.ariaHidden ? 'true' : null;
            return null;
        },
        closest() { return options.hidden || options.inert ? {} : null; },
        getClientRects() { return options.noLayout ? [] : [{}]; },
        focus() { documentMock.activeElement = this; }
    };
}
function modal(controls) {
    return {
        hidden: false,
        controls,
        querySelectorAll() { return this.controls; },
        contains(element) { return this === element || this.controls.includes(element); }
    };
}
const treeFirst = control('tree-first');
const treeLast = control('tree-last');
const disabled = control('disabled', { disabled: true });
const hidden = control('hidden', { hidden: true });
const ariaHidden = control('aria-hidden', { ariaHidden: true });
const negativeTab = control('negative-tab', { tabIndex: -1 });
const treeModal = modal([disabled, hidden, ariaHidden, negativeTab, treeFirst, treeLast]);
const detailFirst = control('detail-first');
const detailLast = control('detail-last');
const detailModal = modal([detailFirst, detailLast]);
detailModal.hidden = true;
let treeCloseCount = 0;
let detailCloseCount = 0;

vm.runInNewContext(helperSource + listenerSource, {
    document: documentMock,
    treeModal,
    detailModal,
    closeTree() { treeCloseCount++; treeModal.hidden = true; },
    closeDetails() { detailCloseCount++; detailModal.hidden = true; }
});
assert.equal(typeof documentMock.handler, 'function', 'Word Tree keyboard handler was not registered.');

function key(keyName, active, shiftKey = false) {
    documentMock.activeElement = active;
    let prevented = false, stopped = false;
    documentMock.handler({
        key: keyName,
        shiftKey,
        preventDefault() { prevented = true; },
        stopPropagation() { stopped = true; }
    });
    return { prevented, stopped };
}

assert.deepEqual(
    [key('Tab', treeLast).prevented, documentMock.activeElement.name],
    [true, 'tree-first'],
    'Tab at the last Word Tree control must wrap to the first.'
);
assert.deepEqual(
    [key('Tab', treeFirst, true).prevented, documentMock.activeElement.name],
    [true, 'tree-last'],
    'Shift+Tab at the first Word Tree control must wrap to the last.'
);
const outsideTree = control('outside-tree');
assert.deepEqual(
    [key('Tab', outsideTree).prevented, documentMock.activeElement.name],
    [true, 'tree-first'],
    'Focus outside the active dialog must be returned to its first control.'
);
assert.equal(key('Escape', treeFirst).prevented, true);
assert.equal(treeCloseCount, 1, 'Escape must close the tree dialog.');

treeModal.hidden = false;
detailModal.hidden = false;
assert.deepEqual(
    [key('Tab', detailLast).prevented, documentMock.activeElement.name],
    [true, 'detail-first'],
    'The nested details dialog must own the focus trap while open.'
);
assert.equal(key('Escape', detailFirst).prevented, true);
assert.equal(detailCloseCount, 1, 'Escape must close the details dialog first.');
assert.equal(treeModal.hidden, false, 'Closing details must leave the tree dialog open.');
assert.equal(key('Escape', treeFirst).prevented, true);
assert.equal(treeCloseCount, 2, 'A second Escape must close the underlying tree dialog.');

const emptyModal = modal([]);
detailModal.hidden = true;
treeModal.hidden = false;
treeModal.controls = [];
assert.equal(key('Tab', outsideTree).prevented, true,
    'Tab must be prevented if the active dialog has no focusable controls.');
assert.equal(treeCloseCount, 2);
console.log('Passed Word Tree and nested-details keyboard focus regression scenarios.');
