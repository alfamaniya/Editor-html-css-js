#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleWorkspaceSections } from './lib/workspace-header.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const indexPath = resolve(root, 'index.html');
const sources = {
    headerMarkup: 'src/features/workspace/header/header.html',
    leftMenuMarkup: 'src/features/workspace/left-menu/left-menu.html',
    rightMenuMarkup: 'src/features/workspace/right-menu/right-menu.html',
    mainMarkup: 'src/features/workspace/main/main.html',
    footerMarkup: 'src/features/workspace/footer/footer.html'
};

try {
    const [documentHtml, ...markups] = await Promise.all([
        readFile(indexPath, 'utf8'),
        ...Object.values(sources).map(path => readFile(resolve(root, path), 'utf8'))
    ]);
    const sections = Object.fromEntries(Object.keys(sources).map((key, index) => [key, markups[index]]));
    const assembled = assembleWorkspaceSections(documentHtml, sections);
    await writeFile(indexPath, assembled, 'utf8');
    console.log('Assembled header, left menu, right menu, main, and footer from feature sources.');
} catch (error) {
    console.error('Could not assemble workspace sections:', error);
    process.exitCode = 1;
}
