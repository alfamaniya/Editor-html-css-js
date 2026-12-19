/* Pure backup payload validation, normalization, merge and storage transaction helpers. */
(function (global) {
    'use strict';


    var FORMAT = 'editor-backup';
    var VERSION = 1;
    var APP_ID = 'Editor-html-css-js';
    var MAX_BYTES = 5 * 1024 * 1024;
    var MAX_NODES = 100000;
    var MAX_ITEMS = 10000;
    var MAX_FILE_NAME_LENGTH = Number(global.EDITOR_FILE_NAME_MAX_LENGTH) || 40;
    var LANGS = ['html', 'css', 'js'];
    var SETTINGS_KEYS = [
        'theme', 'accentColor', 'density', 'autoSaveSettings', 'fontSize',
        'lineNumbers', 'wrapLines', 'autocomplete', 'autoPreview',
        'previewDelay', 'splitRatio', 'layout'
    ];
    var DEFAULT_SETTINGS = {
        theme: 'dark', accentColor: 'blue', density: 'normal', autoSaveSettings: 'on',
        fontSize: '15', lineNumbers: 'on', wrapLines: 'off', autocomplete: 'on',
        autoPreview: 'on', previewDelay: '600', splitRatio: '50', layout: 'side-by-side'
    };
    var ALLOWED = {
        theme: ['dark', 'light', 'system'],
        accentColor: ['blue', 'green', 'red', 'yellow'],
        density: ['compact', 'normal', 'comfortable'],
        autoSaveSettings: ['on', 'off'],
        lineNumbers: ['on', 'off'], wrapLines: ['on', 'off'],
        autocomplete: ['on', 'off'], autoPreview: ['on', 'off'],
        previewDelay: ['300', '600', '1000'],
        layout: ['side-by-side', 'stacked']
    };
    var LABELS = {
        settings: 'تنظیمات و ترجیحات محیط',
        project: 'پروژه و فایل‌های ویرایشگر',
        libraries: 'کتابخانه‌های سفارشی',
        suggestedWords: 'بانک‌های کلمات پیشنهادی',
        quickInsert: 'فهرست درج سریع'
    };
    var MERGEABLE = ['libraries', 'suggestedWords', 'quickInsert'];
    var KEYS = {
        settings: 'html-editor-settings-v1',
        appearance: 'html-editor-appearance-v1',
        font: 'html-editor-font',
        tab: 'html-editor-tab',
        split: 'html-editor-split-pos',
        explorer: 'html-editor-file-explorer-collapsed',
        project: 'html-editor-project-v3',
        legacyCode: 'html-editor-code-v2',
        libraries: 'html-editor-libs-v1',
        words: 'html-editor-suggestion-manager-v1',
        wordUi: 'html-editor-suggestion-manager-ui-v1',
        quick: 'html-editor-quick-insert-v1',
        quickBuiltins: 'html-editor-quick-insert-builtins-v1'
    };


    function error(message) { throw new Error(message); }
    function assert(test, message) { if (!test) error(message); }
    function own(object, key) { return Object.prototype.hasOwnProperty.call(object, key); }
    function record(value) {
        return value !== null && typeof value === 'object' && !Array.isArray(value) &&
            Object.prototype.toString.call(value) === '[object Object]';
    }
    function clone(value) { return JSON.parse(JSON.stringify(value)); }
    function canonical(value) {
        if (Array.isArray(value)) return value.map(canonical);
        if (record(value)) {
            var sorted = {};
            Object.keys(value).sort().forEach(function (key) { sorted[key] = canonical(value[key]); });
            return sorted;
        }
        return value;
    }
    function sameJson(left, right) {
        return JSON.stringify(canonical(left)) === JSON.stringify(canonical(right));
    }
    function signature(raw) {
        if (raw === null) return 'null';
        var hash = 2166136261;
        for (var i = 0; i < raw.length; i++) hash = Math.imul(hash ^ raw.charCodeAt(i), 16777619) >>> 0;
        return 'text:' + raw.length + ':' + hash.toString(16);
    }
    function onlyKeys(value, allowed, label) {
        Object.keys(value).forEach(function (key) {
            assert(allowed.indexOf(key) !== -1, label + ' دارای فیلد پشتیبانی‌نشدهٔ «' + key + '» است.');
        });
    }
    function safeKey(key, label) {
        assert(key !== '__proto__' && key !== 'prototype' && key !== 'constructor',
            label + ' دارای کلید ناامن است.');
    }
    function text(value, label, max, emptyAllowed) {
        assert(typeof value === 'string', label + ' باید متن باشد.');
        assert(value.length <= (max || 10000), label + ' از حد مجاز طولانی‌تر است.');
        if (!emptyAllowed) assert(value.trim().length > 0, label + ' نمی‌تواند خالی باشد.');
        return value;
    }
    function inspect(value, state, depth, label) {
        state.nodes++;
        assert(state.nodes <= MAX_NODES, label + ' بیش از حد پیچیده است.');
        assert(depth <= 20, label + ' بیش از حد تو در تو است.');
        if (value === null || typeof value === 'boolean') return;
        if (typeof value === 'string') {
            assert(value.length <= 2 * 1024 * 1024, label + ' شامل متن بیش از حد بزرگ است.');
            return;
        }
        if (typeof value === 'number') {
            assert(Number.isFinite(value), label + ' شامل عدد نامعتبر است.');
            return;
        }
        if (Array.isArray(value)) {
            assert(value.length <= MAX_ITEMS, label + ' تعداد آیتم بیش از حد مجاز دارد.');
            value.forEach(function (item) { inspect(item, state, depth + 1, label); });
            return;
        }
        assert(record(value), label + ' شامل نوع دادهٔ پشتیبانی‌نشده است.');
        Object.keys(value).forEach(function (key) {
            safeKey(key, label);
            inspect(value[key], state, depth + 1, label);
        });
    }

    function normalizeSettings(input) {
        assert(record(input), 'ساختار تنظیمات پشتیبان معتبر نیست.');
        onlyKeys(input, SETTINGS_KEYS, 'تنظیمات');
        var result = {};
        SETTINGS_KEYS.forEach(function (key) {
            assert(own(input, key), 'تنظیم الزامی «' + key + '» در فایل وجود ندارد.');
            var value = String(input[key]);
            if (key === 'fontSize') {
                var font = Number(value);
                assert(Number.isInteger(font) && font >= 10 && font <= 30, 'اندازهٔ قلم خارج از محدودهٔ مجاز است.');
            } else if (key === 'splitRatio') {
                var ratio = Number(value);
                assert(Number.isFinite(ratio) && ratio >= 15 && ratio <= 85, 'نسبت پنل‌ها خارج از محدودهٔ مجاز است.');
            } else {
                assert(ALLOWED[key] && ALLOWED[key].indexOf(value) !== -1,
                    'مقدار تنظیم «' + key + '» پشتیبانی نمی‌شود.');
            }
            result[key] = value;
        });
        return result;
    }

    function normalizeProject(value) {
        assert(record(value), 'بخش پروژه ساختار معتبری ندارد.');
        onlyKeys(value, ['files', 'activeFileId', 'lastActiveByLang', 'documentTitle', 'headExtras'], 'پروژه');
        assert(Array.isArray(value.files) && value.files.length > 0 && value.files.length <= 500,
            'فهرست فایل‌های پروژه خالی یا بیش از حد بزرگ است.');
        var ids = Object.create(null);
        var files = value.files.map(function (file, index) {
            assert(record(file), 'ساختار فایل شمارهٔ ' + (index + 1) + ' معتبر نیست.');
            onlyKeys(file, ['id', 'name', 'type', 'content'], 'فایل پروژه');
            var id = text(file.id, 'شناسهٔ فایل', 100, false).trim();
            assert(id.length > 0, 'شناسهٔ فایل نمی‌تواند خالی باشد.');
            assert(!own(ids, id), 'شناسهٔ تکراری در فایل‌های پروژه وجود دارد.');
            ids[id] = true;
            assert(LANGS.indexOf(file.type) !== -1, 'نوع فایل پروژه پشتیبانی نمی‌شود.');
            return {
                id: id,
                name: text(file.name, 'نام فایل', MAX_FILE_NAME_LENGTH, false).trim(),
                type: file.type,
                content: text(file.content, 'محتوای فایل', 1024 * 1024, true)
            };
        });
        LANGS.forEach(function (lang) {
            assert(files.some(function (file) { return file.type === lang; }),
                'پروژه باید دست‌کم یک فایل معتبر برای زبان ' + lang + ' داشته باشد.');
        });
        assert(typeof value.activeFileId === 'string' && own(ids, value.activeFileId),
            'شناسهٔ فایل فعال به هیچ فایل معتبری اشاره نمی‌کند.');
        assert(record(value.lastActiveByLang), 'ارتباط آخرین فایل فعال هر زبان معتبر نیست.');
        onlyKeys(value.lastActiveByLang, LANGS, 'آخرین فایل فعال');
        var last = {};
        LANGS.forEach(function (lang) {
            var candidate = value.lastActiveByLang[lang];
            if (candidate === null || candidate === undefined || candidate === '') {
                last[lang] = null;
                return;
            }
            assert(typeof candidate === 'string' && own(ids, candidate),
                'شناسهٔ فایل فعال در زبان ' + lang + ' ناشناخته است.');
            var linked = files.find(function (file) { return file.id === candidate; });
            assert(linked && linked.type === lang, 'پیوند فایل فعال با زبان ' + lang + ' ناسازگار است.');
            last[lang] = candidate;
        });
        LANGS.forEach(function (lang) {
            var id = last[lang];
            if (!files.some(function (file) { return file.id === id && file.type === lang; })) {
                last[lang] = (files.find(function (file) { return file.type === lang; }) || {}).id || null;
            }
        });
        return {
            files: files,
            activeFileId: value.activeFileId,
            lastActiveByLang: last,
            documentTitle: text(value.documentTitle === undefined ? 'My Page' : value.documentTitle, 'عنوان سند', 200, true),
            headExtras: text(value.headExtras === undefined ? '' : value.headExtras, 'محتوای تکمیلی head', 100000, true)
        };
    }

    function normalizeLibraries(input) {
        assert(Array.isArray(input) && input.length <= 500, 'فهرست کتابخانه‌های سفارشی معتبر نیست.');
        var ids = Object.create(null);
        return input.map(function (lib, index) {
            assert(record(lib), 'ساختار کتابخانهٔ شمارهٔ ' + (index + 1) + ' معتبر نیست.');
            onlyKeys(lib, ['id', 'name', 'type', 'code', 'enabled'], 'کتابخانه');
            var id = text(lib.id, 'شناسهٔ کتابخانه', 100, false).trim();
            assert(id.length > 0, 'شناسهٔ کتابخانه نمی‌تواند خالی باشد.');
            assert(!own(ids, id), 'شناسهٔ تکراری در کتابخانه‌ها وجود دارد.');
            ids[id] = true;
            assert(lib.type === 'css' || lib.type === 'js', 'نوع کتابخانه فقط می‌تواند CSS یا JavaScript باشد.');
            return {
                id: id,
                name: text(lib.name, 'نام کتابخانه', 100, false).trim().slice(0, 100),
                type: lib.type,
                code: text(lib.code, 'کد کتابخانه', 1024 * 1024, true),
                enabled: lib.enabled === true
            };
        });
    }

    function isReservedTargetKey(key) {
        return key === '__proto__' || key === 'prototype' || key === 'constructor';
    }
    function isValidBankTarget(target, lang) {
        if (typeof target !== 'string' || LANGS.indexOf(lang) === -1 || !target || target.length > 250) return false;
        if (target === 'snippets.' + lang) return true;
        var parts = target.split('.');
        if (parts.length === 1) return !isReservedTargetKey(target) && target.slice(0, 3).toLowerCase() === lang && /^[A-Za-z][A-Za-z0-9_-]*$/.test(target);
        if (parts.length !== 2 || isReservedTargetKey(parts[1])) return false;
        var root = parts[0], key = parts[1];
        if (root === 'cssValues') return lang === 'css' && /^(?:[A-Za-z][A-Za-z0-9_-]*|--[A-Za-z0-9_-]+)$/.test(key);
        if (root === 'htmlAttrsByTag') return lang === 'html' && /^[A-Za-z][A-Za-z0-9-]*$/.test(key);
        if (root === 'jsMembers') return lang === 'js' && /^[A-Za-z_$][A-Za-z0-9_$-]*$/.test(key);
        return false;
    }

    function normalizeBanks(input) {
        assert(Array.isArray(input) && input.length <= 1000, 'تعداد بانک‌های سفارشی بیش از حد مجاز است.');
        var ids = Object.create(null);
        return input.map(function (bank, index) {
            assert(record(bank), 'ساختار بانک سفارشی شمارهٔ ' + (index + 1) + ' معتبر نیست.');
            onlyKeys(bank, ['id', 'name', 'lang', 'target', 'words'], 'بانک سفارشی');
            var id = text(bank.id, 'شناسهٔ بانک', 150, false);
            assert(!own(ids, id), 'شناسهٔ تکراری در بانک‌های سفارشی وجود دارد.');
            ids[id] = true;
            assert(LANGS.indexOf(bank.lang) !== -1, 'زبان بانک سفارشی پشتیبانی نمی‌شود.');
            var target = text(bank.target, 'مسیر مقصد بانک', 250, false);
            assert(isValidBankTarget(target, bank.lang),
                'مسیر مقصد بانک سفارشی معتبر نیست.');
            assert(Array.isArray(bank.words) && bank.words.length <= MAX_ITEMS, 'فهرست کلمات بانک سفارشی معتبر نیست.');
            var wordIds = Object.create(null);
            var words = bank.words.map(function (word) {
                assert(record(word), 'ساختار یک کلمهٔ سفارشی معتبر نیست.');
                onlyKeys(word, ['id', 'label', 'insert', 'description', 'active'], 'کلمهٔ سفارشی');
                var wordId = word.id === undefined || word.id === null ? '' : text(word.id, 'شناسهٔ کلمه', 150, true);
                if (wordId) {
                    assert(!own(wordIds, wordId), 'شناسهٔ تکراری در کلمات یک بانک وجود دارد.');
                    wordIds[wordId] = true;
                }
                return {
                    id: wordId,
                    label: text(word.label, 'عنوان کلمه', 500, false),
                    insert: text(word.insert, 'متن درج‌شوندهٔ کلمه', 100000, true),
                    description: text(word.description === undefined ? '' : word.description, 'توضیحات کلمه', 10000, true),
                    active: word.active !== false
                };
            });
            return { id: id, name: text(bank.name, 'نام بانک سفارشی', 200, false), lang: bank.lang, target: target, words: words };
        });
    }

    function normalizeLabels(input) {
        assert(record(input), 'عنوان‌های سفارشی دسته‌بندی معتبر نیستند.');
        var result = {};
        Object.keys(input).forEach(function (key) {
            safeKey(key, 'عنوان دسته‌بندی');
            text(key, 'شناسهٔ دسته‌بندی', 250, false);
            result[key] = text(input[key], 'عنوان دسته‌بندی', 250, true);
        });
        return result;
    }

    function normalizeWordSnapshot(input) {
        assert(record(input) && input.version === 1 && record(input.data),
            'نسخه یا ساختار بانک کلمات پیشنهادی پشتیبانی نمی‌شود.');
        onlyKeys(input, ['version', 'data', 'customBanks', 'categoryLabels'], 'بانک کلمات پیشنهادی');
        var data = {};
        Object.keys(input.data).forEach(function (key) {
            safeKey(key, 'بانک کلمات پیشنهادی');
            assert(key === 'snippets' || /^(?:html|css|js)[A-Za-z0-9_]*$/.test(key),
                'کلید بانک «' + key + '» در این قالب پشتیبانی نمی‌شود.');
            assert(record(input.data[key]) || Array.isArray(input.data[key]), 'ساختار بانک «' + key + '» معتبر نیست.');
            inspect(input.data[key], { nodes: 0 }, 0, 'بانک «' + key + '»');
            data[key] = clone(input.data[key]);
        });
        return {
            version: 1,
            data: data,
            customBanks: normalizeBanks(input.customBanks === undefined ? [] : input.customBanks),
            categoryLabels: normalizeLabels(input.categoryLabels === undefined ? {} : input.categoryLabels)
        };
    }

    function normalizeQuickItems(input) {
        assert(record(input), 'فهرست درج سریع ساختار معتبری ندارد.');
        onlyKeys(input, LANGS, 'فهرست درج سریع');
        var result = {};
        LANGS.forEach(function (lang) {
            var items = input[lang] === undefined ? [] : input[lang];
            assert(Array.isArray(items) && items.length <= 100, 'در هر زبان حداکثر ۱۰۰ آیتم درج سریع پشتیبانی می‌شود.');
            var ids = Object.create(null);
            result[lang] = items.map(function (item) {
                assert(record(item), 'ساختار یک آیتم درج سریع معتبر نیست.');
                onlyKeys(item, ['id', 'label', 'prefix', 'suffix', 'description'], 'آیتم درج سریع');
                var id = text(item.id, 'شناسهٔ آیتم درج سریع', 150, false);
                assert(!own(ids, id), 'شناسهٔ تکراری در فهرست درج سریع وجود دارد.');
                ids[id] = true;
                return {
                    id: id,
                    label: text(item.label, 'عنوان آیتم درج سریع', 200, false),
                    prefix: text(item.prefix, 'متن اصلی آیتم درج سریع', 5000, true),
                    suffix: text(item.suffix === undefined ? '' : item.suffix, 'پسوند درج سریع', 5000, true),
                    description: text(item.description === undefined ? '' : item.description, 'توضیحات آیتم درج سریع', 1000, true)
                };
            });
        });
        return result;
    }

    function normalizeBuiltinConfig(input) {
        assert(record(input), 'تنظیمات آیتم‌های پیش‌فرض درج سریع معتبر نیست.');
        onlyKeys(input, LANGS, 'تنظیمات آیتم‌های پیش‌فرض درج سریع');
        var result = {};
        LANGS.forEach(function (lang) {
            var section = input[lang] === undefined ? {} : input[lang];
            assert(record(section), 'بخش تنظیمات درج سریع برای ' + lang + ' معتبر نیست.');
            onlyKeys(section, ['deleted', 'overrides'], 'تنظیمات آیتم‌های پیش‌فرض درج سریع');
            var deleted = section.deleted === undefined ? [] : section.deleted;
            assert(Array.isArray(deleted) && deleted.length <= MAX_ITEMS, 'فهرست حذف آیتم‌های پیش‌فرض معتبر نیست.');
            deleted = deleted.map(function (id) {
                text(id, 'شناسهٔ آیتم پیش‌فرض', 150, false);
                assert(new RegExp('^builtin-' + lang + '-\\d+$').test(id),
                    'شناسهٔ آیتم پیش‌فرض با زبان انتخاب‌شده ناسازگار است.');
                return id;
            }).filter(function (id, index, all) { return all.indexOf(id) === index; });
            var overrides = section.overrides === undefined ? {} : section.overrides;
            assert(record(overrides), 'جایگزین‌های آیتم‌های پیش‌فرض معتبر نیستند.');
            var cleanOverrides = {};
            Object.keys(overrides).forEach(function (id) {
                safeKey(id, 'شناسهٔ جایگزین');
                assert(new RegExp('^builtin-' + lang + '-\\d+$').test(id),
                    'شناسهٔ جایگزین با زبان انتخاب‌شده ناسازگار است.');
                var override = overrides[id];
                assert(record(override), 'جایگزین آیتم پیش‌فرض معتبر نیست.');
                onlyKeys(override, ['label', 'prefix', 'suffix', 'description'], 'جایگزین آیتم پیش‌فرض');
                var clean = {};
                ['label', 'prefix', 'suffix', 'description'].forEach(function (key) {
                    if (own(override, key)) clean[key] = text(override[key], 'مقدار جایگزین', 5000, true);
                });
                cleanOverrides[id] = clean;
            });
            result[lang] = { deleted: deleted, overrides: cleanOverrides };
        });
        return result;
    }

    function normalizeSection(name, section) {
        assert(own(LABELS, name), 'بخش پشتیبان‌گیری ناشناخته است.');
        assert(record(section), 'ساختار بخش «' + LABELS[name] + '» معتبر نیست.');
        if (name === 'settings') {
            onlyKeys(section, ['values', 'ui'], 'تنظیمات');
            assert(record(section.ui), 'ترجیحات محیط در فایل پشتیبان معتبر نیست.');
            onlyKeys(section.ui, ['activeTab', 'fileExplorerCollapsed', 'suggestionManagerTreeWidth'], 'ترجیحات محیط');
            assert(['html', 'css', 'js', 'libs', 'help'].indexOf(section.ui.activeTab) !== -1, 'تب فعال پشتیبانی نمی‌شود.');
            var collapsed = section.ui.fileExplorerCollapsed;
            assert(collapsed === null || collapsed === '0' || collapsed === '1', 'وضعیت فهرست فایل‌ها معتبر نیست.');
            var width = Number(section.ui.suggestionManagerTreeWidth);
            assert(Number.isFinite(width) && width >= 25 && width <= 65, 'عرض پنل بانک‌ها خارج از محدودهٔ مجاز است.');
            return { values: normalizeSettings(section.values), ui: {
                activeTab: section.ui.activeTab,
                fileExplorerCollapsed: collapsed,
                suggestionManagerTreeWidth: width
            } };
        }
        if (name === 'project') {
            onlyKeys(section, ['value'], 'پروژه');
            return { value: normalizeProject(section.value) };
        }
        if (name === 'libraries') {
            onlyKeys(section, ['items'], 'کتابخانه‌ها');
            return { items: normalizeLibraries(section.items) };
        }
        if (name === 'suggestedWords') {
            onlyKeys(section, ['value'], 'بانک‌های کلمات پیشنهادی');
            return { value: normalizeWordSnapshot(section.value) };
        }
        if (name === 'quickInsert') {
            onlyKeys(section, ['items', 'builtinConfig'], 'فهرست درج سریع');
            return { items: normalizeQuickItems(section.items), builtinConfig: normalizeBuiltinConfig(section.builtinConfig) };
        }
        error('بخش پشتیبان‌گیری قابل پردازش نیست.');
    }

    function validateBackupPayload(input) {
        assert(record(input), 'ساختار فایل JSON پشتیبان معتبر نیست.');
        onlyKeys(input, ['format', 'schemaVersion', 'createdAt', 'app', 'sections'], 'فایل پشتیبان');
        assert(input.format === FORMAT, 'این فایل متعلق به قالب پشتیبان ویرایشگر نیست.');
        assert(input.schemaVersion === VERSION, 'نسخهٔ قالب پشتیبان ناشناخته است؛ بازیابی متوقف شد.');
        assert(typeof input.createdAt === 'string' &&
            /^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:\d{2})$/.test(input.createdAt) &&
            Number.isFinite(Date.parse(input.createdAt)), 'تاریخ تهیهٔ پشتیبان معتبر نیست.');
        assert(record(input.app), 'مشخصات برنامه در فایل پشتیبان معتبر نیست.');
        onlyKeys(input.app, ['id', 'name'], 'مشخصات برنامه');
        assert(input.app.id === APP_ID, 'فایل پشتیبان برای برنامهٔ دیگری ساخته شده است.');
        text(input.app.name, 'نام برنامه', 150, false);
        assert(record(input.sections), 'فهرست بخش‌های پشتیبان معتبر نیست.');
        var names = Object.keys(input.sections);
        assert(names.length > 0, 'فایل پشتیبان هیچ بخشی ندارد.');
        var sections = {};
        names.forEach(function (name) { sections[name] = normalizeSection(name, input.sections[name]); });
        return {
            format: FORMAT, schemaVersion: VERSION, createdAt: input.createdAt,
            app: { id: APP_ID, name: input.app.name }, sections: sections
        };
    }

    function itemIdentity(item) {
        if (typeof item === 'string') return 's:' + item.toLocaleLowerCase();
        if (record(item)) {
            if (typeof item.id === 'string' && item.id) return 'id:' + item.id;
            if (typeof item.label === 'string' && item.label) return 'label:' + item.label.toLocaleLowerCase();
            if (typeof item.name === 'string' && item.name) return 'name:' + item.name.toLocaleLowerCase();
        }
        return 'json:' + JSON.stringify(item);
    }
    function mergeArray(current, incoming, duplicateLabels) {
        var result = clone(current);
        var seen = Object.create(null);
        result.forEach(function (item) {
            seen[itemIdentity(item)] = true;
            if (duplicateLabels && record(item) && typeof item.label === 'string') {
                seen['label:' + item.label.toLocaleLowerCase()] = true;
            }
        });
        incoming.forEach(function (item) {
            var key = itemIdentity(item);
            var labelKey = duplicateLabels && record(item) && typeof item.label === 'string'
                ? 'label:' + item.label.toLocaleLowerCase() : '';
            if (own(seen, key) || (labelKey && own(seen, labelKey))) return;
            result.push(clone(item));
            seen[key] = true;
            if (labelKey) seen[labelKey] = true;
        });
        return result;
    }
    function mergeJson(current, incoming) {
        if (Array.isArray(current) && Array.isArray(incoming)) return mergeArray(current, incoming, true);
        if (record(current) && record(incoming)) {
            var result = clone(current);
            Object.keys(incoming).forEach(function (key) {
                safeKey(key, 'دادهٔ ادغام');
                if (!own(result, key)) result[key] = clone(incoming[key]);
                else result[key] = mergeJson(result[key], incoming[key]);
            });
            return result;
        }
        return current === undefined ? clone(incoming) : clone(current);
    }
    function mergeSection(name, current, incoming) {
        assert(MERGEABLE.indexOf(name) !== -1,
            'ادغام برای بخش «' + (LABELS[name] || name) + '» پشتیبانی نمی‌شود.');
        var oldValue = normalizeSection(name, current);
        var newValue = normalizeSection(name, incoming);
        if (name === 'libraries') {
            return { items: mergeArray(oldValue.items, newValue.items, false) };
        }
        if (name === 'quickInsert') {
            var items = {};
            var config = {};
            LANGS.forEach(function (lang) {
                items[lang] = mergeArray(oldValue.items[lang], newValue.items[lang], true);
                var oldConfig = oldValue.builtinConfig[lang];
                var newConfig = newValue.builtinConfig[lang];
                var deleted = oldConfig.deleted.concat(newConfig.deleted).filter(function (id, i, all) {
                    return all.indexOf(id) === i;
                });
                var overrides = clone(newConfig.overrides);
                Object.keys(oldConfig.overrides).forEach(function (id) { overrides[id] = clone(oldConfig.overrides[id]); });
                config[lang] = { deleted: deleted, overrides: overrides };
            });
            return { items: items, builtinConfig: config };
        }
        var data = mergeJson(oldValue.value.data, newValue.value.data);
        var banks = mergeArray(oldValue.value.customBanks, newValue.value.customBanks, false);
        var bankIds = Object.create(null);
        var bankNames = Object.create(null);
        banks = banks.filter(function (bank) {
            var id = 'id:' + bank.id;
            var name = 'name:' + bank.name.toLocaleLowerCase();
            if (own(bankIds, id) || own(bankNames, name)) return false;
            bankIds[id] = true;
            bankNames[name] = true;
            return true;
        });
        var labels = clone(newValue.value.categoryLabels);
        Object.keys(oldValue.value.categoryLabels).forEach(function (key) { labels[key] = oldValue.value.categoryLabels[key]; });
        return { value: { version: 1, data: data, customBanks: banks, categoryLabels: labels } };
    }

    function applyStorageChanges(storage, changes) {
        var keys = Object.keys(changes);
        var originals = Object.create(null);
        keys.forEach(function (key) { originals[key] = storage.getItem(key); });
        try {
            keys.forEach(function (key) {
                if (changes[key] === null) storage.removeItem(key);
                else storage.setItem(key, changes[key]);
            });
            keys.forEach(function (key) {
                assert(storage.getItem(key) === changes[key], 'تأیید ذخیره‌سازی برای یک کلید ناموفق بود.');
            });
            return { success: true };
        } catch (writeError) {
            var rollbackFailed = false;
            keys.slice().reverse().forEach(function (key) {
                try {
                    if (originals[key] === null) storage.removeItem(key);
                    else storage.setItem(key, originals[key]);
                    if (storage.getItem(key) !== originals[key]) rollbackFailed = true;
                } catch (rollbackError) { rollbackFailed = true; }
            });
            throw new Error(rollbackFailed
                ? 'ذخیره‌سازی و بازگردانی خودکار کامل نشد. وضعیت داده‌ها را بررسی کنید؛ تضمین بازگشت وجود ندارد.'
                : 'ذخیره‌سازی انجام نشد؛ تغییرات ناقص بازگردانده شدند و داده‌های قبلی حفظ شدند. ' +
                    (writeError && writeError.message ? writeError.message : 'خطای ناشناخته'));
        }
    }


    global.EditorBackupSchema = Object.freeze({
        schemaVersion: VERSION,
        sectionNames: clone(LABELS),
        error: error,
        assert: assert,
        own: own,
        record: record,
        clone: clone,
        canonical: canonical,
        sameJson: sameJson,
        signature: signature,
        onlyKeys: onlyKeys,
        safeKey: safeKey,
        text: text,
        inspect: inspect,
        normalizeSettings: normalizeSettings,
        normalizeProject: normalizeProject,
        normalizeLibraries: normalizeLibraries,
        isReservedTargetKey: isReservedTargetKey,
        isValidBankTarget: isValidBankTarget,
        normalizeBanks: normalizeBanks,
        normalizeLabels: normalizeLabels,
        normalizeWordSnapshot: normalizeWordSnapshot,
        normalizeQuickItems: normalizeQuickItems,
        normalizeBuiltinConfig: normalizeBuiltinConfig,
        normalizeSection: normalizeSection,
        validateBackupPayload: validateBackupPayload,
        itemIdentity: itemIdentity,
        mergeArray: mergeArray,
        mergeJson: mergeJson,
        mergeSection: mergeSection,
        applyStorageChanges: applyStorageChanges
    });
})(window);
