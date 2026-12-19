/* File Manager drawer configuration; behavior is owned by DrawerController. */
(function (window) {
    'use strict';

    function init() {
        const document = window.document;
        const controller = window.EditorDrawerController.create({
            window: window,
            document: document,
            openButton: document.getElementById('fileManagerOpenButton'),
            closeButton: document.getElementById('fileManagerCloseButton'),
            panel: document.getElementById('fileExplorer'),
            backdrop: document.getElementById('fileManagerBackdrop'),
            panelClass: 'file-manager-drawer-open',
            bodyClass: 'file-manager-drawer-active',
            backdropClass: 'is-visible',
            eventName: 'workspace-drawer-open',
            eventValue: 'file-manager',
            openLabel: 'باز کردن فایل‌منیجر',
            closeLabel: 'بستن فایل‌منیجر',
            transitionFallbackMs: 280
        });
        if (controller) window.EditorFileManagerDrawer = controller;
    }

    if (window.document.readyState === 'loading') window.document.addEventListener('DOMContentLoaded', init);
    else init();
})(window);
