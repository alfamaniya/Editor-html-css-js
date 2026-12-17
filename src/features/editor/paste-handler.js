// HTML paste extraction and transactional editor update controller.
(function (global) {
    'use strict';

    function create(options) {
        const config = options || {};
        const editors = config.editors || {};
        const markupTools = config.markupTools || global.EditorMarkupTools;
        const projectPort = config.projectPort;
        const showToast = typeof config.showToast === 'function' ? config.showToast : function () {};
        const EventCtor = config.Event || global.Event;

        if (!markupTools || typeof markupTools.scanMarkupForPaste !== 'function' ||
            !projectPort || typeof projectPort.getFileForLang !== 'function' ||
            typeof projectPort.updateFileContent !== 'function' || typeof EventCtor !== 'function') {
            throw new TypeError('PasteHandler requires MarkupTools, projectPort, and Event.');
        }

function codeBlockAlreadyExists(existing, candidate) {
            const wanted = markupTools.normalizeCodeForComparison(candidate);
            const haystack = markupTools.normalizeCodeForComparison(existing);
            if (!wanted || !haystack) return false;
            let from = 0, index = haystack.indexOf(wanted, from);
            while (index >= 0) {
                const before = index === 0 || /\s/.test(haystack[index - 1]);
                const afterAt = index + wanted.length;
                const after = afterAt === haystack.length || /\s/.test(haystack[afterAt]);
                if (before && after) return true;
                from = index + 1;
                index = haystack.indexOf(wanted, from);
            }
            return false;
        }

        function appendUniqueCode(existing, chunks) {
            const current = String(existing == null ? '' : existing);
            const additions = [];
            chunks.forEach(function(chunk) {
                const code = String(chunk == null ? '' : chunk);
                if (!markupTools.normalizeCodeForComparison(code) || codeBlockAlreadyExists(current, code)) return;
                if (additions.some(function(item) {
                    return markupTools.normalizeCodeForComparison(item) === markupTools.normalizeCodeForComparison(code);
                })) return;
                additions.push(code);
            });
            if (!additions.length) return current;
            if (!current.trim()) return current + additions.join('\n\n');
            return current + (/\n$/.test(current) ? '\n' : '\n\n') + additions.join('\n\n');
        }

        function looksLikeStandaloneCss(source) {
            const text = String(source || '').trim();
            if (!text || /<\/?\s*[a-z][^>]*>/i.test(text)) return false;
            let state = 'code', quote = '', escaped = false, depth = 0;
            let segmentStart = 0, hasSelector = false, hasDeclaration = false;
            for (let i = 0; i < text.length; i++) {
                const ch = text[i], next = text[i + 1] || '';
                if (state === 'comment') { if (ch === '*' && next === '/') { state = 'code'; i++; } continue; }
                if (state === 'string') {
                    if (escaped) { escaped = false; continue; }
                    if (ch === '\\') { escaped = true; continue; }
                    if (ch === quote) state = 'code';
                    continue;
                }
                if (ch === '/' && next === '*') { state = 'comment'; i++; continue; }
                if (ch === '"' || ch === "'") { state = 'string'; quote = ch; continue; }
                if (ch === '{') {
                    if (!depth) {
                        const selector = text.slice(segmentStart, i).trim();
                        if (selector && (selector[0] === '@' || /[.#*:[\]a-zA-Z]/.test(selector))) hasSelector = true;
                    }
                    depth++;
                } else if (ch === '}') {
                    if (--depth < 0) return false;
                    if (!depth) segmentStart = i + 1;
                } else if (ch === ':' && depth) hasDeclaration = true;
            }
            return depth === 0 && state !== 'comment' && state !== 'string' && hasSelector && hasDeclaration;
        }

        function looksLikeStandaloneJavaScript(source) {
            const text = String(source || '').trim();
            if (!text || /<\/?\s*[a-z][^>]*>/i.test(text)) return false;
            const syntax = /(?:=>|===|!==|==|!=|\+\+|--|\b(?:const|let|var|function|class|return|if|for|while|switch|throw|try|catch|finally|new|async|await|import|export)\b)/;
            const call = /\b(?:console\s*\.\s*(?:log|warn|error|info|debug)|alert|confirm|prompt|fetch|setTimeout|setInterval|requestAnimationFrame|addEventListener|document\s*\.|window\s*\.)\s*[\.(]/;
            return (syntax.test(text) && /[=({;]/.test(text)) || call.test(text);
        }

        function getPasteStyleCode(block, scan) {
            if (block.templateDepth || block.parentTags.includes('template') || block.parentTags.includes('noscript')) return null;
            const attrs = block.attrs;
            if (Object.keys(attrs).some(function(name) { return !['type', 'media', 'data-bundled-from'].includes(name); })) return null;
            const type = String(attrs.type || '').split(';')[0].trim().toLowerCase();
            if (type && type !== 'text/css') return null;
            if (!block.content.trim()) return null;
            const names = scan.tags.filter(function(tag) { return !tag.closing; }).map(function(tag) { return tag.name; });
            const structured = scan.hasDoctype || names.some(function(name) { return ['html','head','body'].includes(name); });
            const hasBody = names.includes('body');
            if (hasBody && !block.parentTags.includes('head')) return null;
            if (structured && !block.parentTags.includes('head')) {
                const bodyTag = scan.tags.find(function(tag) { return !tag.closing && tag.name === 'body'; });
                const beforeBody = !bodyTag || block.start < bodyTag.start;
                if (hasBody || !beforeBody || block.parentTags.includes('body')) return null;
            }
            if (Object.prototype.hasOwnProperty.call(attrs, 'media')) {
                const media = String(attrs.media || '').trim();
                if (!media || /[{};]/.test(media)) return null;
                return '@media ' + media + ' {\n' + block.content + '\n}';
            }
            return block.content;
        }

        function getPasteScriptCode(block) {
            if (block.templateDepth || block.parentTags.includes('template') || block.parentTags.includes('noscript') ||
                Object.prototype.hasOwnProperty.call(block.attrs, 'src')) return null;
            if (Object.keys(block.attrs).some(function(name) { return !['type', 'data-bundled-from'].includes(name); })) return null;
            const type = String(block.attrs.type || '').split(';')[0].trim().toLowerCase();
            if (!['','text/javascript','application/javascript','text/ecmascript','application/ecmascript'].includes(type)) return null;
            if (!block.content.trim() || block.parentTags.includes('head')) return null;
            return block.content;
        }

        function canMovePasteScriptToEnd(block, scan, source, laterBlocks) {
            if (block.parentTags.some(function(name) { return !['html','body'].includes(name); })) return false;
            const names = scan.tags.filter(function(tag) { return !tag.closing; }).map(function(tag) { return tag.name; });
            const hasHtml = names.includes('html'), hasHead = names.includes('head'), hasBody = names.includes('body');
            if (block.parentTags.includes('head')) return false;
            if (hasBody && !block.parentTags.includes('body')) return false;
            if ((hasHtml || hasHead) && !block.parentTags.includes('body')) return false;
            let tail = source.slice(block.end);
            laterBlocks.slice().sort(function(a,b) { return b.start-a.start; }).forEach(function(other) {
                const a = other.start - block.end, b = other.end - block.end;
                if (a >= 0 && b >= a && b <= tail.length) tail = tail.slice(0,a) + tail.slice(b);
            });
            tail = tail.replace(/<!--[\s\S]*?-->/g, '').replace(/<\/\s*(?:body|html)\s*>/gi, '');
            return !tail.trim();
        }

        function getPasteClipboardCandidates(clipboardData) {
            const candidates = [];
            ['text/plain','text','Text','text/html'].forEach(function(type) {
                let value = '';
                try { value = clipboardData.getData(type); } catch (error) {}
                if (value && value.trim() && !candidates.includes(value)) candidates.push(value);
            });
            return candidates;
        }

        function extractPasteAssets(source) {
            const text = String(source == null ? '' : source);
            if (!text.trim()) return null;
            try {
                const scan = markupTools.scanMarkupForPaste(text);
                if (scan.invalid) return null;
                const names = scan.tags.filter(function(tag) { return !tag.closing; }).map(function(tag) { return tag.name; });
                const structured = scan.hasDoctype || names.some(function(name) { return ['html','head','body','title'].includes(name); });
                const cssItems = [], scriptItems = [];
                scan.blocks.forEach(function(block) {
                    if (block.name === 'style') {
                        const code = getPasteStyleCode(block, scan);
                        if (code) cssItems.push({block:block, code:code});
                    } else {
                        const code = getPasteScriptCode(block);
                        if (code) scriptItems.push({block:block, code:code});
                    }
                });
                const movableScripts = scriptItems.filter(function(item) {
                    const later = scan.blocks.filter(function(other) {
                        return other.start >= item.block.end && (
                            (other.name === 'style' && !!getPasteStyleCode(other, scan)) ||
                            (other.name === 'script' && !!getPasteScriptCode(other))
                        );
                    });
                    return canMovePasteScriptToEnd(item.block, scan, text, later);
                });
                const removable = cssItems.map(function(item) { return item.block; }).concat(
                    movableScripts.map(function(item) { return item.block; })
                );
                let html = text;
                removable.slice().sort(function(a,b) { return b.start-a.start; }).forEach(function(block) {
                    html = html.slice(0,block.start) + html.slice(block.end);
                });
                const unique = function(items) {
                    const seen = new Set(), result = [];
                    items.forEach(function(code) {
                        const normalized = markupTools.normalizeCodeForComparison(code);
                        if (normalized && !seen.has(normalized)) { seen.add(normalized); result.push(code); }
                    });
                    return result;
                };
                let css = unique(cssItems.filter(function(item) { return removable.includes(item.block); }).map(function(item) { return item.code; }));
                let js = unique(movableScripts.map(function(item) { return item.code; }));
                if (!css.length && !js.length && !structured && !scan.tags.length) {
                    if (looksLikeStandaloneCss(text)) css = [text];
                    else if (looksLikeStandaloneJavaScript(text)) js = [text];
                    if (css.length || js.length) html = '';
                }
                if (!css.length && !js.length) return null;
                return { html:html, css:css, js:js };
            } catch (error) {
                return null;
            }
        }

        function handleHtmlEditorPaste(event) {
            if (!event || event.defaultPrevented || !event.clipboardData) return;
            const candidates = getPasteClipboardCandidates(event.clipboardData);
            let extracted = null, bestScore = 0;
            for (let i = 0; i < candidates.length; i++) {
                const result = extractPasteAssets(candidates[i]);
                if (!result) continue;
                const score = (result.css.length ? 100 : 0) + (result.js.length ? 100 : 0) +
                    result.css.length + result.js.length;
                if (score > bestScore) {
                    extracted = result;
                    bestScore = score;
                }
            }
            if (!extracted || (!extracted.css.length && !extracted.js.length)) return;
            const htmlEditor = editors.html, cssEditor = editors.css, jsEditor = editors.js;
            if (!htmlEditor || !cssEditor || !jsEditor) return;
            const htmlBefore = htmlEditor.ta.value, cssBefore = cssEditor.ta.value, jsBefore = jsEditor.ta.value;
            const start = htmlEditor.ta.selectionStart, end = htmlEditor.ta.selectionEnd;
            const htmlAfter = htmlBefore.slice(0,start) + extracted.html + htmlBefore.slice(end);
            const cssAfter = appendUniqueCode(cssBefore, extracted.css);
            const jsAfter = appendUniqueCode(jsBefore, extracted.js);
            event.preventDefault();
            try {
                if (htmlAfter !== htmlBefore) htmlEditor.ta.setRangeText(extracted.html,start,end,'end');
                if (cssAfter !== cssBefore) cssEditor.ta.value = cssAfter;
                if (jsAfter !== jsBefore) jsEditor.ta.value = jsAfter;
                if (htmlAfter !== htmlBefore) htmlEditor.ta.dispatchEvent(new EventCtor('input',{bubbles:true}));
                if (cssAfter !== cssBefore) cssEditor.ta.dispatchEvent(new EventCtor('input',{bubbles:true}));
                if (jsAfter !== jsBefore) jsEditor.ta.dispatchEvent(new EventCtor('input',{bubbles:true}));
                if (htmlAfter !== htmlBefore) {
                    const caret = start + extracted.html.length;
                    htmlEditor.ta.setSelectionRange(caret,caret);
                }
                const moved = [];
                if (extracted.css.length) moved.push('CSS');
                if (extracted.js.length) moved.push('JavaScript');
                showToast('Paste processed. Extracted ' + moved.join(' and ') + '; existing tab code was preserved.','success');
            } catch (error) {
                htmlEditor.ta.value = htmlBefore;
                cssEditor.ta.value = cssBefore;
                jsEditor.ta.value = jsBefore;
                [htmlEditor,cssEditor,jsEditor].forEach(function(editor) {
                    editor.refresh();
                    const file = projectPort.getFileForLang(editor.lang);
                    if (file) projectPort.updateFileContent(file.id, editor.ta.value);
                });
                showToast('Paste processing failed. The previous editor contents were restored.','error');
            }
        }

        

        

        return Object.freeze({
            handleHtmlEditorPaste: handleHtmlEditorPaste,
            extractPasteAssets: extractPasteAssets
        });
    }

    global.EditorPasteHandler = Object.freeze({ create: create });
})(window);
