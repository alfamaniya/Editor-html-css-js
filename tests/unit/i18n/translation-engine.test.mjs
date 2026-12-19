import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

async function createEngine(language = 'fa') {
    const window = {};
    vm.runInContext(await readFile(new URL('../../../src/shared/i18n/translation-engine.js', import.meta.url), 'utf8'), vm.createContext({ window }));
    const locales = {
        fa: {
            'Hello': 'سلام',
            'Items: {summary}': 'موارد: {summary}',
            'Found {count} results': 'تعداد {count} نتیجه',
            'Welcome {name}': 'خوش آمدی {name}'
        },
        en: {
            'سلام': 'Hello',
            'موارد: {summary}': 'Items: {summary}',
            'تعداد {count} نتیجه': 'Found {count} results',
            'خوش آمدی {name}': 'Welcome {name}'
        }
    };
    let current = language;
    const engine = window.EditorTranslationEngine.create({ locales, getLanguage: () => current });
    return { engine, setLanguage: value => { current = value; } };
}

test('translates direct dictionary entries and leaves non-string values unchanged', async () => {
    const { engine } = await createEngine('fa');
    assert.equal(engine.translateText('Hello'), 'سلام');
    assert.equal(engine.translateText(42), 42);
    assert.equal(engine.translateText('Unknown'), 'Unknown');
});

test('translates parameterized templates and converts digits for Persian and English', async () => {
    const { engine, setLanguage } = await createEngine('fa');
    assert.equal(engine.translateText('Found 12 results'), 'تعداد ۱۲ نتیجه');
    assert.equal(engine.translateText('Welcome Ali'), 'خوش آمدی Ali');
    setLanguage('en');
    assert.equal(engine.translateText('تعداد ۱۲ نتیجه'), 'Found 12 results');
});

test('translates comma-separated summary placeholders with locale punctuation', async () => {
    const { engine, setLanguage } = await createEngine('fa');
    assert.equal(engine.translateText('Items: Alpha, Beta'), 'موارد: Alpha، Beta');
    setLanguage('en');
    assert.equal(engine.translateText('موارد: Alpha، Beta'), 'Items: Alpha, Beta');
});
