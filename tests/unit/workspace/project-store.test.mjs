import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

async function createStore(options = {}) {
    const window = {};
    vm.runInNewContext(
        await readFile(new URL('../../../src/features/workspace/project-storage/project-store.js', import.meta.url), 'utf8'),
        vm.createContext({ window })
    );
    const values = new Map(Object.entries(options.storage || {}));
    const session = new Map(Object.entries(options.session || {}));
    let nextId = 0;
    const store = window.EditorProjectStore.create({
        langs: ['html', 'css', 'js'],
        makeId: () => 'generated-' + (++nextId),
        storageGet: (key) => values.has(key) ? values.get(key) : null,
        storageSet: options.storageSet || ((key, value) => { values.set(key, value); return true; }),
        sessionStorage: {
            getItem: (key) => session.has(key) ? session.get(key) : null,
            removeItem: (key) => session.delete(key)
        },
        defaults: options.defaults || { html: '<h1>Hello</h1>', css: 'body{}', js: 'run();' },
        isUntouchedLegacyStarter: options.isUntouchedLegacyStarter || (() => false)
    });
    return { store, values, session };
}

test('loads and normalizes a v3 project without changing valid file content', async () => {
    const raw = JSON.stringify({
        files: [{ id: 'a', name: ' page.html ', type: 'html', content: '<h1>Saved</h1>' }],
        activeFileId: 'missing', lastActiveByLang: { html: 'missing' },
        documentTitle: 'A'.repeat(210), headExtras: 12
    });
    const { store } = await createStore({ storage: { 'html-editor-project-v3': raw } });
    const project = store.load();
    assert.equal(project.files[0].content, '<h1>Saved</h1>');
    assert.equal(project.files[0].name, 'page.html');
    assert.equal(project.activeFileId, 'a');
    assert.equal(project.lastActiveByLang.html, 'a');
    assert.equal(project.documentTitle.length, 200);
    assert.equal(project.headExtras, '');
});

test('drops invalid records and replaces duplicate ids', async () => {
    const raw = JSON.stringify({ files: [
        { id: 'same', name: 'one.html', type: 'html', content: '1' },
        { id: 'same', name: 'two.css', type: 'css', content: '2' },
        { id: 'bad', name: 'bad.txt', type: 'txt', content: 'x' },
        { id: 'bad2', name: 'bad.js', type: 'js', content: 3 }
    ] });
    const { store } = await createStore({ storage: { 'html-editor-project-v3': raw } });
    const project = store.load();
    assert.equal(project.files.length, 2);
    assert.notEqual(project.files[0].id, project.files[1].id);
});

test('preserves unreadable v3 data for recovery before fallback', async () => {
    const raw = '{broken json';
    const { store, values } = await createStore({ storage: { 'html-editor-project-v3': raw } });
    store.load();
    assert.equal(values.get('html-editor-project-v3-recovery'), raw);
    assert.equal(store.hasRecoveryCopy(), true);
    assert.match(store.getLoadWarning(), /could not be loaded/);
});

test('migrates legacy v2 content and preserves the historical schema shape', async () => {
    const { store } = await createStore({ storage: {
        'html-editor-code-v2': JSON.stringify({ html: '<main>old</main>', css: 'main{}', js: 'old();' })
    } });
    const project = store.load();
    assert.equal(project.files[0].content, '<main>old</main>');
    assert.equal(project.files[1].content, 'main{}');
    assert.equal(project.files[2].content, 'old();');
    assert.equal(Object.hasOwn(project, 'documentTitle'), false);
    assert.equal(Object.hasOwn(project, 'headExtras'), false);
});

test('restore marker suppresses starter upgrade once and is consumed', async () => {
    let starterChecks = 0;
    const raw = JSON.stringify({ files: [
        { id: 'h', name: 'index.html', type: 'html', content: 'x' },
        { id: 'c', name: 'style.css', type: 'css', content: 'y' },
        { id: 'j', name: 'script.js', type: 'js', content: 'z' }
    ] });
    const { store, session } = await createStore({
        storage: { 'html-editor-project-v3': raw },
        session: { 'editor-backup-project-restore-v1': '1' },
        isUntouchedLegacyStarter: () => { starterChecks++; return true; }
    });
    assert.equal(store.load().files[0].content, 'x');
    assert.equal(starterChecks, 0);
    assert.equal(session.has('editor-backup-project-restore-v1'), false);
});

test('CRUD operations preserve snapshots, ordering and undo placeholder behavior', async () => {
    const { store } = await createStore();
    store.load();
    const initial = store.getSnapshot();
    const html = initial.files.find((file) => file.type === 'html');
    assert.equal(store.createFile({ id: 'extra', name: 'extra.html', type: 'html', content: 'x' }).content, 'x');
    assert.equal(store.renameFile('extra', 'renamed.html'), true);
    assert.equal(store.setActiveFile('extra'), true);
    assert.equal(store.updateFileContent('extra', 'updated'), true);
    const info = store.deleteFile('extra');
    assert.equal(info.wasActive, true);
    assert.equal(info.blankId, null);
    assert.equal(store.restoreDeletedFile(info), true);
    assert.equal(store.getFile('extra').content, 'updated');
    const firstHtml = store.deleteFile(html.id);
    assert.equal(firstHtml.blankId, null);
    const lastHtml = store.deleteFile('extra');
    assert.ok(lastHtml.blankId);
    assert.ok(store.getSnapshot().files.some((file) => file.id === lastHtml.blankId));
    assert.equal(store.restoreDeletedFile(lastHtml), true);
    assert.equal(store.restoreDeletedFile(firstHtml), true);
    assert.equal(store.getSnapshot().files[0].id, html.id);
    assert.equal(Object.isFrozen(store.getSnapshot().files[0]), true);
});

test('upgrades only a recognized untouched starter and keeps a recovery copy', async () => {
    const raw = JSON.stringify({ files: [
        { id: 'h', name: 'index.html', type: 'html', content: 'starter-html' },
        { id: 'c', name: 'style.css', type: 'css', content: 'starter-css' },
        { id: 'j', name: 'script.js', type: 'js', content: 'starter-js' }
    ] });
    const { store, values } = await createStore({
        storage: { 'html-editor-project-v3': raw },
        isUntouchedLegacyStarter: () => true
    });
    const project = store.load();
    assert.equal(project.files[0].content, '<h1>Hello</h1>');
    assert.equal(values.get('html-editor-project-v3-recovery'), raw);
    assert.equal(JSON.parse(values.get('html-editor-project-v3')).files[0].content, '<h1>Hello</h1>');
});

test('upgrades an exact untouched minimal starter and preserves its recovery copy', async () => {
    const defaults = { html: '<main>New demo</main>', css: 'main { display: grid; }', js: 'document.body.dataset.demo = "ready";' };
    const original = { files: [
        { id: 'h', name: 'index.html', type: 'html', content: '<h1>Hello, world!</h1>' },
        { id: 'c', name: 'style.css', type: 'css', content: 'body { font-family: sans-serif; }' },
        { id: 'j', name: 'script.js', type: 'js', content: 'console.log("Hello, world!");' }
    ], activeFileId: 'h' };
    const raw = JSON.stringify(original);
    const { store, values } = await createStore({
        storage: { 'html-editor-project-v3': raw },
        defaults,
        isUntouchedLegacyStarter: (files) => files.length === 3 &&
            files.find((file) => file.type === 'html')?.content === original.files[0].content &&
            files.find((file) => file.type === 'css')?.content === original.files[1].content &&
            files.find((file) => file.type === 'js')?.content === original.files[2].content
    });
    const project = store.load();
    assert.equal(project.files.map((file) => file.content).join('|'),
        [defaults.html, defaults.css, defaults.js].join('|'));
    assert.equal(values.get('html-editor-project-v3-recovery'), raw);
});
test('does not overwrite a recognized starter if its recovery copy cannot be saved', async () => {
    const raw = JSON.stringify({ files: [
        { id: 'h', name: 'index.html', type: 'html', content: 'starter-html' },
        { id: 'c', name: 'style.css', type: 'css', content: 'starter-css' },
        { id: 'j', name: 'script.js', type: 'js', content: 'starter-js' }
    ] });
    const values = new Map([['html-editor-project-v3', raw]]);
    const { store } = await createStore({
        storage: { 'html-editor-project-v3': raw },
        storageSet: (key, value) => {
            if (key === 'html-editor-project-v3-recovery') return false;
            values.set(key, value);
            return true;
        },
        isUntouchedLegacyStarter: () => true
    });
    assert.equal(store.load().files[0].content, 'starter-html');
    assert.equal(values.get('html-editor-project-v3'), raw);
    assert.equal(store.hasRecoveryCopy(), false);
    assert.match(store.getLoadWarning(), /recovery copy could not be saved/);
});

test('keeps the original project if saving the upgraded starter fails', async () => {
    const raw = JSON.stringify({ files: [
        { id: 'h', name: 'index.html', type: 'html', content: 'starter-html' },
        { id: 'c', name: 'style.css', type: 'css', content: 'starter-css' },
        { id: 'j', name: 'script.js', type: 'js', content: 'starter-js' }
    ] });
    const values = new Map([['html-editor-project-v3', raw]]);
    const { store } = await createStore({
        storage: { 'html-editor-project-v3': raw },
        storageSet: (key, value) => {
            if (key === 'html-editor-project-v3') return false;
            values.set(key, value);
            return true;
        },
        isUntouchedLegacyStarter: () => true
    });
    assert.equal(store.load().files[0].content, 'starter-html');
    assert.equal(values.get('html-editor-project-v3'), raw);
    assert.equal(values.get('html-editor-project-v3-recovery'), raw);
    assert.equal(store.hasRecoveryCopy(), true);
    assert.match(store.getLoadWarning(), /new project could not be saved/);
});

test('ensures one file per language without altering existing project content', async () => {
    const raw = JSON.stringify({
        files: [{ id: 'only-html', name: 'custom.html', type: 'html', content: 'keep-me' }],
        activeFileId: 'invalid',
        lastActiveByLang: {}
    });
    const { store } = await createStore({ storage: { 'html-editor-project-v3': raw } });
    store.load();
    assert.equal(store.ensureRequiredFiles(), true);
    const project = store.getSnapshot();
    assert.equal(project.files.length, 3);
    assert.equal(project.files.find((file) => file.id === 'only-html').content, 'keep-me');
    assert.ok(project.files.some((file) => file.type === 'css'));
    assert.ok(project.files.some((file) => file.type === 'js'));
    assert.equal(project.activeFileId, 'only-html');
});

test('undo restores the previous last-active file without stealing another language selection', async () => {
    const { store } = await createStore();
    store.load();
    const html = store.getFileForLang('html');
    const css = store.getFileForLang('css');
    store.setActiveFile(css.id);
    const deletion = store.deleteFile(html.id);
    assert.equal(deletion.wasActive, false);
    assert.ok(deletion.blankId);
    assert.equal(store.getSnapshot().activeFileId, css.id);
    assert.equal(store.restoreDeletedFile(deletion), true);
    const project = store.getSnapshot();
    assert.equal(project.activeFileId, css.id);
    assert.equal(project.lastActiveByLang.html, html.id);
});

test('snapshots stay detached when the live project changes', async () => {
    const { store } = await createStore();
    store.load();
    const before = store.getSnapshot();
    const html = before.files.find((file) => file.type === 'html');
    assert.equal(store.updateFileContent(html.id, 'new content'), true);
    assert.equal(html.content, '<h1>Hello</h1>');
    assert.equal(store.getFile(html.id).content, 'new content');
    assert.throws(() => { before.files[0].content = 'tampered'; }, TypeError);
    assert.throws(() => { before.files.push({}); }, TypeError);
});

test('undo keeps an edited replacement placeholder and restores the deleted file', async () => {
    const { store } = await createStore();
    store.load();
    const original = store.getFileForLang('html');
    const deletion = store.deleteFile(original.id);
    assert.ok(deletion.blankId);
    assert.equal(store.updateFileContent(deletion.blankId, 'replacement draft'), true);
    assert.equal(store.restoreDeletedFile(deletion), true);
    assert.equal(store.getFile(original.id).content, '<h1>Hello</h1>');
    assert.equal(store.getFile(deletion.blankId).content, 'replacement draft');
    assert.equal(store.getSnapshot().files.filter((file) => file.type === 'html').length, 2);
});

test('save and reload round-trip the full v3 project and active-file selection', async () => {
    const first = await createStore();
    first.store.load();
    const html = first.store.getFileForLang('html');
    first.store.createFile({ id: 'saved-extra', name: 'saved.html', type: 'html', content: 'persist me' });
    first.store.setActiveFile('saved-extra');
    first.store.updateFileContent('saved-extra', 'persisted content');
    assert.equal(first.store.save(), true);
    const second = await createStore({ storage: Object.fromEntries(first.values) });
    const loaded = second.store.load();
    assert.equal(loaded.activeFileId, 'saved-extra');
    assert.equal(loaded.lastActiveByLang.html, 'saved-extra');
    assert.equal(second.store.getFile('saved-extra').content, 'persisted content');
    assert.equal(second.store.getFile(html.id).content, '<h1>Hello</h1>');
});

test('reset creates a fresh default project and can be persisted', async () => {
    const { store, values } = await createStore();
    store.load();
    const previousHtml = store.getFileForLang('html');
    store.updateFileContent(previousHtml.id, 'user changes');
    const reset = store.reset();
    assert.equal(reset.files.find((file) => file.type === 'html').content, '<h1>Hello</h1>');
    assert.notEqual(reset.files.find((file) => file.type === 'html').id, previousHtml.id);
    assert.equal(store.save(), true);
    assert.equal(JSON.parse(values.get('html-editor-project-v3')).files[0].content, '<h1>Hello</h1>');
});

test('save reports storage failures instead of claiming success', async () => {
    const window = {};
    vm.runInNewContext(
        await readFile(new URL('../../../src/features/workspace/project-storage/project-store.js', import.meta.url), 'utf8'),
        vm.createContext({ window })
    );
    const store = window.EditorProjectStore.create({
        makeId: () => 'id', storageGet: () => null, storageSet: () => false,
        defaults: { html: '', css: '', js: '' }
    });
    store.load();
    assert.equal(store.save(), false);
});
