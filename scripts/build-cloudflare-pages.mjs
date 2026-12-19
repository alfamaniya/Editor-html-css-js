import { access, cp, mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
await import('./generate-build-info.mjs');
const outputDirectory = path.resolve(repositoryRoot, 'dist');

if (outputDirectory !== path.join(repositoryRoot, 'dist') || outputDirectory === repositoryRoot) {
  throw new Error('Refusing to clean an unexpected build output directory.');
}

const runtimeEntries = ['index.html', 'style.css', 'script.js', 'locales', 'src'];
const requiredFiles = [
  'index.html',
  'style.css',
  'script.js',
  'src/features/editor/syntax-highlighter.js',
  'src/features/editor/editor-history.js',
  'src/features/workspace/app-menu/app-menu-controller.js',
  'src/features/workspace/keyboard-shortcuts.js',
  'src/features/workspace/layout-controller.js',
  'src/shared/build-info.generated.js',
  'src/shared/build-info.js',
  'locales/fa.js',
  'locales/en.js',
  'src/features/element-inspector/element-inspector.js',
  'src/features/element-inspector/preview-bridge.js',
  'src/features/element-inspector/source-resolver.js',
  'src/features/element-inspector/element-inspector.css'
];

await rm(outputDirectory, { recursive: true, force: true });
await mkdir(outputDirectory, { recursive: true });

for (const entry of runtimeEntries) {
  const source = path.join(repositoryRoot, entry);
  const destination = path.join(outputDirectory, entry);
  await access(source);
  await cp(source, destination, {
    recursive: true,
    filter: (sourcePath) => {
      const name = path.basename(sourcePath);
      return name !== 'README.md' && name !== '.gitkeep';
    }
  });
}

for (const relativePath of requiredFiles) {
  await access(path.join(outputDirectory, relativePath));
}

const excludedRepositoryPaths = ['.github', 'docs', 'tests', 'scripts', 'package.json', 'package-lock.json', 'PROJECT_CONTEXT.md', 'CHANGELOG.md'];
for (const relativePath of excludedRepositoryPaths) {
  try {
    await access(path.join(outputDirectory, relativePath));
    throw new Error('Unexpected non-runtime path in deployment output: ' + relativePath);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

await writeFile(path.join(outputDirectory, '.nojekyll'), '');
console.log('Cloudflare Pages output prepared at dist.');
