/* Extracts inline CSS and classic JavaScript from a selected HTML document. */
(function (global) {
    'use strict';

    const JS_TYPES = new Set([
        '', 'text/javascript', 'application/javascript',
        'text/ecmascript', 'application/ecmascript'
    ]);

    function extract(source, markupTools) {
        const text = String(source == null ? '' : source);
        if (!text.trim() || !markupTools ||
            typeof markupTools.scanMarkupForPaste !== 'function') {
            return { valid: false, error: 'The selected file is empty or cannot be parsed.' };
        }

        const scan = markupTools.scanMarkupForPaste(text);
        if (scan.invalid || !scan.tags.some(tag => !tag.closing && ['html', 'head', 'body'].includes(tag.name))) {
            return { valid: false, error: 'Please select a valid HTML document.' };
        }

        const removable = [];
        const css = [];
        const js = [];

        scan.blocks.forEach(block => {
            if (block.templateDepth || block.parentTags.includes('template') ||
                block.parentTags.includes('noscript')) return;

            const attrs = block.attrs || {};
            const names = Object.keys(attrs);
            if (block.name === 'style') {
                if (names.some(name => !['type', 'media'].includes(name))) return;
                const type = String(attrs.type || '').split(';')[0].trim().toLowerCase();
                if (type && type !== 'text/css') return;
                const code = String(block.content || '').trim();
                if (!code) return;
                const media = String(attrs.media || '').trim();
                css.push(media ? '@media ' + media + ' {\\n' + code + '\\n}' : code);
                removable.push(block);
                return;
            }

            if (block.name !== 'script' || Object.prototype.hasOwnProperty.call(attrs, 'src') ||
                names.some(name => !['type'].includes(name))) return;
            const type = String(attrs.type || '').split(';')[0].trim().toLowerCase();
            if (!JS_TYPES.has(type)) return;
            const code = String(block.content || '').trim();
            if (!code) return;
            js.push(code);
            removable.push(block);
        });

        let html = text;
        removable.slice().sort((a, b) => b.start - a.start).forEach(block => {
            html = html.slice(0, block.start) + html.slice(block.end);
        });

        const unique = items => {
            const seen = new Set();
            return items.filter(item => {
                const normalized = markupTools.normalizeCodeForComparison(item);
                if (!normalized || seen.has(normalized)) return false;
                seen.add(normalized);
                return true;
            });
        };

        return {
            valid: true,
            html: html,
            css: unique(css).join('\\n\\n'),
            js: unique(js).join('\\n\\n'),
            extractedStyles: css.length,
            extractedScripts: js.length
        };
    }

    global.EditorHtmlImporter = Object.freeze({ extract: extract });
})(window);
