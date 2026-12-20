import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';

const root = new URL('../../', import.meta.url);
const sectionFiles = [
    'src/workspace/sections/header/header.html',
    'src/workspace/sections/header/header.css',
    'src/workspace/sections/header/header.js',
    'src/workspace/sections/footer/footer.html',
    'src/workspace/sections/left-menu/left-menu.html',
    'src/workspace/sections/right-menu/right-menu.html',
    'src/workspace/sections/main/main.html',
    'src/workspace/sections/main/main.css'
];

test('keeps all five structural page sections under the workspace sections root', async () => {
    for (const path of sectionFiles) {
        await access(new URL(path, root));
    }
});

test('keeps feature behavior modules separate from structural page sections', async () => {
    const featurePaths = [
        'src/features/workspace/app-menu/app-menu-controller.js',
        'src/features/workspace/file-manager/file-manager-controller.js',
        'src/features/workspace/search/search-header.js',
        'src/features/workspace/rails/workspace-rails.js',
        'src/features/workspace/side-panels/side-panels.js'
    ];
    for (const path of featurePaths) await access(new URL(path, root));
});

test('uses the new section paths in the runtime shell and both assemblers', async () => {
    const files = [
        'index.html',
        'scripts/assemble-workspace-header.mjs',
        'scripts/build-test-editor.mjs'
    ];
    const contents = await Promise.all(files.map(path => readFile(new URL(path, root), 'utf8')));
    const combined = contents.join('\n');
    for (const path of sectionFiles) {
        if (path.endsWith('.html') || path.endsWith('.css') || path.endsWith('.js')) {
            if (path.endsWith('header.html') || path.endsWith('footer.html') ||
                path.endsWith('left-menu.html') || path.endsWith('right-menu.html') ||
                path.endsWith('main.html') || path.endsWith('header.css') ||
                path.endsWith('main.css') || path.endsWith('header.js')) {
                assert.ok(combined.includes(path), 'Missing section reference: ' + path);
            }
        }
    }
    assert.doesNotMatch(combined, /src\/features\/workspace\/(?:header|footer|left-menu|right-menu|main)\//);
});
