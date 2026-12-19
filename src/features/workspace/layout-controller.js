(function(global) {
    'use strict';

    function create(options) {
        const root = options.root;
        const window = options.window;
        const document = options.document;
        const divider = options.divider;
        const container = options.container;
        const storageGet = options.storageGet;
        const storageSet = options.storageSet;
        const isAutoSaveEnabled = options.isAutoSaveEnabled;
        const getActiveEditor = options.getActiveEditor;
        const dispatch = options.dispatch || function(name, value) {
            window.dispatchEvent(new CustomEvent(name, { detail: { value: value } }));
        };
        let fontSize = Number(options.initialFontSize) || 15;
        let splitRatio = Number(options.initialSplitRatio) || 50;

        function applyFontSize(persist, notify, syncEditor) {
            fontSize = Math.max(10, Math.min(30, fontSize));
            root.style.setProperty('--editor-font', fontSize + 'px');
            if (persist !== false && isAutoSaveEnabled()) storageSet(options.fontKey, fontSize);
            if (syncEditor !== false) {
                const editor = getActiveEditor();
                if (editor) editor.syncScroll();
            }
            if (notify !== false) dispatch('editor-font-size-change', fontSize);
            return fontSize;
        }

        function setFontSize(value, persist, notify) {
            fontSize = Number(value) || 15;
            return applyFontSize(persist, notify);
        }

        function changeFontSize(delta) {
            fontSize += Number(delta) || 0;
            return applyFontSize();
        }

        function isVerticalSplit() {
            const layout = root.dataset.layout;
            return layout === 'stacked' ||
                (layout !== 'stacked' && window.matchMedia('(max-width: 768px)').matches);
        }

        function applySplitRatio(value, persist) {
            const ratio = Number(value);
            if (!Number.isFinite(ratio)) return splitRatio;
            splitRatio = Math.max(15, Math.min(85, ratio));
            root.style.setProperty('--editor-pane-ratio', splitRatio + '%');
            if (persist !== false && isAutoSaveEnabled()) storageSet(options.splitKey, splitRatio);
            return splitRatio;
        }

        let dragging = false;
        function endDrag(event) {
            if (!dragging) return;
            dragging = false;
            divider.classList.remove('dragging');
            document.body.style.userSelect = '';
            document.body.style.cursor = '';
            try { divider.releasePointerCapture(event.pointerId); } catch (error) {}
            if (isAutoSaveEnabled()) storageSet(options.splitKey, splitRatio);
            dispatch('editor-split-ratio-change', splitRatio);
        }

        const onPointerDown = function(event) {
            event.preventDefault();
            dragging = true;
            divider.classList.add('dragging');
            document.body.style.userSelect = 'none';
            document.body.style.cursor = isVerticalSplit() ? 'row-resize' : 'col-resize';
            try { divider.setPointerCapture(event.pointerId); } catch (error) {}
        };
        const onPointerMove = function(event) {
            if (!dragging) return;
            const rect = container.getBoundingClientRect();
            const stacked = isVerticalSplit();
            const extent = stacked ? rect.height : rect.width;
            if (extent <= 0) return;
            const position = stacked ? event.clientY - rect.top : event.clientX - rect.left;
            applySplitRatio((position / extent) * 100, false);
        };
        divider.addEventListener('pointerdown', onPointerDown);
        divider.addEventListener('pointermove', onPointerMove);
        divider.addEventListener('pointerup', endDrag);
        divider.addEventListener('pointercancel', endDrag);

        const savedFont = parseInt(storageGet(options.fontKey), 10);
        if (Number.isFinite(savedFont)) {
            fontSize = savedFont;
            applyFontSize(false, false, false);
        }
        const savedSplit = parseFloat(storageGet(options.splitKey));
        if (Number.isFinite(savedSplit) && savedSplit >= 15 && savedSplit <= 85) applySplitRatio(savedSplit, false);

        return Object.freeze({
            applyFontSize: applyFontSize,
            setFontSize: setFontSize,
            changeFontSize: changeFontSize,
            applySplitRatio: applySplitRatio,
            getFontSize: function() { return fontSize; },
            getSplitRatio: function() { return splitRatio; },
            isVerticalSplit: isVerticalSplit,
            destroy: function() {
                divider.removeEventListener('pointerdown', onPointerDown);
                divider.removeEventListener('pointermove', onPointerMove);
                divider.removeEventListener('pointerup', endDrag);
                divider.removeEventListener('pointercancel', endDrag);
                if (dragging) endDrag({ pointerId: -1 });
            }
        });
    }

    global.EditorLayoutController = Object.freeze({ create: create });
})(window);
