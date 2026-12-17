import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

async function loadMarkupTools() {
    const context = vm.createContext({ window: {} });
    const source = await readFile(new URL('../../../src/shared/html/markup-tools.js', import.meta.url), 'utf8');
    vm.runInContext(source, context);
    return context.window.EditorMarkupTools;
}

test('markup scanner preserves quoted delimiters and extracts only real style/script blocks', async () => {
    const tools = await loadMarkupTools();
    const source = '<!DOCTYPE html><!-- <script>ignored()</script> --><div title="a > b">' +
        '<style media="screen">.box { color: red; }</style>' +
        '<script>if (a < b) run();</script>' +
        '<textarea><style>not a block</style></textarea><img src="x.png"></div>';
    const result = tools.scanMarkupForPaste(source);

    assert.equal(result.invalid, false);
    assert.equal(result.hasDoctype, true);
    assert.deepEqual(Array.from(result.blocks, (block) => block.name), ['style', 'script']);
    assert.equal(result.blocks[0].attrs.media, 'screen');
    assert.ok(result.tags.some((tag) => tag.name === 'img'));
    assert.equal(tools.containsDocumentStructure(source), true);
});

test('markup scanner rejects incomplete comments, quoted tags, and raw-text blocks', async () => {
    const tools = await loadMarkupTools();
    for (const source of ['<!-- open', '<div title="open', '<div', '<script>open']) {
        assert.equal(tools.scanMarkupForPaste(source).invalid, true, source);
    }
    assert.equal(tools.containsDocumentStructure('<div><span>fragment</span></div>'), false);
    assert.equal(tools.containsDocumentStructure('<html><body>page</body></html>'), true);
});

test('code comparison normalization converts line endings and trims outer whitespace', async () => {
    const tools = await loadMarkupTools();
    assert.equal(tools.normalizeCodeForComparison('  a\r\nb\r  '), 'a\nb');
    assert.equal(tools.normalizeCodeForComparison(null), '');
});
