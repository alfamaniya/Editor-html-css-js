/* پشتیبان‌گیری و بازیابی داده‌های قابل مدیریت ویرایشگر */
(function () {
    'use strict';

    var FORMAT = 'editor-backup';
    var VERSION = 1;
    var APP_ID = 'Editor-html-css-js';
    var MAX_BYTES = 5 * 1024 * 1024;
    var MAX_NODES = 100000;
    var MAX_ITEMS = 10000;
    var MAX_FILE_NAME_LENGTH = Number(window.EDITOR_FILE_NAME_MAX_LENGTH) || 40;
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

    var backupSchema = window.EditorBackupSchema;
    if (!backupSchema) throw new Error('EditorBackupSchema must load before Backup/Restore.');
    var error = backupSchema.error;
    var assert = backupSchema.assert;
    var own = backupSchema.own;
    var record = backupSchema.record;
    var clone = backupSchema.clone;
    var canonical = backupSchema.canonical;
    var sameJson = backupSchema.sameJson;
    var signature = backupSchema.signature;
    var onlyKeys = backupSchema.onlyKeys;
    var safeKey = backupSchema.safeKey;
    var text = backupSchema.text;
    var inspect = backupSchema.inspect;
    var normalizeSettings = backupSchema.normalizeSettings;
    var normalizeProject = backupSchema.normalizeProject;
    var normalizeLibraries = backupSchema.normalizeLibraries;
    var isReservedTargetKey = backupSchema.isReservedTargetKey;
    var isValidBankTarget = backupSchema.isValidBankTarget;
    var normalizeBanks = backupSchema.normalizeBanks;
    var normalizeLabels = backupSchema.normalizeLabels;
    var normalizeWordSnapshot = backupSchema.normalizeWordSnapshot;
    var normalizeQuickItems = backupSchema.normalizeQuickItems;
    var normalizeBuiltinConfig = backupSchema.normalizeBuiltinConfig;
    var normalizeSection = backupSchema.normalizeSection;
    var validateBackupPayload = backupSchema.validateBackupPayload;
    var itemIdentity = backupSchema.itemIdentity;
    var mergeArray = backupSchema.mergeArray;
    var mergeJson = backupSchema.mergeJson;
    var mergeSection = backupSchema.mergeSection;
    var applyStorageChanges = backupSchema.applyStorageChanges;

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

    function init() {
        var root = document.getElementById('settingsBackupRestoreCard');
        if (!root) return;
        var status = root.querySelector('#backupRestoreStatus');
        var fileInput = root.querySelector('#backupRestoreFile');
        var preview = root.querySelector('#backupRestorePreview');
        var sectionList = root.querySelector('#backupRestoreSectionChoices');
        var modeSelect = root.querySelector('#backupRestoreMode');
        var applyButton = root.querySelector('#btnBackupRestoreApply');
        var payload = null;
        var fileName = '';

        function report(message, state) {
            status.textContent = message;
            status.dataset.state = state || 'info';
            status.setAttribute('aria-live', state === 'error' ? 'assertive' : 'polite');
        }
        function selectedBackupNames() {
            return Array.from(root.querySelectorAll('[data-backup-section]:checked')).map(function (item) { return item.value; });
        }
        function selectedRestoreNames() {
            return Array.from(sectionList.querySelectorAll('[data-restore-section]:checked')).map(function (item) { return item.value; });
        }
        function addText(parent, tag, className, value) {
            var node = document.createElement(tag);
            if (className) node.className = className;
            node.textContent = value;
            parent.appendChild(node);
            return node;
        }
        function updateMode() {
            var selected = selectedRestoreNames();
            var incompatible = selected.some(function (name) { return MERGEABLE.indexOf(name) === -1; });
            var mergeOption = modeSelect.querySelector('option[value="merge"]');
            mergeOption.disabled = !selected.length || incompatible;
            if (incompatible && modeSelect.value === 'merge') {
                modeSelect.value = 'replace';
                report('ادغام برای تنظیمات و پروژه پشتیبانی نمی‌شود؛ روش به جایگزینی تغییر کرد.', 'warning');
            }
            applyButton.disabled = !payload || !selected.length || (modeSelect.value === 'merge' && incompatible);
        }
        function readFile(file) {
            return new Promise(function (resolve, reject) {
                if (typeof file.text === 'function') {
                    file.text().then(resolve).catch(reject);
                    return;
                }
                var reader = new FileReader();
                reader.onload = function () { resolve(String(reader.result || '')); };
                reader.onerror = function () { reject(new Error('خواندن فایل پشتیبان ناموفق بود.')); };
                reader.readAsText(file, 'UTF-8');
            });
        }
        function renderPreview(data) {
            preview.hidden = false;
            root.querySelector('#backupRestoreFileName').textContent = fileName;
            root.querySelector('#backupRestoreAppName').textContent = data.app.name;
            root.querySelector('#backupRestoreSchemaVersion').textContent = String(data.schemaVersion);
            root.querySelector('#backupRestoreCreatedAt').textContent = new Date(data.createdAt).toLocaleString();
            root.querySelector('#backupRestoreIncludedSections').textContent =
                Object.keys(data.sections).map(function (name) { return LABELS[name]; }).join('، ');
            sectionList.replaceChildren();
            Object.keys(data.sections).forEach(function (name) {
                var label = document.createElement('label');
                label.className = 'backup-restore-choice';
                var checkbox = document.createElement('input');
                checkbox.type = 'checkbox';
                checkbox.value = name;
                checkbox.checked = true;
                checkbox.dataset.restoreSection = name;
                checkbox.addEventListener('change', updateMode);
                label.appendChild(checkbox);
                addText(label, 'span', '', LABELS[name]);
                sectionList.appendChild(label);
            });
            modeSelect.value = 'replace';
            updateMode();
        }

        root.querySelector('#btnBackupCreate').addEventListener('click', function () {
            var names = selectedBackupNames();
            if (!names.length) {
                report('حداقل یک بخش را برای تهیهٔ پشتیبان انتخاب کنید.', 'error');
                return;
            }
            var draft = unsavedDraft(names);
            if (draft) {
                report(draft, 'warning');
                return;
            }
            report('در حال آماده‌سازی نسخهٔ پشتیبان…', 'busy');
            try {
                var data = createBackup(names);
                var serialized = JSON.stringify(data, null, 2);
                var blob = new Blob([serialized], { type: 'application/json;charset=utf-8' });
                assert(blob.size <= MAX_BYTES, 'حجم نسخهٔ پشتیبان از ۵ مگابایت بیشتر است؛ بخش‌های انتخاب‌شده را کاهش دهید.');
                var url = window.URL.createObjectURL(blob);
                var anchor = document.createElement('a');
                anchor.href = url;
                anchor.download = 'editor-backup-' + data.createdAt.replace(/[:.]/g, '-').replace('T', '-') + '.editor-backup.json';
                anchor.hidden = true;
                document.body.appendChild(anchor);
                anchor.click();
                anchor.remove();
                window.setTimeout(function () { window.URL.revokeObjectURL(url); }, 1000);
                report('فایل پشتیبان ساخته شد و درخواست دانلود آن ارسال شد. فایل را در محل امن نگهداری کنید.', 'success');
            } catch (err) {
                report(err && err.message ? err.message : 'تهیهٔ نسخهٔ پشتیبان ناموفق بود.', 'error');
            }
        });

        root.querySelector('#btnBackupChooseFile').addEventListener('click', function () {
            fileInput.value = '';
            fileInput.click();
        });

        fileInput.addEventListener('change', function () {
            payload = null;
            applyButton.disabled = true;
            preview.hidden = true;
            sectionList.replaceChildren();
            var file = fileInput.files && fileInput.files[0];
            if (!file) {
                report('فایلی انتخاب نشد.', 'info');
                return;
            }
            fileName = String(file.name || 'backup.json');
            if (!/\.json$/i.test(fileName)) {
                report('فقط فایل JSON با قالب پشتیبان پشتیبانی می‌شود.', 'error');
                fileInput.value = '';
                return;
            }
            if (!Number.isFinite(file.size) || file.size <= 0 || file.size > MAX_BYTES) {
                report('حجم فایل باید بیشتر از صفر و حداکثر ۵ مگابایت باشد.', 'error');
                fileInput.value = '';
                return;
            }
            report('در حال خواندن و اعتبارسنجی کامل فایل…', 'busy');
            readFile(file).then(function (raw) {
                var parsed;
                try { parsed = JSON.parse(raw); }
                catch (err) { error('محتوای فایل JSON معتبر نیست یا ناقص است.'); }
                var validated = validateBackupPayload(parsed);
                assert(new Blob([JSON.stringify(validated)]).size <= MAX_BYTES,
                    'محتوای واقعی فایل پس از اعتبارسنجی از ۵ مگابایت بیشتر است.');
                payload = validated;
                renderPreview(validated);
                report('فایل معتبر است. بخش‌ها و روش بازیابی را انتخاب کنید؛ سپس تأیید نهایی را انجام دهید.', 'success');
            }).catch(function (err) {
                payload = null;
                preview.hidden = true;
                report(err && err.message ? err.message : 'اعتبارسنجی فایل ناموفق بود.', 'error');
            });
        });

        sectionList.addEventListener('change', updateMode);
        modeSelect.addEventListener('change', updateMode);
        applyButton.addEventListener('click', function () {
            if (!payload) {
                report('ابتدا یک فایل پشتیبان معتبر انتخاب کنید.', 'error');
                return;
            }
            var names = selectedRestoreNames();
            if (!names.length) {
                report('حداقل یک بخش برای بازیابی انتخاب کنید.', 'error');
                return;
            }
            var mode = modeSelect.value;
            if (mode === 'merge' && names.some(function (name) { return MERGEABLE.indexOf(name) === -1; })) {
                report('ادغام فقط برای کتابخانه‌ها، بانک‌های کلمات و فهرست درج سریع پشتیبانی می‌شود.', 'error');
                return;
            }
            var draft = unsavedDraft(names);
            if (draft) {
                report(draft, 'warning');
                return;
            }
            var summary = names.map(function (name) { return LABELS[name]; }).join('، ');
            var beforeRestorePayload = null;
            var beforeRestoreError = '';
            if (mode === 'replace') {
                try {
                    beforeRestorePayload = createBackup(names);
                    assert(new Blob([JSON.stringify(beforeRestorePayload, null, 2)],
                        { type: 'application/json;charset=utf-8' }).size <= MAX_BYTES,
                        'حجم پشتیبان فعلی از ۵ مگابایت بیشتر است.');
                } catch (backupError) {
                    beforeRestorePayload = null;
                    beforeRestoreError = backupError && backupError.message ? backupError.message : 'خطای ناشناخته';
                }
            }
            var prompt = mode === 'replace'
                ? 'این بخش‌ها جایگزین داده‌های فعلی می‌شوند: ' + summary +
                    (beforeRestorePayload
                        ? '. پیش از جایگزینی، درخواست دانلود یک فایل پشتیبان جداگانه از وضعیت فعلی همین بخش‌ها صادر می‌شود. مطمئن شوید مرورگر آن را ذخیره می‌کند.'
                        : '. تهیهٔ نسخهٔ پشتیبان پیش از بازیابی ناموفق بود (' + beforeRestoreError +
                            '). در صورت ادامه، فایل پشتیبان قبلی در دسترس نخواهد بود و بازگشت پس از بسته‌شدن یا خرابی مرورگر تضمین نمی‌شود.') +
                    ' ادامه می‌دهید؟'
                : 'داده‌ها با این بخش‌ها ادغام می‌شوند: ' + summary +
                    '. در تعارض شناسه یا عنوان، دادهٔ فعلی حفظ می‌شود و مورد تکراری وارد نمی‌شود. ادامه می‌دهید؟';
            if (!window.confirm(prompt)) {
                report('بازیابی لغو شد؛ هیچ داده‌ای تغییر نکرد.', 'info');
                return;
            }
            if (mode === 'replace' && beforeRestorePayload) {
                var beforeUrl = null;
                var beforeAnchor = null;
                try {
                    var beforeBlob = new Blob([JSON.stringify(beforeRestorePayload, null, 2)],
                        { type: 'application/json;charset=utf-8' });
                    beforeUrl = window.URL.createObjectURL(beforeBlob);
                    beforeAnchor = document.createElement('a');
                    beforeAnchor.href = beforeUrl;
                    beforeAnchor.download = 'editor-backup-before-restore-' +
                        beforeRestorePayload.createdAt.replace(/[:.]/g, '-').replace('T', '-') +
                        '.editor-backup.json';
                    beforeAnchor.hidden = true;
                    document.body.appendChild(beforeAnchor);
                    beforeAnchor.click();
                    beforeAnchor.remove();
                    beforeAnchor = null;
                    window.setTimeout(function () { window.URL.revokeObjectURL(beforeUrl); }, 5000);
                } catch (downloadError) {
                    if (beforeAnchor && beforeAnchor.parentNode) beforeAnchor.parentNode.removeChild(beforeAnchor);
                    if (beforeUrl) {
                        try { window.URL.revokeObjectURL(beforeUrl); } catch (revokeError) {}
                    }
                    report('دانلود پشتیبان پیش از بازیابی آغاز نشد؛ برای جلوگیری از جایگزینی بدون نسخهٔ بازگشت، هیچ داده‌ای تغییر نکرد. ' +
                        (downloadError && downloadError.message ? downloadError.message : ''), 'error');
                    return;
                }
            }
            var projectProtectionSet = false;
            try {
                var changes = buildChanges(names, payload, mode);
                if (names.indexOf('project') !== -1) {
                    try {
                        window.sessionStorage.setItem('editor-backup-project-restore-v1', '1');
                        projectProtectionSet = true;
                    } catch (sessionError) {
                        throw new Error('امکان ثبت نشانگر محافظت از پروژه وجود ندارد؛ برای جلوگیری از بازنویسی ناخواسته، بازیابی پروژه انجام نشد.');
                    }
                }
                var checks = Object.keys(changes).map(function (key) {
                    return { key: key, signature: signature(changes[key]) };
                });
                applyStorageChanges(getStorage(), changes);
                try {
                    window.sessionStorage.setItem('editor-backup-restore-result-v1',
                        JSON.stringify({ sections: names, checks: checks }));
                } catch (sessionError) {}
                report('ذخیرهٔ داده‌ها تأیید شد؛ برنامه برای بارگذاری و بررسی وضعیت جدید بازخوانی می‌شود.', 'success');
                window.setTimeout(function () { window.location.reload(); },
                    mode === 'replace' && beforeRestorePayload ? 1500 : 250);
            } catch (err) {
                if (projectProtectionSet) {
                    try { window.sessionStorage.removeItem('editor-backup-project-restore-v1'); } catch (cleanupError) {}
                }
                report(err && err.message ? err.message : 'بازیابی ناموفق بود.', 'error');
            }
        });

        try {
            var previous = window.sessionStorage.getItem('editor-backup-restore-result-v1');
            if (previous) {
                window.sessionStorage.removeItem('editor-backup-restore-result-v1');
                try {
                    var marker = JSON.parse(previous);
                    assert(record(marker) && Array.isArray(marker.sections) && Array.isArray(marker.checks),
                        'نشانگر بررسی پس از بازیابی معتبر نیست.');
                    marker.checks.forEach(function (check) {
                        assert(record(check) && typeof check.key === 'string' && typeof check.signature === 'string',
                            'ساختار بررسی نهایی معتبر نیست.');
                        assert(signature(rawValue(check.key)) === check.signature,
                            'بررسی ذخیره‌سازی کلید «' + check.key + '» پس از بارگذاری مجدد ناموفق بود.');
                    });
                    var bridge = window.EditorBackupAPI || {};
                    if (marker.sections.indexOf('settings') !== -1) {
                        assert(typeof bridge.getSettings === 'function' &&
                            sameJson(normalizeSettings(bridge.getSettings()), normalizeSettings(jsonValue(KEYS.settings, null))),
                            'تنظیمات زنده پس از بارگذاری با دادهٔ ذخیره‌شده مطابقت ندارند.');
                    }
                    if (marker.sections.indexOf('project') !== -1) {
                        assert(typeof bridge.getProject === 'function' &&
                            sameJson(normalizeProject(bridge.getProject()), normalizeProject(jsonValue(KEYS.project, null))),
                            'پروژهٔ بارگذاری‌شده با نسخهٔ ذخیره‌شده مطابقت ندارد.');
                    }
                    if (marker.sections.indexOf('libraries') !== -1) {
                        assert(typeof bridge.getLibraries === 'function' &&
                            sameJson(normalizeLibraries(bridge.getLibraries()), normalizeLibraries(jsonValue(KEYS.libraries, []))),
                            'کتابخانه‌های فعال پس از بارگذاری با نسخهٔ ذخیره‌شده مطابقت ندارند.');
                    }
                    if (marker.sections.indexOf('suggestedWords') !== -1) {
                        var words = normalizeWordSnapshot(jsonValue(KEYS.words, wordsFallback()));
                        var activeData = window.EDITOR_INTELLISENSE_DATA;
                        assert(activeData && typeof activeData === 'object',
                            'موتور پیشنهادها پس از بازیابی بارگذاری نشده است.');
                        Object.keys(words.data).forEach(function (key) {
                            assert(own(activeData, key), 'بخش «' + key + '» در موتور پیشنهادها بارگذاری نشده است.');
                        });
                    }
                    if (marker.sections.indexOf('quickInsert') !== -1) {
                        normalizeQuickItems(jsonValue(KEYS.quick, quickFallback()));
                        normalizeBuiltinConfig(jsonValue(KEYS.quickBuiltins, builtinFallback()));
                    }
                    report('بازیابی ثبت شد؛ مقادیر ذخیره‌شده دوباره خوانده و بخش‌های بارگذاری‌شده بررسی شدند.', 'success');
                } catch (verifyError) {
                    report('داده‌ها ذخیره شدند، اما بررسی نهایی پس از بارگذاری کامل نشد: ' +
                        (verifyError && verifyError.message ? verifyError.message : 'خطای ناشناخته') +
                        '. پیش از ادامه، داده‌ها را بررسی کنید.', 'warning');
                }
            }
        } catch (err) {}
    }

    window.EditorBackupTools = {
        validateBackupPayload: validateBackupPayload,
        mergeSection: mergeSection,
        applyStorageChanges: applyStorageChanges,
        sectionNames: clone(LABELS),
        schemaVersion: VERSION
    };
    if (typeof document !== 'undefined') init();
})();