/* Project-facing file operations for the workspace file manager. */
(function (global) {
    'use strict';

    function create(options) {
        const config = options || {};
        const port = config.projectPort;
        const makeId = config.makeId;
        const maxLength = Number(config.maxFileNameLength) || 40;
        if (!port || typeof port.getSnapshot !== 'function' || typeof port.getFile !== 'function' ||
            typeof port.createFile !== 'function' || typeof port.renameFile !== 'function' ||
            typeof port.deleteFile !== 'function' || typeof port.restoreDeletedFile !== 'function' ||
            typeof port.getFileForLang !== 'function' || typeof port.setActiveFile !== 'function' ||
            typeof makeId !== 'function') {
            throw new TypeError('FileManagerController requires a mutable projectPort and makeId.');
        }

        function validateName(name, excludeId) {
            const value = String(name == null ? '' : name);
            if (!value) return 'Enter a file name.';
            if (value.length > maxLength) return 'File names must be ' + maxLength + ' characters or fewer.';
            if (/[\\/:*?"<>|\u0000-\u001f\u007f-\u009f]/.test(value)) return 'File names cannot contain \\ / : * ? " < > | or control characters.';
            const snapshot = port.getSnapshot();
            if (snapshot.files.some(function (file) {
                return file.id !== excludeId && file.name.toLowerCase() === value.toLowerCase();
            })) return 'A file with that name already exists.';
            return '';
        }

        function listFiles(options) {
            const settings = options || {};
            const query = String(settings.query || '').trim().toLowerCase();
            const typeFilter = settings.type || 'all';
            const groupMode = settings.group || 'manual';
            const files = port.getSnapshot().files.filter(function (file) {
                return (typeFilter === 'all' || file.type === typeFilter) &&
                    (!query || file.name.toLowerCase().includes(query));
            });
            if (groupMode === 'type') {
                const order = { html: 0, css: 1, js: 2 };
                files.sort(function (a, b) {
                    return order[a.type] - order[b.type] || a.name.localeCompare(b.name);
                });
            } else if (groupMode === 'name') {
                files.sort(function (a, b) { return a.name.localeCompare(b.name); });
            }
            return files;
        }

        function getTypeFromName(name) {
            const match = String(name == null ? '' : name).match(/\.([^.]+)$/);
            const extension = match ? match[1].toLowerCase() : '';
            return ({ html: 'html', htm: 'html', css: 'css', js: 'js', mjs: 'js' })[extension] || null;
        }

        function getExtensionWarning(name, type) {
            const inferredType = getTypeFromName(name);
            return inferredType && inferredType !== type
                ? 'The file extension does not match the selected ' + String(type).toUpperCase() + ' type.'
                : '';
        }

        function createFile(name, type) {
            if (validateName(name, null) || !['html', 'css', 'js'].includes(type)) return null;
            return port.createFile({ id: makeId(), name: String(name), type: type, content: '' });
        }

        function createFileFromName(name, fallbackType) {
            let value = String(name == null ? '' : name).trim();
            if (!value) {
                return Object.freeze({
                    file: null,
                    name: value,
                    type: null,
                    error: 'Enter a file name with an extension, e.g. style.css'
                });
            }
            if (!/\.[^.]+$/.test(value)) {
                const fallback = ['html', 'css', 'js'].includes(fallbackType) ? fallbackType : 'html';
                value += '.' + fallback;
            }
            const type = getTypeFromName(value);
            if (!type) {
                return Object.freeze({
                    file: null,
                    name: value,
                    type: null,
                    error: 'Supported extensions: .html, .htm, .css, .js, .mjs'
                });
            }
            const error = validateName(value, null);
            if (error) return Object.freeze({ file: null, name: value, type: type, error: error });

            const file = createFile(value, type);
            if (!file) {
                return Object.freeze({
                    file: null,
                    name: value,
                    type: type,
                    error: validateName(value, null) || 'Unable to create the file.'
                });
            }
            return Object.freeze({ file: file, name: value, type: type, error: '' });
        }

        function renameFile(id, name) {
            if (validateName(name, id)) return false;
            return port.renameFile(id, String(name));
        }

        function selectFile(id) {
            const file = port.getFile(id);
            if (!file || !port.setActiveFile(id)) return null;
            return file;
        }

        function selectLanguageFile(type) {
            if (!['html', 'css', 'js'].includes(type)) return null;
            const file = port.getFileForLang(type);
            if (!file || !port.setActiveFile(file.id)) return null;
            return file;
        }

        function deleteFile(id, preferredType) {
            const info = port.deleteFile(id);
            if (!info) return null;

            let nextActiveFile = null;
            if (info.wasActive) {
                const language = ['html', 'css', 'js'].includes(preferredType)
                    ? preferredType
                    : info.file.type;
                nextActiveFile = port.getFileForLang(language);
                if (!nextActiveFile) {
                    const snapshot = port.getSnapshot();
                    nextActiveFile = snapshot.files[0] || null;
                }
                if (nextActiveFile && !port.setActiveFile(nextActiveFile.id)) {
                    nextActiveFile = null;
                }
            }

            return Object.freeze(Object.assign({}, info, { nextActiveFile: nextActiveFile }));
        }

        return Object.freeze({
            validateName: validateName,
            listFiles: listFiles,
            getTypeFromName: getTypeFromName,
            getExtensionWarning: getExtensionWarning,
            createFile: createFile,
            createFileFromName: createFileFromName,
            renameFile: renameFile,
            selectFile: selectFile,
            selectLanguageFile: selectLanguageFile,
            deleteFile: deleteFile,
            restoreDeletedFile: function (info) { return port.restoreDeletedFile(info); }
        });
    }

    global.EditorFileManagerController = Object.freeze({ create: create });
}(window));
