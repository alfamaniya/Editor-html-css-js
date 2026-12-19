/* Assemble the language rule catalogs for IntelliSense. */
(function (global) {
    'use strict';
    var catalogs = global.EDITOR_NEXT_WORD_RULES || {};
    var nextWordRules = {
        html: Array.isArray(catalogs.html) ? catalogs.html : [],
        css: Array.isArray(catalogs.css) ? catalogs.css : [],
        js: Array.isArray(catalogs.js) ? catalogs.js : []
    };
    global.EDITOR_INTELLISENSE_DATA = Object.assign(global.EDITOR_INTELLISENSE_DATA || {}, {
        nextWordRules: nextWordRules
    });
})(window);
