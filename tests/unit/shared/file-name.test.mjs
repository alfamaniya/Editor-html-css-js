import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

async function createRules(files = [], maxLength = 40) {
    const window = {};
    vm.runInContext(await readFile(new URL('../../../src/shared/validation/file-name.js', import.meta.url), 'utf8'), vm.createContext({ window }));
    return window.EditorFileNameRules.create({ maxLength, getFiles: () => files });
}

test('validates empty, overlong, unsafe and case-insensitive duplicate names', async () => {
    const rules = await createRules([{ id: 'one', name: 'index.html' }], 12);
    assert.equal(rules.validateName(''), 'Enter a file name.');
    assert.match(rules.validateName('a'.repeat(13)), /12 characters/);
    assert.match(rules.validateName('bad:name.js'), /cannot contain/);
    assert.match(rules.validateName(String.fromCharCode(1) + 'bad'), /control characters/);
    assert.match(rules.validateName('INDEX.HTML'), /already exists/);
    assert.equal(rules.validateName('INDEX.HTML', 'one'), '');
    assert.equal(rules.validateName('style.css'), '');
});

test('infers supported extensions and warns when the selected language differs', async () => {
    const rules = await createRules();
    assert.equal(rules.getTypeFromName('page.HTM'), 'html');
    assert.equal(rules.getTypeFromName('style.css'), 'css');
    assert.equal(rules.getTypeFromName('module.mjs'), 'js');
    assert.equal(rules.getTypeFromName('archive.txt'), null);
    assert.match(rules.getExtensionWarning('script.js', 'css'), /does not match/);
    assert.equal(rules.getExtensionWarning('script.js', 'js'), '');
});
