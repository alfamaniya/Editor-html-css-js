/* Persistent settings state and legacy-key compatibility. */
(function (global) {
    'use strict';

    function create(options) {
        options = options || {};
        var window = options.window || global;
        var defaults = options.defaults || {};
        var allowedValues = options.allowedValues || {};
        var storageKey = options.storageKey;
        var legacyAppearanceKey = options.legacyAppearanceKey;
        var splitStorageKey = options.splitStorageKey;
        var fontStorageKey = options.fontStorageKey;

        if (!storageKey || !legacyAppearanceKey || !splitStorageKey || !fontStorageKey) {
            throw new Error('Settings store requires all storage keys.');
        }

            function storageGet(key) {
                try { return window.localStorage.getItem(key); }
                catch (error) { return null; }
            }
        
            function storageSet(key, value) {
                try { window.localStorage.setItem(key, value); return true; }
                catch (error) { return false; }
            }
        
            function readObject(key) {
                try {
                    const value = JSON.parse(storageGet(key) || 'null');
                    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
                } catch (error) {
                    return {};
                }
            }
        
            function isAllowed(key, value) {
                const normalized = String(value);
                if (key === 'fontSize') {
                    const size = Number(normalized);
                    return Number.isInteger(size) && size >= 10 && size <= 30;
                }
                if (key === 'splitRatio') {
                    const ratio = Number(normalized);
                    return Number.isFinite(ratio) && ratio >= 15 && ratio <= 85;
                }
                return !!allowedValues[key] && allowedValues[key].includes(normalized);
            }
        
            function loadSettings() {
                const saved = readObject(storageKey);
                const legacy = readObject(legacyAppearanceKey);
                const oldSplit = Number(storageGet(splitStorageKey));
                const oldFont = Number(storageGet(fontStorageKey));
                const loaded = {};
        
                Object.keys(defaults).forEach(function (key) {
                    if (Object.prototype.hasOwnProperty.call(saved, key) && isAllowed(key, saved[key])) {
                        loaded[key] = String(saved[key]);
                    } else if (['theme', 'accentColor', 'density'].includes(key) &&
                               Object.prototype.hasOwnProperty.call(legacy, key) &&
                               isAllowed(key, legacy[key])) {
                        loaded[key] = String(legacy[key]);
                    } else if (key === 'splitRatio' && Number.isFinite(oldSplit) && oldSplit >= 15 && oldSplit <= 85) {
                        loaded[key] = String(oldSplit);
                    } else if (key === 'fontSize' && Number.isInteger(oldFont) && oldFont >= 10 && oldFont <= 30) {
                        loaded[key] = String(oldFont);
                    } else {
                        loaded[key] = defaults[key];
                    }
                });
                return loaded;
            }
        
            try {
                if (typeof window.matchMedia === 'function') {
                    systemThemeMedia = window.matchMedia('(prefers-color-scheme: light)');
                }
            } catch (error) {
                systemThemeMedia = null;
            }
        
            function effectiveTheme() {
                if (settings.theme !== 'system') return settings.theme;
                return systemThemeMedia && systemThemeMedia.matches ? 'light' : 'dark';
            }
        
            function updateSelectedOptions() {
                if (!settingsScreen) return;
                settingsScreen.querySelectorAll('[data-setting][data-value]').forEach(function (button) {
                    const selected = String(settings[button.dataset.setting]) === button.dataset.value;
                    button.classList.toggle('is-selected', selected);
                    button.setAttribute('aria-pressed', String(selected));
                });
            }
        
            function updateNavigation(activeId) {
                if (!settingsScreen) return;
                settingsScreen.querySelectorAll('[data-settings-nav]').forEach(function (button) {
                    const active = button.dataset.settingsNav === activeId;
                    button.classList.toggle('is-active', active);
                    if (active) button.setAttribute('aria-current', 'location');
                    else button.removeAttribute('aria-current');
                });
            }
        
            function dispatchSettingChange(key) {
                window.dispatchEvent(new CustomEvent('editor-settings-change', {
                    detail: { key: key, value: String(settings[key]) }
                }));
            }
        
            function applySettings(dispatchAll) {
                const root = document.documentElement;
                const theme = effectiveTheme();
                root.dataset.theme = theme;
                root.dataset.themePreference = settings.theme;
                root.dataset.accent = settings.accentColor;
                root.dataset.density = settings.density;
                root.dataset.lineNumbers = settings.lineNumbers;
                root.dataset.wrapLines = settings.wrapLines;
                root.dataset.layout = settings.layout;
                root.style.colorScheme = theme;
                updateSelectedOptions();
                if (dispatchAll) Object.keys(settings).forEach(dispatchSettingChange);
            }
        
            function updateStatus(message, appearanceRelated) {
                if (generalStatus) generalStatus.textContent = message;
                if (appearanceRelated && appearanceStatus) appearanceStatus.textContent = message;
            }
        
            function showToast(message, type) {
                const toast = document.getElementById('toast');
                if (!toast) return;
                toast.textContent = message;
                toast.className = 'toast show ' + (type || '');
                window.clearTimeout(toastTimer);
                toastTimer = window.setTimeout(function () {
                    toast.className = 'toast ' + (type || '');
                }, 2800);
            }
        
            function persistSettings(settings) {
                const saved = storageSet(storageKey, JSON.stringify(settings));
                if (!saved) return false;
                /* سه گزینهٔ ظاهر در کلید قبلی هم می‌مانند تا نسخه‌های پیشین سازگار بمانند. */
                storageSet(legacyAppearanceKey, JSON.stringify({
                    theme: settings.theme,
                    accentColor: settings.accentColor,
                    density: settings.density
                }));
                return true;
            }

        return Object.freeze({
            storageGet: storageGet,
            storageSet: storageSet,
            readObject: readObject,
            isAllowed: isAllowed,
            loadSettings: loadSettings,
            persistSettings: persistSettings
        });
    }

    global.EditorSettingsStore = Object.freeze({ create: create });
})(window);
