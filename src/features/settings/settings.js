/* منطق پنل تنظیمات؛ تمام گزینه‌ها به رفتار واقعی ویرایشگر متصل‌اند. */
(function () {
    'use strict';

    const settingsButton = document.getElementById('btnSettings');
    const settingsScreen = document.getElementById('settingsScreen');
    const saveReturnButton = document.getElementById('btnSettingsSaveReturn');
    const resetButton = document.getElementById('btnSettingsResetDefaults');
    const generalStatus = document.getElementById('settingsGeneralStatus');
    const appearanceStatus = document.getElementById('settingsAppearanceStatus');
    const storageKey = 'html-editor-settings-v1';
    const legacyAppearanceKey = 'html-editor-appearance-v1';
    const splitStorageKey = 'html-editor-split-pos';
    const fontStorageKey = 'html-editor-font';
    const quickInsertStorageKey = 'html-editor-quick-insert-v1';

    /* وضعیت ذخیره‌سازی قبل از اعمال سایر گزینه‌ها به script.js ارسال شود. */
    const defaults = {
        theme: 'dark',
        accentColor: 'blue',
        density: 'normal',
        autoSaveSettings: 'on',
        fontSize: '15',
        lineNumbers: 'on',
        wrapLines: 'off',
        autocomplete: 'on',
        autoPreview: 'on',
        previewDelay: '600',
        splitRatio: '60',
        layout: 'side-by-side'
    };

    const allowedValues = {
        theme: ['dark', 'light', 'system'],
        accentColor: ['blue', 'green', 'red', 'yellow'],
        density: ['compact', 'normal', 'comfortable'],
        autoSaveSettings: ['on', 'off'],
        lineNumbers: ['on', 'off'],
        wrapLines: ['on', 'off'],
        autocomplete: ['on', 'off'],
        autoPreview: ['on', 'off'],
        previewDelay: ['300', '600', '1000'],
        layout: ['side-by-side', 'stacked']
    };

    /* رابط فقط‌خواندنی برای گرفتن تنظیمات زنده هنگام پشتیبان‌گیری */
    window.EditorBackupAPI = window.EditorBackupAPI || {};
    window.EditorBackupAPI.getSettings = function () {
        return JSON.parse(JSON.stringify(settings));
    };
    let systemThemeMedia = null;
    let toastTimer = null;
    let previouslyFocusedElement = null;

    const settingsStore = window.EditorSettingsStore.create({
        window: window,
        defaults: defaults,
        allowedValues: allowedValues,
        storageKey: storageKey,
        legacyAppearanceKey: legacyAppearanceKey,
        splitStorageKey: splitStorageKey,
        fontStorageKey: fontStorageKey
    });
    const storageGet = settingsStore.storageGet;
    const storageSet = settingsStore.storageSet;
    const readObject = settingsStore.readObject;
    const isAllowed = settingsStore.isAllowed;
    const persistSettings = function () { return settingsStore.persistSettings(settings); };

    let settings = settingsStore.loadSettings();

    function setSetting(key, value) {
        if (!isAllowed(key, value)) return;
        settings[key] = String(value);
        applySettings(false);
        dispatchSettingChange(key);

        if (key === 'autoSaveSettings') {
            const saved = persistSettings();
            if (saved) {
                updateStatus(settings.autoSaveSettings === 'on'
                    ? 'ذخیره‌سازی خودکار تنظیمات فعال شد.'
                    : 'ذخیره‌سازی خودکار خاموش شد؛ دکمهٔ ذخیره برای ثبت دستی در دسترس است.');
            } else {
                updateStatus('دسترسی به حافظهٔ مرورگر ممکن نیست؛ تنظیمات فقط در همین نشست می‌مانند.');
                showToast('⚠ ذخیرهٔ تنظیمات ناموفق بود.', 'error');
            }
            return;
        }

        if (settings.autoSaveSettings === 'on') {
            const saved = persistSettings();
            if (saved) {
                const appearanceRelated = ['theme', 'accentColor', 'density'].includes(key);
                updateStatus('تغییر اعمال شد و در همین مرورگر ذخیره شد.', appearanceRelated);
            } else {
                updateStatus('تغییر اعمال شد، اما ذخیره‌سازی مرورگر در دسترس نیست.');
                showToast('⚠ ذخیرهٔ تنظیمات ناموفق بود؛ دسترسی به حافظهٔ مرورگر را بررسی کنید.', 'error');
            }
        } else {
            const appearanceRelated = ['theme', 'accentColor', 'density'].includes(key);
            updateStatus('تغییر فقط در نشست فعلی اعمال شد؛ برای نگهداری آن، ذخیره‌سازی خودکار را فعال یا دستی ذخیره کنید.', appearanceRelated);
        }
    }

    function openSettingsScreen() {
        previouslyFocusedElement = document.activeElement;
        settingsScreen.hidden = false;
        settingsButton.setAttribute('aria-expanded', 'true');
        saveReturnButton.focus();
    }

    function returnToCodingScreen() {
        settingsScreen.hidden = true;
        settingsButton.setAttribute('aria-expanded', 'false');
        const focusTarget = previouslyFocusedElement && document.contains(previouslyFocusedElement)
            ? previouslyFocusedElement
            : settingsButton;
        previouslyFocusedElement = null;
        focusTarget.focus();
    }

    if (!settingsButton || !settingsScreen || !saveReturnButton) return;

    settingsButton.addEventListener('click', openSettingsScreen);
    settingsScreen.querySelectorAll('[data-setting][data-value]').forEach(function (button) {
        button.addEventListener('click', function () {
            setSetting(button.dataset.setting, button.dataset.value);
        });
    });

    saveReturnButton.addEventListener('click', function () {
        if (!persistSettings()) {
            updateStatus('ذخیره‌سازی ناموفق بود؛ تنظیمات اعمال‌شده در همین نشست باقی می‌مانند.');
            showToast('⚠ تنظیمات ذخیره نشدند.', 'error');
            return;
        }
        updateStatus('همهٔ تنظیمات ذخیره شدند.');
        returnToCodingScreen();
        showToast('✅ تنظیمات ذخیره شدند و به کدنویسی بازگشتید.', 'success');
    });

    if (resetButton) {
        resetButton.addEventListener('click', function () {
            if (!window.confirm('همهٔ تنظیمات به مقدار پیش‌فرض برگردند؟ کدهای پروژه تغییر نمی‌کنند.')) return;
            Object.keys(defaults).forEach(function (key) { settings[key] = defaults[key]; });
            applySettings(true);
            if (persistSettings()) {
                updateStatus('همهٔ تنظیمات به مقادیر پیش‌فرض بازگشتند.');
                showToast('تنظیمات به حالت پیش‌فرض برگشتند.', 'success');
            } else {
                updateStatus('تنظیمات بازنشانی شدند اما ذخیره‌سازی مرورگر در دسترس نیست.');
                showToast('⚠ تنظیمات بازنشانی شدند، اما ذخیره نشدند.', 'error');
            }
        });
    }

    function updateNavigation(activeTargetId) {
        settingsScreen.querySelectorAll('[data-settings-nav]').forEach(function (button) {
            const isActive = button.dataset.settingsNav === activeTargetId;
            button.classList.toggle('is-active', isActive);
            if (isActive) button.setAttribute('aria-current', 'location');
            else button.removeAttribute('aria-current');
        });
    }

    settingsScreen.querySelectorAll('[data-settings-nav]').forEach(function (button) {
        button.addEventListener('click', function () {
            const target = document.getElementById(button.dataset.settingsNav);
            if (!target) return;
            updateNavigation(target.id);
            if (target.id === 'settingsQuickInsertCard') {
                window.dispatchEvent(new CustomEvent('editor-open-quick-insert-manager'));
                return;
            }
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });

    const quickInsertStore = window.EditorQuickInsertStore.create({
        window: window,
        storageGet: storageGet,
        storageSet: storageSet,
        readObject: readObject,
        quickInsertStorageKey: quickInsertStorageKey,
        builtinStorageKey: 'html-editor-quick-insert-builtins-v1'
    });
    window.EditorQuickInsertManager.init({
        window: window,
        document: document,
        settingsScreen: settingsScreen,
        quickInsertStore: quickInsertStore
    });

    const previewNowButton = document.getElementById('btnSettingsPreviewNow');
    if (previewNowButton) {
        previewNowButton.addEventListener('click', function () {
            window.dispatchEvent(new CustomEvent('editor-refresh-preview'));
            updateStatus('پیش‌نمایش با درخواست دستی به‌روزرسانی شد.');
            showToast('پیش‌نمایش اکنون به‌روزرسانی شد.', 'success');
        });
    }

    window.addEventListener('editor-font-size-change', function (event) {
        const value = event.detail && event.detail.value;
        if (!isAllowed('fontSize', value)) return;
        settings.fontSize = String(value);
        updateSelectedOptions();
        if (settings.autoSaveSettings === 'on') persistSettings();
    });

    window.addEventListener('editor-split-ratio-change', function (event) {
        const value = event.detail && event.detail.value;
        if (!isAllowed('splitRatio', value)) return;
        settings.splitRatio = String(value);
        updateSelectedOptions();
        if (settings.autoSaveSettings === 'on') persistSettings();
    });

    document.addEventListener('keydown', function (event) {
        if (settingsScreen.hidden || event.defaultPrevented) return;

        /* اگر فوکوس داخل پنجرهٔ تو‌در‌تو است، مدیریت صفحه‌کلید را به همان پنجره بسپار. */
        const activeDialog = document.activeElement &&
            document.activeElement.closest('[role="dialog"][aria-modal="true"]');
        if (activeDialog && activeDialog !== settingsScreen) return;

        if (event.key === 'Escape') {
            event.preventDefault();
            returnToCodingScreen();
            return;
        }

        /* فوکوس با Tab داخل پنل گفت‌وگویی تنظیمات محصور بماند. */
        if (event.key !== 'Tab') return;
        const focusableElements = Array.from(settingsScreen.querySelectorAll(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )).filter(function (element) {
            return !element.hidden &&
                element.getAttribute('aria-hidden') !== 'true' &&
                element.getClientRects().length > 0;
        });

        if (!focusableElements.length) {
            event.preventDefault();
            return;
        }

        const first = focusableElements[0];
        const last = focusableElements[focusableElements.length - 1];
        if (event.shiftKey && (document.activeElement === first || !settingsScreen.contains(document.activeElement))) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !settingsScreen.contains(document.activeElement))) {
            event.preventDefault();
            first.focus();
        }
    });

    if (systemThemeMedia) {
        const handleSystemThemeChange = function () {
            if (settings.theme === 'system') applySettings(false);
        };
        if (typeof systemThemeMedia.addEventListener === 'function') {
            systemThemeMedia.addEventListener('change', handleSystemThemeChange);
        } else if (typeof systemThemeMedia.addListener === 'function') {
            systemThemeMedia.addListener(handleSystemThemeChange);
        }
    }

    applySettings(true);
    updateStatus(settings.autoSaveSettings === 'on'
        ? 'تنظیمات آماده‌اند؛ تغییرات به‌صورت خودکار ذخیره می‌شوند.'
        : 'ذخیره‌سازی خودکار خاموش است؛ برای ثبت تغییرات از دکمهٔ ذخیره استفاده کنید.');
})();