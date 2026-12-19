#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleWorkspaceHeader } from './lib/workspace-header.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const indexPath = resolve(root, 'index.html');
const headerPath = resolve(root, 'src/features/workspace/header/header.html');

try {
    const [documentHtml, headerMarkup] = await Promise.all([
        readFile(indexPath, 'utf8'),
        readFile(headerPath, 'utf8')
    ]);
    const assembled = assembleWorkspaceHeader(documentHtml, headerMarkup);
    await writeFile(indexPath, assembled, 'utf8');
    console.log('Assembled workspace header from src/features/workspace/header/header.html.');
} catch (error) {
    console.error('Could not assemble workspace header:', error);
    process.exitCode = 1;
}
