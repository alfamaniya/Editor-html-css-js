(function (global) {
    'use strict';

    function create(options) {
        const config = options || {};
        const document = config.document || global.document;
        const storageGet = config.storageGet;
        const storageSet = config.storageSet;
        const storageKey = config.storageKey || 'html-editor-libs-v1';
        const presets = Array.isArray(config.presets) ? config.presets : [];
        const showToast = typeof config.showToast === 'function' ? config.showToast : function () {};
        const updatePreview = typeof config.updatePreview === 'function' ? config.updatePreview : function () {};
        const escapeHtml = typeof config.escapeHtml === 'function' ? config.escapeHtml : function (value) {
            return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
        };
        const fetchCode = config.fetch || global.fetch.bind(global);
        const AbortControllerType = config.AbortController || global.AbortController;
        const setTimer = config.setTimeout || global.setTimeout.bind(global);
        const clearTimer = config.clearTimeout || global.clearTimeout.bind(global);
        let libraries = [];
        let libraryDownloadController = null;
        let libraryDownloadRequest = 0;
        let initialized = false;

        function makeLibId() {
            return 'lib_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
        }

        function loadLibraries() {
            try {
                const raw = storageGet(storageKey);
                if (!raw) return [];
                const arr = JSON.parse(raw);
                if (!Array.isArray(arr)) return [];

                const seenIds = new Set();
                return arr.filter(function (lib) {
                    return lib && typeof lib === 'object' &&
                        typeof lib.name === 'string' &&
                        typeof lib.code === 'string' &&
                        (lib.type === 'css' || lib.type === 'js');
                }).map(function (lib) {
                    let id = typeof lib.id === 'string' && lib.id.trim()
                        ? lib.id.trim().slice(0, 100) : makeLibId();
                    if (seenIds.has(id)) id = makeLibId();
                    seenIds.add(id);
                    return {
                        id: id,
                        name: lib.name.trim().slice(0, 100) || 'Unnamed library',
                        type: lib.type,
                        code: lib.code,
                        enabled: lib.enabled === true
                    };
                });
            } catch (error) {
                return [];
            }
        }

        function saveLibraries() {
            try {
                return storageSet(storageKey, JSON.stringify(libraries));
            } catch (error) {
                return false;
            }
        }

        function copyLibraries(items) {
            return items.map(function (lib) {
                return { id: lib.id, name: lib.name, type: lib.type, code: lib.code, enabled: lib.enabled };
            });
        }

        function renderLibraries() {
            const list = document.getElementById('libList');
            const badge = document.getElementById('libCountBadge');
            if (!libraries.length) {
                list.innerHTML = '<div class="lib-empty">No libraries have been added yet.<br><small>Choose one from the preset list above or paste the code manually.</small></div>';
                badge.textContent = '';
                return;
            }
            const enabled = libraries.filter(function (lib) { return lib.enabled; }).length;
            badge.textContent = '(' + enabled + ' enabled of ' + libraries.length + ')';
            list.innerHTML = libraries.map(function (lib) {
                return '<div class="lib-item' + (lib.enabled ? '' : ' disabled') + '" data-id="' + escapeHtml(lib.id) + '">' +
                    '<input type="checkbox" ' + (lib.enabled ? 'checked' : '') + ' data-action="toggle">' +
                    '<span class="lib-item-name">' + escapeHtml(lib.name) + '</span>' +
                    '<span class="lib-item-type ' + escapeHtml(lib.type) + '">' + (lib.type === 'css' ? 'CSS' : 'JS') + '</span>' +
                    '<button type="button" class="lib-item-del" data-action="delete" title="Delete">🗑</button>' +
                '</div>';
            }).join('');
        }

        function renderPresets() {
            const grid = document.getElementById('libPresetsGrid');
            const search = (document.getElementById('libPresetSearch').value || '').trim().toLowerCase();
            const type = document.getElementById('libPresetTypeFilter').value;
            const filtered = presets.map(function (preset, index) {
                return { preset: preset, index: index };
            }).filter(function (item) {
                const preset = item.preset;
                const matchesText = !search || (preset.name + ' ' + preset.desc).toLowerCase().includes(search);
                return matchesText && (type === 'all' || preset.type === type);
            });
            document.getElementById('libPresetCount').textContent = filtered.length + ' of ' + presets.length + ' libraries';
            if (!filtered.length) {
                grid.innerHTML = '<div class="lib-empty">No libraries match this search. Try another word or choose “All libraries”.</div>';
                return;
            }
            grid.innerHTML = filtered.map(function (item) {
                const preset = item.preset;
                return '<button type="button" class="lib-preset" data-preset-idx="' + item.index + '" data-tooltip="' + escapeHtml(preset.desc) + '">' +
                    '<span class="lib-preset-name">' + escapeHtml(preset.name) + '</span>' +
                    '<span class="lib-preset-desc">' + escapeHtml(preset.desc) + '</span>' +
                    '<span class="lib-preset-type ' + preset.type + '">' + preset.type.toUpperCase() + '</span>' +
                '</button>';
            }).join('');
        }

        async function downloadPreset(event) {
            const button = event.target.closest('.lib-preset');
            if (!button) return;
            const preset = presets[+button.dataset.presetIdx];
            if (!preset) return;

            const nameInput = document.getElementById('libName');
            const typeInput = document.getElementById('libType');
            const codeInput = document.getElementById('libCode');

            if (libraryDownloadController) libraryDownloadController.abort();
            const requestId = ++libraryDownloadRequest;
            const controller = new AbortControllerType();
            libraryDownloadController = controller;

            nameInput.value = preset.name;
            typeInput.value = preset.type;
            codeInput.value = '';
            codeInput.placeholder = 'Downloading from CDN...';
            showToast('⏳ Attempting to download ' + preset.name + ' from CDN...', 'info');

            const timeoutId = setTimer(function () { controller.abort(); }, 8000);
            try {
                const response = await fetchCode(preset.cdn, { signal: controller.signal });
                if (!response.ok) throw new Error('HTTP ' + response.status);
                const code = await response.text();
                if (requestId !== libraryDownloadRequest) return;
                if (code && code.length > 10) {
                    codeInput.value = code;
                    codeInput.placeholder = '';
                    showToast('✅ Code downloaded (' + Math.round(code.length / 1024) + ' KB)', 'success');
                } else {
                    throw new Error('Empty response');
                }
            } catch (error) {
                if (requestId !== libraryDownloadRequest) return;
                codeInput.placeholder = '⚠ Automatic download failed. Paste the code manually.';
                showToast('⚠ Offline or CDN unavailable', 'error');
            } finally {
                clearTimer(timeoutId);
                if (libraryDownloadController === controller) libraryDownloadController = null;
            }
            if (requestId === libraryDownloadRequest) codeInput.focus();
        }

        function addLibrary() {
            const nameInput = document.getElementById('libName');
            const typeInput = document.getElementById('libType');
            const codeInput = document.getElementById('libCode');
            const name = nameInput.value.trim();
            const type = typeInput.value;
            const code = codeInput.value;

            if (!name) {
                showToast('❌ Enter a library name', 'error');
                nameInput.focus();
                return;
            }
            if (!code.trim()) {
                showToast('❌ Enter library code', 'error');
                codeInput.focus();
                return;
            }

            libraries.unshift({ id: makeLibId(), name: name, type: type, code: code, enabled: true });
            if (!saveLibraries()) {
                libraries.shift();
                showToast('❌ Library could not be saved. Check available browser storage.', 'error');
                return;
            }
            renderLibraries();
            nameInput.value = '';
            codeInput.value = '';
            codeInput.placeholder = 'Paste library code here...';
            nameInput.focus();
            updatePreview();
            showToast('✅ Library “' + name + '” added', 'info');
        }

        function toggleLibrary(id, enabled) {
            const library = libraries.find(function (item) { return item.id === id; });
            if (!library) return;
            const previousEnabled = library.enabled;
            library.enabled = !!enabled;
            if (!saveLibraries()) {
                library.enabled = previousEnabled;
                renderLibraries();
                showToast('❌ Library changes could not be saved. Check available browser storage.', 'error');
                return;
            }
            renderLibraries();
            updatePreview();
        }

        function deleteLibrary(id) {
            const index = libraries.findIndex(function (item) { return item.id === id; });
            if (index === -1) return;
            const removed = libraries[index];
            libraries.splice(index, 1);
            if (!saveLibraries()) {
                libraries.splice(index, 0, removed);
                renderLibraries();
                showToast('❌ Library could not be deleted. Check available browser storage.', 'error');
                return;
            }
            renderLibraries();
            updatePreview();
            showToast('🗑 “' + removed.name + '” deleted', 'info');
        }

        function initialize() {
            if (initialized) return api;
            libraries = loadLibraries();
            renderLibraries();
            renderPresets();

            document.getElementById('libPresetSearch').addEventListener('input', renderPresets);
            document.getElementById('libPresetTypeFilter').addEventListener('change', renderPresets);
            document.getElementById('libPresetsGrid').addEventListener('click', downloadPreset);
            document.getElementById('libList').addEventListener('click', function (event) {
                const item = event.target.closest('.lib-item');
                if (!item) return;
                if (event.target.matches('[data-action="delete"]')) deleteLibrary(item.dataset.id);
            });
            document.getElementById('libList').addEventListener('change', function (event) {
                const item = event.target.closest('.lib-item');
                if (!item) return;
                if (event.target.matches('[data-action="toggle"]')) toggleLibrary(item.dataset.id, event.target.checked);
            });
            document.getElementById('libAddBtn').addEventListener('click', addLibrary);
            document.getElementById('libName').addEventListener('keydown', function (event) {
                if (event.key === 'Enter') {
                    event.preventDefault();
                    document.getElementById('libCode').focus();
                }
            });
            initialized = true;
            return api;
        }

        function getAll() {
            return copyLibraries(libraries);
        }

        function getEnabled(type) {
            return copyLibraries(libraries.filter(function (lib) {
                return lib.enabled && (!type || lib.type === type);
            }));
        }

        function destroy() {
            if (libraryDownloadController) libraryDownloadController.abort();
            libraryDownloadController = null;
            libraryDownloadRequest++;
            initialized = false;
        }

        const api = Object.freeze({
            initialize: initialize,
            getAll: getAll,
            getEnabled: getEnabled,
            render: function () {
                renderLibraries();
                renderPresets();
            },
            destroy: destroy
        });
        return api;
    }

    global.EditorLibraryManager = Object.freeze({ create: create });
})(window);
