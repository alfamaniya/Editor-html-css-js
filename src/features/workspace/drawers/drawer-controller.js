/* Shared accessible drawer controller for workspace side panels. */
(function (global) {
    'use strict';

    function create(options) {
        const config = options || {};
        const window = config.window || global;
        const document = config.document || window.document;
        const openButton = config.openButton;
        const closeButton = config.closeButton;
        const panel = config.panel;
        const backdrop = config.backdrop;
        if (!document || !openButton || !closeButton || !panel || !backdrop) return null;

        const panelClass = config.panelClass || 'drawer-open';
        const bodyClass = config.bodyClass || 'drawer-active';
        const backdropClass = config.backdropClass || 'is-visible';
        const eventName = config.eventName || 'workspace-drawer-open';
        const eventValue = config.eventValue || 'drawer';
        const openLabel = config.openLabel || 'Open panel';
        const closeLabel = config.closeLabel || 'Close panel';
        const transitionFallbackMs = Number(config.transitionFallbackMs) || 280;
        const focusableSelector = config.focusableSelector ||
            'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
        const cleanups = [];
        let isOpen = false;
        let destroyed = false;

        function listen(target, type, callback, settings) {
            target.addEventListener(type, callback, settings);
            cleanups.push(function () { target.removeEventListener(type, callback, settings); });
        }

        function setOpen(nextOpen, settings) {
            if (destroyed) return;
            const state = settings || {};
            const wasOpen = isOpen;
            isOpen = Boolean(nextOpen);

            panel.classList.toggle(panelClass, isOpen);
            panel.setAttribute('aria-hidden', String(!isOpen));
            openButton.setAttribute('aria-expanded', String(isOpen));
            openButton.setAttribute('aria-label', isOpen ? closeLabel : openLabel);
            openButton.title = isOpen ? closeLabel : openLabel;
            document.body.classList.toggle(bodyClass, isOpen);

            if (isOpen) {
                panel.setAttribute('role', 'dialog');
                panel.setAttribute('aria-modal', 'true');
                backdrop.hidden = false;
                backdrop.setAttribute('aria-hidden', 'false');
                void backdrop.offsetWidth;
                backdrop.classList.add(backdropClass);
            } else {
                panel.removeAttribute('role');
                panel.removeAttribute('aria-modal');
                backdrop.classList.remove(backdropClass);
                backdrop.setAttribute('aria-hidden', 'true');
                if (!wasOpen || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
                    backdrop.hidden = true;
                } else {
                    window.setTimeout(function () {
                        if (!isOpen) backdrop.hidden = true;
                    }, transitionFallbackMs);
                }
            }

            if (state.focus === 'close' && isOpen) closeButton.focus();
            else if (!isOpen && state.focus === 'open') openButton.focus();
        }

        function onDrawerOpen(event) {
            if (event.detail !== eventValue) setOpen(false);
        }
        function onOpenClick() {
            if (isOpen) setOpen(false, { focus: 'open' });
            else {
                document.dispatchEvent(new window.CustomEvent(eventName, { detail: eventValue }));
                setOpen(true, { focus: 'close' });
            }
        }
        function onCloseClick() { setOpen(false, { focus: 'open' }); }
        function onBackdropClick() { setOpen(false, { focus: 'open' }); }
        function onKeyDown(event) {
            if (!isOpen) return;
            if (event.key === 'Escape') {
                event.preventDefault();
                setOpen(false, { focus: 'open' });
                return;
            }
            if (event.key !== 'Tab') return;
            const focusable = Array.from(panel.querySelectorAll(focusableSelector)).filter(function (element) {
                return !element.hidden && element.getAttribute('aria-hidden') !== 'true' && element.getClientRects().length > 0;
            });
            if (!focusable.length) {
                event.preventDefault();
                closeButton.focus();
                return;
            }
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && (document.activeElement === first || !panel.contains(document.activeElement))) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && (document.activeElement === last || !panel.contains(document.activeElement))) {
                event.preventDefault();
                first.focus();
            }
        }

        listen(document, 'workspace-drawer-open', onDrawerOpen);
        listen(openButton, 'click', onOpenClick);
        listen(closeButton, 'click', onCloseClick);
        listen(backdrop, 'click', onBackdropClick);
        listen(document, 'keydown', onKeyDown);
        setOpen(false);

        return Object.freeze({
            setOpen: setOpen,
            isOpen: function () { return isOpen; },
            destroy: function () {
                if (destroyed) return;
                setOpen(false);
                destroyed = true;
                cleanups.forEach(function (cleanup) { cleanup(); });
            }
        });
    }

    global.EditorDrawerController = Object.freeze({ create: create });
})(window);
