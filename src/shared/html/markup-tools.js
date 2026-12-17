// Shared, DOM-free markup scanning and normalization helpers for Paste and Document Builder.
(function (global) {
    'use strict';

const HTML_PASTE_VOID_TAGS = new Set([
            'area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'
        ]);
        const HTML_PASTE_RAW_TEXT_TAGS = new Set([
            'textarea','title','xmp','iframe','noembed','noframes','noscript','plaintext'
        ]);

        function findPasteTagEnd(source, start) {
            let quote = '';
            for (let i = start + 1; i < source.length; i++) {
                const ch = source[i];
                if (quote) { if (ch === quote) quote = ''; }
                else if (ch === '"' || ch === "'") quote = ch;
                else if (ch === '>') return i;
            }
            return -1;
        }

        function readPasteTagAttributes(tag) {
            const match = tag.match(/^<\s*[A-Za-z][\w:-]*/);
            if (!match) return null;
            const attrs = Object.create(null);
            let i = match[0].length;
            while (i < tag.length - 1) {
                while (i < tag.length - 1 && (/\s/.test(tag[i]) || tag[i] === '/')) i++;
                if (i >= tag.length - 1) break;
                const start = i;
                while (i < tag.length - 1 && !/[\s=/>]/.test(tag[i])) i++;
                if (start === i) { i++; continue; }
                const name = tag.slice(start, i).toLowerCase();
                while (i < tag.length - 1 && /\s/.test(tag[i])) i++;
                let value = '';
                if (tag[i] === '=') {
                    i++;
                    while (i < tag.length - 1 && /\s/.test(tag[i])) i++;
                    if (tag[i] === '"' || tag[i] === "'") {
                        const quote = tag[i++];
                        const valueStart = i;
                        while (i < tag.length - 1 && tag[i] !== quote) i++;
                        if (i >= tag.length - 1) return null;
                        value = tag.slice(valueStart, i++);
                    } else {
                        const valueStart = i;
                        while (i < tag.length - 1 && !/[\s>]/.test(tag[i])) i++;
                        value = tag.slice(valueStart, i);
                    }
                }
                if (!Object.prototype.hasOwnProperty.call(attrs, name)) attrs[name] = value;
            }
            return attrs;
        }

        function scanMarkupForPaste(source) {
            const text = String(source || '');
            const blocks = [], tags = [], stack = [];
            let templateDepth = 0, hasDoctype = false, i = 0;
            while (i < text.length) {
                const start = text.indexOf('<', i);
                if (start < 0) break;
                if (text.slice(start, start + 4) === '<!--') {
                    const end = text.indexOf('-->', start + 4);
                    if (end < 0) return { invalid: true, blocks: [], tags: [], hasDoctype: false };
                    i = end + 3; continue;
                }
                if (text.slice(start, start + 9).toLowerCase() === '<!doctype') {
                    const end = findPasteTagEnd(text, start);
                    if (end < 0) return { invalid: true, blocks: [], tags: [], hasDoctype: false };
                    hasDoctype = true; i = end + 1; continue;
                }
                if (text.slice(start, start + 9) === '<![CDATA[') {
                    const end = text.indexOf(']]>', start + 9);
                    if (end < 0) return { invalid: true, blocks: [], tags: [], hasDoctype: false };
                    i = end + 3; continue;
                }
                if (text.slice(start, start + 2) === '<!' || text.slice(start, start + 2) === '<?') {
                    const isProcessing = text.slice(start, start + 2) === '<?';
                    const end = isProcessing ? text.indexOf('?>', start + 2) : findPasteTagEnd(text, start);
                    if (end < 0) return { invalid: true, blocks: [], tags: [], hasDoctype: false };
                    i = end + (isProcessing ? 2 : 1); continue;
                }
                const header = text.slice(start).match(/^<\s*(\/?)\s*([A-Za-z][\w:-]*)/);
                if (!header) { i = start + 1; continue; }
                const end = findPasteTagEnd(text, start);
                if (end < 0) return { invalid: true, blocks: [], tags: [], hasDoctype: hasDoctype };
                const token = text.slice(start, end + 1);
                const name = header[2].toLowerCase();
                const closing = !!header[1];
                const selfClosing = /\/\s*>$/.test(token);
                tags.push({ name: name, closing: closing, start: start, end: end + 1 });
                if (closing) {
                    if (name === 'template') templateDepth = Math.max(0, templateDepth - 1);
                    let position = -1;
                    for (let j = stack.length - 1; j >= 0; j--) {
                        if (stack[j].name === name) { position = j; break; }
                    }
                    if (position >= 0) stack.length = position;
                    i = end + 1; continue;
                }
                const parentTags = stack.map(function(item) { return item.name; });
                const attrs = readPasteTagAttributes(token);
                if (!attrs) return { invalid: true, blocks: [], tags: tags, hasDoctype: hasDoctype };
                if (name === 'style' || name === 'script') {
                    const closePattern = new RegExp('</\\s*' + name + '\\s*>', 'ig');
                    closePattern.lastIndex = end + 1;
                    const close = closePattern.exec(text);
                    if (!close) return { invalid: true, blocks: [], tags: tags, hasDoctype: hasDoctype };
                    blocks.push({
                        name: name, start: start, openEnd: end + 1, contentStart: end + 1,
                        contentEnd: close.index, end: close.index + close[0].length,
                        content: text.slice(end + 1, close.index), attrs: attrs,
                        parentTags: parentTags, templateDepth: templateDepth
                    });
                    i = close.index + close[0].length; continue;
                }
                if (HTML_PASTE_RAW_TEXT_TAGS.has(name)) {
                    if (name === 'plaintext') break;
                    const closePattern = new RegExp('</\\s*' + name + '\\s*>','ig');
                    closePattern.lastIndex = end + 1;
                    const close = closePattern.exec(text);
                    if (!close) return { invalid: true, blocks: [], tags: tags, hasDoctype: hasDoctype };
                    i = close.index + close[0].length; continue;
                }
                if (name === 'template') templateDepth++;
                if (!HTML_PASTE_VOID_TAGS.has(name) && !selfClosing) stack.push({ name: name, start: start });
                i = end + 1;
            }
            return { invalid: false, blocks: blocks, tags: tags, hasDoctype: hasDoctype };
        }

        function normalizeCodeForComparison(code) {
            return String(code == null ? '' : code).replace(/\r\n?/g, '\n').trim();
        }

        
function containsDocumentStructure(markup) {
            const scan = scanMarkupForPaste(markup);
            if (scan.invalid) return /<!doctype\s+html\b|<\s*\/?\s*(?:html|head|body|title)\b/i.test(String(markup || ''));
            return scan.hasDoctype || scan.tags.some(function(tag) {
                return !tag.closing && ['html','head','body','title'].includes(tag.name);
            });
        }

    global.EditorMarkupTools = Object.freeze({
        findPasteTagEnd: findPasteTagEnd,
        readPasteTagAttributes: readPasteTagAttributes,
        scanMarkupForPaste: scanMarkupForPaste,
        normalizeCodeForComparison: normalizeCodeForComparison,
        containsDocumentStructure: containsDocumentStructure
    });
})(window);
