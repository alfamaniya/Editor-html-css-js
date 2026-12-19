/* Suggestion Manager data model, safe bank targeting and persistence. */
(function (global) {
    'use strict';

    function create(options) {
        options = options || {};
        var data = options.data;
        var storage = options.storage || global.localStorage;
        var storageKey = options.storageKey || 'html-editor-suggestion-manager-v1';
        var getCustomBanks = options.getCustomBanks;
        var setCustomBanks = options.setCustomBanks;
        var getCategoryLabels = options.getCategoryLabels;
        var setCategoryLabels = options.setCategoryLabels;
        if (!data || typeof data !== 'object' || !storage ||
            typeof getCustomBanks !== 'function' || typeof setCustomBanks !== 'function' ||
            typeof getCategoryLabels !== 'function' || typeof setCategoryLabels !== 'function') {
            throw new Error('Suggestion Manager store requires data, storage and state accessors.');
        }

            function clone(value) { return JSON.parse(JSON.stringify(value)); }
            function languageForKey(key) {
                if (/^html/i.test(key)) return 'html';
                if (/^css/i.test(key)) return 'css';
                if (/^js/i.test(key)) return 'js';
                return '';
            }
            function stripManagedEntries(value) {
                if (Array.isArray(value)) return value.filter(function (item) {
                    return !(item && typeof item === 'object' && item.__suggestionManagerBankId);
                }).map(stripManagedEntries);
                if (value && typeof value === 'object') {
                    var result = {};
                    Object.keys(value).forEach(function (key) { result[key] = stripManagedEntries(value[key]); });
                    return result;
                }
                return value;
            }
            function getSnapshot() {
                var result = {};
                Object.keys(data).forEach(function (key) {
                    if (key === 'snippets' && data.snippets && typeof data.snippets === 'object') {
                        result.snippets = stripManagedEntries(data.snippets);
                    } else if (/^(html|css|js)/i.test(key) && data[key] && typeof data[key] === 'object') {
                        result[key] = stripManagedEntries(data[key]);
                    }
                });
                return result;
            }
            function applySnapshot(snapshot) {
                if (!snapshot || typeof snapshot !== 'object') return;
                Object.keys(data).forEach(function (key) {
                    if (/^(html|css|js)/i.test(key) && Object.prototype.hasOwnProperty.call(snapshot, key) === false) {
                        if (Array.isArray(data[key]) || (data[key] && typeof data[key] === 'object')) delete data[key];
                    }
                });
                Object.keys(snapshot).forEach(function (key) {
                    if (key === 'snippets' && snapshot.snippets && typeof snapshot.snippets === 'object') {
                        data.snippets = clone(snapshot.snippets);
                    } else if (/^(html|css|js)/i.test(key) && snapshot[key] && typeof snapshot[key] === 'object') {
                        data[key] = clone(snapshot[key]);
                    }
                });
            }
            function getBaseline() {
                return JSON.stringify({ data: getSnapshot(), customBanks: getCustomBanks(), categoryLabels: getCategoryLabels() });
            }
            function loadSaved() {
                try {
                    var saved = JSON.parse(storage.getItem(storageKey) || 'null');
                    if (saved && saved.version === 1 && saved.data) {
                        applySnapshot(saved.data);
                        setCustomBanks(Array.isArray(saved.customBanks) ? clone(saved.customBanks) : []);
                        setCategoryLabels(saved.categoryLabels && typeof saved.categoryLabels === 'object' ? clone(saved.categoryLabels) : {});
                    }
                } catch (error) { console.warn('بارگذاری بانک پیشنهادها انجام نشد.', error); }
                normalizeCustomIds();
                syncCustomBanks();
                return getBaseline();
            }
        
            function save() {
                storage.setItem(storageKey, JSON.stringify({
                    version: 1,
                    data: getSnapshot(),
                    customBanks: getCustomBanks(),
                    categoryLabels: getCategoryLabels()
                }));
                return getBaseline();
            }
            function restoreBaseline(value) {
                var saved = typeof value === 'string' ? JSON.parse(value) : value;
                if (!saved || typeof saved !== 'object') throw new Error('نقطهٔ بازگشت بانک پیشنهادها معتبر نیست.');
                applySnapshot(saved.data || {});
                setCustomBanks(Array.isArray(saved.customBanks) ? clone(saved.customBanks) : []);
                setCategoryLabels(saved.categoryLabels && typeof saved.categoryLabels === 'object' ? clone(saved.categoryLabels) : {});
                syncCustomBanks();
                return getBaseline();
            }
            function arraysFor(lang) {
                var result = [];
                Object.keys(data).forEach(function (key) {
                    if (languageForKey(key) === lang && Array.isArray(data[key])) result.push({ key: key, items: data[key] });
                });
                if (lang === 'css' && data.cssValues && typeof data.cssValues === 'object') {
                    Object.keys(data.cssValues).forEach(function (name) {
                        if (Array.isArray(data.cssValues[name])) result.push({ key: 'cssValues.' + name, items: data.cssValues[name] });
                    });
                }
                if (lang === 'html' && data.htmlAttrsByTag && typeof data.htmlAttrsByTag === 'object') {
                    Object.keys(data.htmlAttrsByTag).forEach(function (name) {
                        if (Array.isArray(data.htmlAttrsByTag[name])) result.push({ key: 'htmlAttrsByTag.' + name, items: data.htmlAttrsByTag[name] });
                    });
                }
                if (lang === 'js' && data.jsMembers && typeof data.jsMembers === 'object') {
                    Object.keys(data.jsMembers).forEach(function (name) {
                        if (Array.isArray(data.jsMembers[name])) result.push({ key: 'jsMembers.' + name, items: data.jsMembers[name] });
                    });
                }
                if (data.snippets && Array.isArray(data.snippets[lang])) result.push({ key: 'snippets.' + lang, items: data.snippets[lang] });
                return result.sort(function (a, b) { return a.key.localeCompare(b.key); });
            }
            function listForKey(key) {
                var parts = key.split('.');
                if (parts[0] === 'snippets') return data.snippets && data.snippets[parts[1]];
                if (parts.length === 2 && ['cssValues', 'htmlAttrsByTag', 'jsMembers'].indexOf(parts[0]) !== -1) {
                    return data[parts[0]] && data[parts[0]][parts[1]];
                }
                return data[key];
            }
            function setList(key, value) {
                var parts = key.split('.');
                if (parts[0] === 'snippets') { data.snippets = data.snippets || {}; data.snippets[parts[1]] = value; }
                else if (parts.length === 2 && ['cssValues', 'htmlAttrsByTag', 'jsMembers'].indexOf(parts[0]) !== -1) {
                    data[parts[0]] = data[parts[0]] || {}; data[parts[0]][parts[1]] = value;
                } else data[key] = value;
            }
            function makeUniqueId(prefix, items) {
                var used = (items || []).map(function (item) { return item && item.id; });
                var base = prefix + Date.now().toString(36), candidate = base, suffix = 1;
                while (used.indexOf(candidate) !== -1) candidate = base + '-' + suffix++;
                return candidate;
            }
            function normalizeCustomIds() {
                var seenBanks = [];
                getCustomBanks().forEach(function (bank) {
                    if (!bank || typeof bank !== 'object') return;
                    if (!bank.id || seenBanks.indexOf(bank.id) !== -1) bank.id = makeUniqueId('custom-', seenBanks.map(function (id) { return { id: id }; }));
                    seenBanks.push(bank.id);
                    if (!Array.isArray(bank.words)) bank.words = [];
                    var seenWords = [];
                    bank.words.forEach(function (word) {
                        if (!word || typeof word !== 'object') return;
                        if (!word.id || seenWords.indexOf(word.id) !== -1) word.id = makeUniqueId('word-', seenWords.map(function (id) { return { id: id }; }));
                        seenWords.push(word.id);
                    });
                });
            }
            function categoryKeyExists(key) {
                var parts = key.split('.');
                if (parts.length === 2 && ['cssValues','htmlAttrsByTag','jsMembers','snippets'].indexOf(parts[0]) !== -1) {
                    return !!(data[parts[0]] && Object.prototype.hasOwnProperty.call(data[parts[0]], parts[1]));
                }
                return Object.prototype.hasOwnProperty.call(data, key);
            }
            function defaultTarget(lang) {
                return lang === 'css' ? 'cssProperties' : lang === 'js' ? 'jsWords' : 'htmlTags';
            }
            function isReservedTargetKey(key) {
                return key === '__proto__' || key === 'prototype' || key === 'constructor';
            }
            function isSafeBankTarget(target, lang) {
                if (typeof target !== 'string' || ['html', 'css', 'js'].indexOf(lang) === -1 || !target || target.length > 250) return false;
                if (target === 'snippets.' + lang) return true;
                var parts = target.split('.');
                if (parts.length === 1) return !isReservedTargetKey(target) && languageForKey(target) === lang && /^[A-Za-z][A-Za-z0-9_-]*$/.test(target);
                if (parts.length !== 2 || isReservedTargetKey(parts[1])) return false;
                var root = parts[0], key = parts[1];
                if (root === 'cssValues') return lang === 'css' && /^(?:[A-Za-z][A-Za-z0-9_-]*|--[A-Za-z0-9_-]+)$/.test(key);
                if (root === 'htmlAttrsByTag') return lang === 'html' && /^[A-Za-z][A-Za-z0-9-]*$/.test(key);
                if (root === 'jsMembers') return lang === 'js' && /^[A-Za-z_$][A-Za-z0-9_$-]*$/.test(key);
                return false;
            }
            function targetList(target, lang) {
                if (!isSafeBankTarget(target, lang)) return null;
                if (target === 'snippets.' + lang) {
                    if (!data.snippets || typeof data.snippets !== 'object' || Array.isArray(data.snippets)) data.snippets = {};
                    if (!Object.prototype.hasOwnProperty.call(data.snippets, lang)) Object.defineProperty(data.snippets, lang, { value: [], writable: true, enumerable: true, configurable: true });
                    return Array.isArray(data.snippets[lang]) ? data.snippets[lang] : null;
                }
                if (target.indexOf('cssValues.') === 0) {
                    if (!data.cssValues || typeof data.cssValues !== 'object' || Array.isArray(data.cssValues)) data.cssValues = {};
                    var property = target.slice('cssValues.'.length);
                    if (!Object.prototype.hasOwnProperty.call(data.cssValues, property)) Object.defineProperty(data.cssValues, property, { value: [], writable: true, enumerable: true, configurable: true });
                    return Array.isArray(data.cssValues[property]) ? data.cssValues[property] : null;
                }
                var list = listForKey(target);
                return Array.isArray(list) ? list : null;
            }
            function syncCustomBanks() {
                Object.keys(data).forEach(function (key) {
                    if (Array.isArray(data[key])) data[key] = data[key].filter(function (item) { return !(item && item.__suggestionManagerBankId); });
                });
                ['html', 'css', 'js'].forEach(function (lang) {
                    ['snippets', 'cssValues', 'htmlAttrsByTag', 'jsMembers'].forEach(function (root) {
                        var obj = data[root];
                        if (obj && typeof obj === 'object' && !Array.isArray(obj)) Object.keys(obj).forEach(function (name) {
                            if (Array.isArray(obj[name])) obj[name] = obj[name].filter(function (item) { return !(item && item.__suggestionManagerBankId); });
                        });
                    });
                });
                getCustomBanks().forEach(function (bank) {
                    if (!bank || !bank.id || !bank.lang || !Array.isArray(bank.words)) return;
                    var target = bank.target || defaultTarget(bank.lang);
                    var list = targetList(target, bank.lang);
                    if (!list) return;
                    bank.words.forEach(function (word) {
                        if (!word || word.active === false || !String(word.label || '').trim() || !String(word.insert || '').trim()) return;
                        list.push({ label: String(word.label), insert: String(word.insert), description: String(word.description || ''),
                            active: word.active !== false, __suggestionManagerBankId: bank.id, __suggestionManagerWordId: word.id || '' });
                    });
                });
            }
        

        return Object.freeze({
            clone: clone, languageForKey: languageForKey,
            getSnapshot: getSnapshot, applySnapshot: applySnapshot, getBaseline: getBaseline,
            loadSaved: loadSaved, save: save, restoreBaseline: restoreBaseline,
            arraysFor: arraysFor, listForKey: listForKey, setList: setList,
            makeUniqueId: makeUniqueId, normalizeCustomIds: normalizeCustomIds,
            categoryKeyExists: categoryKeyExists, defaultTarget: defaultTarget,
            isReservedTargetKey: isReservedTargetKey, isSafeBankTarget: isSafeBankTarget,
            targetList: targetList, syncCustomBanks: syncCustomBanks
        });
    }
    global.EditorSuggestionManagerStore = Object.freeze({ create: create });
})(window);
