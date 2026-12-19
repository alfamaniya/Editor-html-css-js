/* HTML tag continuation helper shared by the next-word HTML rule catalog. */
(function (global) {
    'use strict';
    const htmlVoidTags = new Set([
        'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
        'link', 'meta', 'param', 'source', 'track', 'wbr'
    ]);
    const emptyForeignTags = new Set([
        'path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon', 'stop', 'feBlend',
        'feColorMatrix', 'feComposite', 'feConvolveMatrix', 'feDisplacementMap', 'feDropShadow',
        'feFlood', 'feFuncA', 'feFuncB', 'feFuncG', 'feFuncR', 'feGaussianBlur', 'feImage',
        'feMergeNode', 'feMorphology', 'feOffset', 'fePointLight', 'feDistantLight', 'feSpotLight',
        'feTile', 'feTurbulence', 'mspace', 'mprescripts', 'mglyph', 'image'
    ].map(function (tag) { return tag.toLowerCase(); }));

    const htmlAttributePriority = {
        a: ['href', 'target', 'rel', 'title'],
        area: ['href', 'alt', 'shape', 'coords'],
        button: ['type', 'disabled', 'aria-label', 'name'],
        form: ['action', 'method', 'enctype', 'novalidate'],
        img: ['src', 'alt', 'width', 'height'],
        input: ['type', 'name', 'placeholder', 'required'],
        label: ['for', 'form'],
        link: ['rel', 'href', 'media', 'type'],
        script: ['src', 'type', 'defer', 'async'],
        source: ['src', 'srcset', 'type', 'media'],
        textarea: ['name', 'rows', 'cols', 'placeholder'],
        video: ['src', 'controls', 'poster', 'width'],
        iframe: ['src', 'title', 'loading', 'sandbox']
    };

    function htmlTagContinuation(match) {
        const tag = match[1];
        const normalizedTag = tag.toLowerCase();
        const data = window.EDITOR_INTELLISENSE_DATA || {};
        const specific = data.htmlAttrsByTag && data.htmlAttrsByTag[normalizedTag];
        const priority = htmlAttributePriority[normalizedTag] || [];
        const attrs = Array.from(new Set(
            priority.concat(['class', 'id', 'style', 'aria-label'], Array.isArray(specific) ? specific : [])
        )).slice(0, 5);

        const items = attrs.map(function (attr) {
            const insert = ' ' + attr + '=""';
            return {
                label: attr + '=""',
                insert: insert,
                description: 'Add the ' + attr + ' attribute',
                caret: insert.length - 1
            };
        });

        if (htmlVoidTags.has(normalizedTag)) {
            items.push({ label: 'Finish tag with >', insert: '>', description: 'Finish the void element', caret: 1 });
            items.push({ label: 'Finish tag with />', insert: ' />', description: 'Finish with a self-closing slash', caret: 3 });
        } else if (emptyForeignTags.has(normalizedTag)) {
            items.push({ label: 'Finish empty SVG/MathML element', insert: ' />', description: 'Close this empty foreign-content element', caret: 3 });
        } else {
            const insert = '>\n    \n</' + tag + '>';
            items.push({
                label: 'Complete <' + tag + '>…</' + tag + '>',
                insert: insert,
                description: 'Create a matching element and place the caret inside it',
                caret: 6
            });
        }
        return items;
    }


    global.EditorNextWordHtmlHelpers = Object.freeze({ htmlTagContinuation: htmlTagContinuation });
})(window);
