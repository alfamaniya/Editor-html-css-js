(function (global) {
    'use strict';

    function esc(text) {
        return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }
    function span(cls, text) { return '<span class="' + cls + '">' + esc(text) + '</span>'; }
    function tokenize(raw, re, classify) {
        let out = '', last = 0, m;
        re.lastIndex = 0;
        while ((m = re.exec(raw)) !== null) {
            if (m[0] === '') { re.lastIndex++; continue; }
            out += esc(raw.slice(last, m.index));
            const cls = classify(m);
            out += cls ? span(cls, m[0]) : esc(m[0]);
            last = re.lastIndex;
        }
        return out + esc(raw.slice(last));
    }
    function highlightAttrs(text) {
        return tokenize(text, /("[^"]*"?|'[^']*'?)|([^\s"'=\/>]+)(?=\s*=)/g,
            m => m[1] ? 'hl-string' : 'hl-attr');
    }
    function highlightHTML(raw) {
        const re = /(\x3C!--[\s\S]*?(?:-->|$))|(<!DOCTYPE[^>]*>?)|(<\/?[a-zA-Z][\w:-]*)((?:"[^"]*"|'[^']*'|[^>])*)(>|$)/gi;
        let out = '', last = 0, m;
        while ((m = re.exec(raw)) !== null) {
            if (m[0] === '') { re.lastIndex++; continue; }
            out += esc(raw.slice(last, m.index));
            if (m[1]) out += span('hl-comment', m[1]);
            else if (m[2]) out += span('hl-doctype', m[2]);
            else {
                out += span('hl-tag', m[3]);
                out += highlightAttrs(m[4]);
                if (m[5]) out += span('hl-tag', m[5]);
            }
            last = re.lastIndex;
        }
        return out + esc(raw.slice(last));
    }
    function highlightCSS(raw) {
        const re = new RegExp(
            '(\\/\\*[\\s\\S]*?(?:\\*\\/|$))' +
            '|("(?:\\\\.|[^"\\\\\\n])*"?|\'(?:\\\\.|[^\'\\\\\\n])*\'?)' +
            '|(@[\\w-]+)' +
            '|(#[0-9a-fA-F]{3,8}\\b)' +
            '|(-?\\d*\\.?\\d+(?:px|em|rem|%|vh|vw|s|ms|deg|fr)?)' +
            '|([\\w-]+)(?=\\s*:\\s*[^;{}]*[;}])',
            'g'
        );
        return tokenize(raw, re, m => {
            if (m[1]) return 'hl-comment';
            if (m[2]) return 'hl-string';
            if (m[3]) return 'hl-tag';
            if (m[4]) return 'hl-num';
            if (m[5]) {
                const previous = raw[m.index - 1];
                if (previous && /[\\w-]/.test(previous)) return '';
                return 'hl-num';
            }
            if (m[6]) return 'hl-attr';
            return '';
        });
    }
    const JS_KEYWORDS = 'const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|class|extends|import|export|from|default|try|catch|finally|throw|async|await|typeof|instanceof|in|of|delete|this|super|yield';
    function highlightJS(raw) {
        const re = new RegExp(
            '(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?(?:\\*\\/|$))' +
            '|("(?:\\\\.|[^"\\\\\\n])*"?|\'(?:\\\\.|[^\'\\\\\\n])*\'?|`(?:\\\\[\\s\\S]|[^`\\\\])*`?)' +
            '|\\b(' + JS_KEYWORDS + ')\\b' +
            '|\\b(true|false|null|undefined|NaN|Infinity)\\b' +
            '|(\\d+\\.?\\d*\\b)' +
            '|\\b(document|window|console|alert|setTimeout|setInterval|Math|JSON|Array|Object|String|Number|Promise|fetch)\\b',
            'g'
        );
        return tokenize(raw, re, m => {
            if (m[1]) return 'hl-comment';
            if (m[2]) return 'hl-string';
            if (m[3]) return 'hl-tag';
            if (m[4]) return 'hl-num';
            if (m[5]) {
                const previous = raw[m.index - 1];
                if (previous && /[\\w$.]/.test(previous)) return '';
                return 'hl-num';
            }
            if (m[6]) return 'hl-doctype';
            return '';
        });
    }

    const HIGHLIGHTERS = { html: highlightHTML, css: highlightCSS, js: highlightJS };

    global.EditorSyntaxHighlighter = Object.freeze({
        get: function (lang) {
            return HIGHLIGHTERS[lang] || null;
        }
    });
})(window);
