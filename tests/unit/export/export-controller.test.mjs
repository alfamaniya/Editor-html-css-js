import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

class FakeBlob {
    constructor(parts, options) { this.parts = parts; this.type = options.type; }
}

async function loadExport() {
    const timers = [];
    const toasts = [];
    let clicks = 0;
    const URLApi = {
        createObjectURL: () => 'blob:test-export',
        revokeObjectURL: () => {}
    };
    const body = {
        appendChild(anchor) { anchor.parentNode = body; },
        removeChild(anchor) { anchor.parentNode = null; }
    };
    const document = {
        body,
        createElement: () => ({
            style: {},
            click() { clicks++; },
            parentNode: null
        })
    };
    const window = {
        document,
        URL: URLApi,
        Blob: FakeBlob,
        setTimeout(callback, delay) { timers.push({ callback, delay }); return timers.length; }
    };
    const context = vm.createContext({ window });
    const source = await readFile(new URL('../../../src/features/export/export-controller.js', import.meta.url), 'utf8');
    vm.runInContext(source, context);
    const projectPort = {
        getSnapshot: () => ({
            activeFileId: 'html-1',
            files: [{ id: 'html-1', name: 'my page.html', type: 'html', content: '<p>hi</p>' }]
        })
    };
    const documentBuilder = {
        buildDocument: () => '<html>built</html>',
        buildAllCssCombined: () => 'body{}',
        buildAllJsCombined: () => 'run();',
        getLastExportDependencyWarnings: () => [],
        safeCommentLabel: (value) => String(value).replace(/\\*\\//g, '* /')
    };
    const controller = window.EditorExportController.create({
        window, document, URL: URLApi, Blob: FakeBlob, projectPort, documentBuilder,
        getEnabledLibraries: () => [{ name: 'Library', type: 'css', code: '.lib{}' }],
        showToast: (message, type) => toasts.push({ message, type }),
        setTimeout: (callback, delay) => { timers.push({ callback, delay }); return timers.length; }
    });
    return { controller, timers, toasts, get clicks() { return clicks; } };
}

test('Export Controller sanitizes filenames and downloads a standalone document', async () => {
    const harness = await loadExport();
    assert.equal(harness.controller.sanitizeFilename(' A/B ? '), 'A-B');
    assert.equal(harness.controller.getDownloadBaseName(), 'my-page');
    harness.controller.downloadSingle('my page');
    assert.equal(harness.clicks, 1);
    assert.equal(harness.toasts.at(-1).type, 'info');
    assert.equal(harness.timers[0].delay, 60000);
});

test('Export Controller prepares the four-file bundle and spaces browser downloads', async () => {
    const harness = await loadExport();
    harness.controller.downloadBundle('project');
    assert.equal(harness.toasts.at(-1).type, 'info', harness.toasts.at(-1).message);
    assert.deepEqual(harness.timers.slice(0, 4).map((timer) => timer.delay), [0, 300, 600, 900]);
    assert.equal(harness.toasts.at(-1).type, 'info');
    harness.timers.slice(0, 4).forEach((timer) => timer.callback());
    assert.equal(harness.clicks, 4);
});
