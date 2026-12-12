#!/usr/bin/env node
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const workflows = [
    '.github/workflows/check-index.yml',
    '.github/workflows/deploy-pages.yml',
    '.github/workflows/company-delivery.yml'
];
const contents = workflows.map((path) => ({ path, source: readFileSync(path, 'utf8') }));

for (const { path, source } of contents) {
    const usesLines = source.split('\n').filter((line) => /^\s*uses:\s*/.test(line));
    assert.ok(usesLines.length > 0, path + ' must declare at least one action.');
    for (const line of usesLines) {
        assert.match(
            line,
            /^\s*uses:\s*[\w.-]+\/[\w.-]+@[a-f0-9]{40}\s+#\s+v\d+(?:\.\d+){0,2}\s*$/,
            'Every external action must be pinned to a full commit SHA and annotated with its reviewed release: ' + line.trim()
        );
    }
    assert.doesNotMatch(source, /permissions:\s*write-all/);
}

const quality = contents.find((item) => item.path.endsWith('check-index.yml')).source;
const delivery = contents.find((item) => item.path.endsWith('company-delivery.yml')).source;
const pages = contents.find((item) => item.path.endsWith('deploy-pages.yml')).source;

assert.match(quality, /node-version:\s*26\b/);
assert.match(delivery, /node-version:\s*26\b/);
assert.match(pages, /pages:\s*write/);
assert.match(pages, /id-token:\s*write/);
assert.match(pages, /contents:\s*read/);
assert.doesNotMatch(pages, /actions:\s*write/);
assert.doesNotMatch(delivery, /permissions:\s*write-all/);
assert.match(delivery, /dawidd6\/action-send-mail@[a-f0-9]{40}\s+#\s+v23/);

console.log('Passed full-SHA action pin, Node.js runtime, and least-privilege workflow checks.');
