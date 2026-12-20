#!/usr/bin/env node
/**
 * Build index-test-etitor.html as a self-contained copy of the editor.
 *
 * The source HTML, stylesheet, and script files remain authoritative.
 * The build fails if an asset is missing, duplicated, external, left unbundled,
 * or different from the source content embedded into the output.
 */
import { readFile, writeFile, rename, rm } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleWorkspaceSections } from './lib/workspace-header.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
await import('./generate-build-info.mjs');
const htmlPath = resolve(root, 'index.html');
const cssFiles = ['src/shared/styles/tokens.css', 'style.css', 'src/shared/styles/workspace-preferences.css', 'src/shared/styles/accessibility.css', 'src/shared/ui/toast.css', 'src/features/editor/color-picker.css', 'src/features/help/help.css', 'src/features/libraries/library-manager.css', 'src/features/suggestions/intellisense.css', 'src/features/word-tree/word-tree.css', 'src/features/quick-insert/quick-insert.css', 'src/features/workspace/toolbar/toolbar-sidebar.css', 'src/features/workspace/file-manager/file-manager.css', 'src/features/workspace/search/search-header.css', 'src/features/workspace/header/header.css', 'src/features/workspace/search/editor-search.css', 'src/features/settings/settings.css', 'src/features/suggestions/manager/suggestion-manager.css', 'src/features/backup-restore/backup-restore.css', 'src/features/element-inspector/element-inspector.css', 'src/features/workspace/side-panels/side-panels.css', 'src/features/workspace/rails/workspace-rails.css', 'src/features/workspace/main/main.css'];
const outputPath = resolve(root, 'index-test-etitor.html');
const temporaryPath = outputPath + '.tmp';

const scriptFiles = [
    'src/features/suggestions/data/html-suggestions.js',
    'src/features/suggestions/data/css-suggestions.js',
    'src/features/suggestions/data/js-suggestions.js',
    'src/features/suggestions/manager/suggestion-manager-store.js',
    'src/features/suggestions/manager/suggestion-manager.js',
    'src/features/suggestions/next-word/next-word-html-helpers.js',
    'src/features/suggestions/next-word/next-word-html-rules.js',
    'src/features/suggestions/next-word/next-word-css-rules.js',
    'src/features/suggestions/next-word/next-word-js-rules.js',
    'src/features/suggestions/next-word/next-word-suggestions.js',
    'src/features/suggestions/intellisense-engine.js',
    'src/features/editor/color-picker.js',
    'src/features/workspace/search/editor-search.js',
    'src/features/editor/indentation.js',
    'src/features/editor/editor-history.js',
    'src/features/workspace/app-menu/app-menu-controller.js',
    'src/features/workspace/keyboard-shortcuts.js',
    'src/features/workspace/layout-controller.js',
    'src/shared/html/markup-tools.js',
    'src/features/import/html-importer.js',
    'src/features/editor/paste-handler.js',
    'src/features/preview/document-builder.js',
    'src/features/preview/preview-controller.js',
    'src/features/export/export-controller.js',
    'src/features/quick-insert/quick-insert.js',
    'src/features/workspace/toolbar/toolbar-sidebar.js',
    'src/features/workspace/file-manager/file-manager.js',
    'src/shared/validation/file-name.js',
    'src/features/workspace/file-manager/file-manager-controller.js',
    'src/features/element-inspector/preview-bridge.js',
    'src/features/element-inspector/source-resolver.js',
    'src/features/libraries/presets.js',
    'src/features/libraries/library-manager.js',
    'src/features/editor/syntax-highlighter.js',
    'src/features/workspace/project-storage/project-store.js',
    'src/shared/ui/toast.js',
    'script.js',
    'src/features/element-inspector/element-inspector.js',
    'src/features/settings/settings-store.js',
    'src/features/settings/quick-insert-store.js',
    'src/features/settings/quick-insert-manager.js',
    'src/features/settings/settings.js',
    'src/features/backup-restore/backup-schema.js',
    'src/features/backup-restore/backup-data.js',
    'src/features/backup-restore/backup-restore.js',
    'src/features/word-tree/word-tree-data.js',
    'src/features/word-tree/word-tree-model.js',
    'src/features/word-tree/word-tree.js',
    'src/features/workspace/drawers/drawer-controller.js',
    'src/features/workspace/file-manager/file-manager-drawer.js',
    'src/features/workspace/search/search-header.js',
    'src/features/workspace/header/header.js',
    'src/features/workspace/side-panels/side-panels.js',
    'locales/en.js',
    'locales/fa.js',
    'src/shared/i18n/translation-engine.js',
    'src/shared/i18n/i18n.js',
    'src/shared/build-info.generated.js',
    'src/shared/build-info.js',
    'src/features/workspace/rails/workspace-rails.js'];
const expectedAssetOrder = [...cssFiles, ...scriptFiles];

async function readText(path) {
    const content = await readFile(path, 'utf8');
    if (!content.trim()) throw new Error('Required source file is empty: ' + path);
    return content;
}

function replaceExactlyOnce(source, regex, replacement, label) {
    const flags = regex.flags.includes('g') ? regex.flags : regex.flags + 'g';
    const matches = source.match(new RegExp(regex.source, flags)) || [];
    if (matches.length !== 1) {
        throw new Error('Expected exactly one ' + label + '; found ' + matches.length + '.');
    }
    return source.replace(regex, () => replacement);
}

function escapeInlineScript(source) {
    // One backslash protects the HTML parser boundary while preserving JS semantics.
    const escapedClosingTag = '<' + String.fromCharCode(92) + '/';
    return source.replace(/<\/script/gi, (match) => escapedClosingTag + match.slice(2));
}

function escapeInlineStyle(source) {
    // Prevent a CSS string/comment from ending the generated style element.
    const escapedClosingTag = '<' + String.fromCharCode(92) + '/';
    return source.replace(/<\/style/gi, (match) => escapedClosingTag + match.slice(2));
}

function readAttribute(tag, name) {
    const pattern = new RegExp(
        '\\b' + name + '\\s*=\\s*(?:"([^"]*)"|\\x27([^\\x27]*)\\x27|([^\\s>]+))',
        'i'
    );
    const match = tag.match(pattern);
    return match ? (match[1] ?? match[2] ?? match[3] ?? '').trim() : null;
}

function isExternalReference(reference) {
    return /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(reference);
}

function normalizeReference(reference) {
    const withoutQueryOrHash = reference.split(/[?#]/, 1)[0];
    let decoded;
    try {
        decoded = decodeURIComponent(withoutQueryOrHash);
    } catch {
        throw new Error('A local asset URL contains invalid percent-encoding: ' + reference);
    }
    return decoded.replace(/\\/g, '/').replace(/^\/+/, '');
}

// Read actual markup tags while skipping script/style bodies. This prevents
// HTML-looking strings in JavaScript examples from being mistaken for page markup.
function collectAssetReferences(markup) {
    const references = [];
    const tagPattern = /<!--[\s\S]*?-->|<![^>]*>|<\?[\s\S]*?\?>|<\/?([a-zA-Z][\w:.-]*)\b[^>]*>/g;
    let match;

    while ((match = tagPattern.exec(markup)) !== null) {
        const token = match[0];
        if (token.startsWith('<!--') || token.startsWith('<!') || token.startsWith('<?')) continue;

        const name = match[1].toLowerCase();
        const closing = /^<\s*\//.test(token);

        if (!closing && (name === 'script' || name === 'style')) {
            if (name === 'script') {
                const reference = readAttribute(token, 'src');
                if (reference) references.push({ kind: 'script', reference });
            }

            const closePattern = new RegExp('</\\s*' + name + '\\s*>', 'ig');
            closePattern.lastIndex = tagPattern.lastIndex;
            const close = closePattern.exec(markup);
            if (!close) throw new Error('Missing closing tag for <' + name + '>.');
            tagPattern.lastIndex = close.index + close[0].length;
            continue;
        }

        if (!closing && name === 'link') {
            const reference = readAttribute(token, 'href');
            if (reference) references.push({ kind: 'link', reference });
        }
    }

    return references;
}

function assertSourceAssetContract(html) {
    const references = collectAssetReferences(html);
    const external = references.filter((item) => isExternalReference(item.reference));
    if (external.length) {
        throw new Error(
            'Standalone output must not depend on external script/link assets: ' +
            external.map((item) => item.reference).join(', ')
        );
    }

    const paths = references.map((item) => normalizeReference(item.reference));
    if (JSON.stringify(paths) !== JSON.stringify(expectedAssetOrder)) {
        throw new Error(
            'The local script/stylesheet references in index.html do not match the build manifest. ' +
            'Expected: ' + expectedAssetOrder.join(', ') + '. Found: ' + paths.join(', ') +
            '. Update the build manifest before generating the standalone file.'
        );
    }
}

function assertNoUnbundledAssets(html) {
    const references = collectAssetReferences(html);
    if (references.length) {
        throw new Error(
            'Standalone HTML still contains script/link asset references: ' +
            references.map((item) => item.reference).join(', ')
        );
    }
}

function assertEmbeddedAssetsMatch(html, expectedContent) {
    const found = new Map();
    const patterns = [
        /<style\b[^>]*\bdata-bundled-from="([^"]+)"[^>]*>([\s\S]*?)<\/style\s*>/gi,
        /<script\b[^>]*\bdata-bundled-from="([^"]+)"[^>]*>([\s\S]*?)<\/script\s*>/gi
    ];

    for (const pattern of patterns) {
        let match;
        while ((match = pattern.exec(html)) !== null) {
            const file = match[1];
            if (found.has(file)) throw new Error('The asset was embedded more than once: ' + file);
            found.set(file, match[2]);
        }
    }

    if (found.size !== expectedContent.size) {
        throw new Error(
            'Standalone asset count mismatch. Expected ' + expectedContent.size +
            ', found ' + found.size + '.'
        );
    }

    for (const [file, content] of expectedContent) {
        if (!found.has(file)) throw new Error('Missing embedded asset marker: ' + file);
        if (found.get(file) !== '\n' + content + '\n') {
            throw new Error('Embedded content does not match the source file: ' + file);
        }
    }
}

async function build() {
    let html = await readText(htmlPath);
    const sectionPaths = {
        headerMarkup: 'src/features/workspace/header/header.html',
        leftMenuMarkup: 'src/features/workspace/left-menu/left-menu.html',
        rightMenuMarkup: 'src/features/workspace/right-menu/right-menu.html',
        mainMarkup: 'src/features/workspace/main/main.html',
        footerMarkup: 'src/features/workspace/footer/footer.html'
    };
    const sectionSources = await Promise.all(Object.values(sectionPaths).map(path => readText(resolve(root, path))));
    const sections = Object.fromEntries(Object.keys(sectionPaths).map((key, index) => [key, sectionSources[index]]));
    html = assembleWorkspaceSections(html, sections);
    const expectedContent = new Map();

    assertSourceAssetContract(html);

    const doctype = html.match(/<!doctype\s+html\s*>/gi) || [];
    if (doctype.length !== 1) {
        throw new Error('index.html must contain exactly one HTML doctype; found ' + doctype.length + '.');
    }

    const banner = '<!-- AUTO-GENERATED by scripts/build-test-editor.mjs. Edit the source files, not this bundle. -->';
    html = replaceExactlyOnce(
        html,
        /<!doctype\s+html\s*>/i,
        doctype[0] + '\n' + banner,
        'DOCTYPE declaration'
    );

    const placeholders = new Map();

    // Replace every source reference before inserting any asset body. This prevents
    // markup-like strings inside embedded JavaScript from interfering with replacement.
    for (const filename of cssFiles) {
        const css = await readText(resolve(root, filename));
        const escapedFilename = filename.replace(/\./g, '\\.');
        const stylesheetTag = new RegExp('<link rel="stylesheet" href="' + escapedFilename + '(?:\\?[^"]*)?">', 'g');
        const placeholder = '__STANDALONE_ASSET_' + filename.replace(/\W/g, '_') + '__';
        html = replaceExactlyOnce(html, stylesheetTag, placeholder, 'stylesheet reference to ' + filename);
        const escapedCss = escapeInlineStyle(css);
        expectedContent.set(filename, escapedCss);
        placeholders.set(placeholder, '<style data-bundled-from="' + filename + '">\n' + escapedCss + '\n</style>');
    }

    for (const filename of scriptFiles) {
        const script = await readText(resolve(root, filename));
        const escapedFilename = filename.replace(/\./g, '\\.');
        const scriptTag = new RegExp('<script\\s+src=["\\x27]' + escapedFilename + '(?:\\?[^"\\x27]*)?["\\x27]\\s*>\\s*</script\\s*>', 'i');
        const placeholder = '__STANDALONE_ASSET_' + filename.replace(/\W/g, '_') + '__';
        html = replaceExactlyOnce(html, scriptTag, placeholder, 'script reference to ' + filename);
        const escapedScript = escapeInlineScript(script);
        expectedContent.set(filename, escapedScript);
        placeholders.set(placeholder, '<script data-bundled-from="' + filename + '">\n' + escapedScript + '\n</script>');
    }

    for (const [placeholder, markup] of placeholders) {
        if (!html.includes(placeholder)) throw new Error('Missing asset placeholder: ' + placeholder);
        const position = html.lastIndexOf(placeholder);
        html = html.slice(0, position) + markup + html.slice(position + placeholder.length);
    }

    assertNoUnbundledAssets(html);
    assertEmbeddedAssetsMatch(html, expectedContent);

    await rm(temporaryPath, { force: true });
    await writeFile(temporaryPath, html, 'utf8');
    await rename(temporaryPath, outputPath);

    console.log(
        'Built and validated ' + outputPath + ' (' +
        Buffer.byteLength(html, 'utf8') + ' bytes, ' + expectedContent.size +
        ' embedded assets).'
    );
}

build().catch(async (error) => {
    console.error('Could not build the standalone test editor:', error);
    try { await rm(temporaryPath, { force: true }); } catch {}
    process.exitCode = 1;
});
