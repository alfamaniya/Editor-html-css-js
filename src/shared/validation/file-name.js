/* Pure file-name validation and extension inference rules. */
(function (global) {
    'use strict';

    function create(options) {
        options = options || {};
        const maxLength = Number(options.maxLength) || 40;
        const getFiles = typeof options.getFiles === 'function' ? options.getFiles : function () { return []; };

        function validateName(name, excludeId) {
            const value = String(name == null ? '' : name);
            if (!value) return 'Enter a file name.';
            if (value.length > maxLength) return 'File names must be ' + maxLength + ' characters or fewer.';
            if (/[\\/:*?"<>|\\u0000-\\u001f\\u007f-\\u009f]/.test(value)) return 'File names cannot contain \\ / : * ? " < > | or control characters.';
            const files = getFiles();
            if (files.some(function (file) {
                return file.id !== excludeId && file.name.toLowerCase() === value.toLowerCase();
            })) return 'A file with that name already exists.';
            return '';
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
        
        

        return Object.freeze({ validateName: validateName, getTypeFromName: getTypeFromName, getExtensionWarning: getExtensionWarning });
    }

    global.EditorFileNameRules = Object.freeze({ create: create });
})(window);
