// Editor indentation and Enter-key behavior extracted without changing editing rules.
(function (global) {
    'use strict';

    function create(options) {
        const config = options || {};
        const insertText = config.insertText;
        if (typeof insertText !== 'function') {
            throw new TypeError('EditorIndentation requires insertText.');
        }

        function lineStartAt(val, pos) { return pos > 0 ? val.lastIndexOf('\n', pos - 1) + 1 : 0; }
        function currentIndent(val, pos) {
            const ls = lineStartAt(val, pos);
            return val.substring(ls, pos).match(/^[ \\t]*/)[0];
        }
        function indentSelection(ta, outdent) {
            const val   = ta.value;
            const start = ta.selectionStart;
            const end   = ta.selectionEnd;
            if (start === end && !outdent) { insertText(ta, '    '); return; }
            const effEnd     = (end > start && val.charAt(end - 1) === '\\n') ? end - 1 : end;
            const blockStart = lineStartAt(val, start);
            let blockEnd = val.indexOf('\\n', effEnd);
            if (blockEnd === -1) blockEnd = val.length;
            const block = val.slice(blockStart, blockEnd);
            const newBlock = block.split('\\n').map(function(line) {
                if (!outdent) return '    ' + line;
                return line.replace(/^(?: {1,4}|\\t)/, '');
            }).join('\\n');
            if (newBlock === block) return;
            ta.setSelectionRange(blockStart, blockEnd);
            insertText(ta, newBlock);
            if (start === end) {
                const caret = Math.max(blockStart, start + (newBlock.length - block.length));
                ta.setSelectionRange(caret, caret);
            } else {
                ta.setSelectionRange(blockStart, blockStart + newBlock.length);
            }
        }
        function handleEnter(e, ta, lang) {
            const pos       = ta.selectionStart;
            const collapsed = ta.selectionStart === ta.selectionEnd;
            const val       = ta.value;
            const indent    = currentIndent(val, pos);
            const prev      = val.charAt(pos - 1);
            const next      = val.charAt(pos);
            const between = collapsed && (
                (lang !== 'html' && prev === '{' && next === '}') ||
                (lang === 'html' && prev === '>' && next === '<' && val.charAt(pos + 1) === '/')
            );
            if (between) {
                e.preventDefault();
                insertText(ta, '\\n' + indent + '    \\n' + indent);
                const caret = pos + 1 + indent.length + 4;
                ta.setSelectionRange(caret, caret);
            } else if (collapsed && lang !== 'html' && prev === '{') {
                e.preventDefault();
                insertText(ta, '\\n' + indent + '    ');
            } else if (indent) {
                e.preventDefault();
                insertText(ta, '\\n' + indent);
            }
        }

        return Object.freeze({ currentIndent: currentIndent, indentSelection: indentSelection, handleEnter: handleEnter });
    }

    global.EditorIndentation = Object.freeze({ create: create });
})(window);
