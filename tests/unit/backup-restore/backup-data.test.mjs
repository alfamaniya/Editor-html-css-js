import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

async function loadService({ storage = new Map(), bridge = {}, document = {} } = {}) {
    const store = {
        getItem(key) { return storage.has(key) ? storage.get(key) : null; },
        setItem(key, value) { storage.set(key, String(value)); },
        removeItem(key) { storage.delete(key); }
    };
    const window = { EDITOR_FILE_NAME_MAX_LENGTH: 40, localStorage: store, EditorBackupAPI: bridge };
    const context = vm.createContext({ window, document, console });
    for (const path of [
        '../../../src/features/backup-restore/backup-schema.js',
        '../../../src/features/backup-restore/backup-data.js'
    ]) {
        vm.runInContext(await readFile(new URL(path, import.meta.url), 'utf8'), context);
    }
    const keys = {
        settings: 'html-editor-settings-v1', appearance: 'html-editor-appearance-v1',
        font: 'html-editor-font', tab: 'html-editor-tab', split: 'html-editor-split-pos',
        explorer: 'html-editor-file-explorer-collapsed', project: 'html-editor-project-v3',
        legacyCode: 'html-editor-code-v2', libraries: 'html-editor-libs-v1',
        words: 'html-editor-suggestion-manager-v1', wordUi: 'html-editor-suggestion-manager-ui-v1',
        quick: 'html-editor-quick-insert-v1', quickBuiltins: 'html-editor-quick-insert-builtins-v1'
    };
    const labels = {
        settings: 'تنظیمات و ترجیحات محیط', project: 'پروژه و فایل‌های ویرایشگر',
        libraries: 'کتابخانه‌های سفارشی', suggestedWords: 'بانک‌های کلمات پیشنهادی',
        quickInsert: 'فهرست درج سریع'
    };
    const defaults = {
        theme: 'dark', accentColor: 'blue', density: 'normal', autoSaveSettings: 'on',
        fontSize: '15', lineNumbers: 'on', wrapLines: 'off', autocomplete: 'on',
        autoPreview: 'on', previewDelay: '600', splitRatio: '50', layout: 'side-by-side'
    };
    const service = window.EditorBackupData.create({
        window, document, schema: window.EditorBackupSchema, keys, labels,
        mergeable: ['libraries', 'suggestedWords', 'quickInsert'],
        defaultSettings: defaults, format: 'editor-backup', version: 1,
        appId: 'Editor-html-css-js'
    });
    return { service, storage, keys, window };
}

const project = { files: [
    { id: 'html-1', name: 'index.html', type: 'html', content: '<h1>Hi</h1>' },
    { id: 'css-1', name: 'style.css', type: 'css', content: 'h1{}' },
    { id: 'js-1', name: 'script.js', type: 'js', content: 'run();' }
], activeFileId: 'html-1', lastActiveByLang: { html: 'html-1', css: 'css-1', js: 'js-1' } };

const settings = {
    theme: 'dark', accentColor: 'blue', density: 'normal', autoSaveSettings: 'on',
    fontSize: '15', lineNumbers: 'on', wrapLines: 'off', autocomplete: 'on',
    autoPreview: 'on', previewDelay: '600', splitRatio: '50', layout: 'side-by-side'
};

test('creates a validated backup from live project and settings bridges', async () => {
    const { service } = await loadService({ bridge: {
        getSettings: () => settings,
        getProject: () => project,
        getActiveTab: () => 'css'
    }});
    const backup = service.createBackup(['settings', 'project']);
    assert.equal(backup.format, 'editor-backup');
    assert.equal(backup.sections.settings.ui.activeTab, 'css');
    assert.equal(backup.sections.project.value.files[0].content, '<h1>Hi</h1>');
});

test('builds replacement storage changes for settings and project without changing backup format', async () => {
    const { service, keys } = await loadService();
    const payload = { sections: {
        settings: { values: settings, ui: {
            activeTab: 'js', fileExplorerCollapsed: '1', suggestionManagerTreeWidth: 42
        } },
        project: { value: project }
    }};
    const changes = service.buildChanges(['settings', 'project'], payload, 'replace');
    assert.deepEqual(Object.keys(changes).sort(), [
        keys.settings, keys.appearance, keys.font, keys.split, keys.tab,
        keys.explorer, keys.wordUi, keys.project
    ].sort());
    assert.equal(JSON.parse(changes[keys.project]).files[0].content, '<h1>Hi</h1>');
    assert.equal(changes[keys.tab], 'js');
});

test('merges library data while preserving existing records on duplicate identity', async () => {
    const existing = [{ id: 'keep', name: 'Existing', type: 'css', code: 'a{}', enabled: true }];
    const { service } = await loadService({ storage: new Map([[keysPlaceholder(), JSON.stringify(existing)]]) });
    const payload = { sections: { libraries: { items: [
        { id: 'keep', name: 'Incoming duplicate', type: 'css', code: 'b{}', enabled: false },
        { id: 'new', name: 'New item', type: 'js', code: 'run();', enabled: true }
    ] } } };
    const changes = service.buildChanges(['libraries'], payload, 'merge');
    const merged = JSON.parse(changes['html-editor-libs-v1']);
    assert.equal(merged.items.length, 2);
    assert.equal(merged.items[0].name, 'Existing');
    assert.equal(merged.items[1].id, 'new');
});

function keysPlaceholder() { return 'html-editor-libs-v1'; }

test('blocks backup and restore while a library or quick-insert draft is unsaved', async () => {
    const draftDocument = {
        querySelector: () => ({ disabled: false }),
        getElementById: (id) => id === 'quickInsertLabel' ? { value: 'Draft' } : null
    };
    const { service } = await loadService({ document: draftDocument });
    assert.match(service.unsavedDraft(['suggestedWords']), /ابتدا تغییرات/);
    assert.match(service.unsavedDraft(['quickInsert']), /ابتدا ویرایش/);
    assert.equal(service.unsavedDraft(['settings']), '');
});

test('fails safely when stored JSON is malformed or the project bridge is unavailable', async () => {
    const { service } = await loadService({ storage: new Map([['broken', '{']]) });
    assert.throws(() => service.jsonValue('broken', {}), /دادهٔ ذخیره‌شده قابل خواندن نیست/);
    assert.throws(() => service.createBackup(['project']), /پروژهٔ فعلی در دسترس نیست/);
});
