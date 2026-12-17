import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('../../../src/features/editor/syntax-highlighter.js', import.meta.url), 'utf8');
const window = {};
vm.runInNewContext(source, { window });
const highlighter = window.EditorSyntaxHighlighter;

test('exposes only supported language highlighters', () => {
    assert.equal(typeof highlighter.get('html'), 'function');
    assert.equal(typeof highlighter.get('css'), 'function');
    assert.equal(typeof highlighter.get('js'), 'function');
    assert.equal(highlighter.get('unknown'), null);
});

test('highlights HTML tags, attributes, strings, comments and doctype', () => {
    const result = highlighter.get('html')('<!DOCTYPE html><!-- note --><div class="x">سلام &</div>');
    assert.equal(result,
        '<span class="hl-doctype">&lt;!DOCTYPE html&gt;</span>' +
        '<span class="hl-comment">&lt;!-- note --&gt;</span>' +
        '<span class="hl-tag">&lt;div</span> ' +
        '<span class="hl-attr">class</span>=<span class="hl-string">"x"</span>' +
        '<span class="hl-tag">&gt;</span>سلام &amp;' +
        '<span class="hl-tag">&lt;/div</span><span class="hl-tag">&gt;</span>'
    );
});

test('escapes HTML-sensitive characters in plain text', () => {
    assert.equal(highlighter.get('html')('سلام <script> &'),
        'سلام <span class="hl-tag">&lt;script</span><span class="hl-tag">&gt;</span> &amp;');
});

test('highlights CSS comments, properties, colors and dimensions', () => {
    const result = highlighter.get('css')('/* note */ body { color: #fff; margin: 12px; }');
    assert.match(result, /class="hl-comment"/);
    assert.match(result, /class="hl-attr">color/);
    assert.match(result, /class="hl-num">#fff/);
    assert.match(result, /class="hl-attr">margin/);
    assert.match(result, /class="hl-num">12px/);
});

test('highlights JavaScript keywords, strings, comments and globals', () => {
    const result = highlighter.get('js')('const value = "سلام"; // note\nconsole.log(value);');
    assert.match(result, /class="hl-tag">const/);
    assert.match(result, /class="hl-string">"سلام"/);
    assert.match(result, /class="hl-comment">\/\/ note/);
    assert.match(result, /class="hl-doctype">console/);
});

test('handles empty input and long source without losing content', () => {
    assert.equal(highlighter.get('html')(''), '');
    const sourceText = 'متن فارسی & '.repeat(10000);
    const result = highlighter.get('html')(sourceText);
    assert.equal(result, sourceText.replace(/&/g, '&amp;'));
});
