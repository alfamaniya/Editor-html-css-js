/* Owns editor project state and its versioned browser-storage lifecycle. */
(function (global) {
    'use strict';

    function create(options) {
        const config = options || {};
        const langs = Array.isArray(config.langs) ? config.langs.slice() : ['html', 'css', 'js'];
        const makeId = config.makeId;
        const storageGet = config.storageGet;
        const storageSet = config.storageSet;
        const sessionStorage = config.sessionStorage || null;
        const projectKey = config.projectKey || 'html-editor-project-v3';
        const legacyKey = config.legacyKey || 'html-editor-code-v2';
        const recoveryKey = config.recoveryKey || 'html-editor-project-v3-recovery';
        const maxFileNameLength = Number(config.maxFileNameLength) || 40;
        const defaults = config.defaults || {};
        const isUntouchedLegacyStarter = typeof config.isUntouchedLegacyStarter === 'function'
            ? config.isUntouchedLegacyStarter : function () { return false; };
        if (typeof makeId !== 'function' || typeof storageGet !== 'function' || typeof storageSet !== 'function') {
            throw new TypeError('ProjectStore requires makeId, storageGet and storageSet functions.');
        }

        let state = null;
        let loadWarning = '';
        let recoveryAvailable = false;

        function snapshotFile(file) {
            if (!file) return null;
            return Object.freeze({ id: file.id, name: file.name, type: file.type, content: file.content });
        }

        function snapshot() {
            if (!state) return null;
            const result = {
                files: Object.freeze(state.files.map(snapshotFile)),
                activeFileId: state.activeFileId,
                lastActiveByLang: Object.freeze(Object.assign({}, state.lastActiveByLang))
            };
            // Keep the legacy v2 migration shape intact; do not synthesize v3 metadata.
            if (Object.prototype.hasOwnProperty.call(state, 'documentTitle')) {
                result.documentTitle = state.documentTitle;
            }
            if (Object.prototype.hasOwnProperty.call(state, 'headExtras')) {
                result.headExtras = state.headExtras;
            }
            return Object.freeze(result);
        }

        function createDefaultProject() {
            const ids = {};
            langs.forEach(function (lang) { ids[lang] = makeId(); });
            return {
                files: langs.map(function (lang) {
                    const names = { html: 'index.html', css: 'style.css', js: 'script.js' };
                    return {
                        id: ids[lang],
                        name: names[lang] || ('untitled.' + lang),
                        type: lang,
                        content: typeof defaults[lang] === 'string' ? defaults[lang] : ''
                    };
                }),
                activeFileId: ids[langs[0]],
                lastActiveByLang: Object.assign({}, ids),
                documentTitle: 'My Page',
                headExtras: ''
            };
        }

        function normalizeProject(parsed) {
            if (!parsed || !Array.isArray(parsed.files)) return null;
            const seenIds = new Set();
            const validFiles = parsed.files
                .filter(function (file) {
                    return file && typeof file === 'object' &&
                        langs.includes(file.type) && typeof file.content === 'string';
                })
                .map(function (file) {
                    let id = (typeof file.id === 'string' && file.id) ? file.id : makeId();
                    if (seenIds.has(id)) id = makeId();
                    seenIds.add(id);
                    const name = (typeof file.name === 'string' && file.name.trim())
                        ? file.name.trim().slice(0, maxFileNameLength)
                        : 'untitled.' + file.type;
                    return { id: id, name: name, type: file.type, content: file.content };
                });
            if (!validFiles.length) return null;

            const requestedLast = parsed.lastActiveByLang && typeof parsed.lastActiveByLang === 'object'
                ? parsed.lastActiveByLang : {};
            const lastActiveByLang = {};
            langs.forEach(function (lang) {
                const candidate = validFiles.find(function (file) {
                    return file.id === requestedLast[lang] && file.type === lang;
                }) || validFiles.find(function (file) { return file.type === lang; });
                lastActiveByLang[lang] = candidate ? candidate.id : null;
            });
            const active = validFiles.find(function (file) { return file.id === parsed.activeFileId; });
            return {
                files: validFiles,
                activeFileId: active ? active.id : validFiles[0].id,
                lastActiveByLang: lastActiveByLang,
                documentTitle: typeof parsed.documentTitle === 'string'
                    ? parsed.documentTitle.slice(0, 200) : 'My Page',
                headExtras: typeof parsed.headExtras === 'string' ? parsed.headExtras : ''
            };
        }

        function preserveRecovery(raw) {
            recoveryAvailable = storageSet(recoveryKey, raw);
            loadWarning = recoveryAvailable
                ? 'Saved project data could not be loaded. Download the recovery copy before editing.'
                : 'Saved project data could not be loaded, and the browser could not preserve a recovery copy.';
        }

        function load() {
            loadWarning = '';
            recoveryAvailable = false;
            const rawProject = storageGet(projectKey);
            let skipLegacyStarterUpgrade = false;
            try {
                skipLegacyStarterUpgrade = !!(sessionStorage &&
                    sessionStorage.getItem('editor-backup-project-restore-v1') === '1');
                if (skipLegacyStarterUpgrade && sessionStorage) {
                    sessionStorage.removeItem('editor-backup-project-restore-v1');
                }
            } catch (error) {}

            try {
                if (rawProject) {
                    const parsed = JSON.parse(rawProject);
                    const normalized = normalizeProject(parsed);
                    if (normalized) {
                        if (!skipLegacyStarterUpgrade && isUntouchedLegacyStarter(normalized.files)) {
                            recoveryAvailable = storageSet(recoveryKey, rawProject);
                            if (recoveryAvailable) {
                                const upgraded = createDefaultProject();
                                if (storageSet(projectKey, JSON.stringify(upgraded))) {
                                    state = upgraded;
                                    return snapshot();
                                }
                                loadWarning = 'The starter project was not upgraded because the new project could not be saved. The original project is preserved in recovery.';
                            } else {
                                loadWarning = 'The starter project was not upgraded because a recovery copy could not be saved. The original project remains unchanged.';
                            }
                            state = normalized;
                            return snapshot();
                        }
                        state = normalized;
                        return snapshot();
                    }
                }
            } catch (error) {}

            if (rawProject) preserveRecovery(rawProject);

            try {
                const legacyRaw = storageGet(legacyKey);
                if (legacyRaw) {
                    const parsed = JSON.parse(legacyRaw);
                    if (parsed && (parsed.html || parsed.css || parsed.js)) {
                        const ids = {};
                        langs.forEach(function (lang) { ids[lang] = makeId(); });
                        const migrated = {
                            files: langs.map(function (lang) {
                                const names = { html: 'index.html', css: 'style.css', js: 'script.js' };
                                const value = parsed[lang];
                                return {
                                    id: ids[lang],
                                    name: names[lang] || ('untitled.' + lang),
                                    type: lang,
                                    content: typeof value === 'string'
                                        ? value : (typeof defaults[lang] === 'string' ? defaults[lang] : '')
                                };
                            }),
                            activeFileId: ids[langs[0]],
                            lastActiveByLang: Object.assign({}, ids)
                        };
                        if (isUntouchedLegacyStarter(migrated.files)) {
                            state = createDefaultProject();
                            storageSet(projectKey, JSON.stringify(state));
                            return snapshot();
                        }
                        state = migrated;
                        return snapshot();
                    }
                }
            } catch (error) {}

            state = createDefaultProject();
            return snapshot();
        }

        function save() {
            if (!state) return false;
            try { return storageSet(projectKey, JSON.stringify(state)); }
            catch (error) { return false; }
        }

        function ensureRequiredFiles() {
            if (!state) return false;
            langs.forEach(function (lang) {
                if (!state.files.some(function (file) { return file.type === lang; })) {
                    const blank = { id: makeId(), name: 'untitled.' + lang, type: lang, content: '' };
                    state.files.push(blank);
                    state.lastActiveByLang[lang] = blank.id;
                } else if (!state.lastActiveByLang[lang]) {
                    const file = state.files.find(function (item) { return item.type === lang; });
                    if (file) state.lastActiveByLang[lang] = file.id;
                }
            });
            if (!state.activeFileId || !getFile(state.activeFileId)) {
                state.activeFileId = state.files[0].id;
            }
            return true;
        }

        function getFile(id) {
            return state ? state.files.find(function (file) { return file.id === id; }) || null : null;
        }

        function getFileForLang(lang) {
            if (!state || !langs.includes(lang)) return null;
            const id = state.lastActiveByLang[lang];
            let file = id ? getFile(id) : null;
            if (file && file.type === lang) return file;
            file = state.files.find(function (item) { return item.type === lang; }) || null;
            if (file) state.lastActiveByLang[lang] = file.id;
            return file;
        }

        function createFile(file) {
            if (!state || !file || !file.id || !file.name || !langs.includes(file.type)) return null;
            if (state.files.some(function (item) { return item.name.toLowerCase() === file.name.toLowerCase(); })) return null;
            const created = { id: file.id, name: file.name, type: file.type, content: String(file.content == null ? '' : file.content) };
            state.files.push(created);
            return snapshotFile(created);
        }

        function renameFile(id, name) {
            const file = getFile(id);
            if (!file || state.files.some(function (item) {
                return item.id !== id && item.name.toLowerCase() === String(name).toLowerCase();
            })) return false;
            file.name = String(name);
            return true;
        }

        function deleteFile(id) {
            if (!state) return null;
            const index = state.files.findIndex(function (file) { return file.id === id; });
            if (index < 0) return null;
            const file = state.files[index];
            const info = {
                file: snapshotFile(file), index: index,
                wasActive: state.activeFileId === id,
                prevLastActive: state.lastActiveByLang[file.type], blankId: null
            };
            state.files.splice(index, 1);
            langs.forEach(function (lang) {
                if (state.lastActiveByLang[lang] === id) state.lastActiveByLang[lang] = null;
            });
            if (!state.files.some(function (item) { return item.type === file.type; })) {
                const blank = { id: makeId(), name: 'untitled.' + file.type, type: file.type, content: '' };
                state.files.push(blank);
                state.lastActiveByLang[file.type] = blank.id;
                info.blankId = blank.id;
            }
            return Object.freeze(info);
        }

        function restoreDeletedFile(info) {
            if (!state || !info || !info.file || getFile(info.file.id)) return false;
            if (info.blankId) {
                const blankIndex = state.files.findIndex(function (item) {
                    return item.id === info.blankId && item.content === '';
                });
                if (blankIndex !== -1) state.files.splice(blankIndex, 1);
            }
            const restored = {
                id: info.file.id, name: info.file.name,
                type: info.file.type, content: info.file.content
            };
            state.files.splice(Math.min(info.index, state.files.length), 0, restored);
            const currentLastActive = state.lastActiveByLang[restored.type];
            if (info.prevLastActive === restored.id &&
                (!currentLastActive || currentLastActive === info.blankId)) {
                state.lastActiveByLang[restored.type] = restored.id;
            } else if (!currentLastActive || !getFile(currentLastActive)) {
                state.lastActiveByLang[restored.type] = restored.id;
            }
            if (info.wasActive) state.activeFileId = restored.id;
            return true;
        }

        function setActiveFile(id) {
            const file = getFile(id);
            if (!file) return false;
            state.activeFileId = id;
            state.lastActiveByLang[file.type] = id;
            return true;
        }

        function updateFileContent(id, content) {
            const file = getFile(id);
            if (!file) return false;
            file.content = String(content == null ? '' : content);
            return true;
        }

        function reset() {
            state = createDefaultProject();
            return snapshot();
        }

        return Object.freeze({
            load: load,
            save: save,
            reset: reset,
            createDefaultProject: createDefaultProject,
            ensureRequiredFiles: ensureRequiredFiles,
            getSnapshot: snapshot,
            getFile: function (id) { return snapshotFile(getFile(id)); },
            getFileForLang: function (lang) { return snapshotFile(getFileForLang(lang)); },
            createFile: createFile,
            renameFile: renameFile,
            deleteFile: deleteFile,
            restoreDeletedFile: restoreDeletedFile,
            setActiveFile: setActiveFile,
            updateFileContent: updateFileContent,
            getLoadWarning: function () { return loadWarning; },
            hasRecoveryCopy: function () { return recoveryAvailable; },
        });
    }

    global.EditorProjectStore = Object.freeze({ create: create });
}(window));
