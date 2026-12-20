#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleWorkspaceHeader, assembleWorkspaceRails } from './lib/workspace-header.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const indexPath = resolve(root, 'index.html');
const headerPath = resolve(root, 'src/features/workspace/header/header.html');
const railsPath = resolve(root, 'src/features/workspace/rails/workspace-rails.html');

try {
    const [documentHtml, headerMarkup, railsMarkup] = await Promise.all([
        readFile(indexPath, 'utf8'),
        readFile(headerPath, 'utf8'),
        readFile(railsPath, 'utf8')
    ]);
    const withHeader = assembleWorkspaceHeader(documentHtml, headerMarkup);
    const assembled = assembleWorkspaceRails(withHeader, railsMarkup);
    await writeFile(indexPath, assembled, 'utf8');
    console.log('Assembled workspace header and side rails from their feature sources.');
} catch (error) {
    console.error('Could not assemble workspace header:', error);
    process.exitCode = 1;
}
