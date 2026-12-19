/* Action dispatcher for the native workspace menu dropdowns. */
(function(global) {
    'use strict';

    function create(options) {
        const bar = options.element;
        const document = options.document;
        const actions = options.actions || {};

        function close() {
            bar.querySelectorAll('.workspace-menu-dropdown[open]').forEach(function(menu) {
                menu.open = false;
            });
        }

        function onBarClick(event) {
            const item = event.target.closest('[data-menu-action]');
            if (!item || !bar.contains(item)) return;
            close();
            const action = actions[item.dataset.menuAction];
            if (typeof action === 'function') action();
        }

        function onDocumentClick(event) {
            if (!bar.contains(event.target)) close();
        }

        function onDocumentKeydown(event) {
            if (event.key === 'Escape') close();
        }

        bar.addEventListener('click', onBarClick);
        document.addEventListener('click', onDocumentClick);
        document.addEventListener('keydown', onDocumentKeydown);

        return Object.freeze({
            close: close,
            destroy: function() {
                bar.removeEventListener('click', onBarClick);
                document.removeEventListener('click', onDocumentClick);
                document.removeEventListener('keydown', onDocumentKeydown);
                close();
            }
        });
    }

    global.EditorAppMenu = Object.freeze({ create: create });
})(window);
