import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

class FakeDOMParser {
    parseFromString() { return { querySelectorAll: () => [] }; }
}

function createDocument() {
    return {
        createElement() {
            const template = { content: { querySelectorAll: () => [] }, innerHTML: '' };
            return template;
        }
    };
}

async function loadBuilder(snapshot) {
    const window = { EditorMarkupTools: { containsDocumentStructure: () => false, normalizeCodeForComparison: (value) => String(value || '').trim() } };
    const context = vm.createContext({ window });
    const source = await readFile(new URL('../../../src/features/preview/document-builder.js', import.meta.url), 'utf8');
    vm.runInContext(source, context);
    return window.EditorDocumentBuilder.create({
        projectPort: { getSnapshot: () => snapshot },
        markupTools: window.EditorMarkupTools,
        document: createDocument(),
        DOMParser: FakeDOMParser,
        escapeHtml: (value) => String(value),
        getEnabledLibraries: () => [],
        getPreviewBridgeSource: () => ''
    });
}

test('Document Builder exposes safe asset helpers and comment-label escaping', async () => {
    const builder = await loadBuilder({ files: [], documentTitle: 'Demo', headExtras: '' });
    assert.equal(builder.getLocalAssetFilename('./app.js'), 'app.js');
    assert.equal(builder.getLocalAssetFilename('/app.js'), null);
    assert.equal(builder.getLocalAssetFilename('https://example.com/app.js'), null);
    assert.equal(builder.isClassicJavaScriptType('text/javascript; charset=utf-8'), true);
    assert.equal(builder.isClassicJavaScriptType('module'), false);
    assert.equal(builder.safeCommentLabel('A*/\\nB'), 'A* / B');
});

test('Document Builder reads snapshots and composes HTML, CSS, and JavaScript without mutating them', async () => {
    const snapshot = {
        files: [
            { id: 'h', name: 'index.html', type: 'html', content: '<main>Hello</main>' },
            { id: 'c', name: 'style.css', type: 'css', content: '.box { color: red; }' },
            { id: 'j', name: 'script.js', type: 'js', content: 'console.log("ok");' }
        ],
        documentTitle: 'Snapshot title',
        headExtras: ''
    };
    const before = JSON.stringify(snapshot);
    const builder = await loadBuilder(snapshot);
    const html = builder.buildDocument(false);

    assert.match(html, /<title>Snapshot title<\\/title>/);
    assert.match(html, /<main>Hello<\\/main>/);
    assert.match(html, /\\.box \\{ color: red; \\}/);
    assert.match(html, /console\\.log/);
    assert.match(builder.buildAllCssCombined(), /color: red/);
    assert.match(builder.buildAllJsCombined(), /console\\.log/);
    assert.equal(JSON.stringify(snapshot), before);
});
