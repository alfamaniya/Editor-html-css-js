(function(global) {
    'use strict';

    function create(options) {
        const document = options.document;
        const nameModal = options.nameModal;
        const actions = options.actions || {};
        const getActiveTab = options.getActiveTab;
        const handler = function(event) {
            if (event.key === 'Escape' && nameModal && !nameModal.hidden) {
                event.preventDefault();
                actions.closeNameModal();
                return;
            }
            if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
            const key = String(event.key).toLowerCase();
            if (key === 's' && event.shiftKey) {
                event.preventDefault();
                actions.saveAs();
                return;
            }
            if (key === 's') {
                event.preventDefault();
                actions.save();
                return;
            }
            if (key === 'f') {
                event.preventDefault();
                actions.find();
                return;
            }
            const tag = (event.target && event.target.tagName || '').toUpperCase();
            if (tag === 'TEXTAREA' || tag === 'INPUT') return;
            if (getActiveTab() === 'libs') return;
            if (key === 'z' && !event.shiftKey) {
                event.preventDefault();
                actions.undo();
            } else if (key === 'y' || (key === 'z' && event.shiftKey)) {
                event.preventDefault();
                actions.redo();
            }
        };

        document.addEventListener('keydown', handler, true);
        return Object.freeze({
            destroy: function() {
                document.removeEventListener('keydown', handler, true);
            }
        });
    }

    global.EditorKeyboardShortcuts = Object.freeze({ create: create });
})(window);
