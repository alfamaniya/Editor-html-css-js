// IntelliSense completion engine extracted from script.js without changing its completion rules.
(function (global) {
    'use strict';

    function create(options) {
        const config = options || {};
        const document = config.document || global.document;
        const window = config.window || global;
        const getComputedStyle = config.getComputedStyle || window.getComputedStyle.bind(window);
        const escHtml = typeof config.escapeHtml === 'function' ? config.escapeHtml : function (value) {
            return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
        };
        const insertText = config.insertText;
        const LANGS = Array.isArray(config.languages) ? config.languages : [];
        const editors = config.editors || {};
        const setTimeout = config.setTimeout || window.setTimeout.bind(window);
        const clearTimeout = config.clearTimeout || window.clearTimeout.bind(window);

        if (!document || !window || typeof insertText !== 'function') {
            throw new TypeError('IntelliSenseEngine requires document, window, and insertText.');
        }

            const HTML_TAGS = [
                'a','abbr','address','area','article','aside','audio','b','base','bdi','bdo',
                'blockquote','body','br','button','canvas','caption','cite','code','col','data',
                'datalist','dd','del','details','dfn','dialog','div','dl','dt','em','embed',
                'fieldset','figcaption','figure','footer','form','h1','h2','h3','h4','h5','h6',
                'head','header','hgroup','hr','html','i','iframe','img','input','ins','kbd',
                'label','legend','li','link','main','map','mark','menu','meta','meter','nav',
                'noscript','object','ol','optgroup','option','output','p','param','picture','pre',
                'progress','q','rp','rt','ruby','s','samp','script','section','select','slot',
                'small','source','span','strong','style','sub','summary','sup','table','tbody',
                'td','template','textarea','tfoot','th','thead','time','title','tr','track','u',
                'ul','var','video','wbr'
            ];
            const CSS_PROPS = [
                'align-content','align-items','align-self','animation','animation-delay',
                'animation-direction','animation-duration','animation-fill-mode',
                'animation-iteration-count','animation-name','animation-play-state',
                'animation-timing-function','aspect-ratio','backdrop-filter','backface-visibility',
                'background','background-attachment','background-blend-mode','background-clip',
                'background-color','background-image','background-origin','background-position',
                'background-repeat','background-size','border','border-bottom','border-bottom-color',
                'border-bottom-left-radius','border-bottom-right-radius','border-bottom-style',
                'border-bottom-width','border-collapse','border-color','border-image','border-left',
                'border-left-color','border-left-style','border-left-width','border-radius',
                'border-right','border-right-color','border-right-style','border-right-width',
                'border-spacing','border-style','border-top','border-top-color','border-top-left-radius',
                'border-top-right-radius','border-top-style','border-top-width','border-width',
                'bottom','box-shadow','box-sizing','caret-color','clear','clip','clip-path','color',
                'column-count','column-gap','column-rule','column-width','columns','content','cursor',
                'direction','display','filter','flex','flex-basis','flex-direction','flex-flow',
                'flex-grow','flex-shrink','flex-wrap','float','font','font-family',
                'font-feature-settings','font-size','font-stretch','font-style','font-variant',
                'font-weight','gap','grid','grid-area','grid-auto-columns','grid-auto-flow',
                'grid-auto-rows','grid-column','grid-column-end','grid-column-gap','grid-column-start',
                'grid-gap','grid-row','grid-row-end','grid-row-gap','grid-row-start','grid-template',
                'grid-template-areas','grid-template-columns','grid-template-rows','height','inset',
                'justify-content','justify-items','justify-self','left','letter-spacing','line-height',
                'list-style','list-style-image','list-style-position','list-style-type','margin',
                'margin-bottom','margin-left','margin-right','margin-top','max-height','max-width',
                'min-height','min-width','object-fit','object-position','opacity','order','outline',
                'outline-color','outline-offset','outline-style','outline-width','overflow','overflow-x',
                'overflow-y','padding','padding-bottom','padding-left','padding-right','padding-top',
                'perspective','pointer-events','position','resize','right','row-gap','scroll-behavior',
                'src','table-layout','text-align','text-decoration','text-decoration-color',
                'text-decoration-line','text-decoration-style','text-indent','text-overflow',
                'text-shadow','text-transform','top','transform','transform-origin','transition',
                'transition-delay','transition-duration','transition-property',
                'transition-timing-function','user-select','vertical-align','visibility','white-space',
                'width','will-change','word-break','word-spacing','word-wrap','writing-mode','z-index'
            ];
            const JS_WORDS = [
                'async','await','break','case','catch','class','const','continue','debugger','default',
                'delete','do','else','export','extends','finally','for','function','if','import','in',
                'instanceof','let','new','of','return','static','super','switch','this','throw','try',
                'typeof','var','void','while','with','yield',
                'true','false','null','undefined','NaN','Infinity',
                'console','window','document','navigator','location','history','localStorage',
                'sessionStorage','fetch','setTimeout','setInterval','clearTimeout','clearInterval',
                'requestAnimationFrame','alert','confirm','prompt','JSON','Math','Object','Array',
                'String','Number','Boolean','Date','RegExp','Error','Promise','Map','Set','WeakMap',
                'WeakSet','Symbol','Proxy','Reflect','Intl','URL','Blob','File','FileReader','FormData',
                'getElementById','getElementsByClassName','getElementsByTagName','querySelector',
                'querySelectorAll','createElement','createTextNode','appendChild','removeChild',
                'insertBefore','replaceChild','cloneNode','addEventListener','removeEventListener',
                'dispatchEvent','setAttribute','getAttribute','removeAttribute','hasAttribute',
                'classList','style','innerHTML','textContent','innerText','value','checked','dataset',
                'parentNode','parentElement','children','childNodes','firstChild','lastChild',
                'nextSibling','previousSibling','innerWidth','innerHeight','offsetWidth','offsetHeight',
                'forEach','map','filter','reduce','reduceRight','find','findIndex','some','every',
                'includes','indexOf','lastIndexOf','push','pop','shift','unshift','slice','splice',
                'concat','join','split','replace','replaceAll','match','matchAll','search','trim',
                'trimStart','trimEnd','padStart','padEnd','toUpperCase','toLowerCase','charAt',
                'charCodeAt','codePointAt','repeat','startsWith','endsWith','substring','substr',
                'sort','reverse','fill','flat','flatMap','from','isArray','keys','values','entries',
                'assign','freeze','create','defineProperty','getOwnPropertyNames','hasOwnProperty',
                'parseInt','parseFloat','isNaN','isFinite','random','floor','ceil','round','abs',
                'pow','sqrt','max','min','now'
            ];

            const el = document.createElement('div');
            el.className = 'intellisense';
            el.hidden = true;
            document.body.appendChild(el);

            let currentItems = [];
            let currentIndex = 0;
            let currentTa = null;
            let currentFrom = 0;
            let currentTo = 0;
            let justAccepted = false;

            const measureCtx = document.createElement('canvas').getContext('2d');

            // Read completion data when suggestions are requested, not during initialization.
            // This also supports bundled projects where the data script appears later.
            function getIntelliSenseData() {
                return window.EDITOR_INTELLISENSE_DATA || {};
            }

            // Preserve source offsets while masking CSS comments.
            function maskCssComments(text) {
                return text.replace(/\/\*[\s\S]*?(?:\*\/|$)/g, function(comment) {
                    return comment.replace(/[^\n]/g, ' ');
                });
            }

            // Do not offer CSS value completions while the caret is inside a quoted string.
            function isInsideCssString(text) {
                let quote = null;
                let escaped = false;
                for (let i = 0; i < text.length; i++) {
                    const ch = text.charAt(i);
                    if (escaped) { escaped = false; continue; }
                    if (quote && ch === '\\') { escaped = true; continue; }
                    if (quote) {
                        if (ch === quote) quote = null;
                    } else if (ch === "'" || ch === '"') {
                        quote = ch;
                    }
                }
                return !!quote;
            }

            // Avoid suggestions inside JavaScript strings and comments.
            function isInsideJsStringOrComment(text) {
                let quote = null;
                let escaped = false;
                let lineComment = false;
                let blockComment = false;
                for (let i = 0; i < text.length; i++) {
                    const ch = text.charAt(i);
                    const next = text.charAt(i + 1);
                    if (lineComment) {
                        if (ch === '\n' || ch === '\r') lineComment = false;
                        continue;
                    }
                    if (blockComment) {
                        if (ch === '*' && next === '/') { blockComment = false; i++; }
                        continue;
                    }
                    if (quote) {
                        if (escaped) { escaped = false; continue; }
                        if (ch === '\\') { escaped = true; continue; }
                        if (ch === quote) quote = null;
                        continue;
                    }
                    if (ch === '/' && next === '/') { lineComment = true; i++; continue; }
                    if (ch === '/' && next === '*') { blockComment = true; i++; continue; }
                    if (ch === "'" || ch === '"' || ch === '`') quote = ch;
                }
                return !!quote || lineComment || blockComment;
            }

            // Find an unfinished HTML tag without treating > inside quoted attributes as tag end.
            function findOpenHtmlTagStart(text) {
                let tagStart = -1;
                let quote = null;
                let inComment = false;
                for (let i = 0; i < text.length; i++) {
                    if (inComment) {
                        if (text.slice(i, i + 3) === '-->') {
                            inComment = false;
                            i += 2;
                        }
                        continue;
                    }
                    if (!quote && text.slice(i, i + 4) === '<!--') {
                        inComment = true;
                        tagStart = -1;
                        i += 3;
                        continue;
                    }
                    const ch = text.charAt(i);
                    if (quote) {
                        if (ch === quote) quote = null;
                        continue;
                    }
                    if (tagStart >= 0 && (ch === '"' || ch === "'")) {
                        quote = ch;
                        continue;
                    }
                    if (ch === '<') tagStart = i;
                    else if (ch === '>') tagStart = -1;
                }
                return tagStart;
            }

            function getWordAndContext(ta, lang) {
                const val = ta.value;
                const pos = ta.selectionStart;
                const before = val.substring(0, pos);

                if (lang === 'html') {
                    const tagLt = findOpenHtmlTagStart(before);

                    // CSS completion inside an unfinished inline style attribute.
                    if (tagLt >= 0 && before.slice(tagLt, tagLt + 4) !== '<!--') {
                        const tagFragment = before.slice(tagLt);
                        const styleMatch = tagFragment.match(/\bstyle\s*=\s*(["'])((?:(?!\1)[\s\S])*)$/i);
                        if (styleMatch) {
                            const cssBefore = styleMatch[2];
                            const declaration = cssBefore.match(/(?:^|;)\s*([a-zA-Z-][\w-]*)\s*:\s*([^;]*)$/);
                            if (declaration) {
                                const valueText = declaration[2];
                                if (isInsideCssString(valueText)) return null;
                                const valueMatch = valueText.match(/([a-zA-Z0-9_#.%+-]+)$/);
                                const word = valueMatch ? valueMatch[1] : '';
                                return { word: word, from: pos - word.length, to: pos, kind: 'cssValue', property: declaration[1].toLowerCase(), inlineStyle: true };
                            }
                            const propertyMatch = cssBefore.match(/(?:^|;)\s*([a-zA-Z-][\w-]*)?$/);
                            if (propertyMatch) {
                                const word = propertyMatch[1] || '';
                                return { word: word, from: pos - word.length, to: pos, kind: 'cssProperty', inlineStyle: true };
                            }
                        }
                    }

                    if (tagLt < 0) {
                        // Suggest a small, curated set of Emmet-style HTML shortcuts only when
                        // the current line contains a single abbreviation-like token.
                        const lineStart = Math.max(before.lastIndexOf('\n'), before.lastIndexOf('\r')) + 1;
                        const lineFragment = before.slice(lineStart);
                        const abbreviationMatch = lineFragment.match(/^([ \t]*)([^\s<"']+)$/);
                        if (abbreviationMatch) {
                            const token = abbreviationMatch[2];
                            const abbreviations = (getIntelliSenseData().htmlAbbreviations || []);
                            if (abbreviations.some(function (item) {
                                return String(item.trigger || '').toLowerCase().startsWith(token.toLowerCase());
                            })) {
                                return { word: token, from: pos - token.length, to: pos, kind: 'htmlAbbreviation' };
                            }
                        }
                        return null;
                    }
                    const fragment = before.slice(tagLt);
                    const tagMatch = fragment.match(/^<\/?([a-zA-Z][\w:-]*)/);
                    if (!tagMatch) return null;
                    const tag = tagMatch[1].toLowerCase();
                    if (fragment.charAt(1) === '/') {
                        const m = fragment.match(/^<\/([a-zA-Z][\w:-]*)$/);
                        return m ? { word: m[1], from: pos - m[1].length, to: pos, kind: 'htmlTag' } : null;
                    }
                    const afterName = fragment.slice(tagMatch[0].length);
                    if (!afterName.length && !/\s/.test(fragment.slice(-1))) {
                        return { word: tagMatch[1], from: pos - tagMatch[1].length, to: pos, kind: 'htmlTag' };
                    }
                    if (/^\s/.test(afterName)) {
                        if (/=\s*$/.test(afterName) || /=\s*["'][^"']*$/.test(afterName)) return null;
                        const attrMatch = afterName.match(/([^\s"'<>/=]*)$/);
                        if (!attrMatch) return null;
                        return { word: attrMatch[1], from: pos - attrMatch[1].length, to: pos, kind: 'htmlAttr', tag: tag };
                    }
                    return { word: tagMatch[1], from: pos - tagMatch[1].length, to: pos, kind: 'htmlTag' };
                }
                if (lang === 'css') {
                    const clean = maskCssComments(before);
                    const depth = (clean.match(/\{/g) || []).length - (clean.match(/\}/g) || []).length;

                    // At-rules can occur both at the top level and inside supported grouping rules.
                    const atRuleLineStart = Math.max(clean.lastIndexOf('\n'), clean.lastIndexOf('{'), clean.lastIndexOf('}'), clean.lastIndexOf(';')) + 1;
                    const atRuleLine = clean.slice(atRuleLineStart);
                    const atRule = atRuleLine.match(/^\s*(@[\w-]*)$/);
                    if (atRule) {
                        return { word: atRule[1], from: pos - atRule[1].length, to: pos, kind: 'cssAtRule' };
                    }

                    if (depth <= 0) {
                        const selectorLineStart = Math.max(clean.lastIndexOf('\n'), clean.lastIndexOf('{'), clean.lastIndexOf('}')) + 1;
                        const selectorLine = clean.slice(selectorLineStart);

                        const pseudoElement = selectorLine.match(/::([\w-]*)$/);
                        if (pseudoElement) {
                            return { word: pseudoElement[1], from: pos - pseudoElement[1].length, to: pos, kind: 'cssPseudoElement' };
                        }

                        const pseudoClass = selectorLine.match(/:([\w-]*)$/);
                        if (pseudoClass && selectorLine.charAt(pseudoClass.index - 1) !== ':') {
                            return { word: pseudoClass[1], from: pos - pseudoClass[1].length, to: pos, kind: 'cssPseudoClass' };
                        }
                        return null;
                    }
                    const lineStart = Math.max(clean.lastIndexOf('{'), clean.lastIndexOf(';'), clean.lastIndexOf('}')) + 1;
                    const line = clean.slice(lineStart);
                    const declaration = line.match(/^\s*([a-zA-Z-][\w-]*)\s*:\s*([^;]*)$/);
                    if (declaration) {
                        const valueText = declaration[2];
                        if (isInsideCssString(valueText)) return null;
                        const m = valueText.match(/([a-zA-Z0-9_#.%+-]+)$/);
                        return { word: m ? m[1] : '', from: m ? pos - m[1].length : pos, to: pos, kind: 'cssValue', property: declaration[1].toLowerCase() };
                    }
                    const m = line.match(/^\s*([a-zA-Z-][\w-]*)?$/);
                    if (!m) return null;
                    const word = m[1] || '';
                    return { word: word, from: pos - word.length, to: pos, kind: 'cssProperty' };
                }
                if (lang === 'js') {
                    if (isInsideJsStringOrComment(before)) return null;
                    const member = before.match(/([a-zA-Z_$][\w$]*)\.([a-zA-Z_$][\w$]*)?$/);
                    if (member) {
                        const word = member[2] || '';
                        return { word: word, from: pos - word.length, to: pos, kind: 'jsMember', root: member[1] };
                    }
                    const m = before.match(/([a-zA-Z_$][\w$]*)$/);
                    if (!m) return null;
                    return { word: m[1], from: pos - m[1].length, to: pos, kind: 'jsWord' };
                }
                return null;
            }

            // Resolve a contextual continuation at the caret. Rules are curated in
            // next-word-suggestions.js and only run outside strings and comments.
            function getNextWordContext(ta, lang) {
                if (!ta || ta.selectionStart !== ta.selectionEnd) return null;
                const pos = ta.selectionStart;
                let before = ta.value.slice(0, pos);

                if (lang === 'js' && isInsideJsStringOrComment(before)) return null;
                if (lang === 'css') {
                    before = maskCssComments(before);
                    if (isInsideCssString(before)) return null;
                }
                if (lang === 'html' && findOpenHtmlTagStart(before) < 0) return null;

                const data = getIntelliSenseData();
                const rules = data.nextWordRules && data.nextWordRules[lang];
                if (!Array.isArray(rules)) return null;

                for (let i = 0; i < rules.length; i++) {
                    const rule = rules[i];
                    const match = rule.pattern && rule.pattern.exec(before);
                    if (!match) continue;
                    const items = Array.isArray(rule.items)
                        ? rule.items
                        : (typeof rule.create === 'function' ? rule.create(match, before) : []);
                    if (!Array.isArray(items) || !items.length) continue;
                    return { kind: 'nextWord', word: '', from: pos, to: pos, lang: lang, items: items };
                }
                return null;
            }

            function asItem(item) {
                if (typeof item === 'string') return { label: item, insert: item, description: '' };
                if (!item || typeof item !== 'object') return { label: String(item || ''), insert: String(item || ''), description: '' };
                // Legacy snippet records store their insertion as prefix + suffix.
                // Keep the visible label independent and place the caret between both parts.
                if (typeof item.insert !== 'string' && typeof item.prefix === 'string') {
                    return Object.assign({}, item, {
                        insert: item.prefix + (typeof item.suffix === 'string' ? item.suffix : ''),
                        caret: Number.isInteger(item.caret) ? item.caret : item.prefix.length
                    });
                }
                return item;
            }
            function filterList(list, word) {
                const w = (word || '').toLowerCase();
                const out = [];
                const seenLabels = new Set();
                const seenInsertions = new Set();
                const items = (list || []).map(asItem);
                for (let i = 0; i < items.length; i++) {
                    const item = items[i];
                    if (!item || item.active === false || item.enabled === false) continue;
                    const label = String(item.label || item.insert || '');
                    const insertion = String(item.insert || item.label || '');
                    // JavaScript is case-sensitive: keep distinct names such as Map and map.
                    // Also avoid showing the same completion twice under different labels.
                    if (!label || seenLabels.has(label) || seenInsertions.has(insertion)) continue;
                    seenLabels.add(label);
                    seenInsertions.add(insertion);
                    if (!w || label.toLowerCase().startsWith(w)) {
                        out.push(item);
                        if (out.length >= 24) break;
                    }
                }
                return out;
            }

            function resolveCssAbbreviation(word, data) {
                const mappings = (data && data.cssAbbreviationProperties) || {};
                const match = String(word || '').match(/^([a-z]+)(\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|vmin|vmax|ch|ex|cm|mm|in|pt|pc)?(?:-\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|vmin|vmax|ch|ex|cm|mm|in|pt|pc)?){0,3})$/i);
                if (!match) return null;
                const property = mappings[match[1].toLowerCase()];
                if (!property) return null;

                const values = match[2].match(/\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|vmin|vmax|ch|ex|cm|mm|in|pt|pc)?/gi) || [];
                if (!values.length || values.join('-').toLowerCase() !== match[2].toLowerCase()) return null;
                const multiValueProperties = new Set(['margin', 'padding', 'border-radius', 'border-width', 'border-style', 'border-color', 'gap']);
                if (values.length > 1 && !multiValueProperties.has(property)) return null;
                if (property === 'gap' && values.length > 2) return null;

                const unitlessProperties = new Set(['opacity', 'z-index', 'font-weight', 'line-height', 'order', 'flex-grow', 'flex-shrink']);
                const lengthProperties = new Set([
                    'margin', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left',
                    'padding', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
                    'width', 'height', 'min-width', 'max-width', 'min-height', 'max-height',
                    'top', 'right', 'bottom', 'left', 'gap', 'row-gap', 'column-gap',
                    'font-size', 'letter-spacing', 'border-radius', 'border-width'
                ]);
                if (!unitlessProperties.has(property) && !lengthProperties.has(property)) return null;
                const expandedValues = values.map(function (value) {
                    return /(?:px|rem|em|%|vh|vw|vmin|vmax|ch|ex|cm|mm|in|pt|pc)$/i.test(value) || unitlessProperties.has(property)
                        ? value
                        : value + 'px';
                });
                const insert = property + ': ' + expandedValues.join(' ') + ';';
                return {
                    label: String(word) + ' -> ' + insert,
                    insert: insert,
                    description: 'Expand a CSS shorthand abbreviation into a standard declaration'
                };
            }

            function completionList(ctx) {
                const data = getIntelliSenseData();
                if (ctx.kind === 'nextWord') return filterList(ctx.items || [], '');
                if (ctx.kind === 'cssAtRule') return filterList(data.cssAtRules || [], ctx.word);
                if (ctx.kind === 'cssPseudoClass') return filterList(data.cssPseudoClasses || [], ctx.word);
                if (ctx.kind === 'cssPseudoElement') return filterList(data.cssPseudoElements || [], ctx.word);
                if (ctx.kind === 'htmlAbbreviation') return filterList(data.htmlAbbreviations || [], ctx.word);
                if (ctx.kind === 'htmlTag') {
                    return filterList(data.htmlTags || HTML_TAGS, ctx.word);
                }
                if (ctx.kind === 'htmlAttr') {
                    const attrs = (data.htmlAttributes || []).concat((data.htmlAttrsByTag || {})[ctx.tag] || []);
                    return filterList(Array.from(new Set(attrs)).map(function (name) {
                        const hasValue = /^(class|id|style|title|alt|src|href|placeholder|name|value|type|role|lang|dir|for|target|rel|method|action|width|height|colspan|rowspan|scope|accept|autocomplete|pattern|inputmode|on[a-z][a-z0-9-]*|aria-[\w-]+|data-[\w-]+)$/.test(name);
                        return { label: name, insert: hasValue ? name + '=""' : name,
                            caret: hasValue ? name.length + 2 : null };
                    }), ctx.word);
                }
                if (ctx.kind === 'cssProperty') {
                    const shorthand = resolveCssAbbreviation(ctx.word, data);
                    if (shorthand) return [shorthand];
                    const snippets = (data.snippets && data.snippets.css) || [];
                    const properties = data.cssProperties || CSS_PROPS;
                    const propertyNames = new Set(properties.map(function (item) {
                        return typeof item === 'string' ? item : String(item && item.label || '');
                    }));
                    function preservePropertyName(item) {
                        if (item && typeof item === 'object' && typeof item.insert !== 'string' &&
                            typeof item.prefix === 'string' && propertyNames.has(String(item.label || ''))) {
                            return Object.assign({}, item, { insert: String(item.label), caret: null });
                        }
                        return item;
                    }
                    const normalizedSnippets = snippets.map(preservePropertyName);
                    const normalizedProperties = properties.map(preservePropertyName);
                    return filterList(normalizedSnippets.concat(data.cssAbbreviations || [], normalizedProperties), ctx.word);
                }
                if (ctx.kind === 'cssValue') {
                    const values = (data.cssValues || {})[ctx.property] || [];
                    const common = ['inherit', 'initial', 'unset', 'revert', 'revert-layer', 'var(--custom-property)'];
                    return filterList(values.concat(common), ctx.word);
                }
                if (ctx.kind === 'jsMember') {
                    const members = (data.jsMembers || {})[ctx.root] || [];
                    return filterList(members, ctx.word);
                }
                if (ctx.kind === 'jsWord') {
                    const snippets = (data.snippets && data.snippets.js) || [];
                    return filterList(snippets.concat(data.jsWords || JS_WORDS), ctx.word);
                }
                return [];
            }

            function caretRect(ta, pos) {
                const cs = getComputedStyle(ta);
                measureCtx.font = cs.fontSize + ' ' + cs.fontFamily;
                const charW = measureCtx.measureText('M').width;
                const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.5;
                const lines = ta.value.substring(0, pos).split('\n');
                const row = lines.length - 1;
                const col = lines[row].length;
                const r = ta.getBoundingClientRect();
                return {
                    x: r.left + parseFloat(cs.paddingLeft) + col * charW - ta.scrollLeft,
                    bottom: r.top + parseFloat(cs.paddingTop) + (row + 1) * lh - ta.scrollTop,
                    lh: lh
                };
            }

            function show(items, ta, from, to) {
                currentItems = items;
                currentIndex = 0;
                currentTa = ta;
                currentFrom = from;
                currentTo = to;
                el.innerHTML = items.map(function(raw, i) {
                    const item = asItem(raw);
                    return '<div class="intellisense-item' + (i === 0 ? ' selected' : '') + '" data-idx="' + i + '">' +
                        '<span class="intellisense-label">' + escHtml(item.label || item.insert) + '</span>' +
                        '</div>';
                }).join('');
                el.hidden = false;
                positionDropdown(ta, to);
            }
            function positionDropdown(ta, pos) {
                const c = caretRect(ta, pos);
                const w = el.offsetWidth || 180;
                const h = el.offsetHeight || 180;
                let left = c.x;
                let top  = c.bottom + 4;
                if (left + w > window.innerWidth - 8) left = Math.max(8, window.innerWidth - w - 8);
                if (top + h > window.innerHeight - 8) top = Math.max(8, c.bottom - c.lh - h - 4);
                el.style.left = Math.max(8, left) + 'px';
                el.style.top  = top + 'px';
            }
            function updateSelection() {
                const nodes = el.querySelectorAll('.intellisense-item');
                for (let i = 0; i < nodes.length; i++) nodes[i].classList.toggle('selected', i === currentIndex);
                const sel = el.querySelector('.intellisense-item.selected');
                if (sel && sel.scrollIntoView) sel.scrollIntoView({ block: 'nearest' });
            }
            function hide() {
                el.hidden = true;
                currentItems = [];
                currentIndex = 0;
                currentTa = null;
            }
            function accept() {
                if (!currentItems.length || !currentTa) return;
                const item = asItem(currentItems[currentIndex]);
                const ta = currentTa;
                const from = currentFrom;
                const to = currentTo;
                hide();
                ta.focus();
                ta.setSelectionRange(from, to);
                justAccepted = true;
                insertText(ta, item.insert || item.label);
                if (Number.isInteger(item.caret) && item.caret > 0) {
                    const caret = from + item.caret;
                    ta.setSelectionRange(caret, caret);
                }
                const acceptedLang = LANGS.find(function(lang) {
                    return editors[lang] && editors[lang].ta === ta;
                });
                if (acceptedLang) {
                    setTimeout(function() {
                        if (document.activeElement !== ta) return;
                        const nextCtx = getNextWordContext(ta, acceptedLang);
                        if (!nextCtx) return;
                        const nextItems = completionList(nextCtx);
                        if (nextItems.length) show(nextItems, ta, nextCtx.from, nextCtx.to);
                    }, 0);
                }
                setTimeout(function() { justAccepted = false; }, 80);
            }
            function onInput(ta, lang, e) {
                if (justAccepted) { justAccepted = false; return; }
                // Re-evaluate after typing, deletion, paste, and other edits; mobile
                // keyboards do not always report inputType as "insertText".
                if (!e || e.isComposing) { hide(); return; }
                const ctx = getWordAndContext(ta, lang) || getNextWordContext(ta, lang);
                if (!ctx || (ctx.kind !== 'nextWord' && ctx.word.length < 1 && !['htmlAttr', 'cssValue', 'cssProperty', 'jsMember', 'cssPseudoClass', 'cssPseudoElement'].includes(ctx.kind))) { hide(); return; }

                const items = completionList(ctx);
                if (!items.length) { hide(); return; }
                if (items.length === 1 && String(asItem(items[0]).label || asItem(items[0]).insert).toLowerCase() === ctx.word.toLowerCase()) { hide(); return; }
                show(items, ta, ctx.from, ctx.to);
            }
            function onKeyDown(e) {
                if (el.hidden) return false;
                switch (e.key) {
                    case 'ArrowDown':
                        e.preventDefault();
                        currentIndex = (currentIndex + 1) % currentItems.length;
                        updateSelection();
                        return true;
                    case 'ArrowUp':
                        e.preventDefault();
                        currentIndex = (currentIndex - 1 + currentItems.length) % currentItems.length;
                        updateSelection();
                        return true;
                    case 'Enter':
                    case 'Tab':
                        e.preventDefault();
                        accept();
                        return true;
                    case 'Escape':
                        e.preventDefault();
                        hide();
                        return true;
                    case 'ArrowLeft':
                    case 'ArrowRight':
                    case 'Home':
                    case 'End':
                        hide();
                        return false;
                }
                return false;
            }
            el.addEventListener('mousedown', function(e) {
                const item = e.target.closest('.intellisense-item');
                if (!item) return;
                e.preventDefault();
                currentIndex = +item.dataset.idx;
                accept();
            });
            el.addEventListener('mouseover', function(e) {
                const item = e.target.closest('.intellisense-item');
                if (!item) return;
                const idx = +item.dataset.idx;
                if (idx === currentIndex) return;
                currentIndex = idx;
                updateSelection();
            });
            document.addEventListener('pointerdown', function(e) {
                if (!el.hidden && !el.contains(e.target)) hide();
            }, true);
            window.addEventListener('resize', hide);

            return { onInput, onKeyDown, hide, isOpen: function() { return !el.hidden; } };
    }

    global.EditorIntelliSenseEngine = Object.freeze({ create: create });
})(window);
