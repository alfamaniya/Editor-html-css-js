/* Project-facing file operations for the workspace file manager. */
(function (global) {
    'use strict';

    function create(options) {
        const config = options || {};
        const port = config.projectPort;
        const makeId = config.makeId;
        const maxLength = Number(config.maxFileNameLength) || 40;
        if (!port || typeof port.getSnapshot !== 'function' ||
            typeof port.createFile !== 'function' || typeof port.renameFile !== 'function' ||
            typeof port.deleteFile !== 'function' || typeof port.restoreDeletedFile !== 'function' ||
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

        function createFile(name, type) {
            if (validateName(name, null) || !['html', 'css', 'js'].includes(type)) return null;
            return port.createFile({ id: makeId(), name: String(name), type: type, content: '' });
        }

        function renameFile(id, name) {
            if (validateName(name, id)) return false;
            return port.renameFile(id, String(name));
        }

        return Object.freeze({
            validateName: validateName,
            createFile: createFile,
            renameFile: renameFile,
            deleteFile: function (id) { return port.deleteFile(id); },
            restoreDeletedFile: function (info) { return port.restoreDeletedFile(info); }
        });
    }

    global.EditorFileManagerController = Object.freeze({ create: create });
}(window));
