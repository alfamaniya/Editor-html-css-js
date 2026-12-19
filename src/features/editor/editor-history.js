(function(global) {
    'use strict';

    function create(options) {
        const document = options.document;
        const EventConstructor = options.Event || Event;
        const setTimer = options.setTimeout || setTimeout;
        const getActiveTab = options.getActiveTab;
        const editors = options.editors;
        const setDirty = options.setDirty;
        const schedulePreview = options.schedulePreview;

        function insertText(textarea, text) {
            textarea.focus();
            let inserted = false;
            try {
                inserted = document.execCommand('insertText', false, text);
            } catch (error) {
                inserted = false;
            }
            if (!inserted) {
                textarea.setRangeText(text, textarea.selectionStart, textarea.selectionEnd, 'end');
                textarea.dispatchEvent(new EventConstructor('input', { bubbles: true }));
            }
        }

        function run(command) {
            const editor = editors[getActiveTab()];
            if (!editor) return;
            editor.ta.focus();
            try {
                document.execCommand(command);
            } catch (error) {}
            setTimer(function() {
                editor.refresh();
                setDirty(true);
                schedulePreview();
            }, 0);
        }

        return Object.freeze({
            insertText: insertText,
            undo: function() { run('undo'); },
            redo: function() { run('redo'); }
        });
    }

    global.EditorHistory = Object.freeze({ create: create });
})(window);
