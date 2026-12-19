import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

async function loadSchema() {
    const window = { EDITOR_FILE_NAME_MAX_LENGTH: 40 };
    vm.runInNewContext(
        await readFile(new URL('../../../src/features/backup-restore/backup-schema.js', import.meta.url), 'utf8'),
        vm.createContext({ window })
    );
    return window.EditorBackupSchema;
}

const settings = {
    theme: 'dark', accentColor: 'blue', density: 'normal', autoSaveSettings: 'on',
    fontSize: '15', lineNumbers: 'on', wrapLines: 'off', autocomplete: 'on',
    autoPreview: 'on', previewDelay: '600', splitRatio: '50', layout: 'side-by-side'
};

function settingsSection() {
    return { values: { ...settings }, ui: {
        activeTab: 'html', fileExplorerCollapsed: null, suggestionManagerTreeWidth: 40
    } };
}

test('validates a supported backup envelope and normalizes section values', async () => {
    const schema = await loadSchema();
    const result = schema.validateBackupPayload({
        format: 'editor-backup', schemaVersion: 1,
        createdAt: '2026-12-19T10:00:00.000Z',
        app: { id: 'Editor-html-css-js', name: 'Editor' },
        sections: { settings: settingsSection() }
    });
    assert.equal(result.schemaVersion, 1);
    assert.equal(result.sections.settings.values.fontSize, '15');
    assert.equal(result.sections.settings.ui.suggestionManagerTreeWidth, 40);
});

test('rejects unknown format, unsupported fields and out-of-range settings', async () => {
    const schema = await loadSchema();
    const payload = {
        format: 'editor-backup', schemaVersion: 1,
        createdAt: '2026-12-19T10:00:00.000Z',
        app: { id: 'Editor-html-css-js', name: 'Editor' },
        sections: { settings: settingsSection() }
    };
    assert.throws(() => schema.validateBackupPayload({ ...payload, format: 'other' }));
    assert.throws(() => schema.validateBackupPayload({ ...payload, unexpected: true }));
    const invalid = JSON.parse(JSON.stringify(payload));
    invalid.sections.settings.values.fontSize = '99';
    assert.throws(() => schema.validateBackupPayload(invalid));
});

test('validates custom bank target paths without allowing prototype keys', async () => {
    const schema = await loadSchema();
    assert.equal(schema.isValidBankTarget('cssValues.color', 'css'), true);
    assert.equal(schema.isValidBankTarget('htmlAttrsByTag.div', 'html'), true);
    assert.equal(schema.isValidBankTarget('__proto__', 'js'), false);
    assert.equal(schema.isValidBankTarget('cssValues.constructor', 'css'), false);
});

test('merges libraries by stable id and keeps existing entries on conflicts', async () => {
    const schema = await loadSchema();
    const current = { items: [
        { id: 'one', name: 'Current', type: 'css', code: 'a{}', enabled: true }
    ] };
    const incoming = { items: [
        { id: 'one', name: 'Incoming duplicate', type: 'css', code: 'b{}', enabled: false },
        { id: 'two', name: 'New', type: 'js', code: 'run();', enabled: true }
    ] };
    const merged = schema.mergeSection('libraries', current, incoming);
    assert.equal(merged.items.length, 2);
    assert.equal(merged.items[0].name, 'Current');
    assert.equal(merged.items[1].id, 'two');
});

test('rolls back earlier storage writes when a later write fails', async () => {
    const schema = await loadSchema();
    const values = new Map([['a', 'old-a'], ['b', 'old-b']]);
    let failOnce = true;
    const storage = {
        getItem: (key) => values.has(key) ? values.get(key) : null,
        setItem: (key, value) => {
            if (key === 'b' && failOnce) { failOnce = false; throw new Error('blocked'); }
            values.set(key, String(value));
        },
        removeItem: (key) => values.delete(key)
    };
    assert.throws(() => schema.applyStorageChanges(storage, { a: 'new-a', b: 'new-b' }), /تغییرات ناقص بازگردانده شدند/);
    assert.equal(values.get('a'), 'old-a');
    assert.equal(values.get('b'), 'old-b');
});
