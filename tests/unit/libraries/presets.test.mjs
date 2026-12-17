import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

test('library presets expose the complete immutable catalog', async () => {
    const source = await readFile(new URL('../../../src/features/libraries/presets.js', import.meta.url), 'utf8');
    const context = vm.createContext({ window: {} });

    vm.runInContext(source, context);

    const presets = JSON.parse(JSON.stringify(context.window.EditorLibraryPresets));
    assert.equal(presets.length, 85);
    assert.equal(new Set(presets.map((preset) => preset.name)).size, 85);
    assert.ok(presets.every((preset) =>
        typeof preset.name === 'string' &&
        typeof preset.desc === 'string' &&
        ['css', 'js'].includes(preset.type) &&
        typeof preset.cdn === 'string' &&
        preset.cdn.startsWith('https://')
    ));
    assert.ok(presets.some((preset) => preset.name === 'Bootstrap 5 CSS'));
    assert.ok(presets.some((preset) => preset.name === 'Pikaday JS'));
    assert.equal(vm.runInContext('Object.isFrozen(window.EditorLibraryPresets)', context), true);
    assert.equal(vm.runInContext('window.EditorLibraryPresets.every(Object.isFrozen)', context), true);
});
