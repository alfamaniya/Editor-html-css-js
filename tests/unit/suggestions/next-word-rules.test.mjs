import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

async function loadRules() {
    const window = { EDITOR_INTELLISENSE_DATA: { htmlAttrsByTag: { div: ['role'] }, retained: true } };
    const context = vm.createContext({ window });
    const files = [
        'next-word-html-helpers.js', 'next-word-html-rules.js',
        'next-word-css-rules.js', 'next-word-js-rules.js', 'next-word-suggestions.js'
    ];
    for (const file of files) {
        const source = await readFile(new URL('../../../src/features/suggestions/next-word/' + file, import.meta.url), 'utf8');
        vm.runInContext(source, context);
    }
    return window.EDITOR_INTELLISENSE_DATA;
}

test('assembles non-empty HTML, CSS, and JavaScript rule catalogs without replacing other suggestion data', async () => {
    const data = await loadRules();
    assert.equal(data.retained, true);
    assert.ok(data.nextWordRules.html.length > 0);
    assert.ok(data.nextWordRules.css.length > 0);
    assert.ok(data.nextWordRules.js.length > 0);
});

test('HTML tag continuation uses the extracted helper and tag-specific attributes', async () => {
    const data = await loadRules();
    const rule = data.nextWordRules.html.find(item => item.pattern.test('<div'));
    const suggestions = rule.create(['<div', 'div']);
    assert.ok(suggestions.some(item => item.label.includes('role')));
    assert.ok(suggestions.some(item => item.label.includes('</div>')));
});

test('CSS and JavaScript rule catalogs retain their pattern and suggestion contracts', async () => {
    const data = await loadRules();
    const cssRule = data.nextWordRules.css.find(item => item.pattern.test('display'));
    const jsRule = data.nextWordRules.js.find(item => item.pattern.test('Object'));
    assert.ok(cssRule && Array.isArray(cssRule.items));
    assert.ok(jsRule && Array.isArray(jsRule.items));
});
