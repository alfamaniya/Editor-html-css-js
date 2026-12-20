import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

async function loadImporter() {
    const window = {};
    const context = vm.createContext({ window });
    const markup = await readFile(new URL('../../src/shared/html/markup-tools.js', import.meta.url), 'utf8');
    const importer = await readFile(new URL('../../src/features/import/html-importer.js', import.meta.url), 'utf8');
    vm.runInContext(markup, context);
    vm.runInContext(importer, context);
    return { importer: window.EditorHtmlImporter, markupTools: window.EditorMarkupTools };
}

test('extracts inline styles and classic scripts while preserving the HTML document', async () => {
    const loaded = await loadImporter();
    const importer = loaded.importer;
    const source = '<!doctype html><html><head><title>Demo</title><style>body{color:red}</style></head>' +
        '<body><h1>Hello</h1><script>window.ready = true;</script></body></html>';
    const result = importer.extract(source, loaded.markupTools);
    assert.equal(result.valid, true);
    assert.ok(result.html.includes('</h1>'));
    assert.doesNotMatch(result.html, /<style|<script>/);
    assert.equal(result.css, 'body{color:red}');
    assert.equal(result.js, 'window.ready = true;');
});

test('keeps external assets, JSON scripts, and template contents in HTML', async () => {
    const loaded = await loadImporter();
    const importer = loaded.importer;
    const source = '<html><head><link rel="stylesheet" href="app.css">' +
        '<script src="app.js"></script><script type="application/ld+json">{"x":1}</script>' +
        '<template><style>.inside{}</style><script>notRun()</script></template></head><body></body></html>';
    const result = importer.extract(source, loaded.markupTools);
    assert.equal(result.valid, true);
    assert.match(result.html, /href="app.css"/);
    assert.match(result.html, /src="app.js"/);
    assert.ok(result.html.includes('application/ld+json'));
    assert.match(result.html, /<template>/);
    assert.equal(result.css, '');
    assert.equal(result.js, '');
});

test('rejects empty input and non-document markup', async () => {
    const loaded = await loadImporter();
    const importer = loaded.importer;
    assert.equal(importer.extract('', loaded.markupTools).valid, false);
    assert.equal(importer.extract('<div>fragment</div>', loaded.markupTools).valid, false);
});
