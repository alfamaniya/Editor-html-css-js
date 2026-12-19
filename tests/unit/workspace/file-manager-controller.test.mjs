import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

async function loadController() {
    const window = {};
    const context = vm.createContext({ window });
    const validator = await readFile(new URL('../../../src/shared/validation/file-name.js', import.meta.url), 'utf8');
    const source = await readFile(new URL('../../../src/features/workspace/file-manager/file-manager-controller.js', import.meta.url), 'utf8');
    vm.runInContext(validator, context);
    vm.runInContext(source, context);

    let files = [
        { id: 'html-1', name: 'index.html', type: 'html', content: '<h1>Hi</h1>' },
        { id: 'css-1', name: 'style.css', type: 'css', content: 'body{}' }
    ];
    let activeFileId = 'html-1';
    const lastActiveByLang = { html: 'html-1', css: 'css-1', js: null };
    let nextId = 0;
    const snapshot = () => Object.freeze({
        files: Object.freeze(files.map((file) => Object.freeze({ ...file }))),
        activeFileId,
        lastActiveByLang: Object.freeze({ ...lastActiveByLang })
    });
    const port = {
        getSnapshot: snapshot,
        getFile(id) {
            const file = files.find((item) => item.id === id);
            return file ? Object.freeze({ ...file }) : null;
        },
        createFile(file) {
            if (files.some((item) => item.name.toLowerCase() === file.name.toLowerCase())) return null;
            files.push({ ...file });
            return Object.freeze({ ...file });
        },
        renameFile(id, name) {
            const file = files.find((item) => item.id === id);
            if (!file || files.some((item) => item.id !== id && item.name.toLowerCase() === name.toLowerCase())) return false;
            file.name = name;
            return true;
        },
        deleteFile(id) {
            const index = files.findIndex((file) => file.id === id);
            if (index < 0) return null;
            const file = files[index];
            const info = { file: Object.freeze({ ...file }), index, wasActive: activeFileId === id, blankId: null };
            files.splice(index, 1);
            Object.keys(lastActiveByLang).forEach((lang) => {
                if (lastActiveByLang[lang] === id) lastActiveByLang[lang] = null;
            });
            if (!files.some((item) => item.type === file.type)) {
                const blank = { id: 'blank-' + (++nextId), name: 'untitled.' + file.type, type: file.type, content: '' };
                files.push(blank);
                lastActiveByLang[file.type] = blank.id;
                info.blankId = blank.id;
            }
            return info;
        },
        getFileForLang(lang) {
            const activeId = lastActiveByLang[lang];
            let file = activeId ? files.find((item) => item.id === activeId && item.type === lang) : null;
            if (!file) {
                file = files.find((item) => item.type === lang) || null;
                if (file) lastActiveByLang[lang] = file.id;
            }
            return file ? Object.freeze({ ...file }) : null;
        },
        setActiveFile(id) {
            const file = files.find((item) => item.id === id);
            if (!file) return false;
            activeFileId = id;
            lastActiveByLang[file.type] = id;
            return true;
        },
        restoreDeletedFile(info) {
            if (files.some((file) => file.id === info.file.id)) return false;
            if (info.blankId) files = files.filter((file) => file.id !== info.blankId || file.content !== '');
            files.splice(Math.min(info.index, files.length), 0, { ...info.file });
            if (!lastActiveByLang[info.file.type] || !files.some((file) => file.id === lastActiveByLang[info.file.type])) {
                lastActiveByLang[info.file.type] = info.file.id;
            }
            if (info.wasActive) {
                activeFileId = info.file.id;
                lastActiveByLang[info.file.type] = info.file.id;
            }
            return true;
        }
    };
    const controller = window.EditorFileManagerController.create({
        projectPort: port,
        makeId: () => 'new-' + (++nextId),
        maxFileNameLength: 40
    });
    return { controller, port, getFiles: () => files, getActive: () => activeFileId };
}

test('validates file names and rejects case-insensitive duplicates', async () => {
    const { controller } = await loadController();
    assert.equal(controller.validateName('index.html'), 'A file with that name already exists.');
    assert.equal(controller.validateName('INDEX.HTML'), 'A file with that name already exists.');
    assert.match(controller.validateName('bad/name.js'), /cannot contain/);
    assert.match(controller.validateName('x'.repeat(41) + '.js'), /40 characters/);
    assert.equal(controller.validateName('index.html', 'html-1'), '');
});

test('creates and renames files through the project port', async () => {
    const { controller, getFiles } = await loadController();
    const created = controller.createFile('app.js', 'js');
    assert.equal(created.id, 'new-1');
    assert.equal(getFiles().length, 3);
    assert.equal(controller.renameFile('new-1', 'main.js'), true);
    assert.equal(getFiles().find((file) => file.id === 'new-1').name, 'main.js');
    assert.equal(controller.renameFile('new-1', 'style.css'), false);
});

test('creates a file from a name and applies the preferred language extension when missing', async () => {
    const { controller, getFiles } = await loadController();
    const result = controller.createFileFromName('  app  ', 'js');
    assert.equal(result.error, '');
    assert.equal(result.name, 'app.js');
    assert.equal(result.type, 'js');
    assert.equal(result.file.name, 'app.js');
    assert.equal(getFiles().length, 3);
});

test('selects an existing file and rejects unknown file identifiers', async () => {
    const { controller, getActive } = await loadController();
    const selected = controller.selectFile('css-1');
    assert.equal(selected.id, 'css-1');
    assert.equal(getActive(), 'css-1');
    assert.equal(controller.selectFile('missing-file'), null);
    assert.equal(getActive(), 'css-1');
});

test('selects the most recently active file for a language', async () => {
    const { controller, getActive } = await loadController();
    const secondHtml = controller.createFile('second.html', 'html');
    controller.selectFile(secondHtml.id);
    const selected = controller.selectLanguageFile('html');
    assert.equal(selected.id, secondHtml.id);
    assert.equal(getActive(), secondHtml.id);
    assert.equal(controller.selectLanguageFile('unknown'), null);
});

test('reports empty names, unsupported extensions, and duplicate names before creation', async () => {
    const { controller, getFiles } = await loadController();
    assert.match(controller.createFileFromName('  ', 'html').error, /Enter a file name/);
    assert.match(controller.createFileFromName('notes.txt', 'html').error, /Supported extensions/);
    assert.match(controller.createFileFromName('INDEX.HTML', 'css').error, /already exists/);
    assert.equal(getFiles().length, 2);
});

test('deletes and restores a file without retaining mutable project records', async () => {
    const { controller, getFiles, getActive } = await loadController();
    const info = controller.deleteFile('html-1');
    assert.equal(getFiles().some((file) => file.id === 'html-1'), false);
    assert.equal(getFiles().some((file) => file.id === info.blankId), true);
    assert.equal(info.nextActiveFile.id, info.blankId);
    assert.equal(getActive(), info.blankId);
    assert.equal(controller.restoreDeletedFile(info), true);
    assert.equal(getFiles().some((file) => file.id === 'html-1'), true);
    assert.equal(getFiles().some((file) => file.id === info.blankId), false);
    assert.equal(getActive(), 'html-1');
});

test('selects the next file of the preferred language after deleting the active file', async () => {
    const { controller, getActive } = await loadController();
    const alternate = controller.createFile('alternate.html', 'html');
    const info = controller.deleteFile('html-1', 'html');
    assert.equal(info.wasActive, true);
    assert.equal(info.nextActiveFile.id, alternate.id);
    assert.equal(getActive(), alternate.id);
});

test('does not change active selection when deleting a non-active file', async () => {
    const { controller, getActive } = await loadController();
    const info = controller.deleteFile('css-1', 'css');
    assert.equal(info.wasActive, false);
    assert.equal(info.nextActiveFile, null);
    assert.equal(getActive(), 'html-1');
});

test('restoring a non-active file does not replace the active file', async () => {
    const { controller, getActive } = await loadController();
    const info = controller.deleteFile('css-1', 'css');
    assert.equal(controller.restoreDeletedFile(info), true);
    assert.equal(getActive(), 'html-1');
});

test('restoring an active deletion preserves edits made in its replacement file', async () => {
    const { controller, getFiles, getActive } = await loadController();
    const info = controller.deleteFile('html-1', 'html');
    const replacement = getFiles().find((file) => file.id === info.blankId);
    replacement.content = '<h2>New work</h2>';

    assert.equal(controller.restoreDeletedFile(info), true);
    assert.equal(getFiles().find((file) => file.id === info.blankId).content, '<h2>New work</h2>');
    assert.equal(getActive(), 'html-1');
});

test('filters and sorts file snapshots without mutating project order', async () => {
    const { controller, getFiles } = await loadController();
    const before = getFiles().map((file) => file.id);
    assert.deepEqual(
        Array.from(controller.listFiles({ query: 'STYLE', type: 'all', group: 'name' }), (file) => file.id),
        ['css-1']
    );
    assert.deepEqual(
        Array.from(controller.listFiles({ type: 'html', group: 'type' }), (file) => file.id),
        ['html-1']
    );
    assert.deepEqual(getFiles().map((file) => file.id), before);
});

test('maps supported extensions to file types and warns on mismatches', async () => {
    const { controller } = await loadController();
    assert.equal(controller.getTypeFromName('page.HTM'), 'html');
    assert.equal(controller.getTypeFromName('theme.css'), 'css');
    assert.equal(controller.getTypeFromName('module.MJS'), 'js');
    assert.equal(controller.getTypeFromName('notes.txt'), null);
    assert.equal(controller.getExtensionWarning('theme.css', 'css'), '');
    assert.match(controller.getExtensionWarning('theme.js', 'css'), /does not match/);
});
