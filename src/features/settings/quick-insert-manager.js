/* Quick Insert manager dialog and editing interactions. */
(function (global) {
    'use strict';

    function init(options) {
        options = options || {};
        const window = options.window || global;
        const document = options.document || global.document;
        const settingsScreen = options.settingsScreen;
        const quickInsertStore = options.quickInsertStore;
        if (!document || !settingsScreen || !quickInsertStore) return false;

                const tabSelect = document.getElementById('quickInsertTab');
                const labelInput = document.getElementById('quickInsertLabel');
                const codeInput = document.getElementById('quickInsertCode');
                const addButton = document.getElementById('btnQuickInsertAdd');
                const cancelButton = document.getElementById('btnQuickInsertCancel');
                const list = document.getElementById('quickInsertList');
                const emptyMessage = document.getElementById('quickInsertEmpty');
                const status = document.getElementById('quickInsertStatus');
                const managerCard = document.getElementById('settingsQuickInsertCard');
                if (!tabSelect || !labelInput || !codeInput || !addButton || !cancelButton || !list || !emptyMessage || !status || !managerCard) return false;

                const managerHeader = managerCard.querySelector('.settings-card-header');
                if (!managerHeader || !document.body || typeof document.createElement !== 'function') return false;

                let editingItemId = null;
                let editingItemType = null;
                let returnFocusTarget = null;

                const modalOverlay = document.createElement('div');
                modalOverlay.className = 'settings-quickinsert-modal-overlay';
                modalOverlay.id = 'settingsQuickInsertModalOverlay';
                modalOverlay.hidden = true;
                modalOverlay.setAttribute('aria-hidden', 'true');

                const closeButton = document.createElement('button');
                closeButton.type = 'button';
                closeButton.className = 'settings-quickinsert-modal-close';
                closeButton.setAttribute('aria-label', 'بستن پنجرهٔ مدیریت درج سریع');
                closeButton.title = 'بستن';
                closeButton.textContent = '×';

                managerCard.classList.add('settings-quickinsert-modal-card');
                managerCard.setAttribute('role', 'dialog');
                managerCard.setAttribute('aria-modal', 'true');
                managerCard.tabIndex = -1;
                managerHeader.appendChild(closeButton);
                modalOverlay.appendChild(managerCard);
                document.body.appendChild(modalOverlay);
        
                const readQuickInsertItems = quickInsertStore.readQuickInsertItems;
                const readBuiltinSettings = quickInsertStore.readBuiltinSettings;
                const saveBuiltinSettings = quickInsertStore.saveBuiltinSettings;
                const getBuiltinItems = quickInsertStore.getBuiltinItems;
                const getAllVisibleItems = quickInsertStore.getAllVisibleItems;
                const saveQuickInsertItems = quickInsertStore.saveQuickInsertItems;
        
                function hasUnsavedQuickInsertChanges() {
                    return Boolean(editingItemId || labelInput.value.trim() || codeInput.value.trim());
                }
        
                function openQuickInsertModal() {
                    if (!modalOverlay.hidden) return;
                    returnFocusTarget = settingsScreen.querySelector('[data-settings-nav="settingsQuickInsertCard"]');
                    modalOverlay.hidden = false;
                    modalOverlay.setAttribute('aria-hidden', 'false');
                    renderQuickInsertList();
                    managerCard.focus();
                }
        
                function closeQuickInsertModal() {
                    if (modalOverlay.hidden) return;
                    if (hasUnsavedQuickInsertChanges() &&
                        !window.confirm('فرم شامل تغییرات ذخیره‌نشده است. بدون ذخیره از پنجره خارج شوید؟')) {
                        return;
                    }
                    if (hasUnsavedQuickInsertChanges()) {
                        resetQuickInsertEditor();
                        status.textContent = 'تغییرات ذخیره‌نشده کنار گذاشته شد.';
                    }
                    modalOverlay.hidden = true;
                    modalOverlay.setAttribute('aria-hidden', 'true');
                    if (returnFocusTarget) returnFocusTarget.focus();
                }
        
                closeButton.addEventListener('click', closeQuickInsertModal);
                modalOverlay.addEventListener('click', function (event) {
                    if (event.target === modalOverlay) closeQuickInsertModal();
                });
                window.addEventListener('editor-open-quick-insert-manager', openQuickInsertModal);
                document.addEventListener('keydown', function (event) {
                    if (modalOverlay.hidden) return;
        
                    if (event.key === 'Escape') {
                        event.preventDefault();
                        closeQuickInsertModal();
                        return;
                    }
                    if (event.key !== 'Tab') return;
        
                    /* فوکوس در محدودهٔ همین دیالوگ بماند؛ والد هنگام فوکوس فرزند دخالت نمی‌کند. */
                    const focusableElements = Array.from(managerCard.querySelectorAll(
                        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
                    )).filter(function (element) {
                        return !element.hidden &&
                            element.getAttribute('aria-hidden') !== 'true' &&
                            element.getClientRects().length > 0;
                    });
        
                    if (!focusableElements.length) {
                        event.preventDefault();
                        managerCard.focus();
                        return;
                    }
        
                    const first = focusableElements[0];
                    const last = focusableElements[focusableElements.length - 1];
                    if (event.shiftKey && (document.activeElement === first ||
                        document.activeElement === managerCard || !managerCard.contains(document.activeElement))) {
                        event.preventDefault();
                        last.focus();
                    } else if (!event.shiftKey && (document.activeElement === last ||
                        document.activeElement === managerCard || !managerCard.contains(document.activeElement))) {
                        event.preventDefault();
                        first.focus();
                    }
                });
        
                function resetQuickInsertEditor() {
                    editingItemId = null;
                    editingItemType = null;
                    labelInput.value = '';
                    codeInput.value = '';
                    tabSelect.disabled = false;
                    addButton.textContent = 'افزودن به فهرست';
                    cancelButton.hidden = true;
                }
        
                function renderQuickInsertList() {
                    const language = tabSelect.value;
                    const items = getAllVisibleItems(language);
                    list.replaceChildren();
                    items.forEach(function (item) {
                        const row = document.createElement('li');
                        row.className = 'settings-quickinsert-item';
                        const details = document.createElement('div');
                        details.className = 'settings-quickinsert-item-details';
                        const titleRow = document.createElement('div');
                        titleRow.className = 'settings-quickinsert-title-row';
                        const title = document.createElement('strong');
                        title.textContent = item.label;
                        const type = document.createElement('span');
                        type.className = 'settings-quickinsert-type';
                        type.textContent = item.type === 'builtin' ? 'پیش‌فرض' : 'سفارشی';
                        titleRow.append(title, type);
                        const preview = document.createElement('code');
                        const fullCode = String(item.prefix || '') + String(item.suffix || '');
                        preview.textContent = fullCode.length > 100 ? fullCode.slice(0, 100) + '…' : fullCode;
                        details.append(titleRow, preview);
                        const actions = document.createElement('div');
                        actions.className = 'settings-quickinsert-item-actions';
                        const edit = document.createElement('button');
                        edit.type = 'button';
                        edit.className = 'settings-quickinsert-edit';
                        edit.dataset.quickInsertEdit = item.id;
                        edit.dataset.quickInsertType = item.type;
                        edit.textContent = 'ویرایش';
                        edit.setAttribute('aria-label', 'ویرایش آیتم ' + item.label);
                        const remove = document.createElement('button');
                        remove.type = 'button';
                        remove.className = 'settings-quickinsert-remove';
                        remove.dataset.quickInsertRemove = item.id;
                        remove.dataset.quickInsertType = item.type;
                        remove.textContent = 'حذف';
                        remove.setAttribute('aria-label', 'حذف آیتم ' + item.label);
                        actions.append(edit, remove);
                        row.append(details, actions);
                        list.appendChild(row);
                    });
                    emptyMessage.hidden = items.length > 0;
                    emptyMessage.textContent = 'برای این تب آیتمی در فهرست درج سریع وجود ندارد.';
                }
        
                tabSelect.addEventListener('change', renderQuickInsertList);
        
                addButton.addEventListener('click', function () {
                    const label = labelInput.value.trim();
                    const code = codeInput.value;
                    if (!label || !code.trim()) {
                        status.textContent = 'عنوان و کد درج‌شونده را وارد کنید.';
                        return;
                    }
        
                    const language = tabSelect.value;
                    const customItems = readQuickInsertItems();
                    const visibleItems = getAllVisibleItems(language);
                    if (!editingItemId && customItems[language].length >= 100) {
                        status.textContent = 'برای هر تب حداکثر ۱۰۰ آیتم سفارشی مجاز است.';
                        return;
                    }
                    if (visibleItems.some(function (item) {
                        return !(item.id === editingItemId && item.type === editingItemType) &&
                            item.label.toLocaleLowerCase() === label.toLocaleLowerCase();
                    })) {
                        status.textContent = 'این عنوان در فهرست همین تب وجود دارد؛ عنوان دیگری انتخاب کنید.';
                        return;
                    }
        
                    if (editingItemType === 'builtin' && editingItemId) {
                        const config = readBuiltinSettings();
                        config[language].overrides[editingItemId] = {
                            label: label,
                            prefix: code,
                            suffix: '',
                            description: label
                        };
                        if (!saveBuiltinSettings(config)) {
                            status.textContent = 'ذخیره‌سازی مرورگر در دسترس نیست؛ ویرایش ثبت نشد.';
                            return;
                        }
                    } else if (editingItemType === 'custom' && editingItemId) {
                        const existing = customItems[language].find(function (item) { return item.id === editingItemId; });
                        if (!existing) {
                            resetQuickInsertEditor();
                            status.textContent = 'آیتم موردنظر پیدا نشد؛ فهرست را دوباره بررسی کنید.';
                            renderQuickInsertList();
                            return;
                        }
                        existing.label = label;
                        existing.prefix = code;
                        existing.suffix = '';
                        existing.description = label;
                        if (!saveQuickInsertItems(customItems)) {
                            status.textContent = 'ذخیره‌سازی مرورگر در دسترس نیست؛ ویرایش ثبت نشد.';
                            return;
                        }
                    } else {
                        customItems[language].push({
                            id: 'custom-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8),
                            label: label,
                            prefix: code,
                            suffix: '',
                            description: label
                        });
                        if (!saveQuickInsertItems(customItems)) {
                            status.textContent = 'ذخیره‌سازی مرورگر در دسترس نیست؛ آیتم ثبت نشد.';
                            return;
                        }
                    }
        
                    const wasEditing = Boolean(editingItemId);
                    const editedType = editingItemType;
                    resetQuickInsertEditor();
                    renderQuickInsertList();
                    status.textContent = wasEditing
                        ? (editedType === 'builtin' ? 'آیتم پیش‌فرض ویرایش شد؛ تغییر فقط در همین مرورگر ذخیره شد.' : 'ویرایش آیتم سفارشی ذخیره شد.')
                        : 'آیتم به فهرست ' + tabSelect.options[tabSelect.selectedIndex].text + ' اضافه و ذخیره شد.';
                    window.dispatchEvent(new CustomEvent('editor-quick-insert-change', { detail: { language: language } }));
                });
        
                cancelButton.addEventListener('click', function () {
                    resetQuickInsertEditor();
                    status.textContent = 'ویرایش لغو شد؛ فهرست تغییری نکرد.';
                });
        
                list.addEventListener('click', function (event) {
                    const editButton = event.target.closest('button[data-quick-insert-edit]');
                    const removeButton = event.target.closest('button[data-quick-insert-remove]');
                    const language = tabSelect.value;
        
                    if (editButton) {
                        const type = editButton.dataset.quickInsertType;
                        const item = getAllVisibleItems(language).find(function (entry) {
                            return entry.id === editButton.dataset.quickInsertEdit && entry.type === type;
                        });
                        if (!item) {
                            status.textContent = 'آیتم موردنظر پیدا نشد.';
                            return;
                        }
                        editingItemId = item.id;
                        editingItemType = type;
                        labelInput.value = item.label;
                        codeInput.value = String(item.prefix || '') + String(item.suffix || '');
                        tabSelect.disabled = true;
                        addButton.textContent = 'ذخیره ویرایش';
                        cancelButton.hidden = false;
                        status.textContent = type === 'builtin'
                            ? 'آیتم پیش‌فرض را تغییر دهید؛ نسخهٔ اصلی محفوظ می‌ماند و تغییر شما در همین مرورگر ذخیره می‌شود.'
                            : 'عنوان یا کد را تغییر دهید و «ذخیره ویرایش» را بزنید.';
                        labelInput.focus();
                        return;
                    }
        
                    if (removeButton) {
                        const type = removeButton.dataset.quickInsertType;
                        const id = removeButton.dataset.quickInsertRemove;
                        if (type === 'builtin') {
                            const config = readBuiltinSettings();
                            if (!config[language].deleted.includes(id)) config[language].deleted.push(id);
                            delete config[language].overrides[id];
                            if (!saveBuiltinSettings(config)) {
                                status.textContent = 'حذف انجام نشد؛ ذخیره‌سازی مرورگر در دسترس نیست.';
                                return;
                            }
                        } else {
                            const allItems = readQuickInsertItems();
                            allItems[language] = allItems[language].filter(function (item) { return item.id !== id; });
                            if (!saveQuickInsertItems(allItems)) {
                                status.textContent = 'حذف انجام نشد؛ ذخیره‌سازی مرورگر در دسترس نیست.';
                                return;
                            }
                        }
                        if (editingItemId === id) resetQuickInsertEditor();
                        renderQuickInsertList();
                        status.textContent = type === 'builtin'
                            ? 'آیتم پیش‌فرض از فهرست این مرورگر حذف شد.'
                            : 'آیتم سفارشی از فهرست همین تب حذف شد.';
                        window.dispatchEvent(new CustomEvent('editor-quick-insert-change', { detail: { language: language } }));
                    }
                });
        
                renderQuickInsertList();
        
        return true;
    }

    global.EditorQuickInsertManager = Object.freeze({ init: init });
})(window);
