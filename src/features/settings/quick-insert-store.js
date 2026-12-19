/* Quick Insert custom items and built-in override storage. */
(function (global) {
    'use strict';

    function create(options) {
        options = options || {};
        var window = options.window || global;
        var storageGet = options.storageGet;
        var storageSet = options.storageSet;
        var readObject = options.readObject;
        var quickInsertStorageKey = options.quickInsertStorageKey;
        var builtinStorageKey = options.builtinStorageKey;
        if (typeof storageGet !== 'function' || typeof storageSet !== 'function' ||
            typeof readObject !== 'function' || !quickInsertStorageKey || !builtinStorageKey) {
            throw new Error('Quick Insert store requires storage functions and keys.');
        }

                function readQuickInsertItems() {
                    try {
                        const parsed = JSON.parse(storageGet(quickInsertStorageKey) || '{}');
                        const result = {};
                        ['html', 'css', 'js'].forEach(function (language) {
                            result[language] = Array.isArray(parsed[language]) ? parsed[language].filter(function (item) {
                                return item && typeof item.id === 'string' && typeof item.label === 'string' &&
                                    typeof item.prefix === 'string' && typeof item.suffix === 'string';
                            }).slice(0, 100) : [];
                        });
                        return result;
                    } catch (error) {
                        return { html: [], css: [], js: [] };
                    }
                }
        
                function readBuiltinSettings() {
                    const saved = readObject(builtinStorageKey);
                    const result = {};
                    ['html', 'css', 'js'].forEach(function (language) {
                        const section = saved[language] && typeof saved[language] === 'object' ? saved[language] : {};
                        result[language] = {
                            deleted: Array.isArray(section.deleted) ? section.deleted.filter(function (id) { return typeof id === 'string'; }) : [],
                            overrides: section.overrides && typeof section.overrides === 'object' && !Array.isArray(section.overrides)
                                ? section.overrides : {}
                        };
                    });
                    return result;
                }
        
                function saveBuiltinSettings(config) {
                    return storageSet(builtinStorageKey, JSON.stringify(config));
                }
        
                function getBuiltinItems(language) {
                    const data = window.EDITOR_INTELLISENSE_DATA || {};
                    const defaults = data.symbols && Array.isArray(data.symbols[language]) ? data.symbols[language] : [];
                    const config = readBuiltinSettings()[language];
                    return defaults.map(function (item, index) {
                        const id = 'builtin-' + language + '-' + index;
                        const override = config.overrides[id];
                        return {
                            id: id,
                            type: 'builtin',
                            label: override && typeof override.label === 'string' ? override.label : item.label || 'آیتم پیش‌فرض',
                            prefix: override && typeof override.prefix === 'string' ? override.prefix : item.prefix || '',
                            suffix: override && typeof override.suffix === 'string' ? override.suffix : item.suffix || '',
                            description: override && typeof override.description === 'string' ? override.description : item.description || item.label || '',
                            deleted: config.deleted.includes(id)
                        };
                    }).filter(function (item) { return !item.deleted; });
                }
        
                function getAllVisibleItems(language) {
                    return getBuiltinItems(language).concat(readQuickInsertItems()[language].map(function (item) {
                        return Object.assign({}, item, { type: 'custom' });
                    }));
                }
        
                function saveQuickInsertItems(items) {
                    return storageSet(quickInsertStorageKey, JSON.stringify(items));
                }

        return Object.freeze({
            readQuickInsertItems: readQuickInsertItems,
            readBuiltinSettings: readBuiltinSettings,
            saveBuiltinSettings: saveBuiltinSettings,
            getBuiltinItems: getBuiltinItems,
            getAllVisibleItems: getAllVisibleItems,
            saveQuickInsertItems: saveQuickInsertItems
        });
    }

    global.EditorQuickInsertStore = Object.freeze({ create: create });
})(window);
