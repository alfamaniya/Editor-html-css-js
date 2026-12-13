/* سایدبار ابزارها در دسکتاپ و موبایل یک رفتار واحد دارد: پنل روی صفحه باز می‌شود. */
(function () {
    'use strict';

    function init() {
        const sidebar = document.getElementById('toolbarSidebar');
        const openButton = document.getElementById('toolbarSidebarOpen');
        const closeButton = document.getElementById('toolbarSidebarClose');
        const backdrop = document.getElementById('toolbarSidebarBackdrop');
        if (!sidebar || !openButton || !closeButton || !backdrop) return;

        let isOpen = false;
        const transitionFallbackMs = 340;
        let backdropCloseTimer = null;
        let drawerCloseTimer = null;
        let restoreFocusAfterClose = false;

        function finishDrawerClose() {
            if (isOpen) return;
            if (drawerCloseTimer !== null) {
                window.clearTimeout(drawerCloseTimer);
                drawerCloseTimer = null;
            }
            if (restoreFocusAfterClose || sidebar.contains(document.activeElement)) {
                restoreFocusAfterClose = false;
                openButton.focus();
            }
            sidebar.setAttribute('aria-hidden', 'true');
            sidebar.removeAttribute('role');
            sidebar.removeAttribute('aria-modal');
            document.body.classList.remove('toolbar-sidebar-active');
        }

        function setOpen(nextOpen, options) {
            const settings = options || {};
            const wasOpen = isOpen;
            isOpen = Boolean(nextOpen);

            if (isOpen) {
                if (drawerCloseTimer !== null) {
                    window.clearTimeout(drawerCloseTimer);
                    drawerCloseTimer = null;
                }
                restoreFocusAfterClose = false;
            }

            document.body.classList.toggle('toolbar-sidebar-open', isOpen);
            if (isOpen) document.body.classList.add('toolbar-sidebar-active');
            if (isOpen) sidebar.setAttribute('aria-hidden', 'false');
            openButton.setAttribute('aria-expanded', String(isOpen));
            openButton.setAttribute('aria-label', window.ProjectI18n ? window.ProjectI18n.t(isOpen ? 'Close tools sidebar' : 'Open tools sidebar') : (isOpen ? 'Close tools sidebar' : 'Open tools sidebar'));
            openButton.title = isOpen ? 'بستن سایدبار تنظیمات' : 'باز کردن سایدبار تنظیمات';

            if (isOpen) {
                if (backdropCloseTimer !== null) {
                    window.clearTimeout(backdropCloseTimer);
                    backdropCloseTimer = null;
                }
                backdrop.classList.remove('is-closing');
                backdrop.hidden = false;
                backdrop.setAttribute('aria-hidden', 'false');
                /* آغاز قطعی انیمیشن محوشدن پس‌زمینه؛ همان چرخهٔ فایل‌منیجر. */
                void backdrop.offsetWidth;
                backdrop.classList.add('is-visible');
            } else {
                backdrop.classList.remove('is-visible');
                backdrop.setAttribute('aria-hidden', 'true');

                if (!wasOpen || (window.matchMedia &&
                    window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
                    backdrop.classList.remove('is-closing');
                    backdrop.hidden = true;
                } else {
                    /* Keep the backdrop interactive while its opacity transitions out. */
                    backdrop.classList.add('is-closing');
                    if (backdropCloseTimer !== null) {
                        window.clearTimeout(backdropCloseTimer);
                    }
                    backdropCloseTimer = window.setTimeout(function () {
                        backdropCloseTimer = null;
                        if (!isOpen && backdrop.classList.contains('is-closing')) {
                            backdrop.hidden = true;
                            backdrop.classList.remove('is-closing');
                        }
                    }, transitionFallbackMs);
                }
            }

            if (isOpen) {
                sidebar.setAttribute('role', 'dialog');
                sidebar.setAttribute('aria-modal', 'true');
            } else {
                const reducedMotion = window.matchMedia &&
                    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                if (wasOpen && !reducedMotion) {
                    restoreFocusAfterClose = settings.focus === 'open';
                    if (drawerCloseTimer !== null) window.clearTimeout(drawerCloseTimer);
                    drawerCloseTimer = window.setTimeout(finishDrawerClose, transitionFallbackMs);
                } else {
                    restoreFocusAfterClose = false;
                    finishDrawerClose();
                }
            }

            if (settings.focus === 'close' && isOpen) closeButton.focus();
            else if (!isOpen && settings.focus === 'open' && (!wasOpen ||
                (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches))) {
                openButton.focus();
            }
        }

        document.addEventListener('workspace-drawer-open', function (event) {
            if (event.detail !== 'toolbar') setOpen(false);
        });

        openButton.addEventListener('click', function () {
            if (isOpen) setOpen(false, { focus: 'open' });
            else {
                document.dispatchEvent(new CustomEvent('workspace-drawer-open', { detail: 'toolbar' }));
                setOpen(true, { focus: 'close' });
            }
        });

        closeButton.addEventListener('click', function () {
            setOpen(false, { focus: 'open' });
        });

        /* همانند فایل‌منیجر، هر کلیک روی فضای بیرون پنل آن را می‌بندد. */
        backdrop.addEventListener('click', function () {
            setOpen(false, { focus: 'open' });
        });

        backdrop.addEventListener('transitionend', function (event) {
            if (event.target !== backdrop || event.propertyName !== 'opacity' ||
                isOpen || !backdrop.classList.contains('is-closing')) return;

            if (backdropCloseTimer !== null) {
                window.clearTimeout(backdropCloseTimer);
                backdropCloseTimer = null;
            }
            backdrop.hidden = true;
            backdrop.classList.remove('is-closing');
        });

        sidebar.addEventListener('transitionend', function (event) {
            if (event.target === sidebar && event.propertyName === 'transform' && !isOpen) {
                finishDrawerClose();
            }
        });

        document.addEventListener('keydown', function (event) {
            if (!isOpen) return;

            // A visible modal owns keyboard focus while it is open; do not let
            // the background sidebar's focus trap or Escape handler compete.
            const hasActiveModal = Array.from(document.querySelectorAll(
                '[role="dialog"][aria-modal="true"]'
            )).some(function (dialog) {
                return !dialog.closest('[hidden], [inert], [aria-hidden="true"]') &&
                    dialog.getClientRects().length > 0;
            });
            if (hasActiveModal) return;

            if (event.key === 'Escape') {
                event.preventDefault();
                setOpen(false, { focus: 'open' });
                return;
            }

            if (event.key !== 'Tab') return;
            const focusable = Array.from(sidebar.querySelectorAll(
                'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
            )).filter(function (element) {
                return !element.hidden &&
                    element.getAttribute('aria-hidden') !== 'true' &&
                    element.getClientRects().length > 0;
            });

            if (!focusable.length) {
                event.preventDefault();
                closeButton.focus();
                return;
            }

            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && (document.activeElement === first || !sidebar.contains(document.activeElement))) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && (document.activeElement === last || !sidebar.contains(document.activeElement))) {
                event.preventDefault();
                first.focus();
            }
        });

        /* در همهٔ اندازه‌ها سایدبار بسته آغاز می‌شود؛ تغییر اندازه ظاهر پنل را CSS مدیریت می‌کند. */
        setOpen(false);
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
}());
