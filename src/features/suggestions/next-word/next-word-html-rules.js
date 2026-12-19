/* Curated HTML next-word completion rules. */
(function (global) {
    'use strict';
    global.EDITOR_NEXT_WORD_RULES = global.EDITOR_NEXT_WORD_RULES || {};
    var htmlTagContinuation = global.EditorNextWordHtmlHelpers.htmlTagContinuation;
    global.EDITOR_NEXT_WORD_RULES.html = [
            // Predict common attribute values after the attribute-name completion inserted its quotes.
            { pattern: /<[^<>]*\bclass\s*=\s*["']$/i, items: [
                { label: 'container', insert: 'container', description: 'Common layout class' },
                { label: 'wrapper', insert: 'wrapper', description: 'Common wrapper class' },
                { label: 'card', insert: 'card', description: 'Common card class' },
                { label: 'active', insert: 'active', description: 'Common active-state class' },
                { label: 'hidden', insert: 'hidden', description: 'Common hidden-state class' },
                { label: 'sr-only', insert: 'sr-only', description: 'Visually hidden but accessible text' }
            ]},
            { pattern: /<[^<>]*\bid\s*=\s*["']$/i, items: [
                { label: 'app', insert: 'app', description: 'Application root ID' },
                { label: 'root', insert: 'root', description: 'Root container ID' },
                { label: 'main', insert: 'main', description: 'Main content ID' },
                { label: 'content', insert: 'content', description: 'Content container ID' },
                { label: 'header', insert: 'header', description: 'Header ID' },
                { label: 'footer', insert: 'footer', description: 'Footer ID' }
            ]},
            { pattern: /<([a-z][\w:-]*)\b[^<>]*\btype\s*=\s*["']$/i, create: function (match) {
                const tag = match[1].toLowerCase();
                const valuesByTag = {
                    input: 'text email password number checkbox radio submit button reset date datetime-local file hidden image month search tel time url week color range'.split(/\s+/),
                    button: ['button', 'submit', 'reset'],
                    script: ['text/javascript', 'module', 'importmap', 'application/json'],
                    style: ['text/css'],
                    link: ['text/css', 'image/svg+xml', 'image/png', 'image/jpeg', 'image/webp', 'application/manifest+json', 'application/pdf'],
                    source: ['image/avif', 'image/webp', 'image/jpeg', 'image/png', 'video/mp4', 'audio/mpeg'],
                    embed: ['application/pdf', 'image/svg+xml', 'image/png', 'image/jpeg', 'text/html'],
                    object: ['application/pdf', 'image/svg+xml', 'image/png', 'image/jpeg', 'text/html'],
                    a: ['text/plain', 'text/html', 'application/pdf', 'application/json', 'image/svg+xml'],
                    area: ['text/plain', 'text/html', 'application/pdf', 'application/json']
                };
                return (valuesByTag[tag] || []).map(function (value) {
                    return { label: value, insert: value, description: 'Value for the ' + tag + ' type attribute' };
                });
            }},
            { pattern: /<[^<>]*\brole\s*=\s*["']$/i, items: [
                { label: 'button', insert: 'button' }, { label: 'dialog', insert: 'dialog' },
                { label: 'alert', insert: 'alert' }, { label: 'status', insert: 'status' },
                { label: 'navigation', insert: 'navigation' }, { label: 'main', insert: 'main' },
                { label: 'tab', insert: 'tab' }, { label: 'tabpanel', insert: 'tabpanel' },
                { label: 'toolbar', insert: 'toolbar' }, { label: 'region', insert: 'region' }
            ]},
            { pattern: /<[^<>]*\b(?:aria-hidden|aria-expanded)\s*=\s*["']$/i, items: [
                { label: 'true', insert: 'true' }, { label: 'false', insert: 'false' }
            ]},
            { pattern: /<[^<>]*\baria-live\s*=\s*["']$/i, items: [
                { label: 'polite', insert: 'polite' }, { label: 'assertive', insert: 'assertive' }, { label: 'off', insert: 'off' }
            ]},
            { pattern: /<([a-z][\w:-]*)\b[^<>]*\btarget\s*=\s*["']$/i, create: function (match) {
                const tag = match[1].toLowerCase();
                const values = ['a', 'area', 'base', 'form'].includes(tag)
                    ? ['_self', '_blank', '_parent', '_top'] : [];
                return values.map(function (value) { return { label: value, insert: value }; });
            }},
            { pattern: /<(button|input)\b[^<>]*\bformtarget\s*=\s*["']$/i, items: [
                { label: '_self', insert: '_self' }, { label: '_blank', insert: '_blank' },
                { label: '_parent', insert: '_parent' }, { label: '_top', insert: '_top' }
            ]},
            { pattern: /<([a-z][\w:-]*)\b[^<>]*\brel\s*=\s*["']$/i, create: function (match) {
                const tag = match[1].toLowerCase();
                const valuesByTag = {
                    link: ['stylesheet', 'icon', 'preconnect', 'preload', 'modulepreload', 'manifest', 'alternate', 'canonical', 'dns-prefetch', 'prefetch', 'next', 'prev'],
                    a: ['noopener noreferrer', 'nofollow', 'external', 'help', 'license', 'next', 'prev', 'search', 'tag', 'author', 'opener'],
                    area: ['noopener noreferrer', 'nofollow', 'external', 'help', 'license', 'next', 'prev', 'search'],
                    form: ['noopener noreferrer', 'nofollow', 'external', 'help', 'license', 'next', 'prev', 'search', 'opener']
                };
                return (valuesByTag[tag] || []).map(function (value) {
                    return { label: value, insert: value, description: 'Valid rel value for <' + tag + '>' };
                });
            }},
            { pattern: /<(img|iframe)\b[^<>]*\bloading\s*=\s*["']$/i, items: [
                { label: 'lazy', insert: 'lazy' }, { label: 'eager', insert: 'eager' }
            ]},
            { pattern: /<([a-z][\w:-]*)\b[^<>]*\b(method|formmethod)\s*=\s*["']$/i, create: function (match) {
                const tag = match[1].toLowerCase();
                const attribute = match[2].toLowerCase();
                const isValid = (attribute === 'method' && tag === 'form') ||
                    (attribute === 'formmethod' && ['button', 'input'].includes(tag));
                return (isValid ? ['get', 'post', 'dialog'] : []).map(function (value) {
                    return { label: value, insert: value, description: 'Valid ' + attribute + ' value' };
                });
            }},
            { pattern: /<[^<>]*\bdir\s*=\s*["']$/i, items: [
                { label: 'ltr', insert: 'ltr' }, { label: 'rtl', insert: 'rtl' }, { label: 'auto', insert: 'auto' }
            ]},
            { pattern: /<[^<>]*\blang\s*=\s*["']$/i, items: [
                { label: 'en', insert: 'en' }, { label: 'fa', insert: 'fa' }, { label: 'ar', insert: 'ar' },
                { label: 'fr', insert: 'fr' }, { label: 'de', insert: 'de' }, { label: 'es', insert: 'es' }
            ]},

            // Standard HTML/ARIA enumerated attributes and common form/media hints.
            { pattern: /<[^<>]*\b(?:aria-checked|aria-pressed)\s*=\s*["']$/i, items: [
                { label: 'true', insert: 'true' }, { label: 'false', insert: 'false' },
                { label: 'mixed', insert: 'mixed' }
            ]},
            { pattern: /<[^<>]*\b(?:aria-selected|aria-disabled|aria-required|aria-busy)\s*=\s*["']$/i, items: [
                { label: 'true', insert: 'true' }, { label: 'false', insert: 'false' }
            ]},
            { pattern: /<[^<>]*\baria-invalid\s*=\s*["']$/i, items: [
                { label: 'false', insert: 'false' }, { label: 'true', insert: 'true' },
                { label: 'grammar', insert: 'grammar' }, { label: 'spelling', insert: 'spelling' }
            ]},
            { pattern: /<[^<>]*\baria-current\s*=\s*["']$/i, items: [
                { label: 'page', insert: 'page' }, { label: 'step', insert: 'step' },
                { label: 'location', insert: 'location' }, { label: 'date', insert: 'date' },
                { label: 'time', insert: 'time' }, { label: 'true', insert: 'true' },
                { label: 'false', insert: 'false' }
            ]},
            { pattern: /<[^<>]*\baria-sort\s*=\s*["']$/i, items: [
                { label: 'ascending', insert: 'ascending' }, { label: 'descending', insert: 'descending' },
                { label: 'none', insert: 'none' }, { label: 'other', insert: 'other' }
            ]},
            { pattern: /<[^<>]*\b(?:autocomplete)\s*=\s*["']$/i, items: [
                { label: 'on', insert: 'on' }, { label: 'off', insert: 'off' },
                { label: 'name', insert: 'name' }, { label: 'given-name', insert: 'given-name' },
                { label: 'family-name', insert: 'family-name' }, { label: 'email', insert: 'email' },
                { label: 'username', insert: 'username' }, { label: 'current-password', insert: 'current-password' },
                { label: 'new-password', insert: 'new-password' }, { label: 'one-time-code', insert: 'one-time-code' },
                { label: 'street-address', insert: 'street-address' }, { label: 'postal-code', insert: 'postal-code' },
                { label: 'tel', insert: 'tel' }, { label: 'url', insert: 'url' }
            ]},
            { pattern: /<[^<>]*\b(?:enctype|formenctype)\s*=\s*["']$/i, items: [
                { label: 'application/x-www-form-urlencoded', insert: 'application/x-www-form-urlencoded' },
                { label: 'multipart/form-data', insert: 'multipart/form-data' },
                { label: 'text/plain', insert: 'text/plain' }
            ]},
            { pattern: /<(audio|video|img|link|script)\b[^<>]*\bcrossorigin\s*=\s*["']$/i, items: [
                { label: 'anonymous', insert: 'anonymous' }, { label: 'use-credentials', insert: 'use-credentials' }
            ]},
            { pattern: /<(a|area|img|iframe|link|script)\b[^<>]*\breferrerpolicy\s*=\s*["']$/i, items: [
                { label: 'no-referrer', insert: 'no-referrer' },
                { label: 'no-referrer-when-downgrade', insert: 'no-referrer-when-downgrade' },
                { label: 'origin', insert: 'origin' },
                { label: 'origin-when-cross-origin', insert: 'origin-when-cross-origin' },
                { label: 'same-origin', insert: 'same-origin' },
                { label: 'strict-origin', insert: 'strict-origin' },
                { label: 'strict-origin-when-cross-origin', insert: 'strict-origin-when-cross-origin' },
                { label: 'unsafe-url', insert: 'unsafe-url' }
            ]},
            { pattern: /<(img|link|script)\b[^<>]*\bfetchpriority\s*=\s*["']$/i, items: [
                { label: 'high', insert: 'high' }, { label: 'low', insert: 'low' }, { label: 'auto', insert: 'auto' }
            ]},
            { pattern: /<img\b[^<>]*\bdecoding\s*=\s*["']$/i, items: [
                { label: 'async', insert: 'async' }, { label: 'sync', insert: 'sync' }, { label: 'auto', insert: 'auto' }
            ]},
            { pattern: /<(audio|video)\b[^<>]*\bpreload\s*=\s*["']$/i, items: [
                { label: 'none', insert: 'none' }, { label: 'metadata', insert: 'metadata' }, { label: 'auto', insert: 'auto' }
            ]},
            { pattern: /<[^<>]*\b(?:draggable|spellcheck)\s*=\s*["']$/i, items: [
                { label: 'true', insert: 'true' }, { label: 'false', insert: 'false' }
            ]},
            { pattern: /<[^<>]*\bcontenteditable\s*=\s*["']$/i, items: [
                { label: 'true', insert: 'true' }, { label: 'false', insert: 'false' },
                { label: 'plaintext-only', insert: 'plaintext-only' }
            ]},
            { pattern: /<th\b[^<>]*\bscope\s*=\s*["']$/i, items: [
                { label: 'row', insert: 'row' }, { label: 'col', insert: 'col' },
                { label: 'rowgroup', insert: 'rowgroup' }, { label: 'colgroup', insert: 'colgroup' }
            ]},
            { pattern: /<input\b([^<>]*)\baccept\s*=\s*["']$/i, create: function (match) {
                const typeMatch = match[1].match(/\btype\s*=\s*["']([^"']+)["']/i);
                if (typeMatch && typeMatch[1].toLowerCase() !== 'file') return [];
                return [
                    { label: 'image/*', insert: 'image/*' }, { label: 'audio/*', insert: 'audio/*' },
                    { label: 'video/*', insert: 'video/*' }, { label: '.pdf', insert: '.pdf' },
                    { label: '.png,.jpg,.jpeg', insert: '.png,.jpg,.jpeg' },
                    { label: '.txt,.csv', insert: '.txt,.csv' }
                ];
            }},
            { pattern: /<[^<>]*\binputmode\s*=\s*["']$/i, items: [
                { label: 'none', insert: 'none' }, { label: 'text', insert: 'text' },
                { label: 'decimal', insert: 'decimal' }, { label: 'numeric', insert: 'numeric' },
                { label: 'tel', insert: 'tel' }, { label: 'search', insert: 'search' },
                { label: 'email', insert: 'email' }, { label: 'url', insert: 'url' }
            ]},
            { pattern: /<[^<>]*\benterkeyhint\s*=\s*["']$/i, items: [
                { label: 'enter', insert: 'enter' }, { label: 'done', insert: 'done' },
                { label: 'go', insert: 'go' }, { label: 'next', insert: 'next' },
                { label: 'previous', insert: 'previous' }, { label: 'search', insert: 'search' },
                { label: 'send', insert: 'send' }
            ]},
            { pattern: /<input\b([^<>]*)\bcapture\s*=\s*["']$/i, create: function (match) {
                const typeMatch = match[1].match(/\btype\s*=\s*["']([^"']+)["']/i);
                if (typeMatch && typeMatch[1].toLowerCase() !== 'file') return [];
                return [{ label: 'user', insert: 'user' }, { label: 'environment', insert: 'environment' }];
            }},
            { pattern: /<track\b[^<>]*\bkind\s*=\s*["']$/i, items: [
                { label: 'subtitles', insert: 'subtitles' }, { label: 'captions', insert: 'captions' },
                { label: 'descriptions', insert: 'descriptions' }, { label: 'chapters', insert: 'chapters' },
                { label: 'metadata', insert: 'metadata' }
            ]},
            { pattern: /<area\b[^<>]*\bshape\s*=\s*["']$/i, items: [
                { label: 'rect', insert: 'rect' }, { label: 'circle', insert: 'circle' },
                { label: 'poly', insert: 'poly' }, { label: 'default', insert: 'default' }
            ]},
            { pattern: /<[^<>]*\b(?:aria-haspopup)\s*=\s*["']$/i, items: [
                { label: 'false', insert: 'false' }, { label: 'true', insert: 'true' },
                { label: 'menu', insert: 'menu' }, { label: 'listbox', insert: 'listbox' },
                { label: 'tree', insert: 'tree' }, { label: 'grid', insert: 'grid' },
                { label: 'dialog', insert: 'dialog' }
            ]},
            { pattern: /<[^<>]*\b(?:aria-autocomplete)\s*=\s*["']$/i, items: [
                { label: 'none', insert: 'none' }, { label: 'inline', insert: 'inline' },
                { label: 'list', insert: 'list' }, { label: 'both', insert: 'both' }
            ]},
            { pattern: /<html\s*$/i, items: [
                { label: 'lang="en"', insert: ' lang="en"', description: 'Set the document language', caret: 7 },
                { label: 'lang="fa" dir="rtl"', insert: ' lang="fa" dir="rtl"', description: 'Set Persian language and direction', caret: 7 }
            ]},
            // When another HTML tag completion is accepted, suggest attributes or a paired element.
            { pattern: /<([a-z][\w:-]*)$/i, create: htmlTagContinuation }
    ];
})(window);
