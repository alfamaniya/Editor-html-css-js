// Preview scheduling, iframe document updates, and strict message validation.
(function (global) {
    'use strict';

    function create(options) {
        const config = options || {};
        const window = config.window || global;
        const outputFrame = config.outputFrame;
        const buildDocument = config.buildDocument;
        const getAutoPreviewEnabled = typeof config.getAutoPreviewEnabled === 'function'
            ? config.getAutoPreviewEnabled : function () { return true; };
        const getDelay = typeof config.getDelay === 'function' ? config.getDelay : function () { return 120; };
        const showToast = typeof config.showToast === 'function' ? config.showToast : function () {};
        const saveCode = typeof config.saveCode === 'function' ? config.saveCode : function () {};
        const setTimer = config.setTimeout || window.setTimeout.bind(window);
        const clearTimer = config.clearTimeout || window.clearTimeout.bind(window);
        let timer = null;

        if (!outputFrame || typeof buildDocument !== 'function') {
            throw new TypeError('PreviewController requires outputFrame and buildDocument.');
        }

        function cancel() {
            clearTimer(timer);
            timer = null;
        }

        function updateNow() {
            cancel();
            outputFrame.srcdoc = buildDocument(false);
        }

        function schedule() {
            cancel();
            if (!getAutoPreviewEnabled()) return;
            timer = setTimer(updateNow, getDelay());
        }

        function hasExactMessageKeys(message, expected) {
            if (!message || typeof message !== 'object' || Array.isArray(message)) return false;
            const keys = Object.keys(message);
            return keys.length === expected.length && expected.every(function (key) {
                return Object.prototype.hasOwnProperty.call(message, key);
            });
        }

        window.addEventListener('message', function (event) {
            // The sandboxed srcdoc has an opaque origin; source identity and a strict schema are used instead of event.origin.
            if (event.source !== outputFrame.contentWindow) return;
            const message = event.data;
            if (!message || typeof message !== 'object' || Array.isArray(message) || message.version !== 1) return;

            if (message.type === 'editor:error') {
                if (!hasExactMessageKeys(message, ['version', 'type', 'message']) || typeof message.message !== 'string') return;
                const detail = message.message.trim().slice(0, 2000);
                if (detail) showToast('JS error: ' + detail, 'error');
                return;
            }
            if (message.type === 'editor:save') {
                if (!hasExactMessageKeys(message, ['version', 'type'])) return;
                saveCode();
            }
        });

        return Object.freeze({ updateNow: updateNow, schedule: schedule, cancel: cancel });
    }

    global.EditorPreviewController = Object.freeze({ create: create });
})(window);
