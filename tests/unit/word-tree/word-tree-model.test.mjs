import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

async function loadModel(data) {
    const window = { EDITOR_INTELLISENSE_DATA: data };
    const context = vm.createContext({ window });
    for (const file of ['word-tree-data.js', 'word-tree-model.js']) {
        vm.runInContext(await readFile(new URL('../../../src/features/word-tree/' + file, import.meta.url), 'utf8'), context);
    }
    return window.EditorWordTreeModel.create({ data });
}

const data = {
    htmlTags: ['div', 'img'], htmlAttributes: ['class', 'id'],
    htmlAttrsByTag: { div: ['role'], img: ['src', 'alt'] }, htmlAbbreviations: [],
    cssProperties: ['display', 'color'], cssValues: { display: ['flex'], color: ['red'] },
    cssAtRules: ['@media'], cssPseudoClasses: [':hover'], cssPseudoElements: ['::before'],
    cssFunctions: ['calc()'], cssUnits: ['px'], cssAbbreviations: [],
    jsWords: ['const', 'Object'], jsMembers: { Array: ['map'] },
    snippets: { html: [], css: [], js: [] }, symbols: { html: [], css: [], js: [] }, nextWordRules: { html: [], css: [], js: [] }
};

test('builds independent HTML, CSS, and JavaScript branches from live suggestion data', async () => {
    const model = await loadModel(JSON.parse(JSON.stringify(data)));
    const tree = model.buildTree();
    assert.deepEqual(JSON.parse(JSON.stringify(tree.map(x => x.name))), ['HTML', 'CSS', 'JavaScript']);
    assert.ok(model.countWords(tree[0]) > 0);
    assert.ok(model.countWords(tree[1]) > 0);
    assert.ok(model.countWords(tree[2]) > 0);
});

test('filters the tree without mutating the source model and counts branches', async () => {
    const model = await loadModel(JSON.parse(JSON.stringify(data)));
    const tree = model.buildTree();
    const originalCount = model.countWords(tree[0]);
    const filtered = model.filterTree(tree[0], 'img');
    assert.ok(filtered);
    assert.equal(filtered.name, 'HTML');
    assert.ok(model.countWords(filtered) >= 1);
    assert.ok(model.countBranches(tree[0]) >= model.countBranches(filtered));
    assert.equal(model.countWords(tree[0]), originalCount);
});

test('creates representative code samples and localized explanations for known items', async () => {
    const model = await loadModel(JSON.parse(JSON.stringify(data)));
    const tree = model.buildTree();
    const html = tree[0].children.find(group => group.name === 'Elements').children.find(item => item.name === 'img');
    const js = tree[2].children.find(group => group.name === 'Language & Browser API Words').children.find(item => item.name === 'Object');
    assert.match(html.code, /<img/);
    assert.match(model.localizedDescription(js), /ابزارهای کار با شیءها/);
});
