/* Backup data collection and restore planning service. */
(function (global) {
    'use strict';

    function create(options) {
        options = options || {};
        var window = options.window || global;
        var document = options.document || global.document;
        var schema = options.schema;
        var KEYS = options.keys;
        var LABELS = options.labels;
        var MERGEABLE = options.mergeable;
        var DEFAULT_SETTINGS = options.defaultSettings;
        var FORMAT = options.format;
        var VERSION = options.version;
        var APP_ID = options.appId;

        if (!schema || !KEYS || !LABELS || !DEFAULT_SETTINGS) {
            throw new Error('Backup data service requires schema and storage contracts.');
        }

        var error = schema.error;
        var assert = schema.assert;
        var own = schema.own;
        var clone = schema.clone;
        var normalizeSettings = schema.normalizeSettings;
        var normalizeProject = schema.normalizeProject;
        var normalizeLibraries = schema.normalizeLibraries;
        var normalizeWordSnapshot = schema.normalizeWordSnapshot;
        var normalizeQuickItems = schema.normalizeQuickItems;
        var normalizeBuiltinConfig = schema.normalizeBuiltinConfig;
        var validateBackupPayload = schema.validateBackupPayload;
        var mergeSection = schema.mergeSection;

            function getStorage() {
                try { return window.localStorage; }
                catch (e) { error('دسترسی به حافظهٔ محلی مرورگر ممکن نیست.'); }
            }
            function rawValue(key) {
                var value = getStorage().getItem(key);
                return value === null ? null : value;
            }
            function jsonValue(key, fallback) {
                var raw = rawValue(key);
                if (raw === null) return clone(fallback);
                try { return JSON.parse(raw); }
                catch (e) { error('دادهٔ ذخیره‌شده قابل خواندن نیست؛ برای جلوگیری از بازیابی ناسالم عملیات متوقف شد.'); }
            }
            function setChange(changes, key, value) {
                changes[key] = value === null ? null : (typeof value === 'string' ? value : JSON.stringify(value));
            }
            function quickFallback() { return { html: [], css: [], js: [] }; }
            function builtinFallback() {
                return { html: { deleted: [], overrides: {} }, css: { deleted: [], overrides: {} }, js: { deleted: [], overrides: {} } };
            }
            function wordsFallback() { return { version: 1, data: {}, customBanks: [], categoryLabels: {} }; }
        
            function settingsSection() {
                var bridge = window.EditorBackupAPI || {};
                var values = typeof bridge.getSettings === 'function'
                    ? bridge.getSettings() : jsonValue(KEYS.settings, DEFAULT_SETTINGS);
                var uiData = jsonValue(KEYS.wordUi, { treeWidth: 36 });
                var width = uiData && Number.isFinite(Number(uiData.treeWidth)) ? Number(uiData.treeWidth) : 36;
                var tab = typeof bridge.getActiveTab === 'function' ? bridge.getActiveTab() : rawValue(KEYS.tab);
                if (['html', 'css', 'js', 'libs', 'help'].indexOf(tab) === -1) tab = 'html';
                var explorer = rawValue(KEYS.explorer);
                if (explorer !== '0' && explorer !== '1') explorer = null;
                return {
                    values: normalizeSettings(values),
                    ui: {
                        activeTab: tab,
                        fileExplorerCollapsed: explorer,
                        suggestionManagerTreeWidth: Math.max(25, Math.min(65, width))
                    }
                };
            }
            function projectSection() {
                var bridge = window.EditorBackupAPI || {};
                var value = typeof bridge.getProject === 'function' ? bridge.getProject() : jsonValue(KEYS.project, null);
                assert(value, 'پروژهٔ فعلی در دسترس نیست؛ پشتیبان‌گیری از پروژه متوقف شد.');
                return { value: normalizeProject(value) };
            }
            function librariesSection() {
                var bridge = window.EditorBackupAPI || {};
                var value = typeof bridge.getLibraries === 'function' ? bridge.getLibraries() : jsonValue(KEYS.libraries, []);
                return { items: normalizeLibraries(value) };
            }
            function wordsSection() {
                return { value: normalizeWordSnapshot(jsonValue(KEYS.words, wordsFallback())) };
            }
            function quickSection() {
                return {
                    items: normalizeQuickItems(jsonValue(KEYS.quick, quickFallback())),
                    builtinConfig: normalizeBuiltinConfig(jsonValue(KEYS.quickBuiltins, builtinFallback()))
                };
            }
        
            function createBackup(names) {
                assert(Array.isArray(names) && names.length > 0, 'حداقل یک بخش را برای پشتیبان‌گیری انتخاب کنید.');
                var sections = {};
                names.forEach(function (name) {
                    assert(own(LABELS, name) && !own(sections, name), 'بخش پشتیبان‌گیری ناشناخته یا تکراری است.');
                    if (name === 'settings') sections[name] = settingsSection();
                    else if (name === 'project') sections[name] = projectSection();
                    else if (name === 'libraries') sections[name] = librariesSection();
                    else if (name === 'suggestedWords') sections[name] = wordsSection();
                    else if (name === 'quickInsert') sections[name] = quickSection();
                });
                return validateBackupPayload({
                    format: FORMAT, schemaVersion: VERSION, createdAt: new Date().toISOString(),
                    app: { id: APP_ID, name: 'ویرایشگر HTML/CSS/JavaScript' }, sections: sections
                });
            }
        
            function currentMergeSection(name) {
                if (name === 'libraries') return { items: normalizeLibraries(jsonValue(KEYS.libraries, [])) };
                if (name === 'quickInsert') return {
                    items: normalizeQuickItems(jsonValue(KEYS.quick, quickFallback())),
                    builtinConfig: normalizeBuiltinConfig(jsonValue(KEYS.quickBuiltins, builtinFallback()))
                };
                if (name === 'suggestedWords') return { value: normalizeWordSnapshot(jsonValue(KEYS.words, wordsFallback())) };
                error('ادغام برای این بخش پشتیبانی نمی‌شود.');
            }
        
            function buildChanges(names, payload, mode) {
                var changes = {};
                names.forEach(function (name) {
                    assert(own(payload.sections, name), 'بخش انتخاب‌شده در فایل پشتیبان وجود ندارد.');
                    var section = payload.sections[name];
                    if (mode === 'merge') section = mergeSection(name, currentMergeSection(name), section);
                    else assert(mode === 'replace', 'روش بازیابی معتبر نیست.');
                    if (name === 'settings') {
                        setChange(changes, KEYS.settings, section.values);
                        setChange(changes, KEYS.appearance, {
                            theme: section.values.theme, accentColor: section.values.accentColor, density: section.values.density
                        });
                        setChange(changes, KEYS.font, section.values.fontSize);
                        setChange(changes, KEYS.split, section.values.splitRatio);
                        setChange(changes, KEYS.tab, section.ui.activeTab);
                        setChange(changes, KEYS.explorer, section.ui.fileExplorerCollapsed);
                        setChange(changes, KEYS.wordUi, { treeWidth: section.ui.suggestionManagerTreeWidth });
                    } else if (name === 'project') {
                        setChange(changes, KEYS.project, section.value);
                    } else if (name === 'libraries') {
                        setChange(changes, KEYS.libraries, section.items);
                    } else if (name === 'suggestedWords') {
                        setChange(changes, KEYS.words, section.value);
                    } else if (name === 'quickInsert') {
                        setChange(changes, KEYS.quick, section.items);
                        setChange(changes, KEYS.quickBuiltins, section.builtinConfig);
                    }
                });
                return changes;
            }
        
            function unsavedDraft(names) {
                if (names.indexOf('suggestedWords') !== -1) {
                    var save = document.querySelector('#suggestionManagerModal #smSave');
                    if (save && !save.disabled) return 'ابتدا تغییرات مدیریت کلمات پیشنهادی را ذخیره کنید یا لغو کنید.';
                }
                if (names.indexOf('quickInsert') !== -1) {
                    var label = document.getElementById('quickInsertLabel');
                    var code = document.getElementById('quickInsertCode');
                    var cancel = document.getElementById('btnQuickInsertCancel');
                    if ((label && label.value.trim()) || (code && code.value.trim()) || (cancel && !cancel.hidden)) {
                        return 'ابتدا ویرایش باز فهرست درج سریع را ذخیره یا لغو کنید.';
                    }
                }
                return '';
            }

        return Object.freeze({
            getStorage: getStorage,
            rawValue: rawValue,
            jsonValue: jsonValue,
            settingsSection: settingsSection,
            projectSection: projectSection,
            librariesSection: librariesSection,
            wordsSection: wordsSection,
            quickSection: quickSection,
            createBackup: createBackup,
            currentMergeSection: currentMergeSection,
            buildChanges: buildChanges,
            unsavedDraft: unsavedDraft
        });
    }

    global.EditorBackupData = Object.freeze({ create: create });
})(window);
