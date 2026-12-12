#!/usr/bin/env node
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync('script.js', 'utf8');
assert.match(source, /sendEditorMessage\("editor:error"/);
assert.match(source, /sendEditorMessage\("editor:save"/);
assert.match(source, /e\.isTrusted/);

const helperStart = source.indexOf('        function hasExactMessageKeys(message, expected) {');
const listenerStart = source.indexOf("        window.addEventListener('message', function (e) {", helperStart);
const listenerEnd = source.lastIndexOf('\n        });\n\n        // ==========================================\n        //  Insert / Undo / Redo', listenerStart) + '\n        });'.length;
assert.ok(helperStart >= 0 && listenerStart > helperStart && listenerEnd > listenerStart,
    'Could not locate Preview message validator and listener.');
const handlerSource = source.slice(helperStart, listenerEnd);

const frameWindow = {};
const toasts = [];
let saveCount = 0;
let messageHandler;
vm.runInNewContext(handlerSource, {
    window: {
        addEventListener(type, callback) {
            assert.equal(type, 'message');
            messageHandler = callback;
        }
    },
    outputFrame: { contentWindow: frameWindow },
    showToast(message, state) { toasts.push({ message, state }); },
    saveCode() { saveCount++; }
});
assert.equal(typeof messageHandler, 'function', 'Preview message listener was not registered.');

function send(data, sourceWindow = frameWindow) {
    messageHandler({ source: sourceWindow, data });
}

send({ version: 1, type: 'editor:error', message: 'Syntax error' }, {});
send(null);
send('editor:save');
send([]);
send({ version: 2, type: 'editor:save' });
send({ version: 1, type: 'editor:unknown' });
send({ version: 1, type: 'editor:save', extra: true });
send({ version: 1, type: 'editor:error', message: 42 });
assert.equal(saveCount, 0, 'Invalid or foreign messages must not trigger save.');
assert.equal(toasts.length, 0, 'Invalid or foreign messages must not display errors.');

send({ version: 1, type: 'editor:error', message: '  Runtime failure  ' });
assert.deepEqual(toasts, [{ message: 'JS error: Runtime failure', state: 'error' }]);

send({ version: 1, type: 'editor:error', message: 'x'.repeat(2500) });
assert.equal(toasts[1].message.length, 'JS error: '.length + 2000,
    'Error messages must be truncated to the documented maximum.');

send({ version: 1, type: 'editor:save' });
assert.equal(saveCount, 1, 'A valid Preview save request must trigger save exactly once.');
console.log('Passed Preview message source, schema, type, size, and save regression scenarios.');
