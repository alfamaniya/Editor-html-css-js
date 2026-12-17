// Read-only project document builder shared by Preview and Export.
(function (global) {
    'use strict';

    function create(options) {
        const config = options || {};
        const projectPort = config.projectPort;
        const markupTools = config.markupTools || global.EditorMarkupTools;
        const document = config.document || global.document;
        const DOMParserCtor = config.DOMParser || global.DOMParser;
        const escHtml = typeof config.escapeHtml === 'function' ? config.escapeHtml : function (value) {
            return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
        };
        const getEnabledLibraries = typeof config.getEnabledLibraries === 'function' ? config.getEnabledLibraries : function () { return []; };
        const getPreviewBridgeSource = typeof config.getPreviewBridgeSource === 'function' ? config.getPreviewBridgeSource : function () { return ''; };
        let lastExportDependencyWarnings = [];

        if (!projectPort || typeof projectPort.getSnapshot !== 'function' || !markupTools ||
            !document || typeof DOMParserCtor !== 'function') {
            throw new TypeError('DocumentBuilder requires projectPort, MarkupTools, document, and DOMParser.');
        }

function getLocalAssetFilename(url) {
            const value = String(url || '').trim();
            if (!value || /[?#]/.test(value) || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(value)) return null;
            let path = value.replace(/\\/g,'/');
            if (path.startsWith('/')) return null;
            path = path.replace(/^(?:\.\/)+/,'');
            if (!path || path.includes('/')) return null;
            try { return decodeURIComponent(path).toLowerCase(); } catch (error) { return null; }
        }

        function isClassicJavaScriptType(value) {
            const type = String(value || '').split(';')[0].trim().toLowerCase();
            return !type || ['text/javascript','application/javascript','text/ecmascript','application/ecmascript'].includes(type);
        }

        function canInlineBundledScript(node, file) {
            if (!String(file.content || '').trim()) return false;
            const attrs = Array.from(node.attributes).map(function(attr) { return attr.name.toLowerCase(); });
            if (attrs.some(function(name) { return !['src','type'].includes(name); })) return false;
            if (!isClassicJavaScriptType(node.getAttribute('type'))) return false;
            if (/\bdocument\s*\.\s*currentScript\b/.test(file.content)) return false;
            return true;
        }

        function canInlineBundledStylesheet(node, file) {
            if (!String(file.content || '').trim()) return false;
            const attrs = Array.from(node.attributes).map(function(attr) { return attr.name.toLowerCase(); });
            if (attrs.some(function(name) { return !['href','rel','media','title','type'].includes(name); })) return false;
            const rel = String(node.getAttribute('rel') || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
            const type = String(node.getAttribute('type') || '').split(';')[0].trim().toLowerCase();
            return rel.length === 1 && rel[0] === 'stylesheet' && (!type || type === 'text/css');
        }

        function comparableInlineAssetCode(markup, type) {
            const doc = new DOMParserCtor().parseFromString(String(markup || ''),'text/html');
            const tag = type === 'css' ? 'style' : 'script';
            return Array.from(doc.querySelectorAll(tag)).filter(function(node) {
                const contentType = String(node.getAttribute('type') || '').split(';')[0].trim().toLowerCase();
                if (type === 'css') return !contentType || contentType === 'text/css';
                return !node.hasAttribute('src') && isClassicJavaScriptType(contentType);
            }).map(function(node) { return markupTools.normalizeCodeForComparison(node.textContent); }).filter(Boolean);
        }

        function fileStillReferenced(markup, type, filename) {
            const doc = new DOMParserCtor().parseFromString(String(markup || ''),'text/html');
            const nodes = type === 'css' ? doc.querySelectorAll('link[rel~="stylesheet"][href]') : doc.querySelectorAll('script[src]');
            return Array.from(nodes).some(function(node) {
                return getLocalAssetFilename(node.getAttribute(type === 'css' ? 'href' : 'src')) === String(filename || '').toLowerCase();
            });
        }

        function buildUniqueAssetCode(markup, type, files, libs) {
            const seen = new Set(comparableInlineAssetCode(markup,type));
            const parts = [];
            const items = (libs || []).map(function(lib) {
                return {name:lib.name,content:lib.code,isLibrary:true};
            }).concat((files || []).map(function(file) {
                return {name:file.name,content:file.content,filename:file.name,isLibrary:false};
            }));
            items.forEach(function(item) {
                const content = String(item.content || ''), normalized = markupTools.normalizeCodeForComparison(content);
                if (!normalized || seen.has(normalized)) return;
                if (!item.isLibrary && fileStillReferenced(markup,type,item.filename)) return;
                seen.add(normalized);
                parts.push('/* === ' + safeCommentLabel(item.name) + (item.isLibrary ? ' (lib)' : '') + ' === */\n' + content);
            });
            const closing = type === 'css' ? '<\\/style' : '<\\/script';
            return parts.join('\n\n').replace(type === 'css' ? /<\/style/gi : /<\/script/gi,closing);
        }

        function getLocalAssetDependencyWarnings(markup, ignore) {
            const doc = new DOMParserCtor().parseFromString(String(markup || ''),'text/html');
            const ignored = new Set(ignore || []);
            const found = [];
            doc.querySelectorAll('script[src], link[rel~="stylesheet"][href]').forEach(function(node) {
                const ref = String(node.getAttribute(node.tagName.toLowerCase() === 'script' ? 'src' : 'href') || '').trim();
                if (!ref || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(ref) || ignored.has(ref)) return;
                if (!found.includes(ref)) found.push(ref);
            });
            return found;
        }

        // Remove local asset references when the same files are embedded below.
        // Keep remote URLs and local files that are not part of this project bundle.
        // تعبیه فایل محلی فقط پس از یافتن محتوای متناظر و در محل اصلی تگ
        function stripBundledAssetReferences(markup, cssFiles, jsFiles, preserveDocument) {
            const source = String(markup || '');
            const cssByName = new Map(cssFiles.filter(function(file) { return String(file.content || '').trim(); })
                .map(function(file) { return [String(file.name || '').toLowerCase(),file]; }));
            const jsByName = new Map(jsFiles.filter(function(file) { return String(file.content || '').trim(); })
                .map(function(file) { return [String(file.name || '').toLowerCase(),file]; }));
            const template = preserveDocument ? null : document.createElement('template');
            const parsed = preserveDocument ? new DOMParserCtor().parseFromString(source,'text/html') : null;
            const root = preserveDocument ? parsed : template.content;
            if (!preserveDocument) template.innerHTML = source;
            const owner = preserveDocument ? parsed : document;
            root.querySelectorAll('script[src], link[rel~="stylesheet"][href]').forEach(function(node) {
                const script = node.tagName.toLowerCase() === 'script';
                const filename = getLocalAssetFilename(node.getAttribute(script ? 'src' : 'href'));
                if (!filename) return;
                const file = (script ? jsByName : cssByName).get(filename);
                if (!file) return;
                if (script) {
                    if (!canInlineBundledScript(node,file)) return;
                    const replacement = owner.createElement('script');
                    if (node.hasAttribute('type')) replacement.setAttribute('type',node.getAttribute('type'));
                    replacement.textContent = String(file.content).replace(/<\/script/gi,'<\\/script');
                    node.replaceWith(replacement);
                } else {
                    if (!canInlineBundledStylesheet(node,file)) return;
                    const replacement = owner.createElement('style');
                    ['type','media','title'].forEach(function(name) {
                        if (node.hasAttribute(name)) replacement.setAttribute(name,node.getAttribute(name));
                    });
                    replacement.textContent = String(file.content).replace(/<\/style/gi,'<\\/style');
                    node.replaceWith(replacement);
                }
            });
            if (!preserveDocument) return template.innerHTML;
            return '<!DOCTYPE html>\n' + parsed.documentElement.outerHTML;
        }

        // Keep user-controlled file and library names inside generated comments.
        function safeCommentLabel(value) {
            return String(value == null ? '' : value)
                .replace(/\*\//g, '* /')
                .replace(/[\r\n\u2028\u2029]+/g, ' ')
                .trim();
        }

        // ==========================================
        //  Build document
        // ==========================================
        function normalizeExistingDocument(markup, fallbackTitle) {
            const parsed = new DOMParserCtor().parseFromString(String(markup || ''),'text/html');
            const titles = Array.from(parsed.head.querySelectorAll('title'));
            if (!titles.length) {
                const title = parsed.createElement('title');
                title.textContent = fallbackTitle;
                parsed.head.insertBefore(title,parsed.head.firstChild);
            } else {
                if (!String(titles[0].textContent || '').trim()) titles[0].textContent = fallbackTitle;
                titles.slice(1).forEach(function(extra) {
                    const preserved = safeCommentLabel(extra.textContent).replace(/--/g,'- -');
                    extra.replaceWith(parsed.createComment('Additional title preserved as comment: ' + preserved));
                });
            }
            return '<!DOCTYPE html>\n' + parsed.documentElement.outerHTML;
        }

        function buildDocument(forExport, externalAssetBaseName) {
            const snapshot = projectPort.getSnapshot();
            const htmlFiles = snapshot.files.filter(function(file) { return file.type === 'html'; });
            const cssFiles = snapshot.files.filter(function(file) { return file.type === 'css'; });
            const jsFiles = snapshot.files.filter(function(file) { return file.type === 'js'; });
            const sourceHtml = htmlFiles.map(function(file) { return file.content; }).join('\n');
            const fullDocument = markupTools.containsDocumentStructure(sourceHtml);
            let html = stripBundledAssetReferences(sourceHtml,cssFiles,jsFiles,fullDocument);
            const enabledLibs = getEnabledLibraries();
            const libCss = enabledLibs.filter(function(lib) { return lib.type === 'css'; });
            const libJs = enabledLibs.filter(function(lib) { return lib.type === 'js'; });
            const css = buildUniqueAssetCode(html,'css',cssFiles,libCss);
            const js = buildUniqueAssetCode(html,'js',jsFiles,libJs);
            const inspectorBridgeSource = !forExport ? getPreviewBridgeSource() : '';
            const errorHook = forExport ? '' : [
                '<script>',
                'function sendEditorMessage(type,message){ var payload={version:1,type:type}; if(typeof message==="string") payload.message=message.slice(0,2000); parent.postMessage(payload,"*"); }',
                'window.addEventListener("error",function(e){ sendEditorMessage("editor:error",String(e.message||"Unknown error")); });',
                'window.addEventListener("unhandledrejection",function(e){ var r=e.reason; var message; try { message=String(r&&r.message?r.message:r); } catch(error) { message="Unhandled promise rejection"; } sendEditorMessage("editor:error","Promise: "+message); });',
                'window.addEventListener("keydown",function(e){ if(e.isTrusted&&(e.ctrlKey||e.metaKey)&&String(e.key).toLowerCase()==="s"){ e.preventDefault(); sendEditorMessage("editor:save"); } });',
                inspectorBridgeSource,
                '<\/script>'
            ].join('\n');
            const safeTitle = String(snapshot.documentTitle || 'My Page')
                .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
            let output;
            if (fullDocument) {
                html = normalizeExistingDocument(html,snapshot.documentTitle || 'My Page');
                const headParts = [];
                if (!/<meta\b[^>]*\bcharset\s*=/i.test(html)) headParts.push('<meta charset="UTF-8">');
                if (!/<meta\b[^>]*\bname\s*=\s*["']viewport["']/i.test(html)) {
                    headParts.push('<meta name="viewport" content="width=device-width, initial-scale=1.0">');
                }
                const extraHead = stripBundledAssetReferences(snapshot.headExtras || '',cssFiles,jsFiles,false);
                if (extraHead.trim()) headParts.push(extraHead);
                if (errorHook) headParts.push(errorHook);
                if (externalAssetBaseName) {
                    if (css.trim()) headParts.push('<link rel="stylesheet" href="' + escHtml(externalAssetBaseName) + '.css">');
                } else if (css.trim()) headParts.push('<style>\n' + css + '\n</style>');
                output = html.replace(/<\/head\s*>/i,headParts.filter(Boolean).join('\n') + '\n</head>');
                const bodyParts = [];
                if (externalAssetBaseName) {
                    if (js.trim()) bodyParts.push('<script src="' + escHtml(externalAssetBaseName) + '.js"><\/script>');
                } else if (js.trim()) bodyParts.push('<script>\n' + js + '\n<\/script>');
                output = output.replace(/<\/body\s*>/i,bodyParts.join('\n') + '\n</body>');
            } else {
                const headParts = [
                    '<meta charset="UTF-8">',
                    '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
                    '<title>' + safeTitle + '</title>'
                ];
                const extraHead = stripBundledAssetReferences(snapshot.headExtras || '',cssFiles,jsFiles,false);
                if (extraHead.trim()) headParts.push(extraHead);
                if (errorHook) headParts.push(errorHook);
                if (externalAssetBaseName) {
                    if (css.trim()) headParts.push('<link rel="stylesheet" href="' + escHtml(externalAssetBaseName) + '.css">');
                } else if (css.trim()) headParts.push('<style>\n' + css + '\n</style>');
                const bodyParts = [];
                if (externalAssetBaseName) {
                    if (js.trim()) bodyParts.push('<script src="' + escHtml(externalAssetBaseName) + '.js"><\/script>');
                } else if (js.trim()) bodyParts.push('<script>\n' + js + '\n<\/script>');
                output = '<!DOCTYPE html>\n<html lang="en" dir="ltr">\n<head>\n' + headParts.join('\n') +
                    '\n</head>\n<body>\n' + html + '\n' + bodyParts.join('\n') + '\n</body>\n</html>';
            }
            if (forExport) {
                const ignore = externalAssetBaseName ? [externalAssetBaseName + '.css',externalAssetBaseName + '.js'] : [];
                lastExportDependencyWarnings = getLocalAssetDependencyWarnings(output,ignore);
            }
            return output;
        }

        

function buildAllCssCombined() {
            const snapshot = projectPort.getSnapshot();
            const htmlFiles = snapshot.files.filter(function(file) { return file.type === 'html'; });
            const cssFiles = snapshot.files.filter(function(file) { return file.type === 'css'; });
            const jsFiles = snapshot.files.filter(function(file) { return file.type === 'js'; });
            const markup = htmlFiles.map(function(file) { return file.content; }).join('\n');
            const transformed = stripBundledAssetReferences(markup,cssFiles,jsFiles,markupTools.containsDocumentStructure(markup));
            const libs = getEnabledLibraries('css');
            return buildUniqueAssetCode(transformed,'css',cssFiles,libs);
        }
        function buildAllJsCombined() {
            const snapshot = projectPort.getSnapshot();
            const htmlFiles = snapshot.files.filter(function(file) { return file.type === 'html'; });
            const cssFiles = snapshot.files.filter(function(file) { return file.type === 'css'; });
            const jsFiles = snapshot.files.filter(function(file) { return file.type === 'js'; });
            const markup = htmlFiles.map(function(file) { return file.content; }).join('\n');
            const transformed = stripBundledAssetReferences(markup,cssFiles,jsFiles,markupTools.containsDocumentStructure(markup));
            const libs = getEnabledLibraries('js');
            return buildUniqueAssetCode(transformed,'js',jsFiles,libs);
        }

        

        return Object.freeze({
            buildDocument: buildDocument,
            buildAllCssCombined: buildAllCssCombined,
            buildAllJsCombined: buildAllJsCombined,
            getLastExportDependencyWarnings: function () { return lastExportDependencyWarnings.slice(); },
            safeCommentLabel: safeCommentLabel,
            getLocalAssetFilename: getLocalAssetFilename,
            isClassicJavaScriptType: isClassicJavaScriptType
        });
    }

    global.EditorDocumentBuilder = Object.freeze({ create: create });
})(window);
