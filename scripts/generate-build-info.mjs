#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'src/shared/build-info.generated.js');
const git = (args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
const commitCount = Number(git(['rev-list', '--count', 'HEAD']));
const lastChangedAt = git(['log', '-1', '--format=%cI']);
const commit = git(['rev-parse', '--short=7', 'HEAD']);

if (!Number.isSafeInteger(commitCount) || commitCount < 1 || !Number.isFinite(Date.parse(lastChangedAt)) || !/^[a-f0-9]{7,40}$/i.test(commit)) {
    throw new Error('Could not derive valid build metadata from Git history.');
}
const metadata = { version: '1.0.' + commitCount, lastChangedAt: new Date(lastChangedAt).toISOString(), commit };
const source = 'window.EditorBuildInfo = Object.freeze(' + JSON.stringify(metadata, null, 2) + ');\n';
await mkdir(path.dirname(output), { recursive: true });
await writeFile(output, source, 'utf8');
console.log('Build metadata generated: ' + metadata.version + ' (' + metadata.commit + ')');
